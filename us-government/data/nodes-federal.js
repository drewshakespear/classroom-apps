/* How the U.S. Government Works — foundation and federal government.
   Fields: id, name, names [{from,to,name}], level, branch, parent, chip (shown inside its parent's box),
   since / until (years; until = first year it no longer exists), method / methods [{from,to,m}],
   short, role, powers[], chosen (text or [{from,to,text}]), term, quals, size (text or function of year),
   parts[], history [[year, text]], cite, link {t,u}, pos (title used in the Positions table),
   cabinetSince (departments), succession (place in presidential line of succession). */
(function () {
  "use strict";
  const S = window.GOV_STATS;
  const N = (window.GOV_NODES = window.GOV_NODES || []);
  const add = (...items) => N.push(...items);

  // ================= FOUNDATION =================
  add({
    id: "people", name: "The People", level: "foundation", since: 1781, method: "na",
    short: "Citizens and voters: the source of the government's authority (popular sovereignty).",
    role: "The Constitution begins “We the People of the United States … do ordain and establish this Constitution.” Power flows from citizens, who choose most officials directly or through officials they elected. People also take part by serving on juries, petitioning the government, joining parties and interest groups, running for office and, in some states, voting on laws directly.",
    powers: [
      "Vote for federal, state and local officials",
      "Petition the government, assemble peacefully, speak and publish (1st Amendment)",
      "Serve on juries (6th and 7th Amendments)",
      "In about half the states: propose laws or constitutional amendments by petition (initiative), approve laws (referendum) or recall officials",
      "Ratify state constitutions and amendments in statewide votes (in most states)",
    ],
    chosen: "Not chosen. U.S. citizens 18 and older may vote if they meet their state's residency and registration rules (North Dakota has no voter registration). States set some other rules, such as voting rights for people with felony convictions.",
    size: (y) => (y >= 2024 ? "About 340 million residents; about 245 million citizens of voting age (2024)" : null),
    history: [
      [1787, "The Constitution is written in the name of “We the People,” but who may vote is left to the states."],
      [1870, "15th Amendment: the right to vote cannot be denied because of race."],
      [1913, "17th Amendment: voters elect U.S. senators directly."],
      [1920, "19th Amendment: the right to vote cannot be denied because of sex."],
      [1924, "Indian Citizenship Act makes all Native Americans born in the U.S. citizens."],
      [1964, "24th Amendment bans poll taxes in federal elections."],
      [1965, "Voting Rights Act enforces the 15th Amendment."],
      [1971, "26th Amendment lowers the voting age to 18."],
    ],
    cite: "Preamble; Amendments 1, 15, 17, 19, 24, 26",
    link: { t: "Vote.gov (official voter registration guide)", u: "https://vote.gov/" },
  });

  add({
    id: "articles", name: "Articles of Confederation", level: "foundation", since: 1781, until: 1789, method: "na", parent: "people",
    short: "The first national constitution (ratified 1781): a weak “league of friendship” among sovereign states.",
    role: "The Articles created a single-house Congress and almost nothing else: no president, no national courts and no power to tax. Each state kept its “sovereignty, freedom and independence.” Congress could declare war, make treaties and borrow money, but it could only ask the states for money and soldiers. Weaknesses exposed by debts, trade disputes and Shays' Rebellion (1786–87) led to the Constitutional Convention of 1787.",
    powers: [
      "Declare war and make peace; make treaties and alliances",
      "Borrow money and coin money (but not tax)",
      "Run a postal service; manage relations with Native American nations",
      "Settle disputes between states",
      "Could NOT tax, regulate trade between states or enforce its laws on individuals",
    ],
    chosen: "Drafted by the Second Continental Congress (1777) and ratified by all 13 state legislatures; Maryland was last, on March 1, 1781.",
    size: "13 articles. Amendments required all 13 states to agree, so none was ever adopted.",
    history: [
      [1777, "Congress approves the Articles and sends them to the states."],
      [1781, "Maryland ratifies; the Articles take effect on March 1."],
      [1786, "Annapolis Convention calls for a convention to fix the Articles; Shays' Rebellion begins in Massachusetts."],
      [1787, "Constitutional Convention in Philadelphia writes a new Constitution instead."],
      [1789, "Replaced by the Constitution when the new government begins on March 4."],
    ],
    link: { t: "Articles of Confederation (National Archives)", u: "https://www.archives.gov/milestone-documents/articles-of-confederation" },
  });

  add({
    id: "constitution", name: "U.S. Constitution", level: "foundation", since: 1789, method: "na", parent: "people",
    short: "The supreme law: creates three separate branches, divides power with the states and protects rights.",
    role: "Written in 1787 and in effect since March 4, 1789, the Constitution is the oldest written national constitution still in use. Articles I–III separate legislative, executive and judicial power and give each branch ways to check the others. Article IV governs relations among states, Article V explains amending, and Article VI makes the Constitution, federal laws and treaties “the supreme Law of the Land.” The 10th Amendment reserves all other powers to the states or the people.",
    powers: [
      "Separation of powers: Article I (Congress), Article II (President), Article III (courts)",
      "Federalism: delegated (federal), reserved (state) and concurrent (shared) powers",
      "Supremacy Clause (Article VI): federal law overrides conflicting state law",
      "Bill of Rights and later amendments limit what governments may do",
      "Amendment process (Article V): proposed by 2/3 of Congress or a convention, ratified by 3/4 of states",
    ],
    chosen: "Written by the Constitutional Convention (1787); ratified by state conventions elected for that purpose. New Hampshire became the ninth state to ratify on June 21, 1788, putting it into effect.",
    size: (y) => `7 articles and ${S.amendments(y)} amendment${S.amendments(y) === 1 ? "" : "s"} in ${y}`,
    history: [
      [1787, "Signed September 17, 1787, by 39 delegates."],
      [1788, "Ratified by the ninth state (New Hampshire)."],
      [1789, "New government begins March 4."],
      [1791, "Bill of Rights (first 10 amendments) ratified."],
      [1803, "Marbury v. Madison: courts can strike down laws that conflict with the Constitution."],
      [1868, "14th Amendment: citizenship, due process and equal protection; later used to apply most of the Bill of Rights to the states."],
      [1992, "27th Amendment (congressional pay), first proposed in 1789, is ratified."],
    ],
    cite: "Articles I–VII",
    link: { t: "Constitution Annotated (Congress.gov)", u: "https://constitution.congress.gov/" },
  });

  add({
    id: "electoral-college", name: "Electoral College", level: "foundation", since: 1789, method: "indirect",
    short: "Electors from each state and D.C. who formally elect the president and vice president.",
    role: "Each state gets as many electors as it has senators plus representatives; D.C. has had 3 since the 23rd Amendment (1961). A candidate needs a majority (270 of 538) to win. Electors meet in their states in December and send their votes to Congress, which counts them on January 6. If no one wins a majority, the House chooses the president (one vote per state delegation) and the Senate chooses the vice president.",
    powers: [
      "Elect the president and vice president",
      "Electors vote in their own states; Congress counts the votes in a joint session",
    ],
    chosen: [
      { from: 1789, to: 1832, text: "States decided how to choose electors. In early elections many state legislatures picked them; by 1832 every state except South Carolina used a popular vote." },
      { from: 1832, to: 1868, text: "Voters chose electors in every state except South Carolina, whose legislature chose them until 1860." },
      { from: 1868, text: "Voters in each state choose a slate of electors pledged to a candidate. 48 states and D.C. give all their electors to the statewide winner; Maine (since 1972) and Nebraska (since 1992) award some by congressional district. The Supreme Court upheld state laws that bind electors to vote as pledged (Chiafalo v. Washington, 2020)." },
    ],
    term: "Electors serve only for one election",
    quals: "Members of Congress and federal officeholders may not be electors (Article II); the 14th Amendment also bars certain insurrectionists.",
    size: (y) => `${S.electoralVotes(y)} electoral votes in ${y} (based on seats in Congress${y >= 1961 ? " plus 3 for D.C." : ""}); a majority is needed to win`,
    history: [
      [1789, "Each elector casts two votes for president; the runner-up becomes vice president."],
      [1801, "Jefferson and his running mate Burr tie; the House picks Jefferson after 36 ballots."],
      [1804, "12th Amendment: separate votes for president and vice president."],
      [1825, "No candidate has a majority in 1824; the House chooses John Quincy Adams."],
      [1887, "Electoral Count Act sets rules for counting disputed votes after the 1876 election crisis."],
      [1961, "23rd Amendment gives D.C. electors."],
      [2022, "Electoral Count Reform Act clarifies that the vice president's role in the count is ministerial and raises the bar for objections."],
    ],
    cite: "Article II, Section 1; 12th and 23rd Amendments",
    link: { t: "Electoral College (National Archives)", u: "https://www.archives.gov/electoral-college" },
  });

  // ================= LEGISLATIVE: Articles era =================
  add({
    id: "confed-congress", name: "Congress of the Confederation", level: "federal", branch: "legislative", parent: "articles",
    since: 1781, until: 1789, method: "indirect",
    short: "The only national institution under the Articles: one house, one vote per state.",
    role: "Each state sent 2 to 7 delegates but had a single vote. Major decisions (war, treaties, money) needed 9 of 13 states; amending the Articles needed all 13. Congress had no president to carry out its laws and depended on the states for money and troops. Its greatest success was the Northwest Ordinance (1787), which set up how territories would become states.",
    powers: ["Declare war, make treaties, send and receive ambassadors", "Borrow money, coin money, set weights and measures", "Manage western lands (Land Ordinance 1785, Northwest Ordinance 1787)", "Request (not require) money and troops from the states"],
    chosen: "Delegates were appointed each year by their state legislatures (Rhode Island and Connecticut chose them by popular election) and could serve no more than 3 years in any 6.",
    term: "1 year; no more than 3 years in any 6",
    size: "13 state delegations of 2–7 members; 13 votes",
    history: [[1781, "Continental Congress becomes the Congress of the Confederation (March 1, 1781)."], [1787, "Passes the Northwest Ordinance."], [1788, "Approves the Constitution's plan for the first federal elections."]],
    cite: "Articles of Confederation, Articles V and IX",
  });
  add({
    id: "president-of-congress", name: "President of Congress", level: "federal", branch: "legislative", parent: "confed-congress",
    since: 1781, until: 1789, method: "internal",
    short: "Presiding officer of Congress, NOT a national executive.",
    role: "Formally the “President of the United States in Congress Assembled,” this delegate ran Congress's meetings and handled its correspondence. The job had no executive power. Ten men held it under the Articles, beginning with Samuel Huntington and Thomas McKean in 1781.",
    powers: ["Preside over Congress", "Sign official documents and correspondence"],
    chosen: "Elected by Congress from among its delegates.", term: "1 year at most within any 3 years",
    cite: "Articles of Confederation, Article IX",
  });
  add({
    id: "committee-of-states", name: "Committee of the States", level: "federal", branch: "legislative", parent: "confed-congress",
    since: 1781, until: 1789, method: "internal",
    short: "One delegate per state, meant to act for Congress during its recesses.",
    role: "The Articles allowed a Committee of the States to run national business while Congress was adjourned. It met only once, in 1784, and broke up for lack of a quorum, showing how hard it was to govern without an executive.",
    chosen: "Appointed by Congress, one delegate from each state.",
    cite: "Articles of Confederation, Articles IX and X",
  });
  add({
    id: "confed-depts", name: "Departments under Congress", level: "federal", branch: "legislative", parent: "confed-congress",
    since: 1781, until: 1789, method: "appointed",
    short: "Small offices created by Congress in 1781 to do executive work.",
    role: "Without a president, Congress created a few offices whose heads it appointed and supervised. Several became models for the first departments under the Constitution.",
    chosen: "Department heads were elected by Congress and answered to it.",
  });
  add(
    { id: "confed-foreign", chip: true, parent: "confed-depts", name: "Foreign Affairs", level: "federal", branch: "legislative", since: 1781, until: 1789, method: "appointed",
      short: "Secretary for Foreign Affairs (John Jay, 1784–89). Became the Department of State.", chosen: "Elected by Congress." },
    { id: "confed-war", chip: true, parent: "confed-depts", name: "War", level: "federal", branch: "legislative", since: 1781, until: 1789, method: "appointed",
      short: "Secretary at War (Henry Knox, 1785–89). Became the War Department.", chosen: "Elected by Congress." },
    { id: "confed-finance", chip: true, parent: "confed-depts", name: "Finance / Treasury", level: "federal", branch: "legislative", since: 1781, until: 1789, method: "appointed",
      short: "Superintendent of Finance Robert Morris (1781–84), then a three-member Board of Treasury (1785–89).", chosen: "Elected by Congress." },
    { id: "confed-post", chip: true, parent: "confed-depts", name: "Post Office", level: "federal", branch: "legislative", since: 1781, until: 1789, method: "appointed",
      short: "Postmaster General, an office the Continental Congress created in 1775 (Benjamin Franklin was first).", chosen: "Elected by Congress." },
  );

  // ================= LEGISLATIVE: Constitution =================
  add({
    id: "congress", name: "Congress", level: "federal", branch: "legislative", parent: "constitution", since: 1789, method: "na",
    short: "The national legislature: two chambers that write laws, control spending and oversee the government.",
    role: "Article I gives Congress “all legislative Powers” of the federal government. The Great Compromise of 1787 made it bicameral: the House represents people (seats by population) and the Senate represents states equally. A bill must pass both chambers in identical form before going to the president. Each Congress lasts two years and is numbered.",
    powers: [
      "Lay and collect taxes; borrow money; pay debts (“power of the purse”)",
      "Regulate commerce with foreign nations, among the states and with Indian tribes",
      "Coin money; establish post offices; grant patents and copyrights",
      "Declare war; raise and support armies; provide and maintain a navy",
      "Create federal courts below the Supreme Court",
      "Make all laws “necessary and proper” for carrying out these powers (implied powers)",
      "Propose constitutional amendments (2/3 of each house)",
      "Impeach (House) and remove (Senate) federal officials",
      "Override a presidential veto with 2/3 of each house",
      "Investigate and oversee the executive branch",
    ],
    chosen: "Made up of the members of the House and Senate (see each chamber).",
    size: (y) => `${y >= 1789 ? S.congress(y) + (S.congress(y) % 10 === 1 && S.congress(y) % 100 !== 11 ? "st" : S.congress(y) % 10 === 2 && S.congress(y) % 100 !== 12 ? "nd" : S.congress(y) % 10 === 3 && S.congress(y) % 100 !== 13 ? "rd" : "th") + " Congress in " + y : ""}: ${S.senators(y)} senators + ${S.house(y)} representatives${y >= 1971 ? " (plus nonvoting House delegates from D.C. and the territories)" : ""}`,
    parts: ["Senate", "House of Representatives", "Committees", "Legislative branch agencies (GAO, CBO, Library of Congress…)"],
    history: [
      [1789, "First Congress meets in New York City (March 4); writes the Bill of Rights and creates the first departments and courts."],
      [1800, "Congress moves to Washington, D.C."],
      [1913, "16th Amendment allows a federal income tax; 17th Amendment makes the Senate popularly elected."],
      [1933, "20th Amendment moves the start of each Congress to January 3, ending long “lame duck” sessions."],
      [1946, "Legislative Reorganization Act cuts the number of committees and adds professional staff."],
      [1973, "War Powers Resolution requires the president to consult Congress and limits troop deployments without its approval."],
      [1974, "Congressional Budget Act creates the budget process, Budget Committees and CBO."],
      [1983, "INS v. Chadha: the Supreme Court strikes down the “legislative veto.”"],
    ],
    cite: "Article I",
    link: { t: "Congress.gov", u: "https://www.congress.gov/" },
  });

  add({
    id: "senate", name: "Senate", level: "federal", branch: "legislative", parent: "congress", since: 1789, pos: "U.S. Senator",
    methods: [{ to: 1913, m: "indirect" }, { from: 1913, m: "direct" }],
    short: "Two senators from every state, serving six-year terms; confirms appointments and approves treaties.",
    role: "The Senate was designed as the more deliberate chamber: longer terms, older members and equal representation for every state. It shares lawmaking with the House and has special powers over appointments, treaties and impeachment trials. Senate rules allow extended debate (the filibuster), so most bills need 60 votes to end debate.",
    powers: [
      "Advice and consent: confirm or reject the president's nominees for judges, ambassadors and top executive officials (majority vote)",
      "Approve treaties (2/3 of senators present)",
      "Hold impeachment trials; convicting and removing an official takes 2/3",
      "Choose the vice president if no candidate wins an Electoral College majority",
      "Pass bills (shares all lawmaking power with the House, except that revenue bills must start in the House)",
    ],
    chosen: [
      { from: 1789, to: 1913, text: "Chosen by state legislatures. Deadlocked legislatures sometimes left seats empty for months, and some states began holding advisory popular votes, which led to the 17th Amendment." },
      { from: 1913, text: "Elected directly by the voters of the whole state (17th Amendment, 1913). If a seat becomes vacant, the governor may make a temporary appointment if state law allows, followed by a special election." },
    ],
    term: "6 years; terms are staggered so about one-third of seats are up every two years; no term limit",
    quals: "At least 30 years old, a U.S. citizen for at least 9 years, and a resident of the state (Article I, Section 3)",
    size: (y) => `${S.senators(y)} senators (2 from each of ${S.states(y)} states)${y >= 1861 && y <= 1870 ? "; seats of seceded states were empty during the Civil War and Reconstruction" : ""}`,
    history: [
      [1789, "First Senate meets; sessions are closed to the public until 1795."],
      [1816, "Senate creates its first standing committees."],
      [1913, "17th Amendment: senators elected by the people."],
      [1917, "Rule XXII lets 2/3 of the Senate end a filibuster (cloture)."],
      [1975, "Cloture threshold lowered to 3/5 of senators (60)."],
      [2013, "Majority vote to end debate on most nominations."],
      [2017, "Majority vote extended to Supreme Court nominations."],
    ],
    cite: "Article I, Section 3; 17th Amendment",
    link: { t: "Senate.gov", u: "https://www.senate.gov/" },
  });

  add({
    id: "house", name: "House of Representatives", level: "federal", branch: "legislative", parent: "congress", since: 1789, method: "direct",
    pos: "U.S. Representative",
    short: "Members elected every two years from districts drawn by population; starts all tax bills and impeachments.",
    role: "The House was designed to be closest to the people: members face voters every two years, and seats are divided among the states by population after every census (apportionment). States draw district lines (redistricting). The majority party controls the floor through the Speaker and the Rules Committee.",
    powers: [
      "Start all bills for raising revenue (taxes)",
      "Impeach (formally charge) federal officials by majority vote",
      "Choose the president if no candidate wins an Electoral College majority (one vote per state delegation)",
      "Pass bills (shares all lawmaking power with the Senate)",
    ],
    chosen: "Elected by the voters of a congressional district (states with one seat elect at large). Since 1967 federal law requires single-member districts. Districts must have nearly equal populations (Wesberry v. Sanders, 1964). Vacancies are filled only by special election.",
    term: "2 years; no term limit",
    quals: "At least 25 years old, a U.S. citizen for at least 7 years, and a resident of the state (Article I, Section 2)",
    size: (y) => `${S.house(y)} voting members${y >= 1913 ? (y >= 1963 ? " (fixed at 435 by law since 1913, made permanent in 1929)" : "") : " (grew after each census)"}${y >= 1971 ? "; plus nonvoting members from D.C., Puerto Rico (resident commissioner) and the territories" : ""}`,
    history: [
      [1789, "65 members in the First Congress."],
      [1842, "Apportionment Act requires states with more than one seat to use districts."],
      [1911, "Apportionment Act sets the size at 435 (from 1913)."],
      [1929, "Reapportionment Act makes 435 permanent and automates apportionment after each census."],
      [1964, "Wesberry v. Sanders: districts must have roughly equal populations (“one person, one vote”)."],
      [1971, "D.C. gets a nonvoting delegate (Puerto Rico has had a resident commissioner since 1901)."],
    ],
    cite: "Article I, Section 2; 14th Amendment, Section 2",
    link: { t: "House.gov", u: "https://www.house.gov/" },
  });

  add({
    id: "senate-leadership", name: "Senate leaders", level: "federal", branch: "legislative", parent: "senate", since: 1789, method: "internal",
    short: "Officers and party leaders who run the Senate's business.",
    role: "The Constitution names only two Senate officers: the vice president (President of the Senate) and a president pro tempore. Day-to-day leadership belongs to the party floor leaders, positions that grew up in the early 1900s.",
    chosen: "Party leaders are elected by their party's senators (the party conference or caucus) at the start of each Congress.",
  });
  add(
    { id: "pro-tem", chip: true, parent: "senate-leadership", name: "President pro tempore", level: "federal", branch: "legislative", since: 1789, method: "internal", pos: "President pro tempore of the Senate",
      short: "Constitutional officer who presides when the vice president is absent; third in line for the presidency (since 1947).",
      role: "Elected by the Senate; by custom since the mid-1900s, the longest-serving senator of the majority party. Usually hands daily presiding duties to junior senators.",
      chosen: "Elected by the whole Senate; by tradition the most senior majority-party senator.", term: "Serves at the pleasure of the Senate",
      cite: "Article I, Section 3" },
    { id: "senate-majority-leader", chip: true, parent: "senate-leadership", name: "Majority Leader", level: "federal", branch: "legislative", since: 1920, method: "internal", pos: "Senate Majority Leader",
      short: "Leader of the majority party; schedules bills and nominations for floor action.",
      role: "Has the right of first recognition on the floor, which lets the leader control the Senate's agenda. Party floor leaders were first formally chosen around 1920 (Democrats) and 1925 (Republicans).",
      chosen: "Elected by the majority party's senators.", term: "Each Congress (2 years); may be re-elected" },
    { id: "senate-minority-leader", chip: true, parent: "senate-leadership", name: "Minority Leader", level: "federal", branch: "legislative", since: 1920, method: "internal",
      short: "Leader and chief spokesperson of the minority party in the Senate.", chosen: "Elected by the minority party's senators." },
    { id: "senate-whips", chip: true, parent: "senate-leadership", name: "Whips", level: "federal", branch: "legislative", since: 1913, method: "internal",
      short: "Assistant leaders who count votes and keep party members informed (Senate whips since 1913).", chosen: "Elected by each party's senators." },
  );

  add({
    id: "house-leadership", name: "House leaders", level: "federal", branch: "legislative", parent: "house", since: 1789, method: "internal",
    short: "The Speaker and party leaders who control the House floor.",
    role: "The House is run by its majority party. The Speaker is the chamber's presiding officer and the majority party's leader; floor leaders and whips manage debate and count votes.",
    chosen: "The Speaker is elected by the whole House; party leaders and whips are elected by their party's members.",
  });
  add(
    { id: "speaker", chip: true, parent: "house-leadership", name: "Speaker of the House", level: "federal", branch: "legislative", since: 1789, method: "internal", pos: "Speaker of the House",
      short: "Presiding officer of the House and leader of its majority; second in line for the presidency (since 1947).",
      role: "Decides who speaks, refers bills to committees, appoints members of conference and select committees, and, with the Rules Committee, controls which bills reach the floor. The Speaker usually does not vote except to break a tie.",
      powers: ["Preside over the House and interpret its rules", "Refer bills to committees", "Influence the agenda through the Rules Committee", "Second in the presidential line of succession (Presidential Succession Act of 1947)"],
      chosen: "Elected by a majority of House members voting for a person by name, at the start of each Congress or when the office is vacant. The Constitution does not require the Speaker to be a member, but every Speaker has been.",
      term: "2 years (one Congress); may be re-elected. Can be removed by a vote on a “motion to vacate” (used successfully for the first time in October 2023).",
      history: [[1789, "Frederick Muhlenberg is the first Speaker."], [1910, "House revolt against Speaker Joseph Cannon removes the Speaker from the Rules Committee."], [2023, "Speaker Kevin McCarthy becomes the first Speaker removed by a vote of the House."]],
      cite: "Article I, Section 2" },
    { id: "house-majority-leader", chip: true, parent: "house-leadership", name: "Majority Leader", level: "federal", branch: "legislative", since: 1899, method: "internal",
      short: "Second-ranking majority leader; schedules floor business. The modern post dates from 1899.", chosen: "Elected by the majority party's members." },
    { id: "house-minority-leader", chip: true, parent: "house-leadership", name: "Minority Leader", level: "federal", branch: "legislative", since: 1899, method: "internal",
      short: "Leader of the minority party; usually its candidate for Speaker.", chosen: "Elected by the minority party's members." },
    { id: "house-whips", chip: true, parent: "house-leadership", name: "Whips", level: "federal", branch: "legislative", since: 1897, method: "internal",
      short: "Count votes and keep party members in line (first House whip, 1897).", chosen: "Elected by each party's members." },
  );

  add({
    id: "committees", name: "Committees", level: "federal", branch: "legislative", parent: "congress", since: 1789, method: "internal",
    short: "Small groups of members where most legislative work happens: hearings, investigations and “markup” of bills.",
    role: "Each chamber divides its work among standing (permanent) committees and their subcommittees, organized by policy area. Most bills die in committee. Committees also oversee executive agencies and hold confirmation hearings. Joint committees include members of both houses; conference committees work out differences between House and Senate versions of a bill.",
    powers: [
      "Hold hearings and investigations; issue subpoenas",
      "Mark up (amend) bills and decide whether to send them to the floor",
      "Review budgets and write spending bills (Appropriations Committees)",
      "Hold confirmation hearings (Senate)",
    ],
    chosen: "Members are assigned by their party (the majority party holds most seats on every committee) and approved by the full chamber. Chairs come from the majority party; seniority usually matters, though party leaders now play a larger role than before the 1970s.",
    size: "20 standing committees in the House and 16 in the Senate (119th Congress), plus select and joint committees",
    parts: ["House Ways and Means (taxes)", "House and Senate Appropriations (spending)", "Senate Finance", "Judiciary (both chambers)", "Armed Services (both chambers)", "Senate Foreign Relations / House Foreign Affairs", "House Rules", "Budget (both chambers)"],
    history: [[1789, "Early Congresses use temporary committees for each bill."], [1795, "House creates the Ways and Means Committee (standing from 1802)."], [1816, "Senate establishes its first standing committees."], [1946, "Legislative Reorganization Act consolidates committees."], [1974, "Budget Committees created."]],
  });

  add({
    id: "leg-agencies", name: "Legislative branch agencies", level: "federal", branch: "legislative", parent: "congress", since: 1789, method: "consent",
    short: "Support agencies that serve Congress with research, audits, budget analysis, printing and buildings.",
    role: "Congress has its own agencies so that it does not have to rely on the executive branch for information. They answer to Congress, not the president.",
  });
  add(
    { id: "loc", chip: true, parent: "leg-agencies", name: "Library of Congress", level: "federal", branch: "legislative", since: 1800, method: "consent",
      short: "The national library and research arm of Congress; includes the Congressional Research Service and the U.S. Copyright Office.",
      chosen: "The Librarian of Congress is nominated by the president and confirmed by the Senate; 10-year term (since 2015).",
      parts: ["Congressional Research Service (1914; renamed 1970)", "U.S. Copyright Office (1897)", "Law Library of Congress"],
      history: [[1800, "Founded with the move to Washington."], [1815, "Rebuilt with Thomas Jefferson's library after the British burned the Capitol in 1814."]],
      link: { t: "loc.gov", u: "https://www.loc.gov/" } },
    { id: "gao", chip: true, parent: "leg-agencies", name: "GAO", level: "federal", branch: "legislative", since: 1921, method: "consent",
      names: [{ to: 2004, name: "General Accounting Office" }, { from: 2004, name: "GAO" }],
      short: "Government Accountability Office: Congress's watchdog; audits federal spending and evaluates programs.",
      chosen: "The Comptroller General is nominated by the president from a list recommended by a bipartisan congressional commission and confirmed by the Senate; 15-year term.",
      history: [[1921, "Created by the Budget and Accounting Act as the General Accounting Office."], [2004, "Renamed Government Accountability Office."]],
      link: { t: "gao.gov", u: "https://www.gao.gov/" } },
    { id: "cbo", chip: true, parent: "leg-agencies", name: "CBO", level: "federal", branch: "legislative", since: 1974, method: "appointed",
      short: "Congressional Budget Office: nonpartisan cost estimates (“scores”) for bills and budget forecasts.",
      chosen: "The Director is appointed by the Speaker and the Senate president pro tempore, based on the Budget Committees' recommendations; 4-year term.",
      history: [[1974, "Created by the Congressional Budget and Impoundment Control Act; began work in 1975."]],
      link: { t: "cbo.gov", u: "https://www.cbo.gov/" } },
    { id: "gpo", chip: true, parent: "leg-agencies", name: "GPO", level: "federal", branch: "legislative", since: 1861, method: "consent",
      names: [{ to: 2014, name: "Government Printing Office" }, { from: 2014, name: "GPO" }],
      short: "Government Publishing Office: publishes the Congressional Record, the Federal Register and U.S. passports.",
      chosen: "The Director is nominated by the president and confirmed by the Senate.",
      history: [[1861, "Opens as the Government Printing Office."], [2014, "Renamed Government Publishing Office."]] },
    { id: "aoc", chip: true, parent: "leg-agencies", name: "Architect of the Capitol", level: "federal", branch: "legislative", since: 1793, method: "appointed",
      short: "Maintains the Capitol, House and Senate office buildings, Library of Congress buildings and Supreme Court building.",
      chosen: "Since 2019, appointed by a bipartisan commission of congressional leaders for a 10-year term (before that, by the president, with Senate confirmation from 1989).",
      history: [[1793, "William Thornton's design for the Capitol is chosen; he is counted as the first Architect."]] },
    { id: "capitol-police", chip: true, parent: "leg-agencies", name: "U.S. Capitol Police", level: "federal", branch: "legislative", since: 1828, method: "appointed",
      short: "Protects Congress, its members and the Capitol grounds.", chosen: "The Chief is appointed by the Capitol Police Board (the House and Senate Sergeants at Arms and the Architect of the Capitol)." },
    { id: "ota", chip: true, parent: "leg-agencies", name: "Office of Technology Assessment", level: "federal", branch: "legislative", since: 1972, until: 1995, method: "appointed",
      short: "Advised Congress on science and technology until Congress stopped funding it in 1995.", chosen: "Director appointed by a bipartisan congressional board." },
  );

  // ================= EXECUTIVE =================
  add({
    id: "no-executive", name: "No national executive", ghost: true, level: "federal", branch: "executive", since: 1781, until: 1789, method: "na",
    short: "The Articles created no president. Congress itself, through committees and appointed secretaries, tried to carry out national laws.",
    role: "Americans who had just fought a king feared a strong executive. The result: no one could enforce laws, conduct diplomacy with one voice or command forces in a crisis. The Constitution answered this with Article II.",
  });

  add({
    id: "president", name: "President", level: "federal", branch: "executive", parent: "constitution", since: 1789, method: "indirect", pos: "President",
    short: "Head of state, head of government and commander in chief; enforces federal laws.",
    role: "Article II vests “the executive Power” in a single president, who must “take Care that the Laws be faithfully executed.” The president leads the executive branch of millions of civilian employees and military personnel, conducts foreign policy and shapes the national agenda. Presidential power has grown greatly since the 1930s through the New Deal, world wars, the Cold War and executive orders.",
    powers: [
      "Commander in chief of the armed forces",
      "Sign or veto bills passed by Congress",
      "Make treaties (with 2/3 Senate approval) and executive agreements",
      "Nominate judges, ambassadors and top officials (with Senate approval); make recess appointments",
      "Grant pardons and reprieves for federal crimes (not impeachment)",
      "Issue executive orders to direct the executive branch",
      "Receive ambassadors (recognize foreign governments)",
      "Deliver the State of the Union; recommend legislation; call Congress into special session",
    ],
    chosen: [
      { from: 1789, to: 1804, text: "Chosen by the Electoral College; each elector cast two votes, and the candidate with a majority became president." },
      { from: 1804, text: "Elected on a ticket with a vice president by the Electoral College (270 of 538 votes needed since 1964), after voters choose electors in each state. Candidates are usually nominated through state primaries and caucuses and party national conventions. If no one has a majority, the House chooses from the top three." },
    ],
    term: "4 years; limited to two elected terms (22nd Amendment, 1951), or at most 10 years if finishing a predecessor's term",
    quals: "Natural-born U.S. citizen, at least 35 years old, and a U.S. resident for at least 14 years (Article II, Section 1)",
    size: "1",
    parts: ["Vice President", "Executive Office of the President", "The Cabinet and 15 executive departments", "Independent agencies"],
    history: [
      [1789, "George Washington takes office April 30; sets precedents such as the Cabinet and a two-term limit."],
      [1841, "John Tyler establishes that a vice president who succeeds becomes president in full."],
      [1933, "20th Amendment moves Inauguration Day to January 20 (from 1937)."],
      [1939, "Executive Office of the President created."],
      [1951, "22nd Amendment limits presidents to two elected terms."],
      [1952, "Youngstown v. Sawyer: Truman's seizure of steel mills ruled unconstitutional."],
      [1967, "25th Amendment clarifies succession and presidential disability."],
      [1974, "United States v. Nixon: the president must turn over subpoenaed tapes; Nixon resigns."],
      [2024, "Trump v. United States: presidents have immunity from criminal prosecution for official acts within their core constitutional powers, and presumptive immunity for other official acts."],
    ],
    cite: "Article II; 12th, 20th, 22nd and 25th Amendments",
    link: { t: "WhiteHouse.gov", u: "https://www.whitehouse.gov/" },
  });

  add({
    id: "vice-president", name: "Vice President", level: "federal", branch: "executive", parent: "president", since: 1789, method: "indirect", pos: "Vice President",
    short: "First in line to succeed the president; presides over the Senate and breaks tie votes.",
    role: "The vice president's only constitutional duties are presiding over the Senate (voting only to break ties) and succeeding the president. Since the 1970s vice presidents have become close advisers with their own staffs. Under the 25th Amendment, the vice president and a majority of the Cabinet can declare the president unable to serve.",
    powers: ["Becomes president if the president dies, resigns or is removed", "President of the Senate; casts tie-breaking votes", "Presides over the counting of electoral votes", "With the Cabinet, can declare the president disabled (25th Amendment, Section 4)", "Member of the National Security Council"],
    chosen: [
      { from: 1789, to: 1804, text: "The presidential candidate with the second-most electoral votes became vice president." },
      { from: 1804, to: 1967, text: "Elected by separate electoral votes (12th Amendment), in practice on a party ticket with the president. If the office became vacant it stayed empty until the next election (it was vacant 16 times)." },
      { from: 1967, text: "Elected with the president by the Electoral College. If no candidate has a majority, the Senate chooses. A vacancy is filled by the president's nominee, confirmed by a majority of both houses (25th Amendment): Gerald Ford in 1973 and Nelson Rockefeller in 1974." },
    ],
    term: "4 years; no term limit (but cannot later be elected president more than twice)",
    quals: "Same as the president: natural-born citizen, 35, 14 years' residency (12th Amendment)",
    history: [[1789, "John Adams is the first vice president."], [1804, "12th Amendment: separate electoral vote."], [1841, "John Tyler is the first vice president to succeed a president who died."], [1967, "25th Amendment ratified."], [1973, "Gerald Ford is the first vice president appointed under the 25th Amendment."]],
    cite: "Article I, Section 3; Article II, Section 1; 12th and 25th Amendments",
  });

  add({
    id: "eop", name: "Executive Office of the President", level: "federal", branch: "executive", parent: "president", since: 1939, method: "appointed",
    short: "The president's closest staff and advisers, including the White House Office, OMB and the National Security Council.",
    role: "Created in 1939 after the Brownlow Committee reported that “the President needs help,” the EOP gives the president staff to manage the executive branch, prepare the budget and coordinate policy. Its offices change from one administration to the next.",
    chosen: "Most EOP staff are appointed by the president without Senate confirmation. A few heads must be confirmed, including the OMB director (since 1974), the U.S. Trade Representative and the members of the Council of Economic Advisers.",
    history: [[1939, "Reorganization Act of 1939; EOP created by Reorganization Plan No. 1 and Executive Order 8248."], [1949, "National Security Council moved into the EOP."], [1970, "Bureau of the Budget reorganized as the Office of Management and Budget."]],
    link: { t: "The Executive Office of the President", u: "https://www.whitehouse.gov/administration/eop/" },
  });
  add(
    { id: "wh-office", chip: true, parent: "eop", name: "White House Office", level: "federal", branch: "executive", since: 1939, method: "appointed",
      short: "The president's personal staff: chief of staff, press secretary, counsel, speechwriters and senior advisers.", chosen: "Appointed by the president; no Senate confirmation." },
    { id: "omb", chip: true, parent: "eop", name: "OMB", level: "federal", branch: "executive", since: 1921, method: "consent",
      names: [{ to: 1970, name: "Bureau of the Budget" }, { from: 1970, name: "OMB" }],
      short: "Office of Management and Budget: prepares the president's budget and reviews agency regulations.",
      chosen: "Director nominated by the president and confirmed by the Senate (since 1974).",
      history: [[1921, "Bureau of the Budget created in the Treasury Department."], [1939, "Moved into the new EOP."], [1970, "Becomes OMB."]] },
    { id: "nsc", chip: true, parent: "eop", name: "National Security Council", level: "federal", branch: "executive", since: 1947, method: "appointed",
      short: "Coordinates defense, foreign and intelligence policy; led by the national security adviser.",
      chosen: "Members set by law (president, vice president, secretaries of State, Defense, Energy, Treasury); the national security adviser is appointed without Senate confirmation." },
    { id: "cea", chip: true, parent: "eop", name: "Council of Economic Advisers", level: "federal", branch: "executive", since: 1946, method: "consent",
      short: "Three economists who advise the president on economic policy (Employment Act of 1946).", chosen: "Nominated by the president, confirmed by the Senate." },
    { id: "ustr", chip: true, parent: "eop", name: "U.S. Trade Representative", level: "federal", branch: "executive", since: 1962, method: "consent",
      short: "Negotiates trade agreements; Cabinet-level official.", chosen: "Nominated by the president, confirmed by the Senate." },
    { id: "ostp", chip: true, parent: "eop", name: "Office of Science & Technology Policy", level: "federal", branch: "executive", since: 1976, method: "consent",
      short: "Advises the president on science and technology.", chosen: "Director nominated by the president, confirmed by the Senate." },
    { id: "ondcp", chip: true, parent: "eop", name: "Office of National Drug Control Policy", level: "federal", branch: "executive", since: 1988, method: "consent",
      short: "Coordinates federal anti-drug efforts.", chosen: "Director nominated by the president, confirmed by the Senate." },
    { id: "policy-councils", chip: true, parent: "eop", name: "Domestic Policy & National Economic Councils", level: "federal", branch: "executive", since: 1993, method: "appointed",
      short: "Coordinate domestic and economic policy across departments (both organized in 1993).", chosen: "Appointed by the president." },
  );

  add({
    id: "cabinet", name: "The Cabinet", level: "federal", branch: "executive", parent: "president", since: 1789, method: "consent", pos: "Cabinet Secretary",
    short: "The vice president and the heads of the executive departments, who advise the president.",
    role: "The word “Cabinet” is not in the Constitution; Article II only says the president may require “the Opinion, in writing, of the principal Officer in each of the executive Departments.” Washington began meeting with his department heads as a group, and every president since has done so. Presidents may also give Cabinet rank to other officials, such as the White House chief of staff, the EPA administrator, the OMB director, the U.S. Trade Representative or the UN ambassador.",
    powers: ["Advise the president", "Run the executive departments and carry out federal law", "Make up most of the presidential line of succession", "With the vice president, can declare the president disabled (25th Amendment)"],
    chosen: "Each department head is nominated by the president and confirmed by a majority of the Senate. They serve at the president's pleasure and can be fired by the president at any time.",
    term: "No fixed term; serves at the pleasure of the president",
    quals: "None in the Constitution; a member of Congress must resign to serve (Article I, Section 6)",
    size: (y) => `${(window.GOV_NODES || []).filter((n) => n.cabinetSince && n.cabinetSince <= y && !(n.until && n.until <= y)).length} executive departments with Cabinet seats in ${y}`,
    history: [[1789, "Washington's first Cabinet: Secretary of State Jefferson, Treasury Secretary Hamilton, Secretary of War Knox and Attorney General Randolph."], [1793, "The word “Cabinet” comes into use for the president's advisers."], [1933, "Frances Perkins (Labor) becomes the first woman Cabinet secretary."], [1966, "Robert Weaver (HUD) becomes the first Black Cabinet secretary."]],
    cite: "Article II, Section 2 (Opinion Clause and Appointments Clause)",
    link: { t: "The Cabinet", u: "https://www.whitehouse.gov/administration/cabinet/" },
  });

  add({
    id: "departments", name: "Executive departments", level: "federal", branch: "executive", parent: "cabinet", since: 1789, method: "consent",
    short: "The 15 departments (as of 2026) that carry out federal law, listed in the order of the presidential line of succession.",
    role: "Each department is created by an act of Congress and led by a secretary (the Justice Department is led by the Attorney General). Departments are divided into bureaus and agencies staffed mostly by career civil servants hired on merit (since the Pendleton Act of 1883). Only Congress can create, merge or abolish a department.",
    chosen: "Secretaries are nominated by the president and confirmed by the Senate. Deputy and assistant secretaries are also usually confirmed; most employees are career civil servants.",
  });

  const dep = (o) => add(Object.assign({ chip: true, parent: "departments", level: "federal", branch: "executive", method: "consent" }, o));
  dep({ id: "dept-state", name: "State", since: 1789, cabinetSince: 1789, succession: 4,
    names: [{ from: 1789, to: 1790, name: "State (Foreign Affairs until Sept. 1789)" }],
    short: "Conducts foreign policy and diplomacy; runs embassies and issues passports and visas.",
    role: "The oldest executive department. The Secretary of State is the president's chief foreign-affairs adviser and fourth in the line of succession.",
    pos: "Secretary of State", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Embassies and consulates (Foreign Service)", "Bureau of Consular Affairs (passports, visas)", "U.S. Mission to the United Nations"],
    history: [[1789, "Created as the Department of Foreign Affairs (July), renamed State (September). Thomas Jefferson is the first secretary."], [2025, "Absorbs most remaining foreign-aid functions of USAID."]],
    link: { t: "state.gov", u: "https://www.state.gov/" } });
  dep({ id: "dept-treasury", name: "Treasury", since: 1789, cabinetSince: 1789, succession: 5,
    short: "Manages federal finances: collects taxes, pays bills, borrows money and prints currency.",
    pos: "Secretary of the Treasury", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Internal Revenue Service (IRS)", "U.S. Mint", "Bureau of Engraving and Printing", "Bureau of the Fiscal Service"],
    history: [[1789, "Created September 2; Alexander Hamilton is first secretary."], [1862, "IRS's predecessor (Commissioner of Internal Revenue) created to fund the Civil War."]],
    link: { t: "treasury.gov", u: "https://home.treasury.gov/" } });
  dep({ id: "dept-war", name: "War", since: 1789, until: 1947, cabinetSince: 1789,
    short: "Ran the U.S. Army (and, until 1798, naval affairs) from 1789 to 1947.",
    chosen: "Secretary of War nominated by the president, confirmed by the Senate.",
    history: [[1789, "Created August 7; Henry Knox is first secretary."], [1947, "Becomes the Department of the Army inside the new National Military Establishment, without a Cabinet seat."]] });
  dep({ id: "dept-navy", name: "Navy", since: 1798, until: 1947, cabinetSince: 1798,
    short: "Ran the Navy and Marine Corps from 1798 until it was placed under the Department of Defense.",
    chosen: "Secretary of the Navy nominated by the president, confirmed by the Senate.",
    history: [[1798, "Created during the Quasi-War with France."], [1947, "Loses Cabinet status under the National Security Act; becomes a military department under Defense."]] });
  dep({ id: "dept-post", name: "Post Office", since: 1792, until: 1971, cabinetSince: 1829,
    short: "Delivered the mail; the Postmaster General sat in the Cabinet from 1829 to 1971.",
    chosen: "Postmaster General nominated by the president, confirmed by the Senate. Postmaster jobs were long a major source of political patronage.",
    history: [[1792, "Postal Service Act organizes the Post Office."], [1829, "Andrew Jackson gives the Postmaster General a Cabinet seat."], [1872, "Becomes a formal executive department."], [1971, "Replaced by the independent U.S. Postal Service."]] });
  dep({ id: "dept-defense", name: "Defense", since: 1947, cabinetSince: 1947, succession: 6,
    names: [{ from: 1947, to: 1949, name: "National Military Establishment" }, { from: 1949, name: "Defense" }],
    short: "Runs the armed forces: Army, Navy, Marine Corps, Air Force and Space Force. Largest department by employees.",
    role: "Created by the National Security Act of 1947 to unify the military under one civilian secretary. A September 2025 executive order authorized “Department of War” as a secondary name; the legal name set by Congress remains Department of Defense unless Congress changes it.",
    pos: "Secretary of Defense", chosen: "Secretary nominated by the president, confirmed by the Senate. By law must have been out of active military service for at least 7 years unless Congress grants a waiver.",
    parts: ["Departments of the Army, Navy (incl. Marine Corps) and Air Force (incl. Space Force)", "Joint Chiefs of Staff", "National Security Agency (NSA)", "Defense Intelligence Agency"],
    history: [[1947, "National Military Establishment created; Air Force becomes a separate service."], [1949, "Renamed Department of Defense."], [1986, "Goldwater–Nichols Act strengthens joint commands."], [2019, "Space Force created within the Department of the Air Force."], [2025, "Executive order authorizes “Department of War” as a secondary title."]],
    link: { t: "defense.gov", u: "https://www.defense.gov/" } });
  dep({ id: "dept-justice", name: "Justice", since: 1789, cabinetSince: 1789, succession: 7,
    names: [{ from: 1789, to: 1870, name: "Attorney General" }, { from: 1870, name: "Justice" }],
    short: "Enforces federal law and represents the United States in court; led by the Attorney General.",
    pos: "Attorney General", chosen: "Attorney General nominated by the president, confirmed by the Senate. U.S. Attorneys and U.S. Marshals are also presidential nominees.",
    parts: ["FBI", "Drug Enforcement Administration (DEA)", "ATF", "U.S. Marshals Service", "Federal Bureau of Prisons", "Solicitor General (argues before the Supreme Court)", "94 U.S. Attorneys' offices"],
    history: [[1789, "Judiciary Act creates the office of Attorney General (a part-time adviser at first)."], [1870, "Department of Justice created."], [1908, "Bureau of Investigation (later FBI) founded."]],
    link: { t: "justice.gov", u: "https://www.justice.gov/" } });
  dep({ id: "dept-interior", name: "Interior", since: 1849, cabinetSince: 1849, succession: 8,
    short: "Manages federal lands, national parks, natural resources and relations with tribal nations.",
    pos: "Secretary of the Interior", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["National Park Service", "Bureau of Land Management", "Bureau of Indian Affairs", "U.S. Fish and Wildlife Service", "U.S. Geological Survey", "Bureau of Reclamation"],
    history: [[1849, "Created March 3 as the “Home Department.”"], [1916, "National Park Service created."]],
    link: { t: "doi.gov", u: "https://www.doi.gov/" } });
  dep({ id: "dept-agriculture", name: "Agriculture", since: 1862, cabinetSince: 1889, succession: 9,
    short: "Supports farmers, inspects meat and poultry, runs food assistance (SNAP, school lunches) and the national forests.",
    pos: "Secretary of Agriculture", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Forest Service", "Food and Nutrition Service (SNAP, school meals)", "Food Safety and Inspection Service", "Natural Resources Conservation Service"],
    history: [[1862, "Created by Lincoln as a department without Cabinet rank."], [1889, "Raised to Cabinet level."]],
    link: { t: "usda.gov", u: "https://www.usda.gov/" } });
  dep({ id: "dept-commerce", name: "Commerce", since: 1903, cabinetSince: 1903, succession: 10,
    names: [{ from: 1903, to: 1913, name: "Commerce and Labor" }, { from: 1913, name: "Commerce" }],
    short: "Promotes economic growth and trade; runs the Census, the National Weather Service and the patent office.",
    pos: "Secretary of Commerce", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Census Bureau", "NOAA (incl. National Weather Service)", "Patent and Trademark Office", "National Institute of Standards and Technology"],
    history: [[1903, "Department of Commerce and Labor created."], [1913, "Split into separate Commerce and Labor departments."]],
    link: { t: "commerce.gov", u: "https://www.commerce.gov/" } });
  dep({ id: "dept-labor", name: "Labor", since: 1913, cabinetSince: 1913, succession: 11,
    short: "Enforces workplace safety, wage and hour laws; publishes jobs and inflation statistics.",
    pos: "Secretary of Labor", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["OSHA (workplace safety)", "Bureau of Labor Statistics", "Wage and Hour Division", "Employment and Training Administration"],
    history: [[1913, "Created March 4."], [1933, "Frances Perkins becomes the first woman in the Cabinet."]],
    link: { t: "dol.gov", u: "https://www.dol.gov/" } });
  dep({ id: "dept-hhs", name: "Health & Human Services", since: 1953, cabinetSince: 1953, succession: 12,
    names: [{ from: 1953, to: 1980, name: "Health, Education & Welfare" }, { from: 1980, name: "Health & Human Services" }],
    short: "Protects public health and runs Medicare and Medicaid; largest department by budget.",
    pos: "Secretary of Health and Human Services", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Centers for Disease Control and Prevention (CDC)", "Food and Drug Administration (FDA)", "National Institutes of Health (NIH)", "Centers for Medicare & Medicaid Services"],
    history: [[1953, "Department of Health, Education, and Welfare created."], [1980, "Renamed Health and Human Services when Education became a separate department."]],
    link: { t: "hhs.gov", u: "https://www.hhs.gov/" } });
  dep({ id: "dept-hud", name: "Housing & Urban Development", since: 1965, cabinetSince: 1965, succession: 13,
    short: "Supports affordable housing, enforces fair-housing laws and insures mortgages.",
    pos: "Secretary of Housing and Urban Development", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Federal Housing Administration", "Office of Fair Housing and Equal Opportunity", "Public and Indian Housing"],
    history: [[1965, "Created; Robert Weaver becomes the first Black Cabinet member (1966)."]],
    link: { t: "hud.gov", u: "https://www.hud.gov/" } });
  dep({ id: "dept-transportation", name: "Transportation", since: 1966, cabinetSince: 1966, succession: 14,
    short: "Oversees air, highway, rail and transit safety and funding.",
    pos: "Secretary of Transportation", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Federal Aviation Administration (FAA)", "Federal Highway Administration", "National Highway Traffic Safety Administration", "Federal Railroad Administration"],
    history: [[1966, "Created October 15; began operating in 1967."]],
    link: { t: "transportation.gov", u: "https://www.transportation.gov/" } });
  dep({ id: "dept-energy", name: "Energy", since: 1977, cabinetSince: 1977, succession: 15,
    short: "Runs energy research and the national laboratories, and maintains the nuclear weapons stockpile.",
    pos: "Secretary of Energy", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["National Nuclear Security Administration", "17 national laboratories", "Federal Energy Regulatory Commission (independent agency within the department)"],
    history: [[1977, "Created after the 1970s energy crises."]],
    link: { t: "energy.gov", u: "https://www.energy.gov/" } });
  dep({ id: "dept-education", name: "Education", since: 1979, cabinetSince: 1979, succession: 16,
    short: "Administers federal student aid and grants to schools and enforces civil rights laws in education.",
    role: "States and local school districts run public schools; the federal department provides about a tenth of K–12 funding, runs federal student loans and Pell Grants and enforces laws such as Title IX and the Individuals with Disabilities Education Act. In 2025 the administration began reducing the department and moving some of its programs to other departments by agreement; abolishing it would require an act of Congress.",
    pos: "Secretary of Education", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Federal Student Aid", "Office for Civil Rights", "Office of Elementary and Secondary Education", "Office of Special Education Programs"],
    history: [[1979, "Department of Education Organization Act signed; operations began in May 1980."], [2025, "Executive order directs the secretary to begin closing the department “to the maximum extent appropriate and permitted by law.”"]],
    link: { t: "ed.gov", u: "https://www.ed.gov/" } });
  dep({ id: "dept-va", name: "Veterans Affairs", since: 1989, cabinetSince: 1989, succession: 17,
    short: "Provides health care, benefits and cemeteries for military veterans.",
    pos: "Secretary of Veterans Affairs", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Veterans Health Administration (VA hospitals)", "Veterans Benefits Administration", "National Cemetery Administration"],
    history: [[1930, "Veterans Administration created as an independent agency."], [1989, "Becomes a Cabinet department."]],
    link: { t: "va.gov", u: "https://www.va.gov/" } });
  dep({ id: "dept-dhs", name: "Homeland Security", since: 2002, cabinetSince: 2002, succession: 18,
    short: "Protects the country from terrorism and disasters; secures borders, airports and cyberspace.",
    role: "Created after the September 11, 2001, attacks by merging 22 agencies, the largest reorganization since 1947.",
    pos: "Secretary of Homeland Security", chosen: "Secretary nominated by the president, confirmed by the Senate.",
    parts: ["Customs and Border Protection", "Immigration and Customs Enforcement", "Transportation Security Administration", "FEMA", "U.S. Coast Guard", "Secret Service", "U.S. Citizenship and Immigration Services", "Cybersecurity and Infrastructure Security Agency"],
    history: [[2002, "Homeland Security Act signed November 25; department began operating in 2003."], [2006, "Placed last in the line of succession."]],
    link: { t: "dhs.gov", u: "https://www.dhs.gov/" } });

  add({
    id: "independent-agencies", name: "Independent agencies & government corporations", level: "federal", branch: "executive", parent: "president", since: 1789, method: "consent",
    short: "Agencies outside the 15 departments, including regulatory commissions designed to be insulated from politics.",
    role: "Congress creates independent agencies to handle specialized tasks. Many regulatory commissions are led by several members with fixed, staggered terms and a limit on how many may belong to one party. In Humphrey's Executor v. United States (1935) the Supreme Court allowed Congress to protect such commissioners from being fired except for cause; in 2025–26 the Court reconsidered how far that protection reaches (Trump v. Slaughter), so check the current ruling.",
    chosen: "Agency heads and commissioners are nominated by the president and confirmed by the Senate. Some serve fixed terms (for example, 14 years for members of the Federal Reserve Board).",
  });
  const ind = (o) => add(Object.assign({ chip: true, parent: "independent-agencies", level: "federal", branch: "executive", method: "consent" }, o));
  ind({ id: "icc", name: "Interstate Commerce Commission", since: 1887, until: 1996, short: "The first independent regulatory commission; regulated railroads and later trucking. Abolished at the end of 1995.", chosen: "Commissioners nominated by the president, confirmed by the Senate." });
  ind({ id: "civil-service-commission", name: "Civil Service Commission", since: 1883, until: 1979, short: "Created by the Pendleton Act to hire federal workers by merit exams instead of patronage. Replaced in 1979 by OPM and the Merit Systems Protection Board.", chosen: "Three commissioners, no more than two from one party." });
  ind({ id: "opm", name: "Office of Personnel Management", since: 1979, short: "The federal government's human resources agency.", chosen: "Director nominated by the president, confirmed by the Senate; 4-year term." });
  ind({ id: "fed", name: "Federal Reserve", since: 1913, short: "The central bank: sets interest rates (monetary policy) and supervises banks.", chosen: "Seven governors nominated by the president and confirmed by the Senate for 14-year terms; the chair serves a 4-year term as chair.", link: { t: "federalreserve.gov", u: "https://www.federalreserve.gov/" } });
  ind({ id: "ftc", name: "FTC", since: 1914, short: "Federal Trade Commission: protects consumers and enforces antitrust (competition) laws.", chosen: "Five commissioners, no more than three from one party; 7-year terms." });
  ind({ id: "veterans-admin", name: "Veterans Administration", since: 1930, until: 1989, short: "Independent agency for veterans' benefits until it became the Department of Veterans Affairs in 1989.", chosen: "Administrator nominated by the president, confirmed by the Senate." });
  ind({ id: "nara", name: "National Archives", since: 1934, short: "Keeps the government's permanent records, including the original Constitution; certifies constitutional amendments.", chosen: "Archivist nominated by the president, confirmed by the Senate." });
  ind({ id: "fcc", name: "FCC", since: 1934, short: "Federal Communications Commission: regulates radio, TV, wire, satellite and cable communications.", chosen: "Five commissioners, no more than three from one party; 5-year terms." });
  ind({ id: "sec", name: "SEC", since: 1934, short: "Securities and Exchange Commission: regulates the stock market and protects investors.", chosen: "Five commissioners, no more than three from one party; 5-year terms." });
  ind({ id: "nlrb", name: "NLRB", since: 1935, short: "National Labor Relations Board: protects workers' rights to organize unions and bargain collectively.", chosen: "Five board members; 5-year terms." });
  ind({ id: "ssa", name: "Social Security Administration", since: 1935, short: "Pays retirement, disability and survivor benefits.", chosen: "Commissioner nominated by the president, confirmed by the Senate; 6-year term (independent agency again since 1995).", history: [[1935, "Social Security Board created."], [1946, "Becomes the Social Security Administration."], [1995, "Made independent of HHS."]] });
  ind({ id: "aec", name: "Atomic Energy Commission", since: 1946, until: 1975, short: "Controlled nuclear weapons and civilian nuclear power until split into the NRC and agencies that became the Department of Energy.", chosen: "Five commissioners." });
  ind({ id: "cia", name: "CIA", since: 1947, short: "Central Intelligence Agency: gathers and analyzes foreign intelligence and conducts covert action.", chosen: "Director nominated by the president, confirmed by the Senate." });
  ind({ id: "gsa", name: "General Services Administration", since: 1949, short: "Manages federal buildings, purchasing and technology services.", chosen: "Administrator nominated by the president, confirmed by the Senate." });
  ind({ id: "sba", name: "Small Business Administration", since: 1953, short: "Helps small businesses with loans and counseling.", chosen: "Administrator nominated by the president, confirmed by the Senate." });
  ind({ id: "nasa", name: "NASA", since: 1958, short: "National Aeronautics and Space Administration: civilian space exploration and aeronautics research.", chosen: "Administrator nominated by the president, confirmed by the Senate.", link: { t: "nasa.gov", u: "https://www.nasa.gov/" } });
  ind({ id: "peace-corps", name: "Peace Corps", since: 1961, short: "Sends American volunteers to work in communities abroad.", chosen: "Director nominated by the president, confirmed by the Senate." });
  ind({ id: "epa", name: "EPA", since: 1970, short: "Environmental Protection Agency: enforces clean air, clean water and other environmental laws.", chosen: "Administrator nominated by the president, confirmed by the Senate.", link: { t: "epa.gov", u: "https://www.epa.gov/" } });
  ind({ id: "usps", name: "U.S. Postal Service", since: 1971, short: "Independent government corporation that delivers the mail; replaced the Post Office Department.", chosen: "Board of Governors (nominated by the president, confirmed by the Senate) appoints the Postmaster General." });
  ind({ id: "nrc", name: "Nuclear Regulatory Commission", since: 1975, short: "Licenses and regulates civilian nuclear power plants and materials.", chosen: "Five commissioners; 5-year terms." });
  ind({ id: "fec", name: "FEC", since: 1975, short: "Federal Election Commission: enforces campaign finance laws.", chosen: "Six commissioners, no more than three from one party; 6-year terms." });
  ind({ id: "fema-independent", name: "FEMA (independent)", since: 1979, until: 2003, short: "Federal Emergency Management Agency was independent until it moved into Homeland Security in 2003.", chosen: "Director nominated by the president, confirmed by the Senate." });
  ind({ id: "odni", name: "Director of National Intelligence", since: 2004, short: "Oversees and coordinates all 18 U.S. intelligence agencies (created after 9/11).", chosen: "Nominated by the president, confirmed by the Senate." });
  ind({ id: "cfpb", name: "CFPB", since: 2010, short: "Consumer Financial Protection Bureau: protects consumers from unfair loans, credit cards and banking practices. Located in the Federal Reserve but independent.", chosen: "Single director nominated by the president, confirmed by the Senate; removable by the president at will (Seila Law v. CFPB, 2020)." });

  // ================= JUDICIAL =================
  add({
    id: "no-judiciary", name: "No national court system", ghost: true, level: "federal", branch: "judicial", since: 1781, until: 1789, method: "na",
    short: "Under the Articles, state courts decided almost all cases; Congress itself handled disputes between states.",
    role: "The only national court was a special Court of Appeals in Cases of Capture for disputes over ships seized at sea. There was no way to make states obey national treaties or laws, which Article III and the Supremacy Clause were designed to fix.",
  });
  add({
    id: "court-capture", name: "Court of Appeals in Cases of Capture", level: "federal", branch: "judicial", since: 1781, until: 1789, method: "appointed",
    short: "The only national court (1780–1787): heard appeals over ships captured during the Revolutionary War.",
    chosen: "Three judges elected by Congress.",
  });

  add({
    id: "supreme-court", name: "Supreme Court", level: "federal", branch: "judicial", parent: "constitution", since: 1789, method: "consent", pos: "Supreme Court Justice",
    short: "The highest court: final word on federal law and the Constitution.",
    role: "Article III creates “one supreme Court.” The Court hears appeals from federal courts and from state supreme courts on federal questions. Since Marbury v. Madison (1803) it has exercised judicial review, the power to strike down laws and government actions that violate the Constitution. It chooses its own cases: it receives about 4,000 petitions a year and hears roughly 60.",
    powers: [
      "Judicial review: declare laws and executive actions unconstitutional",
      "Interpret federal laws and treaties",
      "Hear appeals (appellate jurisdiction), mostly by granting a writ of certiorari (four justices must agree: the “rule of four”)",
      "Original jurisdiction in cases between states and those involving ambassadors",
      "The Chief Justice presides over the Senate trial of an impeached president",
    ],
    chosen: "Justices are nominated by the president and confirmed by a majority of the Senate (no filibuster on Supreme Court nominations since 2017).",
    term: "Life (“during good Behaviour”); can be removed only by impeachment and conviction. Salaries cannot be cut while in office.",
    quals: "None in the Constitution. Every justice has been a lawyer, and most served as judges first.",
    size: (y) => { const j = S.justices(y); return j ? `${j.n} seats (Chief Justice + ${j.n - 1} associate justices), set by Congress in the ${j.law}` : ""; },
    history: [
      [1790, "First meets in New York; John Jay is the first Chief Justice."],
      [1803, "Marbury v. Madison establishes judicial review."],
      [1819, "McCulloch v. Maryland: Congress has implied powers; states cannot tax federal institutions."],
      [1857, "Dred Scott v. Sandford denies citizenship to Black Americans (overturned by the 14th Amendment)."],
      [1869, "Size fixed at nine."],
      [1925, "Judiciary Act gives the Court control over most of its docket (certiorari)."],
      [1935, "Moves into its own building (it had met in the Capitol)."],
      [1937, "Franklin Roosevelt's plan to add justices (“court packing”) fails in Congress."],
      [1954, "Brown v. Board of Education ends legal school segregation."],
      [1981, "Sandra Day O'Connor becomes the first woman justice."],
    ],
    cite: "Article III",
    link: { t: "supremecourt.gov", u: "https://www.supremecourt.gov/" },
  });

  add({
    id: "courts-of-appeals", name: "U.S. Courts of Appeals", level: "federal", branch: "judicial", parent: "supreme-court", since: 1891, method: "consent", pos: "Federal Appeals Court Judge",
    short: "13 appellate courts (“circuit courts”) that review decisions of the district courts.",
    role: "Twelve regional circuits (including the D.C. Circuit) hear appeals from district courts in their region, and the Federal Circuit hears appeals in nationwide specialized cases such as patents and claims against the government. Cases are usually decided by three-judge panels. Because the Supreme Court takes so few cases, these courts are the final word in most federal appeals.",
    powers: ["Review district court decisions for legal errors", "Review decisions of many federal agencies", "Rehear important cases “en banc” with all the circuit's judges"],
    chosen: "Judges are nominated by the president and confirmed by the Senate.",
    term: "Life (“during good Behaviour”)",
    size: (y) => (y >= 1982 ? "13 courts; 179 authorized judgeships" : y >= 1981 ? "12 courts (11 numbered circuits + D.C.)" : y >= 1929 ? "11 courts (10 numbered circuits + D.C.)" : "9 regional circuit courts of appeals (+ D.C. court of appeals)"),
    history: [[1789, "No separate appeals courts: Supreme Court justices “ride circuit” to hear cases with district judges."], [1891, "Evarts Act creates nine circuit courts of appeals."], [1929, "Tenth Circuit created."], [1948, "Renamed “courts of appeals.”"], [1981, "Eleventh Circuit split from the Fifth."], [1982, "Federal Circuit created."]],
    cite: "Article III, Section 1",
    link: { t: "About the federal courts (uscourts.gov)", u: "https://www.uscourts.gov/about-federal-courts" },
  });

  add({
    id: "district-courts", name: "U.S. District Courts", level: "federal", branch: "judicial", parent: "courts-of-appeals", since: 1789, method: "consent", pos: "Federal District Judge",
    short: "94 federal trial courts, where federal cases begin, with juries, witnesses and evidence.",
    role: "Every state has at least one judicial district. District courts try federal crimes and civil cases involving federal law, the U.S. government, or citizens of different states with more than $75,000 at stake. Bankruptcy courts are units of the district courts.",
    powers: ["Hold trials in federal criminal and civil cases", "Decide facts (with juries) and apply the law", "Review some agency actions"],
    chosen: "District judges are nominated by the president and confirmed by the Senate; by custom, home-state senators are consulted (the “blue slip”). Magistrate judges are appointed by the district judges for 8-year terms; bankruptcy judges by the courts of appeals for 14-year terms.",
    term: "Life (“during good Behaviour”) for district judges",
    size: (y) => (y >= 1980 ? "94 judicial districts (including D.C., Puerto Rico, Guam, the Virgin Islands and the Northern Mariana Islands); about 677 authorized district judgeships" : y === 1789 ? "13 district courts" : "One or more districts per state, growing as states joined"),
    history: [[1789, "Judiciary Act of 1789 creates 13 district courts and 3 circuit (trial) courts."], [1911, "Old circuit trial courts abolished; district courts become the only general federal trial courts."], [1978, "Bankruptcy Reform Act creates bankruptcy courts."]],
    cite: "Article III, Section 1; Judiciary Act of 1789",
  });

  add({
    id: "special-courts", name: "Specialized federal courts", level: "federal", branch: "judicial", parent: "courts-of-appeals", since: 1855, method: "consent",
    short: "Courts that hear only certain kinds of cases. Some are Article III courts (life tenure); others are “Article I” courts created by Congress with fixed terms.",
    role: "Article I (legislative) courts are created under Congress's powers and their judges serve fixed terms. Their decisions can be appealed into the Article III system.",
  });
  const sc = (o) => add(Object.assign({ chip: true, parent: "special-courts", level: "federal", branch: "judicial", method: "consent" }, o));
  sc({ id: "court-federal-claims", name: "Court of Federal Claims", since: 1855, names: [{ to: 1982, name: "Court of Claims" }, { from: 1982, to: 1992, name: "U.S. Claims Court" }, { from: 1992, name: "Court of Federal Claims" }],
    short: "Hears money claims against the U.S. government (contracts, takings, tax refunds). Article I court since 1982.", chosen: "Judges nominated by the president, confirmed by the Senate; 15-year terms." });
  sc({ id: "court-intl-trade", name: "Court of International Trade", since: 1926, names: [{ to: 1980, name: "U.S. Customs Court" }, { from: 1980, name: "Court of International Trade" }],
    short: "Article III court that hears cases about tariffs and trade laws.", chosen: "Judges nominated by the president, confirmed by the Senate; life tenure." });
  sc({ id: "tax-court", name: "U.S. Tax Court", since: 1924, names: [{ to: 1942, name: "Board of Tax Appeals" }, { from: 1942, name: "U.S. Tax Court" }],
    short: "Hears disputes between taxpayers and the IRS. Article I court since 1969.", chosen: "Judges nominated by the president, confirmed by the Senate; 15-year terms." });
  sc({ id: "caaf", name: "Court of Appeals for the Armed Forces", since: 1951, names: [{ to: 1994, name: "Court of Military Appeals" }, { from: 1994, name: "Court of Appeals for the Armed Forces" }],
    short: "Highest military appeals court; reviews courts-martial. Five civilian judges.", chosen: "Judges nominated by the president, confirmed by the Senate; 15-year terms." });
  sc({ id: "cavc", name: "Court of Appeals for Veterans Claims", since: 1988, short: "Reviews decisions denying veterans' benefits.", chosen: "Judges nominated by the president, confirmed by the Senate; 15-year terms." });
  sc({ id: "fisc", name: "Foreign Intelligence Surveillance Court", since: 1978, method: "appointed", short: "Reviews government requests for surveillance warrants in national-security cases, in secret.", chosen: "11 district judges designated by the Chief Justice for 7-year terms." });

  add({
    id: "judicial-agencies", name: "Judicial branch agencies", level: "federal", branch: "judicial", parent: "supreme-court", since: 1922, method: "appointed",
    short: "Bodies that run, study and set policy for the federal courts.",
    role: "The judicial branch governs itself through these agencies instead of relying on the executive branch.",
  });
  const ja = (o) => add(Object.assign({ chip: true, parent: "judicial-agencies", level: "federal", branch: "judicial", method: "appointed" }, o));
  ja({ id: "judicial-conference", name: "Judicial Conference of the U.S.", since: 1922, method: "internal", short: "National policy-making body for the federal courts, chaired by the Chief Justice.", chosen: "Chief Justice, the chief judge of each court of appeals, a district judge from each regional circuit, and the chief judge of the Court of International Trade." });
  ja({ id: "ao", name: "Administrative Office of the U.S. Courts", since: 1939, short: "Handles budgets, staff and services for the courts.", chosen: "Director appointed by the Chief Justice after consulting the Judicial Conference." });
  ja({ id: "fjc", name: "Federal Judicial Center", since: 1967, short: "Research and education agency for federal judges.", chosen: "Director appointed by the FJC's board, chaired by the Chief Justice." });
  ja({ id: "ussc", name: "U.S. Sentencing Commission", since: 1984, method: "consent", short: "Writes the federal sentencing guidelines.", chosen: "Seven voting members nominated by the president and confirmed by the Senate (at least 3 must be federal judges; no more than 4 from one party); 6-year terms." });
})();
