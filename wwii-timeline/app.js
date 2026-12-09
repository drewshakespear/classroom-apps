/* World War II: Three Theaters Timeline
   Three stacked timelines (Pacific, European, Mediterranean & North African)
   that can move together or separately, with per-timeline and global
   category filters. All data is in data-*.js. Built with createElement and
   textContent only; nothing is saved or sent anywhere. */
(function () {
  "use strict";

  // ------------------------------------------------------------------
  // Settings
  // ------------------------------------------------------------------
  const DAY = 86400000;
  const THEATERS = [
    { id: "pac", name: "Pacific Theater", sub: "China, Southeast Asia & the Pacific", icon: "🌏",
      map: "pacific-war-map", mapName: "Island Hopping in the Pacific" },
    { id: "eur", name: "European Theater", sub: "Europe & the Atlantic", icon: "🌍",
      map: "europe-war-map", mapName: "World War II in Europe" },
    { id: "med", name: "Mediterranean & North African Theater", sub: "Africa, Italy, the Balkans & the Middle East", icon: "🏜️",
      map: "mediterranean-war-map", mapName: "War in the Mediterranean & North Africa" },
  ];
  const MAPS = { "pacific-war-map": "Island Hopping in the Pacific", "europe-war-map": "World War II in Europe",
    "mediterranean-war-map": "War in the Mediterranean & North Africa" };
  const CATS = [
    { id: "pol", name: "Political", long: "Political & diplomatic",
      desc: "Governments and leaders, treaties and alliances, conferences, declarations of war, elections, laws and surrenders." },
    { id: "mil", name: "Military", long: "Military",
      desc: "Battles, campaigns, invasions and landings, bombing, and the war at sea." },
    { id: "oth", name: "Other", long: "Other: society, Holocaust & science",
      desc: "The Holocaust and other atrocities, civilians and home fronts, resistance, science, technology and intelligence, and culture." },
  ];
  const TYPES = { land: "Land battle", sea: "Naval battle", air: "Air battle or bombing", amph: "Amphibious or airborne landing" };
  const CONTEXT = [
    ["1937-07-07", "War in China begins"], ["1939-09-01", "War in Europe begins"], ["1941-12-07", "Pearl Harbor"],
    ["1945-05-08", "V-E Day"], ["1945-09-02", "Japan's formal surrender"],
  ];
  const AXIS_START = dayNum("1931-07-01"), AXIS_END = dayNum("1947-01-01");
  const ZOOMS = [0.3, 0.6, 1.2, 2.4, 4.8, 9.6];      // pixels per day
  const ROWS = 5, ROWH = 22, TOP = 18, AXISH = 22, PADL = 24, MAXW = 210;
  const START_DATE = dayNum("1939-09-01");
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
  function marker(cat) { const m = el("span", "mk " + cat); m.setAttribute("aria-hidden", "true"); return m; }

  // ------------------------------------------------------------------
  // Data
  // ------------------------------------------------------------------
  const THIDS = new Set(THEATERS.map((t) => t.id));
  const ALL = (window.WWII_EVENTS || []).filter((e) => {
    const ok = e && THIDS.has(e.th) && catOf(e.cat) && e.name && e.desc && !isNaN(dayNum(e.start)) && (!e.end || !isNaN(dayNum(e.end)));
    if (!ok && window.console) console.warn("Skipping an event with missing fields", e && e.id);
    return ok;
  }).map((e) => Object.assign({}, e, { s: dayNum(e.start), f: Math.max(dayNum(e.start), e.end ? dayNum(e.end) : dayNum(e.start)) }));
  ALL.sort((a, b) => a.s - b.s || (b.major ? 1 : 0) - (a.major ? 1 : 0) || a.name.localeCompare(b.name));
  ALL.forEach((e, i) => { e.ord = i; e.search = (e.name + " " + e.desc + " " + (e.who || "") + " " + (e.sub || "") + " " + (e.result || "")).toLowerCase(); });

  // ------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------
  const lanes = THEATERS.map((t, i) => ({
    t, i, events: ALL.filter((e) => e.th === t.id),
    cats: { pol: true, mil: true, oth: true }, majorOnly: false,
    linked: true, collapsed: false, date: START_DATE, sel: null, visible: [], els: new Map(), dom: {},
  }));
  const laneOf = (e) => lanes.find((l) => l.t.id === e.th);
  let lastMoved = lanes[1];   // the lane the user moved most recently
  let lastGlobal = null;      // the event most recently chosen on a linked lane
  const linkedLanes = () => lanes.filter((l) => l.linked);
  const isVisible = (l, e) => l.cats[e.cat] && (!l.majorOnly || e.major);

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
  function chip(cat, label, onClick) {
    const b = el("button", "chip");
    b.type = "button";
    if (cat === "star") { b.classList.add("star"); const s = el("span", "mk star", "★"); s.setAttribute("aria-hidden", "true"); b.append(s); }
    else { b.style.setProperty("--c", `var(--${cat})`); b.append(marker(cat)); }
    b.append(el("span", "long", label));
    const sh = el("span", "short", SHORTLABEL[cat] || label);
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
    const ic = el("span", null, t.icon); ic.setAttribute("aria-hidden", "true");
    const cnt = el("span", "cnt");
    h2.append(ic, document.createTextNode(t.name + " "), cnt);

    const nav = el("div", "lanenav");
    const prev = el("button", "tbtn icon", "◀"); prev.setAttribute("aria-label", `Previous event, ${t.name}`);
    const next = el("button", "tbtn icon", "▶"); next.setAttribute("aria-label", `Next event, ${t.name}`);
    prev.addEventListener("click", () => step(l, -1));
    next.addEventListener("click", () => step(l, 1));
    nav.append(prev, next);  // the collapse button joins them below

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
    const fold = el("button", "tbtn icon", "–");
    fold.addEventListener("click", () => {
      l.collapsed = !l.collapsed;
      sec.classList.toggle("collapsed", l.collapsed);
      updateLaneControls(l);
      if (!l.collapsed) scrollLaneTo(l, l.date);
    });
    tools.append(link, chips);
    nav.append(fold);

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
    l.dom = { sec, cnt, prev, next, cur, cdate, cname, cmore, link, catBtns, star, fold, vp, canvas };
    wireViewport(l);
  }

  // Background: year and month lines, axis labels, context markers.
  function drawBackground(l) {
    const c = l.dom.canvas;
    const frag = document.createDocumentFragment();
    const axis = el("div", "axis");
    const p = ppd();
    for (let y = 1931; y <= 1947; y++) {
      for (let m = 0; m < 12; m++) {
        const d = Math.round(Date.UTC(y, m, 1) / DAY);
        if (d < AXIS_START || d > AXIS_END) continue;
        const x = xOf(d);
        if (m === 0) {
          const g = el("div", "grid year"); g.style.left = x + "px"; frag.append(g);
          const s = el("span", "y", String(y)); s.style.left = x + "px"; axis.append(s);
        } else if (p >= 0.6 && (p >= 1.2 || m % 3 === 0)) {
          const g = el("div", "grid"); g.style.left = x + "px"; frag.append(g);
          if (p >= 2.4 || (p >= 1.2 && m % 3 === 0)) {
            const s = el("span", null, p >= 4.8 ? MONTHS[m] : MONTHS[m].slice(0, 3)); s.style.left = x + "px"; axis.append(s);
          }
        }
      }
    }
    if (p < 0.6) for (const s of axis.children) if (+s.textContent % 2 && p < 0.35) s.textContent = "";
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
    // Strip dots in date order, alternating between two sub-rows.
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
      const m = el("div", "emptymsg", "No events match this timeline's filters. Turn a category back on above.");
      frag.append(m);
    }
    c.append(frag);
  }

  // ------------------------------------------------------------------
  // Moving the timelines
  // ------------------------------------------------------------------
  function latestOnOrBefore(l, day) {
    let best = null;
    for (const e of l.visible) { if (e.s > day) break; if (!best || e.s > best.s) best = e; }
    return best;   // the first (key events first) of the latest date on or before `day`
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
    let i = l.sel ? v.indexOf(l.sel) : -1;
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
      d.cur.title = l.sel.s === l.date ? "" : `The most recent ${l.t.name} event before ${fmtDate(l.date)}`;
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
    d.cnt.textContent = `(${plural(l.visible.length, "event")})`;
    d.link.setAttribute("aria-pressed", String(l.linked));
    d.link.textContent = l.linked ? "🔗 Linked" : "⛓️‍💥 Not linked";
    d.link.title = l.linked ? "This timeline moves with the other linked timelines. Click to move it on its own." : "This timeline moves on its own. Click to link it.";
    for (const c of CATS) {
      d.catBtns[c.id].setAttribute("aria-pressed", String(l.cats[c.id]));
      d.catBtns[c.id].title = (l.cats[c.id] ? "Hide " : "Show ") + c.long.toLowerCase() + " events on this timeline";
    }
    d.star.setAttribute("aria-pressed", String(l.majorOnly));
    d.star.title = l.majorOnly ? "Show all events" : "Show only key events and turning points";
    d.fold.textContent = l.collapsed ? "+" : "–";
    d.fold.setAttribute("aria-label", (l.collapsed ? "Expand the " : "Collapse the ") + l.t.name + " timeline");
    d.fold.setAttribute("aria-expanded", String(!l.collapsed));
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
  const allCatBtns = {};

  function updateGlobal() {
    const n = linkedLanes().length;
    linkAll.setAttribute("aria-checked", n === lanes.length ? "true" : n === 0 ? "false" : "mixed");
    linkAll.title = n === lanes.length ? "All three timelines move together. Click to move each one on its own."
      : n === 0 ? "Each timeline moves on its own. Click to link all three." : "Some timelines are linked. Click to link all three.";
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
    jumpYear.value = String(Math.min(1946, Math.max(1931, p.y)));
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
      drag = { x: ev.clientX, left: vp.scrollLeft, moved: false, id: ev.pointerId, mouse: ev.pointerType === "mouse" };
    });
    vp.addEventListener("pointermove", (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true;
        if (drag.mouse) { vp.classList.add("dragging"); vp.setPointerCapture(ev.pointerId); }
      }
      if (drag.moved && drag.mouse) vp.scrollLeft = drag.left - dx;
    });
    const end = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const wasClick = !drag.moved && ev.type === "pointerup";
      vp.classList.remove("dragging");
      drag = null;
      if (wasClick && !ev.target.closest(".ev")) {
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
  function buildHeader() {
    for (const c of CATS) {
      allCatBtns[c.id] = chip(c.id, c.name, () => {
        const on = !lanes.every((l) => l.cats[c.id]);
        for (const l of lanes) l.cats[c.id] = on;
        refilter(lanes);
      });
      allCatBtns[c.id].title = `Show or hide ${c.long.toLowerCase()} events on all three timelines`;
      allChips.append(allCatBtns[c.id]);
    }
    allCatBtns.star = chip("star", "Key events only", () => {
      const on = !lanes.every((l) => l.majorOnly);
      for (const l of lanes) l.majorOnly = on;
      refilter(lanes);
    });
    allCatBtns.star.title = "Show only key events and turning points on all three timelines";
    allChips.append(allCatBtns.star);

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
    for (let y = 1931; y <= 1946; y++) { const o = el("option", null, String(y)); o.value = String(y); jumpYear.append(o); }
    document.getElementById("jump-go").addEventListener("click", () => {
      const day = Math.round(Date.UTC(+jumpYear.value, +jumpMonth.value, 1) / DAY);
      lastGlobal = null;
      for (const l of lanes) setLane(l, day);
      lastMoved = lanes.find((l) => l.linked) || lanes[0];
      updateGlobal();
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
    const shapes = el("p", "muted", "Each category also has its own shape (◆ political, ● military, ■ other), so you can tell them apart without color. Small dots are events whose names don't fit at this zoom: zoom in, or point at a dot to see its name. Dashed vertical lines mark five dates that matter to every theater.");
    legend.append(shapes);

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

  // ------------------------------------------------------------------
  // Details dialog
  // ------------------------------------------------------------------
  const dlg = document.getElementById("detail");
  let shown = null;

  function openDetail(e) {
    shown = e;
    const t = THEATERS.find((x) => x.id === e.th);
    const tags = document.getElementById("d-tags");
    tags.textContent = "";
    tags.append(el("span", "tag", `${t.icon} ${t.name}`));
    const ct = el("span", "tag"); ct.append(marker(e.cat), document.createTextNode(catOf(e.cat).long)); tags.append(ct);
    if (e.type && TYPES[e.type]) tags.append(el("span", "tag", TYPES[e.type]));
    if (e.sub) tags.append(el("span", "tag", e.sub));
    if (e.major) tags.append(el("span", "tag major", "★ Key event"));

    document.getElementById("d-title").textContent = e.name;
    document.getElementById("d-when").textContent = fmtLong(e);
    document.getElementById("d-desc").textContent = e.desc;
    const facts = document.getElementById("d-facts");
    facts.textContent = "";
    for (const [k, label] of [["result", "Result"], ["who", "Key people"], ["why", "Why it matters"], ["losses", "Losses (estimates)"]]) {
      if (!e[k]) continue;
      facts.append(el("dt", null, label), el("dd", null, e[k]));
    }

    const mw = document.getElementById("d-meanwhile");
    mw.textContent = "";
    mw.append(el("h3", null, `Meanwhile in the other theaters (around ${fmtDate(e.s, true)})`));
    for (const o of THEATERS) {
      if (o.id === e.th) continue;
      mw.append(el("h4", null, `${o.icon} ${o.name}`));
      const near = ALL.filter((x) => x.th === o.id && ((x.s <= e.s && x.f >= e.s) || Math.abs(x.s - e.s) <= 21))
        .sort((a, b) => Math.abs(a.s - e.s) - Math.abs(b.s - e.s) || (b.major ? 1 : 0) - (a.major ? 1 : 0)).slice(0, 5)
        .sort((a, b) => a.s - b.s);
      if (!near.length) { mw.append(el("p", "none", "No events within three weeks of this date.")); continue; }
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
    if (e.map && MAPS[e.map]) {
      map.hidden = false;
      map.href = `../${e.map}/`;
      map.textContent = `🗺️ See it on the map: ${MAPS[e.map]}`;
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
      const t = THEATERS.find((x) => x.id === e.th);
      const b = el("button");
      b.type = "button";
      b.append(marker(e.cat), el("span", null, (e.major ? "★ " : "") + e.name), el("span", "rmeta", `${fmtRange(e, true)} · ${t.icon} ${t.name}`));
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
  const listShow = { pac: true, eur: true, med: true };
  const listTheaterBtns = {};
  function buildListControls() {
    const box = document.getElementById("list-theaters");
    for (const t of THEATERS) {
      const b = el("button", "chip", `${t.icon} ${t.name}`);
      b.type = "button";
      b.addEventListener("click", () => { listShow[t.id] = !listShow[t.id]; renderList(); });
      listTheaterBtns[t.id] = b;
      box.append(b);
    }
  }
  function renderList() {
    for (const t of THEATERS) listTheaterBtns[t.id].setAttribute("aria-pressed", String(listShow[t.id]));
    const body = document.getElementById("list-body");
    body.textContent = "";
    const rows = ALL.filter((e) => listShow[e.th] && isVisible(laneOf(e), e));
    document.getElementById("list-note").textContent =
      `${plural(rows.length, "event")}. The list uses the category buttons you set on each timeline.`;
    let year = null, tbody = null;
    for (const e of rows) {
      const y = parts(e.s).y;
      if (y !== year) {
        year = y;
        body.append(el("h3", "yearhead", String(y)));
        const table = el("table", "evlist");
        const thead = el("thead"), tr = el("tr");
        for (const h of ["Date", "Theater", "Category", "Event"]) { const th = el("th", null, h); th.scope = "col"; tr.append(th); }
        thead.append(tr);
        tbody = el("tbody");
        table.append(thead, tbody);
        body.append(table);
      }
      const t = THEATERS.find((x) => x.id === e.th);
      const tr = el("tr");
      tr.append(el("td", "dt", fmtRange(e, true)), el("td", "th", `${t.icon} ${t.name.replace(" Theater", "")}`));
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
  for (const l of lanes) { buildLane(l); layoutLane(l); updateLaneControls(l); }
  for (const l of lanes) setLane(l, START_DATE);
  updateGlobal();
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { for (const l of lanes) scrollLaneTo(l, l.date); }, 150);
  });
})();
