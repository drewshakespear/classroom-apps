/* How the Nazi State Worked — Nazi Party, SS and police, armed forces, occupied Europe. */
(function () {
  "use strict";
  const N = (window.NG_NODES = window.NG_NODES || []);
  const add = (...items) => N.push(...items);
  const V = "1945-05-08";

  // =====================================================================  PARTY
  const P = (o) => add(Object.assign({ sphere: "party", where: "reich", to: V, method: "hitler" }, o));
  P({ id: "partyleader", en: "Leader of the Nazi Party", de: "Führer der NSDAP", method: "self", names: [["1945-04-30", null, "Party Leadership (no Führer)", "Parteiminister"]],
    short: "Hitler's oldest office, held since 1921, and the root of his authority.",
    role: "Hitler took dictatorial control of the Party in July 1921. The Party (Nationalsozialistische Deutsche Arbeiterpartei, NSDAP) had its own offices, courts, treasury and armed wings, forming a second structure beside the state.",
    powers: ["Appoint and dismiss every senior Party leader", "Final word on Party policy and ideology", "Receive a personal oath of loyalty from all political leaders"],
    chosen: "Hitler demanded and got sole leadership from a Party meeting on 29 July 1921. After that there were no votes.",
    real: "The Party never took over the state completely. It competed with it, watched it and slowly wore it down. Membership grew from about 850,000 in January 1933 to more than 8 million by the war's end.",
    h: [[null, "1945-04-30", "hitler"], ["1945-04-30", "1945-05-02", "bormann", "Party Minister in Hitler's testament"]],
    hist: [["1933-05-01", "Membership closed after about 1.6 million newcomers joined since January."], ["1933-12-01", "The Party is declared “the bearer of the German state idea” and inseparable from the state."], ["1945-04-29", "Hitler's testament names Bormann Party Minister."]],
    law: ["Law to Secure the Unity of Party and State, 1 Dec. 1933 (RGBl. 1933 I, p. 1016)"], read: ["orlow", "kershaw-hubris"] });
  P({ id: "partychancellery", en: "Party Chancellery", de: "Partei-Kanzlei", from: "1933-04-21", parent: "partyleader",
    names: [[null, "1941-05-12", "Deputy Führer and Staff", "Stellvertreter des Führers"], ["1941-05-12", null, "Party Chancellery", "Partei-Kanzlei"]],
    short: "The Party's lever on the state: checked laws and official appointments.",
    role: "Hess's office, run by his chief of staff Bormann, made sure ministries followed the Party line. After Hess flew to Scotland it was renamed and came directly under Bormann.",
    powers: ["Take part in drafting all laws (from July 1934)", "Approve the appointment and promotion of senior civil servants (from September 1935)", "Pass Hitler's orders to the Gauleiter", "Push anti-Jewish and anti-church policy"],
    chosen: "Hess was named by Hitler on 21 April 1933 and joined the cabinet in December 1933. Bormann was named by Hitler in May 1941.",
    real: "Modest under Hess. Under Bormann it became one of the strongest offices in the state, because he was at Hitler's side daily and decided what he saw. In April 1943 he also became “Secretary to the Führer.”",
    h: [["1933-04-21", "1941-05-12", "hess"], ["1941-05-12", "1945-05-02", "bormann"]],
    hist: [["1933-04-21", "Hess becomes Deputy Führer."], ["1934-07-27", "Must be consulted on all draft laws."], ["1941-05-10", "Hess flies to Scotland."], ["1941-05-12", "Renamed Party Chancellery under Bormann."], ["1943-04-12", "Bormann becomes Secretary to the Führer."]], read: ["orlow", "longerich-party", "broszat"] });
  P({ id: "reichsleitung", en: "Party Directorate", de: "Reichsleitung (Reichsleiter)", parent: "partyleader",
    short: "National Party offices, each under a Reichsleiter (Reich leader).",
    role: "About 18 men held the title Reichsleiter, the highest Party rank below Hitler. Each ran a specialty. They never met as a decision-making body.",
    powers: ["Run Party finances, courts, training, press and organization"],
    chosen: "Named by Hitler. The title was formalized on 2 June 1933.",
    real: "Their influence depended on the person: Himmler and Goebbels mattered greatly, others hardly at all.",
    hist: [["1933-06-02", "Title of Reichsleiter given to 16 men."]], read: ["orlow"] });
  const D = (o) => P(Object.assign({ parent: "reichsleitung", chip: true }, o));
  D({ id: "p-treasurer", en: "Party Treasurer", de: "Reichsschatzmeister", short: "Money and membership.", role: "Controlled Party property, dues, donations and the card file of members.", powers: ["Party finances", "Membership records", "Audit of all Party branches"], chosen: "Named by Hitler in 1925, with full power of attorney.", real: "Quiet but independent; even Bormann could not override him.", h: [[null, V, "schwarz"]], hist: [["1935-03-29", "State audits of the Party are ruled out; Schwarz alone oversees its money."]], read: ["orlow"] });
  D({ id: "p-org", en: "Organization Leader", de: "Reichsorganisationsleiter", short: "Structure and training.", role: "Set up the Party's ranks, uniforms and training “Order Castles,” and published its organization handbook.", powers: ["Training of Party leaders", "Rules on ranks and structure"], chosen: "Named by Hitler after Gregor Strasser resigned in December 1932.", real: "Ley constantly fought Hess and Bormann over who ran the Party's staff.", h: [[null, V, "ley"]], hist: [["1932-12-08", "Strasser resigns; his powerful office is split up."]], read: ["orlow"] });
  D({ id: "p-court", en: "Party Supreme Court", de: "Oberstes Parteigericht", short: "Discipline of members.", role: "Heard cases against Party members and could expel them.", powers: ["Expel or punish members"], chosen: "Buch was named by Hitler.", real: "Protected insiders: after Kristallnacht it excused men who had murdered Jews. Hitler stripped Buch of independence in 1942.", h: [[null, V, "buch"]], hist: [["1939-02-13", "Report on Kristallnacht murders recommends no punishment in most cases."]], read: ["orlow"] });
  D({ id: "p-prop", en: "Party Propaganda Office", de: "Reichspropagandaleitung", short: "Rallies and campaigns.", role: "Ran rallies, posters and speakers. Goebbels merged its work with his ministry.", powers: ["Party campaigns, films and speakers"], chosen: "Goebbels was named by Hitler in 1930.", real: "A clear example of one man holding matching Party and state offices.", h: [[null, "1945-05-01", "goebbels"]], hist: [], read: ["longerich-goeb"] });
  D({ id: "p-press", en: "Press Offices", de: "Reichspressechef / Reichsleiter für die Presse", short: "Dietrich and Amann.", role: "Dietrich handled press policy at Hitler's headquarters; Amann bought up newspapers for the Party's publishing house.", powers: ["Party press", "Ownership of most newspapers"], chosen: "Both named by Hitler.", real: "Dietrich's daily contact with Hitler let him bypass Goebbels.", h: [[null, "1945-03-30", "dietrich"], [null, V, "amann"]], hist: [], read: ["longerich-goeb"] });
  D({ id: "p-ideology", en: "Rosenberg Offices", de: "Außenpolitisches Amt; Amt Rosenberg", from: "1933-04-01", short: "Foreign policy and ideology.", role: "Party offices for foreign policy and for “supervising” ideological training. Rosenberg's task force later looted art, books and Jewish cultural property across Europe.", powers: ["Ideological training", "Party foreign policy bureau", "Looting task force (ERR, from 1940)"], chosen: "Named by Hitler (foreign policy office 1 April 1933, ideology January 1934).", real: "Little influence until the ERR and his Eastern ministry.", h: [["1933-04-01", V, "rosenberg"]], hist: [["1934-01", "Given oversight of the Party's ideological training."]], read: ["evans-power"] });

  P({ id: "sa", en: "Storm Troopers (SA)", de: "Sturmabteilung", parent: "partyleader",
    short: "The Party's street army; broken as a power in June 1934.",
    role: "The brown-shirted SA provided the violence that helped the Nazis take power: beating opponents, running early camps and enforcing boycotts. By 1934 it had about four million men, and Röhm wanted it to replace the army.",
    powers: ["Street violence and intimidation", "Auxiliary police (Feb.–Aug. 1933)", "After 1934: pre-military training and mass events"],
    chosen: "Hitler was supreme SA leader; he named the chief of staff who actually ran it.",
    real: "In the purge of 30 June–2 July 1934 the SS murdered Röhm, other SA leaders and conservative critics, at least 85 people and probably more. The SA lost most of its power but led much of the Kristallnacht violence in 1938.",
    h: [[null, "1934-07-01", "rohm"], ["1934-07-01", "1943-05-02", "lutze"], ["1943-08-18", V, "schepmann"]],
    hist: [["1933-02-22", "SA men become auxiliary police in Prussia."], ["1933-04-01", "Enforces the one-day boycott of Jewish businesses."], ["1934-06-30", "“Night of the Long Knives.”"], ["1938-11-09", "Leads attacks on synagogues, homes and shops."]], read: ["evans-coming", "siemens"] });
  P({ id: "hj", en: "Hitler Youth", de: "Hitlerjugend (HJ), Bund Deutscher Mädel (BDM)", parent: "partyleader",
    short: "Party youth organization; membership compulsory by 1939.",
    role: "Organized boys and girls aged 10 to 18 with sport, camps, drill and propaganda, and shut down or absorbed other youth groups.",
    powers: ["Control of nearly all youth activity", "From December 1936: a supreme Reich authority under Hitler", "Patrols that policed other young people"],
    chosen: "Reich Youth Leader named by Hitler. Units were led by older youths appointed from above.",
    real: "Both Party and state office, it weakened schools, churches and parents. Some young people, such as the Edelweiss Pirates, resisted it. In 1945 boys were sent into battle.",
    h: [[null, "1940-08-08", "schirach"], ["1940-08-08", V, "axmann"]],
    hist: [["1933-06-17", "Schirach becomes Youth Leader of the German Reich."], ["1936-12-01", "Hitler Youth Law."], ["1939-03-25", "Service made compulsory for ages 10 to 18."]], law: ["Hitler Youth Law, 1 Dec. 1936 (RGBl. 1936 I, p. 993)"], read: ["evans-power", "kater"] });
  P({ id: "affiliated", en: "Affiliated Organizations", de: "Gliederungen und angeschlossene Verbände", parent: "partyleader",
    short: "Mass organizations that reached into work, family and leisure.",
    role: "The Party set up organizations for workers, women, drivers, students, teachers, lawyers, doctors, officials and farmers. Independent clubs and unions were banned or absorbed.",
    powers: ["Enroll, train and watch their members", "Collect dues and donations"],
    chosen: "Leaders named by Hitler or senior Party leaders.",
    real: "Joining was often the price of a career. For many Germans this was the part of the regime they met every day.",
    hist: [["1933-05-02", "SA and SS occupy trade union offices across Germany."]], read: ["evans-power"] });
  const F = (o) => P(Object.assign({ parent: "affiliated", chip: true }, o));
  F({ id: "f-daf", en: "German Labor Front", de: "Deutsche Arbeitsfront (DAF)", from: "1933-05-10", short: "Replaced trade unions.", role: "Took over the property of the banned unions and enrolled workers and employers alike. Its “Strength through Joy” (KdF) program offered cheap vacations and events.", powers: ["Membership of over 20 million", "Leisure and factory programs", "No right to bargain over wages or strike"], chosen: "Ley was named by Hitler.", real: "Rich, huge and corrupt; it rivaled the Labor and Economics ministries but could not set wages.", h: [["1933-05-10", V, "ley"]], hist: [["1933-05-10", "Founded eight days after the unions were crushed."], ["1933-11-27", "“Strength through Joy” founded."]], read: ["evans-power", "tooze"] });
  F({ id: "f-women", en: "Women's League", de: "NS-Frauenschaft", short: "Women's organization.", role: "Promoted motherhood, housekeeping and Nazi ideas about family and “race.”", powers: ["Training courses and propaganda for women"], chosen: "Scholtz-Klink was named by Party leaders in February 1934.", real: "Women were kept out of high office: there were none in the cabinet or the Reichstag. Yet many worked for the regime as nurses, secretaries, teachers and camp guards.", h: [["1934-02-24", V, "scholtz"]], hist: [], read: ["evans-power", "stephenson"] });
  F({ id: "f-nsv", en: "People's Welfare", de: "NS-Volkswohlfahrt (NSV)", from: "1933-05-03", short: "Charity for “valuable” Germans.", role: "Provided welfare, kindergartens and the Winter Relief collection, but only to people the regime considered racially and politically acceptable.", powers: ["Welfare and street collections"], chosen: "Hilgenfeldt was chosen by Goebbels and confirmed by Hitler.", real: "Second-largest mass organization after the Labor Front. Giving was “voluntary” in name only.", h: [["1933-05-03", V, "hilgenfeldt"]], hist: [["1933-05-03", "Becomes the Party's official welfare body."]], read: ["evans-power"] });
  F({ id: "f-food", en: "Reich Food Estate", de: "Reichsnährstand", from: "1933-09-13", short: "Compulsory farmers' body.", role: "Everyone who grew, processed or sold food had to belong. It set prices and quotas.", powers: ["Farm prices, quotas and markets"], chosen: "Its head, the Reich Farmers' Leader, was also the agriculture minister.", real: "Legally a public body, not a Party branch, but tightly joined to both.", h: [["1933-09-13", "1942-05-23", "darre"], ["1942-05-23", V, "backe", "acting"]], hist: [["1933-09-13", "Created."]], read: ["tooze"] });

  // ----- Party in the regions
  P({ id: "gauleiter", en: "Gauleiter", de: "Gauleiter", where: "region", parent: "partyleader",
    short: "Hitler's regional Party bosses: 32 in the mid-1930s, 42 at the peak.",
    role: "Each ran a Party region (Gau). Most were old comrades of Hitler, and most collected state offices too, as Reich Governors or provincial presidents.",
    powers: ["Command the Party in the region and choose local leaders", "Influence appointments and local policy", "From 1939–42, as Reich Defense Commissioners: civil defense, evacuation, labor and food supply"],
    chosen: "Appointed and dismissed by Hitler alone, for loyalty more than skill.",
    real: "They saw themselves as answerable only to Hitler, ignored ministers and often built corrupt local empires. Many pushed to be first to deport all Jews from their Gau. Hitler rarely removed one: Julius Streicher of Franconia, sidelined in 1940, was an exception.",
    h: [[null, "1945-05-01", "goebbels", "Berlin"], [null, V, "sauckel", "Thuringia"], [null, V, "koch", "East Prussia"], [null, V, "terboven", "Essen"], [null, V, "lohse", "Schleswig-Holstein"], ["1940-08-08", V, "schirach", "Vienna"], ["1942-11-02", V, "giesler", "Munich–Upper Bavaria (acting from June 1942)"]],
    hist: [["1938-05-23", "Seven Gaue set up in annexed Austria."], ["1939-09-01", "Fifteen are made Reich Defense Commissioners."], ["1942-11-16", "All Gauleiter become Reich Defense Commissioners."]], read: ["orlow", "broszat", "noakes4"] });
  P({ id: "rdc", en: "Reich Defense Commissioners", de: "Reichsverteidigungskommissare", where: "region", from: "1939-09-01", parents: [[null, null, "defencecouncil"]], method: "exofficio",
    short: "Gauleiter with wartime power over civil administration.",
    role: "They coordinated civil defense, food, labor and evacuation, giving Party bosses legal authority over state offices in their area.",
    powers: ["Give orders to civil authorities in the region", "Air-raid response, evacuation, labor call-ups", "From September 1944: raise the Volkssturm"],
    chosen: "Given to selected Gauleiter in 1939 (one per military district) and to every Gauleiter from November 1942.",
    real: "This made the regional Party boss the real government on the ground by 1943–45, as ministries in bombed Berlin lost their grip.",
    hist: [["1939-09-01", "Fifteen appointed."], ["1942-11-16", "Extended to all 42 Gaue."], ["1945-03-19", "“Nero Decree” orders them to destroy infrastructure; many, urged by Speer, do not fully comply."]], read: ["noakes4", "kershaw-end"] });

  // ----- Party locally
  P({ id: "kreisleiter", en: "District Leader", de: "Kreisleiter", where: "local", parent: "gauleiter",
    short: "Full-time Party boss of a county or city.",
    role: "Controlled Party activity in the district and pressed the county commissioner and mayors to follow the Party's wishes.",
    powers: ["Judge the “political reliability” of officials, teachers and applicants", "Propose mayors and councilors under the 1935 Municipal Code"],
    chosen: "Appointed by Hitler on the Gauleiter's proposal.", method: "hitler",
    real: "A bad report could end a career or cancel a benefit, so officials learned to consult him first.", hist: [], read: ["orlow", "noakes2"] });
  P({ id: "ortsgruppe", en: "Local Group Leader", de: "Ortsgruppenleiter", where: "local", parent: "kreisleiter", method: "superior",
    short: "Party leader of a village or neighborhood.",
    role: "Organized meetings, collections and flag days, and wrote assessments of residents.",
    powers: ["Political assessments of individuals", "Local Party events and collections", "Wartime: notices of soldiers' deaths, ration and air-raid help"],
    chosen: "Appointed by the Gauleiter on the Kreisleiter's proposal; usually unpaid.",
    real: "The everyday face of the Party, often resented, sometimes useful to neighbors.", hist: [], read: ["noakes2"] });
  P({ id: "blockleiter", en: "Block Leader", de: "Blockleiter (“Blockwart”)", where: "local", parent: "ortsgruppe", method: "superior",
    short: "Party volunteer for roughly 40 to 60 households.",
    role: "Collected dues and donations, handed out propaganda, kept a card file on households and reported grumbling.",
    powers: ["Household files", "Report “hostile” remarks"],
    chosen: "Appointed by the local Party leadership.",
    real: "Hundreds of thousands served by the war years. They made people careful about what they said, even at home.", hist: [], read: ["evans-power"] });

  // =====================================================================  SS AND POLICE
  const X = (o) => add(Object.assign({ sphere: "ss", where: "reich", to: V, method: "superior" }, o));
  X({ id: "rfss", en: "Reichsführer-SS", de: "Reichsführer-SS", parents: [[null, "1934-07-20", "sa"], ["1934-07-20", null, "partyleader"]], method: "hitler",
    short: "Himmler: head of the SS and, from 1936, of all German police.",
    role: "The SS began as Hitler's bodyguard within the SA. Under Himmler it became a self-declared racial elite that ran the secret police, the concentration camps, its own army and settlement policy, and was the main organizer of the Holocaust.",
    powers: ["Command the SS and its courts", "From 17 June 1936: command all police", "From 7 October 1939: “Germanization” and resettlement in the East", "From August 1943: Interior Minister", "From July 1944: command the Replacement Army"],
    chosen: "Appointed by Hitler on 6 January 1929. SS motto: “My honor is loyalty,” meaning loyalty to Hitler personally.",
    real: "A state within the state. It drew power from joining a Party body (SS) to a state one (police), so neither law nor ministry could control it.",
    h: [[null, "1945-04-29", "himmler"], ["1945-04-29", "1945-05-08", "hanke", "named in Hitler's testament"]],
    hist: [["1933-03-22", "Dachau opens under Himmler's control as Munich police chief."], ["1934-04-20", "Takes charge of the Gestapo in Prussia."], ["1934-07-20", "SS made independent of the SA after the purge."], ["1936-06-17", "Named Chief of the German Police."], ["1939-10-07", "Named Reich Commissioner for the Consolidation of German Nationhood."], ["1943-08-24", "Named Interior Minister."], ["1945-04-28", "Hitler learns of his secret peace offer and dismisses him."]], read: ["longerich-himm", "krausnick"] });
  X({ id: "police", en: "Chief of the German Police", de: "Chef der Deutschen Polizei im Reichsministerium des Innern", from: "1936-06-17", parents: [[null, null, "rfss"]], method: "hitler",
    short: "State office that put every police force under Himmler.",
    role: "For the first time Germany had one national police. The job sat inside the Interior Ministry on paper, but Himmler held it together with his Party rank as Reichsführer-SS.",
    powers: ["Command of the uniformed, criminal and secret police", "Attend cabinet when police matters arose"],
    chosen: "Appointed by Hitler's decree, on terms Himmler negotiated with Frick.",
    real: "The combined title “Reichsführer-SS and Chief of the German Police” shows the trick: he was Frick's subordinate in one role and Hitler's in the other, so he simply used the second.",
    h: [["1936-06-17", "1945-04-29", "himmler"]], hist: [["1936-06-26", "Himmler splits the police into Order Police and Security Police."]], law: ["Decree of 17 June 1936 (RGBl. 1936 I, p. 487)"], read: ["longerich-himm", "krausnick"] });
  X({ id: "orpo", en: "Order Police", de: "Ordnungspolizei (Orpo)", from: "1936-06-26", parent: "police",
    short: "Uniformed police: city, rural and municipal.",
    role: "Regular uniformed policing in Germany. In occupied Europe its battalions guarded ghettos, rounded up Jews for deportation and carried out mass shootings.",
    powers: ["Everyday policing", "Police battalions in occupied Europe"],
    chosen: "Chief named by Himmler; officers were career policemen, many of them SS members.",
    real: "Historian Christopher Browning's study of Reserve Police Battalion 101 shows how middle-aged reservists became killers.",
    h: [["1936-06-26", "1943-08-31", "daluege"], ["1943-08-31", V, "wunnenberg"]], hist: [["1942-07-13", "Reserve Police Battalion 101 murders about 1,500 Jews at Józefów, Poland."]], read: ["browning"] });
  X({ id: "rsha", en: "Reich Security Main Office", de: "Reichssicherheitshauptamt (RSHA)", from: "1936-06-26", parent: "police",
    names: [[null, "1939-09-27", "Security Police (Sipo)", "Sicherheitspolizei (Sipo)"], ["1939-09-27", null, "Reich Security Main Office (RSHA)", "Reichssicherheitshauptamt (RSHA)"]],
    short: "Gestapo, criminal police and SD under one chief.",
    role: "In 1936 Heydrich's Security Police joined the Gestapo and criminal police. In September 1939 the SS intelligence service (SD) was added and the whole was named the RSHA. It directed the Einsatzgruppen (mobile killing units) and organized the deportation of Europe's Jews.",
    powers: ["Protective custody: jail anyone without trial", "Intelligence on opponents and public opinion", "Deploy the Einsatzgruppen", "Coordinate the “Final Solution”"],
    chosen: "Chief chosen by Himmler with Hitler's approval. Many department heads were young lawyers with doctorates.",
    real: "The clearest fusion of Party and state: the SD was a Party body, the Gestapo and Kripo state agencies.",
    h: [["1936-06-26", "1942-06-04", "heydrich"], ["1942-06-04", "1943-01-30", "himmler", "ran it himself"], ["1943-01-30", V, "kaltenbrunner"]],
    hist: [["1939-09-27", "RSHA created."], ["1941-06-22", "Einsatzgruppen follow the army into the Soviet Union and begin mass shootings."], ["1942-01-20", "Heydrich chairs the Wannsee Conference."]], read: ["wildt-gen", "longerich-hol", "krausnick"] });
  X({ id: "gestapo", en: "Gestapo", de: "Geheime Staatspolizei", from: "1933-04-26", parents: [[null, "1934-04-20", "prussia"], ["1934-04-20", "1936-06-26", "rfss"], ["1936-06-26", null, "rsha"]],
    short: "Secret state police. No court could review its actions.",
    role: "Began as Göring's political police in Prussia. It hunted opponents, enforced racial laws and policed foreign workers. In the RSHA it was Office IV; its section IV B 4 under Adolf Eichmann organized deportation trains.",
    powers: ["Arrest and hold people indefinitely in “protective custody”", "Send people to concentration camps", "Interrogate with torture", "From February 1936: exempt from review by administrative courts"],
    chosen: "Officers were mostly career detectives. Leaders were chosen by Göring, then by Himmler and Heydrich.",
    real: "It was smaller than people believed (about 32,000 staff in 1944 for all of Germany and occupied Europe) and depended heavily on denunciations from the public.",
    h: [["1933-04-26", "1934-04-20", "diels", "with a short break"], ["1934-04-22", "1939-09-27", "heydrich"], ["1939-09-27", V, "muller"]],
    hist: [["1933-04-26", "Created by Göring in Prussia."], ["1934-04-20", "Himmler takes charge; Heydrich becomes its chief."], ["1936-02-10", "Prussian law puts its actions beyond the courts."], ["1939-09-27", "Becomes Office IV of the RSHA."]], read: ["gellately", "johnson"] });
  X({ id: "kripo", en: "Criminal Police", de: "Kriminalpolizei (Kripo)", from: "1936-06-26", parents: [[null, null, "rsha"]],
    short: "Detectives, turned to “preventive” detention.",
    role: "Investigated ordinary crime but also sent people it labeled “asocial” or “habitual criminals” to camps, and led the persecution of Roma and Sinti.",
    powers: ["Criminal investigation", "“Preventive custody” in camps without trial (from December 1937)"],
    chosen: "Career detectives; Nebe was appointed by Himmler.",
    real: "Its ordinary professional image hid a large part in persecution.",
    h: [["1936-07-01", "1944-07-24", "nebe"]], hist: [["1937-12-14", "Preventive custody decree."], ["1938-12-08", "Himmler's decree on “combating the Gypsy plague.”"], ["1942-12-16", "Himmler orders most Roma and Sinti in the Reich deported to Auschwitz."]], read: ["wachs-prisons"] });
  X({ id: "sd", en: "Security Service (SD)", de: "Sicherheitsdienst des Reichsführers-SS", parents: [[null, "1939-09-27", "rfss"], ["1939-09-27", null, "rsha"]],
    short: "The SS's own intelligence service.",
    role: "A Party body that collected information on opponents and wrote regular reports on what Germans were saying and thinking.",
    powers: ["Party's only intelligence service (from June 1934)", "Secret reports on public opinion", "Foreign intelligence (absorbed the Abwehr in 1944)"],
    chosen: "Built by Heydrich from 1931 on Himmler's orders; it recruited young graduates.",
    real: "It could not make arrests itself, but its men led many Einsatzgruppen units.",
    h: [[null, "1942-06-04", "heydrich"], ["1942-06-04", "1943-01-30", "himmler"], ["1943-01-30", V, "kaltenbrunner"]],
    hist: [["1934-06-09", "Becomes the Party's sole intelligence service."], ["1939-09-27", "Joins the RSHA as Offices III (home) and VI (foreign)."]], read: ["wildt-gen"] });
  X({ id: "camps", en: "Concentration Camps", de: "Konzentrationslager; Inspektion der Konzentrationslager (IKL)", from: "1933-03-22", parents: [[null, "1942-03-16", "rfss"], ["1942-03-16", null, "wvha"]],
    short: "Prisons outside the law, run by the SS.",
    role: "Early camps held political opponents. Later prisoners included Jews, Roma and Sinti, Jehovah's Witnesses, gay men, people called “asocial,” resistance fighters and prisoners of war. From 1942 camps supplied slave labor, and Auschwitz and Majdanek were also killing centers.",
    powers: ["Hold prisoners without trial or time limit", "SS courts alone could judge guards"],
    chosen: "Inspectors and commandants were appointed by Himmler.",
    real: "About 1.65 million people were registered in the camps and around one million of them died, not counting about one million Jews murdered on arrival at Auschwitz. Chełmno, Bełżec, Sobibór and Treblinka were separate killing centers outside this administration.",
    h: [["1934-07-04", "1939-11-14", "eicke"], ["1939-11-15", V, "glucks"]],
    hist: [["1933-03-22", "Dachau opens, one of dozens of early camps."], ["1934-07-04", "Eicke named Inspector of Concentration Camps."], ["1938-11-10", "About 26,000 to 30,000 Jewish men are sent to camps after Kristallnacht."], ["1942-03", "Placed under the WVHA to exploit prisoners' labor."], ["1945-01-27", "Soviet troops liberate Auschwitz."]], read: ["wachs-kl", "hilberg"] });
  X({ id: "wvha", en: "SS Economic Office (WVHA)", de: "SS-Wirtschafts-Verwaltungshauptamt", from: "1942-02-01", parent: "rfss",
    short: "SS finances, businesses and, from March 1942, the camps.",
    role: "Managed SS companies, supplies and building, and rented prisoners to German industry.",
    powers: ["Run the camp system and its labor", "SS businesses and construction", "Collect property stolen from murdered Jews"],
    chosen: "Pohl was appointed by Himmler.",
    real: "Its aim of profitable slave labor clashed with the RSHA's aim of killing. Huge numbers of prisoners were worked to death.",
    h: [["1942-02-01", V, "pohl"]], hist: [["1942-02-01", "Formed by merging earlier SS offices."]], read: ["wachs-kl", "tooze"] });
  X({ id: "waffenss", en: "Waffen-SS", de: "Waffen-SS (earlier SS-Verfügungstruppe)", from: "1934-09-24", parent: "rfss",
    names: [[null, "1940-03-01", "Armed SS Units", "SS-Verfügungstruppe, Leibstandarte"], ["1940-03-01", null, "Waffen-SS", "Waffen-SS"]],
    short: "The SS's own army.",
    role: "Began as armed units for “special tasks” and Hitler's bodyguard regiment, and grew to about 38 divisions, many recruited or conscripted outside Germany.",
    powers: ["Fight at the front under army command", "Remain under Himmler for personnel, training and discipline"],
    chosen: "Officers appointed by Himmler. Early recruits were volunteers; many later ones were conscripted.",
    real: "Broke the army's monopoly on armed force. Units committed many massacres, including at Oradour-sur-Glane. Nuremberg judged the whole SS a criminal organization.",
    hist: [["1934-09-24", "Defense Ministry accepts a standing armed SS force."], ["1938-08-17", "Hitler decree makes it a permanent armed force at his disposal."], ["1940-03", "The name Waffen-SS comes into official use around this time."]], read: ["longerich-himm", "wegner"] });
  X({ id: "rkf", en: "Reich Commissioner for the Consolidation of German Nationhood", de: "Reichskommissar für die Festigung deutschen Volkstums (RKF)", from: "1939-10-07", parent: "rfss", method: "hitler",
    short: "Himmler's office for “Germanizing” the East.",
    role: "Expelled Poles and Jews from annexed land and settled ethnic Germans in their homes. Its planners wrote “General Plan East,” which foresaw removing tens of millions of people.",
    powers: ["Resettle ethnic Germans", "Expel populations and seize land"],
    chosen: "Himmler was named by Hitler's secret decree of 7 October 1939.",
    real: "Gave the SS power over population policy across occupied Eastern Europe.",
    h: [["1939-10-07", "1945-04-29", "himmler"]], hist: [["1939-10-07", "Created."]], read: ["mazower", "longerich-himm"] });
  X({ id: "hsspf", en: "Higher SS and Police Leaders", de: "Höhere SS- und Polizeiführer (HSSPF)", where: "region", from: "1937-11-13", parent: "rfss", method: "superior",
    short: "Himmler's personal deputies in each region and occupied territory.",
    role: "They linked all SS and police branches in one area and could take command in Himmler's name.",
    powers: ["Coordinate SS and all police in the region", "In occupied territory: direct anti-partisan war, ghettos and mass murder"],
    chosen: "Picked by Himmler and formally appointed by Hitler; answerable to Himmler.",
    real: "Weak inside Germany, where the main offices kept control; very powerful in the East, where they led many of the worst massacres.",
    hist: [["1937-11-13", "Created by decree in case of mobilization."], ["1941-09-29", "Babyn Yar: 33,771 Jews murdered near Kyiv in two days by SS and police under HSSPF Jeckeln, with army help."]], read: ["longerich-himm", "krausnick"] });
  X({ id: "stapo-local", en: "Local Police and Gestapo Offices", de: "Schutzpolizei, Gendarmerie, Staatspolizei(leit)stellen", where: "local", parents: [[null, "1936-06-17", "land-gov"], ["1936-06-17", "1937-11-13", "police"], ["1937-11-13", null, "hsspf"]],
    short: "The police people actually met.",
    role: "Uniformed police on the beat, rural gendarmes and Gestapo branch offices in larger cities.",
    powers: ["Enforce bans, curfews and the yellow star (from September 1941)", "Take denunciations", "Escort people being deported"],
    chosen: "Career officers under state governments until 1936, then under Himmler.",
    real: "Gestapo branches had few staff, so they relied on local police, town halls and neighbors' reports.",
    hist: [["1941-09-19", "Jews aged six and over in Germany must wear the yellow star."]], read: ["gellately", "johnson"] });

  // =====================================================================  ARMED FORCES
  const W = (o) => add(Object.assign({ sphere: "forces", where: "reich", to: "1945-05-24", method: "hitler" }, o));
  W({ id: "okw", en: "Armed Forces High Command (OKW)", de: "Oberkommando der Wehrmacht", parents: [[null, "1934-08-02", "president"], ["1934-08-02", null, "chancellor"]],
    names: [[null, "1935-05-21", "Minister of Defense", "Reichswehrminister"], ["1935-05-21", "1938-02-04", "War Minister and Commander-in-Chief", "Reichskriegsminister und Oberbefehlshaber der Wehrmacht"]],
    methods: [[null, "1934-08-02", "president"], ["1934-08-02", null, "hitler"]],
    short: "Hitler's military staff from 1938; before that, Blomberg's ministry.",
    role: "Until 1938 a minister commanded the armed forces under the head of state. On 4 February 1938 Hitler abolished the ministry, took command himself and used the OKW as his staff.",
    powers: ["Pass on Hitler's military orders", "Plan operations outside the Eastern Front (from about 1941)", "Military intelligence, prisoners of war, war economy"],
    chosen: [[null, "1938-02-04", "Blomberg was named by Hindenburg before the rest of the cabinet."], ["1938-02-04", null, "Keitel was chosen by Hitler, who wanted an obedient office manager rather than a rival."]],
    real: "It never became a true joint command. The army, navy and air force chiefs each went straight to Hitler. It passed on criminal orders such as the Commissar Order and the “Night and Fog” decree.",
    h: [["1933-01-30", "1938-01-27", "blomberg"], ["1938-02-04", "1945-05-13", "keitel"]],
    hist: [["1934-08-02", "Soldiers swear “unconditional obedience” to Hitler by name."], ["1935-03-16", "Conscription returns, breaking the Treaty of Versailles."], ["1938-02-04", "Blomberg–Fritsch affair: ministry abolished, OKW created."], ["1941-06-06", "Commissar Order: captured Soviet political officers are to be shot."], ["1945-05-08", "Keitel signs the surrender in Berlin."]], law: ["Decree on the Leadership of the Armed Forces, 4 Feb. 1938 (RGBl. 1938 I, p. 111)"], read: ["megargee", "muller-army"] });
  W({ id: "okh", en: "Army (OKH)", de: "Heer; Oberkommando des Heeres", parent: "okw", names: [[null, "1935-06-01", "Army Command", "Heeresleitung"]],
    short: "The largest service and the only one that could have overthrown Hitler.",
    role: "Grew from 100,000 men in 1933 to millions. Its General Staff planned the campaigns; from the winter of 1941 it ran only the war against the Soviet Union.",
    powers: ["Command land forces", "Govern areas behind the front", "Planning by the Army General Staff"],
    chosen: "Commander named by the head of state. In December 1941 Hitler named himself.",
    real: "Generals welcomed rearmament and mostly obeyed. The army took part in war crimes: about 3 million Soviet prisoners of war died in German custody. A minority of officers tried to kill Hitler on 20 July 1944.",
    h: [[null, "1934-01-31", "hammerstein"], ["1934-02-01", "1938-02-04", "fritsch"], ["1938-02-04", "1941-12-19", "brauchitsch"], ["1941-12-19", "1945-04-30", "hitler"], ["1945-04-30", "1945-05-08", "schorner", "named in Hitler's testament"]],
    hist: [["1938-08-18", "Chief of Staff Ludwig Beck resigns over plans for war; Franz Halder follows him."], ["1941-12-19", "Hitler takes personal command."], ["1942-09-24", "Halder dismissed as chief of staff; replaced by Kurt Zeitzler."], ["1944-07-20", "Bomb plot by army officers fails."]], read: ["megargee", "muller-army"] });
  W({ id: "okm", en: "Navy (OKM)", de: "Kriegsmarine; Oberkommando der Marine", parent: "okw", names: [[null, "1935-06-01", "Naval Command", "Marineleitung"]],
    short: "The smallest service; best known for U-boats.",
    role: "Built and commanded the fleet and submarines.",
    powers: ["Naval war and U-boats", "Coastal defense"],
    chosen: "Commander named by the head of state, later by Hitler.",
    real: "Raeder lost Hitler's trust over the surface fleet. Dönitz won it through loyalty and U-boats, which helps explain why he was named successor.",
    h: [[null, "1943-01-30", "raeder"], ["1943-01-30", "1945-05-01", "donitz"], ["1945-05-01", "1945-05-23", "friedeburg"]],
    hist: [["1935-06-18", "Anglo-German Naval Agreement permits a larger fleet."], ["1943-01-30", "Dönitz replaces Raeder."]], read: ["evans-war"] });
  W({ id: "okl", en: "Air Force (Luftwaffe)", de: "Luftwaffe; Oberkommando der Luftwaffe", from: "1935-03-01", parent: "okw",
    short: "Göring's service: new, favored and independent-minded.",
    role: "Built in secret from 1933 and revealed in March 1935. It also controlled paratroopers, anti-aircraft guns and its own infantry divisions.",
    powers: ["Air war and air defense", "Paratroopers and field divisions"],
    chosen: "Göring was named by Hitler. As a cabinet minister he outranked his nominal boss at the OKW in influence.",
    real: "Göring's rank protected it from criticism. Failures over Britain, at Stalingrad and against Allied bombing ruined his standing.",
    h: [["1935-03-01", "1945-04-23", "goring"], ["1945-04-26", "1945-05-08", "greim"]],
    hist: [["1935-03-01", "Officially founded."], ["1940-07-19", "Göring made Reichsmarschall."], ["1945-04-23", "Göring offers to take over the leadership and is stripped of office."]], read: ["evans-war", "tooze"] });
  W({ id: "abwehr", en: "Military Intelligence", de: "Abwehr", to: "1944-02-18", parent: "okw", method: "superior",
    short: "Foreign intelligence; swallowed by the SS in 1944.",
    role: "Collected foreign intelligence and ran counterespionage and sabotage.",
    powers: ["Espionage and counterintelligence"],
    chosen: "A naval or army officer named by the war minister, later the OKW.",
    real: "Rivaled the SD for years. Several of its officers, including Hans Oster, worked against Hitler.",
    h: [["1935-01-01", "1944-02-12", "canaris"]], hist: [["1935-01-01", "Canaris takes over."], ["1944-02-18", "Hitler orders one intelligence service under Himmler."]], read: ["evans-war"] });
  W({ id: "replacement", en: "Replacement Army", de: "Ersatzheer", from: "1939-09-01", to: V, parent: "okh",
    short: "Training and equipment at home; the base for the July 1944 plot.",
    role: "Trained recruits, supplied equipment and controlled troops inside Germany.",
    powers: ["Training and recruitment", "Weapons procurement", "Troops for “internal unrest” (Operation Valkyrie)"],
    chosen: "Named by Hitler.",
    real: "Its Valkyrie plan, meant to put down revolts, was turned by Stauffenberg into a plan for a coup. When it failed, Hitler gave the command to Himmler that same day.",
    h: [["1939-09-01", "1944-07-20", "fromm"], ["1944-07-20", "1945-04-29", "himmler"]], hist: [["1944-07-20", "Himmler replaces Fromm after the plot."]], read: ["megargee", "evans-war"] });
  W({ id: "milcourt", en: "Reich Court-Martial", de: "Reichskriegsgericht", from: "1936-10-01", to: V, parent: "okw", method: "career",
    short: "Highest military court.",
    role: "Tried treason and refusal to serve, including Jehovah's Witnesses and members of the “Red Orchestra” resistance network.",
    powers: ["Serious military cases", "Resistance and conscientious objector cases"],
    chosen: "Senior officers and military judges appointed by Hitler.",
    real: "Military courts of all kinds passed about 30,000 death sentences; roughly 20,000 or more were carried out.",
    hist: [["1936-10-01", "Begins work."]], read: ["evans-war"] });
  W({ id: "wehrkreis", en: "Military Districts", de: "Wehrkreise", where: "region", parents: [[null, "1939-09-01", "okh"], ["1939-09-01", null, "replacement"]], to: V, method: "superior",
    short: "Regional army commands for recruiting and training.",
    role: "Germany was divided into numbered districts (7 in 1933, 13 by 1937, more after annexations) that raised and trained divisions.",
    powers: ["Recruitment and training", "Garrisons and local military administration"],
    chosen: "Generals appointed by the army command.",
    real: "Their borders were used for the first Reich Defense Commissioners in 1939, another case of overlapping maps.",
    hist: [["1935-03-16", "Conscription returns and districts multiply."]], read: ["megargee"] });
  W({ id: "volkssturm", en: "Volkssturm", de: "Deutscher Volkssturm", where: "local", from: "1944-09-25", to: V, parents: [[null, null, "rdc"]], method: "superior",
    short: "Last-ditch militia of men aged 16 to 60, raised by the Party.",
    role: "Called up boys and older men not already in uniform, with little training and few weapons.",
    powers: ["Local defense and digging fortifications"],
    chosen: "The Gauleiter raised and led it; Bormann handled organization and Himmler, as commander of the Replacement Army, its military side.",
    real: "Shows how far the Party had pushed into the army's field. Tens of thousands were killed for no military gain.",
    hist: [["1944-09-25", "Hitler signs the decree."], ["1944-10-18", "Announced to the public."]], read: ["evans-war", "kershaw-end"] });

  // =====================================================================  OCCUPIED EUROPE
  const O = (o) => add(Object.assign({ sphere: "occ", where: "occ", method: "hitler" }, o));
  O({ id: "protectorate", en: "Protectorate of Bohemia and Moravia", de: "Protektorat Böhmen und Mähren", from: "1939-03-16", to: V, parent: "chancellor",
    short: "Czech lands under a Reich Protector.",
    role: "A Czech president and government stayed on under German orders. Heydrich took over in 1941 to crush resistance.",
    powers: ["Protector could veto and dismiss the Czech government", "German courts and police over the population", "War production for Germany"],
    chosen: "Protector named by Hitler.",
    real: "Neurath kept the title until 1943 but was sent on leave in September 1941. After August 1943 Karl Hermann Frank held real power and Frick was a figurehead.",
    h: [["1939-03-21", "1943-08-24", "neurath", "on leave from September 1941"], ["1941-09-29", "1942-06-04", "heydrich", "acting"], ["1942-06-05", "1943-08-24", "daluege", "acting"], ["1943-08-24", V, "frick"], ["1943-08-24", V, "kfrank", "Minister of State"]],
    hist: [["1939-03-16", "Proclaimed in Prague."], ["1942-06-10", "Lidice destroyed in revenge for Heydrich's death."]], read: ["mazower", "bryant"] });
  O({ id: "gg", en: "General Government", de: "Generalgouvernement", from: "1939-10-26", to: "1945-01-19", parent: "chancellor",
    short: "Central Poland under Hans Frank; main site of the Holocaust.",
    role: "Treated as a colony for labor and plunder, with no Polish government at all. Ghettos, mass shootings and the killing centers of Bełżec, Sobibór, Treblinka and Majdanek were here.",
    powers: ["Rule by decree", "Forced labor and confiscation"],
    chosen: "Frank was named by Hitler and reported directly to him.",
    real: "Frank boasted of total authority but lost control of police and Jewish policy to Himmler's man, HSSPF Krüger.",
    h: [["1939-10-26", "1945-01-19", "frank"]], hist: [["1939-10-26", "Civil administration begins."], ["1941-08-01", "Eastern Galicia added."], ["1942-03-17", "Mass murder by gas begins at Bełżec (“Operation Reinhard”)."], ["1943-04-19", "Warsaw Ghetto Uprising begins."]], read: ["mazower", "hilberg"] });
  O({ id: "norway", en: "Norway", de: "Reichskommissariat Norwegen", from: "1940-04-24", to: V, parent: "chancellor",
    short: "Reich Commissioner over a collaborator government.",
    role: "Terboven ruled above Vidkun Quisling's puppet government (minister-president from February 1942).",
    powers: ["Supreme civil authority; could issue decrees"], chosen: "Named by Hitler.",
    real: "A Gauleiter's style of rule: direct, harsh and answerable only to Hitler, in rivalry with the army commander.",
    h: [["1940-04-24", "1945-05-07", "terboven"]], hist: [["1940-04-24", "Terboven appointed."], ["1942-02-01", "Quisling made minister-president."]], read: ["mazower"] });
  O({ id: "netherlands", en: "Netherlands", de: "Reichskommissariat Niederlande", from: "1940-05-18", to: V, parent: "chancellor",
    short: "Reich Commissioner over the Dutch civil service.",
    role: "Dutch senior officials stayed at their desks under German supervision after the queen and government left for London.",
    powers: ["Rule by decree over the Dutch administration"], chosen: "Named by Hitler.",
    real: "Cooperation by the administration was one reason why about three quarters of the country's Jews were murdered, the highest share in Western Europe.",
    h: [["1940-05-18", V, "seyss"]], hist: [["1940-05-18", "Seyss-Inquart appointed."], ["1941-02-25", "February Strike against anti-Jewish raids."]], read: ["mazower", "hilberg"] });
  O({ id: "belgium", en: "Belgium and Northern France", de: "Militärverwaltung in Belgien und Nordfrankreich", from: "1940-06-01", to: "1945-01-01", parents: [[null, "1944-07-13", "okh"], ["1944-07-13", null, "chancellor"]],
    names: [["1944-07-13", null, "Belgium and Northern France (civil rule)", "Reichskommissariat Belgien und Nordfrankreich"]],
    short: "Military government until July 1944.",
    role: "An army general governed through Belgian officials.", powers: ["Military and civil authority over the area"], chosen: "Named by the army, with Hitler's approval; the later commissioner by Hitler.",
    real: "The army kept the SS at more of a distance than elsewhere, though it still helped deport about 25,000 Jews.",
    h: [["1940-06-01", "1944-07-13", "falkenhausen"], ["1944-07-13", "1945-01-01", "grohe", "Reich Commissioner"]], hist: [["1944-07-13", "Hitler replaces military with civil rule."], ["1944-09-03", "Brussels liberated."]], read: ["mazower"] });
  O({ id: "france", en: "Occupied France", de: "Militärbefehlshaber in Frankreich", from: "1940-06-22", to: "1944-08-25", parent: "okh", method: "superior",
    short: "Military Commander in Paris, alongside the Vichy government.",
    role: "The north and west were under German military rule. Vichy governed the south until German troops moved in on 11 November 1942, and its police helped arrest Jews throughout.",
    powers: ["Security, economy and administration of the occupied zone", "Reprisals against civilians"], chosen: "Generals named by the army command with Hitler's approval.",
    real: "Several German agencies competed in Paris: the army, the embassy, the SS (which took over policing in June 1942) and economic staffs.",
    h: [["1940-10-25", "1942-02-16", "ostulp"], ["1942-02-17", "1944-07-21", "cstulp"], ["1944-07-31", "1944-08-25", "kitzinger"]], hist: [["1940-06-22", "Armistice signed."], ["1942-07-16", "French police round up about 13,000 Jews in Paris (Vél d'Hiv)."], ["1944-08-25", "Paris liberated."]], read: ["mazower"] });
  O({ id: "denmark", en: "Denmark", de: "Reichsbevollmächtigter in Dänemark", from: "1940-04-09", to: "1945-05-05", parent: "m-foreign",
    short: "Kept its king and government until August 1943.",
    role: "Germany ruled lightly at first, through a Foreign Office envoy, calling Denmark a “model protectorate.”",
    powers: ["Supervise the Danish government"], chosen: "Diplomat, then SS lawyer, named by the Foreign Office with Hitler's approval.",
    real: "In October 1943 Danes, forewarned by a German diplomat, helped more than 7,000 Jews escape to Sweden.",
    h: [["1940-04-09", "1942-11-05", "renthe"], ["1942-11-05", "1945-05-05", "best"]], hist: [["1943-08-29", "Danish government stops functioning; martial law declared."], ["1943-10-01", "Attempted roundup of Danish Jews mostly fails."]], read: ["mazower"] });
  O({ id: "cdz", en: "Areas under Civil Administration", de: "Gebiete unter einem Chef der Zivilverwaltung (CdZ)", from: "1940-08-02", to: V, parent: "chancellor", method: "exofficio",
    short: "Alsace, Lorraine, Luxembourg, Lower Styria, Upper Carniola, Białystok.",
    role: "Border regions run by the neighboring Gauleiter and prepared for annexation without formal announcement.",
    powers: ["Full civil authority; “Germanize” names, schools and laws", "Expel unwanted residents"], chosen: "The nearest Gauleiter, by Hitler's order: Robert Wagner, Josef Bürckel, Gustav Simon and others.",
    real: "Shows the Gauleiter expanding into empire. Men from Alsace, Lorraine and Luxembourg were drafted into the German army from 1942.",
    h: [["1941-08-15", "1944-07-27", "koch", "Białystok District"]], hist: [["1940-08-02", "Heads of civil administration placed directly under Hitler."], ["1941-04-14", "Extended to northern Slovenia."], ["1941-08-01", "Extended to the Białystok District."]], read: ["mazower"] });
  O({ id: "serbia", en: "Serbia", de: "Militärbefehlshaber in Serbien", from: "1941-04-22", to: "1944-10-20", parent: "okh", method: "superior",
    short: "Military rule with a puppet government.",
    role: "Army commanders governed with a Serbian collaborator administration under Milan Nedić.",
    powers: ["Military government", "Mass reprisals"], chosen: "Generals named by the army command.",
    real: "The army itself carried out most of the murder of Jewish and Roma men here in autumn 1941, shooting 100 hostages for each German killed.",
    h: [], hist: [["1941-10-21", "Kragujevac massacre: army units shoot about 2,800 civilians."]], read: ["mazower"] });
  O({ id: "ostland", en: "Reichskommissariat Ostland", de: "Reichskommissariat Ostland", from: "1941-07-17", to: V, parent: "m-east",
    short: "Estonia, Latvia, Lithuania and western Belarus.",
    role: "Civil rule behind the front in the Baltic states and part of Belarus.",
    powers: ["Civil administration and economic exploitation"], chosen: "Lohse was named by Hitler; formally under Rosenberg.",
    real: "SS, army and economic staffs constantly bypassed him. Most of the area's Jews were shot within months, with local auxiliaries taking part.",
    h: [["1941-07-25", "1944-08-13", "lohse"], ["1944-09-21", "1945-01-25", "koch"]], hist: [["1941-07-17", "Created."], ["1941-11-30", "Rumbula massacre near Riga (30 November and 8 December): about 25,000 Jews murdered."]], read: ["mazower", "hilberg"] });
  O({ id: "ukraine", en: "Reichskommissariat Ukraine", de: "Reichskommissariat Ukraine", from: "1941-09-01", to: "1944-11-10", parent: "m-east",
    short: "Central and western Ukraine under Erich Koch.",
    role: "Seen as a source of grain and forced labor.",
    powers: ["Civil administration", "Grain and labor seizures"], chosen: "Koch was named by Hitler over Rosenberg's objection.",
    real: "Koch treated Ukrainians as slaves and ignored Rosenberg, his official superior, because Hitler and Göring backed him.",
    h: [["1941-09-01", "1944-11-10", "koch"]], hist: [["1941-09-01", "Civil rule begins."], ["1943-11-06", "Red Army retakes Kyiv."]], read: ["mazower"] });
  O({ id: "rear", en: "Army Rear Areas in the East", de: "Rückwärtige Heeresgebiete", from: "1941-06-22", to: "1944-08-01", parent: "okh", method: "superior",
    short: "Occupied Soviet land that stayed under the army.",
    role: "The zone between the front and the civil commissariats, ruled by army commanders.",
    powers: ["Military government, anti-partisan war, prisoner camps"], chosen: "Generals appointed by the army command.",
    real: "Einsatzgruppen worked here with army support. Most Soviet prisoners who starved did so in army camps.",
    hist: [["1941-06-22", "Invasion of the Soviet Union."]], read: ["mazower", "muller-army"] });
})();
