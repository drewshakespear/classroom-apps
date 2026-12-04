/* Battle of the Atlantic — the U-boat side (user interface). Loaded after app.js.
   No storage, no network. All text is added with textContent. */
(function () {
  "use strict";
  var A = window.BOTA_APP, U = window.BOTA_UBOAT, E = window.BOTA_ENGINE, B = window.BOTA;
  var app = A.app, el = A.el, s = A.s, add = A.add, fmt = A.fmt, plural = A.plural, main = A.main;
  function render() { A.render(); }
  function sc() { return A.scn(); }

  /* ---------- briefing card ---------- */
  function scenarioCard(scn, i, done) {
    var boats = U.playable(scn);
    var aces = boats.filter(function (b) { return b.ace; }).map(function (b) { return b.n; });
    return el("article", { class: "card scn" }, [
      el("div", { class: "scn-top" }, [el("span", { class: "scn-num", text: String(i + 1) }), el("span", { class: "scn-era", text: scn.era })]),
      el("h2", { text: "Attack convoy " + scn.code }),
      el("p", { class: "muted small", text: scn.dates + " · " + scn.from + " → " + scn.to }),
      el("p", { text: boats.length ? (U.ERA[scn.year] || "") : "No U-boats attacked this convoy: the threat was a German surface warship. Play it from the Allied side." }),
      boats.length ? el("p", { class: "small muted", text: plural(boats.length, "U-boat") + " to choose from" + (aces.length ? ", including the ace" + (aces.length > 1 ? "s " : " ") + aces.join(", ") : "") + ". Escorts: " + scn.escorts.length + "." }) : null,
      done ? el("p", { class: "notice ok small", text: "Your last patrol in " + done.boat + ": " + plural(done.ships, "ship") + " sunk, " + fmt(done.tons) + " tons (" + done.label + ")." }) : null,
      el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: boats.length ? (done ? "Sail again" : "Choose a U-boat") : "Allied side only", disabled: !boats.length, onclick: function () { A.startScenario(scn.id); } })])
    ]);
  }

  /* ---------- operations ---------- */
  function renderOps() {
    var scn = sc();
    if (!scn) { main.appendChild(el("div", { class: "card" }, [el("h1", { text: "Operations" }), el("p", { text: "Choose a convoy on the Briefing page first." }), el("button", { class: "btn primary", type: "button", text: "Go to Briefing", onclick: function () { A.go("briefing"); } })])); return; }
    if (app.ubStep === "setup" || !app.st || !app.st.u) { renderSetup(scn); return; }
    if (app.ubStep === "done") { renderAfter(scn); return; }
    var st = app.st;
    main.appendChild(A.statusBar(scn, st));
    var grid = el("div", { class: "ops-grid" }), left = el("div", { class: "ops-left" }), right = el("div", { class: "ops-right" });
    left.appendChild(el("section", { class: "card map-card", "aria-label": "Map of the North Atlantic" }, [
      el("div", { class: "card-head" }, [el("h2", { text: "Convoy " + scn.code + ": " + scn.from + " → " + scn.to }), el("span", { class: "small muted", text: "The blue dot is the convoy. Green circles show where Allied aircraft can reach." })]),
      A.mapSvg(scn, st)
    ]));
    left.appendChild(lookoutCard(st));
    right.appendChild(panel(scn, st));
    right.appendChild(boatCard(st));
    right.appendChild(packCard(st));
    grid.appendChild(left); grid.appendChild(right);
    main.appendChild(grid);
  }

  function renderSetup(scn) {
    var boats = U.playable(scn);
    if (!app.ubBoat || !boats.some(function (b) { return b.n === app.ubBoat; })) app.ubBoat = (boats.filter(function (b) { return b.ace; })[0] || boats[0]).n;
    main.appendChild(el("section", { class: "card setup" }, [
      el("p", { class: "eyebrow", text: scn.era + " · U-boat side" }),
      el("h1", { text: "Attack convoy " + scn.code }),
      el("p", { class: "muted", text: scn.dates + " · " + scn.from + " → " + scn.to + " · " + scn.speed }),
      el("p", { text: U.ERA[scn.year] || "" }),
      el("p", { text: "Your orders from U-boat headquarters (BdU): find convoy " + scn.code + ", report it so the pack can gather, and sink as much shipping as you can. Every ton sunk is food, fuel or weapons that will not reach Britain. But your first duty to your crew is to bring them home." }),
      el("div", { class: "chips" }, A.techChips(scn))
    ]));
    var fs = el("fieldset", { class: "choice" }, [el("legend", { text: "Choose your U-boat" })]);
    boats.forEach(function (b) {
      fs.appendChild(el("label", { class: "opt" }, [
        el("input", { type: "radio", name: "ubboat", value: b.n, checked: app.ubBoat === b.n, onchange: function () { app.ubBoat = b.n; } }),
        el("span", null, [
          el("strong", { text: b.n + " · " + b.cdr + (b.ace ? " (ace)" : "") }),
          el("span", { class: "small muted", text: "Type " + b.type + (b.pack ? " · group “" + b.pack + "”" : " · hunting alone") + " · " + (b.first ? "first to find the convoy, on day " + (b.leg + 1) : "joins the attack on day " + (b.leg + 1)) })
        ])
      ]));
    });
    var esc = el("ul", { class: "small" }, scn.escorts.map(function (e) { return el("li", { text: e.n + " (" + e.c + ")" + ((e.join || 0) ? ", joins on day " + (e.join + 1) : "") }); }));
    main.appendChild(el("div", { class: "two" }, [
      el("div", { class: "card" }, [fs, el("p", { class: "small muted", text: "A Type VII carries 14 torpedoes, a bigger Type IX carries 22." })]),
      el("div", { class: "card" }, [
        el("h2", { text: "What intelligence says about the convoy" }),
        el("p", { text: plural(scn.merchants.length, "merchant ship") + ". " + scn.speed + "." }),
        el("details", null, [el("summary", { text: "The escorts (" + scn.escorts.length + ")" }), esc]),
        el("p", { class: "small muted", text: "You will not see the escorts' radar, sonar or code-breakers. You will find out what they can do the hard way." }),
        el("div", { class: "btn-row" }, [
          el("button", { class: "btn", type: "button", text: "← Back", onclick: function () { A.go("briefing"); } }),
          el("span", { class: "spacer" }),
          el("button", { class: "btn primary", type: "button", text: "Sail →", onclick: function () {
            app.st = U.create(scn, app.ubBoat, Math.random);
            U.startLeg(app.st); app.ubStep = "play"; app.ubAgain = false; render();
          } })
        ])
      ])
    ]));
  }

  /* ---------- the phase panel ---------- */
  function lines(card, st) {
    if (st.u.lines.length) card.appendChild(el("ol", { class: "pings small" }, st.u.lines.slice(-8).map(function (x) { return el("li", { class: x.kind, text: x.text }); })));
  }
  function choiceButtons(card, opts, onPick, primary) {
    var row = el("div", { class: "ub-choices" });
    opts.forEach(function (o, i) {
      row.appendChild(el("button", { class: "btn ub-choice" + (i === 0 && primary ? " primary" : ""), type: "button", disabled: o.ok === false, title: o.ok === false ? o.why : null, onclick: function () { onPick(o.id); render(); } }, [
        el("strong", { text: o.label }), o.hint ? el("span", { class: "small", text: o.hint }) : null
      ]));
    });
    card.appendChild(row);
    var why = opts.filter(function (o) { return o.ok === false; }).map(function (o) { return o.label + ": " + o.why.toLowerCase() + "."; });
    if (why.length) card.appendChild(el("p", { class: "small muted", text: why.join(" ") }));
  }

  function panel(scn, st) {
    var card = el("section", { class: "card phase", "aria-live": "polite" });
    var steps = [["dawn", "Dawn"], ["day", "Day"], ["night", "Night"], ["report", "Morning"]];
    var idx = steps.map(function (x) { return x[0]; }).indexOf(st.u.step);
    var bar = el("ol", { class: "steps" });
    steps.forEach(function (x, i) { bar.appendChild(el("li", { class: i === idx ? "now" : i < idx ? "past" : "", text: x[1] })); });
    card.appendChild(bar);
    var ev = st.u.ev;
    if (ev && (ev.kind === "hunt" || ev.kind === "huntover")) { huntStep(card, st); return card; }
    if (ev) { eventStep(card, st, ev); return card; }
    if (st.u.ended && st.u.step === "report" || st.u.ended && !ev) { endStep(card, scn, st); return card; }
    if (st.u.step === "dawn") {
      card.appendChild(el("h2", { text: "Dawn, day " + (st.leg + 1) }));
      card.appendChild(el("p", { class: "notice", text: E.WEATHER[st.weather].icon + " " + E.WEATHER[st.weather].label + ". " + (st.air.length && E.flyable(st) ? "Allied aircraft can reach this part of the ocean." : st.air.length ? "Aircraft could reach you here, but the weather keeps them grounded." : "No Allied aircraft can reach you here.") }));
      lines(card, st);
      card.appendChild(el("p", { text: statusText(st) }));
      choiceButtons(card, U.dawnOptions(st), function (id) { U.dawnAct(st, id); }, true);
    } else if (st.u.step === "day") {
      card.appendChild(el("h2", { text: "Daylight, day " + (st.leg + 1) }));
      lines(card, st);
      card.appendChild(el("p", { text: "The convoy is in sight. How will you spend the daylight hours?" }));
      choiceButtons(card, U.dayOptions(st), function (id) { U.dayAct(st, id); }, false);
    } else if (st.u.step === "night") nightStep(card, scn, st);
    else reportStep(card, scn, st);
    return card;
  }

  function statusText(st) {
    var b = st.u.boat;
    return { waiting: "You are on your patrol line, waiting for the convoy.", approaching: "Another boat has found the convoy. You are racing to join the attack.",
      contact: "You have the convoy in sight.", lost: "You have lost touch with the convoy.", evaded: "The convoy has slipped past your patrol line.", gone: "You are out of the battle." }[b.status] || "";
  }

  var EV_TITLE = { air: "✈ Aircraft!", rundown: "⚠ Escort closing!", metox: "⚠ Radar warning", spotted: "⚠ You have been seen!" };
  function eventStep(card, st, ev) {
    card.appendChild(el("h2", { class: "sonar-h", text: EV_TITLE[ev.kind] || "Alarm!" }));
    lines(card, st);
    var opts = ev.kind === "air" ? U.airOptions(st) : ev.kind === "rundown" ? U.rundownOptions(st) : ev.kind === "metox" ? U.metoxOptions(st) : U.spottedOptions(st);
    var act = ev.kind === "air" ? U.airAct : ev.kind === "rundown" ? U.rundownAct : ev.kind === "metox" ? U.metoxAct : U.spottedAct;
    choiceButtons(card, opts, function (id) { act(st, id); }, true);
  }

  /* ---------- night ---------- */
  function nightStep(card, scn, st) {
    if (!st.u.seen) U.dusk(st);
    var b = st.u.boat, a = st.u.attack;
    card.appendChild(el("h2", { text: "Night, day " + (st.leg + 1) }));
    lines(card, st);
    if (a && a.targets.length) { targetPicker(card, st, a); return; }
    if (b.status !== "contact" || st.u.torps <= 0) {
      card.appendChild(el("p", { text: b.status !== "contact" ? "You are not in contact with the convoy tonight. You listen to the radio as other boats of the pack go in." : "You have no torpedoes left." }));
      card.appendChild(el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: "Wait for dawn →", onclick: function () { U.finishNight(st); render(); } })]));
      return;
    }
    if (st.u.attacksTonight > 0 && !app.ubAgain) {
      card.appendChild(el("p", { text: "You have " + plural(st.u.torps, "torpedo") + " left." }));
      choiceButtons(card, U.againOptions(st), function (id) {
        if (id === "withdraw") { U.finishNight(st); app.ubAgain = false; } else app.ubAgain = true;
      }, true);
      return;
    }
    planForm(card, st);
  }

  function planForm(card, st) {
    if (app.ubSector == null) app.ubSector = 1;
    if (!app.ubMode) app.ubMode = "surface";
    card.appendChild(el("p", { text: "Darkness falls. The escorts have taken their night stations. Your lookouts' sketch shows what they could make out: an empty sector on the sketch may simply be one where they could not see an escort." }));
    var fs = el("fieldset", { class: "choice" }, [el("legend", { text: "Approach the convoy from" })]);
    var grid = el("div", { class: "checks sectors" });
    E.STATIONS.forEach(function (stn, i) {
      var seen = (st.u.seen[stn.id] || []).length;
      grid.appendChild(el("label", { class: "check" }, [
        el("input", { type: "radio", name: "sector", checked: app.ubSector === i, onchange: function () { app.ubSector = i; render(); } }),
        el("span", { text: stn.label + (seen ? " · " + plural(seen, "escort") + " seen" : " · none seen") })
      ]));
    });
    fs.appendChild(grid);
    card.appendChild(fs);
    var md = el("fieldset", { class: "choice" }, [el("legend", { text: "How to attack" })]);
    [["surface", "On the surface", "Fast, and Asdic cannot hear you. But radar and lookouts can see you."],
     ["inside", "On the surface, inside the convoy columns", "Kretschmer's tactic: point-blank range among the ships. Deadly, but if you are caught there is no escape."],
     ["submerged", "Submerged, at periscope depth", "Radar cannot see you, but Asdic can hear you, and at 7 knots you may not get into position."]].forEach(function (o) {
      md.appendChild(el("label", { class: "opt" }, [
        el("input", { type: "radio", name: "mode", checked: app.ubMode === o[0], onchange: function () { app.ubMode = o[0]; } }),
        el("span", null, [el("strong", { text: o[1] }), el("span", { class: "small muted", text: o[2] })])
      ]));
    });
    card.appendChild(md);
    card.appendChild(el("div", { class: "btn-row" }, [
      el("button", { class: "btn primary", type: "button", text: "Attack", onclick: function () {
        app.ubAgain = false;
        U.beginAttack(st, app.ubSector, app.ubMode === "inside" ? "surface" : app.ubMode, app.ubMode === "inside", false); render();
      } }),
      el("button", { class: "btn", type: "button", text: st.u.attacksTonight ? "Withdraw until dawn" : "Stay clear of the convoy tonight", onclick: function () { app.ubAgain = false; U.finishNight(st); render(); } })
    ]));
  }

  function targetPicker(card, st, a) {
    if (!app.ubSpread || app.ubSpread > st.u.torps) app.ubSpread = Math.min(2, st.u.torps);
    card.appendChild(el("p", { text: "Targets in sight. Choose how many torpedoes to fire, then pick your target. A fan of several torpedoes is more likely to hit, but you only have " + plural(st.u.torps, "torpedo") + " left." }));
    var fs = el("fieldset", { class: "choice" }, [el("legend", { text: "Torpedoes to fire" })]);
    var row = el("div", { class: "checks" });
    [1, 2, 3, 4].forEach(function (n) {
      if (n > st.u.torps) return;
      row.appendChild(el("label", { class: "check" }, [el("input", { type: "radio", name: "spread", checked: app.ubSpread === n, onchange: function () { app.ubSpread = n; } }), el("span", { text: n === 1 ? "1 torpedo" : n + " in a fan" })]));
    });
    fs.appendChild(row);
    card.appendChild(fs);
    var list = el("div", { class: "ub-choices" });
    a.targets.forEach(function (t) {
      list.appendChild(el("button", { class: "btn ub-choice", type: "button", onclick: function () { U.fire(st, t.id, t.escort ? 1 : app.ubSpread); render(); } }, [
        el("strong", { text: t.escort ? "Gnat at the escort " + t.name : t.name }),
        el("span", { class: "small", text: t.escort ? t.cls + " · about " + fmt(t.range) + " m · an acoustic torpedo that homes on her propellers" : t.flag + " · " + fmt(t.grt) + " tons · about " + fmt(t.range) + " m" })
      ]));
    });
    card.appendChild(list);
  }

  function reportStep(card, scn, st) {
    card.appendChild(el("h2", { text: "Morning after night " + (st.leg + 1) }));
    lines(card, st);
    var news = st.legLog.filter(function (x) { return !x.hidden && (x.phase === "night" || x.phase === "report") && x.by !== st.u.boat.name; });
    if (news.length) {
      card.appendChild(el("h3", { text: "Signals from the rest of the pack" }));
      card.appendChild(el("ul", { class: "news" }, news.map(function (x) { return el("li", { class: x.kind === "loss" ? "good" : x.kind === "kill" ? "bad" : "", text: packText(x) }); })));
    }
    var last = U.finished(st);
    card.appendChild(el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: last ? "End of patrol: see the report →" : "Next day →", onclick: function () {
      if (last) { finish(scn, st); return; }
      U.startLeg(st); render();
    } })]));
  }
  // The pack's night, seen from the German side: Allied successes become losses.
  function packText(x) { return x.text; }

  function endStep(card, scn, st) {
    card.appendChild(el("h2", { text: st.u.ended === "sunk" ? "Lost at sea" : st.u.ended === "captured" ? "Captured" : "Patrol over" }));
    lines(card, st);
    card.appendChild(el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: "See the patrol report →", onclick: function () { finish(scn, st); } })]));
  }

  function finish(scn, st) {
    U.wrapUp(st);
    var g = U.grade(st);
    app.results.push({ side: "axis", id: scn.id, code: scn.code, year: scn.year, boat: st.u.boat.name, cdr: st.u.boat.cdr, tons: g.tons, ships: g.ships, label: g.label, survived: g.survived, ended: st.u.ended, escorts: st.u.escortsSunk.length, tally: JSON.parse(JSON.stringify(st.tally)), history: scn.history });
    app.ubStep = "done"; render(); window.scrollTo(0, 0);
  }

  /* ---------- being hunted ---------- */
  function huntStep(card, st) {
    var h = st.u.hunt, e = U.escort(st, h.escort);
    card.appendChild(el("h2", { class: "sonar-h", text: "◎ Depth-charge attack: you are being hunted" }));
    card.appendChild(el("p", { text: e.name + " (" + e.cls + ") is hunting you with Asdic. You cannot see her; you can only listen. Asdic can't tell how deep you are" + (e.sonar === "147" ? " (but this one can: Type 147B)" : "") + ", and in the last minute of a depth-charge run she loses you under her bow." }));
    var box = el("div", { class: "sonar" });
    box.appendChild(depthPlot(st, h, e));
    var ro = el("dl", { class: "readout" });
    function rd(k, v, cls) { ro.appendChild(el("dt", { text: k })); ro.appendChild(el("dd", { class: cls || "", text: v })); }
    rd("Asdic", h.done ? "—" : h.contact ? (h.runIn ? "Attack run! Propellers racing" : "Pinging on your hull") : "Searching", h.contact ? "bad" : "ok");
    rd("Depth", U.DEPTHS[h.depth].label);
    rd("Hull", ["Sound", "Damaged, leaking", "Badly damaged", "Breaking up"][st.u.hull], st.u.hull ? "bad" : "ok");
    rd("Running", h.silent ? "Silent, 2 knots" : "Normal");
    if (h.decoys) rd("Decoys", plural(h.decoys, "Pillenwerfer"));
    rd("Time", "Hour " + Math.min(h.round + 1, h.maxRounds) + " (she may hunt for " + plural(h.maxRounds, "hour") + ")");
    box.appendChild(ro);
    card.appendChild(box);
    card.appendChild(el("ol", { class: "pings small" }, h.lines.slice(-6).map(function (x) { return el("li", { class: x.kind, text: x.text }); })));
    if (h.done || st.u.ev.kind === "huntover") {
      card.appendChild(el("div", { class: "btn-row" }, [el("button", { class: "btn primary", type: "button", text: "Continue", onclick: function () { U.huntOver(st); render(); } })]));
      return;
    }
    var opts = U.huntOptions(st), row = el("div", { class: "btn-row" });
    opts.forEach(function (o) {
      row.appendChild(el("button", { class: "btn" + ((o.id === "turn" && h.runIn) || (o.id === "deep" && !h.runIn) ? " primary" : ""), type: "button", text: o.label, disabled: o.ok === false, title: o.ok === false ? o.why : null, onclick: function () { U.huntAct(st, o.id); render(); } }));
    });
    card.appendChild(row);
    card.appendChild(el("details", { class: "howsonar" }, [
      el("summary", { text: "How U-boats escaped depth charges" }),
      el("ul", { class: "small" }, [
        el("li", { text: "Depth charges sink slowly and must be set to explode at a chosen depth. Going deeper made the escort's guess harder and gave you more time." }),
        el("li", { text: "When an escort began its attack run, its propellers speed up. That was the moment to turn hard: the escort lost Asdic contact in the last few hundred metres and could not follow the turn." }),
        el("li", { text: "Silent running made you harder to hear and to hold on Asdic, but you could barely move." }),
        el("li", { text: "Hedgehog (1942) and Squid (1943–44) were fired ahead while the escort still had contact: no warning, and no blind minute. A creeping attack by two escorts gave no warning either." })
      ])
    ]));
  }
  function depthPlot(st, h, e) {
    var W = 300, H = 170, sea = 24, maxD = 230;
    function y(d) { return sea + (H - sea - 8) * d / maxD; }
    var svg = s("svg", { class: "depth-plot", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Side view: the escort on the surface and your U-boat at " + U.DEPTHS[h.depth].short + "." });
    svg.appendChild(s("rect", { class: "dp-sky", x: 0, y: 0, width: W, height: sea }));
    svg.appendChild(s("rect", { class: "dp-sea", x: 0, y: sea, width: W, height: H - sea }));
    [[50, "50 m"], [120, "120 m"], [200, "200 m"]].forEach(function (d) {
      svg.appendChild(s("line", { class: "dp-line", x1: 0, y1: y(d[0]), x2: W, y2: y(d[0]) }));
      svg.appendChild(s("text", { class: "dp-lbl", x: 4, y: y(d[0]) - 3, text: d[1] }));
    });
    var depthM = [14, 50, 120, 200][h.depth];
    var ex = h.contact ? 150 - Math.min(110, h.range / 18) : 40;
    svg.appendChild(s("path", { class: "dp-ship", d: "M" + (ex - 22) + " " + sea + " l4 -9 h30 l4 -6 h6 l2 6 h6 l-4 9 z" }));
    if (h.contact) svg.appendChild(s("path", { class: "dp-ping", d: "M" + ex + " " + (sea + 4) + " L190 " + (y(depthM) - 6) + " L210 " + (y(depthM) - 6) + " Z" }));
    svg.appendChild(s("path", { class: "dp-boat", d: "M176 " + y(depthM) + " q24 -8 48 0 q-24 8 -48 0 z M196 " + (y(depthM) - 4) + " h8 v-6 h-8 z" }));
    return svg;
  }

  /* ---------- side cards ---------- */
  function lookoutCard(st) {
    var card = el("section", { class: "card screen-card" }, [el("div", { class: "card-head" }, [el("h2", { text: "Your lookouts' sketch" }), el("span", { class: "small muted", text: "The convoy's course is up" })])]);
    var W = 360, H = 280, cx = W / 2, cy = H / 2;
    var svg = s("svg", { class: "screen", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Sketch of the convoy and the escorts your lookouts have seen" });
    svg.appendChild(s("rect", { class: "convoy-box", x: cx - 50, y: cy - 34, width: 100, height: 68, rx: 8 }));
    svg.appendChild(s("text", { class: "extra", x: cx, y: cy + 4, "text-anchor": "middle", text: plural(E.afloat(st).length, "ship") }));
    var seen = st.u.seen || {};
    E.STATIONS.forEach(function (stn, i) {
      var ang = (stn.angle - 90) * Math.PI / 180, R = 112, x = cx + R * Math.cos(ang), yy = cy + R * 0.82 * Math.sin(ang);
      var list = seen[stn.id] || [];
      var picked = st.u.step === "night" && app.ubSector === i;
      if (picked) svg.appendChild(s("circle", { class: "ub-pick", cx: x, cy: yy, r: 20 }));
      if (!st.u.seen) svg.appendChild(s("text", { class: "extra", x: x, y: yy + 4, "text-anchor": "middle", text: "·" }));
      else if (!list.length) svg.appendChild(s("text", { class: "extra", x: x, y: yy + 4, "text-anchor": "middle", text: "?" }, s("title", { text: stn.label + ": no escort seen" })));
      list.forEach(function (e, k) {
        var y2 = yy + (k - (list.length - 1) / 2) * 14;
        svg.appendChild(s("path", { class: "esc-seen", d: "M" + x + " " + (y2 - 6) + "l4 10h-8z" }, s("title", { text: stn.label + ": an escort (" + e.cls + ")" })));
      });
    });
    card.appendChild(svg);
    card.appendChild(el("p", { class: "small muted", text: st.u.seen ? "Triangles are escorts your lookouts made out at dusk. “?” means they saw none there, which does not mean there is none." : "At dusk your lookouts will try to make out where the escorts are." }));
    return card;
  }

  function boatCard(st) {
    var u = st.u, b = u.boat, tons = u.sunk.reduce(function (a, x) { return a + x.grt; }, 0);
    var card = el("section", { class: "card tally" }, [el("h2", { text: b.name + " · " + b.cdr })]);
    card.appendChild(el("div", { class: "stats" }, [
      A.stat(String(u.sunk.length), "ships sunk", fmt(tons) + " tons", u.sunk.length ? "good" : ""),
      A.stat(u.torps + "/" + u.maxTorps, "torpedoes", "Type " + b.type, u.torps ? "" : "bad"),
      A.stat(["Sound", "Damaged", "Badly damaged", "Sinking"][u.hull], "hull", u.hull ? "repairs needed" : "", u.hull ? "bad" : ""),
      A.stat(String(u.escortsSunk.length), "escorts sunk", "", "")
    ]));
    if (u.sunk.length) card.appendChild(el("p", { class: "small muted", text: "Sunk: " + u.sunk.map(function (x) { return x.name; }).join(", ") }));
    return card;
  }

  var PACK_TXT = { waiting: "on patrol line", approaching: "closing in", contact: "in contact", lost: "lost contact", returning: "damaged, heading home", gone: "left the battle", evaded: "missed the convoy", pinned: "under attack", sunk: "no longer answering signals" };
  function packCard(st) {
    var pack = st.boats.filter(function (b) { return !b.player && b.status !== "waiting" && b.status !== "evaded"; });
    var card = el("section", { class: "card" }, [el("h2", { text: "The rest of the pack" })]);
    if (!pack.length) { card.appendChild(el("p", { class: "small muted", text: "No other boat has reported yet." })); return card; }
    card.appendChild(el("ul", { class: "boats" }, pack.map(function (b) {
      return el("li", { class: b.status === "sunk" ? "sunk" : "" }, [el("strong", { text: b.name }), el("span", { class: "muted small", text: " " + b.cdr + " · " + (PACK_TXT[b.status] || b.status) + (b.hits ? " · " + plural(b.hits, "ship") + " sunk" : "") })]);
    })));
    card.appendChild(el("p", { class: "small muted", text: "U-boat headquarters only learned that a boat had been sunk when she stopped answering signals." }));
    return card;
  }

  /* ---------- after-action report ---------- */
  var LESSONS = {
    1940: "In 1940 a U-boat on the surface at night was almost invisible to the escorts. A handful of aces sank enormous tonnage. It did not last.",
    1941: "During 1941 the escorts got radar and learned to work as teams. In March 1941 the three most famous aces, Prien, Schepke and Kretschmer, were all lost within days.",
    1942: "1942 was the U-boats' most successful year, but every month more escorts carried radar, HF/DF and Hedgehog, and more aircraft closed the gaps in air cover.",
    1943: "In 1943 U-boats were dying faster than Germany could build them. In May 1943 more than 40 were lost, and Dönitz withdrew his boats from the North Atlantic.",
    1944: "By 1944 most U-boats that sailed never came home. Snorkel boats survived by staying submerged, but they could sink very little."
  };
  function renderAfter(scn) {
    var st = app.st, u = st.u, g = U.grade(st), b = u.boat;
    var boatInfo = scn.uboats.filter(function (x) { return x.n === b.name; })[0] || {};
    main.appendChild(el("section", { class: "card hero" }, [
      el("p", { class: "eyebrow", text: "Patrol report · convoy " + scn.code + " · " + scn.dates }),
      el("h1", { text: b.name + ": " + g.label }),
      el("p", { class: "lead", text: u.endText }),
      el("div", { class: "stats" }, [
        A.stat(String(g.ships), "ships you sank", fmt(g.tons) + " tons", g.ships ? "good" : ""),
        A.stat(String(u.escortsSunk.length), "escorts you sank", u.escortsSunk.join(", "), ""),
        A.stat(String(st.tally.sunk), "convoy ships lost in all", "history: " + scn.history.sunk, ""),
        A.stat(String(st.tally.uboatsSunk), "U-boats of the pack lost", "history: " + scn.history.uboatsSunk, st.tally.uboatsSunk ? "bad" : "")
      ])
    ]));
    var two = el("div", { class: "two" });
    var tb = el("tbody");
    u.sunk.forEach(function (x) { tb.appendChild(el("tr", null, [el("td", { text: x.name }), el("td", { text: x.flag }), el("td", { class: "num", text: fmt(x.grt) }), el("td", { class: "small", text: x.hist || "Survived the real convoy" })])); });
    two.appendChild(el("div", { class: "card" }, [
      el("h2", { text: "Ships you sank" }),
      u.sunk.length ? el("div", { class: "tbl-wrap" }, el("table", { class: "tbl" }, [el("thead", null, el("tr", null, [A.th("Ship"), A.th("Flag"), A.th("GRT"), A.th("What really happened to her")])), tb])) : el("p", { class: "muted", text: "None." }),
      el("p", { class: "small muted", text: "Every merchant ship carried a crew of 30 to 80 civilian seamen. Many of the ships in this simulation really were sunk, with heavy loss of life." })
    ]));
    two.appendChild(el("div", { class: "card" }, [
      el("h2", { text: "What really happened to " + b.name }),
      el("p", { text: b.cdr + ", Type " + b.type + ". " + (boatInfo.fate || "") }),
      el("h3", { text: "Convoy " + scn.code + " in history" }),
      el("p", { text: scn.history.text }),
      el("h3", { text: "The bigger picture" }),
      el("p", { text: LESSONS[scn.year] || "" })
    ]));
    main.appendChild(two);
    var diary = el("ol", { class: "log small" }, u.diary.map(function (x) { return el("li", { class: x.kind === "good" ? "good" : x.kind === "bad" ? "bad" : "" }, [el("span", { class: "muted", text: "Day " + (x.leg + 1) + ": " }), x.text]); }));
    main.appendChild(el("section", { class: "card" }, [el("details", null, [el("summary", { text: "Your war diary (" + u.diary.length + " entries)" }), diary])]));
    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "Think about it" }),
      el("ul", null, [
        el("li", { text: "Which Allied weapon or tactic made your job hardest in this convoy? How would it have been different two years earlier or later?" }),
        el("li", { text: "U-boat commanders had to radio reports so the pack could gather. Why was that also their greatest weakness?" }),
        el("li", { text: "Play the same convoy from the Allied side. What did you do as the escort commander that you feared most as the U-boat commander?" })
      ]),
      el("div", { class: "btn-row" }, [
        el("button", { class: "btn primary", type: "button", text: "Sail again", onclick: function () { A.startScenario(scn.id); } }),
        el("button", { class: "btn", type: "button", text: "Play this convoy as the Allies", onclick: function () { app.side = "allied"; A.startScenario(scn.id); } }),
        el("button", { class: "btn", type: "button", text: "Choose another convoy", onclick: function () { A.go("briefing"); } }),
        el("button", { class: "btn noprint", type: "button", text: "Print / save as PDF", onclick: function () { window.print(); } })
      ])
    ]));
  }

  /* ---------- logbook ---------- */
  function logbookCard() {
    var rs = app.results.filter(function (r) { return r.side === "axis"; });
    if (!rs.length) return null;
    var tb = el("tbody");
    rs.forEach(function (r) {
      tb.appendChild(el("tr", null, [el("td", { text: r.code }), el("td", { text: String(r.year) }), el("td", { text: r.boat + " (" + r.cdr + ")" }), el("td", { class: "num", text: String(r.ships) }), el("td", { class: "num", text: fmt(r.tons) }), el("td", { class: "num", text: String(r.escorts) }), el("td", { text: r.label })]));
    });
    var lost = rs.filter(function (r) { return !r.survived; }).length;
    return el("section", { class: "card" }, [
      el("h2", { text: "Your U-boat patrols" }),
      el("div", { class: "tbl-wrap" }, el("table", { class: "tbl" }, [el("thead", null, el("tr", null, [A.th("Convoy"), A.th("Year"), A.th("U-boat"), A.th("Ships sunk"), A.th("GRT sunk"), A.th("Escorts sunk"), A.th("Result")])), tb])),
      el("p", { class: "small muted", text: plural(lost, "boat") + " lost out of " + rs.length + " patrols. Watch the tonnage fall and the losses rise as the years go by." })
    ]);
  }

  window.BOTA_UB_UI = { renderOps: renderOps, scenarioCard: scenarioCard, logbookCard: logbookCard };
  window.BOTA_RENDER();
})();
