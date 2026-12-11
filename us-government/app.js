/* How the U.S. Government Works — interactive diagram.
   No network, no storage: the current view is kept in the address (#...) so it can be bookmarked or shared.
   All page content is built with createElement / textContent. */
(function () {
  "use strict";

  const S = window.GOV_STATS;
  const NODES = window.GOV_NODES;
  const EDGES = window.GOV_EDGES;
  const EVENTS = window.GOV_EVENTS.slice().sort((a, b) => a.y - b.y);
  const MIN_YEAR = 1781, MAX_YEAR = 2026;
  const byId = new Map(NODES.map((n) => [n.id, n]));
  const kids = new Map();
  for (const n of NODES) if (n.parent) { if (!kids.has(n.parent)) kids.set(n.parent, []); kids.get(n.parent).push(n); }

  // ---------------------------------------------------------------- labels
  const METHODS = {
    direct: { label: "Elected by voters", short: "Elected" },
    indirect: { label: "Chosen indirectly (Electoral College or legislature)", short: "Indirect" },
    consent: { label: "Appointed, with Senate or legislative approval", short: "Appointed + confirmed" },
    appointed: { label: "Appointed or hired (no confirmation vote)", short: "Appointed" },
    internal: { label: "Chosen by members of its own body", short: "Chosen by members" },
    varies: { label: "Varies by state or place", short: "Varies" },
    na: { label: "Not an office (a document, body or group)", short: "" },
  };
  const BRANCHES = { legislative: "Legislative", executive: "Executive", judicial: "Judicial" };
  const LEVELS = { foundation: "Foundation", federal: "Federal", state: "State", local: "Local" };
  const EDGE_TYPES = {
    h: { key: "hierarchy", label: "Part of / oversees", desc: "solid gray" },
    s: { key: "select", label: "Chooses (elects, nominates, confirms)", desc: "dotted green" },
    c: { key: "checks", label: "Checks and balances", desc: "dashed red" },
    f: { key: "federal", label: "Federalism (between levels)", desc: "dash-dot purple" },
  };
  const TYPE_LETTER = { hierarchy: "h", select: "s", checks: "c", federal: "f" };
  const KINDS = { founding: "Founding", amendment: "Amendment", law: "Law", case: "Court case", agency: "New agency", event: "Event" };

  // Where each box goes. Rows list node ids; only boxes that exist in the chosen year are drawn.
  const LAYOUT = [
    { id: "foundation", label: "Foundation: the people and the Constitution", rows: [["people"], ["articles", "constitution", "electoral-college"]] },
    { id: "federal", label: "Federal (national) government", cols: [
      { branch: "legislative", title: "Legislative branch · makes laws", rows: [["congress", "confed-congress"], ["senate", "house", "president-of-congress", "committee-of-states"], ["senate-leadership", "house-leadership"], ["committees"], ["leg-agencies", "confed-depts"]] },
      { branch: "executive", title: "Executive branch · carries out laws", rows: [["president", "no-executive"], ["vice-president", "eop"], ["cabinet"], ["departments"], ["independent-agencies"]] },
      { branch: "judicial", title: "Judicial branch · interprets laws", rows: [["supreme-court", "no-judiciary", "court-capture"], ["courts-of-appeals"], ["district-courts"], ["special-courts"], ["judicial-agencies"]] },
    ] },
    { id: "state", label: "State governments", head: ["states"], cols: [
      { branch: "legislative", title: "Legislative", rows: [["state-legislature"]] },
      { branch: "executive", title: "Executive", rows: [["governor"], ["state-officials"], ["state-agencies"]] },
      { branch: "judicial", title: "Judicial", rows: [["state-supreme-court"], ["state-appellate"], ["state-trial"]] },
    ] },
    { id: "local", label: "Local governments · and other self-governing communities", head: ["local-gov"], rows: [["county", "municipality", "township", "school-district", "special-district"]], side: ["tribal", "dc-territories"] },
  ];
  const BAND_OF = {};
  LAYOUT.forEach((b, i) => {
    const all = [...(b.head || []), ...(b.rows || []).flat(), ...(b.side || []), ...(b.cols || []).flatMap((c) => c.rows.flat())];
    for (const id of all) BAND_OF[id] = i;
  });
  const bandIndex = (id) => { let n = byId.get(id); while (n && BAND_OF[n.id] == null) n = byId.get(n.parent); return n ? BAND_OF[n.id] : 0; };

  // ---------------------------------------------------------------- helpers
  function h(tag, attrs, ...children) {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
      else if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
    return e;
  }
  const SVGNS = "http://www.w3.org/2000/svg";
  function s(tag, attrs) { const e = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); return e; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const alive = (n, y) => n && (n.since == null || n.since <= y) && !(n.until && n.until <= y);
  const inRange = (o, y) => (o.from == null || o.from <= y) && (o.to == null || y < o.to);
  function nameAt(n, y) { if (n.names) for (const o of n.names) if (inRange(o, y)) return o.name; return n.name; }
  function methodAt(n, y) { if (n.methods) for (const o of n.methods) if (inRange(o, y)) return o.m; return n.method || "na"; }
  function chosenList(n) { if (!n.chosen) return []; return typeof n.chosen === "string" ? [{ text: n.chosen }] : n.chosen; }
  function chosenAt(n, y) { const l = chosenList(n); return l.find((o) => inRange(o, y)) || l[l.length - 1] || null; }
  function sizeAt(n, y) { return typeof n.size === "function" ? n.size(y) : n.size || null; }
  const yearsText = (n) => (n.until ? `${n.since}–${n.until}` : n.since <= 1781 ? "Since before 1789" : `Since ${n.since}`);
  const ordinal = (k) => k + (k % 10 === 1 && k % 100 !== 11 ? "st" : k % 10 === 2 && k % 100 !== 12 ? "nd" : k % 10 === 3 && k % 100 !== 13 ? "rd" : "th");
  function eraOf(y) {
    if (y < 1789) return "Articles of Confederation (1781–1789)";
    if (y < 1801) return "The new republic (1789–1800)";
    if (y < 1829) return "Early republic (1801–1828)";
    if (y < 1861) return "Jacksonian and antebellum era (1829–1860)";
    if (y < 1878) return "Civil War and Reconstruction (1861–1877)";
    if (y < 1900) return "Gilded Age (1878–1899)";
    if (y < 1920) return "Progressive Era (1900–1919)";
    if (y < 1933) return "1920s and early Depression (1920–1932)";
    if (y < 1946) return "New Deal and World War II (1933–1945)";
    if (y < 1992) return "Cold War (1946–1991)";
    if (y < 2001) return "After the Cold War (1992–2000)";
    return "21st century (2001–today)";
  }
  function link(t, u) { return h("a", { href: u, target: "_blank", rel: "noopener noreferrer" }, t, h("span", { class: "sr" }, " (opens official site in a new tab)"), " ↗"); }

  // ---------------------------------------------------------------- state (kept in the address)
  const DEFAULTS = { view: "diagram", y: MAX_YEAR, sel: "", layers: "hscf", levels: "fsl", color: "branch", detail: "full", labels: "focus", zoom: "fit", text: "m", trace: "" };
  const state = Object.assign({}, DEFAULTS);
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    for (const k of Object.keys(DEFAULTS)) if (p.has(k)) state[k] = p.get(k);
    state.y = clamp(parseInt(state.y, 10) || MAX_YEAR, MIN_YEAR, MAX_YEAR);
    if (!byId.has(state.sel)) state.sel = "";
  }
  function writeHash() {
    const p = new URLSearchParams();
    for (const k of Object.keys(DEFAULTS)) if (String(state[k]) !== String(DEFAULTS[k])) p.set(k, state[k]);
    const str = p.toString();
    history.replaceState(null, "", str ? "#" + str : location.pathname + location.search);
  }
  const has = (k, letter) => String(state[k]).includes(letter);

  // ---------------------------------------------------------------- theme & text size
  document.getElementById("themeBtn").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    if (state.view === "diagram") requestAnimationFrame(drawLines);
  });

  // ---------------------------------------------------------------- year bar
  const yearRange = document.getElementById("yearRange"), yearNum = document.getElementById("yearNum");
  const ticks = document.getElementById("ticks");
  for (const ev of EVENTS) {
    const t = h("span", { class: `tick k-${ev.kind}`, title: `${ev.y}: ${ev.title}` });
    t.style.left = `${((ev.y - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100}%`;
    ticks.append(t);
  }
  yearRange.addEventListener("input", () => setYear(+yearRange.value));
  yearNum.addEventListener("change", () => setYear(+yearNum.value));
  document.getElementById("prevEvent").addEventListener("click", () => { const e = [...EVENTS].reverse().find((x) => x.y < state.y); setYear(e ? e.y : MIN_YEAR); });
  document.getElementById("nextEvent").addEventListener("click", () => { const e = EVENTS.find((x) => x.y > state.y); setYear(e ? e.y : MAX_YEAR); });
  let playTimer = null;
  const playBtn = document.getElementById("playBtn");
  playBtn.addEventListener("click", () => (playTimer ? stopPlay() : startPlay()));
  function startPlay() {
    if (state.y >= MAX_YEAR) setYear(MIN_YEAR);
    playBtn.textContent = "⏸ Pause"; playBtn.setAttribute("aria-pressed", "true");
    const tick = () => { if (state.y >= MAX_YEAR) return stopPlay(); setYear(state.y + 1, true); playTimer = setTimeout(tick, +document.getElementById("speedSel").value); };
    playTimer = setTimeout(tick, 50);
  }
  function stopPlay() { clearTimeout(playTimer); playTimer = null; playBtn.textContent = "▶ Play"; playBtn.setAttribute("aria-pressed", "false"); }

  function cabinetCount(y) { return NODES.filter((n) => n.cabinetSince && n.cabinetSince <= y && alive(n, y)).length; }
  function updateYearBar() {
    const y = state.y;
    yearRange.value = y; yearNum.value = y;
    document.getElementById("eraLabel").textContent = eraOf(y);
    const st = document.getElementById("yearStats");
    const bits = y < 1789
      ? [`${S.states(y)} states`, "1 vote per state in Congress", "no president", "no national courts"]
      : [`${S.states(y)} states`, `${S.senators(y)} senators`, `${S.house(y)} representatives`, `${S.justices(y).n} justices`,
        `${cabinetCount(y)} Cabinet departments`, `${S.amendments(y)} amendments`, `${ordinal(S.congress(y))} Congress`];
    st.replaceChildren(...bits.map((b) => h("span", null, b)));
    const evs = EVENTS.filter((e) => e.y === y);
    const box = document.getElementById("yearEvents");
    const next = EVENTS.find((e) => e.y > y);
    box.replaceChildren(...[
      ...evs.map((e) => h("button", { type: "button", class: `evchip k-${e.kind}`, onclick: () => showEvent(e) }, h("b", null, `${KINDS[e.kind]}: `), e.title)),
      evs.length ? null : h("span", { class: "muted" }, "No major turning point in this year."),
      next ? h("button", { type: "button", class: "linkbtn", onclick: () => setYear(next.y) }, `Next change: ${next.y} · ${next.title} →`) : null,
    ].filter(Boolean));
  }
  function showEvent(e) {
    stopPlay();
    state.y = e.y; state.trace = ""; flashIds = new Set(e.nodes);
    updateYearBar();
    if (!["diagram", "outline"].includes(state.view)) state.view = "diagram";
    render();
    if (state.view === "diagram") scrollToFirst(e.nodes);
    openPanelEvent(e);
    writeHash();
  }

  let flashIds = new Set();
  function setYear(y, playing) {
    y = clamp(Math.round(y), MIN_YEAR, MAX_YEAR);
    if (!playing) stopPlay();
    const prev = state.y;
    state.y = y;
    flashIds = new Set(NODES.filter((n) => alive(n, y) && !alive(n, prev)).map((n) => n.id));
    updateYearBar();
    if (["diagram", "outline", "positions"].includes(state.view)) render(true);
    if (state.sel && !document.getElementById("panel").hidden) openPanel(state.sel, true);
    writeHash();
  }

  // ---------------------------------------------------------------- navigation
  const main = document.getElementById("main");
  document.getElementById("nav").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-view]");
    if (!b) return;
    state.view = b.dataset.view; state.trace = "";
    render(); writeHash(); main.focus({ preventScroll: true }); window.scrollTo(0, 0);
  });

  const VIEWS = { diagram: viewDiagram, outline: viewOutline, positions: viewPositions, processes: viewProcesses, compare: viewCompare, timeline: viewTimeline, glossary: viewGlossary, quiz: viewQuiz, about: viewAbout };
  let diagramScroll = null;
  function render(keepScroll) {
    if (!VIEWS[state.view]) state.view = "diagram";
    for (const b of document.querySelectorAll("#nav button")) b.setAttribute("aria-current", b.dataset.view === state.view ? "page" : "false");
    document.getElementById("yearbar").hidden = !["diagram", "outline", "positions"].includes(state.view);
    document.body.dataset.view = state.view;
    const vp = document.getElementById("viewport");
    if (keepScroll && vp) diagramScroll = [vp.scrollLeft, vp.scrollTop];
    main.replaceChildren();
    VIEWS[state.view]();
  }

  // =====================================================================
  //  DIAGRAM
  // =====================================================================
  let els = new Map(); // node id -> element in the diagram
  let canvas, viewport, svg, labelSvg, scale = 1;
  const CANVAS_W = 1320;

  function viewDiagram() {
    document.title = "How the U.S. Government Works";
    const y = state.y;

    // ---- controls
    const layerBoxes = Object.entries(EDGE_TYPES).map(([k, t]) =>
      h("label", { class: `chk line-${t.key}` }, h("input", { type: "checkbox", checked: has("layers", k), onchange: (e) => { state.layers = toggleLetter(state.layers, k, e.target.checked); drawLines(); writeHash(); } }),
        swatch(t.key), t.label));
    const levelBoxes = [["f", "Federal"], ["s", "State"], ["l", "Local & tribal"]].map(([k, t]) =>
      h("label", { class: "chk" }, h("input", { type: "checkbox", checked: has("levels", k), onchange: (e) => { state.levels = toggleLetter(state.levels, k, e.target.checked); render(true); writeHash(); } }), t));
    const sel = (id, label, opts, key, after) => h("label", { class: "field" }, label,
      h("select", { id, onchange: (e) => { state[key] = e.target.value; after ? after() : render(true); writeHash(); } },
        opts.map(([v, t]) => h("option", { value: v, selected: state[key] === v }, t))));
    const search = buildSearch();
    const zoomOut = h("button", { type: "button", class: "iconbtn", "aria-label": "Zoom out", title: "Zoom out", onclick: () => setZoom(scale / 1.2) }, "−");
    const zoomIn = h("button", { type: "button", class: "iconbtn", "aria-label": "Zoom in", title: "Zoom in", onclick: () => setZoom(scale * 1.2) }, "+");
    const zoomLabel = h("span", { class: "zoomlabel", id: "zoomLabel" });
    const fitBtn = h("button", { type: "button", class: "btn small", onclick: () => { state.zoom = "fit"; applyZoom(); writeHash(); } }, "Fit width");
    const copyBtn = h("button", { type: "button", class: "btn small", onclick: async (e) => {
      writeHash();
      try { await navigator.clipboard.writeText(location.href); e.target.textContent = "Link copied ✓"; } catch { e.target.textContent = "Copy the address bar"; }
      setTimeout(() => (e.target.textContent = "Copy link to this view"), 2000);
    } }, "Copy link to this view");
    const printBtn = h("button", { type: "button", class: "btn small", onclick: () => window.print() }, "Print");

    const controls = h("details", { class: "controls card", open: window.innerWidth > 900 ? true : null },
      h("summary", null, "Customize the diagram"),
      h("div", { class: "ctlgrid" },
        h("fieldset", null, h("legend", null, "Lines to show"), layerBoxes),
        h("fieldset", null, h("legend", null, "Levels of government"), levelBoxes),
        h("fieldset", null, h("legend", null, "Display"),
          sel("colorSel", "Color boxes by", [["branch", "Branch"], ["method", "How officials are chosen"], ["level", "Level of government"], ["none", "No color"]], "color"),
          sel("detailSel", "Detail", [["full", "Show departments and offices inside boxes"], ["compact", "Main boxes only"]], "detail"),
          sel("labelSel", "Line labels", [["focus", "For the selected box"], ["all", "Always (busy)"], ["none", "Never"]], "labels", () => drawLines()),
          sel("textSel", "Text size", [["s", "Small"], ["m", "Medium"], ["l", "Large"]], "text")),
        h("fieldset", null, h("legend", null, "Find & share"), search,
          h("div", { class: "row-btns" }, zoomOut, zoomLabel, zoomIn, fitBtn), h("div", { class: "row-btns" }, copyBtn, printBtn))));

    const legend = h("div", { class: "legend", id: "legend" });
    buildLegend(legend);

    const trace = state.trace ? buildTraceBar() : null;

    // ---- canvas
    svg = s("svg", { class: "lines", "aria-hidden": "true" });
    labelSvg = s("svg", { class: "lines labels", "aria-hidden": "true" });
    canvas = h("div", { class: `canvas color-${state.color} text-${state.text} detail-${state.detail}`, id: "canvas" });
    canvas.style.width = CANVAS_W + "px";
    canvas.append(svg);
    els = new Map();
    for (const band of LAYOUT) {
      const lvl = band.id === "federal" ? "f" : band.id === "state" ? "s" : band.id === "local" ? "l" : null;
      if (lvl && !has("levels", lvl)) continue;
      const b = buildBand(band, y);
      if (b) canvas.append(b);
    }
    canvas.append(labelSvg);
    const sizer = h("div", { class: "sizer", id: "sizer" }, canvas);
    viewport = h("div", { class: "viewport", id: "viewport", tabindex: "0", "aria-label": "Diagram of the U.S. government. Use the Outline view for a text version." }, sizer);
    viewport.addEventListener("click", (ev) => { if (ev.target === viewport || ev.target === sizer || ev.target === canvas || ev.target.classList.contains("band") || ev.target.classList.contains("bandlabel")) { closePanel(); } });

    const tip = window.innerWidth < 700 ? h("p", { class: "tip" }, "On a small screen? Pinch or use + / − to zoom, tap any box for details, or try the ",
      h("button", { type: "button", class: "linkbtn", onclick: () => { state.view = "outline"; render(); writeHash(); } }, "Outline view"), ".") : null;

    main.append(...[h("div", { class: "diagramtop" }, controls), legend, tip, trace, viewport].filter(Boolean));
    requestAnimationFrame(() => {
      applyZoom();
      if (diagramScroll) { viewport.scrollLeft = diagramScroll[0]; viewport.scrollTop = diagramScroll[1]; diagramScroll = null; }
      if (state.trace) { const st = currentTraceStep(); if (st) scrollToFirst(st.n); }
    });
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (canvas && canvas.isConnected) { if (state.zoom === "fit") applyZoom(); else drawLines(); } }); ro.observe(viewport); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => canvas.isConnected && drawLines());
  }
  function swatch(type) {
    const g = s("svg", { class: "swatch", viewBox: "0 0 28 8", "aria-hidden": "true" });
    g.append(s("line", { x1: 1, y1: 4, x2: 27, y2: 4, class: `ln t-${type}` }));
    return g;
  }
  function toggleLetter(str, k, on) { str = String(str).replace(k, ""); return on ? str + k : str; }

  function buildLegend(legend) {
    const items = [];
    if (state.color === "branch") items.push(...Object.entries(BRANCHES).map(([k, t]) => [`b-${k}`, t]), ["b-none", "Not part of one branch"]);
    if (state.color === "method") items.push(...Object.entries(METHODS).map(([k, t]) => [`m-${k}`, t.label]));
    if (state.color === "level") items.push(...Object.entries(LEVELS).map(([k, t]) => [`l-${k}`, t]));
    legend.replaceChildren(
      items.length ? h("span", { class: "legtitle" }, state.color === "method" ? "How chosen:" : state.color === "level" ? "Level:" : "Branch:") : null,
      ...items.map(([c, t]) => h("span", { class: "legitem" }, h("span", { class: `legsw ${c}` }), t)),
      h("span", { class: "legitem" }, h("span", { class: "badge new" }, "NEW"), "created in the last 10 years"),
      h("span", { class: "muted legnote" }, "Click any box for its powers, how it is chosen and its history."));
  }

  function nodeClasses(n, y) {
    const m = methodAt(n, y);
    const c = [`b-${n.branch || "none"}`, `m-${m}`, `l-${n.level}`];
    if (n.ghost) c.push("ghost");
    if (flashIds.has(n.id)) c.push("flash");
    if (state.sel === n.id) c.push("selected");
    return c.join(" ");
  }

  function metaLine(n, y) {
    const m = METHODS[methodAt(n, y)];
    const bits = [];
    if (m && m.short) bits.push(m.short);
    const sz = n.id === "senate" ? `${S.senators(y)} members` : n.id === "house" ? `${S.house(y)} members` : n.id === "supreme-court" ? `${S.justices(y).n} justices` : n.id === "states" ? `${S.states(y)} states` : null;
    if (sz) bits.push(sz);
    return bits.join(" · ");
  }

  function buildCard(id, y) {
    const n = byId.get(id);
    if (!alive(n, y)) return null;
    const chips = (kids.get(id) || []).filter((k) => k.chip && alive(k, y));
    const isGroup = chips.length > 0;
    const card = h("div", { class: "node " + nodeClasses(n, y) + (isGroup ? " group" : ""), "data-id": id });
    const isNew = n.since >= 1789 && y - n.since < 10;
    const head = h("button", { type: "button", class: "nodehead", "aria-pressed": state.sel === id ? "true" : "false", onclick: () => selectNode(id) },
      h("span", { class: "nname" }, nameAt(n, y), isNew ? h("span", { class: "badge new" }, "NEW") : null),
      h("span", { class: "nmeta" }, metaLine(n, y)),
      h("span", { class: "nshort" }, n.short));
    card.append(head);
    els.set(id, card);
    if (isGroup) {
      const sorted = chips.slice().sort((a, b) => (a.succession || 99) - (b.succession || 99) || 0);
      const list = h("div", { class: "chips" }, sorted.map((k) => {
        const kNew = k.since >= 1789 && y - k.since < 10;
        const chip = h("button", { type: "button", class: `chip ${nodeClasses(k, y)}`, "data-id": k.id, title: k.short, "aria-pressed": state.sel === k.id ? "true" : "false", onclick: () => selectNode(k.id) },
          nameAt(k, y), state.detail === "full" && k.cabinetSince ? h("span", { class: "chipyr" }, String(k.since)) : null, kNew ? h("span", { class: "badge new" }, "NEW") : null);
        els.set(k.id, chip);
        return chip;
      }));
      card.append(state.detail === "compact" ? h("span", { class: "chipcount" }, `${chips.length} ${chips.length === 1 ? "part" : "parts"} · click for list`) : list);
    }
    return card;
  }

  function buildRows(rows, y) {
    const out = [];
    for (const row of rows) {
      const cards = row.map((id) => buildCard(id, y)).filter(Boolean);
      if (cards.length) out.push(h("div", { class: "row" }, cards));
    }
    return out;
  }

  function buildBand(band, y) {
    const b = h("section", { class: `band band-${band.id}`, "data-band": band.id, "aria-label": band.label });
    b.append(h("div", { class: "bandlabel" }, band.label));
    if (band.head) b.append(...buildRows([band.head], y));
    if (band.rows && !band.side) b.append(...buildRows(band.rows, y));
    if (band.side) {
      const sideCards = band.side.map((id) => buildCard(id, y)).filter(Boolean);
      b.append(h("div", { class: "localgrid" }, h("div", { class: "localmain" }, buildRows(band.rows, y)),
        sideCards.length ? h("div", { class: "localside" }, h("div", { class: "coltitle" }, "Self-governing under federal law"), sideCards) : null));
    }
    if (band.cols) {
      b.append(h("div", { class: `cols cols-${band.id}` }, band.cols.map((c) =>
        h("div", { class: `col col-${c.branch}` }, h("div", { class: `coltitle t-${c.branch}` }, c.title), buildRows(c.rows, y)))));
    }
    return b;
  }

  // ---- zoom
  function applyZoom() {
    if (!viewport || !canvas) return;
    if (state.zoom === "fit") scale = clamp((viewport.clientWidth - 4) / CANVAS_W, 0.25, 1.4);
    else scale = clamp(parseFloat(state.zoom) || 1, 0.25, 2.5);
    canvas.style.transform = `scale(${scale})`;
    const sizer = document.getElementById("sizer");
    sizer.style.width = Math.ceil(CANVAS_W * scale) + "px";
    sizer.style.height = Math.ceil(canvas.offsetHeight * scale) + "px";
    const zl = document.getElementById("zoomLabel"); if (zl) zl.textContent = Math.round(scale * 100) + "%";
    drawLines();
  }
  function setZoom(z) {
    const cx = (viewport.scrollLeft + viewport.clientWidth / 2) / scale, cy = (viewport.scrollTop + viewport.clientHeight / 2) / scale;
    state.zoom = clamp(z, 0.25, 2.5).toFixed(2);
    applyZoom();
    viewport.scrollLeft = cx * scale - viewport.clientWidth / 2;
    viewport.scrollTop = cy * scale - viewport.clientHeight / 2;
    writeHash();
  }

  // ---- lines
  function visibleEl(id) {
    let n = byId.get(id);
    while (n) {
      const e = els.get(n.id);
      if (e && e.isConnected && e.offsetParent !== null) return e;
      n = byId.get(n.parent);
    }
    return null;
  }
  function boxOf(e) {
    const cr = canvas.getBoundingClientRect(), r = e.getBoundingClientRect();
    const x = (r.left - cr.left) / scale, y = (r.top - cr.top) / scale, w = r.width / scale, hgt = r.height / scale;
    return { x, y, w, h: hgt, cx: x + w / 2, cy: y + hgt / 2, r: x + w, b: y + hgt };
  }

  function focusSet() {
    const id = state.trace ? null : hoverId || state.sel;
    if (!id) return null;
    return id;
  }

  function currentEdges() {
    const y = state.y, out = [];
    for (const n of NODES) {
      if (!n.parent || n.chip || !alive(n, y)) continue;
      out.push({ from: n.parent, to: n.id, type: "hierarchy", label: "", key: `h:${n.parent}>${n.id}` });
    }
    for (const e of EDGES) {
      if (e.since && e.since > y) continue;
      if (e.until && e.until <= y) continue;
      out.push(Object.assign({}, e, { key: `${e.type}:${e.from}>${e.to}` }));
    }
    return out.filter((e) => alive(byId.get(e.from), y) && alive(byId.get(e.to), y));
  }

  let hoverId = null;
  function drawLines() {
    if (!canvas || !canvas.isConnected) return;
    const W = CANVAS_W, H = canvas.offsetHeight;
    for (const g of [svg, labelSvg]) { g.setAttribute("width", W); g.setAttribute("height", H); g.setAttribute("viewBox", `0 0 ${W} ${H}`); g.replaceChildren(); }
    const defs = s("defs");
    for (const t of ["hierarchy", "select", "checks", "federal"]) {
      const m = s("marker", { id: `arrow-${t}`, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
      m.append(s("path", { d: "M0,0 L10,5 L0,10 z", class: `arrowhead t-${t}` }));
      defs.append(m);
    }
    svg.append(defs);

    // band backgrounds
    for (const band of canvas.querySelectorAll(".band")) {
      const bx = boxOf(band);
      svg.append(s("rect", { x: bx.x, y: bx.y, width: bx.w, height: bx.h, rx: 18, class: `bandbg bg-${band.dataset.band}` }));
      for (const col of band.querySelectorAll(".col, .localside")) {
        const c = boxOf(col);
        svg.append(s("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 14, class: `colbg ${col.className.replace(/\b(col|localside)\b/g, "").trim()}` }));
      }
    }

    const focus = focusSet();
    const traceIds = state.trace ? new Set((currentTraceStep() || { n: [] }).n) : null;
    const related = new Set();
    const edges = currentEdges().filter((e) => has("layers", TYPE_LETTER[e.type]));
    if (focus) {
      related.add(focus);
      for (const e of edges) if (e.from === focus || e.to === focus) { related.add(e.from); related.add(e.to); }
      for (const k of kids.get(focus) || []) related.add(k.id);
      const p = byId.get(focus).parent; if (p) related.add(p);
    }
    canvas.classList.toggle("focusing", !!focus || !!traceIds);
    for (const [id, e] of els) {
      e.classList.toggle("related", focus ? related.has(id) : traceIds ? traceIds.has(id) : false);
      e.classList.toggle("traced", traceIds ? traceIds.has(id) : false);
    }

    const pairCount = new Map();
    const lanes = { hierarchy: 0, select: 1, federal: 2, checks: 3 };
    const leftEdge = 10, rightEdge = W - 10;
    for (const e of edges) {
      const a = visibleEl(e.from), b = visibleEl(e.to);
      if (!a || !b || a === b) continue;
      const A = boxOf(a), B = boxOf(b);
      const pk = [e.from, e.to].sort().join("|");
      const nth = pairCount.get(pk) || 0; pairCount.set(pk, nth + 1);
      const off = nth * 10;
      let d;
      const ba = bandIndex(e.from), bb = bandIndex(e.to);
      const crossBand = ba !== bb && !(Math.min(ba, bb) === 0 && Math.max(ba, bb) === 1);
      const hotNow = focus ? e.from === focus || e.to === focus : false;
      if (crossBand && e.from === "people" && !hotNow && state.labels !== "all") continue;
      if (crossBand) {
        // run along the side of the diagram, then enter through the gap above (or below) the target
        const right = [byId.get(e.from).branch, byId.get(e.to).branch].includes("judicial") || byId.get(e.to).side || byId.get(e.from).side;
        const lane = lanes[e.type] * 7 + off / 2;
        const railX = right ? rightEdge - lane : leftEdge + lane;
        const down = B.y > A.y;
        const sy = down ? A.b : A.y, ty = down ? B.y : B.b;
        const yOut = down ? sy + 8 + lane / 2 : sy - 8 - lane / 2, yIn = down ? ty - 8 - lane / 2 : ty + 8 + lane / 2;
        const sx = A.cx + off, tx = B.cx + off;
        d = `M${sx},${sy} V${yOut} H${railX} V${yIn} H${tx} V${ty}`;
      } else if (e.type === "hierarchy" && B.y > A.b + 4) {
        const sx = A.cx, sy = A.b, tx = B.cx, ty = B.y, mid = bandIndex(e.from) !== bandIndex(e.to) ? sy + 18 : ty - 12;
        d = Math.abs(sx - tx) < 2 ? `M${sx},${sy} V${ty}` : `M${sx},${sy} V${mid} H${tx} V${ty}`;
      } else {
        const dx = B.cx - A.cx, dy = B.cy - A.cy;
        let p1, p2, c1, c2;
        if (Math.abs(dx) > Math.abs(dy) * 1.2) {
          p1 = [dx > 0 ? A.r : A.x, A.cy + off - 6]; p2 = [dx > 0 ? B.x : B.r, B.cy + off - 6];
          const k = Math.max(40, Math.abs(p2[0] - p1[0]) / 2.5);
          c1 = [p1[0] + Math.sign(dx) * k, p1[1]]; c2 = [p2[0] - Math.sign(dx) * k, p2[1]];
        } else {
          p1 = [A.cx + off - 6, dy > 0 ? A.b : A.y]; p2 = [B.cx + off - 6, dy > 0 ? B.y : B.b];
          const k = Math.max(30, Math.abs(p2[1] - p1[1]) / 2.5);
          c1 = [p1[0] + dx * 0.15, p1[1] + Math.sign(dy) * k]; c2 = [p2[0] - dx * 0.15, p2[1] - Math.sign(dy) * k];
        }
        d = `M${p1[0]},${p1[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
      }
      const hot = focus ? e.from === focus || e.to === focus : traceIds ? traceIds.has(e.from) && traceIds.has(e.to) : false;
      const dim = (focus || traceIds) && !hot;
      const path = s("path", { d, class: `ln t-${e.type}${hot ? " hot" : ""}${dim ? " dim" : ""}`, "marker-end": e.type === "hierarchy" ? "" : `url(#arrow-${e.type})` });
      svg.append(path);
      const showLabel = e.label && state.labels !== "none" && (state.labels === "all" || hot);
      if (showLabel) {
        const len = path.getTotalLength();
        const pt = path.getPointAtLength(crossBand ? len * 0.85 : len * 0.5);
        const words = e.label.split(" "), lines = [];
        let cur = "";
        for (const w of words) { if ((cur + " " + w).trim().length > 34) { lines.push(cur.trim()); cur = w; } else cur += " " + w; }
        if (cur.trim()) lines.push(cur.trim());
        const t = s("text", { x: pt.x, y: pt.y - (lines.length - 1) * 7, class: `lbl t-${e.type}` });
        lines.forEach((ln, i) => { const ts = s("tspan", { x: pt.x, dy: i ? 14 : 0 }); ts.textContent = ln; t.append(ts); });
        labelSvg.append(t);
      }
    }
  }

  // hover highlights connections (mouse only)
  document.addEventListener("pointerover", (ev) => {
    if (state.view !== "diagram" || ev.pointerType !== "mouse") return;
    const t = ev.target.closest && ev.target.closest("#canvas [data-id]");
    const id = t ? t.dataset.id : null;
    if (id !== hoverId) { hoverId = id; drawLines(); }
  });

  function selectNode(id) {
    if (state.trace) { state.trace = ""; const tb = document.getElementById("tracebar"); if (tb) tb.remove(); }
    state.sel = id;
    for (const [k, e] of els) { e.classList.toggle("selected", k === id); const b = e.matches("button") ? e : e.querySelector(".nodehead"); if (b) b.setAttribute("aria-pressed", k === id ? "true" : "false"); }
    openPanel(id);
    drawLines();
    writeHash();
  }

  function scrollToFirst(ids) {
    if (!viewport) return;
    const e = ids.map((id) => visibleEl(id)).find(Boolean);
    if (!e) return;
    const vr = viewport.getBoundingClientRect(), r = e.getBoundingClientRect();
    viewport.scrollBy({ left: r.left - vr.left - vr.width / 2 + r.width / 2, top: r.top - vr.top - 60, behavior: "smooth" });
    if (state.trace) return;
    const yb = document.getElementById("yearbar");
    const stickyH = yb && !yb.hidden && getComputedStyle(yb).position === "sticky" ? yb.getBoundingClientRect().bottom : 60;
    const pageTop = viewport.getBoundingClientRect().top + window.scrollY - stickyH - 8;
    if (window.scrollY > pageTop + 10 || viewport.getBoundingClientRect().top > window.innerHeight * 0.6) window.scrollTo({ top: pageTop, behavior: "smooth" });
  }

  // ---- search
  function buildSearch() {
    const input = h("input", { type: "search", placeholder: "Find an office, court, agency…", "aria-label": "Find a box in the diagram", autocomplete: "off" });
    const list = h("ul", { class: "results", role: "listbox", hidden: true });
    const wrap = h("div", { class: "searchwrap" }, input, list);
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      list.replaceChildren();
      if (q.length < 2) { list.hidden = true; return; }
      const hits = NODES.filter((n) => [n.name, ...(n.names || []).map((o) => o.name), n.short, ...(n.parts || [])].join(" ").toLowerCase().includes(q))
        .sort((a, b) => (b.name.toLowerCase().includes(q) ? 1 : 0) - (a.name.toLowerCase().includes(q) ? 1 : 0)).slice(0, 12);
      for (const n of hits) {
        const ok = alive(n, state.y);
        list.append(h("li", null, h("button", { type: "button", onclick: () => {
          list.hidden = true; input.value = "";
          if (!ok) { state.sel = n.id; setYear(n.since); }
          const lvl = n.level === "federal" ? "f" : n.level === "state" ? "s" : n.level === "local" ? "l" : null;
          if (lvl && !has("levels", lvl)) { state.levels += lvl; render(true); }
          selectNode(n.id); scrollToFirst([n.id]);
        } }, nameAt(n, ok ? state.y : n.since), h("small", null, ok ? ` · ${LEVELS[n.level]}${n.branch ? " " + n.branch : ""}` : ` · ${yearsText(n)} (jumps to ${n.since})`))));
      }
      if (!hits.length) list.append(h("li", { class: "muted" }, "No matches"));
      list.hidden = false;
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { const b = list.querySelector("button"); if (b) b.click(); } if (e.key === "Escape") list.hidden = true; });
    return wrap;
  }

  // ---- processes traced on the diagram
  function currentTraceStep() {
    if (!state.trace) return null;
    const [pid, i] = state.trace.split(".");
    const p = window.GOV_PROCESSES.find((x) => x.id === pid);
    return p ? Object.assign({ p, i: +i || 0 }, p.steps[clamp(+i || 0, 0, p.steps.length - 1)]) : null;
  }
  function buildTraceBar() {
    const st = currentTraceStep();
    if (!st) return null;
    const go = (i) => { state.trace = `${st.p.id}.${i}`; render(true); writeHash(); };
    return h("div", { class: "tracebar card", id: "tracebar", role: "region", "aria-label": "Process steps", "aria-live": "polite" },
      h("div", { class: "tracehead" }, h("b", null, st.p.title), h("span", { class: "muted" }, ` · Step ${st.i + 1} of ${st.p.steps.length}`)),
      h("h3", null, st.t), h("p", null, st.d),
      h("div", { class: "row-btns" },
        h("button", { type: "button", class: "btn", disabled: st.i === 0, onclick: () => go(st.i - 1) }, "← Back"),
        h("button", { type: "button", class: "btn primary", disabled: st.i >= st.p.steps.length - 1, onclick: () => go(st.i + 1) }, "Next step →"),
        h("button", { type: "button", class: "btn", onclick: () => { state.trace = ""; render(true); writeHash(); } }, "Done")));
  }

  // =====================================================================
  //  DETAILS PANEL
  // =====================================================================
  const panel = document.getElementById("panel"), panelBody = document.getElementById("panelBody");
  document.getElementById("panelClose").addEventListener("click", closePanel);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) closePanel(); });
  function closePanel() {
    panel.hidden = true; document.body.classList.remove("panel-open");
    if (state.sel) { state.sel = ""; for (const e of els.values()) e.classList.remove("selected"); writeHash(); }
    if (state.view === "diagram") requestAnimationFrame(drawLines);
  }
  function section(title, ...content) { return h("section", { class: "psec" }, h("h3", null, title), content); }

  function openPanel(id, quiet) {
    const n = byId.get(id), y = state.y;
    if (!n) return;
    const m = methodAt(n, y);
    const isAlive = alive(n, y);
    const parent = byId.get(n.parent);
    const children = (kids.get(id) || []).filter((k) => alive(k, y));
    const allChildren = (kids.get(id) || []);
    const chosen = chosenList(n), cur = chosenAt(n, y);
    const conns = EDGES.filter((e) => (e.from === id || e.to === id) && !(e.since && e.since > y) && !(e.until && e.until <= y));
    const nodeLink = (nid, label) => h("button", { type: "button", class: "linkbtn", onclick: () => { if (!alive(byId.get(nid), y)) { state.sel = nid; setYear(byId.get(nid).since); } selectNode(nid); scrollToFirst([nid]); } }, label || nameAt(byId.get(nid), y));

    const top = h("div", { class: "ptags" },
      h("span", { class: `pill l-${n.level}` }, LEVELS[n.level]),
      n.branch ? h("span", { class: `pill b-${n.branch}` }, BRANCHES[n.branch] + " branch") : null,
      m !== "na" ? h("span", { class: `pill m-${m}` }, METHODS[m].label) : null);
    const body = [
      top,
      h("h2", { id: "panelTitle", tabindex: "-1" }, nameAt(n, isAlive ? y : n.since)),
      h("p", { class: "pyears" }, yearsText(n), n.cabinetSince && n.cabinetSince !== n.since ? ` · Cabinet rank since ${n.cabinetSince}` : "",
        n.succession ? ` · #${n.succession} in the presidential line of succession` : ""),
      n.names && n.names.length > 1 ? h("p", { class: "small muted" }, "Names over time: ", n.names.map((o) => `${o.name} (${o.from || n.since}–${o.to ? o.to : "today"})`).join("; ")) : null,
      !isAlive ? h("p", { class: "notice" }, `This did not exist in ${y}. `, h("button", { type: "button", class: "linkbtn", onclick: () => setYear(n.since) }, `Go to ${n.since}`)) : null,
      h("p", { class: "lead" }, n.short),
      n.role ? h("p", null, n.role) : null,
      n.powers ? section("Key powers and duties", h("ul", null, n.powers.map((p) => h("li", null, p)))) : null,
      chosen.length ? section(`How chosen${chosen.length > 1 ? ` (in ${y})` : ""}`, h("p", { class: "chosen" }, cur ? cur.text : ""),
        chosen.length > 1 ? h("details", { class: "changes", open: true }, h("summary", null, "How this changed over time"),
          h("ol", null, chosen.map((o) => h("li", { class: o === cur ? "current" : "" }, h("b", null, `${o.from || n.since}–${o.to || "today"}: `), o.text)))) : null) : null,
      n.term ? section("Term", h("p", null, n.term)) : null,
      n.quals ? section("Qualifications", h("p", null, n.quals)) : null,
      sizeAt(n, y) ? section("Size", h("p", null, sizeAt(n, y))) : null,
      n.parts ? section("Main parts", h("ul", null, n.parts.map((p) => h("li", null, p)))) : null,
      allChildren.length ? section(`Inside this box${children.length !== allChildren.length ? ` (in ${y})` : ""}`, h("ul", { class: "kids" },
        (children.length ? children : []).sort((a, b) => (a.succession || 99) - (b.succession || 99)).map((k) => h("li", null, nodeLink(k.id), h("span", { class: "muted" }, ` · ${yearsText(k)}`))),
        allChildren.filter((k) => !alive(k, y)).length ? h("li", { class: "muted" }, "Not in this year: ", allChildren.filter((k) => !alive(k, y)).map((k, i) => [i ? ", " : "", nodeLink(k.id, `${nameAt(k, k.since)} (${yearsText(k)})`)])) : null)) : null,
      parent || conns.length ? section("Connections",
        h("ul", { class: "conns" },
          parent ? h("li", null, h("span", { class: "ctag t-hierarchy" }, "Part of"), nodeLink(parent.id)) : null,
          conns.map((e) => {
            const out = e.from === id, other = out ? e.to : e.from;
            const tag = e.type === "select" ? (out ? "Chooses" : "Chosen by") : e.type === "checks" ? (out ? "Checks" : "Checked by") : "Federalism";
            return h("li", null, h("span", { class: `ctag t-${e.type}` }, tag), nodeLink(other), h("span", { class: "muted" }, ` — ${e.label}`));
          }))) : null,
      n.history ? section("History", h("ol", { class: "hist" }, n.history.map(([yr, t]) => h("li", { class: yr > y ? "future" : "" },
        h("button", { type: "button", class: "yrbtn", onclick: () => setYear(yr), title: `Go to ${yr}` }, String(yr)), " ", t)))) : null,
      n.cite ? section("Constitutional or legal basis", h("p", null, n.cite)) : null,
      n.link ? section("Learn more", h("p", null, link(n.link.t, n.link.u))) : null,
    ];
    panelBody.replaceChildren(...body.filter(Boolean));
    panel.hidden = false; document.body.classList.add("panel-open");
    if (!quiet) { panel.scrollTop = 0; document.getElementById("panelTitle").focus({ preventScroll: true }); }
  }
  function openPanelEvent(e) {
    panelBody.replaceChildren(
      h("div", { class: "ptags" }, h("span", { class: `pill k-${e.kind}` }, KINDS[e.kind]), h("span", { class: "pill" }, String(e.y))),
      h("h2", { id: "panelTitle", tabindex: "-1" }, e.title),
      h("p", { class: "lead" }, e.text),
      e.nodes.length ? section("Affected parts of government", h("ul", { class: "kids" }, e.nodes.filter((id) => byId.has(id)).map((id) =>
        h("li", null, h("button", { type: "button", class: "linkbtn", onclick: () => { selectNode(id); scrollToFirst([id]); } }, nameAt(byId.get(id), e.y)))))) : null);
    panel.hidden = false; document.body.classList.add("panel-open");
    panel.scrollTop = 0; state.sel = "";
    document.getElementById("panelTitle").focus({ preventScroll: true });
    requestAnimationFrame(drawLines);
  }

  // =====================================================================
  //  OUTLINE (text version of the diagram)
  // =====================================================================
  function viewOutline() {
    document.title = "Outline · How the U.S. Government Works";
    const y = state.y;
    const item = (id, depth) => {
      const n = byId.get(id);
      if (!alive(n, y)) return null;
      const subs = (kids.get(id) || []).filter((k) => alive(k, y) && (k.chip || depth > 6)).sort((a, b) => (a.succession || 99) - (b.succession || 99));
      const m = METHODS[methodAt(n, y)];
      return h("li", null,
        h("button", { type: "button", class: "linkbtn strong", onclick: () => { state.sel = id; openPanel(id); } }, nameAt(n, y)),
        h("span", { class: "muted" }, ` — ${n.short}`),
        m.short ? h("span", { class: `pill tiny m-${methodAt(n, y)}` }, m.short) : null,
        subs.length ? h("ul", null, subs.map((k) => item(k.id, depth + 1))) : null);
    };
    const rowsList = (rows) => h("ul", { class: "outline" }, rows.flat().map((id) => item(id, 0)));
    const out = [h("div", { class: "pagehead" }, h("h1", null, `Outline of the U.S. government in ${y}`),
      h("p", null, "A text version of the diagram. Choose a year above; click any name for details."))];
    for (const band of LAYOUT) {
      const sec = h("section", { class: "card pad" }, h("h2", null, band.label));
      if (band.head) sec.append(rowsList([band.head]));
      if (band.rows) sec.append(rowsList(band.rows));
      if (band.cols) for (const c of band.cols) sec.append(h("h3", { class: `t-${c.branch}` }, c.title), rowsList(c.rows));
      if (band.side) sec.append(h("h3", null, "Self-governing under federal law"), rowsList([band.side]));
      out.push(sec);
    }
    main.append(...out);
  }

  // =====================================================================
  //  POSITIONS: who is chosen how
  // =====================================================================
  const posState = { level: "", method: "", sort: "level" };
  function viewPositions() {
    document.title = "Who's chosen how · How the U.S. Government Works";
    const y = state.y;
    const levelSel = h("select", { "aria-label": "Level" }, h("option", { value: "" }, "All levels"), ["federal", "state", "local"].map((l) => h("option", { value: l, selected: posState.level === l }, LEVELS[l])));
    const methodSel = h("select", { "aria-label": "How chosen" }, h("option", { value: "" }, "Any method"), Object.entries(METHODS).filter(([k]) => k !== "na").map(([k, v]) => h("option", { value: k, selected: posState.method === k }, v.label)));
    levelSel.onchange = () => { posState.level = levelSel.value; render(); };
    methodSel.onchange = () => { posState.method = methodSel.value; render(); };
    let rows = NODES.filter((n) => n.pos && alive(n, y) && (!posState.level || n.level === posState.level) && (!posState.method || methodAt(n, y) === posState.method));
    const order = { federal: 0, state: 1, local: 2 };
    rows.sort((a, b) => order[a.level] - order[b.level] || (a.succession || 0) - (b.succession || 0));
    const counts = {};
    for (const n of NODES.filter((n) => n.pos && alive(n, y))) { const k = methodAt(n, y); counts[k] = (counts[k] || 0) + 1; }
    main.append(
      h("div", { class: "pagehead" }, h("h1", null, `Who's chosen how (${y})`),
        h("p", null, "How major officials are selected, how long they serve and who may hold the job. Move the year slider to see how selection methods changed, for example U.S. senators before and after 1913.")),
      h("div", { class: "toolbar" }, h("label", null, "Level ", levelSel), h("label", null, "How chosen ", methodSel),
        h("span", { class: "muted" }, Object.entries(counts).map(([k, v]) => `${v} ${METHODS[k].short.toLowerCase()}`).join(" · "))),
      h("div", { class: "tablewrap" }, h("table", { class: "ptable" },
        h("thead", null, h("tr", null, ["Position", "Level", "How chosen", "Term", "Qualifications"].map((t) => h("th", { scope: "col" }, t)))),
        h("tbody", null, rows.map((n) => {
          const m = methodAt(n, y), c = chosenAt(n, y);
          return h("tr", null,
            h("th", { scope: "row" }, h("button", { type: "button", class: "linkbtn strong", onclick: () => { state.sel = n.id; openPanel(n.id); } }, n.pos)),
            h("td", null, LEVELS[n.level], n.branch ? h("div", { class: "muted small" }, BRANCHES[n.branch]) : null),
            h("td", null, h("span", { class: `pill tiny m-${m}` }, METHODS[m].label), h("div", { class: "small" }, c ? c.text : "")),
            h("td", { class: "small" }, n.term || "—"),
            h("td", { class: "small" }, n.quals || "—"));
        })))),
      rows.length ? null : h("p", { class: "muted" }, "No positions match these filters in this year."));
  }

  // =====================================================================
  //  PROCESSES
  // =====================================================================
  function viewProcesses() {
    document.title = "Processes · How the U.S. Government Works";
    main.append(h("div", { class: "pagehead" }, h("h1", null, "How things get done"),
      h("p", null, "Step-by-step guides to the main processes of American government. Choose “Trace on the diagram” to walk through each step with the bodies involved lit up.")));
    const grid = h("div", { class: "procgrid" });
    for (const p of window.GOV_PROCESSES) {
      grid.append(h("article", { class: "card pad proc" },
        h("h2", null, p.title), h("p", { class: "muted small" }, p.cite),
        h("ol", { class: "steps" }, p.steps.map((st, i) => h("li", null, h("b", null, st.t + ". "), st.d,
          h("div", null, h("button", { type: "button", class: "linkbtn small", onclick: () => trace(p.id, i) }, "Show this step on the diagram"))))),
        h("button", { type: "button", class: "btn primary", onclick: () => trace(p.id, 0) }, "Trace on the diagram →")));
    }
    main.append(grid);
  }
  function trace(pid, i) {
    state.view = "diagram"; state.trace = `${pid}.${i}`; state.sel = "";
    if (state.y < 2026 && pid === "president") state.y = MAX_YEAR;
    if (state.y < 1789) state.y = MAX_YEAR;
    state.levels = "fsl";
    panel.hidden = true; document.body.classList.remove("panel-open");
    updateYearBar(); render(); writeHash(); window.scrollTo(0, 0);
  }

  // =====================================================================
  //  THEN & NOW
  // =====================================================================
  const cmp = { a: 1789, b: MAX_YEAR };
  function viewCompare() {
    document.title = "Then & now · How the U.S. Government Works";
    const years = [1785, 1789, 1800, 1850, 1870, 1900, 1913, 1933, 1950, 1975, 2000, MAX_YEAR];
    const pick = (k) => {
      const inp = h("input", { type: "number", min: MIN_YEAR, max: MAX_YEAR, value: cmp[k], "aria-label": k === "a" ? "First year" : "Second year" });
      inp.onchange = () => { cmp[k] = clamp(+inp.value || MAX_YEAR, MIN_YEAR, MAX_YEAR); render(); };
      return h("span", { class: "yearpick" }, inp, h("span", { class: "quick" }, years.map((yy) => h("button", { type: "button", class: `chipbtn${cmp[k] === yy ? " on" : ""}`, onclick: () => { cmp[k] = yy; render(); } }, String(yy)))));
    };
    const A = cmp.a, B = cmp.b;
    const val = (fn, y) => { const v = fn(y); return v == null ? "—" : Array.isArray(v) ? h("ul", null, v.map((x) => h("li", null, x))) : String(v); };
    const rows = [
      ["Governing document", (y) => (y < 1789 ? "Articles of Confederation" : `U.S. Constitution with ${S.amendments(y)} amendments`)],
      ["Era", eraOf],
      ["States", S.states],
      ["U.S. senators", (y) => (y < 1789 ? "None (one-house Congress; 2–7 delegates per state, 1 vote each)" : S.senators(y))],
      ["How senators are chosen", S.senateChosen],
      ["Voting members of the House", (y) => S.house(y) || "None"],
      ["Electoral votes", (y) => (y < 1789 ? "No president" : `${S.electoralVotes(y)} (approximate, from seats in Congress${y >= 1961 ? " + 3 for D.C." : ""})`)],
      ["Vice president chosen by", S.vpRule],
      ["Presidential term limit", S.termLimit],
      ["Inauguration day", S.inauguration],
      ["Supreme Court seats", (y) => (y < 1789 ? "No national court system" : `${S.justices(y).n}`)],
      ["Cabinet departments", (y) => (y < 1789 ? "None (Congress appointed a few secretaries)" : `${cabinetCount(y)}: ${NODES.filter((n) => n.cabinetSince && n.cabinetSince <= y && alive(n, y)).sort((a, b) => a.cabinetSince - b.cabinetSince).map((n) => nameAt(n, y)).join(", ")}`)],
      ["Executive Office of the President", (y) => (y >= 1939 ? "Yes (since 1939)" : "No; presidents had only a few clerks and secretaries")],
      ["Senate filibuster rule", S.cloture],
      ["Voting age", S.votingAge],
      ["Federal voting-rights guarantees", S.votingRights],
    ];
    const setA = new Set(NODES.filter((n) => alive(n, A)).map((n) => n.id)), setB = new Set(NODES.filter((n) => alive(n, B)).map((n) => n.id));
    const [lo, hi] = A <= B ? [A, B] : [B, A];
    const setLo = A <= B ? setA : setB, setHi = A <= B ? setB : setA;
    const added = NODES.filter((n) => setHi.has(n.id) && !setLo.has(n.id) && !n.ghost);
    const removed = NODES.filter((n) => setLo.has(n.id) && !setHi.has(n.id) && !n.ghost);
    const between = NODES.filter((n) => !n.ghost && n.since > lo && n.until && n.until <= hi);
    const evs = EVENTS.filter((e) => e.y > lo && e.y <= hi);
    const nb = (n) => {
      const yy = alive(n, hi) ? hi : alive(n, lo) ? lo : n.since;
      const par = n.chip && byId.get(n.parent) ? ` · ${nameAt(byId.get(n.parent), yy)}` : "";
      return h("li", null, h("button", { type: "button", class: "linkbtn", onclick: () => { state.y = yy; updateYearBar(); state.sel = n.id; openPanel(n.id); } }, nameAt(n, yy)), h("span", { class: "muted" }, ` (${yearsText(n)}${par})`));
    };
    main.append(
      h("div", { class: "pagehead" }, h("h1", null, "Then & now"), h("p", null, "Pick two years to compare how the government was organized and chosen.")),
      h("div", { class: "card pad cmppick" }, h("label", null, "Compare ", pick("a")), h("label", null, "with ", pick("b"))),
      h("div", { class: "tablewrap" }, h("table", { class: "ptable cmp" },
        h("thead", null, h("tr", null, h("th", { scope: "col" }, ""), h("th", { scope: "col" }, String(A)), h("th", { scope: "col" }, String(B)))),
        h("tbody", null, rows.map(([label, fn]) => {
          const va = fn(A), vb = fn(B), same = JSON.stringify(va) === JSON.stringify(vb);
          return h("tr", { class: same ? "" : "diff" }, h("th", { scope: "row" }, label), h("td", null, val(fn, A)), h("td", null, val(fn, B)));
        })))),
      h("p", { class: "muted small" }, "Highlighted rows changed between the two years."),
      lo !== hi ? h("div", { class: "cmpgrid" },
        h("section", { class: "card pad" }, h("h2", null, `Created between ${lo} and ${hi} (${added.length})`), h("ul", { class: "cols2" }, added.map(nb))),
        h("section", { class: "card pad" }, h("h2", null, `Gone by ${hi} (${removed.length})`), removed.length ? h("ul", { class: "cols2" }, removed.map(nb)) : h("p", { class: "muted" }, "Nothing in the diagram ended in this period.")),
        between.length ? h("section", { class: "card pad wide" }, h("h2", null, `Created and abolished in between (${between.length})`), h("ul", { class: "cols2" }, between.map(nb))) : null,
        h("section", { class: "card pad wide" }, h("h2", null, `Turning points in between (${evs.length})`), h("ul", { class: "evlist" }, evs.map((e) => h("li", null, h("button", { type: "button", class: "yrbtn", onclick: () => showEvent(e) }, String(e.y)), " ", h("b", null, e.title), " — ", e.text))))) : null);
  }

  // =====================================================================
  //  TIMELINE
  // =====================================================================
  const tlState = { kinds: new Set(Object.keys(KINDS)), q: "" };
  function viewTimeline() {
    document.title = "Timeline · How the U.S. Government Works";
    const q = h("input", { type: "search", placeholder: "Search events…", value: tlState.q, "aria-label": "Search events" });
    const listBox = h("ol", { class: "timeline" });
    const draw = () => {
      const term = tlState.q.toLowerCase();
      const evs = EVENTS.filter((e) => tlState.kinds.has(e.kind) && (!term || (e.title + " " + e.text + " " + e.y).toLowerCase().includes(term)));
      listBox.replaceChildren(...evs.map((e) => h("li", { class: `k-${e.kind}` },
        h("span", { class: "tlyear" }, String(e.y)),
        h("div", { class: "tlbody" }, h("span", { class: `pill tiny k-${e.kind}` }, KINDS[e.kind]), h("h3", null, e.title), h("p", null, e.text),
          h("button", { type: "button", class: "linkbtn", onclick: () => showEvent(e) }, "See it on the diagram →")))));
      if (!evs.length) listBox.append(h("li", { class: "muted" }, "No events match."));
    };
    q.addEventListener("input", () => { tlState.q = q.value; draw(); });
    const kindBoxes = Object.entries(KINDS).map(([k, t]) => h("label", { class: `chk k-${k}` }, h("input", { type: "checkbox", checked: tlState.kinds.has(k), onchange: (e) => { e.target.checked ? tlState.kinds.add(k) : tlState.kinds.delete(k); draw(); } }), h("span", { class: `dot k-${k}` }), t));
    main.append(h("div", { class: "pagehead" }, h("h1", null, "How the government changed: a timeline"),
      h("p", null, `${EVENTS.length} turning points: amendments, laws, court cases and new agencies that reshaped American government from 1781 to today.`)),
      h("div", { class: "toolbar" }, h("label", { class: "grow" }, "Search ", q), kindBoxes), listBox);
    draw();
  }

  // =====================================================================
  //  GLOSSARY
  // =====================================================================
  function viewGlossary() {
    document.title = "Glossary · How the U.S. Government Works";
    const q = h("input", { type: "search", placeholder: "Search terms…", "aria-label": "Search glossary" });
    const dl = h("dl", { class: "glossary" });
    const draw = () => {
      const t = q.value.trim().toLowerCase();
      dl.replaceChildren(...window.GOV_GLOSSARY.filter(([a, b]) => !t || (a + " " + b).toLowerCase().includes(t)).flatMap(([a, b]) => [h("dt", null, a), h("dd", null, b)]));
    };
    q.addEventListener("input", draw);
    main.append(h("div", { class: "pagehead" }, h("h1", null, "Glossary"), h("p", null, "Key terms for understanding how American government works.")),
      h("div", { class: "toolbar" }, h("label", { class: "grow" }, "Search ", q)), h("div", { class: "card pad" }, dl));
    draw();
  }

  // =====================================================================
  //  QUIZ
  // =====================================================================
  const quizAns = new Map();
  function viewQuiz() {
    document.title = "Quiz · How the U.S. Government Works";
    const Q = window.GOV_QUIZ;
    const score = h("p", { class: "score", "aria-live": "polite" });
    const updateScore = () => { const right = [...quizAns.entries()].filter(([i, a]) => Q[i].c === a).length; score.textContent = `Score: ${right} of ${quizAns.size} answered (${Q.length} questions)`; };
    const list = h("ol", { class: "quiz" }, Q.map((q, i) => {
      const fb = h("div", { class: "fb", "aria-live": "polite" });
      const opts = h("div", { class: "opts" }, q.a.map((a, j) => h("button", { type: "button", class: "opt", onclick: () => answer(j) }, a)));
      function answer(j) {
        quizAns.set(i, j);
        [...opts.children].forEach((b, k) => { b.disabled = true; b.classList.toggle("right", k === q.c); b.classList.toggle("wrong", k === j && j !== q.c); });
        fb.replaceChildren(h("b", null, j === q.c ? "Correct. " : "Not quite. "), q.e, " ",
          h("button", { type: "button", class: "linkbtn", onclick: () => { state.view = "diagram"; state.sel = q.n; state.y = MAX_YEAR; updateYearBar(); render(); openPanel(q.n); requestAnimationFrame(() => scrollToFirst([q.n])); writeHash(); } }, "See it on the diagram →"));
        updateScore();
      }
      if (quizAns.has(i)) setTimeout(() => answer(quizAns.get(i)));
      return h("li", { class: "card pad" }, h("p", { class: "qq" }, q.q), opts, fb);
    }));
    main.append(h("div", { class: "pagehead" }, h("h1", null, "Check yourself"), h("p", null, "Answers are checked on this device only; nothing is saved or sent anywhere.")),
      score, list, h("button", { type: "button", class: "btn", onclick: () => { quizAns.clear(); render(); } }, "Start over"));
    updateScore();
  }

  // =====================================================================
  //  ABOUT & SOURCES
  // =====================================================================
  function viewAbout() {
    document.title = "Sources · How the U.S. Government Works";
    const src = [
      ["Constitution Annotated (Library of Congress / Congress.gov)", "https://constitution.congress.gov/"],
      ["National Archives: Founding Documents and Milestone Documents", "https://www.archives.gov/founding-docs"],
      ["United States Government Manual (Office of the Federal Register)", "https://www.usgovernmentmanual.gov/"],
      ["U.S. Senate Historical Office", "https://www.senate.gov/about/origins-foundations.htm"],
      ["History, Art & Archives, U.S. House of Representatives", "https://history.house.gov/"],
      ["Federal Judicial Center: History of the Federal Judiciary", "https://www.fjc.gov/history"],
      ["U.S. Courts: Court Role and Structure", "https://www.uscourts.gov/about-federal-courts/court-role-and-structure"],
      ["Supreme Court of the United States", "https://www.supremecourt.gov/about/about.aspx"],
      ["USA.gov: Branches of the U.S. government", "https://www.usa.gov/branches-of-government"],
      ["U.S. Census Bureau: 2022 Census of Governments", "https://www.census.gov/programs-surveys/cog.html"],
      ["National Conference of State Legislatures", "https://www.ncsl.org/"],
      ["National Center for State Courts", "https://www.ncsc.org/"],
      ["Bureau of Indian Affairs: Tribal Leaders Directory", "https://www.bia.gov/service/tribal-leaders-directory"],
    ];
    main.append(h("div", { class: "pagehead" }, h("h1", null, "How to use this, and sources")),
      h("section", { class: "card pad" }, h("h2", null, "How to use the diagram"), h("ul", null,
        h("li", null, "Click any box or name for its role, powers, how it is chosen, term, qualifications, connections and history."),
        h("li", null, "Hover over (or select) a box to highlight its connections and see what each line means."),
        h("li", null, "Drag the year slider, press Play, or use ⏮ ⏭ to jump between turning points. Boxes appear and disappear as offices are created and abolished, and every “how chosen” and “size” detail updates for that year. Years before 1789 show the government under the Articles of Confederation."),
        h("li", null, "Use “Customize the diagram” to pick which lines to show, color boxes by branch, selection method or level, hide levels, change text size and zoom."),
        h("li", null, "“Copy link to this view” saves your year, selection and settings in the link, so you can bookmark it or share it with a class."),
        h("li", null, "The Outline view is a text version that works well on phones and with screen readers."))),
      h("section", { class: "card pad" }, h("h2", null, "About accuracy"),
        h("p", null, "Content is current through 2026. Founding dates use the year an office or agency was created by law (some began operating the following year). House sizes are the seats set after each census, not counting seats added mid-decade for new states. Counts of local governments come from the Census Bureau's Census of Governments. Where states differ (judges, attorneys general, lieutenant governors), the general pattern is described; check the state's own constitution for details."),
        h("p", null, "Recent events (2025–26), such as executive actions reorganizing agencies and court cases on the president's removal power, are still developing. Check the official sources below for the latest.")),
      h("section", { class: "card pad" }, h("h2", null, "Sources"), h("ul", { class: "sources" }, src.map(([t, u]) => h("li", null, link(t, u))))),
      h("section", { class: "card pad" }, h("h2", null, "Privacy"), h("p", null, "This app needs no account, asks for no information and saves nothing. Your settings live only in the page address.")));
  }

  // ---------------------------------------------------------------- start
  readHash();
  updateYearBar();
  render();
  if (state.sel) requestAnimationFrame(() => { openPanel(state.sel, true); drawLines(); });
  window.addEventListener("hashchange", () => { readHash(); updateYearBar(); render(); });
})();
