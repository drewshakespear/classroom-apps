// War in the Mediterranean & North Africa — map + timeline. No database, no storage, no network requests.
(() => {
  "use strict";
  const M = window.MAP_1939, CAMPS = window.CAMPAIGNS, TYPES = window.EVENT_TYPES, NS = "http://www.w3.org/2000/svg";
  const CODES = window.CONTROL_CODES, CONTROL = window.CONTROL;
  const $ = (id) => document.getElementById(id);
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const LAST = 68; // May 1945 (0 = September 1939)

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
  const monthIndex = (iso) => { const [y, m] = iso.split("-").map(Number); return (y - 1939) * 12 + m - 9; };
  const monthName = (i) => { const t = i + 8, y = 1939 + Math.floor(t / 12); return MONTHS[t % 12] + " " + y; };
  const monthShort = (i) => { const t = i + 8; return MONTHS[t % 12].slice(0, 3) + " " + (1939 + Math.floor(t / 12)); };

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
  const EV = window.MED_EVENTS.map((e) => {
    const [x, y] = proj(e.lon, e.lat);
    const s = monthIndex(e.start);
    return Object.assign({}, e, { x, y, m0: s, m1: e.end ? monthIndex(e.end) : s, prev: e.prev || [] });
  }).sort((a, b) => a.start.localeCompare(b.start));
  const evById = {};
  EV.forEach((e) => { evById[e.id] = e; });
  const sideOf = (e) => (e.side === "al" ? "al" : "ax");

  // ---------- state ----------
  const state = { month: 0, mode: "all", color: "ctl", hidden: new Set(), hiddenTypes: new Set(), selected: null, path: null, feature: null,
    lines: true, routes: true, s: 1, tx: 0, ty: 0, sInit: 1, sMin: 1 };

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

  // ---------- period-map touches: 5° graticule + printed-paper texture ----------
  const GRAT_LON = [], GRAT_LAT = [];
  for (let lon = -20; lon <= 60; lon += 5) GRAT_LON.push(lon);
  for (let lat = 0; lat <= 50; lat += 5) GRAT_LAT.push(lat);
  (function drawGraticule() {
    let d = "";
    for (const lon of GRAT_LON) { const [x0, y0] = proj(lon, M.lat0), [, y1] = proj(lon, M.lat1); d += `M${x0.toFixed(1)} ${y0.toFixed(1)}V${y1.toFixed(1)}`; }
    for (const lat of GRAT_LAT) { const [x0, y] = proj(M.lon0, lat), [x1] = proj(M.lon1, lat); d += `M${x0.toFixed(1)} ${y.toFixed(1)}H${x1.toFixed(1)}`; }
    el("path", { d }, $("grat"));
    // paper grain + faint mottling, generated locally (no image files, no network)
    const paper = "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'>" +
      "<filter id='g' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/>" +
      "<feColorMatrix values='0 0 0 0 .42 0 0 0 0 .31 0 0 0 0 .14 0 0 0 1.1 -.42'/></filter>" +
      "<filter id='m' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='.013' numOctaves='3' seed='7' stitchTiles='stitch'/>" +
      "<feColorMatrix values='0 0 0 0 .5 0 0 0 0 .37 0 0 0 0 .16 0 0 0 .8 -.36'/></filter>" +
      "<rect width='300' height='300' filter='url(#m)'/><rect width='300' height='300' filter='url(#g)'/></svg>";
    $("paperimg").setAttribute("href", "data:image/svg+xml," + encodeURIComponent(paper));
  })();
  const gratLbls = $("gratlbls"), paperPat = $("paperpat");
  const degLabel = (v, pos, neg) => (v === 0 ? "0°" : Math.abs(v) + "°" + (v > 0 ? pos : neg));
  function renderGraticuleLabels() {
    gratLbls.replaceChildren();
    if (cw < 760) return;
    for (const lon of GRAT_LON) {
      const X = sx(proj(lon, 0)[0]);
      if (X > 210 && X < cw - 100) el("text", { class: "gratlbl", x: X.toFixed(1), y: ch - 10, "text-anchor": "middle", text: degLabel(lon, "E", "W") }, gratLbls);
    }
    for (const lat of GRAT_LAT) {
      const Y = sy(proj(0, lat)[1]);
      if (Y > 150 && Y < ch - 90) el("text", { class: "gratlbl", x: 12, y: (Y - 4).toFixed(1), text: degLabel(lat, "N", "S") }, gratLbls);
    }
  }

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
    ["Spain", -3.6, 39.6, "country big", 0], ["Portugal", -8.0, 39.7, "country", 1.2], ["France", 2.4, 46.8, "country big", 0],
    ["Switzerland", 8.0, 46.75, "country", 2.2], ["Greater German Reich", 12.2, 49.2, "country", 0], ["Slovakia", 19.6, 48.75, "country", 2],
    ["Hungary", 19.4, 47.1, "country", 1.2], ["Romania", 25.0, 45.9, "country", 0], ["Bulgaria", 25.3, 42.75, "country", 1],
    ["Yugoslavia", 19.6, 44.0, "country", 0], ["Albania\n(Italy)", 20.05, 41.0, "country", 1.8], ["Greece", 21.9, 39.5, "country", 0],
    ["Italy", 13.6, 42.6, "country big", 0], ["Soviet Union", 38.5, 48.6, "country big", 0], ["Turkey", 34.5, 39.2, "country big", 0],
    ["Cyprus (U.K.)", 33.3, 34.45, "country", 2], ["Syria\n(French Mandate)", 38.7, 35.0, "country", 0.9], ["Lebanon\n(Fr. Mandate)", 35.9, 34.25, "country", 3.4],
    ["Palestine\n(Br. Mandate)", 34.7, 30.7, "country", 2], ["Transjordan\n(Br. Mandate)", 36.9, 30.9, "country", 1.4],
    ["Kingdom of Iraq", 43.6, 32.6, "country", 0], ["Iran", 54.5, 32.6, "country big", 0], ["Saudi Arabia", 45.2, 23.8, "country big", 0],
    ["Kingdom of\nYemen", 44.2, 15.4, "country", 1.4], ["Aden Protectorate\n(U.K.)", 48.8, 15.9, "country", 1.4], ["Kuwait (U.K.)", 47.6, 29.3, "country", 2.8],
    ["Bahrain (U.K.)", 50.55, 25.85, "country", 3.6], ["Qatar (U.K.)", 51.2, 25.25, "country", 3], ["Trucial States\n(U.K.)", 54.4, 23.5, "country", 2],
    ["Muscat and Oman", 57.2, 21.0, "country", 1.4], ["Afghanistan", 61.6, 33.6, "country", 2.4],
    ["Kingdom of Egypt", 29.6, 26.6, "country big", 0], ["Anglo-Egyptian Sudan", 30.4, 15.5, "country", 0], ["Libya (Italy)", 17.4, 26.6, "country big", 0],
    ["Algeria (France)", 2.6, 28.8, "country big", 0], ["Tunisia\n(France)", 9.45, 32.3, "country", 1.2], ["French\nMorocco", -6.6, 31.9, "country", 0],
    ["Spanish Morocco", -4.9, 35.05, "country", 2.6], ["Tangier", -5.8, 35.6, "country", 4.5], ["Ifni (Sp.)", -10.15, 29.2, "country", 4],
    ["Spanish Sahara", -12.8, 24.6, "country", 0.8], ["French West Africa", -1.5, 17.5, "country big", 0], ["French\nEquatorial Africa", 18.6, 12.8, "country", 0],
    ["Nigeria (U.K.)", 8.1, 9.6, "country", 0.9], ["Gold Coast\n(U.K.)", -1.2, 7.7, "country", 1.6], ["Togo (Fr.)", 1.0, 8.6, "country", 3.4],
    ["Liberia", -9.4, 6.5, "country", 1.8], ["Sierra Leone", -11.8, 8.6, "country", 2.6], ["Portuguese\nGuinea", -15.0, 11.95, "country", 2.8],
    ["Gambia (U.K.)", -15.4, 13.3, "country", 3.6], ["Cameroun\n(Fr. Mandate)", 12.6, 5.0, "country", 1.4], ["Spanish Guinea", 10.4, 1.6, "country", 3.4],
    ["Gabon (Fr.)", 11.7, -0.8, "country", 2], ["Belgian Congo", 23.5, 0.8, "country", 0], ["Uganda (U.K.)", 32.4, 1.6, "country", 1.8],
    ["Kenya Colony\n(U.K.)", 37.9, 0.9, "country", 0.9], ["Ethiopia\n(Italian East Africa)", 39.5, 7.9, "country", 0], ["Eritrea (Italy)", 38.1, 16.7, "country", 1.4],
    ["Italian\nSomaliland", 45.6, 4.6, "country", 0.9], ["British\nSomaliland", 46.2, 9.35, "country", 1.6], ["French\nSomaliland", 42.6, 11.75, "country", 3],
    ["Malta (U.K.)", 14.45, 35.62, "country", 2], ["Gibraltar (U.K.)", -5.35, 36.36, "country", 3.4], ["Dodecanese\n(Italy)", 27.0, 36.2, "country", 2],
    ["Belgium", 5.0, 49.8, "country", 3], ["Luxembourg", 6.1, 49.7, "country", 4],
    // islands and regions
    ["Corsica", 9.05, 42.1, "island", 1.6], ["Sardinia", 9.05, 40.05, "island", 1.4], ["Sicily", 14.2, 37.55, "island", 1.4], ["Crete", 24.9, 35.1, "island", 1.4],
    ["Rhodes", 28.0, 36.15, "island", 3], ["Balearic Is.", 2.9, 39.3, "island", 2], ["Canary Is.", -15.6, 28.1, "island", 1.6], ["Madeira", -16.95, 32.95, "island", 2.6],
    ["Pantelleria", 11.95, 36.62, "island", 3.6], ["Cyrenaica", 22.2, 30.6, "region", 1.4], ["Tripolitania", 13.6, 30.6, "region", 1.4], ["Fezzan", 14.0, 26.0, "region", 1.4],
    ["Western Desert", 27.3, 29.3, "region", 1.6], ["Qattara Depression", 27.7, 29.75, "region", 3], ["Sinai", 33.8, 29.6, "region", 2.2],
    ["SAHARA  DESERT", 8, 22, "region", 0], ["Libyan Desert", 25.5, 24.2, "region", 1.2], ["Arabian Desert", 50.5, 20.5, "region", 1.4], ["Balkans", 21.5, 42.6, "region", 1.4, 3],
    ["Anatolia", 33, 38.3, "region", 1.8], ["Caucasus", 44.2, 42.8, "region", 1.8],
    // seas
    ["MEDITERRANEAN  SEA", 18.6, 34.1, "sea big", 0], ["Tyrrhenian Sea", 12.0, 39.7, "sea", 1.2], ["Adriatic Sea", 15.8, 42.9, "sea", 1.2], ["Ionian Sea", 18.6, 37.4, "sea", 1.2],
    ["Aegean Sea", 25.0, 38.6, "sea", 1], ["Ligurian Sea", 8.8, 43.6, "sea", 2], ["Alboran Sea", -3.4, 36.0, "sea", 2.6], ["Gulf of Sirte", 18.5, 31.6, "sea", 1.4],
    ["Strait of Sicily", 12.0, 37.05, "sea", 2.8], ["Black Sea", 34.0, 43.3, "sea", 0], ["Caspian Sea", 50.8, 41.6, "sea", 0], ["Red Sea", 38.4, 20.4, "sea", 0],
    ["Persian Gulf", 51.4, 27.4, "sea", 0.9], ["Gulf of Aden", 48.0, 12.4, "sea", 1], ["Arabian Sea", 59.0, 16.0, "sea", 0.9], ["ATLANTIC  OCEAN", -15.0, 36.5, "sea big", 0],
    ["Bay of Biscay", -4.6, 45.4, "sea", 1.2], ["Gulf of Guinea", 2.0, 2.4, "sea", 0.9], ["Suez Canal", 33.2, 30.6, "island", 3], ["Dardanelles", 26.0, 40.0, "island", 3.4],
    ["Bosporus", 29.45, 41.25, "island", 4], ["Strait of Gibraltar", -5.6, 35.86, "sea", 4.2],
  ];
  // cities with 1939 names: [name, lon, lat, minZoom]
  const CITIES = [
    ["Gibraltar", -5.35, 36.14, 1.8], ["Madrid", -3.7, 40.42, 1.2], ["Lisbon", -9.14, 38.72, 1.2], ["Paris", 2.35, 48.86, 0], ["Vichy", 3.43, 46.13, 1.2],
    ["Marseille", 5.37, 43.3, 1.6], ["Toulon", 5.93, 43.12, 3], ["Lyon", 4.84, 45.76, 2.4], ["Bordeaux", -0.58, 44.84, 2.6],
    ["Rome", 12.5, 41.9, 0], ["Naples", 14.27, 40.85, 1.3], ["Milan", 9.19, 45.46, 1.4], ["Turin", 7.68, 45.07, 2.8], ["Genoa", 8.93, 44.41, 2.4],
    ["Venice", 12.33, 45.44, 2.4], ["Trieste", 13.77, 45.65, 2.4], ["Florence", 11.25, 43.77, 2.4], ["Bologna", 11.34, 44.49, 2.6], ["Taranto", 17.24, 40.47, 1.6],
    ["Bari", 16.87, 41.13, 2.4], ["Palermo", 13.36, 38.12, 1.8], ["Messina", 15.55, 38.19, 2.4], ["Cagliari", 9.11, 39.22, 2.8],
    ["Vienna", 16.37, 48.21, 1.2], ["Budapest", 19.04, 47.5, 1.2], ["Belgrade", 20.46, 44.82, 1.2], ["Zagreb", 15.98, 45.81, 2.4], ["Sarajevo", 18.41, 43.86, 2.6],
    ["Bucharest", 26.1, 44.43, 1.2], ["Ploiești", 26.02, 44.94, 3], ["Sofia", 23.32, 42.7, 1.4], ["Tirana", 19.82, 41.33, 2.4], ["Athens", 23.73, 37.98, 0],
    ["Salonika", 22.94, 40.64, 1.6], ["Istanbul", 28.98, 41.01, 1], ["Ankara", 32.86, 39.93, 1.4], ["Smyrna", 27.14, 38.42, 2.4], ["Odessa", 30.73, 46.48, 1.6],
    ["Sevastopol", 33.52, 44.6, 2.2], ["Rostov", 39.7, 47.23, 2.4], ["Stalingrad", 44.5, 48.7, 1.4], ["Baku", 49.87, 40.41, 1.8], ["Tiflis", 44.79, 41.72, 2.6],
    ["Algiers", 3.06, 36.75, 0.9], ["Oran", -0.63, 35.7, 1.6], ["Casablanca", -7.62, 33.57, 1.2], ["Rabat", -6.84, 34.02, 2.8], ["Tunis", 10.18, 36.8, 1.0],
    ["Bizerte", 9.87, 37.27, 2.6], ["Tripoli", 13.19, 32.89, 0.9], ["Benghazi", 20.07, 32.12, 1.2], ["Tobruk", 23.96, 32.08, 1.2], ["El Alamein", 28.95, 30.84, 1.4],
    ["Alexandria", 29.92, 31.2, 0.9], ["Cairo", 31.24, 30.04, 0], ["Port Said", 32.3, 31.26, 2.6], ["Suez", 32.55, 29.97, 2.6], ["Jerusalem", 35.21, 31.77, 1.6],
    ["Haifa", 34.99, 32.79, 2.6], ["Beirut", 35.5, 33.89, 2.4], ["Damascus", 36.29, 33.51, 1.6], ["Baghdad", 44.37, 33.31, 1.2], ["Basra", 47.78, 30.51, 2.2],
    ["Tehran", 51.39, 35.69, 1.2], ["Abadan", 48.29, 30.34, 2.8], ["Riyadh", 46.72, 24.69, 2.4], ["Mecca", 39.83, 21.42, 2.4], ["Aden", 45.03, 12.79, 1.6],
    ["Khartoum", 32.53, 15.6, 1.4], ["Addis Ababa", 38.74, 9.03, 1.0], ["Asmara", 38.93, 15.32, 2.2], ["Mogadishu", 45.34, 2.04, 1.6], ["Djibouti", 43.15, 11.59, 2.8],
    ["Nairobi", 36.82, -1.29, 1.6], ["Dakar", -17.44, 14.69, 1.4], ["Fort-Lamy", 15.04, 12.11, 1.6], ["Lagos", 3.38, 6.45, 2.2], ["Takoradi", -1.76, 4.9, 2.2],
    ["Libreville", 9.45, 0.39, 2.6], ["Kufra", 23.3, 24.2, 2.6], ["Siwa", 25.52, 29.2, 3],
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
  for (const L of window.MED_LINES) FEATS.push(Object.assign({ kind: "line" }, L));
  for (const R of window.MED_ROUTES) FEATS.push(Object.assign({ kind: "route" }, R));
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
  const HOME = [[-8, 46.5], [37, 29]]; // the Mediterranean basin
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
    const s = state.s, w = M.width * s, hh = M.height * s;
    state.tx = w <= cw ? (cw - w) / 2 : Math.min(0, Math.max(cw - w, state.tx));
    state.ty = hh <= ch ? (ch - hh) / 2 : Math.min(0, Math.max(ch - hh, state.ty));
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
    paperPat.setAttribute("patternTransform", `translate(${state.tx.toFixed(1)} ${state.ty.toFixed(1)})`);
    renderGraticuleLabels();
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
    state.selected = id; state.feature = null; state.path = buildPath(id);
    if (opts.jump && e.m0 > state.month) setMonth(e.m0);
    closePanels(["key", "list", "about", "learn"]);
    $("hint").hidden = true;
    const chip = $("info-chip");
    chip.replaceChildren();
    shapeIcon(e.type, 15, `var(--c-${e.campaign})`, chip);
    chip.append(document.createTextNode(campById[e.campaign].name));
    chip.appendChild(h("span", { class: "tag", text: typeById[e.type].name }));
    chip.appendChild(h("span", { class: "tag " + sideOf(e), text: e.side === "al" ? "Allied action" : e.side === "vi" ? "Vichy French action" : "Axis action" }));
    $("info-title").textContent = e.name;
    $("info-when").textContent = e.dates;
    $("info-desc").textContent = e.desc;
    const dl = $("info-facts"); dl.replaceChildren();
    fact(dl, "Result", e.result); fact(dl, "Leaders", e.who);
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
  function deselect() { state.selected = null; state.path = null; state.feature = null; info.hidden = true; wrap.classList.remove("info-open"); setHash(""); schedule(); }
  function updateNav() {
    const vis = visibleEvents().filter((e) => !state.hidden.has(e.campaign) && !state.hiddenTypes.has(e.type)), i = vis.findIndex((e) => e.id === state.selected);
    $("info-prev").disabled = i <= 0; $("info-next").disabled = i < 0 || i >= vis.length - 1;
    $("info-prev").onclick = () => { if (i > 0) select(vis[i - 1].id); };
    $("info-next").onclick = () => { if (i >= 0 && i < vis.length - 1) select(vis[i + 1].id); };
  }
  $("info-close").onclick = deselect;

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
    ["be", "Belgium"], ["su", "Soviet Union"], ["ot", "Independent countries"]];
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
  const TABS = ["phases", "people", "gloss", "quiz"];
  let learnTab = "phases";
  TABS.forEach((t) => { $("tab-" + t).onclick = () => { learnTab = t; buildLearn(); }; });
  $("learn").querySelector(".tabs").addEventListener("keydown", (k) => {
    if (k.key !== "ArrowRight" && k.key !== "ArrowLeft") return;
    k.stopPropagation(); k.preventDefault();
    const i = TABS.indexOf(learnTab), n = TABS[(i + (k.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
    learnTab = n; buildLearn(); $("tab-" + n).focus();
  });
  const PHASES = window.MED_PHASES.map((p) => Object.assign({ m0: monthIndex(p.from) }, p));
  PHASES.forEach((p, i) => { p.m1 = i < PHASES.length - 1 ? PHASES[i + 1].m0 - 1 : LAST; });
  const phaseAt = (m) => PHASES.filter((p) => p.m0 <= m).pop();
  function buildLearn() {
    TABS.forEach((t) => { $("tab-" + t).setAttribute("aria-selected", String(t === learnTab)); $("tab-" + t).tabIndex = t === learnTab ? 0 : -1; $("pane-" + t).hidden = t !== learnTab; });
    const pane = $("pane-" + learnTab); pane.replaceChildren();
    if (learnTab === "phases") {
      h("p", { style: "margin:0 0 8px;font-size:14px;color:var(--muted)", text: "The war in the Mediterranean in ten stages. Click a stage to jump the map to it." }, pane);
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
        for (const p of window.MED_PEOPLE.filter((x) => side === "all" || x.side === side)) {
          const d = h("div", { class: "person" }, list);
          h("h4", { text: p.name }, d);
          h("div", { class: "role", text: `${p.role} · ${p.side === "al" ? "Allies" : p.side === "ax" ? "Axis" : "Neutral"}` }, d);
          h("p", { text: p.text }, d);
          if (p.event && evById[p.event]) { const b = h("button", { type: "button", class: "linkish", style: "font-size:13px;margin-top:4px", text: "See on map: " + evById[p.event].name }, d); b.onclick = () => showOnMap(p.event); }
        }
      };
      [["all", "Everyone"], ["al", "Allies"], ["ax", "Axis"]].forEach(([v, n]) => {
        const b = h("button", { type: "button", "aria-pressed": String(v === side), text: n }, fr);
        b.onclick = () => { side = v; fr.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); draw(); };
      });
      draw();
    } else if (learnTab === "gloss") {
      const dl = h("dl", { class: "gloss", style: "margin:0" }, pane);
      for (const [term, def] of window.MED_GLOSSARY) { h("dt", { text: term }, dl); h("dd", { text: def }, dl); }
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

  // quiz (nothing is saved)
  const quiz = { order: null, i: 0, score: 0, answered: false };
  function newQuiz() {
    const idx = window.MED_QUIZ.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    quiz.order = idx.slice(0, 10); quiz.i = 0; quiz.score = 0; quiz.answered = false;
  }
  function drawQuiz(pane) {
    if (!quiz.order) newQuiz();
    if (quiz.i >= quiz.order.length) {
      h("h3", { style: "margin:4px 0", text: `You got ${quiz.score} out of ${quiz.order.length}.` }, pane);
      h("p", { style: "font-size:14px", text: quiz.score >= 8 ? "Excellent work! You know the Mediterranean war well." : quiz.score >= 5 ? "Good job. Explore the map to fill in the gaps, then try again." : "Keep exploring the map and the Big picture, then try again." }, pane);
      const b = h("button", { type: "button", class: "primary", text: "Try a new quiz" }, h("div", { class: "qnav" }, pane));
      b.onclick = () => { newQuiz(); buildLearn(); };
      return;
    }
    const Q = window.MED_QUIZ[quiz.order[quiz.i]];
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
  for (let y = 1940; y <= 1945; y++) { const i = (y - 1939) * 12 - 8; h("span", { style: `left:${pos(i)}`, text: String(y) }, years); }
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
