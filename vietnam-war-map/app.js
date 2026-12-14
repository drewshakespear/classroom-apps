/* The Vietnam War, 1945–1975: interactive map and timeline.
   Data: map.js (VW_MAP), reference.js, control.js, events-*.js (VW_EVENTS).
   Everything is built with createElement / textContent; nothing is stored or sent anywhere. */
(function () {
  "use strict";

  const MAP = window.VW_MAP;
  const CATS = window.VW_CATEGORIES;
  const WARS = window.VW_WARS;
  const TYPES = window.VW_TYPES;
  const NATIONS = window.VW_NATIONS;
  const CONTEXT = window.VW_CONTEXT;
  const CONTROL = window.VW_CONTROL;
  const GOV = window.VW_GOV;
  const ZONES = window.VW_ZONES;
  const NAMES = window.VW_NAMES;
  const PLACES = window.VW_PLACES;
  const LINES = window.VW_LINES;
  const BASES = window.VW_BASES;
  const SITUATION = window.VW_SITUATION;
  const TROOPS = window.VW_TROOPS;
  const EVENTS = window.VW_EVENTS.slice();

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
  const Y0 = 1945, M0 = 9; // September 1945
  const NMONTHS = (1975 - Y0) * 12 + (12 - M0) + 1; // to December 1975 = 364
  const pad = (n) => String(n).padStart(2, "0");
  function parseDate(s) { const [y, m, d] = s.split("-").map(Number); return { y, m, d: d || 1 }; }
  function monthIdx(s) { const { y, m } = parseDate(s); return Math.max(0, Math.min(NMONTHS - 1, (y - Y0) * 12 + (m - M0))); }
  function ymOf(i) { const t = i + M0 - 1; return { y: Y0 + Math.floor(t / 12), m: (t % 12) + 1 }; }
  function monthName(i) { const { y, m } = ymOf(i); return MONTHS[m - 1] + " " + y; }
  function monthKey(i) { const { y, m } = ymOf(i); return y + "-" + pad(m); }
  function lastDay(i) { const { y, m } = ymOf(i); return y + "-" + pad(m) + "-" + pad(new Date(Date.UTC(y, m, 0)).getUTCDate()); }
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
  const warById = Object.fromEntries(WARS.map((w) => [w.id, w]));
  const typeById = Object.fromEntries(TYPES.map((t) => [t.id, t]));
  const natById = Object.fromEntries(NATIONS.map((n) => [n.id, n]));
  const ctlById = Object.fromEntries(CONTROL.map((c) => [c.id, c]));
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

  // ------------------------------------------------------------------ state
  const state = {
    m: 0, day: null, mode: "now", sel: null,
    cats: new Set(CATS.map((c) => c.id)), types: new Set(TYPES.map((t) => t.id)), nats: new Set(NATIONS.map((n) => n.id)), minSig: 1,
    layers: { control: true, zones: true, regions: true, corps: false, dmz: true, trail: true, forts: true, bases: false, rivers: true, rivernames: true,
      cities: true, countries: true, eventlabels: false, grid: false, legend: true },
    style: "auto", colorBy: "cat", dotScale: 1, pulse: true, units: "km", speed: 1200, showContext: true,
    query: "", matches: null, playing: null, tour: null,
  };
  const curDate = () => state.day || lastDay(state.m);

  // value of a [[from, value], ...] list at a date
  function stepAt(steps, date) {
    let v = null;
    for (const st of steps) if (date >= st[0]) v = st[1];
    return v;
  }

  // ------------------------------------------------------------------ projection
  const DEG = Math.PI / 180;
  const K = MAP.width / ((MAP.lon1 - MAP.lon0) * DEG);
  const ym = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * DEG) / 2));
  const YTOP = ym(MAP.lat1);
  const proj = (lon, lat) => [(lon - MAP.lon0) * DEG * K, (YTOP - ym(lat)) * K];
  const unproj = (x, y) => [x / K / DEG + MAP.lon0, (2 * Math.atan(Math.exp(YTOP - y / K)) - Math.PI / 2) / DEG];
  const lineD = (pts) => pts.map((p, i) => { const [x, y] = proj(p[0], p[1]); return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }).join("");
  const ringD = (pts) => lineD(pts) + "Z";

  // ------------------------------------------------------------------ build the base map
  const svg = $("map");
  const wrap = $("mapwrap");
  const defs = sv("defs", null, svg);
  function hatch(id, angle, cls, gap) {
    const g = gap || 7;
    const p = sv("pattern", { id, patternUnits: "userSpaceOnUse", width: g, height: g, patternTransform: "rotate(" + angle + ")" }, defs);
    sv("line", { x1: 0, y1: 0, x2: 0, y2: g, class: cls }, p);
    return p;
  }
  hatch("hatchContested", 45, "h-contested", 6);
  hatch("hatchCn", -45, "h-cn", 9);
  hatch("hatchGb", 45, "h-gb", 9);
  hatch("hatchDmz", 90, "h-dmz", 4);

  const world = sv("g", { id: "world" }, svg);
  sv("rect", { class: "sea", x: -5000, y: -5000, width: MAP.width + 10000, height: MAP.height + 10000 }, world);
  const gGrid = sv("g", { class: "grid-g" }, world);
  for (let lon = 92; lon <= 122; lon += 2) sv("path", { class: "grid", d: lineD([[lon, MAP.lat0], [lon, MAP.lat1]]) }, gGrid);
  for (let lat = 0; lat <= 26; lat += 2) sv("path", { class: "grid", d: lineD([[MAP.lon0, lat], [MAP.lon1, lat]]) }, gGrid);
  const gUnits = sv("g", null, world);
  const unitEls = {}, unitD = {};
  for (const u of MAP.units) {
    unitD[u.id] = u.d;
    const p = sv("path", { class: "unit", d: u.d }, gUnits);
    p.dataset.unit = u.id;
    unitEls[u.id] = p;
  }
  // zones, clipped to their country
  const gZones = sv("g", null, world);
  const zoneEls = [];
  const clipCache = {};
  function clipFor(ids) {
    const key = ids.join("-");
    if (clipCache[key]) return clipCache[key];
    const cp = sv("clipPath", { id: "clip-" + key }, defs);
    for (const id of ids) sv("path", { d: unitD[id] }, cp);
    clipCache[key] = "url(#clip-" + key + ")";
    return clipCache[key];
  }
  ZONES.forEach((z, i) => {
    let d;
    if (z.map) d = MAP[z.map];
    else {
      d = ringD(z.pts);
      for (const r of z.extra || []) d += ringD(r);
      for (const h of z.holes || []) d += ringD(h);
    }
    const attrs = { class: "zone", d, "fill-rule": "evenodd" };
    if (z.clip) attrs["clip-path"] = clipFor(z.clip);
    const p = sv("path", attrs, gZones);
    p.dataset.zone = String(i);
    zoneEls.push(p);
  });
  const gBorders = sv("g", { class: "borders" }, world);
  const borderEls = {};
  for (const u of MAP.units) borderEls[u.id] = sv("path", { class: "border", d: u.d }, gBorders);
  const gThai = sv("path", { class: "thai-annex", d: MAP.thaiAnnex }, world);
  const gRegions = sv("path", { class: "regions", d: MAP.regions }, world);
  const gCorps = sv("path", { class: "corps", d: MAP.corps }, world);
  const gDmz = sv("g", null, world);
  sv("path", { class: "dmz", d: MAP.dmz }, gDmz);
  sv("path", { class: "partition", d: MAP.partition }, gDmz);
  const gLakes = sv("g", null, world);
  for (const d of MAP.lakes) sv("path", { class: "lake", d }, gLakes);
  const gRivers = sv("g", null, world);
  for (const r of MAP.rivers) sv("path", { class: "river", d: r.d }, gRivers);
  const gLines = sv("g", null, world);
  const lineEls = LINES.map((l, i) => {
    let d = lineD(l.pts);
    for (const x of l.extra || []) d += lineD(x);
    const g = sv("g", { class: "mline k-" + l.kind }, gLines);
    sv("path", { class: "ml-casing", d }, g);
    sv("path", { class: "ml-main", d }, g);
    sv("path", { class: "ml-hit", d }, g);
    g.dataset.line = String(i);
    return g;
  });
  const overlay = sv("g", { id: "overlay" }, svg);
  const gLabels = sv("g", null, overlay);
  const gBases = sv("g", null, overlay);
  const gEvents = sv("g", null, overlay);

  // ------------------------------------------------------------------ view (pan and zoom)
  const view = { k: 1, tx: 0, ty: 0, w: 800, h: 600 };
  let layoutView = null;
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
  const ZMAX = 30;
  function clampView() {
    view.k = Math.max(minK(), Math.min(ZMAX, view.k));
    const mw = MAP.width * view.k, mh = MAP.height * view.k;
    const padX = view.w * 0.5, padY = view.h * 0.5;
    view.tx = Math.min(padX, Math.max(view.w - mw - padX, view.tx));
    view.ty = Math.min(padY, Math.max(view.h - mh - padY, view.ty));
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
  let anim = null;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animateTo(t, animate) {
    if (anim) cancelAnimationFrame(anim);
    if (!animate || reduceMotion) { Object.assign(view, t); clampView(); applyView(true); return; }
    const s = { k: view.k, tx: view.tx, ty: view.ty }, t0 = performance.now(), dur = 450;
    const step = (now) => {
      const f = Math.min(1, (now - t0) / dur), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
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
    const k = Math.max(minK(), Math.min(ZMAX, view.k * factor));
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
  const VN_BOX = [100.2, 8.3, 110.2, 23.5];
  const zoomVietnam = (a) => fitBounds(VN_BOX[0], VN_BOX[1], VN_BOX[2], VN_BOX[3], a);
  const ZOOMS = { vn: VN_BOX, north: [102.0, 19.0, 108.2, 23.4], south: [104.2, 8.4, 109.6, 14.8], laos: [100.0, 13.6, 108.0, 22.6],
    region: [MAP.lon0, MAP.lat0, MAP.lon1, MAP.lat1] };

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
    if (!pointers.has(e.pointerId)) return;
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
  $("zoomVn").addEventListener("click", () => zoomVietnam(true));
  $("zoomRegion").addEventListener("click", () => fitBounds(...ZOOMS.region, true));
  for (const b of document.querySelectorAll("[data-zoom]")) b.addEventListener("click", () => fitBounds(...ZOOMS[b.dataset.zoom], true));

  function updateScale() {
    const cy = (view.h / 2 - view.ty) / view.k;
    const lat = unproj(0, cy)[1];
    const kmPerPx = (6371 * DEG * Math.cos(lat * DEG)) / (K * DEG * view.k);
    const unitKm = state.units === "km" ? 1 : 1.609344;
    const perPx = kmPerPx / unitKm;
    const nice = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
    let len = nice[0];
    for (const n of nice) if (n / perPx <= 110) len = n;
    $("scaleBar").style.width = Math.round(len / perPx) + "px";
    $("scaleLbl").textContent = len + (state.units === "km" ? " km" : " mi");
  }

  // ------------------------------------------------------------------ control of territory for the current date
  const CTL_CLASSES = CONTROL.map((c) => "g-" + c.id).concat(["g-annex"]);
  let shownControl = new Set();
  function paintControl() {
    const date = curDate();
    shownControl = new Set();
    for (const u of MAP.units) {
      const g = GOV[u.id];
      const p = unitEls[u.id], b = borderEls[u.id];
      const visible = !g || !g.show || (date >= g.show[0] && date <= g.show[1]);
      p.style.display = visible ? "" : "none";
      b.style.display = visible ? "" : "none";
      p.classList.remove(...CTL_CLASSES);
      if (visible && g) {
        const c = stepAt(g.steps, date);
        if (c) { p.classList.add("g-" + c); shownControl.add(c); }
      }
    }
    ZONES.forEach((z, i) => {
      const p = zoneEls[i];
      const c = stepAt(z.steps, date);
      p.classList.remove(...CTL_CLASSES);
      if (c) { p.classList.add("g-" + c); p.style.display = ""; if (c !== "annex") shownControl.add(c); }
      else p.style.display = "none";
    });
    // dated lines and layers
    LINES.forEach((l, i) => { lineEls[i].style.display = date >= l.from && date < l.to && layerOn(l.kind) ? "" : "none"; });
    gRegions.style.display = state.layers.regions && date < "1954-07-21" ? "" : "none";
    gCorps.style.display = state.layers.corps && date >= "1962-01-01" && date < "1975-04-30" ? "" : "none";
    gDmz.style.display = state.layers.dmz && date >= "1954-07-21" ? "" : "none";
    gThai.style.display = state.layers.zones && date < "1946-12-10" ? "" : "none";
  }
  const layerOn = (kind) => (kind === "trail" || kind === "sea" || kind === "route" ? state.layers.trail : state.layers.forts);
  // all dates on which the map changes, for the day buttons under the timeline
  const CHANGE_DATES = (() => {
    const s = new Set();
    for (const id in GOV) for (const st of GOV[id].steps) s.add(st[0]);
    for (const id in GOV) if (GOV[id].show) s.add(GOV[id].show[0]);
    for (const z of ZONES) for (const st of z.steps) s.add(st[0]);
    for (const n of NAMES) s.add(n.from);
    for (const l of LINES) { s.add(l.from); }
    return [...s].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  })();
  function changesInMonth(m) {
    const key = monthKey(m);
    return CHANGE_DATES.filter((d) => d.slice(0, 7) === key);
  }
  function zoneChanges(m) {
    // zones and governments whose status changes during month m
    const key = monthKey(m), out = [];
    ZONES.forEach((z) => {
      z.steps.forEach((st, j) => {
        if (st[0].slice(0, 7) !== key || st[0] === "1945-09-01") return;
        const prev = j ? z.steps[j - 1][1] : null;
        if (prev === st[1]) return;
        out.push({ date: st[0], name: z.name, from: prev, to: st[1], note: z.note });
      });
    });
    for (const n of NAMES) if (n.from.slice(0, 7) === key && n.from !== "1945-09-01") out.push({ date: n.from, rename: true, name: titleCase(n.n) + (n.sub ? " (" + n.sub + ")" : "") });
    return out.sort((a, b) => (a.date < b.date ? -1 : 1));
  }
  function titleCase(s) {
    if (s !== s.toUpperCase()) return s;
    return s.toLowerCase().replace(/(^|[\s(-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Of|The|And)\b/g, (w) => w.toLowerCase()).replace(/^the/, "The").replace(/'S\b/g, "'s");
  }

  // ------------------------------------------------------------------ which events are shown
  function passesFilters(ev) {
    return state.cats.has(ev.c) && state.types.has(ev.t) && ev.sig >= state.minSig && ((ev.na || []).length === 0 || (ev.na || []).some((n) => state.nats.has(n)));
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
  function colorOf(ev) { return state.colorBy === "war" ? warById[ev.cat.war].color : ev.cat.color; }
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
    else if (shape === "triangle") { const s = r * 1.3; n = sv("path", Object.assign(a, { d: `M0 ${-s}L${s * 0.95} ${s * 0.7}L${-s * 0.95} ${s * 0.7}Z` }), parent); }
    else if (shape === "hexagon") {
      const pts = []; for (let i = 0; i < 6; i++) pts.push((r * 1.12 * Math.cos((i * Math.PI) / 3)).toFixed(2) + " " + (r * 1.12 * Math.sin((i * Math.PI) / 3)).toFixed(2));
      n = sv("path", Object.assign(a, { d: "M" + pts.join("L") + "Z" }), parent);
    } else if (shape === "star") {
      const pts = []; const R = r * 1.45, ri = R * 0.47;
      for (let i = 0; i < 10; i++) { const rr = i % 2 ? ri : R, an = -Math.PI / 2 + (i * Math.PI) / 5; pts.push((rr * Math.cos(an)).toFixed(2) + " " + (rr * Math.sin(an)).toFixed(2)); }
      n = sv("path", Object.assign(a, { d: "M" + pts.join("L") + "Z" }), parent);
    }
    return n;
  }

  // ------------------------------------------------------------------ overlay layout (labels, bases and dots, in screen pixels)
  const RIVER_LABELS = [["Mekong", 105.75, 15.6], ["Mekong", 102.2, 18.15], ["Red River", 104.75, 21.95], ["Black River", 104.0, 21.55], ["Ben Hai", 106.8, 17.04],
    ["Perfume", 107.5, 16.33], ["Bassac", 105.4, 10.38], ["Nam Ou", 102.45, 20.6], ["Chao Phraya", 100.3, 15.1], ["Saigon River", 106.4, 11.2], ["Ma River", 104.9, 20.37],
    ["Irrawaddy", 95.2, 19.0], ["Salween", 97.9, 18.6], ["Tonle Sap", 104.1, 12.75], ["Srepok", 107.3, 12.9], ["Xi River", 111.3, 23.55]];
  let evPos = new Map();
  function placeName(p, date) {
    for (const [a, b, alt] of p[4] || []) if (date >= a && date < b) return alt;
    return p[0];
  }
  function layoutOverlay() {
    layoutView = { k: view.k, tx: view.tx, ty: view.ty };
    overlay.removeAttribute("transform");
    clear(gLabels); clear(gEvents); clear(gBases);
    const date = curDate();
    const S = (lon, lat) => { const [x, y] = proj(lon, lat); return [x * view.k + view.tx, y * view.k + view.ty]; };
    const onScreen = (p, m) => p[0] > -m && p[0] < view.w + m && p[1] > -m && p[1] < view.h + m;
    const boxes = [];
    const fits = (b) => !boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const zoomLevel = view.k * (MAP.width / 2000) / 1.6; // about 1 = Vietnam fills a laptop screen

    // event dots first (they win over labels)
    const vis = visibleEvents();
    const placed = [];
    const ordered = vis.slice().sort((a, b) => b[0].sig - a[0].sig || (a[1] === "now" ? -1 : 1));
    evPos = new Map();
    for (const [ev, st] of ordered) {
      const p0 = S(ev.lon, ev.lat);
      if (!onScreen(p0, 60)) continue;
      const r = SIZE[ev.sig] * state.dotScale * (st === "past" ? 0.8 : 1);
      let p = p0.slice();
      const minD = (q, rr) => placed.every((o) => o.st === "past" || Math.hypot(o.p[0] - q[0], o.p[1] - q[1]) >= o.r + rr + 2);
      // spread out overlapping dots of this month; faded earlier events and the busy "All" view stay where they happened
      const maxRing = st === "past" ? 0 : state.mode === "all" ? 2 : 7;
      if (maxRing && !minD(p, r)) {
        let found = false;
        for (let ring = 1; ring <= maxRing && !found; ring++) {
          const dist = ring * (r + 5), n = 6 + ring * 4;
          for (let i = 0; i < n; i++) {
            const an = (i / n) * Math.PI * 2 - Math.PI / 2;
            const q = [p0[0] + Math.cos(an) * dist, p0[1] + Math.sin(an) * dist];
            if (minD(q, r)) { p = q; found = true; break; }
          }
        }
      }
      placed.push({ ev, st, p, p0, r });
    }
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
    if (state.layers.eventlabels) {
      for (const o of placed.slice().sort((a, b) => b.ev.sig - a.ev.sig)) {
        if (o.st === "past" && o.ev !== state.sel) continue;
        const txt = o.ev.n.replace(/ \(.*\)$/, "").replace(/:.*$/, "");
        const w = txt.length * 6.2, x = o.p[0] + o.r + 4, y = o.p[1] + 4;
        const b = [x, y - 11, x + w, y + 3];
        if (!fits(b)) continue;
        boxes.push(b);
        const t = sv("text", { class: "lbl-event", x, y }, gLabels); t.textContent = txt;
      }
    }
    // bases
    if (state.layers.bases) {
      for (const [name, lon, lat, kind, from, to, side] of BASES) {
        if (!(date >= from && date < to)) continue;
        const p = S(lon, lat);
        if (!onScreen(p, 20)) continue;
        const g = sv("g", { class: "base side-" + side, transform: `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})` }, gBases);
        sv("rect", { x: -6, y: -6, width: 12, height: 12, rx: kind === "carrier" ? 6 : 2 }, g);
        const t = sv("text", { y: 3.6, "text-anchor": "middle" }, g); t.textContent = { air: "A", naval: "N", army: "B", carrier: "C" }[kind];
        const tt = sv("title", null, g); tt.textContent = name;
        boxes.push([p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6]);
        if (zoomLevel >= 1.6) {
          const w = name.length * 5.6, b = [p[0] + 9, p[1] - 8, p[0] + 9 + w, p[1] + 4];
          if (fits(b)) { boxes.push(b); const l = sv("text", { class: "lbl-base", x: p[0] + 9, y: p[1] + 3.5 }, gLabels); l.textContent = name; }
        }
      }
    }
    // country names
    if (state.layers.countries) {
      for (const n of NAMES) {
        if (!(date >= n.from && date < n.to)) continue;
        if (n.k === 3 && zoomLevel < 0.75) continue;
        const p = S(n.lon, n.lat);
        if (!onScreen(p, 150)) continue;
        const fs = n.k === 1 ? 13 : n.k === 2 ? 11.5 : 10.5;
        const w = n.n.length * fs * 0.78, ws = n.sub ? n.sub.length * 5.6 : 0;
        let y = null, b = null, withSub = !!n.sub;
        const tries = n.k === 1 ? [0, -20, 20, -40, 40, -60, 60] : [0, -16, 16];
        for (const sub of n.sub ? [true, false] : [false]) {
          for (const dy of tries) {
            const hw = Math.max(w, sub ? ws : 0) / 2;
            const bb = [p[0] - hw, p[1] + dy - fs, p[0] + hw, p[1] + dy + 4 + (sub ? 13 : 0)];
            if (fits(bb)) { y = p[1] + dy; b = bb; withSub = sub; break; }
          }
          if (b) break;
        }
        if (!b) continue;
        boxes.push(b);
        const t = sv("text", { class: "lbl-country k" + n.k, x: p[0], y, "text-anchor": "middle" }, gLabels); t.textContent = n.n;
        if (withSub) { const s = sv("text", { class: "lbl-country-sub", x: p[0], y: y + 13, "text-anchor": "middle" }, gLabels); s.textContent = n.sub; }
      }
      if (state.layers.regions && date < "1954-07-21" && zoomLevel >= 0.7) {
        for (const [name, [lon, lat]] of Object.entries(MAP.regionLabels)) {
          const p = S(lon, lat);
          const w = name.length * 8, b = [p[0] - w / 2, p[1] - 10, p[0] + w / 2, p[1] + 3];
          if (!onScreen(p, 30) || !fits(b)) continue;
          boxes.push(b);
          const t = sv("text", { class: "lbl-region", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
        }
      }
      if (state.layers.corps && date >= "1962-01-01" && date < "1975-04-30" && zoomLevel >= 0.9) {
        for (const [name, [lon, lat]] of Object.entries(MAP.corpsLabels)) {
          const p = S(lon, lat), txt = name + " Corps";
          const w = txt.length * 7.5, b = [p[0] - w / 2, p[1] - 10, p[0] + w / 2, p[1] + 3];
          if (!onScreen(p, 30) || !fits(b)) continue;
          boxes.push(b);
          const t = sv("text", { class: "lbl-corps", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = txt;
        }
      }
      for (const [name, lon, lat, k] of window.VW_SEAS) {
        if (k === 3 && zoomLevel < 0.9) continue;
        const p = S(lon, lat);
        if (!onScreen(p, 60)) continue;
        const w = name.length * (k === 1 ? 9 : 7), b = [p[0] - w / 2, p[1] - 10, p[0] + w / 2, p[1] + 3];
        if (!fits(b)) continue;
        boxes.push(b);
        const t = sv("text", { class: "lbl-sea k" + k, x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
      }
    }
    if (state.layers.cities) {
      const minRank = zoomLevel < 0.6 ? 1 : zoomLevel < 1.1 ? 2 : zoomLevel < 2.2 ? 3 : 4;
      const places = PLACES.filter((p) => p[3] <= minRank).sort((a, b) => a[3] - b[3]);
      for (const pl of places) {
        const [, lon, lat, k] = pl;
        const name = placeName(pl, date);
        const p = S(lon, lat);
        if (!onScreen(p, 10)) continue;
        const fs = k === 1 ? 13.5 : k === 4 ? 11 : 12;
        const w = name.length * fs * 0.55;
        const dotB = [p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3];
        if (k > 1 && !fits(dotB)) continue;
        const opts = [[p[0] + 6, p[1] + 4, "start"], [p[0] - 6, p[1] + 4, "end"], [p[0], p[1] - 7, "middle"], [p[0], p[1] + fs + 5, "middle"]];
        let pos = null;
        for (const [x, y, an] of opts) {
          const x0 = an === "start" ? x : an === "end" ? x - w : x - w / 2;
          const b = [x0, y - fs + 2, x0 + w, y + 3];
          if (fits(b)) { pos = [x, y, an, b]; break; }
        }
        if (!pos) continue;
        boxes.push(pos[3], dotB);
        sv("circle", { class: "city-dot k" + k, cx: p[0], cy: p[1], r: k === 1 ? 3.4 : 2.4 }, gLabels);
        const t = sv("text", { class: "lbl-city k" + k + (name !== pl[0] ? " renamed" : ""), x: pos[0], y: pos[1], "text-anchor": pos[2] }, gLabels); t.textContent = name;
      }
    }
    if (state.layers.dmz && date >= "1954-07-21" && zoomLevel >= 1.2) {
      const p = S(106.25, 17.22);
      const t = sv("text", { class: "lbl-dmz", x: p[0], y: p[1], "text-anchor": "end" }, gLabels); t.textContent = "DMZ (17th parallel)";
    }
    if (state.layers.rivers && state.layers.rivernames && zoomLevel >= 1.3) {
      for (const [name, lon, lat] of RIVER_LABELS) {
        const p = S(lon, lat);
        if (!onScreen(p, 20)) continue;
        const w = name.length * 6, b = [p[0] - w / 2, p[1] - 9, p[0] + w / 2, p[1] + 3];
        if (!fits(b)) continue;
        boxes.push(b);
        const t = sv("text", { class: "lbl-river", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
      }
    }
    if (state.layers.trail && zoomLevel >= 1.0) {
      LINES.forEach((l, i) => {
        if (lineEls[i].style.display === "none" || !l.note) return;
        const mid = l.pts[Math.floor(l.pts.length / 2)];
        const p = S(mid[0], mid[1]);
        const w = l.name.length * 5.8, b = [p[0] + 6, p[1] - 9, p[0] + 6 + w, p[1] + 3];
        if (!onScreen(p, 20) || !fits(b)) return;
        boxes.push(b);
        const t = sv("text", { class: "lbl-line k-" + l.kind, x: p[0] + 6, y: p[1] }, gLabels); t.textContent = l.name;
      });
    }
    if (!$("popup").hidden && state.sel) positionPopup();
  }

  // ------------------------------------------------------------------ tooltip and popups
  const tooltip = $("tooltip");
  function showTooltipText(title, sub, p) {
    clear(tooltip);
    tooltip.append(document.createTextNode(title));
    if (sub) tooltip.append(el("small", null, sub));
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
    if (!g || (drag && moved)) return;
    const ev = evById[g.dataset.id], p = evPos.get(ev.id);
    if (p && ($("popup").hidden || state.sel !== ev)) showTooltipText(ev.n, shortRange(ev.s, ev.e) + " · " + ev.cat.short, [p[0] + (view.tx - layoutView.tx), p[1] + (view.ty - layoutView.ty)]);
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
    selectEvent(evById[g.dataset.id], { popup: true, pan: false });
  });

  const popup = $("popup");
  let popupAt = null; // [lon, lat] for place popups
  function openPopup(ev) {
    popupAt = null;
    $("popTag").textContent = ev.cat.short + " · " + typeById[ev.t].name;
    $("popTag").style.background = colorOf(ev);
    $("popTitle").textContent = ev.n;
    $("popDate").textContent = fmtRange(ev.s, ev.e) + " · " + ev.p;
    $("popDesc").textContent = ev.d;
    $("popMore").hidden = false;
    popup.hidden = false;
    positionPopup();
  }
  // clicking land or a line: what is this place, who controls it now
  function placeInfo(target, clientX, clientY) {
    const date = curDate();
    const r = wrap.getBoundingClientRect();
    const sx = clientX - r.left, sy = clientY - r.top;
    const [lon, lat] = unproj((sx - view.tx) / view.k, (sy - view.ty) / view.k);
    let title = "", ctl = null, note = "", tag = "Territory";
    if (target.dataset.line != null) {
      const l = LINES[Number(target.dataset.line)];
      title = l.name; tag = { trail: "Supply route", sea: "Sea route", fort: "Fortified line", route: "Road" }[l.kind];
      note = (l.note || "") + " Shown " + fmtDate(l.from) + (l.to < "1976" ? " – " + fmtDate(l.to) : "") + ".";
    } else if (target.dataset.zone != null) {
      const z = ZONES[Number(target.dataset.zone)];
      ctl = stepAt(z.steps, date);
      title = z.name; note = z.note || ""; tag = "Area of control";
    } else if (target.dataset.unit) {
      const id = target.dataset.unit;
      const g = GOV[id];
      ctl = g ? stepAt(g.steps, date) : null;
      const nm = countryNameAt(id, date, lon, lat);
      title = nm || "Country";
      tag = "Country";
      note = ctl && ctlById[ctl] ? ctlById[ctl].note + "." : "";
    } else return false;
    $("popTag").textContent = tag + (ctl && ctlById[ctl] ? " · " + ctlById[ctl].name : "");
    $("popTag").style.background = ctl ? "var(--c-" + ctl + "-strong)" : "#555";
    $("popTitle").textContent = title;
    $("popDate").textContent = "As of " + fmtDate(date);
    $("popDesc").textContent = note;
    $("popMore").hidden = true;
    popupAt = [lon, lat];
    state.sel = null; showMonthPanel();
    popup.hidden = false;
    positionPopup();
    layoutOverlay();
    return true;
  }
  function countryNameAt(id, date, lon, lat) {
    // the current name label that lies inside this country (largest first, then nearest)
    if (id === "mo") return "Macau (Portuguese)";
    const shape = unitEls[id];
    let best = null, bs = 1e9;
    for (const n of NAMES) {
      if (!(date >= n.from && date < n.to)) continue;
      const [x, y] = proj(n.lon, n.lat);
      let inside = false;
      try { inside = shape.isPointInFill(new DOMPoint(x, y)); } catch (e) { inside = false; }
      const score = (inside ? 0 : 1000) + n.k * 100 + Math.hypot(n.lon - lon, n.lat - lat);
      if (score < bs) { bs = score; best = n; }
    }
    return best ? titleCase(best.n) + (best.sub ? " (" + best.sub + ")" : "") : null;
  }
  world.addEventListener("click", (e) => {
    if (moved) return;
    const t = e.target.closest("[data-line], [data-zone], [data-unit]");
    if (!t) { if (!popup.hidden && popupAt) closePopup(); return; }
    if (state.layers.zones || t.dataset.unit || t.dataset.line != null) placeInfo(t, e.clientX, e.clientY);
  });
  world.addEventListener("pointermove", (e) => {
    if (drag && moved) return;
    const t = e.target.closest("[data-line]");
    if (!t) { if (!tooltip.hidden && tooltip.dataset.kind === "line") hideTooltip(); return; }
    const r = wrap.getBoundingClientRect();
    tooltip.dataset.kind = "line";
    showTooltipText(LINES[Number(t.dataset.line)].name, "Click for details", [e.clientX - r.left, e.clientY - r.top]);
  });

  function positionPopup() {
    let p;
    if (popupAt) { const [x, y] = proj(popupAt[0], popupAt[1]); p = [x * view.k + view.tx, y * view.k + view.ty]; }
    else {
      const ev = state.sel;
      if (!ev) return;
      const [x0, y0] = proj(ev.lon, ev.lat);
      p = evPos.get(ev.id);
      p = p ? [p[0] + (view.tx - (layoutView ? layoutView.tx : view.tx)), p[1] + (view.ty - (layoutView ? layoutView.ty : view.ty))] : [x0 * view.k + view.tx, y0 * view.k + view.ty];
    }
    const w = popup.offsetWidth, h = popup.offsetHeight;
    let x = p[0] + 16, y = p[1] - h / 2;
    if (x + w > view.w - 8) x = p[0] - 16 - w;
    if (x < 8) { x = Math.max(8, Math.min(view.w - w - 8, p[0] - w / 2)); y = p[1] + 18; if (y + h > view.h - 8) y = p[1] - 18 - h; }
    y = Math.max(8, Math.min(view.h - h - 8, y));
    popup.style.left = x + "px"; popup.style.top = y + "px";
  }
  function closePopup() { popup.hidden = true; popupAt = null; }
  $("popClose").addEventListener("click", () => { closePopup(); });
  $("popMore").addEventListener("click", () => {
    closePopup();
    showEventPanel(state.sel);
    if (window.matchMedia("(max-width: 980px)").matches) $("panel").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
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
  function situationAt(date) {
    let s = SITUATION[0];
    for (const x of SITUATION) if (date >= x[0]) s = x;
    return s;
  }
  function troopsAt(date) {
    const key = date.slice(0, 7);
    let last = null;
    for (const t of TROOPS) { if (t[0] <= key) last = t; }
    if (!last || date < "1950-09-01") return null;
    return last;
  }
  const fmtN = (n) => n.toLocaleString("en-US");
  function renderMonthPanel() {
    const date = curDate();
    const { y } = ymOf(state.m);
    $("pKicker").textContent = "Month " + (state.m + 1) + " of " + NMONTHS + " · " + warById[phaseAt(date)].name;
    $("pMonth").textContent = monthName(state.m);
    const sit = situationAt(date);
    $("pSitLabel").textContent = sit[1];
    $("pSitText").textContent = sit[2];
    const tr = troopsAt(date);
    const deaths = window.VW_US_DEATHS[y];
    const stat = [];
    if (tr && tr[1] > 0) stat.push("U.S. military personnel in South Vietnam: about " + fmtN(tr[1]) + " (" + MON3[Number(tr[0].slice(5)) - 1] + " " + tr[0].slice(0, 4) + ").");
    if (deaths != null && y >= 1960) stat.push("U.S. deaths in " + y + ": " + fmtN(deaths) + ".");
    $("pStat").textContent = stat.join(" ");
    $("pStat").hidden = !stat.length;
    // changes to the map this month
    const ch = zoneChanges(state.m), chl = $("pChanges");
    clear(chl);
    $("pChangesWrap").hidden = !ch.length;
    for (const c of ch) {
      const li = el("li");
      const t = el("time", null, fmtDate(c.date)); t.setAttribute("datetime", c.date);
      li.append(t);
      if (c.rename) li.append(document.createTextNode("New name on the map: " + c.name));
      else {
        const to = c.to ? ctlById[c.to] || { name: "Annexed by Thailand" } : null;
        const sw = el("span", "ctl-sw"); if (c.to) sw.style.background = "var(--c-" + c.to + ")";
        li.append(sw, el("strong", null, c.name), document.createTextNode(to ? " → " + to.name : " → ended (the area goes back to the colour of its country)"));
        if (c.note && c.to) { const n = el("span", "ctl-note", c.note); li.append(n); }
      }
      chl.append(li);
    }
    const list = $("pList"), ongoing = $("pOngoing");
    clear(list); clear(ongoing);
    const starting = EVENTS.filter((e) => e.ms === state.m && passesFilters(e));
    const cont = EVENTS.filter((e) => e.ms < state.m && e.me >= state.m && passesFilters(e));
    $("pCount").textContent = starting.length;
    if (!starting.length) list.append(el("li", "empty", hiddenCount(state.m) ? "No events match your filters this month." : "No events on the map began this month. Use ◀ ▶ or the bars above the timeline to find the next one."));
    for (const ev of starting) list.append(evButton(ev));
    $("pOngoingWrap").hidden = !cont.length;
    for (const ev of cont) ongoing.append(evButton(ev, "began " + MON3[parseDate(ev.s).m - 1] + " " + ev.year));
    const ctx = $("pContext");
    clear(ctx);
    const items = state.showContext ? CONTEXT.filter((c) => monthIdx(c.s) === state.m && c.s <= "1975-12-31") : [];
    $("pContextWrap").hidden = !items.length;
    for (const c of items) {
      const li = el("li");
      const t = el("time", null, fmtDate(c.s)); t.setAttribute("datetime", c.s);
      li.append(t, document.createTextNode(c.n));
      ctx.append(li);
    }
  }
  function phaseAt(date) { return date < "1954-07-21" ? 1 : date < "1964-08-02" ? 2 : date < "1973-01-27" ? 3 : 4; }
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
    fact(dl, "War", warById[ev.cat.war].name);
    fact(dl, "Forces", (ev.na || []).map((n) => natById[n] ? natById[n].name : n).join("; "));
    fact(dl, "Leaders", ev.cmd);
    fact(dl, "Result", ev.res);
    fact(dl, "Casualties", ev.cas ? ev.cas + " (estimates)" : "");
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
  $("evZoom").addEventListener("click", () => { if (state.sel) centerOn(state.sel.lon, state.sel.lat, Math.max(view.k, 4.5 * (2000 / MAP.width)), true); });

  // ------------------------------------------------------------------ selection
  function selectEvent(ev, opts) {
    opts = opts || {};
    state.sel = ev;
    popupAt = null;
    if (!(ev.ms <= state.m && ev.me >= state.m) && state.mode !== "all") setMonth(ev.ms, { keepSel: true });
    showEventPanel(ev);
    updateHash();
    if (opts.pan) {
      const [x, y] = proj(ev.lon, ev.lat);
      const sx = x * view.k + view.tx, sy = y * view.k + view.ty;
      if (view.k < 2.2 * (2000 / MAP.width) || sx < 60 || sx > view.w - 60 || sy < 60 || sy > view.h - 60) centerOn(ev.lon, ev.lat, Math.max(view.k, 3 * (2000 / MAP.width)), true);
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
    if (!opts.keepDay) state.day = null;
    $("slider").value = state.m;
    $("slider").setAttribute("aria-valuetext", monthName(state.m));
    if (!opts.keepSel && state.sel && !(state.sel.ms <= state.m && state.sel.me >= state.m) && state.mode === "now") {
      state.sel = null; closePopup(); showMonthPanel();
    }
    refresh();
  }
  function refresh() {
    paintControl();
    const date = curDate();
    $("tlDate").textContent = monthName(state.m);
    $("cartDate").textContent = state.day ? fmtDate(state.day) : monthName(state.m);
    $("cartNote").textContent = situationAt(date)[1];
    const n = EVENTS.filter((e) => e.ms === state.m && passesFilters(e)).length;
    $("tlSub").textContent = n ? n + (n === 1 ? " event begins" : " events begin") : "";
    renderDays();
    renderMonthPanel();
    if (state.sel && !$("eventView").hidden) showEventPanel(state.sel);
    drawHistCurrent();
    renderLegend();
    updateHash();
    layoutOverlay();
    if (!popup.hidden && popupAt) closePopup();
  }
  function renderDays() {
    const box = $("tlSnaps");
    const list = changesInMonth(state.m).filter((d) => d !== lastDay(state.m));
    clear(box);
    box.hidden = !list.length;
    if (!list.length) return;
    box.append(el("span", "muted", "The map changed on:"));
    const all = list.concat([lastDay(state.m)]);
    for (const d of all) {
      const isEnd = d === lastDay(state.m);
      const b = el("button", "chip", isEnd ? "End of " + MON3[parseDate(d).m - 1] : parseDate(d).d + " " + MON3[parseDate(d).m - 1]);
      b.type = "button";
      b.setAttribute("aria-pressed", (state.day === d || (!state.day && isEnd)) ? "true" : "false");
      b.addEventListener("click", () => { state.day = isEnd ? null : d; refresh(); });
      box.append(b);
    }
  }

  // ------------------------------------------------------------------ timeline
  const slider = $("slider");
  slider.max = NMONTHS - 1;
  slider.addEventListener("input", () => { stopPlay(); setMonth(Number(slider.value)); });
  $("prevMonth").addEventListener("click", () => { stopPlay(); setMonth(state.m - 1); });
  $("nextMonth").addEventListener("click", () => { stopPlay(); setMonth(state.m + 1); });
  function jumpEvent(dir) {
    stopPlay();
    const list = EVENTS.filter(passesFilters);
    const cand = dir > 0 ? list.find((e) => e.ms > state.m) : list.slice().reverse().find((e) => e.ms < state.m);
    if (cand) setMonth(cand.ms);
  }
  $("prevEvent").addEventListener("click", () => jumpEvent(-1));
  $("nextEvent").addEventListener("click", () => jumpEvent(1));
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
  for (const b of $("modeSeg").querySelectorAll("button")) b.addEventListener("click", () => setMode(b.dataset.mode));
  // war phases and years above the slider
  function drawYears() {
    const box = $("tlYears");
    clear(box);
    const PH = [["1945-09", "1954-07", "First Indochina War", 1], ["1954-07", "1964-08", "Two Vietnams", 2], ["1964-08", "1973-01", "American War", 3], ["1973-01", "1975-12", "Final years", 4]];
    for (const [a, b, name, w] of PH) {
      const i0 = monthIdx(a + "-01"), i1 = b === "1975-12" ? NMONTHS - 1 : monthIdx(b + "-01");
      const s = el("span", "phase", name);
      s.style.left = (i0 / (NMONTHS - 1)) * 100 + "%";
      s.style.width = ((i1 - i0) / (NMONTHS - 1)) * 100 + "%";
      s.style.borderColor = warById[w].color;
      s.title = name;
      box.append(s);
    }
    const ticks = $("tlTicks");
    clear(ticks);
    for (let y = 1946; y <= 1975; y++) {
      const i = monthIdx(y + "-01-01");
      const t = el("span", y % 5 === 0 ? "major" : "", y % 5 === 0 ? String(y) : "");
      t.style.left = (i / (NMONTHS - 1)) * 100 + "%";
      t.title = String(y);
      ticks.append(t);
    }
  }
  const hist = $("tlHist");
  let histCur = null;
  function drawHist() {
    clear(hist);
    hist.setAttribute("viewBox", "-0.5 0 " + NMONTHS + " 30");
    histCur = sv("rect", { class: "cur", x: -0.5, y: 0, width: 1.4, height: 30 }, hist);
    const histTitle = sv("title", null, hist); histTitle.textContent = "Number of events beginning each month";
    for (let m = 0; m < NMONTHS; m++) {
      const list = EVENTS.filter((e) => e.ms === m && passesFilters(e));
      const unit = 26 / Math.max(5, list.length);
      let y = 30;
      list.slice().sort((a, b) => (colorOf(a) < colorOf(b) ? -1 : 1)).forEach((ev) => {
        y -= unit;
        sv("rect", { x: m - 0.45, y: y + 0.15, width: 0.9, height: unit - 0.3, fill: colorOf(ev) }, hist);
      });
    }
  }
  function drawHistCurrent() { if (histCur) histCur.setAttribute("x", state.m - 0.7); }
  hist.addEventListener("click", (e) => {
    const r = hist.getBoundingClientRect();
    stopPlay();
    setMonth(Math.round(((e.clientX - r.left) / r.width) * NMONTHS - 0.5));
  });
  function drawContext() {
    const box = $("tlContext");
    clear(box);
    box.hidden = !state.showContext;
    for (const c of CONTEXT) {
      if (c.s > "1975-12-31" || c.s < "1945-09-01") continue;
      const d = parseDate(c.s);
      const pos = (d.y - Y0) * 12 + (d.m - M0) + (d.d - 15) / 31;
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
  function ctlSwatch(id) {
    return legendSym((s) => {
      if (id === "contested") { for (let i = -14; i < 14; i += 4) sv("path", { d: `M${i} 7L${i + 7} -7`, stroke: "var(--c-contested)", "stroke-width": 1.6 }, s); sv("rect", { x: -12, y: -6, width: 24, height: 12, fill: "none", stroke: "#777" }, s); }
      else if (id === "occ-cn" || id === "occ-gb") { for (let i = -14; i < 14; i += 5) sv("path", { d: id === "occ-cn" ? `M${i} -7L${i + 7} 7` : `M${i} 7L${i + 7} -7`, stroke: "var(--c-" + id + ")", "stroke-width": 2 }, s); sv("rect", { x: -12, y: -6, width: 24, height: 12, fill: "none", stroke: "#777" }, s); }
      else sv("rect", { x: -12, y: -6, width: 24, height: 12, fill: "var(--c-" + id + ")", stroke: "#777" }, s);
    });
  }
  function renderLegend() {
    const body = $("legendBody");
    clear(body);
    const row = (sym, text, parent) => { const r = el("div", "lg-row"); r.append(sym, el("span", null, text)); (parent || body).append(r); return r; };
    const h = (t) => body.append(el("div", "lg-h", t));
    const date = curDate();
    if (state.layers.control || state.layers.zones) {
      h("Who controls the land (" + (state.day ? fmtDate(state.day) : monthName(state.m)) + ")");
      for (const c of CONTROL) if (shownControl.has(c.id) && (state.layers.zones || !["vc", "contested", "sect", "occ-cn", "occ-gb", "nl"].includes(c.id))) row(ctlSwatch(c.id), c.name);
      if (state.layers.zones && date < "1946-12-10") row(legendSym((s) => sv("rect", { x: -12, y: -6, width: 24, height: 12, fill: "var(--c-neutral)", stroke: "var(--annex)", "stroke-dasharray": "4 2", "stroke-width": 1.6 }, s)), "Land annexed by Thailand (1941–46)");
    }
    h("Lines");
    if (state.layers.dmz && date >= "1954-07-21") row(legendSym((s) => { sv("rect", { x: -13, y: -4, width: 26, height: 8, fill: "url(#hatchDmz)", stroke: "none" }, s); sv("path", { d: "M-14 0L14 0", stroke: "var(--partition)", "stroke-width": 2, "stroke-dasharray": "5 3" }, s); }), "DMZ and the 1954 dividing line");
    if (state.layers.regions && date < "1954-07-21") row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: "var(--regions)", "stroke-width": 1.4, "stroke-dasharray": "2 3" }, s)), "Tonkin, Annam, Cochinchina (French regions)");
    if (state.layers.corps && date >= "1962-01-01" && date < "1975-04-30") row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: "var(--corps)", "stroke-width": 1.6, "stroke-dasharray": "7 3" }, s)), "South Vietnam's Corps Tactical Zones");
    if (state.layers.trail) {
      if (LINES.some((l) => l.kind === "trail" && date >= l.from && date < l.to)) row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: "var(--trail)", "stroke-width": 2.4, "stroke-dasharray": "6 3" }, s)), "Ho Chi Minh Trail / supply routes");
      if (LINES.some((l) => l.kind === "sea" && date >= l.from && date < l.to)) row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: "var(--sea-route)", "stroke-width": 2, "stroke-dasharray": "1.5 3.5", "stroke-linecap": "round" }, s)), "Sea route");
    }
    if (state.layers.forts && LINES.some((l) => l.kind === "fort" && date >= l.from && date < l.to)) row(legendSym((s) => { sv("path", { d: "M-14 0L14 0", stroke: "var(--fort)", "stroke-width": 2 }, s); sv("path", { d: "M-14 0L14 0", stroke: "var(--fort)", "stroke-width": 6, "stroke-dasharray": "1.5 5" }, s); }), "Fortified line");
    if (state.layers.bases) {
      row(legendSym((s) => { sv("rect", { x: -6, y: -6, width: 12, height: 12, rx: 2, fill: "#1f4e8c" }, s); const t = sv("text", { y: 3.6, "text-anchor": "middle", fill: "#fff", "font-size": 9, "font-weight": 700, "font-family": "system-ui, sans-serif" }, s); t.textContent = "A"; }), "U.S. base (A air, N naval, B army, C carriers)");
      row(legendSym((s) => { sv("rect", { x: -6, y: -6, width: 12, height: 12, rx: 2, fill: "#a32020" }, s); const t = sv("text", { y: 3.6, "text-anchor": "middle", fill: "#fff", "font-size": 9, "font-weight": 700, "font-family": "system-ui, sans-serif" }, s); t.textContent = "A"; }), "North Vietnamese airfield");
    }
    h("Type of event (shape)");
    const cols = el("div", "lg-cols"); body.append(cols);
    for (const t of TYPES) row(legendSym((s) => shapeEl(t.id, 5.5, "#7d7465", s)), t.name, cols);
    h(state.colorBy === "war" ? "War / phase (colour)" : "Campaign (colour)");
    const items = state.colorBy === "war" ? WARS.map((w) => [w.name, w.color]) : CATS.filter((c) => state.cats.has(c.id)).map((c) => [c.short, c.color]);
    const cols2 = el("div", "lg-cols"); body.append(cols2);
    for (const [name, c] of items) row(legendSym((s) => sv("circle", { r: 5.5, fill: c, stroke: "#fff", "stroke-width": 1.2 }, s)), name, cols2);
    h("Size");
    row(legendSym((s) => { sv("circle", { cx: -9, r: 3.5, fill: "#7d7465" }, s); sv("circle", { cx: 0, r: 4.6, fill: "#7d7465" }, s); sv("circle", { cx: 10, r: 6, fill: "#7d7465" }, s); }), "Larger = more important");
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
    if (e.target.closest("input, select, textarea")) return;
    if (e.key === "/") { e.preventDefault(); $("search").focus(); }
    if ($("mapView").hidden || e.target === slider) return;
    if (e.key === "ArrowLeft" && !e.target.closest("#map")) { stopPlay(); setMonth(state.m - 1); }
    if (e.key === "ArrowRight" && !e.target.closest("#map")) { stopPlay(); setMonth(state.m + 1); }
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
    let lastWar = null;
    for (const cat of CATS) {
      if (cat.war !== lastWar) { c.append(el("div", "chk-h", warById[cat.war].name)); lastWar = cat.war; }
      checkItem(c, state.cats, cat.id, cat.short, cat.color, EVENTS.filter((e) => e.c === cat.id).length);
    }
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
    drawHist(); drawHistCurrent(); renderTable(); refresh();
  }

  // layers
  const layerEls = { rivers: [gRivers, gLakes], grid: [gGrid] };
  function applyLayers() {
    for (const k in layerEls) for (const n of layerEls[k]) n.style.display = state.layers[k] ? "" : "none";
    svg.classList.toggle("nocontrol", !state.layers.control);
    gZones.style.display = state.layers.zones ? "" : "none";
    $("legend").hidden = !state.layers.legend;
    paintControl();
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
  colorBy.addEventListener("change", () => { state.colorBy = colorBy.value; drawHist(); drawHistCurrent(); refresh(); });
  $("dotSize").addEventListener("input", () => { state.dotScale = Number($("dotSize").value); layoutOverlay(); });
  $("optPulse").addEventListener("change", () => { state.pulse = $("optPulse").checked; layoutOverlay(); });
  for (const r of document.querySelectorAll('input[name="units"]')) r.addEventListener("change", () => { state.units = r.value; updateScale(); });
  $("speed").addEventListener("change", () => { state.speed = Number($("speed").value); if (state.playing) { stopPlay(); $("playBtn").click(); } });
  $("optContext").addEventListener("change", () => { state.showContext = $("optContext").checked; drawContext(); refresh(); });

  // theme
  function syncThemeBtn() { $("themeBtn").textContent = isDark() ? "☀" : "☾"; }
  $("themeBtn").addEventListener("click", () => {
    document.documentElement.dataset.theme = isDark() ? "light" : "dark";
    syncThemeBtn();
    applyStyle();
  });
  if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (!document.documentElement.dataset.theme) { syncThemeBtn(); applyStyle(); } });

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
      if (!found.length) results.append(el("li", "empty", "No events found. Try another word, such as a place, a person or a weapon."));
      if (found.length > 14) results.append(el("li", "empty", "…and " + (found.length - 14) + " more. Add a word to narrow the search."));
      if (openList) { results.hidden = false; searchIn.setAttribute("aria-expanded", "true"); }
    } else hideResults();
    updateHash();
    layoutOverlay();
  }
  function pickResult(ev) { hideResults(); stopPlay(); selectEvent(ev, { popup: true, pan: true }); }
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
  const TOUR = ["independence", "saigon-uprising", "hanoi46", "lea", "pla-border", "rc4-disaster", "vinh-yen", "dbp-siege", "geneva", "passage-freedom",
    "referendum55", "group559", "nlf", "ap-bac", "quang-duc", "diem-coup", "tonkin2", "danang-marines", "rolling-thunder", "ia-drang", "barrel-roll",
    "cedar-falls", "tet-offensive", "hue68", "khe-sanh", "my-lai", "hamburger-hill", "cambodian-incursion", "lam-son-719", "easter-quangtri", "an-loc",
    "linebacker2", "paris-accords", "homecoming", "phuoc-long", "ban-me-thuot", "convoy-tears", "phnom-penh-falls", "frequent-wind", "fall-saigon", "lpdr"].filter((id) => evById[id]);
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
    const k0 = 2000 / MAP.width;
    centerOn(ev.lon, ev.lat, Math.max(Math.min(view.k, 3.6 * k0), 2.2 * k0), true);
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
  const TABS = { map: "mapView", campaigns: "campaignsView", events: "eventsView", people: "peopleView", numbers: "numbersView", glossary: "glossaryView", about: "aboutView" };
  function showTab(name) {
    for (const b of document.querySelectorAll(".mainnav button")) {
      if (b.dataset.tab === name) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    }
    for (const k in TABS) $(TABS[k]).hidden = k !== name;
    stopPlay();
    if (name === "map") requestAnimationFrame(() => { resize(); layoutOverlay(); });
    $("main").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  for (const b of document.querySelectorAll(".mainnav button")) b.addEventListener("click", () => showTab(b.dataset.tab));
  function goToEvent(ev) {
    showTab("map");
    requestAnimationFrame(() => selectEvent(ev, { popup: true, pan: true }));
  }
  function searchFor(q) {
    showTab("map");
    requestAnimationFrame(() => { searchIn.value = q; runSearch(q, true); searchIn.focus(); });
  }

  function renderCampaigns() {
    const box = $("campaignCards");
    let lastWar = null;
    for (const c of CATS) {
      if (c.war !== lastWar) {
        const h = el("h2", "war-h", warById[c.war].name); h.style.borderColor = warById[c.war].color;
        box.append(h); lastWar = c.war;
      }
      const evs = EVENTS.filter((e) => e.c === c.id);
      const card = el("article", "card");
      card.style.borderTopColor = c.color;
      card.append(el("h3", "card-h", c.name), el("p", "years", c.years + " · " + evs.length + " events"), el("p", null, c.text));
      const ul = el("ul");
      for (const ev of evs) {
        const li = el("li");
        const b = el("button", "linkbtn", ev.n); b.type = "button";
        b.addEventListener("click", () => goToEvent(ev));
        li.append(b, document.createTextNode(shortRange(ev.s, ev.e)));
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
    const list = EVENTS.filter(passesFilters);
    $("evCount").textContent = list.length + " of " + EVENTS.length + " events (filters from the map apply)";
    for (const ev of list) {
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
  function renderPeople() {
    const box = $("peopleCards");
    const groups = [];
    for (const p of window.VW_PEOPLE) { let g = groups.find((x) => x[0] === p[2]); if (!g) { g = [p[2], []]; groups.push(g); } g[1].push(p); }
    for (const [side, list] of groups) {
      box.append(el("h2", "war-h", side));
      const grid = el("div", "people-grid");
      for (const [name, life, , bio] of list) {
        const card = el("article", "person");
        card.append(el("h3", "card-h", name), el("p", "years", life), el("p", null, bio));
        const first = name.split(" & ")[0];
        const key = first.split(" ").slice(-1)[0].replace(/[^\p{L}]/gu, "");
        const q = ["Ho Chi Minh", "Bao Dai", "Pol Pot", "Lon Nol", "Vang Pao", "Kong Le", "Mao Zedong"].includes(first) ? first : first.split(" ").length > 2 && /^(Ngo|Nguyen|Le|Pham|Vo|Van|Duong|Thich)$/.test(first.split(" ")[0]) ? first : key;
        const n = EVENTS.filter((e) => e.hay.includes(norm(q))).length;
        if (n) {
          const b = el("button", "linkbtn", "Find on the map (" + n + ")"); b.type = "button";
          b.addEventListener("click", () => searchFor(q));
          card.append(b);
        }
        grid.append(card);
      }
      box.append(grid);
    }
  }
  function renderGlossary() {
    const dl = $("glossary");
    for (const [t, d] of window.VW_GLOSSARY.slice().sort((a, b) => a[0].localeCompare(b[0]))) dl.append(el("dt", null, t), el("dd", null, d));
    const src = $("sources");
    for (const s of window.VW_SOURCES) src.append(el("li", null, s));
  }

  // ------------------------------------------------------------------ numbers page (charts)
  function barChart(holder, data, opts) {
    const W = 720, H = 260, L = 64, B = 34, T = 14, R = 10;
    const s = sv("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img", "aria-label": opts.label });
    const max = opts.max;
    const bw = (W - L - R) / data.length;
    for (let v = 0; v <= max; v += opts.step) {
      const y = H - B - (v / max) * (H - B - T);
      sv("line", { x1: L, x2: W - R, y1: y, y2: y, class: "gridline" }, s);
      const t = sv("text", { x: L - 6, y: y + 4, "text-anchor": "end", class: "axis" }, s); t.textContent = v.toLocaleString("en-US");
    }
    data.forEach(([label, v, hl], i) => {
      const h = (v / max) * (H - B - T);
      const x = L + i * bw + bw * 0.15;
      const r = sv("rect", { x, y: H - B - h, width: bw * 0.7, height: Math.max(h, v > 0 ? 1 : 0), class: "bar" + (hl ? " hl" : "") }, s);
      const tt = sv("title", null, r); tt.textContent = label + ": " + v.toLocaleString("en-US") + (opts.unit ? " " + opts.unit : "");
      if (i % opts.every === 0) { const t = sv("text", { x: x + bw * 0.35, y: H - B + 16, "text-anchor": "middle", class: "axis" }, s); t.textContent = label; }
    });
    sv("line", { x1: L, x2: W - R, y1: H - B, y2: H - B, class: "baseline" }, s);
    holder.append(s);
  }
  function renderNumbers() {
    const troops = [];
    for (let y = 1959; y <= 1973; y++) {
      const t = TROOPS.filter((r) => r[0] === y + "-12")[0] || TROOPS.filter((r) => r[0].startsWith(String(y))).slice(-1)[0];
      if (t) troops.push([String(y), t[1], y === 1968]);
    }
    barChart($("chartTroops"), troops, { max: 600000, step: 100000, every: 1, label: "Bar chart of U.S. military personnel in South Vietnam at the end of each year, 1959 to 1973. The peak was 536,100 at the end of 1968 (543,400 in April 1969).", unit: "personnel" });
    const deaths = [];
    for (let y = 1960; y <= 1975; y++) deaths.push([String(y), window.VW_US_DEATHS[y] || 0, y === 1968]);
    barChart($("chartDeaths"), deaths, { max: 18000, step: 3000, every: 1, label: "Bar chart of U.S. military deaths in the Vietnam War by year, 1960 to 1975. The worst year was 1968 with 16,899 deaths.", unit: "deaths" });
    // data tables for screen readers and for copying
    const tt = $("tableTroops");
    for (const [y, v] of troops) { const tr = el("tr"); tr.append(el("td", null, y), el("td", null, v.toLocaleString("en-US"))); tt.append(tr); }
    const td = $("tableDeaths");
    for (const [y, v] of deaths) { const tr = el("tr"); tr.append(el("td", null, y), el("td", null, v.toLocaleString("en-US"))); td.append(tr); }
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
  renderPeople();
  renderGlossary();
  renderNumbers();
  drawYears();
  drawHist();
  drawContext();
  syncThemeBtn();
  applyStyle();
  resize();
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => { if (!$("mapView").hidden) resize(); }).observe(wrap);
  else window.addEventListener("resize", resize);
  zoomVietnam(false);
  if (view.h < 650) { $("legendToggle").setAttribute("aria-expanded", "false"); $("legendBody").hidden = true; }
  const start = readHash();
  state.m = start.m || 0;
  applyLayers();
  setMonth(state.m);
  if (start.ev) selectEvent(start.ev, { popup: true, pan: true });
})();
