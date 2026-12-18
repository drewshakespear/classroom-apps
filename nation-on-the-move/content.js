// A Nation on the Move: written content (labels, history notes, study guide, quiz).
// The numbers are in data.js; the map shapes are in map.js.
window.NOM_TEXT = (function () {
  "use strict";

  // ---------- Where immigrants came from ----------
  // Each country group belongs to one world region. Colors follow the region (or, inside a
  // region, a fixed order), never the rank.
  const REGIONS = [
    { id: "nw", name: "Northern & Western Europe", short: "N. & W. Europe", members: ["ireland", "britain", "germany", "scandinavia", "othernw"] },
    { id: "se", name: "Southern & Eastern Europe", short: "S. & E. Europe", members: ["italy", "austria", "russia", "greece", "otherse"] },
    { id: "asia", name: "Asia", short: "Asia", members: ["china", "japan", "otherasia"] },
    { id: "canada", name: "Canada", short: "Canada", members: ["canada"] },
    { id: "latam", name: "Mexico, the Caribbean & Latin America", short: "Mexico & Latin Am.", members: ["mexico", "caribbean", "otheram"] },
    { id: "other", name: "Other & not recorded", short: "Other", members: ["other"] },
  ];
  const ORIGINS = {
    ireland: { name: "Ireland" },
    britain: { name: "Great Britain", note: "England, Scotland and Wales" },
    germany: { name: "Germany", note: "the German states; united as the German Empire in 1871" },
    scandinavia: { name: "Scandinavia", note: "Sweden, Norway, Denmark (and Finland in the census counts)" },
    othernw: { name: "Other N. & W. Europe", note: "France, the Netherlands, Belgium, Switzerland, Luxembourg" },
    italy: { name: "Italy", note: "the Italian states; united in 1861" },
    austria: { name: "Austria-Hungary", note: "after 1918: Austria, Hungary and Czechoslovakia" },
    russia: { name: "Russia & Poland", note: "the Russian Empire, including most of Poland, Lithuania and Finland; after 1918: the Soviet Union, Poland and Lithuania. Many were Jewish." },
    greece: { name: "Greece" },
    otherse: { name: "Other S. & E. Europe", note: "Portugal, Spain, Romania, Bulgaria, Serbia/Yugoslavia, the Ottoman Empire (Turkey) and others" },
    china: { name: "China" },
    japan: { name: "Japan" },
    otherasia: { name: "Other Asia", note: "India, Syria and Lebanon, Armenia, Persia, the Philippines and others" },
    canada: { name: "Canada", note: "including Newfoundland" },
    mexico: { name: "Mexico" },
    caribbean: { name: "Caribbean", note: "Cuba, Jamaica, Haiti and other islands" },
    otheram: { name: "Central & South America" },
    other: { name: "Other & not recorded", note: "Africa, Australia and the Pacific, born at sea, or no country written down" },
  };

  // ---------- State or territory in each census year ----------
  // kind: state | territory | unorganized | foreign | district
  const T = (kind, label) => ({ kind, label });
  const STATUS = {
    1850: {
      CA: T("state", "State (admitted September 9, 1850, a few months after the census began)"),
      MN: T("territory", "Minnesota Territory"),
      OR: T("territory", "Oregon Territory"), WA: T("territory", "Oregon Territory"), ID: T("territory", "Oregon Territory"),
      UT: T("territory", "Utah Territory (created September 1850 from land taken from Mexico)"),
      NV: T("territory", "Utah Territory (created September 1850 from land taken from Mexico)"),
      NM: T("territory", "New Mexico Territory (created September 1850 from land taken from Mexico)"),
      AZ: T("territory", "New Mexico Territory (created September 1850 from land taken from Mexico)"),
      CO: T("unorganized", "Unorganized land and parts of the Utah and New Mexico territories"),
      KS: T("unorganized", "Unorganized territory (\"Indian Country\")"), NE: T("unorganized", "Unorganized territory (\"Indian Country\")"),
      ND: T("unorganized", "Unorganized land and part of Minnesota Territory"), SD: T("unorganized", "Unorganized land and part of Minnesota Territory"),
      MT: T("unorganized", "Unorganized land and part of Oregon Territory"), WY: T("unorganized", "Unorganized land and parts of the Oregon and Utah territories"),
      OK: T("unorganized", "Indian Territory (lands of the Cherokee, Choctaw, Chickasaw, Creek, Seminole and other nations)"),
      AK: T("foreign", "Russian America (part of the Russian Empire until 1867)"),
      HI: T("foreign", "Kingdom of Hawaii (independent until 1893; annexed by the U.S. in 1898)"),
    },
    1860: {
      KS: T("territory", "Kansas Territory (became a state in January 1861)"),
      NE: T("territory", "Nebraska Territory"), NM: T("territory", "New Mexico Territory"), AZ: T("territory", "New Mexico Territory"),
      UT: T("territory", "Utah Territory"), NV: T("territory", "Utah Territory (Nevada Territory was created in March 1861)"),
      CO: T("territory", "Parts of the Kansas, Nebraska, Utah and New Mexico territories (Colorado Territory was created in February 1861)"),
      WA: T("territory", "Washington Territory"), ID: T("territory", "Washington Territory"),
      MT: T("territory", "Parts of the Washington and Nebraska territories"), WY: T("territory", "Parts of the Nebraska, Utah and Washington territories"),
      ND: T("unorganized", "Unorganized land (Dakota Territory was created in March 1861)"), SD: T("unorganized", "Unorganized land (Dakota Territory was created in March 1861)"),
      OK: T("unorganized", "Indian Territory"),
      AK: T("foreign", "Russian America (bought by the U.S. in 1867)"), HI: T("foreign", "Kingdom of Hawaii"),
    },
    1870: {
      NM: T("territory", "New Mexico Territory"), AZ: T("territory", "Arizona Territory"), UT: T("territory", "Utah Territory"),
      CO: T("territory", "Colorado Territory"), WA: T("territory", "Washington Territory"), ID: T("territory", "Idaho Territory"),
      MT: T("territory", "Montana Territory"), WY: T("territory", "Wyoming Territory"),
      ND: T("territory", "Dakota Territory"), SD: T("territory", "Dakota Territory"),
      OK: T("unorganized", "Indian Territory (not counted by the census)"),
      AK: T("territory", "Department of Alaska (bought from Russia in 1867; not counted until 1880)"), HI: T("foreign", "Kingdom of Hawaii"),
    },
    1880: {
      NM: T("territory", "New Mexico Territory"), AZ: T("territory", "Arizona Territory"), UT: T("territory", "Utah Territory"),
      WA: T("territory", "Washington Territory"), ID: T("territory", "Idaho Territory"), MT: T("territory", "Montana Territory"),
      WY: T("territory", "Wyoming Territory"), ND: T("territory", "Dakota Territory"), SD: T("territory", "Dakota Territory"),
      OK: T("unorganized", "Indian Territory (not counted by the census)"),
      AK: T("territory", "Department of Alaska"), HI: T("foreign", "Kingdom of Hawaii"),
    },
    1890: {
      NM: T("territory", "New Mexico Territory"), AZ: T("territory", "Arizona Territory"), UT: T("territory", "Utah Territory"),
      ID: T("territory", "Idaho Territory (became a state on July 3, 1890, a month after the census)"),
      WY: T("territory", "Wyoming Territory (became a state on July 10, 1890, a month after the census)"),
      OK: T("territory", "Oklahoma Territory (created 1890) and Indian Territory"),
      AK: T("territory", "District of Alaska"), HI: T("foreign", "Kingdom of Hawaii (its queen was overthrown in 1893; annexed by the U.S. in 1898)"),
    },
    1900: {
      NM: T("territory", "New Mexico Territory"), AZ: T("territory", "Arizona Territory"),
      OK: T("territory", "Oklahoma Territory and Indian Territory"),
      AK: T("territory", "District of Alaska"), HI: T("territory", "Territory of Hawaii (annexed 1898)"),
    },
    1910: {
      NM: T("territory", "New Mexico Territory (became a state in 1912)"), AZ: T("territory", "Arizona Territory (became a state in 1912)"),
      AK: T("territory", "District of Alaska"), HI: T("territory", "Territory of Hawaii"),
    },
    1920: { AK: T("territory", "Territory of Alaska"), HI: T("territory", "Territory of Hawaii") },
  };
  function statusOf(abbr, year) {
    if (abbr === "DC") return T("district", "District of Columbia, the national capital (not a state)");
    return (STATUS[year] && STATUS[year][abbr]) || T("state", "State");
  }

  // ---------- Where immigrant groups settled ----------
  // General patterns described by historians and shown in the census of 1890-1920.
  // "major" = the main centers of the group; "also" = other places with large communities.
  const GROUPS = [
    { id: "irish", name: "Irish", origin: ["ireland"], peak: "1840s–1880s",
      major: ["NY", "MA", "PA", "IL", "NJ", "CT", "RI"], also: ["CA", "OH", "MI", "MO", "WI", "MN", "MD"],
      text: "Most Irish immigrants were poor farmers escaping hunger: the Great Famine (1845–1852) killed about a million people in Ireland. They arrived in East Coast ports and mostly stayed in cities, where men dug canals, built railroads and worked on docks and in factories, and many young women worked as household servants. Irish Americans became a force in big-city politics, police and fire departments, and the Catholic Church. They also faced open discrimination (\"No Irish Need Apply\")." },
    { id: "german", name: "Germans", origin: ["germany"], peak: "1850s and 1880s",
      major: ["NY", "IL", "WI", "PA", "OH", "MO", "MN", "MI", "IA", "NJ"], also: ["TX", "NE", "KS", "IN", "CA", "MD", "KY"],
      text: "Germans were the largest immigrant group for most of the 1800s. Many were farmers who bought land in the Midwest; others were skilled craftsmen, brewers, bakers and shopkeepers. Cincinnati, Milwaukee and St. Louis (the \"German Triangle\") had large German neighborhoods with German newspapers, churches, schools and clubs. Some left after the failed revolutions of 1848; others were drawn by cheap farmland." },
    { id: "scand", name: "Scandinavians", origin: ["scandinavia"], peak: "1880s",
      major: ["MN", "WI", "IL", "IA", "ND", "WA"], also: ["NE", "SD", "MI", "NY", "MA", "CA", "UT", "OR", "KS"],
      text: "Swedes, Norwegians and Danes mostly came as families looking for farmland. Many claimed land under the Homestead Act on the northern plains of Minnesota, Wisconsin and the Dakotas, where the climate felt familiar. Chicago and Minneapolis had large Swedish neighborhoods, and later many moved on to logging, fishing and farming in Washington State. Danish converts to the Mormon church settled in Utah." },
    { id: "british", name: "English, Scots & Welsh", origin: ["britain"], peak: "1880s",
      major: ["PA", "NY", "MA", "IL", "MI", "OH"], also: ["CA", "NJ", "UT", "WI", "CO", "WA", "RI"],
      text: "British immigrants spoke English and were often skilled workers, so they spread across the country and were rarely seen as outsiders. Welsh and Cornish miners worked in the coal fields of Pennsylvania and the copper and silver mines of the West; English textile workers went to New England mills. Many English converts to the Mormon church settled in Utah." },
    { id: "italian", name: "Italians", origin: ["italy"], peak: "1900s",
      major: ["NY", "PA", "NJ", "MA", "IL", "CA"], also: ["CT", "RI", "OH", "LA", "MI", "WV", "CO"],
      text: "Most Italian immigrants came from poor farming villages in southern Italy and Sicily. Many were young men who planned to work, save and return home, and about half did. They built subways, roads and railroads, worked in mines and factories, and settled in \"Little Italy\" neighborhoods in New York, Philadelphia, Boston and Chicago. Italians grew fruit and wine grapes in California, and Sicilians worked on Louisiana's sugar plantations." },
    { id: "jewish", name: "Jews from Eastern Europe", origin: ["russia", "austria"], peak: "1900s",
      major: ["NY", "PA", "IL", "MA", "NJ"], also: ["MD", "OH", "CT", "MO", "MI", "CA"],
      text: "About two million Jews left the Russian Empire, Austria-Hungary and Romania, escaping poverty, laws that limited where they could live and work, and violent attacks called pogroms. Most came as whole families and planned to stay. The largest community grew on New York's Lower East Side, where many worked in crowded tenement workshops making clothing. They built synagogues, Yiddish newspapers and theaters, labor unions and mutual aid societies." },
    { id: "polish", name: "Poles", origin: ["russia", "germany", "austria"], peak: "1900s",
      major: ["IL", "PA", "NY", "WI", "MI"], also: ["OH", "NJ", "MA", "CT", "MN", "TX"],
      text: "Poland was divided among Russia, Germany and Austria-Hungary, so the government counted Poles under those countries. Most were rural workers who found jobs in steel mills, meatpacking plants, coal mines and factories. Chicago had one of the largest Polish populations of any city in the world, and Polish neighborhoods grew in Pittsburgh, Buffalo, Detroit and Milwaukee around Catholic parishes." },
    { id: "slavic", name: "Czechs, Slovaks & Hungarians", origin: ["austria"], peak: "1900s",
      major: ["PA", "OH", "IL", "NY", "NJ"], also: ["NE", "WI", "TX", "MN", "IA", "WV", "MI", "CT"],
      text: "Austria-Hungary was a huge empire of many peoples. Czechs, who started coming earlier, often became farmers in Nebraska, Wisconsin, Texas and Iowa, and Chicago had a large Czech community. Slovaks, Hungarians, Croats, Slovenes, Rusyns and Ukrainians who came around 1900 worked mostly in the coal mines and steel mills of Pennsylvania, Ohio and West Virginia." },
    { id: "frcan", name: "French Canadians & Canadians", origin: ["canada"], peak: "1880s and 1920s",
      major: ["MA", "MI", "NH", "ME", "RI", "NY"], also: ["VT", "CT", "MN", "WA", "CA", "ND", "IL"],
      text: "Canadians could cross the border easily by train. French-speaking Quebecers came by the hundreds of thousands to work in the textile mills of New England, living in \"Little Canada\" neighborhoods with French-language Catholic parishes. English-speaking Canadians moved to Michigan, the Great Lakes cities, the northern plains and the Pacific Northwest." },
    { id: "chinese", name: "Chinese", origin: ["china"], peak: "1850s–1870s",
      major: ["CA"], also: ["OR", "WA", "NV", "ID", "MT", "NY", "MA", "HI"],
      text: "Chinese immigrants arrived in San Francisco during the California Gold Rush and then built the western part of the first transcontinental railroad (finished in 1869). They also worked in mines, farms, fisheries and laundries. They faced violence and unfair laws, and in 1882 the Chinese Exclusion Act banned almost all Chinese workers from coming: the first U.S. law to block immigrants by nationality. After 1910 new arrivals were questioned and held at Angel Island in San Francisco Bay." },
    { id: "japanese", name: "Japanese", origin: ["japan"], peak: "1900s",
      major: ["HI", "CA"], also: ["WA", "OR"],
      text: "Japanese workers first came to Hawaii's sugar plantations, then to the West Coast, where many became successful farmers. In the 1907 \"Gentlemen's Agreement,\" Japan agreed to stop most workers from leaving for the U.S. California's 1913 Alien Land Law kept Japanese immigrants from owning farmland, and the 1924 Immigration Act banned almost all immigration from Asia." },
    { id: "mexican", name: "Mexicans", origin: ["mexico"], peak: "1910s–1920s",
      major: ["TX", "CA", "AZ", "NM"], also: ["CO", "KS", "IL"],
      text: "Many Mexican Americans did not immigrate at all: the border moved across them when the U.S. took the Southwest in 1848. Immigration from Mexico grew after 1900 as railroads reached the border and as the Mexican Revolution (1910–1920) drove people north. Mexicans built and repaired railroads, worked on farms and ranches and in mines, and by the 1920s also in Midwest factories. The 1920s quota laws did not limit immigration from Mexico." },
  ];

  // ---------- Places of arrival (shown with the arrivals arrows) ----------
  const PORTS = [
    { id: "nyc", name: "New York: Castle Garden and Ellis Island", years: "Castle Garden 1855–1890; Ellis Island 1892–1954",
      text: "New York was by far the busiest port of arrival: about three of every four immigrants after 1892 came through it. Castle Garden, at the tip of Manhattan, was the first official immigration station. Ellis Island replaced it in 1892. Inspectors checked each person's health and papers; about 2 percent were sent back. On its busiest day in 1907 it processed about 11,000 people." },
    { id: "boston", name: "Boston", years: "Major port all century", text: "Boston received many Irish immigrants in the famine years of the late 1840s, and later Italians, Jews, Portuguese and others." },
    { id: "philly", name: "Philadelphia", years: "Major port all century", text: "Philadelphia was a major port for Irish, German, Italian and Eastern European immigrants, many of whom stayed to work in its factories." },
    { id: "baltimore", name: "Baltimore", years: "Major port all century", text: "Baltimore had direct steamship lines from Bremen in Germany and connected to the Baltimore & Ohio Railroad, which carried immigrants west." },
    { id: "neworleans", name: "New Orleans", years: "Busy before the Civil War", text: "Before the Civil War, New Orleans was the second-busiest port of arrival. Many Germans and Irish landed there and took steamboats up the Mississippi River to St. Louis and the Midwest." },
    { id: "galveston", name: "Galveston", years: "1840s–1910s", text: "Galveston, Texas, brought in German settlers in the 1840s–50s. From 1907 to 1914 the \"Galveston Movement\" sent about 10,000 Jewish immigrants there so they would settle in the West and Southwest instead of crowded New York." },
    { id: "sf", name: "San Francisco and Angel Island", years: "Angel Island 1910–1940", text: "San Francisco was the main port for immigrants from Asia. The Angel Island station, opened in 1910, was built mostly to enforce the Chinese Exclusion Act: Chinese arrivals could be held there for weeks or months while officials questioned them. Some carved poems into the walls." },
    { id: "seattle", name: "Seattle", years: "1880s–1920s", text: "Seattle and other Puget Sound ports received Japanese, Chinese and Scandinavian immigrants, and many Canadians crossed the nearby border." },
    { id: "elpaso", name: "El Paso", years: "Busiest after 1910", text: "El Paso, Texas, was the main crossing point from Mexico. Railroads ran from deep inside Mexico to the border here, and many people fleeing the Mexican Revolution crossed at El Paso." },
    { id: "detroit", name: "The Canadian border", years: "All years", text: "People crossed the long land border with Canada at Detroit, Buffalo, Vermont and many other places, often by train. Before 1894 most crossings by land were not counted at all." },
  ];
  // Which arrival point each world region's arrow goes to (a simplification: people from every
  // region arrived at many ports).
  const ROUTES = {
    nw: { to: "nyc", from: "east", label: "Atlantic Ocean" },
    se: { to: "nyc", from: "east", label: "Atlantic Ocean" },
    asia: { to: "sf", from: "west", label: "Pacific Ocean" },
    canada: { to: "detroit", from: "north" },
    latam: { to: "elpaso", from: "south" },
  };

  // ---------- Key events (for charts) ----------
  const EVENTS = [
    { year: 1845, end: 1852, name: "Great Famine in Ireland", text: "A potato disease destroyed Ireland's main food. About a million people died and more than a million left, most for the United States." },
    { year: 1848, name: "Revolutions in Europe; gold in California", text: "Failed revolutions pushed some Germans to leave. Gold discovered in California brought people from around the world, including China." },
    { year: 1854, name: "Know-Nothing Party at its peak", text: "An anti-immigrant, anti-Catholic political movement won many elections in 1854–1855." },
    { year: 1861, end: 1865, name: "Civil War", text: "Immigration fell during the war. About one in four Union soldiers was an immigrant." },
    { year: 1862, name: "Homestead Act", text: "Offered 160 acres of western land free to settlers (including immigrants who planned to become citizens) who lived on it and farmed it for five years." },
    { year: 1869, name: "First transcontinental railroad", text: "Railroads made it much easier to move west and to ship crops and goods to eastern cities." },
    { year: 1873, name: "Panic of 1873", text: "A financial crash started a long depression. Fewer immigrants came while jobs were scarce." },
    { year: 1882, name: "Chinese Exclusion Act", text: "Banned almost all Chinese workers from immigrating. It was not repealed until 1943." },
    { year: 1886, name: "Statue of Liberty dedicated", text: "A gift from France. Emma Lazarus's poem \"The New Colossus\" (\"Give me your tired, your poor ...\") was later placed on it." },
    { year: 1890, name: "The census says the frontier is closed", text: "The Census Bureau reported that there was no longer a clear line between settled and unsettled land in the West." },
    { year: 1892, name: "Ellis Island opens", text: "The federal government took over immigrant inspection in New York." },
    { year: 1893, name: "Panic of 1893", text: "Another depression; immigration dropped for several years." },
    { year: 1907, name: "Record year: 1.29 million arrivals", text: "The most immigrants of any single year before 1990. Japan also agreed to limit emigration (the Gentlemen's Agreement)." },
    { year: 1910, name: "Mexican Revolution; Angel Island opens", text: "Fighting in Mexico (1910–1920) drove many Mexicans north." },
    { year: 1914, end: 1918, name: "World War I", text: "Crossing the Atlantic became dangerous and nearly impossible; immigration from Europe collapsed." },
    { year: 1916, name: "The Great Migration begins", text: "Hundreds of thousands of Black Southerners moved to Northern cities for factory jobs and to escape Jim Crow laws." },
    { year: 1917, name: "Immigration Act of 1917", text: "Required a reading test for adult immigrants and banned immigration from most of Asia." },
    { year: 1921, name: "Emergency Quota Act", text: "Limited immigration from each European country to 3% of the people from that country living in the U.S. in 1910." },
    { year: 1924, name: "Immigration Act of 1924", text: "Cut quotas to 2% of each group in 1890, which sharply reduced immigration from Southern and Eastern Europe, and banned immigration from Asia. It did not limit immigration from the Western Hemisphere." },
  ];

  // ---------- Map layers ----------
  const LAYERS = [
    { id: "pop", name: "Population", group: "People" },
    { id: "density", name: "People per square mile", group: "People" },
    { id: "growth", name: "Population growth", group: "People" },
    { id: "share", name: "Share of all Americans", group: "People" },
    { id: "urban", name: "Living in cities & towns (urban %)", group: "Cities" },
    { id: "fbpct", name: "Immigrants as % of people", group: "Immigrants" },
    { id: "fbnum", name: "Number of immigrants", group: "Immigrants" },
    { id: "groups", name: "Where immigrant groups settled", group: "Immigrants" },
    { id: "enslaved", name: "Enslaved people (1850 & 1860)", group: "Other" },
    { id: "status", name: "State or territory?", group: "Other" },
    { id: "none", name: "No shading", group: "Other" },
  ];
  const LAYER_HELP = {
    pop: "How many people the census counted in each state.",
    density: "Average people per square mile of the state. The Census Bureau called land with fewer than 2 people per square mile the frontier. These are averages for whole states, so a state can have busy cities and empty land at the same time.",
    growth: "How much each state's population grew (or shrank) compared with an earlier census. A small population that doubles shows as 100%.",
    share: "What percent of everyone in the country lived in each state.",
    urban: "Percent of each state's people living in a city or town of 2,500 or more. The rest lived on farms or in small villages.",
    fbpct: "Percent of each state's people who were born in another country (the census calls them \"foreign-born\"). Their U.S.-born children are not counted here.",
    fbnum: "About how many people born in another country lived in each state, worked out from the census percentage and the state's population.",
    groups: "Pick an immigrant group to see where most of its people settled. These are general patterns described by historians, not exact counts.",
    enslaved: "Percent of each state's people who were enslaved. The census counted enslaved people only until 1860; slavery ended in 1865.",
    status: "Whether each area was a state, a territory run by the federal government, or not yet organized. Borders are drawn as they are today.",
    none: "Plain map, so the cities, arrivals and center of population stand out.",
  };

  // ---------- Glossary ----------
  const TERMS = [
    ["Census", "The official count of everyone living in the country, taken every 10 years since 1790. The census also asks questions such as where people were born."],
    ["Immigrant / foreign-born", "A person who moves to a new country to live. The census counts \"foreign-born\" people: everyone living in the U.S. who was born in another country."],
    ["Push factor", "Something that makes people want to leave their home: famine, poverty, war, lack of land, or persecution."],
    ["Pull factor", "Something that attracts people to a new place: jobs, cheap land, freedom, or family who already moved there."],
    ["\"Old\" and \"new\" immigrants", "Terms used at the time. \"Old\" immigrants (before about 1890) came mostly from Northern and Western Europe; \"new\" immigrants (about 1890–1920) came mostly from Southern and Eastern Europe. Many native-born Americans treated the \"new\" immigrants with suspicion."],
    ["Chain migration", "When immigrants follow relatives or neighbors who already moved, so people from the same village often ended up on the same street or in the same town."],
    ["Steerage", "The cheapest, most crowded space on a ship, below deck, where most immigrants crossed the ocean."],
    ["Nativism", "Favoring people born in the country over immigrants, often with fear or hostility toward newcomers."],
    ["Quota", "A limit on how many people may come from each country. Quota laws in 1921 and 1924 ended the era of mass immigration from Europe."],
    ["Urbanization", "The growth of cities as more people move from farms to towns and cities."],
    ["Urban (census definition)", "Living in a city or town of 2,500 people or more."],
    ["Tenement", "A crowded, often unsafe apartment building in a city, home to many immigrant and working families."],
    ["Industrialization", "The change to producing goods in factories with machines, which created millions of jobs in cities."],
    ["Frontier", "The edge of settlement in the West. The Census Bureau defined it as land with fewer than 2 people per square mile and said in 1890 that no clear frontier line remained."],
    ["Territory", "Land governed by the U.S. that is not yet a state. Territories had a governor chosen by the president and could not vote for president."],
    ["Homestead Act (1862)", "A law that gave 160 acres of western land to settlers who farmed it for five years."],
    ["Center of population", "The point where the map would balance if every person weighed the same. Its movement shows the direction the whole population was shifting."],
    ["Great Migration", "The movement of millions of Black Americans from the rural South to cities in the North and West, starting around 1916."],
    ["Exclusion", "Banning a group from immigrating, such as the Chinese Exclusion Act of 1882."],
  ];

  // ---------- Study guide ----------
  // setup: what "Set it up" changes. Keys: layer, year, group, cities, center, arrows, chart, chartOpt.
  const QUESTIONS = [
    { q: "Which two countries sent the most immigrants in the 1840s and 1850s? What push factors explain why?",
      hint: "Arrivals chart by world region, then click Northern & Western Europe. Read the key events for the 1840s.", setup: { chart: "arrivals", arrivalsGroup: "nw", year: 1860, arrows: true } },
    { q: "Compare where immigrants came from in the 1870s and the 1900s. What changed?",
      hint: "Arrivals chart with Share %. Then switch the map between 1880 and 1910 with arrivals arrows on.", setup: { chart: "arrivals", arrivalsMeasure: "share", year: 1910, arrows: true } },
    { q: "In 1910, which part of the country had the highest share of immigrants? Which part had the lowest? Why might immigrants have avoided that region?",
      hint: "Map: Immigrants as % of people, 1910. Compare with Enslaved people in 1860.", setup: { layer: "fbpct", year: 1910 } },
    { q: "Pick an immigrant group. Where did most of its people settle, and why there?",
      hint: "Map: Where immigrant groups settled. Read the description below the map.", setup: { layer: "groups", group: "scand", year: 1890 } },
    { q: "How did Chicago change from 1850 to 1890? What helped it grow so fast?",
      hint: "Turn on Largest cities, click Chicago, and press ▶ Play.", setup: { layer: "none", cities: 25, year: 1890, city: "Chicago", chart: "cities" } },
    { q: "In which census year did more Americans live in cities and towns than on farms and in villages for the first time?",
      hint: "Cities chart: urban % for the whole United States.", setup: { chart: "cities", layer: "urban", year: 1920 } },
    { q: "Describe how the center of population moved from 1790 to 1920. What does that tell you about where Americans were moving?",
      hint: "Turn on Center of population and press ▶ Play.", setup: { layer: "density", center: true, year: 1920, chart: "west" } },
    { q: "Which states grew fastest between 1880 and 1890? What events and laws helped make that happen?",
      hint: "Map: Population growth, 1890. Westward chart: fastest-growing states.", setup: { layer: "growth", year: 1890, chart: "west" } },
    { q: "In 1850, where was the frontier (fewer than 2 people per square mile)? Where was it in 1890?",
      hint: "Map: People per square mile. Switch between 1850 and 1890.", setup: { layer: "density", year: 1850 } },
    { q: "Why did immigration drop in the 1860s, the late 1890s and the 1910s?",
      hint: "Arrivals chart and its key events.", setup: { chart: "arrivals", year: 1920 } },
    { q: "Was the Northeast or the West more urban in 1890? Does that surprise you? (Hint: think about mining towns and San Francisco.)",
      hint: "Cities chart: urban % by region. Map: urban %, 1890.", setup: { chart: "cities", layer: "urban", year: 1890 } },
    { q: "Compare Rhode Island and Mississippi in 1910 on urban %, immigrants % and growth. How were they different places to live?",
      hint: "Click each state on the map, or use Compare states.", setup: { chart: "compare", compareStates: ["RI", "MS"], compareMeasure: "urban", year: 1910 } },
  ];

  // ---------- Quiz (answers checked against data.js) ----------
  const QUIZ = [
    { q: "In which decade did the most immigrants arrive?", a: ["1850s", "1880s", "1900s", "1910s"], c: 2,
      why: "About 8.2 million immigrants arrived in 1900–1909, more than in any other decade before the 1990s." },
    { q: "Where did the most immigrants come from in the 1850s?", a: ["Ireland", "Italy", "China", "Mexico"], c: 0,
      why: "Over a million Irish arrived in the 1850s (Germany was a close second), many escaping the Great Famine." },
    { q: "By the 1900s, most immigrants came from …", a: ["Northern & Western Europe", "Southern & Eastern Europe", "Asia", "Canada"], c: 1,
      why: "Italy, Austria-Hungary and the Russian Empire each sent 1.5–2 million people in the 1900s." },
    { q: "In 1910, which of these states had the largest share of foreign-born people?", a: ["Georgia", "Rhode Island", "Kansas", "Virginia"], c: 1,
      why: "About one in three Rhode Islanders (33%) was born in another country. In Georgia and Virginia it was about 1%." },
    { q: "Which census was the first in which more than half of Americans lived in urban areas?", a: ["1870", "1890", "1910", "1920"], c: 3,
      why: "51.2% of Americans were urban in 1920, up from 15.4% in 1850." },
    { q: "Which city grew from about 30,000 people in 1850 to over 1 million in 1890?", a: ["Boston", "Chicago", "New Orleans", "Baltimore"], c: 1,
      why: "Chicago grew from 29,963 to 1,099,850, thanks to railroads, meatpacking, steel and immigrant workers." },
    { q: "In 1920, the center of population was in which state?", a: ["Ohio", "Indiana", "Illinois", "Missouri"], c: 1,
      why: "It was in Owen County, Indiana, after moving west across West Virginia, Ohio and Kentucky." },
    { q: "Which law of 1882 was the first to ban immigrants of one nationality?", a: ["Homestead Act", "Chinese Exclusion Act", "Emergency Quota Act", "Immigration Act of 1924"], c: 1,
      why: "The Chinese Exclusion Act banned almost all Chinese workers from coming to the United States." },
    { q: "Which state grew fastest between 1880 and 1890?", a: ["New York", "North Dakota", "Massachusetts", "Georgia"], c: 1,
      why: "North Dakota's population grew more than five times over (+417%) as settlers, many from Norway, Germany and Canada, claimed farmland." },
    { q: "Why did immigration from Europe drop sharply in the 1910s?", a: ["The Homestead Act ended", "World War I", "The Chinese Exclusion Act", "The frontier closed"], c: 1,
      why: "The war (1914–1918) made crossing the Atlantic nearly impossible; quota laws in the 1920s then kept numbers low." },
  ];

  return { REGIONS, ORIGINS, statusOf, GROUPS, PORTS, ROUTES, EVENTS, LAYERS, LAYER_HELP, TERMS, QUESTIONS, QUIZ };
})();
