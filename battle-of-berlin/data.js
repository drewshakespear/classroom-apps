// The Battle of Berlin: map features, plans and battle steps. All positions are [longitude, latitude] and simplified.
// Front lines are in fronts.js.
window.BERLIN = (() => {
  "use strict";

  const SIDES = {
    ge: { name: "Germany", light: "#3d4c63", dark: "#b6c6dd" },
    su: { name: "Soviet Union", light: "#b3261e", dark: "#ff8f85" },
    pl: { name: "Poland", light: "#9a5200", dark: "#f2b56b" },
    us: { name: "United States", light: "#1f5fa8", dark: "#7fb0f0" },
    uk: { name: "Britain", light: "#22704f", dark: "#74cfa5" },
    cv: { name: "Victims", light: "#6b4a9c", dark: "#c3a8f0" },
    nt: { name: "", light: "#4c525d", dark: "#b9bfcb" },
  };
  const LAYERS = [
    { id: "places", name: "Towns & key places" },
    { id: "german", name: "German units & moves" },
    { id: "soviet", name: "Soviet & Polish units" },
    { id: "west", name: "American & British units" },
    { id: "battle", name: "Front line & shading" },
    { id: "defense", name: "German defense lines" },
    { id: "transport", name: "Streets, roads & railways" },
    { id: "forest", name: "Forests" },
    { id: "relief", name: "Hills (shading)" },
    { id: "borders", name: "Today's borders" },
    { id: "grid", name: "Compass & scale" },
  ];
  const BASE = ["battle", "transport", "forest", "relief", "grid"];
  const PRESETS = { overview: ["places", "defense", ...BASE], plan: ["german", "soviet", "west", "places", "defense", ...BASE], battle: ["places", "defense", ...BASE] };

  // [west, south, east, north]
  const VIEWS = {
    region: [11.35, 51.05, 15.35, 53.55],
    oder: [13.95, 52.28, 14.85, 52.80],
    city: [13.07, 52.33, 13.77, 52.68],
    center: [13.255, 52.462, 13.495, 52.562],
    quarter: [13.355, 52.500, 13.398, 52.5265],
  };

  // Soviet front lines a student can lay over the starting line on the Map tab: [id in fronts.js, date, note]
  const COMPARE = [
    ["d19", "April 19", "the Seelow Heights are lost"],
    ["d22", "April 22", "Soviet troops reach the edge of Berlin"],
    ["d25", "April 25", "Berlin is surrounded"],
    ["d28", "April 28", "a thin strip is left in the city"],
    ["m01", "May 1", "the last day of fighting in the center"],
  ];

  // plain text on the map: [text, lon, lat, style, from zoom, layer, to zoom, rotation]
  const LABELS = [
    ["POLAND (today)", 15.2, 52.62, "country small", 0, "borders", 6], ["GERMANY (today)", 12.6, 53.35, "country small", 0, "borders", 6], ["CZECHIA (today)", 14.2, 50.985, "country small", 0, "borders", 6],
    ["BRANDENBURG", 12.95, 52.93, "steppe", 0, "forest", 2.4], ["SAXONY", 13.2, 51.13, "steppe", 0, "forest", 2.4], ["MECKLENBURG", 12.45, 53.62, "steppe", 0, "forest", 2.4],
    ["Elbe", 11.93, 52.72, "sea", 0, null, 6, 78], ["Elbe", 13.14, 51.43, "sea", 0, null, 6, 52], ["Oder", 14.27, 52.98, "sea", 0, null, 4, -62], ["Neisse", 14.80, 51.68, "sea", 0, null, 6, 72], ["Mulde", 12.66, 51.33, "sea", 1.2, null, 6, 80],
    ["Spree", 14.52, 51.66, "sea", 1.6, null, 8, 70], ["Havel", 13.33, 53.06, "sea", 1.4, null, 6, 65], ["Spree", 14.12, 52.33, "sea", 2.4, null, 12],
    ["Oder", 14.66, 52.48, "sea", 3, null, 14, 62], ["ODERBRUCH", 14.34, 52.71, "steppe small", 2.2, "forest", 12], ["SPREE FOREST", 13.95, 51.90, "steppe small", 1.9, "forest", 8],
    ["Havel", 13.185, 52.452, "sea", 5, null, 20, -68], ["Lake Müggel", 13.648, 52.437, "sea", 5, null, 24], ["Lake Wannsee", 13.163, 52.428, "sea", 9, null, 40], ["Teltow Canal", 13.335, 52.4335, "sea", 5, null, 24, -16], ["Spree", 13.545, 52.460, "sea", 6, null, 20, 35],
    ["Hohenzollern Canal", 13.262, 52.5545, "sea", 8, null, 26, -14], ["GRUNEWALD", 13.235, 52.478, "steppe small", 6, null, 24], ["TIERGARTEN", 13.353, 52.5137, "steppe small", 15, null, 90],
    ["Landwehr Canal", 13.3965, 52.4968, "sea", 15, null, 90, 2], ["Spree", 13.341, 52.5235, "sea", 15, null, 90], ["Spree", 13.436, 52.507, "sea", 13, null, 90, 38],
    ["SPANDAU", 13.178, 52.548, "town", 6, null, 24], ["WEDDING", 13.352, 52.556, "town", 7, null, 40], ["PANKOW", 13.412, 52.578, "town", 6, null, 24], ["PRENZLAUER BERG", 13.424, 52.5385, "town", 11, null, 40], ["FRIEDRICHSHAIN", 13.452, 52.5155, "town", 11, null, 40],
    ["CHARLOTTENBURG", 13.294, 52.5095, "town", 9, null, 40], ["WILMERSDORF", 13.314, 52.4862, "town", 11, null, 40], ["KREUZBERG", 13.403, 52.4925, "town", 11, null, 40], ["NEUKÖLLN", 13.444, 52.4795, "town", 8, null, 40], ["STEGLITZ", 13.327, 52.4555, "town", 7, null, 30],
    ["ZEHLENDORF", 13.258, 52.4335, "town", 5.5, null, 24], ["LICHTENBERG", 13.503, 52.522, "town", 6, null, 24], ["KÖPENICK", 13.579, 52.4445, "town", 5, null, 24], ["REINICKENDORF", 13.334, 52.5795, "town", 6, null, 24], ["MARIENDORF", 13.388, 52.4385, "town", 7, null, 24], ["MITTE", 13.3985, 52.5255, "town", 13, null, 90],
    ["Unter den Linden", 13.3872, 52.5172, "street-l", 45, null], ["Wilhelmstraße", 13.3820, 52.5140, "street-l", 60, null, undefined, 78], ["Königsplatz", 13.3728, 52.5186, "street-l", 45, null], ["Charlottenburger Chaussee", 13.3600, 52.5150, "street-l", 45, null, undefined, -4],
  ];

  // ------------------------------------------------------------------ map features
  // z = zoom level at which the symbol appears (1 = Elbe to Oder, about 7 = all of Berlin, about 20 = city center, 60 = around the Reichstag)
  const FEATURES = [
    // ---- defense lines
    { id: "oderline", kind: "dline", layer: "defense", side: "ge", z: 1.6, max: 14, x: 14.22, y: 52.55, name: "The defense belts west of the Oder", sub: "Three lines of trenches, one behind the other",
      lines: [[[14.16, 52.78], [14.24, 52.70], [14.34, 52.60], [14.385, 52.53], [14.40, 52.46], [14.46, 52.38]], [[14.02, 52.80], [14.08, 52.70], [14.10, 52.60], [14.13, 52.50], [14.22, 52.42], [14.30, 52.33]]],
      facts: [["Main line", "On the Seelow Heights"], ["Next line", "About 10–15 miles farther back"]], text: ["General Heinrici expected a huge bombardment. So he left only a thin screen near the river. Just before the attack he moved most of his men to the second line, on the heights. The Soviet shells fell on nearly empty trenches.", "The drawing shows two of the belts in a simplified way. Behind them stood anti-aircraft guns, aimed at tanks instead of planes."] },
    { id: "outer", kind: "dline", layer: "defense", side: "ge", z: 2.6, max: 24, x: 13.42, y: 52.655, closed: true, name: "The outer defense ring", sub: "Along the edge of the city",
      lines: [[[13.13, 52.50], [13.15, 52.58], [13.21, 52.625], [13.30, 52.655], [13.42, 52.655], [13.50, 52.64], [13.57, 52.58], [13.64, 52.53], [13.69, 52.47], [13.68, 52.41], [13.60, 52.375], [13.48, 52.385], [13.40, 52.375], [13.30, 52.395], [13.20, 52.395], [13.12, 52.43]]],
      facts: [["Length", "About 60 miles (96 km)"]], text: ["Trenches, roadblocks and dug-in tanks ran along the edge of Berlin. But there were far too few soldiers for 60 miles. Soviet troops broke through within a day or two.", "The line on this map is approximate."] },
    { id: "sbahn", kind: "dline", layer: "defense", side: "ge", z: 5, x: 13.3885, y: 52.5486, ring: true, closed: true, name: "The S-Bahn ring", sub: "The main defense line inside Berlin", facts: [["What it is", "A circular railway line, about 23 miles (37 km) long"], ["Attack began", "April 26"]],
      text: ["The city railway runs around central Berlin on high banks and in deep cuts. That made a ready-made wall or moat, and the Germans built their strongest city line along it.", "Eight Soviet armies attacked it from all sides on April 26. By the next day they were through in many places."], view: ["street", "barricade"] },
    { id: "citadel", kind: "dline", layer: "defense", side: "ge", z: 11, max: 40, x: 13.368, y: 52.5225, closed: true, name: "Sector Z, the \"Citadel\"", sub: "The last line, around the government quarter",
      lines: [[[13.3225, 52.5125], [13.3400, 52.5185], [13.3520, 52.5185], [13.3690, 52.5215], [13.3790, 52.5212], [13.3900, 52.5225], [13.4000, 52.5225], [13.4090, 52.5170], [13.4060, 52.5100], [13.3960, 52.5035], [13.3840, 52.5012], [13.3720, 52.5045], [13.3560, 52.5060], [13.3400, 52.5055], [13.3280, 52.5075]]],
      facts: [["Protected by", "The Spree in the north, the Landwehr Canal in the south"], ["Commander", "Wilhelm Mohnke (Waffen-SS)"], ["Troops", "About 2,000 at first, plus retreating units"]], text: ["The letter Z stood for the center (Zentrum). Rivers on two sides made it hard to enter. Inside were the Reichstag, the ministries and Hitler's bunker. The line on this map is approximate."] },

    // ---- region: towns
    { id: "berlin", kind: "place", layer: "places", side: "ge", z: 0, max: 5, go: 7, pr: 1, x: 13.40, y: 52.518, name: "Berlin", sub: "Capital of Germany", facts: [["People in 1939", "About 4.3 million"], ["People in April 1945", "Perhaps 2.5 to 3 million"]],
      text: ["Berlin was the largest city in Germany and the center of Hitler's government. Two years of British and American bombing had already destroyed large parts of it.", "Many people had left, but refugees from the east had come in. The Nazi leaders did not evacuate the civilians. There was food for only a few weeks.", "Press \"All of Berlin\" or zoom in to see the city."] },
    { id: "kustrin", kind: "place", layer: "places", side: "nt", z: 1.3, go: 6, pr: 2, x: 14.647, y: 52.585, name: "Küstrin (today Kostrzyn)", short: "Küstrin", sub: "Fortress on the Oder, about 45 miles from Berlin", facts: [["Soviet bridgeheads since", "Early February 1945"], ["Fortress fell", "End of March 1945"]],
      text: ["The Soviets crossed the frozen Oder here in the winter. In March they joined the small bridgeheads into one large one. It became the starting point of the main attack.", "From here Reichsstraße 1, the straight main road, led over the Seelow Heights to Berlin."] },
    { id: "seelow", kind: "place", layer: "places", side: "ge", z: 2, go: 9, pr: 2, below: true, x: 14.378, y: 52.534, name: "Seelow", sub: "Small town on the edge of the heights", facts: [["Taken", "April 17–18"]], text: ["The main road and the railway climbed the heights here. The town was the key to the road to Berlin. Today it has a memorial and a museum about the battle."], view: ["heights", "slope"] },
    { id: "frankfurt", kind: "place", layer: "places", side: "nt", z: 1.3, go: 6, pr: 3, x: 14.545, y: 52.345, name: "Frankfurt (Oder)", sub: "German bridgehead on the Oder", facts: [["Taken", "About April 23"]], text: ["Hitler declared the city a fortress. Its troops held out on the river while the front to the north collapsed. Then they were caught in the pocket with the rest of the Ninth Army."] },
    { id: "muncheberg", kind: "place", layer: "places", side: "nt", z: 2.6, go: 8, pr: 4, x: 14.139, y: 52.504, name: "Müncheberg", sub: "On the third German line", facts: [["Taken", "April 19"]], text: ["When Müncheberg and Wriezen fell on April 19, the Oder front was broken. The Ninth Army split into pieces, and the road to Berlin was open."] },
    { id: "wriezen", kind: "place", layer: "places", side: "nt", z: 2.6, go: 8, pr: 4, x: 14.133, y: 52.717, name: "Wriezen", sub: "Northern end of the Oder front", facts: [["Taken", "April 19"]], text: ["The Soviet and Polish armies broke through here and drove around the north of Berlin."] },
    { id: "schwedt", kind: "place", layer: "places", side: "nt", z: 1.6, go: 6, pr: 4, x: 14.283, y: 53.058, name: "Schwedt", sub: "Town on the lower Oder", facts: [["2nd Belorussian Front attacks", "April 20"]], text: ["Between Schwedt and Stettin the Oder splits into two arms with wet meadows in between. Rokossovsky's soldiers had to cross all of it under fire."] },
    { id: "stettin", kind: "place", layer: "places", side: "nt", z: 0, go: 6, pr: 3, x: 14.553, y: 53.428, name: "Stettin (today Szczecin)", short: "Stettin", sub: "Port near the mouth of the Oder", facts: [["Taken", "April 26"]], text: ["The port stood at the northern end of the Oder front. After the war the city became part of Poland."] },
    { id: "guben", kind: "place", layer: "places", side: "nt", z: 1.6, go: 6, pr: 4, x: 14.715, y: 51.95, name: "Guben", sub: "Town on the Neisse", facts: [["Front boundary", "Between Zhukov and Konev, close to here"]], text: ["Stalin drew a dividing line between his two marshals. It began near here and stopped at Lübben, before it reached Berlin. Both understood the hint: whoever came first could take the city."] },
    { id: "cottbus", kind: "place", layer: "places", side: "nt", z: 1, go: 6, pr: 3, x: 14.334, y: 51.757, name: "Cottbus", sub: "City on the Spree", facts: [["Taken", "April 22"]], text: ["Konev's tank armies drove past the city on April 18 and 19, crossed the Spree and turned toward Berlin. The infantry took Cottbus three days later."] },
    { id: "zossen", kind: "hq", layer: "places", side: "ge", z: 1.8, max: 30, go: 8, pr: 3, x: 13.475, y: 52.195, name: "Zossen", sub: "Army headquarters in bunkers", facts: [["Taken", "April 21"]], text: ["The German Army High Command worked in large bunkers near Zossen. The staff left only hours before Konev's tanks came.", "Soviet soldiers found the telephone center still running."] },
    { id: "halbe", kind: "memorial", layer: "places", side: "cv", z: 1.2, go: 9, pr: 2, x: 13.700, y: 52.107, name: "Halbe", sub: "Where the Ninth Army was surrounded", facts: [["Caught in the pocket", "About 80,000 soldiers and many civilians"], ["Reached the west", "About 25,000–30,000 soldiers"], ["Fighting", "April 24 – May 1"]],
      text: ["The Ninth Army was cut off in the forests southeast of Berlin. It did not try to save the city. Its commander, General Busse, wanted to reach the Americans in the west.", "In the woods and on the forest roads around Halbe tens of thousands of soldiers and civilians died. One of Germany's largest war cemeteries is here today."] },
    { id: "potsdam", kind: "place", layer: "places", side: "nt", z: 1.8, go: 9, pr: 2, x: 13.058, y: 52.398, name: "Potsdam", sub: "City southwest of Berlin", facts: [["Cut off from Berlin", "April 27"], ["After the war", "Allied conference, July–August 1945"]], text: ["A bombing raid had destroyed the center on April 14. Part of its garrison escaped to Wenck's army at the end of the month.", "In the summer Truman, Churchill (then Attlee) and Stalin met here to decide what would happen to Germany."] },
    { id: "ketzin", kind: "place", layer: "places", side: "su", z: 1.6, go: 8, pr: 3, left: true, x: 12.845, y: 52.478, name: "Ketzin", sub: "Where the ring closed", facts: [["Date", "April 25, 1945"]], text: ["Tanks of Zhukov's front from the north and Konev's front from the south met here, northwest of Potsdam. Berlin was surrounded."] },
    { id: "bernau", kind: "place", layer: "places", side: "nt", z: 2.6, go: 8, pr: 4, x: 13.587, y: 52.679, name: "Bernau", sub: "Town northeast of Berlin", facts: [["Taken", "April 20–21"]], text: ["From around Bernau Soviet long-range guns could reach the center of Berlin. The shelling began on April 20 and 21 and did not stop until May 2."] },
    { id: "oranienburg", kind: "memorial", layer: "places", side: "cv", z: 1.8, go: 8, pr: 3, x: 13.262, y: 52.765, name: "Sachsenhausen concentration camp", short: "Sachsenhausen", sub: "At Oranienburg, north of Berlin", facts: [["Freed", "April 22–23, by Soviet and Polish soldiers"]], text: ["On April 21 the SS forced more than 30,000 prisoners to march northwest. Thousands died of hunger and exhaustion or were shot on the way.", "The Soviet and Polish soldiers who arrived found about 3,000 sick prisoners left behind."] },
    { id: "torgau", kind: "bridge", layer: "places", side: "us", z: 0, go: 8, pr: 2, x: 13.008, y: 51.561, name: "Torgau", sub: "Where Americans and Soviets met", facts: [["Date", "April 25, 1945"], ["Americans", "69th Infantry Division"], ["Soviets", "58th Guards Rifle Division"]], text: ["American patrols reached the Elbe here and met Soviet soldiers. On a destroyed bridge Lt. William Robertson shook hands with a Soviet officer, and the next day photographers took the famous pictures. An earlier meeting took place a few miles upriver, at Strehla.", "Germany was now cut in two."] },
    { id: "magdeburg", kind: "place", layer: "places", side: "us", z: 0, go: 6, pr: 2, x: 11.635, y: 52.13, name: "Magdeburg", sub: "City on the Elbe", facts: [["U.S. Ninth Army at the Elbe", "April 11"], ["From here to Berlin", "About 75 miles (120 km)"]], text: ["The U.S. 2nd Armored Division raced more than 50 miles in one day and reached the Elbe south of the city. A first bridgehead on the east bank was lost again to a German counterattack."] },
    { id: "barby", kind: "bridge", layer: "places", side: "us", z: 1.2, go: 8, pr: 3, left: true, x: 11.89, y: 51.97, name: "Barby", sub: "American bridgehead over the Elbe", facts: [["Crossed", "April 13, by the 83rd Infantry Division"]], text: ["American soldiers built two bridges here and named one of them after the new president, Harry Truman. They hoped to drive on to Berlin. On April 15 the order came to stop."] },
    { id: "tangermunde", kind: "bridge", layer: "places", side: "nt", z: 1.2, go: 8, pr: 3, left: true, x: 11.975, y: 52.543, name: "Tangermünde", sub: "Bridge over the Elbe", facts: [["U.S. troops arrive", "April 12"], ["12th Army crosses", "May 5–7"]], text: ["U.S. tanks came to this bridge on April 12, just as the Germans blew it up. They were about 53 miles from Berlin. No American unit got closer before the order to stop.", "In May, German soldiers and civilians climbed over the wreck to surrender to the Americans."] },
    { id: "leipzig", kind: "place", layer: "places", side: "nt", z: 0, go: 5, pr: 3, left: true, x: 12.375, y: 51.34, name: "Leipzig", sub: "Largest city in Saxony", facts: [["Taken by", "U.S. First Army, April 18–20"]], text: ["Instead of Berlin, Eisenhower sent his main force this way, to meet the Soviets and cut Germany in two."] },
    { id: "dresden", kind: "place", layer: "places", side: "nt", z: 0, go: 5, pr: 3, x: 13.738, y: 51.05, name: "Dresden", sub: "City on the Elbe", facts: [["Taken", "May 8"]], text: ["The Soviet and Polish armies on Konev's southern side fought toward Dresden while his tanks turned to Berlin. A German counterattack near Bautzen held them up."] },
    { id: "bautzen", kind: "place", layer: "places", side: "nt", z: 1.3, go: 6, pr: 4, x: 14.43, y: 51.18, name: "Bautzen", sub: "The last successful German attack", facts: [["Fighting", "April 21–30"]], text: ["German tanks of Schörner's army group hit the side of Konev's attack here. The Second Polish Army lost many men. But the counterattack was too small to change the battle for Berlin."] },
    { id: "rathenow", kind: "place", layer: "places", side: "nt", z: 1.5, go: 6, pr: 4, left: true, x: 12.335, y: 52.605, name: "Rathenow", sub: "Town on the Havel", facts: [["Held by", "German Twelfth Army"]], text: ["The Twelfth Army held the land between the Havel and the Elbe open, so that soldiers and refugees could get away to the west."] },
    { id: "ferch", kind: "place", layer: "places", side: "ge", z: 2, go: 8, pr: 3, left: true, x: 12.93, y: 52.313, name: "Ferch", sub: "The nearest the relief army came", facts: [["Reached", "April 28–29"], ["To the city center", "About 20 miles (32 km)"]], text: ["General Wenck's men reached the tip of Lake Schwielow. They could go no farther. But they freed wounded soldiers from the hospitals at Beelitz and let part of the Potsdam garrison escape."] },
    { id: "karinhall", kind: "place", layer: "places", side: "nt", z: 1.6, go: 6, pr: 4, x: 13.81, y: 52.835, name: "Eberswalde", sub: "Start of Steiner's planned attack", facts: [["Planned", "April 21–22"]], text: ["Hitler ordered SS General Felix Steiner to attack from this area into Zhukov's side. Steiner did not have the troops. The attack never came."] },

    // ---- Berlin: buildings and bridges
    { id: "reichstag", kind: "gov", layer: "places", side: "ge", z: 12, go: 62, pr: 1, above: true, x: 13.3762, y: 52.5186, name: "The Reichstag", sub: "The old parliament building", facts: [["Attacked", "April 30"], ["Defenders", "About 1,000"], ["Attackers", "150th and 171st Rifle Divisions"], ["Fighting ended", "May 2"]],
      text: ["The building had not been used as a parliament since a fire in 1933. For the Soviets it was still the symbol of Nazi Germany, and Stalin wanted it taken by May 1.", "Soldiers broke in on the evening of April 30 and fought room by room in the dark. One group raised a red flag on the roof late that night.", "The famous photo of the flag was taken by Yevgeny Khaldei on May 2, when the fighting was over. He staged it, and the picture was retouched later."] },
    { id: "bunker", kind: "hq", layer: "places", side: "ge", z: 14, go: 62, pr: 2, x: 13.3814, y: 52.5125, name: "Hitler's bunker and the Chancellery", short: "Hitler's bunker", sub: "Center of the Nazi government", facts: [["Hitler lived here from", "January 1945"], ["His death", "April 30, about 3:30 p.m."]],
      text: ["Hitler spent the last months of the war in a deep concrete bunker behind the Reich Chancellery. From there he gave orders to armies that no longer existed.", "On April 30, with Soviet troops about 500 yards away, he killed himself. Today a parking lot and an information sign mark the place."] },
    { id: "brandenburg", kind: "gov", layer: "places", side: "nt", z: 40, go: 70, pr: 4, x: 13.3777, y: 52.5163, name: "Brandenburg Gate", sub: "Symbol of Berlin", facts: [["Fighting around it", "April 30 – May 2"]], text: ["The gate was badly damaged but still standing. In the last days small planes landed on the wide avenue west of it. It was the only \"runway\" left in the city."] },
    { id: "interior", kind: "gov", layer: "places", side: "ge", z: 34, go: 75, pr: 3, left: true, x: 13.3700, y: 52.5200, name: "Ministry of the Interior", sub: "\"Himmler's house\"", facts: [["Fighting", "April 29 – 30"]], text: ["This strong building stood between the Moltke Bridge and the Reichstag. Soviet soldiers needed a day and a night to clear it, room by room."] },
    { id: "moltke", kind: "bridge", layer: "places", side: "su", z: 14, go: 75, pr: 2, left: true, x: 13.3685, y: 52.5217, name: "Moltke Bridge", sub: "The way over the Spree to the Reichstag", facts: [["Crossed", "Night of April 28–29"], ["To the Reichstag", "About 600 yards"]], text: ["The Germans set off explosives, but the bridge fell only partly. Infantry could still get over. By midnight two Soviet divisions held the other side."] },
    { id: "weidendammer", kind: "bridge", layer: "places", side: "ge", z: 26, go: 62, pr: 3, x: 13.3881, y: 52.5222, name: "Weidendammer Bridge", sub: "The breakout of May 1–2", facts: [["Night of", "May 1–2"]], text: ["After Hitler's death many of the last defenders tried to break out to the north over this bridge, led by a Tiger tank. Most were killed or captured. Martin Bormann, one of the top Nazi leaders, died a short way from here."] },
    { id: "gestapo", kind: "hq", layer: "places", side: "ge", z: 34, go: 62, pr: 3, x: 13.3836, y: 52.5071, name: "Gestapo and SS headquarters", sub: "Center of Nazi terror", facts: [["Street", "Prinz-Albrecht-Straße 8"]], text: ["From here the SS and secret police organized arrests, torture and the murder of millions of people. On April 29 Soviet troops fought their way in, but were pushed out again. Today a museum, the Topography of Terror, stands here."] },
    { id: "anhalter", kind: "place", layer: "places", side: "nt", z: 34, go: 62, pr: 4, x: 13.3818, y: 52.5035, name: "Anhalter Station", sub: "Large train station with an air-raid shelter", facts: [["In the shelter", "Thousands of civilians"]], text: ["Thousands of people lived packed together in the shelter and the train tunnels with almost no water, light or toilets. When the front came closer they walked away through the tunnels."] },
    { id: "zoo", kind: "tower", layer: "places", side: "ge", z: 9, go: 30, pr: 2, x: 13.3370, y: 52.5108, name: "Zoo flak tower", sub: "Concrete fortress with heavy guns", facts: [["Guns", "Eight 12.8 cm guns in four pairs, and smaller ones"], ["Walls", "Up to 8 feet thick"], ["Surrendered", "Night of May 1–2"]],
      text: ["The three flak towers were built against bombers. In April 1945 their guns also fired at tanks and at the attack on the Reichstag, about a mile and a half away.", "Shells from the heaviest Soviet guns could not break the walls. Thousands of civilians found shelter inside."], view: ["street", "flak"] },
    { id: "humboldthain", kind: "tower", layer: "places", side: "ge", z: 9, go: 30, pr: 3, x: 13.3849, y: 52.5473, name: "Humboldthain flak tower", sub: "Fortress in the north", facts: [["Bypassed", "April 26–27"]], text: ["The Soviets went around this tower and left it surrounded. It gave up only when the city surrendered. Part of it can still be visited today."] },
    { id: "friedrichshain", kind: "tower", layer: "places", side: "ge", z: 9, go: 30, pr: 3, x: 13.4316, y: 52.5286, name: "Friedrichshain flak tower", sub: "Fortress in the east", facts: [["Bypassed", "April 26–27"]], text: ["Like the other towers it was too strong to storm. Soviet troops moved past it toward Alexanderplatz."] },
    { id: "tempelhof", kind: "air", layer: "places", side: "nt", z: 6, go: 20, pr: 2, below: true, x: 13.4020, y: 52.4735, name: "Tempelhof Airport", sub: "Berlin's main airport", facts: [["Taken", "April 26–27"]], text: ["Chuikov's 8th Guards Army wanted the airport quickly, so that no supplies could come in and no Nazi leaders could fly out. Anti-aircraft guns fired straight at the tanks.", "Three years later the airport became famous in the Berlin Airlift."] },
    { id: "gatow", kind: "air", layer: "places", side: "nt", z: 6, go: 14, pr: 4, x: 13.138, y: 52.474, name: "Gatow airfield", sub: "The last airfield in German hands", facts: [["Under fire from", "April 25"]], text: ["For a few days some planes could still land here. After that, Berlin could only get small drops by parachute."] },
    { id: "alex", kind: "place", layer: "places", side: "nt", z: 11, go: 34, pr: 3, x: 13.4130, y: 52.5219, name: "Alexanderplatz", sub: "Square in the eastern center", facts: [["Fighting", "April 27 – May 1"]], text: ["The eastern corner of the last defense line. The 5th Shock Army fought here for days around the police headquarters and the town hall."] },
    { id: "potsdamer", kind: "place", layer: "places", side: "nt", z: 34, go: 62, pr: 4, left: true, x: 13.3762, y: 52.5094, name: "Potsdamer Platz", sub: "Busy square before the war", facts: [["Distance to the bunker", "About 500 yards"]], text: ["Chuikov's soldiers got close to this square from the south, but not across it until the last day. Under the square, the train tunnels were full of wounded people."] },
    { id: "stadium", kind: "place", layer: "places", side: "ge", z: 7, go: 20, pr: 3, below: true, x: 13.2395, y: 52.5147, name: "Olympic Stadium", sub: "Site of the 1936 Olympic Games", facts: [["Held by", "Hitler Youth and Volkssturm"]], text: ["Boys of the Hitler Youth, some only 14 or younger, were sent to hold the bridges and the sports grounds here. Hundreds of them were killed or wounded."] },
    { id: "spandaucit", kind: "gov", layer: "places", side: "ge", z: 9, go: 26, pr: 3, x: 13.2122, y: 52.5410, name: "Spandau Citadel", sub: "A fortress from the 1500s", facts: [["Surrendered", "May 1, after talks"]], text: ["The old fortress with water all around was hard to storm. Two Soviet officers walked up to it and talked the commander into giving up. That saved many lives, including civilians inside."] },
    { id: "charlottenbr", kind: "bridge", layer: "places", side: "ge", z: 11, go: 30, pr: 3, left: true, x: 13.2065, y: 52.5345, name: "Charlotten Bridge", sub: "The way out to the west", facts: [["Breakout", "Night of May 1–2 and after"]], text: ["Thousands of soldiers and civilians pushed over this bridge under heavy fire to get to the west. Many died here. Only a few reached the Elbe."] },
    { id: "halensee", kind: "bridge", layer: "places", side: "ge", z: 13, go: 34, pr: 4, x: 13.2870, y: 52.4965, name: "Halensee Bridge", sub: "Crossing of the S-Bahn ring", facts: [["Held for", "About 48 hours"]], text: ["One well-placed machine gun here held up the Soviet advance for two days. It shows how a single strong position could block a whole street."] },
    { id: "treptow", kind: "memorial", layer: "places", side: "cv", z: 8, go: 26, pr: 3, x: 13.4720, y: 52.4862, name: "Treptow Park", sub: "Crossing of the Spree, today a Soviet war memorial", short: "Treptow Park", facts: [["Reached", "April 24"], ["Buried here", "About 7,000 Soviet soldiers"]], text: ["Troops of the 5th Shock Army crossed the Spree near here on the night of April 23–24. After the war the Soviets built their largest memorial in Germany in the park."] },
    { id: "schulenburg", kind: "hq", layer: "places", side: "su", z: 14, go: 34, pr: 3, x: 13.3836, y: 52.4826, name: "Chuikov's command post", sub: "An apartment house in Tempelhof", facts: [["Surrender signed", "May 2, morning"]], text: ["General Krebs came here on May 1 to ask for a truce. The Soviets wanted unconditional surrender. The next morning General Weidling signed the order to stop fighting in this house on Schulenburgring."] },
    { id: "karlshorst", kind: "gov", layer: "places", side: "nt", z: 5.5, go: 16, pr: 3, x: 13.5400, y: 52.4860, name: "Karlshorst", sub: "Where Germany surrendered a second time", facts: [["Signed", "Night of May 8–9, 1945"]], text: ["Germany had already signed a surrender in Reims, France, on May 7. Stalin wanted a ceremony in Berlin. In Moscow it was already May 9. That is why Russia celebrates Victory Day one day later than western Europe."] },
    { id: "bohnsdorf", kind: "place", layer: "places", side: "su", z: 5, go: 12, pr: 3, x: 13.573, y: 52.394, name: "Bohnsdorf", sub: "Where Zhukov's and Konev's troops first met", facts: [["Date", "April 24"]], text: ["This meeting cut off the Ninth Army from Berlin. Zhukov is said to have been angry when he heard how far Konev's men had already come."] },
    { id: "siemensstadt", kind: "place", layer: "places", side: "nt", z: 8, go: 22, pr: 4, x: 13.2660, y: 52.5400, name: "Siemensstadt", sub: "Factory district", facts: [["Fighting", "April 25–28"]], text: ["Large factories and canals made this area a hard obstacle. The 2nd Guards Tank Army was stuck here for days because it had too little infantry."] },
  ];

  // ------------------------------------------------------------------ units on the plan maps
  const SIZE = { XX: "Division", XXX: "Corps", XXXX: "Army", XXXXX: "Army group" };
  const U = (plan, side, id, x, y, type, size, short, name, facts, text, to, o) => {
    FEATURES.push(Object.assign({ id: "u-" + id, kind: "unit", plan, side, layer: side === "ge" ? "german" : side === "su" || side === "pl" ? "soviet" : "west", x, y, type, size, short, name,
      sub: side === "su" && size === "XXXXX" ? "Front (the Soviet name for an army group)" : SIZE[size], facts, text: [text], to: to || [], z: 0, lz: 0 }, o || {}));
  };
  const C = (n) => ["Commander", n], T = (t) => ["Task", t], K = (t) => ["Part of", t], S = (t) => ["Strength", t];
  const L = { label: "left" }, B = { label: "below" };

  // --- 1. the Soviet plan
  U("soviet", "su", "bf1", 14.98, 52.60, "hq", "XXXXX", "1st Belorussian Front", "1st Belorussian Front", [C("Marshal Georgy Zhukov"), S("About 900,000 men, more than 3,000 tanks, about 17,000 guns"), T("Main attack: straight to Berlin, then to the Elbe")],
    "Zhukov had the shortest way, only about 40 miles. He also faced the strongest German defenses. He put more guns on each mile of front than in almost any attack before.", [[[14.42, 52.56], [14.05, 52.56], [13.62, 52.53]], [[14.22, 52.74], [13.72, 52.74], [13.28, 52.70], [12.88, 52.55]], [[14.42, 52.46], [14.05, 52.40], [13.66, 52.38]]], B);
  U("soviet", "su", "uf1", 15.02, 51.66, "hq", "XXXXX", "1st Ukrainian Front", "1st Ukrainian Front", [C("Marshal Ivan Konev"), S("About 550,000 men, more than 2,000 tanks"), T("Cross the Neisse, drive to the Elbe, and be ready to turn to Berlin")],
    "Officially Konev was to attack south of Berlin. But Stalin had ended the dividing line between the two marshals at Lübben. If Konev got there first, he could turn north.", [[[14.60, 51.68], [14.1, 51.70], [13.5, 51.72], [12.95, 51.72]], [[14.20, 51.76], [13.72, 51.94], [13.45, 52.25]], [[14.68, 51.42], [14.25, 51.28], [13.85, 51.14]]], B);
  U("soviet", "su", "bf2", 14.86, 53.18, "hq", "XXXXX", "2nd Belorussian Front", "2nd Belorussian Front", [C("Marshal Konstantin Rokossovsky"), S("33 rifle divisions, about 950 tanks, 6,600 guns"), T("Attack on April 20 north of Berlin and protect Zhukov's side")],
    "These armies had just fought in Pomerania and had to march about 200 miles to the Oder. That is why they started four days later.", [[[14.38, 53.24], [13.85, 53.30], [13.2, 53.38], [12.5, 53.45]]], B);
  U("soviet", "pl", "pol1", 14.56, 52.86, "inf", "XXXX", "1st Polish Army", "First Polish Army", [C("Gen. Stanisław Popławski"), S("About 78,000 men"), T("Cross the Oder and pass north of Berlin")],
    "Polish soldiers fought under Soviet command. For many it was personal: Germany had occupied Poland for more than five years. One of their divisions fought in the city itself.", [[[14.20, 52.83], [13.72, 52.82], [13.2, 52.80], [12.7, 52.72]]]);
  U("soviet", "pl", "pol2", 15.16, 51.33, "inf", "XXXX", "2nd Polish Army", "Second Polish Army", [C("Gen. Karol Świerczewski"), S("About 90,000 men"), T("Advance toward Dresden and protect Konev's southern side")], "A new army with little experience. It was hit hard by the German counterattack near Bautzen.", [[[14.86, 51.34], [14.4, 51.27], [13.98, 51.14]]], B);

  // --- 2. the German defense
  U("german", "ge", "agv", 13.34, 53.16, "hq", "XXXXX", "Army Group Vistula", "Army Group Vistula", [C("Gen. Gotthard Heinrici"), T("Hold the Oder"), S("Two armies for about 110 miles of front")],
    "Heinrici was known as an expert in defense. He did not believe Berlin could be held. He wanted to slow the attack on the Oder and keep his army out of the city.");
  U("german", "ge", "pz3", 14.05, 53.22, "arm", "XXXX", "Third Panzer Army", "German Third Panzer Army", [C("Gen. Hasso von Manteuffel"), S("11 divisions, 242 tanks, very few field guns"), T("Hold the lower Oder")],
    "In spite of its name it had few tanks. It hardly had any artillery, so 600 to 700 anti-aircraft guns had to do the job.", [], B);
  U("german", "ge", "a9", 14.16, 52.57, "inf", "XXXX", "Ninth Army", "German Ninth Army", [C("Gen. Theodor Busse"), S("14 divisions, about 510 tanks ready for battle"), T("Block the direct road to Berlin")],
    "This army held the Seelow Heights. It had the most tanks and guns of the army group, but shells for only a few days.", [], B);
  U("german", "ge", "pz4", 14.28, 51.62, "arm", "XXXX", "Fourth Panzer Army", "German Fourth Panzer Army", [C("Gen. Fritz-Hubert Gräser"), K("Army Group Center (Field Marshal Ferdinand Schörner)"), T("Hold the Neisse")],
    "It was weaker than the Ninth Army. Hitler believed the main Soviet attack would go toward Prague, not Berlin, and kept strong tank units farther south.", [], B);
  U("german", "ge", "agc", 14.28, 51.09, "hq", "XXXXX", "Army Group Center", "Army Group Center", [C("Field Marshal Ferdinand Schörner"), T("Hold Saxony, Silesia and Bohemia")], "This large army group stood mostly in today's Czech Republic. It did not take part in the fight for the city.");
  U("german", "ge", "a12", 12.42, 52.28, "inf", "XXXX", "Twelfth Army", "German Twelfth Army", [C("Gen. Walther Wenck"), S("About seven new divisions, many of them cadets and teenagers"), T("Face the Americans; from April 22: turn around and save Berlin")],
    "At first this army looked west. On April 22 Hitler ordered it to turn its back to the Americans and march to Berlin.", [[[12.62, 52.24], [12.82, 52.28], [13.02, 52.34]]], B);
  U("german", "ge", "city", 13.40, 52.52, "inf", "", "Berlin garrison", "The Berlin garrison", [["Commander from April 23", "Gen. Helmuth Weidling"], ["Before the battle", "Hardly any regular troops"]], "There were barricades and trenches, but almost no soldiers to put in them. The plan was to bring in troops from the Oder when that front broke.", [], B);

  // --- 3. order of battle
  const OB = "oob";
  for (const [id, x, y, type, short, name, cmd, txt, o] of [
    ["r65", 14.82, 53.32, "inf", "65th Army", "65th Army", "Gen. Pavel Batov", "It won the first bridgehead south of Stettin on April 20.", 0],
    ["r70", 14.72, 53.17, "inf", "70th Army", "70th Army", "Gen. Vasily Popov", "It crossed the two arms of the Oder in the center of Rokossovsky's front.", 0],
    ["r49", 14.6, 53.03, "inf", "49th Army", "49th Army", "Gen. Ivan Grishin", "It attacked near Schwedt.", 0],
    ["r61", 14.52, 52.925, "inf", "61st Army", "61st Army", "Gen. Pavel Belov", "It crossed the Oder on the northern side of Zhukov's front.", 0],
    ["r47", 14.72, 52.725, "inf", "47th Army", "47th Army", "Gen. Franz Perkhorovich", "It went around the north of Berlin and closed the ring in the west.", 0],
    ["r3s", 14.72, 52.625, "inf", "3rd Shock", "3rd Shock Army", "Gen. Vasily Kuznetsov", "Its soldiers took the Reichstag. \"Shock\" armies had extra artillery to break through strong lines.", 0],
    ["r2gt", 15.4, 52.75, "arm", "2nd Gds. Tank", "2nd Guards Tank Army", "Gen. Semyon Bogdanov", "It waited behind the infantry and then drove around Berlin to the north.", B],
    ["r5s", 14.72, 52.525, "inf", "5th Shock", "5th Shock Army", "Gen. Nikolai Berzarin", "It fought into eastern Berlin. Berzarin became the first Soviet commander of the city.", 0],
    ["r8g", 14.72, 52.425, "inf", "8th Guards", "8th Guards Army", "Gen. Vasily Chuikov", "The army that had held Stalingrad. It attacked the Seelow Heights head-on, and later Berlin from the south.", 0],
    ["r1gt", 15.4, 52.55, "arm", "1st Gds. Tank", "1st Guards Tank Army", "Gen. Mikhail Katukov", "Zhukov sent it in on the first day, earlier than planned. It jammed the roads.", B],
    ["r69", 14.78, 52.315, "inf", "69th Army", "69th Army", "Gen. Vladimir Kolpakchi", "It attacked from the Lebus bridgehead north of Frankfurt.", 0],
    ["r33", 14.9, 52.2, "inf", "33rd Army", "33rd Army", "Gen. Vyacheslav Tsvetayev", "It pushed against the Ninth Army south of Frankfurt.", 0],
    ["r3g", 14.84, 51.97, "inf", "3rd Guards", "3rd Guards Army", "Gen. Vasily Gordov", "It took Cottbus and helped surround the Ninth Army.", 0],
    ["r13", 14.84, 51.77, "inf", "13th Army", "13th Army", "Gen. Nikolai Pukhov", "It broke through on the Neisse and went on to the Elbe at Wittenberg.", 0],
    ["r3gt", 15.4, 51.9, "arm", "3rd Gds. Tank", "3rd Guards Tank Army", "Gen. Pavel Rybalko", "It turned north on April 17 and entered Berlin from the south.", B],
    ["r4gt", 15.4, 51.68, "arm", "4th Gds. Tank", "4th Guards Tank Army", "Gen. Dmitry Lelyushenko", "It went to Potsdam and closed the ring at Ketzin.", B],
    ["r5g", 14.84, 51.57, "inf", "5th Guards", "5th Guards Army", "Gen. Aleksei Zhadov", "It drove to the Elbe and met the Americans at Torgau.", 0],
    ["r52", 15.20, 51.20, "inf", "52nd Army", "52nd Army", "Gen. Konstantin Koroteyev", "It protected the southern side and fought at Bautzen.", 0],
  ]) U(OB, "su", id, x, y, type, "XXXX", short, "Soviet " + name, [C(cmd), K(y > 52.95 ? "2nd Belorussian Front (Rokossovsky)" : y > 52.0 ? "1st Belorussian Front (Zhukov)" : "1st Ukrainian Front (Konev)")], txt, [], o || {});
  U(OB, "pl", "ob-p1", 14.56, 52.82, "inf", "XXXX", "1st Polish Army", "First Polish Army", [C("Gen. Stanisław Popławski"), K("1st Belorussian Front (Zhukov)")], "About 78,000 men. It crossed the Oder north of Küstrin and moved past Berlin in the north.");
  U(OB, "pl", "ob-p2", 15.06, 51.39, "inf", "XXXX", "2nd Polish Army", "Second Polish Army", [C("Gen. Karol Świerczewski"), K("1st Ukrainian Front (Konev)")], "It advanced toward Dresden and suffered heavy losses near Bautzen.");
  for (const [id, x, y, type, size, short, name, cmd, part, txt, o] of [
    ["ob-pz3", 13.42, 53.30, "hq", "XXXX", "Third Panzer Army", "Third Panzer Army", "Gen. Hasso von Manteuffel", "Army Group Vistula", "11 divisions and 242 tanks between the sea and Schwedt.", B],
    ["ob-32", 14.28, 53.38, "inf", "XXX", "XXXII Corps", "XXXII Corps", "Gen. Friedrich Schack", "Third Panzer Army", "It held Stettin.", L],
    ["ob-od", 14.12, 53.24, "inf", "XXX", "Oder Corps", "Oder Corps", "Gen. Walter Hörnlein", "Third Panzer Army", "It held the riverbank south of Stettin, where Rokossovsky attacked.", L],
    ["ob-46", 14.02, 53.06, "arm", "XXX", "XLVI Panzer Corps", "XLVI Panzer Corps", "Gen. Martin Gareis", "Third Panzer Army", "It held the area around Schwedt.", L],
    ["ob-9", 13.50, 52.72, "hq", "XXXX", "Ninth Army", "Ninth Army", "Gen. Theodor Busse", "Army Group Vistula", "14 divisions and about 510 tanks ready for battle.", B],
    ["ob-101", 14.02, 52.76, "inf", "XXX", "CI Corps", "CI Corps", "Gen. Wilhelm Berlin", "Ninth Army", "It held the northern part of the Oder front around Wriezen.", L],
    ["ob-56", 14.24, 52.555, "arm", "XXX", "LVI Panzer Corps", "LVI Panzer Corps", "Gen. Helmuth Weidling", "Ninth Army", "It held the center at Seelow. Later it withdrew into Berlin, and Weidling became commander of the city.", L],
    ["ob-11", 14.34, 52.44, "arm", "XXX", "XI SS Pz. Corps", "XI SS Panzer Corps", "Gen. Matthias Kleinheisterkamp (Waffen-SS)", "Ninth Army", "It held the heights south of Seelow.", L],
    ["ob-ff", 14.45, 52.335, "inf", "", "Frankfurt garrison", "Fortress Frankfurt", "Col. Ernst Biehler", "Ninth Army", "About 15,000 men held the last German bridgehead on the Oder.", L],
    ["ob-5", 14.48, 52.20, "inf", "XXX", "V SS Mtn. Corps", "V SS Mountain Corps", "Gen. Friedrich Jeckeln (Waffen-SS)", "Ninth Army", "It stood south of Frankfurt.", L],
    ["ob-v", 14.45, 51.98, "inf", "XXX", "V Corps", "V Corps", "Gen. Kurt Wäger", "Fourth Panzer Army, later Ninth Army", "It held Guben and was pushed north into the Ninth Army's pocket.", L],
    ["ob-4", 13.90, 51.62, "hq", "XXXX", "Fourth Panzer Army", "Fourth Panzer Army", "Gen. Fritz-Hubert Gräser", "Army Group Center", "It faced Konev's attack with far fewer men and guns.", B],
    ["ob-gd", 14.42, 51.66, "arm", "XXX", "Großdeutschland", "Panzer Corps Großdeutschland", "Gen. Georg Jauer", "Fourth Panzer Army", "It stood around Spremberg and Muskau, where Konev broke through.", L],
    ["ob-57", 14.66, 51.17, "arm", "XXX", "LVII Panzer Corps", "LVII Panzer Corps", "Gen. Friedrich Kirchner", "Fourth Panzer Army", "It later took part in the counterattack at Bautzen.", L],
  ]) U(OB, "ge", id, x, y, type, size, short, "German " + name, [C(cmd), K(part)], txt, [], o || {});

  // --- 4. Seelow close up
  for (const [id, x, y, type, size, short, name, facts, txt, to, o] of [
    ["s-47", 14.47, 52.735, "inf", "XXXX", "47th Army", "47th Army", [T("Attack toward Wriezen")], "It made slow but steady progress in the flat, wet land.", [[[14.33, 52.725], [14.20, 52.725]]]],
    ["s-3s", 14.50, 52.680, "inf", "XXXX", "3rd Shock Army", "3rd Shock Army", [T("Attack from the northern part of the bridgehead")], "It moved around the north of the heights.", [[[14.38, 52.668], [14.20, 52.645]]]],
    ["s-5s", 14.56, 52.625, "inf", "XXXX", "5th Shock Army", "5th Shock Army", [T("Attack north of Seelow")], "It crossed the flooded fields beside the 8th Guards Army.", [[[14.455, 52.605], [14.33, 52.585]]]],
    ["s-8g", 14.545, 52.560, "inf", "XXXX", "8th Guards Army", "8th Guards Army", [C("Gen. Vasily Chuikov"), T("Take the Seelow Heights")], "It had the hardest job: across the open fields and up the slope at Seelow.", [[[14.455, 52.552], [14.345, 52.552]], [[14.455, 52.525], [14.34, 52.505]]]],
    ["s-1gt", 14.70, 52.545, "arm", "XXXX", "1st Guards Tank Army", "1st Guards Tank Army", [C("Gen. Mikhail Katukov"), ["Planned use", "After the breakthrough"], ["Real use", "On the first afternoon"]], "Zhukov lost patience and sent the tanks in early. They filled the few roads, and infantry and guns could not get through.", [], B],
    ["s-69", 14.60, 52.455, "inf", "XXXX", "69th Army", "69th Army", [T("Attack south of Seelow")], "It gained little ground on the first days.", [[[14.47, 52.455], [14.38, 52.45]]]],
  ]) U("seelow", "su", id, x, y, type, size, short, "Soviet " + name, facts, txt, to, o || {});
  for (const [id, x, y, type, size, short, name, facts, txt, to, o] of [
    ["g-606", 14.20, 52.690, "inf", "XX", "606th Infantry", "606th Infantry Division", [K("CI Corps")], "A new division put together from many small units.", [], L],
    ["g-309", 14.24, 52.648, "inf", "XX", "309th Infantry", "309th Infantry Division \"Berlin\"", [K("CI Corps")], "Many of its men were recruits from Berlin.", [], L],
    ["g-9fj", 14.285, 52.600, "abn", "XX", "9th Parachute", "9th Parachute Division", [K("LVI Panzer Corps")], "Mostly former air force ground crews with little infantry training. It broke under the heavy shelling.", [], L],
    ["g-20", 14.325, 52.560, "arm", "XX", "20th Pz. Grenadier", "20th Panzer Grenadier Division", [K("LVI Panzer Corps")], "Infantry with trucks and some tanks. It held the edge of the heights at Seelow.", [], L],
    ["g-mun", 14.255, 52.525, "arm", "XX", "Müncheberg Panzer", "Panzer Division Müncheberg", [K("LVI Panzer Corps")], "A small new tank division with a few Tigers and Panthers. It fought all the way back into Berlin.", [], L],
    ["g-169", 14.365, 52.478, "inf", "XX", "169th Infantry", "169th Infantry Division", [K("XI SS Panzer Corps")], "One of the better divisions of the Ninth Army. It held its ground for two days.", [], L],
    ["g-712", 14.395, 52.436, "inf", "XX", "712th Infantry", "712th Infantry Division", [K("XI SS Panzer Corps")], "It fought south of the 169th and was later caught in the Halbe pocket.", [], L],
    ["g-18", 14.09, 52.58, "arm", "XX", "18th Pz. Grenadier", "18th Panzer Grenadier Division", [["Role", "Reserve"]], "One of the few reserves. It was sent forward on April 17, but it was too late to close the gaps.", [[[14.14, 52.575], [14.21, 52.575]]], B],
  ]) U("seelow", "ge", id, x, y, type, size, short, "German " + name, facts, txt, to, o || {});

  // --- 5. the Americans and British
  U("west", "us", "us9", 11.38, 52.36, "hq", "XXXX", "U.S. Ninth Army", "U.S. Ninth Army", [C("Lt. Gen. William Simpson"), ["On the Elbe since", "April 11"]], "Simpson believed he could reach Berlin in a few days. On April 15 he was told to stop. His army held the Elbe and took in German soldiers and refugees in May.", [[[12.02, 52.0], [12.45, 52.22], [12.95, 52.42]]], { dashed: true, label: "below" });
  U("west", "us", "us5ad", 11.72, 52.60, "arm", "XX", "5th Armored", "U.S. 5th Armored Division", [["Reached", "Tangermünde, April 12"], ["To Berlin", "About 53 miles"]], "The American division that came closest to Berlin. The bridge was blown up in front of its tanks.", [], L);
  U("west", "us", "us2ad", 11.52, 52.06, "arm", "XX", "2nd Armored", "U.S. 2nd Armored Division", [["Reached", "The Elbe near Magdeburg, April 11"]], "\"Hell on Wheels\" drove more than 50 miles on its last day to the river.", [], L);
  U("west", "us", "us83", 12.0, 51.965, "inf", "XX", "83rd Infantry", "U.S. 83rd Infantry Division", [["Bridgehead", "Barby, from April 13"]], "It used so many captured German vehicles that reporters called it the \"Ragtag Circus.\" It held the only lasting American bridgehead on the Elbe south of Magdeburg.", [], B);
  U("west", "us", "us1", 11.52, 51.42, "hq", "XXXX", "U.S. First Army", "U.S. First Army", [C("Gen. Courtney Hodges"), T("Take Leipzig and meet the Soviets on the Mulde and Elbe")], "This was Eisenhower's main direction: east toward Leipzig, to cut Germany in two.", [[[12.0, 51.42], [12.4, 51.45], [12.9, 51.54]]], B);
  U("west", "us", "us69", 12.72, 51.37, "inf", "XX", "69th Infantry", "U.S. 69th Infantry Division", [["Met the Soviets", "April 25, at Strehla and Torgau"]], "Its patrols were not supposed to go more than a few miles past the Mulde. They went all the way to the Elbe.", [], L);
  U("west", "uk", "uk21", 11.44, 52.77, "hq", "XXXXX", "British 21st Army Group", "British 21st Army Group", [C("Field Marshal Bernard Montgomery"), T("Hamburg and the Baltic coast")], "Montgomery had hoped to lead an attack on Berlin. Eisenhower sent him north instead, to reach the Baltic Sea before the Soviets got to Denmark.", [[[11.3, 52.86], [11.3, 53.15], [11.4, 53.5]]], B);
  U("west", "ge", "w-12", 12.52, 52.30, "inf", "XXXX", "Twelfth Army", "German Twelfth Army", [C("Gen. Walther Wenck")], "The army that stood between the Americans and Berlin. It was new and weak.", []);
  U("west", "ge", "w-9", 14.08, 52.48, "inf", "XXXX", "Ninth Army", "German Ninth Army", [C("Gen. Theodor Busse")], "Most of the German strength stood on the other side of Berlin, facing the Soviets.", [], B);
  U("west", "su", "w-bf1", 14.95, 52.55, "hq", "XXXXX", "Zhukov", "1st Belorussian Front", [C("Marshal Georgy Zhukov")], "On April 15 Zhukov stood about 40 miles from Berlin with more than 900,000 men.", [[[14.42, 52.56], [14.05, 52.56], [13.72, 52.54]]], B);
  U("west", "su", "w-uf1", 15.02, 51.70, "hq", "XXXXX", "Konev", "1st Ukrainian Front", [C("Marshal Ivan Konev")], "Konev's right wing was ordered to the Elbe and, if possible, to Berlin.", [[[14.64, 51.72], [14.1, 51.68], [13.35, 51.62]]], B);

  // --- 6. the city
  for (const [id, x, y, type, short, name, cmd, txt, to, o] of [
    ["c-47", 13.118, 52.566, "inf", "47th Army", "47th Army", "Gen. Franz Perkhorovich", "It held the western side with the Havel crossings at Spandau.", [[[13.140, 52.553], [13.168, 52.541]]], B],
    ["c-2gt", 13.255, 52.588, "arm", "2nd Gds. Tank", "2nd Guards Tank Army", "Gen. Semyon Bogdanov", "It attacked from the northwest over canals and through factories.", [[[13.262, 52.572], [13.280, 52.546], [13.300, 52.530]]], B],
    ["c-3s", 13.372, 52.592, "inf", "3rd Shock", "3rd Shock Army", "Gen. Vasily Kuznetsov", "It came from the north through Wedding and Moabit and reached the Reichstag.", [[[13.366, 52.578], [13.352, 52.545], [13.366, 52.527]]], {}],
    ["c-5s", 13.535, 52.545, "inf", "5th Shock", "5th Shock Army", "Gen. Nikolai Berzarin", "It came from the east on both sides of the Spree.", [[[13.518, 52.532], [13.465, 52.518], [13.425, 52.519]], [[13.495, 52.497], [13.450, 52.498], [13.415, 52.505]]], {}],
    ["c-8g", 13.505, 52.440, "inf", "8th Guards", "8th Guards Army", "Gen. Vasily Chuikov", "The Stalingrad veterans came from the southeast over Tempelhof to the Landwehr Canal.", [[[13.482, 52.445], [13.425, 52.466], [13.392, 52.492]]], {}],
    ["c-1gt", 13.462, 52.408, "arm", "1st Gds. Tank", "1st Guards Tank Army", "Gen. Mikhail Katukov", "Its tanks fought together with Chuikov's infantry.", [], {}],
    ["c-3gt", 13.318, 52.398, "arm", "3rd Gds. Tank", "3rd Guards Tank Army", "Gen. Pavel Rybalko (Konev's front)", "It crossed the Teltow Canal and came from the south. Chuikov's troops moved in front of it on April 28.", [[[13.318, 52.412], [13.312, 52.450], [13.322, 52.488]]], B],
    ["c-4gt", 13.115, 52.362, "arm", "4th Gds. Tank", "4th Guards Tank Army", "Gen. Dmitry Lelyushenko (Konev's front)", "It attacked Potsdam and blocked the way out to the southwest.", [[[13.105, 52.372], [13.090, 52.388]]], {}],
  ]) U("city", "su", id, x, y, type, "XXXX", short, "Soviet " + name, [C(cmd)], txt, to, o);
  for (const [id, x, y, type, size, short, name, facts, txt, o] of [
    ["c-20", 13.155, 52.416, "arm", "XX", "20th Pz. Gren.", "20th Panzer Grenadier Division", [["Place", "Southwest"]], "It was cut off on the peninsula near Wannsee.", {}],
    ["c-18", 13.262, 52.480, "arm", "XX", "18th Pz. Gren.", "18th Panzer Grenadier Division", [["Place", "Southwest, Grunewald"]], "It held the forest and the lakes in the southwest.", B],
    ["c-mun", 13.374, 52.486, "arm", "XX", "Müncheberg", "Panzer Division Müncheberg", [["Place", "South, Tempelhof"]], "It had about a dozen tanks left when it defended the airport.", L],
    ["c-nor", 13.428, 52.499, "arm", "XX", "Nordland", "SS Division Nordland", [["Place", "Southeast"], ["Soldiers", "Volunteers from Norway, Denmark and other countries, and a few hundred French"]], "By now it had the strength of about one battalion.", B],
    ["c-9fj", 13.395, 52.540, "abn", "XX", "9th Parachute", "9th Parachute Division", [["Place", "North"]], "What was left of the division after Seelow.", {}],
    ["c-moh", 13.380, 52.5135, "inf", "", "Mohnke's SS group", "Battle Group Mohnke", [C("Wilhelm Mohnke (Waffen-SS)"), S("About 2,000")], "It guarded the government quarter and Hitler's bunker.", L],
    ["c-vs", 13.215, 52.520, "inf", "", "Volkssturm & Hitler Youth", "Volkssturm and Hitler Youth", [S("About 40,000 Volkssturm in the whole city")], "Older men and boys with little training and few weapons. They held barricades and bridges all over the city. They are shown here at the Olympic Stadium.", {}],
  ]) U("city", "ge", id, x, y, type, size, short, "German " + name, facts, txt, [], o);

  const PLANMAPS = [
    { id: "soviet", name: "Soviet plan", title: "The Soviet plan: two marshals, one city", view: [11.9, 51.08, 15.55, 53.42], front: "d15",
      lead: "Stalin approved the plan on April 1–3. About 2.5 million soldiers on three \"fronts\" (army groups) would attack, surround Berlin, and meet the Americans on the Elbe.",
      points: [["Soviet idea", "Break through on a wide front with massed artillery. Send tank armies around Berlin from north and south. Then split the city and take it piece by piece."],
        ["Soviet rivalry", "Zhukov was to take Berlin. But Stalin let the dividing line between Zhukov and Konev end 40 miles before the city. He used their rivalry to speed up the attack."],
        ["What could go wrong", "Little time to prepare, strong defenses on the Seelow Heights, and several armies shooting into the same city from different sides."]] },
    { id: "german", name: "German plan", title: "The German plan: hold the Oder", view: [11.85, 50.98, 14.95, 53.38], front: "d15",
      lead: "The Germans knew the attack was coming. The generals hoped to stop it on the Oder. They had no real plan for a battle inside Berlin.",
      points: [["German idea", "Three lines of trenches up to 25 miles deep. Pull back from the first line just before the bombardment, then shoot from the high ground at Seelow. Flood the fields with water from a reservoir."],
        ["German hopes", "Hitler believed the Allies would soon fight each other. Others hoped that the Americans would get to Berlin first."],
        ["What could go wrong", "Hardly any reserves, fuel or shells. And Hitler expected Konev to go toward Prague. He moved tanks south, away from Berlin."]] },
    { id: "oob", name: "Order of battle, Apr. 16", title: "Order of battle, April 16, 1945", view: [12.9, 51.08, 15.6, 53.48], front: "d15",
      lead: "All Soviet and Polish armies that attacked, and the German corps in front of them. Click any unit for its commander and role.",
      points: [["Soviet side", "From north to south: Rokossovsky, Zhukov and Konev. The tank armies stood in the second row. They were to drive through once the infantry had made a hole."],
        ["German side", "Two weak armies of Army Group Vistula held the Oder. The Fourth Panzer Army held the Neisse."],
        ["Look closely", "Where are the most Soviet armies side by side? That is the Küstrin bridgehead, on the shortest road to Berlin."]] },
    { id: "seelow", name: "Seelow close-up", title: "The Seelow Heights, April 16", view: [13.99, 52.40, 14.84, 52.775], front: "d15",
      lead: "Zhukov's main attack came out of the bridgehead west of Küstrin. In front of it lay flat, flooded fields and then a steep slope about 160 feet (48 m) high.",
      points: [["Soviet idea", "About 9,000 guns fire for 30 minutes before dawn. Then 143 searchlights blind the Germans while the infantry attacks."],
        ["German idea", "Most soldiers wait on the second line, on top of the slope. They can see everything that moves in the valley."],
        ["Result", "The light shone into smoke and dust and blinded the attackers too. It took until April 19 to break through."]] },
    { id: "west", name: "Americans at the Elbe", title: "The Americans and British stop at the Elbe", view: [11.0, 51.1, 15.5, 53.3], front: "d15",
      lead: "The Americans did not fight in the Battle of Berlin. On April 15 they stood on the Elbe, and their commander told them to stay there. The dashed arrow shows the attack that never came.",
      points: [["American reasons to stop", "Eisenhower wanted to destroy the German army, not take a city. General Bradley guessed that Berlin might cost 100,000 casualties. And the Allies had already agreed that the area would be in the Soviet zone."],
        ["American and British critics", "Churchill and some American generals, such as Simpson and Patton, wanted to go on. They thought that Berlin mattered for politics after the war."],
        ["Look at the distances", "The Americans had an advance guard about 50 miles from Berlin, far from their supplies. The Soviets had 2.5 million men ready to attack."]] },
    { id: "city", name: "Inside Berlin, Apr. 26", title: "The attack on the city, April 26", view: [13.07, 52.335, 13.66, 52.61], front: "d26",
      lead: "Eight Soviet armies attacked from every side. The Germans had pieces of five divisions, the SS guard of the government quarter, and tens of thousands of old men and boys.",
      points: [["Soviet idea", "Attack from all sides at once, so that the defenders cannot move help around. Each army cuts a wedge toward the center."],
        ["German idea", "Nine sectors, lettered A to H and Z. Use the S-Bahn ring, rivers, canals and ruins as walls. Hold until help arrives."],
        ["What went wrong", "Zhukov's and Konev's troops got in each other's way and sometimes shelled each other. On the German side there was no help left."]] },
  ];

  // ------------------------------------------------------------------ the battle, step by step
  const PHASES = [{ id: "oder", name: "1 · The Oder", dates: "Apr 16–19" }, { id: "ring", name: "2 · The ring closes", dates: "Apr 20–25" }, { id: "city", name: "3 · Into the city", dates: "Apr 24–29" }, { id: "end", name: "4 · The end", dates: "Apr 30 – May 8" }];
  const STEPS = [
    { phase: "oder", day: "Apr 15", date: "Sunday, April 15, 1945, evening", title: "The night before", view: [11.3, 51.2, 15.4, 53.2], front: "d15",
      arrows: [],
      ge: "The Germans hold a strip of land between two enemies. On the Oder, General Heinrici guesses that the attack will come in the morning. During the night he moves most of his men from the first line back to the second one.",
      su: "About 2.5 million soldiers with 41,600 guns and 6,250 tanks are ready. They are about 40 miles from Berlin. Stalin has told two marshals, Zhukov and Konev, to be there first.",
      we: "The U.S. Ninth Army has been on the Elbe for four days. On this day Eisenhower decides that it will not go on to Berlin.",
      chGe: "Shells and fuel for only a few days. Many soldiers are new, very young or quite old.", chSu: "Only two weeks to prepare. Bridges had to be built over the flooded Oder while German guns fired at them.",
      decide: { q: "You are Eisenhower. Your soldiers are about 50 miles from Berlin. What do you do?", options: [["Go for Berlin", "General Simpson asked for this. But he had only a small force over the Elbe, and supplies were short. General Bradley guessed that the city could cost 100,000 casualties."], ["Stop at the Elbe and meet the Soviets there", "This is what Eisenhower decided. Berlin was deep in the future Soviet zone anyway. Historians still argue about it."], ["Ask Stalin to share the city", "The Allies had already agreed to divide Berlin into zones after the war, no matter who took it. Stalin told Eisenhower that Berlin was no longer important. That was not true."]] },
      marks: [[14.42, 52.57, "Küstrin bridgehead", "Zhukov's main force is packed into a small area west of the Oder."], [14.70, 51.72, "The Neisse", "Konev's armies wait behind the river."], [11.95, 52.05, "The Elbe", "The Americans stop here.", "left"]] },

    { phase: "oder", day: "Apr 16", date: "Monday, April 16, 1945", title: "The Seelow Heights", view: [14.02, 52.38, 14.80, 52.78], front: "d15",
      arrows: [[[[14.47, 52.56], [14.40, 52.555]], "su"], [[[14.46, 52.615], [14.38, 52.605]], "su"], [[[14.42, 52.665], [14.33, 52.665]], "su"], [[[14.49, 52.475], [14.43, 52.465]], "su"]],
      ge: "The bombardment hits nearly empty trenches. From the top of the slope the Germans see the whole valley. Their guns, including anti-aircraft guns, stop wave after wave.",
      su: "At 3 a.m. thousands of guns fire about 500,000 shells in 30 minutes. Then 143 searchlights are switched on. But smoke and dust throw the light back. The infantry gets stuck in mud and ditches in front of the heights.",
      chGe: "The line holds, but there are no fresh troops to replace the losses.", chSu: "Flooded fields force everyone onto a few roads. In the afternoon Zhukov sends in two tank armies early, and the roads jam completely.",
      decide: { q: "You are Zhukov. The first attack has failed, and Stalin is angry. What do you do?", options: [["Send in the tank armies now", "Zhukov did this. Stalin criticized him, because the tanks were meant for later. They blocked the roads, and many were destroyed."], ["Wait, and bring the guns forward", "This would have saved lives. But Zhukov was afraid that Konev would reach Berlin first."], ["Go around the heights", "Armies farther north did find weaker places. In the end the breakthrough came there and in the center at about the same time."]] },
      marks: [[14.385, 52.545, "The slope", "About 160 feet high. Tanks can climb it only in a few places.", "left"], [14.52, 52.60, "The Oderbruch", "Flat farmland, flooded by the Germans with water from a reservoir far up the river."], [14.62, 52.55, "Tank armies", "Two tank armies wait here and then push into the traffic jam."]] },

    { phase: "oder", day: "Apr 16–17", date: "April 16–17, 1945", title: "Konev crosses the Neisse", view: [13.35, 51.25, 15.15, 52.35], front: "d15",
      arrows: [[[[14.72, 51.70], [14.52, 51.69], [14.36, 51.68]], "su"], [[[14.72, 51.55], [14.52, 51.56], [14.36, 51.60]], "su"], [[[14.28, 51.72], [13.95, 51.85], [13.62, 52.10]], "su", true], [[[14.92, 51.33], [14.72, 51.31]], "pl"]],
      ge: "The Fourth Panzer Army has fewer men and guns than the Ninth. Hitler thinks this attack is aimed at Prague.",
      su: "Konev uses smoke, not searchlights. Under a long smoke screen his men cross the Neisse in boats and on quickly built bridges. By evening they are up to eight miles deep. On April 17 Konev calls Stalin, and Stalin allows him to turn two tank armies toward Berlin.",
      chGe: "The reserves are in the wrong place. Forest fires fill the air with smoke.", chSu: "The tank armies must move fast through a narrow gap, with German troops on both sides.",
      decide: { q: "You are Konev. Your tanks are through. Where do you send them?", options: [["West to the Elbe, as the plan says", "Other parts of his army did this and met the Americans on April 25."], ["North to Berlin", "Konev did this as soon as Stalin agreed. His tanks drove about 100 miles in a week, but his open sides were a risk."], ["Stop and wait for the infantry", "It was the careful choice. But speed kept the Germans from building a new line."]] },
      marks: [[14.72, 51.63, "Crossing under smoke", "Planes and guns laid smoke along many miles of the river, so the Germans could not tell where the real crossing was."], [14.38, 51.57, "Spremberg", "The next goal: the bridges over the Spree."], [13.90, 51.94, "Lübben", "Here Stalin's dividing line between the two marshals ended.", "left"]] },

    { phase: "oder", day: "Apr 19", date: "April 18–19, 1945", title: "The Oder front breaks", view: [13.35, 51.45, 15.05, 52.95], front: "d19", old: "d15",
      arrows: [[[[14.35, 52.58], [14.16, 52.58], [13.98, 52.60]], "su"], [[[14.36, 52.70], [14.18, 52.73], [14.02, 52.75]], "su"], [[[14.68, 51.72], [14.35, 51.70], [13.98, 51.77]], "su"]],
      ge: "After four days the Ninth Army is torn into three parts. Weidling's corps falls back toward Berlin. Busse's other troops stay on the Oder because Hitler forbids a retreat.",
      su: "Zhukov breaks the third line at Müncheberg and Wriezen on April 19. The way to Berlin is open. It has cost perhaps 30,000 Soviet dead in four days. Estimates go from 10,000 to more than 30,000.",
      chGe: "About 12,000 dead at Seelow and no second army behind the first one.", chSu: "At least 700 tanks are lost at Seelow. The attack is two days behind plan.",
      marks: [[14.14, 52.504, "Müncheberg", "Falls on April 19."], [14.133, 52.717, "Wriezen", "Falls on April 19."], [14.02, 51.80, "Konev's tanks", "They are over the Spree and face almost no one.", "left"]] },

    { phase: "ring", day: "Apr 20–22", date: "April 20–22, 1945", title: "Two arms around Berlin", view: [12.55, 51.55, 14.95, 53.45], front: "d22", old: "d19",
      arrows: [[[[13.98, 52.68], [13.62, 52.70], [13.32, 52.68]], "su"], [[[13.98, 52.56], [13.72, 52.54], [13.54, 52.53]], "su"], [[[13.95, 51.80], [13.62, 52.00], [13.44, 52.28], [13.38, 52.37]], "su"], [[[13.75, 51.84], [13.25, 52.02], [13.05, 52.22]], "su"], [[[14.66, 53.26], [14.44, 53.26]], "su"], [[[14.14, 52.86], [13.70, 52.86], [13.36, 52.84]], "pl"]],
      ge: "On April 20, Hitler's 56th birthday, Nazi leaders congratulate him in the bunker. Then most of them leave the city. Soviet shells begin to fall on Berlin. Army headquarters at Zossen has to flee.",
      su: "Zhukov's tanks drive around the north of Berlin. Konev's tanks race up from the south and reach the Teltow Canal. In the north Rokossovsky crosses the Oder, so no help can come from there.",
      chGe: "The Ninth Army is about to be cut off, but it still may not retreat.", chSu: "The tanks get far ahead of infantry and fuel. In towns and forests they are easy targets.",
      decide: { q: "You are General Busse of the Ninth Army. Your orders are to stay on the Oder. What do you do?", options: [["Obey and hold the Oder", "Busse stayed too long. On April 24 his army was surrounded."], ["Go to Berlin and defend it", "Hitler wanted this later. Most of Busse's officers thought it was pointless."], ["Break out to the west", "He tried this from April 25 on, together with many civilians. About 25,000 to 30,000 soldiers got through."]] },
      marks: [[13.475, 52.195, "Zossen", "Army headquarters is taken on April 21."], [13.52, 52.55, "The city limits", "Zhukov's troops enter the eastern suburbs on April 21–22."], [14.42, 53.24, "Rokossovsky", "He crosses the Oder on April 20.", "left"], [13.26, 52.40, "Teltow Canal", "Konev's tanks arrive on April 22.", "left"]] },

    { phase: "ring", day: "Apr 22", date: "Sunday, April 22, 1945", title: "Hitler's last hopes", view: [11.9, 51.75, 14.75, 53.15], front: "d22",
      arrows: [[[[13.80, 52.86], [13.78, 52.74], [13.74, 52.62]], "ge", true], [[[12.45, 52.16], [12.72, 52.24], [13.02, 52.34]], "ge", true], [[[14.0, 52.22], [13.72, 52.24], [13.5, 52.30]], "ge", true]],
      ge: "Hitler waits for SS General Steiner to attack from the north. In the afternoon he learns that the attack never started. He shouts at his generals and says for the first time that the war is lost. He will stay in Berlin. Then he takes up a new idea: the Twelfth Army under Wenck is to turn around and save the city.",
      su: "The Soviet armies keep going on all sides. They know little about these plans, and the plans do not slow them down.",
      we: "The Twelfth Army leaves the Elbe. The Americans on the other bank do not follow.",
      chT: "Why the plans failed", chGe: "On Hitler's map Steiner had a whole army. In fact he had a few thousand men with few heavy weapons.", chSu: "Long supply lines and tired troops. But they have reserves, and the Germans have none.",
      marks: [[13.80, 52.87, "Steiner", "He was told to attack with troops that did not exist."], [12.48, 52.15, "Wenck's Twelfth Army", "It faced the Americans. Now it turns east.", "left"], [14.05, 52.20, "Busse's Ninth Army", "It is to meet Wenck south of Berlin."]] },

    { phase: "ring", day: "Apr 25", date: "April 24–25, 1945", title: "Berlin is surrounded", view: [12.5, 51.9, 14.5, 52.95], front: "d25", old: "d22",
      arrows: [[[[13.18, 52.66], [12.98, 52.60], [12.88, 52.51]], "su"], [[[13.05, 52.26], [12.84, 52.34], [12.82, 52.45]], "su"], [[[13.72, 52.44], [13.63, 52.41]], "su"], [[[13.42, 52.30], [13.54, 52.37]], "su"]],
      ge: "Two large groups are trapped: Berlin with about 90,000 defenders and more than two million civilians, and the Ninth Army with about 80,000 men in the forests near Halbe. On April 23 General Weidling takes command of the city. The day before, Hitler had wanted him shot for retreating.",
      su: "On April 24 Zhukov's and Konev's troops meet in the southeast, at Bohnsdorf. On April 25 they meet again at Ketzin, west of Berlin. The ring is closed.",
      chGe: "No supplies come in except a few by plane. In the city there is no electricity in many places and little water.", chSu: "The ring has to be held in two directions: against those inside and against any help from outside.",
      marks: [[12.845, 52.478, "Ketzin", "The ring closes here on April 25."], [13.573, 52.394, "Bohnsdorf", "The two Soviet fronts first meet here on April 24."], [13.88, 52.19, "The Ninth Army", "About 80,000 soldiers and many refugees are trapped."]] },

    { phase: "ring", day: "Apr 25", date: "Wednesday, April 25, 1945", title: "Americans meet Soviets", view: [11.95, 50.98, 14.3, 52.1], front: "d25",
      arrows: [[[[12.74, 51.38], [12.88, 51.47], [12.985, 51.545]], "us"], [[[13.55, 51.50], [13.30, 51.53], [13.05, 51.56]], "su"]],
      ge: "Germany is cut in two. Orders from Berlin can hardly reach the south any more.",
      su: "Units of Konev's 5th Guards Army have reached the Elbe two days earlier. They wait on the east bank.",
      we: "Patrols of the 69th Infantry Division cross the land between the Mulde and the Elbe. Near Strehla, and then at Torgau, they meet Soviet soldiers. They hug, share food and drink, and promise each other never to forget this day.",
      chGe: "Soldiers and civilians try to get to the American side, because they fear the Soviets.", chSu: "No one wants American and Soviet troops to shoot at each other by mistake. So both sides have agreed on signals and on rivers as stop lines.",
      marks: [[13.008, 51.561, "Torgau", "The famous handshake on the broken bridge."], [13.225, 51.355, "Strehla", "The first meeting, a few hours earlier."], [12.62, 51.46, "The Mulde", "The main American line stays here.", "left"]] },

    { phase: "city", day: "Apr 24–26", date: "April 24–26, 1945", title: "Street by street", view: [13.10, 52.375, 13.64, 52.615], front: "d26", old: "d25",
      arrows: [[[[13.50, 52.445], [13.44, 52.458], [13.405, 52.474]], "su"], [[[13.500, 52.512], [13.455, 52.512]], "su"], [[[13.300, 52.408], [13.300, 52.440], [13.308, 52.466]], "su"], [[[13.36, 52.580], [13.358, 52.556]], "su"], [[[13.24, 52.590], [13.252, 52.560]], "su"]],
      ge: "Small groups hide in cellars and upper floors. They let the first tanks pass and hit them from the side with Panzerfausts. Streets are blocked with streetcars full of stones.",
      su: "On April 24, 3,000 guns open the way over the Teltow Canal. By April 26 eight armies attack the S-Bahn ring. Tanks drive along the sides of the street, infantry searches every house, and heavy guns fire straight into strongpoints.",
      chGe: "Anti-aircraft guns and old rifles must replace artillery. Roving SS squads hang men who try to go home.", chSu: "Tanks without infantry burn. Rubble blocks the streets, and Zhukov's and Konev's troops sometimes shell each other.",
      decide: { q: "You lead a Soviet assault group. A machine gun in a corner house blocks the street. What do you do?", options: [["Run across the street", "The street was the most dangerous place. Soldiers learned that quickly."], ["Go through the walls of the houses next door", "This was common. Engineers blew holes from house to house, so the group never had to step outside."], ["Call a heavy gun to fire at the house", "Also common. Big howitzers shot straight at buildings from a short distance. Civilians in the cellars often died too."]] },
      marks: [[13.402, 52.4735, "Tempelhof Airport", "Attacked on April 26."], [13.335, 52.435, "Teltow Canal", "Crossed on April 24 behind a massive bombardment."], [13.472, 52.487, "Treptow", "Here Berzarin's men crossed the Spree."], [13.240, 52.515, "Olympic Stadium", "Hitler Youth are sent to hold this area."]] },

    { phase: "city", day: "Apr 28", date: "April 26–29, 1945", title: "The rescue fails", view: [12.3, 51.85, 14.15, 52.75], front: "d28", old: "d25",
      arrows: [[[[12.62, 52.20], [12.78, 52.26], [12.93, 52.305]], "ge"], [[[13.82, 52.10], [13.60, 52.10], [13.36, 52.13]], "ge"], [[[13.22, 52.25], [13.05, 52.28]], "su"]],
      ge: "Wenck's young soldiers attack near Beelitz and get to Ferch, about 20 miles from the city center. They can go no farther. Wenck wants to save people, not Hitler: he holds the door open for the Ninth Army. Busse's men fight through the forest from Halbe in terrible conditions.",
      su: "Konev keeps most of his armies south of Berlin. They block the forest roads and attack the pocket from all sides and from the air.",
      chGe: "Almost no fuel, food or ammunition. Thousands of civilians walk with the soldiers.", chSu: "In the dense forest planes and guns are hard to aim. Small groups slip through at night.",
      marks: [[12.93, 52.313, "Ferch", "The farthest point of Wenck's attack.", "left"], [13.70, 52.107, "Halbe", "Tens of thousands die in and around this village."], [13.03, 52.40, "Potsdam", "Part of its garrison escapes to Wenck over the lakes."]] },

    { phase: "city", day: "Apr 28–29", date: "April 27–29, 1945", title: "The long pocket", view: [13.165, 52.468, 13.465, 52.566], front: "d28", old: "d26",
      arrows: [[[[13.348, 52.542], [13.353, 52.532], [13.3665, 52.5235]], "su"], [[[13.392, 52.486], [13.389, 52.494], [13.383, 52.502]], "su"], [[[13.446, 52.514], [13.424, 52.5165]], "su"], [[[13.312, 52.478], [13.318, 52.489], [13.322, 52.498]], "su"]],
      ge: "The defenders hold a strip about 10 miles long and only one to three miles wide. In the night of April 28 to 29 Hitler marries Eva Braun and dictates his last will. He asks again and again where Wenck is.",
      su: "Chuikov's men cross the Landwehr Canal in the south. In the north the 3rd Shock Army reaches the Moltke Bridge and gets across at night. Chuikov's army also moves in front of Konev's tanks. Konev has to turn west: the center belongs to Zhukov.",
      chGe: "Weidling reports that the ammunition will be gone by April 30. Hitler still forbids surrender.", chSu: "The Reichstag is only 600 yards from the bridge, but each of those yards is under fire.",
      decide: { q: "You are General Weidling. You have shells for two more days. What do you do?", options: [["Surrender the city now", "It would have saved thousands of lives. But Hitler had forbidden it, and men were executed for less."], ["Break out to the west", "Weidling brought Hitler a plan for this. Hitler said no."], ["Fight on until Hitler decides", "This is what happened. The fighting went on for three more days."]] },
      marks: [[13.3685, 52.5217, "Moltke Bridge", "Crossed in the night of April 28–29."], [13.3915, 52.4978, "Landwehr Canal", "The last water barrier in the south."], [13.337, 52.5108, "Zoo flak tower", "Its guns cover the whole Tiergarten."], [13.413, 52.5219, "Alexanderplatz", "The eastern end of the pocket."]] },

    { phase: "end", day: "Apr 30", date: "Monday, April 30, 1945", title: "The Reichstag", view: [13.352, 52.503, 13.400, 52.5265], front: "d30", old: "d28",
      arrows: [[[[13.3683, 52.5222], [13.3697, 52.5208]], "su"], [[[13.3708, 52.5198], [13.3728, 52.5190], [13.3748, 52.5187]], "su"], [[[13.386, 52.5035], [13.385, 52.5062]], "su"]],
      ge: "About 1,000 men, SS, sailors and Hitler Youth, hold the Reichstag and the ground in front of it. The guns on the Zoo tower fire across the park. In the afternoon Hitler kills himself in his bunker. The soldiers in the city are not told.",
      su: "The first attack at 6 a.m. fails. Ninety guns fire at the building. At dusk soldiers of the 150th and 171st Divisions break in. They fight through dark halls and staircases. Late in the evening one group reaches the roof with a red flag.",
      chGe: "No help from outside and hardly any ammunition.", chSu: "A flooded construction pit, mines and open ground lie before the building. Stalin wants the flag up for May 1. Officers report success hours too early, and so they have to attack again at once.",
      marks: [[13.3762, 52.5186, "The Reichstag", "Fighting inside goes on until May 2."], [13.3700, 52.5200, "Ministry of the Interior", "Cleared in the early morning. The attack starts from here.", "left"], [13.3814, 52.5125, "Hitler's bunker", "Hitler dies here at about 3:30 p.m."], [13.3836, 52.5071, "Gestapo headquarters", "The attack from the south reaches this area."]] },

    { phase: "end", day: "May 1", date: "Tuesday, May 1, 1945", title: "Talks and breakouts", view: [13.172, 52.478, 13.435, 52.560], front: "m01", old: "d30",
      arrows: [[[[13.386, 52.517], [13.388, 52.5225], [13.391, 52.533], [13.397, 52.546]], "ge", true], [[[13.300, 52.508], [13.250, 52.513], [13.212, 52.531], [13.180, 52.541]], "ge", true], [[[13.330, 52.5265], [13.333, 52.5185]], "pl"], [[[13.362, 52.500], [13.360, 52.507]], "su"]],
      ge: "Before dawn General Krebs crosses the line and asks for a truce. He brings the news that Hitler is dead. The new chancellor, Goebbels, refuses an unconditional surrender and kills himself that evening. At night thousands of soldiers and civilians try to break out to the north and west.",
      su: "Chuikov talks with Krebs for hours. Stalin wants unconditional surrender only. In the evening the guns start again. Polish infantry fights next to Soviet tanks in Charlottenburg.",
      chGe: "Some want to surrender and some want to fight to the end. SS squads still shoot people who hang out white flags.", chSu: "No one wants to be the last to die in this war. But orders are to finish the battle.",
      marks: [[13.3836, 52.4826, "Chuikov's command post", "Krebs comes here at about 4 a.m."], [13.3881, 52.5222, "Weidendammer Bridge", "The breakout to the north mostly fails.", "right"], [13.2065, 52.5345, "Charlotten Bridge", "Thousands push across to the west under fire.", "right"], [13.3215, 52.5125, "Technical University", "Taken by Polish troops.", "left"]] },

    { phase: "end", day: "May 2", date: "Wednesday, May 2, 1945", title: "Berlin surrenders", view: [13.07, 52.36, 13.72, 52.65], front: "m02", old: "m01",
      arrows: [],
      ge: "At about 6 a.m. General Weidling gives himself up. He writes an order: \"On April 30 the Führer took his own life. … I order an immediate end to all resistance.\" Loudspeaker trucks carry it through the streets. In the afternoon the guns fall silent.",
      su: "In 17 days the Soviet and Polish armies have lost about 80,000 dead in the whole operation. In Berlin they set up field kitchens for the people. But many soldiers also rob civilians and rape women and girls. Commanders punish some of them, but many crimes go unpunished.",
      chT: "After the fighting", chGe: "There is little water, food, gas or light. Women clear the rubble by hand, brick by brick.", chSu: "More than two million people must be fed in a ruined city. General Berzarin becomes the first Soviet city commander.",
      marks: [[13.3836, 52.4826, "The surrender order", "Weidling signs it in this house in Tempelhof."], [13.3762, 52.5186, "The flag photo", "Yevgeny Khaldei takes his famous staged picture on this day."], [13.540, 52.486, "Karlshorst", "Germany signs the final surrender here on the night of May 8–9."]] },

    { phase: "end", day: "May 2–8", date: "May 2–8, 1945", title: "The war in Europe ends", view: [11.15, 50.96, 14.9, 53.1], front: "m07", old: "m01",
      arrows: [[[[12.95, 52.28], [12.55, 52.38], [12.02, 52.54]], "ge"], [[[12.9, 53.45], [12.2, 53.45], [11.62, 53.42]], "ge"]],
      ge: "Wenck's army and the rest of the Ninth cross the Elbe near Tangermünde from May 5 to 7 and surrender to the Americans. With them come many refugees. Germany signs an unconditional surrender in Reims on May 7 and again in Berlin on the night of May 8.",
      su: "Soviet troops reach the Elbe and the Baltic coast and meet the Western Allies along a long line. In the south Konev's armies turn toward Dresden and Prague.",
      we: "The Americans let soldiers over the Elbe. At first they do not want to take civilians, but many get across anyway. In July American, British and French troops move into their zones of Berlin.",
      chT: "What comes next", chGe: "Millions are homeless, prisoners or refugees. Germany is occupied and divided into four zones.", chSu: "Former partners soon no longer trust each other. Berlin becomes the center of the Cold War.",
      marks: [[11.975, 52.543, "Tangermünde", "Soldiers and refugees climb across the broken bridge."], [13.40, 52.52, "Berlin", "Divided into four zones from July 1945."], [13.55, 51.10, "The south", "The last German army group gives up between May 8 and 11."]] },
  ];

  return { SIDES, LAYERS, PRESETS, VIEWS, COMPARE, LABELS, FEATURES, PLANMAPS, PHASES, STEPS };
})();
