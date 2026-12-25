// Side views (cross-sections) of the defenses of Okinawa: the Hagushi landing beaches, a ridge of the
// Shuri Line, and the Maeda Escarpment ("Hacksaw Ridge"). Schematic, not to scale.
window.OKINAWA_SECTION = (() => {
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
    // ---- water and beach
    kamikaze: { name: "Kamikaze plane", side: "jp", sub: "A suicide attack from the air",
      facts: [["From", "Kyushu and Formosa (Taiwan)"], ["Flights", "about 1,900 during the battle"], ["Ships", "36 sunk and 368 damaged by all kinds of attack"]],
      text: ["Japan could no longer win ordinary air battles: it had lost too many trained pilots. Pilots with little training were told to crash their planes, loaded with bombs and fuel, into ships.", "Fighter planes, radar and thousands of anti-aircraft guns stopped most of them. Those that got through caused terrible fires."] },
    fleet: { name: "Bombardment ships", side: "us", sub: "Battleships, cruisers and destroyers",
      facts: [["Before L-Day", "a week of shelling"], ["On L-Day", "the heaviest naval bombardment ever to support a landing"], ["Afterward", "fired for the troops every day and lit the battlefield at night"]],
      text: ["At Tarawa the ships had fired for about three hours. Here they fired for a week, at closer range and with better information.", "But on the west coast they were mostly hitting empty ground. The Japanese army was inland, underground."] },
    suicideboat: { name: "Suicide motorboat", side: "jp", sub: "A small plywood boat carrying explosives",
      facts: [["Based", "in caves, mostly in the Kerama Islands"], ["Captured there", "more than 350"]],
      text: ["The boats were to attack at night among the anchored transports. The early landing in the Keramas ruined the plan. Ushijima had already turned some boat crews into infantry because he doubted the boats would work."] },
    seamines: { name: "Sea mines", side: "jp", sub: "Explosives anchored below the surface",
      facts: [["Cleared by", "minesweepers, March 24–31"], ["First ship lost", "USS Halligan, March 26"]],
      text: ["Moored mines floated below the surface on a cable. A sweeper towed a wire that cut the cable; the mine then bobbed up and was destroyed by gunfire."] },
    reef: { name: "Coral reef", side: "nt", sub: "A shallow shelf along the whole beach",
      facts: [["Problem", "boats could cross it only near high tide"], ["Answer", "amphibian tractors, careful scouting, and a high tide on L-Day"]],
      text: ["The reef was the same kind of obstacle that had stopped the boats at Tarawa. This time swimmers had measured the depth, and all of the first waves came in vehicles that could crawl over coral."] },
    posts: { name: "Wooden posts", side: "jp", sub: "Anti-boat stakes set in the coral",
      facts: [["Number", "nearly 3,000 off the landing beaches"], ["Height", "about 4–8 feet"], ["Spacing", "a few feet apart, in rows"]],
      text: ["Posts could tear the bottom out of a landing craft or hold it in place under fire. They were the main obstacle in the water off the Hagushi beaches.", "Use the buttons below the drawing to see the reef before and after the Navy's frogmen cleared it."] },
    udt: { mode: "before", name: "Navy frogmen (UDT)", side: "us", sub: "Underwater Demolition Teams",
      facts: [["When", "March 29–31"], ["Gear", "swim trunks, face mask, fins, knife and explosives"], ["Origin", "formed after Tarawa"]],
      text: ["Swimmers left fast boats offshore, in water cold enough to cause cramps, measured the depth with marked lines and tied charges to the posts. Ships fired over their heads to keep Japanese riflemen down.", "Today's Navy SEALs trace their history to these teams."] },
    lvt: { mode: "after", name: "Amphibian tractors (LVTs)", side: "us", sub: "The first waves",
      facts: [["Carried", "about 18–25 troops, depending on the model"], ["In front", "armored LVTs with 75 mm guns"], ["At Tarawa", "about 125 tractors, too few for every wave; at Okinawa, many hundreds"]],
      text: ["On L-Day, line after line of LVTs, stretching for miles, crossed the reef in about half an hour. They drove through gaps blasted in the seawall and kept going inland instead of stopping at the beach."] },
    seawall: { name: "Seawall", side: "nt", sub: "A stone and concrete wall behind the beach",
      facts: [["Height", "up to about 10 feet in places"], ["Breached by", "naval guns, engineers and bulldozers"]],
      text: ["The wall was built to protect the land from storms, but it could have trapped vehicles on the sand, as the log wall did at Tarawa. Warships blew holes in it before the landing."] },
    pits: { name: "Empty pillboxes and trenches", side: "jp", sub: "Positions the army had left",
      facts: [["Defenders near the beach", "only a few poorly trained airfield and labor troops"], ["U.S. losses on L-Day", "light: 28 killed ashore by one count"]],
      text: ["Fighting positions had been dug near the beaches and airfields. When Tokyo moved the 9th Division to Formosa, Ushijima decided he did not have enough troops to hold them. He ordered no strong defense here.", "Troops who had expected heavy losses could not believe the quiet."] },
    tomb: { name: "Okinawan family tombs", side: "ok", sub: "Stone tombs built into the hillsides",
      facts: [["Built by", "Okinawan families, over many generations"], ["In the battle", "used as shelters by civilians and as strongpoints by soldiers"]],
      text: ["Large stone tombs are an important part of Okinawan family life; relatives gather at them each spring. With thick walls and a small doorway, they were also ready-made bunkers.", "Japanese troops put machine guns in many of them farther south, and families hid in others. Fighting around tombs meant damage to places that mattered deeply to local people."] },
    airfield: { name: "Airfield with dummy planes", side: "nt", sub: "Yontan and Kadena, about a mile inland",
      facts: [["Captured", "before noon on April 1"], ["Planned for", "April 4"]],
      text: ["The two airfields were the first objectives. Some of the \"planes\" were dummies made of wood and cloth to fool American pilots. Within days, U.S. fighters were flying from both fields."] },
    inland: { name: "Where were the defenders?", side: "jp", sub: "In the ridges, miles to the south",
      facts: [["Main line", "around Shuri, about 10 miles south of the beaches"], ["First contact", "April 4–5"]],
      text: ["The real defenses began several miles to the south. Choose \"Shuri Line ridge\" above the drawing to see how they worked."] },
    // ---- ridge
    infantry: { name: "U.S. infantry", side: "us", sub: "Attacking uphill over open ground",
      facts: [["Weapons", "rifles, machine guns, grenades, flamethrowers, explosives"]],
      text: ["Soldiers and Marines had to cross open ground, climb the hill, and then hold it. Often they reached the top quickly, only to be driven off by fire from the far side."] },
    flametank: { name: "Flamethrower tank", side: "us", sub: "A Sherman with a flame gun in place of its cannon",
      facts: [["Unit", "713th Tank Battalion (Army)"], ["Range", "about 80–100 yards"]],
      text: ["Flame tanks could burn out a cave from farther away than a man on foot. They worked with ordinary tanks and riflemen: tanks fired at the cave mouth, flame forced the defenders back, and engineers sealed the opening with explosives. Buckner called this \"blowtorch and corkscrew.\""] },
    minefield: { name: "Minefield & anti-tank ditch", side: "jp", sub: "To stop tanks at the foot of the ridge",
      facts: [["Purpose", "keep tanks away from the infantry they supported"]],
      text: ["Mines were laid on the few roads and flat strips where tanks could move. Once a tank stopped, hidden guns or soldiers with satchel charges could destroy it."] },
    at47: { name: "47 mm anti-tank gun", side: "jp", sub: "Hidden low, firing from the side",
      facts: [["Best target", "the thinner side armor of a Sherman, at close range"]],
      text: ["Gunners held their fire until the tanks were close. At Kakazu Ridge one 47 mm gun is credited with knocking out several tanks in a few minutes."] },
    mgcave: { name: "Cave with machine gun", side: "jp", sub: "A small opening on the front of the hill",
      facts: [["Opening", "often only a foot or two wide"], ["Linked to", "tunnels behind"]],
      text: ["Only a few positions faced the Americans directly. If one was hit, the crew pulled back down the tunnel and returned later, or another opening took over."] },
    op: { name: "Observation post", side: "jp", sub: "Eyes on the crest",
      facts: [["Job", "watch the attackers and call in mortars and artillery"]],
      text: ["From heights such as Conical Hill and Shuri, Japanese observers could see almost everything the Americans did, by day. That is one reason both sides moved supplies at night."] },
    tunnel: { name: "Tunnels and shelters", side: "jp", sub: "Dug through the soft rock under the ridge",
      facts: [["Dug by", "soldiers and Okinawan laborers, mostly with hand tools"], ["Contained", "sleeping areas, ammunition, water, aid stations"]],
      text: ["Okinawa's coral limestone is full of natural caves, which the army joined up and enlarged. Deep underground, troops could sit out the heaviest bombardment.", "Conditions were hot, wet and crowded. As the battle went on the caves filled with wounded men who could not be moved."] },
    reverse: { name: "Reverse-slope positions", side: "jp", sub: "The main defense, on the back of the hill",
      facts: [["Protected from", "direct fire by tanks, ships and most artillery"], ["Weapon", "grenades and light mortars, thrown or fired over the top"]],
      text: ["This was the heart of the Japanese defense. Naval shells and tank guns fire in fairly straight lines, so the hill itself was the shield.", "When Americans came over the crest they were in the open, close to the enemy, and out of sight of their own support."] },
    mortar: { name: "Mortars", side: "jp", sub: "From small 50 mm launchers to giant 320 mm shells",
      facts: [["Path", "high and curved, over the hill"], ["320 mm shell", "about 675 pounds"]],
      text: ["Mortars behind the ridge were aimed in advance at every place attackers might take cover. Many American casualties at Okinawa came from mortar and artillery fire from guns they never saw."] },
    artcave: { name: "Artillery in a cave", side: "jp", sub: "A gun on rails with a hidden door",
      facts: [["Guns", "about 290 of 70 mm or larger on the island"], ["Habit", "fire a few rounds, then hide"]],
      text: ["Rolling a gun back inside after a few shots kept it safe from American planes and counter-battery fire (guns aimed at other guns). Moving guns into the open on May 4 was a costly mistake."] },
    crossfire: { name: "Crossfire from the next ridge", side: "jp", sub: "Each hill protected its neighbors",
      facts: [["Example", "Sugar Loaf, Half Moon and the Horseshoe"]],
      text: ["Guns on the ridge behind could hit anyone who reached the top of the one in front. So a hill could not be held until its neighbors were taken too. This is what \"defense in depth\" means."] },
    // ---- Hacksaw Ridge
    approach: { name: "The northern slope", side: "nt", sub: "A long, steep climb to the foot of the cliff",
      facts: [["Seen from", "Japanese posts to the front and sides"]],
      text: ["Just reaching the cliff was dangerous. Everything the men needed, including water, ammunition and explosives, had to be carried up by hand."] },
    cliff: { name: "The cliff", side: "nt", sub: "The Maeda Escarpment",
      facts: [["Sheer part", "roughly 30–50 feet"], ["Fought over", "April 26 – May 6"]],
      text: ["The escarpment runs across the island's center like a wall. American troops nicknamed it \"Hacksaw Ridge.\" From the top, the Japanese could see all the way back to the landing beaches."] },
    nets: { name: "Cargo nets and ladders", side: "us", sub: "The only way up",
      facts: [["Nets", "rope nets like those used to climb down from ships"], ["Used by", "77th Division, from the end of April"]],
      text: ["Men of the 307th Infantry fixed nets and ladders to the rock so that more than a few men at a time could get to the top."] },
    doss: { name: "Desmond Doss's rescue", side: "us", sub: "Lowering the wounded by rope",
      facts: [["Who", "Pfc. Desmond Doss, medic, 307th Infantry"], ["Saved", "about 75 men"], ["Award", "Medal of Honor, October 12, 1945"]],
      text: ["When his unit was driven off the top, Doss stayed with the wounded. One by one he dragged them to the edge and lowered them in a rope sling.", "Doss was a Seventh-day Adventist who believed it was wrong to kill. He had been mocked in training for refusing to carry a rifle. He was wounded several times later in the battle and survived the war."] },
    summit: { name: "The flat top", side: "nt", sub: "Bare rock with almost no cover",
      facts: [["Pattern", "Americans took it by day and were pushed off by counterattack, again and again"]],
      text: ["The top was open ground dotted with openings to the tunnels below. Defenders could appear behind troops who thought the area was clear."] },
    pillbox: { name: "Pillbox on the summit", side: "jp", sub: "Concrete and rock, linked to the tunnels",
      facts: [["Destroyed with", "satchel charges, flamethrowers and grenades"]],
      text: ["Firing openings covered the whole top of the ridge. Destroying one from above did not always work, because its crew could escape downward."] },
    levels: { name: "Tunnel levels", side: "jp", sub: "Several floors inside the ridge",
      facts: [["Openings", "on the top, the cliff and the southern slope"], ["Closed by", "exploding charges in the entrances"]],
      text: ["The ridge was like a building with several floors. In one large explosion on May 5, American engineers set off charges in a tunnel system and killed many defenders inside."] },
    south: { name: "Southern slope", side: "jp", sub: "Reverse slope toward Shuri",
      facts: [["Held", "mortars, reserves and supply caves"]],
      text: ["Even after the Americans owned the top, the far slope was still full of defenders. Both sides threw grenades over the edge at each other from a few yards apart.", "By May 6 the 77th Division held the ridge. Shuri, the center of the whole defense, was still two miles away."] },
  };

  const VIEWS = {
    beach: { title: "The Hagushi beaches", order: ["kamikaze", "fleet", "suicideboat", "seamines", "reef", "posts", "udt", "lvt", "seawall", "pits", "tomb", "airfield", "inland"],
      help: "The west coast, where the Americans landed. Click any part of the drawing to learn about it.",
      lead: "In the water there were mines, suicide boats and rows of posts, and from the air came kamikazes. But on the beach itself, the pillboxes were empty. The Japanese had chosen to fight somewhere else.",
      modeLabel: "Show:",
      modes: [["before", "Before: March 28", "Before the landing: rows of posts block the reef and the seawall is whole. Navy frogmen start work on March 29."],
        ["after", "L-Day: April 1", "L-Day, 8:30 a.m.: the posts are gone, guns have blown gaps in the seawall, and amphibian tractors drive straight across the reef and inland."]] },
    ridge: { title: "Inside a Shuri Line ridge", order: ["infantry", "flametank", "minefield", "at47", "mgcave", "op", "tunnel", "reverse", "mortar", "artcave", "crossfire"],
      help: "A typical ridge in southern Okinawa, cut open. The Americans attack from the left (north). Click any part to learn about it.",
      lead: "This drawing combines features of Kakazu Ridge, Sugar Loaf and other hills. The strongest positions are the ones the attackers cannot see.",
      modeLabel: "What happens:",
      modes: [["shell", "During the bombardment", "Shells hit the front of the hill. Almost nobody is there: the defenders wait in tunnels and on the back slope."],
        ["attack", "When the infantry attacks", "The shelling stops so it will not hit U.S. troops. The defenders come up, and fire arrives from the front, from behind the hill, and from the next ridge."]] },
    cliff: { title: "Hacksaw Ridge", order: ["approach", "cliff", "nets", "doss", "summit", "pillbox", "levels", "south"],
      help: "The Maeda Escarpment, cut open. The Americans climb from the left (north). Click any part to learn about it.",
      lead: "Even with ladders and nets in place, taking the top was only the start. The enemy was underneath.",
      modeLabel: "Time of day:",
      modes: [["day", "Day: the climb", "By day, soldiers climb the cliff and clear openings on the top with explosives and flamethrowers."],
        ["night", "Night: the counterattack", "After dark, defenders come out of the tunnels and up the southern slope to retake the top."]] },
  };

  // ------------------------------------------------------------------ drawing helpers
  function figure(g, x, footY, cls, flip) { // a standing soldier, about 40 units high
    const t = el("g", { transform: `translate(${x} ${footY}) scale(${flip ? -0.85 : 0.85} 0.85)` }, g);
    el("circle", { cx: 0, cy: -44, r: 4, class: cls + "-head" }, t);
    el("path", { d: "M-5 -46 q5 -6 10 0", class: cls + "-helmet" }, t);
    el("path", { d: "M0 -40 L0 -20 M0 -20 L-4 0 M0 -20 L4 0 M0 -34 L10 -32 M0 -34 L8 -28", class: cls }, t);
    el("path", { d: "M2 -30 L18 -34", class: cls + "-rifle" }, t);
  }
  const burst = (g, x, y, r) => {
    let d = "";
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, q = i % 2 ? r * 0.5 : r; d += (i ? "L" : "M") + (x + Math.cos(a) * q).toFixed(1) + " " + (y + Math.sin(a) * q).toFixed(1); }
    el("path", { d: d + "Z", class: "o-burst" }, g);
  };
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
  function tank(g, x, y, flame) { // tracks at y, facing right
    el("rect", { x: x - 34, y: y - 16, width: 68, height: 16, rx: 8, class: "o-wheel" }, g);
    el("path", { d: `M${x - 32} ${y - 14} L${x - 28} ${y - 28} L${x + 26} ${y - 28} L${x + 36} ${y - 14} Z`, class: "o-lvt" }, g);
    el("path", { d: `M${x - 16} ${y - 28} L${x - 12} ${y - 42} L${x + 10} ${y - 42} L${x + 16} ${y - 28} Z`, class: "o-lvt" }, g);
    el("path", { d: `M${x + 12} ${y - 36} L${x + (flame ? 34 : 46)} ${y - 38}`, class: "o-barrel" }, g);
  }
  function lvt(g, x, y) {
    el("path", { d: `M${x - 48} ${y - 8} L${x - 38} ${y} L${x + 34} ${y} L${x + 48} ${y - 16} L${x + 44} ${y - 30} L${x - 48} ${y - 30} Z`, class: "o-lvt" }, g);
    for (let i = 0; i < 6; i++) el("circle", { cx: x - 32 + i * 13, cy: y - 5, r: 4.5, class: "o-wheel" }, g);
    for (let i = 0; i < 4; i++) el("circle", { cx: x - 28 + i * 16, cy: y - 33, r: 4, class: "o-helmet" }, g);
  }
  const frame = (svg, w, top, hgt, left, right) => {
    svg.replaceChildren();
    svg.setAttribute("viewBox", `0 ${top} ${w} ${hgt}`);
    el("rect", { x: 0, y: top, width: w, height: hgt, class: "o-sky" }, svg);
    el("text", { x: 14, y: top + 20, class: "o-head", text: left }, svg);
    el("text", { x: w - 14, y: top + 20, "text-anchor": "end", class: "o-head", text: right }, svg);
  };
  const footnote = (svg, w, y) => el("text", { x: w - 12, y, "text-anchor": "end", class: "o-note", text: "Schematic drawing. Not to scale." }, svg);

  // ------------------------------------------------------------------ 1. water and beach
  function drawBeach(svg, pick, mode) {
    const before = mode === "before", W = 1400;
    frame(svg, W, 40, 430, "◀ WEST: East China Sea", "inland ▶");
    el("path", { d: "M0 455 L330 452 C390 446 410 380 440 332 L800 324 L880 300 L890 470 L0 470 Z", class: "o-reef" }, svg);
    el("path", { d: "M780 325 L890 296 L890 470 L780 470 Z", class: "o-sand" }, svg);
    el("path", { d: "M890 262 L1010 260 C1050 256 1070 200 1130 198 C1190 200 1200 246 1240 250 L1400 250 L1400 470 L890 470 Z", class: "o-land" }, svg);
    el("path", { d: "M902 262 L1010 260 C1050 256 1070 200 1130 198 C1190 200 1200 246 1240 250 L1400 250", class: "o-turf" }, svg);
    const item = makeItem(svg, pick);
    item("reef", 520, 410, "middle", (g) => el("path", { d: "M400 400 C415 370 425 350 440 332 L800 324 L800 420 L400 420 Z", class: "o-hit" }, g));
    item("seamines", 215, 400, "middle", (g) => {
      for (const [x, y] of [[300, 350], [372, 372]]) {
        el("path", { d: `M${x} ${y + 8} L${x} ${y > 360 ? 440 : 452}`, class: "o-wire" }, g);
        el("circle", { cx: x, cy: y, r: 11, class: "o-mine" }, g);
        for (const a of [-2.6, -2, -1.2, -0.5]) el("path", { d: `M${x + Math.cos(a) * 11} ${y + Math.sin(a) * 11} L${x + Math.cos(a) * 17} ${y + Math.sin(a) * 17}`, class: "o-horn" }, g);
      }
      if (!before) el("path", { d: "M280 330 L392 392 M392 330 L280 392", class: "o-cross" }, g);
    });
    item("posts", 640, 214, "middle", (g) => {
      for (let i = 0; i < 9; i++) {
        const x = 540 + i * 24, y = 330 - (x - 440) * 0.022;
        if (before) el("path", { d: `M${x} ${y + 4} L${x} ${y - 44}`, class: "o-post" }, g);
        else el("path", { d: `M${x} ${y + 2} L${x} ${y - 4}`, class: "o-post" }, g);
      }
      el("rect", { x: 530, y: 280, width: 210, height: 48, class: "o-hit" }, g);
    }, [640, 276], before ? "Wooden posts" : "Posts blown up");
    // water in front of the bottom objects
    el("path", { d: "M0 296 L892 296 L880 300 L800 324 L440 332 C410 380 390 446 330 452 L0 455 Z", class: "o-water see" }, svg);
    let wave = "M0 296"; for (let x = 0; x < 880; x += 30) wave += " q15 -5 30 0";
    el("path", { d: wave, class: "o-surface" }, svg);
    const over = makeItem(svg, pick);
    over("fleet", 178, 178, "middle", (g) => {
      el("path", { d: "M70 300 L56 278 L286 278 L268 300 Z", class: "o-ship" }, g);
      el("path", { d: "M130 278 L130 262 L152 262 L152 236 L176 236 L176 262 L200 262 L200 278 Z M160 236 L160 200 L164 200 L164 236", class: "o-ship" }, g);
      for (const x of [98, 222]) { el("rect", { x, y: 266, width: 24, height: 12, rx: 3, class: "o-ship" }, g); el("path", { d: `M${x + 22} 269 L${x + 52} 256`, class: "o-barrel" }, g); }
      if (!before) { burst(g, 282, 250, 12); el("path", { d: "M292 246 Q600 90 960 246", class: "o-shell" }, g); }
    }, [165, 198]);
    over("kamikaze", 74, 92, "start", (g) => {
      el("path", { d: "M52 116 L88 150 L98 140 Z", class: "o-jplane" }, g);
      el("path", { d: "M64 146 L96 118 L102 126 L76 152 Z M50 122 L62 110 L66 116 L56 126 Z", class: "o-jplane" }, g);
      el("circle", { cx: 80, cy: 136, r: 4, class: "o-sun" }, g);
      el("path", { d: "M100 154 L142 214", class: "o-shell" }, g);
    });
    over("suicideboat", 404, 226, "middle", (g) => {
      el("path", { d: "M372 298 L364 286 L436 284 L446 280 L434 298 Z", class: "o-jboat" }, g);
      el("rect", { x: 380, y: 276, width: 22, height: 10, class: "o-jboat" }, g);
      el("path", { d: "M364 296 q-16 -8 -30 2", class: "o-surf" }, g);
      if (!before) el("path", { d: "M360 270 L448 306 M448 270 L360 306", class: "o-cross" }, g);
    }, [404, 272]);
    if (before) over("udt", 520, 256, "middle", (g) => {
      for (const x of [470, 505]) { el("path", { d: `M${x} 308 L${x + 26} 304 M${x} 308 L${x - 10} 304 M${x} 308 L${x - 10} 312`, class: "o-swim" }, g); el("circle", { cx: x + 30, cy: 302, r: 4.5, class: "o-person-head" }, g); }
      el("rect", { x: 455, y: 290, width: 90, height: 30, class: "o-hit" }, g);
    }, [508, 296]);
    else over("lvt", 760, 236, "middle", (g) => { lvt(g, 600, 326); lvt(g, 770, 324); lvt(g, 958, 261); }, [772, 286], "Amphibian tractors");
    over("seawall", 872, 196, "middle", (g) => {
      if (before) el("path", { d: "M884 300 L888 246 L902 246 L904 300 Z", class: "o-concrete" }, g);
      else el("path", { d: "M872 304 L880 294 L888 298 L894 284 L904 290 L914 266 L924 262 L926 304 Z", class: "o-concrete" }, g);
      el("rect", { x: 872, y: 240, width: 54, height: 64, class: "o-hit" }, g);
    }, [894, 246], before ? "Seawall" : "Seawall, blown open");
    over("pits", 1000, 330, "middle", (g) => {
      el("path", { d: "M1000 261 L1004 290 L1028 290 L1034 255 Z", class: "o-dark" }, g);
      if (before) { el("path", { d: "M938 263 Q942 236 966 236 Q990 236 994 263 Z", class: "o-sandmound" }, g); el("rect", { x: 940, y: 250, width: 16, height: 5, class: "o-slit" }, g); }
      el("text", { x: 1000, y: 347, "text-anchor": "middle", class: "o-tiny", text: "nobody here" }, g);
    }, [1014, 292], "Empty positions");
    over("tomb", 1130, 160, "middle", (g) => {
      el("path", { d: "M1092 236 Q1098 206 1130 204 Q1164 206 1170 236 Z", class: "o-concrete" }, g);
      el("rect", { x: 1122, y: 218, width: 16, height: 18, class: "o-slit" }, g);
      el("path", { d: "M1078 240 L1094 232 L1168 232 L1184 240 Z", class: "o-concrete" }, g);
    }, [1130, 200], "Okinawan tomb");
    over("airfield", 1310, 190, "middle", (g) => {
      el("rect", { x: 1236, y: 248, width: 164, height: 6, class: "o-runway" }, g);
      el("path", { d: "M1276 246 L1270 232 L1284 238 L1340 234 Q1354 236 1348 243 L1290 246 Z M1306 238 L1330 224 L1336 226 L1324 238 Z", class: "o-jplane" }, g);
    }, [1312, 222], "Airfield");
    over("inland", 1250, 396, "middle", (g) => {
      el("path", { d: "M1130 414 L1350 414", class: "o-bigarrow" }, g);
      el("path", { d: "M1350 404 L1372 414 L1350 424 Z", class: "o-bigarrowh" }, g);
      el("rect", { x: 1120, y: 380, width: 260, height: 50, class: "o-hit" }, g);
      el("text", { x: 1250, y: 434, "text-anchor": "middle", class: "o-tiny", text: "main defenses: miles to the south" }, g);
    });
    footnote(svg, W, 462);
  }

  // ------------------------------------------------------------------ 2. a Shuri Line ridge
  function drawRidge(svg, pick, mode) {
    const att = mode === "attack", W = 1400;
    frame(svg, W, 40, 430, "◀ NORTH: U.S. side", "SOUTH: toward Shuri ▶");
    const top = "M0 402 L330 400 C420 396 480 330 540 260 C570 226 600 196 650 194 C710 194 740 240 790 306 C830 356 860 380 920 382 L1000 380 C1080 370 1120 270 1180 214 C1210 188 1250 184 1290 200 C1340 222 1370 260 1400 290";
    el("path", { d: top + " L1400 470 L0 470 Z", class: "o-land rock" }, svg);
    el("path", { d: top, class: "o-turf" }, svg);
    el("text", { x: 470, y: 184, "text-anchor": "middle", class: "o-tiny strong", text: "forward slope" }, svg);
    el("text", { x: 795, y: 244, "text-anchor": "start", class: "o-tiny strong", text: "reverse slope" }, svg);
    const item = makeItem(svg, pick);
    item("tunnel", 660, 440, "middle", (g) => {
      el("path", { d: "M508 300 L560 322 L620 330 L700 330 L770 310 M650 330 L650 206 M620 330 L600 384 L720 386 L700 330 M720 386 L846 366", class: "o-tunnel" }, g);
      for (const [x, y, w] of [[596, 312, 110], [604, 366, 112]]) el("rect", { x, y, width: w, height: 32, rx: 4, class: "o-dark" }, g);
      const n = att ? [] : [612, 634, 656, 678, 698];
      n.forEach((x) => figure(g, x, 343, "o-jperson"));
      for (let i = 0; i < 5; i++) el("rect", { x: 614 + i * 18, y: 384, width: 14, height: 10, class: "o-crate" }, g);
      el("text", { x: 660, y: 378, "text-anchor": "middle", class: "o-tiny light", text: "ammunition, water" }, g);
    }, [660, 400]);
    item("infantry", 70, 330, "middle", (g) => {
      for (const x of att ? [380, 412, 446, 482] : [40, 72, 104]) figure(g, x, att ? { 380: 396, 412: 384, 446: 358, 482: 326 }[x] : 402, "o-person");
      if (att) figure(g, 60, 402, "o-person");
      el("rect", { x: 20, y: 350, width: 110, height: 54, class: "o-hit" }, g);
    }, [70, 356]);
    item("flametank", 210, 306, "middle", (g) => {
      tank(g, 190, 402, true);
      if (att) el("path", { d: "M224 364 Q270 344 318 362 Q286 366 304 376 Q262 382 224 364 Z", class: "o-flame" }, g);
    }, [200, 356]);
    item("minefield", 300, 440, "middle", (g) => {
      for (const x of [250, 272, 294]) el("rect", { x: x - 6, y: 404, width: 12, height: 5, rx: 2, class: "o-mine" }, g);
      el("path", { d: "M318 400 L326 420 L350 420 L358 398 Z", class: "o-dark" }, g);
      el("rect", { x: 240, y: 396, width: 122, height: 32, class: "o-hit" }, g);
    }, null, "Mines & ditch");
    item("at47", 372, 258, "middle", (g) => {
      el("path", { d: "M430 392 Q432 366 458 366 L470 380 L462 396 Z", class: "o-slit" }, g);
      el("rect", { x: 440, y: 376, width: 14, height: 12, class: "o-steelfill" }, g);
      el("path", { d: "M442 380 L412 382", class: "o-barrel" }, g);
      if (att) el("path", { d: "M410 382 L236 384", class: "o-fire" }, g);
    }, [440, 366], "47 mm gun");
    item("mgcave", 432, 214, "middle", (g) => {
      for (const [x, y] of [[508, 300], [548, 254]]) { el("circle", { cx: x, cy: y, r: 9, class: "o-slit" }, g); el("path", { d: `M${x} ${y} L${x - 16} ${y + 2}`, class: "o-barrel thin" }, g); }
      if (att) el("path", { d: "M490 302 L300 384 M530 258 L340 372", class: "o-fire" }, g);
    }, [500, 292], "Machine-gun cave");
    item("op", 650, 120, "middle", (g) => {
      el("rect", { x: 638, y: 188, width: 26, height: 14, rx: 2, class: "o-concrete" }, g);
      el("rect", { x: 639, y: 192, width: 12, height: 4, class: "o-slit" }, g);
      el("rect", { x: 630, y: 178, width: 42, height: 30, class: "o-hit" }, g);
    }, [650, 184]);
    item("reverse", 880, 206, "middle", (g) => {
      for (const [x, y] of [[770, 306], [846, 366]]) el("circle", { cx: x, cy: y, r: 9, class: "o-slit" }, g);
      for (const [x, y] of att ? [[706, 214], [728, 236], [752, 262], [782, 300]] : [[790, 316]]) figure(g, x, y, "o-jperson", true);
      if (att) el("path", { d: "M700 180 Q660 130 600 190 M724 200 Q660 110 570 214", class: "o-fire" }, g);
      el("path", { d: "M690 200 L720 190 L860 340 L840 372 Z", class: "o-hit" }, g);
    }, [790, 292], "Reverse-slope troops");
    item("mortar", 940, 318, "middle", (g) => {
      el("path", { d: "M898 382 L908 396 L972 396 L982 381 Z", class: "o-dark" }, g);
      el("path", { d: "M926 394 L914 362", class: "o-barrel" }, g);
      el("path", { d: "M960 396 L960 372", class: "o-barrel big" }, g);
      el("rect", { x: 951, y: 352, width: 18, height: 26, rx: 6, class: "o-steelfill" }, g);
      if (att) el("path", { d: "M912 354 Q700 -40 420 360", class: "o-shell jp" }, g);
    }, [940, 344]);
    item("artcave", 1090, 440, "middle", (g) => {
      el("path", { d: "M1062 344 L1062 316 Q1066 300 1084 304 L1190 304 L1190 344 Z", class: "o-dark" }, g);
      el("path", { d: "M1066 343 L1188 343", class: "o-wire" }, g);
      const x = att ? 1060 : 1140;
      el("circle", { cx: x + 14, cy: 334, r: 8, class: "o-wheel" }, g);
      el("rect", { x, y: 318, width: 30, height: 12, class: "o-steelfill" }, g);
      el("path", { d: `M${x + 4} 322 L${x - 34} 312`, class: "o-barrel" }, g);
      if (att) burst(g, 1018, 306, 11);
    }, [1110, 348]);
    item("crossfire", 1230, 130, "middle", (g) => {
      el("circle", { cx: 1168, cy: 228, r: 9, class: "o-slit" }, g);
      el("path", { d: "M1168 228 L1150 226", class: "o-barrel thin" }, g);
      if (att) el("path", { d: "M1146 224 L690 184 M1146 226 L620 176", class: "o-fire" }, g);
      else el("path", { d: "M1146 224 L690 184", class: "o-fire faint" }, g);
      el("rect", { x: 1140, y: 200, width: 60, height: 44, class: "o-hit" }, g);
    }, [1180, 216], "Crossfire from the next ridge");
    if (!att) {
      const g = el("g", { "aria-hidden": "true" }, svg);
      for (const [x, y, r] of [[430, 372, 20], [476, 322, 24], [524, 270, 22], [584, 206, 20], [620, 178, 16]]) burst(g, x, y, r);
      el("path", { d: "M0 150 Q260 90 470 310 M0 110 Q300 40 576 196", class: "o-shell" }, g);
      el("text", { x: 40, y: 96, class: "o-tiny strong", text: "naval guns, artillery and bombs" }, g);
    }
    footnote(svg, W, 462);
  }

  // ------------------------------------------------------------------ 3. Hacksaw Ridge
  function drawCliff(svg, pick, mode) {
    const night = mode === "night", W = 1300;
    frame(svg, W, 40, 430, "◀ NORTH: U.S. side", "SOUTH: toward Shuri ▶");
    if (night) el("rect", { x: 0, y: 40, width: W, height: 430, class: "o-night" }, svg);
    const top = "M0 452 L130 430 L300 356 L396 314 L404 176 L760 170 C830 176 880 240 960 300 C1040 356 1140 384 1300 392";
    el("path", { d: top + " L1300 470 L0 470 Z", class: "o-land rock" }, svg);
    el("path", { d: "M0 452 L130 430 L300 356 L396 314", class: "o-turf" }, svg);
    el("path", { d: "M760 170 C830 176 880 240 960 300 C1040 356 1140 384 1300 392", class: "o-turf" }, svg);
    const item = makeItem(svg, pick);
    item("approach", 170, 340, "middle", (g) => {
      el("path", { d: "M0 452 L130 430 L300 356 L396 314 L396 352 L130 466 L0 468 Z", class: "o-hit" }, g);
      for (const [x, y] of night ? [[110, 434]] : [[110, 434], [170, 412], [230, 386]]) figure(g, x, y, "o-person");
    });
    item("cliff", 470, 440, "middle", (g) => {
      el("path", { d: "M396 314 L404 176 L418 176 L420 206 L414 250 L420 290 L412 316 Z", class: "o-cliff" }, g);
      el("path", { d: "M424 180 L432 180 M424 314 L432 314 M428 180 L428 314", class: "o-dim" }, g);
      el("text", { x: 436, y: 252, class: "o-tiny strong", text: "30–50 ft" }, g);
    }, [420, 318]);
    item("levels", 700, 440, "middle", (g) => {
      el("path", { d: "M560 176 L560 236 L500 238 M560 236 L760 240 L870 240 M640 238 L640 326 L760 330 L972 330 M720 172 L720 240 M700 328 L700 392 L840 392", class: "o-tunnel" }, g);
      for (const [x, y, w] of [[584, 222, 96], [740, 312, 110], [770, 376, 90]]) el("rect", { x, y, width: w, height: 32, rx: 4, class: "o-dark" }, g);
      for (const x of night ? [610, 790] : [600, 622, 646, 760, 784, 808, 790]) figure(g, x, x > 700 ? 343 : 253, "o-jperson");
    }, [700, 396]);
    item("nets", 300, 236, "middle", (g) => {
      const d = []; for (let i = 0; i <= 3; i++) d.push(`M${376 + i * 6} 312 L${386 + i * 5} 180`); for (let y = 190; y < 312; y += 11) d.push(`M${385 - (y - 180) * 0.07} ${y} L${401 - (y - 180) * 0.03} ${y}`);
      el("path", { d: d.join(" "), class: "o-net" }, g);
      if (!night) { figure(g, 378, 286, "o-person"); figure(g, 382, 232, "o-person"); }
      el("rect", { x: 362, y: 176, width: 42, height: 138, class: "o-hit" }, g);
    }, [372, 250], "Cargo nets & ladders");
    item("doss", 330, 110, "middle", (g) => {
      figure(g, 424, 176, "o-person", true);
      el("path", { d: "M412 152 L350 158 L350 262", class: "o-rope" }, g);
      el("path", { d: "M334 268 L366 268", class: "o-person" }, g);
      el("circle", { cx: 330, cy: 266, r: 4, class: "o-person-head" }, g);
      el("path", { d: "M342 262 L350 252 L358 262", class: "o-rope" }, g);
    }, [410, 142], "Doss lowers the wounded");
    item("summit", 508, 92, "middle", (g) => {
      el("rect", { x: 440, y: 130, width: 100, height: 48, class: "o-hit" }, g);
      if (night) { for (const x of [470, 500, 530]) figure(g, x, 175, "o-jperson", true); el("path", { d: "M452 146 L404 150", class: "o-fire" }, g); }
      else { for (const x of [468, 500]) figure(g, x, 175, "o-person"); burst(g, 545, 164, 13); }
    }, [500, 128]);
    item("pillbox", 690, 118, "middle", (g) => {
      el("path", { d: "M600 173 L608 146 L664 146 L672 172 Z", class: "o-concrete" }, g);
      el("rect", { x: 606, y: 156, width: 18, height: 5, class: "o-slit" }, g);
      el("path", { d: "M604 158 L440 162", class: "o-fire" + (night ? " faint" : "") }, g);
    }, [640, 142]);
    item("south", 1020, 232, "middle", (g) => {
      for (const [x, y] of [[870, 240], [972, 330]]) el("circle", { cx: x, cy: y, r: 9, class: "o-slit" }, g);
      for (const [x, y] of night ? [[780, 176], [812, 188], [846, 212], [884, 244], [920, 270]] : [[930, 280], [1010, 334]]) figure(g, x, y, "o-jperson", true);
      el("path", { d: "M1080 372 L1070 346", class: "o-barrel" }, g);
      el("path", { d: night ? "M1068 338 Q760 -30 480 168" : "M1068 338 Q800 0 520 160", class: "o-shell jp" }, g);
      el("path", { d: "M800 170 L980 300 L1100 372 L1080 386 L940 320 L780 200 Z", class: "o-hit" }, g);
    }, [960, 292], "Southern (reverse) slope");
    footnote(svg, W, 462);
  }

  const DRAW = { beach: drawBeach, ridge: drawRidge, cliff: drawCliff };
  return { DEF, VIEWS, draw: (view, svg, pick, mode) => DRAW[view](svg, pick, mode) };
})();
