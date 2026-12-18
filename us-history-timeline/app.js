/* Modern America: U.S. History Timeline, 1865–2026
   One horizontal timeline with an era band, a presidents band and three
   rows of events (Political, Domestic, Foreign), plus an overview bar,
   era and president overviews, a printable list, and a self-check quiz.
   Data is in data-eras.js and data-events-*.js. Built with createElement
   and textContent only; nothing is saved or sent anywhere. */
(function () {
  "use strict";

  const U = window.USH;
  const START = U.START, END = U.END;
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const CAT = Object.fromEntries(U.CATS.map((c) => [c.id, c]));
  const TOPIC = Object.fromEntries(U.TOPICS);
  const ZOOMS = [5, 8, 12, 18, 26, 38, 55, 80, 120, 180, 260];
  const ERA_H = 32, PRES_H = 26, AXIS_H = 22, TOP = ERA_H + PRES_H + AXIS_H;
  const ROW_H = 26, LANE_PAD_T = 7, STRIP_H = 16, LANE_PAD_B = 4;
  const PAD_L = 14, PAD_R = 240, MAXW = 236;

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function parts(s) {
    const p = s.split("-").map(Number);
    return { y: p[0], m: p[1] || 0, d: p[2] || 0 };
  }
  // Date string -> fractional year. Month-only dates sit mid-month; year-only mid-year.
  function frac(s, isEnd) {
    const { y, m, d } = parts(s);
    if (!m) return y + (isEnd ? 0.98 : 0.5);
    if (!d) return y + (m - 1 + (isEnd ? 0.95 : 0.5)) / 12;
    const t0 = Date.UTC(y, 0, 1), t1 = Date.UTC(y + 1, 0, 1);
    return y + (Date.UTC(y, m - 1, d) - t0) / (t1 - t0);
  }
  function fmt(s) {
    const { y, m, d } = parts(s);
    if (!m) return String(y);
    if (!d) return `${MONTHS[m - 1]} ${y}`;
    return `${MONTHS[m - 1]} ${d}, ${y}`;
  }
  function fmtShort(s) {
    const { y, m, d } = parts(s);
    if (!m) return String(y);
    if (!d) return `${MONTHS[m - 1].slice(0, 3)} ${y}`;
    return `${MONTHS[m - 1].slice(0, 3)} ${d}, ${y}`;
  }
  function fmtRange(e) {
    if (!e.end) return fmt(e.d);
    const a = parts(e.d), b = parts(e.end);
    if (a.y === b.y && a.m && b.m && a.d && b.d) {
      if (a.m === b.m) return `${MONTHS[a.m - 1]} ${a.d}–${b.d}, ${a.y}`;
      return `${MONTHS[a.m - 1]} ${a.d} – ${MONTHS[b.m - 1]} ${b.d}, ${a.y}`;
    }
    if (!a.m && !b.m) return `${a.y}–${b.y}`;
    return `${fmt(e.d)} – ${fmt(e.end)}`;
  }
  function yearsBetween(a, b) {
    const d = Math.abs(b - a);
    if (d < 1 / 12) return "less than a month";
    if (d < 1) { const m = Math.round(d * 12); return m === 1 ? "about a month" : `about ${m} months`; }
    const y = Math.round(d);
    return y === 1 ? "about a year" : `about ${y} years`;
  }
  function mark(c, cls) {
    const m = el("span", `mk ${c} c-${c}` + (cls ? " " + cls : ""));
    m.setAttribute("aria-hidden", "true");
    return m;
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function ordinal(n) {
    const t = n % 100, o = n % 10;
    return n + (t >= 11 && t <= 13 ? "th" : o === 1 ? "st" : o === 2 ? "nd" : o === 3 ? "rd" : "th");
  }

  // ------------------------------------------------------------------
  // Data preparation
  // ------------------------------------------------------------------
  const ERAS = U.ERAS.map((e, i) => Object.assign({}, e, { i, t0: Math.max(START, frac(e.start)), t1: Math.min(END, frac(e.end)) }));
  const PRES = U.PRESIDENTS.map((p, i) => Object.assign({}, p, { i, t0: Math.max(START, frac(p.start)), t1: p.end ? Math.min(END, frac(p.end)) : END }));
  const eraAt = (t) => ERAS.find((e) => t >= e.t0 && t < e.t1) || ERAS[ERAS.length - 1];
  const presAt = (t) => PRES.find((p) => t >= p.t0 && t < p.t1) || PRES[PRES.length - 1];

  const EVENTS = window.USH_EVENTS.map((e) => {
    const t0 = frac(e.d), t1 = e.end ? frac(e.end, true) : null;
    return Object.assign({}, e, {
      t0, t1, key: !!e.key, tg: e.tg || [],
      era: eraAt(t0), pres: parts(e.d).m ? presAt(t0) : null,
      hay: (e.t + " " + e.x + " " + (e.who || "") + " " + e.why).toLowerCase(),
    });
  }).sort((a, b) => a.t0 - b.t0);
  const BY_ID = new Map(EVENTS.map((e) => [e.id, e]));
  for (const e of EVENTS) if (!e.pres) e.pres = presAt(e.t0);

  // ------------------------------------------------------------------
  // State
  // ------------------------------------------------------------------
  const S = { ppy: 38, cats: { pol: true, dom: true, for: true }, keyOnly: false, topic: "", view: "tl", sel: null, listEra: "" };
  const visible = (e) => S.cats[e.c] && (!S.keyOnly || e.key) && (!S.topic || e.tg.includes(S.topic));
  const filtersOn = () => !S.cats.pol || !S.cats.dom || !S.cats.for || S.keyOnly || !!S.topic;
  let shown = EVENTS.slice();

  const scroller = $("tl-scroll"), inner = $("tl-inner"), labels = $("tl-labels"), overview = $("overview");
  const X = (t) => PAD_L + (t - START) * S.ppy;
  const T = (x) => START + (x - PAD_L) / S.ppy;

  // Label widths, measured once with the real styles, for packing labels into rows.
  (function measure() {
    const box = el("div");
    box.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden";
    const nodes = EVENTS.map((e) => {
      const b = el("span", `ev c-${e.c}` + (e.key ? " key" : ""));
      b.style.position = "static";
      b.append(mark(e.c));
      if (e.key) b.append(el("span", "st", "★"));
      b.append(el("span", "lbl", e.t));
      box.append(b);
      return b;
    });
    document.body.append(box);
    EVENTS.forEach((e, i) => { e.lw = Math.min(MAXW, Math.ceil(nodes[i].getBoundingClientRect().width) + 2); });
    box.remove();
  })();

  // ------------------------------------------------------------------
  // Timeline rendering
  // ------------------------------------------------------------------
  let laneTops = {}, evNodes = new Map(), bandNodes = [];

  function rowsPerLane(nLanes) {
    const top = document.querySelector(".top");
    const head = getComputedStyle(top).position === "sticky" ? top.offsetHeight : 0;
    const avail = window.innerHeight - head - TOP - 96;
    const per = avail / Math.max(1, nLanes) - (LANE_PAD_T + STRIP_H + LANE_PAD_B);
    return clamp(Math.floor(per / ROW_H), 3, nLanes === 1 ? 14 : 9);
  }

  function render() {
    const lanes = U.CATS.filter((c) => S.cats[c.id]);
    const rows = rowsPerLane(lanes.length || 1);
    const W = Math.ceil(X(END) + PAD_R);
    const frag = document.createDocumentFragment();
    evNodes = new Map();
    bandNodes = [];

    let y = TOP;
    laneTops = {};
    const laneH = LANE_PAD_T + rows * ROW_H + STRIP_H + LANE_PAD_B;
    for (const c of lanes) { laneTops[c.id] = y; y += laneH; }
    const H = Math.max(y, TOP + 60);
    inner.style.width = W + "px";
    inner.style.height = H + "px";

    // Era shading behind the lanes
    for (const e of ERAS) {
      const d = el("div", "eshade");
      d.style.cssText = `left:${X(e.t0)}px;width:${X(e.t1) - X(e.t0)}px;top:${TOP}px;--e:${e.color}`;
      frag.append(d);
    }
    // Grid lines and year labels
    const lab = S.ppy >= 60 ? 1 : S.ppy >= 26 ? 5 : S.ppy >= 10 ? 10 : 20;
    const line = S.ppy >= 26 ? 1 : S.ppy >= 10 ? 5 : 10;
    const axis = el("div", "axisrow");
    axis.style.cssText = `top:${ERA_H + PRES_H}px;height:${AXIS_H}px;width:${W}px`;
    frag.append(axis);
    for (let yr = START; yr <= END; yr++) {
      const dec = yr % 10 === 0;
      if (yr % line === 0 || dec) {
        const g = el("div", "gl" + (dec ? " dec" : ""));
        g.style.cssText = `left:${X(yr)}px;top:${ERA_H + PRES_H}px`;
        frag.append(g);
      }
      if (yr % lab === 0 && yr < END) {
        const t = el("div", "tick" + (dec ? " dec" : ""), String(yr));
        t.style.cssText = `left:${X(yr)}px;top:${ERA_H + PRES_H + 3}px`;
        frag.append(t);
      }
    }
    // Era band
    for (const e of ERAS) {
      const w = X(e.t1) - X(e.t0);
      const b = el("button", "eblk");
      b.style.cssText = `left:${X(e.t0)}px;width:${w}px;top:0;height:${ERA_H}px;--e:${e.color}`;
      const s = el("span", null, w > 260 ? e.name : e.short);
      b.append(s);
      b.title = `${e.name}, ${e.start.slice(0, 4)}–${e.end.slice(0, 4) === "2027" ? "today" : e.end.slice(0, 4)}. Click for an overview.`;
      b.setAttribute("aria-label", `Era: ${e.name}. Open overview.`);
      b.addEventListener("click", () => openEra(e.i));
      frag.append(b);
      bandNodes.push({ node: s, x0: X(e.t0), x1: X(e.t1) });
    }
    // Presidents band
    for (const p of PRES) {
      const w = X(p.t1) - X(p.t0);
      const b = el("button", "pblk" + (p.i % 2 ? " alt" : ""));
      b.style.cssText = `left:${X(p.t0)}px;width:${w}px;top:${ERA_H}px;height:${PRES_H}px`;
      const s = el("span");
      if (w > 34) {
        s.append(w > 70 ? p.short : p.short.split(" ").pop());
        if (w > 110) s.append(" ", el("span", "pp", p.party.charAt(0)));
      }
      b.append(s);
      b.title = `${p.name} (${p.party.split(" (")[0]}), ${fmt(p.start)} – ${p.end ? fmt(p.end) : "present"}`;
      b.setAttribute("aria-label", `President ${p.name}. Open overview.`);
      b.addEventListener("click", () => openPres(p.i));
      frag.append(b);
      bandNodes.push({ node: s, x0: X(p.t0), x1: X(p.t1) });
    }
    // Lanes
    for (const c of lanes) {
      const top = laneTops[c.id];
      const sep = el("div", "lanesep");
      sep.style.cssText = `top:${top}px;width:${W}px`;
      frag.append(sep);
      const evs = shown.filter((e) => e.c === c.id);
      if (!evs.length) {
        const m = el("div", "emptylane", "No events in this row match your filters.");
        m.style.top = (top + 14) + "px";
        m.style.left = (scroller.scrollLeft + 12) + "px";
        frag.append(m);
        continue;
      }
      // Key events get first claim on label space, then the rest, each in date order.
      const order = evs.filter((e) => e.key).concat(evs.filter((e) => !e.key));
      const occ = Array.from({ length: rows }, () => []);
      const placed = new Map();
      for (const e of order) {
        const x = X(e.t0), a = x - 10;
        let b = a + e.lw;
        if (e.t1 != null) { const sx = X(e.t1); if (sx - x < 500) b = Math.max(b, sx + 4); }
        let r = -1;
        for (let i = 0; i < rows && r < 0; i++) if (!occ[i].some(([p, q]) => a < q + 4 && b > p - 4)) r = i;
        if (r >= 0) { occ[r].push([a, b]); placed.set(e.id, r); }
      }
      for (const e of evs) {
        const x = X(e.t0);
        const r = placed.get(e.id);
        let node;
        if (r != null) {
          const ry = top + LANE_PAD_T + r * ROW_H;
          if (e.t1 != null && X(e.t1) - x > 4) {
            const sp = el("div", `span c-${e.c}`);
            sp.style.cssText = `left:${x}px;width:${X(e.t1) - x}px;top:${ry + 22}px`;
            frag.append(sp);
          }
          node = el("button", `ev c-${e.c}` + (e.key ? " key" : ""));
          node.style.cssText = `left:${x - 10}px;top:${ry}px;max-width:${e.lw}px`;
          node.append(mark(e.c));
          if (e.key) { const st = el("span", "st", "★"); st.setAttribute("aria-hidden", "true"); node.append(st); }
          node.append(el("span", "lbl", e.t));
        } else {
          node = el("button", `dot ${e.c} c-${e.c}`);
          node.style.cssText = `left:${x}px;top:${top + LANE_PAD_T + rows * ROW_H + 2}px`;
          node.title = `${e.t} (${fmtShort(e.d)})`;
        }
        node.dataset.id = e.id;
        node.setAttribute("aria-label", `${e.t}, ${fmt(e.d)}. ${CAT[e.c].name}${e.key ? ", key event" : ""}.`);
        if (S.sel === e.id) node.classList.add("sel");
        evNodes.set(e.id, node);
        frag.append(node);
      }
    }
    inner.replaceChildren(frag);
    renderLabels(lanes, rows, H);
    stickBands();
    updateOverview();
    $("zoom-label").textContent = zoomText();
    $("zoom-in").disabled = S.ppy >= ZOOMS[ZOOMS.length - 1];
    $("zoom-out").disabled = S.ppy <= fitPpy() + 0.01;
  }

  function renderLabels(lanes, rows, H) {
    const frag = document.createDocumentFragment();
    const mk = (top, h, cls, icon, text) => {
      const d = el("div", "lab " + cls);
      d.style.cssText = `top:${top}px;height:${h}px`;
      d.append(el("span", null, icon), el("span", "lt", text));
      return d;
    };
    frag.append(mk(0, ERA_H, "", "📚", "Eras"), mk(ERA_H, PRES_H, "", "🏛", "Presidents"), mk(ERA_H + PRES_H, AXIS_H, "", "📅", "Year"));
    for (const c of lanes) {
      const d = el("div", `lab lane c-${c.id}`);
      d.style.cssText = `top:${laneTops[c.id]}px;height:${LANE_PAD_T + rows * ROW_H + STRIP_H + LANE_PAD_B}px`;
      const ln = el("span", "ln");
      ln.append(mark(c.id), el("span", "lname", c.name));
      d.append(ln, el("span", "ls", c.id === "pol" ? "Government & elections" : c.id === "dom" ? "Life at home" : "The U.S. & the world"));
      frag.append(d);
    }
    labels.replaceChildren(frag);
    labels.style.height = H + "px";
  }

  // Keep the names in the era and president bands visible while scrolling.
  function stickBands() {
    const sl = scroller.scrollLeft;
    for (const b of bandNodes) {
      const w = b.node.offsetWidth || 0;
      const shift = sl > b.x0 ? Math.min(sl - b.x0, Math.max(0, b.x1 - b.x0 - w - 14)) : 0;
      b.node.style.transform = shift ? `translateX(${shift}px)` : "";
    }
    const em = inner.querySelector(".emptylane");
    if (em) for (const m of inner.querySelectorAll(".emptylane")) m.style.left = (sl + 12) + "px";
  }

  // ------------------------------------------------------------------
  // Overview bar
  // ------------------------------------------------------------------
  const ovWin = el("div", "ov-win");
  function buildOverview() {
    const frag = document.createDocumentFragment();
    const pct = (t) => ((t - START) / (END - START)) * 100;
    for (const e of ERAS) {
      const d = el("div", "ov-era");
      d.style.cssText = `left:${pct(e.t0)}%;width:${pct(e.t1) - pct(e.t0)}%;--e:${e.color}`;
      d.title = e.name;
      frag.append(d);
    }
    for (let yr = 1880; yr < END; yr += 20) {
      const t = el("div", "ov-tick", String(yr));
      t.style.left = pct(yr) + "%";
      frag.append(t);
    }
    for (const e of shown) {
      const d = el("div", `ov-dot c-${e.c}`);
      d.style.left = pct(e.t0) + "%";
      frag.append(d);
    }
    frag.append(ovWin);
    overview.replaceChildren(frag);
  }
  function updateOverview() {
    const pct = (t) => ((t - START) / (END - START)) * 100;
    const a = clamp(T(scroller.scrollLeft), START, END), b = clamp(T(scroller.scrollLeft + scroller.clientWidth), START, END);
    ovWin.style.left = pct(a) + "%";
    ovWin.style.width = Math.max(0.5, pct(b) - pct(a)) + "%";
    overview.setAttribute("aria-valuenow", String(Math.round((a + b) / 2)));
    overview.setAttribute("aria-valuetext", `${Math.floor(a)} to ${Math.floor(b)}`);
  }
  function overviewTo(clientX) {
    const r = overview.getBoundingClientRect();
    const t = START + ((clientX - r.left) / r.width) * (END - START);
    centerOn(t, false);
  }
  overview.addEventListener("pointerdown", (ev) => {
    overview.setPointerCapture(ev.pointerId);
    overviewTo(ev.clientX);
    const move = (e) => overviewTo(e.clientX);
    const up = () => { overview.removeEventListener("pointermove", move); overview.removeEventListener("pointerup", up); overview.removeEventListener("pointercancel", up); };
    overview.addEventListener("pointermove", move);
    overview.addEventListener("pointerup", up);
    overview.addEventListener("pointercancel", up);
  });
  overview.addEventListener("keydown", (ev) => {
    const step = { ArrowLeft: -5, ArrowRight: 5, PageUp: -20, PageDown: 20 }[ev.key];
    if (step) { ev.preventDefault(); centerOn(centerYear() + step, false); }
  });

  // ------------------------------------------------------------------
  // Scrolling, dragging and zooming
  // ------------------------------------------------------------------
  let raf = 0;
  scroller.addEventListener("scroll", () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; stickBands(); updateOverview(); });
  });
  const centerYear = () => T(scroller.scrollLeft + scroller.clientWidth / 2);
  function centerOn(t, smooth) {
    const left = X(t) - scroller.clientWidth / 2;
    scroller.scrollTo({ left: Math.max(0, left), behavior: smooth ? "smooth" : "auto" });
  }

  let drag = null, suppressClick = false;
  scroller.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType !== "mouse" || ev.button !== 0) return;
    drag = { x: ev.clientX, left: scroller.scrollLeft, moved: false };
  });
  window.addEventListener("pointermove", (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; scroller.classList.add("dragging"); }
    if (drag.moved) scroller.scrollLeft = drag.left - dx;
  });
  window.addEventListener("pointerup", () => {
    if (drag && drag.moved) { suppressClick = true; setTimeout(() => { suppressClick = false; }, 0); }
    drag = null;
    scroller.classList.remove("dragging");
  });
  scroller.addEventListener("click", (ev) => {
    if (suppressClick) { ev.stopPropagation(); ev.preventDefault(); return; }
    const b = ev.target.closest("[data-id]");
    if (b) openDetail(b.dataset.id);
  }, true);
  scroller.addEventListener("wheel", (ev) => {
    if (ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    ev.preventDefault();
    scroller.scrollLeft += ev.deltaY * (ev.deltaMode === 1 ? 30 : 1);
  }, { passive: false });
  scroller.addEventListener("keydown", (ev) => {
    const w = scroller.clientWidth;
    const d = { ArrowLeft: -120, ArrowRight: 120, PageUp: -w * 0.8, PageDown: w * 0.8 }[ev.key];
    if (d != null) { ev.preventDefault(); scroller.scrollBy({ left: d, behavior: "smooth" }); }
    else if (ev.key === "Home") { ev.preventDefault(); scroller.scrollLeft = 0; }
    else if (ev.key === "End") { ev.preventDefault(); scroller.scrollLeft = scroller.scrollWidth; }
    else if (ev.key === "+" || ev.key === "=") zoom(1);
    else if (ev.key === "-") zoom(-1);
  });

  const fitPpy = () => Math.max(3, (scroller.clientWidth - PAD_L - 30) / (END - START));
  function setPpy(p, center) {
    const c = center != null ? center : centerYear();
    S.ppy = clamp(p, fitPpy(), ZOOMS[ZOOMS.length - 1]);
    render();
    centerOn(c, false);
  }
  function zoom(dir) {
    const next = dir > 0 ? ZOOMS.find((z) => z > S.ppy + 0.01) : ZOOMS.slice().reverse().find((z) => z < S.ppy - 0.01);
    setPpy(next != null ? next : dir > 0 ? ZOOMS[ZOOMS.length - 1] : fitPpy());
  }
  function zoomText() {
    const yrs = scroller.clientWidth / S.ppy;
    return yrs >= 150 ? "All years" : `~${Math.round(yrs)} years`;
  }
  function fitRange(t0, t1) {
    const w = scroller.clientWidth;
    const want = (w - 60) / Math.max(1, t1 - t0);
    const z = ZOOMS.slice().reverse().find((p) => p <= want);
    setPpy(z || want, (t0 + t1) / 2);
    if ((t1 - t0) * S.ppy > w) scroller.scrollLeft = X(t0) - 20;
  }
  $("zoom-in").addEventListener("click", () => zoom(1));
  $("zoom-out").addEventListener("click", () => zoom(-1));
  $("zoom-fit").addEventListener("click", () => setPpy(fitPpy(), (START + END) / 2));

  let resizeT = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if (S.view === "tl") setPpy(S.ppy); }, 150);
  });

  // ------------------------------------------------------------------
  // Filters
  // ------------------------------------------------------------------
  const chips = $("cat-chips");
  for (const c of U.CATS) {
    const b = el("button", `chip c-${c.id}`);
    b.dataset.cat = c.id;
    b.setAttribute("aria-pressed", "true");
    b.title = c.desc;
    b.append(mark(c.id), el("span", null, c.name), el("span", "n", String(EVENTS.filter((e) => e.c === c.id).length)));
    b.addEventListener("click", () => {
      S.cats[c.id] = !S.cats[c.id];
      if (!S.cats.pol && !S.cats.dom && !S.cats.for) S.cats[c.id] = true;
      refilter();
    });
    chips.append(b);
  }
  $("key-only").addEventListener("click", () => { S.keyOnly = !S.keyOnly; refilter(); });

  const topicSel = $("topic");
  topicSel.append(new Option("All topics", ""));
  for (const [id, name] of U.TOPICS) topicSel.append(new Option(`${name} (${EVENTS.filter((e) => e.tg.includes(id)).length})`, id));
  topicSel.addEventListener("change", () => { S.topic = topicSel.value; refilter(); });

  function refilter() {
    shown = EVENTS.filter(visible);
    for (const b of chips.querySelectorAll(".chip")) b.setAttribute("aria-pressed", String(S.cats[b.dataset.cat]));
    $("key-only").setAttribute("aria-pressed", String(S.keyOnly));
    topicSel.value = S.topic;
    const note = $("filter-note");
    note.replaceChildren();
    if (filtersOn()) {
      note.append(`Showing ${shown.length} of ${EVENTS.length} events. `);
      const b = el("button", null, "Show all");
      b.addEventListener("click", () => { S.cats = { pol: true, dom: true, for: true }; S.keyOnly = false; S.topic = ""; refilter(); });
      note.append(b);
    }
    buildOverview();
    if (S.view === "tl") { const c = centerYear(); render(); centerOn(c, false); }
    if (S.view === "list") renderList();
    if (S.view === "eras") renderEras();
  }

  // Go to
  const jumpEra = $("jump-era"), jumpYear = $("jump-year");
  jumpEra.append(new Option("An era…", ""));
  ERAS.forEach((e) => jumpEra.append(new Option(`${e.i + 1}. ${e.short} (${e.start.slice(0, 4)}–${e.end.slice(0, 4) === "2027" ? "today" : e.end.slice(0, 4)})`, String(e.i))));
  jumpEra.addEventListener("change", () => {
    if (jumpEra.value === "") return;
    const e = ERAS[+jumpEra.value];
    setView("tl");
    fitRange(e.t0, e.t1);
    jumpEra.value = "";
  });
  jumpYear.append(new Option("A year…", ""));
  for (let y = 1865; y <= 2025; y += 5) jumpYear.append(new Option(String(y), String(y)));
  jumpYear.addEventListener("change", () => {
    if (!jumpYear.value) return;
    setView("tl");
    centerOn(+jumpYear.value + 0.5, true);
    jumpYear.value = "";
  });

  // ------------------------------------------------------------------
  // Views
  // ------------------------------------------------------------------
  function setView(v) {
    if (S.view === v) return;
    S.view = v;
    $("timeline").hidden = v !== "tl";
    $("eraview").hidden = v !== "eras";
    $("listview").hidden = v !== "list";
    $("view-tl").setAttribute("aria-pressed", String(v === "tl"));
    $("view-eras").setAttribute("aria-pressed", String(v === "eras"));
    $("view-list").setAttribute("aria-pressed", String(v === "list"));
    for (const g of document.querySelectorAll('[aria-label="Zoom"]')) g.hidden = v !== "tl";
    if (v === "tl") { const c = S.lastCenter; render(); if (c) centerOn(c, false); }
    if (v === "list") renderList();
    if (v === "eras") renderEras();
    window.scrollTo(0, 0);
  }
  scroller.addEventListener("scroll", () => { S.lastCenter = centerYear(); });
  $("view-tl").addEventListener("click", () => setView("tl"));
  $("view-eras").addEventListener("click", () => setView("eras"));
  $("view-list").addEventListener("click", () => setView("list"));

  function renderEras() {
    const grid = $("era-grid");
    grid.replaceChildren();
    for (const e of ERAS) {
      const b = el("button", "eracard");
      b.style.setProperty("--e", e.color);
      const evs = EVENTS.filter((x) => x.era === e);
      b.append(el("span", "num", `Era ${e.i + 1} · ${eraYears(e)}`), el("span", "nm", e.name), el("span", "sm", e.summary));
      const cnt = el("span", "cnt");
      for (const c of U.CATS) {
        const s = el("span");
        s.append(mark(c.id), `${evs.filter((x) => x.c === c.id).length} ${c.name.toLowerCase()}`);
        cnt.append(s);
      }
      b.append(cnt);
      b.addEventListener("click", () => openEra(e.i));
      grid.append(b);
    }
  }
  const eraYears = (e) => `${e.start.slice(0, 4)}–${e.end.slice(0, 4) === "2027" ? "today" : e.end.slice(0, 4)}`;

  const listEra = $("list-era");
  listEra.append(new Option("All eras", ""));
  ERAS.forEach((e) => listEra.append(new Option(`${e.i + 1}. ${e.name}`, String(e.i))));
  listEra.addEventListener("change", () => { S.listEra = listEra.value; renderList(); });
  $("list-print").addEventListener("click", () => window.print());

  function renderList() {
    const body = $("list-body");
    body.replaceChildren();
    listEra.value = S.listEra;
    const eras = S.listEra === "" ? ERAS : [ERAS[+S.listEra]];
    let n = 0;
    for (const era of eras) {
      const evs = shown.filter((e) => e.era === era);
      if (!evs.length) continue;
      n += evs.length;
      const h = el("div", "lera");
      h.style.setProperty("--e", era.color);
      h.append(el("h3", null, `${era.i + 1}. ${era.name} (${eraYears(era)})`), el("p", null, era.themes.join(" · ")));
      body.append(h);
      for (const e of evs) {
        const r = el("button", "lrow");
        const lt = el("span", "lt");
        lt.append(mark(e.c), (e.key ? "★ " : "") + e.t);
        const main = el("span");
        main.append(lt, el("span", `lcat c-${e.c}`, CAT[e.c].name), el("span", "lx", e.x));
        r.append(el("span", "ld", fmtRange(e)), main);
        r.addEventListener("click", () => openDetail(e.id));
        body.append(r);
      }
    }
    if (!n) body.append(el("p", "lempty", "No events match your filters."));
    $("list-note").textContent = `${n} events` + (filtersOn() ? " (using the filters at the top of the page)." : ". Use the filters at the top of the page to narrow the list.");
  }

  // ------------------------------------------------------------------
  // Dialogs
  // ------------------------------------------------------------------
  function openDlg(d) {
    for (const o of document.querySelectorAll("dialog[open]")) if (o !== d) o.close();
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  for (const b of document.querySelectorAll("[data-close]")) b.addEventListener("click", () => $(b.dataset.close).close());
  for (const d of document.querySelectorAll("dialog")) {
    d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); });
  }

  function eventRow(e, showStar) {
    const li = el("li");
    const b = el("button");
    b.append(el("span", "md", fmtShort(e.d)), mark(e.c));
    if (showStar && e.key) b.append(el("span", "st", "★"));
    b.append(el("span", null, e.t));
    b.addEventListener("click", () => openDetail(e.id));
    li.append(b);
    return li;
  }

  // Event details
  const detail = $("detail");
  function navList() { return shown.length ? shown : EVENTS; }
  function openDetail(id) {
    const e = BY_ID.get(id);
    if (!e) return;
    S.sel = id;
    for (const n of inner.querySelectorAll(".sel")) n.classList.remove("sel");
    const node = evNodes.get(id);
    if (node) node.classList.add("sel");

    const tags = $("d-tags");
    tags.replaceChildren();
    const ct = el("span", `tag c-${e.c}`);
    ct.append(mark(e.c), `${CAT[e.c].icon} ${CAT[e.c].name}`);
    ct.title = CAT[e.c].desc;
    const et = el("button", "tag era", `${e.era.i + 1}. ${e.era.short}`);
    et.style.setProperty("--e", e.era.color);
    et.title = "Open the overview of this era";
    et.addEventListener("click", () => openEra(e.era.i));
    tags.append(ct, et);
    if (e.key) tags.append(el("span", "tag key", "★ Turning point"));

    $("d-title").textContent = e.t;
    $("d-when").textContent = fmtRange(e);
    $("d-desc").textContent = e.x;
    $("d-why").textContent = e.why;

    const facts = $("d-facts");
    facts.replaceChildren();
    const fact = (k, v) => facts.append(el("dt", null, k), el("dd", null, v));
    if (e.who) fact("Key people", e.who);
    fact("President", `${e.pres.name} (${e.pres.party.split(" (")[0]})`);
    fact("Era", `${e.era.name}, ${eraYears(e.era)}`);

    const tp = $("d-topics");
    tp.replaceChildren();
    for (const t of e.tg) {
      const b = el("button", "tag", TOPIC[t]);
      b.title = "Show only events about this topic";
      b.addEventListener("click", () => { S.topic = t; detail.close(); refilter(); });
      tp.append(b);
    }

    // At about the same time, in the other two categories
    const mw = $("d-meanwhile");
    mw.replaceChildren();
    const near = [];
    for (const c of U.CATS) {
      if (c.id === e.c) continue;
      EVENTS.filter((x) => x.c === c.id && Math.abs(x.t0 - e.t0) <= 2)
        .sort((a, b) => Math.abs(a.t0 - e.t0) - Math.abs(b.t0 - e.t0))
        .slice(0, 2).forEach((x) => near.push(x));
    }
    if (near.length) {
      mw.append(el("h3", null, "At about the same time"));
      near.sort((a, b) => a.t0 - b.t0);
      for (const x of near) {
        const b = el("button", "mrow");
        b.append(el("span", "md", fmtShort(x.d)), mark(x.c), el("span", null, x.t));
        b.addEventListener("click", () => openDetail(x.id));
        mw.append(b);
      }
    }

    const list = navList();
    let i = list.indexOf(e);
    const pool = i >= 0 ? list : EVENTS;
    if (i < 0) i = EVENTS.indexOf(e);
    const prev = pool[i - 1], next = pool[i + 1];
    $("d-prev").disabled = !prev;
    $("d-next").disabled = !next;
    $("d-prev").dataset.id = prev ? prev.id : "";
    $("d-next").dataset.id = next ? next.id : "";
    $("d-prev").title = prev ? prev.t : "";
    $("d-next").title = next ? next.t : "";

    const go = $("d-go");
    const app = e.go || (e.era.go && e.era.go[0]);
    go.hidden = !app;
    if (app) { go.href = `../${app}/`; go.textContent = `Explore more: ${U.APPS[app]} →`; }

    if (S.view === "tl") revealOnTimeline(e, false);
    openDlg(detail);
    history.replaceState(null, "", "#" + e.id);
  }
  $("d-prev").addEventListener("click", (ev) => { if (ev.currentTarget.dataset.id) openDetail(ev.currentTarget.dataset.id); });
  $("d-next").addEventListener("click", (ev) => { if (ev.currentTarget.dataset.id) openDetail(ev.currentTarget.dataset.id); });
  detail.addEventListener("keydown", (ev) => {
    if (ev.target.tagName === "SELECT" || ev.target.tagName === "INPUT") return;
    if (ev.key === "ArrowLeft") { ev.preventDefault(); $("d-prev").click(); }
    if (ev.key === "ArrowRight") { ev.preventDefault(); $("d-next").click(); }
  });
  detail.addEventListener("close", () => {
    history.replaceState(null, "", location.pathname + location.search);
    const n = S.sel && evNodes.get(S.sel);
    if (n && S.view === "tl") n.focus({ preventScroll: true });
  });

  function revealOnTimeline(e, flash) {
    const x = X(e.t0);
    if (x < scroller.scrollLeft + 40 || x > scroller.scrollLeft + scroller.clientWidth - 120) centerOn(e.t0, false);
    const n = evNodes.get(e.id);
    if (n && flash) { n.classList.remove("flash"); void n.offsetWidth; n.classList.add("flash"); }
  }

  // Era overview
  const eraDlg = $("era-dlg");
  let curEra = 0;
  function census(e) {
    const y0 = +e.start.slice(0, 4), y1 = +e.end.slice(0, 4);
    return U.CENSUS.find(([y]) => y >= y0 && y < y1) || U.CENSUS.filter(([y]) => y <= y0).pop();
  }
  const statesAt = (t) => 36 + U.STATES.filter(([d]) => frac(d) <= t).length;
  function openEra(i) {
    const e = ERAS[i];
    curEra = i;
    eraDlg.style.setProperty("--e", e.color);
    $("e-dates").textContent = `Era ${i + 1} of ${ERAS.length} · ${fmt(e.start === "1865-01-01" ? "1865" : e.start)} – ${e.end === "2027-01-01" ? "today" : fmt(e.end)}`;
    $("e-title").textContent = e.name;
    $("e-summary").textContent = e.summary;

    const evs = EVENTS.filter((x) => x.era === e);
    const stats = $("e-stats");
    stats.replaceChildren();
    const stat = (big, small) => { const d = el("div"); d.append(el("b", null, big), small); stats.append(d); };
    const yrs = Math.round(e.t1 - e.t0);
    stat(yrs < 1 ? "<1" : String(yrs), yrs === 1 ? " year" : " years");
    stat(String(evs.length), " events on this timeline");
    const s0 = statesAt(e.t0), s1 = statesAt(Math.min(e.t1, 2026.9));
    stat(s0 === s1 ? String(s0) : `${s0} → ${s1}`, " states");
    const c = census(e);
    if (c) stat(c[1], ` people (${c[0]} census)`);

    const th = $("e-themes");
    th.replaceChildren(...e.themes.map((t) => el("li", null, t)));
    const q = $("e-questions");
    q.replaceChildren(...e.questions.map((t) => el("li", null, t)));
    $("e-presidents").textContent = PRES.filter((p) => p.t1 > e.t0 + 0.01 && p.t0 < e.t1 - 0.01).map((p) => p.name).join(" · ");

    const list = $("e-events");
    list.replaceChildren();
    for (const x of evs.filter((x) => x.key)) list.append(eventRow(x, true));
    const all = el("li");
    const allB = el("button", null, `See all ${evs.length} events from this era in the list →`);
    allB.addEventListener("click", () => { eraDlg.close(); S.listEra = String(i); setView("list"); renderList(); });
    all.append(allB);
    list.append(all);

    const go = $("e-go");
    go.replaceChildren();
    if (e.go && e.go.length) {
      const p = el("p");
      p.append(el("b", null, "Explore this era more on this site: "));
      e.go.forEach((g, k) => {
        if (k) p.append(" · ");
        const a = el("a", null, U.APPS[g]);
        a.href = `../${g}/`;
        p.append(a);
      });
      go.append(p);
    }
    $("e-prev").disabled = i === 0;
    $("e-next").disabled = i === ERAS.length - 1;
    openDlg(eraDlg);
  }
  $("e-prev").addEventListener("click", () => openEra(curEra - 1));
  $("e-next").addEventListener("click", () => openEra(curEra + 1));
  $("e-show").addEventListener("click", () => { eraDlg.close(); setView("tl"); const e = ERAS[curEra]; fitRange(e.t0, e.t1); });

  // President overview
  const presDlg = $("pres-dlg");
  let curPres = 0;
  function openPres(i) {
    const p = PRES[i];
    curPres = i;
    $("p-num").textContent = `${ordinal(p.n)} president · ${p.party}`;
    $("p-title").textContent = p.name;
    const t1 = p.end ? frac(p.end) : null;
    const len = t1 ? yearsBetween(frac(p.start), t1).replace("about ", "") : null;
    $("p-info").textContent = `In office ${fmt(p.start)} – ${p.end ? fmt(p.end) : "present"}` + (len ? ` (${len})` : "") + "." + (p.note ? ` ${p.note}.` : "");
    const list = $("p-events");
    list.replaceChildren();
    const evs = EVENTS.filter((e) => e.pres === p);
    for (const e of evs) list.append(eventRow(e, true));
    if (!evs.length) list.append(el("li", "muted", p.n === 16 ? "Lincoln's presidency before 1865 is not on this timeline." : "No events from this presidency are on the timeline."));
    openDlg(presDlg);
  }
  $("p-show").addEventListener("click", () => { presDlg.close(); setView("tl"); const p = PRES[curPres]; fitRange(p.t0, p.t1); });

  // Filters panel (folds away on small screens)
  $("btn-filters").addEventListener("click", () => {
    const tb = document.querySelector(".toolbar");
    const open = !tb.classList.contains("open");
    tb.classList.toggle("open", open);
    $("btn-filters").setAttribute("aria-expanded", String(open));
  });

  // Help
  const legend = $("help-legend");
  for (const c of U.CATS) {
    const d = el("div");
    d.append(mark(c.id));
    const t = el("span");
    t.append(el("b", null, `${c.icon} ${c.name}: `), c.desc);
    d.append(t);
    legend.append(d);
  }
  $("btn-help").addEventListener("click", () => openDlg($("help")));

  // Theme (not saved)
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

  // ------------------------------------------------------------------
  // Search
  // ------------------------------------------------------------------
  const search = $("search"), results = $("search-results");
  let hits = [], active = -1;
  function doSearch() {
    const q = search.value.trim().toLowerCase();
    results.replaceChildren();
    active = -1;
    if (q.length < 2) { results.hidden = true; search.setAttribute("aria-expanded", "false"); return; }
    const words = q.split(/\s+/);
    hits = EVENTS.filter((e) => words.every((w) => e.hay.includes(w)))
      .map((e) => ({ e, s: (e.t.toLowerCase().includes(q) ? 0 : 2) + (e.key ? 0 : 1) }))
      .sort((a, b) => a.s - b.s || a.e.t0 - b.e.t0).slice(0, 14).map((h) => h.e);
    if (!hits.length) results.append(el("li", "none", "No events found."));
    hits.forEach((e, i) => {
      const li = el("li");
      const b = el("button");
      b.id = "sr-" + i;
      b.append(el("span", "rdate", fmtShort(e.d)), mark(e.c), el("span", null, e.t));
      b.addEventListener("mousedown", (ev) => ev.preventDefault());
      b.addEventListener("click", () => chooseHit(e));
      li.append(b);
      results.append(li);
    });
    results.hidden = false;
    search.setAttribute("aria-expanded", "true");
  }
  function chooseHit(e) {
    results.hidden = true;
    search.setAttribute("aria-expanded", "false");
    if (S.view === "tl") revealOnTimeline(e, true);
    openDetail(e.id);
  }
  search.addEventListener("input", doSearch);
  search.addEventListener("focus", doSearch);
  search.addEventListener("blur", () => setTimeout(() => { results.hidden = true; search.setAttribute("aria-expanded", "false"); }, 120));
  search.addEventListener("keydown", (ev) => {
    const btns = results.querySelectorAll("button");
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      if (!btns.length) return;
      ev.preventDefault();
      active = (active + (ev.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length;
      btns.forEach((b, i) => b.classList.toggle("active", i === active));
      search.setAttribute("aria-activedescendant", btns[active].id);
    } else if (ev.key === "Enter") {
      if (hits.length) chooseHit(hits[Math.max(0, active)]);
    } else if (ev.key === "Escape") {
      search.value = "";
      doSearch();
    }
  });

  // ------------------------------------------------------------------
  // Quiz (score kept in memory only)
  // ------------------------------------------------------------------
  const quiz = $("quiz"), qEra = $("q-era");
  const Q = { mode: "first", right: 0, total: 0, streak: 0, answered: false };
  qEra.append(new Option("All eras (key events)", ""));
  ERAS.forEach((e) => qEra.append(new Option(`${e.i + 1}. ${e.name}`, String(e.i))));
  qEra.addEventListener("change", newQuestion);
  for (const [id, mode] of [["q-mode-first", "first"], ["q-mode-era", "era"]]) {
    $(id).addEventListener("click", () => {
      Q.mode = mode;
      $("q-mode-first").setAttribute("aria-pressed", String(mode === "first"));
      $("q-mode-era").setAttribute("aria-pressed", String(mode === "era"));
      newQuestion();
    });
  }
  $("btn-quiz").addEventListener("click", () => { openDlg(quiz); newQuestion(); });
  $("q-next").addEventListener("click", newQuestion);

  function score() {
    $("q-score").textContent = Q.total ? `Score: ${Q.right} / ${Q.total}` + (Q.streak >= 3 ? ` · 🔥 ${Q.streak} in a row` : "") : "";
  }
  function readLink(e) {
    const b = el("button", null, e.t);
    b.addEventListener("click", () => openDetail(e.id));
    return b;
  }
  function newQuestion() {
    Q.answered = false;
    const choices = $("q-choices"), result = $("q-result"), prompt = $("q-prompt");
    choices.replaceChildren();
    result.replaceChildren();
    prompt.replaceChildren();
    qEra.hidden = Q.mode === "era";
    $("q-era").previousElementSibling.hidden = Q.mode === "era";
    $("q-next").hidden = true;
    score();
    if (Q.mode === "first") {
      const pool = qEra.value === "" ? EVENTS.filter((e) => e.key) : EVENTS.filter((e) => e.era === ERAS[+qEra.value]);
      const gap = qEra.value === "" ? 2 : 0.1;
      let a, b, tries = 0;
      do { a = pick(pool); b = pick(pool); tries++; } while ((a === b || Math.abs(a.t0 - b.t0) < gap) && tries < 200);
      if (a === b) { prompt.textContent = "Not enough events here for a question. Choose another era."; return; }
      prompt.textContent = "Which of these happened first?";
      const pair = shuffle([a, b]);
      for (const e of pair) {
        const btn = el("button", "qchoice");
        btn.append(mark(e.c), el("span", null, e.t));
        const dd = el("span", "qd");
        btn.append(dd);
        btn.addEventListener("click", () => {
          if (Q.answered) return;
          Q.answered = true;
          const first = a.t0 < b.t0 ? a : b, second = first === a ? b : a;
          const ok = e === first;
          answer(ok);
          choices.querySelectorAll(".qchoice").forEach((c, k) => {
            c.disabled = true;
            c.querySelector(".qd").textContent = fmtRange(pair[k]);
            c.classList.add(pair[k] === first ? "right" : "wrong");
          });
          result.append((ok ? "✅ Correct! " : "❌ Not quite. ") + `"${first.t}" came first, ${yearsBetween(first.t0, second.t0)} earlier. Read about: `, readLink(first), " · ", readLink(second));
        });
        choices.append(btn);
      }
    } else {
      const e = pick(EVENTS);
      prompt.append("Which era did this happen in?", el("span", "qx", e.t));
      const near = ERAS.filter((x) => x !== e.era && Math.abs(x.i - e.era.i) <= 3);
      const opts = shuffle([e.era].concat(shuffle(near).slice(0, 3))).sort((x, y) => x.i - y.i);
      for (const era of opts) {
        const btn = el("button", "qchoice");
        btn.style.setProperty("--e", era.color);
        btn.append(el("span", "eswatch"), el("span", null, era.name));
        const dd = el("span", "qd");
        btn.append(dd);
        btn.addEventListener("click", () => {
          if (Q.answered) return;
          Q.answered = true;
          const ok = era === e.era;
          answer(ok);
          choices.querySelectorAll(".qchoice").forEach((c, k) => {
            c.disabled = true;
            c.querySelector(".qd").textContent = eraYears(opts[k]);
            if (opts[k] === e.era) c.classList.add("right");
            else if (opts[k] === era) c.classList.add("wrong");
          });
          result.append((ok ? "✅ Correct! " : "❌ Not quite. ") + `It happened ${e.end ? "" : parts(e.d).d ? "on " : "in "}${fmtRange(e)}, during ${e.era.name}. Read about: `, readLink(e));
        });
        choices.append(btn);
      }
    }
  }
  function answer(ok) {
    Q.total++;
    if (ok) { Q.right++; Q.streak++; } else Q.streak = 0;
    score();
    $("q-next").hidden = false;
    $("q-next").focus();
  }

  // ------------------------------------------------------------------
  // Start
  // ------------------------------------------------------------------
  $("total").textContent = String(EVENTS.length);
  const w = scroller.clientWidth;
  S.ppy = ZOOMS.slice().reverse().find((p) => p <= w / 28) || ZOOMS[0];
  buildOverview();
  render();
  scroller.scrollLeft = 0;
  S.lastCenter = centerYear();
  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h && BY_ID.has(h) && !(detail.open && S.sel === h)) { if (S.view === "tl") revealOnTimeline(BY_ID.get(h), true); openDetail(h); }
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
