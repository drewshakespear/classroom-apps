// =====================================================================
//  Classroom Apps settings — shared by every student app and /teacher
// =====================================================================
//  Paste the values from your STUDENT Supabase project:
//    Project Settings → API Keys → Project URL and the "anon public" key.
//
//  ⚠ Use the STUDENT project here — never the personal (Teacher Hub) one.
//  ⚠ Never paste a "service_role" or "secret" key anywhere in this repo.
//  (The anon key is designed to be public. Students can only call the four
//   student functions; they cannot read or change any table.)
// =====================================================================

window.CLASSROOM_CONFIG = {
  supabaseUrl: "https://txuamesavxdjmuzbvmfr.supabase.co",
  supabaseAnonKey: "sb_publishable_TfKexYe33VIkpc9EGgbMTQ_UGLxFI9V",
};

// The student apps that exist in this repo. ONE list, used by:
//   - the student home page (index.html): every app not marked hidden, grouped by `group`,
//     in the order listed here
//   - the teacher page: apps with usesSessions: true appear in its "App" menu for
//     starting a class session (join code + QR code)
// The privacy check refuses to publish if an app folder is missing from this list.
// Fields: slug, name, path, description, group, icon (one emoji),
//         usesSessions (true only if the app uses class codes), hidden (true = not on home page yet)
window.CLASSROOM_APPS = [
  { slug: "nation-on-the-move", name: "A Nation on the Move: Immigration, Cities & the West, 1850–1920", path: "/nation-on-the-move/", group: "The Industrial Revolution", icon: "🚂",
    description: "Interactive map and charts of how America changed during the Industrial Revolution: where immigrants came from and settled, the growth of cities, and the population moving west, census by census." },
  { slug: "ww1-trenches", name: "The Trenches of the Western Front", path: "/ww1-trenches/", group: "World War I", icon: "⛏️",
    description: "Interactive trench map of a British and German trench system, 1915–1918: front, support and reserve lines, no man's land, wire, machine guns, artillery, HQs, dugouts and mines, with tours and an attack simulator." },
  { slug: "ww1-western-front", name: "The Western Front, 1914–1918", path: "/ww1-western-front/", group: "World War I", icon: "🎖️",
    description: "Interactive map and timeline of the Western Front, August 1914 – November 1918: 1914 borders, front lines that move month by month, and about 100 battles and events by campaign." },
  { slug: "ww1-eastern-front", name: "The Eastern Front, 1914–1918", path: "/ww1-eastern-front/", group: "World War I", icon: "🦅",
    description: "Interactive map and timeline of the Eastern Front, August 1914 – November 1918: 1914 borders, front lines that move from the Baltic to the Black Sea, Romania, the Russian Revolution, Brest-Litovsk, and over 110 battles and events by campaign." },
  { slug: "japan-resources", name: "Japan's Resource Problem Before WWII", path: "/japan-resources/", group: "World War II", icon: "🛢️",
    description: "Explore a map of Asia in 1935 to see which raw materials Japan had, which it lacked, and who it bought them from." },
  { slug: "europe-war-map", name: "World War II in Europe", path: "/europe-war-map/", group: "World War II", icon: "🗺️",
    description: "Interactive map and timeline, August 1939 – May 1945: battles, bombing, occupation and the Holocaust." },
  { slug: "barbarossa-map", name: "Operation Barbarossa, 1941", path: "/barbarossa-map/", group: "World War II", icon: "❄️",
    description: "Interactive map and timeline of the German invasion of the Soviet Union, June – December 1941: the German plan and army group objectives, the front line day by day, about 60 battles and events, the losses on both sides and why it failed." },
  { slug: "battle-of-stalingrad", name: "The Battle of Stalingrad, 1942–43", path: "/battle-of-stalingrad/", group: "World War II", icon: "🏚️",
    description: "Interactive map of Stalingrad: Soviet defenses with side views, the German and Soviet battle plans, the battle step by step, and the cost." },
  { slug: "battle-of-el-alamein", name: "The Second Battle of El Alamein, 1942", path: "/battle-of-el-alamein/", group: "World War II", icon: "🏜️",
    description: "Interactive map of El Alamein: the front line and minefields, Axis and Allied battle plans and orders of battle, the battle step by step, tactics, strength and outcome." },
  { slug: "mediterranean-war-map", name: "War in the Mediterranean & North Africa", path: "/mediterranean-war-map/", group: "World War II", icon: "🗺️",
    description: "Interactive map and timeline of the war in the Mediterranean, North Africa and the Middle East, 1939 – 1945." },
  { slug: "pacific-war-map", name: "Island Hopping in the Pacific", path: "/pacific-war-map/", group: "World War II", icon: "🗺️",
    description: "Interactive map and timeline of the Pacific War, December 1941 – September 1945." },
  { slug: "wwii-timeline", name: "World War II: Three Theaters Timeline", path: "/wwii-timeline/", group: "World War II", icon: "🕰️",
    description: "Three stacked timelines (Pacific, Europe, Mediterranean & North Africa) that move together or separately, with over 600 political, military and other events." },
  { slug: "wwii-people", name: "People of World War II", path: "/wwii-people/", group: "World War II", icon: "👥",
    description: "An illustrated encyclopedia of 180 leaders, commanders, resisters, scientists, victims and witnesses: key events, loyalties and beliefs, life before and after the war, surprising facts, with a guide to who commanded what in major battles, collections, comparisons, an events list, glossary and quiz." },
  { slug: "nazi-government", name: "How the Nazi State Worked, 1933–1945", path: "/nazi-government/", group: "World War II", icon: "🗂️", hidden: true,
    description: "Interactive diagram of the government of Nazi Germany: state, Party, SS and police, armed forces and occupied Europe, with a day-by-day date slider, how each office was filled, who held it, rivalries, step-by-step processes and sources." },
  { slug: "wwii-production", name: "Arsenals of WWII: Production & the Economy", path: "/wwii-production/", group: "World War II", icon: "🏭",
    description: "Interactive charts, tables and comparisons of aircraft, tanks, weapons, steel, GDP and military spending for the six major powers, by country, side, year and month, 1939–1945." },
  { slug: "d-day-normandy", name: "D-Day & the Battle for Normandy", path: "/d-day-normandy/", group: "World War II", icon: "🪖",
    description: "Interactive map of D-Day: beaches, paratroopers, the Allied and German plans, and Omaha Beach's layered defenses." },
  { slug: "battle-of-the-bulge", name: "The Battle of the Bulge, 1944–45", path: "/battle-of-the-bulge/", group: "World War II", icon: "🌲",
    description: "Interactive map of the Ardennes: the front line at the start, German and American battle plans and orders of battle, the battle step by step, tactics, strength and outcome." },
  { slug: "battle-of-berlin", name: "The Battle of Berlin, 1945", path: "/battle-of-berlin/", group: "World War II", icon: "🏛️",
    description: "Interactive map from the Elbe to the Oder and into the streets of Berlin: the front line at the start, German, Soviet and American positions and plans, the battle step by step, tactics, strength and outcome." },
  { slug: "battle-of-tarawa", name: "The Battle of Tarawa, 1943", path: "/battle-of-tarawa/", group: "World War II", icon: "🏝️",
    description: "Interactive map of Betio Island: Japanese defenses with side views, the U.S. plan and landing beaches, the battle day by day, and the lessons that shaped island hopping." },
  { slug: "battle-of-saipan", name: "The Battle of Saipan, 1944", path: "/battle-of-saipan/", group: "World War II", icon: "🌴",
    description: "Interactive map of Saipan: Japanese defenses with side views, the U.S. order of battle and landing beaches, the first three days and the weeks that followed, and the outcome." },
  { slug: "battle-of-peleliu", name: "The Battle of Peleliu, 1944", path: "/battle-of-peleliu/", group: "World War II", icon: "🪸",
    description: "An interactive map of the Battle of Peleliu: Japanese defenses with side views of the reef, the Point and the cave-filled ridges, the U.S. plan and landing beaches, the battle day by day, context, strength, outcome, a student guide and a quiz." },
  { slug: "battle-of-iwo-jima", name: "The Battle of Iwo Jima, 1945", path: "/battle-of-iwo-jima/", group: "World War II", icon: "🌋",
    description: "Interactive map of Iwo Jima: Japanese defenses with side views, the U.S. order of battle and landing beaches, the first three days and the weeks that followed, and the cost." },
  { slug: "battle-of-okinawa", name: "The Battle of Okinawa, 1945", path: "/battle-of-okinawa/", group: "World War II", icon: "⛰️",
    description: "Explore the last great battle of the Pacific War: the landing beaches, the hidden defenses, the kamikazes and the cost." },
  { slug: "battle-of-britain", name: "Battle of Britain Simulation", path: "/battle-of-britain/", group: "World War II", icon: "✈️",
    description: "Run the Dowding System: track incoming raids and scramble squadrons to defend Britain in 1940." },
  { slug: "battle-of-the-atlantic", name: "Battle of the Atlantic", path: "/battle-of-the-atlantic/", group: "World War II", icon: "⚓",
    description: "Command the escorts of real WWII convoys, or a U-boat attacking them." },
  { slug: "great-depression", name: "Boom to Bust: Causes of the Great Depression", path: "/great-depression/", group: "The Great Depression", icon: "📉",
    description: "Make 1920s decisions, live through the crash, and see how five causes fed each other into the Great Depression." },
  { slug: "family-dilemma-1933", name: "The 1933 Family Dilemma", path: "/family-dilemma-1933/", group: "The Great Depression", icon: "🏚️",
    description: "Budget $18 for a family of four in the hard winter of early 1933. Cut, trade off, draw a Twist Card and see how your choices change your family's fate." },
  { slug: "nuclear-deterrence", name: "Balance of Terror", path: "/nuclear-deterrence/", group: "Cold War", icon: "☢️",
    description: "A simulation of nuclear deterrence: Massive Retaliation, first and second strike, and Mutually Assured Destruction." },
  { slug: "cold-war-map", name: "The Cold War World, 1939–2001", path: "/cold-war-map/", group: "Cold War", icon: "🌐",
    description: "Interactive world map and timeline: borders that change year by year, the two blocs, NATO, the Warsaw Pact and other alliances, and nearly 300 events." },
  { slug: "cold-war-timeline", name: "The Cold War: Four Timelines", path: "/cold-war-timeline/", group: "Cold War", icon: "🕰️",
    description: "Four stacked timelines (Space Race, the Soviet Union at home, the United States at home, and world events) that move together or separately, with over 500 dated political, military and other events, 1945–1991." },
  { slug: "cold-war-espionage", name: "Cold War Espionage Atlas", path: "/cold-war-espionage/", group: "Cold War", icon: "🕵️",
    description: "Interactive map and timeline of 108 espionage events, 1943–2001, tagged HUMINT, SIGINT, IMINT, covert action and more, with sections on the CIA, KGB, other services, military liaison missions, tradecraft, 32 known spies on both sides, a glossary, guided tours and a quiz." },
  { slug: "korean-war-map", name: "The Korean War, 1945–1953", path: "/korean-war-map/", group: "Cold War", icon: "🗺️",
    description: "Interactive map and timeline from the division of Korea in 1945 to the 1953 armistice: who controlled what, month by month, and about 150 land, sea and air battles and events by campaign." },
  { slug: "korean-war", name: "You Decide: Intervening in Korea", path: "/korean-war/", group: "Cold War", icon: "🎖️",
    description: "Advise President Truman through three Korean War decisions using primary sources, then see what really happened." },
  { slug: "vietnam-war-map", name: "The Vietnam War, 1945–1975", path: "/vietnam-war-map/", group: "Cold War", icon: "🗺️",
    description: "Interactive map and timeline of the wars in Vietnam, Laos and Cambodia, 1945–1975: changing borders and names, who controlled what, and about 185 land, air and sea events by campaign." },
  { slug: "vietnam-draft-lottery", name: "The Vietnam Draft Lottery", path: "/vietnam-draft-lottery/", group: "Cold War", icon: "🎲",
    description: "Pick a month and day to see the number it drew in each Vietnam draft lottery, 1969–1972, and whether it was called. Learn how the lottery worked and why the first one wasn't really random." },
  { slug: "us-history-timeline", name: "Modern America: U.S. History Timeline, 1865–2026", path: "/us-history-timeline/", group: "U.S. Government & History", icon: "🦅",
    description: "Interactive timeline from the end of the Civil War to today: 15 color-coded eras, political, domestic and foreign events with explanations, presidents, era overviews, a printable list and a quiz." },
  { slug: "presidents", name: "U.S. Presidents Reference", path: "/presidents/", group: "U.S. Government & History", icon: "🏛️",
    description: "Every president: elections, Congress, cabinet, Supreme Court picks, major events and laws." },
  { slug: "us-government", name: "How the U.S. Government Works", path: "/us-government/", group: "U.S. Government & History", icon: "⚖️",
    description: "Interactive diagram of federal, state, local and tribal government: branches, departments, checks and balances, how each official is chosen, and how it changed from 1781 to today." },
  { slug: "quick-response", name: "Quick Response", path: "/quick-response/", group: "Class Activities", icon: "💬", usesSessions: true, hidden: true,
    description: "Answer a question during class. You'll need the class code from your teacher." },
];
