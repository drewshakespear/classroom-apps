// The Second Battle of El Alamein: side-view drawings (schematic, not to scale). West is always on the left.
window.ALAMEIN_SECTION = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] !== undefined && attrs[k] !== null) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  }

  const DEF = {
    // ---- the Devil's Gardens
    panzers: { name: "Panzers in reserve", side: "ge", facts: [["On October 23", "249 German and 298 Italian tanks on the whole front"], ["Job", "Throw back anyone who gets through"]],
      text: ["Small groups of German and Italian tanks waited a few miles behind the mines. When the Allies broke in, they had to attack at once, before the Allies could dig in.", "This was the weak spot of the plan. Every counterattack cost tanks and fuel, and there were no replacements."] },
    at88: { name: "88 mm gun", side: "ge", facts: [["Built to", "Shoot down planes"], ["Could destroy a tank at", "Over a mile"], ["Weak point", "Tall and hard to hide"]],
      text: ["German crews had found that this anti-aircraft gun could also destroy any tank in the desert, from farther away than the tank could shoot back.", "There were far fewer of them than soldiers on the other side believed. Most Axis anti-tank guns were smaller 50 mm and 47 mm guns, hidden low in the sand."] },
    mainline: { name: "Main line of resistance", side: "it", facts: [["Distance behind the outposts", "About 1 to 2 miles"], ["Held by", "Italian and German battalions, side by side"]],
      text: ["Here most of the infantry lived in trenches and holes cut into the rocky ground, with machine guns, mortars and anti-tank guns.", "Life here was hard for both armies: heat by day, cold at night, flies, and very little water."] },
    belt2: { name: "Second mine belt", side: "ge", facts: [["Between the belts", "Cross-belts that closed off each \"box\""]],
      text: ["Behind the first belt the ground looked open and safe. It was a trap. Mines on all sides kept attackers inside an area that Axis guns had already measured.", "The planned Allied lanes were often too short, because this second belt was deeper than expected."] },
    outpost: { name: "Outposts", side: "ge", facts: [["Size", "A few soldiers with a machine gun"], ["Job", "Give the alarm and slow the attack"]],
      text: ["Small groups were hidden between the mines. Many were passed by in the dark and dust. Later they opened fire from behind on engineers and supply trucks."] },
    belt1: { name: "First mine belt", side: "ge", facts: [["Mines on the whole front", "About 445,000 to 500,000"], ["Most common kind", "Plate-shaped anti-tank mines"]],
      text: ["A buried anti-tank mine usually exploded only under the weight of a vehicle. Most of them did not destroy a tank. They broke its track, and a tank that cannot move is an easy target.", "Smaller mines against people lay between them. Some were linked to thin wires."], know: "German soldiers called these minefields the \"Devil's Gardens.\"" },
    lane: { name: "A cleared lane", side: "us", facts: [["Width", "24 feet: one line of tanks"], ["Marked with", "White tape and small lamps"]],
      text: ["Lanes had to run through all the mine belts, in places for up to 5 miles. If one vehicle was hit, everything behind it stopped.", "On the first night, dust was so thick that drivers could hardly see the vehicle in front of them."] },
    sappers: { name: "Sappers (engineers)", side: "us", facts: [["Tools", "Detectors, bayonets, tape and lamps"], ["Goal for the first night", "Clear several lanes before sunrise"]],
      text: ["One soldier swept the ground with a detector and listened for a change of tone in his headphones. Another felt for the mine with his hands and made it safe. Many teams had only bayonets to poke the sand with.", "They did this standing up, under fire. Montgomery's whole plan depended on them."], know: "A Polish officer, Lt. Józef Kosacki, designed the electronic mine detector that Eighth Army used here." },
    infantry: { name: "Infantry goes first", side: "us", facts: [["Started", "10 p.m. on October 23"], ["Pace", "About 100 yards every 3 minutes, behind the shells"]],
      text: ["The soldiers walked in long lines through the mines. Officers kept direction with compasses and by counting steps, and light guns fired colored shells along the edges of each sector.", "Most anti-tank mines did not go off under a person's weight. The operation's name, Lightfoot, was a grim joke about that."] },
    tanks: { name: "Tanks in a traffic jam", side: "us", facts: [["Allied tanks ready", "1,029"], ["Best type", "American Sherman (252)"]],
      text: ["The Sherman was the first Allied tank in the desert with a strong gun in a turret that could turn all the way around. The Axis had only about 30 tanks with a better gun.", "But in a lane a tank could not turn off, spread out or hide. At sunrise many were still stuck between the mines."] },
    arty: { name: "Allied artillery", side: "us", facts: [["Guns", "About 900 field and medium guns"], ["Shells in the first 5½ hours", "About 529,000"]],
      text: ["First the guns hit the Axis batteries all at once. Then they fired just ahead of the walking infantry and moved forward step by step.", "Good maps, radio and careful calculation let hundreds of guns fire at the same target. Many historians think the artillery did more than any other arm to win the battle."] },
    atgun: { name: "British anti-tank guns (like those at Snipe)", side: "us", mode: "counter", facts: [["Type", "6-pounder (57 mm)"], ["Allied anti-tank guns on the front", "About 1,450, of which 849 were 6-pounders"]],
      text: ["After each advance, soldiers dragged these low guns forward and dug them in. Then the roles were reversed: the panzers had to attack hidden guns.", "At Outpost Snipe, 19 such guns destroyed about 32 tanks in one day."] },
    planes: { name: "Desert Air Force bombers", side: "us", mode: "counter", facts: [["Allied planes", "About 750"], ["Flown by", "British, Australian, South African and American crews, among others"]],
      text: ["Groups of bombers dropped their bombs together, hour after hour. On October 28 they broke up a large Axis attack before it began.", "The Axis had many planes too, but more than half could not fly because of missing parts and fuel."] },

    // ---- the charge at sunrise
    track: { name: "The Rahman Track", side: "nt", facts: [["Runs", "North to south, behind the whole Axis front"]], text: ["This desert track, marked by telegraph poles, was the last line of the Axis defense. If the Allies crossed it, nothing stood between them and the coast road."] },
    gunline: { name: "The anti-tank gun line", side: "ge", facts: [["Guns", "Mostly 50 mm and Italian 47 mm, and about 24 of the 88 mm"]], text: ["The crews dug the guns in so that only the barrels showed above the sand. They waited until the tanks were close.", "About 35 guns were destroyed in half an hour. Some were run over by the tanks."] },
    reserve: { name: "The last panzers", side: "ge", facts: [["Fit tanks on November 1", "102 German and 65 Italian"]], text: ["They waited north and southwest of the Allied lane. Later that day they attacked the Allied corridor from both sides and lost about 100 tanks."] },
    barrage: { name: "The creeping barrage", side: "us", facts: [["Speed", "Moves forward a little every few minutes"]], text: ["Shells fell in a line in front of the attackers, and the line kept moving forward. The tanks had to stay close behind it. The attack was put off for half an hour, so the barrage was fired again for the new time."] },
    brigade: { name: "9th Armoured Brigade", side: "us", facts: [["Started the night march", "132 tanks"], ["Reached the start line", "94 tanks"], ["Able to run afterward", "24 tanks"], ["Soldiers lost", "230 of 400"]],
      text: ["Three British regiments under New Zealand command drove straight at the guns. Freyberg compared it with the Charge of the Light Brigade at Balaclava in 1854, a famous and deadly cavalry attack against guns.", "They did not open a clean hole. But the gun line was badly damaged, and the panzers had to come out and fight."], quote: ["We all realise that for armour to attack a wall of guns sounds like another Balaclava, it is properly an infantry job. But there are no more infantry available. So our armour must do it.", "Lt. Gen. Bernard Freyberg, commander of the 2nd New Zealand Division"] },
    sun: { name: "The rising sun", side: "nt", mode: "late", facts: [["Planned start", "5:45 a.m., in the dark"], ["Real start", "6:15 a.m."]], text: ["The attack came from the east. When the sky grew light behind the tanks, the gunners could see every one of them as a dark shape. The tank crews were looking at guns that were still in shadow.", "Thirty minutes changed the whole fight."] },
    first: { name: "1st Armoured Division", side: "us", facts: [["Job", "Drive through the hole at once"]], text: ["It was meant to follow closely. In the dark, dust and traffic it arrived late. Officers of the two units blamed each other for years.", "Once there, it took up good positions, and its guns and tanks beat back the panzers."] },

    // ---- the great trick
    sunshield: { name: "Sunshields", side: "us", facts: [["Number", "722"], ["Made of", "Canvas on a light frame"], ["Time to put on", "A few minutes"]], text: ["A cover in two halves made a tank look like a truck. For weeks, real trucks stood in the northern waiting area. One night, tanks under sunshields took their places. From the air nothing had changed.", "In the place the tanks had left, dummy tanks were set up that same night."] },
    cannibal: { name: "Hidden field guns", side: "us", facts: [["Trick", "A gun and its wagon under one truck-shaped cover"]], text: ["Hundreds of guns needed for the opening barrage were parked in plain sight, dressed up as trucks. On the night of the attack the covers came off."] },
    stores: { name: "Hidden supplies", side: "us", facts: [["Hidden", "Food, fuel and ammunition for the attack"]], text: ["Fuel cans were stacked along old trench walls, where they made no new shadow. Food was piled in the shape of trucks and covered with nets."] },
    plane: { name: "German scout plane", side: "ge", facts: [["Job", "Photograph the Allied rear"]], text: ["Axis planes took photographs, and officers compared them with older ones. The trick worked because it expected exactly that: the photographs showed no change in the north and slow, steady work in the south."] },
    pipeline: { name: "The false pipeline", side: "us", facts: [["Started", "September 27"], ["Made of", "Old fuel cans"], ["Seemed to be ready by", "November 5"]], text: ["A ditch was dug, \"pipes\" made of flattened cans were laid beside it, and at night the same cans were moved to the next piece. It had false pumping stations too.", "An army needs water before it can attack. So the pipeline told the Axis: the attack will come in the south, and not before November."] },
    dummies: { name: "Dummy tanks and dumps", side: "us", facts: [["Made of", "Canvas, sticks and palm leaves"]], text: ["False supply dumps grew slowly in the south. Dummy tanks stood where real ones had been. Radio operators sent the messages of an armored corps that was not there."] },
  };

  const VIEWS = {
    garden: { title: "The Devil's Gardens", order: ["panzers", "at88", "mainline", "belt2", "outpost", "belt1", "infantry", "sappers", "lane", "tanks", "arty", "atgun", "planes"],
      help: "A slice through the front in the north, from the Axis rear in the west to the Allied guns in the east. In reality this is about 6 to 8 miles long. Click any part of the drawing, and use the buttons to change the time.",
      lead: "How do you attack an army that you cannot go around? Walk through the layers of the Axis defense, and see why the infantry had to go first.",
      modeLabel: "Time:", modes: [["night", "Oct 23, 11 p.m.", "Shells fall on the Axis line. Infantry walks through the mines, and engineers start to clear lanes."], ["dawn", "Oct 24, sunrise", "The lane does not reach through the second belt. Tanks are stuck in a line, and the 88s can see them."], ["counter", "Oct 27, the counterattack", "The roles are reversed. Now Axis tanks attack dug-in Allied guns, and planes bomb them."]] },
    gunline: { title: "Charge at sunrise", order: ["reserve", "track", "gunline", "barrage", "brigade", "sun", "first"],
      help: "The attack of the 9th Armoured Brigade on November 2. West is on the left. Compare the plan with what really happened.",
      lead: "The 9th Armoured Brigade was ordered to break the last Axis gun line before sunrise. It was ready half an hour late. What difference can 30 minutes make?",
      modeLabel: "Compare:", modes: [["plan", "The plan (5:45 a.m.)", "In the dark, behind a wall of shells, the tanks reach the guns before the crews can see them."], ["late", "What happened (6:15 a.m.)", "The sun comes up behind the tanks. The gunners see them as dark shapes, and the 88s open fire."]] },
    trick: { title: "The great trick: Operation Bertram", order: ["sunshield", "cannibal", "stores", "plane", "pipeline", "dummies"],
      help: "The Allied rear area in October 1942. Left: the north, where the real attack was prepared. Right: the south, where nothing would happen. Switch between what a pilot saw and what was really there.",
      lead: "You cannot hide 1,000 tanks in an empty desert. So the Allies hid them as something else, and gave the enemy something more interesting to look at.",
      modeLabel: "Look at it:", modes: [["seen", "From the air", "In the north: only trucks, as always. In the south: a pipeline and a growing camp. It seems that an attack will come in the south, in November."], ["real", "What was really there", "In the north: tanks, guns and supplies for the attack on October 23. In the south: canvas, sticks and empty cans."]] },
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
  const mine = (g, x, y) => el("path", { d: `M${x - 9} ${y} q0 -7 9 -7 q9 0 9 7 Z`, class: "o-mine" }, g);
  const hit = (g, x, y, w, h) => el("rect", { x, y, width: w, height: h, class: "o-hit" }, g);
  const stars = (svg, w, top) => { for (let i = 0; i < 46; i++) el("circle", { cx: (i * 211) % w, cy: top + 30 + (i * 67) % 90, r: i % 3 ? 0.9 : 1.5, class: "o-lamp", "stroke-width": 0 }, svg); };
  const scrub = (g, x, y) => el("path", { d: `M${x} ${y} l-6 -7 M${x} ${y} l-1 -10 M${x} ${y} l5 -8`, class: "o-scrub" }, g);
  function gun88(g, x, y, flip) { // an 88 mm gun on its cross-shaped mount
    const t = el("g", { transform: `translate(${x} ${y})` + (flip ? " scale(-1 1)" : "") }, g);
    el("path", { d: "M-26 0 H26 M0 0 V-22", class: "o-barrel thin" }, t);
    el("path", { d: "M-14 -28 L72 -40", class: "o-barrel" }, t);
    el("path", { d: "M4 -48 L14 -14 L4 -14 L-4 -46 Z", class: "o-steelfill" }, t);
  }
  const antenna = (g, x, y) => el("path", { d: `M${x} ${y} v-16`, class: "o-wire" }, g);

  // ------------------------------------------------------------------ 1. the Devil's Gardens
  function drawGarden(svg, pick, mode) {
    const night = mode === "night", dawn = mode === "dawn", counter = mode === "counter", W = 1620, Y = 340;
    frame(svg, W, 40, 440, "◀ WEST: Axis side", "EAST: Allied side ▶", night);
    if (night) { stars(svg, W, 40); el("circle", { cx: 1180, cy: 96, r: 21, class: "o-lamp" }, svg); }
    if (dawn) { el("circle", { cx: 1540, cy: 268, r: 70, class: "o-sunglow" }, svg); el("circle", { cx: 1540, cy: 268, r: 32, class: "o-sun" }, svg); }
    el("path", { d: `M0 ${Y - 8} Q150 ${Y - 20} 330 ${Y - 4} T700 ${Y} L1620 ${Y} V480 H0 Z`, class: "o-desert" }, svg);
    el("path", { d: "M0 412 Q400 396 800 410 T1620 404 V480 H0 Z", class: "o-under" }, svg);
    const deco = el("g", { "aria-hidden": "true" }, svg);
    for (const x of [180, 356, 668, 924, 1216, 1500]) scrub(deco, x, Y - 2);
    const it = makeItem(svg, pick);
    const laneTo = night ? 905 : dawn ? 690 : 560;
    it("lane", counter ? 1010 : night ? 1010 : 838, 452, "middle", (g) => { el("path", { d: `M${laneTo} ${Y + 1} H1130`, class: "o-tape" }, g); for (let x = laneTo; x <= 1130; x += 56) { el("path", { d: `M${x} ${Y} v-13`, class: "o-wire" }, g); el("circle", { cx: x, cy: Y - 15, r: 3.4, class: "o-lamp" }, g); } hit(g, laneTo, Y - 6, 1130 - laneTo, 26); }, [counter || night ? 1010 : 838, Y + 4], "Cleared lane, 24 feet wide");
    it("belt2", 620, 398, "middle", (g) => { for (let x = 540; x <= 700; x += 27) if (x < laneTo - 8) mine(g, x, Y + 15); else if (!counter) mine(g, x, Y + 15); if (counter) for (const x of [540, 700]) mine(g, x, Y + 15); hit(g, 528, Y - 2, 186, 62); }, null, "Second mine belt");
    it("belt1", 1000, 398, "middle", (g) => { for (let x = 900; x <= 1110; x += 27) if (night ? x < 1030 : x % 2) mine(g, x, Y + 15); hit(g, 888, Y + 4, 236, 54); }, null, "First mine belt");
    it("panzers", 84, 246, "middle", (g) => { if (!counter) { tank(g, 62, Y - 12, "o-getank"); tank(g, 160, Y - 14, "o-getank"); } else { tank(g, 120, Y - 14, "o-getank"); tank(g, 390, Y - 3, "o-getank"); tank(g, 500, Y, "o-getank"); el("path", { d: "M496 292 q-14 -28 4 -48 q-6 -20 12 -36 q16 24 4 42 q14 22 -2 42 Z", class: "o-smoke" }, g); } }, counter ? [120, Y - 60] : null, counter ? "Axis tanks attack" : "Tanks in reserve");
    it("at88", 272, 198, "middle", (g) => { gun88(g, 262, Y - 9); figure(g, 232, Y - 9, "o-ge"); if (dawn) el("path", { d: "M336 290 L776 312", class: "o-fire" }, g); }, [272, Y - 62], "88 mm gun");
    it("mainline", 430, counter ? 458 : 246, "middle", (g) => { el("path", { d: `M368 ${Y - 2} h32 v30 h58 v-30 h34 v46 h-124 Z`, class: "o-under" }, g); for (const x of [414, 440]) figure(g, x, Y + 28, "o-ge"); el("path", { d: `M362 ${Y - 1} h22 v-9 h-18 Z M478 ${Y - 1} h22 v-9 h-22 Z`, class: "o-crate" }, g); if (night) { burst(g, 392, 300, 17); burst(g, 474, 306, 13); } hit(g, 362, Y - 30, 138, 76); }, null, "Main trench line");
    if (!counter) it("outpost", 800, 398, "middle", (g) => { el("path", { d: `M770 ${Y - 1} q30 -18 60 0 Z`, class: "o-crate" }, g); figure(g, 794, Y - 2, "o-ge"); el("path", { d: `M806 ${Y - 16} h26`, class: "o-barrel thin" }, g); if (night) el("path", { d: "M834 322 L960 316", class: "o-fire" }, g); }, [800, Y + 2], "Outpost");
    else it("outpost", 800, 398, "middle", (g) => { el("path", { d: `M770 ${Y - 1} q30 -18 60 0 Z`, class: "o-crate" }, g); hit(g, 766, Y - 30, 70, 34); }, [800, Y + 2], "Outpost, taken");
    if (night) { it("infantry", 920, 222, "middle", (g) => { for (const x of [852, 880, 908, 936, 964]) figure(g, x, Y - 1, "o-us", true); burst(g, 716, 318, 20); burst(g, 760, 308, 15); }, [920, Y - 44]); }
    else it("infantry", counter ? 1130 : 740, counter ? 250 : 210, "middle", (g) => { for (const x of counter ? [1106, 1134, 1162] : [722, 750]) figure(g, x, Y - 1, "o-us", true); }, [counter ? 1130 : 740, Y - 44], counter ? "Infantry" : "Infantry");
    it("sappers", night ? 1070 : 1010, night ? 268 : 210, "middle", (g) => { const x0 = night ? 1050 : 664; if (night) { figure(g, x0, Y - 1, "o-us", true); el("path", { d: `M${x0 - 6} ${Y - 26} L${x0 - 30} ${Y - 2} M${x0 - 38} ${Y - 2} h16`, class: "o-steel o-barrel thin" }, g); figure(g, x0 + 38, Y - 1, "o-us", true); } else { for (const x of [996, 1024]) figure(g, x, Y - 1, "o-us", true); } hit(g, (night ? 1008 : 980), Y - 46, 90, 48); }, [night ? 1070 : 1010, Y - 44], "Sappers");
    it("tanks", night ? 1262 : counter ? 1250 : 890, night ? 262 : counter ? 250 : 250, "middle", (g) => { const xs = night ? [1210, 1310] : dawn ? [800, 890, 980 - 20].slice(0, 2).concat([1130, 1226]) : [1230]; for (const x of xs) tank(g, x, Y - 1, "o-ustank", true); if (dawn) { burst(g, 790, 300, 18); el("path", { d: "M780 292 q-14 -28 4 -48 q-6 -22 12 -38 q16 24 4 44 q14 22 -2 44 Z", class: "o-smoke" }, g); el("path", { d: `M830 ${Y} q40 -44 90 -26 q50 -28 100 -4 q60 -24 110 0 q70 -20 150 30 Z`, class: "o-dust" }, g); } }, night ? [1262, Y - 46] : null, dawn ? "Tanks, stuck in the lane" : night ? "Tanks waiting to follow" : "Allied tanks");
    it("arty", 1480, 214, "middle", (g) => { for (const x of [1420, 1516]) { fieldgun(g, x, Y - 2, true, -40); figure(g, x + 40, Y - 2, "o-us", true); } el("path", { d: night ? "M1372 292 Q1000 20 480 296" : dawn ? "M1372 292 Q900 30 410 290" : "M1372 292 Q940 30 520 300", class: "o-shell" }, g); });
    if (counter) { it("atgun", 690, 212, "middle", (g) => { for (const x of [640, 732]) { el("path", { d: `M${x - 40} ${Y} q40 -14 74 0 Z`, class: "o-crate" }, g); fieldgun(g, x, Y - 1, true, -20); } figure(g, 772, Y - 1, "o-us", true); el("path", { d: "M592 320 L540 316", class: "o-shell" }, g); burst(g, 498, 300, 20); }, [690, Y - 42], "Dug-in 6-pounders");
      it("planes", 450, 108, "start", (g) => { plane(g, 250, 128, 0.9, true); plane(g, 400, 116, 0.9, true); for (const [x, y] of [[196, 178], [180, 208], [344, 166]]) el("path", { d: `M${x} ${y} l-10 16 l-7 -4 l10 -16 Z`, class: "o-bomb" }, g); burst(g, 184, 306, 20); }); }
    footnote(svg, W, 472);
  }

  // ------------------------------------------------------------------ 2. the charge at sunrise
  function drawGunline(svg, pick, mode) {
    const late = mode === "late", W = 1400, Y = 340;
    frame(svg, W, 40, 440, "◀ WEST: Axis side", "EAST: Allied side ▶", !late);
    const sil = late ? "o-sil" : "o-ustank";
    if (!late) stars(svg, W, 40);
    const it = makeItem(svg, pick);
    if (late) it("sun", 1180, 130, "middle", (g) => { el("circle", { cx: 1180, cy: 300, r: 150, class: "o-sunglow" }, g); el("circle", { cx: 1180, cy: 300, r: 62, class: "o-sun" }, g); });
    el("path", { d: `M0 ${Y - 10} Q300 ${Y - 22} 560 ${Y} L1400 ${Y} V480 H0 Z`, class: "o-desert" }, svg);
    el("path", { d: "M0 414 Q400 398 800 412 T1400 406 V480 H0 Z", class: "o-under" }, svg);
    for (const x of [300, 620, 980, 1330]) scrub(svg, x, Y - 2);
    const t2 = makeItem(svg, pick);
    t2("reserve", 96, 250, "middle", (g) => { for (const x of [56, 150]) tank(g, x, Y - 13, "o-getank"); }, null, "The last panzers");
    t2("track", 246, 436, "middle", (g) => { el("path", { d: `M214 ${Y - 15} H282`, class: "o-road" }, g); for (const x of [222, 274]) el("path", { d: `M${x} ${Y - 16} V${Y - 84} M${x - 10} ${Y - 78} h20`, class: "o-post" }, g); hit(g, 210, Y - 84, 76, 90); }, [246, Y - 8]);
    t2("gunline", 420, 232, "middle", (g) => { gun88(g, 356, Y - 12); for (const x of [448, 516]) { el("path", { d: `M${x - 34} ${Y - 5} q36 -16 74 4 Z`, class: "o-crate" }, g); fieldgun(g, x, Y - 3, false, -20); } for (const x of [330, 420]) figure(g, x, Y - 9, "o-ge"); if (late) { el("path", { d: "M430 300 L668 306 M560 320 L760 316", class: "o-fire" }, g); } else burst(g, 560, 306, 18); }, [420, Y - 40]);
    t2("barrage", late ? 250 : 610, 150, "middle", (g) => { const xs = late ? [196, 250, 300] : [596, 640, 682]; xs.forEach((x, i) => burst(g, x, 300 + (i % 2) * 10, late ? 15 : 18)); el("path", { d: late ? "M1380 120 Q800 20 310 288" : "M1380 120 Q1000 40 690 290", class: "o-shell" }, g); }, null, late ? "Barrage has moved on" : "Creeping barrage");
    t2("brigade", 840, 232, "middle", (g) => { for (const x of late ? [700, 796, 890, 984] : [770, 866, 962, 1054]) { tank(g, x, Y - 1, sil, true); antenna(g, x, Y - 46); } if (late) { burst(g, 690, 300, 20); el("path", { d: "M694 292 q-14 -28 4 -48 q-6 -22 12 -38 q16 24 4 44 q14 22 -2 44 Z M884 292 q-12 -24 4 -42 q-6 -18 12 -32 q14 20 4 38 q12 18 -2 38 Z", class: "o-smoke" }, g); } }, [840, Y - 52]);
    t2("first", 1290, 250, "middle", (g) => { for (const x of late ? [1262, 1350] : [1230, 1326]) tank(g, x, Y - 1, sil, true); if (late) el("path", { d: `M1180 ${Y} q40 -36 90 -20 q60 -26 130 10 V${Y} Z`, class: "o-dust" }, g); }, null, late ? "1st Armoured, still arriving" : "1st Armoured Division");
    footnote(svg, W, 472);
  }

  // ------------------------------------------------------------------ 3. the great trick
  function drawTrick(svg, pick, mode) {
    const real = mode === "real", W = 1400, Y = 340;
    frame(svg, W, 40, 440, "NORTH: the real attack", "SOUTH: the false attack");
    el("circle", { cx: 1290, cy: 110, r: 26, class: "o-sun" }, svg);
    el("path", { d: `M0 ${Y} H1400 V480 H0 Z`, class: "o-desert" }, svg);
    el("path", { d: "M0 414 Q400 398 800 412 T1400 406 V480 H0 Z", class: "o-under" }, svg);
    el("path", { d: `M700 90 V${Y + 60}`, class: "o-tidemark" }, svg);
    for (const x of [30, 332, 680, 980]) scrub(svg, x, Y - 2);
    const it = makeItem(svg, pick);
    const shell = (g, x) => { el("path", { d: `M${x - 50} ${Y - 4} V${Y - 56} H${x + 14} V${Y - 42} H${x + 40} L${x + 50} ${Y - 22} V${Y - 4} Z`, class: "o-canvas" }, g); if (!real) for (const c of [-32, -10, 34]) el("circle", { cx: x + c, cy: Y - 7, r: 7, class: "o-wheel" }, g); else el("path", { d: `M${x - 50} ${Y - 56} H${x + 14}`, class: "o-dim" }, g); };
    it("sunshield", 150, real ? 216 : 240, "middle", (g) => { for (const x of [84, 216]) if (real) { tank(g, x, Y - 1, "o-ustank", true); el("path", { d: `M${x - 52} ${Y - 62} h62 v14 h26 l10 18`, class: "o-dim thick" }, g); } else shell(g, x); }, null, real ? "Tanks under sunshields" : "Trucks?");
    it("cannibal", 420, real ? 232 : 240, "middle", (g) => { if (real) { fieldgun(g, 400, Y - 1, true, -40); el("rect", { x: 440, y: Y - 30, width: 44, height: 24, class: "o-crate" }, g); el("circle", { cx: 462, cy: Y - 7, r: 7, class: "o-wheel" }, g); } else shell(g, 420); }, null, real ? "Field guns for the barrage" : "Another truck?");
    it("stores", 600, 268, "middle", (g) => { if (real) for (let i = 0; i < 9; i++) el("rect", { x: 560 + (i % 3) * 28, y: Y - 18 - Math.floor(i / 3) * 16, width: 26, height: 15, class: "o-crate" }, g); else el("path", { d: `M552 ${Y} q50 -52 100 0 Z`, class: "o-canvas" }, g); }, null, real ? "Food, fuel and shells" : "Sand or tents?");
    it("plane", 700, 88, "middle", (g) => { plane(g, 700, 126, 0.95, false, "o-getank"); el("path", { d: `M690 150 L560 ${Y - 60} M716 150 L880 ${Y - 60}`, class: "o-tidemark" }, g); });
    it("pipeline", 1000, 250, "middle", (g) => { el("path", { d: `M760 ${Y - 6} H1120`, class: real ? "o-dim thick" : "o-barrel" }, g); if (real) for (let x = 764; x < 1120; x += 24) el("rect", { x, y: Y - 15, width: 18, height: 12, class: "o-dummy" }, g); el("path", { d: `M1010 ${Y} V${Y - 40} H1060 V${Y} Z`, class: real ? "o-dummy" : "o-concrete" }, g); hit(g, 756, Y - 42, 370, 46); }, null, real ? "Old fuel cans in a row" : "A new water pipeline?");
    it("dummies", 1260, real ? 220 : 236, "middle", (g) => { for (const x of [1196, 1320]) { tank(g, x, Y - 1, real ? "o-dummy" : "o-ustank", true); if (real) el("path", { d: `M${x - 30} ${Y} V${Y - 30} M${x + 30} ${Y} V${Y - 30} M${x - 32} ${Y - 30} L${x + 32} ${Y - 4}`, class: "o-post" }, g); } }, null, real ? "Canvas on sticks" : "Tanks getting ready?");
    footnote(svg, W, 472);
  }

  const DRAW = { garden: drawGarden, gunline: drawGunline, trick: drawTrick };
  return { DEF, VIEWS, draw: (view, svg, pick, mode) => DRAW[view](svg, pick, mode) };
})();
