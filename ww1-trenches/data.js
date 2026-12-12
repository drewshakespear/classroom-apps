// The Trenches of the Western Front: content (feature types, glossary, routine, quiz).
// Plain data only. Facts use widely cited figures; where sources differ the text says "about".
window.TRENCH = (() => {
  "use strict";

  // Map categories (legend groups + layers)
  const CATS = {
    lines:     { name: "Trench lines",            icon: "═" },
    obstacles: { name: "Barbed wire & obstacles", icon: "✕" },
    nml:       { name: "No man's land",           icon: "○" },
    weapons:   { name: "Machine guns & weapons",  icon: "◉" },
    artillery: { name: "Artillery & observation", icon: "◆" },
    command:   { name: "Headquarters & signals",  icon: "⚑" },
    shelter:   { name: "Dugouts & shelters",      icon: "▣" },
    medical:   { name: "Medical",                 icon: "✚" },
    supply:    { name: "Supply & transport",      icon: "▤" },
    under:     { name: "Underground (mines)",     icon: "⇣" },
    places:    { name: "Terrain & places",        icon: "△" },
  };

  const SIDES = {
    brit: { name: "British (Allied)", short: "British" },
    ger: { name: "German", short: "German" },
    none: { name: "Both sides", short: "Both sides" },
  };

  // badge: code shown inside the map symbol. shape: circle | flag | diamond | cross | square | ring | none
  const T = {};
  const add = (id, o) => { T[id] = Object.assign({ id, related: [] }, o); };

  // ------------------------------------------------------------------ zones
  add("zone-nml", { name: "No man's land", cat: "nml", side: "none", shape: "none",
    short: "The open, cratered ground between the two front lines.",
    text: [
      "No man's land was the strip of ground between the British and German front-line trenches. It was usually between about 100 and 400 yards wide, but in some places the lines were less than 30 yards apart and in others more than half a mile.",
      "In daylight almost nothing moved there: anyone who stood up could be shot by a sniper or a machine gunner. At night it filled with activity. Patrols crawled out to listen and to take prisoners, wiring parties repaired the barbed wire, and soldiers in listening posts lay still and tried to hear what the enemy was doing.",
      "After months of shelling the ground became a wilderness of overlapping shell holes, broken wire, wrecked equipment and the bodies of soldiers who could not be recovered. In wet weather the craters filled with water and mud deep enough to drown in.",
    ],
    facts: ["Typical width: about 100–400 yards (90–370 m).", "On Christmas 1914, in parts of the line, British and German soldiers met in no man's land during an unofficial truce.", "Crossing it under fire was the central problem of the war on the Western Front."],
    related: ["crater", "wire-brit", "wire-ger", "lp", "patrol"] });
  add("zone-brit-rear", { name: "British rear area", cat: "places", side: "brit", shape: "none",
    short: "Artillery, headquarters, depots, camps and roads, miles behind the line.",
    text: [
      "Behind the trenches lay a huge area that kept the front line alive. Here were the artillery batteries, the headquarters of brigades and divisions, ammunition and ration dumps, horse lines, light railways, field kitchens, dressing stations and the villages where battalions rested.",
      "Most soldiers spent more of their time here than in the front line. The rear was safer, but not safe: long-range guns and, later, aircraft could reach it.",
    ],
    facts: ["On this map the rear areas are compressed (squeezed about 10 to 1) so they fit. Only the band between the scale-break lines is drawn to scale."],
    related: ["battery-18", "battery-heavy", "hq-bde", "dump-ammo", "billets", "light-rail"] });
  add("zone-ger-rear", { name: "German rear area", cat: "places", side: "ger", shape: "none",
    short: "The German artillery, reserves, command posts and supply lines.",
    text: [
      "The German rear area worked the same way as the British one. Because the Germans had chosen where to stop in 1914, they usually held the higher ground, and from 1916 they built several complete defensive positions, one behind the other, so that a break-in at the front would not become a breakthrough.",
    ],
    facts: ["The German Second Position was often 2,000–4,000 yards behind the first.", "On this map the rear areas are compressed about 10 to 1."],
    related: ["ger-second", "gbattery-field", "gbattery-heavy", "ghq-div"] });
  add("zone-brit-trench", { name: "British trench zone", cat: "places", side: "brit", shape: "none",
    short: "The three British lines and the ground between them.",
    text: ["Between the front line and the reserve line lay a maze of trenches, dugouts, stores and saps. This whole belt, drawn to scale on this map, was usually less than a mile deep. Soldiers moved through it in communication trenches because the open ground was watched by the enemy."],
    facts: ["The front, support and reserve lines together were the 'trench system'."],
    related: ["brit-front", "brit-support", "brit-reserve", "comm-brit"] });
  add("zone-ger-trench", { name: "German first position", cat: "places", side: "ger", shape: "none",
    short: "Three German trench lines (Graben I, II and III) forming the First Position.",
    text: ["The Germans organised their defences into 'positions' (Stellungen). Each position contained three trench lines, usually 150–200 yards apart, linked by communication trenches and protected by thick belts of wire. Strongpoints, fortified villages and woods were built into the position so that it could hold out even if part of it was lost."],
    facts: ["German trench maps numbered the lines of a position I, II and III."],
    related: ["ger-front", "ger-support", "ger-reserve", "redoubt"] });
  add("zone-outpost", { name: "Outpost zone (1917–18)", cat: "places", side: "ger", shape: "none", eras: [1917],
    short: "A lightly held belt designed to absorb an attack.",
    text: [
      "From early 1917 the German army changed how it defended. Instead of packing men into the front trench, where artillery killed them, it held the front lightly as an 'outpost zone' of small posts and machine guns.",
      "Attackers who got through were slowed and broken up, then hit by machine guns in the battle zone behind and by counter-attacks from fresh reserves. This was called 'elastic defence' or 'defence in depth'. The British adopted a similar system in 1918.",
    ],
    facts: ["German doctrine: 'Principles of Command in the Defensive Battle' (December 1916).", "Concrete pillboxes were a key part of the new system."],
    related: ["zone-battle", "pillbox", "ger-front"] });
  add("zone-battle", { name: "Battle zone (1917–18)", cat: "places", side: "ger", shape: "none", eras: [1917],
    short: "The main German fighting zone, with strongpoints and counter-attack troops.",
    text: ["Behind the outpost zone, the battle zone (often 1,500–2,500 yards deep) was where the defenders meant to stop and destroy an attack. It was dotted with machine-gun nests, pillboxes and strongpoints that supported each other, with special counter-attack divisions (Eingreif divisions) waiting behind it."],
    facts: ["The Hindenburg Line, built in the winter of 1916–17, used this design."],
    related: ["zone-outpost", "pillbox", "redoubt"] });

  // ------------------------------------------------------------------ lines
  add("brit-front", { name: "Front line (fire trench)", cat: "lines", side: "brit", shape: "none",
    short: "The British trench nearest the enemy, built in bays and traverses.",
    text: [
      "The front line, or fire trench, was the trench closest to the enemy. It was dug about 7 feet (2 m) deep so that a man could walk upright without being seen, with a raised fire step on which sentries stood to look and shoot over the top.",
      "It was never dug straight. Seen from above it zig-zagged in a pattern of fire bays and traverses, like the battlements of a castle. The traverses (solid blocks of earth) meant that a shell bursting in one bay, or an enemy who got into the trench, could not hit everyone along it.",
      "Only part of a battalion held the front line at once, with sentries posted in the bays day and night. At dawn and dusk everyone 'stood to' on the fire step in case of attack.",
    ],
    facts: ["A fire bay was usually about 9–10 yards long.", "Earth piled in front was the parapet; behind was the parados.", "Look at the cross-section tab to see the parts of a trench."],
    quote: { text: "We're here because we're here because we're here because we're here.", by: "Soldiers' song, sung to the tune of 'Auld Lang Syne'" },
    related: ["brit-support", "firebay", "wire-brit", "comm-brit", "sap"], section: "firestep" });
  add("brit-support", { name: "Support trench", cat: "lines", side: "brit", shape: "none",
    short: "The second line, about 70–100 yards behind the front.",
    text: [
      "The support trench ran roughly parallel to the front line, usually about 70–100 yards behind it. It was close enough for its troops to reinforce or counter-attack the front line quickly, but far enough back that a single bombardment could not destroy both.",
      "Most of the dugouts, company and battalion headquarters, aid posts and stores were here. If the enemy captured the front line, the support line became the new front.",
    ],
    facts: ["Soldiers rotated between the front, support and reserve lines.", "It had its own barbed wire."],
    related: ["brit-front", "brit-reserve", "hq-bn", "rap", "dugout-brit"] });
  add("brit-reserve", { name: "Reserve trench", cat: "lines", side: "brit", shape: "none",
    short: "The third line, several hundred yards back, for reserve troops.",
    text: [
      "The reserve line lay several hundred yards behind the support line. Troops here were resting, carrying supplies forward or waiting to counter-attack if the enemy broke through. Ration dumps, water points and the heads of the communication trenches were often nearby.",
    ],
    facts: ["The distance varied a lot: often 400–600 yards or more behind the support line.", "Work parties from the reserve line spent their nights carrying supplies and digging."],
    related: ["brit-support", "dump-ration", "comm-brit"] });
  add("comm-brit", { name: "Communication trench", cat: "lines", side: "brit", shape: "none",
    short: "Zig-zag trenches that linked the lines to the rear.",
    text: [
      "Communication trenches ran from the rear to the front, at right angles to the fighting lines. Everything and everyone went through them: reliefs, ration parties, wounded men on stretchers, runners with messages, and ammunition.",
      "They zig-zagged so that the enemy could not fire straight down them. They were often crowded, flooded and confusing, and many were over a mile long. To stop traffic jams, some were marked 'UP' (to the front) and 'DOWN' (to the rear).",
      "The British named trenches after streets and places at home, such as Piccadilly or Sauchiehall Street, and put up signboards at the junctions.",
    ],
    facts: ["Going up to the front through the communication trenches at night could take hours.", "Names on this map are made up in the British style."],
    related: ["brit-front", "brit-reserve", "trench-names"] });
  add("sap", { name: "Sap", cat: "lines", side: "none", shape: "none",
    short: "A narrow trench pushed out into no man's land.",
    text: [
      "A sap was a short, narrow trench dug forward from the front line into no man's land. It usually ended in a listening post, a bombing post or a machine-gun position. Saps were also used to start a new front line closer to the enemy, by digging several and then joining up their ends.",
      "'Sapping' was dangerous: the diggers ('sappers') worked at the head of the trench, often at night and often in sight of the enemy.",
    ],
    facts: ["The Royal Engineers are still nicknamed 'sappers'.", "Saps led out to the listening posts on this map."],
    related: ["lp", "brit-front"] });
  add("ger-front", { name: "German front line", cat: "lines", side: "ger", shape: "none",
    short: "The German fire trench, often on higher ground.",
    text: [
      "German front-line trenches followed the same pattern of bays and traverses. They were often better built than British ones, with timber or wicker revetting, and their deep dugouts kept the garrison safe during bombardments.",
      "In 1914 the Germans stopped their retreat on ground of their choosing, so their line usually ran along ridges and higher ground. That gave them better observation, better drainage and a better field of fire.",
      "On British trench maps, German trenches were printed in red, which this map copies. From 1916 British trenches were often left off British maps for security.",
    ],
    facts: ["German name: Kampfgraben or Graben I (first trench).", "From 1917 the front line was held only lightly (see the outpost zone)."],
    related: ["ger-support", "wire-ger", "mg08", "dugout-ger"], section: "firestep" });
  add("ger-support", { name: "German support trench", cat: "lines", side: "ger", shape: "none",
    short: "Graben II: the second German line.",
    text: ["The second trench of the German first position held more troops, dugouts and machine guns. German doctrine in 1915–16 said the first position must be held at all costs, and that any lost trench must be retaken at once by counter-attack."],
    facts: ["Usually about 150–200 yards behind the German front trench."],
    related: ["ger-front", "ger-reserve", "pillbox"] });
  add("ger-reserve", { name: "German reserve trench", cat: "lines", side: "ger", shape: "none",
    short: "Graben III: the rear line of the first position.",
    text: ["The third German trench sheltered the reserve companies and battalion headquarters. Communication trenches linked it forward to the fighting lines and back to the Second Position."],
    facts: ["The space between Graben I and III was usually 300–500 yards deep."],
    related: ["ger-support", "ger-second", "ghq-bn"] });
  add("ger-second", { name: "German Second Position", cat: "lines", side: "ger", shape: "none",
    short: "A complete second defensive system, thousands of yards back.",
    text: [
      "From 1915 the Germans built a complete Second Position (2. Stellung) far behind the first, out of range of most enemy field guns. If attackers captured the first position, they would have to stop, bring their artillery forward, and start again.",
      "On the Somme in July 1916 the British reached the German Second Position on a few parts of the front, but it took months of fighting to break through it.",
    ],
    facts: ["Often 2,000–4,000 yards behind the first position.", "Later a third and fourth position were added in places."],
    related: ["ger-reserve", "zone-ger-rear"] });
  add("comm-ger", { name: "German communication trench", cat: "lines", side: "ger", shape: "none",
    short: "Zig-zag approach trenches on the German side.",
    text: ["German communication trenches (Laufgräben) did the same job as British ones. British maps gave them English names, so the soldiers attacking them knew where to go."],
    facts: ["British mapmakers named German trenches too, often by letter or theme in one area."],
    related: ["comm-brit", "ger-front"] });
  add("old-trench", { name: "Old trench (disused)", cat: "lines", side: "brit", shape: "none",
    short: "An abandoned trench from earlier fighting.",
    text: ["As the line moved backward and forward, old trenches were left behind. Some were filled in, some used as rubbish dumps or burial places, and some kept as extra defences. Maps showed them as broken or faint lines."],
    facts: ["This one is the line both armies dug in 1914, before they settled on today's positions."],
    related: ["brit-reserve"] });
  add("firebay", { name: "Fire bays & traverses", cat: "lines", side: "none", shape: "none",
    short: "The battlement pattern of a front-line trench.",
    text: ["Each fire bay held a few men on the fire step. Between bays were traverses: blocks of earth around which the trench bent. A shell or grenade bursting in one bay was stopped by the traverses on either side, and an enemy who got into the trench could only see one bay at a time."],
    facts: ["See the trench detail diagram in the Cross-section tab."],
    related: ["brit-front"], section: "plan" });

  // ------------------------------------------------------------------ obstacles
  add("wire-brit", { name: "British barbed wire", cat: "obstacles", side: "brit", shape: "none",
    short: "Belts of barbed wire in front of the British trenches.",
    text: [
      "Barbed wire was strung on wooden or iron posts in belts several yards deep. It could not stop an attacker, but it slowed him down in the open, where machine guns could hit him.",
      "Wire had to be put out and repaired at night by 'wiring parties'. Corkscrew-shaped screw pickets could be twisted into the ground silently, instead of hammering posts. Gaps were left so that patrols could get out, and moved often so the enemy could not aim at them.",
    ],
    facts: ["Ready-made rolls ('concertina wire') and frames ('knife rests') could be thrown out quickly.", "British belts were usually thinner than German ones."],
    quote: { text: "If you want to find the old battalion, I know where they are… They're hanging on the old barbed wire.", by: "British soldiers' song, 'Hanging on the Old Barbed Wire'" },
    related: ["wire-ger", "zone-nml"], section: "wire" });
  add("wire-ger", { name: "German barbed wire", cat: "obstacles", side: "ger", shape: "none",
    short: "Thick German wire belts, often 30 yards or more deep.",
    text: [
      "German wire was often far thicker than British wire, laid in two or three belts each many yards deep. Before an attack the artillery was supposed to cut it, but shrapnel shells from field guns cut wire badly, and on the first day of the Somme (1 July 1916) uncut wire in many places left attacking troops stranded in front of machine guns.",
      "From 1917 the wire was often laid in zig-zags that funnelled attackers into gaps covered by machine guns. In 1917 the British introduced a new fuze (the No. 106) that made shells burst the instant they touched the ground, which cut wire far better.",
    ],
    facts: ["In 1917–18 tanks crushed paths through the wire.", "Switch on 1917–18 to see the funnel pattern."],
    related: ["wire-brit", "mg08", "battery-18"], section: "wire" });

  // ------------------------------------------------------------------ nml features
  add("crater", { name: "Shell craters", cat: "nml", side: "none", shape: "none",
    short: "Holes blasted by artillery shells.",
    text: [
      "Artillery caused most of the casualties on the Western Front, and its shells churned the ground into overlapping craters. In heavy fighting a landscape of fields and woods could be turned into a moonscape within weeks.",
      "Craters gave cover to patrols and to wounded men, but in wet weather they filled with water. At Passchendaele in autumn 1917, men and horses drowned in flooded shell holes.",
    ],
    facts: ["Before the Somme attack the British fired about 1.5 million shells in a week.", "Many shells failed to explode; farmers in France and Belgium still dig up tons of them every year (the 'iron harvest').", "The number of craters on the map changes with the year you choose."],
    quote: { text: "Bent double, like old beggars under sacks, / Knock-kneed, coughing like hags, we cursed through sludge,", by: "Wilfred Owen, 'Dulce et Decorum Est' (1917–18)" },
    related: ["zone-nml", "mine-crater", "battery-18"] });
  add("mine-crater", { name: "Mine craters", cat: "nml", side: "none", shape: "none", eras: [1915, 1916, 1917],
    short: "Huge craters left by underground mines.",
    text: [
      "Where the lines were close together, both sides dug tunnels under no man's land and blew up the enemy trenches with tons of explosives. The resulting craters could be over 100 yards wide. Both sides then raced to occupy the crater lip, which gave a view over the enemy line.",
      "On 1 July 1916 the British blew a series of mines on the Somme, including Lochnagar, whose crater is about 330 feet (100 m) across and can still be visited.",
    ],
    facts: ["At Messines (7 June 1917) 19 British mines with nearly a million pounds of explosive destroyed the German front line; the blast was reportedly heard in England."],
    related: ["tunnel", "salient"] });
  add("lp", { name: "Listening post", cat: "nml", side: "none", shape: "circle", badge: "LP",
    short: "A small post in no man's land where sentries listened for the enemy.",
    text: [
      "At the end of a sap, or in a shell hole out in no man's land, two or three men lay silently through the night, listening for enemy patrols, wiring parties or the sounds of an attack being prepared. They passed warnings back by a tug on a string, a whisper or a field telephone.",
      "It was one of the most nerve-racking jobs in the trenches.",
    ],
    facts: ["Listening posts were usually only manned at night."],
    related: ["sap", "patrol", "zone-nml"] });
  add("patrol", { name: "Night patrol route", cat: "nml", side: "brit", shape: "none",
    short: "The route of a night patrol or trench raid.",
    text: [
      "Each night small patrols crawled into no man's land to check the enemy wire, find out which units were opposite, and stop the enemy patrolling. Bigger trench raids of 10 to 200 men broke into the enemy trench to take prisoners, blow up dugouts and gather information.",
      "Raids were feared and often resented by the soldiers, but commanders thought they kept up an 'offensive spirit'.",
    ],
    facts: ["Raiders blackened their faces and carried clubs, knives and grenades rather than rifles.", "Signal flares (Very lights) could suddenly light up a patrol caught in the open; the rule was to freeze."],
    related: ["lp", "zone-nml", "wire-ger"] });
  add("sunken-road", { name: "Sunken road", cat: "places", side: "none", shape: "none",
    short: "A country lane cut below the level of the fields.",
    text: ["Old farm lanes worn below the level of the surrounding ground gave rare cover in no man's land. Both sides used them as jumping-off points or outposts. On 1 July 1916, the 1st Lancashire Fusiliers gathered in a sunken lane in no man's land near Beaumont-Hamel before attacking; a British army cameraman filmed them there."],
    facts: ["Natural features like roads, banks and woods shaped where trenches ran."],
    related: ["zone-nml"] });
  add("ruin-farm", { name: "Ruined farm", cat: "places", side: "none", shape: "none",
    short: "A farm caught between the lines and destroyed by shellfire.",
    text: ["Farms, villages and woods caught in the fighting were destroyed. Their cellars and rubble were turned into strongpoints and observation posts. British soldiers gave them nicknames that are still used by historians, such as 'Mucky Farm' for Mouquet Farm on the Somme."],
    facts: ["Hundreds of villages in France and Belgium were completely destroyed; some were never rebuilt and are today marked as 'villages that died for France'."],
    related: ["village", "zone-nml"] });
  add("tank", { name: "Wrecked tank", cat: "nml", side: "brit", shape: "none", eras: [1917],
    short: "A British tank knocked out in no man's land.",
    text: [
      "Tanks were invented to break the trench deadlock. The British first used them on 15 September 1916 at Flers–Courcelette. They could crush wire, cross trenches and shield infantry from machine guns, but early tanks were slow (about 4 mph), broke down often and got stuck in craters and mud.",
      "At Cambrai in November 1917, about 400 tanks attacked together and broke through the Hindenburg Line in a single day. Wrecked tanks left in no man's land were sometimes used as observation posts.",
    ],
    facts: ["The name 'tank' was a code word to hide what the vehicles were while they were shipped."],
    related: ["wire-ger", "zone-nml"] });

  // ------------------------------------------------------------------ weapons
  add("vickers", { name: "Vickers machine gun", cat: "weapons", side: "brit", shape: "circle", badge: "MG",
    short: "Water-cooled British heavy machine gun, sited to fire across the front.",
    text: [
      "The Vickers was a heavy, water-cooled machine gun that could fire about 450–500 rounds a minute for hours on end. A team of six men worked each gun. From 1915 they belonged to a new Machine Gun Corps.",
      "Machine guns were rarely pointed straight ahead. They were placed to fire diagonally across the front (enfilade fire), so that the fields of fire of neighbouring guns crossed and attackers ran into a 'beaten zone' of bullets from the side. Vickers guns were also fired over the heads of troops at targets far behind the enemy line.",
    ],
    facts: ["Weight: about 40 lb for the gun plus about 50 lb for the tripod.", "Fed by fabric belts of 250 rounds.", "Switch on 'Fields of fire' to see the crossing arcs."],
    related: ["lewis", "mg08", "fields-of-fire"], section: "mg" });
  add("lewis", { name: "Lewis gun post", cat: "weapons", side: "brit", shape: "circle", badge: "LG", eras: [1916, 1917],
    short: "A light machine gun one or two men could carry.",
    text: [
      "The Lewis gun was a light, air-cooled machine gun with a round 47-round pan magazine. At about 28 lb it was light enough to be carried forward in an attack, which a Vickers was not.",
      "By 1917 every British infantry platoon had its own Lewis gun section. Together with rifle grenades and bombs, it let small groups of soldiers fight their way forward instead of walking in lines.",
    ],
    facts: ["The gun could fire about 500–600 rounds a minute.", "It appears on this map in 1916 and later."],
    related: ["vickers", "fields-of-fire"] });
  add("mg08", { name: "German machine-gun nest (MG 08)", cat: "weapons", side: "ger", shape: "circle", badge: "MG",
    short: "The German army's heavy machine gun, the most feared weapon in no man's land.",
    text: [
      "The MG 08 was the German version of the Maxim gun. Like the Vickers, it was water-cooled, belt-fed and fired about 450–500 rounds a minute. It was mounted on a heavy sledge and needed a crew of several men.",
      "In defence, German machine guns were carefully sited in hidden positions, often on the flanks, to sweep no man's land with crossing fire. During a bombardment the crews sheltered in deep dugouts, then rushed up the steps as soon as the shelling lifted. On 1 July 1916, the British army suffered about 57,000 casualties, many of them to machine-gun fire.",
    ],
    facts: ["A well-sited machine gun could stop an attacking battalion.", "German infantry regiments had a machine-gun company (six guns at first, later more)."],
    related: ["vickers", "dugout-ger", "pillbox", "fields-of-fire"], section: "mg" });
  add("pillbox", { name: "Concrete pillbox (MEBU)", cat: "weapons", side: "ger", shape: "square", badge: "PB", eras: [1917],
    short: "A reinforced-concrete shelter or machine-gun post.",
    text: [
      "In Flanders the water table was too high for deep dugouts, so in 1917 the Germans built thousands of small reinforced-concrete shelters. The British called them pillboxes. They were placed in a checkerboard so that each one protected its neighbours with machine-gun fire.",
      "Only a direct hit by a heavy shell could break them. In the Third Battle of Ypres (1917) British and Dominion infantry learned to work around them with Lewis guns, rifle grenades and bombs.",
    ],
    facts: ["German name: Mannschafts-Eisenbeton-Unterstände (MEBU), 'reinforced-concrete shelters for men'.", "Tyne Cot Cemetery in Belgium, the largest Commonwealth war cemetery in the world, was built around German pillboxes."],
    related: ["zone-outpost", "zone-battle", "mg08"] });
  add("sniper", { name: "Sniper post", cat: "weapons", side: "none", shape: "circle", badge: "S",
    short: "A hidden position for a marksman with a telescopic sight.",
    text: [
      "Snipers were expert marksmen with telescopic sights who shot anyone who showed himself above the parapet. They hid behind steel loophole plates, in ruined buildings, in trees and even inside fake tree trunks made of steel.",
      "In 1915 German snipers were especially deadly. The British then set up sniping schools and trained their own. Snipers made the rule of the trenches: keep your head down in daylight.",
    ],
    facts: ["Periscopes let sentries look over the parapet without being seen."],
    related: ["loophole", "brit-front"], section: "loophole" });
  add("stokes", { name: "Trench mortar (Stokes)", cat: "weapons", side: "brit", shape: "circle", badge: "TM", eras: [1916, 1917],
    short: "A short-range tube that lobbed bombs into enemy trenches.",
    text: [
      "Trench mortars threw bombs high into the air so they dropped straight down into the enemy trench, which ordinary artillery could rarely do. The British Stokes mortar was a simple 3-inch tube that could fire more than 20 bombs a minute up to about 800 yards.",
      "Trench mortar teams were often unpopular with the infantry around them, because their firing brought enemy retaliation down on that part of the line.",
    ],
    facts: ["Introduced in 1915, common from 1916."],
    related: ["minnie"] });
  add("minnie", { name: "Minenwerfer ('Minnie')", cat: "weapons", side: "ger", shape: "circle", badge: "Mw",
    short: "German trench mortar; British soldiers called its bombs 'Minnies'.",
    text: [
      "The German Minenwerfer ('mine thrower') came in light, medium and heavy versions. The heavy one threw a huge bomb that soldiers could see tumbling through the air before it landed with a shattering explosion that could flatten a stretch of trench.",
    ],
    facts: ["A sentry who spotted one coming would shout a warning and point which way to run."],
    related: ["stokes"] });
  add("gas", { name: "Gas cylinder emplacement", cat: "weapons", side: "brit", shape: "circle", badge: "G", eras: [1915, 1916],
    short: "Cylinders of poison gas buried under the fire step.",
    text: [
      "The Germans first used chlorine gas on a large scale near Ypres on 22 April 1915. The British replied at Loos in September 1915, releasing chlorine from thousands of cylinders dug in under the front-line fire step. It only worked if the wind blew the right way; at Loos some gas blew back over British trenches.",
      "Later both sides fired gas in artillery shells, including phosgene and, from July 1917, mustard gas, which blistered skin and lingered in the ground for days. Gas masks improved quickly, from cloth pads to the British small box respirator of 1916.",
    ],
    facts: ["Gas caused roughly 1.3 million casualties in the war but under 100,000 deaths; many survivors had damaged lungs for life.", "Gongs and rattles hung in the trench gave the gas alarm."],
    quote: { text: "Gas! GAS! Quick, boys! – An ecstasy of fumbling, / Fitting the clumsy helmets just in time;", by: "Wilfred Owen, 'Dulce et Decorum Est' (1917–18)" },
    related: ["brit-front"] });
  add("redoubt", { name: "Redoubt (strongpoint)", cat: "weapons", side: "ger", shape: "square", badge: "R",
    short: "An enclosed fortress of trenches that could defend in every direction.",
    text: [
      "A redoubt was a fortified strongpoint built into the trench system: a ring of trenches, wire and dugouts that could keep fighting even if surrounded. On the Somme, German redoubts such as the Schwaben Redoubt held out for months.",
    ],
    facts: ["Strongpoints were often built on high ground, in villages or at trench junctions."],
    related: ["zone-ger-trench", "mg08", "village"] });
  add("fields-of-fire", { name: "Fields of fire", cat: "weapons", side: "none", shape: "none",
    short: "The ground each machine gun could sweep with bullets.",
    text: [
      "Each machine gun covered an arc of ground. Defenders arranged them so the arcs crossed in front of the wire: attackers had to cross a zone where bullets came from the front and both sides. This 'interlocking' or 'crossing' fire is why so many attacks failed in front of the wire.",
    ],
    facts: ["Turn on the 'Fields of fire' layer to see the arcs. They are drawn shorter than the guns' real range so the map stays readable."],
    related: ["vickers", "mg08", "wire-ger"] });
  add("loophole", { name: "Loophole & periscope", cat: "weapons", side: "none", shape: "none",
    short: "Ways to see and shoot without showing your head.",
    text: ["A steel loophole plate set in the parapet had a small hole to aim through, with a cover that could be closed. Periscopes, made of a wooden or metal tube with two mirrors, let sentries keep watch in daylight from below the parapet."],
    facts: ["Snipers learned to fire into loopholes the moment they saw daylight through them."],
    related: ["sniper"], section: "loophole" });

  // ------------------------------------------------------------------ artillery
  add("battery-18", { name: "Field artillery battery (18-pounder)", cat: "artillery", side: "brit", shape: "diamond", badge: "18",
    short: "British field guns, 1–2 miles behind the front line.",
    text: [
      "The QF 18-pounder was the main British field gun. Batteries of four or six guns were dug into gun pits and camouflaged with nets, usually 2,000–4,000 yards behind the front line. They fired shrapnel shells (full of lead balls) at troops in the open and at barbed wire, and high explosive at trenches.",
      "The gunners usually could not see their targets. A Forward Observation Officer in an observation post telephoned corrections back to them. By 1917 the British artillery had become very skilled at the 'creeping barrage': a moving curtain of shellfire that infantry followed across no man's land.",
    ],
    facts: ["Range: about 6,500 yards at first, later about 9,000 yards.", "A good crew could fire 20 rounds a minute for a short time.", "Most estimates say artillery caused more than half of all wounds in the war."],
    related: ["battery-heavy", "op", "phone", "dump-ammo"] });
  add("battery-heavy", { name: "Heavy howitzer battery", cat: "artillery", side: "brit", shape: "diamond", badge: "H",
    short: "Big guns firing heavy shells high into the air, miles behind the lines.",
    text: [
      "Howitzers fired heavy shells on a high, curving path so that they plunged down into trenches, dugouts and enemy batteries. British heavy batteries such as the 6-inch and 9.2-inch howitzers sat several miles behind the line.",
      "Counter-battery fire (hitting the enemy's guns) became one of the most important jobs of all. By 1917 both sides could find enemy guns using sound-ranging, flash-spotting and aerial photographs.",
    ],
    facts: ["Range of a 6-inch howitzer: about 9,500 yards.", "The heavy guns needed tractors or teams of horses to move."],
    related: ["battery-18", "balloon", "gbattery-heavy"] });
  add("gbattery-field", { name: "German field battery (7.7 cm)", cat: "artillery", side: "ger", shape: "diamond", badge: "77",
    short: "German field guns; British soldiers called their fast shells 'whizz-bangs'.",
    text: ["The German 7.7 cm field gun fired shells so fast that they arrived before the sound of the gun; British soldiers called them 'whizz-bangs'. German batteries were well hidden behind the ridge, where British observers could not see them."],
    facts: ["German artillery planned 'barrage zones' in no man's land to stop attacks: the SOS barrage."],
    related: ["gbattery-heavy", "battery-18"] });
  add("gbattery-heavy", { name: "German heavy howitzers (15 cm)", cat: "artillery", side: "ger", shape: "diamond", badge: "15",
    short: "German heavy howitzers; their shells were nicknamed 'Jack Johnsons'.",
    text: ["German 15 cm heavy howitzers were among the most effective guns of the war. Their shells burst with thick black smoke, so British soldiers nicknamed them 'Jack Johnsons' after a famous boxer, or 'coal boxes'."],
    facts: ["German heavy artillery was stronger than British in 1914–15; by 1916–17 the British had caught up."],
    related: ["gbattery-field", "battery-heavy"] });
  add("op", { name: "Observation post (OP)", cat: "artillery", side: "none", shape: "circle", badge: "OP",
    short: "A hidden lookout used to spot targets for the artillery.",
    text: [
      "Artillery observers watched the enemy line from hidden observation posts: in the front line, in ruined buildings, on high ground, even inside fake trees. A Forward Observation Officer (FOO) watched where shells landed and telephoned corrections back to the guns.",
      "Because whoever could see the most could shoot the best, both sides fought bitterly for every ridge and hill.",
    ],
    facts: ["Telephone wires from OPs were often cut by shellfire, so signallers had to go out and repair them under fire."],
    related: ["battery-18", "phone", "balloon"] });
  add("balloon", { name: "Observation balloon", cat: "artillery", side: "none", shape: "circle", badge: "B",
    short: "A tethered balloon with observers who could see miles behind the enemy line.",
    text: [
      "Hydrogen-filled balloons, tethered by a cable to a winch on the ground, lifted two observers in a basket to a height of a few thousand feet. From there they could see far behind the enemy lines and telephone the fall of shells to the artillery.",
      "Balloons were prime targets for fighter pilots, and burned easily. Balloon observers were among the first airmen to be given parachutes.",
    ],
    facts: ["British soldiers called them 'sausages'; the Germans called theirs 'Drachen' (dragons).", "Aircraft also took photographs used to draw trench maps like this one."],
    related: ["op", "battery-heavy", "trench-map"] });

  // ------------------------------------------------------------------ command
  add("hq-coy", { name: "Company headquarters", cat: "command", side: "brit", shape: "flag", badge: "Coy",
    short: "A dugout where a company commander ran about 200 men.",
    text: ["A company (about 200 men at full strength, often fewer) was commanded by a captain or major from a dugout in or just behind the front or support line. He had a telephone to battalion headquarters, a few runners, and a sergeant-major to organise ration parties and work."],
    facts: ["Four companies made a battalion.", "Young officers in the front line were killed at a higher rate than their men."],
    related: ["hq-bn", "dugout-brit", "runner"] });
  add("hq-bn", { name: "Battalion headquarters", cat: "command", side: "brit", shape: "flag", badge: "Bn",
    short: "Command post of a battalion of about 1,000 men.",
    text: [
      "A battalion (about 1,000 men at full strength) was the infantry soldier's 'family'. Its commander, a lieutenant-colonel, ran it from a dugout in the support or reserve line with his adjutant, signallers, runners and the medical officer close by.",
      "Battalion HQ passed orders forward to the companies and reports back to brigade. When telephone lines were cut, messages went by runner, by lamp or by pigeon.",
    ],
    facts: ["Signallers kept a log of every message sent and received.", "From 1916 the 'Fullerphone' stopped the enemy listening in to telephone calls."],
    related: ["hq-coy", "hq-bde", "phone", "rap"] });
  add("hq-bde", { name: "Brigade headquarters", cat: "command", side: "brit", shape: "flag", badge: "Bde",
    short: "Headquarters of four battalions, a mile or two behind the line.",
    text: ["A brigade was made up of four battalions (three from early 1918), about 4,000 men. Its headquarters, a mile or two behind the line, planned trench reliefs, raids and attacks, and passed orders down from division. Usually two battalions held the line while the other two rested or worked behind it."],
    facts: ["A brigade's front was usually 1,000–2,500 yards wide, about the width of this map."],
    related: ["hq-bn", "hq-div", "phone"] });
  add("hq-div", { name: "Division headquarters", cat: "command", side: "brit", shape: "flag", badge: "Div",
    short: "Headquarters of about 18,000 men, often in a chateau many miles back.",
    text: [
      "A division (three brigades plus artillery, engineers, medical units and transport, about 18,000 men) was the basic unit for planning battles. Its headquarters was often in a chateau or large farmhouse many miles behind the line, out of range of most enemy guns.",
      "The distance between the generals' chateaux and the trenches was bitterly resented by some soldiers, and is a theme in war poetry. In fairness to the generals, they needed the telephone exchanges, maps and staff that only the rear could hold, and over 200 British generals were killed or wounded during the war.",
    ],
    facts: ["Communications, not distance, were the great problem: once an attack started, commanders often had no idea where their troops were for hours."],
    quote: { text: "'Good-morning, good-morning!' the General said / When we met him last week on our way to the line.", by: "Siegfried Sassoon, 'The General' (1917)" },
    related: ["hq-bde", "phone"] });
  add("ghq-bn", { name: "German battalion headquarters", cat: "command", side: "ger", shape: "flag", badge: "Btl",
    short: "A German battalion command post in a deep dugout.",
    text: ["German battalion commanders worked from deep, well-built dugouts in the rear trench of the first position. German doctrine from 1917 gave junior officers and NCOs more freedom to decide for themselves when to counter-attack."],
    facts: ["A German infantry regiment had three battalions."],
    related: ["ghq-reg", "dugout-ger"] });
  add("ghq-reg", { name: "German regimental headquarters", cat: "command", side: "ger", shape: "flag", badge: "Rgt",
    short: "Command post of a German regiment of three battalions.",
    text: ["The regiment (about 3,000 men) was the German soldier's main unit, roughly equal to a British brigade. Its headquarters sat behind the first position, with telephone lines forward to the battalions and back to division."],
    facts: [],
    related: ["ghq-bn", "ghq-div"] });
  add("ghq-div", { name: "German division headquarters", cat: "command", side: "ger", shape: "flag", badge: "Div",
    short: "Command post of a German division, far behind the lines.",
    text: ["German divisions worked much like British ones. In 1917–18 special counter-attack divisions (Eingreif divisions) waited behind the battle zone, ready to strike as soon as an enemy attack had lost its momentum."],
    facts: [],
    related: ["ghq-reg", "zone-battle"] });
  add("phone", { name: "Telephone lines", cat: "command", side: "brit", shape: "none",
    short: "Cables linking HQs, artillery and observation posts.",
    text: [
      "Field telephones were the nervous system of the trench army. Cables ran from the front line back through battalion, brigade and division headquarters, and from observation posts to the guns. Lines laid on the ground were cut constantly by shellfire, so the British buried key cables 6 feet deep.",
      "When an attack went forward, the wires could not keep up. Messages then went by runners, signal lamps, flags, flares, carrier pigeons and messenger dogs.",
    ],
    facts: ["Both sides used listening sets to pick up the other side's telephone calls through the ground, so codes were used."],
    related: ["runner", "hq-bn", "op"] });
  add("runner", { name: "Runners, pigeons & dogs", cat: "command", side: "brit", shape: "none",
    short: "How messages travelled when the wires were cut.",
    text: ["Runners carried messages on foot, often through heavy shellfire; it was one of the most dangerous jobs in the army. Carrier pigeons, kept in mobile lofts behind the line, could fly a message back from an attack. Trained dogs carried messages in a tube on their collar."],
    facts: ["Adolf Hitler served as a regimental runner (dispatch runner) in the German army."],
    related: ["phone", "hq-coy"] });
  add("trench-names", { name: "Trench names & signboards", cat: "command", side: "none", shape: "none",
    short: "Why trenches had names like Piccadilly and Regent Street.",
    text: ["In a maze of identical ditches, names were essential. British soldiers named trenches after home (Piccadilly, Sauchiehall Street), after people, or with jokes (Rotten Row, Rats' Alley). Signboards at junctions pointed the way. Mapmakers also named enemy trenches, often using a theme in each area, so attackers could be told exactly which trench to take."],
    facts: ["The trench names on this map are invented, in the British style."],
    related: ["comm-brit", "trench-map"] });
  add("trench-map", { name: "Trench maps & grid references", cat: "command", side: "none", shape: "none",
    short: "How soldiers found their way and called for artillery fire.",
    text: [
      "British trench maps were usually printed at 1:10,000 and updated from aerial photographs. They were divided into big lettered squares, each split into 36 numbered 1,000-yard squares, and each of those into four quarters a, b, c and d. Two more digits measured east and north inside a quarter.",
      "So a reference such as '57D.X.20.b.4.6' pointed to a spot about 50 yards across. Gunners and officers used these references to call for fire and to report positions. Move your pointer over the map to see the reference read-out at the bottom.",
    ],
    facts: ["German trenches were printed in red on British maps; British trenches in blue (when they were shown at all).", "Contour lines showed height in metres, which was vital for knowing what the enemy could see."],
    related: ["balloon", "ridge"] });

  // ------------------------------------------------------------------ shelter
  add("dugout-brit", { name: "British dugout", cat: "shelter", side: "brit", shape: "square", badge: "D",
    short: "A shelter dug into the trench wall or underground.",
    text: [
      "Early British shelters were often just 'funk holes' scraped into the side of the trench, or shallow dugouts roofed with timber, corrugated iron and sandbags. They could stop shell splinters but not a direct hit.",
      "British commanders at first discouraged deep dugouts because they feared men would not want to leave them. After seeing German dugouts on the Somme, the British built many more deep ones from 1916–17, some with room for hundreds of men.",
    ],
    facts: ["Dugouts were damp, crowded and full of rats; a candle often gave the only light.", "Gas curtains (blankets) hung over the entrances."],
    related: ["dugout-ger", "hq-coy"], section: "dugout" });
  add("dugout-ger", { name: "German deep dugout (Stollen)", cat: "shelter", side: "ger", shape: "square", badge: "D",
    short: "Deep shelters 20–40 feet underground, proof against most shells.",
    text: [
      "On the Somme the Germans dug into the chalk to build dugouts 20–40 feet (6–12 m) underground, reached by steep wooden staircases, with bunks, electric light in some, and two entrances so the garrison would not be trapped.",
      "These dugouts are the main reason the week-long British bombardment before 1 July 1916 did not destroy the German defenders. When the shelling lifted, the Germans climbed out, set up their machine guns and opened fire before the British infantry could cross no man's land.",
    ],
    facts: ["Each entrance stairway could be 30 steps or more.", "British attackers 'mopped up' captured trenches by throwing grenades down dugout steps."],
    related: ["mg08", "dugout-brit", "ger-front"], section: "dugout" });
  add("latrine", { name: "Latrine", cat: "shelter", side: "none", shape: "square", badge: "L",
    short: "The trench toilet, dug in a short side trench.",
    text: ["Latrines were buckets or pits in short saps behind the fire trench, emptied or filled in by 'sanitary men'. Keeping them clean mattered: in the crowded, muddy trenches, disease spread fast. Enemy snipers and gunners also learned where latrines were and watched them."],
    facts: ["Chloride of lime was used as a disinfectant; its smell mixed with the smell of mud, smoke and decay."],
    related: ["brit-front", "brit-support"] });
  add("billets", { name: "Rest billets", cat: "shelter", side: "brit", shape: "square", badge: "Rest",
    short: "Villages behind the lines where battalions rested.",
    text: [
      "Out of the line, soldiers slept in barns, huts, tents or houses in villages behind the front. 'Rest' still meant drill, training, inspections and work parties, but also baths, clean clothes, sport, concerts and the estaminet (a small café selling egg and chips and weak beer).",
    ],
    facts: ["Delousing baths boiled clothes to kill the lice ('chats') that plagued every soldier."],
    related: ["zone-brit-rear", "kitchen"] });

  // ------------------------------------------------------------------ medical
  add("rap", { name: "Regimental Aid Post", cat: "medical", side: "brit", shape: "cross", badge: "RAP",
    short: "The battalion doctor's first-aid post near the front.",
    text: [
      "The wounded began a long journey called the 'chain of evacuation'. Stretcher-bearers carried them, often through flooded communication trenches, to the Regimental Aid Post: a dugout in the support line where the battalion's medical officer stopped bleeding, applied dressings and splints, and gave morphine.",
      "From there, bearers of the Royal Army Medical Corps carried them back to an advanced dressing station.",
    ],
    facts: ["Every soldier carried a field dressing sewn into his tunic.", "In deep mud it could take six or more bearers to carry one stretcher."],
    related: ["ads", "ccs"] });
  add("ads", { name: "Advanced Dressing Station", cat: "medical", side: "brit", shape: "cross", badge: "ADS",
    short: "The next stop for the wounded, a mile or more behind the line.",
    text: ["At the Advanced Dressing Station, run by a field ambulance unit, the wounded were checked, re-dressed and sorted (triage). Motor or horse ambulances then took them further back."],
    facts: ["A 'Blighty wound' was one serious enough to send a man home to Britain ('Blighty') but not to kill or cripple him."],
    related: ["rap", "ccs"] });
  add("ccs", { name: "Casualty Clearing Station (off map)", cat: "medical", side: "brit", shape: "cross", badge: "CCS",
    short: "A field hospital about 6–10 miles back, near a railway.",
    text: ["Casualty Clearing Stations were tented or hutted hospitals near railways, where surgeons operated on the badly wounded. From there, hospital trains and barges took patients to base hospitals on the coast and hospital ships carried them home. Women nurses served at casualty clearing stations and base hospitals."],
    facts: ["Blood transfusion was first used widely during the war, in 1917–18."],
    related: ["ads", "rap"] });
  add("gaid", { name: "German aid dugout (Sanitätsunterstand)", cat: "medical", side: "ger", shape: "cross", badge: "San",
    short: "A German first-aid dugout.",
    text: ["German medical care followed the same chain: stretcher-bearers, a medical dugout in the trenches, then dressing stations and field hospitals behind the lines."],
    facts: [],
    related: ["rap"] });
  add("cemetery", { name: "Military cemetery", cat: "medical", side: "brit", shape: "square", badge: "✝",
    short: "Soldiers were buried near where they fell.",
    text: [
      "Soldiers killed in the trenches were buried, when possible, in small cemeteries near the line, often next to aid posts and dressing stations. Many were never found or identified.",
      "The Imperial (now Commonwealth) War Graves Commission, founded in 1917, built permanent cemeteries after the war. Memorials such as Thiepval (Somme) and the Menin Gate (Ypres) list the names of more than 125,000 British and Commonwealth soldiers with no known grave.",
    ],
    facts: ["Tyne Cot, near Ypres, is the largest Commonwealth war cemetery in the world, with nearly 12,000 graves."],
    quote: { text: "In Flanders fields the poppies blow / Between the crosses, row on row,", by: "John McCrae, 'In Flanders Fields' (1915)" },
    related: ["rap", "ads"] });

  // ------------------------------------------------------------------ supply
  add("dump-ration", { name: "Ration & water dump", cat: "supply", side: "brit", shape: "square", badge: "R",
    short: "Where food and water were handed to carrying parties.",
    text: [
      "Every night, food, water, ammunition and stores came up by road, rail and pack mule to dumps near the reserve line. Carrying parties then hauled them through the communication trenches by hand.",
      "Rations included tinned bully beef, hard biscuits, bread, jam, cheese, tea and Maconochie stew. Water came up in old petrol cans, so tea often tasted of petrol. The rum ration, in jars stamped 'S.R.D.', was issued at dawn stand-to.",
    ],
    facts: ["Soldiers joked that S.R.D. stood for 'Seldom Reaches Destination'."],
    related: ["kitchen", "tramway", "comm-brit"] });
  add("kitchen", { name: "Field kitchen", cat: "supply", side: "brit", shape: "square", badge: "K",
    short: "Where hot food was cooked to be carried up the line.",
    text: ["Hot meals were cooked behind the lines in field kitchens and carried forward in containers called dixies or in hay boxes to keep them warm. In the front line men heated tea and food on small stoves, or on 'Tommy cookers' that burned solid fuel."],
    facts: ["Smoke from fires in the front line drew enemy shells, so cooking there was limited."],
    related: ["dump-ration", "billets"] });
  add("dump-ammo", { name: "Ammunition dump", cat: "supply", side: "brit", shape: "square", badge: "Am",
    short: "Huge stocks of shells and bullets for the guns and infantry.",
    text: ["Before a big attack, millions of shells had to be stockpiled near the guns. Dumps were spread out and camouflaged because a single enemy shell could set off a massive explosion. The 'shell crisis' of 1915, a shortage of shells, caused a political storm in Britain and led to a new Ministry of Munitions."],
    facts: ["Many munitions workers in Britain were women, nicknamed 'munitionettes'."],
    related: ["battery-18", "light-rail"] });
  add("re-dump", { name: "Engineer (RE) store", cat: "supply", side: "brit", shape: "square", badge: "RE",
    short: "Sandbags, timber, wire, duckboards and tools.",
    text: ["The Royal Engineers kept stores of everything needed to build and repair trenches: sandbags, timber, corrugated iron, revetting frames, duckboards, pumps, barbed wire and pickets. Infantry work parties collected them at night."],
    facts: ["Filling and carrying sandbags was one of the most common jobs for infantry out of the front line."],
    related: ["wire-brit", "dump-ration"] });
  add("tramway", { name: "Trench tramway", cat: "supply", side: "brit", shape: "none",
    short: "Hand-pushed trolleys on light rails close to the front.",
    text: ["Narrow tracks carried small trolleys, pushed by men or pulled by mules, from the light-railway terminus up to the reserve line. They saved carrying parties a lot of back-breaking work."],
    facts: [],
    related: ["light-rail", "dump-ration"] });
  add("light-rail", { name: "Light railway", cat: "supply", side: "none", shape: "none",
    short: "Narrow-gauge railways bringing supplies up from the railheads.",
    text: ["Both sides built light railways. By 1917 the British had a huge network of 60 cm (2 ft) gauge lines, with small petrol and steam locomotives, to carry shells, rations and stores from the main-line railheads to the guns and dumps, and to bring the wounded back."],
    facts: ["The war on the Western Front depended on railways at least as much as on roads."],
    related: ["tramway", "dump-ammo", "road"] });
  add("road", { name: "Roads & tracks", cat: "supply", side: "none", shape: "none",
    short: "Supply roads, used mostly at night near the front.",
    text: ["Roads behind the lines carried endless traffic of lorries, wagons, guns and marching men. Near the front they were watched by the enemy and shelled, so they were used mostly at night. In the mud of Flanders, engineers built roads of wooden planks and tracks of duckboards across the swamp."],
    facts: ["Crossroads that were shelled regularly got grim nicknames such as 'Hellfire Corner' near Ypres."],
    related: ["light-rail", "horse"] });
  add("horse", { name: "Horse lines", cat: "supply", side: "brit", shape: "square", badge: "Hor",
    short: "Where horses and mules of the transport and artillery were kept.",
    text: ["The armies of 1914–18 still ran on horse and mule power. Horses pulled the guns and supply wagons; mules carried ammunition and rations up muddy tracks where nothing else could go. Hundreds of thousands of British army horses and mules died during the war."],
    facts: ["Horse lines were kept out of sight of the enemy, but were bombed and shelled."],
    related: ["road", "battery-18"] });

  // ------------------------------------------------------------------ underground
  add("tunnel", { name: "Mine tunnel", cat: "under", side: "brit", shape: "none", eras: [1915, 1916, 1917],
    short: "A secret tunnel dug under no man's land to plant explosives.",
    text: [
      "Royal Engineers tunnelling companies, many recruited from coal miners and London Underground workers, dug tunnels from deep shafts behind the front line under no man's land. Some used a silent method called 'clay kicking', lying on a wooden cross and pushing a spade with their feet.",
      "At the end of the tunnel they packed a chamber with tons of explosive, often ammonal, to be blown at the start of an attack. Listeners with stethoscope-like 'geophones' tried to hear enemy miners digging nearby.",
    ],
    facts: ["The tunnel on this map is drawn as a dashed line because it was underground and secret.", "Germans, French and British all fought this underground war."],
    related: ["mine-crater", "countermine", "mine-shaft"] });
  add("mine-shaft", { name: "Mine shaft entrance", cat: "under", side: "brit", shape: "ring", badge: "Sh", eras: [1915, 1916, 1917],
    short: "The hidden entrance to a tunnelling system.",
    text: ["Tunnellers started with a vertical shaft just behind the front line, then dug horizontal galleries forward. The spoil (dug-out earth) had to be hidden in sandbags, because a pile of fresh blue clay or chalk would give the tunnel away to enemy aircraft."],
    facts: ["Air was pumped in by hand bellows; candles and canaries warned of bad air."],
    related: ["tunnel"] });
  add("countermine", { name: "German counter-mine gallery", cat: "under", side: "ger", shape: "none", eras: [1915, 1916, 1917],
    short: "An enemy tunnel dug to find and destroy British tunnels.",
    text: ["When miners heard the enemy digging, they could dig towards them and blow a smaller charge, a 'camouflet', to collapse the enemy tunnel without breaking the surface. Fighting sometimes broke out underground with pistols and knives when tunnels broke into each other."],
    facts: [],
    related: ["tunnel"] });
  add("mine-charge", { name: "Mine chamber (explosive charge)", cat: "under", side: "brit", shape: "ring", badge: "✸", eras: [1915, 1916, 1917],
    short: "Tons of explosive waiting under the German line.",
    text: ["The chamber at the end of the tunnel was packed with explosive and connected to firing cables running back to the British line. Big charges were blown a few minutes before zero hour, to destroy the enemy front line and stun the survivors."],
    facts: ["The Hawthorn Ridge mine on the Somme was blown 10 minutes before the attack on 1 July 1916, which warned the Germans that the attack was coming."],
    related: ["tunnel", "mine-crater"] });

  // ------------------------------------------------------------------ places
  add("ridge", { name: "High ground & contours", cat: "places", side: "none", shape: "none",
    short: "The Germans usually held the higher ground.",
    text: [
      "The brown contour lines show height in metres. Here, as along much of the Western Front, the German line runs along the higher ground. From there German observers could see into the British trenches and rear area, while the British could see little of the German rear.",
      "Higher ground was also drier. British trenches lower down flooded more easily, while the Germans could drain water downhill towards the British.",
    ],
    facts: ["Battles were fought for ridges only a few dozen metres high, like Messines, Vimy and Passchendaele, because of the view they gave."],
    related: ["op", "trench-map"] });
  add("salient", { name: "Salient", cat: "places", side: "brit", shape: "none",
    short: "A bulge in the line that pushes into enemy territory.",
    text: ["A salient is a part of the line that bulges forward. It gets close to the enemy, but it can be fired on from the front and both sides. The most famous was the Ypres Salient in Belgium, where British and Commonwealth troops held a bulge around the town from 1914 to 1918 under fire from three sides."],
    facts: ["Look for the bulge in the British line on the left of this map, and the mine craters in front of it."],
    related: ["mine-crater", "brit-front"] });
  add("wood", { name: "Shattered wood", cat: "places", side: "ger", shape: "none",
    short: "A wood reduced to splintered stumps by shellfire.",
    text: ["Woods were natural fortresses, full of cover for machine guns and dugouts. Fighting for them was some of the worst of the war: on the Somme, Mametz Wood, Delville Wood and High Wood cost thousands of lives. Shellfire stripped the trees to bare, broken stumps."],
    facts: ["South African troops held Delville Wood for six days in July 1916 at a terrible cost."],
    related: ["village", "redoubt"] });
  add("village", { name: "Fortified village", cat: "places", side: "ger", shape: "none",
    short: "A ruined village turned into a German fortress.",
    text: ["The Germans turned front-line villages into fortresses. Cellars became bomb-proof shelters, linked by tunnels; ruined walls hid machine guns and snipers; and the church tower, while it stood, made a perfect observation post. Villages such as Thiepval, Beaumont-Hamel and La Boisselle held out for months."],
    facts: ["The village on this map is invented, but based on Somme villages of 1916."],
    related: ["redoubt", "sniper", "op"] });

  // Era descriptions shown when the year changes
  const ERAS = {
    1915: { name: "1915", title: "1915: digging in",
      text: "After the 'race to the sea' in late 1914, both armies dug continuous trenches from the North Sea to Switzerland. In 1915 the lines grew into proper systems of front, support and reserve trenches, but wire was still thin and dugouts shallow. Gas was first used, mining under no man's land began, and attacks at Neuve Chapelle, Second Ypres and Loos failed to break through." },
    1916: { name: "1916", title: "1916: the great battles",
      text: "1916 was the year of the huge attritional battles of Verdun and the Somme. The Germans built deep dugouts and thick wire, and a Second Position far behind the first. On 1 July 1916 the British suffered about 57,000 casualties, the worst day in British military history. Lewis guns, Stokes mortars and steel helmets became standard, and the first tanks appeared in September." },
    1917: { name: "1917–18", title: "1917–18: defence in depth and new tactics",
      text: "In 1917 the Germans pulled back to the Hindenburg Line and switched to 'defence in depth': a thinly held outpost zone, a deep battle zone of concrete pillboxes and machine-gun nests, and counter-attack divisions behind. The British learned too: creeping barrages, better fuzes that cut wire, platoons with Lewis guns and rifle grenades, and massed tanks at Cambrai. In 1918 these all-arms tactics finally broke the trench deadlock." },
  };

  // Daily routine in the front line (British)
  const ROUTINE = [
    { t: "4:30", h: 4.5, title: "Stand-to at dawn", focus: "brit-front",
      text: "About an hour before first light everyone climbed onto the fire step with rifles loaded and bayonets fixed, because dawn was the favourite time for an attack. Both sides often fired at each other's lines as the light grew: the 'morning hate'." },
    { t: "5:30", h: 5.5, title: "Stand-down and the rum ration", focus: "dump-ration",
      text: "When it was fully light, sentries stayed on watch and everyone else stood down. An officer and sergeant came round with the rum jar. Rifles were cleaned and inspected." },
    { t: "7:00", h: 7, title: "Breakfast", focus: "kitchen",
      text: "Bacon, bread or biscuits and tea if the ration parties had got through the night. In some quiet sectors both sides seemed to leave each other alone at mealtimes, part of the unspoken 'live and let live' system." },
    { t: "9:00", h: 9, title: "Daytime chores and sleep", focus: "dugout-brit",
      text: "In daylight nobody moved in the open. Men took turns as sentries (usually two hours at a time, watching through periscopes), slept in dugouts and funk holes, wrote letters, played cards, filled sandbags, repaired the trench and hunted lice." },
    { t: "12:00", h: 12, title: "Inspections & snipers", focus: "sniper",
      text: "Officers inspected feet (to prevent trench foot), rifles and gas masks. Snipers on both sides watched for any careless head above the parapet." },
    { t: "18:30", h: 18.5, title: "Stand-to at dusk", focus: "brit-front",
      text: "At dusk everyone stood to again, because twilight was the other favourite time for an attack. Then the night's work began." },
    { t: "21:00", h: 21, title: "Ration & carrying parties", focus: "comm-brit",
      text: "In darkness the trench came alive. Parties went back down the communication trenches to collect food, water, mail, ammunition and stores and carried them up the line." },
    { t: "23:00", h: 23, title: "Wiring parties & digging", focus: "wire-brit",
      text: "Men went over the parapet to repair the wire and dig new trenches, freezing still whenever a flare went up. Sappers worked on saps and tunnels." },
    { t: "1:00", h: 1, title: "Patrols & listening posts", focus: "lp",
      text: "Patrols crawled across no man's land to check the enemy wire or capture a prisoner, while listening posts lay silent in front of the line. Sometimes there was a full trench raid." },
    { t: "3:00", h: 3, title: "Reliefs", focus: "comm-brit",
      text: "When a unit's turn in the front line was over, a relief took place at night: the incoming battalion filed up the communication trenches as the outgoing one filed down. Reliefs could take all night." },
  ];

  // Rotation (example month for a British battalion, 1916)
  const ROTATION = [
    { where: "Front line", days: 4, cls: "rot-front" },
    { where: "Support line", days: 4, cls: "rot-support" },
    { where: "Reserve", days: 8, cls: "rot-reserve" },
    { where: "Rest behind the lines", days: 14, cls: "rot-rest" },
  ];

  const HAZARDS = [
    { title: "Shellfire", text: "Artillery caused most wounds. Even in 'quiet' sectors, a steady trickle of men were killed or wounded every day: the army called it 'wastage'." },
    { title: "Snipers", text: "One careless look over the parapet could be fatal, especially for tall men and new arrivals." },
    { title: "Trench foot", text: "Standing for days in cold water and mud made feet swell, go numb and rot; severe cases needed amputation. About 20,000 British soldiers suffered from it in the first winter, 1914–15. Dry socks, whale oil and duckboards cut the number." },
    { title: "Rats & lice", text: "Millions of rats fed on scraps and on the dead. Lice ('chats') lived in the seams of clothes and spread 'trench fever'." },
    { title: "Gas", text: "Gas attacks forced men to wear stifling masks for hours; mustard gas blistered skin and lungs." },
    { title: "Mud & cold", text: "Rain turned trenches into rivers of mud. In the winter of 1916–17 soldiers also suffered severe frostbite." },
    { title: "Shell shock", text: "The constant danger and noise caused severe mental breakdown. At first it was poorly understood; today it would be recognised as combat stress or PTSD." },
  ];

  const GLOSSARY = [
    ["Blighty", "Britain, home. A 'Blighty one' was a wound bad enough to be sent home.", "ads"],
    ["Bombs", "Hand grenades, such as the British Mills bomb and the German stick grenade ('potato masher').", null],
    ["Bully beef", "Tinned corned beef, the basic ration.", "dump-ration"],
    ["Chats", "Lice. 'Chatting' was picking lice out of your clothes.", null],
    ["Communication trench", "A trench running from the rear to the front line.", "comm-brit"],
    ["Creeping barrage", "A line of shellfire that moved forward in steps, with infantry following close behind.", "battery-18"],
    ["Crump", "The sound, and nickname, of a heavy shell bursting.", "crater"],
    ["Dixie", "A large metal cooking pot used to carry food up the line.", "kitchen"],
    ["Duckboards", "Wooden slatted walkways laid in the bottom of trenches and across mud.", null],
    ["Dugout", "An underground shelter.", "dugout-ger"],
    ["Enfilade", "Fire that sweeps along a line of men or a trench from the side.", "vickers"],
    ["Estaminet", "A small French or Belgian café behind the lines.", "billets"],
    ["Fire bay", "A section of the fire trench between two traverses.", "firebay"],
    ["Fire step", "A raised step in the trench for sentries to stand on and fire over the parapet.", "brit-front"],
    ["FOO", "Forward Observation Officer: an artillery officer who directed the guns from the front.", "op"],
    ["Funk hole", "A small shelter scraped into the side of a trench.", "dugout-brit"],
    ["Hun, Fritz, Jerry", "British slang for German soldiers.", null],
    ["Iron rations", "Emergency food (biscuits, bully beef, tea and sugar) every soldier carried.", null],
    ["Jack Johnson", "A heavy German shell that burst with black smoke.", "gbattery-heavy"],
    ["Listening post", "A post in no man's land for listening to the enemy at night.", "lp"],
    ["Minnie", "A bomb from a German Minenwerfer (trench mortar).", "minnie"],
    ["Mopping up", "Clearing enemy soldiers out of captured trenches and dugouts.", "dugout-ger"],
    ["No man's land", "The ground between the opposing front lines.", "zone-nml"],
    ["Over the top", "Climbing out of the trench to attack.", null],
    ["Parados", "The bank of earth or sandbags behind a trench, protecting men from shells bursting behind.", null],
    ["Parapet", "The bank of earth or sandbags in front of a trench, facing the enemy.", null],
    ["Pillbox", "A small concrete fort or shelter.", "pillbox"],
    ["Poilu", "Nickname for a French soldier ('hairy one').", null],
    ["Revetment", "Material (timber, wicker, corrugated iron, sandbags) holding up the walls of a trench.", null],
    ["Salient", "A bulge in the line pushing into enemy territory.", "salient"],
    ["Sap", "A short trench dug forward into no man's land.", "sap"],
    ["Shrapnel", "A shell full of lead balls that burst in the air; also used loosely for any shell fragments.", "battery-18"],
    ["SOS", "An urgent call (often a rocket or flare) for artillery to fire a pre-planned barrage in front of a trench under attack.", "op"],
    ["Stand-to", "Short for 'stand to arms': everyone on the fire step, ready for attack, at dawn and dusk.", "brit-front"],
    ["Sump", "A pit under the duckboards where water drained so it could be pumped out.", null],
    ["Tommy", "Nickname for a British soldier, from 'Tommy Atkins', the name used on army sample forms.", null],
    ["Traverse", "A block of earth around which a trench bends, to limit blast and enfilade fire.", "firebay"],
    ["Trench foot", "A painful, sometimes crippling foot condition caused by standing in cold water and mud.", null],
    ["Trench raid", "A surprise night attack on the enemy trench to capture prisoners and gather information.", "patrol"],
    ["Very light", "A flare fired from a pistol to light up no man's land at night.", null],
    ["Whizz-bang", "A fast German field-gun shell that arrived before you heard it coming.", "gbattery-field"],
    ["Wiring party", "Soldiers sent out at night to put up or repair barbed wire.", "wire-brit"],
    ["Zero hour", "The exact time an attack was to begin.", null],
  ];

  const QUIZ = [
    { q: "Why were front-line trenches dug in a zig-zag pattern of bays and traverses?",
      a: ["To make them easier to dig", "To limit the damage from a shell burst or an enemy inside the trench", "So more men could fit in them", "To confuse enemy aircraft"], c: 1,
      e: "Traverses blocked blast and stopped an enemy firing straight along the trench." },
    { q: "Roughly how far behind the front line was the support trench?",
      a: ["5–10 yards", "70–100 yards", "1–2 miles", "5 miles"], c: 1,
      e: "Close enough to reinforce the front quickly, far enough that one bombardment could not destroy both." },
    { q: "What was the main job of communication trenches?",
      a: ["Holding telephone lines only", "Linking the front line to the rear so men and supplies could move under cover", "Firing at the enemy", "Storing gas cylinders"], c: 1,
      e: "Everything that went to or from the front travelled through them." },
    { q: "Why did so many German soldiers survive the week-long British bombardment before 1 July 1916?",
      a: ["They retreated to Germany", "They sheltered in deep dugouts dug into the chalk", "The British fired no shells at the trenches", "They wore steel armour"], c: 1,
      e: "German dugouts were 20–40 feet deep. When the shelling stopped, the defenders came up and manned their machine guns." },
    { q: "Why were machine guns usually sited to fire diagonally across the front?",
      a: ["To save ammunition", "To create crossing (enfilade) fire that hit attackers from the side", "Because they could not point straight ahead", "To avoid hitting the wire"], c: 1,
      e: "Crossing arcs meant attackers could be hit from several directions at once." },
    { q: "What was 'stand-to'?",
      a: ["The order to go home on leave", "Everyone on the fire step, ready for attack, at dawn and dusk", "A type of trench", "The daily rum ration"], c: 1,
      e: "Dawn and dusk were the most likely times for an attack." },
    { q: "Which side usually held the higher ground on the Western Front, and why did it matter?",
      a: ["The British: it was easier to dig", "The Germans: it gave them better observation and drier trenches", "Neither: the land was flat everywhere", "The French: they chose the line in 1914"], c: 1,
      e: "In 1914 the Germans often stopped on ground they chose, along ridges with good views." },
    { q: "What was the purpose of a creeping barrage?",
      a: ["To bombard the enemy's capital", "To provide a moving curtain of shellfire that infantry followed across no man's land", "To lay barbed wire", "To dig tunnels"], c: 1,
      e: "It kept defenders' heads down until the attackers were on top of them." },
    { q: "How were messages sent when telephone lines were cut by shellfire?",
      a: ["By radio only", "By runners, pigeons, dogs, lamps and flares", "By email", "Messages could not be sent"], c: 1,
      e: "Runners had one of the most dangerous jobs on the battlefield." },
    { q: "What changed in German defence in 1917?",
      a: ["They abandoned trenches completely", "They used 'defence in depth': a thinly held outpost zone, a deep battle zone with pillboxes, and counter-attack troops", "They put every soldier in the front trench", "They stopped using machine guns"], c: 1,
      e: "Holding the front lightly meant fewer men were killed by the enemy bombardment." },
    { q: "What did tunnellers do under no man's land?",
      a: ["Grew food", "Dug tunnels to plant huge explosive mines under the enemy trenches", "Laid water pipes", "Hid from the war"], c: 1,
      e: "Mines such as Lochnagar (1916) and Messines (1917) destroyed whole sections of the German line." },
    { q: "What was the 'chain of evacuation'?",
      a: ["The route the wounded took: stretcher-bearers, aid post, dressing station, casualty clearing station, hospital", "A barbed-wire obstacle", "A line of command from general to private", "The supply railway"], c: 0,
      e: "The Regimental Aid Post was only the first stop on a long journey." },
  ];

  // "Find it" map challenge: [prompt, type id]
  const FIND = [
    ["a communication trench", "comm-brit"], ["the British support trench", "brit-support"], ["the German front line", "ger-front"],
    ["a German machine-gun nest", "mg08"], ["a British field artillery battery", "battery-18"], ["a listening post", "lp"],
    ["the British reserve trench", "brit-reserve"], ["battalion headquarters", "hq-bn"], ["a Regimental Aid Post", "rap"],
    ["German barbed wire", "wire-ger"], ["a German deep dugout", "dugout-ger"], ["an observation post", "op"],
    ["no man's land", "zone-nml"], ["a sap", "sap"], ["brigade headquarters", "hq-bde"], ["an observation balloon", "balloon"],
    ["a mine crater", "mine-crater"], ["the German Second Position", "ger-second"], ["a ration dump", "dump-ration"], ["a Vickers machine gun", "vickers"],
  ];

  return { CATS, SIDES, TYPES: T, ERAS, ROUTINE, ROTATION, HAZARDS, GLOSSARY, QUIZ, FIND };
})();
