/* A Nation on the Move: interactive map and charts of U.S. population change, 1850-1920.
   No network, no storage: everything comes from map.js, data.js and content.js and lives in memory.
   The current view is kept only in the page address (#...), so it can be bookmarked or shared.
   All page content is built with createElement / textContent. */
(function () {
  "use strict";
  const D = window.NOM_DATA, M = window.NOM_MAP, X = window.NOM_TEXT;
  const YEARS = D.years;
  const SVGNS = "http://www.w3.org/2000/svg";
  const ABBRS = Object.keys(D.states).sort((a, b) => D.states[a].name.localeCompare(D.states[b].name));
  const REGION_NAME = { NE: "Northeast", MW: "Midwest", S: "South", W: "West" };
  const REGION_COLOR = { NE: "var(--c1)", MW: "var(--c2)", S: "var(--c3)", W: "var(--c4)" };
  const SLOTS = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)", "var(--c6)", "var(--c7)", "var(--c8)"];

  // ---------- helpers ----------
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs, text) {
    const e = document.createElementNS(SVGNS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  const $ = (id) => document.getElementById(id);
  const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); return n; };
  const fmt = (n) => (n == null ? "—" : Math.round(n).toLocaleString("en-US"));
  function short(n) {
    if (n == null) return "—";
    const a = Math.abs(n);
    if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M";
    if (a >= 1e3) return Math.round(n / 1e3) + "k";
    return String(Math.round(n));
  }
  function words(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "") + " million";
    return fmt(n);
  }
  const pct = (v, d = 1) => (v == null ? "—" : v.toFixed(d).replace(/\.0$/, "") + "%");
  const yi = (y) => YEARS.indexOf(y);
  const decLabel = (d) => d + "s";
  function niceTicks(max, n = 5) {
    if (!(max > 0)) return [0, 1];
    const raw = max / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
    const out = [];
    for (let v = 0; v <= max + step * 0.001; v += step) out.push(+v.toFixed(10));
    if (out[out.length - 1] < max) out.push(+(out[out.length - 1] + step).toFixed(10));
    return out;
  }
  function luminanceOf(node) {
    const c = getComputedStyle(node).fill || "";
    const m = c.match(/\d+(\.\d+)?/g);
    if (!m || m.length < 3) return 1;
    const [r, g, b] = m.slice(0, 3).map((v) => { v = +v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function haversineMi(a, b) {
    const R = 3958.8, toR = Math.PI / 180;
    const dLat = (b.lat - a.lat) * toR, dLon = (b.lon - a.lon) * toR;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  // ---------- derived numbers ----------
  const TOTAL = YEARS.map((y, i) => ABBRS.reduce((s, a) => s + (D.states[a].pop[i] || 0), 0));
  const ORIGIN_KEYS = Object.keys(X.ORIGINS);
  const REGION_OF = {};
  X.REGIONS.forEach((r) => r.members.forEach((m) => (REGION_OF[m] = r.id)));
  const REGION_SLOT = { nw: SLOTS[0], se: SLOTS[1], asia: SLOTS[2], canada: SLOTS[3], latam: SLOTS[4], other: "var(--cgray)" };
  const arrivalsOf = (key, di) => D.arrivals[key][di] || 0;
  const regionArrivals = (rid, di) => X.REGIONS.find((r) => r.id === rid).members.reduce((s, m) => s + arrivalsOf(m, di), 0);
  const decadeIndexFor = (year) => Math.max(0, D.decades.indexOf(year - 10));

  const V = {
    pop: (a, i) => D.states[a].pop[i],
    density: (a, i) => (D.states[a].pop[i] == null ? null : D.states[a].pop[i] / M.shapes[a].area),
    share: (a, i) => (D.states[a].pop[i] == null ? null : (100 * D.states[a].pop[i]) / TOTAL[i]),
    urban: (a, i) => (D.states[a].pop[i] == null ? null : D.states[a].urban[i]),
    fbpct: (a, i) => (D.states[a].pop[i] == null ? null : D.states[a].fb[i]),
    fbnum: (a, i) => {
      const s = D.states[a];
      return s.pop[i] == null || s.fb[i] == null ? null : Math.round((s.pop[i] * s.fb[i]) / 100 / 100) * 100;
    },
    enslaved: (a, i) => {
      if (i > 1) return null;
      const s = D.states[a];
      return s.pop[i] ? (100 * (s.enslaved[i] || 0)) / s.pop[i] : null;
    },
    growth: (a, i, sinceIdx) => {
      const s = D.states[a];
      const now = s.pop[i];
      const then = sinceIdx === -1 ? s.pop1840 : s.pop[sinceIdx];
      if (now == null || !then) return null;
      return 100 * (now / then - 1);
    },
  };
  function rankOf(a, i) {
    const v = D.states[a].pop[i];
    if (v == null) return null;
    return 1 + ABBRS.filter((b) => (D.states[b].pop[i] || 0) > v).length;
  }
  const counted = (i) => ABBRS.filter((a) => D.states[a].pop[i] != null).length;

  // ---------- layer definitions (fixed scales so years can be compared) ----------
  const SEQ = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)", "var(--s6)", "var(--s7)"];
  const LAYER = {
    pop: { title: "Population", breaks: [100e3, 500e3, 1e6, 2e6, 3e6, 5e6], colors: SEQ, lab: short, full: fmt, tick: short },
    density: { title: "People per square mile", breaks: [2, 6, 18, 45, 90, 250], colors: SEQ, lab: (v) => (v < 10 ? v.toFixed(1) : String(Math.round(v))), full: (v) => (v < 10 ? v.toFixed(1) : fmt(v)) + " per sq. mile", tick: String, firstLabel: "under 2 (frontier)" },
    growth: { title: "Growth", breaks: [0, 10, 25, 50, 100, 200], colors: ["var(--dneg2)", "var(--dmid)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)", "var(--s7)"], lab: (v) => (v > 0 ? "+" : "") + Math.round(v) + "%", full: (v) => (v > 0 ? "+" : "") + v.toFixed(1) + "%", tick: (v) => (v > 0 ? "+" : "") + v + "%", firstLabel: "lost people" },
    share: { title: "Share of all Americans", breaks: [0.5, 1, 2, 3, 5, 8], colors: SEQ, lab: (v) => (v < 1 ? v.toFixed(1) : v.toFixed(1).replace(/\.0$/, "")) + "%", full: (v) => v.toFixed(2) + "%", tick: (v) => v + "%" },
    urban: { title: "Living in cities & towns", breaks: [10, 20, 35, 50, 65, 80], colors: SEQ, lab: (v) => Math.round(v) + "%", full: (v) => v.toFixed(1) + "% urban", tick: (v) => v + "%" },
    fbpct: { title: "Born in another country", breaks: [2, 5, 10, 15, 20, 30], colors: SEQ, lab: (v) => Math.round(v) + "%", full: (v) => v.toFixed(1) + "% foreign-born", tick: (v) => v + "%" },
    fbnum: { title: "Immigrants living there (≈)", breaks: [10e3, 50e3, 100e3, 250e3, 500e3, 1e6], colors: SEQ, lab: short, full: (v) => "≈ " + fmt(v) + " immigrants", tick: short },
    enslaved: { title: "Enslaved", breaks: [0.001, 10, 25, 40, 50], colors: ["var(--land-none)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s6)", "var(--s7)"], lab: (v) => (v === 0 ? "0" : Math.round(v) + "%"), full: (v) => v.toFixed(1) + "% enslaved", tick: (v) => (v < 1 ? "0" : v + "%"), firstLabel: "none" },
  };
  const classOf = (L, v) => { let k = 0; while (k < L.breaks.length && v >= L.breaks[k]) k++; return k; };

  // ---------- state ----------
  const S = {
    year: 1880, layer: "pop", since: "prev", group: "irish",
    cities: false, citiesN: 25, arrows: false, center: false, labels: true,
    sel: null,                          // {type:'state'|'city'|'port'|'center', id}
    chart: "arrivals", arrGroup: "all", arrMeasure: "num", stockGroup: "all", stockMeasure: "num",
    westMeasure: "share", cmp: ["NY", "IL", "KS", "CA"], cmpMeasure: "pop",
    sort: { key: "pop", dir: -1 }, hidden: {},
  };
  const idx = () => yi(S.year);
  function sinceIdx() {
    if (S.since === "prev") return idx() - 1;      // -1 = 1840 when the year is 1850
    const j = yi(+S.since);
    return j >= 0 && j < idx() ? j : idx() - 1;
  }
  const sinceYear = () => (sinceIdx() === -1 ? 1840 : YEARS[sinceIdx()]);
  function layerValue(a, i) {
    if (S.layer === "growth") return V.growth(a, i, sinceIdx());
    return V[S.layer] ? V[S.layer](a, i) : null;
  }

  // ---------- page address ----------
  const KEYS = ["year", "layer", "since", "group", "cities", "citiesN", "arrows", "center", "labels", "chart", "arrGroup", "arrMeasure", "stockGroup", "stockMeasure", "westMeasure", "cmpMeasure"];
  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    for (const k of KEYS) {
      if (!h.has(k)) continue;
      const v = h.get(k), cur = S[k];
      if (typeof cur === "boolean") S[k] = v === "1";
      else if (typeof cur === "number") { if (!isNaN(+v)) S[k] = +v; }
      else S[k] = v;
    }
    if (h.has("cmp")) S.cmp = h.get("cmp").split(",").filter((a) => D.states[a]).slice(0, 6);
    if (h.has("sel")) {
      const [type, id] = h.get("sel").split(":");
      if (type === "state" && D.states[id]) S.sel = { type, id };
    }
    if (!YEARS.includes(S.year)) S.year = 1880;
    if (!X.LAYERS.some((l) => l.id === S.layer)) S.layer = "pop";
    if (!X.GROUPS.some((g) => g.id === S.group)) S.group = "irish";
    if (![10, 25, 50].includes(S.citiesN)) S.citiesN = 25;
    if (!["arrivals", "stock", "cities", "west", "compare", "table"].includes(S.chart)) S.chart = "arrivals";
  }
  let hashTimer = 0;
  function writeHash() {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const h = new URLSearchParams();
      for (const k of KEYS) h.set(k, typeof S[k] === "boolean" ? (S[k] ? "1" : "0") : String(S[k]));
      h.set("cmp", S.cmp.join(","));
      if (S.sel && S.sel.type === "state") h.set("sel", "state:" + S.sel.id);
      history.replaceState(null, "", "#" + h.toString());
    }, 150);
  }

  // =====================================================================
  //  MAP
  // =====================================================================
  const map = $("map");
  map.setAttribute("viewBox", "-75 -8 1125 640");
  const tip = $("tip");
  const LEADERS = { VT: [848, 92], NH: [945, 124], MA: [945, 152], RI: [945, 180], CT: [945, 206], NJ: [945, 232], DE: [945, 256], MD: [945, 280], DC: [945, 304] };
  const gStates = svg("g"), gLabels = svg("g"), gCenter = svg("g"), gArrows = svg("g"), gCities = svg("g");
  const statePaths = {};
  (function buildMap() {
    const defs = svg("defs");
    const pat = svg("pattern", { id: "hatch", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    const pr = svg("rect", { width: 6, height: 6 }); pr.style.fill = "var(--land-none)";
    const pl = svg("line", { x1: 0, y1: 0, x2: 0, y2: 6, "stroke-width": 2.5 }); pl.style.stroke = "var(--nodata)";
    pat.append(pr, pl);
    defs.append(pat);
    map.append(defs);
    map.append(svg("text", { x: -68, y: 330, class: "ocean" }, "Pacific"), svg("text", { x: -68, y: 346, class: "ocean" }, "Ocean"),
      svg("text", { x: 985, y: 575, class: "ocean" }, "Atlantic"), svg("text", { x: 985, y: 591, class: "ocean" }, "Ocean"));
    for (const a of ABBRS) {
      const p = svg("path", { d: M.shapes[a].d, class: "st", tabindex: "0", role: "button", "aria-label": D.states[a].name });
      p.dataset.st = a;
      statePaths[a] = p;
      gStates.append(p);
    }
    map.append(gStates, svg("path", { d: M.nation, class: "nation" }));
    // inset frames for Alaska and Hawaii
    for (const a of ["AK", "HI"]) {
      const b = statePaths[a];
      requestAnimationFrame(() => {
        const bb = b.getBBox();
        const r = svg("rect", { x: bb.x - 6, y: bb.y - 6, width: bb.width + 12, height: bb.height + 12, class: "insetbox", rx: 4 });
        map.insertBefore(r, gStates);
        map.insertBefore(svg("text", { x: bb.x - 4, y: bb.y + bb.height + 16, class: "insetlab" }, "not to scale or position"), gStates);
      });
    }
    map.append(gLabels, gCenter, gArrows, gCities);
  })();

  function fillFor(a, i) {
    if (S.layer === "none") return "var(--land-none)";
    if (S.layer === "status") {
      const k = X.statusOf(a, S.year).kind;
      return { state: "var(--st-state)", district: "var(--st-state)", territory: "var(--st-terr)", unorganized: "var(--st-unorg)", foreign: "var(--st-foreign)" }[k];
    }
    if (S.layer === "groups") {
      const g = X.GROUPS.find((x) => x.id === S.group);
      if (g.major.includes(a)) return "var(--grp-major)";
      if (g.also.includes(a)) return "var(--grp-also)";
      return "var(--land-none)";
    }
    if (S.layer === "enslaved" && i > 1) return "var(--land-none)";
    if (a === "HI" && S.year < 1900 || a === "AK" && S.year < 1870) return "var(--st-foreign)";
    const v = layerValue(a, i);
    if (v == null) return "url(#hatch)";
    const L = LAYER[S.layer];
    return L.colors[classOf(L, v)];
  }
  function labelValue(a, i) {
    if (["none", "status", "groups"].includes(S.layer)) return "";
    if (S.layer === "enslaved" && i > 1) return "";
    const v = layerValue(a, i);
    if (v == null) return "";
    return LAYER[S.layer].lab(v);
  }

  function renderMap() {
    const i = idx();
    for (const a of ABBRS) {
      const p = statePaths[a];
      p.style.fill = fillFor(a, i);
      p.classList.toggle("sel", !!(S.sel && S.sel.type === "state" && S.sel.id === a));
    }
    // labels
    clear(gLabels);
    if (S.labels) {
      const hasVal = !["none", "status", "groups"].includes(S.layer);
      for (const a of ABBRS) {
        if (a === "DC" && !hasVal) continue;
        const c = M.shapes[a].c;
        const lead = LEADERS[a];
        const [x, y] = lead || c;
        const val = labelValue(a, i);
        const t = svg("text", { x, y: val ? y - 1 : y + 4, class: "slab" });
        if (lead) {
          t.setAttribute("text-anchor", "start");
          gLabels.append(svg("line", { x1: c[0], y1: c[1], x2: x - 3, y2: y - 1, class: "leader" }));
          t.classList.add("lt");
          t.style.fill = "var(--text)"; t.style.stroke = "var(--surface)";
          t.append(svg("tspan", null, a), svg("tspan", { class: "v", dx: 4 }, val));
        } else {
          const dark = luminanceOf(statePaths[a]) < 0.28;
          t.classList.add(dark ? "dk" : "lt");
          t.append(svg("tspan", { x }, a));
          if (val) t.append(svg("tspan", { x, dy: 11, class: "v" }, val));
        }
        gLabels.append(t);
      }
    }
    renderCenter();
    renderArrows();
    renderCities();
    renderLegend();
    // heading
    const lay = X.LAYERS.find((l) => l.id === S.layer);
    let head = lay.name;
    if (S.layer === "growth") head = `Population growth, ${sinceYear()}–${S.year}`;
    else if (S.layer === "status") head = "States and territories";
    else if (S.layer === "groups") head = "Where " + X.GROUPS.find((g) => g.id === S.group).name + " settled";
    $("map-head").textContent = head + (S.layer === "growth" ? "" : ", " + S.year);
    $("map-sub").textContent = `· ${words(TOTAL[i])} people counted in ${S.year}`;
    $("layer-help").textContent = X.LAYER_HELP[S.layer] + (S.layer === "enslaved" && i > 1 ? " Pick 1850 or 1860 to see the numbers." : "");
    renderGroupNote();
  }

  // ---------- legend ----------
  function swatch(color, cls) { const s = el("span", "sw" + (cls ? " " + cls : "")); s.style.setProperty("--c", color); return s; }
  function lgItem(color, label, cls) { const li = el("span", "lgitem"); li.append(swatch(color, cls), el("span", null, label)); return li; }
  function renderLegend() {
    const lg = clear($("legend"));
    if (S.layer === "status") {
      lg.append(el("span", "lt", "Key:"), lgItem("var(--st-state)", "State"), lgItem("var(--st-terr)", "Territory (run by the federal government)"),
        lgItem("var(--st-unorg)", "Unorganized land / Indian Territory"), lgItem("var(--st-foreign)", "Not yet part of the U.S."));
    } else if (S.layer === "groups") {
      lg.append(el("span", "lt", "Key:"), lgItem("var(--grp-major)", "Main areas of settlement"), lgItem("var(--grp-also)", "Other large communities"));
    } else if (S.layer !== "none") {
      const L = LAYER[S.layer];
      lg.append(el("span", "lt", L.title + ":"));
      const ramp = el("span", "ramp");
      const n = L.colors.length;
      for (let k = 0; k < n; k++) {
        let t;
        if (k === 0) t = L.firstLabel || "under " + L.tick(L.breaks[0]);
        else if (k === n - 1) t = L.tick(L.breaks[k - 1]) + "+";
        else t = L.tick(L.breaks[k - 1]) + "–" + L.tick(L.breaks[k]);
        if (S.layer === "enslaved" && k === 1) t = "under 10%";
        const s = el("span", null, t);
        s.style.background = L.colors[k];
        ramp.append(s);
      }
      lg.append(ramp);
      requestAnimationFrame(() => {
        for (const s of ramp.children) {
          const m = (getComputedStyle(s).backgroundColor.match(/\d+(\.\d+)?/g) || [255, 255, 255]).slice(0, 3).map((v) => { v = +v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
          s.className = 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2] < 0.28 ? "dk" : "lt";
        }
      });
      lg.append(lgItem("var(--nodata)", "not counted", "hatch"));
    }
    if (S.cities) lg.append(lgItem("var(--city)", `Largest cities (top ${S.citiesN}), sized by population`, "circ"));
    if (S.center) lg.append(lgItem("var(--center)", "Center of population, 1790–" + S.year, "circ"));
    if (S.arrows) {
      const d = D.decades[decadeIndexFor(S.year)];
      const li = el("span", "lgitem");
      li.append(el("span", null, `Arrows: immigrants who arrived in the ${d}s, by where they came from (width = number of people; ○ = ports of arrival)`));
      lg.append(li);
    }
  }

  function renderGroupNote() {
    const box = $("group-note");
    if (S.layer !== "groups") { box.hidden = true; return; }
    const g = X.GROUPS.find((x) => x.id === S.group);
    clear(box).hidden = false;
    box.append(el("h3", null, g.name), el("p", null, g.text));
    const p = el("p", "muted");
    p.textContent = "Biggest arrivals: " + g.peak + ". Main areas: " + g.major.map((a) => D.states[a].name).join(", ") + ".";
    box.append(p);
    const b = el("button", "tbtn sm", "🚢 See arrivals from " + X.ORIGINS[g.origin[0]].name + " by decade");
    b.addEventListener("click", () => {
      S.arrGroup = REGION_OF[g.origin[0]];
      setChart("arrivals");
      $("charts").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    box.append(b);
  }

  // ---------- overlays ----------
  function renderCities() {
    clear(gCities);
    if (!S.cities) return;
    const y = S.year;
    const list = D.cities.filter((c) => c.rank[y] && c.rank[y] <= S.citiesN).sort((a, b) => b.pop[y] - a.pop[y]);
    const k = Math.sqrt(5.6e6) / 30;
    const SKIP = new Set(["Brooklyn", "Williamsburgh", "Spring Garden", "Northern Liberties", "Kensington", "Southwark", "Moyamensing", "Allegheny", "Jersey City", "Charlestown", "Roxbury", "Cambridge", "Oakland", "Lafayette", "Newark"]);
    let labeled = 0;
    const labels = [];
    for (const c of list) {
      const r = Math.max(2.5, Math.sqrt(c.pop[y]) / k);
      const ci = svg("circle", { cx: c.xy[0], cy: c.xy[1], r, class: "city", tabindex: "0", role: "button", "aria-label": `${c.name}: ${fmt(c.pop[y])} people` });
      if (S.sel && S.sel.type === "city" && S.sel.id === c.name + "|" + c.st) ci.classList.add("sel");
      ci.addEventListener("click", (e) => { e.stopPropagation(); select({ type: "city", id: c.name + "|" + c.st }); });
      ci.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select({ type: "city", id: c.name + "|" + c.st }); } });
      ci.addEventListener("pointermove", (e) => showTip(e, [el("div", "th", `${c.name}, ${c.st}`), el("div", "big", fmt(c.pop[y]) + " people"), el("div", "tnote", `#${c.rank[y]} in the U.S. in ${y}`)]));
      ci.addEventListener("pointerleave", hideTip);
      gCities.append(ci);
      if (labeled < 8 && !SKIP.has(c.name)) {
        labeled++;
        labels.push(svg("text", { x: c.xy[0] + r + 2, y: c.xy[1] + 4, class: "citylab" }, c.name));
      }
    }
    labels.forEach((l) => gCities.append(l));
  }

  function renderCenter() {
    clear(gCenter);
    if (!S.center) return;
    const pts = D.centers.filter((c) => c.year <= S.year);
    gCenter.append(svg("polyline", { points: pts.map((c) => c.xy.join(",")).join(" "), class: "cpath" }));
    pts.forEach((c, j) => {
      const now = c.year === S.year;
      const dot = svg("circle", { cx: c.xy[0], cy: c.xy[1], r: now ? 6.5 : 3.5, class: "cdot" + (now ? " now" : ""), tabindex: "0", role: "button", "aria-label": `Center of population, ${c.year}: ${c.county}` });
      dot.addEventListener("click", (e) => { e.stopPropagation(); select({ type: "center", id: c.year }); });
      dot.addEventListener("keydown", (e) => { if (e.key === "Enter") select({ type: "center", id: c.year }); });
      dot.addEventListener("pointermove", (e) => showTip(e, [el("div", "th", `Center of population, ${c.year}`), el("div", null, c.county), el("div", "tnote", c.where)]));
      dot.addEventListener("pointerleave", hideTip);
      gCenter.append(dot);
      if (j === 0 || now) gCenter.append(svg("text", { x: c.xy[0] - 6, y: c.xy[1] + (j === 0 ? -9 : 20), class: "clab", "text-anchor": j === 0 ? "start" : "middle" }, String(c.year)));
    });
  }

  // Arrow paths: from outside the country to a place of arrival.
  const ARROW_GEOM = {
    nw: { from: [1045, 395], ctrl: [915, 335], off: [7, 6] },
    se: { from: [1045, 480], ctrl: [895, 380], off: [1, 9] },
    asia: { from: [-75, 225], ctrl: [-25, 225], off: [-2, 0] },
    canada: { from: [742, 95], ctrl: [722, 150], off: [0, -4] },
    latam: { from: [380, 610], ctrl: [330, 480], off: [2, 4] },
  };
  const MAX_ARRIVALS = Math.max(...D.decades.map((d, di) => Math.max(...["nw", "se", "asia", "canada", "latam"].map((r) => regionArrivals(r, di)))));
  function renderArrows() {
    clear(gArrows);
    if (!S.arrows) return;
    const di = decadeIndexFor(S.year);
    for (const port of X.PORTS) {
      const p = M.points[port.id];
      if (!p) continue;
      const c = svg("circle", { cx: p[0], cy: p[1], r: 5, class: "port" + (S.sel && S.sel.type === "port" && S.sel.id === port.id ? " sel" : ""), tabindex: "0", role: "button", "aria-label": port.name });
      c.addEventListener("click", (e) => { e.stopPropagation(); select({ type: "port", id: port.id }); });
      c.addEventListener("keydown", (e) => { if (e.key === "Enter") select({ type: "port", id: port.id }); });
      c.addEventListener("pointermove", (e) => showTip(e, [el("div", "th", port.name), el("div", "tnote", port.years)]));
      c.addEventListener("pointerleave", hideTip);
      gArrows.append(c);
    }
    const order = ["nw", "se", "asia", "canada", "latam"];
    for (const rid of order) {
      const v = regionArrivals(rid, di);
      if (v <= 0) continue;
      const g = ARROW_GEOM[rid], R = X.ROUTES[rid], reg = X.REGIONS.find((r) => r.id === rid);
      const to = M.points[R.to];
      const end = [to[0] + g.off[0], to[1] + g.off[1]];
      const w = Math.max(2.5, (44 * v) / MAX_ARRIVALS);
      // direction at the end (from the control point)
      let dx = end[0] - g.ctrl[0], dy = end[1] - g.ctrl[1];
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
      const head = Math.max(9, w * 0.9);
      const stop = [end[0] - dx * head, end[1] - dy * head];
      const path = `M${g.from[0]},${g.from[1]} Q${g.ctrl[0]},${g.ctrl[1]} ${stop[0]},${stop[1]}`;
      const grp = svg("g", { tabindex: "0", role: "button", "aria-label": `${reg.name}: ${fmt(v)} immigrants in the ${D.decades[di]}s` });
      const ring = svg("path", { d: path, fill: "none", "stroke-width": w + 4, "stroke-linecap": "butt" }); ring.style.stroke = "var(--surface)";
      const body = svg("path", { d: path, fill: "none", "stroke-width": w, "stroke-linecap": "butt", class: "arrowbody" }); body.style.stroke = REGION_SLOT[rid];
      const nx = -dy, ny = dx, hw = Math.max(w * 0.95, 7);
      const tri = svg("polygon", { points: `${end[0]},${end[1]} ${stop[0] + nx * hw},${stop[1] + ny * hw} ${stop[0] - nx * hw},${stop[1] - ny * hw}`, class: "arrow" });
      tri.style.fill = REGION_SLOT[rid];
      grp.append(ring, body, tri);
      const tipRows = () => {
        const rows = [el("div", "th", `${reg.name}, ${D.decades[di]}s`), el("div", "big", fmt(v) + " immigrants")];
        const mem = reg.members.map((m) => [m, arrivalsOf(m, di)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
        if (mem.length > 1) for (const [m, n] of mem) { const r = el("div", "tr"); r.append(swatch(REGION_SLOT[rid]), el("span", null, X.ORIGINS[m].name), el("span", "v", fmt(n))); rows.push(r); }
        rows.push(el("div", "tnote", "Arrow shows where many entered: " + X.PORTS.find((p) => p.id === R.to).name));
        return rows;
      };
      grp.addEventListener("pointermove", (e) => showTip(e, tipRows()));
      grp.addEventListener("pointerleave", hideTip);
      grp.addEventListener("click", (e) => { e.stopPropagation(); S.arrGroup = rid; setChart("arrivals"); select({ type: "port", id: R.to }); });
      grp.addEventListener("keydown", (e) => { if (e.key === "Enter") { S.arrGroup = rid; setChart("arrivals"); select({ type: "port", id: R.to }); } });
      gArrows.insertBefore(grp, gArrows.firstChild);
      // label near the start
      const lx = { nw: 1040, se: 1040, asia: -70, canada: 750, latam: 392 }[rid];
      const ly = { nw: 362, se: 524, asia: 196, canada: 70, latam: 590 }[rid];
      const anchor = { nw: "end", se: "end", asia: "start", canada: "start", latam: "start" }[rid];
      const t = svg("text", { x: lx, y: ly, class: "alab", "text-anchor": anchor });
      t.append(svg("tspan", { x: lx }, reg.short), svg("tspan", { x: lx, dy: 14, class: "s" }, words(v)));
      gArrows.append(t);
    }
  }

  // ---------- tooltip ----------
  function showTip(e, nodes) {
    const box = $("svgbox").getBoundingClientRect();
    clear(tip).append(...nodes);
    tip.hidden = false;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    let x = e.clientX - box.left + 14, y = e.clientY - box.top + 14;
    if (x + tw > box.width) x = e.clientX - box.left - tw - 14;
    if (y + th > box.height) y = Math.max(0, e.clientY - box.top - th - 14);
    tip.style.left = Math.max(0, x) + "px";
    tip.style.top = y + "px";
  }
  function hideTip() { tip.hidden = true; }

  function stateTip(a) {
    const i = idx(), s = D.states[a], st = X.statusOf(a, S.year);
    const rows = [el("div", "th", s.name)];
    if (st.kind !== "state") rows.push(el("div", "tnote", st.label));
    if (S.layer === "groups") {
      const g = X.GROUPS.find((x) => x.id === S.group);
      rows.push(el("div", null, g.major.includes(a) ? "A main area of " + g.name + " settlement" : g.also.includes(a) ? "Had a large " + g.name + " community" : "Few " + g.name));
    } else if (!["none", "status"].includes(S.layer)) {
      const v = S.layer === "enslaved" && i > 1 ? null : layerValue(a, i);
      rows.push(el("div", "big", v == null ? (S.layer === "enslaved" && i > 1 ? "Slavery ended in 1865" : "Not counted") : LAYER[S.layer].full(v)));
      if (S.layer === "growth" && v != null) rows.push(el("div", "tnote", `${fmt(S.since === "prev" && idx() === 0 ? s.pop1840 : s.pop[sinceIdx()])} → ${fmt(s.pop[i])}`));
    }
    if (S.layer !== "pop") rows.push(el("div", "tnote", "Population: " + fmt(s.pop[i])));
    rows.push(el("div", "tnote", "Click for details"));
    return rows;
  }
  for (const a of ABBRS) {
    const p = statePaths[a];
    p.addEventListener("pointermove", (e) => { showTip(e, stateTip(a)); });
    p.addEventListener("pointerleave", hideTip);
    p.addEventListener("click", () => select({ type: "state", id: a }));
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select({ type: "state", id: a }); } });
  }
  map.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") hideTip(); });

  // =====================================================================
  //  INFO PANEL
  // =====================================================================
  const CITY_NOTES = {
    "Brooklyn|NY": "Brooklyn was a separate city until 1898, when it joined New York City. That is why New York jumps from 1.5 million in 1890 to 3.4 million in 1900.",
    "Williamsburgh|NY": "Williamsburgh joined the city of Brooklyn in 1855.",
    "Philadelphia|PA": "In 1854 Philadelphia took in all of the towns and districts around it (Spring Garden, Northern Liberties, Kensington, Southwark, Moyamensing and others). That is why it jumps from 121,376 in 1850 to 565,529 in 1860.",
    "Spring Garden|PA": "A district next to Philadelphia; it became part of the city in 1854.",
    "Northern Liberties|PA": "A district next to Philadelphia; it became part of the city in 1854.",
    "Kensington|PA": "A mill district next to Philadelphia; it became part of the city in 1854.",
    "Southwark|PA": "A district next to Philadelphia; it became part of the city in 1854.",
    "Moyamensing|PA": "A district next to Philadelphia; it became part of the city in 1854.",
    "Allegheny|PA": "Allegheny City was across the river from Pittsburgh and joined it in 1907.",
    "Charlestown|MA": "Charlestown joined Boston in 1874.",
    "Roxbury|MA": "Roxbury joined Boston in 1868.",
    "Lafayette|LA": "Lafayette joined New Orleans in 1852 (it is not today's city of Lafayette, Louisiana).",
    "Chicago|IL": "Chicago grew faster than any big city in the world: railroads from every direction met there, and it became the center of the meatpacking, lumber, grain and steel trades. In 1890 about 4 in 10 Chicagoans were immigrants.",
    "New York|NY": "The country's largest city and busiest port. Ellis Island is in New York Harbor. In 1900 about 4 in 10 New Yorkers were born in another country.",
    "Lowell|MA": "One of America's first factory cities, built around water-powered textile mills.",
    "Fall River|MA": "A center of cotton textile mills that hired many English, Irish, French-Canadian and Portuguese workers.",
    "Detroit|MI": "The automobile industry made Detroit the fastest-growing big city of the 1910s: it more than doubled in ten years.",
    "Los Angeles|CA": "Railroads, oil, farming and the new movie industry made Los Angeles grow from 11,000 people in 1880 to over half a million in 1920.",
    "Pittsburgh|PA": "The center of the steel industry. Its mills drew many immigrants from Southern and Eastern Europe.",
    "Birmingham|AL": "Founded in 1871 near iron ore, coal and limestone, it became the South's steel city.",
    "Akron|OH": "The rubber and tire industry tripled Akron's population between 1910 and 1920.",
    "San Francisco|CA": "Grew from a village with the 1849 Gold Rush. The main port for immigrants from Asia.",
    "Denver|CO": "Grew with the Colorado gold and silver rushes and the railroads.",
    "Seattle|WA": "Grew with railroads, lumber and the 1897 Klondike Gold Rush in Canada and Alaska.",
    "Minneapolis|MN": "The flour-milling capital of the country, with many Scandinavian and German residents.",
    "Milwaukee|WI": "Known for its German neighborhoods, breweries and factories.",
    "St. Louis|MO": "A gateway to the West on the Mississippi River, with a large German population.",
    "Cincinnati|OH": "A river port and meatpacking center (\"Porkopolis\") with a large German population.",
    "New Orleans|LA": "The South's largest city and a major port, especially before the Civil War.",
  };

  function miniLine(values, labels, curIndex, fmtFn) {
    const W = 300, H = 110, L = 34, R = 16, T = 8, B = 18;
    const vals = values.map((v) => (v == null ? null : v));
    const max = Math.max(...vals.filter((v) => v != null), 1);
    const ticks = niceTicks(max, 3);
    const top = ticks[ticks.length - 1];
    const x = (j) => L + (j * (W - L - R)) / (values.length - 1);
    const y = (v) => T + (H - T - B) * (1 - v / top);
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "mini", role: "img" });
    for (const t of ticks) { s.append(svg("line", { x1: L, x2: W - R, y1: y(t), y2: y(t), class: "grid" }), svg("text", { x: L - 4, y: y(t) + 3, "text-anchor": "end" }, fmtFn(t))); }
    labels.forEach((lb, j) => { if (j % 2 === 0 || j === labels.length - 1) s.append(svg("text", { x: x(j), y: H - 4, "text-anchor": "middle" }, String(lb))); });
    let d = "";
    vals.forEach((v, j) => { if (v == null) return; d += (d && vals[j - 1] != null ? "L" : "M") + x(j) + "," + y(v); });
    s.append(svg("path", { d, class: "ln" }));
    vals.forEach((v, j) => { if (v != null) s.append(svg("circle", { cx: x(j), cy: y(v), r: j === curIndex ? 5 : 3, class: j === curIndex ? "dot now" : "dot" })); });
    return s;
  }
  function compareBar(label, v, us, max, fmtFn) {
    const row = el("div", "barrow");
    const bl = el("div", "bl");
    bl.append(el("span", null, label), el("b", null, fmtFn(v) + "  (U.S. " + fmtFn(us) + ")"));
    const tr = el("div", "btrack");
    const f = el("div", "bfill"); f.style.width = Math.min(100, (100 * (v || 0)) / max) + "%";
    const m = el("div", "bmark"); m.style.left = Math.min(100, (100 * us) / max) + "%"; m.title = "U.S. average";
    tr.append(f, m);
    row.append(bl, tr);
    return row;
  }
  function factList(pairs) {
    const dl = el("dl", "facts");
    for (const [k, v] of pairs) dl.append(el("dt", null, k), el("dd", null, v));
    return dl;
  }

  function renderInfo() {
    const box = clear($("info"));
    const i = idx(), y = S.year;
    const sel = S.sel;
    if (!sel) {
      box.append(el("h3", null, `The United States in ${y}`));
      box.append(el("p", "kind", "Click a state, city, port or center-of-population dot for details."));
      const di = decadeIndexFor(y);
      const ur = D.regionUrban.US[6 + i];
      const big = D.cities.filter((c) => c.rank[y] === 1)[0];
      box.append(factList([
        ["People counted", fmt(TOTAL[i])],
        ["Change since " + (i ? YEARS[i - 1] : 1840), i ? "+" + Math.round(100 * (TOTAL[i] / TOTAL[i - 1] - 1)) + "%" : "+" + Math.round(100 * (TOTAL[0] / ABBRS.reduce((s, a) => s + (D.states[a].pop1840 || 0), 0) - 1)) + "%"],
        ["States in the Union", String(ABBRS.filter((a) => X.statusOf(a, y).kind === "state").length)],
        ["Living in cities & towns", pct(ur)],
        ["Born in another country", pct(D.usFbPct[i])],
        [`Immigrants arriving in the ${D.decades[di]}s`, words(D.arrivalsTotal[di])],
        ["Cities over 100,000 people", String(D.cityCounts[y].over100k)],
        ["Largest city", big ? `${big.name} (${short(big.pop[y])})` : "—"],
      ]));
      box.append(miniLine(TOTAL, YEARS, i, short));
      box.append(el("p", "note muted", "U.S. population at each census (all states and territories shown on the map)."));
      return;
    }
    if (sel.type === "state") {
      const a = sel.id, s = D.states[a], st = X.statusOf(a, y);
      box.append(el("h3", null, s.name));
      box.append(el("p", "kind", `${y}: ${st.label} · ${REGION_NAME[s.region]}${s.admitted ? " · became a state in " + s.admitted : ""}`));
      if (s.pop[i] == null) {
        box.append(el("p", "note", a === "HI" && y < 1900 ? "Hawaii was not part of the United States yet, so it was not in the census." : "The census did not count this area in " + y + "."));
      } else {
        const g = V.growth(a, i, i - 1);
        const city = D.cities.filter((c) => c.st === a && c.rank[y]).sort((p, q) => q.pop[y] - p.pop[y])[0];
        const pairs = [
          ["Population", fmt(s.pop[i])],
          ["Rank among states", `#${rankOf(a, i)} of ${counted(i)}`],
          ["Growth since " + (i ? YEARS[i - 1] : 1840), g == null ? "—" : (g > 0 ? "+" : "") + Math.round(g) + "%"],
          ["Share of all Americans", pct(V.share(a, i), 2)],
          ["People per square mile", LAYER.density.lab(V.density(a, i)) + (V.density(a, i) < 2 ? " (frontier)" : "")],
        ];
        if (s.fb[i] != null) pairs.push(["Immigrants (born abroad)", "≈ " + fmt(V.fbnum(a, i))]);
        if (i <= 1 && s.enslaved[i]) pairs.push(["Enslaved people", fmt(s.enslaved[i]) + " (" + pct(V.enslaved(a, i)) + ")"]);
        if (city) pairs.push(["Largest big city", `${city.name} (${short(city.pop[y])})`]);
        box.append(factList(pairs));
        const bars = el("div", "bars");
        if (s.urban[i] != null) bars.append(compareBar("Urban", s.urban[i], D.regionUrban.US[6 + i], 100, (v) => pct(v)));
        if (s.fb[i] != null) bars.append(compareBar("Born abroad", s.fb[i], D.usFbPct[i], Math.max(45, s.fb[i]), (v) => pct(v)));
        box.append(bars);
      }
      box.append(miniLine(s.pop, YEARS, i, short));
      const groups = X.GROUPS.filter((g) => g.major.includes(a) || g.also.includes(a));
      if (groups.length) {
        box.append(el("p", "note", "Immigrant communities:"));
        const tags = el("div", "tags");
        groups.forEach((g) => {
          const t = el("button", "tag" + (g.major.includes(a) ? " major" : ""), g.name);
          t.title = g.major.includes(a) ? "A main area of settlement" : "A large community";
          t.addEventListener("click", () => { S.layer = "groups"; S.group = g.id; syncControls(); update(); });
          tags.append(t);
        });
        box.append(tags);
      }
      const btns = el("div", "btns");
      const add = el("button", "tbtn sm", S.cmp.includes(a) ? "✓ In Compare states" : "＋ Compare this state");
      add.disabled = S.cmp.includes(a);
      add.addEventListener("click", () => { if (S.cmp.length >= 6) S.cmp.shift(); S.cmp.push(a); setChart("compare"); renderInfo(); });
      const close = el("button", "tbtn sm", "✕ Back to U.S. summary");
      close.addEventListener("click", () => select(null));
      btns.append(add, close);
      box.append(btns);
      return;
    }
    if (sel.type === "city") {
      const c = D.cities.find((q) => q.name + "|" + q.st === sel.id);
      if (!c) { S.sel = null; renderInfo(); return; }
      box.append(el("h3", null, `${c.name}, ${D.states[c.st].name}`));
      box.append(el("p", "kind", c.pop[y] ? `${y}: #${c.rank[y]} largest city · ${fmt(c.pop[y])} people` : `Not among the 100 largest cities in ${y}`));
      const vals = YEARS.map((yy) => c.pop[yy] ?? null);
      box.append(miniLine(vals, YEARS, i, short));
      const first = YEARS.find((yy) => c.pop[yy]), last = [...YEARS].reverse().find((yy) => c.pop[yy]);
      if (first !== last) box.append(el("p", "note", `${fmt(c.pop[first])} people in ${first} → ${fmt(c.pop[last])} in ${last}` + (c.pop[last] > c.pop[first] ? ` (${(c.pop[last] / c.pop[first]).toFixed(1)} times as many).` : ".")));
      const note = CITY_NOTES[sel.id];
      if (note) box.append(el("p", "note", note));
      box.append(el("p", "note muted", "Gaps mean the place was not among the 100 largest cities (or had joined another city) that year."));
      const btns = el("div", "btns");
      const st = el("button", "tbtn sm", "Show " + D.states[c.st].name);
      st.addEventListener("click", () => select({ type: "state", id: c.st }));
      const close = el("button", "tbtn sm", "✕ Back to U.S. summary");
      close.addEventListener("click", () => select(null));
      btns.append(st, close);
      box.append(btns);
      return;
    }
    if (sel.type === "port") {
      const p = X.PORTS.find((q) => q.id === sel.id);
      box.append(el("h3", null, p.name), el("p", "kind", p.years), el("p", "note", p.text));
      const di = decadeIndexFor(y);
      box.append(el("p", "note muted", `In the ${D.decades[di]}s, ${words(D.arrivalsTotal[di])} immigrants arrived in the whole country.`));
      const close = el("button", "tbtn sm", "✕ Back to U.S. summary");
      close.addEventListener("click", () => select(null));
      box.append(close);
      return;
    }
    if (sel.type === "center") {
      const c = D.centers.find((q) => q.year === sel.id);
      const c0 = D.centers[0];
      box.append(el("h3", null, `Center of population, ${c.year}`), el("p", "kind", `${c.county} · ${c.where}`));
      box.append(el("p", "note", X.TERMS.find((t) => t[0] === "Center of population")[1]));
      if (c.year > c0.year) box.append(el("p", "note", `It had moved about ${Math.round(haversineMi(c0, c))} miles west since ${c0.year}, when it was near Baltimore, Maryland.`));
      const prev = D.centers[D.centers.indexOf(c) - 1];
      if (prev) box.append(el("p", "note muted", `Moved about ${Math.round(haversineMi(prev, c))} miles since ${prev.year}.`));
      const close = el("button", "tbtn sm", "✕ Back to U.S. summary");
      close.addEventListener("click", () => select(null));
      box.append(close);
    }
  }

  function select(sel) {
    S.sel = sel;
    renderMap();
    renderInfo();
    writeHash();
    if (sel && window.matchMedia("(max-width: 1000px)").matches) $("info").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // =====================================================================
  //  CONTROLS
  // =====================================================================
  const yearSeg = $("seg-year");
  for (const y of YEARS) {
    const b = el("button", null, String(y));
    b.dataset.y = y;
    b.addEventListener("click", () => setYear(y));
    b.addEventListener("keydown", (e) => {
      const j = yi(S.year);
      if (e.key === "ArrowRight" && j < YEARS.length - 1) { setYear(YEARS[j + 1]); yearSeg.children[j + 1].focus(); e.preventDefault(); }
      if (e.key === "ArrowLeft" && j > 0) { setYear(YEARS[j - 1]); yearSeg.children[j - 1].focus(); e.preventDefault(); }
    });
    yearSeg.append(b);
  }
  const layerSel = $("layer");
  let og = null, ogName = "";
  for (const l of X.LAYERS) {
    if (l.group !== ogName) { og = el("optgroup"); og.label = l.group; layerSel.append(og); ogName = l.group; }
    const o = el("option", null, l.name); o.value = l.id; og.append(o);
  }
  layerSel.addEventListener("change", () => { S.layer = layerSel.value; syncControls(); update(); });
  const groupSel = $("group");
  for (const g of X.GROUPS) { const o = el("option", null, g.name); o.value = g.id; groupSel.append(o); }
  groupSel.addEventListener("change", () => { S.group = groupSel.value; update(); });
  const sinceSel = $("growth-since");
  sinceSel.addEventListener("change", () => { S.since = sinceSel.value; update(); });
  function fillSince() {
    clear(sinceSel);
    const o = el("option", null, "the census before (" + (idx() ? YEARS[idx() - 1] : 1840) + ")"); o.value = "prev"; sinceSel.append(o);
    for (const y of YEARS) if (y < S.year - 10) { const q = el("option", null, String(y)); q.value = String(y); sinceSel.append(q); }
    if (S.since !== "prev" && !(+S.since < S.year - 10)) S.since = "prev";
    sinceSel.value = S.since;
  }
  function toggle(id, key) {
    const b = $(id);
    b.addEventListener("click", () => { S[key] = !S[key]; syncControls(); update(); });
  }
  toggle("ov-cities", "cities"); toggle("ov-arrows", "arrows"); toggle("ov-center", "center"); toggle("ov-labels", "labels");
  $("ov-cities-n").addEventListener("change", (e) => { S.citiesN = +e.target.value; update(); });

  function syncControls() {
    for (const b of yearSeg.children) b.setAttribute("aria-pressed", String(+b.dataset.y === S.year));
    layerSel.value = S.layer;
    groupSel.value = S.group;
    $("group-field").hidden = S.layer !== "groups";
    $("growth-field").hidden = S.layer !== "growth";
    fillSince();
    $("ov-cities").setAttribute("aria-pressed", String(S.cities));
    $("ov-cities-n").hidden = !S.cities;
    $("ov-cities-n").value = String(S.citiesN);
    $("ov-arrows").setAttribute("aria-pressed", String(S.arrows));
    $("ov-center").setAttribute("aria-pressed", String(S.center));
    $("ov-labels").setAttribute("aria-pressed", String(S.labels));
  }
  function setYear(y) {
    S.year = y;
    syncControls();
    update();
  }

  let playTimer = 0;
  const playBtn = $("play");
  function stopPlay() { clearInterval(playTimer); playTimer = 0; playBtn.textContent = "▶ Play"; playBtn.setAttribute("aria-label", "Play through the years"); }
  playBtn.addEventListener("click", () => {
    if (playTimer) { stopPlay(); return; }
    if (S.year === YEARS[YEARS.length - 1]) setYear(YEARS[0]);
    playBtn.textContent = "⏸ Pause"; playBtn.setAttribute("aria-label", "Pause");
    playTimer = setInterval(() => {
      const j = yi(S.year);
      if (j >= YEARS.length - 1) { stopPlay(); return; }
      setYear(YEARS[j + 1]);
      if (yi(S.year) >= YEARS.length - 1) stopPlay();
    }, 1700);
  });

  function update() {
    renderMap();
    renderInfo();
    renderChart();
    writeHash();
  }

  // =====================================================================
  //  CHART ENGINE
  // =====================================================================
  function chartTip(wrap) {
    let t = wrap.querySelector(".tooltip");
    if (!t) { t = el("div", "tooltip"); t.hidden = true; wrap.append(t); }
    return {
      show(e, nodes) {
        const box = wrap.getBoundingClientRect();
        clear(t).append(...nodes); t.hidden = false;
        const tw = t.offsetWidth, th = t.offsetHeight;
        let x = e.clientX - box.left + 14, y = e.clientY - box.top - th - 10;
        if (x + tw > box.width) x = e.clientX - box.left - tw - 14;
        if (y < 0) y = e.clientY - box.top + 16;
        t.style.left = Math.max(0, x) + "px"; t.style.top = y + "px";
      },
      hide() { t.hidden = true; },
    };
  }
  function tipRow(color, label, value, cls) {
    const r = el("div", "tr" + (cls ? " " + cls : ""));
    r.append(color ? swatch(color) : el("span"), el("span", null, label), el("span", "v", value));
    return r;
  }
  function widthOf(wrap) { return Math.max(300, Math.min(1400, wrap.clientWidth || 600)); }

  function legendRow(series, key, onChange, opts = {}) {
    const box = el("div", "clegend");
    const hidden = S.hidden[key] || (S.hidden[key] = new Set());
    for (const s of series) {
      const b = el("button");
      b.setAttribute("aria-pressed", String(!hidden.has(s.id)));
      if (opts.line) { const l = el("span", "lgline"); l.style.setProperty("--c", s.color); b.append(l); }
      else b.append(swatch(s.color));
      b.append(el("span", null, s.name));
      b.title = "Click to hide or show";
      b.addEventListener("click", () => { hidden.has(s.id) ? hidden.delete(s.id) : hidden.add(s.id); onChange(); });
      box.append(b);
    }
    return box;
  }

  // Stacked bars. opts: cats, series[{id,name,color,values}], share, fmt, hl, events, onSeg(id, ci), key, height
  function barChart(wrap, opts) {
    clear(wrap);
    const W = widthOf(wrap), H = opts.height || Math.round(Math.min(340, Math.max(230, W * 0.36)));
    const evRow = opts.events && opts.events.length ? 52 : 0;
    const L = 58, R = 10, T = 12, B = 26 + evRow;
    const hidden = S.hidden[opts.key] || new Set();
    const ser = opts.series.filter((s) => !hidden.has(s.id));
    const n = opts.cats.length;
    const totals = opts.cats.map((_, c) => ser.reduce((a, s) => a + (s.values[c] || 0), 0));
    const val = (s, c) => (opts.share ? (totals[c] ? (100 * (s.values[c] || 0)) / totals[c] : 0) : s.values[c] || 0);
    const max = opts.share ? 100 : Math.max(...totals, 1);
    const ticks = opts.share ? [0, 25, 50, 75, 100] : niceTicks(max, 5);
    const top = ticks[ticks.length - 1];
    const bw = (W - L - R) / n;
    const x = (c) => L + c * bw;
    const y = (v) => T + (H - T - B) * (1 - v / top);
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": opts.label || "" });
    const tt = chartTip(wrap);
    if (opts.hl != null) s.append(svg("rect", { x: x(opts.hl), y: T - 4, width: bw, height: H - T - B + 4, class: "colhl" }));
    for (const t of ticks) {
      s.append(svg("line", { x1: L, x2: W - R, y1: y(t), y2: y(t), class: t === 0 ? "base" : "grid" }));
      s.append(svg("text", { x: L - 6, y: y(t) + 4, "text-anchor": "end" }, opts.share ? t + "%" : opts.tick ? opts.tick(t) : short(t)));
    }
    const pad = Math.min(14, bw * 0.18);
    const step = Math.max(1, Math.ceil(n / Math.floor((W - L) / 46)));
    opts.cats.forEach((cat, c) => {
      if (c % step === 0 || c === n - 1) s.append(svg("text", { x: x(c) + bw / 2, y: H - B + 17, "text-anchor": "middle", class: c === opts.hl ? "cur" : null }, cat));
      let acc = 0;
      ser.forEach((se) => {
        const v = val(se, c);
        if (v <= 0) return;
        const y0 = y(acc), y1 = y(acc + v);
        acc += v;
        const h = Math.max(0, y0 - y1);
        const r = svg("rect", { x: x(c) + pad / 2, y: y1, width: Math.max(1, bw - pad), height: h, class: "bar", rx: h > 6 ? 2 : 0 });
        r.style.fill = se.color;
        if (opts.onSeg) r.style.cursor = "pointer";
        r.addEventListener("pointermove", (e) => {
          const raw = se.values[c] || 0;
          const rows = [el("div", "th", opts.tipTitle ? opts.tipTitle(c) : cat), tipRow(se.color, se.name, opts.fmt(raw))];
          rows.push(el("div", "tnote", `${pct((100 * raw) / (totals[c] || 1))} of ${opts.share ? "the groups shown" : "the total"}`));
          rows.push(tipRow(null, "Total shown", opts.fmt(totals[c]), "sum"));
          if (opts.onSeg) rows.push(el("div", "tnote", opts.segHint || "Click to see more"));
          tt.show(e, rows);
        });
        r.addEventListener("pointerleave", () => tt.hide());
        if (opts.onSeg) r.addEventListener("click", () => opts.onSeg(se.id, c));
        s.append(r);
      });
      // total label on top of each bar (only when there is room)
      if (!opts.share && bw > 38 && totals[c] > 0) s.append(svg("text", { x: x(c) + bw / 2, y: y(totals[c]) - 4, "text-anchor": "middle", class: "vlab" }, short(totals[c])));
    });
    if (evRow) {
      const lastX = [-1e9, -1e9];
      opts.events.forEach((ev, k) => {
        const ex = L + ev.x * bw;
        // two staggered rows so markers that are close together do not overlap
        const row = ex - lastX[0] >= 20 ? 0 : ex - lastX[1] >= 20 ? 1 : 0;
        lastX[row] = ex;
        const ey = H - 34 + row * 21;
        const g = svg("g", { class: "evb", tabindex: "0", role: "button", "aria-label": `${ev.ev.name} (${ev.ev.year})` });
        g.append(svg("circle", { cx: ex, cy: ey, r: 9 }), svg("text", { x: ex, y: ey + 4, "text-anchor": "middle" }, String(k + 1)));
        const showEv = (e) => {
          tt.show(e, [el("div", "th", `${k + 1}. ${ev.ev.name}`), el("div", "tnote", ev.ev.year + (ev.ev.end ? "–" + ev.ev.end : "")), el("div", null, ev.ev.text)]);
          document.querySelectorAll(".ev").forEach((d) => d.classList.toggle("hl", d.dataset.k === String(k)));
        };
        g.addEventListener("pointermove", showEv);
        g.addEventListener("focus", () => { const r = g.getBoundingClientRect(); showEv({ clientX: r.left + r.width / 2, clientY: r.top }); });
        g.addEventListener("pointerleave", () => tt.hide());
        g.addEventListener("blur", () => tt.hide());
        s.append(g);
      });
    }
    wrap.append(s);
  }

  // Line chart with crosshair. opts: xs, xlab, series[{id,name,color,values,dash}], fmt, tick, hlX, yMax, label, key, endLabels
  function lineChart(wrap, opts) {
    clear(wrap);
    const W = widthOf(wrap), H = opts.height || Math.round(Math.min(320, Math.max(220, W * 0.34)));
    const hidden = S.hidden[opts.key] || new Set();
    const ser = opts.series.filter((s) => !hidden.has(s.id));
    const endW = opts.endLabels ? Math.min(130, Math.max(...ser.map((s) => s.name.length), 4) * 7 + 12) : 12;
    const L = 58, R = endW, T = 14, B = 26;
    const all = ser.flatMap((s) => s.values.filter((v) => v != null));
    const minV = Math.min(0, ...all);
    const max = opts.yMax || Math.max(...all, 1);
    const ticks = niceTicks(max - Math.min(0, minV), 5).map((t) => t + Math.min(0, minV < 0 ? -niceTicks(-minV, 2)[1] : 0));
    const lo = Math.min(ticks[0], 0), hi = ticks[ticks.length - 1];
    const x0 = opts.xs[0], x1 = opts.xs[opts.xs.length - 1];
    const x = (v) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - R);
    const y = (v) => T + (H - T - B) * (1 - (v - lo) / (hi - lo || 1));
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": opts.label || "" });
    for (const t of ticks) {
      s.append(svg("line", { x1: L, x2: W - R, y1: y(t), y2: y(t), class: t === 0 ? "base" : "grid" }));
      s.append(svg("text", { x: L - 6, y: y(t) + 4, "text-anchor": "end" }, opts.tick ? opts.tick(t) : short(t)));
    }
    const step = Math.max(1, Math.ceil(opts.xs.length / Math.floor((W - L - R) / 44)));
    opts.xs.forEach((v, j) => { if (j % step === 0 || j === opts.xs.length - 1) s.append(svg("text", { x: x(v), y: H - 8, "text-anchor": "middle", class: v === opts.hlX ? "cur" : null }, opts.xlab ? opts.xlab(v) : String(v))); });
    if (opts.hlX != null && opts.xs.includes(opts.hlX)) s.append(svg("line", { x1: x(opts.hlX), x2: x(opts.hlX), y1: T, y2: H - B, class: "grid", "stroke-dasharray": "3 3" }));
    const ends = [];
    for (const se of ser) {
      let d = "";
      se.values.forEach((v, j) => { if (v == null) return; d += (d && se.values[j - 1] != null ? "L" : "M") + x(opts.xs[j]).toFixed(1) + "," + y(v).toFixed(1); });
      const p = svg("path", { d, class: "ln" }); p.style.stroke = se.color;
      if (se.dash) p.setAttribute("stroke-dasharray", "6 4");
      s.append(p);
      se.values.forEach((v, j) => {
        if (v == null || opts.xs.length > 30) return;
        const c = svg("circle", { cx: x(opts.xs[j]), cy: y(v), r: opts.xs[j] === opts.hlX ? 4.5 : 3, class: "dot" }); c.style.fill = se.color; s.append(c);
      });
      const lastJ = se.values.map((v, j) => (v == null ? -1 : j)).filter((j) => j >= 0).pop();
      if (opts.endLabels && lastJ != null) ends.push({ y: y(se.values[lastJ]), x: x(opts.xs[lastJ]), name: se.name });
    }
    // spread end labels so they don't collide
    ends.sort((a, b) => a.y - b.y);
    for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 13) ends[k].y = ends[k - 1].y + 13;
    for (const e of ends) s.append(svg("text", { x: e.x + 7, y: e.y + 4, class: "endlab" }, e.name));
    // crosshair
    const xh = svg("line", { y1: T, y2: H - B, class: "xh" }); xh.style.display = "none"; s.append(xh);
    const hit = svg("rect", { x: L, y: T, width: W - L - R, height: H - T - B, class: "hit" });
    const tt = chartTip(wrap);
    hit.addEventListener("pointermove", (e) => {
      const r = s.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      let best = 0;
      opts.xs.forEach((v, j) => { if (Math.abs(x(v) - px) < Math.abs(x(opts.xs[best]) - px)) best = j; });
      xh.setAttribute("x1", x(opts.xs[best])); xh.setAttribute("x2", x(opts.xs[best])); xh.style.display = "";
      const rows = [el("div", "th", opts.xlab ? opts.xlab(opts.xs[best]) : String(opts.xs[best]))];
      [...ser].sort((a, b) => (b.values[best] ?? -1e18) - (a.values[best] ?? -1e18)).forEach((se) => rows.push(tipRow(se.color, se.name, se.values[best] == null ? "—" : opts.fmt(se.values[best]))));
      if (opts.tipNote) { const n = opts.tipNote(best); if (n) rows.push(el("div", "tnote", n)); }
      tt.show(e, rows);
    });
    hit.addEventListener("pointerleave", () => { tt.hide(); xh.style.display = "none"; });
    s.append(hit);
    wrap.append(s);
  }

  // Horizontal bars. items: [{label, value, color, onClick, note}]
  function hbarChart(wrap, items, opts) {
    clear(wrap);
    const W = widthOf(wrap), rowH = 24, L = Math.min(170, W * 0.38), R = 64, T = 4;
    const H = T + items.length * rowH + 4;
    const max = Math.max(...items.map((d) => Math.abs(d.value)), 1);
    const s = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": opts.label || "" });
    const tt = chartTip(wrap);
    items.forEach((d, k) => {
      const yy = T + k * rowH;
      s.append(svg("text", { x: L - 8, y: yy + 16, "text-anchor": "end", class: "vlab" }, d.label));
      const w = Math.max(2, ((W - L - R) * Math.max(0, d.value)) / max);
      const r = svg("rect", { x: L, y: yy + 3, width: w, height: rowH - 7, rx: 3, class: "bar" });
      r.style.fill = d.color;
      if (d.onClick) { r.style.cursor = "pointer"; r.addEventListener("click", d.onClick); }
      r.addEventListener("pointermove", (e) => tt.show(e, [el("div", "th", d.label), el("div", "big", opts.full(d.value)), d.note ? el("div", "tnote", d.note) : el("span")]));
      r.addEventListener("pointerleave", () => tt.hide());
      s.append(r, svg("text", { x: L + w + 6, y: yy + 16, class: "vlab" }, opts.fmt(d.value)));
    });
    wrap.append(s);
  }

  function card(title, sub) {
    const c = el("div", "card");
    const h = el("div", "cardhead");
    const hd = el("div");
    hd.append(el("h2", null, title));
    if (sub) hd.append(el("p", "sub", sub));
    h.append(hd);
    c.append(h);
    return c;
  }
  function seg(options, value, onPick, label) {
    const g = el("div", "seg small");
    g.setAttribute("role", "group");
    if (label) g.setAttribute("aria-label", label);
    for (const [v, t] of options) {
      const b = el("button", null, t);
      b.setAttribute("aria-pressed", String(v === value));
      b.addEventListener("click", () => onPick(v));
      g.append(b);
    }
    return g;
  }
  function labeled(text, node) { const f = el("div", "field"); f.append(el("span", "flabel", text), node); return f; }
  function tiles(list) {
    const t = el("div", "tiles");
    for (const [l, v, n] of list) { const d = el("div", "tile"); d.append(el("div", "tl", l), el("div", "tv", v), el("div", "tn", n || "")); t.append(d); }
    return t;
  }

  // =====================================================================
  //  CHART TABS
  // =====================================================================
  const panel = $("chartpanel");
  function setChart(c) {
    S.chart = c;
    for (const b of document.querySelectorAll(".viewtabs [role=tab]")) b.setAttribute("aria-selected", String(b.dataset.chart === c));
    panel.setAttribute("aria-labelledby", "tab-" + c);
    renderChart();
    writeHash();
  }
  for (const b of document.querySelectorAll(".viewtabs [role=tab]")) {
    b.addEventListener("click", () => setChart(b.dataset.chart));
    b.addEventListener("keydown", (e) => {
      const tabs = [...document.querySelectorAll(".viewtabs [role=tab]")];
      const k = tabs.indexOf(b);
      if (e.key === "ArrowRight") { tabs[(k + 1) % tabs.length].focus(); tabs[(k + 1) % tabs.length].click(); }
      if (e.key === "ArrowLeft") { tabs[(k - 1 + tabs.length) % tabs.length].focus(); tabs[(k - 1 + tabs.length) % tabs.length].click(); }
    });
  }
  function renderChart() {
    clear(panel);
    ({ arrivals: chartArrivals, stock: chartStock, cities: chartCities, west: chartWest, compare: chartCompare, table: chartTable })[S.chart]();
  }

  const DRILLS = [["all", "All regions"], ["nw", "N. & W. Europe"], ["se", "S. & E. Europe"], ["asia", "Asia"], ["americas", "The Americas"]];
  function originSeries(group, valuesOf) {
    if (group === "all") return X.REGIONS.map((r) => ({ id: r.id, name: r.name, color: REGION_SLOT[r.id], values: valuesOf(r.members) }));
    const members = group === "americas" ? ["canada", "mexico", "caribbean", "otheram"] : X.REGIONS.find((r) => r.id === group).members;
    return members.map((m, k) => ({ id: m, name: X.ORIGINS[m].name, color: SLOTS[k], values: valuesOf([m]) }));
  }
  const normGroup = (g) => (g === "canada" || g === "latam" ? "americas" : g === "other" ? "all" : DRILLS.some((d) => d[0] === g) ? g : "all");

  function chartArrivals() {
    S.arrGroup = normGroup(S.arrGroup);
    const di = decadeIndexFor(S.year);
    const dec = D.decades[di];
    const total = D.arrivalsTotal[di];
    const allSrc = ORIGIN_KEYS.filter((k) => k !== "other").map((k) => [k, arrivalsOf(k, di)]).sort((a, b) => b[1] - a[1]);
    const europe = ["nw", "se"].reduce((a, r) => a + regionArrivals(r, di), 0);
    panel.append(tiles([
      [`Immigrants arriving in the ${dec}s`, words(total), "the ten years before the " + S.year + " census"],
      ["Biggest source that decade", X.ORIGINS[allSrc[0][0]].name, fmt(allSrc[0][1]) + " people"],
      ["From Europe", pct((100 * europe) / total, 0), "of that decade's arrivals"],
      ["All arrivals, 1820–1929", words(D.arrivalsTotal.reduce((a, b) => a + b, 0)), "in 110 years"],
    ]));
    const c = card("Where immigrants came from, decade by decade", "People who arrived to live in the U.S., by the country they left. Click a color to see the countries in that region. The shaded column matches the map year.");
    const tools = el("div", "charttools");
    tools.append(labeled("Show", seg(DRILLS, S.arrGroup, (v) => { S.arrGroup = v; renderChart(); writeHash(); }, "Which origins")));
    tools.append(labeled("Numbers", seg([["num", "Number of people"], ["share", "Share of each decade %"]], S.arrMeasure, (v) => { S.arrMeasure = v; renderChart(); writeHash(); }, "Numbers or share")));
    c.append(tools);
    const key = "arr-" + S.arrGroup;
    const series = originSeries(S.arrGroup, (ms) => D.decades.map((_, k) => ms.reduce((a, m) => a + arrivalsOf(m, k), 0)));
    c.append(legendRow(series, key, renderChart));
    const wrap = el("div", "chartwrap");
    c.append(wrap);
    const events = X.EVENTS.filter((e) => e.year >= 1820 && e.year < 1930).map((e) => ({ x: (e.year - 1820 + 0.5) / 10, ev: e }));
    panel.append(c);
    barChart(wrap, {
      cats: D.decades.map(decLabel), series, share: S.arrMeasure === "share", fmt, hl: di, key, events,
      label: "Stacked bar chart of immigrant arrivals by decade and origin, 1820s to 1920s",
      onSeg: S.arrGroup === "all" ? (id) => { if (id !== "other") { S.arrGroup = normGroup(id); renderChart(); writeHash(); } } : null,
      segHint: "Click to see the countries in this region",
    });
    const ins = el("p", "insight");
    const top3 = allSrc.slice(0, 3).map(([k, v]) => `${X.ORIGINS[k].name} (${short(v)})`).join(", ");
    ins.textContent = `In the ${dec}s, about ${words(total)} immigrants arrived, roughly ${short(total / 10)} a year. The biggest sources were ${top3}.` +
      (S.arrGroup !== "all" ? " " + seriesNotes(S.arrGroup) : "");
    c.append(ins);
    const evs = el("div", "events");
    evs.append(el("h3", null, "Key events"));
    events.forEach((e, k) => {
      const d = el("div", "ev"); d.dataset.k = String(k);
      const t = el("span", "t"); t.append(el("b", null, e.ev.name + ". "), document.createTextNode(e.ev.text));
      d.append(el("span", "n", String(k + 1)), el("span", "d", e.ev.year + (e.ev.end ? "–" + String(e.ev.end).slice(2) : "")), t);
      evs.append(d);
    });
    c.append(evs);

    const c2 = card("Arrivals in single years", "Immigrants arriving in every fifth year (official yearly totals). Years in between had their own ups and downs: the record was 1,285,349 in 1907.");
    const w2 = el("div", "chartwrap");
    c2.append(w2);
    panel.append(c2);
    const ys = Object.keys(D.annual).map(Number);
    lineChart(w2, { xs: ys, series: [{ id: "a", name: "Arrivals", color: "var(--c1)", values: ys.map((y) => D.annual[y]) }], fmt, key: "annual", label: "Line graph of immigrants arriving per year, every fifth year 1820 to 1930",
      tipNote: (j) => { const ev = X.EVENTS.filter((e) => Math.abs(e.year - ys[j]) <= 2); return ev.length ? ev.map((e) => e.name).join("; ") : ""; } });
  }
  function seriesNotes(group) {
    const notes = (group === "americas" ? ["canada", "mexico", "caribbean", "otheram"] : X.REGIONS.find((r) => r.id === group).members).map((m) => X.ORIGINS[m]).filter((o) => o.note).map((o) => `${o.name}: ${o.note.replace(/\.$/, "")}.`);
    return notes.join(" ");
  }

  function chartStock() {
    S.stockGroup = normGroup(S.stockGroup);
    const i = idx();
    const allSrc = ORIGIN_KEYS.filter((k) => k !== "other").map((k) => [k, D.stock[k][i]]).sort((a, b) => b[1] - a[1]);
    panel.append(tiles([
      [`Immigrants living in the U.S., ${S.year}`, words(D.stockTotal[i]), "people born in another country"],
      ["Share of all Americans", pct(D.usFbPct[i]), "were born in another country"],
      ["Most common birthplace", X.ORIGINS[allSrc[0][0]].name, fmt(allSrc[0][1]) + " people"],
      ["Second most common", X.ORIGINS[allSrc[1][0]].name, fmt(allSrc[1][1]) + " people"],
    ]));
    const c = card("Immigrants living in the United States, by birthplace", "The census count of everyone born in another country, at each census. People who arrived and later died or went home are no longer counted.");
    const tools = el("div", "charttools");
    tools.append(labeled("Show", seg(DRILLS, S.stockGroup, (v) => { S.stockGroup = v; renderChart(); writeHash(); }, "Which birthplaces")));
    tools.append(labeled("Numbers", seg([["num", "Number of people"], ["share", "Share %"]], S.stockMeasure, (v) => { S.stockMeasure = v; renderChart(); writeHash(); }, "Numbers or share")));
    c.append(tools);
    const key = "stock-" + S.stockGroup;
    const series = originSeries(S.stockGroup, (ms) => YEARS.map((_, k) => ms.reduce((a, m) => a + D.stock[m][k], 0)));
    c.append(legendRow(series, key, renderChart));
    const wrap = el("div", "chartwrap");
    c.append(wrap);
    panel.append(c);
    barChart(wrap, { cats: YEARS.map(String), series, share: S.stockMeasure === "share", fmt, hl: i, key,
      label: "Stacked bar chart of the foreign-born population by birthplace at each census, 1850 to 1920",
      onSeg: S.stockGroup === "all" ? (id) => { if (id !== "other") { S.stockGroup = normGroup(id); renderChart(); writeHash(); } } : null,
      segHint: "Click to see the countries in this region" });
    const ins = el("p", "insight");
    const nw = X.REGIONS[0].members.reduce((a, m) => a + D.stock[m][i], 0), se = X.REGIONS[1].members.reduce((a, m) => a + D.stock[m][i], 0);
    ins.textContent = `In ${S.year}, ${pct((100 * nw) / D.stockTotal[i], 0)} of immigrants living here were born in Northern and Western Europe and ${pct((100 * se) / D.stockTotal[i], 0)} in Southern and Eastern Europe.` + (S.stockGroup !== "all" ? " " + seriesNotes(S.stockGroup) : "");
    c.append(ins);
    const c2 = card("Immigrants as a share of all Americans", "Percent of the whole population born in another country. It stayed around 13–15% from 1860 to 1920 because the U.S.-born population grew quickly too.");
    const w2 = el("div", "chartwrap");
    c2.append(w2);
    panel.append(c2);
    lineChart(w2, { xs: YEARS, series: [{ id: "fb", name: "Born abroad", color: "var(--c1)", values: D.usFbPct }], fmt: (v) => pct(v), tick: (v) => v + "%", hlX: S.year, yMax: 20, key: "fbpct", label: "Line graph of the foreign-born share of the U.S. population" });
  }

  function chartCities() {
    const i = idx(), y = S.year;
    const cc = D.cityCounts[y];
    const list = D.cities.filter((c) => c.rank[y]).sort((a, b) => a.rank[y] - b.rank[y]);
    panel.append(tiles([
      ["Living in cities & towns", pct(D.regionUrban.US[6 + i]), `of Americans in ${y} (${pct(D.regionUrban.US[6])} in 1850)`],
      ["Cities over 100,000", String(cc.over100k), cc.over1m ? `${cc.over1m} over 1 million` : "none over 1 million yet"],
      ["Largest city", list[0].name, fmt(list[0].pop[y]) + " people"],
      ["Fastest-growing big city", (() => { if (!i) return "—"; const g = list.filter((c) => c.rank[y] <= 50 && c.pop[YEARS[i - 1]]).map((c) => [c, c.pop[y] / c.pop[YEARS[i - 1]]]).sort((a, b) => b[1] - a[1])[0]; return g ? g[0].name : "—"; })(), i ? `among the top 50, since ${YEARS[i - 1]}` : ""],
    ]));
    const two = el("div", "two");
    const c1 = card(`The 15 largest cities in ${y}`, "Colored by region. Click a bar to find the city on the map.");
    const regs = ["NE", "MW", "S", "W"];
    const lg = el("div", "clegend");
    regs.forEach((r) => { const s = el("span", "lgitem"); s.append(swatch(REGION_COLOR[r]), el("span", null, REGION_NAME[r])); lg.append(s); });
    c1.append(lg);
    const w1 = el("div", "chartwrap");
    c1.append(w1);
    const c2 = card("Cities over 100,000 people", "Number of cities at each census with at least 100,000 people.");
    const w2 = el("div", "chartwrap");
    c2.append(w2);
    two.append(c1, c2);
    const c3 = card("Living in cities & towns, by region", "Percent of people living in a place of 2,500 or more, 1790–1920. The dashed line is the whole country.");
    const series = [{ id: "US", name: "United States", color: "var(--text)", dash: true, values: D.regionUrban.US }].concat(regs.map((r) => ({ id: r, name: REGION_NAME[r], color: REGION_COLOR[r], values: D.regionUrban[r] })));
    c3.append(legendRow(series, "urban", renderChart, { line: true }));
    const w3 = el("div", "chartwrap");
    c3.append(w3);
    panel.append(c3, two);
    lineChart(w3, { xs: [1790, 1800, 1810, 1820, 1830, 1840, ...YEARS], series, fmt: (v) => pct(v), tick: (v) => v + "%", hlX: y, yMax: 80, key: "urban", endLabels: true, label: "Line graph of urban share by region, 1790 to 1920" });
    hbarChart(w1, list.slice(0, 15).map((c) => ({
      label: c.name, value: c.pop[y], color: REGION_COLOR[D.states[c.st].region], note: `${D.states[c.st].name} · #${c.rank[y]}`,
      onClick: () => { S.cities = true; if (c.rank[y] > S.citiesN) S.citiesN = c.rank[y] <= 25 ? 25 : 50; syncControls(); select({ type: "city", id: c.name + "|" + c.st }); $("map-title").parentElement.scrollIntoView({ behavior: "smooth" }); },
    })), { fmt: short, full: (v) => fmt(v) + " people", label: "Bar chart of the 15 largest cities" });
    barChart(w2, { cats: YEARS.map(String), series: [{ id: "n", name: "Cities over 100,000", color: "var(--c1)", values: YEARS.map((yy) => D.cityCounts[yy].over100k) }], fmt: String, tick: String, hl: i, key: "c100", height: 240, label: "Bar chart of the number of cities over 100,000" });
    const ins = el("p", "insight");
    ins.textContent = "Factories, railroads and immigrants built America's cities. In 1850 only 6 cities had 100,000 people; by 1920 there were 68, and 1920 was the first census in which most Americans lived in cities and towns.";
    c3.append(ins);
  }

  function chartWest() {
    const i = idx(), y = S.year;
    const regs = ["NE", "MW", "S", "W"];
    const regPop = (r, k) => ABBRS.filter((a) => D.states[a].region === r).reduce((s, a) => s + (D.states[a].pop[k] || 0), 0);
    const west = (k) => (100 * regPop("W", k)) / TOTAL[k];
    const c0 = D.centers.find((c) => c.year === 1850), cy = D.centers.find((c) => c.year === y);
    panel.append(tiles([
      ["Living in the West", pct(west(i)), `in ${y} (${pct(west(0))} in 1850)`],
      ["Living in the Midwest", pct((100 * regPop("MW", i)) / TOTAL[i]), `in ${y} (${pct((100 * regPop("MW", 0)) / TOTAL[0])} in 1850)`],
      ["Center of population", cy.county.replace(" County", " Co."), y > 1850 ? `about ${Math.round(haversineMi(c0, cy))} miles west of 1850` : "near Parkersburg, (West) Virginia"],
      ["Frontier states", String(ABBRS.filter((a) => D.states[a].pop[i] != null && V.density(a, i) < 2 && !["AK"].includes(a)).length), "with under 2 people per sq. mile (whole-state average)"],
    ]));
    const c1 = card("Where Americans lived, by region", "Each region's share of the whole population at each census. Regions are the Census Bureau's: the West is everything from the Rockies to the Pacific.");
    const tools = el("div", "charttools");
    tools.append(labeled("Numbers", seg([["share", "Share %"], ["num", "Number of people"]], S.westMeasure, (v) => { S.westMeasure = v; renderChart(); writeHash(); }, "Share or number")));
    c1.append(tools);
    const series = regs.map((r) => ({ id: r, name: REGION_NAME[r], color: REGION_COLOR[r], values: YEARS.map((_, k) => regPop(r, k)) }));
    c1.append(legendRow(series, "west", renderChart));
    const w1 = el("div", "chartwrap");
    c1.append(w1);
    panel.append(c1);
    barChart(w1, { cats: YEARS.map(String), series, share: S.westMeasure === "share", fmt, hl: i, key: "west", label: "Stacked bar chart of population by region at each census" });

    const two = el("div", "two");
    const from = i ? YEARS[i - 1] : 1840;
    const c2 = card(`Fastest-growing states, ${from}–${y}`, "Percent growth. Small populations can grow by huge percents.");
    const c3 = card(`Biggest gains in people, ${from}–${y}`, "How many more people each state had.");
    const w2 = el("div", "chartwrap"), w3 = el("div", "chartwrap");
    c2.append(w2); c3.append(w3);
    two.append(c2, c3);
    panel.append(two);
    const prevPop = (a) => (i ? D.states[a].pop[i - 1] : D.states[a].pop1840);
    const rows = ABBRS.filter((a) => D.states[a].pop[i] != null && prevPop(a)).map((a) => ({ a, g: 100 * (D.states[a].pop[i] / prevPop(a) - 1), n: D.states[a].pop[i] - prevPop(a) }));
    const go = (a) => () => { select({ type: "state", id: a }); $("map-title").parentElement.scrollIntoView({ behavior: "smooth" }); };
    hbarChart(w2, rows.sort((p, q) => q.g - p.g).slice(0, 10).map((r) => ({ label: D.states[r.a].name, value: r.g, color: REGION_COLOR[D.states[r.a].region], note: `${fmt(prevPop(r.a))} → ${fmt(D.states[r.a].pop[i])}`, onClick: go(r.a) })),
      { fmt: (v) => "+" + fmt(v) + "%", full: (v) => "+" + v.toFixed(0) + "%", label: "Fastest-growing states" });
    hbarChart(w3, rows.sort((p, q) => q.n - p.n).slice(0, 10).map((r) => ({ label: D.states[r.a].name, value: r.n, color: REGION_COLOR[D.states[r.a].region], note: `${fmt(prevPop(r.a))} → ${fmt(D.states[r.a].pop[i])}`, onClick: go(r.a) })),
      { fmt: (v) => "+" + short(v), full: (v) => "+" + fmt(v) + " people", label: "States with the biggest gains" });
    const lg = el("div", "clegend");
    regs.forEach((r) => { const s = el("span", "lgitem"); s.append(swatch(REGION_COLOR[r]), el("span", null, REGION_NAME[r])); lg.append(s); });
    two.before(lg);

    const c4 = card("How far west the center of population moved", "Miles from where it was in 1790 (near Baltimore). Turn on ⊕ Center of population to see it on the map.");
    const w4 = el("div", "chartwrap");
    c4.append(w4);
    panel.append(c4);
    lineChart(w4, { xs: D.centers.map((c) => c.year), series: [{ id: "c", name: "Miles west", color: "var(--center)", values: D.centers.map((c) => haversineMi(D.centers[0], c)) }],
      fmt: (v) => fmt(v) + " miles", tick: String, hlX: y, key: "center", label: "Line graph of the distance the center of population moved west",
      tipNote: (j) => D.centers[j].county });
    const ins = el("p", "insight");
    ins.textContent = "Railroads, the Homestead Act, gold and silver rushes, and the forced removal of Native nations opened the West to settlers. Still, the center of population moved only about 4 to 5 miles a year, because the East and Midwest kept growing too, fed by immigrants and growing cities.";
    c4.append(ins);
  }

  const CMP_MEASURES = [["pop", "Population"], ["density", "People per sq. mile"], ["share", "Share of all Americans %"], ["urban", "Urban %"], ["fbpct", "Born abroad %"], ["fbnum", "Immigrants (≈ number)"], ["growth", "Growth since previous census %"]];
  const cmpColor = {};
  function colorForCmp(a) {
    if (!cmpColor[a]) {
      const used = new Set(S.cmp.filter((b) => b !== a && cmpColor[b]).map((b) => cmpColor[b]));
      cmpColor[a] = SLOTS.slice(0, 6).find((c) => !used.has(c)) || SLOTS[0];
    }
    return cmpColor[a];
  }
  function chartCompare() {
    const c = card("Compare states", "Put up to six states on one graph. Click a state on the map and use ＋ Compare this state, or pick one here.");
    const tools = el("div", "charttools");
    const chips = el("div", "statechips");
    for (const a of Object.keys(cmpColor)) if (!S.cmp.includes(a)) delete cmpColor[a];
    S.cmp.forEach((a) => {
      const ch = el("span", "statechip");
      ch.append(swatch(colorForCmp(a)), el("span", null, D.states[a].name));
      const rm = el("button", null, "×"); rm.setAttribute("aria-label", "Remove " + D.states[a].name);
      rm.addEventListener("click", () => { S.cmp = S.cmp.filter((b) => b !== a); renderChart(); renderInfo(); writeHash(); });
      ch.append(rm);
      chips.append(ch);
    });
    const add = el("select");
    add.append(el("option", null, "＋ Add a state…"));
    ABBRS.filter((a) => !S.cmp.includes(a)).forEach((a) => { const o = el("option", null, D.states[a].name); o.value = a; add.append(o); });
    add.disabled = S.cmp.length >= 6;
    add.setAttribute("aria-label", "Add a state");
    add.addEventListener("change", () => { if (D.states[add.value]) { S.cmp.push(add.value); renderChart(); renderInfo(); writeHash(); } });
    chips.append(add);
    const ms = el("select");
    CMP_MEASURES.forEach(([v, t]) => { const o = el("option", null, t); o.value = v; ms.append(o); });
    ms.value = S.cmpMeasure;
    ms.addEventListener("change", () => { S.cmpMeasure = ms.value; renderChart(); writeHash(); });
    tools.append(labeled("States", chips), labeled("Measure", ms));
    c.append(tools);
    const presets = el("div", "chips");
    presets.append(el("span", "flabel", "Try:"));
    [["Factory North vs. Cotton South", ["MA", "PA", "SC", "MS"], "urban"], ["Moving west", ["OH", "IL", "KS", "CO", "CA", "WA"], "pop"],
      ["Immigrant states", ["NY", "WI", "MN", "MA", "TX", "GA"], "fbpct"], ["The Great Plains", ["KS", "NE", "ND", "SD", "OK"], "pop"]].forEach(([t, st, m]) => {
      const b = el("button", "chip", t);
      b.addEventListener("click", () => { S.cmp = st.slice(); S.cmpMeasure = m; renderChart(); renderInfo(); writeHash(); });
      presets.append(b);
    });
    c.append(presets);
    const wrap = el("div", "chartwrap");
    c.append(wrap);
    panel.append(c);
    if (!S.cmp.length) { wrap.append(el("p", "hint", "Add a state to start.")); return; }
    const m = S.cmpMeasure;
    const fn = m === "growth" ? (a, k) => (k ? V.growth(a, k, k - 1) : V.growth(a, 0, -1)) : V[m];
    const L = { pop: LAYER.pop, density: LAYER.density, share: LAYER.share, urban: LAYER.urban, fbpct: LAYER.fbpct, fbnum: LAYER.fbnum, growth: LAYER.growth }[m];
    const series = S.cmp.map((a) => ({ id: a, name: D.states[a].name, color: colorForCmp(a), values: YEARS.map((_, k) => fn(a, k)) }));
    lineChart(wrap, { xs: YEARS, series, fmt: L.full, tick: L.tick, hlX: S.year, key: "cmp", endLabels: true, label: "Line graph comparing states" });
    c.append(el("p", "hint", m === "growth" ? "Growth for 1850 is since 1840. Missing points mean the area was not counted." : "Missing points mean the area was not counted that year."));
  }

  function chartTable() {
    const i = idx(), y = S.year;
    const c = card(`Every state in ${y}`, "Click a column heading to sort, or a row to see the state on the map. ≈ means an estimate.");
    const cols = [
      ["name", "State", (a) => D.states[a].name, (a) => D.states[a].name],
      ["status", "Status", (a) => X.statusOf(a, y).kind, (a) => ({ state: "State", territory: "Territory", unorganized: "Unorganized", foreign: "Not U.S.", district: "District" })[X.statusOf(a, y).kind]],
      ["pop", "Population", (a) => V.pop(a, i), (a) => fmt(V.pop(a, i))],
      ["growth", "Growth since " + (i ? YEARS[i - 1] : 1840), (a) => V.growth(a, i, i - 1), (a) => { const g = V.growth(a, i, i - 1); return g == null ? "—" : (g > 0 ? "+" : "") + g.toFixed(0) + "%"; }],
      ["share", "Share of U.S.", (a) => V.share(a, i), (a) => pct(V.share(a, i), 2)],
      ["density", "Per sq. mile ≈", (a) => V.density(a, i), (a) => (V.density(a, i) == null ? "—" : LAYER.density.lab(V.density(a, i)))],
      ["urban", "Urban %", (a) => V.urban(a, i), (a) => pct(V.urban(a, i))],
      ["fbpct", "Born abroad %", (a) => V.fbpct(a, i), (a) => pct(V.fbpct(a, i))],
      ["fbnum", "Immigrants ≈", (a) => V.fbnum(a, i), (a) => fmt(V.fbnum(a, i))],
    ];
    if (i <= 1) cols.push(["enslaved", "Enslaved", (a) => (D.states[a].pop[i] ? D.states[a].enslaved[i] || 0 : null), (a) => (D.states[a].pop[i] ? fmt(D.states[a].enslaved[i] || 0) : "—")]);
    if (!cols.some((col) => col[0] === S.sort.key)) S.sort = { key: "pop", dir: -1 };
    const col = cols.find((q) => q[0] === S.sort.key);
    const rows = ABBRS.slice().sort((a, b) => {
      const va = col[2](a), vb = col[2](b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      return (typeof va === "string" ? va.localeCompare(vb) : va - vb) * S.sort.dir;
    });
    const tw = el("div", "tablewrap");
    const t = el("table");
    const thead = el("thead"), tr = el("tr");
    for (const [k, label] of cols) {
      const th = el("th");
      th.setAttribute("aria-sort", S.sort.key === k ? (S.sort.dir > 0 ? "ascending" : "descending") : "none");
      const b = el("button", null, label + (S.sort.key === k ? (S.sort.dir > 0 ? " ▲" : " ▼") : ""));
      b.addEventListener("click", () => { S.sort = { key: k, dir: S.sort.key === k ? -S.sort.dir : k === "name" || k === "status" ? 1 : -1 }; renderChart(); });
      th.append(b); tr.append(th);
    }
    thead.append(tr); t.append(thead);
    const tb = el("tbody");
    for (const a of rows) {
      const r = el("tr");
      cols.forEach(([, , raw, show], k) => { const td = el("td", raw(a) == null ? "na" : null, show(a)); r.append(td); });
      r.addEventListener("click", () => { select({ type: "state", id: a }); $("map-title").parentElement.scrollIntoView({ behavior: "smooth" }); });
      tb.append(r);
    }
    const tot = el("tr", "tot");
    const ui = D.regionUrban.US[6 + i];
    [["United States"], [""], [fmt(TOTAL[i])], [i ? "+" + Math.round(100 * (TOTAL[i] / TOTAL[i - 1] - 1)) + "%" : ""], ["100%"], [""], [pct(ui)], [pct(D.usFbPct[i])], [fmt(D.stockTotal[i])]].concat(i <= 1 ? [[fmt(ABBRS.reduce((s, a) => s + (D.states[a].enslaved[i] || 0), 0))]] : []).forEach(([v]) => tot.append(el("td", null, v)));
    tb.append(tot);
    t.append(tb);
    tw.append(t);
    c.append(tw);
    panel.append(c);
  }

  // =====================================================================
  //  DIALOGS, STUDY GUIDE, QUIZ, FACTS, THEME
  // =====================================================================
  function openDlg(id) { const d = $(id); if (!d.open) d.showModal(); }
  $("btn-help").addEventListener("click", () => openDlg("help"));
  $("btn-about").addEventListener("click", () => openDlg("about"));
  $("btn-study").addEventListener("click", () => openDlg("study"));
  $("btn-quiz").addEventListener("click", () => openDlg("quiz"));
  for (const b of document.querySelectorAll("[data-close]")) b.addEventListener("click", () => $(b.dataset.close).close());
  for (const d of document.querySelectorAll("dialog")) d.addEventListener("click", (e) => { if (e.target === d) d.close(); });

  (function study() {
    const ol = $("study-questions");
    X.QUESTIONS.forEach((q) => {
      const li = el("li");
      li.append(el("div", null, q.q));
      const h = el("div", "qh");
      h.append(el("span", null, "Hint: " + q.hint));
      const b = el("button", "tbtn sm", "Set it up");
      b.addEventListener("click", () => applySetup(q.setup));
      h.append(b);
      li.append(h);
      ol.append(li);
    });
    const dl = $("study-terms");
    X.TERMS.forEach(([t, d]) => dl.append(el("dt", null, t), el("dd", null, d)));
  })();
  function applySetup(s) {
    stopPlay();
    if (s.year) S.year = s.year;
    if (s.layer) S.layer = s.layer;
    if (s.group) S.group = s.group;
    S.cities = !!s.cities; if (s.cities) S.citiesN = s.cities;
    S.arrows = !!s.arrows; S.center = !!s.center;
    if (s.arrivalsGroup) S.arrGroup = s.arrivalsGroup; else S.arrGroup = "all";
    if (s.arrivalsMeasure) S.arrMeasure = s.arrivalsMeasure; else S.arrMeasure = "num";
    if (s.compareStates) S.cmp = s.compareStates.slice();
    if (s.compareMeasure) S.cmpMeasure = s.compareMeasure;
    S.sel = null;
    if (s.city) { const c = D.cities.find((q) => q.name === s.city); if (c) S.sel = { type: "city", id: c.name + "|" + c.st }; }
    if (s.chart) S.chart = s.chart;
    $("study").close();
    syncControls();
    setChart(S.chart);
    renderMap(); renderInfo();
    (s.chart && !s.layer ? $("charts") : $("map-title").parentElement).scrollIntoView({ behavior: "smooth", block: "start" });
  }

  (function quiz() {
    const ol = $("quiz-list");
    let answered = 0, right = 0;
    function build() {
      clear(ol); answered = 0; right = 0; $("quiz-score").textContent = "";
      X.QUIZ.forEach((q) => {
        const li = el("li");
        li.append(el("div", null, q.q));
        const opts = el("div", "opts");
        const why = el("p", "why"); why.hidden = true;
        q.a.forEach((a, k) => {
          const b = el("button", null, a);
          b.addEventListener("click", () => {
            [...opts.children].forEach((x, j) => { x.disabled = true; if (j === q.c) x.classList.add("right"); });
            if (k !== q.c) b.classList.add("wrong"); else right++;
            answered++;
            why.textContent = (k === q.c ? "✓ Correct. " : "✗ Not quite. ") + q.why;
            why.hidden = false;
            $("quiz-score").textContent = `Score: ${right} of ${answered} answered` + (answered === X.QUIZ.length ? ` (out of ${X.QUIZ.length}). ` + (right === X.QUIZ.length ? "Perfect!" : "Use Start over to try again.") : "");
          });
          opts.append(b);
        });
        li.append(opts, why);
        ol.append(li);
      });
    }
    $("quiz-reset").addEventListener("click", build);
    build();
  })();

  const FACTS = [
    "In 1850, fewer than 1 in 6 Americans lived in a city or town. By 1920, more than half did.",
    "New York's Ellis Island processed about 12 million immigrants between 1892 and 1954.",
    "Chicago grew from about 30,000 people in 1850 to 2.7 million in 1920: about 90 times as many.",
    "The peak year of immigration before 1990 was 1907, when 1,285,349 people arrived.",
    "In 1910, about one in seven Americans had been born in another country.",
    "In the 1880s, more immigrants came from Germany than from any other country: about 1.4 million.",
    "In 1890, the Census Bureau announced that the frontier line could no longer be drawn on the map.",
    "Not every immigrant stayed. Historians estimate that roughly 3 in 10 immigrants of 1880–1920 later went back home.",
    "The center of population moved about 570 miles west between 1790 and 1920, from Maryland to Indiana.",
    "Minnesota's population grew almost 30 times over between 1850 and 1860, from about 6,000 to 172,000 people.",
    "The 1924 Immigration Act set quotas based on the 1890 census, on purpose, to favor Northern and Western Europeans.",
    "Brooklyn was the fourth-largest U.S. city in 1890 before it joined New York City in 1898.",
    "Detroit nearly doubled from 466,000 to 993,000 people between 1910 and 1920 as the auto industry boomed.",
  ];
  let factK = Math.floor(Math.random() * FACTS.length);
  function showFact() { $("fact-text").textContent = FACTS[factK % FACTS.length]; }
  $("fact-next").addEventListener("click", () => { factK++; showFact(); });
  showFact();

  const themeBtn = $("btn-theme");
  const THEMES = ["auto", "dark", "light"];
  let theme = "auto";
  themeBtn.addEventListener("click", () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    if (theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", theme);
    themeBtn.setAttribute("aria-label", "Color theme: " + (theme === "auto" ? "automatic" : theme));
    themeBtn.textContent = theme === "dark" ? "🌙" : theme === "light" ? "☀️" : "🌓";
    requestAnimationFrame(() => { renderMap(); renderChart(); });
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => requestAnimationFrame(() => { renderMap(); renderChart(); }));

  let rz = 0, lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    clearTimeout(rz); rz = setTimeout(renderChart, 150);
  });
  window.addEventListener("hashchange", () => { readHash(); syncControls(); renderMap(); renderInfo(); setChart(S.chart); });

  // ---------- start ----------
  readHash();
  syncControls();
  setChart(S.chart);
  renderMap();
  renderInfo();
})();
