// World War II in Europe — map + timeline. No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.MAP_1939, CAMPS = window.CAMPAIGNS, TYPES = window.EVENT_TYPES, NS = "http://www.w3.org/2000/svg";
  const CODES = window.CONTROL_CODES, CONTROL = window.CONTROL;
  const $ = (id) => document.getElementById(id);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const LAST = 69; // May 1945 (0 = August 1939)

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

  // ---------- projection (must match tools/build_map.py: Mercator) ----------
  const rad = (d) => d * Math.PI / 180;
  const ym = (lat) => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));
  const K = M.width / rad(M.lon1 - M.lon0), YTOP = ym(M.lat1);
  const proj = (lon, lat) => [rad(lon - M.lon0) * K, (YTOP - ym(lat)) * K];
  const latAt = (y) => (2 * Math.atan(Math.exp(YTOP - y / K)) - Math.PI / 2) * 180 / Math.PI;
  const monthIndex = (iso) => { const [y, m] = iso.split("-").map(Number); return (y - 1939) * 12 + m - 8; };
  const monthName = (i) => { const t = i + 7, y = 1939 + Math.floor(t / 12); return MONTHS[t % 12] + " " + y; };
  const monthShort = (i) => { const t = i + 7; return MONTHS[t % 12].slice(0, 3) + " " + (1939 + Math.floor(t / 12)); };

  // ---------- colours as CSS variables (light + dark) ----------
  const campById = {}, typeById = {}, codeById = {};
  CAMPS.forEach((c) => { campById[c.id] = c; });
  TYPES.forEach((t) => { typeById[t.id] = t; });
  CODES.forEach((c) => { codeById[c.id] = c; });
  (function injectColors() {
    const light = CAMPS.map((c) => `--c-${c.id}:${c.light};`).join("") + CODES.map((c) => `--k-${c.id}:${c.light};`).join("");
    const dark = CAMPS.map((c) => `--c-${c.id}:${c.dark};`).join("") + CODES.map((c) => `--k-${c.id}:${c.dark};`).join("");
    const s = document.createElement("style");
    s.textContent = `:root{${light}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}}}:root[data-theme="dark"]{${dark}}`;
    document.head.appendChild(s);
  })();

  // marker shapes by event type (centred on 0,0)
  const SHAPES = {
    land: (s) => ["circle", { r: 7 * s }],
    sea: (s) => ["path", { d: `M0 ${-9 * s} L${9 * s} 0 L0 ${9 * s} L${-9 * s} 0 Z` }],
    air: (s) => ["path", { d: `M0 ${-9.5 * s} L${8.5 * s} ${6.5 * s} L${-8.5 * s} ${6.5 * s} Z` }],
    amph: (s) => ["rect", { x: -6.5 * s, y: -6.5 * s, width: 13 * s, height: 13 * s, rx: 2 * s }],
    pol: (s) => ["path", { d: star(9.5 * s, 4.2 * s) }],
  };
  function star(R, r) {
    let d = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? "L" : "M") + (q * Math.cos(a)).toFixed(2) + " " + (q * Math.sin(a)).toFixed(2); }
    return d + "Z";
  }
  function shapeIcon(type, size, fill, parent) {
    const sw = el("svg", { width: size, height: size, viewBox: "-10 -10 20 20", "aria-hidden": "true" }, parent);
    const [tag, attrs] = SHAPES[type](1);
    el(tag, attrs, sw).style.fill = fill;
    return sw;
  }

  // ---------- events ----------
  const EV = window.EU_EVENTS.map((e) => {
    const [x, y] = proj(e.lon, e.lat);
    const s = monthIndex(e.start);
    return Object.assign({}, e, { x, y, m0: s, m1: e.end ? monthIndex(e.end) : s, prev: e.prev || [] });
  }).sort((a, b) => a.start.localeCompare(b.start));
  const evById = {};
  EV.forEach((e) => { evById[e.id] = e; });
  const sideOf = (e) => (e.side === "al" ? "al" : "ax");

  // ---------- state ----------
  const state = { month: 0, mode: "all", color: "ctl", hidden: new Set(), hiddenTypes: new Set(), selected: null, path: null, feature: null,
    lines: true, routes: true, tour: -1, s: 1, tx: 0, ty: 0, sInit: 1, sMin: 1 };

  // ---------- control over time ----------
  const unitById = {};
  M.units.forEach((u) => { unitById[u.id] = u; });
  const REG = M.regions.map((r) => {
    const c = CONTROL[r.id];
    const byMonth = new Array(LAST + 1).fill("ne");
    if (c) {
      const t = c.t.map(([d, code]) => [monthIndex(d), code]).sort((a, b) => a[0] - b[0]);
      for (let m = 0; m <= LAST; m++) { let cur = t[0][1]; for (const [mi, code] of t) if (mi <= m) cur = code; byMonth[m] = cur; }
    }
    const u = unitById[r.unit];
    return { id: r.id, unit: u, name: (c && c.name) || u.name, note: c && c.note, byMonth };
  });

  // ---------- draw land ----------
  const svg = $("map"), world = $("world"), fills = $("fills"), borders = $("borders");
  for (const r of REG) {
    const src = M.regions.find((x) => x.id === r.id);
    r.p = el("path", { d: src.d || r.unit.d }, fills);
    r.p.dataset.r = r.id;
  }
  for (const u of M.units) el("path", { d: u.d }, borders);

  // graticule: a 5-degree grid like a period atlas (Mercator: straight lines)
  (function drawGraticule() {
    const g = $("grat");
    let d = "";
    for (let lon = -45; lon <= 60; lon += 5) { const [x] = proj(lon, 0); d += `M${x.toFixed(1)} 0V${M.height}`; }
    for (let lat = 30; lat <= 75; lat += 5) { const [, y] = proj(0, lat); d += `M0 ${y.toFixed(1)}H${M.width}`; }
    el("path", { d }, g);
  })();

  function paintLand() {
    const m = state.month, prevM = Math.max(0, m - 1);
    for (const r of REG) {
      let v;
      if (state.color === "1939") v = `var(--g-${r.unit.group})`;
      else v = `var(--k-${r.byMonth[m]})`;
      r.p.style.fill = v; r.p.style.stroke = v;
      r.p.classList.toggle("chg", state.color === "ctl" && m > 0 && r.byMonth[m] !== r.byMonth[prevM]);
    }
    fills.classList.toggle("plain", state.color === "none");
  }
  const changesIn = (m) => (m === 0 ? [] : REG.filter((r) => r.byMonth[m] !== r.byMonth[m - 1]));

  // ---------- map labels: [text, lon, lat, kind, minZoom, maxZoom] ----------
  const LABELS = [
    ["United\nKingdom", -1.9, 52.6, "country big", 0], ["Ireland", -8.0, 53.2, "country", 0.8], ["Iceland", -18.6, 64.9, "country", 0],
    ["Greenland\n(Denmark)", -38.0, 70.5, "country", 0], ["Faroe Is.", -6.9, 62.3, "island", 2.4], ["Channel Is.", -2.4, 49.25, "island", 3.4],
    ["Norway", 9.0, 61.6, "country big", 0], ["Sweden", 15.4, 62.8, "country big", 0], ["Finland", 26.2, 63.2, "country big", 0],
    ["Denmark", 9.3, 56.1, "country", 0.9], ["Netherlands", 5.6, 52.5, "country", 1.4], ["Belgium", 4.6, 50.7, "country", 1.8], ["Lux.", 6.1, 49.75, "country", 3.4],
    ["France", 2.4, 46.9, "country big", 0], ["Corsica", 9.05, 42.1, "island", 2], ["Switzerland", 8.0, 46.75, "country", 1.8],
    ["Spain", -3.6, 39.8, "country big", 0], ["Portugal", -8.0, 39.7, "country", 1.0], ["Andorra", 1.55, 42.55, "country", 6],
    ["Germany", 10.2, 51.2, "country big", 0], ["East Prussia\n(Germany)", 20.9, 54.0, "country", 1.4], ["Danzig", 18.65, 54.2, "country", 3.6],
    ["Bohemia &\nMoravia", 15.3, 49.6, "country", 1.4], ["Slovakia", 19.3, 48.85, "country", 1.8], ["Hungary", 19.4, 47.1, "country", 1.0],
    ["Poland", 21.6, 52.0, "country big", 0], ["Lithuania", 23.8, 55.4, "country", 1.2], ["Latvia", 25.2, 56.85, "country", 1.2], ["Estonia", 25.6, 58.7, "country", 1.2],
    ["Romania", 25.0, 45.9, "country", 0], ["Bulgaria", 25.3, 42.75, "country", 1.0], ["Yugoslavia", 19.6, 44.0, "country", 0], ["Albania\n(Italy)", 20.05, 41.0, "country", 1.8],
    ["Greece", 21.9, 39.5, "country", 0], ["Crete", 24.9, 35.1, "island", 1.6], ["Italy", 13.6, 42.6, "country big", 0], ["Sicily", 14.2, 37.55, "island", 1.6], ["Sardinia", 9.05, 40.05, "island", 1.6],
    ["Malta", 14.45, 35.75, "island", 2.6], ["Turkey", 34.5, 39.2, "country big", 0], ["Cyprus (U.K.)", 33.3, 34.45, "country", 2],
    ["Soviet Union", 41.0, 56.5, "country big", 0], ["Ukraine", 32.5, 49.3, "region", 1.2], ["Byelorussia", 28.2, 53.3, "region", 1.4], ["Crimea", 34.3, 45.25, "region", 2],
    ["Karelia", 33.0, 63.5, "region", 1.6], ["Caucasus", 44.2, 42.8, "region", 1.4], ["Kola Peninsula", 36.0, 67.6, "region", 1.8], ["Lapland", 25.0, 67.6, "region", 1.8],
    ["Ardennes", 5.5, 50.1, "region", 3.2], ["Normandy", -0.6, 48.85, "region", 2.4], ["Brittany", -3.0, 48.15, "region", 2.6], ["Alsace", 7.45, 48.4, "region", 3.6],
    ["Ruhr", 7.3, 51.55, "region", 3.2], ["Silesia", 17.0, 50.85, "region", 2.6], ["Pomerania", 15.6, 53.75, "region", 2.6], ["Courland", 22.0, 56.95, "region", 3],
    ["Morocco\n(France)", -6.6, 32.2, "country", 0.8], ["Algeria (France)", 2.6, 30.5, "country", 0], ["Tunisia\n(France)", 9.45, 33.8, "country", 1.2],
    ["Libya (Italy)", 17.4, 29.0, "country", 0], ["Egypt", 29.6, 28.2, "country", 0.8], ["Syria\n(Fr. Mandate)", 38.7, 35.2, "country", 1.2],
    ["Palestine\n(Br. Mandate)", 34.9, 31.0, "country", 2.6], ["Transjordan", 36.9, 31.0, "country", 2], ["Iraq", 43.6, 33.0, "country", 0.9], ["Iran", 54.5, 33.0, "country big", 0.6],
    ["Saudi Arabia", 44.5, 28.2, "country", 1.2], ["Azores (Port.)", -27.0, 38.0, "island", 1.2], ["Madeira", -16.95, 32.95, "island", 2.4], ["Canary Is. (Sp.)", -15.6, 28.4, "island", 1.8],
    // seas
    ["ATLANTIC  OCEAN", -17.0, 47.0, "sea big", 0], ["ATLANTIC  OCEAN", -33.0, 57.0, "sea big", 1.6], ["NORTH  SEA", 3.0, 56.3, "sea big", 0.9], ["Norwegian Sea", 2.0, 67.0, "sea", 0], ["Barents Sea", 40.0, 72.5, "sea", 0],
    ["White Sea", 38.5, 65.8, "sea", 1.4], ["BALTIC  SEA", 19.0, 57.0, "sea big", 0.9], ["Gulf of Bothnia", 21.0, 63.0, "sea", 1.4], ["Gulf of Finland", 26.0, 59.85, "sea", 2],
    ["Lake Ladoga", 31.5, 61.0, "sea", 1.8], ["English Channel", -2.4, 50.1, "sea", 1.4], ["Bay of Biscay", -4.6, 45.4, "sea", 1.2], ["Irish Sea", -4.9, 53.8, "sea", 2.4],
    ["MEDITERRANEAN  SEA", 18.6, 34.1, "sea big", 0], ["Tyrrhenian Sea", 12.0, 39.7, "sea", 1.6], ["Adriatic Sea", 15.8, 42.9, "sea", 1.6], ["Aegean Sea", 25.0, 38.6, "sea", 1.4],
    ["BLACK  SEA", 34.0, 43.3, "sea big", 0], ["Sea of Azov", 36.8, 46.2, "sea", 2], ["Caspian Sea", 50.8, 41.6, "sea", 0], ["Denmark Strait", -27.5, 66.6, "sea", 1.4],
    ["Volga", 46.0, 50.6, "region", 2], ["Don", 41.2, 49.2, "region", 2.6], ["Dnieper", 31.6, 51.3, "region", 2.6], ["Vistula", 19.6, 53.0, "region", 3], ["Rhine", 6.6, 51.15, "region", 3.4],
    ["Elbe", 12.0, 52.6, "region", 3.4], ["Oder", 14.6, 52.8, "region", 3.4],
  ];
  // cities with 1939/wartime names: [name, lon, lat, minZoom]
  const CITIES = [
    ["London", -0.13, 51.5, 0], ["Liverpool", -2.98, 53.41, 1.6], ["Glasgow", -4.25, 55.86, 2], ["Coventry", -1.51, 52.41, 2.6], ["Plymouth", -4.14, 50.37, 3],
    ["Belfast", -5.93, 54.6, 2.4], ["Dublin", -6.26, 53.35, 1.6], ["Reykjavík", -21.9, 64.15, 1.2], ["Scapa Flow", -3.1, 58.9, 2.6],
    ["Oslo", 10.75, 59.91, 0.9], ["Bergen", 5.32, 60.39, 2], ["Trondheim", 10.4, 63.43, 2.2], ["Narvik", 17.43, 68.44, 1.2], ["Kiruna", 20.22, 67.86, 2.6],
    ["Stockholm", 18.07, 59.33, 1], ["Helsinki", 24.94, 60.17, 1], ["Viipuri", 28.75, 60.71, 2.2], ["Copenhagen", 12.57, 55.68, 1.4],
    ["Amsterdam", 4.9, 52.37, 1.4], ["Rotterdam", 4.48, 51.92, 2.6], ["Arnhem", 5.91, 51.98, 2.8], ["Brussels", 4.35, 50.85, 1.4], ["Antwerp", 4.4, 51.22, 2.4],
    ["Bastogne", 5.72, 50.0, 3.4], ["Paris", 2.35, 48.86, 0], ["Dunkirk", 2.37, 51.03, 2], ["Calais", 1.86, 50.95, 3.2], ["Caen", -0.37, 49.18, 2.6], ["Cherbourg", -1.62, 49.64, 2.6],
    ["Brest", -4.49, 48.39, 2.6], ["Lorient", -3.37, 47.75, 3.4], ["Bordeaux", -0.58, 44.84, 2.2], ["Vichy", 3.43, 46.13, 2], ["Lyon", 4.84, 45.76, 2.4],
    ["Marseille", 5.37, 43.3, 1.8], ["Toulon", 5.93, 43.12, 3.2], ["Strasbourg", 7.75, 48.58, 2.2], ["Metz", 6.18, 49.12, 3],
    ["Madrid", -3.7, 40.42, 1.2], ["Lisbon", -9.14, 38.72, 1.2], ["Gibraltar", -5.35, 36.14, 1.8],
    ["Berlin", 13.4, 52.52, 0], ["Hamburg", 10.0, 53.55, 1.2], ["Bremen", 8.8, 53.08, 2.6], ["Cologne", 6.96, 50.94, 1.6], ["Essen", 7.01, 51.45, 2.4],
    ["Frankfurt", 8.68, 50.11, 2.2], ["Munich", 11.58, 48.14, 1.4], ["Nuremberg", 11.08, 49.45, 2.2], ["Dresden", 13.74, 51.05, 1.8], ["Leipzig", 12.37, 51.34, 2.6],
    ["Schweinfurt", 10.23, 50.05, 3.6], ["Peenemünde", 13.77, 54.14, 3], ["Königsberg", 20.51, 54.71, 1.6], ["Breslau", 17.03, 51.11, 2.2], ["Vienna", 16.37, 48.21, 1.2],
    ["Prague", 14.44, 50.08, 1.2], ["Warsaw", 21.01, 52.23, 0.8], ["Kraków", 19.94, 50.06, 2], ["Auschwitz", 19.2, 50.03, 2.4], ["Lwów", 24.03, 49.84, 2.2],
    ["Wilno (Vilnius)", 25.28, 54.69, 2], ["Kaunas", 23.9, 54.9, 2.8], ["Riga", 24.11, 56.95, 1.4], ["Tallinn", 24.75, 59.44, 1.6],
    ["Budapest", 19.04, 47.5, 1.2], ["Bucharest", 26.1, 44.43, 1.2], ["Ploiești", 26.02, 44.94, 2.8], ["Sofia", 23.32, 42.7, 1.6], ["Belgrade", 20.46, 44.82, 1.4],
    ["Zagreb", 15.98, 45.81, 2.6], ["Athens", 23.73, 37.98, 1], ["Salonika", 22.94, 40.64, 2.2], ["Istanbul", 28.98, 41.01, 1.4], ["Ankara", 32.86, 39.93, 2],
    ["Rome", 12.5, 41.9, 0], ["Naples", 14.27, 40.85, 1.6], ["Milan", 9.19, 45.46, 1.6], ["Turin", 7.68, 45.07, 2.8], ["Bologna", 11.34, 44.49, 2.6], ["Florence", 11.25, 43.77, 2.6],
    ["Cassino", 13.81, 41.49, 3], ["Anzio", 12.62, 41.45, 3.4], ["Palermo", 13.36, 38.12, 2.2], ["Taranto", 17.24, 40.47, 2.6],
    ["Moscow", 37.62, 55.75, 0], ["Leningrad", 30.32, 59.94, 0.6], ["Murmansk", 33.08, 68.97, 1], ["Archangel", 40.54, 64.54, 1.2], ["Smolensk", 32.05, 54.78, 1.6],
    ["Minsk", 27.56, 53.9, 1.2], ["Kiev", 30.52, 50.45, 0.8], ["Kharkov", 36.23, 49.99, 1.2], ["Kursk", 36.19, 51.73, 1.6], ["Oryol", 36.07, 52.97, 2.6],
    ["Voronezh", 39.2, 51.67, 2], ["Stalingrad", 44.51, 48.71, 0.8], ["Rostov", 39.7, 47.23, 1.8], ["Odessa", 30.73, 46.48, 1.6], ["Sevastopol", 33.52, 44.6, 1.8],
    ["Rzhev", 34.33, 56.26, 3], ["Tula", 37.62, 54.19, 3], ["Novgorod", 31.27, 58.52, 3], ["Maykop", 40.1, 44.61, 2.8], ["Grozny", 45.69, 43.32, 2.6], ["Baku", 49.87, 40.41, 1.6],
    ["Tiflis", 44.79, 41.72, 2.6], ["Astrakhan", 48.03, 46.35, 2.4], ["Kuibyshev", 50.1, 53.2, 2.4], ["Tehran", 51.39, 35.69, 1.4], ["Baghdad", 44.37, 33.31, 1.8],
    ["Algiers", 3.06, 36.75, 1.2], ["Tunis", 10.18, 36.8, 1.4], ["Tripoli", 13.19, 32.89, 1.6], ["Tobruk", 23.96, 32.08, 1.8], ["El Alamein", 28.95, 30.84, 1.8],
    ["Cairo", 31.24, 30.04, 1.2], ["Casablanca", -7.62, 33.57, 1.4],
  ];
  const labelsG = $("labels"), labelEls = [];
  for (const [text, lon, lat, kind, minZ, maxZ] of LABELS) {
    const [x, y] = proj(lon, lat);
    const t = el("text", { class: "lbl " + kind, "text-anchor": "middle" }, labelsG);
    const lines = text.split("\n");
    lines.forEach((line, i) => el("tspan", { x: 0, dy: i === 0 ? `${-(lines.length - 1) * 0.55 + 0.35}em` : "1.1em", text: line }, t));
    const cw0 = /sea big/.test(kind) ? 11 : /big/.test(kind) ? 10 : /country/.test(kind) ? 8.2 : /sea/.test(kind) ? 8 : 6.4;
    const wpx = Math.max(...lines.map((l) => l.length)) * cw0, hpx = lines.length * 13;
    labelEls.push({ t, x, y, minZ, maxZ: maxZ || 99, box: [-wpx / 2, -hpx / 2 - 2, wpx / 2, hpx / 2], pri: /big/.test(kind) ? 0 : /country/.test(kind) ? 1 : 2 });
  }
  for (const [name, lon, lat, minZ] of CITIES) {
    const [x, y] = proj(lon, lat);
    const g = el("g", { class: "citylbl" }, labelsG);
    el("circle", { r: 2.2, class: "citydot" }, g);
    el("text", { class: "lbl city", x: 5, y: 3.5, text: name }, g);
    labelEls.push({ t: g, x, y, minZ, maxZ: 99, city: true, box: [-3, -7, 7 + name.length * 6.2, 7], pri: 3 });
  }
  labelEls.sort((a, b) => a.pri - b.pri);

  // ---------- lines & routes ----------
  const linesG = $("lines");
  const FEATS = [];
  for (const L of window.EU_LINES) FEATS.push(Object.assign({ kind: "line" }, L));
  for (const R of window.EU_ROUTES) FEATS.push(Object.assign({ kind: "route" }, R));
  for (const f of FEATS) {
    f.m0 = monthIndex(f.from); f.m1 = monthIndex(f.to);
    f.parts = [f.pts, f.pts2].filter(Boolean).map((pts) => pts.map(([lon, lat]) => proj(lon, lat)));
  }
  const featVisible = (f) => (f.kind === "line" ? state.lines : state.routes) && state.month >= f.m0 && state.month <= f.m1;

  // ---------- event markers ----------
  const eventsG = $("events"), pathsG = $("paths"), evLabelsG = $("evlabels");
  for (const e of EV) {
    const g = el("g", { class: "ev", tabindex: "0", role: "button", "aria-label": `${e.name}, ${e.dates} (${typeById[e.type].name})` }, eventsG);
    el("circle", { class: "hit", r: 14 }, g);
    const ring = el("circle", { class: "ring", r: 9.5 }, g);
    ring.style.stroke = `var(--c-${e.campaign})`;
    const [tag, attrs] = SHAPES[e.type](1);
    const mk = el(tag, Object.assign({ class: "mk" }, attrs), g);
    mk.style.fill = `var(--c-${e.campaign})`;
    e.g = g;
    g.addEventListener("click", () => { if (!drag.moved) select(e.id); });
    g.addEventListener("keydown", (k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); select(e.id); } });
    g.addEventListener("pointerenter", (pe) => { if (pe.pointerType === "mouse") { hoverEv = e; showTip(e); } });
    g.addEventListener("pointerleave", () => { hoverEv = null; hideTip(); });
    g.addEventListener("focus", () => { hoverEv = e; showTip(e); });
    g.addEventListener("blur", () => { hoverEv = null; hideTip(); });
  }

  // ---------- view transform ----------
  const wrap = $("mapwrap");
  let cw = 0, ch = 0;
  const HOME = [[-11, 62.5], [42, 36]]; // Europe
  function homeFit() {
    const [ax, ay] = proj(...HOME[0]), [bx, by] = proj(...HOME[1]);
    return { s: Math.min(cw / (bx - ax), ch / (by - ay)), cx: (ax + bx) / 2, cy: (ay + by) / 2 };
  }
  function measure() {
    const r = wrap.getBoundingClientRect(); const first = cw === 0;
    const oldCx = (cw / 2 - state.tx) / state.s, oldCy = (ch / 2 - state.ty) / state.s;
    cw = r.width; ch = r.height;
    if (!cw || !ch) return;
    const sCover = Math.max(cw / M.width, ch / M.height);
    state.sMin = sCover; state.sInit = Math.max(homeFit().s, sCover);
    if (first) { resetView(); return; }
    state.tx = cw / 2 - oldCx * state.s; state.ty = ch / 2 - oldCy * state.s; clampView(); schedule();
  }
  function resetView() {
    const f = homeFit();
    state.s = state.sInit;
    state.tx = cw / 2 - f.cx * state.s; state.ty = ch / 2 - f.cy * state.s;
    clampView(); schedule();
  }
  function clampView() {
    // while the info panel covers part of the map, allow the map to slide further so a dot near the edge can still be seen
    const ip = document.getElementById("info"), open = ip && !ip.hidden, wide = window.innerWidth > 760;
    const padR = open && wide ? ip.offsetWidth + 24 : 0, padB = open && !wide ? ip.offsetHeight : 0;
    const s = state.s, w = M.width * s, hh = M.height * s;
    state.tx = w + padR <= cw ? (cw - w) / 2 : Math.min(0, Math.max(cw - w - padR, state.tx));
    state.ty = hh + padB <= ch ? (ch - hh) / 2 : Math.min(0, Math.max(ch - hh - padB, state.ty));
  }
  function zoomAt(px, py, f) {
    const ns = Math.max(state.sMin, Math.min(state.sInit * 16, state.s * f));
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
    if (!p) {
      if (e.pointerType !== "mouse" || hoverEv) return;
      const t = e.target;
      if (t && t.dataset && t.dataset.r) landTip(e, t.dataset.r);
      else if (t && t.dataset && t.dataset.f) featTip(e, t.dataset.f);
      else hideTip();
      return;
    }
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
  // tap on land (touch) shows who held it
  fills.addEventListener("click", (e) => {
    if (drag.moved || !e.target.dataset.r) return;
    landTip(e, e.target.dataset.r);
    clearTimeout(tipTimer); tipTimer = setTimeout(hideTip, 3500);
  });
  let tipTimer = 0;
  $("zin").onclick = () => zoomAt(cw / 2, ch / 2, 1.6);
  $("zout").onclick = () => zoomAt(cw / 2, ch / 2, 1 / 1.6);
  $("zreset").onclick = resetView;

  // ---------- tooltip ----------
  const tip = $("tip");
  function placeTip(x, y) {
    tip.style.left = Math.max(70, Math.min(cw - 70, x)) + "px"; tip.style.top = Math.max(60, y) + "px";
  }
  function showTip(e) {
    tip.replaceChildren(h("b", { text: e.name }), h("span", { text: `${e.dates} · ${typeById[e.type].name}` }));
    tip.hidden = false; placeTip(e.dx, e.dy);
  }
  function landTip(pe, rid) {
    const r = REG.find((q) => q.id === rid); if (!r) return;
    const b = wrap.getBoundingClientRect();
    const kids = [h("b", { text: r.name })];
    if (r.name !== r.unit.name) kids.push(h("span", { text: `Part of ${r.unit.name} in 1939` }));
    if (state.color === "1939" || state.color === "none") kids.push(h("span", { text: `In 1939: ${r.unit.name}` }));
    else {
      const c = codeById[r.byMonth[state.month]];
      const sp = h("span", {}); const sw = h("i", {}, sp); sw.style.background = `var(--k-${c.id})`;
      sp.appendChild(document.createTextNode(`${monthName(state.month)}: ${c.name}`)); kids.push(sp);
    }
    if (r.note) kids.push(h("span", { text: r.note, style: "margin-top:3px;white-space:normal" }));
    tip.replaceChildren(...kids);
    tip.hidden = false; placeTip(pe.clientX - b.left, pe.clientY - b.top - 4);
  }
  function featTip(pe, fid) {
    const f = FEATS.find((q) => q.id === fid); if (!f) return;
    const b = wrap.getBoundingClientRect();
    tip.replaceChildren(h("b", { text: f.name }), h("span", { text: (f.kind === "line" ? "Defensive line" : "Supply route") + " · click for details" }));
    tip.hidden = false; placeTip(pe.clientX - b.left, pe.clientY - b.top - 4);
  }
  function hideTip() { tip.hidden = true; }
  let hoverEv = null;

  // ---------- which events are visible ----------
  function isVisible(e) {
    if (state.path && state.path.set.has(e.id)) return true;
    if (state.hidden.has(e.campaign) || state.hiddenTypes.has(e.type)) return false;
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
    for (const n of nodes) for (const p of n.prev) if (set.has(p)) edges.push({ from: evById[p], to: n, kind: sideOf(n) });
    edges.sort((a, b) => a.to.start.localeCompare(b.to.start));
    return { id, set, nodes, edges, born: performance.now() };
  }

  // ---------- render ----------
  let raf = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function schedule() { if (!raf) raf = requestAnimationFrame(render); }
  function render() {
    raf = 0;
    const s = state.s, z = s / state.sInit;
    world.setAttribute("transform", `translate(${state.tx} ${state.ty}) scale(${s})`);
    // labels: shown by zoom level; on small screens, skip any that would overlap a more important one
    const zl = Math.min(z, s / 0.8), placed = [], cities = !labelsG.classList.contains("nocity");
    for (const L of labelEls) {
      const X = sx(L.x), Y = sy(L.y);
      let show = zl >= L.minZ && zl < L.maxZ && X > -150 && X < cw + 150 && Y > -40 && Y < ch + 40 && (cities || !L.city);
      if (show) {
        const b = [X + L.box[0], Y + L.box[1], X + L.box[2], Y + L.box[3]];
        if (placed.some((q) => !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]))) show = false;
        else placed.push(b);
      }
      L.t.style.display = show ? "" : "none";
      if (show) L.t.setAttribute("transform", `translate(${X.toFixed(1)} ${Y.toFixed(1)})`);
    }

    // defensive lines & supply routes (screen space)
    linesG.replaceChildren();
    for (const f of FEATS) {
      if (!featVisible(f)) continue;
      const cls = f.kind === "line" ? `ln ${f.side}` : `ln route ${f.side}`;
      let longest = null;
      for (const part of f.parts) {
        const pts = part.map(([x, y]) => [sx(x), sy(y)]);
        const d = "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
        el("path", { class: cls + (state.feature === f.id ? " sel" : ""), d }, linesG);
        if (f.kind === "line") el("path", { class: `ln ${f.side} teeth`, d, transform: "translate(0 4)" }, linesG);
        const hit = el("path", { class: "ln hit", d }, linesG); hit.dataset.f = f.id;
        hit.addEventListener("click", () => { if (!drag.moved) selectFeature(f.id); });
        if (!longest) longest = pts;
      }
      if (longest && zl >= (f.kind === "line" ? 1.6 : 1.1)) {
        const mid = longest[Math.floor((longest.length - 1) / 2)];
        el("text", { class: `lnlbl ${f.kind === "route" ? (f.side === "ax" ? "ax" : "route") : f.side}`, x: mid[0] + 6, y: mid[1] - 6, text: f.name }, linesG);
      }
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
        const r = 9 + 3.4 * n, a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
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
    pathsG.replaceChildren();
    for (const [x1, y1, x2, y2] of leaders) { el("line", { class: "leader", x1, y1, x2, y2 }, pathsG); el("circle", { cx: x1, cy: y1, r: 2, fill: "var(--muted)" }, pathsG); }

    // path lines
    if (P) {
      const age = performance.now() - P.born;
      P.edges.forEach((ed, i) => {
        if (ed.from.dx === undefined || ed.to.dx === undefined) return;
        const a = [ed.from.dx, ed.from.dy], b = [ed.to.dx, ed.to.dy];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 4) return;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        const bend = Math.min(40, L * 0.12);
        const c = [(a[0] + b[0]) / 2 - uy * bend, (a[1] + b[1]) / 2 + ux * bend];
        const cl = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, trim = Math.min(12, L / 3);
        const e2 = [b[0] - (b[0] - c[0]) / cl * trim, b[1] - (b[1] - c[1]) / cl * trim];
        const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${e2[0].toFixed(1)} ${e2[1].toFixed(1)}`;
        el("path", { class: "pathline halo", d }, pathsG);
        const line = el("path", { class: "pathline " + ed.kind, d, "marker-end": `url(#arr-${ed.kind})` }, pathsG);
        const t = Math.max(0, Math.min(1, (age - i * 260) / 420));
        if (t < 1 && !reduceMotion) {
          if (ed.kind === "al") { line.setAttribute("pathLength", "1"); line.style.strokeDasharray = "1 1"; line.style.strokeDashoffset = String(1 - t); }
          line.style.opacity = t === 0 ? 0 : 1;
          if (t === 0) line.removeAttribute("marker-end");
        }
      });
      if (!reduceMotion && age < P.edges.length * 260 + 450) schedule();
    }

    // event name labels (selected > path > new this month), skipping collisions
    evLabelsG.replaceChildren();
    const boxes = [], want = [];
    if (state.selected && visSet.has(state.selected)) want.push(evById[state.selected]);
    if (P) [...P.nodes].reverse().forEach((n) => { if (n.id !== state.selected) want.push(n); });
    vis.forEach((e) => { if (e.m0 === cur && !want.includes(e)) want.push(e); });
    for (const e of want) {
      if (e.dx === undefined) continue;
      const w = e.name.length * 6.6 + 4, right = e.dx + 12 + w < cw - 56;
      const x0 = right ? e.dx + 12 : e.dx - 12 - w, y0 = e.dy - 9;
      const box = [x0, y0, x0 + w, y0 + 16];
      if (boxes.some((b) => !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]))) continue;
      boxes.push(box);
      el("text", { class: "evlbl", x: right ? e.dx + 12 : e.dx - 12, y: e.dy + 4, "text-anchor": right ? "start" : "end", text: e.name }, evLabelsG);
    }
    if (!tip.hidden && hoverEv && hoverEv.dx !== undefined) placeTip(hoverEv.dx, hoverEv.dy);
    renderScale();
  }

  // scale bar for the latitude at the centre of the view
  function renderScale() {
    const lat = latAt((ch / 2 - state.ty) / state.s);
    const kmPerPx = (6371 * Math.cos(rad(lat))) / (K * state.s);
    const target = kmPerPx * 110;
    const steps = [10, 20, 50, 100, 200, 250, 500, 1000, 2000];
    const km = steps.reduce((best, v) => (Math.abs(v - target) < Math.abs(best - target) ? v : best), steps[0]);
    $("scalebar").style.width = (km / kmPerPx).toFixed(0) + "px";
    $("scaletext").textContent = `${km} km (${Math.round(km * 0.621)} mi)`;
  }

  // ---------- selection / info panel ----------
  const info = $("info");
  function fact(dl, label, value) { if (!value) return; h("dt", { text: label }, dl); h("dd", { text: value }, dl); }
  function select(id, opts = {}) {
    const e = evById[id]; if (!e) return;
    if (opts.zoom && state.s < state.sInit * opts.zoom) zoomAt(sx(e.x), sy(e.y), state.sInit * opts.zoom / state.s);
    if (!opts.tour) endTour();
    state.selected = id; state.feature = null; state.path = buildPath(id);
    if (opts.jump && e.m0 > state.month) setMonth(e.m0);
    closePanels(["key", "list", "about", "learn"]);
    $("hint").hidden = true;
    const chip = $("info-chip");
    chip.replaceChildren();
    shapeIcon(e.type, 15, `var(--c-${e.campaign})`, chip);
    chip.append(document.createTextNode(campById[e.campaign].name));
    chip.appendChild(h("span", { class: "tag", text: typeById[e.type].name }));
    chip.appendChild(h("span", { class: "tag " + (e.side === "su" ? "su" : e.side === "ne" ? "" : sideOf(e)), text: e.side === "al" ? "Allied action" : e.side === "su" ? "Soviet action" : e.side === "ne" ? "Other action" : "Axis action" }));
    $("info-title").textContent = e.name;
    $("info-when").textContent = e.dates;
    $("info-desc").textContent = e.desc;
    const dl = $("info-facts"); dl.replaceChildren();
    fact(dl, "Result", e.result); fact(dl, "Leaders", e.who); fact(dl, "Losses", e.losses);
    const why = $("info-why"); why.replaceChildren();
    if (e.why) { h("b", { text: "Why it matters" }, why); why.appendChild(document.createTextNode(e.why)); }
    why.hidden = !e.why;
    const pb = $("info-path"); pb.replaceChildren();
    const nodes = state.path.nodes;
    if (nodes.length > 1) {
      h("h3", { text: sideOf(e) === "ax" ? "How Axis forces got here" : "How Allied forces got here" }, pb);
      const ol = h("ol", {}, pb);
      nodes.forEach((n) => {
        const li = h("li", { class: n.id === id ? "cur" : "" }, ol);
        if (n.id === id) li.textContent = `${n.name} (${monthShort(n.m0)})`;
        else { const b = h("button", { type: "button", class: "linkish", text: `${n.name} (${monthShort(n.m0)})` }, li); b.onclick = () => select(n.id); }
      });
    }
    const later = EV.filter((x) => x.prev.includes(id));
    if (later.length) {
      h("h3", { text: "What happened next", style: nodes.length > 1 ? "margin-top:8px" : "" }, pb);
      const ul = h("ul", { style: "margin:0;padding-left:20px" }, pb);
      later.forEach((n) => { const b = h("button", { type: "button", class: "linkish", text: `${n.name} (${monthShort(n.m0)})` }, h("li", {}, ul)); b.onclick = () => select(n.id, { jump: true }); });
    }
    pb.hidden = !pb.childElementCount;
    $("info-nav").hidden = false;
    $("info-tour").hidden = state.tour < 0;
    if (state.tour >= 0) $("info-tour").textContent = `Guided tour: stop ${state.tour + 1} of ${TOUR.length}`;
    updateNav();
    info.hidden = false; wrap.classList.add("info-open");
    keepVisible(e.x, e.y);
    setHash("e=" + id);
    schedule();
  }
  function selectFeature(fid) {
    const f = FEATS.find((q) => q.id === fid); if (!f) return;
    state.selected = null; state.path = null; state.feature = fid;
    closePanels(["key", "list", "about", "learn"]);
    const chip = $("info-chip"); chip.replaceChildren();
    chip.appendChild(h("span", { class: "tag " + f.side, text: f.kind === "line" ? (f.side === "al" ? "Allied defensive line" : "Axis defensive line") : (f.side === "al" ? "Allied supply route" : "Axis supply route") }));
    $("info-title").textContent = f.name;
    $("info-when").textContent = `In use on this map: ${monthName(f.m0)} – ${monthName(f.m1)}`;
    $("info-desc").textContent = f.desc;
    $("info-facts").replaceChildren(); $("info-why").hidden = true; $("info-path").hidden = true; $("info-nav").hidden = true;
    info.hidden = false; wrap.classList.add("info-open");
    schedule();
  }
  function keepVisible(x, y) {
    // slide the map so the dot is not hidden behind the info panel or the phase card
    const W = wrap.getBoundingClientRect(), I = info.getBoundingClientRect(), Ph = $("phase").getBoundingClientRect();
    const wide = window.innerWidth > 760;
    const free = { l: 10, r: wide ? I.left - W.left - 10 : cw - 60, t: wide ? Ph.bottom - W.top + 10 : 10, b: wide ? ch - 10 : I.top - W.top - 10 };
    if (free.r - free.l < 80 || free.b - free.t < 60) return;
    const X = sx(x), Y = sy(y), mx = (free.r - free.l) * 0.12, my = (free.b - free.t) * 0.12;
    if (X < free.l + mx || X > free.r - mx || Y < free.t + my || Y > free.b - my) {
      state.tx += (free.l + free.r) / 2 - X; state.ty += (free.t + free.b) / 2 - Y; clampView();
    }
  }
  function deselect() { endTour(); state.selected = null; state.path = null; state.feature = null; info.hidden = true; wrap.classList.remove("info-open"); setHash(""); clampView(); schedule(); }
  function updateNav() {
    if (state.tour >= 0) {
      const t = state.tour, last = t >= TOUR.length - 1;
      $("info-prev").disabled = t <= 0; $("info-prev").textContent = "◀ Previous stop";
      $("info-next").disabled = false; $("info-next").textContent = last ? "Finish tour ✓" : "Next stop ▶";
      $("info-prev").onclick = () => { if (t > 0) goTour(t - 1); };
      $("info-next").onclick = () => { if (last) deselect(); else goTour(t + 1); };
      return;
    }
    $("info-prev").textContent = "◀ Earlier event"; $("info-next").textContent = "Later event ▶";
    const vis = visibleEvents().filter((e) => !state.hidden.has(e.campaign) && !state.hiddenTypes.has(e.type)), i = vis.findIndex((e) => e.id === state.selected);
    $("info-prev").disabled = i <= 0; $("info-next").disabled = i < 0 || i >= vis.length - 1;
    $("info-prev").onclick = () => { if (i > 0) select(vis[i - 1].id); };
    $("info-next").onclick = () => { if (i >= 0 && i < vis.length - 1) select(vis[i + 1].id); };
  }
  $("info-close").onclick = deselect;

  // ---------- guided tour ----------
  const TOUR = window.EU_TOUR.filter((id) => evById[id]);
  function endTour() {
    if (state.tour < 0) return;
    state.tour = -1; $("btn-tour").setAttribute("aria-pressed", "false"); $("info-tour").hidden = true;
  }
  function goTour(i) {
    const e = evById[TOUR[i]];
    stop();
    if (state.hidden.has(e.campaign) || state.hiddenTypes.has(e.type)) { state.hidden.clear(); state.hiddenTypes.clear(); CAMPS.forEach((c) => { c.cb.checked = true; }); $("types").querySelectorAll("input").forEach((cb) => { cb.checked = true; }); buildMarks(); }
    if (state.mode !== "all") { state.mode = "all"; $("mode-all").setAttribute("aria-pressed", "true"); $("mode-month").setAttribute("aria-pressed", "false"); }
    state.selected = null; state.path = null; state.tour = -1;
    setMonth(e.m0);
    state.tour = i; $("btn-tour").setAttribute("aria-pressed", "true");
    select(e.id, { tour: true });
    $("info-next").focus();
  }
  $("btn-tour").onclick = () => { if (state.tour >= 0) deselect(); else { closePanels(Object.keys(PANELS)); goTour(0); } };

  // ---------- side panels ----------
  const PANELS = { key: $("btn-key"), list: $("btn-list"), learn: $("btn-learn"), about: $("btn-about") };
  function closePanels(ids) { ids.forEach((id) => { $(id).hidden = true; PANELS[id].setAttribute("aria-expanded", "false"); }); }
  function openPanel(id) {
    closePanels(Object.keys(PANELS));
    if (id !== "about" && window.innerWidth <= 760) { info.hidden = true; wrap.classList.remove("info-open"); }
    $(id).hidden = false; PANELS[id].setAttribute("aria-expanded", "true"); $("hint").hidden = true;
    if (id === "list") buildList();
    if (id === "learn") buildLearn();
  }
  function togglePanel(id) {
    if (!$(id).hidden) { closePanels([id]); return; }
    openPanel(id);
    const first = $(id).querySelector("input, [aria-selected='true'], button:not(.close)") || $(id).querySelector("button"); if (first) first.focus();
  }
  Object.keys(PANELS).forEach((id) => { PANELS[id].onclick = () => togglePanel(id); });
  document.querySelectorAll("[data-close]").forEach((b) => { b.onclick = () => closePanels([b.dataset.close]); });
  document.addEventListener("keydown", (k) => {
    if (k.key === "Escape") {
      const open = Object.keys(PANELS).find((id) => !$(id).hidden);
      if (open) closePanels([open]); else if (!info.hidden) deselect();
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if ((k.key === "ArrowLeft" || k.key === "ArrowRight") && !/INPUT|TEXTAREA|SELECT/.test(tag) && !k.altKey && !k.ctrlKey && !k.metaKey) {
      k.preventDefault(); stop(); setMonth(state.month + (k.key === "ArrowRight" ? 1 : -1));
    }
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
  for (const t of TYPES) {
    const lab = h("label", { class: "camp" }, $("types"));
    const cb = h("input", { type: "checkbox" }, lab); cb.checked = true;
    shapeIcon(t.id, 16, "var(--muted)", lab);
    lab.appendChild(document.createTextNode(t.name));
    cb.onchange = () => { if (cb.checked) state.hiddenTypes.delete(t.id); else state.hiddenTypes.add(t.id); afterFilter(); };
  }
  $("lay-lines").onchange = (e) => { state.lines = e.target.checked; if (!state.lines && state.feature && FEATS.find((f) => f.id === state.feature).kind === "line") deselect(); schedule(); };
  $("lay-routes").onchange = (e) => { state.routes = e.target.checked; if (!state.routes && state.feature && FEATS.find((f) => f.id === state.feature).kind === "route") deselect(); schedule(); };
  $("lay-cities").onchange = (e) => { labelsG.classList.toggle("nocity", !e.target.checked); schedule(); };

  // map colours: legend + key
  const POWERS = [["uk", "British Empire"], ["fr", "France"], ["it", "Italy"], ["de", "Germany"], ["es", "Spain"], ["pt", "Portugal"],
    ["be", "Belgium"], ["dk", "Denmark"], ["su", "Soviet Union"], ["ot", "Independent countries"]];
  function buildLegend() {
    const rows = $("legend-rows"); rows.replaceChildren();
    const box = $("powers"); box.replaceChildren();
    if (state.color === "none") { $("legend-title").textContent = "Map colors off"; return; }
    const list = state.color === "1939" ? POWERS.map(([g, n]) => [`--g-${g}`, n, n]) : CODES.map((c) => [`--k-${c.id}`, c.short, c.name]);
    $("legend-title").textContent = state.color === "1939" ? "Who ruled the land in 1939" : `Who held the land, ${monthShort(state.month)}`;
    for (const [v, short, long] of list) {
      for (const parent of [rows, box]) {
        const row = h("div", { class: parent === rows ? "row" : "keyrow" }, parent);
        h("span", { class: "sw", style: `background:var(${v})` }, row);
        row.appendChild(document.createTextNode(parent === rows ? short : long));
      }
    }
  }
  function setColor(mode) {
    state.color = mode;
    $("color-ctl").setAttribute("aria-pressed", String(mode === "ctl")); $("color-1939").setAttribute("aria-pressed", String(mode === "1939"));
    $("cm-ctl").checked = mode === "ctl"; $("cm-1939").checked = mode === "1939"; $("cm-none").checked = mode === "none";
    paintLand(); buildLegend();
  }
  $("color-ctl").onclick = () => setColor("ctl");
  $("color-1939").onclick = () => setColor("1939");
  $("cm-ctl").onchange = () => setColor("ctl"); $("cm-1939").onchange = () => setColor("1939"); $("cm-none").onchange = () => setColor("none");
  function legendOpen(open) {
    $("legend").classList.toggle("open", open);
    $("legend-toggle").setAttribute("aria-expanded", String(open)); $("legend-toggle").textContent = open ? "Hide" : "Show";
  }
  $("legend-toggle").onclick = () => legendOpen(!$("legend").classList.contains("open"));
  legendOpen(window.innerWidth > 760 && window.innerHeight > 560);

  // events list (with search)
  const search = $("search");
  search.addEventListener("input", buildList);
  $("search-all").onchange = buildList;
  function buildList() {
    const ol = $("list-items"); ol.replaceChildren();
    const q = search.value.trim().toLowerCase(), all = $("search-all").checked && q;
    let items = all ? EV.filter((e) => !state.hidden.has(e.campaign) && !state.hiddenTypes.has(e.type)) : visibleEvents();
    if (q) items = items.filter((e) => [e.name, e.desc, e.dates, e.who || "", campById[e.campaign].name, typeById[e.type].name].join(" ").toLowerCase().includes(q));
    $("list-title").textContent = all ? `Search results (whole war)` : state.mode === "month" ? `Events in ${monthName(state.month)}` : `Events through ${monthName(state.month)}`;
    // territory changes this month
    const chg = $("changes"); chg.replaceChildren();
    const chgs = changesIn(state.month);
    if (!q && chgs.length) {
      h("h3", { text: `Territory that changed hands in ${monthName(state.month)}` }, chg);
      const ul = h("ul", { class: "chg-list" }, chg);
      chgs.forEach((r) => {
        const li = h("li", {}, ul);
        h("span", { class: "sw", style: `display:inline-block;vertical-align:-1px;margin-right:6px;background:var(--k-${r.byMonth[state.month]})` }, li);
        li.appendChild(document.createTextNode(`${r.name}: now ${codeById[r.byMonth[state.month]].name}`));
      });
      h("h3", { text: "Events" }, chg);
    }
    let lastM = -1;
    for (const e of items) {
      if (e.m0 !== lastM) { h("li", { class: "monthhead", text: monthName(e.m0) }, ol); lastM = e.m0; }
      const li = h("li", {}, ol), b = h("button", { type: "button" }, li);
      shapeIcon(e.type, 13, `var(--c-${e.campaign})`, b);
      h("span", { text: e.name }, b); h("span", { class: "d", text: `${e.dates} · ${typeById[e.type].name}` }, b);
      b.onclick = () => { if (window.innerWidth <= 760) closePanels(["list"]); select(e.id, { jump: true }); };
    }
    if (!items.length) h("li", { class: "d", text: q ? "No events match that search." : "No events to show. Try another month or turn campaigns back on in the Key." }, ol);
  }

  // ---------- Learn panel ----------
  const TABS = ["phases", "people", "gloss", "numbers", "quiz"];
  let learnTab = "phases";
  TABS.forEach((t) => { $("tab-" + t).onclick = () => { learnTab = t; buildLearn(); }; });
  $("learn").querySelector(".tabs").addEventListener("keydown", (k) => {
    if (k.key !== "ArrowRight" && k.key !== "ArrowLeft") return;
    k.stopPropagation(); k.preventDefault();
    const i = TABS.indexOf(learnTab), n = TABS[(i + (k.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
    learnTab = n; buildLearn(); $("tab-" + n).focus();
  });
  const PHASES = window.EU_PHASES.map((p) => Object.assign({ m0: monthIndex(p.from) }, p));
  PHASES.forEach((p, i) => { p.m1 = i < PHASES.length - 1 ? PHASES[i + 1].m0 - 1 : LAST; });
  const phaseAt = (m) => PHASES.filter((p) => p.m0 <= m).pop();
  function buildLearn() {
    TABS.forEach((t) => { $("tab-" + t).setAttribute("aria-selected", String(t === learnTab)); $("tab-" + t).tabIndex = t === learnTab ? 0 : -1; $("pane-" + t).hidden = t !== learnTab; });
    const pane = $("pane-" + learnTab); pane.replaceChildren();
    if (learnTab === "phases") {
      h("p", { style: "margin:0 0 8px;font-size:14px;color:var(--muted)", text: `The war in Europe in ${PHASES.length} stages. Click a stage to jump the map to it.` }, pane);
      const cur = phaseAt(state.month);
      for (const p of PHASES) {
        const d = h("div", { class: "phaseitem" + (p === cur ? " cur" : "") }, pane);
        h("div", { class: "d", text: `${monthName(p.m0)} – ${monthName(p.m1)}` }, d);
        h("h4", { text: p.title }, d); h("p", { text: p.text }, d);
        const b = h("button", { type: "button", class: "linkish", text: p === cur ? "You are here" : "Go to " + monthName(p.m0) }, d);
        b.disabled = p === cur;
        b.onclick = () => { stop(); setMonth(p.m0); buildLearn(); };
      }
    } else if (learnTab === "people") {
      const fr = h("div", { class: "filterrow", role: "group", "aria-label": "Show people" }, pane);
      const list = h("div", {}, pane);
      let side = "all";
      const draw = () => {
        list.replaceChildren();
        for (const p of window.EU_PEOPLE.filter((x) => side === "all" || x.side === side)) {
          const d = h("div", { class: "person" }, list);
          h("h4", { text: p.name }, d);
          h("div", { class: "role", text: `${p.role} · ${p.side === "al" ? "Allies" : p.side === "ax" ? "Axis" : "Civilians, resisters & others"}` }, d);
          h("p", { text: p.text }, d);
          if (p.event && evById[p.event]) { const b = h("button", { type: "button", class: "linkish", style: "font-size:13px;margin-top:4px", text: "See on map: " + evById[p.event].name }, d); b.onclick = () => showOnMap(p.event); }
        }
      };
      [["all", "Everyone"], ["al", "Allies"], ["ax", "Axis"], ["ot", "Others"]].forEach(([v, n]) => {
        const b = h("button", { type: "button", "aria-pressed": String(v === side), text: n }, fr);
        b.onclick = () => { side = v; fr.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); };
      });
      draw();
    } else if (learnTab === "gloss") {
      const dl = h("dl", { class: "gloss", style: "margin:0" }, pane);
      for (const [term, def] of window.EU_GLOSSARY) { h("dt", { text: term }, dl); h("dd", { text: def }, dl); }
    } else if (learnTab === "numbers") {
      drawNumbers(pane);
    } else {
      drawQuiz(pane);
    }
  }
  function showOnMap(id) {
    if (window.innerWidth <= 760) closePanels(["learn"]);
    const e = evById[id];
    if (state.hidden.has(e.campaign) || state.hiddenTypes.has(e.type)) { state.hidden.delete(e.campaign); state.hiddenTypes.delete(e.type); CAMPS.forEach((c) => { c.cb.checked = !state.hidden.has(c.id); }); $("types").querySelectorAll("input").forEach((cb, i) => { cb.checked = !state.hiddenTypes.has(TYPES[i].id); }); buildMarks(); }
    stop(); if (state.month < e.m0 || (state.mode === "month" && state.month > e.m1)) setMonth(e.m0);
    select(id, { zoom: 1.3 });
  }

  // "by the numbers": simple single-series bar lists (values are also written out, so nothing is color-only)
  function drawNumbers(pane) {
    const N = window.EU_NUMBERS;
    for (const key of ["deaths", "aircraft"]) {
      const c = N[key], box = h("div", { class: "bars" }, pane), max = Math.max(...c.rows.map((r) => r[1]));
      h("h4", { text: c.title }, box);
      for (const [name, v] of c.rows) {
        const val = v >= 1e6 ? `about ${(v / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 })} million` : `about ${v.toLocaleString("en-US")}`;
        const row = h("div", { class: "barrow", title: `${name}: ${val}` }, box);
        h("span", { text: name }, row);
        const tr = h("span", { class: "track2" }, row);
        h("span", { class: "bar", style: `width:calc((100% - 92px) * ${(v / max).toFixed(4)})` }, tr);
        h("span", { class: "v", text: val.replace("about ", "") }, tr);
      }
      h("p", { class: "barnote", text: c.note }, box);
    }
    h("h4", { text: "Did you know?", style: "margin:8px 0 2px;font-size:14px" }, pane);
    const ul = h("ul", { class: "factlist" }, pane);
    N.facts.forEach((f) => h("li", { text: f }, ul));
  }

  // quiz (nothing is saved)
  const quiz = { order: null, i: 0, score: 0, answered: false };
  function newQuiz() {
    const idx = window.EU_QUIZ.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    quiz.order = idx.slice(0, 10); quiz.i = 0; quiz.score = 0; quiz.answered = false;
  }
  function drawQuiz(pane) {
    if (!quiz.order) newQuiz();
    if (quiz.i >= quiz.order.length) {
      h("h3", { style: "margin:4px 0", text: `You got ${quiz.score} out of ${quiz.order.length}.` }, pane);
      h("p", { style: "font-size:14px", text: quiz.score >= 8 ? "Excellent work! You know the war in Europe well." : quiz.score >= 5 ? "Good job. Explore the map to fill in the gaps, then try again." : "Keep exploring the map and the Big picture, then try again." }, pane);
      const b = h("button", { type: "button", class: "primary", text: "Try a new quiz" }, h("div", { class: "qnav" }, pane));
      b.onclick = () => { newQuiz(); buildLearn(); };
      return;
    }
    const Q = window.EU_QUIZ[quiz.order[quiz.i]];
    h("div", { class: "prog", text: `Question ${quiz.i + 1} of ${quiz.order.length} · Score ${quiz.score}` }, pane);
    h("div", { class: "q", text: Q.q }, pane);
    const opts = h("div", { class: "opts" }, pane);
    const fb = h("div", { class: "fb", "aria-live": "polite" }, pane);
    const nav = h("div", { class: "qnav" }, pane);
    const show = h("button", { type: "button", text: "Show on map" }, nav); show.hidden = true;
    const next = h("button", { type: "button", class: "primary", text: quiz.i === quiz.order.length - 1 ? "See score" : "Next question" }, nav); next.hidden = true;
    Q.a.forEach((txt, i) => {
      const b = h("button", { type: "button", text: txt }, opts);
      b.onclick = () => {
        if (quiz.answered) return;
        quiz.answered = true;
        const right = i === Q.answer;
        if (right) quiz.score++;
        opts.querySelectorAll("button").forEach((x, j) => { x.disabled = true; if (j === Q.answer) x.classList.add("right"); else if (j === i) x.classList.add("wrong"); });
        fb.textContent = (right ? "✓ Correct. " : "✗ Not quite. ") + Q.explain;
        show.hidden = !Q.event; next.hidden = false; next.focus();
      };
    });
    show.onclick = () => showOnMap(Q.event);
    next.onclick = () => { quiz.i++; quiz.answered = false; buildLearn(); };
  }

  // ---------- timeline ----------
  const slider = $("slider"), marks = $("marks"), years = $("years");
  const pos = (i) => `calc(8px + (100% - 16px) * ${i / LAST})`;
  for (let y = 1940; y <= 1945; y++) { const i = (y - 1939) * 12 - 7; h("span", { style: `left:${pos(i)}`, text: String(y) }, years); }
  function buildMarks() {
    marks.replaceChildren();
    for (let i = 0; i <= LAST; i++) {
      const list = EV.filter((e) => e.m0 === i && !state.hidden.has(e.campaign) && !state.hiddenTypes.has(e.type));
      if (!list.length) continue;
      const label = `${monthName(i)}: ${list.map((e) => e.name).join(", ")}`;
      const b = h("button", { type: "button", style: `left:${pos(i)}`, "aria-label": label, title: label }, marks);
      list.slice(0, 8).forEach((e) => { const dot = h("i", {}, b); dot.style.background = `var(--c-${e.campaign})`; });
      b.onclick = () => { stop(); setMonth(i); };
    }
  }
  function setMonth(i) {
    state.month = Math.max(0, Math.min(LAST, i)); slider.value = state.month;
    $("date").textContent = monthName(state.month);
    const starts = EV.filter((e) => e.m0 === state.month && !state.hidden.has(e.campaign) && !state.hiddenTypes.has(e.type));
    const chg = changesIn(state.month).length;
    const parts = [starts.length ? (starts.length === 1 ? "New: " + starts[0].name : starts.length + " new events") : "No new events"];
    if (chg) parts.push(`${chg} area${chg > 1 ? "s" : ""} changed hands`);
    $("datesub").textContent = parts.join(" · ");
    slider.setAttribute("aria-valuetext", monthName(state.month));
    const ph = phaseAt(state.month);
    $("phase-title").textContent = ph.title; $("phase-text").textContent = ph.text;
    if (state.selected && !isVisible(evById[state.selected])) deselect();
    if (state.feature && !featVisible(FEATS.find((f) => f.id === state.feature))) deselect();
    if (!$("list").hidden) buildList();
    if (!$("learn").hidden && learnTab === "phases") buildLearn();
    if (state.selected) updateNav();
    paintLand(); buildLegend();
    schedule();
  }
  function afterFilter() {
    if (state.selected && !isVisible(evById[state.selected])) deselect();
    buildMarks(); setMonth(state.month);
  }
  slider.addEventListener("input", () => { stop(); setMonth(Number(slider.value)); });
  $("step-back").onclick = () => { stop(); setMonth(state.month - 1); };
  $("step-fwd").onclick = () => { stop(); setMonth(state.month + 1); };
  let timer = 0;
  function stop() { clearInterval(timer); timer = 0; $("play").textContent = "▶"; $("play").setAttribute("aria-label", "Play timeline"); }
  $("play").onclick = () => {
    if (timer) return stop();
    if (state.month >= LAST) setMonth(0);
    $("play").textContent = "❚❚"; $("play").setAttribute("aria-label", "Pause timeline");
    timer = setInterval(() => { if (state.month >= LAST) stop(); else setMonth(state.month + 1); }, 1400);
  };
  function setMode(m) {
    state.mode = m;
    $("mode-all").setAttribute("aria-pressed", String(m === "all")); $("mode-month").setAttribute("aria-pressed", String(m === "month"));
    if (state.selected && !isVisible(evById[state.selected])) deselect();
    setMonth(state.month);
  }
  $("mode-all").onclick = () => setMode("all");
  $("mode-month").onclick = () => setMode("month");
  $("phase").onclick = () => { learnTab = "phases"; openPanel("learn"); $("tab-phases").focus(); };

  // ---------- links: #e=<event id> or #m=1942-10 (lets a teacher link straight to an event) ----------
  function setHash(v) {
    const url = location.pathname + location.search + (v ? "#" + v : "");
    try { history.replaceState(null, "", url); } catch (err) { /* ignore */ }
  }
  function readHash() {
    const m = /^#(e|m)=([\w-]+)$/.exec(location.hash || "");
    if (!m) return false;
    if (m[1] === "e" && evById[m[2]]) { const e = evById[m[2]]; setMonth(e.m0); select(e.id, { zoom: 1.3 }); return true; }
    if (m[1] === "m" && /^\d{4}-\d{2}$/.test(m[2])) { setMonth(monthIndex(m[2])); return true; }
    return false;
  }

  // ---------- start ----------
  new ResizeObserver(measure).observe(wrap);
  measure();
  buildMarks();
  setColor("ctl");
  setMonth(0);
  readHash();
  window.addEventListener("hashchange", readHash);
})();
