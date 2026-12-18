// =====================================================================
//  Modern America timeline: eras, presidents, categories, topics and
//  reference numbers. Events are in data-events-1.js (1865–1945) and
//  data-events-2.js (1945–2026).
//
//  Era boundaries are common ways historians and textbooks divide the
//  period. They are not exact, and books draw them in different places.
// =====================================================================
(function () {
  "use strict";

  const CATS = [
    { id: "pol", name: "Political", icon: "🏛️",
      desc: "Government at home: presidents and elections, laws, constitutional amendments, Supreme Court decisions, scandals and impeachments." },
    { id: "dom", name: "Domestic", icon: "🏠",
      desc: "Life inside the United States: the economy, work and labor, social and civil rights movements, immigration, science, culture and disasters." },
    { id: "for", name: "Foreign", icon: "🌎",
      desc: "The United States and the world: wars and battles abroad, treaties and alliances, diplomacy, expansion and foreign policy." },
  ];

  const TOPICS = [
    ["rights", "✊ Civil rights & equality"],
    ["women", "♀ Women's rights"],
    ["native", "🪶 Native Americans & the West"],
    ["immig", "🗽 Immigration"],
    ["labor", "🛠️ Workers & labor unions"],
    ["econ", "💵 Economy & business"],
    ["reform", "📜 Reform & government programs"],
    ["elect", "🗳️ Presidents & elections"],
    ["court", "⚖️ Supreme Court cases"],
    ["amend", "📃 Constitutional amendments"],
    ["war", "⚔️ War & the military"],
    ["expan", "🚢 Expansion & empire"],
    ["coldwar", "☢️ Cold War"],
    ["terror", "🛡️ Terrorism & security"],
    ["tech", "💡 Science & technology"],
    ["env", "🌱 Environment & disasters"],
    ["culture", "🎵 Society & culture"],
    ["youth", "🎒 Students & young people"],
  ];

  // go: other apps on this site that cover the era in more depth.
  const ERAS = [
    { id: "recon", name: "Reconstruction", short: "Reconstruction", start: "1865-01-01", end: "1877-03-04", color: "#9a4a2c",
      summary: "The Civil War ended slavery, and the nation had to decide what freedom and citizenship would mean for four million formerly enslaved people. Congress passed three amendments and sent the army into the South, and Black men voted and held office for the first time. White Southern resistance, terror by groups like the Ku Klux Klan, and the North's fading interest ended Reconstruction in 1877.",
      themes: ["Rebuilding the Union after the Civil War", "The 13th, 14th and 15th Amendments", "Freedom, citizenship and voting for Black Americans", "Presidential vs. Congressional Reconstruction", "Violent resistance and the Compromise of 1877"],
      questions: ["Was Reconstruction a success, a failure, or both? Use at least three events as evidence.", "How did the 14th Amendment change the relationship between citizens and the national government?"] },
    { id: "gilded", name: "The Gilded Age", short: "Gilded Age", start: "1877-03-04", end: "1898-04-25", color: "#7d6410",
      summary: "Railroads, steel, oil and electricity turned the United States into the world's leading industrial power, and a few business leaders built enormous fortunes. Millions of immigrants filled the cities and factories, where wages were low and work was dangerous, and workers organized unions and went on strike. In the West, settlement and the army destroyed the independence of Native nations, and in the South, Jim Crow laws took away Black rights.",
      themes: ["Industrialization, big business and monopolies", "New immigration and the growth of cities", "Labor unions and violent strikes", "The closing of the frontier and Native American wars", "Political corruption, Populism and the rise of Jim Crow"],
      questions: ["Mark Twain called this era \"gilded\": golden on the surface, cheap underneath. Which events support that name?", "How did workers, farmers and Black Americans each try to fight back against the problems of the era?"] },
    { id: "prog", name: "Imperialism & the Progressive Era", short: "Progressive Era", start: "1898-04-25", end: "1917-04-06", color: "#2f7a4b",
      summary: "The Spanish-American War made the United States an overseas empire with colonies in the Pacific and the Caribbean, and presidents used the navy and the Panama Canal to extend American power. At home, Progressive reformers, journalists and presidents attacked monopolies, unsafe food, child labor and corrupt politics. Four constitutional amendments followed, but most reformers ignored or supported segregation.",
      themes: ["Becoming a world power: Hawaii, the Philippines, Panama", "Muckrakers and Progressive reform", "Trust-busting and regulating business", "Women's suffrage and new civil rights groups", "The Great Migration begins"],
      questions: ["Should the United States have taken an overseas empire? What did supporters and opponents (the Anti-Imperialist League) argue?", "Which Progressive reforms still affect your life today?"] },
    { id: "ww1", name: "World War I & Its Aftermath", short: "World War I", start: "1917-04-06", end: "1920-01-01", color: "#6a4c9c",
      summary: "The United States entered the Great War in April 1917 after German submarine attacks and the Zimmermann Telegram. Two million Americans went to France, and the economy and government at home mobilized for total war, with new limits on free speech. Wilson's plan for a lasting peace failed when the Senate rejected the Treaty of Versailles, and the war was followed by a deadly flu pandemic, strikes, race riots and a Red Scare.",
      themes: ["Why the U.S. entered the war", "The home front and limits on free speech", "Wilson's Fourteen Points and the League of Nations", "The 1918 influenza pandemic", "The Red Scare and Red Summer of 1919"],
      questions: ["Why did the United States give up neutrality in 1917?", "Why did the Senate reject the Treaty of Versailles, and what did that mean for America's role in the world?"],
      go: ["ww1-western-front", "ww1-trenches"] },
    { id: "twenties", name: "The Roaring Twenties", short: "Roaring '20s", start: "1920-01-01", end: "1929-10-29", color: "#b0446b",
      summary: "The 1920s brought cars, radio, movies, jazz and buying on credit, and for the first time more Americans lived in cities than on farms. Women could vote, and the Harlem Renaissance celebrated Black culture. The decade also saw Prohibition and organized crime, a revived Ku Klux Klan, strict new immigration limits, and clashes between modern and traditional values, all ending in the stock market crash of 1929.",
      themes: ["A consumer economy: cars, radio and credit", "Prohibition", "The Harlem Renaissance and the Jazz Age", "Nativism: immigration quotas and the KKK", "Modern vs. traditional values"],
      questions: ["Did the Twenties \"roar\" for everyone? Find evidence of groups who were left out.", "Which trends of the 1920s helped cause the Great Depression?"] },
    { id: "depression", name: "The Great Depression & the New Deal", short: "Depression & New Deal", start: "1929-10-29", end: "1941-12-07", color: "#56626e",
      summary: "After the 1929 crash, thousands of banks failed and by 1933 a quarter of American workers had no job. Franklin Roosevelt's New Deal used the federal government as never before: relief for the jobless, recovery programs, and lasting reforms such as Social Security, bank deposit insurance and labor rights. Meanwhile, as war spread in Europe and Asia, the U.S. moved from strict neutrality toward helping Britain.",
      themes: ["Causes of the Depression", "Hoover's response vs. Roosevelt's New Deal", "Relief, recovery and reform", "The Dust Bowl", "From isolationism to the \"arsenal of democracy\""],
      questions: ["How did the New Deal permanently change what Americans expect from the federal government?", "Was the United States truly neutral between 1939 and 1941?"],
      go: ["great-depression"] },
    { id: "ww2", name: "World War II", short: "World War II", start: "1941-12-07", end: "1945-09-02", color: "#3a5882",
      summary: "Japan's attack on Pearl Harbor brought the United States into World War II, and 16 million Americans served in Europe, North Africa and the Pacific. American factories out-produced every other country, and women and minorities took new jobs while Japanese Americans were forced into camps. The war ended with Germany's surrender and the atomic bombings of Hiroshima and Nagasaki, leaving the U.S. the world's strongest power.",
      themes: ["Pearl Harbor and entering the war", "The war in Europe and the Pacific", "The home front: production, rationing, women at work", "Japanese American incarceration", "The atomic bomb"],
      questions: ["How did World War II create opportunities for some Americans and take away rights from others?", "Was the decision to use the atomic bomb justified? What did leaders know at the time?"],
      go: ["wwii-timeline", "europe-war-map", "pacific-war-map", "d-day-normandy", "wwii-production"] },
    { id: "postwar", name: "Postwar America & the Early Cold War", short: "Early Cold War", start: "1945-09-02", end: "1960-01-01", color: "#1f7676",
      summary: "The United States and the Soviet Union quickly went from allies to rivals in a Cold War, and America committed to containing communism with aid, alliances and a war in Korea. At home, fear of communist spies fed a Second Red Scare, while a booming economy, the GI Bill, suburbs, cars and television built a large middle class. The modern civil rights movement won its first major victories in the courts and the streets.",
      themes: ["Containment: the Truman Doctrine, Marshall Plan and NATO", "The Korean War and the nuclear arms race", "McCarthyism and the Second Red Scare", "The baby boom and the suburbs", "Brown v. Board and the Montgomery bus boycott"],
      questions: ["How did the Cold War affect life inside the United States?", "Why did the civil rights movement gain strength in the 1950s?"],
      go: ["cold-war-timeline", "cold-war-map", "korean-war-map", "korean-war", "nuclear-deterrence"] },
    { id: "sixties", name: "The Sixties: Civil Rights, the Great Society & Vietnam", short: "The Sixties", start: "1960-01-01", end: "1969-01-20", color: "#b25a1c",
      summary: "Sit-ins, marches and court cases pushed Congress to pass the Civil Rights Act and the Voting Rights Act, and Lyndon Johnson's Great Society launched Medicare and a War on Poverty. The Cold War brought the Cuban Missile Crisis and a growing war in Vietnam that divided the nation. By 1968, assassinations, riots and antiwar protests made it one of the most turbulent years in American history.",
      themes: ["The civil rights movement at its height", "The New Frontier and the Great Society", "The Cuban Missile Crisis and the space race", "Escalation in Vietnam and the antiwar movement", "Women's, Latino and Native American rights movements"],
      questions: ["What strategies did civil rights activists use, and which ones were most effective?", "Why did the Vietnam War divide Americans so deeply?"],
      go: ["vietnam-war-map", "cold-war-timeline"] },
    { id: "limits", name: "Vietnam, Watergate & an Age of Limits", short: "Age of Limits", start: "1969-01-20", end: "1981-01-20", color: "#6b6828",
      summary: "Americans walked on the Moon, but the 1970s also brought the end of the Vietnam War in defeat, the Watergate scandal and the only resignation of a president. Oil embargoes, gas lines and \"stagflation\" (high inflation plus unemployment) ended the long postwar boom. New movements won environmental laws, Title IX and rights for Native Americans and people with disabilities, while détente eased tensions with the Soviet Union and China.",
      themes: ["Ending the Vietnam War", "Watergate and limits on presidential power", "The energy crisis and stagflation", "The environmental movement", "Détente and the Iran hostage crisis"],
      questions: ["How did Vietnam and Watergate change Americans' trust in their government?", "Why do historians call the 1970s an \"age of limits\"?"],
      go: ["vietnam-war-map", "cold-war-timeline"] },
    { id: "reagan", name: "The Reagan Era & the End of the Cold War", short: "Reagan Era", start: "1981-01-20", end: "1991-12-26", color: "#a33a3a",
      summary: "Ronald Reagan cut taxes and regulations, raised military spending and promised to shrink the federal government, and a new conservative movement reshaped American politics. Reagan first confronted the Soviet Union as an \"evil empire,\" then signed a major arms treaty with Mikhail Gorbachev. Communism collapsed in Eastern Europe in 1989, the U.S. led a coalition in the Gulf War, and the Soviet Union dissolved in 1991.",
      themes: ["Reaganomics and the conservative movement", "The arms race and the end of the Cold War", "The Iran-Contra affair", "The AIDS crisis", "The Gulf War"],
      questions: ["What caused the end of the Cold War, and how much credit should the United States get?", "How did the conservative movement change American government in the 1980s?"],
      go: ["cold-war-timeline", "cold-war-map", "nuclear-deterrence"] },
    { id: "digital", name: "Post–Cold War America & the Digital Age", short: "Post–Cold War", start: "1991-12-26", end: "2001-09-11", color: "#2c6aa3",
      summary: "With the Soviet Union gone, the United States was the world's only superpower and debated when to use force in places like Somalia, Bosnia and Kosovo. The internet and personal computers changed how Americans worked, shopped and communicated, and a long economic boom ended with balanced federal budgets. Politics grew more divided, from the 1994 Republican takeover of Congress to Clinton's impeachment and the disputed 2000 election.",
      themes: ["America as the only superpower", "The internet and globalization (NAFTA)", "Domestic terrorism", "Welfare and crime laws", "Impeachment and the 2000 election"],
      questions: ["How should a superpower decide when to intervene abroad? Compare Somalia, Bosnia and Kosovo.", "How did the internet change American life in the 1990s?"] },
    { id: "terror", name: "9/11 & the War on Terror", short: "War on Terror", start: "2001-09-11", end: "2008-09-15", color: "#4b4a6e",
      summary: "The September 11, 2001 attacks killed nearly 3,000 people and led to wars in Afghanistan and Iraq, a new Department of Homeland Security and wide new surveillance powers. Debates over security, civil liberties, torture and the Iraq War divided the country. At home, Hurricane Katrina exposed failures of government, while smartphones and social media began to transform daily life.",
      themes: ["The September 11 attacks", "Wars in Afghanistan and Iraq", "Security vs. civil liberties", "Hurricane Katrina", "Smartphones and social media"],
      questions: ["How much freedom should a nation give up for security? Use the Patriot Act and Guantánamo as examples.", "Why did the United States go to war in Iraq, and what were the results?"] },
    { id: "recession", name: "The Great Recession & Recovery", short: "Great Recession", start: "2008-09-15", end: "2017-01-20", color: "#3a7a38",
      summary: "The collapse of the housing bubble set off the worst financial crisis since the 1930s, and millions of Americans lost jobs and homes. Barack Obama, the first Black president, signed a stimulus, new bank rules and the Affordable Care Act. American forces killed Osama bin Laden and left Iraq, while movements from the Tea Party to Occupy Wall Street and Black Lives Matter, and Supreme Court rulings on marriage and voting, reflected a deeply divided country.",
      themes: ["The financial crisis and the Great Recession", "The Affordable Care Act", "The first Black president", "Black Lives Matter and voting rights", "Same-sex marriage"],
      questions: ["How did the government's response to the 2008 crisis compare to its response to the Great Depression?", "Which events of this era show growing political polarization?"],
      go: ["great-depression"] },
    { id: "contemporary", name: "Contemporary America", short: "Contemporary", start: "2017-01-20", end: "2027-01-01", color: "#83398a",
      summary: "Donald Trump's first presidency brought tariffs and trade wars, a new immigration policy and two impeachments. The COVID-19 pandemic killed more than a million Americans and shut down schools and businesses, and George Floyd's murder set off some of the largest protests in U.S. history. After a disputed election and the January 6 attack on the Capitol, Joe Biden's presidency faced inflation and wars in Ukraine and Gaza, and Trump returned to the White House in 2025.",
      themes: ["A deeply divided country", "The COVID-19 pandemic", "Racial justice protests", "January 6 and the peaceful transfer of power", "Trade, tariffs and new conflicts abroad"],
      questions: ["What are the biggest disagreements in American politics today? Trace one back to an earlier era on this timeline.", "How do recent events compare with earlier ones, such as the 1918 flu pandemic or the protests of the 1960s?"] },
  ];

  // Party is shown as text so the band is not color-coded by party.
  const PRESIDENTS = [
    { n: 16, name: "Abraham Lincoln", short: "Lincoln", party: "Republican", start: "1861-03-04", end: "1865-04-15", note: "Assassinated" },
    { n: 17, name: "Andrew Johnson", short: "A. Johnson", party: "Democrat (elected vice president on the National Union ticket)", start: "1865-04-15", end: "1869-03-04", note: "Impeached; acquitted by one vote" },
    { n: 18, name: "Ulysses S. Grant", short: "Grant", party: "Republican", start: "1869-03-04", end: "1877-03-04" },
    { n: 19, name: "Rutherford B. Hayes", short: "Hayes", party: "Republican", start: "1877-03-04", end: "1881-03-04" },
    { n: 20, name: "James A. Garfield", short: "Garfield", party: "Republican", start: "1881-03-04", end: "1881-09-19", note: "Assassinated" },
    { n: 21, name: "Chester A. Arthur", short: "Arthur", party: "Republican", start: "1881-09-19", end: "1885-03-04" },
    { n: 22, name: "Grover Cleveland", short: "Cleveland", party: "Democrat", start: "1885-03-04", end: "1889-03-04", note: "First of two non-consecutive terms" },
    { n: 23, name: "Benjamin Harrison", short: "B. Harrison", party: "Republican", start: "1889-03-04", end: "1893-03-04" },
    { n: 24, name: "Grover Cleveland", short: "Cleveland", party: "Democrat", start: "1893-03-04", end: "1897-03-04", note: "Second, non-consecutive term" },
    { n: 25, name: "William McKinley", short: "McKinley", party: "Republican", start: "1897-03-04", end: "1901-09-14", note: "Assassinated" },
    { n: 26, name: "Theodore Roosevelt", short: "T. Roosevelt", party: "Republican", start: "1901-09-14", end: "1909-03-04" },
    { n: 27, name: "William Howard Taft", short: "Taft", party: "Republican", start: "1909-03-04", end: "1913-03-04", note: "Later Chief Justice of the United States" },
    { n: 28, name: "Woodrow Wilson", short: "Wilson", party: "Democrat", start: "1913-03-04", end: "1921-03-04" },
    { n: 29, name: "Warren G. Harding", short: "Harding", party: "Republican", start: "1921-03-04", end: "1923-08-02", note: "Died in office" },
    { n: 30, name: "Calvin Coolidge", short: "Coolidge", party: "Republican", start: "1923-08-02", end: "1929-03-04" },
    { n: 31, name: "Herbert Hoover", short: "Hoover", party: "Republican", start: "1929-03-04", end: "1933-03-04" },
    { n: 32, name: "Franklin D. Roosevelt", short: "F. Roosevelt", party: "Democrat", start: "1933-03-04", end: "1945-04-12", note: "Elected four times; died in office" },
    { n: 33, name: "Harry S. Truman", short: "Truman", party: "Democrat", start: "1945-04-12", end: "1953-01-20" },
    { n: 34, name: "Dwight D. Eisenhower", short: "Eisenhower", party: "Republican", start: "1953-01-20", end: "1961-01-20" },
    { n: 35, name: "John F. Kennedy", short: "Kennedy", party: "Democrat", start: "1961-01-20", end: "1963-11-22", note: "Assassinated" },
    { n: 36, name: "Lyndon B. Johnson", short: "L. Johnson", party: "Democrat", start: "1963-11-22", end: "1969-01-20" },
    { n: 37, name: "Richard Nixon", short: "Nixon", party: "Republican", start: "1969-01-20", end: "1974-08-09", note: "Resigned" },
    { n: 38, name: "Gerald Ford", short: "Ford", party: "Republican", start: "1974-08-09", end: "1977-01-20", note: "Never elected president or vice president" },
    { n: 39, name: "Jimmy Carter", short: "Carter", party: "Democrat", start: "1977-01-20", end: "1981-01-20" },
    { n: 40, name: "Ronald Reagan", short: "Reagan", party: "Republican", start: "1981-01-20", end: "1989-01-20" },
    { n: 41, name: "George H. W. Bush", short: "G. H. W. Bush", party: "Republican", start: "1989-01-20", end: "1993-01-20" },
    { n: 42, name: "Bill Clinton", short: "Clinton", party: "Democrat", start: "1993-01-20", end: "2001-01-20", note: "Impeached; acquitted" },
    { n: 43, name: "George W. Bush", short: "G. W. Bush", party: "Republican", start: "2001-01-20", end: "2009-01-20" },
    { n: 44, name: "Barack Obama", short: "Obama", party: "Democrat", start: "2009-01-20", end: "2017-01-20" },
    { n: 45, name: "Donald Trump", short: "Trump", party: "Republican", start: "2017-01-20", end: "2021-01-20", note: "Impeached twice; acquitted both times" },
    { n: 46, name: "Joe Biden", short: "Biden", party: "Democrat", start: "2021-01-20", end: "2025-01-20" },
    { n: 47, name: "Donald Trump", short: "Trump", party: "Republican", start: "2025-01-20", end: null, note: "Second, non-consecutive term" },
  ];

  // U.S. Census population (resident population, rounded).
  const CENSUS = [
    [1860, "31.4 million"], [1870, "38.6 million"], [1880, "50.2 million"], [1890, "63.0 million"], [1900, "76.2 million"],
    [1910, "92.2 million"], [1920, "106.0 million"], [1930, "123.2 million"], [1940, "132.2 million"], [1950, "151.3 million"],
    [1960, "179.3 million"], [1970, "203.2 million"], [1980, "226.5 million"], [1990, "248.7 million"], [2000, "281.4 million"],
    [2010, "308.7 million"], [2020, "331.4 million"],
  ];

  // States admitted after 1865 (there were 36 states when the timeline begins).
  const STATES = [
    ["1867-03-01", "Nebraska"], ["1876-08-01", "Colorado"], ["1889-11-02", "North Dakota"], ["1889-11-02", "South Dakota"],
    ["1889-11-08", "Montana"], ["1889-11-11", "Washington"], ["1890-07-03", "Idaho"], ["1890-07-10", "Wyoming"],
    ["1896-01-04", "Utah"], ["1907-11-16", "Oklahoma"], ["1912-01-06", "New Mexico"], ["1912-02-14", "Arizona"],
    ["1959-01-03", "Alaska"], ["1959-08-21", "Hawaii"],
  ];

  // Other apps on this site, for "Explore more" links.
  const APPS = {
    "ww1-western-front": "The Western Front, 1914–1918 (map)",
    "ww1-trenches": "The Trenches of the Western Front",
    "great-depression": "Boom to Bust: Causes of the Great Depression",
    "wwii-timeline": "World War II: Three Theaters Timeline",
    "mediterranean-war-map": "War in the Mediterranean & North Africa (map)",
    "europe-war-map": "World War II in Europe (map)",
    "pacific-war-map": "Island Hopping in the Pacific (map)",
    "d-day-normandy": "D-Day & the Battle for Normandy",
    "wwii-production": "Arsenals of WWII: Production & the Economy",
    "cold-war-timeline": "The Cold War: Four Timelines",
    "cold-war-map": "The Cold War World (map)",
    "korean-war-map": "The Korean War (map)",
    "korean-war": "You Decide: Intervening in Korea",
    "vietnam-war-map": "The Vietnam War (map)",
    "nuclear-deterrence": "Balance of Terror (simulation)",
    "presidents": "U.S. Presidents Reference",
    "us-government": "How the U.S. Government Works",
  };

  window.USH = { CATS, TOPICS, ERAS, PRESIDENTS, CENSUS, STATES, APPS, START: 1865, END: 2027 };
  window.USH_EVENTS = [];
})();
