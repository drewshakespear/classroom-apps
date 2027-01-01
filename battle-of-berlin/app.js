// The Battle of Berlin: interactive map (based on the Battle of the Bulge app). No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.BERLIN_MAP, D = window.BERLIN, FR = window.BERLIN_FRONTS, T = window.BERLIN_PAGES, SEC = window.BERLIN_SECTION, NS = "http://www.w3.org/2000/svg";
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

  // ---------- state ----------
  const state = { tab: "overview", layers: new Set(D.PRESETS.overview), selected: null, s: 1, tx: 0, ty: 0, sFit: 1, anim: null,
    step: 0, playTimer: null, plan: D.PLANMAPS[0].id, compare: new Set(), view: "heights", sideSel: null, mode: {}, metric: false, brief: false };
  const byId = {};
  D.FEATURES.forEach((f) => { byId[f.id] = f; });

  // =====================================================================
  //  MAP
  // =====================================================================
  const svg = $("map");
  const defs = s("defs", {}, svg);
  const world = s("g", { class: "world" }, svg);
  const gBase = s("g", {}, world), gShade = s("g", { class: "layer-battle" }, world), gWater = s("g", {}, world), gRoad = s("g", { class: "layer-transport" }, world), gBorder = s("g", { class: "layer-borders" }, world), gBorder2 = s("g", {}, world);
  const gLine = s("g", {}, world), gFront = s("g", { class: "layer-battle" }, world), gCompare = s("g", { class: "layer-battle" }, world), gBattle = s("g", { class: "layer-battle" }, world), gMark = s("g", {}, world);
  const scaled = []; // groups that keep a constant screen size: {g, x, y, minZ, maxZ, layer, label, labelZ}
  const featureEls = {};
  const addFE = (id, e) => { (featureEls[id] = featureEls[id] || []).push(e); return e; };
  const sideVar = (f) => `var(--s-${f.side || "nt"})`;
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
  // a map-scaled group that is only drawn between two zoom levels
  const between = (g, minZ, maxZ, layer) => { scaled.push({ g, minZ, maxZ, layer, fixed: true }); return g; };
  function lab(text, lon, lat, cls, minZ, layer, maxZ, rot) {
    const g = s("g", { class: "maplabel" + (layer ? " layer-" + layer : "") }, gMark), [x, y] = P(lon, lat);
    const label = s("text", { class: "lbl " + (cls || ""), "text-anchor": "middle", transform: rot ? `rotate(${rot})` : null, text }, g);
    scaled.push({ g, x, y, minZ: minZ || 0, maxZ, layer, label, rot, pr: 9 });
  }

  // ---- base map (from map.js): land, forest, hill shading, rivers, roads, railways, and Berlin with its streets
  s("rect", { x: 0, y: 0, width: M.width, height: M.height, class: "land" }, gBase);
  const picture = (b, parent, href) => s("image", { href, x: b[0], y: b[1], width: b[2] - b[0], height: b[3] - b[1], preserveAspectRatio: "none" }, parent);
  s("path", { d: M.town.map(poly).join(""), class: "town", "fill-rule": "evenodd" }, gBase);
  picture([0, 0, M.width, M.height], s("g", { class: "layer-forest", "aria-hidden": "true" }, gBase), "forest.webp");
  const gRelief = s("g", { class: "layer-relief", "aria-hidden": "true" }, gBase);
  picture([0, 0, M.width, M.height], gRelief, "relief.webp");
  const detail = picture(box(M.oder), gRelief);
  const gPark = between(s("g", {}, gBase), 4);
  s("path", { d: M.parks.map(poly).join(""), class: "park", "fill-rule": "evenodd" }, gPark);
  s("path", { d: M.streams.map(line).join(""), class: "stream" }, gWater);
  s("path", { d: M.rivers.map(line).join(""), class: "river" }, gWater);
  s("path", { d: M.water.map(poly).join(""), class: "water", "fill-rule": "evenodd" }, gWater);
  s("path", { d: M.cityWater.map(poly).join(""), class: "water", "fill-rule": "evenodd" }, between(s("g", {}, gWater), 2.5));
  s("path", { d: M.rail.map(line).join(""), class: "rail" }, between(s("g", {}, gRoad), 1.3));
  s("path", { d: M.roads.map(line).join(""), class: "road" }, gRoad);
  s("path", { d: M.minor.map(line).join(""), class: "street" }, between(s("g", {}, gRoad), 18));
  s("path", { d: M.major.map(line).join(""), class: "street major" }, between(s("g", {}, gRoad), 5));
  s("path", { d: M.stadtbahn.map(line).join(""), class: "rail city" }, between(s("g", {}, gRoad), 8));
  s("path", { d: M.berlin.map(poly).join(""), class: "citylimit" }, gBorder2);
  for (const c of ["border-halo", "border"]) s("path", { d: M.borders.map(line).join(""), class: c }, gBorder);
  for (const [t, lon, lat, cls, min, layer, max, rot] of D.LABELS) lab(t, lon, lat, cls, min, layer, max, rot);

  // ---- features
  for (const f of D.FEATURES) {
    const vis = { minZ: f.z || 0, maxZ: f.max, layer: f.layer, plan: f.plan };
    if (f.kind === "dline") {
      const all = (f.ring ? [M.ring] : f.lines.map(PL)), g = featGroup(f, gLine, "dline " + f.id);
      f.center = P(f.x, f.y);
      for (const c of ["dline-halo", "dline-line", "hitline"]) s("path", { d: all.map((l) => smooth(l, !!f.closed)).join(""), class: c }, g);
      scaled.push({ g, ...vis, fixed: true });
    } else if (f.kind === "unit") {
      f.center = P(f.x, f.y);
      if (f.to.length) {
        const ag = s("g", { class: "plan-moves layer-" + f.layer, "aria-hidden": "true" }, gLine);
        for (const t of f.to) for (const c of ["plan-halo", "plan-arrow"]) s("path", { d: smooth(PL(t), false), class: c + (f.dashed ? " dashed" : ""), style: c === "plan-arrow" ? `stroke:var(--s-${f.side})` : null, "marker-end": c === "plan-arrow" ? `url(#arrow-${f.side})` : null }, ag);
        scaled.push({ g: ag, ...vis, fixed: true });
        addFE(f.id, ag);
      }
      const g = featGroup(f, gMark, "marker k-unit"), [x, y] = f.center, c = sideVar(f);
      s("circle", { r: 19, class: "hit" }, g);
      s("rect", { x: -13, y: -8, width: 26, height: 17, class: "u-box", style: `stroke:${c}` }, g);
      const sym = { inf: "M-13 -8 L13 9 M13 -8 L-13 9", art: "", hq: "", air: "M-9 0.5 q4.5 -7 9 0 q4.5 7 9 0 q0 -4 -2 -5 M-9 0.5 q0 4 2 5", arm: "M-6 -4 h12 a4.5 4.5 0 0 1 0 9 h-12 a4.5 4.5 0 0 1 0 -9 Z", abn: "M-13 -8 L13 9 M13 -8 L-13 9 M-7 8.5 q3.5 -5 7 -1 q3.5 -4 7 1", cav: "M-13 9 L13 -8" }[f.type];
      if (sym) s("path", { d: sym, class: "u-sym", style: `stroke:${c}` }, g);
      if (f.type === "art") s("circle", { cy: 0.5, r: 3.5, style: `fill:${c}` }, g);
      if (f.type === "hq") { s("text", { y: 4.5, "text-anchor": "middle", class: "u-hq", style: `fill:${c}`, text: "HQ" }, g); }
      s("text", { y: -11, class: "u-size", "text-anchor": "middle", style: `fill:${c}`, text: f.size }, g);
      const pos = f.label || "right";
      const l = s("text", { x: pos === "right" ? 17 : pos === "left" ? -17 : 0, y: pos === "below" ? 22 : 5, class: "lbl mk-l unit-l", style: `fill:${c}`, "text-anchor": pos === "right" ? "start" : pos === "left" ? "end" : "middle", text: f.short }, g);
      scaled.push({ g, x, y, ...vis, label: l, labelZ: 0, pr: f.size.length > 3 ? 1 : 2, box: true });
    } else if (f.pts) {
      const pts = PL(f.pts), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      f.center = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      f.spread = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      for (const l of f.line2 || []) { const g = s("g", { class: "layer-" + f.layer }, gLine); s("path", { d: line(PL(l)), class: "ferry-line" }, g); scaled.push({ g, ...vis, fixed: true }); }
      pts.forEach(([x, y], i) => {
        const g = s("g", { class: "feat marker k-" + f.kind + " layer-" + f.layer, tabindex: i ? -1 : 0, role: "button", "aria-label": f.name }, gMark);
        hookClick(g, f); addFE(f.id, g);
        s("circle", { r: 12, class: "hit" }, g);
        icon(f.kind, g, f);
        scaled.push({ g, x, y, ...vis });
      });
    } else {
      const g = featGroup(f, gMark, "marker k-" + f.kind), [x, y] = f.center = P(f.x, f.y);
      s("circle", { r: 14, class: "hit" }, g);
      icon(f.kind, g, f);
      const mid = f.below || f.above;
      const off = f.kind === "place" ? 8 : 13;
      const l = s("text", { class: "lbl mk-l", x: mid ? 0 : f.left ? -off : off, y: f.below ? 20 : f.above ? -13 : 4, "text-anchor": mid ? "middle" : f.left ? "end" : "start", text: f.short || f.name }, g);
      scaled.push({ g, x, y, ...vis, label: l, labelZ: f.lz || 0, pr: f.pr || 5 });
    }
  }
  function icon(kind, g, f) {
    const c = sideVar(f), fill = { class: "m-fill", style: `fill:${c}` }, ln = { class: "m-line", style: `stroke:${c}` };
    switch (kind) {
      case "bridge": s("circle", { r: 9, class: "m-bg" }, g); s("path", { d: "M-7 2 H7 M-6 5 V-1 Q0 -7 6 -1 V5", ...ln }, g); break;
      case "tower": s("path", { d: "M-7 8 V-4 H-9 V-8 H-4 V-5 H-2 V-8 H2 V-5 H4 V-8 H9 V-4 H7 V8 Z", ...fill }, g); break;
      case "air": s("circle", { r: 9, class: "m-bg" }, g); s("path", { d: "M0 -7 L1.5 -2 L7 1 V3 L1.5 1.5 L1 5 L3 7 H-3 L-1 5 L-1.5 1.5 L-7 3 V1 L-1.5 -2 Z", style: `fill:${c}` }, g); break;
      case "gov": s("path", { d: "M-8 -3 L0 -9 L8 -3 Z M-7 6 H7 V8 H-7 Z M-6 -2 H-4 V5 H-6 Z M-1 -2 H1 V5 H-1 Z M4 -2 H6 V5 H4 Z", ...fill }, g); break;
      case "hq": s("rect", { x: -7, y: -7, width: 14, height: 10, ...fill }, g); s("path", { d: "M-7 -7 V9", ...ln }, g); break;
      case "ridge": s("circle", { r: 9, class: "m-bg" }, g); s("path", { d: "M-7 4 L-2 -5 L1 0 L3 -3 L7 4 Z", style: `fill:${c}` }, g); break;
      case "memorial": s("path", { d: "M0 -8 L7 0 L0 8 L-7 0 Z", ...fill }, g); break;
      case "place": s("circle", { r: 3.5, ...fill }, g); break;
      default: s("circle", { r: 7, ...fill }, g);
    }
  }

  // ---------- front lines ----------
  // Three areas: the Soviet and Polish armies (su), the Americans and British (al), and everything else, which Germany still held.
  const area = (r) => r.map((p) => poly(PL(p))).join(""), lines = (l) => l.map((p) => line(PL(p))).join("");
  function drawFront(id, oldId) {
    gShade.replaceChildren(); gFront.replaceChildren();
    if (!id) return;
    const F = FR[id];
    const ground = `M0 0H${M.width}V${M.height}H0Z`;
    s("path", { d: ground + area(F.su) + area(F.al), class: "ge-held", "fill-rule": "evenodd" }, gShade);
    s("path", { d: area(F.su), class: "su-held", "fill-rule": "evenodd" }, gShade);
    s("path", { d: area(F.al), class: "us-held", "fill-rule": "evenodd" }, gShade);
    if (oldId) s("path", { d: lines(FR[oldId].sl), class: "front-old" }, gFront);
    for (const [l, k] of [[F.wl, " west"], [F.sl, ""]]) for (const c of ["front-halo", "front-line"]) s("path", { d: lines(l), class: c + k }, gFront);
  }
  // colored lines for several dates at once (Map tab)
  function drawCompare() {
    gCompare.replaceChildren();
    if (state.tab !== "overview") return;
    D.COMPARE.forEach(([id], i) => {
      if (!state.compare.has(id)) return;
      const d = lines(FR[id].sl);
      s("path", { d, class: "front-halo" }, gCompare); s("path", { d, class: "cmp-line c" + i }, gCompare);
    });
  }

  // ---------- view transform ----------
  // "Level" describes how far in the map is, on any screen: 1 shows everything from the Elbe to the Oder on a laptop, about 7 all of Berlin, 60 the streets around the Reichstag.
  const LEVEL = 0.066, SMAX = LEVEL * 110;
  function size() { const r = svg.getBoundingClientRect(); return [r.width || 800, r.height || 600]; }
  function apply() {
    world.setAttribute("transform", `translate(${state.tx.toFixed(2)} ${state.ty.toFixed(2)}) scale(${state.s.toFixed(5)})`);
    const z = state.s / LEVEL, inv = 1 / state.s, onBattle = state.tab === "battle";
    svg.classList.toggle("near", z > 4);
    svg.classList.toggle("town-view", z > 3.6);
    svg.classList.toggle("close", z > 20);
    svg.classList.toggle("far", z < 1.3);
    for (const m of scaled) {
      const vis = z >= m.minZ && (m.maxZ === undefined || z < m.maxZ) && (!m.layer || state.layers.has(m.layer)) && !(m.skip && onBattle) && !(m.pr === 5 && m.quiet && state.tab === "plan") && (!m.plan || (state.tab === "plan" && m.plan === state.plan));
      m.g.style.display = vis ? "" : "none";
      if (!vis || m.fixed) continue;
      m.g.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${inv.toFixed(5)})`);
      if (m.label) m.label.style.display = z >= (m.labelZ || 0) || m.g.classList.contains("sel") ? "" : "none";
    }
    spreadLabels();
    if (z > 1.5 && !detail.hasAttribute("href")) detail.setAttribute("href", "relief-oder.webp"); // sharper hills, loaded when needed
    // scale bar: pick a round length that is 60–140 px on screen
    const per = (state.metric ? 1000 : 1609.34) / M.unitMeters * state.s;
    let n = 0.1;
    for (const c of [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100]) { n = c; if (c * per >= 60) break; }
    $("scaleBar").style.width = (n * per).toFixed(0) + "px";
    $("scaleTxt").textContent = state.metric ? `${n} km` : `${n} mile${n === 1 ? "" : "s"}`;
    $("zoomOut").disabled = state.s <= state.sFit * 1.001;
    $("zoomIn").disabled = state.s >= SMAX * 0.999;
  }
  // hide a name while it would cover another name or symbol. The symbol still works, and zooming in brings the name back
  function spreadLabels() {
    const [w, hh] = size();
    const at = (m, b) => { const x = m.x * state.s + state.tx, y = m.y * state.s + state.ty; return [x + b.x, y + b.y, x + b.x + b.width, y + b.y + b.height]; };
    const shown = scaled.filter((m) => m.label && m.g.style.display !== "none" && m.label.style.display !== "none").sort((a, b) => (b.g.classList.contains("sel") - a.g.classList.contains("sel")) || a.pr - b.pr);
    const taken = shown.filter((m) => m.pr < 9).map((m) => [m, at(m, m.box ? { x: -13, y: -15, width: 26, height: 24 } : m.battle ? { x: -11, y: -11, width: 22, height: 22 } : { x: -5, y: -5, width: 10, height: 10 })]);
    for (const m of shown) {
      if (!m.labelBox) { const b = m.label.getBBox(); if (!b.width) continue; m.labelBox = m.rot ? { x: -b.height / 2 - 6, y: -b.width / 2, width: b.height + 12, height: b.width } : { x: b.x, y: b.y + 2, width: b.width, height: b.height - 4 }; }
      const a = at(m, m.labelBox);
      if (a[2] < 0 || a[0] > w || a[3] < 0 || a[1] > hh) continue;
      const hit = taken.some(([o, b]) => o !== m && (!m.battle || o.battle) && a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
      if (hit && !m.g.classList.contains("sel")) m.label.style.display = "none"; else taken.push([m, a]);
    }
  }
  // the map fills the frame on wide screens; on phones the whole region can be seen at once. Leaves out the part where the battle controls cover the bottom
  function fit() { const [w, hh] = size(); const a = w / M.width, b = (hh - bottomPad()) / M.height; state.sFit = w < 700 ? Math.min(a, b) : Math.max(Math.min(a, b), Math.max(a, b) * 0.84); return state.sFit; }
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
    sc = Math.max(state.sFit, Math.min(SMAX, sc));
    state.s = sc;
    state.tx = w / 2 - (cx - 0) * sc;
    state.ty = hh / 2 - (cy - 0) * sc;
    clampPan(); apply();
  }
  const center = () => { const [w, hh] = size(); return [(w / 2 - state.tx) / state.s + 0, (hh / 2 - state.ty) / state.s + 0]; };
  function flyTo(cx, cy, sc, ms, done) {
    if (state.anim) cancelAnimationFrame(state.anim);
    const [x0, y0] = center(), s0 = state.s;
    sc = Math.max(state.sFit, Math.min(SMAX, sc));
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
    const ns = Math.max(state.sFit, Math.min(SMAX, state.s * f));
    const mx = (px - state.tx) / state.s, my = (py - state.ty) / state.s;
    state.s = ns; state.tx = px - mx * ns; state.ty = py - my * ns;
    clampPan(); apply();
  }
  const boxOf = (name) => box(D.VIEWS[name]);
  function homeView(ms) {
    if (state.tab === "battle") fitBox(...box(D.STEPS[state.step].view), ms);
    else if (state.tab === "plan") fitBox(...box(D.PLANMAPS.find((p) => p.id === state.plan).view), ms);
    else fitBox(...boxOf("region"), ms);
  }
  $("zoomIn").addEventListener("click", () => zoomBy(1.5));
  $("zoomOut").addEventListener("click", () => zoomBy(1 / 1.5));
  for (const [id, v] of [["zoomRegion", "region"], ["zoomOder", "oder"], ["zoomCity", "city"], ["zoomCenter", "center"]]) $(id).addEventListener("click", () => fitBox(...boxOf(v), 700));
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
  window.addEventListener("resize", () => { if ($("mapView").hidden) return; const [cx, cy] = center(); const k = state.s; fit(); setView(cx, cy, k); });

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
    const K = { overview: ["held", "free", "west", "front", "ring", "place", "gov", "bridge", "tower", "air", "ridge", "hq", "memorial", "limit", "forest", "rail"], plan: ["uge", "usu", "uus", "arm", "inf", "hqu", "size", "front", "ring"], battle: ["held", "free", "west", "front", "old", "mge", "msu", "mus", "limit", "forest"] };
    const NAMES = { place: "Town or place", ridge: "High ground", bridge: "Bridge", gov: "Government building", tower: "Flak tower", air: "Airport", hq: "Headquarters", memorial: "Memorial or cemetery", rail: "Railway", forest: "Forest", ring: "German defense line", limit: "City limits of Berlin",
      uge: "German unit", usu: "Soviet unit (Polish units have their own color)", uus: "American or British unit", arm: "Oval: tanks", inf: "Cross: infantry or mixed", hqu: "HQ: headquarters", size: "XX = division, XXX = corps, XXXX = army, XXXXX = army group or Soviet \"front\"", held: "Held by Germany", free: "Held by the Soviet and Polish armies", west: "Held by the Americans and British", front: "Front line", old: "Earlier front line", mge: "German move (dashed: planned or failed)", msu: "Soviet move (dashed: planned)", mus: "American or British move" };
    for (const k of K[state.tab]) {
      const li = h("li", {}, leg);
      if (/^(place|ridge|bridge|hq|memorial|gov|tower|air)$/.test(k)) { const v = s("svg", { viewBox: "-12 -12 24 24", class: "keyicon", "aria-hidden": "true" }, li); icon(k, v, { side: { hq: "ge", memorial: "cv", tower: "ge", gov: "ge" }[k] || "nt" }); }
      else h("i", { class: "sw k-" + k, "aria-hidden": "true" }, li);
      h("span", { text: NAMES[k] }, li);
    }
    h("p", { class: "small muted", text: "Front lines for April 15 and 25 are traced from a U.S. Army map. The other dates, and all lines inside Berlin, are estimates. Streets, roads and forests are modern." }, box);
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
    for (const p of (state.brief ? (f.text || []).slice(0, 1) : f.text || []).filter(Boolean)) h("p", { text: p }, parent);
    if (f.quote) { const bq = h("blockquote", {}, parent); h("p", { text: "“" + f.quote[0] + "”" }, bq); h("cite", { text: "— " + f.quote[1] }, bq); }
    if (f.know && !state.brief) { const k = h("div", { class: "know" }, parent); h("strong", { text: "Did you know? " }, k); k.append(f.know); }
  }
  function zoomRow(parent) {
    const row = h("div", { class: "seg wrap", role: "group", "aria-label": "Zoom to an area" }, parent);
    for (const [v, t] of [["region", "Elbe to Oder"], ["oder", "Seelow Heights"], ["city", "All of Berlin"], ["center", "City center"], ["quarter", "Reichstag"]]) h("button", { type: "button", text: t }, row).addEventListener("click", () => fitBox(...boxOf(v), 700));
  }
  function pickList(parent, title, list) {
    const sec = h("section", { class: "brief" }, parent);
    h("h3", { text: title }, sec);
    const ul = h("ul", { class: "pick" }, sec);
    for (const f of list) { const li = h("li", {}, ul); h("button", { type: "button", class: "linkbtn", text: f.name }, li).addEventListener("click", () => { select(f.id); zoomToFeature(f); }); }
  }
  function renderPlan() {
    const pm = D.PLANMAPS.find((p) => p.id === state.plan);
    h("h2", { text: "Battle plans & order of battle" }, panel);
    const row = h("div", { class: "seg wrap", role: "group", "aria-label": "Choose a plan" }, panel);
    for (const p of D.PLANMAPS) h("button", { type: "button", "aria-pressed": String(p === pm), text: p.name }, row).addEventListener("click", () => setPlan(p.id));
    h("h3", { class: "plan-t", text: pm.title }, panel);
    h("p", { class: "lead", text: pm.lead }, panel);
    const tg = h("div", { class: "toggles", role: "group", "aria-label": "Show or hide units" }, panel);
    for (const [id, side, t] of [["german", "ge", "German"], ["soviet", "su", "Soviet & Polish"], ["west", "us", "American & British"]]) {
      if (!D.FEATURES.some((f) => f.plan === pm.id && f.layer === id)) continue;
      const b = h("button", { type: "button", class: "toggle " + side, "aria-pressed": String(state.layers.has(id)), text: t }, tg);
      b.addEventListener("click", () => { if (state.layers.has(id)) state.layers.delete(id); else state.layers.add(id); applyLayers(); b.setAttribute("aria-pressed", String(state.layers.has(id))); const c = panel.querySelector(`.layers input[value="${id}"]`); if (c) c.checked = state.layers.has(id); });
    }
    for (const [t, x] of state.brief ? pm.points.slice(0, 2) : pm.points) { const d = h("div", { class: "tbox " + (/^German/.test(t) ? "t-ge" : /^Soviet/.test(t) ? "t-su" : /^American/.test(t) ? "t-us" : "t-ch") }, panel); h("h3", { text: t }, d); h("p", { text: x }, d); }
    for (const [side, t] of [["ge", "German units"], ["su", "Soviet units"], ["pl", "Polish units"], ["us", "American units"], ["uk", "British units"]]) { const l = D.FEATURES.filter((f) => f.plan === pm.id && f.side === side); if (l.length) pickList(panel, t, l); }
  }
  function setPlan(id) {
    state.plan = id;
    $("mapTitle").textContent = D.PLANMAPS.find((p) => p.id === id).title;
    if (state.selected) select(null); else showBriefing();
    drawFront(D.PLANMAPS.find((p) => p.id === id).front);
    apply(); homeView(700);
  }
  function renderCompare(parent) {
    const c = h("section", { class: "brief compare" }, parent);
    h("h3", { text: "Compare the front line over time" }, c);
    h("p", { class: "small muted", text: "The shaded map shows the night before the attack. Tick a date to draw the Soviet front line of that day on top." }, c);
    const ul = h("ul", { class: "cmp-list" }, c);
    D.COMPARE.forEach(([id, name, note], i) => {
      const lb = h("label", {}, h("li", {}, ul)), cb = h("input", { type: "checkbox", value: id }, lb);
      cb.checked = state.compare.has(id);
      cb.addEventListener("change", () => { if (cb.checked) state.compare.add(id); else state.compare.delete(id); drawCompare(); });
      h("i", { class: "sw cmp-sw c" + i, "aria-hidden": "true" }, lb);
      const t = h("span", {}, lb); h("strong", { text: name }, t); t.append(" " + note);
    });
  }
  function showBriefing() {
    panel.replaceChildren();
    if (state.tab === "battle") { renderStep(); return; }
    if (state.tab === "plan") { renderPlan(); buildLayerList(panel); panel.scrollTop = 0; return; }
    const B = T.BRIEF[state.tab];
    h("h2", { text: B.title }, panel);
    h("p", { class: "lead", text: B.lead }, panel);
    if (state.tab === "overview") {
      zoomRow(panel);
      const acts = h("div", { class: "actions" }, panel);
      h("button", { type: "button", class: "btn primary", text: "Start the battle, step by step →" }, acts).addEventListener("click", () => setTab("battle"));
      h("button", { type: "button", class: "btn", text: "See the battle plans" }, acts).addEventListener("click", () => setTab("plan"));
      renderCompare(panel);
    }
    for (const [title, paras] of B.sections) {
      const sec = h("section", { class: "brief" }, panel);
      h("h3", { text: title }, sec);
      const ul = h("ul", {}, sec);
      for (const p of state.brief ? paras.slice(0, 2) : paras) h("li", { text: p }, ul);
    }
    const F = D.FEATURES.filter((f) => f.layer === "places" || f.kind === "dline");
    for (const [t, kinds] of [["Places in Berlin", ["gov", "tower", "air", "bridge", "hq"]], ["Defense lines and high ground", ["dline", "ridge"]], ["Towns and other places", ["place", "memorial"]]]) pickList(panel, t, F.filter((f) => kinds.includes(f.kind)));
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
    if (f.kind === "unit") { fitBox(...box(D.PLANMAPS.find((p) => p.id === f.plan).view), ms === undefined ? 600 : ms); return; }
    const sc = f.spread ? Math.min(w, hh) / (f.spread * 1.35) : LEVEL * (f.go || 6);
    flyTo(x, y, Math.min(sc, LEVEL * 90), ms === undefined ? 600 : ms);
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
    drawFront(st.front, st.old);
    for (const [pts, side, dashed] of st.arrows) {
      s("path", { d: smooth(PL(pts), false), class: "battle-arrow halo" }, gBattle);
      s("path", { d: smooth(PL(pts), false), class: "battle-arrow" + (dashed ? " dashed" : ""), style: `stroke:var(--s-${side})`, "marker-end": `url(#arrow-${side})` }, gBattle);
    }
    // numbered event markers (kept at constant size)
    for (let k = scaled.length - 1; k >= 0; k--) if (scaled[k].battle) scaled.splice(k, 1);
    st.marks.forEach(([lon, lat, label, , side], k) => {
      const [x, y] = P(lon, lat);
      const g = s("g", { class: "bmark", tabindex: 0, role: "button", "aria-label": `${k + 1}: ${label}` }, gBattle);
      s("circle", { r: 11, class: "bmark-c" }, g);
      s("text", { y: 4, "text-anchor": "middle", class: "bmark-n", text: String(k + 1) }, g);
      const left = side ? side === "left" : lon > st.view[0] + (st.view[2] - st.view[0]) * 0.72;
      s("text", { x: left ? -15 : 15, y: 4, class: "lbl mk-l bmark-l", "text-anchor": left ? "end" : "start", text: label }, g);
      const go = (ev) => { ev.stopPropagation(); const li = document.querySelector(`#stepMarks li[data-k="${k}"]`); if (li) { li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash"); li.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" }); } };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(ev); } });
      scaled.push({ g, x, y, minZ: 0, layer: "battle", battle: true, label: g.lastChild, pr: 0 });
    });
    // on the battle map, leave out any place that a numbered marker already names
    const spots = st.marks.map(([lon, lat]) => P(lon, lat)), near = (st.view[2] - st.view[0]) * M.kx * 0.022;
    for (const m of scaled) if (!m.battle && m.label && m.pr > 0 && m.pr <= 5) m.skip = spots.some(([x, y]) => Math.hypot(x - m.x, y - m.y) < near);
    document.querySelectorAll("#stepper .chip").forEach((b) => { const i = +b.dataset.i, on = i === state.step; b.hidden = D.STEPS[i].phase !== st.phase; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "step" : "false"); });
    document.querySelectorAll("#stepper .phase").forEach((b) => { const on = b.dataset.p === st.phase; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "step" : "false"); });
    $("stepPrev").disabled = state.step === 0;
    $("stepNext").disabled = state.step === D.STEPS.length - 1;
    $("mapTitle").textContent = `${st.day} · ${st.title}`;
    const cur = document.querySelector("#stepper .chip.on");
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest", inline: "center", behavior: "auto" });
    apply();
  }
  // the opening sentence or two (at least 60 characters), for the "Short" reading setting; does not split after "Gen." etc.
  const firstSentences = (t) => { let out = ""; for (const p of t.split(/(?<=(?<!\b(?:Gen|Col|Adm|Maj|Lt|U\.S|St|No))[.!?]["”]?)\s+/)) { out += (out ? " " : "") + p; if (out.length >= 60) break; } return out; };
  function renderStep() {
    const st = D.STEPS[state.step], last = state.step === D.STEPS.length - 1;
    panel.replaceChildren();
    h("p", { class: "step-count", text: `${D.PHASES.find((p) => p.id === st.phase).name} · step ${state.step + 1} of ${D.STEPS.length}` }, panel);
    h("h2", { text: st.title }, panel);
    h("p", { class: "sub", text: st.date }, panel);
    const cut = (t) => (state.brief ? firstSentences(t) : t);
    const tbox = (cls, title) => { const d = h("div", { class: "tbox " + cls }, panel); h("h3", { text: title }, d); return d; };
    h("p", { text: cut(st.ge) }, tbox("t-ge", "Germany"));
    h("p", { text: cut(st.su) }, tbox("t-su", "The Soviets"));
    if (st.we && !state.brief) h("p", { text: st.we }, tbox("t-us", "The Western Allies"));
    const ch = tbox("t-ch", st.chT || "Challenges");
    for (const [t, x] of [["Germany: ", st.chGe], ["The Soviets: ", st.chSu]]) { const p = h("p", {}, ch); h("strong", { text: t }, p); p.append(cut(x)); }
    if (st.decide) {
      const d = h("section", { class: "decide" }, panel);
      h("h3", { text: "What would you do?" }, d);
      h("p", { text: st.decide.q }, d);
      const out = h("p", { class: "fb", "aria-live": "polite" });
      const btns = st.decide.options.map(([t, why]) => { const b = h("button", { type: "button", class: "choice", "aria-pressed": "false", text: t }, d); b.addEventListener("click", () => { btns.forEach((x) => { x.classList.toggle("picked", x === b); x.setAttribute("aria-pressed", String(x === b)); }); out.textContent = why; }); return b; });
      d.appendChild(out);
    }
    if (st.marks.length) {
      h("h3", { class: "onmap", text: "On the map" }, panel);
      const ol = h("ol", { class: "marks", id: "stepMarks" }, panel);
      st.marks.forEach(([, , label, text], k) => { const li = h("li", { "data-k": k }, ol); h("strong", { text: label + ". " }, li); li.append(text); });
    }
    const nav = h("div", { class: "actions" }, panel);
    if (state.step > 0) h("button", { type: "button", class: "btn", text: "← Previous" }, nav).addEventListener("click", () => goStep(state.step - 1));
    if (!last) h("button", { type: "button", class: "btn primary", text: "Next: " + D.STEPS[state.step + 1].title + " →" }, nav).addEventListener("click", () => goStep(state.step + 1));
    else h("button", { type: "button", class: "btn primary", text: "See the outcome →" }, nav).addEventListener("click", () => setTab("outcome"));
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
    const onMap = D.FEATURES.find((f) => f.view && f.view[0] === state.view && f.view[1] === id);
    if (onMap) h("button", { type: "button", class: "btn ghost", text: "Show on the map" }, sidePanel).addEventListener("click", () => { setTab("overview", { keepView: true }); select(onMap.id); zoomToFeature(onMap, 0); });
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
    for (const [n, side, t] of list) { const li = h("li", {}, ul); h("span", { class: "badge", style: `background:var(--s-${side})`, text: { ge: "Germany", su: "USSR", pl: "Poland", us: "U.S.", uk: "Britain" }[side] }, li); h("strong", { text: " " + n + ": " }, li); li.append(t); }
  }
  const list = (parent, items, tag) => { const ul = h(tag || "ul", {}, parent); for (const t of items) h("li", { text: t }, ul); return ul; };
  function buildContext() {
    const C = T.CONTEXT, page = h("div", { class: "page" }, $("contextView"));
    h("h1", { text: C.title }, page);
    h("p", { class: "lead", text: C.intro }, page);
    const grid = h("div", { class: "two" }, page), left = h("div", {}, grid), right = h("div", {}, grid);
    for (const [t, ps] of C.sections) section(left, t, ps);
    // small map of Europe
    const card = h("section", { class: "card" }, right);
    h("h2", { text: "Where was the front?" }, card);
    h("p", { class: "small muted", text: C.mapNote }, card);
    const W = 560, lon0 = -3, lon1 = 31, lat1 = 58, k = W / (lon1 - lon0), H = Math.round((lat1 - 43) * k * 1.55);
    const Q = ([lon, lat]) => [+((lon - lon0) * k).toFixed(1), +((lat1 - lat) * k * 1.55).toFixed(1)];
    const loc = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "locator", role: "img", "aria-label": "Map of Europe in mid-April 1945. The Soviets held everything east of the Oder and Neisse rivers, about 40 miles from Berlin. The Americans and British had reached the Elbe River. Germany held a strip in the middle, and parts of Norway, Denmark, the Netherlands, northern Italy and Czechoslovakia." }, card);
    s("rect", { width: W, height: H, class: "loc-sea" }, loc);
    s("path", { d: M.europe.map((r) => poly(r.map(Q))).join(""), class: "loc-land", "fill-rule": "evenodd" }, loc);
    const lm = s("marker", { id: "loc-ge", viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto" }, s("defs", {}, loc)); s("path", { d: "M0 0 L10 5 L0 10 Z", style: "fill:var(--s-su)" }, lm);
    for (const f of C.fronts) s("path", { d: smooth(f.map(Q), false), class: "loc-front" }, loc);
    for (const a of C.arrows) s("path", { d: smooth(a.map(Q), false), class: "loc-drive", "marker-end": "url(#loc-ge)" }, loc);
    for (const [t, lon, lat] of C.seas) { const [x, y] = Q([lon, lat]); s("text", { x, y, "text-anchor": "middle", class: "loc-small", text: t }, loc); }
    for (const [name, lon, lat, side, dx, dy] of C.places) {
      const [x, y] = Q([lon, lat]);
      s("circle", { cx: x, cy: y, r: side === "target" ? 7 : 4, class: "loc-dot " + side }, loc);
      s("text", { x: x + dx, y: y + dy, "text-anchor": dx < 0 ? "end" : "start", class: "loc-l" + (side === "target" ? " target" : ""), text: name }, loc);
    }
    const lg = h("p", { class: "legend-row small" }, card);
    for (const [cls, t] of [["ge", "Held by Germany"], ["su", "Held by the Soviets"], ["us", "Held by the Western Allies"], ["target", "Berlin"]]) { const sp = h("span", {}, lg); h("i", { class: "dot " + cls }, sp); sp.append(t); }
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
    const S = T.STRENGTH, page = h("div", { class: "page" }, $("strengthView"));
    h("h1", { text: "Comparing the two sides" }, page);
    h("p", { class: "lead", text: S.lead }, page);
    const c1 = h("section", { class: "card" }, page);
    h("h2", { text: "How the balance changed" }, c1);
    const seg = h("div", { class: "seg wrap", role: "group", "aria-label": "Choose a date" }, c1), body = h("div", { "aria-live": "polite" }, c1);
    const show = (m) => {
      body.replaceChildren();
      seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === m.id)));
      h("h3", { class: "plan-t", text: m.sub }, body);
      const g = h("div", { class: "two tight" }, body);
      for (const [t, ge, su] of m.rows) { const d = h("div", {}, g); h("h3", { class: "bar-h", text: t }, d); bars(d, [["Germany", ge, "ge"], ["Soviets", su, "su"]], Math.max(ge, su), about); }
      h("p", { class: "small muted", text: m.note }, body);
    };
    for (const m of S.moments) h("button", { type: "button", "data-id": m.id, text: m.name }, seg).addEventListener("click", () => show(m));
    show(S.moments[0]);
    const c2 = h("section", { class: "card" }, page);
    h("h2", { text: "Side by side" }, c2);
    table(c2, ["", "Germany", "Soviet and Polish armies"], S.rows);
    for (const [key, a, b] of [["adv", "German advantages", "Soviet advantages"], ["challenges", "German problems", "Soviet problems"]]) {
      const g2 = h("div", { class: "two" }, page);
      for (const [side, title] of [["ge", a], ["su", b]]) { const c = h("section", { class: "card adv " + side }, g2); h("h2", { text: title }, c); list(c, S[key][side]); }
    }
    const c4 = h("section", { class: "card" }, page);
    h("h2", { text: "Order of battle, April 16, 1945" }, c4);
    h("p", { class: "small muted", text: "Who commanded what. Only the main units are listed. A Soviet \"front\" was an army group. An army is made of corps, and a corps of divisions." }, c4);
    const g4 = h("div", { class: "two" }, c4);
    for (const side of ["ge", "su"]) {
      const [top, kids] = S.oob[side], b = h("div", { class: "oob " + side }, g4);
      h("p", { class: "oob-top", text: top }, b);
      const ul = h("ul", {}, b);
      for (const [n, subs] of kids) { const li = h("li", {}, ul); h("strong", { text: n }, li); if (subs.length) list(li, subs); }
    }
    for (const [n, x] of S.west) { const p = h("p", { class: "small" }, c4); h("strong", { text: n + " " }, p); p.append(x); }
    h("button", { type: "button", class: "btn primary", text: "See the units on the map →" }, c4).addEventListener("click", () => setTab("plan"));
    section(page, "Think about it", [S.think]);
  }
  function buildTactics() {
    const X = T.TACTICS, page = h("div", { class: "page" }, $("tacticsView"));
    h("h1", { text: "Tactics & challenges" }, page);
    h("p", { class: "lead", text: X.lead }, page);
    for (const row of [X.tactics, X.challenges]) {
      const g = h("div", { class: "two" }, page);
      for (const side of ["ge", "su"]) {
        const c = h("section", { class: "card adv " + side }, g);
        h("h2", { text: row[side].title }, c);
        for (const [t, x, ex] of row[side].items) { h("h3", { class: "tac-h", text: t }, c); h("p", { text: x }, c); if (ex) { const e = h("p", { class: "tac-ex" }, c); h("strong", { text: "Example: " }, e); e.append(ex); } }
      }
    }
    const w = h("section", { class: "card" }, page);
    h("h2", { text: "Three kinds of battle" }, w);
    table(w, ["Where", "The ground", "How it shaped the fighting"], X.ground);
    const r = h("section", { class: "card" }, page);
    h("h2", { text: "How a city block was taken" }, r);
    list(r, X.block, "ol");
    h("button", { type: "button", class: "btn primary", text: "See the street fight in the side view →" }, r).addEventListener("click", () => openSide("street"));
    section(page, "Think about it", [X.think]);
  }
  function buildOutcome() {
    const O = T.OUTCOME, page = h("div", { class: "page" }, $("outcomeView"));
    h("h1", { text: "Outcome" }, page);
    h("p", { class: "lead", text: O.lead }, page);
    const st = h("div", { class: "stats" }, page);
    for (const [n, t] of O.stats) { const c = h("div", { class: "stat" }, st); h("span", { class: "stat-n", text: n }, c); h("span", { class: "stat-t", text: t }, c); }
    const g0 = h("div", { class: "two" }, page), c1 = h("section", { class: "card" }, g0);
    h("h2", { text: "Military losses, April 16 – May 8" }, c1);
    bars(c1, O.lossBars, O.lossMax, about);
    h("p", { class: "small", text: O.lossNote }, c1);
    const c1b = h("section", { class: "card" }, g0);
    h("h2", { text: "Soviet and Polish losses in detail" }, c1b);
    table(c1b, O.suHead, O.suRows);
    h("p", { class: "small muted", text: O.suNote }, c1b);
    const g1 = h("div", { class: "two" }, page), c1c = h("section", { class: "card" }, g1), c1d = h("section", { class: "card" }, g1);
    h("h2", { text: "How fast did the front move?" }, c1c);
    bars(c1c, O.reach, 60, (v) => `${v} miles`);
    h("p", { class: "small muted", text: O.reachNote }, c1c);
    h("h2", { text: "The city" }, c1d);
    table(c1d, ["", "What is known"], O.city);
    section(page, "Civilians", O.civ).classList.add("civ");
    const c4 = h("section", { class: "card" }, page);
    h("h2", { text: "What it led to" }, c4);
    table(c4, ["", "Consequences"], O.results);
    const c4b = h("section", { class: "card" }, page);
    h("h2", { text: "Military lessons" }, c4b);
    table(c4b, ["", "What the battle showed"], O.lessons);
    const c7 = h("section", { class: "card" }, page);
    h("h2", { text: "Historians' debates" }, c7);
    for (const [q, a] of O.debate) { h("h3", { text: q }, c7); list(c7, a); }
    const c5 = h("section", { class: "card" }, page);
    h("h2", { text: "Voices from the battle" }, c5);
    for (const [who, q] of O.quotes) { const bq = h("blockquote", {}, c5); h("p", { text: "“" + q + "”" }, bq); h("cite", { text: "— " + who }, bq); }
    const c6 = h("section", { class: "card" }, page);
    h("h2", { text: "Discussion questions" }, c6);
    list(c6, O.questions, "ol");
  }
  function buildGuide() {
    const page = h("div", { class: "page narrow guide" }, $("guideView"));
    h("h1", { text: "Student guide: the Battle of Berlin" }, page);
    h("p", { class: "lead noprint", text: "Print this page, or copy the questions into your notebook, and answer them as you explore. Nothing is typed or saved here." }, page);
    h("button", { type: "button", class: "btn primary noprint", text: "Print this guide" }, page).addEventListener("click", () => window.print());
    let n = 0;
    for (const [title, tab, qs] of T.GUIDE) {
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
    const upd = () => { score.textContent = `Score: ${right} of ${answered} answered (${T.QUIZ.length} questions)`; };
    upd();
    T.QUIZ.forEach(([q, choices, ans, why], qi) => {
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
          if (answered === T.QUIZ.length) {
            const done = h("div", { class: "done" }, page);
            h("p", { text: `You finished with ${right} out of ${T.QUIZ.length}.` + (right >= 10 ? " Excellent work!" : right >= 7 ? " Good job. Review the ones you missed." : " Explore the map, the side view and the battle steps, then try again.") }, done);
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
  const MAP_TABS = new Set(["overview", "plan", "battle"]);
  const TITLES = { overview: "The front line on the night of April 15, 1945" };
  const views = { map: $("mapView"), side: $("sideView"), context: $("contextView"), strength: $("strengthView"), tactics: $("tacticsView"), outcome: $("outcomeView"), guide: $("guideView"), quiz: $("quizView"), sources: $("sourcesView") };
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
      drawCompare();
      if (tab === "battle") drawStep(); else { drawFront(tab === "plan" ? D.PLANMAPS.find((p) => p.id === state.plan).front : "d15"); gBattle.replaceChildren(); $("mapTitle").textContent = tab === "plan" ? D.PLANMAPS.find((p) => p.id === state.plan).title : TITLES[tab]; }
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
  buildTactics();
  buildOutcome();
  buildGuide();
  buildQuiz();
  fit();
  setView(M.width / 2, M.height / 2, state.sFit);
  const start = (location.hash || "").slice(1);
  setTab(MAP_TABS.has(start) || views[start] ? start : "overview", { keepView: true });
  homeView(0);
  // links such as #battle also work while the app is already open
  window.addEventListener("hashchange", () => {
    const tab = location.hash.slice(1);
    if (tab !== state.tab && (MAP_TABS.has(tab) || views[tab])) setTab(tab);
  });
})();
