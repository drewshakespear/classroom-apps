// The Trenches of the Western Front: cross-section and plan diagrams of a fire trench.
window.TrenchSection = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) { if (attrs[k] == null) continue; if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  };

  const PARTS = {
    nml: { name: "No man's land", map: "zone-nml", text: "The enemy is this way, usually 100–400 yards off. In daylight, anything that showed itself above the parapet could be shot." },
    wire: { name: "Barbed wire on pickets", map: "wire-brit", text: "Wire was strung between wooden or iron posts (pickets) in belts several yards deep. Screw pickets could be twisted into the ground silently at night. Wire did not stop attackers, but held them in the open under fire.", facts: ["Belts were usually 15–30 yards in front of the trench, beyond grenade-throwing range."] },
    parapet: { name: "Parapet (sandbags)", text: "The parapet was the wall of earth and sandbags on the enemy side of the trench. It had to be thick enough to stop bullets, so it was several feet thick at the base. It was built up about 2–3 feet above ground level so a man could stand on the fire step and still be covered.", facts: ["A sandbag filled with earth weighed about 50–60 lb.", "Rows of sandbags were laid like bricks, alternating long and short sides ('headers and stretchers')."] },
    loophole: { name: "Loophole plate", map: "loophole", text: "A steel plate set in the parapet with a small hole to look and shoot through, closed by a swinging cover. Snipers on the other side watched for loopholes and fired into them." },
    periscope: { name: "Trench periscope", map: "loophole", text: "A simple wooden or metal tube with two mirrors let a sentry watch no man's land in daylight without raising his head above the parapet. Enemy snipers still shot at the top of periscopes." },
    firestep: { name: "Fire step", map: "brit-front", text: "A raised ledge about 2 feet high along the front wall of the trench. Sentries stood on it to look out, and at stand-to everyone stood on it ready to fire. When standing on the trench floor a man was completely below ground.", facts: ["Men slept sitting or lying on the fire step in quieter moments."] },
    soldier: { name: "British soldier (1916)", text: "A British infantryman ('Tommy') in 1916 wore a khaki wool uniform, puttees wound round his lower legs, and a steel 'Brodie' helmet (issued from 1916). He carried a Lee-Enfield rifle with bayonet, 150 or more rounds of ammunition, a gas mask, a water bottle, an entrenching tool and his iron rations.", facts: ["Before 1916 soldiers had only cloth caps: steel helmets cut head wounds greatly.", "This soldier is about 5 ft 8 in (1.73 m) tall: compare him with the depth of the trench."] },
    duckboard: { name: "Duckboards", text: "Wooden slatted walkways laid along the trench floor to keep men out of the water and mud. Soldiers called them 'bath mats'. They rested on A-frames above the sump, so water could drain underneath.", facts: ["Duckboard tracks were also laid across the mud behind the lines, especially at Passchendaele in 1917."] },
    aframe: { name: "A-frame", text: "Timber frames shaped like an upside-down letter A were set into the trench. Their crosspiece carried the duckboards above the water, and their legs held up the revetment of the trench walls." },
    sump: { name: "Sump", text: "Water was the trenches' constant enemy. Pits dug under the duckboards collected the water so it could be pumped or baled out. In wet weather many trenches still flooded knee- or waist-deep.", facts: ["Standing in cold water for days caused trench foot."] },
    revetment: { name: "Revetment", text: "Trench walls collapsed in the rain unless they were held up. They were lined (revetted) with wicker hurdles, timber planks, corrugated iron, chicken wire or sandbags." },
    parados: { name: "Parados", text: "The bank of earth on the rear side of the trench. It protected men from the blast and splinters of shells bursting behind the trench, and stopped them being outlined against the sky." },
    dugout: { name: "Dugout", map: "dugout-brit", text: "A shelter cut under the rear wall of the trench, entered by a short passage or steps. British dugouts before 1916 were often shallow, roofed with timber, corrugated iron and sandbags: proof against splinters but not a direct hit.", facts: ["A blanket hung over the doorway as a gas curtain."] },
    gerdugout: { name: "German deep dugout (Stollen)", map: "dugout-ger", text: "German dugouts on the Somme were dug 20–40 feet (6–12 m) into the chalk, with timber-lined stairways, bunks, and two entrances so the garrison could not be trapped. During the British bombardment of June 1916 most of the defenders survived inside them.", facts: ["Each step was steep: men had to climb 30 or more steps to reach the trench, carrying their machine guns."] },
    mgpost: { name: "Machine-gun position", map: "mg08", text: "German machine guns were kept in the dugout during a bombardment and carried up the stairs to their firing positions the moment the shelling lifted. The race up the dugout steps decided many battles." },
    chalk: { name: "Chalk and clay", map: "ridge", text: "The ground shaped the trenches. On the Somme, the chalk was easy to dig and strong, which made deep dugouts possible, but the white spoil showed up clearly on aerial photographs. In Flanders the water table was so high that trenches flooded, and breastworks of sandbags were built above ground instead." },
    sky: { name: "Above ground", text: "Above the parapet was death in daylight: snipers, machine guns and shell splinters. Everything that moved above ground did so at night." },
  };
  const PLAN = {
    bay: { name: "Fire bay", map: "firebay", text: "Each fire bay, about 9–10 yards long, held a few men on the fire step facing the enemy." },
    traverse: { name: "Traverse", map: "firebay", text: "A solid block of earth that the trench bends around. Traverses stop a shell burst, a grenade or an enemy who gets into the trench from affecting more than one bay." },
    firestep: PARTS.firestep,
    sentry: { name: "Sentry post", text: "Each stretch of trench had sentries on the fire step day and night, usually on duty for two hours at a time. Falling asleep on sentry duty was a very serious crime." },
    sap: { name: "Sap", map: "sap", text: "A narrow trench running out into no man's land, leading to a listening post or bombing post." },
    lp: { name: "Listening post", map: "lp", text: "A post at the head of the sap where men listened for the enemy at night." },
    mg: { name: "Machine-gun emplacement", map: "vickers", text: "A specially built position, often at a corner or in a strongpoint, from which a machine gun could fire diagonally across the front of the trench (enfilade fire)." },
    comm: { name: "Communication trench", map: "comm-brit", text: "The zig-zag trench linking the front line to the support line and the rear." },
    support: { name: "Support trench", map: "brit-support", text: "The next trench back, about 70–100 yards behind the front line." },
    dugout: { name: "Dugout entrance", map: "dugout-brit", text: "Dugouts were entered from the rear (parados) side of the trench, so that shells and bullets from the enemy side could not fly straight in." },
    latrine: { name: "Latrine", map: "latrine", text: "Latrines were dug in short side trenches behind the fire trench." },
    bomb: { name: "Bombing post & bomb store", text: "Boxes of grenades (bombs) were stored in recesses in the trench. At junctions, a 'bombing stop' could be blocked with wire and defended by bombers if the enemy got into the trench." },
    wire: PARTS.wire,
    signs: { name: "Trench signboard", map: "trench-names", text: "Signboards at junctions named the trenches and pointed the way, essential in the dark." },
  };

  let side = "brit", onPick = () => {};
  const sec = () => document.getElementById("secSvg"), plan = () => document.getElementById("planSvg");

  function part(parent, id, label, lx, ly, tx, ty) {
    const g = s("g", { class: "part", "data-part": id, tabindex: 0, role: "button", "aria-label": label }, parent);
    return g;
  }
  function callout(parent, id, text, px, py, lx, ly, anchor) {
    const g = s("g", { class: "callout", "data-part": id, tabindex: 0, role: "button", "aria-label": text }, parent);
    s("path", { d: `M${px} ${py} L${lx} ${ly}`, class: "co-line" }, g);
    s("circle", { cx: px, cy: py, r: 3.5, class: "co-dot" }, g);
    const t = s("text", { x: lx + (anchor === "end" ? -4 : 4), y: ly + 4, class: "co-txt", "text-anchor": anchor || "start", text }, g);
    return g;
  }

  function drawSection() {
    const svg = sec();
    while (svg.firstChild) svg.firstChild.remove();
    const ger = side === "ger", H = ger ? 760 : 560;
    svg.setAttribute("viewBox", `0 0 1000 ${H}`);
    const GY = 170; // ground level; 16 px = 1 foot
    // sky + ground
    const sky = part(svg, "sky", "Above ground"); s("rect", { x: 0, y: 0, width: 1000, height: GY, class: "s-sky" }, sky);
    const earth = part(svg, "chalk", ger ? "Chalk" : "Clay and earth");
    s("rect", { x: 0, y: GY, width: 1000, height: H - GY, class: ger ? "s-chalk" : "s-earth" }, earth);
    for (let i = 0; i < 9; i++) s("path", { d: `M0 ${GY + 60 + i * 64} Q250 ${GY + 50 + i * 64} 500 ${GY + 66 + i * 64} T1000 ${GY + 58 + i * 64}`, class: "s-strata" }, earth);
    // no man's land surface with shell hole
    const nml = part(svg, "nml", "No man's land");
    s("path", { d: `M0 ${GY} L90 ${GY} Q120 ${GY + 30} 150 ${GY + 4} L330 ${GY} L330 ${GY - 6} L0 ${GY - 6}Z`, class: "s-surface" }, nml);
    s("path", { d: `M92 ${GY} Q120 ${GY + 30} 148 ${GY + 3}`, class: "s-crater" }, nml);
    s("text", { x: 20, y: 40, class: "s-dir", text: "← Enemy (no man's land)" }, svg);
    s("text", { x: 980, y: 40, class: "s-dir", "text-anchor": "end", text: "To the rear →" }, svg);
    // wire
    const wire = part(svg, "wire", "Barbed wire");
    for (const x of [170, 220, 270]) { s("path", { d: `M${x} ${GY} L${x} ${GY - 52}`, class: "s-picket" }, wire); }
    let wd = ""; for (let k = 0; k < 6; k++) wd += `M160 ${GY - 8 - k * 8} ` + [170, 195, 220, 245, 270, 285].map((x, i) => `L${x} ${GY - 10 - k * 8 + (i % 2 ? 5 : -4)}`).join(" ");
    s("path", { d: wd, class: "s-wire" }, wire);
    for (let x = 166; x < 285; x += 9) s("path", { d: `M${x} ${GY - 30} l3 -3 m-3 0 l3 3`, class: "s-barb" }, wire);
    // trench geometry
    const xL = 430, xR = 562, floor = GY + 112, stepTop = floor - 32, stepX = 474;
    // parapet
    const par = part(svg, "parapet", "Parapet");
    s("path", { d: `M330 ${GY} L360 ${GY - 34} L${xL + 6} ${GY - 40} L${xL} ${GY} Z`, class: "s-parapet" }, par);
    if (!ger) for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - (row > 1 ? 1 : 0); i++) {
      const x = 362 + i * 18 + (row % 2) * 9 + row * 4, y = GY - 10 - row * 9;
      s("rect", { x, y, width: 17, height: 8.5, rx: 3, class: "s-bag" }, par);
    }
    else s("path", { d: `M360 ${GY - 30} L${xL} ${GY - 34}`, class: "s-wicker" }, par);
    // loophole
    const lp = part(svg, "loophole", "Loophole plate");
    s("rect", { x: xL - 14, y: GY - 34, width: 9, height: 18, class: "s-steel" }, lp);
    s("circle", { cx: xL - 9.5, cy: GY - 25, r: 2, class: "s-hole" }, lp);
    // trench void
    const tr = s("g", {}, svg);
    s("path", { d: `M${xL} ${GY} L${xL} ${stepTop} L${stepX} ${stepTop} L${stepX + 4} ${floor} L${xR - 4} ${floor} L${xR} ${GY} Z`, class: "s-void" }, tr);
    // revetment
    const rev = part(svg, "revetment", "Revetment");
    for (let y = GY + 4; y < stepTop; y += 10) s("path", { d: `M${xL - 1} ${y} h6`, class: "s-rev" }, rev);
    for (let y = GY + 4; y < floor - 4; y += 10) s("path", { d: `M${xR + 1} ${y} h-6`, class: "s-rev" }, rev);
    s("path", { d: `M${xL + 2} ${GY} V${stepTop} M${xR - 2} ${GY} V${floor}`, class: ger ? "s-wicker" : "s-plank" }, rev);
    // fire step
    const fs = part(svg, "firestep", "Fire step");
    s("rect", { x: xL, y: stepTop, width: stepX - xL, height: floor - stepTop, class: "s-step" }, fs);
    s("path", { d: `M${xL} ${stepTop} H${stepX}`, class: "s-plank" }, fs);
    // sump + A-frame + duckboards
    const sump = part(svg, "sump", "Sump");
    s("path", { d: `M${stepX + 14} ${floor} L${stepX + 22} ${floor + 30} L${xR - 22} ${floor + 30} L${xR - 14} ${floor}Z`, class: "s-void" }, sump);
    s("path", { d: `M${stepX + 18} ${floor + 14} L${xR - 18} ${floor + 14} L${xR - 20} ${floor + 28} L${stepX + 21} ${floor + 28}Z`, class: "s-water" }, sump);
    const af = part(svg, "aframe", "A-frame");
    s("path", { d: `M${stepX + 20} ${floor + 30} L${(stepX + xR) / 2} ${floor - 20} L${xR - 20} ${floor + 30} M${stepX + 28} ${floor - 2} H${xR - 28}`, class: "s-aframe" }, af);
    const db = part(svg, "duckboard", "Duckboards");
    s("rect", { x: stepX + 10, y: floor - 6, width: xR - stepX - 20, height: 5, class: "s-duck" }, db);
    for (let x = stepX + 14; x < xR - 12; x += 8) s("path", { d: `M${x} ${floor - 6} v5`, class: "s-duckgap" }, db);
    // parados
    const pd = part(svg, "parados", "Parados");
    s("path", { d: `M${xR} ${GY} L${xR + 10} ${GY - 22} L${xR + 90} ${GY - 26} L${xR + 160} ${GY} Z`, class: "s-parapet" }, pd);
    // dugout
    if (!ger) {
      const dg = part(svg, "dugout", "Dugout");
      s("path", { d: `M${xR} ${floor - 50} L${xR + 26} ${floor - 50} L${xR + 70} ${floor + 34} L${xR + 220} ${floor + 34} L${xR + 220} ${floor + 110} L${xR + 70} ${floor + 110} L${xR + 26} ${floor + 30} L${xR} ${floor}Z`, class: "s-void" }, dg);
      s("path", { d: `M${xR + 70} ${floor + 34} H${xR + 220} M${xR + 90} ${floor + 34} V${floor + 110} M${xR + 200} ${floor + 34} V${floor + 110}`, class: "s-timber" }, dg);
      s("rect", { x: xR + 110, y: floor + 86, width: 70, height: 8, class: "s-plank" }, dg); // bunk
      s("circle", { cx: xR + 150, cy: floor + 60, r: 3, class: "s-candle" }, dg);
      s("path", { d: `M${xR + 2} ${floor - 48} v44`, class: "s-curtain" }, dg);
      callout(svg, "dugout", "Dugout (shallow, about 10–15 ft)", xR + 170, floor + 70, 990, floor + 150, "end");
    } else {
      const dg = part(svg, "gerdugout", "Deep dugout");
      const depth = GY + 30 * 16; // about 30 ft
      s("path", { d: `M${xR} ${floor - 52} L${xR + 22} ${floor - 52} L${xR + 220} ${depth - 40} L${xR + 220} ${depth + 40} L${xR + 0} ${depth + 40} L${xR + 0} ${depth - 40} L${xR + 160} ${depth - 40} L${xR + 2} ${floor}Z`, class: "s-void" }, dg);
      for (let k = 0; k < 18; k++) { const x = xR + 12 + k * 11.5, y = floor - 30 + k * ((depth - 40 - floor + 30) / 18); s("path", { d: `M${x} ${y} h11 v${f(((depth - 40 - floor + 30) / 18))}`, class: "s-stair" }, dg); }
      s("rect", { x: xR + 10, y: depth - 34, width: 200, height: 70, class: "s-room" }, dg);
      for (let k = 0; k < 3; k++) s("rect", { x: xR + 20 + k * 62, y: depth + 10, width: 50, height: 7, class: "s-plank" }, dg);
      s("circle", { cx: xR + 110, cy: depth - 20, r: 3.5, class: "s-candle" }, dg);
      callout(svg, "gerdugout", "Deep dugout (about 30 ft)", xR + 150, depth, 990, depth - 90, "end");
      // depth ruler
      const rl = s("g", { class: "ruler" }, svg);
      s("path", { d: `M40 ${GY} V${depth + 40}`, class: "s-ruler" }, rl);
      for (let ft = 0; ft <= 30; ft += 5) { s("path", { d: `M32 ${GY + ft * 16} h16`, class: "s-ruler" }, rl); s("text", { x: 54, y: GY + ft * 16 + 4, class: "s-rtxt", text: ft + " ft below ground" }, rl); }
      // machine gun crew in the dugout
      const mg = part(svg, "mgpost", "Machine gun");
      s("path", { d: `M${xR + 40} ${depth + 20} l30 0 m-24 0 l-8 14 m14 -14 l8 14 M${xR + 50} ${depth + 14} h26`, class: "s-mg" }, mg);
      callout(svg, "mgpost", "Machine gun kept below during shelling", xR + 60, depth + 18, 990, depth + 80, "end");
    }
    // soldier
    const so = part(svg, "soldier", "Soldier");
    const fx = 452, fy = stepTop; // feet
    s("path", { d: `M${fx - 6} ${fy} L${fx - 3} ${fy - 40} L${fx + 5} ${fy - 40} L${fx + 7} ${fy} M${fx - 7} ${fy - 40} L${fx - 8} ${fy - 72} L${fx + 10} ${fy - 72} L${fx + 9} ${fy - 40}Z`, class: "s-man" }, so);
    s("circle", { cx: fx + 1, cy: fy - 80, r: 8, class: "s-man" }, so);
    s("path", { d: ger ? `M${fx - 9} ${fy - 82} Q${fx + 1} ${fy - 98} ${fx + 11} ${fy - 82} L${fx + 13} ${fy - 78} L${fx - 10} ${fy - 78}Z` : `M${fx - 13} ${fy - 82} L${fx + 15} ${fy - 82} Q${fx + 1} ${fy - 98} ${fx - 13} ${fy - 82}Z`, class: "s-helmet" }, so);
    s("path", { d: `M${fx + 8} ${fy - 66} L${fx + 26} ${fy - 30} M${fx + 26} ${fy - 30} L${fx + 34} ${fy - 16}`, class: "s-rifle" }, so);
    // periscope
    const pe = part(svg, "periscope", "Periscope");
    s("path", { d: `M${fx - 16} ${fy - 72} V${GY - 62} h-8 v10 h8`, class: "s-peri" }, pe);
    s("path", { d: `M${fx - 16} ${fy - 72} h-8 v-8 h8`, class: "s-peri" }, pe);
    // scale: 7 ft marker
    const sc = s("g", { class: "ruler" }, svg);
    s("path", { d: `M${xR + 30} ${GY} V${floor} M${xR + 24} ${GY} h12 M${xR + 24} ${floor} h12`, class: "s-ruler" }, sc);
    s("text", { x: xR + 40, y: (GY + floor) / 2 + 4, class: "s-rtxt", text: "about 7 ft (2 m)" }, sc);

    // callouts
    callout(svg, "wire", "Barbed wire", 220, GY - 40, 220, 92);
    callout(svg, "parapet", ger ? "Parapet" : "Parapet (sandbags)", 380, GY - 22, 340, 70, "end");
    callout(svg, "loophole", "Loophole", xL - 9, GY - 25, 300, 120, "end");
    callout(svg, "periscope", "Periscope", fx - 24, GY - 58, 470, 66);
    callout(svg, "soldier", "Sentry", fx + 4, fy - 60, 560, 110);
    callout(svg, "firestep", "Fire step", xL + 20, stepTop + 14, 300, floor + 30, "end");
    callout(svg, "revetment", "Revetment", xR - 2, GY + 40, 760, GY + 24);
    callout(svg, "duckboard", "Duckboards", stepX + 40, floor - 4, 300, floor + 70, "end");
    callout(svg, "aframe", "A-frame", (stepX + xR) / 2 + 14, floor + 10, 300, floor + 105, "end");
    callout(svg, "sump", "Sump", stepX + 40, floor + 24, 300, floor + 140, "end");
    callout(svg, "parados", "Parados", xR + 70, GY - 16, 720, 92);
    callout(svg, "nml", "No man's land", 60, GY - 3, 60, 120);
    callout(svg, "chalk", ger ? "Chalk" : "Clay & earth", 120, GY + 140, 120, GY + 200);
  }
  const f = (n) => Math.round(n * 10) / 10;

  function drawPlan() {
    const svg = plan();
    while (svg.firstChild) svg.firstChild.remove();
    svg.setAttribute("viewBox", "0 0 1000 460");
    s("rect", { x: 0, y: 0, width: 1000, height: 460, class: "p-bg" }, svg);
    s("text", { x: 500, y: 22, "text-anchor": "middle", class: "s-dir", text: "↑ Enemy" }, svg);
    // wire belt
    const w = part(svg, "wire", "Wire");
    let wd = ""; for (let x = 20; x < 980; x += 10) wd += `M${x - 3} 60 l6 6 m-6 0 l6 -6 M${x + 2} 76 l6 6 m-6 0 l6 -6`;
    s("path", { d: wd, class: "p-wire" }, w);
    // front trench: bays & traverses
    const y0 = 150, bay = 70, trav = 30, amp = 22;
    let d = `M0 ${y0 + amp}`, x = 0, up = true, bays = [], travs = [];
    while (x < 1000) {
      const len = up ? bay : trav, yy = up ? y0 - amp : y0 + amp;
      d += ` L${x} ${yy} L${x + len} ${yy}`;
      (up ? bays : travs).push([x, len]);
      x += len; up = !up;
    }
    const trench = s("g", {}, svg);
    s("path", { d, class: "p-trench-out" }, trench);
    s("path", { d, class: "p-trench" }, trench);
    for (const [bx, len] of bays) {
      const g = part(svg, "bay", "Fire bay");
      s("rect", { x: bx + 3, y: y0 - amp - 10, width: len - 6, height: 20, class: "p-hit" }, g);
      const fsg = part(svg, "firestep", "Fire step");
      s("path", { d: `M${bx + 4} ${y0 - amp - 7} H${bx + len - 4}`, class: "p-step" }, fsg);
    }
    for (const [tx, len] of travs) {
      const g = part(svg, "traverse", "Traverse");
      s("rect", { x: tx + 2, y: y0 - amp + 6, width: len - 4, height: 2 * amp - 12, class: "p-traverse" }, g);
    }
    // sap to listening post
    const sap = part(svg, "sap", "Sap");
    s("path", { d: `M310 ${y0 - amp - 6} L318 120 L306 100 L314 88`, class: "p-sap" }, sap);
    const lp = part(svg, "lp", "Listening post"); s("circle", { cx: 314, cy: 84, r: 9, class: "p-lp" }, lp);
    // MG emplacement
    const mg = part(svg, "mg", "Machine-gun emplacement");
    s("path", { d: `M700 ${y0 - amp - 6} l-14 -22 h30 l-4 22`, class: "p-mg" }, mg);
    s("path", { d: `M700 ${y0 - amp - 26} l-60 -50 M700 ${y0 - amp - 26} l20 -60`, class: "p-arc" }, mg);
    // sentries
    for (const sx of [130, 430, 830]) { const g = part(svg, "sentry", "Sentry"); s("circle", { cx: sx, cy: y0 - amp - 4, r: 5, class: "p-man" }, g); }
    // comm trench + support
    const ct = part(svg, "comm", "Communication trench");
    s("path", { d: `M520 ${y0 + amp} l12 22 l-14 22 l12 22 l-14 22 l12 22 l-14 22 l12 22 L520 ${y0 + amp + 190}`, class: "p-trench-out" }, ct);
    s("path", { d: `M520 ${y0 + amp} l12 22 l-14 22 l12 22 l-14 22 l12 22 l-14 22 l12 22 L520 ${y0 + amp + 190}`, class: "p-trench" }, ct);
    const sp = part(svg, "support", "Support trench");
    s("path", { d: `M0 400 L180 395 L200 405 L360 400 L380 408 L560 402 L580 410 L760 404 L780 412 L1000 405`, class: "p-trench-out" }, sp);
    s("path", { d: `M0 400 L180 395 L200 405 L360 400 L380 408 L560 402 L580 410 L760 404 L780 412 L1000 405`, class: "p-trench" }, sp);
    // dugout entrances (rear side)
    for (const dx of [80, 610, 900]) { const g = part(svg, "dugout", "Dugout entrance"); s("rect", { x: dx, y: y0 - amp + 8, width: 22, height: 12, class: "p-dug" }, g); s("path", { d: `M${dx + 11} ${y0 - amp + 20} v16`, class: "p-dugline" }, g); }
    // latrine
    const la = part(svg, "latrine", "Latrine"); s("path", { d: `M380 ${y0 - amp + 10} L392 ${y0 + 60} h12`, class: "p-sap" }, la);
    // bomb store
    const bo = part(svg, "bomb", "Bomb store"); s("rect", { x: 540, y: y0 - amp + 6, width: 14, height: 10, class: "p-bomb" }, bo);
    // signboard
    const sg = part(svg, "signs", "Signboard"); s("rect", { x: 540, y: y0 + amp + 26, width: 56, height: 14, class: "p-sign" }, sg); s("text", { x: 568, y: y0 + amp + 37, "text-anchor": "middle", class: "p-signtxt", text: "REGENT ST." }, sg);

    // callouts
    callout(svg, "wire", "Barbed wire", 860, 68, 900, 40);
    callout(svg, "lp", "Listening post", 314, 84, 220, 64, "end");
    callout(svg, "sap", "Sap", 316, 112, 380, 104);
    callout(svg, "bay", "Fire bay", 160, y0 - amp, 160, 112);
    callout(svg, "traverse", "Traverse", 115, y0 + 2, 60, 250, "end");
    callout(svg, "firestep", "Fire step", 250, y0 - amp - 7, 250, 126);
    callout(svg, "sentry", "Sentry", 430, y0 - amp - 4, 470, 112);
    callout(svg, "mg", "Machine-gun emplacement", 700, y0 - amp - 18, 760, 100);
    callout(svg, "dugout", "Dugout entrance", 621, y0 - amp + 30, 680, 250);
    callout(svg, "latrine", "Latrine", 398, y0 + 60, 430, 260);
    callout(svg, "bomb", "Bomb store", 547, y0 - amp + 12, 600, 230);
    callout(svg, "comm", "Communication trench", 525, 300, 560, 330);
    callout(svg, "signs", "Signboard", 596, y0 + amp + 34, 640, y0 + amp + 34);
    callout(svg, "support", "Support trench (about 70–100 yards back: not to scale)", 300, 401, 300, 440);
  }

  function wire(svgEl, table) {
    const pick = (e) => { const p = e.target.closest("[data-part]"); if (!p) return; const id = p.getAttribute("data-part"); mark(svgEl, id); onPick(id, table[id], table === PLAN ? "plan" : "section"); };
    svgEl.addEventListener("click", pick);
    svgEl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(e); } });
  }
  function mark(svgEl, id) {
    for (const x of document.querySelectorAll("#secSvg .on, #planSvg .on")) x.classList.remove("on");
    for (const x of svgEl.querySelectorAll(`[data-part="${id}"]`)) x.classList.add("on");
  }
  let wired = false;
  function init(opts) {
    onPick = opts.onPick || onPick;
    drawSection(); drawPlan();
    if (!wired) { wire(sec(), PARTS); wire(plan(), PLAN); wired = true; }
  }
  function setSide(sd) { side = sd; drawSection(); }
  function show(id) {
    // highlight a part from outside (e.g. "see in the cross-section")
    const inPlan = id === "plan";
    const target = inPlan ? "bay" : id === "mg" ? "mgpost" : id === "dugout" && side === "ger" ? "gerdugout" : id;
    const svgEl = inPlan ? plan() : sec();
    if (id === "mg" && side !== "ger") { setSide("ger"); }
    const table = inPlan ? PLAN : PARTS;
    if (table[target]) { mark(inPlan ? plan() : sec(), target); onPick(target, table[target], inPlan ? "plan" : "section"); }
    svgEl.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  return { init, setSide, show, PARTS, PLAN, get side() { return side; } };
})();
