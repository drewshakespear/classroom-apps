/* Arsenals of World War II: interactive production and economic data.
   No network, no storage: everything comes from data.js and lives in memory.
   All page content is built with createElement / textContent. */
(function () {
  "use strict";
  const D = window.WW2P;
  const SVGNS = "http://www.w3.org/2000/svg";
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const Y0 = D.years[0];
  const NM = D.years.length * 12;                    // months Jan 1939 .. Dec 1945
  const STOPPED = new Set(["de", "jp"]);              // produced nothing after surrendering
  const GROUPS = D.groups || [...new Set(D.categories.map((c) => c.group))];
  D.categories.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
  const CAT = Object.fromEntries(D.categories.map((c) => [c.id, c]));
  const isWarCat = (cat) => cat.period === "war";
  const WAR_SPAN = "1939–1945 (whole war)";
  const nameIn = (cat, id) => (cat && cat.labels && cat.labels[id]) || (CTRY[id] ? CTRY[id].name : id);
  const CTRY = Object.fromEntries(D.countries.map((c) => [c.id, c]));
  const SIDE_COLOR = { Allies: "var(--allies)", Axis: "var(--axis-c)", total: "var(--total)" };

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
  const idxOf = (s) => { const [y, m] = s.split("-").map(Number); return (y - Y0) * 12 + (m - 1); };
  const yearOf = (i) => Y0 + Math.floor(i / 12);
  const monthOf = (i) => i % 12;
  const monthLabel = (i) => `${MONTHS[monthOf(i)]} ${yearOf(i)}`;
  const rangeLabel = (a, b) => {
    if (monthOf(a) === 0 && monthOf(b) === 11) return yearOf(a) === yearOf(b) ? String(yearOf(a)) : `${yearOf(a)}–${yearOf(b)}`;
    return a === b ? monthLabel(a) : `${monthLabel(a)} – ${monthLabel(b)}`;
  };
  const colorOf = (id) => (CTRY[id] ? `var(--c-${id})` : SIDE_COLOR[id] || "var(--total)");

  // ---------- monthly data ----------
  // For every category and country: an array of NM cells {v, est, part} or null (no figure).
  const MONTHLY = {};
  for (const cat of D.categories) {
    MONTHLY[cat.id] = {};
    if (isWarCat(cat)) continue;
    for (const c of D.countries) {
      const arr = new Array(NM).fill(null);
      const warEnd = idxOf(c.war[1]);
      D.years.forEach((y, yi) => {
        const v = cat.values && cat.values[c.id] ? cat.values[c.id][yi] : null;
        const key = `${c.id}-${y}`;
        const cover = (cat.cover && cat.cover[key]) || [1, 12];
        const n = cover[1] - cover[0] + 1;
        const est = (cat.est || []).includes(key);
        for (let m = 1; m <= 12; m++) {
          const i = yi * 12 + m - 1;
          if (v == null) continue;
          if (m >= cover[0] && m <= cover[1]) arr[i] = { v: cat.kind === "rate" ? v : v / n, est, part: n < 12, yearV: v, cover };
          else if (m > cover[1] && STOPPED.has(c.id) && i >= warEnd && cat.kind !== "rate") arr[i] = { v: 0, est: false, part: false, after: true };
        }
      });
      const dated = cat.dated && cat.dated[c.id];
      if (dated) {
        for (let i = 0; i < NM; i++) arr[i] = { v: 0, est: false, part: false, names: [] };
        for (const [ym, name] of dated) { const cell = arr[idxOf(ym)]; cell.v += 1; cell.names.push(name); }
      }
      if (cat.endAt) for (let i = idxOf(cat.endAt) + 1; i < NM; i++) arr[i] = { v: 0, skip: true };
      MONTHLY[cat.id][c.id] = arr;
    }
  }

  // ---------- state ----------
  const DEFAULT = () => ({
    cat: "aircraft", countries: new Set(D.countries.map((c) => c.id)), group: "country", res: "year",
    from: 0, to: NM - 1, atWar: false, measure: "value", view: "bar", bars: "grouped", events: true,
  });
  let S = DEFAULT();
  let cmpRows = [
    { cat: "aircraft", who: "Allies", from: idxOf("1944-01"), to: idxOf("1944-12") },
    { cat: "aircraft", who: "Axis", from: idxOf("1944-01"), to: idxOf("1944-12") },
  ];

  const inWar = (cid, i) => i >= idxOf(CTRY[cid].war[0]) && i <= idxOf(CTRY[cid].war[1]);

  // Aggregate one category over some countries and some months.
  // Returns {v, est, part, missing, n} where v is null when nothing is known.
  function aggregate(catId, members, months, atWar) {
    const cat = CAT[catId];
    const out = { v: null, est: false, part: false, missing: false, names: [] };
    if (isWarCat(cat)) {
      let sum = 0, any = false;
      for (const c of members) {
        const v = cat.totals[c];
        if (v == null) { out.missing = true; continue; }
        sum += v; any = true;
        if ((cat.estC || []).includes(c)) out.est = true;
      }
      if (any) out.v = sum;
      return out;
    }
    if (cat.kind === "rate") {
      // average each country over its months, then average the countries
      const per = [];
      for (const c of members) {
        let s = 0, n = 0;
        for (const i of months) {
          if (atWar && !inWar(c, i)) continue;
          const cell = MONTHLY[catId][c][i];
          if (!cell) { out.missing = true; continue; }
          s += cell.v; n++;
          if (cell.est) out.est = true;
        }
        if (n) per.push(s / n);
      }
      if (per.length) out.v = per.reduce((a, b) => a + b, 0) / per.length;
      out.n = per.length;
      return out;
    }
    let sum = 0, any = false;
    for (const c of members) {
      for (const i of months) {
        if (atWar && !inWar(c, i)) continue;
        const cell = MONTHLY[catId][c][i];
        if (cell && cell.skip) continue;
        if (!cell) { out.missing = true; continue; }
        any = true; sum += cell.v;
        if (cell.names && cell.names.length) for (const n of cell.names) out.names.push(members.length > 1 ? `${n} (${CTRY[c].short})` : n);
        if (cell.est) out.est = true;
        if (cell.part) out.part = true;
      }
    }
    if (any) out.v = sum;
    return out;
  }

  function periods() {
    const list = [];
    if (isWarCat(CAT[S.cat])) return [{ key: "war", label: WAR_SPAN, long: WAR_SPAN, months: [], partial: false, a: 0, b: NM - 1 }];
    if (S.res === "year") {
      D.years.forEach((y, yi) => {
        const a = Math.max(S.from, yi * 12), b = Math.min(S.to, yi * 12 + 11);
        if (a > b) return;
        const months = []; for (let i = a; i <= b; i++) months.push(i);
        list.push({ key: String(y), label: String(y), long: months.length < 12 ? `${y} (${rangeLabel(a, b)} only)` : String(y), months, partial: months.length < 12, a, b });
      });
    } else {
      for (let i = S.from; i <= S.to; i++) list.push({ key: String(i), label: monthLabel(i), long: `${MONTHS_LONG[monthOf(i)]} ${yearOf(i)}`, months: [i], partial: false, a: i, b: i });
    }
    return list;
  }

  function selected() { return D.countries.filter((c) => S.countries.has(c.id)).map((c) => c.id); }

  function seriesList() {
    const sel = selected();
    if (S.group === "country") return sel.map((id) => ({ id, label: nameIn(CAT[S.cat], id), short: CTRY[id].short, members: [id], side: CTRY[id].side }));
    if (S.group === "side") return D.sides.map((sd) => ({ id: sd.id, label: sd.name, short: sd.name, members: sd.members.filter((m) => S.countries.has(m)), side: sd.id })).filter((s) => s.members.length);
    return sel.length ? [{ id: "total", label: `All selected (${sel.length})`, short: "Total", members: sel, side: "total" }] : [];
  }

  // Matrix of cells [series][period], after the chosen measure.
  function compute(series, pers) {
    const cat = CAT[S.cat];
    const raw = series.map((s) => pers.map((p) => aggregate(S.cat, s.members, p.months, S.atWar)));
    let shown = raw.map((row) => row.map((c) => ({ ...c })));
    if (cat.kind !== "rate" && S.measure === "cum") {
      shown = raw.map((row) => { let run = 0, any = false; return row.map((c) => { if (c.v != null) { run += c.v; any = true; } return { ...c, v: any ? run : null }; }); });
    } else if (cat.kind !== "rate" && S.measure === "share") {
      shown = raw.map((row, si) => row.map((c, pi) => {
        const tot = raw.reduce((a, r) => a + (r[pi].v || 0), 0);
        return { ...c, v: c.v == null || !tot ? null : (c.v / tot) * 100 };
      }));
    }
    return { raw, shown };
  }

  const measureIsPct = () => CAT[S.cat].kind !== "rate" && S.measure === "share";

  // ---------- number formatting ----------
  function fmt(v, cat, opts = {}) {
    if (v == null || !isFinite(v)) return "—";
    if (opts.pct) return `${v.toFixed(v >= 10 || v === 0 ? 0 : 1)}%`;
    if (cat.kind === "rate") return `${v.toFixed(v % 1 ? 1 : 0)}%`;
    let d = cat.decimals || 0;
    if (opts.monthly && cat.kind === "amount") d = Math.min(2, d + 1);
    if (opts.monthly && cat.kind === "count" && Math.abs(v) < 10 && v % 1) d = 2;
    const n = v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    if (opts.bare) return n;
    return (cat.prefix || "") + n + (cat.suffix || "");
  }
  function fmtAxis(v, cat, pct) {
    if (pct || cat.kind === "rate") return `${Math.round(v)}%`;
    const p = cat.prefix || "";
    if (Math.abs(v) >= 1e6) return p + (v / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "M";
    if (Math.abs(v) >= 1e4) return p + (v / 1e3).toLocaleString("en-US", { maximumFractionDigits: 0 }) + "k";
    return p + v.toLocaleString("en-US", { maximumFractionDigits: v < 10 ? 2 : 0 });
  }
  function unitText() {
    const cat = CAT[S.cat];
    if (measureIsPct()) return `% of the total shown`;
    if (cat.kind === "rate") return cat.unitLong;
    if (isWarCat(cat)) return cat.unitLong + ", whole war";
    if (cat.dated && S.res === "month") return cat.unitLong + " per month";
    const per = S.res === "month" ? " (average per month)" : S.measure === "cum" ? "" : " per year";
    return (S.measure === "cum" ? "Running total of " : "") + cat.unitLong + per;
  }
  function niceMax(m) {
    if (m <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(m)));
    for (const k of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (k * p >= m) return k * p;
    return 10 * p;
  }

  // ---------- controls ----------
  function buildControls() {
    // categories
    const cl = $("cat-list");
    const gbar = $("cat-groups");
    for (const g of GROUPS) {
      const b = el("button", "gchip", g);
      b.dataset.group = g;
      b.addEventListener("click", () => { S.cat = D.categories.find((c) => c.group === g).id; update(); });
      gbar.append(b);
    }
    for (const cat of D.categories) {
      const b = el("button", "catbtn");
      b.dataset.group = cat.group;
      b.setAttribute("role", "radio");
      b.dataset.cat = cat.id;
      const ic = el("span", "ci", cat.icon); ic.setAttribute("aria-hidden", "true");
      b.append(ic, el("span", null, cat.name));
      if (isWarCat(cat)) { const t = el("span", "tag", "whole war"); t.title = "Whole-war totals only: no year-by-year figures"; b.append(t); }
      else if (cat.dated && !cat.values) { const t = el("span", "tag dated", "exact dates"); t.title = "Every ship counted in the month it was commissioned"; b.append(t); }
      b.addEventListener("click", () => { S.cat = cat.id; update(); });
      b.addEventListener("keydown", (e) => {
        const all = [...cl.querySelectorAll(".catbtn:not([hidden])")]; const i = all.indexOf(b);
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); all[(i + 1) % all.length].focus(); all[(i + 1) % all.length].click(); }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); all[(i - 1 + all.length) % all.length].focus(); all[(i - 1 + all.length) % all.length].click(); }
      });
      cl.append(b);
    }
    // countries
    const ctl = $("country-list");
    for (const sd of D.sides) {
      const h = el("p", "sidehead", sd.name);
      ctl.append(h);
      const list = el("div", "clist");
      for (const id of sd.members) {
        const c = CTRY[id];
        const b = el("button", "cchip");
        b.dataset.country = id;
        b.style.setProperty("--c", colorOf(id));
        const sw = el("span", "sw" + (c.side === "Axis" ? " axisside" : "")); sw.setAttribute("aria-hidden", "true");
        b.append(sw, el("span", null, c.name));
        b.title = c.warNote;
        b.addEventListener("click", () => { toggleCountry(id); });
        list.append(b);
      }
      ctl.append(list);
    }
    document.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
      const p = b.dataset.pick;
      if (p === "all") S.countries = new Set(D.countries.map((c) => c.id));
      else if (p === "none") S.countries = new Set();
      else S.countries = new Set(D.sides.find((s) => s.id === p).members);
      update();
    }));
    seg("seg-group", "group");
    seg("seg-res", "res");
    seg("seg-measure", "measure");
    seg("seg-bars", "bars");

    // time selects
    for (const id of ["from", "to"]) {
      const sel = $(id);
      D.years.forEach((y) => {
        const og = el("optgroup"); og.label = String(y);
        for (let m = 0; m < 12; m++) { const o = el("option", null, `${MONTHS[m]} ${y}`); o.value = String((y - Y0) * 12 + m); og.append(o); }
        sel.append(og);
      });
      sel.addEventListener("change", () => {
        S[id] = Number(sel.value);
        if (S.from > S.to) { if (id === "from") S.to = S.from; else S.from = S.to; }
        update();
      });
    }
    const pre = $("preset");
    for (const p of PRESETS) { const o = el("option", null, p.label); o.value = p.id; pre.append(o); }
    pre.addEventListener("change", () => {
      const p = PRESETS.find((x) => x.id === pre.value);
      if (p && p.a != null) { S.from = p.a; S.to = p.b; update(); }
    });

    $("atwar").addEventListener("click", () => { S.atWar = !S.atWar; update(); });
    $("events-toggle").addEventListener("click", () => { S.events = !S.events; update(); });
    $("reset").addEventListener("click", () => { const v = S.view; S = DEFAULT(); S.view = v; update(); });
    $("print").addEventListener("click", () => window.print());

    document.querySelectorAll(".viewtabs [role=tab]").forEach((t) => t.addEventListener("click", () => { S.view = t.dataset.view; update(); }));
    document.querySelector(".viewtabs").addEventListener("keydown", (e) => {
      const tabs = [...document.querySelectorAll(".viewtabs [role=tab]")];
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (j != null) { e.preventDefault(); tabs[j].focus(); tabs[j].click(); }
    });
  }

  const PRESETS = [
    { id: "custom", label: "Custom (use From / to)" },
    { id: "all", label: "All data: Jan 1939 – Dec 1945", a: 0, b: NM - 1 },
    { id: "war", label: "The war: Sep 1939 – Aug 1945", a: idxOf("1939-09"), b: idxOf("1945-08") },
    { id: "prebarb", label: "Before Germany invaded the USSR (Sep 1939 – May 1941)", a: idxOf("1939-09"), b: idxOf("1941-05") },
    { id: "preus", label: "Before the U.S. entered (Sep 1939 – Nov 1941)", a: idxOf("1939-09"), b: idxOf("1941-11") },
    { id: "usin", label: "The U.S. at war (Dec 1941 – Aug 1945)", a: idxOf("1941-12"), b: idxOf("1945-08") },
    { id: "peak", label: "Peak war years: 1942 – 1944", a: idxOf("1942-01"), b: idxOf("1944-12") },
    ...D.years.map((y) => ({ id: "y" + y, label: `Only ${y}`, a: (y - Y0) * 12, b: (y - Y0) * 12 + 11 })),
  ];

  function seg(id, key) {
    const box = $(id);
    box.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { if (!b.disabled) { S[key] = b.dataset.v; update(); } }));
  }
  function setSeg(id, value, disabled = {}) {
    $(id).querySelectorAll("button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.v === value));
      b.disabled = !!disabled[b.dataset.v];
    });
  }
  function toggleCountry(id) {
    if (S.countries.has(id)) S.countries.delete(id); else S.countries.add(id);
    update();
  }

  // ---------- update everything ----------
  function update() {
    const cat = CAT[S.cat];
    // keep choices valid
    const war = isWarCat(cat);
    if (cat.kind === "rate") { S.measure = "value"; S.bars = "grouped"; }
    if (war && S.measure === "cum") S.measure = "value";
    if (S.group === "total" && S.measure === "share") S.measure = "value";

    document.querySelectorAll(".catbtn").forEach((b) => { b.setAttribute("aria-checked", String(b.dataset.cat === S.cat)); b.hidden = b.dataset.group !== cat.group; });
    document.querySelectorAll(".gchip").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.group === cat.group)));
    $("war-note").hidden = !war;
    ["from", "to", "preset"].forEach((id) => ($(id).disabled = war));
    $("atwar").disabled = war;
    document.querySelectorAll(".catbtn").forEach((b) => (b.tabIndex = b.dataset.cat === S.cat ? 0 : -1));
    document.querySelectorAll(".cchip").forEach((b) => b.setAttribute("aria-pressed", String(S.countries.has(b.dataset.country))));
    setSeg("seg-group", S.group);
    setSeg("seg-res", S.res, { year: war, month: war });
    setSeg("seg-measure", S.measure, { cum: cat.kind === "rate" || war, share: cat.kind === "rate" || S.group === "total" });
    setSeg("seg-bars", S.bars, { stacked: cat.kind === "rate" });
    $("from").value = String(S.from);
    $("to").value = String(S.to);
    const pre = PRESETS.find((p) => p.a === S.from && p.b === S.to);
    $("preset").value = pre ? pre.id : "custom";
    $("atwar").setAttribute("aria-checked", String(S.atWar));
    $("atwar-hint").textContent = S.atWar
      ? "On: each country counts only from the month it entered the war on its side (U.S. from Dec 1941, USSR from Jun 1941, Italy Jun 1940 – Sep 1943)."
      : "Off: every month is counted, even before a country joined the war.";
    $("events-toggle").setAttribute("aria-checked", String(S.events));
    $("measure-hint").textContent = cat.kind === "rate"
      ? "Percentages can't be added up, so only Amount is available for this data set."
      : S.measure === "cum" ? "Each bar or point adds up everything produced so far in the time period."
      : S.measure === "share" ? "Each country's or side's percent of everything shown for that year or month."
      : war ? "" : S.res === "month" && cat.dated && !cat.values ? "Monthly numbers are real: each ship is counted in the month it was commissioned."
      : S.res === "month" ? "Monthly numbers are averages: each year's total spread over its months." : "";

    document.querySelectorAll(".viewtabs [role=tab]").forEach((t) => { const on = t.dataset.view === S.view; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    const isCmp = S.view === "compare";
    $("panel-main").hidden = isCmp;
    $("panel-compare").hidden = !isCmp;
    $("about-cat").hidden = isCmp;
    $("panel-chart").hidden = S.view === "table";
    $("panel-table").hidden = S.view !== "table";
    $("panel-chart").setAttribute("aria-labelledby", S.view === "line" ? "tab-line" : "tab-bar");
    $("seg-bars").hidden = S.view !== "bar";
    $("events-toggle").hidden = S.view === "table" || war;

    renderAboutCat();
    if (isCmp) { renderCompare(); return; }
    const series = seriesList();
    const pers = periods();
    const data = compute(series, pers);
    renderTitle(series);
    renderTiles(series, data);
    if (S.view === "table") renderTable(series, pers);
    else renderChart(series, pers, data);
    renderInsight(series, pers);
    renderEvents();
  }

  function renderAboutCat() {
    const cat = CAT[S.cat];
    $("ac-title").textContent = `${cat.icon} About this data: ${cat.name}`;
    $("ac-desc").textContent = cat.desc;
    $("ac-notes").textContent = cat.notes;
    $("ac-source").textContent = cat.source;
  }

  function whoText(series) {
    const sel = selected();
    if (!sel.length) return "no countries";
    if (sel.length === 6) return "all six major powers";
    return sel.map((c) => CTRY[c].short).join(", ");
  }

  function renderTitle(series) {
    const cat = CAT[S.cat];
    const how = S.group === "side" ? ", Allies vs Axis" : S.group === "total" ? ", combined" : ", by country";
    const meas = measureIsPct() ? " (share of total)" : S.measure === "cum" && cat.kind !== "rate" ? " (running total)" : "";
    $("chart-title").textContent = `${cat.icon} ${cat.name}${how}${meas}`;
    $("chart-sub").textContent = isWarCat(cat)
      ? `${WAR_SPAN} · ${whoText(series)} · ${unitText()}`
      : `${rangeLabel(S.from, S.to)} · by ${S.res} · ${whoText(series)} · ${unitText()}${S.atWar ? " · only months at war" : ""}`;
  }

  // ---------- tiles ----------
  function renderTiles(series) {
    const box = $("tiles");
    box.replaceChildren();
    const cat = CAT[S.cat];
    const months = []; for (let i = S.from; i <= S.to; i++) months.push(i);
    const sel = selected();
    const rl = isWarCat(cat) ? "1939–45" : rangeLabel(S.from, S.to);
    const tile = (label, value, note, color, hatch) => {
      const t = el("div", "tile");
      const l = el("div", "tl");
      if (color) { const sw = el("span", "sw" + (hatch ? " axisside" : "")); sw.style.setProperty("--c", color); sw.setAttribute("aria-hidden", "true"); l.append(sw); }
      l.append(el("span", null, label));
      t.append(l, el("div", "tv", value));
      if (note) t.append(el("div", "tn", note));
      box.append(t);
    };
    if (!sel.length) { tile("Nothing selected", "—", "Choose at least one country."); return; }
    const al = D.sides[0].members.filter((m) => S.countries.has(m));
    const ax = D.sides[1].members.filter((m) => S.countries.has(m));
    const A = al.length ? aggregate(S.cat, al, months, S.atWar) : null;
    const X = ax.length ? aggregate(S.cat, ax, months, S.atWar) : null;
    const mark = (r) => (r && r.missing ? "incomplete: some figures missing" : r && r.est ? "includes estimates" : "");
    if (cat.kind === "rate") {
      let best = null;
      for (const c of sel) D.years.forEach((y, yi) => {
        const v = cat.values[c][yi];
        if (v == null || (y - Y0) * 12 + 11 < S.from || (y - Y0) * 12 > S.to) return;
        if (!best || v > best.v) best = { v, c, y };
      });
      if (best) tile("Highest share", fmt(best.v, cat), `${CTRY[best.c].name}, ${best.y}`, colorOf(best.c), CTRY[best.c].side === "Axis");
      if (A && A.v != null) tile(`Allies average, ${rl}`, fmt(A.v, cat), `average of ${al.length} ${al.length === 1 ? "country" : "countries"}`, SIDE_COLOR.Allies);
      if (X && X.v != null) tile(`Axis average, ${rl}`, fmt(X.v, cat), `average of ${ax.length} ${ax.length === 1 ? "country" : "countries"}`, SIDE_COLOR.Axis, true);
      return;
    }
    const all = aggregate(S.cat, sel, months, S.atWar);
    tile(`Total, ${rl}`, fmt(all.v, cat), mark(all) || `${sel.length} ${sel.length === 1 ? "country" : "countries"}`, SIDE_COLOR.total);
    if (A && X) {
      tile(`Allies (${al.map((c) => CTRY[c].short).join(", ")})`, fmt(A.v, cat), mark(A), SIDE_COLOR.Allies);
      tile(`Axis (${ax.map((c) => CTRY[c].short).join(", ")})`, fmt(X.v, cat), mark(X), SIDE_COLOR.Axis, true);
      if (A.v && X.v) {
        const r = A.v / X.v;
        tile("Allies : Axis", r >= 1 ? `${r.toFixed(1)} to 1` : `1 to ${(1 / r).toFixed(1)}`, r >= 1 ? `Allies produced ${r.toFixed(1)}× as much` : `Axis produced ${(1 / r).toFixed(1)}× as much`);
      }
    }
    // top country
    let top = null;
    for (const c of sel) { const r = aggregate(S.cat, [c], months, S.atWar); if (r.v != null && (!top || r.v > top.v)) top = { c, v: r.v }; }
    if (top && sel.length > 1) tile("Largest producer", nameIn(cat, top.c), fmt(top.v, cat), colorOf(top.c), CTRY[top.c].side === "Axis");
    if (isWarCat(cat)) return;
    // peak period
    let peak = null;
    D.years.forEach((yr, yi) => {
      const a = Math.max(S.from, yi * 12), b = Math.min(S.to, yi * 12 + 11);
      if (a > b) return;
      const ms = []; for (let i = a; i <= b; i++) ms.push(i);
      const r = aggregate(S.cat, sel, ms, S.atWar);
      if (r.v != null && (!peak || r.v > peak.v)) peak = { label: ms.length < 12 ? `${yr} (${rangeLabel(a, b)} only)` : String(yr), v: r.v, n: ms.length };
    });
    if (peak) tile("Peak year (all selected)", peak.label, fmt(peak.v, cat) + (S.res === "month" ? ` · about ${fmt(peak.v / peak.n, cat, { monthly: true })} a month` : ""));
  }

  // ---------- insight ----------
  function renderInsight(series, pers) {
    const cat = CAT[S.cat];
    const sel = selected();
    const box = $("insight");
    if (!sel.length) { box.textContent = ""; return; }
    const months = []; for (let i = S.from; i <= S.to; i++) months.push(i);
    const rl = isWarCat(cat) ? "the whole war" : rangeLabel(S.from, S.to);
    const parts = [];
    if (cat.kind === "rate") {
      const lst = sel.map((c) => ({ c, r: aggregate(S.cat, [c], months, S.atWar) })).filter((x) => x.r.v != null).sort((a, b) => b.r.v - a.r.v);
      if (lst.length) parts.push(`Averaged over ${rl}, ${CTRY[lst[0].c].name} spent the largest share of its national income on the military (${fmt(lst[0].r.v, cat)})` + (lst.length > 1 ? ` and ${CTRY[lst[lst.length - 1].c].name} the smallest (${fmt(lst[lst.length - 1].r.v, cat)}).` : "."));
    } else {
      const al = D.sides[0].members.filter((m) => S.countries.has(m));
      const ax = D.sides[1].members.filter((m) => S.countries.has(m));
      if (al.length && ax.length) {
        const A = aggregate(S.cat, al, months, S.atWar).v, X = aggregate(S.cat, ax, months, S.atWar).v;
        if (A && X) {
          const verb = cat.id === "gdp" ? "had economies" : cat.verb || "built";
          const r = A / X;
          parts.push(r >= 1
            ? `In ${rl}, the Allies you selected ${verb} ${r.toFixed(1)} times as much as the Axis countries you selected (${fmt(A, cat)} vs ${fmt(X, cat)}).`
            : `In ${rl}, the Axis countries you selected ${verb} ${(1 / r).toFixed(1)} times as much as the Allies you selected (${fmt(X, cat)} vs ${fmt(A, cat)}).`);
        }
      }
      // biggest growth between first and last full periods for single country
      const lst = sel.map((c) => ({ c, r: aggregate(S.cat, [c], months, S.atWar) })).filter((x) => x.r.v != null).sort((a, b) => b.r.v - a.r.v);
      if (lst.length > 1) parts.push(`${nameIn(cat, lst[0].c)} ${cat.verb === "commissioned" ? "commissioned" : "produced"} the most (${Math.round((lst[0].r.v / lst.reduce((a, x) => a + x.r.v, 0)) * 100)}% of the total shown).`);
      if (S.atWar) parts.push("Months before each country entered the war are not counted.");
    }
    const anyMissing = series.some((s) => aggregate(S.cat, s.members, months, S.atWar).missing);
    if (anyMissing) parts.push("Some figures are missing (—), so some totals are incomplete.");
    if (S.res === "month" && cat.kind !== "rate" && !isWarCat(cat) && !(cat.dated && !cat.values)) parts.push("Monthly values are averages of each year's total.");
    if (isWarCat(cat)) parts.push("This data set has whole-war totals only, so the time controls are turned off.");
    box.textContent = parts.join(" ");
  }

  // ---------- events ----------
  function eventsInRange() {
    if (isWarCat(CAT[S.cat])) return [];
    return D.events.map((e) => ({ ...e, i: idxOf(e.date) })).filter((e) => e.i >= S.from && e.i <= S.to).sort((a, b) => a.i - b.i);
  }
  function renderEvents() {
    const box = $("events-list");
    box.replaceChildren();
    if (!S.events || S.view === "table") return;
    const evs = eventsInRange();
    if (!evs.length) return;
    box.append(el("h3", null, "Key events in this time period"));
    evs.forEach((e, k) => {
      const row = el("div", "ev");
      row.id = "ev-" + k;
      const n = el("span", "n", String(k + 1)); n.setAttribute("aria-hidden", "true");
      const t = el("span", "t");
      t.append(el("b", null, e.title + ". "), document.createTextNode(e.text));
      row.append(n, el("span", "d", `${MONTHS[monthOf(e.i)]} ${yearOf(e.i)}`), t);
      box.append(row);
    });
  }

  // ---------- legend ----------
  function renderLegend(series) {
    const lg = $("legend");
    lg.replaceChildren();
    for (const s of series) {
      const b = el("button");
      b.setAttribute("aria-pressed", "true");
      b.style.setProperty("--c", colorOf(s.id));
      const mk = S.view === "line" ? el("span", "lgline" + (s.side === "Axis" ? " dash" : "")) : el("span", "sw" + (s.side === "Axis" ? " axisside" : ""));
      mk.setAttribute("aria-hidden", "true");
      b.append(mk, el("span", null, s.label));
      if (S.group === "country") {
        b.title = `Hide ${s.label}`;
        b.addEventListener("click", () => toggleCountry(s.id));
      } else if (S.group === "side") {
        b.title = `Hide the ${s.label}`;
        b.addEventListener("click", () => { for (const m of s.members) S.countries.delete(m); update(); });
      } else b.disabled = true;
      lg.append(b);
    }
    // hidden countries, so they can be shown again from the legend
    if (S.group === "country") for (const c of D.countries) if (!S.countries.has(c.id)) {
      const b = el("button");
      b.setAttribute("aria-pressed", "false");
      b.style.setProperty("--c", colorOf(c.id));
      const mk = el("span", "sw"); mk.setAttribute("aria-hidden", "true");
      b.append(mk, el("span", null, c.name));
      b.title = `Show ${c.name}`;
      b.addEventListener("click", () => toggleCountry(c.id));
      lg.append(b);
    }
  }

  // ---------- chart ----------
  let chartState = null;
  function renderChart(series, pers, data) {
    const wrap = $("chartwrap");
    const tip = $("tooltip");
    tip.hidden = true;
    wrap.querySelectorAll("svg, .empty").forEach((n) => n.remove());
    renderLegend(series);
    const cat = CAT[S.cat];
    const pct = measureIsPct();
    const monthly = S.res === "month";
    if (!series.length) { wrap.append(el("div", "empty", "Choose at least one country on the left (or the top on a phone).")); return; }
    if (isWarCat(cat) && S.view === "line") {
      const box = el("div", "empty", "A line graph shows change over time, but this data set has only whole-war totals. ");
      const b = el("button", "tbtn sm", "Show the bar chart");
      b.addEventListener("click", () => { S.view = "bar"; update(); });
      box.append(b); wrap.append(box); return;
    }
    const vals = data.shown;
    if (!vals.some((row) => row.some((c) => c.v != null))) { wrap.append(el("div", "empty", "There are no figures for this data set in this time period. Try another time period or data set.")); return; }

    if (isWarCat(cat)) { renderWarBars(series, data, wrap); return; }
    const W = Math.max(300, wrap.clientWidth || 700);
    const narrow = W < 560;
    const H = narrow ? 300 : 380;
    const isLine = S.view === "line";
    const stacked = !isLine && S.bars === "stacked";
    const evs = S.events ? eventsInRange() : [];
    const m = { l: narrow ? 46 : 60, r: isLine && series.length <= 6 ? (narrow ? 52 : 72) : 12, t: evs.length ? 44 : 14, b: 30 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    let max = 0;
    if (stacked) pers.forEach((p, pi) => { max = Math.max(max, vals.reduce((a, r) => a + (r[pi].v || 0), 0)); });
    else vals.forEach((r) => r.forEach((c) => { if (c.v != null) max = Math.max(max, c.v); }));
    const ymax = pct && stacked ? 100 : niceMax(max * 1.04);
    const y = (v) => m.t + ph - (v / ymax) * ph;
    const bw = pw / pers.length;
    const xc = (pi) => m.l + bw * (pi + 0.5);

    const root = svg("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", tabindex: "0",
      "aria-label": `${$("chart-title").textContent}. ${$("chart-sub").textContent}. Use the left and right arrow keys to read values. The Table view lists every number.` });
    const defs = svg("defs");
    const pat = svg("pattern", { id: "hatch", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    const pl = svg("line", { x1: 0, y1: 0, x2: 0, y2: 6, "stroke-width": 2 });
    pl.style.stroke = "var(--surface)"; pl.style.opacity = "0.45";
    pat.append(pl); defs.append(pat); root.append(defs);

    // grid + y axis
    const ticks = 5;
    for (let k = 0; k <= ticks; k++) {
      const v = (ymax / ticks) * k;
      root.append(svg("line", { class: k ? "grid" : "base", x1: m.l, x2: m.l + pw, y1: y(v), y2: y(v) }));
      root.append(svg("text", { x: m.l - 6, y: y(v) + 4, "text-anchor": "end" }, fmtAxis(v, cat, pct)));
    }
    // x labels
    if (!monthly) {
      pers.forEach((p, pi) => root.append(svg("text", { x: xc(pi), y: H - 10, "text-anchor": "middle", class: "ttl" }, p.label + (p.partial ? "‡" : ""))));
    } else {
      const every = narrow && pers.length > 40 ? 2 : 1;
      let shown = 0;
      pers.forEach((p, pi) => {
        const i = p.a;
        if (monthOf(i) === 0 || pi === 0) {
          root.append(svg("line", { class: "grid", x1: m.l + bw * pi, x2: m.l + bw * pi, y1: m.t, y2: m.t + ph }));
          if (shown++ % every === 0 && (pers.length - pi > 2 || pi === 0)) root.append(svg("text", { x: m.l + bw * pi + 3, y: H - 10, class: "ttl" }, pers.length <= 14 ? p.label : String(yearOf(i))));
        } else if (pers.length <= 14) {
          root.append(svg("text", { x: xc(pi), y: H - 10, "text-anchor": "middle" }, MONTHS[monthOf(i)]));
        }
      });
    }

    // marks
    const marks = svg("g");
    const sideHatch = (s) => s.side === "Axis";
    if (!isLine) {
      const gap = Math.min(bw * 0.2, 14);
      const inner = bw - gap;
      pers.forEach((p, pi) => {
        let base = 0;
        series.forEach((s, si) => {
          const c = vals[si][pi];
          if (c.v == null || c.v <= 0) return;
          let x, w, y1, y2;
          if (stacked) { x = m.l + bw * pi + gap / 2; w = inner; y1 = y(base + c.v); y2 = y(base); base += c.v; }
          else { w = inner / series.length; x = m.l + bw * pi + gap / 2 + w * si; y1 = y(c.v); y2 = y(0); }
          const h = Math.max(0, y2 - y1);
          const r = Math.min(3, w / 3, h);
          const d = stacked && si !== lastNonNull(vals, pi)
            ? `M${x},${y2}V${y1}H${x + w}V${y2}Z`
            : `M${x},${y2}V${y1 + r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 + r}V${y2}Z`;
          const pth = svg("path", { d, class: "bar", "data-p": pi });
          pth.style.fill = colorOf(s.id);
          if (w < 3) pth.style.strokeWidth = "0";
          marks.append(pth);
          if (sideHatch(s) && w >= 4) marks.append(svg("path", { d, fill: "url(#hatch)", "data-p": pi, class: "bar", "stroke-width": 0 }));
        });
      });
    } else {
      series.forEach((s, si) => {
        let d = "", pen = false;
        pers.forEach((p, pi) => {
          const c = vals[si][pi];
          if (c.v == null) { pen = false; return; }
          d += (pen ? "L" : "M") + xc(pi).toFixed(1) + "," + y(c.v).toFixed(1);
          pen = true;
        });
        const path = svg("path", { d, class: "ln" + (s.side === "Axis" ? " dash" : "") });
        path.style.stroke = colorOf(s.id);
        marks.append(path);
        if (!monthly) pers.forEach((p, pi) => {
          const c = vals[si][pi];
          if (c.v == null) return;
          const dot = svg("circle", { cx: xc(pi), cy: y(c.v), r: 4, class: "dot" });
          dot.style.fill = colorOf(s.id);
          marks.append(dot);
        });
      });
      // direct labels at the end of each line
      if (series.length <= 6) {
        const ends = [];
        series.forEach((s, si) => {
          if (vals[si].some((c) => c.v > 0)) for (let pi = pers.length - 1; pi >= 0; pi--) if (vals[si][pi].v != null && vals[si][pi].v > 0) { ends.push({ s, yy: y(vals[si][pi].v), x: xc(pi) }); break; }
        });
        ends.sort((a, b) => a.yy - b.yy);
        for (let k = 1; k < ends.length; k++) if (ends[k].yy - ends[k - 1].yy < 14) ends[k].yy = ends[k - 1].yy + 14;
        for (const e of ends) marks.append(svg("text", { x: Math.min(e.x + 8, W - m.r + 6), y: e.yy + 4, class: "endlab" }, e.s.short));
      }
    }
    root.append(marks);

    // events
    const evLayer = svg("g");
    let lastX = -99, row = 0;
    evs.forEach((e, k) => {
      const pi = monthly ? e.i - S.from : pers.findIndex((p) => p.months.includes(e.i));
      if (pi < 0) return;
      const x = monthly ? xc(pi) : m.l + bw * pi + (bw * (monthOf(e.i) + 0.5)) / 12;
      row = x - lastX < 22 ? (row + 1) % 2 : 0;
      lastX = x;
      const by = 12 + row * 18;
      evLayer.append(svg("line", { class: "evl", x1: x, x2: x, y1: by + 9, y2: m.t + ph }));
      const g = svg("g", { class: "evb", tabindex: "0", role: "button", "aria-label": `Event ${k + 1}: ${e.title}, ${monthLabel(e.i)}` });
      g.append(svg("circle", { cx: x, cy: by, r: 9 }), svg("text", { x, y: by + 4, "text-anchor": "middle" }, String(k + 1)));
      const show = () => {
        document.querySelectorAll(".ev.hl").forEach((n) => n.classList.remove("hl"));
        const row = $("ev-" + k); if (row) row.classList.add("hl");
        showTip([el("div", "th", `${k + 1}. ${e.title} (${monthLabel(e.i)})`), el("div", null, e.text)], x, by + 12);
      };
      g.addEventListener("mouseenter", show);
      g.addEventListener("focus", show);
      g.addEventListener("click", (ev) => { ev.stopPropagation(); show(); });
      g.addEventListener("mouseleave", hideTip);
      g.addEventListener("blur", hideTip);
      evLayer.append(g);
    });

    // crosshair + hit area
    const xh = svg("line", { class: "xh", y1: m.t, y2: m.t + ph, visibility: "hidden" });
    const hl = svg("g");
    const hit = svg("rect", { class: "hit", x: m.l, y: m.t, width: pw, height: ph });
    root.append(xh, hl, hit, evLayer);
    wrap.append(root);

    chartState = { pers, series, vals, raw: data.raw, xc, y, bw, m, isLine, cur: -1, root, hl, xh, monthly, ph };
    const pick = (clientX) => {
      const r = root.getBoundingClientRect();
      const sx = ((clientX - r.left) / r.width) * W;
      return Math.max(0, Math.min(pers.length - 1, Math.floor((sx - m.l) / bw)));
    };
    hit.addEventListener("pointermove", (e) => focusPeriod(pick(e.clientX)));
    hit.addEventListener("pointerdown", (e) => focusPeriod(pick(e.clientX)));
    hit.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") clearFocus(); });
    root.addEventListener("keydown", (e) => {
      if (e.target !== root) return;
      const n = pers.length;
      if (e.key === "ArrowRight") { e.preventDefault(); focusPeriod(Math.min(n - 1, chartState.cur + 1)); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); focusPeriod(Math.max(0, chartState.cur < 0 ? 0 : chartState.cur - 1)); }
      else if (e.key === "Home") { e.preventDefault(); focusPeriod(0); }
      else if (e.key === "End") { e.preventDefault(); focusPeriod(n - 1); }
      else if (e.key === "Escape") clearFocus();
    });
    root.addEventListener("blur", clearFocus);
  }
  // Whole-war data: one bar per country or side, labeled with its value.
  function renderWarBars(series, data, wrap) {
    const cat = CAT[S.cat];
    const pct = measureIsPct();
    const W = Math.max(300, wrap.clientWidth || 700);
    const narrow = W < 560;
    const H = narrow ? 300 : 360;
    const stacked = S.bars === "stacked" && series.length > 1;
    const m = { l: narrow ? 46 : 60, r: 12, t: 26, b: narrow ? 44 : 34 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const vals = series.map((s, si) => ({ s, c: data.shown[si][0], raw: data.raw[si][0] }));
    const total = vals.reduce((a, x) => a + (x.c.v || 0), 0);
    const max = stacked ? total : Math.max(0, ...vals.map((x) => x.c.v || 0));
    const ymax = pct && stacked ? 100 : niceMax(max * 1.08);
    const y = (v) => m.t + ph - (v / ymax) * ph;
    const root = svg("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", tabindex: "0",
      "aria-label": `${$("chart-title").textContent}. ${vals.map((x) => `${x.s.label}: ${fmt(x.c.v, cat, { pct })}`).join("; ")}.` });
    const defs = svg("defs");
    const pat = svg("pattern", { id: "hatch", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    const pl = svg("line", { x1: 0, y1: 0, x2: 0, y2: 6, "stroke-width": 2 }); pl.style.stroke = "var(--surface)"; pl.style.opacity = "0.45";
    pat.append(pl); defs.append(pat); root.append(defs);
    for (let k = 0; k <= 5; k++) {
      const v = (ymax / 5) * k;
      root.append(svg("line", { class: k ? "grid" : "base", x1: m.l, x2: m.l + pw, y1: y(v), y2: y(v) }));
      root.append(svg("text", { x: m.l - 6, y: y(v) + 4, "text-anchor": "end" }, fmtAxis(v, cat, pct)));
    }
    const bars = [];
    if (stacked) {
      const w = Math.min(200, pw * 0.5), x = m.l + (pw - w) / 2;
      let base = 0;
      vals.forEach((it) => { if (!it.c.v) return; bars.push({ it, x, w, y1: y(base + it.c.v), y2: y(base) }); base += it.c.v; });
      root.append(svg("text", { x: x + w / 2, y: H - m.b + 18, "text-anchor": "middle", class: "ttl" }, "All shown, " + WAR_SPAN));
    } else {
      const bw = pw / vals.length, gap = Math.min(bw * 0.3, 40), w = Math.min(bw - gap, 120);
      vals.forEach((it, i) => {
        const x = m.l + bw * i + (bw - w) / 2;
        const lab = narrow ? it.s.short : it.s.label;
        const words = lab.split(" "); const lines = []; let cur = "";
        for (const wd of words) { if ((cur + " " + wd).trim().length > Math.max(8, Math.floor(bw / 7.5))) { if (cur) lines.push(cur); cur = wd; } else cur = (cur + " " + wd).trim(); }
        if (cur) lines.push(cur);
        lines.slice(0, 2).forEach((ln, li) => root.append(svg("text", { x: x + w / 2, y: H - m.b + 16 + li * 14, "text-anchor": "middle", class: "ttl" }, ln)));
        if (it.c.v == null) { root.append(svg("text", { x: x + w / 2, y: y(0) - 6, "text-anchor": "middle" }, "no figure")); return; }
        bars.push({ it, x, w, y1: y(it.c.v), y2: y(0), label: true });
      });
    }
    for (const b of bars) {
      const h = Math.max(0, b.y2 - b.y1), r = stacked ? 0 : Math.min(4, b.w / 3, h);
      const d = `M${b.x},${b.y2}V${b.y1 + r}Q${b.x},${b.y1} ${b.x + r},${b.y1}H${b.x + b.w - r}Q${b.x + b.w},${b.y1} ${b.x + b.w},${b.y1 + r}V${b.y2}Z`;
      const path = svg("path", { d, class: "bar" }); path.style.fill = colorOf(b.it.s.id);
      root.append(path);
      if (b.it.s.side === "Axis") root.append(svg("path", { d, fill: "url(#hatch)", class: "bar", "stroke-width": 0 }));
      if (b.label) root.append(svg("text", { x: b.x + b.w / 2, y: b.y1 - 6, "text-anchor": "middle", class: "endlab" }, (b.it.c.est ? "≈" : "") + fmtAxis(b.it.c.v, cat, pct)));
      else if (h > 16) { const t = svg("text", { x: b.x + b.w / 2, y: (b.y1 + b.y2) / 2 + 4, "text-anchor": "middle", class: "endlab" }, b.it.s.short); t.style.fill = "#fff"; root.append(t); }
      const hit = svg("rect", { class: "hit", x: b.x - 4, y: Math.min(b.y1, b.y2 - 20), width: b.w + 8, height: Math.max(h, 20) });
      const show = () => {
        const nodes = [el("div", "th", `${b.it.s.label} · ${WAR_SPAN}`)];
        const row = el("div", "tr");
        const sw = el("span", "sw" + (b.it.s.side === "Axis" ? " axisside" : "")); sw.style.setProperty("--c", colorOf(b.it.s.id));
        let txt = fmt(b.it.c.v, cat, { pct });
        if (pct) txt += ` (${fmt(b.it.raw.v, cat)})`;
        else if (total && series.length > 1) txt += ` (${Math.round((b.it.c.v / total) * 100)}%)`;
        row.append(sw, el("span", null, cat.name), el("span", "v", (b.it.c.est ? "≈ " : "") + txt));
        nodes.push(row);
        if (b.it.c.est) nodes.push(el("div", "tnote", "≈ estimate"));
        if (b.it.c.missing) nodes.push(el("div", "tnote", "some figures missing"));
        showTip(nodes, b.x + b.w, b.y1);
        root.querySelectorAll("path.bar").forEach((pp) => pp.classList.toggle("dim", pp.getAttribute("d") !== d));
      };
      const hide = () => { hideTip(); root.querySelectorAll(".bar.dim").forEach((pp) => pp.classList.remove("dim")); };
      hit.addEventListener("pointerenter", show); hit.addEventListener("pointerdown", show); hit.addEventListener("pointerleave", hide);
      root.append(hit);
    }
    wrap.append(root);
    chartState = null;
  }

  function lastNonNull(vals, pi) { let k = -1; vals.forEach((r, si) => { if (r[pi].v != null && r[pi].v > 0) k = si; }); return k; }

  function focusPeriod(pi) {
    const st = chartState; if (!st) return;
    st.cur = pi;
    const cat = CAT[S.cat];
    const pct = measureIsPct();
    const x = st.xc(pi);
    st.xh.setAttribute("x1", x); st.xh.setAttribute("x2", x);
    st.xh.setAttribute("visibility", st.isLine ? "visible" : "hidden");
    st.hl.replaceChildren();
    st.root.querySelectorAll(".bar").forEach((b) => b.classList.toggle("dim", b.dataset.p !== String(pi)));
    if (st.isLine) st.series.forEach((s, si) => {
      const c = st.vals[si][pi]; if (c.v == null) return;
      const dot = svg("circle", { cx: x, cy: st.y(c.v), r: 6, class: "dot" }); dot.style.fill = colorOf(s.id); st.hl.append(dot);
    });
    const p = st.pers[pi];
    const avg = st.monthly && cat.kind !== "rate" && !(cat.dated && !cat.values);
    const nodes = [el("div", "th", p.long + (avg ? " · monthly average" : ""))];
    const rows = st.series.map((s, si) => ({ s, c: st.vals[si][pi], raw: st.raw[si][pi] })).sort((a, b) => (b.c.v ?? -1) - (a.c.v ?? -1));
    let notes = new Set();
    for (const r of rows) {
      const row = el("div", "tr");
      const sw = el("span", "sw" + (r.s.side === "Axis" ? " axisside" : "")); sw.style.setProperty("--c", colorOf(r.s.id));
      let txt = fmt(r.c.v, cat, { pct, monthly: st.monthly });
      if (pct && r.raw.v != null) txt += ` (${fmt(r.raw.v, cat, { monthly: st.monthly })})`;
      if (r.c.est) { txt = "≈ " + txt; notes.add("≈ estimate"); }
      if (r.c.part) notes.add("‡ figure covers only part of the year");
      if (r.c.missing && r.c.v != null) notes.add("some figures missing");
      row.append(sw, el("span", null, r.s.label), el("span", "v", txt));
      nodes.push(row);
      if (r.raw.names && r.raw.names.length) nodes.push(el("div", "tnames", r.raw.names.join(", ")));
    }
    if (st.series.length > 1 && cat.kind !== "rate" && !pct) {
      const tot = st.vals.reduce((a, r) => a + (r[pi].v || 0), 0);
      const row = el("div", "tr sum");
      row.append(el("span"), el("span", null, "Total shown"), el("span", "v", fmt(tot, cat, { monthly: st.monthly })));
      nodes.push(row);
    }
    if (p.partial) notes.add(`only ${p.months.length} month${p.months.length > 1 ? "s" : ""} of ${p.label} are in your time period`);
    if (notes.size) nodes.push(el("div", "tnote", [...notes].join(" · ")));
    const top = Math.min(...st.series.map((s, si) => (st.vals[si][pi].v != null ? st.y(st.vals[si][pi].v) : st.m.t + st.ph)));
    showTip(nodes, x, top);
  }
  function clearFocus() {
    const st = chartState; if (!st) return;
    st.cur = -1;
    st.xh.setAttribute("visibility", "hidden");
    st.hl.replaceChildren();
    st.root.querySelectorAll(".bar.dim").forEach((b) => b.classList.remove("dim"));
    hideTip();
  }
  function showTip(nodes, x, yy) {
    const tip = $("tooltip");
    const wrap = $("chartwrap");
    const svgEl = wrap.querySelector("svg");
    tip.replaceChildren(...nodes);
    tip.hidden = false;
    const scale = svgEl ? svgEl.getBoundingClientRect().width / Number(svgEl.getAttribute("width")) : 1;
    const px = x * scale, py = yy * scale;
    const tw = tip.offsetWidth, th = tip.offsetHeight, ww = wrap.clientWidth;
    let left = px + 14;
    if (left + tw > ww) left = px - tw - 14;
    if (left < 0) left = Math.max(0, Math.min(ww - tw, px - tw / 2));
    let top = Math.max(0, py - th / 2);
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  function hideTip() {
    $("tooltip").hidden = true;
    document.querySelectorAll(".ev.hl").forEach((n) => n.classList.remove("hl"));
  }

  // ---------- table ----------
  let sortCol = -1, sortDir = 1;
  function renderTable(series, pers) {
    const cat = CAT[S.cat];
    const wrap = $("tablewrap");
    wrap.replaceChildren();
    const pct = measureIsPct();
    const monthly = S.res === "month";
    if (!series.length) { wrap.append(el("div", "empty", "Choose at least one country.")); $("table-key").textContent = ""; return; }
    // columns: the series, then side subtotals and a grand total
    const cols = series.map((s) => ({ ...s }));
    if (S.group === "country") {
      for (const sd of D.sides) {
        const mem = sd.members.filter((x) => S.countries.has(x));
        if (mem.length > 1 || (mem.length && series.length > mem.length)) cols.push({ id: sd.id, label: `${sd.name} ${cat.kind === "rate" ? "average" : "total"}`, members: mem, side: sd.id, sub: true });
      }
    }
    if (series.length > 1) cols.push({ id: "total", label: cat.kind === "rate" ? "Average of all shown" : "Total shown", members: selected(), side: "total", sub: true, grand: true });

    const raw = cols.map((c) => pers.map((p) => aggregate(S.cat, c.members, p.months, S.atWar)));
    const totRaw = cols.map((c) => { const months = []; pers.forEach((p) => months.push(...p.months)); return aggregate(S.cat, c.members, months, S.atWar); });
    const baseCount = series.length;
    const shown = raw.map((col, ci) => {
      if (cat.kind !== "rate" && S.measure === "cum") { let run = 0, any = false; return col.map((c) => { if (c.v != null) { run += c.v; any = true; } return { ...c, v: any ? run : null }; }); }
      if (pct) return col.map((c, pi) => { const tot = raw.slice(0, baseCount).reduce((a, r) => a + (r[pi].v || 0), 0); return { ...c, v: c.v == null || !tot ? null : (c.v / tot) * 100 }; });
      return col;
    });
    const totShown = totRaw.map((c) => {
      if (!pct) return c;
      const tot = totRaw.slice(0, baseCount).reduce((a, r) => a + (r.v || 0), 0);
      return { ...c, v: c.v == null || !tot ? null : (c.v / tot) * 100 };
    });

    const table = el("table");
    const cap = el("caption", null, `${$("chart-title").textContent}. ${$("chart-sub").textContent}`);
    cap.className = "skip";
    table.append(cap);
    const thead = el("thead"); const hr = el("tr");
    const headers = [isWarCat(cat) ? "Period" : S.res === "year" ? "Year" : "Month", ...cols.map((c) => c.label)];
    headers.forEach((h, hi) => {
      const th = el("th");
      th.scope = "col";
      if (hi > 0 && cols[hi - 1].sub) th.className = cols[hi - 1].grand || (hi > 1 && !cols[hi - 2].sub) ? "sum" : "";
      const b = el("button");
      if (hi > 0) { const sw = el("span", "sw" + (cols[hi - 1].side === "Axis" ? " axisside" : "")); sw.style.setProperty("--c", colorOf(cols[hi - 1].id)); sw.setAttribute("aria-hidden", "true"); b.append(sw); }
      b.append(document.createTextNode(h + (sortCol === hi ? (sortDir > 0 ? " ▲" : " ▼") : "")));
      b.title = "Sort by this column";
      b.addEventListener("click", () => { if (sortCol === hi) sortDir = -sortDir; else { sortCol = hi; sortDir = hi === 0 ? 1 : -1; } renderTable(series, pers); });
      th.setAttribute("aria-sort", sortCol === hi ? (sortDir > 0 ? "ascending" : "descending") : "none");
      th.append(b); hr.append(th);
    });
    thead.append(hr); table.append(thead);
    const tbody = el("tbody");
    let order = pers.map((_, pi) => pi);
    if (sortCol > 0) order.sort((a, b) => ((shown[sortCol - 1][a].v ?? -Infinity) - (shown[sortCol - 1][b].v ?? -Infinity)) * sortDir);
    else if (sortCol === 0 && sortDir < 0) order.reverse();
    const cell = (c, isSum, opts) => {
      const td = el("td", isSum ? "sum" : "");
      if (c.v == null) { td.textContent = "—"; td.classList.add("na"); td.title = "No reliable figure"; return td; }
      td.textContent = fmt(c.v, cat, opts);
      const marks = (c.est ? "≈" : "") + (c.part ? "‡" : "") + (c.missing ? "*" : "");
      if (marks) td.append(el("span", "mk", marks));
      return td;
    };
    for (const pi of order) {
      const tr = el("tr");
      const th = el("td", null, pers[pi].label + (pers[pi].partial ? " ‡" : ""));
      tr.append(th);
      cols.forEach((c, ci) => tr.append(cell(shown[ci][pi], c.sub && (c.grand || !cols[ci - 1].sub), { pct, monthly })));
      tbody.append(tr);
    }
    // total row
    if ((S.measure !== "cum" || cat.kind === "rate") && pers.length > 1) {
      const tr = el("tr", "tot");
      tr.append(el("td", null, cat.kind === "rate" ? `Average, ${rangeLabel(S.from, S.to)}` : `Total, ${rangeLabel(S.from, S.to)}`));
      cols.forEach((c, ci) => tr.append(cell(totShown[ci], c.sub && (c.grand || !cols[ci - 1].sub), { pct })));
      tbody.append(tr);
    }
    table.append(tbody);
    wrap.append(table);
    $("table-key").textContent = [
      isWarCat(cat) ? "Whole-war totals only (no year-by-year figures)" : "",
      "≈ estimate or rounded figure", "‡ covers only part of a year", "* includes missing figures (incomplete)", "— no reliable figure",
      monthly && cat.kind !== "rate" ? "Monthly numbers are averages of each year's total." : "",
      pct ? "Percentages are of the total of the countries or sides shown." : "",
      cat.kind === "rate" ? "Side and overall figures are simple averages of the countries' percentages." : "",
      "Click a column heading to sort.",
    ].filter(Boolean).join(" · ");
  }

  // ---------- compare ----------
  const WHO = [
    ...D.countries.map((c) => ({ id: c.id, name: c.name, members: [c.id], side: c.side })),
    { id: "Allies", name: "Allies (U.S., U.K., USSR)", members: D.sides[0].members, side: "Allies" },
    { id: "Axis", name: "Axis (Germany, Japan, Italy)", members: D.sides[1].members, side: "Axis" },
    { id: "all", name: "All six powers", members: D.countries.map((c) => c.id), side: "total" },
  ];
  const WHOMAP = Object.fromEntries(WHO.map((w) => [w.id, w]));
  const CMP_PRESETS = [
    { label: "Allies vs Axis aircraft, 1944", rows: [["aircraft", "Allies", 1944, 1944], ["aircraft", "Axis", 1944, 1944]] },
    { label: "U.S. vs Germany tanks, 1942–44", rows: [["tanks", "us", 1942, 1944], ["tanks", "de", 1942, 1944]] },
    { label: "USSR vs Germany tanks, 1942–44", rows: [["tanks", "ussr", 1942, 1944], ["tanks", "de", 1942, 1944]] },
    { label: "U.S. aircraft: 1941 vs 1944", rows: [["aircraft", "us", 1941, 1941], ["aircraft", "us", 1944, 1944]] },
    { label: "Steel: Allies vs Axis, 1943", rows: [["steel", "Allies", 1943, 1943], ["steel", "Axis", 1943, 1943]] },
    { label: "Economy (GDP): Allies vs Axis, 1939 & 1943", rows: [["gdp", "Allies", 1939, 1939], ["gdp", "Axis", 1939, 1939], ["gdp", "Allies", 1943, 1943], ["gdp", "Axis", 1943, 1943]] },
    { label: "Japan vs U.S. aircraft, whole war", rows: [["aircraft", "jp", 1939, 1945], ["aircraft", "us", 1939, 1945]] },
    { label: "Carriers: U.S. vs Japan, 1942–45", rows: [["carriers", "us", 1942, 1945], ["carriers", "jp", 1942, 1945]] },
    { label: "Destroyers: Allies vs Axis", rows: [["destroyers", "Allies", 1939, 1945], ["destroyers", "Axis", 1939, 1945]] },
    { label: "Submachine guns: USSR vs Germany", rows: [["smgs", "ussr", 1939, 1945], ["smgs", "de", 1939, 1945]] },
    { label: "Oil: U.S. vs all Axis", rows: [["oil", "us", 1939, 1945], ["oil", "Axis", 1939, 1945]] },
    { label: "Bombers: U.S. & U.K. vs Germany & Japan", rows: [["bombers", "us", 1939, 1945], ["bombers", "uk", 1939, 1945], ["bombers", "de", 1939, 1945], ["bombers", "jp", 1939, 1945]] },
    { label: "Military spending: U.K., Germany, U.S., 1942", rows: [["milshare", "uk", 1942, 1942], ["milshare", "de", 1942, 1942], ["milshare", "us", 1942, 1942]] },
  ];
  const presetRows = (rows) => rows.map(([cat, who, y1, y2]) => ({ cat, who, from: (y1 - Y0) * 12, to: (y2 - Y0) * 12 + 11 }));

  function buildCompare() {
    const box = $("cmp-presets");
    for (const p of CMP_PRESETS) {
      const b = el("button", "tbtn sm", p.label);
      b.addEventListener("click", () => { cmpRows = presetRows(p.rows); renderCompare(); });
      box.append(b);
    }
    $("cmp-add").addEventListener("click", () => {
      if (cmpRows.length >= 4) return;
      const last = cmpRows[cmpRows.length - 1] || { cat: S.cat, who: "us", from: 0, to: NM - 1 };
      cmpRows.push({ ...last });
      renderCompare();
      const sels = $("cmp-rows").querySelectorAll(".cmprow:last-child select");
      if (sels[1]) sels[1].focus();
    });
    $("cmp-swap").addEventListener("click", () => { cmpRows.reverse(); renderCompare(); });
  }

  function monthSelect(value, cls, label) {
    const sel = el("select", cls);
    sel.setAttribute("aria-label", label);
    D.years.forEach((y) => {
      const og = el("optgroup"); og.label = String(y);
      for (let mm = 0; mm < 12; mm++) { const o = el("option", null, `${MONTHS[mm]} ${y}`); o.value = String((y - Y0) * 12 + mm); og.append(o); }
      sel.append(og);
    });
    sel.value = String(value);
    return sel;
  }

  function renderCompare() {
    const rowsBox = $("cmp-rows");
    rowsBox.replaceChildren();
    cmpRows.forEach((r, k) => {
      const row = el("div", "cmprow");
      const lt = el("span", "lt", String.fromCharCode(65 + k)); lt.setAttribute("aria-hidden", "true");
      const cs = el("select", "csel"); cs.setAttribute("aria-label", `Row ${String.fromCharCode(65 + k)}: data set`);
      for (const g of GROUPS) {
        const og = el("optgroup"); og.label = g;
        for (const c of D.categories.filter((x) => x.group === g)) { const o = el("option", null, `${c.icon} ${c.name}${isWarCat(c) ? " (whole war)" : ""}`); o.value = c.id; og.append(o); }
        cs.append(og);
      }
      cs.value = r.cat;
      cs.addEventListener("change", () => { r.cat = cs.value; renderCompare(); });
      const ws = el("select", "wsel"); ws.setAttribute("aria-label", `Row ${String.fromCharCode(65 + k)}: country or side`);
      for (const w of WHO) { const o = el("option", null, w.name); o.value = w.id; ws.append(o); }
      ws.value = r.who;
      ws.addEventListener("change", () => { r.who = ws.value; renderCompare(); });
      const fs = monthSelect(r.from, "f", `Row ${String.fromCharCode(65 + k)}: from`);
      const ts = monthSelect(r.to, "t", `Row ${String.fromCharCode(65 + k)}: to`);
      fs.addEventListener("change", () => { r.from = Number(fs.value); if (r.from > r.to) r.to = r.from; renderCompare(); });
      ts.addEventListener("change", () => { r.to = Number(ts.value); if (r.from > r.to) r.from = r.to; renderCompare(); });
      const rm = el("button", "tbtn icon rm", "×");
      rm.setAttribute("aria-label", `Remove row ${String.fromCharCode(65 + k)}`);
      rm.disabled = cmpRows.length <= 1;
      rm.addEventListener("click", () => { cmpRows.splice(k, 1); renderCompare(); });
      if (isWarCat(CAT[r.cat])) { fs.disabled = true; ts.disabled = true; fs.title = ts.title = "Whole-war totals only"; }
      row.append(lt, cs, ws, fs, ts, rm);
      rowsBox.append(row);
    });
    $("cmp-add").disabled = cmpRows.length >= 4;

    // results grouped by data set
    const res = $("cmp-result");
    res.replaceChildren();
    const results = cmpRows.map((r, k) => {
      const months = []; for (let i = r.from; i <= r.to; i++) months.push(i);
      return { r, k, letter: String.fromCharCode(65 + k), agg: aggregate(r.cat, WHOMAP[r.who].members, months, S.atWar) };
    });
    const groups = [];
    for (const x of results) { let g = groups.find((g) => g.cat === x.r.cat); if (!g) groups.push(g = { cat: x.r.cat, items: [] }); g.items.push(x); }
    const desc = (x) => `${CTRY[x.r.who] ? nameIn(CAT[x.r.cat], x.r.who) : WHOMAP[x.r.who].name.replace(/ \(.*\)$/, "")}, ${isWarCat(CAT[x.r.cat]) ? "whole war" : rangeLabel(x.r.from, x.r.to)}`;

    // headline sentence for A vs B
    if (results.length >= 2 && results[0].r.cat === results[1].r.cat && results[0].agg.v && results[1].agg.v) {
      const a = results[0], b = results[1], cat = CAT[a.r.cat];
      const ratio = b.agg.v / a.agg.v;
      let s;
      if (cat.kind === "rate") s = `${cat.name}: B (${desc(b)}) was ${fmt(b.agg.v, cat)} and A (${desc(a)}) was ${fmt(a.agg.v, cat)}, a difference of ${Math.abs(b.agg.v - a.agg.v).toFixed(0)} percentage points.`;
      else if (ratio >= 1) s = `${cat.name}: B (${desc(b)}) is ${ratio.toFixed(1)} times A (${desc(a)}). That is ${fmt(b.agg.v - a.agg.v, cat)} more.`;
      else s = `${cat.name}: A (${desc(a)}) is ${(1 / ratio).toFixed(1)} times B (${desc(b)}). That is ${fmt(a.agg.v - b.agg.v, cat)} more.`;
      res.append(el("p", "cmpbig", s));
    }

    for (const g of groups) {
      const cat = CAT[g.cat];
      const box = el("div", "cmpgroup");
      box.append(el("h3", null, `${cat.icon} ${cat.name} (${cat.kind === "rate" ? "average percent of national income" : cat.unitLong})`));
      const max = Math.max(...g.items.map((x) => x.agg.v || 0)) || 1;
      const first = g.items[0];
      for (const x of g.items) {
        const row = el("div", "cbar");
        const lab = el("div", "cl");
        lab.append(el("b", null, x.letter), document.createTextNode(desc(x)));
        const track = el("div", "track");
        const fill = el("div", "fill");
        const pctW = x.agg.v ? (x.agg.v / max) * 100 : 0;
        fill.style.width = `${pctW}%`;
        fill.style.background = colorOf(x.r.who === "all" ? "total" : x.r.who);
        if (WHOMAP[x.r.who].side === "Axis") fill.style.backgroundImage = "repeating-linear-gradient(135deg, transparent 0 4px, color-mix(in srgb, var(--surface) 40%, transparent) 4px 7px)";
        const val = el("span", "cv", (x.agg.est ? "≈ " : "") + fmt(x.agg.v, cat) + (x.agg.missing ? " *" : ""));
        val.style.left = pctW > 62 ? "8px" : `calc(${pctW}% + 8px)`;
        if (pctW > 62) val.style.color = "#fff";
        track.append(fill, val);
        row.append(lab, track);
        if (x !== first && first.agg.v && x.agg.v) {
          const rr = x.agg.v / first.agg.v;
          let t;
          if (cat.kind === "rate") t = `${x.agg.v >= first.agg.v ? "+" : "−"}${Math.abs(x.agg.v - first.agg.v).toFixed(0)} points compared with ${first.letter}`;
          else t = rr >= 1 ? `${rr.toFixed(rr < 10 ? 2 : 1)}× ${first.letter} (${fmt(x.agg.v - first.agg.v, cat)} more)` : `${Math.round(rr * 100)}% of ${first.letter} (${fmt(first.agg.v - x.agg.v, cat)} less)`;
          row.append(el("div", "ratio", t));
        } else if (x.agg.v == null) row.append(el("div", "ratio", "No figures for this choice. Try another time period."));
        box.append(row);
      }
      res.append(box);
    }
    const notes = [];
    if (groups.length > 1) notes.push("Different data sets use different units, so each is drawn on its own scale and only compared within its group.");
    if (results.some((x) => x.agg.missing)) notes.push("* Some figures are missing for this choice, so the total is incomplete.");
    if (results.some((x) => x.agg.est)) notes.push("≈ includes estimated figures.");
    if (results.some((x) => isWarCat(CAT[x.r.cat]))) notes.push("Whole-war data sets ignore the From/to months.");
    if (results.some((x) => (x.r.from % 12 !== 0 || x.r.to % 12 !== 11) && CAT[x.r.cat].kind !== "rate" && !isWarCat(CAT[x.r.cat]))) notes.push("Periods that start or end partway through a year use each year's monthly average.");
    notes.push(S.atWar ? "\"Only count months at war\" is ON (set on the left)." : "\"Only count months at war\" is off (set on the left).");
    $("cmp-note").textContent = notes.join(" ");
  }

  // ---------- dialogs ----------
  function buildDialogs() {
    const open = (id) => { const d = $(id); if (!d.open) d.showModal(); };
    $("btn-help").addEventListener("click", () => open("help"));
    $("btn-about").addEventListener("click", () => open("about"));
    $("btn-study").addEventListener("click", () => open("study"));
    document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => $(b.dataset.close).close()));
    document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

    // about: war dates
    const aw = $("about-war");
    for (const c of D.countries) {
      const li = el("li");
      li.append(el("b", null, `${c.name} (${c.side}): `), document.createTextNode(`${rangeLabel(idxOf(c.war[0]), idxOf(c.war[1]))}. ${c.warNote}`));
      aw.append(li);
    }
    // which data sets have what kind of time detail
    const kinds = $("about-kinds");
    const addKind = (label, list) => { const li = el("li"); li.append(el("b", null, label + ": "), document.createTextNode(list.map((c) => c.name).join(", ") + ".")); kinds.append(li); };
    addKind("Exact months (every ship counted in the month it entered service)", D.categories.filter((c) => c.dated && !c.values));
    addKind("Year by year (the monthly view shows each year's average)", D.categories.filter((c) => !isWarCat(c) && !(c.dated && !c.values)));
    addKind("Whole-war totals only (the time controls are turned off)", D.categories.filter(isWarCat));
    // sources
    const src = $("about-sources");
    for (const c of D.categories) { const li = el("li"); li.append(el("b", null, c.name + ": "), document.createTextNode(c.source)); src.append(li); }
    const li = el("li"); li.append(el("b", null, "Events and facts: "), document.createTextNode("standard histories of the war, including Overy, Why the Allies Won; Harrison, ed., The Economics of World War II; and Adam Tooze, The Wages of Destruction (2006).")); src.append(li);

    // study guide
    const qs = $("study-questions");
    D.questions.forEach((q) => {
      const li = el("li");
      li.append(el("div", null, q.q));
      const h = el("div", "qh");
      h.append(el("span", null, "Hint: " + q.hint));
      const b = el("button", "tbtn sm", "Set it up ▶");
      b.addEventListener("click", () => { applySetup(q.setup); $("study").close(); $("results").focus(); });
      h.append(b);
      li.append(h);
      qs.append(li);
    });
    const dl = $("study-terms");
    for (const [term, def] of D.glossary) dl.append(el("dt", null, term), el("dd", null, def));
  }

  function applySetup(su) {
    const v = S.view;
    S = DEFAULT(); S.view = v;
    if (su.cat) S.cat = su.cat;
    if (su.group) S.group = su.group;
    if (su.countries) S.countries = su.countries === "all" ? new Set(D.countries.map((c) => c.id)) : new Set(su.countries);
    if (su.view) S.view = su.view;
    if (su.events != null) S.events = su.events;
    if (su.atWar) S.atWar = true;
    if (su.compare) cmpRows = presetRows(su.compare);
    update();
  }

  // ---------- facts, theme ----------
  function buildMisc() {
    let fi = 0;
    const showFact = () => { $("fact-text").textContent = D.facts[fi % D.facts.length]; };
    $("fact-next").addEventListener("click", () => { fi++; showFact(); });
    showFact();
    const themeBtn = $("btn-theme");
    const themes = [["auto", "🌓", "automatic"], ["light", "☀️", "light"], ["dark", "🌙", "dark"]];
    let ti = 0;
    themeBtn.addEventListener("click", () => {
      ti = (ti + 1) % themes.length;
      const [id, icon, name] = themes[ti];
      if (id === "auto") delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = id;
      themeBtn.textContent = icon;
      themeBtn.setAttribute("aria-label", `Color theme: ${name}`);
    });
    let rt = null, lastW = 0;
    window.addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(() => { const w = $("chartwrap").clientWidth; if (w !== lastW) { lastW = w; if (S.view === "bar" || S.view === "line") update(); } }, 120);
    });
  }

  buildControls();
  buildCompare();
  buildDialogs();
  buildMisc();
  update();
})();
