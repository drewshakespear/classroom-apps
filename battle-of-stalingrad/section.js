// The Battle of Stalingrad: side-view drawings (schematic, not to scale). West is always on the left.
window.STALINGRAD_SECTION = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] !== undefined && attrs[k] !== null) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  }

  const DEF = {
    // ---- the strongpoint
    attack: { name: "German attack", side: "ge", mode: "day", sub: "Tanks and infantry together", facts: [["Problem", "No cover on the open square"]],
      text: ["To take the house, attackers had to cross the open square. Tanks could fire at the walls, but close to the house they could not raise their guns high enough to hit the upper floors.", "Infantry had to run through mines and machine-gun fire. If they reached the ground floor, the defenders threw grenades down the stairs."] },
    square: { name: "Open square (field of fire)", side: "nt", facts: [["Seen from the house", "About 1 km to the west, north and south"]],
      text: ["Good strongpoints looked out over open ground such as a square or a wide street. This one covered the area then called January 9 Square. Nobody could cross it by day without being seen."] },
    mines: { name: "Mines and barbed wire", side: "su", facts: [["Laid", "At night, by the defenders"]],
      text: ["Mines and wire in front of the house slowed attackers down in the spot where the machine guns were aimed."] },
    atgun: { name: "Anti-tank weapons (ground floor)", side: "su", facts: [["Weapons", "Anti-tank rifles, grenades, small mortars"]],
      text: ["Anti-tank rifles were moved from room to room. After a few shots the crew left before the tank could answer. Tanks were hit where their armor was thin: the sides, the tracks and the top."] },
    mg: { name: "Machine guns", side: "su", facts: [["Placed", "In windows on several sides"]],
      text: ["Machine guns were placed so that their fire crossed in front of the house. Windows were bricked up until only a small slit was left."] },
    upper: { name: "Observers and snipers (upper floors)", side: "su", facts: [["Job", "See, report, and shoot"]],
      text: ["From the top floor the defenders could see far into the German area. They called in artillery from across the Volga and shot at officers and gun crews.", "When shelling began, they ran down to the cellar and came back up when it stopped."] },
    holes: { name: "Holes through the walls", side: "su", facts: [["Purpose", "Move without going outside"]],
      text: ["Defenders broke holes in inner walls and floors, so they could move through the whole building under cover. Attackers used the same trick, which is why fighting often went from room to room and not along the street."] },
    cellar: { name: "The cellar", side: "su", facts: [["Used by", "The garrison and civilians"]],
      text: ["Thick cellar ceilings protected people from shells. Soldiers slept, cooked and treated the wounded here. Civilians who had lived in the house sheltered in the cellar for weeks, including a baby girl born shortly before the fighting."] },
    trench: { name: "Supply trench and the mill", side: "su", facts: [["Led to", "Gerhardt's Mill and the riverbank"], ["Brought", "Food, water, ammunition"]],
      text: ["A house without supplies would fall in days. The defenders dug a trench to the big mill behind them, where the rest of the battalion was. Messages went by telephone wire and by runner."] },
    storm: { name: "Storm group", side: "su", mode: "night", facts: [["Assault team", "6–8 soldiers with submachine guns and grenades"], ["Behind them", "A second team with heavy weapons, and a reserve"]],
      text: ["At night the Soviets attacked. A small team crawled close, threw grenades through the windows and rushed in. A second team brought machine guns to hold the building before the Germans could strike back.", "Chuikov's rule was to get close, use the dark, and be quick."] },

    // ---- the river
    geguns: { name: "German guns and observers", side: "ge", facts: [["Position", "Hills and tall buildings west of the river"]],
      text: ["From high ground German observers could see the ferries by day and direct artillery at them. This is why Mamayev Kurgan was so important."] },
    front: { name: "Front line in the ruins", side: "su", facts: [["Depth of the Soviet strip", "From a few kilometers down to 200 meters in places"]],
      text: ["By November the 62nd Army held only a few narrow strips along the river. The front line ran through ruins, often with Germans in the next building or on the next floor."] },
    observer: { name: "Artillery observer with radio", side: "su", facts: [["Range", "Calls in guns several kilometers away"]],
      text: ["Observers hid in the ruins close to the enemy. By radio or telephone they told the guns across the river where to fire, sometimes very near their own position."] },
    ravine: { name: "Ravine (balka)", side: "nt", facts: [["Good for", "Moving, storing, hiding"], ["Risk", "The enemy can use it too"]],
      text: ["Steep gullies ran down to the Volga. They gave cover from direct fire, so both sides used them as roads and shelters."] },
    bank: { name: "Headquarters under the bank", side: "su", facts: [["Protection", "Shells from the west pass overhead"]],
      text: ["Tunnels in the steep bank held command posts, kitchens and first-aid stations. Chuikov and his staff worked here, often less than a kilometer from the enemy.", "Mortar shells could still reach it, and when oil tanks above burned, flaming oil ran down the slope."] },
    katyusha: { name: "Katyusha rocket launchers", side: "su", facts: [["Trick", "Back up to the water's edge to raise the rockets"]],
      text: ["The trucks hid at the foot of the bank. To shoot over the high edge they backed up to the water, fired all their rockets in seconds, and drove back into cover."] },
    ferry: { name: "Ferries and small boats", side: "su", facts: [["West", "Fresh troops, ammunition, food"], ["East", "Wounded soldiers and civilians"]],
      text: ["Boats of every kind crossed at night, lit up by flares and fires. Many were sunk. In mid-September whole divisions came across this way.", "In November drifting ice could trap a boat for hours. From mid-December trucks drove over the frozen river, and supply was no longer a problem."] },
    gunboat: { name: "Armored gunboats", side: "su", facts: [["Unit", "Volga Military Flotilla"]],
      text: ["Small armored boats with tank turrets shelled German positions near the river and carried troops when no other boat could cross."] },
    artillery: { name: "Artillery on the east bank", side: "su", facts: [["Number", "More than 300 guns and mortars by late fall"]],
      text: ["The heavy guns stayed on the far bank, out of reach of German tanks and infantry. There was room there, and shells did not have to be carried across the river."] },

    // ---- hugging
    planes: { name: "Ju 87 \"Stuka\" dive-bombers", side: "ge", facts: [["Accuracy", "Good, but not to within a few meters"], ["Safe distance", "Several hundred meters from friendly troops"]],
      text: ["Dive-bombers were the attackers' flying artillery. They opened the way for tanks and infantry in every big assault. But a pilot diving into smoke needed a clear gap between the two sides."] },
    gearty: { name: "German artillery and mortars", side: "ge", facts: [["Same problem", "Shells do not all land in the same place"]],
      text: ["Shells scatter around their target. When the enemy is in the next house, the gunners are as likely to hit their own men."] },
    gegroup: { name: "German infantry", side: "ge", facts: [["Trained for", "Moving fast with tanks and planes"]],
      text: ["German soldiers were used to attacking after bombs and shells had done much of the work. Up close they had to fight with grenades and submachine guns, without that help.", "They learned fast. Later attacks used combat engineers with flamethrowers and explosives."] },
    gap: { name: "The gap between the lines", side: "nt", facts: [["Normal battlefield", "Often several hundred meters"], ["In the ruins", "Sometimes less than 50 meters"]],
      text: ["This gap is the key to the whole idea. If it is wide, planes and guns can be used. If it is almost nothing, they cannot."] },
    sugroup: { name: "Soviet infantry", side: "su", facts: [["Chuikov's order", "Keep the front as close to the enemy as possible"]],
      text: ["Chuikov noticed that the Germans attacked only after air strikes. So he told his troops to move close and stay close, day and night. The price was constant tension, with the enemy sometimes behind the next wall."] },
    sewer: { name: "Sewers and tunnels", side: "su", facts: [["Used for", "Getting behind the enemy"]],
      text: ["Soviet groups used sewers and cellars to come up behind German positions, often in buildings that had been cleared the day before."] },
  };

  const VIEWS = {
    house: { title: "Inside a strongpoint", order: ["attack", "storm", "square", "mines", "atgun", "mg", "upper", "holes", "cellar", "trench"],
      help: "A four-story apartment house turned into a small fortress, based on Pavlov's House. Click any part of the drawing.",
      lead: "The Soviets turned solid buildings into strongpoints. A few dozen soldiers in a good building could hold up a much larger force. Pavlov's House is the most famous example.",
      modeLabel: "Time of day:", modes: [["day", "By day: German attack", "Tanks and infantry try to cross the square. The defenders stay hidden until the attackers are close."], ["night", "By night: Soviet turn", "In the dark, supplies come in through the trench and storm groups go out to attack."]] },
    river: { title: "The river and the lifeline", order: ["geguns", "front", "observer", "ravine", "bank", "katyusha", "ferry", "gunboat", "artillery"],
      help: "A slice from the German positions in the west to the Soviet guns on the far bank of the Volga. Click any part of the drawing.",
      lead: "The 62nd Army stood with its back to a river more than a kilometer wide. The river was a danger, because there was no way to retreat. It was also the only way to stay alive.",
      modeLabel: "When:", modes: [["day", "September, by day", "German planes and guns can see the river. Crossing by day is extremely dangerous."], ["night", "September, by night", "Dozens of boats cross in the dark. Fires and flares light up the water."], ["ice", "December, frozen", "The Volga freezes solid in mid-December. Trucks drive across, and the supply problem is solved."]] },
    hug: { title: "\"Hugging\" the enemy", order: ["planes", "gearty", "gegroup", "gap", "sugroup", "sewer"],
      help: "Why did Chuikov tell his soldiers to stay so close to the Germans? Switch between the two scenes and compare.",
      lead: "Germany's strongest weapons in the city were planes and artillery. Chuikov could not match them, so he found a way to make them hard to use.",
      modeLabel: "Distance between the lines:", modes: [["far", "Far apart", "With a wide gap, planes and guns can hit the Soviet line without danger to the Germans."], ["close", "Close together", "With only a street between the two sides, pilots and gunners would hit their own men. They have to hold their fire."]] },
  };

  // ------------------------------------------------------------------ drawing helpers
  function figure(g, x, footY, cls, flip) { // a standing soldier, facing right (or left with flip)
    const t = el("g", { transform: `translate(${x} ${footY}) scale(${flip ? -0.85 : 0.85} 0.85)` }, g);
    el("circle", { cx: 0, cy: -44, r: 4, class: cls + "-head" }, t);
    el("path", { d: "M-5 -46 q5 -6 10 0", class: cls + "-helmet" }, t);
    el("path", { d: "M0 -40 L0 -20 M0 -20 L-4 0 M0 -20 L4 0 M0 -34 L10 -32 M0 -34 L8 -28", class: cls }, t);
    el("path", { d: "M2 -30 L18 -34", class: "o-rifle" }, t);
  }
  const burst = (g, x, y, r) => {
    let d = "";
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, q = i % 2 ? r * 0.5 : r; d += (i ? "L" : "M") + (x + Math.cos(a) * q).toFixed(1) + " " + (y + Math.sin(a) * q).toFixed(1); }
    el("path", { d: d + "Z", class: "o-burst" }, g);
  };
  function tank(g, x, y, cls, flip) { // tracks at y
    const t = el("g", { transform: `translate(${x} ${y})` + (flip ? " scale(-1 1)" : "") }, g);
    el("rect", { x: -38, y: -17, width: 76, height: 17, rx: 8, class: "o-wheel" }, t);
    el("path", { d: "M-36 -15 L-32 -30 L30 -30 L40 -15 Z", class: cls }, t);
    el("path", { d: "M-18 -30 L-14 -45 L12 -45 L18 -30 Z", class: cls }, t);
    el("path", { d: "M14 -39 L54 -41", class: "o-barrel" }, t);
  }
  function fieldgun(g, x, y, flip, up) {
    const t = el("g", { transform: `translate(${x} ${y})` + (flip ? " scale(-1 1)" : "") }, g);
    el("path", { d: `M-4 -16 L44 ${up || -34}`, class: "o-barrel" }, t);
    el("path", { d: "M0 -12 L-34 0", class: "o-barrel thin" }, t);
    el("path", { d: "M8 -34 L12 -4 L4 -4 L2 -34 Z", class: "o-steelfill" }, t);
    el("circle", { cx: 0, cy: -10, r: 10, class: "o-wheel" }, t);
    el("circle", { cx: 0, cy: -10, r: 3.5, class: "o-steelfill" }, t);
  }
  function truck(g, x, y, flip, rockets) {
    const t = el("g", { transform: `translate(${x} ${y})` + (flip ? " scale(-1 1)" : "") }, g);
    el("path", { d: "M-40 -10 L-40 -18 L18 -18 L18 -34 L34 -34 L38 -20 L46 -18 L46 -10 Z", class: "o-truck" }, t);
    if (rockets) for (let i = 0; i < 4; i++) el("path", { d: `M-42 ${-20 - i * 5} L12 ${-46 - i * 5}`, class: "o-rail" }, t);
    else el("path", { d: "M-40 -18 L-40 -36 L14 -36 L14 -18 Z", class: "o-crate" }, t);
    for (const cx of [-28, -10, 32]) el("circle", { cx, cy: -7, r: 7, class: "o-wheel" }, t);
  }
  function plane(g, x, y, k, flip) { // a dive-bomber seen from the side, nose down and to the right
    const t = el("g", { transform: `translate(${x} ${y}) scale(${flip ? -k : k} ${k}) rotate(35)` }, g);
    el("path", { d: "M-44 -4 L-30 -6 L-6 -14 L10 -12 L36 -5 L42 0 L36 5 L-20 5 L-44 1 Z", class: "o-geplane" }, t);
    el("path", { d: "M-44 -4 L-50 -18 L-42 -18 L-34 -5 Z M-8 2 L2 14 L14 14 L8 2 Z", class: "o-geplane" }, t);
    el("path", { d: "M-4 -12 L0 -18 L12 -17 L14 -11 Z", class: "o-glass" }, t);
    el("path", { d: "M42 -14 L42 14", class: "o-wire" }, t);
  }
  function makeItem(svg, pick) {
    const g = el("g", {}, svg);
    return (id, lx, ly, anchor, build, leader, name) => {
      const grp = el("g", { class: "o-item", tabindex: 0, role: "button", "aria-label": DEF[id].name, "data-id": id }, g);
      if (leader) el("path", { d: `M${lx} ${ly + 5} L${leader[0]} ${leader[1]}`, class: "o-leader" }, grp);
      build(grp);
      el("text", { x: lx, y: ly, "text-anchor": anchor || "middle", class: "o-label", text: name || DEF[id].name.replace(/ \(.*\)$/, "") }, grp);
      grp.addEventListener("click", (ev) => { ev.stopPropagation(); pick(id); });
      grp.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(id); } });
      return grp;
    };
  }
  const frame = (svg, w, top, hgt, left, right, night) => {
    svg.replaceChildren();
    svg.setAttribute("viewBox", `0 ${top} ${w} ${hgt}`);
    el("rect", { x: 0, y: top, width: w, height: hgt, class: "o-sky" + (night ? " nightsky" : "") }, svg);
    const c = "o-head" + (night ? " onnight" : "");
    el("text", { x: 14, y: top + 20, class: c, text: left }, svg);
    el("text", { x: w - 14, y: top + 20, "text-anchor": "end", class: c, text: right }, svg);
    svg.setAttribute("class", night ? "night" : "");
  };
  const footnote = (svg, w, y) => el("text", { x: w - 12, y, "text-anchor": "end", class: "o-note", text: "Schematic drawing. Not to scale." }, svg);
  function ruin(g, x, y, w, hgt, seed) { // a broken wall with empty windows, standing on y
    const top = [0, 0.35, 0.1, 0.5, 0.2, 0.62, 0.3], n = 6;
    let d = `M${x} ${y} L${x} ${y - hgt * (1 - top[seed % 7])}`;
    for (let i = 1; i <= n; i++) d += ` L${(x + w * i / n).toFixed(0)} ${(y - hgt * (1 - top[(i * 2 + seed) % 7])).toFixed(0)}`;
    el("path", { d: d + ` L${x + w} ${y} Z`, class: "o-brick" }, g);
    for (let wx = x + 12; wx < x + w - 16; wx += 30) for (let wy = y - 26; wy > y - hgt * 0.42; wy -= 34) el("rect", { x: wx, y: wy, width: 13, height: 17, class: "o-window" }, g);
  }

  // ------------------------------------------------------------------ 1. the strongpoint
  function drawHouse(svg, pick, mode) {
    const night = mode === "night", W = 1400, G = 360;
    frame(svg, W, 40, 440, "◀ WEST: German side", "EAST: to the Volga ▶", night);
    el("path", { d: `M0 ${G} L${W} ${G} L${W} 480 L0 480 Z`, class: "o-earth" }, svg);
    const item = makeItem(svg, pick);
    item("square", 250, 420, "middle", (g) => { el("rect", { x: 20, y: G - 14, width: 440, height: 74, class: "o-hit" }, g); el("path", { d: `M30 ${G + 20} H450 M30 ${G + 14} v12 M450 ${G + 14} v12`, class: "o-dim" }, g); });
    if (!night) item("attack", 150, 236, "middle", (g) => { tank(g, 130, G, "o-getank"); for (const x of [30, 205, 236]) figure(g, x, G, "o-ge"); burst(g, 300, 350, 14); });
    else item("storm", 150, 236, "middle", (g) => { ruin(g, 10, G, 110, 96, 2); for (const x of [150, 182, 214]) figure(g, x, G, "o-su", true); burst(g, 98, 320, 12); el("path", { d: "M430 340 Q330 300 238 336", class: "o-move" }, g); el("path", { d: "M238 336 l13 -9 l1 13 Z", class: "o-moveh" }, g); });
    item("mines", 385, 300, "middle", (g) => {
      for (const x of [330, 362, 394]) el("path", { d: `M${x - 10} ${G} q10 -9 20 0 Z`, class: "o-mine" }, g);
      let d = ""; for (let i = 0; i < 6; i++) d += `M${424 + i * 9} ${G} a6 9 0 1 1 0.1 0 `;
      el("path", { d, class: "o-wire" }, g); el("rect", { x: 316, y: 325, width: 160, height: 44, class: "o-hit" }, g);
    }, [385, 340]);
    // the house: four floors and a cellar
    const L = 520, R = 880, F = [148, 201, 254, 307];
    el("path", { d: `M${L} ${G} L${L} 118 L560 108 L600 126 L650 98 L700 118 L752 92 L800 122 L842 104 L${R} 120 L${R} ${G} Z`, class: "o-brick" }, svg);
    F.forEach((y, i) => { for (const [x, w] of [[L + 12, 104], [L + 128, 104], [L + 244, 104]]) el("rect", { x, y: y - 12, width: w, height: i === 3 ? 58 : 46, class: "o-room" }, svg); });
    el("rect", { x: L + 12, y: G + 12, width: 336, height: 56, class: "o-room" }, svg);
    for (const y of F) { el("rect", { x: L - 1, y: y + 4, width: 14, height: 9, class: "o-slit" }, svg); el("rect", { x: R - 13, y: y + 4, width: 14, height: 9, class: "o-slit" }, svg); }
    const inner = makeItem(svg, pick);
    inner("holes", 940, 212, "start", (g) => { for (const [x, y] of [[L + 116, 270], [L + 232, 217], [L + 116, 336], [L + 232, 336]]) el("path", { d: `M${x - 1} ${y + 17} l0 -20 l5 -7 l9 2 l2 25 Z`, class: "o-hole" }, g); el("rect", { x: L + 108, y: 190, width: 148, height: 165, class: "o-hit" }, g); }, [L + 246, 218], "Holes through the walls");
    inner("upper", 700, 78, "middle", (g) => {
      figure(g, L + 40, 181, "o-su", true); figure(g, L + 172, 181, "o-su", true); el("rect", { x: L + 190, y: 160, width: 18, height: 20, class: "o-radio" }, g);
      el("path", { d: `M${L + 199} 160 l6 -18`, class: "o-wire" }, g); if (!night) el("path", { d: "M518 158 L250 322", class: "o-fire" }, g); el("rect", { x: L + 12, y: 136, width: 336, height: 46, class: "o-hit" }, g);
    }, [700, 136], "Observers and snipers");
    inner("mg", 486, 214, "end", (g) => { for (const y of [234, 287]) { figure(g, L + 52, y, "o-su", true); el("path", { d: `M${L + 38} ${y - 28} L${L - 12} ${y - 25}`, class: "o-barrel" }, g); } el("path", { d: "M506 210 L300 344 M506 263 L260 350", class: "o-fire" }, g); });
    inner("atgun", 600, 456, "middle", (g) => { figure(g, L + 62, 352, "o-su", true); el("path", { d: `M${L + 50} 326 L${L - 24} 332`, class: "o-barrel" }, g); if (!night) el("path", { d: "M494 333 L186 338", class: "o-fire" }, g); el("rect", { x: L + 12, y: 296, width: 104, height: 56, class: "o-hit" }, g); }, [L + 60, 352], "Anti-tank weapons");
    inner("cellar", 790, 456, "middle", (g) => {
      figure(g, L + 250, 426, "o-su"); for (const [x, k] of [[L + 180, 1], [L + 200, .8], [L + 218, .6]]) { el("circle", { cx: x, cy: 426 - 34 * k, r: 5 * k + 1, class: "o-su-head" }, g); el("path", { d: `M${x} ${426 - 28 * k} l${-9 * k} ${28 * k} h${18 * k} Z`, class: "o-civ" }, g); }
      el("rect", { x: L + 290, y: 408, width: 42, height: 18, class: "o-crate" }, g); el("path", { d: `M${L + 30} 424 h60 v-8 h-60 Z`, class: "o-crate" }, g); el("rect", { x: L + 126, y: 374, width: 222, height: 52, class: "o-hit" }, g);
    });
    inner("trench", 1090, 300, "middle", (g) => {
      el("path", { d: `M${R} ${G - 1} L${R} 404 L1180 404 L1180 ${G - 1} L1160 ${G - 1} L1156 390 L906 390 L900 ${G - 1} Z`, class: "o-dark" }, g);
      el("path", { d: `M900 ${G} L906 392 L1156 392 L1160 ${G} Z`, class: "o-dark" }, g);
      for (const x of night ? [960, 1010, 1060, 1110] : [1040]) { figure(g, x, 392, "o-su", true); if (night) el("rect", { x: x + 4, y: 362, width: 12, height: 14, class: "o-crate" }, g); }
      el("path", { d: `M1208 ${G} L1214 118 L1232 118 L1238 ${G} Z`, class: "o-brick" }, g); ruin(g, 1180, G, 190, 190, 1);
    }, [1040, 346], "Supply trench to the mill");
    footnote(svg, W, 472);
  }

  // ------------------------------------------------------------------ 2. the river
  function drawRiver(svg, pick, mode) {
    const night = mode === "night", ice = mode === "ice", W = 1500, Y = 356;
    frame(svg, W, 40, 440, "◀ WEST: German side", "EAST: Soviet side ▶", night);
    el("path", { d: `M660 ${Y} H1200 V480 H660 Z`, class: ice ? "o-water frozen" : "o-water" }, svg);
    if (ice) el("path", { d: `M690 ${Y - 2} H1190 V${Y + 13} H690 Z`, class: "o-ice" }, svg);
    else { let w = `M700 ${Y}`; for (let x = 700; x < 1180; x += 30) w += " q15 -5 30 0"; el("path", { d: w, class: "o-surface" }, svg); }
    el("path", { d: `M0 190 C60 180 120 196 190 214 L440 224 L462 262 L494 268 L516 226 L590 226 C620 250 640 310 668 ${Y - 6} L720 ${Y} L760 480 L0 480 Z`, class: "o-earth" + (ice ? " snow" : "") }, svg);
    el("path", { d: `M1150 ${Y} L1210 ${Y - 14} L1500 ${Y - 20} L1500 480 L1110 480 Z`, class: "o-earth" + (ice ? " snow" : "") }, svg);
    const item = makeItem(svg, pick);
    item("geguns", 118, 128, "middle", (g) => { fieldgun(g, 70, 186, false, -30); figure(g, 160, 206, "o-ge"); el("path", { d: "M172 176 l10 -2", class: "o-barrel thin" }, g); if (!ice) el("path", { d: night ? "M116 154 Q480 20 850 320" : "M116 154 Q560 0 960 330", class: "o-shell ge" }, g); });
    item("front", 292, 110, "middle", (g) => { ruin(g, 200, 220, 74, 80, 3); ruin(g, 300, 224, 120, 96, 1); figure(g, 246, 219, "o-ge"); figure(g, 292, 222, "o-su", true); }, [286, 172], "Front line in the ruins");
    item("observer", 474, 84, "middle", (g) => { figure(g, 386, 182, "o-su", true); el("path", { d: "M372 184 h40", class: "o-barrel thin" }, g); el("rect", { x: 394, y: 164, width: 13, height: 18, class: "o-radio" }, g); el("path", { d: "M400 164 l4 -22 M410 134 a14 14 0 0 1 8 14 M418 126 a24 24 0 0 1 12 22", class: "o-wire" }, g); el("rect", { x: 366, y: 122, width: 70, height: 64, class: "o-hit" }, g); }, [410, 134], "Observer with radio");
    item("ravine", 468, 424, "middle", (g) => { figure(g, 478, 268, "o-su", true); el("path", { d: "M440 224 L462 262 L494 268 L516 226 Z", class: "o-hit" }, g); }, [478, 272], "Ravine");
    item("bank", 584, 452, "middle", (g) => {
      for (const [x, y, w] of [[556, 262, 58], [580, 308, 56]]) { el("rect", { x: x - 6, y: y - 34, width: w, height: 34, rx: 4, class: "o-dark" }, g); figure(g, x + 14, y, "o-su"); el("path", { d: `M${x + 26} ${y} v-12 h18 v12`, class: "o-rail" }, g); }
    }, [592, 312], "Headquarters under the bank");
    item("katyusha", 640, 158, "start", (g) => { truck(g, 706, 352, true, true); if (!night) el("path", { d: "M700 296 Q420 40 150 170", class: "o-shell" }, g); el("rect", { x: 660, y: 286, width: 92, height: 66, class: "o-hit" }, g); }, [700, 292], "Katyusha rockets");
    const boat = (g, x, dir) => { el("path", { d: `M${x - 40} ${Y - 14} H${x + 40} L${x + 30} ${Y + 3} H${x - 30} Z`, class: "o-boat" }, g); el("rect", { x: x - 6 - dir * 16, y: Y - 30, width: 14, height: 16, class: "o-crate" }, g); for (const i of [-1, 0, 1]) el("circle", { cx: x + dir * 12 + i * 10, cy: Y - 18, r: 4, class: "o-su-helmet" }, g); };
    item("ferry", 890, ice ? 266 : 226, "middle", (g) => {
      if (ice) { truck(g, 850, Y - 1, true); truck(g, 990, Y - 1, false); }
      else if (night) { for (const [x, d] of [[800, -1], [900, 1], [1010, -1]]) boat(g, x, d); el("path", { d: `M850 ${Y - 6} q-6 -40 8 -52 q12 14 2 52 Z`, class: "o-splash" }, g); el("circle", { cx: 960, cy: 150, r: 5, class: "o-flare" }, g); el("circle", { cx: 960, cy: 150, r: 34, class: "o-glow" }, g); }
      else { boat(g, 880, -1); el("path", { d: `M930 ${Y - 4} q-8 -60 10 -78 q16 20 4 78 Z M836 ${Y - 4} q-4 -34 6 -44 q10 12 2 44 Z`, class: "o-splash" }, g); }
      el("rect", { x: 780, y: 300, width: 260, height: 64, class: "o-hit" }, g);
    }, [890, ice ? 312 : 326], ice ? "Trucks on the ice" : "Ferries and small boats");
    item("gunboat", 1096, 420, "middle", (g) => { el("path", { d: `M1056 ${Y - 10} H1140 L1128 ${Y + 4} H1068 Z`, class: "o-ship" }, g); el("path", { d: `M1076 ${Y - 10} v-10 h20 v10 Z M1104 ${Y - 10} v-16 h16 v16 Z`, class: "o-ship" }, g); el("path", { d: `M1078 ${Y - 16} L1052 ${Y - 24}`, class: "o-barrel thin" }, g); }, [1096, 364], ice ? "Gunboat, frozen in" : "Armored gunboat");
    item("artillery", 1350, 250, "middle", (g) => { fieldgun(g, 1290, 340, true, -40); fieldgun(g, 1400, 337, true, -40); for (const x of [1330, 1440]) figure(g, x, 338, "o-su", true); el("path", { d: "M1240 298 Q760 -120 250 200", class: "o-shell" }, g); });
    el("text", { x: 920, y: 440, "text-anchor": "middle", class: "o-tiny strong", text: "The Volga: about 1–2 km wide" }, svg);
    footnote(svg, W, 472);
  }

  // ------------------------------------------------------------------ 3. hugging
  function drawHug(svg, pick, mode) {
    const close = mode === "close", W = 1300, G = 350;
    frame(svg, W, 40, 440, "◀ German side", "Soviet side ▶");
    el("path", { d: `M0 ${G} H${W} V480 H0 Z`, class: "o-earth" }, svg);
    const gx = 330, sx = close ? 455 : 890;
    const item = makeItem(svg, pick);
    item("sewer", close ? 700 : 620, 456, "middle", (g) => { el("rect", { x: close ? 250 : 420, y: 394, width: 640, height: 40, rx: 8, class: "o-dark" }, g); for (const x of close ? [300, 340, 640] : [820]) figure(g, x, 432, "o-su", true); if (close) el("path", { d: `M262 394 V${G}`, class: "o-hole-v" }, g); });
    item("gearty", 82, 292, "middle", (g) => { fieldgun(g, 70, G, false, -40); if (!close) { el("path", { d: `M118 304 Q500 90 ${sx + 20} 320`, class: "o-shell ge" }, g); burst(g, sx + 26, 336, 16); } else el("path", { d: "M34 300 L110 356 M110 300 L34 356", class: "o-cross" }, g); }, null, "German artillery");
    item("gegroup", 250, 210, "middle", (g) => { ruin(g, 170, G, 150, 110, 4); for (const x of [200, 250, 300, gx]) figure(g, x, G, "o-ge"); }, null, "German infantry");
    item("sugroup", sx + 110, close ? 224 : 206, "middle", (g) => { ruin(g, sx + 30, G, 170, 110, 1); for (const x of [sx, sx + 40, sx + 90, sx + 150]) figure(g, x, G, "o-su", true); if (close) { el("path", { d: `M${sx - 6} 306 Q${(sx + gx) / 2} 270 ${gx + 12} 330`, class: "o-shell" }, g); burst(g, gx + 14, 336, 10); } }, null, "Soviet infantry");
    item("gap", (gx + sx) / 2, close ? 384 : 300, "middle", (g) => { const a = gx + 22, b = sx - 22; el("path", { d: `M${a} ${G - 22} H${b} M${a} ${G - 30} v16 M${b} ${G - 30} v16`, class: "o-dim thick" }, g); el("rect", { x: a - 4, y: G - 40, width: b - a + 8, height: 44, class: "o-hit" }, g); }, null, close ? "A few meters" : "Several hundred meters");
    item("planes", close ? 520 : 640, 84, "middle", (g) => {
      const px = close ? 400 : sx - 90;
      plane(g, px, 166, 1.1); if (!close) { plane(g, px - 130, 140, 0.9); for (const [x, y] of [[sx - 22, 222], [sx + 2, 258]]) el("path", { d: `M${x} ${y} l12 16 l6 -4 l-12 -16 Z`, class: "o-bomb" }, g); burst(g, sx + 96, 330, 22); burst(g, sx + 168, 338, 16); }
      else { plane(g, px - 170, 146, 0.9); el("path", { d: "M352 122 L448 210 M448 122 L352 210", class: "o-cross" }, g); }
    }, null, close ? "Dive-bombers cannot attack safely" : "Dive-bombers have a clear target");
    footnote(svg, W, 472);
  }

  const DRAW = { house: drawHouse, river: drawRiver, hug: drawHug };
  return { DEF, VIEWS, draw: (view, svg, pick, mode) => DRAW[view](svg, pick, mode) };
})();
