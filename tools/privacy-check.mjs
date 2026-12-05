#!/usr/bin/env node
// =====================================================================
//  Classroom Apps — privacy gate
// =====================================================================
//  Cloudflare Pages runs this as the site's BUILD COMMAND:
//      node tools/privacy-check.mjs
//  If any rule below is broken, this script exits with an error, the
//  build fails, and Cloudflare does NOT publish the new version (the
//  last good version stays live). GitHub runs the same check on every
//  push, so problems show up before they reach Cloudflare.
//
//  It enforces, for every page on the site (including apps not yet built):
//    1. The site-wide security headers in `_headers` are present and
//       unchanged, and no other rule can remove or weaken them. Those
//       headers make the BROWSER block every outside server except the
//       classroom database, and turn off camera, microphone and location.
//    2. No server-side code (Pages Functions, workers, proxies).
//    3. No trackers, cookies, localStorage, outside scripts, embeds,
//       uploads, direct network calls, or personal-information inputs.
//    4. Student apps reach the database only through the four student
//       functions, with no saved login.
//    5. The shared libraries in vendor/ are byte-for-byte the reviewed copies.
//    6. No secret database key anywhere; database scripts never give
//       students table access or add columns for personal information.
//
//  No dependencies: plain Node.js 18+.
//  Run locally:  node tools/privacy-check.mjs
// =====================================================================

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname, sep } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const problems = [];
const fail = (file, line, msg) => problems.push({ file, line, msg });

// ---------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------

// The four functions students may call (see supabase/student-schema.sql).
const STUDENT_RPCS = new Set(["join_session", "session_status", "submit_response", "approved_responses"]);

// Reviewed copies of the shared libraries. Changing a library means
// reviewing it and updating its hash here, in a visible commit.
const VENDOR_SHA256 = {
  "vendor/qrcode-generator-1.4.4.js": "18ae399f81182bc9de916e9c77b195df20cc58d6f2d55a62b085a299f1bf1780",
  "vendor/supabase-js-2.45.4.js": "8596965fe918e656600a1b568d3a168f5c0d3d22a600886bb6f44a6555db01e7",
};

// Folders that are not student apps.
const TEACHER_DIR = "teacher";
const NOT_SCANNED = new Set([".git", ".github", "vendor", "tools", "supabase", "node_modules"]);

// Only these file types may be published.
const ALLOWED_EXT = new Set([
  ".html", ".js", ".mjs", ".css", ".json", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico",
  ".txt", ".md", ".sql", ".py", ".yml", ".yaml", ".csv", ".woff2", ".mp3", ".ogg", ".wav", ".mp4", ".webm",
]);
const ALLOWED_DOTFILES = new Set([".gitignore", "_headers"]);

// Headers other `_headers` rules may add. Everything privacy-related is
// set once, site-wide, by the first rule and may not be repeated or removed.
const EXTRA_HEADERS_ALLOWED = new Set(["x-robots-tag", "x-frame-options", "cache-control"]);

// ---------------------------------------------------------------------
// Read config.js (student database address + public key)
// ---------------------------------------------------------------------
function readConfig() {
  const file = "config.js";
  const sandbox = { window: {} };
  try {
    vm.runInNewContext(readFileSync(join(ROOT, file), "utf8"), sandbox, { timeout: 1000 });
  } catch (e) {
    fail(file, 0, `config.js could not be read: ${e.message}`);
    return { url: "", key: "", apps: [] };
  }
  const cfg = sandbox.window.CLASSROOM_CONFIG || {};
  const url = String(cfg.supabaseUrl || "").trim().replace(/\/+$/, "");
  const key = String(cfg.supabaseAnonKey || "").trim();

  if (url && !/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url)) {
    fail(file, 0, `supabaseUrl must look like https://abcdefghijklmnopqrst.supabase.co (no path). Found: ${url}`);
  }
  if (key) {
    if (/^sb_secret_/.test(key)) fail(file, 0, "supabaseAnonKey is a SECRET key. Use the publishable/anon key only.");
    else if (/^eyJ/.test(key)) {
      const role = jwtRole(key);
      if (role !== "anon") fail(file, 0, `supabaseAnonKey must be the "anon" key (this one has role "${role}").`);
    } else if (!/^sb_publishable_/.test(key)) {
      fail(file, 0, "supabaseAnonKey is not a recognised Supabase anon/publishable key.");
    }
  }
  if (Boolean(url) !== Boolean(key)) fail(file, 0, "Fill in both supabaseUrl and supabaseAnonKey, or neither.");
  return { url, key, apps: Array.isArray(sandbox.window.CLASSROOM_APPS) ? sandbox.window.CLASSROOM_APPS : [] };
}

function jwtRole(token) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(Buffer.from(part, "base64").toString("utf8")).role || "(none)";
  } catch {
    return "(unreadable)";
  }
}

// ---------------------------------------------------------------------
// The site-wide baseline headers
// ---------------------------------------------------------------------
function baselineHeaders(supabaseUrl) {
  const connect = supabaseUrl ? `'self' ${supabaseUrl}` : "'self'";
  return [
    ["Content-Security-Policy",
      "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
      "font-src 'self'; media-src 'self'; manifest-src 'self'; " +
      `connect-src ${connect}; ` +
      "frame-src 'none'; worker-src 'none'; object-src 'none'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'"],
    ["Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), display-capture=(), usb=(), serial=(), hid=(), bluetooth=(), " +
      "midi=(), payment=(), publickey-credentials-get=(), xr-spatial-tracking=(), accelerometer=(), gyroscope=(), " +
      "magnetometer=(), interest-cohort=(), browsing-topics=()"],
    ["Referrer-Policy", "no-referrer"],
    ["X-Content-Type-Options", "nosniff"],
    ["Cross-Origin-Opener-Policy", "same-origin"],
  ];
}

function checkHeadersFile(supabaseUrl) {
  const file = "_headers";
  if (!existsSync(join(ROOT, file))) return fail(file, 0, "_headers is missing. It must start with the site-wide /* rule.");
  const lines = readFileSync(join(ROOT, file), "utf8").split(/\r?\n/);

  const rules = [];
  lines.forEach((raw, i) => {
    const line = raw.replace(/\s+$/, "");
    if (!line.trim() || line.trim().startsWith("#")) return;
    if (!/^\s/.test(line)) { rules.push({ pattern: line.trim(), line: i + 1, headers: [] }); return; }
    const t = line.trim();
    if (!rules.length) return fail(file, i + 1, "Header line before any URL rule.");
    if (t.startsWith("!")) return fail(file, i + 1, `Removing headers ("${t}") is not allowed.`);
    const m = /^([A-Za-z0-9-]+)\s*:\s*(.*)$/.exec(t);
    if (!m) return fail(file, i + 1, `Unreadable header line: ${t}`);
    rules.at(-1).headers.push({ name: m[1], value: m[2].trim(), line: i + 1 });
  });

  const expected = baselineHeaders(supabaseUrl);
  const first = rules[0];
  if (!first || first.pattern !== "/*") {
    fail(file, first ? first.line : 0, "The first rule in _headers must be the site-wide /* rule.");
  } else {
    const got = new Map(first.headers.map(h => [h.name.toLowerCase(), h]));
    for (const [name, value] of expected) {
      const h = got.get(name.toLowerCase());
      if (!h) fail(file, first.line, `The /* rule is missing:\n      ${name}: ${value}`);
      else if (h.value !== value) fail(file, h.line, `The /* rule's ${name} must be exactly:\n      ${name}: ${value}`);
    }
    const allowedNames = new Set(expected.map(([n]) => n.toLowerCase()));
    for (const h of first.headers) {
      if (!allowedNames.has(h.name.toLowerCase())) fail(file, h.line, `The /* rule may not add ${h.name}.`);
    }
    if (new Set(first.headers.map(h => h.name.toLowerCase())).size !== first.headers.length) {
      fail(file, first.line, "The /* rule sets the same header twice.");
    }
  }
  for (const rule of rules.slice(1)) {
    if (rule.pattern === "/*") fail(file, rule.line, "Only one /* rule is allowed.");
    for (const h of rule.headers) {
      if (!EXTRA_HEADERS_ALLOWED.has(h.name.toLowerCase())) {
        fail(file, h.line,
          `Rule ${rule.pattern} may not set ${h.name}. Privacy headers are set once for the whole site. ` +
          `To make one app stricter, add a <meta http-equiv="Content-Security-Policy"> tag to its page.`);
      }
    }
  }
  const teacher = rules.find(r => r.pattern === "/teacher/*");
  const tHas = (n, v) => teacher && teacher.headers.some(h => h.name.toLowerCase() === n && h.value.toLowerCase().includes(v));
  if (!tHas("x-robots-tag", "noindex") || !tHas("x-frame-options", "deny")) {
    fail(file, 0, "The /teacher/* rule must keep X-Robots-Tag: noindex, nofollow and X-Frame-Options: DENY.");
  }
}

// ---------------------------------------------------------------------
// Files and server-side code
// ---------------------------------------------------------------------
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(relative(ROOT, full).split(sep).join("/"));
  }
  return out;
}

function checkStructure(files) {
  for (const f of ["functions", "_worker.js", "_routes.json"]) {
    if (existsSync(join(ROOT, f))) fail(f, 0, "Server-side code (Pages Functions / workers) is not allowed on the classroom site.");
  }
  if (existsSync(join(ROOT, "_redirects"))) {
    readFileSync(join(ROOT, "_redirects"), "utf8").split(/\r?\n/).forEach((l, i) => {
      const parts = l.trim().split(/\s+/);
      if (!l.trim() || l.trim().startsWith("#")) return;
      if (!parts[1] || !parts[1].startsWith("/") || parts[1].startsWith("//")) {
        fail("_redirects", i + 1, "Redirects may only point to pages on this site.");
      }
    });
  }
  for (const f of files) {
    if (f.startsWith(".github/")) continue;
    const base = f.split("/").pop();
    if (ALLOWED_DOTFILES.has(base) || f === "_redirects") continue;
    if (base.startsWith(".")) { fail(f, 0, "Hidden files may not be published."); continue; }
    if (!ALLOWED_EXT.has(extname(f).toLowerCase())) fail(f, 0, `File type ${extname(f) || "(none)"} is not allowed on the classroom site.`);
  }
  for (const f of files.filter(f => f.startsWith("vendor/"))) {
    const want = VENDOR_SHA256[f];
    if (!want) { fail(f, 0, "Unreviewed library in vendor/. Add its SHA-256 to VENDOR_SHA256 in tools/privacy-check.mjs after review."); continue; }
    const got = createHash("sha256").update(readFileSync(join(ROOT, f))).digest("hex");
    if (got !== want) fail(f, 0, "This library differs from the reviewed copy.");
  }
  for (const f of Object.keys(VENDOR_SHA256)) {
    if (!files.includes(f)) fail(f, 0, "Reviewed library is missing.");
  }
}

// ---------------------------------------------------------------------
// Code rules
// ---------------------------------------------------------------------
// Each rule: [regex, message, appliesToTeacher]
const TRACKERS = /google-analytics|googletagmanager|\bgtag\s*\(|\bfbq\s*\(|connect\.facebook|facebook\.net|hotjar|mixpanel|segment\.(com|io)|clarity\.ms|doubleclick|googlesyndication|plausible\.io|cloudflareinsights|sentry(-cdn)?\.io|fullstory|amplitude\.com|heap(analytics)?\.(io|com)|newrelic|matomo|quantserve|tiktok|snapchat|addthis|sharethis|disqus/i;

const JS_RULES = [
  [TRACKERS, "Analytics, trackers and social widgets are not allowed.", true],
  [/\b(localStorage|indexedDB|openDatabase|cookieStore)\b/, "Only sessionStorage may be used (no localStorage, IndexedDB or cookie storage).", true],
  [/document\s*\.\s*cookie/, "Cookies are not allowed.", true],
  [/navigator\s*\.\s*(?!clipboard\b|language\b|languages\b|onLine\b)[A-Za-z_$]+/, "Only navigator.clipboard, navigator.language and navigator.onLine may be used (no device, location, media or beacon APIs).", true],
  [/\b(fetch|XMLHttpRequest|WebSocket|EventSource|WebTransport|RTCPeerConnection|importScripts|SharedWorker|Worker)\s*\(/, "Apps may not make their own network requests. Put data in .js files, and reach the database only through supabase-js.", true],
  [/\b(sendBeacon|serviceWorker|getUserMedia|getDisplayMedia|mediaDevices|geolocation)\b/, "Beacons, service workers, camera, microphone, screen capture and location are not allowed.", true],
  [/\beval\s*\(|new\s+Function\s*\(/, "eval() and new Function() are not allowed.", true],
  [/\bwindow\s*\.\s*open\s*\(/, "window.open() is not allowed. Use a normal link.", true],
  [/\blocation\s*\.\s*(assign|replace)\s*\(|\blocation(\s*\.\s*href)?\s*=(?!=)/, "Apps may not send the browser to another address from code. Use a normal link.", true],
  [/\.(inner|outer)HTML\s*\+?=|insertAdjacentHTML|document\s*\.\s*write/, "Build the page with textContent / createElement, never innerHTML.", false],
  [/\.from\s*\(\s*['"`]|\.storage\b|\.auth\s*\.|\.channel\s*\(|\.functions\s*\./, "Student apps may only call the four student functions (no tables, storage, logins, realtime or edge functions).", false],
];

const HTML_RULES = [
  [TRACKERS, "Analytics, trackers and social widgets are not allowed.", true],
  [/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i, "Inline <script> is not allowed. Put code in a .js file next to the page.", true],
  [/<script\b[^>]*\bsrc\s*=\s*["']?\s*(https?:)?\/\//i, "Scripts must come from this site (vendor/ or the app's folder), never another server.", true],
  [/<link\b(?=[^>]*\bhref\s*=\s*["']?\s*(https?:)?\/\/)(?![^>]*\brel\s*=\s*["']?(canonical|license|author)\b)[^>]*>/i, "Stylesheets, fonts and other linked files must come from this site.", true],
  [/<(iframe|frame|frameset|object|embed|portal|applet)\b/i, "Embedded content (iframes, video players, widgets) is not allowed.", true],
  [/<base\b/i, "<base> is not allowed.", true],
  [/<meta\b[^>]*http-equiv\s*=\s*["']?refresh/i, "Automatic redirects are not allowed.", true],
  [/<(img|audio|video|source|track|input)\b[^>]*\bsrc\s*=\s*["']?\s*(https?:)?\/\//i, "Images and media must be stored on this site.", true],
  [/\ssrcset\s*=\s*["'][^"']*(https?:)?\/\//i, "Images must be stored on this site.", true],
  [/<form\b[^>]*\baction\s*=\s*["']?\s*(https?:)?\/\//i, "Forms may not send to another site.", true],
  [/<[a-z][^>]*\son[a-z]+\s*=/i, "Inline event handlers (onclick=...) are not allowed. Attach them in the .js file.", true],
  [/<input\b[^>]*\btype\s*=\s*["']?(file|email|tel|password)\b/i, "Student apps may not ask for files, emails, phone numbers or passwords.", false],
  [/\bcapture\s*=|\bautocomplete\s*=\s*["']?(name|given-name|family-name|additional-name|nickname|email|tel|username|street-address|address-line\d|postal-code|bday|bday-\w+|sex|photo|organization)\b/i, "Student apps may not ask for personal information.", false],
];

const CSS_RULES = [
  [/url\(\s*["']?\s*(https?:)?\/\//i, "Fonts and images used by CSS must be stored on this site.", true],
  [/@import/i, "@import is not allowed. Link the stylesheet from the page.", true],
];

function lineOf(text, index) {
  let n = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

function applyRules(file, text, rules, isTeacher) {
  for (const [re, msg, teacherToo] of rules) {
    if (isTeacher && !teacherToo) continue;
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    let m;
    while ((m = g.exec(text))) {
      // Ignore matches inside // or /* */ comments, and inside <!-- --> in HTML.
      if (!insideComment(text, m.index, file)) fail(file, lineOf(text, m.index), msg);
      if (m[0].length === 0) g.lastIndex++;
    }
  }
}

function insideComment(text, idx, file) {
  const lineStart = text.lastIndexOf("\n", idx - 1) + 1;
  const before = text.slice(lineStart, idx);
  if (/^\s*(\/\/|\*|\/\*)/.test(before)) return true;
  if (/\s\/\/[^'"`]*$/.test(before) && !/https?:$/.test(before)) return true;
  const open = text.lastIndexOf("/*", idx), close = text.lastIndexOf("*/", idx);
  if (/\.(m?js|css)$/.test(file) && open > close) return true;
  if (/\.html$/.test(file)) {
    const o = text.lastIndexOf("<!--", idx), c = text.lastIndexOf("-->", idx);
    if (o > c) return true;
  }
  return false;
}

function checkStudentDatabaseUse(file, text) {
  for (const m of text.matchAll(/\.rpc\s*\(\s*(['"`])([^'"`]+)\1/g)) {
    if (!STUDENT_RPCS.has(m[2])) fail(file, lineOf(text, m.index), `Student apps may not call "${m[2]}". Allowed: ${[...STUDENT_RPCS].join(", ")}.`);
  }
  for (const m of text.matchAll(/\.rpc\s*\(\s*(?!['"`])/g)) {
    fail(file, lineOf(text, m.index), "Call database functions by their literal name, e.g. .rpc(\"submit_response\", ...).");
  }
  if (/\bcreateClient\s*\(/.test(text) && !/persistSession\s*:\s*false/.test(text)) {
    fail(file, 0, "createClient must use { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }.");
  }
}

function checkCode(files) {
  for (const f of files) {
    const top = f.split("/")[0];
    if (NOT_SCANNED.has(top)) continue;
    const ext = extname(f).toLowerCase();
    if (![".html", ".js", ".mjs", ".css", ".svg"].includes(ext)) continue;
    const text = readFileSync(join(ROOT, f), "utf8");
    const isTeacher = top === TEACHER_DIR;
    if (ext === ".js" || ext === ".mjs") {
      applyRules(f, text, JS_RULES, isTeacher);
      if (!isTeacher) checkStudentDatabaseUse(f, text);
    } else if (ext === ".html" || ext === ".svg") {
      applyRules(f, text, HTML_RULES, isTeacher);
      applyRules(f, text, CSS_RULES, isTeacher);
    } else {
      applyRules(f, text, CSS_RULES, isTeacher);
    }
  }
}

// ---------------------------------------------------------------------
// The app list in config.js (drives the student home page)
// ---------------------------------------------------------------------
function checkAppList(apps) {
  const file = "config.js";
  const listed = new Map();
  for (const a of apps) {
    if (!a || typeof a.slug !== "string" || !/^[a-z0-9-]{1,40}$/.test(a.slug)) { fail(file, 0, `CLASSROOM_APPS has an entry with a missing or invalid slug.`); continue; }
    if (a.path !== `/${a.slug}/`) fail(file, 0, `CLASSROOM_APPS "${a.slug}": path must be "/${a.slug}/".`);
    if (!a.name || !a.description) fail(file, 0, `CLASSROOM_APPS "${a.slug}": add a name and a description.`);
    if (listed.has(a.slug)) fail(file, 0, `CLASSROOM_APPS lists "${a.slug}" twice.`);
    listed.set(a.slug, a);
    if (!existsSync(join(ROOT, a.slug, "index.html"))) fail(file, 0, `CLASSROOM_APPS lists "${a.slug}", but ${a.slug}/index.html does not exist.`);
  }
  for (const d of readdirSync(ROOT)) {
    if (d.startsWith(".") || d === TEACHER_DIR || NOT_SCANNED.has(d)) continue;
    if (!existsSync(join(ROOT, d, "index.html")) || listed.has(d)) continue;
    fail(file, 0, `The app folder "${d}/" is not in CLASSROOM_APPS. Add it (with group, icon and description) so it appears on the student home page, or add it with hidden: true.`);
  }
}

// ---------------------------------------------------------------------
// Secrets and database scripts
// ---------------------------------------------------------------------
function checkSecrets(files) {
  for (const f of files) {
    if (f.startsWith("vendor/") || f === "tools/privacy-check.mjs") continue;
    if (![".js", ".mjs", ".html", ".json", ".md", ".sql", ".txt", ".yml", ".yaml", ".py", ".css"].includes(extname(f))) continue;
    const text = readFileSync(join(ROOT, f), "utf8");
    for (const m of text.matchAll(/eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g)) {
      const role = jwtRole(m[0]);
      if (role !== "anon") fail(f, lineOf(text, m.index), `A database key with role "${role}" is in this file. Only the anon key may be published.`);
    }
    for (const m of text.matchAll(/sb_secret_[A-Za-z0-9_-]{6,}/g)) fail(f, lineOf(text, m.index), "A Supabase SECRET key is in this file.");
  }
}

const PII_COLUMN = /^\s*"?(email|e_mail|first_name|last_name|full_name|real_name|student_name|student_number|student_id|school_id|ip|ip_address|ip_addr|user_agent|device_id|fingerprint|birthday|birth_date|birthdate|dob|age|phone|phone_number|address|street|zip|postal_code|latitude|longitude|geo|location|photo|avatar_url|grade_level|gender)"?\s+[a-z]/i;

function checkSql(files) {
  for (const f of files.filter(f => f.startsWith("supabase/") && f.endsWith(".sql"))) {
    const text = readFileSync(join(ROOT, f), "utf8");
    const code = text.replace(/--[^\n]*/g, m => " ".repeat(m.length));
    for (const m of code.matchAll(/\bgrant\b[^;]*?\bto\b[^;]*\banon\b[^;]*;/gi)) {
      if (!/\bon\s+function\b/i.test(m[0])) fail(f, lineOf(code, m.index), "Students (anon) may only be granted EXECUTE on functions, never table, sequence or schema access.");
    }
    for (const m of code.matchAll(/\bcreate\s+policy\b[^;]*;/gi)) {
      const roles = /\bto\s+([a-z_"]+(?:\s*,\s*[a-z_"]+)*)/i.exec(m[0]);
      if (roles && /\b(anon|public)\b/i.test(roles[1])) fail(f, lineOf(code, m.index), "Row-level-security policies may not open tables to students (anon/public).");
    }
    for (const m of code.matchAll(/\bcreate\s+table\b[^(]*\(([\s\S]*?)\n\);/gi)) {
      const start = m.index + m[0].indexOf("(") + 1;
      m[1].split("\n").forEach((l, i) => {
        if (PII_COLUMN.test(l)) fail(f, lineOf(code, start) + i, `Tables may not have a column for personal information: ${l.trim()}`);
      });
    }
    for (const m of code.matchAll(/\b(inet_client_addr|inet_server_addr)\b|request\.headers/gi)) {
      fail(f, lineOf(code, m.index), "The database may not record IP addresses or request headers.");
    }
  }
}

// ---------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------
const files = walk(ROOT);
const cfg = readConfig();
checkHeadersFile(cfg.url);
checkStructure(files);
checkCode(files);
checkSecrets(files);
checkSql(files);
checkAppList(cfg.apps);

if (problems.length) {
  console.error(`\n✖ Classroom Apps privacy check FAILED (${problems.length} problem${problems.length === 1 ? "" : "s"}).`);
  console.error("  Nothing will be published until these are fixed.\n");
  for (const p of problems) console.error(`  • ${p.file}${p.line ? ":" + p.line : ""}\n    ${p.msg}\n`);
  process.exit(1);
}
console.log(`✔ Classroom Apps privacy check passed (${files.length} files checked).`);
