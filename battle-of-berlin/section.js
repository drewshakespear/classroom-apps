// The Battle of Berlin: side-view drawings (schematic, not to scale).
window.BERLIN_SECTION = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] !== undefined && attrs[k] !== null) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  }

  const DEF = {
    // ---- the Seelow Heights
    berlinroad: { name: "The road to Berlin", side: "nt", facts: [["Distance to Berlin", "About 40 miles (65 km)"], ["Name", "Reichsstraße 1"]],
      text: ["The old main road from Küstrin climbs the heights at Seelow and then runs straight to Berlin. Whoever held the top of the slope held the road."] },
    flak88: { name: "German guns", side: "ge", facts: [["Many were", "88 mm anti-aircraft guns"], ["Problem", "Shells for only two or three days"]],
      text: ["The Germans had little artillery left. So they took anti-aircraft guns from the cities and aimed them at tanks. From the top of the slope the gunners could see for miles."] },
    slope: { name: "The Seelow Heights", side: "nt", facts: [["Height above the valley", "About 160 feet (48 m)"]],
      text: ["This is not a mountain, only the steep edge of the Oder valley. But the land in front is completely flat. Tanks could climb the slope only in a few places, and those were mined or covered by guns."] },
    trench: { name: "The second line", side: "ge", facts: [["Idea", "Wait here while the shells hit the first line"]],
      text: ["Heinrici learned from prisoners and patrols that the attack was close. In the night before, he pulled most of his men back to this line.", "It was a well-known trick, and it worked once more. Most of the bombardment hit empty ground."] },
    ditch: { name: "The Haupt Canal", side: "nt", facts: [["Problem for tanks", "Steep banks, and the bridges were blown up"]],
      text: ["A deep drainage ditch runs along the foot of the heights. In spring it was full of water. Tanks had to wait here for bridges while German guns fired down at them."] },
    flood: { name: "Flooded fields", side: "nt", facts: [["How", "Water was released from a reservoir far up the Oder system"]],
      text: ["The valley was already wet from the spring. The Germans let in more water until the fields turned into a swamp. Tanks and trucks could only use the few roads on banks above the fields."] },
    firstline: { name: "The first line", side: "ge", facts: [["On the morning of April 16", "Almost empty"]],
      text: ["Only a few men stayed here to hide the trick. Most of the 500,000 shells of the first half hour fell on and around these trenches."] },
    jam: { name: "Two tank armies in a traffic jam", side: "su", facts: [["Planned", "Attack after the infantry breaks through"], ["Real", "Sent in on the first afternoon"]],
      text: ["Zhukov lost patience and sent the 1st and 2nd Guards Tank Armies forward. Now tanks, trucks, guns and infantry all pushed onto the same few roads. The artillery could not move up, and ambulances could not get back."] },
    infantry: { name: "Soviet infantry", side: "su", facts: [["In the lead", "Chuikov's 8th Guards Army"]],
      text: ["The soldiers moved across open fields and through water. At first there was hardly any resistance. Then they came into the fire from the heights."] },
    lights: { name: "Searchlights", side: "su", facts: [["Number", "143"], ["Idea", "Blind the Germans and light the way"]],
      text: ["Many of the lights were operated by women soldiers. But the shells had filled the air with smoke and dust. The light bounced back, and the attackers could hardly see. They were also easy to spot against the bright wall behind them."] },
    guns: { name: "Soviet artillery", side: "su", facts: [["Guns, mortars and rocket launchers", "About 9,000 on Zhukov's main front"], ["First bombardment", "30 minutes, about 500,000 shells"]],
      text: ["It was one of the heaviest bombardments in history. People in the eastern suburbs of Berlin, 40 miles away, felt the ground shake.", "But heavy fire helps only if the enemy is where you think he is."] },
    river: { name: "The Oder and its bridges", side: "nt", facts: [["Bridges built in the bridgehead", "More than 20"]],
      text: ["Soviet engineers built many bridges and ferries over the Oder while German planes, guns and floating mines tried to destroy them. Everything for the attack came over these bridges at night."] },

    // ---- the street fight
    heavy: { name: "Heavy howitzer", side: "su", facts: [["Size", "152 mm or 203 mm"], ["Used", "Straight at a building from a few hundred yards"]],
      text: ["Big guns normally stand miles behind the front. In Berlin the Soviets pulled them into the street and fired straight at strongpoints. One shell could bring down the front of a house."] },
    tank: { name: "Tanks", side: "su", facts: [["Lesson", "Never alone, never in the middle of the street"]],
      text: ["In the first days tanks rolled down the middle of the street and were hit from cellars and windows. Crews learned to drive close to the walls on both sides. Each row of tanks covered the houses across the street.", "Some crews tied bed springs or metal sheets to their tanks as protection against Panzerfausts."] },
    group: { name: "Assault group", side: "su", facts: [["Size", "About 80 soldiers, in teams of six to eight"], ["With them", "Engineers, flamethrowers, a few tanks and guns"]],
      text: ["Small mixed groups could decide for themselves. One team gave covering fire, one entered the house, and one brought explosives.", "Many of the officers had learned this way of fighting in Stalingrad."] },
    hole: { name: "Holes through the walls", side: "su", facts: [["Tool", "Explosives or captured Panzerfausts"]],
      text: ["Berlin's apartment houses stood wall to wall. Soldiers blew holes from one house into the next, on upper floors or in the cellars. This way they moved down a whole street without stepping outside."] },
    cellar: { name: "People in the cellars", side: "cv", facts: [["Civilians in Berlin", "More than two million"]],
      text: ["Most people lived in cellars for two weeks. They had little food and had to stand in line for water under shellfire. Fighting went on right above them.", "Grenades and heavy shells also killed people who had nothing to do with the fighting."] },
    barricade: { name: "Barricade", side: "ge", facts: [["Made of", "Streetcars full of stones, rubble, paving stones"]],
      text: ["Workers and prisoners had built barricades on most main streets. A joke went around in Berlin: the Soviets would need two hours to laugh and five minutes to tear them down. But with guns behind them, they did cost time and lives."] },
    faust: { name: "Panzerfaust in the cellar window", side: "ge", facts: [["Weapon", "Cheap rocket for one shot"], ["Range", "About 30–60 yards"]],
      text: ["A boy or an old man with a Panzerfaust could destroy a tank. He had to let it come very close. After the shot everyone knew where he was.", "Soviet losses in tanks were high, and many of them were caused by these weapons."] },
    upper: { name: "Machine gun and sniper", side: "ge", facts: [["Place", "Upper floors"]],
      text: ["Tank guns could not be raised high enough to hit the top floors from close up. So machine guns and snipers were placed there. The Soviets answered with anti-aircraft guns on trucks, which could aim high."] },
    flak: { name: "Flak tower", side: "ge", facts: [["Height", "About 130 feet"], ["Guns", "Eight heavy 12.8 cm guns"]],
      text: ["The huge concrete towers were built against bombers. Now they fired at tanks and at streets miles away. The Soviets could not destroy them. They went around and waited."] },
    subway: { name: "Subway tunnels", side: "nt", facts: [["Used as", "Shelter, hospital, command post and road"], ["Trains", "Stopped about April 22–25"]],
      text: ["Both sides moved through the tunnels. Civilians and wounded soldiers stayed on the platforms and in parked trains.", "Near the end a tunnel under the Landwehr Canal was blown up, and water ran in. Stories of thousands who drowned seem to be false. When the tunnels were pumped out, most of the bodies were people who had already died of wounds."] },
  };

  const VIEWS = {
    heights: { title: "The attack on the Seelow Heights", order: ["berlinroad", "flak88", "slope", "trench", "ditch", "flood", "firstline", "infantry", "jam", "lights", "guns", "river"],
      help: "A slice through the Oder valley near Seelow on April 16, 1945. Berlin is on the left, the Oder on the right. Click any part of the drawing, and use the buttons to change the time.",
      lead: "The Soviets had about ten times as many men and guns here. Why did it still take four days? Look at the land, and compare the three moments.",
      modeLabel: "Time:", modes: [["night", "The night before", "The Germans leave only a few men in the first line. The others move back to the heights. The Soviets do not notice."], ["dawn", "April 16, before dawn", "Thousands of guns fire at nearly empty trenches. The searchlights shine into smoke and dust."], ["day", "That afternoon", "The infantry is stuck in front of the heights. The tank armies come too early and block the roads."]] },
    street: { title: "The fight for a city street", order: ["heavy", "group", "hole", "tank", "cellar", "subway", "barricade", "faust", "upper", "flak"],
      help: "A street in central Berlin, late April 1945. The houses are cut open so that you can look inside. Click any part of the drawing, and use the buttons to compare two ways of attacking.",
      lead: "In a city every house can be a fortress. Compare what happens when tanks attack alone with what happens when infantry, engineers, tanks and heavy guns work together.",
      modeLabel: "Attack:", modes: [["alone", "Tanks alone", "Tanks drive down the middle of the street without infantry. Panzerfausts hit them from the cellars, and machine guns fire from above."], ["team", "All arms together", "Infantry goes through the walls of the houses, tanks stay close to the side, and a heavy howitzer destroys the strongpoint."]] },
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
  function plane(g, x, y, k, flip, cls) { // a plane seen from the side, nose down and to the right
    const t = el("g", { transform: `translate(${x} ${y}) scale(${flip ? -k : k} ${k}) rotate(35)` }, g);
    el("path", { d: "M-44 -4 L-30 -6 L-6 -14 L10 -12 L36 -5 L42 0 L36 5 L-20 5 L-44 1 Z", class: cls || "o-usplane" }, t);
    el("path", { d: "M-44 -4 L-50 -18 L-42 -18 L-34 -5 Z M-8 2 L2 14 L14 14 L8 2 Z", class: cls || "o-usplane" }, t);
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

  function tree(g, x, y, k) { // a spruce, standing on y
    el("path", { d: `M${x} ${y} v${-8 * k} M${x - 13 * k} ${y - 7 * k} L${x} ${y - 32 * k} L${x + 13 * k} ${y - 7 * k} Z M${x - 10 * k} ${y - 22 * k} L${x} ${y - 46 * k} L${x + 10 * k} ${y - 22 * k} Z M${x - 7 * k} ${y - 37 * k} L${x} ${y - 58 * k} L${x + 7 * k} ${y - 37 * k} Z`, class: "o-tree" }, g);
  }
  function house(g, x, y, w, h) {
    el("rect", { x, y: y - h, width: w, height: h, class: "o-stonewall" }, g);
    el("path", { d: `M${x - 5} ${y - h} L${x + w / 2} ${y - h - 24} L${x + w + 5} ${y - h} Z`, class: "o-roof" }, g);
    for (let wx = x + 9; wx < x + w - 12; wx += 22) el("rect", { x: wx, y: y - h + 9, width: 10, height: 12, class: "o-window" }, g);
  }

  // ------------------------------------------------------------------ 1. the Seelow Heights
  const gate = (g, x, y) => el("path", { d: `M${x} ${y} V${y - 30} H${x + 5} V${y} Z M${x + 11} ${y} V${y - 30} H${x + 16} V${y} Z M${x + 22} ${y} V${y - 30} H${x + 27} V${y} Z M${x - 4} ${y - 30} H${x + 31} V${y - 38} H${x - 4} Z`, class: "o-stonewall" }, g);
  function drawHeights(svg, pick, mode) {
    const night = mode !== "day", dawn = mode === "dawn", day = mode === "day", W = 1560, V = 366;
    frame(svg, W, 40, 450, "◀ WEST: to Berlin", "EAST: to the Oder ▶", night);
    if (dawn) el("path", { d: "M470 300 q-20 -60 50 -70 q20 -60 90 -40 q50 -50 110 -10 q70 -30 100 30 q60 10 40 70 q30 50 -40 70 H520 q-60 -10 -50 -50 Z", class: "o-cloud dim" }, svg);
    el("path", { d: `M0 214 C140 206 270 206 348 214 C420 224 432 322 500 ${V} L540 ${V} L548 ${V + 24} L580 ${V + 24} L588 ${V} L1340 ${V} L1356 ${V + 30} L1500 ${V + 30} L1516 ${V} L${W} ${V} L${W} 490 L0 490 Z`, class: "o-earth" }, svg);
    const item = makeItem(svg, pick);
    item("berlinroad", 92, 108, "middle", (g) => { gate(g, 64, 210); el("path", { d: "M100 211 C180 206 270 206 340 214", class: "o-road" }, g); }, null, "To Berlin: 40 miles");
    item("slope", 410, 470, "middle", (g) => { el("path", { d: `M348 214 C420 224 432 322 500 ${V} L500 ${V + 40} L330 ${V + 40} L330 214 Z`, class: "o-hill" }, g); el("path", { d: `M520 218 V${V - 4} M514 226 L520 216 L526 226 M514 ${V - 12} L520 ${V - 2} L526 ${V - 12}`, class: "o-dim" }, g); el("text", { x: 528, y: 262, class: "o-tiny", style: night ? "fill:#dfe6f2" : "", text: "160 ft" }, g); }, [410, 408]);
    item("flak88", 226, 142, "middle", (g) => { fieldgun(g, 176, 206, false, -18); fieldgun(g, 262, 206, false, -18); if (!night) { el("path", { d: "M310 188 Q520 210 690 330 M224 188 Q520 150 900 330", class: "o-shell ge" }, g); burst(g, 694, 334, 15); burst(g, 904, 334, 15); } });
    item("trench", 404, 172, "middle", (g) => { el("path", { d: "M330 212 l4 20 h46 l6 -8 l-6 -10 Z", class: "o-dark" }, g); for (const x of night ? [340, 354, 368] : [342, 364]) figure(g, x, 234, "o-ge"); if (mode === "night") el("path", { d: "M700 300 Q560 180 410 214", class: "o-gemove" }, g); }, [366, 206], mode === "night" ? "Second line: the troops move here" : "Second line: full of troops");
    item("ditch", 566, 432, "middle", (g) => { el("path", { d: `M543 ${V + 8} L548 ${V + 24} H580 L585 ${V + 8} Z`, class: "o-water" }, g); el("rect", { x: 536, y: V - 8, width: 56, height: 36, class: "o-hit" }, g); if (day) { el("path", { d: `M528 ${V - 4} h18 l6 12 M600 ${V - 4} h-16 l-8 12`, class: "o-dim" }, g); } }, [566, V + 26]);
    item("flood", 800, 432, "middle", (g) => { el("path", { d: `M606 ${V - 5} H990 V${V + 9} H606 Z`, class: "o-flood" }, g); el("path", { d: `M612 ${V - 5} q14 -5 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0`, class: "o-surface" }, g); }, [800, V + 12]);
    item("firstline", 742, 222, "middle", (g) => { el("path", { d: `M700 ${V - 2} l5 20 h72 l5 -20 Z`, class: "o-dark" }, g); figure(g, 740, V + 14, "o-ge"); if (dawn) for (const [x, y, r] of [[690, 330, 26], [744, 312, 34], [800, 334, 28], [844, 346, 18], [650, 348, 18]]) burst(g, x, y, r); }, [742, V - 40], dawn ? "The shells hit an almost empty line" : day ? "The old first line" : "First line: almost empty");
    if (!night || dawn) item("infantry", day ? 640 : 950, day ? 292 : 296, "middle", (g) => { for (const x of day ? [610, 634, 660, 684] : [900, 924, 950, 976]) figure(g, x, V, "o-su", true); el("rect", { x: day ? 590 : 884, y: V - 44, width: 110, height: 46, class: "o-hit" }, g); });
    if (day) item("jam", 1060, 262, "middle", (g) => { el("path", { d: `M846 ${V - 8} H1330 V${V + 2} H846 Z`, class: "o-street" }, g); tank(g, 880, V - 8, "o-sutank", true); tank(g, 976, V - 8, "o-sutank", true); truck(g, 1066, V - 8, true); tank(g, 1160, V - 8, "o-sutank", true); truck(g, 1250, V - 8, true); el("path", { d: "M868 318 q-12 -30 6 -52 q-6 -22 14 -40 q16 26 4 46 q14 22 0 46 Z", class: "o-smoke" }, g); });
    if (!day) item("lights", 1086, mode === "night" ? 250 : 120, "middle", (g) => { for (const x of [1050, 1120]) { if (dawn) el("path", { d: `M${x} ${V - 22} L${x - 420} 206 L${x - 430} 268 Z`, class: "o-beam" }, g); el("path", { d: `M${x - 10} ${V} L${x - 4} ${V - 14} H${x + 8} L${x + 12} ${V} Z M${x - 12} ${V - 26} l16 -8 l8 16 l-14 8 Z`, class: "o-steelfill" }, g); } }, [1086, V - 36]);
    item("guns", day ? 1428 : 1250, day ? 150 : 190, "middle", (g) => { if (!day) { fieldgun(g, 1200, V, true, -42); fieldgun(g, 1268, V, true, -42); truck(g, 1326, V, true, true); if (dawn) el("path", { d: "M1156 322 Q960 60 760 300 M1224 322 Q1000 20 700 320 M1286 320 Q1060 -10 820 320", class: "o-shell" }, g); } else { fieldgun(g, 1534, V, true, -42); el("path", { d: "M1490 322 Q960 -60 420 250", class: "o-shell" }, g); } }, day ? [1500, 318] : null, day ? "Artillery, stuck far behind" : null);
    item("river", 1428, 440, "middle", (g) => { el("path", { d: `M1348 ${V + 10} L1356 ${V + 30} H1500 L1508 ${V + 10} Z`, class: "o-water" }, g); el("path", { d: `M1334 ${V - 4} H1522 V${V + 3} H1334 Z M1376 ${V + 3} v20 M1428 ${V + 3} v22 M1480 ${V + 3} v20`, class: "o-crate" }, g); }, [1428, V + 32], "The Oder");
    footnote(svg, W, 482);
  }

  // ------------------------------------------------------------------ 2. the street fight
  function block(g, x, w, floors, broken) { // an apartment house cut open, standing on y = 400
    const fh = 50, top = 400 - floors * fh;
    el("rect", { x, y: top, width: w, height: floors * fh, class: "o-brick" }, g);
    for (let f = 0; f < floors; f++) for (let r = 0; r < 2; r++) el("rect", { x: x + 6 + r * (w - 6) / 2, y: top + 5 + f * fh, width: (w - 6) / 2 - 6, height: fh - 7, class: "o-room" }, g);
    if (!broken) el("path", { d: `M${x - 6} ${top} L${x + 26} ${top - 30} H${x + w - 26} L${x + w + 6} ${top} Z`, class: "o-roof" }, g);
    else el("path", { d: `M${x} ${top} l18 -22 l14 12 l20 -26 l22 24 l16 -10 l14 22 Z`, class: "o-brick" }, g);
    return top;
  }
  function drawStreet(svg, pick, mode) {
    const team = mode === "team", W = 1500, Y = 400;
    frame(svg, W, 40, 530, "◀ The Soviet side", "The German side ▶");
    el("path", { d: "M0 40 H1500 V86 q-60 24 -130 6 q-80 26 -170 2 q-90 26 -190 0 q-90 24 -180 2 q-100 26 -190 0 q-90 22 -180 0 q-90 24 -190 2 q-90 16 -270 -4 Z", class: "o-cloud" }, svg);
    el("text", { x: 14, y: 60, class: "o-head", text: "◀ The Soviet side" }, svg); el("text", { x: W - 14, y: 60, "text-anchor": "end", class: "o-head", text: "The German side ▶" }, svg);
    el("rect", { x: 0, y: Y, width: W, height: 170, class: "o-earth" }, svg);
    const item = makeItem(svg, pick);
    item("flak", 1398, 128, "middle", (g) => { el("path", { d: `M1342 ${Y} V196 H1328 V176 H1468 V196 H1454 V${Y} Z`, class: "o-concrete" }, g); for (const y of [226, 270, 314]) for (const x of [1362, 1398, 1434]) el("rect", { x: x - 5, y, width: 10, height: 16, class: "o-dark" }, g); for (const x of [1362, 1434]) el("path", { d: `M${x} 174 l-34 -26`, class: "o-barrel" }, g); el("path", { d: "M1320 144 Q1000 60 420 300", class: "o-shell ge" }, g); });
    // houses
    const gA = el("g", {}, svg); block(gA, 300, 170, 4, true); block(gA, 470, 170, 5); block(gA, 640, 170, 4);
    const gC = el("g", {}, svg); block(gC, 1010, 200, 5, team);
    el("rect", { x: 0, y: Y - 3, width: W, height: 11, class: "o-street" }, svg);
    const it = makeItem(svg, pick);
    it("cellar", 556, 486, "middle", (g) => { el("rect", { x: 476, y: Y + 10, width: 158, height: 46, class: "o-cellar" }, g); for (const [x, k] of [[500, 1], [520, .8], [548, 1], [566, .7], [596, 1]]) { el("circle", { cx: x, cy: Y + 30 + (1 - k) * 12, r: 5 * k + 1, class: "o-civ" }, g); el("path", { d: `M${x - 7 * k} ${Y + 55} q0 -20 ${7 * k} -20 q${7 * k} 0 ${7 * k} 20 Z`, class: "o-civ" }, g); } el("path", { d: `M614 ${Y + 54} v-10 h6 v10 Z M617 ${Y + 44} v-5`, class: "o-wire" }, g); }, null, "Civilians in the cellar");
    it("subway", 1010, 484, "middle", (g) => { el("rect", { x: 660, y: 498, width: 660, height: 50, class: "o-dark" }, g); el("path", { d: "M720 540 V512 q0 -6 8 -6 H930 q8 0 8 6 V540 Z", class: "o-truck" }, g); for (let x = 734; x < 920; x += 30) el("rect", { x, y: 512, width: 20, height: 13, class: "o-room" }, g); el("path", { d: "M660 544 H1320", class: "o-rail" }, g); for (const x of [1000, 1040, 1180]) figure(g, x, 542, "o-ge"); el("path", { d: "M1086 540 h44 M1090 534 h34", class: "o-dim thick" }, g); }, null, "Subway tunnel: shelter, hospital and hidden road");
    if (team) {
      it("hole", 556, 104, "middle", (g) => { for (const x of [470, 640]) el("path", { d: `M${x - 9} 298 l4 -30 l8 -8 l10 10 l5 28 Z`, class: "o-hole" }, g); el("path", { d: "M352 282 H448 M486 282 H618 M656 282 H740", class: "o-move" }, g); el("path", { d: "M740 272 L760 282 L740 292 Z", class: "o-moveh" }, g); for (const x of [330, 412, 520, 596, 690]) figure(g, x, 298, "o-su"); burst(g, 642, 272, 14); }, [556, 262], "Through the walls, house by house");
      it("group", 262, 340, "middle", (g) => { for (const x of [210, 234, 258, 282]) figure(g, x, Y - 2, "o-su"); el("rect", { x: 196, y: Y - 44, width: 100, height: 44, class: "o-hit" }, g); });
      it("heavy", 90, 322, "middle", (g) => { const t = el("g", { transform: `translate(66 ${Y - 2}) scale(1.35)` }, g); fieldgun(t, 0, 0, false, -24); el("path", { d: `M150 ${Y - 36} Q560 330 1016 318`, class: "o-shell" }, g); });
      it("tank", 800, 334, "middle", (g) => { tank(g, 742, Y - 3, "o-sutank"); tank(g, 850, Y - 3, "o-sutank"); el("path", { d: `M906 ${Y - 45} L1010 340`, class: "o-fire" }, g); }, null, "Tanks close to the wall");
    } else {
      it("tank", 700, 336, "middle", (g) => { tank(g, 620, Y - 3, "o-sutank"); tank(g, 740, Y - 3, "o-sutank"); tank(g, 866, Y - 3, "o-sutank"); burst(g, 874, 364, 26); el("path", { d: "M860 346 q-12 -34 6 -58 q-6 -24 14 -44 q16 28 4 50 q14 24 0 52 Z", class: "o-smoke" }, g); }, null, "Tanks without infantry");
      it("group", 212, 334, "middle", (g) => { for (const x of [150, 174, 200, 226, 252]) figure(g, x, Y - 2, "o-su"); el("rect", { x: 140, y: Y - 44, width: 130, height: 44, class: "o-hit" }, g); }, null, "The infantry is too far behind");
    }
    it("barricade", 956, team ? 312 : 336, "middle", (g) => { el("path", { d: `M912 ${Y - 3} l8 -12 l10 4 l6 -14 l14 6 l10 -12 l12 10 l12 -6 l8 14 l10 -2 l6 12 Z`, class: "o-rubble" }, g); el("path", { d: `M924 ${Y - 20} V${Y - 50} q0 -6 6 -6 H990 q6 0 6 6 V${Y - 20} Z`, class: "o-crate" }, g); for (const x of [931, 948, 965, 982]) el("rect", { x, y: Y - 49, width: 11, height: 12, class: "o-window" }, g); }, null, "Barricade");
    it("upper", 1110, team ? 104 : 112, "middle", (g) => { if (team) { burst(g, 1030, 300, 36); burst(g, 1052, 246, 24); figure(g, 1180, 190, "o-ge", true); figure(g, 1158, 190, "o-ge", true); } else { figure(g, 1034, 190, "o-ge", true); figure(g, 1060, 240, "o-ge", true); el("path", { d: "M1016 162 L872 352 M1040 212 L760 356", class: "o-fire" }, g); } el("rect", { x: 1012, y: 148, width: 196, height: 94, class: "o-hit" }, g); }, [1110, 148]);
    it("faust", 1130, 462, "middle", (g) => { el("rect", { x: 1016, y: Y + 10, width: 188, height: 36, class: "o-cellar" }, g); el("circle", { cx: 1040, cy: Y + 22, r: 6, class: "o-ge-helmet" }, g); el("path", { d: `M1034 ${Y + 46} q0 -18 8 -18 q8 0 8 18 Z`, class: "o-ge-helmet" }, g); el("path", { d: `M1046 ${Y + 20} L1012 ${Y + 2}`, class: "o-barrel thin" }, g); if (!team) el("path", { d: `M1010 ${Y} L892 ${Y - 30}`, class: "o-fire" }, g); }, null, "Panzerfaust");
    footnote(svg, W, 562);
  }

  const DRAW = { heights: drawHeights, street: drawStreet };
  return { DEF, VIEWS, draw: (view, svg, pick, mode) => DRAW[view](svg, pick, mode) };
})();
