// The Battle of the Bulge: side-view drawings (schematic, not to scale). West is always on the left.
window.BULGE_SECTION = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] !== undefined && attrs[k] !== null) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  }

  const DEF = {
    // ---- the thin line
    village: { name: "Village strongpoint", side: "us", facts: [["Held by", "Often one company: 100–200 soldiers"], ["Purpose", "Block the road"]],
      text: ["There were too few soldiers for a continuous line. So the 28th Division put its companies into the villages along the ridge road. Stone houses gave cover, and the roads the Germans needed ran right through them.", "Hosingen, Marnach and other villages held out for one to two days, although they were surrounded."] },
    outpost: { name: "Outposts", side: "us", facts: [["Job", "Watch the river and give the alarm"]],
      text: ["Small groups stood in foxholes on the slope above the Our. By night, many were pulled back to the villages. That left the river bank almost empty."] },
    gap: { name: "The gap between villages", side: "nt", facts: [["Width", "Often a mile or more"]],
      text: ["Between the strongpoints there was only forest and fields, with a patrol now and then. German infantry walked through in the fog and came out behind the American posts."] },
    usguns: { name: "American artillery", side: "us", facts: [["Position", "A mile or two behind the ridge"]],
      text: ["Guns behind the ridge could fire over it at the river crossings. The gunners often had to defend their own guns with rifles when Germans appeared from the woods."] },
    river: { name: "The Our River and its bridges", side: "nt", facts: [["Width", "Narrow, but too steep and deep for tanks"], ["Tank bridge at Dasburg ready", "Afternoon of December 16"]],
      text: ["Infantry crossed in rubber boats before dawn. Tanks had to wait until engineers had built a heavy bridge. The steep, twisting road down to the river made that much slower than planned.", "Here the panzers lost most of the first day."] },
    infantry: { name: "German assault infantry", side: "ge", facts: [["Order", "Go around the villages, do not stop"]],
      text: ["In Manteuffel's army small groups crossed the river before the guns opened fire. Dressed in white or in camouflage, they moved through the gaps and headed for the roads in the American rear."] },
    lights: { name: "Searchlights", side: "ge", mode: "dawn", facts: [["Trick", "Light reflected from low clouds"]],
      text: ["Searchlights shone on the bottom of the clouds. The pale light helped German infantry to find the way before sunrise. Soldiers called it \"artificial moonlight.\""] },
    geguns: { name: "German guns and rocket launchers", side: "ge", facts: [["Number on the whole front", "About 1,900"], ["Opened fire", "5:30 a.m."]],
      text: ["The shelling cut telephone lines and woke the front, but many shells missed the strongpoints. When tanks and infantry moved on, the guns could not follow quickly on the crowded roads."] },
    panzers: { name: "Panzer divisions waiting", side: "ge", facts: [["Waiting for", "The bridge and an open road"]],
      text: ["The tanks stood in line in the forest behind the West Wall. The plan needed them across the river on the first morning. Each hour of waiting used up the surprise."] },
    bunker: { name: "West Wall bunker", side: "ge", facts: [["Built", "1938–1940"]],
      text: ["The bunkers and the thick forest of the Eifel hid the German build-up. American planes could not see much through trees and fog."] },

    // ---- the roadblock
    engineers: { name: "Combat engineers", side: "us", facts: [["At Trois-Ponts", "About 140 engineers of the 51st Battalion"], ["Weapons", "Explosives, mines, a few bazookas and machine guns"]],
      text: ["Engineers normally built roads and ran sawmills in the Ardennes. When the attack came, they were often the only troops between the Germans and the Meuse.", "They wired the bridges with explosives and waited until the enemy was close. If they fired too early, their own troops could not get back."] },
    bridge: { name: "The bridge", side: "nt", facts: [["Weight of a Tiger II tank", "About 70 tons"]],
      text: ["Many small bridges in the Ardennes could not carry heavy tanks anyway. When a strong one was blown, a column had to turn around and look for another road.", "Peiper is said to have cursed \"the damned engineers\" when one more bridge blew up in front of him."] },
    atgun: { name: "Anti-tank gun", side: "us", facts: [["At Trois-Ponts", "One 57 mm gun"]],
      text: ["A light gun could not break the front armor of a Panther. But it could hit the tracks of the first tank. That was enough to block a narrow road. At Trois-Ponts the gun stopped the first tank just long enough for the bridge guards to blow the bridges. Four of its crew were killed."] },
    trees: { name: "Fallen trees and mines", side: "us", facts: [["Cost", "A saw or a little explosive"]],
      text: ["Trees blown down across the road, with mines between them, could hold up a column for an hour or more. Someone had to clear them under fire."] },
    slope: { name: "Steep forest slope", side: "nt", facts: [["Effect", "No way around"]],
      text: ["On one side the hill, on the other side the river: tanks could not leave the road to go around an obstacle or spread out to fight. Only the first one or two tanks could shoot."] },
    column: { name: "German tank column", side: "ge", facts: [["Kampfgruppe Peiper", "About 4,800 men and 600 vehicles"], ["Length on the road", "Many miles"]],
      text: ["A long column has only one front. If the first tank is hit, everyone behind it must stop. Officers at the back did not even know why."] },
    fuel: { name: "Fuel trucks", side: "ge", facts: [["Problem", "They were far behind the tanks"]],
      text: ["In hills and mud, tanks used much more fuel than planned. The fuel trucks were at the back of the line, or stuck in a jam many miles away. When Stavelot was taken back, they could not get through to Peiper at all."] },
    planes: { name: "American fighter-bombers", side: "us", facts: [["Main type", "P-47 Thunderbolt"], ["Could attack from", "December 23, when the sky cleared"]],
      text: ["With clear skies, the same narrow road became a trap. Pilots hit the first and the last vehicle, and those in between could not move. After December 23 the Germans moved mostly at night."] },
    arty: { name: "Artillery behind the hill", side: "us", facts: [["Strength", "Many batteries on one target at once"]],
      text: ["American gunners could aim many guns from different places at the same crossroads, so that all shells landed together."] },
  };

  const VIEWS = {
    roadblock: { title: "The roadblock", order: ["engineers", "atgun", "arty", "bridge", "trees", "slope", "column", "fuel", "planes"],
      help: "A narrow valley road like the one at Trois-Ponts. The German column comes from the east. Click any part of the drawing, and use the buttons to change the scene.",
      lead: "How could a handful of soldiers stop a column of tanks? The answer is the land. In the Ardennes, a road, a river and a bridge could be worth more than a hundred tanks.",
      modeLabel: "What happens:", modes: [["stand", "The bridge is standing", "The tanks are close. The engineers have set their explosives. If the bridge stays up, the road to the Meuse is open."], ["blown", "The bridge is blown", "The column stops. It has to turn back and look for another bridge, and it burns fuel that it cannot replace."], ["clear", "The sky clears (Dec 23)", "Planes can see the road now. Stuck vehicles are easy targets, and fuel trucks cannot move by day."]] },
    ridge: { title: "The attack on a thin line", order: ["usguns", "village", "gap", "outpost", "river", "infantry", "lights", "geguns", "bunker", "panzers"],
      help: "A slice through the front of the 28th Division, from the American ridge in the west over the Our River to the German forests in the east. Click any part of the drawing.",
      lead: "On December 16 the 28th Division held about 25 miles with three regiments. It could not be everywhere. Compare the first hour with the rest of the day.",
      modeLabel: "Time:", modes: [["dawn", "5:30 a.m.", "Shells fall, searchlights light up the clouds, and infantry is already crossing the river in the dark."], ["day", "Later that day", "The Germans have gone around the villages, but the villages still block the roads. The tanks are still waiting for their bridge."]] },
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

  // ------------------------------------------------------------------ 1. the roadblock
  function drawRoadblock(svg, pick, mode) {
    const blown = mode !== "stand", clear = mode === "clear", W = 1400, Y = 350;
    frame(svg, W, 40, 440, "◀ WEST: to the Meuse", "EAST: German column ▶");
    if (!clear) el("path", { d: "M0 40 H1400 V96 q-60 26 -130 6 q-80 30 -170 4 q-90 28 -190 0 q-90 26 -180 2 q-100 30 -190 0 q-90 24 -180 0 q-90 26 -190 2 q-90 18 -170 -4 Z", class: "o-cloud" }, svg);
    if (!clear) { el("text", { x: 14, y: 60, class: "o-head", text: "◀ WEST: to the Meuse" }, svg); el("text", { x: W - 14, y: 60, "text-anchor": "end", class: "o-head", text: "EAST: German column ▶" }, svg); }
    const item = makeItem(svg, pick);
    item("slope", 1010, 176, "middle", (g) => {
      el("path", { d: `M560 ${Y} C640 280 700 236 800 218 L1400 196 L1400 ${Y} Z`, class: "o-hill" }, g);
      for (let i = 0; i < 24; i++) { const x = 690 + i * 30; tree(g, x, 262 - (x - 690) * 0.075 + (i % 3) * 13, 0.8 + (i % 2) * 0.2); }
    });
    el("path", { d: `M0 ${Y} H380 L412 480 H0 Z`, class: "o-earth" }, svg);
    el("path", { d: `M560 ${Y} H1400 V480 H524 Z`, class: "o-earth" }, svg);
    el("path", { d: `M398 424 H539 L524 480 H412 Z`, class: "o-water" }, svg);
    el("path", { d: "M398 424 q12 -5 24 0 t24 0 t24 0 t24 0 t24 0 t20 0", class: "o-surface" }, svg);
    el("path", { d: `M0 ${Y} H380 M560 ${Y} H1400`, class: "o-road" }, svg);
    const it = makeItem(svg, pick);
    it("arty", 74, 240, "middle", (g) => { fieldgun(g, 52, Y - 2, false, -38); if (blown) { el("path", { d: "M96 312 Q420 40 760 300", class: "o-shell" }, g); burst(g, 762, 306, 16); } }, null, "Artillery");
    it("engineers", 200, 208, "middle", (g) => { house(g, 150, Y - 2, 76, 58); for (const x of [246, 270]) figure(g, x, Y - 2, "o-us"); el("rect", { x: 284, y: Y - 16, width: 20, height: 14, class: "o-crate" }, g); el("path", { d: `M294 ${Y - 16} v-10 M286 ${Y - 26} h16`, class: "o-wire" }, g); if (!blown) el("path", { d: `M304 ${Y - 6} Q350 ${Y + 20} 392 ${Y + 14} L440 ${Y + 18}`, class: "o-wire" }, g); });
    it("atgun", 344, 274, "middle", (g) => { fieldgun(g, 336, Y - 2, false, -24); figure(g, 312, Y - 2, "o-us"); if (mode === "stand") el("path", { d: "M384 326 L640 330", class: "o-fire" }, g); }, [340, 316], "Anti-tank gun");
    it("bridge", 470, 460, "middle", (g) => {
      if (!blown) { el("path", { d: `M376 ${Y - 4} H564 V${Y + 10} H376 Z`, class: "o-stonewall" }, g); el("path", { d: `M390 ${Y + 10} Q470 ${Y + 14} 470 ${Y + 74} H456 Q452 ${Y + 40} 390 ${Y + 36} Z M550 ${Y + 10} Q470 ${Y + 14} 470 ${Y + 74} H484 Q488 ${Y + 40} 550 ${Y + 36} Z`, class: "o-stonewall" }, g); for (const x of [436, 494]) el("rect", { x, y: Y + 12, width: 14, height: 9, class: "o-bomb" }, g); }
      else { el("path", { d: `M376 ${Y - 4} H412 L424 ${Y + 16} L396 ${Y + 14} L388 ${Y + 36} H380 Z M564 ${Y - 4} H532 L516 ${Y + 12} L544 ${Y + 14} L552 ${Y + 36} H562 Z M440 428 l26 -20 l14 12 l-8 14 Z M486 432 l22 -10 l8 12 Z`, class: "o-stonewall" }, g); if (mode === "blown") { burst(g, 470, Y - 6, 44); el("path", { d: `M438 ${Y - 40} l-10 -22 M470 ${Y - 54} v-26 M504 ${Y - 42} l14 -22`, class: "o-wire" }, g); } }
    }, null, blown ? "The bridge, destroyed" : "The bridge, with explosives");
    it("trees", 690, 384, "middle", (g) => { for (const [x, r] of [[592, -4], [612, 5]]) el("path", { d: `M${x} ${Y - 3} l54 ${-10 + r} l1 7 l-54 ${10 - r} Z`, class: "o-log" }, g); el("path", { d: `M640 ${Y - 14} l18 -10 M646 ${Y - 10} l20 -2 M634 ${Y - 16} l8 -14`, class: "o-twig" }, g); el("rect", { x: 584, y: Y - 34, width: 90, height: 36, class: "o-hit" }, g); }, null, "Fallen trees and mines");
    it("column", 860, 300, "middle", (g) => { for (const x of [740, 860, 980]) tank(g, x, Y - 1, "o-getank", true); for (const x of [797, 918, 1034]) figure(g, x, Y - 1, "o-ge", true); if (clear) { el("path", { d: "M728 304 q-12 -30 6 -52 q-6 -22 14 -40 q16 26 4 46 q14 22 0 46 Z", class: "o-smoke" }, g); burst(g, 740, 318, 18); } });
    it("fuel", 1250, 284, "middle", (g) => { for (const x of [1140, 1250, 1350]) truck(g, x, Y - 1, true); for (const x of [1128, 1144, 1238, 1254, 1338, 1354]) el("rect", { x: x + 6, y: Y - 50, width: 13, height: 15, class: "o-bomb" }, g); if (clear) { burst(g, 1350, 316, 24); el("path", { d: "M1344 296 q-14 -26 4 -46 q-4 -20 16 -34 q14 24 2 42 q12 20 -2 40 Z", class: "o-smoke" }, g); } }, null, "Fuel trucks, far behind");
    if (clear) it("planes", 640, 90, "middle", (g) => { plane(g, 560, 130, 1); plane(g, 690, 150, 1.1); for (const [x, y] of [[722, 206], [744, 238]]) el("path", { d: `M${x} ${y} l12 16 l6 -4 l-12 -16 Z`, class: "o-bomb" }, g); });
    footnote(svg, W, 472);
  }

  // ------------------------------------------------------------------ 2. the thin line
  function drawRidge(svg, pick, mode) {
    const night = mode === "dawn", W = 1500;
    frame(svg, W, 40, 440, "◀ WEST: American side", "EAST: German side ▶", night);
    if (night) { el("path", { d: "M0 72 H1500 V100 q-60 22 -130 4 q-80 26 -170 2 q-90 24 -190 0 q-90 22 -180 2 q-100 26 -190 0 q-90 20 -180 0 q-90 22 -190 2 q-90 16 -270 -4 Z", class: "o-cloud dim" }, svg); el("ellipse", { cx: 760, cy: 100, rx: 230, ry: 16, class: "o-glow" }, svg); }
    el("path", { d: "M0 300 C90 280 180 236 300 226 L470 224 C560 230 640 300 720 384 L745 402 L835 402 L862 384 C930 300 990 262 1080 254 L1500 240 L1500 480 L0 480 Z", class: "o-earth" }, svg);
    el("path", { d: "M738 396 H842 L838 416 H744 Z", class: "o-water" }, svg);
    const item = makeItem(svg, pick);
    item("usguns", 92, 214, "middle", (g) => { fieldgun(g, 60, 288, false, -40); fieldgun(g, 140, 262, false, -40); el("path", { d: night ? "M110 244 q40 -30 70 -36" : "M184 220 Q460 20 770 376", class: "o-shell" }, g); }, null, "American artillery");
    item("village", 330, 142, "middle", (g) => { house(g, 268, 228, 56, 34); house(g, 334, 226, 70, 42); el("path", { d: "M412 225 V178 L422 156 L432 178 V225 Z", class: "o-stonewall" }, g); for (const x of [452, 256]) figure(g, x, 225, "o-us", x < 300 && !night); if (night) burst(g, 300, 176, 16); });
    item("gap", 548, 192, "middle", (g) => { el("path", { d: "M480 208 H600 M480 200 v16 M600 200 v16", class: "o-dim thick" }, g); for (const [x, y] of [[500, 230], [528, 236], [604, 282]]) tree(g, x, y, .55); el("rect", { x: 474, y: 196, width: 132, height: 60, class: "o-hit" }, g); }, null, "Gap");
    item("outpost", 560, 400, "middle", (g) => { el("path", { d: "M616 292 l8 22 h24 l4 -2 l-4 -10 Z", class: "o-dark" }, g); figure(g, 632, 316, "o-us"); el("rect", { x: 606, y: 268, width: 56, height: 56, class: "o-hit" }, g); }, [628, 318]);
    item("river", 790, 456, "middle", (g) => {
      el("path", { d: "M738 396 H842 L838 416 H744 Z", class: "o-hit" }, g);
      if (night) for (const x of [770, 812]) { el("path", { d: `M${x - 18} 392 H${x + 18} L${x + 12} 402 H${x - 12} Z`, class: "o-boat" }, g); for (const d of [-7, 5]) el("circle", { cx: x + d, cy: 387, r: 4, class: "o-ge-helmet" }, g); }
      else { el("path", { d: "M800 388 H862 V395 H800 Z M812 395 v16 M836 395 v14", class: "o-steelfill" }, g); figure(g, 822, 388, "o-ge", true); figure(g, 846, 388, "o-ge", true); el("path", { d: "M790 388 h-34", class: "o-dim thick" }, g); }
    }, [790, 418], night ? "The Our River: crossing in rubber boats" : "The Our River: the tank bridge is not ready");
    item("infantry", night ? 700 : 520, night ? 296 : 340, night ? "start" : "middle", (g) => { for (const [x, y] of night ? [[690, 354], [712, 378], [668, 330]] : [[484, 228], [512, 230], [208, 238], [184, 242]]) figure(g, x, y, "o-ge", true); if (!night) el("path", { d: "M700 366 Q560 250 470 262 Q330 280 226 262", class: "o-gemove" }, g); }, night ? null : [540, 270], night ? "German infantry" : "Infantry goes around the village");
    if (night) item("lights", 1010, 148, "middle", (g) => { for (const x of [960, 1066]) { const y = x < 1000 ? 288 : 256; el("path", { d: `M${x} ${y - 16} L${x - 330} 98 L${x - 220} 92 Z`, class: "o-beam" }, g); el("path", { d: `M${x - 10} ${y} L${x - 4} ${y - 14} H${x + 8} L${x + 12} ${y} Z M${x - 12} ${y - 24} l16 -8 l8 16 l-14 8 Z`, class: "o-steelfill" }, g); } });
    item("bunker", 1140, 330, "middle", (g) => { el("path", { d: "M1098 256 L1106 226 H1174 L1184 252 Z", class: "o-concrete" }, g); el("rect", { x: 1110, y: 234, width: 26, height: 6, class: "o-dark" }, g); }, [1140, 254]);
    item("geguns", 1246, 172, "middle", (g) => { fieldgun(g, 1236, 249, true, -42); fieldgun(g, 1296, 247, true, -42); el("path", { d: "M1190 206 Q800 30 " + (night ? "310 170" : "480 216"), class: "o-shell ge" }, g); });
    item("panzers", 1486, 340, "end", (g) => { for (const x of [1360, 1450]) tank(g, x, 243, "o-getank", true); for (const x of [1322, 1400, 1486]) tree(g, x, 246, 1.15); }, [1410, 246], "Tanks waiting in the forest");
    footnote(svg, W, 472);
  }

  const DRAW = { roadblock: drawRoadblock, ridge: drawRidge };
  return { DEF, VIEWS, draw: (view, svg, pick, mode) => DRAW[view](svg, pick, mode) };
})();
