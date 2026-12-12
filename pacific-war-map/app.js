// Island Hopping in the Pacific — map + timeline. No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.MAP_1939, CAMPS = window.CAMPAIGNS, NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const LAST = 45; // September 1945 (0 = December 1941)

  function el(tag, attrs, parent, svg = true) {
    const e = svg ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.setAttribute("class", attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  const h = (tag, attrs, parent) => el(tag, attrs, parent, false);

  // ---------- projection (must match the map build: Pacific-centred Mercator) ----------
  const rad = (d) => d * Math.PI / 180;
  const ym = (lat) => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));
  const K = M.width / rad(M.lon1 - M.lon0), YTOP = ym(M.lat1);
  function proj(lon, lat) {
    if (lon < 0) lon += 360;
    return [rad(lon - M.lon0) * K, (YTOP - ym(lat)) * K];
  }
  const monthIndex = (iso) => { const [y, m] = iso.split("-").map(Number); return (y - 1941) * 12 + m - 12; };
  const monthName = (i) => { const m = (i + 11) % 12, y = 1941 + Math.floor((i + 11) / 12); return MONTHS[m] + " " + y; };

  // ---------- campaign colours as CSS variables (light + dark) ----------
  const campById = {};
  CAMPS.forEach((c) => { campById[c.id] = c; });
  (function injectColors() {
    const light = CAMPS.map((c) => `--c-${c.id}:${c.light};`).join("");
    const dark = CAMPS.map((c) => `--c-${c.id}:${c.dark};`).join("");
    const s = document.createElement("style");
    s.textContent = `:root{${light}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}:root[data-theme="dark"]{${dark}}`;
    document.head.appendChild(s);
  })();

  // ---------- events ----------
  const EV = window.PACIFIC_EVENTS.map((e) => {
    const [x, y] = proj(e.lon, e.lat);
    const s = monthIndex(e.start);
    return Object.assign({}, e, { x, y, m0: s, m1: e.end ? monthIndex(e.end) : s, prev: e.prev || [] });
  }).sort((a, b) => a.start.localeCompare(b.start));
  const evById = {};
  EV.forEach((e) => { evById[e.id] = e; });

  // ---------- state ----------
  const state = { month: 0, mode: "all", hidden: new Set(), selected: null, path: null, s: 1, tx: 0, ty: 0, sInit: 1, sMin: 1 };

  // ---------- draw land ----------
  const svg = $("map"), world = $("world"), land = $("land");
  for (const u of M.units) {
    const p = el("path", { d: u.d }, land);
    p.style.fill = `var(--g-${u.group})`;
    p.dataset.name = u.name;
  }

  // ---------- graticule (lines of latitude and longitude, as on a period chart) ----------
  const gratG = $("grat"), gratLbl = $("gratlbl");
  const GW = proj(M.lon1, 0)[0], GH = proj(M.lon0, M.lat0)[1];
  for (let lon = 60; lon <= 270; lon += 10) { const x = proj(lon > 180 ? lon - 360 : lon, 0)[0]; el("path", { class: "grat", d: `M${x} 0V${GH}` }, gratG); }
  for (let lat = -30; lat <= 60; lat += 10) { if (lat === 0) continue; const y = proj(M.lon0, lat)[1]; el("path", { class: "grat", d: `M0 ${y}H${GW}` }, gratG); }
  for (const lat of [0, 23.44, -23.44]) { const y = proj(M.lon0, lat)[1]; el("path", { class: "grat major", d: `M0 ${y}H${GW}` }, gratG); }
  const lonName = (l) => (l === 180 ? "180°" : l < 180 ? l + "°E" : (360 - l) + "°W");
  const latName = (l) => (l === 0 ? "0°" : Math.abs(l) + (l > 0 ? "°N" : "°S"));
  function renderGraticuleLabels() {
    gratLbl.replaceChildren();
    const px10 = state.s * K * rad(10), step = px10 < 30 ? 30 : px10 < 60 ? 20 : 10;
    for (let lon = 60; lon <= 270; lon += step) {
      const X = sx(proj(lon > 180 ? lon - 360 : lon, 0)[0]);
      if (X > 24 && X < cw - 24) el("text", { class: "gratlbl", x: X, y: 24, "text-anchor": "middle", text: lonName(lon) }, gratLbl);
    }
    for (let lat = -30; lat <= 60; lat += step) {
      const Y = sy(proj(M.lon0, lat)[1]);
      if (Y > 36 && Y < ch - 12) el("text", { class: "gratlbl", x: 14, y: Y - 4, text: latName(lat) }, gratLbl);
    }
  }

  // ---------- map labels: [text, lon, lat, kind, minZoom, maxZoom] ----------
  const LABELS = [
    ["Soviet Union", 112, 55.5, "country big", 0], ["Mongolia", 103.5, 46.5, "country", 0], ["Tannu Tuva", 94, 51.8, "country", 1.8],
    ["Manchukuo", 126.5, 47.5, "country", 0], ["Republic of China", 108, 31.5, "country big", 0], ["Tibet", 90.5, 31, "island", 1.4],
    ["Korea\n(Japan)", 127.6, 40.3, "country", 1.4], ["Empire of Japan", 136.8, 38.6, "country", 0], ["Karafuto (Japan)", 142.9, 48.6, "country", 1.8],
    ["Formosa\n(Japan)", 123.2, 23.8, "country", 1.4], ["Hong Kong (U.K.)", 114.2, 21.7, "country", 3], ["Macau (Port.)", 113.3, 21.2, "country", 4.5],
    ["French\nIndochina", 106.6, 15, "country", 0], ["Thailand\n(Siam)", 100.6, 16, "country", 1.2], ["Burma (U.K.)", 96, 21.8, "country", 0],
    ["British India", 79, 22.5, "country big", 0], ["Ceylon (U.K.)", 80.7, 6.3, "country", 1.6], ["Afghanistan", 66, 33.8, "country", 1.4], ["Nepal", 87.5, 28.2, "country", 3], ["Bhutan", 90.4, 27.3, "country", 3],
    ["British Malaya", 102.2, 4.5, "country", 1.8], ["Sarawak (U.K.)", 112.6, 2.2, "country", 2.4], ["British North Borneo", 117, 5.6, "country", 2.6],
    ["Brunei (U.K.)", 114.6, 4.5, "country", 4], ["Netherlands East Indies", 118.5, -7.0, "country", 0], ["Portuguese Timor", 126, -9.2, "country", 2.6],
    ["Philippines\n(U.S.)", 122.6, 12.6, "country", 0], ["Australia", 134, -24, "country big", 0],
    ["Territory of Papua\n(Australia)", 144, -8.4, "country", 2], ["Territory of New Guinea\n(Australia)", 144.2, -4.6, "country", 2],
    ["British Solomon Islands", 160.5, -11.2, "country", 1.8], ["New Hebrides\n(U.K. & France)", 168.2, -15.5, "country", 2.2],
    ["New Caledonia (France)", 165.6, -22.9, "country", 2], ["Fiji (U.K.)", 178.2, -18.6, "country", 2], ["Tonga (U.K.)", -175.2, -20.2, "country", 3],
    ["Western Samoa (N.Z.)", -172.2, -12.9, "country", 3.4], ["American Samoa (U.S.)", -170.3, -15.0, "country", 3.4],
    ["Gilbert & Ellice Islands\n(U.K.)", 176, -3.6, "country", 1.4], ["Nauru (Austr.)", 166.9, -1.2, "country", 3],
    ["South Seas Mandate\n(Japan)", 150.5, 11.5, "country", 0], ["Guam (U.S.)", 144.8, 12.6, "country", 2.8],
    ["Territory of Hawaii (U.S.)", -157.5, 18.0, "country", 0], ["Territory of Alaska (U.S.)", -152, 62.2, "country", 0],
    ["Canada", -112, 56.5, "country big", 0], ["United States", -101, 40, "country big", 0], ["Mexico", -103, 24.5, "country", 0], ["Cuba", -79.5, 22.2, "country", 2],
    ["French Oceania", -150, -16.5, "country", 2], ["New Zealand", 172, -35.5, "country", 1.2], ["Wake (U.S.)", 166.6, 18.4, "country", 3.4],
    ["Midway (U.S.)", -177.4, 27.3, "country", 3.4],
    // islands
    ["Aleutian Islands", 179, 50.2, "island", 0], ["Hawaiian Islands", -161, 22.9, "island", 1.5], ["Marshall Islands", 169.5, 10.4, "island", 1.2],
    ["Caroline Islands", 146.5, 6.6, "island", 1.2], ["Mariana Islands", 147.6, 17.6, "island", 1.2], ["Palau Islands", 134.6, 8.4, "island", 2.2],
    ["Bonin Islands", 142.2, 27.6, "island", 2], ["Volcano Islands", 141.6, 25.6, "island", 2.6], ["Ryukyu Islands", 129.4, 27.8, "island", 1.6],
    ["Kuril Islands", 151.5, 47.3, "island", 1.6], ["Hainan", 109.7, 19.1, "island", 2], ["Luzon", 121.3, 17.3, "island", 2.6],
    ["Mindanao", 125, 7.6, "island", 2.4], ["Borneo", 114.2, 0.2, "island", 1.2], ["Sumatra", 101.6, -0.6, "island", 1.4],
    ["Java", 110, -7.4, "island", 2.2], ["Celebes", 120.6, -2.2, "island", 1.6], ["New Guinea", 140.5, -5.2, "island", 0, 2],
    ["New Britain", 150.3, -5.9, "island", 2.2], ["New Ireland", 152.6, -3.4, "island", 3], ["Bismarck Archipelago", 149, -2.9, "island", 1.8],
    ["Halmahera", 128.4, 0.9, "island", 3], ["Sakhalin", 142.8, 51.5, "island", 2.4], ["Okinawa", 128.2, 26.6, "island", 3.2],
    // special parallels
    ["Equator", -166, 0.9, "line", 0], ["Tropic of Cancer", -138, 24.3, "line", 0], ["Tropic of Capricorn", -152, -22.6, "line", 0],
    // seas
    ["PACIFIC  OCEAN", -170, 35, "sea", 0], ["PACIFIC  OCEAN", 185, -10, "sea", 1.3], ["Bering Sea", -178, 57.5, "sea", 0], ["Gulf of Alaska", -146, 56.5, "sea", 1],
    ["Sea of Japan", 134.5, 40.6, "sea", 1.6], ["East China Sea", 125.6, 29.5, "sea", 1.6], ["Yellow Sea", 123.4, 35.6, "sea", 2.2],
    ["South China Sea", 114, 13, "sea", 0], ["Philippine Sea", 133.5, 20, "sea", 0], ["Coral Sea", 152.5, -16.5, "sea", 0],
    ["Solomon Sea", 152.5, -8.2, "sea", 2.2], ["Java Sea", 110.5, -4.8, "sea", 2.2], ["Bay of Bengal", 88.5, 15, "sea", 0], ["Arabian Sea", 64.5, 15, "sea", 0], ["INDIAN  OCEAN", 85, -14, "sea", 0], ["Gulf of Mexico", -90, 25.3, "sea", 1.2], ["Celebes Sea", 122, 4.3, "sea", 2.6],
    ["Tasman Sea", 160, -35, "sea", 1.5], ["Sea of Okhotsk", 149.5, 54.5, "sea", 1.2],
  ];
  // cities with 1939 names: [name, lon, lat, minZoom]
  const CITIES = [
    ["San Francisco", -122.42, 37.77, 0], ["Los Angeles", -118.24, 34.05, 1.6], ["Seattle", -122.33, 47.61, 1.2], ["San Diego", -117.16, 32.72, 2.6],
    ["Honolulu", -157.86, 21.31, 2.4], ["Anchorage", -149.9, 61.22, 2.6], ["Tokyo", 139.69, 35.69, 0], ["Chungking (capital)", 106.55, 29.56, 1.6],
    ["Peiping (Beijing)", 116.4, 39.9, 2.2], ["Shanghai", 121.47, 31.23, 1.8], ["Canton", 113.26, 23.13, 3], ["Nanking", 118.8, 32.06, 3],
    ["Hsinking", 125.32, 43.88, 2.6], ["Keijō (Seoul)", 126.98, 37.57, 2.6], ["Vladivostok", 131.9, 43.12, 2.4], ["Hanoi", 105.85, 21.03, 3],
    ["Saigon", 106.7, 10.78, 2.6], ["Bangkok", 100.5, 13.75, 2.4], ["Batavia", 106.85, -6.2, 2.4], ["Port Moresby", 147.18, -9.44, 1.4],
    ["Brisbane", 153.03, -27.47, 1.8], ["Sydney", 151.21, -33.87, 1.8], ["Nouméa", 166.45, -22.27, 2.8], ["Manila", 120.98, 14.6, 2.2],
  ];
  const labelsG = $("labels"), labelEls = [];
  for (const [text, lon, lat, kind, minZ, maxZ] of LABELS) {
    const [x, y] = proj(lon, lat);
    const t = el("text", { class: "lbl " + kind, "text-anchor": "middle" }, labelsG);
    const lines = text.split("\n");
    lines.forEach((line, i) => el("tspan", { x: 0, dy: i === 0 ? `${-(lines.length - 1) * 0.55 + 0.35}em` : "1.1em", text: line }, t));
    labelEls.push({ t, x, y, minZ, maxZ: maxZ || 99 });
  }
  for (const [name, lon, lat, minZ] of CITIES) {
    const [x, y] = proj(lon, lat);
    const g = el("g", {}, labelsG);
    el("circle", { r: 2.8, class: "citydot" }, g);
    el("text", { class: "lbl city", x: 5, y: 3.5, text: name }, g);
    labelEls.push({ t: g, x, y, minZ, maxZ: 99, city: true });
  }

  // ---------- event markers ----------
  const eventsG = $("events"), pathsG = $("paths"), evLabelsG = $("evlabels");
  for (const e of EV) {
    const g = el("g", { class: "ev", tabindex: "0", role: "button", "aria-label": `${e.name}, ${e.dates}` }, eventsG);
    el("circle", { class: "hit", r: 14 }, g);
    const ring = el("circle", { class: "ring", r: 9 }, g);
    ring.style.stroke = `var(--c-${e.campaign})`;
    const mk = e.side === "jp" ? el("path", { class: "mk", d: "M0 -8.5 L8.5 0 L0 8.5 L-8.5 0 Z" }, g) : el("circle", { class: "mk", r: 7 }, g);
    mk.style.fill = `var(--c-${e.campaign})`;
    e.g = g; e.ring = ring;
    g.addEventListener("click", () => { if (!drag.moved) select(e.id); });
    g.addEventListener("keydown", (k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); select(e.id); } });
    g.addEventListener("pointerenter", (pe) => { if (pe.pointerType === "mouse") showTip(e); });
    g.addEventListener("pointerleave", hideTip);
    g.addEventListener("focus", () => showTip(e));
    g.addEventListener("blur", hideTip);
  }

  // ---------- view transform ----------
  const wrap = $("mapwrap");
  let cw = 0, ch = 0;
  function measure() {
    const r = wrap.getBoundingClientRect(); const first = cw === 0;
    const oldCx = (cw / 2 - state.tx) / state.s, oldCy = (ch / 2 - state.ty) / state.s;
    cw = r.width; ch = r.height;
        // initial view: West Coast of the U.S. to Southeast Asia
    const [ax, ay] = proj(91, 60), [bx, by] = proj(-116, -30);
    const sFit = Math.min(cw / (bx - ax), ch / (by - ay));
    const sCover = Math.max(cw / M.width, ch / M.height);
    state.sMin = sCover; state.sInit = Math.max(sFit, sCover);
    if (first) { resetView(); return; }
    state.tx = cw / 2 - oldCx * state.s; state.ty = ch / 2 - oldCy * state.s; clampView(); schedule();
  }
  function resetView() {
    const [ax, ay] = proj(91, 60), [bx, by] = proj(-116, -30);
    state.s = state.sInit;
    state.tx = cw / 2 - ((ax + bx) / 2) * state.s; state.ty = ch / 2 - ((ay + by) / 2) * state.s;
    clampView(); schedule();
  }
  function clampView() {
    const s = state.s, w = M.width * s, hh = M.height * s;
    state.tx = w <= cw ? (cw - w) / 2 : Math.min(0, Math.max(cw - w, state.tx));
    // on phones the event sheet covers the bottom of the map, so allow panning the map up behind it
    const pad = !info.hidden && window.innerWidth <= 760 ? info.getBoundingClientRect().height : 0;
    state.ty = hh + pad <= ch ? (ch - hh) / 2 : Math.min(0, Math.max(ch - hh - pad, state.ty));
  }
  function zoomAt(px, py, f) {
    const ns = Math.max(state.sMin, Math.min(state.sInit * 18, state.s * f));
    state.tx = px - (px - state.tx) * (ns / state.s); state.ty = py - (py - state.ty) * (ns / state.s); state.s = ns;
    clampView(); schedule();
  }
  const sx = (x) => x * state.s + state.tx, sy = (y) => y * state.s + state.ty;

  // ---------- pan / zoom input ----------
  const drag = { pts: new Map(), moved: false, sx: 0, sy: 0, dist: 0 };
  svg.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    drag.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (drag.pts.size === 1) { drag.moved = false; drag.sx = e.clientX; drag.sy = e.clientY; }
    if (drag.pts.size === 2) { const [a, b] = [...drag.pts.values()]; drag.dist = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  window.addEventListener("pointermove", (e) => {
    const p = drag.pts.get(e.pointerId);
    if (!p) { if (e.target && e.target.closest && e.target.closest("#land") && e.pointerType === "mouse") landTip(e); else if (!e.target.closest || !e.target.closest(".ev")) hideTip(); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (drag.pts.size === 1) {
      if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) { drag.moved = true; svg.classList.add("dragging"); hideTip(); }
      if (drag.moved) { state.tx += dx; state.ty += dy; clampView(); schedule(); }
    } else if (drag.pts.size === 2) {
      drag.moved = true;
      p.x = e.clientX; p.y = e.clientY;
      const [a, b] = [...drag.pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), r = wrap.getBoundingClientRect();
      if (drag.dist > 0) zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, d / drag.dist);
      drag.dist = d; return;
    }
    p.x = e.clientX; p.y = e.clientY;
  });
  const endPtr = (e) => {
    drag.pts.delete(e.pointerId);
    if (drag.pts.size === 0) { svg.classList.remove("dragging"); setTimeout(() => { drag.moved = false; }, 0); }
    if (drag.pts.size === 1) { drag.dist = 0; }
  };
  window.addEventListener("pointerup", endPtr);
  window.addEventListener("pointercancel", endPtr);
  svg.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = wrap.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018)));
  }, { passive: false });
  $("zin").onclick = () => zoomAt(cw / 2, ch / 2, 1.6);
  $("zout").onclick = () => zoomAt(cw / 2, ch / 2, 1 / 1.6);
  $("zreset").onclick = resetView;

  // ---------- tooltip ----------
  const tip = $("tip");
  function placeTip(x, y) { tip.style.left = x + "px"; tip.style.top = y + "px"; }
  function showTip(e) {
    tip.replaceChildren(h("b", { text: e.name }), h("span", { text: e.dates }));
    tip.hidden = false; placeTip(e.dx, e.dy);
  }
  function landTip(pe) {
    const r = wrap.getBoundingClientRect();
    tip.replaceChildren(h("b", { text: pe.target.dataset.name || "" }), h("span", { text: "in 1939" }));
    tip.hidden = false; placeTip(pe.clientX - r.left, pe.clientY - r.top - 4);
  }
  function hideTip() { tip.hidden = true; }

  // ---------- which events are visible ----------
  function isVisible(e) {
    if (state.path && state.path.set.has(e.id)) return true;
    if (state.hidden.has(e.campaign)) return false;
    if (e.m0 > state.month) return false;
    if (state.mode === "month" && e.m1 < state.month) return false;
    return true;
  }
  const visibleEvents = () => EV.filter(isVisible);

  // ---------- path to an event ----------
  function buildPath(id) {
    const set = new Set(), stack = [id];
    while (stack.length) { const cur = stack.pop(); if (set.has(cur) || !evById[cur]) continue; set.add(cur); stack.push(...evById[cur].prev); }
    const nodes = [...set].map((i) => evById[i]).sort((a, b) => a.start.localeCompare(b.start) || (a.id === id) - (b.id === id));
    const edges = [];
    for (const n of nodes) for (const p of n.prev) if (set.has(p)) edges.push({ from: evById[p], to: n, kind: n.side === "jp" ? "jp" : "us" });
    edges.sort((a, b) => a.to.start.localeCompare(b.to.start));
    return { id, set, nodes, edges, born: performance.now() };
  }

  // ---------- render ----------
  let raf = 0;
  function schedule() { if (!raf) raf = requestAnimationFrame(render); }
  function render() {
    raf = 0;
    const s = state.s, z = s / state.sInit;
    world.setAttribute("transform", `translate(${state.tx} ${state.ty}) scale(${s})`);
    renderGraticuleLabels();
    for (const L of labelEls) {
      const X = sx(L.x), Y = sy(L.y);
      const show = z >= L.minZ && z < L.maxZ && X > -150 && X < cw + 150 && Y > -40 && Y < ch + 40;
      L.t.style.display = show ? "" : "none";
      if (show) L.t.setAttribute("transform", `translate(${X.toFixed(1)} ${Y.toFixed(1)})`);
    }

    // events: screen positions + declutter overlapping dots
    const vis = visibleEvents(), visSet = new Set(vis.map((e) => e.id));
    for (const e of EV) e.g.style.display = visSet.has(e.id) ? "" : "none";
    const pts = vis.map((e) => ({ e, x: sx(e.x), y: sy(e.y) }));
    const groups = [];
    for (const p of pts) {
      const g = groups.find((G) => Math.hypot(G.x - p.x, G.y - p.y) < 15);
      if (g) { g.items.push(p); g.x = g.items.reduce((a, q) => a + q.x, 0) / g.items.length; g.y = g.items.reduce((a, q) => a + q.y, 0) / g.items.length; }
      else groups.push({ x: p.x, y: p.y, items: [p] });
    }
    const leaders = [];
    for (const G of groups) {
      const n = G.items.length;
      G.items.forEach((p, i) => {
        if (n === 1) { p.e.dx = p.x; p.e.dy = p.y; return; }
        const r = 9 + 3.2 * n, a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        p.e.dx = G.x + r * Math.cos(a); p.e.dy = G.y + r * Math.sin(a);
        leaders.push([p.x, p.y, p.e.dx, p.e.dy]);
      });
    }
    const cur = state.month, P = state.path;
    for (const p of pts) {
      const e = p.e, g = e.g;
      g.setAttribute("transform", `translate(${e.dx.toFixed(1)} ${e.dy.toFixed(1)})`);
      const now = e.m0 <= cur && e.m1 >= cur;
      g.classList.toggle("now", now);
      g.classList.toggle("old", !now && !(P && P.set.has(e.id)));
      g.classList.toggle("sel", state.selected === e.id);
      g.classList.toggle("onpath", !!(P && P.set.has(e.id)));
    }
    // leader lines (from true location to spread-out dot)
    pathsG.replaceChildren();
    for (const [x1, y1, x2, y2] of leaders) { el("line", { class: "leader", x1, y1, x2, y2 }, pathsG); el("circle", { cx: x1, cy: y1, r: 2, fill: "var(--muted)" }, pathsG); }

    // path lines
    if (P) {
      const age = performance.now() - P.born;
      P.edges.forEach((ed, i) => {
        const a = [ed.from.dx, ed.from.dy], b = [ed.to.dx, ed.to.dy];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 4) return;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        const bend = Math.min(40, L * 0.12);
        const c = [(a[0] + b[0]) / 2 - uy * bend, (a[1] + b[1]) / 2 + ux * bend];
        // stop short of the target dot so the arrowhead shows
        const cl = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, trim = Math.min(12, L / 3);
        const e2 = [b[0] - (b[0] - c[0]) / cl * trim, b[1] - (b[1] - c[1]) / cl * trim];
        const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${e2[0].toFixed(1)} ${e2[1].toFixed(1)}`;
        el("path", { class: "pathline halo", d }, pathsG);
        const line = el("path", { class: "pathline " + ed.kind, d, "marker-end": `url(#arr-${ed.kind})` }, pathsG);
        // animate the path drawing in order
        const t = Math.max(0, Math.min(1, (age - i * 260) / 420));
        if (t < 1 && !reduceMotion) {
          if (ed.kind === "us") { line.setAttribute("pathLength", "1"); line.style.strokeDasharray = "1 1"; line.style.strokeDashoffset = String(1 - t); }
          line.style.opacity = t === 0 ? 0 : 1;
          if (t === 0) line.removeAttribute("marker-end");
        }
      });
      if (!reduceMotion && age < P.edges.length * 260 + 450) schedule();
    }

    // event name labels (selected > path > new this month), skipping collisions
    evLabelsG.replaceChildren();
    const boxes = [];
    const want = [];
    if (state.selected && visSet.has(state.selected)) want.push(evById[state.selected]);
    if (P) [...P.nodes].reverse().forEach((n) => { if (n.id !== state.selected) want.push(n); });
    vis.forEach((e) => { if (e.m0 === cur && !want.includes(e)) want.push(e); });
    for (const e of want) {
      if (e.dx === undefined) continue;
      const w = e.name.length * 7.2 + 4, right = e.dx + 12 + w < cw - 56;
      const x0 = right ? e.dx + 12 : e.dx - 12 - w, y0 = e.dy - 9;
      const box = [x0, y0, x0 + w, y0 + 16];
      if (boxes.some((b) => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]))) continue;
      boxes.push(box);
      el("text", { class: "evlbl", x: right ? e.dx + 12 : e.dx - 12, y: e.dy + 4, "text-anchor": right ? "start" : "end", text: e.name }, evLabelsG);
    }
    if (!tip.hidden && hoverEv) placeTip(hoverEv.dx, hoverEv.dy);
  }
  let hoverEv = null;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- selection / info panel ----------
  const info = $("info");
  function select(id) {
    const e = evById[id]; if (!e) return;
    state.selected = id; state.path = buildPath(id);
    closePanels(["key", "list", "about"]);
    $("hint").hidden = true;
    const chip = $("info-chip");
    chip.replaceChildren();
    const sw = el("svg", { width: 14, height: 14, "aria-hidden": "true" });
    const shape = e.side === "jp" ? el("path", { d: "M7 0 L14 7 L7 14 L0 7 Z" }, sw) : el("circle", { cx: 7, cy: 7, r: 6 }, sw);
    shape.style.fill = `var(--c-${e.campaign})`;
    chip.append(sw, document.createTextNode(campById[e.campaign].name));
    chip.parentNode.querySelectorAll(".tag").forEach((t) => t.remove());
    chip.parentNode.appendChild(h("span", { class: e.side === "jp" ? "tag jp" : "tag", text: e.side === "jp" ? "Japanese attack" : "Allied operation" }));
    info.style.setProperty("--camp", `var(--c-${e.campaign})`);
    $("info-title").textContent = e.name;
    $("info-when").textContent = e.dates;
    $("info-desc").textContent = e.desc;
    const pb = $("info-path"); pb.replaceChildren();
    const nodes = state.path.nodes;
    if (nodes.length > 1) {
      h("h3", { text: e.side === "jp" ? "Route of Japanese advance" : "Route of advance" }, pb);
      const ol = h("ol", {}, pb);
      nodes.forEach((n) => {
        const li = h("li", { class: n.id === id ? "cur" : "" }, ol);
        if (n.id === id) li.textContent = n.name;
        else { const b = h("button", { type: "button", text: n.name }, li); b.onclick = () => select(n.id); }
      });
    } else {
      h("p", { style: "margin:0", text: e.id === "pearl" ? "America's path across the Pacific begins here. Click a later battle to see how U.S. forces got there."
        : e.side === "jp" ? "Japanese forces came from bases outside this map's campaigns, so there is no path to draw. Click an Allied battle (a round dot) to see the American path."
        : "These forces did not come from an earlier event on this map." }, pb);
    }
    updateNav();
    info.hidden = false;
    // on small screens the panel covers the bottom of the map: slide the map so the dot stays visible
    if (e.dx !== undefined) {
      const top = info.getBoundingClientRect().top - wrap.getBoundingClientRect().top;
      const right = window.innerWidth > 760 ? info.getBoundingClientRect().left - wrap.getBoundingClientRect().left : cw;
      const X = sx(e.x), Y = sy(e.y);
      if (Y > top - 30) state.ty -= Y - Math.max(60, top * 0.45);
      if (X > right - 30) state.tx -= X - Math.max(60, right * 0.6);
      clampView();
    }
    schedule();
  }
  function deselect() { state.selected = null; state.path = null; info.hidden = true; clampView(); schedule(); }
  function updateNav() {
    const vis = visibleEvents().filter((e) => !state.hidden.has(e.campaign)), i = vis.findIndex((e) => e.id === state.selected);
    $("info-prev").disabled = i <= 0; $("info-next").disabled = i < 0 || i >= vis.length - 1;
    $("info-prev").onclick = () => { if (i > 0) select(vis[i - 1].id); };
    $("info-next").onclick = () => { if (i >= 0 && i < vis.length - 1) select(vis[i + 1].id); };
  }
  $("info-close").onclick = deselect;

  // ---------- side panels ----------
  const PANELS = { key: $("btn-key"), list: $("btn-list"), about: $("btn-about") };
  function closePanels(ids) { ids.forEach((id) => { $(id).hidden = true; PANELS[id].setAttribute("aria-expanded", "false"); }); }
  function togglePanel(id) {
    const open = $(id).hidden;
    closePanels(Object.keys(PANELS));
    if (open) {
      if (id !== "about" && window.innerWidth <= 760) info.hidden = true;
      $(id).hidden = false; PANELS[id].setAttribute("aria-expanded", "true"); $("hint").hidden = true;
      if (id === "list") buildList();
      const first = $(id).querySelector("button, input"); if (first) first.focus();
    }
  }
  Object.keys(PANELS).forEach((id) => { PANELS[id].onclick = () => togglePanel(id); });
  document.querySelectorAll("[data-close]").forEach((b) => { b.onclick = () => closePanels([b.dataset.close]); });
  document.addEventListener("keydown", (k) => {
    if (k.key !== "Escape") return;
    const open = Object.keys(PANELS).find((id) => !$(id).hidden);
    if (open) closePanels([open]); else if (!info.hidden) deselect();
  });

  // campaigns key
  const campsBox = $("camps");
  for (const c of CAMPS) {
    const lab = h("label", { class: "camp", title: c.blurb }, campsBox);
    const cb = h("input", { type: "checkbox" }, lab); cb.checked = true;
    const sw = el("svg", { width: 14, height: 14, "aria-hidden": "true" }, lab);
    el("circle", { cx: 7, cy: 7, r: 6 }, sw).style.fill = `var(--c-${c.id})`;
    lab.appendChild(document.createTextNode(c.name));
    cb.onchange = () => { if (cb.checked) state.hidden.delete(c.id); else state.hidden.add(c.id); afterFilter(); };
    c.cb = cb;
  }
  $("camp-all").onclick = () => { CAMPS.forEach((c) => { c.cb.checked = true; }); state.hidden.clear(); afterFilter(); };
  $("camp-none").onclick = () => { CAMPS.forEach((c) => { c.cb.checked = false; state.hidden.add(c.id); }); afterFilter(); };
  const POWERS = [["jp", "Japan and its empire"], ["us", "United States"], ["uk", "British Empire & Commonwealth"], ["fr", "France"],
    ["nl", "Netherlands"], ["pt", "Portugal"], ["su", "Soviet Union"], ["cn", "Republic of China"], ["ot", "Other independent countries"]];
  for (const [g, name] of POWERS) {
    const row = h("div", { class: "keyrow" }, $("powers"));
    h("span", { class: "sw", style: `background:var(--g-${g})` }, row);
    row.appendChild(document.createTextNode(name));
  }
  $("shade").onchange = (e) => land.classList.toggle("plain", !e.target.checked);

  // events list
  function buildList() {
    const ol = $("list-items"); ol.replaceChildren();
    const vis = visibleEvents();
    $("list-title").textContent = state.mode === "month" ? `Events in ${monthName(state.month)}` : `Events through ${monthName(state.month)}`;
    let lastM = -1;
    for (const e of vis) {
      if (e.m0 !== lastM) { h("li", { class: "monthhead", text: monthName(e.m0) }, ol); lastM = e.m0; }
      const li = h("li", {}, ol), b = h("button", { type: "button" }, li);
      const sw = el("svg", { width: 12, height: 12, "aria-hidden": "true" }, b);
      (e.side === "jp" ? el("path", { d: "M6 0 L12 6 L6 12 L0 6 Z" }, sw) : el("circle", { cx: 6, cy: 6, r: 5 }, sw)).style.fill = `var(--c-${e.campaign})`;
      h("span", { text: e.name }, b); h("span", { class: "d", text: e.dates }, b);
      b.onclick = () => { if (window.innerWidth <= 760) closePanels(["list"]); select(e.id); };
    }
    if (!vis.length) h("li", { class: "d", text: "No events to show. Try another month or turn campaigns back on in the Key." }, ol);
  }

  // ---------- timeline ----------
  const slider = $("slider"), marks = $("marks"), years = $("years");
  const pos = (i) => `calc(8px + (100% - 16px) * ${i / LAST})`;
  for (let y = 1942; y <= 1945; y++) { const i = (y - 1941) * 12 - 11; h("span", { style: `left:${pos(i)}`, text: String(y) }, years); }
  function buildMarks() {
    marks.replaceChildren();
    for (let i = 0; i <= LAST; i++) {
      const list = EV.filter((e) => e.m0 === i && !state.hidden.has(e.campaign));
      if (!list.length) continue;
      const b = h("button", { type: "button", style: `left:${pos(i)}`, "aria-label": `${monthName(i)}: ${list.map((e) => e.name).join(", ")}`, title: `${monthName(i)}: ${list.map((e) => e.name).join(", ")}` }, marks);
      list.slice(0, 8).forEach((e) => { const dot = h("i", {}, b); dot.style.background = `var(--c-${e.campaign})`; if (e.side === "jp") dot.style.borderRadius = "1px"; });
      b.onclick = () => { stop(); setMonth(i); };
    }
  }
  function setMonth(i) {
    state.month = Math.max(0, Math.min(LAST, i)); slider.value = state.month;
    $("date").textContent = monthName(state.month);
    const starts = EV.filter((e) => e.m0 === state.month && !state.hidden.has(e.campaign));
    $("datesub").textContent = starts.length ? (starts.length === 1 ? "New: " + starts[0].name : starts.length + " new events this month") : "No new events this month";
    slider.setAttribute("aria-valuetext", monthName(state.month));
    if (state.selected && evById[state.selected].m0 > state.month) deselect();
    if (!$("list").hidden) buildList();
    if (state.selected) updateNav();
    schedule();
  }
  function afterFilter() {
    if (state.selected && state.hidden.has(evById[state.selected].campaign)) deselect();
    buildMarks(); setMonth(state.month);
  }
  slider.addEventListener("input", () => { stop(); setMonth(Number(slider.value)); });
  let timer = 0;
  function stop() { clearInterval(timer); timer = 0; $("play").textContent = "▶"; $("play").setAttribute("aria-label", "Play timeline"); }
  $("play").onclick = () => {
    if (timer) return stop();
    if (state.month >= LAST) setMonth(0);
    $("play").textContent = "❚❚"; $("play").setAttribute("aria-label", "Pause timeline");
    timer = setInterval(() => { if (state.month >= LAST) stop(); else setMonth(state.month + 1); }, 1300);
  };
  function setMode(m) {
    state.mode = m;
    $("mode-all").setAttribute("aria-pressed", String(m === "all")); $("mode-month").setAttribute("aria-pressed", String(m === "month"));
    if (state.selected && !isVisible(evById[state.selected])) deselect();
    setMonth(state.month);
  }
  $("mode-all").onclick = () => setMode("all");
  $("mode-month").onclick = () => setMode("month");

  // keep tooltip anchored to the hovered dot
  eventsG.addEventListener("pointerover", (pe) => { const g = pe.target.closest(".ev"); hoverEv = g ? EV.find((e) => e.g === g) : null; });

  // ---------- start ----------
  new ResizeObserver(measure).observe(wrap);
  measure();
  buildMarks();
  setMonth(0);
})();
