/* Battle of Britain Simulation — random Raid Information Card generator.
   Builds a card in the same shape as the handout cards in data.js. */
(function () {
  "use strict";
  var D = window.BOB;

  function rnd(n) { var a = new Uint32Array(1); window.crypto.getRandomValues(a); return a[0] % n; }
  function pick(list) { return list[rnd(list.length)]; }
  function weighted(list) { // [[item, weight], ...]
    var total = list.reduce(function (t, x) { return t + x[1]; }, 0), r = rnd(total);
    for (var i = 0; i < list.length; i++) { r -= list[i][1]; if (r < 0) return list[i][0]; }
    return list[0][0];
  }
  function between(lo, hi, step) { return lo + rnd(Math.floor((hi - lo) / step) + 1) * step; }
  function ft(n) { return n.toLocaleString("en-US") + " ft"; }

  // Where raids cross the coast. sea → coast is the radar plot; reach = plausible targets.
  var ENTRIES = [
    { name: "Selsey Bill", sector: "A", sea: [195, 790], coast: [190, 704], radar: "over the Channel, approaching Selsey Bill",
      reach: ["Tangmere", "Westhampnett", "Kenley", "Croydon", "Northolt"] },
    { name: "Beachy Head", sector: "C", sea: [395, 785], coast: [390, 712], radar: "over the Channel, approaching Beachy Head",
      reach: ["Tangmere", "Kenley", "Croydon", "Biggin Hill", "London"] },
    { name: "Rye", sector: "C", sea: [540, 785], coast: [515, 640], radar: "over the Channel, approaching Rye",
      reach: ["Kenley", "Croydon", "Biggin Hill", "Gravesend", "London"] },
    { name: "Dover", sector: "C", sea: [660, 578], coast: [604, 562], radar: "over the Strait of Dover",
      reach: ["Biggin Hill", "Gravesend", "Hornchurch", "London"] },
    { name: "the Thames Estuary", sector: "D", sea: [690, 470], coast: [565, 468], radar: "approaching the Thames Estuary",
      reach: ["Hornchurch", "North Weald", "Gravesend", "London"] },
    { name: "Walton on Naze", sector: "E", sea: [690, 385], coast: [562, 378], radar: "over the North Sea, approaching Walton on Naze",
      reach: ["North Weald", "Debden", "Martlesham Heath", "Hornchurch"] },
    { name: "Bawdsey", sector: "F", sea: [690, 295], coast: [602, 292], radar: "over the North Sea, approaching Bawdsey",
      reach: ["Martlesham Heath", "Debden", "North Weald"] }
  ];

  var TARGETS = { London: { label: "London", at: [330, 476], sectors: ["Z", "D"] } };
  D.squadrons.forEach(function (q) {
    if (!TARGETS[q.airfield]) TARGETS[q.airfield] = { label: "RAF " + q.airfield, at: D.airfields[q.airfield], sectors: [q.sector] };
  });

  var TARGET_NOTES = {
    "Biggin Hill": "Biggin Hill was one of the most bombed airfields of the battle, hit again and again from 18 August to early September 1940.",
    "Kenley": "Kenley was badly damaged by a low-level raid on 18 August 1940, 'the Hardest Day'.",
    "Tangmere": "Ju 87 Stukas wrecked hangars and buildings at Tangmere on 16 August 1940.",
    "Hornchurch": "Hornchurch was bombed several times in late August 1940, but its squadrons kept flying.",
    "North Weald": "RAF North Weald was bombed on 24 August and again on 3 September 1940.",
    "Croydon": "Croydon was bombed on 15 August 1940, one of the first raids to hit the edge of London.",
    "London": "On 7 September 1940 the Luftwaffe switched to bombing London. It was terrible for Londoners, but it gave 11 Group's battered airfields time to recover."
  };
  var GENERIC_NOTE = "In late August and early September 1940 the Luftwaffe hammered 11 Group's airfields, stretching Fighter Command close to breaking point.";

  var SIZES = [
    [{ min: 20, max: 40, word: "Small" }, 20], [{ min: 50, max: 90, word: "Medium" }, 35],
    [{ min: 100, max: 140, word: "Large" }, 30], [{ min: 150, max: 200, word: "Very large" }, 15]
  ];

  function compass(from, to) {
    var dx = to[0] - from[0], dy = from[1] - to[1]; // map y grows downward
    var deg = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
    return ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"][Math.round(deg / 45) % 8];
  }

  function composition() {
    var kind = weighted([["escorted", 55], ["stuka", 12], ["fighters", 18], ["fb", 15]]);
    if (kind === "escorted") {
      var bomber = pick(["Do 17", "He 111", "Ju 88", "Do 17 and He 111"]);
      return { kind: kind, text: bomber + " bombers escorted by " + pick(["Bf 109", "Bf 109", "Bf 110"]) + " fighters", alt: between(8000, 20000, 1000) };
    }
    if (kind === "stuka") return { kind: kind, text: "Ju 87 Stuka dive bombers escorted by Bf 109 fighters", alt: between(10000, 15000, 1000) };
    if (kind === "fighters") return { kind: kind, text: "Bf 109 fighters (no bombers reported)", alt: between(18000, 26000, 1000) };
    return { kind: kind, text: "Bf 110 fighter-bombers escorted by Bf 109 fighters", alt: between(10000, 18000, 1000) };
  }


  D.generateCard = function () {

    var entry = pick(ENTRIES);
    var size = weighted(SIZES);
    var aircraft = between(size.min, size.max, 10);
    var comp = composition();
    var twist = weighted([["none", 55], ["split", aircraft >= 50 ? 20 : 0], ["conflict", 25]]);

    var targets = [pick(entry.reach)];
    if (twist === "split") {
      var others = entry.reach.filter(function (t) { return t !== targets[0]; });
      targets.push(pick(others));
    }
    var tg = targets.map(function (t) { return TARGETS[t]; });
    var heading = compass(entry.coast, tg[0].at);

    // Radar report (may get the size wrong when twist === "conflict")
    var radarSize = aircraft, radarWord = size.word;
    if (twist === "conflict") {
      var smaller = aircraft >= 60;
      radarSize = smaller ? Math.max(10, Math.round(aircraft / 30) * 10) : aircraft * 2 + 20;
      radarWord = smaller ? "Small" : "Large";
    }
    var radar = radarWord + " formation, " + radarSize + "+ aircraft, detected " + entry.radar + " at " + ft(comp.alt) + ", heading " + heading + ".";
    if (twist === "split") radar = size.word + " formation, " + aircraft + "+ aircraft, detected " + entry.radar + " at " + ft(comp.alt) + ". The plot is splitting into two groups.";

    var facts = [
      { id: "size", cat: "size", src: "radar", text: radarSize + "+ aircraft (" + radarWord.toLowerCase() + " formation)" },
      { id: "alt", cat: "alt", src: "radar", text: "Altitude " + ft(comp.alt) },
      { id: "loc", cat: "loc", src: "radar", text: "Approaching " + entry.name }
    ];
    if (twist === "split") facts.push({ id: "split", cat: "size", src: "radar", text: "Splitting into two groups" });
    else facts.push({ id: "hdg", cat: "target", src: "radar", text: "Heading " + heading });

    var observer;
    if (twist === "split") {
      var half = Math.round(aircraft / 20) * 10;
      observer = "Formation crossed the coast near " + entry.name + " and split into two groups of about " + half + " aircraft each. Identifies " + comp.text +
        ". One group heads " + compass(entry.coast, tg[0].at) + " towards " + tg[0].label + "; the other heads " + compass(entry.coast, tg[1].at) + " towards " + tg[1].label + ".";
      facts.push({ id: "type", cat: "type", src: "observer", text: comp.text });
      facts.push({ id: "t1", cat: "target", src: "observer", text: "Group 1 heading for " + tg[0].label });
      facts.push({ id: "t2", cat: "target", src: "observer", text: "Group 2 heading for " + tg[1].label });
    } else {
      observer = (twist === "conflict" ? "Counts " + aircraft + "+ aircraft crossing the coast near " : "Raid crossed the coast near ") + entry.name +
        ". Identifies " + comp.text + ", heading towards " + tg[0].label + ".";
      if (twist === "conflict") facts.push({ id: "size2", cat: "size", src: "observer", text: aircraft + "+ aircraft (Observer Corps count)" });
      facts.push({ id: "type", cat: "type", src: "observer", text: comp.text });
      facts.push({ id: "target", cat: "target", src: "observer", text: "Heading towards " + tg[0].label });
    }

    var best = [];
    tg.forEach(function (t) { t.sectors.forEach(function (k) { if (best.indexOf(k) < 0) best.push(k); }); });
    var ok = [entry.sector, "Z"];
    best.forEach(function (k) { ok = ok.concat(D.adjacent[k]); });
    ok = ok.filter(function (k, i) { return best.indexOf(k) < 0 && ok.indexOf(k) === i; });

    var notes = [];
    if (twist === "conflict") notes.push("Radar and the Observer Corps disagreed about the size of this raid. Radar could only estimate numbers, and once raiders crossed the coast the Observer Corps did the tracking. Sorting this out was the Filter Room's job.");
    if (twist === "split") notes.push("Splitting a raid to hit several targets at once made the controllers' job much harder.");
    if (comp.kind === "fighters") notes.push("Fighters on their own can't do much damage. Big fighter 'sweeps' were often bait to lure the RAF into the air, so Air Vice-Marshal Keith Park told his controllers to save their squadrons for the bombers.");
    if (comp.kind === "stuka") notes.push("Ju 87 Stukas were slow and easy to shoot down. After heavy losses they were withdrawn from the battle after 18 August 1940.");
    notes.push(TARGET_NOTES[targets[0]] || GENERIC_NOTE);

    var code = String(100 + rnd(900));
    return {
      label: "Random raid card R-" + code, random: true,
      aircraft: aircraft, enemyLabel: aircraft + "+ aircraft",
      radar: radar, observer: observer, facts: facts,
      radarPlots: [[entry.sea, entry.coast]],
      observerPlots: tg.map(function (t) { return [entry.coast, t.at]; }),
      best: best, ok: ok, conflict: twist === "conflict",
      debrief: notes.join(" ")
    };
  };

  // Handout cards get a label in the same style
  D.cards.forEach(function (c) { c.label = "Handout card #" + c.n; });
})();
