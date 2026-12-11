/* How the U.S. Government Works — state, local, tribal and territorial governments. */
(function () {
  "use strict";
  const S = window.GOV_STATS;
  const N = (window.GOV_NODES = window.GOV_NODES || []);
  const add = (...items) => N.push(...items);

  // ================= STATE =================
  add({
    id: "states", name: "State governments", level: "state", since: 1781, method: "na",
    short: "Each state has its own constitution and its own three branches, modeled on (and in some cases older than) the federal system.",
    role: "Under federalism, states keep all powers not given to the federal government (the 10th Amendment's “reserved powers”): running elections, schools, police, most criminal and family law, licensing, roads and the rules for local governments. Some powers are concurrent (shared), such as taxing, borrowing and building roads. States must follow the U.S. Constitution and federal law (Supremacy Clause), honor each other's public acts (Full Faith and Credit) and are guaranteed a “Republican Form of Government” (Article IV).",
    powers: [
      "Reserved powers: education, public safety, elections, marriage and family law, business licensing, most crimes",
      "Concurrent powers (shared with the federal government): taxing, borrowing, courts, building roads",
      "Create and oversee local governments (counties, cities, school districts)",
      "Ratify amendments to the U.S. Constitution (3/4 of states needed)",
      "Run elections, including federal elections, and draw congressional districts",
    ],
    chosen: "Each state's government is set up by its own state constitution, approved by its voters.",
    size: (y) => `${S.states(y)} states in ${y}${S.newStates(y).length ? ` (newly admitted: ${S.newStates(y).join(", ")})` : ""}`,
    history: [
      [1776, "Most former colonies write their first state constitutions."],
      [1787, "Northwest Ordinance sets how territories become equal states."],
      [1861, "Eleven Southern states secede, starting the Civil War."],
      [1868, "14th Amendment forbids states to deny due process or equal protection."],
      [1912, "New Mexico and Arizona complete the 48 contiguous states."],
      [1959, "Alaska and Hawaii become the 49th and 50th states."],
      [1964, "Reynolds v. Sims: both houses of state legislatures must be apportioned by population."],
    ],
    cite: "Article IV; Article VI (Supremacy Clause); 10th and 14th Amendments",
    link: { t: "State governments (USA.gov)", u: "https://www.usa.gov/state-governments" },
  });

  add({
    id: "state-legislature", name: "State legislature", level: "state", branch: "legislative", parent: "states", since: 1781, method: "direct", pos: "State Legislator",
    short: "Makes state laws and passes the state budget. 49 states have two chambers; Nebraska has one.",
    role: "State legislatures pass laws on most matters of daily life, set state taxes and budgets, and in most states draw congressional and legislative districts (some states use independent commissions). Most are part-time; a few, such as California's, are full-time. They are often called the General Assembly or Legislature.",
    powers: [
      "Pass state laws and the state budget; set state taxes",
      "Override the governor's veto (usually 2/3)",
      "Propose amendments to the state constitution (usually approved by voters)",
      "Ratify amendments to the U.S. Constitution; apply for a national convention (Article V)",
      "Draw district lines after each census in most states",
      "Impeach and remove state officials",
    ],
    chosen: "Members are elected by voters in single- or multi-member districts. Districts must have nearly equal populations (Reynolds v. Sims, 1964). Nebraska's legislature is officially nonpartisan.",
    term: "Usually 2 years for the lower house and 4 for the upper house (Alabama, Louisiana, Maryland, Mississippi and North Dakota use 4-year lower-house terms); 16 states have legislative term limits",
    quals: "Set by each state: usually a minimum age (often 18–25), state citizenship and district residency",
    size: "About 7,386 legislators nationwide; from 49 (Nebraska) to 424 (New Hampshire) per state",
    history: [
      [1789, "Choose their state's U.S. senators (until 1913) and often its presidential electors."],
      [1913, "17th Amendment ends their role in choosing U.S. senators."],
      [1937, "Nebraska's one-house, nonpartisan legislature meets for the first time."],
      [1962, "Baker v. Carr: courts can hear challenges to unequal districts."],
      [1990, "Term limits for legislators begin spreading among the states."],
    ],
    link: { t: "National Conference of State Legislatures", u: "https://www.ncsl.org/" },
  });

  add({
    id: "governor", name: "Governor", level: "state", branch: "executive", parent: "states", since: 1781, method: "direct", pos: "Governor",
    short: "The state's chief executive: enforces state law, proposes the budget and commands the National Guard.",
    role: "Governors lead the executive branch of their state. Their power varies: some appoint most state officials, while others share power with several separately elected officials (a “plural executive”).",
    powers: [
      "Sign or veto bills; 44 states give the governor a line-item veto on spending bills",
      "Propose the state budget",
      "Appoint state officials and, in many states, judges (often with state senate approval)",
      "Command the state National Guard (unless it is called into federal service)",
      "Grant pardons and commutations (alone or with a board, depending on the state)",
      "Call special legislative sessions; declare emergencies",
      "In most states: fill a vacant U.S. Senate seat until a special election",
    ],
    chosen: [
      { from: 1776, to: 1850, text: "In the first state constitutions, most governors were chosen by the legislature; New York (1777) and Massachusetts (1780) were early exceptions with popular election. During the early 1800s states switched to popular election." },
      { from: 1850, text: "Elected statewide by the voters in every state. In some states the governor and lieutenant governor run together on a ticket." },
    ],
    term: "4 years in 48 states; 2 years in New Hampshire and Vermont; most states have term limits",
    quals: "Set by each state; commonly a minimum age of 25 or 30, U.S. citizenship and several years of state residency",
    size: (y) => `${S.states(y)} governors (plus the mayor of D.C. and governors of the five populated territories)`,
    history: [[1776, "Early state constitutions give governors very little power, reacting against royal governors."], [1850, "By the mid-1800s, voters elect the governor in every state."], [1960, "Governors' terms lengthen from 2 to 4 years in most states during the 1960s–80s."]],
    link: { t: "National Governors Association", u: "https://www.nga.org/" },
  });

  add({
    id: "state-officials", name: "Other statewide officials", level: "state", branch: "executive", parent: "governor", since: 1781, method: "varies",
    short: "Statewide officers who may be elected separately from the governor (the “plural executive”).",
    role: "Unlike the president, most governors share executive power with independently elected officials who may even belong to another party.",
  });
  const so = (o) => add(Object.assign({ chip: true, parent: "state-officials", level: "state", branch: "executive", since: 1781, method: "varies" }, o));
  so({ id: "lt-governor", name: "Lieutenant Governor", method: "direct", pos: "Lieutenant Governor",
    short: "Becomes governor if the office is vacant; often presides over the state senate.",
    chosen: "45 states have one. Most are elected by voters, either on a joint ticket with the governor or separately; in Tennessee and West Virginia the title belongs to the state senate's presiding officer. Arizona, Maine, New Hampshire, Oregon and Wyoming have no lieutenant governor.", term: "Usually the same as the governor's" });
  so({ id: "state-ag", name: "Attorney General", method: "direct", pos: "State Attorney General",
    short: "The state's chief lawyer and law-enforcement officer; represents the state in court and protects consumers.",
    chosen: "Elected by voters in 43 states; appointed by the governor in 5; chosen by the legislature in Maine and by the state supreme court in Tennessee." });
  so({ id: "state-sos", name: "Secretary of State", method: "varies",
    short: "Usually runs elections and keeps official records and business registrations.",
    chosen: "Elected by voters in most of the 47 states that have the office; appointed by the governor or chosen by the legislature in others. Alaska, Hawaii and Utah have none (the lieutenant governor does the job)." });
  so({ id: "state-treasurer", name: "Treasurer / Comptroller / Auditor", method: "varies",
    short: "Manage and audit state money; often separately elected." , chosen: "Elected in many states; appointed in others." });
  so({ id: "state-superintendent", name: "Superintendent of Education", method: "varies",
    short: "Leads the state education department.", chosen: "Elected by voters in some states; appointed by the governor or state board of education in most." });

  add({
    id: "state-agencies", name: "State agencies", level: "state", branch: "executive", parent: "governor", since: 1781, method: "varies",
    short: "Departments that carry out state law: education, transportation, health, state police, motor vehicles, environment, corrections.",
    role: "State agencies do much of the work people see every day: licensing drivers, maintaining highways, running state universities and prisons, and administering programs such as Medicaid and unemployment insurance (often with federal money).",
    chosen: "Most agency heads are appointed by the governor, often with state senate confirmation. Some are boards or commissions, and some (such as insurance commissioners, agriculture commissioners or utility commissioners in certain states) are elected.",
    parts: ["Department of Education", "Department of Transportation", "Department of Health", "State Police / Highway Patrol", "Department of Motor Vehicles", "Department of Corrections", "State universities"],
  });

  add({
    id: "state-supreme-court", name: "State supreme court", level: "state", branch: "judicial", parent: "states", since: 1781, method: "varies", pos: "State Supreme Court Justice",
    short: "The highest court in each state; final word on the state's own constitution and laws.",
    role: "State courts hear the vast majority of all cases in the United States. The state supreme court's interpretation of state law is final; its decisions can reach the U.S. Supreme Court only if they involve a federal question. The name varies: New York's highest court is the Court of Appeals, and Texas and Oklahoma have separate highest courts for civil and criminal cases.",
    powers: ["Final interpretation of the state constitution and state laws", "Judicial review of state laws and actions", "Discipline and license lawyers; set court rules"],
    chosen: "Varies by state: partisan elections, nonpartisan elections, appointment by the governor, “merit selection” (a commission nominates, the governor appoints, then voters decide in yes-or-no retention elections; the Missouri Plan, 1940), or election by the legislature (South Carolina and Virginia).",
    term: "Varies: often 6–12 years; life or until age 70 in a few states (e.g., Massachusetts, New Hampshire, Rhode Island)",
    history: [[1832, "Mississippi becomes the first state to elect all its judges."], [1940, "Missouri adopts merit selection with retention elections."]],
    link: { t: "National Center for State Courts", u: "https://www.ncsc.org/" },
  });
  add({
    id: "state-appellate", name: "State appeals courts", level: "state", branch: "judicial", parent: "state-supreme-court", since: 1781, method: "varies",
    short: "Intermediate courts in most states that review trial court decisions.",
    role: "Most states have an intermediate appellate court so that the state supreme court can concentrate on the most important cases. A few small states have none.",
    chosen: "Usually chosen the same way as the state's supreme court justices.",
  });
  add({
    id: "state-trial", name: "State trial courts", level: "state", branch: "judicial", parent: "state-appellate", since: 1781, method: "varies", pos: "State Trial Judge",
    short: "Where most cases start: criminal, civil, family, probate, juvenile and traffic cases.",
    role: "Trial courts of general jurisdiction (often called circuit, superior or district courts; in New York, confusingly, the “Supreme Court”) hear serious cases. Courts of limited jurisdiction handle traffic, small claims, juvenile and municipal cases.",
    chosen: "Varies by state: many are elected, others appointed by the governor or chosen through merit selection. Some local judges (such as municipal judges) are appointed by city governments.",
    parts: ["General-jurisdiction trial courts", "Family and juvenile courts", "Probate courts (wills and estates)", "Small claims and traffic courts", "Municipal and magistrate courts"],
  });

  // ================= LOCAL =================
  add({
    id: "local-gov", name: "Local governments", level: "local", parent: "states", since: 1781, method: "na",
    short: "About 90,800 counties, cities, towns, school districts and special districts, all created by their states.",
    role: "Local governments are not mentioned in the U.S. Constitution. They get their powers from their state. Under Dillon's Rule (from an 1868 Iowa court opinion), localities have only the powers the state gives them; many states instead grant “home rule,” letting cities and counties govern themselves under their own charters on local matters. Local governments run public schools, police and fire departments, water and sewer systems, local roads, parks and zoning.",
    powers: ["Provide police, fire, water, trash, parks and local roads", "Run public schools (school districts)", "Zoning and land use", "Collect property and local sales taxes", "Pass local laws (ordinances)"],
    chosen: "Created by state law or state-approved charters. Most local officials are elected by local voters, often in nonpartisan elections.",
    size: (y) => (y >= 2022 ? "90,837 local governments (2022 Census of Governments): 3,031 counties, 19,491 municipalities, 16,214 townships, 12,546 school districts and 39,555 special districts"
      : y >= 1942 ? "In 1942 there were 155,116 local governments, including 108,579 school districts; consolidation of small rural school districts has cut the total since" : null),
    history: [[1868, "Iowa judge John F. Dillon states Dillon's Rule."], [1875, "Missouri's constitution grants St. Louis the first municipal home rule."], [1942, "Census counts 155,116 local governments, most of them small school districts."], [2022, "Census of Governments counts 90,837 local governments."]],
    link: { t: "Census of Governments", u: "https://www.census.gov/programs-surveys/cog.html" },
  });

  add({
    id: "county", name: "Counties", level: "local", parent: "local-gov", since: 1781, method: "direct", pos: "County Commissioner / Supervisor",
    short: "Divisions of a state that carry out state programs locally: courts, jails, elections, property records, roads, public health.",
    role: "Called parishes in Louisiana and boroughs in Alaska. Connecticut and Rhode Island have no county governments. Counties run elections, keep property and vital records, operate jails and courthouses, and provide services to areas outside cities.",
    powers: ["Administer elections", "Assess and collect property taxes", "Run jails, courts support and sheriff's patrols", "Maintain county roads", "Public health and social services"],
    chosen: "A board of commissioners or supervisors is elected by voters. Many counties also elect a county executive, sheriff, prosecutor (district attorney), clerk, assessor, treasurer and coroner. Others hire a professional county administrator.",
    term: "Usually 4 years for county officials",
    size: "3,031 county governments (2022)",
  });
  const co = (o) => add(Object.assign({ chip: true, parent: "county", level: "local", since: 1781, method: "direct" }, o));
  co({ id: "sheriff", name: "Sheriff", pos: "Sheriff", short: "Chief county law-enforcement officer; usually runs the county jail.", chosen: "Elected by county voters in nearly every state that has sheriffs.", term: "Usually 4 years" });
  co({ id: "district-attorney", name: "District Attorney / Prosecutor", pos: "District Attorney", short: "Prosecutes state crimes in the county.", chosen: "Elected by local voters in most states; appointed in a few (for example, by the state attorney general in Connecticut, Delaware and Rhode Island)." });
  co({ id: "county-clerk", name: "Clerk, Assessor, Treasurer", method: "varies", short: "Keep records, run elections, value property for taxes and manage county money.", chosen: "Often elected; appointed in some counties." });

  add({
    id: "municipality", name: "Cities & towns", level: "local", parent: "local-gov", since: 1781, method: "direct", pos: "Mayor / City Council Member",
    short: "Municipal governments (cities, towns, villages, boroughs) that serve a community under a state-approved charter.",
    role: "Cities provide police, fire, water, streets, parks, libraries and zoning. Common forms: mayor-council (an elected mayor runs the city; “strong mayor” or “weak mayor”), council-manager (the elected council hires a professional city manager; the most common form), commission, and the New England town meeting, where voters themselves act as the legislature.",
    powers: ["Pass ordinances (local laws)", "Adopt the city budget and set local taxes and fees", "Zoning and building codes", "Run police, fire, water and public works departments"],
    chosen: "The council is elected by voters at large or by district (ward). The mayor is usually elected directly; in some council-manager cities the council picks a mayor from among its members. City managers are hired by the council. Many city elections are nonpartisan.",
    term: "Usually 2 or 4 years; many large cities have term limits",
    size: "19,491 municipal governments (2022)",
  });
  const mu = (o) => add(Object.assign({ chip: true, parent: "municipality", level: "local", since: 1781 }, o));
  mu({ id: "mayor", name: "Mayor", method: "direct", short: "City's chief executive (strong-mayor cities) or ceremonial leader and council chair (council-manager cities).", chosen: "Usually elected by city voters; sometimes chosen by the council." });
  mu({ id: "city-council", name: "City Council", method: "direct", short: "The city's legislature: passes ordinances and the budget.", chosen: "Elected by voters at large or by wards/districts." });
  mu({ id: "city-manager", name: "City Manager", method: "appointed", since: 1908, short: "Professional administrator who runs city departments (first in Staunton, Virginia, 1908).", chosen: "Hired and fired by the city council." });

  add({
    id: "township", name: "Towns & townships", level: "local", parent: "local-gov", since: 1781, method: "direct",
    short: "General-purpose governments in 20 states, mostly in the Northeast and Midwest, often serving rural areas.",
    role: "Township governments may maintain local roads, run cemeteries, assess property and provide aid to the poor. New England towns are full general-purpose governments, many still governed by town meetings.",
    chosen: "Trustees, supervisors or selectboard members elected by voters; in town-meeting towns, registered voters vote on the budget and laws directly.",
    size: "16,214 town and township governments (2022)",
  });
  add({
    id: "school-district", name: "School districts", level: "local", parent: "local-gov", since: 1781, method: "direct", pos: "School Board Member",
    short: "Run public K–12 schools: hire teachers, set budgets and adopt curriculum within state standards.",
    role: "Most school districts are independent governments with their own taxing power, separate from cities and counties. Others are run by a city, county or state (dependent school systems). States set standards, graduation requirements and much of the funding.",
    powers: ["Adopt the district budget and, in many states, levy property taxes", "Hire the superintendent", "Set district policies and approve curriculum", "Build and maintain schools"],
    chosen: "School board members are elected by local voters, usually in nonpartisan elections; in some cities (for example, New York City) the mayor controls the schools. The superintendent is hired by the board.",
    term: "Usually 4 years for board members",
    size: "12,546 independent school districts (2022), down from 108,579 in 1942",
  });
  add({
    id: "special-district", name: "Special districts", level: "local", parent: "local-gov", since: 1781, method: "varies",
    short: "Single-purpose governments: water, fire protection, transit, libraries, parks, hospitals, airports, ports.",
    role: "Special districts are the most numerous and fastest-growing type of local government. Each provides one service, often across city and county lines, and many can tax or charge fees.",
    chosen: "Board members are elected by voters in some districts and appointed by state or local officials in others.",
    size: "39,555 special districts (2022)",
  });

  // ================= OTHER: tribal, D.C., territories =================
  add({
    id: "tribal", name: "Tribal governments", level: "local", side: true, since: 1781, method: "varies",
    short: "574 federally recognized Native American and Alaska Native tribes are sovereign nations with their own governments.",
    role: "The Constitution lists “Indian Tribes” alongside foreign nations and states in the Commerce Clause. Tribes have a government-to-government relationship with the United States, based on treaties, federal law and court decisions. They make and enforce their own laws, run courts, police, schools and health programs, and decide who their citizens are. Congress has broad (“plenary”) power over Indian affairs, and states generally have limited authority on tribal lands. Tribal members are also U.S. and state citizens.",
    powers: ["Form their own governments and define citizenship", "Make and enforce laws on tribal lands; run tribal courts", "Tax, regulate land use and license businesses", "Negotiate with federal, state and local governments"],
    chosen: "Set by each tribe's constitution or traditions. Most have an elected tribal council and an elected chair, president, chief or governor; some use traditional or hereditary leadership.",
    size: "574 federally recognized tribes (2024), about half of them in Alaska",
    history: [[1778, "Treaty with the Delaware, the first U.S. treaty with a Native nation."], [1831, "Cherokee Nation v. Georgia calls tribes “domestic dependent nations.”"], [1832, "Worcester v. Georgia: state laws have no force within Cherokee territory."], [1871, "Congress ends treaty-making with tribes."], [1924, "Indian Citizenship Act."], [1934, "Indian Reorganization Act encourages written tribal constitutions."], [1975, "Indian Self-Determination and Education Assistance Act lets tribes run federal programs."], [2020, "McGirt v. Oklahoma: much of eastern Oklahoma remains a reservation for purposes of federal criminal law."]],
    cite: "Article I, Section 8 (Commerce Clause)",
    link: { t: "Tribal governments (USA.gov)", u: "https://www.usa.gov/tribes" },
  });
  add({
    id: "dc-territories", name: "D.C. & U.S. territories", level: "local", side: true, since: 1790, method: "direct",
    short: "Washington, D.C., and five populated territories (Puerto Rico, Guam, U.S. Virgin Islands, Northern Mariana Islands, American Samoa) govern themselves under Congress's authority.",
    role: "The Constitution gives Congress exclusive authority over the federal district (Article I, Section 8) and power over territories (Article IV, Section 3). D.C. has had an elected mayor and council since the Home Rule Act of 1973, but Congress can review and overturn its laws and controls its budget. Each territory elects a governor and legislature. Residents of D.C. and the territories have nonvoting delegates in the House (Puerto Rico's is called the resident commissioner) and no senators; D.C. has had 3 electoral votes since 1961, while the territories have none.",
    chosen: "D.C.: mayor and 13-member council elected by residents (since 1975). Territories: governors and legislatures elected by residents. Each elects a nonvoting member of the House.",
    size: (y) => (y >= 1978 ? "1 federal district + 5 populated territories" : "1 federal district + territories"),
    history: [[1790, "Residence Act chooses the site of the capital."], [1800, "Federal government moves to Washington, D.C."], [1874, "Congress replaces D.C.'s elected government with appointed commissioners."], [1898, "Puerto Rico, Guam and the Philippines acquired after the Spanish–American War."], [1917, "Puerto Ricans granted U.S. citizenship."], [1961, "23rd Amendment gives D.C. electoral votes."], [1973, "D.C. Home Rule Act: elected mayor and council from 1975."]],
    cite: "Article I, Section 8, Clause 17; Article IV, Section 3; 23rd Amendment",
  });
})();
