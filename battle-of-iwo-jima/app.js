// The Battle of Iwo Jima: interactive map. No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.IWO_MAP, D = window.IWO, SEC = window.IWO_SECTION, NS = "http://www.w3.org/2000/svg";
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
  function band(a, b, w) { // a rectangle of half-width w along segment a-b
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * w, ny = dx / L * w;
    return poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]);
  }

  // ---------- state ----------
  const state = { tab: "overview", layers: new Set(D.PRESETS.overview), selected: null, s: 1, tx: 0, ty: 0, sFit: 1, anim: null,
    step: 0, playTimer: null, view: "beach", sideSel: null };
  const byId = {};
  D.FEATURES.forEach((f) => { byId[f.id] = f; });

  // =====================================================================
  //  MAP
  // =====================================================================
  const svg = $("map");
  const defs = s("defs", {}, svg);
  const world = s("g", { class: "world" }, svg);
  const gBase = s("g", {}, world), gArea = s("g", {}, world), gLine = s("g", {}, world), gBattle = s("g", { class: "layer-battle" }, world), gMark = s("g", {}, world), gEvent = s("g", { class: "layer-battle" }, world);
  const Z1 = 0.5; // screen pixels per map unit that counts as zoom level 1
  const scaled = []; // groups that keep a constant screen size: {g, x, y, minZ, maxZ, layer, label, labelZ}
  const featureEls = {};
  const addFE = (id, e) => { (featureEls[id] = featureEls[id] || []).push(e); return e; };
  const sideVar = (f) => `var(--s-${f.side || "nt"})`;
  const islandD = smooth(M.coast, true);

  // clip for the battle overlay
  const clip = s("clipPath", { id: "islandClip" }, defs);
  s("path", { d: islandD }, clip);
  for (const k of Object.keys(D.SIDES)) {
    const m = s("marker", { id: "arrow-" + k, viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 4.5, markerHeight: 4.5, orient: "auto-start-reverse" }, defs);
    s("path", { d: "M0 0 L10 5 L0 10 Z", style: `fill:var(--s-${k})` }, m);
  }
  const hatch = s("pattern", { id: "hatch", width: 8, height: 8, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
  s("rect", { width: 8, height: 8, class: "hatch-bg" }, hatch);
  s("path", { d: "M0 0 L0 8", class: "hatch-line" }, hatch);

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

  // ---- base map: island, rocks, terrain, runways
  s("path", { d: islandD, class: "shelf" }, gBase);
  s("path", { d: islandD, class: "island" }, gBase);
  for (const k of M.rocks) s("path", { d: smooth(k, true), class: "island" }, gBase);
  const terr = s("g", { class: "terrain", "clip-path": "url(#islandClip)" }, gBase);
  for (const t of M.terrain) { s("path", { d: smooth(t, false), class: "terrain-shade" }, terr); s("path", { d: smooth(t, false), class: "terrain-line" }, terr); }
  for (const t of M.suribachi) s("path", { d: smooth(t, true), class: "crater" }, terr);
  for (const k of ["af1", "af2", "af3"]) {
    const g = featGroup(byId[k], gBase, "airfield");
    for (const [a, b, w] of M.runways[k]) s("path", { d: band(a, b, w), class: "runway" + (k === "af3" ? " unfinished" : "") }, g);
  }

  // water and place labels
  addLabel("PACIFIC OCEAN", 960, 700, "sea big", 0);
  addLabel("PHILIPPINE SEA", -150, 420, "sea big", 0);
  addLabel("Kangoku Rock", 48, 262, "small", 1.8, "places");
  addLabel("Kama Rock", 42, 466, "small", 1.8, "places");
  addLabel("Motoyama Plateau", 640, 240, "small", 2, "places");
  addLabel("Tobiishi Point", 60, 1036, "small", 1.8, "places");
  addLabel("Tachiiwa Point", 850, 545, "small", 1.8, "places");

  // ---- features
  for (const f of D.FEATURES) {
    if (f.kind === "beach") {
      const d = smooth(M.beaches[f.id], false);
      const g = featGroup(f, gLine, "beach");
      s("path", { d, class: "beach-halo" }, g);
      s("path", { d, class: "beach-line " + f.color }, g);
      s("path", { d, class: "hitline" }, g);
      const lg = featGroup(f, gMark, "beach-label");
      s("text", { class: "lbl beach-l " + f.color, "text-anchor": "start", text: f.name.replace(" Beach", "").toUpperCase() }, lg);
      scaled.push({ g: lg, x: f.label[0] - 18, y: f.label[1] - 14, minZ: 0, layer: f.layer });
    } else if (f.kind === "westbeach") {
      M.westBeaches.forEach((pts, i) => {
        const g = featGroup(f, gLine, "beach"), d = smooth(pts, false);
        if (i) g.setAttribute("tabindex", -1);
        s("path", { d, class: "beach-line unused" + (i % 2 ? " alt" : "") }, g);
        s("path", { d, class: "hitline" }, g);
        const lg = featGroup(f, gMark, "beach-label"), mid = pts[Math.floor(pts.length / 2)];
        lg.setAttribute("tabindex", -1);
        s("text", { class: "lbl west-l", "text-anchor": "end", text: ["Purple", "Brown 2", "Brown 1", "White 2", "White 1", "Orange 2", "Orange 1"][i] }, lg);
        scaled.push({ g: lg, x: mid[0] - 14, y: mid[1], minZ: 1.7, layer: f.layer });
      });
      const lg = featGroup(f, gMark, "beach-label");
      s("text", { class: "lbl west-l", "text-anchor": "end", text: "western beaches (back-up plan)" }, lg);
      scaled.push({ g: lg, x: 140, y: 600, minZ: 0, maxZ: 1.7, layer: f.layer });
    } else if (f.kind === "belt") {
      const g = featGroup(f, gArea, "pocket"), c = s("g", { "clip-path": "url(#islandClip)" }, g);
      s("path", { d: smooth(f.poly, true), class: "pocket-area" }, c);
      const lg = featGroup(f, gMark);
      lg.setAttribute("tabindex", -1);
      s("text", { class: "lbl pocket-l", "text-anchor": "middle", text: f.short }, lg);
      scaled.push({ g: lg, x: f.label[0], y: f.label[1], minZ: 0, layer: f.layer });
    } else if (f.kind === "defline" || f.kind === "goal" || f.kind === "boundary") {
      const g = featGroup(f, gLine, "route " + f.kind);
      s("path", { d: smooth(f.line, false), class: f.kind + "-line" }, g);
      s("path", { d: smooth(f.line, false), class: "hitline" }, g);
      if (f.label) {
        const lg = featGroup(f, gMark);
        lg.setAttribute("tabindex", -1);
        s("text", { class: "lbl " + (f.kind === "goal" ? "goal-l" : "pocket-l"), "text-anchor": "middle", text: f.short }, lg);
        scaled.push({ g: lg, x: f.label[0], y: f.label[1], minZ: 0, layer: f.layer });
      }
    } else if (f.kind === "lod") {
      const g = featGroup(f, gLine, "route");
      s("path", { d: line(f.line), class: "lod-line" }, g);
      s("path", { d: line(f.line), class: "hitline" }, g);
      const lg = featGroup(f, gMark);
      lg.setAttribute("tabindex", -1);
      s("text", { class: "lbl lod-l", "text-anchor": "middle", text: "line of departure (4,000 yards out)" }, lg);
      scaled.push({ g: lg, x: f.label[0], y: f.label[1] + 24, minZ: 0, layer: f.layer });
    } else if (f.kind === "unit") {
      if (f.to) s("path", { d: line(f.to), class: "plan-arrow feat layer-" + f.layer, "marker-end": "url(#arrow-us)" }, gLine);
      const g = featGroup(f, gMark, "marker k-unit");
      s("circle", { r: 18, class: "hit" }, g);
      s("rect", { x: -11, y: -7.5, width: 22, height: 15, class: "u-box" }, g);
      s("path", { d: "M-11 -7.5 L11 7.5 M11 -7.5 L-11 7.5", class: "u-sym" }, g);
      s("text", { y: -10, class: "u-size", "text-anchor": "middle", text: f.id === "third" ? "XX" : f.big ? "III" : "II" }, g);
      const lab = s("text", { x: 14, y: 5, class: "lbl mk-l unit-l", "text-anchor": "start", text: f.short }, g);
      scaled.push({ g, x: f.x, y: f.y, minZ: 0, layer: f.layer, label: lab, labelZ: 0 });
    } else if (f.pts) {
      f.pts.forEach(([x, y], i) => {
        const g = s("g", { class: "feat marker k-" + f.kind + " layer-" + f.layer, tabindex: i ? -1 : 0, role: "button", "aria-label": f.name }, gMark);
        hookClick(g, f); addFE(f.id, g);
        s("circle", { r: 11, class: "hit" }, g);
        icon(f.kind, g, f);
        scaled.push({ g, x, y, minZ: 0, layer: f.layer, mg: f.kind === "mg" });
        if (f.kind === "ship" && i === 0) s("text", { class: "lbl mk-l", y: -12, "text-anchor": "middle", text: f.short }, g);
      });
    } else if (f.x !== undefined) {
      const g = featGroup(f, gMark, "marker k-" + f.kind);
      s("circle", { r: 15, class: "hit" }, g);
      icon(f.kind, g, f);
      const lab = s("text", { class: "lbl mk-l", x: f.kind === "place" ? 7 : 13, y: 4, "text-anchor": "start", text: f.short || f.name }, g);
      scaled.push({ g, x: f.x, y: f.y, minZ: f.kind === "place" ? 1.6 : 0, layer: f.layer, label: lab, labelZ: f.kind === "place" ? 1.6 : f.kind === "fort" || f.kind === "airfield" ? 0 : 1.6 });
    }
  }
  function icon(kind, g, f) {
    const c = sideVar(f);
    switch (kind) {
      case "gun8": s("circle", { r: 8, class: "m-fill", style: `fill:${c}` }, g); s("path", { d: "M-2 2 L11 -9", class: "m-gun" }, g); break;
      case "mg": s("path", { d: "M-6 4 L0 -6 L6 4 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "art": s("rect", { x: -5, y: -5, width: 10, height: 10, class: "m-fill", style: `fill:${c}` }, g); s("path", { d: "M0 0 L-9 7", class: "m-gun" }, g); break;
      case "aa": s("circle", { r: 5.5, class: "m-ring", style: `stroke:${c}` }, g); s("path", { d: "M0 2 L0 -9", class: "m-gun" }, g); break;
      case "mortar": s("circle", { r: 5.5, class: "m-fill", style: `fill:${c}` }, g); s("circle", { r: 2, class: "m-dot" }, g); break;
      case "hill": s("path", { d: "M-9 7 L-2 -7 L2 -7 L9 7 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "fort": s("path", { d: "M-9 8 V-4 H-5 V-8 H-2 V-4 H2 V-8 H5 V-4 H9 V8 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "hq": s("path", { d: "M-6 9 V-9 H8 V0 H-6", class: "m-fill", style: `fill:${c}` }, g); break;
      case "tank": s("rect", { x: -8, y: -5, width: 16, height: 10, rx: 5, class: "m-ring", style: `stroke:${c}` }, g); break;
      case "bunker": s("rect", { x: -8, y: -8, width: 16, height: 16, class: "m-fill", style: `fill:${c}` }, g); s("rect", { x: -3, y: -3, width: 6, height: 6, class: "m-dot" }, g); break;
      case "mines": s("circle", { r: 4.5, class: "m-ring", style: `stroke:${c}` }, g); s("path", { d: "M0 -8 V-4 M0 4 V8 M-8 0 H-4 M4 0 H8", class: "m-line", style: `stroke:${c}` }, g); break;
      case "ship": s("path", { d: "M-14 0 L14 0 L10 6 L-10 6 Z M-4 0 V-6 H4 V0", class: "m-fill", style: `fill:${c}` }, g); break;
      case "airfield": s("circle", { r: 9, class: "m-bg" }, g); s("path", { d: "M0 -7 V7 M-7 -1 H7 M-3 6 H3", class: "m-line", style: `stroke:${c}` }, g); break;
      case "place": s("circle", { r: 3, class: "m-place" }, g); break;
      default: s("circle", { r: 7, class: "m-fill", style: `fill:${c}` }, g);
    }
  }

  // ---- compass + scale (screen overlay, outside the map transform)
  $("compass").style.transform = `rotate(${M.north}deg)`;

  // ---------- view transform ----------
  function size() { const r = svg.getBoundingClientRect(); return [r.width || 800, r.height || 600]; }
  function apply() {
    world.setAttribute("transform", `translate(${state.tx.toFixed(2)} ${state.ty.toFixed(2)}) scale(${state.s.toFixed(5)}) translate(${-M.x0} ${-M.y0})`);
    const z = state.s / Z1, inv = 1 / state.s; // labels appear by real on-screen size, so phones are not crowded
    for (const m of scaled) {
      const minZ = m.mg ? (state.tab === "defenses" ? 0 : 1.8) : m.minZ;
      const vis = z >= minZ && (m.maxZ === undefined || z < m.maxZ) && (!m.layer || state.layers.has(m.layer));
      m.g.style.display = vis ? "" : "none";
      if (!vis) continue;
      m.g.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${inv.toFixed(5)})`);
      if (m.label) m.label.style.display = z >= m.labelZ || m.g.classList.contains("sel") ? "" : "none";
    }
    // scale bar: pick a round length that is 60–140 px on screen
    const pxPerYd = M.yd * state.s;
    let yd = 100;
    for (const c of [100, 200, 250, 500, 1000, 2000]) { yd = c; if (c * pxPerYd >= 60) break; }
    $("scaleBar").style.width = (yd * pxPerYd).toFixed(0) + "px";
    $("scaleTxt").textContent = `${yd.toLocaleString()} yards (${Math.round(yd * 0.9144)} m)`;
    $("zoomOut").disabled = state.s <= state.sFit * 1.001;
    $("zoomIn").disabled = state.s >= state.sFit * 12;
  }
  function fit() { const [w, hh] = size(); state.sFit = Math.min(w / M.width, hh / M.height); return state.sFit; }
  function clampPan() {
    const [w, hh] = size();
    const mw = M.width * state.s, mh = M.height * state.s;
    state.tx = mw <= w ? (w - mw) / 2 : Math.min(0, Math.max(w - mw, state.tx));
    state.ty = mh <= hh ? (hh - mh) / 2 : Math.min(0, Math.max(hh - mh, state.ty));
  }
  // cx, cy are in map coordinates
  function setView(cx, cy, sc) {
    const [w, hh] = size();
    sc = Math.max(state.sFit, Math.min(state.sFit * 12, sc));
    state.s = sc;
    state.tx = w / 2 - (cx - M.x0) * sc;
    state.ty = hh / 2 - (cy - M.y0) * sc;
    clampPan(); apply();
  }
  const center = () => { const [w, hh] = size(); return [(w / 2 - state.tx) / state.s + M.x0, (hh / 2 - state.ty) / state.s + M.y0]; };
  function flyTo(cx, cy, sc, ms, done) {
    if (state.anim) cancelAnimationFrame(state.anim);
    const [x0, y0] = center(), s0 = state.s;
    sc = Math.max(state.sFit, Math.min(state.sFit * 12, sc));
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
    const [w, hh] = size();
    flyTo((x0 + x1) / 2, (y0 + y1) / 2, Math.min(w / (x1 - x0), hh / (y1 - y0)) * 0.94, ms);
  }
  function zoomBy(f, px, py) {
    const [w, hh] = size();
    if (px === undefined) { px = w / 2; py = hh / 2; }
    const ns = Math.max(state.sFit, Math.min(state.sFit * 12, state.s * f));
    const mx = (px - state.tx) / state.s, my = (py - state.ty) / state.s;
    state.s = ns; state.tx = px - mx * ns; state.ty = py - my * ns;
    clampPan(); apply();
  }
  const VIEWS = {
    island: [0, 50, 860, 1050],
    plan: [-130, 60, 900, 1330],
    battle: [0, 50, 860, 1160],
    whole: [M.x0, M.y0, M.x0 + M.width, M.y0 + M.height],
  };
  const homeView = (ms) => fitBox(...(VIEWS[state.tab] || VIEWS.island), ms);
  $("zoomIn").addEventListener("click", () => zoomBy(1.5));
  $("zoomOut").addEventListener("click", () => zoomBy(1 / 1.5));
  $("zoomHome").addEventListener("click", () => homeView(500));
  $("zoomBeaches").addEventListener("click", () => fitBox(60, 600, 600, 1010, 600));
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
      ["k-beach", "Landing beaches, in their official colors"], ["k-black", "Back-up beaches on the west coast"],
      ["k-unit", "U.S. unit (II = battalion, III = regiment, XX = division)"], ["k-gun", "Japanese coast-defense gun"], ["k-ab", "Artillery"], ["k-mg", "Machine-gun pillbox (zoom in to see all)"],
      ["k-mortar", "Mortar or rocket position"], ["k-aa", "Anti-aircraft gun"], ["k-bunker", "Concrete blockhouse"], ["k-tank", "Dug-in tank"], ["k-hill", "Fortified hill"], ["k-mine", "Minefield"],
      ["k-belt", "Main defense belt"], ["k-goal", "U.S. goal line (O-1, O-2)"],
    ];
    if (state.tab === "battle") keyItems.unshift(["k-held", "Held by U.S. Marines"], ["k-jp", "Still held by the Japanese"], ["k-belt", "Japanese stronghold left behind the front"]);
    for (const [k, t] of keyItems) { const li = h("li", {}, leg); h("i", { class: "sw " + k, "aria-hidden": "true" }, li); li.append(t); }
    h("p", { class: "small muted", text: "Coast, airfields and beaches are traced from an official Marine Corps map. Defenses and front lines are approximate, and only a sample of the hundreds of positions is shown. North is up." }, box);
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
    for (const p of f.text || []) h("p", { text: p }, parent);
    if (f.quote) { const bq = h("blockquote", {}, parent); h("p", { text: "“" + f.quote[0] + "”" }, bq); h("cite", { text: "— " + f.quote[1] }, bq); }
    if (f.know) { const k = h("div", { class: "know" }, parent); h("strong", { text: "Did you know? " }, k); k.append(f.know); }
  }
  function showBriefing() {
    panel.replaceChildren();
    if (state.tab === "battle") { renderStep(); return; }
    const P = D.PLANS[state.tab] || D.PLANS.overview;
    h("h2", { text: P.title }, panel);
    h("p", { class: "lead", text: P.lead }, panel);
    if (state.tab === "overview") {
      const acts = h("div", { class: "actions" }, panel);
      h("button", { type: "button", class: "btn primary", text: "Start the battle, step by step →" }, acts).addEventListener("click", () => setTab("battle"));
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
      h("h3", { text: state.tab === "defenses" ? "All defenses on the map" : "Beaches, units and ships" }, sec);
      const ul = h("ul", { class: "pick" }, sec);
      const list = D.FEATURES.filter((f) => state.tab === "defenses" ? (f.layer === "defenses" || f.layer === "lines") : (f.layer === "plan" || f.layer === "beaches"));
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
  function featureCenter(f) {
    if (f.kind === "beach") { const p = M.beaches[f.id]; return p[Math.floor(p.length / 2)]; }
    if (f.kind === "westbeach") return [170, 540];
    if (f.poly) return [470, 440];
    if (f.line) return f.line[Math.floor(f.line.length / 2)];
    if (f.pts) { const xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; }
    return [f.x, f.y];
  }
  function zoomToFeature(f, ms) {
    const [x, y] = featureCenter(f);
    const z = f.kind === "lod" || f.kind === "ship" ? 1.3 : f.pts || f.line || f.poly || f.kind === "westbeach" ? 1.7 : f.kind === "beach" ? 3 : 3.4;
    flyTo(x, y, Z1 * z, ms === undefined ? 600 : ms);
  }

  // =====================================================================
  //  THE BATTLE, STEP BY STEP
  // =====================================================================
  const stepper = $("stepper");
  function buildStepper() {
    stepper.replaceChildren();
    const bar = h("div", { class: "step-bar" }, stepper);
    const prev = h("button", { type: "button", class: "btn", id: "stepPrev", "aria-label": "Previous step", text: "◀" }, bar);
    const chips = h("div", { class: "chips", role: "group", "aria-label": "Steps of the battle" }, bar);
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
    state.playTimer = setInterval(() => { if (state.step >= D.STEPS.length - 1) togglePlay(); else goStep(state.step + 1, true); }, 9000);
  }
  function goStep(i, fromPlay) {
    if (i < 0 || i >= D.STEPS.length) return;
    if (!fromPlay && state.playTimer) togglePlay();
    state.step = i;
    drawStep();
    if (state.selected) select(null); else renderStep();
  }
  function drawStep() {
    gBattle.replaceChildren(); gEvent.replaceChildren();
    const st = D.STEPS[state.step];
    const held = s("g", { "clip-path": "url(#islandClip)" }, gBattle);
    s("path", { d: islandD, class: "jp-held" }, held);
    for (const p of st.held) s("path", { d: smooth(p, true), class: "us-held" }, held);
    for (const p of st.pockets || []) { s("path", { d: smooth(p, true), class: "jp-pocket-bg" }, held); s("path", { d: smooth(p, true), class: "jp-pocket" }, held); }
    for (const [pts, side, dashed] of st.arrows) {
      s("path", { d: smooth(pts, false), class: "battle-arrow halo" }, gBattle);
      s("path", { d: smooth(pts, false), class: "battle-arrow" + (dashed ? " dashed" : ""), style: `stroke:var(--s-${side})`, "marker-end": `url(#arrow-${side})` }, gBattle);
    }
    // numbered event markers (kept at constant size)
    for (let k = scaled.length - 1; k >= 0; k--) if (scaled[k].battle) scaled.splice(k, 1);
    st.marks.forEach(([x, y, label], k) => {
      const g = s("g", { class: "bmark", tabindex: 0, role: "button", "aria-label": `${k + 1}: ${label}` }, gEvent);
      s("circle", { r: 11, class: "bmark-c" }, g);
      s("text", { y: 4, "text-anchor": "middle", class: "bmark-n", text: String(k + 1) }, g);
      s("text", { x: 15, y: 4, class: "lbl mk-l bmark-l", text: label }, g);
      const go = (ev) => { ev.stopPropagation(); const li = document.querySelector(`#stepMarks li[data-k="${k}"]`); if (li) { li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash"); li.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" }); } };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(ev); } });
      scaled.push({ g, x, y, minZ: 0, layer: "battle", battle: true });
    });
    document.querySelectorAll("#stepper .chip").forEach((b) => { const on = +b.dataset.i === state.step; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "step" : "false"); });
    $("stepPrev").disabled = state.step === 0;
    $("stepNext").disabled = state.step === D.STEPS.length - 1;
    $("mapTitle").textContent = st.day === "Before" || st.day === "After" ? st.title : st.day + ": " + st.title;
    const cur = document.querySelector("#stepper .chip.on");
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest", inline: "center", behavior: "auto" });
    apply();
  }
  function renderStep() {
    const st = D.STEPS[state.step];
    panel.replaceChildren();
    h("p", { class: "step-count", text: `Step ${state.step + 1} of ${D.STEPS.length}` }, panel);
    h("h2", { text: st.title }, panel);
    h("p", { class: "sub", text: st.date + (st.time ? " · " + st.time : "") }, panel);
    const box = (cls, title, text) => { const d = h("div", { class: "tbox " + cls }, panel); h("h3", { text: title }, d); h("p", { text }, d); };
    box("t-us", "U.S. forces", st.us);
    box("t-jp", "Japanese defenders", st.jp);
    box("t-ch", state.step === D.STEPS.length - 1 ? "Why it mattered" : "Challenge for the U.S.", st.challenge);
    if (st.marks.length) {
      h("h3", { class: "onmap", text: "On the map" }, panel);
      const ol = h("ol", { class: "marks", id: "stepMarks" }, panel);
      st.marks.forEach(([, , label, text], k) => { const li = h("li", { "data-k": k }, ol); h("strong", { text: label + ". " }, li); li.append(text); });
    }
    const nav = h("div", { class: "actions" }, panel);
    if (state.step > 0) h("button", { type: "button", class: "btn", text: "← Previous" }, nav).addEventListener("click", () => goStep(state.step - 1));
    if (state.step < D.STEPS.length - 1) h("button", { type: "button", class: "btn primary", text: "Next: " + D.STEPS[state.step + 1].title + " →" }, nav).addEventListener("click", () => goStep(state.step + 1));
    else h("button", { type: "button", class: "btn primary", text: "See the outcome →" }, nav).addEventListener("click", () => setTab("outcome"));
    buildLayerList(panel);
    panel.scrollTop = 0;
  }
  document.addEventListener("keydown", (ev) => {
    if (state.tab !== "battle" || (ev.target.closest && ev.target.closest("input, textarea, select")) || ev.target === svg) return;
    if (ev.key === "ArrowRight" && !ev.target.closest(".chips")) { goStep(state.step + 1); }
    else if (ev.key === "ArrowLeft" && !ev.target.closest(".chips")) { goStep(state.step - 1); }
  });

  // =====================================================================
  //  SIDE VIEW
  // =====================================================================
  const sideSvg = $("sideSvg"), sidePanel = $("sidePanel");
  let timeApi = null;
  function openSide(view, id) { state.view = view; state.sideSel = id || null; setTab("side"); }
  function drawSide() {
    document.querySelectorAll("#sideModes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.view)));
    const beach = state.view === "beach";
    $("timeBox").hidden = !beach;
    $("sideHelp").textContent = beach
      ? "The southeast shore, where the Marines landed. Click any part of the drawing to learn about it. Move the time slider to see the Japanese trap."
      : "A fortified hill in the north, cut open to show what was underground. Click any part to learn about it.";
    sideSvg.setAttribute("aria-label", beach ? "Side view of the landing beach, from the ocean to the airfield" : "Cutaway side view of a fortified hill with caves and tunnels");
    if (beach) { timeApi = SEC.drawBeach(sideSvg, sidePick); updateTime(); }
    else { timeApi = null; SEC.drawCaves(sideSvg, sidePick); }
    if (state.sideSel && SEC.ORDER[state.view].includes(state.sideSel)) sidePick(state.sideSel); else sideOverview();
  }
  const clock = (t) => { const m = 9 * 60 + t, hh = Math.floor(m / 60); return `${hh}:${String(m % 60).padStart(2, "0")} a.m.`; };
  function updateTime() {
    if (!timeApi) return;
    const t = +$("time").value;
    timeApi.setTime(t);
    $("timeVal").textContent = clock(t);
    $("time").setAttribute("aria-valuetext", clock(t));
    $("timeMsg").textContent = t < 0 ? "Before H-Hour: warships and planes pound the beach while the first LVTs head for shore. The defenders stay underground."
      : t < 10 ? "H-Hour: the first waves land. The naval barrage moves inland ahead of them. There is very little return fire."
      : t < 30 ? "New waves land every few minutes, but men sink in the ash and vehicles cannot climb the terraces. The beach starts to fill up."
      : t < 60 ? "Traffic jam: thousands of men and tons of equipment are packed along the water's edge. Some Marines think the bombardment worked. Kuribayashi is waiting."
      : "The trap closes: hidden artillery, mortars and rockets hit the crowded beach from both ends. The only way to survive is to get off the beach and attack inland.";
  }
  function markSide(id) {
    sideSvg.querySelectorAll(".o-item.sel").forEach((e) => e.classList.remove("sel"));
    if (id) sideSvg.querySelectorAll(`.o-item[data-id="${id}"]`).forEach((e) => e.classList.add("sel"));
  }
  function sidePick(id) {
    state.sideSel = id;
    markSide(id);
    sidePanel.replaceChildren();
    h("button", { type: "button", class: "btn ghost back", text: "← Side view overview" }, sidePanel).addEventListener("click", () => { state.sideSel = null; markSide(null); sideOverview(); });
    renderInfo(sidePanel, SEC.DEF[id]);
    const order = SEC.ORDER[state.view], i = order.indexOf(id);
    const nav = h("div", { class: "actions" }, sidePanel);
    if (i > 0) h("button", { type: "button", class: "btn", text: "← " + SEC.DEF[order[i - 1]].name.replace(/ \(.*\)$/, "") }, nav).addEventListener("click", () => sidePick(order[i - 1]));
    if (i < order.length - 1) h("button", { type: "button", class: "btn", text: SEC.DEF[order[i + 1]].name.replace(/ \(.*\)$/, "") + " →" }, nav).addEventListener("click", () => sidePick(order[i + 1]));
    const onMap = D.FEATURES.find((f) => f.view && f.view[1] === id);
    if (onMap) h("button", { type: "button", class: "btn ghost", text: "Show on the map" }, sidePanel).addEventListener("click", () => { setTab("defenses", { keepView: true }); select(onMap.id); zoomToFeature(onMap, 0); });
    sidePanel.scrollTop = 0;
    if (narrow()) sidePanel.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  }
  function sideOverview() {
    sidePanel.replaceChildren();
    const beach = state.view === "beach";
    h("h2", { text: beach ? "The landing beach" : "Inside a fortified hill" }, sidePanel);
    h("p", { class: "lead", text: beach
      ? "There was no reef and no line of obstacles in the water. The dangers were the surf, the ash, the terraces, buried mines, and guns that stayed silent until the beach was full."
      : "Most of the battle was fought against positions like this one. Marines on the surface often never saw the enemy, who was in the rock beneath them." }, sidePanel);
    const sec = h("section", { class: "brief" }, sidePanel);
    h("h3", { text: beach ? "From the water to the island" : "Parts of the position" }, sec);
    const ol = h("ol", { class: "pick" }, sec);
    for (const id of SEC.ORDER[state.view]) { const li = h("li", {}, ol); h("button", { type: "button", class: "linkbtn", text: SEC.DEF[id].name }, li).addEventListener("click", () => sidePick(id)); }
    h("button", { type: "button", class: "btn primary", text: "Start the tour →" }, sidePanel).addEventListener("click", () => sidePick(SEC.ORDER[state.view][0]));
  }
  document.querySelectorAll("#sideModes button").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.view; state.sideSel = null; drawSide(); }));
  $("time").addEventListener("input", updateTime);
  for (const [id, t] of [["timeLand", 0], ["timeTrap", 60]]) $(id).addEventListener("click", () => { $("time").value = t; updateTime(); });

  // =====================================================================
  //  PAGES: context, strength, outcome, quiz
  // =====================================================================
  function section(parent, title, paras) {
    const sec = h("section", { class: "card" }, parent);
    h("h2", { text: title }, sec);
    for (const p of paras) h("p", { text: p }, sec);
    return sec;
  }
  function buildContext() {
    const rootEl = $("contextView"), C = D.CONTEXT;
    const page = h("div", { class: "page" }, rootEl);
    h("h1", { text: "Context: the road to Iwo Jima" }, page);
    h("p", { class: "lead", text: C.intro }, page);
    const grid = h("div", { class: "two" }, page);
    const left = h("div", {}, grid), right = h("div", {}, grid);
    for (const [t, ps] of C.sections) section(left, t, ps);
    // locator diagram
    const card = h("section", { class: "card" }, right);
    h("h2", { text: "Where is Iwo Jima?" }, card);
    h("p", { class: "small muted", text: "A diagram of the Pacific (dots only, positions to scale; coastlines not shown). The line shows the Central Pacific drive toward Japan." }, card);
    const W = 520, H = 330, lon0 = 112, lon1 = 208, lat0 = -14, lat1 = 44;
    const P = (lon, lat) => { const L = lon < 0 ? lon + 360 : lon; return [(L - lon0) / (lon1 - lon0) * W, (lat1 - lat) / (lat1 - lat0) * H]; };
    const loc = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "locator", role: "img", "aria-label": "Diagram of the Pacific showing Iwo Jima about halfway between the Mariana Islands and Tokyo, and the island-hopping route from Pearl Harbor through Tarawa, the Marshalls and the Marianas to Iwo Jima." }, card);
    s("rect", { width: W, height: H, class: "loc-sea" }, loc);
    const [, eqY] = P(180, 0);
    s("path", { d: `M0 ${eqY} H${W}`, class: "loc-eq" }, loc);
    s("text", { x: W - 6, y: eqY - 4, "text-anchor": "end", class: "loc-small", text: "Equator" }, loc);
    const [dlx] = P(180, 0);
    s("path", { d: `M${dlx} 0 V${H}`, class: "loc-eq" }, loc);
    s("text", { x: dlx + 4, y: H - 6, class: "loc-small", text: "180°" }, loc);
    const dp = C.drive.map(([lo, la]) => P(lo, la));
    s("path", { d: line(dp), class: "loc-drive", "marker-end": "url(#arrow-us)" }, loc);
    const ldefs = s("defs", {}, loc);
    const m = s("marker", { id: "loc-arrow", viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, ldefs);
    s("path", { d: "M0 0 L10 5 L0 10 Z", style: "fill:var(--s-us)" }, m);
    loc.querySelector(".loc-drive").setAttribute("marker-end", "url(#loc-arrow)");
    for (const [name, lon, lat, side, dx, dy] of C.places) {
      const [x, y] = P(lon, lat);
      s("circle", { cx: x, cy: y, r: side === "target" ? 7 : 4, class: "loc-dot " + side }, loc);
      s("text", { x: x + dx, y: y + dy, "text-anchor": dx < 0 ? "end" : "start", class: "loc-l" + (side === "target" ? " target" : ""), text: name }, loc);
    }
    const lg = h("p", { class: "legend-row small" }, card);
    for (const [cls, t] of [["us", "In Allied hands or being retaken, Feb. 1945"], ["jp", "Held by Japan"], ["target", "Iwo Jima"]]) { const sp = h("span", {}, lg); h("i", { class: "dot " + cls }, sp); sp.append(t); }
    // the bomber route
    const card2 = h("section", { class: "card" }, right);
    h("h2", { text: "The bomber route" }, card2);
    const rt = s("svg", { viewBox: "0 0 520 170", class: "locator", role: "img", "aria-label": "Diagram: Saipan in the Marianas to Iwo Jima is about 700 miles, and Iwo Jima to Tokyo is about 650 miles." }, card2);
    s("rect", { width: 520, height: 170, class: "loc-sea" }, rt);
    s("path", { d: "M60 110 Q260 20 460 110", class: "loc-drive" }, rt);
    s("text", { x: 260, y: 42, "text-anchor": "middle", class: "loc-small drive", text: "B-29 flight: about 1,500 miles each way" }, rt);
    for (const [x, name, cls] of [[60, "Marianas", "us"], [268, "Iwo Jima", "target"], [460, "Tokyo", "jp"]]) { s("circle", { cx: x, cy: 110, r: 7, class: "loc-dot " + cls }, rt); s("text", { x, y: 136, "text-anchor": "middle", class: "loc-l" + (cls === "target" ? " target" : ""), text: name }, rt); }
    s("path", { d: "M72 110 H256 M280 110 H448", class: "loc-eq" }, rt);
    s("text", { x: 164, y: 103, "text-anchor": "middle", class: "loc-small", text: "about 700 miles" }, rt);
    s("text", { x: 364, y: 103, "text-anchor": "middle", class: "loc-small", text: "about 650 miles" }, rt);
    h("p", { class: "small muted", text: "Before the battle, Japanese radar and fighters on Iwo Jima threatened the bombers. Afterward, damaged planes could land there." }, card2);
    // people
    const card3 = h("section", { class: "card" }, right);
    h("h2", { text: "Key people" }, card3);
    const ul = h("ul", { class: "people" }, card3);
    for (const [n, side, t] of C.people) { const li = h("li", {}, ul); h("span", { class: "badge", style: `background:var(--s-${side})`, text: side === "us" ? "U.S." : "Japan" }, li); h("strong", { text: " " + n + ": " }, li); li.append(t); }
    // glossary
    const gl = h("section", { class: "card", id: "glossary" }, page);
    h("h2", { text: "Glossary" }, gl);
    const dl = h("dl", { class: "gloss" }, gl);
    for (const [t, d] of C.glossary) { h("dt", { text: t }, dl); h("dd", { text: d }, dl); }
  }
  function bars(parent, rows, max, fmt) {
    const box = h("div", { class: "bars" }, parent);
    for (const [label, val, side, note] of rows) {
      const r = h("div", { class: "bar-row" }, box);
      h("span", { class: "bar-l", text: label }, r);
      const track = h("span", { class: "bar-track" }, r);
      h("span", { class: "bar-fill", style: `width:${(val / max * 100).toFixed(1)}%;background:var(--s-${side})` }, track);
      h("span", { class: "bar-v", text: fmt(val) + (note ? " " + note : "") }, r);
    }
    return box;
  }
  function buildStrength() {
    const rootEl = $("strengthView"), S = D.STRENGTH;
    const page = h("div", { class: "page" }, rootEl);
    h("h1", { text: "Comparing the two sides" }, page);
    h("p", { class: "lead", text: "The Americans had far more troops, ships, planes and supplies. The Japanese had the high ground, eight months to dig in, and a clever plan. Numbers are approximate; sources differ." }, page);
    const c1 = h("section", { class: "card" }, page);
    h("h2", { text: "Troops" }, c1);
    bars(c1, [["U.S. Marines in V Amphibious Corps", 70000, "us"], ["Marines ashore by the first evening", 30000, "us"], ["Japanese garrison", 21000, "jp"], ["Defenders U.S. planners expected", 13000, "jp"]], 70000, (v) => "about " + v.toLocaleString());
    h("p", { class: "small", text: "A common military rule of thumb says an attacker needs about three times as many troops as a dug-in defender. The Americans had a little more than that, but only on paper: they could not all fit on the small island at once, and there were about 8,000 more defenders than expected." }, c1);
    const c1b = h("section", { class: "card" }, page);
    h("h2", { text: "Heavy weapons on the island" }, c1b);
    bars(c1b, [["Japanese field guns (75 mm and up)", 46, "jp"], ["Japanese medium and heavy mortars", 77, "jp"], ["Japanese naval guns (80 mm and up)", 33, "jp"], ["Japanese anti-tank guns", 69, "jp"], ["Japanese tanks", 24, "jp"], ["U.S. Sherman tanks", 150, "us"]], 150, (v) => (v === 150 || v === 24 ? "about " : "") + v);
    h("p", { class: "small", text: "Japanese numbers are from the Marine Corps history of the battle (Bartley, 1954). The mortar figure includes 12 giant 320 mm spigot mortars." }, c1b);
    const c2 = h("section", { class: "card" }, page);
    h("h2", { text: "Side by side" }, c2);
    const wrapT = h("div", { class: "table-wrap" }, c2);
    const tbl = h("table", { class: "cmp" }, wrapT);
    const tr0 = h("tr", {}, h("thead", {}, tbl));
    for (const t of ["", "United States", "Japan"]) h("th", { scope: "col", text: t }, tr0);
    const tb = h("tbody", {}, tbl);
    for (const [label, us, jp, note] of S.rows) {
      const tr = h("tr", {}, tb);
      h("th", { scope: "row", text: label }, tr);
      h("td", { text: us }, tr);
      const td = h("td", { text: jp }, tr);
      if (note) h("div", { class: "note", text: note }, td);
    }
    const g2 = h("div", { class: "two" }, page);
    for (const [side, title] of [["us", "U.S. advantages"], ["jp", "Japanese advantages"]]) {
      const c = h("section", { class: "card adv " + side }, g2);
      h("h2", { text: title }, c);
      const ul = h("ul", {}, c);
      for (const t of S.adv[side]) h("li", { text: t }, ul);
    }
    const c3 = h("section", { class: "card" }, page);
    h("h2", { text: "Think about it" }, c3);
    h("p", { text: "With more than three times as many troops and complete control of the sea and air, why did the Americans need 36 days and suffer so many casualties? Use the Side View and the Battle tab to find at least three reasons." }, c3);
  }
  function buildOutcome() {
    const rootEl = $("outcomeView"), O = D.OUTCOME;
    const page = h("div", { class: "page" }, rootEl);
    h("h1", { text: "Outcome of the battle" }, page);
    h("p", { class: "lead", text: "Iwo Jima was a U.S. victory, but one of the costliest of the war. People have argued ever since about whether it was worth the price." }, page);
    const st = h("div", { class: "stats" }, page);
    for (const [n, t] of O.stats) { const c = h("div", { class: "stat" }, st); h("span", { class: "stat-n", text: n }, c); h("span", { class: "stat-t", text: t }, c); }
    const c1 = h("section", { class: "card" }, page);
    h("h2", { text: "The human cost" }, c1);
    bars(c1, [["Americans killed", 6821, "us"], ["Americans wounded", 19217, "us"], ["Japanese killed or missing", 18000, "jp"], ["Japanese captured (by June 1945)", 1083, "jp"]], 19217, (v) => (v === 18000 ? "about " : "") + v.toLocaleString());
    h("p", { class: "small", text: "The word \"casualties\" means killed and wounded together. The U.S. had more total casualties (over 26,000), but far more Japanese died. American wounded could be taken to hospital ships or flown out. Most Japanese wounded could not be saved. Estimates of the Japanese dead range from about 17,800 to 18,400 in the main battle, and more died in the caves afterward. More than 2,600 Americans also suffered from combat fatigue." }, c1);
    const g = h("div", { class: "two" }, page);
    const c2 = h("section", { class: "card" }, g);
    h("h2", { text: "Medals of Honor: five of the 27" }, c2);
    const ul = h("ul", { class: "people" }, c2);
    for (const [n, t] of O.medals) { const li = h("li", {}, ul); h("strong", { text: n + " " }, li); li.append(t); }
    h("p", { class: "small muted", text: O.medalsNote }, c2);
    const c3 = h("section", { class: "card" }, g);
    h("h2", { text: "The flag photograph" }, c3);
    for (const t of O.flag) h("p", { text: t }, c3);
    h("h2", { text: "Reaction at home" }, c3);
    h("p", { text: O.home }, c3);
    const c4 = h("section", { class: "card" }, page);
    h("h2", { text: "Tactics and how they worked" }, c4);
    const wrapT = h("div", { class: "table-wrap" }, c4);
    const tbl = h("table", { class: "cmp lessons" }, wrapT);
    const tr0 = h("tr", {}, h("thead", {}, tbl));
    for (const t of ["Tactic", "The idea", "What happened", "Response or lesson"]) h("th", { scope: "col", text: t }, tr0);
    const tb = h("tbody", {}, tbl);
    for (const [topic, idea, res, resp] of O.tactics) { const tr = h("tr", {}, tb); h("th", { scope: "row", text: topic }, tr); h("td", { text: idea }, tr); h("td", { text: res }, tr); h("td", { text: resp }, tr); }
    h("div", {}, page).append(h("h2", { class: "gap", text: "Was it worth it? Historians disagree" }));
    const gw = h("div", { class: "two" }, page);
    for (const [k, t] of [["yes", "Arguments that it was"], ["no", "Arguments that it was not"]]) {
      const c = h("section", { class: "card" }, gw);
      h("h2", { text: t }, c);
      const u = h("ul", { class: "args" }, c);
      for (const x of O.worth[k]) h("li", { text: x }, u);
    }
    const c5 = h("section", { class: "card" }, page);
    h("h2", { text: "In their own words" }, c5);
    for (const [who, q] of O.quotes) { const bq = h("blockquote", {}, c5); h("p", { text: "“" + q + "”" }, bq); h("cite", { text: "— " + who }, bq); }
    const c6 = h("section", { class: "card" }, page);
    h("h2", { text: "Discussion questions" }, c6);
    const ol = h("ol", {}, c6);
    for (const q of O.questions) h("li", { text: q }, ol);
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
  const TITLES = { overview: "Iwo Jima, February 1945", defenses: "The Japanese defenses", plan: "The U.S. plan" };
  const views = { map: $("mapView"), side: $("sideView"), context: $("contextView"), strength: $("strengthView"), outcome: $("outcomeView"), quiz: $("quizView"), sources: $("sourcesView") };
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
      fit();
      state.layers = new Set(D.PRESETS[tab]);
      stepper.hidden = tab !== "battle";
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
  buildQuiz();
  fit();
  setView(420, 560, state.sFit);
  const start = (location.hash || "").slice(1);
  setTab(MAP_TABS.has(start) || views[start] ? start : "overview", { keepView: true });
  homeView(0);
})();
