// Cold War Espionage Atlas — map, timeline, reference pages, spies, glossary, quiz.
// No database, no storage, no network requests: everything is in the .js files next to this one.
// All page content is built with createElement / textContent.
(() => {
  "use strict";
  const BM = window.ESP_BASEMAP, TAGS = window.ESP_TAGS, TYPES = window.ESP_TYPES, SIDES = window.ESP_SIDES;
  const ERAS = window.ESP_ERAS, EVENTS = window.ESP_EVENTS, SPIES = window.ESP_SPIES, PAGES = window.ESP_PAGES;
  const SITES = window.ESP_SITES, BERLIN = window.ESP_BERLIN, TOURS = window.ESP_TOURS, QUIZ = window.ESP_QUIZ;
  const GLOSS = window.ESP_GLOSSARY, LEADERS = window.ESP_LEADERS, MOTIVES = window.ESP_MOTIVES, FATES = window.ESP_FATES;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const Y_MIN = 1943, Y_MAX = 2002;

  // ------------------------------------------------------------------ helpers
  function el(tag, attrs, parent, svg) {
    const e = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v === undefined || v === null || v === false) continue;
      if (k === "text") e.textContent = v;
      else if (k === "class") e.setAttribute("class", v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  const h = (tag, attrs, parent) => el(tag, attrs, parent, false);
  const s = (tag, attrs, parent) => el(tag, attrs, parent, true);
  const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };
  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  // "YYYY", "YYYY-MM" or "YYYY-MM-DD" -> decimal year
  function dec(d) {
    if (!d) return null;
    const y = +d.slice(0, 4), m = +d.slice(5, 7) || 0, dd = +d.slice(8, 10) || 0;
    if (!m) return y + 0.001;
    return y + (m - 1) / 12 + (dd ? (dd - 1) / 365 : 0.5 / 12);
  }
  function fmtDate(d) {
    const y = d.slice(0, 4), m = +d.slice(5, 7), dd = +d.slice(8, 10);
    if (!m) return y;
    return dd ? MONTHS[m - 1] + " " + dd + ", " + y : MONTHS[m - 1] + " " + y;
  }
  function fmtRange(a, b) {
    if (!b || b === a) return fmtDate(a);
    return fmtDate(a) + " – " + fmtDate(b);
  }
  // slider index (months since Jan 1943) <-> decimal year
  const idxToYear = (i) => Y_MIN + i / 12;
  const yearToIdx = (y) => Math.floor((y - Y_MIN) * 12 + 1e-6);
  const monthLabel = (y) => { const i = yearToIdx(y); return MONTHS[((i % 12) + 12) % 12].slice(0, 3) + " " + (Y_MIN + Math.floor(i / 12)); };
  function isoOf(y) { const i = yearToIdx(y); const yy = Y_MIN + Math.floor(i / 12), mm = (i % 12) + 1; return yy + "-" + (mm < 10 ? "0" : "") + mm + "-15"; }

  // ------------------------------------------------------------------ data prep
  const tagById = {}; TAGS.forEach((t) => { tagById[t.id] = t; });
  const evById = {}; EVENTS.forEach((e, i) => {
    evById[e.id] = e; e.i = i; e.y = dec(e.d); e.ye = e.e ? dec(e.e) : null;
    e.tags = e.tags.filter((t) => tagById[t]);
  });
  const spyById = {}; SPIES.forEach((p) => { spyById[p.id] = p; });
  const chron = EVENTS.slice().sort((a, b) => a.y - b.y);
  const tourOf = {}; TOURS.forEach((t) => t.steps.forEach((id) => { (tourOf[id] = tourOf[id] || []).push(t); }));
  const spyEvents = {}; // event id -> spies who list it
  SPIES.forEach((p) => (p.events || []).forEach((id) => { (spyEvents[id] = spyEvents[id] || new Set()).add(p.id); }));
  EVENTS.forEach((e) => (e.spies || []).forEach((id) => { (spyEvents[e.id] = spyEvents[e.id] || new Set()).add(id); }));

  // ------------------------------------------------------------------ state
  const DEFAULT = () => ({
    tab: "atlas", tabs: null, date: 1961.6, view: "world", sel: null, spy: null,
    tags: new Set(TAGS.map((t) => t.id)), sides: new Set(Object.keys(SIDES)), types: new Set(Object.keys(TYPES)),
    mode: "all", from: Y_MIN, to: Y_MAX, color: "tag", lanes: "tag", eras: true, leadersSpy: false, leadersPol: false,
    bloc: true, labels: true, sites: true, mlm: false, events: true, q: "", tour: null, tourStep: 0, theme: "auto", large: false,
  });
  let state = DEFAULT();

  // ------------------------------------------------------------------ tabs
  const TABS = [
    ["atlas", "Map & timeline"], ["cia", "CIA"], ["kgb", "KGB"], ["compare", "CIA vs. KGB"], ["others", "Other services"],
    ["mlm", "Liaison missions"], ["tradecraft", "Tradecraft"], ["spies", "Spies"], ["glossary", "Glossary"], ["sources", "Sources"], ["quiz", "Quiz"],
  ];
  const tabbar = $("tabbar");
  function buildTabs() {
    clear(tabbar);
    const allowed = state.tabs ? TABS.filter((t) => state.tabs.includes(t[0])) : TABS;
    allowed.forEach(([id, name]) => {
      const b = h("button", { type: "button", role: "tab", id: "tab-" + id, "aria-controls": "view-" + id, "aria-selected": "false", text: name }, tabbar);
      b.addEventListener("click", () => showTab(id));
      b.addEventListener("keydown", (ev) => {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        const bs = [...tabbar.querySelectorAll("button")], i = bs.indexOf(b);
        const n = bs[(i + (ev.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length];
        n.focus(); n.click();
      });
    });
    if (!allowed.some((t) => t[0] === state.tab)) state.tab = allowed.length ? allowed[0][0] : "atlas";
  }
  const rendered = {};
  function showTab(id) {
    state.tab = id;
    TABS.forEach(([t]) => { const v = $("view-" + t); if (v) v.hidden = t !== id; });
    tabbar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.id === "tab-" + id)));
    document.body.classList.toggle("atlas-on", id === "atlas");
    if (!rendered[id]) {
      rendered[id] = true;
      if (PAGES[id]) renderPage($("view-" + id), PAGES[id]);
      if (id === "spies") renderSpies();
      if (id === "glossary") renderGlossary();
      if (id === "quiz") renderQuiz();
    }
    if (id === "atlas") requestAnimationFrame(() => { resizeAll(); });
    if (id === "spies") renderSpies();
  }

  // ------------------------------------------------------------------ reference pages
  function renderPage(root, pg) {
    clear(root);
    const head = h("div", { class: "pagehead" }, root);
    h("p", { class: "kicker", text: pg.kicker }, head);
    h("h2", { text: pg.title }, head);
    h("p", { class: "intro", text: pg.intro }, head);
    const tools = h("div", { class: "pagetools" }, root);
    const pr = h("button", { type: "button", class: "small", text: "🖨 Print this page" }, tools);
    pr.addEventListener("click", () => window.print());
    if (pg.sections.length > 3) {
      const toc = h("ul", { class: "toc", "aria-label": "On this page" }, root);
      pg.sections.forEach((sec, i) => {
        const a = h("a", { href: "#" + pg.id + "-s" + i, text: sec.h }, h("li", null, toc));
        a.addEventListener("click", (ev) => { ev.preventDefault(); $(pg.id + "-s" + i).scrollIntoView({ behavior: "smooth", block: "start" }); });
      });
    }
    pg.sections.forEach((sec, i) => {
      const box = h("section", { class: "sec" + (sec.think ? " think" : ""), id: pg.id + "-s" + i }, root);
      h("h3", { text: sec.h }, box);
      (sec.p || []).forEach((t) => h("p", { text: t }, box));
      if (sec.list) {
        if (Array.isArray(sec.list[0])) {
          const dl = h("dl", { class: "items" }, box);
          sec.list.forEach(([a, b]) => { h("dt", { text: a }, dl); h("dd", { text: b }, dl); });
        } else {
          const ul = h("ul", null, box);
          sec.list.forEach((t) => h("li", { text: t }, ul));
        }
      }
      if (sec.org) { const ul = h("ul", { class: "org" }, box); orgNode(sec.org, ul); }
      if (sec.table) {
        const wrap = h("div", { class: "tablewrap" }, box), tb = h("table", null, wrap);
        const tr = h("tr", null, h("thead", null, tb));
        sec.table.head.forEach((c) => h("th", { scope: "col", text: c }, tr));
        const body = h("tbody", null, tb);
        sec.table.rows.forEach((r) => { const row = h("tr", null, body); r.forEach((c, j) => h(j === 0 ? "th" : "td", { text: c, scope: j === 0 ? "row" : null }, row)); });
      }
      if (sec.cards) {
        const g = h("div", { class: "cards" }, box);
        sec.cards.forEach((c) => {
          const d = h("div", { class: "c " + (c.tag === "plus" || c.tag === "minus" || c.tag === "q" ? c.tag : "") }, g);
          const t = h("h4", { text: c.t }, d);
          if (c.tag && !["plus", "minus", "q"].includes(c.tag)) h("span", { text: c.tag }, t);
          h("p", { text: c.p }, d);
        });
      }
      if (sec.note) h("p", { class: "note", text: sec.note }, box);
      if (sec.think) { const ol = h("ol", null, box); sec.think.forEach((t) => h("li", { text: t }, ol)); }
    });
  }
  function orgNode(n, parent) {
    const li = h("li", null, parent);
    const b = h("div", { class: "box" }, li);
    h("b", { text: n.n }, b);
    if (n.d) h("span", { text: n.d }, b);
    if (n.c) { const ul = h("ul", null, li); n.c.forEach((c) => orgNode(c, ul)); }
  }

  // ------------------------------------------------------------------ projection (Natural Earth I)
  const W = 1000, rad = Math.PI / 180;
  function ne(lon, lat) {
    const p = lat * rad, p2 = p * p, p4 = p2 * p2;
    const x = lon * rad * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [x, y];
  }
  const SCALE = W / 2 / ne(180, 0)[0], LAT_TOP = 84, LAT_BOT = -58, PY0 = ne(0, LAT_TOP)[1];
  const proj = (lon, lat) => { const p = ne(lon, lat); return [W / 2 + p[0] * SCALE, (PY0 - p[1]) * SCALE]; };
  const MH = (PY0 - ne(0, LAT_BOT)[1]) * SCALE;
  const FULL = { x: -10, y: -10, w: W + 20, h: MH + 20 };

  // Berlin diagram projection (equirectangular, corrected for latitude)
  const BB = BERLIN.box, BK = Math.cos(52.5 * rad), BW = 1000;
  const BSC = BW / ((BB[2] - BB[0]) * BK);
  const bproj = (lon, lat) => [(lon - BB[0]) * BK * BSC, (BB[3] - lat) * BSC];
  const BH = (BB[3] - BB[1]) * BSC;
  const BFULL = { x: 0, y: 0, w: BW, h: BH };
  const inBerlin = (at) => at[1] >= BB[0] && at[1] <= BB[2] && at[0] >= BB[1] && at[0] <= BB[3];

  // ------------------------------------------------------------------ decode base map
  const Q = BM.q;
  const arcPts = BM.arcs.map((a) => {
    const out = new Float32Array(a.length); let x = 0, y = 0;
    for (let i = 0; i < a.length; i += 2) {
      x += a[i]; y += a[i + 1];
      const p = proj(x / Q, Math.max(LAT_BOT - 2, Math.min(LAT_TOP + 2, y / Q)));
      out[i] = p[0]; out[i + 1] = p[1];
    }
    return out;
  });
  function ringPath(ring) {
    let d = "", first = true;
    for (const ai of ring) {
      const pts = arcPts[ai < 0 ? ~ai : ai], n = pts.length / 2, rev = ai < 0;
      for (let k = first ? 0 : 1; k < n; k++) {
        const j = rev ? n - 1 - k : k;
        d += (first && k === 0 ? "M" : "L") + pts[2 * j].toFixed(1) + " " + pts[2 * j + 1].toFixed(1);
      }
      first = false;
    }
    return d + "Z";
  }
  const units = BM.units.map((u, i) => ({ i, gw: u[0], name: u[1], start: u[2], end: u[3], polys: u[4], lab: proj(u[5][0], u[5][1]), area: u[6], al: u[7], names: u[8], path: null }));
  const BLOC = {
    W: "Western bloc", w: "Leaned toward the West", E: "Soviet bloc", e: "Leaned toward the USSR", C: "Communist, independent of Moscow",
    N: "Non-aligned or neutral", X: "Colony of a Western power", A: "Axis power (to 1945)", O: "Occupied by the Axis (to 1945)",
  };
  function blocAt(u, y) { const k = Math.max(0, Math.min(u.al.length - 1, Math.floor(y) - BM.y0)); return u.al[k]; }
  function nameAt(u, y) { let n = u.name; for (const [yy, nm] of u.names) { if (yy <= Math.floor(y)) n = nm; } return n; }

  // ------------------------------------------------------------------ map setup
  const svg = $("map"), bsvg = $("berlin");
  const gUnits = $("gUnits"), gLabels = $("gLabels"), gSites = $("gSites"), gEvents = $("gEvents"), gSel = $("gSel");
  (function drawStatic() {
    let d = "";
    for (let lat = LAT_BOT; lat <= LAT_TOP; lat += 2) { const p = proj(-180, lat); d += (lat === LAT_BOT ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    for (let lat = LAT_TOP; lat >= LAT_BOT; lat -= 2) { const p = proj(180, lat); d += "L" + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    $("sphere").setAttribute("d", d + "Z");
    let g = "";
    for (let lon = -150; lon <= 150; lon += 30) for (let lat = LAT_BOT; lat <= LAT_TOP; lat += 2) { const p = proj(lon, lat); g += (lat === LAT_BOT ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    for (let lat = -30; lat <= 60; lat += 30) for (let lon = -180; lon <= 180; lon += 3) { const p = proj(lon, lat); g += (lon === -180 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
    s("path", { d: g }, $("gGrat"));
    let l = "";
    for (const a of BM.land) {
      let x = 0, y = 0;
      for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; const p = proj(x / Q, Math.max(LAT_BOT - 2, y / Q)); l += (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); }
      l += "Z";
    }
    s("path", { d: l }, $("gLand"));
  })();

  // generic pan/zoom for an SVG
  function makeZoomer(el2, full, minW, onChange) {
    const z = { view: { x: full.x, y: full.y, w: full.w, h: full.h }, full };
    z.set = (v) => {
      const r = el2.getBoundingClientRect(), aspect = (r.width || 1) / (r.height || 1);
      let { x, y, w } = v;
      w = Math.max(minW, Math.min(full.w * 1.5, w));
      let hh = w / aspect;
      const hMax = Math.max(full.h * 1.5, full.w * 1.05 / aspect);
      if (hh > hMax) { hh = hMax; w = hh * aspect; }
      x = Math.max(full.x - w * 0.5, Math.min(full.x + full.w - w * 0.5, x));
      y = Math.max(full.y - hh * 0.5, Math.min(full.y + full.h - hh * 0.5, y));
      z.view = { x, y, w, h: hh };
      el2.setAttribute("viewBox", x.toFixed(2) + " " + y.toFixed(2) + " " + w.toFixed(2) + " " + hh.toFixed(2));
      onChange();
    };
    z.fit = (x0, y0, x1, y1) => {
      const r = el2.getBoundingClientRect(), aspect = (r.width || 1) / (r.height || 1);
      let w = x1 - x0, hh = y1 - y0;
      if (w / hh < aspect) w = hh * aspect; else hh = w / aspect;
      z.set({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - hh / 2, w });
    };
    z.ppu = () => { const r = el2.getBoundingClientRect(); return (r.width || 1) / z.view.w; };
    z.toMap = (cx, cy) => { const r = el2.getBoundingClientRect(), v = z.view; return [v.x + (cx - r.left) / r.width * v.w, v.y + (cy - r.top) / r.height * v.h]; };
    z.zoomAt = (f, mx, my) => { const v = z.view, nw = v.w / f, fx = (mx - v.x) / v.w, fy = (my - v.y) / v.h; z.set({ x: mx - fx * nw, y: my - fy * (v.h / f), w: nw }); };
    z.center = (mx, my) => { const v = z.view; z.set({ x: mx - v.w / 2, y: my - v.h / 2, w: v.w }); };
    // pointer handling
    const pts = new Map(); let start = null, moved = false;
    el2.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0) return;
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      moved = false;
      start = { v: { ...z.view }, pts: new Map(pts) };
      el2.setPointerCapture(ev.pointerId);
    });
    el2.addEventListener("pointermove", (ev) => {
      if (!pts.has(ev.pointerId) || !start) return;
      pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      const r = el2.getBoundingClientRect(), k = start.v.w / r.width;
      if (pts.size === 1) {
        const [sx, sy] = start.pts.get(ev.pointerId) || [ev.clientX, ev.clientY];
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 4) { moved = true; el2.classList.add("dragging"); }
        if (moved) z.set({ x: start.v.x - dx * k, y: start.v.y - dy * k, w: start.v.w });
      } else if (pts.size === 2 && start.pts.size === 2) {
        const a = [...pts.values()], b = [...start.pts.values()];
        const d1 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), d0 = Math.hypot(b[0][0] - b[1][0], b[0][1] - b[1][1]);
        if (d0 > 0) {
          moved = true;
          const f = d1 / d0, cx = (b[0][0] + b[1][0]) / 2, cy = (b[0][1] + b[1][1]) / 2;
          const mx = start.v.x + (cx - r.left) * k, my = start.v.y + (cy - r.top) * k, nw = start.v.w / f;
          z.set({ x: mx - (cx - r.left) / r.width * nw, y: my - (cy - r.top) / r.height * (nw * start.v.h / start.v.w), w: nw });
        }
      }
    });
    const end = (ev) => { pts.delete(ev.pointerId); if (!pts.size) { start = null; el2.classList.remove("dragging"); } else start = { v: { ...z.view }, pts: new Map(pts) }; };
    el2.addEventListener("pointerup", end); el2.addEventListener("pointercancel", end);
    el2.addEventListener("click", (ev) => { if (moved) { ev.stopPropagation(); ev.preventDefault(); moved = false; } }, true);
    el2.addEventListener("wheel", (ev) => { ev.preventDefault(); const [mx, my] = z.toMap(ev.clientX, ev.clientY); z.zoomAt(ev.deltaY < 0 ? 1.25 : 0.8, mx, my); }, { passive: false });
    return z;
  }
  const zw = makeZoomer(svg, FULL, 8, () => onWorldZoom());
  const zb = makeZoomer(bsvg, BFULL, 60, () => onBerlinZoom());
  const REGIONS = { world: null, europe: [-12, 35, 45, 70], germany: [5.2, 47.0, 16.0, 55.2] };
  function fitLonLat(r) {
    const pts = [];
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) pts.push(proj(r[0] + (r[2] - r[0]) * i / 8, r[1] + (r[3] - r[1]) * j / 8));
    zw.fit(Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])));
  }
  function setView(v, keep) {
    state.view = v;
    document.querySelectorAll(".viewbtns button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    const isB = v === "berlin";
    svg.toggleAttribute("hidden", isB); bsvg.toggleAttribute("hidden", !isB);
    if (isB) { if (!keep) zb.fit(0, 0, BW, BH); drawBerlin(); }
    else if (!keep) { if (v === "world") zw.fit(FULL.x, FULL.y, FULL.x + FULL.w, FULL.y + FULL.h); else fitLonLat(REGIONS[v]); }
    if (v === "germany" && !keep && !state.mlm) { state.mlm = true; $("lyrMlm").checked = true; }
    if (!isB) redrawWorld();
    drawLegend();
  }
  document.querySelectorAll(".viewbtns button").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  const activeZ = () => (state.view === "berlin" ? zb : zw);
  $("zoomIn").addEventListener("click", () => { const z = activeZ(), v = z.view; z.zoomAt(1.5, v.x + v.w / 2, v.y + v.h / 2); });
  $("zoomOut").addEventListener("click", () => { const z = activeZ(), v = z.view; z.zoomAt(1 / 1.5, v.x + v.w / 2, v.y + v.h / 2); });
  $("zoomReset").addEventListener("click", () => setView(state.view));

  // ------------------------------------------------------------------ countries
  let visUnits = [];
  function drawUnits() {
    const iso = isoOf(state.date);
    const vis = units.filter((u) => u.start <= iso && u.end >= iso), on = new Set(vis.map((u) => u.i));
    let created = false;
    units.forEach((u) => {
      const show = on.has(u.i);
      if (show && !u.path) { u.path = s("path", { d: u.polys.map((p) => p.map(ringPath).join("")).join(""), "data-u": u.i }, gUnits); created = true; }
      if (u.path) u.path.style.display = show ? "" : "none";
    });
    visUnits = vis;
    vis.forEach((u) => { const c = state.bloc ? "b-" + blocAt(u, state.date) : ""; if (u.path.getAttribute("class") !== c) u.path.setAttribute("class", c); });
    if (created) units.filter((u) => u.path).sort((a, b) => b.area - a.area).forEach((u) => gUnits.appendChild(u.path));
    drawLabels();
  }
  function drawLabels() {
    clear(gLabels);
    if (!state.labels) return;
    const ppu = zw.ppu(), v = zw.view;
    const minArea = 1800 / (ppu * ppu * 8);
    const fs = 11 / ppu;
    for (const u of visUnits) {
      if (u.area < minArea * 2.2 && ppu < 3) continue;
      if (u.area * ppu * ppu < 260) continue;
      const [x, y] = u.lab;
      if (x < v.x || x > v.x + v.w || y < v.y || y > v.y + v.h) continue;
      const big = u.area * ppu * ppu > 6000;
      const t = s("text", { x, y, class: "lbl" + (big ? "" : " lbl-s"), "font-size": (big ? fs * 1.1 : fs * 0.88).toFixed(2), text: nameAt(u, state.date) }, gLabels);
      t.style.strokeWidth = (3 / ppu).toFixed(3);
    }
  }

  // ------------------------------------------------------------------ markers
  function markerShape(parent, side, r, fill, svgNS) {
    let sh;
    if (side === "east") sh = s("rect", { x: -r * 0.9, y: -r * 0.9, width: r * 1.8, height: r * 1.8, transform: "rotate(45)" }, parent);
    else if (side === "both") sh = s("path", { d: `M0 ${-r * 1.2}L${r * 1.1} ${r * 0.75}L${-r * 1.1} ${r * 0.75}Z` }, parent);
    else sh = s("circle", { r }, parent);
    sh.setAttribute("class", "shape");
    sh.style.fill = fill;
    return sh;
  }
  const dark = () => document.documentElement.dataset.theme === "dark" || (document.documentElement.dataset.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  function tagColor(id) { const t = tagById[id]; return t ? (dark() ? t.dark : t.color) : "#888"; }
  function evColor(e) { return state.color === "side" ? cssVar("--" + e.side) : tagColor(e.tags[0]); }

  function eventShown(e) {
    if (!e.tags.some((t) => state.tags.has(t))) return false;
    if (!state.sides.has(e.side) || !state.types.has(e.type)) return false;
    const end = e.ye || e.y;
    if (end < state.from || e.y > state.to + 0.999) return false;
    if (state.mode === "upto" && e.y > state.date + 1 / 24) return false;
    if (state.mode === "year" && !(e.y < Math.floor(state.date) + 1 && end >= Math.floor(state.date))) return false;
    if (state.mode === "active" && !(e.y <= state.date + 1 / 24 && end >= state.date - 1 / 24 - (e.ye ? 0 : 0.5))) return false;
    if (state.q) {
      const q = state.q.toLowerCase();
      const hay = (e.t + " " + e.place + " " + e.text + " " + (e.ag || []).join(" ") + " " + (e.spies || []).map((id) => spyById[id] ? spyById[id].name : "").join(" ")).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }
  const faded = (e) => state.mode === "upto" && (e.ye || e.y) < state.date - 3;
  let shown = [];

  // spread markers that overlap on screen
  function spread(list, pos, ppu) {
    const out = new Map(), cell = 9 / ppu, groups = [];
    for (const it of list) {
      const p = pos(it);
      let g = groups.find((gg) => Math.hypot(gg.x - p[0], gg.y - p[1]) < cell);
      if (!g) { g = { x: p[0], y: p[1], items: [] }; groups.push(g); }
      g.items.push(it);
    }
    for (const g of groups) {
      const n = g.items.length;
      if (n === 1) { out.set(g.items[0], [g.x, g.y]); continue; }
      g.items.forEach((it, k) => {
        // sunflower spiral, so big clusters stay compact
        const r = (7 * Math.sqrt(k + 0.5)) / ppu, a = k * 2.39996;
        out.set(it, [g.x + r * Math.cos(a), g.y + r * Math.sin(a)]);
      });
    }
    return out;
  }
  function drawEvents() {
    shown = EVENTS.filter(eventShown);
    if (state.sel && !shown.includes(evById[state.sel])) shown.push(evById[state.sel]);
    drawWorldEvents();
    if (state.view === "berlin") drawBerlinEvents();
    drawTimeline();
    buildList();
  }
  function drawWorldEvents() {
    clear(gEvents);
    if (!state.events) { drawSel(); return; }
    const ppu = zw.ppu(), r = 5.2 / ppu;
    const list = shown.slice().sort((a, b) => a.y - b.y);
    const pos = spread(list, (e) => proj(e.at[1], e.at[0]), ppu);
    for (const e of list) {
      const [x, y] = pos.get(e);
      const g = s("g", { class: "mk" + (faded(e) ? " faded" : ""), transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})`, "data-e": e.id }, gEvents);
      markerShape(g, e.side, r, evColor(e));
      e._wp = [x, y];
    }
    drawSel();
  }
  function drawSites() {
    clear(gSites);
    const ppu = zw.ppu(), r = 6 / ppu;
    const y = state.date;
    const list = SITES.filter((st) => ((st.kind === "mlm" ? state.mlm : state.sites)) && (st.from || 0) <= y && (!st.to || st.to >= y));
    const pos = spread(list, (st) => proj(st.at[1], st.at[0]), ppu);
    for (const st of list) {
      const [x, yy] = pos.get(st);
      const g = s("g", { class: "mk site " + st.side, transform: `translate(${x.toFixed(2)} ${yy.toFixed(2)})`, "data-s": st.id }, gSites);
      const sh = s("rect", { x: -r, y: -r, width: 2 * r, height: 2 * r, rx: r * 0.25, class: "shape" }, g);
      sh.style.strokeWidth = 2;
      s("text", { "font-size": (r * 1.25).toFixed(2), text: st.kind === "mlm" ? "M" : st.kind === "sigint" ? "S" : st.kind === "base" ? "B" : "H" }, g);
    }
  }
  function drawSel() {
    clear(gSel);
    const e = state.sel && evById[state.sel];
    if (!e || !e._wp || state.view === "berlin") return;
    const ppu = zw.ppu();
    s("circle", { cx: e._wp[0], cy: e._wp[1], r: 10 / ppu, class: "sel-ring" }, gSel);
    s("circle", { cx: e._wp[0], cy: e._wp[1], r: 15 / ppu, class: "sel-pulse" }, gSel);
  }
  let zoomRaf = 0;
  function redrawWorld() { if (svg.hasAttribute("hidden")) return; drawWorldEvents(); drawSites(); drawLabels(); }
  function onWorldZoom() {
    if (zoomRaf) return;
    zoomRaf = requestAnimationFrame(() => { zoomRaf = 0; redrawWorld(); });
  }

  // ------------------------------------------------------------------ Berlin diagram
  function bpath(pts) { return pts.map((p, i) => { const q = bproj(p[0], p[1]); return (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }).join("") + "Z"; }
  function drawBerlin() {
    const g = $("bBase"); clear(g);
    const ppu = zb.ppu(), fs = 12 / ppu;
    g.style.setProperty("--halo-w", (3 / ppu).toFixed(3));
    s("path", { d: bpath(BERLIN.east), class: "be" }, g);
    s("path", { d: bpath(BERLIN.west), class: "bw" }, g);
    const walled = state.date >= 1961.62;
    s("path", { d: bpath(BERLIN.west), class: "wall" + (walled ? "" : " pre") }, g);
    BERLIN.labels.forEach((l) => { const [x, y] = bproj(l.at[1], l.at[0]); s("text", { x, y, class: "blbl" + (l.big ? " big" : ""), "font-size": (l.big ? fs * 1.5 : fs).toFixed(2), "text-anchor": "middle", text: l.t }, g); });
    BERLIN.places.forEach((p) => {
      const [x, y] = bproj(p.at[1], p.at[0]);
      const pg = s("g", { class: "place" }, g);
      s("circle", { cx: x, cy: y, r: 2.2 / ppu }, pg);
      s("text", { x: x + 5 / ppu, y: y - 4 / ppu, "font-size": (fs * 0.9).toFixed(2), text: p.t }, pg);
    });
    const k = s("text", { x: 10 / ppu + zb.view.x, y: zb.view.y + zb.view.h - 10 / ppu, class: "bnote", "font-size": (fs * 0.9).toFixed(2), text: BERLIN.note + (walled ? " Thick line = the Berlin Wall around West Berlin (1961–1989)." : " Dashed line = sector boundary (no Wall before August 1961).") }, g);
    k.setAttribute("class", "bnote");
    if (state.date >= 1989.86) k.textContent = BERLIN.note + " The Wall was opened on November 9, 1989.";
    drawBerlinSites(); drawBerlinEvents();
  }
  function drawBerlinSites() {
    const g = $("bSites"); clear(g);
    const ppu = zb.ppu(), r = 7 / ppu, y = state.date;
    SITES.filter((st) => inBerlin(st.at) && (st.kind === "mlm" ? state.mlm : state.sites) && (st.from || 0) <= y && (!st.to || st.to >= y)).forEach((st) => {
      const [x, yy] = bproj(st.at[1], st.at[0]);
      const gg = s("g", { class: "mk site " + st.side, transform: `translate(${x.toFixed(1)} ${yy.toFixed(1)})`, "data-s": st.id }, g);
      s("rect", { x: -r, y: -r, width: 2 * r, height: 2 * r, rx: r * 0.25, class: "shape" }, gg);
      s("text", { "font-size": (r * 1.25).toFixed(2), text: st.kind === "mlm" ? "M" : st.kind === "sigint" ? "S" : "H" }, gg);
    });
  }
  function drawBerlinEvents() {
    const g = $("bEvents"); clear(g); clear($("bSel"));
    if (!state.events) return;
    const ppu = zb.ppu(), r = 6.5 / ppu;
    const list = shown.filter((e) => inBerlin(e.at)).sort((a, b) => a.y - b.y);
    const pos = spread(list, (e) => bproj(e.at[1], e.at[0]), ppu);
    for (const e of list) {
      const [x, y] = pos.get(e);
      const gg = s("g", { class: "mk" + (faded(e) ? " faded" : ""), transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})`, "data-e": e.id }, g);
      markerShape(gg, e.side, r, evColor(e));
      e._bp = [x, y];
      if (e.id === state.sel) {
        s("circle", { cx: x, cy: y, r: 12 / ppu, class: "sel-ring" }, $("bSel"));
        s("circle", { cx: x, cy: y, r: 18 / ppu, class: "sel-pulse" }, $("bSel"));
      }
    }
  }
  let bRaf = 0;
  function onBerlinZoom() { if (bRaf) return; bRaf = requestAnimationFrame(() => { bRaf = 0; if (state.view === "berlin" && !bsvg.hasAttribute("hidden")) drawBerlin(); }); }

  // ------------------------------------------------------------------ legend
  function legendMarker(parent, side, color, kind) {
    const w = s("svg", { width: 16, height: 16, viewBox: "-8 -8 16 16", "aria-hidden": "true" }, parent);
    if (kind === "site") {
      const r = s("rect", { x: -6, y: -6, width: 12, height: 12, rx: 2 }, w);
      r.style.fill = cssVar("--surface"); r.style.stroke = cssVar("--" + side); r.style.strokeWidth = 2;
    } else {
      const sh = markerShape(w, side, 5, color);
      sh.style.stroke = cssVar("--mk-stroke");
    }
    return w;
  }
  function drawLegend() {
    const L = $("legend"); clear(L);
    h("h4", { text: "Events: shape = whose operation" }, L);
    [["west", "Western (U.S., British, allied)"], ["east", "Soviet bloc"], ["both", "Both sides / context"]].forEach(([id, t]) => {
      const r = h("div", { class: "row" }, L); legendMarker(r, id, cssVar("--both")); h("span", { text: t }, r);
    });
    h("h4", { text: state.color === "side" ? "Color = side" : "Color = main discipline" }, L);
    if (state.color === "side") {
      [["west", "West"], ["east", "East"], ["both", "Both"]].forEach(([id, t]) => { const r = h("div", { class: "row" }, L); legendMarker(r, "west", cssVar("--" + id)); h("span", { text: t }, r); });
    } else {
      TAGS.forEach((t) => { const r = h("div", { class: "row" }, L); legendMarker(r, "west", tagColor(t.id)); h("span", { text: t.short + " — " + t.name.replace(/\s*\(.*\)$/, "") }, r); });
    }
    if (state.sites || state.mlm) {
      h("h4", { text: "Sites (outline color = side)" }, L);
      const rows = [];
      if (state.sites) rows.push(["H", "Headquarters"], ["S", "Listening (SIGINT) station"], ["B", "Air base / launch site"]);
      if (state.mlm) rows.push(["M", "Liaison mission site"]);
      rows.forEach(([k, t]) => { const r = h("div", { class: "row" }, L); legendMarker(r, "west", null, "site"); h("span", { text: k + " = " + t }, r); });
    }
    if (state.bloc && state.view !== "berlin") {
      h("h4", { text: "Countries (" + Math.floor(state.date) + ")" }, L);
      (state.date < 1946 ? ["W", "E", "N", "X", "A", "O"] : ["W", "w", "E", "e", "C", "N", "X"]).forEach((c) => {
        const r = h("div", { class: "row" }, L); const sw = h("span", { class: "sw" }, r); sw.style.background = cssVar("--b-" + c); h("span", { text: BLOC[c] }, r);
      });
    }
    if (state.view === "berlin") {
      h("h4", { text: "Berlin" }, L);
      [["--berlin-w", "West Berlin (U.S., British, French sectors)"], ["--berlin-e", "East Berlin (Soviet sector)"], ["--berlin-g", "East Germany (GDR)"]].forEach(([v, t]) => {
        const r = h("div", { class: "row" }, L); const sw = h("span", { class: "sw" }, r); sw.style.background = cssVar(v); h("span", { text: t }, r);
      });
    }
  }

  // ------------------------------------------------------------------ tooltip & clicks
  const tip = $("tip"), mapwrap = $("mapwrap");
  function showTip(cx, cy, title, sub) {
    clear(tip); h("b", { text: title }, tip); if (sub) h("span", { text: sub }, tip);
    tip.hidden = false;
    const r = mapwrap.getBoundingClientRect();
    let x = cx - r.left + 14, y = cy - r.top + 12;
    if (x + 290 > r.width) x = Math.max(4, cx - r.left - 290);
    if (y + 70 > r.height) y = cy - r.top - 60;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hoverMap(ev) {
    const t = ev.target.closest ? ev.target.closest("[data-e],[data-s],[data-u]") : null;
    if (!t) { tip.hidden = true; hlEvent(null); return; }
    if (t.dataset.e) { const e = evById[t.dataset.e]; showTip(ev.clientX, ev.clientY, e.t, fmtRange(e.d, e.e) + " · " + e.place); hlEvent(e.id); }
    else if (t.dataset.s) { const st = SITES.find((x) => x.id === t.dataset.s); showTip(ev.clientX, ev.clientY, st.n, st.text); }
    else { const u = units[+t.dataset.u]; showTip(ev.clientX, ev.clientY, nameAt(u, state.date), state.bloc ? BLOC[blocAt(u, state.date)] : ""); }
  }
  function clickMap(ev) {
    const t = ev.target.closest ? ev.target.closest("[data-e],[data-s]") : null;
    if (!t) return;
    if (t.dataset.e) selectEvent(t.dataset.e, { from: "map" });
    else { const st = SITES.find((x) => x.id === t.dataset.s); showSite(st); }
  }
  [svg, bsvg].forEach((x) => {
    x.addEventListener("pointermove", hoverMap);
    x.addEventListener("pointerleave", () => { tip.hidden = true; hlEvent(null); });
    x.addEventListener("click", clickMap);
  });
  let hlId = null;
  function hlEvent(id) {
    if (id === hlId) return;
    document.querySelectorAll(".mk.hl, .tmk.hl").forEach((n) => n.classList.remove("hl"));
    hlId = id;
    if (id) document.querySelectorAll(`[data-e="${id}"]`).forEach((n) => n.classList.add("hl"));
  }

  // ------------------------------------------------------------------ side panel
  function showSub(name) {
    ["detail", "list", "filter", "tours"].forEach((n) => {
      $("sp-" + n).hidden = n !== name;
      $("st-" + n).setAttribute("aria-selected", String(n === name));
    });
  }
  ["detail", "list", "filter", "tours"].forEach((n) => $("st-" + n).addEventListener("click", () => showSub(n)));
  function chip(parent, text, color, cls) {
    const c = h("span", { class: "chip" + (cls ? " " + cls : "") }, parent);
    if (color) { const d = h("span", { class: "dot" }, c); d.style.background = color; }
    h("span", { text }, c);
    return c;
  }
  function helpCard() {
    const box = $("detail"); clear(box);
    const d = h("div", { class: "detail help" }, box);
    h("h2", { text: "How to use the atlas" }, d);
    const ul = h("ul", null, d);
    [
      "Click a marker on the map or the timeline to read about an event. Markers on the map and timeline match.",
      "Shape shows whose operation it was: ● Western, ◆ Soviet bloc, ▲ both or context. Color shows the main intelligence discipline (change this under Filters).",
      "Drag the timeline slider (or press ▶) to move through time: borders, bloc colors and the Berlin Wall change with the date.",
      "Use World / Europe / Germany / Berlin to change the map. Germany shows the military liaison missions; Berlin shows a diagram of the divided city.",
      "Filters lets you choose disciplines (HUMINT, SIGINT…), sides, kinds of events and dates. Tours walk you through a topic step by step.",
      "Keyboard: ← → move one month, Shift + ← → one year, N / P next or previous event, + − zoom.",
    ].forEach((t) => h("li", { text: t }, ul));
    h("h4", { text: "Intelligence disciplines" }, d);
    TAGS.forEach((t) => { const p = h("p", { class: "small" }, d); const c = chip(p, t.short, tagColor(t.id)); c.style.marginRight = "6px"; p.appendChild(document.createTextNode(t.about)); });
  }
  function eventCard(e) {
    const box = $("detail"); clear(box);
    const d = h("article", { class: "detail" }, box);
    h("div", { class: "when", text: fmtRange(e.d, e.e) }, d);
    h("h2", { text: e.t }, d);
    h("p", { class: "where", text: "📍 " + e.place }, d);
    const chips = h("div", { class: "chips" }, d);
    chip(chips, SIDES[e.side].name, null, e.side);
    e.tags.forEach((t) => chip(chips, tagById[t].short, tagColor(t)));
    chip(chips, TYPES[e.type] || e.type);
    if (e.ag && e.ag.length) { h("h4", { text: "Agencies involved" }, d); h("p", { text: e.ag.join(" · ") }, d); }
    h("h4", { text: "What happened" }, d); h("p", { text: e.text }, d);
    h("h4", { text: "Why it matters" }, d); h("p", { text: e.why }, d);
    const sp = spyEvents[e.id] ? [...spyEvents[e.id]].filter((id) => spyById[id]) : [];
    if (sp.length) {
      h("h4", { text: "Spies connected to this event" }, d);
      const row = h("div", { class: "spylinks" }, d);
      sp.forEach((id) => { const b = h("button", { type: "button", class: "small", text: "🕵 " + spyById[id].name }, row); b.addEventListener("click", () => openSpy(id)); });
    }
    if (tourOf[e.id]) {
      h("h4", { text: "Part of these tours" }, d);
      const row = h("div", { class: "spylinks" }, d);
      tourOf[e.id].forEach((t) => { const b = h("button", { type: "button", class: "small", text: "🧭 " + t.t }, row); b.addEventListener("click", () => startTour(t.id, t.steps.indexOf(e.id))); });
    }
    const nav = h("div", { class: "navrow" }, d);
    const mode = state.mode; state.mode = "all";
    const list = EVENTS.filter((x) => x === e || eventShown(x)).sort((a, b) => a.y - b.y), i = list.indexOf(e);
    state.mode = mode;
    const pb = h("button", { type: "button", class: "small", text: "◀ Earlier" }, nav); pb.disabled = i <= 0;
    pb.addEventListener("click", () => selectEvent(list[i - 1].id));
    const zb2 = h("button", { type: "button", class: "small", text: "🔍 Zoom to" }, nav); zb2.addEventListener("click", () => zoomTo(e));
    const nb = h("button", { type: "button", class: "small", text: "Later ▶" }, nav); nb.disabled = i < 0 || i >= list.length - 1;
    nb.addEventListener("click", () => selectEvent(list[i + 1].id));
  }
  function showSite(st) {
    const box = $("detail"); clear(box);
    const d = h("article", { class: "detail" }, box);
    const kinds = { hq: "Headquarters", sigint: "Signals-intelligence (listening) station", base: "Air base / launch site", mlm: "Military liaison mission site" };
    h("div", { class: "when", text: kinds[st.kind] + (st.from ? " · " + st.from + (st.to ? "–" + st.to : "–") : "") }, d);
    h("h2", { text: st.n }, d);
    const chips = h("div", { class: "chips" }, d); chip(chips, st.side === "west" ? "Western" : "Soviet bloc", null, st.side);
    h("p", { text: st.text }, d);
    const back = h("button", { type: "button", class: "small", text: "Back to help" }, d); back.addEventListener("click", helpCard);
    showSub("detail");
  }
  function zoomTo(e) {
    if (state.view === "berlin" && inBerlin(e.at)) { const [x, y] = bproj(e.at[1], e.at[0]); zb.set({ x: x - 150, y: y - 100, w: 300 }); return; }
    if (state.view === "berlin") setView("world", true);
    if (inBerlin(e.at)) { setView("berlin", true); const [x, y] = bproj(e.at[1], e.at[0]); zb.set({ x: x - 200, y: y - 130, w: 400 }); return; }
    const [x, y] = proj(e.at[1], e.at[0]);
    zw.set({ x: x - 30, y: y - 18, w: 60 });
  }
  function ensureVisible(e) {
    if (state.view === "berlin") { if (!inBerlin(e.at)) setView("world"); else return; }
    const [x, y] = proj(e.at[1], e.at[0]), v = zw.view, m = v.w * 0.06;
    if (x < v.x + m || x > v.x + v.w - m || y < v.y + m || y > v.y + v.h - m) {
      // jump far: zoom out to a continent-sized view around the event, so students keep their bearings
      const w = Math.max(v.w, 260);
      if (state.view !== "world") setView("world", true);
      zw.set({ x: x - w / 2, y: y - (w * v.h / v.w) / 2, w });
    }
  }
  function selectEvent(id, opts) {
    const e = evById[id]; if (!e) return;
    opts = opts || {};
    state.sel = id; state.spy = null;
    if (opts.from !== "map") ensureVisible(e);
    if (!opts.keepDate) setDate(Math.max(state.from, Math.min(e.y, Y_MAX - 0.01)), true);
    drawEvents();
    eventCard(e);
    showSub("detail");
    scrollTimelineTo(e);
  }

  // ------------------------------------------------------------------ event list
  function buildList() {
    const ol = $("eventList"); clear(ol);
    const list = shown.slice().sort((a, b) => a.y - b.y);
    $("listCount").textContent = list.length + " of " + EVENTS.length + " events shown (change this under Filters).";
    list.forEach((e) => {
      const b = h("button", { type: "button", class: e.id === state.sel ? "sel" : "" }, h("li", null, ol));
      const w = s("svg", { width: 14, height: 14, viewBox: "-7 -7 14 14", "aria-hidden": "true" }, b);
      markerShape(w, e.side, 4.5, evColor(e));
      const t = h("span", null, b);
      h("span", { class: "d", text: fmtRange(e.d, e.e) }, t);
      t.appendChild(document.createTextNode(e.t));
      b.addEventListener("click", () => selectEvent(e.id));
      b.addEventListener("mouseenter", () => hlEvent(e.id));
    });
  }
  let qTimer = 0;
  $("search").addEventListener("input", () => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = $("search").value.trim(); drawEvents(); }, 150); });

  // ------------------------------------------------------------------ filters
  function buildFilters() {
    const tl = $("tagList"); clear(tl);
    TAGS.forEach((t) => {
      const l = h("label", { title: t.about }, tl);
      const c = h("input", { type: "checkbox", value: t.id }, l); c.checked = state.tags.has(t.id);
      c.addEventListener("change", () => { c.checked ? state.tags.add(t.id) : state.tags.delete(t.id); drawEvents(); });
      const sw = h("span", { class: "swatch" }, l); sw.style.background = tagColor(t.id);
      h("span", { text: t.name }, l);
    });
    const sl = $("sideList"); clear(sl);
    Object.entries(SIDES).forEach(([id, sd]) => {
      const l = h("label", null, sl);
      const c = h("input", { type: "checkbox", value: id }, l); c.checked = state.sides.has(id);
      c.addEventListener("change", () => { c.checked ? state.sides.add(id) : state.sides.delete(id); drawEvents(); });
      const w = s("svg", { width: 14, height: 14, viewBox: "-7 -7 14 14", "aria-hidden": "true" }, l); markerShape(w, id, 4.5, cssVar("--both"));
      h("span", { text: sd.name + " — " + sd.about }, l);
    });
    const yl = $("typeList"); clear(yl);
    Object.entries(TYPES).forEach(([id, name]) => {
      const l = h("label", null, yl);
      const c = h("input", { type: "checkbox", value: id }, l); c.checked = state.types.has(id);
      c.addEventListener("change", () => { c.checked ? state.types.add(id) : state.types.delete(id); drawEvents(); });
      h("span", { text: name }, l);
    });
    ["optFrom", "optTo"].forEach((id) => {
      const sel = $(id); clear(sel);
      for (let y = Y_MIN; y <= Y_MAX - (id === "optFrom" ? 1 : 0); y++) h("option", { value: y, text: y }, sel);
    });
    syncControls();
  }
  function syncControls() {
    document.querySelectorAll("#tagList input").forEach((c) => { c.checked = state.tags.has(c.value); });
    document.querySelectorAll("#sideList input").forEach((c) => { c.checked = state.sides.has(c.value); });
    document.querySelectorAll("#typeList input").forEach((c) => { c.checked = state.types.has(c.value); });
    $("optMode").value = state.mode; $("optColor").value = state.color; $("optLanes").value = state.lanes;
    $("optFrom").value = String(Math.floor(state.from)); $("optTo").value = String(Math.min(Y_MAX, Math.ceil(state.to)));
    $("optEras").checked = state.eras; $("optLeadersSpy").checked = state.leadersSpy; $("optLeadersPol").checked = state.leadersPol;
    $("lyrBloc").checked = state.bloc; $("lyrLabels").checked = state.labels; $("lyrSites").checked = state.sites; $("lyrMlm").checked = state.mlm; $("lyrEvents").checked = state.events;
    $("search").value = state.q;
  }
  $("tagAll").addEventListener("click", () => { state.tags = new Set(TAGS.map((t) => t.id)); syncControls(); drawEvents(); });
  $("tagNone").addEventListener("click", () => { state.tags = new Set(); syncControls(); drawEvents(); });
  $("optMode").addEventListener("change", () => { state.mode = $("optMode").value; drawEvents(); });
  $("optColor").addEventListener("change", () => { state.color = $("optColor").value; drawEvents(); drawLegend(); });
  $("optLanes").addEventListener("change", () => { state.lanes = $("optLanes").value; drawTimeline(); });
  $("optEras").addEventListener("change", () => { state.eras = $("optEras").checked; drawTimeline(); });
  $("optLeadersSpy").addEventListener("change", () => { state.leadersSpy = $("optLeadersSpy").checked; drawTimeline(); });
  $("optLeadersPol").addEventListener("change", () => { state.leadersPol = $("optLeadersPol").checked; drawTimeline(); });
  function setRange(a, b) {
    state.from = Math.max(Y_MIN, Math.min(a, Y_MAX - 1)); state.to = Math.max(state.from + 1, Math.min(b, Y_MAX));
    if (state.date < state.from || state.date > state.to) setDate(state.from, true);
    syncControls(); drawEvents(); updateSlider();
  }
  $("optFrom").addEventListener("change", () => setRange(+$("optFrom").value, state.to));
  $("optTo").addEventListener("change", () => setRange(state.from, +$("optTo").value));
  [["All years", Y_MIN, Y_MAX], ["1943–1953", 1943, 1953], ["1953–1962", 1953, 1962], ["1962–1975", 1962, 1975], ["1975–1985", 1975, 1985], ["1985–1991", 1985, 1991], ["1991–2001", 1991, 2002]].forEach(([t, a, b]) => {
    const btn = h("button", { type: "button", class: "small", text: t }, $("rangePresets"));
    btn.addEventListener("click", () => setRange(a, b));
  });
  [["lyrBloc", "bloc"], ["lyrLabels", "labels"], ["lyrSites", "sites"], ["lyrMlm", "mlm"], ["lyrEvents", "events"]].forEach(([id, k]) => {
    $(id).addEventListener("change", () => { state[k] = $(id).checked; drawUnits(); drawSites(); drawEvents(); if (state.view === "berlin") drawBerlin(); drawLegend(); });
  });
  $("resetFilters").addEventListener("click", () => {
    const d = DEFAULT();
    Object.assign(state, { tags: d.tags, sides: d.sides, types: d.types, mode: d.mode, from: d.from, to: d.to, color: d.color, lanes: d.lanes, q: "", bloc: true, labels: true, sites: true, events: true });
    syncControls(); drawUnits(); drawSites(); drawEvents(); drawLegend(); updateSlider();
  });

  // ------------------------------------------------------------------ date & slider
  const slider = $("dateSlider");
  function updateSlider() {
    slider.min = String(yearToIdx(state.from)); slider.max = String(yearToIdx(Math.min(state.to + 1, Y_MAX) - 1 / 12));
    slider.value = String(yearToIdx(state.date));
    slider.setAttribute("aria-valuetext", monthLabel(state.date));
  }
  function eraOf(y) { const e = ERAS.find((x) => y >= x.from && y < x.to); return e ? e.name : ""; }
  function setDate(y, quiet) {
    const prevYear = Math.floor(state.date);
    state.date = Math.max(Y_MIN, Math.min(Y_MAX - 1 / 12, y));
    const label = monthLabel(state.date);
    $("tlDate").textContent = label; $("mapDate").textContent = label; $("mapEra").textContent = eraOf(state.date);
    updateSlider();
    drawUnits(); drawSites();
    if (Math.floor(state.date) !== prevYear) drawLegend();
    if (state.view === "berlin") drawBerlin();
    moveCursor();
    if (!quiet && state.mode !== "all") drawEvents();
  }
  slider.addEventListener("input", () => setDate(idxToYear(+slider.value)));
  $("prevYear").addEventListener("click", () => setDate(state.date - 1));
  $("nextYear").addEventListener("click", () => setDate(state.date + 1));
  let playTimer = 0;
  function setPlaying(p) {
    clearInterval(playTimer); playTimer = 0;
    $("play").textContent = p ? "❚❚" : "▶"; $("play").setAttribute("aria-label", p ? "Pause" : "Play");
    if (!p) return;
    if (state.mode === "all") { state.mode = "upto"; syncControls(); }
    if (state.date >= state.to + 1 - 1 / 12 - 0.01 || state.date >= Y_MAX - 0.1) setDate(state.from);
    playTimer = setInterval(() => {
      if (state.date + 1 / 12 > Math.min(state.to + 1, Y_MAX) - 1 / 12) { setPlaying(false); return; }
      setDate(state.date + 1 / 12);
    }, 90);
  }
  $("play").addEventListener("click", () => setPlaying(!playTimer));
  function stepEvent(dir) {
    // step through every event that passes the filters, whatever the date mode, so "next" can move forward in time
    const mode = state.mode; state.mode = "all";
    const list = EVENTS.filter(eventShown).sort((a, b) => a.y - b.y);
    state.mode = mode;
    if (!list.length) return;
    const cur = state.sel ? evById[state.sel] : null;
    let n;
    if (cur && list.includes(cur)) n = list[list.indexOf(cur) + dir];
    else n = dir > 0 ? list.find((e) => e.y > state.date) : [...list].reverse().find((e) => e.y < state.date);
    if (n) selectEvent(n.id);
  }
  $("prevEvent").addEventListener("click", () => stepEvent(-1));
  $("nextEvent").addEventListener("click", () => stepEvent(1));

  // ------------------------------------------------------------------ timeline
  const tl = $("tl"), tlScroll = $("tlScroll");
  const TL_LEFT = 92, TL_RIGHT = 14, LANE_H = 18;
  let tlX = null, tlW = 800, laneY = {};
  function lanesDef() {
    if (state.lanes === "side") return Object.entries(SIDES).map(([id, sd]) => [id, sd.short, (e) => e.side === id]);
    if (state.lanes === "type") return Object.entries(TYPES).map(([id, nm]) => [id, nm.split(" /")[0], (e) => e.type === id]);
    if (state.lanes === "none") return [["all", "Events", () => true]];
    return TAGS.map((t) => [t.id, t.short, (e) => e.tags[0] === t.id]);
  }
  function drawTimeline() {
    clear(tl);
    tlW = Math.max(320, tlScroll.clientWidth || 800);
    const x0 = state.from, x1 = Math.min(state.to + 1, Y_MAX);
    tlX = (y) => TL_LEFT + (y - x0) / (x1 - x0) * (tlW - TL_LEFT - TL_RIGHT);
    let y = 0;
    // axis
    const ax = s("g", { class: "axis" }, tl);
    const pxYear = (tlW - TL_LEFT - TL_RIGHT) / (x1 - x0);
    const step = [1, 2, 5, 10, 20].find((st) => st * pxYear >= 38) || 20;
    const axisY = 14;
    for (let yr = Math.ceil(x0 / step) * step; yr <= x1; yr += step) {
      const x = tlX(yr);
      s("line", { x1: x, x2: x, y1: axisY + 2, y2: 2000 }, ax);
      if (x < tlW - 26) s("text", { x: x + 2, y: axisY - 2, text: yr }, ax);
    }
    y = axisY + 4;
    const band = (rows, cls, label) => {
      const g = s("g", { class: "band" }, tl);
      s("text", { x: 4, y: y + 11, class: "lane-label", text: label }, g);
      rows.forEach(([n, a, b], i) => {
        if (b < x0 || a > x1) return;
        const xa = tlX(Math.max(a, x0)), xb = tlX(Math.min(b, x1));
        const r = s("g", { class: "band " + cls }, g);
        s("rect", { x: xa, y, width: Math.max(1, xb - xa), height: 14 }, r);
        s("title", { text: n + " (" + Math.floor(a) + "–" + (b >= 2002 ? "" : Math.floor(b)) + ")" }, r);
        if (xb - xa > n.length * 5.6) s("text", { x: xa + 3, y: y + 10.5, text: n }, r);
        else if (xb - xa > 18) s("text", { x: xa + 2, y: y + 10.5, text: n.split(" ")[0].slice(0, Math.floor((xb - xa) / 6)) }, r);
        void i;
      });
      y += 16;
    };
    if (state.eras) {
      const g = s("g", { class: "era" }, tl);
      s("text", { x: 4, y: y + 11, class: "lane-label", text: "Era" }, g);
      ERAS.forEach((e) => {
        if (e.to < x0 || e.from > x1) return;
        const xa = tlX(Math.max(e.from, x0)), xb = tlX(Math.min(e.to, x1));
        s("rect", { x: xa, y, width: Math.max(1, xb - xa), height: 14 }, g);
        const t = s("text", { x: xa + 3, y: y + 10.5, text: e.name }, g);
        if ((xb - xa) < e.name.length * 5.5) t.textContent = (xb - xa) > 40 ? e.name.slice(0, Math.floor((xb - xa) / 6) - 1) + "…" : "";
        s("title", { text: e.name }, g);
      });
      y += 16;
    }
    if (state.leadersSpy) { band(LEADERS.dci, "west", "CIA (DCI)"); band(LEADERS.kgb, "east", "Soviet security"); }
    if (state.leadersPol) { band(LEADERS.us, "west", "U.S. president"); band(LEADERS.ussr, "east", "Soviet leader"); }
    y += 2;
    // lanes
    const lanes = lanesDef();
    laneY = {};
    const laneStart = y;
    lanes.forEach(([id, label], i) => {
      if (i % 2 === 0) s("rect", { x: 0, y, width: tlW, height: LANE_H, class: "lane-bg" }, tl);
      s("text", { x: 4, y: y + 12.5, class: "lane-label", text: label }, tl);
      laneY[id] = y + LANE_H / 2;
      y += LANE_H;
    });
    const total = y + 6;
    tl.setAttribute("height", total); tl.setAttribute("viewBox", `0 0 ${tlW} ${total}`);
    // scrub area (click/drag on empty space to set date)
    const scrub = s("rect", { x: TL_LEFT, y: 0, width: tlW - TL_LEFT, height: total, class: "scrub" }, tl);
    scrub.addEventListener("pointerdown", (ev) => {
      scrub.setPointerCapture(ev.pointerId);
      const mv = (e2) => { const r = tl.getBoundingClientRect(); const px = (e2.clientX - r.left) * (tlW / r.width); setDate(x0 + (px - TL_LEFT) / (tlW - TL_LEFT - TL_RIGHT) * (x1 - x0)); };
      mv(ev);
      const up = () => { scrub.removeEventListener("pointermove", mv); scrub.removeEventListener("pointerup", up); scrub.removeEventListener("pointercancel", up); };
      scrub.addEventListener("pointermove", mv); scrub.addEventListener("pointerup", up); scrub.addEventListener("pointercancel", up);
    });
    // markers (stack within a lane when crowded)
    const gm = s("g", null, tl);
    lanes.forEach(([id, , test]) => {
      const list = shown.filter(test).sort((a, b) => a.y - b.y);
      const lastX = [-99, -99, -99];
      list.forEach((e) => {
        const x = tlX(Math.max(e.y, x0));
        let row = 0;
        for (let k = 0; k < 3; k++) { if (x - lastX[k] > 7) { row = k; break; } row = (x - lastX[0] > x - lastX[1]) ? 0 : 1; }
        lastX[row] = x;
        const yy = laneY[id] + [0, -5, 5][row];
        if (e.ye && e.ye > e.y) {
          const ln = s("line", { x1: x, x2: tlX(Math.min(e.ye, x1)), y1: yy, y2: yy, class: "span" }, gm);
          ln.style.stroke = evColor(e);
        }
        const g = s("g", { class: "tmk" + (faded(e) ? " faded" : ""), transform: `translate(${x.toFixed(1)} ${yy})`, "data-e": e.id }, gm);
        markerShape(g, e.side, 4, evColor(e));
        e._tp = [x, yy];
      });
    });
    // selection ring
    const se = state.sel && evById[state.sel];
    if (se && se._tp && shown.includes(se)) s("circle", { cx: se._tp[0], cy: se._tp[1], r: 8, class: "selr" }, gm);
    // cursor
    const cur = s("g", { class: "cursor", id: "tlCursor" }, tl);
    s("line", { x1: 0, x2: 0, y1: 4, y2: total }, cur);
    s("path", { d: "M-5 0L5 0L0 7Z" }, cur);
    moveCursor();
    void laneStart;
  }
  function moveCursor() { const c = $("tlCursor"); if (c && tlX) c.setAttribute("transform", `translate(${tlX(state.date).toFixed(1)} 0)`); }
  function scrollTimelineTo(e) {
    if (!e._tp) return;
    const r = tl.getBoundingClientRect(), k = r.height / (+tl.getAttribute("height") || 1);
    const y = e._tp[1] * k;
    if (y < tlScroll.scrollTop || y > tlScroll.scrollTop + tlScroll.clientHeight - 10) tlScroll.scrollTop = Math.max(0, y - tlScroll.clientHeight / 2);
  }
  tl.addEventListener("pointermove", (ev) => {
    const t = ev.target.closest ? ev.target.closest("[data-e]") : null;
    hlEvent(t ? t.dataset.e : null);
    if (t) { const e = evById[t.dataset.e]; t.setAttribute("aria-label", e.t); }
  });
  tl.addEventListener("click", (ev) => { const t = ev.target.closest ? ev.target.closest("[data-e]") : null; if (t) selectEvent(t.dataset.e); });
  tl.addEventListener("pointerover", (ev) => {
    const t = ev.target.closest ? ev.target.closest("[data-e]") : null;
    if (t && !t.querySelector("title")) s("title", { text: evById[t.dataset.e].t + " (" + fmtRange(evById[t.dataset.e].d, evById[t.dataset.e].e) + ")" }, t);
  });

  // ------------------------------------------------------------------ tours
  function tourPanel() {
    const box = $("tourBox"); clear(box);
    if (state.tour) {
      const t = TOURS.find((x) => x.id === state.tour), i = state.tourStep, e = evById[t.steps[i]];
      const d = h("div", { class: "tour" }, box);
      h("p", { class: "muted small", text: "Guided tour · step " + (i + 1) + " of " + t.steps.length }, d);
      h("h3", { text: t.t }, d);
      const pr = h("div", { class: "tourprog" }, d); h("div", null, pr).style.width = ((i + 1) / t.steps.length * 100) + "%";
      if (i === 0) h("p", { text: t.intro }, d);
      h("p", null, d).appendChild(document.createTextNode(fmtDate(e.d) + ": " + e.t));
      const nav = h("div", { class: "navrow" }, d);
      const pb = h("button", { type: "button", text: "◀ Back" }, nav); pb.disabled = i === 0;
      pb.addEventListener("click", () => startTour(t.id, i - 1));
      const nb = h("button", { type: "button", class: "primary", text: i === t.steps.length - 1 ? "Finish" : "Next ▶" }, nav);
      nb.addEventListener("click", () => { if (i === t.steps.length - 1) { state.tour = null; tourPanel(); } else startTour(t.id, i + 1); });
      const rd = h("button", { type: "button", class: "small", text: "Read this step in Details" }, d);
      rd.addEventListener("click", () => showSub("detail"));
      const ex = h("button", { type: "button", class: "small", text: "End tour" }, d); ex.style.marginLeft = "6px";
      ex.addEventListener("click", () => { state.tour = null; tourPanel(); });
      return;
    }
    h("p", { class: "muted", text: "Each tour walks through connected events on the map and timeline. The event's full story opens in the Details tab." }, box);
    const ul = h("ul", { class: "tourlist" }, box);
    TOURS.forEach((t) => {
      const b = h("button", { type: "button" }, h("li", null, ul));
      h("b", { text: "🧭 " + t.t + " (" + t.steps.length + " stops)" }, b);
      h("span", { class: "muted", text: t.intro }, b);
      b.addEventListener("click", () => startTour(t.id, 0));
    });
  }
  function startTour(id, step) {
    const t = TOURS.find((x) => x.id === id); if (!t) return;
    state.tour = id; state.tourStep = Math.max(0, Math.min(step || 0, t.steps.length - 1));
    const e = evById[t.steps[state.tourStep]];
    if (state.tourStep === 0) {
      if (id === "berlin") setView("berlin"); else if (id === "liaison") setView("germany"); else if (state.view === "berlin" && !inBerlin(e.at)) setView("world");
    }
    if (state.tab !== "atlas") showTab("atlas");
    selectEvent(e.id);
    tourPanel(); showSub("tours");
  }

  // ------------------------------------------------------------------ spies tab
  const spyCmp = new Set();
  function spyFiltered() {
    const side = (document.querySelector("input[name=spySide]:checked") || {}).value || "all";
    const mot = $("spyMotive").value, fate = $("spyFate").value, q = $("spySearch").value.trim().toLowerCase(), sort = $("spySort").value;
    let list = SPIES.filter((p) => (side === "all" || p.side === side) && (!mot || p.motive.includes(mot)) && (!fate || p.fate === fate) &&
      (!q || (p.name + " " + p.code + " " + p.service + " " + p.role + " " + p.nat).toLowerCase().includes(q)));
    list = list.slice().sort(sort === "name" ? (a, b) => a.name.localeCompare(b.name) : sort === "side" ? (a, b) => a.side.localeCompare(b.side) || a.y0 - b.y0 : (a, b) => a.y0 - b.y0 || a.name.localeCompare(b.name));
    return list;
  }
  let spyInit = false;
  function renderSpies() {
    if (!spyInit) {
      spyInit = true;
      Object.entries(MOTIVES).forEach(([id, m]) => h("option", { value: id, text: m.name }, $("spyMotive")));
      Object.entries(FATES).forEach(([id, f]) => h("option", { value: id, text: f }, $("spyFate")));
      ["spyMotive", "spyFate", "spySort"].forEach((id) => $(id).addEventListener("change", renderSpies));
      $("spySearch").addEventListener("input", renderSpies);
      document.querySelectorAll("input[name=spySide]").forEach((r) => r.addEventListener("change", renderSpies));
    }
    const list = spyFiltered();
    // gantt
    const G = $("spyGantt"); clear(G);
    const g0 = 1934, g1 = 2002, px = (y) => ((y - g0) / (g1 - g0) * 100).toFixed(2) + "%";
    const key = h("div", { class: "keyline" }, G);
    const k1 = h("span", null, key); h("i", { class: "east" }, k1); k1.appendChild(document.createTextNode("Spied for the USSR / East"));
    const k2 = h("span", null, key); h("i", { class: "west" }, k2); k2.appendChild(document.createTextNode("Spied for the West"));
    const ax = h("div", { class: "axis" }, G);
    for (let y = 1940; y <= 2000; y += 10) h("span", { text: y }, ax).style.left = px(y);
    list.forEach((p) => {
      const row = h("div", { class: "row" }, G);
      h("span", { class: "n", text: p.name.replace(/\s*\(.*\)$/, "") }, row);
      const tr = h("div", { class: "track" }, row);
      const b = h("button", { type: "button", class: "bar " + p.side + (state.spy === p.id ? " sel" : ""), "aria-label": p.name + ", " + p.years, title: p.name + " (" + p.years + ")" }, tr);
      b.style.left = px(p.y0); b.style.width = "calc(" + px(p.y1 + 1) + " - " + px(p.y0) + ")";
      b.addEventListener("click", () => openSpy(p.id, true));
    });
    // stats
    const S = $("spyStats"); clear(S);
    const statBlock = (title, entries, test) => {
      const d = h("div", null, S); h("h4", { text: title }, d);
      const max = Math.max(1, ...entries.map(([id]) => list.filter((p) => test(p, id)).length));
      entries.forEach(([id, name]) => {
        const e = list.filter((p) => test(p, id) && p.side === "east").length, w = list.filter((p) => test(p, id) && p.side === "west").length;
        const r = h("div", { class: "stat" }, d);
        h("span", { text: name }, r);
        const bars = h("div", { class: "bars", role: "img", "aria-label": name + ": " + e + " for the USSR, " + w + " for the West" }, r);
        h("i", { class: "east" }, bars).style.width = (e / max * 100) + "%";
        h("i", { class: "west" }, bars).style.width = (w / max * 100) + "%";
        h("span", { class: "v", text: e + w }, r);
      });
    };
    statBlock("Motives (MICE)", Object.entries(MOTIVES).map(([id, m]) => [id, m.name]), (p, id) => p.motive.includes(id));
    statBlock("What happened to them", Object.entries(FATES), (p, id) => p.fate === id);
    // cards
    $("spyCountH").textContent = list.length + (list.length === 1 ? " spy" : " spies");
    const U = $("spyCards"); clear(U);
    list.forEach((p) => {
      const li = h("li", { class: p.side + (state.spy === p.id ? " sel" : "") }, U);
      const b = h("button", { type: "button", class: "linkish nm", text: p.name }, li);
      b.addEventListener("click", () => openSpy(p.id, true));
      h("span", { class: "meta", text: (p.side === "east" ? "Spied for the USSR/East" : "Spied for the West") + " · " + p.years }, li);
      h("span", { class: "meta", text: p.role }, li);
      const chips = h("div", { class: "chips" }, li);
      p.motive.forEach((m) => chip(chips, MOTIVES[m].name));
      chip(chips, FATES[p.fate], null, p.side);
      const cl = h("label", { class: "cmp" }, li);
      const cb = h("input", { type: "checkbox" }, cl); cb.checked = spyCmp.has(p.id);
      cl.appendChild(document.createTextNode("Compare"));
      cb.addEventListener("change", () => {
        if (cb.checked) { spyCmp.add(p.id); if (spyCmp.size > 2) spyCmp.delete([...spyCmp][0]); } else spyCmp.delete(p.id);
        renderSpies();
      });
    });
    if (!list.length) h("li", { text: "No spies match these filters." }, U);
    spyDetail();
    renderCompare();
  }
  function spyDetail() {
    const box = $("spyDetail"); clear(box);
    const p = state.spy && spyById[state.spy];
    if (!p) {
      h("h3", { text: "Choose a spy" }, box);
      h("p", { class: "muted", text: "Click a name or a bar to read their file: how they were recruited, how they operated, what they gave away, how they were caught, and what happened to them." }, box);
      h("h4", { text: "Why people spied: MICE" }, box);
      Object.values(MOTIVES).forEach((m) => { const pp = h("p", null, box); h("b", { text: m.name + ": " }, pp); pp.appendChild(document.createTextNode(m.about)); });
      return;
    }
    h("p", { class: "muted small", text: (p.side === "east" ? "Spied for the USSR / Soviet bloc" : "Spied for the West") + " · " + p.years }, box);
    h("h3", { text: p.name }, box);
    if (p.code) h("p", { class: "muted", text: "Code name(s): " + p.code }, box);
    const chips = h("div", { class: "chips" }, box);
    chip(chips, p.nat); chip(chips, "Worked for: " + p.service, null, p.side);
    (p.kind || []).forEach((k) => chip(chips, k));
    p.motive.forEach((m) => chip(chips, "Motive: " + MOTIVES[m].name));
    if (p.ring) chip(chips, p.ring);
    h("h4", { text: "Position" }, box); h("p", { text: p.role }, box);
    [["Recruitment", p.recruited], ["How they operated", p.operated], ["What they provided", p.provided], ["How they were caught", p.caught], ["What happened to them", p.fate_text]].forEach(([t, v]) => {
      h("h4", { text: t }, box); h("p", { text: v }, box);
    });
    const evs = (p.events || []).filter((id) => evById[id]);
    if (evs.length) {
      h("h4", { text: "On the map and timeline" }, box);
      const row = h("div", { class: "spylinks" }, box);
      evs.forEach((id) => { const b = h("button", { type: "button", class: "small", text: "📍 " + evById[id].t }, row); b.addEventListener("click", () => { showTab("atlas"); selectEvent(id); }); });
    }
    const pr = h("button", { type: "button", class: "small", text: "🖨 Print this file" }, box);
    pr.style.marginTop = "12px";
    pr.addEventListener("click", () => window.print());
  }
  function renderCompare() {
    const box = $("spyCompare"); clear(box);
    if (spyCmp.size < 2) return;
    const [a, b] = [...spyCmp].map((id) => spyById[id]);
    const sec = h("section", { class: "sec" }, box);
    h("h3", { text: "Comparing " + a.name + " and " + b.name }, sec);
    const tb = h("table", null, h("div", { class: "tablewrap" }, sec));
    const hr = h("tr", null, h("thead", null, tb)); h("th", { text: "" }, hr); h("th", { text: a.name }, hr); h("th", { text: b.name }, hr);
    const body = h("tbody", null, tb);
    [["Spied for", (p) => (p.side === "east" ? "USSR / Soviet bloc (" : "The West (") + p.service + ")"], ["Nationality", (p) => p.nat], ["Position", (p) => p.role], ["Active", (p) => p.years],
      ["Motive", (p) => p.motive.map((m) => MOTIVES[m].name).join(", ")], ["Recruitment", (p) => p.recruited], ["How they operated", (p) => p.operated],
      ["What they provided", (p) => p.provided], ["How caught", (p) => p.caught], ["Fate", (p) => p.fate_text]].forEach(([t, f]) => {
      const r = h("tr", null, body); h("th", { scope: "row", text: t }, r); h("td", { text: f(a) }, r); h("td", { text: f(b) }, r);
    });
    const cl = h("button", { type: "button", class: "small", text: "Clear comparison" }, sec); cl.style.marginTop = "8px";
    cl.addEventListener("click", () => { spyCmp.clear(); renderSpies(); });
  }
  function openSpy(id, stay) {
    state.spy = id;
    if (!stay || state.tab !== "spies") { showTab("spies"); }
    renderSpies();
    const d = $("spyDetail");
    if (matchMedia("(max-width: 900px)").matches) d.scrollIntoView({ behavior: "smooth", block: "start" }); else d.scrollTop = 0;
  }

  // ------------------------------------------------------------------ glossary
  function renderGlossary() {
    const dl = $("glossary");
    const draw = () => {
      clear(dl);
      const q = $("glossSearch").value.trim().toLowerCase();
      GLOSS.filter(([t, d]) => !q || (t + " " + d).toLowerCase().includes(q)).forEach(([t, d]) => { h("dt", { text: t }, dl); h("dd", { text: d }, dl); });
      if (!dl.firstChild) h("dd", { text: "No terms match." }, dl);
    };
    $("glossSearch").addEventListener("input", draw);
    draw();
  }

  // ------------------------------------------------------------------ quiz
  let quizOrder = QUIZ.map((_, i) => i), quizAns = {};
  function renderQuiz() {
    const ol = $("quiz"); clear(ol);
    quizOrder.forEach((qi) => {
      const q = QUIZ[qi], li = h("li", null, ol);
      h("p", { class: "q", text: q.q }, li);
      const opts = h("div", { class: "opts", role: "group", "aria-label": "Answers" }, li);
      const fb = h("p", { class: "fb", "aria-live": "polite" }, li);
      q.o.forEach((o, oi) => {
        const b = h("button", { type: "button", text: o }, opts);
        const paint = () => {
          const a = quizAns[qi];
          if (a === undefined) return;
          if (oi === q.a) b.classList.add("right");
          if (oi === a && a !== q.a) b.classList.add("wrong");
          b.disabled = true;
        };
        b.addEventListener("click", () => {
          if (quizAns[qi] !== undefined) return;
          quizAns[qi] = oi;
          opts.querySelectorAll("button").forEach((x) => x.dispatchEvent(new CustomEvent("paint")));
          fb.textContent = (oi === q.a ? "✔ Correct. " : "✘ Not quite. ") + q.why;
          score();
        });
        b.addEventListener("paint", paint);
        paint();
      });
      if (quizAns[qi] !== undefined) fb.textContent = (quizAns[qi] === q.a ? "✔ Correct. " : "✘ Not quite. ") + q.why;
    });
    score();
  }
  function score() {
    const n = Object.keys(quizAns).length, right = Object.entries(quizAns).filter(([qi, a]) => QUIZ[qi].a === a).length;
    $("quizScore").textContent = n ? "Score: " + right + " of " + n + " answered (" + QUIZ.length + " questions)" : QUIZ.length + " questions";
  }
  $("quizShuffle").addEventListener("click", () => {
    for (let i = quizOrder.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [quizOrder[i], quizOrder[j]] = [quizOrder[j], quizOrder[i]]; }
    renderQuiz();
  });
  $("quizReset").addEventListener("click", () => { quizAns = {}; quizOrder = QUIZ.map((_, i) => i); renderQuiz(); });

  // ------------------------------------------------------------------ theme & text size
  function applyTheme() {
    if (state.theme === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = state.theme;
    $("themeName").textContent = state.theme === "auto" ? "Auto" : state.theme === "dark" ? "Dark" : "Light";
    document.documentElement.classList.toggle("large", state.large);
  }
  $("themeBtn").addEventListener("click", () => {
    state.theme = state.theme === "auto" ? "light" : state.theme === "light" ? "dark" : "auto";
    applyTheme(); repaintColors();
  });
  $("textBtn").addEventListener("click", () => { state.large = !state.large; applyTheme(); requestAnimationFrame(resizeAll); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => repaintColors());
  function repaintColors() { buildFilters(); drawEvents(); drawSites(); drawLegend(); if (state.view === "berlin") drawBerlin(); }

  // ------------------------------------------------------------------ share links (state lives only in the URL)
  function stateToParams(opts) {
    const p = new URLSearchParams();
    if (opts.tabs && opts.tabs.length < TABS.length) p.set("tabs", opts.tabs.join(","));
    if (opts.start) p.set("tab", opts.start);
    if (opts.filters) {
      if (state.tags.size !== TAGS.length) p.set("tags", [...state.tags].join(",") || "none");
      if (state.sides.size !== 3) p.set("sides", [...state.sides].join(",") || "none");
      if (state.types.size !== Object.keys(TYPES).length) p.set("types", [...state.types].join(",") || "none");
      if (state.mode !== "all") p.set("mode", state.mode);
      if (state.from !== Y_MIN) p.set("from", state.from);
      if (state.to !== Y_MAX) p.set("to", state.to);
      p.set("date", monthLabel(state.date).replace(" ", "-"));
      if (state.view !== "world") p.set("view", state.view);
      if (state.color !== "tag") p.set("color", state.color);
      if (state.lanes !== "tag") p.set("lanes", state.lanes);
      const lyr = [["bloc", state.bloc], ["labels", state.labels], ["sites", state.sites], ["mlm", state.mlm], ["events", state.events]].filter((x) => x[1]).map((x) => x[0]);
      p.set("layers", lyr.join(",") || "none");
      if (state.leadersSpy) p.set("leaders", state.leadersPol ? "spy,pol" : "spy"); else if (state.leadersPol) p.set("leaders", "pol");
      if (state.q) p.set("q", state.q);
    }
    if (opts.item) { if (state.sel) p.set("ev", state.sel); if (state.spy) p.set("spy", state.spy); }
    if (opts.tour) p.set("tour", opts.tour);
    if (opts.large) p.set("size", "large");
    return p;
  }
  function readParams(str) {
    const p = new URLSearchParams(str.replace(/^#/, ""));
    const list = (k, valid) => { const v = p.get(k); if (v === null) return null; return new Set(v.split(",").filter((x) => valid.includes(x))); };
    if (p.get("tabs")) { const t = p.get("tabs").split(",").filter((x) => TABS.some((y) => y[0] === x)); state.tabs = t.length ? t : null; }
    if (p.get("tab") && TABS.some((y) => y[0] === p.get("tab"))) state.tab = p.get("tab");
    const tg = list("tags", TAGS.map((t) => t.id)); if (tg) state.tags = tg;
    const sd = list("sides", Object.keys(SIDES)); if (sd) state.sides = sd;
    const ty = list("types", Object.keys(TYPES)); if (ty) state.types = ty;
    if (["all", "upto", "year", "active"].includes(p.get("mode"))) state.mode = p.get("mode");
    const fr = +p.get("from"), to = +p.get("to");
    if (fr >= Y_MIN && fr < Y_MAX) state.from = fr;
    if (to > state.from && to <= Y_MAX) state.to = to;
    const dm = /^([A-Za-z]{3})-(\d{4})$/.exec(p.get("date") || "");
    if (dm) { const mi = MONTHS.findIndex((m) => m.slice(0, 3).toLowerCase() === dm[1].toLowerCase()); if (mi >= 0) state.date = +dm[2] + mi / 12; }
    else if (/^\d{4}$/.test(p.get("date") || "")) state.date = +p.get("date") + 0.5;
    if (["world", "europe", "germany", "berlin"].includes(p.get("view"))) state.view = p.get("view");
    if (["tag", "side"].includes(p.get("color"))) state.color = p.get("color");
    if (["tag", "side", "type", "none"].includes(p.get("lanes"))) state.lanes = p.get("lanes");
    if (p.get("layers") !== null) { const l = p.get("layers").split(","); ["bloc", "labels", "sites", "mlm", "events"].forEach((k) => { state[k] = l.includes(k); }); }
    if (p.get("leaders")) { const l = p.get("leaders").split(","); state.leadersSpy = l.includes("spy"); state.leadersPol = l.includes("pol"); }
    if (p.get("q")) state.q = p.get("q").slice(0, 40);
    if (p.get("ev") && evById[p.get("ev")]) state.sel = p.get("ev");
    if (p.get("spy") && spyById[p.get("spy")]) state.spy = p.get("spy");
    if (p.get("tour") && TOURS.some((t) => t.id === p.get("tour"))) state.tour = p.get("tour");
    if (p.get("size") === "large") state.large = true;
  }
  function linkFor(params) { const u = new URL(document.baseURI); u.hash = params.toString(); return u.toString(); }

  // customize dialog
  const dlg = $("custom");
  (function buildCustom() {
    const ct = $("customTabs");
    TABS.forEach(([id, name]) => {
      const l = h("label", null, ct); const c = h("input", { type: "checkbox", value: id }, l); c.checked = true;
      h("span", { text: name }, l); c.addEventListener("change", refreshCustom);
    });
    TOURS.forEach((t) => h("option", { value: t.id, text: t.t }, $("customTourSel")));
    ["customStart", "customFilters", "customEvent", "customTour", "customTourSel", "customLarge"].forEach((id) => $(id).addEventListener("change", refreshCustom));
  })();
  function customOpts() {
    const tabs = [...document.querySelectorAll("#customTabs input:checked")].map((c) => c.value);
    return { tabs, start: $("customStart").value, filters: $("customFilters").checked, item: $("customEvent").checked, tour: $("customTour").checked ? $("customTourSel").value : null, large: $("customLarge").checked };
  }
  function refreshCustom() {
    const tabs = [...document.querySelectorAll("#customTabs input:checked")].map((c) => c.value);
    const sel = $("customStart"), prev = sel.value || state.tab;
    clear(sel);
    TABS.filter((t) => tabs.includes(t[0])).forEach(([id, name]) => h("option", { value: id, text: name }, sel));
    sel.value = tabs.includes(prev) ? prev : (tabs[0] || "");
    $("customLink").value = tabs.length ? linkFor(stateToParams(customOpts())) : "Choose at least one section.";
    $("customMsg").textContent = "";
  }
  $("customBtn").addEventListener("click", () => {
    document.querySelectorAll("#customTabs input").forEach((c) => { c.checked = !state.tabs || state.tabs.includes(c.value); });
    $("customStart").value = state.tab; $("customLarge").checked = state.large;
    refreshCustom();
    $("customStart").value = state.tab; refreshCustom();
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
  });
  $("customCopy").addEventListener("click", async () => {
    const v = $("customLink").value;
    try { await navigator.clipboard.writeText(v); $("customMsg").textContent = "Copied!"; }
    catch { $("customLink").select(); $("customMsg").textContent = "Press Ctrl+C (or ⌘C) to copy."; }
  });
  $("customApply").addEventListener("click", () => {
    const o = customOpts(); if (!o.tabs.length) return;
    history.replaceState(null, "", "#" + stateToParams(o).toString());
    state.tabs = o.tabs.length < TABS.length ? o.tabs : null; state.large = o.large; applyTheme();
    buildTabs(); showTab(o.start || state.tab);
    if (o.tour) startTour(o.tour, 0);
    dlg.close();
  });

  // ------------------------------------------------------------------ keyboard
  document.addEventListener("keydown", (ev) => {
    if (state.tab !== "atlas" || ev.target.closest("input, select, textarea, dialog, button[role=tab]")) return;
    if (ev.key === "ArrowRight") { setDate(state.date + (ev.shiftKey ? 1 : 1 / 12)); ev.preventDefault(); }
    else if (ev.key === "ArrowLeft") { setDate(state.date - (ev.shiftKey ? 1 : 1 / 12)); ev.preventDefault(); }
    else if (ev.key === "n" || ev.key === "N") stepEvent(1);
    else if (ev.key === "p" || ev.key === "P") stepEvent(-1);
    else if (ev.key === "+" || ev.key === "=") $("zoomIn").click();
    else if (ev.key === "-") $("zoomOut").click();
    else if (ev.key === " " && ev.target === document.body) { setPlaying(!playTimer); ev.preventDefault(); }
  });

  // ------------------------------------------------------------------ resize & start
  let rsTimer = 0, userMoved = false;
  ["pointerdown", "wheel"].forEach((t) => { svg.addEventListener(t, () => { userMoved = true; }, { passive: true }); bsvg.addEventListener(t, () => { userMoved = true; }, { passive: true }); });
  ["zoomIn", "zoomOut"].forEach((id) => $(id).addEventListener("click", () => { userMoved = true; }));
  function resizeAll() {
    if (state.tab !== "atlas") return;
    if (!userMoved && !state.sel) setView(state.view);
    else { const z = state.view === "berlin" ? zb : zw; z.set(z.view); }
    drawTimeline();
  }
  window.addEventListener("resize", () => { clearTimeout(rsTimer); rsTimer = setTimeout(resizeAll, 120); });
  if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(rsTimer); rsTimer = setTimeout(resizeAll, 120); }).observe(mapwrap);
  $("sideToggle").addEventListener("click", () => $("side").scrollIntoView({ behavior: "smooth" }));

  window.addEventListener("hashchange", () => {
    const keepTheme = state.theme;
    setPlaying(false);
    state = DEFAULT(); state.theme = keepTheme;
    Object.keys(rendered).forEach((k) => { if (k !== "spies" && k !== "glossary" && k !== "quiz") delete rendered[k]; });
    userMoved = false;
    start();
  });
  function start() {
    readParams(location.hash || "");
    applyTheme();
    buildTabs();
    buildFilters();
    tourPanel();
    showTab(state.tab);
    $("loading").hidden = true;
    if (matchMedia("(max-width: 900px)").matches || mapwrap.clientHeight < 560) $("legendBox").open = false;
    zw.fit(FULL.x, FULL.y, FULL.x + FULL.w, FULL.y + FULL.h);
    const sel = state.sel, tour = state.tour;
    setView(state.view);
    setDate(state.date, true);
    drawEvents();
    drawLegend();
    if (tour) startTour(tour, 0);
    else if (sel) selectEvent(sel, { keepDate: true });
    else helpCard();
    if (state.spy && state.tab === "spies") renderSpies();
  }
  start();
})();
