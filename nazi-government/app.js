/* How the Nazi State Worked — interactive diagram.
   No network, no storage: the current view is kept in the address (#...) so it can be bookmarked or shared.
   All page content is built with createElement / textContent. */
(function () {
  "use strict";

  const NODES = window.NG_NODES, PEOPLE = window.NG_PEOPLE, EDGES = window.NG_EDGES, BOOKS = window.NG_BOOKS;
  const EVENTS = window.NG_EVENTS.slice().sort((a, b) => (a.d < b.d ? -1 : 1));
  const MIN = "1933-01-01", MAX = "1945-06-05", DAY = 86400000;
  const byId = new Map(NODES.map((n) => [n.id, n]));
  const $ = (id) => document.getElementById(id);

  const METHODS = {
    elected: { label: "Elected by voters", short: "Elected" },
    plebiscite: { label: "One-list vote with no real choice", short: "One-list vote" },
    president: { label: "Appointed by the Reich President", short: "Appointed by president" },
    hitler: { label: "Appointed by Hitler", short: "Appointed by Hitler" },
    self: { label: "Claimed by Hitler himself", short: "Claimed by Hitler" },
    superior: { label: "Appointed by a superior or ministry", short: "Appointed by superior" },
    exofficio: { label: "Came with another office", short: "Came with another office" },
    career: { label: "Career judge, official or officer", short: "Career post" },
    na: { label: "Not an office", short: "" },
  };
  const SPHERES = { basis: "Legal basis", state: "State", party: "Nazi Party", ss: "SS and police", forces: "Armed forces", occ: "Occupied Europe" };
  const COLS = [["state", "State: government, parliament and courts"], ["party", "Nazi Party"], ["ss", "SS and police"], ["forces", "Armed forces"]];
  const COL_LETTER = { state: "s", party: "p", ss: "x", forces: "f" };
  const EDGE_TYPES = {
    h: { label: "Part of or under", tag: "Under" },
    a: { label: "Chooses or appoints", tag: "Chooses" },
    c: { label: "Controls or influences", tag: "Controls" },
    u: { label: "Same person in both", tag: "Same person" },
    r: { label: "Rivals, overlapping powers", tag: "Rivals" },
  };
  const KINDS = { takeover: "Power shift", law: "Law", office: "New office or officeholder", vote: "Election", violence: "Terror and persecution", war: "War and expansion" };

  const BANDS = [
    { id: "basis", L: "b", label: "What authority rested on", rows: [["people"], ["constitution", "firedecree", "enabling", "fuhrerprinzip"]] },
    { id: "center", L: "c", label: "The top: head of state, head of government and Hitler's offices", rows: [["president", "chancellor", "vicechancellor"], ["reichchancellery", "preschancellery", "kdf"], ["cabinetcouncil", "defencecouncil", "committee3", "totalwar"]] },
    { id: "reich", L: "r", label: "National (Reich) level", cols: {
      state: [["reichstag", "reichsrat"], ["cabinet"], ["ministries"], ["special"], ["courts", "reichsgericht"], ["specialcourts", "peoplescourt"]],
      party: [["partyleader"], ["partychancellery"], ["reichsleitung"], ["sa", "hj"], ["affiliated"]],
      ss: [["rfss"], ["police", "rkf"], ["orpo", "rsha"], ["gestapo", "kripo", "sd"], ["wvha"], ["camps", "waffenss"]],
      forces: [["okw"], ["okh"], ["okm", "okl"], ["replacement"], ["abwehr", "milcourt"]] } },
    { id: "region", L: "g", label: "Regional level", cols: {
      state: [["governors", "prussia"], ["land-gov", "landtage", "oberprasident"], ["reichsgaue", "regierung"]],
      party: [["gauleiter"], ["rdc"]], ss: [["hsspf"]], forces: [["wehrkreis"]] } },
    { id: "local", L: "l", label: "Local level", cols: {
      state: [["landrat"], ["mayor"]], party: [["kreisleiter"], ["ortsgruppe"], ["blockleiter"]], ss: [["stapo-local"]], forces: [["volkssturm"]] } },
    { id: "occ", L: "o", label: "Occupied and annexed Europe", rows: [["protectorate", "gg", "norway", "denmark", "netherlands"], ["belgium", "france", "cdz", "serbia"], ["ostland", "ukraine", "rear"]] },
  ];

  // ---------------------------------------------------------------- helpers
  function h(tag, attrs, ...children) {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
      else if (k === "class") e.className = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat(Infinity)) if (c != null && c !== false && c !== "") e.append(c.nodeType ? c : String(c));
    return e;
  }
  const SVGNS = "http://www.w3.org/2000/svg";
  function s(tag, attrs) { const e = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); return e; }
  const btn = (label, fn, cls, extra) => h("button", Object.assign({ type: "button", class: cls || "btn", onclick: fn }, extra), label);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const toNum = (d) => Math.round((Date.parse((d.length < 8 ? d + "-01" : d) + "T00:00:00Z") - Date.parse(MIN + "T00:00:00Z")) / DAY);
  const toDate = (i) => new Date(Date.parse(MIN + "T00:00:00Z") + i * DAY).toISOString().slice(0, 10);
  const SPAN = toNum(MAX);
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "June", "July", "Aug", "Sept", "Oct", "Nov", "Dec"];
  function fmt(d) { const [y, m, dd] = d.split("-"); return dd ? `${MON[m - 1]} ${+dd}, ${y}` : `${MON[m - 1]} ${y}`; }
  const inSpan = (o, d) => (!o[0] || o[0] <= d) && (!o[1] || d < o[1]);
  const spansOf = (n) => n.spans || [[n.from || null, n.to || null]];
  const alive = (n, d) => !!n && spansOf(n).some((o) => inSpan(o, d));
  const pick = (list, d) => (list || []).find((o) => inSpan(o, d));
  const over = (n, d) => !alive(n, d) && spansOf(n).every((o) => o[1] && o[1] <= d);
  const enAt = (n, d) => { const o = pick(n.names, d); return o ? o[2] : n.en; };
  const deAt = (n, d) => { const o = pick(n.names, d); return (o && o[3]) || n.de; };
  const methodAt = (n, d) => { const o = pick(n.methods, d); return o ? o[2] : n.method || (n.methods && n.methods[0][2]) || "na"; };
  const parentAt = (n, d) => { if (n.parents) { const o = pick(n.parents, d); return o ? o[2] : null; } return n.parent || null; };
  const chosenAt = (n, d) => (typeof n.chosen === "string" ? n.chosen : (pick(n.chosen, d) || n.chosen[0])[2]);
  const holdersAt = (n, d) => (n.h || []).filter((o) => inSpan(o, d));
  const surname = (p) => { const w = PEOPLE[p].n.split(" "); const i = w.findIndex((x) => ["von", "Ritter", "Graf"].includes(x)); return i > 0 ? w.slice(w.lastIndexOf("von") === i || w[i] !== "von" ? w.length - 1 : i + 1).join(" ") : w[w.length - 1]; };
  function nm(n, d) { const e = enAt(n, d), g = deAt(n, d); return state.lang === "de" ? g : e; }
  function rangeText(a, b) {
    const A = !a || a <= MIN ? "before 1933" : fmt(a), B = !b || b >= "1945-05-05" ? "end of the regime" : fmt(b);
    return `${A} – ${B}`;
  }
  const kidsAt = (id, d) => NODES.filter((n) => alive(n, d) && parentAt(n, d) === id);
  function phaseOf(d) {
    if (d < "1933-01-30") return "End of the Weimar Republic";
    if (d < "1934-08-02") return "Seizure of power";
    if (d < "1938-02-04") return "Consolidated dictatorship";
    if (d < "1939-09-01") return "Expansion toward war";
    if (d < "1941-06-22") return "War and conquest";
    if (d < "1943-02-02") return "War of annihilation";
    if (d < "1945-04-30") return "Total war and defeat";
    if (d < "1945-05-23") return "Dönitz government";
    return "Allied occupation";
  }

  // ---------------------------------------------------------------- state (kept in the address)
  const DEFAULTS = { view: "diagram", d: "1933-01-30", sel: "", person: "", lines: "ha", all: "1", cols: "spxf", bands: "bcrglo", color: "sphere", lang: "en", detail: "full", labels: "focus", ghost: "0", text: "m", zoom: "fit", only: "", hide: "", trace: "", d2: "1942-08-20" };
  const state = Object.assign({}, DEFAULTS);
  const DATE_RE = /^19\d\d-\d\d-\d\d$/;
  const okDate = (v, dflt) => (DATE_RE.test(v) && !isNaN(Date.parse(v)) ? (v < MIN ? MIN : v > MAX ? MAX : v) : dflt);
  function readHash() {
    Object.assign(state, DEFAULTS);
    const p = new URLSearchParams(location.hash.slice(1));
    for (const k of Object.keys(DEFAULTS)) if (p.has(k)) state[k] = p.get(k);
    state.d = okDate(state.d, DEFAULTS.d); state.d2 = okDate(state.d2, DEFAULTS.d2);
    if (!byId.has(state.sel)) state.sel = "";
    if (!byId.has(state.only)) state.only = "";
    if (!PEOPLE[state.person]) state.person = "";
    if (state.trace) { const st = traceStep(); if (st) state.d = st.on; else state.trace = ""; }
  }
  function writeHash() {
    const p = new URLSearchParams();
    for (const k of Object.keys(DEFAULTS)) if (String(state[k]) !== DEFAULTS[k]) p.set(k, state[k]);
    const q = p.toString();
    history.replaceState(null, "", q ? "#" + q : location.pathname + location.search);
  }
  window.addEventListener("hashchange", () => { readHash(); updateDateBar(null); render(); if (state.sel) openPanel(state.sel); });
  const hidden = () => new Set(state.hide ? state.hide.split(".") : []);

  $("themeBtn").addEventListener("click", () => {
    const r = document.documentElement;
    const dark = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    r.dataset.theme = dark ? "light" : "dark";
  });

  // =====================================================================  DATE BAR
  const range = $("dateRange"), dateInput = $("dateInput");
  range.max = SPAN;
  const pct = (d) => (toNum(d) / SPAN) * 100;
  for (const ev of EVENTS) { const t = h("span", { class: `tick k-${ev.kind}` }); t.style.left = pct(ev.d) + "%"; $("ticks").append(t); }
  for (let y = 1933; y <= 1945; y++) { const t = h("span", null, y); t.style.left = pct(y + "-01-01") + "%"; $("yearmarks").append(t); }
  let raf = 0;
  range.addEventListener("input", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setDate(toDate(+range.value))); });
  dateInput.addEventListener("change", () => { if (dateInput.value) setDate(okDate(dateInput.value, state.d)); else dateInput.value = state.d; });
  $("prevEvent").addEventListener("click", () => { const e = [...EVENTS].reverse().find((x) => x.d < state.d); setDate(e ? e.d : MIN); });
  $("nextEvent").addEventListener("click", () => { const e = EVENTS.find((x) => x.d > state.d); setDate(e ? e.d : MAX); });
  let timer = null;
  $("playBtn").addEventListener("click", () => {
    if (timer) return stopPlay();
    if (state.d >= EVENTS[EVENTS.length - 1].d) setDate(MIN);
    $("playBtn").textContent = "⏸ Pause"; $("playBtn").setAttribute("aria-pressed", "true");
    const step = () => { const e = EVENTS.find((x) => x.d > state.d); if (!e) return stopPlay(); setDate(e.d, true); timer = setTimeout(step, 3200); };
    timer = setTimeout(step, 100);
  });
  function stopPlay() { clearTimeout(timer); timer = null; $("playBtn").textContent = "▶ Play"; $("playBtn").setAttribute("aria-pressed", "false"); }
  for (const sn of window.NG_SNAPSHOTS) $("snaps").append(h("button", { type: "button", class: "snap", "data-d": sn.d, title: `${fmt(sn.d)}: ${sn.x}`, onclick: () => setDate(sn.d) }, h("b", null, sn.t), h("span", null, sn.d.slice(0, 4))));

  // What differs between two dates
  function diff(a, b) {
    const out = { added: [], gone: [], renamed: [], people: [], moved: [], method: [] };
    for (const n of NODES) {
      const A = alive(n, a), B = alive(n, b);
      if (!A && B) out.added.push(n);
      else if (A && !B) out.gone.push(n);
      else if (A && B) {
        if (enAt(n, a) !== enAt(n, b)) out.renamed.push(n);
        const pa = holdersAt(n, a).map((o) => o[2]).join(), pb = holdersAt(n, b).map((o) => o[2]).join();
        if (pa !== pb) out.people.push(n);
        if (parentAt(n, a) !== parentAt(n, b)) out.moved.push(n);
        if (methodAt(n, a) !== methodAt(n, b)) out.method.push(n);
      }
    }
    return out;
  }
  const names = (n, d) => holdersAt(n, d).map((o) => surname(o[2])).join(", ") || "vacant";

  function updateDateBar(prev) {
    const d = state.d;
    range.value = toNum(d); range.setAttribute("aria-valuetext", fmt(d)); dateInput.value = d;
    $("phase").textContent = phaseOf(d);
    for (const b of document.querySelectorAll(".snap")) b.classList.toggle("on", b.dataset.d === d);
    const who = (id) => { const n = byId.get(id); return alive(n, d) ? holdersAt(n, d).map((o) => PEOPLE[o[2]].n).join(", ") : ""; };
    const parties = d < "1933-07-14" ? "several parties" : d <= "1945-05-08" ? "one legal party" : "";
    const glance = [["Head of state", who("president") || (d < "1945-04-30" ? who("chancellor") : "")], ["Head of government", who("chancellor")], ["SS", who("rfss")], ["Interior", who("m-interior")], ["Armed forces staff", who("okw")], ["Parties", parties]].filter((g) => g[1]);
    $("glance").replaceChildren(...(glance.length ? glance.map(([k, v]) => h("span", null, h("i", null, k + ": "), v)) : [h("span", null, "No German government. The Allies hold supreme authority.")]));

    const evs = EVENTS.filter((e) => e.d === d), next = EVENTS.find((e) => e.d > d), last = [...EVENTS].reverse().find((e) => e.d < d);
    const items = evs.map((e) => h("button", { type: "button", class: `evchip k-${e.kind}`, onclick: () => openEvent(e) }, h("b", null, e.title)));
    if (!evs.length && last) items.push(h("button", { type: "button", class: "linkbtn", onclick: () => { setDate(last.d); openEvent(last); } }, `Most recent: ${last.title} (${fmt(last.d)})`));
    if (prev && prev !== d) {
      const [a, b] = prev < d ? [prev, d] : [d, prev], x = diff(a, b), back = prev > d;
      const bits = [];
      const list = (arr) => arr.slice(0, 4).map((n) => enAt(n, alive(n, d) ? d : prev)).join(", ") + (arr.length > 4 ? ` and ${arr.length - 4} more` : "");
      const plus = back ? x.gone : x.added, minus = back ? x.added : x.gone;
      if (plus.length) bits.push(h("span", { class: "plus" }, "Added: " + list(plus)));
      if (minus.length) bits.push(h("span", { class: "minus" }, "Gone: " + list(minus)));
      if (x.people.length) bits.push(h("span", null, "New people: " + x.people.slice(0, 3).map((n) => `${enAt(n, d)} (${names(n, d)})`).join("; ") + (x.people.length > 3 ? ` and ${x.people.length - 3} more` : "")));
      if (bits.length) items.push(h("span", { class: "delta" }, bits));
    }
    if (next && !evs.length && !last) items.push(h("span", { class: "muted" }, `Next: ${next.title} (${fmt(next.d)})`));
    $("changes").replaceChildren(...items);
  }

  let flash = new Set();
  function setDate(d, playing) {
    if (!playing) stopPlay();
    const prev = state.d;
    state.d = d;
    if (state.trace) { state.trace = ""; }
    flash = prev === d ? new Set() : new Set(NODES.filter((n) => alive(n, d) && (!alive(n, prev) || holdersAt(n, prev).map((o) => o[2]).join() !== holdersAt(n, d).map((o) => o[2]).join())).map((n) => n.id));
    updateDateBar(prev);
    if (["diagram", "outline", "positions", "people"].includes(state.view)) render(true);
    if (state.sel && !$("panel").hidden) openPanel(state.sel, true);
    writeHash();
  }

  // =====================================================================  VIEWS
  const main = $("main");
  const VIEWS = { diagram: viewDiagram, outline: viewOutline, positions: viewPositions, people: viewPeople, processes: viewProcesses, compare: viewCompare, timeline: viewTimeline, debates: viewDebates, glossary: viewGlossary, quiz: viewQuiz, about: viewAbout };
  $("nav").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-view]"); if (!b) return;
    go(b.dataset.view);
  });
  function go(view) { stopPlay(); state.view = view; state.trace = ""; render(); writeHash(); main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  let keep = null;
  function render(keepScroll) {
    if (!VIEWS[state.view]) state.view = "diagram";
    for (const b of document.querySelectorAll("#nav button")) b.setAttribute("aria-current", b.dataset.view === state.view ? "page" : "false");
    $("datebar").hidden = !["diagram", "outline", "positions", "people"].includes(state.view);
    document.body.dataset.view = state.view;
    keep = keepScroll && viewport && viewport.isConnected ? [viewport.scrollLeft, viewport.scrollTop] : null;
    const y = window.scrollY, act = document.activeElement && document.activeElement.id;
    main.replaceChildren();
    VIEWS[state.view]();
    if (keepScroll) { window.scrollTo(0, y); if (act && $(act)) $(act).focus({ preventScroll: true }); }
  }
  const head = (t, p) => h("div", { class: "pagehead" }, h("h1", null, t), p ? h("p", null, p) : null);

  // ---------------------------------------------------------------- edges on the current date
  function allEdges() {
    const d = state.d, out = [];
    for (const n of NODES) if (alive(n, d)) { const p = parentAt(n, d); if (p && alive(byId.get(p), d)) out.push({ type: "h", from: p, to: n.id, label: "" }); }
    for (const e of EDGES) if ((!e.since || e.since <= d) && (!e.until || d < e.until) && alive(byId.get(e.from), d) && alive(byId.get(e.to), d)) out.push(e);
    const by = new Map();
    for (const n of NODES) if (alive(n, d)) for (const o of holdersAt(n, d)) { if (!by.has(o[2])) by.set(o[2], []); if (!by.get(o[2]).includes(n.id)) by.get(o[2]).push(n.id); }
    for (const [p, ids] of by) for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) out.push({ type: "u", from: ids[i], to: ids[j], label: PEOPLE[p].n, person: p, first: i === 0 });
    return out;
  }
  function relatedTo(id, edges) {
    const r = new Set([id]);
    for (const e of edges) if (e.from === id || e.to === id) { r.add(e.from); r.add(e.to); }
    let p = parentAt(byId.get(id), state.d);
    while (p && !r.has(p)) { r.add(p); p = parentAt(byId.get(p), state.d); }
    return r;
  }

  // =====================================================================  DIAGRAM
  let els = new Map(), boxes = new Map(), cols = [], canvas, viewport, svg, labelSvg, sizer, scale = 1, hoverId = null, edgesNow = [];
  const WIDTH = 1720;
  const has = (k, l) => state[k].includes(l);
  const toggle = (k, l, on) => { state[k] = state[k].split(l).join("") + (on ? l : ""); };

  function viewDiagram() {
    const d = state.d;
    edgesNow = allEdges();
    const chk = (label, on, fn, sw) => h("label", { class: "chk" }, h("input", { type: "checkbox", checked: on, onchange: (e) => { fn(e.target.checked); writeHash(); } }), sw, label);
    const sel = (label, key, opts) => h("label", { class: "field" }, label, h("select", { id: "sel-" + key, onchange: (e) => { state[key] = e.target.value; render(true); writeHash(); } }, opts.map(([v, t]) => h("option", { value: v, selected: state[key] === v }, t))));
    const nHidden = hidden().size;

    const custom = h("details", { class: "controls", open: customOpen, ontoggle: (e) => { customOpen = e.target.open; } }, h("summary", null, "Customize"),
      h("div", { class: "ctlgrid" },
        h("fieldset", null, h("legend", null, "Lines always shown"),
          Object.entries(EDGE_TYPES).map(([k, t]) => chk(t.label, has("lines", k), (on) => { toggle("lines", k, on); draw(); }, swatch(k))),
          chk("Show every line for the box I select", state.all === "1", (on) => { state.all = on ? "1" : "0"; draw(); })),
        h("fieldset", null, h("legend", null, "Columns"), COLS.map(([k]) => chk(SPHERES[k], has("cols", COL_LETTER[k]), (on) => { toggle("cols", COL_LETTER[k], on); render(true); })),
          h("legend", { class: "second" }, "Past offices"), chk("Keep abolished offices as faded boxes", state.ghost === "1", (on) => { state.ghost = on ? "1" : "0"; render(true); })),
        h("fieldset", null, h("legend", null, "Levels"), [["b", "Legal basis"], ["c", "The top"], ["r", "National"], ["g", "Regional"], ["l", "Local"], ["o", "Occupied Europe"]].map(([k, t]) => chk(t, has("bands", k), (on) => { toggle("bands", k, on); render(true); }))),
        h("fieldset", null, h("legend", null, "Display"),
          sel("Color boxes by", "color", [["sphere", "State, Party, SS, armed forces"], ["method", "How the post is filled"], ["none", "No color"]]),
          sel("Names", "lang", [["en", "English"], ["de", "German"], ["both", "English and German"]]),
          sel("Detail in boxes", "detail", [["full", "Name, holder and summary"], ["mid", "Name and holder"], ["min", "Names only"]])),
        h("fieldset", null, h("legend", null, "Reading"),
          sel("Line labels", "labels", [["focus", "For the selected box"], ["all", "Always (busy)"], ["none", "Never"]]),
          sel("Text size", "text", [["s", "Small"], ["m", "Medium"], ["l", "Large"]]),
          h("div", { class: "btns" }, btn("Reset everything", () => { const keepD = state.d; Object.assign(state, DEFAULTS, { d: keepD }); closePanel(); render(); writeHash(); }, "btn small"),
            btn("Print", () => window.print(), "btn small")))));

    const copy = btn("Copy link to this view", async (e) => {
      const b = e.target; writeHash();
      try { await navigator.clipboard.writeText(location.href); b.textContent = "Link copied"; } catch { b.textContent = "Copy it from the address bar"; }
      setTimeout(() => (b.textContent = "Copy link to this view"), 2000);
    }, "btn small");
    const tools = h("div", { class: "tools" }, buildSearch(),
      h("div", { class: "btns" }, btn("−", () => setZoom(scale / 1.2), "btn small", { "aria-label": "Zoom out" }), h("span", { class: "zoomlabel", id: "zoomLabel" }), btn("+", () => setZoom(scale * 1.2), "btn small", { "aria-label": "Zoom in" }), btn("Fit width", () => { state.zoom = "fit"; applyZoom(); writeHash(); }, "btn small"), copy),
      custom);

    const notes = [];
    if (state.trace) { const t = traceBar(); if (t) notes.push(t); }
    if (state.person) notes.push(h("div", { class: "strip" }, h("b", null, PEOPLE[state.person].n), " on this date held: ", NODES.filter((n) => alive(n, d) && holdersAt(n, d).some((o) => o[2] === state.person)).map((n) => enAt(n, d)).join("; ") || "no office shown here", ". ", btn("Stop highlighting", () => { state.person = ""; render(true); writeHash(); }, "linkbtn")));
    if (state.only) notes.push(h("div", { class: "strip" }, "Showing only ", h("b", null, nm(byId.get(state.only), d)), " and the boxes connected to it. ", btn("Show everything", () => { state.only = ""; render(true); writeHash(); }, "linkbtn")));
    if (d > "1945-05-23") notes.push(h("div", { class: "strip" }, h("b", null, "No German government exists on this date. "), "The Allies arrested its last members on May 23, 1945, and took supreme authority on June 5. The boxes left are laws and ideas, not working offices. The Allies repealed the Enabling Act and other core Nazi laws on September 20, 1945."));
    if (nHidden) notes.push(h("div", { class: "strip" }, `${nHidden} ${nHidden === 1 ? "box is" : "boxes are"} hidden. `, btn("Show them again", () => { state.hide = ""; render(true); writeHash(); }, "linkbtn")));

    svg = s("svg", { class: "lines", "aria-hidden": "true" }); labelSvg = s("svg", { class: "lines labels", "aria-hidden": "true" });
    canvas = h("div", { class: `canvas color-${state.color} text-${state.text} detail-${state.detail}` }, svg);
    canvas.style.width = WIDTH + "px";
    els = new Map();
    const hide = hidden(), only = state.only && alive(byId.get(state.only), d) ? relatedTo(state.only, edgesNow) : null;
    if (only) for (const k of kidsAt(state.only, d)) only.add(k.id);
    const show = (n) => !hide.has(n.id) && (!only || only.has(n.id) || (n.chip && only.has(parentAt(n, d)) && parentAt(n, d) === state.only) || NODES.some((k) => k.chip && only.has(k.id) && k.parent === n.id)) && (alive(n, d) || (state.ghost === "1" && over(n, d) && !only));
    for (const band of BANDS) {
      if (!has("bands", band.L)) continue;
      const rowsOf = (rows) => rows.map((r) => r.map((id) => byId.get(id)).filter(show).map((n) => card(n, d, hide, only))).filter((r) => r.length).map((r) => h("div", { class: "row" }, r));
      let body, any;
      if (band.cols) {
        const cs = COLS.filter(([k]) => has("cols", COL_LETTER[k])).map(([k, title]) => { const r = rowsOf(band.cols[k]); if (r.length) any = true; return h("div", { class: `col s-${k}`, "data-col": k }, band.id === "reich" ? h("div", { class: "coltitle" }, title) : null, r); });
        body = h("div", { class: "cols" }, cs);
        body.style.gridTemplateColumns = COLS.filter(([k]) => has("cols", COL_LETTER[k])).map(([k]) => ({ state: "1.45fr", party: "1fr", ss: "1.15fr", forces: ".85fr" }[k])).join(" ");
      } else { const r = rowsOf(band.rows); any = r.length > 0; body = r; }
      if (any) canvas.append(h("section", { class: `band band-${band.id}`, "aria-label": band.label }, h("h2", { class: "bandlabel" }, band.label), body));
    }
    if (canvas.children.length === 1) canvas.append(h("p", { class: "empty" }, d > "1945-05-23" ? "No German government exists on this date. On June 5, 1945 the United States, Soviet Union, Britain and France took supreme authority over Germany." : "Nothing to show with these settings. Turn on a level or column under Customize."));
    canvas.append(labelSvg);
    sizer = h("div", { class: "sizer" }, canvas);
    viewport = h("div", { class: "viewport", tabindex: "0", role: "region", "aria-label": "Diagram. The Outline view has the same content as text." }, sizer);
    panning(viewport);
    main.append(tools, ...notes, legend(), viewport);
    applyZoom();
    if (keep) { viewport.scrollLeft = keep[0]; viewport.scrollTop = keep[1]; }
    else if (!state.trace && state.sel) scrollTo([state.sel]);
    else viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
    if (state.trace) { const st = traceStep(); if (st) scrollTo(st.n); }
    flash = new Set();
  }
  let customOpen = false;

  function swatch(k) { const g = s("svg", { class: "swatch", viewBox: "0 0 30 8", "aria-hidden": "true" }); g.append(s("line", { x1: 1, y1: 4, x2: 29, y2: 4, class: `ln t-${k}` })); return g; }
  function legend() {
    const items = state.color === "sphere" ? Object.entries(SPHERES).map(([k, t]) => ["s-" + k, t]) : state.color === "method" ? Object.entries(METHODS).map(([k, t]) => ["m-" + k, t.label]) : [];
    return h("div", { class: "legend color-" + state.color }, items.map(([c, t]) => h("span", null, h("i", { class: "sw " + c }), t)), h("span", { class: "legsep" }),
      Object.entries(EDGE_TYPES).map(([k, t]) => h("span", null, swatch(k), t.label)), h("span", { class: "muted" }, "Select a box to see its powers, history and all its lines."));
  }
  const cls = (n, d) => `s-${n.sphere} m-${methodAt(n, d)}${state.sel === n.id ? " selected" : ""}${flash.has(n.id) ? " flash" : ""}${alive(n, d) ? "" : " ghost"}`;
  function isNew(n, d) { const o = spansOf(n).find((x) => inSpan(x, d)); return o && o[0] && toNum(d) - toNum(o[0]) < 365; }

  function card(n, d, hide, only) {
    const live = alive(n, d), chips = NODES.filter((k) => k.chip && k.parent === n.id && !hide.has(k.id) && (!only || only.has(k.id)) && (alive(k, d) || (state.ghost === "1" && over(k, d))));
    const hs = live ? holdersAt(n, d) : [], m = METHODS[methodAt(n, d)];
    const el = h("div", { class: `node ${cls(n, d)}`, "data-id": n.id },
      h("button", { type: "button", class: "nodehead", "aria-pressed": state.sel === n.id ? "true" : "false", onclick: () => select(n.id) },
        h("span", { class: "nname" }, nm(n, d), live && isNew(n, d) ? h("span", { class: "new" }, "new") : null),
        state.lang === "both" ? h("span", { class: "nde", lang: "de" }, deAt(n, d)) : null,
        !live ? h("span", { class: "nshort" }, `Ended ${fmt(spansOf(n)[spansOf(n).length - 1][1])}`) : null,
        live && state.detail !== "min" && hs.length ? h("span", { class: "nholder" }, hs.slice(0, 3).map((o) => PEOPLE[o[2]].n + (n.id === "gauleiter" || n.id === "governors" || n.id === "oberprasident" ? ` (${o[3]})` : "")).join(", ") + (hs.length > 3 ? ` and ${hs.length - 3} more listed` : "")) : null,
        live && state.color === "method" && m.short ? h("span", { class: "nmeta" }, m.short) : null,
        live && state.detail === "full" ? h("span", { class: "nshort" }, n.short) : null));
    if (chips.length) el.append(h("div", { class: "chips" }, chips.map((k) => {
      const kl = alive(k, d), kh = kl ? holdersAt(k, d) : [];
      const c = h("button", { type: "button", class: `chip ${cls(k, d)}`, "data-id": k.id, title: `${deAt(k, d)}: ${k.short}`, onclick: () => select(k.id) }, h("b", null, nm(k, d)), kl && isNew(k, d) ? h("span", { class: "new" }, "new") : null, state.detail !== "min" && kh.length ? h("span", null, surname(kh[0][2])) : null);
      els.set(k.id, c); return c;
    })));
    els.set(n.id, el);
    return el;
  }

  // ---- zoom, pan, measuring
  function fitScale() { const w = document.documentElement.clientWidth - 34; return clamp(w / WIDTH, window.innerWidth < 700 ? 0.55 : 0.62, 1.25); }
  function applyZoom() {
    if (!canvas || !canvas.isConnected) return;
    scale = state.zoom === "fit" ? fitScale() : clamp(parseFloat(state.zoom) || 1, 0.25, 2.5);
    canvas.style.transform = `scale(${scale})`;
    sizer.style.width = Math.ceil(WIDTH * scale) + "px"; sizer.style.height = Math.ceil(canvas.offsetHeight * scale) + "px";
    if ($("zoomLabel")) $("zoomLabel").textContent = Math.round(scale * 100) + "%";
    measure(); draw();
  }
  function setZoom(z, px, py) {
    const r = viewport.getBoundingClientRect(), ox = px == null ? r.width / 2 : px - r.left, oy = py == null ? r.height / 2 : py - r.top;
    const cx = (viewport.scrollLeft + ox) / scale, cy = (viewport.scrollTop + oy) / scale;
    state.zoom = clamp(z, 0.25, 2.5).toFixed(2); applyZoom();
    viewport.scrollLeft = cx * scale - ox; viewport.scrollTop = cy * scale - oy; writeHash();
  }
  function panning(vp) {
    let st = null;
    vp.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button || e.target.closest("button")) return; const r = vp.getBoundingClientRect(); if (e.clientX > r.left + vp.clientWidth || e.clientY > r.top + vp.clientHeight) return; st = { x: e.clientX, y: e.clientY, l: vp.scrollLeft, t: vp.scrollTop }; vp.setPointerCapture(e.pointerId); vp.classList.add("grabbing"); });
    vp.addEventListener("pointermove", (e) => { if (st) { vp.scrollLeft = st.l - (e.clientX - st.x); vp.scrollTop = st.t - (e.clientY - st.y); } });
    const end = () => { st = null; vp.classList.remove("grabbing"); };
    vp.addEventListener("pointerup", end); vp.addEventListener("pointercancel", end);
    vp.addEventListener("wheel", (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX, e.clientY); } }, { passive: false });
    vp.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse" || st) return; const t = e.target.closest("[data-id]"), id = t ? t.dataset.id : null; if (id !== hoverId) { hoverId = id; draw(); } });
    vp.addEventListener("pointerleave", () => { if (hoverId) { hoverId = null; draw(); } });
  }
  function measure() {
    const c = canvas.getBoundingClientRect();
    const bx = (e) => { const r = e.getBoundingClientRect(), x = (r.left - c.left) / scale, y = (r.top - c.top) / scale, w = r.width / scale, q = r.height / scale; return { x, y, w, h: q, r: x + w, b: y + q, cx: x + w / 2, cy: y + q / 2 }; };
    boxes = new Map(); for (const [id, e] of els) boxes.set(id, bx(e));
    for (const [id, b] of boxes) { const n = byId.get(id); b.chip = !!n.chip; const col = els.get(id).closest(".col"); b.gx = col ? bx(col).x : 14; b.gr = col ? bx(col).r : WIDTH - 14; }
    cols = [...canvas.querySelectorAll(".band, .col")].map((e) => Object.assign(bx(e), { cls: e.className.replace(/^(band|col)\b/, "$1bg") }));
  }
  // The box that stands for a node: itself, or the parent box if the node itself is not drawn
  function standIn(id) { let n = byId.get(id), i = 0; while (n && i++ < 3) { if (boxes.has(n.id)) return n.id; n = n.chip ? byId.get(n.parent) : null; } return null; }

  function draw() {
    if (!canvas || !canvas.isConnected) return;
    const H = canvas.offsetHeight;
    for (const g of [svg, labelSvg]) { g.setAttribute("width", WIDTH); g.setAttribute("height", H); g.replaceChildren(); }
    const defs = s("defs");
    for (const t of ["a", "c"]) { const m = s("marker", { id: "ar-" + t, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto" }); m.append(s("path", { d: "M0,0 L10,5 L0,10 z", class: "ah t-" + t })); defs.append(m); }
    svg.append(defs);
    for (const c of cols) svg.append(s("rect", { x: c.x, y: c.y, width: c.w, height: c.h, rx: 6, class: c.cls }));

    const tr = state.trace ? new Set(traceStep() ? traceStep().n : []) : null;
    const focus = tr ? null : hoverId || (state.sel && alive(byId.get(state.sel), state.d) ? state.sel : null);
    const mine = !tr && !hoverId && state.person ? new Set(NODES.filter((n) => alive(n, state.d) && holdersAt(n, state.d).some((o) => o[2] === state.person)).map((n) => n.id)) : null;
    const use = [];
    for (const e of edgesNow) {
      const hot = mine ? e.type === "u" && e.person === state.person && e.first : focus ? e.from === focus || e.to === focus : tr ? tr.has(e.from) && tr.has(e.to) && e.type !== "u" : false;
      const always = has("lines", e.type) && (e.type !== "u" || e.first);
      if (always || (hot && (state.all === "1" || mine || tr))) use.push([e, hot]);
    }
    const lit = tr || mine || (focus ? new Set([focus, parentAt(byId.get(focus), state.d), ...use.filter((u) => u[1]).flatMap((u) => [u[0].from, u[0].to])]) : null);
    canvas.classList.toggle("focusing", !!lit);
    for (const [id, e] of els) {
      e.classList.toggle("lit", !!lit && (lit.has(id) || (!!byId.get(id).chip && lit.has(byId.get(id).parent) && !tr && !mine) || NODES.some((k) => k.chip && k.parent === id && lit.has(k.id))));
      e.classList.toggle("traced", !!(tr || mine) && (tr || mine).has(id)); e.classList.toggle("selected", state.sel === id);
    }
    const lane = new Map(), laneN = new Map(), pair = new Map(), placed = [];
    use.sort((a, b) => a[1] - b[1]);
    for (const [e, hot] of use) {
      const ia = standIn(e.from), ib = standIn(e.to);
      if (!ia || !ib || ia === ib) continue;
      const A = boxes.get(ia), B = boxes.get(ib);
      if (B.chip && byId.get(ib).parent === ia) continue;
      let d;
      if (e.type === "h") {
        if (B.y >= A.b - 2) {
          const mid = B.y - 12, clear = ![...boxes].some(([id, q]) => !q.chip && id !== ia && id !== ib && q.x < A.cx && A.cx < q.r && q.y > A.b - 1 && q.y < mid);
          if (clear || Math.abs(A.cx - B.cx) < 3 && clear) d = `M${A.cx},${A.b} V${mid} H${B.cx} V${B.y}`;
          else {
            const useR = Math.abs(A.gr - A.cx) < Math.abs(A.cx - A.gx) && B.gx >= A.gr - 1;
            const outR = B.gr - B.gx > WIDTH * 0.8 && A.gx > WIDTH * 0.6;
            const g0 = outR ? B.gr : useR ? A.gr : B.gx, key = g0 + "|" + ia;
            if (!lane.has(key)) { const k = laneN.get(g0) || 0; laneN.set(g0, k + 1); lane.set(key, k); }
            const gx = g0 + (outR ? 1 : -1) * (3 + (lane.get(key) % 5) * 4.5);
            d = `M${A.cx},${A.b} V${A.b + 9} H${gx} V${mid} H${B.cx} V${B.y}`;
          }
        } else {
          const right = B.cx > A.cx, sx = right ? A.r : A.x, tx = right ? B.x : B.r;
          d = Math.abs(A.cy - B.cy) < 60 ? `M${sx},${A.cy} C${(sx + tx) / 2},${A.cy} ${(sx + tx) / 2},${B.cy} ${tx},${B.cy}` : `M${A.cx},${A.y} V${A.y - 10} H${B.gr + 6} V${B.b + 10} H${B.cx} V${B.b}`;
        }
      } else {
        const pk = [ia, ib].sort().join("|"), nth = pair.get(pk) || 0; pair.set(pk, nth + 1);
        const off = nth * 14 + (e.type === "r" ? 10 : e.type === "u" ? -10 : 0), dx = B.cx - A.cx, dy = B.cy - A.cy;
        let p1, p2, c1, c2;
        const sep = dx > 0 ? B.x - A.r : A.x - B.r;
        if (sep > 0 && (sep > 40 || Math.abs(dy) < 60) && Math.abs(dx) > Math.abs(dy) * 0.6) {
          const g = Math.sign(dx), y1 = clamp(A.cy + off, A.y + 6, A.b - 6), y2 = clamp(B.cy + off, B.y + 6, B.b - 6), k = sep > 52 ? sep / 2 : Math.min(26, sep / 2);
          p1 = [g > 0 ? A.r : A.x, y1]; p2 = [g > 0 ? B.x : B.r, y2]; c1 = [p1[0] + g * k, y1]; c2 = [p2[0] - g * k, y2];
        } else {
          const g = Math.sign(dy) || 1, x1 = clamp(A.cx + off * 2 + 14, A.x + 8, A.r - 8), x2 = clamp(B.cx + off * 2 + 14, B.x + 8, B.r - 8), k = clamp(Math.abs(dy) / 3, 24, 160);
          p1 = [x1, g > 0 ? A.b : A.y]; p2 = [x2, g > 0 ? B.y : B.b]; c1 = [x1 + dx * 0.1, p1[1] + g * k]; c2 = [x2 - dx * 0.1, p2[1] - g * k];
        }
        d = `M${p1} C${c1} ${c2} ${p2}`;
      }
      const path = s("path", { d, class: `ln t-${e.type}${hot ? " hot" : lit ? " dim" : ""}` });
      if (e.type === "a" || e.type === "c") path.setAttribute("marker-end", `url(#ar-${e.type})`);
      (hot && e.type !== "h" ? labelSvg : svg).append(path);
      if (e.label && (state.labels === "all" || (state.labels === "focus" && hot))) {
        const words = e.label.split(" "), lines = [""];
        for (const w of words) { if ((lines[lines.length - 1] + " " + w).length > 30) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + " " + w).trim(); }
        const w = Math.max(...lines.map((l) => l.length)) * 6.7 + 12, q = lines.length * 15 + 6, len = path.getTotalLength();
        let best = null;
        for (const t of [0.5, 0.62, 0.38, 0.74, 0.26, 0.84]) { const p = path.getPointAtLength(len * t), r = { x: clamp(p.x - w / 2, 4, WIDTH - w - 4), y: p.y - q / 2, w, h: q }; if (!best) best = r; if (!placed.some((o) => o.x < r.x + r.w && r.x < o.x + o.w && o.y < r.y + r.h && r.y < o.y + o.h)) { best = r; break; } }
        placed.push(best);
        const g = s("g", { class: `lbl t-${e.type}` }); g.append(s("rect", { x: best.x, y: best.y, width: w, height: q, rx: 4 }));
        const t = s("text", { x: best.x + w / 2, y: best.y + 15 }); lines.forEach((l, i) => { const ts = s("tspan", { x: best.x + w / 2, dy: i ? 15 : 0 }); ts.textContent = l; t.append(ts); });
        g.append(t); labelSvg.append(g);
      }
    }
    for (const g of [...labelSvg.querySelectorAll(".lbl")]) labelSvg.append(g);
  }
  window.addEventListener("resize", () => { if (state.view === "diagram") applyZoom(); });

  function select(id) {
    if (state.trace) { state.trace = ""; state.sel = id; render(true); }
    state.sel = id;
    for (const [k, e] of els) { const b = e.matches("button") ? e : e.querySelector(".nodehead"); if (b) b.setAttribute("aria-pressed", k === id ? "true" : "false"); }
    openPanel(id); draw(); writeHash();
    const b = boxes.get(id);
    if (b && viewport && viewport.isConnected && window.innerWidth >= 900) {
      const vis = viewport.clientWidth, r = b.r * scale - viewport.scrollLeft;
      if (r > vis - 20) viewport.scrollBy({ left: r - vis + 60, behavior: "smooth" });
    }
  }
  function scrollTo(ids) {
    const bs = ids.map((i) => boxes.get(standIn(i))).filter(Boolean); if (!bs.length || !viewport) return;
    const x1 = Math.min(...bs.map((b) => b.x)), x2 = Math.max(...bs.map((b) => b.r)), y1 = Math.min(...bs.map((b) => b.y));
    viewport.scrollTo({ left: ((x1 + x2) / 2) * scale - viewport.clientWidth / 2, top: y1 * scale - 50 });
  }
  function reveal(id) {
    // make sure the box can be seen, whatever the current filters are
    const n = byId.get(id), top = n.chip ? byId.get(n.parent) : n;
    if (!alive(n, state.d)) { const prev = state.d; const sp = spansOf(n)[0]; state.d = sp[0] && sp[0] > MIN ? sp[0] : MIN; updateDateBar(prev); }
    state.view = "diagram"; state.trace = ""; state.only = ""; state.person = "";
    state.hide = state.hide.split(".").filter((x) => x && x !== id && x !== top.id).join(".");
    const band = BANDS.find((b) => (b.rows ? b.rows.flat() : Object.values(b.cols).flat(2)).includes(top.id));
    if (band && !has("bands", band.L)) toggle("bands", band.L, true);
    if (COL_LETTER[top.sphere] && !has("cols", COL_LETTER[top.sphere])) toggle("cols", COL_LETTER[top.sphere], true);
    render(); scrollTo([id]); select(id);
  }

  function buildSearch() {
    const input = h("input", { type: "search", id: "search", placeholder: "Find an office, person or German term", "aria-label": "Search offices and people", autocomplete: "off" });
    const list = h("ul", { class: "results", hidden: true });
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase(); list.replaceChildren(); list.hidden = q.length < 2; if (q.length < 2) return;
      const hits = NODES.map((n) => { const nmz = [n.en, n.de, ...(n.names || []).flatMap((o) => [o[2], o[3]])].join(" ").toLowerCase(); return [n, nmz.includes(q) ? 0 : (n.short + n.role).toLowerCase().includes(q) ? 1 : 9]; }).filter((x) => x[1] < 9).sort((a, b) => a[1] - b[1]).slice(0, 9);
      for (const [p, v] of Object.entries(PEOPLE)) if (v.n.toLowerCase().includes(q)) list.append(h("li", null, btn([v.n, h("small", null, " person")], () => { list.hidden = true; state.person = p; closePanel(); render(true); openPerson(p); writeHash(); }, "")));
      for (const [n] of hits) list.append(h("li", null, btn([enAt(n, state.d), h("small", null, alive(n, state.d) ? ` ${SPHERES[n.sphere]}` : ` not on this date; jumps to ${fmt(spansOf(n)[0][0] || MIN)}`)], () => { list.hidden = true; reveal(n.id); }, "")));
      if (!list.children.length) list.append(h("li", { class: "muted" }, "No matches. Try part of a name, such as “police” or “Bormann.”"));
    });
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { const b = list.querySelector("button"); if (b) b.click(); } if (e.key === "Escape") { list.hidden = true; e.stopPropagation(); } });
    return h("div", { class: "searchwrap" }, input, list);
  }

  // ---- processes traced on the diagram
  function traceStep() { if (!state.trace) return null; const [id, i] = state.trace.split("."), p = window.NG_PROCESSES.find((x) => x.id === id); return p ? Object.assign({ p, i: clamp(+i || 0, 0, p.steps.length - 1) }, p.steps[clamp(+i || 0, 0, p.steps.length - 1)]) : null; }
  function startTrace(id, i) { const prev = state.d; state.trace = `${id}.${i}`; state.d = traceStep().on; state.view = "diagram"; state.only = ""; state.person = ""; state.bands = "bcrglo"; state.cols = "spxf"; state.hide = ""; closePanel(); updateDateBar(prev); render(); writeHash(); }
  function traceBar() {
    const st = traceStep(); if (!st) return null;
    return h("div", { class: "tracebar", role: "region", "aria-label": "Step by step", "aria-live": "polite" }, h("p", { class: "muted" }, `${st.p.title}. Step ${st.i + 1} of ${st.p.steps.length}, ${fmt(st.on)}`), h("h3", null, st.t), h("p", null, st.d),
      h("div", { class: "btns" }, btn("← Back", () => startTrace(st.p.id, st.i - 1), "btn small", { disabled: st.i === 0 }), btn("Next step →", () => startTrace(st.p.id, st.i + 1), "btn small primary", { disabled: st.i === st.p.steps.length - 1 }), btn("Finish", () => { state.trace = ""; render(true); writeHash(); }, "btn small")));
  }

  // =====================================================================  DETAILS PANEL
  const panel = $("panel"), body = $("panelBody");
  $("panelClose").addEventListener("click", closePanel);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) closePanel(); });
  function closePanel() { panel.hidden = true; document.body.classList.remove("panel-open"); if (state.sel) { state.sel = ""; writeHash(); } if (state.view === "diagram") draw(); }
  function showPanel(quiet, ...content) { body.replaceChildren(...content.flat(Infinity).filter(Boolean)); panel.hidden = false; document.body.classList.add("panel-open"); if (!quiet) { panel.scrollTop = 0; const t = body.querySelector("h2"); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } } }
  const sec = (t, ...c) => h("section", { class: "psec" }, h("h3", null, t), c);
  const jump = (d) => btn(fmt(d), () => setDate(okDate(d.length < 8 ? d + "-01" : d, state.d)), "datebtn", { title: "Go to this date" });
  const nodeBtn = (id, d) => btn(nm(byId.get(id), d || state.d), () => { if (state.view === "diagram" && standIn(id) && alive(byId.get(id), state.d)) { select(id); } else reveal(id); }, "linkbtn");
  const personBtn = (p) => btn(PEOPLE[p].n, () => openPerson(p), "linkbtn");
  const li = (a) => a.map((x) => h("li", null, x));

  function openPanel(id, quiet) {
    const n = byId.get(id), d = state.d, on = alive(n, d), m = METHODS[methodAt(n, d)];
    const es = allEdges().filter((e) => e.from === id || e.to === id);
    const order = { h: 0, a: 1, c: 2, u: 3, r: 4 }; es.sort((a, b) => order[a.type] - order[b.type]);
    const conn = es.map((e) => {
      const out = e.from === id, o = out ? e.to : e.from;
      const tag = e.type === "h" ? (out ? "Over" : "Under") : e.type === "a" ? (out ? "Chooses" : "Chosen by") : e.type === "c" ? (out ? "Controls" : "Controlled by") : EDGE_TYPES[e.type].tag;
      return h("li", null, h("span", { class: `ctag t-${e.type}` }, tag), nodeBtn(o), e.label ? h("span", { class: "muted" }, `. ${e.label}`) : null);
    });
    const others = Array.isArray(n.chosen) && n.chosen.length > 1 ? h("details", null, h("summary", null, "How this changed"), h("ul", null, n.chosen.map((o) => h("li", { class: inSpan(o, d) ? "cur" : "" }, h("b", null, rangeText(o[0], o[1]) + ": "), o[2])))) : null;
    showPanel(quiet,
      h("p", { class: `ptags s-${n.sphere}` }, SPHERES[n.sphere], m.short ? ` · ${m.label}` : ""),
      h("h2", null, enAt(n, d)), h("p", { class: "pde", lang: "de" }, deAt(n, d)),
      h("p", { class: "muted" }, spansOf(n).map((o) => rangeText(o[0], o[1])).join("; ")),
      on ? null : h("p", { class: "notice" }, `Did not exist on ${fmt(d)}. `, spansOf(n)[0][0] ? btn(`Go to ${fmt(spansOf(n)[0][0])}`, () => reveal(id), "linkbtn") : btn("Go to January 1933", () => reveal(id), "linkbtn")),
      on && holdersAt(n, d).length ? h("p", { class: "now" }, `On ${fmt(d)}: `, holdersAt(n, d).map((o, i) => [i ? ", " : "", personBtn(o[2]), o[3] ? ` (${o[3]})` : ""])) : null,
      h("p", { class: "lead" }, n.short),
      sec("Role", h("p", null, n.role)),
      sec("Powers", h("ul", null, li(n.powers))),
      sec("How it was filled", h("p", null, chosenAt(n, d)), others),
      sec("Power in practice", h("p", null, n.real)),
      n.h && n.h.length ? sec(n.id === "gauleiter" || n.id === "governors" || n.id === "oberprasident" ? "Notable officeholders (not a full list)" : "Officeholders", h("ul", { class: "plain" }, n.h.map((o) => h("li", { class: inSpan(o, d) ? "cur" : "" }, personBtn(o[2]), h("span", { class: "muted" }, ` ${rangeText(o[0], o[1])}${o[3] ? `; ${o[3]}` : ""}`))))) : null,
      n.hist && n.hist.length ? sec("How it changed", h("ul", { class: "plain" }, n.hist.map(([x, t]) => h("li", null, x < MIN ? h("b", null, fmt(x)) : jump(x), " ", t)))) : null,
      conn.length ? sec(`Connections on ${fmt(d)}`, h("ul", { class: "plain" }, conn)) : null,
      sec("View options", h("div", { class: "btns" }, btn("Show only this and its connections", () => { state.view = "diagram"; state.only = id; render(); writeHash(); }, "btn small"), btn("Hide this box", () => { const x = hidden(); x.add(id); state.hide = [...x].join("."); closePanel(); render(true); writeHash(); }, "btn small"), btn("Copy as text", (e) => copyText(e.target, asText(n)), "btn small"))),
      n.law || n.read ? sec("Sources", n.law ? h("ul", null, li(n.law)) : null, n.read ? [h("p", { class: "muted small" }, "Further reading"), h("ul", { class: "small" }, li(n.read.map((b) => BOOKS[b])))] : null) : null);
  }
  function asText(n) {
    const d = state.d;
    return [`${enAt(n, d)} (${deAt(n, d)})`, `As of ${fmt(d)}: ${holdersAt(n, d).map((o) => PEOPLE[o[2]].n).join(", ") || "no named holder"}`, "", "Role: " + n.role, "", "Powers:", ...n.powers.map((p) => "- " + p), "", "How it was filled: " + chosenAt(n, d), "", "Power in practice: " + n.real, "", ...(n.law || []), ...(n.read || []).map((b) => BOOKS[b])].join("\n");
  }
  async function copyText(b, t) { const old = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = "Copied"; } catch { b.textContent = "Copying is blocked in this browser"; } setTimeout(() => (b.textContent = old), 2000); }

  function officesOf(p) { return NODES.flatMap((n) => (n.h || []).filter((o) => o[2] === p).map((o) => ({ n, a: o[0], b: o[1], note: o[3] }))).sort((x, y) => ((x.a || "0") < (y.a || "0") ? -1 : 1)); }
  function bars(p) {
    return h("div", { class: "bars" }, officesOf(p).map((o) => {
      const a = pct(o.a && o.a > MIN ? o.a : MIN), b = pct(o.b && o.b < MAX ? o.b : MAX), bar = h("span", { class: `bar s-${o.n.sphere}` }), now = h("span", { class: "nowline" });
      bar.style.left = a + "%"; bar.style.width = Math.max(0.8, b - a) + "%"; now.style.left = pct(state.d) + "%";
      return h("div", { class: "barrow" }, nodeBtn(o.n.id, o.a || MIN), h("span", { class: "muted small" }, ` ${rangeText(o.a, o.b)}${o.note ? `; ${o.note}` : ""}`), h("span", { class: "track", "aria-hidden": "true" }, bar, now));
    }));
  }
  function openPerson(p) {
    const v = PEOPLE[p]; state.sel = "";
    showPanel(false, h("p", { class: "ptags" }, "Person"), h("h2", null, v.n), h("p", { class: "muted" }, v.y), h("p", { class: "lead" }, v.t), sec("Offices shown in this diagram", bars(p)),
      sec("On the diagram", h("div", { class: "btns" }, btn("Highlight this person's offices", () => { state.person = p; state.view = "diagram"; state.trace = ""; state.only = ""; render(true); scrollTo(officesOf(p).filter((o) => alive(o.n, state.d) && inSpan([o.a, o.b], state.d)).map((o) => o.n.id)); writeHash(); }, "btn small"))));
    if (state.view === "diagram") draw();
  }
  function openEvent(e) {
    state.sel = "";
    showPanel(false, h("p", { class: `ptags k-${e.kind}` }, KINDS[e.kind]), h("h2", null, e.title), h("p", { class: "muted" }, fmt(e.d)), h("p", { class: "lead" }, e.text), sec("Offices affected", h("ul", null, e.n.map((i) => h("li", null, nodeBtn(i, e.d))))));
    if (state.view === "diagram") { flash = new Set(e.n); draw(); for (const i of e.n) { const x = els.get(i); if (x) { x.classList.remove("flash"); void x.offsetWidth; x.classList.add("flash"); } } scrollTo(e.n); flash = new Set(); }
    writeHash();
  }

  // =====================================================================  OUTLINE
  function viewOutline() {
    const d = state.d, seen = new Set();
    const item = (n) => { if (seen.has(n.id)) return null; seen.add(n.id); const ks = kidsAt(n.id, d).filter((k) => !seen.has(k.id)); return h("li", null, nodeBtn2(n), holdersAt(n, d).length ? h("b", { class: "who" }, " " + names(n, d)) : null, h("span", { class: "muted" }, ` ${n.short}`), ks.length ? h("ul", null, ks.map(item)) : null); };
    const nodeBtn2 = (n) => btn(state.lang === "both" ? `${enAt(n, d)} (${deAt(n, d)})` : nm(n, d), () => { state.sel = n.id; openPanel(n.id); writeHash(); }, "linkbtn strong");
    const roots = NODES.filter((n) => alive(n, d) && !(parentAt(n, d) && alive(byId.get(parentAt(n, d)), d)));
    main.append(head(`The Nazi state on ${fmt(d)}`, "The same content as the diagram, as a nested list. Each item sits under the office it formally answered to."), h("ul", { class: "outline" }, roots.map(item)), roots.length ? null : h("p", null, "No German government exists on this date."));
  }

  // =====================================================================  WHO'S CHOSEN HOW
  const pf = { m: "", s: "", q: "" };
  function viewPositions() {
    const d = state.d, tb = h("tbody"), count = h("span", { class: "muted" });
    const rows = () => NODES.filter((n) => alive(n, d) && n.sphere !== "basis" && (!pf.m || methodAt(n, d) === pf.m) && (!pf.s || n.sphere === pf.s) && (!pf.q || [n.en, n.de, enAt(n, d), holdersAt(n, d).map((o) => PEOPLE[o[2]].n).join(" "), chosenAt(n, d)].join(" ").toLowerCase().includes(pf.q)));
    const fill = () => { const r = rows(); count.textContent = `${r.length} offices`; tb.replaceChildren(...r.map((n) => h("tr", null, h("th", { scope: "row" }, btn(nm(n, d), () => { state.sel = n.id; openPanel(n.id); writeHash(); }, "linkbtn strong"), h("div", { class: "muted small", lang: "de" }, deAt(n, d))), h("td", null, SPHERES[n.sphere]), h("td", null, holdersAt(n, d).map((o) => PEOPLE[o[2]].n).join(", ") || "Many or not listed"), h("td", null, h("span", { class: `pill m-${methodAt(n, d)}` }, METHODS[methodAt(n, d)].label), h("div", null, chosenAt(n, d)))))); };
    const sel = (label, k, opts) => h("label", null, label, " ", h("select", { onchange: (e) => { pf[k] = e.target.value; fill(); } }, h("option", { value: "" }, "All"), opts.map(([v, t]) => h("option", { value: v, selected: pf[k] === v }, t))));
    const tally = Object.keys(METHODS).filter((k) => k !== "na").map((k) => [k, NODES.filter((n) => alive(n, d) && n.sphere !== "basis" && methodAt(n, d) === k).length]).filter((x) => x[1]);
    const total = tally.reduce((a, b) => a + b[1], 0);
    main.append(head(`Who was chosen how, ${fmt(d)}`, "Move the date to watch elections disappear."),
      h("div", { class: "tally", role: "img", "aria-label": tally.map(([k, c]) => `${METHODS[k].label}: ${c}`).join("; ") }, tally.map(([k, c]) => { const b = h("span", { class: "m-" + k, title: `${METHODS[k].label}: ${c}` }, c); b.style.flexGrow = c; return b; })),
      h("p", { class: "legend color-method" }, tally.map(([k, c]) => h("span", null, h("i", { class: "sw m-" + k }), `${METHODS[k].label}: ${c} (${Math.round((c / total) * 100)}%)`)), h("span", { class: "muted" }, "Share of the offices in this diagram, not of all officials.")),
      h("div", { class: "filters" }, sel("Filled by", "m", Object.entries(METHODS).filter((x) => x[0] !== "na").map(([k, v]) => [k, v.label])), sel("Part of", "s", Object.entries(SPHERES).filter((x) => x[0] !== "basis")), h("input", { type: "search", placeholder: "Filter by word", "aria-label": "Filter by word", value: pf.q, oninput: (e) => { pf.q = e.target.value.trim().toLowerCase(); fill(); } }),
        btn("Download table (CSV)", () => { const q = (x) => `"${String(x).replace(/"/g, '""')}"`; const csv = "\ufeff" + [["Office", "German name", "Part of", "Holder", "Filled by", "Details"], ...rows().map((n) => [enAt(n, d), deAt(n, d), SPHERES[n.sphere], holdersAt(n, d).map((o) => PEOPLE[o[2]].n).join("; "), METHODS[methodAt(n, d)].label, chosenAt(n, d)])].map((r) => r.map(q).join(",")).join("\r\n"); const u = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const a = h("a", { href: u, download: `nazi-state-offices-${d}.csv` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); }, "btn small"), count),
      h("div", { class: "tablewrap" }, h("table", null, h("thead", null, h("tr", null, ["Office", "Part of", "Holder", "How it was filled"].map((t) => h("th", { scope: "col" }, t)))), tb)));
    fill();
  }

  // =====================================================================  PEOPLE
  let peopleQ = "";
  function viewPeople() {
    const grid = h("div", { class: "peoplegrid" });
    const all = Object.keys(PEOPLE).map((p) => [p, officesOf(p)]).sort((a, b) => b[1].length - a[1].length || (PEOPLE[a[0]].n < PEOPLE[b[0]].n ? -1 : 1));
    const fill = () => { const r = all.filter(([p, o]) => (PEOPLE[p].n + " " + PEOPLE[p].t + " " + o.map((x) => x.n.en).join(" ")).toLowerCase().includes(peopleQ)); grid.replaceChildren(...r.map(([p]) => h("article", null, h("h2", null, personBtn(p)), h("p", { class: "muted small" }, PEOPLE[p].y), h("p", null, PEOPLE[p].t), bars(p)))); if (!r.length) grid.append(h("p", null, "No matches.")); };
    main.append(head("People and the offices they held", `Listed by number of offices. The thin line marks ${fmt(state.d)}. Holding several posts at once is how Party, state and SS were tied together.`), h("div", { class: "filters" }, h("input", { type: "search", placeholder: "Filter by name or office", "aria-label": "Filter people", value: peopleQ, oninput: (e) => { peopleQ = e.target.value.trim().toLowerCase(); fill(); } })), grid);
    fill();
  }

  // =====================================================================  PROCESSES, DEBATES, TIMELINE, COMPARE
  function viewProcesses() {
    main.append(head("How it worked, step by step", "Follow each process on the diagram. The date changes as you go."), h("div", { class: "procgrid" }, window.NG_PROCESSES.map((p) => h("article", null, h("h2", null, p.title), h("ol", null, p.steps.map((st) => h("li", null, h("b", null, st.t), h("span", { class: "muted small" }, ` ${fmt(st.on)}`), h("br"), st.d))), btn("Trace on the diagram", () => startTrace(p.id, 0), "btn primary")))));
  }
  function viewDebates() {
    main.append(head("What historians argue about", "The boxes show formal structure. How much that structure mattered is a long-running debate."), h("div", { class: "debates" }, window.NG_DEBATES.map((x) => h("article", null, h("h2", null, x.t), h("dl", null, x.p.map(([a, b]) => [h("dt", null, a), h("dd", null, b)])), h("p", { class: "try" }, h("b", null, "Try it: "), x.look)))), h("p", null, "Full references are under ", btn("Sources", () => go("about"), "linkbtn"), "."));
  }
  const tf = new Set(Object.keys(KINDS));
  function viewTimeline() {
    const ol = h("ol", { class: "timeline" });
    const fill = () => ol.replaceChildren(...EVENTS.filter((e) => tf.has(e.kind)).map((e) => h("li", { class: "k-" + e.kind }, h("div", { class: "tdate" }, fmt(e.d)), h("div", null, h("h3", null, e.title), h("p", null, e.text), btn("Show on the diagram", () => { const prev = state.d; state.view = "diagram"; state.d = e.d; updateDateBar(prev); render(); openEvent(e); window.scrollTo(0, 0); }, "linkbtn")))));
    main.append(head("Turning points, 1933–1945"), h("div", { class: "filters" }, Object.entries(KINDS).map(([k, t]) => h("label", { class: "chk k-" + k }, h("input", { type: "checkbox", checked: tf.has(k), onchange: (e) => { e.target.checked ? tf.add(k) : tf.delete(k); fill(); } }), h("i", { class: "dot" }), t))), ol);
    fill();
  }
  function viewCompare() {
    const out = h("div");
    const picker = (label, k) => h("label", null, label, " ", h("select", { onchange: (e) => { if (e.target.value) { state[k] = e.target.value; render(true); writeHash(); updateDateBar(null); } } }, h("option", { value: "" }, "Key moments"), window.NG_SNAPSHOTS.map((x) => h("option", { value: x.d, selected: x.d === state[k] }, `${x.t} (${fmt(x.d)})`))), " ", h("input", { type: "date", min: MIN, max: MAX, value: state[k], onchange: (e) => { state[k] = okDate(e.target.value, state[k]); render(true); writeHash(); updateDateBar(null); } }));
    let [a, b] = [state.d, state.d2]; if (a > b) [a, b] = [b, a];
    const x = diff(a, b), box = (t, arr, f) => h("section", null, h("h2", null, `${t} (${arr.length})`), arr.length ? h("ul", null, arr.map((n) => h("li", null, f(n)))) : h("p", { class: "muted" }, "None."));
    const B = (n, d) => btn(enAt(n, d), () => { state.sel = n.id; openPanel(n.id); }, "linkbtn strong");
    const par = (n, d) => { const p = parentAt(n, d); return p ? enAt(byId.get(p), d) : "no one"; };
    out.append(h("div", { class: "cmpgrid" },
      box("New offices and bodies", x.added, (n) => [B(n, b), h("span", { class: "muted" }, ` ${n.short}`)]),
      box("Abolished or ended", x.gone, (n) => [B(n, a), h("span", { class: "muted" }, ` ${n.short}`)]),
      box("Different people", x.people, (n) => [B(n, b), `: ${names(n, a)} → ${names(n, b)}`]),
      box("Filled in a different way", x.method, (n) => [B(n, b), `: ${METHODS[methodAt(n, a)].label.toLowerCase()} → ${METHODS[methodAt(n, b)].label.toLowerCase()}`]),
      box("Moved under someone else", x.moved, (n) => [B(n, b), `: ${par(n, a)} → ${par(n, b)}`]),
      box("Renamed", x.renamed, (n) => [enAt(n, a), " → ", B(n, b)])));
    main.append(head("Compare two dates"), h("div", { class: "filters" }, picker("From", "d"), picker("To", "d2")), h("p", { class: "lead" }, a === b ? "Pick two different dates." : `Changes from ${fmt(a)} to ${fmt(b)}.`), out);
  }

  // =====================================================================  GLOSSARY, QUIZ, SOURCES
  function viewGlossary() {
    const dl = h("dl", { class: "glossary" });
    const fill = (q) => dl.replaceChildren(...window.NG_GLOSSARY.filter((g) => g.join(" ").toLowerCase().includes(q)).flatMap(([t, x]) => [h("dt", null, t), h("dd", null, x)]));
    main.append(head("Glossary"), h("div", { class: "filters" }, h("input", { type: "search", placeholder: "Filter terms", "aria-label": "Filter terms", oninput: (e) => fill(e.target.value.trim().toLowerCase()) })), dl); fill("");
  }
  function viewQuiz() {
    let right = 0, done = 0; const Q = window.NG_QUIZ, score = h("p", { class: "score", "aria-live": "polite" }, `0 of ${Q.length} answered`);
    main.append(head("Check your understanding", "Scores are not saved."), score, h("ol", { class: "quiz" }, Q.map((q) => {
      const fb = h("p", { class: "fb", "aria-live": "polite" });
      const opts = q.o.map((t, i) => btn(t, () => { opts.forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add("right"); }); if (i !== q.a) opts[i].classList.add("wrong"); else right++; done++; fb.append(h("b", null, i === q.a ? "Correct. " : "Not quite. "), q.w, " ", btn("See it on the diagram", () => reveal(q.n), "linkbtn")); score.textContent = `${right} correct, ${done} of ${Q.length} answered`; }, "opt"));
      return h("li", null, h("p", { class: "qq" }, q.q), h("div", { class: "opts" }, opts), fb);
    })), btn("Start over", () => render(), "btn"));
  }
  function viewAbout() {
    main.append(head("Sources and method"), h("div", { class: "prose" },
      h("h2", null, "How to read the diagram"),
      h("p", null, "Boxes are offices and bodies as they stood on the date you pick. Solid lines show formal rank. That is only half the story: Nazi organization charts looked neat, but power depended on access to Hitler. Read “Power in practice” in each box, and turn on the Rivalry and Same person lines under Customize."),
      h("h2", null, "How dates and facts were checked"),
      h("p", null, "Terms of office and dates were compared with English Wikipedia articles on each office and person. Law citations are to the Reich Law Gazette (RGBl.). The books listed are standard scholarship for each topic; they are given as further reading, and individual sentences have not been matched to page numbers. Check a primary or scholarly source before citing a detail in academic work."),
      h("ul", null, li(["Dates usually mark a law or appointment, not when it took full effect. Where only the month is reliable, only the month is given.", "Sources differ by a few days on some appointments. For example, Himmler was dismissed on April 28 or 29, 1945.", "Victim numbers are historians' estimates and are rounded.", "This is a selection. Hundreds of other agencies existed, and lists of Gauleiter and governors show only a few notable names.", "English translations of titles vary between books; German names are given so that you can match them."])),
      h("h2", null, "Museums and document collections"), h("ul", null, window.NG_LINKS.map(([t, u, x]) => h("li", null, h("a", { href: u, target: "_blank", rel: "noopener noreferrer" }, t), h("span", { class: "muted" }, `. ${x}`)))),
      h("h2", null, "Bibliography"), h("ul", { class: "biblio" }, li(Object.values(BOOKS).slice().sort((a, b) => { const k = (t) => t.split(/[,(]/)[0].trim().split(" ").pop(); return k(a).localeCompare(k(b)); }))),
      h("h2", null, "Privacy"), h("p", null, "This page asks for nothing, saves nothing and contacts no other site. Your settings are kept only in the page address.")));
  }

  // ---------------------------------------------------------------- start
  readHash(); updateDateBar(null); render(); if (state.sel) openPanel(state.sel);
})();
