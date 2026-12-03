/* Battle of the Atlantic — simulation engine (no DOM, no storage, no network).
   window.BOTA_ENGINE works on a plain "state" object; app.js draws it.
   Every random roll goes through st.rng so the engine can be tested in Node. */
(function (root) {
  "use strict";

  var STATIONS = [
    { id: "ahead", label: "Ahead", angle: 0, weight: 1.0 },
    { id: "sbow", label: "Starboard bow", angle: 45, weight: 1.4 },
    { id: "sbeam", label: "Starboard beam", angle: 90, weight: 1.4 },
    { id: "sqtr", label: "Starboard quarter", angle: 135, weight: 1.0 },
    { id: "astern", label: "Astern", angle: 180, weight: 0.7 },
    { id: "pqtr", label: "Port quarter", angle: 225, weight: 1.0 },
    { id: "pbeam", label: "Port beam", angle: 270, weight: 1.4 },
    { id: "pbow", label: "Port bow", angle: 315, weight: 1.4 }
  ];
  // Jobs that are not a place in the screen.
  var JOBS = [
    { id: "hunt", label: "Support group: hunt ahead and on the flanks" },
    { id: "straggler", label: "Guard stragglers / rescue" },
    { id: "inside", label: "Inside the convoy columns (carrier)" },
    { id: "outside", label: "Sail independently outside the screen (carrier)" }
  ];
  // Night detection chance of a surfaced U-boat by one escort on station.
  var RADAR = [
    { name: "No radar", short: "None", night: 0.10, day: 0.10 },
    { name: "Type 286 (1.5 m wavelength)", short: "286", night: 0.22, day: 0.14 },
    { name: "Type 271 (10 cm centimetric)", short: "271", night: 0.36, day: 0.22 },
    { name: "Type 277 (10 cm, high power)", short: "277", night: 0.42, day: 0.26 }
  ];
  var FUEL_USE = { long: 5, medium: 7, short: 10 };
  var WEATHER = {
    fair: { label: "Fair", icon: "☀", note: "Good flying weather. U-boats can move fast on the surface." },
    rough: { label: "Rough seas", icon: "🌊", note: "Spray and swell. Some flying is possible." },
    gale: { label: "Gale", icon: "🌀", note: "No aircraft can fly. Asdic and radar work badly, but U-boats struggle to attack too." },
    fog: { label: "Fog", icon: "🌫", note: "Aircraft are grounded. Lookouts are blind — only radar can see." }
  };

  function stationIndex(id) {
    for (var i = 0; i < STATIONS.length; i++) if (STATIONS[i].id === id) return i;
    return -1;
  }
  function slow(st) { return !st.scn.fast; }
  function isSector(id) { return stationIndex(id) >= 0; }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function pick(st, arr) { return arr[Math.floor(st.rng() * arr.length)]; }
  function chance(st, p) { return st.rng() < p; }
  function shuffle(st, arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(st.rng() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }

  /* ---------- geography ---------- */
  function toRad(d) { return d * Math.PI / 180; }
  function distNm(a, b) { // great-circle distance in nautical miles; points are [lon, lat]
    var dLat = toRad(b[1] - a[1]), dLon = toRad(b[0] - a[0]);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 3440.065 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }
  // Position after a fraction f (0..1) of the way along the route.
  function along(wps, f) {
    var segs = [], total = 0, i;
    for (i = 1; i < wps.length; i++) { var d = distNm(wps[i - 1], wps[i]); segs.push(d); total += d; }
    var want = clamp(f, 0, 1) * total;
    for (i = 0; i < segs.length; i++) {
      if (want <= segs[i] || i === segs.length - 1) {
        var t = segs[i] ? clamp(want / segs[i], 0, 1) : 0;
        return [wps[i][0] + (wps[i + 1][0] - wps[i][0]) * t, wps[i][1] + (wps[i + 1][1] - wps[i][1]) * t];
      }
      want -= segs[i];
    }
    return wps[wps.length - 1];
  }
  function routeLength(wps) { var t = 0; for (var i = 1; i < wps.length; i++) t += distNm(wps[i - 1], wps[i]); return t; }
  function legPos(scn, leg) { return along(scn.waypoints, (leg + 0.5) / scn.legs); }

  /* ---------- setup ---------- */
  function create(scn, rng, opts) {
    opts = opts || {};
    var st = {
      scn: scn, rng: rng || Math.random, leg: -1, phase: "setup",
      formation: opts.formation || "broad",
      doctrine: opts.doctrine || "return",
      airTask: "close",
      weather: "fair", air: null, pos: scn.waypoints[0],
      merchants: scn.merchants.map(function (m, i) {
        return { id: "m" + i, name: m.n, flag: m.f, grt: m.t, note: m.note || "", hist: m.hist || "", status: "ok" };
      }),
      escorts: scn.escorts.map(function (e, i) {
        return {
          id: "e" + i, name: e.n, cls: e.c, kind: e.k, radar: e.radar || 0, hfdf: !!e.hfdf, hh: !!e.hh,
          range: e.range || "medium", fast: !!e.fast, join: e.join || 0, leave: e.leave == null ? null : e.leave,
          station: e.station || "ahead", fuel: 100, status: (e.join || 0) > 0 ? "notyet" : "active", away: false,
          group: e.group || "", note: e.note || "", air: e.air || null, kills: 0,
          sonar: e.sonar || "", squid: !!e.squid
        };
      }),
      boats: scn.uboats.map(function (u, i) {
        return {
          id: "u" + i, name: u.n, cdr: u.cdr, type: u.type, ace: !!u.ace, hist: u.fate || "",
          status: "waiting", eta: 0, lostDays: 0, attacks: /IX/.test(u.type) ? 4 : 3, known: false, pack: "", hits: 0, grt: 0
        };
      }),
      contacts: scn.contacts.map(function (c) { return { leg: c.leg, kind: c.kind, pack: c.pack || "", boats: c.boats.slice(), text: c.text || "", done: false }; }),
      tally: { sunk: 0, grt: 0, damaged: 0, uboatsSunk: 0, uboatsDamaged: 0, escortsLost: 0, escortsLostNames: [], forcedDown: 0, airKills: 0, captured: 0, gunKills: 0 },
      foxer: false, scattered: false, captureIntel: false,
      log: [], legLog: [], bearings: [], dayDone: false, nightDone: false,
      intel: null, divertedThisLeg: false,
      interactiveSonar: !!opts.interactiveSonar, sonarQueue: [], sonarSeq: 0
    };
    if (opts.playerBoat) {
      st.boats.forEach(function (b) { if (b.name === opts.playerBoat) { b.player = true; st.player = b; } });
      st.playerShadow = false;
    }
    defaultStations(st);
    return st;
  }

  // Spread the starting escorts around the screen, bows and beams first.
  function defaultStations(st) {
    var order = ["ahead", "sbow", "pbow", "sbeam", "pbeam", "astern", "sqtr", "pqtr"];
    var n = 0;
    st.escorts.forEach(function (e) {
      if (e.kind === "carrier" || e.kind === "mac") { e.station = "inside"; return; }
      if (e.group && /support/i.test(e.group)) { e.station = "hunt"; return; }
      e.station = order[n % order.length]; n++;
    });
  }

  // Computer-run escorts (U-boat side): close the screen with whoever is on hand, bows and beams first.
  function autoStations(st) {
    var order = ["ahead", "sbow", "pbow", "sbeam", "pbeam", "astern", "sqtr", "pqtr"], n = 0;
    activeEscorts(st).forEach(function (e) {
      if (e.kind === "carrier" || e.kind === "mac") { e.station = "inside"; return; }
      if (e.station === "hunt" || e.station === "straggler") return;
      if (e.away) return;
      e.station = order[n % order.length]; n++;
    });
  }

  function log(st, kind, text, extra) {
    var entry = { leg: st.leg, phase: st.phase, kind: kind, text: text };
    if (extra) Object.keys(extra).forEach(function (k) { entry[k] = extra[k]; });
    st.log.push(entry); st.legLog.push(entry);
    return entry;
  }

  function activeEscorts(st) { return st.escorts.filter(function (e) { return e.status === "active"; }); }
  function boatByName(st, n) { for (var i = 0; i < st.boats.length; i++) if (st.boats[i].name === n) return st.boats[i]; return null; }
  function afloat(st) { return st.merchants.filter(function (m) { return m.status === "ok" || m.status === "straggler"; }); }

  /* ---------- air cover ---------- */
  function airCover(st) {
    var scn = st.scn, p = st.pos, sources = [];
    (scn.air.bases || []).forEach(function (b) {
      var d = distNm(p, [b.lon, b.lat]);
      if (d <= b.nm) sources.push({ kind: "land", name: b.name, aircraft: b.aircraft, dist: Math.round(d), night: !!b.night });
    });
    activeEscorts(st).forEach(function (e) {
      if ((e.kind === "carrier" || e.kind === "mac") && e.air) sources.push({ kind: e.kind, name: e.name, aircraft: e.air, dist: 0 });
    });
    return sources;
  }
  function flyable(st) { return st.weather !== "gale" && st.weather !== "fog"; }

  /* ---------- leg start (dawn) ---------- */
  function startLeg(st) {
    st.leg += 1; st.legLog = []; st.bearings = []; st.dayDone = false; st.nightDone = false; st.divertedThisLeg = false;
    st.phase = "intel";
    var scn = st.scn;
    st.pos = legPos(scn, st.leg);
    var forced = scn.weather && scn.weather[st.leg];
    if (forced) st.weather = forced;
    else {
      var r = st.rng();
      st.weather = r < 0.45 ? "fair" : r < 0.75 ? "rough" : r < 0.9 ? "gale" : "fog";
    }
    // Old, slow ships cannot keep station in a gale and fall behind.
    if (st.weather === "gale") {
      var lagged = [];
      st.merchants.forEach(function (m) { if (m.status === "ok" && chance(st, slow(st) ? 0.07 : 0.04)) { m.status = "straggler"; lagged.push(m.name); } });
      if (lagged.length) log(st, "straggle", "In the gale, " + lagged.join(", ") + (lagged.length > 1 ? " cannot keep up and fall" : " cannot keep up and falls") + " behind the convoy.", { bad: true });
    }
    // Escorts joining, leaving, and running short of fuel.
    st.escorts.forEach(function (e) {
      e.away = false;
      if (e.status === "notyet" && st.leg >= e.join) {
        e.status = "active";
        log(st, "join", e.name + " (" + e.cls + ") joins the convoy" + (e.group ? " with the " + e.group : "") + ".");
      }
      if (e.status === "active" && e.leave != null && st.leg >= e.leave) {
        e.status = "detached";
        log(st, "leave", e.name + " is detached as planned (" + (e.note || "ordered elsewhere") + ").");
      }
      if (e.status === "active" && e.fuel < 15) {
        e.status = "detached";
        log(st, "fuel", e.name + " is low on fuel (" + Math.round(e.fuel) + "%) and must leave for harbour.");
      }
    });
    st.air = airCover(st);
    // Long-range German bombers (Focke-Wulf Fw 200 Condors) hunting ships near Britain.
    var cd = scn.condor;
    if (cd && cd.legs.indexOf(st.leg) >= 0 && flyable(st)) {
      var tg = afloat(st);
      if (tg.length && chance(st, st.scattered ? 0.65 : 0.3)) {
        var m0 = pick(st, tg);
        m0.status = "sunk"; m0.by = cd.by; m0.leg = st.leg; st.tally.sunk++; st.tally.grt += m0.grt;
        log(st, "loss", (st.scattered ? "Sailing alone after the scatter, " : "") + m0.name + " (" + fmt(m0.grt) + " tons) is bombed and sunk by a " + cd.aircraft + ".", { bad: true });
      } else if (tg.length) log(st, "air", "A " + cd.aircraft + " circles at a distance" + (st.scattered ? ", but the scattered ships are hard to find." : ". The convoy's guns keep it from attacking."));
    }
    // Contacts scheduled for this leg.
    st.contacts.forEach(function (c) {
      if (c.done || c.leg !== st.leg) return;
      c.done = true;
      var boats = c.boats.map(function (n) { return boatByName(st, n); }).filter(function (b) { return b && b.status === "waiting"; });
      if (!boats.length) return;
      if (c.kind === "lone") {
        boats.forEach(function (b) { b.status = "contact"; b.pack = ""; });
        log(st, "threat", c.text || ("A lone U-boat has found the convoy."), { hidden: true });
      } else {
        boats.forEach(function (b, i) {
          b.pack = c.pack;
          if (i === 0) b.status = "contact";
          else { b.status = "approaching"; b.eta = 1 + Math.floor(st.rng() * 2) + (i > 6 ? 1 : 0); }
        });
        log(st, "threat", c.text || ("A wolf pack is gathering."), { hidden: true });
      }
    });
    st.intel = intelReport(st);
    return st;
  }

  function upcoming(st, within) {
    return st.contacts.filter(function (c) { return !c.done && c.leg > st.leg && c.leg <= st.leg + within; });
  }

  function intelReport(st) {
    var lvl = st.scn.params.intel, up = upcoming(st, 2), text, canDivert = up.length > 0;
    var inContact = st.boats.filter(function (b) { return b.status === "contact" || b.status === "approaching"; }).length;
    if (!up.length) {
      text = inContact ? "The Admiralty warns that U-boats are already in contact with your convoy. Diverting now will not shake them off."
                       : "The Submarine Tracking Room has no warning of U-boats directly on your route for the next two days.";
      if (lvl === "none") text = "No intelligence is available. You will learn about U-boats when they attack.";
      return { level: lvl, text: text, canDivert: false };
    }
    var c = up[0], n = c.boats.length;
    if (lvl === "good") text = "ULTRA (decoded Enigma signals): " + (c.kind === "lone" ? "a U-boat is" : "a patrol line of about " + n + " U-boats" + (c.pack ? " (group “" + c.pack + "”)" : "") + " is") + " waiting across your route about " + (c.leg - st.leg) + " day(s) ahead. A diversion has a good chance of slipping past.";
    else if (lvl === "limited") text = "Shore direction-finding stations have picked up U-boat radio traffic somewhere ahead of you. Without decoded signals the Tracking Room can only guess where they are.";
    else if (lvl === "blackout") text = "The U-boats changed their Enigma machine and Bletchley Park cannot read it. Meanwhile, German code-breakers (B-Dienst) may be reading Allied convoy signals, so a diversion could be spotted.";
    else { text = "No intelligence is available. You will learn about U-boats when they attack."; canDivert = false; }
    return { level: lvl, text: text, canDivert: canDivert };
  }

  var DIVERT_SUCCESS = { good: 0.6, limited: 0.3, blackout: 0.15, none: 0 };

  function decideRoute(st, divert) {
    st.phase = "day";
    if (!divert) { log(st, "route", "The convoy holds its planned course."); return null; }
    st.divertedThisLeg = true;
    activeEscorts(st).forEach(function (e) { e.fuel -= 3; });
    var up = upcoming(st, 2);
    var ok = up.length && chance(st, (DIVERT_SUCCESS[st.scn.params.intel] || 0) + (st.captureIntel ? 0.2 : 0));
    if (ok) {
      var c = up[0], keep = Math.max(1, Math.ceil(c.boats.length * 0.6));
      var dropped = c.boats.slice(keep);
      c.boats = c.boats.slice(0, keep);
      c.leg += 1;
      dropped.forEach(function (n) { var b = boatByName(st, n); if (b && b.status === "waiting") b.status = "evaded"; });
      log(st, "route", "Evasive routing works: the convoy swings around the danger area. " + (dropped.length ? dropped.length + " U-boat(s) never find you, and the rest are delayed a day." : "The U-boat is delayed a day."), { good: true });
      return true;
    }
    log(st, "route", "The convoy turns onto an evasive course, burning extra fuel" + (up.length ? " — but the U-boats are not where the Admiralty expected." : "."));
    return false;
  }

  /* ---------- day ---------- */
  // Aircraft fly first (automatically, following the player's tasking), then escorts search with HF/DF and lookouts.
  function daySearch(st, airTask) {
    st.airTask = airTask || st.airTask;
    var P = st.scn.params, airUp = st.air.length && flyable(st) && st.airTask !== "none";
    var shadowers = st.boats.filter(function (b) { return b.status === "contact" && !b.player; });
    var approaching = st.boats.filter(function (b) { return b.status === "approaching" && !b.player; });
    if (airUp) {
      var spot = P.airSpot + (st.air.length > 1 ? 0.08 : 0);
      if (st.weather === "rough") spot *= 0.75;
      var close = st.airTask === "close";
      var targets = shadowers.map(function (b) { return [b, close ? spot : spot * 0.6]; })
        .concat(approaching.map(function (b) { return [b, close ? spot * 0.3 : spot * 0.85]; }));
      var flown = st.air.map(function (a) { return a.aircraft; }).join("; ");
      log(st, "air", "Aircraft overhead: " + flown + ". Tasking: " + (close ? "close escort around the convoy." : "sweeping ahead and along the flanks."));
      targets.forEach(function (t) {
        var b = t[0];
        if (!chance(st, t[1])) return;
        b.known = true;
        st.tally.forcedDown++;
        var kill = P.airKill * (close ? 1 : 1.3);
        if (chance(st, kill)) {
          sinkBoat(st, b, "aircraft", "an aircraft (" + st.air[0].aircraft + ")");
        } else if (chance(st, 0.15)) {
          b.status = "returning"; st.tally.uboatsDamaged++;
          log(st, "air", b.name + " is caught on the surface and damaged by air attack. She turns for home.", { good: true });
        } else if (b.status === "contact") {
          b.status = "lost"; b.lostDays = 0;
          log(st, "air", "An aircraft forces the shadowing " + b.name + " to dive. She loses touch with the convoy.", { good: true });
        } else {
          b.eta += 1;
          log(st, "air", "An aircraft spots " + b.name + " racing toward the convoy and forces her under. She is delayed.", { good: true });
        }
      });
    } else if (st.air.length && !flyable(st)) {
      log(st, "air", "Aircraft are available but the " + WEATHER[st.weather].label.toLowerCase() + " keeps them on the ground.");
    } else if (!st.air.length) {
      log(st, "air", "No aircraft can reach the convoy here.");
    }

    // HF/DF and lookouts on the shadowers that are still in contact.
    var es = activeEscorts(st), df = es.filter(function (e) { return e.hfdf; }).length;
    var r271 = es.some(function (e) { return e.radar === 2; });
    st.bearings = [];
    st.boats.filter(function (b) { return b.status === "contact" && !b.player; }).forEach(function (b) {
      var p = 0, how = "";
      // Snorkel boats keep radio silence, so HF/DF has little to hear.
      if (df) { p = P.snorkel ? 0.1 : df > 1 ? 0.85 : 0.7; how = "hfdf"; }
      // ...but the screen's Asdic may pick up a snorkel boat lying in wait ahead of the convoy.
      if (P.snorkel && !chance(st, p)) { if (!chance(st, 0.45)) return; b.known = true; st.bearings.push({ boat: b.id, how: "asdic", bearing: Math.round(st.rng() * 359), dist: "an Asdic echo about 2,000 yards from the screen" }); return; }
      if (!chance(st, p)) {
        how = "visual";
        if (!chance(st, P.snorkel ? 0.05 : 0.12 + (r271 ? 0.1 : 0))) return;
      }
      b.known = true;
      st.bearings.push({ boat: b.id, how: how, bearing: Math.round(st.rng() * 359), dist: how === "hfdf" ? (df > 1 ? "fixed by two sets: about 15 miles" : "within about 20 miles") : "on the horizon" });
    });
    if (df) log(st, "hfdf", st.bearings.filter(function (x) { return x.how === "hfdf"; }).length + " U-boat radio signal(s) picked up by HF/DF (“Huff-Duff”).");
    return st.bearings;
  }

  // orders: { boatId: [escortId, ...] } — escorts sent to run down a bearing.
  function canRefuel(st) { return !!st.scn.oiler && (st.weather === "fair" || st.weather === "rough"); }

  function dayResolve(st, orders, refuelIds) {
    var P = st.scn.params;
    if (refuelIds && refuelIds.length) {
      if (canRefuel(st)) {
        st.escorts.forEach(function (e) {
          if (refuelIds.indexOf(e.id) < 0 || e.status !== "active") return;
          e.fuel = Math.min(100, e.fuel + 45);
          log(st, "fuel", e.name + " refuels at sea from the oiler " + st.scn.oiler + " (fuel now " + Math.round(e.fuel) + "%).", { good: true });
        });
      } else log(st, "fuel", "The sea is too rough to refuel from the oiler today.");
    }
    orders = orders || {};
    Object.keys(orders).forEach(function (bid) {
      var b = null;
      st.boats.forEach(function (x) { if (x.id === bid) b = x; });
      var ids = orders[bid] || [];
      var es = st.escorts.filter(function (e) { return ids.indexOf(e.id) >= 0 && e.status === "active"; });
      if (!b || !es.length || b.status !== "contact") return;
      var names = es.map(function (e) { return e.name; }).join(" and ");
      es.forEach(function (e) { e.fuel -= FUEL_USE[e.range] + 3; });
      var pForce = 1;
      es.forEach(function (e) { pForce *= 1 - (P.snorkel ? 0.85 : e.fast ? 0.8 : 0.62); });
      pForce = 1 - pForce;
      if (chance(st, pForce)) {
        st.tally.forcedDown++;
        if (st.interactiveSonar) {
          queueSonar(st, b, es[0], true);
          log(st, "hunt", names + " run down the bearing and force " + b.name + " to dive. " + es[0].name + " has her on Asdic (sonar).", { good: true });
          es.forEach(function (e) { if (!chance(st, e.fast ? 0.85 : 0.55)) { e.away = true; log(st, "hunt", e.name + " cannot get back to her station before dark."); } });
          return;
        }
        var k = 0;
        es.forEach(function (e) { k = 1 - (1 - k) * (1 - P.dcKill * (e.hh ? 1.4 : 1)); });
        if (chance(st, k)) sinkBoat(st, b, "escort", names, es[0]);
        else { b.status = "lost"; b.lostDays = 0; log(st, "hunt", names + " run down the bearing and force " + b.name + " to dive. She loses contact with the convoy.", { good: true }); }
      } else {
        log(st, "hunt", names + " run down the bearing but the faster U-boat on the surface stays out of reach.");
      }
      es.forEach(function (e) {
        if (!chance(st, e.fast ? 0.85 : 0.55)) { e.away = true; log(st, "hunt", e.name + " cannot get back to her station before dark."); }
      });
    });
    // Submerged daylight attacks: a U-boat in contact may creep in at periscope depth.
    // Aircraft overhead make this much harder; only Asdic can find a submerged boat.
    var airClose = st.air.length && flyable(st) && st.airTask === "close";
    st.boats.filter(function (b) { return b.status === "contact" && b.attacks > 0 && !b.player; }).forEach(function (b) {
      if (!chance(st, (airClose ? 0.08 : 0.22) * (st.weather === "gale" ? 0.4 : 1))) return;
      var cov = coverage(st), si = chooseSector(st, b, cov), miss = 1, best = null, bestP = 0;
      cov[si].forEach(function (x) {
        var p = (st.weather === "gale" ? 0.2 : 0.32) * x[1];
        if (p > bestP) { bestP = p; best = x[0]; }
        miss *= 1 - p;
      });
      var sector = STATIONS[si].label.toLowerCase();
      if (best && !chance(st, miss)) {
        b.known = true;
        var res = counterAttack(st, b, best, 1);
        if (b.status !== "sunk") log(st, "day", best.name + "'s Asdic picks up a submerged U-boat (" + b.name + ") creeping in on the " + sector + " in daylight. " + best.name + " attacks " + res + ".", { good: true });
        return;
      }
      b.attacks--;
      var r = st.rng(), hits = r < 0.3 ? 0 : r < 0.8 ? 1 : r < 0.97 ? 2 : 3;
      if (!hits) { log(st, "day", "A periscope is sighted too late: a submerged U-boat fires from the " + sector + " in daylight, but misses."); return; }
      log(st, "loss", "Daylight attack: a submerged U-boat fires from the " + sector + ". " + torpedo(st, b, hits).join("; ") + ".", { bad: true, by: b.name });
    });
    // Homing: BdU (U-boat headquarters) uses the shadowers' reports to bring in the pack.
    var slow = !st.scn.fast;
    // The player's own U-boat (U-boat side) only counts as a shadower while she is radioing reports.
    var shadow = st.boats.filter(function (b) { return b.status === "contact" && (!b.player || st.playerShadow); }).length;
    var homed = 0, lostTouch = 0;
    st.boats.forEach(function (b) {
      if (b.player) return;
      if (b.status === "approaching") {
        if (shadow) { b.eta -= 1; if (b.eta <= 0) { b.status = "contact"; homed++; } }
        else if (chance(st, slow ? 0.35 : 0.22)) { b.status = "contact"; homed++; }
        else { b.lostDays++; if (b.lostDays >= 3) { b.status = "gone"; lostTouch++; } }
      } else if (b.status === "lost") {
        if (chance(st, (slow ? 0.42 : 0.3) * (shadow ? 1.3 : 1))) { b.status = "contact"; b.lostDays = 0; }
        else { b.lostDays++; if (b.lostDays >= 2) { b.status = "gone"; lostTouch++; } }
      }
    });
    if (shadow) log(st, "bdu", "A shadowing U-boat is still reporting your position. U-boat headquarters is directing the pack toward you.", { hidden: true });
    else if (st.boats.some(function (b) { return b.status === "approaching"; })) log(st, "bdu", "No U-boat is in touch with the convoy. The approaching boats are searching blind.", { hidden: true });
    if (lostTouch) log(st, "bdu", lostTouch + " U-boat(s) lose the convoy altogether and are sent to a new patrol line.", { good: true });
    st.escorts.forEach(function (e) { if (e.status === "active") e.fuel -= FUEL_USE[e.range]; });
    st.dayDone = true; st.phase = "dusk";
    if (st.scn.raider && st.scn.raider.leg === st.leg) { var rh = queueRaider(st); if (!st.interactiveSonar) raiderAuto(st, rh); }
    return { homed: homed };
  }

  /* ---------- Surface actions: a U-boat forced to the surface ----------
     What the gun fight teaches:
     - A U-boat on the surface is a fragile target: one shell through the pressure hull and she can no longer dive.
     - At night the gunners need starshell (parachute flares) to see her; radar helps aim but not much.
     - Close-range guns (pom-pom and Oerlikon) sweep her deck so nobody can man her guns.
     - Until late 1942 a Type VII carried an 88 mm deck gun; after that it was removed and she had only flak guns.
     - Ramming usually sank the U-boat but could cripple the escort (USS Borie sank after ramming U-405 in 1943),
       so the Admiralty discouraged it.
     - Crews often abandoned ship and scuttled. A quick boarding party could seize code books (U-110 in 1941, U-505 in 1944). */
  function gunOf(e) {
    if (/Captain|Buckley|Evarts|Edsall/i.test(e.cls)) return "3-inch guns";
    if (e.kind === "amc") return "6-inch guns";
    if (/destroyer/i.test(e.cls)) return "4-inch guns";
    return "4-inch gun";
  }
  function toGun(st, h, text, range, lit) {
    var p = huntParts(st, h);
    line(h, text, "warn");
    h.sonarMax = h.maxRounds;
    h.kind = "gun"; h.round = 0; h.maxRounds = 6; h.decoy = null;
    h.g = { range: range || 900 + Math.round(st.rng() * 1300), lit: lit != null ? lit : h.night ? 0 : 99, uDmg: 1, eDmg: 0, crew: "fighting", scuttle: 0, suppressed: 0, boarded: false, deckGun: st.scn.year <= 1942 };
    line(h, p.b.name + " is on the surface " + fmt(h.g.range) + " yards away! " + (h.night ? "It is dark: you can only make out her shape against the sea." : "Her crew are scrambling out of the conning tower hatch."), "warn");
    log(st, "gun", p.b.name + " is forced to the surface by " + p.e.name + ".", { good: true, hidden: true });
    return h;
  }
  function gunOptions(st, h) {
    var g = h.g, o = [];
    if (h.done) return o;
    if (h.night && g.lit <= 0) o.push({ id: "star", label: "Fire starshell to light her up" });
    o.push({ id: "main", label: "Open fire with the main gun" });
    o.push({ id: "rake", label: "Rake her deck with close-range guns", ok: g.range <= 1500, why: "Close to 1,500 yards or less first" });
    if (g.range > 200) o.push({ id: "close", label: "Close the range at full speed" });
    o.push({ id: "ram", label: "Ram her", ok: g.range <= 500, why: "Close to 500 yards or less first" });
    o.push({ id: "shallow", label: "Drop shallow-set depth charges alongside", ok: g.range <= 300, why: "Close to 300 yards or less first" });
    if (g.crew === "abandoning" && !g.boarded) o.push({ id: "board", label: "Send a boarding party", ok: g.range <= 800, why: "Close to 800 yards or less first" });
    o.push({ id: "break", label: "Break off and rejoin the convoy" });
    return o;
  }
  function abandon(st, h) {
    h.g.crew = "abandoning"; h.g.scuttle = 2;
    line(h, "The U-boat's crew are jumping into the sea! Her commander has opened the vents and set scuttling charges. She will sink in a few minutes unless someone gets aboard.", "warn");
  }
  function gunAction(st, h, act) {
    var p = huntParts(st, h), g = h.g, e = p.e;
    if (h.done) return h;
    h.round++;
    if (act === "break") return endHunt(st, h, "damaged", e.name + " breaks off. The damaged U-boat struggles under again and limps away for home.");
    var dark = h.night && g.lit <= 0;
    var seaF = st.weather === "gale" ? 0.5 : st.weather === "rough" ? 0.8 : 1;
    if (act === "star") {
      g.lit = 3;
      line(h, "Starshell bursts high overhead. Parachute flares drift down and the U-boat stands out, black and dripping, in the white glare.", "good");
    } else if (act === "main") {
      var ph = (g.range <= 1000 ? 0.45 : g.range <= 2500 ? 0.32 : 0.18) * seaF * (dark ? (e.radar >= 2 ? 0.45 : 0.2) : 1) * (g.eDmg ? 0.8 : 1);
      if (chance(st, ph)) {
        g.uDmg++;
        line(h, "The " + gunOf(e) + " fire" + (/s$/.test(gunOf(e)) ? "" : "s") + ". Hit! A shell bursts on her " + pick(st, ["conning tower", "casing forward of the tower", "pressure hull aft"]) + ".", "good");
      } else line(h, "The " + gunOf(e) + " fire" + (/s$/.test(gunOf(e)) ? "" : "s") + (dark ? " blind into the dark" : "") + ". Splashes all around her, but no hit." + (dark ? " Gunners cannot hit what they cannot see." : ""));
    } else if (act === "rake") {
      g.suppressed = 2;
      line(h, "Pom-pom and Oerlikon tracer sweeps her deck. Nobody can stay at the U-boat's guns.", "good");
      if (chance(st, 0.2 * seaF)) { g.uDmg++; line(h, "Shells punch holes in her conning tower.", "good"); }
      if (g.crew === "fighting" && chance(st, 0.3)) abandon(st, h);
    } else if (act === "close") {
      g.range = Math.max(150, g.range - (600 + Math.round(st.rng() * 400)));
      line(h, e.name + " charges in at full speed. Range now " + fmt(g.range) + " yards.");
    } else if (act === "ram") {
      line(h, e.name + " turns straight for the U-boat and rams her at full speed.");
      var hurt = chance(st, 0.7);
      if (hurt) { g.eDmg += 2; g.rammed = true; }
      if (chance(st, 0.7 * seaF + 0.15)) return endHunt(st, h, "kill", "Steel tears on steel. The U-boat rolls over and sinks." + (hurt ? " But " + e.name + "'s bow is crushed and she is taking in water." : ""));
      g.uDmg++; line(h, "A glancing blow: the U-boat scrapes down the side, badly damaged." + (hurt ? " " + e.name + " is holed too." : ""), "warn");
    } else if (act === "shallow") {
      line(h, e.name + " passes close alongside and drops depth charges set to explode just below the surface.");
      if (chance(st, 0.55)) return endHunt(st, h, "kill", "The charges lift the U-boat out of the water. She breaks her back and sinks.");
      g.uDmg++; line(h, "The explosions shake her badly, but she is still afloat.", "warn");
    } else if (act === "board") {
      g.boarded = true;
      line(h, "A boat pulls across with an armed boarding party. They scramble down the conning tower hatch, racing the scuttling charges.");
      if (chance(st, 0.4)) return endHunt(st, h, "captured", "Captured! The boarding party closes the flooding valves and carries out code books, charts and the Enigma cipher machine. The capture must stay secret, or the Germans will change their codes.");
      if (chance(st, 0.6)) return endHunt(st, h, "kill", "The scuttling charges go off. The boarding party scrambles clear as the U-boat goes down, bringing back a few papers. Her crew are picked up as prisoners.");
      line(h, "The hatch is jammed. The boarding party cannot get inside in time.", "bad");
    }
    if (g.uDmg >= 3) return endHunt(st, h, "kill", "Holed again and again, the U-boat settles by the stern and sinks. Survivors are pulled from the water.");
    uboatTurn(st, h, dark);
    if (!h.done && h.kind === "gun") {
      if (g.lit > 0 && g.lit < 99) g.lit--;
      if (g.suppressed) g.suppressed--;
      if (h.round >= h.maxRounds) endHunt(st, h, "damaged", "In the confusion the U-boat manages to dive. Badly damaged, she slips away and limps for home.");
    }
    return h;
  }
  function uboatTurn(st, h, dark) {
    var g = h.g, e = huntParts(st, h).e;
    if (g.crew === "abandoning") {
      g.scuttle--;
      if (g.scuttle <= 0) endHunt(st, h, "kill", "The scuttling charges explode and the U-boat goes down. Her crew are picked up as prisoners.");
      else line(h, "The U-boat is settling lower in the water.", "warn");
      return;
    }
    if (g.uDmg >= 2 || chance(st, 0.15 + (g.suppressed ? 0.25 : 0))) { abandon(st, h); return; }
    if (g.uDmg <= 1 && g.range > 600 && chance(st, 0.22)) {
      line(h, "Her hatch slams shut and she slides under again! She is damaged and cannot go deep.", "warn");
      h.kind = "sonar"; h.contact = chance(st, 0.65); h.range = Math.max(500, Math.min(2000, g.range)); h.bearing = Math.round(st.rng() * 40 - 20);
      h.depth = 0; h.deaf = 0; h.round = 0; h.maxRounds = 3;
      if (h.contact) echoReport(st, h); else line(h, "Contact lost as she dives.", "bad");
      return;
    }
    if (g.suppressed) { line(h, "No one on the U-boat can reach her guns."); return; }
    if (g.deckGun) {
      if (chance(st, dark ? 0.08 : 0.18)) { g.eDmg++; line(h, "Her 88 mm deck gun fires back. A shell hits " + e.name + "!", "bad"); }
      else line(h, "Her 88 mm deck gun fires back, but the shells go wide.");
    } else if (chance(st, dark ? 0.1 : 0.2)) { g.eDmg++; line(h, "Her 20 mm flak guns rake " + e.name + "'s bridge. There are casualties.", "bad"); }
    else line(h, "Her flak gunners open fire, but the tracer flies high.");
  }
  // After a gun fight: an escort that rammed or was badly hit must go home for repairs.
  function escortAfterGun(st, h, e) {
    var g = h.g;
    if (g.rammed && chance(st, 0.08)) {
      e.status = "sunk"; st.tally.escortsLost++; st.tally.escortsLostNames.push(e.name);
      log(st, "loss", e.name + " was too badly damaged by ramming. Flooding gets out of control and her crew must abandon her, as happened to USS Borie after she rammed U-405 in 1943.", { bad: true, big: true });
    } else if (g.eDmg >= 2) {
      e.status = "detached";
      log(st, "gun", e.name + (g.rammed ? " has a crushed bow from ramming" : " was badly hit in the gun fight") + " and must leave the convoy for repairs." + (g.rammed ? " This is why the Admiralty discouraged ramming: a sunk U-boat was worth less than an escort out of action for months." : ""), { bad: true });
    } else if (g.eDmg) log(st, "gun", e.name + " has some damage and casualties from the gun fight but stays with the convoy.");
  }
  function gunAuto(st, h) {
    var p = huntParts(st, h), r = st.rng();
    if (r < 0.03) { endHunt(st, h, "captured", p.e.name + "'s captain sends a boarding party and captures the U-boat."); return h; }
    if (r < 0.55) { endHunt(st, h, "kill", p.e.name + "'s captain opens fire. Hit repeatedly, the U-boat is scuttled by her crew and sinks."); return h; }
    endHunt(st, h, "damaged", p.e.name + "'s gunners score hits, but the U-boat dives and limps away for home.");
    return h;
  }

  /* ---------- Radar contacts at night ----------
     What the radar plot teaches:
     - Radar is the only way to see a U-boat on the surface at night. Asdic cannot.
     - The screen is cluttered: the convoy's own ships, other escorts and wave echoes ("sea clutter") all show up.
       A U-boat shows as a small blip that keeps coming back and moves on its own, closing the convoy.
     - Type 286 (metric) had a fixed aerial and rough bearings. From late 1942 U-boats carried Metox, which
       heard Type 286 (and air radar) and warned them to dive. Centimetric Type 271 and 277 could not be heard. */
  var LETTERS = "ABCDEFGHJKLMNPRSTUVWXY".split("");
  function vec(brg, r) { var a = toRad(brg); return [r * Math.sin(a), r * Math.cos(a)]; }
  function brgOf(x, y) { var b = Math.atan2(x, y) * 180 / Math.PI; return Math.round((b + 360) % 360); }
  function rangeOf(x, y) { return Math.round(Math.sqrt(x * x + y * y)); }
  function radarMax(type) { return type === 1 ? 5000 : type === 2 ? 7000 : 10000; }

  function queueRadar(st, b, e, si) {
    b.status = "pinned"; b.known = true;
    var type = e.radar, maxR = radarMax(type);
    var ei = stationIndex(e.station), eAng = ei >= 0 ? STATIONS[ei].angle : STATIONS[si].angle;
    // Plot is centred on the escort, with the convoy's course straight up.
    var me = vec(eAng, 5500), letters = shuffle(st, LETTERS.slice()), objs = [];
    function obj(kind, x, y, name) { objs.push({ L: letters.pop(), kind: kind, x: x, y: y, name: name || "" }); }
    var ships = shuffle(st, afloat(st).slice()).slice(0, 6);
    ships.forEach(function (m, i) {
      var col = (i % 3) - 1, row = Math.floor(i / 3);
      var cx = vec(eAng, 2400)[0] + col * 1500, cy = vec(eAng, 2400)[1] - row * 1100;
      obj("ship", cx - me[0], cy - me[1], m.name);
    });
    var mate = activeEscorts(st).filter(function (x) { return x !== e && !x.away && stationIndex(x.station) >= 0; })[0];
    if (mate) { var mp = vec(STATIONS[stationIndex(mate.station)].angle, 5500); obj("escort", mp[0] - me[0], mp[1] - me[1], mate.name); }
    var uAng = STATIONS[si].angle + (st.rng() * 50 - 25), up = vec(uAng, 9000);
    var ux = up[0] - me[0], uy = up[1] - me[1], ur = rangeOf(ux, uy);
    if (ur > maxR * 0.85) { ux *= maxR * 0.8 / ur; uy *= maxR * 0.8 / ur; }
    obj("uboat", ux, uy);
    var h = {
      id: "h" + (++st.sonarSeq), kind: "radar", boat: b.id, escort: e.id, leg: st.leg, night: true,
      type: type, maxR: maxR, objs: objs, blips: [], prev: [], round: 0, maxRounds: 7, stage: "search",
      sector: STATIONS[si].label.toLowerCase(), lines: [], done: false, outcome: null, hunting: st.doctrine === "hunt"
    };
    line(h, e.name + "'s " + RADAR[type].name + " has a contact somewhere off the " + h.sector + ". The operator calls out the echoes on the screen.");
    sweep(st, h, true);
    st.sonarQueue.push(h);
    return h;
  }
  function uObj(h) { return h.objs.filter(function (o) { return o.kind === "uboat"; })[0]; }
  function sweep(st, h, first) {
    var wx = st.weather, rough = wx === "gale" ? 2 : wx === "rough" ? 1 : 0;
    var u = uObj(h);
    if (!first) {
      // The U-boat runs in toward the nearest ship at about 15 knots.
      var tgt = null, best = 1e9;
      h.objs.forEach(function (o) { if (o.kind === "ship") { var d = rangeOf(o.x - u.x, o.y - u.y); if (d < best) { best = d; tgt = o; } } });
      if (tgt) { var d0 = rangeOf(tgt.x - u.x, tgt.y - u.y) || 1, step = Math.min(d0, 650 + st.rng() * 250); u.x += (tgt.x - u.x) / d0 * step; u.y += (tgt.y - u.y) / d0 * step; }
      if (h.stage === "chase") { // the escort runs toward the U-boat, so everything shifts on the plot
        var dr = rangeOf(u.x, u.y) || 1, mv = Math.max(0, Math.min(dr - 200, 1500)), dx = u.x / dr * mv, dy = u.y / dr * mv;
        h.objs.forEach(function (o) { o.x -= dx; o.y -= dy; });
      }
    }
    h.prev = h.blips.filter(function (bl) { return bl.kind !== "clutter"; }).map(function (bl) { return { L: bl.L, b: bl.b, r: bl.r }; });
    var blips = [], jit = h.type === 1 ? 12 : 3;
    var pSee = { uboat: (h.type === 1 ? 0.7 : h.type === 2 ? 0.88 : 0.95) - rough * 0.12, ship: 0.97, escort: 0.95 };
    h.objs.forEach(function (o) {
      var r = rangeOf(o.x, o.y);
      if (r > h.maxR) return;
      if (!first && !chance(st, pSee[o.kind])) return;
      blips.push({ L: o.L, kind: o.kind, b: (brgOf(o.x, o.y) + Math.round(st.rng() * 2 * jit - jit) + 360) % 360, r: r, size: o.kind === "uboat" ? 1 : 2 });
    });
    // Sea clutter: wave echoes close to the ship, new ones every sweep.
    var used = h.objs.map(function (o) { return o.L; }), free = LETTERS.filter(function (L) { return used.indexOf(L) < 0; });
    shuffle(st, free);
    var nClut = 1 + rough + (h.type === 1 ? 1 : 0) + Math.floor(st.rng() * 2);
    for (var i = 0; i < nClut && free.length; i++) blips.push({ L: free.pop(), kind: "clutter", b: Math.round(st.rng() * 359), r: 500 + Math.round(st.rng() * 1600), size: 1 });
    blips.sort(function (a, c) { return a.L < c.L ? -1 : 1; });
    h.blips = blips;
  }
  function uDist(h) { // U-boat's distance to the nearest merchant ship
    var u = uObj(h), best = 1e9;
    h.objs.forEach(function (o) { if (o.kind === "ship") best = Math.min(best, rangeOf(o.x - u.x, o.y - u.y)); });
    return best;
  }
  function radarOptions(st, h) {
    if (h.done) return [];
    var o = [];
    if (h.stage === "search") {
      o.push({ id: "sweep", label: "Watch another sweep" });
      h.blips.forEach(function (bl) { o.push({ id: "track", arg: bl.L, label: "Steer for blip " + bl.L }); });
    } else {
      o.push({ id: "close", label: "Close in quietly in the dark" });
      o.push({ id: "star", label: "Fire starshell and open fire now", ok: rangeOf(uObj(h).x, uObj(h).y) <= 4000, why: "Starshell only reaches about 4,000 yards" });
    }
    o.push({ id: "break", label: "Return to station" });
    return o;
  }
  // The U-boat reaches a firing position and attacks before she is caught.
  function radarSlip(st, h, text) {
    var p = huntParts(st, h), b = p.b;
    line(h, text, "bad");
    var r = st.rng(), hits = r < 0.3 ? 0 : r < 0.8 ? 1 : 2;
    b.attacks--; b.status = b.attacks > 0 ? "contact" : "gone";
    if (hits) log(st, "loss", "The U-boat " + b.name + " gets past " + p.e.name + " and fires into the convoy. " + torpedo(st, b, hits).join("; ") + ".", { bad: true, by: b.name });
    else log(st, "night", b.name + " gets past " + p.e.name + " and fires into the convoy, but every torpedo misses.");
    h.done = true; h.outcome = "slipped";
    st.sonarQueue = st.sonarQueue.filter(function (x) { return x !== h; });
    return h;
  }
  function radarToSonar(st, h, text, pContact) {
    var p = huntParts(st, h);
    line(h, text, "warn");
    if (!chance(st, pContact)) return endHunt(st, h, "escaped", "Her hatch slams shut and she dives. " + p.e.name + " sweeps with Asdic but finds nothing. The U-boat has lost the convoy, but she survives.");
    h.kind = "sonar"; h.contact = true; h.range = 700 + Math.round(st.rng() * 700); h.bearing = Math.round(st.rng() * 40 - 20);
    var r = st.rng(); h.depth = r < 0.5 ? 0 : r < 0.85 ? 1 : 2;
    h.deaf = 0; h.round = 0; h.maxRounds = h.hunting ? 7 : 3; h.decoy = null; h.attacks = 0;
    h.depthFind = p.e.sonar === "147"; h.coastal = !!st.scn.params.coastal; h.partner = null;
    line(h, "She has dived, but " + p.e.name + " gets her on Asdic as she goes down. The hunt is on.", "good");
    echoReport(st, h);
    return h;
  }
  function radarAction(st, h, act, arg) {
    var p = huntParts(st, h), P = st.scn.params;
    if (h.done) return h;
    h.round++;
    if (act === "break") return radarSlip(st, h, p.e.name + " turns back to her station. The contact was never identified.");
    if (act === "track") {
      var bl = h.blips.filter(function (x) { return x.L === arg; })[0];
      if (!bl) return h;
      if (bl.kind === "uboat") {
        h.stage = "chase"; h.target = arg;
        line(h, "Blip " + arg + " is small, steady and moving fast across the convoy's course: a surfaced U-boat! " + p.e.name + " swings toward her at full speed.", "good");
      } else if (bl.kind === "ship") {
        var o = h.objs.filter(function (x) { return x.L === arg; })[0];
        line(h, "Blip " + arg + " is a big, steady echo. It is the merchant ship " + o.name + ", keeping station in the convoy. Precious minutes are lost.", "bad");
      } else if (bl.kind === "escort") {
        var o2 = h.objs.filter(function (x) { return x.L === arg; })[0];
        line(h, "Blip " + arg + " flashes the night's recognition signal: it is " + o2.name + ", another escort on her station.", "bad");
      } else line(h, "Blip " + arg + " has vanished. It was only a wave echo: sea clutter.", "bad");
    } else if (act === "sweep") {
      line(h, "Another sweep of the aerial. The operator watches which echoes are still there and which have moved.");
    } else if (act === "close") {
      var u = uObj(h), d = rangeOf(u.x, u.y);
      if (P.gnat && chance(st, st.foxer ? 0.03 : 0.12)) {
        var lost = chance(st, 0.6);
        line(h, "A torpedo is heading for " + p.e.name + "! It is a Gnat, an acoustic torpedo that homes on the noise of her propellers.", "bad");
        if (lost) { p.e.status = "sunk"; st.tally.escortsLost++; st.tally.escortsLostNames.push(p.e.name); log(st, "loss", p.e.name + " is hit by a Gnat acoustic torpedo while chasing " + p.b.name + " and sinks.", { bad: true, big: true }); }
        else { p.e.status = "detached"; log(st, "loss", p.e.name + "'s stern is blown off by a Gnat acoustic torpedo. She is towed home.", { bad: true }); }
        p.b.status = "contact";
        h.done = true; h.outcome = "slipped";
        st.sonarQueue = st.sonarQueue.filter(function (x) { return x !== h; });
        return h;
      }
      if (d <= 2600) {
        var pDive = 0.45 + (P.metox && h.type === 1 ? 0.3 : 0) - (h.type >= 2 ? 0.1 : 0);
        if (chance(st, pDive)) return radarToSonar(st, h, "The U-boat's lookouts see " + p.e.name + "'s bow wave coming at them. She crash-dives.", 0.75);
        return toGun(st, h, "The U-boat has not seen you. " + p.e.name + " creeps up on her in the dark. Guns ready!", Math.max(700, d - 1300), 0);
      }
      line(h, p.e.name + " closes at full speed, following the radar ranges.");
    } else if (act === "star") {
      var u2 = uObj(h), d2 = rangeOf(u2.x, u2.y);
      line(h, "Starshell lights up the sea. There she is, a U-boat on the surface!", "good");
      if (chance(st, 0.45)) return radarToSonar(st, h, "Caught in the glare, the U-boat crash-dives at once.", 0.6);
      return toGun(st, h, "She is too slow to dive.", d2, 3);
    }
    if (h.done) return h;
    if (P.metox && h.type === 1 && h.stage === "search" && chance(st, 0.25))
      return radarToSonar(st, h, "The blip vanishes. The U-boat's Metox receiver heard " + p.e.name + "'s Type 286 radar and warned her to dive.", 0.35);
    sweep(st, h, false);
    if (uDist(h) <= 1800) return radarSlip(st, h, "Too late! The U-boat has reached a firing position inside the screen.");
    if (h.round >= h.maxRounds) return radarSlip(st, h, "Time has run out. The U-boat slips into the convoy in the dark.");
    return h;
  }
  function radarAuto(st, h) {
    var p = huntParts(st, h), save = st.interactiveSonar;
    st.sonarQueue = st.sonarQueue.filter(function (x) { return x !== h; });
    st.interactiveSonar = false;
    var res = counterAttack(st, p.b, p.e, 1);
    st.interactiveSonar = save;
    if (p.b.status !== "sunk") log(st, "night", p.e.name + "'s captain chases the radar contact. The U-boat (" + p.b.name + ") is forced to dive before she can fire. " + p.e.name + " attacks " + res + ".", { good: true });
    h.done = true; h.outcome = p.b.status === "sunk" ? "kill" : p.b.status === "returning" ? "damaged" : "escaped";
    return h;
  }

  /* ---------- Surface raider (HX 84, 1940) ----------
     The convoy's only escort is an armed merchant cruiser: an old liner with old 6-inch guns. A pocket battleship
     can sink her from beyond the range of those guns. What can she do? Buy time until dark. */
  function queueRaider(st) {
    var R = st.scn.raider;
    var jb = activeEscorts(st).filter(function (e) { return e.kind === "amc"; })[0];
    var h = { id: "h" + (++st.sonarSeq), kind: "raider", boat: null, escort: jb ? jb.id : null, leg: st.leg, lines: [], done: false, outcome: null,
      round: 0, maxRounds: R.light || 5, rd: { range: 17000, scattered: false, smoke: 0, smokeUsed: 0, jb: jb ? "screen" : "none", jbHits: 0, sunk: 0, damaged: 0, turned: false } };
    line(h, R.sighting);
    st.sonarQueue.push(h);
    log(st, "raider", "A German warship attacks the convoy: " + R.name + ".", { bad: true, hidden: true });
    return h;
  }
  function raiderOptions(st, h) {
    var r = h.rd, o = [];
    if (h.done) return o;
    if (r.jb === "screen") o.push({ id: "engage", label: "Order " + huntParts(st, h).e.name + " to turn and fight" });
    if (!r.scattered) o.push({ id: "scatter", label: "Order the convoy to scatter" });
    if (!r.turned && !r.scattered) o.push({ id: "turn", label: "Turn the whole convoy away together" });
    o.push({ id: "smoke", label: "Make smoke (drop smoke floats)", ok: r.smokeUsed < 2, why: "The smoke floats are all used" });
    o.push({ id: "hold", label: "Hold course and wait for dark" });
    return o;
  }
  function shell(st, R) {
    var t = afloat(st);
    if (!t.length) return null;
    var m = pick(st, t);
    m.by = R.name; m.leg = st.leg;
    if (chance(st, 0.75)) { m.status = "sunk"; st.tally.sunk++; st.tally.grt += m.grt; return m.name + " (" + fmt(m.grt) + " tons) is hit by heavy shells, catches fire and sinks"; }
    m.status = "damaged"; st.tally.damaged++;
    return m.name + " is hit and set on fire, but her crew fight the flames and she survives";
  }
  function raiderAction(st, h, act) {
    var R = st.scn.raider, r = h.rd, jb = huntParts(st, h).e;
    if (h.done) return h;
    h.round++;
    if (act === "engage") {
      r.jb = "engaging";
      line(h, jb.name + " turns toward the enemy, fires a rocket and opens fire with her old 6-inch guns, drawing the raider's fire away from the merchant ships.", "good");
    } else if (act === "scatter") {
      r.scattered = true; st.scattered = true;
      line(h, "The commodore hoists the signal to scatter. The merchant ships turn away and spread out in every direction at their best speed. The raider can only chase one at a time.", "good");
    } else if (act === "turn") {
      r.turned = true; r.range += 2000;
      line(h, "The whole convoy turns away together. It gains a little distance, but the raider is three times faster.");
    } else if (act === "smoke") {
      r.smoke = 2; r.smokeUsed++;
      line(h, "Ships drop smoke floats. A grey wall of smoke spreads behind the convoy and hides the ships from the raider's gunners.", "good");
    } else line(h, "The convoy holds its course. The light is fading, slowly.");
    r.range = Math.max(8000, r.range - 3000);
    var out = [];
    if (r.jb === "engaging") {
      r.jbHits++;
      line(h, R.name + " turns her " + R.guns + " on " + jb.name + ". " + (r.jbHits === 1 ? "Her first salvo smashes the bridge and wireless. " : "More heavy shells hit. ") + jb.name + "'s guns fire back, but her shells fall short: the raider is out of range.", "bad");
      if (r.jbHits >= 3) {
        r.jb = "sunk"; jb.status = "sunk"; st.tally.escortsLost++; st.tally.escortsLostNames.push(jb.name);
        line(h, "Ablaze from end to end, her flag still flying, " + jb.name + " sinks. She has bought the convoy precious time.", "bad");
        log(st, "loss", jb.name + " is sunk fighting " + R.name + ", drawing her fire away from the convoy.", { bad: true, big: true });
      }
      if (chance(st, r.scattered ? 0.2 : 0.35)) out.push(shell(st, R));
    } else {
      var shots = r.scattered ? 1 : 2;
      for (var i = 0; i < shots; i++) if (chance(st, (r.smoke > 0 ? 0.35 : 0.7) * (r.range > 13000 ? 0.6 : 1))) out.push(shell(st, R));
    }
    out = out.filter(Boolean);
    out.forEach(function (t) { line(h, t + ".", "bad"); log(st, "loss", t + " (" + R.name + ").", { bad: true }); });
    if (r.smoke > 0) r.smoke--;
    if (h.round >= h.maxRounds) {
      line(h, "Darkness falls. " + R.name + " keeps hunting by the light of burning ships.", "warn");
      var late = r.scattered ? (chance(st, 0.5) ? 1 : 0) + (chance(st, 0.4) ? 1 : 0) : 2 + (chance(st, 0.5) ? 1 : 0);
      for (var k = 0; k < late; k++) { var t2 = shell(st, R); if (t2) { line(h, t2 + ".", "bad"); log(st, "loss", t2 + " after dark (" + R.name + ").", { bad: true }); } }
      h.done = true; h.outcome = "survived";
      line(h, R.name + " breaks off and disappears into the Atlantic. " + (r.scattered ? "The scattered ships head for port on their own." : "The convoy re-forms in the dark."), "warn");
      log(st, "raider", R.name + " breaks off. " + (r.scattered ? "The scattered ships carry on alone." : "The convoy re-forms."), {});
      st.sonarQueue = st.sonarQueue.filter(function (x) { return x !== h; });
    }
    return h;
  }
  function raiderAuto(st, h) {
    var plan = ["engage", "scatter", "smoke", "hold", "smoke", "hold", "hold", "hold"];
    while (!h.done) {
      var opts = raiderOptions(st, h).filter(function (o) { return o.ok !== false; }).map(function (o) { return o.id; });
      var a = plan[Math.min(h.round, plan.length - 1)];
      raiderAction(st, h, opts.indexOf(a) >= 0 ? a : "hold");
    }
    return h;
  }

  /* ---------- one queue for every kind of engagement ---------- */
  function engageOptions(st, h) {
    return h.kind === "gun" ? gunOptions(st, h) : h.kind === "radar" ? radarOptions(st, h) : h.kind === "raider" ? raiderOptions(st, h) : sonarOptions(st, h);
  }
  function engageAction(st, h, act, arg) {
    return h.kind === "gun" ? gunAction(st, h, act) : h.kind === "radar" ? radarAction(st, h, act, arg) : h.kind === "raider" ? raiderAction(st, h, act) : sonarAction(st, h, act, arg);
  }
  function engageAuto(st, h) {
    return h.kind === "gun" ? gunAuto(st, h) : h.kind === "radar" ? radarAuto(st, h) : h.kind === "raider" ? raiderAuto(st, h) : sonarAuto(st, h);
  }

  /* ---------- night ---------- */
  function coverage(st) {
    var cov = STATIONS.map(function () { return []; });
    activeEscorts(st).forEach(function (e) {
      if (e.away) return;
      var i = stationIndex(e.station);
      if (i < 0) return;
      cov[i].push([e, 1]);
      cov[(i + 1) % 8].push([e, 0.5]);
      cov[(i + 7) % 8].push([e, 0.5]);
    });
    return cov;
  }
  function covScore(list) { return list.reduce(function (s, x) { return s + x[1]; }, 0); }

  function chooseSector(st, b, cov) {
    var weakest = 0, ws = 99;
    cov.forEach(function (c, i) { var s = covScore(c) + st.rng() * 0.01; if (s < ws) { ws = s; weakest = i; } });
    if (ws < 0.6 && chance(st, b.ace ? 0.75 : 0.35)) return weakest;
    var tot = 0; STATIONS.forEach(function (s) { tot += s.weight; });
    var r = st.rng() * tot;
    for (var i = 0; i < STATIONS.length; i++) { r -= STATIONS[i].weight; if (r <= 0) return i; }
    return 0;
  }

  function sinkBoat(st, b, by, byName, escort) {
    b.status = "sunk"; b.known = true;
    st.tally.uboatsSunk++;
    if (by === "aircraft") st.tally.airKills++;
    if (escort) escort.kills++;
    log(st, "kill", b.name + " (" + b.cdr + ") is sunk by " + byName + "!", { good: true, big: true, boat: b.name });
  }

  function torpedo(st, b, hits) {
    var targets = afloat(st);
    var out = [];
    for (var h = 0; h < hits && targets.length; h++) {
      var stragglers = targets.filter(function (m) { return m.status === "straggler"; });
      var m = stragglers.length && chance(st, 0.3) ? pick(st, stragglers) : pick(st, targets);
      if (chance(st, 0.8) || m.status === "straggler") {
        m.status = "sunk"; m.by = b.name; m.leg = st.leg;
        st.tally.sunk++; st.tally.grt += m.grt; b.hits++; b.grt += m.grt;
        out.push(m.name + " (" + m.flag + ", " + fmt(m.grt) + " tons) is sunk");
      } else {
        m.status = "straggler"; m.by = b.name; st.tally.damaged++;
        out.push(m.name + " is damaged and falls behind the convoy");
      }
      targets = afloat(st);
    }
    return out;
  }

  function counterAttack(st, b, e, firstContactChance) {
    var P = st.scn.params;
    var asdic = (st.weather === "gale" ? 0.45 : 0.7) * firstContactChance * (st.foxer ? 0.85 : 1);
    if (!chance(st, asdic)) {
      b.status = chance(st, 0.5) ? "lost" : "contact"; b.lostDays = 0;
      return "but loses her in the dark before she can attack" + (b.status === "lost" ? ". The U-boat has lost touch with the convoy." : ".");
    }
    var hunting = st.doctrine === "hunt" || e.station === "hunt";
    if (hunting) { if (e.station !== "hunt") e.away = true; e.fuel -= 5; }
    if (st.interactiveSonar) {
      queueSonar(st, b, e, hunting);
      return "and gains Asdic (sonar) contact on the diving U-boat. The hunt is in your hands";
    }
    return autoAttack(st, b, e, hunting);
  }

  // The original dice-roll resolution of an Asdic hunt (used by "let the captain decide" and by tests).
  function autoAttack(st, b, e, hunting) {
    var P = st.scn.params;
    var k = P.dcKill * (e.squid ? 1.8 : e.hh ? 1.4 : 1);
    if (hunting) k = 1 - Math.pow(1 - k, 2.4);
    if (chance(st, k)) { sinkBoat(st, b, "escort", e.name + (e.squid ? " (Squid)" : e.hh ? " (depth charges and Hedgehog)" : " (depth charges)"), e); return null; }
    if (chance(st, hunting ? 0.3 : 0.18)) {
      if (chance(st, 0.3)) {
        if (chance(st, 0.55)) { st.tally.gunKills++; sinkBoat(st, b, "escort", e.name + " (forced to the surface by depth charges, then finished off by gunfire)", e); return null; }
        b.status = "returning"; st.tally.uboatsDamaged++; return "and her depth charges blow the U-boat to the surface. After a short gun battle she manages to dive and limps away for home";
      }
      b.status = "returning"; st.tally.uboatsDamaged++; return "and her depth charges damage the U-boat, which limps away for home";
    }
    b.status = "lost"; b.lostDays = 0;
    return "and holds her down with depth charges" + (hunting ? " for hours" : "") + ". The U-boat survives but loses the convoy";
  }

  /* ---------- Asdic (sonar) hunts ----------
     How 1940s sonar worked, and what the hunt teaches:
     - Asdic sends a "ping" and listens for the echo. It gives bearing and range, but NOT depth.
     - It only detects a submerged U-boat, out to about 2,500 yards in good conditions (often less).
     - Depth charges roll off the stern, so the escort must run right over the U-boat. Contact is lost
       in the last ~200-300 yards: during that blind time the U-boat can turn away or go deeper.
     - Explosions churn the water and deafen Asdic for several minutes.
     - Hedgehog (1942) throws bombs ahead while the escort still holds contact; it only explodes on a hit.
     - From 1942 U-boats could release a "Pillenwerfer" bubble decoy. A real U-boat moves (Doppler shift);
       the bubbles do not, and they give a woolly echo. */
  var DEPTHS = [
    { id: "shallow", label: "Shallow (50–150 ft)" },
    { id: "medium", label: "Medium (150–350 ft)" },
    { id: "deep", label: "Deep (350–550 ft)" }
  ];
  function queueSonar(st, b, e, hunting) {
    b.status = "pinned"; b.known = true;
    var early = st.scn.year <= 1941, r = st.rng();
    var depth = early ? (r < 0.35 ? 0 : r < 0.8 ? 1 : 2) : (r < 0.15 ? 0 : r < 0.6 ? 1 : 2);
    var h = {
      id: "h" + (++st.sonarSeq), kind: "sonar", boat: b.id, escort: e.id, hunting: !!hunting, leg: st.leg,
      range: 1300 + Math.round(st.rng() * 900), bearing: Math.round(st.rng() * 80 - 40), depth: depth,
      contact: true, round: 0, maxRounds: hunting ? 8 : 3, deaf: 0, decoy: null, attacks: 0,
      lines: [], done: false, outcome: null,
      depthFind: e.sonar === "147", coastal: !!st.scn.params.coastal, night: st.phase === "night", partner: null
    };
    if (hunting && st.scn.year >= 1943) {
      var mates = activeEscorts(st).filter(function (x) { return x !== e && !x.away && x.kind !== "carrier" && x.kind !== "mac" && x.kind !== "amc"; });
      if (mates.length) h.partner = mates[0].name;
    }
    st.sonarQueue.push(h);
    return h;
  }
  function huntParts(st, h) {
    var b = null, e = null;
    st.boats.forEach(function (x) { if (x.id === h.boat) b = x; });
    st.escorts.forEach(function (x) { if (x.id === h.escort) e = x; });
    return { b: b, e: e };
  }
  function line(h, text, kind) { h.lines.push({ text: text, kind: kind || "" }); }
  function dopplerFor(st) { return pick(st, ["slight high (closing)", "slight low (opening)", "high (closing)", "low (opening)"]); }
  function echoReport(st, h) {
    h.doppler = dopplerFor(st);
    line(h, "Ping… echo bearing " + fmtBrg(h.bearing) + ", range " + fmt(h.range) + " yards. Doppler " + h.doppler + ". Echo sharp and firm.");
  }
  function fmtBrg(b) { return (b === 0 ? "dead ahead" : (b < 0 ? "red " + (-b) : "green " + b) + "°"); }

  // Returns the list of actions the player may take right now.
  function sonarOptions(st, h) {
    var p = huntParts(st, h), o = [];
    if (h.done) return o;
    if (h.decoy) return [{ id: "classify", label: "Decide which echo is the U-boat" }];
    if (!h.contact) o.push({ id: "search", label: "Search: sweep and ping to regain contact" });
    else {
      o.push({ id: "close", label: "Ping and close the range" });
      o.push({ id: "dc", label: "Depth-charge attack", ok: h.range <= 1000 && h.deaf === 0, why: h.deaf ? "Asdic is still deafened by explosions" : "Close to 1,000 yards or less first" });
      if (p.e.hh) o.push({ id: "hh", label: "Fire Hedgehog", ok: h.range <= 700 && h.deaf === 0, why: h.deaf ? "Asdic is still deafened by explosions" : "Close to 700 yards or less first" });
      if (p.e.squid) o.push({ id: "squid", label: "Fire Squid", ok: h.range <= 1000 && h.deaf === 0, why: h.deaf ? "Asdic is still deafened by explosions" : "Close to 1,000 yards or less first" });
      if (h.partner) o.push({ id: "creep", label: "Creeping attack with " + h.partner, ok: h.range <= 1500 && h.deaf === 0 && h.round + 2 <= h.maxRounds,
        why: h.deaf ? "Asdic is still deafened by explosions" : h.range > 1500 ? "Close to 1,500 yards or less first" : "Not enough time left for a slow creeping attack" });
    }
    o.push({ id: "break", label: "Break off and rejoin the convoy" });
    return o;
  }

  function sonarAction(st, h, act, arg) {
    var p = huntParts(st, h), P = st.scn.params, wx = st.weather;
    if (h.done) return h;
    h.round++;
    var noisy = (wx === "rough" ? 0.07 : wx === "gale" ? 0.18 : 0);
    if (act === "break") { return endHunt(st, h, "escaped", p.e.name + " breaks off. The U-boat was held down and has lost the convoy, but she survives."); }
    if (act === "classify") {
      var real = h.decoy.real, other = real === "A" ? "B" : "A";
      if (h.decoy.kind === "wreck") {
        if (arg === real) { line(h, "Correct: echo " + arg + " is not on the chart. It is the U-boat, lying silent on the sea bed. Echo " + other + " was the charted wreck.", "good"); h.decoy = null; h.bearing = h.decoy0; }
        else { line(h, "Wrong echo! Echo " + arg + " was an old wreck marked on the chart. Depth charges on a wreck only bring up rusty debris, and the U-boat slips away.", "bad"); h.decoy = null; h.contact = false; h.range = 1800; }
      } else if (arg === real) { line(h, "Correct: echo " + arg + " shows Doppler and a firm echo. Echo " + other + " was a cloud of bubbles from a Pillenwerfer decoy.", "good"); h.decoy = null; }
      else { line(h, "Wrong echo! Echo " + arg + " was a Pillenwerfer bubble decoy. While you attacked bubbles the U-boat crept away.", "bad"); h.decoy = null; h.contact = false; h.range = 1800; }
    } else if (act === "search") {
      if (chance(st, 0.45 - noisy)) {
        h.contact = true; h.range = 900 + Math.round(st.rng() * 800); h.bearing = Math.round(st.rng() * 120 - 60);
        line(h, "Contact regained!", "good"); echoReport(st, h);
      } else line(h, "Ping… nothing. Sweeping the next sector.");
    } else if (act === "close") {
      h.range = Math.max(250, h.range - (350 + Math.round(st.rng() * 250)));
      h.bearing = clamp(h.bearing + Math.round(st.rng() * 24 - 12), -80, 80);
      if (h.deaf > 0) h.deaf--;
      var pLose = 0.07 + noisy + (h.deaf ? 0.25 : 0) + (h.depth === 2 ? 0.05 : 0);
      if (h.coastal && !h.wreckUsed && chance(st, 0.3)) {
        h.wreckUsed = true;
        var rw = chance(st, 0.5) ? "A" : "B";
        h.decoy0 = h.bearing;
        h.decoy = { kind: "wreck", real: rw, bearings: { A: h.bearing - 10, B: h.bearing + 10 } };
        line(h, "Two echoes, both firm, neither showing Doppler: something is lying still on the bottom. Echo A bearing " + fmtBrg(h.bearing - 10) + (rw === "A" ? ": nothing marked on the chart." : ": a wreck is marked on the chart here.") +
          " Echo B bearing " + fmtBrg(h.bearing + 10) + (rw === "B" ? ": nothing marked on the chart." : ": a wreck is marked on the chart here."), "warn");
      } else if (chance(st, pLose)) { h.contact = false; line(h, "Ping… the echo fades. Contact lost" + (h.deaf ? " in the disturbed water." : wx !== "fair" ? " in the heavy sea." : " — she may have gone deeper or turned."), "bad"); }
      else if (st.scn.year >= 1942 && !h.decoyUsed && chance(st, 0.2)) {
        h.decoyUsed = true;
        var real2 = chance(st, 0.5) ? "A" : "B";
        h.decoy = { real: real2, bearings: { A: h.bearing - 8, B: h.bearing + 8 } };
        line(h, "Two echoes! Echo A bearing " + fmtBrg(h.bearing - 8) + ": " + (real2 === "A" ? "firm echo, Doppler slight high" : "woolly echo, no Doppler") + ". Echo B bearing " + fmtBrg(h.bearing + 8) + ": " + (real2 === "B" ? "firm echo, Doppler slight high" : "woolly echo, no Doppler") + ".", "warn");
      } else echoReport(st, h);
    } else if (act === "dc") {
      h.attacks++;
      var guess = h.depthFind ? h.depth : arg == null ? 1 : arg, off = Math.abs(guess - h.depth);
      var depthF = off === 0 ? 1 : off === 1 ? 0.45 : 0.15;
      line(h, p.e.name + " runs in at speed. At about 250 yards the echo vanishes under the bow — Asdic cannot see straight down. For the last minute you are attacking blind.");
      var evade = chance(st, (st.scn.year <= 1941 ? 0.4 : 0.32) + (h.depth === 2 ? 0.08 : 0));
      var kill = evade ? 0 : clamp(P.dcKill * 3.2 * depthF, 0, 0.8);
      line(h, "A pattern of depth charges set " + DEPTHS[guess].label.toLowerCase() + (h.depthFind ? " (the depth measured by the Type 147B)" : "") + " rolls off the stern and flies from the throwers.");
      if (chance(st, kill)) return endHunt(st, h, "kill", "The sea heaves. Oil, wreckage and debris come to the surface. The U-boat is destroyed!");
      if (!evade && chance(st, 0.35 * depthF)) {
        if (chance(st, 0.5)) return toGun(st, h, "Near miss! The explosions crack her hull and jam her diving planes. She is blown to the surface.");
        return endHunt(st, h, "damaged", "Near miss! The U-boat is badly shaken, leaking oil, and later limps away for home.");
      }
      line(h, evade ? "During the blind run-in the U-boat turned hard. The charges explode well clear." : "The charges explode " + (guess < h.depth ? "above" : guess > h.depth ? "below" : "around") + " the U-boat but not close enough.", "bad");
      h.deaf = 2; h.range = 900 + Math.round(st.rng() * 500);
      if (chance(st, 0.45)) { h.contact = false; line(h, "The explosions have churned the water. Asdic is deafened and contact is lost.", "bad"); }
      else line(h, "Asdic is deafened by the explosions, but the operator still holds a faint echo as you turn for another run.");
    } else if (act === "hh") {
      h.attacks++;
      line(h, p.e.name + " fires Hedgehog: 24 small bombs arc ahead of the ship while the Asdic still holds the U-boat.");
      if (chance(st, clamp(P.dcKill * 2.2, 0, 0.6))) return endHunt(st, h, "kill", "Two sharp explosions: Hedgehog bombs only explode when they hit. Then a deep rumble and wreckage. The U-boat is destroyed!");
      if (chance(st, 0.12)) return toGun(st, h, "One bomb hits and explodes on her casing. Badly holed, the U-boat blows her tanks and comes to the surface.");
      line(h, "Silence: all 24 bombs missed. But no explosions means the Asdic is not deafened and you still have contact.", "warn");
      h.range = 500 + Math.round(st.rng() * 300);
    } else if (act === "squid") {
      h.attacks++;
      line(h, p.e.name + " fires Squid: three heavy bombs fly over the bow and land ahead of the ship while the Asdic still holds the U-boat." + (h.depthFind ? " The Type 147B has measured her depth and sets the fuses automatically." : ""));
      if (chance(st, clamp(P.dcKill * (h.depthFind ? 4 : 2.6), 0, 0.8))) return endHunt(st, h, "kill", "Three explosions in a triangle around the U-boat. The sea boils, then oil and wreckage come up. The U-boat is destroyed!");
      if (chance(st, 0.3)) return toGun(st, h, "The Squid bombs burst close alongside. Crippled and flooding, the U-boat is forced to the surface.");
      line(h, "The bombs explode close, but not close enough.", "warn");
      h.deaf = 1; h.range = 700 + Math.round(st.rng() * 400);
      if (chance(st, 0.25)) { h.contact = false; line(h, "The explosions disturb the water and contact is lost.", "bad"); }
    } else if (act === "creep") {
      h.attacks++; h.round++;
      var g2 = h.depthFind ? h.depth : arg == null ? 1 : arg, off2 = Math.abs(g2 - h.depth), dF = off2 === 0 ? 1 : off2 === 1 ? 0.45 : 0.15;
      line(h, p.e.name + " stands off at 1,500 yards, holding the U-boat on Asdic, and talks " + h.partner + " in at five knots. The U-boat hears the distant pings but not the slow, quiet ship creeping over her. On the signal, " + h.partner + " lays a long pattern of depth charges set " + DEPTHS[g2].label.toLowerCase() + ".");
      if (chance(st, clamp(P.dcKill * 3.6 * dF, 0, 0.85))) return endHunt(st, h, "kill", "The U-boat never knew the attack was coming. The pattern explodes all around her, and wreckage comes up. The U-boat is destroyed!");
      if (chance(st, 0.4 * dF)) return toGun(st, h, "The pattern rocks the U-boat. Flooding and out of control, she blows her tanks and surfaces.");
      line(h, "The pattern explodes " + (g2 < h.depth ? "above" : g2 > h.depth ? "below" : "near") + " the U-boat but she is still moving.", "bad");
      h.deaf = 1; h.range = 1100 + Math.round(st.rng() * 300);
      if (chance(st, 0.3)) { h.contact = false; line(h, "Contact lost in the disturbed water.", "bad"); }
    }
    if (!h.done && h.round >= h.maxRounds) endHunt(st, h, "escaped", (h.hunting ? "After hours of hunting, " : "") + p.e.name + " must rejoin the convoy. The U-boat was held down and has lost touch, but she survives.");
    return h;
  }

  function endHunt(st, h, outcome, text) {
    var p = huntParts(st, h), b = p.b, e = p.e;
    h.done = true; h.outcome = outcome;
    line(h, text, outcome === "escaped" ? "warn" : "good");
    if (outcome === "kill" || outcome === "captured") {
      var how = h.kind === "gun" ? " after forcing her to the surface" : h.kind === "radar" ? " after a radar chase" : " after an Asdic hunt";
      if (h.kind === "gun") st.tally.gunKills++;
      sinkBoat(st, b, "escort", e.name + how, e);
      if (outcome === "captured") {
        st.tally.captured++; st.captureIntel = true;
        log(st, "kill", e.name + "'s boarding party captures " + b.name + "'s code books and cipher machine. Bletchley Park will read U-boat signals more easily, and diversions will work better.", { good: true, big: true });
      }
    }
    else if (outcome === "damaged") { b.status = "returning"; st.tally.uboatsDamaged++; log(st, "sonar", e.name + "'s Asdic hunt damages " + b.name + ", which heads home for repairs.", { good: true }); }
    else { b.status = "lost"; b.lostDays = 0; log(st, "sonar", e.name + " held " + b.name + " down with Asdic. The U-boat survived but lost touch with the convoy.", { good: true }); }
    if (h.g) escortAfterGun(st, h, e);
    st.sonarQueue = st.sonarQueue.filter(function (x) { return x !== h; });
    return h;
  }

  // "Let the captain decide": resolve a queued hunt with the automatic rules.
  function sonarAuto(st, h) {
    var p = huntParts(st, h);
    var res = autoAttack(st, p.b, p.e, h.hunting);
    if (p.b.status !== "sunk") log(st, "sonar", p.e.name + "'s captain hunts " + p.b.name + " with Asdic " + res + ".", { good: true });
    h.done = true; h.outcome = p.b.status === "sunk" ? "kill" : p.b.status === "returning" ? "damaged" : "escaped";
    st.sonarQueue = st.sonarQueue.filter(function (x) { return x !== h; });
    return h;
  }

  function runNight(st) {
    st.phase = "night";
    var P = st.scn.params, attacks = 0, sunkTonight = 0;
    var attackers = shuffle(st, st.boats.filter(function (b) { return b.status === "contact" && b.attacks > 0 && !b.player; }));
    if (!attackers.length && !st.player) log(st, "night", "A quiet night. No U-boat attacks the convoy.");
    // Night air patrols with Leigh Lights or carrier aircraft are rare; only where the scenario allows.
    attackers.forEach(function (b) {
      if (b.status !== "contact") return;
      if (st.weather === "gale" && chance(st, 0.4)) { log(st, "night", "Heavy seas stop a U-boat from getting into a firing position.", { hidden: true }); return; }
      if (st.weather === "fog" && chance(st, 0.5)) { log(st, "night", "A U-boat gropes around in the fog and cannot find a target.", { hidden: true }); return; }
      // Support group hunting on the flanks may catch the boat on the way in.
      var hunters = activeEscorts(st).filter(function (e) { return e.station === "hunt" && !e.away; });
      for (var h = 0; h < hunters.length; h++) {
        var e0 = hunters[h];
        if (chance(st, 0.12 + RADAR[e0.radar].night * 0.25)) {
          var r0 = counterAttack(st, b, e0, 1);
          if (b.status === "sunk") return;
          log(st, "night", e0.name + " of the support group catches " + nameIfKnown(b) + " on her way in " + r0 + ".", { good: true });
          b.known = true;
          return;
        }
      }
      var cov = coverage(st), si = chooseSector(st, b, cov), list = cov[si];
      var sector = STATIONS[si].label.toLowerCase();
      // Detection before the U-boat can fire.
      var miss = 1, best = null, bestP = 0;
      var viaRadar = {};
      list.forEach(function (x) {
        var e = x[0], p = RADAR[e.radar].night;
        // A snorkel boat attacks submerged: radar sees at most a snorkel head; Asdic does most of the work.
        if (P.snorkel) p = 0.28 + (e.radar === 3 ? 0.1 : e.radar === 2 ? 0.04 : 0);
        // Metox warns a U-boat of the metric Type 286, so she dives or keeps clear before she is found.
        if (P.metox && e.radar === 1) p *= 0.75;
        if (st.weather === "gale") p *= 0.7;
        if (st.weather === "fog" && e.radar === 0) p *= 0.4;
        if (st.weather === "fog" && e.radar >= 2) p += 0.12;
        if (P.snowflake && attacks > 0) p += 0.08;
        p *= x[1];
        if (st.foxer) p *= 0.92;
        if (p > bestP) { bestP = p; best = e; }
        miss *= 1 - p;
      });
      var carrierOut = activeEscorts(st).filter(function (e) { return (e.kind === "carrier") && e.station === "outside"; });
      if (carrierOut.length && chance(st, 0.25)) {
        var c = carrierOut[0];
        attacks++; b.attacks--;
        if (chance(st, 0.7)) {
          c.status = "sunk"; st.tally.escortsLost++; st.tally.escortsLostNames.push(c.name);
          log(st, "loss", "Disaster: sailing alone outside the screen, " + c.name + " is torpedoed by " + b.name + " and sinks. The convoy has lost its air cover.", { bad: true, big: true });
        } else log(st, "night", "A torpedo narrowly misses " + c.name + ", sailing alone outside the escort screen.", { bad: true });
        return;
      }
      if (best && !chance(st, miss)) {
        b.known = true;
        var radarTxt = P.snorkel ? best.name + "'s Asdic picks up a submerged U-boat creeping in on the " + sector
          : best.radar ? best.name + "'s radar picks up a surfaced U-boat off the " + sector : "A lookout on " + best.name + " spots a U-boat's wake off the " + sector;
        var gnatHit = P.gnat ? (st.foxer ? 0.03 : 0.13) : 0;
        if (chance(st, 0.035 + gnatHit)) {
          best.status = "sunk"; st.tally.escortsLost++; st.tally.escortsLostNames.push(best.name);
          log(st, "loss", radarTxt + ", but " + nameIfKnown(b) + " fires first" + (P.gnat ? " with a Gnat acoustic homing torpedo" : "") + ": " + best.name + " is torpedoed and sinks.", { bad: true, big: true });
          // With the escort gone, a Gnat-armed U-boat goes on to attack the convoy through the gap.
          if (!P.gnat) return;
        } else {
        if (st.interactiveSonar && best.radar > 0 && !P.snorkel) {
          queueRadar(st, b, best, si);
          log(st, "night", best.name + "'s radar picks up a small contact off the " + sector + ". She goes to investigate.", { good: true });
          return;
        }
        var res = counterAttack(st, b, best, 1);
        if (b.status === "sunk") return;
        log(st, "night", radarTxt + ". The U-boat (" + b.name + ") is " + (P.snorkel ? "found" : "forced to dive") + " before she can fire. " + best.name + " attacks " + res + ".", { good: true });
        return;
        }
      }
      // Undetected: the attack goes in.
      attacks++; b.attacks--;
      var r = st.rng(), hits = b.ace ? (r < 0.1 ? 0 : r < 0.45 ? 1 : r < 0.8 ? 2 : 3) : (r < 0.25 ? 0 : r < 0.75 ? 1 : r < 0.95 ? 2 : 3);
      if (st.formation === "broad" && hits > 0 && chance(st, 0.12)) hits--;
      if (st.formation === "narrow" && chance(st, 0.12)) hits++;
      var how = b.ace ? "slips inside the convoy columns on the surface" : "fires a spread of torpedoes from the " + sector;
      if (!hits) {
        log(st, "night", "Explosions in the dark: a U-boat " + how + " but every torpedo misses.");
      } else {
        var res2 = torpedo(st, b, hits);
        sunkTonight += res2.length;
        log(st, "loss", "A U-boat " + how + ". " + res2.join("; ") + ".", { bad: true, by: b.name });
      }
      // Escorts near the attack try to find the attacker afterwards.
      var near = list.map(function (x) { return x[0]; }).filter(function (e) { return e.status === "active"; });
      var pAfter = 0.12 + (P.raspberry ? 0.1 : 0) + (near.some(function (e) { return e.radar === 2; }) ? 0.1 : 0);
      if (near.length && chance(st, pAfter)) {
        var e = near[0];
        var r3 = counterAttack(st, b, e, 0.8);
        if (b.status !== "sunk") log(st, "night", e.name + (P.raspberry ? " carries out “Operation Raspberry”, fires starshell," : " fires starshell") + " and finds the attacker, " + b.name + ", " + r3 + ".", { good: true });
      }
      // A snorkel boat is slow underwater: after one attack she cannot keep up with the convoy.
      if (P.snorkel && b.status === "contact" && chance(st, 0.8)) { b.status = "gone"; log(st, "night", b.name + " is too slow submerged to follow the convoy.", { hidden: true }); }
      if (b.status === "contact" && b.attacks <= 0) {
        b.status = "gone";
        log(st, "night", "Out of torpedoes, " + b.name + " heads home to base.", { hidden: true });
      }
    });
    // Stragglers left behind are easy targets for any U-boat in the area.
    var stragglers = st.merchants.filter(function (m) { return m.status === "straggler"; });
    var guard = activeEscorts(st).filter(function (e) { return e.station === "straggler" && !e.away; }).length;
    var anyNear = st.boats.some(function (b) { return b.status === "contact" || b.status === "lost" || b.status === "approaching"; });
    stragglers.forEach(function (m) {
      var p = (anyNear ? 0.35 : 0.1) * (guard ? 0.3 : 1);
      if (chance(st, p)) {
        m.status = "sunk"; st.tally.sunk++; st.tally.grt += m.grt;
        var bb = st.boats.filter(function (b) { return !b.player && (b.status === "contact" || b.status === "lost" || b.status === "approaching"); });
        var killer = bb.length ? pick(st, bb) : null;
        if (killer) { killer.hits++; killer.grt += m.grt; m.by = killer.name; }
        var gunTxt = st.scn.year <= 1941 && chance(st, 0.4) ? " by torpedo and gunfire from the U-boat's deck gun" : "";
        log(st, "loss", "The straggler " + m.name + " (" + fmt(m.grt) + " tons), alone behind the convoy, is found and sunk" + (killer ? " by " + killer.name : "") + gunTxt + ".", { bad: true });
      } else if (chance(st, guard ? 0.75 : 0.45)) {
        m.status = "damaged";
        log(st, "night", "The damaged " + m.name + " makes it out of danger" + (guard ? " with an escort standing by" : "") + " and limps toward port.", { good: true });
      }
    });
    activeEscorts(st).forEach(function (e) { if (e.station === "hunt") e.fuel -= 3; });
    st.nightDone = true; st.phase = "report";
    return { attacks: attacks, sunk: sunkTonight };
  }
  function nameIfKnown(b) { return b.name; }

  function finished(st) { return st.leg >= st.scn.legs - 1 && st.nightDone; }

  function grade(st) {
    var h = st.scn.history, sunk = st.tally.sunk, k = st.tally.uboatsSunk;
    var ratio = h.sunk ? sunk / h.sunk : (sunk ? 2 : 0);
    var score = 0;
    if (ratio <= 0.35) score += 3; else if (ratio <= 0.7) score += 2; else if (ratio <= 1.05) score += 1;
    if (k > h.uboatsSunk) score += 2; else if (k === h.uboatsSunk && k > 0) score += 1;
    if (k >= 1 && h.uboatsSunk === 0) score += 1;
    var letters = ["Convoy shattered", "Heavy losses", "Holding on", "Well defended", "Outstanding defence", "Decisive victory"];
    return { score: score, label: letters[clamp(score, 0, 5)] };
  }

  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  var api = {
    STATIONS: STATIONS, JOBS: JOBS, RADAR: RADAR, WEATHER: WEATHER, FUEL_USE: FUEL_USE,
    create: create, startLeg: startLeg, decideRoute: decideRoute, daySearch: daySearch, dayResolve: dayResolve,
    runNight: runNight, finished: finished, canRefuel: canRefuel,
    DEPTHS: DEPTHS, sonarOptions: sonarOptions, sonarAction: sonarAction, sonarAuto: sonarAuto, huntParts: huntParts,
    engageOptions: engageOptions, engageAction: engageAction, engageAuto: engageAuto, radarMax: radarMax, gunOf: gunOf, grade: grade, coverage: coverage, covScore: covScore,
    isSector: isSector, stationIndex: stationIndex, distNm: distNm, along: along, legPos: legPos, routeLength: routeLength,
    activeEscorts: activeEscorts, afloat: afloat, fmt: fmt, flyable: flyable,
    autoStations: autoStations, log: log, sinkBoat: sinkBoat, chooseSector: chooseSector, upcoming: upcoming
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BOTA_ENGINE = api;
})(typeof window !== "undefined" ? window : this);
