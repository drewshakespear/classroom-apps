/* Balance of Terror — content for the Cold War nuclear strategy simulation.
   Plain data only. Nothing here is collected from or sent about students. */
window.NUKE = (function () {
  "use strict";

  // ------------------------------------------------------------------
  // Key terms. First/second strike wording follows the class slides.
  // ------------------------------------------------------------------
  var TERMS = [
    { id: "deterrence", term: "Deterrence", core: false,
      def: "Preventing an attack by convincing the other side that it would cost them more than they could gain.",
      ex: "Deterrence needs three beliefs: (1) the aggressor knows which actions bring retaliation, (2) retaliation would cost more than they gain, and (3) if they avoid those actions, retaliation will not happen anyway." },
    { id: "asymmetry", term: "Nuclear asymmetry", core: true,
      def: "When one side's nuclear weapons, and its ability to deliver them, are far greater than the other side's.",
      ex: "1950s: the U.S. had far more bombs and hundreds of long-range bombers on bases ringing the USSR. The Soviets had the bomb (1949) but no reliable way to deliver it to the United States." },
    { id: "massive", term: "Massive Retaliation", core: false,
      def: "Eisenhower's 1953–54 strategy: depend on a great capacity to retaliate with nuclear weapons \"instantly, by means and at places of our own choosing.\"",
      ex: "Dulles (1954): \"a maximum deterrent at a bearable cost.\" It only worked while the U.S. was far ahead, and it was hard to believe for small conflicts." },
    { id: "parity", term: "Nuclear parity", core: true,
      def: "When two sides' nuclear capabilities are roughly equal: each can do comparable damage to the other.",
      ex: "The Soviets closed the gap through the 1960s (ICBMs, bombers, missile submarines). By about 1970 the two sides had rough parity, which the SALT I treaty (1972) recognized." },
    { id: "first", term: "First strike capability", core: true,
      def: "An offensive, preemptive strike aimed at completely disabling an opponent's strategic forces before they can be launched.",
      ex: "If one side can destroy the other's missiles on the ground, it has a reason to shoot first, and so does the side that fears being disarmed. First strike capability promotes instability." },
    { id: "second", term: "Second strike capability", core: true,
      def: "A defensive insurance policy ensuring that enough of a nation's nuclear forces survive a surprise attack to launch a devastating counterattack.",
      ex: "Hidden submarines and bombers on alert survive a surprise attack, so a first strike becomes futile and suicidal. Second strike capability promotes stability." },
    { id: "triad", term: "Nuclear triad", core: true,
      def: "Three ways to deliver nuclear weapons: by air (strategic bombers), land (ICBMs in silos) and sea (SLBMs on submarines).",
      ex: "No single surprise attack can destroy all three legs at once, so the triad guarantees a second strike. The U.S. completed its triad in 1960 when the first Polaris submarine went on patrol; the Soviets followed in the late 1960s." },
    { id: "mad", term: "Mutually Assured Destruction (MAD)", core: true,
      def: "When two countries each have the power to destroy the other even after being attacked first, so neither can win a nuclear war.",
      ex: "MAD needs rough parity plus a survivable second strike on both sides. Because attacking means your own destruction, neither side attacks." },
    { id: "credibility", term: "Credibility", core: false,
      def: "Whether the other side believes you will really carry out a threat.",
      ex: "A threat to start a nuclear war over a small conflict is hard to believe, which was the main weakness of Massive Retaliation." },
    { id: "counterforce", term: "Counterforce / countervalue", core: false,
      def: "Counterforce targets the enemy's weapons (silos, bomber bases). Countervalue targets what the enemy values most (cities and industry).",
      ex: "A first strike is counterforce: it tries to disarm. Retaliation under MAD is countervalue: it punishes." },
    { id: "flexible", term: "Flexible Response", core: false,
      def: "Kennedy's strategy (1961 on): be able to answer aggression across the whole spectrum, from conventional forces up to nuclear weapons, not only with an all-out nuclear attack.",
      ex: "Adopted because Massive Retaliation was neither credible nor flexible once the Soviets approached parity." },
    { id: "proxy", term: "Proxy war", core: false,
      def: "A conflict where two powers do not fight each other directly but support other countries or groups as substitutes.",
      ex: "Nuclear deterrence pushed the superpowers to compete in places like Korea, Vietnam and Afghanistan instead of fighting each other." }
  ];

  // ------------------------------------------------------------------
  // Deterrence game — the class point matrix (Prisoner's Dilemma, Cold War style)
  // ------------------------------------------------------------------
  var MOVES = {
    disarm:    { label: "DISARM",    short: "Disarm",    desc: "Focus on your economy and infrastructure." },
    arm:       { label: "ARM",       short: "Arm",       desc: "Launch an aggressive surprise attack to dominate." },
    retaliate: { label: "RETALIATE", short: "Retaliate", desc: "Keep your nuclear forces on high alert, ready to fire back if attacked, but peaceful otherwise." }
  };
  // key: "<A move>|<B move>" -> [A points, B points, title, text, gameOver]
  var MATRIX = {
    "disarm|disarm":       [3, 3, "Coexistence", "Both nations enjoy economic growth and safety.", false],
    "arm|disarm":          [5, -5, "Uncontested Victory", "One country aggressively dominates an unprotected nation.", false],
    "disarm|arm":          [-5, 5, "Uncontested Victory", "One country aggressively dominates an unprotected nation.", false],
    "arm|retaliate":       [-10, -10, "Mutually Assured Destruction (M.A.D.)", "One country tried a surprise attack, but the other successfully launched its weapons \"from the grave.\" Game over for both.", true],
    "retaliate|arm":       [-10, -10, "Mutually Assured Destruction (M.A.D.)", "One country tried a surprise attack, but the other successfully launched its weapons \"from the grave.\" Game over for both.", true],
    "retaliate|retaliate": [-1, -1, "The Cold War Standoff", "High tension and massive military maintenance costs, but peace is kept through deterrence.", false],
    "retaliate|disarm":    [-1, 3, "Asymmetric Alert", "One country spends resources on alert while the other builds its economy. Peace holds.", false],
    "disarm|retaliate":    [3, -1, "Asymmetric Alert", "One country spends resources on alert while the other builds its economy. Peace holds.", false],
    "arm|arm":             [-10, -10, "Pre-emptive Holocaust", "Both launched surprise attacks at the same time. Complete devastation. Game over for both.", true]
  };
  var SIGNALS = [
    { id: "retaliate", text: "\"If you attack us, we WILL retaliate.\"" },
    { id: "peace", text: "\"We want peace. We are focusing on our economy.\"" },
    { id: "nofirst", text: "\"We will never be the first to strike.\"" },
    { id: "mirror", text: "\"We will do whatever you do.\"" },
    { id: "silent", text: "(Say nothing.)" }
  ];
  var LEADERS = {
    cautious: { name: "The Cautious Leader", desc: "Keeps forces on alert almost every round and means it when they promise to retaliate." },
    opportunist: { name: "The Opportunist", desc: "Talks about peace, but strikes when your guard is down (after you disarm)." },
    mirror: { name: "The Mirror", desc: "Starts peacefully, then copies whatever you did last round." },
    wildcard: { name: "The Wildcard", desc: "Unpredictable. Their choices are close to random." }
  };
  var GAME_DEBRIEF = [
    "If your team chose RETALIATE and the other side played ARM, why did you actually have to go through with destroying the world (-10 for both) instead of just letting them win?",
    "During the signaling phase, did you believe the other country when they said they would RETALIATE? What makes a threat \"credible\" in international politics?",
    "Look at the RETALIATE / RETALIATE outcome (-1 each). Why do countries spend billions on nuclear weapons and delivery systems just to sit there and never use them?",
    "If the other country played DISARM several times in a row, did it tempt you to ARM, or did it make you feel safer?",
    "Imagine one country gets rid of all its nuclear weapons for moral reasons. Based on the point matrix, does that make the world safer, or does it invite an aggressor to take advantage?"
  ];

  // ------------------------------------------------------------------
  // Stockpiles. Approximate total warhead estimates (Norris & Kristensen,
  // Natural Resources Defense Council / Bulletin of the Atomic Scientists).
  // ------------------------------------------------------------------
  var US = [2, 9, 13, 50, 170, 299, 438, 841, 1169, 1703, 2422, 3692, 5543, 7345, 12298, 18638, 22229, 25540, 28133, 29463,
    31139, 31175, 31255, 29561, 27552, 26008, 25830, 26516, 27835, 28537, 27519, 25914, 25542, 24418, 24138, 24104, 23208,
    22886, 23305, 23459, 23368, 23317, 23575, 23205, 22217, 21392, 19008];
  var SU = [0, 0, 0, 0, 1, 5, 25, 50, 120, 150, 200, 426, 660, 869, 1060, 1605, 2471, 3322, 4238, 5221, 6129, 7089, 8339,
    9399, 10538, 11643, 13092, 14478, 15915, 17385, 19055, 21205, 23044, 25393, 27935, 30062, 32049, 33952, 35804, 37431,
    39197, 45000, 43000, 41000, 39000, 37000, 35000];
  var STOCKPILE = [];
  for (var y = 1945; y <= 1991; y++) STOCKPILE.push({ year: y, us: US[y - 1945], su: SU[y - 1945] });

  var ERAS = [
    { from: 1945, to: 1949, name: "U.S. monopoly", note: "Only the United States has the bomb." },
    { from: 1949, to: 1961, name: "Asymmetry", note: "The Soviets have the bomb but the U.S. is far ahead in weapons and delivery: the era of Massive Retaliation." },
    { from: 1961, to: 1970, name: "Soviets catch up", note: "ICBMs, missile submarines and a Soviet build-up close the gap. Kennedy adopts Flexible Response." },
    { from: 1970, to: 1991, name: "Rough parity: MAD", note: "Each side can destroy the other even after being hit first. Mutually Assured Destruction." }
  ];

  var MILESTONES = [
    { year: 1945, title: "Hiroshima and Nagasaki", text: "The United States uses atomic bombs against Japan in August 1945 and is the only nuclear power: a monopoly." },
    { year: 1949, title: "The Soviet Union goes nuclear", text: "The USSR tests its first atomic bomb in August 1949, ending the U.S. monopoly and starting the nuclear arms race. Nuclear proliferation has begun, but the Soviets have no reliable way to deliver a bomb to the United States." },
    { year: 1952, title: "Hydrogen bombs", text: "The U.S. tests the first hydrogen (thermonuclear) bomb in 1952; the Soviets test their own in 1953. These weapons are hundreds of times more powerful than the Hiroshima bomb." },
    { year: 1954, title: "Massive Retaliation", text: "Eisenhower's \"New Look\" (1953) and Dulles's January 1954 speech make Massive Retaliation official policy. It relies on U.S. superiority: nuclear asymmetry." },
    { year: 1955, title: "Long-range bombers", text: "The B-52 enters service. The U.S. fears a \"bomber gap\" after Soviet air shows, but in reality the U.S. keeps a large lead in long-range bombers." },
    { year: 1957, title: "Sputnik and the first ICBM", text: "The Soviet R-7, the first intercontinental ballistic missile, is tested in August 1957 and launches Sputnik in October. For the first time a warhead could reach the United States in about 30 minutes." },
    { year: 1959, title: "U.S. ICBMs on alert", text: "The first U.S. Atlas ICBMs go on alert. Early ICBMs were liquid-fueled, sat in the open and took a long time to prepare: tempting targets for a first strike." },
    { year: 1960, title: "The U.S. triad is complete", text: "USS George Washington begins the first Polaris missile-submarine patrol in November 1960. With bombers, ICBMs and SLBMs, the U.S. now has a nuclear triad and a secure second strike." },
    { year: 1961, title: "Flexible Response", text: "President Kennedy replaces Massive Retaliation with Flexible Response. Spy satellites show the feared \"missile gap\" actually favored the U.S." },
    { year: 1962, title: "Cuban Missile Crisis", text: "In October 1962 the superpowers come closer to nuclear war than ever. The U.S. has roughly 27,000 warheads to the Soviets' 3,300, but even a few Soviet weapons reaching U.S. cities would be a catastrophe." },
    { year: 1968, title: "Soviet missile submarines and ICBMs", text: "Soviet Yankee-class missile submarines enter service and the Soviet ICBM force grows quickly. The Soviets build their own survivable second strike." },
    { year: 1970, title: "MIRVs", text: "Minuteman III carries several warheads on one missile (MIRV). One missile can now threaten several enemy silos, which makes first strikes more tempting again." },
    { year: 1972, title: "SALT I and the ABM Treaty", text: "The superpowers sign treaties that accept rough parity and strictly limit missile defenses, so each side's second strike stays secure. MAD becomes the foundation of arms control." },
    { year: 1978, title: "The Soviets pass the U.S. in warheads", text: "Around 1978 the Soviet stockpile becomes larger than the U.S. stockpile, though both sides already had far more than enough to destroy each other." },
    { year: 1983, title: "False alarm and Able Archer", text: "In September a Soviet early-warning satellite falsely reports U.S. missile launches; in November a NATO exercise (Able Archer 83) alarms Soviet leaders. Close calls show MAD's vulnerability to accidents and miscalculation." },
    { year: 1986, title: "The peak", text: "Total world stockpiles peak at roughly 70,000 warheads." },
    { year: 1987, title: "INF Treaty", text: "Reagan and Gorbachev eliminate a whole class of intermediate-range missiles, the first treaty to actually reduce nuclear arsenals." },
    { year: 1991, title: "START I and the end of the USSR", text: "START I cuts long-range forces, and the Soviet Union dissolves in December 1991. The Cold War ends without the two superpowers ever fighting each other directly." }
  ];

  // ------------------------------------------------------------------
  // Massive Retaliation crises (play as Eisenhower's National Security Council)
  // Effects: cred (credibility), risk (risk of nuclear war), cost (defense spending index)
  // ------------------------------------------------------------------
  var CRISES = [
    {
      id: "korea", year: 1953, title: "Korea: stalemate at the truce talks",
      us: 1169, su: 120, reach: "Soviet bombers could reach the U.S. only on one-way missions.",
      setup: "President Eisenhower takes office promising to end the Korean War. Truce talks have dragged on for almost two years while soldiers die along a frozen front line. China and North Korea refuse to give ground on prisoners of war.",
      question: "How do you push the other side to sign an armistice?",
      options: [
        { id: "threat", label: "Quietly let China know the U.S. may use atomic weapons if the talks fail.", tag: "Nuclear threat",
          fx: { cred: 10, risk: 8, cost: 0 },
          result: "The message is passed through diplomats. Because the U.S. is so far ahead (nuclear asymmetry), China and the Soviets have to take it seriously." },
        { id: "offensive", label: "Send more troops and launch a new ground offensive.", tag: "Conventional",
          fx: { cred: 4, risk: 3, cost: 12 },
          result: "A big new offensive is very expensive and costs many lives, and the front barely moves. This is exactly the kind of costly \"local defense\" Eisenhower wants to avoid." },
        { id: "wait", label: "Keep negotiating and accept the stalemate for now.", tag: "Diplomacy",
          fx: { cred: -4, risk: 0, cost: 4 },
          result: "Talks continue slowly. Some advisers worry the Communists think the U.S. has no will to escalate." }
      ],
      history: "Eisenhower's team signaled that the U.S. might widen the war, possibly with atomic weapons. The armistice was signed on July 27, 1953. Historians still debate how much the threat mattered: Stalin's death in March 1953 also made the Communist side more willing to deal."
    },
    {
      id: "newlook", year: 1953, title: "The \"New Look\": how to pay for security",
      us: 1169, su: 120, reach: "Soviet bombers could reach the U.S. only on one-way missions.",
      setup: "Eisenhower believes huge military budgets could wreck the U.S. economy over a long Cold War. Keeping large armies ready to fight anywhere in the world is extremely expensive. Nuclear weapons cost far less per unit of destruction.",
      question: "What should U.S. defense strategy rely on?",
      quote: { text: "We want, for ourselves and the other free nations, a maximum deterrent at a bearable cost… Local defenses must be reinforced by the further deterrent of massive retaliatory power.", by: "Secretary of State John Foster Dulles, January 1954" },
      options: [
        { id: "threat", label: "Rely mainly on nuclear bombers and the threat of massive retaliation (\"more bang for the buck\").", tag: "Massive Retaliation",
          fx: { cred: 8, risk: 6, cost: -10 },
          result: "Spending on the Army falls and the Air Force's Strategic Air Command grows. The threat works only as long as the U.S. stays far ahead." },
        { id: "balanced", label: "Keep a mix of strong conventional forces and nuclear weapons.", tag: "Balanced",
          fx: { cred: 4, risk: 0, cost: 8 },
          result: "Safer and more flexible, but expensive. (This is close to what Kennedy will choose in 1961: Flexible Response.)" },
        { id: "army", label: "Build huge conventional armies to defend every threatened country directly.", tag: "Conventional",
          fx: { cred: 2, risk: -2, cost: 18 },
          result: "Very costly. Dulles warned that emergency, local defense everywhere \"implies that the enemy has the initiative.\"" }
      ],
      history: "Eisenhower chose the New Look (NSC 162/2, October 1953). Dulles announced Massive Retaliation in January 1954. U.S. nuclear forces grew rapidly while the Army shrank. The strategy was possible because of nuclear asymmetry."
    },
    {
      id: "dienbienphu", year: 1954, title: "Indochina: the siege of Dien Bien Phu",
      us: 1703, su: 150, reach: "Soviet bombers could reach the U.S. only on one-way missions.",
      setup: "French troops are surrounded at Dien Bien Phu by Communist Viet Minh forces backed by China. France asks the U.S. for massive air strikes. Some U.S. planners even discuss using a few atomic bombs (\"Operation Vulture\").",
      question: "How do you respond?",
      options: [
        { id: "threat", label: "Warn that the U.S. will answer with massive retaliation unless the attack stops.", tag: "Nuclear threat", bluff: true,
          fx: { cred: 0, risk: 10, cost: 0 },
          result: "You issue the warning." },
        { id: "airstrikes", label: "Send U.S. bombers to strike the Viet Minh with conventional bombs.", tag: "Conventional",
          fx: { cred: 3, risk: 6, cost: 8 },
          result: "The U.S. is pulled into a land war in Asia only a year after Korea. Allies like Britain refuse to join." },
        { id: "proxy", label: "Stay out of the fighting directly, but send money, weapons and advisers to anti-Communist Vietnamese.", tag: "Proxy",
          fx: { cred: -2, risk: 1, cost: 5 },
          result: "No U.S. troops fight, but the U.S. becomes the main backer of the anti-Communist side: a proxy approach." }
      ],
      bluffNote: "The Viet Minh keep attacking. They are betting that the U.S. will not start a nuclear war over a remote valley in Vietnam.",
      history: "Eisenhower refused to intervene without Congress and Britain. Dien Bien Phu fell on May 7, 1954. The Geneva Accords divided Vietnam, and the U.S. began backing South Vietnam with aid and advisers, the start of a long proxy struggle. A threat of massive retaliation was simply not believable for a local war like this."
    },
    {
      id: "taiwan", year: 1955, title: "The Taiwan Strait crisis",
      us: 2422, su: 200, reach: "The Soviets begin to show new long-range bombers, but in small numbers.",
      setup: "The People's Republic of China shells the islands of Quemoy and Matsu, held by the U.S. ally on Taiwan. Congress passes a resolution allowing the President to defend Taiwan.",
      question: "How do you deter a Chinese invasion?",
      options: [
        { id: "threat", label: "Say publicly that the U.S. could use nuclear weapons to defend Taiwan.", tag: "Nuclear threat",
          fx: { cred: 12, risk: 12, cost: 0 },
          result: "The threat is clear and public. China has no nuclear weapons, and the Soviets are far behind the U.S." },
        { id: "navy", label: "Send the Seventh Fleet to patrol the Taiwan Strait.", tag: "Conventional",
          fx: { cred: 6, risk: 4, cost: 6 },
          result: "The fleet is a strong conventional signal. China has to think hard about fighting the U.S. Navy." },
        { id: "stayout", label: "Stay out: these small islands are not worth a war.", tag: "Stay out",
          fx: { cred: -10, risk: -2, cost: 0 },
          result: "Allies in Asia wonder whether U.S. promises mean anything." }
      ],
      history: "In March 1955 Eisenhower said tactical nuclear weapons could be used \"just exactly as you would use a bullet.\" In April China offered to negotiate and the shelling stopped. With nuclear asymmetry, the threat looked believable. (A second Taiwan Strait crisis followed in 1958.)"
    },
    {
      id: "hungary", year: 1956, title: "Revolution in Hungary",
      us: 3692, su: 426, reach: "Soviet long-range bombers could now reach parts of the U.S.",
      setup: "Hungarians rise up against their Communist government and announce they will leave the Warsaw Pact. On November 4, Soviet tanks roll into Budapest. Rebels beg the West for help over the radio.",
      question: "What does the United States do?",
      options: [
        { id: "threat", label: "Threaten massive retaliation unless Soviet troops leave Hungary.", tag: "Nuclear threat", bluff: true,
          fx: { cred: 0, risk: 14, cost: 0 },
          result: "You issue the warning." },
        { id: "arms", label: "Secretly fly weapons to the Hungarian rebels.", tag: "Proxy",
          fx: { cred: 2, risk: 10, cost: 3 },
          result: "Inside the Soviet bloc, this risks a direct clash with Soviet forces, and the weapons arrive too late to change the outcome." },
        { id: "un", label: "Condemn the invasion at the United Nations and welcome Hungarian refugees.", tag: "Diplomacy",
          fx: { cred: -6, risk: 0, cost: 1 },
          result: "The uprising is crushed. The U.S. wins sympathy around the world, but it is clear the U.S. will not fight for Eastern Europe." }
      ],
      bluffNote: "The Soviets keep crushing the uprising. They are betting that the U.S. will not risk nuclear war inside the Soviet sphere.",
      history: "The U.S. did not intervene. It condemned the invasion and took in tens of thousands of Hungarian refugees. Hungary showed the limits of Massive Retaliation: everyone understood the U.S. would not start a nuclear war over Eastern Europe, so the threat could not deter this kind of aggression."
    },
    {
      id: "sputnik", year: 1957, title: "Sputnik: the asymmetry starts to end",
      us: 5543, su: 660, reach: "The Soviets test the R-7, the first ICBM: a warhead could reach the U.S. in about 30 minutes.",
      setup: "In October the Soviets launch Sputnik, the first satellite, on the same rocket as their new ICBM. Americans realize Soviet missiles may soon reach U.S. cities in minutes, and might destroy U.S. bombers on their bases in a surprise first strike.",
      question: "What is your top priority now?",
      options: [
        { id: "survive", label: "Make U.S. forces survivable: bombers on alert, dispersed bases, and new missile submarines (Polaris).", tag: "Second strike",
          fx: { cred: 10, risk: -4, cost: 12 },
          result: "If some U.S. forces will always survive a surprise attack, a Soviet first strike can never succeed. This is the start of the U.S. triad." },
        { id: "race", label: "Build as many bombers and missiles as possible, as fast as possible.", tag: "Arms race",
          fx: { cred: 6, risk: 6, cost: 16 },
          result: "Numbers grow fast, but missiles sitting in the open are still targets. The Soviets answer by building more too." },
        { id: "shelters", label: "Focus on civil defense: fallout shelters and evacuation plans.", tag: "Civil defense",
          fx: { cred: 0, risk: 0, cost: 8 },
          result: "Shelters might save some people, but they do not stop an attack or make one less likely." }
      ],
      history: "The U.S. sped up its ICBM programs (Atlas, then Minuteman), put part of its bomber force on 15-minute ground alert and rushed the Polaris submarine, which first sailed on patrol in November 1960. Sputnik also led to NASA and new spending on science education (1958)."
    },
    {
      id: "berlin", year: 1958, title: "Khrushchev's Berlin ultimatum",
      us: 7345, su: 869, reach: "Soviet ICBMs and bombers can now reach the U.S., though in small numbers.",
      setup: "West Berlin is a Western island deep inside Communist East Germany. In November 1958 Soviet leader Khrushchev demands the Western powers leave within six months, or he will hand control of the access routes to East Germany.",
      question: "How do you protect West Berlin?",
      options: [
        { id: "threat", label: "Announce that any move against Berlin will be met with massive nuclear retaliation.", tag: "Nuclear threat", bluff: true,
          fx: { cred: 0, risk: 18, cost: 0 },
          result: "You issue the warning." },
        { id: "firm", label: "Stay firm: keep troops in Berlin, refuse the deadline, and offer to talk.", tag: "Diplomacy",
          fx: { cred: 8, risk: 4, cost: 2 },
          result: "The Western allies stay put without making a nuclear threat, and keep the door open to negotiations." },
        { id: "leave", label: "Pull Western troops out of Berlin to avoid a war.", tag: "Retreat",
          fx: { cred: -20, risk: -4, cost: -2 },
          result: "West Berliners are abandoned and NATO allies doubt every U.S. promise. Deterrence is badly weakened." }
      ],
      bluffNote: "Khrushchev does not back down. He knows the Soviets can now hit U.S. cities too, and bets the U.S. will not trade New York for Berlin.",
      history: "Eisenhower stood firm, avoided threats of all-out war and agreed to talks. Khrushchev let the deadline pass and visited the U.S. in 1959. As the Soviets approached parity, threatening massive retaliation over Berlin looked more and more like threatening suicide. The crisis returned in 1961, when the Berlin Wall went up."
    }
  ];

  var MCNAMARA = {
    text: "The United States has developed its plans in order to permit a variety of strategic choices… For the kinds of conflicts we think most likely to arise in the NATO area, non-nuclear capabilities appear to be clearly the sort the Alliance would wish to use at the outset.",
    by: "Secretary of Defense Robert McNamara, NATO meeting in Athens, May 5, 1962"
  };
  var ORWELL = {
    text: "If, as seems to be the case, it is a rare and costly object as difficult to produce as a battleship, it is likelier to put an end to large-scale wars at the cost of prolonging indefinitely a \"peace that is no peace\".",
    by: "George Orwell, \"You and the Atom Bomb,\" October 1945"
  };

  // ------------------------------------------------------------------
  // How it all fits together: the chain (correct order)
  // ------------------------------------------------------------------
  var CHAIN = [
    { id: "c1", text: "1945–49: the U.S. has an atomic monopoly." },
    { id: "c2", text: "1949: the Soviets test an atomic bomb, starting the arms race." },
    { id: "c3", text: "1950s: nuclear ASYMMETRY. The U.S. is far ahead in weapons and in the bombers to deliver them." },
    { id: "c4", text: "Asymmetry makes MASSIVE RETALIATION possible: a U.S. FIRST STRIKE could wreck Soviet forces." },
    { id: "c5", text: "Soviet ICBMs (1957) and a huge build-up move the two sides toward PARITY." },
    { id: "c6", text: "With parity, each side fears a FIRST STRIKE that could destroy its weapons before launch." },
    { id: "c7", text: "Both sides build the NUCLEAR TRIAD: bombers (air), ICBMs (land), missile submarines (sea)." },
    { id: "c8", text: "The triad guarantees SECOND STRIKE capability: a surprise attack cannot stop retaliation." },
    { id: "c9", text: "MUTUALLY ASSURED DESTRUCTION: attacking means your own destruction, so neither side attacks." }
  ];

  var MATCH = ["asymmetry", "parity", "first", "second", "triad", "mad"];

  // ------------------------------------------------------------------
  // Self-checking questions
  // ------------------------------------------------------------------
  var QUIZ = [
    { q: "In 1955 the U.S. had thousands of bombs and hundreds of bombers on bases near the USSR, while Soviet bombers could barely reach America. This situation is called…",
      a: ["Nuclear parity", "Nuclear asymmetry", "Mutually Assured Destruction", "Flexible Response"], c: 1,
      why: "One side was far ahead in both weapons and the ability to deliver them: asymmetry." },
    { q: "In Strike Room Round 1, each side had one exposed ICBM silo. Why was there so much pressure to strike immediately?",
      a: ["Missiles go bad if you wait", "Whoever fires first can destroy the other side's only weapons on the ground", "The other side had more missiles", "The teacher set a timer"], c: 1,
      why: "With nothing hidden, a first strike can disarm the enemy. That is first strike capability, and it makes both sides nervous and trigger-happy." },
    { q: "Which weapon best gives a country SECOND STRIKE capability?",
      a: ["An ICBM in an open, known silo", "A bomber parked on a known runway", "A missile submarine hidden in the ocean", "An anti-aircraft gun"], c: 2,
      why: "A hidden submarine survives a surprise attack, so it can always retaliate." },
    { q: "The three legs of the nuclear triad are…",
      a: ["Army, Navy, Air Force", "Strategic bombers (air), ICBMs (land), SLBMs on submarines (sea)", "Atomic bombs, hydrogen bombs, neutron bombs", "Radar, satellites, sonar"], c: 1,
      why: "Air, land and sea. One surprise attack cannot destroy all three at once." },
    { q: "Why did nuclear parity undermine Massive Retaliation?",
      a: ["The U.S. ran out of bombs", "Threatening all-out nuclear war over a small conflict now meant threatening your own destruction, so the threat was not believable", "Treaties banned nuclear threats", "The Soviets stopped building weapons"], c: 1,
      why: "Once the Soviets could hit back, the U.S. threat lost credibility, especially for small crises. Kennedy switched to Flexible Response." },
    { q: "Under MAD, which kind of capability promotes STABILITY?",
      a: ["First strike capability", "Second strike capability", "Missile defense that blocks the enemy's retaliation", "Keeping all missiles in one place"], c: 1,
      why: "If both sides know a first strike is futile and suicidal, neither has a reason to start a war." },
    { q: "Deterrence only works if the threat is credible. Which of these is NOT one of the three things an aggressor must believe?",
      a: ["Which actions will bring retaliation", "That retaliation would cost more than they could gain", "That if they avoid those actions, retaliation won't happen anyway", "That the other side will always attack first"], c: 3,
      why: "Deterrence also needs reassurance: if you behave, you won't be attacked." },
    { q: "In the 1972 ABM Treaty, both superpowers agreed to strictly LIMIT missile defenses. Under the logic of MAD, why?",
      a: ["Defenses were too expensive to build", "Defenses could block the other side's second strike, tempting a first strike and making the world less stable", "Defenses did not work at all", "Defenses were banned by the United Nations"], c: 1,
      why: "If one side could shoot down the other's retaliation, the balance of MAD would break. Protecting both second strikes kept deterrence stable." },
    { q: "How would making nuclear forces more hidden and retaliatory (like submarines) make the world MORE stable?",
      a: ["It makes surprise attacks easier", "Neither side can disarm the other, so neither gains anything by striking first", "Submarines cannot carry nuclear weapons", "It ends the arms race immediately"], c: 1,
      why: "Survivable forces remove the reward for striking first: the use-it-or-lose-it pressure disappears." },
    { q: "Why were proxy wars so common during the Cold War?",
      a: ["Nuclear deterrence made direct war between the superpowers too dangerous, so they competed through other countries", "The superpowers had no armies of their own", "The United Nations required it", "Nuclear weapons could only be used in Asia"], c: 0,
      why: "Deterrence kept the Cold War \"cold\" between the U.S. and USSR, but conflict moved to places like Korea, Vietnam and Afghanistan." },
    { q: "In 1983 a Soviet officer saw a satellite warning of five incoming U.S. missiles, which turned out to be a false alarm. Which weakness of MAD does this show?",
      a: ["Erosion by modern technology", "Vulnerability to accidents and miscalculation", "Nuclear asymmetry", "The stability–instability paradox"], c: 1,
      why: "With forces on hair-trigger alert, a technical glitch could start a war nobody wanted." },
    { q: "Under MAD, which kind of target is a retaliating second strike usually aimed at?",
      a: ["The enemy's empty missile silos", "The enemy's cities and industry (countervalue)", "The ocean", "Neutral countries"], c: 1,
      why: "After you are hit, the enemy's missiles are already gone. A second strike threatens what the enemy values most, which is what deters them." }
  ];

  var STRIKE_QUESTIONS = {
    r1: "In Round 1, why was there so much pressure to strike immediately?",
    r2: "How did adding submarines and bombers in Round 2 change the calculation for launching a first strike?",
    r3: "In Round 3, why could both sides hesitate to launch any type of nuclear attack?",
    r4: "If both sides keep forces on hair-trigger alert to make retaliation certain, what new danger does that create?"
  };

  return {
    TERMS: TERMS, MOVES: MOVES, MATRIX: MATRIX, SIGNALS: SIGNALS, LEADERS: LEADERS, GAME_DEBRIEF: GAME_DEBRIEF,
    STOCKPILE: STOCKPILE, ERAS: ERAS, MILESTONES: MILESTONES, CRISES: CRISES, MCNAMARA: MCNAMARA, ORWELL: ORWELL,
    CHAIN: CHAIN, MATCH: MATCH, QUIZ: QUIZ, STRIKE_QUESTIONS: STRIKE_QUESTIONS
  };
})();
