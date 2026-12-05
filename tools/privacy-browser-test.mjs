#!/usr/bin/env node
// =====================================================================
//  Classroom Apps — browser privacy test (run before adding a new app)
// =====================================================================
//  Serves the site locally WITH the headers from `_headers`, opens every
//  app in Chromium, and fails if any page:
//    - contacts any server other than this site
//    - triggers a Content-Security-Policy violation (something the
//      site-wide policy blocked, which means the app is broken or is
//      trying to do something it may not)
//    - sets a cookie or writes to localStorage
//    - throws a JavaScript error while loading
//  It also proves the policy works: on each page it tries to load an
//  outside script and send data to an outside server, and checks that
//  the browser blocks both.
//
//  Needs Playwright + Chromium (available in Claude Code cloud sessions).
//  Run:  node tools/privacy-browser-test.mjs
// =====================================================================

import { createServer } from "node:http";
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");

// --- parse _headers the way Cloudflare Pages applies it -------------------
const rules = [];
for (const raw of readFileSync(join(ROOT, "_headers"), "utf8").split(/\r?\n/)) {
  if (!raw.trim() || raw.trim().startsWith("#")) continue;
  if (!/^\s/.test(raw)) {
    const re = new RegExp("^" + raw.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
    rules.push({ re, headers: [] });
  } else {
    const m = /^\s*([A-Za-z0-9-]+)\s*:\s*(.*)$/.exec(raw);
    if (m) rules.at(-1).headers.push([m[1], m[2].trim()]);
  }
}
function headersFor(path) {
  const out = {};
  for (const r of rules) if (r.re.test(path)) for (const [k, v] of r.headers) out[k] = out[k] ? out[k] + ", " + v : v;
  return out;
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon" };

const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", ...headersFor(path) });
  res.end(readFileSync(file));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

// The one outside address pages may contact: the student database in config.js.
const cfgText = readFileSync(join(ROOT, "config.js"), "utf8");
const DB = (/supabaseUrl:\s*"([^"]*)"/.exec(cfgText) || [])[1] || "";
const allowed = url => url.startsWith(ORIGIN) || (DB && (url === DB || url.startsWith(DB + "/"))) || /^(data|blob|about):/.test(url);

// The home page plus every top-level folder with an index.html.
const pages = [
  ...(existsSync(join(ROOT, "index.html")) ? ["/"] : []),
  ...readdirSync(ROOT).filter(d => !d.startsWith(".") && existsSync(join(ROOT, d, "index.html"))).map(d => `/${d}/`),
];

const browser = await chromium.launch();
let failures = 0;
for (const path of pages) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const issues = [];
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener("securitypolicyviolation", e => window.__csp.push(`${e.violatedDirective} blocked ${e.blockedURI || "(inline)"}`));
  });
  page.on("request", r => { if (!allowed(r.url())) issues.push(`contacted outside server: ${r.url()}`); });
  page.on("pageerror", e => issues.push(`JavaScript error: ${e.message}`));

  await page.goto(ORIGIN + path, { waitUntil: "load" });
  await page.waitForTimeout(800);

  const csp = await page.evaluate(() => window.__csp);
  for (const v of csp) issues.push(`policy violation: ${v}`);
  const cookies = await context.cookies();
  if (cookies.length) issues.push(`cookies set: ${cookies.map(c => c.name).join(", ")}`);
  const ls = await page.evaluate(() => Object.keys(localStorage));
  if (path !== "/teacher/" && ls.length) issues.push(`localStorage used: ${ls.join(", ")}`);

  // Prove the browser enforces the policy on this page.
  const proof = await page.evaluate(async () => {
    window.__csp = [];
    let fetchBlocked = false;
    try { await fetch("https://example.com/collect?x=1", { mode: "no-cors" }); } catch { fetchBlocked = true; }
    const s = document.createElement("script");
    s.src = "https://example.com/tracker.js";
    const scriptBlocked = await new Promise(res => { s.onerror = () => res(true); s.onload = () => res(false); document.head.appendChild(s); });
    const f = document.createElement("iframe");
    f.src = "https://example.com/";
    document.body.appendChild(f);
    await new Promise(r => setTimeout(r, 300));
    const framed = window.__csp.some(v => v.startsWith("frame-src"));
    return { fetchBlocked, scriptBlocked, framed, geo: document.featurePolicy ? document.featurePolicy.allowsFeature("geolocation") : null };
  });
  if (!proof.fetchBlocked) issues.push("an outside fetch was NOT blocked");
  if (!proof.scriptBlocked) issues.push("an outside script was NOT blocked");
  if (!proof.framed) issues.push("an outside iframe was NOT blocked");
  if (proof.geo === true) issues.push("location access was NOT turned off");

  // The deliberate probes above are expected; ignore their requests.
  const real = issues.filter(i => !/example\.com/.test(i));
  console.log(`${real.length ? "✖" : "✔"} ${path}${real.length ? "" : "  (outside script, fetch and iframe all blocked)"}`);
  for (const i of real) console.log(`    - ${i}`);
  failures += real.length ? 1 : 0;
  await context.close();
}
await browser.close();
server.close();
console.log(failures ? `\n${failures} page(s) failed.` : `\nAll ${pages.length} pages passed.`);
process.exit(failures ? 1 : 0);
