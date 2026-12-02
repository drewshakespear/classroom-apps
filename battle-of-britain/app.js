/* Battle of Britain Simulation — the Dowding System.
   Runs entirely in the browser: no database, no storage, no network requests.
   All text is added with textContent (never innerHTML). */
(function () {
  "use strict";
  var D = window.BOB;
  var main = document.getElementById("main");
  var SVGNS = "http://www.w3.org/2000/svg";
  var MAX_RAIDS = 10;
  var NOTE_MAX = 150;
  var STAGES = [
    ["card", "Raid card"], ["filter", "Filter Room"], ["group", "Group 11 HQ"], ["sector", "Sector Station"], ["battle", "Squadrons"]
  ];
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function newRaid() {
    return {
      card: null, stage: "card", obsShown: false,
      filter: { threat: 0, reasons: [], passed: [], note: "" },
      group: { sectors: [], checked: false, passed: [], note: "" },
      sector: { squadrons: [], passed: [], note: "" },
      battle: { raf: [], lw: [], tb: [], winner: null }
    };
  }
  var state = { view: "briefing", raidIdx: 0, total: 4, raids: [newRaid()], used: {}, briefSel: "hq", rolling: false };
  function total() { return state.total; }

  /* ---------- helpers ---------- */
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    setAttrs(e, attrs);
    add(e, kids);
    return e;
  }
  function s(tag, attrs, kids) {
    var e = document.createElementNS(SVGNS, tag);
    setAttrs(e, attrs);
    add(e, kids);
    return e;
  }
  function setAttrs(e, attrs) {
    if (!attrs) return;
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") e.setAttribute("class", v);
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : String(v));
    });
  }
  function add(e, kids) {
    if (kids == null) return;
    if (!Array.isArray(kids)) kids = [kids];
    kids.forEach(function (c) {
      if (c == null || c === false) return;
      e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
  }
  function d6() {
    var a = new Uint32Array(1);
    window.crypto.getRandomValues(a);
    return (a[0] % 6) + 1;
  }
  function sum(a) { return a.reduce(function (t, n) { return t + n; }, 0); }
  function fact(card, id) { return card.facts.filter(function (f) { return f.id === id; })[0]; }
  function raid() { return state.raids[state.raidIdx]; }
  function rafDice(n) { return n <= 2 ? 1 : n <= 4 ? 2 : n <= 6 ? 3 : 4; }
  function lwDice(a) { return a < 50 ? 1 : a < 100 ? 2 : a < 150 ? 3 : 4; }
  function sectorLabel(k) { return k + " (" + D.sectors[k].name + ")"; }
  function sq(id) { return D.squadrons[id]; }
  function inCombatFor(id, raidIdx) { return state.used[id] === raidIdx - 1; }
  function eligibleSectors(r) {
    var set = {};
    r.group.sectors.forEach(function (k) { set[k] = 1; D.adjacent[k].forEach(function (a) { set[a] = 1; }); });
    return Object.keys(set);
  }
  function threatName(t) { return ["", "Low threat", "Medium threat", "High threat"][t] || ""; }
  function factList(card, ids) { return ids.map(function (id) { return fact(card, id).text; }); }
  function passedText(card, part) {
    var items = factList(card, part.passed);
    var t = items.join("; ");
    if (part.note) t += (t ? ". Note: " : "Note: ") + part.note;
    return t || "—";
  }
  function battleWinner(b) {
    var r = sum(b.raf), l = sum(b.lw);
    if (!b.raf.length || !b.lw.length) return null;
    if (r !== l) return r > l ? "raf" : "lw";
    for (var i = 0; i < b.tb.length; i++) if (b.tb[i][0] !== b.tb[i][1]) return b.tb[i][0] > b.tb[i][1] ? "raf" : "lw";
    return "tie";
  }
  function completedRaids() { return state.raids.filter(function (r) { return r.battle.winner && r.battle.winner !== "tie"; }); }
  function started() { return state.raids.some(function (r) { return r.card; }); }

  /* ---------- navigation ---------- */
  function go(view) {
    state.view = view;
    render();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  function setStage(stage) {
    raid().stage = stage;
    render();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll("[data-go]").forEach(function (b) {
    b.addEventListener("click", function () { go(b.getAttribute("data-go")); });
  });
  document.getElementById("themeBtn").addEventListener("click", function () {
    var root = document.documentElement;
    var dark = root.getAttribute("data-theme") ? root.getAttribute("data-theme") === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "light" : "dark");
  });
  window.addEventListener("beforeunload", function (e) {
    if (started()) { e.preventDefault(); e.returnValue = ""; }
  });

  function render() {
    document.querySelectorAll("[data-go]").forEach(function (b) {
      if (b.getAttribute("data-go") === state.view) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    main.textContent = "";
    if (state.view === "briefing") renderBriefing();
    else if (state.view === "report") renderReport();
    else renderOps();
  }

  /* ---------- briefing ---------- */
  function renderBriefing() {
    var intro = el("section", { class: "card" }, [
      el("div", { class: "kicker", text: "Summer 1940 · RAF Fighter Command" }),
      el("h1", { text: "Battle of Britain Simulation: The Dowding System" }),
      el("p", { text: "The Luftwaffe is attacking southern England. In this activity you take control of each part of the Dowding System, the chain of radar, observers, headquarters and fighter squadrons that let the RAF meet each raid in the right place at the right time." }),
      el("p", { text: "You choose how many raids to fight (1 to " + MAX_RAIDS + "), and each Raid Information Card is randomly generated. For each raid you'll act as the Filter Room, Group 11 HQ, the Sector Station(s) and finally the fighter squadrons, and the app builds your Raid Reports as you go." }),
      el("div", { class: "btn-row" }, [
        el("button", { class: "btn primary", type: "button", text: started() ? "Continue operations →" : "Start the simulation →", onclick: function () { go("raid"); } })
      ])
    ]);

    var nodes = {};
    D.components.forEach(function (c) {
      nodes[c.key] = el("button", {
        class: "node", type: "button", "aria-pressed": state.briefSel === c.key ? "true" : "false",
        onclick: function () { state.briefSel = c.key; render(); }
      }, [el("b", { text: c.title }), c.role ? el("span", { class: "tag role", text: "You play this: " + c.role }) : el("span", { class: "tag", text: "Sends reports" })]);
    });
    var down = function () { return el("div", { class: "arrow-down", "aria-hidden": "true", text: "▼" }); };
    var flow = el("div", { class: "flow", role: "group", "aria-label": "Dowding System diagram. Choose a part to learn about it." }, [
      el("div", { class: "flow-row" }, [nodes.radar, nodes.observer]), down(),
      nodes.hq, down(), nodes.group, down(), nodes.sector, down(), nodes.squadron
    ]);
    var sel = D.components.filter(function (c) { return c.key === state.briefSel; })[0];
    var detail = el("div", { class: "card", "aria-live": "polite" }, [
      el("div", { class: "kicker", text: "Key component" }),
      el("h2", { text: sel.title }),
      el("p", { text: sel.text }),
      sel.role ? el("p", { class: "notice", text: "In the simulation this is " + sel.role + "." }) : null,
      el("h3", { text: "Steps in the Dowding System" }),
      el("ol", { class: "steps-list small" }, [
        el("li", { text: "Detection: Chain Home radar spots raids over the Channel and North Sea." }),
        el("li", { text: "Tracking: the Observer Corps follows raids by sight once they cross the coast." }),
        el("li", { text: "Data transmission: reports go by telephone to the Filter Room at Bentley Priory." }),
        el("li", { text: "Filtering: plotters map raids and sort out conflicting reports into one picture." }),
        el("li", { text: "Command: Group HQ assigns each raid to Sector stations." }),
        el("li", { text: "Sector control: controllers check the tote board, scramble squadrons and guide pilots by radio." })
      ])
    ]);
    var hero = el("section", { class: "hero" }, [el("div", { class: "card" }, [el("h2", { text: "The Dowding System" }), el("p", { class: "muted small", text: "Choose a part of the system." }), flow]), detail]);

    var rules = el("section", { class: "card rules" }, [
      el("h2", { text: "Rules of the simulation" }),
      el("ol", { class: "steps-list" }, [
        el("li", { text: "Filter Room: read the Chain Home Radar and Observer Corps reports, rate the threat (1 low, 2 medium, 3 high) and choose what to pass to Group 11 HQ." }),
        el("li", { text: "Group 11 HQ: use the map to decide which Sector(s) the raid is heading for, then choose what to pass to them." }),
        el("li", { text: "Sector Station: scramble squadrons that are Available on the tote board. You may only use squadrons in a notified sector or a sector next to it (up to 8)." }),
        el("li", { text: "Squadrons: roll dice for both sides. The side with the higher total wins the battle." })
      ]),
      el("table", null, [
        el("thead", null, el("tr", null, [el("th", { text: "British forces" }), el("th", { text: "Dice" }), el("th", { text: "German forces" }), el("th", { text: "Dice" })])),
        el("tbody", null, [
          ["1–2 squadrons", "1", "0–50 aircraft", "1"], ["3–4 squadrons", "2", "50–100 aircraft", "2"],
          ["5–6 squadrons", "3", "100–150 aircraft", "3"], ["7–8 squadrons", "4", "150+ aircraft", "4"]
        ].map(function (r) { return el("tr", null, r.map(function (c) { return el("td", { text: c }); })); }))
      ]),
      el("p", { class: "small muted", style: "margin-top:10px", text: "Tote board: squadrons you send up are marked “In Combat” for the next raid, then return to “Available” for the raid after that. If both sides roll the same total, each side rolls one tie-breaker die." })
    ]);
    add(main, [intro, hero, rules]);
  }

  /* ---------- operations ---------- */
  function renderOps() {
    if (state.raidIdx >= total()) {
      add(main, el("section", { class: "card" }, [
        el("h1", { text: "All " + total() + " raid" + (total() === 1 ? "" : "s") + " complete" }),
        el("p", { text: "Your Raid Reports and Battle Reports are ready." }),
        el("div", { class: "btn-row" }, el("button", { class: "btn primary", type: "button", text: "See my Raid Reports →", onclick: function () { go("report"); } }))
      ]));
      return;
    }
    var r = raid();
    var progress = el("div", { class: "progress", "aria-label": "Raids" });
    for (var i = 0; i < total(); i++) {
      var cls = i < state.raidIdx ? "pill done" : i === state.raidIdx ? "pill now" : "pill";
      var txt = "Raid " + (i + 1) + (state.raids[i] && state.raids[i].card && state.raids[i].card.n ? " · Card #" + state.raids[i].card.n : "");
      add(progress, el("span", { class: cls, text: (i < state.raidIdx ? "✓ " : "") + txt, "aria-current": i === state.raidIdx ? "step" : null }));
    }
    var chain = el("div", { class: "chain", "aria-label": "Stages of this raid" });
    var stageIdx = STAGES.map(function (x) { return x[0]; }).indexOf(r.stage);
    STAGES.forEach(function (st, idx) {
      if (idx) add(chain, el("span", { class: "sep", "aria-hidden": "true", text: "→" }));
      add(chain, el("span", { class: "st" + (idx === stageIdx ? " now" : idx < stageIdx ? " done" : ""), text: st[1] }));
    });

    var panel = el("div", { class: "card" });
    var mapOpts = { plots: "none" };
    var card = r.card;
    if (r.stage === "card") stageCard(panel, r);
    else if (r.stage === "filter") { stageFilter(panel, r, card); mapOpts = { card: card, plots: r.obsShown ? "all" : "radar" }; }
    else if (r.stage === "group") { stageGroup(panel, r, card); mapOpts = { card: card, plots: "all", picked: r.group.sectors, best: r.group.checked ? card.best : [], clickable: toggleSector }; }
    else if (r.stage === "sector") { stageSector(panel, r, card); mapOpts = { card: card, plots: "all", picked: r.group.sectors, eligible: eligibleSectors(r), active: activeAirfields(r) }; }
    else if (r.stage === "battle") { stageBattle(panel, r, card); mapOpts = { card: card, plots: "all", picked: r.group.sectors, active: activeAirfields(r) }; }

    var mapcol = el("div", { class: "mapcol" }, [
      el("div", { class: "card map-card" }, [buildMap(mapOpts), legend(mapOpts)]),
      r.stage !== "sector" ? el("div", { class: "card" }, el("details", { class: "tote-box" }, [el("summary", { text: "Squadron Tote Board" }), toteTable(false)])) : null
    ]);
    add(main, [progress, chain, el("div", { class: "ops" + (r.stage === "card" ? " ops-card" : "") }, [panel, mapcol])]);
  }

  function roleHead(n, title, from, to) {
    return el("div", { class: "role-head" }, [
      el("div", { class: "badge", text: String(n), "aria-hidden": "true" }),
      el("div", null, [
        el("div", { class: "kicker", text: "Raid " + (state.raidIdx + 1) + " · Step " + n + " · Acting as" }),
        el("h2", { text: title }),
        el("div", { class: "io", text: "Receive information from: " + from + (to ? "  ·  Give information to: " + to : "") })
      ])
    ]);
  }

  function stageCard(panel, r) {
    var usedCards = state.raids.slice(0, state.raidIdx).map(function (x) { return x.card && x.card.n; });
    function pick(card) { r.card = card; setStage("filter"); }
    var first = state.raidIdx === 0;
    var countCtl = null;
    if (first) {
      var setTotal = function (n) { state.total = Math.max(1, Math.min(MAX_RAIDS, n)); render(); };
      countCtl = el("div", { class: "field" }, [
        el("span", { class: "label", id: "countLbl", text: "How many raids do you want to fight?" }),
        el("div", { class: "stepper", role: "group", "aria-labelledby": "countLbl" }, [
          el("button", { class: "btn", type: "button", text: "−", "aria-label": "Fewer raids", disabled: state.total <= 1, onclick: function () { setTotal(state.total - 1); } }),
          el("output", { class: "count", "aria-live": "polite", text: String(state.total) }),
          el("button", { class: "btn", type: "button", text: "+", "aria-label": "More raids", disabled: state.total >= MAX_RAIDS, onclick: function () { setTotal(state.total + 1); } })
        ]),
        el("p", { class: "hint", style: "margin-top:6px", text: "Pick 1 to " + MAX_RAIDS + ". Your teacher may tell you how many to do. You can change this until you start Raid 1." })
      ]);
    }
    add(panel, [
      el("div", { class: "kicker", text: "Raid " + (state.raidIdx + 1) + " of " + total() }),
      el("h2", { text: first ? "Prepare for the first raid" : "A new raid is coming" }),
      countCtl,
      el("p", { class: "muted", style: "margin-top:14px", text: "Chain Home has picked up a new plot. Generate a Raid Information Card to begin." }),
      el("div", { class: "btn-row" }, el("button", {
        class: "btn primary", type: "button", text: "🎲 Generate a random raid card",
        onclick: function () { pick(D.generateCard()); }
      })),
      el("details", { class: "small", style: "margin-top:18px" }, [
        el("summary", { text: "Using a paper card from your teacher instead?" }),
        el("div", { class: "card-pick", style: "margin-top:10px" }, D.cards.map(function (c) {
          var done = usedCards.indexOf(c.n) >= 0;
          return el("button", { type: "button", disabled: done, onclick: function () { pick(c); } },
            ["Card #" + c.n, el("small", { text: done ? "Already used" : "Handout card" })]);
        }))
      ])
    ]);
  }

  function chip(text, cat, checked, onchange, disabled) {
    return el("label", { class: "chip" + (disabled ? " disabled" : "") }, [
      el("input", { type: "checkbox", checked: checked, disabled: disabled, onchange: onchange }),
      el("span", { class: "box", "aria-hidden": "true" }),
      cat ? el("span", { class: "cat", text: cat }) : null,
      el("span", { text: text })
    ]);
  }
  function factChips(card, ids, part, lockedIds) {
    return el("div", { class: "chips" }, ids.map(function (id) {
      var f = fact(card, id);
      var locked = lockedIds && lockedIds.indexOf(id) >= 0;
      return chip(f.text, D.factCats[f.cat], part.passed.indexOf(id) >= 0, function (e) {
        if (e.target.checked) { if (part.passed.indexOf(id) < 0) part.passed.push(id); }
        else part.passed = part.passed.filter(function (x) { return x !== id; });
        // keep the original order of facts
        part.passed.sort(function (a, b) { return ids.indexOf(a) - ids.indexOf(b); });
        render();
      }, locked);
    }));
  }
  function noteField(part, label) {
    var counter = el("div", { class: "counter", text: part.note.length + " / " + NOTE_MAX });
    var ta = el("textarea", { maxlength: NOTE_MAX, "aria-label": label, placeholder: "Optional: add a short order or instruction (no names)." });
    ta.value = part.note;
    ta.addEventListener("input", function () {
      part.note = ta.value.slice(0, NOTE_MAX);
      counter.textContent = part.note.length + " / " + NOTE_MAX;
    });
    return el("div", null, [ta, counter]);
  }
  function teleprinter(from, lines, note, extra) {
    return el("div", { class: "teleprinter", role: "note" }, [
      el("div", { class: "from", text: "MESSAGE FROM: " + from }),
      extra || null,
      lines.length ? el("ul", null, lines.map(function (t) { return el("li", { text: t }); })) : el("div", { text: "(no details were passed on)" }),
      note ? el("div", { text: "NOTE: " + note }) : null
    ]);
  }
  function navRow(backTo, nextLabel, canNext, onNext, missing) {
    return el("div", null, [
      !canNext && missing ? el("p", { class: "small muted", style: "margin-top:12px", text: "To continue: " + missing }) : null,
      el("div", { class: "btn-row" }, [
        backTo ? el("button", { class: "btn", type: "button", text: "← Back", onclick: function () { setStage(backTo); } }) : null,
        el("span", { class: "spacer" }),
        el("button", { class: "btn primary", type: "button", text: nextLabel, disabled: !canNext, onclick: onNext })
      ])
    ]);
  }

  function stageFilter(panel, r, card) {
    var f = r.filter;
    var obsIds = card.facts.filter(function (x) { return x.src === "observer"; }).map(function (x) { return x.id; });
    var missing = [];
    if (!r.obsShown) missing.push("receive the Observer Corps report");
    if (!f.threat) missing.push("rate the threat");
    if (!f.passed.length) missing.push("choose at least one piece of information to pass on");
    add(panel, [
      roleHead(1, "RAF Fighter Command HQ – Filter Room", "Chain Home Radar and Observer Corps", "Group 11 HQ"),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Information Received – " + card.label }),
        el("div", { class: "report-slip" }, [el("div", { class: "kicker", text: "Chain Home Radar data" }), el("div", { text: card.radar })]),
        r.obsShown
          ? el("div", { class: "report-slip obs" }, [el("div", { class: "kicker", text: "Observer Corps report" }), el("div", { text: card.observer })])
          : el("button", { class: "btn", type: "button", text: "☎ Receive the Observer Corps report", onclick: function () { r.obsShown = true; render(); } })
      ]),
      el("div", { class: "field" }, [
        el("span", { class: "label", id: "threatLbl", text: "Threat Analysis" }),
        el("p", { class: "hint", text: "How big a threat is this raid? 1 = low, 2 = medium, 3 = high." }),
        el("div", { class: "threat", role: "group", "aria-labelledby": "threatLbl" }, [1, 2, 3].map(function (v) {
          return el("button", { type: "button", "data-v": v, "aria-pressed": f.threat === v ? "true" : "false", onclick: function () { f.threat = v; render(); } },
            [el("b", { text: String(v) }), threatName(v)]);
        })),
        el("p", { class: "hint", style: "margin-top:10px", text: "Why? (choose any that apply)" }),
        el("div", { class: "chips" }, D.threatReasons.map(function (t) {
          return chip(t, null, f.reasons.indexOf(t) >= 0, function (e) {
            if (e.target.checked) f.reasons.push(t); else f.reasons = f.reasons.filter(function (x) { return x !== t; });
          });
        }))
      ]),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Information Passed to Group 11 HQ" }),
        el("p", { class: "hint", text: "Pick the critical facts Group 11 HQ needs. Only what you pass on will reach the next station!" }),
        factChips(card, card.facts.map(function (x) { return x.id; }), f, r.obsShown ? [] : obsIds),
        noteField(f, "Note to Group 11 HQ")
      ]),
      navRow("card", "Send to Group 11 HQ →", !missing.length, function () { setStage("group"); }, missing.join(", "))
    ]);
  }

  function toggleSector(k) {
    var g = raid().group;
    if (g.sectors.indexOf(k) >= 0) g.sectors = g.sectors.filter(function (x) { return x !== k; });
    else g.sectors.push(k);
    g.sectors.sort();
    g.checked = false;
    // drop squadrons that are no longer allowed
    var el2 = eligibleSectors(raid());
    raid().sector.squadrons = raid().sector.squadrons.filter(function (id) { return el2.indexOf(sq(id).sector) >= 0; });
    render();
  }

  function sectorFeedback(card, picked) {
    var missingBest = card.best.filter(function (k) { return picked.indexOf(k) < 0; });
    var far = picked.filter(function (k) { return card.best.indexOf(k) < 0 && card.ok.indexOf(k) < 0; });
    if (!picked.length) return null;
    if (!missingBest.length && !far.length) {
      return el("div", { class: "notice ok" }, "✓ Good plan. You've warned the sector(s) in the raid's path. The sector(s) in green on the map are where the raid is heading.");
    }
    var msgs = [];
    if (missingBest.length) msgs.push("At least one sector in the raid's path hasn't been warned. Look again at where the raid is heading on the map.");
    if (far.length) msgs.push("You've alerted sector(s) far from this raid: " + far.join(", ") + ". Their squadrons may be needed for the next raid.");
    return el("div", { class: "notice warn" }, msgs.join(" "));
  }

  function stageGroup(panel, r, card) {
    var g = r.group;
    var missing = [];
    if (!g.sectors.length) missing.push("choose at least one sector");
    if (!g.passed.length) missing.push("choose at least one piece of information to pass on");
    add(panel, [
      roleHead(2, "Group 11 HQ", "the Filter Room at RAF Fighter Command HQ", "Sector Station(s)"),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Information Received" }),
        teleprinter("FILTER ROOM, FIGHTER COMMAND HQ", factList(card, r.filter.passed), r.filter.note,
          el("div", { text: "THREAT LEVEL: " + r.filter.threat + " (" + threatName(r.filter.threat).toUpperCase() + ")" }))
      ]),
      el("div", { class: "field" }, [
        el("span", { class: "label", id: "secLbl", text: "Sector(s) to be Notified" }),
        el("p", { class: "hint", text: "Tap the sector(s) on the map, or use the buttons. Choose the sector(s) where the raid is headed." }),
        el("div", { class: "sector-btns", role: "group", "aria-labelledby": "secLbl" }, Object.keys(D.sectors).map(function (k) {
          return el("button", { type: "button", "aria-pressed": g.sectors.indexOf(k) >= 0 ? "true" : "false", onclick: function () { toggleSector(k); } },
            [el("b", { text: k }), D.sectors[k].name]);
        })),
        el("div", { class: "btn-row" }, el("button", { class: "btn", type: "button", text: "Check my plan", disabled: !g.sectors.length, onclick: function () { g.checked = true; render(); } })),
        g.checked ? sectorFeedback(card, g.sectors) : null
      ]),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Information Passed to Sector(s)" }),
        el("p", { class: "hint", text: "You can only pass on what the Filter Room sent you." }),
        factChips(card, r.filter.passed, g),
        noteField(g, "Note to Sector Stations")
      ]),
      navRow("filter", "Alert the Sector(s) →", !missing.length, function () {
        g.passed = g.passed.filter(function (id) { return r.filter.passed.indexOf(id) >= 0; });
        setStage("sector");
      }, missing.join(", "))
    ]);
  }

  function activeAirfields(r) {
    var set = {};
    r.sector.squadrons.forEach(function (id) { set[sq(id).airfield] = 1; });
    return Object.keys(set);
  }

  function toteTable(selectable) {
    var r = raid();
    var elig = selectable ? eligibleSectors(r) : null;
    var chosen = r.sector.squadrons;
    var tbody = el("tbody");
    D.squadrons.forEach(function (q) {
      var combat = inCombatFor(q.id, state.raidIdx);
      var scrambled = chosen.indexOf(q.id) >= 0 && r.battle.winner;
      var status = combat ? el("span", { class: "status combat", text: "In Combat" })
        : scrambled ? el("span", { class: "status combat", text: "Scrambled" })
        : el("span", { class: "status avail", text: "Available" });
      var cells = [];
      if (selectable) {
        var allowed = !combat && elig.indexOf(q.sector) >= 0;
        var isSel = chosen.indexOf(q.id) >= 0;
        var full = chosen.length >= 8 && !isSel;
        cells.push(el("td", null, el("input", {
          type: "checkbox", checked: isSel, disabled: !allowed || full,
          "aria-label": "Scramble " + q.name + " from " + q.airfield,
          onchange: function (e) {
            if (e.target.checked) { if (chosen.indexOf(q.id) < 0) chosen.push(q.id); }
            else r.sector.squadrons = chosen.filter(function (x) { return x !== q.id; });
            r.sector.squadrons.sort(function (a, b) { return a - b; });
            render();
          }
        })));
      }
      cells.push(el("td", { text: q.sector }), el("td", { text: q.name }), el("td", { text: q.airfield }), el("td", { text: q.type }), el("td", null, status));
      var cls = selectable ? (chosen.indexOf(q.id) >= 0 ? "sel" : (combat || elig.indexOf(q.sector) < 0) ? "blocked" : "") : "";
      add(tbody, el("tr", { class: cls || null }, cells));
    });
    var head = (selectable ? ["Use"] : []).concat(["Sector", "Squadron", "Airfield", "Aircraft", "Status"]);
    return el("div", { class: "tote-wrap" }, el("table", { class: "tote" }, [
      el("thead", null, el("tr", null, head.map(function (h) { return el("th", { scope: "col", text: h }); }))), tbody
    ]));
  }

  function stageSector(panel, r, card) {
    var sc = r.sector;
    var elig = eligibleSectors(r);
    var n = sc.squadrons.length;
    var missing = [];
    if (!n) missing.push("scramble at least one squadron");
    if (!sc.passed.length) missing.push("choose at least one piece of information to pass on");
    var locs = sc.squadrons.map(function (id) { return sq(id).name + " – " + sq(id).airfield; });
    add(panel, [
      roleHead(3, "Sector Station(s): " + r.group.sectors.map(sectorLabel).join(", "), "Group 11 HQ", "RAF Fighter Squadrons"),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Information Received" }),
        teleprinter("GROUP 11 HQ", factList(card, r.group.passed), r.group.note,
          el("div", { text: "SECTORS ALERTED: " + r.group.sectors.join(", ") }))
      ]),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Squadrons Activated" }),
        el("p", { class: "hint", text: "You may use Available squadrons in sector(s) " + r.group.sectors.join(", ") + " or a sector next to them (" + elig.join(", ") + "). Squadrons marked In Combat cannot fly this raid. Up to 8 squadrons." }),
        toteTable(true),
        el("p", { class: "notice", style: "margin-top:10px", text: n ? n + " squadron" + (n === 1 ? "" : "s") + " selected → the RAF will roll " + rafDice(n) + " " + (rafDice(n) === 1 ? "die" : "dice") + "." : "No squadrons selected yet." })
      ]),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Activated Squadrons Location" }),
        locs.length ? el("ul", { class: "small", style: "margin:0;padding-left:20px" }, locs.map(function (t) { return el("li", { text: t }); })) : el("p", { class: "muted small", text: "Choose squadrons above." })
      ]),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Information Passed to Squadron(s)" }),
        el("p", { class: "hint", text: "What do your pilots need to know to find and intercept the raid?" }),
        factChips(card, r.group.passed, sc),
        noteField(sc, "Note to squadrons")
      ]),
      navRow("group", "Scramble! →", !missing.length, function () { setStage("battle"); }, missing.join(", "))
    ]);
  }

  function dieEl(n, cls) {
    var pips = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n] || [];
    var d = el("div", { class: "die" + (n ? "" : " blank") + (cls ? " " + cls : ""), role: "img", "aria-label": n ? "Die showing " + n : "Die not rolled yet" });
    for (var i = 0; i < 9; i++) add(d, el("span", { class: pips.indexOf(i) >= 0 ? "on" : null }));
    return d;
  }
  function setDie(d, n) {
    var pips = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n];
    Array.prototype.forEach.call(d.children, function (sp, i) { sp.className = pips.indexOf(i) >= 0 ? "on" : ""; });
  }
  function animate(dice, done) {
    if (reduceMotion || !dice.length) { done(); return; }
    state.rolling = true;
    document.querySelectorAll(".battle-btn").forEach(function (b) { b.disabled = true; });
    dice.forEach(function (d) { d.classList.remove("blank"); d.classList.add("rolling"); });
    var t = 0;
    var timer = setInterval(function () {
      dice.forEach(function (d) { setDie(d, d6()); });
      t += 80;
      if (t >= 720) { clearInterval(timer); state.rolling = false; done(); }
    }, 80);
  }

  function missingIntel(card, ids) {
    var have = {};
    ids.forEach(function (id) { have[fact(card, id).cat] = 1; });
    var need = [];
    var cats = {};
    card.facts.forEach(function (f) { cats[f.cat] = 1; });
    if (cats.alt && !have.alt) need.push("the raid's altitude");
    if ((cats.loc || cats.target) && !have.loc && !have.target) need.push("where the raid is or where it's heading");
    if (!have.size) need.push("how big the raid is");
    return need;
  }

  function stageBattle(panel, r, card) {
    var b = r.battle;
    var n = r.sector.squadrons.length;
    var rd = rafDice(n), ld = lwDice(card.aircraft);
    var winner = battleWinner({ raf: b.raf, lw: b.lw, tb: b.tb });
    var finished = winner === "raf" || winner === "lw";
    var need = missingIntel(card, r.sector.passed);

    function diceRow(vals, count, side) {
      var row = el("div", { class: "dice", "data-side": side });
      for (var i = 0; i < count; i++) add(row, dieEl(vals[i] || 0));
      return row;
    }
    function tbRow(idx) {
      var row = el("div", { class: "dice" });
      b.tb.forEach(function (p) { add(row, dieEl(p[idx], "tb")); });
      return b.tb.length ? el("div", null, [el("div", { class: "small muted", text: "Tie-breaker" }), row]) : null;
    }
    var rafRow = diceRow(b.raf, rd, "raf");
    var lwRow = diceRow(b.lw, ld, "lw");

    function rollSide(side) {
      var count = side === "raf" ? rd : ld;
      var vals = []; for (var i = 0; i < count; i++) vals.push(d6());
      var row = side === "raf" ? rafRow : lwRow;
      animate(Array.prototype.slice.call(row.children), function () {
        b[side] = vals;
        finishIfDone();
      });
    }
    function rollTie() {
      var pair = [d6(), d6()];
      animate([], function () { b.tb.push(pair); finishIfDone(); });
    }
    function finishIfDone() {
      var w = battleWinner(b);
      if (w === "raf" || w === "lw") {
        b.winner = w;
        r.sector.squadrons.forEach(function (id) { state.used[id] = state.raidIdx; });
      }
      render();
    }

    var stepBtn = null;
    if (!b.raf.length) stepBtn = el("button", { class: "btn primary battle-btn", type: "button", text: "🎲 Roll for the RAF (" + rd + ")", onclick: function () { rollSide("raf"); } });
    else if (!b.lw.length) stepBtn = el("button", { class: "btn primary battle-btn", type: "button", text: "🎲 Roll for the Luftwaffe (" + ld + ")", onclick: function () { rollSide("lw"); } });
    else if (winner === "tie") stepBtn = el("button", { class: "btn primary battle-btn", type: "button", text: "🎲 It's a tie! Roll tie-breaker", onclick: rollTie });

    var strength = el("table", { class: "strength-table" }, [
      el("thead", null, el("tr", null, [el("th", { text: "British forces" }), el("th", { text: "Dice" }), el("th", { text: "German forces" }), el("th", { text: "Dice" })])),
      el("tbody", null, [["1–2 squadrons", "0–50 aircraft"], ["3–4 squadrons", "50–100 aircraft"], ["5–6 squadrons", "100–150 aircraft"], ["7–8 squadrons", "150+ aircraft"]].map(function (row, i) {
        return el("tr", null, [
          el("td", { class: rd === i + 1 ? "hit" : null, text: row[0] }), el("td", { text: String(i + 1) }),
          el("td", { text: row[1] }), el("td", { text: String(i + 1) })
        ]);
      }))
    ]);
    // highlight rows (whole row for British/German separately)
    Array.prototype.forEach.call(strength.tBodies[0].rows, function (tr, i) {
      if (rd === i + 1) { tr.cells[0].style.fontWeight = "700"; tr.cells[1].style.fontWeight = "700"; tr.cells[0].style.background = tr.cells[1].style.background = "var(--accent-soft)"; }
      if (ld === i + 1) { tr.cells[2].style.fontWeight = "700"; tr.cells[3].style.fontWeight = "700"; tr.cells[2].style.background = tr.cells[3].style.background = "var(--bad-soft)"; }
    });

    var sqNames = r.sector.squadrons.map(function (id) { return sq(id).name; }).join(", ");
    add(panel, [
      roleHead(4, "RAF Squadron(s) / Fighter Pilots", "your Sector Station(s)"),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Information Received" }),
        teleprinter("SECTOR OPERATIONS ROOM", factList(card, r.sector.passed), r.sector.note),
        need.length ? el("p", { class: "notice warn", text: "⚠ Nobody told your pilots " + need.join(" or ") + ". In 1940 that could cost precious minutes finding the enemy. Remember this for the next raid!" }) : null
      ]),
      el("div", { class: "field" }, [
        el("span", { class: "label", text: "Battle" }),
        el("p", { class: "hint", text: "Roll the dice for both sides. The higher total wins." }),
        el("div", { class: "forces" }, [
          el("div", { class: "side raf" + (finished && winner === "raf" ? " win" : "") }, [
            el("h3", { text: "RAF" }), el("div", { class: "small muted", text: n + " squadron" + (n === 1 ? "" : "s") + " · " + rd + (rd === 1 ? " die" : " dice") }),
            el("div", { class: "small", text: sqNames }),
            rafRow, tbRow(0), el("div", { class: "total", text: b.raf.length ? String(sum(b.raf)) : "–" })
          ]),
          el("div", { class: "side lw" + (finished && winner === "lw" ? " win" : "") }, [
            el("h3", { text: "Luftwaffe" }), el("div", { class: "small muted", text: card.enemyLabel + " · " + ld + (ld === 1 ? " die" : " dice") }),
            el("div", { class: "small", text: card.label }),
            lwRow, tbRow(1), el("div", { class: "total", text: b.lw.length ? String(sum(b.lw)) : "–" })
          ])
        ]),
        stepBtn ? el("div", { class: "btn-row" }, stepBtn) : null,
        el("details", { class: "small", style: "margin-top:12px" }, [el("summary", { text: "Strength table" }), strength])
      ]),
      finished ? el("div", { "aria-live": "polite" }, [
        el("div", { class: "notice " + (winner === "raf" ? "ok" : "bad") }, [
          el("strong", { text: winner === "raf" ? "RAF victory! The raid is broken up and driven off." : "Luftwaffe victory. The raid gets through to its target." }),
          el("div", { class: "small", style: "margin-top:4px", text: "Tote board: " + sqNames + (n === 1 ? " is" : " are") + " now In Combat and can't be used in the next raid." })
        ]),
        el("div", { class: "notice" }, [el("div", { class: "kicker", text: "Historical note" }), el("div", { text: card.debrief })])
      ]) : null,
      finished
        ? el("div", { class: "btn-row" }, [el("span", { class: "spacer" }), el("button", {
          class: "btn primary", type: "button", text: state.raidIdx + 1 < total() ? "Next raid →" : "Finish: see my Raid Reports →",
          onclick: function () {
            state.raidIdx++;
            if (state.raidIdx < total()) { state.raids.push(newRaid()); go("raid"); } else go("report");
          }
        })])
        : (!b.raf.length ? el("div", { class: "btn-row" }, el("button", { class: "btn", type: "button", text: "← Back to Sector Station", onclick: function () { setStage("sector"); } })) : null)
    ]);
  }

  /* ---------- map ---------- */
  var mapCount = 0;
  function buildMap(o) {
    o = o || {};
    var id = "landclip" + (++mapCount);
    var picked = o.picked || [], eligible = o.eligible || [], best = o.best || [], active = o.active || [];
    var root = s("svg", { class: "map", viewBox: "0 0 660 790", role: "group", "aria-label": "Map of 11 Group, RAF Fighter Command, with sectors A to F and Z" });
    add(root, s("defs", null, s("clipPath", { id: id }, s("polygon", { points: D.land }))));
    add(root, s("rect", { class: "sea", x: 0, y: 0, width: 660, height: 790 }));
    var landG = s("g", { "clip-path": "url(#" + id + ")" });
    D.otherGroups.forEach(function (g) { add(landG, s("polygon", { class: "other", points: g.poly })); });
    Object.keys(D.sectors).forEach(function (k) {
      var sec = D.sectors[k];
      var cls = "sector" + (picked.indexOf(k) >= 0 ? " picked" : best.indexOf(k) >= 0 ? " best" : eligible.indexOf(k) >= 0 ? " eligible" : "");
      if (best.indexOf(k) >= 0 && picked.indexOf(k) >= 0) cls = "sector best";
      var poly = s("polygon", { class: cls, points: sec.poly });
      if (o.clickable) {
        poly.setAttribute("class", cls + " clickable");
        poly.setAttribute("tabindex", "0");
        poly.setAttribute("role", "button");
        poly.setAttribute("aria-pressed", picked.indexOf(k) >= 0 ? "true" : "false");
        poly.setAttribute("aria-label", "Sector " + k + ", " + sec.name);
        poly.addEventListener("click", function () { o.clickable(k); });
        poly.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); o.clickable(k); } });
      }
      add(landG, poly);
    });
    add(landG, s("ellipse", { class: "london", cx: D.london[0], cy: D.london[1], rx: D.london[2], ry: D.london[3] }));
    add(root, landG);
    add(root, s("polygon", { class: "coast", points: D.land }));
    add(root, s("ellipse", { class: "island", cx: D.wight[0], cy: D.wight[1], rx: D.wight[2], ry: D.wight[3] }));
    add(root, s("polygon", { class: "france", points: D.france }));

    var labels = s("g", { "aria-hidden": "true" });
    D.otherGroups.forEach(function (g) { add(labels, s("text", { class: "grp-name", x: g.label[0], y: g.label[1], "text-anchor": "middle", text: g.name })); });
    Object.keys(D.sectors).forEach(function (k) {
      var sec = D.sectors[k];
      add(labels, s("text", { class: "sec-letter", x: sec.label[0], y: sec.label[1], "text-anchor": "middle", text: k }));
      add(labels, s("text", { class: "sec-name", x: sec.label[0], y: sec.label[1] + 15, "text-anchor": "middle", text: sec.name }));
    });
    add(labels, s("text", { class: "sec-name", x: D.london[0], y: D.london[1] + 4, "text-anchor": "middle", text: "London" }));
    add(labels, s("text", { class: "sea-label", x: 430, y: 760, "text-anchor": "middle", text: "ENGLISH CHANNEL" }));
    add(labels, s("text", { class: "sea-label", x: 612, y: 412, "text-anchor": "middle", text: "NORTH SEA" }));
    add(labels, s("text", { class: "sea-label", x: 650, y: 720, "text-anchor": "middle", transform: "rotate(-90 650 720)", text: "FRANCE" }));
    D.radarStations.forEach(function (p) {
      add(labels, s("polygon", { class: "radar-st", points: (p[0]) + "," + (p[1] - 6) + " " + (p[0] - 5) + "," + (p[1] + 3) + " " + (p[0] + 5) + "," + (p[1] + 3) }));
    });
    D.places.forEach(function (p) {
      add(labels, s("circle", { cx: p[1], cy: p[2], r: 2.5, fill: "currentColor", class: "radar-st" }));
      add(labels, s("text", { class: "place", x: p[1] + 5, y: p[2] - 5, text: p[0] }));
    });
    var left = { "Hendon": 1, "Northolt": 1, "Croydon": 1, "Kenley": 1, "Debden": 1, "Westhampnett": 1 };
    Object.keys(D.airfields).forEach(function (name) {
      var p = D.airfields[name];
      var on = active.indexOf(name) >= 0;
      add(labels, s("circle", { class: "af" + (on ? " active" : ""), cx: p[0], cy: p[1], r: on ? 8 : 5 }));
      add(labels, s("text", { class: "af-label", x: p[0] + (left[name] ? -9 : 9), y: p[1] + 4, "text-anchor": left[name] ? "end" : "start", text: name }));
    });
    add(root, labels);

    if (o.card && o.plots !== "none") {
      var plotG = s("g", { "aria-hidden": "true" });
      o.card.radarPlots.forEach(function (pl) { drawPlot(plotG, pl, false); });
      if (o.plots === "all") o.card.observerPlots.forEach(function (pl) { drawPlot(plotG, pl, true); });
      add(root, plotG);
    }
    return root;
  }
  function drawPlot(g, pl, obs) {
    var a = pl[0], b = pl[1];
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    var hx = b[0], hy = b[1], L = 14, W = 8;
    var bx = hx - L * Math.cos(ang), by = hy - L * Math.sin(ang);
    add(g, s("circle", { class: "plot-dot" + (obs ? " obs" : ""), cx: a[0], cy: a[1], r: 6 }));
    add(g, s("line", { class: "plot" + (obs ? " obs" : ""), x1: a[0], y1: a[1], x2: bx, y2: by }));
    add(g, s("polygon", {
      class: "plot-head" + (obs ? " obs" : ""),
      points: hx + "," + hy + " " + (bx + W * Math.sin(ang)) + "," + (by - W * Math.cos(ang)) + " " + (bx - W * Math.sin(ang)) + "," + (by + W * Math.cos(ang))
    }));
  }
  function legend(o) {
    var items = [];
    if (o.card && o.plots !== "none") items.push(["var(--raid)", "Radar plot"]);
    if (o.card && o.plots === "all") items.push(["var(--raid-obs)", "Observer Corps track"]);
    if (o.picked && o.picked.length) items.push(["var(--sector-pick)", "Sector alerted"]);
    if (o.eligible && o.eligible.length) items.push(["var(--sector-eligible)", "May send squadrons"]);
    if (o.best && o.best.length) items.push(["var(--sector-best)", "Raid's target area"]);
    var lg = el("div", { class: "legend" }, items.map(function (it) {
      return el("span", null, [el("i", { style: "background:" + it[0] }), it[1]]);
    }));
    add(lg, el("span", null, "▲ Chain Home radar · ○ Airfield"));
    return lg;
  }

  /* ---------- reports ---------- */
  function raidTables(r, i) {
    var card = r.card;
    var dash = "—";
    var at = function (stage) { return ["card", "filter", "group", "sector", "battle"].indexOf(r.stage) > ["card", "filter", "group", "sector", "battle"].indexOf(stage) || r.battle.winner; };
    if (!card) return null;
    var f = r.filter, g = r.group, sc = r.sector, b = r.battle;
    var filterDone = at("filter"), groupDone = at("group"), sectorDone = at("sector");
    var rd = rafDice(sc.squadrons.length), ld = lwDice(card.aircraft);
    function rollText(vals, tbIdx) {
      if (!vals.length) return dash;
      var t = vals.join(" + ") + " = " + sum(vals);
      if (b.tb.length) t += " (tie-breaker: " + b.tb.map(function (p) { return p[tbIdx]; }).join(", ") + ")";
      return t;
    }
    return {
      title: "Raid " + (i + 1) + " Report (" + card.label + ")",
      tables: [
        { caption: "RAF Fighter Command HQ – Filter Room", rows: [
          ["Information Received", "Chain Home Radar: " + card.radar + " Observer Corps: " + (r.obsShown ? card.observer : dash)],
          ["Threat Analysis", f.threat ? f.threat + " – " + threatName(f.threat) + (f.reasons.length ? " (" + f.reasons.join(", ") + ")" : "") : dash],
          ["Information Passed to Group 11 HQ", filterDone ? passedText(card, f) : dash]
        ] },
        { caption: "Group 11 HQ", rows: [
          ["Information Received", filterDone ? passedText(card, f) : dash],
          ["Sector(s) to be Notified", groupDone && g.sectors.length ? g.sectors.map(sectorLabel).join(", ") : dash],
          ["Information Passed to Sector(s)", groupDone ? passedText(card, g) : dash]
        ] },
        { caption: "Sector Station(s)", rows: [
          ["Information Received", groupDone ? passedText(card, g) : dash],
          ["Squadrons Activated", sectorDone ? sc.squadrons.map(function (id) { return sq(id).name; }).join(", ") : dash],
          ["Activated Squadrons Location", sectorDone ? sc.squadrons.map(function (id) { return sq(id).name + " – " + sq(id).airfield + " (Sector " + sq(id).sector + ")"; }).join("; ") : dash],
          ["Information Passed to Squadron(s)", sectorDone ? passedText(card, sc) : dash]
        ] },
        { caption: "Raid " + (i + 1) + " Battle Report – Airfield/Squadron", rows: [
          ["Information Received", sectorDone ? passedText(card, sc) : dash],
          ["Strength of Friendly Forces", b.raf.length ? sc.squadrons.length + " squadron(s), " + rd + " roll(s): " + rollText(b.raf, 0) : dash],
          ["Strength of Enemy Forces", b.lw.length ? card.enemyLabel + ", " + ld + " roll(s): " + rollText(b.lw, 1) : dash],
          ["Outcome of Battle", b.winner === "raf" ? "RAF wins – the raid was driven off" : b.winner === "lw" ? "Luftwaffe wins – the raid got through" : dash]
        ] }
      ]
    };
  }

  function reportText() {
    var out = ["BATTLE OF BRITAIN SIMULATION – RAID REPORTS", ""];
    state.raids.forEach(function (r, i) {
      var t = raidTables(r, i);
      if (!t) return;
      out.push(t.title.toUpperCase());
      t.tables.forEach(function (tb) {
        out.push("", tb.caption);
        tb.rows.forEach(function (row) { out.push("  " + row[0] + ": " + row[1]); });
      });
      out.push("", "");
    });
    return out.join("\n");
  }

  function renderReport() {
    var done = completedRaids();
    var rafW = done.filter(function (r) { return r.battle.winner === "raf"; }).length;
    var head = el("section", { class: "card" }, [
      el("div", { class: "kicker", text: "Battle of Britain Simulation" }),
      el("h1", { text: "Raid Reports" }),
      el("div", { class: "scoreboard" }, [
        el("div", { class: "score" }, [el("b", { text: done.length + " / " + total() }), "raids fought"]),
        el("div", { class: "score" }, [el("b", { text: String(rafW) }), "RAF victories"]),
        el("div", { class: "score" }, [el("b", { text: String(done.length - rafW) }), "Luftwaffe victories"])
      ]),
      el("p", { class: "small muted no-print", style: "margin-top:12px", text: "Nothing here is saved. Print or save as PDF (or copy the text) and submit it the way your teacher asks. Add your name on the printout or in Canvas, not here." }),
      el("div", { class: "btn-row" }, [
        el("button", { class: "btn primary", type: "button", text: "🖨 Print / Save as PDF", onclick: function () { window.print(); } }),
        el("button", { class: "btn", type: "button", text: "Copy as text", onclick: function (e) {
          var btn = e.currentTarget;
          var txt = reportText();
          var ok = function () { btn.textContent = "✓ Copied"; setTimeout(function () { btn.textContent = "Copy as text"; }, 2000); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { fallbackCopy(txt); ok(); });
          else { fallbackCopy(txt); ok(); }
        } }),
        state.raidIdx < total() ? el("button", { class: "btn", type: "button", text: "Back to operations", onclick: function () { go("raid"); } }) : null,
        el("span", { class: "spacer" }),
        el("button", { class: "btn", type: "button", text: "Start over", onclick: function () {
          if (window.confirm("Start over? This clears all of your raid reports.")) {
            state.raidIdx = 0; state.raids = [newRaid()]; state.used = {}; go("briefing");
          }
        } })
      ])
    ]);
    add(main, head);
    var any = false;
    state.raids.forEach(function (r, i) {
      var t = raidTables(r, i);
      if (!t) return;
      any = true;
      add(main, el("section", { class: "card raid-report" }, [el("h2", { text: t.title })].concat(t.tables.map(function (tb) {
        return el("table", { class: "rtable" }, [
          el("caption", { text: tb.caption }),
          el("tbody", null, tb.rows.map(function (row) { return el("tr", null, [el("th", { scope: "row", text: row[0] }), el("td", { text: row[1] })]); }))
        ]);
      }))));
    });
    if (!any) add(main, el("section", { class: "card" }, [
      el("p", { text: "No raids yet. Your reports fill in automatically as you play." }),
      el("div", { class: "btn-row" }, el("button", { class: "btn primary", type: "button", text: "Go to operations →", onclick: function () { go("raid"); } }))
    ]));
  }
  function fallbackCopy(txt) {
    var ta = el("textarea", { style: "position:fixed;left:-9999px", "aria-hidden": "true" });
    ta.value = txt;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  render();
})();
