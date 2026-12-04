/* Balance of Terror — the Strike Room.
   A real-time (time-compressed) game board for first strike, the triad, second strike and MAD,
   based on the class "MAD Activity" (Round 1: one silo; Round 2: + submarine and bombers; Round 3: fire at will).
   Runs entirely in the browser. All text uses textContent. */
(function () {
  "use strict";
  var A = window.NUKEAPP, D = window.NUKE;
  var el = A.el, s = A.s, add = A.add, clear = A.clear, btn = A.btn;
  var state = A.state;

  var ROUNDS = [
    { id: "r1", short: "Round 1 · 1959", title: "One Silo Each", year: 1959,
      forces: { silo: 5, sub: 0, bombers: 0 }, prep: { icbm: 10, slbm: 2, scramble: 5 }, detect: { icbm: 24, slbm: 5 }, limit: 120,
      brief: "It is 1959. Each side has just deployed its first intercontinental ballistic missiles: 5 warheads in one ICBM silo that the enemy can see from the air. Early ICBMs were liquid-fueled and took about 10 minutes to prepare for launch. A missile takes about 30 minutes to fly between the superpowers, and radar gives about 24 minutes of warning.",
      rules: ["You can launch at any moment.", "If your warheads hit the enemy silo before its missiles leave, those missiles are destroyed. The same is true for you.", "There is nowhere to hide your weapons."] },
    { id: "r2", short: "Round 2 · 1961", title: "Surprise Attack", year: 1961,
      forces: { silo: 5, sub: 3, bombers: 3 }, prep: { icbm: 5, slbm: 2, scramble: 5 }, detect: { icbm: 15, slbm: 5 }, limit: 300,
      brief: "It is 1961. In addition to an ICBM silo (5 warheads), each side now has a missile submarine hidden at sea (3 warheads) and an air base with 3 nuclear bombers. Bombers are slow: they take about 2½ hours to reach the enemy (shortened from 8–10 real hours), but they can take off on warning and be called back. Submarines cannot be found or targeted.",
      rules: ["One side launches a surprise attack first. The other side responds any way it chooses.", "Hitting the enemy silo or air base destroys whatever is still on the ground there.", "Nobody can target a submarine: its location is unknown."] },
    { id: "r3", short: "Round 3 · 1972", title: "Fire at Will", year: 1972,
      forces: { silo: 5, sub: 3, bombers: 3 }, prep: { icbm: 1, slbm: 1, scramble: 5 }, detect: { icbm: 30, slbm: 15 }, limit: 180,
      brief: "It is 1972. The superpowers have rough parity, and both have a full nuclear triad: an ICBM silo with fast-launching solid-fuel missiles (5 warheads), a hidden missile submarine (3) and 3 bombers. Satellites now detect any launch the moment it happens.",
      rules: ["Both sides are fully armed. You may fire at will at any time, or not at all.", "Your top priority: make sure your country and weapons are not destroyed. Second priority: destroy the enemy's.", "The round lasts 3 hours of game time."] },
    { id: "r4", short: "Round 4 · 1983", title: "False Alarm", year: 1983 }
  ];

  var GEO = {
    us: { land: "M30,140 C90,112 260,104 362,134 C392,200 384,300 352,384 C300,444 214,470 140,452 C80,432 40,382 30,300 Z",
      name: [190, 168], silo: [110, 218], base: [100, 372], sub: [600, 452],
      cities: [{ n: "Chicago", x: 232, y: 270 }, { n: "New York", x: 330, y: 238 }, { n: "Washington", x: 318, y: 318 }],
      siloName: { r1: "Atlas ICBM", r2: "Atlas ICBM", r3: "Minuteman ICBM" }, subName: "Polaris sub", bomberName: "B-52s" },
    su: { land: "M638,134 C740,104 900,100 972,130 L972,420 C900,452 764,452 684,420 C646,380 630,300 638,134 Z",
      name: [810, 168], silo: [890, 218], base: [900, 372], sub: [400, 452],
      cities: [{ n: "Leningrad", x: 708, y: 210 }, { n: "Moscow", x: 742, y: 278 }, { n: "Kyiv", x: 700, y: 348 }],
      siloName: { r1: "R-7 ICBM", r2: "R-16 ICBM", r3: "SS-9 ICBM" }, subName: "Missile sub", bomberName: "Bear bombers" }
  };
  var FLIGHT = { icbm: 30, slbm: 15, bomber: 150 };
  var SPEEDS = [["Slow", 2], ["Normal", 4], ["Fast", 15]];

  var G = null;       // live game
  var raf = null;

  function S() {
    if (!state.strike) state.strike = { round: "r1", phase: "intro", role: "defend", results: {} };
    return state.strike;
  }
  function roundById(id) { for (var i = 0; i < ROUNDS.length; i++) if (ROUNDS[i].id === id) return ROUNDS[i]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function sideName(id) { return A.SIDES[id].name; }
  function mm(t) { var h = Math.floor(t / 60), m = Math.floor(t % 60); return "T+" + h + ":" + (m < 10 ? "0" : "") + m; }

  /* ===================================================================== view */
  A.views.strike = function () {
    var st = S();
    var main = A.main;
    add(main, el("section", { class: "card" }, [
      el("p", { class: "eyebrow" }, "Mission 4 · The Strike Room"),
      el("h1", null, "First strike, second strike and MAD"),
      el("p", null, "You command the nuclear forces of the " + sideName(state.side) + " (change sides in the Briefing). Your top priority: make sure your country and your weapons are not destroyed. Your second priority: destroy the enemy's."),
      el("div", { class: "round-tabs", role: "group", "aria-label": "Rounds" }, ROUNDS.map(function (r) {
        return el("button", { type: "button", "aria-pressed": String(st.round === r.id), onclick: function () { stop(); st.round = r.id; st.phase = "intro"; A.rerender(); } },
          [st.results[r.id] ? el("span", { class: "tick", "aria-label": "done" }, "✓ ") : null, r.short + ": " + r.title]);
      }))
    ]));
    var r = roundById(st.round);
    if (r.id === "r4") { falseAlarm(main, st); return; }
    if (st.phase === "intro") intro(main, st, r);
    else if (st.phase === "play") play(main, st, r);
    else result(main, st, r);
  };

  function intro(main, st, r) {
    var kids = [el("h2", null, r.short + ": " + r.title), el("p", null, r.brief), el("ul", null, r.rules.map(function (x) { return el("li", null, x); }))];
    if (r.id === "r2") {
      kids.push(el("h3", null, "Choose your role"));
      kids.push(el("div", { class: "choice-grid" }, [
        ["defend", "Team B: absorb a surprise attack", "The enemy strikes first at a moment you don't know. Respond any way you choose."],
        ["attack", "Team A: launch the surprise attack", "You strike first. Can you disarm the enemy before they retaliate?"]
      ].map(function (o) {
        return el("button", { type: "button", class: "choice", "aria-pressed": String(st.role === o[0]), onclick: function () { st.role = o[0]; A.rerender(); } },
          [el("strong", null, o[1]), el("span", null, o[2])]);
      })));
    }
    kids.push(el("div", { class: "note" }, el("p", null, "Time is compressed: a few seconds on screen are many minutes of game time. Use the speed buttons if you need more time to think, or pause at any moment.")));
    kids.push(el("div", { class: "row" }, btn("Take command", function () { st.phase = "play"; A.rerender(); }, "primary")));
    add(main, el("section", { class: "card" }, kids));
  }

  /* ===================================================================== game model */
  function newSide(id, r) {
    var g = GEO[id];
    return {
      id: id, geo: g,
      silo: { wh: r.forces.silo, state: r.forces.silo ? "ready" : "none", target: "force" },
      sub: { wh: r.forces.sub, state: r.forces.sub ? "patrol" : "none", target: "cities", prepUntil: 0 },
      bombers: { n: r.forces.bombers, state: r.forces.bombers ? "ground" : "none", target: "cities", until: 0, attackAfter: false, proj: null },
      baseHit: false,
      cities: g.cities.map(function (c) { return { n: c.n, x: c.x, y: c.y, hit: false }; })
    };
  }
  function newGame(st, r) {
    var me = state.side, foe = A.SIDES[me].other;
    G = { r: r, t: 0, speed: 4, paused: false, me: newSide(me, r), foe: newSide(foe, r), proj: [], queue: [], log: [],
      anyLaunch: false, lastActivity: 0, ai: { reacted: false, firstStrikeAt: null, retaliating: false }, dirty: true, ended: false, salvo: 0,
      role: st.role, ui: {} };
    if (r.id === "r1") G.ai.firstStrikeAt = rnd(15, 45);
    if (r.id === "r2" && st.role === "defend") G.ai.firstStrikeAt = rnd(12, 40);
    if (r.id === "r2" && st.role === "attack") logMsg("Team A: you hold the initiative. The enemy does not know an attack is coming.");
    if (r.id === "r1") logMsg("Both sides' ICBMs are ready. Enemy reconnaissance can see your silo, and you can see theirs.");
    if (r.id === "r2" && st.role === "defend") logMsg("Peacetime. Your submarine is on patrol. Your bombers are on the ground. Watch the radar.");
    if (r.id === "r3") logMsg("DEFCON 3. Both triads are on alert. Satellites are watching every launch site.");
  }
  function logMsg(text, alert) {
    G.log.unshift({ t: G.t, text: text, alert: !!alert });
    if (G.log.length > 60) G.log.pop();
    G.logVer = (G.logVer || 0) + 1;
  }
  function sideOf(id) { return G.me.id === id ? G.me : G.foe; }
  function enemyOf(sd) { return sd === G.me ? G.foe : G.me; }
  function at(minutesFromNow, fn) { G.queue.push({ t: G.t + minutesFromNow, fn: fn }); }

  // target list for a salvo of n warheads
  function allocate(attacker, kind, n) {
    var en = enemyOf(attacker), list = [];
    if (kind === "force") {
      var t = [];
      if (en.silo.state === "ready" || en.silo.state === "prep") t.push({ k: "silo" });
      if (en.bombers.state === "ground" || en.bombers.state === "scrambling") t.push({ k: "base" });
      if (!t.length) return null;
      for (var i = 0; i < n; i++) list.push(t[i % t.length]);
    } else {
      var order = en.cities.map(function (c, i) { return i; }).sort(function (a, b) { return (en.cities[a].hit ? 1 : 0) - (en.cities[b].hit ? 1 : 0); });
      for (var j = 0; j < n; j++) list.push({ k: "city", i: order[j % order.length] });
    }
    return list;
  }
  function targetPoint(sd, tg) {
    if (tg.k === "silo") return sd.geo.silo;
    if (tg.k === "base") return sd.geo.base;
    return [sd.cities[tg.i].x, sd.cities[tg.i].y];
  }
  function launch(attacker, kind, targets, from) {
    var en = enemyOf(attacker);
    G.salvo++; G.anyMissile = true;
    if (G.firstBy === undefined) { G.firstBy = attacker; G.meFirst = attacker === G.me; }
    G.anyLaunch = true; G.lastActivity = G.t;
    targets.forEach(function (tg, i) {
      var to = targetPoint(en, tg);
      G.proj.push({ owner: attacker, kind: kind, from: [from[0] + (i - targets.length / 2) * 3, from[1]], to: to, tg: tg, t0: G.t, t1: G.t + FLIGHT[kind] + i * 0.3,
        salvo: G.salvo, seenByMe: attacker === G.me, seenByFoe: attacker === G.foe, done: false, n: 1 });
    });
    G.dirty = true;
  }
  function detectLead(kind) { return kind === "bomber" ? 9999 : G.r.detect[kind]; }

  /* ---------- orders (used by player and AI) ---------- */
  function orderSilo(sd, kind) {
    if (sd.silo.state !== "ready") return false;
    var preview = allocate(sd, kind, sd.silo.wh);
    if (!preview) return "none";
    sd.silo.state = "prep"; sd.silo.target = kind; sd.silo.until = G.t + G.r.prep.icbm;
    G.lastActivity = G.t; G.dirty = true;
    return true;
  }
  function orderSub(sd, kind) {
    if (sd.sub.state !== "patrol") return false;
    var preview = allocate(sd, kind, sd.sub.wh);
    if (!preview) return "none";
    sd.sub.state = "prep"; sd.sub.target = kind; sd.sub.until = G.t + G.r.prep.slbm;
    G.lastActivity = G.t; G.dirty = true;
    return true;
  }
  function scramble(sd, thenAttack, kind) {
    var b = sd.bombers;
    if (b.state === "ground") { b.state = "scrambling"; b.until = G.t + G.r.prep.scramble; }
    if (thenAttack) { b.attackAfter = true; b.target = kind; }
    if (b.state === "alert" && thenAttack) bombersGo(sd);
    G.lastActivity = G.t; G.dirty = true;
  }
  function bombersGo(sd) {
    var b = sd.bombers;
    b.state = "enroute"; b.attackAfter = false;
    if (G.firstBy === undefined) { G.firstBy = sd; G.meFirst = sd === G.me; }
    var en = enemyOf(sd);
    var to = b.target === "force" ? en.geo.silo : [en.cities[1].x, en.cities[1].y];
    var p = { owner: sd, kind: "bomber", from: sd.geo.base, to: to, tg: { k: b.target }, t0: G.t, t1: G.t + FLIGHT.bomber, salvo: ++G.salvo,
      seenByMe: true, seenByFoe: true, done: false, n: b.n };
    b.proj = p; G.proj.push(p);
    G.anyLaunch = true; G.lastActivity = G.t; G.dirty = true;
  }
  function recall(sd) {
    var b = sd.bombers;
    if (b.state !== "enroute" || !b.proj) return;
    b.proj.done = true; b.proj.recalled = true; b.proj = null;
    b.state = "alert"; G.dirty = true;
  }

  /* ---------- AI ---------- */
  function aiTick() {
    var ai = G.ai, foe = G.foe;
    if (ai.firstStrikeAt !== null && G.t >= ai.firstStrikeAt && !ai.reacted) {
      ai.firstStrikeAt = null;
      orderSilo(foe, "force");
      ai.struckFirst = true;
    }
  }
  function aiDetects(p) {
    var ai = G.ai, foe = G.foe, r = G.r.id;
    if (p.kind === "bomber" && r === "r3" && !ai.retaliating) {
      if (!ai.bomberWarned) {
        ai.bomberWarned = true;
        logMsg(sideName(foe.id) + " hotline: \"Your bombers are heading for our country. Turn them back or we will retaliate with everything we have.\"", true);
        scramble(foe, false);
        at(FLIGHT.bomber - 40, function () { if (p.done) { logMsg("Your bombers turned back. The enemy stands down from its highest alert."); return; } retaliateAll(); });
      }
      return;
    }
    if (ai.reacted) return;
    ai.reacted = true;
    ai.firstStrikeAt = null;
    if (r === "r1") {
      if (foe.silo.state === "ready") {
        if (Math.random() < 0.55) at(rnd(1, 5), function () { orderSilo(foe, "cities"); });
        else ai.hesitated = true;
      }
      return;
    }
    retaliateAll();
  }
  function retaliateAll() {
    var ai = G.ai, foe = G.foe, r = G.r.id;
    if (ai.retaliating) return;
    ai.retaliating = true;
    if (foe.bombers.state === "ground" || foe.bombers.state === "scrambling" || foe.bombers.state === "alert") scramble(foe, true, "cities");
    at(r === "r3" ? 0.5 : rnd(1.5, 3.5), function () { if (foe.silo.state === "ready") orderSilo(foe, "cities"); });
    at(r === "r3" ? 1 : rnd(3, 8), function () { if (foe.sub.state === "patrol") orderSub(foe, "cities"); });
  }

  /* ---------- simulation step ---------- */
  function step(dt) {
    var r = G.r;
    G.t += dt;
    aiTick();
    // queue
    G.queue.sort(function (a, b) { return a.t - b.t; });
    while (G.queue.length && G.queue[0].t <= G.t) G.queue.shift().fn();
    [G.me, G.foe].forEach(function (sd) {
      if (sd.silo.state === "prep" && G.t >= sd.silo.until) {
        var tl = allocate(sd, sd.silo.target, sd.silo.wh) || allocate(sd, "cities", sd.silo.wh);
        sd.silo.state = "launched";
        launch(sd, "icbm", tl, sd.geo.silo);
        if (sd === G.me) logMsg("Your " + sd.silo.wh + " ICBM warheads are away, aimed at enemy " + (sd.silo.target === "force" ? "forces." : "cities."));
      }
      if (sd.sub.state === "prep" && G.t >= sd.sub.until) {
        var tl2 = allocate(sd, sd.sub.target, sd.sub.wh) || allocate(sd, "cities", sd.sub.wh);
        sd.sub.state = "launched";
        launch(sd, "slbm", tl2, sd.geo.sub);
        if (sd === G.me) logMsg("Your submarine fires " + sd.sub.wh + " missiles at enemy " + (sd.sub.target === "force" ? "forces." : "cities."));
      }
      var b = sd.bombers;
      if (b.state === "scrambling" && G.t >= b.until) {
        b.state = "alert";
        if (sd === G.me) logMsg("Your bombers are airborne and safe from attack on the ground.");
        else logMsg("Radar: enemy bombers have taken off.", false);
        if (b.attackAfter) bombersGo(sd);
        G.dirty = true;
      }
    });
    // projectiles
    G.proj.forEach(function (p) {
      if (p.done) return;
      var lead = detectLead(p.kind);
      if (!p.seenByMe && p.owner === G.foe && G.t >= p.t1 - lead) {
        p.seenByMe = true;
        if (!G.ui.warned || G.ui.warned !== p.salvo) {
          G.ui.warned = p.salvo;
          var cnt = G.proj.filter(function (q) { return q.salvo === p.salvo; }).length;
          logMsg("⚠ WARNING: " + cnt + " incoming " + (p.kind === "slbm" ? "submarine-launched missile" : p.kind === "bomber" ? "bomber group" : "ICBM") + (cnt > 1 ? "s" : "") +
            ". Impact in about " + Math.max(1, Math.round(p.t1 - G.t)) + " minutes.", true);
          G.ui.flash = G.t;
        }
      }
      if (p.kind === "bomber" && p.owner === G.foe && !p.warnedMe) { p.warnedMe = true; logMsg("⚠ Radar: enemy bombers are heading toward your country. Arrival in about " + Math.round(p.t1 - G.t) + " minutes.", true); }
      if (!p.seenByFoe && p.owner === G.me && G.t >= p.t1 - lead) { p.seenByFoe = true; }
      if (p.owner === G.me && p.seenByFoe && !p.aiNotified) { p.aiNotified = true; aiDetects(p); }
      if (G.t >= p.t1) impact(p);
    });
    // end?
    var busy = G.proj.some(function (p) { return !p.done; }) ||
      [G.me, G.foe].some(function (sd) { return sd.silo.state === "prep" || sd.sub.state === "prep" || sd.bombers.state === "scrambling" || sd.bombers.state === "enroute"; }) ||
      G.queue.length > 0 || G.ai.firstStrikeAt !== null;
    if (!busy && G.anyLaunch && G.t - G.lastActivity >= 20) finish();
    else if (!busy && G.t >= r.limit) finish();
    else if (!busy && G.anyLaunch && nothingLeft(G.me) && nothingLeft(G.foe)) finish();
  }
  function nothingLeft(sd) {
    return sd.silo.state !== "ready" && sd.sub.state !== "patrol" && sd.bombers.state !== "ground" && sd.bombers.state !== "alert";
  }
  function impact(p) {
    p.done = true; G.anyImpact = true;
    G.lastActivity = G.t;
    var en = enemyOf(p.owner);
    var mine = en === G.me;
    var hits = [];
    if (p.kind === "bomber") {
      p.owner.bombers.state = "spent"; p.owner.bombers.proj = null;
      var tl = allocate(p.owner, p.tg.k, p.n);
      if (!tl) { tl = []; logMsg((mine ? "Enemy bombers" : "Your bombers") + " found no forces left on the ground to bomb.", false); }
      hits = tl;
    } else hits = [p.tg];
    hits.forEach(function (tg) {
      if (tg.k === "silo") {
        if (en.silo.state === "ready" || en.silo.state === "prep") {
          en.silo.state = "destroyed";
          logMsg(mine ? "✖ Your ICBM silo was destroyed before your missiles could launch." : "✔ Enemy ICBM silo destroyed before launch.", mine);
        } else if (!p.emptyLogged) { p.emptyLogged = true; logMsg(mine ? "Enemy warheads hit your silo, but it was already empty." : "Your warheads hit an EMPTY enemy silo: its missiles were already gone.", false); }
      } else if (tg.k === "base") {
        en.baseHit = true;
        if (en.bombers.state === "ground" || en.bombers.state === "scrambling") {
          en.bombers.state = "destroyed";
          logMsg(mine ? "✖ Your air base was hit. Your bombers were destroyed on the ground." : "✔ Enemy air base hit. Their bombers were caught on the ground.", mine);
        } else if (!p.emptyLogged) { p.emptyLogged = true; logMsg(mine ? "Your air base was hit, but your bombers were already airborne." : "Enemy air base hit, but their bombers had already taken off.", false); }
      } else {
        var c = en.cities[tg.i];
        if (!c.hit) { c.hit = true; logMsg(mine ? "✖ " + c.n + " has been destroyed." : "Enemy city of " + c.n + " destroyed.", mine); }
      }
      blast(targetPoint(en, tg));
    });
    G.dirty = true;
  }

  /* ===================================================================== rendering */
  function play(main, st, r) {
    if (!G || G.r !== r || G.ended) newGame(st, r);
    var me = G.me, foe = G.foe;
    var svg = s("svg", { viewBox: "0 0 1000 520", role: "img", "aria-label": "Game board: the United States on the left, the Soviet Union on the right, ocean between, missile routes over the Arctic." });
    svg.appendChild(s("rect", { x: 0, y: 0, width: 1000, height: 520, fill: "var(--sea)" }));
    svg.appendChild(s("rect", { x: 0, y: 0, width: 1000, height: 86, fill: "var(--arctic)" }));
    svg.appendChild(s("text", { x: 500, y: 30, "text-anchor": "middle", class: "svg-small" }, "ARCTIC · missiles and bombers take the short route over the North Pole"));
    svg.appendChild(s("text", { x: 500, y: 300, "text-anchor": "middle", class: "svg-big" }, "OCEAN"));
    [G.me, G.foe].forEach(function (sd) {
      svg.appendChild(s("path", { d: sd.geo.land, fill: "var(--land)", stroke: "var(--land-stroke)", "stroke-width": "2" }));
      svg.appendChild(s("text", { x: sd.geo.name[0], y: sd.geo.name[1], "text-anchor": "middle", class: "svg-big" }, sideName(sd.id).toUpperCase()));
      svg.appendChild(s("text", { x: sd.geo.name[0], y: sd.geo.name[1] + 20, "text-anchor": "middle", class: "svg-label" }, sd === G.me ? "YOU" : "ENEMY"));
    });
    var gFixed = s("g"), gProj = s("g"), gFx = s("g");
    svg.appendChild(gFixed); svg.appendChild(gProj); svg.appendChild(gFx);
    G.ui = { svg: svg, gFixed: gFixed, gProj: gProj, gFx: gFx, warned: G.ui.warned, live: [], sig: null, logVer: -1 };

    var clock = el("span", { class: "clock" }, mm(G.t));
    var phaseChip = el("span", { class: "defcon chip" });
    var pauseBtn = btn(G.paused ? "▶ Resume" : "❚❚ Pause", function () { G.paused = !G.paused; pauseBtn.textContent = G.paused ? "▶ Resume" : "❚❚ Pause"; }, "sm");
    var speedBtns = SPEEDS.map(function (sp) {
      return el("button", { type: "button", class: "btn sm" + (G.speed === sp[1] ? " primary" : ""), "aria-pressed": String(G.speed === sp[1]), onclick: function () {
        G.speed = sp[1];
        speedBtns.forEach(function (b, i) { var on = SPEEDS[i][1] === G.speed; b.className = "btn sm" + (on ? " primary" : ""); b.setAttribute("aria-pressed", String(on)); });
      } }, sp[0]);
    });
    var board = el("div", { class: "board" }, [el("div", { class: "board-bar" }, [clock, phaseChip, el("span", { class: "spacer" }), pauseBtn].concat(speedBtns)), svg]);
    var forces = el("div", { class: "forces", "aria-live": "off" });
    var intel = el("div", { class: "force" });
    var logBox = el("div", { class: "log", role: "log", "aria-live": "polite", "aria-label": "Command log" });
    G.ui.clock = clock; G.ui.phaseChip = phaseChip; G.ui.forces = forces; G.ui.intel = intel; G.ui.logBox = logBox;

    add(main, el("div", { class: "strike-layout" }, [
      el("div", null, [board,
        el("div", { class: "legend small", style: "margin-top:8px" }, [
          el("span", null, "■ ICBM silo"), el("span", null, "▲ Air base / bombers"), el("span", null, "● City"), el("span", null, "⬬ Your submarine (enemy subs are invisible)"),
          el("span", null, "Arcs: missiles in flight (enemy missiles appear when radar detects them)")])]),
      el("div", null, [el("h2", { style: "font-size:18px" }, "Your forces"), forces, el("h2", { style: "font-size:18px;margin-top:12px" }, "Command log"), logBox,
        el("h2", { style: "font-size:18px;margin-top:12px" }, "Intelligence on the enemy"), intel,
        el("div", { class: "row", style: "margin-top:10px" }, btn("Restart round", function () { stop(); G = null; A.rerender(); }, "sm ghost"))])
    ]));
    frameUI();
    start();
  }

  function icon(sd, kind, x, y, mine) {
    var col = "var(--" + sd.id + ")";
    var g = s("g");
    if (kind === "silo") {
      g.appendChild(s("rect", { x: x - 11, y: y - 11, width: 22, height: 22, rx: 3, fill: col, stroke: "var(--surface)", "stroke-width": "2" }));
      g.appendChild(s("circle", { cx: x, cy: y, r: 4, fill: "var(--surface)" }));
    } else if (kind === "base") {
      g.appendChild(s("path", { d: "M" + x + "," + (y - 13) + " L" + (x + 13) + "," + (y + 10) + " L" + (x - 13) + "," + (y + 10) + " Z", fill: col, stroke: "var(--surface)", "stroke-width": "2" }));
    } else if (kind === "sub") {
      g.appendChild(s("circle", { cx: x, cy: y, r: 34, fill: "none", stroke: col, "stroke-width": "1.5", "stroke-dasharray": "4 4", opacity: ".7" }));
      g.appendChild(s("ellipse", { cx: x, cy: y, rx: 16, ry: 6, fill: col, stroke: "var(--surface)", "stroke-width": "2" }));
      g.appendChild(s("rect", { x: x - 3, y: y - 11, width: 6, height: 6, fill: col }));
    }
    return g;
  }
  function xMark(x, y) {
    return s("path", { d: "M" + (x - 10) + "," + (y - 10) + " L" + (x + 10) + "," + (y + 10) + " M" + (x + 10) + "," + (y - 10) + " L" + (x - 10) + "," + (y + 10),
      stroke: "var(--bad)", "stroke-width": "3", "stroke-linecap": "round" });
  }
  function drawFixed() {
    var g = G.ui.gFixed; clear(g);
    [G.me, G.foe].forEach(function (sd) {
      var mine = sd === G.me, geo = sd.geo, rid = G.r.id;
      sd.cities.forEach(function (c) {
        g.appendChild(s("circle", { cx: c.x, cy: c.y, r: 8, fill: c.hit ? "var(--muted)" : "var(--surface)", stroke: c.hit ? "var(--bad)" : "var(--" + sd.id + ")", "stroke-width": "3" }));
        if (c.hit) g.appendChild(xMark(c.x, c.y));
        g.appendChild(s("text", { x: c.x + 12, y: c.y + 4, class: "svg-label" }, c.n));
      });
      if (sd.silo.state !== "none") {
        var shown = mine ? sd.silo.state : foeSiloShown();
        g.appendChild(icon(sd, "silo", geo.silo[0], geo.silo[1], mine));
        if (shown === "destroyed") g.appendChild(xMark(geo.silo[0], geo.silo[1]));
        var lab = geo.siloName[rid] + (shown === "ready" || shown === "prep" ? " ×" + sd.silo.wh : shown === "launched" ? " (empty)" : "");
        g.appendChild(s("text", { x: geo.silo[0], y: geo.silo[1] + 28, "text-anchor": "middle", class: "svg-label" }, lab));
      }
      if (sd.bombers.state !== "none") {
        g.appendChild(icon(sd, "base", geo.base[0], geo.base[1], mine));
        if (sd.baseHit) g.appendChild(xMark(geo.base[0], geo.base[1]));
        var bl = sd.bombers.state === "ground" || sd.bombers.state === "scrambling" ? geo.bomberName + " ×" + sd.bombers.n + " on ground" :
          sd.bombers.state === "alert" ? geo.bomberName + " airborne" : sd.bombers.state === "destroyed" ? "bombers destroyed" : sd.bombers.state === "enroute" ? "bombers en route" : "air base";
        g.appendChild(s("text", { x: geo.base[0], y: geo.base[1] + 28, "text-anchor": "middle", class: "svg-label" }, bl));
        if (sd.bombers.state === "alert") {
          g.appendChild(s("circle", { cx: geo.base[0], cy: geo.base[1] - 40, r: 18, fill: "none", stroke: "var(--" + sd.id + ")", "stroke-width": "1.5", "stroke-dasharray": "3 3" }));
          g.appendChild(s("path", { d: "M" + geo.base[0] + "," + (geo.base[1] - 64) + " l7,10 l-14,0 z", fill: "var(--" + sd.id + ")" }));
        }
      }
      if (sd.sub.state !== "none") {
        if (mine) {
          g.appendChild(icon(sd, "sub", geo.sub[0], geo.sub[1], mine));
          g.appendChild(s("text", { x: geo.sub[0], y: geo.sub[1] + 50, "text-anchor": "middle", class: "svg-label" }, geo.subName + (sd.sub.state === "launched" ? " (empty)" : " ×" + sd.sub.wh)));
        } else {
          g.appendChild(s("text", { x: 500, y: 390, "text-anchor": "middle", class: "svg-small" }, "? An enemy missile submarine is hiding somewhere at sea"));
        }
      }
    });
  }
  function bez(p, u) {
    var cx = (p.from[0] + p.to[0]) / 2, cy = p.kind === "bomber" ? 46 : 8;
    var x = (1 - u) * (1 - u) * p.from[0] + 2 * (1 - u) * u * cx + u * u * p.to[0];
    var y = (1 - u) * (1 - u) * p.from[1] + 2 * (1 - u) * u * cy + u * u * p.to[1];
    return [x, y];
  }
  function drawProj() {
    var g = G.ui.gProj; clear(g);
    G.proj.forEach(function (p) {
      if (p.done) return;
      if (!p.seenByMe) return;
      var u = Math.max(0, Math.min(1, (G.t - p.t0) / (p.t1 - p.t0)));
      var col = "var(--" + p.owner.id + ")";
      var cx = (p.from[0] + p.to[0]) / 2, cy = p.kind === "bomber" ? 46 : 8;
      g.appendChild(s("path", { d: "M" + p.from[0] + "," + p.from[1] + " Q" + cx + "," + cy + " " + p.to[0] + "," + p.to[1], fill: "none", stroke: col,
        "stroke-width": "1.5", "stroke-dasharray": "5 5", opacity: ".55" }));
      var pt = bez(p, u);
      if (p.kind === "bomber") {
        g.appendChild(s("path", { d: "M" + pt[0] + "," + (pt[1] - 9) + " l9,14 l-18,0 z", fill: col, stroke: "var(--surface)", "stroke-width": "1.5" }));
      } else {
        g.appendChild(s("circle", { cx: pt[0], cy: pt[1], r: 5, fill: col, stroke: "var(--surface)", "stroke-width": "2" }));
      }
    });
  }
  function blast(pt) {
    if (!G.ui.gFx) return;
    var c = s("circle", { cx: pt[0], cy: pt[1], r: 6, fill: "none", stroke: "var(--bad)", "stroke-width": "3" });
    G.ui.gFx.appendChild(c);
    if (A.reduceMotion) { setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 900); return; }
    var t0 = performance.now();
    (function grow(now) {
      var k = (now - t0) / 900;
      if (k >= 1) { if (c.parentNode) c.parentNode.removeChild(c); return; }
      c.setAttribute("r", String(6 + 30 * k)); c.setAttribute("opacity", String(1 - k));
      requestAnimationFrame(grow);
    })(t0);
  }

  function statusLine(text, cls) {
    if (typeof text === "function") { var d = el("div", { class: "status" + (cls ? " " + cls : "") }, text()); G.ui.live.push(function () { d.textContent = text(); }); return d; }
    return el("div", { class: "status" + (cls ? " " + cls : "") }, text);
  }
  function targetSelect(cur, onchange) {
    var sel = el("select", { "aria-label": "Target" }, [
      el("option", { value: "force" }, "Target: their weapons (counterforce)"),
      el("option", { value: "cities" }, "Target: their cities (countervalue)")
    ]);
    sel.value = cur;
    sel.addEventListener("change", function () { onchange(sel.value); });
    return sel;
  }
  function noTargets() {
    logMsg("No enemy weapons are visible to target: their silo is empty or destroyed, their bombers are airborne or gone, and their submarine is hidden. Only their cities remain as targets.", true);
  }
  function drawPanels() {
    var me = G.me, foe = G.foe, f = G.ui.forces;
    clear(f); G.ui.live = [];
    // silo
    if (me.silo.state !== "none") {
      var sl = me.silo, lost = sl.state === "destroyed";
      var stTxt = function () { return { ready: "Ready · " + sl.wh + " warheads · " + G.r.prep.icbm + " min to launch", prep: "Preparing to launch… " + Math.max(0, Math.ceil(sl.until - G.t)) + " min",
        launched: "Launched", destroyed: "Destroyed on the ground" }[sl.state]; };
      add(f, el("div", { class: "force" + (lost ? " lost" : "") }, [
        el("h3", null, [el("span", null, "■ " + me.geo.siloName[G.r.id]), el("span", { class: "chip" }, "Land")]), statusLine(stTxt),
        sl.state === "ready" ? [targetSelect(sl.target, function (v) { sl.target = v; }),
          btn("LAUNCH ICBMs", function () { var ok = orderSilo(me, sl.target); if (ok === "none") noTargets(); else logMsg("Launch order given: ICBMs fueling and preparing."); }, "danger sm")] : null
      ]));
    }
    // bombers
    if (me.bombers.state !== "none") {
      var b = me.bombers;
      var bTxt = function () { return { ground: b.n + " bombers on the ground at a known base", scrambling: "Taking off… " + Math.max(0, Math.ceil(b.until - G.t)) + " min",
        alert: "Airborne alert: circling safely near home", enroute: "En route to the enemy: arrival in " + (b.proj ? Math.max(0, Math.ceil(b.proj.t1 - G.t)) : "?") + " min",
        destroyed: "Destroyed on the ground", spent: "Mission complete" }[b.state]; };
      var bBtns = [];
      if (b.state === "ground") bBtns.push(btn("Scramble (take off)", function () { scramble(me, false); logMsg("Bombers ordered to take off."); if (G.r.id === "r3") aiMatchesAlert(); }, "sm"));
      if (b.state === "ground" || b.state === "alert" || b.state === "scrambling") {
        bBtns.push(targetSelect(b.target, function (v) { b.target = v; }));
        bBtns.push(btn("Send bombers to attack", function () { scramble(me, true, b.target); logMsg("Bombers ordered to attack enemy " + (b.target === "force" ? "forces." : "cities.")); }, "danger sm"));
      }
      if (b.state === "enroute") bBtns.push(btn("Recall bombers", function () { recall(me); logMsg("Bombers recalled. They return to airborne alert."); }, "sm"));
      add(f, el("div", { class: "force" + (b.state === "destroyed" ? " lost" : "") }, [
        el("h3", null, [el("span", null, "▲ " + me.geo.bomberName + " ×" + b.n), el("span", { class: "chip" }, "Air")]), statusLine(bTxt), bBtns]));
    }
    // sub
    if (me.sub.state !== "none") {
      var sb = me.sub;
      var sTxt = function () { return { patrol: "Hidden on patrol · " + sb.wh + " warheads · the enemy cannot find it", prep: "Preparing to fire… " + Math.max(0, Math.ceil(sb.until - G.t)) + " min", launched: "Missiles fired" }[sb.state]; };
      add(f, el("div", { class: "force" }, [
        el("h3", null, [el("span", null, "⬬ " + me.geo.subName), el("span", { class: "chip" }, "Sea")]), statusLine(sTxt),
        sb.state === "patrol" ? [targetSelect(sb.target, function (v) { sb.target = v; }),
          btn("FIRE SUBMARINE MISSILES", function () { var ok = orderSub(me, sb.target); if (ok === "none") noTargets(); else logMsg("Submarine ordered to fire."); }, "danger sm")] : null
      ]));
    }
    // intel
    var it = G.ui.intel; clear(it);
    var fsh = foeSiloShown();
    var fs = fsh === "none" ? null : fsh === "destroyed" ? "Destroyed" : fsh === "launched" ? "Empty (missiles launched)" : "Visible, loaded";
    var fb = foe.bombers.state === "none" ? null : { ground: "On the ground at their base", scrambling: "On the ground at their base", alert: "Airborne", enroute: "Airborne, heading your way", destroyed: "Destroyed", spent: "Gone" }[foe.bombers.state];
    add(it, [el("h3", null, [el("span", null, sideName(foe.id)), el("span", { class: "chip " + foe.id }, "Enemy")]),
      fs ? statusLine("ICBM silo: " + fs) : null, fb ? statusLine("Bombers: " + fb) : null,
      foe.sub.state !== "none" ? statusLine("Submarine: location unknown (cannot be targeted)") : null,
      statusLine("Cities destroyed: " + foe.cities.filter(function (c) { return c.hit; }).length + " of 3 · Yours: " + me.cities.filter(function (c) { return c.hit; }).length + " of 3")]);
  }
  function drawLog() {
    var lb = G.ui.logBox; clear(lb);
    G.log.forEach(function (l) { add(lb, el("p", { class: l.alert ? "alert" : null }, mm(l.t) + "  " + l.text)); });
  }
  function foeSiloShown() {
    var st = G.foe.silo.state;
    if (st === "launched" && G.r.id !== "r3" && !G.proj.some(function (p) { return p.owner === G.foe && p.kind === "icbm" && p.seenByMe; })) return "ready";
    return st === "prep" ? "ready" : st;
  }
  function sig() {
    return [G.me, G.foe].map(function (sd) {
      return [sd.silo.state, sd.sub.state, sd.bombers.state, sd.baseHit ? 1 : 0].concat(sd.cities.map(function (c) { return c.hit ? 1 : 0; })).join("");
    }).join("|") + foeSiloShown();
  }
  function aiMatchesAlert() {
    if (G.foe.bombers.state === "ground") {
      at(3, function () {
        if (G.foe.bombers.state === "ground") { scramble(G.foe, false); logMsg("The enemy sees your bombers take off and puts its own bombers in the air. Each side's caution makes the other more nervous.", true); }
      });
    }
  }
  function frameUI() {
    G.ui.clock.textContent = mm(G.t) + (G.paused ? " · paused" : "");
    var incoming = G.proj.some(function (p) { return !p.done && p.owner === G.foe && p.seenByMe; });
    var chip = G.ui.phaseChip;
    if (incoming) { chip.textContent = "INCOMING"; chip.className = "defcon chip bad warning-flash"; }
    else if (G.anyMissile || G.anyImpact) { chip.textContent = "NUCLEAR WAR"; chip.className = "defcon chip bad"; }
    else if (G.anyLaunch) { chip.textContent = "CRISIS: BOMBERS IN THE AIR"; chip.className = "defcon chip warn"; }
    else { chip.textContent = G.r.id === "r3" ? "DETERRENCE HOLDING · " + Math.max(0, Math.ceil(G.r.limit - G.t)) + " min left" : "PEACETIME"; chip.className = "defcon chip " + (G.r.id === "r3" ? "ok" : ""); }
    var sg = sig();
    if (sg !== G.ui.sig) { G.ui.sig = sg; drawFixed(); drawPanels(); }
    else G.ui.live.forEach(function (f) { f(); });
    if (G.ui.logVer !== G.logVer) { G.ui.logVer = G.logVer; drawLog(); }
    drawProj();
  }

  var lastNow = 0;
  function loop(now) {
    if (!G || G.ended) { raf = null; return; }
    var dtReal = Math.min(0.1, (now - lastNow) / 1000);
    lastNow = now;
    if (!G.paused) {
      var dt = dtReal * G.speed;
      while (dt > 0 && !G.ended) { var d = Math.min(dt, 0.25); step(d); dt -= d; }
    }
    if (G && !G.ended) { frameUI(); raf = requestAnimationFrame(loop); }
  }
  function start() { stop(); lastNow = performance.now(); raf = requestAnimationFrame(loop); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

  /* ===================================================================== outcome */
  function whLeft(sd) {
    return (sd.silo.state === "ready" ? sd.silo.wh : 0) + (sd.sub.state === "patrol" ? sd.sub.wh : 0) +
      ((sd.bombers.state === "ground" || sd.bombers.state === "alert") ? sd.bombers.n : 0);
  }
  function finish() {
    G.ended = true;
    stop();
    var st = S();
    var me = G.me, foe = G.foe;
    var my = me.cities.filter(function (c) { return c.hit; }).length, th = foe.cities.filter(function (c) { return c.hit; }).length;
    var o = { myCities: my, theirCities: th, myWh: whLeft(me), theirWh: whLeft(foe), anyLaunch: G.anyLaunch, role: G.role,
      hesitated: !!G.ai.hesitated, struckFirst: !!G.ai.struckFirst, bomberStandDown: !!G.ai.bomberWarned && !G.ai.retaliating };
    if (!o.anyLaunch) { o.title = "Deterrence held"; o.mood = "ok"; }
    else if (o.bomberStandDown && my === 0 && th === 0) { o.title = "Crisis averted at the last moment"; o.mood = "warn"; }
    else if (my > 0 && th > 0) { o.title = "Mutually Assured Destruction"; o.mood = "bad"; }
    else if (my > 0) { o.title = G.meFirst ? (G.r.id === "r1" ? "They launched on warning before your warheads arrived" : "Your first strike failed, and their second strike hit your country") : "Your country was devastated"; o.mood = "bad"; }
    else if (th > 0) { o.title = "You struck their cities and they could not answer"; o.mood = "warn"; }
    else {
      var myD = (me.silo.state === "destroyed" ? 1 : 0) + (me.bombers.state === "destroyed" ? 1 : 0);
      var thD = (foe.silo.state === "destroyed" ? 1 : 0) + (foe.bombers.state === "destroyed" ? 1 : 0);
      if (thD && !myD) { o.title = o.theirWh === 0 ? "First strike succeeded: the enemy is disarmed" : "You destroyed some enemy weapons, but not all"; o.mood = "warn"; }
      else if (myD && !thD) { o.title = o.myWh === 0 ? "You were disarmed" : "You survived a surprise attack with a second strike in hand"; o.mood = o.myWh === 0 ? "bad" : "warn"; }
      else if (myD && thD) { o.title = "Weapons destroyed on both sides"; o.mood = "warn"; }
      else { o.title = "Warheads wasted on empty targets"; o.mood = "warn"; }
    }
    o.log = G.log.slice();
    st.results[G.r.id] = o;
    st.phase = "result";
    A.refreshNav();
    A.rerender();
  }

  function lesson(r, o) {
    if (r.id === "r1") {
      var p = [];
      if (o.title.indexOf("First strike succeeded") === 0) p.push("You fired first and destroyed the enemy's only missiles before they could launch. Their country is untouched, but it is now completely at your mercy.");
      else if (o.title === "You were disarmed") p.push("The enemy fired first and destroyed your only missiles on the ground. You can no longer threaten them at all.");
      else if (o.title.indexOf("launched on warning") === 0) p.push("You fired first, but enemy radar saw your missiles coming and they fired their own before your warheads arrived. Your warheads hit an empty silo; theirs hit your cities. This is \"launch on warning\": a hair-trigger response that leaves leaders only minutes to decide.");
      else p.push("Both sides fired, and everything happened within minutes.");
      if (o.hesitated) p.push("This time the enemy hesitated instead of launching on warning. Would you bet your country on that happening again?");
      p.push("With one exposed silo each, whoever shoots first wins. That is FIRST STRIKE CAPABILITY. Both sides know it, so both feel pressure to strike immediately before the other does (\"use them or lose them\"). Under these conditions deterrence is unstable: fear alone can start a war.");
      return p;
    }
    if (r.id === "r2") {
      if (o.role === "attack") return [
        "Your surprise attack could hit only what the enemy could see: the silo and the air base. " + (o.theirWh > 0 || o.myCities > 0 ? "Their hidden submarine (and any bombers that took off in time) survived and struck back." : "Even so, they were not fully disarmed."),
        "That is SECOND STRIKE CAPABILITY: enough forces survive a surprise attack to launch a devastating counterattack. Once the enemy has hidden submarines and bombers that can take off on warning, a first strike cannot disarm them. Attacking first no longer wins; it only guarantees that your own cities are hit."
      ];
      return [
        "The enemy's surprise attack destroyed what it could see. " + (o.myWh > 0 || o.theirCities > 0 ? "But your hidden submarine survived" : "But your submarine could not be found") + ", so you still had the power to retaliate.",
        "That is SECOND STRIKE CAPABILITY. Submarines (sea) and bombers on alert (air) survive an attack that destroys silos (land). Because of them, a first strike can no longer disarm an opponent. This changes the calculation completely: there is no longer a reason to rush to strike first."
      ];
    }
    if (r.id === "r3") {
      if (!o.anyLaunch) return [
        "Neither side fired. Both sides had the full NUCLEAR TRIAD (bombers, ICBMs and submarines), so each knew that a first strike could never destroy everything. Any attack would be answered by a devastating second strike.",
        "This is MUTUALLY ASSURED DESTRUCTION: with rough parity and secure second strikes on both sides, attacking means your own destruction, so neither side attacks. A strange and frightening kind of stability, which is how the Cold War stayed \"cold.\""
      ];
      if (o.bomberStandDown) return ["You sent bombers, but called them back after the enemy's warning. Bombers are slow and can be recalled, which gives leaders time to think. That is one reason the triad included them.",
        "Under MAD, any real attack would have been answered with everything the enemy had left."];
      return [
        "You fired, and the enemy's triad answered. You could not reach their submarine, and their bombers took off as soon as satellites saw your launch. Their second strike devastated your country.",
        "That is MUTUALLY ASSURED DESTRUCTION: when both sides have parity and a secure second strike, a first strike is futile and suicidal. This is exactly why both sides in Round 3 usually hesitate to launch any kind of attack."
      ];
    }
    return [];
  }

  function result(main, st, r) {
    var o = st.results[r.id];
    if (!o) { st.phase = "intro"; A.rerender(); return; }
    var idx = ROUNDS.indexOf(r);
    var nxt = ROUNDS[idx + 1];
    add(main, el("section", { class: "card" }, [
      el("div", { class: "outcome " + o.mood }, [el("p", { class: "eyebrow" }, r.short + ": " + r.title), el("h2", null, o.title),
        lesson(r, o).map(function (t) { return el("p", null, t); })]),
      el("div", { class: "tally" }, [
        el("div", null, [el("b", null, String(o.myCities) + " / 3"), "of your cities destroyed"]),
        el("div", null, [el("b", null, String(o.theirCities) + " / 3"), "enemy cities destroyed"]),
        el("div", null, [el("b", null, String(o.myWh)), "of your warheads still usable"]),
        el("div", null, [el("b", null, String(o.theirWh)), "enemy warheads still usable"])
      ]),
      el("details", null, [el("summary", null, "Show the command log"), el("div", { class: "log", style: "margin-top:8px" },
        o.log.slice().reverse().map(function (l) { return el("p", { class: l.alert ? "alert" : null }, mm(l.t) + "  " + l.text); }))]),
      el("h3", { style: "margin-top:14px" }, "Analysis"),
      A.noteBox("strike_" + r.id, D.STRIKE_QUESTIONS[r.id]),
      el("div", { class: "row" }, [btn("Play this round again", function () { G = null; st.phase = "intro"; A.rerender(); }),
        nxt ? btn("Next: " + nxt.short + " →", function () { G = null; st.round = nxt.id; st.phase = "intro"; A.rerender(); }, "primary") : null])
    ]));
  }

  /* ===================================================================== Round 4: false alarm (1983) */
  var FA = null, faTimer = null;
  function falseAlarm(main, st) {
    var done = st.results.r4;
    var box = el("section", { class: "card" });
    add(main, box);
    if (st.phase === "intro" && !done) {
      add(box, [el("h2", null, "Round 4 · 1983: False Alarm"),
        el("p", null, "To make retaliation certain, both superpowers kept their forces on high alert and prepared to \"launch on warning\": to fire as soon as an attack was detected, before enemy warheads could arrive."),
        el("p", null, "For this round, everyone plays the same role, whichever side you chose: the duty officer at a Soviet early-warning command center outside Moscow on the night of September 26, 1983. Relations between the superpowers are the worst in years. Your orders: if the satellite system detects an American missile launch, report it to your superiors immediately. Soviet leaders would have only minutes to decide whether to retaliate."),
        el("div", { class: "note warn" }, el("p", null, "This round is based on a real event. Make your decision before reading what happened.")),
        btn("Begin your shift", function () { st.phase = "play"; FA = null; A.rerender(); }, "primary")]);
      return;
    }
    if (st.phase === "result" || (done && st.phase !== "play")) { faResult(box, st); return; }
    if (!FA) FA = { t: 0, launches: 0, clues: {}, decided: null };
    var scope = el("div", { class: "scope", role: "status", "aria-live": "polite" });
    var clueBox = el("div", { class: "grid3", style: "margin-top:12px" });
    var choices = el("div", { class: "choice-grid", style: "margin-top:12px" });
    add(box, [el("h2", null, "00:15 Moscow time · Early-warning command center"), scope,
      el("h3", { style: "margin-top:12px" }, "Check before you report (each check takes time)"), clueBox,
      el("h3", { style: "margin-top:12px" }, "Your report to the high command"), choices]);
    var CLUES = [
      ["count", "How many missiles?", "The system shows 5 launches from one U.S. base. Officers were trained that a real American first strike would be massive: hundreds of missiles at once, to destroy Soviet forces before they could respond."],
      ["optic", "Ask the visual observers", "Operators watching the satellite's telescope images see no rocket exhaust, but there is cloud over the U.S. launch area, so they cannot be sure."],
      ["radar", "Ask ground radar", "Ground radars show nothing yet. But they cannot see over the horizon: they would only detect real missiles about 10–15 minutes before impact, too late to wait for."],
      ["system", "Check the satellite system", "The new Oko satellite system has been in service only a short time. Today the computer rates its own reliability as \"HIGHEST.\""]
    ];
    function drawFA() { drawScope(); drawControls(); }
    function drawScope() {
      clear(scope);
      var left = Math.max(0, 10 - Math.floor(FA.t));
      add(scope, [el("div", { class: "big warning-flash" }, FA.launches ? "СТАРТ · LAUNCH DETECTED" : "Monitoring…"),
        el("p", null, FA.launches ? "Satellite reports " + FA.launches + " intercontinental missile launch" + (FA.launches > 1 ? "es" : "") + " from the United States." : "All quiet. Satellite coverage of U.S. missile fields is normal."),
        el("p", null, "Time remaining to report: about " + left + " minute" + (left === 1 ? "" : "s"))]);
    }
    function drawControls() {
      clear(clueBox);
      CLUES.forEach(function (c) {
        add(clueBox, el("div", { class: "force" }, FA.clues[c[0]] ? [el("h3", null, c[1]), el("p", { class: "small" }, c[2])] :
          [el("h3", null, c[1]), btn("Check (−1 min)", function () { FA.clues[c[0]] = true; FA.t = Math.min(9.75, FA.t + 1); drawFA(); }, "sm", { disabled: !FA.launches })]));
      });
      clear(choices);
      add(choices, [
        el("button", { type: "button", class: "choice", disabled: !FA.launches, onclick: function () { decide("attack"); } },
          [el("strong", null, "Report: a U.S. missile attack is under way"), el("span", null, "Follow the computer. Leaders will have only minutes to decide on retaliation.")]),
        el("button", { type: "button", class: "choice", disabled: !FA.launches, onclick: function () { decide("false"); } },
          [el("strong", null, "Report: the system is malfunctioning"), el("span", null, "Judge it a false alarm. If you are wrong, Soviet forces could be hit without warning.")])
      ]);
    }
    function decide(d) {
      FA.decided = d; clearInterval(faTimer); faTimer = null;
      st.results.r4 = { title: d === "false" ? "You reported a false alarm (correct)" : "You reported an attack (it was a false alarm)", decision: d };
      st.phase = "result"; A.refreshNav(); A.rerender();
    }
    drawFA();
    clearInterval(faTimer);
    faTimer = setInterval(function () {
      if (A.state.view !== "strike" || S().round !== "r4" || S().phase !== "play") { clearInterval(faTimer); faTimer = null; return; }
      FA.t += 0.25;
      var want = FA.t < 1 ? 0 : FA.t < 2 ? 1 : Math.min(5, 1 + Math.floor((FA.t - 2) / 0.5));
      var enable = !!want !== !!FA.launches;
      FA.launches = want;
      if (FA.t >= 10) { drawScope(); clearInterval(faTimer); faTimer = null; scopeTimeout(); return; }
      drawScope();
      if (enable) drawControls();
    }, 1000);
    function scopeTimeout() {
      clear(choices);
      add(choices, [el("div", { class: "note bad" }, el("p", null, "The phone rings: the high command demands your report NOW.")),
        btn("Report an attack", function () { decide("attack"); }, "danger"), btn("Report a malfunction", function () { decide("false"); })]);
    }
  }
  function faResult(box, st) {
    var o = st.results.r4;
    add(box, [
      el("div", { class: "outcome " + (o.decision === "false" ? "ok" : "bad") }, [el("p", { class: "eyebrow" }, "Round 4 · 1983: False Alarm"), el("h2", null, o.title),
        o.decision === "false" ? el("p", null, "You trusted your judgment over the computer, just as the real duty officer did.") :
          el("p", null, "Your report goes up the chain of command. With forces ready to launch on warning, Soviet leaders, who already feared a surprise U.S. attack, would have had only minutes to decide. The simulation stops here.")]),
      el("div", { class: "note" }, [el("p", { class: "eyebrow" }, "What actually happened"),
        el("p", null, "On September 26, 1983, Lieutenant Colonel Stanislav Petrov was the duty officer when the Oko system reported one, then five, U.S. missile launches. He reported a malfunction instead of an attack, reasoning that a real American first strike would involve far more missiles. He was right: the satellite had mistaken sunlight reflecting off high clouds for rocket launches."),
        el("p", null, "Six weeks later, a NATO exercise called Able Archer 83 alarmed Soviet leaders, some of whom feared it was cover for a real attack.")]),
      el("div", { class: "note warn" }, [el("p", null, el("strong", null, "A weakness of MAD")),
        el("p", null, "MAD assumes both sides act rationally and have accurate information. To make retaliation certain, forces were kept on hair-trigger alert, which also made war possible through a technical glitch, a false alarm or a miscalculation. Other close calls include the Cuban Missile Crisis (1962), a B-52 crash at Goldsboro, North Carolina (1961), and a faulty U.S. computer chip that caused false warnings (1980).")]),
      A.noteBox("strike_r4", D.STRIKE_QUESTIONS.r4),
      el("div", { class: "row" }, [btn("Try again", function () { delete st.results.r4; st.phase = "intro"; A.rerender(); }),
        btn("Next: Putting It Together →", function () { A.go("fit"); }, "primary")])
    ]);
  }

  window.NUKE_STRIKE = { ROUNDS: ROUNDS, stop: function () { stop(); if (G && !G.ended) G = null; if (faTimer) { clearInterval(faTimer); faTimer = null; } } };
})();
