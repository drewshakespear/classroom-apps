/* Battle of the Atlantic — historical data for the simulation.
   Ship rosters, tonnages (gross register tons, GRT), escorts, U-boats and outcomes are taken from the
   published histories of each convoy (Wikipedia convoy articles and their sources: Rohwer & Hümmelchen,
   Blair, Roskill, Lund & Ludlam). Where sources disagree, the note says so. */
(function () {
  "use strict";

  // "Name|Flag|GRT|what really happened" -> object
  function ships(list) {
    return list.map(function (s) {
      var p = s.split("|");
      return { n: p[0], f: p[1], t: Number(p[2]), hist: p[3] || "Arrived safely" };
    });
  }

  var SCENARIOS = [];

  /* ======================================================================
     1. SC 7 — October 1940 — "The Happy Time"
     ====================================================================== */
  SCENARIOS.push({
    id: "sc7", code: "SC 7", year: 1940, era: "1940 · The first “Happy Time”",
    title: "Convoy SC 7: Sydney, Cape Breton to Liverpool",
    dates: "5 – 19 October 1940",
    from: "Sydney, Cape Breton Island (Nova Scotia)", to: "Liverpool",
    speed: "Slow convoy (about 7 knots)", fast: false, legs: 10, legDays: "about 1½ days",
    waypoints: [[-60.2, 46.15], [-58.5, 46.4], [-50, 47.6], [-40, 53], [-30, 56.2], [-21, 57.3], [-14, 57.4], [-9, 56.3], [-6.4, 55.4], [-3.4, 53.5]],
    summary: "A slow convoy of old, small merchant ships guarded for most of the way by a single sloop. U-boat aces attack on the surface at night, where Asdic cannot hear them.",
    briefing: [
      "It is October 1940. France has fallen, and the U-boats now sail from French ports such as Lorient, much closer to the Atlantic convoy routes. German submariners call this period “die glückliche Zeit” — the Happy Time.",
      "SC 7 is a slow convoy: 35 elderly freighters carrying timber, steel, grain and pit-props, many of them too slow or too small for the faster HX convoys. For most of the crossing your only escort is the sloop HMS Scarborough.",
      "Your escorts have Asdic (sonar), which can only hear a submerged U-boat at short range. They have no radar and no radio direction-finding. Admiral Dönitz's U-boats attack on the surface at night, where Asdic is useless and a low U-boat is almost invisible."
    ],
    escorts: [
      { n: "HMS Scarborough", c: "Hastings-class sloop", k: "sloop", radar: 0, range: "long", fast: false, note: "the only escort for most of the voyage" },
      { n: "HMS Fowey", c: "Shoreham-class sloop", k: "sloop", radar: 0, range: "long", join: 6 },
      { n: "HMS Bluebell", c: "Flower-class corvette", k: "corvette", radar: 0, range: "medium", join: 6 },
      { n: "HMS Leith", c: "Grimsby-class sloop", k: "sloop", radar: 0, range: "long", join: 7 },
      { n: "HMS Heartsease", c: "Flower-class corvette", k: "corvette", radar: 0, range: "medium", join: 7 }
    ],
    uboats: [
      { n: "U-124", cdr: "Georg-Wilhelm Schulz", type: "IXB", fate: "Sank the straggler Trevisa (16 Oct)." },
      { n: "U-48", cdr: "Heinrich Bleichrodt", type: "VIIB", ace: true, fate: "First to attack; sank Scoresby and hit the tanker Languedoc (17 Oct)." },
      { n: "U-38", cdr: "Heinrich Liebe", type: "IXA", ace: true, fate: "Sank Aenos and damaged Carsbreck." },
      { n: "U-46", cdr: "Engelbert Endrass", type: "VIIB", ace: true, fate: "Sank Beatus, Convallaria and Gunborg." },
      { n: "U-101", cdr: "Fritz Frauenheim", type: "VIIB", fate: "Sank Creekirk, Soesterberg and the commodore's ship Assyrian." },
      { n: "U-99", cdr: "Otto Kretschmer", type: "VIIB", ace: true, fate: "Sank seven ships in one night, moving between the columns on the surface." },
      { n: "U-100", cdr: "Joachim Schepke", type: "VIIB", ace: true, fate: "Damaged Blairspey, Boekelo and Shekatika." },
      { n: "U-123", cdr: "Karl-Heinz Moehle", type: "IXB", fate: "Sank Sedgepool and finished off several damaged ships." }
    ],
    contacts: [
      { leg: 5, kind: "lone", boats: ["U-124"], text: "A lone U-boat (U-124) finds the convoy and goes after slow ships at the rear." },
      { leg: 6, kind: "lone", boats: ["U-48"], text: "U-48, hunting alone, sights the convoy and attacks without waiting for others." },
      { leg: 6, kind: "lone", boats: ["U-38"], text: "U-38 has also found the convoy." },
      { leg: 7, kind: "pack", pack: "Dönitz's patrol line", boats: ["U-101", "U-46", "U-99", "U-100", "U-123"], text: "Dönitz has formed five boats, including the aces Kretschmer and Schepke, into a patrol line across your route." }
    ],
    air: { bases: [
      { name: "Northern Ireland and Scotland", lon: -6.2, lat: 54.65, nm: 330, aircraft: "Coastal Command Hudsons and Sunderland flying boats (no radar, weak anti-submarine bombs)" },
      { name: "Nova Scotia", lon: -63.5, lat: 44.7, nm: 250, aircraft: "RCAF Hudsons and Digbys" }
    ] },
    params: { intel: "limited", dcKill: 0.10, airSpot: 0.30, airKill: 0.02, snowflake: false, raspberry: false },
    merchants: ships([
      "Assyrian|British|2962|Commodore's ship (Vice-Admiral Lachlan Mackinnon). Sunk by U-101, 19 Oct",
      "Languedoc|British|9512|Tanker, largest ship in the convoy. Sunk by U-48, 17 Oct",
      "Scoresby|British|3843|Sunk by U-48, 17 Oct", "Aenos|Greek|3554|Sunk by U-38, 17 Oct",
      "Trevisa|Canadian|1813|Straggler, sunk by U-124, 16 Oct", "Beatus|British|4885|Sunk by U-46, 18 Oct",
      "Convallaria|Swedish|1996|Sunk by U-46, 18 Oct", "Gunborg|Swedish|1572|Sunk by U-46, 18 Oct",
      "Creekirk|British|3917|Sunk by U-101, 18 Oct; all 36 crew lost", "Fiscus|British|4815|Sunk by U-99, 18 Oct",
      "Niritos|Greek|3854|Sunk by U-99, 18 Oct", "Empire Brigade|British|5154|Sunk by U-99, 19 Oct",
      "Empire Miniver|British|6055|Sunk by U-99, 19 Oct", "Thalia|Greek|5875|Sunk by U-99, 19 Oct",
      "Snefjeld|Norwegian|1644|Sunk by U-99, 19 Oct", "Clintonia|British|3106|Damaged by U-99, sunk by U-123, 19 Oct",
      "Soesterberg|Dutch|1904|Sunk by U-101, 19 Oct", "Sedgepool|British|5556|Sunk by U-123, 19 Oct",
      "Shekatika|British|5458|Damaged by U-100, sunk by U-123, 19 Oct", "Boekelo|Dutch|2118|Damaged by U-100, sunk by U-123, 19 Oct",
      "Blairspey|British|4155|Damaged, towed to the Clyde", "Carsbreck|British|3670|Damaged by U-38, reached port",
      "Eaglescliffe Hall|British|1900|Arrived; rescued survivors of Aenos", "Flynderborg|British|1999",
      "Havørn|Norwegian|1527", "Inger Elisabeth|Norwegian|2166", "Karlander|Norwegian|1843", "Sneland I|Norwegian|1791",
      "Somersby|British|5170", "Thorøy|Norwegian|2671", "Trident|British|4317", "Valparaiso|Swedish|3759",
      "Botusk|British|3091", "Corinthic|British|4823"
    ]),
    history: { sunk: 20, grt: 79592, damaged: 2, uboatsSunk: 0,
      text: "20 of SC 7's ships were sunk (79,592 tons) and 2 more damaged. No U-boat was lost. The escorts never worked out that the U-boats were attacking on the surface from inside the convoy, and they kept leaving the convoy to rescue survivors or chase contacts. That same night the U-boats went on to sink 12 ships of convoy HX 79. 18–19 October 1940 were the worst two days of the whole campaign." },
    lessons: [
      "One sloop cannot protect 35 ships. Escorts must be numerous and must work as a trained team.",
      "Asdic (sonar) cannot detect a U-boat on the surface. Escorts need radar to see U-boats at night.",
      "Every time an escort leaves the screen to hunt or rescue, it opens a gap that a U-boat can use.",
      "Without long-range aircraft, U-boats can shadow a convoy on the surface all day and gather a pack."
    ]
  });

  /* ======================================================================
     2. HX 112 — March 1941 — trained escort groups and the first radar
     ====================================================================== */
  SCENARIOS.push({
    id: "hx112", code: "HX 112", year: 1941, era: "1941 · Escort groups and the first radar",
    title: "Convoy HX 112: Halifax to Liverpool",
    dates: "1 – 20 March 1941",
    from: "Halifax, Nova Scotia", to: "Liverpool",
    speed: "Fast convoy (about 9 knots)", fast: true, legs: 10, legDays: "about 2 days",
    waypoints: [[-63.6, 44.6], [-55, 45.4], [-42, 51], [-30, 57], [-20, 60.4], [-13, 61], [-9, 59.4], [-7, 56.4], [-5.3, 54.6], [-3.4, 53.5]],
    summary: "A fast convoy of tankers carrying fuel oil for Britain. Commander Donald Macintyre's 5th Escort Group trains together, and HMS Vanoc carries an early Type 286 radar.",
    briefing: [
      "March 1941. Britain has begun forming permanent escort groups — ships that train and sail together and know their leader's methods. The 5th Escort Group is led by Commander Donald Macintyre in the old destroyer HMS Walker.",
      "HX 112 is carrying tankers full of fuel oil. A heavy cruiser, HMS Norfolk, and the armed merchant cruiser Ranpura guard against German surface raiders for the first part of the crossing, but they cannot fight submarines. The 5th Escort Group meets you south of Iceland.",
      "HMS Vanoc has been fitted with a Type 286 radar. It is crude, but on a calm night it can see a surfaced U-boat that no lookout would ever spot. The aces Kretschmer (U-99) and Schepke (U-100) are at sea."
    ],
    escorts: [
      { n: "HMS Walker", c: "W-class destroyer", k: "destroyer", radar: 0, range: "short", fast: true, join: 6, group: "5th Escort Group", note: "Cdr Donald Macintyre, group leader" },
      { n: "HMS Vanoc", c: "V-class destroyer", k: "destroyer", radar: 1, range: "short", fast: true, join: 6, group: "5th Escort Group" },
      { n: "HMS Sardonyx", c: "S-class destroyer", k: "destroyer", radar: 0, range: "short", fast: true, join: 6, group: "5th Escort Group" },
      { n: "HMS Scimitar", c: "S-class destroyer", k: "destroyer", radar: 0, range: "short", fast: true, join: 6, group: "5th Escort Group" },
      { n: "HMS Bluebell", c: "Flower-class corvette", k: "corvette", radar: 0, range: "medium", join: 6, group: "5th Escort Group" },
      { n: "HMS Volunteer", c: "W-class destroyer", k: "destroyer", radar: 0, range: "short", fast: true, join: 7 }
    ],
    uboats: [
      { n: "U-110", cdr: "Fritz-Julius Lemp", type: "IXB", ace: true, fate: "First to find the convoy (15 Mar). Torpedoed the tanker Erodona, which burned but reached port." },
      { n: "U-37", cdr: "Nicolai Clausen", type: "IXA", fate: "Shadowed the convoy." },
      { n: "U-74", cdr: "Eitel-Friedrich Kentrat", type: "VIIB", fate: "Shadowed the convoy." },
      { n: "U-99", cdr: "Otto Kretschmer", type: "VIIB", ace: true, fate: "Got inside the convoy and sank or wrecked six ships in about an hour. Then depth-charged by HMS Walker and sunk; Kretschmer was captured (17 Mar)." },
      { n: "U-100", cdr: "Joachim Schepke", type: "VIIB", ace: true, fate: "Detected on the surface by HMS Vanoc and rammed (17 Mar). Schepke was killed." }
    ],
    contacts: [
      { leg: 6, kind: "pack", pack: "", boats: ["U-110", "U-37", "U-74", "U-99", "U-100"], text: "U-110 has sighted the convoy and is calling in every U-boat within reach, including Kretschmer and Schepke." }
    ],
    air: { bases: [
      { name: "Northern Ireland and Scotland", lon: -6.2, lat: 54.65, nm: 400, aircraft: "Coastal Command Hudsons, Whitleys and Sunderlands (a few with early ASV radar)" },
      { name: "Iceland", lon: -21.9, lat: 64.1, nm: 300, aircraft: "Hudsons and Sunderlands based in Iceland" },
      { name: "Nova Scotia", lon: -63.5, lat: 44.7, nm: 260, aircraft: "RCAF Hudsons and Digbys" }
    ] },
    params: { intel: "limited", dcKill: 0.21, airSpot: 0.35, airKill: 0.04, snowflake: true, raspberry: false },
    merchants: ships([
      "Erodona|British|6207|Tanker; torpedoed by U-110, burned but reached port",
      "Venetia|British|5728|Sunk by U-99, 16 Mar", "Ferm|Norwegian|6593|Torpedoed by U-99, 16 Mar; wreck sank 21 Mar",
      "Beduin|Norwegian|8136|Torpedoed by U-99; wreck sunk by an escort", "Korshamn|Swedish|6673|Sunk by U-99, 16 Mar",
      "J. B. White|Canadian|7375|Sunk by U-99", "Franche-Comté|British|9314|Damaged by U-99; reached port",
      "Ahamo|British|8621", "Auris|British|8030", "Bic Island|British|4000", "Black Condor|British|5358",
      "British Commodore|British|6865", "British Sincerity|British|8538", "Chaucer|British|5792", "City of Oxford|British|2759",
      "Dalcross|British|4557", "Diloma|British|8146", "Elona|British|6192", "Everleigh|British|5222", "Katendrecht|Dutch|5099",
      "Lancaster Castle|British|5172", "Lima|Swedish|3762", "Mosli|Norwegian|8291", "Mount Kassion|Greek|7914",
      "Norefjord|Norwegian|3082", "Ocana|Dutch|6256", "Oilreliance|British|5666", "Reynolds|British|5113",
      "San Cipriano|British|7966", "Silvercedar|British|4354", "Stad Haarlem|Dutch|4518", "Tortuguero|British|5285", "Trekieve|British|5244"
    ]),
    history: { sunk: 5, grt: 34505, damaged: 2, uboatsSunk: 2,
      text: "U-99 sank or wrecked five ships and damaged a sixth before HMS Walker's depth charges forced her to the surface; Kretschmer, the most successful ace of the war, was captured. HMS Vanoc's radar found U-100 on the surface and Vanoc rammed her; Schepke was killed. (Some histories count six ships lost.) With Prien's U-47 lost the week before, Germany had lost its three most famous aces in March 1941 — a small turning point." },
    lessons: [
      "A trained escort group that works as a team is far more dangerous than a scratch collection of ships.",
      "Radar lets an escort see a surfaced U-boat at night. Vanoc's kill of U-100 was one of the first by a radar-equipped escort.",
      "Holding a U-boat down for hours (instead of one quick attack) gives escorts time to kill it."
    ]
  });

  /* ======================================================================
     3. HG 76 — December 1941 — Walker and the first escort carrier
     ====================================================================== */
  SCENARIOS.push({
    id: "hg76", code: "HG 76", year: 1941, era: "Late 1941 · Air cover goes to sea",
    title: "Convoy HG 76: Gibraltar to Britain",
    dates: "14 – 23 December 1941",
    from: "Gibraltar", to: "Liverpool",
    speed: "Slow convoy (about 7 knots)", fast: false, legs: 10, legDays: "about 1 day",
    waypoints: [[-5.35, 36.1], [-9.5, 36.2], [-15, 38.5], [-19.5, 42.5], [-20.5, 46.5], [-18, 49.5], [-12, 51], [-7, 51.6], [-5.5, 52.6], [-3.4, 53.5]],
    summary: "Commander F. J. “Johnnie” Walker's 36th Escort Group, with the first escort carrier HMS Audacity, fights the wolf pack “Seeräuber” off Portugal.",
    briefing: [
      "December 1941. The convoys between Britain and Gibraltar pass close to the French U-boat bases and within range of German Focke-Wulf Condor aircraft, which find convoys and report them to the U-boats.",
      "Your close escort is the 36th Escort Group under Commander Frederic John “Johnnie” Walker in the sloop HMS Stork — an aggressive hunter who wants to sink U-boats, not just chase them away. With you sails HMS Audacity, a captured German merchant ship converted into the first escort carrier. Her Martlet fighters of 802 Naval Air Squadron can keep U-boats submerged all day.",
      "Bletchley Park is now reading the U-boats' Enigma signals, so the Admiralty knows that the pack “Seeräuber” (Pirate) is waiting. Many corvettes now carry the new Type 271 centimetric radar. HMS Audacity's captain likes to sail outside the escort screen at night to keep out of the way. Where will you put her?"
    ],
    escorts: [
      { n: "HMS Stork", c: "Bittern-class sloop", k: "sloop", radar: 1, range: "long", fast: false, group: "36th Escort Group", note: "Cdr F. J. Walker" },
      { n: "HMS Deptford", c: "Grimsby-class sloop", k: "sloop", radar: 1, range: "long", group: "36th Escort Group" },
      { n: "HMS Convolvulus", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "36th Escort Group" },
      { n: "HMS Gardenia", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "36th Escort Group" },
      { n: "HMS Marigold", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "36th Escort Group" },
      { n: "HMS Pentstemon", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "36th Escort Group" },
      { n: "HMS Rhododendron", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "36th Escort Group" },
      { n: "HMS Samphire", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "36th Escort Group" },
      { n: "HMS Vetch", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "36th Escort Group" },
      { n: "HMS Audacity", c: "Escort carrier", k: "carrier", radar: 1, range: "long", air: "Martlet fighters of 802 Naval Air Squadron (HMS Audacity)" },
      { n: "HMS Blankney", c: "Hunt-class destroyer", k: "destroyer", radar: 1, range: "short", fast: true, group: "Support group" },
      { n: "HMS Exmoor", c: "Hunt-class destroyer", k: "destroyer", radar: 1, range: "short", fast: true, group: "Support group", leave: 5, note: "returning to Gibraltar" },
      { n: "HMS Stanley", c: "Town-class destroyer", k: "destroyer", radar: 1, range: "medium", fast: true, group: "Support group" }
    ],
    uboats: [
      { n: "U-127", cdr: "Bruno Hansmann", type: "IXC", fate: "Sunk west of Gibraltar by HMAS Nestor of Force H before she reached the convoy (15 Dec)." },
      { n: "U-131", cdr: "Arend Baumann", type: "IXC", fate: "Hunted by Stork, Pentstemon and others and a Martlet from Audacity; scuttled (17 Dec)." },
      { n: "U-434", cdr: "Wolfgang Heyda", type: "VIIC", fate: "Sunk by HMS Stanley and HMS Blankney (18 Dec); 42 crew captured." },
      { n: "U-574", cdr: "Dietrich Gengelbach", type: "VIIC", fate: "Torpedoed HMS Stanley, then rammed and sunk by Walker's Stork (19 Dec)." },
      { n: "U-108", cdr: "Klaus Scholtz", type: "IXB", fate: "Torpedoed Ruckinge (19 Dec). Survived." },
      { n: "U-107", cdr: "Günter Hessler", type: "IXB", fate: "Survived." },
      { n: "U-67", cdr: "Günther Müller-Stöckheim", type: "IXC", fate: "Survived." },
      { n: "U-567", cdr: "Engelbert Endrass", type: "VIIC", ace: true, fate: "Sank Annavore (21 Dec), then sunk by HMS Deptford's depth charges. Endrass, a famous ace, was killed." },
      { n: "U-751", cdr: "Gerhard Bigalk", type: "VIIC", fate: "Torpedoed and sank HMS Audacity, sailing outside the screen (21 Dec)." },
      { n: "U-71", cdr: "Walter Flachsenberg", type: "VIIC", fate: "Survived." }
    ],
    contacts: [
      { leg: 1, kind: "lone", boats: ["U-127"], text: "U-127 is closing on the convoy as it leaves the Strait of Gibraltar." },
      { leg: 3, kind: "pack", pack: "Seeräuber", boats: ["U-131", "U-434", "U-574", "U-108", "U-107", "U-67"], text: "A Focke-Wulf Condor has reported the convoy. Group “Seeräuber” is closing in." },
      { leg: 7, kind: "pack", pack: "Seeräuber (reinforced)", boats: ["U-751", "U-567", "U-71"], text: "Dönitz reinforces the pack with three more boats, including the ace Endrass in U-567." }
    ],
    air: { bases: [
      { name: "Gibraltar", lon: -5.35, lat: 36.15, nm: 380, aircraft: "Swordfish, Hudsons, Catalinas and Sunderlands from Gibraltar" },
      { name: "Northern Ireland", lon: -6.2, lat: 54.65, nm: 650, aircraft: "a very-long-range Liberator of 120 Squadron RAF (only a handful exist)" },
      { name: "South-west England", lon: -5.0, lat: 50.2, nm: 380, aircraft: "Coastal Command Whitleys and Sunderlands" }
    ] },
    params: { intel: "good", dcKill: 0.17, airSpot: 0.45, airKill: 0.06, snowflake: true, raspberry: false },
    merchants: ships([
      "Annavore|Norwegian|3324|Sunk by U-567, 21 Dec", "Ruckinge|British|2869|Torpedoed by U-108, 19 Dec; abandoned and sunk by HMS Samphire",
      "Spero|British|1589|Commodore's ship", "Adjutant|British|1931", "Algerian|British|2315", "Alresford|British|2472", "Baron Newlands|British|3386",
      "Benwood|Norwegian|3931", "Blairatholl|British|3319", "Cisneros|British|1886", "Clan Macinnes|British|4672", "Cressado|British|1228",
      "Disa|Swedish|2002", "Empire Darwin|British|6765|CAM ship (catapult fighter)", "Fagersten|Norwegian|2342", "Finland|British|1375",
      "Fylingdale|British|3918", "Lago|Norwegian|2552", "Lisbeth|Norwegian|2732", "Meta|British|1575", "Ocean Coast|British|1173",
      "Ogmore Castle|British|2481", "Ottinge|British|2870", "Ousel|British|1533", "Portsea|British|1583", "San Gorg|British|615",
      "Sheaf Crown|British|4868", "Shuna|British|1575", "Switzerland|British|1291", "Thyra|Swedish|1796", "Tintern Abbey|British|2471", "Vanellus|British|1886"
    ]),
    history: { sunk: 2, grt: 6193, damaged: 0, uboatsSunk: 5, escortsLost: 2,
      text: "Only 2 merchant ships were lost, but so were HMS Audacity (torpedoed by U-751 while sailing alone outside the screen) and the destroyer HMS Stanley. In return, five U-boats were destroyed: U-127 (by Force H), U-131, U-434, U-574 and U-567, with the ace Endrass. The Admiralty called it an outstanding victory; Dönitz called off the attack on 23 December." },
    lessons: [
      "Aircraft at sea (an escort carrier) can keep U-boats submerged all day so they cannot shadow or gather.",
      "An aggressive, well-led group that hunts U-boats to the death can make the U-boats pay a heavy price.",
      "Valuable ships such as a carrier must stay inside the screen. Audacity was lost sailing alone.",
      "Reading Enigma (ULTRA) let the Admiralty warn convoys about waiting U-boats."
    ]
  });

  /* ======================================================================
     4. SC 107 — November 1942 — the Air Gap and the Enigma blackout
     ====================================================================== */
  SCENARIOS.push({
    id: "sc107", code: "SC 107", year: 1942, era: "1942 · The Air Gap and the Enigma blackout",
    title: "Convoy SC 107: New York to Liverpool",
    dates: "24 October – 10 November 1942",
    from: "New York", to: "Liverpool",
    speed: "Slow convoy (about 7 knots)", fast: false, legs: 11, legDays: "about 1½ days",
    waypoints: [[-74, 40.5], [-66, 42.6], [-58.5, 45.2], [-52, 46.3], [-47, 50], [-39, 53.7], [-30, 56], [-21, 57.3], [-13, 57.4], [-7.5, 56], [-5, 54.3], [-3.4, 53.5]],
    summary: "The Canadian escort group C4 has one HF/DF set and old radar. German code-breakers know your route, and the pack “Veilchen” waits just beyond the reach of aircraft from Newfoundland.",
    briefing: [
      "November 1942 — the worst year of the battle. Since February the U-boats have used a new four-rotor Enigma (“Shark”) that Bletchley Park cannot read. Meanwhile, the German B-Dienst code-breakers are reading Allied Naval Cypher No. 3 and know the routes of the convoys.",
      "SC 107's escort is Canadian group C4, led by HMCS Restigouche. Restigouche carries HF/DF (“Huff-Duff”): when a U-boat radios a sighting report, she can take a bearing on it and send an escort to force it under. Most of the corvettes have only early Canadian SW1C/SW2C radar, which is not much better than nothing. The rescue ship Stockport sails with the convoy.",
      "Aircraft from Newfoundland can cover you for the first days. Then you enter the Air Gap — the “Black Pit” south of Greenland — where no aircraft can reach until the Liberators of 120 Squadron arrive from Iceland."
    ],
    escorts: [
      { n: "HMCS Restigouche", c: "River-class destroyer", k: "destroyer", radar: 1, hfdf: true, range: "short", fast: true, group: "Escort Group C4", note: "group leader, carries HF/DF" },
      { n: "HMS Celandine", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group C4" },
      { n: "HMCS Arvida", c: "Flower-class corvette", k: "corvette", radar: 1, range: "medium", group: "Escort Group C4" },
      { n: "HMCS Amherst", c: "Flower-class corvette", k: "corvette", radar: 1, range: "medium", group: "Escort Group C4" },
      { n: "HMCS Algoma", c: "Flower-class corvette", k: "corvette", radar: 1, range: "medium", group: "Escort Group C4" },
      { n: "HMCS Moose Jaw", c: "Flower-class corvette", k: "corvette", radar: 1, range: "medium", group: "Escort Group C4" },
      { n: "HMS Vanessa", c: "V-class destroyer", k: "destroyer", radar: 2, range: "short", fast: true, join: 6, note: "detached from HX 213" },
      { n: "USCGC Ingham", c: "Treasury-class cutter", k: "cutter", radar: 2, range: "long", fast: true, join: 8, group: "Reinforcement from Iceland" },
      { n: "USS Leary", c: "Wickes-class destroyer", k: "destroyer", radar: 1, range: "short", fast: true, join: 8, group: "Reinforcement from Iceland" },
      { n: "USS Schenck", c: "Wickes-class destroyer", k: "destroyer", radar: 1, range: "short", fast: true, join: 8, group: "Reinforcement from Iceland" }
    ],
    uboats: [
      { n: "U-520", cdr: "Volkmar Schwartzkopff", type: "IXC", fate: "Sunk off Newfoundland by a Digby of No. 10 Squadron RCAF (30 Oct)." },
      { n: "U-658", cdr: "Hans Senkel", type: "VIIC", fate: "Sunk off Newfoundland by an RCAF Hudson (30 Oct)." },
      { n: "U-522", cdr: "Herbert Schneider", type: "IXC", fate: "Sent the first sighting report; sank Hartington, Maratima, Mount Pelion and Parthenon." },
      { n: "U-402", cdr: "Siegfried von Forstner", type: "VIIC", ace: true, fate: "Sank Empire Sunrise, Rinos, Dalcroy, Empire Antelope and Empire Leopard." },
      { n: "U-438", cdr: "Rudolf Franzius", type: "VIIC", fate: "Helped finish off Hartington." },
      { n: "U-521", cdr: "Klaus Bargsten", type: "IXC", fate: "Sank the tanker Hahira." },
      { n: "U-84", cdr: "Horst Uphoff", type: "VIIB", fate: "Attacked Empire Sunrise." },
      { n: "U-89", cdr: "Dietrich Lohmann", type: "VIIC", fate: "Sank Jeypore (the commodore's ship) and Daleby." },
      { n: "U-132", cdr: "Ernst Vogelsang", type: "VIIC", fate: "Sank Hobbema, Empire Lynx and Hatimura. Destroyed when the ammunition ship Hatimura blew up nearby." },
      { n: "U-442", cdr: "Hans-Joachim Hesse", type: "VIIC", fate: "Survived." },
      { n: "U-381", cdr: "Wilhelm-Heinrich Graf von Pückler und Limpurg", type: "VIIC", fate: "Survived." }
    ],
    contacts: [
      { leg: 3, kind: "lone", boats: ["U-520"], text: "U-520 is patrolling off Newfoundland, right on your route." },
      { leg: 3, kind: "lone", boats: ["U-658"], text: "U-658 of group Veilchen is closing from the north-east." },
      { leg: 4, kind: "pack", pack: "Veilchen", boats: ["U-522", "U-402", "U-438", "U-521", "U-84", "U-89", "U-132", "U-442", "U-381"], text: "B-Dienst has given Dönitz your route. Group “Veilchen” (Violet) is spread across it just outside air cover." }
    ],
    weather: { 6: "fog" },
    air: { bases: [
      { name: "Newfoundland", lon: -54.6, lat: 48.95, nm: 420, aircraft: "RCAF Digbys (No. 10 Sqn) and Hudsons (No. 145 Sqn)" },
      { name: "Nova Scotia", lon: -63.5, lat: 44.7, nm: 330, aircraft: "RCAF Hudsons" },
      { name: "Iceland", lon: -21.9, lat: 64.1, nm: 820, aircraft: "very-long-range Liberators of No. 120 Squadron RAF" },
      { name: "Northern Ireland and Scotland", lon: -6.2, lat: 54.65, nm: 520, aircraft: "Coastal Command Catalinas, Fortresses and Wellingtons with ASV radar" }
    ] },
    params: { intel: "blackout", dcKill: 0.15, airSpot: 0.55, airKill: 0.13, snowflake: true, raspberry: true, metox: true },
    merchants: ships([
      "Jeypore|British|5318|Commodore's ship; sunk by U-89", "Empire Sunrise|British|7459|Sunk by U-402 (and U-84)",
      "Rinos|Greek|4649|Sunk by U-402", "Dalcroy|British|4558|Sunk by U-402", "Empire Antelope|British|4945|Sunk by U-402",
      "Empire Leopard|British|5676|Sunk by U-402", "Hartington|British|5496|Sunk by U-522, U-438 and U-521",
      "Maratima|British|5804|Sunk by U-522", "Mount Pelion|Greek|6625|Sunk by U-522", "Parthenon|Greek|3189|Sunk by U-522",
      "Hahira|American|6855|Tanker; sunk by U-521", "Hobbema|Dutch|5507|Sunk by U-132", "Empire Lynx|British|6379|Sunk by U-132",
      "Hatimura|British|6690|Ammunition cargo; sunk by U-132 and blew up", "Daleby|British|4640|Sunk by U-89",
      "PLM 17|British|4008|Damaged by depth-charge explosions; reached port",
      "Agios Georgios|Greek|4248", "Ann Skakel|American|4949", "Benedick|British|6978", "Berkel|Dutch|2130", "Bruarfoss|Icelandic|1580",
      "Carrier|Norwegian|3036", "Empire Shackleton|British|7068|CAM ship", "Empire Union|British|5952", "Fairwater|British|4108",
      "Geisha|Norwegian|5113|Vice-commodore's ship", "Granfoss|Norwegian|1461", "Janeta|British|4312", "L. V. Stanford|American|7138",
      "Marsa|British|4405", "New York City|British|2710", "Olney|American|7294", "Oropos|Greek|4474", "Pacific|Swedish|4978",
      "Tidewater|American|8886", "Titus|Dutch|1712", "Vest|Norwegian|5074", "Stockport|British|1583|Convoy rescue ship"
    ]),
    history: { sunk: 15, grt: 83790, damaged: 1, uboatsSunk: 3,
      text: "15 ships (83,790 tons) were sunk, most of them in the Air Gap. U-520 and U-658 were sunk by RCAF aircraft off Newfoundland before the battle, and U-132 was destroyed when the ammunition ship Hatimura exploded. Restigouche's HF/DF picked up 25 radio transmissions from 8 U-boats in a single afternoon, but there were too few escorts to run them all down. The attacks ended when Liberators from Iceland and reinforcements arrived." },
    lessons: [
      "HF/DF (“Huff-Duff”) tells escorts where shadowing U-boats are, but you need enough escorts to chase them.",
      "The Air Gap was where U-boats could gather and attack in safety. Closing it needed very-long-range aircraft.",
      "Code-breaking cut both ways: Germany read Allied convoy codes while the Allies were blind to “Shark”."
    ]
  });

  // Scenarios 5 and 6 (HX 229, ONS 5) are added in data-1943.js.

  /* ======================================================================
     Technology and tactics timeline
     ====================================================================== */
  var TECH = [
    { year: "1939", side: "Allied", name: "The convoy system", text: "Merchant ships sail in groups of 30–60 in broad columns, guarded by escorts. A convoy is hard to find in a huge ocean, and when U-boats do find it, the escorts are there.", sim: "Every scenario is a historical convoy. Choose a broad or narrow formation at the start." },
    { year: "1939", side: "Allied", name: "Asdic (sonar)", text: "Sends out a “ping” and listens for the echo off a submerged U-boat, out to about 2,500 yards in good conditions. It gives range and bearing but not depth, loses contact in the last few hundred yards of an attack run, and cannot detect a U-boat on the surface.", sim: "When an escort gains sonar contact, you run the hunt yourself on the Asdic plot: ping, close the range, guess the depth and attack." },
    { year: "1940", side: "German", name: "Night surface attacks and wolf packs", text: "Dönitz's tactic: a line of U-boats waits across the convoy route. The first to sight it shadows and radios headquarters, which sends the others. They attack together at night, on the surface, where Asdic is useless.", sim: "Shadowers home in the pack. Aces slip into gaps in your screen." },
    { year: "1940", side: "German", name: "French bases", text: "After the fall of France (June 1940), U-boats sail from Lorient, Brest, St Nazaire and La Rochelle, hundreds of miles closer to the convoy routes.", sim: "Early scenarios have more U-boats than escorts." },
    { year: "1941", side: "Allied", name: "Escort groups", text: "Ships that train and fight together under one leader — Macintyre, Walker, Gretton — and use rehearsed tactics developed at the Western Approaches Tactical Unit in Liverpool.", sim: "Later scenarios have better kill chances for escorts." },
    { year: "1941", side: "Allied", name: "Radar: Type 286, then Type 271", text: "Radar finally lets escorts “see” a surfaced U-boat at night. The 10 cm Type 271 (from 1941–42) is much better than the early 1.5 m sets.", sim: "Radar sets an escort's chance of spotting an attacker before it fires." },
    { year: "1941", side: "Allied", name: "ULTRA: reading Enigma", text: "After Enigma material was captured (including from U-110 in May 1941), Bletchley Park reads U-boat signals and the Submarine Tracking Room diverts convoys around patrol lines.", sim: "With “good” intelligence, an evasive diversion often avoids most of a pack." },
    { year: "1941", side: "Allied", name: "Escort carriers and CAM ships", text: "HMS Audacity (1941) proves that aircraft at sea can keep U-boats down. Large numbers of escort carriers follow in 1943.", sim: "A carrier gives air cover every day it can fly — if you keep it safe inside the screen." },
    { year: "1941", side: "Allied", name: "Snowflake illumination", text: "Rockets that light up the sea around the convoy after an attack, so lookouts can see a U-boat on the surface.", sim: "After the first attack of a night, escorts get a small detection bonus." },
    { year: "1942", side: "German", name: "“Shark” Enigma and B-Dienst", text: "In February 1942 the U-boats switch to a four-rotor Enigma. Bletchley Park is blind until December 1942. German code-breakers read Allied convoy signals.", sim: "Intelligence is a “blackout” in 1942 and early 1943: diversions rarely work." },
    { year: "1942", side: "German", name: "Operation Drumbeat", text: "U-boats strike the U.S. east coast, where ships still sail alone with city lights behind them. Hundreds of ships are lost before the U.S. adopts convoys.", sim: "Shows why the convoy system matters — see the Big Picture." },
    { year: "1942", side: "Allied", name: "HF/DF (“Huff-Duff”)", text: "Shipborne high-frequency direction-finding takes a bearing on a U-boat's radio signal. Escorts run down the bearing and force the shadower to dive, so the pack loses the convoy.", sim: "Escorts with HF/DF reveal shadowers in the day phase; send escorts to run them down." },
    { year: "1942", side: "German", name: "Pillenwerfer (sonar decoy)", text: "A canister released by a diving U-boat that fizzes out a cloud of hydrogen bubbles. The bubbles echo like a submarine, hoping to lure the escort away.", sim: "From 1942 a sonar hunt may show two echoes. Use Doppler and echo quality to tell the real U-boat from the decoy." },
    { year: "1942", side: "Allied", name: "Hedgehog", text: "A mortar that throws 24 small bombs ahead of the escort, so it can attack while still in Asdic contact. Bombs only explode on a hit.", sim: "Escorts with Hedgehog have a higher chance of a kill." },
    { year: "1942", side: "Allied", name: "Leigh Light and better air weapons", text: "Searchlights for night attacks, Torpex-filled depth charges set to explode shallow, and ASV radar make aircraft U-boat killers instead of just scarecrows.", sim: "Aircraft kill chances rise sharply after 1942." },
    { year: "1942", side: "Allied", name: "Rescue ships and oilers", text: "Rescue ships pick up survivors so escorts stay on station. Oilers let escorts refuel at sea.", sim: "Some convoys carry an oiler: refuel escorts in calm weather." },
    { year: "1943", side: "Allied", name: "Very-long-range Liberators", text: "B-24 Liberators with extra fuel tanks reach the middle of the ocean. By May 1943 the Air Gap is closed.", sim: "Watch the air-cover circles on the map grow from scenario to scenario." },
    { year: "1943", side: "Allied", name: "Support groups", text: "Extra escort groups that join a threatened convoy and hunt U-boats to exhaustion, while the close escort stays with the merchant ships.", sim: "Put support-group ships on “Hunt”: they kill U-boats without opening gaps in the screen." },
    { year: "1943", side: "Allied", name: "Black May", text: "In May 1943 more than 40 U-boats are lost. On 24 May Dönitz withdraws his boats from the North Atlantic. The Allies have won the convoy battle.", sim: "ONS 5 is the turning point." },
    { year: "1943", side: "German", name: "Acoustic torpedo (Zaunkönig/T5)", text: "A torpedo that homes on the noise of an escort's propellers. In convoys ONS 18 and ON 202 (Sept 1943) it sinks HMCS St. Croix, HMS Polyanthus and HMS Itchen. The Allies answer with the “Foxer” noisemaker.", sim: "Mentioned for discussion: the Germans adapted too." },
    { year: "1944", side: "Allied", name: "Hunter-killer groups", text: "Walker's 2nd Support Group sinks six U-boats in one patrol (Jan–Feb 1944). U.S. escort carrier groups hunt U-boats near the Azores; USS Guadalcanal's group even captures U-505.", sim: "Discussion: by 1944 the hunters had become the hunted." },
    { year: "1944", side: "German", name: "Schnorchel and new U-boats", text: "A breathing tube lets U-boats run diesels while submerged, so aircraft rarely find them. The fast Type XXI arrives too late to change the war.", sim: "Discussion: why did these come too late?" }
  ];

  var GLOSSARY = [
    ["Asdic", "British name for sonar. Detects a submerged submarine by the echo of a sound “ping”, out to about 2,500 yards. Gives range and bearing, but not depth."],
    ["Sonar", "The American name for Asdic, now used everywhere: SOund Navigation And Ranging."],
    ["Doppler", "The change in pitch of an echo from a moving target. A U-boat moving toward you echoes higher; a stationary decoy shows no change."],
    ["Depth charge", "An underwater bomb rolled off an escort’s stern or fired from throwers, set to explode at a chosen depth."],
    ["Pillenwerfer", "German sonar decoy (from 1942): a cloud of bubbles that echoes like a U-boat."],
    ["B-Dienst", "The German Navy's code-breaking service. It read Allied Naval Cypher No. 3 until June 1943."],
    ["BdU", "Befehlshaber der U-Boote: U-boat Command, led by Admiral Karl Dönitz, which directed the packs by radio."],
    ["Commodore", "A senior officer (often a retired admiral) who sailed in a merchant ship and kept the convoy in order."],
    ["Corvette", "Small, cheap escort based on a whale-catcher design. Rolled badly and was slower (16 knots) than a surfaced U-boat (17 knots)."],
    ["GRT", "Gross register tons: a measure of a ship's internal volume, used to count shipping losses."],
    ["HF/DF", "“Huff-Duff”: high-frequency direction-finding, which takes a bearing on a radio transmission."],
    ["Hedgehog", "Ahead-throwing anti-submarine mortar (24 bombs) introduced in 1942."],
    ["MAC ship", "Merchant aircraft carrier: a grain ship or tanker with a flight deck carrying 3–4 Swordfish."],
    ["Shadower", "The U-boat that keeps the convoy in sight and reports its position so the pack can gather."],
    ["Straggler", "A ship that falls behind the convoy. Stragglers were easy prey."],
    ["ULTRA", "Intelligence from decoded German Enigma signals, produced at Bletchley Park."],
    ["Wolf pack", "Rudeltaktik: a group of U-boats directed together against one convoy."],
    ["Air Gap", "The mid-ocean area south of Greenland that land-based aircraft could not reach until 1943 (also “Black Pit” or “Greenland Gap”)."]
  ];

  var CONVOY_CODES = [
    ["HX", "Halifax (later New York) to Britain — fast convoys"],
    ["SC", "Sydney, Cape Breton (later Halifax/New York) to Britain — slow convoys"],
    ["OB / ON / ONS", "Outbound from Britain to North America (ONS = outbound slow)"],
    ["HG / OG", "Homeward from Gibraltar / Outbound to Gibraltar"],
    ["SL", "Sierra Leone (Freetown) to Britain"]
  ];

  window.BOTA = { SCENARIOS: SCENARIOS, TECH: TECH, GLOSSARY: GLOSSARY, CONVOY_CODES: CONVOY_CODES, ships: ships };
})();
