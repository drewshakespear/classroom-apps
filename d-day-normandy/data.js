// D-Day & the Battle for Normandy: map features, plans and timeline.
// All positions are [longitude, latitude]. Times are the Allied clock (British Double Summer Time).
// Numbers are the figures most often given by the U.S. Army Center of Military History, the National WWII Museum,
// the Juno Beach Centre, the Imperial War Museums and the D-Day Story (Portsmouth). Where sources disagree we say "about".
window.DDAY = (() => {
  const SIDES = {
    us: { name: "United States", light: "#245fa8", dark: "#82b4f2" },
    uk: { name: "Britain", light: "#b3261e", dark: "#ff8a80" },
    ca: { name: "Canada", light: "#a35a00", dark: "#f2b25c" },
    fr: { name: "Free French", light: "#3d6b2f", dark: "#9ad08a" },
    al: { name: "Allied", light: "#4a3d8f", dark: "#b9a8f5" },
    de: { name: "Germany", light: "#3b3b3b", dark: "#c9c9c9" },
  };

  // Layers that can be switched on and off on the map
  const LAYERS = [
    { id: "beaches", name: "Landing beaches & assault divisions" },
    { id: "airborne", name: "Paratrooper & glider landings" },
    { id: "german", name: "German defenders" },
    { id: "allied", name: "Allied ports, routes & airfields" },
    { id: "plan", name: "Deception, harbors & supply" },
    { id: "front", name: "Ground held at midnight, D-Day" },
    { id: "flood", name: "Flooded areas (approx.)" },
    { id: "towns", name: "Towns & cities" },
    { id: "campaign", name: "Battle for Normandy (June–Aug)" },
  ];

  // Which layers each map tab shows
  const PRESETS = {
    overview: ["beaches", "airborne", "towns", "flood"],
    allied: ["beaches", "airborne", "allied", "plan", "towns"],
    german: ["german", "towns", "flood"],
    campaign: ["campaign", "towns", "front"],
  };

  // ---------------------------------------------------------------- beaches (lines come from map-data.js)
  const beaches = [
    {
      id: "utah", layer: "beaches", kind: "beach", side: "us", name: "Utah Beach", lon: -1.19, lat: 49.42, label: [-1.115, 49.44],
      sub: "U.S. VII Corps · 4th Infantry Division",
      facts: [
        ["H-Hour", "6:30 a.m."], ["Corps", "VII Corps (Maj. Gen. J. Lawton Collins)"],
        ["Assault division", "4th Infantry Division (Maj. Gen. Raymond O. Barton)"],
        ["First wave", "8th Infantry Regiment, with DD (swimming) tanks of the 70th Tank Battalion"],
        ["Naval force", "Force U (Rear Adm. Don P. Moon), sailing from Devon ports: Plymouth, Dartmouth, Salcombe, Brixham, Torquay"],
        ["German defenders", "709th Infantry Division"],
        ["Landed on D-Day", "about 23,000 men"], ["Casualties", "about 200 (the lightest of the five beaches)"],
      ],
      text: [
        "Utah was the westernmost beach, at the base of the Cotentin (Cherbourg) Peninsula. It was added to the plan so the Americans could capture the port of Cherbourg quickly.",
        "Strong currents and smoke from the bombardment pushed the landing craft about 2,000 yards (almost 2 km) south of their target. This turned out to be lucky: the defenses there were weaker. Brig. Gen. Theodore Roosevelt Jr., the only general to land with the first wave from the sea, walked the beach, checked the landmarks and decided to bring everyone ashore where they were. He is remembered for saying \"We'll start the war from right here!\" and received the Medal of Honor.",
        "Behind the beach the Germans had flooded the low fields. The only ways inland were four raised roads (causeways, called exits 1–4). The 101st Airborne had dropped during the night to seize the inland ends of those causeways.",
      ],
      know: "About six weeks earlier, during a rehearsal for Utah called Exercise Tiger (April 28, 1944), German E-boats attacked American landing ships off Slapton Sands in England. About 750 American soldiers and sailors were killed, more than died on Utah Beach itself on D-Day.",
    },
    {
      id: "omaha", layer: "beaches", kind: "beach", side: "us", name: "Omaha Beach", lon: -0.87, lat: 49.368, label: [-0.87, 49.41],
      sub: "U.S. V Corps · 1st and 29th Infantry Divisions",
      facts: [
        ["H-Hour", "6:30 a.m."], ["Corps", "V Corps (Maj. Gen. Leonard T. Gerow)"],
        ["Assault divisions", "1st Infantry Division \"Big Red One\" (Maj. Gen. Clarence R. Huebner), with the 116th Regiment of the 29th Infantry Division attached"],
        ["First wave", "116th Regimental Combat Team (west half), 16th Regimental Combat Team (east half), 2nd & 5th Ranger Battalions, DD tanks of the 741st & 743rd Tank Battalions, engineers"],
        ["Naval force", "Force O (Rear Adm. John L. Hall), from Portland, Weymouth and Poole"],
        ["German defenders", "352nd Infantry Division (plus part of the 716th)"],
        ["Landed on D-Day", "about 34,000 men"], ["Casualties", "about 2,400, the most of any beach"],
      ],
      text: [
        "Omaha was a curved beach about 5 miles (8 km) long, overlooked by bluffs 100–170 feet high. The only ways off the beach for vehicles were five small valleys, called \"draws,\" and the Germans had built their strongest positions around them.",
        "Almost everything went wrong at first. The heavy bombers dropped their bombs too far inland, the naval bombardment was short, most swimming tanks sank, and many landing craft drifted east of their assigned sectors. Soldiers came ashore into machine-gun, mortar and artillery fire with no cover except the beach obstacles and a bank of stones called the shingle.",
        "By mid-morning, small groups led by junior officers and sergeants began climbing the bluffs between the strongpoints. U.S. Navy destroyers sailed dangerously close to shore to fire at German positions. By nightfall the Americans held a strip of land about 1.5 miles (2.4 km) deep at its deepest.",
      ],
      know: "The German 352nd Infantry Division had moved up to the coast in March 1944. Allied intelligence did not confirm it until just before the invasion, and most of the assault troops expected to meet only the weaker 716th Division.",
      omaha: true,
    },
    {
      id: "gold", layer: "beaches", kind: "beach", side: "uk", name: "Gold Beach", lon: -0.57, lat: 49.34, label: [-0.57, 49.385],
      sub: "British XXX Corps · 50th (Northumbrian) Infantry Division",
      facts: [
        ["H-Hour", "7:25 a.m."], ["Corps", "XXX Corps (Lt. Gen. Gerard Bucknall)"],
        ["Assault division", "50th (Northumbrian) Infantry Division (Maj. Gen. Douglas Graham), 8th Armoured Brigade"],
        ["Also", "47 (Royal Marine) Commando, sent west to capture Port-en-Bessin and meet the Americans"],
        ["Naval force", "Force G, from Southampton and the Solent"],
        ["German defenders", "716th Infantry Division and part of the 352nd"],
        ["Landed on D-Day", "about 25,000 men"], ["Casualties", "about 1,000"],
      ],
      text: [
        "H-Hour on the British and Canadian beaches was about an hour later than on the American beaches, because low tide reaches the eastern beaches later.",
        "The British used specialized tanks of the 79th Armoured Division, nicknamed \"Hobart's Funnies\": tanks with flails to explode mines, tanks that laid bridges or carpet over soft sand, and tanks that fired heavy demolition charges at bunkers. They helped clear exits off the beach quickly.",
        "The fortified village of Le Hamel held out until the afternoon. By evening the division was near the outskirts of Bayeux and had linked up with the Canadians from Juno.",
      ],
      know: "Company Sergeant Major Stanley Hollis of the 6th Battalion, Green Howards, received the only Victoria Cross (Britain's highest award for bravery) given for actions on D-Day itself.",
    },
    {
      id: "juno", layer: "beaches", kind: "beach", side: "ca", name: "Juno Beach", lon: -0.44, lat: 49.335, label: [-0.44, 49.375],
      sub: "3rd Canadian Infantry Division (British I Corps)",
      facts: [
        ["H-Hour", "7:35–7:45 a.m. (landings delayed by rough seas)"], ["Corps", "British I Corps (Lt. Gen. John Crocker)"],
        ["Assault division", "3rd Canadian Infantry Division (Maj. Gen. Rod Keller), 2nd Canadian Armoured Brigade"],
        ["Also", "48 (Royal Marine) Commando at Saint-Aubin"],
        ["Naval force", "Force J, from Southampton and Portsmouth"],
        ["German defenders", "716th Infantry Division"],
        ["Landed on D-Day", "about 21,000 men"], ["Casualties", "about 1,000 Canadians, including more than 340 killed"],
      ],
      text: [
        "Offshore reefs and rough seas delayed the landings, so the tide had risen over many obstacles and landing craft struck mines. The first Canadian waves suffered heavily at Courseulles, Bernières and Saint-Aubin.",
        "Once off the beach the Canadians moved fast. By the end of the day some of their tanks had reached the Caen–Bayeux road, farther inland than any other Allied division on D-Day.",
        "From June 7 they faced the fanatical 12th SS Panzer Division \"Hitlerjugend.\" In the following days, soldiers of that division murdered more than 150 Canadian prisoners of war, a war crime.",
      ],
      know: "About 14,000 Canadians landed on Juno on D-Day, and about 450 more jumped with the British 6th Airborne Division. Every Canadian soldier in Normandy was a volunteer.",
    },
    {
      id: "sword", layer: "beaches", kind: "beach", side: "uk", name: "Sword Beach", lon: -0.29, lat: 49.29, label: [-0.27, 49.33],
      sub: "British I Corps · 3rd Infantry Division",
      facts: [
        ["H-Hour", "7:25 a.m."], ["Corps", "I Corps (Lt. Gen. John Crocker)"],
        ["Assault division", "3rd Infantry Division (Maj. Gen. Tom Rennie), 27th Armoured Brigade"],
        ["Also", "1st Special Service Brigade (Lord Lovat), including 177 Free French commandos under Commandant Philippe Kieffer"],
        ["Naval force", "Force S, from Portsmouth, Shoreham and Newhaven"],
        ["German defenders", "716th Infantry Division; 21st Panzer Division counterattacked in the afternoon"],
        ["Landed on D-Day", "about 29,000 men"], ["Casualties", "about 700–1,000"],
      ],
      text: [
        "Sword was the easternmost beach. The plan was ambitious: capture the city of Caen, about 9 miles (15 km) inland, on D-Day.",
        "Lord Lovat's commandos landed with piper Bill Millin playing the bagpipes, and marched inland to relieve the paratroopers holding the bridges over the Orne River and the Caen Canal. The Free French commandos of No. 4 Commando attacked German positions in Ouistreham, the first French troops to fight on French soil on D-Day.",
        "Crowded beaches slowed the advance, and in the late afternoon the 21st Panzer Division counterattacked. Some German tanks reached the coast in the gap between Sword and Juno before pulling back. Caen was not reached. It took until July to capture it.",
      ],
      know: "The Germans were never able to throw the invasion back into the sea, but Caen became the hinge of the whole Normandy battle: it was not fully captured until July 19–20, 1944.",
    },
  ];

  // ---------------------------------------------------------------- airborne
  const dz = (id, side, name, lon, lat, rx, ry, sub, facts, text, know) =>
    ({ id, layer: "airborne", kind: "dz", side, name, lon, lat, rx, ry, sub, facts, text, know });
  const airborne = [
    dz("dz-o", "us", "DZ O · 505th PIR", -1.333, 49.413, 0.018, 0.011, "82nd Airborne Division",
      [["Unit", "505th Parachute Infantry Regiment"], ["Division", "82nd Airborne (Maj. Gen. Matthew B. Ridgway)"], ["Dropped", "about 1:50–2:40 a.m."], ["Mission", "Capture Sainte-Mère-Église and the bridges over the Merderet River"]],
      ["The 505th had the most accurate drop of any American regiment that night: many of its men landed on or near the drop zone northwest of Sainte-Mère-Église."],
      "The 82nd Airborne flew from airfields in the English Midlands, north of this map."),
    dz("dz-t", "us", "DZ T · 507th PIR", -1.375, 49.428, 0.018, 0.011, "82nd Airborne Division",
      [["Unit", "507th Parachute Infantry Regiment"], ["Division", "82nd Airborne"], ["Mission", "Hold the west bank of the Merderet near Amfreville"]],
      ["Many men of the 507th landed in the flooded marshes along the Merderet River. Weighed down by up to 100 pounds of equipment, some drowned in water only a few feet deep. Others were scattered for miles and fought in small groups for days."],
      "German flooding of the Merderet and Douve valleys was much wider than Allied aerial photos showed, because tall grass hid the water."),
    dz("dz-n82", "us", "DZ N · 508th PIR", -1.37, 49.385, 0.018, 0.011, "82nd Airborne Division",
      [["Unit", "508th Parachute Infantry Regiment"], ["Division", "82nd Airborne"], ["Mission", "Seize crossings over the Douve River west of the Merderet"]],
      ["The 508th was badly scattered. Its drop zone was close to the headquarters of the German 91st Air Landing Division, and the area was full of German troops."],
      "The German commander of the 91st Air Landing Division, Generalleutnant Wilhelm Falley, was killed near Picauville by American paratroopers early on D-Day as he hurried back from a war game."),
    dz("dz-a", "us", "DZ A · 502nd PIR", -1.275, 49.425, 0.018, 0.011, "101st Airborne Division",
      [["Unit", "502nd Parachute Infantry Regiment"], ["Division", "101st Airborne (Maj. Gen. Maxwell D. Taylor)"], ["Dropped", "about 12:50–1:40 a.m."], ["Mission", "Seize the inland ends of Utah's northern exits (3 and 4) and a coastal battery"]],
      ["The 101st was dropped to open the way inland from Utah Beach. Many of its men were scattered, but small groups still seized the exits from Utah before the 4th Infantry Division arrived."],
      "On the evening of June 5, General Eisenhower visited men of the 502nd at Greenham Common airfield. A famous photograph shows him talking with Lt. Wallace Strobel and his paratroopers."),
    dz("dz-c", "us", "DZ C · 506th PIR", -1.255, 49.383, 0.018, 0.011, "101st Airborne Division",
      [["Unit", "506th Parachute Infantry Regiment"], ["Division", "101st Airborne"], ["Mission", "Seize Utah's southern exits (1 and 2)"]],
      ["Near Sainte-Marie-du-Mont, Lt. Richard Winters led a small group of Easy Company, 506th, in an attack on German guns at Brécourt Manor that were firing on Utah Beach. The action is still taught at West Point as an example of small-unit tactics."],
      "Easy Company's story was later told in the book and TV series Band of Brothers."),
    dz("dz-d", "us", "DZ D · 501st PIR", -1.262, 49.338, 0.018, 0.011, "101st Airborne Division",
      [["Unit", "501st Parachute Infantry Regiment (with 3rd Bn, 506th)"], ["Division", "101st Airborne"], ["Mission", "Seize the La Barquette lock and bridges over the Douve River toward Carentan"]],
      ["Capturing the Douve crossings would protect the south flank of Utah and open the road to Carentan, where the Utah and Omaha forces would join up. The Germans had zeroed their guns on this drop zone, and the men landing here suffered heavily."],
      "Carentan was captured by the 101st Airborne on June 12, finally linking Utah and Omaha."),
    { id: "lz-e", layer: "airborne", kind: "lz", side: "us", name: "LZ E · Gliders (Operation Chicago)", lon: -1.27, lat: 49.365,
      sub: "101st Airborne Division",
      facts: [["Landed", "about 4:00 a.m."], ["Gliders", "52 Waco gliders with anti-tank guns, jeeps and medical teams"]],
      text: ["Gliders carried heavy equipment that could not be dropped by parachute. Landing at night in small Norman fields lined with tall hedgerows and German anti-glider poles (\"Rommel's asparagus\") was extremely dangerous."],
      know: "Brig. Gen. Don Pratt, the 101st's assistant division commander, was killed when his glider crashed. He was the highest-ranking American killed on D-Day." },
    { id: "ste-mere", layer: "airborne", kind: "objective", side: "us", name: "Sainte-Mère-Église", lon: -1.3167, lat: 49.4083, sub: "Captured about 4:30 a.m. by 3rd Bn, 505th PIR",
      facts: [["Captured by", "3rd Battalion, 505th PIR (Lt. Col. Edward Krause)"], ["When", "about 4:30 a.m., June 6"], ["Why it mattered", "Crossroads of the main road from Cherbourg to Carentan"]],
      text: ["Some paratroopers landed in the middle of the town while a house fire was burning and German soldiers were in the square. Several were shot before reaching the ground. Hours later the 505th captured the town, often called the first town in France liberated on D-Day.", "The Germans counterattacked the next day, and the 82nd held on until tanks from Utah arrived."],
      know: "Paratrooper John Steele's parachute caught on the church steeple, where he hung for about two hours pretending to be dead. A dummy paratrooper hangs from the steeple today in his memory." },
    { id: "la-fiere", layer: "airborne", kind: "objective", side: "us", name: "La Fière causeway", lon: -1.366, lat: 49.4097, sub: "82nd Airborne, June 6–9",
      facts: [["Fought for by", "505th, 507th and 325th Glider Infantry Regiments"], ["Dates", "June 6–9, 1944"]],
      text: ["A narrow stone bridge and causeway across the flooded Merderet River. For three days the 82nd Airborne fought German tanks and infantry for it, then made a costly charge across it on June 9 to link up with paratroopers cut off on the west bank."],
      know: "The 82nd Airborne's fight here was one of the hardest small battles of the Normandy campaign." },
    { id: "brecourt", layer: "airborne", kind: "objective", side: "us", name: "Brécourt Manor", lon: -1.235, lat: 49.385, sub: "Easy Company, 506th PIR",
      facts: [["Led by", "1st Lt. Richard Winters"], ["Men", "about a dozen paratroopers"], ["Result", "German guns firing on Utah's exits put out of action"]],
      text: ["A small group of paratroopers attacked a battery of four German 105 mm guns hidden along a hedgerow that were shelling the causeways from Utah Beach."],
      know: "Winters received the Distinguished Service Cross for this attack." },
    { id: "pegasus", layer: "airborne", kind: "objective", side: "uk", name: "Pegasus Bridge & Horsa Bridge", lon: -0.27, lat: 49.2425,
      sub: "Captured 12:16 a.m., the first action of D-Day",
      facts: [["Unit", "D Company, 2nd Battalion, Oxfordshire & Buckinghamshire Light Infantry (Maj. John Howard)"], ["Gliders", "6 Horsa gliders from Tarrant Rushton, Dorset"], ["Landed", "about 12:16 a.m., June 6"], ["Code words for success", "\"Ham and Jam\""]],
      text: ["Three gliders landed only yards from the bridge over the Caen Canal at Bénouville, and the soldiers captured it in about ten minutes. Two other gliders captured the bridge over the Orne River nearby; one landed miles away.", "Holding these bridges kept the Germans from moving east–west across the rivers to attack Sword Beach, and let the British reinforce the paratroopers east of the Orne. Lord Lovat's commandos arrived from Sword in the early afternoon."],
      know: "The canal bridge was renamed Pegasus Bridge after the winged horse badge of the British airborne forces. Lt. Den Brotheridge, killed in the attack, is often named as the first Allied soldier killed by enemy fire on D-Day." },
    { id: "merville", layer: "airborne", kind: "objective", side: "uk", name: "Merville Battery", lon: -0.1964, lat: 49.2697, sub: "9th Parachute Battalion",
      facts: [["Unit", "9th Parachute Battalion (Lt. Col. Terence Otway)"], ["Men", "only about 150 of 600 reached the meeting point"], ["Captured", "before dawn, about 5:00 a.m."]],
      text: ["Allied planners believed this battery's concrete casemates held heavy guns that could fire on Sword Beach. Otway's battalion was badly scattered, lost most of its heavy equipment and attacked with a quarter of its men. They took the battery in a fierce fight with heavy losses.", "The guns turned out to be smaller (about 100 mm) than feared."],
      know: "Today one of the casemates is a museum, with a C-47 Dakota aircraft displayed beside it." },
    dz("dz-n", "uk", "DZ N · 5th Parachute Brigade", -0.248, 49.237, 0.016, 0.01, "British 6th Airborne Division",
      [["Unit", "5th Parachute Brigade"], ["Division", "6th Airborne (Maj. Gen. Richard Gale)"], ["Dropped", "about 12:50 a.m."], ["Mission", "Reinforce the bridges and hold the high ground around Ranville"]],
      ["The 6th Airborne's job was to protect the eastern (left) flank of the whole invasion: hold the Orne bridges, destroy the bridges over the Dives River, and silence the Merville Battery."],
      "Ranville is often called the first village in France liberated on D-Day."),
    dz("dz-v", "uk", "DZ V · 3rd Parachute Brigade", -0.18, 49.258, 0.016, 0.01, "British 6th Airborne Division (incl. 1st Canadian Parachute Battalion)",
      [["Units", "9th Parachute Battalion, 1st Canadian Parachute Battalion"], ["Mission", "Merville Battery; destroy bridges over the Dives at Varaville and Robehomme"]],
      ["The 1st Canadian Parachute Battalion jumped with the British. Despite a scattered drop, Canadian and British engineers and paratroopers blew the bridges over the Dives River to slow German reinforcements coming from the east."],
      "The Germans had also flooded the Dives valley, and many paratroopers landed in water."),
    dz("dz-k", "uk", "DZ K · 8th Parachute Battalion", -0.232, 49.19, 0.014, 0.009, "British 6th Airborne Division",
      [["Unit", "8th Parachute Battalion"], ["Mission", "Destroy the Dives bridges at Troarn and Bures"]],
      ["Royal Engineers raced a jeep and trailer full of explosives through the German-held town of Troarn under fire to blow the bridge."],
      "Major Tim Roseveare's jeep ride through Troarn is one of the legendary stories of D-Day."),
    { id: "mallard", layer: "airborne", kind: "lz", side: "uk", name: "Operation Mallard gliders", lon: -0.268, lat: 49.225, sub: "6th Airlanding Brigade, about 9:00 p.m.",
      facts: [["Landed", "about 9:00 p.m., June 6"], ["Gliders", "about 250"]],
      text: ["In the evening, hundreds of gliders brought the 6th Airlanding Brigade with light tanks and guns to reinforce the bridgehead east of the Orne."],
      know: "German tanks of the 21st Panzer Division were near the coast when the glider fleet flew overhead; the sight helped convince them to pull back." },
  ];

  // ---------------------------------------------------------------- German forces
  const div = (id, name, lon, lat, sub, facts, text, know, extra) =>
    Object.assign({ id, layer: "german", kind: "division", side: "de", name, lon, lat, sub, facts, text, know }, extra || {});
  const german = [
    div("de-709", "709th Infantry Division", -1.47, 49.57, "Defended the east coast of the Cotentin and Cherbourg",
      [["Commander", "Generalleutnant Karl-Wilhelm von Schlieben"], ["Type", "Static (bodenständig) coastal division"], ["Faced", "Utah Beach, U.S. airborne"]],
      ["A \"static\" division with little transport, made up partly of older men and of Ostlegionen: soldiers recruited (often under pressure) from Soviet prisoners of war. Its strongpoint at Utah was quickly overrun.", "Von Schlieben later commanded the defense of Cherbourg and surrendered on June 26."]),
    div("de-243", "243rd Infantry Division", -1.66, 49.27, "West coast of the Cotentin",
      [["Commander", "Generalleutnant Heinz Hellmich"], ["Faced", "U.S. VII Corps as it cut across the peninsula"]],
      ["Guarded the western coast of the Cotentin Peninsula, away from the landing beaches. It was drawn into the fighting against the U.S. advance on Cherbourg."]),
    div("de-91", "91st Air Landing Division", -1.5, 49.42, "Center of the Cotentin, where the 82nd dropped",
      [["Commander", "Generalleutnant Wilhelm Falley (killed June 6)"], ["Faced", "82nd and 101st Airborne"]],
      ["Moved into Normandy in May 1944, specifically to defend against airborne landings. Allied planners learned of it late and shifted the 82nd Airborne's drop zones east to avoid it."]),
    div("de-6fj", "6th Parachute Regiment", -1.3, 49.24, "Near Carentan",
      [["Commander", "Major Friedrich von der Heydte"], ["Type", "German paratroopers (Fallschirmjäger), well-trained young soldiers"]],
      ["Fought the 101st Airborne around Carentan, including the battle for Carentan (June 10–12) and the German counterattack at \"Bloody Gulch\" (June 13)."]),
    div("de-352", "352nd Infantry Division", -0.88, 49.25, "Defended Omaha and part of Gold",
      [["Commander", "Generalleutnant Dietrich Kraiss"], ["Type", "Field (attack) infantry division with veteran officers and NCOs from the Eastern Front"], ["Moved to the coast", "March 1944"]],
      ["The best German division on the invasion coast. Its arrival doubled the strength of the defense at Omaha. Its reserve was sent chasing reported paratroopers (actually dummies dropped as a deception) early on June 6, so it was out of position when the landings began."],
      "Its soldiers fought for Saint-Lô until mid-July, and the division was nearly destroyed."),
    div("de-716", "716th Infantry Division", -0.47, 49.24, "Defended Gold, Juno and Sword",
      [["Commander", "Generalleutnant Wilhelm Richter"], ["Type", "Static coastal division, including Ostlegionen battalions"]],
      ["Spread thinly along the coast from the Orne to Gold. It was shattered on D-Day, though some strongpoints held out for hours, and the radar station at Douvres held until June 17."]),
    div("de-21pz", "21st Panzer Division", -0.3, 49.12, "The only panzer division near the beaches",
      [["Commander", "Generalmajor Edgar Feuchtinger"], ["Tanks", "about 120 (mostly Panzer IVs) plus assault guns"], ["Attacked", "late afternoon, June 6"]],
      ["It could have hit the beaches within hours, but conflicting orders, the absence of its commanders and Allied air attacks delayed it. Its tanks were first sent east of the Orne against the paratroopers, then turned around. In the late afternoon it counterattacked toward the coast; one battle group reached the sea between Sword and Juno, then withdrew.", "It was the only German armored attack against the beaches on D-Day."],
      "Feuchtinger was away from his headquarters when the invasion began."),
    div("de-12ss", "12th SS Panzer Division \"Hitlerjugend\"", 0.75, 49.02, "Panzer reserve (released by Hitler only on the afternoon of June 6)",
      [["Commander", "SS-Brigadeführer Fritz Witt"], ["Soldiers", "mostly 17–18 years old, led by veterans"], ["Arrived", "fighting the Canadians west of Caen from June 7"]],
      ["Part of the armored reserve controlled by Hitler's headquarters (OKW). It could not move until Hitler approved, which came only in the afternoon of D-Day. Moving in daylight under Allied air attack delayed it further.", "Its soldiers murdered Canadian prisoners of war in the days after D-Day."]),
    div("de-pl", "Panzer Lehr Division", 1.0, 48.48, "Panzer reserve, about 90 miles from the beaches",
      [["Commander", "Generalleutnant Fritz Bayerlein"], ["Equipment", "one of the best-equipped German armored divisions"]],
      ["Also held in Hitler's reserve. Ordered forward on the afternoon of D-Day, it had to drive through constant Allied fighter-bomber attacks and lost many vehicles before reaching the front."],
      "Bayerlein called the road to Normandy a \"fighter-bomber racecourse.\""),
    div("de-711", "711th Infantry Division", 0.1, 49.27, "Coast east of the Dives River",
      [["Faced", "British 6th Airborne"]], ["Part of the Fifteenth Army; it held the coast between the Dives and the Seine and fought the British paratroopers on the eastern flank."]),
    { id: "atlantic-wall", layer: "german", kind: "wall", side: "de", name: "The Atlantic Wall", lon: 0.2, lat: 49.7, sub: "Coastal fortifications from Norway to Spain",
      facts: [["Ordered", "1942 (Hitler's Directive No. 40); strengthened from late 1943 under Rommel"], ["Built by", "Organisation Todt, using German workers and forced laborers from occupied countries"], ["Strongest at", "the ports and the Pas-de-Calais"]],
      text: ["Germany's propaganda called it an unbreakable wall, but in 1944 it was far from finished. In Normandy it was a thin chain of strongpoints, bunkers, batteries and beach obstacles, with few troops behind it.", "Rommel believed the wall had to stop the invasion at the water's edge. Between January and June 1944 he had millions of mines laid and hundreds of thousands of beach obstacles built.", "The dark line on the map marks the occupied coast. Click Omaha Beach to see what the wall looked like up close."] },
    { id: "de-15", layer: "german", kind: "army", side: "de", name: "Fifteenth Army", lon: 1.95, lat: 50.55, sub: "The strongest German army in France, waiting at the Pas-de-Calais",
      facts: [["Commander", "Generaloberst Hans von Salmuth"], ["Why here", "Germans expected the invasion where the Channel is narrowest"]],
      text: ["Hitler and most German generals believed the main invasion would come here, at the shortest crossing from Dover (about 20 miles), close to the V-1 launch sites and on the most direct route to Germany.", "Because of the Allied deception plan (Operation Fortitude), much of the Fifteenth Army stayed here for weeks after D-Day, waiting for a second invasion that never came."],
      know: "Even in July, Hitler believed General Patton's (imaginary) First U.S. Army Group would still land at the Pas-de-Calais." },
    { id: "rommel-hq", layer: "german", kind: "hq", side: "de", name: "Army Group B HQ (Rommel)", lon: 1.63, lat: 49.08, sub: "Château de La Roche-Guyon",
      facts: [["Commander", "Field Marshal Erwin Rommel"], ["Controlled", "Seventh Army (Normandy & Brittany) and Fifteenth Army (Pas-de-Calais & Belgium)"], ["Where was Rommel on D-Day?", "At home in Germany, for his wife's birthday on June 6"]],
      text: ["Rommel, famous as the \"Desert Fox\" from North Africa, took over the defense of the coast in early 1944. He believed the invasion had to be defeated on the beaches in the first hours, before the Allies could bring their air power and numbers to bear.", "Weather forecasts said storms would make a landing impossible in early June, so he drove home to Germany on June 4. He hurried back on June 6 but did not reach his headquarters until that evening."],
      quote: ["The first twenty-four hours of the invasion will be decisive... for the Allies, as well as Germany, it will be the longest day.", "Rommel, as recalled by his aide Hellmuth Lang, April 1944"] },
    { id: "obwest", layer: "german", kind: "hq", side: "de", name: "OB West HQ (von Rundstedt)", lon: 2.09, lat: 48.9, sub: "Saint-Germain-en-Laye, near Paris",
      facts: [["Commander", "Field Marshal Gerd von Rundstedt"], ["Role", "Commander-in-Chief of all German forces in the West"]],
      text: ["Von Rundstedt thought stopping an invasion at the water's edge was impossible against Allied naval guns. Along with General Leo Geyr von Schweppenburg (Panzer Group West), he wanted the panzer divisions held together far inland, to destroy the Allies in one great counterattack after they landed.", "Hitler's compromise satisfied no one: the panzers were split up, and the most important ones could move only with his personal permission."] },
    { id: "lxxxiv", layer: "german", kind: "hq", side: "de", name: "LXXXIV Corps HQ", lon: -1.09, lat: 49.116, sub: "Saint-Lô · General Erich Marcks",
      facts: [["Commander", "General der Artillerie Erich Marcks"], ["Controlled", "All German divisions on the invasion coast from the Orne to Brittany"]],
      text: ["Marcks's headquarters received the first reports of paratroopers around 1:00–2:00 a.m. Many senior officers were away at a war game in Rennes that morning, which slowed the German response."],
      know: "Marcks was killed by an Allied fighter-bomber on June 12." },
    { id: "pointe-du-hoc", layer: "german", kind: "battery", side: "de", name: "Pointe du Hoc", lon: -0.9886, lat: 49.3963, sub: "Coastal battery · 2nd Ranger Battalion",
      facts: [["Guns", "six French-made 155 mm guns (range about 12 miles)"], ["Attacked by", "Companies D, E and F, 2nd Ranger Battalion (Lt. Col. James Earl Rudder), about 225 men"], ["Landed", "about 7:10 a.m. (40 minutes late)"], ["Relieved", "June 8"]],
      text: ["Planners feared these guns could hit both Omaha and Utah beaches and the transport ships offshore. The Rangers climbed 100-foot cliffs with rocket-fired grappling hooks, rope ladders and extension ladders borrowed from the London Fire Brigade, while Germans fired down and dropped grenades.", "At the top they found the gun positions empty: the guns had been moved inland. A patrol led by Sgt. Leonard Lomell and Sgt. Jack Kuhn found them about a mile away, ready to fire, and destroyed them with thermite grenades.", "The Rangers then held off German counterattacks for two days. By the time they were relieved, only about 90 of them could still fight."],
      know: "The ground at Pointe du Hoc is still covered with huge bomb and shell craters, preserved as an American memorial." },
    { id: "longues", layer: "german", kind: "battery", side: "de", name: "Longues-sur-Mer battery", lon: -0.693, lat: 49.343, sub: "Four 150 mm naval guns between Omaha and Gold",
      facts: [["Guns", "four 150 mm naval guns in concrete casemates"], ["Fought", "a gun duel with Allied warships, including HMS Ajax and the French cruiser Georges Leygues"]],
      text: ["The battery fired on the Allied fleet early on D-Day until Allied cruisers knocked it out. Its crew surrendered to British troops on June 7."],
      know: "It is the only German coastal battery in Normandy that still has its original guns." },
    { id: "crisbecq", layer: "german", kind: "battery", side: "de", name: "Crisbecq (Marcouf) battery", lon: -1.2893, lat: 49.4864, sub: "Heavy guns north of Utah",
      facts: [["Guns", "210 mm Skoda guns"], ["Captured", "June 12"]],
      text: ["Fired on the ships off Utah Beach on D-Day, and held out against American attacks for six days."] },
    { id: "douvres", layer: "german", kind: "battery", side: "de", name: "Douvres radar station", lon: -0.39, lat: 49.29, sub: "Luftwaffe radar strongpoint",
      facts: [["Held until", "June 17, 1944"]],
      text: ["A heavily fortified radar station behind Juno Beach. Allied jamming and bombing had blinded most German coastal radars before D-Day. Its garrison held out for eleven days behind the beaches."] },
  ];

  // ---------------------------------------------------------------- Allied plan features
  const port = (id, name, lon, lat, forces, text) =>
    ({ id, layer: "allied", kind: "port", side: "al", name, lon, lat, sub: forces, facts: [["Invasion forces", forces]], text: [text] });
  const allied = [
    port("p-falmouth", "Falmouth & Fowey", -4.85, 50.2, "Force B (Omaha follow-up)", "The westernmost ports. Follow-up troops for Omaha sailed from here."),
    port("p-plymouth", "Plymouth", -4.14, 50.37, "Force U (Utah) & Force B", "A major U.S. Navy base. Many of the troops and ships for Utah left from Plymouth and nearby Devon harbors."),
    port("p-dartmouth", "Dartmouth, Brixham & Torquay", -3.55, 50.4, "Force U (Utah)", "Small Devon harbors crowded with landing craft for the 4th Infantry Division. Nearby Slapton Sands was used for rehearsals because it looked like Utah Beach."),
    port("p-portland", "Portland & Weymouth", -2.45, 50.58, "Force O (Omaha)", "The 1st Infantry Division and the 116th Regiment of the 29th Division sailed for Omaha from here and from Poole."),
    port("p-poole", "Poole", -1.98, 50.71, "Force O (Omaha)", "Poole Harbour held many of the smaller landing craft for Omaha."),
    port("p-southampton", "Southampton & the Solent", -1.4, 50.88, "Force G (Gold) & Force J (Juno)", "The busiest invasion port. The British 50th Division and the 3rd Canadian Division loaded here."),
    port("p-portsmouth", "Portsmouth", -1.09, 50.8, "Force S (Sword) & Force J", "Home of the Royal Navy. Admiral Ramsay, commander of the naval invasion (Operation Neptune), had his headquarters nearby at Southwick House."),
    port("p-newhaven", "Shoreham & Newhaven", -0.12, 50.81, "Force S (Sword)", "Part of the British 3rd Division and commandos sailed from these Sussex ports."),
    { id: "southwick", layer: "allied", kind: "hq", side: "al", name: "Southwick House", lon: -1.11, lat: 50.87, sub: "Eisenhower's advance headquarters",
      facts: [["Decision", "Early on June 5, Eisenhower gave the order to invade on June 6"], ["Weather advice", "Group Captain James Stagg, chief meteorologist"]],
      text: ["The invasion was planned for June 5, but a storm forced Eisenhower to postpone it by one day. Stagg's team predicted a short break in the weather for June 6. If Eisenhower waited, the next possible dates with the right tides and moonlight were two weeks away.", "Around 4:15 a.m. on June 5 Eisenhower made his decision, reported in several versions, most often as \"OK, let's go.\""],
      quote: ["Our landings in the Cherbourg-Havre area have failed to gain a satisfactory foothold and I have withdrawn the troops... If any blame or fault attaches to the attempt it is mine alone.", "Note Eisenhower wrote in case the invasion failed (he mistakenly dated it July 5)"] },
    { id: "area-z", layer: "allied", kind: "point", side: "al", name: "Area Z: \"Piccadilly Circus\"", lon: -1.05, lat: 50.42, sub: "The fleet's meeting point, southeast of the Isle of Wight",
      facts: [["Ships in the invasion fleet", "about 7,000, including about 1,200 warships and 4,100 landing ships and craft"], ["Navies", "mostly British, American and Canadian, plus Free French, Norwegian, Polish, Dutch, Greek and others"]],
      text: ["Ships from all along the south coast of England met here on June 5, then turned south through \"the Spout\": ten channels cleared of mines by minesweepers, two for each beach.", "Troops climbed down nets into landing craft in the transport areas about 11 miles off the American beaches (closer off the British beaches), then rode in through rough seas for up to three hours. Many were seasick."] },
    { id: "af-tarrant", layer: "allied", kind: "airfield", side: "uk", name: "RAF Tarrant Rushton", lon: -2.08, lat: 50.85, sub: "Gliders for Pegasus Bridge took off here",
      facts: [["Took off", "about 10:56 p.m., June 5"]], text: ["The six Horsa gliders of Major Howard's coup-de-main force were towed by Halifax bombers from here, and released over the French coast."] },
    { id: "af-harwell", layer: "allied", kind: "airfield", side: "uk", name: "RAF Harwell", lon: -1.3, lat: 51.6, sub: "British 6th Airborne pathfinders",
      facts: [["Units", "Pathfinders and paratroopers of the 6th Airborne Division"]], text: ["Several airfields in Oxfordshire, Wiltshire and Gloucestershire launched the British 6th Airborne Division (Operation Tonga)."] },
    { id: "af-greenham", layer: "allied", kind: "airfield", side: "us", name: "Greenham Common", lon: -1.28, lat: 51.38, sub: "502nd PIR, 101st Airborne",
      facts: [["Visit", "Eisenhower talked with paratroopers here on the evening of June 5"]], text: ["About 13,000 American paratroopers flew to Normandy in more than 800 C-47 transport planes from airfields across southern and central England."] },
    { id: "af-upottery", layer: "allied", kind: "airfield", side: "us", name: "Upottery", lon: -3.16, lat: 50.88, sub: "506th PIR, 101st Airborne",
      facts: [["Units", "506th PIR, including Easy Company"]], text: ["The C-47s flew southwest over the Channel, passed the German-held Channel Islands, and crossed the Cotentin Peninsula from west to east toward their drop zones."] },
    { id: "us-air-route", layer: "allied", kind: "route", side: "us", name: "U.S. troop-carrier route (approx.)", line: [[-2.6, 50.55], [-2.75, 49.75], [-2.4, 49.35], [-1.85, 49.38], [-1.33, 49.4], [-1.15, 49.47], [-1.4, 50.1]],
      sub: "About 13,000 paratroopers in more than 800 C-47s",
      facts: [["Crossed the coast", "west coast of the Cotentin, about 1:00–2:00 a.m."]],
      text: ["To avoid the guns of the invasion fleet, the C-47s flew around the Cotentin Peninsula and crossed it from the west. Over the coast they flew into a thick cloud bank and then German anti-aircraft fire. Formations broke apart and many pilots dropped their paratroopers miles from the drop zones, some too low or too fast.", "Being scattered had one advantage: German commanders received reports of paratroopers everywhere and could not tell where the main attack was."] },
    { id: "uk-air-route", layer: "allied", kind: "route", side: "uk", name: "British airborne route (approx.)", line: [[-0.78, 50.73], [-0.45, 49.9], [-0.22, 49.32], [-0.22, 49.24]],
      sub: "6th Airborne Division (Operation Tonga)", facts: [["Dropped", "from about 12:50 a.m."]], text: ["The British paratroopers and gliders flew almost straight south from England to the area between the Orne and Dives rivers, the eastern flank of the invasion."] },
    { id: "spout", layer: "allied", kind: "route", side: "al", name: "\"The Spout\": swept channels", line: [[-1.05, 50.42], [-1.0, 49.95]],
      branches: [[[-1.0, 49.95], [-1.13, 49.55]], [[-1.0, 49.95], [-0.88, 49.52]], [[-1.0, 49.95], [-0.6, 49.45]], [[-1.0, 49.95], [-0.45, 49.43]], [[-1.0, 49.95], [-0.28, 49.4]]],
      sub: "Ten mine-free lanes from Area Z to the beaches", facts: [["Minesweepers", "more than 250"]],
      text: ["Minesweepers cleared ten lanes through German minefields in the night. The fleet followed them south to the transport areas off each beach. The lines here are approximate."] },
    { id: "fusag", layer: "plan", kind: "deception", side: "al", name: "Operation Fortitude: the fake army", lon: 1.0, lat: 51.2, sub: "\"First U.S. Army Group\" (FUSAG) under General Patton",
      facts: [["Commander (on paper)", "Lt. Gen. George S. Patton"], ["Real troops", "almost none"], ["Tools", "fake radio messages, dummy tanks and landing craft, double agents, real bombing of the Pas-de-Calais"]],
      text: ["The Allies invented a whole army group in southeast England, across from the Pas-de-Calais. Radio operators sent the messages a real army would send, and inflatable or wooden dummy tanks and landing craft were placed where German reconnaissance might see them.", "German spies in Britain had all been caught, and some worked for the Allies as double agents. The most important, Juan Pujol García (code name \"Garbo\"), convinced the Germans that Normandy was only a diversion before the real invasion at Calais.", "Allied bombers hit the Pas-de-Calais even harder than Normandy, so the bombing did not give away the real target."],
      know: "Fortitude North pretended that a British army in Scotland would invade Norway, which helped keep German divisions there." },
    { id: "taxable", layer: "plan", kind: "deception", side: "al", name: "Operations Taxable, Glimmer & Titanic", lon: 0.8, lat: 50.15, sub: "Ghost fleets and dummy paratroopers on D-Day night",
      facts: [["Taxable", "RAF No. 617 Squadron dropped strips of foil (\"Window\") to look like a fleet on German radar"], ["Titanic", "dummy paratroopers (\"Ruperts\") dropped away from the real drop zones"]],
      text: ["On the night of June 5–6, bombers flew carefully timed patterns over the sea, dropping strips of aluminum foil. On German radar screens it looked like large fleets heading for Cap d'Antifer and Boulogne, far from Normandy.", "Small dummy paratroopers with noisemakers were dropped inland to draw German reserves away. Reports of these and of scattered real paratroopers sent part of the 352nd Division's reserve on a wild goose chase that morning."] },
    { id: "mulberry-a", layer: "plan", kind: "harbor", side: "us", name: "Mulberry A (Omaha)", lon: -0.88, lat: 49.375, sub: "Artificial harbor, wrecked by a storm June 19–22",
      facts: [["Opened", "mid-June 1944"], ["Destroyed", "the great storm of June 19–22"]],
      text: ["The Allies could not count on capturing a port quickly, so they brought two harbors with them. Old ships were sunk as breakwaters (\"Gooseberries\"), and huge concrete caissons (\"Phoenixes\") were towed across the Channel and sunk in place. Floating steel roadways (\"Whales\") connected pier heads to the shore.", "The American harbor at Omaha was wrecked by the worst June storm in 40 years. After that, supplies were landed directly on the beaches."] },
    { id: "mulberry-b", layer: "plan", kind: "harbor", side: "uk", name: "Mulberry B (Arromanches)", lon: -0.62, lat: 49.348, sub: "\"Port Winston\": used until the end of 1944",
      facts: [["Opened", "mid-June 1944"], ["Cargo", "about 2.5 million men, 500,000 vehicles and 4 million tons of supplies landed here over about ten months"]],
      text: ["The British harbor at Arromanches was damaged in the storm but repaired with parts from Mulberry A. Remains of the Phoenix caissons can still be seen in the sea at Arromanches today."] },
    { id: "pluto", layer: "plan", kind: "route", side: "al", name: "PLUTO: Pipe-Line Under The Ocean", line: [[-1.2, 50.6], [-1.42, 50.1], [-1.62, 49.65]],
      sub: "Fuel pipelines under the Channel (approx. route)", facts: [["First line", "Isle of Wight to Cherbourg, August 1944"]],
      text: ["Modern armies run on fuel. Engineers laid flexible pipelines across the seabed to carry gasoline from England to France. The first line, from the Isle of Wight to Cherbourg, began working in August 1944. More pipelines later crossed from Dungeness to Boulogne."] },
    { id: "transport-plan", layer: "plan", kind: "deception", side: "al", name: "The Transportation Plan & the Resistance", lon: 0.95, lat: 49.4, sub: "Cutting Normandy off from German reinforcements",
      facts: [["Targets", "railway yards, bridges over the Seine and Loire, roads"], ["Resistance plans", "Plan Vert (railways), Plan Violet (telephone lines)"]],
      text: ["For months before D-Day, Allied bombers destroyed railway centers and bridges across northern France, especially the bridges over the Seine. Thousands of French civilians were killed in these raids.", "On the evening of June 5, the BBC broadcast coded messages, including lines of a poem by Paul Verlaine, telling the French Resistance to begin sabotage. Resistance fighters cut railway lines and telephone cables across France, delaying German reinforcements."] },
  ];

  // ---------------------------------------------------------------- end of D-Day (approximate beachheads)
  const front = [
    { id: "f-utah", layer: "front", kind: "area", side: "us", name: "Utah beachhead, midnight June 6", poly: [[-1.165, 49.39], [-1.225, 49.455], [-1.29, 49.44], [-1.335, 49.415], [-1.3, 49.385], [-1.255, 49.35], [-1.205, 49.36]],
      sub: "Approximate", facts: [["Depth", "about 6 miles (10 km) inland at Sainte-Mère-Église"]], text: ["The 4th Infantry Division had pushed inland across the causeways and linked up with parts of the 101st Airborne. Many groups of the 82nd were still cut off west of the Merderet River."] },
    { id: "f-omaha", layer: "front", kind: "area", side: "us", name: "Omaha beachhead, midnight June 6", poly: [[-0.925, 49.388], [-0.9, 49.37], [-0.87, 49.355], [-0.83, 49.345], [-0.81, 49.343], [-0.815, 49.35], [-0.86, 49.364], [-0.905, 49.38]],
      sub: "Approximate", facts: [["Depth", "at most about 1.5 miles (2.4 km)"]], text: ["A thin, dangerous foothold around Vierville, Saint-Laurent and Colleville. The Rangers at Pointe du Hoc were still cut off."] },
    { id: "f-gj", layer: "front", kind: "area", side: "uk", name: "Gold & Juno beachhead, midnight June 6", poly: [[-0.64, 49.345], [-0.385, 49.335], [-0.39, 49.29], [-0.43, 49.255], [-0.52, 49.26], [-0.6, 49.275], [-0.68, 49.29], [-0.66, 49.33]],
      sub: "Approximate", facts: [["Linked", "Gold and Juno joined up on D-Day"]], text: ["The British and Canadians held a beachhead several miles deep, close to Bayeux (liberated June 7) and the Caen–Bayeux road."] },
    { id: "f-sword", layer: "front", kind: "area", side: "uk", name: "Sword & airborne bridgehead, midnight June 6", poly: [[-0.345, 49.3], [-0.24, 49.285], [-0.2, 49.27], [-0.18, 49.235], [-0.23, 49.215], [-0.29, 49.225], [-0.33, 49.24], [-0.36, 49.28]],
      sub: "Approximate", facts: [["Gap", "about 3 miles between Sword and Juno, where the 21st Panzer counterattack reached the sea"]], text: ["The British 3rd Division joined the 6th Airborne Division at the Orne bridges, but was stopped about 3 miles short of Caen."] },
  ];

  // ---------------------------------------------------------------- flooded areas (approximate)
  const flood = [
    { id: "fl-utah", poly: [[-1.2, 49.375], [-1.215, 49.4], [-1.245, 49.44], [-1.255, 49.455], [-1.24, 49.46], [-1.225, 49.44], [-1.2, 49.41], [-1.185, 49.385]] },
    { id: "fl-merderet", poly: [[-1.38, 49.46], [-1.37, 49.43], [-1.365, 49.405], [-1.35, 49.385], [-1.33, 49.355], [-1.31, 49.35], [-1.33, 49.385], [-1.352, 49.41], [-1.36, 49.435], [-1.37, 49.462]] },
    { id: "fl-douve", poly: [[-1.45, 49.37], [-1.38, 49.36], [-1.3, 49.345], [-1.24, 49.32], [-1.21, 49.33], [-1.25, 49.335], [-1.3, 49.355], [-1.38, 49.372], [-1.45, 49.385]] },
    { id: "fl-aure", poly: [[-1.06, 49.33], [-0.98, 49.34], [-0.9, 49.33], [-0.86, 49.32], [-0.9, 49.323], [-0.98, 49.332], [-1.06, 49.322]] },
    { id: "fl-dives", poly: [[-0.13, 49.29], [-0.15, 49.25], [-0.16, 49.2], [-0.14, 49.17], [-0.12, 49.2], [-0.12, 49.25], [-0.11, 49.29]] },
  ].map((f) => Object.assign(f, { layer: "flood", kind: "flood", side: "de", name: "Flooded land (approximate)", sub: "German defensive flooding",
    facts: [["Why", "To drown paratroopers and gliders, and to trap tanks on a few raised roads"]],
    text: ["Rommel had low-lying river valleys and marshes flooded by closing tide gates and blocking streams. Water hidden under tall grass caught many paratroopers by surprise. Behind Utah Beach the only ways inland were four narrow causeways. The shaded areas show the rough extent; the real flooding covered many square miles."] }));

  // ---------------------------------------------------------------- rivers & canal (approximate, drawn only)
  const rivers = [
    [[-0.237, 49.29], [-0.255, 49.265], [-0.265, 49.243], [-0.28, 49.225], [-0.31, 49.2], [-0.345, 49.18], [-0.37, 49.17], [-0.4, 49.15], [-0.44, 49.115], [-0.47, 49.05], [-0.48, 48.98]], // Orne
    [[-0.248, 49.28], [-0.2744, 49.2425], [-0.31, 49.207], [-0.35, 49.183]], // Caen Canal
    [[-0.11, 49.293], [-0.125, 49.25], [-0.14, 49.21], [-0.14, 49.17], [-0.12, 49.12], [-0.1, 49.05]], // Dives
    [[-1.16, 49.345], [-1.2, 49.33], [-1.226, 49.326], [-1.27, 49.335], [-1.33, 49.35], [-1.38, 49.365], [-1.43, 49.375], [-1.53, 49.385]], // Douve
    [[-1.33, 49.35], [-1.343, 49.385], [-1.366, 49.41], [-1.37, 49.44], [-1.38, 49.47]], // Merderet
    [[-1.12, 49.36], [-1.105, 49.32], [-1.08, 49.27], [-1.09, 49.22], [-1.12, 49.18], [-1.09, 49.115], [-1.07, 49.04]], // Vire
  ];

  // ---------------------------------------------------------------- towns (label only unless facts)
  // [name, lon, lat, minZoom, info?]
  const towns = [
    ["London", -0.13, 51.5, 1], ["Dover", 1.31, 51.13, 1], ["Plymouth", -4.14, 50.37, 99], ["Portsmouth", -1.09, 50.8, 99],
    ["Calais", 1.86, 50.95, 1], ["Boulogne", 1.61, 50.73, 2], ["Paris", 2.35, 48.86, 1], ["Rouen", 1.1, 49.44, 1.5],
    ["Le Havre", 0.11, 49.49, 1.5], ["Cherbourg", -1.62, 49.64, 1], ["Caen", -0.37, 49.18, 1], ["Bayeux", -0.702, 49.276, 2.5],
    ["Saint-Lô", -1.09, 49.116, 2.5], ["Carentan", -1.248, 49.304, 3], ["Isigny", -1.103, 49.318, 5], ["Ouistreham", -0.25, 49.28, 5],
    ["Arromanches", -0.621, 49.339, 5], ["Courseulles", -0.457, 49.333, 6], ["Vierville", -0.9, 49.375, 8], ["Colleville", -0.85, 49.345, 8],
    ["Ranville", -0.257, 49.231, 7], ["Valognes", -1.47, 49.51, 4], ["Falaise", -0.193, 48.895, 2.5], ["Avranches", -1.357, 48.685, 2.5],
    ["Lisieux", 0.226, 49.146, 3], ["Southampton", -1.4, 50.9, 99], ["Brighton", -0.14, 50.82, 3], ["Jersey", -2.13, 49.21, 2],
    ["Guernsey", -2.58, 49.46, 2], ["Isle of Wight", -1.3, 50.67, 2.5], ["Port-en-Bessin", -0.756, 49.346, 7], ["Sainte-Marie-du-Mont", -1.227, 49.38, 9],
  ];

  // Objectives of the plan (shown with the beaches)
  const objectives = [
    { id: "obj-caen", layer: "beaches", kind: "goal", side: "uk", name: "Caen: a D-Day objective", lon: -0.37, lat: 49.18, sub: "Planned for D-Day; captured in July",
      facts: [["Planned", "Captured by the British 3rd Division on D-Day"], ["Actually", "Northern half captured July 9; the rest July 18–20"]],
      text: ["Caen was the road and rail hub of Normandy, and the open country south of it was good ground for tanks and airfields. The Germans concentrated their best panzer divisions here.", "Allied bombing to help capture Caen in July destroyed most of the old city and killed many French civilians."] },
    { id: "obj-cherbourg", layer: "beaches", kind: "goal", side: "us", name: "Cherbourg: the port", lon: -1.62, lat: 49.64, sub: "Captured June 26–29; port wrecked",
      facts: [["Planned", "Captured by the U.S. VII Corps within about two weeks"], ["Actually", "Garrison surrendered June 26; last forts June 29"], ["Port usable", "only after weeks of repair"]],
      text: ["The Allies needed a deep-water port to supply millions of men. The Germans destroyed Cherbourg's harbor so thoroughly before surrendering that the first supply ships could not unload until mid-July, and the port was not working fully until autumn."] },
    { id: "obj-bayeux", layer: "beaches", kind: "goal", side: "uk", name: "Bayeux", lon: -0.702, lat: 49.276, sub: "Liberated June 7 without major damage",
      facts: [["Liberated", "June 7, 1944, by the British 50th Division"]],
      text: ["Bayeux was the first sizable French town liberated. On June 14 General Charles de Gaulle, leader of the Free French, gave a speech here, his first on French soil since 1940."],
      know: "Bayeux is famous for the Bayeux Tapestry, which shows a cross-Channel invasion in the other direction: William the Conqueror's invasion of England in 1066." },
  ];

  // ---------------------------------------------------------------- Battle for Normandy (also used by the timeline)
  const C = (id, date, name, lon, lat, side, sub, text, know) => ({ id, layer: "campaign", kind: "event", side, date, name, lon, lat, sub, facts: [["Date", date]], text, know });
  const campaign = [
    C("c-bayeux", "June 7", "Bayeux liberated", -0.702, 49.276, "uk", "First French town of importance freed", ["British troops entered Bayeux without a fight. Its cathedral and the famous tapestry survived the war."]),
    C("c-authie", "June 7–8", "12th SS counterattacks the Canadians", -0.43, 49.205, "ca", "Authie, Buron, Bretteville", ["The 12th SS Panzer Division struck the Canadians northwest of Caen. Both sides suffered heavily; the front around Caen stalled."]),
    C("c-carentan", "June 10–13", "Battle of Carentan", -1.248, 49.304, "us", "101st Airborne joins Utah and Omaha", ["After capturing Carentan on June 12, the 101st held it against a German counterattack on June 13 (\"Bloody Gulch\"). All five beaches were now one continuous front."]),
    C("c-villers", "June 13", "Villers-Bocage", -0.655, 49.08, "uk", "British attempt to outflank Caen", ["A British armored column was ambushed by a handful of German Tiger tanks led by Michael Wittmann. The attempt to go around Caen from the west failed."]),
    C("c-v1", "June 13", "First V-1 flying bombs hit London", 1.9, 50.75, "de", "Hitler's \"vengeance weapon\"", ["One week after D-Day Germany began firing V-1 flying bombs from launch sites in northern France at London, killing thousands of civilians over the summer. Capturing the launch sites became another reason to advance."]),
    C("c-storm", "June 19–22", "The Great Storm", -0.88, 49.4, "al", "Mulberry A destroyed", ["A three-day storm wrecked the American artificial harbor at Omaha and hundreds of landing craft, slowing the landing of supplies when the Allies needed them most."]),
    C("c-cotentin", "June 18", "Cotentin Peninsula cut", -1.75, 49.38, "us", "U.S. 9th Division reaches the west coast at Barneville", ["Cutting the peninsula trapped the German garrison of Cherbourg."]),
    C("c-cherbourg", "June 26–29", "Cherbourg captured", -1.62, 49.64, "us", "U.S. VII Corps takes the port", ["After a week of hard fighting, the Germans surrendered the city on June 26 and the last forts on June 29, but only after wrecking the port."]),
    C("c-epsom", "June 26–30", "Operation Epsom & Hill 112", -0.47, 49.13, "uk", "British attack west of Caen", ["A British offensive crossed the Odon River and fought for Hill 112, drawing German panzer divisions onto the British front, away from the Americans."]),
    C("c-hedgerows", "June–July", "The Battle of the Hedgerows", -1.15, 49.18, "us", "The bocage country", ["Normandy's fields were surrounded by hedgerows: earthen banks several feet high topped with thick bushes and trees. Each field became a small fortress, and the Americans advanced only a few hundred yards a day at great cost.", "Sgt. Curtis Culin's \"Rhino\" tusks, welded to the front of Sherman tanks from German beach obstacles, helped tanks plow through the hedgerows."]),
    C("c-caen", "July 9 & 18–20", "Caen captured", -0.37, 49.18, "uk", "Operations Charnwood and Goodwood", ["Heavy bombing on July 7 helped the British and Canadians take the northern half of Caen on July 9. Operation Goodwood (July 18–20), the largest British tank attack of the war, captured the rest of the city but could not break through."]),
    C("c-stlo", "July 18–19", "Saint-Lô captured", -1.09, 49.116, "us", "29th and 35th Infantry Divisions", ["The Americans took the shattered town after weeks of fighting. Major Thomas Howie, killed just before the capture, was carried into the town on a jeep and laid on the rubble of a church: the \"Major of Saint-Lô.\""]),
    C("c-rommel", "July 17", "Rommel wounded", 0.24, 48.92, "de", "Allied fighter strafes his car", ["Rommel was badly wounded when a British fighter attacked his staff car. He never returned to command. Three days later (July 20) German officers tried and failed to assassinate Hitler; Rommel was later forced to take poison."]),
    C("c-cobra", "July 25–31", "Operation Cobra: the breakout", -1.24, 49.1, "us", "U.S. First Army breaks through west of Saint-Lô", ["After a massive carpet bombing, American armored divisions broke through the German line. Some bombs fell short and killed American soldiers, including Lt. Gen. Lesley McNair. Within a week U.S. troops reached Avranches."]),
    C("c-avranches", "July 30 – Aug 1", "Avranches & Patton's Third Army", -1.357, 48.685, "us", "The door out of Normandy", ["General Patton's Third Army became active on August 1 and poured through the gap at Avranches into Brittany and east toward the Seine."]),
    C("c-mortain", "Aug 7–12", "German counterattack at Mortain", -0.94, 48.65, "de", "Operation Lüttich", ["Hitler ordered his panzers to cut the American breakthrough at Avranches. The U.S. 30th Division held Hill 317, and Allied aircraft destroyed many German tanks. The attack pushed the German army deeper into a trap."]),
    C("c-totalize", "Aug 8–17", "Canadians and Poles drive on Falaise", -0.25, 49.0, "ca", "Operations Totalize and Tractable", ["The First Canadian Army, including the 1st Polish Armoured Division, attacked south from Caen toward Falaise to close the trap from the north."]),
    C("c-falaise", "Aug 19–21", "The Falaise Pocket closed", 0.11, 48.805, "al", "Chambois · Hill 262", ["Americans, Canadians and Poles met near Chambois, trapping much of the German army in Normandy. Polish soldiers on Hill 262 (\"the Mace\") held off German attempts to break out. Around 50,000 Germans were captured; many others escaped east without their equipment."], "Eisenhower walked through the area days later and wrote that it was possible to walk hundreds of yards stepping on nothing but dead and decaying flesh."),
    C("c-paris", "Aug 25", "Paris liberated", 2.35, 48.86, "fr", "French 2nd Armored Division and U.S. 4th Infantry Division", ["After an uprising by the French Resistance, General Leclerc's French 2nd Armored Division entered Paris with the U.S. 4th Infantry Division. The German commander surrendered the city on August 25. The Battle of Normandy ended as the Allies crossed the Seine."]),
  ];

  // ---------------------------------------------------------------- Plans (side panels for the two plan tabs)
  const PLANS = {
    overview: {
      title: "D-Day: June 6, 1944",
      lead: "Operation Overlord was the Allied invasion of German-occupied northwestern Europe. On D-Day about 156,000 American, British, Canadian and other Allied soldiers landed by sea and air on 50 miles (80 km) of the coast of Normandy, France.",
      sections: [
        ["How to use this map", ["Drag to move, scroll or pinch to zoom, or use the + and − buttons. Click any beach, drop zone, unit or symbol to learn about it. Click Omaha Beach to zoom in and explore its layers of defenses.", "Use the tabs above to see the Allied plan, the German defense, a timeline and a self-check quiz."]],
        ["By the numbers (D-Day, June 6)", ["About 132,000 soldiers landed from the sea and about 23,000 by parachute and glider.", "About 7,000 ships and landing craft and about 11,500 aircraft took part.", "About 10,000 Allied casualties, including about 4,400 killed (about 2,500 of them American). German losses on D-Day are estimated at 4,000–9,000."]],
        ["Who was there?", ["Most troops were American, British and Canadian. Sailors and airmen also came from Free France, Poland, Norway, the Netherlands, Belgium, Czechoslovakia, Greece, Australia and New Zealand.", "Many French civilians were killed in Normandy: around 20,000 during the whole summer, mostly by Allied bombing and shelling."]],
      ],
    },
    allied: {
      title: "The Allied Plan: Overlord & Neptune",
      lead: "Overlord was the code name for the whole invasion of Normandy. Neptune was its first phase: crossing the Channel and landing on the beaches.",
      sections: [
        ["Command", ["Supreme Commander: Gen. Dwight D. Eisenhower (U.S.). Deputy: Air Chief Marshal Arthur Tedder (Britain).", "Ground forces: Gen. Bernard Montgomery (Britain), 21st Army Group, with the U.S. First Army (Lt. Gen. Omar Bradley: Utah & Omaha) and the British Second Army (Lt. Gen. Miles Dempsey: Gold, Juno & Sword).", "Naval forces: Adm. Bertram Ramsay (Britain). Air forces: Air Chief Marshal Trafford Leigh-Mallory (Britain)."]],
        ["Why Normandy?", ["In range of fighter planes based in England.", "Wide, firm beaches, sheltered from the strongest westerly winds by the Cotentin Peninsula.", "Defended less heavily than the Pas-de-Calais, where the Germans expected the invasion.", "Close to the port of Cherbourg, which the Allies needed for supplies."]],
        ["The plan for D-Day", ["Night: three airborne divisions land on the flanks. The British 6th Airborne seizes the bridges over the Orne and protects the east flank. The U.S. 82nd and 101st Airborne secure the causeways behind Utah and the crossings of the Merderet and Douve.", "Dawn: air and naval bombardment of the beach defenses.", "H-Hour: five divisions land on five beaches, about one hour after low tide, so that the beach obstacles are exposed and engineers can blow gaps in them before the tide covers them.", "By nightfall: capture Bayeux and Caen, link up the beaches, and push inland. Then capture Cherbourg and build up faster than the Germans could bring reinforcements."]],
        ["Choosing the date", ["The Allies needed a late-rising moon for the paratroopers to see their drop zones, and low tide shortly after dawn for the landings. Only a few days each month had both: June 5, 6 and 7 in June 1944.", "A storm forced Eisenhower to postpone from June 5 to June 6, on the advice of his chief meteorologist, Group Captain James Stagg."]],
        ["Fooling the enemy", ["Operation Fortitude invented a fake army under General Patton aimed at the Pas-de-Calais, using dummy equipment, fake radio traffic and double agents. It worked so well that the Germans held back their strongest army for weeks after D-Day."]],
        ["Winning the build-up", ["Bomb the railways and bridges so German reinforcements arrive slowly (the Transportation Plan), while the Allies bring in men and supplies through two artificial harbors (Mulberries) and later a fuel pipeline under the sea (PLUTO).", "Specialized tanks (DD swimming tanks and \"Hobart's Funnies\") help get through the beach defenses."]],
      ],
      quote: ["You are about to embark upon the Great Crusade, toward which we have striven these many months. The eyes of the world are upon you.", "Gen. Dwight D. Eisenhower, Order of the Day, June 6, 1944"],
    },
    german: {
      title: "The German Defense: the Atlantic Wall",
      lead: "Since 1942 Germany had been building the Atlantic Wall, a chain of fortifications along the coast from Norway to Spain. It was strongest at the ports and the Pas-de-Calais, and weaker in Normandy.",
      sections: [
        ["Command", ["Commander-in-Chief West (OB West): Field Marshal Gerd von Rundstedt.", "Army Group B (the Channel coast): Field Marshal Erwin Rommel. Under him, the Seventh Army (Generaloberst Friedrich Dollmann) held Normandy, and the stronger Fifteenth Army held the Pas-de-Calais.", "Panzer Group West (General Leo Geyr von Schweppenburg) trained the armored reserve. Hitler's headquarters (OKW) kept final control of several panzer divisions."]],
        ["Rommel strengthens the wall", ["From late 1943 Rommel had millions of mines laid along the Channel coast, and hundreds of thousands of obstacles placed on the beaches between the high and low tide lines: steel \"Belgian gates,\" log posts and ramps topped with mines, and steel \"hedgehogs.\" They were designed to rip open landing craft arriving at high tide.", "Inland, he had low valleys flooded and fields filled with tall poles (\"Rommel's asparagus\") to wreck gliders."]],
        ["The big argument: where to put the tanks?", ["Rommel: Allied air power will stop any tanks moving in daylight, so the panzers must be right behind the beaches and destroy the invasion in the first 24 hours.", "Von Rundstedt and Geyr: The beaches are within range of the Allied navy's guns. Keep the panzers together inland, find out where the main landing is, then strike with full force.", "Hitler's decision: a compromise. The panzer divisions were split up, and four of them could move only with his permission. On D-Day only one panzer division, the 21st, was close to the beaches."]],
        ["Where will they land?", ["Most German leaders expected the invasion at the Pas-de-Calais, the shortest crossing. Allied deception (Operation Fortitude) strengthened that belief. Even after D-Day, Hitler thought Normandy might be a trick."]],
        ["June 6: a German morning", ["German weather forecasters predicted storms, so patrols were canceled and commanders relaxed. Rommel was in Germany for his wife's birthday. Many division commanders were at a war game in Rennes. Hitler slept late at his mountain retreat in Bavaria, and the panzer reserve was not released until the afternoon.", "The Luftwaffe managed only a few hundred flights against more than 14,000 Allied sorties."]],
      ],
      quote: ["The war will be won or lost on the beaches.", "Field Marshal Erwin Rommel (as recalled by his aide)"],
    },
    campaign: {
      title: "The Battle for Normandy, June–August 1944",
      lead: "D-Day was only the beginning. It took almost three months of hard fighting before the Allies broke out of Normandy and liberated Paris.",
      sections: [
        ["The shape of the battle", ["The British and Canadians around Caen drew most of the German panzer divisions onto their front. That let the Americans in the west take Cherbourg, fight through the hedgerows, and finally break out in Operation Cobra (late July).", "The German army was then nearly trapped in the Falaise Pocket in August."]],
        ["The cost", ["About 2 million Allied soldiers had landed in France by the end of August.", "Allied casualties: about 226,000, including more than 70,000 killed or missing. German casualties were roughly as high, plus about 200,000 captured.", "Around 20,000 French civilians in Normandy were killed. Towns such as Caen, Saint-Lô and Falaise were mostly destroyed."]],
        ["Use the timeline", ["Click an event marker on the map (zoom in to see their names), or open the Timeline tab and choose \"Show on map\"."]],
      ],
    },
  };

  // ---------------------------------------------------------------- Timeline
  // [time, title, text, featureId?]
  const TIMELINE = {
    dday: [
      ["June 4", "Invasion postponed", "With a storm blowing in the Channel, Eisenhower delays the invasion by 24 hours. Some convoys already at sea have to turn back.", "southwick"],
      ["June 5, ~4:15 a.m.", "\"OK, let's go\"", "At Southwick House, after Group Captain Stagg forecasts a brief break in the weather, Eisenhower decides to invade on June 6.", "southwick"],
      ["June 5, evening", "The fleet sails; paratroopers board", "About 7,000 ships head for Area Z. Eisenhower visits the 101st Airborne at Greenham Common. The BBC broadcasts coded messages to the French Resistance.", "area-z"],
      ["12:16 a.m.", "Pegasus Bridge", "British gliders land beside the Caen Canal bridge, which is captured in about ten minutes. It is the first action of D-Day.", "pegasus"],
      ["~12:15–2:40 a.m.", "Paratroopers drop", "Pathfinders jump first to mark drop zones. Then about 13,000 American paratroopers of the 82nd and 101st Airborne drop over the Cotentin and about 7,000 British and Canadian paratroopers east of the Orne. Most are badly scattered.", "dz-c"],
      ["~4:30 a.m.", "Sainte-Mère-Église captured", "The 3rd Battalion, 505th PIR takes the crossroads town.", "ste-mere"],
      ["~5:00 a.m.", "Merville Battery taken", "The 9th Parachute Battalion attacks with about 150 men and captures the battery.", "merville"],
      ["~5:45 a.m.", "Naval bombardment begins", "Battleships, cruisers and destroyers open fire on the coastal defenses. Hundreds of bombers attack. At Omaha, the bombs fall too far inland.", "omaha"],
      ["6:30 a.m.", "H-Hour: Utah and Omaha", "American troops land. At Utah, landing in the wrong place turns out to be lucky. At Omaha, the first waves are pinned down by heavy fire.", "omaha"],
      ["~7:10 a.m.", "Rangers climb Pointe du Hoc", "Three Ranger companies scale the cliffs, find the guns moved, and destroy them later that morning.", "pointe-du-hoc"],
      ["7:25 a.m.", "H-Hour: Gold and Sword", "British troops land with the help of specialized tanks.", "gold"],
      ["~7:45 a.m.", "Juno landings", "Rough seas delay the Canadians, who land among submerged obstacles under heavy fire.", "juno"],
      ["~8:30 a.m.", "Crisis at Omaha", "The beach is so jammed and under such heavy fire that vehicle landings are halted. General Bradley considers sending later waves to other beaches.", "omaha"],
      ["~9:30 a.m.", "The world hears the news", "Eisenhower's headquarters announces that Allied armies have begun landing on the northern coast of France.", null],
      ["Mid-morning", "Breaking through at Omaha", "Small groups climb the bluffs between strongpoints. Destroyers sail close in to fire at German positions. By noon, Americans are fighting on top of the bluffs.", "omaha"],
      ["Early afternoon", "Commandos reach Pegasus Bridge", "Lord Lovat's commandos, with piper Bill Millin, march from Sword Beach to join the paratroopers.", "pegasus"],
      ["Afternoon", "Hitler releases the panzers", "Hitler's headquarters finally allows the 12th SS and Panzer Lehr divisions to move toward Normandy.", "de-12ss"],
      ["~4:00–8:00 p.m.", "21st Panzer counterattacks", "German tanks attack between Sword and Juno; some reach the coast at Lion-sur-Mer, then withdraw.", "de-21pz"],
      ["~9:00 p.m.", "Reinforcements by glider", "Hundreds of gliders bring the British 6th Airlanding Brigade and more U.S. airborne troops.", "mallard"],
      ["Midnight", "The end of the longest day", "About 156,000 Allied troops are in France. All five beaches are held, but Caen, Bayeux and Carentan are still in German hands, and only Gold and Juno have linked up.", "f-gj"],
    ],
    campaign: campaign.map((c) => [c.date, c.name, c.text[0], c.id]),
  };

  // ---------------------------------------------------------------- Quiz
  // [question, [choices], correctIndex, explanation]
  const QUIZ = [
    ["Which beach had the highest casualties on D-Day?", ["Utah", "Omaha", "Gold", "Sword"], 1, "About 2,400 Americans were killed, wounded or missing at Omaha. The bombing missed, most DD tanks sank, and the German 352nd Division was in position."],
    ["Why did the Allies land at low tide, even though troops had to cross hundreds of yards of open beach?", ["The water was warmer", "So beach obstacles were exposed and could be avoided or blown up", "German guns could not aim at low tide", "Landing craft were faster at low tide"], 1, "Rommel's obstacles were placed to wreck landing craft arriving at high tide. Landing about an hour after low tide let engineers see the obstacles and blow gaps in them."],
    ["What was the main job of the U.S. 101st Airborne Division on D-Day?", ["Capture Caen", "Destroy the Merville Battery", "Secure the causeways leading inland from Utah Beach", "Capture Cherbourg"], 2, "The Germans had flooded the land behind Utah. The 101st had to seize the inland ends of the four causeways so the 4th Infantry Division could get off the beach."],
    ["Which beach was assigned to the 3rd Canadian Infantry Division?", ["Gold", "Juno", "Sword", "Utah"], 1, "Juno was Canada's beach. By the end of D-Day, Canadian troops had pushed farther inland than any other Allied division."],
    ["What did Operation Fortitude try to make the Germans believe?", ["That the invasion would come in Norway only", "That the main invasion would come at the Pas-de-Calais", "That the Allies would invade in August", "That the Allies had no paratroopers"], 1, "Fortitude invented a fake army group under Patton, aimed at the Pas-de-Calais. It kept the German Fifteenth Army waiting there for weeks."],
    ["Rommel and von Rundstedt disagreed about…", ["whether to defend France at all", "where to place the panzer (tank) divisions", "whether to use the Luftwaffe", "which country to invade next"], 1, "Rommel wanted panzers right behind the beaches; von Rundstedt and Geyr wanted them held together inland. Hitler compromised, and only the 21st Panzer was close to the beaches on D-Day."],
    ["What was a \"Belgian gate\"?", ["A gate in the Atlantic Wall", "A large steel frame placed far out on the beach to block landing craft", "A type of landing craft", "A bridge captured by gliders"], 1, "Belgian gates (Element C) were heavy steel frames about 10 feet tall, originally built for Belgium's border defenses, often with mines attached."],
    ["Why were the \"draws\" at Omaha so important?", ["They were the only routes for vehicles off the beach", "They were where the Allies landed tanks by parachute", "They held the German headquarters", "They were flooded"], 0, "The five draws were small valleys through the bluffs. The Germans built their strongest positions (Widerstandsnester) to guard them."],
    ["What were the Mulberries?", ["Code names for paratroop drop zones", "Artificial harbors towed across the Channel", "German coastal guns", "French Resistance groups"], 1, "Two prefabricated harbors were built at Omaha and Arromanches. The Omaha harbor was wrecked by a storm on June 19–22; the British one at Arromanches was used for months."],
    ["What did the Rangers find when they reached the top of Pointe du Hoc?", ["The guns firing at the beaches", "The gun positions were empty; the guns had been moved inland", "A German headquarters", "French Resistance fighters"], 1, "The 155 mm guns had been moved about a mile inland. A Ranger patrol found and destroyed them with thermite grenades."],
    ["Where was Field Marshal Rommel when the invasion began?", ["In his bunker at Omaha", "In Paris", "At home in Germany, for his wife's birthday", "In Berlin with Hitler"], 2, "Bad weather forecasts convinced him no invasion was coming, so he went home on June 4. He returned to his headquarters on the evening of June 6."],
    ["Which city was a D-Day objective but was not fully captured until July?", ["Bayeux", "Caen", "Sainte-Mère-Église", "Arromanches"], 1, "Caen was planned for D-Day itself. The British and Canadians did not capture all of it until July 18–20, after weeks of fighting."],
  ];

  const SHORT = { "de-709": ["709th Inf. Div.", 1.4], "de-243": ["243rd Inf. Div.", 3], "de-91": ["91st Air Landing Div.", 3], "de-6fj": ["6th Para. Rgt.", 3],
    "de-352": ["352nd Inf. Div.", 1.4], "de-716": ["716th Inf. Div.", 1.4], "de-21pz": ["21st Panzer Div.", 1.4], "de-12ss": ["12th SS Panzer Div.", 1.4],
    "de-pl": ["Panzer Lehr Div.", 1.4], "de-711": ["711th Inf. Div.", 2], "rommel-hq": ["Rommel's HQ", 1.4], "obwest": ["OB West HQ", 1.4], "lxxxiv": ["LXXXIV Corps HQ", 3],
    "crisbecq": ["Crisbecq battery", 3], "longues": ["Longues battery", 3], "douvres": ["Douvres radar", 5], "pointe-du-hoc": ["Pointe du Hoc", 2],
    "fusag": ["Operation Fortitude", 0], "taxable": ["Ghost fleets (Taxable)", 0], "transport-plan": ["Transportation Plan", 0],
    "southwick": ["Southwick House", 2.5], "p-southampton": ["Southampton", 1], "p-dartmouth": ["Dartmouth & Torbay", 1] };
  const FEATURES = [].concat(beaches, objectives, airborne, german, allied, front, flood, campaign);
  FEATURES.forEach((f) => { if (SHORT[f.id]) { f.short = SHORT[f.id][0]; f.labelZ = SHORT[f.id][1]; } });
  return { SIDES, LAYERS, PRESETS, FEATURES, PLANS, TIMELINE, QUIZ, towns, rivers };
})();
