/* The Cold War: Four Timelines, 1945–1991
   Four stacked timelines (Space Race, Soviet Union, United States, World
   Events) that can move together or separately, with per-timeline and
   global category filters, a topic filter, leader/era bands, a list view
   and a study guide. All data is in data-*.js and glossary.js. Built with
   createElement and textContent only; nothing is saved or sent anywhere. */
(function () {
  "use strict";

  // ------------------------------------------------------------------
  // Settings
  // ------------------------------------------------------------------
  const DAY = 86400000;
  const LANES = [
    { id: "sp", name: "The Space Race", short: "Space Race", icon: "🚀",
      sub: "Rockets, satellites, astronauts and cosmonauts", bandName: "Eras of the space race", sides: true },
    { id: "su", name: "The Soviet Union at Home", short: "Soviet Union", icon: "☭",
      sub: "Leaders, the bomb, repression and dissent, the economy, collapse", bandName: "Soviet leaders" },
    { id: "us", name: "The United States at Home", short: "United States", icon: "🗽",
      sub: "Presidents, laws and speeches, the Red Scare, protest, the bomb", bandName: "U.S. presidents" },
    { id: "gl", name: "World Events", short: "World", icon: "🌐",
      sub: "Alliances, wars and crises, summits and treaties around the world", bandName: "Phases of the Cold War" },
  ];
  const CATS = [
    { id: "pol", name: "Political", long: "Political & diplomatic",
      desc: "Leaders and elections, laws, speeches and doctrines, treaties, alliances, summits and revolutions." },
    { id: "mil", name: "Military", long: "Military",
      desc: "Wars, battles, invasions and coups by force, the armed forces, nuclear weapons tests and military rockets and satellites." },
    { id: "oth", name: "Other", long: "Other: science, society & culture",
      desc: "Science and space exploration, spies and propaganda, the Red Scare and dissent, civil rights, the economy, culture and sport, disasters." },
  ];
  const THEMES = [
    ["nuke", "☢️ Nuclear weapons & arms control"], ["spy", "🕵️ Spies & intelligence"], ["diplo", "🤝 Summits, treaties & diplomacy"],
    ["ger", "🧱 Germany & Berlin"], ["eeur", "Eastern Europe & the Soviet bloc"], ["asia", "Asia: China, Korea, Vietnam & more"],
    ["mideast", "Middle East & Afghanistan"], ["latam", "Latin America & Cuba"], ["africa", "Africa"],
    ["decol", "Decolonization & non-alignment"], ["rights", "Repression, dissent & civil rights"],
    ["econ", "Economy & trade"], ["culture", "Culture, sport & propaganda"],
  ];
  const THEME_NAME = Object.fromEntries(THEMES);
  const SIDES = { us: "United States", su: "Soviet Union", both: "U.S. & USSR together", intl: "International" };
  const APPS = { "cold-war-map": "The Cold War World (map)", "korean-war-map": "The Korean War (map)",
    "vietnam-war-map": "The Vietnam War (map)", "nuclear-deterrence": "Balance of Terror (simulation)" };
  // Dashed lines that cross every timeline.
  const CONTEXT = [
    ["1945-08-06", "Hiroshima"], ["1949-08-29", "Soviet A-bomb"], ["1957-10-04", "Sputnik"],
    ["1962-10-16", "Cuban Missile Crisis"], ["1989-11-09", "Berlin Wall falls"], ["1991-12-26", "USSR dissolved"],
  ];
  // The band at the top of each timeline: [start, end, label, note].
  const BANDS = {
    us: [
      ["1944-10-01", "1945-04-12", "Roosevelt", "Franklin D. Roosevelt (Democrat), president 1933 – April 12, 1945"],
      ["1945-04-12", "1953-01-20", "Truman", "Harry S. Truman (Democrat), April 12, 1945 – January 20, 1953"],
      ["1953-01-20", "1961-01-20", "Eisenhower", "Dwight D. Eisenhower (Republican), 1953–1961"],
      ["1961-01-20", "1963-11-22", "Kennedy", "John F. Kennedy (Democrat), January 20, 1961 – November 22, 1963"],
      ["1963-11-22", "1969-01-20", "Johnson", "Lyndon B. Johnson (Democrat), November 22, 1963 – January 20, 1969"],
      ["1969-01-20", "1974-08-09", "Nixon", "Richard Nixon (Republican), January 20, 1969 – August 9, 1974"],
      ["1974-08-09", "1977-01-20", "Ford", "Gerald Ford (Republican), August 9, 1974 – January 20, 1977"],
      ["1977-01-20", "1981-01-20", "Carter", "Jimmy Carter (Democrat), 1977–1981"],
      ["1981-01-20", "1989-01-20", "Reagan", "Ronald Reagan (Republican), 1981–1989"],
      ["1989-01-20", "1992-04-01", "G. H. W. Bush", "George H. W. Bush (Republican), 1989–1993"],
    ],
    su: [
      ["1944-10-01", "1953-03-05", "Stalin", "Joseph Stalin, leader of the USSR from the late 1920s until his death on March 5, 1953"],
      ["1953-03-05", "1955-02-08", "Collective leadership", "Malenkov (premier), Khrushchev (party First Secretary from September 1953), Beria (until June 1953) and Molotov shared power"],
      ["1955-02-08", "1964-10-14", "Khrushchev", "Nikita Khrushchev: party leader from 1953, the main Soviet leader from 1955 and also premier from 1958, until removed on October 14, 1964"],
      ["1964-10-14", "1982-11-10", "Brezhnev", "Leonid Brezhnev: party leader October 14, 1964 – November 10, 1982 (Alexei Kosygin was premier 1964–1980)"],
      ["1982-11-12", "1984-02-09", "Andropov", "Yuri Andropov: November 12, 1982 – February 9, 1984"],
      ["1984-02-13", "1985-03-10", "Chernenko", "Konstantin Chernenko: February 13, 1984 – March 10, 1985"],
      ["1985-03-11", "1991-12-25", "Gorbachev", "Mikhail Gorbachev: March 11, 1985 – December 25, 1991"],
      ["1991-12-25", "1992-04-01", "Russia: Yeltsin", "The USSR is gone; Boris Yeltsin is president of Russia"],
    ],
    sp: [
      ["1945-05-02", "1957-10-04", "Missiles & early rockets", "Captured German V-2s, the first animals in space, and the race to build ICBMs"],
      ["1957-10-04", "1965-12-15", "The race for firsts", "From Sputnik to the first space rendezvous: first satellite, first person, first woman, first spacewalk. The Soviets led most of the way."],
      ["1965-12-15", "1969-07-20", "The race to the Moon", "Gemini, Apollo, Soyuz and the N1: the U.S. pulls ahead and lands on the Moon"],
      ["1969-07-20", "1981-04-12", "Stations & détente", "After the Moon: Salyut and Skylab space stations, Apollo-Soyuz, probes to the planets"],
      ["1981-04-12", "1992-04-01", "Shuttles, Mir & \"Star Wars\"", "The Space Shuttle, SDI, the Mir station, Buran, and the end of the Soviet program"],
    ],
    gl: [
      ["1944-10-01", "1947-03-12", "Origins (1945–47)", "From the wartime alliance to the Iron Curtain"],
      ["1947-03-12", "1953-03-05", "Early Cold War (1947–53)", "Containment, the Berlin Blockade, NATO, China's revolution and the Korean War"],
      ["1953-03-05", "1962-10-28", "Crises & brinkmanship (1953–62)", "After Stalin: Hungary, Suez, Sputnik, Berlin and Cuba"],
      ["1962-10-28", "1979-12-24", "Toward détente (1962–79)", "Arms control and the hotline, the Vietnam War, Nixon in Moscow and Beijing, Helsinki"],
      ["1979-12-24", "1985-03-11", "Renewed tensions (1979–85)", "Afghanistan, Solidarity, \"Star Wars\" and the war scare of 1983"],
      ["1985-03-11", "1991-12-26", "The Cold War ends (1985–91)", "Gorbachev, arms reductions, 1989 in Eastern Europe, German unity and the Soviet collapse"],
      ["1991-12-26", "1992-04-01", "After", "The post–Cold War world"],
    ],
  };
  const AXIS_START = dayNum("1944-10-01"), AXIS_END = dayNum("1992-04-01");
  const FIRST_YEAR = 1945, LAST_YEAR = 1991;
  const ZOOMS = [0.06, 0.12, 0.25, 0.5, 1, 2, 4, 8];      // pixels per day
  const ROWS = 4, ROWH = 22, BANDH = 18, TOP = BANDH + 18, AXISH = 22, PADL = 24, MAXW = 210;
  const START_DATE = dayNum("1945-02-04");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  let zi = 3;
  const ppd = () => ZOOMS[zi];
  const xOf = (day) => PADL + (day - AXIS_START) * ppd();

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  function dayNum(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY) : NaN;
  }
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const parts = (day) => { const d = new Date(day * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), w: d.getUTCDay() }; };
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const SHORT = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
  function fmtDate(day, short) {
    const p = parts(day);
    return `${(short ? SHORT : MONTHS)[p.m]} ${p.d}, ${p.y}`;
  }
  function fmtRange(e, short) {
    if (e.f === e.s) return fmtDate(e.s, short);
    const a = parts(e.s), b = parts(e.f);
    const mon = (m) => (short ? SHORT : MONTHS)[m];
    if (a.y === b.y && a.m === b.m) return `${mon(a.m)} ${a.d}–${b.d}, ${a.y}`;
    if (a.y === b.y) return `${mon(a.m)} ${a.d} – ${mon(b.m)} ${b.d}, ${a.y}`;
    return `${fmtDate(e.s, short)} – ${fmtDate(e.f, short)}`;
  }
  function fmtLong(e) {
    if (e.f === e.s) return `${WEEKDAYS[parts(e.s).w]}, ${fmtDate(e.s)}`;
    const n = e.f - e.s + 1;
    const len = n >= 730 ? `about ${Math.round(n / 365.25)} years` : n >= 60 ? `about ${Math.round(n / 30.44)} months` : `${n} days`;
    return `${fmtRange(e)} (${len})`;
  }
  function plural(n, word) { return `${n} ${word}${n === 1 ? "" : "s"}`; }
  function catOf(id) { return CATS.find((c) => c.id === id); }
  function laneDef(id) { return LANES.find((t) => t.id === id); }
  function marker(cat) { const m = el("span", "mk " + cat); m.setAttribute("aria-hidden", "true"); return m; }

  // ------------------------------------------------------------------
  // Data
  // ------------------------------------------------------------------
  const LIDS = new Set(LANES.map((t) => t.id));
  const ALL = (window.CWT_EVENTS || []).filter((e) => {
    const ok = e && LIDS.has(e.lane) && catOf(e.cat) && e.name && e.desc && !isNaN(dayNum(e.start)) && (!e.end || !isNaN(dayNum(e.end)));
    if (!ok && window.console) console.warn("Skipping an event with missing fields", e && e.id);
    return ok;
  }).map((e) => Object.assign({}, e, {
    s: dayNum(e.start), f: Math.max(dayNum(e.start), e.end ? dayNum(e.end) : dayNum(e.start)),
    tgs: (e.tg || "").split(/\s+/).filter((t) => THEME_NAME[t]),
  }));
  ALL.sort((a, b) => a.s - b.s || (b.major ? 1 : 0) - (a.major ? 1 : 0) || a.name.localeCompare(b.name));
  ALL.forEach((e, i) => {
    e.ord = i;
    e.search = [e.name, e.desc, e.who, e.result, e.why, e.q, e.tgs.map((t) => THEME_NAME[t]).join(" ")].join(" ").toLowerCase();
  });

  // ------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------
  const lanes = LANES.map((t) => ({
    t, events: ALL.filter((e) => e.lane === t.id),
    cats: { pol: true, mil: true, oth: true }, majorOnly: false, sides: { us: true, su: true },
    linked: true, collapsed: false, date: START_DATE, sel: null, visible: [], els: new Map(), dom: {},
  }));
  const laneOf = (e) => lanes.find((l) => l.t.id === e.lane);
  let lastMoved = lanes[0];   // the lane the user moved most recently
  let lastGlobal = null;      // the event most recently chosen on a linked lane
  let theme = "";             // topic filter for every timeline ("" = all topics)
  const linkedLanes = () => lanes.filter((l) => l.linked);
  function sideOk(l, e) {
    if (!l.t.sides) return true;
    if (e.side === "us") return l.sides.us;
    if (e.side === "su") return l.sides.su;
    return l.sides.us || l.sides.su;
  }
  const isVisible = (l, e) => l.cats[e.cat] && (!l.majorOnly || e.major) && (!theme || e.tgs.includes(theme)) && sideOk(l, e);

  // ------------------------------------------------------------------
  // Text measuring (for laying out labels)
  // ------------------------------------------------------------------
  const measureCtx = document.createElement("canvas").getContext("2d");
  const widthCache = new Map();
  function labelWidth(e) {
    const key = (e.major ? "b" : "n") + e.name;
    if (!widthCache.has(key)) {
      const ff = getComputedStyle(document.body).fontFamily;
      measureCtx.font = `${e.major ? 700 : 400} 12px ${ff}`;
      widthCache.set(key, Math.ceil(measureCtx.measureText((e.major ? "★ " : "") + e.name).width) + 30);
    }
    return Math.min(MAXW, widthCache.get(key));
  }

  // ------------------------------------------------------------------
  // Build the lanes
  // ------------------------------------------------------------------
  const lanesRoot = document.getElementById("lanes");

  const SHORTLABEL = { pol: "Pol.", mil: "Mil.", oth: "Other", star: "Key" };
  function chip(cat, label, onClick, shortLabel) {
    const b = el("button", "chip");
    b.type = "button";
    if (cat === "star") { b.classList.add("star"); const s = el("span", "mk star", "★"); s.setAttribute("aria-hidden", "true"); b.append(s); }
    else if (cat) { b.style.setProperty("--c", `var(--${cat})`); b.append(marker(cat)); }
    b.append(el("span", "long", label));
    const sh = el("span", "short", shortLabel || SHORTLABEL[cat] || label);
    sh.setAttribute("aria-hidden", "true");
    b.append(sh);
    b.addEventListener("click", onClick);
    return b;
  }

  function buildLane(l) {
    const t = l.t;
    const sec = el("section", "lane");
    sec.id = "lane-" + t.id;
    sec.setAttribute("aria-labelledby", `lh-${t.id}`);

    const head = el("div", "lanehead");
    const h2 = el("h2");
    h2.id = `lh-${t.id}`;
    const ic = el("span", "licon", t.icon); ic.setAttribute("aria-hidden", "true");
    const cnt = el("span", "cnt");
    h2.append(ic, document.createTextNode(t.name + " "), cnt);
    h2.title = t.sub;

    const nav = el("div", "lanenav");
    const prev = el("button", "tbtn icon", "◀"); prev.setAttribute("aria-label", `Previous event, ${t.name}`);
    const next = el("button", "tbtn icon", "▶"); next.setAttribute("aria-label", `Next event, ${t.name}`);
    prev.addEventListener("click", () => step(l, -1));
    next.addEventListener("click", () => step(l, 1));
    const up = el("button", "tbtn icon mv", "↑"); up.setAttribute("aria-label", `Move the ${t.name} timeline up`);
    const down = el("button", "tbtn icon mv", "↓"); down.setAttribute("aria-label", `Move the ${t.name} timeline down`);
    up.title = "Move this timeline up"; down.title = "Move this timeline down";
    up.addEventListener("click", () => moveOrder(l, -1));
    down.addEventListener("click", () => moveOrder(l, 1));
    const fold = el("button", "tbtn icon", "–");
    fold.addEventListener("click", () => {
      l.collapsed = !l.collapsed;
      sec.classList.toggle("collapsed", l.collapsed);
      updateLaneControls(l);
      if (!l.collapsed) scrollLaneTo(l, l.date);
    });
    nav.append(prev, next, up, down, fold);

    const cur = el("button", "current");
    cur.type = "button";
    const cdate = el("span", "cdate"), cname = el("span", "cname"), cmore = el("span", "cmore", "Details ›");
    cur.append(cdate, cname, cmore);
    cur.addEventListener("click", () => { if (l.sel) openDetail(l.sel); });

    const tools = el("div", "lanetools");
    const link = el("button", "tbtn linkbtn", "🔗 Linked");
    link.addEventListener("click", () => setLinked(l, !l.linked));
    const chips = el("span", "chips");
    chips.setAttribute("role", "group");
    chips.setAttribute("aria-label", `Categories shown on the ${t.name} timeline`);
    const catBtns = {};
    for (const c of CATS) {
      catBtns[c.id] = chip(c.id, c.name, () => { l.cats[c.id] = !l.cats[c.id]; refilter([l]); });
      chips.append(catBtns[c.id]);
    }
    const star = chip("star", "Key events only", () => { l.majorOnly = !l.majorOnly; refilter([l]); });
    chips.append(star);
    tools.append(link, chips);
    const sideBtns = {};
    if (t.sides) {
      const sc = el("span", "chips sides");
      sc.setAttribute("role", "group");
      sc.setAttribute("aria-label", "Countries shown on the Space Race timeline");
      for (const [k, label, sh] of [["us", "United States", "U.S."], ["su", "Soviet Union", "USSR"]]) {
        sideBtns[k] = chip(null, label, () => {
          l.sides[k] = !l.sides[k];
          if (!l.sides.us && !l.sides.su) l.sides[k === "us" ? "su" : "us"] = true;
          refilter([l]);
        }, sh);
        sideBtns[k].classList.add("side", k);
        sc.append(sideBtns[k]);
      }
      tools.append(sc);
    }

    head.append(h2, nav, cur, tools);

    const vp = el("div", "viewport");
    vp.tabIndex = 0;
    vp.setAttribute("role", "group");
    vp.setAttribute("aria-label", `${t.name} timeline. Use the left and right arrow keys to move between events, and Enter to read one.`);
    const canvas = el("div", "canvas");
    canvas.style.setProperty("--h", `${TOP + ROWS * ROWH + 22 + AXISH}px`);
    vp.append(canvas);

    sec.append(head, vp);
    lanesRoot.append(sec);
    l.dom = { sec, cnt, prev, next, up, down, cur, cdate, cname, cmore, link, catBtns, star, sideBtns, fold, vp, canvas };
    wireViewport(l);
  }

  // Background: band (leaders or eras), year and month lines, axis labels, context markers.
  function drawBackground(l) {
    const c = l.dom.canvas;
    const frag = document.createDocumentFragment();
    const axis = el("div", "axis");
    const p = ppd();
    const yearStep = p < 0.1 ? 5 : p < 0.2 ? 2 : 1;
    for (let y = 1945; y <= 1992; y++) {
      for (let m = 0; m < 12; m++) {
        const d = Math.round(Date.UTC(y, m, 1) / DAY);
        if (d < AXIS_START || d > AXIS_END) continue;
        const x = xOf(d);
        if (m === 0) {
          const g = el("div", "grid year" + (y % 5 === 0 ? " five" : "")); g.style.left = x + "px"; frag.append(g);
          if (y % yearStep === 0) { const s = el("span", "y", String(y)); s.style.left = x + "px"; axis.append(s); }
        } else if (p >= 0.5 && (p >= 1 || m % 3 === 0)) {
          const g = el("div", "grid"); g.style.left = x + "px"; frag.append(g);
          if (p >= 2 || (p >= 1 && m % 3 === 0)) {
            const s = el("span", null, p >= 4 ? MONTHS[m] : MONTHS[m].slice(0, 3)); s.style.left = x + "px"; axis.append(s);
          }
        }
      }
    }
    // Leaders / eras band.
    const band = el("div", "band");
    band.setAttribute("aria-label", l.t.bandName);
    (BANDS[l.t.id] || []).forEach(([a, b, label, note], i) => {
      const s = Math.max(AXIS_START, dayNum(a)), f = Math.min(AXIS_END, dayNum(b));
      const seg = el("button", "seg b" + (i % 2));
      seg.type = "button";
      seg.tabIndex = -1;
      seg.style.left = xOf(s) + "px";
      seg.style.width = Math.max(2, xOf(f) - xOf(s) - 1) + "px";
      seg.append(el("span", null, label));
      seg.title = `${l.t.bandName}: ${note}. Click to go to the start.`;
      seg.setAttribute("aria-label", `${label}. ${note}`);
      seg.addEventListener("click", () => { if (l.linked) lastGlobal = null; moveLane(l, Math.max(s, dayNum("1945-01-01"))); });
      band.append(seg);
    });
    frag.append(band);
    for (const [iso, label] of CONTEXT) {
      const k = el("div", "ctx"); k.style.left = xOf(dayNum(iso)) + "px";
      k.append(el("span", null, label));
      frag.append(k);
    }
    frag.append(axis);
    const cursor = el("div", "cursor");
    frag.append(cursor);
    l.dom.cursor = cursor;
    c.append(frag);
  }

  // Lay out the visible events of one lane in ROWS rows without overlapping labels.
  function layoutLane(l) {
    const c = l.dom.canvas;
    c.textContent = "";
    c.style.width = (xOf(AXIS_END) + 60) + "px";
    l.els.clear();
    drawBackground(l);
    l.visible = l.events.filter((e) => isVisible(l, e));

    // Labels go in ROWS rows and never overlap. An event whose label doesn't fit
    // becomes a dot in a free gap, or else a small dot in the strip under the rows.
    const rows = Array.from({ length: ROWS }, () => []);
    const fits = (r, a, b) => rows[r].every(([c0, d0]) => b <= c0 || a >= d0);
    const stripEnd = [-Infinity, -Infinity];
    const place = new Map();
    const order = l.visible.filter((e) => e.major).concat(l.visible.filter((e) => !e.major));
    for (const e of order) {
      const x = xOf(e.s);
      const w = labelWidth(e);
      let r = -1;
      for (let i = 0; i < ROWS && r < 0; i++) if (fits(i, x - 10, x - 10 + w + 3)) r = i;
      if (r >= 0) { rows[r].push([x - 10, x - 10 + w + 3]); place.set(e, { r, kind: "full", x, w }); continue; }
      for (let i = 0; i < ROWS && r < 0; i++) if (fits(i, x - 8, x + 9)) r = i;
      if (r >= 0) { rows[r].push([x - 8, x + 9]); place.set(e, { r, kind: "dot", x, w }); continue; }
      place.set(e, { kind: "strip", x, w });
    }
    for (const e of l.visible) {
      const pl = place.get(e);
      if (pl.kind !== "strip") continue;
      const k = stripEnd[0] <= stripEnd[1] ? 0 : 1;
      pl.r = k;
      stripEnd[k] = pl.x + 6;
    }

    const frag = document.createDocumentFragment();
    for (const e of l.visible) {
      const pl = place.get(e);
      const strip = pl.kind === "strip";
      const top = strip ? TOP + ROWS * ROWH + 2 + pl.r * 9 : TOP + pl.r * ROWH;
      if (e.f > e.s && !strip) {
        const bar = el("div", "bar " + e.cat);
        bar.style.left = pl.x + "px";
        bar.style.width = Math.max(2, xOf(Math.min(e.f, AXIS_END)) - pl.x) + "px";
        bar.style.top = (top + ROWH - 3) + "px";
        frag.append(bar);
      }
      const b = el("button", `ev ${e.cat}${e.major ? " major" : ""}${pl.kind === "full" ? "" : " dot"}${strip ? " mini" : ""}`);
      b.type = "button";
      b.tabIndex = -1;
      b.style.left = (pl.kind === "full" ? pl.x - 10 : pl.x - 7) + "px";
      b.style.top = (top + 1) + "px";
      if (pl.kind === "full") b.style.width = pl.w + "px";
      b.append(marker(e.cat), el("span", "lbl", e.name));
      const label = `${fmtRange(e)}: ${e.name} (${catOf(e.cat).name}${e.major ? ", key event" : ""})`;
      b.title = label;
      b.setAttribute("aria-label", label);
      b.addEventListener("click", () => {
        if (l.sel === e) openDetail(e);
        else choose(l, e);
      });
      l.els.set(e, b);
      frag.append(b);
    }
    if (!l.visible.length) {
      frag.append(el("div", "emptymsg", "No events match this timeline's filters. Turn a category back on above" + (theme ? ", or choose \"All topics.\"" : ".")));
    }
    c.append(frag);
  }

  // ------------------------------------------------------------------
  // Moving the timelines
  // ------------------------------------------------------------------
  function latestOnOrBefore(l, day) {
    let best = null;
    for (const e of l.visible) { if (e.s > day) break; if (!best || e.s > best.s) best = e; }
    return best;
  }

  // Put a lane's date line on `day`; select `sel` (or the latest event on or before day).
  function setLane(l, day, sel) {
    l.date = day;
    l.sel = sel !== undefined ? sel : latestOnOrBefore(l, day);
    updateLaneState(l);
    scrollLaneTo(l, day);
  }

  // A user action moved lane `l` to `day`; linked lanes follow.
  function moveLane(l, day, sel) {
    lastMoved = l;
    setLane(l, day, sel);
    if (l.linked) for (const o of lanes) if (o !== l && o.linked) setLane(o, day);
    updateGlobal();
  }

  function choose(l, e, focus) {
    if (l.linked) lastGlobal = e;
    moveLane(l, e.s, e);
    if (focus) focusSelected(l);
  }

  function step(l, dir) {
    const v = l.visible;
    if (!v.length) return;
    const i = l.sel ? v.indexOf(l.sel) : -1;
    let target;
    if (i >= 0) target = v[i + dir];
    else target = dir > 0 ? v.find((e) => e.s > l.date) : [...v].reverse().find((e) => e.s < l.date);
    if (target) choose(l, target, document.activeElement && l.dom.vp.contains(document.activeElement));
  }

  function globalStep(dir) {
    const ls = linkedLanes();
    if (ls.length < 2) return;
    const pool = ls.flatMap((l) => l.visible).sort((a, b) => a.ord - b.ord);
    if (!pool.length) return;
    const cur = lastGlobal && pool.includes(lastGlobal) ? lastGlobal : null;
    const date = ls[0].date;
    let target;
    if (dir > 0) target = cur ? pool.find((e) => e.ord > cur.ord) : pool.find((e) => e.s > date);
    else target = cur ? [...pool].reverse().find((e) => e.ord < cur.ord) : [...pool].reverse().find((e) => e.s < date);
    if (target) choose(laneOf(target), target);
  }

  function scrollLaneTo(l, day) {
    const vp = l.dom.vp;
    if (!vp.clientWidth) return;
    syncing = true;
    vp.scrollLeft = Math.max(0, xOf(day) - vp.clientWidth * 0.4);
    requestAnimationFrame(() => { syncing = false; });
  }

  function focusSelected(l) {
    for (const b of l.els.values()) b.tabIndex = -1;
    const b = l.sel && l.els.get(l.sel);
    if (b) { b.tabIndex = 0; b.focus({ preventScroll: true }); }
    else l.dom.vp.focus({ preventScroll: true });
  }

  // Change the order of the timelines on the page.
  function moveOrder(l, dir) {
    const i = lanes.indexOf(l), j = i + dir;
    if (j < 0 || j >= lanes.length) return;
    lanes[i] = lanes[j]; lanes[j] = l;
    for (const o of lanes) lanesRoot.append(o.dom.sec);
    lanes.forEach(updateLaneControls);
    for (const o of lanes) scrollLaneTo(o, o.date);
    (dir < 0 ? l.dom.up : l.dom.down).focus({ preventScroll: true });
    if (!(dir < 0 ? l.dom.up : l.dom.down).disabled) l.dom.sec.scrollIntoView({ block: "nearest" });
    renderLegendOrder();
  }

  // Classes, date line, header text and buttons for one lane.
  function updateLaneState(l) {
    const d = l.dom;
    d.cursor.style.left = xOf(l.date) + "px";
    for (const [e, b] of l.els) {
      b.classList.toggle("sel", e === l.sel);
      b.classList.toggle("ongoing", e !== l.sel && e.f > e.s && e.s <= l.date && e.f >= l.date);
      b.tabIndex = e === l.sel ? 0 : -1;
    }
    if (l.sel) {
      d.cur.classList.remove("empty");
      d.cdate.textContent = fmtRange(l.sel, true);
      d.cname.textContent = (l.sel.major ? "★ " : "") + l.sel.name;
      d.cmore.hidden = false;
      d.cur.disabled = false;
      d.cur.setAttribute("aria-label", `Selected on the ${l.t.name} timeline: ${fmtRange(l.sel)}, ${l.sel.name}. Open details.`);
      d.cur.title = l.sel.s === l.date ? "" : `The most recent ${l.t.short} event before ${fmtDate(l.date)}`;
    } else {
      d.cur.classList.add("empty");
      d.cdate.textContent = fmtDate(l.date, true);
      d.cname.textContent = l.visible.length ? "No events yet on this timeline" : "No events match the filters";
      d.cmore.hidden = true;
      d.cur.disabled = true;
      d.cur.removeAttribute("aria-label");
      d.cur.title = "";
    }
    const v = l.visible;
    const i = l.sel ? v.indexOf(l.sel) : -1;
    d.prev.disabled = !v.length || (i >= 0 ? i === 0 : !v.some((e) => e.s < l.date));
    d.next.disabled = !v.length || (i >= 0 ? i === v.length - 1 : !v.some((e) => e.s > l.date));
  }

  function updateLaneControls(l) {
    const d = l.dom;
    d.cnt.textContent = l.visible.length === l.events.length ? `(${plural(l.events.length, "event")})` : `(${l.visible.length} of ${l.events.length})`;
    d.link.setAttribute("aria-pressed", String(l.linked));
    d.link.textContent = l.linked ? "🔗 Linked" : "⛓️‍💥 Not linked";
    d.link.title = l.linked ? "This timeline moves with the other linked timelines. Click to move it on its own." : "This timeline moves on its own. Click to link it.";
    for (const c of CATS) {
      d.catBtns[c.id].setAttribute("aria-pressed", String(l.cats[c.id]));
      d.catBtns[c.id].title = (l.cats[c.id] ? "Hide " : "Show ") + c.long.toLowerCase() + " events on this timeline";
    }
    for (const k of Object.keys(d.sideBtns)) {
      d.sideBtns[k].setAttribute("aria-pressed", String(l.sides[k]));
      d.sideBtns[k].title = (l.sides[k] ? "Hide " : "Show ") + (k === "us" ? "American" : "Soviet") + " space events";
    }
    d.star.setAttribute("aria-pressed", String(l.majorOnly));
    d.star.title = l.majorOnly ? "Show all events" : "Show only key events and turning points";
    d.fold.textContent = l.collapsed ? "+" : "–";
    d.fold.setAttribute("aria-label", (l.collapsed ? "Expand the " : "Collapse the ") + l.t.name + " timeline");
    d.fold.setAttribute("aria-expanded", String(!l.collapsed));
    const i = lanes.indexOf(l);
    d.up.disabled = i === 0;
    d.down.disabled = i === lanes.length - 1;
  }

  // Filters changed on some lanes: lay them out again and keep the date.
  function refilter(ls) {
    for (const l of ls) {
      const keep = l.sel && isVisible(l, l.sel) ? l.sel : undefined;
      layoutLane(l);
      updateLaneControls(l);
      setLane(l, l.date, keep);
    }
    updateGlobal();
    if (!document.getElementById("listview").hidden) renderList();
  }

  function setLinked(l, on) {
    l.linked = on;
    if (on) {
      const ref = lastMoved && lastMoved !== l && lastMoved.linked ? lastMoved : lanes.find((o) => o !== l && o.linked);
      if (ref) setLane(l, ref.date);
    }
    updateLaneControls(l);
    updateGlobal();
  }

  // Header: the master switch, the global stepper and the "All timelines" chips.
  const linkAll = document.getElementById("link-all");
  const gstep = document.getElementById("gstep");
  const gdate = document.getElementById("g-date");
  const allChips = document.getElementById("all-chips");
  const jumpMonth = document.getElementById("jump-month"), jumpYear = document.getElementById("jump-year");
  const themeSel = document.getElementById("topic");
  const allCatBtns = {};

  function updateGlobal() {
    const n = linkedLanes().length;
    linkAll.setAttribute("aria-checked", n === lanes.length ? "true" : n === 0 ? "false" : "mixed");
    linkAll.title = n === lanes.length ? "All four timelines move together. Click to move each one on its own."
      : n === 0 ? "Each timeline moves on its own. Click to link all four." : `${n} timelines are linked. Click to link all four.`;
    gstep.hidden = n < 2;
    if (n >= 2) {
      const ls = linkedLanes();
      gdate.textContent = fmtDate(ls[0].date);
      const pool = ls.flatMap((l) => l.visible);
      const cur = lastGlobal && pool.includes(lastGlobal) ? lastGlobal : null;
      document.getElementById("g-prev").disabled = !pool.some((e) => cur ? e.ord < cur.ord : e.s < ls[0].date);
      document.getElementById("g-next").disabled = !pool.some((e) => cur ? e.ord > cur.ord : e.s > ls[0].date);
    }
    for (const c of CATS) {
      const on = lanes.filter((l) => l.cats[c.id]).length;
      allCatBtns[c.id].setAttribute("aria-pressed", on === lanes.length ? "true" : on === 0 ? "false" : "mixed");
    }
    const st = lanes.filter((l) => l.majorOnly).length;
    allCatBtns.star.setAttribute("aria-pressed", st === lanes.length ? "true" : st === 0 ? "false" : "mixed");
    const p = parts(lastMoved.date);
    jumpMonth.value = String(p.m);
    jumpYear.value = String(Math.min(LAST_YEAR, Math.max(FIRST_YEAR, p.y)));
    document.body.classList.toggle("themed", !!theme);
  }

  // ------------------------------------------------------------------
  // Viewport interaction: drag to pan, click to set the date, keys, sync scroll
  // ------------------------------------------------------------------
  let syncing = false;
  function wireViewport(l) {
    const vp = l.dom.vp;
    vp.addEventListener("scroll", () => {
      if (syncing || !l.linked) return;
      syncing = true;
      for (const o of lanes) if (o !== l && o.linked && !o.collapsed) o.dom.vp.scrollLeft = vp.scrollLeft;
      requestAnimationFrame(() => { syncing = false; });
    }, { passive: true });

    let drag = null;
    vp.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0 || ev.target.closest(".ev")) return;
      vp.classList.remove("dragged");
      drag = { x: ev.clientX, left: vp.scrollLeft, moved: false, id: ev.pointerId, mouse: ev.pointerType === "mouse" };
    });
    vp.addEventListener("pointermove", (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true;
        vp.classList.add("dragged");
        if (drag.mouse) { vp.classList.add("dragging"); vp.setPointerCapture(ev.pointerId); }
      }
      if (drag.moved && drag.mouse) vp.scrollLeft = drag.left - dx;
    });
    const end = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const wasClick = !drag.moved && ev.type === "pointerup";
      vp.classList.remove("dragging");
      drag = null;
      if (wasClick && !ev.target.closest(".ev, .seg")) {
        const rect = l.dom.canvas.getBoundingClientRect();
        const day = Math.round(AXIS_START + (ev.clientX - rect.left - PADL) / ppd());
        if (day >= AXIS_START && day <= AXIS_END) {
          if (l.linked) lastGlobal = null;
          moveLane(l, day);
        }
      }
    };
    vp.addEventListener("pointerup", end);
    vp.addEventListener("pointercancel", end);
    // A drag that ends on a band segment must not also count as a click on it.
    vp.addEventListener("click", (ev) => { if (vp.classList.contains("dragged") && ev.target.closest(".seg")) ev.stopPropagation(); }, true);

    vp.addEventListener("keydown", (ev) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
      const v = l.visible;
      if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
        ev.preventDefault();
        if (l.sel || v.length) step(l, ev.key === "ArrowRight" ? 1 : -1);
        focusSelected(l);
      } else if (ev.key === "Home" && v.length) { ev.preventDefault(); choose(l, v[0], true); }
      else if (ev.key === "End" && v.length) { ev.preventDefault(); choose(l, v[v.length - 1], true); }
      else if ((ev.key === "Enter" || ev.key === " ") && ev.target === vp && l.sel) { ev.preventDefault(); openDetail(l.sel); }
    });
  }

  // ------------------------------------------------------------------
  // Header controls
  // ------------------------------------------------------------------
  function jumpAll(day) {
    lastGlobal = null;
    for (const l of lanes) setLane(l, day);
    lastMoved = lanes.find((l) => l.linked) || lanes[0];
    updateGlobal();
  }

  function buildHeader() {
    for (const c of CATS) {
      allCatBtns[c.id] = chip(c.id, c.name, () => {
        const on = !lanes.every((l) => l.cats[c.id]);
        for (const l of lanes) l.cats[c.id] = on;
        refilter(lanes);
      });
      allCatBtns[c.id].title = `Show or hide ${c.long.toLowerCase()} events on all four timelines`;
      allChips.append(allCatBtns[c.id]);
    }
    allCatBtns.star = chip("star", "Key events only", () => {
      const on = !lanes.every((l) => l.majorOnly);
      for (const l of lanes) l.majorOnly = on;
      refilter(lanes);
    });
    allCatBtns.star.title = "Show only key events and turning points on all four timelines";
    allChips.append(allCatBtns.star);

    const allOpt = el("option", null, "All topics");
    allOpt.value = "";
    themeSel.append(allOpt);
    for (const [id, name] of THEMES) {
      const n = ALL.filter((e) => e.tgs.includes(id)).length;
      const o = el("option", null, `${name} (${n})`);
      o.value = id;
      themeSel.append(o);
    }
    themeSel.addEventListener("change", () => setTheme(themeSel.value));

    linkAll.addEventListener("click", () => {
      const all = lanes.every((l) => l.linked);
      const ref = lastMoved;
      for (const l of lanes) l.linked = !all;
      if (!all) for (const l of lanes) if (l !== ref) setLane(l, ref.date);
      lanes.forEach(updateLaneControls);
      updateGlobal();
    });
    document.getElementById("g-prev").addEventListener("click", () => globalStep(-1));
    document.getElementById("g-next").addEventListener("click", () => globalStep(1));

    MONTHS.forEach((m, i) => { const o = el("option", null, m); o.value = String(i); jumpMonth.append(o); });
    for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) { const o = el("option", null, String(y)); o.value = String(y); jumpYear.append(o); }
    document.getElementById("jump-go").addEventListener("click", () => jumpAll(Math.round(Date.UTC(+jumpYear.value, +jumpMonth.value, 1) / DAY)));
    const era = document.getElementById("jump-era");
    const eo = el("option", null, "Jump to a phase…"); eo.value = ""; era.append(eo);
    for (const [a, b, label] of BANDS.gl) {
      if (dayNum(a) < dayNum("1945-01-01") || dayNum(b) > dayNum("1992-01-01")) continue;
      const o = el("option", null, label); o.value = a; era.append(o);
    }
    era.addEventListener("change", () => {
      if (!era.value) return;
      jumpAll(dayNum(era.value));
      era.value = "";
    });

    const zl = document.getElementById("zoom-label");
    const setZoom = (n) => {
      zi = Math.max(0, Math.min(ZOOMS.length - 1, n));
      for (const l of lanes) { layoutLane(l); setLane(l, l.date, l.sel && isVisible(l, l.sel) ? l.sel : undefined); }
      zl.textContent = `Zoom ${zi + 1}/${ZOOMS.length}`;
      document.getElementById("zoom-out").disabled = zi === 0;
      document.getElementById("zoom-in").disabled = zi === ZOOMS.length - 1;
    };
    document.getElementById("zoom-out").addEventListener("click", () => setZoom(zi - 1));
    document.getElementById("zoom-in").addEventListener("click", () => setZoom(zi + 1));
    zl.textContent = `Zoom ${zi + 1}/${ZOOMS.length}`;

    const themeBtn = document.getElementById("btn-theme");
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

    const help = document.getElementById("help");
    document.getElementById("btn-help").addEventListener("click", () => help.showModal());
    const legend = document.getElementById("help-legend");
    for (const c of CATS) {
      const row = el("div");
      row.append(marker(c.id));
      const tx = el("span"); tx.append(el("b", null, c.long + ": "), document.createTextNode(c.desc));
      row.append(tx);
      legend.append(row);
    }
    const sr = el("div");
    const st = el("span", "mk star", "★"); st.setAttribute("aria-hidden", "true");
    const stx = el("span"); stx.append(el("b", null, "Key event: "), document.createTextNode("a turning point or one of the most important events (bold, with a star)."));
    sr.append(st, stx);
    legend.append(sr);
    legend.append(el("p", "muted", "Each category also has its own shape (◆ political, ● military, ■ other), so you can tell them apart without color. Small dots are events whose names don't fit at this zoom: zoom in, or point at a dot to see its name. Dashed vertical lines mark six dates that matter to every timeline."));
    renderLegendOrder();

    buildStudy();
    document.getElementById("btn-study").addEventListener("click", () => document.getElementById("study").showModal());

    document.getElementById("view-tl").addEventListener("click", () => setView("tl"));
    document.getElementById("view-list").addEventListener("click", () => setView("list"));
    document.getElementById("list-print").addEventListener("click", () => window.print());

    for (const d of document.querySelectorAll("dialog")) {
      d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); });
    }
    for (const b of document.querySelectorAll("[data-close]")) {
      b.addEventListener("click", () => document.getElementById(b.dataset.close).close());
    }
  }

  // The list of timelines in the help dialog follows the current order on the page.
  function renderLegendOrder() {
    const ul = document.getElementById("help-lanes");
    ul.textContent = "";
    for (const l of lanes) {
      const li = el("li");
      li.append(el("b", null, `${l.t.icon} ${l.t.name}: `), document.createTextNode(`${l.t.sub}. The band at the top shows ${l.t.bandName.toLowerCase()}.`));
      ul.append(li);
    }
  }

  function setTheme(id) {
    theme = THEME_NAME[id] ? id : "";
    themeSel.value = theme;
    refilter(lanes);
  }

  // ------------------------------------------------------------------
  // Study guide: key terms and questions (glossary.js)
  // ------------------------------------------------------------------
  function buildStudy() {
    const g = window.CWT_GLOSSARY || { terms: [], questions: [] };
    const tbox = document.getElementById("study-terms");
    const dl = el("dl", "terms");
    for (const [term, def, find] of g.terms.slice().sort((a, b) => a[0].localeCompare(b[0]))) {
      const dt = el("dt", null, term);
      const dd = el("dd", null, def + " ");
      if (find) {
        const e = ALL.find((x) => x.id === find);
        if (e) {
          const b = el("button", "termlink", `See: ${e.name} (${parts(e.s).y})`);
          b.type = "button";
          b.addEventListener("click", () => { document.getElementById("study").close(); reveal(e); openDetail(e); });
          dd.append(b);
        }
      }
      dl.append(dt, dd);
    }
    tbox.append(dl);
    const qbox = document.getElementById("study-questions");
    const ol = el("ol", "questions");
    for (const [q, tip] of g.questions) {
      const li = el("li", null, q);
      if (tip) li.append(el("span", "tip", " Try: " + tip));
      ol.append(li);
    }
    qbox.append(ol);
  }

  // ------------------------------------------------------------------
  // Details dialog
  // ------------------------------------------------------------------
  const dlg = document.getElementById("detail");
  let shown = null;

  function openDetail(e) {
    shown = e;
    const t = laneDef(e.lane);
    const tags = document.getElementById("d-tags");
    tags.textContent = "";
    tags.append(el("span", "tag", `${t.icon} ${t.name}`));
    const ct = el("span", "tag"); ct.append(marker(e.cat), document.createTextNode(catOf(e.cat).long)); tags.append(ct);
    if (e.side && SIDES[e.side]) tags.append(el("span", "tag side " + e.side, SIDES[e.side]));
    if (e.major) tags.append(el("span", "tag major", "★ Key event"));
    for (const tg of e.tgs) {
      const b = el("button", "tag topic", THEME_NAME[tg]);
      b.type = "button";
      b.title = "Show only this topic on every timeline";
      b.addEventListener("click", () => { dlg.close(); setTheme(tg); });
      tags.append(b);
    }

    document.getElementById("d-title").textContent = e.name;
    document.getElementById("d-when").textContent = fmtLong(e);
    document.getElementById("d-desc").textContent = e.desc;
    const quote = document.getElementById("d-quote");
    quote.textContent = "";
    quote.hidden = !e.q;
    if (e.q) {
      quote.append(el("p", null, `“${e.q}”`));
      if (e.qby) quote.append(el("cite", null, "— " + e.qby));
    }
    const facts = document.getElementById("d-facts");
    facts.textContent = "";
    for (const [k, label] of [["result", "Result"], ["who", "Key people"], ["why", "Why it matters"]]) {
      if (!e[k]) continue;
      facts.append(el("dt", null, label), el("dd", null, e[k]));
    }

    const mw = document.getElementById("d-meanwhile");
    mw.textContent = "";
    mw.append(el("h3", null, `Meanwhile on the other timelines (around ${fmtDate(e.s, true)})`));
    for (const o of lanes) {
      if (o.t.id === e.lane) continue;
      mw.append(el("h4", null, `${o.t.icon} ${o.t.name}`));
      const near = o.events.filter((x) => (x.s <= e.s && x.f >= e.s && x.f - x.s < 400) || Math.abs(x.s - e.s) <= 45)
        .sort((a, b) => Math.abs(a.s - e.s) - Math.abs(b.s - e.s) || (b.major ? 1 : 0) - (a.major ? 1 : 0)).slice(0, 4)
        .sort((a, b) => a.s - b.s);
      if (!near.length) { mw.append(el("p", "none", "No events within six weeks of this date.")); continue; }
      const ul = el("ul");
      for (const x of near) {
        const b = el("button");
        b.type = "button";
        b.append(marker(x.cat), el("span", "md", fmtRange(x, true)), el("span", "mn", (x.major ? "★ " : "") + x.name));
        b.addEventListener("click", () => { reveal(x); openDetail(x); });
        const li = el("li"); li.append(b); ul.append(li);
      }
      mw.append(ul);
    }

    const l = laneOf(e);
    const i = l.visible.indexOf(e);
    document.getElementById("d-prev").disabled = i <= 0;
    document.getElementById("d-next").disabled = i < 0 || i >= l.visible.length - 1;
    const map = document.getElementById("d-map");
    if (e.app && APPS[e.app]) {
      map.hidden = false;
      map.href = `../${e.app}/`;
      map.textContent = `🗺️ Explore more: ${APPS[e.app]}`;
    } else map.hidden = true;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
  }
  document.getElementById("d-close").addEventListener("click", () => dlg.close());
  for (const [id, dir] of [["d-prev", -1], ["d-next", 1]]) {
    document.getElementById(id).addEventListener("click", () => {
      if (!shown) return;
      const l = laneOf(shown);
      const i = l.visible.indexOf(shown);
      const t = l.visible[i + dir];
      if (t) { choose(l, t); openDetail(t); }
    });
  }
  dlg.addEventListener("close", () => { if (shown) { const l = laneOf(shown); if (l.sel === shown) focusSelected(l); } });

  // Make sure an event is visible on its lane (filters, collapsed), then select it.
  function reveal(e) {
    const l = laneOf(e);
    let changed = false;
    if (!l.cats[e.cat]) { l.cats[e.cat] = true; changed = true; }
    if (l.majorOnly && !e.major) { l.majorOnly = false; changed = true; }
    if (l.t.sides && !sideOk(l, e)) { l.sides.us = true; l.sides.su = true; changed = true; }
    if (theme && !e.tgs.includes(theme)) { theme = ""; themeSel.value = ""; refilter(lanes); changed = false; }
    if (changed) refilter([l]);
    if (l.collapsed) l.dom.fold.click();
    if (!document.getElementById("listview").hidden) setView("tl");
    choose(l, e);
  }

  // ------------------------------------------------------------------
  // Search
  // ------------------------------------------------------------------
  const search = document.getElementById("search");
  const results = document.getElementById("search-results");
  let searchTimer = 0;
  function runSearch() {
    const q = search.value.trim().toLowerCase();
    results.textContent = "";
    if (q.length < 2) { results.hidden = true; search.setAttribute("aria-expanded", "false"); return; }
    const words = q.split(/\s+/);
    const hits = ALL.filter((e) => words.every((w) => e.search.includes(w)))
      .map((e) => ({ e, score: (e.name.toLowerCase().includes(q) ? 0 : 1) }))
      .sort((a, b) => a.score - b.score || a.e.s - b.e.s).slice(0, 40);
    if (!hits.length) results.append(el("li", "rnone", "No events found."));
    for (const { e } of hits) {
      const t = laneDef(e.lane);
      const b = el("button");
      b.type = "button";
      b.append(marker(e.cat), el("span", null, (e.major ? "★ " : "") + e.name), el("span", "rmeta", `${fmtRange(e, true)} · ${t.icon} ${t.short}`));
      b.addEventListener("click", () => { closeResults(); reveal(e); openDetail(e); });
      const li = el("li"); li.append(b); results.append(li);
    }
    results.hidden = false;
    search.setAttribute("aria-expanded", "true");
  }
  function closeResults() { results.hidden = true; search.setAttribute("aria-expanded", "false"); }
  search.addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 120); });
  search.addEventListener("focus", () => { if (search.value.trim().length >= 2) runSearch(); });
  search.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown") { const f = results.querySelector("button"); if (f) { ev.preventDefault(); f.focus(); } }
    if (ev.key === "Escape") closeResults();
  });
  results.addEventListener("keydown", (ev) => {
    const bs = [...results.querySelectorAll("button")];
    const i = bs.indexOf(document.activeElement);
    if (ev.key === "ArrowDown" && i < bs.length - 1) { ev.preventDefault(); bs[i + 1].focus(); }
    if (ev.key === "ArrowUp") { ev.preventDefault(); (i > 0 ? bs[i - 1] : search).focus(); }
    if (ev.key === "Escape") { closeResults(); search.focus(); }
  });
  document.addEventListener("pointerdown", (ev) => { if (!ev.target.closest(".searchgroup")) closeResults(); });

  // ------------------------------------------------------------------
  // List view
  // ------------------------------------------------------------------
  const listShow = { sp: true, su: true, us: true, gl: true };
  const listLaneBtns = {};
  function buildListControls() {
    const box = document.getElementById("list-lanes");
    for (const t of LANES) {
      const b = el("button", "chip", `${t.icon} ${t.short}`);
      b.type = "button";
      b.addEventListener("click", () => { listShow[t.id] = !listShow[t.id]; renderList(); });
      listLaneBtns[t.id] = b;
      box.append(b);
    }
  }
  function renderList() {
    for (const t of LANES) listLaneBtns[t.id].setAttribute("aria-pressed", String(listShow[t.id]));
    const body = document.getElementById("list-body");
    body.textContent = "";
    const rows = ALL.filter((e) => listShow[e.lane] && isVisible(laneOf(e), e));
    document.getElementById("list-note").textContent =
      `${plural(rows.length, "event")}${theme ? ` about “${THEME_NAME[theme]}”` : ""}. The list uses the category buttons you set on each timeline.`;
    let year = null, tbody = null;
    for (const e of rows) {
      const y = parts(e.s).y;
      if (y !== year) {
        year = y;
        body.append(el("h3", "yearhead", String(y)));
        const table = el("table", "evlist");
        const thead = el("thead"), tr = el("tr");
        for (const h of ["Date", "Timeline", "Category", "Event"]) { const th = el("th", null, h); th.scope = "col"; tr.append(th); }
        thead.append(tr);
        tbody = el("tbody");
        table.append(thead, tbody);
        body.append(table);
      }
      const t = laneDef(e.lane);
      const tr = el("tr");
      tr.append(el("td", "dt", fmtRange(e, true)), el("td", "th", `${t.icon} ${t.short}`));
      const cat = el("td"); const cs = el("span", "cat"); cs.append(marker(e.cat), document.createTextNode(catOf(e.cat).name)); cat.append(cs);
      const ev = el("td");
      const nm = el("button", "nm", (e.major ? "★ " : "") + e.name);
      nm.type = "button";
      nm.addEventListener("click", () => openDetail(e));
      ev.append(nm, el("div", "ds", e.result || ""));
      tr.append(cat, ev);
      tbody.append(tr);
    }
    if (!rows.length) body.append(el("p", "muted", "No events match the filters."));
  }
  function setView(v) {
    const list = v === "list";
    document.getElementById("listview").hidden = !list;
    lanesRoot.hidden = list;
    document.getElementById("view-tl").setAttribute("aria-pressed", String(!list));
    document.getElementById("view-list").setAttribute("aria-pressed", String(list));
    if (list) renderList();
    else for (const l of lanes) scrollLaneTo(l, l.date);
  }

  // ------------------------------------------------------------------
  // Start
  // ------------------------------------------------------------------
  buildHeader();
  buildListControls();
  for (const l of lanes) { buildLane(l); layoutLane(l); }
  lanes.forEach(updateLaneControls);
  for (const l of lanes) setLane(l, START_DATE);
  updateGlobal();
  document.getElementById("total").textContent = String(ALL.length);
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { for (const l of lanes) scrollLaneTo(l, l.date); }, 150);
  });
})();
