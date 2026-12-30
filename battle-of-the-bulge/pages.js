// The Battle of the Bulge: text for the panels and the Context, Strength, Tactics, Outcome, Guide and Quiz pages.
window.BULGE_PAGES = (() => {
  "use strict";

  const BRIEF = {
    overview: { title: "The front line before the attack",
      lead: "This is the front on the night of December 15, 1944. At 5:30 the next morning Germany attacked through the Ardennes, a region of steep hills and forests in Belgium and Luxembourg. It became the largest battle the U.S. Army fought in World War II.",
      sections: [["Reading the map", ["The black line is the front. Red shading: held by Germany. Blue shading: held by the Allies.", "The dotted red lines are the West Wall, lines of German bunkers.", "Click any town, bridge or ridge to learn why it mattered. Use the buttons to zoom in on one sector."]],
        ["Why the land mattered", ["Hills, forests and deep river valleys forced tanks and trucks onto a few roads. Towns where roads met, like Bastogne and St. Vith, were worth more than any hill.", "Every river needed a bridge. The last big one before Antwerp was the Meuse.", "In winter the days are short, and fog hides an army from planes."]],
        ["Where the name comes from", ["The German attack pushed a deep dent, a \"bulge,\" into the front line on newspaper maps. Reporters made the name popular. The Army calls it the Ardennes Counteroffensive."]]] },
  };

  const CONTEXT = {
    title: "Context: why did Germany attack in December 1944?",
    intro: "By late 1944 Germany was losing the war on every front. Hitler gambled his last reserves on one big surprise attack in the west.",
    sections: [
      ["The war so far", ["On June 6, 1944, the Allies landed in Normandy. By September they had freed Paris, Brussels and most of France and Belgium, and stood on the German border.", "In the east, the Soviet Union had destroyed a large part of the German army over the summer and had reached the edge of Warsaw. Germany was caught between the two."]],
      ["Why the Allies slowed down", ["The armies had moved faster than their supplies. Most fuel, food and ammunition still came by truck from Normandy, hundreds of miles behind the front. Antwerp, a huge port, opened to ships only at the end of November.", "The fall brought hard, costly fighting: the failed airborne attack at Arnhem (Market Garden), the city of Aachen, and the Hürtgen Forest. Many divisions were exhausted, and there were too few new infantrymen."]],
      ["Hitler's gamble", ["Hitler had been planning an attack in the west since September. He hoped to take Antwerp, trap four Allied armies, and force Britain and the United States to make a separate peace. Then he could turn everything against the Soviet Union.", "He chose the Ardennes because the Allied line was thin there, the forests could hide his troops, and it had worked before: in May 1940 German tanks came through the same hills and defeated France.", "His generals did not believe in it. Rundstedt and Model proposed a smaller attack to trap the Americans near Aachen. Hitler refused to change his plan."]],
      ["Why the Allies were surprised", ["The Germans kept the plan secret. Only a few officers knew, orders were not sent by radio, and troops moved at night. The Allies relied heavily on reading German radio messages, so silence fooled them.", "There were warnings: train traffic, new units, prisoners who talked about an attack. But most commanders thought that Germany was too weak and would only defend itself."]],
      ["What was at stake", ["Germany was still a dictatorship that murdered millions of people. Every month the war went on meant more victims in the camps, in the occupied countries and at the front.", "In Belgium and Luxembourg people had been free for only about three months. When the Germans came back, those who had helped the Allies were in great danger."]],
    ],
    mapNote: "Europe in mid-December 1944. Dashed lines show the fronts, simplified. The arrow shows the direction of the German attack.",
    fronts: [[[4.1, 51.75], [5.2, 51.75], [5.95, 51.8], [6.0, 51.4], [6.0, 51.05], [6.35, 50.9], [6.3, 50.5], [6.15, 50.1], [6.4, 49.7], [6.6, 49.3], [7.6, 49.05], [8.1, 48.9], [7.8, 48.3], [7.4, 47.95], [7.4, 47.6]],
      [[21.1, 55.7], [22.3, 54.8], [22.5, 54.0], [22.0, 53.0], [21.2, 52.4], [21.6, 51.5], [21.3, 50.6], [21.4, 49.8], [21.3, 48.7], [19.9, 48.2], [18.8, 47.7], [18.6, 46.9], [17.2, 46.3], [17.8, 45.6], [18.9, 45.0], [19.2, 43.6]],
      [[10.2, 44.0], [11.2, 44.2], [12.0, 44.4]]],
    arrows: [[[6.9, 50.35], [5.8, 50.45], [4.7, 51.05]]],
    seas: [["North Sea", 3.2, 54.8], ["Baltic Sea", 18.0, 55.6], ["Atlantic", -4.2, 46.6]],
    places: [["London", -0.1, 51.5, "us", -7, 4], ["Paris", 2.35, 48.85, "us", 7, 5], ["Antwerp", 4.4, 51.22, "us", -7, 0], ["Normandy", -0.6, 49.25, "us", -7, 12], ["Marseille", 5.4, 43.3, "us", 7, 4], ["Berlin", 13.4, 52.5, "ge", 7, 4], ["Munich", 11.6, 48.1, "ge", -7, 4], ["Vienna", 16.4, 48.2, "ge", -4, -7], ["Prague", 14.4, 50.1, "ge", 7, 4], ["Warsaw", 21.0, 52.25, "ge", -7, 4], ["Budapest", 19.05, 47.5, "ge", -7, 12], ["Ardennes", 5.95, 50.15, "target", 11, 16]],
    timeline: [["May 1940", "German tanks cross the Ardennes and defeat France in six weeks"], ["Jun 6, 1944", "D-Day: the Allies land in Normandy"], ["Aug 25", "Paris is freed"], ["Sep 16", "Hitler tells his generals that he will attack through the Ardennes to Antwerp"], ["Sep 17–25", "Operation Market Garden fails at Arnhem"], ["Oct 21", "Aachen is the first large German city to fall"], ["Late Nov", "The first Allied ships reach Antwerp"], ["Dec 16", "The German attack begins"], ["Dec 26", "Bastogne is relieved"], ["Jan 3, 1945", "The Allied counterattack from the north begins"], ["Jan 12", "The Soviet Union attacks in Poland"], ["Jan 28", "The bulge is gone"], ["Mar 7", "U.S. troops capture a bridge over the Rhine at Remagen"], ["May 8", "Germany has surrendered. The war in Europe is over"]],
    people: [["Adolf Hitler", "ge", "Dictator of Germany. He planned the attack himself and overruled his generals."], ["Gerd von Rundstedt", "ge", "Commander in the west. Newspapers called the battle the \"Rundstedt Offensive,\" but he disliked the plan."], ["Walter Model", "ge", "Commander of Army Group B. He carried out the plan although he expected it to fail."], ["Hasso von Manteuffel", "ge", "Led the Fifth Panzer Army, which got the farthest."], ["Sepp Dietrich", "ge", "An early follower of Hitler. He led the Sixth Panzer Army, which had the main task."],
      ["Dwight D. Eisenhower", "us", "Supreme Commander of the Allied forces in Europe. He saw early that this was a major attack."], ["Omar Bradley", "us", "Commanded the American armies in the center."], ["Courtney Hodges", "us", "Led First Army, which was hit first."], ["George S. Patton", "us", "Led Third Army and turned it north in a few days."], ["Anthony McAuliffe", "us", "Commanded in Bastogne and answered \"Nuts!\" to the demand for surrender."], ["Bernard Montgomery", "uk", "British Field Marshal. He commanded all Allied troops north of the bulge from December 20."]],
    glossary: [["Airborne", "Soldiers trained to land by parachute or glider"], ["Army, corps, division", "Large units. A corps has several divisions, an army several corps"], ["Assault gun", "A cannon on tank tracks, without a turning turret"], ["Bazooka", "A rocket launcher that one or two soldiers can use against tanks"], ["Casualties", "Soldiers killed, wounded, captured or missing"], ["Combat command", "Part of a U.S. armored division that could fight on its own"], ["Flank", "The side of an army, usually weaker than its front"], ["Kampfgruppe", "German battle group, put together for one task"], ["Meuse", "The big river in Belgium that the Germans had to cross"], ["Offensive", "A large attack"], ["Panzer", "German word for tank or armor"], ["Relieve", "To reach a surrounded force and break the siege"], ["Shoulder", "The place where a bulge begins on each side"], ["Spearhead", "The leading part of an attack"], ["SS", "The armed force of the Nazi Party. Its units took part in many crimes"], ["Volksgrenadier", "\"People's\" infantry division, formed in late 1944 with fewer men and more automatic weapons"], ["West Wall", "German line of bunkers on the border, also called the Siegfried Line"]],
  };

  const STRENGTH = {
    lead: "On the first day Germany had far more men, guns and tanks at the place it chose. Within a week the Allies had more men and far more tanks and planes. The Germans could not replace what they lost, and the Allies could.",
    moments: [
      { id: "d16", name: "December 16", sub: "The day of the attack", rows: [["Men", 406342, 228741], ["Tanks", 557, 483], ["Tank destroyers & assault guns", 667, 499], ["Artillery & anti-tank guns", 4224, 971]],
        note: "The Allied number counts whole armies and corps, even troops far from the attack. The U.S. Army's official history counts only the Americans directly in the way: about 83,000 men with 242 medium tanks, against more than 200,000 Germans in the first assault." },
      { id: "d24", name: "December 24", sub: "The Germans near the Meuse", rows: [["Men", 449000, 541000], ["Tanks", 423, 1616], ["Tank destroyers & assault guns", 608, 1713], ["Artillery & anti-tank guns", 4131, 2408]], note: "In eight days the number of Allied troops more than doubled. First Army alone moved more than 48,000 vehicles in ten days." },
      { id: "j2", name: "January 2", sub: "Before the Allied counterattack", rows: [["Men", 401000, 705000], ["Tanks", 287, 2409], ["Tank destroyers & assault guns", 462, 1970], ["Artillery & anti-tank guns", 3396, 3305]], note: "The Allies now had about eight times as many tanks." },
      { id: "j16", name: "January 16", sub: "The two U.S. armies meet", rows: [["Men", 383016, 700520], ["Tanks", 216, 2428], ["Tank destroyers & assault guns", 414, 1912], ["Artillery & anti-tank guns", 3256, 3181]], note: "German numbers fell each week. Allied losses were made good from depots and factories." },
    ],
    rows: [
      ["Goal", "Split the Allies, take Antwerp, force a separate peace", "Stop the attack, hold the roads, destroy the German reserves"],
      ["Divisions, Dec 16", ["13 infantry & parachute, 7 panzer", "Not all of them attacked on the first day"], ["5 infantry, 1 armored in the area", "Only about four and two-thirds directly in the path"]],
      ["Divisions, Jan 2", "20 infantry & parachute, 8 panzer, 2 tank brigades", "18 infantry & airborne, 8 armored (U.S.), plus British units"],
      ["Size of an infantry division", "About 10,000 or fewer", "About 14,000"],
      ["Tanks in a tank division", "About 90–100 medium tanks", "186 medium tanks (232 in the two largest)"],
      ["Main tanks", ["Panther and Mark IV, a few Tigers", "Panther and Tiger: thicker armor and stronger guns, but heavy, thirsty and hard to repair"], ["M4 Sherman, M10 and M36 tank destroyers", "Lighter, but reliable and in very large numbers"]],
      ["Artillery", "Many guns and rocket launchers, but few trucks and shells", ["4,155 guns by December 23, over a million shells fired", "Many batteries could hit one target at the same moment"]],
      ["Air power", ["About 1,500 planes assigned", "600–800 flights a day at first; few experienced pilots left"], ["Several thousand planes", "On December 24 more than 4,000 flights"]],
      ["Fuel", ["About 4 million gallons saved up", "Much of it stuck near the Rhine for lack of trucks"], "Millions of gallons in dumps close to the front"],
      ["Transport", "Horses, trains and too few trucks", "Trucks for almost everyone"],
    ],
    adv: { ge: ["Surprise: the Allies did not expect a big attack", "Three to one in infantry, and up to six to one at key points", "Bad weather kept Allied planes on the ground for a week", "Strong tanks and experienced officers", "They chose the time and the place"],
      us: ["Huge reserves that could move fast by truck", "Massed artillery with excellent radio control", "Control of the air whenever the sky was clear", "Plenty of fuel, food and spare parts", "Small groups that kept fighting when they were cut off"] },
    challenges: { ge: ["Only a few narrow, winding roads for hundreds of thousands of men", "Too little fuel at the front", "Many half-trained soldiers in the new divisions", "A goal that was too far away", "No reserves to replace losses"],
      us: ["A very thin line held by new or tired divisions", "No clear picture for the first two days", "The bulge split the command in two", "Too few trained infantry replacements", "Many soldiers without proper winter boots and clothing"] },
    oob: {
      ge: ["OB West (Rundstedt) – Army Group B (Model)", [
        ["Sixth Panzer Army (Dietrich)", ["I SS Panzer Corps (Priess): 1st and 12th SS Panzer, 3rd Parachute, 12th and 277th Volksgrenadier", "II SS Panzer Corps (Bittrich): 2nd and 9th SS Panzer", "LXVII Corps (Hitzfeld): 272nd and 326th Volksgrenadier"]],
        ["Fifth Panzer Army (Manteuffel)", ["XLVII Panzer Corps (Lüttwitz): 2nd Panzer, Panzer Lehr, 26th Volksgrenadier", "LVIII Panzer Corps (Krüger): 116th Panzer, 560th Volksgrenadier", "LXVI Corps (Lucht): 18th and 62nd Volksgrenadier", "Reserve: Führer Begleit Brigade"]],
        ["Seventh Army (Brandenberger)", ["LXXXV Corps (Kniess): 5th Parachute, 352nd Volksgrenadier", "LXXX Corps (Beyer): 212th and 276th Volksgrenadier", "LIII Corps (Rothkirch)"]]]],
      us: ["Supreme Allied Command (Eisenhower)", [
        ["U.S. First Army (Hodges)", ["V Corps (Gerow): 1st, 2nd, 9th and 99th Infantry", "VIII Corps (Middleton; to Third Army on December 20): 4th, 28th and 106th Infantry, 9th Armored, 101st Airborne", "XVIII Airborne Corps (Ridgway): 82nd Airborne, 30th Infantry, 7th Armored", "VII Corps (Collins): 2nd and 3rd Armored, 84th, 83rd and 75th Infantry"]],
        ["U.S. Third Army (Patton)", ["III Corps (Millikin): 4th Armored, 26th, 80th and 35th Infantry", "XII Corps (Eddy): 4th and 5th Infantry, 10th Armored", "Later: 6th and 11th Armored, 17th Airborne, 87th and 90th Infantry"]],
        ["British 21st Army Group (Montgomery)", ["XXX Corps (Horrocks): Guards Armoured, 6th Airborne, 43rd, 51st and 53rd Infantry, 29th Armoured Brigade", "From December 20 also the U.S. First and Ninth Armies"]]]],
    },
    think: "Germany was stronger on December 16 and much weaker two weeks later. Which kind of strength matters more in a battle: what you have on the first day, or what you can bring in afterwards?",
  };

  const TACTICS = {
    lead: "How did each side fight, and what made it hard? Compare the two columns, then look for the same ideas in the step-by-step battle.",
    tactics: {
      ge: { title: "German tactics", items: [
        ["Surprise and secrecy", "Troops moved at night, orders went by hand, and even many generals learned of the plan only days before. The attack began before dawn, in fog.", "Horses pulled guns the last miles, and planes flew low over the front to cover the noise of tanks."],
        ["Infantry first, then tanks", "Infantry had to open holes in the line. Then tank divisions would drive through and race for the Meuse without stopping.", "In the center this worked after two to three days. In the north the infantry never opened the hole."],
        ["Go around strongpoints", "Small groups slipped between American posts and surrounded them. The main force kept moving.", "On the Schnee Eifel two regiments were trapped almost without a direct attack."],
        ["Battle groups", "Tanks, infantry, engineers and guns were mixed in one Kampfgruppe, so that it could fight alone far ahead.", "Kampfgruppe Peiper drove about 30 miles in two days. Then it was cut off."],
        ["Confusion behind the lines", "Paratroopers dropped at night, and a few dozen soldiers in American uniforms cut wires and spread rumors.", "They did little damage, but thousands of Americans had to stop at checkpoints."]] },
      us: { title: "Allied tactics", items: [
        ["Hold the shoulders", "If the edges of a hole stay firm, the attack is squeezed into a narrow space. It gets longer and weaker.", "Elsenborn and Monschau in the north, Echternach in the south."],
        ["Hold the road junctions", "In this land, blocking a crossroads could stop a whole division. Many small stands won hours, and the hours added up to days.", "St. Vith and Bastogne, but also Clervaux, Noville and Baraque de Fraiture."],
        ["Blow the bridges", "Engineers mined bridges and cut down trees across the roads. A few dozen men could stop a tank column.", "At Trois-Ponts the bridges went up just in front of Peiper."],
        ["Massed artillery and air power", "Many batteries fired at one target at the same moment. When the sky cleared, planes attacked tanks, trucks and road junctions.", "At Elsenborn Ridge artillery broke up attack after attack."],
        ["Move reserves fast", "Eisenhower sent help on the first evening. Trucks brought whole divisions to the front overnight.", "The 101st Airborne got to Bastogne hours before the Germans."],
        ["Counterattack from both sides", "Once the attack was stopped, the Allies pushed in from north and south to cut off the bulge.", "The two armies met at Houffalize on January 16."]] },
    },
    challenges: {
      ge: { title: "Challenges for the Germans", items: [
        ["Roads and traffic", "Few roads crossed the hills, and they were narrow and muddy. Columns got stuck behind each other for days. The troops who should have used the holes could not get through."],
        ["Fuel", "The tanks started with enough for a short way only. There was more fuel near the Rhine, but not enough trucks to bring it, and planes attacked the trucks."],
        ["Time", "The plan needed the Meuse in about four days. By then the Germans were about halfway at best. Every hour let more Allied troops arrive."],
        ["Inexperienced troops", "Many Volksgrenadier divisions were new. Soldiers from the air force and navy had had only a few weeks of infantry training."],
        ["Orders from far away", "Hitler decided even small things himself and would not change the plan. He moved the main effort to the more successful Fifth Panzer Army too late."]] },
      us: { title: "Challenges for the Allies", items: [
        ["Surprise and confusion", "In the first two days no one knew how big the attack was. Telephone lines were cut, and units lost contact with each other."],
        ["Thin lines", "Divisions held far more than the normal length of front. The Germans could pass through the gaps."],
        ["Winter", "Snow, wet and cold put thousands of men out of action with trench foot and frostbite. Weapons and engines froze, and wounded men could freeze to death if they were not found quickly. Good winter boots arrived too late for many."],
        ["No air support", "Clouds and fog kept most planes on the ground from December 16 to 22."],
        ["Working together", "Two American armies came under a British commander. Generals disagreed about where and when to strike back."]] },
    },
    weather: [
      ["Dec 16 – 22", "Fog, low clouds, rain and some snow; a thaw from December 18", "Hides the German attack and keeps Allied planes away. But mud holds the tanks on the roads."],
      ["Dec 23 – 27", "Clear, cold and dry", "Thousands of Allied planes attack. Bastogne gets supplies by parachute. The ground freezes, so tanks can move across fields."],
      ["From Dec 28", "Clouds, heavy snow, ice", "Planes can seldom fly. The Allied counterattack in January is slow and costly. Many men suffer from frostbite."],
    ],
    roads: ["A panzer division had thousands of vehicles. On one road its column could stretch for dozens of miles. If the first tank stopped, everything behind it stopped.", "Forests and steep valleys left almost no way around. So a blown bridge, a few fallen trees or one well-placed gun could hold up a division."],
    think: "Choose one small American stand (Lanzerath, Clervaux, Trois-Ponts or Baraque de Fraiture). The defenders lost the place in the end. Was it still a success? Explain.",
  };

  const OUTCOME = {
    lead: "The Allies won. The Germans did not reach even their first goal, the Meuse, and used up tanks, planes and men that they could never replace. For the U.S. Army it was one of the costliest battles in its history.",
    stats: [["44 days", "from December 16, 1944, to January 28, 1945"], ["Over 1 million", "soldiers took part on both sides"], ["About 81,000", "American casualties"], ["82,000–104,000", "German casualties (range of estimates)"], ["About 60 miles", "the deepest German advance"], ["About 3,000", "Belgian and Luxembourg civilians killed"]],
    lossBars: [["Germany (high estimate)", 103900, "ge"], ["Germany (low estimate)", 81834, "ge"], ["United States", 80987, "us"], ["Britain", 1408, "uk"]],
    lossNote: "German figures differ because many records were lost. The low number is the figure of the German High Command and the high number is an Allied estimate. Some newer studies suggest numbers below both.",
    usHead: ["", "Dec 16 – Jan 2", "Jan 3 – 28"],
    usRows: [["Killed", "4,138", "6,138"], ["Wounded", "20,231", "27,262"], ["Missing or captured", "16,946", "6,272"], ["Total", "41,315", "39,672"]],
    equip: [["Tanks, tank destroyers & assault guns", "About 530–800", "About 730–800"], ["Aircraft", "About 800", "About 1,000"], ["Could they be replaced?", "No. Factories were bombed and fuel was running out", "Yes. For example, 351 tanks came from British stocks within days"]],
    equipNote: "These are estimates from several historians. They count in different ways: some include vehicles that broke down or ran out of fuel and were left behind.",
    reach: [["Planned: start line to Antwerp", 105, "ge"], ["Reached: deepest point near Dinant", 60, "ge"], ["Width of the bulge at its base", 47, "us"]],
    reachNote: "The distance to Antwerp is a straight line measured on this map. The other two figures come from the U.S. Army's official history.",
    civ: ["About 3,000 civilians in Belgium and Luxembourg were killed by shells, bombs and executions. Whole towns such as St. Vith and Houffalize were destroyed, and families hid for weeks in cellars in the cold.", "Peiper's SS troops murdered about 350 American prisoners and at least 100 Belgian civilians in a few days. The best-known crime is the Malmedy massacre at Baugnez. At Wereth eleven Black American soldiers were murdered.", "On January 1 American soldiers killed about 60 German prisoners at Chenogne. Killing prisoners is a war crime, whoever does it."],
    results: [
      ["For the war in the west", "The attack delayed the Allies by about six weeks. But Germany had lost its last reserves. In March the Allies crossed the Rhine, and on May 8 the war in Europe was over."],
      ["For the war in the east", "Tanks and fuel that went to the Ardennes were missing in Poland when the Soviets attacked on January 12. Within three weeks the Red Army stood about 40 miles from Berlin."],
      ["For the German air force", "The big raid of January 1 cost pilots who could not be replaced. After that the Luftwaffe played almost no part in the west."],
      ["For the Allies", "Trust between the American and British generals suffered. But the alliance held, which is exactly what Hitler had hoped to break."],
      ["For the U.S. Army", "Because infantrymen were so scarce, more than 2,000 Black soldiers from supply units were allowed to fight in rifle platoons beside white troops. It was a step toward ending segregation in the armed forces in 1948."],
    ],
    lessons: [
      ["Intelligence", "Look at what the enemy can do, not only at what you think he will do. Warnings were there, but they did not fit what people believed."],
      ["Logistics", "Fuel, roads and trucks decided the battle as much as tanks did."],
      ["Small units", "When orders do not arrive, sergeants and lieutenants must decide for themselves. Many did, and it cost the Germans their timetable."],
      ["Reserves", "The side that can move fresh troops quickly can recover from a bad surprise."],
      ["Air power", "It was decisive when the sky was clear, and nearly useless when it was not."],
    ],
    debate: [
      ["Did the plan ever have a chance?", ["Most historians say no. Even if the Germans had crossed the Meuse, they had too little fuel and too few men to reach and hold Antwerp.", "Others point out how much the first days depended on luck and on small American stands. A faster start could have made the battle much worse for the Allies."]],
      ["Which place mattered most?", ["Bastogne is the most famous, and Patton's drive makes a great story.", "Many military historians think Elsenborn Ridge mattered more, because it stopped the main attack. Others name St. Vith, because it broke the timetable."]],
      ["Did the attack shorten or lengthen the war?", ["It delayed the Allied drive into Germany by several weeks.", "But it also used up Germany's last reserves in the open, where they were easier to destroy than behind the West Wall."]],
      ["Should the Allies have trapped the Germans in January?", ["Patton and others thought that an attack at the base could have caught two armies.", "Montgomery, Hodges and Bradley thought the winter and the roads made it too risky."]],
    ],
    quotes: [["Gen. Dwight D. Eisenhower at Verdun, December 19, 1944", "The present situation is to be regarded as one of opportunity for us and not of disaster."], ["Gen. Anthony McAuliffe, answering the German demand for surrender, December 22, 1944", "Nuts!"], ["Winston Churchill in the House of Commons, January 18, 1945", "This is undoubtedly the greatest American battle of the war and will, I believe, be regarded as an ever-famous American victory."]],
    questions: ["Why did Hitler choose the Ardennes, and why did his generals disagree with him?", "Which did more to stop the attack: American soldiers, German mistakes, or the land and weather? Use evidence from the map.", "Compare Elsenborn Ridge and Bastogne. Why is one so much more famous than the other?", "How did the clear sky on December 23 change the battle?", "Was it right to put two American armies under Montgomery? Give one reason for and one against.", "How should an army deal with war crimes by its own soldiers?"],
  };

  const GUIDE = [
    ["The starting line", "overview", ["Describe the land in the Ardennes. Why did roads and bridges matter so much here?", "Turn on two later dates under \"Compare the front line over time.\" How did the bulge change?"]],
    ["Before the battle", "context", ["What did Hitler hope to gain by taking Antwerp?", "Give two reasons why the Allies were surprised.", "Why was the Allied line so thin in the Ardennes?"]],
    ["The battle plans", "plan", ["Name the three German armies and the task of each one.", "Look at the order of battle for December 16. Where was the difference in strength greatest?", "What was the main idea of the Allied answer?"]],
    ["Comparing the two sides", "strength", ["How did the number of tanks on each side change from December 16 to January 2? Why?", "Which German problem do you think was the most serious? Explain."]],
    ["Tactics and challenges", "tactics", ["Explain \"hold the shoulders\" in your own words. You may draw a sketch.", "How did weather help and hurt each side?"]],
    ["The battle", "battle", ["Choose one \"What would you do?\" question. Was your answer the same as the real decision?", "Why was the delay at St. Vith so important?", "What stopped the 2nd Panzer Division near the Meuse?"]],
    ["Side view", "side", ["How could a few engineers stop a column of tanks?", "Why was it so hard to get tanks over the Our River?"]],
    ["Outcome", "outcome", ["Compare the losses of both sides. Who could replace them?", "Write a short paragraph: Why did the German attack fail? Use at least three reasons."]],
  ];

  const QUIZ = [
    ["What was the final goal of the German attack?", ["The city of Paris", "The port of Antwerp", "The city of Aachen", "The Normandy beaches"], 1, "Antwerp was the Allies' largest port in the region. Taking it would also have split the Allied armies."],
    ["Why did Hitler choose the Ardennes?", ["It was flat and good for tanks", "It had the best roads", "The Allied line was thin there and forests hid his troops", "The Allies had no planes in Europe"], 2, "Only a few new or tired divisions held the hills. The same area had worked for a German attack in 1940."],
    ["Why was Bastogne so important?", ["It had a large airport", "Many main roads met there", "It was the capital of Luxembourg", "Its fuel dump was the largest in Europe"], 1, "In the hills, armies needed roads. Seven main roads met in Bastogne."],
    ["What does \"holding the shoulders\" mean?", ["Carrying wounded soldiers", "Keeping the edges of the hole firm, so that it cannot get wider", "Attacking the enemy's leaders", "Guarding the roads at night"], 1, "Elsenborn in the north and Echternach in the south kept the bulge narrow and weak."],
    ["What stopped Kampfgruppe Peiper?", ["A large tank battle", "Bad news from Berlin", "Blown bridges, no fuel, and Americans who cut the road behind it", "The Meuse River"], 2, "It was trapped at La Gleize. About 800 men escaped on foot without their tanks."],
    ["What happened to two regiments of the 106th Division?", ["They captured St. Vith", "They were surrounded on the Schnee Eifel and surrendered", "They were sent to the Pacific", "They reached the Rhine"], 1, "At least 7,000 Americans were captured. It was the worst American defeat in Europe in 1944–45."],
    ["What changed on December 23?", ["The sky cleared, and Allied planes could fly", "The Soviet Union joined the battle", "Hitler ordered a retreat", "The Germans crossed the Meuse"], 0, "Planes attacked German columns and dropped supplies over Bastogne."],
    ["What did Gen. McAuliffe answer when the Germans demanded surrender?", ["\"Never!\"", "\"Give me 24 hours.\"", "\"Nuts!\"", "\"Ask Patton.\""], 2, "Col. Harper had to explain to the German officers what it meant."],
    ["How did the balance of tanks change between December 16 and January 2?", ["It did not change", "The Germans got many more", "The Allies went from about equal to far more", "Both sides lost all their tanks"], 2, "On January 2 the Allies had about 2,400 tanks and the Germans fewer than 300."],
    ["Who relieved Bastogne on December 26?", ["British paratroopers", "Tanks of Patton's Third Army", "The Soviet army", "The 106th Division"], 1, "The 4th Armored Division broke through at Assenois."],
    ["Where did the U.S. First and Third Armies meet on January 16?", ["Antwerp", "Houffalize", "Cologne", "Dinant"], 1, "First Army came from the north and Third Army from the south."],
    ["Why was the battle a disaster for Germany in the long run?", ["It lost its last reserves of tanks, planes and men", "It lost Antwerp", "The United States entered the war", "Its army was cut off in Normandy"], 0, "Germany could not replace its losses. The Allies crossed the Rhine in March, and the war in Europe ended on May 8, 1945."],
  ];

  return { BRIEF, CONTEXT, STRENGTH, TACTICS, OUTCOME, GUIDE, QUIZ };
})();
