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
    { name: "Type 271 (10 cm centimetric)", short: "271", night: 0.36, day: 0.22 }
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
          group: e.group || "", note: e.note || "", air: e.air || null, kills: 0
        };
      }),
      boats: scn.uboats.map(function (u, i) {
        return {
          id: "u" + i, name: u.n, cdr: u.cdr, type: u.type, ace: !!u.ace, hist: u.fate || "",
          status: "waiting", eta: 0, lostDays: 0, attacks: /IX/.test(u.type) ? 4 : 3, known: false, pack: "", hits: 0, grt: 0
        };
      }),
      contacts: scn.contacts.map(function (c) { return { leg: c.leg, kind: c.kind, pack: c.pack || "", boats: c.boats.slice(), text: c.text || "", done: false }; }),
      tally: { sunk: 0, grt: 0, damaged: 0, uboatsSunk: 0, uboatsDamaged: 0, escortsLost: 0, escortsLostNames: [], forcedDown: 0, airKills: 0 },
      log: [], legLog: [], bearings: [], dayDone: false, nightDone: false,
      intel: null, divertedThisLeg: false,
      interactiveSonar: !!opts.interactiveSonar, sonarQueue: [], sonarSeq: 0
    };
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
    var ok = up.length && chance(st, DIVERT_SUCCESS[st.scn.params.intel] || 0);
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
    var shadowers = st.boats.filter(function (b) { return b.status === "contact"; });
    var approaching = st.boats.filter(function (b) { return b.status === "approaching"; });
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
    st.boats.filter(function (b) { return b.status === "contact"; }).forEach(function (b) {
      var p = 0, how = "";
      if (df) { p = df > 1 ? 0.85 : 0.7; how = "hfdf"; }
      if (!chance(st, p)) {
        how = "visual";
        if (!chance(st, 0.12 + (r271 ? 0.1 : 0))) return;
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
      es.forEach(function (e) { pForce *= 1 - (e.fast ? 0.8 : 0.62); });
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
    st.boats.filter(function (b) { return b.status === "contact" && b.attacks > 0; }).forEach(function (b) {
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
    var shadow = st.boats.filter(function (b) { return b.status === "contact"; }).length;
    var homed = 0, lostTouch = 0;
    st.boats.forEach(function (b) {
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
    return { homed: homed };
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
    var asdic = (st.weather === "gale" ? 0.45 : 0.7) * firstContactChance;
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
    var k = P.dcKill * (e.hh ? 1.4 : 1);
    if (hunting) k = 1 - Math.pow(1 - k, 2.4);
    if (chance(st, k)) { sinkBoat(st, b, "escort", e.name + (e.hh ? " (depth charges and Hedgehog)" : " (depth charges)"), e); return null; }
    if (chance(st, hunting ? 0.3 : 0.18)) { b.status = "returning"; st.tally.uboatsDamaged++; return "and her depth charges damage the U-boat, which limps away for home"; }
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
    st.sonarQueue.push({
      id: "h" + (++st.sonarSeq), boat: b.id, escort: e.id, hunting: !!hunting, leg: st.leg,
      range: 1300 + Math.round(st.rng() * 900), bearing: Math.round(st.rng() * 80 - 40), depth: depth,
      contact: true, round: 0, maxRounds: hunting ? 8 : 3, deaf: 0, decoy: null, attacks: 0,
      lines: [], done: false, outcome: null
    });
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
      var real = h.decoy.real;
      if (arg === real) { line(h, "Correct: echo " + arg + " shows Doppler and a firm echo. Echo " + (real === "A" ? "B" : "A") + " was a cloud of bubbles from a Pillenwerfer decoy.", "good"); h.decoy = null; }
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
      if (chance(st, pLose)) { h.contact = false; line(h, "Ping… the echo fades. Contact lost" + (h.deaf ? " in the disturbed water." : wx !== "fair" ? " in the heavy sea." : " — she may have gone deeper or turned."), "bad"); }
      else if (st.scn.year >= 1942 && !h.decoyUsed && chance(st, 0.2)) {
        h.decoyUsed = true;
        var real2 = chance(st, 0.5) ? "A" : "B";
        h.decoy = { real: real2, bearings: { A: h.bearing - 8, B: h.bearing + 8 } };
        line(h, "Two echoes! Echo A bearing " + fmtBrg(h.bearing - 8) + ": " + (real2 === "A" ? "firm echo, Doppler slight high" : "woolly echo, no Doppler") + ". Echo B bearing " + fmtBrg(h.bearing + 8) + ": " + (real2 === "B" ? "firm echo, Doppler slight high" : "woolly echo, no Doppler") + ".", "warn");
      } else echoReport(st, h);
    } else if (act === "dc") {
      h.attacks++;
      var guess = arg == null ? 1 : arg, off = Math.abs(guess - h.depth);
      var depthF = off === 0 ? 1 : off === 1 ? 0.45 : 0.15;
      line(h, p.e.name + " runs in at speed. At about 250 yards the echo vanishes under the bow — Asdic cannot see straight down. For the last minute you are attacking blind.");
      var evade = chance(st, (st.scn.year <= 1941 ? 0.4 : 0.32) + (h.depth === 2 ? 0.08 : 0));
      var kill = evade ? 0 : clamp(P.dcKill * 3.2 * depthF, 0, 0.8);
      line(h, "A pattern of depth charges set " + DEPTHS[guess].label.toLowerCase() + " rolls off the stern and flies from the throwers.");
      if (chance(st, kill)) return endHunt(st, h, "kill", "The sea heaves. Oil, wreckage and debris come to the surface. The U-boat is destroyed!");
      if (!evade && chance(st, 0.35 * depthF)) return endHunt(st, h, "damaged", "Near miss! The U-boat is badly shaken, leaking oil, and later limps away for home.");
      line(h, evade ? "During the blind run-in the U-boat turned hard. The charges explode well clear." : "The charges explode " + (guess < h.depth ? "above" : guess > h.depth ? "below" : "around") + " the U-boat but not close enough.", "bad");
      h.deaf = 2; h.range = 900 + Math.round(st.rng() * 500);
      if (chance(st, 0.45)) { h.contact = false; line(h, "The explosions have churned the water. Asdic is deafened and contact is lost.", "bad"); }
      else line(h, "Asdic is deafened by the explosions, but the operator still holds a faint echo as you turn for another run.");
    } else if (act === "hh") {
      h.attacks++;
      line(h, p.e.name + " fires Hedgehog: 24 small bombs arc ahead of the ship while the Asdic still holds the U-boat.");
      if (chance(st, clamp(P.dcKill * 2.2, 0, 0.6))) return endHunt(st, h, "kill", "Two sharp explosions: Hedgehog bombs only explode when they hit. Then a deep rumble and wreckage. The U-boat is destroyed!");
      line(h, "Silence: all 24 bombs missed. But no explosions means the Asdic is not deafened and you still have contact.", "warn");
      h.range = 500 + Math.round(st.rng() * 300);
    }
    if (!h.done && h.round >= h.maxRounds) endHunt(st, h, "escaped", (h.hunting ? "After hours of hunting, " : "") + p.e.name + " must rejoin the convoy. The U-boat was held down and has lost touch, but she survives.");
    return h;
  }

  function endHunt(st, h, outcome, text) {
    var p = huntParts(st, h), b = p.b, e = p.e;
    h.done = true; h.outcome = outcome;
    line(h, text, outcome === "escaped" ? "warn" : "good");
    if (outcome === "kill") sinkBoat(st, b, "escort", e.name + " after an Asdic hunt", e);
    else if (outcome === "damaged") { b.status = "returning"; st.tally.uboatsDamaged++; log(st, "sonar", e.name + "'s Asdic hunt damages " + b.name + ", which heads home for repairs.", { good: true }); }
    else { b.status = "lost"; b.lostDays = 0; log(st, "sonar", e.name + " held " + b.name + " down with Asdic. The U-boat survived but lost touch with the convoy.", { good: true }); }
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
    var attackers = shuffle(st, st.boats.filter(function (b) { return b.status === "contact" && b.attacks > 0; }));
    if (!attackers.length) log(st, "night", "A quiet night. No U-boat attacks the convoy.");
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
      list.forEach(function (x) {
        var e = x[0], p = RADAR[e.radar].night;
        if (st.weather === "gale") p *= 0.7;
        if (st.weather === "fog" && e.radar === 0) p *= 0.4;
        if (st.weather === "fog" && e.radar === 2) p += 0.12;
        if (P.snowflake && attacks > 0) p += 0.08;
        p *= x[1];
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
        var radarTxt = best.radar ? best.name + "'s radar picks up a surfaced U-boat off the " + sector : "A lookout on " + best.name + " spots a U-boat's wake off the " + sector;
        if (chance(st, 0.035 + (P.gnat ? 0.08 : 0))) {
          best.status = "sunk"; st.tally.escortsLost++; st.tally.escortsLostNames.push(best.name);
          log(st, "loss", radarTxt + ", but " + nameIfKnown(b) + " fires first: " + best.name + " is torpedoed and sinks.", { bad: true, big: true });
          return;
        }
        var res = counterAttack(st, b, best, 1);
        if (b.status === "sunk") return;
        log(st, "night", radarTxt + ". The U-boat (" + b.name + ") is forced to dive before she can fire. " + best.name + " attacks " + res + ".", { good: true });
        return;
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
        var bb = st.boats.filter(function (b) { return b.status === "contact" || b.status === "lost" || b.status === "approaching"; });
        var killer = bb.length ? pick(st, bb) : null;
        if (killer) { killer.hits++; killer.grt += m.grt; m.by = killer.name; }
        log(st, "loss", "The straggler " + m.name + " (" + fmt(m.grt) + " tons), alone behind the convoy, is found and sunk" + (killer ? " by " + killer.name : "") + ".", { bad: true });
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
    DEPTHS: DEPTHS, sonarOptions: sonarOptions, sonarAction: sonarAction, sonarAuto: sonarAuto, huntParts: huntParts, grade: grade, coverage: coverage, covScore: covScore,
    isSector: isSector, stationIndex: stationIndex, distNm: distNm, along: along, legPos: legPos, routeLength: routeLength,
    activeEscorts: activeEscorts, afloat: afloat, fmt: fmt, flyable: flyable
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BOTA_ENGINE = api;
})(typeof window !== "undefined" ? window : this);
