// The Battle of Berlin: text for the panels and the Context, Strength, Tactics, Outcome, Guide and Quiz pages.
window.BERLIN_PAGES = (() => {
  "use strict";

  const BRIEF = {
    overview: { title: "The front line before the battle",
      lead: "This is the front on the night of April 15, 1945. Early the next morning the Soviet Union attacked with about 2.5 million soldiers, including two Polish armies. Seventeen days later Berlin surrendered.",
      sections: [
        ["Who fought here?", ["Germany fought against the Soviet Union and Polish armies under Soviet command.", "The Americans and British did not attack Berlin from the ground. They had reached the Elbe River and were ordered to stop there. See \"Americans at the Elbe\" under Battle Plans."]],
        ["Reading the map", ["Gray shading: still held by Germany. Red shading: Soviet and Polish armies. Blue shading: Americans and British.", "The black line is the Soviet front, and the blue line is the American and British front.", "Click any place for details. Zoom in to see the streets of Berlin."]],
        ["Why the land mattered", ["The Oder and the Neisse were the last big rivers in front of Berlin. West of the Oder the Seelow Heights rise above a flat, wet valley.", "Berlin itself is full of rivers, canals and bridges. Its thick-walled apartment houses made good fortresses."]]] },
  };

  const CONTEXT = {
    title: "Context: why was there a battle for Berlin?",
    intro: "By April 1945 Germany had lost the war. Its enemies stood on both sides, and Berlin lay in between. But Hitler refused to surrender.",
    sections: [
      ["How the war came to Berlin", ["In June 1941 Germany attacked the Soviet Union. It was a war of conquest and murder. About 27 million Soviet citizens died, most of them civilians. Poland lost close to 6 million people, and about half of them were Jews.", "After the battles of Stalingrad and Kursk in 1943 the Soviet army pushed the Germans back. On January 12, 1945, it attacked in Poland. In less than three weeks it moved about 300 miles and reached the Oder, about 40 miles from Berlin."]],
      ["Why the Soviets waited until April", ["The soldiers were tired and far from their supplies. There were also strong German forces to the north, in Pomerania, that could attack from the side.", "So the Soviets first cleared Pomerania and Silesia. That gave the Germans two months to dig trenches on the Oder."]],
      ["Stalin's race", ["On March 31 General Eisenhower told Stalin that he would not go for Berlin. Stalin answered that Berlin was no longer important. At the same time he told his marshals to take the city as fast as possible.", "He did not trust his allies, and he wanted the prize of the war. Berlin also had laboratories and uranium for Germany's atomic research. And he let his two best-known marshals, Zhukov and Konev, compete."]],
      ["Why the Americans stopped", ["The U.S. Ninth Army reached the Elbe on April 11. Some generals, and Britain's prime minister Winston Churchill, wanted to go on to Berlin.", "Eisenhower decided against it on April 15. The Allies had already agreed on their zones of Germany, and Berlin lay deep inside the Soviet zone. He did not want to lose many lives for a city he would have to share. He also wanted to finish off the German armies in the south and north.", "American and British planes did take part: they bombed Berlin for years, until April 20–21, 1945."]],
      ["Germany in April 1945", ["Factories were destroyed, and there was almost no fuel. Boys of 15 and men of 60 were called up for the Volkssturm. People who spoke of surrender could be shot or hanged.", "Nazi propaganda told people that the Soviets would kill them all. News of real Soviet crimes in East Prussia made that fear stronger. Many soldiers fought on so that others could flee to the west."]],
      ["What was at stake", ["Every day longer meant more deaths at the front, in the bombed cities, and in the concentration camps. The camps were still full, and prisoners were sent on death marches in these same weeks.", "For the Soviets and Poles, Berlin was the place where their suffering had been planned. For Germans, the end meant defeat, but also freedom from Nazi rule."]],
    ],
    mapNote: "Europe in mid-April 1945. Dashed lines show the fronts, simplified. The arrow shows the direction of the Soviet attack.",
    fronts: [[[14.6, 54.0], [14.4, 53.2], [14.5, 52.4], [14.7, 51.6], [15.1, 51.1], [16.6, 50.7], [17.9, 50.1], [18.0, 49.3], [17.0, 48.8], [16.0, 48.3], [15.8, 47.4], [16.2, 46.4], [17.2, 45.8], [17.6, 44.8], [16.3, 44.4], [15.0, 44.9]],
      [[6.1, 52.3], [7.0, 53.1], [8.6, 53.0], [10.2, 53.0], [11.8, 52.8], [11.8, 52.0], [12.3, 51.5], [12.5, 50.9], [11.9, 50.2], [11.0, 49.6], [9.6, 49.2], [8.3, 48.5], [7.8, 47.7]],
      [[9.5, 44.2], [11.0, 44.3], [12.2, 44.6]], [[21.2, 57.2], [22.4, 56.5], [23.4, 57.0]]],
    arrows: [[[17.9, 52.5], [16.0, 52.5], [14.3, 52.5]]],
    seas: [["North Sea", 3.2, 55.2], ["Baltic Sea", 18.4, 56.0]],
    places: [["London", -0.1, 51.5, "us", 7, -4], ["Paris", 2.35, 48.85, "us", 7, 5], ["Warsaw", 21.0, 52.2, "su", 7, 4], ["Moscow →", 29.0, 55.6, "su", -7, 4], ["Stalingrad →", 29.2, 48.7, "su", -7, 4], ["Vienna", 16.4, 48.2, "su", 7, 4], ["Prague", 14.4, 50.05, "ge", -7, 5], ["Hamburg", 10.0, 53.55, "ge", -7, -4], ["Munich", 11.6, 48.15, "ge", 7, 5], ["Königsberg", 20.5, 54.7, "su", 7, 4], ["Cologne", 6.95, 50.95, "us", -7, 4], ["Berlin", 13.4, 52.5, "target", -9, 17]],
    timeline: [["Sep 1, 1939", "Germany attacks Poland. World War II begins in Europe"], ["Jun 22, 1941", "Germany attacks the Soviet Union"], ["Feb 1943", "The Germans surrender at Stalingrad"], ["Jun 6, 1944", "D-Day: the Western Allies land in France"], ["Jan 12, 1945", "The Soviets attack in Poland and reach the Oder by the end of the month"], ["Feb 4–11", "Yalta: Roosevelt, Churchill and Stalin confirm the zones in Germany"], ["Mar 7", "Americans cross the Rhine at Remagen"], ["Apr 11", "Americans reach the Elbe"], ["Apr 12", "President Roosevelt dies. Harry Truman becomes president"], ["Apr 16", "The attack on Berlin begins"], ["Apr 25", "Berlin is surrounded. Americans and Soviets meet at Torgau"], ["Apr 30", "Hitler kills himself"], ["May 2", "Berlin surrenders"], ["May 8", "V-E Day: the war in Europe is over"]],
    people: [["Adolf Hitler", "ge", "Dictator of Germany. He stayed in his bunker and forbade retreat and surrender until the end."], ["Gotthard Heinrici", "ge", "Commanded the front on the Oder. He was dismissed on the night of April 28–29 for letting troops retreat."], ["Theodor Busse", "ge", "Commanded the Ninth Army at Seelow and in the Halbe pocket."], ["Helmuth Weidling", "ge", "Last commander of Berlin. He signed the surrender."], ["Walther Wenck", "ge", "Commanded the Twelfth Army, which was supposed to rescue Berlin."], ["Joseph Goebbels", "ge", "Propaganda minister and Nazi leader of Berlin. He called on everyone to fight to the death."],
      ["Joseph Stalin", "su", "Dictator of the Soviet Union. He planned the operation and pushed his marshals to compete."], ["Georgy Zhukov", "su", "Commanded the main attack on Berlin. He had led the defense of Moscow in 1941."], ["Ivan Konev", "su", "Commanded the attack from the south."], ["Konstantin Rokossovsky", "su", "Commanded the northern attack."], ["Vasily Chuikov", "su", "Led the army that had held Stalingrad. He accepted the surrender of Berlin."], ["Stanisław Popławski", "pl", "Commanded the First Polish Army."],
      ["Dwight D. Eisenhower", "us", "Supreme Commander of the Western Allies. He decided to stop at the Elbe."], ["William Simpson", "us", "Commanded the U.S. Ninth Army, the Americans closest to Berlin."], ["Winston Churchill", "uk", "British prime minister. He wanted the Western Allies to reach Berlin first."]],
    glossary: [["Army, corps, division", "Large units. A corps has several divisions, an army several corps. Soviet units were smaller than Western units with the same name"], ["Barricade", "A wall across a street to stop vehicles"], ["Bridgehead", "An area held on the enemy's side of a river"], ["Death march", "A forced march of prisoners. Those who could not go on were often shot"], ["Flak tower", "A huge concrete tower with anti-aircraft guns, also used as a shelter"], ["Front (Soviet)", "The Soviet name for an army group: several armies under one commander"], ["Führer", "German for \"leader,\" Hitler's title"], ["Hitler Youth", "The Nazi organization for boys. Many were sent to fight in 1945"], ["Howitzer", "A heavy gun that usually fires high over hills and houses"], ["Katyusha", "Soviet rocket launcher on a truck"], ["Panzerfaust", "A cheap German anti-tank rocket that could be fired once, from very close"], ["Pocket", "An area where troops are completely surrounded"], ["Reichstag", "The German parliament building"], ["S-Bahn", "Berlin's city railway. Its ring line goes around the center"], ["SS", "The Nazi party's armed organization. It ran the concentration camps and also had its own army divisions"], ["Unconditional surrender", "Giving up without being allowed to ask for any terms"], ["Volkssturm", "The German militia of men from 16 to 60 who were not already soldiers"], ["Zone", "One of the four parts into which the Allies divided Germany and Berlin"]],
  };

  const STRENGTH = {
    lead: "The Soviet side was stronger in every way: about three times as many soldiers and four times as many tanks and guns. So the question is not only who won, but why it still cost so many lives.",
    moments: [
      { id: "all", name: "The whole operation", sub: "All forces from the Baltic Sea to the Czech border, mid-April 1945", rows: [["Soldiers", 766750, 2500000], ["Tanks & self-propelled guns", 1519, 6250], ["Guns & mortars", 9303, 41600], ["Aircraft", 2224, 7500]],
        note: "Soviet figures include the two Polish armies. German figures are estimates. Soviet historians wrote of about 1 million German soldiers. Many German planes could not fly, because there was no fuel." },
      { id: "seelow", name: "Seelow Heights", sub: "Zhukov's attack, April 16", rows: [["Soldiers", 110000, 1000000], ["Tanks", 587, 3059]], note: "About 510 of the German tanks were ready for battle. The Soviet side had about 17,000 guns and mortars on Zhukov's whole front. The Germans had a few thousand barrels, and many of them were anti-aircraft guns." },
      { id: "city", name: "Inside Berlin", sub: "The attack on the city, from about April 25", rows: [["Soldiers", 85000, 464000], ["Tanks & self-propelled guns", 60, 1500]], note: "On the German side: about 45,000 soldiers from broken divisions and about 40,000 men of the Volkssturm, plus police and Hitler Youth. 60 is a common estimate for the tanks. The Soviet figure counts the troops that attacked the city itself." },
    ],
    rows: [
      ["Goal", "Hold the Oder and win time. Some wanted to reach American captivity", "Take Berlin, reach the Elbe and end the war"],
      ["Soldiers", ["A mix of veterans, very young recruits and former sailors and airmen", "Hitler promised 100,000 more men. About 35,000 untrained ones came"], ["Mostly experienced", "But many units had far fewer men than planned after years of losses"]],
      ["Main tanks", ["Panther, Mark IV, assault guns, a few Tigers", "Good guns and armor, but hardly any fuel"], ["T-34/85 and heavy IS-2", "Reliable and in large numbers"]],
      ["Shells for the guns", ["About one quarter to one third of what was needed", "Enough for a few days"], ["More than 7 million shells for Zhukov's front", "1.2 million were fired on the first day"]],
      ["Anti-tank weapons", ["Panzerfausts in large numbers", "Cheap, easy to use, very dangerous in cities"], "Anti-tank guns, and captured Panzerfausts"],
      ["Air power", "Few flights a day for lack of fuel", ["Complete control of the sky", "Smoke and dust often hid the targets"]],
      ["Transport", "Horses, bicycles and few trucks", "Many trucks, a large part of them American-made (Lend-Lease)"],
      ["Help from allies", "None", "The Americans and British tied down the remaining German troops in the west"],
    ],
    adv: { ge: ["High ground at Seelow above a flooded valley", "Time to dig several lines of trenches", "A large city with rivers, canals and strong stone houses", "Panzerfausts, which let one person stop a tank"],
      su: ["Huge numbers of soldiers, guns and tanks", "Control of the air", "Officers and soldiers with experience in city fighting", "Strong tank armies that could drive around the city", "High spirits: everyone knew that the war was almost over"] },
    challenges: { ge: ["Too few shells, hardly any fuel", "No reserves behind the front", "Untrained and very young or old soldiers", "Hitler's orders never to retreat", "No hope of winning, so more and more soldiers tried to get away"],
      su: ["Only two weeks to prepare the attack", "Wet ground and few roads on the Oder", "Rivalry between Zhukov and Konev", "Tanks are easy targets in narrow streets", "Armies shooting toward each other inside the same city"] },
    oob: {
      ge: ["Hitler, High Command in and near Berlin", [
        ["Army Group Vistula (Heinrici)", ["Third Panzer Army (Manteuffel): XXXII, Oder and XLVI Panzer Corps", "Ninth Army (Busse): CI Corps, LVI Panzer Corps (Weidling), XI SS Panzer Corps, V SS Mountain Corps, Frankfurt garrison"]],
        ["Army Group Center (Schörner), northern part", ["Fourth Panzer Army (Gräser): V Corps, Panzer Corps Großdeutschland, LVII Panzer Corps"]],
        ["Twelfth Army (Wenck)", ["XX Corps and others: new divisions named Clausewitz, Scharnhorst, Theodor Körner, Ulrich von Hutten and more"]],
        ["Berlin (Reymann, from April 23 Weidling)", ["LVI Panzer Corps after its retreat, Battle Group Mohnke (SS), Volkssturm, police, Hitler Youth"]]]],
      su: ["Supreme High Command (Stalin)", [
        ["2nd Belorussian Front (Rokossovsky)", ["2nd Shock, 19th, 49th, 65th and 70th Armies, 5th Guards Tank Army"]],
        ["1st Belorussian Front (Zhukov)", ["61st, 1st Polish and 47th Armies", "3rd Shock, 5th Shock, 8th Guards (Chuikov), 69th and 33rd Armies, 3rd Army in reserve", "1st Guards Tank (Katukov) and 2nd Guards Tank Army (Bogdanov)"]],
        ["1st Ukrainian Front (Konev)", ["3rd Guards, 13th, 5th Guards, 2nd Polish and 52nd Armies, later also the 28th Army", "3rd Guards Tank (Rybalko) and 4th Guards Tank Army (Lelyushenko)"]]]],
    },
    west: [["The Western Allies on the Elbe (they did not fight for Berlin):", "U.S. 12th Army Group (Bradley) with the Ninth Army (Simpson) and First Army (Hodges); British 21st Army Group (Montgomery) farther north. Supreme Commander: Eisenhower."]],
    think: "The Soviet Union could not lose this battle. So what could its leaders still decide that would save or cost lives? Think about time, routes and tactics.",
  };

  const TACTICS = {
    lead: "How did each side fight, and what made it hard? Compare the two columns, then look for the same ideas in the step-by-step battle.",
    tactics: {
      ge: { title: "German tactics", items: [
        ["Empty the first line", "Pull back just before the bombardment, so that the shells fall on empty trenches. Then fight from the second line.", "Heinrici did this on the Oder in the night of April 15–16."],
        ["Use land and water", "Flood the fields, hold the high ground, blow up bridges.", "The Oder valley at Seelow. In Berlin 128 of 226 bridges were destroyed."],
        ["Ambush in the streets", "Small groups with Panzerfausts in cellars, machine guns and snipers on upper floors. Let the first tank pass, then shoot.", "Tanks that came without infantry were lost quickly."],
        ["Rings and strongpoints", "Outer ring, S-Bahn ring and the \"Citadel\" in the center, with flak towers as fortresses.", "The Zoo flak tower fired until the night of May 1."],
        ["Hold on for rescue", "Hitler hoped for attacks from outside by Steiner, Wenck and Busse.", "Steiner never attacked. Wenck got within about 20 miles."]] },
      su: { title: "Soviet tactics", items: [
        ["Massed artillery", "Thousands of guns on a narrow front prepare every attack.", "At the Teltow Canal there was about one gun or heavy mortar for every five feet of the attack front."],
        ["Surround first, then take the city", "Tank armies drive around the city from north and south and cut it off from help.", "The ring closed at Ketzin on April 25, nine days after the start."],
        ["Assault groups", "Infantry, engineers, a few tanks and heavy guns in groups of about 80. They had learned this since Stalingrad.", "Chuikov had written down rules for city fighting."],
        ["Through the walls", "Move from house to house through holes, cellars and roofs, not along the street.", "Look at \"All arms together\" in the side view."],
        ["Go around strongpoints", "Leave bunkers and flak towers behind, surrounded, and keep moving.", "The towers at Humboldthain and Friedrichshain were passed on April 26–27."],
        ["Talk when it helps", "Loudspeakers and officers with white flags asked for surrender.", "The Spandau Citadel gave up without a battle."]] },
    },
    challenges: {
      ge: { title: "Challenges for the Germans", items: [
        ["No reserves", "Once the Oder line broke, there was nobody behind it."],
        ["Orders from a bunker", "Hitler moved units on his map that no longer existed. He forbade retreats until it was too late."],
        ["Supplies", "Large stores were outside the city and were lost in the first days. Planes could bring only a few tons."],
        ["Untrained fighters", "Volkssturm men had armbands instead of uniforms, old rifles and a handful of bullets."],
        ["Fear and terror", "SS and police squads shot or hanged soldiers and civilians who wanted to stop fighting."]] },
      su: { title: "Challenges for the Soviets", items: [
        ["Time pressure", "Stalin wanted Berlin before the Americans could change their minds, and if possible by May 1. Haste cost many lives."],
        ["The Seelow Heights", "Open, flooded ground in front of a steep slope. The traffic jam made it worse."],
        ["Rivalry and friendly fire", "Zhukov's and Konev's armies did not always know where the other was. Guns and planes hit their own side."],
        ["Tanks in the city", "Of about 6,250 tanks and self-propelled guns, close to 2,000 were lost in the operation."],
        ["Civilians everywhere", "More than two million people were in the battle zone. Heavy weapons hit them too. Discipline broke down in many units."]] },
    },
    ground: [
      ["The Oder valley (April 16–19)", "Flat, flooded fields below a steep slope", "Helps the defender. Everything must move on a few roads. Numbers cannot be used well."],
      ["The land around Berlin (April 19–25)", "Forests, lakes and good highways", "Helps fast tank armies. They drive around defended towns and close the ring."],
      ["The city (April 24 – May 2)", "Canals, straight streets, five-story stone houses, tunnels", "Helps small groups. A few people can stop a tank. Every block costs time and lives."],
    ],
    block: ["Heavy guns or howitzers are pulled forward and fire straight at the strongest house.", "Under smoke and machine gun fire, a small team runs to the first house or blows a hole in its wall.", "The team clears the house from the cellar up or from the roof down, and blasts a hole into the next house.", "Tanks follow close to the walls and fire at windows across the street.", "Engineers clear mines and barricades, so that guns and supplies can move up.", "Fresh troops take over, and the next group goes on. Many units attacked day and night in turns."],
    think: "In the city the weaker side had many advantages. Why did the Germans still lose Berlin within a week? Use at least two examples.",
  };

  const OUTCOME = {
    lead: "The Soviet Union won. Berlin surrendered on May 2, 1945, and Germany six days later. The victory ended Nazi rule, but the price was enormous for soldiers and civilians on all sides.",
    stats: [["17 days", "from the attack on April 16 to the surrender of Berlin on May 2"], ["About 81,000", "Soviet and Polish soldiers killed or missing"], ["92,000–100,000", "German soldiers killed (estimate)"], ["About 125,000", "civilians killed in the whole operation (estimate, very uncertain)"], ["About 480,000", "German prisoners (Soviet claim)"], ["About 2,000", "Soviet tanks and self-propelled guns lost, almost one in three"]],
    lossMax: 280251,
    lossBars: [["Soviet & Polish: dead or missing", 81116, "su"], ["Soviet & Polish: wounded or sick", 280251, "su"], ["German: dead (high estimate)", 100000, "ge"], ["German: dead (low estimate)", 92000, "ge"]],
    lossNote: "The Soviet numbers come from military archives opened around 1990. They cover the whole operation from April 16 to May 8, not only the city. German records were mostly lost, so the numbers of dead are estimates. No one knows how many Germans were wounded.",
    suHead: ["", "Dead or missing", "Wounded or sick"],
    suRows: [["1st Belorussian Front (Zhukov)", "37,610", "141,880"], ["1st Ukrainian Front (Konev)", "27,580", "86,245"], ["2nd Belorussian Front (Rokossovsky)", "13,070", "46,040"], ["Polish armies", "2,825", "6,067"]],
    suNote: "From G. F. Krivosheev's study of Soviet archives. Equipment lost: about 1,997 tanks and self-propelled guns, 2,108 guns and mortars, and 917 combat aircraft. Small navy and coastal losses are left out, so the rows add up to slightly less than the totals.",
    reach: [["Front line near Seelow to Müncheberg, April 16–19", 13, "su"], ["Müncheberg to Ketzin, around Berlin, April 19–25", 54, "su"], ["S-Bahn ring to the Reichstag, April 26–30", 2, "su"]],
    reachNote: "Straight lines measured on this map. Zhukov's armies needed four days for the first part, six days for the second and about four days for the third. What does that tell you about the land, and about cities?",
    city: [["Buildings", "About a third of all homes in Berlin destroyed or badly damaged, most of them by earlier bombing"], ["Bridges", "128 of 226 blown up"], ["People", "From 4.3 million (1939) down to about 2.5 million or less"], ["Food", "Ration cards from mid-May 1945. About 1,200 calories a day for many people"], ["Water, power, trains", "Mostly broken. The first subway trains ran again in mid-May"]],
    civ: ["Nobody knows exactly how many civilians died. An often-used estimate is 125,000 for the whole operation. Some historians think about 20,000 or more died in the city during the fighting. People died from shells, in burning houses, from hunger and sickness, and by suicide.",
      "During and after the battle Soviet soldiers raped very many women and girls. Historians estimate at least 100,000 victims in Berlin. Many soldiers did not take part, and some officers punished it, but the crimes went on for weeks. In East Germany they were not talked about for decades.",
      "Many of the attackers had lost family and seen burned villages and death camps on their way. That explains some of the hatred. It does not excuse crimes against civilians.",
      "For others, the same days meant freedom. Prisoners in camps such as Sachsenhausen, hundreds of thousands of forced workers, and about 1,500 Jewish people who had survived in hiding in Berlin no longer had to fear the Nazis."],
    results: [
      ["For Germany", "Unconditional surrender, the end of the Nazi dictatorship, and occupation by four powers. Later two German states until 1990."],
      ["For Berlin", "Divided into four sectors. In 1948–49 the Soviets blocked the roads, and the Airlift supplied the west of the city. In 1961 the Berlin Wall was built."],
      ["For the Soviet Union", "It became one of two world powers. It kept control over eastern Europe and eastern Germany for more than 40 years."],
      ["For Poland", "Its soldiers were among the winners, and its border moved west to the Oder and Neisse. But it came under Soviet control and was not free until 1989."],
      ["For Germans in the east", "Millions fled or were forced out of areas that became Polish, Soviet or Czechoslovak again."],
      ["For justice", "From November 1945 leading Nazis were tried in Nuremberg for war crimes and crimes against humanity."],
    ],
    lessons: [
      ["Ground", "A good position can hold up a much larger army, but only for a time."],
      ["Cities", "Cities swallow armies. Tanks need infantry, and infantry needs heavy guns."],
      ["Command", "Rivalry can speed up an attack, and it can also cost lives."],
      ["Leaders", "The battle went on for days after it was lost, because one man would not give up and too many obeyed."],
    ],
    debate: [
      ["Should the Americans have gone for Berlin?", ["Yes, say some: the resistance in the west was weak, and holding Berlin might have helped in the Cold War. General Simpson always believed he could have done it.", "No, say others: the force over the Elbe was small, and supplies were far behind. The zones were already agreed on, so the Americans would have had to leave the land again."]],
      ["Did Zhukov have to attack the Seelow Heights head-on?", ["Critics say that the attack was clumsy and was rushed because of the race with Konev. Chuikov himself criticized Zhukov after the war.", "Defenders say that it was the shortest way. Breaking the Ninth Army here also kept most of it out of Berlin, where it would have made the fight much longer."]],
      ["Was the battle in the city necessary?", ["The U.S. Army historian Earl Ziemke wrote that the battle for Berlin was really fought outside the city. After April 25 Berlin could not have held out for long anyway.", "The Soviets wanted a clear end, by May 1 if possible. They also feared that Hitler might escape, or that the Germans might surrender only to the West."]],
      ["Who raised the flag on the Reichstag, and when?", ["Several groups carried flags. One was probably put up late on April 30, and nobody took a photo in the dark.", "For years the Soviet Union named Mikhail Yegorov and Meliton Kantaria as the heroes. The soldiers in Khaldei's photo from May 2 were different men."]],
    ],
    quotes: [["Gen. Helmuth Weidling, order to the defenders of Berlin, May 2, 1945 (translated)", "On April 30, 1945, the Führer took his own life and so abandoned us who had sworn loyalty to him."], ["Earl F. Ziemke, U.S. Army historian, 1968", "The battle for Berlin was fought outside the city; what went on in the capital was hardly more than a contested mop-up."]],
    questions: ["Why did Hitler refuse to surrender, and why did so many people obey him until the end?", "Was Eisenhower right to stop at the Elbe? Give arguments for both sides, then your own opinion.", "Compare the speed of the attack at Seelow, around Berlin and inside Berlin. What explains the differences?", "How did Stalin use the rivalry between Zhukov and Konev? What were the good and bad results?", "For some people in Berlin May 1945 meant defeat, for some liberation, and for some new violence. Explain how all three can be true.", "How did this battle shape the Cold War?"],
  };

  const GUIDE = [
    ["The starting line", "overview", ["Where was the front on April 15? Describe the positions of the Soviets, the Americans and the Germans.", "Turn on two later dates under \"Compare the front line over time.\" How did the Soviets move around Berlin?"]],
    ["Before the battle", "context", ["Why did the Soviets wait on the Oder from February to April?", "Give two reasons why Eisenhower did not go for Berlin.", "How did Stalin make his two marshals compete?"]],
    ["The battle plans", "plan", ["What tasks did Zhukov, Konev and Rokossovsky have?", "What was the German plan at the Seelow Heights? What was its weak point?", "Open \"Americans at the Elbe.\" Which American unit was closest to Berlin, and how far was it?"]],
    ["Comparing the two sides", "strength", ["Choose one moment and compare the numbers. About how many Soviet soldiers were there for each German?", "Name one advantage that the weaker side had. How did it use it?"]],
    ["Tactics and challenges", "tactics", ["Why were tanks alone in the street in danger? How did the Soviets solve the problem?", "Explain \"Go around strongpoints\" in your own words."]],
    ["The battle", "battle", ["Choose one \"What would you do?\" question. Was your answer the same as the real decision?", "Which date do you think was the turning point? Explain.", "Why did Wenck's attack fail, and whom did it still help?"]],
    ["Side view", "side", ["Why did the searchlights not work as planned?", "Draw or describe how an assault group takes a house."]],
    ["Outcome", "outcome", ["What did the battle cost each side? Why are some of the numbers only estimates?", "Choose one of the historians' debates. Which side convinces you more, and why?", "Write a short paragraph: How did the Battle of Berlin change Germany and Europe?"]],
  ];

  const QUIZ = [
    ["Which armies fought against Germany in the Battle of Berlin?", ["American and British", "Soviet and Polish", "French and American", "Soviet and American"], 1, "About 2.5 million Soviet soldiers, including two Polish armies, attacked. The Americans and British stopped at the Elbe River."],
    ["Why did Eisenhower stop at the Elbe?", ["He ran into a strong German army at the river", "Stalin ordered him to", "Berlin would be in the Soviet zone anyway, and he wanted to save lives", "The war was already over"], 2, "The zones had been agreed on before. General Bradley guessed that Berlin could cost 100,000 casualties."],
    ["What made the Seelow Heights hard to attack?", ["Thick jungle", "Flooded fields in front of a steep slope", "A large stone wall", "Deep snow"], 1, "Tanks and trucks could only use a few roads, in full view of the German guns."],
    ["Why did the first Soviet bombardment do little damage?", ["The guns had the wrong shells", "Rain put out the fuses", "Most Germans had already moved back to the second line", "It hit the wrong city"], 2, "Heinrici had pulled them back during the night."],
    ["Which two Soviet marshals raced for Berlin?", ["Zhukov and Konev", "Stalin and Chuikov", "Rokossovsky and Berzarin", "Patton and Montgomery"], 0, "Stalin let the line between their areas end at Lübben, before Berlin."],
    ["What happened on April 25, 1945?", ["Hitler died", "Berlin was surrounded, and Americans and Soviets met at Torgau", "Berlin surrendered", "The Soviets crossed the Oder"], 1, "On the same day the ring closed at Ketzin and patrols met on the Elbe."],
    ["What was the S-Bahn ring in the battle?", ["A group of spies", "A radio network", "A railway line used as a defense line", "A street market"], 2, "The railway ran on banks and in cuts around the center of the city."],
    ["How did Soviet assault groups often move through a city block?", ["Through holes in the walls from house to house", "Down the middle of the street", "Only by subway train", "By parachute"], 0, "The street was under fire, so engineers opened a way through the houses."],
    ["Why did Steiner's attack on April 22 not happen?", ["He surrendered to the Americans", "He did not have the troops that Hitler believed in", "It rained too much", "He was in Italy"], 1, "On Hitler's map there was an army. In reality there were only a few thousand men."],
    ["What did Wenck's Twelfth Army achieve?", ["It saved Berlin", "It captured Stalin's headquarters", "It opened a way west for soldiers and refugees", "Nothing at all"], 2, "It stopped about 20 miles from the city center, but helped many people escape to the Elbe."],
    ["What do we know about the famous photo of the flag on the Reichstag?", ["It was taken during the attack at night", "It was staged on May 2 and later retouched", "It was painted by an artist", "It shows American soldiers"], 1, "Yevgeny Khaldei took it after the fighting. It is still an important document, but it shows a scene made for the camera."],
    ["What happened to Berlin after the war?", ["It became a Soviet city", "It was left empty", "It was divided into four sectors", "It became part of Poland"], 2, "American, British, French and Soviet sectors. Later the city became the center of the Cold War."],
  ];

  return { BRIEF, CONTEXT, STRENGTH, TACTICS, OUTCOME, GUIDE, QUIZ };
})();
