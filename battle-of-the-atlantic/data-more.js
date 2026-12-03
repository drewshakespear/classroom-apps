/* Battle of the Atlantic — more scenarios (HX 84, ONS 18/ON 202, WEP 3, a December 1944 HX convoy),
   plus the technology and glossary entries for radar, gun actions, surface raiders and late-war sonar.
   Loaded after data.js and data-1943.js. Sources: Wikipedia articles on each convoy, ship and U-boat. */
(function () {
  "use strict";
  var B = window.BOTA, ships = B.ships;

  // Ships whose names are not in our sources are listed honestly by type.
  function unnamed(n, type, flag, grt, prefix) {
    var out = [];
    for (var i = 1; i <= n; i++) out.push((prefix || "Unnamed") + " " + type + " " + i + "|" + flag + "|" + grt + "|Name not recorded in this simulation's sources");
    return out;
  }

  /* ======================================================================
     HX 84 — November 1940 — a surface raider: Admiral Scheer vs Jervis Bay
     ====================================================================== */
  B.SCENARIOS.push({
    id: "hx84", code: "HX 84", year: 1940, era: "November 1940 · The surface raider",
    title: "Convoy HX 84: Halifax to Liverpool",
    dates: "28 October – mid-November 1940 (attacked 5 November)",
    from: "Halifax", to: "Liverpool",
    speed: "Convoy of 38 ships (about 9 knots)", fast: true, legs: 9, legDays: "about 1½ days",
    waypoints: [[-63.5, 44.6], [-57, 45.2], [-50, 47.5], [-42, 50], [-34, 52], [-26, 54], [-18, 55.4], [-10, 55.8], [-6.4, 55.3], [-3.4, 53.5]],
    summary: "The threat this time is not a U-boat but a German warship. Your only ocean escort is HMS Jervis Bay, an old passenger liner armed with old 6-inch guns.",
    briefing: [
      "Not every attack on the convoys came from U-boats. In late 1940 Germany sent surface raiders into the Atlantic: warships and disguised merchant ships that hunted convoys with guns. German code-breakers (B-Dienst) have told the pocket battleship Admiral Scheer, commanded by Kapitän zur See Theodor Krancke, where to find convoy HX 84.",
      "HX 84 left Halifax on 28 October 1940 with ships from Bermuda joining at sea. The Canadian destroyers Columbia and St. Francis escort you out of Canadian waters. After that, your only escort is the armed merchant cruiser HMS Jervis Bay under Captain Edward Fegen: a 14,000-ton liner with seven or eight old 6-inch guns. Admiral Scheer has six 11-inch guns that outrange them and is three times as fast as your convoy.",
      "You cannot win a gun fight. Your job is to save as many ships as you can until darkness falls. Think about three historical choices: should Jervis Bay turn and fight, should the convoy scatter, and should the ships make smoke? Scattering saves ships from the raider, but ships sailing alone afterwards are easy prey for German long-range bombers."
    ],
    escorts: [
      { n: "HMS Jervis Bay", c: "Armed merchant cruiser", k: "amc", radar: 0, range: "long", note: "Capt. E. S. F. Fegen" },
      { n: "HMCS Columbia", c: "Town-class destroyer", k: "destroyer", radar: 0, range: "short", fast: true, leave: 1, group: "Canadian local escort", note: "escorting out of Canadian waters" },
      { n: "HMCS St. Francis", c: "Town-class destroyer", k: "destroyer", radar: 0, range: "short", fast: true, leave: 1, group: "Canadian local escort", note: "escorting out of Canadian waters" }
    ],
    uboats: [],
    contacts: [],
    raider: {
      leg: 5, name: "Admiral Scheer", guns: "11-inch guns", light: 5,
      sighting: "Late afternoon, 5 November 1940. The raider has already stopped and sunk the lone banana boat Mopan, which cost her almost two hours of daylight. Now a lookout on Jervis Bay sees a large warship coming over the horizon. It is the pocket battleship Admiral Scheer. There is perhaps an hour of light left."
    },
    condor: { legs: [6, 7], aircraft: "German long-range Focke-Wulf Fw 200 Condor bomber", by: "German aircraft" },
    weather: { 5: "fair" },
    air: { bases: [
      { name: "Nova Scotia", lon: -63.5, lat: 44.7, nm: 350, aircraft: "RCAF Digbys and Hudsons" },
      { name: "Northern Ireland", lon: -6.2, lat: 54.65, nm: 400, aircraft: "Coastal Command Hudsons and Sunderlands" }
    ] },
    params: { intel: "limited", dcKill: 0.1, airSpot: 0.3, airKill: 0.02, snowflake: false, raspberry: false },
    merchants: ships([
      "Maidan|British|7908|Sunk by Admiral Scheer, 5 Nov", "Trewellard|British|5201|Sunk by Admiral Scheer, 5 Nov",
      "Kenbane Head|British|5225|Fired back before she sank; sunk by Admiral Scheer, 5 Nov", "Beaverford|British|10042|Sunk by Admiral Scheer after a long chase, 5 Nov",
      "Fresno City|British|4955|Sunk by Admiral Scheer, 5 Nov", "San Demetrio|British|8073|Tanker set on fire and abandoned; reboarded by part of her crew and brought home",
      "Vingaland|Swedish|2734|Sunk by German aircraft after the convoy scattered", "Rangitiki|British|16698|Largest ship in the convoy; straddled but escaped",
      "Stureholm|Swedish|4575|Neutral ship; went back to rescue 68 of Jervis Bay's crew",
      "Andalusian|British|3082", "Anna Bulgaris|Greek|4603", "Athelempress|British|8941", "Atheltemplar|British|8992", "Briarwood|British|4019",
      "Castilian|British|3067", "Cetus|Norwegian|2614", "Cordelia|British|8190", "Cornish City|British|4952", "Dan-Y-Bryn|British|5117",
      "Danae II|British|2660", "Delhi|Swedish|4571", "Delphinula|British|8120", "Emile Francqui|Belgian|5859", "Empire Penguin|British|6389",
      "Hjalmar Wessel|Norwegian|1742", "James J. Maguire|British|10525", "Lancaster Castle|British|5172", "Morska Wola|Polish|3208",
      "Oilreliance|British|5666", "Pacific Enterprise|British|6736", "Persier|Belgian|5382", "Puck|Polish|1065", "Saint Gobain|Swedish|9959",
      "Solfonn|Norwegian|9925", "Sovac|British|6724", "Trefusis|British|5299", "Varoy|Norwegian|1531"
    ]),
    history: { sunk: 6, grt: 36065, damaged: 1, uboatsSunk: 0, escortsLost: 1,
      text: "Jervis Bay turned toward Admiral Scheer and fought alone, sinking after about 20 minutes (her Victoria Cross citation says she held the raider's fire for nearly an hour). About 190 of her crew died, including Captain Fegen, who was awarded the Victoria Cross. The convoy scattered behind smoke, and darkness came. Admiral Scheer sank five ships (Maidan, Trewellard, Kenbane Head, Beaverford and Fresno City); Vingaland was sunk by aircraft after the scatter. The tanker San Demetrio was set on fire and abandoned, but 16 of her crew, adrift in a lifeboat, found her again, put out the fires and sailed her home. Thirty-two of the convoy's ships escaped." },
    lessons: [
      "An escort that is hopelessly outgunned can still save a convoy by buying time. Jervis Bay's sacrifice and the coming darkness saved most of the ships.",
      "Scattering works against a surface raider, which can only chase one ship at a time. It is a terrible idea against U-boats and aircraft, which pick off ships sailing alone (see convoy PQ 17 in 1942).",
      "After 1941 the Royal Navy hunted the raiders down, and the danger of surface attack on Atlantic convoys largely disappeared, leaving the U-boat as the main threat."
    ]
  });

  /* ======================================================================
     ONS 18 / ON 202 — September 1943 — the acoustic torpedo
     ====================================================================== */
  B.SCENARIOS.push({
    id: "ons18", code: "ONS 18 / ON 202", year: 1943, era: "September 1943 · The U-boats come back",
    title: "Convoys ONS 18 and ON 202: Britain to North America",
    dates: "September 1943 (the battle: 19–23 September)",
    from: "Liverpool", to: "Halifax",
    speed: "Two convoys merged into one (about 7 knots)", fast: false, legs: 10, legDays: "about 1½ days",
    waypoints: [[-3.4, 53.5], [-6.4, 55.3], [-12, 57], [-20, 58], [-28, 57.5], [-35, 55.5], [-42, 52.5], [-48, 49.5], [-55, 46], [-63.5, 44.6]],
    summary: "After Black May the U-boats return with a new weapon: the Zaunkönig (T5) acoustic torpedo, nicknamed “Gnat” by the Allies, which homes on the noise of an escort's propellers.",
    briefing: [
      "September 1943. After their defeat in May, the U-boats are back in the North Atlantic with stronger flak guns, the Wanze radar detector and a new weapon: the Zaunkönig (T5) acoustic homing torpedo. The Allies call it the “Gnat”. It is aimed at the escorts, not the merchant ships: it steers itself toward the sound of propellers. Dönitz hopes to sink the escorts first and then destroy the convoy.",
      "The slow convoy ONS 18 (Escort Group B3, with the merchant aircraft carrier Empire MacAlpine) and the faster ON 202 (Canadian group C2) are merged into one big convoy as group “Leuthen” closes in. The Canadian 9th Support Group arrives to help. You have centimetric radar, HF/DF, Hedgehog, very-long-range Liberators overhead, and Ultra is reading the U-boat signals again.",
      "When an escort charges a U-boat, a Gnat may be waiting for it. The Allied answer, the Foxer noisemaker towed behind the ship, has not reached the escorts yet: it came straight after this battle."
    ],
    escorts: [
      { n: "HMS Keppel", c: "Shakespeare-class destroyer leader", k: "destroyer", radar: 2, hfdf: true, hh: true, range: "medium", fast: true, group: "Escort Group B3" },
      { n: "HMS Escapade", c: "E-class destroyer", k: "destroyer", radar: 2, hfdf: true, range: "medium", fast: true, group: "Escort Group B3" },
      { n: "HMS Towy", c: "River-class frigate", k: "frigate", radar: 2, hh: true, range: "long", group: "Escort Group B3", note: "Cdr M. B. Evans, escort group commander" },
      { n: "HMS Narcissus", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group B3" },
      { n: "HMS Orchis", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group B3" },
      { n: "FFL Roselys", c: "Flower-class corvette (Free French)", k: "corvette", radar: 2, range: "medium", group: "Escort Group B3" },
      { n: "FFL Lobelia", c: "Flower-class corvette (Free French)", k: "corvette", radar: 2, range: "medium", group: "Escort Group B3" },
      { n: "FFL Renoncule", c: "Flower-class corvette (Free French)", k: "corvette", radar: 2, range: "medium", group: "Escort Group B3" },
      { n: "Empire MacAlpine", c: "Merchant aircraft carrier (MAC ship)", k: "mac", radar: 0, range: "long", air: "Swordfish of 836 Naval Air Squadron (MAC ship Empire MacAlpine)" },
      { n: "HMCS Gatineau", c: "River-class destroyer", k: "destroyer", radar: 2, hfdf: true, range: "short", fast: true, group: "Escort Group C2", note: "Lt-Cdr P. W. Burnett" },
      { n: "HMS Icarus", c: "I-class destroyer", k: "destroyer", radar: 2, hh: true, range: "short", fast: true, group: "Escort Group C2" },
      { n: "HMS Lagan", c: "River-class frigate", k: "frigate", radar: 2, range: "long", group: "Escort Group C2" },
      { n: "HMCS Drumheller", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group C2" },
      { n: "HMCS Kamloops", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group C2" },
      { n: "HMS Polyanthus", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", group: "Escort Group C2" },
      { n: "HMCS St. Croix", c: "Town-class destroyer", k: "destroyer", radar: 2, range: "short", fast: true, join: 4, group: "9th Support Group" },
      { n: "HMS Itchen", c: "River-class frigate", k: "frigate", radar: 2, hfdf: true, hh: true, range: "long", join: 4, group: "9th Support Group", note: "Cdr C. E. Bridgman" },
      { n: "HMCS Chambly", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", join: 4, group: "9th Support Group" },
      { n: "HMCS Morden", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", join: 4, group: "9th Support Group" },
      { n: "HMCS Sackville", c: "Flower-class corvette", k: "corvette", radar: 2, range: "medium", join: 4, group: "9th Support Group" }
    ],
    uboats: [
      { n: "U-238", cdr: "Horst Hepp", type: "VIIC", ace: true, fate: "Sank Theodore Dwight Weld, Fort Jemseg, Oregon Express and Skjelbred. Sunk in February 1944 by the sloops Kite, Magpie and Starling." },
      { n: "U-305", cdr: "Rudolf Bahr", type: "VIIC", fate: "Sank HMCS St. Croix with a Gnat (20 Sept). Lost with all hands in January 1944." },
      { n: "U-666", cdr: "Herbert Engel", type: "VIIC", fate: "Sank HMS Itchen (23 Sept). Sunk in February 1944 by a Swordfish from HMS Fencer." },
      { n: "U-952", cdr: "Oskar Curio", type: "VIIC", fate: "Sank HMS Polyanthus and Steel Voyager; damaged James Gordon Bennett." },
      { n: "U-270", cdr: "Paul-Friedrich Otto", type: "VIIC", fate: "Blew the stern off HMS Lagan with a Gnat (20 Sept)." },
      { n: "U-645", cdr: "Otto Ferro", type: "VIIC", fate: "Credited with sinking Frederick Douglass (sources disagree). Lost in December 1943." },
      { n: "U-229", cdr: "Robert Schetelig", type: "VIIC", fate: "Sunk by HMS Keppel south-east of Cape Farewell (22 Sept), all hands lost." },
      { n: "U-338", cdr: "Manfred Kinzel", type: "VIIC", fate: "Lost attacking ON 202 (20 Sept), probably by HMCS Drumheller's gunfire after a Liberator sighted her." },
      { n: "U-341", cdr: "Dietrich Epp", type: "VIIC", fate: "Sunk by a Liberator of 10 Squadron RCAF south-west of Iceland (19 Sept)." },
      { n: "U-386", cdr: "Rolf Albrecht", type: "VIIC", fate: "Attacked by a 120 Squadron Liberator's homing torpedo without damage. Survived the battle." },
      { n: "U-378", cdr: "Erich Mader", type: "VIIC", fate: "Survived the battle; sunk by aircraft from USS Core in October 1943." },
      { n: "U-422", cdr: "Wolfgang Poeschel", type: "VIIC", fate: "Survived the battle; sunk by aircraft from USS Card in October 1943." },
      { n: "U-641", cdr: "Horst Rendtel", type: "VIIC", fate: "Survived the battle; sunk by HMS Violet in January 1944." },
      { n: "U-758", cdr: "Helmut Manseck", type: "VIIC", fate: "Survived." }
    ],
    contacts: [
      { leg: 4, kind: "pack", pack: "Leuthen", boats: ["U-341", "U-270", "U-238", "U-305", "U-338", "U-386", "U-952", "U-229", "U-666"], text: "Group “Leuthen” has found ONS 18. The U-boats have orders to sink the escorts first with their new acoustic torpedoes." },
      { leg: 5, kind: "pack", pack: "Leuthen (second wave)", boats: ["U-645", "U-378", "U-422", "U-641", "U-758"], text: "More boats of group “Leuthen” are closing in on the merged convoys." }
    ],
    weather: { 6: "fog" },
    air: { bases: [
      { name: "Northern Ireland", lon: -6.6, lat: 55.5, nm: 800, aircraft: "Liberators and Fortresses of Coastal Command" },
      { name: "Iceland", lon: -21.9, lat: 64.1, nm: 1000, aircraft: "very-long-range Liberators of No. 120 Squadron RAF" },
      { name: "Newfoundland", lon: -54.6, lat: 48.95, nm: 900, aircraft: "very-long-range Liberators of No. 10 Squadron RCAF" }
    ] },
    params: { intel: "good", dcKill: 0.12, airSpot: 0.4, airKill: 0.1, snowflake: true, raspberry: true, gnat: true },
    merchants: ships([
      "Theodore Dwight Weld|American|7176|Liberty ship; sunk by U-238, 20 Sept", "Frederick Douglass|American|7176|Liberty ship; sunk 20 Sept (U-238 and U-645 both credited)",
      "Fort Jemseg|British|7134|Sunk by U-238, 23 Sept", "Oregon Express|Norwegian|3642|Sunk by U-238, 23 Sept", "Skjelbred|Norwegian|5096|Sunk by U-238, 23 Sept",
      "Steel Voyager|American|6198|Sunk by U-952, 23 Sept", "James Gordon Bennett|American|7176|Liberty ship; damaged by U-952, 23 Sept"
    ].concat(unnamed(12, "Liberty ship", "American", 7176), unnamed(10, "British cargo ship", "British", 5500), unnamed(4, "Norwegian cargo ship", "Norwegian", 4500))),
    history: { sunk: 6, grt: 36422, damaged: 1, uboatsSunk: 3, escortsLost: 3,
      text: "The U-boat commanders claimed 12 escorts sunk with Gnats. In fact they sank three: HMCS St. Croix, HMS Polyanthus and HMS Itchen. HMS Lagan was crippled. Six merchant ships (36,422 tons) were sunk and one damaged. Three U-boats were lost: U-341 and U-338 (to aircraft and escorts) and U-229 (to HMS Keppel). Within weeks the Foxer noisemaker was at sea, and the Gnat's surprise was over." },
    lessons: [
      "The Germans adapted too. A new weapon aimed at the escorts made every charge at a U-boat dangerous.",
      "The Allies adapted faster: Foxer decoys, new tactics, and air cover over the whole ocean. The U-boats never again won a convoy battle in the North Atlantic.",
      "Merging two convoys concentrated the escorts. More than 60 merchant ships lost only six."
    ]
  });

  /* ======================================================================
     WEP 3 — 24 December 1944 — the inshore campaign
     ====================================================================== */
  B.SCENARIOS.push({
    id: "wep3", code: "WEP 3", year: 1944, era: "December 1944 · The inshore campaign",
    title: "Convoy WEP 3: Southampton to Cherbourg, Christmas Eve",
    dates: "24 December 1944",
    from: "Southampton", to: "Cherbourg",
    speed: "Troopship convoy crossing the English Channel", fast: true, legs: 1, legDays: "one day",
    waypoints: [[-1.4, 50.9], [-1.3, 50.6], [-1.45, 50.15], [-1.62, 49.65]],
    summary: "Two troopships carry American reinforcements to France for the Battle of the Bulge. A snorkel U-boat is waiting, submerged, off Cherbourg.",
    briefing: [
      "By late 1944 the U-boats have lost the open ocean. Instead, boats fitted with the schnorchel (snorkel) creep into British coastal waters. They stay underwater all the time, breathing through a tube, so radar and aircraft rarely find them. They lie in wait where convoys must pass, and the shallow, wreck-strewn sea makes Asdic hard to use.",
      "On Christmas Eve 1944 the Belgian troopship Léopoldville and the British troopship Cheshire leave Southampton at 09:00 for Cherbourg. Léopoldville carries 2,223 soldiers of the U.S. 66th Infantry Division, rushed to France for the Battle of the Bulge. Your escorts are the destroyers Brilliant and Anthony and the frigates Hotham and Croix de Lorraine.",
      "Waiting submerged off Cherbourg is U-486 under Oberleutnant Gerhard Meyer. In the shallow Channel your Asdic will pick up old wrecks as well as U-boats: check echoes against the chart."
    ],
    escorts: [
      { n: "HMS Brilliant", c: "B-class destroyer", k: "destroyer", radar: 2, hfdf: true, hh: true, range: "short", fast: true },
      { n: "HMS Anthony", c: "A-class destroyer", k: "destroyer", radar: 2, hh: true, range: "short", fast: true },
      { n: "HMS Hotham", c: "Captain-class frigate", k: "frigate", radar: 2, hh: true, range: "medium", fast: false },
      { n: "Croix de Lorraine", c: "River-class frigate (Free French)", k: "frigate", radar: 2, hh: true, range: "medium" }
    ],
    uboats: [
      { n: "U-486", cdr: "Gerhard Meyer", type: "VIIC (snorkel)", fate: "Sank Léopoldville about 5 miles off Cherbourg at 17:54. Two days later she torpedoed the frigates HMS Capel (sunk) and HMS Affleck (wrecked). Sunk in April 1945 by the British submarine HMS Tapir." }
    ],
    contacts: [
      { leg: 0, kind: "lone", boats: ["U-486"], text: "U-486 is lying submerged off Cherbourg, watching through her periscope." }
    ],
    weather: { 0: "rough" },
    air: { bases: [
      { name: "Southern England", lon: -1.3, lat: 50.8, nm: 250, aircraft: "Coastal Command Wellingtons and Liberators" }
    ] },
    params: { intel: "limited", dcKill: 0.2, airSpot: 0.15, airKill: 0.05, snowflake: true, raspberry: false, gnat: true, snorkel: true, coastal: true },
    merchants: ships([
      "Léopoldville|Belgian|11509|Troopship with 2,223 U.S. soldiers; torpedoed by U-486 at 17:54 and sank at 20:40",
      "Cheshire|British|10552|Troopship"
    ]),
    history: { sunk: 1, grt: 11509, damaged: 0, uboatsSunk: 0, escortsLost: 0,
      text: "U-486 torpedoed Léopoldville about five miles from Cherbourg at 17:54. She took more than two hours to sink, but delays in calling for help from shore, confusion over orders, and the cold sea turned it into a disaster: about 763 American soldiers died. HMS Brilliant came alongside and took off hundreds of men. U-486 was not found. Two days later she sank the frigate HMS Capel and wrecked HMS Affleck. The story was kept secret for years." },
    lessons: [
      "The snorkel made U-boats very hard to find, but it also kept them slow and nearly blind. They sank few ships, but each loss could be terrible.",
      "In shallow coastal water, wrecks, tide noise and temperature layers confuse Asdic. Escorts had to compare every echo with the chart.",
      "Speed in the rescue matters as much as the escort: most of the soldiers died in the water, not in the explosion."
    ]
  });

  /* ======================================================================
     December 1944 — a mid-ocean HX convoy with Escort Group C-3
     ====================================================================== */
  B.SCENARIOS.push({
    id: "c3dec44", code: "HX (Dec 1944)", year: 1944, era: "December 1944 · Depth-finding sonar",
    title: "Escort Group C-3: an HX convoy to Liverpool",
    dates: "December 1944 (U-877 sunk 27 December)",
    from: "New York", to: "Liverpool",
    speed: "Fast convoy (about 9 knots)", fast: true, legs: 9, legDays: "about 1½ days",
    waypoints: [[-74, 40.5], [-66, 41.5], [-56, 43], [-46, 45], [-36.6, 46.4], [-28, 49], [-20, 52.5], [-12, 55], [-6.4, 55.3], [-3.4, 53.5]],
    summary: "The new Castle-class corvette HMCS St. Thomas carries Squid and Type 147B Asdic, which can measure a U-boat's depth. A new snorkel boat, U-877, is on her first patrol.",
    briefing: [
      "December 1944. Mid-ocean is now almost empty of U-boats, and Allied aircraft cover the whole route. But new snorkel boats still sail from Norway, and a convoy must still be guarded.",
      "Your Canadian escort group, C-3, includes HMCS St. Thomas, a Castle-class corvette commissioned in May 1944. She carries the two great late-war Asdic advances. Type 147B can measure a U-boat's depth, so for the first time a captain does not have to guess. And Squid is a three-barrelled mortar that throws heavy bombs ahead of the ship, with their depth set automatically from the Asdic.",
      "Out on the ocean is U-877, a big Type IXC/40 boat under Kapitänleutnant Eberhard Findeisen, on her first patrol. (Our sources do not record the convoy's number or the names of its merchant ships, so they are listed by type.)"
    ],
    escorts: [
      { n: "HMCS St. Thomas", c: "Castle-class corvette", k: "corvette", radar: 2, hfdf: true, squid: true, sonar: "147", range: "medium", group: "Escort Group C-3", note: "Squid and Type 147B depth-finding Asdic; Type 272 radar" },
      { n: "HMCS Sea Cliff", c: "River-class frigate", k: "frigate", radar: 2, hh: true, range: "long", group: "Escort Group C-3" }
    ],
    uboats: [
      { n: "U-877", cdr: "Eberhard Findeisen", type: "IXC/40 (snorkel)", fate: "On her first patrol; she sank no ships. Badly damaged by HMCS St. Thomas's Squid north-west of the Azores on 27 December 1944, she surfaced and her crew abandoned ship. All 56 men were rescued by St. Thomas and Sea Cliff." }
    ],
    contacts: [
      { leg: 4, kind: "lone", boats: ["U-877"], text: "A snorkel boat, U-877, is lying across the convoy's route north-west of the Azores." }
    ],
    weather: { 4: "rough" },
    air: { bases: [
      { name: "Newfoundland", lon: -54.6, lat: 48.95, nm: 1000, aircraft: "very-long-range Liberators of No. 10 Squadron RCAF" },
      { name: "The Azores", lon: -27.1, lat: 38.75, nm: 900, aircraft: "Fortresses and Liberators of RAF Coastal Command from the Azores" },
      { name: "Northern Ireland", lon: -6.6, lat: 55.5, nm: 1000, aircraft: "Liberators and Sunderlands of Coastal Command" }
    ] },
    params: { intel: "good", dcKill: 0.3, airSpot: 0.2, airKill: 0.12, snowflake: true, raspberry: true, gnat: true, foxer: true, snorkel: true },
    merchants: ships([].concat(unnamed(12, "Liberty ship", "American", 7176), unnamed(4, "T2 tanker", "American", 10448), unnamed(6, "British cargo ship", "British", 7100), unnamed(2, "Canadian Park ship", "Canadian", 7130))),
    history: { sunk: 0, grt: 0, damaged: 0, uboatsSunk: 1, escortsLost: 0,
      text: "No merchant ships were lost. On 27 December 1944 HMCS St. Thomas's Squid attack crippled U-877 north-west of the Azores. The U-boat came to the surface and her crew abandoned ship, and all 56 of them were rescued by St. Thomas and Sea Cliff. U-877 had sunk nothing. By this stage of the war, U-boats were sinking very few ships in mid-ocean, and each patrol was likely to be a boat's last." },
    lessons: [
      "Depth-finding Asdic and Squid took the guesswork out of an attack. Squid killed far more often than depth charges.",
      "Snorkel boats were hard to find, but they were also slow and nearly blind, and they sank few ships in the open ocean.",
      "By 1944 the convoy system, air cover and new weapons had made the North Atlantic deadly for U-boats."
    ]
  });

  // Put the scenarios in date order.
  var ORDER = ["sc7", "hx84", "hx112", "hg76", "sc107", "hx229", "ons5", "ons18", "wep3", "c3dec44"];
  B.SCENARIOS.sort(function (a, b) {
    var ia = ORDER.indexOf(a.id), ib = ORDER.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  /* ---------- technology and glossary ---------- */
  function tech(name) { return B.TECH.filter(function (t) { return t.name === name; })[0]; }
  var asdic = tech("Asdic (sonar)");
  if (asdic) asdic.text += " From 1944 the Type 147B set could also measure depth.";
  var radar = tech("Radar: Type 286, then Type 271");
  if (radar) radar.sim = "When a radar-fitted escort gets a night contact, you work the radar plot yourself: pick the U-boat's blip out of the convoy, other escorts and sea clutter, then chase her down.";
  var t5 = tech("Acoustic torpedo (Zaunkönig/T5)");
  if (t5) t5.sim = "In ONS 18 / ON 202 and later scenarios, an escort that charges a U-boat may be hit by a Gnat. From 1944 you can stream Foxer at dusk: fewer Gnat hits, but a noisier, less effective Asdic.";
  var sn = tech("Schnorchel and new U-boats");
  if (sn) sn.sim = "In the 1944 scenarios, U-boats stay submerged: radar and aircraft rarely find them, so the battle is fought with Asdic.";
  B.TECH.push(
    { year: "1939", side: "German", name: "Surface raiders", text: "Pocket battleships, cruisers and disguised merchant raiders hunt Allied shipping with guns. Admiral Scheer attacks convoy HX 84 in November 1940; the armed merchant cruiser Jervis Bay sacrifices herself to let the convoy scatter.", sim: "HX 84: decide whether Jervis Bay fights, whether the convoy scatters, and when to make smoke." },
    { year: "1939", side: "Allied", name: "Gun actions and starshell", text: "A U-boat forced to the surface can be fought with guns. At night escorts fire starshell (parachute flares) to see the target. Ramming usually sank the U-boat but could cripple the escort, so the Admiralty discouraged it. Until late 1942 a Type VII had an 88 mm deck gun to fire back with.", sim: "When depth charges, Hedgehog or Squid blow a U-boat to the surface, you fight the gun action yourself." },
    { year: "1941", side: "Allied", name: "Boarding and capture", text: "In May 1941 HMS Bulldog's boarding party seized U-110's Enigma machine and code books, and kept it secret. In August 1941 U-570 surrendered to an aircraft and became HMS Graph. In June 1944 a U.S. task group captured U-505 at sea.", sim: "If a U-boat's crew abandon ship, a boarding party may capture her. A capture makes later diversions more likely to work." },
    { year: "1942", side: "German", name: "Metox radar warning receiver", text: "A receiver fitted to U-boats from 1942 that picks up the 1.5 m signals of Allied metric radar (air ASV Mk II and the ships' Type 286), warning the U-boat to dive. It could not hear 10 cm radar like Type 271, which is one reason centimetric radar was such a breakthrough.", sim: "In 1942–43 scenarios, a U-boat chased by a Type 286 escort may hear it coming and dive." },
    { year: "1943", side: "Allied", name: "Squid and Type 147B Asdic", text: "Squid is a three-barrelled mortar that throws heavy bombs ahead of the ship. The Type 147B Asdic measures the U-boat's depth and sets the bombs' fuses automatically. First fitted in HMS Hadleigh Castle in 1943; HMS Loch Killin made the first Squid kill (U-333) on 31 July 1944.", sim: "Escorts with Type 147B show the U-boat's depth on the sonar plot. Escorts with Squid can fire it from 1,000 yards." },
    { year: "1943", side: "Allied", name: "Type 277 radar and creeping attacks", text: "The more powerful Type 277 radar (from 1943) could pick out even a snorkel or periscope. Captain Walker's “creeping attack” used two ships: one held the U-boat on Asdic from a distance and guided the other over her at slow speed, so the U-boat never heard the attack coming.", sim: "From 1943, an escort hunting a U-boat can call in a partner for a creeping attack." }
  );
  var yr = function (t) { return parseInt(t.year, 10); };
  B.TECH.sort(function (a, b) { return yr(a) - yr(b); });

  B.GLOSSARY.push(
    ["Armed merchant cruiser", "A passenger liner given old guns and used as a convoy escort early in the war. No match for a real warship."],
    ["Pocket battleship", "British name for German Deutschland-class ships such as Admiral Scheer: small, fast, with six 11-inch guns and a long range for raiding."],
    ["Scatter", "An order for every ship in a convoy to turn away and sail on alone at full speed. Useful against a surface raider, but deadly against U-boats and aircraft."],
    ["Starshell", "A shell that bursts high in the air and releases a flare on a parachute, lighting up the sea at night."],
    ["Ramming", "Driving an escort's bow into a surfaced U-boat. Effective but often crippled the escort."],
    ["Metox", "German radar warning receiver (from 1942) that detected 1.5 m Allied radar. It could not detect 10 cm radar."],
    ["Sea clutter", "Radar echoes from waves close to the ship, which come and go from sweep to sweep."],
    ["Squid", "Late-war ahead-throwing mortar: three heavy bombs, depth set automatically from the Type 147B Asdic."],
    ["Type 147B", "Asdic set (1943–44) that measured a U-boat's depth."],
    ["Schnorchel (snorkel)", "A breathing tube that let a U-boat run its diesels just under the surface."],
    ["Gnat", "Allied name for the German T5 Zaunkönig acoustic homing torpedo (1943)."],
    ["Foxer", "A noisemaker towed behind an escort to decoy Gnat torpedoes. It also drowned out the escort's own Asdic."],
    ["Creeping attack", "Walker's tactic: one escort holds Asdic contact from a distance and guides a second, slow and quiet, over the U-boat."]
  );
  B.GLOSSARY.sort(function (a, b) { return a[0].localeCompare(b[0]); });
  B.CONVOY_CODES.push(["WEP", "Cross-Channel convoys from England to France after the D-Day landings (1944–45)"]);
})();
