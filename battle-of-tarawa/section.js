// Side views (cross-sections) of Betio's defenses: the lagoon (north) shore where the Marines landed,
// and the ocean (south and west) shore where the Japanese expected them. Schematic, not to scale:
// heights are greatly exaggerated and the reef is shortened.
window.TARAWA_SECTION = (() => {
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
    // lagoon side
    lagoon: { name: "The lagoon", side: "nt", sub: "Calm water inside the atoll",
      facts: [["Depth", "deep enough for ships and landing craft"], ["Entry", "through a gap in the reef north of Betio, swept by minesweepers"]],
      text: ["Inside the atoll the water is calm, which made it easier to load and steer small boats. But between the deep lagoon and the beach lay hundreds of yards of shallow reef."] },
    lcvp: { name: "Higgins boat (LCVP)", side: "us", sub: "A plywood landing craft with a steel ramp",
      facts: [["Carried", "about 36 Marines"], ["Needed", "about 3½–4 feet of water when loaded"], ["At Tarawa", "4th and later waves, and all reserves"]],
      text: ["Higgins boats could not cross the reef unless the tide covered it with enough water. On November 20 and 21 it did not. Boats grounded at the reef's edge, dropped their ramps, and Marines climbed out to wade 500 yards or more to the beach, holding rifles and radios over their heads.", "Move the tide slider to see what the planners expected (about 5 feet) and what happened (about 3 feet)."] },
    reef: { name: "The reef flat", side: "nt", sub: "500–1,000 yards of coral, shown much shorter here",
      facts: [["Tide on Nov. 20", "a neap tide: the water barely rose all day"], ["Warning", "Maj. Frank Holland, a New Zealander who had lived in the Gilberts for years, warned there might be only about 3 feet of water"]],
      text: ["The planners used tide tables and the memories of people who had lived or sailed in the islands. Most expected about 5 feet of water over the reef at the planned landing time. Maj. Frank Holland warned that the tides at that time of year were unpredictable and might give only 3 feet. Some called it \"the dodging tide.\"", "Col. Shoup warned his Marines there was a 50–50 chance they would have to wade. The landing was not postponed, partly because waiting for better tides would delay the whole Central Pacific offensive and give the Japanese more time."],
      know: "The water over the reef did not rise enough for boats until Day 3, November 22, when it was no longer needed." },
    lvt: { name: "Amphibian tractor (LVT \"amtrac\")", side: "us", sub: "A tracked boat that can crawl over coral",
      facts: [["Number", "about 125: 75 LVT-1s and 50 newer LVT-2s"], ["Carried", "about 20 Marines"], ["Losses", "about half knocked out by the end of Day 1"]],
      text: ["The LVTs were the only vehicles that could carry men over the reef. They had been built to haul supplies, not to assault beaches. The older LVT-1s had no armor; Marines bolted thin steel plates on the newer LVT-2s just before the battle.", "Anti-boat guns holed many of them on the reef. Most could not climb the seawall, so the Marines had to jump out over the sides at the water's edge, under fire. Survivors shuttled back and forth to pick up men stranded at the reef's edge."] },
    wading: { name: "Marines wading ashore", side: "us", sub: "Hundreds of yards in the open, under fire",
      facts: [["Load", "rifle, ammunition, grenades, often a heavy pack or equipment"], ["Distance", "500 yards or more"]],
      text: ["Men in waist- or chest-deep water could not run or take cover, and their radios and weapons got soaked. Machine guns from the shore and from wrecks on the reef fired on them. Many were killed or wounded before reaching the beach, and some drowned in shell holes in the reef.", "The waves of reserves that waded ashore on Day 1 and on the morning of Day 2 suffered some of the heaviest losses of the battle."] },
    wire: { name: "Wire and log obstacles", side: "jp", sub: "In the shallows in front of the lagoon beaches",
      facts: [["Made of", "barbed wire on posts, and fences of coconut logs"], ["Purpose", "hold attackers in the water, in the machine guns' fields of fire"]],
      text: ["The Japanese placed obstacles so that boats and wading men would be slowed down or steered into lanes covered by guns. On the lagoon side, these defenses were still unfinished in November 1943."] },
    seawall: { name: "Coconut-log seawall", side: "jp", sub: "About 3–5 feet high",
      facts: [["Made of", "coconut logs, braced and backfilled with coral sand"], ["Effect", "stopped most LVTs; the only cover on the beach"]],
      text: ["The seawall turned the beach into a narrow trap. Marines pressed against it for cover, but anyone who climbed over it was exposed to machine guns only a few yards away. Japanese grenades were thrown over from the other side.", "Getting over the wall, in small groups led by junior officers and sergeants, was the key to every advance on Day 1."] },
    pillbox: { name: "Machine-gun pillbox", side: "jp", sub: "Coconut logs, coral sand and concrete",
      facts: [["Number", "about 500 pillboxes and firing positions on the island"], ["Walls", "layers of coconut logs and sand, several feet thick; some concrete and steel"], ["Weapons", "7.7 mm and 13 mm machine guns"]],
      text: ["Pillboxes were dug in low, with narrow firing slits facing the reef and the beach. Their fields of fire overlapped (interlocking fire), so attackers were hit from several directions at once.", "Coconut logs are tough and springy, and loose sand soaks up explosions, so even direct hits by shells often did little damage. To destroy one, Marines usually crept close and used grenades, TNT charges and flamethrowers, or had a tank fire into the slit point-blank."] },
    antiboat: { name: "Anti-boat gun", side: "jp", sub: "37 mm, 70 mm or 75 mm gun behind logs and sand",
      facts: [["Number", "about 40 field and anti-boat guns on the island"], ["Target", "LVTs and landing craft on the reef"]],
      text: ["These small guns were sited to fire straight across the reef. They were deadly against the thin-hulled LVTs and the boats stuck at the reef's edge. Some were built into the seawall itself."] },
    trench: { name: "Trenches", side: "jp", sub: "Connecting every position",
      facts: [["Use", "move, resupply and fall back under cover"]],
      text: ["The trench network let defenders move between positions without being seen and go back into positions the Marines thought were cleared. Marines learned to destroy or occupy each position as they passed it."] },
    tankpit: { name: "Dug-in Type 95 tank", side: "jp", sub: "Used as a small armored pillbox",
      facts: [["Number", "14 light tanks on Betio"], ["Gun", "37 mm and a machine gun"]],
      text: ["Japanese light tanks were weakly armored. Most were dug in so only the turret showed, making a small, hard-to-hit gun position. All 14 were destroyed."] },
    bombproof: { name: "Bunkers & bombproof shelters", side: "jp", sub: "Reinforced concrete buried under sand",
      facts: [["Walls and roof", "reinforced concrete several feet thick, covered by mounds of sand"], ["Examples", "Shibasaki's two-story command bunker; the bombproof near the Burns-Philp wharf"]],
      text: ["Large bunkers sheltered troops during the bombardment and served as headquarters and command posts. Naval shells and bombs barely scratched them. The defenders came out to man their guns as soon as the bombardment lifted.", "Marines took them with teams of riflemen, engineers with explosives and flamethrowers, and tanks, sometimes climbing on top to drop charges down the air vents."] },
    crossfire: { name: "Interlocking fire", side: "jp", sub: "The dashed red lines",
      facts: [["Idea", "every part of the reef and beach covered by more than one gun"]],
      text: ["The Japanese planned their fields of fire so that attackers could never be out of sight of at least two guns. A gun knocked out on one side would still leave its neighbors firing into the same area."] },
    // ocean side
    ocean: { name: "The open ocean & surf", side: "nt", sub: "Where the Japanese expected the attack",
      facts: [["Waves", "ocean swell breaking on the reef edge"], ["Big ships", "could come close; the bottom drops steeply"]],
      text: ["The south and west shores face the open Pacific. Ships could approach easily, so the Japanese expected the landing to come from here, and pointed their heaviest guns and obstacles this way.", "For the Americans, landing through ocean surf in small boats was dangerous, and the obstacles here were complete. That is a main reason they chose the lagoon."] },
    tetra: { name: "Concrete tetrahedrons", side: "jp", sub: "Pyramid-shaped blocks on the reef",
      facts: [["Purpose", "rip open or stop boats and tanks"], ["Where", "ocean-side reef (south and west)"]],
      text: ["Rows of concrete pyramids on the reef would tear the bottoms out of landing craft at high tide, or stop tracked vehicles. They were placed where the guns ashore could fire on anything stuck among them."] },
    seamines: { name: "Mines on the reef", side: "jp", sub: "Anti-boat mines",
      facts: [["Where", "mainly on the ocean side"]],
      text: ["Mines were set among the obstacles to blow up boats. The lagoon side had few or none in place yet, another reason for the American choice of beaches."] },
    wire_s: { name: "Double-apron barbed wire", side: "jp", sub: "Wire fences sloping both ways",
      facts: [["Cleared with", "wire cutters and Bangalore torpedoes (explosive tubes)"]],
      text: ["Barbed-wire entanglements on the reef and beach held attackers in place under fire. On Green Beach, Marines of Ryan's group had to clear wire and mines before fresh battalions could land there."] },
    barricade: { name: "Log barricade", side: "jp", sub: "A fence of coconut logs at the water's edge",
      facts: [["Purpose", "stop vehicles and channel attackers into gun lanes"]],
      text: ["Log fences and walls along the ocean beaches did the same job as the seawall on the lagoon side: they stopped vehicles at the water's edge where guns could hit them."] },
    landmines: { name: "Land mines", side: "jp", sub: "Buried on the beaches",
      facts: [["Types", "anti-tank and anti-personnel mines"]],
      text: ["Mines were buried in the sand of the ocean beaches and some inland approaches. Marine engineers had to find and clear them, by probing the sand with bayonets, before vehicles could move safely."] },
    ditch: { name: "Anti-tank ditch", side: "jp", sub: "A trench too wide for tanks to cross",
      facts: [["Where", "behind some beaches and across the island"]],
      text: ["Anti-tank ditches and tank traps were dug to stop vehicles that got ashore. One Marine Sherman fell into a tank trap on Day 1."] },
    gun8: { name: "8-inch coast-defense gun", side: "jp", sub: "A big naval gun in a turret on a concrete emplacement",
      facts: [["Number", "4 (two at the southwest corner, two on the southeast shore)"], ["Made by", "Vickers (Britain); bought by Japan about 1905"], ["Shell", "about 250 pounds (113 kg)"]],
      text: ["These guns could hit ships miles out at sea. With about ten smaller coast-defense guns, they were meant to keep the American fleet away. Before dawn on Day 1 they opened fire on the transports.", "But they were no match for the battleships. Within the first hours of the battle they were knocked out by naval gunfire and bombs. One kept firing now and then into Day 2."] },
    aa127: { name: "Dual-purpose & anti-aircraft guns", side: "jp", sub: "Twin 127 mm (5-inch) guns and smaller AA guns",
      facts: [["Dual purpose", "could fire at aircraft or at ships"], ["Also", "13 mm heavy machine guns for anti-aircraft fire"]],
      text: ["Anti-aircraft guns protected the airfield from American bombers. Some could also fire at ships and boats. Like the coast-defense guns, those in the open were mostly destroyed by the bombardment."] },
    pillbox_s: { name: "Pillboxes on the ocean side", side: "jp", sub: "Facing the open sea",
      facts: [["Built", "the same way as on the lagoon side: logs, sand, concrete"]],
      text: ["The ocean shore had its own ring of pillboxes. When the Marines landed on the lagoon side, Shibasaki moved troops north, but many of these positions still had to be destroyed later, from the land side, as the Marines attacked across and along the island."] },
  };
  const ORDER = {
    north: ["lagoon", "lcvp", "reef", "lvt", "wading", "wire", "seawall", "crossfire", "pillbox", "antiboat", "trench", "tankpit", "bombproof"],
    south: ["ocean", "tetra", "seamines", "wire_s", "barricade", "landmines", "ditch", "gun8", "aa127", "pillbox_s"],
  };

  // ------------------------------------------------------------------ helpers
  function figure(g, x, footY, cls) { // a simple standing soldier, about 48 units = 6 feet
    el("circle", { cx: x, cy: footY - 44, r: 4, class: cls + "-head" }, g);
    el("path", { d: `M${x - 5} ${footY - 46} q5 -6 10 0`, class: cls + "-helmet" }, g);
    el("path", { d: `M${x} ${footY - 40} L${x} ${footY - 20} M${x} ${footY - 20} L${x - 4} ${footY} M${x} ${footY - 20} L${x + 4} ${footY} M${x} ${footY - 34} L${x + 8} ${footY - 44} M${x} ${footY - 34} L${x - 7} ${footY - 26}`, class: cls }, g);
    el("path", { d: `M${x + 6} ${footY - 46} L${x + 12} ${footY - 52}`, class: cls + "-rifle" }, g);
  }
  function makeItem(svg, pick) {
    const g = el("g", {}, svg);
    return (id, lx, ly, anchor, build, leader) => {
      const grp = el("g", { class: "o-item", tabindex: 0, role: "button", "aria-label": DEF[id].name, "data-id": id }, g);
      if (leader) for (const [x1, y1] of leader) el("path", { d: `M${lx} ${ly + 4} L${x1} ${y1}`, class: "o-leader" }, grp);
      build(grp);
      el("text", { x: lx, y: ly, "text-anchor": anchor || "middle", class: "o-label", text: DEF[id].name.replace(/ \(.*\)$/, "").replace(/^Bunkers & /, "") }, grp);
      grp.addEventListener("click", (ev) => { ev.stopPropagation(); pick(id); });
      grp.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(id); } });
      return grp;
    };
  }
  function pillbox(g, x, y, w, facing) {
    // a low mound of sand over log layers, firing slit toward the sea (left)
    el("path", { d: `M${x} ${y} Q${x + w * 0.15} ${y - 30} ${x + w / 2} ${y - 32} Q${x + w * 0.85} ${y - 30} ${x + w} ${y} Z`, class: "o-sandmound" }, g);
    for (let i = 0; i < 3; i++) el("rect", { x: x + w * 0.18, y: y - 24 + i * 7, width: w * 0.64, height: 5, rx: 2.5, class: "o-logs" }, g);
    el("rect", { x: facing < 0 ? x + w * 0.16 : x + w * 0.7, y: y - 17, width: w * 0.14, height: 4, class: "o-slit" }, g);
  }

  // ------------------------------------------------------------------ lagoon (north) shore
  const REEF_Y = 345, FT = 8, EDGE = 262, BEACH0 = 800, BEACH1 = 850, LAND_Y = 318, WALL_X = 860, WALL_TOP = 286;
  function drawNorth(svg, pick) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", "0 95 1300 375");
    const add = (t, a) => el(t, a, svg);
    add("rect", { x: 0, y: 0, width: 1300, height: 470, class: "o-sky" });
    el("text", { x: 14, y: 116, class: "o-head", text: "◀ NORTH: the lagoon" }, svg);
    el("text", { x: 1286, y: 116, class: "o-head", "text-anchor": "end", text: "inland (toward the airfield) ▶" }, svg);
    const water = add("rect", { x: 0, y: 300, width: 900, height: 200, class: "o-water" });
    const surface = add("path", { class: "o-surface" });
    // ground: lagoon floor, reef face, reef flat, beach, land
    add("path", { class: "o-reef", d: `M0 450 L200 452 C230 450 248 420 ${EDGE} ${REEF_Y} L${BEACH0} ${REEF_Y} L${BEACH0} 470 L0 470 Z` });
    add("path", { class: "o-sand", d: `M${BEACH0} ${REEF_Y} L${BEACH1} ${LAND_Y} L${WALL_X} ${LAND_Y} L${WALL_X} 470 L${BEACH0} 470 Z` });
    add("path", { class: "o-land", d: `M${WALL_X} ${WALL_TOP} L1300 ${WALL_TOP + 6} L1300 470 L${WALL_X} 470 Z` });
    add("path", { class: "o-grass", d: `M${WALL_X + 14} ${WALL_TOP} L1300 ${WALL_TOP + 6} L1300 ${WALL_TOP + 11} L${WALL_X + 14} ${WALL_TOP + 5} Z` });
    // tide marks
    const tideG = el("g", {}, svg);
    for (const [ft, txt] of [[5, "planned: about 5 ft"], [3, "actual: about 3 ft"]]) {
      const y = REEF_Y - ft * FT;
      el("path", { d: `M${EDGE} ${y} L${BEACH0} ${y}`, class: "o-tidemark" }, tideG);
      el("text", { x: EDGE + 6, y: y - 3, "text-anchor": "start", class: "o-tiny strong", text: txt }, tideG);
    }
    el("path", { d: `M${EDGE + 8} ${REEF_Y + 12} L${BEACH0 - 8} ${REEF_Y + 12}`, class: "o-dim", "marker-start": "url(#o-arr)", "marker-end": "url(#o-arr)" }, svg);
    el("text", { x: (EDGE + BEACH0) / 2, y: REEF_Y + 28, "text-anchor": "middle", class: "o-note", text: "reef flat: 500–1,000 yards (shortened here)" }, svg);
    const defs = el("defs", {}, svg);
    const mk = el("marker", { id: "o-arr", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M0 0 L10 5 L0 10 Z", class: "o-arrhead" }, mk);

    const item = makeItem(svg, pick);
    item("lagoon", 110, 250, "middle", (g) => {
      el("rect", { x: 0, y: 260, width: 240, height: 180, class: "o-hit" }, g);
      el("text", { x: 110, y: 420, "text-anchor": "middle", class: "o-note", text: "deep water" }, g);
    });
    // Higgins boat: moved by the tide control
    const boatG = item("lcvp", 200, 196, "middle", (g) => {
      const b = el("g", { class: "o-boatg" }, g);
      el("path", { d: "M-62 0 L50 0 L62 -26 L-62 -26 Z", class: "o-boat" }, b);
      el("path", { d: "M50 0 L62 -26 L66 -26 L56 0 Z", class: "o-ramp" }, b);
      for (let i = 0; i < 5; i++) el("circle", { cx: -45 + i * 18, cy: -30, r: 4, class: "o-helmet" }, b);
      g._boat = b;
    }, [[200, 280]]);
    item("reef", 520, 395, "middle", (g) => {
      el("rect", { x: EDGE, y: REEF_Y, width: BEACH0 - EDGE, height: 40, class: "o-hit" }, g);
      el("text", { x: 520, y: 412, "text-anchor": "middle", class: "o-note", text: "coral reef" }, g);
    });
    item("lvt", 470, 232, "middle", (g) => {
      el("path", { d: "M420 340 L520 340 L530 320 L528 304 L414 304 L410 322 Z", class: "o-lvt" }, g);
      for (let i = 0; i < 7; i++) el("circle", { cx: 425 + i * 15, cy: 336, r: 5, class: "o-wheel" }, g);
      for (let i = 0; i < 4; i++) el("circle", { cx: 440 + i * 20, cy: 300, r: 4, class: "o-helmet" }, g);
    }, [[470, 300]]);
    item("wading", 640, 232, "middle", (g) => {
      el("rect", { x: 560, y: 290, width: 170, height: 56, class: "o-hit" }, g);
      for (const x of [580, 615, 660, 700]) figure(g, x, REEF_Y, "o-person");
    }, [[640, 286]]);
    item("wire", 760, 256, "middle", (g) => {
      for (const x of [742, 762, 782]) el("path", { d: `M${x} ${REEF_Y} L${x} ${REEF_Y - 26}`, class: "o-post" }, g);
      el("path", { d: `M740 ${REEF_Y - 22} q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 M740 ${REEF_Y - 10} q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0`, class: "o-wire" }, g);
    }, [[762, 316]]);
    item("seawall", 858, 236, "middle", (g) => {
      el("rect", { x: WALL_X - 2, y: WALL_TOP - 6, width: 16, height: LAND_Y - WALL_TOP + 12, class: "o-hit" }, g);
      for (let i = 0; i < 5; i++) el("rect", { x: WALL_X, y: WALL_TOP + i * 6.4, width: 12, height: 6, rx: 3, class: "o-logs" }, g);
      el("text", { x: WALL_X - 6, y: 304, "text-anchor": "end", class: "o-tiny", text: "3–5 ft" }, g);
    }, [[866, 280]]);
    item("crossfire", 560, 110, "middle", (g) => {
      for (const [x0, y0, x1, y1] of [[905, 268, 300, 312], [905, 268, 600, 330], [1010, 270, 420, 305], [1010, 270, 700, 318]]) el("path", { d: `M${x0} ${y0} L${x1} ${y1}`, class: "o-fire" }, g);
      el("path", { d: "M300 312 L905 268 L600 330 Z", class: "o-hit" }, g);
    }, [[600, 292]]);
    item("pillbox", 930, 196, "middle", (g) => { pillbox(g, 888, WALL_TOP + 2, 80, -1); el("rect", { x: 885, y: 250, width: 86, height: 40, class: "o-hit" }, g); }, [[925, 252]]);
    item("antiboat", 1020, 172, "middle", (g) => {
      el("path", { d: `M985 ${WALL_TOP + 2} L990 ${WALL_TOP - 18} L1050 ${WALL_TOP - 18} L1055 ${WALL_TOP + 2} Z`, class: "o-sandmound" }, g);
      el("rect", { x: 1000, y: WALL_TOP - 30, width: 30, height: 14, rx: 2, class: "o-steelfill" }, g);
      el("path", { d: `M1002 ${WALL_TOP - 24} L966 ${WALL_TOP - 28}`, class: "o-barrel" }, g);
      el("circle", { cx: 1006, cy: WALL_TOP - 12, r: 7, class: "o-wheel" }, g);
    }, [[1020, 258]]);
    item("trench", 1080, 236, "middle", (g) => {
      el("path", { d: `M1066 ${WALL_TOP + 3} L1070 ${WALL_TOP + 30} L1088 ${WALL_TOP + 30} L1092 ${WALL_TOP + 3} Z`, class: "o-dark" }, g);
      figure(g, 1080, WALL_TOP + 30, "o-jperson");
    }, [[1080, 270]]);
    item("tankpit", 1150, 196, "middle", (g) => {
      el("path", { d: `M1112 ${WALL_TOP + 4} L1118 ${WALL_TOP + 22} L1180 ${WALL_TOP + 22} L1186 ${WALL_TOP + 5} Z`, class: "o-dark" }, g);
      el("rect", { x: 1120, y: WALL_TOP - 2, width: 58, height: 18, rx: 3, class: "o-tankbody" }, g);
      el("rect", { x: 1134, y: WALL_TOP - 14, width: 26, height: 13, rx: 3, class: "o-tankbody" }, g);
      el("path", { d: `M1136 ${WALL_TOP - 8} L1104 ${WALL_TOP - 10}`, class: "o-barrel" }, g);
    }, [[1150, 262]]);
    item("bombproof", 1292, 150, "end", (g) => {
      el("path", { d: `M1195 ${WALL_TOP + 6} Q1205 ${WALL_TOP - 70} 1250 ${WALL_TOP - 74} Q1292 ${WALL_TOP - 70} 1300 ${WALL_TOP + 6} Z`, class: "o-sandmound" }, g);
      el("rect", { x: 1218, y: WALL_TOP - 40, width: 64, height: 70, class: "o-concrete" }, g);
      el("rect", { x: 1226, y: WALL_TOP - 32, width: 48, height: 54, class: "o-dark" }, g);
      el("text", { x: 1250, y: WALL_TOP + 50, "text-anchor": "middle", class: "o-tiny", text: "cutaway" }, g);
    }, [[1255, 214]]);
    el("text", { x: 1290, y: 462, "text-anchor": "end", class: "o-note", text: "Schematic. Heights exaggerated; not to scale." }, svg);

    function setTide(ft) {
      const y = REEF_Y - ft * FT;
      const xi = BEACH0 + ((REEF_Y - y) / (REEF_Y - LAND_Y)) * (BEACH1 - BEACH0);
      water.setAttribute("y", y.toFixed(1));
      water.setAttribute("width", xi.toFixed(1));
      surface.setAttribute("d", `M0 ${y} L${xi} ${y}`);
      const floats = ft >= 4;
      // grounded: the boat's keel rests on the reef edge; afloat: it rides over the reef toward the beach
      const bx = floats ? 690 : EDGE - 64, by = floats ? y + 14 : Math.min(REEF_Y + 2, y + 14);
      boatG._boat.setAttribute("transform", `translate(${bx} ${by})`);
      return floats;
    }
    return { setTide };
  }

  // ------------------------------------------------------------------ ocean (south & west) shore
  function drawSouth(svg, pick) {
    svg.replaceChildren();
    svg.setAttribute("viewBox", "0 110 1300 360");
    const add = (t, a) => el(t, a, svg);
    const RY = 350, BE0 = 740, BE1 = 800, LY = 318;
    add("rect", { x: 0, y: 0, width: 1300, height: 470, class: "o-sky" });
    el("text", { x: 14, y: 130, class: "o-head", text: "◀ SOUTH / WEST: the open ocean" }, svg);
    el("text", { x: 1286, y: 130, class: "o-head", "text-anchor": "end", text: "inland ▶" }, svg);
    const wy = 330;
    add("rect", { x: 0, y: wy, width: BE0 + 20, height: 200, class: "o-water deep" });
    add("path", { class: "o-surface", d: `M0 ${wy} q15 -6 30 0 q15 -6 30 0 q15 -6 30 0 q15 -6 30 0 q15 -6 30 0 q15 -6 30 0 q15 -6 30 0 q15 -6 30 0 q15 -6 30 0 q15 -6 30 0 L${BE0 + 10} ${wy}` });
    add("path", { class: "o-surf", d: `M300 ${wy - 2} q10 -16 24 -10 q-8 4 -6 12` });
    add("path", { class: "o-reef", d: `M0 465 L250 462 C285 460 292 420 300 ${RY} L${BE0} ${RY} L${BE0} 470 L0 470 Z` });
    add("path", { class: "o-sand", d: `M${BE0} ${RY} L${BE1} ${LY} L1300 ${LY} L1300 470 L${BE0} 470 Z` });
    add("path", { class: "o-land", d: `M840 ${LY} L1300 ${LY} L1300 470 L840 470 Z` });
    add("path", { class: "o-grass", d: `M840 ${LY} L1300 ${LY} L1300 ${LY + 5} L840 ${LY + 5} Z` });
    el("text", { x: 520, y: RY + 26, "text-anchor": "middle", class: "o-note", text: "reef flat (shortened here) · shown at low tide" }, svg);

    const item = makeItem(svg, pick);
    item("ocean", 140, 250, "middle", (g) => {
      el("rect", { x: 0, y: 290, width: 290, height: 170, class: "o-hit" }, g);
      el("path", { d: "M60 326 L70 312 L150 312 L160 326 Z M95 312 L95 300 L120 300 L120 312 Z", class: "o-ship" }, g);
      el("text", { x: 110, y: 300 - 8, "text-anchor": "middle", class: "o-tiny", text: "U.S. warship (far offshore)" }, g);
    });
    item("tetra", 410, 250, "middle", (g) => {
      for (const x of [340, 385, 430, 475]) el("path", { d: `M${x - 13} ${RY} L${x} ${RY - 26} L${x + 13} ${RY} Z M${x} ${RY - 26} L${x + 4} ${RY}`, class: "o-concrete" }, g);
    }, [[410, 322]]);
    item("seamines", 540, 216, "middle", (g) => {
      for (const x of [520, 560]) {
        el("path", { d: `M${x} ${RY} L${x} ${RY - 12}`, class: "o-post" }, g);
        el("circle", { cx: x, cy: RY - 18, r: 7, class: "o-mine" }, g);
        el("path", { d: `M${x} ${RY - 25} l0 -5 M${x - 7} ${RY - 20} l-4 -3 M${x + 7} ${RY - 20} l4 -3`, class: "o-horn" }, g);
      }
    }, [[540, 322]]);
    item("wire_s", 650, 250, "middle", (g) => {
      el("path", { d: `M610 ${RY} L640 ${RY - 26} L670 ${RY} M640 ${RY - 26} L640 ${RY} M700 ${RY} L670 ${RY - 26} M670 ${RY - 26} L670 ${RY}`, class: "o-post" }, g);
      el("path", { d: `M612 ${RY - 4} L640 ${RY - 26} L670 ${RY - 26} L698 ${RY - 4} M620 ${RY - 10} L690 ${RY - 10} M626 ${RY - 16} L684 ${RY - 16}`, class: "o-wire" }, g);
    }, [[655, 318]]);
    item("barricade", 742, 200, "middle", (g) => {
      for (let i = 0; i < 6; i++) el("rect", { x: 744 + i * 6, y: RY - 30 - i * 5 + (i * 5), width: 5, height: 30 - i * 3, rx: 2, class: "o-logs" }, g);
    }, [[756, 318]]);
    item("landmines", 800, 410, "middle", (g) => {
      for (const x of [770, 790, 812, 830]) el("rect", { x: x - 6, y: (x < BE1 ? RY - (x - BE0) / (BE1 - BE0) * (RY - LY) : LY) + 6, width: 12, height: 5, rx: 2, class: "o-mine" }, g);
    }, [[800, 334]]);
    item("ditch", 875, 230, "middle", (g) => {
      el("path", { d: `M852 ${LY} L862 ${LY + 30} L888 ${LY + 30} L898 ${LY} Z`, class: "o-dark" }, g);
    }, [[875, 316]]);
    item("gun8", 1000, 130, "middle", (g) => {
      el("path", { d: `M925 ${LY} L935 ${LY - 26} L1075 ${LY - 26} L1085 ${LY} Z`, class: "o-concrete" }, g);
      el("rect", { x: 970, y: LY - 58, width: 64, height: 34, rx: 6, class: "o-steelfill" }, g);
      el("path", { d: `M975 ${LY - 44} L880 ${LY - 86}`, class: "o-barrel big" }, g);
      el("rect", { x: 1040, y: LY + 6, width: 34, height: 18, class: "o-dark" }, g);
      el("text", { x: 1057, y: LY + 40, "text-anchor": "middle", class: "o-tiny", text: "magazine" }, g);
    }, [[1000, 256]]);
    item("aa127", 1135, 180, "middle", (g) => {
      el("rect", { x: 1110, y: LY - 18, width: 52, height: 18, rx: 3, class: "o-steelfill" }, g);
      el("path", { d: `M1128 ${LY - 16} L1110 ${LY - 66} M1140 ${LY - 16} L1122 ${LY - 66}`, class: "o-barrel" }, g);
      el("path", { d: `M1100 ${LY} Q1136 ${LY - 26} 1172 ${LY}`, class: "o-sandring" }, g);
    }, [[1132, 246]]);
    item("pillbox_s", 1292, 230, "end", (g) => {
      pillbox(g, 1200, LY, 80, -1);
      el("path", { d: `M1210 ${LY - 15} L640 ${RY - 24} M1210 ${LY - 15} L420 ${RY - 20}`, class: "o-fire" }, g);
    }, [[1240, 290]]);
    el("text", { x: 1290, y: 462, "text-anchor": "end", class: "o-note", text: "Schematic. Heights exaggerated; not to scale." }, svg);
    return {};
  }

  return { DEF, ORDER, drawNorth, drawSouth };
})();
