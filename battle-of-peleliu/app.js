// The Battle of Peleliu: interactive map (based on the Iwo Jima, Tarawa and Okinawa apps). No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.PELELIU_MAP, D = window.PELELIU, SEC = window.PELELIU_SECTION, NS = "http://www.w3.org/2000/svg";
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
  const press = (sel, b) => document.querySelectorAll(sel).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  document.querySelectorAll("#units button").forEach((b) => b.addEventListener("click", () => { state.metric = b.dataset.units === "m"; press("#units button", b); apply(); }));
  document.querySelectorAll("#detail button").forEach((b) => b.addEventListener("click", () => {
    state.brief = b.dataset.detail === "short";
    press("#detail button", b);
    if (MAP_TABS.has(state.tab)) { if (state.selected) select(state.selected); else showBriefing(); }
    else if (state.tab === "side") drawSide();
  }));
  $("speed").addEventListener("change", () => { if (state.playTimer) { togglePlay(); togglePlay(); } });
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
    step: 0, playTimer: null, view: "beach", sideSel: null, scene: 0, metric: false, brief: false };
  const byId = {};
  D.FEATURES.forEach((f) => { byId[f.id] = f; });

  // =====================================================================
  //  MAP
  // =====================================================================
  const svg = $("map");
  const defs = s("defs", {}, svg);
  const world = s("g", { class: "world" }, svg);
  const gBase = s("g", {}, world), gArea = s("g", {}, world), gLine = s("g", {}, world), gBattle = s("g", { class: "layer-battle" }, world), gMark = s("g", {}, world), gEvent = s("g", { class: "layer-battle" }, world);
  const Z1 = 0.72; // screen pixels per map unit that counts as zoom level 1
  const scaled = []; // groups that keep a constant screen size: {g, x, y, minZ, maxZ, layer, label, labelZ}
  const featureEls = {};
  const addFE = (id, e) => { (featureEls[id] = featureEls[id] || []).push(e); return e; };
  const sideVar = (f) => `var(--s-${f.side || "nt"})`;
  const landD = M.lands.map(poly).join("");

  // clip for the battle overlay
  const clip = s("clipPath", { id: "islandClip" }, defs);
  s("path", { d: landD }, clip);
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

  // ---- base map: reef, land, swamp, ridges, roads, runways
  s("path", { d: smooth(M.reef, true), class: "reefflat" }, gBase);
  s("path", { d: smooth(M.swamp, true), class: "swamp" }, gBase);
  s("path", { d: landD, class: "island" }, gBase);
  const terr = s("g", { class: "terrain", "clip-path": "url(#islandClip)", "aria-hidden": "true" }, gBase);
  for (const t of M.ridges) s("path", { d: smooth(t, true), class: "ridge-shade" }, terr);
  s("path", { d: M.hachures, class: "hachures" }, terr);
  const gRoad = s("g", { class: "layer-places", "aria-hidden": "true" }, gBase);
  for (const k in M.roads) { s("path", { d: smooth(M.roads[k], false), class: "road-edge" }, gRoad); s("path", { d: smooth(M.roads[k], false), class: "road" + (k === "causeway" ? " causeway" : "") }, gRoad); }
  const afG = featGroup(byId.af, gBase, "airfield");
  for (const [a, b, w] of M.runways.af) s("path", { d: band(a, b, w), class: "runway" }, afG);
  for (const [a, b, w] of M.runways.ngs) s("path", { d: band(a, b, w), class: "runway" }, gBase);

  // water and place labels
  addLabel("PHILIPPINE SEA", 60, 480, "sea big", 0);
  addLabel("PACIFIC OCEAN", 1130, 1480, "sea big", 0);
  addLabel("coral reef", 545, 640, "sea", 1);
  addLabel("coral reef", 1160, 1040, "sea", 1.6);
  addLabel("to Angaur, 6 miles ↙", 60, 1690, "sea", 0.8, "places");
  addLabel("to Koror & Babeldaob ↗", 1190, 100, "sea", 0.8, "places");
  addLabel("West Road", 492, 1000, "small", 2.2, "places");
  addLabel("East Road", 640, 1040, "small", 2.2, "places");
  addLabel("mangrove swamp", 606, 1300, "small", 1.4, "places");
  addLabel("Kongauru", 1170, 222, "small", 1.4, "places");
  addLabel("SE promontory", 520, 1622, "small", 1.8, "places");
  addLabel("SW promontory", 372, 1690, "small", 1.8, "places");

  // ---- features
  for (const f of D.FEATURES) {
    if (f.kind === "beach") {
      const pts = M.beaches[f.id], d = smooth(pts, false), g = featGroup(f, gLine, "beach");
      s("path", { d, class: "beach-halo" }, g);
      s("path", { d, class: "beach-line " + f.color }, g);
      s("path", { d, class: "hitline" }, g);
      const lg = featGroup(f, gMark, "beach-label"), mid = pts[3];
      lg.setAttribute("tabindex", -1);
      s("rect", { x: -74, y: -9, width: 64, height: 17, rx: 4, class: "beach-tag " + f.color }, lg);
      s("text", { class: "beach-t " + f.color, x: -42, y: 3.5, "text-anchor": "middle", text: f.name.replace(" Beach", "").toUpperCase() }, lg);
      scaled.push({ g: lg, x: mid[0], y: mid[1], minZ: 0.55, layer: f.layer });
    } else if (f.kind === "altbeach") {
      const d = smooth(M.beaches[f.id], false), g = featGroup(f, gLine, "beach");
      s("path", { d, class: "beach-halo alt" }, g);
      s("path", { d, class: "beach-line unused" }, g);
      s("path", { d, class: "hitline" }, g);
      const lg = featGroup(f, gMark, "beach-label");
      lg.setAttribute("tabindex", -1);
      s("text", { class: "lbl west-l", "text-anchor": "middle", text: f.short + " (rejected)" }, lg);
      scaled.push({ g: lg, x: f.labelAt[0], y: f.labelAt[1], minZ: 0, layer: f.layer });
    } else if (f.kind === "jparrow") {
      const g = featGroup(f, gLine, "route");
      for (const l of f.lines) {
        s("path", { d: smooth(l, false), class: "battle-arrow halo" }, g);
        s("path", { d: smooth(l, false), class: "battle-arrow dashed", style: "stroke:var(--s-jp)", "marker-end": "url(#arrow-jp)" }, g);
        s("path", { d: smooth(l, false), class: "hitline" }, g);
      }
      const lg = featGroup(f, gMark);
      lg.setAttribute("tabindex", -1);
      s("text", { class: "lbl pocket-l", "text-anchor": "start", text: f.short }, lg);
      scaled.push({ g: lg, x: f.label[0], y: f.label[1], minZ: 1.2, layer: f.layer });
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
        scaled.push({ g: lg, x: f.label[0], y: f.label[1], minZ: f.minLabel || 0, layer: f.layer });
      }
    } else if (f.kind === "lod") {
      const g = featGroup(f, gLine, "route");
      s("path", { d: line(f.line), class: "lod-line" }, g);
      s("path", { d: line(f.line), class: "hitline" }, g);
      const lg = featGroup(f, gMark);
      lg.setAttribute("tabindex", -1);
      s("text", { class: "lbl lod-l", "text-anchor": "middle", text: "transfer line" }, lg);
      scaled.push({ g: lg, x: f.labelAt[0], y: f.labelAt[1], minZ: 0.8, layer: f.layer });
    } else if (f.kind === "unit") {
      if (f.to) s("path", { d: line(f.to), class: "plan-arrow feat layer-" + f.layer, "marker-end": "url(#arrow-us)" }, gLine);
      const g = featGroup(f, gMark, "marker k-unit");
      s("circle", { r: 18, class: "hit" }, g);
      s("rect", { x: -11, y: -7.5, width: 22, height: 15, class: "u-box" }, g);
      if (f.art) s("circle", { r: 3.5, class: "u-dot" }, g); else s("path", { d: "M-11 -7.5 L11 7.5 M11 -7.5 L-11 7.5", class: "u-sym" }, g);
      s("text", { y: -10, class: "u-size", "text-anchor": "middle", text: f.size }, g);
      const lab = s("text", f.size === "II" ? { x: -15, y: 5, class: "lbl mk-l unit-l", "text-anchor": "end", text: f.short } : { x: 0, y: 21, class: "lbl mk-l unit-l", "text-anchor": "middle", text: f.short }, g);
      scaled.push({ g, x: f.x, y: f.y, minZ: 0, layer: f.layer, label: lab, labelZ: f.size === "II" ? 0.8 : 0 });
    } else if (f.pts) {
      f.pts.forEach(([x, y], i) => {
        const g = s("g", { class: "feat marker k-" + f.kind + " layer-" + f.layer, tabindex: i ? -1 : 0, role: "button", "aria-label": f.name }, gMark);
        hookClick(g, f); addFE(f.id, g);
        s("circle", { r: 11, class: "hit" }, g);
        icon(f.kind, g, f);
        scaled.push({ g, x, y, minZ: 0, layer: f.layer, mg: /^(mg|mines|posts)$/.test(f.kind) });
        if (f.kind === "ship" && i === 0) s("text", { class: "lbl mk-l", y: -12, "text-anchor": "middle", text: f.short }, g);
      });
    } else if (f.x !== undefined) {
      const g = featGroup(f, gMark, "marker k-" + f.kind);
      s("circle", { r: 15, class: "hit" }, g);
      icon(f.kind, g, f);
      const place = f.kind === "place", hill = f.minZ > 2;
      const lab = s("text", { class: "lbl mk-l", x: f.left ? (place ? -7 : -13) : place ? 7 : 13, y: 4, "text-anchor": f.left ? "end" : "start", text: f.short || f.name }, g);
      scaled.push({ g, x: f.x, y: f.y, minZ: f.minZ || (place ? 0.95 : 0), layer: f.layer, label: lab, labelZ: hill ? 4 : f.minLabel || (place ? 0.95 : 0), hill });
    }
  }
  function icon(kind, g, f) {
    const c = sideVar(f);
    switch (kind) {
      case "posts": s("path", { d: "M-6 5 L-2 -6 M2 5 L-3 -3 M3 6 L7 -5 M8 6 L3 -2", class: "m-line posts" }, g); break;
      case "gun": s("circle", { r: 7, class: "m-fill", style: `fill:${c}` }, g); s("path", { d: "M-2 2 L11 -9", class: "m-gun" }, g); break;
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

  // ---------- view transform ----------
  function size() { const r = svg.getBoundingClientRect(); return [r.width || 800, r.height || 600]; }
  const MAXZ = 22;
  // the battle controls cover the bottom of the map
  const bottomPad = () => (state.tab === "battle" ? $("stepper").offsetHeight + 18 : 0);
  function apply() {
    world.setAttribute("transform", `translate(${state.tx.toFixed(2)} ${state.ty.toFixed(2)}) scale(${state.s.toFixed(5)}) translate(${-M.x0} ${-M.y0})`);
    const z = state.s / Z1, inv = 1 / state.s; // labels appear by real on-screen size, so phones are not crowded
    for (const m of scaled) {
      const minZ = m.mg ? (state.tab === "defenses" ? 0.9 : 1.8) : m.hill && state.tab === "battle" ? 4 : m.minZ;
      const vis = z >= minZ && (m.maxZ === undefined || z < m.maxZ) && (!m.layer || state.layers.has(m.layer));
      m.g.style.display = vis ? "" : "none";
      if (!vis) continue;
      m.g.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${inv.toFixed(5)})`);
      if (m.label) {
        // hide a place name that would sit under a numbered marker's label
        const hit = state.tab === "battle" && m.layer === "places" && D.STEPS[state.step].marks.some(([mx, my]) => Math.abs((my - m.y) * state.s) < 15 && (m.x - mx) * state.s > -90 && (m.x - mx) * state.s < 190);
        m.label.style.display = (z >= m.labelZ && !hit) || m.g.classList.contains("sel") ? "" : "none";
      }
    }
    // scale bar: pick a round length that is 60–140 px on screen
    const pxPerYd = M.yd * state.s;
    const per = state.metric ? pxPerYd / 0.9144 : pxPerYd;
    let n = 50;
    for (const c of [50, 100, 200, 250, 500, 1000, 2000]) { n = c; if (c * per >= 60) break; }
    $("scaleBar").style.width = (n * per).toFixed(0) + "px";
    $("scaleTxt").textContent = state.metric ? `${n.toLocaleString()} meters` : `${n.toLocaleString()} yards` + (n === 2000 ? " (1.1 miles)" : "");
    $("zoomOut").disabled = state.s <= state.sFit * 1.001;
    $("zoomIn").disabled = state.s >= state.sFit * MAXZ;
  }
  function fit() { const [w, hh] = size(); state.sFit = Math.min(w / M.width, (hh - bottomPad()) / M.height); return state.sFit; }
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
    state.tx = w / 2 - (cx - M.x0) * sc;
    state.ty = hh / 2 - (cy - M.y0) * sc;
    clampPan(); apply();
  }
  const center = () => { const [w, hh] = size(); return [(w / 2 - state.tx) / state.s + M.x0, (hh / 2 - state.ty) / state.s + M.y0]; };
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
    const [w, hh] = size(), pad = bottomPad(), sc = Math.max(state.sFit, Math.min(w / (x1 - x0), (hh - pad) / (y1 - y0)) * 0.97);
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
  const VIEWS = {
    whole: [180, 150, 1260, 1765], defenses: [170, 860, 760, 1760], plan: [-330, 930, 720, 1830], planPhone: [-90, 1090, 520, 1640],
    beaches: [150, 1130, 520, 1600], ridges: [440, 960, 690, 1170],
  };
  // on phones, leave room for the compass and scale bar under the island
  const wholeView = () => (size()[0] < 600 ? [70, 130, 1240, 1930] : VIEWS.whole);
  function homeView(ms) {
    const t = state.tab;
    fitBox(...(t === "battle" ? D.STEPS[state.step].view : t === "plan" && size()[0] < 600 ? VIEWS.planPhone : VIEWS[t] || wholeView()), ms);
  }
  $("zoomIn").addEventListener("click", () => zoomBy(1.5));
  $("zoomOut").addEventListener("click", () => zoomBy(1 / 1.5));
  $("zoomHome").addEventListener("click", () => fitBox(...wholeView(), 500));
  $("zoomBeaches").addEventListener("click", () => fitBox(...VIEWS.beaches, 600));
  $("zoomRidges").addEventListener("click", () => fitBox(...VIEWS.ridges, 600));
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
    $("mapOverlay").style.bottom = state.tab === "battle" ? bottomPad() + 8 + "px" : "";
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
      ["k-beach", "Landing beaches (White, Orange)"], ["k-black", "Beaches the planners rejected"],
      ["k-unit", "U.S. unit (II = battalion, III = regiment, XX = division)"], ["k-goal", "U.S. goal line (O-1 to O-4)"], ["k-bound", "Boundary between U.S. regiments"],
      ["k-gun", "Antiboat gun"], ["k-ab", "Artillery"], ["k-mg", "Machine-gun pillbox"], ["k-mortar", "Mortar or rocket"], ["k-aa", "Anti-aircraft gun"], ["k-bunker", "Concrete blockhouse"], ["k-tank", "Tanks"],
      ["k-hill", "Fortified hill"], ["k-mine", "Mines"], ["k-posts", "Reef obstacles"], ["k-belt", "Umurbrogol ridges (main defense)"], ["k-reef", "Coral reef (very shallow water)"],
    ];
    if (state.tab === "battle") keyItems.unshift(["k-held", "Held by U.S. forces"], ["k-jp", "Still held by the Japanese"], ["k-belt", "Surrounded Japanese stronghold"]);
    for (const [k, t] of keyItems) { const li = h("li", {}, leg); h("i", { class: "sw " + k, "aria-hidden": "true" }, li); li.append(t); }
    h("p", { class: "small muted", text: "Coast, reef, ridges and beaches are traced from official U.S. military maps. Defenses and front lines are approximate, and only a sample of the hundreds of positions is shown. Zoom in to see more. North is up." }, box);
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
      h("h3", { text: state.tab === "defenses" ? "All defenses on the map" : "Beaches, units and ships" }, sec);
      const ul = h("ul", { class: "pick" }, sec);
      const list = D.FEATURES.filter((f) => state.tab === "defenses" ? ["defenses", "obstacles", "jpplan"].includes(f.layer) : ["beaches", "altbeaches", "plan", "lines"].includes(f.layer));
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
    if (M.beaches[f.id]) { const p = M.beaches[f.id]; return p[Math.floor(p.length / 2)]; }
    const pts = f.poly || f.line || (f.lines && f.lines.flat()) || f.pts;
    if (pts) { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))]; }
    return [f.x, f.y];
  }
  function zoomToFeature(f, ms) {
    const [x, y, spread] = featureCenter(f), [w, hh] = size();
    let sc = Z1 * (f.kind === "altbeach" ? 1.6 : f.kind === "beach" ? 4 : f.minZ ? 7 : f.size && f.size !== "II" ? 1.3 : 3.2);
    if (spread) sc = Math.min(sc, Math.min(w, hh) / (spread * 1.7));
    flyTo(x, y, sc, ms === undefined ? 600 : ms);
  }

  // =====================================================================
  //  THE BATTLE, STEP BY STEP
  // =====================================================================
  const stepper = $("stepper");
  function buildStepper() {
    stepper.replaceChildren();
    const ph = h("div", { class: "phases", role: "group", "aria-label": "Days of the battle" }, stepper);
    for (const p of D.PHASES) {
      const b = h("button", { type: "button", class: "phase", "data-p": p.id }, ph);
      h("strong", { text: p.name }, b);
      h("span", { text: p.dates }, b);
      b.addEventListener("click", () => goStep(D.STEPS.findIndex((st) => st.phase === p.id)));
    }
    const bar = h("div", { class: "step-bar" }, stepper);
    const prev = h("button", { type: "button", class: "btn", id: "stepPrev", "aria-label": "Previous step", text: "◀" }, bar);
    const chips = h("div", { class: "chips", role: "group", "aria-label": "Events in this part of the battle" }, bar);
    D.STEPS.forEach((st, i) => {
      const b = h("button", { type: "button", class: "chip", "data-i": i, title: st.title }, chips);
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
    const moved = String(D.STEPS[state.step].view) !== String(D.STEPS[i].view);
    state.step = i;
    drawStep();
    if (moved) homeView(700);
    if (state.selected) select(null); else renderStep();
  }
  function drawStep() {
    gBattle.replaceChildren(); gEvent.replaceChildren();
    const st = D.STEPS[state.step];
    const held = s("g", { "clip-path": "url(#islandClip)" }, gBattle);
    s("path", { d: landD, class: "jp-held" }, held);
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
    document.querySelectorAll("#stepper .chip").forEach((b) => { const on = +b.dataset.i === state.step; b.hidden = D.STEPS[+b.dataset.i].phase !== st.phase; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "step" : "false"); });
    document.querySelectorAll("#stepper .phase").forEach((b) => { const on = b.dataset.p === st.phase; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "step" : "false"); if (on) b.scrollIntoView({ block: "nearest", inline: "nearest" }); });
    $("stepPrev").disabled = state.step === 0;
    $("stepNext").disabled = state.step === D.STEPS.length - 1;
    $("mapTitle").textContent = D.PHASES.find((p) => p.id === st.phase).name + ": " + st.title;
    const cur = document.querySelector("#stepper .chip.on");
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest", inline: "center", behavior: "auto" });
    apply();
  }
  // first sentence or two, for the "Short" reading setting
  function firstSentences(t) {
    let out = "";
    for (const p of t.split(/(?<=[a-z0-9%)][.!?]["”]?)\s+(?=[A-Z"])/)) { out += (out ? " " : "") + p; if (out.length >= 60 && !/\b(Gen|Col|Adm|Maj|Lt|Capt|Pfc|Cpl|St)\.$/.test(out)) break; }
    return out;
  }
  function renderStep() {
    const st = D.STEPS[state.step];
    panel.replaceChildren();
    h("p", { class: "step-count", text: `${D.PHASES.find((p) => p.id === st.phase).name} · step ${state.step + 1} of ${D.STEPS.length}` }, panel);
    h("h2", { text: st.title }, panel);
    h("p", { class: "sub", text: st.date + (st.time ? " · " + st.time : "") }, panel);
    const box = (cls, title, text) => { if (state.brief) text = firstSentences(text); const d = h("div", { class: "tbox " + cls }, panel); h("h3", { text: title }, d); h("p", { text }, d); };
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
  let sceneApi = null;
  const MODES = {
    beach: { draw: "drawBeach", aria: "Side view of the reef and landing beach, from the ocean to the ridges",
      help: "A slice through the island from west to east. Click any part of the drawing to learn about it. Use the buttons below to move through time.",
      title: "The reef and the beach", list: "From the water to the ridges",
      lead: "To reach the airfield, Marines had to pass mines, a wide shallow reef, obstacles, wire, buried bombs, pillboxes and a hidden coral ridge, all while being watched from the hills." },
    point: { draw: "drawPoint", aria: "View of the Point from the sea, with the landing beaches to the right",
      help: "The view from the reef, looking at the shore. The Point is at the left end of the landing beaches. Click any part to learn about it.",
      title: "The Point", list: "Parts of the drawing",
      lead: "One coral knob at the edge of White Beach 1 could wreck the whole landing, because its guns fired along the beach from the side." },
    caves: { draw: "drawCaves", aria: "Cutaway side view of a coral ridge with caves and tunnels",
      help: "A ridge in the Umurbrogol, cut open to show what was inside. Click any part to learn about it.",
      title: "Inside the ridges", list: "Both sides of the fight",
      lead: "Most of the battle was fought against positions like this one. Marines and soldiers on the bare rock often never saw the enemy, who was inside it." },
  };
  const SCENES = [
    ["Before D-Day", "The Japanese plan: mines at the edge of the reef, obstacles and wire on top of it, bombs in the sand, and guns aimed at all of it."],
    ["Cleared by swimmers", "September 12–14: Navy swimmers blow up obstacles and coral while ships fire over their heads. They clear lanes, but cannot reach the beach or the hidden guns."],
    ["8:30 a.m.: landing", "H-Hour, September 15: tractors cross the reef while ships and rocket boats fire ahead of them. The offshore mines fail to explode."],
    ["9:30 a.m.: under fire", "Mortars and guns in the ridges hit the reef and beach. Tractors burn. Men leave the beach and use the antitank ditch for cover."],
    ["4:50 p.m.: tank attack", "Japanese light tanks charge across the airfield. Marines at its edge are ready with tanks, bazookas and antitank guns."],
  ];
  SCENES.forEach(([t], i) => h("button", { type: "button", class: "btn", "data-i": i, text: t }, $("scenes")).addEventListener("click", () => { state.scene = i; updateScene(); }));
  function openSide(view, id) { state.view = view; state.sideSel = id || null; setTab("side"); }
  function drawSide() {
    const m = MODES[state.view];
    document.querySelectorAll("#sideModes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === state.view)));
    $("sceneBox").hidden = state.view !== "beach";
    $("sideHelp").textContent = m.help;
    sideSvg.setAttribute("aria-label", m.aria);
    sceneApi = SEC[m.draw](sideSvg, sidePick);
    updateScene();
    if (state.sideSel && SEC.ORDER[state.view].includes(state.sideSel)) sidePick(state.sideSel); else sideOverview();
  }
  function updateScene() {
    if (!sceneApi || !sceneApi.setScene) return;
    sceneApi.setScene(state.scene);
    document.querySelectorAll("#scenes button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === state.scene)));
    $("sceneMsg").textContent = SCENES[state.scene][1];
  }
  function markSide(id) {
    sideSvg.querySelectorAll(".o-item.sel").forEach((e) => e.classList.remove("sel"));
    if (id) sideSvg.querySelectorAll(`.o-item[data-id="${id}"]`).forEach((e) => e.classList.add("sel"));
  }
  function sidePick(id) {
    state.sideSel = id;
    // show a moment when the chosen part can be seen
    const need = { udt: [1], obstacles: [0], boats: [2, 3, 4], lvt: [2, 3, 4], marines: [2, 3, 4], airfield: [4] }[id];
    if (state.view === "beach" && need && !need.includes(state.scene)) { state.scene = need[0]; updateScene(); }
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
    const m = MODES[state.view];
    h("h2", { text: m.title }, sidePanel);
    h("p", { class: "lead", text: m.lead }, sidePanel);
    const sec = h("section", { class: "brief" }, sidePanel);
    h("h3", { text: m.list }, sec);
    const ol = h("ol", { class: "pick" }, sec);
    for (const id of SEC.ORDER[state.view]) { const li = h("li", {}, ol); h("button", { type: "button", class: "linkbtn", text: SEC.DEF[id].name }, li).addEventListener("click", () => sidePick(id)); }
    h("button", { type: "button", class: "btn primary", text: "Start the tour →" }, sidePanel).addEventListener("click", () => sidePick(SEC.ORDER[state.view][0]));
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
  function buildContext() {
    const rootEl = $("contextView"), C = D.CONTEXT;
    const page = h("div", { class: "page" }, rootEl);
    h("h1", { text: "Context: the road to Peleliu" }, page);
    h("p", { class: "lead", text: C.intro }, page);
    const grid = h("div", { class: "two" }, page);
    const left = h("div", {}, grid), right = h("div", {}, grid);
    for (const [t, ps] of C.sections) section(left, t, ps);
    // locator diagram
    const card = h("section", { class: "card" }, right);
    h("h2", { text: "Where is Peleliu?" }, card);
    h("p", { class: "small muted", text: "A diagram of the Pacific (dots only, positions to scale; coastlines not shown). The two lines show the two American drives across the Pacific, which met near Palau." }, card);
    const W = 520, H = 330, lon0 = 112, lon1 = 208, lat0 = -14, lat1 = 44;
    const P = (lon, lat) => { const L = lon < 0 ? lon + 360 : lon; return [(L - lon0) / (lon1 - lon0) * W, (lat1 - lat) / (lat1 - lat0) * H]; };
    const loc = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "locator", role: "img", "aria-label": "Diagram of the Pacific. Nimitz's route runs from Pearl Harbor through Tarawa, the Marshalls and the Marianas to Peleliu. MacArthur's route runs from Guadalcanal along New Guinea and Morotai to Leyte in the Philippines. Peleliu lies between the two, about 500 miles east of the Philippines." }, card);
    s("rect", { width: W, height: H, class: "loc-sea" }, loc);
    const [, eqY] = P(180, 0);
    s("path", { d: `M0 ${eqY} H${W}`, class: "loc-eq" }, loc);
    s("text", { x: W - 6, y: eqY - 4, "text-anchor": "end", class: "loc-small", text: "Equator" }, loc);
    const [dlx] = P(180, 0);
    s("path", { d: `M${dlx} 0 V${H}`, class: "loc-eq" }, loc);
    s("text", { x: dlx + 4, y: H - 6, class: "loc-small", text: "180°" }, loc);
    const ldefs = s("defs", {}, loc);
    const m = s("marker", { id: "loc-arrow", viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }, ldefs);
    s("path", { d: "M0 0 L10 5 L0 10 Z", style: "fill:var(--s-us)" }, m);
    for (const d of C.drives) s("path", { d: line(d.map(([lo, la]) => P(lo, la))), class: "loc-drive", "marker-end": "url(#loc-arrow)" }, loc);
    for (const [t, lo, la] of [["Nimitz", 157, 8], ["MacArthur", 146, -11.5]]) { const [x, y] = P(lo, la); s("text", { x, y, class: "loc-small drive", text: t }, loc); }
    for (const [name, lon, lat, side, dx, dy] of C.places) {
      const [x, y] = P(lon, lat);
      s("circle", { cx: x, cy: y, r: side === "target" ? 7 : 4, class: "loc-dot " + side }, loc);
      s("text", { x: x + dx, y: y + dy, "text-anchor": dx < 0 ? "end" : "start", class: "loc-l" + (side === "target" ? " target" : ""), text: name }, loc);
    }
    const lg = h("p", { class: "legend-row small" }, card);
    for (const [cls, t] of [["us", "In Allied hands, or being taken, by mid-September 1944"], ["jp", "Held by Japan"], ["target", "Peleliu"]]) { const sp = h("span", {}, lg); h("i", { class: "dot " + cls }, sp); sp.append(t); }
    const card2 = h("section", { class: "card" }, right);
    h("h2", { text: "Timeline, 1944" }, card2);
    const tl = h("dl", { class: "gloss tl" }, card2);
    for (const [t, d] of C.timeline) { h("dt", { text: t }, tl); h("dd", { text: d }, tl); }
    // people
    const card3 = h("section", { class: "card" }, right);
    h("h2", { text: "Key people" }, card3);
    const ul = h("ul", { class: "people" }, card3);
    for (const [n, side, t] of C.people) { const li = h("li", {}, ul); h("span", { class: "badge", style: `background:var(--s-${side})`, text: side === "us" ? "U.S." : "Japan" }, li); h("strong", { text: " " + n + ": " }, li); li.append(t); }
    section(right, "What happened to the people of Palau?", C.palau);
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
    h("p", { class: "lead", text: "The Americans had far more troops, ships, planes and supplies. The Japanese had the high ground, solid rock over their heads and a clever plan. Numbers are approximate; sources differ." }, page);
    const c1 = h("section", { class: "card" }, page);
    h("h2", { text: "Troops" }, c1);
    bars(c1, [["1st Marine Division with attached units", 28484, "us"], ["U.S. front-line riflemen (9 battalions)", 9000, "us"], ["Japanese garrison, everyone", 10900, "jp"], ["Japanese trained combat troops", 6500, "jp"]], 28484, (v) => (v === 28484 ? "" : "about ") + v.toLocaleString());
    h("p", { class: "small", text: "A common military rule of thumb says an attacker needs about three times as many troops as a dug-in defender. In total numbers the Americans came close to that. But compare the second and fourth bars: when you count only the men who did most of the close fighting, the two sides were much closer to even." }, c1);
    const c1b = h("section", { class: "card" }, page);
    h("h2", { text: "Heavy weapons on the island" }, c1b);
    bars(c1b, [["Japanese heavy machine guns (.50-caliber type)", 100, "jp"], ["Japanese dual-purpose anti-aircraft guns", 30, "jp"], ["Japanese 75 mm guns", 24, "jp"], ["Japanese 81 mm mortars", 15, "jp"], ["Japanese light tanks (13 to 17)", 15, "jp"], ["U.S. Sherman tanks landed", 30, "us"]], 100, (v) => (v === 100 || v === 30 || v === 15 ? "about " : "") + v);
    h("p", { class: "small", text: "These numbers come from Marine Corps histories. They leave out smaller weapons and the American field guns and ships. The Japanese also had heavy mortars, rocket launchers and many lighter antiboat guns." }, c1b);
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
    h("p", { text: "With more than twice as many troops and complete control of the sea and air, why did the Americans need 73 days and suffer so many casualties? Use the Side View and the Battle tab to find at least three reasons." }, c3);
  }
  function buildOutcome() {
    const rootEl = $("outcomeView"), O = D.OUTCOME;
    const page = h("div", { class: "page" }, rootEl);
    h("h1", { text: "Outcome of the battle" }, page);
    h("p", { class: "lead", text: "Peleliu was a U.S. victory, but it had one of the highest casualty rates of any amphibious attack in the war. People have argued ever since about whether it was needed at all." }, page);
    const st = h("div", { class: "stats" }, page);
    for (const [n, t] of O.stats) { const c = h("div", { class: "stat" }, st); h("span", { class: "stat-n", text: n }, c); h("span", { class: "stat-t", text: t }, c); }
    const c1 = h("section", { class: "card" }, page);
    h("h2", { text: "The human cost" }, c1);
    bars(c1, [["Americans killed or missing", 1460, "us"], ["Americans wounded", 6459, "us"], ["Japanese killed or missing", 10700, "jp"], ["Prisoners taken", 202, "jp"]], 10700, (v) => (v === 202 ? "" : "about ") + (v === 6459 ? "6,460" : v.toLocaleString()));
    h("p", { class: "small", text: "The word \"casualties\" means killed, wounded and missing together. Marines had 6,526 casualties (1,252 killed) and the Army had 1,393 on Peleliu (208 killed). On nearby Angaur the Army lost another 1,676, including 196 killed. Totals differ a little between sources." }, c1);
    const cr = h("section", { class: "card" }, page);
    h("h2", { text: "Losses by Marine regiment" }, cr);
    bars(cr, [["1st Marines (Sept. 15 – early Oct.)", 1749, "us"], ["7th Marines", 1497, "us"], ["5th Marines", 1378, "us"]], 1749, (v) => v.toLocaleString());
    h("p", { class: "small", text: "Each regiment had about 3,000 men. The 1st Marines lost the most in the shortest time: nearly all of these men were killed or wounded in the first week, in head-on attacks on the ridges." }, cr);
    const g = h("div", { class: "two" }, page);
    const c2 = h("section", { class: "card" }, g);
    h("h2", { text: "The Medals of Honor" }, c2);
    const ul = h("ul", { class: "people" }, c2);
    for (const [n, t] of O.medals) { const li = h("li", {}, ul); h("strong", { text: n + " " }, li); li.append(t); }
    h("p", { class: "small muted", text: O.medalsNote }, c2);
    const c3 = h("section", { class: "card" }, g);
    h("h2", { text: "Losses that numbers miss" }, c3);
    for (const t of O.unseen) h("p", { text: t }, c3);
    h("h2", { text: "Why were so few taken prisoner?" }, c3);
    h("p", { text: O.why }, c3);
    const c4 = h("section", { class: "card" }, page);
    h("h2", { text: "Tactics and how they worked" }, c4);
    const wrapT = h("div", { class: "table-wrap" }, c4);
    const tbl = h("table", { class: "cmp lessons" }, wrapT);
    const tr0 = h("tr", {}, h("thead", {}, tbl));
    for (const t of ["Tactic", "The idea", "What happened", "Response or lesson"]) h("th", { scope: "col", text: t }, tr0);
    const tb = h("tbody", {}, tbl);
    for (const [topic, idea, res, resp] of O.tactics) { const tr = h("tr", {}, tb); h("th", { scope: "row", text: topic }, tr); h("td", { text: idea }, tr); h("td", { text: res }, tr); h("td", { text: resp }, tr); }
    h("div", {}, page).append(h("h2", { class: "gap", text: "Was it necessary? Historians disagree" }));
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
  function buildGuide() {
    const page = h("div", { class: "page narrow guide" }, $("guideView"));
    h("h1", { text: "Student guide: the Battle of Peleliu" }, page);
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
  const TITLES = { overview: "Peleliu, September 1944", defenses: "The Japanese defenses", plan: "The U.S. plan" };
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
      state.layers = new Set(D.PRESETS[tab]);
      fit();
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
  setView(700, 950, state.sFit);
  const start = (location.hash || "").slice(1);
  setTab(MAP_TABS.has(start) || views[start] ? start : "overview", { keepView: true });
  homeView(0);
})();
