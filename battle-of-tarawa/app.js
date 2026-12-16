// The Battle of Tarawa: interactive map. No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.TARAWA_MAP, D = window.TARAWA, SEC = window.TARAWA_SECTION, NS = "http://www.w3.org/2000/svg";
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
    step: 0, playTimer: null, view: "north", sideSel: null, tide: 3 };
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

  // ---- base map: reef, island, airfield, pier
  const reefP = s("path", { d: smooth(M.reef, true), class: "reef feat layer-always", tabindex: 0, role: "button", "aria-label": "The coral reef" }, gBase);
  hookClick(reefP, byId.reef); addFE("reef", reefP);
  s("path", { d: islandD, class: "island" }, gBase);
  const af = featGroup(byId.airfield, gBase, "airfield");
  s("path", { d: band(M.runway.a, M.runway.b, M.runway.w), class: "runway" }, af);
  s("path", { d: line(M.taxiway) + "Z", class: "taxiway" }, af);
  s("path", { d: band(M.fighterStrip.a, M.fighterStrip.b, M.fighterStrip.w), class: "runway thin" }, af);
  const pg = featGroup(byId.pier, gBase, "pier");
  s("path", { d: line(M.pier), class: "pier-line" }, pg);
  s("path", { d: line(M.pier), class: "hitline" }, pg);
  s("path", { d: line(M.bpWharf), class: "pier-line thin" }, gBase);

  // water and place labels
  addLabel("TARAWA LAGOON", 900, -170, "sea big", 0);
  addLabel("(inside the atoll)", 900, -150, "sea", 1.4);
  addLabel("PACIFIC OCEAN", 700, 800, "sea big", 0);
  addLabel("edge of the reef", 1180, 230, "sea", 1.6);
  addLabel("BETIO", 1020, 420, "island-l", 0, null);
  addLabel("Burns-Philp wharf", 772, 150, "small", 2.2, "places");

  // ---- features
  for (const f of D.FEATURES) {
    if (f.kind === "beach") {
      const d = smooth(M.beaches[f.id], false);
      const g = featGroup(f, gLine, "beach");
      s("path", { d, class: "beach-halo" }, g);
      s("path", { d, class: "beach-line " + (f.id.startsWith("black") ? "unused" : f.id.startsWith("green") ? "green" : "red") }, g);
      s("path", { d, class: "hitline" }, g);
      const lg = featGroup(f, gMark, "beach-label");
      s("text", { class: "lbl beach-l " + (f.id.startsWith("black") ? "unused" : f.id.startsWith("green") ? "green" : "red"), "text-anchor": "middle", text: f.name.replace(" Beach", "").replace("Beach ", "").toUpperCase() }, lg);
      scaled.push({ g: lg, x: f.label[0], y: f.label[1], minZ: 0, layer: f.layer });
    } else if (f.kind === "seawall") {
      const g = featGroup(f, gLine, "seawall");
      s("path", { d: smooth(M.seawall, false), class: "seawall-line" }, g);
      s("path", { d: smooth(M.seawall, false), class: "hitline" }, g);
    } else if (f.kind === "trench") {
      const g = featGroup(f, gLine, "trench");
      for (const ln of f.lines) { s("path", { d: smooth(ln, false), class: "trench-line" }, g); s("path", { d: smooth(ln, false), class: "hitline" }, g); }
    } else if (f.kind === "wire" && f.id === "wirenorth") {
      const g = featGroup(f, gLine, "wire");
      for (const ln of M.wireNorth) { s("path", { d: smooth(ln, false), class: "wire-line" }, g); s("path", { d: smooth(ln, false), class: "hitline" }, g); }
    } else if (f.kind === "wire") {
      const g = featGroup(f, gLine, "wire");
      for (const ln of M.wireOcean) { s("path", { d: smooth(ln, false), class: "wire-line" }, g); s("path", { d: smooth(ln, false), class: "hitline" }, g); }
      for (const [x, y] of M.tetraOcean) {
        const t = s("g", { class: "feat layer-obstacles", tabindex: -1 }, gMark);
        s("path", { d: "M-5 4 L0 -5 L5 4 Z", class: "m-tetra" }, t);
        hookClick(t, f); addFE(f.id, t);
        scaled.push({ g: t, x, y, minZ: 1.3, layer: f.layer });
      }
    } else if (f.kind === "pocket") {
      const g = featGroup(f, gArea, "pocket");
      s("path", { d: smooth(f.poly, true), class: "pocket-area" }, g);
      const lg = featGroup(f, gMark);
      s("text", { class: "lbl pocket-l", "text-anchor": "middle", text: "THE POCKET" }, lg);
      scaled.push({ g: lg, x: 400, y: 252, minZ: 1.5, layer: f.layer });
    } else if (f.kind === "route") {
      const g = featGroup(f, gLine, "route");
      s("path", { d: line(f.line), class: "route-line", style: `stroke:${sideVar(f)}`, "marker-end": "url(#arrow-us)" }, g);
      s("path", { d: line(f.line), class: "hitline" }, g);
      s("path", { d: "M80 -300 L1100 -300", class: "lod-line" }, g);
      const lg = featGroup(f, gMark);
      s("text", { class: "lbl lod-l", "text-anchor": "middle", text: "← to the line of departure (about 6,000 yards out)" }, lg);
      scaled.push({ g: lg, x: f.label[0] + 220, y: f.label[1], minZ: 0, layer: f.layer });
    } else if (f.kind === "unit") {
      if (f.to) s("path", { d: line(f.to), class: "plan-arrow feat layer-" + f.layer, "marker-end": "url(#arrow-us)" }, gLine);
      const g = featGroup(f, gMark, "marker k-unit");
      s("circle", { r: 18, class: "hit" }, g);
      s("rect", { x: -15, y: -10, width: 30, height: 20, class: "u-box" }, g);
      s("path", { d: "M-15 -10 L15 10 M15 -10 L-15 10", class: "u-sym" }, g);
      s("text", { y: -14, class: "u-size", "text-anchor": "middle", text: /Marines$|artillery|tanks/i.test(f.name) && !/Battalion/.test(f.name) ? "III" : "II" }, g);
      const lab = s("text", { y: 25, class: "lbl mk-l unit-l", "text-anchor": "middle", text: f.short }, g);
      scaled.push({ g, x: f.x, y: f.y, minZ: 0, layer: f.layer, label: lab, labelZ: 0 });
    } else if (f.pts) {
      f.pts.forEach(([x, y], i) => {
        const g = s("g", { class: "feat marker k-" + f.kind + " layer-" + f.layer, tabindex: i ? -1 : 0, role: "button", "aria-label": f.name }, gMark);
        hookClick(g, f); addFE(f.id, g);
        s("circle", { r: 11, class: "hit" }, g);
        icon(f.kind, g, f);
        scaled.push({ g, x, y, minZ: 0, layer: f.layer, mg: f.kind === "mg" });
      });
    } else if (f.x !== undefined) {
      const g = featGroup(f, gMark, "marker k-" + f.kind);
      s("circle", { r: 15, class: "hit" }, g);
      icon(f.kind, g, f);
      const lab = s("text", { class: "lbl mk-l", x: f.kind === "place" ? 0 : 14, y: f.kind === "place" ? 4 : 4, "text-anchor": f.kind === "place" ? "middle" : "start", text: f.short || f.name }, g);
      scaled.push({ g, x: f.x, y: f.y, minZ: 0, layer: f.layer, label: lab, labelZ: f.kind === "bunker" ? 2.2 : 0 });
    }
  }
  function icon(kind, g, f) {
    const c = sideVar(f);
    switch (kind) {
      case "gun8": s("circle", { r: 8, class: "m-fill", style: `fill:${c}` }, g); s("path", { d: "M-2 2 L11 -9", class: "m-gun" }, g); break;
      case "mg": s("path", { d: "M-6 4 L0 -6 L6 4 Z", class: "m-fill", style: `fill:${c}` }, g); break;
      case "antiboat": s("rect", { x: -5, y: -5, width: 10, height: 10, class: "m-fill", style: `fill:${c}` }, g); s("path", { d: "M0 0 L-11 -6", class: "m-gun" }, g); break;
      case "tank": s("rect", { x: -8, y: -5, width: 16, height: 10, rx: 5, class: "m-ring", style: `stroke:${c}` }, g); break;
      case "bunker": s("rect", { x: -8, y: -8, width: 16, height: 16, class: "m-fill", style: `fill:${c}` }, g); s("rect", { x: -3, y: -3, width: 6, height: 6, class: "m-dot" }, g); break;
      case "mines": s("circle", { r: 4.5, class: "m-ring", style: `stroke:${c}` }, g); s("path", { d: "M0 -8 V-4 M0 4 V8 M-8 0 H-4 M4 0 H8", class: "m-line", style: `stroke:${c}` }, g); break;
      case "ship": s("path", { d: "M-14 0 L14 0 L10 6 L-10 6 Z M-4 0 V-6 H4 V0", class: "m-fill", style: `fill:${c}` }, g); break;
      case "wreck": s("path", { d: "M-10 2 L8 -2 L10 3 L-8 7 Z", class: "m-fill", style: `fill:${c}` }, g); s("path", { d: "M-2 0 L-4 -9", class: "m-line", style: `stroke:${c}` }, g); break;
      case "airfield": s("circle", { r: 9, class: "m-bg" }, g); s("path", { d: "M0 -7 V7 M-7 -1 H7 M-3 6 H3", class: "m-line", style: `stroke:${c}` }, g); break;
      case "pier": s("circle", { r: 6, class: "m-bg" }, g); break;
      case "place": break;
      default: s("circle", { r: 7, class: "m-fill", style: `fill:${c}` }, g);
    }
  }

  // ---- compass + scale (screen overlay, outside the map transform)
  $("compass").style.transform = `rotate(${M.north}deg)`;

  // ---------- view transform ----------
  function size() { const r = svg.getBoundingClientRect(); return [r.width || 800, r.height || 600]; }
  function apply() {
    world.setAttribute("transform", `translate(${state.tx.toFixed(2)} ${state.ty.toFixed(2)}) scale(${state.s.toFixed(5)}) translate(${-M.x0} ${-M.y0})`);
    const z = state.s / state.sFit, inv = 1 / state.s;
    for (const m of scaled) {
      const minZ = m.mg ? (state.tab === "defenses" ? 0 : 2) : m.minZ;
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
    island: [20, 100, 1470, 770],
    plan: [-140, -330, 1120, 700],
    whole: [M.x0, M.y0, M.x0 + M.width, M.y0 + M.height],
  };
  const homeView = (ms) => fitBox(...(state.tab === "plan" ? VIEWS.plan : narrow() ? [30, 60, 980, 480] : VIEWS.island), ms);
  $("zoomIn").addEventListener("click", () => zoomBy(1.5));
  $("zoomOut").addEventListener("click", () => zoomBy(1 / 1.5));
  $("zoomHome").addEventListener("click", () => homeView(500));
  $("zoomBeaches").addEventListener("click", () => fitBox(150, 60, 940, 330, 600));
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
      ["k-red", "Red beaches: the planned landing beaches (lagoon side)"], ["k-green", "Green Beach: back-up beach, used from Day 2"], ["k-black", "Black beaches: not used for landings"],
      ["k-unit", "U.S. unit (II = battalion, III = regiment)"], ["k-gun", "Japanese big gun"], ["k-mg", "Machine-gun pillbox (zoom in to see all)"], ["k-ab", "Anti-boat / field gun"],
      ["k-bunker", "Concrete bunker"], ["k-tank", "Dug-in tank"], ["k-wall", "Coconut-log seawall"], ["k-wire", "Wire & obstacles"], ["k-reef", "Coral reef"],
    ];
    if (state.tab === "battle") keyItems.unshift(["k-held", "Held by U.S. Marines"], ["k-jp", "Still held by the Japanese"]);
    for (const [k, t] of keyItems) { const li = h("li", {}, leg); h("i", { class: "sw " + k, "aria-hidden": "true" }, li); li.append(t); }
    h("p", { class: "small muted", text: "Positions are approximate, traced from a 1943 Marine Corps intelligence map. As on that map, north points slightly to the upper left." }, box);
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
      h("button", { type: "button", class: "btn primary", text: "Start the battle, day by day →" }, acts).addEventListener("click", () => setTab("battle"));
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
  function featureCenter(f) {
    if (f.kind === "beach") { const p = M.beaches[f.id]; return p[Math.floor(p.length / 2)]; }
    if (f.kind === "seawall") return [560, 200];
    if (f.kind === "trench") return [560, 280];
    if (f.id === "wirenorth") return [580, 170];
    if (f.id === "oceanobs") return [400, 470];
    if (f.kind === "reef") return [600, 80];
    if (f.poly) return [400, 250];
    if (f.line) return [300, -200];
    if (f.pts) { const xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; }
    return [f.x, f.y];
  }
  function zoomToFeature(f, ms) {
    const [x, y] = featureCenter(f);
    const z = f.pts || f.kind === "seawall" || f.kind === "trench" || f.kind === "wire" || f.kind === "route" || f.kind === "reef" ? 1.4 : f.kind === "beach" ? 2.2 : 3;
    flyTo(x, y, state.sFit * z, ms === undefined ? 600 : ms);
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
    gBattle.replaceChildren();
    const st = D.STEPS[state.step];
    const held = s("g", { "clip-path": "url(#islandClip)" }, gBattle);
    s("path", { d: islandD, class: "jp-held" }, held);
    for (const p of st.held) s("path", { d: smooth(p, true), class: "us-held" }, held);
    for (const [pts, side, dashed] of st.arrows) {
      s("path", { d: smooth(pts, false), class: "battle-arrow halo" }, gBattle);
      s("path", { d: smooth(pts, false), class: "battle-arrow" + (dashed ? " dashed" : ""), style: `stroke:var(--s-${side})`, "marker-end": `url(#arrow-${side})` }, gBattle);
    }
    // numbered event markers (kept at constant size)
    for (let k = scaled.length - 1; k >= 0; k--) if (scaled[k].battle) scaled.splice(k, 1);
    st.marks.forEach(([x, y, label], k) => {
      const g = s("g", { class: "bmark", tabindex: 0, role: "button", "aria-label": `${k + 1}: ${label}` }, gBattle);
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
    $("mapTitle").textContent = `${st.day === "Before" || st.day === "After" ? st.title : st.day + ": " + st.title}`;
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
  let tideApi = null;
  function openSide(view, id) { state.view = view; state.sideSel = id || null; setTab("side"); }
  function drawSide() {
    document.querySelectorAll("#sideModes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.view)));
    $("tideBox").hidden = state.view !== "north";
    $("sideHelp").textContent = state.view === "north"
      ? "The lagoon (north) shore, where the Marines landed. Click any part of the drawing to learn about it. Move the tide slider to see the problem the reef caused."
      : "The ocean (south and west) shore, where the Japanese expected the attack and built their heaviest obstacles. Click any part to learn about it.";
    sideSvg.setAttribute("aria-label", state.view === "north" ? "Side view of the lagoon shore defenses" : "Side view of the ocean shore defenses");
    if (state.view === "north") { tideApi = SEC.drawNorth(sideSvg, sidePick); updateTide(); }
    else { tideApi = null; SEC.drawSouth(sideSvg, sidePick); }
    if (state.sideSel && SEC.ORDER[state.view].includes(state.sideSel)) sidePick(state.sideSel); else sideOverview();
  }
  function updateTide() {
    if (!tideApi) return;
    const ft = +$("tide").value;
    state.tide = ft;
    const floats = tideApi.setTide(ft);
    $("tideVal").textContent = ft === 0 ? "reef dry" : `${ft} ft`;
    let msg = floats
      ? "Deep enough: Higgins boats (which need about 4 feet when loaded) can float over the reef and land troops near the beach. This is what the planners hoped for."
      : "Too shallow: Higgins boats ground at the edge of the reef. Only the LVT amphibian tractors can cross. Everyone else must wade hundreds of yards under fire.";
    if (ft === 3) msg = "About 3 feet: roughly what happened on November 20 (a neap tide). " + msg;
    if (ft === 5) msg = "About 5 feet: what most planners expected at H-Hour. " + msg;
    $("tideMsg").textContent = msg;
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
    const north = state.view === "north";
    h("h2", { text: north ? "The lagoon shore" : "The ocean shore" }, sidePanel);
    h("p", { class: "lead", text: north
      ? "To reach the island, Marines had to cross deep water, then a wide coral reef, then a beach blocked by a log seawall, all covered by interlocking fire from pillboxes and guns."
      : "The Japanese expected the landing on this side, so they built their strongest belts of obstacles, wire and mines here, backed by the big coast-defense guns." }, sidePanel);
    const sec = h("section", { class: "brief" }, sidePanel);
    h("h3", { text: "From the water to the island" }, sec);
    const ol = h("ol", { class: "pick" }, sec);
    for (const id of SEC.ORDER[state.view]) { const li = h("li", {}, ol); h("button", { type: "button", class: "linkbtn", text: SEC.DEF[id].name }, li).addEventListener("click", () => sidePick(id)); }
    h("button", { type: "button", class: "btn primary", text: "Start the tour →" }, sidePanel).addEventListener("click", () => sidePick(SEC.ORDER[state.view][0]));
  }
  document.querySelectorAll("#sideModes button").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.view; state.sideSel = null; drawSide(); }));
  $("tide").addEventListener("input", updateTide);
  $("tideReal").addEventListener("click", () => { $("tide").value = 3; updateTide(); });
  $("tidePlan").addEventListener("click", () => { $("tide").value = 5; updateTide(); });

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
    h("h1", { text: "Context: the road to Tarawa" }, page);
    h("p", { class: "lead", text: C.intro }, page);
    const grid = h("div", { class: "two" }, page);
    const left = h("div", {}, grid), right = h("div", {}, grid);
    for (const [t, ps] of C.sections) section(left, t, ps);
    // locator diagram
    const card = h("section", { class: "card" }, right);
    h("h2", { text: "Where is Tarawa?" }, card);
    h("p", { class: "small muted", text: "A diagram of the Pacific (dots only, positions to scale; coastlines not shown). The line shows the Central Pacific drive toward Japan." }, card);
    const W = 520, H = 400, lon0 = 115, lon1 = 215, lat0 = -45, lat1 = 40;
    const P = (lon, lat) => { const L = lon < 0 ? lon + 360 : lon; return [(L - lon0) / (lon1 - lon0) * W, (lat1 - lat) / (lat1 - lat0) * H]; };
    const loc = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "locator", role: "img", "aria-label": "Diagram of the Pacific showing Tarawa between Hawaii and Australia, and the island-hopping route from Pearl Harbor through Tarawa, the Marshalls, the Marianas, Iwo Jima and Okinawa." }, card);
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
    for (const [cls, t] of [["us", "Held by the Allies, Nov. 1943"], ["jp", "Held by Japan, Nov. 1943"], ["target", "Tarawa"]]) { const sp = h("span", {}, lg); h("i", { class: "dot " + cls }, sp); sp.append(t); }
    // atoll sketch
    const card2 = h("section", { class: "card" }, right);
    h("h2", { text: "Tarawa Atoll" }, card2);
    const at = s("svg", { viewBox: "0 0 520 300", class: "locator", role: "img", "aria-label": "Sketch of Tarawa Atoll: a triangle of reef and small islands around a lagoon, with Betio at the southwest corner." }, card2);
    s("rect", { width: 520, height: 300, class: "loc-sea" }, at);
    s("path", { d: "M70 250 L450 230 L470 30 Q380 120 300 160 Q190 210 70 250 Z", class: "atoll-lagoon" }, at);
    s("path", { d: "M70 250 L450 230 L470 30", class: "atoll-reef" }, at);
    s("path", { d: "M70 250 Q190 210 300 160 Q380 120 470 30", class: "atoll-reef west" }, at);
    s("path", { d: "M62 250 L96 246", class: "atoll-isle betio" }, at);
    s("path", { d: "M120 246 L150 244 M260 238 L300 236 M330 236 L440 230 M452 210 L458 140 M462 110 L468 40", class: "atoll-isle" }, at);
    for (const [x, y, t, a] of [[66, 270, "Betio", "start"], [130, 270, "Bairiki", "start"], [250, 175, "lagoon", "middle"], [330, 270, "southern islets", "start"], [452, 120, "eastern islets", "end"], [80, 160, "lagoon entrance (gap in the reef)", "start"]]) s("text", { x, y, "text-anchor": a, class: "loc-l" + (t === "Betio" ? " target" : ""), text: t }, at);
    s("path", { d: "M180 170 L215 195", class: "loc-drive thin" }, at);
    h("p", { class: "small muted", text: "Sketch, not to scale. The atoll is about 22 miles long. Betio, the main Japanese base, sits at the southwest corner." }, card2);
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
    h("p", { class: "lead", text: "The Americans had overwhelming numbers and firepower. The Japanese had the geography and a year to dig in. Numbers are approximate; sources differ." }, page);
    const c1 = h("section", { class: "card" }, page);
    h("h2", { text: "Troops" }, c1);
    bars(c1, [["U.S. 2nd Marine Division", 18000, "us"], ["U.S. Marines who landed on Betio", 12000, "us"], ["Japanese garrison (all)", 4800, "jp"], ["Japanese combat troops", 2600, "jp"]], 18000, (v) => "about " + v.toLocaleString());
    h("p", { class: "small", text: "Military planners in 1943 believed an attacker needed at least three times as many troops as a dug-in defender. At Tarawa the Americans had about 4 to 1 overall, but on Day 1 only about 5,000 Marines were ashore, many of them wounded, cut off or without their weapons." }, c1);
    const c2 = h("section", { class: "card" }, page);
    h("h2", { text: "Side by side" }, c2);
    const wrapT = h("div", { class: "table-wrap" }, c2);
    const tbl = h("table", { class: "cmp" }, wrapT);
    const tr0 = h("tr", {}, h("thead", {}, tbl));
    for (const t of ["", "United States", "Japan"]) h("th", { scope: "col", text: t }, tr0);
    const tb = h("tbody", {}, tbl);
    for (const [label, us, jp, , , note] of S.rows) {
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
    h("p", { text: "With more than three times as many troops and complete control of the sea and air, why did the Americans suffer so many casualties? Use the Side View and the Battle tab to find at least three reasons." }, c3);
  }
  function buildOutcome() {
    const rootEl = $("outcomeView"), O = D.OUTCOME;
    const page = h("div", { class: "page" }, rootEl);
    h("h1", { text: "Outcome & lessons" }, page);
    h("p", { class: "lead", text: "Tarawa was a U.S. victory, but a costly one. Its real importance was what the U.S. learned from it." }, page);
    const st = h("div", { class: "stats" }, page);
    for (const [n, t] of O.stats) { const c = h("div", { class: "stat" }, st); h("span", { class: "stat-n", text: n }, c); h("span", { class: "stat-t", text: t }, c); }
    const c1 = h("section", { class: "card" }, page);
    h("h2", { text: "Casualties in 76 hours" }, c1);
    bars(c1, [["Americans killed", 1000, "us", ""], ["Americans wounded", 2100, "us", ""], ["Japanese & Koreans killed", 4690, "jp", ""], ["Japanese & Koreans captured", 146, "jp", ""]], 4800, (v) => (v === 146 ? "" : "about ") + v.toLocaleString());
    h("p", { class: "small", text: "About 6,400 people died on and around Betio, an island of 291 acres. Most of the Korean laborers who died had been brought to the island against their will. In addition, 644 sailors died when a Japanese submarine sank the escort carrier USS Liscome Bay off Makin on November 24." }, c1);
    const g = h("div", { class: "two" }, page);
    const c2 = h("section", { class: "card" }, g);
    h("h2", { text: "Medals of Honor" }, c2);
    const ul = h("ul", { class: "people" }, c2);
    for (const [n, t] of O.medals) { const li = h("li", {}, ul); h("strong", { text: n + ": " }, li); li.append(t); }
    const c3 = h("section", { class: "card" }, g);
    h("h2", { text: "Reaction at home" }, c3);
    h("p", { text: O.home }, c3);
    const c4 = h("section", { class: "card" }, page);
    h("h2", { text: "Lessons learned for island hopping" }, c4);
    const wrapT = h("div", { class: "table-wrap" }, c4);
    const tbl = h("table", { class: "cmp lessons" }, wrapT);
    const tr0 = h("tr", {}, h("thead", {}, tbl));
    for (const t of ["", "The problem at Tarawa", "What changed", "Used later"]) h("th", { scope: "col", text: t }, tr0);
    const tb = h("tbody", {}, tbl);
    for (const [topic, prob, fix, later] of O.lessons) { const tr = h("tr", {}, tb); h("th", { scope: "row", text: topic }, tr); h("td", { text: prob }, tr); h("td", { text: fix }, tr); h("td", { text: later || "—" }, tr); }
    h("p", { class: "kwaj", text: O.kwaj }, c4);
    const c5 = h("section", { class: "card" }, page);
    h("h2", { text: "Was it worth it? Primary sources" }, c5);
    for (const [who, q] of O.debate) { const bq = h("blockquote", {}, c5); h("p", { text: "“" + q + "”" }, bq); h("cite", { text: "— " + who }, bq); }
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
  const TITLES = { overview: "Betio Island, Tarawa Atoll", defenses: "The Japanese defenses", plan: "The U.S. plan" };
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
  setView(700, 300, state.sFit);
  const start = (location.hash || "").slice(1);
  setTab(MAP_TABS.has(start) || views[start] ? start : "overview", { keepView: true });
  homeView(0);
})();
