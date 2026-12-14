/* The Korean War, 1945–1953: who controlled which territory, and the front lines.
   Each snapshot is the approximate situation on its date. "line" is the front (or zone border), drawn
   [longitude, latitude] from the west coast to the east coast; the ends lie out at sea and are clipped to
   the coast. Land on the north (or north-west) side of the line is held by North Korean / Chinese forces
   ("close" lists extra corners used to close that area, e.g. round the Pusan Perimeter).
   "islands" are small UN-held islands off the north-west coast (cut out of the area, not outlined).
   "pockets" are areas cut off behind the lines (a UN pocket inside communist-held land, or the reverse).
   phase: colonial = Japanese rule; soviet = Soviet troops in the north only; zones = U.S. and Soviet
   occupation zones; rok = South Korea founded; states = both Korean states; war; armistice.
   Lines are simplified from the U.S. Army official histories and the West Point Atlas; they are accurate to
   several kilometres at best and leave out small local changes. */
(function () {
  "use strict";
  const P38 = [[124.0, 38.0], [131.0, 38.0]];
  // The Military Demarcation Line of 1953 (from map-base.js), extended out to sea at both ends
  const MDL = [[125.4, 37.72], [126.3, 37.8], [126.55, 37.815]].concat(window.KW_MAP.dmz, [[128.5, 38.63], [129.6, 38.63]]);
  const shift = (line, lon0, lon1, dlat) => line.map(([x, y]) => [x, x >= lon0 && x <= lon1 ? +(y + dlat).toFixed(3) : y]);
  // Line Kansas, June 1951: like the final line, but south of the Punchbowl and Heartbreak Ridge in the east
  const KANSAS = shift(MDL, 127.86, 128.4, -0.11);
  // Autumn 1951 – July 1953: the final line, but a little further north in the Kumsong sector (lost in July 1953)
  const MLR52 = shift(MDL, 127.38, 127.8, 0.075);
  // Paengnyong and other north-west islands, held by the UN Command throughout the war
  const NW_ISLANDS = [[124.5, 37.74], [125.0, 37.74], [125.0, 38.1], [124.5, 38.1]];
  // closing corners for lines that end in the Han estuary: keeps the north-west islands inside the area so they can be cut out
  const MDL_CLOSE = [[133.5, 45.5], [118, 45.5], [118, 37.72]];
  // closing corners for an area round the Pusan Perimeter (passes north of Cheju island, which was never taken)
  const PUSAN_CLOSE = (x) => [[133.5, 45.5], [118, 45.5], [118, 33.95], [x, 33.95]];

  window.KW_FRONTS = [
    { date: "1945-08-01", phase: "colonial", line: null, label: "Korea under Japanese rule",
      note: "Japan has ruled Korea as a colony since 1910. On 9 August the Soviet Union declares war on Japan and invades Manchuria; on 12 August Soviet forces land in north-east Korea. Japan surrenders on 15 August." },
    { date: "1945-08-26", phase: "soviet", line: P38, label: "Soviet troops occupy the north",
      note: "Soviet troops have reached Pyongyang (24 August) and stop at the 38th parallel, as agreed with the U.S. South of the line, the Japanese still govern while waiting for American troops to arrive." },
    { date: "1945-09-09", phase: "zones", line: P38, label: "Two occupation zones",
      note: "U.S. troops land at Inchon (8 September) and accept the Japanese surrender in Seoul. Korea is divided at the 38th parallel into a Soviet zone in the north and an American zone in the south." },
    { date: "1948-08-15", phase: "rok", line: P38, label: "Republic of Korea proclaimed",
      note: "The Republic of Korea is proclaimed in Seoul with Syngman Rhee as president. The north is still the Soviet zone." },
    { date: "1948-09-09", phase: "states", line: P38, label: "Two Korean states",
      note: "The Democratic People's Republic of Korea is proclaimed in Pyongyang with Kim Il Sung as premier. Both Korean governments claim the whole peninsula. The 38th parallel is now a tense border, with frequent clashes." },
    { date: "1950-06-25", phase: "war", line: P38, label: "North Korea invades",
      note: "At dawn the Korean People's Army attacks across the 38th parallel at several points, led by about 150 Soviet-built T-34 tanks." },
    { date: "1950-06-28", phase: "war", label: "Seoul falls",
      line: [[124.5, 37.45], [126.6, 37.47], [126.95, 37.5], [127.3, 37.6], [127.7, 37.72], [128.1, 37.82], [128.5, 37.75], [128.75, 37.6], [129.3, 37.5]],
      note: "North Korean troops capture Seoul. The South Korean army has lost nearly half its strength, much of it trapped when the Han River bridges were blown up too early." },
    { date: "1950-07-05", phase: "war", label: "First U.S. ground battle at Osan",
      line: [[124.5, 37.05], [126.85, 37.08], [127.1, 37.15], [127.5, 37.15], [127.9, 37.05], [128.4, 37.0], [128.8, 37.05], [129.5, 37.0]],
      note: "Task Force Smith, the first American ground unit in action, is overrun by North Korean tanks north of Osan." },
    { date: "1950-07-14", phase: "war", label: "Defending the Kum River",
      line: [[124.5, 36.25], [126.6, 36.32], [126.95, 36.45], [127.25, 36.5], [127.6, 36.6], [128.0, 36.75], [128.4, 36.8], [128.9, 36.7], [129.5, 36.65]],
      note: "The U.S. 24th Division tries to hold the Kum River line in front of Taejon. On the east coast, South Korean troops slow the North Korean advance." },
    { date: "1950-07-21", phase: "war", label: "Taejon falls",
      line: [[124.5, 35.4], [126.5, 35.5], [126.9, 35.75], [127.2, 36.05], [127.6, 36.2], [127.95, 36.4], [128.3, 36.55], [128.7, 36.55], [129.1, 36.45], [129.6, 36.45]],
      note: "Taejon falls and General Dean is missing. A North Korean division sweeps down the undefended west coast towards the far south-west." },
    { date: "1950-07-31", phase: "war", label: "North Korean forces reach the south coast",
      line: [[127.9, 34.5], [128.05, 34.95], [128.1, 35.2], [128.2, 35.5], [128.1, 35.8], [128.0, 36.0], [128.15, 36.3], [128.45, 36.45], [128.8, 36.45], [129.1, 36.4], [129.6, 36.4]],
      close: PUSAN_CLOSE(127.9),
      note: "Chinju has fallen and North Korean forces are approaching Masan, only 50 km from Pusan. General Walker orders his men to 'stand or die'." },
    { date: "1950-08-05", phase: "war", label: "The Pusan Perimeter",
      line: [[128.3, 34.6], [128.42, 35.1], [128.4, 35.28], [128.45, 35.4], [128.38, 35.55], [128.45, 35.7], [128.37, 35.85], [128.4, 36.0], [128.55, 36.1], [128.75, 36.18], [128.95, 36.25], [129.15, 36.33], [129.37, 36.42], [129.8, 36.42]],
      close: PUSAN_CLOSE(128.3),
      note: "UN forces hold a box about 80 by 160 km around Pusan, behind the Naktong River in the west and through the mountains in the north. Reinforcements and supplies arrive through the port of Pusan." },
    { date: "1950-09-01", phase: "war", label: "The Great Naktong Offensive",
      line: [[128.3, 34.6], [128.4, 35.08], [128.42, 35.22], [128.5, 35.35], [128.56, 35.43], [128.5, 35.52], [128.45, 35.65], [128.42, 35.85], [128.48, 35.98], [128.6, 36.03], [128.8, 36.02], [128.95, 35.98], [129.15, 36.0], [129.3, 36.02], [129.8, 36.0]],
      close: PUSAN_CLOSE(128.3),
      note: "North Korea's last great attack breaks across the Naktong and reaches the edge of Taegu and Pohang. The perimeter bends but does not break." },
    { date: "1950-09-15", phase: "war", label: "The Inchon landing",
      line: [[128.3, 34.6], [128.4, 35.08], [128.42, 35.22], [128.5, 35.35], [128.56, 35.43], [128.5, 35.52], [128.45, 35.65], [128.42, 35.85], [128.48, 35.98], [128.6, 36.03], [128.8, 36.02], [128.95, 35.98], [129.15, 36.0], [129.3, 36.02], [129.8, 36.0]],
      close: PUSAN_CLOSE(128.3),
      pockets: [[[126.5, 37.4], [126.7, 37.41], [126.74, 37.5], [126.62, 37.56], [126.45, 37.5]]],
      note: "U.S. X Corps lands at Inchon, 160 km behind the North Korean front, and pushes towards Kimpo airfield and Seoul." },
    { date: "1950-09-22", phase: "war", label: "Breakout from the Pusan Perimeter",
      line: [[128.1, 34.6], [128.2, 35.1], [128.25, 35.4], [128.3, 35.7], [128.35, 36.05], [128.6, 36.25], [128.9, 36.4], [129.2, 36.5], [129.6, 36.55]],
      close: PUSAN_CLOSE(128.1),
      pockets: [[[126.4, 37.2], [126.85, 37.22], [127.05, 37.45], [126.98, 37.62], [126.75, 37.68], [126.45, 37.55]]],
      note: "The Eighth Army breaks out of the perimeter as North Korean forces begin to collapse. X Corps fights for Seoul." },
    { date: "1950-09-28", phase: "war", label: "Seoul recaptured",
      line: [[124.5, 37.8], [126.6, 37.85], [127.0, 37.75], [127.4, 37.6], [127.8, 37.45], [128.2, 37.4], [128.6, 37.55], [129.0, 37.7], [129.5, 37.7]],
      pockets: [[[125.6, 34.2], [125.6, 35.5], [126.5, 35.7], [127.1, 35.5], [127.45, 35.15], [127.55, 34.7], [127.3, 34.2]]],
      note: "Seoul is back in UN hands. The two UN forces have joined near Osan, and the North Korean army is retreating north. Thousands of North Korean soldiers are cut off in the south-west (shaded) and many become guerrillas in the mountains." },
    { date: "1950-10-01", phase: "war", label: "South Korean troops cross the 38th parallel",
      line: [[124.5, 37.95], [126.6, 37.92], [127.0, 37.97], [127.5, 38.02], [128.0, 38.07], [128.4, 38.17], [128.6, 38.35], [129.5, 38.45]],
      note: "The ROK 3rd Division crosses the 38th parallel on the east coast. The UN now aims to unite Korea." },
    { date: "1950-10-10", phase: "war", label: "Wonsan captured",
      line: [[124.5, 38.15], [126.5, 38.15], [127.0, 38.3], [127.3, 38.6], [127.4, 38.9], [127.45, 39.2], [128.0, 39.25]],
      note: "South Korean troops take the east-coast port of Wonsan while U.S. forces cross the 38th parallel near Kaesong." },
    { date: "1950-10-20", phase: "war", label: "Pyongyang captured",
      line: [[124.5, 39.45], [125.3, 39.5], [125.8, 39.45], [126.3, 39.35], [126.9, 39.4], [127.3, 39.7], [127.6, 40.0], [127.9, 40.15], [128.6, 40.15]],
      note: "The North Korean capital falls on 19 October. Kim Il Sung's government flees towards the Chinese border." },
    { date: "1950-10-26", phase: "war", label: "UN troops reach the Yalu",
      line: [[124.4, 39.95], [124.9, 39.8], [125.4, 40.0], [125.65, 40.4], [125.75, 40.78], [125.82, 40.87], [125.95, 40.75], [126.1, 40.3], [126.4, 40.0], [126.9, 39.95], [127.3, 40.2], [127.8, 40.5], [128.4, 40.7], [129.0, 40.75], [129.6, 40.8]],
      note: "A South Korean regiment reaches the Yalu River at Chosan. But Chinese armies, hidden in the mountains, have begun their First Phase Offensive." },
    { date: "1950-11-06", phase: "war", label: "After China's First Phase Offensive",
      line: [[124.6, 39.5], [125.45, 39.58], [125.7, 39.68], [125.95, 39.72], [126.3, 39.8], [126.7, 40.0], [127.05, 40.3], [127.3, 40.6], [127.8, 40.9], [128.4, 41.0], [129.1, 41.1], [129.8, 41.2]],
      note: "Chinese attacks at Onjong and Unsan push the Eighth Army back to the Ch'ongch'on River. Then the Chinese suddenly disappear into the hills." },
    { date: "1950-11-24", phase: "war", label: "The 'Home by Christmas' offensive",
      line: [[124.5, 39.9], [125.2, 39.8], [125.6, 39.9], [126.0, 40.0], [126.4, 40.0], [126.8, 40.3], [127.05, 40.5], [127.4, 40.75], [127.85, 41.1], [128.12, 41.4], [128.3, 41.38], [128.8, 41.4], [129.3, 41.6], [129.75, 41.82], [130.2, 41.9]],
      note: "MacArthur launches what he hopes is the final offensive. U.S. troops have reached the Yalu at Hyesanjin and South Korean troops are near Chongjin. This is the UN's furthest advance." },
    { date: "1950-12-06", phase: "war", label: "Retreat from the north",
      line: [[124.5, 38.75], [125.5, 38.8], [126.2, 38.7], [126.8, 38.5], [127.2, 38.4], [127.6, 38.5], [128.2, 38.65], [129.0, 38.7]],
      pockets: [[[127.42, 39.72], [127.38, 39.96], [127.55, 40.06], [127.78, 39.96], [127.78, 39.76]], [[127.19, 40.34], [127.19, 40.42], [127.31, 40.42], [127.31, 40.34]], [[127.26, 40.25], [127.26, 40.31], [127.34, 40.31], [127.34, 40.25]]],
      note: "The Eighth Army has abandoned Pyongyang and is retreating south. In the north-east, X Corps is surrounded: the Marines fight their way out from Hagaru-ri and Koto-ri (pockets) towards Hungnam." },
    { date: "1950-12-15", phase: "war", label: "The Hungnam evacuation",
      line: [[124.5, 37.95], [126.6, 37.95], [126.9, 38.05], [127.2, 38.1], [127.6, 38.12], [128.0, 38.12], [128.4, 38.18], [128.6, 38.28], [129.2, 38.33]],
      pockets: [[[127.42, 39.72], [127.35, 39.95], [127.55, 40.08], [127.8, 39.98], [127.8, 39.76]]],
      note: "The Eighth Army is back near the 38th parallel. X Corps holds a perimeter round Hungnam while ships carry away its troops and almost 100,000 refugees." },
    { date: "1950-12-25", phase: "war", label: "UN forces back at the 38th parallel",
      line: [[124.5, 37.88], [126.6, 37.9], [126.9, 38.0], [127.2, 38.05], [127.6, 38.1], [128.0, 38.1], [128.4, 38.15], [128.6, 38.25], [129.2, 38.3]],
      note: "All UN forces have left North Korea. China prepares its Third Phase Offensive, south across the 38th parallel." },
    { date: "1951-01-07", phase: "war", label: "Seoul lost again",
      line: [[124.5, 37.25], [126.7, 37.25], [127.0, 37.2], [127.3, 37.25], [127.7, 37.3], [128.0, 37.35], [128.4, 37.4], [128.8, 37.55], [129.3, 37.55]],
      note: "Chinese and North Korean forces take Seoul on 4 January for the second time. Most of its people flee south across the frozen Han River." },
    { date: "1951-01-15", phase: "war", label: "Line D: the furthest Chinese advance",
      line: [[124.5, 36.95], [126.85, 37.0], [127.2, 37.05], [127.6, 37.15], [127.95, 37.25], [128.3, 37.15], [128.7, 37.2], [129.1, 37.3], [129.5, 37.35]],
      note: "UN forces hold a line from Pyongtaek through Wonju to Samchok. The communist offensive has run out of supplies, and Ridgway prepares to strike back." },
    { date: "1951-02-15", phase: "war", label: "Chipyong-ni and Wonju hold",
      line: [[124.5, 37.42], [126.6, 37.45], [126.95, 37.5], [127.3, 37.45], [127.55, 37.5], [127.7, 37.4], [127.9, 37.3], [128.2, 37.35], [128.6, 37.55], [128.95, 37.75], [129.4, 37.8]],
      note: "UN forces have reached the Han River near Seoul. China's Fourth Phase Offensive breaks through at Hoengsong but is stopped at Chipyong-ni and Wonju." },
    { date: "1951-03-15", phase: "war", label: "Seoul retaken",
      line: [[124.5, 37.62], [126.6, 37.65], [126.95, 37.68], [127.3, 37.72], [127.65, 37.75], [128.0, 37.8], [128.35, 37.85], [128.65, 37.95], [129.1, 38.0]],
      note: "Operation Ripper retakes Seoul, now in ruins, for the fourth and last time. Its population has fallen from 1.5 million to about 200,000." },
    { date: "1951-04-21", phase: "war", label: "Line Kansas",
      line: [[124.5, 37.73], [126.6, 37.76], [126.85, 37.95], [127.05, 38.1], [127.2, 38.25], [127.4, 38.3], [127.7, 38.28], [128.0, 38.2], [128.3, 38.25], [128.55, 38.35], [129.1, 38.4]],
      note: "UN forces have advanced to Line Kansas, just north of the 38th parallel. The Chinese are about to launch their Spring Offensive." },
    { date: "1951-04-30", phase: "war", label: "The No Name Line",
      line: [[124.5, 37.62], [126.6, 37.65], [126.9, 37.72], [127.15, 37.7], [127.5, 37.72], [127.8, 37.8], [128.1, 37.85], [128.4, 37.95], [128.65, 38.0], [129.1, 38.05]],
      note: "The first stage of the Spring Offensive pushes UN forces back to a line just north of Seoul, but Seoul is held." },
    { date: "1951-05-21", phase: "war", label: "The Soyang River breakthrough",
      line: [[124.5, 37.65], [126.6, 37.68], [126.95, 37.78], [127.3, 37.82], [127.6, 37.75], [127.9, 37.6], [128.2, 37.45], [128.45, 37.4], [128.7, 37.55], [128.95, 37.72], [129.4, 37.75]],
      note: "The second stage of the Spring Offensive breaks through South Korean divisions in the eastern mountains, before UN reserves stop it." },
    { date: "1951-06-15", phase: "war", label: "Line Kansas–Wyoming",
      line: KANSAS, close: MDL_CLOSE, islands: [NW_ISLANDS],
      note: "UN counterattacks have regained Line Kansas and advanced into the 'Iron Triangle'. From now on, the front line moves very little: both sides dig in and talk." },
    { date: "1951-10-21", phase: "war", label: "The line of contact",
      line: MLR52, close: MDL_CLOSE, islands: [NW_ISLANDS],
      note: "After Bloody Ridge, Heartbreak Ridge and Operation Commando, the front settles into the line that both sides will hold, with small changes, until July 1953." },
    { date: "1953-07-20", phase: "war", label: "After the Battle of Kumsong",
      line: MDL, close: MDL_CLOSE, islands: [NW_ISLANDS],
      note: "China's last offensive pushes the line back about 10 km in the Kumsong sector before the armistice." },
    { date: "1953-07-27", phase: "armistice", label: "The armistice line",
      line: MDL, close: MDL_CLOSE, islands: [NW_ISLANDS],
      note: "The armistice is signed at Panmunjom. Fighting stops at 10 p.m. The front line becomes the Military Demarcation Line, and each side pulls back 2 km to create the Demilitarized Zone." },
  ];

  // Troop movements (arrows). side: com = North Korean / Chinese, un = UN; kind: land, sea, air.
  window.KW_ARROWS = [
    { s: "1950-06-25", e: "1950-07-04", side: "com", kind: "land", label: "KPA 1st Div.", pts: [[126.45, 38.15], [126.7, 37.85], [126.95, 37.6]] },
    { s: "1950-06-25", e: "1950-07-04", side: "com", kind: "land", label: "KPA 3rd & 4th Divs.", pts: [[127.1, 38.15], [127.05, 37.85], [127.0, 37.6]] },
    { s: "1950-06-25", e: "1950-07-04", side: "com", kind: "land", label: "KPA 2nd & 7th Divs.", pts: [[127.75, 38.1], [127.75, 37.75], [127.85, 37.3]] },
    { s: "1950-06-25", e: "1950-07-04", side: "com", kind: "land", label: "KPA 5th Div.", pts: [[128.6, 38.05], [128.85, 37.75], [129.1, 37.4]] },
    { s: "1950-07-05", e: "1950-07-31", side: "com", kind: "land", label: "", pts: [[127.07, 37.1], [127.2, 36.7], [127.4, 36.35], [127.9, 36.15]] },
    { s: "1950-07-12", e: "1950-07-31", side: "com", kind: "land", label: "KPA 6th Div.", pts: [[126.85, 36.9], [126.7, 36.1], [126.75, 35.4], [127.3, 35.0], [128.0, 35.15]] },
    { s: "1950-07-05", e: "1950-07-31", side: "com", kind: "land", label: "", pts: [[129.15, 37.1], [129.3, 36.75], [129.35, 36.45]] },
    { s: "1950-09-15", e: "1950-09-28", side: "un", kind: "sea", label: "X Corps", pts: [[125.6, 36.6], [126.1, 37.2], [126.55, 37.45]] },
    { s: "1950-09-16", e: "1950-09-30", side: "un", kind: "land", label: "Eighth Army breakout", pts: [[128.5, 35.95], [128.1, 36.25], [127.5, 36.4], [127.15, 36.95]] },
    { s: "1950-10-01", e: "1950-10-26", side: "un", kind: "land", label: "Eighth Army", pts: [[126.6, 38.05], [125.95, 38.6], [125.75, 39.05], [125.6, 39.6]] },
    { s: "1950-10-01", e: "1950-10-26", side: "un", kind: "land", label: "ROK I Corps", pts: [[128.6, 38.35], [127.9, 38.8], [127.45, 39.2], [127.6, 39.9], [128.6, 40.3]] },
    { s: "1950-10-20", e: "1950-11-24", side: "un", kind: "land", label: "", pts: [[125.95, 39.6], [126.15, 40.15], [125.85, 40.8]] },
    { s: "1950-10-26", e: "1950-11-30", side: "un", kind: "sea", label: "X Corps lands at Wonsan", pts: [[128.4, 38.6], [127.9, 39.0], [127.5, 39.15]] },
    { s: "1950-10-19", e: "1950-11-30", side: "com", kind: "land", label: "Chinese armies", pts: [[124.45, 40.15], [125.1, 40.25], [125.75, 39.9]] },
    { s: "1950-10-19", e: "1950-11-30", side: "com", kind: "land", label: "", pts: [[125.9, 40.95], [126.25, 40.35], [126.05, 39.8]] },
    { s: "1950-11-01", e: "1950-12-10", side: "com", kind: "land", label: "Chinese 9th Army Group", pts: [[126.6, 41.1], [127.0, 40.7], [127.2, 40.45]] },
    { s: "1950-12-01", e: "1950-12-31", side: "un", kind: "land", label: "Eighth Army retreats", pts: [[125.8, 39.55], [125.75, 39.0], [126.3, 38.5], [126.7, 38.0]] },
    { s: "1950-12-06", e: "1950-12-12", side: "un", kind: "land", label: "Breakout from Chosin", pts: [[127.25, 40.38], [127.3, 40.15], [127.52, 39.9]] },
    { s: "1950-12-12", e: "1950-12-24", side: "un", kind: "sea", label: "Hungnam evacuation", pts: [[127.65, 39.8], [128.5, 38.7], [129.4, 36.8], [129.15, 35.2]] },
    { s: "1950-12-31", e: "1951-01-15", side: "com", kind: "land", label: "Third Phase Offensive", pts: [[126.85, 38.1], [127.0, 37.55], [127.1, 37.1]] },
    { s: "1950-12-31", e: "1951-01-15", side: "com", kind: "land", label: "", pts: [[127.7, 38.0], [127.85, 37.6], [127.95, 37.3]] },
    { s: "1951-01-25", e: "1951-03-31", side: "un", kind: "land", label: "Thunderbolt & Ripper", pts: [[127.0, 37.0], [127.0, 37.35], [127.0, 37.65]] },
    { s: "1951-02-11", e: "1951-02-20", side: "com", kind: "land", label: "Fourth Phase Offensive", pts: [[127.9, 37.85], [127.95, 37.6], [127.95, 37.4]] },
    { s: "1951-02-21", e: "1951-04-15", side: "un", kind: "land", label: "Killer & Ripper", pts: [[128.0, 37.3], [127.95, 37.6], [127.9, 37.95]] },
    { s: "1951-04-22", e: "1951-04-30", side: "com", kind: "land", label: "Spring Offensive", pts: [[126.95, 38.15], [126.95, 37.95], [127.0, 37.75]] },
    { s: "1951-04-22", e: "1951-04-30", side: "com", kind: "land", label: "", pts: [[127.5, 38.15], [127.5, 37.95], [127.52, 37.82]] },
    { s: "1951-05-16", e: "1951-05-22", side: "com", kind: "land", label: "Second Spring Offensive", pts: [[128.15, 38.0], [128.2, 37.7], [128.3, 37.45]] },
    { s: "1951-05-20", e: "1951-06-15", side: "un", kind: "land", label: "UN counteroffensive", pts: [[128.2, 37.5], [128.1, 37.8], [128.1, 38.1]] },
    { s: "1953-07-13", e: "1953-07-20", side: "com", kind: "land", label: "Kumsong offensive", pts: [[127.55, 38.55], [127.55, 38.42], [127.55, 38.3]] },
    { s: "1950-11-01", e: "1953-07-27", side: "com", kind: "air", label: "MiG-15s from China", pts: [[124.35, 40.2], [124.8, 40.05], [125.3, 39.8]] },
    { s: "1951-02-16", e: "1953-07-27", side: "un", kind: "sea", label: "Siege of Wonsan", pts: [[128.2, 39.35], [127.85, 39.25], [127.6, 39.2]] },
  ];
  // MiG Alley (shown November 1950 – July 1953)
  window.KW_MIGALLEY = [[124.2, 39.65], [125.4, 39.35], [126.2, 39.6], [126.65, 40.55], [125.9, 40.95], [124.35, 40.25]];
})();
