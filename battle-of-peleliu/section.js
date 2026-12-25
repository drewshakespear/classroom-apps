// Side views (cross-sections): the reef and landing beach, the Point, and a cutaway of a fortified coral ridge.
// Schematic, not to scale: heights are exaggerated, distances shortened, and defenses from different places are shown together.
window.PELELIU_SECTION = (() => {
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) {
      if (attrs[k] === undefined || attrs[k] === null) continue;
      if (k === "text") e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }

  // ------------------------------------------------------------------ what each part is
  const DEF = {
    // ---------- the reef and beach
    ships: { name: "Bombardment ships", side: "nv", sub: "Battleships, cruisers, destroyers and rocket boats",
      facts: [["Before D-Day", "three days of shelling"], ["Problem", "ships hit what they could see; the caves were hidden"]],
      text: ["The ships wrecked buildings, planes and guns in the open. They could not find the guns in caves or the ones that pointed sideways along the beach.", "Later, ships helped a great deal when Marines on shore radioed exact targets. That is how USS Mississippi finally destroyed the big blockhouse."] },
    boats: { name: "Landing boats at the transfer line", side: "us", sub: "Where men switched from boats to tractors",
      facts: [["Boats", "LCVPs (Higgins boats) and larger landing craft"], ["Why stop here", "the reef was too shallow for them"]],
      text: ["Later waves rode boats to the edge of the reef, then climbed into tractors for the last 600 to 700 yards. When too many tractors were knocked out, part of the reserve could not get ashore on D-Day at all."] },
    seamines: { name: "Offshore mines", side: "jp", sub: "Aircraft bombs in the water, fired by wire from shore",
      facts: [["Number", "about 500, by one count"], ["How they worked", "a soldier on shore closed an electric switch"], ["Result", "most never exploded"]],
      text: ["Japan did not have enough factory-made sea mines, so engineers used aircraft bombs. The plan was to blow them up as landing craft passed over. The bombardment cut the wires, and the landing craft came through."] },
    udt: { name: "Navy swimmers (UDT)", side: "nv", sub: "Underwater Demolition Teams",
      facts: [["When", "the three days before D-Day"], ["Gear", "swim trunks, mask, fins, knife and explosives"], ["Job", "measure the reef, blow up obstacles, mark lanes for tanks"]],
      text: ["The swimmers worked in shallow water within range of rifles and machine guns, while ships fired over their heads. They cleared most of the obstacles in front of the landing beaches. Today's Navy SEALs trace their history to these teams."] },
    reef: { name: "The coral reef", side: "nt", sub: "A shallow shelf 600 to 700 yards wide, shown much shorter here",
      facts: [["Depth", "a few feet or less, with deeper holes"], ["Tractors", "took about 10 minutes to cross"], ["Tanks", "followed tractors that felt out the deep spots"]],
      text: ["The reef was a natural defense. It stopped boats and slowed everything else, in plain view of guns that had been aimed ahead of time.", "After Tarawa in 1943, where many Marines had to wade ashore, planners made sure to have enough amphibian tractors for the first waves."] },
    obstacles: { name: "Rail & log obstacles", side: "jp", sub: "To stop landing craft or steer them toward the guns",
      facts: [["Made of", "steel rails, coconut logs and coral boulders, some linked with cable or wire"], ["Worst place", "Orange Beach 3, where tractors had to go through in single file"]],
      text: ["Obstacles do not have to destroy anything. If they make attackers slow down, bunch up or turn, the guns can do the rest. That is why defenders always try to cover obstacles with fire.", "Press \"Cleared by swimmers\" below to see what Navy teams removed."] },
    lvt: { name: "Amphibian tractor (LVT)", side: "us", sub: "Swims like a boat, drives like a tank",
      facts: [["Carried", "about 20 to 30 men"], ["First wave", "armored LVTs with 75 mm guns"], ["Lost", "at least 26 destroyed on D-Day, and many more damaged"]],
      text: ["The LVT was the only way to get large numbers of men across the reef quickly. Newer models had a ramp at the back, so men no longer had to jump over the sides under fire."] },
    hornmines: { name: "Horned mines", side: "jp", sub: "At the water's edge",
      facts: [["Set off by", "bending a metal horn"], ["Laid", "probably the night before the landing"], ["Luck", "many had never been armed"]],
      text: ["A tractor or tank driving over a horn would set off a large charge. Marines found that many had been put out so quickly that the crews had not made them ready to explode."] },
    wire: { name: "Barbed wire", side: "jp", sub: "In the shallows and on the sand",
      facts: [["Purpose", "hold men in the open, in front of machine guns"]],
      text: ["Wire is cheap and simple. A man caught in it, or stopping to cut it, is an easy target. Tractors could crush some of it as they came ashore."] },
    beachbombs: { name: "Buried bombs & mines", side: "jp", sub: "Planted nose-up in the sand",
      facts: [["Where", "from the shoreline to about 100 yards inland"], ["Target", "tractors, tanks and trucks"]],
      text: ["Aircraft bombs were buried with only the fuse showing. A few vehicles hit them. Engineers marked safe lanes with white tape and dug up the rest."] },
    marines: { name: "Marines on the beach", side: "us", sub: "Get off the beach, fast",
      facts: [["First ashore", "8:32 a.m."], ["D-Day casualties", "1,111, including 209 killed"]],
      text: ["Training taught Marines to keep moving inland, because staying on the beach meant being hit by mortars. It was hard to dig in: under a few inches of sand there was solid coral.", "Navy corpsmen (medics) went in with the first waves and treated men in shell holes."] },
    pillbox: { name: "Pillbox, trench & spider hole", side: "jp", sub: "The first line of defense on land",
      facts: [["Pillbox", "a small bunker of concrete, logs and coral with a slit for a machine gun"], ["Spider hole", "a one-man pit with a lid"]],
      text: ["These positions were held by only part of the Japanese force. Their job was to cause losses and confusion, not to stop the landing alone.", "Some soldiers let the first Marines pass, then opened fire from behind. The training manual told them to keep fighting even after being overrun."] },
    coralridge: { name: "The unmapped coral ridge", side: "jp", sub: "Behind White Beach 1",
      facts: [["Height", "about 30 feet"], ["Distance", "about 100 yards from the water"], ["On U.S. maps?", "no"]],
      text: ["Marines who crossed the beach ran into a rough wall of coral, full of caves and firing holes. It stopped the 3rd Battalion, 1st Marines for most of the day and separated Capt. Hunt's company from the rest."] },
    ditch: { name: "Antitank ditch", side: "jp", sub: "Behind the Orange beaches",
      facts: [["Purpose", "a gap too wide and deep for a tank to cross"], ["Turned into", "a U.S. covered road and command post"]],
      text: ["An obstacle works only if someone is watching and shooting at it. The Japanese did not have enough guns aimed into the ditch, so Marines used it to move safely, treat the wounded and set up headquarters. It was not perfectly safe: mortar shells hit two command posts there."] },
    blockhouse: { name: "Concrete blockhouse", side: "jp", sub: "A large bunker near the airfield",
      facts: [["Walls", "about 4 feet of reinforced concrete"], ["Destroyed by", "battleship shells and explosives placed by hand"]],
      text: ["Ships had reported this kind of bunker as destroyed. When Marines reached it two days later, one report said it did not have \"a mark on it.\" It was linked to a dozen smaller pillboxes that protected it from every side."] },
    airfield: { name: "The airfield & the tank attack", side: "jp", sub: "Flat, open ground",
      facts: [["D-Day, about 4:50 p.m.", "13 to 17 light tanks attack with infantry"], ["Day 2", "Marines cross it under fire"]],
      text: ["The open airfield was dangerous for both sides. On Day 1 the Japanese attacked across it and lost their tanks. On Day 2 the Marines ran across it with shells falling around them."] },
    guns: { name: "Guns in the ridges", side: "jp", sub: "Watching everything from above",
      facts: [["Distance", "from less than a mile to about two miles from the beaches"], ["Aimed", "in advance, at the reef, beach and airfield"]],
      text: ["This was the heart of the defense. Mortars and artillery in the Umurbrogol could hit any place in the drawing. The beach was not safe until the ridges were taken."] },

    // ---------- the Point
    casemate: { name: "47 mm gun in a casemate", side: "jp", sub: "A concrete room built into the coral",
      facts: [["Weapon", "a fast-firing antitank and antiboat gun"], ["Opening", "faced along the beach, not out to sea"], ["Destroyed by", "a smoke grenade, then a rifle grenade that hit the gun"]],
      text: ["From the sea, this just looked like rock. The gun fired from the side into the tractors coming to White and Orange beaches.", "Marines crept down on it from above. Lt. William Willis dropped a smoke grenade in front of the opening to blind the crew. Then Cpl. Anderson fired a rifle grenade inside. It hit the gun and set off an explosion."] },
    enfilade: { name: "Enfilade: fire from the side", side: "jp", sub: "The dashed red lines",
      facts: [["From the front", "a bullet that misses one man usually misses everyone"], ["From the side", "a bullet that misses one man may hit the next in line"]],
      text: ["Landing waves come ashore in long rows, side by side. A gun at the end of the beach can fire down the whole row. The Japanese put guns at both ends: the Point in the north and small islands in the south.", "This is why taking the flank (the end of the line) mattered so much."] },
    knob: { name: "The coral knob", side: "nt", sub: "Rough, sharp and 30 feet high",
      facts: [["Surface", "pinnacles, cracks and boulders"], ["Digging in", "impossible; Marines piled up loose rock for cover"]],
      text: ["The Point was a mass of ancient coral. It cut hands, knees and boots. When a shell exploded on it, pieces of rock flew like shrapnel."] },
    pits: { name: "Rifle pits & machine-gun nests", side: "jp", sub: "Protecting the big gun",
      facts: [["Built by", "blasting holes in the coral and covering them with rock and concrete"]],
      text: ["Every important gun had smaller positions around it, so that no one could walk up to it. Hunt's men had to clear these first, one at a time."] },
    assault: { name: "Company K attacks from behind", side: "us", sub: "Capt. George Hunt, 3rd Battalion, 1st Marines",
      facts: [["Company size", "235 men at the start"], ["Time", "about two hours"], ["Result", "the Point captured by mid-morning"]],
      text: ["Hunt's men had practiced this attack before the invasion. Instead of climbing up from the beach in front of the guns, they went inland and came at the Point from the landward side, where the big guns could not aim."] },
    wall: { name: "The Marines' stone wall", side: "us", sub: "About 30 hours almost surrounded",
      facts: [["Fewest defenders", "18 men at one time on the first night"], ["Help arrived", "Company B on September 16"], ["Japanese dead around the Point", "about 500"]],
      text: ["After the Marines captured the Point, the Japanese attacked it four times. The Marines stacked coral and logs into low walls and used a captured heavy machine gun. Hand grenades and mortars from offshore and the beach helped stop the attacks."] },
    supply: { name: "Supply by sea", side: "us", sub: "A tractor brings water, grenades and radios",
      facts: [["Brought in", "ammunition, grenades, water, food and radio batteries"], ["Took out", "the wounded"]],
      text: ["Japanese troops had cut the company off by land. An LVT came around by water, so the defenders could be resupplied and the wounded taken to a ship."] },
    gap: { name: "The gap", side: "nt", sub: "Between Company K and the rest of the battalion",
      facts: [["Cause", "heavy losses, and the coral ridge that stopped the other companies"], ["Closed", "September 16"]],
      text: ["A hole in a battle line is dangerous. The Japanese found this one and moved in to attack the Point from behind and threaten the beach. Closing it took all the reserves the 1st Marines had."] },
    beachline: { name: "The landing beaches", side: "us", sub: "White and Orange, stretching south",
      facts: [["Length", "about 2,200 yards for all five beaches"]],
      text: ["Seen from the Point, the beaches curve away in almost a straight line. Every tractor on the reef was a target from the side."] },

    // ---------- inside a ridge
    cavegun: { name: "Artillery cave", side: "jp", sub: "Rolled out to fire, rolled back to hide",
      facts: [["Protection", "many feet of solid coral"], ["Extra", "sliding steel doors at some caves"]],
      text: ["Crews could fire a few shots, pull the gun back and close the door before anyone found the flash. From here they could hit the airfield and beaches.", "The best answer was a tank or big gun firing straight into the opening at close range, if one could get there."] },
    lookout: { name: "Observation post", side: "jp", sub: "The eyes of the defense",
      facts: [["View", "beaches, reef, airfield and roads"], ["Contact", "telephone wire and runners"]],
      text: ["Hidden observers told mortars and guns where to aim. As long as the Japanese held high ground, nothing moved in the open without being seen."] },
    tunnel: { name: "Caves & tunnels", side: "jp", sub: "About 500 caves on the island",
      facts: [["Types", "natural caves made larger, and tunnels dug by hand and with explosives"], ["Largest", "in the north, dug by navy construction units that included miners"], ["Exits", "several, at different levels"]],
      text: ["Closing one entrance did not end the fight, because there was usually another. Bends and side rooms protected men from blasts and flames.", "Marines often reported a cave as destroyed, then were shot at from it the next day."] },
    quarters: { name: "Living space & aid station", side: "jp", sub: "Ready for months underground",
      facts: [["Inside", "beds, kitchens, storerooms, and sometimes electric light"], ["Water", "from cave seeps and rain"]],
      text: ["Life underground was hot, crowded and dark. Food, water and medicine slowly ran out. By November many of the last defenders were wounded or sick. Most knew they would not go home."] },
    hq: { name: "Nakagawa's headquarters", side: "jp", sub: "In the center of the last pocket",
      facts: [["Entrance", "through a deep shaft and side tunnels"], ["Contact with Koror", "by a cable under the sea"], ["Last message", "November 24, 1944"]],
      text: ["Col. Nakagawa controlled the battle from deep inside the ridge. Even in the last week he could still report to his superiors, who told the Japanese public about the defense of Peleliu."] },
    bigmortar: { name: "Heavy mortar behind the ridge", side: "jp", sub: "141 mm and 150 mm types",
      facts: [["Position", "on the reverse slope, the side facing away from the enemy"], ["Path", "up over the ridge and steeply down"]],
      text: ["Shells from ships fly fairly flat and hit the front of a hill. A mortar behind the hill is almost impossible for them to reach."] },
    firing: { name: "Protecting fire", side: "jp", sub: "Every cave covers another",
      facts: [["Idea", "called mutual support"], ["Effect", "attack one cave and three others shoot at you"]],
      text: ["This was the key to the defense. Marines who climbed one ridge found themselves in the middle of a circle of guns. It is why single attacks failed, and why the slow method of taking one ridge at a time from the edge worked better."] },
    valley: { name: "Sheer-sided valley", side: "nt", sub: "Names like Death Valley, the Horseshoe and Wildcat Bowl",
      facts: [["Walls", "cliffs up to 100 feet or more"], ["Floor", "boulders, holes and mud"]],
      text: ["Tanks could enter some of these valleys but could not climb out of them. Infantry who followed were shot at from both walls. When the tanks ran low on ammunition and left, the infantry had to leave too."] },
    marines_r: { name: "Marines on a bare ridge", side: "us", sub: "No soil to dig, no shade, no way back",
      facts: [["Heat", "up to 115 °F"], ["Cover", "loose coral, or a poncho against the sun"]],
      text: ["Holding a hilltop was often harder than taking it. Capt. Pope's company held Hill 100 through the night of September 19, but had to give it up in the morning because higher ground looked down on it."] },
    flame: { name: "Long-range flamethrower", side: "us", sub: "Mounted on an LVT, and later fed by a pipeline",
      facts: [["Range", "up to about 150 yards from a vehicle"], ["New at Peleliu", "a large Navy flamethrower mounted on tractors"], ["In November", "a fuel pipeline from the road up to the ridges"]],
      text: ["Fire could reach around corners in a cave where bullets could not. It was a terrible weapon, and it shows how brutal the fighting was. Commanders saw it as a way to save their own men's lives."] },
    dozer: { name: "Armored bulldozer", side: "us", sub: "Roads first, then tanks",
      facts: [["Job", "build ramps for tanks and seal cave mouths"]],
      text: ["In October the attackers changed their approach. Bulldozers cut paths so that tanks and flamethrowers could reach places infantry had been attacking alone."] },
    sandbags: { name: "Moving sandbag wall", side: "us", sub: "The Army's answer to solid coral",
      facts: [["Used by", "81st Infantry Division, October–November"], ["How", "lie flat, push the bag ahead with a stick or rifle, repeat"]],
      text: ["Soldiers carried sand up from the beach because there was no dirt on the ridges. It was slow, but far fewer men were lost than in the first week's charges."] },
    corsair: { name: "Marine Corsair", side: "us", sub: "The shortest bombing run of the war",
      facts: [["Distance", "about 1,000 yards from runway to target"], ["Flying time", "as little as 15 seconds"], ["Weapon", "bombs and napalm"]],
      text: ["Pilots took off from the captured airfield, dropped their bombs and landed without raising their wheels. The napalm burned off the plants that hid the cave mouths."] },
  };
  const ORDER = {
    beach: ["ships", "boats", "seamines", "udt", "reef", "obstacles", "lvt", "wire", "hornmines", "beachbombs", "marines", "pillbox", "coralridge", "ditch", "blockhouse", "airfield", "guns"],
    point: ["casemate", "enfilade", "knob", "pits", "beachline", "assault", "wall", "gap", "supply"],
    caves: ["marines_r", "sandbags", "flame", "dozer", "valley", "firing", "cavegun", "lookout", "tunnel", "quarters", "hq", "bigmortar", "corsair"],
  };

  // ------------------------------------------------------------------ helpers
  function figure(g, x, footY, cls) { // a simple standing soldier
    el("circle", { cx: x, cy: footY - 34, r: 3.4, class: cls + "-head" }, g);
    el("path", { d: `M${x - 4.5} ${footY - 35.5} q4.5 -5.5 9 0`, class: cls + "-helmet" }, g);
    el("path", { d: `M${x} ${footY - 30} L${x + 1} ${footY - 15} M${x + 1} ${footY - 15} L${x - 4} ${footY} M${x + 1} ${footY - 15} L${x + 5} ${footY} M${x} ${footY - 26} L${x + 8} ${footY - 24}`, class: cls }, g);
    el("path", { d: `M${x + 3} ${footY - 21} L${x + 14} ${footY - 28}`, class: cls + "-rifle" }, g);
  }
  function makeItem(svg, pick) {
    const g = el("g", {}, svg);
    return (id, lx, ly, anchor, build, leader, short, behind) => {
      const grp = el("g", { class: "o-item", tabindex: 0, role: "button", "aria-label": DEF[id].name, "data-id": id }, g);
      if (leader) for (const [x1, y1] of leader) el("path", { d: `M${lx + (anchor === "end" ? -30 : 0)} ${ly + 4} L${x1} ${y1}`, class: "o-leader" }, grp);
      build(grp);
      el("text", { x: lx, y: ly, "text-anchor": anchor || "middle", class: "o-label", text: short || DEF[id].name.replace(/ \(.*\)$/, "") }, grp);
      if (behind) g.insertBefore(grp, g.firstChild);
      grp.addEventListener("click", (ev) => { ev.stopPropagation(); pick(id); });
      grp.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(id); } });
      return grp;
    };
  }
  function burst(g, x, y, r) {
    let d = "";
    for (let i = 0; i < 9; i++) { const a = -Math.PI + (Math.PI * i) / 8, k = i % 2 ? r * 0.55 : r; d += (i ? "L" : "M") + (x + Math.cos(a) * k).toFixed(1) + " " + (y + Math.sin(a) * k).toFixed(1); }
    el("path", { d: d + "Z", class: "o-burst" }, g);
  }
  function lvt(g, x, y, k) { // amphibian tractor; x = middle, y = bottom of the tracks
    const b = el("g", { transform: `translate(${x} ${y}) scale(${k || 1})` }, g);
    el("path", { d: "M-46 0 L40 0 L54 -18 L50 -32 L-50 -32 L-54 -14 Z", class: "o-lvt" }, b);
    for (let i = 0; i < 6; i++) el("circle", { cx: -38 + i * 15, cy: -4, r: 4.5, class: "o-wheel" }, b);
    for (let i = 0; i < 4; i++) el("circle", { cx: -28 + i * 17, cy: -36, r: 4, class: "o-helmet" }, b);
    return b;
  }
  const pathOf = (pts) => "M" + pts.map((p) => p.join(" ")).join("L");
  const lerpY = (pts, x) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); } return pts[pts.length - 1][1]; };

  // ------------------------------------------------------------------ the reef and landing beach
  const SEA = 350, REEF = 374;
  const GROUND = [[0, 478], [120, 474], [190, 440], [232, REEF], [600, REEF], [650, 346], [690, 334], [742, 332], [752, 306], [775, 292], [800, 300], [812, 328], [1080, 326], [1150, 318], [1172, 264], [1195, 224], [1232, 196], [1262, 210], [1300, 190]];
  function drawBeach(svg, pick) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", "0 80 1300 410");
    el("rect", { x: 0, y: 0, width: 1300, height: 500, class: "o-sky" }, svg);
    el("text", { x: 14, y: 100, class: "o-head", text: "◀ WEST: the ocean" }, svg);
    el("text", { x: 1286, y: 100, class: "o-head", "text-anchor": "end", text: "EAST: inland ▶" }, svg);
    el("rect", { x: 0, y: SEA, width: 646, height: 150, class: "o-water" }, svg);
    el("path", { class: "o-surface", d: `M0 ${SEA} ` + "q12 -4 24 0 ".repeat(26) }, svg);
    el("path", { class: "o-reef", d: pathOf(GROUND.slice(0, 5)) + "L620 500 L0 500 Z" }, svg);
    el("path", { class: "o-sand", d: pathOf(GROUND.slice(4, 8)) + "L742 500 L600 500 Z" }, svg);
    el("path", { class: "o-coral", d: pathOf(GROUND.slice(7)) + "L1300 500 L742 500 Z" }, svg);
    el("path", { class: "o-grass", d: "M812 328 L1080 326 L1150 318 L1150 324 L1080 332 L812 334 Z" }, svg);
    el("path", { d: "M244 396 H588", class: "o-dim", "marker-start": "url(#o-arr)", "marker-end": "url(#o-arr)" }, svg);
    el("text", { x: 416, y: 412, "text-anchor": "middle", class: "o-note", text: "reef: 600–700 yards (much shorter here)" }, svg);
    const mk = el("marker", { id: "o-arr", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, el("defs", {}, svg));
    el("path", { d: "M0 0 L10 5 L0 10 Z", class: "o-arrhead" }, mk);
    el("text", { x: 1290, y: 480, "text-anchor": "end", class: "o-note", text: "Schematic. Heights exaggerated; not to scale." }, svg);

    const item = makeItem(svg, pick);
    item("ships", 78, 300, "middle", (g) => {
      el("path", { d: "M14 350 L6 336 L118 336 L108 350 Z M40 336 V326 H54 V314 H66 V326 H84 V336 Z M88 336 V329 H102 V336 Z M20 336 V329 H34 V336 Z", class: "o-ship" }, g);
      el("path", { d: "M96 331 L118 326 M30 331 L46 327", class: "o-barrel thin" }, g);
      el("rect", { x: 2, y: 306, width: 122, height: 46, class: "o-hit" }, g);
    }, null, "Bombardment ships");
    const naval = el("g", {}); svg.insertBefore(naval, svg.lastChild);
    for (const [x, h] of [[700, 130], [850, 116], [1010, 96]]) el("path", { d: `M112 324 Q${(112 + x) / 2} ${h} ${x} ${lerpY(GROUND, x) - 6}`, class: "o-shellpath" }, naval);
    item("seamines", 96, 448, "middle", (g) => {
      for (const [x, y] of [[156, 412], [184, 398], [208, 386]]) {
        el("path", { d: `M${x} ${y} l0 ${lerpY(GROUND, x) - y}`, class: "o-post" }, g);
        el("ellipse", { cx: x, cy: y, rx: 5.5, ry: 11, class: "o-mine" }, g);
      }
      el("path", { d: "M156 424 Q300 470 700 440 L742 345", class: "o-wire faintwire" }, g);
    }, [[150, 416]], "Offshore mines");
    const boatG = item("boats", 176, 236, "middle", (g) => {
      el("path", { d: "M138 356 L212 356 L222 332 L136 332 Z", class: "o-boat" }, g);
      el("path", { d: "M212 356 L222 332 L226 332 L218 356 Z", class: "o-ramp" }, g);
      for (let i = 0; i < 4; i++) el("circle", { cx: 152 + i * 15, cy: 329, r: 4, class: "o-helmet" }, g);
    }, [[176, 322]], "Boats at transfer line");
    item("reef", 416, 438, "middle", (g) => el("rect", { x: 235, y: REEF, width: 360, height: 70, class: "o-hit" }, g), null, "Coral reef");
    const udtG = item("udt", 300, 262, "middle", (g) => {
      for (const x of [292, 372, 446]) {
        el("circle", { cx: x, cy: 353, r: 4.5, class: "o-person-head" }, g);
        el("path", { d: `M${x - 4} 356 l-22 5 M${x - 2} 358 l8 6`, class: "o-person" }, g);
      }
    }, [[294, 344], [370, 346]], "Navy swimmers");
    const obsG = item("obstacles", 432, 222, "middle", (g) => {
      for (const x of [318, 356, 394, 470, 508]) el("path", { d: `M${x - 12} ${REEF} L${x + 7} ${REEF - 34} M${x + 10} ${REEF} L${x - 5} ${REEF - 28} M${x - 9} ${REEF - 9} H${x + 9}`, class: "o-rail" }, g);
      for (const x of [336, 414, 489]) el("rect", { x, y: REEF - 30, width: 6, height: 30, rx: 2, class: "o-logs" }, g);
      el("path", { d: "M325 340 Q336 352 356 346 T394 344 T440 346 T470 344 T508 344", class: "o-wire" }, g);
      el("rect", { x: 302, y: 330, width: 224, height: 44, class: "o-hit" }, g);
    }, [[394, 338], [474, 338]], "Rail & log obstacles");
    const cleared = el("text", { x: 416, y: 330, "text-anchor": "middle", class: "o-tiny strong", text: "obstacles cleared" }, svg);
    const lvtG = item("lvt", 330, 188, "middle", (g) => { lvt(g, 300, REEF, 0.86); lvt(g, 452, REEF, 0.86); g._burn = el("g", {}, g); burst(g._burn, 452, 356, 26); el("path", { d: "M452 338 q-14 -18 4 -34 q14 -18 -2 -40", class: "o-smoke" }, g._burn); }, [[304, 336]], "LVT amphibian tractors");
    item("wire", 546, 300, "middle", (g) => {
      for (const x of [534, 554, 574]) el("path", { d: `M${x} ${REEF} V${REEF - 27}`, class: "o-post" }, g);
      el("path", { d: `M532 ${REEF - 23} q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 M532 ${REEF - 11} q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0`, class: "o-wire" }, g);
    }, [[554, 344]]);
    item("hornmines", 588, 258, "middle", (g) => {
      for (const x of [604, 622]) { const y = lerpY(GROUND, x) + 2; el("path", { d: `M${x - 8} ${y} Q${x} ${y - 13} ${x + 8} ${y} Z`, class: "o-mine" }, g); el("path", { d: `M${x - 3} ${y - 7} l-3 -6 M${x + 3} ${y - 7} l3 -6`, class: "o-horn" }, g); }
    }, [[606, 356]]);
    item("beachbombs", 660, 402, "middle", (g) => {
      for (const x of [646, 672, 700, 727]) { const y = lerpY(GROUND, x) + 3; el("path", { d: `M${x} ${y} l5 7 v14 l-3 6 h-4 l-3 -6 v-14 Z`, class: "o-mine" }, g); }
    }, [[672, 366]], "Buried bombs");
    const men = [];
    const menG = item("marines", 662, 212, "middle", (g) => {
      for (const x of [634, 656, 676, 696, 716, 846, 868, 948, 966]) { const m = el("g", {}, g); figure(m, x, lerpY(GROUND, x) + (x > 930 && x < 980 ? 26 : 1), "o-person"); men.push(m); }
      el("rect", { x: 624, y: 286, width: 104, height: 50, class: "o-hit" }, g);
    }, [[692, 294]], "Marines");
    item("pillbox", 716, 168, "middle", (g) => {
      el("path", { d: "M700 335 Q712 306 736 306 L744 306 L744 333 Z", class: "o-sandmound" }, g);
      el("rect", { x: 712, y: 313, width: 30, height: 18, class: "o-concrete" }, g);
      el("rect", { x: 712, y: 318, width: 10, height: 4, class: "o-slit" }, g);
      el("path", { d: "M744 333 l3 -22 h10 l3 20", class: "o-dark" }, g);
    }, [[728, 306]], "Pillbox & trench");
    item("coralridge", 800, 246, "middle", (g) => {
      el("path", { d: "M744 333 L752 306 L775 292 L800 300 L812 328 Z", class: "o-coralknob" }, g);
      el("path", { d: "M758 322 L762 308 L782 306 L786 322 Z", class: "o-dark" }, g);
      el("path", { d: "M770 314 L748 311", class: "o-barrel thin" }, g);
    }, [[782, 294]], "Unmapped coral ridge");
    item("ditch", 918, 402, "middle", (g) => {
      el("path", { d: "M922 327 L934 356 L978 356 L990 326 Z", class: "o-dark" }, g);
      el("path", { d: "M922 327 l-14 -6 l-10 6 Z", class: "o-sandmound" }, g);
    }, [[944, 356]]);
    item("blockhouse", 1010, 210, "middle", (g0) => {
      const g = el("g", { transform: "translate(80 -4)" }, g0);
      el("path", { d: "M1000 326 L1004 286 L1064 286 L1068 323 Z", class: "o-concrete" }, g);
      el("rect", { x: 1011, y: 294, width: 46, height: 26, class: "o-dark" }, g);
      el("rect", { x: 1000, y: 298, width: 13, height: 6, class: "o-slit" }, g);
      el("path", { d: "M1024 303 L990 299", class: "o-barrel thin" }, g);
      figure(g, 1042, 320, "o-jperson");
    }, [[1090, 284]]);
    const tankG = item("airfield", 1056, 402, "middle", (g) => {
      el("path", { d: "M996 324 H1078 V332 H996 Z", class: "o-runway" }, g);
      el("rect", { x: 992, y: 298, width: 90, height: 40, class: "o-hit" }, g);
      g._t = el("g", {}, g);
      for (const x of [990, 1034]) { const t = el("g", { transform: `translate(${x - 10} 62) scale(.8)` }, g._t); el("path", { d: "M20 330 L14 318 L22 310 L58 310 L64 320 L58 330 Z M30 310 L33 300 L50 300 L52 310 Z", class: "o-tankbody" }, t); el("path", { d: "M34 305 L12 303", class: "o-barrel thin" }, t); for (let i = 0; i < 4; i++) el("circle", { cx: 26 + i * 9, cy: 327, r: 4, class: "o-wheel" }, t); }
    }, [[1040, 332]], "Airfield & tank attack");
    const gunG = item("guns", 1188, 160, "middle", (g) => {
      for (const [x, y] of [[1190, 250], [1228, 216]]) { el("path", { d: `M${x - 8} ${y + 14} L${x - 6} ${y - 4} L${x + 16} ${y - 8} L${x + 20} ${y + 12} Z`, class: "o-dark" }, g); el("path", { d: `M${x + 8} ${y + 3} L${x - 16} ${y - 2}`, class: "o-barrel" }, g); }
      el("rect", { x: 1140, y: 192, width: 120, height: 86, class: "o-hit" }, g);
      g._f = el("g", {}, g);
      for (const [gx, gy, x] of [[1174, 248, 452], [1174, 248, 640], [1212, 214, 560], [1212, 214, 852]]) el("path", { d: `M${gx} ${gy} Q${(gx + x) / 2} ${gy - 130} ${x} ${Math.min(SEA, lerpY(GROUND, x)) - 6}`, class: "o-fire" }, g._f);
      for (const [x, r] of [[560, 20], [640, 20], [852, 20]]) burst(g._f, x, Math.min(SEA, lerpY(GROUND, x)) + 2, r);
    }, [[1222, 208]], "Guns in the ridges", true);

    const show = (e, on) => { e.style.display = on ? "" : "none"; };
    // scenes: 0 = obstacles in place, 1 = swimmers clear them, 2 = the landing, 3 = under fire, 4 = tank attack
    function setScene(n) {
      show(udtG, n === 1);
      obsG.classList.toggle("o-faint", n >= 1); show(cleared, n >= 1 && n < 2);
      show(boatG, n >= 2); show(lvtG, n >= 2); show(lvtG._burn, n === 3); show(menG, n >= 2);
      men.forEach((m, i) => show(m, n === 2 ? i < 4 : n === 3 ? i < 9 && i !== 5 : i > 2));
      show(naval, n === 1 || n === 2); show(gunG._f, n >= 3); show(tankG._t, n === 4);
    }
    return { setScene };
  }

  // ------------------------------------------------------------------ the Point, seen from the sea
  function drawPoint(svg, pick) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", "0 80 1300 410");
    el("rect", { x: 0, y: 0, width: 1300, height: 500, class: "o-sky" }, svg);
    el("text", { x: 14, y: 100, class: "o-head", text: "◀ NORTH" }, svg);
    el("text", { x: 1286, y: 100, class: "o-head", "text-anchor": "end", text: "SOUTH: White and Orange beaches ▶" }, svg);
    el("path", { d: "M0 300 Q120 270 240 290 T560 300 T900 296 T1300 304 L1300 380 L0 380 Z", class: "o-far" }, svg); // tree line
    el("path", { d: "M430 356 L620 338 L1300 338 L1300 392 L430 392 Z", class: "o-sand" }, svg);
    el("rect", { x: 0, y: 386, width: 1300, height: 110, class: "o-water" }, svg);
    el("path", { class: "o-surface", d: "M0 386 " + "q12 -4 24 0 ".repeat(55) }, svg);
    el("text", { x: 14, y: 480, class: "o-note lt", text: "You are on the reef, looking east at the shore. Schematic; not to scale." }, svg);
    const item = makeItem(svg, pick);
    item("knob", 150, 168, "middle", (g) => {
      el("path", { d: "M70 396 L84 330 L104 318 L112 268 L136 262 L150 232 L172 246 L190 214 L222 224 L240 200 L276 212 L300 204 L322 232 L352 228 L366 262 L394 268 L404 306 L430 318 L446 396 Z", class: "o-coralknob" }, g);
      el("path", { d: "M112 268 L130 330 L118 390 M190 214 L196 280 L176 340 L188 392 M276 212 L268 258 M352 228 L350 252 M404 306 L396 392", class: "o-crack" }, g);
      el("path", { d: "M58 392 V204 M52 204 H64 M52 392 H64", class: "o-dim" }, g);
      el("text", { x: 50, y: 300, "text-anchor": "end", class: "o-tiny", text: "30 ft" }, g);
    }, [[180, 226]]);
    item("enfilade", 700, 236, "middle", (g) => {
      for (const [x, y] of [[640, 396], [860, 392], [1090, 390], [1280, 386]]) el("path", { d: `M398 330 L${x} ${y - 18}`, class: "o-fire" }, g);
      el("path", { d: "M398 326 L1280 350 L1280 380 L398 340 Z", class: "o-hit" }, g);
    }, [[720, 340]], "Enfilade: fire from the side");
    item("casemate", 486, 160, "middle", (g) => {
      el("path", { d: "M300 352 L306 304 L394 304 L404 352 Z", class: "o-concrete" }, g);
      el("rect", { x: 318, y: 314, width: 82, height: 30, class: "o-dark" }, g);
      el("path", { d: "M352 328 L424 331", class: "o-barrel" }, g);
      el("path", { d: "M352 316 L358 340", class: "o-door" }, g);
      figure(g, 334, 344, "o-jperson");
      el("text", { x: 350, y: 366, "text-anchor": "middle", class: "o-tiny lt", text: "cutaway" }, g);
    }, [[372, 304]], "47 mm gun in concrete");
    item("pits", 226, 440, "middle", (g) => {
      for (const [x, y] of [[140, 350], [222, 322], [254, 370]]) { el("path", { d: `M${x - 16} ${y + 8} L${x - 12} ${y - 8} L${x + 14} ${y - 10} L${x + 18} ${y + 8} Z`, class: "o-dark" }, g); el("path", { d: `M${x} ${y - 1} L${x - 22} ${y + 1}`, class: "o-barrel thin" }, g); }
    }, [[222, 332], [254, 380]], "Rifle pits & machine guns");
    item("wall", 256, 130, "middle", (g) => {
      for (const [x, y] of [[236, 200], [248, 197], [262, 200], [276, 203], [290, 201], [304, 204], [242, 190], [256, 188], [270, 192], [284, 192], [298, 194]]) el("circle", { cx: x, cy: y, r: 7, class: "o-boulder" }, g);
      figure(g, 214, 222, "o-person"); figure(g, 326, 232, "o-person"); figure(g, 340, 229, "o-person");
    }, [[262, 182]], "The Marines' stone wall");
    item("assault", 480, 214, "middle", (g) => {
      for (const [x, y] of [[372, 262], [392, 268], [418, 312], [446, 354]]) figure(g, x, y + 1, "o-person");
      el("path", { d: "M560 326 Q500 290 420 262", class: "battle-arrow", style: "stroke:var(--s-us)", "marker-end": "url(#o-us)" }, g);
      const mk = el("marker", { id: "o-us", viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto" }, el("defs", {}, g));
      el("path", { d: "M0 0 L10 5 L0 10 Z", style: "fill:var(--s-us)" }, mk);
    }, [[388, 232]], "Attack from behind");
    item("gap", 560, 300, "middle", (g) => {
      el("path", { d: "M480 352 H640 M480 346 V358 M640 346 V358", class: "o-dim" }, g);
      el("rect", { x: 476, y: 312, width: 168, height: 50, class: "o-hit" }, g);
      figure(g, 566, 344, "o-jperson"); figure(g, 590, 342, "o-jperson");
    });
    item("supply", 520, 462, "middle", (g) => { lvt(g, 520, 434, 0.95); el("path", { d: "M470 420 Q450 412 440 398", class: "o-shellpath" }, g); }, null, "Supply by sea");
    item("beachline", 1010, 300, "middle", (g) => {
      for (const [x, y, k] of [[720, 424, 0.95], [880, 416, 0.8], [1010, 408, 0.66], [1120, 402, 0.54], [1210, 398, 0.44], [1280, 395, 0.36]]) lvt(g, x, y, k);
      for (const x of [780, 830, 940, 1060]) figure(g, x, 360, "o-person");
      burst(g, 884, 392, 20);
    }, null, "Landing beaches");
    return {};
  }

  // ------------------------------------------------------------------ a fortified ridge, cut open
  const HILL = [[-170, 374], [0, 372], [200, 368], [262, 352], [290, 250], [318, 214], [372, 206], [396, 236], [410, 350], [424, 372], [540, 374], [556, 352], [572, 236], [604, 190], [664, 160], [742, 150], [806, 166], [866, 214], [930, 262], [1000, 330], [1080, 362], [1300, 368]];
  function drawCaves(svg, pick) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", "-170 60 1470 450");
    el("rect", { x: -170, y: 0, width: 1470, height: 520, class: "o-sky" }, svg);
    el("text", { x: -156, y: 82, class: "o-head", text: "◀ the Americans' side" }, svg);
    el("text", { x: 1286, y: 82, class: "o-head", "text-anchor": "end", text: "the hidden (reverse) slope ▶" }, svg);
    el("path", { class: "o-coral", d: pathOf(HILL) + "L1300 520 L-170 520 Z" }, svg);
    el("path", { class: "o-crack", d: "M320 230 L338 290 L326 350 M620 200 L640 262 M860 226 L842 290 L858 344 M1040 356 L1060 420" }, svg);
    el("text", { x: 1290, y: 500, "text-anchor": "end", class: "o-note lt", text: "Schematic cutaway. Not to scale." }, svg);
    const item = makeItem(svg, pick);
    item("tunnel", 716, 342, "middle", (g) => {
      const T = ["M570 300 L700 300 L860 300 L966 300", "M596 218 L650 250 L650 300 L600 420 L760 420", "M730 166 L730 300 L820 420 L960 420", "M640 300 L556 366"];
      for (const d of T) el("path", { d, class: "o-tunnelwall" }, g);
      for (const d of T) el("path", { d, class: "o-tunnel" }, g);
      let lad = ""; for (let y = 188; y < 290; y += 13) lad += `M725 ${y} h10 `;
      el("path", { d: lad, class: "o-ladder" }, g);
    }, null, "Caves & tunnels");
    item("marines_r", 336, 120, "middle", (g) => {
      for (const [x, y] of [[322, 214], [344, 211], [366, 208]]) figure(g, x, y, "o-person");
      for (const [x, y] of [[332, 211], [354, 208], [378, 209], [385, 215]]) el("circle", { cx: x, cy: y, r: 5, class: "o-boulder" }, g);
      el("rect", { x: 306, y: 166, width: 84, height: 48, class: "o-hit" }, g);
    }, [[344, 170]], "Marines on a bare ridge");
    item("firing", 474, 158, "middle", (g) => {
      for (const d of ["M574 232 L372 192", "M560 300 L400 262", "M560 362 L430 366", "M690 158 Q540 90 372 186"]) el("path", { d, class: "o-fire" }, g);
      el("path", { d: "M574 232 L372 192 L410 340 L556 340 Z", class: "o-hit" }, g);
    }, [[470, 210]], "Protecting fire", true);
    item("valley", 484, 416, "middle", (g) => {
      for (const [x, y, r] of [[440, 368, 8], [460, 370, 6], [520, 368, 9], [532, 372, 6]]) el("circle", { cx: x, cy: y, r, class: "o-boulder" }, g);
      el("rect", { x: 420, y: 360, width: 126, height: 34, class: "o-hit" }, g);
      el("path", { d: "M448 370 L444 358 L454 350 L506 350 L514 359 L508 370 Z M464 350 L468 338 L492 338 L496 350 Z", class: "o-tankbody us" }, g);
      el("path", { d: "M492 344 L522 338", class: "o-barrel" }, g);
    }, null, "Sheer-sided valley");
    item("sandbags", 206, 232, "middle", (g) => {
      for (const [x, y] of [[246, 352], [256, 349], [251, 344]]) el("ellipse", { cx: x, cy: y, rx: 8, ry: 4.5, class: "o-sandmound" }, g);
      el("circle", { cx: 224, cy: 357, r: 4, class: "o-person-head" }, g);
      el("path", { d: "M219 355 q5 -6 10 0", class: "o-person-helmet" }, g);
      el("path", { d: "M219 360 L188 366 L172 364 M222 360 L240 353", class: "o-person" }, g);
    }, [[240, 340]], "Moving sandbag wall");
    item("flame", 90, 262, "middle", (g) => {
      lvt(g, 78, 372, 0.9);
      el("path", { d: "M112 338 L132 332", class: "o-barrel" }, g);
      el("path", { d: "M132 332 Q200 288 282 286 Q210 300 132 332 Z M140 330 Q214 300 284 296 Q210 310 140 330 Z", class: "o-flame" }, g);
      el("path", { d: "M-170 388 Q-20 392 34 372", class: "o-pipe" }, g);
    }, [[84, 330]], "Long-range flamethrower");
    item("dozer", -94, 292, "middle", (g) => {
      const d = el("g", { transform: "translate(-172 24)" }, g);
      el("path", { d: "M40 348 L36 334 L48 324 L96 324 L104 336 L98 348 Z M56 324 L58 304 L84 304 L86 324 Z", class: "o-tankbody us" }, d);
      el("path", { d: "M112 314 Q122 332 112 350", class: "o-door" }, d);
      el("path", { d: "M98 338 L114 338", class: "o-barrel thin" }, d);
      el("path", { d: "M20 347 H140 L150 355 H10 Z", class: "o-sandmound" }, d);
    }, [[-94, 326]], "Armored bulldozer");
    item("cavegun", 556, 124, "middle", (g0) => {
      const g = el("g", { transform: "translate(12 4)" }, g0);
      el("path", { d: "M566 262 L576 218 L632 212 L640 248 L586 266 Z", class: "o-dark" }, g);
      el("rect", { x: 592, y: 226, width: 26, height: 12, class: "o-steelfill" }, g);
      el("circle", { cx: 606, cy: 244, r: 7, class: "o-wheel" }, g);
      el("path", { d: "M594 232 L548 236", class: "o-barrel" }, g);
      el("path", { d: "M572 214 L566 196", class: "o-door" }, g);
    }, [[596, 214]]);
    item("lookout", 700, 104, "middle", (g) => {
      el("rect", { x: 710, y: 138, width: 40, height: 24, rx: 3, class: "o-boulder" }, g);
      el("rect", { x: 708, y: 145, width: 22, height: 5, class: "o-slit" }, g);
      figure(g, 736, 166, "o-jperson");
    }, [[724, 136]]);
    item("quarters", 640, 484, "middle", (g) => {
      el("rect", { x: 556, y: 398, width: 150, height: 48, rx: 5, class: "o-room" }, g);
      for (const x of [566, 606]) { el("rect", { x, y: 428, width: 34, height: 5, class: "o-logs" }, g); el("rect", { x, y: 414, width: 34, height: 5, class: "o-logs" }, g); }
      el("path", { d: "M654 444 V424 H672 V444 M676 444 V430 H694 V444", class: "o-boat" }, g);
      figure(g, 648, 444, "o-jperson");
    });
    item("hq", 880, 484, "middle", (g) => {
      el("rect", { x: 806, y: 392, width: 150, height: 58, rx: 4, class: "o-room" }, g);
      el("rect", { x: 836, y: 428, width: 50, height: 5, class: "o-logs" }, g);
      el("rect", { x: 916, y: 420, width: 22, height: 16, class: "o-steelfill" }, g);
      figure(g, 826, 448, "o-jperson"); figure(g, 900, 448, "o-jperson");
      el("path", { d: "M938 428 Q1080 440 1300 436", class: "o-wire" }, g);
      el("text", { x: 1150, y: 430, "text-anchor": "middle", class: "o-tiny lt", text: "cable to Koror" }, g);
    }, null, "Nakagawa's headquarters");
    item("bigmortar", 1080, 236, "middle", (g) => {
      el("path", { d: "M1010 338 L1018 368 L1066 372 L1076 361 Z", class: "o-dark" }, g);
      el("path", { d: "M1050 368 L1034 330 M1038 368 L1046 350", class: "o-barrel" }, g);
      figure(g, 1064, 370, "o-jperson");
      el("path", { d: "M1032 326 Q880 60 640 84 Q420 104 250 300", class: "o-shellpath jp" }, g);
    }, [[1050, 326]], "Mortar behind the ridge", true);
    item("corsair", 960, 116, "middle", (g) => {
      el("path", { d: "M900 152 L960 148 L980 152 L960 158 L900 158 Z M934 150 L944 168 L956 160 L950 150 Z M902 152 L896 138 L906 138 L914 152 Z", class: "o-ship" }, g);
      el("path", { d: "M982 144 V162", class: "o-barrel thin" }, g);
      el("rect", { x: 888, y: 132, width: 104, height: 42, class: "o-hit" }, g);
    }, null, "Marine Corsair");
    return {};
  }

  return { DEF, ORDER, drawBeach, drawPoint, drawCaves };
})();
