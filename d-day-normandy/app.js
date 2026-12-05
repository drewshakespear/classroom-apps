// D-Day & the Battle for Normandy. No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.DDAY_MAP, D = window.DDAY, O = window.OMAHA, NS = "http://www.w3.org/2000/svg";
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

  // ---------- side colours as CSS variables (light + dark) ----------
  (function injectColors() {
    const light = Object.entries(D.SIDES).map(([k, v]) => `--s-${k}:${v.light};`).join("");
    const dark = Object.entries(D.SIDES).map(([k, v]) => `--s-${k}:${v.dark};`).join("");
    const st = document.createElement("style");
    st.textContent = `:root{${light}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}:root[data-theme="dark"]{${dark}}`;
    document.head.appendChild(st);
  })();

  // ---------- theme ----------
  $("themeBtn").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    $("themeBtn").textContent = dark ? "☾" : "☀";
  });

  // ---------- projection (must match tools/build_map.py: Mercator) ----------
  const rad = (d) => d * Math.PI / 180;
  const ym = (lat) => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));
  const K = M.width / rad(M.lon1 - M.lon0), YTOP = ym(M.lat1);
  const proj = (lon, lat) => [rad(lon - M.lon0) * K, (YTOP - ym(lat)) * K];
  const ptsPath = (pts, close) => pts.map(([lo, la], i) => { const [x, y] = proj(lo, la); return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }).join("") + (close ? "Z" : "");

  // ---------- state ----------
  const state = { tab: "overview", layers: new Set(D.PRESETS.overview), selected: null, s: 1, tx: 0, ty: 0, sFit: 1, anim: null,
    omahaMode: "section", omahaSel: null };
  const byId = {};
  D.FEATURES.forEach((f) => { byId[f.id] = f; });

  // =====================================================================
  //  MAP
  // =====================================================================
  const svg = $("map"), wrap = $("mapWrap");
  const world = s("g", { class: "world" }, svg);
  const gLand = s("g", { class: "land" }, world);
  const gArea = s("g", {}, world);
  const gLine = s("g", {}, world);
  const gMark = s("g", {}, world);
  const gTown = s("g", { class: "towns" }, world);
  const scaled = []; // marker groups that keep a constant screen size: {g, x, y, minZ, layer, label}

  // sea labels
  for (const [t, lon, lat, cls] of [["English Channel", -2.6, 50.05, "sea big"], ["La Manche", -2.6, 49.9, "sea"], ["Bay of the Seine", -0.55, 49.62, "sea"], ["Atlantic Ocean", -5.3, 48.9, "sea"], ["Strait of Dover", 1.45, 51.03, "sea"]]) {
    const [x, y] = proj(lon, lat);
    const g = s("g", {}, gTown);
    s("text", { class: "lbl " + cls, "text-anchor": "middle", text: t }, g);
    scaled.push({ g, x, y, minZ: cls.includes("big") ? 0 : 1.6, maxZ: t === "Bay of the Seine" ? 99 : 6, layer: null });
  }
  for (const [t, lon, lat] of [["UNITED KINGDOM", -2.2, 51.25], ["FRANCE", 0.8, 48.75], ["(German-occupied)", 0.8, 48.66], ["BELGIUM", 2.55, 50.9]]) {
    const [x, y] = proj(lon, lat);
    const g = s("g", {}, gTown);
    s("text", { class: "lbl country" + (t.startsWith("(") ? " small" : ""), "text-anchor": "middle", text: t }, g);
    scaled.push({ g, x, y, minZ: 0, maxZ: 4, layer: null });
  }

  // land
  for (const u of M.units) s("path", { d: u.d, class: "landpath l-" + u.id }, gLand);
  s("path", { d: M.seine, class: "river" }, gLand);
  for (const r of D.rivers) s("path", { d: ptsPath(r), class: "river" }, gLand);

  // towns
  for (const [name, lon, lat, minZ] of D.towns) {
    const [x, y] = proj(lon, lat);
    const g = s("g", { class: "town" }, gTown);
    s("circle", { r: 2.6, class: "towndot" }, g);
    s("text", { x: 5, y: -4, class: "lbl town-l", text: name }, g);
    scaled.push({ g, x, y, minZ, layer: "towns" });
  }

  const featureEls = {}; // id -> [elements]
  const addFE = (id, e) => { (featureEls[id] = featureEls[id] || []).push(e); return e; };
  const sideVar = (f) => `var(--s-${f.side || "al"})`;

  function hookClick(target, f) {
    target.addEventListener("click", (ev) => { ev.stopPropagation(); if (!state.dragMoved) select(f.id, true); });
    target.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); select(f.id, true); } });
  }

  // marker icons (drawn around 0,0 in screen pixels)
  function icon(kind, g, f) {
    const c = sideVar(f);
    switch (kind) {
      case "division": {
        const armor = /Panzer|Pz/.test(f.name);
        s("rect", { x: -13, y: -9, width: 26, height: 18, class: "u-box", style: `stroke:${c}` }, g);
        if (armor) s("rect", { x: -8, y: -5, width: 16, height: 10, rx: 5, class: "u-sym", style: `stroke:${c}` }, g);
        else s("path", { d: "M-13 -9 L13 9 M13 -9 L-13 9", class: "u-sym", style: `stroke:${c}` }, g);
        if (/Air Landing|Parachute/.test(f.name)) s("path", { d: "M-6 6 q3 -5 6 0 q3 -5 6 0", class: "u-sym", style: `stroke:${c}` }, g);
        break;
      }
      case "army":
        s("rect", { x: -17, y: -11, width: 34, height: 22, class: "u-box", style: `stroke:${c}` }, g);
        s("text", { y: 4, class: "u-txt", "text-anchor": "middle", text: "XXXX", style: `fill:${c}` }, g);
        break;
      case "hq":
        s("path", { d: "M-6 9 V-10 M-6 -10 H9 V-1 H-6", class: "m-flag", style: `stroke:${c};fill:${c}` }, g);
        break;
      case "battery":
        s("circle", { r: 7.5, class: "m-fill", style: `fill:${c}` }, g);
        s("path", { d: "M-3 2 L9 -8", class: "m-gun" }, g);
        break;
      case "port":
        s("circle", { r: 9, class: "m-bg" }, g);
        s("path", { d: "M0 -6 V6 M-5 -2 H5 M-6 2 Q0 9 6 2", class: "m-line", style: `stroke:${c}` }, g);
        s("circle", { cy: -7, r: 2, class: "m-line", style: `stroke:${c}` }, g);
        break;
      case "airfield":
        s("circle", { r: 9, class: "m-bg" }, g);
        s("path", { d: "M0 -7 V7 M-7 -1 H7 M-3 6 H3", class: "m-line", style: `stroke:${c}` }, g);
        break;
      case "objective": case "goal":
        s("path", { d: star(9, 4), class: "m-fill", style: `fill:${c}` }, g);
        break;
      case "lz":
        s("path", { d: "M-10 2 L10 2 M-2 -4 L2 -4 L4 2 L-4 2 Z M-3 2 L-6 6 M3 2 L6 6", class: "m-line", style: `stroke:${c}` }, g);
        s("circle", { r: 11, class: "m-ring", style: `stroke:${c}` }, g);
        break;
      case "deception":
        s("rect", { x: -10, y: -10, width: 20, height: 20, rx: 4, class: "m-ghost", style: `stroke:${c}` }, g);
        s("text", { y: 5, class: "u-txt", "text-anchor": "middle", text: "?", style: `fill:${c}` }, g);
        break;
      case "harbor":
        s("path", { d: "M-10 4 A10 10 0 0 1 10 4", class: "m-line thick", style: `stroke:${c}` }, g);
        s("circle", { r: 2.5, cy: 3, class: "m-fill", style: `fill:${c}` }, g);
        break;
      case "event":
        s("circle", { r: 8, class: "m-fill", style: `fill:${c}` }, g);
        s("circle", { r: 3, class: "m-dot" }, g);
        break;
      default:
        s("circle", { r: 8, class: "m-ring", style: `stroke:${c}` }, g);
        s("circle", { r: 3.5, class: "m-fill", style: `fill:${c}` }, g);
    }
  }
  function star(R, r) {
    let d = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? "L" : "M") + (q * Math.cos(a)).toFixed(2) + " " + (q * Math.sin(a)).toFixed(2); }
    return d + "Z";
  }
  const LABEL_Z = { dz: 6, objective: 7, battery: 3, port: 1, airfield: 1.8, hq: 1.3, division: 1.4, army: 0, goal: 99, event: 5.5, lz: 9, deception: 0, harbor: 4, point: 1 };
  const shortName = (f) => f.short || f.name.replace(/ \(.*\)$/, "").replace(/ · .*$/, "").replace(/^(DZ \w+) · .*/, "$1");

  for (const f of D.FEATURES) {
    if (f.kind === "wall") {
      const g = s("g", { class: "feat wall layer-" + f.layer, tabindex: 0, role: "button", "aria-label": f.name }, gLine);
      s("path", { d: M.wall, class: "wall-line" }, g);
      s("path", { d: M.wall, class: "hitline" }, g);
      hookClick(g, f); addFE(f.id, g);
      const [x, y] = proj(f.lon, f.lat);
      const lg = s("g", { class: "feat layer-" + f.layer }, gMark);
      s("text", { class: "lbl wall-l", "text-anchor": "middle", text: "ATLANTIC WALL" }, lg);
      hookClick(lg, f); addFE(f.id, lg);
      scaled.push({ g: lg, x, y, minZ: 0, maxZ: 5, layer: f.layer });
    } else if (f.kind === "beach") {
      const d = M.beaches[f.id];
      const g = s("g", { class: "feat beach layer-" + f.layer, tabindex: 0, role: "button", "aria-label": f.name }, gLine);
      s("path", { d, class: "beach-halo" }, g);
      s("path", { d, class: "beach-line", style: `stroke:${sideVar(f)}` }, g);
      s("path", { d, class: "hitline" }, g);
      hookClick(g, f); addFE(f.id, g);
      const [lx, ly] = proj(...f.label);
      const lg = s("g", { class: "feat beach-label layer-" + f.layer }, gMark);
      const t = s("text", { class: "lbl beach-l", "text-anchor": "middle", style: `fill:${sideVar(f)}`, text: f.name.replace(" Beach", "").toUpperCase() }, lg);
      if (f.omaha) s("text", { class: "lbl hint", y: 13, "text-anchor": "middle", text: "click to explore" }, lg);
      hookClick(lg, f); addFE(f.id, lg);
      scaled.push({ g: lg, x: lx, y: ly, minZ: 2.4, layer: f.layer, text: t });
    } else if (f.kind === "area" || f.kind === "flood") {
      const p = s("path", { d: ptsPath(f.poly, true), class: "feat area " + f.kind + " layer-" + f.layer, style: f.kind === "area" ? `fill:${sideVar(f)};stroke:${sideVar(f)}` : null, tabindex: 0, role: "button", "aria-label": f.name }, gArea);
      hookClick(p, f); addFE(f.id, p);
    } else if (f.kind === "route") {
      const g = s("g", { class: "feat route layer-" + f.layer, tabindex: 0, role: "button", "aria-label": f.name }, gLine);
      const lines = [f.line].concat(f.branches || []);
      for (const ln of lines) {
        const d = ptsPath(ln);
        s("path", { d, class: "route-line" + (f.id === "pluto" ? " pluto" : ""), style: `stroke:${sideVar(f)}`, "marker-end": "url(#arrow-" + (f.side || "al") + ")" }, g);
        s("path", { d, class: "hitline" }, g);
      }
      hookClick(g, f); addFE(f.id, g);
    } else if (f.kind === "dz") {
      const [x, y] = proj(f.lon, f.lat);
      const rx = K * rad(f.rx), ry = K * (ym(f.lat + f.ry) - ym(f.lat));
      const e = s("ellipse", { cx: x, cy: y, rx, ry, class: "feat dz layer-" + f.layer, style: `fill:${sideVar(f)};stroke:${sideVar(f)}`, tabindex: 0, role: "button", "aria-label": f.name }, gArea);
      hookClick(e, f); addFE(f.id, e);
      const lg = s("g", { class: "feat layer-" + f.layer }, gMark);
      s("text", { class: "lbl dz-l", "text-anchor": "middle", y: 4, style: `fill:${sideVar(f)}`, text: f.name.split(" · ")[0] }, lg);
      hookClick(lg, f); addFE(f.id, lg);
      scaled.push({ g: lg, x, y, minZ: LABEL_Z.dz, layer: f.layer });
      // a small marker so drop zones can be found when zoomed out
      const mg = s("g", { class: "feat dzmark layer-" + f.layer }, gMark);
      s("path", { d: "M-6 -2 Q0 -11 6 -2 Z M-6 -2 L0 6 L6 -2", class: "m-chute", style: `stroke:${sideVar(f)};fill:${sideVar(f)}` }, mg);
      hookClick(mg, f); addFE(f.id, mg);
      scaled.push({ g: mg, x, y, minZ: 0, maxZ: LABEL_Z.dz, layer: f.layer });
    } else {
      const [x, y] = proj(f.lon, f.lat);
      const g = s("g", { class: "feat marker k-" + f.kind + " layer-" + f.layer, tabindex: 0, role: "button", "aria-label": f.name }, gMark);
      s("circle", { r: 15, class: "hit" }, g);
      icon(f.kind, g, f);
      const below = f.kind === "army" || f.kind === "division" || f.kind === "hq";
      const lab = s("text", { class: "lbl mk-l", x: below ? 0 : 14, y: below ? (f.kind === "army" ? 26 : 23) : 4, "text-anchor": below ? "middle" : "start", text: f.kind === "event" ? f.date + ": " + shortName(f) : shortName(f) }, g);
      hookClick(g, f); addFE(f.id, g);
      scaled.push({ g, x, y, minZ: 0, layer: f.layer, label: lab, labelZ: f.labelZ ?? LABEL_Z[f.kind] ?? 2 });
    }
  }
  // at low zoom, one label for all five beaches
  {
    const [x, y] = proj(-0.75, 49.5);
    const g = s("g", { class: "feat layer-beaches", tabindex: 0, role: "button", "aria-label": "Landing beaches: zoom in" }, gMark);
    s("rect", { x: -62, y: -13, width: 124, height: 20, rx: 10, class: "pill" }, g);
    s("text", { class: "lbl pill-l", y: 2, "text-anchor": "middle", text: "Landing beaches ⤢" }, g);
    const go = (ev) => { ev.stopPropagation(); if (!state.dragMoved) normandyView(700); };
    g.addEventListener("click", go);
    g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(ev); } });
    scaled.push({ g, x, y, minZ: 0, maxZ: 2.4, layer: "beaches" });
  }

  // arrowheads for routes
  const defs = s("defs", {}, svg);
  for (const k of Object.keys(D.SIDES)) {
    const m = s("marker", { id: "arrow-" + k, viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    s("path", { d: "M0 0 L10 5 L0 10 Z", style: `fill:var(--s-${k})` }, m);
  }

  // ---------- view transform ----------
  function size() { const r = svg.getBoundingClientRect(); return [r.width || 800, r.height || 600]; }
  function apply() {
    world.setAttribute("transform", `translate(${state.tx.toFixed(2)} ${state.ty.toFixed(2)}) scale(${state.s.toFixed(5)})`);
    const z = state.s / state.sFit, inv = 1 / state.s;
    for (const m of scaled) {
      const vis = z >= m.minZ && (m.maxZ === undefined || z < m.maxZ) && (!m.layer || state.layers.has(m.layer));
      m.g.style.display = vis ? "" : "none";
      if (!vis) continue;
      m.g.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${inv.toFixed(5)})`);
      if (m.label) m.label.style.display = z >= m.labelZ || (state.selected && m.g.classList.contains("sel")) ? "" : "none";
    }
    $("zoomOut").disabled = state.s <= state.sFit * 1.001;
    $("zoomIn").disabled = state.s >= state.sFit * 60;
  }
  function fit() {
    const [w, hgt] = size();
    state.sFit = Math.min(w / M.width, hgt / M.height);
    // show the Channel + Normandy region nicely: start a little zoomed on the invasion area
    return state.sFit;
  }
  function setView(cx, cy, sc) {
    const [w, hgt] = size();
    sc = Math.max(state.sFit, Math.min(state.sFit * 60, sc));
    state.s = sc;
    state.tx = w / 2 - cx * sc;
    state.ty = hgt / 2 - cy * sc;
    clampPan();
    apply();
  }
  function clampPan() {
    const [w, hgt] = size();
    const mw = M.width * state.s, mh = M.height * state.s;
    state.tx = mw <= w ? (w - mw) / 2 : Math.min(0, Math.max(w - mw, state.tx));
    state.ty = mh <= hgt ? (hgt - mh) / 2 : Math.min(0, Math.max(hgt - mh, state.ty));
  }
  const center = () => { const [w, hgt] = size(); return [(w / 2 - state.tx) / state.s, (hgt / 2 - state.ty) / state.s]; };
  function flyTo(cx, cy, sc, ms, done) {
    if (state.anim) cancelAnimationFrame(state.anim);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [x0, y0] = center(), s0 = state.s;
    sc = Math.max(state.sFit, Math.min(state.sFit * 60, sc));
    if (reduce || !ms) { setView(cx, cy, sc); if (done) done(); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const sNow = Math.exp(Math.log(s0) + (Math.log(sc) - Math.log(s0)) * e);
      setView(x0 + (cx - x0) * e, y0 + (cy - y0) * e, sNow);
      if (k < 1) state.anim = requestAnimationFrame(step); else { state.anim = null; if (done) done(); }
    };
    state.anim = requestAnimationFrame(step);
  }
  function zoomBy(f, px, py) {
    const [w, hgt] = size();
    if (px === undefined) { px = w / 2; py = hgt / 2; }
    const ns = Math.max(state.sFit, Math.min(state.sFit * 60, state.s * f));
    const mx = (px - state.tx) / state.s, my = (py - state.ty) / state.s;
    state.s = ns; state.tx = px - mx * ns; state.ty = py - my * ns;
    clampPan(); apply();
  }
  function homeView(ms) {
    // the invasion area: southern England to Normandy
    const [x0, y0] = proj(-4.6, 51.75), [x1, y1] = proj(2.3, 48.55);
    fitBox(x0, y0, x1, y1, ms);
  }
  function fitBox(x0, y0, x1, y1, ms, done) {
    const [w, hgt] = size();
    const sc = Math.min(w / (x1 - x0), hgt / (y1 - y0)) * 0.95;
    flyTo((x0 + x1) / 2, (y0 + y1) / 2, sc, ms, done);
  }
  function normandyView(ms) {
    const [x0, y0] = proj(-1.75, 49.75), [x1, y1] = proj(0.05, 49.05);
    fitBox(x0, y0, x1, y1, ms);
  }

  $("zoomIn").addEventListener("click", () => zoomBy(1.6));
  $("zoomOut").addEventListener("click", () => zoomBy(1 / 1.6));
  $("zoomHome").addEventListener("click", () => homeView(500));
  $("zoomBeaches").addEventListener("click", () => normandyView(600));
  svg.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    const r = svg.getBoundingClientRect();
    zoomBy(Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0018)), ev.clientX - r.left, ev.clientY - r.top);
  }, { passive: false });

  // drag + pinch
  const ptrs = new Map();
  let drag = null, pinch = null;
  svg.addEventListener("pointerdown", (ev) => {
    ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]);
    state.dragMoved = false;
    if (ptrs.size === 1) drag = { x: ev.clientX, y: ev.clientY, tx: state.tx, ty: state.ty };
    else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: state.s };
      drag = null;
    }
  });
  svg.addEventListener("pointermove", (ev) => {
    if (!ptrs.has(ev.pointerId)) return;
    ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const r = svg.getBoundingClientRect();
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      zoomBy((pinch.s * d / pinch.d) / state.s, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      state.dragMoved = true;
    } else if (drag) {
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) {
        if (!state.dragMoved) svg.setPointerCapture(ev.pointerId);
        state.dragMoved = true; svg.classList.add("dragging");
      }
      if (state.dragMoved) { state.tx = drag.tx + dx; state.ty = drag.ty + dy; clampPan(); apply(); }
    }
  });
  const endPtr = (ev) => {
    ptrs.delete(ev.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (ptrs.size === 0) { drag = null; svg.classList.remove("dragging"); }
  };
  svg.addEventListener("pointerup", endPtr);
  svg.addEventListener("pointercancel", endPtr);
  svg.addEventListener("click", () => { if (!state.dragMoved && state.selected) select(null); });
  svg.addEventListener("keydown", (ev) => {
    const step = 60;
    const keys = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (ev.target !== svg) return;
    if (keys[ev.key]) { ev.preventDefault(); state.tx += keys[ev.key][0]; state.ty += keys[ev.key][1]; clampPan(); apply(); }
    else if (ev.key === "+" || ev.key === "=") zoomBy(1.4);
    else if (ev.key === "-") zoomBy(1 / 1.4);
  });
  window.addEventListener("resize", () => { const [cx, cy] = center(); const z = state.s / state.sFit; fit(); setView(cx, cy, state.sFit * z); });

  // ---------- layers ----------
  function applyLayers() {
    for (const l of D.LAYERS) svg.classList.toggle("hide-" + l.id, !state.layers.has(l.id));
    apply();
    document.querySelectorAll("#layerList input").forEach((i) => { i.checked = state.layers.has(i.value); });
  }
  function buildLayerList(parent) {
    const box = h("details", { class: "layers", id: "layerBox" }, parent);
    h("summary", { text: "Map layers" }, box);
    const ul = h("ul", { id: "layerList" }, box);
    for (const l of D.LAYERS) {
      const li = h("li", {}, ul);
      const lab = h("label", {}, li);
      const cb = h("input", { type: "checkbox", value: l.id }, lab);
      cb.checked = state.layers.has(l.id);
      cb.addEventListener("change", () => { if (cb.checked) state.layers.add(l.id); else state.layers.delete(l.id); applyLayers(); });
      h("span", { text: " " + l.name }, lab);
    }
    const leg = h("div", { class: "legend" }, box);
    const items = [["us", "United States"], ["uk", "Britain"], ["ca", "Canada"], ["de", "Germany"], ["al", "Allied (all nations)"]];
    for (const [k, n] of items) { const sp = h("span", { class: "lg" }, leg); h("i", { style: `background:var(--s-${k})` }, sp); sp.append(n); }
    h("p", { class: "small muted", text: "Symbols: ▭ with ✕ = infantry division · ▭ with ◯ = panzer (tank) division · ★ = objective · shaded ovals = drop zones · ⚑ = headquarters · ● = coastal battery" }, box);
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
  function renderInfo(parent, f, opts) {
    opts = opts || {};
    const head = h("div", { class: "info-head" }, parent);
    if (f.side) h("span", { class: "badge", style: `background:var(--s-${f.side})`, text: (D.SIDES[f.side] || {}).name || "" }, head);
    h("h2", { text: f.name }, head);
    if (f.sub) h("p", { class: "sub", text: f.sub }, head);
    factList(parent, f.facts);
    for (const p of f.text || []) h("p", { text: p }, parent);
    if (f.quote) {
      const bq = h("blockquote", {}, parent);
      h("p", { text: "“" + f.quote[0] + "”" }, bq);
      h("cite", { text: "— " + f.quote[1] }, bq);
    }
    if (f.know) { const k = h("div", { class: "know" }, parent); h("strong", { text: "Did you know? " }, k); k.append(f.know); }
    return parent;
  }
  function showBriefing() {
    panel.replaceChildren();
    const P = D.PLANS[state.tab] || D.PLANS.overview;
    h("h2", { text: P.title }, panel);
    h("p", { class: "lead", text: P.lead }, panel);
    if (state.tab === "overview") {
      const b = h("button", { type: "button", class: "btn primary", text: "Explore Omaha Beach's defenses →" }, panel);
      b.addEventListener("click", () => goOmaha(true));
    }
    for (const [title, paras] of P.sections) {
      const sec = h("section", { class: "brief" }, panel);
      h("h3", { text: title }, sec);
      if (paras.length > 1) { const ul = h("ul", {}, sec); for (const p of paras) h("li", { text: p }, ul); }
      else h("p", { text: paras[0] }, sec);
    }
    if (P.quote) { const bq = h("blockquote", {}, panel); h("p", { text: "“" + P.quote[0] + "”" }, bq); h("cite", { text: "— " + P.quote[1] }, bq); }
    buildLayerList(panel);
    panel.scrollTop = 0;
  }
  function select(id, fromMap) {
    document.querySelectorAll(".feat.sel").forEach((e) => e.classList.remove("sel"));
    state.selected = id;
    if (!id) { showBriefing(); apply(); return; }
    const f = byId[id];
    if (f.omaha && fromMap) { goOmaha(true); return; }
    (featureEls[id] || []).forEach((e) => e.classList.add("sel"));
    panel.replaceChildren();
    const back = h("button", { type: "button", class: "btn ghost back", text: "← Back to overview" }, panel);
    back.addEventListener("click", () => select(null));
    renderInfo(panel, f);
    const acts = h("div", { class: "actions" }, panel);
    if (f.omaha) h("button", { type: "button", class: "btn primary", text: "Explore Omaha's defenses →" }, acts).addEventListener("click", () => goOmaha(true));
    h("button", { type: "button", class: "btn", text: "Zoom to this" }, acts).addEventListener("click", () => zoomToFeature(f));
    panel.scrollTop = 0;
    if (matchMedia("(max-width: 820px)").matches && fromMap) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    apply();
  }
  function featureCenter(f) {
    if (f.kind === "wall") {
      const g = s("g", { class: "feat wall layer-" + f.layer, tabindex: 0, role: "button", "aria-label": f.name }, gLine);
      s("path", { d: M.wall, class: "wall-line" }, g);
      s("path", { d: M.wall, class: "hitline" }, g);
      hookClick(g, f); addFE(f.id, g);
      const [x, y] = proj(f.lon, f.lat);
      const lg = s("g", { class: "feat layer-" + f.layer }, gMark);
      s("text", { class: "lbl wall-l", "text-anchor": "middle", text: "ATLANTIC WALL" }, lg);
      hookClick(lg, f); addFE(f.id, lg);
      scaled.push({ g: lg, x, y, minZ: 0, maxZ: 5, layer: f.layer });
    } else if (f.kind === "beach") { const b = byId[f.id]; return proj(b.lon, b.lat); }
    if (f.poly || f.line) {
      const pts = f.poly || f.line;
      const xs = pts.map((p) => proj(...p));
      return [(Math.min(...xs.map((p) => p[0])) + Math.max(...xs.map((p) => p[0]))) / 2, (Math.min(...xs.map((p) => p[1])) + Math.max(...xs.map((p) => p[1]))) / 2];
    }
    return proj(f.lon, f.lat);
  }
  function zoomToFeature(f, ms) {
    const [x, y] = featureCenter(f);
    const z = f.kind === "route" ? 2 : f.layer === "german" && f.kind !== "battery" ? 4 : f.layer === "allied" ? 3 : f.layer === "campaign" ? 5 : 9;
    flyTo(x, y, state.sFit * z, ms === undefined ? 700 : ms);
  }

  // =====================================================================
  //  TABS
  // =====================================================================
  const MAP_TABS = new Set(["overview", "allied", "german", "campaign"]);
  const views = { map: $("mapView"), omaha: $("omahaView"), timeline: $("timelineView"), quiz: $("quizView"), sources: $("sourcesView") };
  function setTab(tab, opts) {
    opts = opts || {};
    state.tab = tab;
    document.querySelectorAll(".mainnav button").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === tab ? "page" : "false"));
    const view = MAP_TABS.has(tab) ? "map" : tab;
    for (const k in views) views[k].hidden = k !== view;
    if (view === "map") {
      if (!opts.keepLayers) { state.layers = new Set(D.PRESETS[tab]); applyLayers(); }
      $("mapTitle").textContent = { overview: "D-Day overview", allied: "The Allied plan", german: "The German defense", campaign: "Battle for Normandy" }[tab];
      if (!opts.keepSelection) select(null);
      if (!opts.keepView) {
        if (tab === "german") { const [x0, y0] = proj(-2.2, 50.9), [x1, y1] = proj(2.5, 48.4); fitBox(x0, y0, x1, y1, 500); }
        else if (tab === "campaign") { const [x0, y0] = proj(-1.9, 49.75), [x1, y1] = proj(2.5, 48.55); fitBox(x0, y0, x1, y1, 500); }
        else homeView(500);
      }
    }
    if (view === "omaha") showOmaha();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".mainnav button").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));

  // =====================================================================
  //  OMAHA VIEW
  // =====================================================================
  let omahaBuilt = false, tideApi = null;
  const oSvg = $("omahaSvg"), oPanel = $("omahaPanel");
  function goOmaha(animate) {
    const f = byId.omaha;
    if (animate && !views.map.hidden) {
      document.querySelectorAll(".feat.sel").forEach((e) => e.classList.remove("sel"));
      (featureEls.omaha || []).forEach((e) => e.classList.add("sel"));
      const [x, y] = proj(f.lon, f.lat);
      $("zoomNote").hidden = false;
      flyTo(x, y, state.sFit * 40, 1100, () => { $("zoomNote").hidden = true; setTab("omaha"); });
    } else setTab("omaha");
  }
  function buildOmaha() {
    omahaBuilt = true;
    $("omahaBack").addEventListener("click", () => {
      setTab("overview", { keepView: true });
      normandyView(900);
    });
    document.querySelectorAll("#omahaModes button").forEach((b) => b.addEventListener("click", () => { state.omahaMode = b.dataset.mode; drawOmaha(); }));
    const slider = $("tide");
    slider.addEventListener("input", () => updateTide());
    $("tidePlay").addEventListener("click", playTide);
  }
  let tideTimer = null;
  function playTide() {
    const slider = $("tide");
    if (tideTimer) { clearInterval(tideTimer); tideTimer = null; $("tidePlay").textContent = "▶ Watch the tide come in"; return; }
    if (+slider.value >= +slider.max) slider.value = 0;
    $("tidePlay").textContent = "❚❚ Pause";
    tideTimer = setInterval(() => {
      slider.value = Math.min(+slider.max, +slider.value + 5);
      updateTide();
      if (+slider.value >= +slider.max) playTide();
    }, 120);
  }
  function fmtTime(min) { const t = 330 + min, hh = Math.floor(t / 60), mm = t % 60; return `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, "0")} ${hh >= 12 ? "p.m." : "a.m."}`; }
  function updateTide() {
    if (!tideApi) return;
    const m = +$("tide").value;
    tideApi.setTide(m);
    $("tideTime").textContent = fmtTime(m);
    let msg;
    if (m < 45) msg = "Low tide. The whole obstacle belt is out of the water. The naval bombardment is under way.";
    else if (m < 75) msg = "H-Hour (6:30 a.m.). The first wave lands at the edge of the water, 300–400 yards from the shingle. Engineers race to blow gaps in the obstacles.";
    else if (m < 150) msg = "The tide rises quickly. The outer obstacles (Belgian gates, posts) go under water, hiding their mines from later waves of landing craft.";
    else if (m < 250) msg = "Most of the obstacle belt is now under water. Landing craft must find the few cleared gaps, or risk the mines. The strip of open sand shrinks.";
    else msg = "Near high tide, the water reaches almost to the shingle. Soldiers, vehicles and wrecks are crammed into a narrow strip of beach.";
    $("tideMsg").textContent = msg;
  }
  function drawOmaha() {
    oSvg.replaceChildren();
    document.querySelectorAll("#omahaModes button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === state.omahaMode)));
    $("tideBox").hidden = state.omahaMode !== "section";
    $("omahaHelp").textContent = state.omahaMode === "section"
      ? "Click any part of the drawing to learn about it. Move the tide slider to see why the timing of H-Hour mattered."
      : "Click a sector, draw (exit), strongpoint (▲) or unit to learn about it.";
    if (state.omahaMode === "section") { tideApi = O.drawSection(oSvg, omahaPick); updateTide(); }
    else { tideApi = null; O.drawTop(oSvg, omahaPick); }
    oSvg.setAttribute("aria-label", state.omahaMode === "section" ? "Cross-section of the defenses at Omaha Beach" : "Omaha Beach from above: sectors, draws and strongpoints");
    if (state.omahaSel) markOmaha(state.omahaSel);
  }
  function markOmaha(id) {
    oSvg.querySelectorAll(".o-item.sel").forEach((e) => e.classList.remove("sel"));
    oSvg.querySelectorAll(`.o-item[data-id="${id}"]`).forEach((e) => e.classList.add("sel"));
  }
  function omahaPick(id) {
    state.omahaSel = id;
    markOmaha(id);
    oPanel.replaceChildren();
    const back = h("button", { type: "button", class: "btn ghost back", text: "← Omaha Beach overview" }, oPanel);
    back.addEventListener("click", () => { state.omahaSel = null; markOmaha(""); omahaOverview(); });
    renderInfo(oPanel, O.ALL[id]);
    if (state.omahaMode === "section") {
      const i = O.SECTION_ORDER.indexOf(id);
      if (i >= 0) {
        const nav = h("div", { class: "actions" }, oPanel);
        if (i > 0) h("button", { type: "button", class: "btn", text: "← " + O.DEF[O.SECTION_ORDER[i - 1]].name.split(" (")[0] }, nav).addEventListener("click", () => omahaPick(O.SECTION_ORDER[i - 1]));
        if (i < O.SECTION_ORDER.length - 1) h("button", { type: "button", class: "btn", text: O.DEF[O.SECTION_ORDER[i + 1]].name.split(" (")[0] + " →" }, nav).addEventListener("click", () => omahaPick(O.SECTION_ORDER[i + 1]));
      }
    }
    oPanel.scrollTop = 0;
    if (matchMedia("(max-width: 820px)").matches) oPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function omahaOverview() {
    oPanel.replaceChildren();
    renderInfo(oPanel, byId.omaha);
    const sec = h("section", { class: "brief" }, oPanel);
    h("h3", { text: "Omaha Beach, hour by hour" }, sec);
    const ol = h("ol", { class: "otimes" }, sec);
    for (const [t, txt] of O.TIMES) { const li = h("li", {}, ol); h("strong", { text: t + " " }, li); li.append(txt); }
    const st = h("button", { type: "button", class: "btn primary", text: "Start the tour of the defenses →" }, oPanel);
    st.addEventListener("click", () => { if (state.omahaMode !== "section") { state.omahaMode = "section"; drawOmaha(); } omahaPick(O.SECTION_ORDER[0]); });
  }
  function showOmaha() {
    if (!omahaBuilt) buildOmaha();
    drawOmaha();
    if (state.omahaSel) omahaPick(state.omahaSel); else omahaOverview();
  }

  // =====================================================================
  //  TIMELINE
  // =====================================================================
  function buildTimeline() {
    const root = $("timelineView");
    const wrapT = h("div", { class: "page" }, root);
    h("h1", { text: "Timeline" }, wrapT);
    h("p", { class: "lead", text: "Times on D-Day are those used by the Allies (British Double Summer Time), one hour ahead of German time in France. Many times are approximate." }, wrapT);
    const cols = h("div", { class: "tl-cols" }, wrapT);
    for (const [key, title] of [["dday", "D-Day, hour by hour"], ["campaign", "The Battle for Normandy, June 7 – August 25, 1944"]]) {
      const col = h("section", { class: "tl" }, cols);
      h("h2", { text: title }, col);
      const ol = h("ol", {}, col);
      for (const [t, name, txt, fid] of D.TIMELINE[key]) {
        const li = h("li", {}, ol);
        h("span", { class: "tl-time", text: t }, li);
        const body = h("div", { class: "tl-body" }, li);
        h("h3", { text: name }, body);
        h("p", { text: txt }, body);
        if (fid && byId[fid]) {
          const b = h("button", { type: "button", class: "btn small", text: "Show on map" }, body);
          b.addEventListener("click", () => showOnMap(fid, key === "campaign" ? "campaign" : "overview"));
        }
      }
    }
  }
  function showOnMap(fid, tab) {
    const f = byId[fid];
    if (f.omaha) { goOmaha(false); return; }
    setTab(tab, { keepView: true });
    state.layers.add(f.layer); applyLayers();
    select(fid);
    zoomToFeature(f, 0);
  }

  // =====================================================================
  //  QUIZ
  // =====================================================================
  function buildQuiz() {
    const root = $("quizView");
    root.replaceChildren();
    const page = h("div", { class: "page narrow" }, root);
    h("h1", { text: "Check your understanding" }, page);
    h("p", { class: "lead", text: "Answer each question. You'll see right away whether you were right, and why. Nothing is saved or sent anywhere." }, page);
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
            h("p", { text: `You finished with ${right} out of ${D.QUIZ.length}.` + (right >= 10 ? " Excellent work!" : right >= 7 ? " Good job. Review the ones you missed on the map." : " Explore the map and Omaha Beach, then try again.") }, done);
            h("button", { type: "button", class: "btn primary", text: "Try again" }, done).addEventListener("click", buildQuiz);
          }
        });
        return b;
      });
      card.appendChild(fb);
    });
  }

  // =====================================================================
  //  START
  // =====================================================================
  buildTimeline();
  buildQuiz();
  fit();
  setView(M.width / 2, M.height / 2, state.sFit);
  setTab("overview", { keepView: true });
  homeView(0);
  applyLayers();
})();
