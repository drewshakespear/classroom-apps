// =====================================================================
//  WHO CONTROLLED EACH PIECE OF THE MAP, MONTH BY MONTH
//  Each region (shape) comes from map-1939.js. "t" lists changes of control:
//  ["1942-06", "de"] means "from the end of June 1942 on, held by Germany".
//  Dates are rounded to the month the change was mostly complete, so the map is
//  a simplified picture: real front lines were often in between.
//
//  Codes: de Germany & German-occupied   it Italy & Italian-occupied
//         vi Vichy France                ax Other Axis partners & puppet states
//         uk British Empire & Commonwealth   ff France (1939–40), Free French, liberated France
//         al Other Allies & liberated areas  su Soviet Union
//         ne Neutral
// =====================================================================

window.CONTROL_CODES = [
  { id: "de", short: "Germany", name: "Germany & German-occupied", side: "Axis", light: "#d59a94", dark: "#7a3c38" },
  { id: "it", short: "Italy", name: "Italy & Italian-occupied", side: "Axis", light: "#e9bf86", dark: "#7a5626" },
  { id: "ax", short: "Other Axis partners", name: "Other Axis partners & puppet states", side: "Axis", light: "#e6d28e", dark: "#6b6024" },
  { id: "vi", short: "Vichy France", name: "Vichy France (collaborating with Germany)", side: "Axis-aligned", light: "#d8b4d8", dark: "#5f3f63" },
  { id: "uk", short: "British Empire", name: "British Empire & Commonwealth", side: "Allies", light: "#9fc0e6", dark: "#2c4e78" },
  { id: "ff", short: "France / Free French", name: "France (1939–40), Free French & liberated France", side: "Allies", light: "#94d3d3", dark: "#22605f" },
  { id: "al", short: "Other Allies, liberated", name: "Other Allies & liberated areas", side: "Allies", light: "#b3d9a0", dark: "#3a6131" },
  { id: "su", short: "Soviet Union", name: "Soviet Union (an Ally from June 1941)", side: "Allies", light: "#c9b9e6", dark: "#4a3c6e" },
  { id: "ne", short: "Neutral", name: "Neutral", side: "Neutral", light: "#e4e1d9", dark: "#3b3a36" },
];

window.CONTROL = {
  // ---------------- Western Europe ----------------
  spain: { t: [["1939-09", "ne"]], note: "Franco's Spain stayed officially neutral but sold raw materials to Germany and sent the \"Blue Division\" to fight the Soviet Union." },
  portugal: { t: [["1939-09", "ne"]], note: "Neutral; in 1943 it let the Allies use air bases in the Azores." },
  gibraltar: { t: [["1939-09", "uk"]], note: "British fortress guarding the entrance to the Mediterranean." },
  france: { name: "Northern France (occupied zone)", t: [["1939-09", "ff"], ["1940-06", "de"], ["1944-08", "ff"]], note: "Occupied by Germany under the armistice of June 1940; liberated in August–September 1944." },
  fr_normandy: { name: "Normandy", t: [["1939-09", "ff"], ["1940-06", "de"], ["1944-06", "al"], ["1944-08", "ff"]], note: "Allied D-Day landings, June 6, 1944." },
  fr_free: { name: "Southern France (Vichy \"free zone\")", t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "de"], ["1944-08", "ff"]], note: "Run by Marshal Pétain's Vichy government until Germany occupied it in November 1942." },
  fr_itzone: { name: "Southeastern France (Italian zone)", t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "it"], ["1943-09", "de"], ["1944-08", "ff"]], note: "Occupied by Italy from November 1942 until Italy surrendered in September 1943." },
  fr_alsace: { name: "Alsace & Moselle", t: [["1939-09", "ff"], ["1940-06", "de"], ["1944-11", "ff"]], note: "Annexed by Germany in 1940; Strasbourg was liberated November 23, 1944." },
  fr_hautrhin: { name: "Upper Alsace (Colmar)", t: [["1939-09", "ff"], ["1940-06", "de"], ["1945-02", "ff"]], note: "Germans held the \"Colmar Pocket\" until February 1945." },
  fr_ne: { name: "Lorraine & Franche-Comté", t: [["1939-09", "ff"], ["1940-06", "de"], ["1944-09", "ff"]] },
  fr_vosges: { name: "Vosges mountains", t: [["1939-09", "ff"], ["1940-06", "de"], ["1944-10", "ff"]] },
  fr_belfort: { name: "Belfort", t: [["1939-09", "ff"], ["1940-06", "de"], ["1944-11", "ff"]] },
  fr_lorient: { name: "Lorient pocket", t: [["1939-09", "ff"], ["1940-06", "de"], ["1945-05", "ff"]], note: "A German U-boat base held until Germany surrendered in May 1945." },
  fr_stnazaire: { name: "Saint-Nazaire pocket", t: [["1939-09", "ff"], ["1940-06", "de"], ["1945-05", "ff"]], note: "A German U-boat base held until Germany surrendered in May 1945." },
  fr_larochelle: { name: "La Rochelle pocket", t: [["1939-09", "ff"], ["1940-06", "de"], ["1945-05", "ff"]] },
  fr_royan: { name: "Royan pocket", t: [["1939-09", "ff"], ["1940-06", "de"], ["1945-04", "ff"]] },
  corsica: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "it"], ["1943-10", "ff"]], note: "The first part of metropolitan France to be liberated (October 1943)." },
  swiss: { t: [["1939-09", "ne"]], note: "Neutral throughout the war." },
  belgium: { t: [["1939-09", "ne"], ["1940-05", "de"], ["1944-09", "al"]] },
  lux: { t: [["1939-09", "ne"], ["1940-05", "de"], ["1944-09", "al"]] },
  reich: { t: [["1939-09", "de"], ["1945-05", "al"]], note: "Germany, Austria (annexed 1938) and Czech lands (taken 1938–39). Occupied by the Allies after Germany's surrender, May 1945." },
  slovakia: { t: [["1939-09", "ax"], ["1945-04", "su"]], note: "A German puppet state created in March 1939." },
  poland: { name: "Southern Poland", t: [["1939-09", "de"], ["1945-01", "su"]], note: "Invaded by Germany on September 1, 1939, which started the war in Europe." },
  pl_east: { name: "Eastern Poland", t: [["1939-09", "su"], ["1941-07", "de"], ["1944-07", "su"]], note: "Taken by the Soviet Union in September 1939 under the Nazi-Soviet Pact." },

  // ---------------- Central & Eastern Europe ----------------
  hungary: { t: [["1939-09", "ne"], ["1940-11", "ax"], ["1944-03", "de"], ["1945-04", "su"]], note: "Joined the Axis in November 1940; occupied by Germany in March 1944 when it tried to leave the war." },
  romania: { t: [["1939-09", "ne"], ["1940-11", "ax"], ["1944-08", "su"]], note: "Joined the Axis in November 1940. Its Ploiești oil fields fueled the German war machine. Switched to the Allies in August 1944." },
  ro_bessarabia: { name: "Bessarabia & Northern Bukovina", t: [["1939-09", "ne"], ["1940-06", "su"], ["1941-07", "ax"], ["1944-04", "su"]], note: "Romanian in 1939; seized by the Soviet Union in June 1940." },
  ro_dobruja: { name: "Southern Dobruja", t: [["1939-09", "ne"], ["1940-09", "ax"], ["1944-09", "su"]], note: "Romanian in 1939; given to Bulgaria in September 1940." },
  bulgaria: { t: [["1939-09", "ne"], ["1941-03", "ax"], ["1944-09", "su"]], note: "Joined the Axis March 1, 1941; switched sides when the Soviet Army arrived in September 1944." },
  ussr: { t: [["1939-09", "su"]], note: "Neutral toward Germany under the Nazi-Soviet Pact until Germany invaded on June 22, 1941." },
  su_ukr_w: { name: "Western Ukraine", t: [["1939-09", "su"], ["1941-09", "de"], ["1944-04", "su"]] },
  su_ukr_e: { name: "Eastern Ukraine", t: [["1939-09", "su"], ["1941-10", "de"], ["1943-09", "su"]] },
  su_crimea: { name: "Crimea", t: [["1939-09", "su"], ["1941-11", "de"], ["1944-05", "su"]], note: "The port of Sevastopol held out until July 1942." },
  su_cauc: { name: "North Caucasus & Don", t: [["1939-09", "su"], ["1942-08", "de"], ["1943-02", "su"]], note: "Germany drove toward the Caucasus oil fields in 1942. Had it also won in Egypt, the Middle East would have been threatened from two sides." },

  // ---------------- Italy ----------------
  italy: { name: "Northern Italy", t: [["1939-09", "it"], ["1943-09", "de"], ["1945-04", "al"]], note: "After Italy surrendered (September 1943) Germany occupied the north and set up Mussolini's puppet \"Italian Social Republic.\"" },
  sicily: { t: [["1939-09", "it"], ["1943-08", "al"]], note: "Invaded by the Allies July 10, 1943; captured by August 17." },
  sardinia: { t: [["1939-09", "it"], ["1943-09", "al"]], note: "The Germans left Sardinia in September 1943 without a fight." },
  it_pantelleria: { name: "Pantelleria & Lampedusa", t: [["1939-09", "it"], ["1943-06", "al"]] },
  it_4309: { name: "Southern Italy (to Salerno and Foggia)", t: [["1939-09", "it"], ["1943-09", "al"]], note: "Liberated in September 1943. The Kingdom of Italy, now on the Allied side, governed from Brindisi." },
  it_4310: { name: "Naples & Campania", t: [["1939-09", "it"], ["1943-09", "de"], ["1943-10", "al"]] },
  it_4405: { name: "Cassino & Latina", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-05", "al"]], note: "Behind the German Gustav Line until May 1944." },
  it_anzio: { name: "Anzio beachhead", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-01", "al"]] },
  it_4406: { name: "Rome & Central Italy", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-06", "al"]], note: "Rome was liberated June 4, 1944." },
  it_4407: { name: "Siena, Arezzo, Livorno & Ancona", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-07", "al"]] },
  it_4408: { name: "Florence", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-08", "al"]] },
  it_4409: { name: "Pisa, Lucca, Pesaro & Rimini", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-09", "al"]] },
  it_4411: { name: "Forlì", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-11", "al"]] },
  it_4412: { name: "Ravenna", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-12", "al"]] },
  it_julian: { name: "Trieste, Gorizia & Istria", t: [["1939-09", "it"], ["1943-09", "de"], ["1945-05", "al"]], note: "Liberated by Yugoslav Partisans and New Zealand troops on May 1–2, 1945. Who would own Trieste became an early Cold War dispute." },
  malta: { t: [["1939-09", "uk"]], note: "Britain's island fortress in the middle of the Mediterranean. Besieged and bombed 1940–42 but never captured." },
  albania: { name: "Northern Albania", t: [["1939-09", "it"], ["1943-09", "de"], ["1944-11", "al"]], note: "Invaded and annexed by Italy in April 1939." },
  al_south: { name: "Southern Albania", t: [["1939-09", "it"], ["1940-12", "al"], ["1941-04", "it"], ["1943-09", "de"], ["1944-11", "al"]], note: "The Greek Army pushed the Italians back and held this area from December 1940 to April 1941." },

  // ---------------- Yugoslavia & Greece ----------------
  yugoslavia: { name: "Serbia", t: [["1939-09", "ne"], ["1941-04", "de"], ["1944-10", "al"]], note: "Under German military occupation from April 1941. Belgrade was liberated by Yugoslav Partisans and the Soviet Army on October 20, 1944." },
  yu_slo_n: { name: "Northern Slovenia", t: [["1939-09", "ne"], ["1941-04", "de"], ["1945-05", "al"]] },
  yu_slo_s: { name: "Southern Slovenia (Ljubljana)", t: [["1939-09", "ne"], ["1941-04", "it"], ["1943-09", "de"], ["1945-05", "al"]] },
  yu_cro: { name: "Croatia", t: [["1939-09", "ne"], ["1941-04", "ax"], ["1945-05", "al"]], note: "The Axis puppet \"Independent State of Croatia,\" run by the fascist Ustaše." },
  yu_bos: { name: "Bosnia & Herzegovina", t: [["1939-09", "ne"], ["1941-04", "ax"], ["1945-04", "al"]], note: "Part of the puppet Croatian state. The mountains here were a stronghold of Tito's Partisans." },
  yu_backa: { name: "Bačka", t: [["1939-09", "ne"], ["1941-04", "ax"], ["1944-10", "al"]], note: "Annexed by Hungary in 1941." },
  yu_mne: { name: "Montenegro", t: [["1939-09", "ne"], ["1941-04", "it"], ["1943-09", "de"], ["1944-12", "al"]] },
  yu_kos: { name: "Kosovo", t: [["1939-09", "ne"], ["1941-04", "it"], ["1943-09", "de"], ["1944-11", "al"]], note: "Added to Italian-ruled Albania in 1941." },
  yu_mac: { name: "Vardar Macedonia", t: [["1939-09", "ne"], ["1941-04", "ax"], ["1944-11", "al"]], note: "Occupied by Bulgaria in 1941." },
  greece: { name: "Greece", t: [["1939-09", "ne"], ["1940-10", "al"], ["1941-04", "de"], ["1941-06", "it"], ["1943-09", "de"], ["1944-10", "al"]], note: "Attacked by Italy in October 1940, conquered by Germany in April 1941, then mostly occupied by Italy until September 1943." },
  gr_german: { name: "Central Macedonia, Athens & northern Aegean islands", t: [["1939-09", "ne"], ["1940-10", "al"], ["1941-04", "de"], ["1944-10", "al"]], note: "Germany kept these key areas, including Salonika (Thessaloniki) and Athens." },
  gr_thrace: { name: "Eastern Macedonia & Thrace", t: [["1939-09", "ne"], ["1940-10", "al"], ["1941-04", "ax"], ["1944-10", "al"]], note: "Occupied and annexed by Bulgaria in 1941." },
  crete: { name: "Eastern Crete", t: [["1939-09", "ne"], ["1940-10", "al"], ["1941-05", "de"], ["1944-11", "al"]] },
  crete_w: { name: "Western Crete", t: [["1939-09", "ne"], ["1940-10", "al"], ["1941-05", "de"], ["1945-05", "al"]], note: "German troops held out around Chania until May 1945." },
  dodecanese: { t: [["1939-09", "it"], ["1943-09", "de"], ["1945-05", "uk"]], note: "Italian since 1912. After Italy's surrender, Germany beat British attempts to take the islands (autumn 1943)." },
  turkey: { t: [["1939-09", "ne"]], note: "Neutral for almost the whole war; declared war on Germany in February 1945." },
  cyprus: { t: [["1939-09", "uk"]] },

  // ---------------- Middle East ----------------
  egypt: { t: [["1939-09", "uk"]], note: "Officially independent, but by a 1936 treaty Britain kept troops here to defend the Suez Canal. Cairo and Alexandria were Britain's main bases in the region." },
  eg_e1: { name: "Western Egypt (Mersa Matruh)", t: [["1939-09", "uk"], ["1942-06", "de"], ["1942-11", "uk"]] },
  eg_e2: { name: "Western Egypt (Sidi Barrani)", t: [["1939-09", "uk"], ["1940-09", "it"], ["1940-12", "uk"], ["1942-06", "de"], ["1942-11", "uk"]] },
  eg_e3: { name: "Egyptian frontier (Sollum & Halfaya Pass)", t: [["1939-09", "uk"], ["1940-09", "it"], ["1940-12", "uk"], ["1941-04", "de"], ["1942-01", "uk"], ["1942-06", "de"], ["1942-11", "uk"]] },
  palestine: { t: [["1939-09", "uk"]] },
  transjordan: { t: [["1939-09", "uk"]] },
  syria: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1941-07", "ff"]], note: "Loyal to Vichy until British, Australian, Indian and Free French forces took it in June–July 1941." },
  lebanon: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1941-07", "ff"]], note: "Loyal to Vichy until July 1941." },
  iraq: { t: [["1939-09", "uk"], ["1941-04", "ax"], ["1941-05", "uk"]], note: "Allied with Britain, but a pro-Axis government seized power in April 1941. British forces restored the old government in May." },
  iran: { name: "Southern & central Iran", t: [["1939-09", "ne"], ["1941-08", "uk"]], note: "Occupied by Britain and the Soviet Union in August 1941 to secure oil and open a supply route to the USSR." },
  iran_n: { name: "Northern Iran", t: [["1939-09", "ne"], ["1941-08", "su"]], note: "Soviet occupation zone from August 1941." },
  saudi: { t: [["1939-09", "ne"]] }, yemen: { t: [["1939-09", "ne"]] }, oman: { t: [["1939-09", "ne"]] },
  aden: { t: [["1939-09", "uk"]] }, trucial: { t: [["1939-09", "uk"]] }, qatar: { t: [["1939-09", "uk"]] },
  bahrain: { t: [["1939-09", "uk"]] }, kuwait: { t: [["1939-09", "uk"]] }, india: { t: [["1939-09", "uk"]] },
  afghanistan: { t: [["1939-09", "ne"]] },

  // ---------------- North Africa ----------------
  frmorocco: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "ff"]], note: "Ruled by Vichy until the Allied landings of November 1942 (Operation Torch)." },
  algeria: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "ff"]], note: "Ruled by Vichy until Operation Torch, November 1942. Algiers then became the Allied headquarters." },
  spmorocco: { t: [["1939-09", "ne"]] }, ifni: { t: [["1939-09", "ne"]] }, spsahara: { t: [["1939-09", "ne"]] },
  tangier: { t: [["1939-09", "ne"]], note: "An international city; Spain occupied it in June 1940." },
  tunisia: { name: "Northeastern Tunisia (Tunis & Bizerte)", t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "de"], ["1943-05", "ff"]], note: "Germany and Italy rushed troops here in November 1942. The Axis armies in Africa surrendered on Cap Bon, May 13, 1943, and Tunisia returned to French rule." },
  tn_c: { name: "Eastern Tunisia (Sfax & Sousse)", t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "de"], ["1943-04", "ff"]] },
  tn_s: { name: "Southern Tunisia (Mareth Line)", t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "de"], ["1943-03", "ff"]] },
  tn_wn: { name: "Northwestern Tunisia", t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "ff"]] },
  tn_ws: { name: "West-central Tunisia (Kasserine & Gafsa)", t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "ff"], ["1943-02", "de"], ["1943-03", "ff"]], note: "Briefly taken by Rommel during the Battle of Kasserine Pass, February 1943." },
  libya: { name: "Tripolitania (Tripoli)", t: [["1939-09", "it"], ["1943-01", "uk"]], note: "Italy's colony since 1911–12. Tripoli fell to the British Eighth Army on January 23, 1943." },
  ly_sirte: { name: "Gulf of Sirte (El Agheila)", t: [["1939-09", "it"], ["1941-02", "uk"], ["1941-03", "de"], ["1942-12", "uk"]] },
  ly_benghazi: { name: "Western Cyrenaica (Benghazi & Derna)", t: [["1939-09", "it"], ["1941-02", "uk"], ["1941-04", "de"], ["1941-12", "uk"], ["1942-01", "de"], ["1942-11", "uk"]], note: "Benghazi changed hands five times between 1941 and 1942." },
  ly_tobruk_strip: { name: "Eastern Cyrenaica (Gazala, Tobruk & Bardia)", t: [["1939-09", "it"], ["1941-01", "uk"], ["1941-04", "de"], ["1941-12", "uk"], ["1942-06", "de"], ["1942-11", "uk"]] },
  ly_tobruk: { name: "Tobruk fortress", t: [["1939-09", "it"], ["1941-01", "uk"], ["1942-06", "de"], ["1942-11", "uk"]], note: "Held by Allied troops through an eight-month siege in 1941. It fell to Rommel on June 21, 1942." },
  ly_kufra: { name: "Southeastern Libya (Kufra)", t: [["1939-09", "it"], ["1941-03", "ff"]], note: "Captured by Free French forces under Leclerc on March 1, 1941." },
  ly_fezzan: { name: "Fezzan (southwestern Libya)", t: [["1939-09", "it"], ["1943-01", "ff"]], note: "Conquered by Leclerc's Free French column from Chad, January 1943." },

  // ---------------- Africa south of the Sahara ----------------
  fwa: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "ff"]], note: "Loyal to Vichy until it joined the Allies after Operation Torch (late November 1942). Dakar was its capital." },
  togo: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-11", "ff"]] },
  fea: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1940-08", "ff"]], note: "Chad, Ubangi-Shari and Middle Congo joined de Gaulle's Free French in August 1940 and became their base in Africa." },
  gabon: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1940-11", "ff"]], note: "Taken from Vichy by the Free French in November 1940." },
  cameroun: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1940-08", "ff"]], note: "Joined the Free French in August 1940." },
  gambia: { t: [["1939-09", "uk"]] }, sleone: { t: [["1939-09", "uk"]] }, nigeria: { t: [["1939-09", "uk"]] },
  goldcoast: { t: [["1939-09", "uk"]], note: "The port of Takoradi was the start of the air route that ferried thousands of aircraft across Africa to Egypt." },
  liberia: { t: [["1939-09", "ne"], ["1944-01", "al"]] },
  ptguinea: { t: [["1939-09", "ne"]] }, spguinea: { t: [["1939-09", "ne"]] }, saotome: { t: [["1939-09", "ne"]] },
  congo: { t: [["1939-09", "ne"], ["1940-05", "al"]], note: "The Belgian colony stayed loyal to Belgium's government-in-exile and joined the Allies when Germany invaded Belgium (May 1940)." },
  sudan: { t: [["1939-09", "uk"]] },
  sd_kassala: { name: "Kassala", t: [["1939-09", "uk"], ["1940-07", "it"], ["1941-01", "uk"]], note: "Captured by Italy in July 1940 and retaken in January 1941." },
  kenya: { t: [["1939-09", "uk"]] }, uganda: { t: [["1939-09", "uk"]] }, tanganyika: { t: [["1939-09", "uk"]] },
  ethiopia: { t: [["1939-09", "it"], ["1941-04", "uk"]], note: "Conquered by Italy in 1935–36. Emperor Haile Selassie returned to Addis Ababa on May 5, 1941, and Ethiopia regained its independence." },
  et_gondar: { name: "Gondar", t: [["1939-09", "it"], ["1941-11", "uk"]], note: "The last Italian stronghold in East Africa; surrendered November 27–28, 1941." },
  eritrea: { t: [["1939-09", "it"], ["1941-04", "uk"]] },
  itsomali: { t: [["1939-09", "it"], ["1941-02", "uk"]] },
  brsomali: { t: [["1939-09", "uk"], ["1940-08", "it"], ["1941-03", "uk"]], note: "Conquered by Italy in August 1940 and retaken by Britain in March 1941." },
  frsomali: { t: [["1939-09", "ff"], ["1940-06", "vi"], ["1942-12", "ff"]], note: "Loyal to Vichy until December 1942." },
};
