/* The Eastern Front, 1914–1918: interactive map and timeline.
   Data: map-1914.js (EF_MAP), reference.js, fronts.js (EF_FRONTS), events-*.js (EF_EVENTS).
   Everything is built with createElement / textContent; nothing is stored or sent anywhere. */
(function () {
  "use strict";

  const MAP = window.EF_MAP;
  const CATS = window.EF_CATEGORIES;
  const TYPES = window.EF_TYPES;
  const NATIONS = window.EF_NATIONS;
  const FRONTS = window.EF_FRONTS;
  const CONTEXT = window.EF_CONTEXT;
  const EVENTS = window.EF_EVENTS.slice();

  const SVGNS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function sv(tag, attrs, parent) {
    const e = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  const clear = (node) => { while (node.firstChild) node.removeChild(node.firstChild); };

  // ------------------------------------------------------------------ dates and months
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const NMONTHS = 52; // August 1914 (0) to November 1918 (51)
  function parseDate(s) { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; }
  function monthIdx(s) { const { y, m } = parseDate(s); return Math.max(0, Math.min(NMONTHS - 1, (y - 1914) * 12 + (m - 8))); }
  function monthName(i) { const t = i + 7; return MONTHS[t % 12] + " " + (1914 + Math.floor(t / 12)); }
  function monthKey(i) { const t = i + 7; return (1914 + Math.floor(t / 12)) + "-" + String((t % 12) + 1).padStart(2, "0"); }
  function fmtDate(s) { const { y, m, d } = parseDate(s); return d + " " + MONTHS[m - 1] + " " + y; }
  function fmtRange(s, e) {
    if (!e || e === s) return fmtDate(s);
    const a = parseDate(s), b = parseDate(e);
    if (a.y === b.y && a.m === b.m) return a.d + "–" + b.d + " " + MONTHS[a.m - 1] + " " + a.y;
    if (a.y === b.y) return a.d + " " + MONTHS[a.m - 1] + " – " + b.d + " " + MONTHS[b.m - 1] + " " + a.y;
    return fmtDate(s) + " – " + fmtDate(e);
  }
  function shortRange(s, e) {
    const a = parseDate(s);
    if (!e || e === s) return a.d + " " + MON3[a.m - 1] + " " + a.y;
    const b = parseDate(e);
    if (a.y === b.y) return a.d + " " + MON3[a.m - 1] + " – " + b.d + " " + MON3[b.m - 1] + " " + b.y;
    return MON3[a.m - 1] + " " + a.y + " – " + MON3[b.m - 1] + " " + b.y;
  }
  function days(s, e) { return Math.round((Date.UTC(...ymd(e)) - Date.UTC(...ymd(s))) / 864e5) + 1; }
  function ymd(s) { const { y, m, d } = parseDate(s); return [y, m - 1, d]; }

  // ------------------------------------------------------------------ prepare data
  const catById = Object.fromEntries(CATS.map((c) => [c.id, c]));
  const typeById = Object.fromEntries(TYPES.map((t) => [t.id, t]));
  const natById = Object.fromEntries(NATIONS.map((n) => [n.id, n]));
  const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  EVENTS.forEach((ev, i) => {
    ev.ms = monthIdx(ev.s);
    ev.me = monthIdx(ev.e || ev.s);
    ev.year = parseDate(ev.s).y;
    ev.order = i;
    ev.cat = catById[ev.c] || CATS[0];
    ev.hay = norm([ev.n, ev.p, ev.d, ev.why, ev.res || "", ev.cmd || "", (ev.tags || []).join(" "), ev.cat.name, ev.cat.short, ev.year,
      (ev.na || []).map((n) => (natById[n] ? natById[n].name : "")).join(" ")].join(" | "));
    ev.hayName = norm(ev.n + " " + ev.p);
  });
  EVENTS.sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : a.order - b.order));
  const evById = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
  FRONTS.forEach((f, i) => { f.mi = monthIdx(f.date); f.i = i; });

  const YEAR_COLORS = { 1914: "#882d17", 1915: "#b88600", 1916: "#0a84c6", 1917: "#875692", 1918: "#3949ab" };

  // ------------------------------------------------------------------ state
  const state = {
    m: 0, snap: null, mode: "now", sel: null,
    cats: new Set(CATS.map((c) => c.id)), types: new Set(TYPES.map((t) => t.id)), nats: new Set(NATIONS.map((n) => n.id)), minSig: 1,
    layers: { front: true, prevfront: true, occupied: true, alliances: true, regions: true, frontier: false, modern: false, rivers: true, rivernames: true,
      cities: true, countries: true, eventlabels: false, grid: false, legend: true },
    style: "auto", colorBy: "cat", dotScale: 1, pulse: true, units: "km", speed: 1500, showContext: true,
    query: "", matches: null, playing: null, tour: null,
  };

  // ------------------------------------------------------------------ projection
  const DEG = Math.PI / 180;
  const K = MAP.width / ((MAP.lon1 - MAP.lon0) * DEG);
  const ym = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * DEG) / 2));
  const YTOP = ym(MAP.lat1);
  const proj = (lon, lat) => [(lon - MAP.lon0) * DEG * K, (YTOP - ym(lat)) * K];
  const unproj = (x, y) => [x / K / DEG + MAP.lon0, (2 * Math.atan(Math.exp(YTOP - y / K)) - Math.PI / 2) / DEG];
  const lineD = (pts) => pts.map((p, i) => { const [x, y] = proj(p[0], p[1]); return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }).join("");
  function haversine(a, b) {
    const R = 6371, dl = (b[1] - a[1]) * DEG, dn = (b[0] - a[0]) * DEG;
    const h = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * DEG) * Math.cos(b[1] * DEG) * Math.sin(dn / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const lineLen = (pts) => pts.reduce((s, p, i) => (i ? s + haversine(pts[i - 1], p) : 0), 0);
  const fmtDist = (km) => state.units === "km" ? Math.round(km).toLocaleString("en") + " km" : Math.round(km * 0.621371).toLocaleString("en") + " miles";

  // ------------------------------------------------------------------ build the base map
  const svg = $("map");
  const wrap = $("mapwrap");
  const defs = sv("defs", null, svg);
  function hatch(id, angle, cls) {
    const p = sv("pattern", { id, patternUnits: "userSpaceOnUse", width: 7, height: 7, patternTransform: "rotate(" + angle + ")" }, defs);
    sv("line", { x1: 0, y1: 0, x2: 0, y2: 7, class: cls }, p);
    return p;
  }
  hatch("hatchOcc", 45, "h-occ");
  hatch("hatchAllied", -45, "h-allied");
  const hatchStyle = el("style");
  hatchStyle.textContent = ".h-occ{stroke:var(--occ);stroke-width:2.2}.h-allied{stroke:var(--occ-fr);stroke-width:2.2}";
  defs.appendChild(hatchStyle);

  const world = sv("g", { id: "world" }, svg);
  sv("rect", { class: "sea", x: -5000, y: -5000, width: MAP.width + 10000, height: MAP.height + 10000 }, world);
  const gGrid = sv("g", { class: "grid-g" }, world);
  for (let lon = 10; lon <= 44; lon += 2) sv("path", { class: "grid", d: lineD([[lon, MAP.lat0], [lon, MAP.lat1]]) }, gGrid);
  for (let lat = 40; lat <= 60; lat += 2) sv("path", { class: "grid", d: lineD([[MAP.lon0, lat], [MAP.lon1, lat]]) }, gGrid);
  const gUnits = sv("g", null, world);
  const unitEls = {};
  for (const u of MAP.units) {
    const p = sv("path", { class: "unit", d: u.d, id: "u-" + u.id }, gUnits);
    const t = sv("title", null, p); t.textContent = u.name;
    unitEls[u.id] = p;
  }
  // clip paths: land held by the Central Powers is clipped to Russia (and to Romania once it is at war);
  // land held by Russia or Romania is clipped to Germany + Austria-Hungary
  const unitD = (id) => MAP.units.find((u) => u.id === id).d;
  const clipRU = sv("clipPath", { id: "clipRU" }, defs);
  sv("path", { d: unitD("ru") }, clipRU);
  const clipRO = sv("clipPath", { id: "clipRO" }, defs);
  sv("path", { d: unitD("ro") }, clipRO);
  const clipCP = sv("clipPath", { id: "clipCP" }, defs);
  ["de", "ah"].forEach((id) => sv("path", { d: unitD(id) }, clipCP));
  const gLakes = sv("g", null, world);
  for (const d of MAP.lakes) sv("path", { class: "lake", d }, gLakes);
  const gRivers = sv("g", null, world);
  for (const r of MAP.rivers) sv("path", { class: "river", d: r.d }, gRivers);
  const gModern = sv("path", { class: "modern", d: MAP.modern }, world);
  const gFrontier = sv("path", { class: "frontier", d: MAP.frontier1914d }, world);
  const gOcc = sv("g", null, world);
  const occRU = sv("path", { class: "occ", "clip-path": "url(#clipRU)", "fill-rule": "evenodd" }, gOcc);
  const occRO = sv("path", { class: "occ", "clip-path": "url(#clipRO)", "fill-rule": "evenodd" }, gOcc);
  const occCP = sv("path", { class: "occ-allied", "clip-path": "url(#clipCP)" }, gOcc);
  const prevFront = sv("path", { class: "prevfront" }, world);
  const gFront = sv("g", null, world);
  const frontGlow = sv("path", { class: "front-glow" }, gFront);
  const frontTeeth = sv("path", { class: "front-teeth" }, gFront);
  const frontLine = sv("path", { class: "front" }, gFront);
  const overlay = sv("g", { id: "overlay" }, svg);
  const gLabels = sv("g", null, overlay);
  const gEvents = sv("g", null, overlay);

  // ------------------------------------------------------------------ view (pan and zoom)
  const view = { k: 1, tx: 0, ty: 0, w: 800, h: 600 };
  let layoutView = null; // view at the last overlay layout
  function applyView(full) {
    world.setAttribute("transform", "translate(" + view.tx.toFixed(2) + " " + view.ty.toFixed(2) + ") scale(" + view.k.toFixed(5) + ")");
    if (full || !layoutView || layoutView.k !== view.k) scheduleLayout();
    else overlay.setAttribute("transform", "translate(" + (view.tx - layoutView.tx).toFixed(2) + " " + (view.ty - layoutView.ty).toFixed(2) + ")");
    updateScale();
  }
  let layoutPending = false;
  function scheduleLayout() {
    if (layoutPending) return;
    layoutPending = true;
    requestAnimationFrame(() => { layoutPending = false; layoutOverlay(); });
  }
  const minK = () => Math.min(view.w / MAP.width, view.h / MAP.height) * 0.9;
  function clampView() {
    view.k = Math.max(minK(), Math.min(40, view.k));
    const mw = MAP.width * view.k, mh = MAP.height * view.k;
    const padX = view.w * 0.5, padY = view.h * 0.5;
    view.tx = Math.min(padX, Math.max(view.w - mw - padX, view.tx));
    view.ty = Math.min(padY, Math.max(view.h - mh - padY, view.ty));
  }
  function fitBounds(lon0, lat0, lon1, lat1, animate) {
    const [x0, y1] = proj(lon0, lat0), [x1, y0] = proj(lon1, lat1);
    const k = Math.min(view.w / (x1 - x0), view.h / (y1 - y0));
    const target = { k, tx: view.w / 2 - ((x0 + x1) / 2) * k, ty: view.h / 2 - ((y0 + y1) / 2) * k };
    animateTo(target, animate);
  }
  function centerOn(lon, lat, k, animate) {
    const [x, y] = proj(lon, lat);
    k = k || view.k;
    animateTo({ k, tx: view.w / 2 - x * k, ty: view.h / 2 - y * k }, animate);
  }
  let anim = null;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animateTo(t, animate) {
    if (anim) cancelAnimationFrame(anim);
    if (!animate || reduceMotion) { Object.assign(view, t); clampView(); applyView(true); return; }
    const s = { k: view.k, tx: view.tx, ty: view.ty }, t0 = performance.now(), dur = 450;
    const step = (now) => {
      const f = Math.min(1, (now - t0) / dur), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      // interpolate the centre in map space so zoom feels natural
      const lk = Math.exp(Math.log(s.k) + (Math.log(t.k) - Math.log(s.k)) * e);
      const cs = [(view.w / 2 - s.tx) / s.k, (view.h / 2 - s.ty) / s.k], ct = [(view.w / 2 - t.tx) / t.k, (view.h / 2 - t.ty) / t.k];
      const cx = cs[0] + (ct[0] - cs[0]) * e, cy = cs[1] + (ct[1] - cs[1]) * e;
      view.k = lk; view.tx = view.w / 2 - cx * lk; view.ty = view.h / 2 - cy * lk;
      applyView(true);
      if (f < 1) anim = requestAnimationFrame(step); else { anim = null; clampView(); applyView(true); }
    };
    anim = requestAnimationFrame(step);
  }
  function zoomAt(factor, sx, sy) {
    const k = Math.max(minK(), Math.min(40, view.k * factor));
    const f = k / view.k;
    view.tx = sx - (sx - view.tx) * f; view.ty = sy - (sy - view.ty) * f; view.k = k;
    clampView(); applyView();
  }
  function resize() {
    const r = wrap.getBoundingClientRect();
    const cx = (view.w / 2 - view.tx) / view.k, cy = (view.h / 2 - view.ty) / view.k;
    view.w = Math.max(200, r.width); view.h = Math.max(200, r.height);
    svg.setAttribute("viewBox", "0 0 " + view.w + " " + view.h);
    if (resize.done) { view.tx = view.w / 2 - cx * view.k; view.ty = view.h / 2 - cy * view.k; clampView(); applyView(true); }
    resize.done = true;
  }
  const FRONT_BOX = [15.5, 43.6, 32.5, 58.6];
  const zoomFront = (a) => fitBounds(FRONT_BOX[0], FRONT_BOX[1], FRONT_BOX[2], FRONT_BOX[3], a);

  // pointer: drag to pan, pinch to zoom
  const pointers = new Map();
  let drag = null, moved = false, pinch = null;
  wrap.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".popup, .zoomctl, .legend, .tourbar, .cartouche")) return;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    moved = false;
    if (pointers.size === 1) drag = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
    else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: view.k };
      drag = null;
    }
  });
  window.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) {
      return;
    }
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const r = wrap.getBoundingClientRect();
      zoomAt((pinch.k * d) / pinch.d / view.k, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      moved = true;
    } else if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved) { moved = true; wrap.classList.add("dragging"); hideTooltip(); }
      view.tx = drag.tx + dx; view.ty = drag.ty + dy;
      clampView(); applyView();
    }
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) { drag = null; wrap.classList.remove("dragging"); if (moved) scheduleLayout(); }
  }
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);
  wrap.addEventListener("wheel", (e) => {
    if (e.target.closest(".popup, .legend")) return;
    e.preventDefault();
    const r = wrap.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0016)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  $("zoomIn").addEventListener("click", () => zoomAt(1.6, view.w / 2, view.h / 2));
  $("zoomOut").addEventListener("click", () => zoomAt(1 / 1.6, view.w / 2, view.h / 2));
  $("zoomFront").addEventListener("click", () => zoomFront(true));
  $("zoomEurope").addEventListener("click", () => fitBounds(10, 40.5, 44, 60.8, true));

  function updateScale() {
    const cy = (view.h / 2 - view.ty) / view.k;
    const lat = unproj(0, cy)[1];
    const kmPerPx = (6371 * Math.cos(lat * DEG)) / (K * view.k);
    const unitKm = state.units === "km" ? 1 : 1.609344;
    const perPx = kmPerPx / unitKm;
    const nice = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
    let len = nice[0];
    for (const n of nice) if (n / perPx <= 110) len = n;
    $("scaleBar").style.width = Math.round(len / perPx) + "px";
    $("scaleLbl").textContent = len + (state.units === "km" ? " km" : " mi");
  }

  // ------------------------------------------------------------------ alliances over time
  // Which side each country was on, with the date it changed (YYYY-MM).
  const ALLIANCE = {
    rs: [["allied"]], me: [["allied"]], ru: [["allied"], ["1918-03", "out"]], de: [["central"]], ah: [["central"]],
    ot: [["neutral"], ["1914-11", "central"]], it: [["neutral"], ["1915-05", "allied"]], bg: [["neutral"], ["1915-10", "central"]],
    ro: [["neutral"], ["1916-08", "allied"], ["1918-05", "out"], ["1918-11", "allied"]], gr: [["neutral"], ["1917-06", "allied"]],
  };
  function sideOf(id, mk) {
    const steps = ALLIANCE[id];
    if (!steps) return "neutral";
    let s = steps[0][0];
    for (const st of steps.slice(1)) if (mk >= st[0]) s = st[1];
    return s === "out" ? "neutral" : s;
  }
  function paintAlliances() {
    const mk = monthKey(state.m);
    for (const u of MAP.units) {
      const p = unitEls[u.id];
      p.classList.remove("allied", "central", "neutral", "occupiedland");
      p.classList.add(sideOf(u.id, mk));
    }
  }

  // ------------------------------------------------------------------ front line for the current month
  function snapsInMonth(m) { return FRONTS.filter((f) => f.mi === m); }
  function currentSnap() {
    const inMonth = snapsInMonth(state.m);
    if (state.snap && inMonth.includes(state.snap)) return state.snap;
    if (inMonth.length) return inMonth[inMonth.length - 1];
    let last = FRONTS[0];
    for (const f of FRONTS) if (f.mi <= state.m) last = f;
    return last;
  }
  // West of the line = held by the Central Powers; east of it = held by Russia (and Romania).
  // Each side is closed far off the map: south past the end of the line, then round to the north.
  function closePolys(snap) {
    const line = snap.line, a = line[0], b = line[line.length - 1];
    const sw = snap.sw || [[b[0], 39]];                       // how the closure leaves the line's south end
    const west = line.concat(sw, [[5, 39]], snap.nw || [[5, a[1]]]);
    const east = line.concat(sw, [[50, 39], [50, 62], [a[0], 62]]);
    let wd = lineD(west) + "Z";
    for (const p of snap.occ || []) wd += lineD(p) + "Z";     // extra areas the Central Powers held
    for (const h of snap.holes || []) wd += lineD(h) + "Z";   // areas inside their side they did not hold (even-odd fill)
    return [wd, lineD(east) + "Z"];
  }
  const allLines = (snap) => [snap.line].concat(snap.extra || []);
  function drawFront() {
    const snap = currentSnap();
    const d = allLines(snap).map(lineD).join("");
    frontLine.setAttribute("d", d);
    frontGlow.setAttribute("d", d);
    frontTeeth.setAttribute("d", d);
    const [west, east] = closePolys(snap);
    occRU.setAttribute("d", west);
    occRO.setAttribute("d", snap.ro ? west : "");
    occCP.setAttribute("d", east);
    const prev = snap.i > 0 ? FRONTS[snap.i - 1] : null;
    prevFront.setAttribute("d", prev ? allLines(prev).map(lineD).join("") : "");
    return { snap, prev };
  }

  // ------------------------------------------------------------------ which events are shown
  function passesFilters(ev) {
    return state.cats.has(ev.c) && state.types.has(ev.t) && ev.sig >= state.minSig && (ev.na || []).some((n) => state.nats.has(n));
  }
  function timeStatus(ev) {
    if (state.mode === "all") return "now";
    if (ev.ms <= state.m && ev.me >= state.m) return "now";
    if (state.mode === "sofar" && ev.me < state.m) return "past";
    return null;
  }
  function visibleEvents() {
    const out = [];
    for (const ev of EVENTS) {
      const st = timeStatus(ev);
      if ((st && passesFilters(ev)) || ev === state.sel) out.push([ev, st || "now"]);
    }
    return out;
  }
  function colorOf(ev) { return state.colorBy === "year" ? YEAR_COLORS[ev.year] : ev.cat.color; }
  const SIZE = { 1: 5.2, 2: 6.8, 3: 8.8 };

  function shapeEl(type, r, color, parent) {
    const shape = typeById[type] ? typeById[type].shape : "circle";
    const a = { class: "shape", fill: color };
    let n;
    if (shape === "circle") n = sv("circle", Object.assign(a, { r }), parent);
    else if (shape === "circle2") {
      n = sv("circle", Object.assign(a, { r: r * 1.08 }), parent);
      sv("circle", { r: r * 0.36, fill: "var(--dot-stroke)", "pointer-events": "none" }, parent);
    } else if (shape === "square") { const s = r * 0.9; n = sv("rect", Object.assign(a, { x: -s, y: -s, width: 2 * s, height: 2 * s }), parent); }
    else if (shape === "diamond") { const s = r * 1.25; n = sv("path", Object.assign(a, { d: `M0 ${-s}L${s} 0L0 ${s}L${-s} 0Z` }), parent); }
    else if (shape === "triangle") { const s = r * 1.25; n = sv("path", Object.assign(a, { d: `M0 ${-s}L${s * 0.95} ${s * 0.7}L${-s * 0.95} ${s * 0.7}Z` }), parent); }
    else if (shape === "hexagon") {
      const pts = []; for (let i = 0; i < 6; i++) pts.push((r * 1.1 * Math.cos((i * Math.PI) / 3)).toFixed(2) + " " + (r * 1.1 * Math.sin((i * Math.PI) / 3)).toFixed(2));
      n = sv("path", Object.assign(a, { d: "M" + pts.join("L") + "Z" }), parent);
    } else if (shape === "star") {
      const pts = []; const R = r * 1.45, ri = R * 0.47;
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? ri : R, an = -Math.PI / 2 + (i * Math.PI) / 5; pts.push((rr * Math.cos(an)).toFixed(2) + " " + (rr * Math.sin(an)).toFixed(2)); }
      n = sv("path", Object.assign(a, { d: "M" + pts.join("L") + "Z" }), parent);
    }
    return n;
  }

  // ------------------------------------------------------------------ overlay layout (labels and dots, in screen pixels)
  const RIVER_LABELS = [["Vistula", 19.6, 52.72], ["Vistula", 21.55, 51.85], ["Bug", 23.45, 52.35], ["Narew", 21.6, 53.05], ["San", 22.25, 50.38],
    ["Dniester", 27.0, 48.3], ["Dniester", 24.6, 49.32], ["Neman", 23.6, 55.12], ["Daugava", 26.9, 56.0], ["Pripyat", 27.6, 52.18], ["Dnieper", 30.75, 51.6],
    ["Dnieper", 34.0, 47.9], ["Danube", 25.0, 43.55], ["Danube", 18.65, 46.2], ["Prut", 27.95, 46.95], ["Siret", 27.0, 46.6], ["Bzura", 19.75, 52.08],
    ["Dunajec", 20.62, 49.85], ["Styr", 25.85, 51.45], ["Stokhid", 25.25, 51.5], ["Pilica", 20.15, 51.38], ["Wieprz", 22.75, 51.55], ["Oder", 16.4, 52.0],
    ["Strypa", 25.22, 49.3], ["Zbruch", 26.38, 49.2], ["Biebrza", 22.9, 53.65], ["Rawka", 20.5, 51.85], ["Nida", 20.2, 50.6], ["Southern Bug", 29.6, 48.9],
    ["Don", 40.4, 48.2], ["Desna", 32.3, 51.85], ["Olt", 24.3, 44.6], ["Neris", 25.0, 54.92], ["Zolota Lypa", 24.72, 49.15]];
  let evPos = new Map();
  function layoutOverlay() {
    layoutView = { k: view.k, tx: view.tx, ty: view.ty };
    overlay.removeAttribute("transform");
    clear(gLabels); clear(gEvents);
    const S = (lon, lat) => { const [x, y] = proj(lon, lat); return [x * view.k + view.tx, y * view.k + view.ty]; };
    const onScreen = (p, m) => p[0] > -m && p[0] < view.w + m && p[1] > -m && p[1] < view.h + m;
    const boxes = [];
    const fits = (b) => !boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const zoomLevel = view.k * (MAP.width / 2000); // about 1 = whole map shown in 2000 px (the front fills about 1,000 px at 1)

    // event dots first (they win over labels)
    const vis = visibleEvents();
    const placed = [];
    const ordered = vis.slice().sort((a, b) => b[0].sig - a[0].sig || (a[1] === "now" ? -1 : 1));
    evPos = new Map();
    for (const [ev, st] of ordered) {
      const p0 = S(ev.lon, ev.lat);
      if (!onScreen(p0, 60)) continue;
      const r = SIZE[ev.sig] * state.dotScale;
      let p = p0.slice();
      const minD = (q, rr) => placed.every((o) => Math.hypot(o.p[0] - q[0], o.p[1] - q[1]) >= o.r + rr + 2);
      if (!minD(p, r)) {
        let found = false;
        for (let ring = 1; ring <= 6 && !found; ring++) {
          const dist = ring * (r + 5);
          const n = 6 + ring * 4;
          for (let i = 0; i < n; i++) {
            const an = (i / n) * Math.PI * 2 - Math.PI / 2;
            const q = [p0[0] + Math.cos(an) * dist, p0[1] + Math.sin(an) * dist];
            if (minD(q, r)) { p = q; found = true; break; }
          }
        }
      }
      placed.push({ ev, st, p, p0, r });
    }
    // leader lines for moved dots, then the dots (old events underneath)
    for (const o of placed) {
      if (Math.hypot(o.p[0] - o.p0[0], o.p[1] - o.p0[1]) > 2) {
        sv("line", { x1: o.p0[0], y1: o.p0[1], x2: o.p[0], y2: o.p[1], stroke: "var(--label)", "stroke-width": 1, opacity: 0.55 }, gEvents);
        sv("circle", { cx: o.p0[0], cy: o.p0[1], r: 1.8, fill: "var(--label)", opacity: 0.7 }, gEvents);
      }
    }
    placed.sort((a, b) => (a.st === b.st ? a.ev.sig - b.ev.sig : a.st === "past" ? -1 : 1));
    for (const o of placed) {
      const ev = o.ev;
      const g = sv("g", { class: "ev" + (o.st === "past" ? " past" : ""), transform: `translate(${o.p[0].toFixed(1)} ${o.p[1].toFixed(1)})`,
        tabindex: 0, role: "button", "aria-label": ev.n + ", " + fmtRange(ev.s, ev.e) + ". " + ev.cat.name }, gEvents);
      g.dataset.id = ev.id;
      if (state.matches) g.classList.add(state.matches.has(ev.id) ? "match" : "dim");
      if (ev === state.sel) g.classList.add("sel");
      if (state.pulse && state.mode !== "all" && ev.ms === state.m && o.st === "now" && ev.sig >= 3)
        sv("circle", { class: "pulse", r: o.r + 1, stroke: colorOf(ev) }, g);
      shapeEl(ev.t, o.r, colorOf(ev), g);
      boxes.push([o.p[0] - o.r, o.p[1] - o.r, o.p[0] + o.r, o.p[1] + o.r]);
      evPos.set(ev.id, o.p);
    }
    // event labels
    if (state.layers.eventlabels) {
      for (const o of placed.slice().sort((a, b) => b.ev.sig - a.ev.sig)) {
        if (o.st === "past" && o.ev !== state.sel) continue;
        const txt = o.ev.n.replace(/ \(.*\)$/, "");
        const w = txt.length * 6.2, x = o.p[0] + o.r + 4, y = o.p[1] + 4;
        const b = [x, y - 11, x + w, y + 3];
        if (!fits(b)) continue;
        boxes.push(b);
        const t = sv("text", { class: "lbl-event", x, y }, gLabels); t.textContent = txt;
      }
    }
    // country and region labels
    if (state.layers.countries) {
      for (const [name, lon, lat, k] of window.EF_LABELS) {
        if (k === 3 && zoomLevel < 0.9) continue;
        const p = S(lon, lat);
        if (!onScreen(p, 80)) continue;
        const cls = "lbl-country k" + k;
        const w = name.length * (k === 1 ? 10.5 : 8.5);
        const b = [p[0] - w / 2, p[1] - 10, p[0] + w / 2, p[1] + 4];
        if (!fits(b)) continue;
        boxes.push(b);
        const t = sv("text", { class: cls, x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
      }
      if (state.layers.regions && zoomLevel >= 0.95) {
        for (const [name, lon, lat] of window.EF_REGIONS) {
          const p = S(lon, lat);
          if (!onScreen(p, 80)) continue;
          const w = name.length * 7.4;
          const b = [p[0] - w / 2, p[1] - 9, p[0] + w / 2, p[1] + 3];
          if (!fits(b)) continue;
          boxes.push(b);
          const t = sv("text", { class: "lbl-region", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
        }
      }
      for (const [name, lon, lat] of window.EF_SEAS) {
        const p = S(lon, lat);
        if (!onScreen(p, 50)) continue;
        const t = sv("text", { class: "lbl-sea", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
      }
    }
    if (state.layers.modern && zoomLevel >= 0.7) {
      for (const [name, lon, lat] of window.EF_MODERN) {
        const p = S(lon, lat);
        if (!onScreen(p, 60)) continue;
        const w = name.length * 7.2;
        const b = [p[0] - w / 2, p[1] - 9, p[0] + w / 2, p[1] + 3];
        if (!fits(b)) continue;
        boxes.push(b);
        const t = sv("text", { class: "lbl-modern", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
      }
    }
    if (state.layers.rivers && state.layers.rivernames && zoomLevel >= 1.5) {
      for (const [name, lon, lat] of RIVER_LABELS) {
        const p = S(lon, lat);
        if (!onScreen(p, 20)) continue;
        const w = name.length * 6;
        const b = [p[0] - w / 2, p[1] - 9, p[0] + w / 2, p[1] + 3];
        if (!fits(b)) continue;
        boxes.push(b);
        const t = sv("text", { class: "lbl-river", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
      }
    }
    if (state.layers.cities) {
      const minRank = zoomLevel < 0.55 ? 1 : zoomLevel < 0.95 ? 2 : zoomLevel < 1.7 ? 3 : 4;
      const places = window.EF_PLACES.filter((p) => p[3] <= minRank).sort((a, b) => a[3] - b[3]);
      for (const [name, lon, lat, k] of places) {
        const p = S(lon, lat);
        if (!onScreen(p, 10)) continue;
        const fs = k === 1 ? 13.5 : k === 4 ? 11 : 12;
        const w = name.length * fs * 0.55;
        const dotB = [p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3];
        let b = [p[0] + 5, p[1] - fs + 3, p[0] + 5 + w, p[1] + 4], anchor = "start", x = p[0] + 5;
        if (!fits(b)) { b = [p[0] - 5 - w, p[1] - fs + 3, p[0] - 5, p[1] + 4]; anchor = "end"; x = p[0] - 5; }
        if (!fits(b) || !fits(dotB)) continue;
        boxes.push(b, dotB);
        sv("circle", { class: "city-dot k" + k, cx: p[0], cy: p[1], r: k === 1 ? 3.4 : 2.4 }, gLabels);
        const t = sv("text", { class: "lbl-city k" + k, x, y: p[1] + 4, "text-anchor": anchor }, gLabels); t.textContent = name;
      }
    }
    if (!$("popup").hidden && state.sel) positionPopup();
  }

  // ------------------------------------------------------------------ tooltip and popup
  const tooltip = $("tooltip");
  function showTooltip(ev, p) {
    clear(tooltip);
    tooltip.append(document.createTextNode(ev.n));
    tooltip.append(el("small", null, shortRange(ev.s, ev.e) + " · " + ev.cat.short));
    tooltip.hidden = false;
    const w = tooltip.offsetWidth;
    let x = p[0] + 12, y = p[1] - 10 - tooltip.offsetHeight;
    if (x + w > view.w - 6) x = p[0] - 12 - w;
    if (y < 4) y = p[1] + 14;
    tooltip.style.left = x + "px"; tooltip.style.top = y + "px";
  }
  function hideTooltip() { tooltip.hidden = true; }
  gEvents.addEventListener("pointerover", (e) => {
    const g = e.target.closest(".ev");
    if (!g || drag && moved) return;
    const ev = evById[g.dataset.id], p = evPos.get(ev.id);
    if (p && ($("popup").hidden || state.sel !== ev)) showTooltip(ev, [p[0] + (view.tx - layoutView.tx), p[1] + (view.ty - layoutView.ty)]);
  });
  gEvents.addEventListener("pointerout", (e) => { if (e.target.closest(".ev")) hideTooltip(); });
  gEvents.addEventListener("click", (e) => {
    const g = e.target.closest(".ev");
    if (!g || moved) return;
    hideTooltip();
    selectEvent(evById[g.dataset.id], { popup: true, pan: false });
  });
  gEvents.addEventListener("keydown", (e) => {
    const g = e.target.closest(".ev");
    if (!g || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    selectEvent(evById[g.dataset.id], { popup: true, pan: false, focusPanel: false });
  });

  const popup = $("popup");
  function openPopup(ev) {
    $("popTag").textContent = ev.cat.short + " · " + typeById[ev.t].name;
    $("popTag").style.background = colorOf(ev);
    $("popTitle").textContent = ev.n;
    $("popDate").textContent = fmtRange(ev.s, ev.e) + " · " + ev.p;
    $("popDesc").textContent = ev.d;
    popup.hidden = false;
    positionPopup();
  }
  function positionPopup() {
    const ev = state.sel;
    if (!ev) return;
    const [x0, y0] = proj(ev.lon, ev.lat);
    let p = evPos.get(ev.id);
    p = p ? [p[0] + (view.tx - (layoutView ? layoutView.tx : view.tx)), p[1] + (view.ty - (layoutView ? layoutView.ty : view.ty))] : [x0 * view.k + view.tx, y0 * view.k + view.ty];
    const w = popup.offsetWidth, h = popup.offsetHeight;
    let x = p[0] + 16, y = p[1] - h / 2;
    if (x + w > view.w - 8) x = p[0] - 16 - w;
    if (x < 8) { x = Math.max(8, Math.min(view.w - w - 8, p[0] - w / 2)); y = p[1] + 18; if (y + h > view.h - 8) y = p[1] - 18 - h; }
    y = Math.max(8, Math.min(view.h - h - 8, y));
    popup.style.left = x + "px"; popup.style.top = y + "px";
  }
  function closePopup() { popup.hidden = true; }
  $("popClose").addEventListener("click", () => { closePopup(); });
  $("popMore").addEventListener("click", () => {
    closePopup();
    showEventPanel(state.sel);
    const panel = $("panel");
    if (window.matchMedia("(max-width: 980px)").matches) panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    $("evTitle").setAttribute("tabindex", "-1"); $("evTitle").focus({ preventScroll: true });
  });

  // ------------------------------------------------------------------ the side panel
  function evButton(ev, extra) {
    const li = el("li");
    const b = el("button");
    b.type = "button";
    const sw = el("span", "swatch"); sw.style.background = colorOf(ev);
    const txt = el("span");
    txt.append(el("span", "ev-name", ev.n), el("span", "ev-meta", shortRange(ev.s, ev.e) + " · " + (extra || ev.p)));
    b.append(sw, txt);
    b.addEventListener("click", () => selectEvent(ev, { popup: true, pan: true }));
    li.append(b);
    return li;
  }
  function renderMonthPanel(info) {
    $("pKicker").textContent = "Month " + (state.m + 1) + " of " + NMONTHS + " of the war in the east";
    $("pMonth").textContent = monthName(state.m);
    const { snap } = info;
    const sameMonth = snap.mi === state.m;
    $("pFrontLabel").textContent = (sameMonth ? "Front line on " : "Front line unchanged since ") + fmtDate(snap.date) + ": " + snap.label;
    $("pFrontNote").textContent = sameMonth ? snap.note : "No large change to the front line this month. Fighting, raids and shelling went on all along it.";
    $("pFrontLen").textContent = snap.i > 0
      ? "Length of the front line as drawn: about " + fmtDist(allLines(snap).reduce((t, l) => t + lineLen(l), 0)) + "."
      : "Length of the border as drawn: about " + fmtDist(lineLen(snap.line)) + ".";
    const list = $("pList"), ongoing = $("pOngoing");
    clear(list); clear(ongoing);
    const starting = EVENTS.filter((e) => e.ms === state.m && passesFilters(e));
    const cont = EVENTS.filter((e) => e.ms < state.m && e.me >= state.m && passesFilters(e));
    $("pCount").textContent = starting.length;
    if (!starting.length) list.append(el("li", "empty", hiddenCount(state.m) ? "No events match your filters this month." : "No major events began this month."));
    for (const ev of starting) list.append(evButton(ev));
    $("pOngoingWrap").hidden = !cont.length;
    for (const ev of cont) ongoing.append(evButton(ev, "began " + MON3[parseDate(ev.s).m - 1] + " " + ev.year));
    const ctx = $("pContext");
    clear(ctx);
    const items = state.showContext ? CONTEXT.filter((c) => monthIdx(c.s) === state.m) : [];
    $("pContextWrap").hidden = !items.length;
    for (const c of items) {
      const li = el("li");
      const t = el("time", null, fmtDate(c.s)); t.setAttribute("datetime", c.s);
      li.append(t, document.createTextNode(c.n));
      ctx.append(li);
    }
  }
  function hiddenCount(m) { return EVENTS.filter((e) => e.ms === m && !passesFilters(e)).length; }

  function fact(dl, k, v) { if (!v) return; dl.append(el("dt", null, k), el("dd", null, v)); }
  function showEventPanel(ev) {
    if (!ev) return;
    $("monthView").hidden = true;
    $("eventView").hidden = false;
    $("evCat").textContent = ev.cat.name;
    $("evCat").style.background = colorOf(ev);
    $("evHead").style.borderTopColor = colorOf(ev);
    $("evTitle").textContent = ev.n;
    const len = ev.e && ev.e !== ev.s ? " (" + days(ev.s, ev.e) + " days)" : "";
    $("evDate").textContent = fmtRange(ev.s, ev.e) + len;
    const dl = $("evFacts"); clear(dl);
    fact(dl, "Place", ev.p);
    fact(dl, "Type", typeById[ev.t].name);
    fact(dl, "Nations", (ev.na || []).map((n) => natById[n] ? natById[n].name.replace(/ \(.*\)/, "") : n).join(", "));
    fact(dl, "Commanders", ev.cmd);
    fact(dl, "Result", ev.res);
    fact(dl, "Casualties", ev.cas ? ev.cas + " (approx.)" : "");
    $("evDesc").textContent = ev.d;
    $("evWhy").textContent = ev.why;
    const tags = $("evTags"); clear(tags);
    for (const t of ev.tags || []) {
      const b = el("button", "tag", "#" + t); b.type = "button";
      b.title = "Search for " + t;
      b.addEventListener("click", () => { $("search").value = t; runSearch(t, true); $("search").focus(); });
      tags.append(b);
    }
    const list = navList();
    const i = list.indexOf(ev);
    $("evPrev").disabled = i <= 0;
    $("evNext").disabled = i < 0 || i >= list.length - 1;
  }
  function showMonthPanel() {
    $("eventView").hidden = true;
    $("monthView").hidden = false;
  }
  const navList = () => EVENTS.filter((e) => passesFilters(e) || e === state.sel);
  $("backBtn").addEventListener("click", () => { deselect(); });
  $("evPrev").addEventListener("click", () => { const l = navList(), i = l.indexOf(state.sel); if (i > 0) selectEvent(l[i - 1], { popup: true, pan: true }); });
  $("evNext").addEventListener("click", () => { const l = navList(), i = l.indexOf(state.sel); if (i >= 0 && i < l.length - 1) selectEvent(l[i + 1], { popup: true, pan: true }); });
  $("evZoom").addEventListener("click", () => { if (state.sel) centerOn(state.sel.lon, state.sel.lat, Math.max(view.k, 3.2 * (2000 / MAP.width)), true); });

  // ------------------------------------------------------------------ selection
  function selectEvent(ev, opts) {
    opts = opts || {};
    state.sel = ev;
    if (!(ev.ms <= state.m && ev.me >= state.m) && state.mode !== "all") setMonth(ev.ms, { keepSel: true });
    showEventPanel(ev);
    updateHash();
    if (opts.pan) {
      const [x, y] = proj(ev.lon, ev.lat);
      const sx = x * view.k + view.tx, sy = y * view.k + view.ty;
      if (view.k < 1.0 * (2000 / MAP.width) || sx < 60 || sx > view.w - 60 || sy < 60 || sy > view.h - 60) centerOn(ev.lon, ev.lat, Math.max(view.k, 1.6 * (2000 / MAP.width)), true);
    }
    layoutOverlay();
    if (opts.popup) openPopup(ev);
  }
  function deselect() {
    state.sel = null;
    closePopup();
    showMonthPanel();
    updateHash();
    layoutOverlay();
  }

  // ------------------------------------------------------------------ month changes
  function setMonth(m, opts) {
    opts = opts || {};
    state.m = Math.max(0, Math.min(NMONTHS - 1, m));
    if (!opts.keepSnap) state.snap = null;
    $("slider").value = state.m;
    $("slider").setAttribute("aria-valuetext", monthName(state.m));
    if (!opts.keepSel && state.sel && !(state.sel.ms <= state.m && state.sel.me >= state.m) && state.mode === "now") {
      state.sel = null; closePopup(); showMonthPanel();
    }
    refresh();
  }
  function refresh() {
    const info = drawFront();
    paintAlliances();
    $("tlDate").textContent = monthName(state.m);
    $("cartDate").textContent = monthName(state.m);
    $("cartNote").textContent = info.snap.mi === state.m ? info.snap.label : "Front line as on " + fmtDate(info.snap.date);
    const n = EVENTS.filter((e) => e.ms === state.m && passesFilters(e)).length;
    $("tlSub").textContent = n ? n + (n === 1 ? " event begins" : " events begin") : "";
    renderSnaps(info.snap);
    renderMonthPanel(info);
    if (state.sel && !$("eventView").hidden) showEventPanel(state.sel);
    drawHistCurrent();
    updateHash();
    layoutOverlay();
  }
  function renderSnaps(snap) {
    const box = $("tlSnaps");
    const list = snapsInMonth(state.m);
    clear(box);
    box.hidden = list.length < 2;
    if (list.length < 2) return;
    box.append(el("span", "muted", "Front line on:"));
    for (const f of list) {
      const b = el("button", "chip", parseDate(f.date).d + " " + MON3[parseDate(f.date).m - 1]);
      b.type = "button";
      b.title = f.label;
      b.setAttribute("aria-pressed", f === snap ? "true" : "false");
      b.addEventListener("click", () => { state.snap = f; refresh(); });
      box.append(b);
    }
  }

  // ------------------------------------------------------------------ timeline
  const slider = $("slider");
  slider.max = NMONTHS - 1;
  slider.addEventListener("input", () => { stopPlay(); setMonth(Number(slider.value)); });
  $("prevMonth").addEventListener("click", () => { stopPlay(); setMonth(state.m - 1); });
  $("nextMonth").addEventListener("click", () => { stopPlay(); setMonth(state.m + 1); });
  function stopPlay() {
    if (!state.playing) return;
    clearInterval(state.playing); state.playing = null;
    $("playBtn").textContent = "▶ Play"; $("playBtn").setAttribute("aria-label", "Play");
  }
  $("playBtn").addEventListener("click", () => {
    if (state.playing) { stopPlay(); return; }
    if (state.m >= NMONTHS - 1) setMonth(0);
    $("playBtn").textContent = "❚❚ Pause"; $("playBtn").setAttribute("aria-label", "Pause");
    state.playing = setInterval(() => {
      if (state.m >= NMONTHS - 1) { stopPlay(); return; }
      setMonth(state.m + 1);
    }, state.speed);
  });
  for (const b of $("modeSeg").querySelectorAll("button")) {
    b.addEventListener("click", () => {
      state.mode = b.dataset.mode;
      for (const o of $("modeSeg").querySelectorAll("button")) o.setAttribute("aria-pressed", o === b ? "true" : "false");
      refresh();
    });
  }
  // year marks
  const years = $("tlYears");
  [[0, "1914"], [5, "1915"], [17, "1916"], [29, "1917"], [41, "1918"]].forEach(([i, y], n, arr) => {
    const s = el("span", null, y);
    const end = n < arr.length - 1 ? arr[n + 1][0] : NMONTHS - 1;
    s.style.left = (i / (NMONTHS - 1)) * 100 + "%";
    s.style.width = ((end - i) / (NMONTHS - 1)) * 100 + "%";
    years.append(s);
  });
  // histogram: events that begin each month, stacked by colour
  const hist = $("tlHist");
  let histCur = null;
  function drawHist() {
    clear(hist);
    hist.setAttribute("viewBox", "0 0 " + (NMONTHS - 1) + " 30");
    histCur = sv("rect", { class: "cur", x: -0.5, y: 0, width: 1, height: 30 }, hist);
    const histTitle = sv("title", null, hist); histTitle.textContent = "Number of events beginning each month";
    const counts = [];
    let max = 1;
    for (let m = 0; m < NMONTHS; m++) {
      const list = EVENTS.filter((e) => e.ms === m && passesFilters(e));
      counts.push(list);
      max = Math.max(max, list.length);
    }
    counts.forEach((list, m) => {
      const unit = 26 / Math.max(8, list.length);
      let y = 30;
      list.slice().sort((a, b) => (colorOf(a) < colorOf(b) ? -1 : 1)).forEach((ev) => {
        y -= unit;
        sv("rect", { x: m - 0.36, y: y + 0.15, width: 0.72, height: unit - 0.3, fill: colorOf(ev) }, hist);
      });
    });
    // front-line snapshot marks
    for (const f of FRONTS) {
      const d = parseDate(f.date);
      sv("rect", { x: f.mi + (d.d - 15) / 31 - 0.04, y: 0, width: 0.08, height: 3, fill: "var(--red)" }, hist);
    }
  }
  function drawHistCurrent() { if (histCur) histCur.setAttribute("x", state.m - 0.5); }
  function drawContext() {
    const box = $("tlContext");
    clear(box);
    box.hidden = !state.showContext;
    for (const c of CONTEXT) {
      const d = parseDate(c.s);
      let pos = (d.y - 1914) * 12 + (d.m - 8) + (d.d - 15) / 31;
      if (pos < -0.5) pos = -0.45;
      const b = el("button");
      b.type = "button";
      b.style.left = Math.max(0, Math.min(100, (pos / (NMONTHS - 1)) * 100)) + "%";
      b.title = fmtDate(c.s) + ": " + c.n;
      b.setAttribute("aria-label", "World event, " + fmtDate(c.s) + ": " + c.n);
      b.addEventListener("click", () => { stopPlay(); setMonth(monthIdx(c.s)); });
      box.append(b);
    }
  }

  // ------------------------------------------------------------------ legend
  function legendSym(draw) {
    const s = sv("svg", { width: 30, height: 16, viewBox: "-15 -8 30 16", "aria-hidden": "true" });
    draw(s);
    return s;
  }
  function renderLegend() {
    const body = $("legendBody");
    clear(body);
    const row = (sym, text) => { const r = el("div", "lg-row"); r.append(sym, el("span", null, text)); body.append(r); return r; };
    const h = (t) => body.append(el("div", "lg-h", t));
    const css = getComputedStyle(wrap);
    const v = (n) => css.getPropertyValue(n).trim();
    h("Lines & areas");
    row(legendSym((s) => { sv("path", { d: "M-14 0L14 0", stroke: v("--front"), "stroke-width": 2.6, fill: "none" }, s); sv("path", { d: "M-14 0L14 0", stroke: v("--front"), "stroke-width": 6, "stroke-dasharray": "1.5 7", fill: "none" }, s); }), "Front line");
    row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: "#666", "stroke-width": 1.8, "stroke-dasharray": "6 4", fill: "none" }, s)), "Earlier front line");
    row(legendSym((s) => { for (let i = -14; i < 14; i += 5) sv("path", { d: `M${i} 7L${i + 7} -7`, stroke: v("--occ"), "stroke-width": 2 }, s); }), "Russian (and Romanian) land held by the Central Powers");
    row(legendSym((s) => { for (let i = -14; i < 14; i += 5) sv("path", { d: `M${i} -7L${i + 7} 7`, stroke: v("--occ-fr"), "stroke-width": 2 }, s); }), "German & Austro-Hungarian land held by Russia or Romania");
    if (state.layers.alliances) {
      row(legendSym((s) => sv("rect", { x: -12, y: -6, width: 24, height: 12, fill: v("--ally-tint"), stroke: "#777" }, s)), "Allied Powers");
      row(legendSym((s) => sv("rect", { x: -12, y: -6, width: 24, height: 12, fill: v("--central-tint"), stroke: "#777" }, s)), "Central Powers");
      row(legendSym((s) => sv("rect", { x: -12, y: -6, width: 24, height: 12, fill: v("--neutral"), stroke: "#777" }, s)), "Neutral (or out of the war)");
    }
    if (state.layers.modern) row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: "#1b6ec2", "stroke-width": 1.5, "stroke-dasharray": "2 3" }, s)), "Today's borders (and country names)");
    if (state.layers.frontier) row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: "#222", "stroke-width": 1.6, "stroke-dasharray": "8 3 2 3" }, s)), "1914 borders of Russia & Romania with the Central Powers");
    h("Type of event (shape)");
    const cols = el("div", "lg-cols"); body.append(cols);
    for (const t of TYPES) {
      const r = el("div", "lg-row");
      r.append(legendSym((s) => shapeEl(t.id, 5.5, "#8a7a62", s)), el("span", null, t.name));
      cols.append(r);
    }
    h(state.colorBy === "year" ? "Year (colour)" : "Campaign (colour)");
    const items = state.colorBy === "year" ? Object.entries(YEAR_COLORS).map(([y, c]) => [y, c]) : CATS.filter((c) => state.cats.has(c.id)).map((c) => [c.short, c.color]);
    const cols2 = el("div", "lg-cols"); body.append(cols2);
    for (const [name, c] of items) {
      const r = el("div", "lg-row");
      r.append(legendSym((s) => sv("circle", { r: 5.5, fill: c, stroke: "#fff", "stroke-width": 1.2 }, s)), el("span", null, name));
      cols2.append(r);
    }
    h("Size");
    row(legendSym((s) => { sv("circle", { cx: -9, r: 3.5, fill: "#8a7a62" }, s); sv("circle", { cx: 0, r: 4.6, fill: "#8a7a62" }, s); sv("circle", { cx: 10, r: 6, fill: "#8a7a62" }, s); }), "Larger = more important");
  }
  $("legendToggle").addEventListener("click", () => {
    const open = $("legendToggle").getAttribute("aria-expanded") === "true";
    $("legendToggle").setAttribute("aria-expanded", open ? "false" : "true");
    $("legendBody").hidden = open;
  });

  // ------------------------------------------------------------------ popovers
  const POPS = [["filterBtn", "filterMenu"], ["layersBtn", "layersMenu"], ["customBtn", "customMenu"]];
  function closePops(except) {
    for (const [b, m] of POPS) if (m !== except) { $(m).hidden = true; $(b).setAttribute("aria-expanded", "false"); }
  }
  for (const [b, m] of POPS) {
    $(b).addEventListener("click", () => {
      const open = $(m).hidden;
      closePops(m);
      $(m).hidden = !open;
      $(b).setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { const f = $(m).querySelector("input, select, button"); if (f) f.focus(); }
    });
    $(m).querySelector(".pop-close").addEventListener("click", () => { closePops(); $(b).focus(); });
  }
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".popover, #filterBtn, #layersBtn, #customBtn")) closePops();
    if (!e.target.closest(".searchbox")) hideResults();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!$("searchResults").hidden) { hideResults(); return; }
      if (POPS.some(([, m]) => !$(m).hidden)) { closePops(); return; }
      if (!popup.hidden) { closePopup(); return; }
    }
    if (e.key === "/" && !e.target.closest("input, select, textarea")) { e.preventDefault(); $("search").focus(); }
  });

  // filters
  function checkItem(parent, set, id, label, color, count) {
    const lab = el("label");
    const cb = el("input"); cb.type = "checkbox"; cb.checked = set.has(id);
    cb.addEventListener("change", () => { if (cb.checked) set.add(id); else set.delete(id); filtersChanged(); });
    lab.append(cb);
    if (color) { const sw = el("span", "swatch"); sw.style.background = color; sw.style.marginTop = "0"; lab.append(sw); }
    lab.append(document.createTextNode(label));
    if (count != null) lab.append(el("span", "cnt", String(count)));
    parent.append(lab);
  }
  function buildFilters() {
    const c = $("catFilters"), t = $("typeFilters"), n = $("natFilters");
    clear(c); clear(t); clear(n);
    for (const cat of CATS) checkItem(c, state.cats, cat.id, cat.short, cat.color, EVENTS.filter((e) => e.c === cat.id).length);
    for (const ty of TYPES) checkItem(t, state.types, ty.id, ty.name, null, EVENTS.filter((e) => e.t === ty.id).length);
    for (const na of NATIONS) checkItem(n, state.nats, na.id, na.name, null, EVENTS.filter((e) => (e.na || []).includes(na.id)).length);
  }
  const SETS = { cat: [() => state.cats, CATS], type: [() => state.types, TYPES], nat: [() => state.nats, NATIONS] };
  for (const b of document.querySelectorAll("[data-all]")) b.addEventListener("click", () => { const [s, l] = SETS[b.dataset.all]; l.forEach((x) => s().add(x.id)); buildFilters(); filtersChanged(); });
  for (const b of document.querySelectorAll("[data-none]")) b.addEventListener("click", () => { const [s] = SETS[b.dataset.none]; s().clear(); buildFilters(); filtersChanged(); });
  for (const r of document.querySelectorAll('input[name="sig"]')) r.addEventListener("change", () => { state.minSig = Number(r.value); filtersChanged(); });
  $("resetFilters").addEventListener("click", () => {
    CATS.forEach((c) => state.cats.add(c.id)); TYPES.forEach((t) => state.types.add(t.id)); NATIONS.forEach((n) => state.nats.add(n.id));
    state.minSig = 1; document.querySelector('input[name="sig"][value="1"]').checked = true;
    buildFilters(); filtersChanged();
  });
  function filtersChanged() {
    const off = (CATS.length - state.cats.size) + (TYPES.length - state.types.size) + (NATIONS.length - state.nats.size) + (state.minSig > 1 ? 1 : 0);
    $("filterBadge").hidden = !off;
    $("filterBadge").textContent = off;
    drawHist(); drawHistCurrent(); renderLegend(); renderTable(); refresh();
  }

  // layers
  const layerEls = { front: [gFront], prevfront: [prevFront], occupied: [gOcc], frontier: [gFrontier], modern: [gModern], rivers: [gRivers], grid: [gGrid] };
  function applyLayers() {
    for (const k in layerEls) for (const n of layerEls[k]) n.style.display = state.layers[k] ? "" : "none";
    svg.classList.toggle("noalliance", !state.layers.alliances);
    $("legend").hidden = !state.layers.legend;
    renderLegend();
    layoutOverlay();
  }
  for (const cb of document.querySelectorAll("[data-layer]")) {
    cb.checked = !!state.layers[cb.dataset.layer];
    cb.addEventListener("change", () => { state.layers[cb.dataset.layer] = cb.checked; applyLayers(); });
  }

  // customize
  function isDark() {
    const t = document.documentElement.dataset.theme;
    if (t) return t === "dark";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function applyStyle() {
    const s = state.style === "auto" ? (isDark() ? "night" : "paper") : state.style;
    wrap.classList.remove("style-paper", "style-atlas", "style-night");
    wrap.classList.add("style-" + s);
    renderLegend();
  }
  for (const r of document.querySelectorAll('input[name="mapstyle"]')) r.addEventListener("change", () => { state.style = r.value; applyStyle(); });
  const colorBy = $("colorBy");
  colorBy.addEventListener("change", () => { state.colorBy = colorBy.value; drawHist(); drawHistCurrent(); renderLegend(); refresh(); });
  $("dotSize").addEventListener("input", () => { state.dotScale = Number($("dotSize").value); layoutOverlay(); });
  $("optPulse").addEventListener("change", () => { state.pulse = $("optPulse").checked; layoutOverlay(); });
  for (const r of document.querySelectorAll('input[name="units"]')) r.addEventListener("change", () => { state.units = r.value; updateScale(); refresh(); });
  $("speed").addEventListener("change", () => { state.speed = Number($("speed").value); if (state.playing) { stopPlay(); $("playBtn").click(); } });
  $("optContext").addEventListener("change", () => { state.showContext = $("optContext").checked; drawContext(); refresh(); });

  // theme
  $("themeBtn").addEventListener("click", () => {
    document.documentElement.dataset.theme = isDark() ? "light" : "dark";
    $("themeBtn").textContent = isDark() ? "☀" : "☾";
    applyStyle();
  });
  if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (!document.documentElement.dataset.theme) applyStyle(); });

  // ------------------------------------------------------------------ search
  const searchIn = $("search"), results = $("searchResults");
  let resultList = [], activeIdx = -1;
  function search(q) {
    const toks = norm(q).split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    const out = [];
    for (const ev of EVENTS) {
      if (!toks.every((t) => ev.hay.includes(t))) continue;
      let score = 0;
      for (const t of toks) { if (ev.hayName.includes(t)) score += 3; if ((ev.tags || []).some((g) => norm(g).includes(t))) score += 1; }
      score += ev.sig * 0.3;
      out.push([score, ev]);
    }
    out.sort((a, b) => b[0] - a[0] || (a[1].s < b[1].s ? -1 : 1));
    return out.map((x) => x[1]);
  }
  function hideResults() { results.hidden = true; searchIn.setAttribute("aria-expanded", "false"); searchIn.removeAttribute("aria-activedescendant"); }
  function runSearch(q, openList) {
    state.query = q.trim();
    const found = search(state.query);
    state.matches = state.query ? new Set(found.map((e) => e.id)) : null;
    resultList = found;
    activeIdx = -1;
    clear(results);
    if (state.query) {
      if (found.length) {
        const all = el("li", null);
        all.id = "sr-all"; all.setAttribute("role", "option");
        const t = el("span"); t.append(el("span", "sr-name", "Show all " + found.length + " matches on the map"), el("span", "sr-meta", "Switches the timeline to “All” and highlights the matches"));
        all.append(t);
        all.addEventListener("click", () => { setMode("all"); hideResults(); });
        results.append(all);
      }
      found.slice(0, 14).forEach((ev, i) => {
        const li = el("li"); li.id = "sr-" + i; li.setAttribute("role", "option");
        const sw = el("span", "swatch"); sw.style.background = colorOf(ev);
        const t = el("span"); t.append(el("span", "sr-name", ev.n), el("span", "sr-meta", shortRange(ev.s, ev.e) + " · " + ev.p));
        li.append(sw, t);
        li.addEventListener("click", () => pickResult(ev));
        results.append(li);
      });
      if (!found.length) results.append(el("li", "empty", "No events found. Try another word, such as a place, a nation or a weapon."));
      if (found.length > 14) results.append(el("li", "empty", "…and " + (found.length - 14) + " more. Add a word to narrow the search."));
      if (openList) { results.hidden = false; searchIn.setAttribute("aria-expanded", "true"); }
    } else hideResults();
    updateHash();
    layoutOverlay();
  }
  function pickResult(ev) {
    hideResults();
    stopPlay();
    selectEvent(ev, { popup: true, pan: true });
  }
  function setMode(mode) {
    state.mode = mode;
    for (const o of $("modeSeg").querySelectorAll("button")) o.setAttribute("aria-pressed", o.dataset.mode === mode ? "true" : "false");
    refresh();
  }
  searchIn.addEventListener("input", () => runSearch(searchIn.value, true));
  searchIn.addEventListener("focus", () => { if (state.query) runSearch(searchIn.value, true); });
  searchIn.addEventListener("keydown", (e) => {
    const items = [...results.querySelectorAll("li[role=option]")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!items.length) return;
      e.preventDefault();
      results.hidden = false; searchIn.setAttribute("aria-expanded", "true");
      activeIdx = (activeIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((li, i) => li.setAttribute("aria-selected", i === activeIdx ? "true" : "false"));
      searchIn.setAttribute("aria-activedescendant", items[activeIdx].id);
      items[activeIdx].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIdx >= 0 && items[activeIdx]) items[activeIdx].click();
      else if (resultList.length) pickResult(resultList[0]);
    }
  });

  // ------------------------------------------------------------------ guided tour
  const TOUR = ["war-declared", "gumbinnen", "tannenberg", "masurian1", "rawa-ruska", "lodz", "carpathian-winter", "przemysl2", "gorlice", "warsaw-falls",
    "refugees1915", "tsar-command", "naroch", "brusilov", "romania-enters", "bucharest-falls", "feb-revolution", "abdication", "kerensky-offensive",
    "marasesti", "riga1917", "october-revolution", "armistice-brest", "faustschlag", "brest-treaty", "poland-independence"].filter((id) => evById[id]);
  function tourGo(i) {
    state.tour = Math.max(0, Math.min(TOUR.length - 1, i));
    const ev = evById[TOUR[state.tour]];
    $("tourbar").hidden = false;
    $("tourStep").textContent = "Stop " + (state.tour + 1) + " of " + TOUR.length;
    $("tourPrev").disabled = state.tour === 0;
    $("tourNext").textContent = state.tour === TOUR.length - 1 ? "Finish" : "Next ▶";
    if (state.mode !== "now") setMode("now");
    setMonth(ev.ms, { keepSel: true });
    selectEvent(ev, { popup: true, pan: false });
    centerOn(ev.lon, ev.lat, Math.max(Math.min(view.k, 2.4 * (2000 / MAP.width)), 1.2 * (2000 / MAP.width)), true);
    setTimeout(() => { if (state.sel === ev) positionPopup(); }, reduceMotion ? 0 : 480);
  }
  function tourEnd() { state.tour = null; $("tourbar").hidden = true; $("tourBtn").setAttribute("aria-pressed", "false"); }
  $("tourBtn").addEventListener("click", () => {
    if (state.tour != null) { tourEnd(); return; }
    stopPlay(); closePops();
    $("tourBtn").setAttribute("aria-pressed", "true");
    tourGo(0);
    $("tourNext").focus();
  });
  $("tourPrev").addEventListener("click", () => tourGo(state.tour - 1));
  $("tourNext").addEventListener("click", () => { if (state.tour >= TOUR.length - 1) { tourEnd(); deselect(); } else tourGo(state.tour + 1); });
  $("tourEnd").addEventListener("click", () => { tourEnd(); $("tourBtn").focus(); });

  // ------------------------------------------------------------------ other pages
  const TABS = { map: "mapView", campaigns: "campaignsView", events: "eventsView", glossary: "glossaryView", about: "aboutView" };
  function showTab(name) {
    for (const b of document.querySelectorAll(".mainnav button")) {
      if (b.dataset.tab === name) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    }
    for (const k in TABS) $(TABS[k]).hidden = k !== name;
    if (name === "map") { stopPlay(); requestAnimationFrame(() => { resize(); layoutOverlay(); }); }
    else stopPlay();
    $("main").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  for (const b of document.querySelectorAll(".mainnav button")) b.addEventListener("click", () => showTab(b.dataset.tab));
  function goToEvent(ev) {
    showTab("map");
    requestAnimationFrame(() => selectEvent(ev, { popup: true, pan: true }));
  }

  function renderCampaigns() {
    const box = $("campaignCards");
    for (const c of CATS) {
      const evs = EVENTS.filter((e) => e.c === c.id);
      const card = el("article", "card");
      card.style.borderTopColor = c.color;
      card.append(el("h2", null, c.name), el("p", "years", c.years + " · " + evs.length + " events"), el("p", null, c.text));
      const ul = el("ul");
      for (const ev of evs) {
        const li = el("li");
        const b = el("button", "linkbtn", ev.n); b.type = "button";
        b.addEventListener("click", () => goToEvent(ev));
        li.append(b, document.createTextNode(" — " + shortRange(ev.s, ev.e)));
        ul.append(li);
      }
      const show = el("button", "btn", "Show on map"); show.type = "button";
      show.addEventListener("click", () => {
        state.cats.clear(); state.cats.add(c.id);
        buildFilters(); filtersChanged();
        showTab("map");
        if (evs.length) setMonth(evs[0].ms);
      });
      card.append(ul, show);
      box.append(card);
    }
  }
  function renderTable() {
    const body = $("evTableBody");
    clear(body);
    for (const ev of EVENTS.filter(passesFilters)) {
      const tr = el("tr");
      const b = el("button", "linkbtn", ev.n); b.type = "button";
      b.addEventListener("click", () => goToEvent(ev));
      const tdN = el("td"); tdN.append(b);
      const tdC = el("td"); const sw = el("span", "swatch"); sw.style.background = ev.cat.color; sw.style.marginRight = "6px"; sw.style.verticalAlign = "-1px";
      tdC.append(sw, document.createTextNode(ev.cat.short));
      tr.append(el("td", null, shortRange(ev.s, ev.e)), tdN, el("td", null, ev.p), tdC, el("td", null, typeById[ev.t].name));
      body.append(tr);
    }
  }
  function renderGlossary() {
    const dl = $("glossary");
    for (const [t, d] of window.EF_GLOSSARY.slice().sort((a, b) => a[0].localeCompare(b[0]))) dl.append(el("dt", null, t), el("dd", null, d));
    const src = $("sources");
    for (const s of window.EF_SOURCES) src.append(el("li", null, s));
  }

  // ------------------------------------------------------------------ address (so a view can be shared)
  let hashTimer = null;
  function updateHash() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const h = state.sel ? "#e=" + state.sel.id : "#m=" + monthKey(state.m);
      if (window.location.hash !== h && window.history && window.history.replaceState) window.history.replaceState(null, "", h);
    }, 250);
  }
  function readHash() {
    const h = window.location.hash.slice(1);
    const [k, v] = h.split("=");
    if (k === "e" && evById[v]) return { ev: evById[v] };
    if (k === "m" && /^\d{4}-\d{2}$/.test(v || "")) return { m: monthIdx(v + "-01") };
    return {};
  }

  // ------------------------------------------------------------------ start
  buildFilters();
  renderCampaigns();
  renderTable();
  renderGlossary();
  drawHist();
  drawContext();
  applyStyle();
  applyLayers();
  resize();
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => { if (!$("mapView").hidden) resize(); }).observe(wrap);
  else window.addEventListener("resize", resize);
  zoomFront(false);
  if (view.h < 650) { $("legendToggle").setAttribute("aria-expanded", "false"); $("legendBody").hidden = true; }
  const start = readHash();
  setMonth(start.m || 0);
  if (start.ev) selectEvent(start.ev, { popup: true, pan: true });
})();
