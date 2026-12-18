/* Operation Barbarossa, June – December 1941: map data (fronts, pockets, plans, arrows, cities).
   All coordinates are [longitude, latitude].

   FRONT LINES
   Each snapshot is the approximate front on its date, drawn from the north (Baltic Sea or Gulf of Finland)
   to the south (Black Sea). Parts of a line that lie at sea are hidden by clipping to the land.
   The land of the Soviet Union (June 1941 borders) WEST of the line was held by Germany and its allies.
   The app closes each line into an area with the corner points in BB_CLOSE.
   Lines are simplified from the West Point Atlas of the Second World War, D. Glantz, "Barbarossa" (2001),
   and the German and Soviet official histories. They are accurate to tens of kilometres at best, and between
   two dates the map shows the last line drawn. In fast-moving weeks there was often no continuous front.
*/
(function () {
  "use strict";

  // shared pieces of the front lines
  const BALTIC_SW = [[21.0, 57.7], [22.3, 57.82]];                         // west of Saaremaa, through the Irbe Strait
  const MOON_SOUND = [[23.3, 58.3], [23.45, 58.5], [23.35, 58.8], [23.4, 59.2]]; // between the Estonian islands and the mainland
  const GULF = [[25.0, 59.7], [27.5, 59.75]];                               // Gulf of Finland
  // Leningrad from September 1941: the Oranienbaum bridgehead, the city's southern edge, the Neva, Shlisselburg
  const LENINGRAD = [[28.9, 60.0], [29.12, 59.86], [29.3, 59.73], [29.6, 59.74], [29.82, 59.85], [29.88, 59.93], [30.02, 59.93],
    [30.06, 59.85], [30.25, 59.79], [30.45, 59.72], [30.62, 59.71], [30.85, 59.8], [31.0, 59.9], [31.05, 59.95], [31.12, 60.03],
    [31.3, 59.97], [31.45, 59.8]];
  // Volkhov River - Novgorod - Lake Ilmen - Staraya Russa - Demyansk - Lake Seliger (from September)
  const ILMEN = [[31.75, 59.1], [31.5, 58.7], [31.42, 58.55], [31.3, 58.33], [31.7, 58.1], [32.0, 57.9], [32.6, 57.78], [32.85, 57.55], [33.0, 57.15]];
  // Sevastopol perimeter (held by the Soviets from October 1941 to July 1942), drawn from the sea and back
  const SEVASTOPOL = [[34.0, 44.38], [33.62, 44.47], [33.76, 44.53], [33.86, 44.64], [33.76, 44.74], [33.55, 44.81], [33.35, 44.85]];
  const WEST_CRIMEA_SEA = [[32.5, 45.3], [31.5, 45.8], [30.5, 45.5]];
  // Odessa perimeter (besieged 8 August – 16 October 1941)
  const ODESSA = [[31.5, 46.5], [31.2, 46.63], [30.95, 46.79], [30.6, 46.76], [30.35, 46.56], [30.3, 46.35], [30.5, 45.5]];
  // Mius River front after the retreat from Rostov (from 2 December)
  const MIUS = [[37.4, 49.25], [37.7, 48.85], [38.05, 48.55], [38.55, 48.15], [38.9, 47.85], [38.95, 47.55], [39.0, 47.27], [38.9, 47.12]];

  window.BB_CLOSE = [[26.0, 42.0], [12.0, 42.0], [12.0, 61.5], [20.0, 61.5]];

  window.BB_FRONTS = [
    { date: "1941-06-22", label: "The invasion begins", line: null,
      note: "At dawn about 3.8 million German and allied soldiers attack along the whole border, from the Baltic Sea to the Black Sea. Romania's armies and Finland join in over the following days. The red line is the Soviet border of June 1941." },
    { date: "1941-07-01", label: "The border battles",
      note: "In nine days the panzers drive 300–450 km. Army Group Centre has trapped most of the Soviet Western Front around Białystok and Minsk (taken 28 June). Army Group North has crossed the Dvina; Army Group South is through the tank battle at Brody–Dubno and has taken Lvov.",
      line: BALTIC_SW.concat([[23.3, 57.5], [24.05, 57.05], [24.4, 56.85], [25.0, 56.65], [25.6, 56.35], [26.2, 56.05], [26.75, 56.0], [26.85, 55.8],
        [27.4, 55.6], [27.75, 55.25], [28.0, 54.95], [28.35, 54.6], [28.55, 54.25], [28.65, 53.8], [29.0, 53.4], [29.35, 53.15], [29.0, 52.75],
        [28.2, 52.55], [27.3, 52.35], [26.4, 52.25], [25.6, 51.95], [25.6, 51.4], [26.0, 50.95], [26.4, 50.65], [26.3, 50.3], [25.85, 50.05],
        [25.4, 49.85], [24.9, 49.7], [24.5, 49.55], [24.0, 49.45], [23.6, 49.4], [23.2, 49.25], [22.8, 49.05], [22.5, 48.6]]) },
    { date: "1941-07-10", label: "Through the Stalin Line",
      note: "Pskov falls on 9 July. Army Group Centre crosses the Dnieper and takes Vitebsk; the battle for Smolensk begins. In Ukraine, German tanks are 15 km from Kiev. On 2 July Romanian and German armies attacked from Romania into Soviet Moldavia (Bessarabia).",
      line: BALTIC_SW.concat([[23.6, 58.2], [24.4, 58.4], [25.0, 58.5], [25.6, 58.35], [26.3, 58.15], [27.0, 58.0], [27.6, 58.0], [28.2, 57.85],
        [28.7, 57.75], [29.0, 57.4], [29.0, 57.0], [29.0, 56.5], [28.85, 56.1], [28.6, 55.75], [29.4, 55.55], [30.2, 55.35], [30.4, 55.0],
        [30.3, 54.6], [30.1, 54.2], [30.0, 53.95], [30.0, 53.5], [30.0, 53.0], [29.6, 52.6], [29.0, 52.2], [28.3, 51.9], [27.6, 51.6], [27.6, 51.0],
        [28.1, 50.7], [28.5, 50.45], [28.9, 50.2], [29.2, 49.95], [28.8, 49.6], [27.8, 49.25], [27.0, 48.95], [26.4, 48.7], [27.2, 48.4],
        [27.5, 48.1], [27.9, 47.8], [28.0, 47.4], [27.9, 47.1], [28.1, 46.7], [28.2, 46.0], [28.2, 45.45], [28.6, 45.2]]) },
    { date: "1941-07-20", label: "Smolensk and the road to Kiev",
      note: "Smolensk falls on 16 July, but Soviet armies trapped north of the city fight on and keep a narrow escape route open. Mogilev holds out behind German lines. In the north, the Luga River line and a counterattack at Soltsy slow Army Group North. Romanian troops take Kishinev on 16 July.",
      line: BALTIC_SW.concat([[23.6, 58.2], [24.4, 58.45], [25.3, 58.6], [26.3, 58.55], [26.9, 58.45], [27.4, 58.5], [27.9, 58.95], [28.4, 59.0],
        [28.8, 59.25], [29.1, 59.2], [29.3, 59.05], [29.5, 58.85], [29.6, 58.55], [29.9, 58.3], [30.25, 58.15], [30.3, 57.85], [30.0, 57.4],
        [29.8, 57.0], [30.3, 56.5], [30.4, 56.1], [30.9, 55.6], [31.5, 55.6], [32.2, 55.5], [32.7, 55.3], [32.9, 55.05], [33.1, 54.8], [33.3, 54.6],
        [33.0, 54.3], [32.5, 54.1], [31.8, 53.9], [31.4, 53.5], [30.4, 53.3], [30.1, 53.1], [30.0, 52.8], [29.4, 52.6], [28.8, 52.2], [28.0, 51.8],
        [27.7, 51.3], [28.2, 50.75], [28.9, 50.55], [29.9, 50.55], [30.2, 50.45], [30.0, 50.1], [30.2, 49.85], [30.4, 49.4], [29.6, 49.2],
        [28.7, 49.15], [28.4, 48.8], [28.0, 48.5], [28.4, 48.2], [28.9, 47.6], [29.15, 47.1], [28.8, 46.5], [28.6, 46.0], [28.4, 45.5], [28.3, 45.2]]) },
    { date: "1941-08-10", label: "Uman, Estonia and the pause in the centre",
      note: "Two Soviet armies have been destroyed in the Uman pocket (surrendered 8 August), and German tanks race towards the Dnieper bend and the Black Sea. Germans reach the Gulf of Finland at Kunda on 7 August, cutting Estonia in two. Army Group Centre waits for supplies while Hitler argues with his generals about where to attack next.",
      line: BALTIC_SW.concat([[23.4, 58.3], [23.6, 58.6], [24.4, 58.95], [25.0, 59.1], [25.6, 59.25], [26.0, 59.45], [26.4, 59.62], [26.55, 59.45],
        [27.2, 59.3], [27.4, 59.0], [28.0, 58.9], [28.5, 59.15], [28.9, 59.3], [29.2, 59.25], [29.5, 58.9], [29.7, 58.6], [30.2, 58.45], [30.6, 58.25],
        [31.0, 58.1], [31.35, 57.95], [31.55, 57.9], [31.3, 57.4], [30.8, 56.7], [30.7, 56.3], [31.1, 55.9], [31.9, 55.75], [32.4, 55.55], [32.8, 55.3],
        [33.0, 55.05], [33.2, 54.8], [33.5, 54.65], [33.4, 54.45], [33.0, 54.2], [33.2, 53.9], [32.8, 53.5], [32.2, 53.2], [31.6, 52.9], [30.6, 52.8],
        [30.1, 52.6], [29.8, 52.4], [29.0, 51.9], [28.6, 51.4], [28.3, 50.9], [29.0, 50.6], [29.9, 50.55], [30.2, 50.4], [30.5, 50.2], [31.0, 49.8],
        [31.8, 49.6], [32.1, 49.4], [32.5, 49.2], [32.8, 48.7], [33.6, 48.3], [33.4, 47.8], [32.9, 47.4], [32.3, 47.1], [31.6, 46.8], [31.0, 46.9],
        [30.6, 46.7], [30.2, 46.4], [30.4, 46.0], [30.5, 45.0]]) },
    { date: "1941-08-31", label: "Novgorod, Tallinn and the Dnieper",
      note: "Army Group North takes Novgorod (19 August) and cuts the Moscow–Leningrad railway. Tallinn falls on 28 August; the Finns retake Vyborg on 29 August. Odessa is surrounded. In the south the Germans hold the Dnieper's west bank from Kiev to the sea, while Guderian's panzers swing south behind Kiev.",
      line: BALTIC_SW.concat(MOON_SOUND, GULF, [[28.4, 59.75], [28.5, 59.6], [28.8, 59.45], [29.3, 59.35], [29.8, 59.4], [30.0, 59.55], [30.3, 59.45],
        [30.8, 59.55], [31.0, 59.75], [31.2, 59.75], [31.6, 59.6], [31.8, 59.3], [31.75, 59.1], [31.4, 58.6], [31.3, 58.35], [31.7, 58.1],
        [31.8, 57.9], [31.9, 57.5], [31.6, 57.0], [31.5, 56.5], [31.9, 56.4], [32.4, 56.0], [32.4, 55.6], [32.7, 55.35], [32.9, 55.05], [33.1, 54.8],
        [33.5, 54.6], [33.4, 54.4], [33.0, 54.2], [33.3, 53.9], [33.4, 53.5], [33.5, 53.0], [33.4, 52.4], [33.3, 51.95], [33.0, 51.85], [32.4, 51.7],
        [31.6, 51.6], [31.0, 51.4], [30.6, 51.3], [30.55, 50.95], [30.3, 50.6], [30.25, 50.4], [30.6, 50.1], [30.8, 50.0], [31.5, 49.7],
        [32.1, 49.45], [33.3, 49.0], [34.0, 48.9], [34.9, 48.5], [35.1, 48.3], [35.0, 47.7], [34.4, 47.5], [34.0, 47.3], [33.4, 46.9], [32.7, 46.65],
        [32.3, 46.45]], ODESSA) },
    { date: "1941-09-20", label: "Leningrad besieged, Kiev encircled",
      note: "Shlisselburg falls on 8 September: Leningrad is cut off by land, and the Finns close in from the north. On 16 September the panzers of Guderian and Kleist meet at Lokhvitsa, 200 km east of Kiev, trapping four Soviet armies. Kiev falls on 19 September. In the south the Germans reach the Perekop Isthmus, the gateway to Crimea.",
      line: BALTIC_SW.concat(MOON_SOUND, GULF, LENINGRAD, [[31.6, 59.5], [31.8, 59.4]], ILMEN, [[32.4, 57.2], [32.0, 56.9], [31.7, 56.5],
        [31.9, 56.2], [32.3, 55.8], [32.5, 55.4], [32.9, 55.05], [33.2, 54.75], [32.95, 54.5], [33.2, 54.1], [33.35, 53.8], [33.6, 53.3], [33.7, 52.9],
        [33.9, 52.4], [34.1, 51.9], [34.2, 51.4], [34.1, 50.9], [34.3, 50.5], [34.6, 50.15], [34.8, 49.9], [34.9, 49.4], [34.8, 49.0], [35.0, 48.7],
        [35.2, 48.4], [35.1, 48.2], [35.0, 47.9], [34.5, 47.55], [34.6, 47.1], [34.9, 46.75], [34.6, 46.3], [34.0, 46.2], [33.7, 46.15], [33.3, 46.0],
        [32.0, 46.25]], ODESSA) },
    { date: "1941-10-10", label: "Operation Typhoon: Vyazma and Bryansk",
      note: "The attack on Moscow began on 30 September – 2 October. In a week the panzers encircle three Soviet fronts' worth of armies at Vyazma and Bryansk, and take Orel and Bryansk. The road to Moscow is almost open. The first snow falls on 7 October; then the autumn rains turn the roads to mud. In the south the Germans reach the Sea of Azov.",
      line: BALTIC_SW.concat([[21.5, 58.6], [22.55, 58.68], [23.0, 58.6], [23.4, 58.85], [23.4, 59.2]], GULF, LENINGRAD, [[31.6, 59.5], [31.8, 59.4]], ILMEN,
        [[32.6, 57.0], [32.8, 56.5], [33.4, 56.2], [34.0, 55.9], [34.6, 55.6], [35.0, 55.3], [35.3, 55.1], [35.4, 54.8], [35.7, 54.6], [36.0, 54.4],
        [36.0, 54.0], [36.2, 53.5], [36.6, 53.25], [36.6, 52.8], [36.3, 52.4], [35.6, 51.9], [35.2, 51.4], [35.0, 50.9], [35.4, 50.4], [35.3, 50.0],
        [35.4, 49.6], [35.7, 49.2], [36.0, 48.8], [36.6, 48.4], [37.2, 47.8], [37.5, 47.3], [37.8, 47.2], [37.8, 47.0], [35.6, 45.9], [35.0, 46.3],
        [34.45, 46.1], [33.95, 46.0], [33.6, 46.0], [33.4, 45.95], [32.0, 46.25]], ODESSA) },
    { date: "1941-11-05", label: "Mud, and a pause before Moscow",
      note: "Kalinin (14 October), Mozhaisk and Kaluga have fallen, but the mud season and fierce Soviet resistance stop the Germans 70–100 km from Moscow. Tula holds out. In the south the Germans have taken Kharkov (24 October) and the Donbas, and broken into Crimea; Sevastopol is under siege. Odessa was evacuated by sea on 16 October.",
      line: [[24.0, 59.75], [27.5, 59.75]].concat(LENINGRAD, [[31.6, 59.55], [31.9, 59.45], [32.5, 59.5], [33.2, 59.45], [33.3, 59.25], [33.0, 59.1],
        [32.6, 58.9], [32.2, 58.75]], ILMEN.slice(1), [[34.0, 56.9], [34.8, 56.85], [35.4, 57.0], [35.8, 56.95], [36.1, 56.85], [36.4, 56.7],
        [36.3, 56.45], [36.2, 56.2], [36.2, 56.0], [36.2, 55.75], [36.45, 55.55], [36.7, 55.4], [36.75, 55.2], [36.9, 55.0], [37.15, 54.75],
        [37.05, 54.55], [37.3, 54.3], [37.55, 54.15], [37.62, 54.1], [37.7, 53.95], [37.8, 53.7], [37.5, 53.3], [37.4, 52.9], [37.6, 52.4],
        [37.2, 51.9], [36.7, 51.8], [36.9, 51.4], [36.8, 50.9], [36.75, 50.55], [37.0, 50.2], [37.1, 49.7], [37.3, 49.2], [37.6, 48.8], [38.0, 48.5],
        [38.6, 48.1], [38.9, 47.8], [39.0, 47.5], [39.2, 47.3], [39.3, 47.15], [37.0, 46.0], [35.6, 45.65], [35.45, 45.4], [35.55, 45.1],
        [35.45, 44.95], [34.6, 44.5]], SEVASTOPOL, WEST_CRIMEA_SEA) },
    { date: "1941-12-04", label: "The high-water mark",
      note: "In the November offensive the Germans come within about 30 km of the Kremlin, at Krasnaya Polyana and the Moscow–Volga Canal, and nearly surround Tula. In the north they take Tikhvin (8 November) to cut Leningrad's last railway. In the south they took Rostov on 21 November but were driven out on 29 November – the first major German retreat of the war. Temperatures fall below −30 °C.",
      line: [[24.0, 59.75], [27.5, 59.75]].concat(LENINGRAD, [[31.9, 59.8], [32.1, 59.7], [32.6, 59.55], [33.2, 59.7], [33.5, 59.76], [33.85, 59.6],
        [33.6, 59.4], [33.2, 59.25], [32.7, 59.0], [32.1, 58.95], [31.8, 58.9]], ILMEN.slice(2), [[34.0, 56.9], [34.8, 56.85], [35.4, 56.95],
        [35.8, 56.95], [36.1, 56.85], [36.4, 56.75], [36.9, 56.6], [37.3, 56.45], [37.5, 56.3], [37.5, 56.1], [37.45, 55.98], [37.25, 55.95],
        [37.0, 55.85], [36.9, 55.75], [36.8, 55.55], [36.75, 55.4], [36.65, 55.2], [36.85, 54.95], [37.1, 54.75], [37.05, 54.5], [37.35, 54.35],
        [37.5, 54.22], [37.55, 54.1], [37.75, 54.05], [37.85, 54.25], [37.72, 54.38], [38.0, 54.6], [38.15, 54.76], [38.4, 54.55], [38.95, 54.25],
        [39.05, 53.95], [38.6, 53.75], [38.45, 53.45], [38.3, 53.1], [38.6, 52.6], [38.1, 52.2], [37.6, 51.85], [37.4, 51.3], [37.2, 50.8],
        [37.2, 50.3], [37.3, 49.7]], MIUS, [[37.5, 46.2], [36.6, 45.35], [35.5, 44.6]], SEVASTOPOL, WEST_CRIMEA_SEA) },
    { date: "1941-12-31", label: "The Red Army strikes back",
      note: "The Soviet counteroffensive that began on 5–6 December has driven Army Group Centre back 100–250 km. Kalinin (16 December), Klin and Kaluga (30 December) are free again, and Tikhvin was retaken on 9 December. Soviet troops have landed at Kerch and Feodosia in Crimea. Moscow is safe; Barbarossa has failed.",
      line: [[24.0, 59.75], [27.5, 59.75]].concat(LENINGRAD, [[31.6, 59.6], [31.9, 59.45], [31.85, 59.25]], ILMEN, [[34.0, 56.9], [34.6, 56.7],
        [35.1, 56.45], [35.3, 56.15], [35.6, 55.95], [35.9, 55.7], [36.1, 55.55], [36.3, 55.35], [36.35, 55.1], [36.2, 54.9], [35.8, 54.55],
        [35.7, 54.3], [35.8, 54.0], [36.1, 53.8], [36.6, 53.45], [37.2, 53.25], [37.5, 52.9], [37.9, 52.6], [38.0, 52.3], [37.7, 51.9], [37.3, 51.4],
        [37.2, 50.8], [37.2, 50.3], [37.3, 49.7]], MIUS, [[37.0, 46.0], [35.3, 45.55], [35.25, 45.25], [35.2, 44.95], [34.5, 44.5]], SEVASTOPOL,
        WEST_CRIMEA_SEA) },
  ];

  // Areas the Finnish army (with German help in the far north) took from the Soviet Union. Each "group" shows
  // only its latest shape. Clipped to the Soviet Union (June 1941), so the parts drawn over Finland do not show.
  window.BB_FINN = [
    { group: "karelia", s: "1941-07-16", ring: [[30.6, 62.4], [31.0, 61.9], [31.35, 61.6], [31.75, 61.45], [32.1, 61.6], [32.0, 62.3], [31.2, 62.6]] },
    { group: "karelia", s: "1941-07-31", ring: [[29.9, 62.1], [30.5, 61.75], [30.9, 61.62], [31.5, 61.45], [32.1, 61.25], [32.5, 61.2], [32.8, 61.6],
      [32.3, 62.5], [30.9, 62.8]] },
    { group: "karelia", s: "1941-08-20", ring: [[28.4, 61.2], [29.3, 61.0], [30.0, 61.1], [30.6, 61.3], [31.5, 61.2], [32.5, 61.2], [32.8, 61.6], [32.3, 62.5],
      [30.0, 62.8], [28.4, 62.0]] },
    { group: "karelia", s: "1941-09-01", ring: [[27.5, 60.3], [29.97, 60.16], [30.25, 60.32], [30.55, 60.5], [31.0, 60.75], [31.6, 61.05], [32.5, 61.2],
      [32.8, 61.6], [32.4, 62.6], [29.0, 63.0], [27.5, 61.5]] },
    { group: "karelia", s: "1941-09-08", ring: [[27.5, 60.3], [29.97, 60.16], [30.25, 60.32], [30.55, 60.5], [31.0, 60.75], [32.6, 60.65], [32.95, 60.5],
      [33.5, 60.75], [34.0, 61.1], [33.9, 61.6], [33.4, 62.0], [33.0, 62.8], [29.0, 63.0], [27.5, 61.5]] },
    { group: "karelia", s: "1941-10-01", ring: [[27.5, 60.3], [29.97, 60.16], [30.25, 60.32], [30.55, 60.5], [31.0, 60.75], [32.6, 60.65], [32.95, 60.5],
      [33.5, 60.75], [34.3, 60.8], [35.4, 61.05], [35.6, 61.4], [34.6, 61.85], [34.4, 62.2], [33.8, 63.0], [32.8, 63.7], [29.5, 63.8], [27.5, 61.5]] },
    { group: "karelia", s: "1941-12-06", ring: [[27.5, 60.3], [29.97, 60.16], [30.25, 60.32], [30.55, 60.5], [31.0, 60.75], [32.6, 60.65], [32.95, 60.5],
      [33.5, 60.75], [34.3, 60.8], [35.4, 61.05], [35.6, 61.4], [35.2, 62.3], [35.2, 62.85], [34.9, 63.2], [34.0, 63.4], [33.0, 63.85], [29.5, 63.9],
      [27.5, 61.5]] },
    { group: "salla", s: "1941-07-08", ring: [[28.6, 66.6], [29.8, 66.55], [30.15, 66.9], [30.3, 67.05], [30.1, 67.3], [29.6, 67.4], [28.6, 67.4]] },
    { group: "kestenga", s: "1941-08-07", ring: [[29.5, 65.6], [30.5, 65.75], [31.8, 65.95], [32.0, 65.8], [31.3, 65.4], [30.2, 65.1], [29.5, 65.2]] },
    { group: "litsa", s: "1941-07-10", ring: [[30.9, 69.6], [31.6, 69.72], [32.1, 69.5], [32.0, 69.1], [31.3, 69.0], [30.8, 69.2]] },
  ];

  // Soviet armies encircled ("pockets") behind the German lines. Shown between s and e.
  window.BB_POCKETS = [
    { name: "Białystok pocket", s: "1941-06-25", e: "1941-07-03", ring: [[23.3, 53.3], [23.9, 53.65], [24.6, 53.55], [24.8, 53.15], [24.3, 52.85], [23.5, 52.95]] },
    { name: "Minsk pocket", s: "1941-06-28", e: "1941-07-09", ring: [[25.8, 53.7], [26.6, 54.0], [27.4, 53.85], [27.5, 53.5], [26.8, 53.25], [25.9, 53.35]] },
    { name: "Mogilev", s: "1941-07-12", e: "1941-07-26", ring: [[30.0, 53.75], [30.05, 54.05], [30.45, 54.1], [30.7, 53.9], [30.5, 53.68]] },
    { name: "Smolensk pocket", s: "1941-07-16", e: "1941-08-05", ring: [[31.0, 54.9], [31.6, 55.25], [32.4, 55.2], [32.8, 55.0], [32.3, 54.75], [31.4, 54.65]] },
    { name: "Uman pocket", s: "1941-08-01", e: "1941-08-08", ring: [[29.9, 48.95], [30.4, 49.05], [30.9, 48.8], [30.85, 48.45], [30.4, 48.3], [29.9, 48.5]] },
    { name: "Kiev pocket", s: "1941-09-15", e: "1941-09-26", ring: [[30.4, 50.7], [31.3, 51.2], [32.3, 50.9], [33.0, 50.4], [32.7, 49.9], [31.9, 49.7], [31.0, 49.9], [30.3, 50.3]] },
    { name: "Vyazma pocket", s: "1941-10-07", e: "1941-10-19", ring: [[33.4, 55.0], [33.6, 55.4], [34.3, 55.35], [34.6, 55.1], [34.2, 54.85], [33.6, 54.8]] },
    { name: "Bryansk pockets", s: "1941-10-07", e: "1941-10-23", ring: [[34.0, 53.4], [34.2, 53.9], [34.8, 53.85], [34.9, 53.5], [34.5, 53.3]] },
    { name: "Bryansk pockets", s: "1941-10-07", e: "1941-10-23", ring: [[33.0, 52.3], [33.1, 52.75], [33.6, 52.8], [33.7, 52.4], [33.3, 52.2]] },
    { name: "Sea of Azov pocket", s: "1941-10-06", e: "1941-10-10", ring: [[35.9, 46.95], [36.1, 47.35], [36.6, 47.3], [36.7, 47.0], [36.3, 46.85]] },
  ];

  // Advances shown as arrows while they happen (s to e) and a little after. side: axis or soviet
  window.BB_ARROWS = [
    { s: "1941-06-22", e: "1941-06-26", side: "axis", sec: "north", pts: [[21.9, 55.1], [24.0, 55.5], [26.4, 55.85]] },
    { s: "1941-06-27", e: "1941-07-14", side: "axis", sec: "north", pts: [[26.6, 55.95], [27.8, 56.9], [28.3, 57.8], [29.0, 58.9]] },
    { s: "1941-07-05", e: "1941-08-07", side: "axis", sec: "north", pts: [[25.0, 57.5], [25.6, 58.4], [26.4, 59.4]] },
    { s: "1941-08-08", e: "1941-09-08", side: "axis", sec: "north", pts: [[29.0, 59.2], [29.8, 59.5], [30.5, 59.75], [31.0, 59.92]] },
    { s: "1941-08-10", e: "1941-08-25", side: "axis", sec: "north", pts: [[30.8, 58.0], [31.3, 58.6], [31.7, 59.15]] },
    { s: "1941-10-16", e: "1941-11-08", side: "axis", sec: "north", pts: [[31.9, 59.4], [32.7, 59.4], [33.55, 59.62]] },
    { s: "1941-06-22", e: "1941-06-28", side: "axis", sec: "center", pts: [[23.0, 54.1], [25.3, 54.7], [27.3, 54.0]] },
    { s: "1941-06-22", e: "1941-06-28", side: "axis", sec: "center", pts: [[23.7, 52.1], [25.5, 52.9], [27.3, 53.8]] },
    { s: "1941-07-02", e: "1941-07-18", side: "axis", sec: "center", pts: [[27.8, 54.6], [30.2, 55.15], [32.6, 55.05]] },
    { s: "1941-07-02", e: "1941-07-19", side: "axis", sec: "center", pts: [[28.8, 53.4], [30.8, 53.6], [32.4, 54.3], [33.1, 54.5]] },
    { s: "1941-08-25", e: "1941-09-16", side: "axis", sec: "center", pts: [[32.8, 53.2], [33.3, 52.0], [33.3, 51.2], [33.25, 50.4]] },
    { s: "1941-09-30", e: "1941-10-14", side: "axis", sec: "center", pts: [[32.5, 55.2], [34.3, 55.45], [35.4, 56.3], [35.9, 56.8]] },
    { s: "1941-10-02", e: "1941-10-18", side: "axis", sec: "center", pts: [[33.0, 54.3], [34.6, 54.9], [36.0, 55.5]] },
    { s: "1941-09-30", e: "1941-10-30", side: "axis", sec: "center", pts: [[33.5, 52.3], [35.0, 52.6], [36.1, 53.0], [37.5, 54.1]] },
    { s: "1941-11-15", e: "1941-12-04", side: "axis", sec: "center", pts: [[35.9, 56.3], [36.7, 56.33], [37.45, 56.05]] },
    { s: "1941-11-18", e: "1941-12-04", side: "axis", sec: "center", pts: [[37.7, 53.7], [38.2, 54.25], [38.15, 54.72]] },
    { s: "1941-06-22", e: "1941-07-11", side: "axis", sec: "south", pts: [[24.2, 50.7], [26.2, 50.6], [28.6, 50.3], [30.0, 50.45]] },
    { s: "1941-07-12", e: "1941-08-02", side: "axis", sec: "south", pts: [[29.6, 50.0], [30.4, 49.3], [30.6, 48.7]] },
    { s: "1941-07-02", e: "1941-08-13", side: "axis", sec: "south", pts: [[27.6, 47.3], [29.2, 46.9], [30.5, 46.7]] },
    { s: "1941-08-03", e: "1941-08-25", side: "axis", sec: "south", pts: [[31.0, 48.7], [32.8, 48.3], [34.8, 48.4]] },
    { s: "1941-09-10", e: "1941-09-16", side: "axis", sec: "south", pts: [[33.4, 48.95], [33.2, 49.6], [33.25, 50.3]] },
    { s: "1941-09-24", e: "1941-11-16", side: "axis", sec: "south", pts: [[33.6, 46.6], [33.8, 46.0], [34.1, 45.1], [33.75, 44.75]] },
    { s: "1941-10-28", e: "1941-11-16", side: "axis", sec: "south", pts: [[34.4, 45.3], [35.3, 45.1], [36.4, 45.35]] },
    { s: "1941-10-01", e: "1941-10-24", side: "axis", sec: "south", pts: [[34.6, 50.1], [36.1, 50.0]] },
    { s: "1941-10-01", e: "1941-11-21", side: "axis", sec: "south", pts: [[35.5, 47.9], [37.5, 47.3], [39.6, 47.3]] },
    { s: "1941-07-10", e: "1941-09-07", side: "axis", sec: "finland", pts: [[30.2, 62.2], [31.4, 61.6], [32.6, 61.0], [33.5, 60.8]] },
    { s: "1941-07-31", e: "1941-08-31", side: "axis", sec: "finland", pts: [[28.6, 61.2], [28.8, 60.75], [29.8, 60.3]] },
    { s: "1941-09-08", e: "1941-10-01", side: "axis", sec: "finland", pts: [[33.4, 61.2], [34.3, 61.75]] },
    { s: "1941-06-29", e: "1941-07-20", side: "axis", sec: "finland", pts: [[31.1, 69.45], [32.0, 69.45]] },
    { s: "1941-07-01", e: "1941-07-30", side: "axis", sec: "finland", pts: [[28.7, 66.8], [30.2, 66.95]] },
    // Soviet counterattacks
    { s: "1941-08-30", e: "1941-09-08", side: "soviet", sec: "center", pts: [[34.0, 54.4], [33.5, 54.55], [33.0, 54.55]] },
    { s: "1941-11-27", e: "1941-12-02", side: "soviet", sec: "south", pts: [[40.2, 47.45], [39.7, 47.25], [39.05, 47.3]] },
    { s: "1941-11-19", e: "1941-12-27", side: "soviet", sec: "north", pts: [[34.0, 59.75], [33.6, 59.62], [32.7, 59.35], [31.95, 59.25]] },
    { s: "1941-12-05", e: "1941-12-31", side: "soviet", sec: "center", pts: [[36.6, 57.0], [35.9, 56.85], [35.0, 56.55]] },
    { s: "1941-12-06", e: "1941-12-31", side: "soviet", sec: "center", pts: [[37.5, 56.3], [36.7, 56.3], [35.7, 56.05]] },
    { s: "1941-12-06", e: "1941-12-31", side: "soviet", sec: "center", pts: [[37.3, 55.8], [36.7, 55.6], [36.2, 55.4]] },
    { s: "1941-12-06", e: "1941-12-31", side: "soviet", sec: "center", pts: [[38.3, 54.6], [37.4, 54.3], [36.4, 54.45], [35.8, 54.3]] },
    { s: "1941-12-06", e: "1941-12-31", side: "soviet", sec: "center", pts: [[38.6, 53.8], [38.0, 53.45], [37.3, 53.25]] },
    { s: "1941-12-06", e: "1941-12-31", side: "soviet", sec: "center", pts: [[39.0, 52.7], [38.5, 52.55], [38.0, 52.35]] },
    { s: "1941-12-26", e: "1941-12-31", side: "soviet", sec: "south", pts: [[37.3, 45.3], [36.6, 45.35]] },
    { s: "1941-12-29", e: "1941-12-31", side: "soviet", sec: "south", pts: [[35.9, 44.7], [35.45, 45.0]] },
  ];

  // The German plan (Directive No. 21 of 18 December 1940 and the deployment of June 1941)
  window.BB_PLAN = {
    groups: [
      { id: "north", name: "Army Group North", cmd: "Field Marshal Wilhelm Ritter von Leeb", at: [21.6, 55.0], lab: [19.6, 55.4],
        force: "2 armies and Panzer Group 4: about 26 divisions (3 panzer), supported by air fleet Luftflotte 1",
        goal: "Destroy the Soviet forces in the Baltic states, then capture Leningrad and the Soviet Baltic Fleet's bases, linking up with the Finns.",
        arrows: [[[21.8, 55.2], [24.5, 55.9], [27.5, 57.0], [29.5, 58.6], [30.2, 59.75]], [[22.2, 56.2], [23.8, 57.0], [25.0, 58.4], [24.8, 59.35]]] },
      { id: "center", name: "Army Group Centre", cmd: "Field Marshal Fedor von Bock", at: [22.6, 52.9], lab: [20.6, 53.1],
        force: "2 armies and Panzer Groups 2 and 3: about 50 divisions (9 panzer), supported by Luftflotte 2. The strongest army group.",
        goal: "Encircle and destroy the Soviet armies in Belorussia with two panzer pincers meeting at Minsk, then at Smolensk; then turn north to help take Leningrad. Moscow was to be taken only after that.",
        arrows: [[[23.2, 54.0], [25.3, 54.6], [27.5, 54.4], [30.2, 54.9], [32.1, 54.85], [35.0, 55.4], [37.3, 55.75]],
                 [[23.8, 52.2], [26.0, 53.0], [27.6, 53.8]], [[28.5, 53.3], [30.5, 53.6], [32.0, 54.6]]] },
      { id: "south", name: "Army Group South", cmd: "Field Marshal Gerd von Rundstedt", at: [23.4, 50.6], lab: [20.6, 50.4],
        force: "3 German armies and Panzer Group 1, with 2 Romanian armies (and later Hungarian, Italian and Slovak troops): about 41 German divisions (5 panzer), supported by Luftflotte 4",
        goal: "Destroy the Soviet forces in Ukraine west of the Dnieper, capture Kiev and the Dnieper crossings, then the Donets Basin (Donbas) coal and industry. Beyond lay the Caucasus oil fields.",
        arrows: [[[24.0, 50.6], [26.5, 50.5], [28.7, 50.3], [30.5, 50.45]], [[30.3, 50.0], [32.5, 49.1], [35.0, 48.4], [37.8, 48.0], [39.7, 47.25]],
                 [[27.4, 47.3], [29.5, 47.4], [31.0, 47.6]]] },
      { id: "finland", name: "Army Norway and the Finnish Army", cmd: "Gen. Nikolaus von Falkenhorst (German) and Marshal Carl Gustaf Mannerheim (Finnish)", at: [28.5, 64.0], lab: [24.2, 64.3],
        force: "About 4 German divisions in northern Finland and about 14–16 Finnish divisions",
        goal: "German and Finnish troops in the far north were to take the ice-free port of Murmansk and cut the railway to it. The Finnish Army was to win back the land lost in 1940 and advance on both sides of Lake Ladoga towards Leningrad.",
        arrows: [[[30.9, 69.4], [33.0, 68.95]], [[28.8, 66.8], [32.3, 67.15]], [[29.6, 61.8], [31.6, 61.2], [33.4, 60.8]], [[28.7, 60.9], [29.9, 60.3]]] },
    ],
    // German objectives
    objectives: [
      { name: "Leningrad", lon: 30.32, lat: 59.94, grp: "north", note: "Birthplace of the Bolshevik Revolution, home of the Baltic Fleet and a centre of arms factories. Directive 21 made it the first major objective." },
      { name: "Moscow", lon: 37.62, lat: 55.75, grp: "center", note: "The capital, the hub of the Soviet railway network and a major industrial centre. The generals wanted it taken first; Hitler did not." },
      { name: "Kiev", lon: 30.52, lat: 50.45, grp: "south", note: "Capital of Soviet Ukraine and the key crossing of the Dnieper." },
      { name: "Donbas", lon: 37.8, lat: 48.0, grp: "south", note: "The Donets Basin: the Soviet Union's main source of coal, and a centre of steel and heavy industry." },
      { name: "Murmansk", lon: 33.08, lat: 68.97, grp: "finland", note: "The only ice-free Soviet port in the north, where Allied aid would arrive." },
      { name: "Caucasus oil", lon: 47.5, lat: 43.6, grp: "south", note: "The oil fields of Maikop, Grozny and Baku (Baku is off this map). A long-term goal, not part of the 1941 operation." },
    ],
    // The A–A line: Archangel to Astrakhan, the final line Directive 21 aimed for
    aaline: [[40.5, 64.55], [41.5, 62.0], [43.0, 59.5], [44.0, 57.0], [45.5, 54.0], [46.5, 51.0], [47.6, 48.5], [48.03, 46.35]],
  };

  // Phases on the timeline
  window.BB_PHASES = [
    { s: "1941-06-22", e: "1941-07-09", name: "Border battles", color: "#b5651d", note: "The surprise attack and the great encirclements at Białystok and Minsk." },
    { s: "1941-07-10", e: "1941-08-24", name: "Smolensk & Uman", color: "#a08020", note: "The battles of Smolensk and Uman; the Germans slow down and argue about what to do next." },
    { s: "1941-08-25", e: "1941-09-29", name: "Kiev & Leningrad", color: "#4a7a40", note: "Hitler turns the panzers north and south: the siege of Leningrad and the encirclement at Kiev." },
    { s: "1941-09-30", e: "1941-12-04", name: "Operation Typhoon", color: "#38608a", note: "The drive on Moscow, Vyazma–Bryansk, the mud season and the final November offensive." },
    { s: "1941-12-05", e: "1941-12-31", name: "Soviet counteroffensive", color: "#a03030", note: "The Red Army drives the Germans back from Moscow, Tikhvin and Rostov." },
  ];

  // Sectors (where the event happened) and event types
  window.BB_SECTORS = [
    { id: "north", name: "Army Group North (Baltic & Leningrad)", short: "North", color: "#2f6db3" },
    { id: "center", name: "Army Group Centre (Belorussia & Moscow)", short: "Centre", color: "#c4561c" },
    { id: "south", name: "Army Group South (Ukraine & Crimea)", short: "South", color: "#2e8540" },
    { id: "finland", name: "Finland & the Arctic", short: "Finland", color: "#7b4bb5" },
    { id: "general", name: "Whole front, politics & home fronts", short: "General", color: "#666666" },
  ];
  window.BB_TYPES = [
    { id: "battle", name: "Battle or offensive", shape: "circle" },
    { id: "encircle", name: "Encirclement (pocket)", shape: "ring" },
    { id: "capture", name: "City captured", shape: "square" },
    { id: "siege", name: "Siege", shape: "star" },
    { id: "counter", name: "Soviet counterattack", shape: "triangle" },
    { id: "crime", name: "War crime or Holocaust massacre", shape: "cross" },
    { id: "political", name: "Decision, politics or supply", shape: "diamond" },
    { id: "weather", name: "Weather", shape: "snow" },
  ];

  // Cities and towns. rank 1 = always shown, 2 = at medium zoom, 3 = when zoomed in.
  // n = name in 1941 (as in English-language sources of the time), m = today's name if different.
  window.BB_CITIES = [
    { n: "Moscow", lon: 37.62, lat: 55.75, r: 1, cap: true },
    { n: "Leningrad", m: "St Petersburg", lon: 30.32, lat: 59.94, r: 1 },
    { n: "Kiev", m: "Kyiv", lon: 30.52, lat: 50.45, r: 1 },
    { n: "Berlin", lon: 13.4, lat: 52.52, r: 1, cap: true },
    { n: "Warsaw", lon: 21.01, lat: 52.23, r: 1 },
    { n: "Helsinki", lon: 24.94, lat: 60.17, r: 1, cap: true },
    { n: "Bucharest", lon: 26.1, lat: 44.43, r: 1, cap: true },
    { n: "Budapest", lon: 19.04, lat: 47.5, r: 2, cap: true },
    { n: "Stockholm", lon: 18.07, lat: 59.33, r: 2, cap: true },
    { n: "Minsk", lon: 27.56, lat: 53.9, r: 1 },
    { n: "Smolensk", lon: 32.05, lat: 54.78, r: 1 },
    { n: "Riga", lon: 24.11, lat: 56.95, r: 1 },
    { n: "Tallinn", lon: 24.75, lat: 59.44, r: 2 },
    { n: "Kaunas", lon: 23.9, lat: 54.9, r: 2 },
    { n: "Vilnius", lon: 25.28, lat: 54.69, r: 2 },
    { n: "Königsberg", m: "Kaliningrad", lon: 20.51, lat: 54.71, r: 2 },
    { n: "Danzig", m: "Gdańsk", lon: 18.65, lat: 54.35, r: 2 },
    { n: "Brest-Litovsk", m: "Brest", lon: 23.69, lat: 52.1, r: 2 },
    { n: "Białystok", lon: 23.16, lat: 53.13, r: 2 },
    { n: "Lvov", m: "Lviv", lon: 24.03, lat: 49.84, r: 2 },
    { n: "Odessa", lon: 30.73, lat: 46.48, r: 1 },
    { n: "Kishinev", m: "Chișinău", lon: 28.86, lat: 47.01, r: 2 },
    { n: "Kharkov", m: "Kharkiv", lon: 36.23, lat: 49.99, r: 1 },
    { n: "Rostov", lon: 39.72, lat: 47.23, r: 1 },
    { n: "Stalino", m: "Donetsk", lon: 37.8, lat: 48.0, r: 2 },
    { n: "Dnepropetrovsk", m: "Dnipro", lon: 35.05, lat: 48.47, r: 2 },
    { n: "Zaporozhye", m: "Zaporizhzhia", lon: 35.14, lat: 47.84, r: 3 },
    { n: "Nikolayev", m: "Mykolaiv", lon: 32.0, lat: 46.97, r: 3 },
    { n: "Kherson", lon: 32.62, lat: 46.64, r: 3 },
    { n: "Uman", lon: 30.22, lat: 48.75, r: 2 },
    { n: "Zhitomir", m: "Zhytomyr", lon: 28.66, lat: 50.25, r: 3 },
    { n: "Vinnitsa", m: "Vinnytsia", lon: 28.47, lat: 49.23, r: 3 },
    { n: "Poltava", lon: 34.55, lat: 49.59, r: 3 },
    { n: "Kremenchug", m: "Kremenchuk", lon: 33.42, lat: 49.07, r: 3 },
    { n: "Sevastopol", lon: 33.52, lat: 44.62, r: 1 },
    { n: "Simferopol", lon: 34.1, lat: 44.95, r: 3 },
    { n: "Kerch", lon: 36.47, lat: 45.36, r: 2 },
    { n: "Feodosia", lon: 35.38, lat: 45.03, r: 3 },
    { n: "Pskov", lon: 28.33, lat: 57.82, r: 2 },
    { n: "Novgorod", m: "Veliky Novgorod", lon: 31.27, lat: 58.52, r: 2 },
    { n: "Luga", lon: 29.85, lat: 58.74, r: 3 },
    { n: "Tikhvin", lon: 33.6, lat: 59.64, r: 2 },
    { n: "Shlisselburg", lon: 31.04, lat: 59.94, r: 3 },
    { n: "Staraya Russa", lon: 31.35, lat: 57.99, r: 3 },
    { n: "Velikiye Luki", lon: 30.53, lat: 56.34, r: 3 },
    { n: "Vitebsk", lon: 30.2, lat: 55.19, r: 2 },
    { n: "Mogilev", lon: 30.33, lat: 53.9, r: 3 },
    { n: "Gomel", lon: 31.0, lat: 52.44, r: 3 },
    { n: "Bobruisk", lon: 29.22, lat: 53.14, r: 3 },
    { n: "Yelnya", lon: 33.18, lat: 54.57, r: 3 },
    { n: "Vyazma", lon: 34.3, lat: 55.21, r: 2 },
    { n: "Rzhev", lon: 34.33, lat: 56.26, r: 3 },
    { n: "Kalinin", m: "Tver", lon: 35.9, lat: 56.86, r: 2 },
    { n: "Klin", lon: 36.73, lat: 56.33, r: 3 },
    { n: "Mozhaisk", lon: 36.03, lat: 55.5, r: 3 },
    { n: "Kaluga", lon: 36.25, lat: 54.51, r: 3 },
    { n: "Tula", lon: 37.62, lat: 54.2, r: 2 },
    { n: "Bryansk", lon: 34.36, lat: 53.24, r: 2 },
    { n: "Orel", m: "Oryol", lon: 36.07, lat: 52.97, r: 2 },
    { n: "Kursk", lon: 36.19, lat: 51.73, r: 2 },
    { n: "Yelets", lon: 38.5, lat: 52.62, r: 3 },
    { n: "Voronezh", lon: 39.2, lat: 51.67, r: 2 },
    { n: "Stalingrad", m: "Volgograd", lon: 44.52, lat: 48.71, r: 2 },
    { n: "Kuibyshev", m: "Samara", lon: 50.1, lat: 53.2, r: 2 },
    { n: "Gorky", m: "Nizhny Novgorod", lon: 44.0, lat: 56.33, r: 2 },
    { n: "Yaroslavl", lon: 39.89, lat: 57.63, r: 3 },
    { n: "Vologda", lon: 39.89, lat: 59.22, r: 3 },
    { n: "Archangel", m: "Arkhangelsk", lon: 40.52, lat: 64.54, r: 1 },
    { n: "Astrakhan", lon: 48.03, lat: 46.35, r: 1 },
    { n: "Murmansk", lon: 33.08, lat: 68.97, r: 1 },
    { n: "Kandalaksha", lon: 32.4, lat: 67.15, r: 3 },
    { n: "Petrozavodsk", lon: 34.35, lat: 61.79, r: 2 },
    { n: "Viipuri", m: "Vyborg", lon: 28.75, lat: 60.71, r: 2 },
    { n: "Petsamo", m: "Pechenga", lon: 31.1, lat: 69.55, r: 3 },
    { n: "Rastenburg", m: "Kętrzyn", lon: 21.37, lat: 54.08, r: 3, note: "Hitler's headquarters, the Wolf's Lair" },
    { n: "Krasnodar", lon: 38.98, lat: 45.04, r: 3 },
  ];

  // Labels for countries and seas
  window.BB_LABELS = [
    { t: "SOVIET UNION", lon: 42.5, lat: 57.5, k: "country big" },
    { t: "GERMANY", lon: 15.2, lat: 51.6, k: "country" },
    { t: "General Government", lon: 21.2, lat: 51.0, k: "country small" },
    { t: "FINLAND", lon: 26.0, lat: 63.2, k: "country" },
    { t: "SWEDEN", lon: 16.0, lat: 63.0, k: "country" },
    { t: "NORWAY", lon: 14.2, lat: 66.4, k: "country small" },
    { t: "ROMANIA", lon: 24.6, lat: 45.6, k: "country" },
    { t: "HUNGARY", lon: 19.8, lat: 47.0, k: "country" },
    { t: "SLOVAKIA", lon: 19.4, lat: 48.75, k: "country small" },
    { t: "BULGARIA", lon: 25.3, lat: 42.9, k: "country small" },
    { t: "TURKEY", lon: 36.0, lat: 42.85, k: "country small" },
    { t: "Black Sea", lon: 34.5, lat: 43.5, k: "sea" },
    { t: "Sea of Azov", lon: 36.6, lat: 46.25, k: "sea small" },
    { t: "Baltic Sea", lon: 18.6, lat: 56.6, k: "sea" },
    { t: "Gulf of Finland", lon: 26.2, lat: 59.9, k: "sea small" },
    { t: "White Sea", lon: 37.0, lat: 65.6, k: "sea small" },
    { t: "Barents Sea", lon: 40.0, lat: 69.6, k: "sea" },
    { t: "Caspian Sea", lon: 50.4, lat: 44.8, k: "sea small" },
    { t: "L. Ladoga", lon: 31.6, lat: 60.85, k: "sea small" },
    { t: "L. Onega", lon: 35.4, lat: 61.75, k: "sea small" },
    { t: "Pripyat Marshes", lon: 27.0, lat: 52.0, k: "terrain" },
    { t: "Carpathian Mts.", lon: 24.2, lat: 48.0, k: "terrain" },
    { t: "Ukraine", lon: 33.0, lat: 48.9, k: "region" },
    { t: "Belorussia", lon: 27.7, lat: 53.3, k: "region" },
    { t: "Crimea", lon: 34.4, lat: 45.3, k: "region" },
    { t: "Karelia", lon: 33.4, lat: 63.6, k: "region" },
    { t: "Ural Mts. →", lon: 49.0, lat: 60.0, k: "terrain" },
  ];
})();
