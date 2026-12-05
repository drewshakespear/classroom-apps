// Omaha Beach close-up: the layered defenses (cross-section) and the sectors & strongpoints (from above).
// Both drawings are schematic, not to scale. Main sources: U.S. Army, "Omaha Beachhead" (American Forces in Action,
// 1945); Joseph Balkoski, "Omaha Beach" (2004); Encyclopaedia Britannica's Omaha cross-section; National WWII Museum.
window.OMAHA = (() => {
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) {
      if (k === "text") e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }

  // ------------------------------------------------------------ the defenses (cross-section items)
  const DEF = {
    lcvp: { name: "Landing craft (LCVP \"Higgins boat\")", side: "us", sub: "How the first waves reached the beach",
      facts: [["Carried", "about 30–36 soldiers, or a jeep and a squad"], ["Length", "36 feet (11 m)"], ["Built by", "Higgins Industries, New Orleans"]],
      text: ["Soldiers climbed down cargo nets from transport ships about 11 miles offshore into these small plywood boats, then rode in through 4–6 foot waves for up to three hours. Many were seasick and soaked.", "When the steel ramp at the front dropped, the men had to run straight into the water and across the beach. At Omaha many boats grounded on sandbars and let the men off in deep water, where some drowned under the weight of their equipment."],
      know: "Eisenhower later called Andrew Higgins \"the man who won the war for us,\" because his boats made landings on open beaches possible." },
    tidal: { name: "The tidal flat (300–400 yards)", side: "de", sub: "A wide-open killing ground at low tide",
      facts: [["Width at low tide", "about 300–400 yards (275–365 m)"], ["Tidal range", "about 20 feet (6 m) between low and high water"], ["Low tide on June 6", "around 5:30 a.m."]],
      text: ["The Allies landed about an hour after low tide. That meant soldiers had to cross hundreds of yards of flat, wet sand with no cover, under fire from the bluffs.", "Why do it? Because at low tide the obstacles were out of the water, where landing craft could avoid them and engineers could blow them up. The rising tide then carried later waves of landing craft farther in.", "Use the tide slider below the drawing to see how fast the water covered the beach."] },
    gates: { name: "Belgian gates (Element C)", side: "de", sub: "The outer line of obstacles",
      facts: [["Size", "steel frames about 10 feet (3 m) wide and 7–10 feet tall, weighing over a ton"], ["Origin", "built in the 1930s as a movable anti-tank barrier for Belgium's border; captured by Germany in 1940"], ["Position", "the outermost belt, roughly 250 yards from the high-water line"]],
      text: ["The Germans dragged these heavy steel gates to the beaches and set them up facing the sea, often with mines lashed to the top. At high tide they would be just under the surface, invisible to an incoming landing craft.", "At low tide, engineers tried to blow them apart with explosive charges. A gate that was blown the wrong way could collapse into a tangle of steel that was even harder to clear."],
      know: "They are also called Cointet elements, after the French officer who designed them." },
    posts: { name: "Log posts (stakes)", side: "de", sub: "Wooden poles driven into the sand, many topped with mines",
      facts: [["Made of", "heavy logs, driven or sunk into the sand at an angle pointing out to sea"], ["Armed with", "many had a Teller mine or a shell on top"]],
      text: ["Rows of thick wooden posts stood shoreward of the Belgian gates. They pointed toward the sea so a landing craft riding in at high tide would hit the mine on top or be torn open.", "French civilians were forced to cut and haul many of the logs, and German soldiers worked for months setting them in place."] },
    ramps: { name: "Log ramps", side: "de", sub: "Ramps that flipped landing craft",
      facts: [["Made of", "logs set at an angle on log legs, with the low end toward the sea"], ["Armed with", "Teller mines on the high end"]],
      text: ["A landing craft running in at high tide would slide up the ramp's slope and either flip over or hit the mine at the top.", "Ramps and posts were mixed together in the middle of the obstacle belt."] },
    hedgehogs: { name: "Hedgehogs (Czech hedgehogs)", side: "de", sub: "Crossed steel beams that ripped open hulls",
      facts: [["Size", "about 5–6 feet (1.5–1.8 m) tall"], ["Made of", "three steel beams (often old railway rails) crossed and bolted or welded together"], ["Position", "the inner belt, about 130 yards from the shingle"]],
      text: ["However a hedgehog was knocked over, it landed with a point sticking up. Hidden under the water at high tide, it could tear the bottom out of a landing craft or stop a tank.", "On the beach, soldiers often crouched behind hedgehogs for cover, but the obstacles stopped very few bullets."],
      know: "Later in the campaign, Americans welded steel cut from these beach obstacles onto the front of Sherman tanks as \"Rhino\" tusks to plow through the Normandy hedgerows." },
    teller: { name: "Teller mines", side: "de", sub: "Anti-tank mines attached to the obstacles",
      facts: [["Type", "German Tellermine (\"plate mine\") anti-tank mine"], ["Explosive", "about 12 pounds (5.5 kg) of TNT"], ["Set off by", "heavy pressure, such as the hull of a landing craft"]],
      text: ["Waterproofed Teller mines were fastened to the tops of posts, ramps and gates. Many landing craft that came in after the tide rose hit these mines.", "Engineers had to clear the mines before blowing up the obstacles, or the mines would scatter across the beach."] },
    engineers: { name: "Gap assault teams (engineers)", side: "us", sub: "Army engineers and Navy demolition units",
      facts: [["Teams", "16 gap assault teams of Army engineers and Navy Combat Demolition Units"], ["Goal", "blow sixteen 50-yard-wide gaps through the obstacles before the tide covered them"], ["Result", "only five or six complete gaps were cleared"], ["Losses", "about 40% of the engineers were killed or wounded"]],
      text: ["The engineers landed with the first wave carrying explosives, wire, and marker flags. They had about 30 minutes before the rising tide would cover the obstacles.", "Many were hit while working, some by their own charges exploding when bullets struck them. Others could not set off charges because infantrymen were sheltering behind the obstacles. The few gaps they opened saved many lives in the later waves."] },
    shingle: { name: "The shingle", side: "de", sub: "A bank of smooth stones at the top of the beach",
      facts: [["Made of", "rounded stones, from golf-ball to fist size"], ["Height", "up to about 8 feet in places"], ["Width", "up to about 15 yards"]],
      text: ["The shingle was the only shelter on the beach, and hundreds of soldiers huddled behind it, wet, exhausted and pinned down.", "But the stones were too steep and loose for vehicles to cross, and German mortars were aimed at it. Mortar bombs bursting on the stones sprayed them like shrapnel."],
      quote: ["Two kinds of people are staying on this beach: the dead and those who are going to die. Now let's get the hell out of here!", "Col. George A. Taylor, 16th Infantry, on Easy Red, about 8:15 a.m."] },
    seawall: { name: "Seawall & dunes", side: "de", sub: "Wooden and stone seawall in the west, sand dunes in the east",
      facts: [["West (Dog sectors)", "a seawall about 4–12 feet high, with a beach road behind it"], ["East (Easy & Fox sectors)", "low sand dunes"]],
      text: ["Like the shingle, the seawall gave soldiers some cover but blocked vehicles. Beyond it the Germans had laid barbed wire and mines.", "Brig. Gen. Norman Cota, assistant commander of the 29th Division, walked up and down behind the seawall on Dog White, urging men to move off the beach."],
      quote: ["Rangers, lead the way!", "Brig. Gen. Norman Cota to the 5th Ranger Battalion on Dog White (as remembered by soldiers); it became the Rangers' motto"] },
    wire: { name: "Barbed wire (concertina wire)", side: "de", sub: "Coils of wire along the seawall and the beach road",
      facts: [["Cleared with", "Bangalore torpedoes: long metal tubes packed with explosive, pushed under the wire"]],
      text: ["Coils of barbed wire blocked the way off the beach. Soldiers slid Bangalore torpedoes under the wire and blew gaps, then ran through under fire.", "Each gap was a dangerous bottleneck, because German machine guns were aimed at the places soldiers were most likely to cross."] },
    mines: { name: "Minefields", side: "de", sub: "On the flat shelf and the slopes of the bluffs",
      facts: [["Anti-personnel mines", "including the S-mine (\"Bouncing Betty\"), which jumped up before exploding"], ["Signs", "\"Achtung Minen!\" (Warning, mines!); some marked fake minefields"]],
      text: ["The ground between the seawall and the bluffs and the paths up the bluffs were sown with mines. The first men up the bluffs moved in single file, stepping in each other's footprints, and some dead soldiers marked the safe paths for those behind them."],
      know: "Across the Atlantic Wall, the Germans laid millions of mines; estimates for the Channel coast range from about 4 to 6.5 million." },
    shelf: { name: "The shelf & anti-tank ditch", side: "de", sub: "Flat, marshy ground before the bluffs",
      facts: [["Width", "about 200 yards in places"], ["Obstacles", "anti-tank ditches and concrete walls blocking the draws"]],
      text: ["Between the seawall and the bluffs was a strip of flat, partly marshy ground, open to fire from above. At the mouths of the draws the Germans dug anti-tank ditches and built concrete walls, so vehicles could not drive inland.", "At the D-1 draw to Vierville, engineers did not blow the anti-tank wall until the evening of D-Day."] },
    bluffs: { name: "The bluffs", side: "de", sub: "100–170 feet (30–50 m) of steep, grassy slopes",
      facts: [["Height", "100–170 feet (30–50 m)"], ["Defended by", "trenches, foxholes, machine-gun nests and observation posts"], ["Ways up", "five draws, plus narrow footpaths between them"]],
      text: ["From the top of the bluffs, German soldiers could see the whole beach and direct fire on it. Unlike the sheer cliffs at Pointe du Hoc, the bluffs could be climbed on foot, slowly.", "The turning point at Omaha came when small groups of soldiers, often led by lieutenants and sergeants, worked their way up the bluffs between the strongpoints and attacked them from behind. Lt. John Spalding's section of Company E, 16th Infantry, was among the first to reach the top."] },
    pillbox: { name: "Pillboxes & Tobruk pits", side: "de", sub: "Small concrete bunkers for machine guns",
      facts: [["Weapon", "mainly MG 42 machine guns, which fired about 1,200 rounds per minute"], ["Tobruk pit", "a small round concrete pit for one machine gun, mortar or old tank turret"]],
      text: ["Small concrete bunkers and Tobruk pits were dug into the bluffs and connected by trenches. They were hard to see from the sea and hard to hit with naval gunfire.", "Machine guns were set up to fire across each other's fronts, so there was almost nowhere on the beach that was not covered."] },
    casemate: { name: "Gun casemates (artillery bunkers)", side: "de", sub: "Guns aimed along the beach, not out to sea",
      facts: [["Guns", "50 mm, 75 mm and 88 mm guns"], ["Walls", "reinforced concrete several feet thick"], ["Clever design", "a concrete wing wall on the seaward side hid the gun's muzzle flash and shielded it from warships"]],
      text: ["Most of the big guns at Omaha were in concrete casemates near the mouths of the draws, pointed sideways along the beach. From there they could fire into the flank of every landing craft and tank on the beach, while the thick wall facing the sea protected them from the battleships offshore.", "Destroyers sailing within about 1,000 yards of the beach, and the few tanks that got ashore, eventually knocked many of them out."],
      know: "The 88 mm casemate of strongpoint WN-72 at the Vierville draw (D-1) still stands. It now carries a memorial to the U.S. National Guard." },
    wn: { name: "Widerstandsnester (\"resistance nests\")", side: "de", sub: "The strongpoints that guarded the draws",
      facts: [["At Omaha", "about 14 strongpoints, numbered WN-60 to WN-74"], ["Garrison", "typically 20–40 men each"], ["Weapons", "machine guns, mortars, anti-tank guns, and in some, artillery in casemates"]],
      text: ["Each Widerstandsnest (WN) was a small fortress of trenches, bunkers, gun positions, wire and mines. They were concentrated around the five draws, the only routes off the beach for vehicles.", "Switch to \"Sectors & strongpoints\" to see where each one was."] },
    mortar: { name: "Mortars & rockets", side: "de", sub: "Fire from behind the bluffs",
      facts: [["Weapons", "80 mm mortars, 50 mm mortars in Tobruks, and Nebelwerfer rocket launchers"], ["Targets", "pre-measured points on the beach, the shingle and the draws"]],
      text: ["Mortars could lob bombs over the bluffs from positions hidden on the far side, where naval guns could not see them. The Germans had measured the distances to points on the beach in advance, so they hit them accurately from the first shot."] },
    artillery: { name: "Artillery inland", side: "de", sub: "352nd Division guns, 2–5 miles behind the beach",
      facts: [["Guns", "105 mm and 150 mm howitzers of the 352nd Artillery Regiment"], ["Directed by", "observers on the bluffs with telephones and radios"]],
      text: ["German field artillery a few miles inland fired on the beach and on landing craft all morning. Observers on the bluffs called in fire wherever Americans gathered.", "The B-24 heavy bombers that were supposed to destroy many of these targets dropped their bombs up to three miles inland, because the crews delayed their release so they would not hit the approaching landing craft through the clouds."] },
  };

  // where each item is drawn in the cross-section (for keyboard order)
  const SECTION_ORDER = ["lcvp", "tidal", "gates", "posts", "ramps", "teller", "hedgehogs", "engineers", "shingle", "seawall", "wire", "shelf", "mines", "pillbox", "casemate", "bluffs", "wn", "mortar", "artillery"];

  // ------------------------------------------------------------ sectors, draws and strongpoints (from above)
  // x positions in a 1000-wide drawing, west (left) to east (right)
  const SECTORS = [
    { id: "s-charlie", x0: 30, x1: 112, name: "Charlie", sub: "Below the cliffs west of the Vierville draw",
      facts: [["First wave", "Company C, 2nd Ranger Battalion (about 6:45 a.m.)"]],
      text: ["The Rangers of Company C lost about half their men crossing the beach. The survivors climbed the cliffs and attacked German positions near the Vierville draw from behind."] },
    { id: "s-doggreen", x0: 112, x1: 235, name: "Dog Green", sub: "Facing the Vierville draw (D-1)",
      facts: [["First wave", "Company A, 116th Infantry (29th Division)"], ["Tanks", "743rd Tank Battalion, landed directly from landing craft"], ["Later", "Company B, 116th; Companies A and B, 2nd Ranger Battalion"]],
      text: ["Company A landed right in front of the D-1 draw, the most heavily defended spot on the beach. Within minutes most of its men were killed or wounded, many before they left the water.", "Company A was a National Guard company from Bedford, Virginia. Nineteen men from Bedford were killed on D-Day, the highest per-person loss of any American town. The National D-Day Memorial is in Bedford today."] },
    { id: "s-dogwhite", x0: 235, x1: 312, name: "Dog White", sub: "Where the first breakthrough in the west came",
      facts: [["First wave", "Company G, 116th Infantry (landed partly here after drifting)"], ["About 7:30–7:50 a.m.", "Brig. Gen. Norman Cota and Col. Charles Canham (116th) land; the 5th Ranger Battalion lands here and on Dog Red"]],
      text: ["Smoke from burning grass on the bluffs hid this stretch from some German gunners. Cota, Canham and the 5th Rangers organized the men behind the seawall, blew gaps in the wire, and led them up the bluff toward Vierville by mid-morning."] },
    { id: "s-dogred", x0: 312, x1: 362, name: "Dog Red", sub: "In front of the Les Moulins draw (D-3)",
      facts: [["First wave", "Company F, 116th Infantry"]],
      text: ["Strongpoints WN-66 and WN-68 guarded the Les Moulins draw and poured fire onto this sector. Parts of the 116th and 5th Rangers climbed the bluffs on either side."] },
    { id: "s-easygreen", x0: 362, x1: 452, name: "Easy Green", sub: "Between Les Moulins and Saint-Laurent",
      facts: [["Assigned", "Company E, 116th Infantry (which drifted more than a mile east)"], ["Later", "115th Infantry (29th Division) landed in this area late in the morning"]],
      text: ["Strong currents pushed most of the first-wave boats east of their targets, so sectors ended up with the wrong units, or none at all. Officers had to improvise with whoever was nearby."] },
    { id: "s-easyred", x0: 452, x1: 665, name: "Easy Red", sub: "The longest sector; the E-1 draw",
      facts: [["First wave", "Companies E and F, 16th Infantry (1st Division), mixed with Company E, 116th"], ["About 8:15 a.m.", "Col. George Taylor lands"], ["About 9:30–10:00 a.m.", "18th Infantry lands to open the E-1 draw"]],
      text: ["Between the E-1 and E-3 draws, Lt. John Spalding and about two dozen men of Company E, 16th Infantry, found a path up the bluff, reached the top, and attacked strongpoint WN-64 from behind.", "By the afternoon the E-1 draw had been cleared and bulldozed, and it became the main road off Omaha Beach."] },
    { id: "s-foxgreen", x0: 665, x1: 785, name: "Fox Green", sub: "In front of the Colleville draw (E-3)",
      facts: [["First wave", "Companies I and L, 16th Infantry (assigned); boats of several companies landed here mixed together"], ["Tanks", "most DD tanks of the 741st Tank Battalion sank on the way in"]],
      text: ["Under the guns of WN-61 and WN-62, troops landing here suffered terrible losses. Some boats drifted so far east that they landed an hour late."] },
    { id: "s-foxred", x0: 785, x1: 905, name: "Fox Red", sub: "The eastern end, below the cliffs",
      facts: [["Landed", "Company L, 16th Infantry, after drifting east"]],
      text: ["Company L landed under the cliffs at the eastern end, where the bluffs gave some cover. It attacked up the F-1 draw and helped capture strongpoint WN-60."] },
  ];
  const DRAWS = [
    { id: "d-1", x: 125, name: "D-1 (Vierville draw)", sub: "Paved road to Vierville-sur-Mer",
      facts: [["Guarded by", "WN-70, 71, 72 and 73"], ["Blocked by", "a concrete anti-tank wall"], ["Opened", "evening of D-Day, when engineers blew the wall"]],
      text: ["The only paved road off the beach, and the most strongly defended draw. The 88 mm gun of WN-72 fired along the whole western half of the beach."] },
    { id: "d-3", x: 345, name: "D-3 (Les Moulins draw)", sub: "Road to Saint-Laurent-sur-Mer",
      facts: [["Guarded by", "WN-66 and WN-68"]],
      text: ["German positions at Les Moulins held out through most of D-Day, so this draw could not be used by vehicles until later."] },
    { id: "e-1", x: 525, name: "E-1 (Saint-Laurent draw)", sub: "Became the main exit from Omaha",
      facts: [["Guarded by", "WN-64 and WN-65"], ["Opened", "around midday, then bulldozed into a road"]],
      text: ["After WN-65 was knocked out, engineers bulldozed a road up this draw. It became the main route inland for vehicles and supplies, and the American Cemetery now stands on the bluff just to the east."] },
    { id: "e-3", x: 690, name: "E-3 (Colleville draw)", sub: "Road to Colleville-sur-Mer",
      facts: [["Guarded by", "WN-61 and WN-62"]],
      text: ["Fire from WN-62 above this draw was among the deadliest on the beach. Fighting in the village of Colleville went on into June 7."] },
    { id: "f-1", x: 805, name: "F-1 draw", sub: "A track at the eastern end",
      facts: [["Guarded by", "WN-60"]],
      text: ["A small, steep track. Troops of the 16th Infantry climbed it during the morning and took WN-60."] },
  ];
  const WN = [
    { id: "wn73", x: 82, name: "WN-73", text: "On the cliffs west of the D-1 draw, overlooking Charlie sector. Attacked from behind by Rangers of Company C." },
    { id: "wn72", x: 125, name: "WN-72", text: "At the mouth of the D-1 draw: an 88 mm gun and a 50 mm gun in concrete casemates firing along the beach, plus machine guns and the anti-tank wall. The 88 mm casemate still stands." },
    { id: "wn71", x: 152, name: "WN-71", text: "On the bluff east of D-1, with machine guns and mortars covering Dog Green." },
    { id: "wn70", x: 245, name: "WN-70", text: "On the bluff above Dog White. Troops of the 116th and the 5th Rangers climbed past it on the way to Vierville." },
    { id: "wn68", x: 330, name: "WN-68", text: "West side of the Les Moulins draw (D-3)." },
    { id: "wn66", x: 362, name: "WN-66", text: "East side of the Les Moulins draw (D-3). It held out for much of D-Day." },
    { id: "wn65", x: 515, name: "WN-65", text: "Guarded the E-1 draw with a 50 mm anti-tank gun in a casemate firing along the beach. Knocked out late in the morning by tanks, a destroyer and infantry; the E-1 draw was then opened." },
    { id: "wn64", x: 560, name: "WN-64", text: "On the bluff east of E-1. Captured from behind during the morning by Lt. Spalding's men of Company E, 16th Infantry." },
    { id: "wn62", x: 700, name: "WN-62", text: "Above the E-3 draw at Colleville: two 75 mm guns in casemates, machine guns and mortars covering Easy Red and Fox Green. One of the deadliest positions on Omaha. Its garrison pulled back in the afternoon." },
    { id: "wn61", x: 672, name: "WN-61", text: "At the beach end of the E-3 draw, with an 88 mm gun in a casemate. Reportedly knocked out early by one of the few tanks that reached the beach." },
    { id: "wn60", x: 845, name: "WN-60", text: "On the eastern heights above Fox Red and the F-1 draw. Captured during the morning by the 3rd Battalion, 16th Infantry." },
  ];
  const UNITS = [
    { id: "u-116", x: 230, name: "116th Regimental Combat Team", side: "us", sub: "29th Infantry Division (attached to the 1st Division for the assault)",
      facts: [["Commander", "Col. Charles D. Canham"], ["Assigned", "Dog Green, Dog White, Dog Red, Easy Green"], ["Background", "a Virginia National Guard regiment; most of its men had never been in combat"]],
      text: ["The 116th landed on the western half of Omaha. Its Company A was nearly destroyed on Dog Green, but by mid-morning the regiment, with the 5th Rangers, was climbing the bluffs toward Vierville and Saint-Laurent."] },
    { id: "u-16", x: 600, name: "16th Regimental Combat Team", side: "us", sub: "1st Infantry Division \"Big Red One\"",
      facts: [["Commander", "Col. George A. Taylor"], ["Assigned", "Easy Red and Fox Green"], ["Experience", "veterans of North Africa and Sicily"]],
      text: ["One of the most experienced regiments in the U.S. Army. It suffered heavy losses on Easy Red and Fox Green but broke through around the E-1 and E-3 draws by midday."] },
    { id: "u-rangers", x: 40, name: "2nd & 5th Ranger Battalions", side: "us", sub: "Lt. Col. James Earl Rudder (Provisional Ranger Group)",
      facts: [["Pointe du Hoc", "Companies D, E and F, 2nd Rangers, about 3 miles west"], ["Charlie & Dog Green", "Companies A, B and C, 2nd Rangers"], ["Dog White & Dog Red", "5th Ranger Battalion, about 7:50 a.m."]],
      text: ["The 5th Rangers were supposed to follow Rudder up Pointe du Hoc. When no success signal arrived in time, they landed on Omaha instead, where they helped lead the breakthrough near Vierville."] },
    { id: "u-dd", x: 760, name: "DD tanks (741st & 743rd Tank Battalions)", side: "us", sub: "Swimming Sherman tanks",
      facts: [["741st (east)", "29 tanks launched about 3 miles out; 27 sank in the rough sea"], ["743rd (west)", "landed directly on the beach from landing craft instead of swimming"]],
      text: ["DD (\"Duplex Drive\") tanks had canvas screens that let them float, and propellers to swim ashore. The sea at Omaha was much too rough. Most of the 741st's tanks were swamped and sank, drowning many crewmen. The infantry in the east landed with almost no tank support.", "The 743rd's commander decided to carry his tanks right to the beach. They fought from the water's edge all morning."] },
    { id: "u-navy", x: 420, name: "U.S. Navy destroyers", side: "us", sub: "Close-range fire support",
      facts: [["Ships", "including USS McCook, Carmick, Doyle, Frankford, Harding, Thompson, Emmons and Baldwin, with British destroyers"], ["Range", "some came within about 1,000 yards of the beach, risking running aground"]],
      text: ["Around mid-morning, destroyer captains sailed in close and fired directly at German bunkers and gun positions they could see from the ship, often without orders. The 1st Division's chief of staff, Col. Stanhope Mason, later wrote that without the naval gunfire the troops \"positively could not have crossed the beaches.\"", "The battleships USS Texas and Arkansas also fired on targets inland."] },
  ];

  // ------------------------------------------------------------ Omaha timeline
  const TIMES = [
    ["~5:40 a.m.", "741st Tank Battalion launches its DD tanks about 3 miles out; nearly all sink."],
    ["~5:50 a.m.", "Naval bombardment begins; B-24 bombers drop their bombs too far inland."],
    ["6:30 a.m.", "H-Hour. First wave lands; engineers start blowing gaps in the obstacles. Company A, 116th, is devastated on Dog Green."],
    ["~7:00–7:30", "Second wave lands among the wrecks; the tide covers the obstacles. Brig. Gen. Cota and Col. Canham land on Dog White."],
    ["~7:50", "5th Ranger Battalion lands on Dog White and Dog Red."],
    ["~8:15", "Col. Taylor rallies the 16th Infantry on Easy Red."],
    ["~8:30", "Vehicle landings halted: the beach is jammed and under heavy fire."],
    ["Mid-morning", "Small groups climb the bluffs; destroyers close in to fire at bunkers. Gen. Bradley, offshore, considers diverting later waves to other beaches."],
    ["~Noon", "Americans fighting on the bluff tops and in Vierville, Saint-Laurent and Colleville. E-1 draw is being opened."],
    ["Afternoon", "Bulldozers and tanks move up the E-1 draw. Reinforcements land steadily."],
    ["Evening", "Engineers blow the anti-tank wall in the D-1 draw. The Americans hold a beachhead about 1.5 miles deep at most."],
  ];

  // ------------------------------------------------------------ drawing: cross-section
  // Sea on the left (north), land on the right (south). The beach rises from (0,375) to the shingle at x=548.
  const BEACH_END = 548;
  const beachY = (x) => 375 - (x / BEACH_END) * 84;
  const LOW_Y = 366, HIGH_Y = 294;

  function drawSection(svg, pick) {
    svg.setAttribute("viewBox", "0 0 1000 460");
    const add = (tag, a, p) => el(tag, a, p || svg);
    const defs = add("defs");
    const pat = add("pattern", { id: "stones", width: 8, height: 8, patternUnits: "userSpaceOnUse" }, defs);
    add("circle", { cx: 2, cy: 2, r: 1.8, class: "o-stone" }, pat); add("circle", { cx: 6, cy: 6, r: 1.6, class: "o-stone" }, pat);
    add("rect", { x: 0, y: 0, width: 1000, height: 460, class: "o-sky" });
    // ground profile: beach, shingle, seawall, shelf, bluff, plateau
    add("path", { class: "o-sand", d: `M0 375 L${BEACH_END} ${beachY(BEACH_END)} L575 277 L600 268 L600 252 L616 252 L616 266 L790 266 C825 264 845 215 860 170 C868 146 875 132 890 129 L1000 128 L1000 460 L0 460 Z` });
    add("path", { class: "o-grass", d: "M790 266 C825 264 845 215 860 170 C868 146 875 132 890 129 L1000 128 L1000 137 L892 138 C880 141 874 152 867 175 C852 222 832 272 796 273 Z" });
    const water = add("path", { class: "o-water" });
    const surface = add("path", { class: "o-surface" });

    const g = add("g");
    const item = (id, label, build, lx, ly, anchor, leader) => {
      const grp = el("g", { class: "o-item", tabindex: 0, role: "button", "aria-label": DEF[id].name, "data-id": id }, g);
      if (leader) for (const [x1, y1] of leader) el("path", { d: `M${lx} ${ly + 4} L${x1} ${y1}`, class: "o-leader" }, grp);
      build(grp);
      if (label) {
        const lines = label.split("\n");
        lines.forEach((t, i) => el("text", { x: lx, y: ly - (lines.length - 1 - i) * 15, class: "o-label", "text-anchor": anchor || "middle", text: t }, grp));
      }
      grp.addEventListener("click", (ev) => { ev.stopPropagation(); pick(id); });
      grp.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(id); } });
      return grp;
    };
    const mine = (p, x, y) => el("ellipse", { cx: x, cy: y, rx: 6, ry: 3.2, class: "o-mine" }, p);
    const hit = (p, x, y, w, hh) => el("rect", { x, y, width: w, height: hh, class: "o-hit" }, p);

    // tidal flat: a measuring line under the beach surface
    item("tidal", "Tidal flat: 300–400 yards at low tide", (p) => {
      el("path", { d: `M90 ${beachY(90) + 20} L540 ${beachY(540) + 20} M90 ${beachY(90) + 14} v12 M540 ${beachY(540) + 14} v12`, class: "o-dim" }, p);
      el("path", { d: `M80 ${beachY(80) + 4} L548 ${beachY(548) + 4} L548 ${beachY(548) + 50} L80 ${beachY(80) + 50} Z`, class: "o-hit" }, p);
    }, 320, beachY(320) + 44);

    // landing craft
    item("lcvp", "Landing craft", (p) => {
      el("path", { d: "M14 352 L82 352 L88 340 L88 330 L80 330 L80 338 L18 338 L10 344 Z", class: "o-boat" }, p);
      for (let i = 0; i < 6; i++) el("circle", { cx: 28 + i * 9, cy: 334, r: 3.2, class: "o-helmet" }, p);
      hit(p, 4, 318, 92, 40);
    }, 50, 312);

    // Belgian gates
    item("gates", "Belgian gates", (p) => {
      for (const x of [120, 148]) {
        const y = beachY(x);
        el("path", { d: `M${x} ${y} v-48 h12 v48 M${x} ${y - 48} l12 16 M${x} ${y - 32} l12 16 M${x} ${y - 16} l12 16 M${x + 12} ${y - 48} l28 44`, class: "o-steel" }, p);
        mine(p, x + 6, y - 51);
      }
      hit(p, 110, beachY(120) - 62, 80, 66);
    }, 145, beachY(140) - 66);

    // log posts (leaning toward the sea)
    item("posts", "Log posts", (p) => {
      for (const x of [222, 238, 254]) {
        const y = beachY(x);
        el("path", { d: `M${x} ${y} L${x - 9} ${y - 38}`, class: "o-log" }, p);
        mine(p, x - 10, y - 40);
      }
      hit(p, 205, beachY(222) - 52, 56, 56);
    }, 236, beachY(236) - 56);

    // log ramps (low end toward the sea, legs at the land end)
    item("ramps", "Log ramps", (p) => {
      for (const x of [295, 340]) {
        const y = beachY(x);
        el("path", { d: `M${x} ${y} L${x + 36} ${y - 30}`, class: "o-log" }, p);
        el("path", { d: `M${x + 30} ${beachY(x + 30)} L${x + 34} ${y - 27} M${x + 40} ${beachY(x + 40)} L${x + 35} ${y - 28}`, class: "o-log thin" }, p);
        mine(p, x + 36, y - 33);
      }
      hit(p, 288, beachY(295) - 48, 100, 52);
    }, 340, beachY(330) - 52);

    // hedgehogs
    item("hedgehogs", "Hedgehogs", (p) => {
      for (const x of [412, 440, 468]) {
        const y = beachY(x);
        el("path", { d: `M${x - 11} ${y} L${x + 11} ${y - 22} M${x + 11} ${y} L${x - 11} ${y - 22} M${x} ${y + 1} L${x} ${y - 24}`, class: "o-steel thick" }, p);
      }
      hit(p, 396, beachY(412) - 34, 90, 38);
    }, 440, beachY(440) - 34);

    // Teller mines: label with leaders to the mines on the obstacles
    const tlx = 230, tly = beachY(230) - 100;
    item("teller", "Teller mines", (p) => { hit(p, tlx - 45, tly - 16, 90, 22); }, tlx, tly, "middle",
      [[132, beachY(120) - 55], [214, beachY(222) - 44], [331, beachY(295) - 37]]);

    // engineers
    item("engineers", "Gap assault\nengineers", (p) => {
      const x = 505, y = beachY(505);
      for (const dx of [0, 14]) {
        el("circle", { cx: x + dx, cy: y - 18, r: 3.4, class: "o-helmet" }, p);
        el("path", { d: `M${x + dx} ${y - 15} v9 M${x + dx} ${y - 6} l-4 6 M${x + dx} ${y - 6} l4 6 M${x + dx - 5} ${y - 12} h10`, class: "o-person" }, p);
      }
      el("rect", { x: x + 22, y: y - 14, width: 10, height: 6, class: "o-charge" }, p);
      hit(p, 490, y - 30, 46, 34);
    }, 505, beachY(505) - 50, "middle", [[510, beachY(505) - 24]]);

    // shingle (label underground)
    item("shingle", "Shingle", (p) => {
      el("path", { d: `M520 ${beachY(520)} L${BEACH_END} ${beachY(BEACH_END)} L575 277 L600 268 L600 276 L578 286 L556 ${beachY(520) + 4} Z`, fill: "url(#stones)", class: "o-shingle" }, p);
      hit(p, 518, 262, 84, 34);
    }, 568, 312);

    // seawall
    item("seawall", "Seawall", (p) => {
      el("rect", { x: 600, y: 252, width: 16, height: 16, class: "o-wall" }, p);
      hit(p, 596, 246, 24, 24);
    }, 598, 222, "middle", [[606, 250]]);

    // barbed wire
    item("wire", "Barbed wire", (p) => {
      for (let i = 0; i < 4; i++) el("circle", { cx: 626 + i * 9, cy: 259, r: 6, class: "o-wire" }, p);
      hit(p, 618, 250, 42, 18);
    }, 650, 198, "middle", [[640, 250]]);

    // gun casemate on the shelf, wing wall toward the sea
    item("casemate", "Gun casemate\n(fires along the beach)", (p) => {
      el("path", { d: "M678 266 v-32 h52 v32 Z", class: "o-concrete" }, p);
      el("path", { d: "M670 266 v-40 h9 v40 Z", class: "o-concrete dark" }, p);
      el("circle", { cx: 708, cy: 250, r: 6, class: "o-slit" }, p);
      hit(p, 666, 224, 68, 44);
    }, 712, 172, "middle", [[704, 226]]);

    // minefields
    item("mines", "Minefields", (p) => {
      for (const [x, y] of [[745, 266], [762, 266], [826, 240], [845, 205]]) el("path", { d: `M${x - 4} ${y} l4 -6 l4 6 Z`, class: "o-minesign" }, p);
      el("path", { d: "M742 254 v-14 h30 v10 h-30", class: "o-sign" }, p);
      el("text", { x: 757, y: 248, class: "o-tiny", "text-anchor": "middle", text: "Achtung Minen!" }, p);
      hit(p, 736, 234, 40, 34); hit(p, 818, 196, 34, 50);
    }, 790, 212);

    // shelf & anti-tank ditch (label underground)
    item("shelf", "Shelf & anti-tank ditch", (p) => {
      el("path", { d: "M772 266 l6 10 h10 l6 -10", class: "o-ditch" }, p);
      hit(p, 620, 266, 170, 34);
    }, 705, 296);

    // bluffs (label inside the bluff)
    item("bluffs", "Bluffs: 100–170 feet", (p) => {
      el("path", { d: "M856 186 h20 M866 158 h18 M840 222 h16", class: "o-trench" }, p);
      hit(p, 830, 140, 80, 120);
    }, 920, 222);

    // pillbox / MG nest on the bluff top
    item("pillbox", "Pillbox / MG nest", (p) => {
      el("path", { d: "M876 131 h26 v-10 a13 9 0 0 0 -26 0 Z", class: "o-concrete" }, p);
      el("rect", { x: 881, y: 124, width: 16, height: 3, class: "o-slit" }, p);
      hit(p, 870, 104, 38, 30);
    }, 872, 92);

    // Widerstandsnest bracket over the defended zone
    item("wn", "Widerstandsnest (strongpoint)", (p) => {
      el("path", { d: "M600 58 v8 H995 v-8", class: "o-bracket" }, p);
      hit(p, 600, 34, 395, 34);
    }, 797, 50);

    item("mortar", "Mortars", (p) => {
      el("path", { d: "M948 128 a10 6 0 0 1 20 0 Z", class: "o-concrete" }, p);
      el("path", { d: "M958 124 l7 -12", class: "o-steel thick" }, p);
      el("path", { d: "M962 110 Q 760 0 570 268", class: "o-arc" }, p);
      hit(p, 940, 104, 34, 28);
    }, 958, 152);

    item("artillery", "Artillery 2–5 miles inland →", (p) => { hit(p, 836, 162, 160, 22); }, 994, 178, "end");

    add("text", { x: 990, y: 20, class: "o-note", "text-anchor": "end", text: "Schematic cross-section, not to scale" });
    add("text", { x: 12, y: 20, class: "o-note", text: "← Sea (north)" });
    add("text", { x: 988, y: 452, class: "o-note", "text-anchor": "end", text: "Land (south) →" });
    // tide marks
    const edge = (y) => (375 - y) / 84 * BEACH_END;
    add("path", { d: `M0 ${LOW_Y} H${edge(LOW_Y).toFixed(0)}`, class: "o-tidemark" });
    add("text", { x: 4, y: LOW_Y + 13, class: "o-tiny strong", text: "low tide" });
    add("path", { d: `M0 ${HIGH_Y} H${edge(HIGH_Y).toFixed(0)}`, class: "o-tidemark" });
    add("text", { x: 4, y: HIGH_Y - 5, class: "o-tiny strong", text: "high tide" });

    const OBST_X = { gates: 135, posts: 238, ramps: 320, hedgehogs: 440, engineers: 505 };
    function setTide(minutes) {
      // minutes after 5:30 a.m. (about low water); high water roughly 6 hours later
      const f = (1 - Math.cos(Math.PI * Math.min(minutes, 370) / 370)) / 2;
      const y = LOW_Y + (HIGH_Y - LOW_Y) * f;
      water.setAttribute("d", `M0 ${y.toFixed(1)} L${edge(y).toFixed(1)} ${y.toFixed(1)} L0 375 Z`);
      surface.setAttribute("d", `M0 ${y.toFixed(1)} L${edge(y).toFixed(1)} ${y.toFixed(1)}`);
      for (const id in OBST_X) g.querySelector(`[data-id="${id}"]`).classList.toggle("under", beachY(OBST_X[id]) - 14 > y);
      return f;
    }
    return { setTide };
  }

  // ------------------------------------------------------------ drawing: sectors from above
  const shore = (x) => 160 + 26 * (1 - Math.pow((x - 500) / 520, 2)); // crescent-shaped beach
  function drawTop(svg, pick) {
    svg.setAttribute("viewBox", "0 0 1000 480");
    const add = (tag, a, p) => el(tag, a, p || svg);
    add("rect", { x: 0, y: 0, width: 1000, height: 480, class: "o-sea" });
    const xs = []; for (let x = 0; x <= 1000; x += 20) xs.push(x);
    const band = (off0, off1, cls) => add("path", { class: cls, d: "M" + xs.map((x) => `${x} ${shore(x) + off0}`).join(" L") + " L" + xs.slice().reverse().map((x) => `${x} ${shore(x) + off1}`).join(" L") + " Z" });
    // land (everything south of the high-water line)
    add("path", { class: "o-plateau", d: "M" + xs.map((x) => `${x} ${shore(x) + 70}`).join(" L") + " L1000 480 L0 480 Z" });
    band(0, 70, "o-flat");          // tidal flat (exposed at low tide)
    band(70, 78, "o-shingle-top");  // shingle
    band(78, 82, "o-wall");         // seawall / dunes
    band(82, 125, "o-shelf");       // shelf
    band(125, 165, "o-bluff");      // bluffs
    // cliffs at both ends
    add("path", { class: "o-bluff", d: `M0 ${shore(0) - 10} L35 ${shore(35)} L35 ${shore(35) + 160} L0 ${shore(0) + 170} Z` });
    add("path", { class: "o-bluff", d: `M905 ${shore(905) + 10} L1000 ${shore(1000) - 20} L1000 ${shore(1000) + 160} L905 ${shore(905) + 160} Z` });
    // obstacle rows on the flat
    for (let x = 50; x < 900; x += 18) {
      add("path", { class: "o-obs-gate", d: `M${x} ${shore(x) + 12} h8` });
      add("path", { class: "o-obs", d: `M${x + 6} ${shore(x) + 30} l3 -5` });
      add("path", { class: "o-obs", d: `M${x} ${shore(x) + 48} l6 6 M${x + 6} ${shore(x) + 48} l-6 6` });
    }
    add("text", { x: 20, y: shore(20) + 16, class: "o-tiny", text: "obstacle belt" });

    // villages & roads
    const villages = [["Vierville-sur-Mer", 135, 425], ["Saint-Laurent-sur-Mer", 455, 440], ["Colleville-sur-Mer", 735, 435]];
    for (const [n, x, y] of villages) {
      add("rect", { x: x - 22, y: y - 10, width: 44, height: 18, rx: 3, class: "o-village" });
      add("text", { x, y: y + 24, class: "o-vlabel", "text-anchor": "middle", text: n });
    }
    add("path", { class: "o-road", d: "M0 400 C150 410 300 440 455 440 S 650 430 735 435 L1000 420" });

    const pickable = (grp, id, label) => {
      grp.setAttribute("class", (grp.getAttribute("class") || "") + " o-item");
      grp.setAttribute("tabindex", 0); grp.setAttribute("role", "button"); grp.setAttribute("aria-label", label); grp.dataset.id = id;
      grp.addEventListener("click", (ev) => { ev.stopPropagation(); pick(id); });
      grp.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(id); } });
    };
    // draws: valleys through the bluffs to the villages
    for (const d of DRAWS) {
      const g = add("g");
      const y0 = shore(d.x) + 80, y1 = shore(d.x) + 172;
      el("path", { class: "o-draw", d: `M${d.x - 9} ${y0} L${d.x - 7} ${y1} L${d.x + 7} ${y1} L${d.x + 9} ${y0} Z` }, g);
      el("path", { class: "o-drawroad", d: `M${d.x} ${y0} L${d.x} ${y1} L${d.x + (d.x < 300 ? 5 : d.x < 600 ? -30 : 20)} 420` }, g);
      el("text", { x: d.x, y: y1 + 16, class: "o-dlabel", "text-anchor": "middle", text: d.id.toUpperCase() }, g);
      el("rect", { x: d.x - 16, y: y0, width: 32, height: y1 - y0 + 22, class: "o-hit" }, g);
      pickable(g, d.id, d.name);
    }
    // strongpoints
    for (const w of WN) {
      const g = add("g");
      const y = shore(w.x) + (w.id === "wn61" || w.id === "wn72" ? 92 : 142);
      el("path", { class: "o-wn", d: `M${w.x - 8} ${y + 6} L${w.x} ${y - 8} L${w.x + 8} ${y + 6} Z` }, g);
      el("text", { x: w.x, y: y + 18, class: "o-wnlabel", "text-anchor": "middle", text: w.name.replace("WN-", "") }, g);
      el("rect", { x: w.x - 13, y: y - 12, width: 26, height: 34, class: "o-hit" }, g);
      pickable(g, w.id, w.name);
    }
    // sectors along the water's edge
    SECTORS.forEach((s, i) => {
      const g = add("g");
      const mid = (s.x0 + s.x1) / 2;
      const y = Math.min(shore(s.x0), shore(s.x1)) - 34;
      el("rect", { x: s.x0 + 1, y, width: s.x1 - s.x0 - 2, height: 22, rx: 4, class: "o-sector " + (s.name.split(" ")[0].toLowerCase()) + (i % 2 ? " alt" : "") }, g);
      el("text", { x: mid, y: y + 15, class: "o-slabel", "text-anchor": "middle", text: s.x1 - s.x0 < 70 ? s.name.replace(" ", " ").replace("Dog ", "D. ") : s.name }, g);
      pickable(g, s.id, s.name + " sector");
    });
    // units
    const arrow = (g, x, y0, y1) => el("path", { class: "o-arrow", d: `M${x} ${y0} L${x} ${y1} M${x - 6} ${y1 - 8} L${x} ${y1} L${x + 6} ${y1 - 8}` }, g);
    for (const u of UNITS) {
      const g = add("g");
      if (u.id === "u-navy") {
        for (const x of [300, 420, 560]) el("path", { class: "o-ship", d: `M${x - 26} 36 L${x + 22} 36 L${x + 30} 30 L${x - 30} 30 Z M${x - 6} 30 v-8 h10 v8` }, g);
        el("text", { x: 430, y: 54, class: "o-ulabel", "text-anchor": "middle", text: "U.S. Navy destroyers (mid-morning, close in)" }, g);
        el("rect", { x: 260, y: 14, width: 340, height: 46, class: "o-hit" }, g);
      } else if (u.id === "u-rangers") {
        el("path", { class: "o-arrow", d: "M70 100 L10 100 M18 94 L10 100 L18 106" }, g);
        el("text", { x: 12, y: 92, class: "o-ulabel", text: "Pointe du Hoc: 3 mi west" }, g);
        el("text", { x: 12, y: 118, class: "o-ulabel", text: "Rangers" }, g);
        el("rect", { x: 4, y: 80, width: 90, height: 44, class: "o-hit" }, g);
      } else if (u.id === "u-dd") {
        for (const [x, y] of [[740, 96], [770, 104], [800, 94]]) el("rect", { x: x - 7, y: y - 4, width: 14, height: 8, rx: 2, class: "o-tank" }, g);
        el("text", { x: 770, y: 124, class: "o-ulabel", "text-anchor": "middle", text: "DD tanks (most sank)" }, g);
        el("rect", { x: 725, y: 84, width: 92, height: 46, class: "o-hit" }, g);
      } else {
        const xs2 = u.id === "u-116" ? [150, 270, 335, 400] : [540, 620, 720];
        for (const x of xs2) arrow(g, x, 96, shore(x) - 40);
        el("text", { x: u.x, y: 88, class: "o-ulabel", "text-anchor": "middle", text: u.id === "u-116" ? "116th RCT (29th Div.)" : "16th RCT (1st Div.)" }, g);
        el("rect", { x: Math.min(...xs2) - 12, y: 72, width: Math.max(...xs2) - Math.min(...xs2) + 24, height: 40, class: "o-hit" }, g);
      }
      pickable(g, u.id, u.name);
    }
    // compass & note
    add("text", { x: 990, y: 18, class: "o-note", "text-anchor": "end", text: "N ↑  · Schematic, not to scale; positions approximate" });
    add("text", { x: 500, y: 474, class: "o-note", "text-anchor": "middle", text: "About 5 miles (8 km) from Vierville (west) to Colleville (east)" });
  }

  // lookup of everything clickable in the Omaha view
  const ALL = {};
  for (const k in DEF) ALL[k] = Object.assign({ id: k }, DEF[k]);
  for (const s of SECTORS) ALL[s.id] = Object.assign({ side: "us" }, s, { name: s.name + " sector" });
  for (const d of DRAWS) ALL[d.id] = Object.assign({ side: "de" }, d);
  for (const w of WN) ALL[w.id] = { id: w.id, name: w.name + " strongpoint", side: "de", sub: "Widerstandsnest " + w.name.slice(3), text: [w.text], facts: [["Position", "approximate"]] };
  for (const u of UNITS) ALL[u.id] = u;

  return { DEF, ALL, SECTION_ORDER, SECTORS, DRAWS, WN, UNITS, TIMES, drawSection, drawTop };
})();
