// Side views (cross-sections): the landing beach with its terraces, and a cutaway of a fortified hill with caves
// and tunnels. Schematic, not to scale: heights are exaggerated and distances shortened.
window.IWO_SECTION = (() => {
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
    // ---------- the beach
    ships: { name: "Bombardment ships", side: "nv", sub: "Battleships, cruisers, destroyers and rocket boats",
      facts: [["Before D-Day", "3 days of shelling (Marines asked for 10)"], ["On D-Day", "a \"rolling barrage\" that moved inland just ahead of the troops"]],
      text: ["Big naval guns could smash a bunker, but only with a direct hit, and often only after several. Smoke, clouds and careful camouflage made targets hard to find.", "Ships were most useful when an observer on shore or in a small plane told them exactly where to aim."] },
    lvt: { name: "Amphibian tractor (LVT)", side: "us", sub: "Swims like a boat, drives like a tank",
      facts: [["First wave", "68 armored LVT(A)4s with 75 mm guns"], ["Next waves", "about 380 troop-carrying LVTs"], ["Trip", "about 4,000 yards, 30 minutes"]],
      text: ["The Navy brought far more LVTs than at Tarawa. They did their job getting troops to the shore. But at the beach many could not climb the steep terraces. The first wave had been expected to drive inland; most of it was stopped at the water's edge."] },
    surf: { name: "Steep shore & plunging surf", side: "nt", sub: "No reef, no log barriers, no mines found in the water",
      facts: [["Reef", "none, unlike Tarawa"], ["Man-made obstacles in the water", "none found by Navy swimmers on February 17"], ["Bottom", "drops off quickly close to shore"]],
      text: ["Because there is no reef to break the ocean swell, waves crash right on the beach. The strong backwash pulled landing craft sideways and filled them with water and ash.", "Nature did the work that wire, mines and tetrahedrons did at Tarawa."] },
    wrecks: { name: "Wrecked landing craft", side: "us", sub: "The accidental barrier",
      facts: [["Cause", "surf, artillery, and vehicles stuck in the ash"], ["Effect", "beaches closed several times in the first three days"]],
      text: ["Boats turned sideways, flooded and sank. Trucks and jeeps drowned as soon as they rolled off the ramps. The wreckage kept other boats from landing, so ammunition ran short and the wounded had to wait.", "Navy beach parties and Seabees worked under fire to clear lanes and lay steel matting over the ash."] },
    ash: { name: "Volcanic ash", side: "nt", sub: "Loose, black, and deep",
      facts: [["Feel", "Marines compared it to running in loose coffee grounds"], ["Problem 1", "feet, wheels and tracks sank in"], ["Problem 2", "foxholes filled in as fast as men dug"]],
      text: ["A Marine carried a very heavy load of weapons, ammunition and gear. In the ash, no one could run. Trucks sank to their axles.", "The ash did help in one way: it smothered some of the blast from shells that buried themselves before exploding."] },
    terraces: { name: "Beach terraces", side: "nt", sub: "Steps up to 15 feet high",
      facts: [["Made by", "storm waves piling up volcanic ash"], ["Effect", "a wall for vehicles and a slow climb for men"]],
      text: ["Planners knew about the terraces but thought tracked vehicles could cross them. In many places they could not. Armored bulldozers had to cut roads through while under fire.", "The terraces also blocked the view: troops at the water's edge could not see what was shooting at them."] },
    marines: { name: "Marines on the beach", side: "us", sub: "Crowded together with nowhere to hide",
      facts: [["Ashore by evening", "about 30,000"], ["D-Day casualties", "about 2,400, including more than 500 killed"]],
      text: ["Move the time slider. Notice how the beach fills up before the main Japanese guns open fire. This was exactly what Kuribayashi was waiting for.", "Navy corpsmen (medics) and doctors landed with the troops. They treated the wounded in the open and were hit as often as the riflemen."] },
    landmines: { name: "Mines", side: "jp", sub: "At the beach exits",
      facts: [["Types", "anti-tank mines, horned anti-boat mines, buried bombs and torpedo warheads"], ["Where", "on routes vehicles needed to leave the beach"]],
      text: ["Sherman tanks were vital for knocking out bunkers, so the Japanese worked hard to stop them. Large buried bombs could flip a tank over.", "Metal detectors worked badly in the volcanic soil. Marines crawled forward and felt for mines with bayonets."] },
    pillbox: { name: "Beach pillbox", side: "jp", sub: "Reinforced concrete under a mound of sand",
      facts: [["Walls", "up to about 4 feet thick"], ["Opening", "small, and often facing along the beach"], ["Weapon", "usually a machine gun"]],
      text: ["From the sea, a pillbox looked like one more sand dune. Because its opening faced sideways, naval guns could not hit it. It fired on Marines from the side as they passed.", "Kuribayashi thought pillboxes near the beach were a waste of concrete. The navy insisted, so some were built."] },
    blockhouse: { name: "Concrete blockhouse", side: "jp", sub: "A bigger bunker, guarding the airfield",
      facts: [["Weapons", "machine guns, 47 mm anti-tank guns, sometimes larger guns"], ["Destroyed by", "direct hits from ships and tanks, or explosives placed by hand"]],
      text: ["Blockhouses covered the slope above the beach, so men who made it over the last terrace walked straight into their fire.", "John Basilone was awarded the Navy Cross for destroying one on D-Day, before he was killed."] },
    coastgun: { name: "Coast-defense gun in a casemate", side: "jp", sub: "At both ends of the landing beaches",
      facts: [["Number", "33 naval guns of 80 mm or larger on the island"], ["Location", "caves and concrete at Suribachi and the Quarry (shown here behind the beach)"]],
      text: ["These guns were built to sink ships and landing craft. Two days before the landing, some fired at small Navy gunboats and gave themselves away. U.S. battleships spent the next day destroying them. If they had stayed hidden until D-Day, the landing could have been far worse."] },
    crossfire: { name: "Artillery & mortar fire", side: "jp", sub: "From Suribachi and from the northern plateau",
      facts: [["Began in force", "about one hour after the landing"], ["Aimed", "in advance, at measured points on the beach"]],
      text: ["Kuribayashi gave his gunners strict orders: do not fire until the beach is full. When the barrage came, shells fell on almost every part of the shore at once.", "Because mortar shells fall steeply, hiding behind a terrace did not help much."] },
    airfield: { name: "Airfield No. 1", side: "nt", sub: "Just behind the beach, on higher ground",
      facts: [["Planned", "to be overrun on D-Day"], ["Captured", "February 20 (D+1)"]],
      text: ["The runway lay only about half a mile from the shore, on top of the slope. Once captured, it was repaired by Seabees and used by U.S. planes while the battle continued farther north."] },

    // ---------- the caves
    flametank: { name: "Flame-throwing tank", side: "us", sub: "A Sherman tank that shoots burning fuel",
      facts: [["Number", "8 at the start"], ["Range", "up to about 150 yards"]],
      text: ["These tanks shot thickened fuel into caves and bunkers. Marines considered them one of the best weapons on the island, but there were never enough. Rough ground and mines often kept them from getting close.", "It was a terrible weapon, and it shows how brutal the fighting was. Many defenders would not surrender, and Marines saw no other way to clear the caves."] },
    team: { name: "Marine assault team", side: "us", sub: "Riflemen, flamethrower, explosives",
      facts: [["Step 1", "riflemen fire at the opening so no one can shoot back"], ["Step 2", "a flamethrower or bazooka man moves close"], ["Step 3", "engineers throw in explosives and seal the cave"]],
      text: ["Marines called it the \"blowtorch and corkscrew\" method. It worked, but it was slow and dangerous. Flamethrower operators had some of the highest losses of anyone on the island.", "Sometimes interpreters used loudspeakers to ask the defenders to surrender. A few did."] },
    spider: { name: "Spider hole", side: "jp", sub: "A hidden one-man foxhole with a lid",
      facts: [["Use", "let the enemy walk past, then fire from behind"]],
      text: ["Some holes connected to tunnels, so a soldier could shoot, disappear and come up somewhere else. This meant Marines could be hit from behind in places they thought were clear."] },
    dugtank: { name: "Dug-in tank", side: "jp", sub: "26th Tank Regiment",
      facts: [["Number", "about 24"], ["Gun", "37, 47 or 57 mm"]],
      text: ["Only the turret showed above the ground. Lt. Col. Nishi had wanted to use his tanks in fast counterattacks. Kuribayashi made him bury them, because they could not survive in the open against American tanks and planes."] },
    cavegun: { name: "Gun in a cave", side: "jp", sub: "Rolled out to fire, rolled back to hide",
      facts: [["Protection", "solid rock, sometimes with steel doors"], ["Covered by", "machine guns and riflemen on every side"]],
      text: ["A crew could fire a few shots and disappear before American spotters found the flash. Even a battleship shell usually hit only the cliff face. Ground troops had to climb up and close the cave themselves."] },
    lookout: { name: "Observation post", side: "jp", sub: "The eyes of the artillery",
      facts: [["Connected by", "telephone wire run through the tunnels"], ["Best sites", "Mount Suribachi, Hill 382, Turkey Knob"]],
      text: ["Hidden observers watched the Marines and told gunners behind the hill where to aim. That is why capturing the high ground mattered so much: it blinded the enemy's guns."] },
    aagun: { name: "Anti-aircraft gun", side: "jp", sub: "Turned against tanks and troops",
      facts: [["Number", "about 300 of all sizes"]],
      text: ["These guns were made to shoot at planes. They fired fast and were very accurate, so they were also deadly against tanks and infantry when their barrels were lowered."] },
    spigot: { name: "320 mm spigot mortar", side: "jp", sub: "Marines called its shell the \"flying ashcan\"",
      facts: [["Shell", "675 pounds, fitted over the outside of the tube"], ["Range", "about 1,440 yards"], ["Lifespan", "a launcher wore out after 5 or 6 shots"], ["Number", "12"]],
      text: ["It sat in a pit on the back (reverse) slope of a hill, where ships and tanks could not see it. The shell was huge and wobbled as it flew. It made a giant hole but often missed."] },
    tunnel: { name: "Tunnel network", side: "jp", sub: "About 11 miles, dug mostly by hand",
      facts: [["Planned", "17 miles; about 11 finished"], ["Depth", "often 30 to 40 feet or more"], ["Exits", "many; one cave 800 feet long had 14"]],
      text: ["Tunnels protected the defenders from bombs and let them move without being seen. Sealing one entrance did not end the fight, because there was usually another way out.", "Turns and openings at different levels were designed to weaken the blast of an explosion."] },
    hq: { name: "Underground headquarters", side: "jp", sub: "Command, radio and telephone center",
      facts: [["Example", "Kuribayashi's communications blockhouse: 150 by 70 feet, with a 10-foot-thick roof"], ["Entrance", "a tunnel about 500 feet long"]],
      text: ["From here, commanders could direct the battle even while the surface was being bombed. As the Marines cut the telephone lines and captured hills, small groups lost contact and had to fight alone."] },
    quarters: { name: "Living space & aid station", side: "jp", sub: "Where thousands of men lived for months",
      facts: [["Water", "rationed; it came from rain and a few salty wells"], ["Conditions", "crowded, dark, hot, little fresh air"]],
      text: ["Soldiers slept, ate and were treated for wounds underground. As the battle went on, water, food and medicine ran out. Letters that survived show that many were ordinary men with families, who did not expect to go home."] },
    heat: { name: "Heat & sulfur fumes", side: "nt", sub: "Iwo Jima means \"Sulfur Island\"",
      facts: [["Temperature", "up to about 120–140 °F (50–60 °C) in some tunnels"], ["Digging", "men could often work only a few minutes at a time"]],
      text: ["The island is an active volcano. Steam and sulfur gas leak out of the ground. Diggers wore gas masks and rubber-soled shoes. Marines later used the hot ground to warm their ration cans."] },
    sealed: { name: "Sealed cave entrance", side: "us", sub: "Closed with explosives or a bulldozer",
      facts: [["After the battle", "about 3,000 Japanese were still hiding in caves"], ["Last holdouts", "two men, who surrendered in 1949"]],
      text: ["Marines blew entrances shut so no one could use them again. Many of the defenders still lie inside. Japanese and American groups have worked for decades to find and identify remains, and veterans of both sides have held joint ceremonies on the island."] },
  };
  const ORDER = {
    beach: ["ships", "lvt", "surf", "wrecks", "ash", "marines", "terraces", "landmines", "pillbox", "blockhouse", "crossfire", "coastgun", "airfield"],
    caves: ["spider", "flametank", "team", "sealed", "dugtank", "cavegun", "lookout", "tunnel", "quarters", "hq", "heat", "aagun", "spigot"],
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
  const lerpY = (pts, x) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); } return pts[pts.length - 1][1]; };

  // ------------------------------------------------------------------ the landing beach
  const SEA = 350;
  const GROUND = [[0, 470], [250, 462], [330, 430], [400, SEA], [500, 336], [545, 332], [575, 304], [670, 300], [700, 270], [800, 266], [835, 236], [960, 230], [1120, 214], [1300, 210]];
  function drawBeach(svg, pick) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", "0 80 1300 400");
    el("rect", { x: 0, y: 0, width: 1300, height: 500, class: "o-sky" }, svg);
    el("text", { x: 14, y: 100, class: "o-head", text: "◀ the ocean (southeast)" }, svg);
    el("text", { x: 1286, y: 100, class: "o-head", "text-anchor": "end", text: "inland ▶" }, svg);
    el("rect", { x: 0, y: SEA, width: 410, height: 150, class: "o-water deep" }, svg);
    el("path", { class: "o-surface", d: `M0 ${SEA} ` + "q12 -5 24 0 ".repeat(16) }, svg);
    el("path", { class: "o-ash", d: "M" + GROUND.map((p) => p.join(" ")).join("L") + "L1300 500 L0 500 Z" }, svg);
    el("path", { class: "o-ash2", d: "M" + GROUND.slice(3).map((p) => p.join(" ")).join("L") + "L" + GROUND.slice(3).reverse().map((p) => p[0] + " " + (p[1] + 12)).join("L") + "Z" }, svg);
    el("text", { x: 1290, y: 470, "text-anchor": "end", class: "o-note lt", text: "Schematic. Heights exaggerated; not to scale." }, svg);

    const item = makeItem(svg, pick);
    item("ash", 610, 408, "middle", (g) => {
      el("path", { d: "M430 372 L1080 330 L1080 392 L430 420 Z", class: "o-hit" }, g);
      for (let i = 0; i < 60; i++) el("circle", { cx: 430 + (i * 73) % 640, cy: 372 + (i * 29) % 50 - ((i * 73) % 640) * 0.05, r: 1.3, class: "o-grain" }, g);
    });
    item("ships", 74, 300, "middle", (g) => {
      el("path", { d: "M14 350 L6 336 L138 336 L128 350 Z M44 336 V326 H60 V314 H72 V326 H92 V336 Z M96 336 V329 H112 V336 Z M22 336 V329 H38 V336 Z", class: "o-ship" }, g);
      el("path", { d: "M106 331 L128 326 M34 331 L50 327", class: "o-barrel thin" }, g);
      el("rect", { x: 4, y: 306, width: 138, height: 46, class: "o-hit" }, g);
    }, null, "Bombardment ships");
    const naval = el("g", {}, svg);
    for (const [x, h] of [[640, 130], [760, 118], [900, 108]]) el("path", { d: `M128 324 Q${(128 + x) / 2} ${h} ${x} ${lerpY(GROUND, x) - 6}`, class: "o-shellpath" }, naval);
    const lvtG = item("lvt", 225, 262, "middle", (g) => {
      const b = el("g", {}, g);
      el("path", { d: "M-46 4 L40 4 L54 -14 L50 -28 L-50 -28 L-54 -10 Z", class: "o-lvt" }, b);
      for (let i = 0; i < 6; i++) el("circle", { cx: -38 + i * 15, cy: 0, r: 4.5, class: "o-wheel" }, b);
      for (let i = 0; i < 4; i++) el("circle", { cx: -28 + i * 17, cy: -32, r: 4, class: "o-helmet" }, b);
      b.setAttribute("transform", "translate(225 354)");
    }, [[225, 318]], "LVT amphibian tractor");
    item("surf", 300, 445, "middle", (g) => {
      el("path", { d: "M330 350 q14 -30 40 -20 q-16 4 -12 20 M372 350 q10 -22 28 -14 q-12 4 -8 14", class: "o-surf" }, g);
      el("path", { d: "M270 350 L410 350 L330 440 L250 450 Z", class: "o-hit" }, g);
    }, null, "Steep shore & plunging surf");
    const wreckG = item("wrecks", 420, 222, "middle", (g) => {
      el("path", { d: "M392 352 L446 336 L440 314 L388 330 Z", class: "o-boat" }, g);
      el("path", { d: "M440 314 L446 336 L462 338", class: "o-barrel thin" }, g);
      el("path", { d: "M462 343 L500 338 L498 322 L478 320 L474 330 L460 332 Z", class: "o-tankbody us" }, g);
    }, [[420, 314]]);
    const men = [];
    item("marines", 545, 250, "middle", (g) => {
      el("path", { d: "M480 290 L670 262 L670 300 L575 304 L545 332 L480 338 Z", class: "o-hit" }, g);
      for (const x of [470, 508, 526, 540, 492, 590, 606, 556, 622, 636, 650, 716, 732, 750]) {
        const m = el("g", {}, g); figure(m, x, lerpY(GROUND, x) + 2, "o-person"); men.push(m);
      }
    }, [[545, 288]]);
    item("terraces", 760, 172, "middle", (g) => {
      for (const [a, b] of [[4, 6], [7, 8], [9, 10]]) { const p = GROUND.slice(a, b + 1); el("path", { d: "M" + p.map((q) => q.join(" ")).join("L"), class: "o-terrace" }, g); }
      el("path", { d: "M690 300 V270", class: "o-dim" }, g);
      el("text", { x: 700, y: 292, class: "o-tiny lt", text: "up to 15 ft" }, g);
    }, [[690, 276], [820, 246]]);
    item("landmines", 790, 340, "middle", (g) => {
      for (const x of [585, 640, 712, 742, 772]) {
        const y = lerpY(GROUND, x) + 9;
        el("path", { d: `M${x - 7} ${y} Q${x} ${y - 9} ${x + 7} ${y} Z`, class: "o-mine" }, g);
        el("path", { d: `M${x - 3} ${y - 5} l-2 -4 M${x + 3} ${y - 5} l2 -4`, class: "o-horn" }, g);
      }
    }, [[772, 282], [742, 282]], "Buried mines");
    item("pillbox", 850, 140, "middle", (g) => {
      el("path", { d: "M838 236 Q850 206 884 204 Q922 206 932 232 Z", class: "o-ashmound" }, g);
      el("rect", { x: 858, y: 212, width: 48, height: 20, class: "o-concrete" }, g);
      el("rect", { x: 860, y: 218, width: 12, height: 5, class: "o-slit" }, g);
    }, [[878, 204]]);
    item("blockhouse", 985, 172, "middle", (g) => {
      el("path", { d: "M940 230 Q955 194 1000 190 Q1050 192 1062 220 Z", class: "o-ashmound" }, g);
      el("rect", { x: 962, y: 196, width: 78, height: 32, class: "o-concrete" }, g);
      el("rect", { x: 972, y: 204, width: 60, height: 22, class: "o-dark" }, g);
      el("rect", { x: 958, y: 206, width: 16, height: 6, class: "o-slit" }, g);
      el("path", { d: "M984 210 L944 206", class: "o-barrel thin" }, g);
      figure(g, 1008, 227, "o-jperson");
    }, [[985, 190]]);
    const fireG = item("crossfire", 610, 126, "middle", (g) => {
      const f = el("g", {}, g);
      for (const x of [470, 512, 560, 602, 646, 724]) el("path", { d: `M${1130} 120 Q${(1130 + x) / 2} 40 ${x} ${lerpY(GROUND, x) - 8}`, class: "o-fire" }, f);
      for (const [x, r] of [[452, 20], [505, 24], [558, 20], [604, 26], [650, 20], [728, 22]]) burst(f, x, lerpY(GROUND, x) + 2, r);
      g._f = f;
    }, null, null, true);
    item("coastgun", 1120, 128, "middle", (g) => {
      el("path", { d: "M1072 220 L1080 178 L1168 178 L1178 214 Z", class: "o-concrete" }, g);
      el("path", { d: "M1078 204 L1086 186 L1140 186 L1140 210 L1078 212 Z", class: "o-dark" }, g);
      el("path", { d: "M1118 200 L1056 190", class: "o-barrel" }, g);
      el("rect", { x: 1108, y: 194, width: 26, height: 14, class: "o-steelfill" }, g);
    }, [[1120, 178]], "Coast-defense gun");
    item("airfield", 1240, 162, "middle", (g) => {
      el("path", { d: "M1186 213 L1300 210 L1300 217 L1186 220 Z", class: "o-runway" }, g);
      el("path", { d: "M1212 206 L1262 202 L1270 190 L1274 190 L1274 203 L1260 208 Z M1228 205 L1244 197 L1252 197 L1242 205 Z", class: "o-ship" }, g);
      el("rect", { x: 1186, y: 184, width: 114, height: 36, class: "o-hit" }, g);
    }, [[1240, 196]]);

    // minutes before (-) or after H-Hour
    function setTime(t) {
      const n = t < 0 ? 0 : t < 10 ? 3 : t < 30 ? 6 : t < 60 ? 11 : 14;
      men.forEach((m, i) => { m.style.display = i < n && !(t < 60 && i > 10) ? "" : "none"; });
      naval.style.display = t <= 30 ? "" : "none";
      fireG._f.style.display = t >= 60 ? "" : "none";
      wreckG.classList.toggle("o-faint", t < 30);
      lvtG.classList.toggle("o-faint", t < -20);
    }
    return { setTime };
  }

  // ------------------------------------------------------------------ a fortified hill, cut open
  const HILL = [[0, 330], [250, 326], [330, 306], [420, 268], [520, 226], [600, 186], [680, 160], [760, 164], [840, 196], [930, 246], [1010, 290], [1100, 312], [1300, 316]];
  function drawCaves(svg, pick) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", "0 70 1300 440");
    el("rect", { x: 0, y: 0, width: 1300, height: 520, class: "o-sky" }, svg);
    el("text", { x: 14, y: 92, class: "o-head", text: "◀ SOUTH: the Marines' side" }, svg);
    el("text", { x: 1286, y: 92, class: "o-head", "text-anchor": "end", text: "NORTH: the hidden (reverse) slope ▶" }, svg);
    el("path", { class: "o-rock", d: "M" + HILL.map((p) => p.join(" ")).join("L") + "L1300 520 L0 520 Z" }, svg);
    el("path", { class: "o-rocktop", d: "M" + HILL.map((p) => p.join(" ")).join("L") + "L" + [...HILL].reverse().map((p) => p[0] + " " + (p[1] + 7)).join("L") + "Z" }, svg);
    el("text", { x: 1290, y: 500, "text-anchor": "end", class: "o-note lt", text: "Schematic cutaway. Not to scale." }, svg);

    const item = makeItem(svg, pick);
    item("tunnel", 625, 338, "middle", (g) => {
      const T = ["M338 318 L430 346 L860 346 L1010 300", "M505 246 L560 300 L560 346 L470 430 L800 430", "M700 176 L700 346 L800 430 L950 430 L950 330", "M70 334 L110 380 L300 380 L430 346", "M860 214 L860 346"];
      for (const d of T) el("path", { d, class: "o-tunnelwall" }, g);
      for (const d of T) el("path", { d, class: "o-tunnel" }, g);
      el("path", { d: "M690 200 h8 M690 214 h8 M690 228 h8 M690 242 h8 M690 256 h8 M690 270 h8 M690 284 h8 M690 298 h8 M690 312 h8", class: "o-ladder" }, g);
    });
    item("spider", 70, 226, "middle", (g) => {
      el("path", { d: "M60 332 L62 352 L80 352 L82 332 Z", class: "o-dark" }, g);
      el("path", { d: "M58 330 L80 312", class: "o-lid" }, g);
      el("circle", { cx: 70, cy: 334, r: 4, class: "o-jperson-head" }, g);
      el("path", { d: "M65 332 q5 -6 10 0", class: "o-jperson-helmet" }, g);
    }, [[70, 312]]);
    item("flametank", 170, 262, "middle", (g) => {
      el("path", { d: "M116 326 L110 312 L122 302 L206 302 L216 312 L208 326 Z", class: "o-tankbody us" }, g);
      el("path", { d: "M140 302 L146 286 L184 286 L190 302 Z", class: "o-tankbody us" }, g);
      for (let i = 0; i < 6; i++) el("circle", { cx: 126 + i * 15, cy: 321, r: 5, class: "o-wheel" }, g);
      el("path", { d: "M186 293 L214 291", class: "o-barrel" }, g);
      el("path", { d: "M214 291 Q264 284 330 312 Q270 306 214 291 Z M230 291 Q276 294 330 315 Q268 310 230 291 Z", class: "o-flame" }, g);
    }, [[166, 286]]);
    item("team", 310, 196, "middle", (g) => { // working from above the cave mouth
      for (const x of [352, 374]) figure(g, x, lerpY(HILL, x) + 1, "o-person");
      el("rect", { x: 343, y: 278, width: 6, height: 14, rx: 2, class: "o-steelfill" }, g);
      el("rect", { x: 336, y: 250, width: 50, height: 48, class: "o-hit" }, g);
    }, [[352, 256]]);
    item("sealed", 215, 440, "middle", (g) => {
      for (const [x, y, r] of [[298, 374, 9], [310, 384, 10], [322, 374, 9], [306, 366, 7], [318, 388, 7]]) el("circle", { cx: x, cy: y, r, class: "o-boulder" }, g);
    }, [[304, 390]], "Sealed by explosives");
    item("dugtank", 420, 158, "middle", (gg) => {
      const g = el("g", { transform: "translate(26 -12)" }, gg);
      el("path", { d: "M382 288 L386 306 L452 284 L446 262 Z", class: "o-dark" }, g);
      el("path", { d: "M390 284 L440 262 L444 274 L394 296 Z", class: "o-tankbody" }, g);
      el("path", { d: "M400 278 L404 264 L424 256 L432 266 Z", class: "o-tankbody" }, g);
      el("path", { d: "M404 268 L376 276", class: "o-barrel thin" }, g);
    }, [[440, 244]]);
    item("cavegun", 520, 126, "middle", (g) => {
      el("path", { d: "M488 240 L500 212 L552 210 L560 236 L500 252 Z", class: "o-dark" }, g);
      el("rect", { x: 514, y: 220, width: 26, height: 12, class: "o-steelfill" }, g);
      el("circle", { cx: 528, cy: 236, r: 7, class: "o-wheel" }, g);
      el("path", { d: "M516 226 L470 232", class: "o-barrel" }, g);
      el("path", { d: "M494 214 L486 200", class: "o-door" }, g);
    }, [[522, 210]]);
    item("lookout", 660, 112, "middle", (g) => {
      el("rect", { x: 680, y: 150, width: 42, height: 24, rx: 3, class: "o-concrete" }, g);
      el("rect", { x: 680, y: 157, width: 24, height: 5, class: "o-slit" }, g);
      figure(g, 706, 176, "o-jperson");
      el("path", { d: "M680 160 L300 292", class: "o-fire" }, g);
    }, [[694, 150]]);
    item("quarters", 520, 474, "middle", (g) => {
      el("rect", { x: 430, y: 406, width: 170, height: 48, rx: 5, class: "o-room" }, g);
      for (const x of [442, 484, 526]) { el("rect", { x, y: 436, width: 34, height: 5, class: "o-logs" }, g); el("rect", { x, y: 422, width: 34, height: 5, class: "o-logs" }, g); }
      figure(g, 580, 452, "o-jperson");
    });
    item("hq", 800, 480, "middle", (g) => {
      el("rect", { x: 712, y: 394, width: 176, height: 66, rx: 3, class: "o-concrete" }, g);
      el("rect", { x: 722, y: 408, width: 156, height: 44, class: "o-room" }, g);
      el("rect", { x: 752, y: 434, width: 56, height: 5, class: "o-logs" }, g);
      el("rect", { x: 842, y: 424, width: 22, height: 16, class: "o-steelfill" }, g);
      figure(g, 742, 451, "o-jperson"); figure(g, 822, 451, "o-jperson");
    }, null, "Headquarters");
    item("heat", 1080, 460, "middle", (g) => {
      el("path", { d: "M1030 440 q-8 -14 0 -28 q8 -14 0 -28 M1056 440 q-8 -14 0 -28 q8 -14 0 -28 M1082 440 q-8 -14 0 -28 q8 -14 0 -28 M1108 440 q-8 -14 0 -28 q8 -14 0 -28", class: "o-steam" }, g);
      el("rect", { x: 1010, y: 376, width: 120, height: 70, class: "o-hit" }, g);
    });
    item("aagun", 850, 134, "middle", (g) => {
      el("path", { d: "M838 200 L848 176 L876 176 L888 218 Z", class: "o-steelfill" }, g);
      el("path", { d: "M862 178 L812 160 M866 174 L818 154", class: "o-barrel thin" }, g);
    }, [[858, 176]]);
    item("spigot", 1090, 176, "middle", (g) => {
      el("path", { d: "M1034 298 L1042 336 L1096 338 L1104 314 Z", class: "o-dark" }, g);
      el("path", { d: "M1072 334 L1056 300", class: "o-barrel" }, g);
      el("path", { d: "M1040 304 L1066 294 L1052 256 Q1034 244 1026 266 Z", class: "o-shell" }, g);
      el("path", { d: "M1040 250 Q900 60 640 90 Q440 110 330 200", class: "o-shellpath jp" }, g);
    }, [[1056, 258]], null, true);
    return {};
  }

  return { DEF, ORDER, drawBeach, drawCaves };
})();
