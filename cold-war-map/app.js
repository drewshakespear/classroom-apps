// The Cold War World, 1939–2001 — interactive map and timeline.
// No database, no storage, no network requests: all data is in the .js files next to this one.
(() => {
  "use strict";
  const B = window.CW_BORDERS, ALIGN = window.CW_ALIGN, CODES = window.CW_ALIGN_CODES, NAMES = window.CW_NAMES;
  const WEST_RULERS = new Set(window.CW_WESTERN_RULERS), ALLI = window.CW_ALLIANCES, CATS = window.CW_CATEGORIES;
  const ERAS = window.CW_ERAS, EVENTS = window.CW_EVENTS, CTX = window.CW_CONTEXT;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const LAST = (2001 - 1939) * 12 + 11; // December 2001

  // ---------- small helpers ----------
  function el(tag, attrs, parent, svg = true) {
    const e = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v === undefined || v === null) continue;
      if (k === "text") e.textContent = v;
      else if (k === "class") e.setAttribute("class", v);
      else e.setAttribute(k, v);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  const h = (tag, attrs, parent) => el(tag, attrs, parent, false);
  const clear = (node) => { while (node.firstChild) node.removeChild(node.firstChild); };
  // "YYYY-MM" or "YYYY-MM-DD" -> month index (0 = January 1939)
  const mi = (s) => (+s.slice(0, 4) - 1939) * 12 + (+s.slice(5, 7) || 1) - 1;
  const mKey = (m) => { const y = 1939 + Math.floor(m / 12), mo = (m % 12) + 1; return y + "-" + (mo < 10 ? "0" : "") + mo; };
  const monthName = (m) => MONTHS[m % 12] + " " + (1939 + Math.floor(m / 12));
  const monthShort = (m) => MONTHS[m % 12].slice(0, 3) + " " + (1939 + Math.floor(m / 12));
  const midDate = (m) => mKey(m) + "-15";
  function fmtDate(s) {
    const y = s.slice(0, 4), mo = +s.slice(5, 7), d = +s.slice(8, 10);
    if (!mo) return y;
    return d ? MONTHS[mo - 1] + " " + d + ", " + y : MONTHS[mo - 1] + " " + y;
  }
  function fmtRange(a, b) {
    if (!b || b === a) return fmtDate(a);
    if (a.slice(0, 7) === b.slice(0, 7) && a.length === 10 && b.length === 10) return MONTHS[+a.slice(5, 7) - 1] + " " + +a.slice(8, 10) + "–" + +b.slice(8, 10) + ", " + a.slice(0, 4);
    return fmtDate(a) + " – " + fmtDate(b);
  }
  const lastAtOrBefore = (list, m, idx = 0) => { let r = null; for (const x of list) { if (mi(x[idx]) <= m) r = x; else break; } return r; };

  // ---------- projection: Natural Earth I ----------
  const W = 1000;
  const rad = Math.PI / 180;
  function ne(lon, lat) {
    const p = lat * rad, p2 = p * p, p4 = p2 * p2;
    const x = lon * rad * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [x, y];
  }
  const XMAX = ne(180, 0)[0];
  const S = W / 2 / XMAX;
  const LAT_TOP = 84, LAT_BOT = -58;
  const Y0 = ne(0, LAT_TOP)[1];
  const proj = (lon, lat) => { const p = ne(lon, lat); return [W / 2 + p[0] * S, (Y0 - p[1]) * S]; };
  const H = (Y0 - ne(0, LAT_BOT)[1]) * S;

  // ---------- decode borders ----------
  const Q = B.q;
  const arcPts = B.arcs.map((a) => {
    const out = new Float32Array(a.length);
    let x = 0, y = 0;
    for (let i = 0; i < a.length; i += 2) {
      x += a[i]; y += a[i + 1];
      const lat = Math.max(LAT_BOT - 2, Math.min(LAT_TOP + 2, y / Q));
      const p = proj(x / Q, lat);
      out[i] = p[0]; out[i + 1] = p[1];
    }
    return out;
  });
  function ringPath(ring) {
    let s = "", first = true;
    for (const ai of ring) {
      const pts = arcPts[ai < 0 ? ~ai : ai], n = pts.length / 2, rev = ai < 0;
      for (let k = first ? 0 : 1; k < n; k++) {
        const j = rev ? n - 1 - k : k;
        s += (first && k === 0 ? "M" : "L") + pts[2 * j].toFixed(1) + " " + pts[2 * j + 1].toFixed(1);
      }
      first = false;
    }
    return s + "Z";
  }
  // units: [gw, name, start, end, status, owner, polys, label, area]
  const units = B.units.map((u, i) => ({
    i, gw: u[0], rawName: u[1], start: u[2], end: u[3], status: u[4], owner: u[5], polys: u[6], lab: proj(u[7][0], u[7][1]), area: u[8],
    sm: mi(u[2]), em: mi(u[3]), d: null, path: null, ally: null, bloc: null, label: null, code: null,
  }));
  const unitD = (u) => u.d || (u.d = u.polys.map((poly) => poly.map(ringPath).join("")).join(""));
  // Which units use each arc (for the Iron Curtain line).
  const arcUsers = new Map();
  units.forEach((u) => u.polys.forEach((poly) => poly.forEach((ring) => ring.forEach((ai) => {
    const k = ai < 0 ? ~ai : ai;
    if (!arcUsers.has(k)) arcUsers.set(k, []);
    const l = arcUsers.get(k); if (!l.includes(u.i)) l.push(u.i);
  }))));

  // ---------- data lookups ----------
  const codeById = {}; CODES.forEach((c) => { codeById[c.id] = c; });
  const catById = {}; CATS.forEach((c) => { catById[c.id] = c; });
  // wording that fits the period: "Western Allies" in WWII, "Western bloc" afterwards
  const WARTIME_END = (1945 - 1939) * 12 + 7;
  function codeName(id, m) {
    if (id === "W") return m <= WARTIME_END ? "Western Allies" : "Western bloc";
    return codeById[id].name;
  }
  const RULER = { 1: "the United Nations", 2: "the United States", 200: "Britain", 210: "the Netherlands", 211: "Belgium", 220: "France", 230: "Spain",
    235: "Portugal", 255: "Germany", 325: "Italy", 365: "the USSR", 390: "Denmark", 560: "South Africa", 651: "Egypt", 663: "Jordan", 740: "Japan",
    750: "India", 770: "Pakistan", 850: "Indonesia", 900: "Australia", 920: "New Zealand" };
  const STATUS = { colony: "Colony", protectorate: "Protectorate", mandate: "Mandate / trust territory", occupied: "Occupied territory", independent: "Independent state" };

  function nameAt(u, m) {
    const list = NAMES[u.gw];
    const hit = list && list.length ? lastAtOrBefore(list, m) : null;
    if (hit) return hit[1];
    return u.rawName.replace(/\s*\(.*\)$/, "");
  }
  function nameForGw(gw, m) {
    const u = units.find((x) => x.gw === gw && x.sm <= m && x.em >= m) || units.find((x) => x.gw === gw);
    return u ? nameAt(u, Math.max(m, u.sm)) : String(gw);
  }
  // Returns { code, note, derived }
  function alignAt(gw, owner, m, depth = 0) {
    const list = ALIGN[gw];
    const hit = list ? lastAtOrBefore(list, m) : null;
    if (hit) return { code: hit[1], note: hit[2] };
    if (owner && owner !== String(gw) && depth < 2) {
      const og = +owner, rn = RULER[og] || "another country";
      const o = alignAt(og, String(og), m, depth + 1);
      if (o.code === "A") return { code: "A", note: "Ruled by " + rn + ", an Axis power.", derived: true };
      if (WEST_RULERS.has(owner)) return { code: "X", note: "Ruled by " + rn + ".", derived: true };
      return { code: o.code, note: "Controlled by " + rn + ".", derived: true };
    }
    return { code: "N", note: "", derived: true };
  }
  const allyById = {}; ALLI.forEach((a) => { allyById[a.id] = a; a.memberMap = new Map(); a.members.forEach((r) => { a.memberMap.set(r[0], r); }); });
  function memberAt(a, gw, m) {
    const r = a.memberMap.get(gw);
    if (!r) return null;
    if (mi(r[1]) > m || (r[2] && mi(r[2]) < m)) return null;
    return r;
  }

  // ---------- state ----------
  const state = {
    m: 0, playing: false, timer: null, align: true, simple: false, labels: true, curtain: true, nukes: false, blocs: true, ally: "",
    events: true, scope: "fade", cats: new Set(CATS.map((c) => c.id)), sel: null, selUnit: null, view: null, theme: "auto",
  };

  // ---------- SVG setup ----------
  const svg = $("map"), defs = $("defs");
  const gLand = $("gLand"), gUnits = $("gUnits"), gAlly = $("gAlly"), gBloc = $("gBloc"), gCurtain = $("gCurtain");
  const gSel = $("gSel"), gLabels = $("gLabels"), gNukes = $("gNukes"), gEvents = $("gEvents"), gGrat = $("gGrat");
  const FULL = { x: -10, y: -10, w: W + 20, h: H + 20 };

  // colours as CSS variables (light/dark), and patterns
  (function injectColors() {
    const light = CODES.map((c) => `--a-${c.id}:${c.light};`).join("") + CATS.map((c) => `--c-${c.id}:${c.color};`).join("") +
      ALLI.map((a) => `--l-${a.id}:${a.color};`).join("");
    const dark = CODES.map((c) => `--a-${c.id}:${c.dark};`).join("") + CATS.map((c) => `--c-${c.id}:${c.dark};`).join("") +
      ALLI.map((a) => `--l-${a.id}:${a.darkColor};`).join("");
    const rules = CODES.map((c) => `#gUnits path.a-${c.id}{fill:var(--a-${c.id})}`).join("") +
      CODES.filter((c) => c.pattern).map((c) => `#gUnits path.a-${c.id}.pat{fill:url(#pat-${c.id})}`).join("") +
      CATS.map((c) => `.cat-${c.id}{fill:var(--c-${c.id});color:var(--c-${c.id})}.ring-${c.id}{stroke:var(--c-${c.id})}`).join("");
    const s = document.createElement("style");
    s.textContent = `:root{${light}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}:root[data-theme="dark"]{${dark}}` + rules;
    document.head.appendChild(s);
  })();
  // Pattern sizes are in screen pixels; onZoom() rescales them so hatching looks the same at every zoom.
  const PATTERNS = [];
  function pattern(id, bg, line, size, angle, width, dots, fixed) {
    const p = el("pattern", { id, patternUnits: "userSpaceOnUse", width: size, height: size, patternTransform: `rotate(${angle})` }, defs);
    if (!fixed) PATTERNS.push([p, angle]);
    if (bg) el("rect", { width: size, height: size, style: `fill:${bg}` }, p);
    if (dots) el("circle", { cx: size / 2, cy: size / 2, r: width, style: `fill:${line}` }, p);
    else el("rect", { x: 0, y: 0, width: width, height: size, style: `fill:${line}` }, p);
    return p;
  }
  pattern("pat-X", "var(--a-X)", "var(--a-W)", 5, 45, 1.4);
  pattern("pat-O", "var(--a-O)", "var(--a-A)", 5, -45, 1.4);
  pattern("pat-nato", null, "var(--nato)", 7, 45, 1.5);
  pattern("pat-warsaw", null, "var(--warsaw)", 7, -45, 1.5);
  pattern("pat-ally", null, "var(--ally-color)", 7, 0, 1.5, true);
  pattern("pat-X-lg", "var(--a-X)", "var(--a-W)", 5, 45, 1.6, false, true);
  pattern("pat-O-lg", "var(--a-O)", "var(--a-A)", 5, -45, 1.6, false, true);
  pattern("pat-nato-lg", null, "var(--nato)", 5, 45, 1.6, false, true);
  pattern("pat-warsaw-lg", null, "var(--warsaw)", 5, -45, 1.6, false, true);
  pattern("pat-ally-lg", null, "var(--ally-color)", 5, 0, 1.3, true, true);

  // sphere outline + graticule
  (function drawSphereAndGrid() {
    let s = "";
    for (let lat = LAT_BOT; lat <= LAT_TOP; lat += 2) { const p = proj(-180, lat); s += (lat === LAT_BOT ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    for (let lat = LAT_TOP; lat >= LAT_BOT; lat -= 2) { const p = proj(180, lat); s += "L" + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    $("sphere").setAttribute("d", s + "Z");
    let g = "";
    for (let lon = -150; lon <= 150; lon += 30) {
      for (let lat = LAT_BOT; lat <= LAT_TOP; lat += 2) { const p = proj(lon, lat); g += (lat === LAT_BOT ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    }
    for (let lat = -30; lat <= 60; lat += 30) {
      for (let lon = -180; lon <= 180; lon += 3) { const p = proj(lon, lat); g += (lon === -180 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    }
    el("path", { d: g }, gGrat);
  })();
  // background land (Natural Earth): fills small gaps the historical dataset leaves out
  (function drawLand() {
    let s = "";
    for (const a of B.land) {
      let x = 0, y = 0;
      for (let i = 0; i < a.length; i += 2) {
        x += a[i]; y += a[i + 1];
        const p = proj(x / Q, Math.max(LAT_BOT - 2, y / Q));
        s += (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1);
      }
      s += "Z";
    }
    el("path", { d: s }, gLand);
  })();

  // ---------- view (zoom & pan) ----------
  function setView(v, animate) {
    const r = svg.getBoundingClientRect();
    const aspect = (r.width || 1) / (r.height || 1);
    // keep within sensible bounds
    let { x, y, w } = v;
    w = Math.max(18, Math.min(FULL.w * 1.6, w));
    let hgt = w / aspect;
    if (hgt > FULL.h * 1.6) { hgt = FULL.h * 1.6; w = hgt * aspect; }
    x = Math.max(FULL.x - w * 0.5, Math.min(FULL.x + FULL.w - w * 0.5, x));
    y = Math.max(FULL.y - hgt * 0.5, Math.min(FULL.y + FULL.h - hgt * 0.5, y));
    state.view = { x, y, w, h: hgt };
    svg.setAttribute("viewBox", `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${hgt.toFixed(2)}`);
    onZoom();
    if (animate) {} // (no animation; instant is clearer on Chromebooks)
  }
  function fitBox(x0, y0, x1, y1) {
    const r = svg.getBoundingClientRect();
    const aspect = (r.width || 1) / (r.height || 1);
    let w = x1 - x0, hh = y1 - y0;
    if (w / hh < aspect) w = hh * aspect; else hh = w / aspect;
    setView({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - hh / 2, w });
  }
  function fitLonLat(lon0, lat0, lon1, lat1) {
    const pts = [];
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) pts.push(proj(lon0 + (lon1 - lon0) * i / 8, lat0 + (lat1 - lat0) * j / 8));
    fitBox(Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])));
  }
  const REGIONS = {
    world: [-180, -58, 180, 84], europe: [-12, 34, 45, 71], mideast: [24, 11, 64, 42], asia: [95, 15, 150, 55], seasia: [90, -11, 135, 25],
    southasia: [60, 5, 98, 38], africa: [-20, -36, 53, 38], latam: [-118, -56, -33, 33], namerica: [-170, 10, -50, 80],
  };
  function goRegion(k) {
    if (k === "world") { fitBox(FULL.x, FULL.y, FULL.x + FULL.w, FULL.y + FULL.h); return; }
    const r = REGIONS[k]; fitLonLat(r[0], r[1], r[2], r[3]);
  }
  const zoomFactor = () => FULL.w / state.view.w; // 1 = whole world
  function pxPerUnit() { const r = svg.getBoundingClientRect(); return (r.width || 1) / state.view.w; }
  function zoomAt(f, cx, cy) {
    const v = state.view, nw = v.w / f;
    const fx = (cx - v.x) / v.w, fy = (cy - v.y) / v.h;
    setView({ x: cx - fx * nw, y: cy - fy * (v.h / f), w: nw });
  }
  function clientToMap(clientX, clientY) {
    const r = svg.getBoundingClientRect(), v = state.view;
    return [v.x + (clientX - r.left) / r.width * v.w, v.y + (clientY - r.top) / r.height * v.h];
  }

  // ---------- countries ----------
  let visible = [];
  function drawUnits() {
    const mid = midDate(state.m);
    const vis = units.filter((u) => u.start <= mid && u.end >= mid);
    const set = new Set(vis.map((u) => u.i));
    let created = false;
    units.forEach((u) => {
      const on = set.has(u.i);
      if (on && !u.path) {
        u.path = el("path", { d: unitD(u), "data-u": u.i }, gUnits);
        created = true;
      }
      if (u.path) u.path.style.display = on ? "" : "none";
    });
    // keep DOM order stable by area (small on top) so islands stay clickable
    visible = vis;
    for (const u of vis) {
      const a = alignAt(u.gw, u.owner, state.m);
      let code = a.code;
      if (state.simple) code = codeById[code].simple;
      u.code = code; u.alignNote = a.note;
      let cls = state.align ? "a-" + code + (codeById[code] && codeById[code].pattern ? " pat" : "") : "plain";
      if (u.path.getAttribute("class") !== cls) u.path.setAttribute("class", cls);
    }
    if (created) sortUnitsDom();
  }
  // order: big units first, small units last (drawn on top)
  function sortUnitsDom() {
    units.filter((u) => u.path).sort((a, b) => b.area - a.area).forEach((u) => gUnits.appendChild(u.path));
  }

  // ---------- alliance overlays ----------
  function overlayPath(u, layer, key) {
    if (!u[key]) u[key] = el("path", { d: unitD(u) }, layer);
    return u[key];
  }
  function drawAlliances() {
    const m = state.m;
    const nato = allyById.nato, wp = allyById.warsaw;
    for (const u of units) {
      const isVis = visible.includes(u);
      // NATO / Warsaw Pact
      let blocCls = "";
      if (state.blocs && isVis) {
        if (memberAt(nato, u.gw, m)) blocCls = "nato";
        else if (memberAt(wp, u.gw, m)) blocCls = "warsaw";
      }
      if (blocCls) {
        const p = overlayPath(u, gBloc, "bloc");
        p.style.display = "";
        p.setAttribute("style", `fill:url(#pat-${blocCls});stroke:var(--${blocCls});stroke-width:2.2`);
      } else if (u.bloc) u.bloc.style.display = "none";
      // other alliance
      let inAlly = false;
      if (state.ally && isVis) inAlly = !!memberAt(allyById[state.ally], u.gw, m);
      if (inAlly) {
        const p = overlayPath(u, gAlly, "ally");
        p.setAttribute("style", `fill:url(#pat-ally);stroke:var(--l-${state.ally});stroke-width:2.6;stroke-dasharray:6 3`);
      } else if (u.ally) u.ally.style.display = "none";
    }
    document.documentElement.style.setProperty("--ally-color", state.ally ? `var(--l-${state.ally})` : "transparent");
  }

  // ---------- Iron Curtain ----------
  function eastSide(u) {
    const c = alignAt(u.gw, u.owner, state.m).code;
    return c === "E" || c === "e" || (u.gw === 339 && c === "C");
  }
  function drawCurtain() {
    clear(gCurtain);
    const m = state.m;
    if (!state.curtain || m < mi("1945-05") || m > mi("1989-11")) return;
    const visIdx = new Set(visible.map((u) => u.i));
    const east = new Map();
    visible.forEach((u) => east.set(u.i, eastSide(u)));
    let d = "";
    for (const [ai, users] of arcUsers) {
      const vs = users.filter((i) => visIdx.has(i));
      if (vs.length !== 2) continue;
      if (east.get(vs[0]) === east.get(vs[1])) continue;
      const a = B.arcs[ai];
      const lon = a[0] / Q, lat = a[1] / Q;
      if (lon < -12 || lon > 46 || lat < 35 || lat > 72) continue;
      const pts = arcPts[ai];
      for (let k = 0; k < pts.length; k += 2) d += (k === 0 ? "M" : "L") + pts[k].toFixed(1) + " " + pts[k + 1].toFixed(1);
    }
    if (!d) return;
    el("path", { d, class: "under" }, gCurtain);
    el("path", { d }, gCurtain);
  }

  // ---------- labels ----------
  const LABEL_MIN_AREA = 70; // square degrees at world zoom
  function drawLabels() {
    clear(gLabels);
    if (!state.labels) return;
    const z = zoomFactor(), ppu = pxPerUnit();
    const fs = 11.5 / ppu;
    gLabels.setAttribute("font-size", fs.toFixed(3));
    gLabels.setAttribute("stroke-width", (3 / ppu).toFixed(3));
    const v = state.view;
    for (const u of visible) {
      if (u.area * z * z < LABEL_MIN_AREA * (ppu < 0.9 ? 2.2 : 1)) continue;
      const [x, y] = u.lab;
      if (x < v.x || x > v.x + v.w || y < v.y || y > v.y + v.h) continue;
      const name = nameAt(u, state.m).replace(/\s*\(.*\)$/, "");
      el("text", { x: x.toFixed(1), y: y.toFixed(1), class: u.status === "independent" ? "" : "minor", text: name }, gLabels);
    }
  }

  // ---------- West Berlin (not a separate polygon in the border data) ----------
  const BERLIN = proj(13.3, 52.5);
  function drawBerlin() {
    let g = $("westBerlin");
    const on = state.m >= mi("1945-07") && state.m <= mi("1990-09");
    if (!on) { if (g) g.remove(); return; }
    if (!g) {
      g = el("g", { id: "westBerlin", "data-u": "berlin" }, gBloc.parentNode);
      gBloc.parentNode.insertBefore(g, gCurtain);
      el("title", { text: "West Berlin: the American, British and French sectors, an island of the West inside East Germany" }, g);
      el("circle", { class: "wb" }, g);
    }
    const ppu = pxPerUnit(), c = g.querySelector("circle");
    c.setAttribute("cx", BERLIN[0]); c.setAttribute("cy", BERLIN[1]);
    c.setAttribute("r", Math.max(0.28, 3.2 / ppu));
    c.setAttribute("style", `fill:${state.align ? "var(--a-W)" : "var(--land)"};stroke:${state.blocs && state.m >= mi("1949-04") ? "var(--nato)" : "var(--unit-stroke)"};stroke-width:${(1.5 / ppu).toFixed(3)}`);
  }

  // ---------- nuclear states ----------
  function drawNukes() {
    clear(gNukes);
    if (!state.nukes) return;
    const ppu = pxPerUnit(), r = 8 / ppu;
    for (const n of CTX.nuclear) {
      if (mi(n[0]) > state.m || (n[1] && mi(n[1]) < state.m)) continue;
      const [x, y] = proj(n[3][1], n[3][0]);
      const g = el("g", {}, gNukes);
      el("title", { text: n[2] + " — " + n[4] }, g);
      el("circle", { cx: x, cy: y, r, "stroke-width": 1 / ppu }, g);
      el("text", { x, y: y + 0.5 / ppu, "font-size": 12 / ppu, text: "☢" }, g);
    }
  }

  // ---------- events ----------
  const SHAPES = {
    circle: "M0-5.5A5.5 5.5 0 1 1 0 5.5A5.5 5.5 0 1 1 0-5.5Z",
    square: "M-4.8-4.8H4.8V4.8H-4.8Z",
    diamond: "M0-6.4L6.4 0L0 6.4L-6.4 0Z",
    triangle: "M0-6.6L6.2 4.6H-6.2Z",
    invtriangle: "M0 6.6L6.2-4.6H-6.2Z",
    hexagon: "M0-6L5.2-3V3L0 6L-5.2 3V-3Z",
    star: "M0-7L1.9-2.3L6.9-2.2L3-0.8L4.3 5.6L0 2.6L-4.3 5.6L-3-0.8L-6.9-2.2L-1.9-2.3Z",
  };
  EVENTS.forEach((e, i) => {
    e.i = i; e.sm = mi(e.d); e.emo = e.e ? mi(e.e) : e.sm; e.base = proj(e.at[1], e.at[0]);
    e.cat = catById[e.c];
    e.year = +e.d.slice(0, 4);
  });
  EVENTS.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  EVENTS.forEach((e, i) => { e.i = i; });
  // events at (nearly) the same spot are spread out in a small spiral, in screen pixels
  (function spread() {
    const groups = new Map();
    for (const e of EVENTS) {
      const k = Math.round(e.base[0] / 1.2) + ":" + Math.round(e.base[1] / 1.2);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(e);
    }
    for (const list of groups.values()) {
      list.forEach((e, j) => {
        if (list.length === 1 || j === 0) { e.off = [0, 0]; return; }
        const a = j * 2.4, r = 7 + 3.2 * Math.sqrt(j);
        e.off = [Math.cos(a) * r, Math.sin(a) * r];
      });
    }
  })();
  EVENTS.forEach((e) => {
    const g = el("g", { class: "ev cat-" + e.c, tabindex: "-1", role: "button", "aria-label": e.t + ", " + fmtRange(e.d, e.e), "data-e": e.i }, gEvents);
    el("circle", { class: "hit", r: 10 }, g);
    el("circle", { class: "pulse ring-" + e.c, r: 7 }, g);
    el("circle", { class: "ring ring-" + e.c, r: 9.5 }, g);
    el("circle", { class: "halo", r: 11.5 }, g);
    el("path", { class: "shape", d: SHAPES[e.cat.shape] }, g);
    e.g = g;
  });
  function eventShown(e) {
    if (!state.events || !state.cats.has(e.c)) return null;
    const m = state.m;
    switch (state.scope) {
      case "all": return e.sm > m ? "future" : (e.emo < m - 12 ? "old" : "");
      case "now": return (e.sm <= m && e.emo >= m) ? "" : null;
      case "year": return (Math.floor(e.sm / 12) === Math.floor(m / 12) && e.sm <= m) || (e.sm <= m && e.emo >= m) ? "" : null;
      case "recent": return (e.sm <= m && (e.sm > m - 12 || e.emo >= m)) ? "" : null;
      default: if (e.sm > m) return null; return (e.sm > m - 12 || e.emo >= m) ? "" : "old";
    }
  }
  function drawEvents() {
    const m = state.m;
    for (const e of EVENTS) {
      const s = eventShown(e);
      if (s === null) { e.g.style.display = "none"; e.g.setAttribute("tabindex", "-1"); continue; }
      e.g.style.display = "";
      e.g.setAttribute("tabindex", "0");
      let cls = "ev cat-" + e.c;
      if (s) cls += " " + s;
      if (e.e && e.sm <= m && e.emo >= m && e.emo > e.sm) cls += " ongoing";
      if (e.sm === m) cls += " new";
      if (state.sel === e) cls += " sel";
      if (e.g.getAttribute("class") !== cls) e.g.setAttribute("class", cls);
    }
    // older events below newer ones, selected on top
    positionEvents();
  }
  function positionEvents() {
    const ppu = pxPerUnit(), s = 1 / ppu;
    const k = Math.min(1.25, Math.max(0.85, 0.8 + zoomFactor() * 0.08));
    for (const e of EVENTS) {
      if (e.g.style.display === "none") continue;
      const x = e.base[0] + e.off[0] * s, y = e.base[1] + e.off[1] * s;
      e.g.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(s * k).toFixed(4)})`);
    }
    if (state.sel && state.sel.g.style.display !== "none") gEvents.appendChild(state.sel.g);
  }

  // ---------- selection outline ----------
  function drawSelUnit() {
    clear(gSel);
    const u = state.selUnit;
    if (!u) return;
    const mid = midDate(state.m);
    // follow the same country if its polygon changes over time
    let cur = u;
    if (!(u.start <= mid && u.end >= mid)) cur = visible.find((x) => x.gw === u.gw) || null;
    if (!cur) return;
    state.selUnit = cur;
    el("path", { d: unitD(cur) }, gSel);
  }

  function onZoom() {
    if (!state.view) return;
    const k = (1 / pxPerUnit()).toFixed(4);
    PATTERNS.forEach(([p, angle]) => p.setAttribute("patternTransform", `rotate(${angle}) scale(${k})`));
    drawBerlin();
    drawLabels();
    drawNukes();
    positionEvents();
  }

  // ---------- context strip ----------
  function drawContext() {
    const date = midDate(state.m);
    const us = lastAtOrBefore(CTX.usPresidents, state.m);
    $("ctxUS").textContent = us ? us[1] : "—";
    const sov = lastAtOrBefore(CTX.sovietLeaders, state.m);
    $("ctxSovLabel").textContent = (sov ? sov[2] : "Soviet leader") + ":";
    $("ctxSov").textContent = sov ? sov[1] : "—";
    const dc = lastAtOrBefore(CTX.doomsday, state.m);
    $("ctxClock").textContent = dc ? `${dc[1]} minutes to midnight (set ${monthShort(mi(dc[0]))})` : "not yet created (first set in 1947)";
    const nk = CTX.nuclear.filter((n) => mi(n[0]) <= state.m && (!n[1] || mi(n[1]) >= state.m)).map((n) => n[2].replace(/ \(.*\)$/, "").replace("Soviet Union / Russia", date < "1991-12-26" ? "USSR" : "Russia").replace("United States", "U.S.").replace("United Kingdom", "UK"));
    $("ctxNukes").textContent = nk.length ? nk.join(", ") : "none";
    const era = ERAS.find((x) => mi(x.from) <= state.m && mi(x.to) >= state.m);
    $("eraLabel").textContent = era ? era.name : "";
    $("dateLabel").textContent = monthName(state.m);
  }

  // ---------- what changed this month ----------
  function drawChanges() {
    const ul = $("changes"), m = state.m;
    clear(ul);
    const items = [];
    const prevMid = midDate(m - 1), mid = midDate(m);
    // new countries / territories on the map
    const prevGw = new Set(units.filter((u) => u.start <= prevMid && u.end >= prevMid).map((u) => u.gw));
    const nowGw = new Set(visible.map((u) => u.gw));
    if (m > 0) {
      visible.forEach((u) => { if (!prevGw.has(u.gw)) items.push(["New on the map: " + nameAt(u, m), u.gw]); });
      units.filter((u) => u.start <= prevMid && u.end >= prevMid && !nowGw.has(u.gw)).forEach((u) => {
        if (!items.some((x) => x[1] === u.gw)) items.push(["Gone from the map: " + nameAt(u, m - 1), null]);
      });
      // border changes of countries that existed before and after
      const prevVis = new Set(units.filter((u) => u.start <= prevMid && u.end >= prevMid).map((u) => u.i));
      const changed = visible.filter((u) => !prevVis.has(u.i) && prevGw.has(u.gw));
      changed.forEach((u) => {
        const before = units.find((x) => x.gw === u.gw && prevVis.has(x.i));
        const indep = u.status === "independent" && before && before.status !== "independent";
        items.push([(indep ? "Independence: " : before && before.status !== u.status ? "Change of status: " : "Border change: ") + nameAt(u, m), u.gw]);
      });
    }
    // alignment changes
    for (const gw in ALIGN) {
      for (const r of ALIGN[gw]) {
        if (mi(r[0]) === m && nowGw.has(+gw) && m > 0) items.push([nameForGw(+gw, m) + " → " + codeById[r[1]].short, +gw, r[2]]);
      }
    }
    // alliance changes
    for (const a of ALLI) {
      for (const r of a.members) {
        if (mi(r[1]) === m) items.push([nameForGw(r[0], m) + (mi(a.start) === m ? " helps found " : " joins ") + a.name + ".", r[0]]);
        if (r[2] && mi(r[2]) + 1 === m) items.push([nameForGw(r[0], m - 1) + (a.end && mi(a.end) + 1 === m ? " — " + a.name + " dissolved." : " leaves " + a.name + "."), r[0]]);
      }
    }
    // events starting this month
    const evs = EVENTS.filter((e) => e.sm === m);
    if (!items.length && !evs.length) { h("li", { class: "muted", text: "No changes to borders, alignments or alliances this month." }, ul); }
    const seen = new Set();
    items.forEach(([t, gw, note]) => {
      if (seen.has(t)) return; seen.add(t);
      const li = h("li", {}, ul);
      if (gw !== null && gw !== undefined && visible.some((u) => u.gw === gw)) {
        const b = h("button", { type: "button", text: t, title: note || "" }, li);
        b.addEventListener("click", () => selectUnit(visible.find((u) => u.gw === gw)));
      } else li.textContent = t;
    });
    evs.forEach((e) => {
      const li = h("li", {}, ul);
      const b = h("button", { type: "button", text: "Event: " + e.t }, li);
      b.addEventListener("click", () => selectEvent(e, false));
    });
  }

  // ---------- legend ----------
  let legendCollapsed = window.matchMedia("(max-width: 640px)").matches;
  function swatch(parent, fill, patternId) {
    const s = h("span", { class: "sw" }, parent);
    const sv = el("svg", { width: 16, height: 12, viewBox: "0 0 16 12", "aria-hidden": "true" }, s);
    el("rect", { width: 16, height: 12, style: "fill:" + (patternId ? `url(#${patternId})` : fill) }, sv);
    return s;
  }
  function drawLegend() {
    const lg = $("legend");
    clear(lg);
    lg.classList.toggle("collapsed", legendCollapsed);
    const head = h("h4", {}, lg);
    h("span", { text: "Map key" }, head);
    const tb = h("button", { type: "button", text: legendCollapsed ? "Show" : "Hide", "aria-expanded": String(!legendCollapsed) }, head);
    tb.addEventListener("click", () => { legendCollapsed = !legendCollapsed; drawLegend(); });
    if (legendCollapsed) return;
    const m = state.m, wartime = m <= mi("1945-08");
    if (state.align) {
      h("div", { class: "lg-sub", text: wartime ? "Alignment (World War II)" : "Cold War alignment" }, lg);
      const ul = h("ul", {}, lg);
      const used = new Set(visible.map((u) => u.code));
      const list = state.simple ? ["W", "E", "N", "A", "O"] : CODES.map((c) => c.id);
      list.forEach((id) => {
        if (!used.has(id)) return;
        const c = codeById[id], li = h("li", {}, ul);
        swatch(li, `var(--a-${id})`, c.pattern ? "pat-" + id + "-lg" : null);
        let label = state.simple ? { W: "Western bloc", E: "Communist / Soviet bloc", N: "Non-aligned / neutral", A: "Axis", O: "Axis-occupied" }[id] : c.short;
        if (wartime && id === "W") label = "Western Allies";
        if (wartime && id === "E") label = "Soviet Union";
        h("span", { text: label }, li);
      });
    }
    const anyBloc = state.blocs && (m >= mi("1949-04"));
    if (anyBloc || state.ally || (state.curtain && m >= mi("1945-05") && m <= mi("1989-11")) || state.nukes) {
      h("div", { class: "lg-sub", text: "Overlays" }, lg);
      const ul = h("ul", {}, lg);
      if (anyBloc) {
        let li = h("li", {}, ul); swatch(li, null, "pat-nato-lg"); h("span", { text: "NATO" }, li);
        if (m >= mi("1955-05") && m <= mi("1991-06")) { li = h("li", {}, ul); swatch(li, null, "pat-warsaw-lg"); h("span", { text: "Warsaw Pact" }, li); }
      }
      if (state.ally) { const li = h("li", {}, ul); swatch(li, null, "pat-ally-lg"); h("span", { text: allyById[state.ally].name }, li); }
      if (state.curtain && m >= mi("1945-05") && m <= mi("1989-11")) { const li = h("li", {}, ul); h("span", { class: "line-sw" }, li); h("span", { text: "Iron Curtain" }, li); }
      if (state.nukes) { const li = h("li", {}, ul); h("span", { text: "☢" }, li); h("span", { text: "Nuclear-armed" }, li); }
    }
  }

  // ---------- detail panel ----------
  function showTab(name) {
    ["info", "list", "layers"].forEach((t) => {
      $("tab-" + t).setAttribute("aria-selected", String(t === name));
      $("panel-" + t).hidden = t !== name;
    });
  }
  function openSide() { $("side").classList.add("open"); }
  function eventCard(e) {
    const d = $("detail");
    clear(d);
    const card = h("article", { class: "detail-card" }, d);
    card.style.borderLeftColor = `var(--c-${e.c})`;
    const chip = h("span", { class: "chip" }, card);
    const sv = el("svg", { width: 14, height: 14, viewBox: "-8 -8 16 16", "aria-hidden": "true" }, chip);
    el("path", { d: SHAPES[e.cat.shape], class: "cat-" + e.c }, sv);
    h("span", { text: e.cat.name }, chip);
    h("h2", { text: e.t }, card);
    h("div", { class: "meta", text: fmtRange(e.d, e.e) + " · " + e.place }, card);
    h("p", { text: e.text }, card);
    const why = h("p", { class: "why" }, card);
    h("b", { text: "Why it mattered" }, why);
    why.appendChild(document.createTextNode(e.why));
    const act = h("div", { class: "detail-actions" }, card);
    const prev = EVENTS[e.i - 1], next = EVENTS[e.i + 1];
    const bp = h("button", { type: "button", class: "small", text: "◀ Earlier event" }, act);
    bp.disabled = !prev; bp.addEventListener("click", () => prev && selectEvent(prev, true));
    if (e.sm !== state.m) {
      const bj = h("button", { type: "button", class: "small", text: "Go to " + monthShort(e.sm) }, act);
      bj.addEventListener("click", () => { setMonth(e.sm); selectEvent(e, false); });
    }
    const bz = h("button", { type: "button", class: "small", text: "Zoom to place" }, act);
    bz.addEventListener("click", () => { const [x, y] = e.base; const w = FULL.w / 9; setView({ x: x - w / 2, y: y - (w * state.view.h / state.view.w) / 2, w }); });
    const bn = h("button", { type: "button", class: "small", text: "Later event ▶" }, act);
    bn.disabled = !next; bn.addEventListener("click", () => next && selectEvent(next, true));
  }
  function unitCard(u) {
    const d = $("detail");
    clear(d);
    const m = state.m;
    const a = alignAt(u.gw, u.owner, m);
    const card = h("article", { class: "detail-card" }, d);
    card.style.borderLeftColor = `var(--a-${a.code})`;
    h("h2", { text: nameAt(u, m) }, card);
    let status = STATUS[u.status] || u.status;
    if (u.status !== "independent" && u.owner !== String(u.gw) && RULER[+u.owner]) status += " of " + RULER[+u.owner];
    h("div", { class: "meta", text: status + " · " + monthName(m) }, card);
    const chip = h("span", { class: "chip" }, card);
    swatch(chip, `var(--a-${a.code})`, codeById[a.code].pattern ? "pat-" + a.code + "-lg" : null);
    h("span", { text: codeName(a.code, m) }, chip);
    if (a.note) h("p", { text: a.note }, card);
    // alliances now
    const mem = ALLI.map((al) => [al, memberAt(al, u.gw, m)]).filter((x) => x[1]);
    const ah = h("p", {}, card);
    h("b", { text: "Alliances & blocs this month: " }, ah);
    ah.appendChild(document.createTextNode(mem.length ? "" : "none"));
    if (mem.length) {
      const ul = h("ul", { class: "small" }, card);
      mem.forEach(([al, r]) => {
        const li = h("li", {}, ul);
        h("b", { text: al.name }, li);
        li.appendChild(document.createTextNode(" (" + al.kind.toLowerCase() + ", since " + monthShort(mi(r[1])) + ")" + (r[3] ? " — " + r[3] : "")));
      });
    }
    // alignment history
    const list = ALIGN[u.gw];
    if (list && list.length) {
      h("b", { text: "Alignment over time" }, card);
      const ol = h("ol", { class: "hist" }, card);
      list.forEach((r, k) => {
        const from = mi(r[0]), to = k + 1 < list.length ? mi(list[k + 1][0]) - 1 : LAST;
        const li = h("li", { class: m >= from && m <= to ? "now" : "" }, ol);
        const b = h("button", { type: "button", class: "when-btn", text: monthShort(Math.max(0, from)) }, li);
        b.addEventListener("click", () => setMonth(Math.max(0, from)));
        swatch(li, `var(--a-${r[1]})`, codeById[r[1]].pattern ? "pat-" + r[1] + "-lg" : null);
        h("span", { text: codeById[r[1]].short + ": " + r[2] }, li);
      });
    } else if (a.derived) {
      h("p", { class: "muted small", text: "Colonies and territories take their color from the power that ruled them." }, card);
    }
    const act = h("div", { class: "detail-actions" }, card);
    const bc = h("button", { type: "button", class: "small", text: "Close" }, act);
    bc.addEventListener("click", () => { state.selUnit = null; drawSelUnit(); clear($("detail")); });
  }
  function berlinCard() {
    state.sel = null; state.selUnit = null; drawEvents(); drawSelUnit();
    const d = $("detail"); clear(d);
    const card = h("article", { class: "detail-card" }, d);
    card.style.borderLeftColor = "var(--a-W)";
    h("h2", { text: "West Berlin" }, card);
    h("div", { class: "meta", text: "American, British and French sectors of Berlin, 1945–1990" }, card);
    h("p", { text: "Berlin lay 160 km (100 miles) inside the Soviet zone, later East Germany, but was divided into four sectors like Germany itself. The three Western sectors became West Berlin, closely tied to West Germany and protected by U.S., British and French troops." }, card);
    h("p", { text: "It was the scene of the Berlin Blockade and Airlift (1948–49), the building of the Berlin Wall (1961), the Checkpoint Charlie standoff (1961), Kennedy's 'Ich bin ein Berliner' (1963) and Reagan's 'Tear down this wall!' (1987) speeches, and the fall of the Wall (1989). It is shown here as a dot because the border data does not draw it separately." }, card);
    showTab("info"); openSide();
  }
  function selectEvent(e, jump) {
    state.sel = e; state.selUnit = null;
    if (jump && (e.sm > state.m || eventShown(e) === null)) setMonth(e.sm);
    eventCard(e);
    drawEvents(); drawSelUnit(); syncListSel();
    showTab("info"); openSide();
  }
  function selectUnit(u) {
    if (!u) return;
    state.selUnit = u; state.sel = null;
    unitCard(u); drawEvents(); drawSelUnit(); syncListSel();
    showTab("info"); openSide();
  }

  // ---------- event list ----------
  function buildList() {
    const ol = $("eventList"), q = $("search").value.trim().toLowerCase(), upTo = $("listUpTo").checked;
    clear(ol);
    let lastYear = null, n = 0;
    for (const e of EVENTS) {
      if (!state.cats.has(e.c)) continue;
      if (upTo && e.sm > state.m) continue;
      if (q && !(e.t + " " + e.place + " " + e.text).toLowerCase().includes(q)) continue;
      if (e.year !== lastYear) { h("li", { class: "el-year", text: String(e.year), "aria-hidden": "true" }, ol); lastYear = e.year; }
      const li = h("li", { "data-e": e.i }, ol);
      const b = h("button", { type: "button" }, li);
      const sv = el("svg", { width: 16, height: 16, viewBox: "-8 -8 16 16", "aria-hidden": "true" }, b);
      el("path", { d: SHAPES[e.cat.shape], class: "cat-" + e.c }, sv);
      const t = h("span", {}, b);
      h("span", { class: "el-t", text: e.t }, t); h("br", {}, t);
      h("span", { class: "el-d", text: fmtRange(e.d, e.e) + " · " + e.place }, t);
      b.addEventListener("click", () => { setMonth(e.sm); selectEvent(e, false); });
      n++;
    }
    $("listCount").textContent = n + " event" + (n === 1 ? "" : "s");
    syncListSel();
  }
  function syncListSel() {
    document.querySelectorAll("#eventList li.sel").forEach((x) => x.classList.remove("sel"));
    if (state.sel) { const li = document.querySelector(`#eventList li[data-e="${state.sel.i}"]`); if (li) li.classList.add("sel"); }
  }

  // ---------- timeline strip ----------
  const strip = $("strip");
  function drawStrip() {
    clear(strip);
    const r = strip.getBoundingClientRect(), w = r.width || 800, hh = r.height || 46;
    strip.setAttribute("viewBox", `0 0 ${w} ${hh}`);
    // align with slider thumb travel (approx 8px padding each side)
    const pad = 9, X = (m) => pad + (w - 2 * pad) * m / LAST;
    ERAS.forEach((era, k) => {
      const x0 = X(mi(era.from)), x1 = X(mi(era.to) + 1);
      el("rect", { x: x0, y: 0, width: Math.max(0, x1 - x0), height: 14, class: "era-band", style: `fill:${k % 2 ? "var(--surface-2)" : "var(--border)"}` }, strip);
      const label = era.name.length * 5.6 < x1 - x0 - 6 ? era.name : era.short.length * 5.6 < x1 - x0 - 6 ? era.short : "";
      if (label) el("text", { x: x0 + 3, y: 10.5, class: "era-text", text: label }, strip);
    });
    for (let y = 1940; y <= 2000; y += 5) {
      const x = X((y - 1939) * 12);
      el("line", { x1: x, x2: x, y1: 14, y2: hh, class: "yr" }, strip);
      if (w > 520 || y % 10 === 0) el("text", { x, y: hh - 1, class: "yr-text", text: String(y) }, strip);
    }
    for (const e of EVENTS) {
      if (!state.cats.has(e.c)) continue;
      const x = X(e.sm);
      el("line", { x1: x, x2: x, y1: 16, y2: hh - 12, class: "tick", style: `stroke:var(--c-${e.c})` }, strip);
    }
    el("line", { x1: X(state.m), x2: X(state.m), y1: 0, y2: hh, class: "cursor", id: "stripCursor" }, strip);
    strip.dataset.pad = pad;
  }
  function moveStripCursor() {
    const c = $("stripCursor"); if (!c) return;
    const w = strip.getBoundingClientRect().width || 800, pad = 9, x = pad + (w - 2 * pad) * state.m / LAST;
    c.setAttribute("x1", x); c.setAttribute("x2", x);
  }
  strip.addEventListener("click", (ev) => {
    const r = strip.getBoundingClientRect(), pad = 9;
    const m = Math.round((ev.clientX - r.left - pad) / (r.width - 2 * pad) * LAST);
    setMonth(Math.max(0, Math.min(LAST, m)));
  });

  // ---------- master update ----------
  function render() {
    drawUnits();
    drawAlliances();
    drawCurtain();
    drawBerlin();
    drawLabels();
    drawNukes();
    drawSelUnit();
    drawEvents();
    drawContext();
    drawLegend();
    drawChanges();
    moveStripCursor();
    $("slider").value = state.m;
    $("slider").setAttribute("aria-valuetext", monthName(state.m));
    $("eraJump").value = String(ERAS.findIndex((x) => mi(x.from) <= state.m && mi(x.to) >= state.m));
    if (state.selUnit) unitCard(state.selUnit);
    else if (state.sel) eventCard(state.sel);
    if ($("listUpTo").checked) buildList();
    if (state.ally) drawAllyMembers();
  }
  let pending = false;
  function setMonth(m) {
    state.m = Math.max(0, Math.min(LAST, m));
    if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; render(); }); }
  }

  // ---------- playback ----------
  function setPlaying(p) {
    state.playing = p;
    $("play").textContent = p ? "❚❚" : "▶";
    $("play").setAttribute("aria-label", p ? "Pause" : "Play");
    clearInterval(state.timer);
    if (p) {
      if (state.m >= LAST) setMonth(0);
      state.timer = setInterval(() => {
        if (state.m >= LAST) { setPlaying(false); return; }
        setMonth(state.m + 1);
      }, +$("speed").value);
    }
  }
  $("play").addEventListener("click", () => setPlaying(!state.playing));
  $("speed").addEventListener("change", () => { if (state.playing) setPlaying(true); });
  $("prevMonth").addEventListener("click", () => setMonth(state.m - 1));
  $("nextMonth").addEventListener("click", () => setMonth(state.m + 1));
  $("prevYear").addEventListener("click", () => setMonth(state.m - 12));
  $("nextYear").addEventListener("click", () => setMonth(state.m + 12));
  $("slider").addEventListener("input", (ev) => { setMonth(+ev.target.value); });
  ERAS.forEach((era, k) => h("option", { value: String(k), text: era.short + " (" + era.from.slice(0, 4) + "–" + era.to.slice(0, 4) + ")" }, $("eraJump")));
  $("eraJump").addEventListener("change", (ev) => { const era = ERAS[+ev.target.value]; if (era) setMonth(mi(era.from)); });
  function shownEvents() { return EVENTS.filter((e) => state.cats.has(e.c)); }
  $("nextEvent").addEventListener("click", () => {
    const list = shownEvents(), cur = state.sel;
    const nx = cur ? list.find((e) => e.i > cur.i) : list.find((e) => e.sm > state.m) || list.find((e) => e.sm >= state.m);
    if (nx) { setMonth(nx.sm); selectEvent(nx, false); }
  });
  $("prevEvent").addEventListener("click", () => {
    const list = shownEvents(), cur = state.sel;
    const pv = cur ? [...list].reverse().find((e) => e.i < cur.i) : [...list].reverse().find((e) => e.sm < state.m);
    if (pv) { setMonth(pv.sm); selectEvent(pv, false); }
  });

  // ---------- options ----------
  $("optAlign").addEventListener("change", (ev) => { state.align = ev.target.checked; render(); });
  document.querySelectorAll('input[name="detail"]').forEach((r) => r.addEventListener("change", () => {
    state.simple = document.querySelector('input[name="detail"]:checked').value === "simple"; render();
  }));
  $("optLabels").addEventListener("change", (ev) => { state.labels = ev.target.checked; drawLabels(); });
  $("optCurtain").addEventListener("change", (ev) => { state.curtain = ev.target.checked; drawCurtain(); drawLegend(); });
  $("optNukes").addEventListener("change", (ev) => { state.nukes = ev.target.checked; drawNukes(); drawLegend(); });
  $("optBlocs").addEventListener("change", (ev) => { state.blocs = ev.target.checked; drawAlliances(); drawLegend(); });
  $("optEvents").addEventListener("change", (ev) => { state.events = ev.target.checked; drawEvents(); });
  $("optScope").addEventListener("change", (ev) => { state.scope = ev.target.value; drawEvents(); });
  h("option", { value: "", text: "None" }, $("optAlly"));
  ALLI.filter((a) => a.id !== "nato" && a.id !== "warsaw").forEach((a) => h("option", { value: a.id, text: a.name + " (" + a.start.slice(0, 4) + (a.end ? "–" + a.end.slice(0, 4) : "–") + ")" }, $("optAlly")));
  ["nato", "warsaw"].forEach((id) => { const a = allyById[id]; h("option", { value: id, text: a.name + " (detailed member list)" }, $("optAlly")); });
  function drawAllyMembers() {
    const ul = $("allyMembers"); clear(ul);
    const a = allyById[state.ally];
    $("allyAbout").textContent = a ? a.full + ". " + a.about : "Pick an alliance to outline its members on the map and list them here.";
    if (!a) return;
    const m = state.m;
    if (mi(a.start) > m) { h("li", { class: "muted", text: "Not founded yet (" + monthName(mi(a.start)) + ")." }, ul); }
    a.members.forEach((r) => {
      const isNow = !!memberAt(a, r[0], m);
      const past = r[2] && mi(r[2]) < m;
      if (!isNow && !past) return;
      const li = h("li", { class: isNow ? "" : "former", title: r[3] || "" }, ul);
      li.textContent = nameForGw(r[0], Math.min(m, r[2] ? mi(r[2]) : m)) + (isNow ? "" : " (left " + r[2].slice(0, 4) + ")");
    });
  }
  $("optAlly").addEventListener("change", (ev) => { state.ally = ev.target.value; drawAlliances(); drawLegend(); drawAllyMembers(); });

  // categories
  const catCounts = {}; EVENTS.forEach((e) => { catCounts[e.c] = (catCounts[e.c] || 0) + 1; });
  CATS.forEach((c) => {
    const lab = h("label", {}, $("catList"));
    const cb = h("input", { type: "checkbox", value: c.id }, lab); cb.checked = true;
    const sv = el("svg", { width: 16, height: 16, viewBox: "-8 -8 16 16", "aria-hidden": "true" }, lab);
    el("path", { d: SHAPES[c.shape], class: "cat-" + c.id }, sv);
    h("span", { text: c.name }, lab);
    h("span", { class: "count", text: String(catCounts[c.id] || 0) }, lab);
    cb.addEventListener("change", () => { if (cb.checked) state.cats.add(c.id); else state.cats.delete(c.id); catsChanged(); });
  });
  function catsChanged() { drawEvents(); drawStrip(); buildList(); }
  $("catAll").addEventListener("click", () => { document.querySelectorAll("#catList input").forEach((cb) => { cb.checked = true; state.cats.add(cb.value); }); catsChanged(); });
  $("catNone").addEventListener("click", () => { document.querySelectorAll("#catList input").forEach((cb) => { cb.checked = false; }); state.cats.clear(); catsChanged(); });
  $("search").addEventListener("input", buildList);
  $("listUpTo").addEventListener("change", buildList);

  // tabs
  ["info", "list", "layers"].forEach((t) => $("tab-" + t).addEventListener("click", () => showTab(t)));
  document.querySelector(".tabs").addEventListener("keydown", (ev) => {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
    const order = ["info", "list", "layers"], cur = order.findIndex((t) => $("tab-" + t).getAttribute("aria-selected") === "true");
    const nx = order[(cur + (ev.key === "ArrowRight" ? 1 : 2)) % 3];
    showTab(nx); $("tab-" + nx).focus(); ev.preventDefault(); ev.stopPropagation();
  });
  $("closeSide").addEventListener("click", () => $("side").classList.remove("open"));
  $("sideToggle").addEventListener("click", () => $("side").classList.toggle("open"));

  // theme
  const THEMES = ["auto", "light", "dark"];
  function cycleTheme() {
    state.theme = THEMES[(THEMES.indexOf(state.theme) + 1) % 3];
    if (state.theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", state.theme);
    $("themeName").textContent = $("themeName2").textContent = state.theme[0].toUpperCase() + state.theme.slice(1);
  }
  $("themeBtn").addEventListener("click", cycleTheme);
  $("themeBtn2").addEventListener("click", cycleTheme);
  // about
  const openAbout = () => { const d = $("about"); if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", ""); };
  $("aboutBtn").addEventListener("click", openAbout);
  $("aboutBtn2").addEventListener("click", openAbout);

  // share link
  $("copyLink").addEventListener("click", () => {
    const u = new URL(document.baseURI);
    u.search = "";
    u.searchParams.set("date", mKey(state.m));
    if (state.sel) u.searchParams.set("event", String(EVENTS.indexOf(state.sel) >= 0 ? slug(state.sel) : ""));
    const text = u.toString();
    const done = (ok) => { $("copyMsg").textContent = ok ? "Copied!" : text; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
    else done(false);
  });
  function slug(e) { return e.d.slice(0, 7) + "-" + e.t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40); }

  // ---------- map interaction ----------
  const tip = $("tip");
  function showTip(clientX, clientY, title, sub) {
    clear(tip);
    h("div", { text: title, style: "font-weight:600" }, tip);
    if (sub) h("div", { class: "t-sub", text: sub }, tip);
    tip.hidden = false;
    const r = $("mapwrap").getBoundingClientRect();
    let x = clientX - r.left + 14, y = clientY - r.top + 14;
    if (x + 260 > r.width) x = clientX - r.left - 14 - Math.min(260, tip.offsetWidth);
    if (y + 60 > r.height) y = clientY - r.top - 50;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  const pointers = new Map();
  let drag = null, moved = false;
  svg.addEventListener("pointerdown", (ev) => {
    pointers.set(ev.pointerId, [ev.clientX, ev.clientY]);
    moved = false;
    if (pointers.size === 1) drag = { x: ev.clientX, y: ev.clientY, view: { ...state.view } };
    else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), view: { ...state.view }, center: clientToMap((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) };
    }
  });
  svg.addEventListener("pointermove", (ev) => {
    if (pointers.has(ev.pointerId)) pointers.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (drag && pointers.size === 1 && !drag.pinch) {
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; try { svg.setPointerCapture(ev.pointerId); } catch (_) { /* ignore */ } svg.classList.add("dragging"); hideTip(); }
      const r = svg.getBoundingClientRect(), k = drag.view.w / r.width;
      setView({ x: drag.view.x - dx * k, y: drag.view.y - dy * k, w: drag.view.w });
      return;
    }
    if (drag && drag.pinch && pointers.size === 2) {
      moved = true;
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]), f = d / drag.pinch;
      const v = drag.view, nw = v.w / f, c = drag.center;
      const fx = (c[0] - v.x) / v.w, fy = (c[1] - v.y) / v.h;
      setView({ x: c[0] - fx * nw, y: c[1] - fy * (v.h / f), w: nw });
      return;
    }
    if (ev.pointerType === "mouse") hover(ev);
  });
  function endPointer(ev) {
    pointers.delete(ev.pointerId);
    if (pointers.size === 0) { drag = null; svg.classList.remove("dragging"); }
    else if (pointers.size === 1) { const [p] = [...pointers.values()]; drag = { x: p[0], y: p[1], view: { ...state.view } }; }
  }
  svg.addEventListener("pointerup", endPointer);
  svg.addEventListener("pointercancel", endPointer);
  svg.addEventListener("pointerleave", (ev) => { if (ev.pointerType === "mouse") hideTip(); });
  function targetOf(ev) {
    const t = ev.target.closest ? ev.target.closest("[data-e],[data-u]") : null;
    if (!t) return null;
    if (t.hasAttribute("data-e")) return { e: EVENTS[+t.getAttribute("data-e")] };
    if (t.getAttribute("data-u") === "berlin") return { berlin: true };
    return { u: units[+t.getAttribute("data-u")] };
  }
  function hover(ev) {
    const t = targetOf(ev);
    if (!t) { hideTip(); return; }
    if (t.e) showTip(ev.clientX, ev.clientY, t.e.t, fmtRange(t.e.d, t.e.e));
    else if (t.berlin) showTip(ev.clientX, ev.clientY, "West Berlin", "Western sectors inside East Germany");
    else {
      const u = t.u, c = codeById[u.code] || codeById.N;
      showTip(ev.clientX, ev.clientY, nameAt(u, state.m), state.align ? codeName(c.id, state.m) : (STATUS[u.status] || ""));
    }
  }
  svg.addEventListener("click", (ev) => {
    if (moved) { moved = false; return; }
    const t = targetOf(ev);
    if (!t) return;
    if (t.e) selectEvent(t.e, false);
    else if (t.berlin) berlinCard();
    else selectUnit(t.u);
  });
  gEvents.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const t = targetOf(ev); if (t && t.e) { ev.preventDefault(); ev.stopPropagation(); selectEvent(t.e, false); }
  });
  svg.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const f = Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0018));
    const [cx, cy] = clientToMap(ev.clientX, ev.clientY);
    zoomAt(f, cx, cy);
  }, { passive: false });
  const center = () => [state.view.x + state.view.w / 2, state.view.y + state.view.h / 2];
  $("zoomIn").addEventListener("click", () => zoomAt(1.6, ...center()));
  $("zoomOut").addEventListener("click", () => zoomAt(1 / 1.6, ...center()));
  $("zoomReset").addEventListener("click", () => { $("region").value = "world"; goRegion("world"); });
  $("region").addEventListener("change", (ev) => goRegion(ev.target.value));

  // keyboard shortcuts
  document.addEventListener("keydown", (ev) => {
    const tag = (ev.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "select" || tag === "textarea" || ev.target.isContentEditable) {
      if (!(tag === "input" && ev.target.type === "range")) return;
      if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { if (!ev.shiftKey) return; }
      else return;
    }
    if ($("about").open) return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const inButton = tag === "button" || (ev.target.getAttribute && ev.target.getAttribute("role") === "button");
    if (ev.key === "ArrowLeft") { setMonth(state.m - (ev.shiftKey ? 12 : 1)); ev.preventDefault(); }
    else if (ev.key === "ArrowRight") { setMonth(state.m + (ev.shiftKey ? 12 : 1)); ev.preventDefault(); }
    else if (ev.key === "PageUp") { setMonth(state.m - 12); ev.preventDefault(); }
    else if (ev.key === "PageDown") { setMonth(state.m + 12); ev.preventDefault(); }
    else if (ev.key === " " && !inButton) { setPlaying(!state.playing); ev.preventDefault(); }
    else if (ev.key === "+" || ev.key === "=") zoomAt(1.4, ...center());
    else if (ev.key === "-" || ev.key === "_") zoomAt(1 / 1.4, ...center());
    else if (ev.key === "Escape") { $("side").classList.remove("open"); }
  });

  // ---------- start ----------
  function start() {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("date");
    if (p && /^\d{4}-\d{2}$/.test(p)) state.m = Math.max(0, Math.min(LAST, mi(p)));
    else state.m = mi("1945-02"); // Yalta: a good place to begin
    setView({ ...FULL });
    goRegion("world");
    render();
    sortUnitsDom();
    drawStrip();
    buildList();
    drawAllyMembers();
    const ev = params.get("event");
    if (ev) { const e = EVENTS.find((x) => slug(x) === ev); if (e) { state.m = e.sm; render(); selectEvent(e, false); } }
    $("loading").remove();
  }
  let resizeT = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { const v = state.view; setView({ x: v.x, y: v.y, w: v.w }); drawStrip(); }, 120);
  });
  start();
})();
