// Side views (cross-sections) of the defenses of Saipan: the landing beaches and the ridge behind them,
// a coastal gun position, and Death Valley. Schematic, not to scale.
window.SAIPAN_SECTION = (() => {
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
    // 1. beach
    fleet: { name: "Bombardment ships", side: "nv", sub: "Battleships, cruisers and destroyers",
      facts: [["June 13", "seven fast battleships, from long range"], ["June 14–15", "older battleships, better trained for this work"]],
      text: ["Ships' guns could smash anything they could see. But shells fly in a fairly flat path, so guns hidden behind a ridge were very hard to hit.", "The first day of shelling was fired from far out because of a fear of mines. It hit buildings more often than guns."] },
    reef: { name: "Coral reef", side: "nt", sub: "The natural barrier",
      facts: [["Water over it", "often only a few feet deep"], ["Who could cross", "amphibian tractors, but not ordinary landing boats"]],
      text: ["The reef runs along almost all of the west coast. Waves broke hard on its outer edge, and some tractors tipped over in the surf.", "Because every vehicle slowed down here, it was a perfect target."] },
    swimmers: { name: "Navy swimmers (UDT)", side: "nv", sub: "Underwater Demolition Teams, June 14", mode: "scout",
      facts: [["Job", "measure depth, look for mines and obstacles"], ["Found", "no mines, posts or wire on the landing reef"]],
      text: ["In broad daylight and under fire, swimmers crossed the lagoon with almost no protection. They marked the best routes for tanks.", "After Tarawa, the Navy had learned to check the water before sending in the troops."] },
    flags: { name: "Range flags", side: "jp", sub: "Small flags on bamboo sticks",
      facts: [["Purpose", "show gunners when a target reached a measured distance"]],
      text: ["Japanese gunners had fired practice shots at the reef and the beach before the invasion and recorded the results. When tractors passed a flag, the crews already knew their aim.", "There were no steel obstacles or rows of posts here. This simple system did more damage than most obstacles could have."] },
    lvt: { name: "Amphibian tractors (LVTs)", side: "us", sub: "The way over the reef", mode: "land",
      facts: [["Number", "about 700"], ["First 20 minutes", "8,000 Marines ashore"], ["Plan", "drive straight to the first ridge"]],
      text: ["Tractors swam from the ships, climbed over the reef and crawled up the beach. Armored versions with cannon led the way.", "The plan was to ride them about a mile inland. Trees, trenches, shell holes and soft ground stopped most of them near the sand, where the troops had to get out and fight."] },
    trench: { name: "Beach trenches and rifle pits", side: "jp", sub: "The first line of defense",
      facts: [["Weapons", "rifles, machine guns, grenades"], ["Also here", "\"spider holes,\" pits with hidden lids"]],
      text: ["Infantry dug trenches a short distance from the water. Soldiers in spider holes let Marines pass, then opened the lid and fired from behind.", "Many trenches survived the bombardment because a narrow ditch in sand is hard to hit."] },
    pillbox: { name: "Pillbox with anti-tank gun", side: "jp", sub: "Guns that fire along the beach",
      facts: [["Weapons", "37 mm or 47 mm guns, or machine guns"], ["Strongest at", "Afetna Point and Agingan Point"], ["Beaten by", "tank guns, flamethrowers, explosives and grenades"]],
      text: ["Pillboxes were small forts of logs, sand and concrete. Many faced along the beach, not out to sea, so that a single gun could hit a whole line of troops from the side.", "Riflemen in nearby trenches protected each one. Marines had to beat the riflemen first and then the pillbox."] },
    ditch: { name: "Tank ditch", side: "jp", sub: "A trap for vehicles",
      facts: [["Purpose", "stop tanks and tractors under the guns"]],
      text: ["Ditches, along with natural banks 4 to 5 feet high, kept vehicles from getting off the beach. Marines ended up using some of the ditches for shelter."] },
    stack: { name: "Observer in the smokestack", side: "jp", sub: "Charan Kanoa sugar mill",
      facts: [["Found", "many days after the town was captured"]],
      text: ["A Japanese soldier hid in a smokestack of the wrecked sugar mill and directed artillery at the Marines below. No one thought a person could still be up there after the bombardment."] },
    swamp: { name: "Lake Susupe swamp", side: "nt", sub: "A natural obstacle",
      facts: [["Problem", "deep mud that trapped people and vehicles"]],
      text: ["The swamp behind the beaches divided the attackers. Heavy vehicles had to use a few roads, and the Japanese guns were aimed at those roads."] },
    op: { name: "Observation post", side: "jp", sub: "The eyes of the artillery",
      facts: [["Tools", "field glasses, telephones, and wall diagrams of measured targets"]],
      text: ["From the ridge, observers could see every beach. Some posts had drawings on the wall showing each measured target, so a short telephone call could bring shells down on it.", "This is why the Marines needed the first ridge so badly."] },
    howitzer: { name: "Artillery on the reverse slope", side: "jp", sub: "75 mm, 105 mm and 150 mm guns",
      facts: [["Known guns", "at least sixteen 105 mm, thirty 75 mm and eight 150 mm"], ["Result", "most American losses on D-Day came from artillery and mortars"]],
      text: ["The reverse slope is the side of a hill facing away from the enemy. Howitzers can fire up and over the hill. Ships cannot see them, and flat-flying naval shells pass overhead.", "The weakness: no trucks or horses to move the guns, and no way to control them all together. Once the ridge was taken, most were lost."] },

    // 2. coast
    seasector: { name: "Guns covering the sea", side: "jp", sub: "The Navy's plan for Saipan",
      facts: [["West coast plan", "seven batteries from Agingan Point to Tanapag"], ["South and east plan", "five batteries at Nafutan Point and Magicienne Bay"], ["Gun sizes", "about 12, 14 and 15 cm (5 to 6 inches)"]],
      text: ["The Japanese Navy wanted guns to cover nearly every bit of water around the island, with areas of fire that overlapped.", "It was a good plan on paper. In June 1944 it was months away from being finished."] },
    minesw: { name: "Horned mines in the shallows", side: "jp", sub: "White Beach, on the south coast",
      facts: [["How it works", "a boat bends a horn, which sets off the mine"], ["Found on", "White Beach, not on the beaches used on D-Day"]],
      text: ["The metal horns held chemicals. When a boat hit one, it broke and fired the charge.", "White Beach was only a backup for the Americans, so these mines were never tested. U.S. troops found them after taking the area from inland."] },
    casemate: { name: "Naval gun in a casemate", side: "jp", sub: "6-inch gun · Agingan Point",
      facts: [["Protection", "thick concrete with a narrow opening"], ["Fate", "one at Agingan Point took a direct hit from a warship"]],
      text: ["A casemate protects a gun from everything except a hit through the opening. The narrow opening also limits how far the gun can turn.", "After the battle passed, U.S. troops used the wrecked casemate as an observation post."] },
    magazine: { name: "Ammunition room", side: "jp", sub: "Underground storage",
      facts: [["Kept apart because", "a hit on stored shells could destroy the gun and its crew"]],
      text: ["Shells and powder were kept in a protected room behind the gun and carried forward by hand."] },
    aagun: { name: "Dual-purpose gun", side: "jp", sub: "For planes and ships",
      facts: [["Size", "12 cm (about 5 inches)"], ["On Nafutan Point", "fired at U.S. infantry near the airfield"]],
      text: ["\"Dual-purpose\" means the gun could aim high at aircraft or low at ships. At Nafutan Point such guns were turned on American soldiers crossing the southern plain."] },
    crew: { name: "Trenches around the battery", side: "jp", sub: "Infantry protecting the guns",
      facts: [["Job", "keep attackers from reaching the gun from behind"]],
      text: ["A big gun is helpless against soldiers who come up behind it. Trenches and machine-gun pits guarded the land side.", "From Agingan Point these troops also attacked the Marines' flank on D-Day."] },
    depot: { name: "Guns that never got mounted", side: "jp", sub: "Still in storage or lying on the ground", mode: "found",
      facts: [["Found on Nafutan Point", "four 6-inch guns and three 14 cm guns, not yet put in place"], ["Missing", "cement, steel and time"]],
      text: ["When Americans took Nafutan Point they found seven large guns that had never been put in place.", "U.S. submarines deserve much of the credit. By sinking supply ships, they weakened Saipan's defenses before a single Marine landed."] },

    // 3. valley
    summit: { name: "Mount Tapotchau", side: "jp", sub: "1,554 feet · observation posts",
      facts: [["Taken", "June 25"], ["View", "nearly the whole island"]],
      text: ["Observers here could direct fire anywhere in the south. Losing the mountain cost the Japanese their best view, and gave it to the Americans."] },
    caves: { name: "Caves in the cliffs", side: "jp", sub: "Natural and man-made",
      facts: [["Special feature", "some had steel doors that opened to fire and then closed"], ["Beaten by", "flamethrowers, explosives and tank guns at close range"]],
      text: ["Plants hid the openings. Bombs and shells rarely reached the people inside.", "Some caves held civilians, not soldiers. Interpreters called for people to come out, but it was often impossible to know who was there."] },
    jtank: { name: "Hidden Japanese tanks", side: "jp", sub: "Survivors of the 9th Tank Regiment",
      facts: [["Number left", "a few, after the night attack of June 17"]],
      text: ["Tanks hidden in trees fired across the valley, then moved. A single tank under cover could stop a much larger force in the open."] },
    floor: { name: "The valley floor", side: "us", sub: "27th Infantry Division",
      facts: [["Width", "about 1,200 yards"], ["Cover", "farm fields and a few trees"]],
      text: ["Soldiers in the open were under fire from both sides at once. This is called a crossfire.", "Every attack straight up the valley failed until the ridges on both sides were dealt with."] },
    ustank: { name: "U.S. tanks", side: "us", sub: "Medium and light tanks",
      facts: [["Problem", "smoke, rough ground and anti-tank guns"]],
      text: ["Tanks helped where the ground allowed it. In the valley they were easy to see and hard to protect, and several were knocked out.", "They worked best together with infantry, close to the caves."] },
    purple: { name: "Purple Heart Ridge", side: "jp", sub: "The eastern wall",
      facts: [["Cleared", "by June 30"], ["Named for", "the medal for troops wounded or killed"]],
      text: ["This line of hills had machine guns and mortars that could sweep the valley. Taking the ridge, hill by hill, finally opened the way."] },
    mortar: { name: "Mortars behind the ridge", side: "jp", sub: "High, curving fire",
      facts: [["Hard to find because", "the crews were out of sight behind the crest"]],
      text: ["A mortar throws its shell high into the air, so it can sit behind a hill and still hit the valley. Observers above told the crews where to aim."] },
  };

  const VIEWS = {
    beach: { title: "The landing beaches", order: ["fleet", "reef", "swimmers", "flags", "lvt", "trench", "pillbox", "ditch", "stack", "swamp", "op", "howitzer"],
      help: "The west coast, near Charan Kanoa. Click any part of the drawing to learn about it.",
      lead: "There were almost no man-made obstacles in the water. The danger was the reef, the guns on the beach, and above all the artillery hidden behind the first ridge.",
      modeLabel: "Show:",
      modes: [["scout", "June 14: scouting", "The day before: Navy swimmers check the reef and find no mines or posts. Japanese gunners have already measured the distance to every flag."],
        ["land", "June 15: the landing", "About 8:43 a.m.: tractors cross the reef. Shells fired from behind the ridge fall on the reef and the beach."]] },
    coast: { title: "A coastal gun position", order: ["seasector", "minesw", "casemate", "magazine", "crew", "aagun", "depot"],
      help: "A battery on a point of land. The drawing combines features of Agingan Point, Nafutan Point and White Beach.",
      lead: "Big naval guns were meant to sink ships before the troops could land. Compare the plan with what the Americans found.",
      modeLabel: "Compare:",
      modes: [["plan", "The Japanese plan", "The plan: guns in concrete, mines in the shallows, and infantry guarding the rear. Work was due to be finished around November 1944."],
        ["found", "What the Americans found", "June 1944: some guns were in place and were knocked out by ships. Others were still lying on the ground, waiting for cement and steel."]] },
    valley: { title: "Death Valley", order: ["summit", "caves", "jtank", "floor", "ustank", "purple", "mortar"],
      help: "The center of the island, looking north. Mount Tapotchau is on the left (west). Click any part to learn about it.",
      lead: "The Japanese used the shape of the land as their fortress. Whoever walked up the middle was in range of both sides.",
      modeLabel: "Choose a tactic:",
      modes: [["open", "Straight up the valley (June 23–24)", "The 27th Division attacks through the open fields. Fire from both ridges stops it with heavy losses."],
        ["heights", "Take the heights (June 25–30)", "Marines capture Mount Tapotchau. Soldiers pin down the enemy in the valley while others clear Purple Heart Ridge. The crossfire fades."]] },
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

  const wave = (svg, y, x1) => { let d = "M0 " + y; for (let x = 0; x < x1; x += 30) d += " q15 -5 30 0"; el("path", { d, class: "o-surface" }, svg); };

  // ------------------------------------------------------------------ 1. water and beach
  function drawBeach(svg, pick, mode) {
    const scout = mode === "scout", W = 1500;
    frame(svg, W, 40, 430, "◀ WEST: Philippine Sea", "EAST: inland ▶");
    el("path", { d: "M0 456 L250 452 C300 446 316 372 340 336 L600 330 L690 298 L700 470 L0 470 Z", class: "o-reef" }, svg);
    el("path", { d: "M590 331 L700 292 L770 280 L770 470 L590 470 Z", class: "o-sand" }, svg);
    const land = "M700 292 L770 278 L838 278 L846 306 L880 306 L890 276 L1000 276 L1016 290 L1100 290 L1116 274 C1160 262 1190 176 1240 160 C1276 156 1300 220 1350 268 L1500 276";
    el("path", { d: land + " L1500 470 L700 470 Z", class: "o-land" }, svg);
    el("path", { d: land, class: "o-turf" }, svg);
    const item = makeItem(svg, pick);
    item("reef", 440, 412, "middle", (g) => el("path", { d: "M296 420 C312 380 324 356 340 336 L600 330 L600 424 L300 424 Z", class: "o-hit" }, g));
    item("swamp", 1058, 340, "middle", (g) => { el("path", { d: "M1000 276 L1016 294 L1100 294 L1116 275 Z", class: "o-water" }, g); for (const x of [1022, 1040, 1066, 1088]) el("path", { d: `M${x} 282 l-3 -14 M${x} 282 l4 -12`, class: "o-post thin" }, g); el("rect", { x: 1000, y: 262, width: 116, height: 40, class: "o-hit" }, g); }, [1058, 298], "Swamp");
    el("path", { d: "M0 300 L690 300 L600 330 L340 336 C316 372 300 446 250 452 L0 456 Z", class: "o-water see" }, svg);
    wave(svg, 300, 680);
    const over = makeItem(svg, pick);
    over("fleet", 160, 178, "middle", (g) => {
      el("path", { d: "M50 304 L36 282 L266 282 L248 304 Z M110 282 L110 266 L132 266 L132 240 L156 240 L156 266 L180 266 L180 282 Z M140 240 L140 204 L144 204 L144 240", class: "o-ship" }, g);
      for (const x of [78, 202]) { el("rect", { x, y: 270, width: 24, height: 12, rx: 3, class: "o-ship" }, g); el("path", { d: `M${x + 22} 273 L${x + 52} 260`, class: "o-barrel" }, g); }
      burst(g, 262, 254, 11);
      el("path", { d: "M272 250 Q700 60 1216 164", class: "o-shell" }, g);
    }, [145, 202]);
    over("flags", 470, 214, "middle", (g) => {
      for (const x of [372, 470, 566]) { el("path", { d: `M${x} 334 L${x} 268`, class: "o-post thin" }, g); el("path", { d: `M${x} 268 L${x + 18} 275 L${x} 282 Z`, class: "o-flag" }, g); }
      el("rect", { x: 360, y: 262, width: 40, height: 50, class: "o-hit" }, g); el("rect", { x: 456, y: 262, width: 40, height: 50, class: "o-hit" }, g); el("rect", { x: 554, y: 262, width: 40, height: 50, class: "o-hit" }, g);
    }, [470, 262]);
    if (scout) over("swimmers", 470, 366, "middle", (g) => {
      for (const x of [408, 512]) { el("path", { d: `M${x} 312 L${x + 26} 308 M${x} 312 L${x - 10} 308 M${x} 312 L${x - 10} 316`, class: "o-swim" }, g); el("circle", { cx: x + 30, cy: 306, r: 4.5, class: "o-person-head" }, g); }
      el("rect", { x: 392, y: 294, width: 160, height: 28, class: "o-hit" }, g);
    }, [470, 320]);
    else over("lvt", 640, 236, "middle", (g) => { lvt(g, 424, 330); lvt(g, 520, 328); lvt(g, 668, 304); burst(g, 330, 292, 15); burst(g, 606, 306, 13); }, [664, 270], "Amphibian tractors");
    over("trench", 742, 344, "middle", (g) => {
      el("path", { d: "M722 288 L728 314 L752 314 L758 281 Z", class: "o-dark" }, g);
      figure(g, 734, 316, "o-jperson", true); figure(g, 750, 316, "o-jperson", true);
      if (!scout) el("path", { d: "M718 282 L690 288", class: "o-fire" }, g);
    }, null, "Trench");
    over("pillbox", 800, 178, "middle", (g) => {
      el("path", { d: "M768 279 Q774 238 802 236 Q830 238 836 279 Z", class: "o-sandmound" }, g);
      el("path", { d: "M780 279 L784 250 L820 250 L824 279 Z", class: "o-concrete" }, g);
      el("rect", { x: 782, y: 259, width: 18, height: 6, class: "o-slit" }, g);
      el("path", { d: "M790 262 L764 263", class: "o-barrel thin" }, g);
      if (!scout) el("path", { d: "M760 263 L700 270", class: "o-fire" }, g);
    }, [802, 234]);
    over("ditch", 864, 344, "middle", (g) => el("path", { d: "M836 268 L846 308 L880 308 L892 268 Z", class: "o-hit" }, g), [864, 312]);
    over("stack", 952, 122, "middle", (g) => {
      el("path", { d: "M904 276 L904 246 L920 236 L926 250 L940 242 L940 276 Z M976 276 L976 252 L1000 246 L1000 276 Z", class: "o-concrete" }, g);
      el("path", { d: "M946 276 L951 152 L965 152 L970 276 Z", class: "o-brick" }, g);
      el("circle", { cx: 958, cy: 148, r: 5, class: "o-jperson-head" }, g);
      el("path", { d: "M953 146 q5 -6 10 0", class: "o-jperson-helmet" }, g);
    }, [958, 140], "Smokestack observer");
    over("op", 1240, 106, "middle", (g) => {
      el("path", { d: "M1222 166 L1226 148 L1258 148 L1262 166 Z", class: "o-concrete" }, g); el("rect", { x: 1226, y: 153, width: 14, height: 5, class: "o-slit" }, g);
      el("path", { d: "M1220 156 L600 296", class: "o-fire faint" }, g);
      el("path", { d: "M1262 164 Q1300 210 1352 262", class: "o-wire" }, g);
      el("rect", { x: 1212, y: 138, width: 60, height: 34, class: "o-hit" }, g);
    }, [1240, 144]);
    over("howitzer", 1376, 336, "middle", (g) => {
      for (const x of [1364, 1444]) { el("path", { d: `M${x - 30} 271 Q${x - 26} 250 ${x - 18} 262 M${x + 20} 274 q8 -14 12 0`, class: "o-sandring" }, g); el("circle", { cx: x, cy: 264, r: 10, class: "o-wheel" }, g); el("path", { d: `M${x} 258 L${x - 26} 226`, class: "o-barrel" }, g); }
      if (!scout) { burst(g, 1334, 220, 10); el("path", { d: "M1332 214 Q900 -110 612 294 M1412 214 Q900 -170 336 280", class: "o-shell jp" }, g); }
      el("rect", { x: 1330, y: 216, width: 136, height: 62, class: "o-hit" }, g);
    }, [1390, 282], "Hidden artillery");
    el("text", { x: 1290, y: 192, "text-anchor": "start", class: "o-tiny strong", text: "reverse slope" }, svg);
    footnote(svg, W, 462);
  }

  // ------------------------------------------------------------------ 2. coastal gun
  function drawCoast(svg, pick, mode) {
    const plan = mode === "plan", W = 1400;
    frame(svg, W, 40, 430, "◀ SEA", "inland ▶");
    el("path", { d: "M0 458 L200 440 L360 386 L500 334 L520 470 L0 470 Z", class: "o-reef" }, svg);
    const top = "M500 334 L520 256 L600 232 L820 230 L900 240 L1400 246";
    el("path", { d: top + " L1400 470 L500 470 Z", class: "o-land rock" }, svg);
    el("path", { d: "M520 256 L600 232 L820 230 L900 240 L1400 246", class: "o-turf" }, svg);
    const item = makeItem(svg, pick);
    item("minesw", 356, 434, "middle", (g) => {
      for (const [x, y] of [[316, 392], [386, 366], [448, 342]]) { el("circle", { cx: x, cy: y, r: 11, class: "o-mine" }, g); for (const a of [-2.5, -1.57, -0.6]) el("path", { d: `M${x + Math.cos(a) * 11} ${y + Math.sin(a) * 11} L${x + Math.cos(a) * 17} ${y + Math.sin(a) * 17}`, class: "o-horn" }, g); }
      el("path", { d: "M296 400 L460 320 L470 352 L310 416 Z", class: "o-hit" }, g);
    }, [386, 382]);
    el("path", { d: "M0 300 L508 300 L500 334 L360 386 L200 440 L0 458 Z", class: "o-water see" }, svg);
    wave(svg, 300, 500);
    const over = makeItem(svg, pick);
    over("seasector", 200, 130, "middle", (g) => {
      el("path", { d: "M560 236 L0 170 L0 296 Z", class: "o-sector" }, g);
      if (plan) { el("path", { d: "M44 300 L34 284 L160 284 L148 300 Z M80 284 L80 268 L116 268 L116 284", class: "o-ship" }, g); el("path", { d: "M604 214 Q380 100 130 276", class: "o-shell jp" }, g); }
    }, [200, 192]);
    if (!plan) { const g = el("g", { "aria-hidden": "true" }, svg); el("path", { d: "M44 300 L34 284 L160 284 L148 300 Z M80 284 L80 268 L116 268 L116 284", class: "o-ship" }, g); el("path", { d: "M150 270 Q380 120 636 200", class: "o-shell" }, g); }
    over("casemate", 680, 134, "middle", (g) => {
      el("path", { d: "M612 232 L620 176 L752 170 L764 230 Z", class: "o-concrete" }, g);
      el("path", { d: "M616 206 L622 188 L676 190 L676 218 L614 220 Z", class: "o-slit" }, g);
      if (plan) { el("path", { d: "M690 206 L572 200", class: "o-barrel big" }, g); el("rect", { x: 676, y: 196, width: 34, height: 22, class: "o-steelfill" }, g); figure(g, 734, 230, "o-jperson", true); }
      else { el("path", { d: "M690 210 L600 226", class: "o-barrel big" }, g); burst(g, 640, 196, 24); el("path", { d: "M696 172 L706 190 L698 204 L710 226 M660 174 L654 184", class: "o-crack" }, g); }
    }, [690, 168]);
    over("magazine", 756, 400, "middle", (g) => {
      el("path", { d: "M744 232 L744 300", class: "o-tunnel" }, g);
      el("rect", { x: 690, y: 296, width: 136, height: 56, rx: 4, class: "o-dark" }, g);
      for (let i = 0; i < 6; i++) el("rect", { x: 702 + i * 20, y: 334, width: 15, height: 14, class: "o-crate" }, g);
      for (let i = 0; i < 4; i++) el("path", { d: `M${712 + i * 14} 332 v-14 q3 -8 6 0 v14 Z`, class: "o-steelfill" }, g);
    }, [756, 358]);
    over("crew", 900, 316, "middle", (g) => {
      for (const x of [862, 924]) { el("path", { d: `M${x} 236 L${x + 5} 266 L${x + 33} 266 L${x + 38} 240 Z`, class: "o-dark" }, g); figure(g, x + 18, 268, "o-jperson"); }
    }, [900, 274], "Trenches");
    over("aagun", 1070, 160, "middle", (g) => {
      el("path", { d: "M1024 243 Q1030 222 1044 238 M1098 244 Q1108 222 1118 244", class: "o-sandring" }, g);
      el("path", { d: "M1056 244 L1062 222 L1080 222 L1086 244 Z", class: "o-steelfill" }, g);
      el("path", { d: "M1072 222 L1030 178", class: "o-barrel big" }, g);
      el("rect", { x: 1022, y: 172, width: 98, height: 74, class: "o-hit" }, g);
    }, [1050, 192]);
    if (!plan) over("depot", 1270, 160, "middle", (g) => {
      for (const [x, y] of [[1190, 240], [1206, 228], [1280, 240]]) { el("path", { d: `M${x} ${y} L${x + 92} ${y - 2}`, class: "o-barrel big" }, g); el("rect", { x: x - 8, y: y - 8, width: 26, height: 14, rx: 3, class: "o-steelfill" }, g); }
      el("rect", { x: 1176, y: 212, width: 206, height: 36, class: "o-hit" }, g);
    }, [1270, 216], "Guns never mounted");
    footnote(svg, W, 462);
  }

  // ------------------------------------------------------------------ 3. Death Valley
  function drawValley(svg, pick, mode) {
    const open = mode === "open", W = 1400;
    frame(svg, W, 40, 430, "◀ WEST", "EAST ▶");
    const top = "M0 300 C60 250 110 130 190 112 C230 108 262 130 284 178 L306 262 L330 330 C360 372 400 386 450 390 L860 392 C920 390 960 330 1010 274 C1050 236 1090 230 1130 250 C1180 280 1220 340 1280 366 L1400 376";
    el("path", { d: top + " L1400 470 L0 470 Z", class: "o-land rock" }, svg);
    el("path", { d: top, class: "o-turf" }, svg);
    el("text", { x: 655, y: 440, "text-anchor": "middle", class: "o-tiny strong", text: "◀ about 1,200 yards ▶" }, svg);
    const item = makeItem(svg, pick);
    item("summit", 300, 92, "start", (g) => {
      el("path", { d: "M178 113 L182 96 L212 96 L216 111 Z", class: "o-concrete" }, g); el("rect", { x: 196, y: 101, width: 16, height: 5, class: "o-slit" }, g);
      if (!open) { figure(g, 232, 118, "o-person"); figure(g, 160, 120, "o-person"); }
      el("rect", { x: 150, y: 80, width: 100, height: 40, class: "o-hit" }, g);
    }, [220, 100]);
    item("caves", 132, 356, "middle", (g) => {
      for (const [x, y] of [[292, 206], [308, 268], [330, 326]]) {
        el("path", { d: `M${x - 74} ${y - 4} h60 l14 -8 v24 l-14 -2 h-60 Z`, class: "o-dark" }, g);
        el("rect", { x: x - 6, y: y - 14, width: 7, height: 26, class: "o-steelfill" }, g);
        if (open) el("path", { d: `M${x + 4} ${y} L${560 + (y - 200) * 0.4} 366`, class: "o-fire" }, g);
      }
      if (open) for (const [x, y] of [[262, 268], [282, 330]]) figure(g, x - 10, y + 6, "o-jperson");
    }, [226, 280]);
    item("jtank", 442, 306, "middle", (g) => {
      tank(g, 430, 389);
      for (const x of [398, 462]) { el("path", { d: `M${x} 390 V356`, class: "o-post" }, g); el("circle", { cx: x, cy: 350, r: 15, class: "o-tree" }, g); }
      if (open) el("path", { d: "M480 352 L640 366", class: "o-fire" }, g);
    }, [432, 338], "Hidden tank");
    item("floor", 640, 254, "middle", (g) => {
      for (const x of open ? [590, 622, 654, 690] : [600, 640]) figure(g, x, 391, "o-person", x > 640);
      if (open) { burst(g, 570, 376, 14); burst(g, 716, 378, 16); }
      el("rect", { x: 560, y: 344, width: 170, height: 48, class: "o-hit" }, g);
    }, [640, 346], open ? "Soldiers in the open" : "Holding force");
    item("ustank", 806, 318, "middle", (g) => { tank(g, 796, 391); if (open) burst(g, 806, 352, 13); }, [802, 344]);
    item("purple", 1070, 150, "middle", (g) => {
      for (const [x, y] of [[968, 322], [1012, 272], [1054, 238]]) { el("circle", { cx: x, cy: y, r: 9, class: "o-slit" }, g); if (open) { el("path", { d: `M${x} ${y} L${x - 16} ${y + 3}`, class: "o-barrel thin" }, g); el("path", { d: `M${x - 20} ${y + 4} L${700 + (322 - y) * 0.3} 366`, class: "o-fire" }, g); } }
      if (!open) for (const [x, y] of [[990, 298], [1034, 254], [1086, 236], [1124, 248]]) figure(g, x, y, "o-person");
      el("path", { d: "M950 330 L1010 262 L1090 222 L1140 246 L1130 262 L1050 256 L976 336 Z", class: "o-hit" }, g);
    }, [1070, 190]);
    item("mortar", 1234, 246, "middle", (g) => {
      el("path", { d: "M1196 332 L1208 358 L1250 362 L1262 360 Z", class: "o-dark" }, g);
      el("path", { d: "M1232 356 L1216 324", class: "o-barrel" }, g);
      if (open) el("path", { d: "M1214 318 Q960 -40 724 366", class: "o-shell jp" }, g);
      el("rect", { x: 1196, y: 316, width: 66, height: 46, class: "o-hit" }, g);
    }, [1228, 312], "Mortars");
    footnote(svg, W, 462);
  }

  const DRAW = { beach: drawBeach, coast: drawCoast, valley: drawValley };
  return { DEF, VIEWS, draw: (view, svg, pick, mode) => DRAW[view](svg, pick, mode) };
})();
