// The Battle of Stalingrad: map features, plans and battle steps. All positions are [longitude, latitude] and approximate.
window.STALINGRAD = (() => {
  "use strict";

  const SIDES = {
    ge: { name: "Germany", light: "#40566e", dark: "#a5bdd8" },
    su: { name: "Soviet Union", light: "#b3261e", dark: "#ff8f85" },
    al: { name: "Germany's allies", light: "#8a5a0b", dark: "#e3b35c" },
    cv: { name: "Civilians", light: "#6b4a9c", dark: "#c3a8f0" },
    nt: { name: "Place", light: "#4c525d", dark: "#b9bfcb" },
  };

  const LAYERS = [
    { id: "places", name: "Places & landmarks" },
    { id: "defenses", name: "Soviet defenses in the city" },
    { id: "lines", name: "Soviet defense lines" },
    { id: "german", name: "German units & moves" },
    { id: "allies", name: "Units of Germany's allies" },
    { id: "soviet", name: "Soviet units & moves" },
    { id: "battle", name: "Front line & battle movements" },
    { id: "transport", name: "Streets & railways" },
    { id: "relief", name: "Hills (shading)" },
    { id: "grid", name: "Compass & scale" },
  ];
  const PRESETS = {
    overview: ["places", "transport", "relief", "grid"],
    defenses: ["defenses", "lines", "transport", "relief", "grid"],
    plan: ["german", "allies", "soviet", "transport", "relief", "grid"],
    battle: ["battle", "transport", "relief", "grid"],
  };
  // [west, south, east, north]
  const VIEWS = {
    city: [44.40, 48.63, 44.68, 48.87],
    region: [41.0, 47.3, 45.7, 50.05],
    center: [44.495, 48.695, 44.565, 48.75],
    factories: [44.535, 48.735, 44.665, 48.845],
  };

  // ------------------------------------------------------------------ map features
  // z = map level at which the symbol appears (1 = whole region, about 7 = whole city, about 25 = factory district)
  const FEATURES = [
    // ---- places and landmarks
    { id: "kurgan", kind: "hill", layer: "places", side: "nt", x: 44.5369, y: 48.7424, name: "Mamayev Kurgan (Height 102)", short: "Mamayev Kurgan", z: 3.5, lz: 4.5, go: 26,
      facts: [["What it is", "An ancient burial mound, 102 meters high"], ["On military maps", "Height 102"], ["Today", "The Motherland Calls memorial"]],
      text: ["This hill overlooks the whole city center, the factories and the Volga crossings. Whoever held the top could direct artillery fire onto the river, so both sides fought for it from September 1942 to January 1943.",
        "The summit changed hands several times. From late September the Germans held the top and much of the hill, while Batyuk's 284th Rifle Division clung to the eastern slopes. Soviet troops from the city and from the west met near here on January 26, 1943."],
      know: "The soil was so full of metal after the battle that very little grass grew on the hill the next spring." },
    { id: "station", kind: "place", layer: "places", side: "nt", x: 44.5140, y: 48.7128, name: "Stalingrad-1 Railway Station", short: "Railway station", z: 14, lz: 14, go: 60,
      facts: [["Location", "City center, about 1 km from the Volga"], ["Heaviest fighting", "September 14–20, 1942"]],
      text: ["The main station was a gateway to the landing stages on the Volga. It changed hands again and again in mid-September, sometimes several times in one day.",
        "A battalion of the 13th Guards Rifle Division fought in and around it for days, and almost all of its men were killed or wounded."] },
    { id: "square", kind: "place", layer: "places", side: "nt", x: 44.5160, y: 48.7074, name: "Square of the Fallen Fighters", short: "Square of the Fallen Fighters", z: 40, lz: 40, go: 70, below: true,
      facts: [["Used for", "The city's central square"], ["In 1943", "German prisoners were gathered here"]],
      text: ["The central square was named for people killed in the Russian Civil War, more than 20 years before the battle. The Germans took it in late September 1942, and the last fighting in the center ended around it on January 31, 1943."] },
    { id: "univermag", kind: "place", layer: "places", side: "ge", x: 44.5172, y: 48.7092, name: "Univermag Department Store", short: "Univermag store", z: 25, lz: 25, go: 70,
      facts: [["Used for", "Paulus's last headquarters, in the basement"], ["Captured", "January 31, 1943"]],
      text: ["Field Marshal Friedrich Paulus was captured in the cellar of this department store on the morning of January 31, 1943, one day after Hitler promoted him.",
        "No German field marshal had ever been captured before. Hitler expected Paulus to die rather than surrender. Paulus chose not to."] },
    { id: "krsloboda", kind: "place", layer: "places", side: "nt", x: 44.5620, y: 48.7039, name: "Krasnaya Sloboda (east bank)", short: "Krasnaya Sloboda", z: 5, lz: 5, go: 14,
      facts: [["Role", "Starting point for ferries to the city"]],
      text: ["Everything the 62nd Army needed came through this side of the river: soldiers, ammunition, food and medical supplies. Boats returned with the wounded and with civilians."] },
    { id: "beketovka", kind: "place", layer: "places", side: "nt", x: 44.430, y: 48.575, name: "Beketovka", short: "Beketovka", z: 2.5, lz: 2.5, go: 9,
      facts: [["Held by", "Soviet 64th Army (Shumilov), all through the battle"]],
      text: ["The Germans never took this southern suburb. The 64th Army held a bulge of hills here that threatened the German flank, and its power station kept working until November."] },
    { id: "orlovkaP", kind: "place", layer: "places", side: "nt", x: 44.5328, y: 48.8465, name: "Orlovka", short: "Orlovka", z: 5, lz: 5, go: 14,
      text: ["Soviet troops held a narrow bulge around this village northwest of the factories through September. The Germans cut it off and destroyed it between September 29 and October 7."] },
    { id: "rynok", kind: "place", layer: "places", side: "nt", x: 44.6440, y: 48.8412, name: "Rynok", short: "Rynok", z: 3.5, lz: 3.5, go: 14,
      facts: [["August 23, 1942", "German tanks reach the Volga"]],
      text: ["Tanks of the German 16th Panzer Division reached the high bank of the Volga here on August 23, after crossing the land between the Don and the Volga in a single day.",
        "The Soviet group that later held Rynok and Spartanovka was cut off from the rest of the 62nd Army but never gave up its ground."] },
    { id: "gumrakP", kind: "airfield", layer: "places", side: "ge", x: 44.3775, y: 48.7778, name: "Gumrak Airfield", short: "Gumrak", z: 2.5, lz: 2.5, go: 9,
      facts: [["Role", "Airfield and Sixth Army headquarters area"], ["Lost", "About January 21–23, 1943"]],
      text: ["Gumrak was the last real airfield in the pocket. When it fell, the wounded could no longer be flown out, and supplies could only be dropped by parachute."] },
    { id: "motherland", kind: "memorial", layer: "places", side: "nt", x: 44.5379, y: 48.7436, name: "The Motherland Calls (memorial)", short: "The Motherland Calls", z: 24, lz: 24, go: 50, mem: true,
      facts: [["Opened", "October 1967"], ["Height", "85 meters (279 ft), including the sword"]],
      text: ["A giant statue now stands on Mamayev Kurgan. More than 34,000 Soviet soldiers are buried on the hill. One of the graves belongs to the sniper Vasily Zaitsev."] },
    { id: "kalach", kind: "place", layer: "places", side: "nt", x: 43.538, y: 48.6819, name: "Kalach-on-Don", short: "Kalach", z: 0, lz: 0, go: 4,
      facts: [["Why it mattered", "The main bridge over the Don behind Sixth Army"], ["Captured by Soviet tanks", "November 22–23, 1942"]],
      text: ["Sixth Army's supplies crossed the Don at Kalach. A small Soviet tank group seized the bridge by surprise early on November 22, 1942. The guards mistook the tanks for German ones."] },
    { id: "sovetsky", kind: "place", layer: "places", side: "nt", x: 43.7283, y: 48.6363, name: "Sovetsky", short: "Sovetsky", z: 3, lz: 3, go: 6,
      facts: [["November 23, 1942", "The two Soviet attacks meet"]],
      text: ["Tank crews coming from the northwest and mechanized troops coming from the southeast met near this village, southeast of Kalach. With that, the Axis troops at Stalingrad were surrounded."] },
    { id: "pitomnik", kind: "airfield", layer: "places", side: "ge", x: 44.19, y: 48.753, name: "Pitomnik Airfield", short: "Pitomnik", z: 1.6, lz: 1.6, go: 7,
      facts: [["Role", "Main airfield inside the pocket"], ["Lost", "January 16, 1943"]],
      text: ["Most supply flights landed here, the only field in the pocket well equipped for night and bad-weather flying. Wounded men waited at the edge of the runway, hoping for a seat out."] },
    { id: "tatsinskaya", kind: "airfield", layer: "places", side: "ge", x: 41.2809, y: 48.1939, name: "Tatsinskaya Airfield", short: "Tatsinskaya", z: 0, lz: 0, go: 3,
      facts: [["Role", "Main base for the Ju 52 transport planes"], ["Raided", "December 24, 1942, by the Soviet 24th Tank Corps"]],
      text: ["Transport planes flew about 260 km (160 miles) from here to the pocket. On December 24 Soviet tanks drove onto the airfield while planes were still taking off. The Germans lost dozens of transports."] },
    { id: "morozovsk", kind: "airfield", layer: "places", side: "ge", x: 41.8288, y: 48.3524, name: "Morozovsk Airfield", short: "Morozovsk", z: 0, lz: 0, go: 3,
      facts: [["Role", "Base for He 111 bombers used as supply planes"]],
      text: ["Bombers were turned into cargo planes to help the airlift. That took them away from their normal job of attacking Soviet troops."] },
    { id: "kotelnikovo", kind: "place", layer: "places", side: "nt", x: 43.1411, y: 47.6332, name: "Kotelnikovo", short: "Kotelnikovo", z: 0, lz: 0, go: 4,
      facts: [["December 12, 1942", "Starting point of the German relief attack"]],
      text: ["Operation Winter Storm, the German attempt to reach the trapped army, set out from here along the railway."] },
    { id: "serafimovich", kind: "place", layer: "places", side: "nt", x: 42.7328, y: 49.5835, name: "Serafimovich bridgehead", short: "Serafimovich", z: 0, lz: 0, go: 4, above: true,
      text: ["The Red Army held on to some ground south of the Don here and at Kletskaya. Germany's allies asked for help to clear these bridgeheads, but did not get enough of it. In November Soviet tanks poured out of them."] },
    { id: "kletskaya", kind: "place", layer: "places", side: "nt", x: 43.0593, y: 49.3116, name: "Kletskaya bridgehead", short: "Kletskaya", z: 0, lz: 0, go: 4,
      text: ["One of the two small areas south of the Don from which the northern half of Operation Uranus began on November 19, 1942."] },

    // ---- strongpoints and factories
    { id: "tractor", kind: "factory", layer: "defenses", poly: "tractor", side: "su", x: 44.606, y: 48.799, name: "Dzerzhinsky Tractor Factory", short: "Tractor Factory", z: 3.5, lz: 3.5, go: 26,
      sub: "Factory fortress", facts: [["Built", "Tractors, then T-34 tanks"], ["Biggest attack", "October 14, 1942"], ["Lost", "October 14–16, 1942"]],
      text: ["One of the largest factories in the Soviet Union. In August, workers were still driving finished tanks out of the gates toward the front.",
        "On October 14 the Germans hit the factory with several divisions and hundreds of dive-bomber flights. They broke through to the Volga and split the 62nd Army in two. It was the most dangerous day of the battle for Chuikov."],
      know: "The factory was planned with help from American engineers and opened in 1930. Its first machines came from the United States." },
    { id: "barrikady", kind: "factory", layer: "defenses", poly: "barrikady", side: "su", x: 44.584, y: 48.777, name: "Barrikady Gun Factory", short: "Barrikady", z: 3.5, lz: 3.5, go: 26,
      sub: "Factory fortress", facts: [["Built", "Heavy guns"], ["Fighting", "October–November 1942"]],
      text: ["The name means \"barricades.\" Fighting went on inside the workshops, around machine tools and half-built guns. By late October most of the factory was in German hands.",
        "Just behind it, between the factory and the river, the 138th Rifle Division held out on a tiny strip of bank (see Lyudnikov's Island)."] },
    { id: "redoct", kind: "factory", layer: "defenses", poly: "redoctober", side: "su", x: 44.562, y: 48.752, name: "Red October Steel Works", short: "Red October", z: 3.5, lz: 3.5, go: 26,
      sub: "Factory fortress", facts: [["Made", "Steel for tanks, ships and aircraft"], ["Defended by", "39th Guards Rifle Division (Guriev) and 193rd Rifle Division"]],
      text: ["The steel works was a maze of furnaces, pipes and rubble. Thick walls and heavy machines gave cover from bombs. Germans held part of the factory and Soviets held the rest, sometimes in the same building.",
        "Soviet storm groups recaptured parts of it in November and later used heavy guns at point-blank range to clear the workshops."], view: ["hug", "gap"] },
    { id: "lazur", kind: "factory", layer: "defenses", poly: "lazur", side: "su", x: 44.5497, y: 48.7385, name: "Lazur Chemical Plant", short: "Lazur (\"Tennis Racket\")", z: 14, lz: 14, go: 40,
      sub: "Factory fortress", facts: [["German nickname", "\"Tennis Racket\""], ["Defended by", "284th Rifle Division (Batyuk)"]],
      text: ["A loop of railway track around the plant looked like a tennis racket from the air, and German pilots used it as a landmark. The defenders kept the Germans on Mamayev Kurgan from reaching the river here."] },
    { id: "elevator", kind: "bunker", layer: "defenses", side: "su", x: 44.4818, y: 48.6874, name: "The Grain Elevator", short: "Grain elevator", z: 3.5, lz: 5.5, go: 40,
      sub: "Strongpoint", facts: [["Held", "About September 16–22, 1942"], ["Defenders", "About 50 marines and guardsmen"], ["Attackers", "Units of several German divisions"]],
      text: ["This tall concrete grain store towered over the southern part of the city. About 50 Soviet soldiers and marines held it for days without food or water, while the grain around them burned.",
        "The Germans needed artillery, tanks and repeated infantry attacks to take a single building. Paulus later had the elevator drawn on a design for a Stalingrad arm badge."] },
    { id: "pavlov", kind: "bunker", layer: "defenses", side: "su", x: 44.5315, y: 48.7160, name: "Pavlov's House", short: "Pavlov's House", z: 12, lz: 12, go: 80,
      sub: "Strongpoint", facts: [["Held", "Late September to late November 1942 (about 58 days)"], ["Defenders", "About 25 soldiers"], ["Commander", "Lt. Ivan Afanasyev"]],
      text: ["A four-story apartment building held as a small fortress. From its windows the defenders could cover a wide square, and so block an easy road to the Volga. Sergeant Yakov Pavlov led the group that took the building. Lieutenant Ivan Afanasyev commanded the garrison afterward.",
        "The defenders laid mines outside, knocked holes through inner walls so they could move under cover, and dug a trench to the rear for supplies. Civilians were sheltering in the basement during the fighting."],
      know: "Soviet newspapers made the house famous. Historians still debate how heavy the attacks on it were, and why Pavlov became the hero instead of Afanasyev.", view: ["house", "square"] },
    { id: "mill", kind: "bunker", layer: "defenses", side: "su", x: 44.5335, y: 48.7151, name: "Gerhardt's Mill (Grudinin's Mill)", short: "Gerhardt's Mill", z: 60, lz: 60, go: 80, below: true,
      sub: "Strongpoint", facts: [["Held by", "13th Guards Rifle Division"], ["Today", "Left in ruins as a memorial"]],
      text: ["This red-brick steam mill had a strong frame, so it stood even after heavy shelling. The guardsmen used it as a command post and strongpoint, linked by trench to Pavlov's House across the street.",
        "It was never repaired. Visitors to Volgograd can still see the walls as the battle left them."], view: ["house", "trench"] },

    // ---- types of defenses
    { id: "flak", kind: "flak", layer: "defenses", side: "su", pts: [[44.631, 48.838], [44.617, 48.828], [44.603, 48.822], [44.50, 48.79], [44.455, 48.70]], name: "Anti-Aircraft Guns", z: 4.5,
      sub: "Used against planes and tanks", facts: [["Typical gun", "85 mm and 37 mm"], ["Famous unit", "1077th Anti-Aircraft Regiment"], ["Crews", "Many women, some just out of high school"]],
      text: ["Anti-aircraft guns were placed around the city to fight bombers. On August 23 they became the main defense against German tanks, because there was almost no infantry north of the city.",
        "The 1077th Regiment lowered its guns and fired straight at the tanks of the 16th Panzer Division. Many of the young women in the regiment worked the range finders and aiming equipment, and some served the guns. The Germans had to destroy all 37 gun positions to get past."] },
    { id: "atgun", kind: "antitank", layer: "defenses", side: "su", pts: [[44.515, 48.745], [44.552, 48.775], [44.578, 48.797], [44.462, 48.683], [44.528, 48.722], [44.598, 48.808], [44.548, 48.752]], name: "Anti-Tank Guns and Rifles", z: 6,
      sub: "Weapons against tanks", facts: [["Guns", "45 mm and 76 mm"], ["Rifles", "14.5 mm, carried by two soldiers"], ["Best place", "Ground floors and rubble, close to the street"]],
      text: ["Guns were hidden in ruins to shoot down the length of a street. Tanks in a city could not turn quickly, and could be hit from the side or from above, where their armor was thin.",
        "Soldiers on upper floors used anti-tank rifles, grenades and gasoline bottles (\"Molotov cocktails\"). The Germans soon learned that tanks needed infantry beside them."], view: ["house", "atgun"] },
    { id: "dugtank", kind: "tank", layer: "defenses", side: "su", pts: [[44.522, 48.730], [44.590, 48.801], [44.570, 48.779], [44.553, 48.757], [44.470, 48.690]], name: "Dug-In Tanks", z: 6,
      sub: "Tanks used as small forts", facts: [["Types", "T-34, T-60 and damaged tanks"], ["Tanks in 62nd Army, Sept. 12", "About 90 or fewer, many unable to move"]],
      text: ["The 62nd Army had few tanks and little fuel. Tanks that could not drive were buried up to the turret or hidden in rubble, so that only the gun showed. They were hard to see and hard to destroy."] },
    { id: "mines", kind: "mines", layer: "defenses", side: "su", pts: [[44.498, 48.732], [44.532, 48.764], [44.560, 48.792], [44.458, 48.690], [44.585, 48.815], [44.5285, 48.7165]], name: "Mines and Barbed Wire", z: 6,
      sub: "Obstacles", facts: [["Purpose", "Push attackers into streets covered by guns"], ["Laid by", "Engineers (sappers), mostly at night"]],
      text: ["Minefields and wire did not stop an attack on their own. They slowed it and steered tanks and infantry into places where Soviet guns were already aimed.",
        "Engineers laid mines every night in front of strongpoints and factories, often only a short distance from the Germans."], view: ["house", "mines"] },
    { id: "sniper", kind: "sniper", layer: "defenses", side: "su", pts: [[44.541, 48.746], [44.546, 48.742], [44.557, 48.757], [44.5325, 48.7175], [44.580, 48.784]], name: "Snipers", z: 9,
      sub: "Skilled shooters working in pairs", facts: [["Best known", "Vasily Zaitsev, 284th Rifle Division"], ["Credited with", "225 enemy soldiers"], ["Effect", "Made it dangerous to move by day"]],
      text: ["Ruined buildings gave snipers thousands of hiding places. They aimed at officers, machine gunners and artillery observers. German soldiers could not relax even behind their own lines.",
        "Newspapers praised the snipers to raise morale, and Zaitsev trained others at a small school in the Lazur plant."],
      know: "The famous duel between Zaitsev and a German \"master sniper\" appears in his memoir and in a movie. Historians have found no German record that the duel took place.", view: ["house", "upper"] },
    { id: "storm", kind: "storm", layer: "defenses", side: "su", pts: [[44.5275, 48.7195], [44.560, 48.7555], [44.589, 48.7725]], name: "Storm Groups", z: 9,
      sub: "Small teams for fighting in buildings", facts: [["Size", "About 20–50 soldiers"], ["Weapons", "Submachine guns, grenades, knives, sharpened shovels"], ["Best time", "Night"]],
      text: ["Chuikov broke large units into small storm groups. An assault team of 6 to 8 soldiers rushed a building. A reinforcing team followed with machine guns and anti-tank weapons to hold it. A reserve stood ready.",
        "They crept close through rubble, sewers and trenches, threw grenades first, and then went in. The Germans called this close, room-by-room fighting Rattenkrieg, \"the war of the rats.\""], view: ["house", "storm"] },
    { id: "ravine", kind: "ravine", layer: "defenses", side: "su", lines: [[[44.475, 48.7125], [44.490, 48.7075], [44.503, 48.7035], [44.514, 48.6995]], [[44.5325, 48.7325], [44.541, 48.7285], [44.5475, 48.7255]], [[44.5445, 48.7505], [44.552, 48.7475], [44.5605, 48.7445]], [[44.590, 48.816], [44.604, 48.8135], [44.622, 48.8105]]], name: "Ravines (balkas)", z: 4.5,
      sub: "Natural defenses", facts: [["Main ones", "Tsaritsa, Dolgy, Banny, Mokraya Mechetka"], ["Useful for", "Shelter, storage, moving troops unseen"]],
      text: ["Steep gullies cut through the city down to the Volga. Tanks could not cross them easily, and soldiers in them were hidden from view. Both sides used them for shelters and headquarters.",
        "They were also dangerous. A ravine reaching the river could be a covered road for the enemy, so the Soviets mined and guarded them."], view: ["river", "ravine"] },
    { id: "bank", kind: "dugout", layer: "defenses", side: "su", pts: [[44.5365, 48.7148], [44.5595, 48.7415], [44.5895, 48.7665]], name: "Riverbank Dugouts and Headquarters", z: 7,
      sub: "Shelter under the high west bank", facts: [["Height of the bank", "Up to about 30 meters (100 ft) in places"], ["Inside", "Headquarters, hospitals, ammunition, kitchens"], ["Chuikov's last command post", "On the bank level with Mamayev Kurgan, from October 17"]],
      text: ["The west bank of the Volga is a high, steep slope. German shells flying from the west passed over its foot. The 62nd Army dug tunnels and rooms into it for headquarters, first-aid stations and stores.",
        "The slope was still dangerous. On October 14 oil from burning storage tanks poured down onto Chuikov's headquarters, and he had to move several times."], view: ["river", "bank"] },
    { id: "bunkerHQ", kind: "bunker", layer: "defenses", side: "su", x: 44.5075, y: 48.7016, name: "Tsaritsa Command Bunker", short: "Tsaritsa bunker", z: 25, lz: 25, go: 60, below: true,
      sub: "Headquarters", facts: [["Used by", "Stalingrad Front, then Chuikov"], ["Chuikov here", "September 14–17, 1942"]],
      text: ["A deep bunker in the side of the Tsaritsa ravine. Chuikov moved in after his first command post on Mamayev Kurgan was shelled. Within three days German troops were so close that he had to leave by the river and set up again farther north."] },
    { id: "ferry", kind: "ferry", layer: "defenses", side: "su", pts: [[44.5225, 48.7040], [44.5700, 48.7480], [44.5930, 48.7650]], line2: [[[44.541, 48.7045], [44.5235, 48.7040]], [[44.580, 48.7405], [44.5710, 48.7480]], [[44.632, 48.752], [44.5940, 48.7650]]], name: "Volga Crossings", z: 4.5,
      sub: "The lifeline of the 62nd Army", facts: [["Width of the river", "About 1–2 km (up to more than a mile)"], ["Safest time", "Night"], ["Carried", "Soldiers, ammunition, food in; wounded and civilians out"]],
      text: ["Every soldier, bullet and loaf of bread for the city had to cross the Volga. Ferries, tugboats, fishing boats and rowboats made the trip under artillery fire and air attack.",
        "The central landing was lost in late September, so the crossings moved north behind the factories. In November drifting ice almost stopped the boats. In mid-December the river froze solid, and trucks could drive across."], view: ["river", "ferry"] },
    { id: "artillery", kind: "gun", layer: "defenses", side: "su", pts: [[44.600, 48.718], [44.612, 48.728], [44.590, 48.708], [44.640, 48.745]], name: "Artillery on the East Bank", z: 4.5,
      sub: "Heavy guns the Germans could not reach", facts: [["Position", "East of the Volga"], ["Number", "More than 300 guns and mortars by late fall"], ["Directed by", "Observers with radios in the ruins"]],
      text: ["There was no room for heavy guns in the narrow strip held by the 62nd Army. Most were kept across the river, where German infantry could not attack them.",
        "Observers hidden in the front line radioed the targets. Again and again, German troops gathering for an attack were hit before they could start."], view: ["river", "artillery"] },
    { id: "katyusha", kind: "rocket", layer: "defenses", side: "su", pts: [[44.5535, 48.7352], [44.607, 48.722]], name: "Katyusha Rocket Launchers", z: 7,
      sub: "Rockets on trucks", facts: [["Fired", "About 16 rockets in 10 seconds or less"], ["German nickname", "\"Stalin's organ\""], ["Range", "About 8 km (5 miles)"]],
      text: ["Katyushas fired many rockets at once. They were not accurate, but one salvo could cover a large area where the enemy was gathering.",
        "Trucks hid under the steep riverbank. To get enough height they backed right to the edge of the water, fired, and drove back under cover before the Germans could reply."], view: ["river", "katyusha"] },
    { id: "flotilla", kind: "boat", layer: "defenses", side: "su", pts: [[44.660, 48.822], [44.570, 48.722], [44.505, 48.655]], name: "Volga Flotilla", z: 4.5,
      sub: "Armored gunboats", facts: [["Type", "Small armored boats with tank turrets"], ["Jobs", "Shelling, landing troops, carrying supplies"]],
      text: ["Small armored gunboats fired at German positions near the river, especially in the north around Rynok and Spartanovka. They also ferried troops at the most dangerous moments."], view: ["river", "gunboat"] },
    { id: "island", kind: "bunker", layer: "defenses", side: "su", x: 44.5920, y: 48.7738, name: "Lyudnikov's Island", short: "Lyudnikov's Island", z: 16, lz: 16, go: 60, below: true,
      sub: "A cut-off strip of riverbank", facts: [["Size", "About 700 m by 400 m"], ["Held by", "138th Rifle Division (Col. Ivan Lyudnikov)"], ["Cut off", "November 11 to December 23, 1942"]],
      text: ["The last big German attack, on November 11, reached the Volga south of the Barrikady factory and cut off a few hundred men of the 138th Rifle Division.",
        "It was not a real island: they had the river behind them and Germans on the other three sides. Boats and planes tried to supply them at night, and many supplies fell into the ice. They held out until other Soviet troops broke through to them in December."] },
    { id: "lineO", kind: "dline", layer: "lines", side: "su", line: [[44.90, 49.13], [44.62, 49.18], [44.30, 49.20], [44.05, 49.08], [43.95, 48.96], [43.70, 48.88], [43.58, 48.78], [43.58, 48.60], [43.62, 48.42], [43.72, 48.25], [43.95, 48.18], [44.20, 48.12], [44.45, 48.16], [44.62, 48.28], [44.92, 48.42]], name: "Outer Defense Line (O)", short: "Outer line", z: 0, max: 9, go: 2.6,
      sub: "Defense belt, 1941–42", facts: [["Dug by", "About 180,000 civilians, many of them women and teenagers"], ["Finished?", "No. Many trenches and gun positions were incomplete"]],
      text: ["Work on defense lines around the city began in the fall of 1941. Soldiers called the lines O, K, S and G. This outer one ran along the Don and the small rivers south of the city.",
        "The lines were unfinished, and there were too few troops to hold them all. In August, German tanks broke through the northern part in one day."] },
    { id: "lineK", kind: "dline", layer: "lines", side: "su", line: [[44.72, 48.98], [44.45, 49.00], [44.22, 49.00], [44.08, 48.90], [43.98, 48.75], [44.00, 48.60], [44.08, 48.46], [44.24, 48.36], [44.45, 48.34], [44.68, 48.40]], name: "Middle Defense Line (K)", short: "Middle line", z: 1.4, max: 9, go: 3.5,
      sub: "Defense belt", facts: [["Purpose", "Stop an enemy who broke through the outer line"]],
      text: ["The second belt of trenches, anti-tank ditches and gun positions. Soviet troops fell back to it at the end of August and had to leave it almost at once, because German tanks threatened to surround them."] },
    { id: "lineS", kind: "dline", layer: "lines", side: "su", line: [[44.655, 48.865], [44.56, 48.875], [44.46, 48.86], [44.36, 48.81], [44.30, 48.73], [44.29, 48.64], [44.34, 48.56], [44.43, 48.50], [44.55, 48.48]], name: "Inner Defense Line (S)", short: "Inner line", z: 1.8, max: 14, go: 5,
      sub: "Defense belt", facts: [["Lost", "Late August to early September 1942"]],
      text: ["The last belt outside the city. German troops reached it in the first days of September. After that, the fighting moved into the suburbs and then the streets."] },
    { id: "lineG", kind: "dline", layer: "lines", side: "su", line: [[44.634, 48.846], [44.600, 48.826], [44.575, 48.806], [44.548, 48.775], [44.520, 48.748], [44.500, 48.728], [44.478, 48.706], [44.455, 48.684], [44.446, 48.662], [44.456, 48.646]], name: "City Defense Line (G)", short: "City line", z: 3.5, go: 7,
      sub: "Barricades at the edge of the city", facts: [["Made of", "Barricades, trenches, blocked streets, fortified buildings"], ["Helped by", "Factory workers' militia battalions"]],
      text: ["Barricades were built across the main streets, and buildings were prepared for defense. Chuikov thought many barricades were too weak: a truck could knock them down.",
        "The strongest defenses turned out to be the ruins that the bombing had made. Rubble stopped tanks and hid soldiers better than any barricade."] },
  ];

  // ------------------------------------------------------------------ order of battle and plans
  const SIZE = { XX: "Division", XXX: "Corps", XXXX: "Army", X: "Brigade", XXXXX: "Army group / Front" };
  const U = (plan, side, id, x, y, type, size, short, name, who, text, to, o) => {
    FEATURES.push(Object.assign({ id: "u-" + id, kind: "unit", plan, side, layer: side === "su" ? "soviet" : side === "al" ? "allies" : "german", x, y, type, size, short, name,
      sub: SIZE[size], facts: who, text: Array.isArray(text) ? text : [text], to: to || [], z: 0, lz: 0 }, o || {}));
  };
  const C = (n) => ["Commander", n], T = (t) => ["Task", t];
  // --- 1. summer 1942
  U("summer", "ge", "6a", 42.05, 48.85, "inf", "XXXX", "Sixth Army", "German Sixth Army", [C("Gen. Friedrich Paulus"), T("Cross the Don and take Stalingrad from the west")],
    "The strongest army in Army Group B, about 250,000–270,000 troops at the start. It had to clear the Don bend first, then cross the river and reach the Volga north of the city.",
    [[[42.3, 48.9], [42.9, 48.92], [43.45, 48.85], [43.9, 48.95], [44.3, 48.93], [44.60, 48.87]]]);
  U("summer", "ge", "4pz", 42.35, 47.72, "arm", "XXXX", "4th Panzer Army", "German Fourth Panzer Army", [C("Gen. Hermann Hoth"), T("Attack Stalingrad from the southwest")],
    "Hitler first sent this tank army toward the Caucasus, then turned it back toward Stalingrad at the end of July. The change of plan cost time and fuel.",
    [[[42.65, 47.66], [43.1, 47.72], [43.8, 48.02], [44.2, 48.2], [44.36, 48.45], [44.42, 48.62]]]);
  U("summer", "ge", "lf4", 41.75, 48.28, "air", "XXXX", "Air Fleet 4", "Luftflotte 4 (Air Fleet 4)", [C("Gen. Wolfram von Richthofen"), T("Bomb the city and support the army")],
    "The Luftwaffe's strongest air fleet in the summer of 1942. It worked as flying artillery for the tanks and made the massive raids of August 23.");
  U("summer", "ge", "agb", 41.45, 49.25, "hq", "XXXXX", "Army Group B", "Army Group B", [C("Gen. Maximilian von Weichs"), T("Guard the Don and take Stalingrad")],
    "On July 23 Hitler ordered two big goals at the same time: Army Group A was to take the Caucasus oil fields, and Army Group B was to take Stalingrad. The two groups drove apart, and neither had enough troops or supplies.");
  U("summer", "al", "it8", 41.25, 49.52, "inf", "XXXX", "Italian 8th Army", "Italian Eighth Army", [C("Gen. Italo Gariboldi"), T("Hold a long stretch of the Don")],
    "As the front grew longer, armies from Italy, Hungary and Romania took over the line of the Don, so that German divisions could go to Stalingrad.");
  U("summer", "su", "62s", 43.10, 48.98, "inf", "XXXX", "62nd Army", "Soviet 62nd Army", [C("Kolpakchi, then Lopatin, then Chuikov (from Sept. 12)"), T("Hold the big bend of the Don")],
    "Many of its divisions were new. It lost thousands of troops when the Germans closed a ring west of Kalach in early August.");
  U("summer", "su", "64s", 43.12, 48.24, "inf", "XXXX", "64th Army", "Soviet 64th Army", [C("Gen. Mikhail Shumilov (from August)"), T("Block the southwest approach")],
    "It slowed Hoth's tanks near Abganerovo and Tinguta, then fell back to the hills south of the city.");
  U("summer", "su", "4ta", 43.55, 49.12, "arm", "XXXX", "1st & 4th Tank Armies", "Soviet 1st and 4th Tank Armies", [T("Strike back in the Don bend")],
    "They were hurried into battle before they were fully formed. Their counterattacks failed, but they cost the Germans time.");
  U("summer", "su", "sf", 44.62, 49.05, "hq", "XXXXX", "Stalingrad Front", "Stalingrad Front", [C("Gordov, then Gen. Andrei Yeryomenko"), T("\"Not a step back\"")],
    "A Soviet \"front\" was a group of armies, like a German army group. On July 28 Stalin issued Order No. 227, which banned any retreat without permission.");
  // --- 2. the city, September 13–14
  U("sept", "ge", "295", 44.497, 48.752, "inf", "XX", "295th", "295th Infantry Division", [T("Take Mamayev Kurgan")], "It fought for the hill for more than four months. Its remains surrendered in the city at the end of January.", [[[44.507, 48.750], [44.533, 48.7435]]], { label: "left" });
  U("sept", "ge", "76", 44.487, 48.736, "inf", "XX", "76th", "76th Infantry Division", [T("Attack between the hill and the city center")], "Its battalions were so worn down after a week that it had to be pulled out and replaced.", [[[44.498, 48.735], [44.520, 48.727]]], { label: "left" });
  U("sept", "ge", "71", 44.473, 48.721, "inf", "XX", "71st", "71st Infantry Division", [C("Gen. Alexander von Hartmann"), T("Take the station and reach the Volga")], "It got to the railway station and the river landing on September 14. In January its last troops, and Paulus himself, surrendered in the same area.", [[[44.484, 48.7195], [44.512, 48.7135], [44.523, 48.708]]], { label: "left" });
  U("sept", "ge", "24", 44.447, 48.700, "arm", "XX", "24th Panzer", "24th Panzer Division", [T("Drive to the southern station and the Tsaritsa ravine")], "In the open steppe a panzer division could cover 50 km in a day. In the streets it measured progress in blocks.", [[[44.458, 48.698], [44.482, 48.696], [44.500, 48.700]]], { label: "left" });
  U("sept", "ge", "94", 44.430, 48.683, "inf", "XX", "94th", "94th Infantry Division", [T("Clear the south, with the grain elevator")], "It spent days fighting for the grain elevator alone.", [[[44.441, 48.6835], [44.476, 48.687]]], { label: "left" });
  U("sept", "ge", "14", 44.425, 48.664, "arm", "XX", "14th Pz & 29th Mot.", "14th Panzer and 29th Motorized Divisions", [C("Fourth Panzer Army (Hoth)"), T("Cut the 62nd Army off from the 64th")], "They reached the Volga at Kuporosnoye on about September 10–13. After that the 62nd Army was alone in the city.", [[[44.437, 48.663], [44.462, 48.656]]], { label: "left" });
  U("sept", "ge", "389", 44.505, 48.812, "inf", "XX", "389th", "389th Infantry Division", [T("Hold Gorodishche and press toward the factories")], "In September the northern sector was quieter. The main attack on the factories came later.", [[[44.516, 48.807], [44.545, 48.793]]], { label: "left" });
  U("sept", "ge", "16", 44.598, 48.853, "arm", "XX", "16th Panzer", "16th Panzer Division (XIV Panzer Corps)", [C("Gen. Hans-Valentin Hube (corps, from September)"), T("Hold the corridor to the Volga")], "It had to face both ways: south toward the city and north against repeated Soviet attacks from Kotluban.", [], { label: "left" });
  U("sept", "su", "goro", 44.632, 48.827, "inf", "X", "Gorokhov group", "Northern Group (Col. Sergei Gorokhov)", [T("Hold Rynok and Spartanovka")], "Several brigades and militia. They held the northern tip until the end of the battle.", [], { label: "right" });
  U("sept", "su", "115", 44.548, 48.833, "inf", "X", "115th & 2nd Mot.", "115th Rifle and 2nd Motor Rifle Brigades", [T("Hold the Orlovka bulge")], "Cut off at the end of September. Only a small group fought its way back.", [], { label: "right" });
  U("sept", "su", "112", 44.551, 48.782, "inf", "XX", "112th", "112th Rifle Division", [T("Defend the hills in front of the factories")], "Already worn down by the fighting on the Don.", [], { label: "right" });
  U("sept", "su", "23tk", 44.531, 48.757, "arm", "XXX", "23rd Tank Corps", "23rd Tank Corps", [T("Support the center with its last tanks")], "It had only a few dozen tanks, and many of those could not move.", [], { label: "right" });
  U("sept", "su", "nkvd", 44.503, 48.715, "inf", "XX", "10th NKVD", "10th NKVD Rifle Division", [C("Col. Alexander Sarayev"), T("Garrison of the city")], "Security troops of the interior ministry (the NKVD). They were spread thin across the city, and most were lost in September.", [], { label: "below" });
  U("sept", "su", "35", 44.468, 48.694, "inf", "XX", "35th Guards", "35th Guards Rifle Division", [T("Hold the southern city")], "Together with marines of the 92nd Naval Rifle Brigade, some of its men held the grain elevator.", [], { label: "right" });
  U("sept", "su", "13g", 44.560, 48.7125, "inf", "XX", "13th Guards", "13th Guards Rifle Division", [C("Gen. Alexander Rodimtsev"), T("Cross the river and save the landing stage")], ["About 10,000 men began crossing on the night of September 14–15. Around 1,000 of them had no rifles. They landed under fire, pushed the Germans back from the bank, and retook part of the center.", "The division stopped the German rush but lost a large part of its strength in the first days."], [[[44.552, 48.7105], [44.536, 48.7095], [44.522, 48.7085]]], { label: "right" });
  U("sept", "su", "62hq", 44.541, 48.7455, "hq", "XXXX", "62nd Army HQ", "62nd Army Headquarters", [C("Gen. Vasily Chuikov"), ["Strength", "About 54,000 on paper (Erickson); Chuikov counted about 20,000"]], "On September 12 Chuikov was told to hold the city or die trying. His command post on Mamayev Kurgan was shelled the next day, and he had to move.", [], { label: "right" });
  U("sept", "su", "64", 44.440, 48.632, "inf", "XXXX", "64th Army", "Soviet 64th Army", [C("Gen. Mikhail Shumilov"), T("Hold Beketovka, south of the city")], "It attacked north many times to rejoin the 62nd Army, but could not break through.", [], { label: "left" });
  U("sept", "su", "artE", 44.602, 48.721, "art", "XX", "Army artillery", "Artillery on the east bank", [T("Fire across the Volga")], "Heavy guns stayed on the safe side of the river and fired on targets called in by radio.", [], { label: "right" });
  // --- 3. the factories, October 14
  U("oct", "ge", "16b", 44.623, 48.850, "arm", "XX", "16th Panzer", "16th Panzer Division", [T("Attack Spartanovka and Rynok from the north")], "Its attacks took part of the workers' housing, but not the whole northern pocket.", [[[44.626, 48.843], [44.629, 48.832]]], { label: "left" });
  U("oct", "ge", "389b", 44.583, 48.819, "inf", "XX", "389th", "389th Infantry Division", [T("Attack the Tractor Factory from the northwest")], "One of the divisions in the largest single attack on the city.", [[[44.590, 48.815], [44.602, 48.804]]], { label: "left" });
  U("oct", "ge", "14b", 44.573, 48.8085, "arm", "XX", "14th Panzer", "14th Panzer Division", [T("Break through to the Volga")], "Its tanks reached the river near the Tractor Factory on October 14–15 and split the 62nd Army.", [[[44.581, 48.805], [44.597, 48.795], [44.612, 48.791]]], { label: "left" });
  U("oct", "ge", "305", 44.563, 48.798, "inf", "XX", "305th", "305th Infantry Division", [T("Take the Barrikady factory")], "A fresh division when it arrived in October. Within a month its companies were down to a handful of men.", [[[44.572, 48.794], [44.584, 48.784]]], { label: "left" });
  U("oct", "ge", "24b", 44.554, 48.785, "arm", "XX", "24th Panzer", "24th Panzer Division", [T("Attack from the Barrikady settlement")], "By October it had only a few dozen tanks still running.", [[[44.563, 48.782], [44.577, 48.773]]], { label: "left" });
  U("oct", "ge", "100", 44.535, 48.765, "inf", "XX", "100th Jäger", "100th Jäger Division", [C("Gen. Werner Sanne"), T("Attack toward Red October and Mamayev Kurgan")], "It included the 369th Croatian Regiment, the only regiment from Germany's allies that fought inside the city for a long time.", [[[44.545, 48.7615], [44.558, 48.756]]], { label: "left" });
  U("oct", "ge", "295b", 44.523, 48.747, "inf", "XX", "295th", "295th Infantry Division", [T("Hold Mamayev Kurgan")], "It had been fighting on the hill since mid-September.", [], { label: "left" });
  U("oct", "ge", "LI", 44.507, 48.777, "hq", "XXX", "LI Corps", "LI Army Corps", [C("Gen. Walther von Seydlitz"), T("Lead the attack on the factories")], "In November Seydlitz urged Paulus to break out even without Hitler's permission.", [], { label: "left" });
  U("oct", "su", "gorob", 44.634, 48.8225, "inf", "X", "Gorokhov group", "Northern Group (Gorokhov)", [T("Hold Spartanovka and Rynok")], "Cut off from the rest of the army after October 14.", [], { label: "right" });
  U("oct", "su", "112b", 44.612, 48.808, "inf", "XX", "112th", "112th Rifle Division", [T("Defend the northern side of the Tractor Factory")], "It was already far below full strength and was broken up in the attack.", [], { label: "right" });
  U("oct", "su", "37", 44.603, 48.796, "inf", "XX", "37th Guards", "37th Guards Rifle Division", [C("Gen. Viktor Zholudev"), T("Defend the Tractor Factory")], "Paratroopers retrained as infantry. The main attack hit them, and the division was almost destroyed in two days.", [], { label: "right" });
  U("oct", "su", "95", 44.594, 48.7865, "inf", "XX", "95th", "95th Rifle Division", [C("Col. Vasily Gorishny"), T("Hold between the two factories")], "It had come over from Mamayev Kurgan.", [], { label: "right" });
  U("oct", "su", "308", 44.587, 48.7775, "inf", "XX", "308th", "308th Rifle Division", [C("Col. Leonty Gurtyev"), T("Defend the Barrikady factory")], "Soldiers from Siberia who fought off attack after attack around the gun factory.", [], { label: "right" });
  U("oct", "su", "138", 44.614, 48.765, "inf", "XX", "138th", "138th Rifle Division", [C("Col. Ivan Lyudnikov"), T("Cross the Volga and hold Barrikady")], "It crossed on the nights after October 14 and ended up on the strip later called Lyudnikov's Island.", [[[44.607, 48.767], [44.597, 48.771]]], { label: "right" });
  U("oct", "su", "193", 44.572, 48.7635, "inf", "XX", "193rd", "193rd Rifle Division", [C("Gen. Fyodor Smekhotvorov"), T("Hold the ground in front of Red October")], "In a few weeks it shrank from thousands of soldiers to a few hundred.", [], { label: "right" });
  U("oct", "su", "39", 44.565, 48.7525, "inf", "XX", "39th Guards", "39th Guards Rifle Division", [C("Gen. Stepan Guriev"), T("Defend the Red October steel works")], "It made the steel works into a fortress and kept part of it until the end.", [], { label: "right" });
  U("oct", "su", "284", 44.549, 48.7425, "inf", "XX", "284th", "284th Rifle Division", [C("Col. Nikolai Batyuk"), T("Hold the east slope of Mamayev Kurgan")], "Siberian troops. The sniper Vasily Zaitsev served in this division.", [], { label: "right" });
  // --- 4. Operation Uranus
  U("uranus", "su", "swf", 41.55, 49.70, "hq", "XXXXX", "Southwestern Front", "Southwestern Front", [C("Gen. Nikolai Vatutin"), T("Northern half of the trap")], "Its tank army carried the main attack from the north.", [], { label: "right" });
  U("uranus", "su", "5ta", 42.58, 49.70, "arm", "XXXX", "5th Tank Army", "Soviet 5th Tank Army", [C("Gen. Prokofy Romanenko"), T("Break through, then race to Kalach")], "Two tank corps and a cavalry corps led the way. They broke the Romanian lines on the first day and drove for the Don bridges.", [[[42.60, 49.56], [42.62, 49.15], [42.95, 48.85], [43.50, 48.70]]], { label: "right" });
  U("uranus", "su", "21", 43.02, 49.48, "arm", "XXXX", "21st Army", "Soviet 21st Army", [C("Gen. Ivan Chistyakov"), T("Attack from Kletskaya toward Kalach")], "Its 4th Tank Corps under Gen. Andrei Kravchenko met the southern attack near Sovetsky on November 23.", [[[43.03, 49.38], [43.12, 49.05], [43.45, 48.80], [43.70, 48.66]]], { label: "right" });
  U("uranus", "su", "df", 43.75, 49.62, "hq", "XXXXX", "Don Front", "Don Front", [C("Gen. Konstantin Rokossovsky"), T("Pin the Germans down in the north")], "Its armies (65th, 24th and 66th) attacked so that Sixth Army could not send troops to its flanks.", [], { label: "right" });
  U("uranus", "su", "65", 43.42, 49.40, "inf", "XXXX", "65th", "Soviet 65th Army", [C("Gen. Pavel Batov"), T("Push in the German left side")], "", [[[43.44, 49.32], [43.66, 49.05]]], { label: "right" });
  U("uranus", "su", "24a", 44.02, 49.22, "inf", "XXXX", "24th", "Soviet 24th Army", [C("Gen. Ivan Galanin"), T("Cut off the Germans west of the Don")], "Its attack made slow progress.", [[[43.98, 49.14], [43.90, 48.98]]], { label: "right" });
  U("uranus", "su", "66", 44.50, 49.06, "inf", "XXXX", "66th", "Soviet 66th Army", [C("Gen. Aleksei Zhadov"), T("Attack from the north between Don and Volga")], "", [[[44.52, 48.99], [44.56, 48.90]]], { label: "right" });
  U("uranus", "su", "62b", 44.70, 48.86, "inf", "XXXX", "62nd", "Soviet 62nd Army", [C("Gen. Vasily Chuikov"), T("Hold on, and keep the Germans busy")], "Chuikov's soldiers were the bait. While Sixth Army fought for the last blocks, the trap was built behind it.", [], { label: "right" });
  U("uranus", "su", "stf", 45.12, 48.42, "hq", "XXXXX", "Stalingrad Front", "Stalingrad Front", [C("Gen. Andrei Yeryomenko"), T("Southern half of the trap")], "It attacked one day after the north, on November 20, from the lake country south of the city.", [], { label: "below" });
  U("uranus", "su", "57", 44.80, 48.27, "arm", "XXXX", "57th", "Soviet 57th Army", [C("Gen. Fyodor Tolbukhin"), T("Break through south of the city")], "Together with the 64th Army it broke the front near the lakes.", [[[44.68, 48.27], [44.35, 48.38], [44.05, 48.55]]], { label: "right" });
  U("uranus", "su", "51", 44.92, 47.98, "arm", "XXXX", "51st", "Soviet 51st Army", [C("Gen. Nikolai Trufanov"), T("Send the 4th Mechanized Corps to meet the northern attack")], "Gen. Vasily Volsky's 4th Mechanized Corps drove northwest and reached Sovetsky on November 23.", [[[44.78, 48.00], [44.30, 48.12], [43.95, 48.35], [43.76, 48.61]]], { label: "right" });
  U("uranus", "al", "r3", 42.35, 49.32, "inf", "XXXX", "Romanian 3rd Army", "Romanian Third Army", [C("Gen. Petre Dumitrescu"), T("Hold about 140 km of the Don line")], "It had too few troops for its long front and few guns that could stop a T-34. Its commander asked for help to clear the Soviet bridgeheads and warned that an attack was coming.", [], { label: "left" });
  U("uranus", "al", "it8b", 41.35, 49.42, "inf", "XXXX", "Italian 8th Army", "Italian Eighth Army", [C("Gen. Italo Gariboldi"), T("Hold the upper Don")], "Not hit in November. In December, Operation Little Saturn broke it.", [], { label: "below" });
  U("uranus", "al", "r4", 44.22, 47.86, "inf", "XXXX", "Romanian 4th Army", "Romanian Fourth Army", [C("Gen. Constantin Constantinescu"), T("Hold about 270 km south of the city")], "Its divisions were spread out over open steppe with hardly any reserves.", [], { label: "left" });
  U("uranus", "ge", "48", 42.42, 48.93, "arm", "XXX", "XLVIII Pz. Corps", "XLVIII Panzer Corps", [C("Gen. Ferdinand Heim"), T("Reserve behind the Romanians")], "The only armored reserve in the area. Many of its tanks were out of order. Hitler blamed Heim for the defeat and had him arrested.", [], { label: "left" });
  U("uranus", "ge", "6b", 44.20, 48.83, "inf", "XXXX", "Sixth Army", "German Sixth Army", [C("Gen. Friedrich Paulus"), T("Finish taking the city")], "Its best units were in the city, at the tip of a long, thin bulge. Horses and many vehicles had been sent far to the rear, so it could not move quickly.", [], { label: "right" });
  U("uranus", "ge", "4pzb", 43.95, 48.13, "arm", "XXXX", "4th Panzer Army", "German Fourth Panzer Army", [C("Gen. Hermann Hoth"), T("Hold the south with mostly Romanian troops")], "Only the 29th Motorized Division was a strong mobile reserve. It hit back hard on November 20 but was then ordered away.", [], { label: "left" });

  const PLANMAPS = [
    { id: "summer", name: "Summer drive", title: "The German plan, July–August 1942", view: [41.0, 47.35, 45.1, 49.95],
      lead: "Germany's summer offensive was called Case Blue. Its main goal was the oil of the Caucasus. Stalingrad was meant to guard the flank of that drive and block the Volga.",
      points: [["German idea", "Two armies close in on the city from opposite sides: Sixth Army from the west and Fourth Panzer Army from the southwest. Fast tanks, strong air support, and a quick capture."],
        ["Soviet idea", "Trade space for time. Slow the Germans in the Don bend while new armies form, then hold the city at any cost."],
        ["The weak point", "The front stretched for hundreds of miles. Italian, Hungarian and Romanian armies had to guard it with too few heavy weapons."]] },
    { id: "sept", name: "City, Sept. 13", title: "Order of battle in the city, September 13–14", view: [44.385, 48.62, 44.68, 48.865],
      lead: "The first great assault. Two German groups attacked the center and the south to reach the Volga and take the landing stages.",
      points: [["German idea", "Take Mamayev Kurgan to control the area, take the station, and reach the central ferry landing. Without ferries the 62nd Army could not be supplied."],
        ["Soviet idea", "Stay close, make every building a strongpoint, and bring fresh divisions across the river at night."],
        ["The numbers", "In the area, Soviet figures give about 170,000 Germans with 500 tanks against 90,000 Soviet troops with 120 tanks (62nd and 64th Armies together)."]] },
    { id: "oct", name: "Factories, Oct. 14", title: "Order of battle at the factories, October 14", view: [44.495, 48.735, 44.665, 48.858],
      lead: "The biggest German attack of the battle. Three infantry and two panzer divisions, with hundreds of aircraft, struck a front only a few miles wide.",
      points: [["German idea", "Mass everything against the Tractor Factory, reach the Volga there, then roll south along the bank through Barrikady and Red October."],
        ["Soviet idea", "Turn the factories into fortresses, give ground building by building, and use east-bank artillery to break up attacks."],
        ["Result", "The Germans took the Tractor Factory and split the 62nd Army, but did not destroy it. Both sides were close to collapse."]] },
    { id: "uranus", name: "Uranus, Nov. 19", title: "Operation Uranus: the Soviet plan, November 19–23", view: [41.0, 47.5, 45.7, 50.0],
      lead: "Generals Georgy Zhukov and Aleksandr Vasilevsky planned to hit the weak flanks, not the strong German center, and close a ring behind Sixth Army.",
      points: [["Soviet idea", "One attack from the Don in the northwest, one from the lakes in the south. Both race to meet near Kalach, about 60 km west of the city."],
        ["Secrecy", "Troops moved at night, radios were kept silent, and dummy bridges fooled pilots. The Germans saw signs of an attack but badly underestimated its size."],
        ["German position", "Sixth Army's best divisions were in the city. Romanian armies held the flanks, with weak reserves behind them."]] },
  ];

  // ------------------------------------------------------------------ the battle, step by step
  const PHASES = [
    { id: "approach", name: "The approach", dates: "Jul 17 – Sep 12, 1942" },
    { id: "city", name: "The city", dates: "Sep 13 – Nov 18" },
    { id: "trap", name: "The trap", dates: "Nov 19 – 23" },
    { id: "pocket", name: "The pocket", dates: "Nov 24 – Feb 2, 1943" },
    { id: "after", name: "Aftermath", dates: "1943 and later" },
  ];
  // pieces of front line that several steps share
  const DON = [[41.0, 49.80], [41.25, 49.70], [41.35, 49.60], [41.6, 49.62], [42.0, 49.58], [42.25, 49.55]];
  const BRIDGE = [[42.35, 49.50], [42.55, 49.44], [42.75, 49.42], [42.95, 49.37], [43.05, 49.27], [43.2, 49.29], [43.4, 49.36], [43.6, 49.28], [43.80, 49.21], [43.98, 49.16], [43.95, 49.09]];
  const RIVER = [[43.90, 48.96], [43.64, 48.934], [43.55, 48.84], [43.46, 48.76], [43.53, 48.65], [43.375, 48.472], [43.17, 48.32]];
  const CORR = [[44.2, 49.00], [44.45, 48.93], [44.655, 48.885], [44.67, 48.872]]; // northern edge of the corridor to the Volga
  const TAIL = [[44.463, 48.648], [44.448, 48.635], [44.42, 48.60], [44.39, 48.55], [44.42, 48.48], [44.52, 48.42], [44.62, 48.33], [44.60, 48.15], [44.62, 47.95], [44.80, 47.60], [44.9, 47.3]];
  const SW = [41.0, 47.3];
  const CENTER = [[44.5375, 48.7425], [44.534, 48.7335], [44.5285, 48.7245], [44.5285, 48.7185], [44.5298, 48.7150], [44.5325, 48.7120]]; // Mamayev Kurgan to Pavlov's House
  const LOSTBANK = [[44.530, 48.708], [44.518, 48.700], [44.495, 48.686], [44.472, 48.662]]; // center and south in German hands
  const F1 = [...DON, ...BRIDGE.slice(0, 7), [43.62, 49.26], [43.70, 49.22], [43.90, 49.21], [43.95, 49.10], ...RIVER, [43.45, 48.16], [43.85, 48.13], [44.10, 48.14], [44.28, 48.02], [44.4, 47.7], [44.5, 47.3]];
  const F2a = [...DON, ...BRIDGE, [44.2, 48.965], [44.45, 48.925], [44.655, 48.875], [44.67, 48.865]];
  const F2b = [[44.67, 48.848], [44.645, 48.846], [44.50, 48.862], [44.25, 48.88], [44.0, 48.895], [43.86, 48.90], [43.66, 48.925], [43.55, 48.84], [43.46, 48.76], [43.53, 48.65], [43.375, 48.472], [43.17, 48.32], [43.45, 48.14], [43.95, 48.12], [44.20, 48.17], [44.38, 48.24], [44.52, 48.12], [44.60, 47.9], [44.8, 47.3]];
  const NORTHTIP = [[44.67, 48.852], [44.645, 48.848], [44.622, 48.843]];
  const ORLOVKA = [[44.585, 48.853], [44.535, 48.862], [44.505, 48.853], [44.510, 48.838], [44.545, 48.826]];
  const F3b = [...NORTHTIP, ...ORLOVKA, [44.553, 48.806], [44.530, 48.782], [44.505, 48.755], [44.487, 48.735], [44.472, 48.716], [44.456, 48.698], [44.446, 48.680], [44.452, 48.662], ...TAIL];
  const F4b = [...NORTHTIP, ...ORLOVKA, [44.565, 48.806], [44.552, 48.782], [44.543, 48.763], ...CENTER, ...LOSTBANK, ...TAIL];
  const F6b = [...NORTHTIP, [44.610, 48.830], [44.601, 48.816], [44.590, 48.806], [44.581, 48.793], [44.573, 48.779], [44.563, 48.768], [44.556, 48.757], [44.546, 48.750], ...CENTER, ...LOSTBANK, ...TAIL];
  const TIP7 = [...NORTHTIP, [44.614, 48.833], [44.612, 48.820], [44.630, 48.811]];
  const F7b = [[44.614, 48.784], [44.596, 48.7785], [44.588, 48.7725], [44.581, 48.768], [44.574, 48.7625], [44.565, 48.7575], [44.558, 48.7505], [44.548, 48.7475], ...CENTER, ...LOSTBANK, ...TAIL];
  const ISLE = [[44.603, 48.7780], [44.5960, 48.7790], [44.5905, 48.7750], [44.5870, 48.7712], [44.5905, 48.7690]];
  const F8b = [[44.5865, 48.7640], [44.5800, 48.7655], [44.574, 48.7610], [44.565, 48.7565], [44.558, 48.7500], [44.548, 48.7470], ...CENTER, ...LOSTBANK, ...TAIL];
  // (open ends of the front lie in the river, which is drawn on top)
  const held = {
    1: [[...F1, SW]], 2: [[...F2a, ...F2b, SW]], 3: [[...DON, ...BRIDGE, ...CORR, ...F3b, SW]], 4: [[...DON, ...BRIDGE, ...CORR, ...F4b, SW]], 6: [[...DON, ...BRIDGE, ...CORR, ...F6b, SW]],
    7: [[...DON, ...BRIDGE, ...CORR, ...TIP7, ...F7b, SW]], 8: [[...DON, ...BRIDGE, ...CORR, ...TIP7, [44.614, 48.786], ...ISLE, ...F8b, SW]],
  };
  const POCKET = [[43.80, 48.72], [43.92, 48.85], [44.05, 48.93], [44.30, 48.93], [44.50, 48.90], [44.655, 48.885], [44.67, 48.872], ...TIP7, [44.614, 48.786], ...ISLE, ...F8b.slice(0, 16), ...TAIL.slice(0, 3), [44.33, 48.56], [44.18, 48.57], [44.0, 48.585], [43.88, 48.60], [43.80, 48.64]];
  const OUTER = [...DON.slice(0, 5), [42.15, 49.40], [42.20, 49.10], [42.45, 48.88], [42.55, 48.66], [42.85, 48.63], [43.10, 48.42], [43.14, 48.30], [43.02, 48.10], [43.05, 47.85], [43.30, 47.62], [43.55, 47.3]];
  const SALIENT = [...DON.slice(0, 5), [42.15, 49.40], [42.20, 49.10], [42.45, 48.88], [42.55, 48.66], [42.85, 48.63], [43.10, 48.42], [43.16, 48.33], [43.40, 48.22], [43.62, 48.215], [43.78, 48.10], [43.72, 47.92], [43.55, 47.72], [43.65, 47.3]];
  const RING = [[44.13, 48.72], [44.16, 48.82], [44.24, 48.87], [44.40, 48.865], [44.50, 48.885], [44.63, 48.868], ...TIP7.slice(3), [44.614, 48.786], [44.603, 48.7768], [44.580, 48.7628], [44.565, 48.7565], [44.558, 48.7500], [44.548, 48.7470], ...CENTER, ...LOSTBANK, [44.45, 48.645], [44.40, 48.62], [44.28, 48.62], [44.17, 48.64]];
  const PN = [[44.572, 48.812], [44.590, 48.818], [44.612, 48.813], [44.622, 48.803], [44.606, 48.783], [44.592, 48.7755], [44.578, 48.777], [44.563, 48.789]];
  const PS = [[44.497, 48.716], [44.508, 48.7215], [44.521, 48.7195], [44.527, 48.7125], [44.524, 48.705], [44.513, 48.7015], [44.499, 48.705]];

  const STEPS = [
    { phase: "approach", day: "Jul 17 – Aug 10", date: "July 17 – August 10, 1942", title: "Fighting in the Don bend", view: [41.6, 47.45, 44.95, 49.95], held: held[1], front: [F1],
      arrows: [[[[42.0, 49.05], [42.6, 49.05], [43.2, 48.95], [43.50, 48.78]], "ge"], [[[42.1, 48.55], [42.7, 48.6], [43.35, 48.63]], "ge"], [[[42.4, 47.7], [43.0, 47.66], [43.6, 47.95], [44.08, 48.12]], "ge"], [[[43.62, 48.95], [43.3, 49.08], [43.05, 49.02]], "su", 1]],
      ge: "Sixth Army advanced across open steppe and closed a ring around much of the 62nd Army west of Kalach, taking tens of thousands of prisoners. Hoth's tanks turned back from the Caucasus and came up from the southwest.",
      su: "New Soviet armies fought in the big bend of the Don to win time. Many counterattacks were rushed and badly coordinated. On July 28 Stalin's Order No. 227 told every soldier: \"Not a step back!\"",
      chGe: "Long supply lines. Sixth Army stopped more than once because it had no fuel, and Hitler kept moving units between the two goals.",
      chSu: "Untrained troops, few tanks and planes, and open country that favored the German way of war.",
      marks: [[43.36, 48.72, "Ring west of Kalach", "In early August two German groups met here and trapped a large part of the 62nd Army."], [44.05, 48.20, "Abganerovo", "Fourth Panzer Army reached this station in early August. The Soviet 64th Army counterattacked and stopped it for a time."], [43.35, 49.42, "Bridgeheads kept", "The Red Army held on to small areas south of the Don. They became very important in November."]] },
    { phase: "approach", day: "Aug 19 – 23", date: "August 19 – 23, 1942", title: "The dash to the Volga", view: [43.4, 48.3, 45.0, 49.25], held: held[2], front: [F2a, F2b],
      arrows: [[[[43.86, 48.93], [44.1, 48.93], [44.4, 48.895], [44.62, 48.858]], "ge"], [[[44.0, 48.05], [44.2, 48.2], [44.33, 48.31]], "ge"], [[[44.35, 49.12], [44.33, 49.02], [44.33, 48.965]], "su", 1]],
      ge: "At dawn on August 23 the 16th Panzer Division left its bridge at Vertyachy on the Don. By evening it had driven about 60 km and reached the Volga at Rynok. The same day the Luftwaffe dropped about 1,000 tons of bombs on the city.",
      su: "Almost no infantry stood in the way north of the city. Anti-aircraft gunners, many of them young women, fired at the tanks. Tractor Factory workers formed militia battalions, and some drove new tanks straight to the front.",
      chGe: "The corridor to the Volga was long and only a few miles wide. Soviet troops attacked it from both sides, and for days the leading tanks had to be supplied by air.",
      chSu: "Whole districts were burning and phone lines were cut. Many civilians had not been evacuated. The number killed is not known. Many books say about 40,000, some historians think it was lower.",
      marks: [[43.89, 48.945, "Don bridge at Vertyachy", "German engineers built the bridge on August 21–22."], [44.64, 48.846, "Rynok", "German tanks on the Volga, late in the afternoon of August 23."], [44.512, 48.722, "The bombing", "Most of the city center was destroyed. Ironically, the rubble later helped the defenders."]],
      decide: { q: "You command the Soviet defense on August 23. Tanks are coming from the north, and you have almost no infantry there. What do you do?",
        options: [["Pull everyone back across the Volga", "This would have saved troops, but the city, its factories and the river crossings would have been lost at once. Stalin had also forbidden it."], ["Use anti-aircraft guns and factory workers to block the tanks", "This is what happened. The gun crews and militia were nearly wiped out, but the Germans did not get into the Tractor Factory that day."], ["Wait for new divisions to arrive", "Reserves were days away. The panzers could have driven into the factory district before they came."]] } },
    { phase: "approach", day: "Aug 24 – Sep 12", date: "August 24 – September 12, 1942", title: "Closing in", view: [43.7, 48.4, 44.95, 49.12], held: held[3], front: [[...DON, ...BRIDGE, ...CORR], F3b],
      arrows: [[[[44.28, 48.35], [44.22, 48.55], [44.28, 48.70]], "ge"], [[[44.0, 48.82], [44.2, 48.80], [44.42, 48.765]], "ge"], [[[44.37, 48.64], [44.45, 48.655]], "ge"], [[[44.33, 49.09], [44.33, 48.985]], "su"], [[[44.60, 49.02], [44.57, 48.915]], "su"]],
      ge: "Hoth shifted his attack to the west side of his front and broke through. His army joined Sixth Army at the start of September. Around September 10 German troops reached the Volga south of the city at Kuporosnoye.",
      su: "Zhukov sent armies from the north to attack the German corridor near Kotluban again and again. They did not break through, but kept strong German divisions away from the city. On September 12 Gen. Vasily Chuikov took command of the 62nd Army.",
      chGe: "Sixth Army had to guard its northern side and attack the city at the same time.",
      chSu: "The 62nd Army was now cut off from its neighbors, with the river at its back. Its losses on the open steppe near Kotluban were terrible.",
      marks: [[44.27, 49.03, "Kotluban", "Soviet attacks from the north in September and October tied down German panzer divisions."], [44.46, 48.647, "Kuporosnoye", "The Germans reach the river and separate the 62nd and 64th Armies."], [44.51, 48.72, "62nd Army", "Now alone in the city. Chuikov told his superiors: \"We will defend the city or die in the attempt.\""]] },
    { phase: "city", day: "Sep 13 – 26", date: "September 13 – 26, 1942", title: "The first assault: center and south", view: [44.42, 48.655, 44.60, 48.765], held: held[4], front: [F4b],
      arrows: [[[[44.50, 48.748], [44.533, 48.7432]], "ge"], [[[44.478, 48.719], [44.511, 48.7135]], "ge"], [[[44.447, 48.692], [44.477, 48.688]], "ge"], [[[44.462, 48.704], [44.490, 48.699], [44.505, 48.697]], "ge"], [[[44.560, 48.708], [44.540, 48.712]], "su"]],
      ge: "The Germans used their usual method: bombers and artillery first, then tanks and infantry together in large groups. In two days they reached the station, Mamayev Kurgan and the Volga landing stage.",
      su: "Chuikov brought the 13th Guards Division over the river on the night of September 14–15. It pushed the Germans back from the bank. Small groups held single buildings, such as the grain elevator, for days.",
      chGe: "Streets full of rubble broke up large attacks. Tanks were easy targets, and heavy losses for each block could not be replaced quickly.",
      chSu: "Every reinforcement had to cross the Volga under fire. By September 26 the south and most of the center, with the main ferry landing, were lost.",
      marks: [[44.5369, 48.7424, "Mamayev Kurgan", "The hill changes hands several times. In the end both sides hold part of it."], [44.514, 48.7128, "Railway station", "Taken and retaken again and again within a few days."], [44.4818, 48.6874, "Grain elevator", "About 50 defenders hold out for days."], [44.522, 48.704, "Central landing", "The ferry landing falls to the Germans in late September."]] },
    { phase: "city", day: "Fall 1942", date: "September – November 1942", title: "How the Soviets fought: \"hugging\" the enemy", view: [44.508, 48.703, 44.560, 48.748], held: held[4], front: [F4b],
      arrows: [],
      ge: "German power came from teamwork between planes, tanks, artillery and infantry. In the ruins the parts could not work together. Soldiers called it Rattenkrieg, the war of the rats: fighting for cellars, stairways and sewers.",
      su: "Chuikov ordered his men to stay as close to the Germans as they could, sometimes within hand-grenade range. German pilots and gunners then could not fire without hitting their own side. Storm groups attacked at night, and snipers worked by day.",
      chGe: "There was no rest. Any window could hide a sniper, and a building \"cleared\" by day could be Soviet again by morning.",
      chSu: "Hunger, thirst, cold and exhaustion, with the river behind. Discipline was harsh: soldiers who fled could be arrested or shot by their own side.",
      marks: [[44.5315, 48.7160, "Pavlov's House", "One apartment building held for about 58 days. See the Side View tab."], [44.5395, 48.7400, "Close contact", "On the slopes of Mamayev Kurgan the two sides were often less than 50 meters apart."], [44.5365, 48.7135, "Under the bank", "Rodimtsev's division lived and worked in dugouts under the steep riverbank."]],
      decide: { q: "German bombers can destroy any building you hold. Your troops have few planes. How can you take that advantage away?",
        options: [["Move the front line back to a safer distance", "Distance helps bombers. An empty strip between the two sides makes it easy for pilots to see whom to hit."], ["Move your soldiers as close to the Germans as possible", "This was Chuikov's answer. Pilots could not bomb without risking their own troops."], ["Fight only in open parks and squares", "In the open, German tanks, artillery and aircraft worked best."]] } },
    { phase: "city", day: "Sep 27 – Oct 13", date: "September 27 – October 13, 1942", title: "The workers' settlements and Orlovka", view: [44.48, 48.735, 44.67, 48.875], held: held[6], front: [[...CORR, ...F6b]], old: [F4b.slice(3, 11)],
      arrows: [[[[44.515, 48.785], [44.565, 48.772]], "ge"], [[[44.535, 48.812], [44.580, 48.800]], "ge"], [[[44.585, 48.858], [44.55, 48.842]], "ge"], [[[44.50, 48.828], [44.532, 48.835]], "ge"], [[[44.612, 48.768], [44.592, 48.774]], "su"]],
      ge: "The main effort moved north to the housing areas next to the three big factories. At the same time the Germans cut off and destroyed the Soviet bulge around Orlovka.",
      su: "New divisions crossed at night and went straight into the line. They had to learn street fighting in a day. Artillery on the east bank broke up many German attacks before they began.",
      chGe: "Paulus had to pull worn-out divisions off the flanks to keep attacking. Romanian troops took their place.",
      chSu: "The Soviet strip was now only a few kilometers deep, and German guns could reach every part of it.",
      marks: [[44.533, 48.846, "Orlovka bulge", "Cut off on September 29 and destroyed by October 7."], [44.572, 48.788, "Workers' settlements", "Blocks of housing beside the factories, lost one after another."], [44.603, 48.7655, "Night crossings", "The 37th Guards, 39th Guards, 193rd, 284th and 308th Divisions arrived in September and early October."]] },
    { phase: "city", day: "Oct 14 – 30", date: "October 14 – 30, 1942", title: "The battle for the factories", view: [44.53, 48.735, 44.665, 48.855], held: held[7], front: [[...CORR, ...TIP7], F7b], old: [F6b.slice(3, 13)],
      arrows: [[[[44.575, 48.812], [44.600, 48.802]], "ge"], [[[44.572, 48.802], [44.594, 48.796], [44.613, 48.792]], "ge"], [[[44.562, 48.788], [44.582, 48.779]], "ge"], [[[44.542, 48.764], [44.559, 48.756]], "ge"], [[[44.622, 48.758], [44.600, 48.770]], "su"]],
      ge: "On October 14 the Germans launched their strongest attack: five divisions, hundreds of dive-bombers, and combat engineers with flamethrowers and explosives. They took the Tractor Factory and reached the Volga.",
      su: "The 62nd Army was cut in two, and Chuikov's headquarters lost touch with many units. The defenders fought from workshop to workshop. The 138th Division crossed the river in time to save the Barrikady sector.",
      chGe: "Each step forward cost more. Companies that should have had over 100 men were down to 30 or fewer. Cold weather was coming.",
      chSu: "The 37th Guards Division was almost destroyed in two days. By the end of October the army held only a few strips along the river, some just a few hundred meters deep.",
      marks: [[44.606, 48.799, "Tractor Factory", "Falls October 14–16 after the heaviest attack of the battle."], [44.584, 48.777, "Barrikady", "Most of the gun factory is lost by about October 27."], [44.562, 48.752, "Red October", "The two sides share the steel works, hall by hall."], [44.630, 48.822, "Northern pocket", "Gorokhov's group holds Spartanovka and Rynok on its own."]] },
    { phase: "city", day: "Nov 1 – 18", date: "November 1 – 18, 1942", title: "Ice on the river: the last German attack", view: [44.54, 48.737, 44.645, 48.80], held: held[8], front: [[...CORR, ...TIP7], ISLE, F8b], old: [F7b.slice(1, 6)],
      arrows: [[[[44.570, 48.776], [44.579, 48.771], [44.586, 48.7675]], "ge"], [[[44.628, 48.762], [44.603, 48.7705]], "su", 1]],
      ge: "Fresh engineer battalions were flown in for one more push. On November 11 they reached the river south of Barrikady. The attack gained a few hundred meters and then stopped. About 90 percent of the city was now in German hands.",
      su: "The 138th Division was cut off on a patch of riverbank later called Lyudnikov's Island. Chuikov's army held on and kept the Germans busy, while a huge force gathered in secret to the north and south.",
      chGe: "The army was worn out, had few tanks and little fuel, and had no winter quarters. Reports of Soviet troops gathering on the flanks were not taken seriously enough.",
      chSu: "Drifting ice blocked the boats, so food and ammunition almost ran out. Chuikov was told only at the last minute about the coming counterattack.",
      marks: [[44.5925, 48.7742, "Lyudnikov's Island", "The 138th Rifle Division, surrounded on three sides with the Volga behind it."], [44.606, 48.760, "Ice floes", "The river was full of moving ice from early November. It froze solid only in mid-December."]] },
    { phase: "trap", day: "Nov 19 – 20", date: "November 19 – 20, 1942", title: "Operation Uranus begins", view: [41.7, 47.55, 45.2, 49.95], held: held[8], front: [[...DON, ...BRIDGE, ...CORR], [...F8b.slice(-20)]],
      arrows: [[[[42.60, 49.60], [42.62, 49.3], [42.72, 49.05]], "su"], [[[43.04, 49.42], [43.08, 49.2], [43.15, 49.02]], "su"], [[[44.85, 48.27], [44.6, 48.28], [44.35, 48.36]], "su"], [[[44.95, 48.0], [44.65, 48.02], [44.28, 48.12]], "su"], [[[42.45, 48.85], [42.55, 49.08]], "ge", 1]],
      ge: "The flanks were held mainly by Romanian armies with long fronts and few heavy anti-tank guns. Some units fought hard. The one German tank corps in reserve was weak, scattered, and sent first one way and then the other.",
      su: "At 7:20 a.m. Moscow time on November 19 about 3,500 guns opened fire in thick fog and snow. Tanks broke through from the Don. On November 20 a second attack began in the south. In all, over one million Soviet troops took part.",
      chGe: "Fog grounded the Luftwaffe, and Sixth Army's mobile units were tied up in street fighting far to the east.",
      chSu: "Hiding such a huge force, moving it over few railways and bridges, and finding the way in snow without landmarks.",
      marks: [[42.55, 49.38, "Romanian Third Army", "Broken through on the first day. A large group was surrounded and surrendered after a few days."], [44.45, 48.05, "Southern attack", "Starts November 20 between the lakes, against Romanian and German units."], [44.56, 48.76, "Sixth Army's best units", "Still fighting in the city. Paulus stopped the attacks there on the evening of November 19."]] },
    { phase: "trap", day: "Nov 21 – 23", date: "November 21 – 23, 1942", title: "The ring closes", view: [41.9, 47.55, 45.1, 49.75], held: [[...POCKET], [...OUTER, SW]], front: [[...POCKET, POCKET[0]], OUTER], old: [[...BRIDGE.slice(0, 11)], TAIL.slice(3)],
      arrows: [[[[42.62, 49.3], [42.75, 48.95], [43.2, 48.75], [43.68, 48.66]], "su"], [[[43.10, 49.25], [43.25, 49.0], [43.55, 48.80]], "su"], [[[44.7, 48.28], [44.3, 48.42], [44.08, 48.54]], "su"], [[[44.75, 48.0], [44.2, 48.15], [43.92, 48.38], [43.76, 48.61]], "su"]],
      ge: "Paulus's headquarters had to flee from its post on the Don. On November 22 he reported that the army was surrounded. He asked for freedom to act, but Hitler ordered him to stay and wait for supplies by air.",
      su: "Early on November 22 a small tank group captured the bridge at Kalach by surprise. On November 23 the northern and southern attacks met near Sovetsky. The Soviets had trapped far more troops than they expected.",
      chGe: "About 250,000 to 300,000 Axis troops were cut off, with little fuel, food or winter clothing and few horses.",
      chSu: "Two rings had to be built at once: an inner one to keep the trapped army in, and an outer one to keep help out.",
      marks: [[43.538, 48.682, "Kalach bridge", "Taken by a small force that the guards mistook for Germans.", "left"], [43.728, 48.636, "The link-up", "Afternoon of November 23, near Sovetsky."], [44.25, 48.76, "The pocket", "German soldiers called it der Kessel, \"the cauldron.\" It was about 50 km long from west to east."]],
      decide: { q: "You are General Paulus on November 23. Your army is surrounded. Hitler orders you to stay. What do you do?",
        options: [["Break out at once, against orders", "Several of his generals wanted this. The army might have saved many men, but it had little fuel, would have had to leave heavy weapons and the wounded behind, and could have been destroyed in the open."], ["Obey, and wait for supplies by air", "This is what Paulus did. Göring had promised that the Luftwaffe could supply the army. It could not."], ["Surrender", "Hardly any German commander considered this in November. It was unthinkable to Hitler, and many still expected to be rescued."]] } },
    { phase: "pocket", day: "Nov 24 – Jan", date: "November 24, 1942 – January 1943", title: "Supply by air", view: [41.0, 47.65, 45.4, 49.35], held: [[...POCKET], [...OUTER, SW]], front: [[...POCKET, POCKET[0]], OUTER],
      arrows: [[[[41.32, 48.21], [42.6, 48.62], [44.13, 48.75]], "ge", 1], [[[41.87, 48.36], [42.9, 48.60], [44.13, 48.73]], "ge", 1]],
      ge: "The Luftwaffe used every plane it could find, even bombers. Sixth Army needed at least 300 tons a day just to survive and about 500 to keep fighting. It got about 100 to 120 on average. Planes brought out roughly 25,000 to 30,000 wounded.",
      su: "Fighter patrols and a ring of anti-aircraft guns hunted the transport planes. The Soviets now copied the blockade idea: they let hunger and cold weaken the enemy.",
      chGe: "Fog, ice and Soviet fighters. The Luftwaffe lost close to 500 aircraft. Bread was cut to less than 100 grams a day for many soldiers, and frostbite and disease spread.",
      chSu: "The trapped army was three times larger than planned for, so it could not be destroyed quickly.",
      marks: [[41.2809, 48.1939, "Tatsinskaya", "Main base for transport planes, about 260 km from the pocket."], [44.19, 48.753, "Pitomnik", "Main landing field inside the pocket."]] },
    { phase: "pocket", day: "Dec 12 – 24", date: "December 12 – 24, 1942", title: "Winter Storm: the failed rescue", view: [41.0, 47.55, 45.0, 49.45], held: [[...POCKET], [...SALIENT, SW]], front: [[...POCKET, POCKET[0]], SALIENT], old: [OUTER.slice(9)],
      arrows: [[[[43.10, 47.66], [43.35, 47.95], [43.55, 48.14]], "ge"], [[[41.75, 49.42], [41.70, 49.1], [41.5, 48.7], [41.31, 48.27]], "su"], [[[42.05, 49.42], [42.05, 49.0], [41.95, 48.55]], "su"], [[[43.95, 48.33], [43.75, 48.24]], "su"]],
      ge: "Field Marshal Erich von Manstein sent Hoth's tanks northeast from Kotelnikovo to open a corridor. They reached the Myshkova River, about 48 km (30 miles) from the pocket. Sixth Army did not try to break out to meet them.",
      su: "Soviet troops slowed Hoth at Verkhne-Kumsky, then the 2nd Guards Army blocked him on the Myshkova. Far to the northwest, Operation Little Saturn broke the Italian Eighth Army and threatened the airfields.",
      chGe: "Manstein needed tanks to rescue Sixth Army and to save his own northern flank. On December 23 he had to call off the rescue.",
      chSu: "The 2nd Guards Army had to march through snowstorms to reach the river in time.",
      marks: [[43.60, 48.21, "Myshkova River", "The closest the rescue force got to the pocket."], [43.44, 48.05, "Verkhne-Kumsky", "Days of tank fighting around one village."], [41.2809, 48.1939, "Tatsinskaya raid", "On December 24 Soviet tanks overran the main supply airfield."], [41.72, 49.12, "Little Saturn", "Starts December 16 against the Italian Eighth Army."]] },
    { phase: "pocket", day: "Jan 10 – 25", date: "January 10 – 25, 1943", title: "Operation Ring", view: [43.7, 48.48, 44.75, 49.0], held: [RING], front: [[...RING, RING[0]]], old: [[...POCKET, POCKET[0]]],
      arrows: [[[[43.85, 48.72], [44.0, 48.74], [44.12, 48.75]], "su"], [[[44.05, 48.95], [44.12, 48.86]], "su"], [[[44.2, 48.54], [44.24, 48.61]], "su"], [[[44.18, 48.75], [44.33, 48.755], [44.43, 48.74]], "su", 1]],
      ge: "Paulus turned down a surrender offer on January 8–9, as Hitler ordered. Hungry, frozen troops without fuel could not hold the open ground in the west and fell back toward the ruins of the city.",
      su: "Rokossovsky attacked on January 10 with about 7,000 guns and mortars. The airfield at Pitomnik fell on January 16 and Gumrak about a week later. After that, supplies could only be dropped by parachute.",
      chGe: "On January 24 Paulus reported 18,000 wounded without bandages or medicine and asked to surrender. Hitler refused.",
      chSu: "The defenders fought harder than expected. Soviet losses were heavy, and the first days cost many tanks.",
      marks: [[44.19, 48.753, "Pitomnik", "Lost January 16."], [44.3775, 48.7778, "Gumrak", "The last airfield falls about January 21–23."], [43.83, 48.69, "Western tip", "The first positions to be lost, in the open steppe near Marinovka."]] },
    { phase: "pocket", day: "Jan 26 – Feb 2", date: "January 26 – February 2, 1943", title: "Surrender", view: [44.45, 48.675, 44.66, 48.835], held: [PN, PS], front: [[...PN, PN[0]], [...PS, PS[0]]],
      arrows: [[[[44.46, 48.752], [44.50, 48.747], [44.530, 48.745]], "su"], [[[44.560, 48.743], [44.542, 48.7445]], "su"], [[[44.48, 48.69], [44.505, 48.704]], "su"], [[[44.55, 48.80], [44.572, 48.795]], "su"]],
      ge: "The pocket was split in two. On January 30 Hitler made Paulus a field marshal, expecting him not to be taken alive. The next morning Paulus was captured in the Univermag store. Strecker's group at the factories gave up on February 2.",
      su: "Troops from the west met Chuikov's men near Mamayev Kurgan on January 26. The 64th Army closed in on the center, and officers went into the cellar to accept the surrender.",
      chGe: "About 91,000 men were taken prisoner, including more than 20 generals. Most were starving, frostbitten or ill.",
      chSu: "How to feed, treat and move so many sick prisoners in winter, when their own people were short of everything.",
      marks: [[44.538, 48.7445, "Meeting on January 26", "Soviet troops from both sides join hands and cut the pocket in two."], [44.5172, 48.7092, "Univermag", "Paulus is captured on January 31."], [44.592, 48.797, "Northern pocket", "Surrenders on February 2, the last day of the battle."]] },
    { phase: "after", day: "After 1943", date: "February 1943 and later", title: "What it meant", view: [44.40, 48.63, 44.68, 48.87], held: [], front: [], arrows: [],
      ge: "Germany held three days of national mourning. Most of Sixth Army was gone, along with large parts of the Romanian, Italian and Hungarian armies. Of about 91,000 prisoners, only about 5,000 to 6,000 came home, the last in 1955.",
      su: "The Red Army kept attacking westward. The victory raised hopes in all the Allied countries. But the cost was enormous: well over one million Soviet casualties.",
      chT: "Why it mattered", chGe: "Germany still had strong armies and attacked again at Kursk in July 1943. But it never again made a successful large offensive in the east.",
      chSu: "The city had to be rebuilt from ruins. Counts made after the battle found only a few thousand civilians still living in the fought-over districts.",
      marks: [[44.538, 48.7436, "The Motherland Calls", "The memorial opened in 1967 on Mamayev Kurgan."], [44.5335, 48.7151, "Ruined mill", "Left as it was, next to the battle museum."]] },
  ];

  return { SIDES, LAYERS, PRESETS, VIEWS, FEATURES, PLANMAPS, PHASES, STEPS };
})();
