/* Battle of Britain Simulation — content from the teacher's handouts.
   Map coordinates are for the app's own schematic map (viewBox 0 0 660 790). */
window.BOB = {
  sectors: {
    A: { name: "Tangmere", poly: "120,490 125,495 300,515 295,540 300,800 0,800 0,705", label: [190, 590] },
    B: { name: "Kenley", poly: "300,515 330,500 340,540 385,800 300,800 295,540", label: [322, 610] },
    C: { name: "Biggin Hill", poly: "380,480 560,600 700,600 700,800 385,800 340,540 330,500", label: [440, 600] },
    D: { name: "Hornchurch", poly: "348,450 420,452 520,440 700,440 700,600 560,600 380,480", label: [520, 545] },
    E: { name: "North Weald", poly: "300,330 420,355 700,320 700,440 520,440 420,452 348,450 340,410", label: [488, 385] },
    F: { name: "Debden", poly: "300,330 420,280 660,150 700,150 700,320 420,355", label: [500, 275] },
    Z: { name: "Northolt", poly: "150,350 300,330 340,410 348,450 380,480 330,500 300,515 125,495 120,490", label: [225, 410] }
  },
  // Which sectors border each other (a Sector Station may also use squadrons from an adjacent sector).
  adjacent: {
    A: ["B", "Z"], B: ["A", "C", "Z"], C: ["B", "D", "Z"], D: ["C", "E", "Z"],
    E: ["D", "F", "Z"], F: ["E", "Z"], Z: ["A", "B", "C", "D", "E", "F"]
  },
  otherGroups: [
    { name: "12 Group", poly: "0,0 700,0 700,150 660,150 420,280 300,330 150,350 0,300", label: [170, 190] },
    { name: "10 Group", poly: "0,300 150,350 120,490 0,705", label: [52, 470] }
  ],
  land: "0,0 370,0 384,18 430,26 462,22 530,26 590,32 622,68 640,118 632,150 640,172 626,212 606,258 600,290 590,312 574,342 560,375 540,396 548,420 530,440 500,452 470,458 432,466 408,476 432,484 470,490 500,486 545,490 580,490 600,502 598,522 592,548 600,560 576,580 550,596 532,610 546,640 512,630 490,640 470,646 442,664 420,684 390,702 340,690 300,692 252,700 202,706 160,692 130,700 100,700 60,706 0,700",
  wight: [100, 745, 46, 17],
  france: "640,640 660,630 660,790 610,790 625,720",
  london: [325, 478, 40, 24],
  airfields: {
    "Tangmere": [215, 672], "Westhampnett": [190, 650], "Kenley": [312, 545], "Croydon": [326, 512],
    "Biggin Hill": [362, 537], "Gravesend": [398, 497], "Hornchurch": [378, 466], "North Weald": [356, 410],
    "Stapleford": [356, 433], "Debden": [372, 332], "Martlesham Heath": [548, 308], "Northolt": [262, 462],
    "Hendon": [298, 447]
  },
  places: [
    ["Castle Camps", 398, 316], ["Rochford", 482, 458], ["Beachy Head", 390, 702], ["Walton on Naze", 560, 375],
    ["Thames Estuary", 560, 470],
    ["Selsey Bill", 175, 700], ["Rye", 512, 630], ["Dover", 600, 560], ["Bawdsey", 600, 292]
  ],
  radarStations: [[280, 693], [420, 684], [510, 631], [598, 556], [500, 452], [600, 290], [630, 180], [560, 118], [462, 22], [150, 694]],
  // From the RAF Fighter Command Squadron Table handout (12–16 aircraft per squadron)
  squadrons: [
    ["A", "Tangmere", "No. 17 Sqn", "Hurricane"], ["A", "Tangmere", "No. 43 Sqn", "Hurricane"],
    ["A", "Tangmere", "No. 601 Sqn", "Hurricane"], ["A", "Westhampnett", "No. 602 Sqn", "Spitfire"],
    ["B", "Kenley", "No. 253 Sqn", "Hurricane"], ["B", "Kenley", "No. 501 Sqn", "Hurricane"],
    ["B", "Croydon", "No. 111 Sqn", "Hurricane"], ["B", "Croydon", "No. 605 Sqn", "Hurricane"],
    ["C", "Biggin Hill", "No. 72 Sqn", "Spitfire"], ["C", "Biggin Hill", "No. 92 Sqn", "Spitfire"],
    ["C", "Gravesend", "No. 66 Sqn", "Spitfire"],
    ["D", "Hornchurch", "No. 41 Sqn", "Spitfire"], ["D", "Hornchurch", "No. 222 Sqn", "Spitfire"],
    ["D", "Hornchurch", "No. 603 Sqn", "Spitfire"],
    ["E", "North Weald", "No. 249 Sqn", "Hurricane"], ["E", "Stapleford", "No. 46 Sqn", "Hurricane"],
    ["F", "Debden", "No. 17 Sqn", "Hurricane"], ["F", "Martlesham Heath", "No. 73 Sqn", "Hurricane"],
    ["Z", "Northolt", "No. 1 Sqn", "Hurricane"], ["Z", "Northolt", "No. 229 Sqn", "Hurricane"],
    ["Z", "Northolt", "No. 303 Sqn", "Hurricane"], ["Z", "Hendon", "No. 504 Sqn", "Hurricane"]
  ].map(function (r, i) { return { id: i, sector: r[0], airfield: r[1], name: r[2], type: r[3] }; }),

  factCats: { size: "Size", alt: "Altitude", loc: "Position", target: "Heading / target", type: "Aircraft type" },

  // Raid Information Cards
  cards: [
    {
      n: 1, aircraft: 50, enemyLabel: "50+ aircraft",
      radar: "Medium raid, 50+ aircraft, approaching the Thames Estuary at 10,000 ft.",
      observer: "Identifies aircraft as Do 17 bombers escorted by Bf 109 fighters.",
      facts: [
        { id: "size", cat: "size", src: "radar", text: "50+ aircraft (medium raid)" },
        { id: "alt", cat: "alt", src: "radar", text: "Altitude 10,000 ft" },
        { id: "loc", cat: "loc", src: "radar", text: "Approaching the Thames Estuary" },
        { id: "type", cat: "type", src: "observer", text: "Do 17 bombers escorted by Bf 109 fighters" }
      ],
      radarPlots: [[[690, 470], [560, 468]]],
      observerPlots: [[[540, 468], [470, 470]]],
      best: ["D"], ok: ["E", "Z", "C"],
      debrief: "The Thames Estuary was the Luftwaffe's main road to London. Hornchurch sector squadrons guarded it, with North Weald just to the north."
    },
    {
      n: 2, aircraft: 30, enemyLabel: "30+ aircraft",
      radar: "Small formation, high altitude (18,000 ft), detected over Castle Camps.",
      observer: "30+ He 111 bombers spotted over Rochford, heading west towards the London suburbs.",
      facts: [
        { id: "size1", cat: "size", src: "radar", text: "Small formation" },
        { id: "alt", cat: "alt", src: "radar", text: "High altitude: 18,000 ft" },
        { id: "loc1", cat: "loc", src: "radar", text: "Detected over Castle Camps" },
        { id: "size2", cat: "size", src: "observer", text: "30+ aircraft" },
        { id: "type", cat: "type", src: "observer", text: "He 111 bombers" },
        { id: "loc2", cat: "loc", src: "observer", text: "Spotted over Rochford" },
        { id: "target", cat: "target", src: "observer", text: "Heading towards the London suburbs" }
      ],
      radarPlots: [[[430, 300], [398, 318]]],
      observerPlots: [[[500, 450], [420, 470]]],
      best: ["D", "E"], ok: ["F", "Z", "C"],
      conflict: true,
      debrief: "Radar and the Observer Corps disagree here! Chain Home aerials pointed out to sea, so once raiders crossed the coast the Observer Corps did the tracking. Sorting out conflicting reports was exactly the Filter Room's job."
    },
    {
      n: 3, aircraft: 80, enemyLabel: "80+ aircraft",
      radar: "Large formation, 80+ aircraft, splitting into three even groups after crossing the coast near Beachy Head.",
      observer: "Identifies formation as a mix of bombers and fighters. One group heads north-northwest towards RAF Biggin Hill, another group heads north towards RAF Kenley, and the final group heads west towards Tangmere.",
      facts: [
        { id: "size", cat: "size", src: "radar", text: "80+ aircraft (large formation)" },
        { id: "split", cat: "size", src: "radar", text: "Splitting into three even groups" },
        { id: "loc", cat: "loc", src: "radar", text: "Crossed the coast near Beachy Head" },
        { id: "type", cat: "type", src: "observer", text: "Mix of bombers and fighters" },
        { id: "t1", cat: "target", src: "observer", text: "Group 1 heading for RAF Biggin Hill" },
        { id: "t2", cat: "target", src: "observer", text: "Group 2 heading for RAF Kenley" },
        { id: "t3", cat: "target", src: "observer", text: "Group 3 heading for RAF Tangmere" }
      ],
      radarPlots: [[[395, 785], [390, 712]]],
      observerPlots: [[[390, 700], [362, 548]], [[390, 700], [314, 556]], [[390, 700], [226, 670]]],
      best: ["A", "B", "C"], ok: ["Z"],
      debrief: "In mid-August 1940 the Luftwaffe attacked sector airfields such as Tangmere (16 August), Kenley and Biggin Hill (18 August, 'the Hardest Day'). Splitting a raid made the controllers' job much harder."
    },
    {
      n: 4, aircraft: 150, enemyLabel: "150+ aircraft",
      radar: "150+ aircraft detected at 15,000 ft, heading straight for RAF Biggin Hill.",
      observer: "Identifies a massive formation of German Bf 109 fighters.",
      facts: [
        { id: "size", cat: "size", src: "radar", text: "150+ aircraft" },
        { id: "alt", cat: "alt", src: "radar", text: "Altitude 15,000 ft" },
        { id: "target", cat: "target", src: "radar", text: "Heading straight for RAF Biggin Hill" },
        { id: "type", cat: "type", src: "observer", text: "Bf 109 fighters (no bombers reported)" }
      ],
      radarPlots: [[[560, 790], [505, 640]]],
      observerPlots: [[[505, 640], [370, 548]]],
      best: ["C"], ok: ["B", "D", "Z"],
      debrief: "Fighters on their own can't do much damage to an airfield. Large fighter 'sweeps' were often bait to lure the RAF into the air, so Air Vice-Marshal Keith Park told his controllers to save their squadrons for the bombers."
    },
    {
      n: 5, aircraft: 100, enemyLabel: "100+ aircraft",
      radar: "100+ aircraft detected, single formation, on course for North Weald after having crossed the coast near Walton on Naze.",
      observer: "Identifies aircraft as Do 17 and He 111 bombers escorted by Bf 109 fighters.",
      facts: [
        { id: "size", cat: "size", src: "radar", text: "100+ aircraft, single formation" },
        { id: "loc", cat: "loc", src: "radar", text: "Crossed the coast near Walton on Naze" },
        { id: "target", cat: "target", src: "radar", text: "On course for North Weald" },
        { id: "type", cat: "type", src: "observer", text: "Do 17 and He 111 bombers escorted by Bf 109 fighters" }
      ],
      radarPlots: [[[690, 385], [562, 378]]],
      observerPlots: [[[550, 380], [368, 412]]],
      best: ["E"], ok: ["D", "F", "Z"],
      debrief: "RAF North Weald was bombed on 24 August and again on 3 September 1940. Raids coming in over the Essex coast were the North Weald and Debden sectors' responsibility."
    }
  ],

  threatReasons: ["Large formation", "Bombers in the formation", "Heading for an airfield", "Heading for London",
    "Fighters only", "Reports conflict / unclear", "Small formation"],

  components: [
    { key: "radar", title: "Chain Home Radar", step: 1, role: false,
      text: "Radar stations on the southern and eastern coasts detect incoming Luftwaffe raids over the Channel and North Sea, giving early warning of distance, direction and rough size." },
    { key: "observer", title: "Observer Corps", step: 2, role: false,
      text: "Once raiders cross the coast, Observer Corps posts track them by sight and sound, reporting aircraft types, numbers and altitude that radar often missed." },
    { key: "hq", title: "Fighter Command HQ: Filter Room", step: "3–4", role: "Step 1",
      text: "Reports arrive by telephone at Bentley Priory. Plotters map each raid and the Filter Room sorts real threats from false ones, building one accurate picture of the attack." },
    { key: "group", title: "Group HQ (11 Group)", step: 5, role: "Step 2",
      text: "Takes the filtered picture and decides which Sector(s) must deal with each raid. It manages all the sectors and squadrons in its area." },
    { key: "sector", title: "Sector Stations", step: 6, role: "Step 3",
      text: "Sector controllers watch the tote board to see which squadrons are ready, decide which to scramble, and guide pilots to the enemy by radio." },
    { key: "squadron", title: "Fighter Squadrons", step: 6, role: "Step 4",
      text: "Based at airfields around England. When scrambled, pilots race to get airborne and are guided by the Sector Operations Room to intercept the raid." }
  ]
};
