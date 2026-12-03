/* Battle of the Atlantic — the U-boat side (no DOM, no storage, no network).
   The player commands one real U-boat from a convoy's pack. The computer runs the Allied escorts and
   the other U-boats with the same rules as the escort side (engine.js), using the technology of each year.
   window.BOTA_UBOAT works on the same "state" object, with the U-boat's own data in st.u. */
(function (root) {
  "use strict";
  var E = root.BOTA_ENGINE || (typeof require !== "undefined" ? require("./engine.js") : null);

  function chance(st, p) { return st.rng() < p; }
  function pick(st, arr) { return arr[Math.floor(st.rng() * arr.length)]; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  var fmt = E.fmt;

  var DEPTHS = [
    { label: "Periscope depth (14 m)", short: "periscope depth" },
    { label: "Shallow (50 m)", short: "50 metres" },
    { label: "Medium (120 m)", short: "120 metres" },
    { label: "Deep (200 m)", short: "200 metres" }
  ];

  // Which boats can the player command? Only boats that the scenario brings into contact with the convoy.
  function playable(scn) {
    var out = [];
    scn.contacts.forEach(function (c) {
      c.boats.forEach(function (n, i) {
        var u = scn.uboats.filter(function (x) { return x.n === n; })[0];
        if (u && !out.some(function (o) { return o.n === n; })) out.push({ n: u.n, cdr: u.cdr, type: u.type, ace: !!u.ace, leg: c.leg, first: i === 0, pack: c.pack || "", fate: u.fate });
      });
    });
    return out;
  }

  function create(scn, boatName, rng) {
    var st = E.create(scn, rng || Math.random, { formation: "broad", playerBoat: boatName });
    st.doctrine = scn.year >= 1943 ? "hunt" : "return";
    st.foxer = !!scn.params.foxer;
    var b = st.player, big = /IX/.test(b.type);
    var info = playable(scn).filter(function (x) { return x.n === boatName; })[0] || {};
    st.u = {
      boat: b, torps: big ? 22 : 14, maxTorps: big ? 22 : 14, hull: 0, step: "dawn", ev: null,
      sunk: [], damagedShips: [], escortsSunk: [], ended: null, endText: "", lines: [], diary: [],
      contactLeg: info.leg == null ? 0 : info.leg, seen: null, attack: null, attacksTonight: 0
    };
    return st;
  }

  function say(st, text, kind) {
    st.u.lines.push({ text: text, kind: kind || "" });
    st.u.diary.push({ leg: st.leg, text: text, kind: kind || "" });
  }
  function boat(st) { return st.u.boat; }
  function year(st) { return st.scn.year; }

  /* ---------- the computer-run Allied side ---------- */
  function aiRoute(st) {
    var lvl = st.scn.params.intel, p = lvl === "good" ? 0.8 : lvl === "limited" ? 0.4 : lvl === "blackout" ? 0.25 : 0;
    E.decideRoute(st, st.intel.canDivert && chance(st, p));
  }
  function aiDay(st) {
    E.daySearch(st, "close");
    var orders = {}, free = E.activeEscorts(st).filter(function (e) { return e.fast && !e.away && e.kind !== "carrier" && e.kind !== "mac" && e.kind !== "amc"; });
    st.bearings.forEach(function (bg, i) { if (free[i]) orders[bg.boat] = [free[i].id]; });
    var refuel = st.scn.oiler ? E.activeEscorts(st).filter(function (e) { return e.fuel < 40; }).map(function (e) { return e.id; }) : [];
    E.dayResolve(st, orders, refuel);
  }
  function aiNight(st) { E.runNight(st); }

  /* ---------- the day's cycle ---------- */
  function startLeg(st) {
    st.u.lines = []; st.u.ev = null; st.u.attack = null; st.u.seen = null; st.u.attacksTonight = 0; st.playerShadow = false;
    var b = boat(st), before = b.status;
    E.startLeg(st);
    aiRoute(st);
    if (before === "waiting" && b.status === "contact") say(st, b.pack ? "Your lookouts sight smoke on the horizon: the convoy! You are the first boat of group “" + b.pack + "” to find it." : "Your lookouts sight smoke on the horizon: the convoy!", "good");
    if (before === "waiting" && b.status === "approaching") say(st, "Signal from U-boat headquarters: another boat of your group has found the convoy. Close in at full speed.", "good");
    if (b.status === "evaded") say(st, "Headquarters signals that the convoy has changed course and slipped around your patrol line. You must search for it.", "bad");
    st.u.step = "dawn";
    return st;
  }

  function dawnOptions(st) {
    var b = boat(st), o = [];
    if (b.status === "waiting") {
      o.push({ id: "hold", label: "Hold your place in the patrol line", hint: "Save fuel and wait for the convoy to come to you." });
      o.push({ id: "sweep", label: "Search along the convoy's expected route", hint: "You might find it sooner, but you show yourself on the surface." });
      if (st.u.contactLeg > st.leg + 1) o.push({ id: "skip", label: "Skip ahead to the battle", hint: "The days pass quietly until the convoy is near." });
    } else if (b.status === "approaching") {
      o.push({ id: "race", label: "Race in on the surface at full speed", hint: "Faster, but aircraft may catch you." });
      o.push({ id: "submerged", label: "Close in submerged", hint: "Safe from aircraft, but at 7 knots you may arrive late." });
    } else if (b.status === "contact") {
      o.push({ id: "chase", label: "Stay with the convoy", hint: "Decide how to shadow it in daylight." });
    } else {
      o.push({ id: "search", label: "Search for the convoy", hint: "Other boats' reports may help you find it again." });
      o.push({ id: "home", label: "Give up and head for home" });
    }
    return o;
  }

  function dawnAct(st, id) {
    var b = boat(st);
    st.u.lines = [];
    if (id === "skip") {
      var quiet = 0;
      while (b.status === "waiting" && st.leg < st.u.contactLeg - 1 && !E.finished(st)) {
        aiDay(st); aiNight(st); quiet++;
        startLeg(st);
      }
      say(st, plural(quiet, "quiet day") + " pass on patrol. Now the convoy is close.");
      return st;
    }
    if (id === "hold") say(st, "You wait in your patrol position, diving to listen with the hydrophones from time to time.");
    if (id === "sweep") {
      var up = E.upcoming(st, 1).filter(function (c) { return c.boats.indexOf(b.name) >= 0; });
      if (up.length && chance(st, 0.4)) { b.status = "contact"; say(st, "Your search pays off: smoke on the horizon! You have found the convoy a day early.", "good"); }
      else say(st, "You search all morning and see nothing but empty sea.");
      if (b.status !== "contact" && airCheck(st, 0.6)) return st;
    }
    if (id === "race") {
      b.eta -= 1;
      if (b.eta <= 0) { b.status = "contact"; say(st, "Running hard on the surface, you reach the convoy.", "good"); }
      else say(st, "You race toward the convoy's reported position.");
      if (airCheck(st, 1)) return st;
    }
    if (id === "submerged") {
      if (chance(st, 0.35)) { b.eta -= 1; }
      if (b.eta <= 0) { b.status = "contact"; say(st, "Creeping in submerged, you reach the convoy.", "good"); }
      else say(st, "You stay submerged to keep out of sight of aircraft. The convoy is still ahead of you.");
    }
    if (id === "search") {
      var others = st.boats.some(function (x) { return !x.player && x.status === "contact"; });
      if (chance(st, (others ? 0.5 : 0.25) + (st.scn.fast ? -0.05 : 0.05))) { b.status = "contact"; b.lostDays = 0; say(st, others ? "Homing on another boat's reports, you find the convoy again." : "Your search pays off. You have the convoy in sight again.", "good"); }
      else {
        b.lostDays = (b.lostDays || 0) + 1;
        say(st, "Nothing. The convoy could be anywhere over the horizon.", "bad");
        if (b.lostDays >= 3) { endPatrol(st, "lost", "After three days without a sight of the convoy, headquarters sends you to a new patrol area. Your part in this battle is over."); return st; }
      }
    }
    if (id === "home") { endPatrol(st, "home", "You turn for home with " + plural(st.u.torps, "torpedo") + " left."); return st; }
    if (b.status === "contact") st.u.step = "day";
    else { aiDay(st); st.u.step = "night"; }
    return st;
  }

  /* ---------- daylight ---------- */
  function dayOptions(st) {
    var o = [
      { id: "report", label: "Shadow on the surface and radio reports to headquarters", hint: "Your signals bring the rest of the pack to the convoy. But escorts with HF/DF can take a bearing on your radio." },
      { id: "silent", label: "Shadow on the surface without using the radio", hint: "Harder to find, but the pack may lose the convoy." },
      { id: "trail", label: "Dive and follow by hydrophone", hint: "Safe from aircraft, but you may lose touch." }
    ];
    if (st.u.torps > 0) o.push({ id: "periscope", label: "Make a submerged attack in daylight", hint: "Creep in at periscope depth. The escorts' Asdic may find you." });
    return o;
  }

  function dayAct(st, id) {
    var b = boat(st), P = st.scn.params, es = E.activeEscorts(st);
    st.u.lines = [];
    st.playerShadow = id === "report";
    if (id === "report") {
      say(st, "You keep the convoy's smoke just in sight on the horizon and radio its position, course and speed to headquarters.");
      var df = es.filter(function (e) { return e.hfdf && !e.away; });
      if (df.length && chance(st, df.length > 1 ? 0.75 : 0.6)) {
        var hunter = pick(st, es.filter(function (e) { return e.fast && e.kind !== "carrier" && e.kind !== "mac"; }).concat(df));
        say(st, "Lookout: an escort is racing straight toward you, bow wave high. She must have taken an HF/DF bearing on your signal.", "bad");
        st.u.ev = { kind: "rundown", escort: hunter.id };
        return st;
      }
      say(st, df.length ? "Your signals go out. No escort seems to react." : "None of the escorts seems to be able to fix your signals.", "good");
      if (airCheck(st, 1)) return st;
    } else if (id === "silent") {
      say(st, "You shadow the convoy in silence, keeping only the tips of its masts in sight.");
      if (chance(st, 0.08)) { var h2 = pick(st, es.filter(function (e) { return e.kind !== "carrier" && e.kind !== "mac"; })); say(st, "An escort's lookout has spotted your conning tower. She is coming for you!", "bad"); st.u.ev = { kind: "rundown", escort: h2.id }; return st; }
      if (airCheck(st, 1)) return st;
    } else if (id === "trail") {
      say(st, "You dive and follow the noise of the convoy's propellers on the hydrophones.");
      if (chance(st, 0.35)) { b.status = "lost"; b.lostDays = 0; say(st, "Submerged you can make only 7 knots. By evening the propeller noise has faded. You have lost the convoy.", "bad"); }
    } else if (id === "periscope") {
      return beginAttack(st, null, "submerged", false, true);
    }
    return endDay(st);
  }
  function endDay(st) { aiDay(st); st.u.step = "night"; return st; }

  // An aircraft may catch the U-boat on the surface.
  function airCheck(st, f) {
    if (!st.air || !st.air.length || !E.flyable(st)) return false;
    var p = st.scn.params.airSpot * f * (st.weather === "rough" ? 0.75 : 1) * 0.8;
    if (!chance(st, p)) return false;
    say(st, "Aircraft! " + st.air[0].aircraft + " dives out of the clouds toward you.", "bad");
    st.u.ev = { kind: "air" };
    return true;
  }
  function airOptions(st) {
    var o = [{ id: "dive", label: "Crash-dive!" }];
    if (year(st) >= 1943) o.push({ id: "flak", label: "Stay on the surface and fight back with your flak guns" });
    return o;
  }
  function airAct(st, id) {
    var b = boat(st), P = st.scn.params, yr = year(st);
    st.u.ev = null;
    if (id === "dive") {
      var ok = yr <= 1941 ? 0.9 : yr === 1942 ? 0.8 : 0.7;
      if (chance(st, ok)) say(st, "Alarm! The crew tumbles down the hatch and the boat dives in under 30 seconds. The bombs fall behind you.", "good");
      else if (chance(st, P.airKill * 1.5)) return sunk(st, "The bombs straddle the boat before she is under. The pressure hull splits and the sea pours in.", "air");
      else { hurt(st, 1); say(st, "Depth charges explode as you dive. Gauges shatter and a leak starts aft, but the boat survives.", "bad"); }
      if (b.status === "contact" && chance(st, 0.5)) { b.status = "lost"; b.lostDays = 0; say(st, "The aircraft circles overhead for hours and keeps you down. When you surface, the convoy is gone.", "bad"); }
    } else {
      say(st, "In 1943 Dönitz ordered U-boats to stay up and fight aircraft with their new flak guns. It cost many boats, and the order was soon cancelled.", "warn");
      var r = st.rng();
      if (r < 0.2) say(st, "Your gunners hit the aircraft, which turns away trailing smoke.", "good");
      else if (r < 0.2 + P.airKill * 1.6) return sunk(st, "The aircraft's depth charges land right alongside. The boat breaks up.", "air");
      else { hurt(st, 1); say(st, "The aircraft's guns rake the deck and its depth charges explode close by. Men are wounded and the boat is damaged.", "bad"); }
    }
    if (st.u.ended) return st;
    return resume(st);
  }
  // Carry on with the day after an interruption.
  function resume(st) {
    if (st.u.step === "dawn") {
      if (boat(st).status === "contact") st.u.step = "day"; else { aiDay(st); st.u.step = "night"; }
      return st;
    }
    if (st.u.step === "day") return endDay(st);
    return st;
  }

  // An escort runs down the U-boat's bearing in daylight.
  function rundownOptions(st) {
    var e = escort(st, st.u.ev.escort);
    var o = [{ id: "dive", label: "Crash-dive and go deep" }];
    o.push({ id: "run", label: "Stay on the surface and try to outrun her (" + (e.fast ? "she is a fast destroyer" : "she is a slow " + e.kind) + ")" });
    return o;
  }
  function rundownAct(st, id) {
    var e = escort(st, st.u.ev.escort), b = boat(st);
    st.u.ev = null;
    if (id === "run") {
      var p = e.fast ? 0.15 : year(st) <= 1941 ? 0.65 : 0.5;
      if (chance(st, p)) { say(st, "At full speed on the diesels, 17 knots, you slowly pull away from " + e.name + ". She gives up and turns back to the convoy.", "good"); return resume(st); }
      say(st, e.name + " is gaining. Shells splash around you. You have to dive!", "bad");
      return startHunt(st, e, 0.85, false);
    }
    say(st, "You crash-dive as " + e.name + " charges down your bearing.");
    return startHunt(st, e, 0.6, false);
  }
  function escort(st, id) { return st.escorts.filter(function (e) { return e.id === id; })[0]; }

  /* ---------- night ---------- */
  // At dusk the escorts take their night stations. What can the U-boat's lookouts see of them?
  function dusk(st) {
    E.autoStations(st);
    var vis = { fair: 0.8, rough: 0.65, gale: 0.5, fog: 0.25 }[st.weather];
    var seen = {};
    E.activeEscorts(st).forEach(function (e) {
      if (e.away || !E.isSector(e.station)) return;
      if (chance(st, vis)) (seen[e.station] = seen[e.station] || []).push({ name: e.name, cls: e.cls });
    });
    st.u.seen = seen;
    return seen;
  }
  function nightOptions(st) {
    var b = boat(st);
    if (b.status !== "contact" || st.u.torps <= 0) return [{ id: "pass", label: "Continue" }];
    return [{ id: "pass", label: "Stay clear of the convoy tonight" }];
  }

  function beginAttack(st, sector, mode, inside, daylight) {
    var b = boat(st), P = st.scn.params, cov = E.coverage(st);
    var si = sector == null ? E.chooseSector(st, b, cov) : sector;
    var list = cov[si], sname = E.STATIONS[si].label.toLowerCase();
    st.u.attack = { sector: si, mode: mode, inside: !!inside, daylight: !!daylight, targets: [], fired: false };
    st.u.attacksTonight++;
    say(st, daylight ? "You dive to periscope depth ahead of the convoy and let it come to you, on its " + sname + "."
      : mode === "surface" ? "You trim the boat low in the water and run in on the surface toward the convoy's " + sname + (inside ? ", aiming to slip right inside the columns." : ".")
      : "You dive and creep in submerged toward the convoy's " + sname + ".");
    // Metox may warn of a Type 286 radar ahead.
    if (mode === "surface" && P.metox && list.some(function (x) { return x[0].radar === 1; }) && chance(st, 0.6) && !st.u.metoxDone) {
      st.u.metoxDone = true;
      say(st, "The Metox receiver in the control room starts to buzz: an escort's radar is sweeping this area. It may already have seen you.", "warn");
      st.u.ev = { kind: "metox", list: list.map(function (x) { return [x[0].id, x[1]]; }) };
      return st;
    }
    return approach(st);
  }
  function approach(st) {
    var a = st.u.attack, P = st.scn.params, cov = E.coverage(st), list = cov[a.sector], wx = st.weather;
    var miss = 1, best = null, bestP = 0;
    list.forEach(function (x) {
      var e = x[0], p;
      if (a.mode === "surface" && !a.daylight) {
        p = E.RADAR[e.radar].night;
        if (wx === "gale") p *= 0.7;
        if (wx === "fog" && e.radar === 0) p *= 0.4;
        if (wx === "fog" && e.radar >= 2) p += 0.12;
      } else p = (wx === "gale" ? 0.2 : 0.3) + (e.sonar === "147" ? 0.05 : 0);
      p *= x[1];
      if (p > bestP) { bestP = p; best = e; }
      miss *= 1 - p;
    });
    if (a.inside) miss *= 0.85;
    if (st.u.attacksTonight > 1) miss *= 0.75; // the escorts are on the alert after the first attack
    if (best && !chance(st, miss)) {
      st.u.ev = { kind: "spotted", escort: best.id };
      say(st, a.mode === "surface" && !a.daylight
        ? (best.radar ? "Starshell bursts overhead! " + best.name + " has found you on radar and is turning toward you." : "A lookout on " + best.name + " has seen your wake. She swings toward you, firing starshell.")
        : "Ping… ping… The sound of Asdic rings through the hull. " + best.name + " has found you.", "bad");
      return st;
    }
    if (a.mode === "submerged" && !a.daylight && chance(st, 0.3)) {
      say(st, "Submerged you can only make 7 knots. The convoy passes by out of torpedo range before you can get into position.", "bad");
      st.u.attack = null;
      return st;
    }
    say(st, (a.daylight ? "Through the periscope you can see the convoy's columns sliding past." : a.inside ? "You are inside the convoy! Dark ships tower on every side." : "You have reached a firing position. Nobody has seen you.") + " Choose a target.", "good");
    makeTargets(st);
    return st;
  }
  function makeTargets(st) {
    var a = st.u.attack, P = st.scn.params;
    var ships = E.afloat(st).slice();
    for (var i = ships.length - 1; i > 0; i--) { var j = Math.floor(st.rng() * (i + 1)); var t = ships[i]; ships[i] = ships[j]; ships[j] = t; }
    a.targets = ships.slice(0, a.inside ? 5 : 4).map(function (m) { return { id: m.id, name: m.name, grt: m.grt, flag: m.flag, range: (a.inside ? 400 : 900) + Math.round(st.rng() * (a.inside ? 500 : 1400)) }; });
    if (P.gnat) {
      var es = E.activeEscorts(st).filter(function (e) { return E.isSector(e.station) && !e.away; });
      if (es.length) { var e = pick(st, es); a.targets.push({ id: e.id, escort: true, name: e.name, cls: e.cls, range: 1500 + Math.round(st.rng() * 1500) }); }
    }
  }
  function metoxOptions() { return [{ id: "press", label: "Press on with the attack" }, { id: "abort", label: "Dive and break off the attack" }]; }
  function metoxAct(st, id) {
    st.u.ev = null;
    if (id === "abort") { say(st, "You dive and wait. The radar sweeps past. Tonight's chance is gone, but so is the danger."); st.u.attack = null; return st; }
    return approach(st);
  }
  function spottedOptions(st) {
    var a = st.u.attack, e = escort(st, st.u.ev.escort), o = [{ id: "dive", label: "Crash-dive" }];
    if (a.mode === "surface" && !a.daylight) {
      o.push({ id: "snap", label: "Fire a quick shot at the nearest ship, then dive" });
      if (!e.fast) o.push({ id: "run", label: "Turn away and run on the surface (she is a slow " + e.kind + ")" });
    } else if (st.u.torps > 0) o.push({ id: "snap", label: "Fire a quick shot through the periscope, then go deep" });
    return o;
  }
  function spottedAct(st, id) {
    var e = escort(st, st.u.ev.escort);
    st.u.ev = null;
    if (id === "run") {
      if (chance(st, year(st) <= 1941 ? 0.55 : 0.3)) { say(st, "You turn your narrow stern to " + e.name + " and run into the dark. She loses you.", "good"); boat(st).status = chance(st, 0.4) ? "lost" : "contact"; st.u.attack = null; return st; }
      say(st, e.name + " holds you on her radar and closes in. You have to dive!", "bad");
      return startHunt(st, e, 0.9, true);
    }
    if (id === "snap") {
      makeTargets(st);
      var ships = st.u.attack.targets.filter(function (t) { return !t.escort; });
      st.u.attack.snap = true;
      if (ships.length) fire(st, ships[0].id, Math.min(2, st.u.torps), 0.5);
      if (st.u.ended) return st;
    } else say(st, "Alarm! You dive as " + e.name + " bears down on you.");
    return startHunt(st, e, 0.75, true);
  }

  // Fire torpedoes at a chosen target.
  function fire(st, targetId, n, accuracy) {
    var a = st.u.attack, b = boat(st), wx = st.weather, P = st.scn.params;
    var t = a.targets.filter(function (x) { return x.id === targetId; })[0];
    n = clamp(n, 1, st.u.torps);
    st.u.torps -= n; b.attacks = Math.max(0, b.attacks - 1); a.fired = true;
    if (t.escort) {
      var e = escort(st, t.id);
      say(st, "You fire a Gnat acoustic torpedo at " + e.name + ". It will home on the noise of her propellers.");
      if (chance(st, st.foxer ? 0.1 : 0.35)) {
        e.status = "sunk"; st.tally.escortsLost++; st.tally.escortsLostNames.push(e.name); st.u.escortsSunk.push(e.name);
        say(st, "A huge explosion astern of " + e.name + ". She sinks within minutes.", "good");
        E.log(st, "loss", e.name + " is hit by a Gnat acoustic torpedo from " + b.name + " and sinks.", { bad: true, big: true });
      } else say(st, st.foxer ? "The torpedo explodes harmlessly far astern of her: it homed on the Foxer noisemaker she is towing." : "The torpedo explodes in her wake: it went off too early.", "bad");
      return afterFire(st);
    }
    var base = (a.mode === "surface" && !a.daylight ? 0.42 : 0.36) + (a.inside ? 0.15 : 0) - (t.range > 1600 ? 0.1 : 0) + (year(st) <= 1941 ? 0.12 : 0);
    base *= (wx === "rough" ? 0.85 : wx === "gale" ? 0.6 : 1) * (accuracy || 1);
    var hits = 0;
    for (var i = 0; i < n; i++) if (chance(st, base)) hits++;
    var m = st.merchants.filter(function (x) { return x.id === t.id; })[0];
    say(st, "Fire! " + (n === 1 ? "One torpedo" : n + " torpedoes in a fan") + " running toward " + m.name + " (" + fmt(m.grt) + " tons) at " + fmt(t.range) + " metres. You count the seconds…");
    if (!hits) say(st, "Nothing. " + (n > 1 ? "All the torpedoes missed." : "The torpedo missed."), "bad");
    else {
      var sinks = m.status === "straggler" || hits >= 2 || chance(st, m.grt >= 10000 ? 0.55 : 0.75);
      if (sinks) shipSunk(st, m, "A hit! " + m.name + " (" + m.flag + ", " + fmt(m.grt) + " tons) breaks up and sinks.");
      else { m.status = "straggler"; m.by = b.name; st.tally.damaged++; st.u.damagedShips.push(m.name); say(st, "A hit! " + m.name + " is damaged and drops out of the convoy, but she stays afloat.", "good"); }
    }
    var spare = n - hits;
    if (spare > 0 && chance(st, 0.2 * spare)) {
      var others = E.afloat(st).filter(function (x) { return x.id !== m.id; });
      if (others.length) { var m2 = pick(st, others); shipSunk(st, m2, "A torpedo that missed its target runs on into the convoy and hits " + m2.name + " (" + fmt(m2.grt) + " tons), which sinks."); }
    }
    return afterFire(st);
  }
  function shipSunk(st, m, text) {
    var b = boat(st);
    m.status = "sunk"; m.by = b.name; m.leg = st.leg;
    st.tally.sunk++; st.tally.grt += m.grt; b.hits++; b.grt += m.grt;
    st.u.sunk.push({ name: m.name, flag: m.flag, grt: m.grt, hist: m.hist, leg: st.leg });
    say(st, text, "good");
    E.log(st, "loss", m.name + " (" + fmt(m.grt) + " tons) is sunk by " + b.name + ".", { bad: true, by: b.name });
  }
  // After firing: the escorts react.
  function afterFire(st) {
    var a = st.u.attack, P = st.scn.params;
    if (a.snap) return st;
    var es = E.activeEscorts(st).filter(function (e) { return !e.away && e.kind !== "carrier" && e.kind !== "mac"; });
    var p = (a.daylight ? 0.45 : 0.15) + (P.snowflake && !a.daylight ? 0.07 : 0) + (P.raspberry && !a.daylight ? 0.1 : 0) + (a.inside ? 0.15 : 0) + (es.some(function (e) { return e.radar >= 2; }) ? 0.06 : 0);
    a.targets = [];
    if (es.length && chance(st, p)) {
      var e = pick(st, es);
      say(st, a.daylight ? "The escorts have seen your torpedo tracks. " + e.name + " is heading straight down them toward you." : (P.snowflake ? "Snowflake rockets turn night into day. " : "") + e.name + " has seen you and is turning toward you!", "bad");
      st.u.ev = { kind: "spotted", escort: e.id, after: true };
      return st;
    }
    say(st, a.daylight ? "You go deep and slip away under the convoy while the escorts search in the wrong place." : "You turn away into the darkness. Nobody has seen you.", "good");
    if (a.daylight) { st.u.attack = null; return endDay(st); }
    return st;
  }
  // After the attack: go again, or withdraw.
  function againOptions(st) {
    var o = [{ id: "withdraw", label: "Withdraw, reload, and shadow until dawn" }];
    if (st.u.torps > 0 && st.u.attacksTonight < (year(st) <= 1941 ? 3 : 2) && boat(st).status === "contact") o.push({ id: "again", label: "Attack again tonight (the escorts are now alert)" });
    return o;
  }
  function finishNight(st) {
    st.u.attack = null;
    aiNight(st);
    if (!st.u.ended && st.u.torps <= 0) endPatrol(st, "torpedoes", "With every torpedo fired, you radio headquarters and turn for home.");
    if (!st.u.ended && st.u.hull >= 2) endPatrol(st, "damaged", "The boat is too badly damaged to stay at sea. You limp home for repairs.");
    st.u.step = "report";
    return st;
  }

  /* ---------- being hunted: the Asdic hunt from inside the U-boat ---------- */
  function startHunt(st, e, pContact, night) {
    var b = boat(st), yr = year(st);
    var hunting = st.doctrine === "hunt" || e.station === "hunt";
    var h = { escort: e.id, range: 900 + Math.round(st.rng() * 700), depth: 1, contact: chance(st, pContact * (st.weather === "gale" ? 0.7 : 1) * (st.foxer ? 0.9 : 1)),
      round: 0, maxRounds: hunting ? 8 : yr <= 1941 ? 3 : 4, runIn: false, deaf: 0, silent: false, decoys: yr >= 1942 ? 2 : 0, gnatFired: false, lines: [], night: !!night, hunting: hunting };
    if (hunting && e.station !== "hunt") e.away = true;
    b.status = "pinned";
    st.u.ev = { kind: "hunt" }; st.u.hunt = h;
    hline(h, h.contact ? "Ping… ping… The Asdic pulses ring against the hull like pebbles thrown at a tin can. " + e.name + " has you." : "You are under. Far off you can hear " + e.name + "'s Asdic pinging as she searches.", h.contact ? "bad" : "");
    return st;
  }
  function hline(h, text, kind) { h.lines.push({ text: text, kind: kind || "" }); }
  function maxDepth(st) { return st.u.hull >= 2 ? 2 : 3; }
  function huntOptions(st) {
    var h = st.u.hunt, P = st.scn.params, o = [];
    o.push({ id: "listen", label: "Hold course and listen" });
    o.push({ id: "deep", label: "Go deeper", ok: h.depth < maxDepth(st), why: st.u.hull >= 2 ? "The damaged hull cannot take more depth" : "You are already as deep as the boat can go" });
    o.push({ id: "turn", label: "Turn hard and run at full speed" });
    if (!h.silent) o.push({ id: "silent", label: "Rig for silent running" });
    if (h.decoys > 0) o.push({ id: "decoy", label: "Release a Pillenwerfer decoy (" + h.decoys + " left)" });
    if (P.gnat && st.u.torps > 0 && !h.gnatFired) o.push({ id: "gnat", label: "Fire a Gnat at the escort", ok: h.contact && h.range >= 400, why: "You need to know where she is, at least 400 m away" });
    o.push({ id: "surface", label: "Blow tanks and surface: fight or run" });
    return o;
  }
  function huntAct(st, id) {
    var h = st.u.hunt, e = escort(st, h.escort), P = st.scn.params, yr = year(st), wx = st.weather;
    h.round++;
    var turned = false;
    if (id === "deep") { h.depth++; hline(h, "Flood! The boat noses down. Rivets groan as you level off at " + DEPTHS[h.depth].short + "."); }
    else if (id === "silent") { h.silent = true; hline(h, "Silent running: pumps and fans off, men in socks, no one speaks. The boat creeps along at 2 knots."); }
    else if (id === "turn") { turned = true; h.silent = false; hline(h, "Hard to starboard, both motors full ahead!"); }
    else if (id === "listen") hline(h, "You hold your course and listen to " + e.name + "'s propellers on the hydrophones.");
    else if (id === "decoy") {
      h.decoys--;
      var fool = yr <= 1942 ? 0.5 : yr === 1943 ? 0.35 : 0.25;
      if (h.contact && chance(st, fool)) { h.contact = false; h.runIn = false; hline(h, "The Pillenwerfer fizzes out a cloud of bubbles behind you. Above, " + e.name + " is attacking the bubbles!", "good"); }
      else hline(h, "You release a Pillenwerfer. The pinging stays on you: the Asdic operator wasn't fooled. A real U-boat moves, so its echo shows Doppler; bubbles don't.", "bad");
    } else if (id === "gnat") {
      h.gnatFired = true; st.u.torps--;
      hline(h, "You fire a Gnat from the stern tube at " + e.name + ".");
      if (chance(st, st.foxer ? 0.1 : 0.35)) {
        e.status = "sunk"; st.tally.escortsLost++; st.tally.escortsLostNames.push(e.name); st.u.escortsSunk.push(e.name);
        E.log(st, "loss", e.name + " is hit by a Gnat from " + boat(st).name + " while hunting her, and sinks.", { bad: true, big: true });
        return endHunt(st, "escaped", "A heavy explosion overhead, then the sound of a ship breaking up. " + e.name + " is gone. You slip away.", "good");
      }
      hline(h, st.foxer ? "The Gnat explodes far astern of her: it went for the Foxer noisemaker she is towing." : "The Gnat explodes harmlessly in her wake.", "bad");
    } else if (id === "surface") return surfaceAct(st, h, e);
    // The escort's turn.
    if (!h.contact) {
      var regain = 0.42 - (h.silent ? 0.15 : 0) - h.depth * 0.04 - (h.deaf ? 0.2 : 0) + (yr >= 1943 ? 0.1 : 0) - (wx === "gale" ? 0.15 : wx === "rough" ? 0.06 : 0) + (turned ? 0.1 : 0);
      if (h.deaf) h.deaf--;
      if (chance(st, regain)) { h.contact = true; h.range = 1100 + Math.round(st.rng() * 600); hline(h, "Ping… ping… The pings are back, sharp and close. She has found you again.", "bad"); }
      else hline(h, "The pings sweep past, fade, come back faint. She is searching in the wrong place.", "good");
    } else if (h.runIn) {
      h.runIn = false;
      if (dcAttack(st, h, e, turned, false)) return st;
    } else {
      var lose = 0.08 + (h.silent ? 0.12 : 0) + h.depth * 0.04 + (wx === "rough" ? 0.07 : wx === "gale" ? 0.18 : 0);
      if (chance(st, lose)) { h.contact = false; hline(h, "The pinging stops hitting the hull. She has lost you!", "good"); }
      else if (h.range > 1000) { h.range -= 400 + Math.round(st.rng() * 200); hline(h, "The pings come faster and sharper. Range about " + fmt(h.range) + " metres and closing."); }
      else if (e.squid || (e.hh && yr >= 1943 && chance(st, 0.6))) { if (aheadAttack(st, h, e)) return st; }
      else if (yr >= 1943 && h.hunting && chance(st, 0.3)) {
        hline(h, "Strange: the pinging comes from a ship standing well off. You hear no propellers close by…", "warn");
        if (dcAttack(st, h, e, false, true)) return st;
      } else { h.runIn = true; hline(h, "Her propellers suddenly speed up: she has started her attack run! You have about a minute.", "bad"); }
    }
    if (st.u.ended) return st;
    if (h.round >= h.maxRounds && !h.runIn) {
      return endHunt(st, "escaped", h.hunting ? "Hours pass. At last the pinging fades away for good. " + e.name + " has given up and gone back to the convoy." : e.name + " cannot stay away from the convoy any longer. Her propellers fade away.", "good");
    }
    return st;
  }
  // Depth charges dropped over the U-boat. Returns true if the hunt is over.
  function dcAttack(st, h, e, turned, creeping) {
    var yr = year(st), P = st.scn.params;
    var guess = e.sonar === "147" ? h.depth : pick(st, yr <= 1941 ? [1, 1, 2] : [1, 2, 2, 3]);
    var evade = creeping ? 0.08 : turned ? (yr <= 1941 ? 0.55 : 0.45) : 0.12;
    evade += h.depth * 0.04;
    hline(h, creeping ? "Without warning, the sea all around you erupts. A second escort crept over you while the first held you on Asdic." : "Splashes overhead. The depth charges are sinking toward you…");
    if (chance(st, evade)) { hline(h, "The explosions are loud but well clear. Your turn took you out of the pattern.", "good"); return afterDC(st, h); }
    var off = Math.abs(guess - Math.max(1, h.depth));
    if (off === 0) {
      if (chance(st, 0.22 + st.u.hull * 0.15 + P.dcKill)) return sunk(st, "The pattern explodes right on top of you. The lights go out, the sea crashes in…", "escort", e);
      hurt(st, 1); hline(h, "Shattering explosions all around! Lights out, gauges smashed, a leak in the after torpedo room. The boat is damaged.", "bad");
    } else if (off === 1) {
      if (chance(st, 0.45)) { hurt(st, 1); hline(h, "The charges explode " + (guess < h.depth ? "above" : "below") + " you, close enough to spring leaks and smash instruments.", "bad"); }
      else hline(h, "The charges explode " + (guess < h.depth ? "above" : "below") + " you. The boat is shaken, but whole.", "warn");
    } else hline(h, "The charges explode far " + (guess < h.depth ? "above" : "below") + " you. They have guessed your depth wrong.", "good");
    if (st.u.hull >= 3) return forcedUp(st, e);
    return afterDC(st, h);
  }
  function afterDC(st, h) {
    h.range = 800 + Math.round(st.rng() * 500);
    h.deaf = 1;
    if (chance(st, 0.5)) { h.contact = false; hline(h, "The explosions have churned up the water. Her Asdic has lost you for now.", "good"); }
    return false;
  }
  // Hedgehog and Squid are fired ahead while the escort still has contact: no warning.
  function aheadAttack(st, h, e) {
    var P = st.scn.params;
    if (e.squid) {
      hline(h, "Three heavy splashes overhead, no warning, and the bombs sink fast. " + (e.sonar === "147" ? "She knows your depth exactly." : ""), "bad");
      if (chance(st, clamp(P.dcKill * 3.5, 0, 0.8))) return sunk(st, "Squid's bombs burst in a triangle around the boat. The hull caves in.", "escort", e);
      if (chance(st, 0.6)) { hurt(st, 1); hline(h, "The Squid bombs explode close alongside. The boat is badly hurt.", "bad"); }
      else hline(h, "The bombs explode just clear of the hull.", "warn");
      if (st.u.hull >= 3) return forcedUp(st, e);
      return afterDC(st, h);
    }
    hline(h, "A rattle of small splashes overhead, no warning. Hedgehog bombs!", "bad");
    if (chance(st, clamp(P.dcKill * 2, 0, 0.6))) return sunk(st, "Two Hedgehog bombs hit the hull and explode. The sea floods in.", "escort", e);
    hline(h, "Silence. The bombs only explode when they hit something. All of them missed.", "good");
    h.range = 500 + Math.round(st.rng() * 300);
    return false;
  }
  function surfaceAct(st, h, e) {
    var yr = year(st);
    if (h.night && !e.fast && yr <= 1941 && chance(st, 0.5)) {
      return endHunt(st, "escaped", "You surface in the dark and run on the diesels at 17 knots. " + e.name + ", a " + e.kind + " making 16, cannot catch you.", "good");
    }
    hline(h, "You blow the tanks and the boat bursts to the surface. " + e.name + " is waiting.", "bad");
    return forcedUp(st, e);
  }
  function forcedUp(st, e) {
    var yr = year(st);
    if (yr >= 1941 && chance(st, 0.1)) return sunk(st, "On the surface, under " + e.name + "'s guns, the crew abandon ship. A boarding party from " + e.name + " scrambles aboard before the scuttling charges go off: they capture your code books. You and your crew are prisoners of war.", "captured", e);
    return sunk(st, "On the surface, " + e.name + "'s guns hit the conning tower again and again. You order abandon ship and open the vents. The boat goes down; you and most of the crew are pulled from the water as prisoners of war.", "scuttled", e);
  }
  function endHunt(st, outcome, text, kind) {
    var h = st.u.hunt, b = boat(st);
    hline(h, text, kind);
    say(st, text, kind);
    h.done = true; h.outcome = outcome;
    st.u.ev = { kind: "huntover" };
    if (b.status === "pinned") { b.status = "lost"; b.lostDays = 0; }
    if (st.u.hull >= 2) say(st, "The boat is badly damaged. You will have to head for home.", "bad");
    return st;
  }
  function huntOver(st) {
    st.u.hunt = null; st.u.ev = null;
    if (st.u.hull >= 2) { endPatrol(st, "damaged", "Too badly damaged to stay at sea, you limp home for repairs."); return finishNight(st); }
    if (st.u.attack) { st.u.attack = null; }
    if (st.u.step === "day") return endDay(st);
    if (st.u.step === "dawn") return resume(st);
    return st;
  }

  function hurt(st, n) { st.u.hull = Math.min(3, st.u.hull + n); }
  function sunk(st, text, how, e) {
    var b = boat(st);
    if (st.u.hunt) hline(st.u.hunt, text, "bad");
    say(st, text, "bad");
    var cap = how === "captured", saved = how === "scuttled" || cap;
    E.sinkBoat(st, b, how === "air" ? "aircraft" : "escort", how === "air" ? "an aircraft" : e.name, how === "air" ? null : e);
    if (cap) { st.tally.captured++; }
    endPatrol(st, cap ? "captured" : "sunk", saved ? text : text + " " + b.name + " is lost with all hands.");
    if (st.u.hunt) { st.u.hunt.done = true; st.u.hunt.outcome = "sunk"; }
    st.u.ev = null;
    st.u.step = "report";
    return true;
  }

  function endPatrol(st, reason, text) {
    if (st.u.ended) return;
    st.u.ended = reason; st.u.endText = text;
    var b = boat(st);
    if (reason !== "sunk" && reason !== "captured") b.status = "gone";
    say(st, text, reason === "sunk" || reason === "captured" ? "bad" : "warn");
  }
  function finished(st) { return !!st.u.ended || E.finished(st); }

  // Finish the patrol: the rest of the convoy battle plays out without you.
  function wrapUp(st) {
    while (!E.finished(st)) {
      if (st.nightDone) { E.startLeg(st); aiRoute(st); }
      if (!st.dayDone) aiDay(st);
      if (!st.nightDone) aiNight(st);
    }
    if (!st.u.ended) endPatrol(st, "convoy", "The convoy has reached the coast, where the U-boats cannot follow. You head for home.");
    return st;
  }

  function grade(st) {
    var u = st.u, t = u.sunk.reduce(function (a, s) { return a + s.grt; }, 0);
    var label = u.ended === "sunk" ? "Lost with all hands" : u.ended === "captured" ? "Captured" : u.ended === "damaged" && !t ? "Driven off, damaged" :
      t >= 25000 ? "Outstanding patrol" : t >= 12000 ? "Successful patrol" : t > 0 ? "Modest patrol" : "No success";
    return { tons: t, ships: u.sunk.length, label: label, survived: u.ended !== "sunk" && u.ended !== "captured" };
  }

  function plural(n, a) { return n + " " + a + (n === 1 ? "" : "s"); }

  var ERA = {
    1940: "The first “Happy Time”. Escorts are few, have no radar, and their Asdic is useless against a U-boat on the surface at night. Aces like Kretschmer slip right inside the convoy columns.",
    1941: "Escort groups are training together, and the first radar sets are going to sea. The aces are being lost. Ultra lets the British steer convoys around your patrol lines.",
    1942: "The Allies cannot read your new four-rotor Enigma, and German code-breakers read their convoy signals. But Allied escorts now carry radar, HF/DF and Hedgehog. In the mid-ocean Air Gap, no aircraft can reach you.",
    1943: "The crisis. There are more U-boats at sea than ever, but the Allies have centimetric radar, HF/DF on every escort, support groups and aircraft that can reach the middle of the ocean. In May 1943 alone, more than 40 U-boats are lost.",
    1944: "The hunted. Aircraft cover the whole ocean. U-boats must stay submerged, breathing through the snorkel, and creep in toward the coasts. Most boats that sail now never come home."
  };

  var api = {
    DEPTHS: DEPTHS, ERA: ERA, playable: playable, create: create, startLeg: startLeg,
    dawnOptions: dawnOptions, dawnAct: dawnAct, dayOptions: dayOptions, dayAct: dayAct,
    airOptions: airOptions, airAct: airAct, rundownOptions: rundownOptions, rundownAct: rundownAct,
    dusk: dusk, nightOptions: nightOptions, beginAttack: beginAttack, metoxOptions: metoxOptions, metoxAct: metoxAct,
    spottedOptions: spottedOptions, spottedAct: spottedAct, fire: fire, againOptions: againOptions, finishNight: finishNight,
    huntOptions: huntOptions, huntAct: huntAct, huntOver: huntOver, maxDepth: maxDepth,
    finished: finished, wrapUp: wrapUp, grade: grade, escort: escort
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BOTA_UBOAT = api;
})(typeof window !== "undefined" ? window : this);
