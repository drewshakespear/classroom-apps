/* Battle of the Atlantic — convoy simulation, Allied side (user interface).
   Runs entirely in the browser: no database, no storage, no network requests, no cookies.
   All text is added with textContent (never innerHTML). */
(function () {
  "use strict";
  var B = window.BOTA, E = window.BOTA_ENGINE, MAP = window.BOTA_MAP;
  var main = document.getElementById("main");
  var SVGNS = "http://www.w3.org/2000/svg";

  var app = { view: "briefing", side: "allied", scnId: null, st: null, step: "none", formation: "broad", airTask: "close", orders: {}, refuel: [], results: [] };

  /* ---------- helpers ---------- */
  function el(tag, attrs, kids) { var e = document.createElement(tag); setAttrs(e, attrs); add(e, kids); return e; }
  function s(tag, attrs, kids) { var e = document.createElementNS(SVGNS, tag); setAttrs(e, attrs); add(e, kids); return e; }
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
      if (Array.isArray(c)) { add(e, c); return; }
      e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    });
  }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  var fmt = E.fmt;
  function scn() { return B.SCENARIOS.filter(function (x) { return x.id === app.scnId; })[0]; }
  function latlon(p) {
    return Math.abs(p[1]).toFixed(0) + "°" + (p[1] >= 0 ? "N" : "S") + " " + Math.abs(p[0]).toFixed(0) + "°" + (p[0] <= 0 ? "W" : "E");
  }
  function chip(text, cls, title) { return el("span", { class: "chip " + (cls || ""), title: title || null, text: text }); }
  function plural(n, a, b) { return n + " " + (n === 1 ? a : (b || a + "s")); }

  /* ---------- navigation ---------- */
  function go(view) {
    app.view = view;
    document.querySelectorAll(".mainnav button").forEach(function (b) {
      if (b.getAttribute("data-go") === view) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    render();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  document.querySelectorAll(".mainnav button").forEach(function (b) {
    b.addEventListener("click", function () { go(b.getAttribute("data-go")); });
  });
  var themeBtn = document.getElementById("themeBtn");
  themeBtn.addEventListener("click", function () {
    var root = document.documentElement;
    var dark = root.getAttribute("data-theme") ? root.getAttribute("data-theme") === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "light" : "dark");
    themeBtn.textContent = dark ? "☾" : "☀";
  });

  function render() {
    clear(main);
    if (app.view === "briefing") renderBriefing();
    else if (app.view === "ops") { if (app.side === "axis") window.BOTA_UB_UI.renderOps(); else renderOps(); }
    else if (app.view === "log") renderLogbook();
    else if (app.view === "tech") renderTech();
    else if (app.view === "big") renderBig();
  }

  /* ---------- tech summary for a scenario ---------- */
  function techChips(sc) {
    var best = 0, df = false, hh = false, carrier = false, support = false, squid = false, d147 = false, mac = false;
    sc.escorts.forEach(function (e) {
      best = Math.max(best, e.radar || 0); df = df || e.hfdf; hh = hh || e.hh; squid = squid || e.squid; d147 = d147 || e.sonar === "147";
      carrier = carrier || e.k === "carrier"; mac = mac || e.k === "mac"; support = support || /support/i.test(e.group || "");
    });
    var intel = { good: "ULTRA: good", limited: "Intelligence: limited", blackout: "Enigma blackout", none: "No intelligence" }[sc.params.intel];
    return [
      chip(d147 ? "Depth-finding Asdic (147B)" : "Asdic (sonar)", "on", "Sonar: finds submerged U-boats by echo"),
      chip(best ? "Radar " + E.RADAR[best].short : "No radar", best ? "on" : "off"),
      chip(df ? "HF/DF" : "No HF/DF", df ? "on" : "off"),
      hh ? chip("Hedgehog", "on") : null,
      squid ? chip("Squid", "on") : null,
      carrier ? chip("Escort carrier", "on") : null,
      mac ? chip("MAC ship", "on") : null,
      sc.raider ? chip("Surface raider", "off", "A German warship will attack the convoy") : null,
      sc.params.gnat ? chip("Gnat torpedoes", "off", "U-boats carry acoustic homing torpedoes") : null,
      sc.params.snorkel ? chip("Snorkel U-boats", "off", "U-boats stay submerged") : null,
      support ? chip("Support group", "on") : null,
      sc.oiler ? chip("Oiler", "on") : null,
      chip(intel, sc.params.intel === "good" ? "on" : "off")
    ];
  }

  /* ======================================================================
     Briefing
     ====================================================================== */
  function renderBriefing() {
    main.appendChild(el("section", { class: "hero card" }, [
      el("p", { class: "eyebrow", text: "Interactive simulation · 1940–1944" }),
      el("h1", { text: "Battle of the Atlantic" }),
      el("p", { class: "lead", text: "For almost six years German U-boats tried to starve Britain by sinking the merchant ships that carried its food, fuel and weapons across the Atlantic. Play ten real convoys, from 1940 to the end of 1944, as the Allied escort commander or as a U-boat commander. Each one shows a stage in how the Allies learned to beat the U-boats." }),
      app.side === "axis" ? el("div", { class: "how" }, [
        howStep("1", "Dawn", "Wait on your patrol line, search for the convoy, or race to join the pack."),
        howStep("2", "Day", "Shadow the convoy and radio reports to bring in the pack. But escorts with HF/DF can trace your signals."),
        howStep("3", "Night", "Choose where and how to attack, then pick your targets and fire."),
        howStep("4", "Hunted", "If an escort finds you, go deep, turn, run silent, and try to survive her depth charges.")
      ]) : el("div", { class: "how" }, [
        howStep("1", "Dawn", "Read the intelligence report. Hold course or try an evasive diversion."),
        howStep("2", "Day", "Send aircraft and use HF/DF to find the U-boats shadowing you, then run them down."),
        howStep("3", "Dusk", "Station your escorts around the convoy. Gaps let U-boats in."),
        howStep("4", "Night", "The wolf pack attacks on the surface. When an escort gets a sonar contact, you run the hunt.")
      ])
    ]));
    main.appendChild(sideChooser());
    var axis = app.side === "axis";
    var grid = el("div", { class: "scn-grid" });
    B.SCENARIOS.forEach(function (sc, i) {
      var done = app.results.filter(function (r) { return r.id === sc.id && (r.side || "allied") === app.side; }).pop();
      if (axis) { grid.appendChild(window.BOTA_UB_UI.scenarioCard(sc, i, done)); return; }
      grid.appendChild(el("article", { class: "card scn" }, [
        el("div", { class: "scn-top" }, [el("span", { class: "scn-num", text: String(i + 1) }), el("span", { class: "scn-era", text: sc.era })]),
        el("h2", { text: "Convoy " + sc.code }),
        el("p", { class: "muted small", text: sc.dates + " · " + sc.from + " → " + sc.to }),
        el("p", { text: sc.summary }),
        el("div", { class: "chips" }, techChips(sc)),
        done ? el("p", { class: "notice ok small", text: "You played this convoy: " + plural(done.tally.sunk, "ship") + " lost, " + plural(done.tally.uboatsSunk, "U-boat") + " sunk (" + done.grade.label + ")." }) : null,
        el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: done ? "Play again" : "Take command", onclick: function () { startScenario(sc.id); } })])
      ]));
    });
    main.appendChild(el("h2", { class: "section-title", text: "Choose a convoy" }));
    main.appendChild(el("p", { class: "muted", text: "Play them in order to see the battle change, or jump to any year. Every merchant ship, escort and U-boat in the simulation took part in that convoy." }));
    main.appendChild(grid);
    var codes = el("dl", { class: "codes" });
    B.CONVOY_CODES.forEach(function (c) { codes.appendChild(el("dt", { text: c[0] })); codes.appendChild(el("dd", { text: c[1] })); });
    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "Reading a convoy's name" }),
      el("p", { text: "Convoys were named by route letters and a number. SC 7 was the seventh slow convoy from Sydney, Cape Breton." }),
      codes
    ]));
  }
  function sideChooser() {
    var card = el("section", { class: "card side-pick" }, [el("h2", { text: "Choose your side" })]);
    var row = el("div", { class: "side-row", role: "group", "aria-label": "Choose your side" });
    [["allied", "⚓ Allied escort commander", "Protect a convoy of merchant ships with your escorts, aircraft and code-breakers."],
     ["axis", "◒ U-boat commander", "Command one U-boat of a German wolf pack. The computer runs the Allied escorts, with the technology of each year."]].forEach(function (o) {
      row.appendChild(el("button", { class: "side-btn" + (app.side === o[0] ? " on" : ""), type: "button", "aria-pressed": app.side === o[0] ? "true" : "false", onclick: function () { app.side = o[0]; render(); } }, [
        el("strong", { text: o[1] }), el("span", { class: "small", text: o[2] })
      ]));
    });
    card.appendChild(row);
    if (app.side === "axis") card.appendChild(el("p", { class: "notice small", text: "Seeing the battle from the U-boat side shows why the Allies' new weapons and tactics worked. It is not a celebration of Nazi Germany, whose war this was. The human cost was terrible on both sides: more than 36,000 Allied merchant seamen and about 30,000 U-boat men died, roughly three out of every four men who served in U-boats." }));
    return card;
  }
  function howStep(n, t, d) { return el("div", { class: "how-step" }, [el("span", { class: "how-n", text: n }), el("div", null, [el("strong", { text: t }), el("p", { class: "small", text: d })])]); }

  function startScenario(id) {
    app.scnId = id;
    if (app.side === "axis") { app.st = null; app.ubStep = "setup"; go("ops"); return; }
    app.st = null; app.step = "setup"; app.orders = {}; app.refuel = []; app.airTask = "close";
    go("ops");
  }

  /* ======================================================================
     Operations
     ====================================================================== */
  function renderOps() {
    var sc = scn();
    if (!sc) {
      main.appendChild(el("div", { class: "card" }, [
        el("h1", { text: "Operations" }),
        el("p", { text: "Choose a convoy on the Briefing page first." }),
        el("button", { class: "btn primary", type: "button", text: "Go to Briefing", onclick: function () { go("briefing"); } })
      ]));
      return;
    }
    if (app.step === "setup") { renderSetup(sc); return; }
    if (app.step === "done") { renderAfterAction(sc); return; }
    var st = app.st;
    main.appendChild(statusBar(sc, st));
    var grid = el("div", { class: "ops-grid" });
    var left = el("div", { class: "ops-left" });
    var right = el("div", { class: "ops-right" });
    left.appendChild(el("section", { class: "card map-card", "aria-label": "Map of the North Atlantic" }, [
      el("div", { class: "card-head" }, [el("h2", { text: "Plot: " + sc.from + " → " + sc.to }), mapLegend()]),
      mapSvg(sc, st)
    ]));
    left.appendChild(screenCard(st));
    right.appendChild(phasePanel(sc, st));
    right.appendChild(tallyCard(sc, st));
    right.appendChild(contactsCard(st));
    right.appendChild(logCard(st));
    grid.appendChild(left); grid.appendChild(right);
    main.appendChild(grid);
  }

  function statusBar(sc, st) {
    var w = E.WEATHER[st.weather];
    var airTxt = st.air.length ? (E.flyable(st) ? "Air cover: " + st.air.length + " source" + (st.air.length > 1 ? "s" : "") : "Air cover grounded") : "No air cover";
    return el("div", { class: "status card" }, [
      el("div", { class: "st-main" }, [
        el("strong", { class: "st-code", text: "Convoy " + sc.code }),
        el("span", { text: "Day " + (st.leg + 1) + " of " + sc.legs }),
        el("span", { class: "muted", text: "(each day here is " + sc.legDays + ")" })
      ]),
      el("div", { class: "st-items" }, [
        chip("⌖ " + latlon(st.pos), "", "Convoy position"),
        chip(w.icon + " " + w.label, st.weather === "fair" ? "" : "off", w.note),
        chip("✈ " + airTxt, st.air.length && E.flyable(st) ? "on" : "off")
      ])
    ]);
  }

  /* ---------- setup ---------- */
  function renderSetup(sc) {
    var totalGrt = sc.merchants.reduce(function (a, m) { return a + m.t; }, 0);
    var card = el("section", { class: "card setup" }, [
      el("p", { class: "eyebrow", text: sc.era }),
      el("h1", { text: sc.title }),
      el("p", { class: "muted", text: sc.dates + " · " + sc.speed }),
      sc.briefing.map(function (p) { return el("p", { text: p }); }),
      el("div", { class: "chips" }, techChips(sc))
    ]);
    main.appendChild(card);
    var two = el("div", { class: "two" });
    // escorts
    var et = el("table", { class: "tbl" }, [
      el("caption", { text: "Your escorts" }),
      el("thead", null, el("tr", null, [th("Ship"), th("Type"), th("Radar"), th("HF/DF"), th("Joins")])) ]);
    var tb = el("tbody");
    sc.escorts.forEach(function (e) {
      tb.appendChild(el("tr", null, [
        el("td", null, [el("strong", { text: e.n }), e.note ? el("div", { class: "muted small", text: e.note }) : null]),
        el("td", { text: e.c + (e.hh ? " · Hedgehog" : "") + (e.squid ? " · Squid" : "") + (e.sonar === "147" ? " · Type 147B Asdic" : "") }),
        el("td", { text: e.radar ? "Type " + E.RADAR[e.radar].short : "None" }),
        el("td", { text: e.hfdf ? "Yes" : "—" }),
        el("td", { text: (e.join || 0) ? "Day " + (e.join + 1) : "Start" })
      ]));
    });
    et.appendChild(tb);
    two.appendChild(el("div", { class: "card" }, [el("div", { class: "tbl-wrap" }, et)]));
    // formation + convoy
    var form = el("fieldset", { class: "choice" }, [el("legend", { text: "Convoy formation" })]);
    [["broad", "Broad front", "Many short columns (about 9 abreast). Fewer ships sit on the exposed flanks, where U-boats like to attack. This was standard practice."],
     ["narrow", "Narrow and deep", "A few long columns. Easier to keep in order, but long flanks give U-boats more targets."]].forEach(function (o) {
      form.appendChild(el("label", { class: "opt" }, [
        el("input", { type: "radio", name: "formation", value: o[0], checked: app.formation === o[0], onchange: function () { app.formation = o[0]; } }),
        el("span", null, [el("strong", { text: o[1] }), el("span", { class: "small muted", text: o[2] })])
      ]));
    });
    var ships = el("ul", { class: "shiplist small" });
    sc.merchants.forEach(function (m) { ships.appendChild(el("li", { text: m.n + " (" + m.f + ", " + fmt(m.t) + " GRT)" })); });
    two.appendChild(el("div", { class: "card" }, [
      el("h2", { text: plural(sc.merchants.length, "merchant ship") + " · " + fmt(totalGrt) + " GRT" }),
      el("details", null, [el("summary", { text: "Show the ships in the convoy" }), ships]),
      form,
      el("div", { class: "btn-row" }, [
        el("button", { class: "btn", type: "button", text: "← Back", onclick: function () { go("briefing"); } }),
        el("span", { class: "spacer" }),
        el("button", { class: "btn primary", type: "button", text: "Sail →", onclick: function () {
          app.st = E.create(sc, Math.random, { formation: app.formation, interactiveSonar: true });
          E.startLeg(app.st); app.step = "intel"; render();
        } })
      ])
    ]));
    main.appendChild(two);
  }
  function th(t) { return el("th", { scope: "col", text: t }); }

  /* ---------- phase panel ---------- */
  function phasePanel(sc, st) {
    var card = el("section", { class: "card phase", "aria-live": "polite" });
    var steps = [["intel", "Dawn"], ["day", "Day"], ["dusk", "Dusk"], ["report", "Night"]];
    var bar = el("ol", { class: "steps" });
    var idx = steps.map(function (x) { return x[0]; }).indexOf(app.step);
    steps.forEach(function (x, i) { bar.appendChild(el("li", { class: i === idx ? "now" : i < idx ? "past" : "", text: x[1] })); });
    card.appendChild(bar);
    if (st.sonarQueue.length) {
      var q = st.sonarQueue[0];
      if (q.kind === "gun") gunStep(card, sc, st); else if (q.kind === "radar") radarStep(card, sc, st); else if (q.kind === "raider") raiderStep(card, sc, st); else sonarStep(card, sc, st);
      return card;
    }
    if (app.lastHunt) { card.appendChild(huntResult(app.lastHunt)); app.lastHunt = null; }
    if (app.step === "intel") intelStep(card, sc, st);
    else if (app.step === "day") dayStep(card, sc, st);
    else if (app.step === "dusk") duskStep(card, sc, st);
    else if (app.step === "report") reportStep(card, sc, st);
    return card;
  }

  function newsList(st, kinds) {
    var items = st.legLog.filter(function (x) { return !x.hidden && (!kinds || kinds.indexOf(x.kind) >= 0); });
    if (!items.length) return null;
    return el("ul", { class: "news" }, items.map(function (x) { return el("li", { class: x.bad ? "bad" : x.good ? "good" : "", text: x.text }); }));
  }

  function intelStep(card, sc, st) {
    var w = E.WEATHER[st.weather];
    card.appendChild(el("h2", { text: "Dawn, day " + (st.leg + 1) }));
    card.appendChild(el("p", { class: "notice", text: w.icon + " " + w.label + ". " + w.note }));
    add(card, newsList(st, ["join", "leave", "fuel", "straggle"]));
    var lvlName = { good: "ULTRA", limited: "Direction-finding only", blackout: "Blackout", none: "None" }[st.intel.level];
    card.appendChild(el("div", { class: "intel" }, [
      el("h3", { text: "Admiralty intelligence (" + lvlName + ")" }),
      el("p", { text: st.intel.text })
    ]));
    card.appendChild(el("p", { class: "small muted", text: "An evasive diversion burns escort fuel. It is worth it only when you have a good idea where the U-boats are." }));
    card.appendChild(el("div", { class: "btn-row" }, [
      el("button", { class: "btn primary", type: "button", text: "Hold course", onclick: function () { E.decideRoute(st, false); app.step = "day"; render(); } }),
      el("button", { class: "btn", type: "button", text: "Evasive diversion", disabled: !st.intel.canDivert, title: st.intel.canDivert ? null : "No warning to act on", onclick: function () { E.decideRoute(st, true); app.step = "day"; render(); } })
    ]));
  }

  function dayStep(card, sc, st) {
    card.appendChild(el("h2", { text: "Daylight, day " + (st.leg + 1) }));
    add(card, newsList(st, ["route"]));
    if (!st.searched) {
      if (st.air.length && E.flyable(st)) {
        var fs = el("fieldset", { class: "choice" }, [el("legend", { text: "Aircraft available: " + st.air.map(function (a) { return a.aircraft; }).join("; ") })]);
        [["close", "Close escort", "Circle the convoy. Best at forcing shadowing U-boats to dive so they lose contact."],
         ["sweep", "Sweep ahead and on the flanks", "Search further out. Better at catching U-boats racing in to join the pack, and at killing them."],
         ["none", "Stand down", "Keep the aircraft on the ground."]].forEach(function (o) {
          fs.appendChild(el("label", { class: "opt" }, [
            el("input", { type: "radio", name: "air", value: o[0], checked: app.airTask === o[0], onchange: function () { app.airTask = o[0]; } }),
            el("span", null, [el("strong", { text: o[1] }), el("span", { class: "small muted", text: o[2] })])
          ]));
        });
        card.appendChild(fs);
      } else if (st.air.length) {
        card.appendChild(el("p", { class: "notice warn", text: "Aircraft could reach you, but the " + E.WEATHER[st.weather].label.toLowerCase() + " keeps them grounded." }));
      } else {
        card.appendChild(el("p", { class: "notice warn", text: "No aircraft can reach the convoy here. Without air cover, U-boats can follow you on the surface all day." }));
      }
      var hasDf = E.activeEscorts(st).some(function (e) { return e.hfdf; });
      card.appendChild(el("p", { class: "small muted", text: hasDf ? "Your HF/DF sets will listen for U-boats radioing your position to headquarters." : "None of your escorts has HF/DF. You will only find shadowers if a lookout or an aircraft happens to see one." }));
      card.appendChild(el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: "Search", onclick: function () {
        E.daySearch(st, app.airTask); st.searched = true; app.orders = {}; app.refuel = []; render();
      } })]));
      return;
    }
    add(card, newsList(st, ["air", "hfdf"]));
    var esc = E.activeEscorts(st).filter(function (e) { return e.kind !== "carrier" && e.kind !== "mac"; });
    if (st.bearings.length) {
      card.appendChild(el("h3", { text: "Contacts to run down" }));
      card.appendChild(el("p", { class: "small muted", text: "Send one or more escorts after each contact. A destroyer is fast enough to catch a surfaced U-boat; a corvette (16 knots) is slower than one (17 knots). Ships sent away may not be back on station by nightfall." }));
      st.bearings.forEach(function (b) {
        var box = el("fieldset", { class: "bearing" }, [el("legend", { text: (b.how === "hfdf" ? "HF/DF bearing " + b.bearing + "° · " + b.dist : b.how === "asdic" ? "Asdic contact, bearing " + b.bearing + "° · " + b.dist : "Lookout sighting · " + b.dist) })]);
        var list = el("div", { class: "checks" });
        esc.forEach(function (e) {
          list.appendChild(el("label", { class: "check" }, [
            el("input", { type: "checkbox", onchange: function (ev) {
              var arr = app.orders[b.boat] || (app.orders[b.boat] = []);
              if (ev.target.checked) arr.push(e.id); else arr.splice(arr.indexOf(e.id), 1);
            } }),
            el("span", { text: e.name + (e.fast ? " (fast)" : "") + " · fuel " + Math.round(e.fuel) + "%" })
          ]));
        });
        box.appendChild(list);
        card.appendChild(box);
      });
    } else {
      card.appendChild(el("p", { class: "notice", text: hasAny(st) ? "No shadowing U-boat has been located." : "No contacts. Nothing seen, nothing heard." }));
    }
    if (sc.oiler) {
      var rf = el("fieldset", { class: "bearing" }, [el("legend", { text: "Refuel at sea from the oiler " + sc.oiler + (E.canRefuel(st) ? "" : " (too rough today)") })]);
      var rl = el("div", { class: "checks" });
      esc.forEach(function (e) {
        rl.appendChild(el("label", { class: "check" }, [
          el("input", { type: "checkbox", disabled: !E.canRefuel(st), onchange: function (ev) {
            if (ev.target.checked) app.refuel.push(e.id); else app.refuel.splice(app.refuel.indexOf(e.id), 1);
          } }),
          el("span", { text: e.name + " · fuel " + Math.round(e.fuel) + "%" })
        ]));
      });
      rf.appendChild(rl);
      card.appendChild(rf);
    }
    card.appendChild(el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: "Carry out orders", onclick: function () {
      var orders = {};
      Object.keys(app.orders).forEach(function (k) { if (app.orders[k].length) orders[k] = app.orders[k].slice(); });
      // A ship that refuels cannot also chase a contact.
      Object.keys(orders).forEach(function (k) { orders[k] = orders[k].filter(function (id) { return app.refuel.indexOf(id) < 0; }); });
      E.dayResolve(st, orders, app.refuel.slice());
      st.searched = false; app.step = "dusk"; render();
    } })]));
  }
  function hasAny(st) { return st.boats.some(function (b) { return b.known && (b.status === "contact" || b.status === "lost"); }); }

  function duskStep(card, sc, st) {
    card.appendChild(el("h2", { text: "Dusk: set the night screen" }));
    add(card, newsList(st, ["hunt", "fuel", "day", "loss", "kill", "bdu", "sonar", "gun", "raider"]));
    card.appendChild(el("p", { text: "Use the station menus under the convoy diagram to place your escorts. Red sectors have no escort nearby. U-boats, especially the aces, look for gaps." }));
    var fs = el("fieldset", { class: "choice" }, [el("legend", { text: "Orders when an escort finds a U-boat tonight" })]);
    [["return", "Attack, then return to station", "Keeps the screen closed, but the U-boat usually escapes."],
     ["hunt", "Hunt to exhaustion", "Stay with the contact and hold it down for hours. Much better chance of a kill, but that ship's station is empty for the rest of the night."]].forEach(function (o) {
      fs.appendChild(el("label", { class: "opt" }, [
        el("input", { type: "radio", name: "doctrine", value: o[0], checked: st.doctrine === o[0], onchange: function () { st.doctrine = o[0]; } }),
        el("span", null, [el("strong", { text: o[1] }), el("span", { class: "small muted", text: o[2] })])
      ]));
    });
    card.appendChild(fs);
    if (sc.params.foxer) {
      card.appendChild(el("label", { class: "check foxer" }, [
        el("input", { type: "checkbox", checked: st.foxer, onchange: function (ev) { st.foxer = ev.target.checked; } }),
        el("span", { text: "Stream Foxer noisemakers tonight. They decoy Gnat acoustic torpedoes away from your escorts, but their racket also makes Asdic less effective." })
      ]));
    }
    var away = st.escorts.filter(function (e) { return e.status === "active" && e.away; });
    if (away.length) card.appendChild(el("p", { class: "notice warn", text: away.map(function (e) { return e.name; }).join(", ") + (away.length > 1 ? " are" : " is") + " still away chasing a contact and will not be on station tonight." }));
    card.appendChild(el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: "Face the night →", onclick: function () {
      E.runNight(st); app.step = "report"; render();
    } })]));
  }

  function reportStep(card, sc, st) {
    card.appendChild(el("h2", { text: "Dawn report: night of day " + (st.leg + 1) }));
    var night = st.legLog.filter(function (x) { return !x.hidden && (x.phase === "night" || x.phase === "report"); });
    card.appendChild(night.length ? el("ul", { class: "news" }, night.map(function (x) { return el("li", { class: (x.bad ? "bad" : x.good ? "good" : "") + (x.big ? " big" : ""), text: x.text }); })) : el("p", { text: "A quiet night." }));
    var last = E.finished(st);
    card.appendChild(el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: last ? "Convoy arrives: see the report →" : "Next day →", onclick: function () {
      if (last) { finish(sc, st); return; }
      E.startLeg(st); app.step = "intel"; render();
    } })]));
  }

  function finish(sc, st) {
    app.results.push({ id: sc.id, code: sc.code, year: sc.year, tally: JSON.parse(JSON.stringify(st.tally)), grade: E.grade(st), history: sc.history, ships: sc.merchants.length });
    app.step = "done"; render(); window.scrollTo(0, 0);
  }

  /* ---------- Asdic (sonar) hunt ---------- */
  app.depthGuess = 1;
  function sonarStep(card, sc, st) {
    var h = st.sonarQueue[0], p = E.huntParts(st, h), n = st.sonarQueue.length;
    if (app.lastHunt) { card.appendChild(huntResult(app.lastHunt)); app.lastHunt = null; }
    card.appendChild(el("h2", { class: "sonar-h", text: "◎ Sonar contact" + (n > 1 ? " (" + n + " hunts waiting)" : "") }));
    card.appendChild(el("p", { text: p.e.name + " (" + p.e.cls + ") has a submerged U-boat on her Asdic. " +
      (h.hunting ? "You are hunting to exhaustion: up to " + h.maxRounds + " pings." : "Your orders are to get back to your station, so there is only time for about " + h.maxRounds + " pings.") }));
    var sonar = el("div", { class: "sonar" });
    sonar.appendChild(sonarPlot(h));
    var ro = el("dl", { class: "readout" });
    function rd(k, v, cls) { ro.appendChild(el("dt", { text: k })); ro.appendChild(el("dd", { class: cls || "", text: v })); }
    rd("Contact", h.decoy ? "Two echoes!" : h.contact ? "Holding" : "Lost", h.contact && !h.decoy ? "ok" : "bad");
    rd("Range", h.contact && !h.decoy ? E.fmt(h.range) + " yds" : "—");
    rd("Bearing", h.contact && !h.decoy ? (h.bearing === 0 ? "dead ahead" : (h.bearing < 0 ? "red " + (-h.bearing) : "green " + h.bearing) + "°") : "—");
    rd("Doppler", h.contact && !h.decoy && h.doppler ? h.doppler : "—");
    rd("Depth", h.depthFind ? (h.contact && !h.decoy ? E.DEPTHS[h.depth].label + " (Type 147B)" : "—") : "Unknown: this Asdic cannot measure depth", h.depthFind && h.contact ? "ok" : "");
    rd("Asdic", h.deaf ? "Deafened by explosions" : "Clear", h.deaf ? "bad" : "");
    rd("Ping", (h.round + 1) + " of " + h.maxRounds);
    sonar.appendChild(ro);
    card.appendChild(sonar);
    if (h.lines.length) card.appendChild(el("ol", { class: "pings small" }, h.lines.slice(-5).map(function (x) { return el("li", { class: x.kind, text: x.text }); })));
    var opts = E.sonarOptions(st, h);
    var row = el("div", { class: "btn-row" });
    function act(id, arg) { E.sonarAction(st, h, id, arg); if (h.done) app.lastHunt = h; render(); }
    if (h.decoy) {
      row.appendChild(el("button", { class: "btn primary", type: "button", text: "Echo A is the U-boat", onclick: function () { act("classify", "A"); } }));
      row.appendChild(el("button", { class: "btn primary", type: "button", text: "Echo B is the U-boat", onclick: function () { act("classify", "B"); } }));
      card.appendChild(el("p", { class: "notice warn small", text: h.decoy.kind === "wreck"
        ? "In shallow coastal water, old wrecks on the sea bed echo just like a U-boat, and a U-boat lying still on the bottom shows no Doppler either. Check each echo against the chart: a contact that is not a charted wreck may be your U-boat."
        : "The U-boat may have fired a Pillenwerfer: a canister that fizzes out a cloud of bubbles which echoes like a submarine. A real U-boat is moving, so its echo shows Doppler (a change in pitch). Bubbles just hang in the water and give a woolly echo." }));
    } else {
      if (opts.some(function (o) { return o.id === "dc" || o.id === "creep"; }) && !h.depthFind) {
        var fs = el("fieldset", { class: "choice depth" }, [el("legend", { text: "Depth-charge setting (your best guess)" })]);
        E.DEPTHS.forEach(function (d, i) {
          fs.appendChild(el("label", { class: "check" }, [el("input", { type: "radio", name: "depth", checked: app.depthGuess === i, onchange: function () { app.depthGuess = i; } }), el("span", { text: d.label })]));
        });
        card.appendChild(fs);
      }
      opts.forEach(function (o) {
        row.appendChild(el("button", { class: "btn" + (o.id === "dc" || o.id === "hh" || o.id === "squid" || o.id === "creep" ? " primary" : ""), type: "button", text: o.label, disabled: o.ok === false, title: o.ok === false ? o.why : null,
          onclick: function () { act(o.id, o.id === "dc" || o.id === "creep" ? app.depthGuess : null); } }));
      });
    }
    card.appendChild(row);
    var why = opts.filter(function (o) { return o.ok === false; }).map(function (o) { return o.label + ": " + o.why.toLowerCase() + "."; });
    if (why.length) card.appendChild(el("p", { class: "small muted", text: why.join(" ") }));
    card.appendChild(autoRow(st, h));
    card.appendChild(el("details", { class: "howsonar" }, [
      el("summary", { text: "How sonar (Asdic) worked" }),
      el("ul", { class: "small" }, [
        el("li", { text: "The escort sends out a “ping” of sound and listens for an echo off the U-boat's hull. The time for the echo to return gives the range; the direction the set is pointing gives the bearing." }),
        el("li", { text: "Asdic only works underwater. A U-boat on the surface, the way they attacked at night, is invisible to it. That is why radar mattered so much." }),
        el("li", { text: "Until 1944 it could not tell depth. Captains had to guess what depth to set their depth charges for, and U-boats usually dived deep to escape. The Type 147B set (1944) measured depth, and Squid's bombs were set from it automatically." }),
        el("li", { text: "Depth charges are dropped from the stern, so the escort has to pass right over the U-boat. Contact is lost in the last 200–300 yards, and the U-boat can dodge during that blind minute." }),
        el("li", { text: "Explosions churn the water and deafen Asdic for several minutes. Rough seas, cold and warm water layers, and the escort's own speed all make it worse." }),
        el("li", { text: "Hedgehog (1942) throws 24 bombs ahead of the ship while Asdic still holds contact. They only explode on a hit, so a miss does not deafen the set." }),
        el("li", { text: "Later in the war, escorts worked in pairs: one held contact from a distance and guided another into a silent “creeping attack” (Captain Walker's method)." })
      ])
    ]));
  }

  var OUTCOME = { kill: ["ok", "U-boat destroyed. "], captured: ["ok", "U-boat captured! "], damaged: ["ok", "U-boat damaged. "], escaped: ["warn", "U-boat escaped. "],
    slipped: ["bad", "The U-boat got through. "], survived: ["warn", "The raider breaks off. "] };
  function huntResult(h) {
    var last = h.lines.length ? h.lines[h.lines.length - 1].text : "";
    var o = OUTCOME[h.outcome] || OUTCOME.escaped;
    return el("div", { class: "notice " + o[0] }, [el("strong", { text: o[1] }), last]);
  }
  function autoRow(st, h) {
    var n = st.sonarQueue.length;
    return el("div", { class: "btn-row" }, [
      el("button", { class: "btn small-btn", type: "button", text: h.kind === "raider" ? "Let the commodore decide" : "Let the captain decide", onclick: function () { E.engageAuto(st, h); app.lastHunt = h.kind === "radar" ? null : h; render(); } }),
      n > 1 ? el("button", { class: "btn small-btn", type: "button", text: "Let captains decide all " + n, onclick: function () { while (st.sonarQueue.length) E.engageAuto(st, st.sonarQueue[0]); app.lastHunt = null; render(); } }) : null
    ]);
  }
  function pingLog(card, h) {
    if (h.lines.length) card.appendChild(el("ol", { class: "pings small" }, h.lines.slice(-5).map(function (x) { return el("li", { class: x.kind, text: x.text }); })));
  }
  function actButtons(card, st, h, primaryIds) {
    var opts = E.engageOptions(st, h), row = el("div", { class: "btn-row" });
    opts.forEach(function (o) {
      row.appendChild(el("button", { class: "btn" + (primaryIds.indexOf(o.id) >= 0 ? " primary" : ""), type: "button", text: o.label, disabled: o.ok === false, title: o.ok === false ? o.why : null,
        onclick: function () { E.engageAction(st, h, o.id, o.arg); if (h.done) app.lastHunt = h; render(); } }));
    });
    card.appendChild(row);
    var why = opts.filter(function (o) { return o.ok === false; }).map(function (o) { return o.label + ": " + o.why.toLowerCase() + "."; });
    if (why.length) card.appendChild(el("p", { class: "small muted", text: why.join(" ") }));
  }
  function queueNote(st) { var n = st.sonarQueue.length; return n > 1 ? " (" + n + " actions waiting)" : ""; }

  /* ---------- gun action: a U-boat on the surface ---------- */
  function gunStep(card, sc, st) {
    var h = st.sonarQueue[0], p = E.huntParts(st, h), g = h.g;
    if (app.lastHunt) { card.appendChild(huntResult(app.lastHunt)); app.lastHunt = null; }
    card.appendChild(el("h2", { class: "sonar-h", text: "⚓ Surface action" + queueNote(st) }));
    card.appendChild(el("p", { text: p.b.name + " has been forced to the surface. " + p.e.name + " (" + p.e.cls + ") must finish her before she dives again or her crew scuttle her." }));
    var box = el("div", { class: "sonar" });
    box.appendChild(gunPlot(h));
    var ro = el("dl", { class: "readout" });
    function rd(k, v, cls) { ro.appendChild(el("dt", { text: k })); ro.appendChild(el("dd", { class: cls || "", text: v })); }
    rd("Range", E.fmt(g.range) + " yds");
    rd("Light", !h.night ? "Daylight" : g.lit > 0 ? "Starshell burning" : "Dark", h.night && g.lit <= 0 ? "bad" : "ok");
    rd("U-boat", g.crew === "abandoning" ? "Crew abandoning ship" : g.uDmg >= 2 ? "Badly damaged" : "Damaged", g.crew === "abandoning" ? "ok" : "");
    rd("Her guns", g.suppressed ? "Silenced" : g.deckGun ? "88 mm deck gun and flak" : "Flak guns only (deck gun removed)", g.suppressed ? "ok" : "bad");
    rd("Your ship", g.eDmg >= 2 ? "Badly damaged" : g.eDmg ? "Hit" : "Undamaged", g.eDmg ? "bad" : "ok");
    rd("Main gun", E.gunOf(p.e));
    rd("Turn", (h.round + 1) + " of " + h.maxRounds);
    box.appendChild(ro);
    card.appendChild(box);
    pingLog(card, h);
    actButtons(card, st, h, ["star", "main", "ram", "shallow", "board"]);
    card.appendChild(autoRow(st, h));
    card.appendChild(el("details", { class: "howsonar" }, [
      el("summary", { text: "How surface actions worked" }),
      el("ul", { class: "small" }, [
        el("li", { text: "A U-boat on the surface is thin-skinned. One shell through her pressure hull means she can never dive again." }),
        el("li", { text: "At night gunners cannot hit what they cannot see. Escorts fired starshell: shells that burst high and release flares on parachutes." }),
        el("li", { text: "Close-range guns (pom-poms and Oerlikons) swept the U-boat's deck so her crew could not man their own guns." }),
        el("li", { text: "Ramming usually sank the U-boat but could wreck the escort. USS Borie rammed U-405 in November 1943 and sank herself the next day, so the Admiralty discouraged it." }),
        el("li", { text: "Crews often abandoned ship and scuttled. A fast boarding party could seize code books and the Enigma machine, as HMS Bulldog's did from U-110 in May 1941." })
      ])
    ]));
  }
  function gunPlot(h) {
    var g = h.g, W = 320, Hh = 130, dark = h.night && g.lit <= 0;
    var svg = s("svg", { class: "gun-plot" + (dark ? " dark" : ""), viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Side view: your escort on the left, the U-boat " + g.range + " yards away on the right." + (dark ? " It is dark." : "") });
    svg.appendChild(s("rect", { class: "gp-sky", x: 0, y: 0, width: W, height: 80 }));
    svg.appendChild(s("rect", { class: "gp-sea", x: 0, y: 80, width: W, height: Hh - 80 }));
    if (h.night && g.lit > 0) svg.appendChild(s("circle", { class: "gp-flare", cx: 250, cy: 22, r: 6 }));
    svg.appendChild(s("path", { class: "gp-ship", d: "M10 80 l8 -12 h50 l6 -10 h10 l4 10 h20 l-6 12 z" }));
    var ux = 110 + 190 * Math.min(1, g.range / 3000);
    svg.appendChild(s("path", { class: "gp-uboat" + (dark ? " faint" : ""), d: "M" + (ux - 26) + " 80 q26 -9 52 0 z M" + (ux - 4) + " 74 h10 v-10 h-10 z" }));
    if (g.crew === "abandoning") svg.appendChild(s("text", { class: "gp-lbl", x: ux, y: 100, "text-anchor": "middle", text: "crew in the water" }));
    svg.appendChild(s("text", { class: "gp-lbl", x: (60 + ux) / 2, y: 118, "text-anchor": "middle", text: E.fmt(g.range) + " yards" }));
    return svg;
  }

  /* ---------- radar plot at night ---------- */
  function radarStep(card, sc, st) {
    var h = st.sonarQueue[0], p = E.huntParts(st, h);
    if (app.lastHunt) { card.appendChild(huntResult(app.lastHunt)); app.lastHunt = null; }
    card.appendChild(el("h2", { class: "sonar-h", text: "◉ Radar contact" + queueNote(st) }));
    card.appendChild(el("p", { text: h.stage === "search"
      ? p.e.name + "'s " + E.RADAR[h.type].name + " shows several echoes. Which one is the U-boat? Merchant ships hold their places in the convoy, wave echoes come and go, and a U-boat is a small blip that keeps coming back and moves on her own toward the convoy."
      : "You are chasing blip " + h.target + ". Close in quietly in the dark and hope she doesn't see you, or light her up with starshell now." }));
    var box = el("div", { class: "sonar" });
    box.appendChild(radarPlot(h));
    var ro = el("dl", { class: "readout" });
    function rd(k, v, cls) { ro.appendChild(el("dt", { text: k })); ro.appendChild(el("dd", { class: cls || "", text: v })); }
    rd("Radar", "Type " + E.RADAR[h.type].short + (h.type === 1 ? " (metric, rough bearings)" : " (centimetric)"));
    rd("Range scale", E.fmt(h.maxR) + " yds");
    rd("Echoes", String(h.blips.length));
    if (h.stage === "chase") { var tb = h.blips.filter(function (b) { return b.L === h.target; })[0]; rd("Target", tb ? E.fmt(tb.r) + " yds, bearing " + tb.b + "°" : "Lost this sweep", tb ? "ok" : "bad"); }
    if (sc.params.metox && h.type === 1) rd("Warning", "U-boats carry Metox: they can hear Type 286", "bad");
    rd("Sweep", (h.round + 1) + " of " + h.maxRounds);
    box.appendChild(ro);
    card.appendChild(box);
    pingLog(card, h);
    actButtons(card, st, h, ["close", "star"]);
    card.appendChild(autoRow(st, h));
    card.appendChild(el("details", { class: "howsonar" }, [
      el("summary", { text: "How escort radar worked" }),
      el("ul", { class: "small" }, [
        el("li", { text: "Radar sends out pulses of radio waves and shows the echoes on a screen. Unlike Asdic, it sees ships on the surface: the only way to find a U-boat attacking on the surface at night." }),
        el("li", { text: "The screen shows everything: the convoy's own ships, other escorts, and “clutter” from waves near your own ship. A surfaced U-boat is a small echo, sometimes lost in the waves." }),
        el("li", { text: "The early Type 286 used a 1.5-metre wavelength and a fixed aerial, so bearings were rough. From late 1942 U-boats carried Metox, which could hear it." }),
        el("li", { text: "Type 271 (from 1941) used a 10-centimetre wavelength: sharper, longer-ranged, and Metox could not hear it. Type 277 (1943) was more powerful still and could even see a snorkel." }),
        el("li", { text: "Once she knew she had been seen, a U-boat dived. Then the hunt switched to Asdic." })
      ])
    ]));
  }
  function radarPlot(h) {
    var W = 300, R = 140, c = 150, MAXR = h.maxR;
    var svg = s("svg", { class: "radar-plot", viewBox: "0 0 " + W + " " + W, role: "img", "aria-label": "Radar screen centred on your ship; the convoy's course is up. Echoes: " + h.blips.map(function (b) { return b.L + " at " + b.r + " yards bearing " + b.b; }).join("; ") });
    function pt(brg, rng) { var a = brg * Math.PI / 180, r = R * Math.min(rng, MAXR) / MAXR; return [c + r * Math.sin(a), c - r * Math.cos(a)]; }
    svg.appendChild(s("circle", { class: "rp-bg", cx: c, cy: c, r: R }));
    [0.25, 0.5, 0.75, 1].forEach(function (f) { svg.appendChild(s("circle", { class: "rp-ring", cx: c, cy: c, r: R * f })); });
    svg.appendChild(s("text", { class: "rp-lbl", x: c + R * 0.72, y: c - R * 0.72 - 4, text: E.fmt(MAXR) + " yds" }));
    svg.appendChild(s("line", { class: "rp-ring", x1: c, y1: c - R, x2: c, y2: c + R }));
    svg.appendChild(s("line", { class: "rp-ring", x1: c - R, y1: c, x2: c + R, y2: c }));
    h.prev.forEach(function (b) { var q = pt(b.b, b.r); svg.appendChild(s("circle", { class: "rp-old", cx: q[0], cy: q[1], r: 3 })); });
    h.blips.forEach(function (b) {
      var q = pt(b.b, b.r);
      svg.appendChild(s("circle", { class: "rp-blip" + (h.target === b.L ? " target" : ""), cx: q[0], cy: q[1], r: b.size === 2 ? 5 : 3.5 }));
      svg.appendChild(s("text", { class: "rp-tag", x: q[0] + 7, y: q[1] + 4, text: b.L }));
    });
    svg.appendChild(s("path", { class: "sp-ship", d: "M" + c + " " + (c - 8) + "l5 10h-10z" }));
    svg.appendChild(s("text", { class: "rp-lbl", x: 4, y: 12, text: "Convoy course ↑" }));
    return svg;
  }

  /* ---------- surface raider ---------- */
  function raiderStep(card, sc, st) {
    var h = st.sonarQueue[0], r = h.rd, R = sc.raider;
    card.appendChild(el("h2", { class: "sonar-h", text: "☠ Surface raider: " + R.name }));
    card.appendChild(el("p", { text: "You give the orders as convoy commodore. Each turn is about ten minutes. Darkness is your friend: hold out until the light fails." }));
    var ro = el("dl", { class: "readout raider" });
    function rd(k, v, cls) { ro.appendChild(el("dt", { text: k })); ro.appendChild(el("dd", { class: cls || "", text: v })); }
    var jbName = h.escort ? E.huntParts(st, h).e.name : "Escort";
    rd("Light left", (h.maxRounds - h.round) + " turn" + (h.maxRounds - h.round === 1 ? "" : "s"), "");
    rd("Raider range", E.fmt(r.range) + " yds");
    rd(jbName, r.jb === "screen" ? "With the convoy" : r.jb === "engaging" ? "Fighting the raider (" + r.jbHits + " hit" + (r.jbHits === 1 ? "" : "s") + ")" : r.jb === "sunk" ? "Sunk" : "—", r.jb === "sunk" ? "bad" : r.jb === "engaging" ? "ok" : "");
    rd("Convoy", r.scattered ? "Scattered" : "In formation", r.scattered ? "ok" : "");
    rd("Smoke", r.smoke > 0 ? "Smoke screen up" : "Smoke floats for " + (2 - r.smokeUsed) + " more screen" + (2 - r.smokeUsed === 1 ? "" : "s"));
    rd("Ships lost", String(st.tally.sunk), st.tally.sunk ? "bad" : "");
    card.appendChild(ro);
    pingLog(card, h);
    actButtons(card, st, h, ["engage", "scatter", "smoke"]);
    card.appendChild(autoRow(st, h));
    card.appendChild(el("details", { class: "howsonar" }, [
      el("summary", { text: "Convoys against surface raiders" }),
      el("ul", { class: "small" }, [
        el("li", { text: "A pocket battleship's 11-inch guns could hit ships more than ten miles away, far beyond the range of an armed merchant cruiser's old 6-inch guns." }),
        el("li", { text: "An escort that turns to fight draws the raider's fire away from the merchant ships, for as long as she stays afloat." }),
        el("li", { text: "Scattering makes the raider chase ships one at a time. Smoke hides ships from her gunners. Darkness ends the gun battle." })
      ])
    ]));
  }

  function sonarPlot(h) {
    var W = 320, Hh = 190, ox = W / 2, oy = 178, R = 160, MAXR = 2500;
    var svg = s("svg", { class: "sonar-plot", viewBox: "0 0 " + W + " " + Hh, role: "img", "aria-label": "Asdic plot. The escort is at the bottom; ahead is up. " + (h.contact && !h.decoy ? "Echo at " + h.range + " yards." : "No steady echo.") });
    function pt(brg, rng) { var a = brg * Math.PI / 180, r = R * Math.min(rng, MAXR) / MAXR; return [ox + r * Math.sin(a), oy - r * Math.cos(a)]; }
    svg.appendChild(s("path", { class: "sp-bg", d: "M" + (ox - R) + " " + oy + "A" + R + " " + R + " 0 0 1 " + (ox + R) + " " + oy + "Z" }));
    [500, 1000, 1500, 2000, 2500].forEach(function (r) {
      var rr = R * r / MAXR;
      svg.appendChild(s("path", { class: "sp-ring", d: "M" + (ox - rr) + " " + oy + "A" + rr + " " + rr + " 0 0 1 " + (ox + rr) + " " + oy }));
      svg.appendChild(s("text", { class: "sp-lbl", x: ox + 3, y: oy - rr + 10, text: r === 2500 ? "2,500 yds" : E.fmt(r) }));
    });
    [-60, -30, 30, 60].forEach(function (b) { var q = pt(b, MAXR); svg.appendChild(s("line", { class: "sp-ring", x1: ox, y1: oy, x2: q[0], y2: q[1] })); });
    // the blind zone right next to the ship
    svg.appendChild(s("path", { class: "sp-blind", d: "M" + (ox - R * 250 / MAXR) + " " + oy + "A" + (R * 250 / MAXR) + " " + (R * 250 / MAXR) + " 0 0 1 " + (ox + R * 250 / MAXR) + " " + oy + "Z" }, s("title", { text: "Blind zone: contact is lost this close" })));
    if (h.decoy) {
      ["A", "B"].forEach(function (k) {
        var q = pt(h.decoy.bearings[k], h.range);
        svg.appendChild(s("line", { class: "sp-beam", x1: ox, y1: oy, x2: q[0], y2: q[1] }));
        svg.appendChild(s("circle", { class: "sp-echo", cx: q[0], cy: q[1], r: 6 }));
        svg.appendChild(s("text", { class: "sp-tag", x: q[0] + 9, y: q[1] + 4, text: k }));
      });
    } else if (h.contact) {
      var q = pt(h.bearing, h.range);
      svg.appendChild(s("line", { class: "sp-beam", x1: ox, y1: oy, x2: q[0], y2: q[1] }));
      svg.appendChild(s("circle", { class: "sp-echo" + (h.deaf ? " faint" : ""), cx: q[0], cy: q[1], r: 6 }));
    } else {
      var q2 = pt(h.bearing, h.range);
      svg.appendChild(s("text", { class: "sp-lost", x: q2[0], y: q2[1] + 6, "text-anchor": "middle", text: "?" }));
    }
    svg.appendChild(s("path", { class: "sp-ship", d: "M" + ox + " " + (oy - 12) + "l6 12h-12z" }));
    return svg;
  }

  /* ---------- tally / contacts / log ---------- */
  function tallyCard(sc, st) {
    var t = st.tally, h = sc.history;
    return el("section", { class: "card tally" }, [
      el("h2", { text: "The tally" }),
      el("div", { class: "stats" }, [
        stat(String(t.sunk), "ships sunk", "of " + st.merchants.length + " · history: " + h.sunk, t.sunk ? "bad" : ""),
        stat(fmt(t.grt), "tons (GRT) lost", "history: " + fmt(h.grt), t.grt ? "bad" : ""),
        stat(String(t.uboatsSunk), "U-boats sunk", "history: " + h.uboatsSunk, t.uboatsSunk ? "good" : ""),
        stat(String(t.uboatsDamaged), "U-boats damaged", "sent home for repairs", "")
      ]),
      el("p", { class: "small muted", text: plural(t.damaged, "ship") + " damaged · " + plural(t.forcedDown, "U-boat") + " forced to dive by day · " + plural(t.escortsLost, "escort") + " lost" + (t.escortsLostNames.length ? " (" + t.escortsLostNames.join(", ") + ")" : "") +
        (t.gunKills ? " · " + plural(t.gunKills, "U-boat") + " finished on the surface" : "") + (t.captured ? " · " + t.captured + " captured with code books" : "") })
    ]);
  }
  function stat(n, label, sub, cls) { return el("div", { class: "stat " + cls }, [el("span", { class: "stat-n", text: n }), el("span", { class: "stat-l", text: label }), el("span", { class: "stat-s", text: sub })]); }

  var STATUS_TXT = { pinned: "held down by sonar", contact: "in contact", approaching: "closing in", lost: "lost contact", returning: "damaged, heading home", sunk: "SUNK", gone: "left the battle", waiting: "", evaded: "" };
  function contactsCard(st) {
    var known = st.boats.filter(function (b) { return b.known; });
    var card = el("section", { class: "card" }, [el("h2", { text: "Known U-boats" })]);
    if (!known.length) { card.appendChild(el("p", { class: "muted small", text: "None identified yet. U-boats you detect, damage or sink appear here." })); return card; }
    card.appendChild(el("ul", { class: "boats" }, known.map(function (b) {
      return el("li", { class: b.status === "sunk" ? "sunk" : "" }, [
        el("strong", { text: b.name }), " ",
        el("span", { class: "muted small", text: "Type " + b.type + " · " + b.cdr }), " ",
        chip(STATUS_TXT[b.status] || b.status, b.status === "sunk" ? "on" : b.status === "contact" ? "off" : "")
      ]);
    })));
    return card;
  }

  function logCard(st) {
    var items = st.log.filter(function (x) { return !x.hidden; }).slice().reverse();
    return el("section", { class: "card" }, [
      el("details", null, [
        el("summary", { text: "Full signal log (" + items.length + " entries)" }),
        el("ol", { class: "log small" }, items.map(function (x) { return el("li", { class: x.bad ? "bad" : x.good ? "good" : "" }, [el("span", { class: "muted", text: "Day " + (x.leg + 1) + ": " }), x.text]); }))
      ])
    ]);
  }

  /* ---------- map ---------- */
  var K = MAP.width / ((MAP.lon1 - MAP.lon0) * Math.PI / 180);
  function ym(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  var YTOP = ym(MAP.lat1);
  function proj(p) { return [(p[0] - MAP.lon0) * Math.PI / 180 * K, (YTOP - ym(p[1])) * K]; }
  function destPoint(lon, lat, brg, nm) {
    var d = nm / 3440.065, b = brg * Math.PI / 180, f1 = lat * Math.PI / 180, l1 = lon * Math.PI / 180;
    var f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(b));
    var l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2));
    return [l2 * 180 / Math.PI, f2 * 180 / Math.PI];
  }
  function ringPath(lon, lat, nm) {
    var d = "";
    for (var a = 0; a <= 360; a += 6) { var q = proj(destPoint(lon, lat, a, nm)); d += (a ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }
    return d + "Z";
  }
  function mapLegend() {
    return el("div", { class: "legend small" }, [
      el("span", null, [el("i", { class: "lg air" }), "Air cover"]),
      el("span", null, [el("i", { class: "lg route" }), "Route"]),
      el("span", null, [el("i", { class: "lg loss" }), "Ship lost"]),
      el("span", null, [el("i", { class: "lg ub" }), "U-boat sunk"])
    ]);
  }
  function mapSvg(sc, st) {
    var lons = sc.waypoints.map(function (p) { return p[0]; }), lats = sc.waypoints.map(function (p) { return p[1]; });
    var a = proj([Math.max(MAP.lon0, Math.min.apply(null, lons) - 9), Math.min(MAP.lat1, Math.max.apply(null, lats) + 7)]);
    var b = proj([Math.min(MAP.lon1, Math.max.apply(null, lons) + 9), Math.max(MAP.lat0, Math.min.apply(null, lats) - 6)]);
    var vb = [a[0], a[1], b[0] - a[0], b[1] - a[1]];
    var svg = s("svg", { class: "map", viewBox: vb.map(function (v) { return v.toFixed(0); }).join(" "), role: "img", "aria-label": "Map showing the convoy route, the convoy's position and the area aircraft can reach" });
    var cpId = "clip-" + sc.id;
    svg.appendChild(s("defs", null, s("clipPath", { id: cpId }, s("rect", { x: vb[0], y: vb[1], width: vb[2], height: vb[3] }))));
    var g = s("g", { "clip-path": "url(#" + cpId + ")" });
    g.appendChild(s("rect", { class: "sea", x: vb[0], y: vb[1], width: vb[2], height: vb[3] }));
    // graticule
    for (var lo = -80; lo <= 10; lo += 10) { var p1 = proj([lo, MAP.lat0]), p2 = proj([lo, MAP.lat1]); g.appendChild(s("line", { class: "grat", x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1] })); }
    for (var la = 20; la <= 65; la += 10) { var q1 = proj([MAP.lon0, la]), q2 = proj([MAP.lon1, la]); g.appendChild(s("line", { class: "grat", x1: q1[0], y1: q1[1], x2: q2[0], y2: q2[1] })); }
    // air cover (union of rings, drawn as one translucent group)
    var ag = s("g", { class: "aircov" });
    (sc.air.bases || []).forEach(function (base) {
      ag.appendChild(s("path", { d: ringPath(base.lon, base.lat, base.nm) }));
    });
    g.appendChild(ag);
    g.appendChild(s("path", { class: "land", d: MAP.land }));
    (sc.air.bases || []).forEach(function (base) {
      var c = proj([base.lon, base.lat]);
      g.appendChild(s("circle", { class: "base", cx: c[0], cy: c[1], r: 4 }, s("title", { text: base.name + ": " + base.aircraft + " (about " + base.nm + " nautical miles)" })));
    });
    // route
    var full = sc.waypoints.map(proj).map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("");
    g.appendChild(s("path", { class: "route", d: full }));
    var trail = "";
    for (var i = 0; i <= st.leg; i++) { var pp = proj(E.legPos(sc, i)); trail += (i ? "L" : "M") + pp[0].toFixed(1) + " " + pp[1].toFixed(1); }
    if (st.leg > 0) g.appendChild(s("path", { class: "trail", d: trail }));
    // day markers
    for (var j = 0; j < sc.legs; j++) { var dp = proj(E.legPos(sc, j)); g.appendChild(s("circle", { class: "daydot" + (j <= st.leg ? " past" : ""), cx: dp[0], cy: dp[1], r: 2.5 })); }
    // losses by day
    var byLeg = {};
    st.merchants.forEach(function (m) { if (m.status === "sunk" && m.leg != null) byLeg[m.leg] = (byLeg[m.leg] || 0) + 1; });
    Object.keys(byLeg).forEach(function (l) {
      var c = proj(E.legPos(sc, Number(l)));
      for (var k = 0; k < byLeg[l]; k++) {
        var x = c[0] - 10 + (k % 5) * 5, y = c[1] + 9 + Math.floor(k / 5) * 5;
        g.appendChild(s("path", { class: "lossmark", d: "M" + (x - 2) + " " + (y - 2) + "l4 4m0 -4l-4 4" }));
      }
    });
    var subs = st.boats.filter(function (x) { return x.status === "sunk"; }).length;
    var cv = proj(st.pos);
    for (var u = 0; u < subs; u++) g.appendChild(s("circle", { class: "ubmark", cx: cv[0] + 12 + u * 6, cy: cv[1] - 10, r: 2.6 }));
    // endpoints
    var st0 = proj(sc.waypoints[0]), en = proj(sc.waypoints[sc.waypoints.length - 1]);
    g.appendChild(s("text", { class: "maplabel", x: st0[0] + 6, y: st0[1] + 14, text: sc.from.split(",")[0] }));
    g.appendChild(s("text", { class: "maplabel", x: en[0] + 6, y: en[1] - 6, text: sc.to }));
    // convoy
    g.appendChild(s("circle", { class: "convoy-halo", cx: cv[0], cy: cv[1], r: 11 }));
    g.appendChild(s("circle", { class: "convoy", cx: cv[0], cy: cv[1], r: 5 }, s("title", { text: "Convoy " + sc.code + ", day " + (st.leg + 1) })));
    svg.appendChild(g);
    return svg;
  }

  /* ---------- convoy screen diagram ---------- */
  function screenCard(st) {
    var card = el("section", { class: "card screen-card" }, [
      el("div", { class: "card-head" }, [el("h2", { text: "The escort screen" }), el("span", { class: "small muted", text: "Ahead is the top of the diagram" })])
    ]);
    card.appendChild(screenSvg(st));
    card.appendChild(el("p", { class: "small muted", text: "Green sectors are well covered, amber thinly, red not at all. Each escort also half-covers the sectors on either side of its station." }));
    card.appendChild(stationTable(st));
    return card;
  }

  function screenSvg(st) {
    var W = 420, H = 330, cx = W / 2, cy = H / 2;
    var svg = s("svg", { class: "screen", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Diagram of the convoy with escort stations" });
    var cov = E.coverage(st);
    E.STATIONS.forEach(function (stn, i) {
      var a0 = (stn.angle - 22.5 - 90) * Math.PI / 180, a1 = (stn.angle + 22.5 - 90) * Math.PI / 180, R = 150;
      var sc = E.covScore(cov[i]);
      var cls = sc >= 1 ? "good" : sc > 0 ? "thin" : "gap";
      svg.appendChild(s("path", { class: "wedge " + cls, d: "M" + cx + " " + cy + "L" + (cx + R * Math.cos(a0)).toFixed(1) + " " + (cy + R * 0.78 * Math.sin(a0)).toFixed(1) + "A" + R + " " + (R * 0.78) + " 0 0 1 " + (cx + R * Math.cos(a1)).toFixed(1) + " " + (cy + R * 0.78 * Math.sin(a1)).toFixed(1) + "Z" }, s("title", { text: stn.label + ": " + (cls === "gap" ? "no cover" : cls === "thin" ? "thin cover" : "covered") })));
    });
    // convoy ships
    var ships = st.merchants;
    var cols = st.formation === "broad" ? 9 : 5;
    var rows = Math.ceil(ships.length / cols), sw = 9, sh = 13, gx = 6, gy = 7;
    var bw = cols * sw + (cols - 1) * gx, bh = rows * sh + (rows - 1) * gy;
    var x0 = cx - bw / 2, y0 = cy - bh / 2;
    svg.appendChild(s("rect", { class: "convoy-box", x: x0 - 8, y: y0 - 8, width: bw + 16, height: bh + 16, rx: 8 }));
    ships.forEach(function (m, i) {
      var c = i % cols, r = Math.floor(i / cols), x = x0 + c * (sw + gx), y = y0 + r * (sh + gy);
      var cls = "ship " + m.status;
      if (m.status === "sunk") svg.appendChild(s("path", { class: cls, d: "M" + x + " " + y + "l" + sw + " " + sh + "m0 -" + sh + "l-" + sw + " " + sh }, s("title", { text: m.name + " (sunk)" })));
      else svg.appendChild(s("path", { class: cls, d: "M" + (x + sw / 2) + " " + y + "L" + (x + sw) + " " + (y + 4) + "L" + (x + sw) + " " + (y + sh) + "L" + x + " " + (y + sh) + "L" + x + " " + (y + 4) + "Z" }, s("title", { text: m.name + " (" + m.flag + ", " + fmt(m.grt) + " GRT)" + (m.status === "straggler" ? " — straggling" : "") })));
    });
    // escorts at stations
    var at = {};
    E.activeEscorts(st).forEach(function (e) { (at[e.station] = at[e.station] || []).push(e); });
    E.STATIONS.forEach(function (stn) {
      var list = at[stn.id] || [];
      var ang = (stn.angle - 90) * Math.PI / 180, R = 128;
      var x = cx + R * Math.cos(ang), y = cy + R * 0.78 * Math.sin(ang);
      list.forEach(function (e, k) {
        var yy = y + (k - (list.length - 1) / 2) * 15;
        var gEsc = s("g", { class: "esc" + (e.away ? " away" : "") }, [
          s("path", { d: "M" + x + " " + (yy - 6) + "l4 10h-8z" }),
          s("text", { x: x + (Math.cos(ang) < -0.3 ? -8 : 8), y: yy + 4, "text-anchor": Math.cos(ang) < -0.3 ? "end" : "start", text: e.name.replace(/^(HMS|HMCS|HMAS|USS|USCGC) /, "") + (e.away ? " (away)" : "") }),
          s("title", { text: e.name + ", " + e.cls })
        ]);
        svg.appendChild(gEsc);
      });
    });
    var extra = E.activeEscorts(st).filter(function (e) { return !E.isSector(e.station); });
    extra.forEach(function (e, k) {
      var lbl = { hunt: "hunting", straggler: "with stragglers", inside: "inside convoy", outside: "outside screen" }[e.station] || e.station;
      svg.appendChild(s("text", { class: "extra" + (e.station === "outside" ? " risky" : ""), x: 6, y: H - 8 - k * 14, text: e.name.replace(/^(HMS|HMCS|HMAS|USS|USCGC) /, "") + ": " + lbl }));
    });
    var strag = st.merchants.filter(function (m) { return m.status === "straggler"; }).length;
    if (strag) svg.appendChild(s("text", { class: "extra risky", x: W - 6, y: H - 8, "text-anchor": "end", text: plural(strag, "straggler") + " behind" }));
    return svg;
  }

  function stationTable(st) {
    var wrap = el("div", { class: "stations" });
    st.escorts.forEach(function (e) {
      if (e.status === "notyet") return;
      var row = el("div", { class: "srow" + (e.status !== "active" ? " gone" : "") });
      var sens = [e.radar ? E.RADAR[e.radar].short : null, e.hfdf ? "HF/DF" : null, e.hh ? "Hedgehog" : null, e.squid ? "Squid" : null, e.sonar === "147" ? "147B" : null].filter(Boolean);
      row.appendChild(el("div", { class: "sname" }, [
        el("strong", { text: e.name }),
        el("span", { class: "muted small", text: " " + e.cls + (sens.length ? " · " + sens.join(" · ") : " · sonar only") })
      ]));
      if (e.status !== "active") {
        row.appendChild(el("span", { class: "chip off", text: e.status === "sunk" ? "Sunk" : "Detached" }));
        wrap.appendChild(row); return;
      }
      var fuel = Math.max(0, Math.round(e.fuel));
      row.appendChild(el("div", { class: "fuel", title: "Fuel " + fuel + "%" }, [
        el("span", { class: "fuel-bar" + (fuel < 30 ? " low" : ""), style: "width:" + fuel + "%" }),
        el("span", { class: "sr", text: "Fuel " + fuel + "%" })
      ]));
      var id = "stn-" + e.id;
      var sel = el("select", { id: id, disabled: app.step === "report", onchange: function (ev) { e.station = ev.target.value; render(); } });
      var opts = e.kind === "carrier" || e.kind === "mac" ? E.JOBS.filter(function (j) { return j.id === "inside" || j.id === "outside"; })
        : E.STATIONS.map(function (x) { return { id: x.id, label: x.label }; }).concat(E.JOBS.filter(function (j) { return j.id === "hunt" || j.id === "straggler"; }));
      opts.forEach(function (o) { sel.appendChild(el("option", { value: o.id, selected: e.station === o.id, text: o.label })); });
      row.appendChild(el("label", { class: "sr", for: id, text: "Station for " + e.name }));
      row.appendChild(sel);
      wrap.appendChild(row);
    });
    return wrap;
  }

  /* ---------- after-action report ---------- */
  function renderAfterAction(sc) {
    var st = app.st, t = st.tally, h = sc.history, g = E.grade(st);
    main.appendChild(el("section", { class: "card report" }, [
      el("p", { class: "eyebrow", text: "After-action report · " + sc.dates }),
      el("h1", { text: "Convoy " + sc.code + " has arrived" }),
      el("p", { class: "grade", text: g.label }),
      compareTable(sc, t, h),
      el("h2", { text: "What really happened" }),
      el("p", { text: h.text })
    ]));
    // ships
    var lost = st.merchants.filter(function (m) { return m.status === "sunk"; });
    var shipTbl = el("table", { class: "tbl" }, [el("caption", { text: "Merchant ships: your crossing vs. history" }),
      el("thead", null, el("tr", null, [th("Ship"), th("Flag"), th("GRT"), th("In your crossing"), th("In 1939–45")]))]);
    var tb = el("tbody");
    st.merchants.slice().sort(function (a, b) { return (b.status === "sunk") - (a.status === "sunk"); }).forEach(function (m) {
      var mine = m.status === "sunk" ? "Sunk by " + m.by : m.status === "damaged" || m.status === "straggler" ? "Damaged" : "Arrived";
      tb.appendChild(el("tr", { class: m.status === "sunk" ? "row-bad" : "" }, [el("td", { text: m.name }), el("td", { text: m.flag }), el("td", { class: "num", text: fmt(m.grt) }), el("td", { text: mine }), el("td", { class: "small", text: m.hist })]));
    });
    shipTbl.appendChild(tb);
    var boatTbl = el("table", { class: "tbl" }, [el("caption", { text: "U-boats: your crossing vs. history" }),
      el("thead", null, el("tr", null, [th("U-boat"), th("Commander"), th("In your crossing"), th("What really happened")]))]);
    var tb2 = el("tbody");
    st.boats.forEach(function (b) {
      var mine = b.status === "sunk" ? "Sunk" : b.status === "returning" ? "Damaged, went home" : b.status === "evaded" || b.status === "waiting" ? "Never found the convoy" : (b.hits ? "Sank " + plural(b.hits, "ship") : "No success");
      if (b.status === "sunk" && b.hits) mine += " (after sinking " + plural(b.hits, "ship") + ")";
      tb2.appendChild(el("tr", { class: b.status === "sunk" ? "row-good" : "" }, [el("td", { text: b.name + " (Type " + b.type + ")" }), el("td", { text: b.cdr }), el("td", { text: mine }), el("td", { class: "small", text: b.hist })]));
    });
    boatTbl.appendChild(tb2);
    main.appendChild(el("section", { class: "card" }, [el("div", { class: "tbl-wrap" }, shipTbl)]));
    main.appendChild(el("section", { class: "card" }, [el("div", { class: "tbl-wrap" }, boatTbl)]));
    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "Lessons the Allies learned" }),
      el("ul", null, sc.lessons.map(function (l) { return el("li", { text: l }); })),
      el("h3", { text: "Think about it" }),
      el("ol", null, [
        el("li", { text: "Which of your decisions made the biggest difference to your losses? Why?" }),
        el("li", { text: "What technology or tactic did you wish you had? When did the Allies get it?" }),
        el("li", { text: "Compare your result with what really happened. What explains the difference?" })
      ])
    ]));
    var idx = B.SCENARIOS.indexOf(sc), next = B.SCENARIOS[idx + 1];
    main.appendChild(el("div", { class: "btn-row noprint" }, [
      el("button", { class: "btn", type: "button", text: "Print / save as PDF", onclick: function () { window.print(); } }),
      el("button", { class: "btn", type: "button", text: "Logbook", onclick: function () { go("log"); } }),
      el("button", { class: "btn", type: "button", text: "Play again", onclick: function () { startScenario(sc.id); } }),
      el("span", { class: "spacer" }),
      next ? el("button", { class: "btn primary", type: "button", text: "Next convoy: " + next.code + " (" + next.year + ") →", onclick: function () { startScenario(next.id); } }) : el("button", { class: "btn primary", type: "button", text: "See the big picture →", onclick: function () { go("big"); } })
    ]));
    if (lost.length === 0) main.insertBefore(el("p", { class: "notice ok", text: "Not a single merchant ship lost. Outstanding." }), main.firstChild.nextSibling);
  }

  function compareTable(sc, t, h) {
    var ratio = function (s, u) { return u ? (s / u).toFixed(1) : s ? "∞" : "—"; };
    return el("div", { class: "tbl-wrap" }, el("table", { class: "tbl compare" }, [
      el("thead", null, el("tr", null, [th(""), th("You"), th("History")])),
      el("tbody", null, [
        el("tr", null, [el("th", { scope: "row", text: "Merchant ships sunk" }), el("td", { class: "num", text: String(t.sunk) }), el("td", { class: "num", text: String(h.sunk) })]),
        el("tr", null, [el("th", { scope: "row", text: "Tonnage sunk (GRT)" }), el("td", { class: "num", text: fmt(t.grt) }), el("td", { class: "num", text: fmt(h.grt) })]),
        el("tr", null, [el("th", { scope: "row", text: "U-boats sunk" }), el("td", { class: "num", text: String(t.uboatsSunk) }), el("td", { class: "num", text: String(h.uboatsSunk) })]),
        el("tr", null, [el("th", { scope: "row", text: "Escorts lost" }), el("td", { class: "num", text: String(t.escortsLost) }), el("td", { class: "num", text: String(h.escortsLost || 0) })]),
        el("tr", null, [el("th", { scope: "row", text: "Ships sunk per U-boat sunk" }), el("td", { class: "num", text: ratio(t.sunk, t.uboatsSunk) }), el("td", { class: "num", text: ratio(h.sunk, h.uboatsSunk) })])
      ])
    ]));
  }

  /* ======================================================================
     Logbook
     ====================================================================== */
  function renderLogbook() {
    main.appendChild(el("h1", { text: "Logbook" }));
    main.appendChild(el("p", { class: "muted", text: "Every convoy you finish in this tab is recorded here. Nothing is saved: the logbook disappears when you close or reload the page, so print it if you need it." }));
    var allied = app.results.filter(function (r) { return (r.side || "allied") === "allied"; });
    var ub = window.BOTA_UB_UI.logbookCard();
    if (!allied.length && ub) { main.appendChild(ub); return; }
    if (!allied.length) {
      main.appendChild(el("div", { class: "card" }, [el("p", { text: "No convoys completed yet." }), el("button", { class: "btn primary", type: "button", text: "Choose a convoy", onclick: function () { go("briefing"); } })]));
      return;
    }
    var tot = { s: 0, g: 0, u: 0, hs: 0, hg: 0, hu: 0 };
    var tbl = el("table", { class: "tbl" }, [el("thead", null, el("tr", null, [th("Convoy"), th("Year"), th("Ships sunk (you / history)"), th("GRT sunk (you / history)"), th("U-boats sunk (you / history)"), th("Ships per U-boat"), th("Result")]))]);
    var tb = el("tbody");
    allied.forEach(function (r) {
      tot.s += r.tally.sunk; tot.g += r.tally.grt; tot.u += r.tally.uboatsSunk; tot.hs += r.history.sunk; tot.hg += r.history.grt; tot.hu += r.history.uboatsSunk;
      tb.appendChild(el("tr", null, [el("td", { text: r.code }), el("td", { text: String(r.year) }),
        el("td", { class: "num", text: r.tally.sunk + " / " + r.history.sunk }), el("td", { class: "num", text: fmt(r.tally.grt) + " / " + fmt(r.history.grt) }),
        el("td", { class: "num", text: r.tally.uboatsSunk + " / " + r.history.uboatsSunk }),
        el("td", { class: "num", text: r.tally.uboatsSunk ? (r.tally.sunk / r.tally.uboatsSunk).toFixed(1) : "—" }), el("td", { text: r.grade.label })]));
    });
    tb.appendChild(el("tr", { class: "total" }, [el("td", { text: "Total" }), el("td"), el("td", { class: "num", text: tot.s + " / " + tot.hs }), el("td", { class: "num", text: fmt(tot.g) + " / " + fmt(tot.hg) }), el("td", { class: "num", text: tot.u + " / " + tot.hu }), el("td", { class: "num", text: tot.u ? (tot.s / tot.u).toFixed(1) : "—" }), el("td")]));
    tbl.appendChild(tb);
    main.appendChild(el("div", { class: "card" }, [
      el("div", { class: "stats" }, [stat(String(tot.s), "ships sunk", "history: " + tot.hs, "bad"), stat(fmt(tot.g), "tons lost", "history: " + fmt(tot.hg), "bad"), stat(String(tot.u), "U-boats sunk", "history: " + tot.hu, "good")]),
      el("div", { class: "tbl-wrap" }, tbl),
      el("p", { class: "small muted", text: "The “exchange rate” (merchant ships lost for each U-boat sunk) is the best single measure of who was winning. Watch it fall as the years go by." }),
      el("div", { class: "btn-row noprint" }, [el("button", { class: "btn", type: "button", text: "Print / save as PDF", onclick: function () { window.print(); } })])
    ]));
    if (ub) main.appendChild(ub);
  }

  /* ======================================================================
     Technology & tactics
     ====================================================================== */
  function renderTech() {
    main.appendChild(el("h1", { text: "Technology & tactics" }));
    main.appendChild(el("p", { class: "lead", text: "The Battle of the Atlantic was a contest of adaptation. Each side changed its weapons and methods in answer to the other. Here is what changed, when, and how it works in the simulation." }));
    var years = [];
    B.TECH.forEach(function (t) { if (years.indexOf(t.year) < 0) years.push(t.year); });
    years.forEach(function (y) {
      var sec = el("section", { class: "year" }, [el("h2", { class: "year-h", text: y })]);
      var grid = el("div", { class: "tech-grid" });
      B.TECH.filter(function (t) { return t.year === y; }).forEach(function (t) {
        grid.appendChild(el("article", { class: "card tech " + (t.side === "German" ? "de" : "al") }, [
          el("span", { class: "side", text: t.side }),
          el("h3", { text: t.name }),
          el("p", { text: t.text }),
          el("p", { class: "small sim" }, [el("strong", { text: "In the simulation: " }), t.sim])
        ]));
      });
      sec.appendChild(grid);
      main.appendChild(sec);
    });
    var gl = el("dl", { class: "glossary" });
    B.GLOSSARY.forEach(function (g) { gl.appendChild(el("dt", { text: g[0] })); gl.appendChild(el("dd", { text: g[1] })); });
    main.appendChild(el("section", { class: "card" }, [el("h2", { text: "Glossary" }), gl]));
  }

  /* ======================================================================
     Big picture
     ====================================================================== */
  function renderBig() {
    var Y = B.YEARLY;
    main.appendChild(el("h1", { text: "The big picture, 1939–1945" }));
    main.appendChild(el("p", { class: "lead", text: "Your convoys were ten of the thousands that crossed the Atlantic. These charts show the whole war: in 1942 the U-boats sank more ships than ever, yet from mid-1943 they were dying faster than Germany could build them." }));
    var row = el("div", { class: "two" });
    row.appendChild(barChart("Merchant ships sunk by U-boats", Y, "ships", "c-ships", function (d) { return fmt(d.ships) + " ships · " + fmt(d.grt) + " GRT"; }));
    row.appendChild(barChart("U-boats lost", Y, "uboats", "c-uboats", function (d) { return fmt(d.uboats) + " U-boats lost"; }));
    main.appendChild(row);
    var tbl = el("table", { class: "tbl" }, [el("thead", null, el("tr", null, [th("Year"), th("Ships sunk by U-boats"), th("Tonnage (GRT)"), th("U-boats lost"), th("Ships sunk per U-boat lost")]))]);
    var tb = el("tbody");
    Y.forEach(function (d) {
      tb.appendChild(el("tr", null, [el("td", { text: d.year + (d.note ? " (" + d.note + ")" : "") }), el("td", { class: "num", text: fmt(d.ships) }), el("td", { class: "num", text: fmt(d.grt) }), el("td", { class: "num", text: fmt(d.uboats) }), el("td", { class: "num", text: (d.ships / d.uboats).toFixed(1) })]));
    });
    tbl.appendChild(tb);
    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "The exchange rate" }),
      el("p", { text: "In 1940 the U-boats sank about 24 ships for every U-boat lost. By 1944 they sank less than one. That collapse — not any single battle — is how the Allies won." }),
      el("div", { class: "tbl-wrap" }, tbl),
      el("p", { class: "small muted", text: "Sources: British official figures for Allied and neutral merchant ships sunk by U-boats in all waters, and U-boat losses from all causes (Costello & Hughes), as tabulated in the Wikipedia article “Battle of the Atlantic”. Other histories give slightly different totals." })
    ]));
    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "Why did the Allies win?" }),
      el("ul", null, [
        el("li", { text: "The convoy system itself: most convoys were never attacked at all, and ships sailing alone were sunk far more often." }),
        el("li", { text: "Shipbuilding: American yards built Liberty ships faster than the U-boats could sink them (from 1943)." }),
        el("li", { text: "Technology: centimetric radar, HF/DF, Hedgehog, Leigh Lights and acoustic torpedoes for aircraft." }),
        el("li", { text: "Air power: very-long-range aircraft and escort carriers closed the Air Gap in 1943." }),
        el("li", { text: "Intelligence: reading Enigma let convoys dodge the packs, and let hunters find the U-boats' refuelling submarines." }),
        el("li", { text: "Training and teamwork: escort groups, support groups and leaders such as Walker, Macintyre and Gretton." })
      ]),
      el("p", { class: "small muted", text: "About 3,500 Allied merchant ships and 175 warships were lost in the Atlantic, and over 70,000 Allied sailors, merchant seamen and airmen died. Of about 40,000 men who served in U-boats, around 30,000 were killed." })
    ]));
  }

  function barChart(title, data, key, cls, tip) {
    var W = 520, H = 280, pl = 46, pr = 10, pt = 14, pb = 30;
    var max = Math.max.apply(null, data.map(function (d) { return d[key]; }));
    var step = max > 600 ? 250 : 50, top = Math.ceil(max / step) * step;
    var svg = s("svg", { class: "chart", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": title + " by year; values are in the table below." });
    for (var v = 0; v <= top; v += step) {
      var y = pt + (H - pt - pb) * (1 - v / top);
      svg.appendChild(s("line", { class: "gridline", x1: pl, x2: W - pr, y1: y, y2: y }));
      svg.appendChild(s("text", { class: "axis", x: pl - 6, y: y + 4, "text-anchor": "end", text: fmt(v) }));
    }
    var bw = (W - pl - pr) / data.length;
    var tipEl = el("div", { class: "tip", hidden: true });
    data.forEach(function (d, i) {
      var h = (H - pt - pb) * d[key] / top, x = pl + i * bw + bw * 0.18, w = bw * 0.64, y = H - pb - h;
      var r = Math.min(4, w / 2, h);
      var path = "M" + x + " " + (H - pb) + "V" + (y + r) + "Q" + x + " " + y + " " + (x + r) + " " + y + "H" + (x + w - r) + "Q" + (x + w) + " " + y + " " + (x + w) + " " + (y + r) + "V" + (H - pb) + "Z";
      var bar = s("path", { class: "bar " + cls, d: path });
      var hit = s("rect", { class: "hit", x: pl + i * bw, y: pt, width: bw, height: H - pt - pb, tabindex: 0, "aria-label": d.year + ": " + tip(d) });
      function show() { tipEl.hidden = false; tipEl.textContent = d.year + (d.note ? " (" + d.note + ")" : "") + ": " + tip(d); bar.classList.add("hover"); }
      function hide() { tipEl.hidden = true; bar.classList.remove("hover"); }
      hit.addEventListener("mouseenter", show); hit.addEventListener("focus", show);
      hit.addEventListener("mouseleave", hide); hit.addEventListener("blur", hide);
      svg.appendChild(bar);
      svg.appendChild(s("text", { class: "axis", x: pl + i * bw + bw / 2, y: H - pb + 18, "text-anchor": "middle", text: d.year }));
      svg.appendChild(hit);
    });
    return el("section", { class: "card chart-card" }, [el("h2", { text: title }), el("div", { class: "chart-wrap" }, [svg, tipEl]), el("p", { class: "small muted", text: "Hover or tab to a bar for its value." })]);
  }

  window.BOTA_APP = { app: app, el: el, s: s, add: add, clear: clear, chip: chip, plural: plural, fmt: fmt, render: render, go: go, scn: scn, main: main,
    statusBar: statusBar, mapSvg: mapSvg, logCard: logCard, th: th, stat: stat, startScenario: startScenario, techChips: techChips };
  window.BOTA_RENDER = render;
})();
