/* Operation Barbarossa, June – December 1941: interactive map and timeline.
   Data: map-base.js (BB_MAP), data.js (fronts, pockets, plan, arrows, cities), events.js (BB_EVENTS), content.js (glossary, quiz).
   Everything is built with createElement / textContent; nothing is stored or sent anywhere. */
(function () {
  "use strict";

  const MAP = window.BB_MAP;
  const FRONTS = window.BB_FRONTS;
  const FINN = window.BB_FINN;
  const POCKETS = window.BB_POCKETS;
  const ARROWS = window.BB_ARROWS;
  const PLAN = window.BB_PLAN;
  const PHASES = window.BB_PHASES;
  const SECTORS = window.BB_SECTORS;
  const TYPES = window.BB_TYPES;
  const CITIES = window.BB_CITIES;
  const LABELS = window.BB_LABELS;
  const EVENTS = window.BB_EVENTS.slice();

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

  // ------------------------------------------------------------------ dates (day 0 = 22 June 1941)
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const D0 = Date.UTC(1941, 5, 22);
  const LAST = 192; // 31 December 1941
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return { y, m, d }; };
  const dayOf = (s) => { const { y, m, d } = parse(s); return Math.round((Date.UTC(y, m - 1, d) - D0) / 864e5); };
  const dateOf = (i) => new Date(D0 + i * 864e5);
  const isoOf = (i) => dateOf(i).toISOString().slice(0, 10);
  function fmtDay(i, withWeekday) {
    const t = dateOf(i);
    return (withWeekday ? WEEKDAYS[t.getUTCDay()] + " " : "") + t.getUTCDate() + " " + MONTHS[t.getUTCMonth()] + " 1941";
  }
  function fmtDate(s) { const { y, m, d } = parse(s); return d + " " + MONTHS[m - 1] + " " + y; }
  function fmtRange(s, e) {
    if (!e || e === s) return fmtDate(s);
    const a = parse(s), b = parse(e);
    if (a.y === b.y && a.m === b.m) return a.d + "–" + b.d + " " + MONTHS[a.m - 1] + " " + a.y;
    if (a.y === b.y) return a.d + " " + MONTHS[a.m - 1] + " – " + b.d + " " + MONTHS[b.m - 1] + " " + a.y;
    return fmtDate(s) + " – " + fmtDate(e);
  }
  function shortRange(s, e) {
    const a = parse(s);
    if (!e || e === s) return a.d + " " + MON3[a.m - 1];
    const b = parse(e);
    if (a.m === b.m) return a.d + "–" + b.d + " " + MON3[a.m - 1];
    return a.d + " " + MON3[a.m - 1] + " – " + b.d + " " + MON3[b.m - 1];
  }

  // ------------------------------------------------------------------ prepare data
  const secById = Object.fromEntries(SECTORS.map((s) => [s.id, s]));
  const typeById = Object.fromEntries(TYPES.map((t) => [t.id, t]));
  const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  EVENTS.forEach((ev, i) => {
    ev.ds = dayOf(ev.s);
    ev.de = Math.min(LAST, dayOf(ev.e || ev.s));
    ev.order = i;
    ev.sec = secById[ev.sec] || SECTORS[SECTORS.length - 1];
    ev.type = typeById[ev.t] || TYPES[0];
    ev.hay = norm([ev.n, ev.p, ev.d, ev.why, ev.loss || "", ev.sec.name, ev.type.name, fmtRange(ev.s, ev.e)].join(" | "));
    ev.hayName = norm(ev.n + " " + ev.p);
  });
  EVENTS.sort((a, b) => a.ds - b.ds || a.order - b.order);
  const evById = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
  FRONTS.forEach((f, i) => { f.day = dayOf(f.date); f.i = i; });
  FINN.forEach((f) => { f.day = dayOf(f.s); });
  POCKETS.forEach((p) => { p.ds = dayOf(p.s); p.de = dayOf(p.e); });
  ARROWS.forEach((a) => { a.ds = dayOf(a.s); a.de = dayOf(a.e); });
  PHASES.forEach((p) => { p.ds = dayOf(p.s); p.de = dayOf(p.e); });
  const BORDER = MAP.border;

  // ------------------------------------------------------------------ state
  const DEFAULT_LAYERS = { occupied: true, front: true, prevfront: true, pockets: true, arrows: true, plan: false, annexed: false, ssr: false,
    rivers: true, cities: true, labels: true, grid: false, legend: true, events: true, eventlabels: false };
  const state = {
    day: 0, sel: null, mode: "now",
    secs: new Set(SECTORS.map((s) => s.id)), types: new Set(TYPES.map((t) => t.id)), minSig: 1,
    layers: Object.assign({}, DEFAULT_LAYERS), names: "1941", units: "km", speed: 200, playing: null,
  };

  // ------------------------------------------------------------------ projection (Mercator, as in map-base.js)
  const DEG = Math.PI / 180;
  const K = MAP.width / ((MAP.lon1 - MAP.lon0) * DEG);
  const ym = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * DEG) / 2));
  const YTOP = ym(MAP.lat1);
  const proj = (lon, lat) => [(lon - MAP.lon0) * DEG * K, (YTOP - ym(lat)) * K];
  const lineD = (pts) => pts.map((p, i) => { const [x, y] = proj(p[0], p[1]); return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }).join("");
  const kmPx = (lat) => K / 6371 / Math.cos(lat * DEG); // map units per km at a latitude
  function kmBetween(a, b) {
    const la = a[1] * DEG, lb = b[1] * DEG, dl = (b[0] - a[0]) * DEG;
    const h = Math.sin((lb - la) / 2) ** 2 + Math.cos(la) * Math.cos(lb) * Math.sin(dl / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  // shortest distance from a point to a polyline (in km, using a local flat approximation)
  function kmToLine(pt, line) {
    const c = Math.cos(pt[1] * DEG);
    const P = (q) => [(q[0] - pt[0]) * c * 111.2, (q[1] - pt[1]) * 111.2];
    let best = Infinity;
    for (let i = 1; i < line.length; i++) {
      const a = P(line[i - 1]), b = P(line[i]);
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const L = dx * dx + dy * dy;
      let t = L ? -(a[0] * dx + a[1] * dy) / L : 0;
      t = Math.max(0, Math.min(1, t));
      best = Math.min(best, Math.hypot(a[0] + t * dx, a[1] + t * dy));
    }
    return best;
  }

  // ------------------------------------------------------------------ build the base map
  const svg = $("map");
  const wrap = $("mapwrap");
  const defs = sv("defs", null, svg);
  function hatch(id, angle, color, size, width) {
    const p = sv("pattern", { id, patternUnits: "userSpaceOnUse", width: size, height: size, patternTransform: "rotate(" + angle + ")" }, defs);
    sv("line", { x1: 0, y1: 0, x2: 0, y2: size, style: "stroke:" + color + ";stroke-width:" + width }, p);
  }
  hatch("hatchOcc", 45, "var(--occ-hatch)", 7, 1.2);
  hatch("hatchPocket", -45, "var(--pocket)", 6, 1.6);
  hatch("hatchAnnex", 45, "var(--annex)", 5, 1.4);
  const ussrD = MAP.units.find((u) => u.id === "ussr").d;
  const clip = sv("clipPath", { id: "clipUssr" }, defs);
  sv("path", { d: ussrD }, clip);

  const world = sv("g", { id: "world" }, svg);
  sv("rect", { class: "sea", x: -5000, y: -5000, width: MAP.width + 10000, height: MAP.height + 10000 }, world);
  const gGrid = sv("g", null, world);
  for (let lon = 15; lon <= 50; lon += 5) sv("path", { class: "grid", d: lineD([[lon, MAP.lat0], [lon, MAP.lat1]]) }, gGrid);
  for (let lat = 45; lat <= 70; lat += 5) sv("path", { class: "grid", d: lineD([[MAP.lon0, lat], [MAP.lon1, lat]]) }, gGrid);
  const gUnits = sv("g", null, world);
  for (const u of MAP.units) {
    const p = sv("path", { class: "unit g-" + u.group, d: u.d }, gUnits);
    sv("title", null, p).textContent = u.name + " (June 1941)";
  }
  const gOcc = sv("g", { "clip-path": "url(#clipUssr)" }, world);
  const occPath = sv("path", { class: "occ", "fill-rule": "nonzero" }, gOcc);
  const occHatch = sv("path", { class: "occ-hatch" }, gOcc);
  const finnPath = sv("path", { class: "occ-fi" }, gOcc);
  const finnHatch = sv("path", { class: "occ-hatch" }, gOcc);
  const annexPath = sv("path", { class: "annexed", d: MAP.annexed }, world);
  const gSsr = sv("g", null, world);
  for (const s of MAP.ssr) sv("path", { class: "ssr", d: s.d }, gSsr);
  sv("path", { class: "ussr-edge", d: ussrD }, world);
  const gPockets = sv("g", null, world);
  const gLakes = sv("g", null, world);
  for (const l of MAP.lakes) sv("path", { class: "lake", d: l.d }, gLakes);
  const gRivers = sv("g", null, world);
  for (const r of MAP.rivers) { const p = sv("path", { class: "river", d: r.d }, gRivers); sv("title", null, p).textContent = r.name + " River"; }
  const gFront = sv("g", { "clip-path": "url(#clipUssr)" }, world);
  const prevFront = sv("path", { class: "prevfront" }, gFront);
  const frontGlow = sv("path", { class: "front-glow" }, gFront);
  const frontLine = sv("path", { class: "front" }, gFront);
  const finnGlow = sv("path", { class: "front-glow" }, gFront);
  const finnLine = sv("path", { class: "front" }, gFront);
  const aaPath = sv("path", { class: "aa", d: lineD(PLAN.aaline) }, world);

  const overlay = sv("g", { id: "overlay" }, svg);
  const gLabels = sv("g", null, overlay);
  const gPlan = sv("g", null, overlay);
  const gArrows = sv("g", null, overlay);
  const gPocketLbl = sv("g", null, overlay);
  const gCities = sv("g", null, overlay);
  const gEvents = sv("g", null, overlay);
  const gPlanLbl = sv("g", null, overlay);

  // ------------------------------------------------------------------ view (pan and zoom)
  const view = { k: 1, tx: 0, ty: 0, w: 800, h: 600 };
  let layoutView = null, layoutPending = false;
  function applyView(full) {
    world.setAttribute("transform", "translate(" + view.tx.toFixed(2) + " " + view.ty.toFixed(2) + ") scale(" + view.k.toFixed(5) + ")");
    if (full || !layoutView || layoutView.k !== view.k) scheduleLayout();
    else overlay.setAttribute("transform", "translate(" + (view.tx - layoutView.tx).toFixed(2) + " " + (view.ty - layoutView.ty).toFixed(2) + ")");
    updateScale();
    if (state.sel && !popup.hidden) placePopup(state.sel);
  }
  function scheduleLayout() {
    if (layoutPending) return;
    layoutPending = true;
    requestAnimationFrame(() => { layoutPending = false; layoutOverlay(); });
  }
  const minK = () => Math.min(view.w / MAP.width, view.h / MAP.height) * 0.9;
  function clampView() {
    view.k = Math.max(minK(), Math.min(30, view.k));
    const mw = MAP.width * view.k, mh = MAP.height * view.k;
    const padX = view.w * 0.5, padY = view.h * 0.5;
    view.tx = Math.min(padX, Math.max(view.w - mw - padX, view.tx));
    view.ty = Math.min(padY, Math.max(view.h - mh - padY, view.ty));
  }
  let anim = null;
  function animateTo(target, animate) {
    if (anim) cancelAnimationFrame(anim);
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduce) { Object.assign(view, target); clampView(); applyView(true); return; }
    const from = { k: view.k, tx: view.tx, ty: view.ty }, t0 = performance.now(), dur = 450;
    const step = (t) => {
      const u = Math.min(1, (t - t0) / dur), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      // interpolate in log-zoom so the centre moves smoothly
      const k = Math.exp(Math.log(from.k) + (Math.log(target.k) - Math.log(from.k)) * e);
      const cx0 = (view.w / 2 - from.tx) / from.k, cy0 = (view.h / 2 - from.ty) / from.k;
      const cx1 = (view.w / 2 - target.tx) / target.k, cy1 = (view.h / 2 - target.ty) / target.k;
      const cx = cx0 + (cx1 - cx0) * e, cy = cy0 + (cy1 - cy0) * e;
      Object.assign(view, { k, tx: view.w / 2 - cx * k, ty: view.h / 2 - cy * k });
      clampView(); applyView(u === 1);
      if (u < 1) anim = requestAnimationFrame(step); else anim = null;
    };
    anim = requestAnimationFrame(step);
  }
  function fitBounds(lon0, lat0, lon1, lat1, animate) {
    const [x0, y1] = proj(lon0, lat0), [x1, y0] = proj(lon1, lat1);
    const k = Math.min(view.w / (x1 - x0), view.h / (y1 - y0));
    animateTo({ k, tx: view.w / 2 - ((x0 + x1) / 2) * k, ty: view.h / 2 - ((y0 + y1) / 2) * k }, animate);
  }
  function centerOn(lon, lat, k, animate) {
    const [x, y] = proj(lon, lat);
    k = k || view.k;
    animateTo({ k, tx: view.w / 2 - x * k, ty: view.h / 2 - y * k }, animate);
  }
  const AREAS = {
    front: [20.5, 44.0, 41.0, 61.5], all: [MAP.lon0, MAP.lat0, MAP.lon1, MAP.lat1], leningrad: [22.0, 56.5, 35.5, 61.3],
    moscow: [32.5, 53.0, 40.5, 57.6], belorussia: [23.0, 51.5, 35.0, 56.5], ukraine: [23.0, 45.8, 40.5, 52.2], crimea: [29.5, 43.9, 40.5, 47.8],
    finland: [26.0, 59.8, 37.0, 70.0],
  };
  const fitArea = (id, animate) => { const a = AREAS[id]; if (a) fitBounds(a[0], a[1], a[2], a[3], animate); };
  function resize() {
    const r = wrap.getBoundingClientRect();
    const cx = (view.w / 2 - view.tx) / view.k, cy = (view.h / 2 - view.ty) / view.k;
    view.w = r.width || 800; view.h = r.height || 600;
    svg.setAttribute("viewBox", "0 0 " + view.w + " " + view.h);
    view.tx = view.w / 2 - cx * view.k; view.ty = view.h / 2 - cy * view.k;
    clampView(); applyView(true);
  }
  function zoomAt(f, px, py) {
    const k = Math.max(minK(), Math.min(30, view.k * f));
    const r = k / view.k;
    view.tx = px - (px - view.tx) * r; view.ty = py - (py - view.ty) * r; view.k = k;
    clampView(); applyView();
  }
  // mouse wheel, drag and pinch
  wrap.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = wrap.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0022)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  const ptrs = new Map();
  let drag = null, moved = false;
  wrap.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".zoomctl, .legend, .popup, .cartouche")) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = false;
    if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty };
    else drag = null;
    wrap.setPointerCapture && e.pointerType !== "mouse" && wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return;
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const d0 = Math.hypot(a.x - b.x, a.y - b.y);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [c, d] = [...ptrs.values()];
      const d1 = Math.hypot(c.x - d.x, c.y - d.y);
      const r = wrap.getBoundingClientRect();
      if (d0 > 0) zoomAt(d1 / d0, (c.x + d.x) / 2 - r.left, (c.y + d.y) / 2 - r.top);
      view.tx += ((c.x + d.x) - (a.x + b.x)) / 2; view.ty += ((c.y + d.y) - (a.y + b.y)) / 2;
      clampView(); applyView(); moved = true;
      return;
    }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    if (!moved) { moved = true; wrap.classList.add("dragging"); hideTooltip(); }
    view.tx = drag.tx + dx; view.ty = drag.ty + dy;
    clampView(); applyView();
  });
  function endPtr(e) {
    ptrs.delete(e.pointerId);
    if (ptrs.size === 0) { drag = null; wrap.classList.remove("dragging"); }
    else if (ptrs.size === 1) { const [p] = [...ptrs.values()]; drag = { x: p.x, y: p.y, tx: view.tx, ty: view.ty }; }
  }
  wrap.addEventListener("pointerup", endPtr);
  wrap.addEventListener("pointercancel", endPtr);
  wrap.addEventListener("dblclick", (e) => {
    if (e.target.closest(".zoomctl, .legend, .popup")) return;
    const r = wrap.getBoundingClientRect();
    zoomAt(e.shiftKey ? 0.5 : 2, e.clientX - r.left, e.clientY - r.top);
  });
  $("zoomIn").addEventListener("click", () => zoomAt(1.6, view.w / 2, view.h / 2));
  $("zoomOut").addEventListener("click", () => zoomAt(1 / 1.6, view.w / 2, view.h / 2));
  $("zoomFit").addEventListener("click", () => fitArea("front", true));
  $("focusSel").addEventListener("change", (e) => { if (e.target.value) fitArea(e.target.value, true); e.target.value = ""; });

  function updateScale() {
    // a round distance that is 60–140 px long at the centre of the view
    const cy = (view.h / 2 - view.ty) / view.k;
    const lat = (2 * Math.atan(Math.exp(YTOP - cy / K)) - Math.PI / 2) / DEG;
    const pxPerKm = kmPx(Math.max(40, Math.min(70, lat))) * view.k;
    const mi = state.units === "mi";
    const perUnit = mi ? pxPerKm * 1.609344 : pxPerKm;
    const steps = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
    let len = steps[steps.length - 1];
    for (const s of steps) if (s * perUnit >= 60) { len = s; break; }
    $("scaleBar").style.width = Math.round(len * perUnit) + "px";
    $("scaleLbl").textContent = len + (mi ? " miles" : " km");
  }

  // ------------------------------------------------------------------ helpers for the overlay (screen coordinates)
  const toScreen = (lon, lat) => { const [x, y] = proj(lon, lat); return [x * view.k + view.tx, y * view.k + view.ty]; };
  // a tapered "fat" arrow along a polyline (screen points), width w at the tail
  function fatArrow(pts, w) {
    if (pts.length < 2) return "";
    // smooth the line a little (Chaikin)
    let p = pts;
    for (let it = 0; it < 2; it++) {
      const q = [p[0]];
      for (let i = 0; i < p.length - 1; i++) {
        const a = p[i], b = p[i + 1];
        q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      q.push(p[p.length - 1]);
      p = q;
    }
    // total length; stop the shaft before the head
    const seg = []; let L = 0;
    for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(d); L += d; }
    if (L < 8) return "";
    const head = Math.min(w * 2.6, L * 0.45);
    const left = [], right = [];
    let acc = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0];
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      if (i > 0) acc += seg[i - 1];
      if (acc > L - head) break;
      const hw = (w / 2) * (1 - 0.35 * (acc / L));
      left.push([p[i][0] + nx * hw, p[i][1] + ny * hw]); right.push([p[i][0] - nx * hw, p[i][1] - ny * hw]);
    }
    const end = p[p.length - 1];
    // direction at the end
    let j = p.length - 2; while (j > 0 && Math.hypot(end[0] - p[j][0], end[1] - p[j][1]) < head * 0.7) j--;
    let dx = end[0] - p[j][0], dy = end[1] - p[j][1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    const base = [end[0] - dx * head, end[1] - dy * head];
    const hw = w * 0.95;
    const hl = [base[0] - dy * hw, base[1] + dx * hw], hr = [base[0] + dy * hw, base[1] - dx * hw];
    const f = (q) => q[0].toFixed(1) + " " + q[1].toFixed(1);
    if (!left.length) return "M" + f(hl) + "L" + f(end) + "L" + f(hr) + "Z";
    return "M" + left.map(f).join("L") + "L" + f(hl) + "L" + f(end) + "L" + f(hr) + "L" + right.reverse().map(f).join("L") + "Z";
  }
  function shapePath(shape, r) {
    const f = (n) => n.toFixed(2);
    switch (shape) {
      case "square": return "M" + f(-r * 0.85) + " " + f(-r * 0.85) + "h" + f(r * 1.7) + "v" + f(r * 1.7) + "h" + f(-r * 1.7) + "Z";
      case "triangle": return "M0 " + f(-r * 1.15) + "L" + f(r * 1.05) + " " + f(r * 0.75) + "L" + f(-r * 1.05) + " " + f(r * 0.75) + "Z";
      case "diamond": return "M0 " + f(-r * 1.2) + "L" + f(r * 1.0) + " 0L0 " + f(r * 1.2) + "L" + f(-r * 1.0) + " 0Z";
      case "star": {
        let d = "";
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.5 : r * 1.25;
          d += (i ? "L" : "M") + f(Math.cos(a) * rr) + " " + f(Math.sin(a) * rr);
        }
        return d + "Z";
      }
      case "cross": { const a = r * 0.38, b = r * 1.05; return "M" + f(-b) + " " + f(-b + a) + "L" + f(-b + a) + " " + f(-b) + "L0 " + f(-a) + "L" + f(b - a) + " " + f(-b) + "L" + f(b) + " " + f(-b + a) + "L" + f(a) + " 0L" + f(b) + " " + f(b - a) + "L" + f(b - a) + " " + f(b) + "L0 " + f(a) + "L" + f(-b + a) + " " + f(b) + "L" + f(-b) + " " + f(b - a) + "L" + f(-a) + " 0Z"; }
      case "snow": {
        let d = "";
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), w = r * 0.22;
          d += "M" + f(-s * w) + " " + f(c * w) + "L" + f(c * r * 1.2 - s * w) + " " + f(s * r * 1.2 + c * w) + "L" + f(c * r * 1.2 + s * w) + " " + f(s * r * 1.2 - c * w) + "L" + f(s * w) + " " + f(-c * w) + "Z";
        }
        return d;
      }
      default: return "M" + f(-r) + " 0a" + f(r) + " " + f(r) + " 0 1 0 " + f(2 * r) + " 0a" + f(r) + " " + f(r) + " 0 1 0 " + f(-2 * r) + " 0Z";
    }
  }
  function shapeIcon(type, color, size) {
    const s = document.createElementNS(SVGNS, "svg");
    const sz = size || 16;
    s.setAttribute("viewBox", "-9 -9 18 18"); s.setAttribute("width", sz); s.setAttribute("height", sz); s.setAttribute("class", "shape-ic"); s.setAttribute("aria-hidden", "true");
    const ring = type.shape === "ring";
    sv("path", { d: shapePath(ring ? "circle" : type.shape, ring ? 5.2 : 6), fill: ring ? "var(--surface)" : color, stroke: ring ? color : "rgba(0,0,0,.45)", "stroke-width": ring ? 3 : 1 }, s);
    return s;
  }
  const cityName = (c) => {
    if (!c.m || state.names === "1941") return c.n;
    if (state.names === "today") return c.m;
    return c.n + " (" + c.m + ")";
  };

  // ------------------------------------------------------------------ what to show on a given day
  const frontAt = (d) => { let f = FRONTS[0]; for (const x of FRONTS) if (x.day <= d) f = x; return f; };
  const prevFrontOf = (f) => (f.i > 0 ? FRONTS[f.i - 1] : null);
  const phaseAt = (d) => PHASES.find((p) => d >= p.ds && d <= p.de) || PHASES[PHASES.length - 1];
  const frontPts = (f) => (f.line ? f.line : BORDER);
  function passes(ev) {
    return state.secs.has(ev.sec.id) && state.types.has(ev.type.id) && ev.sig >= state.minSig;
  }
  // events "happening now": running on this day, or (one-day / short events) began in the last 7 days
  const isNow = (ev, d) => (ev.ds <= d && ev.de >= d) || (ev.ds <= d && d - ev.de <= 6 && ev.de - ev.ds < 7) ;
  function visibleEvents() {
    const d = state.day;
    return EVENTS.filter((ev) => {
      if (!passes(ev)) return false;
      if (state.mode === "all") return true;
      if (state.mode === "sofar") return ev.ds <= d;
      return isNow(ev, d);
    });
  }

  // ------------------------------------------------------------------ draw: world-coordinate layers that change with the date
  function drawFronts() {
    const d = state.day, f = frontAt(d), pf = prevFrontOf(f);
    const L = state.layers;
    occPath.setAttribute("d", f.line ? lineD(f.line.concat(window.BB_CLOSE)) + "Z" : "");
    occHatch.setAttribute("d", occPath.getAttribute("d"));
    const latest = {};
    for (const r of FINN) if (r.day <= d) latest[r.group] = r;
    const fd = Object.values(latest).map((r) => lineD(r.ring) + "Z").join("");
    finnPath.setAttribute("d", fd); finnHatch.setAttribute("d", fd);
    gOcc.style.display = L.occupied ? "" : "none";
    const fl = lineD(frontPts(f));
    frontLine.setAttribute("d", fl); frontGlow.setAttribute("d", fl);
    frontLine.classList.toggle("border", !f.line);
    finnLine.setAttribute("d", fd); finnGlow.setAttribute("d", fd);
    [frontLine, frontGlow, finnLine, finnGlow].forEach((p) => { p.style.display = L.front ? "" : "none"; });
    prevFront.setAttribute("d", pf ? lineD(frontPts(pf)) : "");
    prevFront.style.display = L.prevfront && pf ? "" : "none";
    // pockets
    clear(gPockets);
    if (L.pockets) for (const p of POCKETS) {
      if (d < p.ds || d > p.de) continue;
      const dd = lineD(p.ring) + "Z";
      sv("path", { class: "pocket", d: dd }, gPockets);
      sv("path", { class: "pocket-h", d: dd }, gPockets);
    }
    annexPath.style.display = L.annexed ? "" : "none";
    gSsr.style.display = L.ssr ? "" : "none";
    gRivers.style.display = L.rivers ? "" : "none";
    gGrid.style.display = L.grid ? "" : "none";
    aaPath.style.display = L.plan ? "" : "none";
  }

  // ------------------------------------------------------------------ draw: overlay (labels, plan, arrows, cities, events)
  function layoutOverlay() {
    layoutView = { k: view.k, tx: view.tx, ty: view.ty };
    overlay.removeAttribute("transform");
    const L = state.layers, k = view.k, base = minK() / 0.9, z = k / base; // z = 1 when the whole map fits
    // labels
    clear(gLabels);
    if (L.labels) for (const lb of LABELS) {
      const kinds = lb.k.split(" ");
      if (kinds[0] === "region" && z < 1.6) continue;
      if (kinds[0] === "terrain" && z < 1.4) continue;
      if (kinds.includes("small") && z < 1.25) continue;
      const [x, y] = toScreen(lb.lon, lb.lat);
      const t = sv("text", { x: x.toFixed(1), y: y.toFixed(1), "text-anchor": "middle", class: "lbl-" + kinds[0] + (kinds[1] ? " " + kinds[1] : "") }, gLabels);
      t.textContent = lb.t;
    }
    // German plan
    clear(gPlan); clear(gPlanLbl);
    if (L.plan) {
      const AGCOL = { north: "#2f6db3", center: "#c4561c", south: "#2e8540", finland: "#7b4bb5" };
      const w = Math.max(9, Math.min(26, 7 * Math.sqrt(z)));
      for (const g of PLAN.groups) {
        for (const a of g.arrows) {
          const p = sv("path", { class: "arrow plan", d: fatArrow(a.map((q) => toScreen(q[0], q[1])), w), fill: AGCOL[g.id], stroke: AGCOL[g.id] }, gPlan);
          sv("title", null, p).textContent = g.name + ": planned attack";
        }
      }
      // keep the army group boxes from overlapping when zoomed out
      const labPos = PLAN.groups.map((g) => toScreen(g.lab[0], g.lab[1]));
      const order = labPos.map((_, i) => i).sort((a, b) => labPos[a][1] - labPos[b][1]);
      for (let k = 1; k < order.length; k++) {
        const a = labPos[order[k - 1]], b = labPos[order[k]];
        if (Math.abs(a[0] - b[0]) < 230 && b[1] - a[1] < 38) b[1] = a[1] + 38;
      }
      PLAN.groups.forEach((g, i) => {
        const [x, y] = labPos[i];
        const name = g.name.replace(" and the Finnish Army", " & Finns");
        const bw = name.length * 7.3 + 14;
        sv("rect", { class: "ag-box", x: (x - bw / 2).toFixed(1), y: (y - 13).toFixed(1), width: bw.toFixed(1), height: 31, rx: 5, style: "stroke:" + AGCOL[g.id] }, gPlanLbl);
        const t = sv("text", { x: x.toFixed(1), y: (y + 1).toFixed(1), "text-anchor": "middle", class: "lbl-plan", style: "fill:" + AGCOL[g.id] }, gPlanLbl);
        t.textContent = name;
        const t2 = sv("text", { x: x.toFixed(1), y: (y + 13).toFixed(1), "text-anchor": "middle", class: "lbl-plan2" }, gPlanLbl);
        t2.textContent = g.cmd.split(" and ")[0].replace("Field Marshal ", "F.M. ");
      });
      for (const o of PLAN.objectives) {
        const [x, y] = toScreen(o.lon, o.lat);
        const p = sv("path", { class: "obj", d: shapePath("star", 9), transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")", fill: AGCOL[o.grp] }, gPlan);
        sv("title", null, p).textContent = "German objective: " + o.name + ". " + o.note;
        const t = sv("text", { x: (x + 10).toFixed(1), y: (y + 19).toFixed(1), class: "lbl-obj" }, gPlanLbl);
        t.textContent = "Objective: " + o.name;
      }
      const mid = PLAN.aaline[3];
      const [ax, ay] = toScreen(mid[0], mid[1]);
      const t = sv("text", { x: (ax + 10).toFixed(1), y: ay.toFixed(1), class: "lbl-aa" }, gPlanLbl);
      t.textContent = "A–A line: the final goal";
    }
    // arrows
    clear(gArrows);
    if (L.arrows) {
      const d = state.day, w = Math.max(7, Math.min(20, 5.5 * Math.sqrt(z)));
      for (const a of ARROWS) {
        if (d < a.ds || d > a.de + 5) continue;
        // grow the arrow as the advance happens
        const frac = a.de > a.ds ? Math.max(0.25, Math.min(1, (d - a.ds + 1) / (a.de - a.ds + 1))) : 1;
        const pts = a.pts.map((q) => toScreen(q[0], q[1]));
        const cut = cutPolyline(pts, frac);
        sv("path", { class: "arrow " + a.side, d: fatArrow(cut, w) }, gArrows);
      }
    }
    // pocket labels
    clear(gPocketLbl);
    if (L.pockets && z * Math.min(1, view.w / 760) > 1.5) for (const p of POCKETS) {
      if (state.day < p.ds || state.day > p.de) continue;
      const c = p.ring.reduce((s, q) => [s[0] + q[0] / p.ring.length, s[1] + q[1] / p.ring.length], [0, 0]);
      const [x, y] = toScreen(c[0], c[1]);
      sv("text", { x: x.toFixed(1), y: (y + 4).toFixed(1), "text-anchor": "middle", class: "lbl-pocket" }, gPocketLbl).textContent = p.name;
    }
    // cities
    clear(gCities);
    if (L.cities) for (const c of CITIES) {
      const need = c.r === 1 ? 0 : c.r === 2 ? 1.5 : 2.6;
      if (z * Math.min(1, view.w / 760) < need) continue; // fewer names on small screens
      const [x, y] = toScreen(c.lon, c.lat);
      if (x < -50 || y < -50 || x > view.w + 50 || y > view.h + 50) continue;
      const g = sv("g", { transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")" }, gCities);
      sv("circle", { class: "city-dot" + (c.cap ? " cap" : ""), r: c.r === 1 ? 3.6 : 2.8 }, g);
      const t = sv("text", { x: 6, y: -5, class: "lbl-city r" + c.r }, g);
      t.textContent = cityName(c);
      if (c.note) sv("title", null, g).textContent = c.n + ": " + c.note;
    }
    // events
    drawEvents();
  }
  function cutPolyline(pts, frac) {
    if (frac >= 1) return pts;
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let want = L * frac; const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (want <= seg[i - 1]) { const t = want / seg[i - 1]; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]); return out; }
      want -= seg[i - 1]; out.push(pts[i]);
    }
    return out;
  }
  function drawEvents() {
    clear(gEvents);
    gEvents.classList.toggle("dimmed", !!state.layers.plan);
    if (!state.layers.events) return;
    const d = state.day, list = visibleEvents();
    const z = view.k / (minK() / 0.9);
    const scale = Math.max(0.85, Math.min(1.35, 0.8 + z * 0.08));
    // draw small first so big ones sit on top; the selected one last
    const order = list.slice().sort((a, b) => (a === state.sel) - (b === state.sel) || a.sig - b.sig);
    if (state.sel && !order.includes(state.sel) && passes(state.sel)) order.push(state.sel);
    for (const ev of order) {
      const [x, y] = toScreen(ev.lon, ev.lat);
      const r = (ev.sig === 3 ? 7.5 : ev.sig === 2 ? 6 : 4.8) * scale;
      const old = state.mode !== "all" && !isNow(ev, d) && ev !== state.sel;
      const g = sv("g", { class: "ev" + (old ? " old" : "") + (ev === state.sel ? " sel" : "") + (ev.ds === d && ev.sig >= 2 ? " pulse" : ""),
        transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")", tabindex: "-1", role: "button", "aria-label": ev.n + ", " + fmtRange(ev.s, ev.e) }, gEvents);
      if (ev.ds === d && ev.sig >= 2) sv("circle", { class: "halo", r: r + 3 }, g);
      sv("circle", { class: "hit", r: r + 7 }, g);
      const ring = ev.type.shape === "ring";
      sv("path", { class: "mk", d: shapePath(ring ? "circle" : ev.type.shape, ring ? r * 0.8 : r),
        style: ring ? "fill:var(--surface);stroke:" + ev.sec.color + ";stroke-width:" + (r * 0.55).toFixed(1) : "fill:" + ev.sec.color }, g);
      if (state.layers.eventlabels || ev === state.sel) {
        const t = sv("text", { x: (r + 4).toFixed(1), y: 4, class: "lbl-ev" }, g);
        t.textContent = ev.n;
      }
      g.addEventListener("pointerenter", (e) => showTooltip(ev, e));
      g.addEventListener("pointermove", (e) => moveTooltip(e));
      g.addEventListener("pointerleave", hideTooltip);
      g.addEventListener("click", (e) => { e.stopPropagation(); if (!moved) selectEvent(ev, { popup: true }); });
    }
  }

  // ------------------------------------------------------------------ tooltip and popup
  const tooltip = $("tooltip");
  function showTooltip(ev, e) {
    if (wrap.classList.contains("dragging")) return;
    clear(tooltip);
    tooltip.appendChild(el("strong", null, ev.n));
    tooltip.appendChild(el("span", null, shortRange(ev.s, ev.e) + " · " + ev.type.name));
    tooltip.hidden = false;
    moveTooltip(e);
  }
  function moveTooltip(e) {
    const r = wrap.getBoundingClientRect();
    let x = e.clientX - r.left + 14, y = e.clientY - r.top + 12;
    const tw = tooltip.offsetWidth, th = tooltip.offsetHeight;
    if (x + tw > r.width - 6) x = e.clientX - r.left - tw - 12;
    if (y + th > r.height - 6) y = e.clientY - r.top - th - 10;
    tooltip.style.left = x + "px"; tooltip.style.top = y + "px";
  }
  function hideTooltip() { tooltip.hidden = true; }
  const popup = $("popup");
  function showPopup(ev) {
    $("popTag").textContent = ev.type.name + " · " + ev.sec.short;
    $("popTitle").textContent = ev.n;
    $("popDate").textContent = fmtRange(ev.s, ev.e) + " · " + ev.p;
    const first = ev.d.match(/^.*?[.!?](\s|$)/);
    $("popDesc").textContent = first ? first[0].trim() : ev.d;
    popup.hidden = false;
    placePopup(ev);
  }
  function placePopup(ev) {
    if (popup.hidden) return;
    const [x, y] = toScreen(ev.lon, ev.lat);
    const pw = popup.offsetWidth, ph = popup.offsetHeight;
    let px = x + 16, py = y - ph / 2;
    if (px + pw > view.w - 8) px = x - pw - 16;
    if (px < 8) px = Math.max(8, (view.w - pw) / 2);
    py = Math.max(8, Math.min(view.h - ph - 8, py));
    popup.style.left = px + "px"; popup.style.top = py + "px";
  }
  $("popClose").addEventListener("click", () => { popup.hidden = true; });
  $("popMore").addEventListener("click", () => {
    popup.hidden = true;
    const panel = $("panel");
    if (window.matchMedia("(max-width: 900px)").matches) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    $("evTitle").setAttribute("tabindex", "-1"); $("evTitle").focus({ preventScroll: true });
  });

  // ------------------------------------------------------------------ legend
  function buildLegend() {
    const body = $("legendBody");
    clear(body);
    const L = state.layers;
    const h = (t) => body.appendChild(el("p", "lg-h", t));
    const sw = (color, label, extra) => {
      const row = el("div", "lg");
      const s = el("span", "lg-sw"); s.style.background = color; if (extra) s.style.backgroundImage = extra;
      row.appendChild(s); row.appendChild(el("span", null, label)); body.appendChild(row);
    };
    const line = (stroke, dash, label, width) => {
      const row = el("div", "lg");
      const s = document.createElementNS(SVGNS, "svg"); s.setAttribute("width", 22); s.setAttribute("height", 10); s.setAttribute("aria-hidden", "true");
      sv("path", { d: "M1 5H21", style: "fill:none;stroke:" + stroke + ";stroke-width:" + (width || 2.5) + (dash ? ";stroke-dasharray:" + dash : "") }, s);
      row.appendChild(s); row.appendChild(el("span", null, label)); body.appendChild(row);
    };
    h("Land (June 1941)");
    sw("var(--su)", "Soviet Union");
    if (L.occupied) sw("var(--occ)", "Soviet land taken by the Axis", "repeating-linear-gradient(45deg, transparent 0 4px, var(--occ-hatch) 4px 5px)");
    sw("var(--de)", "Germany & German-occupied");
    sw("var(--ax)", "Germany's allies");
    sw("var(--fi)", "Finland (co-belligerent)");
    sw("var(--ne)", "Neutral");
    if (L.annexed) sw("transparent", "Taken by the USSR in 1939–40", "repeating-linear-gradient(45deg, transparent 0 3px, var(--annex) 3px 5px)");
    h("Lines");
    if (L.front) line("var(--front)", frontAt(state.day).line ? "" : "6 2", frontAt(state.day).line ? "Front line" : "Soviet border, 22 June", 3);
    if (L.prevfront) line("var(--prev)", "4 3", "Earlier front line", 1.6);
    if (L.pockets) sw("var(--su)", "Encircled Soviet troops", "repeating-linear-gradient(-45deg, transparent 0 3px, var(--pocket) 3px 5px)");
    if (L.arrows) { sw("var(--arrow-axis)", "Axis advance"); sw("var(--arrow-su)", "Soviet counterattack"); }
    if (L.plan) { sw("transparent", "Planned German attack", "linear-gradient(90deg, #2f6db3 0 33%, #c4561c 33% 66%, #2e8540 66%)"); line("var(--aa)", "8 3 2 3", "A–A line (final goal)", 2.4); }
    if (L.events) {
      h("Events: colour = where");
      for (const s of SECTORS) { const row = el("div", "lg"); const d = el("span", "swatch"); d.style.background = s.color; row.appendChild(d); row.appendChild(el("span", null, s.short === "General" ? "Whole front / politics" : s.name.replace(/ \(.*\)/, "") + " sector")); body.appendChild(row); }
      h("Events: shape = kind");
      for (const t of TYPES) { const row = el("div", "lg"); row.appendChild(shapeIcon(t, "var(--muted)", 14)); row.appendChild(el("span", null, t.name)); body.appendChild(row); }
    }
    $("legend").hidden = !L.legend;
  }
  $("legendToggle").addEventListener("click", (e) => {
    const open = e.currentTarget.getAttribute("aria-expanded") !== "true";
    e.currentTarget.setAttribute("aria-expanded", open);
    $("legendBody").hidden = !open;
  });

  // ------------------------------------------------------------------ side panel
  function evButton(ev, meta) {
    const li = el("li");
    const b = el("button");
    b.type = "button";
    if (ev === state.sel) b.classList.add("sel");
    b.appendChild(shapeIcon(ev.type, ev.sec.color));
    const t = el("span");
    t.appendChild(el("span", "el-name", ev.n));
    t.appendChild(el("span", "el-meta", meta || shortRange(ev.s, ev.e) + " · " + ev.p));
    b.appendChild(t);
    b.addEventListener("click", () => selectEvent(ev, { center: true }));
    li.appendChild(b);
    return li;
  }
  function renderPanel() {
    const d = state.day, f = frontAt(d), ph = phaseAt(d);
    $("pKicker").textContent = "Day " + (d + 1) + " of the invasion";
    $("pDate").textContent = fmtDay(d, true);
    const chip = $("pPhase"); chip.textContent = ph.name; chip.style.background = ph.color; chip.title = ph.note;
    $("pFrontLabel").textContent = (f.line ? "Front line on " : "") + fmtDate(f.date) + ": " + f.label;
    $("pFrontNote").textContent = f.note;
    const dist = $("pDist"); clear(dist);
    const pts = frontPts(f);
    const conv = (km) => state.units === "mi" ? Math.round(km / 1.609344 / 10) * 10 + " miles" : Math.round(km / 10) * 10 + " km";
    const add = (k, v) => { dist.appendChild(el("dt", null, k)); dist.appendChild(el("dd", null, v)); };
    const near = (lon, lat) => { const km = kmToLine([lon, lat], pts); return km < 25 ? "at the front line" : "≈ " + conv(km); };
    add("Front to Moscow", near(37.62, 55.75));
    add("Front to Leningrad", d >= dayOf("1941-09-08") ? "besieged" : near(30.32, 59.94));
    add("Front to Kiev", d >= dayOf("1941-09-19") ? "captured 19 Sept" : near(30.52, 50.45));
    add("Border to Moscow", conv(kmToLine([37.62, 55.75], BORDER)));
    const list = EVENTS.filter((ev) => passes(ev) && isNow(ev, d));
    const ul = $("pList"); clear(ul);
    $("pCount").textContent = list.length ? "(" + list.length + ")" : "";
    if (!list.length) ul.appendChild(el("li", "none", "No events in the last week. Use ⏭ to jump to the next one."));
    for (const ev of list) ul.appendChild(evButton(ev));
    const nx = $("pNext"); clear(nx);
    const next = EVENTS.filter((ev) => passes(ev) && ev.ds > d).slice(0, 3);
    if (!next.length) nx.appendChild(el("li", "none", "This is the end of 1941. The war in the east went on until May 1945."));
    for (const ev of next) nx.appendChild(evButton(ev, shortRange(ev.s, ev.e) + " · in " + (ev.ds - d) + (ev.ds - d === 1 ? " day" : " days")));
  }
  function renderEventView() {
    const ev = state.sel;
    $("dayView").hidden = !!ev; $("eventView").hidden = !ev;
    if (!ev) return;
    const tag = $("evTag"); clear(tag);
    tag.appendChild(shapeIcon(ev.type, ev.sec.color, 14));
    tag.appendChild(document.createTextNode(" " + ev.type.name + " · " + ev.sec.name + (ev.sig === 3 ? " · major event" : "")));
    $("evTitle").textContent = ev.n;
    $("evDate").textContent = fmtRange(ev.s, ev.e) + (ev.e && ev.e !== ev.s ? " (" + (dayOf(ev.e) - ev.ds + 1) + " days)" : "") + " · day " + (ev.ds + 1);
    const facts = $("evFacts"); clear(facts);
    const add = (k, v) => { facts.appendChild(el("dt", null, k)); facts.appendChild(el("dd", null, v)); };
    add("Where", ev.p);
    add("Phase", phaseAt(ev.ds).name);
    if (ev.loss) add("Losses", ev.loss);
    $("evDesc").textContent = ev.d;
    $("evWhy").textContent = ev.why;
    const list = EVENTS.filter(passes), i = list.indexOf(ev);
    $("evPrev").disabled = i <= 0; $("evNext").disabled = i < 0 || i >= list.length - 1;
  }
  $("backBtn").addEventListener("click", () => { state.sel = null; popup.hidden = true; renderAll(); });
  $("evPrev").addEventListener("click", () => stepEvent(-1, true));
  $("evNext").addEventListener("click", () => stepEvent(1, true));
  $("evZoom").addEventListener("click", () => { if (state.sel) centerOn(state.sel.lon, state.sel.lat, Math.max(view.k, minK() / 0.9 * 4), true); });
  function stepEvent(dir, fromSel) {
    const list = EVENTS.filter(passes);
    let target = null;
    if (fromSel && state.sel) target = list[list.indexOf(state.sel) + dir];
    else if (dir > 0) target = list.find((ev) => ev.ds > state.day) || null;
    else { const before = list.filter((ev) => ev.ds < state.day); target = before[before.length - 1] || null; }
    if (target) selectEvent(target, { center: true, popup: true });
  }

  // ------------------------------------------------------------------ selecting events and days
  function selectEvent(ev, opts) {
    opts = opts || {};
    stopPlay();
    state.sel = ev;
    if (state.day < ev.ds || state.day > ev.de) state.day = ev.ds;
    if (state.mode === "now" && !isNow(ev, state.day)) state.day = ev.ds;
    renderAll();
    if (opts.center) {
      const [x, y] = toScreen(ev.lon, ev.lat);
      if (x < 60 || y < 60 || x > view.w - 60 || y > view.h - 60) centerOn(ev.lon, ev.lat, null, true);
    }
    if (opts.popup) { showPopup(ev); } else popup.hidden = true;
  }
  function setDay(d, keepSel) {
    d = Math.max(0, Math.min(LAST, Math.round(d)));
    state.day = d;
    if (!keepSel && state.sel && !(d >= state.sel.ds && d <= state.sel.de + 6)) { state.sel = null; popup.hidden = true; }
    renderAll();
  }
  let hashTimer = null;
  function writeHash() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const h = "#d=" + isoOf(state.day) + (state.sel ? "&e=" + state.sel.id : "");
      if (window.location.hash !== h) history.replaceState(null, "", h);
    }, 250);
  }
  function renderAll() {
    $("slider").value = state.day;
    $("tlDate").textContent = fmtDay(state.day, true);
    const f = frontAt(state.day);
    $("tlSub").textContent = "Day " + (state.day + 1) + " · " + phaseAt(state.day).name;
    $("cartKicker").textContent = f.line ? "Front line shown" : "Soviet border";
    $("cartDate").textContent = fmtDate(f.date);
    drawFronts();
    layoutOverlay();
    renderPanel();
    renderEventView();
    buildLegend();
    markTimeline();
    if (state.sel && !popup.hidden) placePopup(state.sel);
    writeHash();
  }

  // ------------------------------------------------------------------ timeline
  const slider = $("slider");
  const pct = (d) => (d / LAST) * 100;
  function buildTimeline() {
    const ph = $("tlPhases");
    for (const p of PHASES) {
      const b = el("button", "tl-phase", p.name);
      b.type = "button";
      b.style.left = pct(p.ds) + "%"; b.style.width = (pct(p.de + 1) - pct(p.ds)) + "%"; b.style.background = p.color;
      b.title = p.name + " (" + shortRange(p.s, p.e) + "): " + p.note;
      b.addEventListener("click", () => setDay(p.ds));
      ph.appendChild(b);
    }
    const mo = $("tlMonths");
    for (let m = 6; m <= 12; m++) {
      const d = m === 6 ? 0 : dayOf("1941-" + String(m).padStart(2, "0") + "-01");
      const s = el("span", m === 6 ? "tl-start" : null, m === 6 ? "22 Jun" : MON3[m - 1]);
      s.style.left = pct(d) + "%";
      mo.appendChild(s);
    }
    const ticks = $("tlTicks");
    for (const f of FRONTS) {
      const s = el("span", "tl-snap"); s.style.left = pct(f.day) + "%"; s.title = "Front line drawn for " + fmtDate(f.date);
      ticks.appendChild(s);
    }
    const evs = $("tlEvents");
    for (const ev of EVENTS) {
      const b = el("button", "tl-ev s" + ev.sig);
      b.type = "button"; b.tabIndex = -1;
      b.style.left = pct(ev.ds) + "%"; b.style.background = ev.sec.color;
      b.style.top = (ev.sig === 3 ? 3 : ev.sig === 2 ? 5 : 6) + "px";
      b.title = shortRange(ev.s, ev.e) + ": " + ev.n;
      b.setAttribute("aria-label", ev.n);
      b.addEventListener("click", () => selectEvent(ev, { center: true, popup: true }));
      ev.tick = b;
      evs.appendChild(b);
    }
  }
  function markTimeline() {
    for (const ev of EVENTS) {
      ev.tick.classList.toggle("sel", ev === state.sel);
      ev.tick.classList.toggle("off", !passes(ev));
    }
  }
  slider.addEventListener("input", () => { stopPlay(); setDay(+slider.value); });
  $("prevDay").addEventListener("click", () => { stopPlay(); setDay(state.day - 1); });
  $("nextDay").addEventListener("click", () => { stopPlay(); setDay(state.day + 1); });
  $("prevEv").addEventListener("click", () => { stopPlay(); stepEvent(-1, false); });
  $("nextEv").addEventListener("click", () => { stopPlay(); stepEvent(1, false); });
  const playBtn = $("playBtn");
  function stopPlay() {
    if (!state.playing) return;
    clearInterval(state.playing); state.playing = null;
    playBtn.textContent = "▶ Play"; playBtn.setAttribute("aria-pressed", "false");
  }
  function startPlay() {
    if (state.day >= LAST) setDay(0);
    state.sel = null; popup.hidden = true;
    playBtn.textContent = "❚❚ Pause"; playBtn.setAttribute("aria-pressed", "true");
    state.playing = setInterval(() => {
      if (state.day >= LAST) { stopPlay(); return; }
      setDay(state.day + 1);
    }, state.speed);
  }
  playBtn.addEventListener("click", () => (state.playing ? stopPlay() : startPlay()));
  $("speed").addEventListener("change", (e) => { state.speed = +e.target.value; if (state.playing) { stopPlay(); startPlay(); } });
  for (const b of $("modeSeg").querySelectorAll("button")) {
    b.addEventListener("click", () => {
      state.mode = b.dataset.mode;
      for (const x of $("modeSeg").querySelectorAll("button")) x.setAttribute("aria-pressed", x === b);
      renderAll();
    });
  }

  // ------------------------------------------------------------------ search
  const search = $("search"), results = $("searchResults");
  let resIdx = -1, resList = [];
  function runSearch() {
    const q = norm(search.value.trim());
    clear(results); resIdx = -1;
    if (q.length < 2) { results.hidden = true; search.setAttribute("aria-expanded", "false"); return; }
    const words = q.split(/\s+/);
    resList = EVENTS.filter((ev) => words.every((w) => ev.hay.includes(w)))
      .sort((a, b) => (b.hayName.includes(q) - a.hayName.includes(q)) || b.sig - a.sig || a.ds - b.ds).slice(0, 14);
    if (!resList.length) { const li = el("li", "empty", "No events found"); results.appendChild(li); }
    resList.forEach((ev, i) => {
      const li = el("li");
      li.id = "sr-" + i; li.setAttribute("role", "option");
      li.appendChild(shapeIcon(ev.type, ev.sec.color));
      const t = el("span");
      t.appendChild(el("span", "sr-name", ev.n));
      t.appendChild(el("span", "sr-meta", shortRange(ev.s, ev.e) + " · " + ev.p));
      li.appendChild(t);
      li.addEventListener("mousedown", (e) => e.preventDefault());
      li.addEventListener("click", () => chooseResult(i));
      results.appendChild(li);
    });
    results.hidden = false; search.setAttribute("aria-expanded", "true");
  }
  function chooseResult(i) {
    const ev = resList[i];
    if (!ev) return;
    results.hidden = true; search.setAttribute("aria-expanded", "false");
    if (!passes(ev)) { state.secs.add(ev.sec.id); state.types.add(ev.type.id); state.minSig = 1; syncFilterInputs(); }
    showTab("map");
    selectEvent(ev, { center: true, popup: true });
  }
  search.addEventListener("input", runSearch);
  search.addEventListener("keydown", (e) => {
    const items = [...results.querySelectorAll("li[role=option]")];
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!items.length) return;
      e.preventDefault();
      resIdx = (resIdx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((li, i) => li.setAttribute("aria-selected", i === resIdx));
      search.setAttribute("aria-activedescendant", items[resIdx].id);
      items[resIdx].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") { e.preventDefault(); chooseResult(resIdx >= 0 ? resIdx : 0); }
    else if (e.key === "Escape") { results.hidden = true; search.setAttribute("aria-expanded", "false"); }
  });
  search.addEventListener("blur", () => setTimeout(() => { results.hidden = true; search.setAttribute("aria-expanded", "false"); }, 150));

  // ------------------------------------------------------------------ layers and filters
  const layersBtn = $("layersBtn"), layersMenu = $("layersMenu");
  function togglePopover(open) {
    layersMenu.hidden = !open;
    layersBtn.setAttribute("aria-expanded", open);
  }
  layersBtn.addEventListener("click", () => togglePopover(layersMenu.hidden));
  layersMenu.querySelector(".pop-close").addEventListener("click", () => { togglePopover(false); layersBtn.focus(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !layersMenu.hidden) { togglePopover(false); layersBtn.focus(); } });
  document.addEventListener("pointerdown", (e) => {
    if (!layersMenu.hidden && !layersMenu.contains(e.target) && !layersBtn.contains(e.target)) togglePopover(false);
  });
  function buildFilters() {
    const sf = $("secFilters");
    for (const s of SECTORS) {
      const lab = el("label");
      const cb = el("input"); cb.type = "checkbox"; cb.checked = true; cb.dataset.sec = s.id;
      cb.addEventListener("change", () => { cb.checked ? state.secs.add(s.id) : state.secs.delete(s.id); filtersChanged(); });
      const dot = el("span", "swatch"); dot.style.background = s.color;
      lab.appendChild(cb); lab.appendChild(dot); lab.appendChild(el("span", null, s.name));
      lab.appendChild(el("span", "cnt", String(EVENTS.filter((ev) => ev.sec === s).length)));
      sf.appendChild(lab);
    }
    const tf = $("typeFilters");
    for (const t of TYPES) {
      const lab = el("label");
      const cb = el("input"); cb.type = "checkbox"; cb.checked = true; cb.dataset.type = t.id;
      cb.addEventListener("change", () => { cb.checked ? state.types.add(t.id) : state.types.delete(t.id); filtersChanged(); });
      lab.appendChild(cb); lab.appendChild(shapeIcon(t, "var(--muted)", 14)); lab.appendChild(el("span", null, t.name));
      lab.appendChild(el("span", "cnt", String(EVENTS.filter((ev) => ev.type === t).length)));
      tf.appendChild(lab);
    }
    for (const r of layersMenu.querySelectorAll("input[name=sig]")) r.addEventListener("change", () => { state.minSig = +r.value; filtersChanged(); });
    for (const r of layersMenu.querySelectorAll("input[name=names]")) r.addEventListener("change", () => { state.names = r.value; layoutOverlay(); });
    for (const r of layersMenu.querySelectorAll("input[name=units]")) r.addEventListener("change", () => { state.units = r.value; updateScale(); renderPanel(); });
    for (const cb of layersMenu.querySelectorAll("input[data-layer]")) {
      cb.addEventListener("change", () => { setLayer(cb.dataset.layer, cb.checked); });
    }
    $("resetFilters").addEventListener("click", () => {
      state.secs = new Set(SECTORS.map((s) => s.id)); state.types = new Set(TYPES.map((t) => t.id)); state.minSig = 1;
      state.layers = Object.assign({}, DEFAULT_LAYERS); state.names = "1941"; state.units = "km";
      syncFilterInputs(); filtersChanged(); updateScale();
    });
  }
  function setLayer(id, on) {
    state.layers[id] = on;
    const cb = layersMenu.querySelector("input[data-layer=" + id + "]");
    if (cb) cb.checked = on;
    if (id === "plan") $("planBtn").setAttribute("aria-pressed", on);
    renderAll();
  }
  function syncFilterInputs() {
    for (const cb of layersMenu.querySelectorAll("input[data-sec]")) cb.checked = state.secs.has(cb.dataset.sec);
    for (const cb of layersMenu.querySelectorAll("input[data-type]")) cb.checked = state.types.has(cb.dataset.type);
    for (const cb of layersMenu.querySelectorAll("input[data-layer]")) cb.checked = !!state.layers[cb.dataset.layer];
    for (const r of layersMenu.querySelectorAll("input[name=sig]")) r.checked = +r.value === state.minSig;
    for (const r of layersMenu.querySelectorAll("input[name=names]")) r.checked = r.value === state.names;
    for (const r of layersMenu.querySelectorAll("input[name=units]")) r.checked = r.value === state.units;
    $("planBtn").setAttribute("aria-pressed", state.layers.plan);
  }
  function filtersChanged() {
    const n = (SECTORS.length - state.secs.size) + (TYPES.length - state.types.size) + (state.minSig > 1 ? 1 : 0);
    const badge = $("filterBadge"); badge.hidden = !n; badge.textContent = n;
    if (state.sel && !passes(state.sel)) { state.sel = null; popup.hidden = true; }
    renderAll();
  }
  $("planBtn").addEventListener("click", () => {
    const on = !state.layers.plan;
    setLayer("plan", on);
    if (on) fitArea("all", true);
  });

  // ------------------------------------------------------------------ tabs
  const TABS = ["map", "plan", "outcome", "failure", "quiz", "about"];
  function showTab(id) {
    for (const t of TABS) $(t + "View").hidden = t !== id;
    for (const b of document.querySelectorAll(".mainnav button")) {
      if (b.dataset.tab === id) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    }
    if (id === "map") { stopPlay(); requestAnimationFrame(resize); }
    else { stopPlay(); window.scrollTo(0, 0); }
  }
  for (const b of document.querySelectorAll(".mainnav button")) b.addEventListener("click", () => showTab(b.dataset.tab));
  $("showPlanBtn").addEventListener("click", () => { showTab("map"); setDay(0); setLayer("plan", true); requestAnimationFrame(() => fitArea("all", false)); });

  // ------------------------------------------------------------------ theme
  const root = document.documentElement;
  const sysDark = () => window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  function themeIcon() { const dark = root.dataset.theme ? root.dataset.theme === "dark" : sysDark(); $("themeBtn").textContent = dark ? "☀" : "☾"; }
  $("themeBtn").addEventListener("click", () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : sysDark();
    root.dataset.theme = dark ? "light" : "dark";
    themeIcon();
  });
  themeIcon();

  // ------------------------------------------------------------------ plan table, glossary, quiz
  function buildPages() {
    const tb = $("planTable");
    const AGCOL = { north: "#2f6db3", center: "#c4561c", south: "#2e8540", finland: "#7b4bb5" };
    for (const g of PLAN.groups) {
      const tr = el("tr");
      const th = el("th", "ag-name"); th.scope = "row";
      const sw = el("span", "swatch"); sw.style.background = AGCOL[g.id]; th.appendChild(sw); th.appendChild(document.createTextNode(g.name));
      tr.appendChild(th); tr.appendChild(el("td", null, g.cmd)); tr.appendChild(el("td", null, g.force)); tr.appendChild(el("td", null, g.goal));
      tb.appendChild(tr);
    }
    const gl = $("glossary");
    for (const [term, def] of window.BB_GLOSSARY) { gl.appendChild(el("dt", null, term)); gl.appendChild(el("dd", null, def)); }
    buildQuiz();
  }
  function buildQuiz() {
    const list = $("quizList"); clear(list);
    let answered = 0, right = 0;
    const score = () => { $("quizScore").textContent = answered ? "Score: " + right + " / " + answered + (answered === window.BB_QUIZ.length ? " – all done!" : "") : ""; };
    window.BB_QUIZ.forEach((item) => {
      const li = el("li");
      li.appendChild(el("p", "q", item.q));
      const opts = el("div", "opts");
      const fb = el("p", "fb"); fb.hidden = true; fb.setAttribute("aria-live", "polite");
      item.a.forEach((txt, i) => {
        const b = el("button", "opt", txt); b.type = "button";
        b.addEventListener("click", () => {
          answered++; if (i === item.c) right++;
          for (const x of opts.children) x.disabled = true;
          b.classList.add(i === item.c ? "right" : "wrong");
          opts.children[item.c].classList.add("right");
          fb.textContent = (i === item.c ? "✔ Correct. " : "✘ Not quite. ") + item.why;
          fb.hidden = false;
          score();
        });
        opts.appendChild(b);
      });
      li.appendChild(opts); li.appendChild(fb);
      list.appendChild(li);
    });
    score();
  }
  $("quizReset").addEventListener("click", buildQuiz);

  // ------------------------------------------------------------------ start
  buildTimeline();
  buildFilters();
  buildPages();
  // read the date and event from the address (#d=1941-08-10&e=kiev)
  function readHash() {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const hd = params.get("d"), he = params.get("e");
    if (hd && /^1941-\d\d-\d\d$/.test(hd)) { const d = dayOf(hd); if (d >= 0 && d <= LAST) state.day = d; }
    state.sel = he && evById[he] ? evById[he] : null;
    if (state.sel && !hd) state.day = state.sel.ds;
  }
  readHash();
  window.addEventListener("hashchange", () => { stopPlay(); readHash(); popup.hidden = true; renderAll(); });
  new ResizeObserver(() => resize()).observe(wrap);
  const r0 = wrap.getBoundingClientRect();
  view.w = r0.width || 800; view.h = r0.height || 600;
  svg.setAttribute("viewBox", "0 0 " + view.w + " " + view.h);
  fitArea("front", false);
  if (view.h < 640 || view.w < 760) { $("legendToggle").setAttribute("aria-expanded", "false"); $("legendBody").hidden = true; }
  renderAll();
  // keyboard: arrow keys move the date when the map has focus
  wrap.tabIndex = 0;
  wrap.setAttribute("aria-label", "Map. Use the left and right arrow keys to change the date, plus and minus to zoom.");
  wrap.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); stopPlay(); setDay(state.day + (e.shiftKey ? 7 : 1)); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stopPlay(); setDay(state.day - (e.shiftKey ? 7 : 1)); }
    else if (e.key === "+" || e.key === "=") zoomAt(1.4, view.w / 2, view.h / 2);
    else if (e.key === "-") zoomAt(1 / 1.4, view.w / 2, view.h / 2);
  });
})();
