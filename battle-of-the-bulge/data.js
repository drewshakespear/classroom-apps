// The Battle of the Bulge: map features, plans and battle steps. All positions are [longitude, latitude] and simplified.
// Front lines are in fronts.js.
window.BULGE = (() => {
  "use strict";

  const SIDES = {
    ge: { name: "Germany", light: "#b3261e", dark: "#ff8f85" },
    us: { name: "United States", light: "#1f5fa8", dark: "#7fb0f0" },
    uk: { name: "Britain", light: "#22704f", dark: "#74cfa5" },
    cv: { name: "Victims", light: "#6b4a9c", dark: "#c3a8f0" },
    nt: { name: "Place", light: "#4c525d", dark: "#b9bfcb" },
  };

  const LAYERS = [
    { id: "places", name: "Towns & key places" },
    { id: "german", name: "German units & moves" },
    { id: "allied", name: "American & British units" },
    { id: "battle", name: "Front line & shading" },
    { id: "westwall", name: "West Wall (Siegfried Line)" },
    { id: "transport", name: "Roads & railways" },
    { id: "forest", name: "Forests" },
    { id: "relief", name: "Hills (shading)" },
    { id: "borders", name: "Country borders & names" },
    { id: "grid", name: "Compass & scale" },
  ];
  const BASE = ["battle", "transport", "forest", "relief", "borders", "grid"];
  const PRESETS = { overview: ["places", "westwall", ...BASE], plan: ["german", "allied", "places", ...BASE], battle: ["places", ...BASE] };

  // [west, south, east, north]
  const VIEWS = {
    region: [4.02, 49.48, 7.18, 51.38],
    bulge: [4.85, 49.70, 6.62, 50.64],
    north: [5.70, 50.24, 6.56, 50.60],
    stvith: [5.82, 50.14, 6.46, 50.42],
    bastogne: [5.45, 49.84, 6.02, 50.13],
  };

  // front lines a student can lay over the starting line on the Map tab: [id in fronts.js, date, note]
  const COMPARE = [
    ["d19", "December 19", "St. Vith and Bastogne still hold"],
    ["d24", "December 24–25", "the deepest point"],
    ["j3", "January 3", "the Allies attack from both sides"],
    ["j16", "January 16", "the two U.S. armies meet"],
    ["j28", "January 28", "the bulge is gone"],
  ];

  // plain text on the map: [text, lon, lat, style, from zoom, layer, to zoom, rotation]
  const LABELS = [
    ["BELGIUM", 4.95, 50.72, "country", 0, "borders", 1.35], ["NETHERLANDS", 5.55, 51.33, "country", 0, "borders", 1.35], ["GERMANY", 6.95, 50.62, "country", 0, "borders", 1.35],
    ["FRANCE", 4.6, 49.62, "country", 0, "borders", 1.35], ["LUXEMBOURG", 6.13, 49.72, "country small", 0, "borders", 5],
    ["BELGIUM", 5.62, 50.52, "country", 1.35, "borders", 9], ["GERMANY", 6.55, 50.12, "country", 1.35, "borders", 9],
    ["ARDENNES", 5.48, 49.97, "steppe", 0, "forest", 3], ["EIFEL", 6.72, 50.28, "steppe", 0, "forest", 3],
    ["Meuse", 5.13, 50.50, "sea", 0, null, 6, -22], ["Rhine", 7.03, 50.80, "sea", 0, null, 4, 55], ["Moselle", 6.80, 49.87, "sea", 0, null, 4, -40],
    ["Meuse", 4.86, 50.36, "sea", 1.7, null, 9, 80], ["Our", 6.165, 50.02, "sea", 2.2, null, 14, 60], ["Sauer (Sûre)", 6.40, 49.835, "sea", 2.2, null, 14], ["Ourthe", 5.52, 50.225, "sea", 2.2, null, 14, 40],
    ["Amblève", 5.79, 50.43, "sea", 3, null, 14], ["Salm", 5.895, 50.33, "sea", 3, null, 14, 75], ["Sûre", 5.86, 49.905, "sea", 2.6, null, 14],
    ["LOSHEIM GAP", 6.31, 50.325, "steppe small", 2.6, "forest", 9], ["HÜRTGEN FOREST", 6.33, 50.70, "steppe small", 1.6, "forest", 9], ["HOHES VENN", 6.10, 50.52, "steppe small", 2.2, "forest", 9],
  ];

  // ------------------------------------------------------------------ map features
  // z = zoom level at which the symbol appears (1 = everything, about 2 = the whole bulge, about 5 = one sector)
  const FEATURES = [
    { id: "antwerp", kind: "port", layer: "places", side: "nt", z: 0, go: 3, pr: 1, x: 4.40, y: 51.24, name: "Antwerp", sub: "The goal of the German attack", facts: [["From the German start line", "About 105 miles (170 km)"], ["Open to Allied ships since", "Late November 1944"]],
      text: ["Antwerp was the largest port the Allies had in northwest Europe. Before it opened, most supplies came by truck from Normandy, hundreds of miles away.", "Hitler thought that taking Antwerp would starve four Allied armies of supplies and cut the British off from the Americans."], know: "German V-1 and V-2 missiles hit the city through the whole battle. On December 16 a missile struck a crowded cinema and killed hundreds of people, many of them soldiers." },
    { id: "brussels", kind: "place", layer: "places", side: "nt", z: 0, go: 3, x: 4.35, y: 50.85, name: "Brussels", facts: [["Freed", "September 1944"]], text: ["The Belgian capital lay on the planned route of the Fifth Panzer Army to Antwerp."] },
    { id: "liege", kind: "place", layer: "places", side: "nt", z: 0, go: 3, x: 5.573, y: 50.633, name: "Liège", facts: [["Role", "Main American supply base on the Meuse"]], text: ["Huge stores of fuel, food and ammunition for the U.S. First Army were kept around Liège. Several German generals wanted to aim here and not at Antwerp. Hitler called this the \"small solution\" and refused."] },
    { id: "namur", kind: "bridge", layer: "places", side: "nt", z: 0, go: 5, x: 4.867, y: 50.463, name: "Namur", sub: "Bridge over the Meuse", facts: [["In the plan", "Fifth Panzer Army crosses near here"]], text: ["The Meuse is wide and deep. Without its bridges, tanks could not go on. The Germans planned to reach the river in about four days. They never did."] },
    { id: "huy", kind: "bridge", layer: "places", side: "nt", z: 1.3, go: 5, x: 5.24, y: 50.52, name: "Huy", sub: "Bridge over the Meuse", facts: [["In the plan", "Target of Peiper's battle group"]], text: ["The tanks of the 1st SS Panzer Division were ordered to race for the bridge at Huy. They were stopped about 25 miles short."] },
    { id: "dinant", kind: "bridge", layer: "places", side: "nt", z: 0, go: 6, x: 4.912, y: 50.261, name: "Dinant", sub: "Bridge over the Meuse", facts: [["Guarded by", "British 29th Armoured Brigade"]], text: ["This was the closest the Germans came to the Meuse. On December 24 their leading scouts were only 4 to 5 miles away, at Foy-Notre-Dame."] },
    { id: "bastogne", kind: "road", layer: "places", side: "nt", z: 0, go: 8, pr: 3, x: 5.716, y: 50.002, name: "Bastogne", sub: "Key road junction", facts: [["Main roads that meet here", "Seven"], ["Surrounded", "December 21 – 26, 1944"], ["Defended by", "101st Airborne Division and tank units"]], text: ["In the hilly Ardennes, tanks and trucks had to use the few good roads. Many of them met in Bastogne. Whoever held the town could block the roads of a whole panzer corps.", "The 101st Airborne arrived by truck only hours before the Germans. The town was surrounded but never captured."] },
    { id: "stvith", kind: "road", layer: "places", side: "nt", z: 0, go: 8, pr: 3, x: 6.127, y: 50.281, name: "St. Vith", sub: "Key road and rail junction", facts: [["German plan", "Take it on December 17"], ["Actually fell", "Night of December 21"], ["Defended by", "7th Armored Division and parts of three others"]], text: ["The Germans needed the roads and the railway here to feed their attack. The stubborn defense cost them about four days.", "It is less famous than Bastogne, but the delay did as much damage to the German timetable."], know: "On December 26 almost 300 RAF bombers dropped about 1,140 tons of bombs on St. Vith to block the German supply roads. The town was almost completely destroyed." },
    { id: "houffalize", kind: "road", layer: "places", side: "nt", z: 1.3, go: 7, x: 5.789, y: 50.130, name: "Houffalize", facts: [["Link-up", "January 16, 1945"]], text: ["The U.S. First Army came from the north and the Third Army from the south. They met here one month after the battle began and closed the western half of the bulge."] },
    { id: "laroche", kind: "road", layer: "places", side: "nt", z: 1.8, go: 7, x: 5.577, y: 50.183, name: "La Roche", facts: [["Problem", "Every road goes down into a deep valley"]], text: ["All traffic from the north to Bastogne had to squeeze through this town on the Ourthe. Allied planes bombed it again and again to block the roads."] },
    { id: "marche", kind: "road", layer: "places", side: "nt", z: 1.3, go: 7, x: 5.344, y: 50.227, name: "Marche", facts: [["Held by", "84th Infantry Division"]], text: ["American infantry reached Marche on December 21, just ahead of the panzers. The Germans had to go around it, which slowed them and left them open to attack from the side."] },
    { id: "baraque", kind: "road", layer: "places", side: "nt", z: 2.4, go: 8, x: 5.737, y: 50.255, short: "Parker's Crossroads", name: "Baraque de Fraiture (\"Parker's Crossroads\")", facts: [["Fell", "December 23"]], text: ["Two main roads cross on this high, open plateau. Maj. Arthur Parker arrived with three howitzers. With small groups that joined him, his men held it for days against much larger German forces."] },
    { id: "monschau", kind: "place", layer: "places", side: "nt", z: 1.3, go: 7, x: 6.240, y: 50.555, name: "Monschau", facts: [["Result", "Never taken"]], text: ["This was the northern hinge of the attack. American riflemen and artillery stopped the German infantry here and in nearby Höfen on the first days. Because the hinge held, the attack could not spread north."] },
    { id: "elsenborn", kind: "ridge", layer: "places", side: "nt", z: 0, go: 8, pr: 3, x: 6.245, y: 50.452, name: "Elsenborn Ridge", facts: [["Held by", "2nd, 99th, 1st and 9th Infantry Divisions"], ["Result", "Never taken"]], text: ["American infantry dug in on this long, open hill with a great mass of artillery behind them. The best German tank army could not get past.", "That closed the shortest roads to the Meuse. Many historians call it the most important American success of the battle."] },
    { id: "schnee", kind: "ridge", layer: "places", side: "nt", z: 1.3, go: 8, x: 6.335, y: 50.268, name: "Schnee Eifel", facts: [["Held by", "Two regiments of the 106th Infantry Division"], ["Surrendered", "December 19"]], text: ["This wooded ridge stuck out into the German lines. German infantry went around both ends and met behind it. At least 7,000 Americans were captured. It was the worst American defeat in Europe in 1944–45."] },
    { id: "skyline", kind: "ridge", layer: "places", side: "nt", z: 1.9, go: 7, x: 6.09, y: 49.985, name: "\"Skyline Drive\"", facts: [["Held by", "110th Regiment, 28th Infantry Division"]], text: ["American soldiers gave this name to the road along the top of the ridge west of the Our River. Small groups held the villages on it and slowed three German divisions."] },
    { id: "clervaux", kind: "road", layer: "places", side: "nt", z: 1.9, go: 8, x: 6.031, y: 50.055, name: "Clervaux", facts: [["Fell", "December 17–18"]], text: ["The road to Bastogne went through this narrow valley. Americans fought from the old castle until it burned. The fight cost the 2nd Panzer Division a day it did not have."] },
    { id: "wiltz", kind: "place", layer: "places", side: "nt", z: 2.2, go: 8, x: 5.932, y: 49.966, name: "Wiltz", facts: [["Fell", "Night of December 19"]], text: ["Headquarters of the 28th Infantry Division at the start. Clerks, cooks and musicians helped to defend it."] },
    { id: "echternach", kind: "place", layer: "places", side: "nt", z: 1.3, go: 7, x: 6.422, y: 49.812, name: "Echternach", facts: [["Role", "Southern shoulder"]], text: ["The southern hinge of the attack. The 4th Infantry Division bent but did not break here, and kept the Germans away from Luxembourg City."] },
    { id: "trois", kind: "bridge", layer: "places", side: "nt", z: 2.2, go: 10, x: 5.871, y: 50.371, name: "Trois-Ponts", sub: "\"Three Bridges\"", facts: [["Bridges blown", "December 18"]], text: ["Two rivers, the Amblève and the Salm, meet in this village. A small group of U.S. engineers blew up the bridges just before German tanks could cross. The tanks had to take a long detour."] },
    { id: "stavelot", kind: "bridge", layer: "places", side: "nt", z: 2.2, go: 10, x: 5.931, y: 50.395, name: "Stavelot", facts: [["Retaken", "December 18–19"]], text: ["Peiper's tanks crossed the stone bridge here on the morning of December 18. Americans took the town back behind him and cut off his fuel."] },
    { id: "gleize", kind: "place", layer: "places", side: "nt", z: 2.6, go: 10, x: 5.847, y: 50.411, name: "La Gleize", facts: [["Peiper trapped", "December 21 – 24"]], text: ["Out of fuel and surrounded, Peiper's force left its tanks and heavy weapons here. About 800 men escaped on foot during the night."] },
    { id: "malmedy", kind: "place", layer: "places", side: "nt", z: 1.5, go: 8, x: 6.028, y: 50.427, name: "Malmedy", facts: [["Held by", "American troops, all through the battle"]], text: ["The town itself was never taken. The massacre named after it happened at the Baugnez crossroads nearby. On December 23–25 American planes bombed Malmedy by mistake and killed American soldiers and about 200 civilians."] },
    { id: "baugnez", kind: "memorial", layer: "places", side: "cv", z: 2.6, go: 10, x: 6.067, y: 50.404, name: "Baugnez (Malmedy massacre)", short: "Baugnez", sub: "December 17, 1944", facts: [["Victims", "At least 84 American prisoners"], ["Killed by", "Troops of the 1st SS Panzer Division"]], text: ["SS soldiers shot American prisoners of war in a field beside this crossroads. Killing prisoners is a war crime. News of it spread fast and made American soldiers fight harder.", "After the war a U.S. military court convicted 73 of the men involved. None of the death sentences were carried out."] },
    { id: "wereth", kind: "memorial", layer: "places", side: "cv", z: 2.6, go: 10, x: 6.238, y: 50.333, name: "Wereth", sub: "December 17, 1944", facts: [["Victims", "Eleven Black American soldiers"], ["Unit", "333rd Field Artillery Battalion"]], text: ["Eleven artillerymen lost their guns and found shelter with a Belgian farm family. SS troops took them away and murdered them. No one was ever punished.", "For decades the story was hardly known. A memorial now honors them, and all Black American soldiers who fought in Europe."] },
    { id: "fuel", kind: "fuel", layer: "places", side: "us", z: 2.2, go: 10, x: 5.945, y: 50.437, name: "American fuel dumps", short: "Fuel dumps", facts: [["Stored north of Stavelot and Malmedy", "Over 2 million gallons"]], text: ["Germany's tanks started with too little fuel in the front line, and Peiper took only a small amount from the Americans. His men passed close to these huge stores without knowing it.", "The Americans set fire to gasoline on one road to make a burning roadblock, and moved most of the rest away."] },
    { id: "spa", kind: "hq", layer: "places", side: "us", z: 1.5, go: 7, x: 5.866, y: 50.492, name: "Spa", facts: [["Role", "Headquarters of the U.S. First Army until December 18"]], text: ["Gen. Courtney Hodges and his staff had to pack up and leave when German tanks came within a few miles."] },
    { id: "luxcity", kind: "hq", layer: "places", side: "us", z: 0, go: 5, x: 6.13, y: 49.611, name: "Luxembourg City", facts: [["Role", "Headquarters of Gen. Bradley"]], text: ["Bradley's headquarters was south of the bulge. When the Germans cut the front in two, he could hardly reach his armies in the north. That is one reason why Eisenhower gave them to Montgomery."] },
    { id: "celles", kind: "place", layer: "places", side: "nt", z: 1.8, go: 8, x: 5.007, y: 50.231, name: "Celles", facts: [["High-water mark", "December 24–25"]], text: ["The leading battle group of the 2nd Panzer Division ran out of fuel near this village. American and British tanks destroyed it at Christmas."] },
    { id: "cologne", kind: "place", layer: "places", side: "nt", z: 0, go: 3, x: 6.955, y: 50.938, name: "Cologne", facts: [["Role", "German rail center on the Rhine"]], text: ["Trains brought men, tanks and fuel over the Rhine and into the forests of the Eifel, mostly at night."] },
    { id: "aachen", kind: "place", layer: "places", side: "nt", z: 0, go: 5, x: 6.084, y: 50.775, name: "Aachen", facts: [["Captured by the Americans", "October 21, 1944"]], text: ["The first large German city to fall. The Americans were attacking east of here in December, which is why few troops were left for the Ardennes."] },
    { id: "arlon", kind: "place", layer: "places", side: "nt", z: 1.3, go: 5, x: 5.816, y: 49.683, name: "Arlon", facts: [["Role", "Start point of Patton's drive"]], text: ["Patton's III Corps gathered here and attacked north toward Bastogne on December 22."] },
    { id: "wwall", kind: "dline", layer: "westwall", side: "ge", z: 0, go: 2.4, lines: window.BULGE_FRONTS.westwall, name: "The West Wall (Siegfried Line)", sub: "German border fortifications", facts: [["Built", "1938 – 1940"], ["Made of", "Bunkers, tank barriers and minefields"]], text: ["The Germans gathered their attack forces behind this line. Near Aachen the Allies had already broken through part of it.", "The forests behind the wall hid hundreds of thousands of men from Allied planes."] },
  ];

  // ------------------------------------------------------------------ units for the battle-plan maps
  const SIZE = { XXXXX: "Army group: several armies", XXXX: "Army: often 100,000 or more", XXX: "Corps: two or more divisions", XX: "Division: about 10,000 – 18,000 at full strength", X: "Brigade or combat command: a few thousand", III: "Regiment: about 2,000 – 3,000" };
  const U = (plan, side, id, x, y, type, size, short, name, facts, text, to, o) => {
    FEATURES.push(Object.assign({ id: "u-" + id, kind: "unit", plan, side, layer: side === "ge" ? "german" : "allied", x, y, type, size, short, name,
      sub: SIZE[size], facts, text: [text], to: to || [], z: 0, lz: 0 }, o || {}));
  };
  const C = (n) => ["Commander", n], T = (t) => ["Task", t], K = (t) => ["Part of", t];
  const L = { label: "left" }, B = { label: "below" };

  // --- 1. the German goal
  U("goal", "ge", "g6", 6.62, 50.45, "arm", "XXXX", "Sixth Panzer Army", "German Sixth Panzer Army", [C("Josef \"Sepp\" Dietrich (Waffen-SS)"), T("Main attack: cross the Meuse near Liège and take Antwerp")],
    "Hitler gave this army the best equipment, four SS panzer divisions and the shortest route. It had to break through near Elsenborn and use five roads to the Meuse.", [[[6.48, 50.42], [6.1, 50.42], [5.65, 50.47], [5.25, 50.60], [4.9, 50.92], [4.52, 51.17]]]);
  U("goal", "ge", "g5", 6.50, 50.12, "arm", "XXXX", "Fifth Panzer Army", "German Fifth Panzer Army", [C("Gen. Hasso von Manteuffel"), T("Cross the Meuse near Namur and drive past Brussels to Antwerp")],
    "It was meant to protect the side of the Sixth Panzer Army. In fact it got much farther than Dietrich's army.", [[[6.35, 50.10], [5.8, 50.10], [5.3, 50.24], [4.95, 50.42], [4.6, 50.70], [4.30, 50.92], [4.33, 51.14]]]);
  U("goal", "ge", "g7", 6.60, 49.88, "inf", "XXXX", "Seventh Army", "German Seventh Army", [C("Gen. Erich Brandenberger"), T("Build a wall against attacks from the south")],
    "The weakest of the three armies, with almost no tanks. It had to guard the whole southern side of the bulge, where Patton's army stood.", [[[6.45, 49.88], [6.0, 49.86], [5.5, 49.84], [5.02, 49.96]]]);
  U("goal", "ge", "gb", 6.92, 50.33, "hq", "XXXXX", "Army Group B", "German Army Group B", [C("Field Marshal Walter Model"), K("OB West (Field Marshal Gerd von Rundstedt)")],
    "Both Model and Rundstedt thought the goal was too big for their forces. They asked for a smaller attack. Hitler said no.", null, B);
  U("goal", "us", "a1", 5.90, 50.50, "inf", "XXXX", "U.S. First Army", "U.S. First Army", [C("Gen. Courtney Hodges"), T("Attack toward the Roer dams; hold the Ardennes with few troops")],
    "Its best divisions were near Aachen and the Roer. South of Monschau only one corps held most of the Ardennes.", null, L);
  U("goal", "us", "a9", 5.95, 50.88, "inf", "XXXX", "U.S. Ninth Army", "U.S. Ninth Army", [C("Gen. William Simpson"), T("Attack toward the Roer and the Rhine")], "It stood north of Aachen. When the crisis came, it sent several divisions south.", null, L);
  U("goal", "us", "a3", 5.95, 49.53, "arm", "XXXX", "U.S. Third Army", "U.S. Third Army", [C("Gen. George S. Patton"), T("Attack into the Saar region on December 19")], "It was farther south and was preparing its own attack, which was called off when the Ardennes front broke.", null, L);
  U("goal", "uk", "bg", 5.25, 51.18, "inf", "XXXXX", "21st Army Group", "British and Canadian 21st Army Group", [C("Field Marshal Bernard Montgomery"), T("Hold the front in the Netherlands")], "If the Germans had reached Antwerp, this army group would have been cut off from its supplies and from the Americans.", null, B);

  // --- 2. order of battle, December 16
  const I = K("I SS Panzer Corps, Sixth Panzer Army");
  U("oob", "ge", "o6", 6.86, 50.53, "arm", "XXXX", "Sixth Pz. Army", "German Sixth Panzer Army", [C("Josef \"Sepp\" Dietrich (Waffen-SS)")], "Infantry was to open holes in the American line. Then the SS panzer divisions would drive through them. Two more SS panzer divisions, the 2nd and the 9th, waited behind as the second wave.", null, B);
  U("oob", "ge", "o5", 6.76, 50.13, "arm", "XXXX", "Fifth Pz. Army", "German Fifth Panzer Army", [C("Gen. Hasso von Manteuffel")], "Manteuffel sent small groups through the American line before the shelling began, so that his men were already close when the attack started.", null, B);
  U("oob", "ge", "o7", 6.72, 49.93, "inf", "XXXX", "Seventh Army", "German Seventh Army", [C("Gen. Erich Brandenberger")], "Four infantry divisions had to cross the Our and Sauer rivers and then face south.", null, B);
  U("oob", "ge", "v272", 6.38, 50.625, "inf", "XX", "272nd VG", "272nd Volksgrenadier Division", [K("LXVII Corps"), T("Attack near Konzen and Monschau")], "It was tied down by an American attack toward the Roer dams and could hardly take part.");
  U("oob", "ge", "v326", 6.36, 50.548, "inf", "XX", "326th VG", "326th Volksgrenadier Division", [K("LXVII Corps"), T("Take Monschau and block the roads from the north")], "It attacked at Höfen and Monschau and was thrown back with very heavy losses.");
  U("oob", "ge", "v277", 6.455, 50.47, "inf", "XX", "277th VG", "277th Volksgrenadier Division", [I, T("Take Krinkelt and Rocherath")], "It attacked through dense forest and got stuck.");
  U("oob", "ge", "s12", 6.64, 50.44, "arm", "XX", "12th SS Panzer", "12th SS Panzer Division \"Hitlerjugend\"", [I, T("Race to the Meuse once the infantry has opened the way")], "The infantry did not open the way, so its tanks were thrown into the village fight at Krinkelt and Rocherath and against Bütgenbach. It never broke through.");
  U("oob", "ge", "v12", 6.455, 50.408, "inf", "XX", "12th VG", "12th Volksgrenadier Division", [I, T("Take Losheimergraben and open the main road")], "The best infantry division in Dietrich's army. It opened the main road about a day late.");
  U("oob", "ge", "s1", 6.62, 50.365, "arm", "XX", "1st SS Panzer", "1st SS Panzer Division \"Leibstandarte\"", [I, T("Reach the Meuse at Huy")], "Its spearhead was Kampfgruppe (battle group) Peiper: about 4,800 men and 100 or more tanks. It broke through but was cut off and destroyed.");
  U("oob", "ge", "p3", 6.455, 50.345, "abn", "XX", "3rd Parachute", "3rd Parachute Division", [I, T("Open the Losheim Gap")], "Paratroopers in name only: they fought as ordinary infantry. A tiny American platoon held up one of its battalions for a whole day at Lanzerath.");
  U("oob", "ge", "v18", 6.50, 50.283, "inf", "XX", "18th VG", "18th Volksgrenadier Division", [K("LXVI Corps, Fifth Panzer Army"), T("Surround the Schnee Eifel and take St. Vith")], "It went around both ends of the ridge and trapped two American regiments.");
  U("oob", "ge", "v62", 6.43, 50.212, "inf", "XX", "62nd VG", "62nd Volksgrenadier Division", [K("LXVI Corps, Fifth Panzer Army"), T("Cross the Our south of St. Vith")], "New and untested, like many of these divisions.");
  U("oob", "ge", "z116", 6.42, 50.155, "arm", "XX", "116th Panzer", "116th Panzer Division", [K("LVIII Panzer Corps, Fifth Panzer Army"), T("Cross the Our and drive for the Meuse")], "Called the \"Greyhounds.\" It passed between St. Vith and Bastogne and got as far as Hotton.");
  U("oob", "ge", "v560", 6.28, 50.112, "inf", "XX", "560th VG", "560th Volksgrenadier Division", [K("LVIII Panzer Corps, Fifth Panzer Army")], "It fought beside the 116th Panzer Division.");
  U("oob", "ge", "z2", 6.25, 50.058, "arm", "XX", "2nd Panzer", "2nd Panzer Division", [K("XLVII Panzer Corps, Fifth Panzer Army"), T("Bridge the Our at Dasburg, then race to the Meuse")], "It got closer to the Meuse than any other division, but it had to wait for hours on the first day until its bridge was ready.");
  U("oob", "ge", "v26", 6.235, 50.008, "inf", "XX", "26th VG", "26th Volksgrenadier Division", [K("XLVII Panzer Corps, Fifth Panzer Army"), T("Open the way to Bastogne")], "An experienced division with many horses. It did most of the fighting around Bastogne.");
  U("oob", "ge", "lehr", 6.44, 49.995, "arm", "XX", "Panzer Lehr", "Panzer Lehr Division", [K("XLVII Panzer Corps, Fifth Panzer Army"), T("Follow through to Bastogne")], "It reached the edge of Bastogne on December 19, a few hours too late.");
  U("oob", "ge", "p5", 6.285, 49.952, "abn", "XX", "5th Parachute", "5th Parachute Division", [K("LXXXV Corps, Seventh Army"), T("Guard the south side of the Fifth Panzer Army")], "It later stood in the way of Patton's tanks.");
  U("oob", "ge", "v352", 6.36, 49.905, "inf", "XX", "352nd VG", "352nd Volksgrenadier Division", [K("LXXXV Corps, Seventh Army")], "It crossed the Our near Vianden and pushed toward Ettelbruck.");
  U("oob", "ge", "v276", 6.47, 49.868, "inf", "XX", "276th VG", "276th Volksgrenadier Division", [K("LXXX Corps, Seventh Army")], "It attacked over the Sauer without tanks or assault guns.");
  U("oob", "ge", "v212", 6.55, 49.822, "inf", "XX", "212th VG", "212th Volksgrenadier Division", [K("LXXX Corps, Seventh Army"), T("Take Echternach")], "The left end of the whole attack.");
  U("oob", "us", "q1", 5.80, 50.515, "hq", "XXXX", "First Army (Spa)", "U.S. First Army headquarters", [C("Gen. Courtney Hodges")], "It took a full day before headquarters understood how large the attack was. Telephone lines were cut, and reports did not fit together.", null, B);
  U("oob", "us", "q8", 5.715, 50.03, "hq", "XXX", "VIII Corps (Bastogne)", "U.S. VIII Corps headquarters", [C("Gen. Troy Middleton")], "Middleton's three divisions and a small cavalry group held about 85 miles of front, far more than normal.", null, B);
  U("oob", "us", "d2", 6.19, 50.525, "inf", "XX", "2nd Infantry", "U.S. 2nd Infantry Division", [K("V Corps"), T("Attack toward the Roer dams")], "Experienced. It was attacking north through the lines of the 99th when the Germans struck. It turned around in the dark and helped to save Elsenborn.", null, L);
  U("oob", "us", "d99", 6.20, 50.465, "inf", "XX", "99th Infantry", "U.S. 99th Infantry Division", [K("V Corps"), T("Hold about 19 miles of forest")], "It had arrived in November and had never fought a big battle. It lost many men, but it held long enough.", null, L);
  U("oob", "us", "c14", 6.25, 50.355, "cav", "III", "14th Cavalry Group", "U.S. 14th Cavalry Group", [K("VIII Corps"), T("Watch the Losheim Gap")], "Light armored cars and small groups in villages, spread across the best road into Belgium. It could not stop a real attack.", null, L);
  U("oob", "us", "d106", 6.245, 50.265, "inf", "XX", "106th Infantry", "U.S. 106th Infantry Division", [C("Gen. Alan Jones"), K("VIII Corps"), T("Hold the Schnee Eifel")], "The newest division in the line. It had been at the front for only about five days.", null, L);
  U("oob", "us", "d28", 6.03, 50.075, "inf", "XX", "28th Infantry", "U.S. 28th Infantry Division", [C("Gen. Norman Cota"), K("VIII Corps"), T("Hold about 25 miles along the Our")], "Worn out. It had lost about 6,000 men in the Hürtgen Forest in November and was sent here to rest.", null, L);
  U("oob", "us", "d9a", 6.18, 49.842, "arm", "X", "9th Armored (part)", "U.S. 9th Armored Division (Combat Command A)", [K("VIII Corps")], "New and split up. One part held a short piece of the front, one part was near Bastogne, and one was sent to St. Vith.", null, L);
  U("oob", "us", "d4", 6.33, 49.768, "inf", "XX", "4th Infantry", "U.S. 4th Infantry Division", [K("VIII Corps"), T("Hold the line along the Sauer")], "Also resting after the Hürtgen Forest. It stopped the German Seventh Army near Echternach.", null, L);

  // --- 3. the Allied answer
  U("answer", "us", "v5", 6.10, 50.50, "inf", "XXX", "V Corps", "U.S. V Corps", [C("Gen. Leonard Gerow"), T("Hold Elsenborn Ridge")], "Four infantry divisions and masses of artillery kept the northern shoulder shut.", null, L);
  U("answer", "us", "x18", 5.70, 50.375, "abn", "XXX", "XVIII Airborne", "U.S. XVIII Airborne Corps", [C("Gen. Matthew Ridgway"), T("Hold the line from Malmedy to the Ourthe")], "The 82nd Airborne came by truck. With the 30th Infantry and tank units it blocked every road to the north.", null, L);
  U("answer", "us", "x7", 5.30, 50.345, "arm", "XXX", "VII Corps", "U.S. VII Corps", [C("Gen. J. Lawton Collins"), T("Form a reserve, then stop the German spearhead")], "Montgomery wanted to save this corps for later. Collins used it on Christmas Day to destroy the 2nd Panzer Division near Celles.", [[[5.24, 50.33], [5.13, 50.29], [5.04, 50.245]]], B);
  U("answer", "uk", "b30", 4.93, 50.42, "arm", "XXX", "British XXX Corps", "British XXX Corps", [C("Gen. Brian Horrocks"), T("Guard the Meuse bridges")], "It moved south behind the river as a last line of defense. Its tanks fought the Germans near Dinant.", [[[4.90, 50.38], [4.91, 50.31], [4.955, 50.258]]]);
  U("answer", "us", "ab", 5.70, 50.012, "abn", "XX", "101st Airborne", "U.S. 101st Airborne Division", [C("Gen. Anthony McAuliffe (acting)"), T("Hold Bastogne")], "Surrounded, with tanks of the 9th and 10th Armored Divisions and artillery. Several of its guns were served by Black soldiers of the 969th Field Artillery Battalion.", null, L);
  U("answer", "us", "x8", 5.45, 49.875, "inf", "XXX", "VIII Corps", "U.S. VIII Corps", [C("Gen. Troy Middleton"), T("Rebuild a line southwest of Bastogne")], "What was left of the old front, joined by fresh divisions at the end of the month.", null, L);
  U("answer", "us", "x3", 5.76, 49.76, "arm", "XXX", "III Corps (Patton)", "U.S. III Corps, Third Army", [C("Gen. John Millikin"), T("Break through to Bastogne")], "The 4th Armored, 26th and 80th Infantry Divisions turned 90 degrees and moved up to 150 miles on icy roads. The attack began on December 22.", [[[5.75, 49.80], [5.73, 49.87], [5.695, 49.95]], [[5.86, 49.79], [5.90, 49.84], [5.92, 49.885]]]);
  U("answer", "us", "x12", 6.23, 49.745, "inf", "XXX", "XII Corps", "U.S. XII Corps, Third Army", [C("Gen. Manton Eddy"), T("Hold the southern shoulder")], "It took over the front near Echternach and pushed the Germans back over the Sauer.", [[[6.24, 49.775], [6.27, 49.81], [6.29, 49.85]]], B);
  U("answer", "ge", "e2", 5.16, 50.20, "arm", "XX", "2nd Panzer", "2nd Panzer Division", [K("XLVII Panzer Corps")], "The tip of the bulge. Out of fuel, about 5 miles from the Meuse.", null, B);
  U("answer", "ge", "el", 5.33, 50.10, "arm", "XX", "Panzer Lehr", "Panzer Lehr Division", [K("XLVII Panzer Corps")], "It took Rochefort on December 24 and tried to reach the 2nd Panzer Division, but failed.");
  U("answer", "ge", "e116", 5.53, 50.215, "arm", "XX", "116th Panzer", "116th Panzer Division", [K("LVIII Panzer Corps")], "Stopped between Hotton and Marche.");
  U("answer", "ge", "es2", 5.73, 50.265, "arm", "XX", "2nd SS Panzer", "2nd SS Panzer Division", [K("II SS Panzer Corps")], "It took the crossroads at Baraque de Fraiture and then Manhay, but could not get farther north.");
  U("answer", "ge", "es9", 5.98, 50.325, "arm", "XX", "9th SS Panzer", "9th SS Panzer Division", [K("II SS Panzer Corps")], "Stuck in traffic behind the front for days before it could fight.");
  U("answer", "ge", "e26", 5.79, 50.06, "inf", "XX", "26th VG", "26th Volksgrenadier Division", [K("XLVII Panzer Corps")], "Left behind to take Bastogne, helped by part of the 15th Panzergrenadier Division. Its Christmas Day attack failed.");
  U("answer", "ge", "e5", 5.86, 49.945, "abn", "XX", "5th Parachute", "5th Parachute Division", [K("Seventh Army")], "It slowed Patton's tanks for four days, village by village.");
  U("answer", "ge", "e7", 6.30, 49.93, "inf", "XXXX", "Seventh Army", "German Seventh Army", [C("Gen. Erich Brandenberger")], "Too weak to do more than defend.");

  // --- 4. closing the bulge
  U("close", "us", "k7", 5.55, 50.345, "arm", "XXX", "VII Corps", "U.S. VII Corps", [C("Gen. J. Lawton Collins"), K("First Army"), T("Attack southeast to Houffalize")], "Two armored and three infantry divisions attacked on January 3. In snow, ice and fog they gained only a mile or two a day.", [[[5.62, 50.30], [5.70, 50.23], [5.775, 50.15]]], L);
  U("close", "us", "k18", 5.83, 50.42, "abn", "XXX", "XVIII Airborne", "U.S. XVIII Airborne Corps", [C("Gen. Matthew Ridgway"), K("First Army"), T("Attack toward St. Vith")], "The 7th Armored Division, thrown out of St. Vith in December, took the ruined town back on January 23.", [[[5.90, 50.39], [6.0, 50.35], [6.10, 50.295]]], L);
  U("close", "us", "k5", 6.13, 50.485, "inf", "XXX", "V Corps", "U.S. V Corps", [K("First Army"), T("Attack from Elsenborn in mid-January")], "It joined in later and pushed back toward the old front.", [[[6.20, 50.45], [6.27, 50.41], [6.33, 50.37]]], L);
  U("close", "uk", "k30", 5.18, 50.24, "inf", "XXX", "British XXX Corps", "British XXX Corps", [C("Gen. Brian Horrocks"), T("Push against the tip of the bulge")], "It attacked toward La Roche from the west and lost about 1,400 men in the battle.", [[[5.32, 50.20], [5.43, 50.19], [5.54, 50.18]]], L);
  U("close", "us", "k8", 5.45, 49.92, "arm", "XXX", "VIII Corps", "U.S. VIII Corps", [C("Gen. Troy Middleton"), K("Third Army"), T("Attack from Bastogne to Houffalize")], "The new 11th Armored and 17th Airborne Divisions had a very hard start in deep snow.", [[[5.60, 49.97], [5.68, 50.05], [5.765, 50.115]]], L);
  U("close", "us", "k3", 5.85, 49.86, "arm", "XXX", "III Corps", "U.S. III Corps", [C("Gen. John Millikin"), K("Third Army"), T("Attack northeast of Bastogne")], "It first had to clear a German pocket southeast of the town.", [[[5.87, 49.92], [5.93, 49.99], [6.0, 50.06]]], L);
  U("close", "us", "k12", 6.13, 49.78, "inf", "XXX", "XII Corps", "U.S. XII Corps", [C("Gen. Manton Eddy"), K("Third Army"), T("Cross the Sauer and attack north")], "It attacked on January 18, over the river and up the Skyline Drive.", [[[6.14, 49.85], [6.13, 49.92], [6.09, 50.01]]], L);
  U("close", "ge", "h6", 5.95, 50.235, "arm", "XXXX", "Sixth Panzer Army", "German Sixth Panzer Army", [C("Josef \"Sepp\" Dietrich (Waffen-SS)")], "On January 22 Hitler ordered it to leave for the eastern front, where a huge Soviet attack had begun.");
  U("close", "ge", "h5", 5.90, 50.125, "arm", "XXXX", "Fifth Panzer Army", "German Fifth Panzer Army", [C("Gen. Hasso von Manteuffel")], "It fought a slow retreat, using mines, roadblocks and small groups of tanks.");
  U("close", "ge", "h7", 6.22, 49.955, "inf", "XXXX", "Seventh Army", "German Seventh Army", [C("Gen. Erich Brandenberger")], "It had to keep the southern roads open so that the others could get out.");

  const PLANMAPS = [
    { id: "goal", name: "German goal", title: "The German plan: Antwerp", view: [4.15, 49.78, 7.15, 51.40], front: "d15",
      lead: "Hitler's plan had the code name \"Watch on the Rhine.\" Three armies would break through the weak Ardennes front, cross the Meuse, and take Antwerp.",
      points: [["German idea", "Surprise, bad weather to keep Allied planes on the ground, and speed. Reach the Meuse in about four days, then Antwerp. That would cut the Allied armies in two."],
        ["American situation", "The Allies were attacking north and south of the Ardennes. They thought Germany was too weak for a big attack and left the hills in between to tired and untested divisions."],
        ["What could go wrong", "Few roads, deep valleys, little fuel, and about 100 miles to go. The top German generals asked for a smaller plan. Hitler did not listen."]] },
    { id: "oob", name: "Order of battle, Dec. 16", title: "Order of battle, December 16, 1944", view: [5.62, 49.72, 7.0, 50.66], front: "d15",
      lead: "Who stood where when the attack began. German panzer divisions waited behind the infantry, ready to drive through the holes. Click a unit to see its task.",
      points: [["German order of battle", "North: Sixth Panzer Army, the main attack. Center: Fifth Panzer Army. South: Seventh Army, to guard the side. In the first wave, about 200,000 men in 5 panzer and more than 12 infantry divisions."],
        ["American order of battle", "Four divisions and part of a fifth stood in the way, about 83,000 men. Two were new to combat (99th and 106th) and two were exhausted (4th and 28th)."],
        ["Look closely", "Compare the number of units on each side of the line in the middle, near the Our River. The Germans had about 3 men to 1 overall, and up to 6 to 1 where they attacked hardest."]] },
    { id: "answer", name: "Allied answer, Dec. 22–26", title: "The Allied answer, December 22–26", view: [4.82, 49.66, 6.50, 50.60], front: "d24",
      lead: "The Allies could not stop the tip of the attack at once. They held the two \"shoulders,\" kept the road junctions as long as they could, and moved reserves in from both sides.",
      points: [["Allied idea", "Hold Elsenborn in the north and Echternach in the south, so the bulge stays narrow. Guard the Meuse. Then attack from both sides."],
        ["Two commands", "The bulge cut Bradley's army group in two. On December 20 Eisenhower gave Montgomery command of all Allied troops north of it, including two American armies. Many American generals were angry."],
        ["German idea", "Keep going to the Meuse with the Fifth Panzer Army, and take Bastogne to open the roads. But each mile west made the sides longer and weaker."]] },
    { id: "close", name: "Closing the bulge, Jan.", title: "Closing the bulge, January 1945", view: [4.98, 49.68, 6.50, 50.58], front: "j3",
      lead: "In January the Allies attacked from the north, the south and the west. The two U.S. armies aimed to meet at Houffalize.",
      points: [["Allied idea", "First Army comes from the north, Third Army from the south. They meet in the middle and then turn east together."],
        ["A disagreement", "Patton wanted to cut the bulge off at its base, along the German border, to trap everyone inside. Bradley, Hodges and Montgomery thought the roads there were too few and the winter too harsh, and chose the middle."],
        ["German idea", "Slow the Allies down and get the tanks out. Most German soldiers escaped, but they left many tanks and guns behind."]] },
  ];

  const PHASES = [
    { id: "break", name: "Breakthrough", dates: "Dec 16 – 19, 1944" },
    { id: "hold", name: "Holding the roads", dates: "Dec 19 – 23" },
    { id: "tide", name: "High tide", dates: "Dec 24 – Jan 2" },
    { id: "close", name: "Closing the bulge", dates: "Jan 3 – 28, 1945" },
  ];

  // arrows: [points, side, dashed]   marks: [lon, lat, label, text, label side]
  const STEPS = [
    { phase: "break", day: "Dec 15", date: "Friday night, December 15, 1944", title: "The \"ghost front\"", view: [5.35, 49.68, 6.95, 50.66], front: "d15",
      arrows: [[[[6.95, 50.62], [6.72, 50.52], [6.55, 50.45]], "ge", 1], [[[6.95, 50.28], [6.70, 50.18], [6.48, 50.13]], "ge", 1], [[[6.90, 50.02], [6.68, 49.95], [6.45, 49.92]], "ge", 1]],
      ge: "For weeks trains and trucks moved troops into the Eifel forests at night. Horses pulled guns the last miles so that no engines could be heard. Orders went by messenger, not by radio, because Hitler wanted no leaks. More than 200,000 men were ready.",
      us: "About 83,000 Americans held a front of about 100 miles. Soldiers called it the \"ghost front\" because so little happened. New divisions came here to learn and tired ones to rest. Scouts and local people did report noises and new units, but headquarters did not see the pattern.",
      chGe: "Many divisions were filled up with teenagers, older men, and sailors and airmen without much infantry training. Much of the fuel was still east of the Rhine.",
      chUs: "The line was so thin that there were gaps of a mile or more between units. There were hardly any reserves close by.",
      marks: [[6.30, 50.475, "99th Division", "New to combat. It held about 19 miles of forest.", "left"], [6.34, 50.255, "106th Division", "In the line for only about five days, on a ridge that stuck out toward the enemy.", "left"], [6.10, 50.03, "28th Division", "Sent here to rest after losing about 6,000 men in the Hürtgen Forest.", "left"], [6.36, 49.80, "4th Division", "Also resting after the Hürtgen Forest.", "left"]] },

    { phase: "break", day: "Dec 16", date: "Saturday, December 16, 1944", title: "Surprise at dawn", view: [5.85, 49.72, 6.72, 50.72], front: "d15",
      arrows: [[[[6.42, 50.57], [6.33, 50.56], [6.27, 50.555]], "ge", 1], [[[6.50, 50.46], [6.40, 50.45], [6.34, 50.445]], "ge"], [[[6.52, 50.36], [6.42, 50.35], [6.33, 50.355]], "ge"], [[[6.47, 50.31], [6.38, 50.315], [6.30, 50.305]], "ge"], [[[6.42, 50.20], [6.32, 50.215], [6.24, 50.24]], "ge"], [[[6.28, 50.07], [6.18, 50.06], [6.09, 50.05]], "ge"], [[[6.28, 49.99], [6.17, 49.985], [6.09, 49.975]], "ge"], [[[6.52, 49.86], [6.44, 49.835], [6.38, 49.80]], "ge"]],
      ge: "At 5:30 a.m. about 1,900 guns and rocket launchers opened fire. Searchlights were pointed at the clouds to light up the ground. Infantry came through fog and forest to make holes for the tanks.",
      us: "Phone lines were cut and many posts were surrounded. But small groups held crossroads and villages for hours. At Lanzerath 18 men of a scout platoon and 4 artillery observers held up a battalion of about 500 paratroopers until dusk.",
      chGe: "The infantry was behind schedule almost everywhere. Bridges over the Our were not ready for tanks until late in the day.",
      chUs: "Nobody could see the whole picture. Many commanders thought it was only a small local attack.",
      decide: { q: "It is the evening of December 16. You are Gen. Eisenhower. Reports are confused. Gen. Bradley thinks this may only be an attack to disturb the Allies' own plans. What do you do?", options: [["Wait one more day for better information.", "Waiting is tempting when reports do not agree. But a day lost here could have cost St. Vith and Bastogne."], ["Send two armored divisions to the Ardennes at once.", "This is what Eisenhower did. The 7th Armored went to St. Vith and the 10th Armored toward Bastogne and Luxembourg. Both arrived just in time. A day later he also sent the 82nd and 101st Airborne."], ["Order everyone back behind the Meuse.", "That would have saved some troops. It would also have given up all the roads and supply dumps the Germans needed."]] },
      marks: [[6.265, 50.545, "Höfen", "German infantry attacked again and again and was thrown back with heavy losses.", "left"], [6.338, 50.36, "Lanzerath", "A handful of Americans held up the road that the 1st SS Panzer Division wanted to use.", "left"], [6.131, 50.049, "Dasburg", "The 2nd Panzer Division had to wait for a bridge strong enough for its tanks.", "left"], [6.422, 49.812, "Echternach", "The Germans surrounded American companies in villages here, but could not break through.", "left"]] },

    { phase: "break", day: "Dec 17–18", date: "December 17 – 18, 1944", title: "Peiper's dash", view: [5.60, 50.25, 6.50, 50.56], front: "d17", old: "d15",
      arrows: [[[[6.42, 50.35], [6.33, 50.37], [6.26, 50.405], [6.16, 50.39], [6.06, 50.395], [6.055, 50.365], [5.98, 50.375], [5.935, 50.39]], "ge"], [[[5.93, 50.39], [5.88, 50.375], [5.85, 50.405], [5.80, 50.405]], "ge", 1]],
      ge: "Before dawn on December 17 a battle group of the 1st SS Panzer Division, led by Joachim Peiper, slipped through the gap at Losheim. It took fuel at Büllingen and drove west to seize a bridge over the Meuse. It got as far as Stoumont.",
      us: "Engineers and rear-area troops had almost no heavy weapons, but they had explosives. They blew the bridges at Trois-Ponts and over the Lienne in front of the tanks. The 30th Infantry Division took Stavelot back and cut Peiper off.",
      chGe: "One narrow, winding road for a column many miles long. The heavy tanks used huge amounts of fuel, and no more fuel could reach them.",
      chUs: "Rumors and fear. German soldiers in American uniforms (Operation Greif) had been sent behind the lines. There were only a few dozen, but checkpoints everywhere stopped even generals and asked them about baseball and state capitals.",
      marks: [[6.258, 50.408, "Büllingen", "Peiper's men took about 50,000 gallons of American fuel here."], [6.067, 50.404, "Baugnez", "On December 17 SS troops shot at least 84 American prisoners. This became known as the Malmedy massacre.", "right"], [6.238, 50.333, "Wereth", "On the same day SS troops murdered eleven Black American soldiers of the 333rd Field Artillery Battalion.", "right"], [5.931, 50.395, "Stavelot", "The tanks crossed here on December 18. The Americans took the town back behind them.", "right"], [5.871, 50.371, "Trois-Ponts", "Engineers blew the bridges minutes before the tanks arrived.", "left"], [5.807, 50.407, "Stoumont", "The farthest point. Later the group was trapped at La Gleize. About 800 men escaped on foot on December 24, without their tanks.", "left"]] },

    { phase: "break", day: "Dec 17–20", date: "December 17 – 20, 1944", title: "The northern shoulder holds", view: [5.95, 50.32, 6.52, 50.60], front: "d19", old: "d15",
      arrows: [[[[6.47, 50.47], [6.40, 50.455], [6.33, 50.445]], "ge"], [[[6.42, 50.395], [6.34, 50.40], [6.27, 50.41]], "ge"], [[[6.255, 50.395], [6.24, 50.41], [6.225, 50.42]], "ge", 1], [[[6.33, 50.52], [6.32, 50.475], [6.30, 50.452]], "us"], [[[6.29, 50.44], [6.27, 50.447], [6.25, 50.452]], "us", 1]],
      ge: "The 12th SS Panzer Division was supposed to drive west on the main roads. Its infantry could not clear the forest, so the tanks were sent into the twin villages of Krinkelt and Rocherath. They lost many tanks in street fighting and gained no road.",
      us: "The 2nd Division had been attacking north. In one night it turned around, marched back and formed a line in front of the villages, so that the 99th could withdraw. Then both dug in on Elsenborn Ridge, and the 1st and 9th Divisions joined them.",
      chGe: "Mud. A thaw had softened the ground, so heavy tanks could not leave the roads. They were easy targets for bazookas and tank destroyers between the houses.",
      chUs: "Two divisions got mixed up in the dark under fire. They had to fall back without falling apart.",
      marks: [[6.303, 50.440, "Krinkelt & Rocherath", "House-to-house fighting for three days. The last Americans left on the night of December 19."], [6.245, 50.455, "Elsenborn Ridge", "Here the American line stopped for good. Artillery fired from behind the hill at every attack.", "left"], [6.21, 50.418, "Dom Bütgenbach", "The 1st Division stopped several tank attacks at this farm between December 19 and 22.", "left"], [6.24, 50.555, "Monschau", "The very end of the German attack. It never fell.", "left"]] },

    { phase: "break", day: "Dec 16–19", date: "December 16 – 19, 1944", title: "Disaster on the Schnee Eifel", view: [6.00, 50.15, 6.56, 50.40], front: "d17", old: "d15",
      arrows: [[[[6.45, 50.32], [6.37, 50.33], [6.28, 50.315], [6.25, 50.29]], "ge"], [[[6.40, 50.20], [6.32, 50.225], [6.27, 50.25], [6.255, 50.28]], "ge"], [[[6.24, 50.29], [6.20, 50.285], [6.16, 50.283]], "ge"], [[[6.32, 50.27], [6.29, 50.275], [6.275, 50.285]], "us", 1]],
      ge: "The Germans did not attack the ridge from the front. The 18th Volksgrenadier Division went around it to the north and the south. On the morning of December 17 the two arms met at Schönberg, behind the Americans.",
      us: "Two regiments of the 106th Division were cut off. They were told to break out, but the supplies promised by air never came. On December 19 they surrendered. At least 7,000 Americans became prisoners.",
      chGe: "Now they had to push on to St. Vith at once. But all the traffic used the same few roads, and the jams were miles long.",
      chUs: "The division had been in the line for only about five days. A misunderstanding on the telephone about whether to pull back also cost it its last chance.",
      marks: [[6.33, 50.275, "Two trapped regiments", "The 422nd and 423rd Infantry Regiments, with their artillery.", "right"], [6.262, 50.292, "Schönberg", "Here the German pincers closed.", "left"], [6.127, 50.281, "St. Vith", "The next German target. The 7th Armored Division arrived here on December 17, against a stream of retreating traffic.", "left"]] },

    { phase: "break", day: "Dec 16–19", date: "December 16 – 19, 1944", title: "The race to Bastogne", view: [5.45, 49.84, 6.36, 50.20], front: "d19", old: "d15",
      arrows: [[[[6.20, 50.055], [6.10, 50.055], [6.03, 50.055], [5.93, 50.075], [5.85, 50.055], [5.78, 50.065]], "ge"], [[[6.20, 49.995], [6.09, 50.01], [6.0, 49.995], [5.88, 50.01], [5.77, 50.005]], "ge"], [[[6.24, 50.12], [6.10, 50.13], [5.95, 50.11], [5.80, 50.13], [5.68, 50.10]], "ge"], [[[5.47, 49.90], [5.58, 49.94], [5.69, 49.985]], "us"], [[[5.80, 49.86], [5.75, 49.92], [5.72, 49.975]], "us"]],
      ge: "Three divisions of the XLVII Panzer Corps crossed the Our and struck the 110th Infantry Regiment on the ridge. After more than two days they broke through at Clervaux, and the road to Bastogne was open.",
      us: "The 110th was almost destroyed, but it won two days. That was enough. The 101st Airborne drove about 100 miles by truck through the night, and part of the 10th Armored came from the south. They reached Bastogne on December 18 and 19, just before the Germans.",
      chGe: "Every village on the way had to be taken. The panzers used up the time and fuel they needed for the Meuse.",
      chUs: "The paratroopers left so quickly that many had no winter coats and little ammunition. They picked up bullets from soldiers who were retreating.",
      decide: { q: "You command a German panzer corps. Bastogne is defended. Your orders say to reach the Meuse fast. What do you do?", options: [["Stop and take Bastogne with all your tanks.", "You would get the roads, but lose days. The Allies would use that time to bring up reserves at the Meuse."], ["Go around it and leave the infantry to take the town.", "This is what Gen. von Lüttwitz did. The 2nd Panzer Division went north of the town. But the side roads were poor, and the American garrison stayed behind as a thorn in the German side."], ["Wait for more fuel and infantry.", "Surprise was the main German advantage. Every hour of waiting helped the Allies."]] },
      marks: [[6.031, 50.055, "Clervaux", "Americans fought from the castle until it burned."], [5.842, 50.03, "Longvilly road", "Small tank teams blocked the road and were overrun, but they won more hours."], [5.76, 50.063, "Noville", "A few hundred Americans held up the 2nd Panzer Division here until December 20.", "left"], [5.716, 50.002, "Bastogne", "Seven roads meet here. The defenders formed a ring around the town.", "left"]] },

    { phase: "hold", day: "Dec 19–20", date: "December 19 – 20, 1944", title: "The Allied generals decide", view: [4.55, 49.47, 6.60, 50.72], front: "d19", old: "d15",
      arrows: [[[[6.02, 49.48], [5.90, 49.62], [5.80, 49.76]], "us", 1], [[[6.28, 49.48], [6.24, 49.62], [6.22, 49.74]], "us", 1], [[[5.85, 50.68], [5.62, 50.50], [5.42, 50.36]], "us"], [[[4.75, 50.70], [4.80, 50.56], [4.86, 50.45]], "uk"]],
      ge: "The hole in the front was now wide open in the middle. But in the north Dietrich's army was stuck, and Hitler was slow to move the main effort to Manteuffel, whose tanks were still moving.",
      us: "On December 19 Eisenhower met his generals at Verdun. \"The present situation is to be regarded as one of opportunity for us and not of disaster,\" he said. Patton promised to attack within 48 hours with several divisions. His staff had already prepared plans for it.",
      chGe: "The timetable was broken. The tanks should have been at the Meuse by now, and they were about halfway at best.",
      chUs: "Turning a whole army 90 degrees in winter: new roads, new maps, new telephone lines, and tens of thousands of trucks.",
      decide: { q: "The bulge has cut Gen. Bradley off from two of his three armies. You are Eisenhower. Who should command the troops north of the bulge?", options: [["Leave Bradley in charge of everything.", "Bradley wanted this. But he was in Luxembourg City and could hardly visit or phone his northern armies."], ["Give the north to the British Field Marshal Montgomery.", "Eisenhower chose this on December 20. It made military sense, because Montgomery was close by. But it hurt feelings, and in January Montgomery made it worse by speaking to the press as if he had won the battle."], ["Take command of the north yourself.", "Eisenhower had to lead the whole western front, from the North Sea to Switzerland."]] },
      marks: [[5.38, 49.52, "To Verdun", "The meeting took place about 25 miles south of the edge of this map.", "left"], [6.13, 49.611, "Bradley's headquarters", "Luxembourg City, south of the bulge."], [5.80, 49.72, "Third Army turns north", "Three divisions moved up to attack on December 22.", "left"], [5.44, 50.37, "New reserve", "Collins's VII Corps gathered here for a counterattack.", "left"], [4.87, 50.463, "Meuse bridges", "British troops moved to guard them.", "right"]] },

    { phase: "hold", day: "Dec 17–23", date: "December 17 – 23, 1944", title: "St. Vith: four days too long", view: [5.72, 50.13, 6.42, 50.44], front: "d21", old: "d15",
      arrows: [[[[6.25, 50.29], [6.19, 50.286], [6.15, 50.283]], "ge"], [[[6.16, 50.345], [6.10, 50.32], [6.05, 50.31]], "ge"], [[[6.28, 50.22], [6.22, 50.225], [6.17, 50.23]], "ge"], [[[6.08, 50.27], [6.00, 50.275], [5.91, 50.283]], "us", 1]],
      ge: "St. Vith was a goal for December 17. Attack after attack failed. The town fell only on the night of December 21, and then the Germans blocked their own way: so many units crowded in that nothing could move.",
      us: "The 7th Armored Division, with parts of the 9th Armored, the 28th and the 106th, held a horseshoe-shaped line around the town. Gen. Bruce Clarke used a mobile defense: give up a little ground, then strike back with tanks. On December 23 most of them escaped over the Salm.",
      chGe: "One huge traffic jam. Field Marshal Model himself had to get out of his car and walk into St. Vith.",
      chUs: "The horseshoe had Germans on three sides and only a few poor roads out. The mud was so deep that tanks could not get away, until it froze hard in the night of December 22.",
      marks: [[6.127, 50.281, "St. Vith", "Fell on the night of December 21, four days late."], [6.045, 50.31, "Poteau", "American tanks kept this road open for the retreat.", "left"], [5.915, 50.285, "Vielsalm", "The 82nd Airborne held the bridges here so that the defenders could get out.", "left"]] },

    { phase: "hold", day: "Dec 20–22", date: "December 20 – 22, 1944", title: "Bastogne surrounded", view: [5.36, 49.84, 6.02, 50.14], front: "d21", old: "d19",
      arrows: [[[[5.86, 49.985], [5.80, 49.965], [5.73, 49.955], [5.64, 49.965], [5.60, 49.985]], "ge"], [[[5.80, 50.09], [5.73, 50.085], [5.66, 50.06], [5.55, 50.08], [5.48, 50.09]], "ge"], [[[5.84, 50.01], [5.80, 50.005], [5.775, 50.003]], "ge"]],
      ge: "By December 21 the ring was closed. The tanks went on to the west and left one infantry division with some tanks to take the town. On December 22 four Germans came with a white flag: surrender within two hours, or be destroyed.",
      us: "Gen. Anthony McAuliffe answered with one word: \"Nuts!\" The defenders kept their artillery in the middle, so that it could fire in every direction. Tank teams rushed to wherever the ring was in danger.",
      chGe: "They attacked in one place at a time and never with enough men. Most of their strength was needed at the Meuse.",
      chUs: "Fog and snow kept supply planes away. Artillery shells were running out, and the wounded had almost no doctors. Germans had captured the field hospital.",
      decide: { q: "You are Gen. McAuliffe. You are surrounded, low on shells and medicine, and the Germans demand surrender. What do you do?", options: [["Surrender to save lives.", "It might have saved the wounded. But the Germans would have got the roads they needed, and Patton's attack had just begun."], ["Refuse and hold on.", "This is what McAuliffe did. His short answer went around the world and lifted American spirits. Help came four days later."], ["Try to break out to the south.", "Paratroopers on foot, with many wounded, would have had to cross open snow under fire. The road junction would have been lost."]] },
      marks: [[5.716, 50.002, "Bastogne", "The headquarters was in the cellars of an army barracks."], [5.70, 49.972, "The \"Nuts!\" reply", "The German officers did not understand it. Col. Joseph Harper explained: \"It's the same as 'Go to hell.'\"", "left"], [5.576, 50.085, "Ortheuville", "The 2nd Panzer Division took the bridge here and drove on toward the Meuse.", "left"]] },

    { phase: "hold", day: "Dec 23", date: "Saturday, December 23, 1944", title: "The skies clear", view: [4.90, 49.70, 6.40, 50.52], front: "d23", old: "d21",
      arrows: [[[[5.40, 49.72], [5.52, 49.86], [5.66, 49.985]], "us", 1], [[[5.84, 49.76], [5.76, 49.85], [5.72, 49.92]], "us"], [[[5.95, 49.80], [5.95, 49.86], [5.95, 49.89]], "us"], [[[5.52, 50.14], [5.32, 50.18], [5.14, 50.21]], "ge"], [[[5.76, 50.17], [5.74, 50.22], [5.72, 50.265]], "ge"]],
      ge: "The tanks were still going forward. The 2nd Panzer Division was less than 20 miles from the Meuse. But now every truck on the road could be seen from the air, and every village on the supply roads was bombed.",
      us: "Cold, dry air from the east blew the clouds away. Thousands of Allied planes took off. Near Bastogne 241 transport planes dropped food, medicine and shells by parachute. Patton's army was fighting its way north in the snow.",
      chGe: "Fuel trucks could move only at night. Whole columns stopped with empty tanks.",
      chUs: "Patton's men had to take one village after another from German paratroopers. In the north they had to give up the crossroads at Baraque de Fraiture.",
      marks: [[5.66, 50.005, "Supply drop", "Colored parachutes came down just west of the town. The defenders could fire their guns again.", "left"], [5.737, 50.255, "Parker's Crossroads", "Lost on December 23 after a stand of several days.", "right"], [5.737, 49.833, "Martelange", "The 4th Armored Division had to bridge the river here on its way to Bastogne.", "right"], [5.577, 50.183, "La Roche", "Planes bombed the narrow streets to block the traffic.", "left"]] },

    { phase: "tide", day: "Dec 24–25", date: "December 24 – 25, 1944", title: "The farthest point", view: [4.74, 50.02, 5.90, 50.45], front: "d24", old: "d23",
      arrows: [[[[5.30, 50.17], [5.18, 50.21], [5.05, 50.235]], "ge"], [[[5.16, 50.33], [5.10, 50.28], [5.03, 50.245]], "us"], [[[5.28, 50.30], [5.24, 50.25], [5.215, 50.20]], "us"], [[[4.915, 50.265], [4.95, 50.255], [4.985, 50.245]], "uk"], [[[5.74, 50.25], [5.70, 50.27], [5.68, 50.295]], "ge"]],
      ge: "On Christmas Eve the first scouts of the 2nd Panzer Division reached Foy-Notre-Dame, 4 to 5 miles from the Meuse. They had come about 60 miles. Then the fuel was gone. The next units were stuck miles behind.",
      us: "Near Celles the U.S. 2nd Armored Division attacked the column from two sides on Christmas Day, with fighter-bombers above. British tanks blocked the way to Dinant. In a few days the spearhead was destroyed.",
      chGe: "A thin finger, 60 miles long and without support on either side. It could be cut anywhere.",
      chUs: "Montgomery wanted to pull back to a shorter line. Collins had permission to withdraw, but he saw a chance and attacked.",
      marks: [[4.993, 50.245, "Foy-Notre-Dame", "The farthest point of the whole offensive.", "left"], [5.007, 50.225, "Celles", "Tanks without fuel were easy targets. About 600 Germans escaped on foot.", "right"], [4.912, 50.261, "Dinant", "The bridge was guarded by British tanks.", "left"], [5.676, 50.292, "Manhay", "German tanks took this crossroads on Christmas Eve, but got no farther.", "left"], [5.47, 50.25, "Verdenne", "The 116th Panzer Division was stopped here by the 84th Infantry Division.", "right"]] },

    { phase: "tide", day: "Dec 26", date: "Tuesday, December 26, 1944", title: "Bastogne is relieved", view: [5.36, 49.76, 6.02, 50.14], front: "d26", old: "d24",
      arrows: [[[[5.68, 49.83], [5.66, 49.90], [5.68, 49.95], [5.70, 49.985]], "us"], [[[5.745, 49.84], [5.735, 49.88], [5.73, 49.915]], "us"], [[[5.56, 50.03], [5.60, 50.025], [5.635, 50.02]], "ge", 1]],
      ge: "On Christmas morning German tanks broke through the ring in the northwest. They were destroyed inside it. After that the Germans had to fight on two sides, against the town and against Patton.",
      us: "Lt. Col. Creighton Abrams led his tanks through the village of Assenois at full speed. At 4:45 p.m. on December 26 they met the men of the 101st. The siege was over, but the corridor was less than a mile wide.",
      chGe: "Model and Rundstedt knew that the attack had failed. Hitler would not call it off.",
      chUs: "The 4th Armored had lost so many tanks that some companies had only a handful left. The road to Bastogne was still under fire.",
      marks: [[5.68, 49.967, "Assenois", "Artillery fired on the village while the American tanks were already driving in.", "left"], [5.716, 50.002, "Bastogne", "Hundreds of wounded men could now be taken out."], [5.65, 50.035, "Champs", "The Christmas Day attack was stopped near here.", "left"]] },

    { phase: "tide", day: "Dec 27 – Jan 2", date: "December 27, 1944 – January 2, 1945", title: "Hitler tries again", view: [5.0, 49.70, 6.40, 50.48], front: "j3", old: "d26",
      arrows: [[[[5.92, 50.07], [5.86, 50.04], [5.82, 50.01]], "ge", 1], [[[5.88, 49.93], [5.81, 49.935], [5.755, 49.94]], "ge", 1], [[[5.52, 49.88], [5.56, 49.94], [5.58, 49.98]], "us"], [[[5.78, 49.88], [5.80, 49.93], [5.81, 49.96]], "us"]],
      ge: "Hitler moved new divisions to Bastogne to cut the corridor. On January 1 hundreds of German planes attacked Allied airfields (Operation Bodenplatte), and in Alsace another ground attack began (Operation Nordwind).",
      us: "Patton pushed outward from Bastogne into the German attacks. Both sides lost heavily for a few miles of frozen forest. More than 2,000 Black American soldiers in supply units volunteered to fight as infantry.",
      chGe: "The air attack destroyed or damaged about 465 Allied planes, but it cost about 277 German ones. The Allies could replace theirs. Germany could not replace its pilots.",
      chUs: "Fresh divisions had to attack at once, without rest, in deep snow and bitter cold.",
      marks: [[5.617, 49.99, "Chenogne", "On January 1 American soldiers of the 11th Armored Division killed about 60 German prisoners here. It was also a war crime. No one was put on trial.", "left"], [5.77, 49.955, "Lutrebois", "German attacks on the corridor were stopped here."], [5.344, 50.227, "Quiet west", "The tip of the bulge was now only thinly held.", "left"]] },

    { phase: "close", day: "Jan 3–16", date: "January 3 – 16, 1945", title: "From both sides", view: [5.05, 49.78, 6.40, 50.50], front: "j16", old: "j3",
      arrows: [[[[5.62, 50.33], [5.70, 50.24], [5.775, 50.15]], "us"], [[[5.80, 50.38], [5.86, 50.33], [5.90, 50.28]], "us"], [[[5.62, 50.02], [5.70, 50.07], [5.77, 50.115]], "us"], [[[5.36, 50.21], [5.46, 50.19], [5.55, 50.18]], "uk"], [[[5.62, 50.14], [5.80, 50.17], [6.0, 50.16]], "ge", 1]],
      ge: "On January 8 Hitler finally let his troops leave the western end of the bulge. They retreated at night, with mines and small groups of tanks behind them to slow the Allies.",
      us: "First Army attacked from the north on January 3, and Third Army from the south. Tanks slid off icy roads, and planes could seldom fly. On January 16 patrols from the two armies met at Houffalize.",
      chGe: "Few roads, no fuel and Allied artillery on every crossroads. Many tanks had to be blown up and left.",
      chUs: "Snow up to the waist, and temperatures far below freezing. Frostbite and trench foot put thousands of men out of action.",
      decide: { q: "The Germans are in a long bulge. Where should the Allies cut it?", options: [["At the base, near the German border.", "Patton wanted this. It could have trapped two German armies. But there were few roads through the hills, and the weather was terrible."], ["In the middle, at Houffalize.", "This was the Allied choice. It was safer, but slow. Most German troops had time to get out."], ["At the tip, near the Meuse.", "Safe, but it would only have pushed the Germans back toward their own supplies."]] },
      marks: [[5.789, 50.130, "Houffalize", "The two armies met here. After that Bradley got First Army back from Montgomery."], [5.577, 50.183, "La Roche", "British troops from the west and Americans from the north met here on January 11.", "left"], [5.843, 50.056, "Bourcy", "It took more than two weeks to get from Bastogne to here."]] },

    { phase: "close", day: "Jan 17–28", date: "January 17 – 28, 1945", title: "Back to the start line", view: [5.55, 49.72, 6.62, 50.52], front: "j28", old: "j16",
      arrows: [[[[6.02, 50.36], [6.07, 50.32], [6.12, 50.29]], "us"], [[[6.12, 49.86], [6.12, 49.95], [6.10, 50.03]], "us"], [[[5.90, 50.08], [6.0, 50.10], [6.10, 50.12]], "us"], [[[6.10, 50.20], [6.25, 50.17], [6.42, 50.16]], "ge", 1], [[[6.42, 50.32], [6.52, 50.33], [6.60, 50.35]], "ge", 1]],
      ge: "On January 12 the Soviet Union began a huge attack in Poland. On January 22 Hitler ordered the Sixth Panzer Army to the east. The rest went back over the Our and into the West Wall.",
      us: "XII Corps attacked over the Sauer on January 18. The 7th Armored Division took back St. Vith on January 23. By January 28 the front was almost where it had been on December 15.",
      chGe: "On January 22 clear skies let Allied planes catch long columns at the Our bridges. The strikes did heavy damage.",
      chUs: "They had won back the same ground at the price of about 81,000 casualties. The West Wall still stood in front of them.",
      chT: "The cost",
      marks: [[6.127, 50.281, "St. Vith", "Taken back by the division that had lost it a month before."], [6.131, 50.049, "Our bridges", "The last way out for the Germans."], [6.158, 49.868, "Diekirch", "XII Corps crossed the river here on January 18.", "left"]] },
  ];

  return { SIDES, LAYERS, PRESETS, VIEWS, COMPARE, LABELS, FEATURES, PLANMAPS, PHASES, STEPS };
})();
