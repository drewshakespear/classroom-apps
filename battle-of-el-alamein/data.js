// The Second Battle of El Alamein: map features, plans and battle steps. All positions are [longitude, latitude] and simplified.
// Front lines, minefields and tracks are in fronts.js.
window.ALAMEIN = (() => {
  "use strict";

  const SIDES = {
    ge: { name: "Germany", light: "#b3261e", dark: "#ff8f85" },
    it: { name: "Italy", light: "#8a5200", dark: "#f0b45c" },
    us: { name: "Allies", light: "#1f5fa8", dark: "#7fb0f0" },
    cv: { name: "People", light: "#6b4a9c", dark: "#c3a8f0" },
    nt: { name: "Place", light: "#4c525d", dark: "#b9bfcb" },
  };

  const LAYERS = [
    { id: "places", name: "Towns & key places" },
    { id: "german", name: "German units & moves" },
    { id: "italian", name: "Italian units & moves" },
    { id: "allied", name: "Allied units & moves" },
    { id: "battle", name: "Front line & shading" },
    { id: "mines", name: "Minefields" },
    { id: "transport", name: "Road, railway & tracks" },
    { id: "relief", name: "Hills (shading)" },
    { id: "names", name: "Sea & desert names" },
    { id: "grid", name: "Compass & scale" },
  ];
  const BASE = ["battle", "mines", "transport", "relief", "names", "grid"];
  const PRESETS = { overview: ["places", ...BASE], plan: ["german", "italian", "allied", "places", ...BASE], battle: ["places", ...BASE] };

  // [west, south, east, north]
  const VIEWS = {
    region: [27.0, 29.65, 30.2, 31.6],
    field: [28.36, 30.33, 29.28, 31.04],
    north: [28.60, 30.73, 29.02, 30.99],
    super: [28.62, 30.80, 28.86, 30.95],
    south: [28.62, 30.34, 29.14, 30.66],
  };

  // front lines a student can lay over the starting line on the Map tab: [id in fronts.js, date, note]
  const COMPARE = [
    ["d24", "October 24, dawn", "after the first night"],
    ["d26", "October 26", "Point 29 is taken"],
    ["n1", "November 1", "the Australians cross the railway"],
    ["n2", "November 2", "Supercharge reaches the Rahman Track"],
    ["n4", "November 4, morning", "the line breaks"],
  ];

  // plain text on the map: [text, lon, lat, style, from zoom, layer, to zoom, rotation]
  const LABELS = [
    ["Mediterranean Sea", 28.75, 31.36, "sea", 0, "names", 2.2], ["Mediterranean Sea", 29.08, 30.975, "sea", 2.2, "names", 9],
    ["QATTARA DEPRESSION", 27.9, 30.10, "qat", 0, "names", 2.6], ["Qattara Depression", 28.62, 30.365, "qat small", 2.4, "names", 9],
    ["W E S T E R N \u00a0 \u00a0 D E S E R T", 27.85, 30.68, "steppe", 0, "names", 2], ["EGYPT", 29.65, 30.45, "country", 0, "names", 2.2],
    ["Rahman Track", 28.655, 30.69, "trackl", 2.2, "transport", 12, -75], ["coast road", 29.14, 30.825, "trackl", 2.6, "transport", 12, -6], ["Springbok Road", 28.935, 30.65, "trackl", 4, "transport", 14, -82],
    ["Deir el Munassib", 28.90, 30.535, "steppe small", 4, "names", 14], ["Deir el Shein", 28.825, 30.70, "steppe small", 4, "names", 14], ["salt marsh", 29.02, 30.832, "steppe small", 7, "names", 20],
  ];

  // ------------------------------------------------------------------ map features
  // z = zoom level at which the symbol appears (1 = everything, about 3 = the battlefield, about 7 = the northern sector)
  const A = window.ALAMEIN_FRONTS;
  const FEATURES = [
    { id: "alamein", kind: "place", layer: "places", side: "nt", z: 0, go: 7, pr: 1, x: 28.955, y: 30.822, below: true, name: "El Alamein", sub: "A small railway station by the sea", facts: [["Distance to Alexandria", "About 65 miles (105 km)"], ["Width of the front here", "About 40 miles (65 km)"]],
      text: ["In 1942 El Alamein was little more than a station and a few buildings. It became famous because of where it lies: between the sea and the Qattara Depression. An army could not drive around it.", "The British had prepared defenses here since 1941. In July 1942 they stopped Rommel at this line in the First Battle of El Alamein."], know: "Military cemeteries near the town hold 7,240 Commonwealth, about 4,300 German and more than 4,600 Italian graves." },
    { id: "alexandria", kind: "port", layer: "places", side: "nt", z: 0, go: 3, pr: 1, x: 29.90, y: 31.175, left: true, name: "Alexandria", sub: "Main British naval base in the eastern Mediterranean", facts: [["Distance from the front", "About 65 miles (105 km)"]],
      text: ["If the Axis broke through at El Alamein, its tanks could reach Alexandria in a day or two, and then Cairo and the Suez Canal.", "Because the front was so near, Eighth Army's supplies had only a short trip by road and rail. Axis supplies had to come hundreds of miles."] },
    { id: "matruh", kind: "port", layer: "places", side: "nt", z: 0, go: 3, pr: 2, x: 27.24, y: 31.35, name: "Mersa Matruh", facts: [["Distance from the front", "About 110 miles (180 km)"], ["Reached by the Allies", "November 8, 1942"]], text: ["Three Allied divisions tried to cut the coast road near here and trap Rommel. Rain turned the desert to mud, fuel trucks got stuck, and the last Germans left during the night of November 7."] },
    { id: "fuka", kind: "place", layer: "places", side: "nt", z: 0, go: 4, pr: 3, x: 27.918, y: 31.073, name: "Fuka", facts: [["Role", "Steep slope where the road climbs; Axis airfields"]], text: ["Here the coast road climbs a slope about 300 feet high. Rommel wanted to fall back to this position. The New Zealand Division was sent across the desert to get there first, but arrived too late."] },
    { id: "galal", kind: "place", layer: "places", side: "nt", z: 1.3, go: 5, x: 28.182, y: 31.037, name: "Galal", facts: [["Fight", "November 5, 1942"]], text: ["British tanks cut the road here on November 5. They reported that they destroyed or captured 44 tanks of the retreating Axis column."] },
    { id: "daba", kind: "airfield", layer: "places", side: "nt", z: 0, go: 5, pr: 3, x: 28.444, y: 31.029, name: "El Daba", sub: "Axis airfields and supply base", facts: [["Taken by the Allies", "November 5, 1942"]], text: ["Axis planes flew from landing grounds here, only about 30 miles behind the front. Allied bombers attacked them before and during the battle to keep Axis planes on the ground."] },
    { id: "burg", kind: "hq", layer: "places", side: "us", z: 1.3, go: 5, x: 29.542, y: 30.90, name: "Burg el Arab", sub: "Eighth Army headquarters area", facts: [["Commander", "Lt. Gen. Bernard Montgomery"]], text: ["Montgomery put his army headquarters beside the headquarters of the Desert Air Force here, so that soldiers and airmen planned together."] },
    { id: "rahman", kind: "place", layer: "places", side: "nt", z: 0, go: 7, pr: 3, x: 28.735, y: 30.972, name: "Sidi Abd el Rahman", facts: [["Role", "Where the Rahman Track meets the coast road"]], text: ["A small mosque stood here beside the coast road. The Rahman Track ran south from it behind the whole Axis front. Axis supplies and reserves used this track, so cutting it would split their army."] },
    { id: "eisa", kind: "ridge", layer: "places", side: "nt", z: 2.2, go: 9, x: 28.85, y: 30.885, name: "Tel el Eisa", sub: "Low hills beside the railway", facts: [["Held by", "9th Australian Division"]], text: ["The Australians took these low hills in July 1942. They were the right-hand end of the Allied line when the battle began."] },
    { id: "p29", kind: "ridge", layer: "places", side: "nt", z: 2.8, go: 11, pr: 4, x: 28.752, y: 30.900, above: true, name: "Point 29", sub: "An observation post on a tiny hill", facts: [["Height", "About 20 feet above the desert"], ["Taken by", "Australians, night of October 25"], ["Prisoners", "240"]],
      text: ["On this flat land, a hill only 20 feet high let you see for miles. German and Italian gunners used it to aim their artillery.", "After the Australians took it, Rommel attacked it again and again. That suited Montgomery: each attack cost the Axis tanks and men it could not replace."] },
    { id: "thompson", kind: "strong", layer: "places", side: "ge", z: 4, go: 11, x: 28.812, y: 30.917, name: "Thompson's Post", facts: [["Held by", "German 125th Regiment and Italian Bersaglieri"]], text: ["A group of strongpoints between the railway and the road. Australian attacks almost surrounded it. Rommel sent tanks to rescue the men inside, which pulled his reserves away from the place where the final blow would fall."] },
    { id: "kidney", kind: "ridge", layer: "places", side: "nt", z: 2.8, go: 11, pr: 4, x: 28.733, y: 30.853, name: "Kidney Ridge", sub: "Really a shallow hollow", facts: [["Named for", "Its kidney shape on the map"]], text: ["The contour lines on British maps showed the shape of a kidney. Officers argued about whether it was a ridge or a dip. Finding your exact position was one of the hardest tasks in the desert.", "Some of the heaviest tank fighting of the battle took place here."] },
    { id: "snipe", kind: "strong", layer: "places", side: "us", z: 4, go: 11, pr: 4, x: 28.716, y: 30.842, below: true, name: "Outpost Snipe", sub: "October 26–27, 1942", facts: [["Defenders", "2nd Battalion, The Rifle Brigade, and a few guns of the 239th Anti-Tank Battery"], ["Guns", "19 six-pounder anti-tank guns"], ["Tanks destroyed", "About 32 (22 German and 10 Italian)"]], view: ["garden", "atgun"],
      text: ["During the night a few hundred soldiers dug in by themselves, out in front of the Allied line. All day long German and Italian tanks attacked them. The guns held.", "Snipe showed that well-hidden anti-tank guns could beat tanks. Before this, the Axis had usually taught that lesson to the British. Lt. Col. Victor Turner received the Victoria Cross."] },
    { id: "miteiriya", kind: "ridge", layer: "places", side: "nt", z: 2, go: 8, pr: 3, x: 28.800, y: 30.792, name: "Miteiriya Ridge", facts: [["Height", "Only about 15–20 feet above the land around it"], ["Taken by", "New Zealanders and South Africans, October 24"]], text: ["This long, low rise was the southern goal of the first night. The infantry took it. But each tank that drove over the top could be seen against the sky, and hidden guns on the far side were waiting."] },
    { id: "aqqaqir", kind: "ridge", layer: "places", side: "nt", z: 2, go: 10, pr: 3, x: 28.652, y: 30.843, below: true, name: "Tel el Aqqaqir", sub: "The biggest tank battle at El Alamein", facts: [["Date", "November 2, 1942"], ["Axis tanks lost that day", "About 100"]], text: ["A slight rise beside the Rahman Track. Behind it stood the last Axis line of anti-tank guns.", "On November 2 both sides threw in their tanks here. The Allies lost more tanks that day, but they had hundreds more. By evening the Afrika Korps expected to have only about 35 tanks fit for the next day."] },
    { id: "ruweisat", kind: "ridge", layer: "places", side: "nt", z: 1.9, go: 7, pr: 3, x: 28.955, y: 30.697, name: "Ruweisat Ridge", facts: [["Held by", "4th Indian Division"]], text: ["A long, low ridge in the center. It was fought over in July 1942. In October the 4th Indian Division made raids here so that the Axis would not know where the main attack was."] },
    { id: "halfa", kind: "ridge", layer: "places", side: "nt", z: 1.9, go: 6, pr: 3, x: 29.14, y: 30.655, name: "Alam el Halfa Ridge", facts: [["Battle", "August 30 – September 5, 1942"]], text: ["Rommel's last attempt to reach the Nile ended here. Short of fuel and bombed day and night, his tanks could not take the ridge. After that, the Axis dug in and waited for the Allied attack."] },
    { id: "himeimat", kind: "ridge", layer: "places", side: "nt", z: 1.9, go: 7, pr: 3, x: 28.978, y: 30.385, name: "Qaret el Himeimat", facts: [["Held by", "Italian and German paratroopers"], ["Attacked by", "Free French, October 23–24"]], text: ["A steep hill at the southern end of the front. From the top, Axis observers could see everything that moved in the south. The British used that: they built a false pipeline and dummy dumps for the observers to find."] },
    { id: "qattara", kind: "ridge", layer: "places", side: "nt", z: 0, go: 2.2, pr: 2, x: 28.34, y: 30.20, name: "The Qattara Depression", short: "Impassable for tanks", facts: [["Depth", "Large parts are below sea level; the lowest is about 435 feet (133 m) below"], ["Surface", "Salt marsh and soft sand"]],
      text: ["Steep cliffs and soft salt marsh made it impossible for heavy vehicles to cross this huge basin.", "In the desert, armies usually won by driving around the enemy's open southern side. At El Alamein there was no open side. An attacker had to go straight through."] },
    { id: "axmines", kind: "dline", layer: "mines", side: "ge", z: 2, go: 3, lines: A.axmines, view: ["garden", "belt1"], name: "The Devil's Gardens (Axis minefields)", sub: "About 445,000 to 500,000 mines", facts: [["Depth", "Up to about 5 miles (8 km)"], ["Kinds", "Mostly anti-tank mines, with some against people"]],
      text: ["The Axis built belts of mines with strongpoints between them. Cross-belts divided the area into boxes. Anyone who got through the first belt was caught in a box, under fire from all sides.", "Lines on this map are simplified from a published map."], know: "Old mines are still dangerous. They have killed and injured hundreds of people in this desert since the war." },
    { id: "almines", kind: "dline", layer: "mines", side: "us", z: 2, go: 3, lines: A.almines, name: "Allied minefields", facts: [["Laid", "From the summer of 1942"]], text: ["Eighth Army had laid its own minefields to stop Rommel. Before the attack, engineers opened gaps in them and marked the lanes. In the south the Axis had captured some British minefields in September and added them to its own defenses."] },
  ];

  // ------------------------------------------------------------------ units for the battle-plan maps
  const SIZE = { XXXX: "Army: here 100,000 or more", XXX: "Corps: two or more divisions", XX: "Division: on paper about 10,000 – 17,000; many Axis divisions were far smaller", X: "Brigade: a few thousand", III: "Regiment: about 2,000 – 3,000" };
  const U = (plan, side, id, x, y, type, size, short, name, facts, text, to, o) => {
    FEATURES.push(Object.assign({ id: "u-" + id, kind: "unit", plan, side, layer: { ge: "german", it: "italian", us: "allied" }[side], x, y, type, size, short, name,
      sub: SIZE[size], facts, text: [text], to: to || [], z: 0, lz: 0 }, o || {}));
  };
  const C = (n) => ["Commander", n], T = (t) => ["Task", t], K = (t) => ["Part of", t];
  const L = { label: "left" }, B = { label: "below" };
  const N = (nation, o) => Object.assign({ nation }, o || {});

  // --- 1. order of battle, October 23 (the whole front)
  U("oob", "us", "a9", 28.868, 30.902, "inf", "XX", "9th Australian", "9th Australian Division", [C("Lt. Gen. Leslie Morshead"), K("XXX Corps"), T("Right-hand end of the main attack")], "Very experienced. It had held Tobruk in the siege of 1941. In this battle it fought almost without a break along the coast, and it suffered more than a fifth of all Eighth Army losses.", null, N("Australia"));
  U("oob", "us", "h51", 28.872, 30.868, "inf", "XX", "51st Highland", "51st (Highland) Division", [C("Maj. Gen. Douglas Wimberley"), K("XXX Corps")], "Scottish. This was its first big battle in the desert. Its soldiers advanced to the sound of bagpipes. The tanks of the 1st Armoured Division were to follow through lanes in its sector.", null, N("Britain"));
  U("oob", "us", "nz2", 28.884, 30.835, "inf", "XX", "2nd New Zealand", "2nd New Zealand Division", [C("Lt. Gen. Bernard Freyberg"), K("XXX Corps"), T("Take the western end of Miteiriya Ridge")], "An experienced division with its own tank brigade, the British 9th Armoured. It included the 28th (Maori) Battalion.", null, N("New Zealand"));
  U("oob", "us", "sa1", 28.902, 30.800, "inf", "XX", "1st South African", "1st South African Division", [C("Maj. Gen. Dan Pienaar"), K("XXX Corps"), T("Take the eastern end of Miteiriya Ridge")], "It had held this part of the line since July. South Africa's laws of racial separation meant that Black South African soldiers were officially kept out of combat roles. Many served at the front anyway, for example as drivers and stretcher-bearers.", null, N("South Africa"));
  U("oob", "us", "i4", 28.905, 30.735, "inf", "XX", "4th Indian", "4th Indian Division", [C("Maj. Gen. Francis Tuker"), K("XXX Corps"), T("Raid along Ruweisat Ridge to mislead the enemy")], "All its soldiers were volunteers. Its brigades mixed Indian and British battalions. On November 4 its 5th Brigade made the last attack that opened the way out.", null, N("India and Britain"));
  U("oob", "us", "b50", 28.905, 30.640, "inf", "XX", "50th Northumbrian", "50th (Northumbrian) Division", [C("Maj. Gen. John Nichols"), K("XIII Corps")], "From the north of England. It also had the 1st Greek Brigade: soldiers who had escaped from occupied Greece.", null, N("Britain and Greece"));
  U("oob", "us", "b44", 28.985, 30.560, "inf", "XX", "44th Infantry", "44th (Home Counties) Division", [C("Maj. Gen. Ivor Hughes"), K("XIII Corps")], "It opened gaps in the southern minefields for the 7th Armoured Division.", null, N("Britain"));
  U("oob", "us", "t7", 29.03, 30.495, "arm", "XX", "7th Armoured", "7th Armoured Division (\"Desert Rats\")", [C("Maj. Gen. John Harding"), K("XIII Corps"), T("Keep the 21st Panzer Division in the south")], "The most famous British tank division. Its job was to look dangerous but not to lose many tanks, because it would be needed later.", null, N("Britain"));
  U("oob", "us", "ff", 29.06, 30.415, "inf", "X", "1st Free French", "1st Fighting French Brigade", [C("Brig. Gen. Marie-Pierre Koenig"), K("XIII Corps"), T("Attack Himeimat")], "It included Foreign Legion and colonial troops who refused to accept France's surrender in 1940. The attack on the steep hill failed.", null, N("Free France"));
  U("oob", "us", "t1", 29.06, 30.795, "arm", "XX", "1st Armoured", "1st Armoured Division", [C("Maj. Gen. Raymond Briggs"), K("X Corps"), T("Drive through the northern lanes")], "Many of its tanks were new American Shermans, the first tanks in the desert that could match most German ones.", null, N("Britain"));
  U("oob", "us", "t10", 29.09, 30.757, "arm", "XX", "10th Armoured", "10th Armoured Division", [C("Maj. Gen. Alexander Gatehouse"), K("X Corps"), T("Drive through the southern lanes to Miteiriya Ridge")], "It waited behind the front. Its tanks were hidden under canvas covers that made them look like trucks.", null, N("Britain"));
  U("oob", "us", "e8", 29.19, 30.86, "hq", "XXXX", "Eighth Army", "British Eighth Army", [C("Lt. Gen. Bernard Montgomery"), ["Men", "About 195,000"], ["Tanks ready", "1,029"]], "A true multinational army: soldiers from Britain, Australia, New Zealand, South Africa, India, Greece, France and other countries.", null, N("Allies", B));
  U("oob", "ge", "g164", 28.752, 30.917, "inf", "XX", "164th Light", "German 164th Light Division", [C("Maj. Gen. Carl-Hans Lungershausen"), K("Italian XXI Corps sector"), T("Hold the northern minefields")], "It was brought from Crete in the summer. Its battalions were mixed with Italian ones along the northern front.", null, L);
  U("oob", "it", "trento", 28.752, 30.835, "inf", "XX", "Trento", "Italian Trento Division", [K("XXI Corps")], "It stood in the path of the main attack and lost about half of its infantry in the first two days.", null, L);
  U("oob", "it", "bologna", 28.775, 30.735, "inf", "XX", "Bologna", "Italian Bologna Division", [K("XXI Corps")], "It had almost no trucks. When the retreat began, its men marched into the desert without enough water and were taken prisoner.", null, L);
  U("oob", "ge", "ramcke", 28.785, 30.672, "abn", "X", "Ramcke Brigade", "German Ramcke Parachute Brigade", [C("Maj. Gen. Hermann-Bernhard Ramcke")], "Four battalions of elite paratroopers, used as ordinary infantry. In the retreat they captured a British supply column, and about 600 of them drove back to their own lines.", null, L);
  U("oob", "it", "brescia", 28.760, 30.622, "inf", "XX", "Brescia", "Italian Brescia Division", [K("X Corps")], "It held the line south of the Deir el Mreir depression.", null, L);
  U("oob", "it", "folgore", 28.850, 30.530, "abn", "XX", "Folgore", "Italian Folgore Parachute Division", [C("Maj. Gen. Enrico Frattini"), K("X Corps")], "Elite paratroopers with very few heavy weapons. They held off much stronger forces in the south with light guns, mines and petrol bombs. Alexander called it the best of the Italian divisions.", null, L);
  U("oob", "it", "pavia", 28.77, 30.435, "inf", "XX", "Pavia", "Italian Pavia Division", [K("X Corps")], "It stood at the southern end beside the Folgore.", null, L);
  U("oob", "ge", "p15", 28.655, 30.905, "arm", "XX", "15th Panzer", "German 15th Panzer Division", [C("Maj. Gen. Gustav von Vaerst"), K("Afrika Korps"), T("Counterattack in the north")], "With the Italian Littorio Division it formed the northern reserve. By the evening of October 25 it was down to 31 tanks.", null, L);
  U("oob", "it", "littorio", 28.655, 30.800, "arm", "XX", "Littorio", "Italian Littorio Armored Division", [K("XX Corps")], "Its M13/40 and M14/41 tanks had thin armor and a small gun. They were outmatched by Shermans and Grants.", null, L);
  U("oob", "ge", "p21", 28.665, 30.580, "arm", "XX", "21st Panzer", "German 21st Panzer Division", [C("Maj. Gen. Heinz von Randow"), K("Afrika Korps"), T("Counterattack in the south")], "Axis leaders expected an attack in the south too. So half of their tanks waited there, far from the real battle.", null, L);
  U("oob", "it", "ariete", 28.625, 30.512, "arm", "XX", "Ariete", "Italian Ariete Armored Division", [K("XX Corps")], "The oldest Italian armored division in Africa. It was surrounded and destroyed on November 4 as it covered the retreat.", null, L);
  U("oob", "ge", "l90", 28.60, 30.985, "mot", "XX", "90th Light", "German 90th Light Division", [C("Lt. Gen. Theodor von Sponeck"), T("Guard the coast against a landing")], "A strong infantry division in trucks. On the first night British boats made a fake landing to keep it by the sea.", null, B);
  U("oob", "it", "trieste", 28.455, 30.985, "mot", "XX", "Trieste", "Italian Trieste Motorized Division", [K("XX Corps"), T("Reserve near El Daba")], "One of the few Italian divisions that had trucks.", null, B);
  U("oob", "ge", "paa", 28.49, 30.90, "hq", "XXXX", "Panzer Army Africa", "Panzer Army Africa", [C("Gen. Georg Stumme, then Rommel"), ["Men", "About 104,000 – 116,000"], ["Tanks ready", "547 (249 German, 298 Italian)"]], "Rommel was ill in Germany when the battle began. His stand-in, Stumme, died on the first morning. German and Italian units were mixed all along the front so that they could support each other.", null, B);

  // --- 2. the Allied plan: Lightfoot
  const X30 = K("XXX Corps (Lt. Gen. Oliver Leese)"), X10 = K("X Corps (Lt. Gen. Herbert Lumsden)");
  U("light", "us", "l9", 28.862, 30.893, "inf", "XX", "9th Australian", "9th Australian Division", [X30, T("Break in below the Tel el Eisa hills")], "Two of its brigades attacked. The third made noise and fired near the coast to confuse the enemy.", [[[28.835, 30.886], [28.79, 30.886], [28.752, 30.887]]], N("Australia"));
  U("light", "us", "l51", 28.872, 30.862, "inf", "XX", "51st Highland", "51st (Highland) Division", [X30, T("Break in toward Kidney Ridge")], "Its goals were named after Scottish towns. It had to capture a whole chain of strongpoints on a front that grew wider and wider.", [[[28.845, 30.860], [28.80, 30.858], [28.752, 30.856]]], N("Britain"));
  U("light", "us", "lnz", 28.890, 30.832, "inf", "XX", "2nd New Zealand", "2nd New Zealand Division", [X30, T("Take the western half of Miteiriya Ridge")], "Its tanks, the British 9th Armoured Brigade, were to follow right behind the infantry.", [[[28.862, 30.834], [28.82, 30.825], [28.776, 30.815]]], N("New Zealand"));
  U("light", "us", "lsa", 28.905, 30.802, "inf", "XX", "1st South African", "1st South African Division", [X30, T("Take the eastern half of Miteiriya Ridge")], "It guarded the left side of the main attack.", [[[28.882, 30.802], [28.85, 30.793], [28.826, 30.785]]], N("South Africa"));
  U("light", "us", "li4", 28.91, 30.757, "inf", "XX", "4th Indian", "4th Indian Division", [X30, T("Raids only")], "Small attacks made the Axis keep troops in the center.", [[[28.890, 30.752], [28.862, 30.742]]], N("India and Britain"));
  U("light", "us", "l1", 28.945, 30.882, "arm", "XX", "1st Armoured", "1st Armoured Division", [X10, T("Follow through the northern lanes")], "Engineers were to clear three lanes through the mines during the night. The tanks would drive through before sunrise and wait for the panzers on the far side.", [[[28.925, 30.877], [28.84, 30.873], [28.78, 30.871], [28.718, 30.872]]], N("Britain"));
  U("light", "us", "l10", 28.965, 30.835, "arm", "XX", "10th Armoured", "10th Armoured Division", [X10, T("Follow through the southern lanes, over Miteiriya Ridge")], "The tank commanders doubted the plan. They feared being stuck in narrow lanes at sunrise. That is close to what happened.", [[[28.94, 30.822], [28.87, 30.818], [28.80, 30.802], [28.742, 30.790]]], N("Britain"));
  U("light", "ge", "x164", 28.735, 30.915, "inf", "XX", "164th Light", "German 164th Light Division", [T("Hold every position")], "Its strongpoints stood between the mine belts.", null, L);
  U("light", "it", "xtr", 28.745, 30.842, "inf", "XX", "Trento", "Italian Trento Division", [T("Hold every position")], "Its battalions were placed next to German ones.", null, L);
  U("light", "ge", "x15", 28.665, 30.905, "arm", "XX", "15th Panzer", "German 15th Panzer Division", [T("Counterattack quickly in small groups")], "Split into battle groups close behind the front.", [[[28.685, 30.893], [28.712, 30.885]]], L);
  U("light", "it", "xlit", 28.668, 30.820, "arm", "XX", "Littorio", "Italian Littorio Armored Division", [T("Counterattack beside the 15th Panzer")], "Also split into groups, mixed with German units.", [[[28.688, 30.825], [28.716, 30.835]]], L);

  // --- 3. the Axis plan
  U("axis", "ge", "k164", 28.752, 30.917, "inf", "XX", "164th Light", "German 164th Light Division", [T("Hold the strongest part of the line")], "The northern sector protected the coast road. Axis leaders knew that it was the vital one.", null, L);
  U("axis", "it", "ktr", 28.752, 30.835, "inf", "XX", "Trento", "Italian Trento Division", [K("XXI Corps")], "Like a corset, German battalions were placed between Italian ones to stiffen the line.", null, L);
  U("axis", "it", "kbo", 28.775, 30.735, "inf", "XX", "Bologna", "Italian Bologna Division", [K("XXI Corps")], "It held the center.", null, L);
  U("axis", "ge", "kra", 28.785, 30.672, "abn", "X", "Ramcke", "German Ramcke Parachute Brigade", [T("Strengthen the Italian divisions")], "Its battalions were spread along the line.", null, L);
  U("axis", "it", "kbr", 28.760, 30.622, "inf", "XX", "Brescia", "Italian Brescia Division", [K("X Corps")], "It held the line between the center and the south.", null, L);
  U("axis", "it", "kfo", 28.850, 30.530, "abn", "XX", "Folgore", "Italian Folgore Parachute Division", [K("X Corps")], "It held the south with rifles, light guns and mines.", null, L);
  U("axis", "ge", "kn", 28.635, 30.870, "arm", "XX", "15th Panzer + Littorio", "Northern armored reserve", [["Units", "15th Panzer and Littorio Divisions"], T("Close any hole in the north")], "Before the Allied tanks could get out of the minefields, this group was to throw them back.", [[[28.66, 30.872], [28.70, 30.872], [28.738, 30.876]], [[28.66, 30.860], [28.70, 30.845], [28.745, 30.818]]], Object.assign({ nation: "Germany and Italy" }, L));
  U("axis", "ge", "ks", 28.655, 30.560, "arm", "XX", "21st Panzer + Ariete", "Southern armored reserve", [["Units", "21st Panzer and Ariete Divisions"], T("Close any hole in the south")], "Rommel normally kept his tanks together. Now he had too little fuel to move them far, and he did not know where the attack would come. So he split them.", [[[28.685, 30.565], [28.76, 30.57], [28.825, 30.575]], [[28.685, 30.545], [28.77, 30.50], [28.895, 30.475]]], Object.assign({ nation: "Germany and Italy" }, L));
  U("axis", "ge", "k90", 28.60, 30.985, "mot", "XX", "90th Light", "German 90th Light Division", [T("Guard the coast and wait in reserve")], "Rommel feared a landing behind his front.", null, B);
  U("axis", "us", "k30", 28.905, 30.855, "inf", "XXX", "XXX Corps", "British XXX Corps", [C("Lt. Gen. Oliver Leese")], "The Axis saw signs of an attack but did not know the day or the place.", null, N("Allies"));
  U("axis", "us", "k13", 29.00, 30.560, "inf", "XXX", "XIII Corps", "British XIII Corps", [C("Lt. Gen. Brian Horrocks")], "Because of the Allied deception plan, this sector looked more dangerous than it was.", null, N("Allies"));

  // --- 4. Supercharge
  U("super", "us", "s151", 28.765, 30.887, "inf", "X", "151st Brigade", "151st (Durham) Brigade", [K("50th Division, under New Zealand command"), T("Clear the northern half of the lane")], "Three battalions from County Durham. They reached their goal at about 6 a.m.", [[[28.752, 30.886], [28.72, 30.886], [28.694, 30.886]]], N("Britain"));
  U("super", "us", "s152", 28.765, 30.864, "inf", "X", "152nd Brigade", "152nd Brigade", [K("51st (Highland) Division, under New Zealand command"), T("Clear the southern half of the lane")], "Seaforth and Cameron Highlanders. They reached their goal before sunrise.", [[[28.752, 30.866], [28.72, 30.867], [28.694, 30.868]]], N("Britain"));
  U("super", "us", "smaori", 28.768, 30.910, "inf", "X", "28th Maori", "28th (Maori) Battalion", [K("2nd New Zealand Division"), T("Protect the northern side")], "One battalion (fewer than 1,000 soldiers) that took an important strongpoint beside the lane.", [[[28.755, 30.907], [28.738, 30.904], [28.726, 30.902]]], N("New Zealand", { sub: "Battalion: up to about 800" }));
  U("super", "us", "s9", 28.800, 30.876, "arm", "X", "9th Armoured Brigade", "9th Armoured Brigade", [C("Brig. John Currie"), T("Charge the gun line on the Rahman Track")], "It began the night march with 132 tanks. Only 94 reached the start line. After half an hour of fighting 24 could still run.", [[[28.788, 30.8765], [28.73, 30.877], [28.672, 30.874]]], N("Britain"));
  U("super", "us", "s1", 28.835, 30.858, "arm", "XX", "1st Armoured", "1st Armoured Division", [K("X Corps"), T("Pass through the hole and destroy the panzers")], "It could not break through at once. But in the open it drew the panzers into a battle that they could not afford.", [[[28.815, 30.853], [28.76, 30.851], [28.70, 30.853], [28.668, 30.838]]], N("Britain"));
  U("super", "us", "saus", 28.795, 30.925, "inf", "XX", "9th Australian", "9th Australian Division", [T("Keep the Axis busy on the coast")], "For days it had drawn the best German units toward the sea. That left the place south of Point 29 weaker.", null, N("Australia"));
  U("super", "ge", "z90", 28.735, 30.935, "mot", "XX", "90th Light", "German 90th Light Division", [T("Hold the coast road")], "Rommel sent it here because he expected the next attack along the coast.", null, L);
  U("super", "ge", "z21", 28.675, 30.915, "arm", "XX", "21st Panzer", "German 21st Panzer Division", [T("Counterattack from the north")], "It had moved up from the south on October 26 and did not have the fuel to go back.", [[[28.678, 30.906], [28.682, 30.897]]], L);
  U("super", "ge", "z15", 28.645, 30.825, "arm", "XX", "15th Panzer", "German 15th Panzer Division", [T("Counterattack from the southwest")], "On November 1 the two panzer divisions had 102 tanks fit to fight.", [[[28.657, 30.832], [28.680, 30.850]]], B);
  U("super", "it", "zlit", 28.680, 30.812, "arm", "XX", "Littorio", "Italian Littorio Armored Division", [T("Counterattack beside the 15th Panzer")], "The Littorio and Trieste Divisions together had 65 tanks left.", [[[28.692, 30.822], [28.700, 30.846]]], B);
  U("super", "ge", "zguns", 28.648, 30.872, "art", "III", "Anti-tank guns", "The gun line on the Rahman Track", [["Guns", "German 50 mm and Italian 47 mm guns, with about 24 of the feared 88 mm guns"]], "The guns were dug in along the track. When the sun rose behind the British tanks, the gunners saw them as dark shapes.", null, { label: "left", sub: "Many batteries" });

  const PLANMAPS = [
    { id: "oob", name: "Order of battle", title: "Who stood where on October 23, 1942", view: [28.30, 30.34, 29.30, 31.03], front: "d23",
      lead: "An \"order of battle\" lists the units on each side and where they are. Click any symbol to learn about that unit.",
      points: [["Allied layout", "Montgomery put five infantry divisions of XXX Corps in the north for the main attack. XIII Corps held the south. The tanks of X Corps waited out of sight behind the front."],
        ["Axis layout", "Infantry held the minefields, with German and Italian battalions side by side. Half of the tanks waited in the north and half in the south, close behind the line."],
        ["Look closely", "Turn the German and Italian units on and off. More than half of the Axis soldiers and tanks were Italian. Most infantry divisions had few trucks. Why would that matter in a retreat?"]] },
    { id: "light", name: "Allied plan: Lightfoot", title: "Allied plan: Operation Lightfoot, October 23", view: [28.58, 30.74, 29.04, 30.945], front: "d23",
      lead: "Infantry would go first at night, because most anti-tank mines do not explode under a person's weight. Engineers would follow and clear lanes for the tanks. Solid arrows show the planned moves.",
      points: [["Allied goal", "Break into the minefields in the north, get the tanks through before sunrise, and stand where the panzers would have to attack them."],
        ["Allied idea: \"crumbling\"", "Montgomery did not expect a quick breakthrough. He wanted to wear down the Axis infantry bit by bit. The panzers would have to come to its rescue, and then they would be destroyed by guns and tanks. He expected about twelve days of hard fighting."],
        ["Allied trick in the south", "XIII Corps attacked in the south at the same time, so that the 21st Panzer Division would stay there."],
        ["Weak point", "Everything depended on clearing miles of mines in one night."]] },
    { id: "axis", name: "Axis plan", title: "Axis plan: hold the line, then counterattack", view: [28.36, 30.38, 29.16, 31.02], front: "d23",
      lead: "Rommel could not retreat far, because most of his infantry had no trucks, and he did not have fuel for a battle of movement. So he built the deepest minefields ever seen in Africa.",
      points: [["Axis goal", "Stop the attack inside the minefields, and destroy it there with fast counterattacks."],
        ["Axis idea: defense in depth", "A thin line of outposts stood in front. Behind it came mine belts, then the main line 1 to 2 miles back, then the anti-tank guns, and behind them the tanks. Each layer would slow the attacker and cost him men."],
        ["Axis reserves", "The tanks were split between north and south. Each group had to be near, because there was no fuel for long drives."],
        ["Weak point", "If one armored group had to move to help the other, it would not have the fuel to drive back."]] },
    { id: "super", name: "Supercharge", title: "Allied plan: Operation Supercharge, November 2", view: [28.62, 30.80, 28.87, 30.945], front: "n1",
      lead: "After nine days of fighting, Montgomery gathered fresh troops for one more hard blow just south of the place where the Axis expected it.",
      points: [["Allied goal", "Cut a lane 4,000 yards wide and 4,000 yards deep through the last defenses, then smash the gun line on the Rahman Track."],
        ["Allied method", "Infantry at night behind a moving wall of shells (a creeping barrage), then tanks before sunrise. This time the tanks had to go on, even if the infantry failed."],
        ["Axis answer", "Anti-tank guns along the track, and the last panzers on both sides of the hole."],
        ["The cost", "Montgomery told Freyberg that he was ready to lose every tank of the 9th Armoured Brigade if that opened the way."]] },
  ];

  // ------------------------------------------------------------------ the battle, step by step
  const PHASES = [
    { id: "p0", name: "Preparation", dates: "Sep – Oct 22", sum: "The Allies build up and train. They hide the real attack behind a huge trick. The Axis lays mines." },
    { id: "p1", name: "1. Break-in", dates: "Oct 23 – 25", sum: "Infantry breaks into the minefields at night, but the tanks get stuck in the narrow lanes." },
    { id: "p2", name: "2. Crumbling", dates: "Oct 25 – Nov 1", sum: "Small, hard attacks wear the Axis down. Rommel uses up his tanks and fuel in counterattacks." },
    { id: "p3", name: "3. Supercharge", dates: "Nov 2 – 4", sum: "A new night attack reaches the last gun line. After the biggest tank battle, the Axis front breaks." },
    { id: "p4", name: "4. Pursuit", dates: "Nov 4 – 11", sum: "Rommel escapes along the coast with what is left. His army leaves Egypt for good." },
  ];
  const STEPS = [
    { phase: "p0", day: "Sep – Oct 22", date: "September to October 22, 1942", title: "A giant trick in the desert", view: [28.55, 30.36, 29.45, 30.98], front: "d23",
      arrows: [[[[29.42, 30.86], [29.25, 30.80], [29.06, 30.81]], "us"], [[[29.36, 30.74], [29.24, 30.62], [29.10, 30.52]], "us", true]],
      ge: "The Axis knows that an attack will come, but not where or when. Its soldiers lay hundreds of thousands of mines. Rommel is ill and flies home on September 23. Gen. Stumme takes his place.",
      us: "Montgomery refuses to attack before his army is ready. New American Sherman tanks arrive and soldiers practice crossing minefields. Operation Bertram hides it all: in the north, tanks and guns are disguised as trucks. In the south, dummy tanks and a false water pipeline suggest a later attack there.",
      chGe: "Every shell and every gallon of fuel comes over the sea and then hundreds of miles by road. Allied planes and submarines sink many ships.",
      chUs: "You cannot hide an army in flat, open desert. You can only make the enemy draw the wrong conclusion.",
      decide: { q: "You are Montgomery. Prime Minister Churchill wants an attack in September. What do you tell him?", options: [
        ["Attack in September, before the Axis lays more mines.", "This had a real argument behind it: the minefields grew every week. But the new tanks had only just arrived and many troops were untrained."],
        ["Wait until late October.", "This is what happened. Montgomery and Alexander insisted on more training and on a full moon, because engineers needed light to find mines. It was also timed to come about two weeks before the Allied landings in Morocco and Algeria."],
        ["Stay on defense and let Rommel attack again.", "Rommel no longer had the fuel for it. And Britain badly needed a victory before the landings in French North Africa."]] },
      marks: [[28.95, 30.45, "False pipeline", "A fake pipeline made of old cans \"grew\" southward at a speed that pointed to an attack in November.", "right"], [29.06, 30.81, "Hidden tanks", "Over 700 covers, called sunshields, turned tanks into harmless-looking trucks.", "right"], [28.80, 30.66, "Mines", "About half a million mines lie between the armies."]] },
    { phase: "p1", day: "Oct 23", date: "The night of Friday, October 23, 1942", title: "The guns open fire", view: [28.66, 30.73, 29.02, 30.945], front: "d23",
      arrows: [[[[28.835, 30.888], [28.795, 30.888], [28.762, 30.889]], "us"], [[[28.842, 30.860], [28.805, 30.858], [28.775, 30.857]], "us"], [[[28.858, 30.832], [28.82, 30.824], [28.782, 30.813]], "us"], [[[28.878, 30.802], [28.855, 30.794], [28.832, 30.787]], "us"]],
      ge: "The shelling cuts telephone lines, so headquarters cannot understand what is happening. Stumme holds back his own artillery to save ammunition. Small outposts fight on, even after they are surrounded.",
      us: "At 9:40 p.m. nearly 900 guns fire at the same moment along the front. At 10 p.m. four infantry divisions walk forward under a full moon. Behind them, engineers search for mines by hand and with new electronic detectors. They mark the lanes with tape and lamps.",
      chGe: "With lines cut and guns under fire, the first counterattacks are slow and small.",
      chUs: "Smoke and dust make it almost impossible to see. Lanes are only 24 feet wide. The mine belts are deeper than the maps show.",
      marks: [[28.90, 30.865, "Barrage", "In five and a half hours the guns fired about 529,000 shells."], [28.79, 30.858, "Infantry first", "Mines made for tanks usually do not explode under a soldier's foot. That is why the operation was called Lightfoot."], [28.83, 30.80, "South Africans and New Zealanders", "They head for Miteiriya Ridge.", "left"]] },
    { phase: "p1", day: "Oct 24", date: "Saturday, October 24, 1942", title: "Traffic jam in the minefield", view: [28.62, 30.73, 29.0, 30.945], front: "d24", old: "d23",
      arrows: [[[[28.93, 30.875], [28.85, 30.872], [28.785, 30.871]], "us"], [[[28.93, 30.822], [28.86, 30.818], [28.81, 30.806]], "us"], [[[28.67, 30.885], [28.70, 30.878], [28.732, 30.872]], "ge"], [[[28.67, 30.825], [28.70, 30.832], [28.735, 30.842]], "it"]],
      ge: "Stumme drives to the front to see for himself. His car comes under fire and he dies of a heart attack. Gen. von Thoma takes over for the moment. In the evening tanks of the 15th Panzer and Littorio Divisions counterattack near Kidney Ridge.",
      us: "By sunrise the infantry has taken about half of its goals, including most of Miteiriya Ridge. But no tanks have broken out. Hundreds of vehicles stand nose to tail in the narrow lanes. Planes fly over 1,000 missions to protect them.",
      chGe: "The army has lost its commander, and nobody is sure where the main attack is.",
      chUs: "The plan needed open lanes before sunrise. In daylight, tanks that come over the ridge are hit by hidden anti-tank guns.",
      marks: [[28.80, 30.792, "Miteiriya Ridge", "The ridge is taken, but a tank on top of it is a perfect target.", "right"], [28.79, 30.872, "Blocked lanes", "Dust, mines and wrecks stop the 1st Armoured Division."], [28.738, 30.860, "First tank battle", "Over 100 tanks fight near Kidney Ridge. About half of them are knocked out by dark.", "left"]] },
    { phase: "p1", day: "Oct 24 – 25", date: "The night of October 24 to October 25, 1942", title: "An argument at 3:30 in the morning", view: [28.60, 30.38, 29.22, 30.93], front: "d24", old: "d23",
      arrows: [[[[28.86, 30.815], [28.81, 30.800], [28.775, 30.788]], "us", true], [[[29.05, 30.52], [28.99, 30.53], [28.94, 30.535]], "us", true], [[[29.04, 30.40], [29.005, 30.382]], "us", true]],
      ge: "In the south, the Folgore and the Ramcke paratroopers hold their line. The 21st Panzer Division stays there, as the Allies hoped. Axis planes set fire to a column of 25 British trucks, and the flames light up the target area all night.",
      us: "The 10th Armoured Division tries to get past Miteiriya Ridge in the dark and fails. Its commanders want to stop. Montgomery is woken at 3:30 a.m. He listens and says that the plan must go on. In the south, the 7th Armoured Division loses 31 tanks and the Free French are thrown back from Himeimat.",
      chGe: "The defense works, but it eats up men, fuel and shells that cannot be replaced.",
      chUs: "Infantry and tank commanders blame each other. They have not trained together enough.",
      decide: { q: "You are Montgomery. Your tank commanders say that driving on will destroy their divisions. What do you do?", options: [
        ["Order them to push on.", "This is what Montgomery did, although he then sent forward fewer tanks. The attack still failed that night, but it showed that he would not let the battle stop."],
        ["Stop the whole battle and try again next month.", "British attacks in the desert had often ended this way. It would have given the Axis time to close the gaps and lay new mines."],
        ["Change direction.", "This came next. Within a day he gave up the push south from the ridge and moved the main effort north, to the Australians."]] },
      marks: [[28.79, 30.795, "10th Armoured", "Caught by bombs and by guns on the far side of the ridge.", "left"], [28.94, 30.535, "7th Armoured", "Stuck between two minefields in the south.", "right"], [28.985, 30.378, "Himeimat", "The Free French attack fails on the steep, sandy slopes.", "right"]] },
    { phase: "p2", day: "Oct 25 – 26", date: "October 25 to 26, 1942", title: "Rommel returns; Point 29 falls", view: [28.62, 30.78, 28.96, 30.96], front: "d26", old: "d24",
      arrows: [[[[28.79, 30.892], [28.77, 30.896], [28.756, 30.900]], "us"], [[[28.68, 30.925], [28.71, 30.917], [28.735, 30.908]], "ge"], [[[28.685, 30.885], [28.71, 30.890], [28.731, 30.895]], "it"]],
      ge: "Rommel leaves the hospital and is back at the front on the evening of October 25. The 15th Panzer Division has only 31 tanks left, and there is fuel for about three days. He decides that the small hill called Point 29 must be taken back.",
      us: "Montgomery changes his plan. The push south from Miteiriya Ridge is stopped. At midnight Australians riding on small armored vehicles rush Point 29 and take it with 240 prisoners. Captured maps had shown them the way through the mines.",
      chGe: "Every counterattack drives into waves of bombs and shells. Point 29 stays in Allied hands.",
      chUs: "About 4,600 soldiers of XXX Corps have been killed, wounded or lost so far. Some battalions are running out of riflemen.",
      marks: [[28.752, 30.900, "Point 29", "From here the Australians can watch the whole coastal area and guide their guns.", "right"], [28.68, 30.925, "Counterattacks", "German and Italian troops attack the hill for days."]] },
    { phase: "p2", day: "Oct 26 – 27", date: "October 26 to 27, 1942", title: "Outpost Snipe and the sunken tankers", view: [28.62, 30.78, 28.90, 30.94], front: "d26",
      arrows: [[[[28.66, 30.80], [28.685, 30.818], [28.706, 30.836]], "ge"], [[[28.655, 30.855], [28.68, 30.850], [28.703, 30.845]], "it"], [[[28.755, 30.848], [28.735, 30.845], [28.722, 30.843]], "us"]],
      ge: "Rommel brings the 21st Panzer Division north and uses his fresh tanks to attack. At Snipe they drive straight into hidden guns. On October 26 Allied planes sink the tankers Proserpina and Tergestea near Tobruk. Most of the fuel that Rommel was counting on is gone.",
      us: "About 300 riflemen with 19 anti-tank guns dig in alone in front of the line. All day they are attacked and even shelled by mistake by their own side. They still destroy about 32 tanks. Meanwhile Montgomery pulls divisions out of the line to build a new reserve.",
      chGe: "The 21st Panzer Division has used so much fuel that it cannot go back south. Rommel has only one chance left.",
      chUs: "Units get lost in the dark. Because nobody knew exactly where Snipe was, no fresh troops came to take it over, and it was given up that night.",
      decide: { q: "You are Rommel. You are short of fuel. Should you bring the 21st Panzer Division from the south to the north?", options: [
        ["Yes, move it north.", "This is what Rommel did. He guessed correctly that the main attack was in the north. But the move used fuel that he could not replace. The south now had almost no tanks."],
        ["No, keep it in the south.", "Then the 15th Panzer and Littorio Divisions would have fought almost alone in the north, where they were already very weak."],
        ["Retreat now, while there is still some fuel.", "Some historians think this was his best chance to save the army. But most of the infantry had no trucks, and Hitler and Mussolini wanted him to hold."]] },
      marks: [[28.716, 30.842, "Snipe", "One of the most famous small actions of the battle.", "right"], [28.720, 30.872, "Woodcock", "A second outpost was planned here, but the troops did not reach it in the dark.", "right"], [28.66, 30.80, "21st Panzer arrives", "It comes from the south and cannot return."]] },
    { phase: "p2", day: "Oct 28 – Nov 1", date: "October 28 to November 1, 1942", title: "The Australians pull Rommel north", view: [28.62, 30.83, 28.92, 30.98], front: "n1", old: "d26",
      arrows: [[[[28.757, 30.908], [28.765, 30.920], [28.778, 30.930]], "us"], [[[28.782, 30.931], [28.797, 30.926], [28.806, 30.919]], "us"], [[[28.66, 30.965], [28.71, 30.958], [28.752, 30.940]], "ge"], [[[28.69, 30.945], [28.725, 30.935], [28.748, 30.925]], "ge"]],
      ge: "Rommel's large attack on October 28 is broken up by bombs before it starts. The report that evening counts 81 German and 197 Italian tanks fit to fight. He sends the 90th Light Division and then part of the 21st Panzer to the coast to save the troops who are almost trapped there.",
      us: "On two nights the Australians attack north across the railway and the road. Losses are terrible: some companies are down to a handful of men. But they pull the best German units to the coast. The Allies still have about 800 tanks. Montgomery moves his final attack farther south.",
      chGe: "All reserves are now in the fight. There is nothing left for a new emergency.",
      chUs: "In London, Churchill is angry that there is no breakthrough. Montgomery must explain why he has taken troops out of the line.",
      decide: { q: "You are Montgomery. Where should the final attack come?", options: [
        ["Along the coast road, behind the Australians.", "This was his first choice. Then intelligence showed that the 90th Light Division had moved there. The strongest German troops would have been waiting."],
        ["Farther south, near Kidney Ridge, where there are more Italian troops.", "This is what he chose. It struck near the seam between German and Italian units while Rommel was looking at the coast."],
        ["In the far south, near Himeimat.", "It would have taken days to move the army there through minefields, and the south was far from the coast road, the goal that mattered."]] },
      marks: [[28.785, 30.929, "Across the railway", "Sgt. William Kibby and others keep going after most of their company has been hit. He is killed on October 31 and receives the Victoria Cross.", "right"], [28.812, 30.917, "Thompson's Post", "Germans and Italians here are nearly cut off.", "right"], [28.70, 30.955, "90th Light", "Rommel's last infantry reserve moves to the coast."]] },
    { phase: "p3", day: "Nov 2", date: "Monday, November 2, 1942, before sunrise", title: "Supercharge: into the guns", view: [28.62, 30.815, 28.85, 30.935], front: "n2", old: "n1",
      arrows: [[[[28.745, 30.886], [28.72, 30.886], [28.696, 30.886]], "us"], [[[28.745, 30.867], [28.72, 30.867], [28.696, 30.868]], "us"], [[[28.80, 30.877], [28.74, 30.8765], [28.674, 30.875]], "us"], [[[28.755, 30.908], [28.738, 30.905], [28.727, 30.902]], "us"]],
      ge: "Planes bomb the Axis lines for seven hours, and then about 360 guns open fire. Two battalions are overrun. But along the Rahman Track German and Italian anti-tank guns wait, among them about 24 of the 88 mm guns.",
      us: "At 1:05 a.m. two British brigades and the Maori Battalion advance 4,000 yards behind a wall of shells. Then the 9th Armoured Brigade attacks the gun line. It starts half an hour late. The sun rises behind it, and the tanks stand out against the bright sky. Of 94 tanks, 24 can still run. They have destroyed about 35 guns.",
      chGe: "The line is close to breaking. Nearly every gun and man is already at the front.",
      chUs: "The brigade opened a crack, not a hole. The 1st Armoured Division arrives behind it, too late to rush through.",
      marks: [[28.72, 30.877, "The lane", "Infantry clears a corridor about 4,000 yards wide.", "right"], [28.674, 30.877, "Gun line", "230 of the 400 men in the 9th Armoured Brigade's tanks are killed, wounded or captured.", "left"], [28.727, 30.902, "28th Maori Battalion", "It protects the northern side of the lane.", "right"]] },
    { phase: "p3", day: "Nov 2", date: "Monday, November 2, 1942, daytime", title: "The tank battle of Tel el Aqqaqir", view: [28.60, 30.80, 28.84, 30.93], front: "n2",
      arrows: [[[[28.675, 30.925], [28.680, 30.910], [28.686, 30.898]], "ge"], [[[28.640, 30.825], [28.660, 30.838], [28.682, 30.853]], "ge"], [[[28.655, 30.812], [28.680, 30.828], [28.700, 30.849]], "it"], [[[28.74, 30.874], [28.715, 30.873], [28.697, 30.873]], "us"]],
      ge: "Rommel attacks the Allied corridor from two sides with almost every tank he has left. The Allies read the radio orders and know that the attack is coming. About 100 Axis tanks are lost. That evening von Thoma reports that he will have at most 35 German tanks the next day.",
      us: "The 1st Armoured Division does not try to rush forward. It lets the panzers attack its tanks and hidden guns, while bombers strike them from above. Eighth Army can lose many tanks and still fight the next day.",
      chGe: "Rommel decides to begin a retreat that night. He tells Hitler that his army is exhausted.",
      chUs: "The gun line still holds. The Allies do not yet know that Rommel is planning to leave.",
      marks: [[28.652, 30.843, "Tel el Aqqaqir", "The center of the last Axis line.", "right"], [28.697, 30.873, "1st Armoured", "About 100 Axis tanks are lost in front of its tanks and guns.", "right"]] },
    { phase: "p3", day: "Nov 3", date: "Tuesday, November 3, 1942", title: "Hitler: \"victory or death\"", view: [28.36, 30.72, 28.90, 31.06], front: "n2",
      arrows: [[[[28.66, 30.985], [28.58, 31.002], [28.50, 31.014]], "ge", true], [[[28.70, 30.858], [28.685, 30.838], [28.675, 30.820]], "us", true]],
      ge: "The first units are already driving west when an order from Hitler arrives at 1:30 p.m. There can be \"no other thought but to stand fast.\" The soldiers have only one way, \"to victory or death.\" Rommel is shocked, but he obeys and stops most of the retreat.",
      us: "British attacks on the Rahman Track fail again. But pilots see columns on the coast road, and the Desert Air Force flies 1,208 missions, its busiest day of the battle. Indian and Scottish infantry get ready for a new attack farther south.",
      chGe: "The order costs about a day. For Italian infantry without trucks, that day was the last chance to get away.",
      chUs: "The commanders must decide quickly: is the enemy really leaving, and how can he be cut off?",
      decide: { q: "You are Rommel. Hitler orders you to hold every yard. What do you do?", options: [
        ["Obey.", "This is what Rommel did at first. He later regretted it. The delay helped to destroy the Italian divisions and much of his own force."],
        ["Ignore the order and retreat at once.", "He could have saved more soldiers, but open disobedience to Hitler was very dangerous. A day later he did order the retreat, before he had Hitler's permission."],
        ["Surrender.", "No one in his headquarters suggested it. Surrender before defeat was almost unthinkable for a German field marshal in 1942."]] },
      marks: [[28.55, 31.003, "Coast road", "Allied planes attack the trucks that are heading west.", "left"], [28.667, 30.852, "Rahman Track", "The gun line stops the British tanks once more.", "right"]] },
    { phase: "p3", day: "Nov 4", date: "Wednesday, November 4, 1942", title: "Breakthrough", view: [28.36, 30.64, 28.92, 31.03], front: "n4", old: "n2",
      arrows: [[[[28.70, 30.800], [28.66, 30.788], [28.625, 30.780]], "us"], [[[28.67, 30.815], [28.58, 30.835], [28.52, 30.89], [28.49, 30.95]], "us"], [[[28.66, 30.775], [28.55, 30.78], [28.43, 30.83]], "us"], [[[28.62, 30.985], [28.52, 31.005], [28.42, 31.02]], "ge", true]],
      ge: "The Ariete Division fights to the end and is destroyed by British tanks. Von Thoma, commander of the Afrika Korps, is captured. At 5:30 p.m. Rommel orders a general retreat without waiting for Hitler's answer. Hitler's permission comes the next morning.",
      us: "During the night the 5th Indian Brigade attacks behind a moving barrage, several miles south of Tel el Aqqaqir. At sunrise the way around the gun line is open. Three armored divisions drive into the open desert.",
      chGe: "Trucks go to the motorized German units first. Most Italian infantry in the center and south are left behind without water or transport.",
      chUs: "Three divisions crowd into the same narrow gaps, in the dust, with their supply trucks far behind.",
      marks: [[28.64, 30.780, "5th Indian Brigade", "The last attack of the battle opens the way.", "right"], [28.50, 30.84, "Ariete destroyed", "Its last radio message said that it was surrounded and still fighting."], [28.60, 30.99, "Retreat", "Rommel saves what can still move.", "left"]] },
    { phase: "p4", day: "Nov 5 – 7", date: "November 5 to 7, 1942", title: "The chase and the rain", view: [27.10, 30.30, 28.95, 31.50], front: "n7", old: "n5",
      arrows: [[[[28.55, 30.97], [28.40, 31.00], [28.20, 31.02]], "us"], [[[28.55, 30.84], [28.25, 30.90], [27.98, 31.03]], "us"], [[[28.45, 30.78], [28.00, 30.75], [27.62, 30.85], [27.50, 30.98]], "us", true], [[[28.25, 31.06], [27.85, 31.13], [27.45, 31.27]], "ge"]],
      ge: "The remains of the German divisions race west on the single coast road. On November 5 a column is caught at Galal. On November 6 the 21st Panzer Division runs out of fuel and leaves most of its last tanks behind.",
      us: "Tanks turn toward the coast again and again to cut the road: at El Daba, Galal, Fuka and Matruh. Each time most of the enemy has just left. On the afternoon of November 6 heavy rain turns the desert into mud. Trucks with fuel cannot reach the tanks.",
      chGe: "The army is now only a few thousand fighting men with a small number of tanks.",
      chUs: "The tanks carried too little fuel, and the turns toward the coast were too short. Historians still argue about whether Rommel should have been caught.",
      marks: [[28.182, 31.037, "Galal", "Allied tanks report 44 enemy tanks destroyed or captured.", "right"], [27.918, 31.073, "Fuka", "The trap closes too late."], [27.55, 30.85, "Stuck", "Tanks out of fuel, trucks deep in mud.", "right"], [28.60, 30.62, "Left behind", "Thousands of Italian soldiers in the south wait for water and are taken prisoner.", "right"]] },
    { phase: "p4", day: "Nov 8 – 13", date: "November 8 to 13, 1942, and after", title: "Egypt is safe", view: [27.0, 29.9, 30.2, 31.6], front: "n8", old: "n7",
      arrows: [[[[28.95, 30.90], [28.40, 31.00], [27.80, 31.06], [27.10, 31.28]], "us"]],
      ge: "Rommel keeps retreating: out of Egypt by November 11, past Tobruk on November 13, and at last to Tunisia, about 1,400 miles from El Alamein. On November 8 American and British troops land in Morocco and Algeria. The Axis in Africa is now between two armies.",
      us: "Church bells ring in Britain on November 15 for the first time since 1940. Tobruk is freed on November 13 and Tripoli on January 23, 1943. In May 1943 about a quarter of a million Axis soldiers surrender in Tunisia.",
      chGe: "Hitler now sends many fresh troops to Tunisia. They come too late to change the result, and most of them are captured.",
      chUs: "Every mile forward makes the supply line longer. Now the Allies have the problem that Rommel had in October.",
      marks: [[27.24, 31.35, "Mersa Matruh", "Empty when the Allies arrive on November 8.", "right"], [28.955, 30.822, "El Alamein", "The Axis never came this close to the Suez Canal again.", "right"]] },
  ];

  return { SIDES, LAYERS, PRESETS, VIEWS, COMPARE, LABELS, FEATURES, PLANMAPS, PHASES, STEPS };
})();
