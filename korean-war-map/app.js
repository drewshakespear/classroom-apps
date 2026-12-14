/* The Korean War, 1945–1953: interactive map and timeline.
   Data: map-base.js (KW_MAP), reference.js, fronts.js (KW_FRONTS, KW_ARROWS), events-*.js (KW_EVENTS).
   Everything is built with createElement / textContent; nothing is stored or sent anywhere. */
(function () {
  "use strict";

  const MAP = window.KW_MAP;
  const CATS = window.KW_CATEGORIES;
  const TYPES = window.KW_TYPES;
  const NATIONS = window.KW_NATIONS;
  const FRONTS = window.KW_FRONTS;
  const ARROWS = window.KW_ARROWS;
  const CONTEXT = window.KW_CONTEXT;
  const EVENTS = window.KW_EVENTS.slice();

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
  const Y0 = 1945, M0 = 8;   // August 1945 = month 0
  const NMONTHS = 96;        // ... July 1953 = month 95
  function parseDate(s) { const [y, m, d] = s.split("-").map(Number); return { y, m, d: d || 1 }; }
  function monthIdx(s) { const { y, m } = parseDate(s); return Math.max(0, Math.min(NMONTHS - 1, (y - Y0) * 12 + (m - M0))); }
  function monthName(i) { const t = i + M0 - 1; return MONTHS[t % 12] + " " + (Y0 + Math.floor(t / 12)); }
  function monthKey(i) { const t = i + M0 - 1; return (Y0 + Math.floor(t / 12)) + "-" + String((t % 12) + 1).padStart(2, "0"); }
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
  function ymd(s) { const { y, m, d } = parseDate(s); return [y, m - 1, d]; }
  function days(s, e) { return Math.round((Date.UTC(...ymd(e)) - Date.UTC(...ymd(s))) / 864e5) + 1; }
  // fractional position of a date on the timeline (0 = start of August 1945)
  function datePos(s) { const { y, m, d } = parseDate(s); return (y - Y0) * 12 + (m - M0) + (d - 1) / 31; }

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
      typeById[ev.t] ? typeById[ev.t].name : "", (ev.na || []).map((n) => (natById[n] ? natById[n].name : "")).join(" ")].join(" | "));
    ev.hayName = norm(ev.n + " " + ev.p);
  });
  EVENTS.sort((a, b) => (a.s < b.s ? -1 : a.s > b.s ? 1 : a.order - b.order));
  const evById = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
  FRONTS.forEach((f, i) => { f.mi = monthIdx(f.date); f.i = i; });
  ARROWS.forEach((a) => { a.ms = monthIdx(a.s); a.me = monthIdx(a.e); });
  // campaign periods on the timeline: from each campaign's first event to the next campaign
  const CAMP_START = { libdiv: "1945-08-01", twokoreas: "1948-08-15", undef: "1950-06-25", unoff: "1950-09-16", ccfint: "1950-11-03", firstcounter: "1951-01-25",
    spring: "1951-04-22", sumfall: "1951-07-09", winter2: "1951-11-28", sf1952: "1952-05-01", winter3: "1952-12-01", summer53: "1953-05-01" };
  function campaignAt(m) {
    const key = monthKey(m) + "-28";
    let cur = CATS[0];
    for (const c of CATS) if (CAMP_START[c.id] <= key) cur = c;
    return cur;
  }

  const YEAR_COLORS = { 1945: "#8d6e63", 1946: "#a1887f", 1947: "#7b1fa2", 1948: "#5e35b1", 1949: "#3949ab", 1950: "#c62828", 1951: "#2e7d32", 1952: "#9e9d24", 1953: "#e09b00" };
  const TYPE_COLORS = { battle: "#b23a48", offensive: "#7b2d26", air: "#1e88e5", naval: "#00796b", landing: "#6a4c93", political: "#4a4a4a", civilian: "#e07b00", uprising: "#558b2f" };

  // ------------------------------------------------------------------ state
  const state = {
    m: 0, snap: null, mode: "now", sel: null,
    cats: new Set(CATS.map((c) => c.id)), types: new Set(TYPES.map((t) => t.id)), nats: new Set(NATIONS.map((n) => n.id)), minSig: 1,
    layers: { control: true, front: true, prevfront: true, arrows: true, p38: true, dmz: false, migalley: true, alignment: true, rivers: true, rivernames: true,
      cities: true, countries: true, eventlabels: false, grid: false, legend: true },
    style: "auto", names: "period", colorBy: "cat", dotScale: 1, pulse: true, units: "km", speed: 1500, showContext: true,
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
  const kmPx = (lat) => K / 6371 / Math.cos(lat * DEG); // map units per km at a latitude

  // ------------------------------------------------------------------ build the base map
  const svg = $("map");
  const wrap = $("mapwrap");
  const defs = sv("defs", null, svg);
  function hatch(id, angle, cls, size) {
    const p = sv("pattern", { id, patternUnits: "userSpaceOnUse", width: size || 7, height: size || 7, patternTransform: "rotate(" + angle + ")" }, defs);
    sv("line", { x1: 0, y1: 0, x2: 0, y2: size || 7, class: cls }, p);
    return p;
  }
  hatch("hatchMig", 45, "h-mig", 9);
  hatch("hatchContested", -45, "h-contested", 6);
  hatch("hatchDmz", 45, "h-dmz", 2.5);
  const hatchStyle = el("style");
  hatchStyle.textContent = ".h-mig{stroke:var(--mig);stroke-width:1.6}.h-contested{stroke:var(--com);stroke-width:2.2}.h-dmz{stroke:var(--dmz);stroke-width:.9}";
  defs.appendChild(hatchStyle);

  const world = sv("g", { id: "world" }, svg);
  sv("rect", { class: "sea", x: -5000, y: -5000, width: MAP.width + 10000, height: MAP.height + 10000 }, world);
  const gGrid = sv("g", { class: "grid-g" }, world);
  for (let lon = 119; lon <= 133; lon += 1) sv("path", { class: "grid", d: lineD([[lon, MAP.lat0], [lon, MAP.lat1]]) }, gGrid);
  for (let lat = 33; lat <= 44; lat += 1) sv("path", { class: "grid", d: lineD([[MAP.lon0, lat], [MAP.lon1, lat]]) }, gGrid);
  const gUnits = sv("g", null, world);
  const unitEls = {};
  for (const u of MAP.units) {
    const p = sv("path", { class: "unit u-" + u.id, d: u.d }, gUnits);
    const t = sv("title", null, p); t.textContent = u.name;
    unitEls[u.id] = p;
  }
  const koreaD = MAP.units.find((u) => u.id === "korea").d;
  const clipKorea = sv("clipPath", { id: "clipKorea" }, defs);
  sv("path", { d: koreaD }, clipKorea);
  // Manchuria contested during the Chinese Civil War (hatched)
  const contested = sv("path", { class: "contested", d: MAP.units.find((u) => u.id === "manchuria").d }, world);
  // who controls Korea: the area held by North Korean / Chinese forces, clipped to Korea
  const gCtrl = sv("g", { "clip-path": "url(#clipKorea)" }, world);
  const ctrlCom = sv("path", { class: "ctrl-com", "fill-rule": "evenodd" }, gCtrl);
  const gLakes = sv("g", null, world);
  for (const d of MAP.lakes) sv("path", { class: "lake", d }, gLakes);
  const gRivers = sv("g", null, world);
  for (const r of MAP.rivers) sv("path", { class: "river", d: r.d }, gRivers);
  const gMig = sv("path", { class: "migalley", d: lineD(window.KW_MIGALLEY) + "Z" }, world);
  // 38th parallel and the 1953 line
  const p38 = sv("path", { class: "p38", d: lineD([[124.25, 38], [129.95, 38]]) }, world);
  const MDLPTS = MAP.dmz;
  const dmzBand = sv("path", { class: "dmz-band", d: lineD(MDLPTS), "stroke-width": (4 * kmPx(38)).toFixed(2) }, world);
  const dmzRef = sv("path", { class: "dmz-ref", d: lineD(MDLPTS) }, world);
  // front lines (clipped to the land of Korea so that line ends at sea are hidden)
  const prevFront = sv("path", { class: "prevfront", "clip-path": "url(#clipKorea)" }, world);
  const gFront = sv("g", { "clip-path": "url(#clipKorea)" }, world);
  const frontGlow = sv("path", { class: "front-glow" }, gFront);
  const frontTeeth = sv("path", { class: "front-teeth" }, gFront);
  const frontLine = sv("path", { class: "front" }, gFront);
  const pocketLine = sv("path", { class: "pocket-line" }, gFront);
  const overlay = sv("g", { id: "overlay" }, svg);
  const gArrows = sv("g", { class: "arrows" }, overlay);
  const gLabels = sv("g", null, overlay);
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
  const KOREA_BOX = [124.2, 33.4, 130.8, 42.9];
  const zoomKorea = (a) => fitBounds(KOREA_BOX[0], KOREA_BOX[1], KOREA_BOX[2], KOREA_BOX[3], a);
  const BASEK = () => Math.min(view.w, view.h) / 600; // about "Korea fills the view"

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
  $("zoomKorea").addEventListener("click", () => zoomKorea(true));
  $("zoomRegion").addEventListener("click", () => fitBounds(MAP.lon0 + 0.2, MAP.lat0 + 0.2, MAP.lon1 - 0.2, MAP.lat1 - 0.2, true));

  function updateScale() {
    const cy = (view.h / 2 - view.ty) / view.k;
    const lat = unproj(0, cy)[1];
    const kmPerPx = 1 / (kmPx(lat) * view.k);
    const perPx = kmPerPx / (state.units === "km" ? 1 : 1.609344);
    const nice = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
    let len = nice[0];
    for (const n of nice) if (n / perPx <= 110) len = n;
    $("scaleBar").style.width = Math.round(len / perPx) + "px";
    $("scaleLbl").textContent = len + (state.units === "km" ? " km" : " mi");
  }

  // ------------------------------------------------------------------ who governs what, month by month
  // Cold War alignment of the neighbouring lands: [first month, class]
  const ALIGN = {
    ussr: [["1945-08", "com"]],
    japan: [["1945-08", "axis"], ["1945-09", "west"]],
    manchuria: [["1945-08", "axis"], ["1945-09", "com"], ["1946-05", "contest"], ["1948-11", "com"]],
    kwantung: [["1945-08", "axis"], ["1945-09", "com"]],
    china: [["1945-08", "roc"], ["1949-10", "com"]],
  };
  function alignOf(id, mk) {
    let s = null;
    for (const [from, c] of ALIGN[id] || []) if (mk >= from) s = c;
    return s;
  }
  function paintUnits(snap) {
    const mk = monthKey(state.m);
    for (const u of MAP.units) {
      const p = unitEls[u.id];
      p.classList.remove("com", "west", "axis", "roc", "contest", "k-colonial", "k-soviet", "k-pre", "k-war");
      if (u.id === "korea") {
        p.classList.add(snap.phase === "colonial" ? "k-colonial" : snap.phase === "soviet" ? "k-soviet" : snap.phase === "war" || snap.phase === "armistice" ? "k-war" : "k-pre");
      } else if (state.layers.alignment) {
        const a = alignOf(u.id, mk);
        if (a) p.classList.add(a);
      }
    }
    contested.style.display = state.layers.alignment && alignOf("manchuria", mk) === "contest" ? "" : "none";
  }

  // ------------------------------------------------------------------ front line / zones for the current month
  function snapsInMonth(m) { return FRONTS.filter((f) => f.mi === m); }
  function currentSnap() {
    const inMonth = snapsInMonth(state.m);
    if (state.snap && inMonth.includes(state.snap)) return state.snap;
    // the last snapshot dated in or before this month
    let last = FRONTS[0];
    for (const f of FRONTS) if (f.mi <= state.m) last = f;
    return last;
  }
  const DEFAULT_CLOSE = [[133.5, 45.5], [118, 45.5]];
  function controlD(snap) {
    if (!snap.line) return "";
    let d = lineD(snap.line.concat(snap.close || DEFAULT_CLOSE)) + "Z";
    for (const p of (snap.pockets || []).concat(snap.islands || [])) d += lineD(p) + "Z";
    return d;
  }
  function prevWarSnap(snap) {
    for (let i = snap.i - 1; i >= 0; i--) if (FRONTS[i].line && FRONTS[i].phase === snap.phase) return FRONTS[i];
    return null;
  }
  function drawFront() {
    const snap = currentSnap();
    const war = snap.phase === "war" || snap.phase === "armistice";
    const showCtrl = state.layers.control && snap.phase !== "colonial";
    ctrlCom.setAttribute("d", showCtrl ? controlD(snap) : "");
    ctrlCom.setAttribute("class", "ctrl-com " + (war ? "war" : "pre"));
    const d = snap.line ? lineD(snap.line) : "";
    frontLine.setAttribute("d", d);
    frontGlow.setAttribute("d", war ? d : "");
    frontTeeth.setAttribute("d", war && snap.phase !== "armistice" ? d : "");
    frontLine.setAttribute("class", "front " + (war ? "war" : "border"));
    pocketLine.setAttribute("d", (snap.pockets || []).map((p) => lineD(p) + "Z").join(""));
    const prev = war && snap.phase === "war" ? prevWarSnap(snap) : null;
    prevFront.setAttribute("d", prev && prev.line !== snap.line ? lineD(prev.line) : "");
    dmzBand.style.display = snap.phase === "armistice" ? "" : "none";
    dmzRef.style.display = snap.phase === "armistice" || state.layers.dmz ? "" : "none";
    dmzRef.setAttribute("class", "dmz-ref" + (snap.phase === "armistice" ? " final" : ""));
    gMig.style.display = state.layers.migalley && state.m >= monthIdx("1950-11-01") && snap.phase === "war" ? "" : "none";
    paintUnits(snap);
    return { snap, prev };
  }

  // share of Korea's land held by each side, measured by sampling points (cached per snapshot)
  let landPts = null;
  const shareCache = new Map();
  function landPoints() {
    if (landPts) return landPts;
    landPts = [];
    const kp = unitEls.korea;
    if (!kp.isPointInFill) return landPts;
    const pt = svg.createSVGPoint ? svg.createSVGPoint() : null;
    if (!pt) return landPts;
    for (let lat = 33.1; lat < 43.05; lat += 0.06) {
      const w = Math.cos(lat * DEG); // equal-area weight for each sample
      for (let lon = 124.1; lon < 130.95; lon += 0.06) {
        const [x, y] = proj(lon, lat);
        pt.x = x; pt.y = y;
        if (kp.isPointInFill(pt)) landPts.push([x, y, w]);
      }
    }
    return landPts;
  }
  function shareHeld(snap) {
    if (shareCache.has(snap)) return shareCache.get(snap);
    const pts = landPoints();
    if (!pts.length || !snap.line) return null;
    const p = sv("path", { d: controlD(snap), "fill-rule": "evenodd" }, defs);
    const pt = svg.createSVGPoint();
    let com = 0, tot = 0;
    for (const [x, y, w] of pts) { pt.x = x; pt.y = y; tot += w; if (p.isPointInFill(pt)) com += w; }
    defs.removeChild(p);
    const r = tot ? com / tot : null;
    shareCache.set(snap, r);
    return r;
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
  function colorOf(ev) { return state.colorBy === "year" ? YEAR_COLORS[ev.year] : state.colorBy === "type" ? TYPE_COLORS[ev.t] : ev.cat.color; }
  const SIZE = { 1: 5.2, 2: 6.8, 3: 8.8 };

  function shapeEl(type, r, color, parent) {
    const shape = typeById[type] ? typeById[type].shape : "circle";
    const a = { class: "shape", fill: color };
    const poly = (n, R, rot, inner) => {
      const pts = [];
      const cnt = inner ? n * 2 : n;
      for (let i = 0; i < cnt; i++) {
        const rr = inner && i % 2 ? R * inner : R, an = rot + (i * 2 * Math.PI) / cnt;
        pts.push((rr * Math.cos(an)).toFixed(2) + " " + (rr * Math.sin(an)).toFixed(2));
      }
      return "M" + pts.join("L") + "Z";
    };
    let n;
    if (shape === "circle") n = sv("circle", Object.assign(a, { r }), parent);
    else if (shape === "circle2") {
      n = sv("circle", Object.assign(a, { r: r * 1.08 }), parent);
      sv("circle", { r: r * 0.36, fill: "var(--dot-stroke)", "pointer-events": "none" }, parent);
    } else if (shape === "square") { const s = r * 0.9; n = sv("rect", Object.assign(a, { x: -s, y: -s, width: 2 * s, height: 2 * s }), parent); }
    else if (shape === "diamond") { const s = r * 1.25; n = sv("path", Object.assign(a, { d: `M0 ${-s}L${s} 0L0 ${s}L${-s} 0Z` }), parent); }
    else if (shape === "triangle") { const s = r * 1.3; n = sv("path", Object.assign(a, { d: `M0 ${-s}L${s * 0.95} ${s * 0.7}L${-s * 0.95} ${s * 0.7}Z` }), parent); }
    else if (shape === "hexagon") n = sv("path", Object.assign(a, { d: poly(6, r * 1.12, 0) }), parent);
    else if (shape === "pentagon") n = sv("path", Object.assign(a, { d: poly(5, r * 1.15, -Math.PI / 2) }), parent);
    else if (shape === "star") n = sv("path", Object.assign(a, { d: poly(5, r * 1.45, -Math.PI / 2, 0.47) }), parent);
    return n;
  }

  // ------------------------------------------------------------------ place names
  function placeName(p) {
    const [period, modern, , , , jp] = p;
    if (state.m === 0 && jp && jp !== period) return jp + " (" + (state.names === "modern" ? modern : period) + ")";
    if (state.names === "modern") return modern;
    if (state.names === "both" && modern !== period) return period + " (" + modern + ")";
    return period;
  }
  const RIVER_LABELS = [["Yalu", 125.25, 40.62], ["Tumen", 129.55, 42.75], ["Taedong", 126.15, 39.45], ["Ch'ongch'on", 126.35, 40.0], ["Imjin", 127.2, 38.42],
    ["Han", 127.25, 37.52], ["Pukhan", 127.78, 38.25], ["Soyang", 128.05, 38.0], ["Kum", 127.62, 36.25], ["Naktong", 128.42, 35.7], ["Liao", 122.5, 41.4]];

  // smooth path through screen points (Catmull-Rom to Bezier)
  function smoothD(pts) {
    let d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += "C" + c1.map((v) => v.toFixed(1)).join(" ") + " " + c2.map((v) => v.toFixed(1)).join(" ") + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return d;
  }

  // the dates the map shows: from the chosen snapshot (if it is in this month) to the next one, else the whole month
  function shownWindow() {
    const snap = currentSnap(), mk = monthKey(state.m);
    const monthEnd = mk + "-31";
    if (snap.mi !== state.m) return [mk + "-01", monthEnd];
    const next = FRONTS[snap.i + 1];
    return [snap.date, next && next.mi === state.m ? next.date : monthEnd];
  }
  function arrowActive(a) {
    const [w0, w1] = shownWindow();
    return a.s <= w1 && a.e >= w0 && !(a.s >= w1 && a.s !== w0);
  }

  // ------------------------------------------------------------------ overlay layout (labels, arrows and dots, in screen pixels)
  let evPos = new Map();
  function layoutOverlay() {
    layoutView = { k: view.k, tx: view.tx, ty: view.ty };
    overlay.removeAttribute("transform");
    clear(gLabels); clear(gEvents); clear(gArrows);
    const S = (lon, lat) => { const [x, y] = proj(lon, lat); return [x * view.k + view.tx, y * view.k + view.ty]; };
    const onScreen = (p, m) => p[0] > -m && p[0] < view.w + m && p[1] > -m && p[1] < view.h + m;
    const boxes = [];
    const fits = (b) => !boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const zoomLevel = view.k / BASEK(); // about 1 = all of Korea in view
    const snap = currentSnap();
    const mk = monthKey(state.m);

    // troop movements
    if (state.layers.arrows) {
      for (const a of ARROWS) {
        if (!arrowActive(a)) continue;
        const pts = a.pts.map((p) => S(p[0], p[1]));
        const n = pts.length, end = pts[n - 1], before = pts[n - 2];
        const ang = Math.atan2(end[1] - before[1], end[0] - before[0]);
        const hl = 13, hw = 8;
        const tip = end, base = [end[0] - Math.cos(ang) * hl, end[1] - Math.sin(ang) * hl];
        const linePts = pts.slice(0, -1).concat([base]);
        const g = sv("g", { class: "arrow " + a.side + " " + a.kind }, gArrows);
        sv("path", { class: "arrow-halo", d: smoothD(linePts) }, g);
        sv("path", { class: "arrow-line", d: smoothD(linePts) }, g);
        const l = [base[0] + Math.sin(ang) * hw, base[1] - Math.cos(ang) * hw], r = [base[0] - Math.sin(ang) * hw, base[1] + Math.cos(ang) * hw];
        sv("path", { class: "arrow-head", d: `M${tip[0].toFixed(1)} ${tip[1].toFixed(1)}L${l[0].toFixed(1)} ${l[1].toFixed(1)}L${r[0].toFixed(1)} ${r[1].toFixed(1)}Z` }, g);
        if (a.label && zoomLevel >= 0.75) {
          const s0 = pts[0];
          const t = sv("text", { class: "lbl-arrow " + a.side, x: s0[0], y: s0[1] - 6, "text-anchor": "middle" }, gLabels);
          t.textContent = a.label;
        }
      }
    }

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
        for (let ring = 1; ring <= 7 && !found; ring++) {
          const dist = ring * (r + 5);
          const cnt = 6 + ring * 4;
          for (let i = 0; i < cnt; i++) {
            const an = (i / cnt) * Math.PI * 2 - Math.PI / 2;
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
        tabindex: 0, role: "button", "aria-label": ev.n + ", " + fmtRange(ev.s, ev.e) + ". " + typeById[ev.t].name + ", " + ev.cat.name }, gEvents);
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
    // country, zone and sea names (they change with the date)
    if (state.layers.countries) {
      for (const [name, lon, lat, k, from, to] of window.KW_LABELS) {
        if (mk < from || mk > to) continue;
        if (k === 4 && zoomLevel < 0.85) continue;
        if (k === 3 && zoomLevel < 0.7) continue;
        const p = S(lon, lat);
        if (!onScreen(p, 120)) continue;
        const cls = "lbl-country k" + k;
        const w = name.length * (k === 1 ? 9.6 : k === 4 ? 6.5 : 8);
        const b = [p[0] - w / 2, p[1] - 11, p[0] + w / 2, p[1] + 4];
        if (k !== 1 && !fits(b)) continue;
        boxes.push(b);
        const t = sv("text", { class: cls, x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
      }
      for (const [name, lon, lat] of window.KW_SEAS) {
        const p = S(lon, lat);
        if (!onScreen(p, 50)) continue;
        const t = sv("text", { class: "lbl-sea", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = name;
      }
    }
    // 38th parallel and MiG Alley labels
    if (state.layers.p38) {
      const p = S(129.75, 38.0);
      if (onScreen(p, 40)) { const t = sv("text", { class: "lbl-p38", x: p[0], y: p[1] - 5, "text-anchor": "middle" }, gLabels); t.textContent = "38th parallel"; boxes.push([p[0] - 45, p[1] - 17, p[0] + 45, p[1]]); }
    }
    if (snap.phase === "armistice" || state.layers.dmz) {
      const p = S(128.95, 38.72);
      if (onScreen(p, 40)) { const t = sv("text", { class: "lbl-dmz", x: p[0], y: p[1], "text-anchor": "start" }, gLabels); t.textContent = snap.phase === "armistice" ? "DMZ (1953)" : "1953 armistice line"; }
    }
    if (gMig.style.display !== "none" && zoomLevel >= 0.8) {
      const p = S(125.3, 39.95);
      const t = sv("text", { class: "lbl-mig", x: p[0], y: p[1], "text-anchor": "middle" }, gLabels); t.textContent = "MiG Alley";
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
      const maxRank = zoomLevel < 0.9 ? 1 : zoomLevel < 1.5 ? 2 : zoomLevel < 2.6 ? 3 : 4;
      const places = window.KW_PLACES.filter((p) => p[4] <= maxRank).sort((a, b) => a[4] - b[4]);
      for (const pl of places) {
        const k = pl[4];
        const p = S(pl[2], pl[3]);
        if (!onScreen(p, 10)) continue;
        const name = placeName(pl);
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
    tooltip.append(el("small", null, shortRange(ev.s, ev.e) + " · " + typeById[ev.t].name));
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
    selectEvent(evById[g.dataset.id], { popup: true, pan: false });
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
    txt.append(el("span", "ev-name", ev.n), el("span", "ev-meta", shortRange(ev.s, ev.e) + " · " + typeById[ev.t].name + " · " + (extra || ev.p)));
    b.append(sw, txt);
    b.addEventListener("click", () => selectEvent(ev, { popup: true, pan: true }));
    li.append(b);
    return li;
  }
  const PHASE_NOTE = {
    colonial: "Korea is a Japanese colony.",
    soviet: "North of the 38th parallel: Soviet troops. South: Japanese officials still in charge, waiting for U.S. troops.",
    zones: "North: Soviet occupation zone. South: U.S. occupation zone.",
    rok: "North: Soviet occupation zone. South: Republic of Korea.",
    states: "North: Democratic People's Republic of Korea. South: Republic of Korea.",
  };
  function renderMonthPanel(info) {
    const camp = campaignAt(state.m);
    $("pKicker").textContent = "Month " + (state.m + 1) + " of " + NMONTHS + " · " + (state.m < monthIdx("1950-06-01") ? "before the war" : "the Korean War");
    $("pMonth").textContent = monthName(state.m);
    const chip = $("pCampaign");
    chip.textContent = camp.name + " (" + camp.years + ")";
    chip.style.borderLeftColor = camp.color;
    const { snap } = info;
    const sameMonth = snap.mi === state.m;
    $("pFrontLabel").textContent = (sameMonth ? fmtDate(snap.date) + ": " : "Since " + fmtDate(snap.date) + ": ") + snap.label;
    $("pFrontNote").textContent = sameMonth || snap.phase !== "war" ? snap.note
      : "No large change to the front line this month (shown as on " + fmtDate(snap.date) + "). Patrols, raids, shelling and battles for outposts went on along it.";
    const share = shareHeld(snap);
    let stats = "";
    if (snap.phase === "war" || snap.phase === "armistice") {
      if (share != null) {
        const c = Math.round(share * 100);
        const who = snap.date >= "1950-10-25" ? "North Korean and Chinese forces" : "North Korean forces";
        stats = "Land held: " + who + " about " + c + "%; South Korea and the UN Command about " + (100 - c) + "% (approximate).";
      }
    } else if (snap.phase !== "colonial") {
      stats = PHASE_NOTE[snap.phase] + (share != null ? " About " + Math.round(share * 100) + "% of Korea's land lies north of the 38th parallel." : "");
    } else stats = PHASE_NOTE.colonial;
    $("pFrontStats").textContent = stats;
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
    const items = state.showContext ? CONTEXT.filter((c) => monthIdx(c.s) === state.m && c.s >= "1945-08") : [];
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
    $("evCat").style.background = ev.cat.color;
    $("evHead").style.borderTopColor = ev.cat.color;
    $("evTitle").textContent = ev.n;
    const len = ev.e && ev.e !== ev.s ? " (" + days(ev.s, ev.e) + " days)" : "";
    $("evDate").textContent = fmtRange(ev.s, ev.e) + len;
    const dl = $("evFacts"); clear(dl);
    fact(dl, "Place", ev.p);
    fact(dl, "Type", typeById[ev.t].name);
    fact(dl, "Nations", (ev.na || []).map((n) => natById[n] ? natById[n].name : n).join(", "));
    fact(dl, "Leaders", ev.cmd);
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
  function showMonthPanel() { $("eventView").hidden = true; $("monthView").hidden = false; }
  const navList = () => EVENTS.filter((e) => passesFilters(e) || e === state.sel);
  $("backBtn").addEventListener("click", () => { deselect(); });
  $("evPrev").addEventListener("click", () => { const l = navList(), i = l.indexOf(state.sel); if (i > 0) selectEvent(l[i - 1], { popup: true, pan: true }); });
  $("evNext").addEventListener("click", () => { const l = navList(), i = l.indexOf(state.sel); if (i >= 0 && i < l.length - 1) selectEvent(l[i + 1], { popup: true, pan: true }); });
  $("evZoom").addEventListener("click", () => { if (state.sel) centerOn(state.sel.lon, state.sel.lat, Math.max(view.k, 3.2 * BASEK()), true); });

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
      if (view.k < 1.3 * BASEK() || sx < 60 || sx > view.w - 60 || sy < 60 || sy > view.h - 60) centerOn(ev.lon, ev.lat, Math.max(view.k, 1.8 * BASEK()), true);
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
    if (!opts.keepSnap) state.snap = state.m === 0 ? FRONTS[0] : null; // August 1945 opens on Japanese rule
    $("slider").value = state.m;
    $("slider").setAttribute("aria-valuetext", monthName(state.m));
    if (!opts.keepSel && state.sel && !(state.sel.ms <= state.m && state.sel.me >= state.m) && state.mode === "now") {
      state.sel = null; closePopup(); showMonthPanel();
    }
    refresh();
  }
  function refresh() {
    const info = drawFront();
    $("tlDate").textContent = monthName(state.m);
    $("cartDate").textContent = monthName(state.m);
    $("cartNote").textContent = info.snap.mi === state.m ? info.snap.label : info.snap.label + " (since " + fmtDate(info.snap.date) + ")";
    const n = EVENTS.filter((e) => e.ms === state.m && passesFilters(e)).length;
    $("tlSub").textContent = n ? n + (n === 1 ? " event begins" : " events begin") : "";
    renderSnaps(info.snap);
    renderMonthPanel(info);
    if (state.sel && !$("eventView").hidden) showEventPanel(state.sel);
    drawHistCurrent();
    renderLegend();
    updateHash();
    layoutOverlay();
  }
  function renderSnaps(snap) {
    const box = $("tlSnaps");
    const list = snapsInMonth(state.m);
    clear(box);
    box.hidden = list.length < 2;
    if (list.length < 2) return;
    box.append(el("span", "muted", "Situation on:"));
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
  for (const b of $("modeSeg").querySelectorAll("button")) b.addEventListener("click", () => setMode(b.dataset.mode));
  for (const b of $("jumpSeg").querySelectorAll("button")) b.addEventListener("click", () => { stopPlay(); setMonth(monthIdx(b.dataset.jump + "-01")); });
  // year marks
  const years = $("tlYears");
  for (let y = 1945; y <= 1953; y++) {
    const i = Math.max(0, (y - Y0) * 12 + (1 - M0));
    const end = Math.min(NMONTHS - 1, (y + 1 - Y0) * 12 + (1 - M0));
    const s = el("span", null, String(y));
    s.style.left = (i / (NMONTHS - 1)) * 100 + "%";
    s.style.width = ((end - i) / (NMONTHS - 1)) * 100 + "%";
    years.append(s);
  }
  // campaign bands
  const bands = $("tlBands");
  CATS.forEach((c, n) => {
    const a = datePos(CAMP_START[c.id]);
    const next = CATS[n + 1] ? datePos(CAMP_START[CATS[n + 1].id]) : NMONTHS - 0.5;
    const s = el("span");
    s.style.left = Math.max(0, (a / (NMONTHS - 1)) * 100) + "%";
    s.style.width = (Math.min(next, NMONTHS - 1) - a) / (NMONTHS - 1) * 100 + "%";
    s.style.background = c.color;
    s.title = c.name + " (" + c.years + ")";
    bands.append(s);
  });
  const hist = $("tlHist");
  let histCur = null;
  function drawHist() {
    clear(hist);
    hist.setAttribute("viewBox", "0 0 " + (NMONTHS - 1) + " 30");
    histCur = sv("rect", { class: "cur", x: -0.5, y: 0, width: 1, height: 30 }, hist);
    const histTitle = sv("title", null, hist); histTitle.textContent = "Number of events beginning each month";
    for (let m = 0; m < NMONTHS; m++) {
      const list = EVENTS.filter((e) => e.ms === m && passesFilters(e));
      const unit = 28 / Math.max(10, list.length);
      let y = 30;
      list.slice().sort((a, b) => (colorOf(a) < colorOf(b) ? -1 : 1)).forEach((ev) => {
        y -= unit;
        sv("rect", { x: m - 0.4, y: y + 0.12, width: 0.8, height: Math.max(0.2, unit - 0.24), fill: colorOf(ev) }, hist);
      });
    }
    for (const f of FRONTS) sv("rect", { x: datePos(f.date) - 0.06, y: 0, width: 0.12, height: 3, fill: "var(--red)" }, hist);
  }
  function drawHistCurrent() { if (histCur) histCur.setAttribute("x", state.m - 0.5); }
  function drawContext() {
    const box = $("tlContext");
    clear(box);
    box.hidden = !state.showContext;
    for (const c of CONTEXT) {
      const pos = Math.max(0, datePos(c.s));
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
    const row = (sym, text, parent) => { const r = el("div", "lg-row"); r.append(sym, el("span", null, text)); (parent || body).append(r); return r; };
    const h = (t) => body.append(el("div", "lg-h", t));
    const css = getComputedStyle(wrap);
    const v = (n) => css.getPropertyValue(n).trim();
    const box = (fill, stroke) => legendSym((s) => sv("rect", { x: -12, y: -6, width: 24, height: 12, fill, stroke: stroke || "#777" }, s));
    const snap = currentSnap();
    const ph = snap.phase;
    h("Korea in " + monthName(state.m));
    if (ph === "colonial") row(box(v("--jp")), "Japanese Empire (Korea, Manchukuo, Japan)");
    else if (state.layers.control) {
      if (ph === "soviet") { row(box(v("--com-pre")), "Soviet occupation zone"); row(box(v("--jp")), "Japanese rule until U.S. troops arrive"); }
      else if (ph === "zones") { row(box(v("--com-pre")), "Soviet occupation zone"); row(box(v("--un-pre")), "U.S. occupation zone"); }
      else if (ph === "rok") { row(box(v("--com-pre")), "Soviet occupation zone"); row(box(v("--un-pre")), "Republic of Korea (South Korea)"); }
      else if (ph === "states") { row(box(v("--com-pre")), "North Korea (DPRK)"); row(box(v("--un-pre")), "South Korea (ROK)"); }
      else {
        row(box(v("--com")), snap.date >= "1950-10-25" ? "Held by North Korean & Chinese forces" : "Held by North Korea");
        row(box(v("--un")), "Held by South Korea & the UN Command");
      }
    }
    if (snap.line) {
      if (ph === "war") {
        row(legendSym((s) => { sv("path", { d: "M-14 0L14 0", stroke: v("--front"), "stroke-width": 2.6, fill: "none" }, s); sv("path", { d: "M-14 0L14 0", stroke: v("--front"), "stroke-width": 6, "stroke-dasharray": "1.5 7", fill: "none" }, s); }), "Front line");
        if (state.layers.prevfront) row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: "#666", "stroke-width": 1.8, "stroke-dasharray": "6 4", fill: "none" }, s)), "Earlier front line");
        if ((snap.pockets || []).length) row(legendSym((s) => sv("rect", { x: -9, y: -5, width: 18, height: 10, fill: "none", stroke: v("--front"), "stroke-width": 1.4, "stroke-dasharray": "3 2" }, s)), "Pocket cut off behind the lines");
      } else if (ph === "armistice") {
        row(legendSym((s) => { sv("rect", { x: -14, y: -4, width: 28, height: 8, fill: v("--dmz"), opacity: 0.6 }, s); sv("path", { d: "M-14 0L14 0", stroke: v("--front"), "stroke-width": 2 }, s); }), "Armistice line & Demilitarized Zone");
      } else row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: v("--label"), "stroke-width": 2.2, "stroke-dasharray": "7 3" }, s)), ph === "states" ? "Border (38th parallel)" : "Zone boundary (38th parallel)");
    }
    if (state.layers.arrows && ARROWS.some(arrowActive)) {
      row(legendSym((s) => { sv("path", { d: "M-13 0L7 0", stroke: v("--arrow-com"), "stroke-width": 3.5 }, s); sv("path", { d: "M13 0L6 -5L6 5Z", fill: v("--arrow-com") }, s); }), "North Korean / Chinese movement");
      row(legendSym((s) => { sv("path", { d: "M-13 0L7 0", stroke: v("--arrow-un"), "stroke-width": 3.5 }, s); sv("path", { d: "M13 0L6 -5L6 5Z", fill: v("--arrow-un") }, s); }), "UN movement (dashed: by sea; dotted: air)");
    }
    if (state.layers.p38 && ph !== "zones" && ph !== "soviet" && ph !== "rok" && ph !== "states") row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: v("--p38"), "stroke-width": 1.6, "stroke-dasharray": "2 3" }, s)), "38th parallel");
    if (state.layers.dmz && ph !== "armistice") row(legendSym((s) => sv("path", { d: "M-14 0L14 0", stroke: v("--dmzline"), "stroke-width": 1.8, "stroke-dasharray": "8 3 2 3" }, s)), "1953 armistice line (for comparison)");
    if (gMig.style.display !== "none") row(legendSym((s) => { for (let i = -14; i < 14; i += 5) sv("path", { d: `M${i} 7L${i + 7} -7`, stroke: v("--mig"), "stroke-width": 1.5 }, s); }), "MiG Alley");
    if (state.layers.alignment) {
      h("Neighbours");
      const mk = monthKey(state.m);
      const seen = new Set(["ussr", "japan", "manchuria", "kwantung", "china"].map((id) => alignOf(id, mk)));
      if (seen.has("axis")) row(box(v("--jp")), "Japanese Empire");
      if (seen.has("com")) row(box(v("--bloc-com")), "Communist states & Soviet-occupied land");
      if (seen.has("west")) row(box(v("--bloc-west")), "U.S.-occupied / U.S. ally (Japan)");
      if (seen.has("roc")) row(box(v("--roc")), "Republic of China (Nationalist)");
      if (seen.has("contest")) row(legendSym((s) => { sv("rect", { x: -12, y: -6, width: 24, height: 12, fill: v("--roc"), stroke: "#777" }, s); for (let i = -12; i < 12; i += 4) sv("path", { d: `M${i} -6L${i + 6} 6`, stroke: v("--com"), "stroke-width": 1.4 }, s); }), "Contested (Chinese Civil War)");
    }
    h("Type of event (shape)");
    const cols = el("div", "lg-cols"); body.append(cols);
    for (const t of TYPES) {
      const r = el("div", "lg-row");
      r.append(legendSym((s) => shapeEl(t.id, 5.5, state.colorBy === "type" ? TYPE_COLORS[t.id] : "#8a7a62", s)), el("span", null, t.name));
      cols.append(r);
    }
    if (state.colorBy !== "type") {
      h(state.colorBy === "year" ? "Year (colour)" : "Campaign (colour)");
      const items = state.colorBy === "year" ? Object.entries(YEAR_COLORS) : CATS.filter((c) => state.cats.has(c.id)).map((c) => [c.short, c.color]);
      const cols2 = el("div", "lg-cols"); body.append(cols2);
      for (const [name, c] of items) {
        const r = el("div", "lg-row");
        r.append(legendSym((s) => sv("circle", { r: 5.5, fill: c, stroke: "#fff", "stroke-width": 1.2 }, s)), el("span", null, name));
        cols2.append(r);
      }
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
    for (const ty of TYPES) checkItem(t, state.types, ty.id, ty.name, TYPE_COLORS[ty.id], EVENTS.filter((e) => e.t === ty.id).length);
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
  const layerEls = { front: [gFront], prevfront: [prevFront], p38: [p38], rivers: [gRivers, gLakes], grid: [gGrid] };
  function applyLayers() {
    for (const k in layerEls) for (const n of layerEls[k]) n.style.display = state.layers[k] ? "" : "none";
    $("legend").hidden = !state.layers.legend;
    refresh();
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
  for (const r of document.querySelectorAll('input[name="names"]')) r.addEventListener("change", () => { state.names = r.value; layoutOverlay(); });
  const colorBy = $("colorBy");
  colorBy.addEventListener("change", () => { state.colorBy = colorBy.value; drawHist(); drawHistCurrent(); refresh(); });
  $("dotSize").addEventListener("input", () => { state.dotScale = Number($("dotSize").value); layoutOverlay(); });
  $("optPulse").addEventListener("change", () => { state.pulse = $("optPulse").checked; layoutOverlay(); });
  for (const r of document.querySelectorAll('input[name="units"]')) r.addEventListener("change", () => { state.units = r.value; updateScale(); });
  $("speed").addEventListener("change", () => { state.speed = Number($("speed").value); if (state.playing) { stopPlay(); $("playBtn").click(); } });
  $("optContext").addEventListener("change", () => { state.showContext = $("optContext").checked; drawContext(); refresh(); });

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
  const TOUR = ["38th-chosen", "liberation", "us-landing-1945", "moscow-conference", "jeju", "rok-founded", "dprk-founded", "border-war", "stalin-approves",
    "invasion", "unsc-82", "task-force-smith", "taejon", "pusan-perimeter", "inchon", "seoul-retaken-1950", "pyongyang-falls", "pva-cross", "migs-appear",
    "chongchon", "chosin", "hungnam", "ridgway", "chipyongni", "macarthur-fired", "imjin", "kapyong", "truce-talks", "heartbreak", "black-tuesday", "koje",
    "white-horse", "ike-visit", "pork-chop", "kumsong", "armistice"].filter((id) => evById[id]);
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
    centerOn(ev.lon, ev.lat, Math.max(Math.min(view.k, 2.4 * BASEK()), 1.3 * BASEK()), true);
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
  const TABS = { map: "mapView", campaigns: "campaignsView", events: "eventsView", nations: "nationsView", quiz: "quizView", glossary: "glossaryView", about: "aboutView" };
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
  function eventLink(id, text) {
    const ev = evById[id];
    const b = el("button", "linkbtn", text || (ev ? ev.n : id)); b.type = "button";
    if (ev) b.addEventListener("click", () => goToEvent(ev));
    return b;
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
        li.append(eventLink(ev.id), document.createTextNode(" — " + shortRange(ev.s, ev.e)));
        ul.append(li);
      }
      const show = el("button", "btn", "Show on map"); show.type = "button";
      show.addEventListener("click", () => {
        state.cats.clear(); state.cats.add(c.id);
        buildFilters(); filtersChanged();
        showTab("map");
        setMonth(monthIdx(CAMP_START[c.id]));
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
      const tdN = el("td"); tdN.append(eventLink(ev.id));
      const tdC = el("td"); const sw = el("span", "swatch"); sw.style.background = ev.cat.color; sw.style.marginRight = "6px"; sw.style.verticalAlign = "-1px";
      tdC.append(sw, document.createTextNode(ev.cat.short));
      tr.append(el("td", null, shortRange(ev.s, ev.e)), tdN, el("td", null, ev.p), tdC, el("td", null, typeById[ev.t].name));
      body.append(tr);
    }
  }
  function renderNations() {
    const STATS = [
      ["2.5–3 million+", "estimated deaths in all, soldiers and civilians; more than half were Korean civilians"],
      ["36,574", "Americans who died in the Korean theater (33,739 in battle)"],
      ["≈ 138,000", "South Korean soldiers killed"],
      ["180,000–400,000", "Chinese soldiers killed (Chinese and Western estimates)"],
      ["21", "nations sent help under the UN flag (16 combat, 5 medical)"],
      ["3 years, 1 month", "of fighting: 25 June 1950 – 27 July 1953"],
      ["0", "peace treaties signed: the war has never formally ended"],
    ];
    const row = $("statRow");
    for (const [num, text] of STATS) { const d = el("div", "stat"); d.append(el("strong", null, num), el("span", null, text)); row.append(d); }
    const fill = (body, rows) => {
      for (const r of rows) {
        const tr = el("tr");
        r.forEach((c, i) => tr.append(el("td", i === 0 ? "nation" : null, c || "—")));
        body.append(tr);
      }
    };
    fill($("uncBody"), window.KW_UNC);
    fill($("comBody"), window.KW_COMMUNIST);
    const box = $("peopleCards");
    for (const [name, role, text, ids] of window.KW_PEOPLE) {
      const card = el("article", "card person");
      card.append(el("h2", null, name), el("p", "years", role), el("p", null, text));
      const ul = el("ul");
      for (const id of ids) if (evById[id]) { const li = el("li"); li.append(eventLink(id)); ul.append(li); }
      card.append(el("p", "small muted", "On the map:"), ul);
      box.append(card);
    }
  }
  function renderQuiz() {
    const list = $("quizList");
    clear(list);
    const answered = new Map();
    const score = () => {
      const right = [...answered.values()].filter(Boolean).length;
      $("quizScore").textContent = answered.size ? "You have answered " + answered.size + " of " + window.KW_QUIZ.length + " questions: " + right + " correct on the first try." : "";
    };
    window.KW_QUIZ.forEach(([q, choices, correct, expl, id], qi) => {
      const li = el("li", "quiz-q");
      li.append(el("p", "q-text", q));
      const opts = el("div", "q-opts");
      opts.setAttribute("role", "group");
      opts.setAttribute("aria-label", "Answers to question " + (qi + 1));
      const fb = el("div", "q-feedback"); fb.hidden = true; fb.setAttribute("aria-live", "polite");
      choices.forEach((c, ci) => {
        const b = el("button", "q-opt", c); b.type = "button";
        b.addEventListener("click", () => {
          if (!answered.has(qi)) answered.set(qi, ci === correct);
          for (const o of opts.children) o.classList.remove("wrong");
          if (ci === correct) {
            for (const o of opts.children) o.disabled = true;
            b.classList.add("right");
            clear(fb); fb.hidden = false; fb.className = "q-feedback ok";
            fb.append(el("strong", null, "Correct. "), document.createTextNode(expl + " "));
            if (evById[id]) fb.append(eventLink(id, "See it on the map →"));
          } else {
            b.classList.add("wrong"); b.disabled = true;
            clear(fb); fb.hidden = false; fb.className = "q-feedback no";
            fb.append(el("strong", null, "Not quite. "), document.createTextNode("Try another answer."));
          }
          score();
        });
        opts.append(b);
      });
      li.append(opts, fb);
      list.append(li);
    });
    score();
  }
  $("quizReset").addEventListener("click", () => { renderQuiz(); $("quizList").querySelector("button").focus(); });
  function renderGlossary() {
    const dl = $("glossary");
    for (const [t, d] of window.KW_GLOSSARY.slice().sort((a, b) => a[0].localeCompare(b[0]))) dl.append(el("dt", null, t), el("dd", null, d));
    const src = $("sources");
    for (const s of window.KW_SOURCES) src.append(el("li", null, s));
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
  renderNations();
  renderQuiz();
  renderGlossary();
  drawHist();
  drawContext();
  applyStyle();
  resize();
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => { if (!$("mapView").hidden) resize(); }).observe(wrap);
  else window.addEventListener("resize", resize);
  zoomKorea(false);
  if (view.h < 650) { $("legendToggle").setAttribute("aria-expanded", "false"); $("legendBody").hidden = true; }
  const start = readHash();
  applyLayers();
  setMonth(start.m || 0);
  if (start.ev) selectEvent(start.ev, { popup: true, pan: true });
})();
