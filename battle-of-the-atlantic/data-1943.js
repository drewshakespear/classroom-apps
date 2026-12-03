/* Battle of the Atlantic — 1943 scenarios and yearly totals. Loaded after data.js. */
(function () {
  "use strict";
  var B = window.BOTA, ships = B.ships;

  /* ======================================================================
     5. HX 229 — March 1943 — the greatest convoy battle
     ====================================================================== */
  B.SCENARIOS.push({
    id: "hx229", code: "HX 229", year: 1943, era: "March 1943 · The crisis",
    title: "Convoy HX 229: New York to Liverpool",
    dates: "8 – 23 March 1943",
    from: "New York", to: "Liverpool",
    speed: "Fast convoy (about 9 knots)", fast: true, legs: 11, legDays: "about 1½ days",
    waypoints: [[-74, 40.5], [-66, 42], [-57.5, 43.8], [-50, 46.3], [-42, 49.3], [-34, 51.2], [-26, 52.8], [-18, 54.3], [-11, 55.4], [-6.4, 55.3], [-3.4, 53.5]],
    summary: "A small, hastily assembled escort meets three wolf packs — nearly 40 U-boats in all — in the middle of the Air Gap. Ultra has just gone blind again.",
    briefing: [
      "March 1943 is the crisis of the Battle of the Atlantic. More U-boats are at sea than ever before, and in the first twenty days of the month the Allies lose more ships than they can build.",
      "On 10 March the U-boats changed their weather code book and Bletchley Park lost the ability to read “Shark” in time to divert convoys. German B-Dienst code-breakers, meanwhile, are reading the Allied convoy cipher and know exactly where you are going. Three packs — Raubgraf, Stürmer and Dränger — are waiting. The slow convoy SC 122 is just ahead of you.",
      "Escort Group B4 is short-handed: its usual leader is in dock, and Lieutenant-Commander Gordon Luther in HMS Volunteer commands a scratch team of old destroyers and corvettes. Very-long-range Liberators from Iceland and Northern Ireland can reach you only at the very end of their range."
    ],
    escorts: [
      { n: "HMS Volunteer", c: "W-class destroyer", k: "destroyer", radar: 2, hfdf: true, range: "short", fast: true, group: "Escort Group B4", note: "Lt-Cdr G. J. Luther, acting leader" },
      { n: "HMS Beverley", c: "Town-class destroyer", k: "destroyer", radar: 2, range: "short", fast: true, group: "Escort Group B4" },
      { n: "HMS Mansfield", c: "Town-class destroyer", k: "destroyer", radar: 1, range: "short", fast: true, group: "Escort Group B4", leave: 8, note: "short of fuel" },
      { n: "HMS Witherington", c: "W-class destroyer", k: "destroyer", radar: 2, range: "short", fast: true, group: "Escort Group B4", leave: 5, note: "weather damage" },
      { n: "HMS Anemone", c: "Flower-class corvette", k: "corvette", radar: 2, hh: true, range: "medium", group: "Escort Group B4" },
      { n: "HMS Pennywort", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group B4", join: 5 },
      { n: "HMS Highlander", c: "H-class destroyer", k: "destroyer", radar: 2, hfdf: true, range: "medium", fast: true, join: 8, note: "Cdr E. C. L. Day takes command" },
      { n: "HMS Vimy", c: "V-class destroyer", k: "destroyer", radar: 2, range: "short", fast: true, join: 9, group: "Reinforcement from Iceland" },
      { n: "USS Babbitt", c: "Clemson-class destroyer", k: "destroyer", radar: 2, range: "short", fast: true, join: 9, group: "Reinforcement from Iceland" },
      { n: "HMS Abelia", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", join: 9 }
    ],
    uboats: [
      { n: "U-653", cdr: "Gerhard Feiler", type: "VIIC", fate: "Heading home with engine trouble, she sighted HX 229 on 16 March and brought in the pack." },
      { n: "U-603", cdr: "Hans-Joachim Bertelsmann", type: "VIIC", fate: "Sank Elin K (16 Mar)." },
      { n: "U-758", cdr: "Helmut Manseck", type: "VIIC", fate: "Sank Zaanland and hit James Oglethorpe." },
      { n: "U-600", cdr: "Bernhard Zurmühlen", type: "VIIC", fate: "Sank Southern Princess; hit Nariva and Irenee Du Pont." },
      { n: "U-91", cdr: "Heinz Walkerling", type: "VIIC", fate: "Sank Harry Luckenbach and finished off damaged ships." },
      { n: "U-435", cdr: "Siegfried Strelow", type: "VIIC", fate: "Hit William Eustis." },
      { n: "U-631", cdr: "Jürgen Krüger", type: "VIIC", fate: "Sank Terkoeli." },
      { n: "U-384", cdr: "Hans-Achim von Rosenberg-Gruszczynski", type: "VIIC", fate: "Sank Coracero. Sunk with all hands by an RAF patrol aircraft on 19/20 March." },
      { n: "U-221", cdr: "Hans-Hartwig Trojer", type: "VIIC", ace: true, fate: "Sank Walter Q. Gresham and Canadian Star in daylight (18 Mar)." },
      { n: "U-527", cdr: "Herbert Uhlig", type: "IXC/40", fate: "Sank Mathew Luckenbach, which had left the convoy to sail on alone (19 Mar)." },
      { n: "U-523", cdr: "Werner Pietzsch", type: "IXC", fate: "Survived." },
      { n: "U-615", cdr: "Ralph Kapitzky", type: "VIIC", fate: "Survived this battle." }
    ],
    contacts: [
      { leg: 6, kind: "pack", pack: "Raubgraf", boats: ["U-653", "U-603", "U-758", "U-600", "U-91", "U-435", "U-615"], text: "U-653 has sighted the convoy. Dönitz throws group “Raubgraf” (Robber Baron) at HX 229." },
      { leg: 7, kind: "pack", pack: "Stürmer and Dränger", boats: ["U-631", "U-384", "U-221", "U-527", "U-523"], text: "Boats from groups “Stürmer” and “Dränger” are racing to join the attack." }
    ],
    weather: { 8: "rough" },
    air: { bases: [
      { name: "Newfoundland", lon: -54.6, lat: 48.95, nm: 450, aircraft: "RCAF Digbys, Hudsons and Cansos" },
      { name: "Iceland", lon: -21.9, lat: 64.1, nm: 820, aircraft: "very-long-range Liberators of No. 120 Squadron RAF" },
      { name: "Northern Ireland and the Hebrides", lon: -6.6, lat: 55.5, nm: 700, aircraft: "Liberators of No. 86 Squadron and Fortresses of Nos. 206 and 220 Squadrons RAF" }
    ] },
    params: { intel: "blackout", dcKill: 0.15, airSpot: 0.55, airKill: 0.12, snowflake: true, raspberry: true, metox: true },
    merchants: ships([
      "Elin K|Norwegian|5214|Sunk by U-603, 16 Mar", "Zaanland|Dutch|6813|Sunk by U-758, 17 Mar",
      "Southern Princess|British|12156|Whale factory ship; sunk by U-600, 17 Mar", "Harry Luckenbach|American|6366|Sunk by U-91, 17 Mar",
      "Coracero|British|7252|Sunk by U-384, 17 Mar", "Terkoeli|Dutch|5158|Sunk by U-631, 17 Mar",
      "James Oglethorpe|American|7176|Hit by U-758, 17 Mar; later lost", "William Eustis|American|7196|Sunk by U-435 and U-91",
      "Nariva|British|8714|Sunk by U-600 and U-91", "Irenee Du Pont|American|6125|Sunk by U-600 and U-91",
      "Walter Q. Gresham|American|7191|Sunk by U-221, 18 Mar", "Canadian Star|British|8293|Sunk by U-221, 18 Mar",
      "Mathew Luckenbach|American|5848|Left the convoy; sunk by U-527, 19 Mar",
      "Abraham Lincoln|Norwegian|5740", "Antar|British|5222", "Belgian Gulf|Panamanian|8237", "Cape Breton|British|6044",
      "City of Agra|British|6361", "Clan Matheson|British|5613|Vice-commodore's ship", "Daniel Webster|American|7176",
      "El Mundo|Panamanian|6035", "Empire Cavalier|British|9891", "Empire Knight|British|7244", "Fort Anne|British|7134",
      "Gulfdisc|American|7141", "Hugh Williamson|American|7177", "Jean|American|4902", "Kaipara|British|5882",
      "Kofresi|American|4934", "Luculus|British|6546", "Magdala|Dutch|8248", "Margaret Lykes|American|3537",
      "Nebraska|British|8261", "Nicania|British|8179", "Pan-Rhode Island|American|7742", "Regent Panther|British|9556",
      "Robert Howe|American|7177", "San Veronico|British|8189", "Tekoa|British|8695"
    ]),
    history: { sunk: 13, grt: 93502, damaged: 0, uboatsSunk: 1,
      text: "HX 229 lost 13 ships (93,502 tons) and SC 122, fighting alongside it, lost 9 more — 22 ships in all, about 146,000 tons, and some 360 merchant seamen. Only one U-boat, U-384, was sunk, by an RAF aircraft. German radio called it “the greatest convoy battle of all time.” The Admiralty later wrote that the Germans never came so near to cutting the link between the New World and the Old as in the first twenty days of March 1943." },
    lessons: [
      "Too few escorts, a scratch team and no air cover in the Gap: every Allied weakness at once.",
      "When the code-breakers are blind, convoys cannot be routed around the packs.",
      "The answer was already being built: support groups, escort carriers and very-long-range aircraft. Within two months they would turn the battle."
    ]
  });

  /* ======================================================================
     6. ONS 5 — April–May 1943 — the turning point
     ====================================================================== */
  B.SCENARIOS.push({
    id: "ons5", code: "ONS 5", year: 1943, era: "May 1943 · The turning point",
    title: "Convoy ONS 5: Liverpool to Halifax",
    dates: "21 April – 12 May 1943",
    from: "Liverpool", to: "Halifax",
    speed: "Slow outbound convoy (about 7 knots)", fast: false, legs: 12, legDays: "about 1¾ days",
    waypoints: [[-3.4, 53.5], [-5.3, 54.6], [-6.6, 55.6], [-12, 58.3], [-22, 61], [-32, 61], [-40, 58.2], [-45.5, 54.5], [-49.5, 50.5], [-53.5, 46.4], [-58.5, 44.8], [-63.6, 44.6]],
    summary: "Escort Group B7 under Commander Peter Gretton, with support groups, HF/DF, centimetric radar and Hedgehog, faces more than 40 U-boats. Gales, then fog.",
    briefing: [
      "Late April 1943. Bletchley Park is reading “Shark” again. The escorts now have Type 271 radar on almost every ship, HF/DF on the leaders, and Hedgehog mortars. Support groups stand ready to reinforce any convoy under attack. Very-long-range Liberators fly from Iceland.",
      "ONS 5 is a slow, westbound convoy of 43 ships, many of them old and in ballast (empty), heading for North America. Escort Group B7 is led by Commander Peter Gretton in HMS Duncan; the oiler British Lady sails with you so the short-range destroyers can refuel at sea — if the weather allows.",
      "Dönitz has nearly 60 U-boats in patrol lines across the North Atlantic. Your job is not just to protect the convoy, but to kill U-boats."
    ],
    oiler: "British Lady",
    escorts: [
      { n: "HMS Duncan", c: "D-class destroyer leader", k: "destroyer", radar: 2, hfdf: true, hh: true, range: "short", fast: true, group: "Escort Group B7", note: "Cdr Peter Gretton" },
      { n: "HMS Vidette", c: "V-class destroyer", k: "destroyer", radar: 2, hh: true, range: "short", fast: true, group: "Escort Group B7" },
      { n: "HMS Tay", c: "River-class frigate", k: "frigate", radar: 2, hfdf: true, range: "long", group: "Escort Group B7", note: "Lt-Cdr R. E. Sherwood" },
      { n: "HMS Sunflower", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group B7" },
      { n: "HMS Snowflake", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group B7" },
      { n: "HMS Loosestrife", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group B7" },
      { n: "HMS Pink", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group B7" },
      { n: "HMS Oribi", c: "O-class destroyer", k: "destroyer", radar: 2, range: "medium", fast: true, join: 5, note: "detached from SC 127" },
      { n: "HMS Offa", c: "O-class destroyer", k: "destroyer", radar: 2, hfdf: true, range: "medium", fast: true, join: 5, group: "3rd Support Group" },
      { n: "HMS Penn", c: "P-class destroyer", k: "destroyer", radar: 2, range: "medium", fast: true, join: 5, leave: 7, group: "3rd Support Group", note: "short of fuel" },
      { n: "HMS Panther", c: "P-class destroyer", k: "destroyer", radar: 2, range: "medium", fast: true, join: 5, leave: 7, group: "3rd Support Group", note: "short of fuel" },
      { n: "HMS Impulsive", c: "I-class destroyer", k: "destroyer", radar: 2, range: "short", fast: true, join: 5, leave: 6, group: "3rd Support Group", note: "short of fuel" },
      { n: "HMS Pelican", c: "Egret-class sloop", k: "sloop", radar: 2, hfdf: true, hh: true, range: "long", join: 8, group: "1st Support Group" },
      { n: "HMS Sennen", c: "Banff-class sloop", k: "sloop", radar: 2, range: "long", join: 8, group: "1st Support Group" },
      { n: "HMS Jed", c: "River-class frigate", k: "frigate", radar: 2, hh: true, range: "long", join: 8, group: "1st Support Group" },
      { n: "HMS Spey", c: "River-class frigate", k: "frigate", radar: 2, hh: true, range: "long", join: 8, group: "1st Support Group" },
      { n: "HMS Wear", c: "River-class frigate", k: "frigate", radar: 2, hh: true, range: "long", join: 8, group: "1st Support Group" }
    ],
    uboats: [
      { n: "U-710", cdr: "Dietrich von Carlewitz", type: "VIIC", fate: "Sunk on the surface by a Fortress of No. 206 Squadron RAF before she could reach the convoy (24 Apr)." },
      { n: "U-258", cdr: "Wilhelm von Mässenhausen", type: "VIIC", fate: "Sank McKeesport (29 Apr)." },
      { n: "U-650", cdr: "Ernst von Witzendorff", type: "VIIC", fate: "Shadowed the convoy for group “Star”." },
      { n: "U-386", cdr: "Hans-Albrecht Kandler", type: "VIIC", fate: "Damaged by escorts; returned to base." },
      { n: "U-532", cdr: "Ottoheinrich Junker", type: "IXC/40", fate: "Damaged by escorts; returned to base." },
      { n: "U-707", cdr: "Günter Gretschel", type: "VIIC", fate: "Sank the straggler North Britain (4/5 May)." },
      { n: "U-125", cdr: "Ulrich Folkers", type: "IXC", fate: "Sank the straggler Lorient. Rammed by HMS Oribi and finished off by HMS Snowflake in the fog (6 May)." },
      { n: "U-628", cdr: "Heinrich Hasenschar", type: "VIIC", fate: "Sank Harbury." },
      { n: "U-264", cdr: "Hartwig Looks", type: "VIIC", fate: "Sank West Maximus and Harperley." },
      { n: "U-358", cdr: "Rolf Manke", type: "VIIC", fate: "Sank Bristol City and Wentworth." },
      { n: "U-266", cdr: "Ralf von Jessen", type: "VIIC", fate: "Sank Selvistan, Gharinda and Bonde in one attack." },
      { n: "U-584", cdr: "Joachim Deecke", type: "VIIC", fate: "Sank West Madaket." },
      { n: "U-638", cdr: "Oskar Staudinger", type: "VIIC", fate: "Sank Dolius, then was sunk by HMS Sunflower (5 May)." },
      { n: "U-531", cdr: "Herbert Neckel", type: "IXC/40", fate: "Sunk by HMS Vidette in the fog (6 May); all 54 crew lost." },
      { n: "U-192", cdr: "Werner Happe", type: "IXC/40", fate: "Sunk by HMS Loosestrife's depth charges (6 May); all 55 crew lost." },
      { n: "U-630", cdr: "Werner Winkler", type: "VIIC", fate: "Sunk by HMS Vidette (6 May); all hands lost." },
      { n: "U-438", cdr: "Heinrich Heinsohn", type: "VIIC", fate: "Sunk by HMS Pelican of the 1st Support Group (6 May); all hands lost." },
      { n: "U-209", cdr: "Heinrich Brodda", type: "VIIC", fate: "Damaged by an RCAF Canso (4 May) and lost with all hands on the way home." }
    ],
    contacts: [
      { leg: 2, kind: "lone", boats: ["U-710"], text: "U-710 is crossing toward the convoy route south of Iceland." },
      { leg: 4, kind: "pack", pack: "Star", boats: ["U-650", "U-258", "U-386", "U-532"], text: "Group “Star” (Starling) has found the convoy south of Greenland." },
      { leg: 7, kind: "pack", pack: "Fink", boats: ["U-707", "U-125", "U-628", "U-264", "U-358", "U-266", "U-584", "U-638", "U-531", "U-192", "U-630", "U-438", "U-209"], text: "The convoy has run straight into group “Fink” (Finch), a line of about 30 U-boats. This is the biggest pack of the war." }
    ],
    weather: { 5: "gale", 6: "gale", 8: "fog" },
    air: { bases: [
      { name: "Iceland", lon: -21.9, lat: 64.1, nm: 900, aircraft: "very-long-range Liberators of No. 120 Squadron RAF" },
      { name: "Hebrides (Benbecula)", lon: -7.36, lat: 57.48, nm: 650, aircraft: "Fortresses of No. 206 Squadron RAF" },
      { name: "Newfoundland", lon: -54.6, lat: 48.95, nm: 520, aircraft: "Cansos (Catalinas) of No. 5 Squadron RCAF" }
    ] },
    params: { intel: "good", dcKill: 0.20, airSpot: 0.70, airKill: 0.20, snowflake: true, raspberry: true, metox: true },
    merchants: ships([
      "McKeesport|American|6198|Sunk by U-258, 29 Apr", "Lorient|British|4737|Straggler; sunk by U-125, 4 May",
      "North Britain|British|4635|Straggler; sunk by U-707, 4/5 May", "Harbury|British|5081|Sunk by U-628, 5 May",
      "West Maximus|American|5561|Sunk by U-264, 5 May", "Harperley|British|4586|Sunk by U-264, 5 May",
      "Bristol City|British|2864|Sunk by U-358, 5 May", "Wentworth|British|5212|Sunk by U-358, 5 May",
      "Dolius|British|5507|Sunk by U-638, 5 May", "West Madaket|American|5565|Sunk by U-584, 5 May",
      "Selvistan|British|5136|Sunk by U-266, 5 May", "Gharinda|British|5306|Sunk by U-266, 5 May", "Bonde|Norwegian|1570|Sunk by U-266, 5 May",
      "Rena|Norwegian|5242|Commodore's ship (Commodore J. K. Brook)", "Agios Georgios|Greek|4248", "Baron Elgin|British|3942",
      "Baron Graham|British|3242", "Baron Semple|British|4573", "Bengkalis|Dutch|6453", "Berkel|Dutch|2130", "Bosworth|British|6672",
      "Campus|British|3667", "Commandant Dorise|British|5529", "Cydonia|British|3517", "Director|British|5107", "Dunsley|British|3862",
      "Empire Advocate|British|5787", "Empire Gazelle|British|4848", "Empire Planet|British|4290", "Fana|Norwegian|1375",
      "Gudvor|Norwegian|2280", "Isobel|Panamanian|1515", "Ivan Topic|Yugoslav|4943", "Losada|British|6520", "Mano|British|1418",
      "Merton|British|7150", "Nicolas|Greek|4540", "Omega|British|3788", "Ottinge|British|2870", "Penhale|British|4071",
      "Sapelo|American|5422", "Temple Arch|British|5138", "Yearby|British|5666", "Argon|American|6952|Escort oiler"
    ]),
    history: { sunk: 13, grt: 61958, damaged: 0, uboatsSunk: 6,
      text: "ONS 5 lost 13 ships, but the escorts and support groups sank six U-boats around the convoy (U-638, U-531, U-125, U-192, U-630 and U-438). Aircraft sank U-710 before the battle, and U-209 was lost after air attack. On the night of 5/6 May fog came down: the U-boats were blind, but the escorts' centimetric radar could still see them. Dönitz called off the attack. In “Black May” 1943, 43 U-boats were lost, and on 24 May Dönitz withdrew his boats from the North Atlantic." },
    lessons: [
      "Centimetric radar won the battle in the fog: the escorts could see, the U-boats could not.",
      "Support groups let close escorts stay with the convoy while other ships hunted U-boats to the death.",
      "Fuel mattered: Gretton's Duncan and several destroyers had to leave mid-battle. Refuelling at sea was vital.",
      "Allied technology, training, code-breaking and air power combined to make U-boat losses unbearable."
    ]
  });

  /* ======================================================================
     The big picture: yearly totals
     Source: "Battle of the Atlantic" (Wikipedia) tables — merchant ships sunk by U-boats worldwide
     (Allied and neutral, from British official figures) and U-boats lost per year (Costello & Hughes, summed by quarter).
     ====================================================================== */
  B.YEARLY = [
    { year: "1939", note: "Sept–Dec", ships: 147, grt: 509321, uboats: 9 },
    { year: "1940", ships: 520, grt: 2462867, uboats: 22 },
    { year: "1941", ships: 457, grt: 2298714, uboats: 35 },
    { year: "1942", ships: 1155, grt: 6149473, uboats: 87 },
    { year: "1943", ships: 452, grt: 2510304, uboats: 237 },
    { year: "1944", ships: 125, grt: 663308, uboats: 239 },
    { year: "1945", note: "Jan–May", ships: 63, grt: 284476, uboats: 153 }
  ];
})();
