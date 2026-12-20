// Cold War Espionage Atlas — reference pages: CIA, KGB, other services, comparison.
// Page format (rendered by app.js with textContent only):
//   { id, title, kicker, intro, sections: [ { h, p: [..], list: [..] or [[bold, text]], table: { head, rows },
//     org: { n, d, c: [...] }, cards: [{ t, p, tag }], note, think: [..] } ] }

window.ESP_PAGES = window.ESP_PAGES || {};

window.ESP_PAGES.cia = {
  id: "cia", title: "The CIA", kicker: "Central Intelligence Agency · United States · founded 1947",
  intro: "The CIA was created to make sure a U.S. president would never again be surprised the way Franklin Roosevelt was at Pearl Harbor. It became both the government's central analysis agency and its main instrument for spying with human agents and for covert action abroad.",
  sections: [
    { h: "Origins: from OSS to CIA",
      list: [
        ["1942–1945 · OSS", "The wartime Office of Strategic Services, led by William 'Wild Bill' Donovan, ran spies, sabotage and research and analysis. Truman disbanded it in October 1945."],
        ["1946 · Central Intelligence Group", "A small group under a Director of Central Intelligence (DCI) to coordinate reports from the military and State Department."],
        ["1947 · National Security Act", "Created the National Security Council (NSC) and the CIA, reporting to the president through the NSC. The CIA was given no police, subpoena or law-enforcement powers and no internal-security role at home."],
        ["1948 · NSC 10/2", "Authorized covert operations that the U.S. could 'plausibly disclaim', run by the Office of Policy Coordination (merged into the CIA in 1952)."],
        ["1949 · Central Intelligence Agency Act", "Let the CIA keep its budget, staff numbers and methods secret and spend money without normal government accounting."],
        ["1961 · Langley", "The CIA moved into its headquarters in Langley, Virginia."],
      ] },
    { h: "Structure (as in the 1970s–80s)",
      p: ["The Director of Central Intelligence (DCI) had two jobs: head of the CIA and coordinator of the whole U.S. 'intelligence community'. The CIA was divided into four directorates. The names changed over time; this chart shows the typical late Cold War layout."],
      org: { n: "Director of Central Intelligence (DCI)", d: "Head of the CIA and of the U.S. intelligence community; adviser to the president and NSC", c: [
        { n: "Deputy Director (DDCI)", d: "Runs the agency day to day" },
        { n: "Directorate of Operations (DO)", d: "Clandestine service: spies (HUMINT), covert action and counterintelligence. Called the Directorate of Plans (DDP) 1952–73.", c: [
          { n: "Area divisions", d: "e.g. Soviet/East European (SE) Division; stations in embassies abroad, each headed by a Chief of Station" },
          { n: "Counterintelligence Staff", d: "Protects against penetration; led by James Angleton 1954–74" },
          { n: "Covert Action Staff", d: "Propaganda, political action, paramilitary support" } ] },
        { n: "Directorate of Intelligence (DI)", d: "Analysts who turn raw reports into finished intelligence", c: [
          { n: "Office of Soviet Analysis (SOVA)", d: "Created 1981" },
          { n: "National Intelligence Estimates", d: "Office of National Estimates (1950–73), then National Intelligence Officers; coordinated judgments of all agencies" },
          { n: "President's Daily Brief", d: "Daily top-secret summary for the president (from 1964)" } ] },
        { n: "Directorate of Science & Technology (DS&T)", d: "Created 1962–63 under Albert 'Bud' Wheelon", c: [
          { n: "Reconnaissance programs", d: "U-2, A-12 OXCART, CORONA (with the Air Force and NRO)" },
          { n: "NPIC", d: "National Photographic Interpretation Center (1961)" },
          { n: "Office of Technical Service", d: "Spy gadgets: concealments, cameras, disguises, secret writing" },
          { n: "FBIS", d: "Foreign Broadcast Information Service: open-source monitoring of foreign radio and press" } ] },
        { n: "Directorate of Administration", d: "Security, communications, finance, logistics, medical, training (e.g. 'the Farm' at Camp Peary, Virginia)" } ] } },
    { h: "The wider U.S. intelligence community",
      table: { head: ["Agency", "Founded", "Main job"], rows: [
        ["CIA", "1947", "HUMINT, covert action, all-source analysis"],
        ["FBI", "1908", "Counterintelligence and catching spies inside the U.S."],
        ["NSA", "1952", "Signals intelligence and codebreaking; protecting U.S. codes"],
        ["NRO", "1961 (secret until 1992)", "Builds and operates spy satellites"],
        ["DIA", "1961", "Military intelligence for the Defense Department"],
        ["Army, Navy, Air Force intelligence", "various", "Military collection, attachés, technical intelligence"],
        ["State Department INR", "1946", "Analysis for diplomats"],
      ] } },
    { h: "Philosophy and culture",
      list: [
        ["Warning above all", "The founding idea was to prevent strategic surprise. Estimating Soviet capabilities and intentions (how many missiles? would they invade?) dominated the Agency's work."],
        ["Analysis as a profession", "Yale historian Sherman Kent, who led the Office of National Estimates (1952–67), argued intelligence analysis should be as rigorous as scholarship, and that estimates should use consistent words for probability ('likely', 'almost certainly')."],
        ["Technology as an answer", "The USSR was a 'denied area' where recruiting agents was extremely hard. The CIA's answer was technology: the U-2, CORONA satellites, tunnels and bugs."],
        ["Covert action as foreign policy", "Presidents from Truman to Reagan used the CIA as a 'third option' between diplomacy and war. Its supporters saw this as essential in a global contest; critics saw it as undermining democracy and the rule of law abroad."],
        ["Plausible deniability", "Operations were designed so the president could deny them. Critics argue this encouraged risky schemes and weakened accountability."],
        ["Operators versus analysts", "The clandestine service prized secrecy and action; analysts valued objectivity. Tension between them, and pressure from policymakers who wanted particular answers, recurs throughout CIA history."],
        ["The 'wilderness of mirrors'", "Counterintelligence chief James Angleton, scarred by the Philby betrayal, believed the KGB had planted a mole and was running a 'master plot' of deception. His mole hunt (1960s–1974) paralyzed Soviet operations until he was forced out."],
      ] },
    { h: "Directors of Central Intelligence",
      table: { head: ["Years", "DCI", "Notable for"], rows: [
        ["1946", "Sidney Souers", "First DCI (Central Intelligence Group)"],
        ["1946–47", "Hoyt Vandenberg", "Expanded the CIG"],
        ["1947–50", "Roscoe Hillenkoetter", "First DCI of the CIA; criticized for missing the Korean War"],
        ["1950–53", "Walter Bedell Smith", "Organized the directorates; founded national estimates"],
        ["1953–61", "Allen Dulles", "Iran, Guatemala, U-2, Berlin Tunnel; resigned after the Bay of Pigs"],
        ["1961–65", "John McCone", "Insisted Soviet missiles might be in Cuba (1962) when analysts doubted it"],
        ["1965–66", "William Raborn", ""],
        ["1966–73", "Richard Helms", "Career spy; later pleaded no contest to not testifying fully to Congress about Chile"],
        ["1973", "James Schlesinger", "Ordered the 'family jewels' report on past abuses"],
        ["1973–76", "William Colby", "Gave evidence to the Church Committee; fired Angleton"],
        ["1976–77", "George H. W. Bush", "Later president (1989–93)"],
        ["1977–81", "Stansfield Turner", "Cut the clandestine service; favored technical collection"],
        ["1981–87", "William Casey", "Rebuilt covert action: Afghanistan, Nicaragua; Iran-Contra"],
        ["1987–91", "William Webster", "Former FBI director; restored relations with Congress"],
        ["1991–93", "Robert Gates", "Soviet expert; led the CIA as the USSR collapsed"],
      ] } },
    { h: "Oversight and accountability",
      p: ["For its first 25 years, a handful of senior members of Congress oversaw the CIA informally and asked few questions. That changed in the 1970s."],
      list: [
        ["1974", "Seymour Hersh's New York Times story on CIA spying on Americans (Operation CHAOS); Hughes–Ryan Act requires the president to approve covert actions and inform Congress."],
        ["1975–76", "Church Committee (Senate), Pike Committee (House) and Rockefeller Commission investigate assassination plots, mail opening, drug experiments (MKULTRA) and domestic spying."],
        ["1976", "Executive Order 11905 bans U.S. government involvement in political assassination; Senate Select Committee on Intelligence created (House committee in 1977)."],
        ["1978", "Foreign Intelligence Surveillance Act requires warrants from a special court for national-security wiretaps in the U.S."],
        ["1980–81", "Intelligence Oversight Act; Executive Order 12333 sets the basic rules still used today."],
        ["1986–87", "Iran-Contra affair: secret arms sales to Iran fund Nicaraguan Contras despite a congressional ban."],
      ] },
    { h: "Successes and failures (as historians often judge them)",
      cards: [
        { t: "Successes", tag: "plus", p: "U-2 and CORONA ended the 'missile gap' myth; imagery found the missiles in Cuba in time; agents such as Penkovsky, Polyakov, Tolkachev and Kukliński; support for arms-control verification; Afghanistan (judged by its Cold War goal)." },
        { t: "Failures", tag: "minus", p: "Missed the timing of the first Soviet bomb (1949) and the Korean War; the Bay of Pigs; the 1962 estimate that the USSR would not put missiles in Cuba; Angleton's mole hunt; Aldrich Ames; did not foresee how fast the Soviet bloc would collapse (though it reported the Soviet economy's decline)." },
        { t: "Controversies", tag: "q", p: "Coups in Iran (1953) and Guatemala (1954); assassination plots; secret wars in Laos; involvement in Chile; domestic spying; drug experiments. Debates continue over whether covert action served long-term U.S. interests." },
      ] },
    { h: "Think like a historian",
      think: [
        "The 1947 law said the CIA would have no 'internal security functions'. Why do you think Congress insisted on that? What had Americans seen in Europe in the 1930s and 40s?",
        "Was 'plausible deniability' a reasonable tool in the Cold War, or a danger to democracy? Use one covert action from the map as evidence.",
        "Why might the CIA have relied so heavily on technology (U-2, satellites) rather than human spies inside the USSR?",
      ] },
  ],
};

window.ESP_PAGES.kgb = {
  id: "kgb", title: "The KGB", kicker: "Komitet Gosudarstvennoy Bezopasnosti · Committee for State Security · USSR · 1954–1991",
  intro: "The KGB was the 'sword and shield' of the Communist Party of the Soviet Union. Unlike the CIA, it was both a foreign intelligence service and a secret political police, responsible for spying abroad, catching foreign spies, guarding the borders and leaders, and watching and repressing Soviet citizens.",
  sections: [
    { h: "Lineage: from Cheka to KGB",
      p: ["Soviet state security changed its name many times, but kept the same traditions. Officers proudly called themselves Chekists, after the first organization."],
      list: [
        ["1917 · Cheka", "Created by Lenin under Felix Dzerzhinsky to fight 'counter-revolution and sabotage'; led the Red Terror."],
        ["1922–34 · GPU / OGPU", "Ran foreign intelligence (the Foreign Department, INO), the first labor camps and famous deception operations such as 'Trust'."],
        ["1934–46 · NKVD / NKGB", "Carried out Stalin's Great Terror (1936–38), ran the Gulag, and during World War II recruited atomic spies in the West."],
        ["1946–53 · MGB", "Ministry of State Security under Stalin; postwar purges and the 'Doctors' Plot'."],
        ["1953–54 · MVD", "Briefly merged under Beria, who was arrested and shot after Stalin's death."],
        ["1954–1991 · KGB", "Set up in March 1954 under Ivan Serov, as a 'committee' attached to the Council of Ministers but answerable in practice to the Party leadership."],
        ["1991 · Breakup", "After KGB chairman Kryuchkov helped lead the failed August 1991 coup, the KGB was broken up. Russia's successors include the SVR (foreign intelligence) and FSB (security)."],
      ] },
    { h: "Structure (late 1970s–80s)",
      p: ["The KGB was run by a chairman and a collegium of senior officers. Its main parts were called Chief Directorates. This chart is simplified from accounts by defectors and historians."],
      org: { n: "KGB Chairman & Collegium", d: "Answerable to the Communist Party Politburo; from 1973 the chairman (Andropov) was a full Politburo member", c: [
        { n: "First Chief Directorate (PGU)", d: "Foreign intelligence; headquarters at Yasenevo, outside Moscow, from 1972", c: [
          { n: "Directorate S", d: "Illegals: officers living abroad under false identities" },
          { n: "Directorate T / Line X", d: "Theft of Western science and technology" },
          { n: "Directorate K / Line KR", d: "Foreign counterintelligence; penetrating Western services" },
          { n: "Service A", d: "Active measures: disinformation, forgeries, influence" },
          { n: "Service I", d: "Information: analysis and reports to the leadership" },
          { n: "Geographic departments", d: "1st Department: USA and Canada (the 'main enemy'); others for Britain, Germany, etc." } ] },
        { n: "Second Chief Directorate", d: "Internal counterintelligence: watched foreign diplomats, journalists, tourists and Soviet citizens who met them" },
        { n: "Third Chief Directorate", d: "Military counterintelligence: 'special departments' in every army unit" },
        { n: "Fifth Directorate (1967)", d: "'Ideological' security: dissidents, religion, writers, nationalities" },
        { n: "Seventh Directorate", d: "Surveillance teams that followed people" },
        { n: "Eighth Chief Directorate & 16th Directorate", d: "Government communications, codes, and signals intelligence (16th Directorate from 1973)" },
        { n: "Ninth Directorate", d: "Bodyguards for Party leaders" },
        { n: "Border Troops Chief Directorate", d: "Guarded the Soviet frontier, including the Iron Curtain" },
        { n: "Operational-Technical Directorate", d: "Bugs, cameras, secret writing and poisons" } ] } },
    { h: "Inside an embassy: the rezidentura",
      p: ["Abroad, KGB officers worked from 'residencies' inside Soviet embassies, trade missions and news agencies, led by a rezident. Officers were organized by 'line':"],
      list: [
        ["Line PR", "Political intelligence and active measures"],
        ["Line KR", "Counterintelligence: watching Soviet citizens abroad and trying to penetrate local services"],
        ["Line X", "Science and technology"],
        ["Line N", "Support for illegals"],
        ["Line EM", "Émigrés (from the 1970s)"],
      ] },
    { h: "Philosophy and culture",
      list: [
        ["Sword and shield of the Party", "The KGB served the Communist Party, not a constitution or courts. Its first task was protecting the Party's power at home."],
        ["The 'main enemy'", "From the late 1940s, the United States was officially the glavny protivnik (main enemy); Britain, NATO and China were also major targets."],
        ["HUMINT first", "The KGB excelled at recruiting people. In the 1930s–40s many Western agents were ideological communists; later recruits were more often motivated by money, like Walker and Ames."],
        ["Illegals", "A distinctive Soviet tradition: officers who lived for years under false identities with no diplomatic cover, such as Rudolf Abel and Konon Molody."],
        ["Active measures", "Influence operations were treated as a normal part of intelligence work: forgeries, front organizations, planted stories and, rarely, assassination."],
        ["Telling leaders what they wanted to hear", "Analysis was weak and politicized. Reports that contradicted the leadership's views were risky, which helped produce the RYAN war scare of 1981–84."],
        ["Total surveillance at home", "The Second and Fifth Directorates watched millions of people through informers, mail opening and phone taps. Dissidents could be imprisoned, exiled or confined in psychiatric hospitals."],
      ] },
    { h: "Soviet security chiefs",
      table: { head: ["Years", "Chief", "Notes"], rows: [
        ["1938–45", "Lavrenty Beria (NKVD)", "Oversaw atomic espionage and the Gulag"],
        ["1946–51", "Viktor Abakumov (MGB)", "Arrested in 1951, shot in 1954"],
        ["1954–58", "Ivan Serov", "First KGB chairman; helped crush the Hungarian Revolution"],
        ["1958–61", "Alexander Shelepin", "Modernized the KGB's image"],
        ["1961–67", "Vladimir Semichastny", "Removed after Stalin's daughter defected"],
        ["1967–82", "Yuri Andropov", "Longest-serving chairman; created the Fifth Directorate; later Soviet leader (1982–84)"],
        ["1982", "Vitaly Fedorchuk", ""],
        ["1982–88", "Viktor Chebrikov", "Chairman during the 'Year of the Spy'"],
        ["1988–91", "Vladimir Kryuchkov", "Former head of foreign intelligence; led the August 1991 coup"],
        ["1991", "Vadim Bakatin", "Appointed to dismantle the KGB"],
      ] } },
    { h: "The GRU: the other Soviet intelligence service",
      p: ["The Main Intelligence Directorate (GRU) of the Soviet General Staff was military intelligence, separate from and often a rival of the KGB. It ran its own officers under military attaché and trade cover, its own illegals, and Soviet military signals intelligence and satellite reconnaissance. Fuchs's first contacts were with the GRU; Popov, Penkovsky and Polyakov were GRU officers who spied for the West. Its Moscow headquarters was nicknamed 'the Aquarium'."] },
    { h: "Size and reach",
      p: ["Exact numbers were secret. Western and Russian estimates put the KGB at roughly 400,000–500,000 people in the 1980s, including about 220,000 Border Troops, plus a much larger network of informers. The KGB also trained and advised the services of its allies, such as East Germany's Stasi, Czechoslovakia's StB, Poland's SB, Bulgaria's DS and Cuba's DGI."] },
    { h: "Successes and failures (as historians often judge them)",
      cards: [
        { t: "Successes", tag: "plus", p: "Atomic espionage (1940s); the Cambridge Five; George Blake and the Berlin Tunnel; the Walker ring; Ames and Hanssen; huge transfers of Western technology through Line X; control of Soviet society for decades." },
        { t: "Failures", tag: "minus", p: "Defectors such as Gouzenko, Golitsyn and Gordievsky; Western agents inside the GRU and KGB for years; politicized analysis (RYAN); the Afghanistan war it helped start; it could not save the Soviet system, and its own chief's coup in 1991 hastened the end." },
        { t: "Repression", tag: "q", p: "The KGB and its predecessors were responsible for mass repression: the Great Terror, the Gulag, persecution of dissidents, religious believers and national minorities. Russia has never fully opened the KGB archives." },
      ] },
    { h: "Think like a historian",
      think: [
        "The KGB was both a foreign intelligence service and a secret police. How did combining these jobs make it different from the CIA?",
        "Why do you think ideological recruits (1930s–40s) gave way to money-motivated spies by the 1970s–80s?",
        "Much of what we know about the KGB comes from defectors and the Mitrokhin notes. What are the strengths and weaknesses of these sources?",
      ] },
  ],
};

window.ESP_PAGES.compare = {
  id: "compare", title: "CIA vs. KGB: side by side", kicker: "Comparison",
  intro: "Use this table to compare the two services. Remember that each side also had other agencies (NSA, FBI, GRU, Stasi), so neither column is the whole story.",
  sections: [
    { h: "At a glance",
      table: { head: ["", "CIA (United States)", "KGB (Soviet Union)"], rows: [
        ["Founded", "1947 (National Security Act)", "1954 (successor to the Cheka, 1917)"],
        ["Answered to", "President and National Security Council; from 1975, also congressional committees", "Communist Party Politburo; no independent oversight"],
        ["Powers at home", "None by law (domestic counterintelligence belonged to the FBI)", "Secret political police, counterintelligence and border guards"],
        ["Main collection method", "Technical (satellites, aircraft, with NSA signals) plus HUMINT", "HUMINT: agents, illegals, and technology theft"],
        ["Covert action", "Coups, secret funding, propaganda, paramilitary wars", "Active measures, front groups, support for allied movements, assassination (rare after 1959)"],
        ["Analysis", "Large, professional analytic directorate; national estimates", "Weak, often shaped to please leaders"],
        ["Famous moles who betrayed it", "Aldrich Ames, Edward Lee Howard (and in the FBI, Robert Hanssen)", "Penkovsky and Polyakov (GRU), Gordievsky, Vetrov, Mitrokhin"],
        ["Headquarters", "Langley, Virginia", "Lubyanka, Moscow (foreign intelligence at Yasenevo from 1972)"],
        ["Ending", "Continues today", "Broken up in 1991 (SVR, FSB and others)"],
      ] } },
    { h: "Think like a historian",
      think: [
        "Which differences come from the services themselves, and which from the political systems they served?",
        "Both sides spied on their own citizens at times. Is there a meaningful difference between the CIA's Operation CHAOS and the KGB's Fifth Directorate? Explain with evidence.",
      ] },
  ],
};

window.ESP_PAGES.others = {
  id: "others", title: "Other intelligence services", kicker: "Allies and partners on both sides",
  intro: "The Cold War intelligence contest involved dozens of services. These were among the most important.",
  sections: [
    { h: "Western side",
      cards: [
        { t: "NSA (United States)", tag: "SIGINT", p: "Founded 1952. Codebreaking and interception worldwide; listening posts from Turkey to Japan and in space. Larger than the CIA by budget and staff." },
        { t: "FBI (United States)", tag: "CI", p: "Responsible for catching spies inside the U.S.; under J. Edgar Hoover (1924–72) it also ran COINTELPRO against domestic political groups." },
        { t: "NRO (United States)", tag: "IMINT", p: "Created 1961 to run spy satellites; its existence was secret until 1992." },
        { t: "MI6 / SIS (Britain)", tag: "HUMINT", p: "The Secret Intelligence Service: foreign spying. Penetrated by Philby and Blake, but ran Penkovsky (with the CIA) and Gordievsky. Headquarters at Century House, London, 1964–94." },
        { t: "MI5 (Britain)", tag: "CI", p: "The Security Service: counterintelligence at home. Caught Fuchs, Vassall and the Portland ring; expelled 105 Soviets in 1971." },
        { t: "GCHQ (Britain)", tag: "SIGINT", p: "Successor to Bletchley Park; NSA's closest partner under the UKUSA Agreement (1946) with Canada, Australia and New Zealand ('Five Eyes')." },
        { t: "BND (West Germany)", tag: "HUMINT", p: "Grew out of the Gehlen Organization in 1956; badly damaged by KGB mole Heinz Felfe. The BfV handled counterintelligence and caught Guillaume." },
        { t: "French services", tag: "HUMINT", p: "SDECE (renamed DGSE in 1982) for foreign intelligence; the DST for counterintelligence ran the Farewell case. The French Military Liaison Mission (MMFL) operated in East Germany." },
      ] },
    { h: "Soviet-bloc side",
      cards: [
        { t: "GRU (USSR)", tag: "Military", p: "Soviet military intelligence: attachés, illegals, signals and satellite intelligence. Rival of the KGB." },
        { t: "Stasi (East Germany)", tag: "CI · HUMINT", p: "Ministry for State Security (MfS), founded 1950. About 91,000 staff and around 170,000 informers by 1989 watched 16 million people. Its foreign arm, the HVA under Markus Wolf (1952–86), planted agents such as Guillaume and Rupp in West Germany and NATO." },
        { t: "StB (Czechoslovakia)", tag: "Active measures", p: "State Security; ran Operation Neptune and helped the KGB with disinformation and technology theft." },
        { t: "SB (Poland)", tag: "CI", p: "Security Service; hunted Solidarity activists. Poland's military intelligence was penetrated by Kukliński." },
        { t: "DS (Bulgaria)", tag: "Covert", p: "State Security; responsible for the 1978 murder of Georgi Markov with KGB technical help." },
        { t: "DGI (Cuba)", tag: "HUMINT", p: "Cuba's intelligence service, trained by the KGB; very effective at recruiting double agents against the CIA." },
      ] },
  ],
};

// Leaders shown as bands above the timeline (decimal years)
window.ESP_LEADERS = {
  dci: [
    ["Souers", 1946.06, 1946.45], ["Vandenberg", 1946.45, 1947.37], ["Hillenkoetter", 1947.37, 1950.77], ["Smith", 1950.77, 1953.15],
    ["Allen Dulles", 1953.15, 1961.91], ["McCone", 1961.91, 1965.32], ["Raborn", 1965.32, 1966.47], ["Helms", 1966.47, 1973.08],
    ["Schlesinger", 1973.08, 1973.53], ["Colby", 1973.7, 1976.08], ["Bush", 1976.08, 1977.05], ["Turner", 1977.18, 1981.05],
    ["Casey", 1981.07, 1987.08], ["Webster", 1987.4, 1991.67], ["Gates", 1991.85, 1993.05], ["Woolsey", 1993.1, 1995.05],
    ["Deutch", 1995.37, 1996.96], ["Tenet", 1997.53, 2002],
  ],
  kgb: [
    ["Merkulov (NKGB/MGB)", 1943.3, 1946.35], ["Abakumov (MGB)", 1946.35, 1951.55], ["Ignatiev (MGB)", 1951.6, 1953.2], ["Beria / Kruglov (MVD)", 1953.2, 1954.2],
    ["Serov", 1954.2, 1958.95], ["Shelepin", 1958.95, 1961.87], ["Semichastny", 1961.87, 1967.38], ["Andropov", 1967.38, 1982.4],
    ["Fedorchuk", 1982.4, 1982.96], ["Chebrikov", 1982.96, 1988.8], ["Kryuchkov", 1988.8, 1991.65], ["Bakatin", 1991.65, 1991.95],
    ["Primakov (SVR)", 1991.95, 1996.03], ["Trubnikov (SVR)", 1996.03, 2000.4], ["Lebedev (SVR)", 2000.4, 2002],
  ],
  us: [
    ["Roosevelt", 1943, 1945.28], ["Truman", 1945.28, 1953.05], ["Eisenhower", 1953.05, 1961.05], ["Kennedy", 1961.05, 1963.89],
    ["Johnson", 1963.89, 1969.05], ["Nixon", 1969.05, 1974.6], ["Ford", 1974.6, 1977.05], ["Carter", 1977.05, 1981.05],
    ["Reagan", 1981.05, 1989.05], ["Bush", 1989.05, 1993.05], ["Clinton", 1993.05, 2001.05], ["G. W. Bush", 2001.05, 2002],
  ],
  ussr: [
    ["Stalin", 1943, 1953.18], ["Malenkov / Khrushchev", 1953.18, 1955.1], ["Khrushchev", 1955.1, 1964.79], ["Brezhnev", 1964.79, 1982.86],
    ["Andropov", 1982.86, 1984.11], ["Chernenko", 1984.11, 1985.19], ["Gorbachev", 1985.19, 1991.98], ["Yeltsin (Russia)", 1991.98, 2000.0],
    ["Putin (Russia)", 2000.0, 2002],
  ],
};
