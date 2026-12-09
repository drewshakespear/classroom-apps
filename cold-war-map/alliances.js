// Cold War alliances and blocs, with each member's join and leave dates.
// Members: [gwcode, "YYYY-MM" joined, "YYYY-MM" left (or null), note]. Dates are the first month
// of membership and the last month of membership. Codes match borders.js / alignment.js.
// "kind": military alliance, economic bloc or political movement.
window.CW_ALLIANCES = [
  {
    id: "nato", name: "NATO", full: "North Atlantic Treaty Organization", side: "W", kind: "Military alliance",
    start: "1949-04", end: null, color: "#1f4e9c", darkColor: "#7fb0ff",
    about: "Founded April 4, 1949, in Washington. Article 5: an armed attack against one member is an attack against all. Its first Secretary General said its purpose was to keep 'the Soviets out, the Americans in, and the Germans down.' NATO outlived the Cold War and expanded east in 1999.",
    members: [
      [2, "1949-04", null, "Founding member."], [20, "1949-04", null, "Founding member."], [200, "1949-04", null, "Founding member."],
      [220, "1949-04", null, "Founding member. Left NATO's integrated military command in 1966 (U.S. bases were closed) but stayed in the alliance."],
      [211, "1949-04", null, "Founding member."], [210, "1949-04", null, "Founding member."], [212, "1949-04", null, "Founding member."],
      [390, "1949-04", null, "Founding member."], [385, "1949-04", null, "Founding member."], [395, "1949-04", null, "Founding member (no armed forces of its own)."],
      [325, "1949-04", null, "Founding member."], [235, "1949-04", null, "Founding member."],
      [615, "1949-04", "1962-06", "As French departments, northern Algeria was covered by the treaty until independence in 1962."],
      [3901, "1949-04", null, "Covered as part of Denmark; site of the U.S. Thule Air Base."],
      [3, "1949-04", "1959-01", "Covered as U.S. territory in North America (became a state in 1959)."],
      [350, "1952-02", null, "Joined 1952. Left the military command 1974–80 in protest at Turkey's invasion of Cyprus."],
      [640, "1952-02", null, "Joined 1952."], [260, "1955-05", null, "West Germany joined May 1955 (which triggered the Warsaw Pact). Reunified Germany stayed in NATO."],
      [230, "1982-05", null, "Joined 1982, after its transition to democracy."],
      [290, "1999-03", null, "Joined March 1999, the first former Warsaw Pact members to join."], [310, "1999-03", null, "Joined March 1999."], [316, "1999-03", null, "Joined March 1999."],
    ],
  },
  {
    id: "warsaw", name: "Warsaw Pact", full: "Warsaw Treaty Organization (Treaty of Friendship, Co-operation and Mutual Assistance)", side: "E", kind: "Military alliance",
    start: "1955-05", end: "1991-06", color: "#9c1f1f", darkColor: "#ff8a80",
    about: "Signed May 14, 1955, in Warsaw, nine days after West Germany joined NATO. Its troops were commanded by Soviet officers. Its only major military action was against one of its own members: the invasion of Czechoslovakia in 1968. Dissolved July 1, 1991.",
    members: [
      [365, "1955-05", "1991-06", "Founding member and leader."], [290, "1955-05", "1991-06", "Founding member."], [315, "1955-05", "1991-06", "Founding member."],
      [310, "1955-05", "1991-06", "Founding member. Imre Nagy announced Hungary's withdrawal on November 1, 1956; Soviet troops crushed the revolution three days later."],
      [360, "1955-05", "1991-06", "Founding member. Refused to join the 1968 invasion of Czechoslovakia."], [355, "1955-05", "1991-06", "Founding member."],
      [339, "1955-05", "1968-09", "Founding member. Stopped taking part after the Soviet–Albanian split (1961); formally withdrew in September 1968."],
      [265, "1956-01", "1990-09", "East Germany joined the military command in January 1956; left when Germany reunified (October 1990)."],
    ],
  },
  {
    id: "seato", name: "SEATO", full: "Southeast Asia Treaty Organization (Manila Pact)", side: "W", kind: "Military alliance",
    start: "1955-02", end: "1977-06", color: "#0b7a75", darkColor: "#5fd4cc",
    about: "Signed in Manila in September 1954, after the French defeat in Indochina, to contain communism in Southeast Asia. Only two members were in Southeast Asia. A protocol extended its protection to South Vietnam, Laos and Cambodia, which was used to justify U.S. involvement in Vietnam. Dissolved June 30, 1977.",
    members: [
      [2, "1955-02", "1977-06", ""], [200, "1955-02", "1977-06", ""], [220, "1955-02", "1977-06", "Stopped taking an active part from the late 1960s."], [900, "1955-02", "1977-06", ""],
      [920, "1955-02", "1977-06", ""], [840, "1955-02", "1977-06", ""], [800, "1955-02", "1977-06", "SEATO headquarters was in Bangkok."],
      [770, "1955-02", "1972-11", "Left in November 1972, after SEATO did not help it in the 1971 war with India."],
    ],
  },
  {
    id: "cento", name: "Baghdad Pact / CENTO", full: "Baghdad Pact (1955), renamed Central Treaty Organization (1959)", side: "W", kind: "Military alliance",
    start: "1955-02", end: "1979-09", color: "#7a4b00", darkColor: "#f0b35a",
    about: "Linked NATO's Turkey to SEATO's Pakistan to form a 'northern tier' of countries blocking Soviet expansion into the Middle East. The U.S. helped create it but joined only as an associate. Renamed CENTO after Iraq left in 1959; collapsed after the Iranian Revolution and was dissolved in 1979.",
    members: [
      [640, "1955-02", "1979-09", "Founding member."], [645, "1955-02", "1959-03", "Founding member; withdrew after the 1958 revolution."], [200, "1955-04", "1979-09", ""],
      [770, "1955-09", "1979-03", "Withdrew in March 1979."], [630, "1955-11", "1979-03", "Withdrew after the Islamic Revolution (March 1979)."],
      [2, "1958-03", "1979-09", "Associate member: joined its military committee but never formally joined."],
    ],
  },
  {
    id: "anzus", name: "ANZUS", full: "Australia, New Zealand, United States Security Treaty", side: "W", kind: "Military alliance",
    start: "1952-04", end: null, color: "#5b3f8f", darkColor: "#c3a6f5",
    about: "Signed in San Francisco in September 1951 (in force April 1952) to protect the Pacific. In 1986 the U.S. suspended its obligations to New Zealand after New Zealand banned nuclear-armed and nuclear-powered ships from its ports.",
    members: [[900, "1952-04", null, ""], [2, "1952-04", null, ""], [920, "1952-04", "1986-07", "The U.S. suspended its obligations to New Zealand in August 1986 over New Zealand's nuclear-free policy."]],
  },
  {
    id: "rio", name: "Rio Pact", full: "Inter-American Treaty of Reciprocal Assistance (Rio Treaty)", side: "W", kind: "Military alliance",
    start: "1948-12", end: null, color: "#2d7d2d", darkColor: "#8fdc8f",
    about: "Signed in Rio de Janeiro in 1947, before NATO: an attack on one American state is an attack on all. With the Organization of American States (1948), it was the base of U.S. leadership in the Western Hemisphere. Cuba was excluded from the inter-American system in 1962.",
    members: [2, 160, 145, 140, 155, 100, 94, 42, 130, 92, 90, 41, 91, 70, 93, 95, 150, 135, 165, 101].map((g) => [g, "1948-12", null, ""])
      .concat([[40, "1948-12", "1961-12", "Castro's Cuba was excluded from the inter-American system in January 1962."], [52, "1967-11", null, "Joined 1967."], [31, "1982-11", null, "Joined 1982."]]),
  },
  {
    id: "brussels", name: "Brussels Pact / WEU", full: "Treaty of Brussels (1948), Western European Union from 1954", side: "W", kind: "Military alliance",
    start: "1948-03", end: null, color: "#3e6d8e", darkColor: "#8ec5ea",
    about: "Signed March 17, 1948, weeks after the communist coup in Czechoslovakia: a Western European mutual-defense pact and a step toward NATO. In 1954 it became the Western European Union and added West Germany and Italy.",
    members: [[200, "1948-03", null, ""], [220, "1948-03", null, ""], [211, "1948-03", null, ""], [210, "1948-03", null, ""], [212, "1948-03", null, ""],
      [260, "1955-05", null, "Joined 1955."], [325, "1955-05", null, "Joined 1955."], [235, "1990-03", null, "Joined 1990."], [230, "1990-03", null, "Joined 1990."], [350, "1995-01", null, "Joined 1995."]],
  },
  {
    id: "usasia", name: "U.S. Pacific treaties", full: "U.S. bilateral defense treaties in Asia ('hub and spokes')", side: "W", kind: "Military alliance",
    start: "1951-08", end: null, color: "#16609c", darkColor: "#7cc0f5",
    about: "Instead of one big alliance like NATO, the U.S. signed separate defense treaties with key Asian allies, each a 'spoke' connected to the American 'hub'. They let the U.S. keep bases and troops in Japan, South Korea and the Philippines.",
    members: [[840, "1951-08", null, "Mutual Defense Treaty (August 1951)."], [740, "1952-04", null, "Security Treaty (1951, in force 1952); revised in 1960."],
      [732, "1953-10", null, "Mutual Defense Treaty after the Korean War armistice (1953)."], [713, "1955-03", "1979-12", "Sino-American Mutual Defense Treaty (1954); ended after the U.S. recognized the People's Republic of China."]],
  },
  {
    id: "comecon", name: "COMECON", full: "Council for Mutual Economic Assistance", side: "E", kind: "Economic bloc",
    start: "1949-01", end: "1991-06", color: "#a3361c", darkColor: "#ff9e80",
    about: "The Soviet bloc's economic organization, created in January 1949 as Stalin's answer to the Marshall Plan. It organized trade and planning between communist economies. Dissolved June 28, 1991.",
    members: [[365, "1949-01", "1991-06", ""], [290, "1949-01", "1991-06", ""], [315, "1949-01", "1991-06", ""], [310, "1949-01", "1991-06", ""], [360, "1949-01", "1991-06", ""],
      [355, "1949-01", "1991-06", ""], [339, "1949-02", "1961-12", "Stopped taking part after the Soviet–Albanian split."], [265, "1950-09", "1990-09", ""],
      [712, "1962-06", "1991-06", ""], [40, "1972-07", "1991-06", ""], [816, "1978-06", "1991-06", ""]],
  },
  {
    id: "sinosoviet", name: "Sino-Soviet alliance", full: "Sino-Soviet Treaty of Friendship, Alliance and Mutual Assistance", side: "E", kind: "Military alliance",
    start: "1950-02", end: "1980-04", color: "#b0272f", darkColor: "#ff8f96",
    about: "Signed by Mao and Stalin in Moscow, February 14, 1950. Soviet loans and thousands of advisers helped China industrialize. After the Sino-Soviet split (from 1960) the treaty was dead in practice, and China let it expire in 1980.",
    members: [[365, "1950-02", "1980-04", ""], [710, "1950-02", "1980-04", "From 1960 the two communist giants were bitter rivals, clashing on their border in 1969."]],
  },
  {
    id: "sovfriend", name: "Soviet friendship treaties", full: "Soviet treaties of friendship and cooperation with Third World states", side: "E", kind: "Political-military treaties",
    start: "1971-05", end: "1991-12", color: "#c2185b", darkColor: "#ff80ab",
    about: "In the 1970s and 1980s the USSR signed friendship treaties with newly independent or revolutionary states, promising cooperation, weapons and advisers. They show how the Cold War spread to Africa, the Middle East and Asia. All ended when the USSR collapsed.",
    members: [[651, "1971-05", "1976-03", "Egypt: abrogated by Sadat in 1976."], [750, "1971-08", "1991-12", "India: signed just before the 1971 war with Pakistan."],
      [645, "1972-04", "1991-12", "Iraq."], [520, "1974-07", "1977-11", "Somalia: cancelled when the USSR backed Ethiopia."], [540, "1976-10", "1991-12", "Angola."],
      [541, "1977-03", "1991-12", "Mozambique."], [816, "1978-11", "1991-12", "Vietnam: weeks before it invaded Cambodia."], [530, "1978-11", "1991-12", "Ethiopia."],
      [700, "1978-12", "1991-12", "Afghanistan: used to justify the Soviet invasion a year later."], [680, "1979-10", "1990-05", "South Yemen."],
      [652, "1980-10", "1991-12", "Syria."], [484, "1981-05", "1991-12", "Congo (Brazzaville)."]],
  },
  {
    id: "nam", name: "Non-Aligned Movement", full: "Non-Aligned Movement (founded in Belgrade, 1961)", side: "N", kind: "Political movement",
    start: "1961-09", end: null, color: "#6b6b6b", darkColor: "#d0d0d0",
    about: "Founded at the Belgrade Conference in September 1961 by Tito (Yugoslavia), Nehru (India), Nasser (Egypt), Sukarno (Indonesia) and Nkrumah (Ghana), building on the 1955 Bandung Conference. Members refused to join either bloc. It grew to over 100 members; this map shows the 1961 founders plus major later members.",
    members: [700, 651, 775, 811, 780, 490, 40, 352, 530, 452, 438, 750, 850, 645, 660, 432, 600, 790, 670, 520, 625, 616, 678, 345].map((g) => [g, "1961-09", null, "Founding member (Belgrade, 1961)."])
      .concat([[615, "1962-07", null, "Its provisional government attended in 1961; joined on independence."], [652, "1964-10", null, "Joined 1964."], [663, "1964-10", null, "Joined 1964."],
        [690, "1964-10", null, "Joined 1964."], [620, "1964-10", null, "Joined 1964."], [475, "1964-10", null, "Joined 1964."], [500, "1964-10", null, "Joined 1964."],
        [501, "1964-10", null, "Joined 1964."], [510, "1964-10", null, "Joined 1964."], [551, "1964-10", null, "Joined 1964."], [812, "1964-10", null, "Joined 1964."],
        [820, "1970-09", null, "Joined 1970."], [830, "1970-09", null, "Joined 1970."], [110, "1970-09", null, "Joined 1970."], [51, "1970-09", null, "Joined 1970."],
        [771, "1973-09", null, "Joined 1973."], [135, "1973-09", null, "Joined 1973."], [160, "1973-09", "1991-09", "Joined 1973; left in 1991 to move closer to the U.S."],
        [816, "1976-08", null, "Vietnam joined 1976."], [540, "1976-08", null, "Joined 1976."], [541, "1976-08", null, "Joined 1976."],
        [630, "1979-09", null, "Joined after the Islamic Revolution."], [770, "1979-09", null, "Joined after leaving CENTO."], [93, "1979-09", null, "Sandinista Nicaragua joined 1979."],
        [552, "1980-04", null, "Joined on independence."], [560, "1994-05", null, "Joined after the end of apartheid."]]),
  },
  {
    id: "cst", name: "Collective Security Treaty", full: "CIS Collective Security Treaty (Tashkent, 1992)", side: "E", kind: "Military alliance",
    start: "1992-05", end: null, color: "#8e2442", darkColor: "#ff9ab8",
    about: "A legacy of the Soviet Union: in May 1992 Russia and several former Soviet republics signed a mutual-defense treaty in Tashkent. Three members left in 1999. It later became the Collective Security Treaty Organization (2002).",
    members: [[365, "1992-05", null, ""], [371, "1992-05", null, ""], [705, "1992-05", null, ""], [703, "1992-05", null, ""], [702, "1992-05", null, ""],
      [704, "1992-05", "1999-04", "Did not renew in 1999."], [373, "1993-09", "1999-04", "Did not renew in 1999."], [372, "1993-12", "1999-04", "Did not renew in 1999."], [370, "1993-12", null, ""]],
  },
];
