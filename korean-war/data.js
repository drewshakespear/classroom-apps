/* You Decide: Intervening in Korea — content.
   Roles, primary sources, phases and outcomes come from the class materials
   (The Korean War slides, Korean War Simulation Materials, Intervening in Korea worksheet). */
window.KW_DATA = {
  objective: "I can identify and explain why the United States decided to intervene in the Korean War.",
  coreDilemma: "How do we contain communism without triggering a third world war?",

  /* ---------- background (slides 3–7) ---------- */
  background: [
    {
      title: "The Cold War Turns Hot",
      points: [
        "The Korean War was the first major conflict of the Cold War.",
        "The Korean War is often known as the “Forgotten War.”",
        "It took place from 1950–1953, between the much larger WWII and Vietnam Wars."
      ]
    },
    {
      title: "Origins of the Korean War",
      map: "1948",
      points: [
        "In the early 20th century, Korea forcibly came under the control of Japan. Japan kept control of Korea until its defeat in 1945 in WWII.",
        "Near the end of WWII, the U.S. and the Soviet Union decided to temporarily divide Korea along the 38th parallel.",
        "U.S. forces would occupy and run the southern half, and the Soviet Union would do the same in the north.",
        "The plan was to eventually reunify Korea, but as the Cold War escalated, Korea remained divided.",
        "In 1948 the U.S. held elections in South Korea. Left-wing parties boycotted the election, and Syngman Rhee, a dedicated anti-communist, became the head of government.",
        "In North Korea, a communist government was set up under Kim Il-sung.",
        "In 1948–1949, the Soviets and Americans both withdrew their troops from Korea."
      ]
    },
    {
      title: "The Decision to Intervene in Korea",
      points: [
        "Once President Truman received news of North Korea’s attack, he had to decide whether to intervene or not.",
        "The United States was not the only country that had to make this decision. Korea would be the first major test of the newly established United Nations.",
        "The United Nations was established in 1945, a month after the end of WWII.",
        "The UN is a collective security organization. It was originally set up to prevent another world war by giving countries a place to work together."
      ]
    }
  ],

  telegram: {
    title: "Telegram from the State Department to President Truman, June 24, 1950",
    text: "ACCORDING KOREAN ARMY REPORTS...NORTH KOREAN FORCES INVADED ROK [Republic of Korea—in other words, South Korea] AT SEVERAL POINTS THIS MORNING. ACTION WAS INITIATED ABOUT FOUR ONGJIN BLASTED BY NORTH KOREAN ARTILLERY FIRE. ABOUT SIX NORTH KOREAN INFANTRY COMMENCE CROSSING [38th] PARALLEL IN ONGJIN AREA, KAESONG AREA, CHUNCHON AREA AND AMPHIBIOUS LANDING WAS REPORTEDLY MADE SOUTH OF KANGNUNG ON EAST COAST. KAESONG WAS REPORTEDLY CAPTURED AT NINE...WITH SOME 10 NORTH KOREAN TANKS PARTICIPATING IN OPERATION. NORTH KOREAN FORCES, SPEARHEADED BY TANKS, REPORTEDLY CLOSING IN ON CHUNCHON. DETAILS OF FIGHTING IN KANGNUNG AREA UNCLEAR, ALTHOUGH IT SEEMS NORTH KOREAN FORCES HAVE CUT HIGHWAY.... IT WOULD APPEAR FROM NATURE OF ATTACK AND MANNER IN WHICH IT WAS LAUNCHED IT CONSTITUTES ALL OUT OFFENSIVE AGAINST ROK."
  },

  terms: [
    ["38th parallel", "The line of latitude where the U.S. and the Soviet Union divided Korea in 1945."],
    ["Containment", "The U.S. policy of stopping communism from spreading beyond where it already existed."],
    ["Collective security", "Countries agree to act together against any nation that attacks another. The UN was built on this idea."],
    ["UN Security Council", "The part of the United Nations that can decide on military action to keep the peace."],
    ["Police action", "Truman’s name for the war: a UN-approved operation, never officially declared as a war by Congress."],
    ["Limited war", "A war fought for limited goals, with limits on where and how it is fought, to keep it from growing into a world war."],
    ["Armistice", "An agreement to stop fighting. It is not a peace treaty."],
    ["DMZ", "Demilitarized Zone: the heavily guarded strip of land dividing North and South Korea since 1953."]
  ],

  /* ---------- roles (Korean War Simulation Materials) ---------- */
  roles: [
    {
      id: "diplomat", icon: "🏛️", name: "The Diplomat", title: "State Department Advisor",
      goal: "Maintain international alliances and prevent a global nuclear conflict.",
      mindset: "The United Nations is our greatest tool. We must prove that collective security works, but we cannot act entirely alone. If we look like reckless aggressors, our European allies (who are terrified of a Soviet invasion of West Berlin) will abandon us.",
      question: "If we take this action, will it alienate our allies or give the Soviet Union an excuse to start World War III in Europe?"
    },
    {
      id: "general", icon: "🪖", name: "The General", title: "Military Advisor",
      goal: "Achieve decisive military victory and protect the troops on the ground.",
      mindset: "You strongly agree with General Douglas MacArthur’s view: “In war, there is no substitute for victory.” Appeasing communists or fighting with one hand tied behind our back only gets American soldiers killed. If we don’t completely destroy the enemy’s ability to fight, they will just attack again later.",
      question: "Are we giving our commanders the targets, weapons, and freedom they actually need to win this war decisively?"
    },
    {
      id: "analyst", icon: "🕵️", name: "The Intelligence Analyst", title: "CIA Specialist",
      goal: "Assess the hidden intentions and capabilities of the Soviet Union and Communist China.",
      mindset: "Look at the data, not the emotions. Joseph Stalin and Mao Zedong are watching our every move. If we advance directly to the Chinese border at the Yalu River, China will see it as an existential threat and deploy hundreds of thousands of troops.",
      question: "What is the hidden trigger that will turn this regional conflict into a massive, multi-front war with China and the USSR?"
    },
    {
      id: "politician", icon: "🗳️", name: "The Politician", title: "White House Advisor",
      goal: "Protect the administration’s domestic standing and manage American public opinion.",
      mindset: "The American public is terrified of communism but exhausted by war just five years after WWII. If we look “soft on communism,” our political opponents will crush us in the next election. However, if casualties skyrocket or a draft is called for a prolonged war, the public will turn against us entirely.",
      question: "How can we justify this strategy to everyday American families who are reading about mounting casualties in the newspapers?"
    }
  ],

  reflection: [
    "What choice did your group make?",
    "Why did your group choose that?",
    "What were different arguments made for and against your group’s decision?",
    "Who in your group did your decision make most happy? Most upset?"
  ],

  /* ---------- the three phases ---------- */
  phases: [
    {
      id: "p1", num: 1, title: "June 1950 – the Invasion", map: "jun1950",
      situation: "North Korean troops have crossed the 38th parallel and are rapidly crushing South Korean forces.",
      dilemma: "Do you ignore it to avoid war, provide money/weapons only, or send direct American military forces under a UN flag?",
      options: [
        { id: "ignore", label: "Ignore it to avoid war", short: "Ignore it" },
        { id: "aid", label: "Provide money and weapons only", short: "Money/weapons only" },
        { id: "forces", label: "Send direct American military forces under a UN flag", short: "Send U.S. forces under a UN flag" }
      ],
      startWith: { diplomat: ["B", "E"], general: ["A", "C"], analyst: ["D", "E"], politician: ["A", "C"] },
      sources: [
        { key: "A", title: "The Rationale for Containment",
          quote: ["“If the United Nations yields to the force of the North Korean aggressors, no small nation would have the protection or security against aggression... If aggression is successful in Korea, we can expect it to spread throughout Asia and Europe to this hemisphere.”"],
          cite: "President Harry S. Truman, Radio Report to the American People on the Situation in Korea (July 19, 1950)" },
        { key: "B", title: "The Goal of Intervention",
          quote: [
            "“The General Assembly...mindful of the fact that...the unification of Korea has not yet been achieved, and that an attempt has been made by an armed attack from North Korea to extinguish by force the Government of the Republic of Korea,",
            "Having in mind that United Nations armed forces are at present operating in Korea in accordance with the recommendations of the Security Council of 27 June 1950...that Members of the United Nations furnish such assistance to the Republic of Korea as may be necessary to repel the armed attack and to restore international peace and security in the area,",
            "Recalling that the essential objective...was the establishment of a unified, independent, and democratic Government of Korea,",
            "Recommends that...all constituent acts be taken, including the holding of elections, under the auspices of the United Nations, for the establishment of a unified, independent and democratic Government in the sovereign State of Korea.”"
          ],
          cite: "Resolution Adopted by the United Nations General Assembly, October 7, 1950" },
        { key: "C", title: "The Stakes of Intervention",
          quote: ["“The principal effort [is] to help the Koreans preserve their independence, and to help the United Nations restore peace... [W]hat is at stake here is nothing less than our own national security and the peace of the world.”"],
          cite: "President Harry S. Truman, Radio Report to the American People on the Situation in Korea (July 19, 1950)" },
        { key: "D", title: "The Importance of Korea",
          quote: ["“Soviet support of the North Korean invasion of South Korea was inspired by the hope that an encirclement of Japan by Communist power would make impossible American plans to bring Japan as an ally into the non-Communist world.”"],
          cite: "John Allison, Far Eastern Affairs Director, State Department" },
        { key: "E", title: "A Warning Against Intervention",
          quote: [
            "“The course upon which we are today moving is one, as I see it, so little promising and so fraught with danger that I could not honestly urge you to continue to take responsibility for it. These are the main reasons why I feel this way:",
            "A. We have not achieved a clear and realistic and generally accepted view of our objectives in Korea and sectors of our public opinion and of our official establishment are indulging themselves in emotional, moralistic attitudes toward Korea which, unless corrected, can easily carry us toward real conflict with the Russians and inhibit us from making a realistic agreement about that area.",
            "B. By permitting General MacArthur to retain the wide and relatively uncontrolled latitude he has enjoyed in determining our policy in the North Asian and western Pacific areas, we are tolerating a state of affairs in which we do not really have full control over the statements that are being made—and the actions taken—in our name....",
            "Nevertheless, it is not essential to us to see an anti-Soviet Korean regime extended to all of Korea for all time; we could even eventually tolerate for a certain period of time a Korea nominally independent but actually amenable to Soviet influence, provided this state of affairs were to be brought about gradually and not too conspicuously....”"
          ],
          cite: "Memorandum from George Kennan to Secretary of State Dean Acheson, August 23, 1950" }
      ],
      history: {
        choice: "forces",
        decision: "On June 27, 1950, the UN Security Council voted to intervene in Korea to restore the sovereignty of South Korea. President Truman sent American forces as part of a UN coalition.",
        why: [
          ["Containment", "U.S. officials were convinced that the best way to oppose communism was to contain it where it already existed and not allow it to spread."],
          ["Protect Japan", "After WWII, Japan was occupied by the United States and transformed into one of its strongest allies. Japan was vital to the U.S. as its key ally and main base in Asia."],
          ["Setting a precedent", "There were fears that if the U.S. didn’t intervene, it would appear weak and set a precedent for future communist aggression."]
        ],
        extraTitle: "A “Police Action”",
        extra: [
          "The UN coalition was put under the control of General Douglas MacArthur. The U.S. contributed the most by far, but the coalition included 20 other countries.",
          "The United States never officially declared war on North Korea. Instead, President Truman framed the war as a “police action” approved by the United Nations.",
          "Truman claimed that the UN resolution gave him the power to commit combat troops without a congressional declaration of war.",
          "President Truman wanted a limited war. He was afraid of provoking China or the Soviet Union (WWIII)."
        ],
        summary: "Sent U.S. forces under a UN flag (UN Security Council vote, June 27, 1950) to contain communism, protect Japan, and avoid setting a precedent of weakness. Truman called it a “police action” and wanted a limited war.",
        events: [
          { map: "aug1950", title: "On the Battlefront: the Pusan Perimeter", date: "July – August 1950",
            points: [
              "The first U.S. ground troops arrived in South Korea on July 1, 1950. Many had been rushed from Japan to try to stop the North Korean advance.",
              "The first U.S. ground forces lacked heavy guns and other weapons to defeat North Korean tanks.",
              "Throughout August, soldiers of the 24th Infantry Division tried to hold back the North Koreans but were steadily pushed back, suffering 5,000 casualties.",
              "By the end of August, even with more U.S. troops arriving, UN forces had been pushed back to the southeast corner of Korea, behind a line of defenses called the Pusan Perimeter.",
              "It looked like the North Koreans were on the brink of victory."
            ] },
          { map: "sep1950", title: "The Inchon Landings", date: "September 1950",
            points: [
              "While holding the Pusan Perimeter, General MacArthur planned a counteroffensive to push the North Korean forces back over the 38th parallel.",
              "UN forces launched an amphibious assault at Inchon, farther north on the Korean Peninsula, to land forces behind the North Koreans. At the same time, the forces holding the Pusan Perimeter attacked.",
              "The surprise landings at Inchon, combined with the massive offensive in the south, overwhelmed the North Koreans.",
              "Seoul, the capital of South Korea, was recaptured on September 25, 1950, and by the end of that month the North Koreans had been pushed back across the 38th parallel."
            ],
            quote: { text: "“The only alternative to a stroke such as I propose will be the continuation of the savage sacrifice we are making at Pusan, with no hope of relief in sight. Are you content to let our troops stay in that bloody perimeter like beef cattle in the slaughterhouse? Who will take the responsibility for such a tragedy? Certainly, I will not.”",
              cite: "General MacArthur, answering critics of his plan to land at Inchon" } }
        ],
        outcome: "U.S. troops arrived July 1 but were pushed back to the Pusan Perimeter. MacArthur’s surprise landing at Inchon (September 1950) turned the war around: Seoul was retaken on September 25 and North Korea was pushed back across the 38th parallel."
      }
    },
    {
      id: "p2", num: 2, title: "Fall 1950 – Pushing Beyond the Border", map: "sep1950",
      intro: {
        title: "Results of Inchon",
        points: [
          "The UN intervention had been successful. The North Koreans had been pushed out of South Korea, and it seemed as though the war was coming to an end.",
          "The original goal of preserving South Korea had been achieved, but General MacArthur began pressuring President Truman to extend the war.",
          "MacArthur called for the United States to move beyond containment, invade North Korea, destroy its communist government, and forcibly reunite all of Korea."
        ]
      },
      situation: "General MacArthur’s Inchon landing was a massive success. UN forces have pushed North Korean troops back to the 38th parallel.",
      dilemma: "Do you stop at the original border (mission accomplished), or do you cross into North Korea to completely destroy their communist government, risking a response from neighboring China?",
      options: [
        { id: "stop", label: "Stop at the 38th parallel: mission accomplished", short: "Stop at the 38th parallel" },
        { id: "cross", label: "Cross into North Korea to completely destroy its communist government", short: "Cross into North Korea" }
      ],
      startWith: { diplomat: ["C"], general: ["A"], analyst: ["B", "C"], politician: ["A", "B"] },
      sources: [
        { key: "A", title: "The Push for Total Victory",
          quote: ["“The general definition which for many decades has been accepted was that war was an effort to force the enemy to yield to your will... and that when you entered into war you used all the force you possessed to achieve that purpose... It seems to me the introduction of a new concept into military history—that you are not to win a war—is introducing a concept which will endanger our entire military future.”"],
          cite: "General Douglas MacArthur, Testimony before the Senate Armed Services and Foreign Relations Committees (May 1951)" },
        { key: "B", title: "The Chances of Chinese Intervention",
          quote: [
            "“Despite statements by Chou En Lai and troop movements in Manchuria...there are no convincing indications of an actual Chinese Communist intention to resort to full-scale intervention in Korea.... From a military standpoint the most favorable time for intervention in Korea has passed....",
            "While full-scale Chinese Communist intervention in Korea must be regarded as continuing possibility, a consideration of all known factors leads to the conclusion that barring a Soviet decision for global war, such action is not probable... During this period, intervention will probably be confined to continued covert assistance to the North Koreans. The consensus of the US top military is that the Russians are not ready for global war while China is not militarily capable of unilateral intervention - namely, there will be no Soviet or Chinese communist intervention in Korea.”"
          ],
          cite: "Excerpt from CIA Report on the Likelihood of Soviet or Chinese intervention in the event of an invasion of North Korea, September 27, 1950" },
        { key: "C", title: "No Guarantee of Limited War",
          quote: ["“[...] It is difficult to appraise the risk at this time, and our action in moving major forces north of the 38th parallel would create a situation to which the Soviet Union would be almost certain to react in some manner. If only the Republic of Korea forces operate in or occupy Korea north of the 38th parallel, the risk of general hostilities would be reduced, although the possibility of Soviet or Chinese Communist intervention would not be precluded....”"],
          cite: "Excerpts from a Report to the President by the National Security Council on United States Courses of Action with Respect to Korea (NSC 81/1), September 9, 1950" }
      ],
      history: {
        choice: "cross",
        decision: "Truman approved a plan for UN and South Korean forces to cross the 38th parallel, invade North Korea, topple its communist government, and forcibly reunite Korea.",
        why: [
          ["Pressure from MacArthur", "General MacArthur pushed Truman to move beyond containment, destroy North Korea’s communist government, and reunite all of Korea."],
          ["A unified Korea", "The UN’s stated goal was “a unified, independent and democratic Government” of Korea (UN General Assembly, October 7, 1950)."],
          ["China was not expected to fight", "The CIA concluded that full-scale Chinese intervention was “not probable” (September 27, 1950)."]
        ],
        summary: "Crossed the 38th parallel to invade North Korea, topple its communist government, and reunite Korea. MacArthur pushed for it, the UN called for a unified Korea, and the CIA said China probably would not intervene.",
        events: [
          { map: "nov1950", title: "From Invasion to Stalemate", date: "October – November 1950",
            points: [
              "In October, the invasion of North Korea began. As it progressed, UN and South Korean forces drew ever closer to the Chinese–North Korean border.",
              "Mao Zedong, the communist leader of China, saw this as a threat. In response, he ordered Chinese troops to cross the border into North Korea to help the North Koreans.",
              "In late October 1950, hundreds of thousands of Chinese troops crossed the border into North Korea. The UN and South Korean forces were caught by surprise."
            ] },
          { map: "dec1950", title: "The Battle of Chosin and the Long Retreat", date: "November – December 1950",
            points: [
              "At the end of November 1950, Chinese forces surprised and surrounded 30,000 American troops of X Corps in the Chosin Reservoir area in northern North Korea.",
              "In severe winter conditions, U.S. Marines fought a Chinese force of around 120,000 from late November to mid-December, in some of the most brutal fighting of the entire war.",
              "In mid-December, the UN forces were finally able to break out and retreat."
            ] },
          { map: "mid1951", title: "Stalemate", date: "1951",
            points: [
              "Through the end of 1950, UN forces were forced to retreat down the Korean peninsula, stopping the Chinese and North Koreans south of the 38th parallel. Seoul was captured for a second time.",
              "In early 1951, fighting raged around Seoul and the 38th parallel. UN and South Korean forces recaptured Seoul.",
              "From mid-1951 onward, the fighting became a stalemate roughly along the 38th parallel. Both sides dug in, and for the rest of the war there was little movement."
            ] }
        ],
        outcome: "Invading North Korea turned a three-month war into a war that lasted three years. As UN forces neared the Chinese border, hundreds of thousands of Chinese troops crossed in (late October 1950), surrounded U.S. troops at the Chosin Reservoir, and pushed the UN back south. By mid-1951 the war was a stalemate near the 38th parallel."
      }
    },
    {
      id: "p3", num: 3, title: "Spring 1951 – The MacArthur Crisis", map: "mid1951",
      situation: "China entered the war with hundreds of thousands of troops, pushing the front back to a stalemate. General MacArthur publicly demands permission to blockade China, bomb Chinese cities, and potentially use nuclear weapons.",
      dilemma: "Do you unleash MacArthur to win at all costs, or do you fire the highly popular general to keep the war “limited” and prevent World War III?",
      options: [
        { id: "unleash", label: "Unleash MacArthur to win at all costs", short: "Unleash MacArthur" },
        { id: "fire", label: "Fire MacArthur to keep the war “limited” and prevent World War III", short: "Fire MacArthur" }
      ],
      startWith: { diplomat: ["A", "B"], general: ["C"], analyst: ["A"], politician: ["B", "C"] },
      sources: [
        { key: "A", title: "The Danger of Global Escalation",
          quote: ["“I believe that we must try to limit the war to Korea for vital reasons... The course that General MacArthur recommends would involve us in an all-out war as well as a nuclear war... This strategy would be the wrong war, at the wrong place, at the wrong time, and with the wrong enemy.”"],
          cite: "General Omar Bradley, Chairman of the Joint Chiefs of Staff, responding to MacArthur’s proposals in congressional testimony (May 1951)" },
        { key: "B", title: "The Rationale for Limited War",
          quote: ["“We should not allow the action in Korea to extend to a general war. All-out military action must be avoided.”"],
          cite: "Harry Truman, Personal Diary Entry" },
        { key: "C", title: "MacArthur’s Opinion",
          quote: ["“In war there can be no substitute for victory. There are some who for varying reasons would appease Red China. They are blind to history’s clear lesson, for history teaches with unmistakable emphasis that appeasement but begets new and bloodier wars. It points to no single instance where this end has justified that means, where appeasement has led to more than a sham peace. Like blackmail, it lays the basis for new and successively greater demands until, as in blackmail, violence becomes the only other alternative. Why, my soldiers asked me, surrender military advantages to an enemy in the field? I could not answer.”"],
          cite: "General MacArthur’s Address to Congress, April 19, 1951" }
      ],
      history: {
        choice: "fire",
        decision: "Truman dismissed MacArthur from command in April 1951 and replaced him with General Matthew Ridgway.",
        why: [
          ["Keep the war limited", "Truman and the Joint Chiefs believed MacArthur’s plan would lead to an all-out war with China, a nuclear war, and possibly World War III."],
          ["Who controls policy", "MacArthur was publicly calling for the U.S. to attack China directly, including with nuclear weapons. This greatly increased tensions between the U.S. and China."],
          ["Unauthorized statements", "The U.S. government had to keep walking back MacArthur’s statements, which he made without permission."]
        ],
        summary: "Fired MacArthur (April 1951) and replaced him with General Matthew Ridgway to keep the war limited and avoid World War III. MacArthur’s public calls to attack China, even with nuclear weapons, had raised tensions with China.",
        events: [
          { map: "1953", title: "End of the Korean War...?", date: "1952 – 1953",
            points: [
              "In the midst of the stalemate, Dwight D. Eisenhower was elected president of the United States.",
              "The war in Korea had become very unpopular, which made Truman very unpopular and contributed to his decision not to run for reelection.",
              "When President Eisenhower took office, he sought a peace settlement between the two Koreas. Negotiations went on for 2 years, but on July 27, 1953, an armistice was signed, ending the fighting.",
              "A treaty officially ending the conflict was never signed, just an armistice ending the fighting. Officially, North Korea and South Korea are still at war."
            ] }
        ],
        outcome: "The war stayed limited to Korea, but the stalemate dragged on. The unpopular war hurt Truman, who did not run again. President Eisenhower sought peace, and an armistice was signed on July 27, 1953. No peace treaty was ever signed."
      }
    }
  ],

  /* ---------- after the war (slides 28–29) ---------- */
  consequences: [
    "In the aftermath of the war, Korea remained divided near the 38th parallel.",
    "The Korean War caused devastation and about three million deaths. The United States lost about 37,000 killed in action.",
    "A demilitarized zone (DMZ) was set up along the armistice line, dividing the two countries. It is heavily fortified on both sides, with barbed wire, barriers, mines, cameras, and armed guards facing each other.",
    "To this day, South Korea remains a close ally of the United States and other western countries. The U.S. has a large military presence in South Korea and trades with and gives financial help to South Korea.",
    "North Korea has remained a totalitarian society led by communist dictators descended from Kim Il-sung, North Korea’s first communist dictator."
  ],
  impact: [
    "The Korean War transformed the Cold War from only a war of ideas into a war of actual armed conflict.",
    "It was the first time that the U.S. acted militarily to contain communism.",
    "U.S. leaders, acting on what they saw as Korea’s main lesson, relied on military force to meet the spread of communism, which would lead to disastrous results in Vietnam."
  ],

  /* ---------- map states (lon/lat) ---------- */
  places: {
    seoul: { name: "Seoul", ll: [126.978, 37.566], capital: true },
    pyongyang: { name: "Pyongyang", ll: [125.738, 39.019], capital: true },
    inchon: { name: "Inchon", ll: [126.63, 37.46], dx: -6, anchor: "end" },
    pusan: { name: "Pusan", ll: [129.04, 35.15] },
    taegu: { name: "Taegu", ll: [128.6, 35.87] },
    kaesong: { name: "Kaesong", ll: [126.55, 37.97], dx: -6, anchor: "end" },
    chunchon: { name: "Chunchon", ll: [127.73, 37.88] },
    kangnung: { name: "Kangnung", ll: [128.9, 37.75] },
    chosin: { name: "Chosin Reservoir", ll: [127.25, 40.47] },
    hungnam: { name: "Hungnam", ll: [127.62, 39.83] },
    wonsan: { name: "Wonsan", ll: [127.44, 39.15] }
  },
  maps: {
    "1948": {
      caption: "Korea divided at the 38th parallel (1945–1950)",
      split: "p38", places: ["seoul", "pyongyang"],
      labels: [{ text: "NORTH KOREA", ll: [126.9, 40.3] }, { text: "SOUTH KOREA", ll: [127.8, 36.4] }]
    },
    jun1950: {
      caption: "June 25, 1950: North Korea invades across the 38th parallel",
      split: "p38", places: ["seoul", "pyongyang", "kaesong", "chunchon", "kangnung"],
      arrows: [
        { side: "red", pts: [[126.55, 38.45], [126.62, 37.98], [126.95, 37.62]] },
        { side: "red", pts: [[127.55, 38.5], [127.72, 37.95], [127.6, 37.45]] },
        { side: "red", pts: [[129.4, 38.2], [129.35, 37.9], [129.05, 37.55]] }
      ],
      labels: [{ text: "NORTH KOREA", ll: [126.9, 40.3] }, { text: "SOUTH KOREA", ll: [127.8, 36.4] }]
    },
    aug1950: {
      caption: "August – September 1950: UN forces hold the Pusan Perimeter",
      split: "pusan", places: ["seoul", "pyongyang", "taegu", "pusan"],
      labels: [{ text: "Pusan Perimeter", ll: [129.55, 36.05], side: "blue", anchor: "start" }]
    },
    sep1950: {
      caption: "September 1950: Inchon landing; North Koreans pushed back to the 38th parallel",
      split: "p38", places: ["seoul", "pyongyang", "inchon", "pusan"],
      arrows: [
        { side: "blue", pts: [[125.6, 36.9], [126.1, 37.35], [126.6, 37.46]] },
        { side: "blue", pts: [[128.7, 35.9], [128.2, 36.6], [127.5, 37.4]] }
      ],
      labels: [{ text: "Inchon landing (Sept. 15)", ll: [125.55, 36.75], side: "blue", anchor: "start" }]
    },
    nov1950: {
      caption: "October – November 1950: UN forces near the Yalu River; China enters the war",
      split: "nov", places: ["seoul", "pyongyang", "chosin"],
      arrows: [
        { side: "red", pts: [[124.9, 40.75], [125.3, 40.2], [125.6, 39.75]] },
        { side: "red", pts: [[126.3, 41.5], [126.5, 40.8], [126.6, 40.25]] },
        { side: "red", pts: [[127.2, 41.6], [127.25, 41.05], [127.2, 40.65]] }
      ],
      labels: [{ text: "Yalu River", ll: [124.75, 40.55], anchor: "end", italic: true },
        { text: "CHINESE TROOPS", ll: [124.55, 41.3], side: "red" }]
    },
    dec1950: {
      caption: "November 1950 – January 1951: Chosin Reservoir and the long retreat",
      split: "jan", places: ["seoul", "pyongyang", "chosin", "hungnam"],
      arrows: [
        { side: "red", pts: [[127.0, 39.55], [127.25, 38.5], [127.05, 37.68]] },
        { side: "blue", pts: [[127.25, 40.38], [127.5, 40.05], [127.6, 39.9]] }
      ],
      labels: [{ text: "Seoul captured again", ll: [126.5, 37.42], side: "red", anchor: "end" }, { text: "(January 1951)", ll: [126.5, 37.22], side: "red", anchor: "end" }]
    },
    mid1951: {
      caption: "1951: stalemate roughly along the 38th parallel",
      split: "stalemate", places: ["seoul", "pyongyang"],
      labels: [{ text: "Front line", ll: [128.95, 38.85], side: "line" }]
    },
    "1953": {
      caption: "July 27, 1953: armistice; the DMZ divides Korea to this day",
      split: "dmz", places: ["seoul", "pyongyang"],
      labels: [{ text: "NORTH KOREA", ll: [126.9, 40.3] }, { text: "SOUTH KOREA", ll: [127.8, 36.4] },
        { text: "DMZ", ll: [128.6, 38.85], side: "line" }]
    }
  },
  /* front lines: south side (UN/South Korea) is below the line */
  fronts: {
    p38: [[123.4, 38.0], [131.4, 38.0]],
    nov: [[123.4, 39.6], [125.0, 39.68], [125.5, 39.75], [126.1, 40.1], [126.7, 40.35], [127.3, 40.6], [128.0, 41.25], [128.6, 41.6], [129.5, 41.95], [131.4, 42.3]],
    jan: [[123.4, 37.05], [126.7, 37.05], [127.3, 37.1], [128.0, 37.15], [128.7, 37.3], [131.4, 37.4]],
    stalemate: [[123.4, 37.75], [126.6, 37.8], [127.0, 38.1], [127.6, 38.2], [128.2, 38.35], [128.6, 38.7], [131.4, 38.75]]
  },
  /* the Pusan Perimeter pocket (UN-held) */
  pusan: [[128.3, 36.45], [130.2, 36.45], [130.2, 34.6], [128.55, 34.6], [128.5, 35.15], [128.42, 35.45], [128.47, 35.7], [128.38, 36.0], [128.3, 36.2]]
};
