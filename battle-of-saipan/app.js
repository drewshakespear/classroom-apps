// The Battle of Saipan: interactive map (same design as the Tarawa, Iwo Jima and Okinawa maps). No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.SAIPAN_MAP, D = window.SAIPAN, SEC = window.SAIPAN_SECTION, NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);

  function el(tag, attrs, parent, svg) {
    const e = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (const k in attrs || {}) {
      if (attrs[k] === undefined || attrs[k] === null) continue;
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.setAttribute("class", attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  const h = (tag, attrs, parent) => el(tag, attrs, parent, false);
  const s = (tag, attrs, parent) => el(tag, attrs, parent, true);
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = () => matchMedia("(max-width: 860px)").matches;

  // ---------- side colours as CSS variables (light + dark) ----------
  (function injectColors() {
    const light = Object.entries(D.SIDES).map(([k, v]) => `--s-${k}:${v.light};`).join("");
    const dark = Object.entries(D.SIDES).map(([k, v]) => `--s-${k}:${v.dark};`).join("");
    const st = document.createElement("style");
    st.textContent = `:root{${light}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}:root[data-theme="dark"]{${dark}}`;
    document.head.appendChild(st);
  })();

  // ---------- settings: theme, text size, labels ----------
  const root = document.documentElement;
  function isDark() { return root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; }
  function syncThemeBtn() { $("themeBtn").textContent = isDark() ? "☀" : "☾"; }
  $("themeBtn").addEventListener("click", () => { root.dataset.theme = isDark() ? "light" : "dark"; syncThemeBtn(); });
  syncThemeBtn();
  document.querySelectorAll("#textSize button").forEach((b) => b.addEventListener("click", () => {
    root.dataset.size = b.dataset.size;
    document.querySelectorAll("#textSize button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  $("optLabels").addEventListener("change", () => { $("map").classList.toggle("no-labels", !$("optLabels").checked); });
  document.querySelectorAll("#units button").forEach((b) => b.addEventListener("click", () => {
    state.metric = b.dataset.units === "km";
    document.querySelectorAll("#units button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    apply();
  }));
  document.querySelectorAll("#detail button").forEach((b) => b.addEventListener("click", () => {
    state.brief = b.dataset.detail === "short";
    document.querySelectorAll("#detail button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    if (MAP_TABS.has(state.tab)) { if (state.selected) select(state.selected); else showBriefing(); }
    else if (state.tab === "side") drawSide();
  }));
  $("speed").addEventListener("change", () => { if (state.playTimer) { togglePlay(); togglePlay(); } });
  $("optMotion").addEventListener("change", () => { root.classList.toggle("calm", $("optMotion").checked); });
  $("settingsBtn").addEventListener("click", () => {
    const box = $("settings"), open = box.hidden;
    box.hidden = !open;
    $("settingsBtn").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (ev) => {
    if (!$("settings").hidden && !$("settings").contains(ev.target) && ev.target !== $("settingsBtn")) { $("settings").hidden = true; $("settingsBtn").setAttribute("aria-expanded", "false"); }
  });

  // header height (it wraps onto two lines on narrower screens)
  const header = document.querySelector(".top");
  const setHdr = () => root.style.setProperty("--hdr", header.offsetHeight + "px");
  setHdr();
  window.addEventListener("resize", setHdr);

  // ---------- geometry helpers ----------
  function smooth(pts, closed) { // Catmull-Rom spline through the points, as cubic Béziers
    const n = pts.length, P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    return d + (closed ? "Z" : "");
  }
  const line = (pts) => pts.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join("");
  const poly = (pts) => line(pts) + "Z";
  // [longitude, latitude] -> map units
  const P = (lon, lat) => [+((lon - M.lon0) * M.kx).toFixed(1), +((M.lat1 - lat) * M.ky).toFixed(1)];
  const PL = (list) => list.map(([lo, la]) => P(lo, la));
  const box = ([x0, y0, x1, y1]) => [...P(x0, y1), ...P(x1, y0)]; // [west, south, east, north] -> [left, top, right, bottom]
  // the west coast of Saipan between two latitudes (used for the landing beaches)
  function westCoast(latTop, latBot, steps) {
    const c = M.lands[0], out = [], minX = 0;
    for (let i = 0; i <= steps; i++) {
      const y = P(0, latTop + (latBot - latTop) * i / (steps || 1))[1];
      let best = Infinity;
      for (let k = 0; k < c.length; k++) {
        const a = c[k], b = c[(k + 1) % c.length];
        if ((a[1] <= y) === (b[1] <= y)) continue;
        const x = a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]);
        if (x > minX && x < best) best = x;
      }
      if (best < Infinity) out.push([+best.toFixed(1), +y.toFixed(1)]);
    }
    return out;
  }

  // ---------- state ----------
  const state = { tab: "overview", layers: new Set(D.PRESETS.overview), selected: null, s: 1, tx: 0, ty: 0, sFit: 1, anim: null,
    step: 0, playTimer: null, view: "beach", sideSel: null, mode: {}, metric: false, brief: false };
  const byId = {};
  D.FEATURES.forEach((f) => { byId[f.id] = f; });

  // =====================================================================
  //  MAP
  // =====================================================================
  const svg = $("map");
  const defs = s("defs", {}, svg);
  const world = s("g", { class: "world" }, svg);
  const gBase = s("g", {}, world), gArea = s("g", {}, world), gLine = s("g", {}, world), gBattle = s("g", { class: "layer-battle" }, world), gMark = s("g", {}, world);
  const scaled = []; // groups that keep a constant screen size: {g, x, y, minZ, maxZ, layer, label, labelZ}
  const featureEls = {};
  const addFE = (id, e) => { (featureEls[id] = featureEls[id] || []).push(e); return e; };
  const sideVar = (f) => `var(--s-${f.side || "nt"})`;
  const landD = M.lands.map(poly).join("");

  // clip for the battle overlay and the hill shading
  const clip = s("clipPath", { id: "landClip" }, defs);
  s("path", { d: landD }, clip);
  for (const k of Object.keys(D.SIDES)) {
    const m = s("marker", { id: "arrow-" + k, viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 4.5, markerHeight: 4.5, orient: "auto-start-reverse" }, defs);
    s("path", { d: "M0 0 L10 5 L0 10 Z", style: `fill:var(--s-${k})` }, m);
  }
  function hookClick(target, f) {
    target.addEventListener("click", (ev) => { ev.stopPropagation(); if (!state.dragMoved) select(f.id, true); });
    target.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); select(f.id, true); } });
  }
  function featGroup(f, parent, extraCls) {
    const g = s("g", { class: "feat layer-" + f.layer + (extraCls ? " " + extraCls : ""), tabindex: 0, role: "button", "aria-label": f.name }, parent);
    hookClick(g, f); addFE(f.id, g);
    return g;
  }
  function addLabel(text, x, y, cls, minZ, layer, maxZ) {
    const g = s("g", { class: "maplabel" + (layer ? " layer-" + layer : "") }, gMark);
    s("text", { class: "lbl " + (cls || ""), "text-anchor": "middle", text }, g);
    scaled.push({ g, x, y, minZ: minZ || 0, maxZ, layer });
    return g;
  }

  // ---- base map: lagoon + coral reef, land, hill shading, lake
  const gReef = s("g", { class: "layer-reef", "aria-hidden": "true" }, gBase);
  s("path", { d: M.lagoons.map(poly).join(""), class: "lagoon" }, gReef);
  s("path", { d: M.reefs.map(poly).join(""), class: "reef" }, gReef);
  s("path", { d: landD, class: "island" }, gBase);
  const gRelief = s("g", { class: "layer-relief", "clip-path": "url(#landClip)", "aria-hidden": "true" }, gBase);
  s("image", { href: "relief.webp", x: 0, y: 0, width: M.width, height: M.height, preserveAspectRatio: "none" }, gRelief);
  s("path", { d: M.lakes.map(poly).join(""), class: "lake" }, gBase);
  s("path", { d: landD, class: "coast" }, gBase);

  // water and place labels
  const lab = (text, lon, lat, cls, minZ, layer, maxZ) => addLabel(text, ...P(lon, lat), cls, minZ, layer, maxZ);
  lab("PHILIPPINE SEA", 145.655, 15.262, "sea big", 0);
  lab("Magicienne Bay", 145.775, 15.137, "sea", 1);
  lab("Tanapag Harbor", 145.722, 15.232, "sea", 2.2);
  lab("LANDING BEACHES", 145.6800, 15.1905, "beaches-l", 0, "beaches", 1.6);
  lab("SAIPAN", 145.776, 15.218, "island-l", 0, undefined, 1.6);
  lab("TINIAN", 145.6400, 15.0985, "island-l", 0, undefined, 3);

  // ---- features
  const LEFT = new Set(["garapan", "mill", "afetna", "agingan", "navyhq", "ampark", "maniagassa", "lasthq", "scarlet", "tipo", "tapo", "tanapag"]);
  for (const f of D.FEATURES) {
    if (f.kind === "beach") {
      const b = D.BEACHES.find((x) => x.id === f.id), pts = westCoast(b.from, b.to, 12), d = line(pts);
      f.center = pts[6];
      const g = featGroup(f, gLine, "beach");
      s("path", { d, class: "beach-halo" }, g);
      s("path", { d, class: "beach-edge" }, g);
      s("path", { d, class: "beach-line", style: `stroke:${b.color}` }, g);
      s("path", { d, class: "hitline" }, g);
      const lg = featGroup(f, gMark, "beach-label");
      s("rect", { x: -62, y: -8, width: 54, height: 16, rx: 4, class: "beach-tag", style: `fill:${b.color}` }, lg);
      s("text", { class: "beach-t" + (/yellow/.test(f.id) ? " darkt" : ""), x: -35, y: 4, "text-anchor": "middle", text: f.name.replace(" Beach", "").toUpperCase() }, lg);
      scaled.push({ g: lg, x: pts[6][0], y: pts[6][1], minZ: 0, layer: f.layer });
      // numbered sectors: Green 1, Green 2 ...
      for (let i = 0; i < b.n; i++) {
        const la = b.from + (b.to - b.from) * (i + 0.5) / b.n, c = westCoast(la, la, 0)[0];
        const ng = s("g", { class: "maplabel layer-beaches" }, gMark);
        s("text", { class: "lbl small", x: 9, y: 4, text: String(i + 1) }, ng);
        scaled.push({ g: ng, x: c[0], y: c[1], minZ: 3, layer: "beaches" });
      }
    } else if (f.kind === "dline") {
      const pts = PL(f.line), g = featGroup(f, gLine, "dline" + (f.big ? " big" : ""));
      f.center = pts[Math.floor(pts.length / 2)];
      s("path", { d: smooth(pts, false), class: "dline-halo" }, g);
      s("path", { d: smooth(pts, false), class: "dline-line" }, g);
      s("path", { d: smooth(pts, false), class: "hitline" }, g);
      scaled.push({ g, minZ: f.minZ, layer: f.layer, fixed: true });
      const lg = featGroup(f, gMark), atWest = !!f.west, [x, y] = pts[atWest ? 0 : pts.length - 1];
      s("text", { class: "lbl dline-l", x: atWest ? -9 : 9, y: 5, "text-anchor": atWest ? "end" : "start", text: f.short }, lg);
      scaled.push({ g: lg, x, y, minZ: f.minZ, layer: f.layer });
    } else if (f.kind === "arrow") {
      const pts = PL(f.line), g = featGroup(f, gLine, "route");
      f.center = pts[1];
      s("path", { d: smooth(pts, false), class: "corps-halo" }, g);
      s("path", { d: smooth(pts, false), class: "corps-line", "marker-end": "url(#arrow-us)" }, g);
      s("path", { d: smooth(pts, false), class: "hitline" }, g);
      const lg = featGroup(f, gMark), [x, y] = P(...f.labelAt);
      s("text", { class: "lbl unit-l corps-l", text: f.short }, lg);
      scaled.push({ g: lg, x, y, minZ: f.minZ, layer: f.layer });
    } else if (f.kind === "unit") {
      if (f.to) s("path", { d: line(PL(f.to)), class: "plan-arrow feat layer-" + f.layer + (f.dashed ? " dashed" : ""), "marker-end": "url(#arrow-us)" }, gLine);
      const g = featGroup(f, gMark, "marker k-unit"), [x, y] = f.center = P(f.x, f.y);
      s("circle", { r: 18, class: "hit" }, g);
      s("rect", { x: -13, y: -8, width: 26, height: 17, class: "u-box" }, g);
      s("path", { d: "M-13 -8 L13 9 M13 -8 L-13 9", class: "u-sym" }, g);
      s("text", { y: -11, class: "u-size", "text-anchor": "middle", text: f.size }, g);
      const l = s("text", { y: 23, class: "lbl mk-l unit-l", "text-anchor": "middle", text: f.short }, g);
      scaled.push({ g, x, y, minZ: 0, layer: f.layer, label: l, labelZ: 0 });
    } else if (f.kind === "oline") {
      const pts = PL(f.line), d = smooth(pts, false), g = featGroup(f, gLine, "oline"), [x, y] = pts[4];
      f.center = pts[5];
      s("path", { d, class: "dline-halo" }, g); s("path", { d, class: "oline-line" }, g); s("path", { d, class: "hitline" }, g);
      scaled.push({ g, minZ: f.minZ, layer: f.layer, fixed: true });
      const lg = featGroup(f, gMark);
      s("text", { class: "lbl unit-l corps-l", x: 8, y: 4, text: f.short }, lg);
      scaled.push({ g: lg, x, y, minZ: f.minZ, layer: f.layer });
    } else if (f.pts) {
      const pts = PL(f.pts), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      f.center = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      f.spread = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      pts.forEach(([x, y], i) => {
        const g = s("g", { class: "feat marker k-" + f.kind + " layer-" + f.layer, tabindex: i ? -1 : 0, role: "button", "aria-label": f.name }, gMark);
        hookClick(g, f); addFE(f.id, g);
        s("circle", { r: 11, class: "hit" }, g);
        icon(f.kind, g, f);
        scaled.push({ g, x, y, minZ: f.minZ || 0, layer: f.layer });
      });
    } else {
      const g = featGroup(f, gMark, "marker k-" + f.kind), [x, y] = f.center = P(f.x, f.y);
      s("circle", { r: 14, class: "hit" }, g);
      icon(f.kind, g, f);
      const mid = f.kind === "place" || f.kind === "kami", left = LEFT.has(f.id);
      const l = s("text", { class: "lbl mk-l" + (f.side === "ok" ? " ok-l" : ""), x: mid ? 0 : left ? -13 : 13, y: f.kind === "place" ? 15 : f.kind === "kami" ? 22 : 4, "text-anchor": mid ? "middle" : left ? "end" : "start", text: f.short || f.name }, g);
      scaled.push({ g, x, y, minZ: f.minZ || 0, layer: f.layer, label: l, labelZ: 0, mem: f.kind === "memorial" });
    }
  }
  function icon(kind, g, f) {
    const c = sideVar(f);
    switch (kind) {
      case "gun": s("circle", { r: 6, class: "m-fill", style: `fill:${c}` }, g); s("path", { d: "M0 0 L9 -8", class: "m-gun" }, g); break;
      case "antitank": s("path", { d: "M-6 5 L0 -6 L6 5 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "mortar": s("circle", { r: 5.5, class: "m-ring", style: `stroke:${c}` }, g); s("path", { d: "M0 0 V-10 M-3 -7 L0 -10 L3 -7", class: "m-line", style: `stroke:${c}` }, g); break;
      case "tank": s("rect", { x: -8, y: -5, width: 16, height: 10, rx: 5, class: "m-ring", style: `stroke:${c}` }, g); break;
      case "bunker": s("rect", { x: -7, y: -7, width: 14, height: 14, class: "m-fill", style: `fill:${c}` }, g); s("rect", { x: -3, y: -3, width: 6, height: 6, class: "m-dot" }, g); break;
      case "ridge": s("circle", { r: 9, class: "m-bg" }, g); s("path", { d: "M-7 4 L-2 -5 L1 0 L3 -3 L7 4 Z", style: `fill:${c}` }, g); break;
      case "expected": s("circle", { r: 8, class: "m-ring", style: `stroke:${c};stroke-dasharray:3 2` }, g); s("text", { y: 4, "text-anchor": "middle", class: "m-q", style: `fill:${c}`, text: "?" }, g); break;
      case "flag": s("path", { d: "M-3 8 V-8", class: "m-line", style: `stroke:${c}` }, g); s("path", { d: "M-3 -8 L8 -4 L-3 0 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "reefpt": s("path", { d: "M-10 3 q3 -7 6 0 q3 -9 7 0 q3 -6 6 0", class: "m-line reefy" }, g); break;
      case "alt": s("circle", { r: 7, class: "m-ring", style: `stroke:${c};stroke-dasharray:3 2` }, g); break;
      case "posts": s("path", { d: "M-6 5 V-5 M-2 5 V-6 M2 5 V-5 M6 5 V-6", class: "m-line posts" }, g); break;
      case "mines": s("circle", { r: 4.5, class: "m-ring", style: `stroke:${c}` }, g); s("path", { d: "M0 -8 V-4 M0 4 V8 M-8 0 H-4 M4 0 H8", class: "m-line", style: `stroke:${c}` }, g); break;
      case "boat": s("path", { d: "M-9 0 L7 0 L10 -4 L6 5 L-7 5 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "kami": s("path", { d: "M0 10 L-2 3 L-11 -1 L-11 -4 L-2 -3 L-1 -8 L-4 -11 L4 -11 L1 -8 L2 -3 L11 -4 L11 -1 L2 3 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "ship": s("path", { d: "M-12 0 L12 0 L9 5 L-9 5 Z M-4 0 V-5 H4 V0", class: "m-fill", style: `fill:${c}` }, g); break;
      case "airfield": s("circle", { r: 8, class: "m-bg" }, g); s("path", { d: "M0 -6 V6 M-6 -1 H6 M-3 5 H3", class: "m-line", style: `stroke:${c}` }, g); break;
      case "memorial": s("path", { d: "M0 -8 L7 0 L0 8 L-7 0 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "place": s("circle", { r: 3, class: "m-fill", style: `fill:${c}` }, g); break;
      default: s("circle", { r: 7, class: "m-fill", style: `fill:${c}` }, g);
    }
  }

  // ---- compass + scale (screen overlay, outside the map transform)
  // (north is straight up)

  // ---------- view transform ----------
  const MAXZ = 14;
  function size() { const r = svg.getBoundingClientRect(); return [r.width || 800, r.height || 600]; }
  function apply() {
    world.setAttribute("transform", `translate(${state.tx.toFixed(2)} ${state.ty.toFixed(2)}) scale(${state.s.toFixed(5)})`);
    const z = state.s / state.sFit, inv = 1 / state.s;
    for (const m of scaled) {
      const minZ = m.minZ;
      const vis = z >= minZ && (m.maxZ === undefined || z < m.maxZ) && (!m.layer || state.layers.has(m.layer)) && !(m.skip && state.tab === "battle");
      m.g.style.display = vis ? "" : "none";
      if (!vis || m.fixed) continue;
      m.g.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${inv.toFixed(5)})`);
      if (m.label) m.label.style.display = z >= m.labelZ || m.g.classList.contains("sel") ? "" : "none";
    }
    // scale bar: pick a round length that is 60–140 px on screen
    const per = (state.metric ? 1000 : 1609.34) / M.unitMeters * state.s;
    let n = 0.1;
    for (const c of [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50]) { n = c; if (c * per >= 60) break; }
    $("scaleBar").style.width = (n * per).toFixed(0) + "px";
    $("scaleTxt").textContent = state.metric ? `${n} km` : `${n} mile${n === 1 ? "" : "s"}`;
    $("zoomOut").disabled = state.s <= state.sFit * 1.001;
    $("zoomIn").disabled = state.s >= state.sFit * MAXZ;
  }
  function fit() { const [w, hh] = size(); state.sFit = Math.min(w / M.width, (hh - bottomPad()) / M.height); return state.sFit; }
  // the battle controls cover the bottom of the map
  const bottomPad = () => (state.tab === "battle" ? $("stepper").offsetHeight + 18 : 0);
  function clampPan() {
    const [w, hh] = size(), pad = bottomPad();
    const mw = M.width * state.s, mh = M.height * state.s;
    state.tx = mw <= w ? (w - mw) / 2 : Math.min(0, Math.max(w - mw, state.tx));
    state.ty = mh + pad <= hh ? (hh - pad - mh) / 2 : Math.min(0, Math.max(hh - pad - mh, state.ty));
  }
  // cx, cy are in map coordinates
  function setView(cx, cy, sc) {
    const [w, hh] = size();
    sc = Math.max(state.sFit, Math.min(state.sFit * MAXZ, sc));
    state.s = sc;
    state.tx = w / 2 - (cx - 0) * sc;
    state.ty = hh / 2 - (cy - 0) * sc;
    clampPan(); apply();
  }
  const center = () => { const [w, hh] = size(); return [(w / 2 - state.tx) / state.s + 0, (hh / 2 - state.ty) / state.s + 0]; };
  function flyTo(cx, cy, sc, ms, done) {
    if (state.anim) cancelAnimationFrame(state.anim);
    const [x0, y0] = center(), s0 = state.s;
    sc = Math.max(state.sFit, Math.min(state.sFit * MAXZ, sc));
    if (reduceMotion() || root.classList.contains("calm") || !ms) { setView(cx, cy, sc); if (done) done(); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setView(x0 + (cx - x0) * e, y0 + (cy - y0) * e, Math.exp(Math.log(s0) + (Math.log(sc) - Math.log(s0)) * e));
      if (k < 1) state.anim = requestAnimationFrame(step); else { state.anim = null; if (done) done(); }
    };
    state.anim = requestAnimationFrame(step);
  }
  function fitBox(x0, y0, x1, y1, ms) {
    const [w, hh] = size(), pad = bottomPad(), sc = Math.max(state.sFit, Math.min(w / (x1 - x0), (hh - pad) / (y1 - y0)) * 0.96);
    flyTo((x0 + x1) / 2, (y0 + y1) / 2 + pad / 2 / sc, sc, ms);
  }
  function zoomBy(f, px, py) {
    const [w, hh] = size();
    if (px === undefined) { px = w / 2; py = hh / 2; }
    const ns = Math.max(state.sFit, Math.min(state.sFit * MAXZ, state.s * f));
    const mx = (px - state.tx) / state.s, my = (py - state.ty) / state.s;
    state.s = ns; state.tx = px - mx * ns; state.ty = py - my * ns;
    clampPan(); apply();
  }
  const VIEWS = { planPhone: [145.630, 15.095, 145.772, 15.275], defenses: [145.672, 15.088, 145.800, 15.262], whole: [145.622, 15.068, 145.888, 15.312], plan: [145.622, 15.068, 145.888, 15.312], beaches: [145.668, 15.105, 145.752, 15.198], center: [145.700, 15.145, 145.795, 15.215], south: [145.670, 15.092, 145.795, 15.180], north: [145.700, 15.195, 145.840, 15.300] };
  function homeView(ms) {
    if (state.tab === "battle") fitBox(...box(D.STEPS[state.step].view), ms);
    else fitBox(...box((size()[0] < 600 && VIEWS[state.tab + "Phone"]) || VIEWS[state.tab] || VIEWS.whole), ms);
  }
  $("zoomIn").addEventListener("click", () => zoomBy(1.5));
  $("zoomOut").addEventListener("click", () => zoomBy(1 / 1.5));
  $("zoomHome").addEventListener("click", () => fitBox(...box(VIEWS.whole), 500));
  $("zoomBeaches").addEventListener("click", () => fitBox(...box(VIEWS.beaches), 600));
  for (const v of ["south", "center", "north"]) $("zoom-" + v).addEventListener("click", () => fitBox(...box(VIEWS[v]), 600));
  svg.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const r = svg.getBoundingClientRect();
    zoomBy(Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0018)), ev.clientX - r.left, ev.clientY - r.top);
  }, { passive: false });
  const ptrs = new Map();
  let drag = null, pinch = null;
  svg.addEventListener("pointerdown", (ev) => {
    ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]);
    state.dragMoved = false;
    if (ptrs.size === 1) drag = { x: ev.clientX, y: ev.clientY, tx: state.tx, ty: state.ty };
    else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: state.s }; drag = null; }
  });
  svg.addEventListener("pointermove", (ev) => {
    if (!ptrs.has(ev.pointerId)) return;
    ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], r = svg.getBoundingClientRect();
      zoomBy((pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d) / state.s, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      state.dragMoved = true;
    } else if (drag) {
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) { if (!state.dragMoved) svg.setPointerCapture(ev.pointerId); state.dragMoved = true; svg.classList.add("dragging"); }
      if (state.dragMoved) { state.tx = drag.tx + dx; state.ty = drag.ty + dy; clampPan(); apply(); }
    }
  });
  const endPtr = (ev) => { ptrs.delete(ev.pointerId); if (ptrs.size < 2) pinch = null; if (ptrs.size === 0) { drag = null; svg.classList.remove("dragging"); } };
  svg.addEventListener("pointerup", endPtr);
  svg.addEventListener("pointercancel", endPtr);
  svg.addEventListener("click", () => { if (!state.dragMoved && state.selected) select(null); });
  svg.addEventListener("keydown", (ev) => {
    if (ev.target !== svg) return;
    const st = 60, keys = { ArrowLeft: [st, 0], ArrowRight: [-st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] };
    if (keys[ev.key]) { ev.preventDefault(); state.tx += keys[ev.key][0]; state.ty += keys[ev.key][1]; clampPan(); apply(); }
    else if (ev.key === "+" || ev.key === "=") zoomBy(1.4);
    else if (ev.key === "-") zoomBy(1 / 1.4);
  });
  window.addEventListener("resize", () => { if ($("mapView").hidden) return; const [cx, cy] = center(); const z = state.s / state.sFit; fit(); setView(cx, cy, state.sFit * z); });

  // ---------- layers ----------
  function applyLayers() {
    for (const l of D.LAYERS) svg.classList.toggle("hide-" + l.id, !state.layers.has(l.id));
    $("mapOverlay").classList.toggle("hide-grid", !state.layers.has("grid"));
    $("mapOverlay").classList.toggle("up", state.tab === "battle");
    svg.classList.toggle("battle-mode", state.tab === "battle");
    apply();
  }
  function buildLayerList(parent) {
    const box = h("details", { class: "layers" }, parent);
    if (!narrow()) box.open = state.tab !== "battle";
    h("summary", { text: "Map layers & key" }, box);
    const ul = h("ul", {}, box);
    for (const l of D.LAYERS) {
      const li = h("li", {}, ul), lab = h("label", {}, li);
      const cb = h("input", { type: "checkbox", value: l.id }, lab);
      cb.checked = state.layers.has(l.id);
      cb.addEventListener("change", () => { if (cb.checked) state.layers.add(l.id); else state.layers.delete(l.id); applyLayers(); });
      h("span", { text: " " + l.name }, lab);
    }
    const leg = h("ul", { class: "key" }, box);
    const keyItems = [
      ["k-dline", "Japanese defense line"], ["k-ridge", "Fortified hill, valley or lookout"], ["k-bunker", "Headquarters or strongpoint"], ["k-gun", "Artillery"], ["k-tank", "Japanese tanks"],
      ["k-flag", "Range-marker flags"], ["k-mine", "Mines"], ["k-reef", "Coral reef"], ["k-unit", "U.S. unit (XX = division)"], ["k-oline", "Goal for the first day (O-1)"], ["k-ship", "U.S. ships"], ["k-mem", "Memorial site"],
    ];
    if (state.tab === "battle") keyItems.unshift(["k-held", "Held by U.S. forces"], ["k-jp", "Still held by the Japanese"], ["k-front", "Front line"]);
    for (const [k, t] of keyItems) { const li = h("li", {}, leg); h("i", { class: "sw " + k, "aria-hidden": "true" }, li); li.append(t); }
    h("p", { class: "small muted", text: "Positions and front lines are approximate. The coastline and reef are modern and have changed a little since 1944, mostly around Tanapag Harbor." }, box);
  }

  // =====================================================================
  //  INFO PANEL
  // =====================================================================
  const panel = $("panel");
  function factList(parent, facts) {
    if (!facts || !facts.length) return;
    const dl = h("dl", { class: "facts" }, parent);
    for (const [k, v] of facts) { h("dt", { text: k }, dl); h("dd", { text: v }, dl); }
  }
  function renderInfo(parent, f) {
    const head = h("div", { class: "info-head" }, parent);
    if (f.side && D.SIDES[f.side] && f.side !== "nt") h("span", { class: "badge", style: `background:var(--s-${f.side})`, text: D.SIDES[f.side].name }, head);
    h("h2", { text: f.name }, head);
    if (f.sub) h("p", { class: "sub", text: f.sub }, head);
    factList(parent, f.facts);
    for (const p of state.brief ? (f.text || []).slice(0, 1) : f.text || []) h("p", { text: p }, parent);
    if (f.quote) { const bq = h("blockquote", {}, parent); h("p", { text: "“" + f.quote[0] + "”" }, bq); h("cite", { text: "— " + f.quote[1] }, bq); }
    if (f.know && !state.brief) { const k = h("div", { class: "know" }, parent); h("strong", { text: "Did you know? " }, k); k.append(f.know); }
  }
  function showBriefing() {
    panel.replaceChildren();
    if (state.tab === "battle") { renderStep(); return; }
    const P = D.PLANS[state.tab] || D.PLANS.overview;
    h("h2", { text: P.title }, panel);
    h("p", { class: "lead", text: P.lead }, panel);
    if (state.tab === "overview") {
      const acts = h("div", { class: "actions" }, panel);
      h("button", { type: "button", class: "btn primary", text: "Start the battle, phase by phase →" }, acts).addEventListener("click", () => setTab("battle"));
      h("button", { type: "button", class: "btn", text: "See the defenses from the side" }, acts).addEventListener("click", () => setTab("side"));
    }
    if (state.tab === "defenses") {
      h("button", { type: "button", class: "btn primary", text: "Open the side view of the defenses →" }, panel).addEventListener("click", () => setTab("side"));
    }
    for (const [title, paras] of P.sections) {
      const sec = h("section", { class: "brief" }, panel);
      h("h3", { text: title }, sec);
      if (paras.length > 1) { const ul = h("ul", {}, sec); for (const p of paras) h("li", { text: p }, ul); }
      else h("p", { text: paras[0] }, sec);
    }
    if (state.tab === "defenses" || state.tab === "plan") {
      const sec = h("section", { class: "brief" }, panel);
      h("h3", { text: state.tab === "defenses" ? "All defenses on the map" : "Units and ships" }, sec);
      const ul = h("ul", { class: "pick" }, sec);
      const list = D.FEATURES.filter((f) => state.tab === "defenses" ? (f.layer === "defenses" || f.layer === "obstacles") : (f.layer === "plan" || f.kind === "beach"));
      for (const f of list) { const li = h("li", {}, ul); h("button", { type: "button", class: "linkbtn", text: f.name }, li).addEventListener("click", () => { select(f.id); zoomToFeature(f); }); }
    }
    buildLayerList(panel);
    panel.scrollTop = 0;
  }
  function select(id, fromMap) {
    document.querySelectorAll(".feat.sel").forEach((e) => e.classList.remove("sel"));
    state.selected = id;
    if (!id) { showBriefing(); apply(); return; }
    const f = byId[id];
    if (!state.layers.has(f.layer) && f.layer !== "always") { state.layers.add(f.layer); applyLayers(); }
    (featureEls[id] || []).forEach((e) => e.classList.add("sel"));
    panel.replaceChildren();
    h("button", { type: "button", class: "btn ghost back", text: state.tab === "battle" ? "← Back to the battle" : "← Back to the overview" }, panel).addEventListener("click", () => select(null));
    renderInfo(panel, f);
    const acts = h("div", { class: "actions" }, panel);
    if (f.view) h("button", { type: "button", class: "btn primary", text: "See it in the side view →" }, acts).addEventListener("click", () => openSide(f.view[0], f.view[1]));
    h("button", { type: "button", class: "btn", text: "Zoom to this" }, acts).addEventListener("click", () => zoomToFeature(f));
    panel.scrollTop = 0;
    if (narrow() && fromMap) panel.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
    apply();
  }
  function zoomToFeature(f, ms) {
    const [x, y] = f.center, [w, hh] = size();
    let sc = state.sFit * (f.kind === "ridge" || f.kind === "bunker" ? 4.5 : f.kind === "beach" ? 5 : f.kind === "ship" ? 1.8 : f.layer === "plan" ? 2 : f.kind === "dline" ? 2.6 : 4);
    if (f.spread) sc = Math.min(w, hh) / (f.spread * 1.8 || 1);
    flyTo(x, y, Math.min(sc, state.sFit * 8), ms === undefined ? 600 : ms);
  }

  // =====================================================================
  //  THE BATTLE, STEP BY STEP
  // =====================================================================
  const stepper = $("stepper");
  function buildStepper() {
    stepper.replaceChildren();
    const ph = h("div", { class: "phases", role: "group", "aria-label": "Phases of the battle" }, stepper);
    for (const p of D.PHASES) {
      const b = h("button", { type: "button", class: "phase", "data-p": p.id }, ph);
      h("strong", { text: p.name }, b);
      h("span", { text: p.dates }, b);
      b.addEventListener("click", () => goStep(D.STEPS.findIndex((st) => st.phase === p.id)));
    }
    const bar = h("div", { class: "step-bar" }, stepper);
    const prev = h("button", { type: "button", class: "btn", id: "stepPrev", "aria-label": "Previous step", text: "◀" }, bar);
    const chips = h("div", { class: "chips", role: "group", "aria-label": "Events in this phase" }, bar);
    D.STEPS.forEach((st, i) => {
      const b = h("button", { type: "button", class: "chip", "data-i": i, title: st.title }, chips);
      h("span", { class: "chip-day", text: st.day }, b);
      h("span", { class: "chip-t", text: st.title }, b);
      b.addEventListener("click", () => goStep(i));
    });
    const next = h("button", { type: "button", class: "btn", id: "stepNext", "aria-label": "Next step", text: "▶" }, bar);
    const play = h("button", { type: "button", class: "btn", id: "stepPlay", text: "Play" }, bar);
    prev.addEventListener("click", () => goStep(state.step - 1));
    next.addEventListener("click", () => goStep(state.step + 1));
    play.addEventListener("click", togglePlay);
  }
  function togglePlay() {
    if (state.playTimer) { clearInterval(state.playTimer); state.playTimer = null; $("stepPlay").textContent = "Play"; return; }
    if (state.step >= D.STEPS.length - 1) goStep(0);
    $("stepPlay").textContent = "Pause";
    state.playTimer = setInterval(() => { if (state.step >= D.STEPS.length - 1) togglePlay(); else goStep(state.step + 1, true); }, +$("speed").value * 1000);
  }
  function goStep(i, fromPlay) {
    if (i < 0 || i >= D.STEPS.length) return;
    if (!fromPlay && state.playTimer) togglePlay();
    state.step = i;
    drawStep();
    homeView(700);
    if (state.selected) select(null); else renderStep();
  }
  function drawStep() {
    gBattle.replaceChildren();
    const st = D.STEPS[state.step];
    const held = s("g", { "clip-path": "url(#landClip)" }, gBattle);
    s("path", { d: landD, class: "jp-held" }, held);
    s("path", { d: st.held.map((p) => poly(PL(p))).join(""), class: "us-held" }, held);
    if (st.front) s("path", { d: line(PL(st.front)), class: "front-line" }, held);
    for (const [pts, side, dashed] of st.arrows) {
      s("path", { d: smooth(PL(pts), false), class: "battle-arrow halo" }, gBattle);
      s("path", { d: smooth(PL(pts), false), class: "battle-arrow" + (dashed ? " dashed" : ""), style: `stroke:var(--s-${side})`, "marker-end": `url(#arrow-${side})` }, gBattle);
    }
    // numbered event markers (kept at constant size)
    for (let k = scaled.length - 1; k >= 0; k--) if (scaled[k].battle) scaled.splice(k, 1);
    st.marks.forEach(([lon, lat, label], k) => {
      const [x, y] = P(lon, lat);
      const g = s("g", { class: "bmark", tabindex: 0, role: "button", "aria-label": `${k + 1}: ${label}` }, gBattle);
      s("circle", { r: 11, class: "bmark-c" }, g);
      s("text", { y: 4, "text-anchor": "middle", class: "bmark-n", text: String(k + 1) }, g);
      s("text", { x: 15, y: 4, class: "lbl mk-l bmark-l", text: label }, g);
      const go = (ev) => { ev.stopPropagation(); const li = document.querySelector(`#stepMarks li[data-k="${k}"]`); if (li) { li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash"); li.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" }); } };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(ev); } });
      scaled.push({ g, x, y, minZ: 0, layer: "battle", battle: true });
    });
    // on the battle map, leave out memorials and any place that a numbered marker already names
    const spots = st.marks.map(([lon, lat]) => P(lon, lat));
    for (const m of scaled) if (!m.battle && m.label) m.skip = m.mem || spots.some(([x, y]) => Math.hypot(x - m.x, y - m.y) < 90);
    document.querySelectorAll("#stepper .chip").forEach((b) => { const i = +b.dataset.i, on = i === state.step; b.hidden = D.STEPS[i].phase !== st.phase; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "step" : "false"); });
    document.querySelectorAll("#stepper .phase").forEach((b) => { const on = b.dataset.p === st.phase; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "step" : "false"); });
    $("stepPrev").disabled = state.step === 0;
    $("stepNext").disabled = state.step === D.STEPS.length - 1;
    $("mapTitle").textContent = `${st.day} · ${st.title}`;
    const cur = document.querySelector("#stepper .chip.on");
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest", inline: "center", behavior: "auto" });
    apply();
  }
  // first two sentences, for the "Short" reading setting (does not split after abbreviations such as "Gen.")
  const firstSentences = (t) => { const m = t.match(/^(?:.*?(?<!\b(?:Gen|Col|Adm|Maj|Lt|Pfc|U\.S|St))[.!?]["”]?(?:\s|$)){1,2}/); return m ? m[0].trim() : t; };
  function renderStep() {
    const st = D.STEPS[state.step];
    panel.replaceChildren();
    h("p", { class: "step-count", text: `${D.PHASES.find((p) => p.id === st.phase).name} · step ${state.step + 1} of ${D.STEPS.length}` }, panel);
    h("h2", { text: st.title }, panel);
    h("p", { class: "sub", text: st.date }, panel);
    const tbox = (cls, title, text) => { if (state.brief) text = firstSentences(text); const d = h("div", { class: "tbox " + cls }, panel); h("h3", { text: title }, d); h("p", { text }, d); };
    tbox("t-us", "U.S. forces", st.us);
    tbox("t-jp", state.step === D.STEPS.length - 1 ? "Japan" : "Japanese forces", st.jp);
    tbox("t-ch", state.step === D.STEPS.length - 1 ? "Why it mattered" : "Challenge for the U.S.", st.challenge);
    if (st.marks.length) {
      h("h3", { class: "onmap", text: "On the map" }, panel);
      const ol = h("ol", { class: "marks", id: "stepMarks" }, panel);
      st.marks.forEach(([, , label, text], k) => { const li = h("li", { "data-k": k }, ol); h("strong", { text: label + ". " }, li); li.append(text); });
    }
    const nav = h("div", { class: "actions" }, panel);
    if (state.step > 0) h("button", { type: "button", class: "btn", text: "← Previous" }, nav).addEventListener("click", () => goStep(state.step - 1));
    if (state.step < D.STEPS.length - 1) h("button", { type: "button", class: "btn primary", text: "Next: " + D.STEPS[state.step + 1].title + " →" }, nav).addEventListener("click", () => goStep(state.step + 1));
    else h("button", { type: "button", class: "btn primary", text: "Outcome & lessons →" }, nav).addEventListener("click", () => setTab("outcome"));
    buildLayerList(panel);
    panel.scrollTop = 0;
  }
  document.addEventListener("keydown", (ev) => {
    if (state.tab !== "battle" || ev.target.closest("input, textarea, select") || ev.target === svg) return;
    if (ev.key === "ArrowRight" && !ev.target.closest(".chips")) { goStep(state.step + 1); }
    else if (ev.key === "ArrowLeft" && !ev.target.closest(".chips")) { goStep(state.step - 1); }
  });

  // =====================================================================
  //  SIDE VIEW
  // =====================================================================
  const sideSvg = $("sideSvg"), sidePanel = $("sidePanel");
  function openSide(view, id) { state.view = view; state.sideSel = id || null; setTab("side"); }
  function drawSide() {
    const V = SEC.VIEWS[state.view];
    document.querySelectorAll("#sideModes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.view)));
    $("sideHelp").textContent = V.help;
    sideSvg.setAttribute("aria-label", "Side view: " + V.title);
    const mode = state.mode[state.view] || V.modes[0][0];
    SEC.draw(state.view, sideSvg, sidePick, mode);
    const bar = $("sideStates");
    bar.replaceChildren();
    h("strong", { text: V.modeLabel }, bar);
    for (const [id, name] of V.modes) h("button", { type: "button", class: "btn" + (id === mode ? " primary" : ""), "aria-pressed": String(id === mode), text: name }, bar).addEventListener("click", () => { state.mode[state.view] = id; drawSide(); });
    $("sideMsg").textContent = V.modes.find((m) => m[0] === mode)[2];
    if (state.sideSel && V.order.includes(state.sideSel)) sidePick(state.sideSel); else sideOverview();
  }
  function markSide(id) {
    sideSvg.querySelectorAll(".o-item.sel").forEach((e) => e.classList.remove("sel"));
    if (id) sideSvg.querySelectorAll(`.o-item[data-id="${id}"]`).forEach((e) => e.classList.add("sel"));
  }
  function sidePick(id) {
    const need = SEC.DEF[id].mode, V = SEC.VIEWS[state.view];
    if (need && need !== (state.mode[state.view] || V.modes[0][0])) { state.mode[state.view] = need; state.sideSel = id; drawSide(); return; }
    state.sideSel = id;
    markSide(id);
    sidePanel.replaceChildren();
    h("button", { type: "button", class: "btn ghost back", text: "← Side view overview" }, sidePanel).addEventListener("click", () => { state.sideSel = null; markSide(null); sideOverview(); });
    renderInfo(sidePanel, SEC.DEF[id]);
    const order = SEC.VIEWS[state.view].order, i = order.indexOf(id);
    const nav = h("div", { class: "actions" }, sidePanel);
    if (i > 0) h("button", { type: "button", class: "btn", text: "← " + SEC.DEF[order[i - 1]].name.replace(/ \(.*\)$/, "") }, nav).addEventListener("click", () => sidePick(order[i - 1]));
    if (i < order.length - 1) h("button", { type: "button", class: "btn", text: SEC.DEF[order[i + 1]].name.replace(/ \(.*\)$/, "") + " →" }, nav).addEventListener("click", () => sidePick(order[i + 1]));
    const onMap = D.FEATURES.find((f) => f.view && f.view[1] === id);
    if (onMap) h("button", { type: "button", class: "btn ghost", text: "Show on the map" }, sidePanel).addEventListener("click", () => { setTab("defenses", { keepView: true }); select(onMap.id); zoomToFeature(onMap, 0); });
    sidePanel.scrollTop = 0;
    if (narrow()) sidePanel.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  }
  function sideOverview() {
    const V = SEC.VIEWS[state.view];
    sidePanel.replaceChildren();
    h("h2", { text: V.title }, sidePanel);
    h("p", { class: "lead", text: V.lead }, sidePanel);
    const sec = h("section", { class: "brief" }, sidePanel);
    h("h3", { text: "From left to right" }, sec);
    const ol = h("ol", { class: "pick" }, sec);
    for (const id of V.order) { const li = h("li", {}, ol); h("button", { type: "button", class: "linkbtn", text: SEC.DEF[id].name }, li).addEventListener("click", () => sidePick(id)); }
    h("button", { type: "button", class: "btn primary", text: "Start the tour →" }, sidePanel).addEventListener("click", () => sidePick(V.order[0]));
  }
  document.querySelectorAll("#sideModes button").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.view; state.sideSel = null; drawSide(); }));

  // =====================================================================
  //  PAGES: context, strength, outcome, quiz
  // =====================================================================
  function section(parent, title, paras) {
    const sec = h("section", { class: "card" }, parent);
    h("h2", { text: title }, sec);
    for (const p of paras) h("p", { text: p }, sec);
    return sec;
  }
  function table(parent, heads, rows, cls) {
    const wrapT = h("div", { class: "table-wrap" }, parent), tbl = h("table", { class: "cmp " + (cls || "") }, wrapT);
    const tr0 = h("tr", {}, h("thead", {}, tbl));
    for (const t of heads) h("th", { scope: "col", text: t }, tr0);
    const tb = h("tbody", {}, tbl);
    for (const [label, ...cells] of rows) {
      const tr = h("tr", {}, tb);
      h("th", { scope: "row", text: label }, tr);
      for (const c of cells) {
        const td = h("td", { text: Array.isArray(c) ? c[0] : c }, tr);
        if (Array.isArray(c) && c[1]) h("div", { class: "note", text: c[1] }, td);
      }
    }
    return tbl;
  }
  function people(parent, list) {
    const ul = h("ul", { class: "people" }, parent);
    for (const [n, side, t] of list) { const li = h("li", {}, ul); h("span", { class: "badge", style: `background:var(--s-${side})`, text: side === "us" ? "U.S." : "Japan" }, li); h("strong", { text: " " + n + ": " }, li); li.append(t); }
  }
  function buildContext() {
    const C = D.CONTEXT, page = h("div", { class: "page" }, $("contextView"));
    h("h1", { text: "Context: the road to Tokyo" }, page);
    h("p", { class: "lead", text: C.intro }, page);
    const grid = h("div", { class: "two" }, page);
    const left = h("div", {}, grid), right = h("div", {}, grid);
    for (const [t, ps] of C.sections) section(left, t, ps);
    // locator diagram
    const card = h("section", { class: "card" }, right);
    h("h2", { text: "Where is Saipan?" }, card);
    h("p", { class: "small muted", text: "A diagram of the Pacific (dots only, positions to scale; coastlines not shown). The dashed lines show the two American routes across the Pacific. The dotted line shows the B-29 route from Saipan to Tokyo, about 1,250 miles." }, card);
    const W = 520, H = 400, lon0 = 112, lon1 = 212, lat0 = -38, lat1 = 42;
    const Q = (lon, lat) => { const L = lon < 0 ? lon + 360 : lon; return [(L - lon0) / (lon1 - lon0) * W, (lat1 - lat) / (lat1 - lat0) * H]; };
    const loc = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "locator", role: "img", "aria-label": "Diagram of the Pacific showing the Central Pacific route from Pearl Harbor through Tarawa and Kwajalein to Saipan, the southern route along New Guinea, and the distance from Saipan north to Tokyo." }, card);
    s("rect", { width: W, height: H, class: "loc-sea" }, loc);
    const eqY = Q(180, 0)[1];
    s("path", { d: `M0 ${eqY} H${W}`, class: "loc-eq" }, loc);
    s("text", { x: W - 6, y: eqY - 4, "text-anchor": "end", class: "loc-small", text: "Equator" }, loc);
    const m = s("marker", { id: "loc-arrow", viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, s("defs", {}, loc));
    s("path", { d: "M0 0 L10 5 L0 10 Z", style: "fill:var(--s-us)" }, m);
    for (const r of [C.drive, C.drive2]) s("path", { d: line(r.map(([lo, la]) => Q(lo, la))), class: "loc-drive", "marker-end": "url(#loc-arrow)" }, loc);
    s("path", { d: line([Q(C.range[0], C.range[1]), Q(C.range[2], C.range[3])]), class: "loc-range" }, loc);
    for (const [name, lon, lat, side, dx, dy] of C.places) {
      const [x, y] = Q(lon, lat);
      s("circle", { cx: x, cy: y, r: side === "target" ? 7 : 4, class: "loc-dot " + side }, loc);
      s("text", { x: x + dx, y: y + dy, "text-anchor": dx < 0 ? "end" : "start", class: "loc-l" + (side === "target" ? " target" : ""), text: name }, loc);
    }
    const lg = h("p", { class: "legend-row small" }, card);
    for (const [cls, t] of [["us", "Held or taken by the Allies before June 1944"], ["jp", "Still held by Japan"], ["target", "Saipan"]]) { const sp = h("span", {}, lg); h("i", { class: "dot " + cls }, sp); sp.append(t); }
    const c2 = h("section", { class: "card" }, right);
    h("h2", { text: "Timeline" }, c2);
    const tl = h("dl", { class: "tl" }, c2);
    for (const [t, d] of C.timeline) { h("dt", { text: t }, tl); h("dd", { text: d }, tl); }
    const c3 = h("section", { class: "card" }, right);
    h("h2", { text: "Key people" }, c3);
    people(c3, C.people);
    const gl = h("section", { class: "card", id: "glossary" }, page);
    h("h2", { text: "Glossary" }, gl);
    const dl = h("dl", { class: "gloss" }, gl);
    for (const [t, d] of C.glossary) { h("dt", { text: t }, dl); h("dd", { text: d }, dl); }
  }
  function bars(parent, rows, max, fmt) {
    const wrap = h("div", { class: "bars" }, parent);
    for (const [label, val, side] of rows) {
      const r = h("div", { class: "bar-row" }, wrap);
      h("span", { class: "bar-l", text: label }, r);
      const track = h("span", { class: "bar-track" }, r);
      h("span", { class: "bar-fill", style: `width:${(val / max * 100).toFixed(1)}%;background:var(--s-${side})` }, track);
      h("span", { class: "bar-v", text: fmt(val) }, r);
    }
  }
  const about = (v) => "about " + v.toLocaleString("en-US"), exact = (v) => v.toLocaleString("en-US");
  function buildStrength() {
    const S = D.STRENGTH, page = h("div", { class: "page" }, $("strengthView"));
    h("h1", { text: "Comparing the two sides" }, page);
    h("p", { class: "lead", text: "The Americans had more troops, ships, planes and guns. The Japanese had the high ground. Numbers are approximate; sources differ." }, page);
    const g1 = h("div", { class: "two" }, page);
    const c1 = h("section", { class: "card" }, g1);
    h("h2", { text: "Troops" }, c1);
    bars(c1, S.troops, 71000, about);
    h("p", { class: "small", text: "Planners like at least three attackers for every defender. U.S. intelligence expected 15,000 to 18,000 defenders and thought it had that. It had closer to two for every one." }, c1);
    const c1b = h("section", { class: "card" }, g1);
    h("h2", { text: "The fleets at the Battle of the Philippine Sea" }, c1b);
    for (const [t, us, jp] of S.ships) { h("h3", { class: "bar-h", text: t }, c1b); bars(c1b, [["U.S.", us, "us"], ["Japan", jp, "jp"]], 69, exact); }
    h("h3", { class: "bar-h", text: "Carrier planes" }, c1b); bars(c1b, [["U.S.", S.planes[0], "us"], ["Japan", S.planes[1], "jp"]], 891, about);
    h("p", { class: "small", text: "These are the two carrier fleets that fought on June 19–20. More U.S. ships, more than 500 in all, carried and supported the landing force." }, c1b);
    const c2 = h("section", { class: "card" }, page);
    h("h2", { text: "Side by side" }, c2);
    table(c2, ["", "United States", "Japan"], S.rows.map(([l, us, jp, note]) => [l, us, [jp, note]]));
    const g2 = h("div", { class: "two" }, page);
    for (const [side, title] of [["us", "U.S. advantages"], ["jp", "Japanese advantages"]]) {
      const c = h("section", { class: "card adv " + side }, g2);
      h("h2", { text: title }, c);
      const ul = h("ul", {}, c);
      for (const t of S.adv[side]) h("li", { text: t }, ul);
    }
    const c4 = h("section", { class: "card" }, page);
    h("h2", { text: "Order of battle" }, c4);
    h("p", { class: "small muted", text: "Who commanded what. A division is made of regiments, and a Marine regiment is usually just called \"Marines\": the 6th Marines means the 6th Marine Regiment, about 3,000 people." }, c4);
    const g4 = h("div", { class: "two" }, c4);
    for (const side of ["us", "jp"]) {
      const [top, kids] = S.oob[side], b = h("div", { class: "oob " + side }, g4);
      h("p", { class: "oob-top", text: top }, b);
      const ul = h("ul", {}, b);
      for (const [n, subs] of kids) {
        const li = h("li", {}, ul);
        h("strong", { text: n }, li);
        if (subs.length) { const u2 = h("ul", {}, li); for (const x of subs) h("li", { text: x }, u2); }
      }
    }
    const c5 = h("section", { class: "card" }, page);
    h("h2", { text: "Compare four island battles" }, c5);
    h("p", { class: "small", text: "If you have used the Tarawa, Iwo Jima or Okinawa maps, compare them with Saipan. Look at how the Japanese plan changes." }, c5);
    table(c5, S.compareHead, S.compare, "wide");
    const c3 = h("section", { class: "card" }, page);
    h("h2", { text: "Think about it" }, c3);
    h("p", { text: "The U.S. had more than twice as many troops and controlled the sea and air. Why did it still take 24 days? Use the Side View and the Battle tab to find at least three reasons." }, c3);
  }
  function buildOutcome() {
    const O = D.OUTCOME, page = h("div", { class: "page" }, $("outcomeView"));
    h("h1", { text: "Outcome" }, page);
    h("p", { class: "lead", text: "An American victory that broke Japan's inner line of defense. It cost more than 40,000 lives, and thousands of them were civilians." }, page);
    const st = h("div", { class: "stats" }, page);
    for (const [n, t] of O.stats) { const c = h("div", { class: "stat" }, st); h("span", { class: "stat-n", text: n }, c); h("span", { class: "stat-t", text: t }, c); }
    const g0 = h("div", { class: "two" }, page);
    const c1 = h("section", { class: "card" }, g0);
    h("h2", { text: "Who died" }, c1);
    bars(c1, O.dead, 29000, about);
    h("p", { class: "small", text: O.note }, c1);
    const c1b = h("section", { class: "card" }, g0);
    h("h2", { text: "U.S. casualties by division" }, c1b);
    table(c1b, ["", "Killed", "Wounded"], O.branch.map(([n, k, w]) => [n, exact(k), exact(w)]).concat([["Total", exact(O.branch.reduce((t, r) => t + r[1], 0)), exact(O.branch.reduce((t, r) => t + r[2], 0))]]));
    h("p", { class: "small", text: O.branchNote }, c1b);
    h("h3", { text: "Ships, planes and tanks lost" }, c1b);
    table(c1b, ["", "United States", "Japan"], O.materiel);
    const cv = h("section", { class: "card civ" }, page);
    h("h2", { text: "The people of Saipan" }, cv);
    for (const p of O.civ) h("p", { text: p }, cv);
    const c4 = h("section", { class: "card" }, page);
    h("h2", { text: "What it led to" }, c4);
    table(c4, ["", "Consequences"], O.results);
    const c5 = h("section", { class: "card" }, page);
    h("h2", { text: "Voices from the battle: primary sources" }, c5);
    for (const [who, q] of O.quotes) { const bq = h("blockquote", {}, c5); h("p", { text: "“" + q + "”" }, bq); h("cite", { text: "— " + who }, bq); }
    const cm = h("section", { class: "card" }, page);
    h("h2", { text: "The Medal of Honor" }, cm);
    h("p", { text: O.honor }, cm);
    const c6 = h("section", { class: "card" }, page);
    h("h2", { text: "Discussion questions" }, c6);
    const ol = h("ol", {}, c6);
    for (const q of O.questions) h("li", { text: q }, ol);
  }
  function buildGuide() {
    const page = h("div", { class: "page narrow guide" }, $("guideView"));
    h("h1", { text: "Student guide: the Battle of Saipan" }, page);
    h("p", { class: "lead noprint", text: "Print this page, or copy the questions into your notebook, and answer them as you explore. Nothing is typed or saved here." }, page);
    h("button", { type: "button", class: "btn primary noprint", text: "Print this guide" }, page).addEventListener("click", () => window.print());
    let n = 0;
    for (const [title, tab, qs] of D.GUIDE) {
      const c = h("section", { class: "card" }, page), hd = h("h2", { text: title + " " }, c);
      h("button", { type: "button", class: "btn small noprint", text: "Go there →" }, hd).addEventListener("click", () => setTab(tab));
      for (const q of qs) { h("p", { class: "gq", text: `${++n}. ${q}` }, c); const ln = h("div", { class: "lines", "aria-hidden": "true" }, c); for (let i = 0; i < 3; i++) h("i", {}, ln); }
    }
  }
  function buildQuiz() {
    const rootEl = $("quizView");
    rootEl.replaceChildren();
    const page = h("div", { class: "page narrow" }, rootEl);
    h("h1", { text: "Check your understanding" }, page);
    h("p", { class: "lead", text: "Answer each question to see whether you were right, and why. Nothing is saved or sent anywhere." }, page);
    const score = h("p", { class: "score", "aria-live": "polite" }, page);
    let answered = 0, right = 0;
    const upd = () => { score.textContent = `Score: ${right} of ${answered} answered (${D.QUIZ.length} questions)`; };
    upd();
    D.QUIZ.forEach(([q, choices, ans, why], qi) => {
      const card = h("fieldset", { class: "q" }, page);
      h("legend", { text: `${qi + 1}. ${q}` }, card);
      const fb = h("p", { class: "fb", "aria-live": "polite" }, card);
      const btns = choices.map((c, ci) => {
        const b = h("button", { type: "button", class: "choice", text: c }, card);
        b.addEventListener("click", () => {
          btns.forEach((x, xi) => { x.disabled = true; if (xi === ans) x.classList.add("right"); });
          if (ci !== ans) b.classList.add("wrong");
          answered++; if (ci === ans) right++;
          fb.textContent = (ci === ans ? "Correct! " : "Not quite. ") + why;
          fb.className = "fb " + (ci === ans ? "ok" : "no");
          upd();
          if (answered === D.QUIZ.length) {
            const done = h("div", { class: "done" }, page);
            h("p", { text: `You finished with ${right} out of ${D.QUIZ.length}.` + (right >= 10 ? " Excellent work!" : right >= 7 ? " Good job. Review the ones you missed." : " Explore the map, the side view and the battle steps, then try again.") }, done);
            h("button", { type: "button", class: "btn primary", text: "Try again" }, done).addEventListener("click", () => { buildQuiz(); window.scrollTo(0, 0); });
          }
        });
        return b;
      });
      card.appendChild(fb);
    });
  }

  // =====================================================================
  //  TABS
  // =====================================================================
  const MAP_TABS = new Set(["overview", "defenses", "plan", "battle"]);
  const TITLES = { overview: "Saipan, June 1944", defenses: "The Japanese defenses", plan: "Operation Forager: the U.S. plan" };
  const views = { map: $("mapView"), side: $("sideView"), context: $("contextView"), strength: $("strengthView"), outcome: $("outcomeView"), guide: $("guideView"), quiz: $("quizView"), sources: $("sourcesView") };
  function setTab(tab, opts) {
    opts = opts || {};
    if (!MAP_TABS.has(tab) && !views[tab]) tab = "overview";
    if (state.playTimer && tab !== "battle") togglePlay();
    state.tab = tab;
    document.querySelectorAll(".mainnav button").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === tab ? "page" : "false"));
    const view = MAP_TABS.has(tab) ? "map" : tab;
    for (const k in views) views[k].hidden = k !== view;
    if (history.replaceState) history.replaceState(null, "", "#" + tab);
    if (view === "map") {
      stepper.hidden = tab !== "battle";
      fit();
      state.layers = new Set(D.PRESETS[tab]);
      if (tab === "battle") drawStep(); else $("mapTitle").textContent = TITLES[tab];
      applyLayers();
      state.selected = null;
      document.querySelectorAll(".feat.sel").forEach((e) => e.classList.remove("sel"));
      showBriefing();
      if (!opts.keepView) homeView(400);
    }
    if (view === "side") drawSide();
    if (!opts.keepScroll) window.scrollTo(0, 0);
  }
  document.querySelectorAll(".mainnav button").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));

  // =====================================================================
  //  START
  // =====================================================================
  buildStepper();
  buildContext();
  buildStrength();
  buildOutcome();
  buildGuide();
  buildQuiz();
  fit();
  setView(M.width / 2, M.height / 2, state.sFit);
  const start = (location.hash || "").slice(1);
  setTab(MAP_TABS.has(start) || views[start] ? start : "overview", { keepView: true });
  homeView(0);
})();
