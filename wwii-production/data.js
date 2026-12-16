/* Arsenals of World War II: production and economic data, 1939–1945.
   Plain data, no code. Loaded before app.js.

   Every yearly value is a calendar-year figure for the country's home territory
   unless a note says otherwise. A value of null means "no reliable figure".
   Values listed in `est` are rounded or approximate ("c." in the sources).
   `cover` lists values that cover only part of a year: [first month, last month]
   (1 = January). The app spreads each figure evenly over the months it covers
   to make the monthly view (see "About the data" in index.html). */
window.WW2P = {
  years: [1939, 1940, 1941, 1942, 1943, 1944, 1945],

  // side: the side each country fought on. war: [first month, last month] the
  // country was at war on that side ("YYYY-MM"), used by "Only count months at war".
  countries: [
    { id: "us", name: "United States", short: "U.S.", side: "Allies", flag: "🇺🇸", war: ["1941-12", "1945-08"],
      warNote: "Neutral until the attack on Pearl Harbor (December 7, 1941), though it sold weapons to Britain and France from late 1939 (\"cash and carry\") and gave them through Lend-Lease from March 1941." },
    { id: "uk", name: "United Kingdom", short: "U.K.", side: "Allies", flag: "🇬🇧", war: ["1939-09", "1945-08"],
      warNote: "At war from September 3, 1939 to the Japanese surrender in 1945. Figures are for the U.K. only, not Canada, Australia, India or the rest of the Empire." },
    { id: "ussr", name: "Soviet Union", short: "USSR", side: "Allies", flag: "☭", war: ["1941-06", "1945-08"],
      warNote: "Signed a non-aggression pact with Germany in August 1939 and invaded eastern Poland (1939) and Finland (1939–40). It joined the Allies when Germany invaded on June 22, 1941." },
    { id: "de", name: "Germany", short: "Germany", side: "Axis", flag: "✠", war: ["1939-09", "1945-05"],
      warNote: "At war from September 1, 1939 to its surrender on May 8, 1945. Figures are for Germany itself (including Austria after 1938); Germany also took food, factories, raw materials and forced labor from the countries it occupied." },
    { id: "jp", name: "Japan", short: "Japan", side: "Axis", flag: "⭘", war: ["1941-12", "1945-08"],
      warNote: "At war with China from July 1937 and joined the Axis in September 1940 (Tripartite Pact). It went to war with the U.S. and Britain in December 1941 and surrendered in August 1945." },
    { id: "it", name: "Italy", short: "Italy", side: "Axis", flag: "🇮🇹", war: ["1940-06", "1943-09"],
      warNote: "Entered the war on June 10, 1940. It signed an armistice with the Allies in September 1943; after that, Germany occupied northern Italy and the south fought on the Allied side. Sources give no comparable figures for Italy after 1943." },
  ],

  sides: [
    { id: "Allies", name: "Allies", members: ["us", "uk", "ussr"] },
    { id: "Axis", name: "Axis", members: ["de", "jp", "it"] },
  ],

  // kind: "count" (things built), "amount" (money or tons, summed like counts),
  //       "rate" (a percentage; never added up)
  categories: [
    {
      id: "aircraft", name: "Military aircraft", icon: "✈️", group: "Weapons", kind: "count",
      unit: "aircraft", unitLong: "military aircraft built", decimals: 0,
      desc: "All military aircraft built in each country: fighters, bombers, transports, trainers and others. Air power needed huge factories, engines, aluminum and skilled workers, so aircraft are a good measure of a country's industrial strength.",
      source: "Richard Overy, Why the Allies Won (1995), production tables; also used in Mark Harrison, ed., The Economics of World War II (1998).",
      notes: "Countries counted aircraft differently: some counted only combat planes, some counted trainers and gliders, and some counted by weight. Other reference books (for example John Ellis, The World War II Databook) give somewhat different totals. Germany's 1945 figure covers January–April and Japan's covers January–August.",
      values: {
        us:   [5856, 12804, 26277, 47826, 85998, 96318, 49761],
        uk:   [7940, 15049, 20094, 23672, 26263, 26461, 12070],
        ussr: [10382, 10565, 15735, 25436, 34900, 40300, 20900],
        de:   [8295, 10247, 11776, 15409, 28807, 39807, 7540],
        jp:   [4467, 4768, 5088, 8861, 16693, 28180, 11066],
        it:   [1800, 1800, 2400, 2400, 1600, null, null],
      },
      est: ["it-1939", "it-1940", "it-1941", "it-1942", "it-1943"],
      cover: { "de-1945": [1, 4], "jp-1945": [1, 8], "it-1943": [1, 8] },
    },
    {
      id: "tanks", name: "Tanks & self-propelled guns", icon: "🛡️", group: "Weapons", kind: "count",
      unit: "vehicles", unitLong: "tanks and self-propelled guns built", decimals: 0,
      desc: "Tanks plus self-propelled guns (artillery or anti-tank guns mounted on a tracked, armored chassis). The Soviet T-34 and the American M4 Sherman were built in larger numbers than any other tanks of the war.",
      source: "Mark Harrison, ed., The Economics of World War II (1998), Table 1.6, and Richard Overy, Why the Allies Won (1995). Germany 1939 and 1945: Steven Zaloga, Armored Champion (2015). U.S. 1939: Leland Ness, Jane's World War II Tanks and Fighting Vehicles (2002).",
      notes: "Germany's 1939 figure covers only September–December and its 1945 figure January–April; both come from a different source that counts fewer kinds of vehicles than the 1940–44 figures, so the change between those years looks bigger than it was. Japan's 1945 figure covers January–August. Japan and Italy built few tanks because they put their effort into ships and aircraft; Japan's army mainly fought in China and on Pacific islands.",
      values: {
        us:   [18, 400, 4052, 24997, 29497, 17565, 11968],
        uk:   [969, 1399, 4841, 8611, 7476, 5000, 2100],
        ussr: [2950, 2794, 6590, 24446, 24089, 28963, 15400],
        de:   [370, 2200, 5200, 9300, 19800, 27300, 4406],
        jp:   [null, 1023, 1024, 1165, 776, 342, 137],
        it:   [null, 250, 595, 1252, 336, null, null],
      },
      est: ["us-1939", "us-1940", "uk-1944", "uk-1945", "de-1939", "de-1945"],
      cover: { "de-1939": [9, 12], "de-1945": [1, 4], "jp-1945": [1, 8], "it-1943": [1, 8] },
    },
    {
      id: "munitions", name: "Total weapons output (value)", icon: "💵", group: "Weapons", kind: "amount",
      unit: "billion $", unitLong: "billion U.S. dollars of weapons (at 1944 U.S. prices)", decimals: 1, prefix: "$", suffix: " billion",
      desc: "The value of everything each country built for its armed forces (aircraft, ships, tanks, guns, ammunition and more), all priced as if bought in the United States in 1944. Using one set of prices lets you compare very different countries and add up very different weapons.",
      source: "Raymond Goldsmith's estimates, as given in Mark Harrison, \"Resource Mobilization for World War II,\" Economic History Review (1988), p. 172.",
      notes: "These are estimates made after the war. Figures exist only for 1940–1944 and for five countries (no Italy). Before 1940 the source gives only an average for 1935–1939: U.S. $0.3 billion, U.K. $0.5 billion, USSR $1.6 billion, Germany $2.4 billion and Japan $0.4 billion a year.",
      values: {
        us:   [null, 1.5, 4.5, 20.0, 38.0, 42.0, null],
        uk:   [null, 3.5, 6.5, 9.0, 11.0, 11.0, null],
        ussr: [null, 5.0, 8.5, 11.5, 14.0, 16.0, null],
        de:   [null, 6.0, 6.0, 8.5, 13.5, 17.0, null],
        jp:   [null, 1.0, 2.0, 3.0, 4.5, 6.0, null],
        it:   [null, null, null, null, null, null, null],
      },
      est: [],
      cover: {},
    },
    {
      id: "steel", name: "Steel", icon: "🏗️", group: "Industry & resources", kind: "amount",
      unit: "million tons", unitLong: "million metric tons of crude steel", decimals: 1, suffix: " million tons",
      desc: "Crude steel made in each country. Steel went into ships, tanks, guns, shells, trucks, railroads and factories, so it was the basic material of an industrial war.",
      source: "Richard Overy, Why the Allies Won (1995), and Mark Harrison, ed., The Economics of World War II (1998); U.S. figures converted from American Iron and Steel Institute totals in short tons.",
      notes: "Germany's figures for 1940–1944 include steel from occupied territory it controlled (such as Lorraine, Luxembourg and Czech lands). The Soviet Union's steel output fell by more than half in 1942 after Germany captured its western industrial regions. Values marked ≈ are rounded estimates. No comparable figure was found for Germany in 1945 or for Italy after 1943.",
      values: {
        us:   [47.9, 60.8, 75.1, 78.0, 80.6, 81.3, 72.3],
        uk:   [13.4, 13.0, 12.3, 12.9, 13.0, 12.1, 11.8],
        ussr: [17.6, 18.3, 17.9, 8.1, 8.5, 10.9, 12.3],
        de:   [23.7, 21.5, 28.2, 28.7, 30.6, 25.8, null],
        jp:   [6.7, 6.9, 6.8, 7.0, 7.8, 5.9, 2.0],
        it:   [2.3, 2.3, 2.1, 1.9, 1.7, null, null],
      },
      est: ["uk-1939", "uk-1945", "ussr-1939", "ussr-1941", "de-1939", "jp-1939", "jp-1945", "it-1943"],
      cover: { "it-1943": [1, 8] },
    },
    {
      id: "gdp", name: "Gross domestic product (GDP)", icon: "📈", group: "Whole economy", kind: "amount",
      unit: "billion $", unitLong: "billion international dollars (1990 prices)", decimals: 0, prefix: "$", suffix: " billion",
      desc: "GDP is the value of all goods and services a country produced in a year, from tanks to bread to haircuts. It measures the size of the whole economy. The figures use \"international dollars\" at 1990 prices so that countries and years can be compared fairly.",
      source: "Mark Harrison, ed., The Economics of World War II (1998), Table 1.1 (based on Angus Maddison's estimates).",
      notes: "Figures are for each country's own territory. Germany also controlled large occupied areas (by Harrison's estimate their output was worth about $430–733 billion a year in 1940–1943), but much of that output could not be turned into weapons for Germany. Italy's figure covers the whole country in every year, including 1944–45 when it was split between the Allies and Germany.",
      values: {
        us:   [869, 943, 1094, 1235, 1399, 1499, 1474],
        uk:   [287, 316, 344, 353, 361, 346, 331],
        ussr: [366, 417, 359, 274, 305, 362, 343],
        de:   [384, 387, 412, 417, 426, 437, 310],
        jp:   [184, 192, 196, 197, 194, 189, 144],
        it:   [151, 147, 144, 145, 137, 117, 92],
      },
      est: [],
      cover: {},
    },
    {
      id: "milshare", name: "Military spending (% of national income)", icon: "🥧", group: "Whole economy", kind: "rate",
      unit: "%", unitLong: "percent of national income spent on the military", decimals: 0, suffix: "%",
      desc: "How much of the whole economy went to the war: the share of national income spent on the armed forces and weapons. This shows how fully each country mobilized for \"total war.\" A share above 50% means more than half of everything the country produced went to the war.",
      source: "Mark Harrison, ed., The Economics of World War II (1998), Table 1.4 (military spending as a share of national income, current prices).",
      notes: "Percentages cannot be added together, so totals for a side are shown as a simple average of the countries' percentages. Countries measured national income in different ways, so small differences are not meaningful. No comparable figures were found for 1945 or for the Soviet Union in 1939.",
      values: {
        us:   [1, 2, 11, 31, 42, 42, null],
        uk:   [15, 44, 53, 52, 55, 53, null],
        ussr: [null, 17, 28, 61, 61, 53, null],
        de:   [23, 40, 52, 64, 70, null, null],
        jp:   [22, 22, 27, 33, 43, 76, null],
        it:   [8, 12, 23, 22, 21, null, null],
      },
      est: [],
      cover: {},
    },
  ],

  // Key events, shown on the charts. date: "YYYY-MM".
  events: [
    { date: "1939-09", title: "War begins in Europe", text: "Germany invades Poland on September 1. Britain and France declare war on September 3." },
    { date: "1940-06", title: "France falls; Italy enters", text: "France signs an armistice on June 22 after a six-week German offensive. Italy declares war on Britain and France on June 10. Britain fights on alone in Europe." },
    { date: "1940-12", title: "\"Arsenal of Democracy\"", text: "On December 29, President Roosevelt says the United States must become \"the great arsenal of democracy\" and supply Britain with weapons." },
    { date: "1941-03", title: "Lend-Lease Act", text: "Congress lets the U.S. lend or lease war supplies to countries fighting the Axis (March 11). By 1945 Lend-Lease aid totals $50.1 billion: $31.4 billion to the British Empire and $11.3 billion to the USSR." },
    { date: "1941-06", title: "Germany invades the USSR", text: "Operation Barbarossa begins on June 22. In the following months the Soviets move more than 1,500 factories, and millions of workers, east to the Urals and Siberia, out of German reach." },
    { date: "1941-12", title: "Pearl Harbor", text: "Japan attacks Pearl Harbor on December 7. The United States enters the war against Japan, then Germany and Italy." },
    { date: "1942-02", title: "Speer runs German arms production", text: "Albert Speer becomes Germany's Minister of Armaments (February 8). German weapons output roughly triples by mid-1944, partly through the brutal use of forced and slave labor." },
    { date: "1942-01", title: "U.S. War Production Board", text: "The War Production Board is created on January 16 to convert American industry to war production. Car factories stop making civilian cars in February and switch to tanks, trucks, aircraft engines and bombers." },
    { date: "1943-02", title: "Stalingrad; \"total war\"", text: "The German army at Stalingrad surrenders (February 2). On February 18, Goebbels calls for \"total war,\" and Germany pushes harder to mobilize its economy." },
    { date: "1943-09", title: "Italy's armistice", text: "Italy agrees to an armistice with the Allies (announced September 8). Germany occupies northern Italy and takes over its factories." },
    { date: "1944-05", title: "Bombing Germany's oil", text: "The U.S. Eighth Air Force starts a bombing campaign against Germany's synthetic-oil plants (May 12). By the autumn, Germany is very short of fuel for aircraft and tanks." },
    { date: "1944-06", title: "D-Day", text: "Allied forces land in Normandy, France, on June 6, using ships, landing craft, aircraft and vehicles built in Britain, the U.S. and Canada." },
    { date: "1945-05", title: "Germany surrenders", text: "Germany surrenders unconditionally (May 7–8). Much of its industry has been bombed, captured or cut off from coal, oil and transport." },
    { date: "1945-08", title: "Japan surrenders", text: "After the atomic bombings of Hiroshima and Nagasaki and the Soviet declaration of war, Japan announces its surrender on August 15 (signed September 2). U.S. submarines and aircraft had already sunk most of Japan's merchant fleet, cutting off its oil and raw materials." },
  ],

  // Short facts shown in "Did you know?"
  facts: [
    "In 1944 alone, the United States built more military aircraft (96,318) than Japan built in the whole war.",
    "American shipyards built 2,710 Liberty ships, simple cargo ships assembled from prefabricated sections. In 1942 one, the SS Robert E. Peary, was built in just over four and a half days as a publicity record.",
    "Ford's Willow Run plant near Detroit built B-24 Liberator bombers on a mile-long assembly line, reaching about one bomber an hour in 1944.",
    "The Soviet Union built about 58,000 T-34 tanks of both types during the war, more than any other tank in World War II.",
    "The Soviet Union lost the regions that had produced well over half of its coal, iron and steel, and much of its best farmland, to the German invasion in 1941–42, yet it outbuilt Germany in tanks and aircraft every year from 1942 to 1944.",
    "Germany's armaments output roughly tripled between early 1942 and mid-1944, even under Allied bombing. Millions of forced laborers and concentration-camp prisoners were made to work in German factories.",
    "Lend-Lease sent the USSR about 400,000 trucks and jeeps, along with locomotives, food, aircraft and tanks. Historians still debate how much this aid changed the outcome on the Eastern Front.",
    "Japan's aircraft output peaked in 1944, but it was short of experienced pilots, aviation fuel and high-quality aluminum.",
    "U.S. car makers built no civilian cars for the public from February 1942 until 1945.",
    "By 1943–44 the United States produced about 40% of all the world's weapons (by value).",
  ],

  // Whole-war totals from a different, broader source (shown in "About the data").
  warTotals: {
    title: "Whole-war totals for other weapons and raw materials",
    source: "Wikipedia, \"Military production during World War II\" (compiled from several sources; whole-war totals, no year-by-year breakdown). These count the British Empire as a whole and include Germany's controlled territories, so they do not match the country figures in this app.",
    columns: ["Artillery pieces", "Mortars", "Machine guns", "Coal (million tons)", "Crude oil (million tons)"],
    rows: [
      { name: "British Empire", side: "Allies", v: [226113, 239540, 1090410, null, null] },
      { name: "United Kingdom", side: "Allies", v: [null, null, null, 1441.2, 90.8] },
      { name: "United States", side: "Allies", v: [257390, 105055, 2679840, 2149.7, 833.2] },
      { name: "Soviet Union", side: "Allies", v: [516648, 363012, 1477400, 590.8, 110.6] },
      { name: "Germany (and controlled territory)", side: "Axis", v: [73484, 104864, 1000730, 2420.3, 33.4] },
      { name: "Japanese Empire", side: "Axis", v: [13350, 49000, 380000, 184.5, 5.2] },
      { name: "Italian Empire", side: "Axis", v: [7200, 22000, 140000, 16.9, 2.3] },
    ],
    notes: "The United Kingdom's crude-oil figure is the source's total and likely includes oil from the Empire. Germany's oil figure includes about 23.4 million tons of synthetic oil made from coal. The Allies also had the oil of Iran, Venezuela and other places they controlled; the Axis had Romania's oil and, for a time, Japan's captured oil fields in the Dutch East Indies.",
  },

  glossary: [
    ["Mobilization", "Organizing a country's people, factories and resources to fight a war."],
    ["Total war", "A war in which a country commits nearly all of its economy, workers and civilians to winning, and in which the enemy's economy becomes a target."],
    ["Arsenal of democracy", "Roosevelt's 1940 phrase for the role he wanted the U.S. to play: building weapons for the countries fighting the Axis."],
    ["Lend-Lease", "The 1941 U.S. program that sent weapons, food, fuel and vehicles to the Allies without immediate payment."],
    ["Gross domestic product (GDP)", "The total value of all goods and services produced in a country in a year."],
    ["International dollars (1990 prices)", "An imaginary currency economists use to compare the size of different countries' economies in different years, adjusted for prices and inflation."],
    ["National income", "The total income earned in a country in a year; close to GDP. Military spending is often shown as a share of it."],
    ["Self-propelled gun", "An artillery or anti-tank gun mounted on a tracked armored vehicle, so it can move under its own power."],
    ["Synthetic oil", "Fuel made from coal by chemical processes. Germany, which had little natural oil, depended on it."],
    ["Conversion", "Switching factories from making civilian goods (cars, refrigerators) to war goods (tanks, aircraft engines)."],
    ["Mass production", "Making large numbers of identical items on assembly lines with standard parts, as U.S. car makers did."],
    ["Strategic bombing", "Bombing factories, oil plants, railroads and cities to weaken the enemy's ability to make war."],
    ["Forced labor", "Work people are made to do against their will. Nazi Germany forced millions of prisoners of war, civilians from occupied countries and concentration-camp prisoners to work in its war economy."],
    ["Allies / Axis", "The two sides. Major Allies: the United Kingdom, the Soviet Union, the United States and China. Major Axis powers: Germany, Japan and Italy."],
  ],

  questions: [
    { q: "In which year did the Allies first build more military aircraft than the Axis? By how much did they outbuild them in 1944?", hint: "Aircraft · Group by side · Table or Compare (Allies vs Axis, 1944).", setup: { cat: "aircraft", group: "side", view: "table", countries: "all" } },
    { q: "The United States did not enter the war until December 1941. How did its production of aircraft and tanks change from 1941 to 1943? What events explain the change?", hint: "Aircraft and Tanks · U.S. only · Line graph with key events on.", setup: { cat: "aircraft", group: "country", view: "line", countries: ["us"], events: true } },
    { q: "The Soviet Union lost much of its industry in 1941–42. Which data show this? How did it still build more tanks than Germany?", hint: "Steel and Tanks · USSR and Germany · Line graph; read the 1941 events.", setup: { cat: "steel", group: "country", view: "line", countries: ["ussr", "de"], events: true } },
    { q: "Compare Germany's production in 1942 with 1944. Why did it rise even while Allied bombing increased? What does the data not show about how it was produced?", hint: "Aircraft and Tanks · Germany · Compare 1942 vs 1944; read the Speer event and the facts.", setup: { cat: "aircraft", view: "compare", compare: [["aircraft","de",1942,1942],["aircraft","de",1944,1944],["tanks","de",1942,1942],["tanks","de",1944,1944]] } },
    { q: "Which country spent the largest share of its economy on the military, and in which year? What does that tell you about life on that country's home front?", hint: "Military spending (%) · All countries · Bar chart.", setup: { cat: "milshare", group: "country", view: "bar", countries: "all" } },
    { q: "Compare the size of the Allied and Axis economies (GDP) in 1942. How might a historian use this to explain the outcome of the war? What else besides economics mattered?", hint: "GDP · Group by side · Compare.", setup: { cat: "gdp", view: "compare", compare: [["gdp","Allies",1942,1942],["gdp","Axis",1942,1942]] } },
    { q: "Japan's aircraft production rose sharply in 1944. Why didn't more aircraft help Japan win?", hint: "Aircraft · Japan and U.S. · Line graph; read \"Did you know?\" and the notes.", setup: { cat: "aircraft", group: "country", view: "line", countries: ["us", "jp"], events: true } },
    { q: "Turn on \"Only count months at war.\" How do the side totals change for 1939–1941? Why might a historian choose to count them one way or the other?", hint: "Any category · Group by side · Table.", setup: { cat: "aircraft", group: "side", view: "table", countries: "all", atWar: true } },
    { q: "Pick one data set and explain one limit of the numbers (how they were counted, what is estimated, what is missing).", hint: "Open \"About the data\" and the notes under each chart.", setup: { cat: "tanks", group: "country", view: "table", countries: "all" } },
  ],
};
