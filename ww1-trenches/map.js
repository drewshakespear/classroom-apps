// The Trenches of the Western Front: interactive trench map.
// No database, no storage, no network requests. All DOM built with createElement/textContent.
window.TrenchMap = (() => {
  "use strict";
  const D = window.TRENCH, G = window.TRENCH_GEO, NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const s = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) {
      if (attrs[k] == null) continue;
      if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rng = (seed) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const f1 = (n) => Math.round(n * 10) / 10;

  const state = {
    era: 1916, s: 1, tx: 0, ty: 0, sFit: 1, anim: null, sel: null, selIdx: 0,
    hiddenCats: new Set(), hiddenSides: new Set(), labelK: 1, tool: null, measure: [], find: null,
    time: 12, rain: false, smoke: true, sound: false, reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
  let onSelect = () => {}, onFindResult = () => {};

  // ------------------------------------------------------------------ DOM skeleton
  const svg = $("map"), wrap = $("mapWrap"), tip = $("tip");
  const defs = s("defs", {}, svg);
  const world = s("g", { class: "world" }, svg);
  const L = {};
  for (const n of ["ground", "zones", "contours", "grid", "overlays", "craters", "roads", "decor", "wire", "trenches", "tunnels", "phone", "arcs", "range", "smoke", "hl", "measure"]) L[n] = s("g", { class: "L-" + n }, world);
  L.smoke.setAttribute("clip-path", "url(#sheetClip)");
  L.range.setAttribute("clip-path", "url(#sheetClip)");
  L.craters.setAttribute("clip-path", "url(#sheetClip)");
  const tint = s("rect", { class: "tint", x: 0, y: 0, width: "100%", height: "100%" }, svg);
  const worldTop = s("g", { class: "world-top" }, svg);
  const gFlares = s("g", { class: "flares" }, worldTop);
  const gAttack = s("g", { class: "attack" }, worldTop);
  const screen = s("g", { class: "screen" }, svg);
  const gLabels = s("g", { class: "labels" }, screen);
  const gMarks = s("g", { class: "marks" }, screen);
  const gMeasureTxt = s("g", { class: "measure-txt" }, screen);

  // paper grain texture (made in a canvas, used as a data: image)
  (function makeDefs() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d"), r = rng(42);
    const img = x.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r();
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v < 0.5 ? 40 : 255;
      img.data[i + 3] = Math.floor(Math.abs(v - 0.5) * 46);
    }
    x.putImageData(img, 0, 0);
    x.globalAlpha = 0.07; x.strokeStyle = "#3a2a10";
    for (let i = 0; i < 70; i++) { x.beginPath(); const a = r() * 256, b = r() * 256; x.moveTo(a, b); x.quadraticCurveTo(a + r() * 30 - 15, b + r() * 30 - 15, a + r() * 40 - 20, b + r() * 40 - 20); x.stroke(); }
    x.globalAlpha = 0.05; x.fillStyle = "#5a3a10";
    for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(r() * 256, r() * 256, 10 + r() * 40, 0, 7); x.fill(); }
    const pat = s("pattern", { id: "grain", patternUnits: "userSpaceOnUse", width: 160, height: 160 }, defs);
    s("image", { href: c.toDataURL("image/png"), width: 160, height: 160, preserveAspectRatio: "none" }, pat);
    const hat = s("pattern", { id: "hatch", patternUnits: "userSpaceOnUse", width: 14, height: 14, patternTransform: "rotate(35)" }, defs);
    s("line", { x1: 0, y1: 0, x2: 0, y2: 14, class: "hatch-line" }, hat);
    const hat2 = s("pattern", { id: "hatch2", patternUnits: "userSpaceOnUse", width: 22, height: 22, patternTransform: "rotate(-35)" }, defs);
    s("line", { x1: 0, y1: 0, x2: 0, y2: 22, class: "hatch-line" }, hat2);
    const fl = s("radialGradient", { id: "flareGrad" }, defs);
    s("stop", { offset: "0", "stop-color": "#fffbe0", "stop-opacity": "0.95" }, fl);
    s("stop", { offset: "0.25", "stop-color": "#fff2b0", "stop-opacity": "0.55" }, fl);
    s("stop", { offset: "1", "stop-color": "#fff2b0", "stop-opacity": "0" }, fl);
    const sm = s("radialGradient", { id: "smokeGrad" }, defs);
    s("stop", { offset: "0", "stop-color": "#8a8478", "stop-opacity": "0.2" }, sm);
    s("stop", { offset: "1", "stop-color": "#8a8478", "stop-opacity": "0" }, sm);
    const cp = s("clipPath", { id: "sheetClip" }, defs);
    s("rect", { x: 0, y: 0, width: 2400, height: 2700 }, cp);
    const bu = s("radialGradient", { id: "burstGrad" }, defs);
    s("stop", { offset: "0", "stop-color": "#fff3c0", "stop-opacity": "1" }, bu);
    s("stop", { offset: "0.4", "stop-color": "#ff9a2e", "stop-opacity": "0.85" }, bu);
    s("stop", { offset: "1", "stop-color": "#5a3a20", "stop-opacity": "0" }, bu);
  })();

  // ------------------------------------------------------------------ build / render
  let marks = [], labels = [], byType = {}, built = null;
  const reg = (type, item) => { (byType[type] = byType[type] || []).push(item); return item; };
  const T = (id) => D.TYPES[id] || { id, name: id, cat: "places", side: "none" };
  const cls = (type, extra) => {
    const t = T(type);
    return `f c-${t.cat} s-${t.side}` + (extra ? " " + extra : "");
  };

  function clearAll() {
    for (const k in L) while (L[k].firstChild) L[k].firstChild.remove();
    for (const g of [gLabels, gMarks, gFlares]) while (g.firstChild) g.firstChild.remove();
    marks = []; labels = []; byType = {};
  }

  function render() {
    clearAll();
    const B = built = G.build(state.era);
    // ground
    s("rect", { x: -400, y: -400, width: G.W + 800, height: G.H + 800, class: "ground-out" }, L.ground);
    s("rect", { x: 0, y: 0, width: G.W, height: G.H, class: "ground" }, L.ground);
    s("rect", { x: 0, y: 0, width: G.W, height: G.Y_A, class: "ground-rear" }, L.ground);
    s("rect", { x: 0, y: G.Y_B, width: G.W, height: G.H - G.Y_B, class: "ground-rear" }, L.ground);
    s("rect", { x: 0, y: 0, width: G.W, height: G.H, class: "grain", fill: "url(#grain)" }, L.ground);
    s("rect", { x: 0, y: 0, width: G.W, height: G.H, class: "sheet-edge" }, L.ground);
    // scale breaks
    for (const y of [G.Y_A, G.Y_B]) {
      s("path", { d: `M0 ${y} H${G.W}`, class: "scalebreak" }, L.ground);
      labels.push({ el: label(gLabels, "≈ SCALE BREAK ≈  rear area compressed about 10:1  " + (y === G.Y_A ? "↑" : "↓"), "scalebreak-l"), x: 1200, y: y + (y === G.Y_A ? -10 : 18), minZ: 0.8 });
    }
    // zones
    for (const z of B.zones) reg(z.type, { el: s("path", { d: z.d, class: cls(z.type, "zone " + z.type), "data-type": z.type }, L.zones), area: true });
    for (const z of B.overlays) {
      const el = s("path", { d: z.d, class: cls(z.type, "overlay " + z.type), "data-type": z.type, fill: z.type === "zone-outpost" ? "url(#hatch)" : "url(#hatch2)" }, L.overlays);
      reg(z.type, { el, area: true, x: z.lx, y: z.ly });
      labels.push({ el: label(gLabels, z.label, "zone-l ger big", z.type), x: z.lx, y: z.ly, minZ: 0 });
    }
    // contours
    for (const c of B.contours) {
      const p = s("path", { d: c.d, class: cls("ridge", "contour" + (c.minor ? " minor" : "")), "data-type": "ridge" }, L.contours);
      reg("ridge", { el: p });
      if (!c.minor) for (const lb of c.labels) labels.push({ el: label(gLabels, c.h + "", "contour-l", "ridge"), x: lb.x, y: lb.y, rot: lb.a, minZ: 1.4, layer: "contours" });
    }
    // grid
    drawGrid();
    // craters (one path for rims, one for water)
    let rim = "", wet = "", far = "";
    for (const c of B.craters) {
      const d = `M${f1(c.x - c.r)} ${f1(c.y)}a${f1(c.r)} ${f1(c.r)} 0 1 0 ${f1(c.r * 2)} 0a${f1(c.r)} ${f1(c.r)} 0 1 0 ${f1(-c.r * 2)} 0`;
      if (c.far) far += d; else rim += d;
      if (c.wet) wet += `M${f1(c.x - c.r * 0.6)} ${f1(c.y)}a${f1(c.r * 0.6)} ${f1(c.r * 0.6)} 0 1 0 ${f1(c.r * 1.2)} 0a${f1(c.r * 0.6)} ${f1(c.r * 0.6)} 0 1 0 ${f1(-c.r * 1.2)} 0`;
    }
    const cg = s("g", { class: cls("crater"), "data-type": "crater" }, L.craters);
    s("path", { d: rim, class: "crater" }, cg); s("path", { d: far, class: "crater far" }, cg); s("path", { d: wet, class: "crater-wet" }, cg);
    reg("crater", { el: cg, x: 1000, y: 1230 });
    for (const m of B.mineCraters) {
      const g = s("g", { class: cls("mine-crater"), "data-type": "mine-crater" }, L.craters);
      s("circle", { cx: m.x, cy: m.y, r: m.r + 7, class: "mine-lip" }, g);
      s("circle", { cx: m.x, cy: m.y, r: m.r, class: "mine-hole" }, g);
      s("circle", { cx: m.x, cy: m.y, r: m.r * 0.55, class: "mine-wet" }, g);
      reg("mine-crater", { el: g, x: m.x, y: m.y });
    }
    // roads & rails
    for (const r of B.roads) {
      const g = s("g", { class: cls(r.type, "road " + r.cls), "data-type": r.type }, L.roads);
      s("path", { d: r.d, class: "road-casing" }, g); s("path", { d: r.d, class: "road-fill" }, g); s("path", { d: r.d, class: "hit" }, g);
      reg(r.type, { el: g });
    }
    for (const r of B.rails) {
      const g = s("g", { class: cls(r.type, r.tram ? "tram" : "rail"), "data-type": r.type }, L.roads);
      s("path", { d: r.d, class: "rail-line" }, g); s("path", { d: r.d, class: "rail-ties" }, g); s("path", { d: r.d, class: "hit" }, g);
      reg(r.type, { el: g });
    }
    // decor
    for (const dc of B.decor) {
      const el = s("path", { d: dc.d, class: cls(dc.type, "decor " + dc.cls), "data-type": dc.type }, L.decor);
      reg(dc.type, { el, deco: true });
    }
    // wire
    for (const w of B.wire) {
      const g = s("g", { class: cls(w.type, "wire " + w.type), "data-type": w.type }, L.wire);
      s("path", { d: w.d, class: "wire-x" }, g); s("path", { d: w.d, class: "hit thin" }, g);
      reg(w.type, { el: g });
    }
    // trenches
    for (const ln of B.lines) {
      const g = s("g", { class: cls(ln.type, "trench " + ln.cls), "data-type": ln.type }, L.trenches);
      s("path", { d: ln.d, class: "t-spoil" }, g); s("path", { d: ln.d, class: "t-out" }, g); s("path", { d: ln.d, class: "t-in" }, g);
      s("path", { d: ln.hit, class: "hit" }, g);
      const it = reg(ln.type, { el: g, line: ln });
      if (ln.lxy) it.x = ln.lxy[0], it.y = ln.lxy[1];
      if (ln.label && ln.lxy) {
        const isMain = /^t-(front|support|reserve|second)$/.test(ln.cls);
        const lbl = label(gLabels, ln.label, "line-l " + ln.side + (isMain ? "" : " small"), ln.type, ln.sub);
        labels.push({ el: lbl, x: ln.lxy[0], y: ln.lxy[1], rot: ln.rot || 0, dy: (ln.ldy || 0) * (isMain ? 13 : 0), minZ: isMain ? 0 : 1.6, names: !isMain });
      }
    }
    // patrols & tunnels & phone
    for (const p of B.patrols) { const g = s("g", { class: cls(p.type, "patrol"), "data-type": p.type }, L.tunnels); s("path", { d: p.d, class: "patrol-line" }, g); s("path", { d: p.d, class: "hit" }, g); reg(p.type, { el: g, x: 1110, y: 1230 }); }
    for (const t of B.tunnels) { const g = s("g", { class: cls(t.type, "tunnel " + t.side), "data-type": t.type }, L.tunnels); s("path", { d: t.d, class: "tunnel-line" }, g); s("path", { d: t.d, class: "hit" }, g); reg(t.type, { el: g }); }
    for (const p of B.phone) { const g = s("g", { class: cls("phone", "phone"), "data-type": "phone" }, L.phone); s("path", { d: p.d, class: "phone-line" }, g); s("path", { d: p.d, class: "hit" }, g); reg("phone", { el: g }); }
    // fields of fire
    for (const p of B.points) if (p.arc) {
      const [ang, half, range] = p.arc, a0 = (ang - half) * Math.PI / 180, a1 = (ang + half) * Math.PI / 180;
      const d = `M${f1(p.x)} ${f1(p.y)}L${f1(p.x + Math.cos(a0) * range)} ${f1(p.y + Math.sin(a0) * range)}A${range} ${range} 0 0 1 ${f1(p.x + Math.cos(a1) * range)} ${f1(p.y + Math.sin(a1) * range)}Z`;
      const el = s("path", { d, class: cls("fields-of-fire", "arc " + T(p.type).side), "data-type": "fields-of-fire" }, L.arcs);
      reg("fields-of-fire", { el, x: p.x, y: p.y });
    }
    drawRanges();
    // points (screen-space markers)
    for (const p of B.points) {
      const t = T(p.type);
      const g = s("g", { class: cls(p.type, "mk " + "side-" + (p.side || t.side)), "data-type": p.type, tabindex: -1 }, gMarks);
      badge(g, t, p.side || t.side);
      if (p.label) s("text", { class: "mk-l", x: 13, y: 4, text: p.label }, g);
      if (p.tether) s("path", { d: "M0 10 L0 26", class: "tether" }, g);
      const m = { el: g, x: p.x, y: p.y, minZ: p.minZ || MINZ[p.type] || 0, type: p.type, mk: true };
      marks.push(m); reg(p.type, m);
    }
    for (const lb of B.labels) {
      const it = { el: label(gLabels, lb.text, lb.cls, lb.type), x: lb.x, y: lb.y, rot: lb.a, minZ: lb.minZ };
      labels.push(it); reg(lb.type, { el: it.el, x: lb.x, y: lb.y, lbl: true });
    }
    drawSmoke();
    drawMeasure();
    if (state.sel) highlight(state.sel);
    applyLayerClasses();
    apply();
    $("tbEra").textContent = state.era === 1915 ? "Corrected to 1 September 1915" : state.era === 1916 ? "Corrected to 1 June 1916" : "Corrected to 1 October 1917";
  }

  // markers that only appear once you zoom in a little (keeps the whole-map view readable)
  const MINZ = { lewis: 1.6, lp: 1.5, stokes: 1.8, minnie: 1.8, gas: 1.8, sniper: 1.8, "hq-coy": 1.6, latrine: 3, "mine-shaft": 1.6, "mine-charge": 1.6, kitchen: 1.3, "re-dump": 1.3, gaid: 1.6, "dump-ration": 1.3 };
  function label(parent, text, klass, type, sub) {
    const g = s("g", { class: "lbl-g " + (type ? cls(type) : "") , "data-type": type || null }, parent);
    s("text", { class: "lbl " + klass, "text-anchor": "middle", text }, g);
    if (sub) s("text", { class: "lbl sub " + klass, "text-anchor": "middle", y: 12, text: sub }, g);
    return g;
  }

  function badge(g, t, side) {
    const code = t.badge || "•";
    const w = Math.max(18, code.length * 6.4 + 8);
    switch (t.shape) {
      case "flag":
        s("path", { d: "M-8 12 V-12", class: "b-pole" }, g);
        s("rect", { x: -8, y: -12, width: w, height: 13, rx: 1.5, class: "b-fill" }, g);
        s("text", { x: -8 + w / 2, y: -2.2, class: "b-txt", "text-anchor": "middle", text: code }, g);
        s("circle", { r: 2.2, class: "b-dot" }, g);
        break;
      case "diamond":
        s("path", { d: "M0 -12 L12 0 L0 12 L-12 0Z", class: "b-fill" }, g);
        s("text", { y: 3.5, class: "b-txt", "text-anchor": "middle", text: code }, g);
        break;
      case "cross":
        s("rect", { x: -w / 2, y: -9, width: w, height: 18, rx: 3, class: "b-white" }, g);
        s("text", { y: 3.6, class: "b-txt red", "text-anchor": "middle", text: code === "RAP" || code === "ADS" || code === "CCS" || code === "San" ? "✚ " + code : code }, g);
        break;
      case "square":
        s("rect", { x: -w / 2, y: -8.5, width: w, height: 17, rx: 2, class: "b-fill" }, g);
        s("text", { y: 3.6, class: "b-txt", "text-anchor": "middle", text: code }, g);
        break;
      case "ring":
        s("circle", { r: 10, class: "b-ring" }, g);
        s("text", { y: 3.6, class: "b-txt ink", "text-anchor": "middle", text: code }, g);
        break;
      default:
        s("circle", { r: Math.max(10, w / 2 - 1), class: "b-fill" }, g);
        s("text", { y: 3.6, class: "b-txt", "text-anchor": "middle", text: code }, g);
    }
    s("circle", { r: 16, class: "b-hit" }, g);
  }

  function drawGrid() {
    const g = s("g", { class: "gridlines" }, L.grid);
    const Xx0 = -1500, Xy0 = -3000; // true-yard origin of lettered square "O"
    let d = "", dd = "";
    for (let x = 0; x <= G.W; x += 250) { const major = ((x - Xx0) % 1000) === 0; (major ? (d += `M${x} 0V${G.H}`) : (dd += `M${x} 0V${G.H}`)); }
    const t0 = G.trueY(0), t1 = G.trueY(G.H);
    for (let t = Math.ceil(t0 / 250) * 250; t <= t1; t += 250) {
      const y = f1(G.svgY(t)); const major = ((t - Xy0) % 1000 + 1000) % 1000 === 0;
      const seg = `M0 ${y}H${G.W}`;
      if (major) d += seg; else if (t >= G.Y_A && t <= G.Y_B) dd += seg;
    }
    s("path", { d, class: "grid-major" }, g); s("path", { d: dd, class: "grid-minor" }, g);
    for (let x = 0; x < G.W; x += 1000) for (let t = Math.ceil((G.Y_A - Xy0) / 1000) * 1000 + Xy0; t < G.Y_B; t += 1000) {
      const ref = gridRef(x + 520, t + 480);
      if (!ref) continue;
      labels.push({ el: label(gLabels, ref.letter + "." + ref.num, "grid-l", "trench-map"), x: x + 60, y: G.svgY(t) + 40, minZ: 0.6, layer: "grid" });
    }
  }
  const LETTERS = ["ABCDEF", "GHIJKL", "MNOPQR", "STUVWX"];
  function gridRef(x, ty) {
    const Xx0 = -1500, Xy0 = -3000, bc = Math.floor((x - Xx0) / 6000), br = Math.floor((ty - Xy0) / 6000);
    const row = 2 + br, col = 2 + bc;
    if (row < 0 || row > 3 || col < 0 || col > 5) return null;
    const lx = x - Xx0 - bc * 6000, ly = ty - Xy0 - br * 6000;
    const cx = Math.floor(lx / 1000), cy = Math.floor(ly / 1000), num = cy * 6 + cx + 1;
    const qx = lx - cx * 1000, qy = ly - cy * 1000;
    const q = qy < 500 ? (qx < 500 ? "a" : "b") : (qx < 500 ? "c" : "d");
    const ex = Math.floor((qx % 500) / 50), ny = 9 - Math.floor((qy % 500) / 50);
    return { letter: LETTERS[row][col], num, q, e: ex, n: ny };
  }

  function drawRanges() {
    const g = s("g", { class: "ranges" }, L.range);
    const guns = [
      ["battery-18", 820, 2250, state.era >= 1917 ? 9000 : 6500, -1, "18-pdr field gun: maximum range"],
      ["battery-heavy", 1750, 2585, 9500, -1, "6-inch howitzer: maximum range"],
      ["gbattery-field", 1150, 360, 9000, 1, "German 7.7 cm field gun: maximum range"],
      ["gbattery-heavy", 1850, 170, 9300, 1, "German 15 cm howitzer: maximum range"],
    ];
    for (const [type, x, y, R, dir, text] of guns) {
      const ty = G.trueY(y); let d = "";
      for (let i = 0; i <= 90; i++) {
        const a = Math.PI * (dir < 0 ? 1 + i / 90 : i / 90);
        const px = x + Math.cos(a) * R, pt = ty + Math.sin(a) * R;
        d += (i ? "L" : "M") + f1(px) + " " + f1(G.svgY(pt));
      }
      const el = s("path", { d, class: cls(type, "range-ring " + T(type).side), "data-type": type }, g);
      reg(type, { el, deco: true });
      const ly = G.svgY(ty + dir * R);
      labels.push({ el: label(gLabels, text, "range-l " + T(type).side, type), x: x, y: ly + (dir < 0 ? 14 : -8), minZ: 0, layer: "range" });
    }
  }

  function drawSmoke() {
    if (!built) return;
    const r = rng(state.era * 3);
    for (let i = 0; i < 9; i++) {
      const x = r() * G.W, y = 1000 + r() * 420, rx = 120 + r() * 200;
      const e = s("ellipse", { cx: x, cy: y, rx, ry: rx * 0.35, class: "smoke", fill: "url(#smokeGrad)" }, L.smoke);
      e.style.animationDelay = (-r() * 60).toFixed(1) + "s";
      e.style.animationDuration = (50 + r() * 50).toFixed(1) + "s";
    }
  }

  // ------------------------------------------------------------------ layers
  const layerStyle = document.createElement("style");
  document.head.appendChild(layerStyle);
  function applyLayerClasses() {
    let css = "";
    for (const c of state.hiddenCats) css += `#map .c-${c}{display:none}`;
    for (const sd of state.hiddenSides) css += `#map .s-${sd}{display:none}`;
    layerStyle.textContent = css;
  }
  function setCat(cat, on) { on ? state.hiddenCats.delete(cat) : state.hiddenCats.add(cat); applyLayerClasses(); apply(); }
  function setSide(side, on) { on ? state.hiddenSides.delete(side) : state.hiddenSides.add(side); applyLayerClasses(); apply(); }
  function setOpt(name, on) { wrap.classList.toggle("no-" + name, !on); apply(); }

  // ------------------------------------------------------------------ view transform
  const size = () => ({ w: wrap.clientWidth || 800, h: wrap.clientHeight || 600 });
  function fit() {
    const { w, h } = size();
    state.sFit = Math.min(w / (G.W + 80), h / (G.H + 80));
    return state.sFit;
  }
  const z = () => state.s / state.sFit;
  function apply() {
    world.setAttribute("transform", `translate(${f1(state.tx)} ${f1(state.ty)}) scale(${state.s.toFixed(5)})`);
    worldTop.setAttribute("transform", world.getAttribute("transform"));
    const zz = z(), { w, h } = size(), k = state.labelK;
    const hideLabels = wrap.classList.contains("no-labels"), hideNames = wrap.classList.contains("no-names");
    for (const m of marks) {
      const X = m.x * state.s + state.tx, Y = m.y * state.s + state.ty;
      const vis = zz >= m.minZ && X > -40 && Y > -40 && X < w + 40 && Y < h + 40;
      if (!vis) { if (m.shown !== false) { m.el.setAttribute("display", "none"); m.shown = false; } continue; }
      if (m.shown === false) { m.el.removeAttribute("display"); m.shown = true; }
      const mk = k * (zz < 1.3 ? 0.78 : 1);
      m.el.setAttribute("transform", `translate(${f1(X)} ${f1(Y)}) scale(${mk.toFixed(2)})`);
      m.el.classList.toggle("show-l", zz >= 2.4);
    }
    for (const lb of labels) {
      const X = lb.x * state.s + state.tx, Y = lb.y * state.s + state.ty;
      const vis = !hideLabels && !(hideNames && lb.names) && zz >= (lb.minZ || 0) && (lb.maxZ == null || zz <= lb.maxZ) && X > -300 && Y > -60 && X < w + 300 && Y < h + 60;
      if (!vis) { if (lb.shown !== false) { lb.el.setAttribute("display", "none"); lb.shown = false; } continue; }
      if (lb.shown === false) { lb.el.removeAttribute("display"); lb.shown = true; }
      let rot = lb.rot || 0; if (rot > 90) rot -= 180; if (rot < -90) rot += 180;
      lb.el.setAttribute("transform", `translate(${f1(X)} ${f1(Y + (lb.dy || 0) * k)}) rotate(${f1(rot)}) scale(${k.toFixed(2)})`);
    }
    drawMeasureText();
    updateScalebar(); updateMini();
    if (atk && !atk.playing && A) { clearTimeout(atkRedraw); atkRedraw = setTimeout(drawAttack, 60); }
    svg.classList.toggle("zoomed", zz >= 2.2);
    svg.classList.toggle("far", zz < 1.15);
  }
  function setView(sc, tx, ty) {
    const { w, h } = size();
    state.s = clamp(sc, state.sFit * 0.8, state.sFit * 28);
    // keep the sheet in view
    const mw = G.W * state.s, mh = G.H * state.s;
    state.tx = clamp(tx, Math.min(40, w - mw - 40) - 200, Math.max(w - mw - 40, 40) + 200);
    state.ty = clamp(ty, Math.min(40, h - mh - 40) - 200, Math.max(h - mh - 40, 40) + 200);
    apply();
  }
  function zoomAt(f, px, py) {
    const ns = clamp(state.s * f, state.sFit * 0.8, state.sFit * 28), k = ns / state.s;
    setView(ns, px - (px - state.tx) * k, py - (py - state.ty) * k);
  }
  function viewFor(cx, cy, zz) {
    const { w, h } = size(), sc = state.sFit * zz;
    return { s: sc, tx: w / 2 - cx * sc, ty: h / 2 - cy * sc };
  }
  function flyTo(cx, cy, zz, ms) {
    const to = viewFor(cx, cy, zz);
    if (state.anim) cancelAnimationFrame(state.anim);
    if (state.reduce || ms === 0) return setView(to.s, to.tx, to.ty);
    const from = { s: state.s, tx: state.tx, ty: state.ty }, t0 = performance.now(), dur = ms || 700;
    const { w, h } = size();
    // interpolate the centre and the log of the scale for a smooth fly
    const c0 = [(w / 2 - from.tx) / from.s, (h / 2 - from.ty) / from.s];
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const sc = Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e);
      const cx2 = c0[0] + (cx - c0[0]) * e, cy2 = c0[1] + (cy - c0[1]) * e;
      setView(sc, w / 2 - cx2 * sc, h / 2 - cy2 * sc);
      if (p < 1) state.anim = requestAnimationFrame(step); else state.anim = null;
    };
    state.anim = requestAnimationFrame(step);
  }
  function home(ms) { fit(); flyTo(G.W / 2, G.H / 2, 1, ms); }
  function front(ms) { fit(); flyTo(1200, 1270, 2.1, ms); }

  // ------------------------------------------------------------------ pointer interaction
  const ptrs = new Map();
  let drag = null, moved = false, pinch = null;
  const local = (ev) => { const r = svg.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  const toWorld = (px, py) => [(px - state.tx) / state.s, (py - state.ty) / state.s];

  svg.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0 && ev.pointerType === "mouse") return;
    svg.setPointerCapture(ev.pointerId);
    ptrs.set(ev.pointerId, local(ev));
    if (state.anim) { cancelAnimationFrame(state.anim); state.anim = null; }
    if (ptrs.size === 1) { drag = { p: local(ev), tx: state.tx, ty: state.ty, target: ev.target }; moved = false; }
    else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: state.s, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], tx: state.tx, ty: state.ty };
      moved = true;
    }
  });
  svg.addEventListener("pointermove", (ev) => {
    const p = local(ev);
    if (ptrs.has(ev.pointerId)) ptrs.set(ev.pointerId, p);
    if (pinch && ptrs.size >= 2) {
      const [a, b] = [...ptrs.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]), ns = clamp(pinch.s * d / pinch.d, state.sFit * 0.8, state.sFit * 28), k = ns / pinch.s;
      const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      setView(ns, c[0] - (pinch.c[0] - pinch.tx) * k, c[1] - (pinch.c[1] - pinch.ty) * k);
      return;
    }
    if (drag) {
      const dx = p[0] - drag.p[0], dy = p[1] - drag.p[1];
      if (!moved && Math.hypot(dx, dy) > 5) { moved = true; svg.classList.add("dragging"); hideTip(); }
      if (moved) setView(state.s, drag.tx + dx, drag.ty + dy);
      return;
    }
    hover(ev, p);
  });
  const endPtr = (ev) => {
    ptrs.delete(ev.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (ptrs.size === 0 && drag) {
      const wasMoved = moved, target = drag.target;
      drag = null; svg.classList.remove("dragging");
      if (!wasMoved && ev.type === "pointerup") click(target, local(ev));
    }
  };
  svg.addEventListener("pointerup", endPtr);
  svg.addEventListener("pointercancel", endPtr);
  svg.addEventListener("pointerleave", () => { hideTip(); $("readout").textContent = "Move over the map to read a grid reference"; });
  svg.addEventListener("wheel", (ev) => { ev.preventDefault(); const [x, y] = local(ev); zoomAt(Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.01 : 0.0018)), x, y); }, { passive: false });
  svg.addEventListener("keydown", (ev) => {
    const { w, h } = size(), k = ev.key;
    if (k === "ArrowLeft") setView(state.s, state.tx + 80, state.ty);
    else if (k === "ArrowRight") setView(state.s, state.tx - 80, state.ty);
    else if (k === "ArrowUp") setView(state.s, state.tx, state.ty + 80);
    else if (k === "ArrowDown") setView(state.s, state.tx, state.ty - 80);
    else if (k === "+" || k === "=") zoomAt(1.4, w / 2, h / 2);
    else if (k === "-" || k === "_") zoomAt(1 / 1.4, w / 2, h / 2);
    else if (k === "Escape") { setTool(null); }
    else return;
    ev.preventDefault();
  });
  $("zoomIn").addEventListener("click", () => { const { w, h } = size(); zoomAt(1.5, w / 2, h / 2); });
  $("zoomOut").addEventListener("click", () => { const { w, h } = size(); zoomAt(1 / 1.5, w / 2, h / 2); });
  $("zoomHome").addEventListener("click", () => home());
  $("zoomFront").addEventListener("click", () => front());
  let resizeT = null, lastSize = null;
  new ResizeObserver(() => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      const cur = size();
      if (lastSize && (lastSize.w !== cur.w || lastSize.h !== cur.h)) {
        const zz = z(), c = [(lastSize.w / 2 - state.tx) / state.s, (lastSize.h / 2 - state.ty) / state.s];
        fit(); const v = viewFor(c[0], c[1], zz); setView(v.s, v.tx, v.ty);
      } else { fit(); apply(); }
      lastSize = cur;
    }, 60);
  }).observe(wrap);

  const typeOf = (target) => { const e = target && target.closest ? target.closest("[data-type]") : null; return e ? e.getAttribute("data-type") : null; };

  function hover(ev, p) {
    const [wx, wy] = toWorld(p[0], p[1]);
    const ty = G.trueY(wy), ref = gridRef(wx, ty);
    const inBand = wy >= G.Y_A && wy <= G.Y_B;
    const ro = $("readout");
    if (wx < 0 || wx > G.W || wy < 0 || wy > G.H) ro.textContent = "Off the map sheet";
    else ro.textContent = (ref ? `Map ref. ${ref.letter}.${ref.num}.${ref.q}.${ref.e}.${ref.n}` : "") + (inBand ? "" : "  ·  rear area (not to scale)");
    const type = typeOf(ev.target);
    if (!type || state.tool === "measure") return hideTip();
    const t = T(type);
    tip.textContent = "";
    const b = document.createElement("strong"); b.textContent = t.name; tip.appendChild(b);
    if (state.find) { /* do not give the answer away */ tip.textContent = "Click to choose this"; }
    else if (t.short) { const sp = document.createElement("span"); sp.textContent = t.short; tip.appendChild(sp); }
    tip.hidden = false;
    const { w } = size();
    tip.style.left = Math.min(p[0] + 14, w - 250) + "px";
    tip.style.top = (p[1] + 16) + "px";
  }
  const hideTip = () => { tip.hidden = true; };

  function click(target, p) {
    if (state.tool === "measure") { measureClick(toWorld(p[0], p[1])); return; }
    const type = typeOf(target);
    if (state.find) { findClick(type); return; }
    if (!type) return;
    select(type, false);
  }

  // ------------------------------------------------------------------ selection
  function highlight(type) {
    while (L.hl.firstChild) L.hl.firstChild.remove();
    svg.querySelectorAll(".sel").forEach((e) => e.classList.remove("sel"));
    if (!type) return;
    for (const it of byType[type] || []) {
      it.el.classList.add("sel");
      if (it.line) s("path", { d: it.line.hit, class: "hl-line" }, L.hl);
    }
  }
  function select(type, fly) {
    state.sel = type;
    const t = T(type);
    // make sure it can be seen
    if (state.hiddenCats.has(t.cat)) { state.hiddenCats.delete(t.cat); applyLayerClasses(); onLayerChange(); }
    if (t.side !== "none" && state.hiddenSides.has(t.side)) { state.hiddenSides.delete(t.side); applyLayerClasses(); onLayerChange(); }
    if (type === "fields-of-fire") setOptExternal("optFire", true);
    highlight(type);
    if (fly) flyToType(type);
    onSelect(type, countOf(type));
  }
  function clearSel() { state.sel = null; highlight(null); }
  function bboxOf(it) {
    if (it.x != null && !it.line && !it.area) return [it.x, it.y, it.x, it.y];
    try { const b = it.el.getBBox(); return [b.x, b.y, b.x + b.width, b.y + b.height]; } catch (e) { return null; }
  }
  function groupsOf(type) {
    const all = byType[type] || [];
    const marks = all.filter((i) => i.mk), shapes = all.filter((i) => !i.mk && !i.lbl), lbls = all.filter((i) => i.lbl);
    return { all, marks, shapes, lbls };
  }
  function countOf(type) { const g = groupsOf(type); return g.marks.length || g.shapes.length || g.lbls.length; }
  function flyToType(type, cycle) {
    const { marks, shapes, lbls } = groupsOf(type);
    if (marks.length > 1 && cycle != null) {
      const it = marks[((cycle % marks.length) + marks.length) % marks.length];
      flyTo(it.x, it.y, Math.max(z(), 3.2));
      pulse(it);
      return true;
    }
    const items = marks.length ? marks : shapes.length ? shapes.filter((i) => !i.deco).concat(shapes.every((i) => i.deco) ? shapes : []) : lbls;
    if (!items.length) return false;
    let bb = null;
    for (const it of items) {
      const b = it.area && it.x != null ? [it.x - 100, it.y - 60, it.x + 100, it.y + 60] : bboxOf(it);
      if (!b) continue;
      bb = bb ? [Math.min(bb[0], b[0]), Math.min(bb[1], b[1]), Math.max(bb[2], b[2]), Math.max(bb[3], b[3])] : b;
    }
    if (!bb) return false;
    const { w, h } = size();
    const bw = Math.max(bb[2] - bb[0], 120), bh = Math.max(bb[3] - bb[1], 90);
    const zz = clamp(Math.min(w / (bw * 1.25), h / (bh * 1.35)) / state.sFit, 1, 4.5);
    flyTo((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2, zz);
    if (marks.length === 1) pulse(marks[0]);
    return true;
  }
  function pulse(it) {
    if (!it.el) return;
    it.el.classList.remove("pulse"); void it.el.getBoundingClientRect(); it.el.classList.add("pulse");
    setTimeout(() => it.el.classList.remove("pulse"), 2200);
  }

  // ------------------------------------------------------------------ scale bar & mini-map
  function updateScalebar() {
    const pxPerYd = state.s, target = 110 / pxPerYd;
    const steps = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000];
    const yd = steps.find((v) => v >= target * 0.6) || 2000;
    $("sbBar").style.width = Math.round(yd * pxPerYd) + "px";
    $("sbText").textContent = `${yd.toLocaleString()} yards (${Math.round(yd * 0.9144).toLocaleString()} m)`;
  }
  const mini = $("minimap");
  let miniRect = null;
  function buildMini() {
    mini.setAttribute("viewBox", `0 0 ${G.W} ${G.H}`);
    while (mini.firstChild) mini.firstChild.remove();
    s("rect", { x: 0, y: 0, width: G.W, height: G.H, class: "mm-bg" }, mini);
    const B = G.build(state.era);
    for (const zn of B.zones) s("path", { d: zn.d, class: "mm-z " + zn.type }, mini);
    for (const ln of B.lines) if (/t-(front|support|reserve|second)/.test(ln.cls)) s("path", { d: ln.hit, class: "mm-l " + ln.side }, mini);
    for (const y of [G.Y_A, G.Y_B]) s("path", { d: `M0 ${y}H${G.W}`, class: "mm-break" }, mini);
    miniRect = s("rect", { class: "mm-view" }, mini);
    updateMini();
  }
  function updateMini() {
    if (!miniRect) return;
    const { w, h } = size();
    const [x0, y0] = toWorld(0, 0), [x1, y1] = toWorld(w, h);
    miniRect.setAttribute("x", f1(x0)); miniRect.setAttribute("y", f1(y0));
    miniRect.setAttribute("width", f1(x1 - x0)); miniRect.setAttribute("height", f1(y1 - y0));
  }
  const miniMove = (ev) => {
    const r = mini.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width * G.W, y = (ev.clientY - r.top) / r.height * G.H;
    const v = viewFor(x, y, z()); setView(v.s, v.tx, v.ty);
  };
  let miniDrag = false;
  mini.addEventListener("pointerdown", (ev) => { miniDrag = true; mini.setPointerCapture(ev.pointerId); miniMove(ev); });
  mini.addEventListener("pointermove", (ev) => { if (miniDrag) miniMove(ev); });
  mini.addEventListener("pointerup", () => { miniDrag = false; });

  // ------------------------------------------------------------------ measure tool
  function setTool(tool) {
    state.tool = tool;
    $("measureBtn").setAttribute("aria-pressed", tool === "measure" ? "true" : "false");
    wrap.classList.toggle("measuring", tool === "measure");
    if (tool === "measure") { state.measure = []; drawMeasure(); banner("Measuring: click two points on the map. Press Esc or click 📏 again to stop."); }
    else { state.measure = []; drawMeasure(); if (!state.find) banner(null); }
  }
  function measureClick(p) {
    if (state.measure.length >= 2) state.measure = [];
    state.measure.push(p);
    drawMeasure(); drawMeasureText();
    if (state.measure.length === 2) {
      const [a, b] = state.measure;
      const yd = trueDist(a, b), mins = yd / 50;
      const msg = `${Math.round(yd).toLocaleString()} yards (${Math.round(yd * 0.9144).toLocaleString()} m).` +
        (yd < 900 ? ` Walking with a full load over broken ground (about 50 yards a minute), that takes about ${mins < 1 ? "under a minute" : Math.round(mins) + " minute" + (Math.round(mins) === 1 ? "" : "s")}; in that time one machine gun could fire about ${(Math.max(1, Math.round(mins)) * 450).toLocaleString()} rounds.` : "") +
        (a[1] < G.Y_A || b[1] < G.Y_A || a[1] > G.Y_B || b[1] > G.Y_B ? " (Allows for the compressed rear area.)" : "");
      banner("📏 " + msg);
    }
  }
  function trueDist(a, b) { return Math.hypot(a[0] - b[0], G.trueY(a[1]) - G.trueY(b[1])); }
  function drawMeasure() {
    while (L.measure.firstChild) L.measure.firstChild.remove();
    const m = state.measure;
    for (const p of m) s("circle", { cx: p[0], cy: p[1], r: 4, class: "m-pt" }, L.measure);
    if (m.length === 2) s("path", { d: `M${m[0][0]} ${m[0][1]}L${m[1][0]} ${m[1][1]}`, class: "m-line" }, L.measure);
  }
  function drawMeasureText() {
    while (gMeasureTxt.firstChild) gMeasureTxt.firstChild.remove();
    const m = state.measure;
    if (m.length !== 2) return;
    const x = (m[0][0] + m[1][0]) / 2 * state.s + state.tx, y = (m[0][1] + m[1][1]) / 2 * state.s + state.ty;
    const g = s("g", { transform: `translate(${f1(x)} ${f1(y - 10)})` }, gMeasureTxt);
    s("text", { class: "m-txt", "text-anchor": "middle", text: Math.round(trueDist(m[0], m[1])).toLocaleString() + " yd" }, g);
  }

  // ------------------------------------------------------------------ banner
  function banner(text) {
    const b = $("banner");
    if (!text) { b.hidden = true; b.textContent = ""; return; }
    b.textContent = text; b.hidden = false;
  }

  // ------------------------------------------------------------------ find-it challenge
  function startFind() {
    setTool(null);
    const order = D.FIND.map((f, i) => [f, rng(Date.now() % 100000 + i)()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]).slice(0, 10);
    state.find = { order, i: 0, score: 0, tries: 0 };
    $("findBtn").setAttribute("aria-pressed", "true");
    clearSel();
    wrap.classList.add("finding");
    home();
    findPrompt();
  }
  function stopFind() {
    state.find = null; $("findBtn").setAttribute("aria-pressed", "false"); wrap.classList.remove("finding"); banner(null);
  }
  function findPrompt() {
    const f = state.find;
    if (f.i >= f.order.length) {
      banner(`🎯 Finished! You found ${f.score} out of ${f.order.length}. Press 🎯 Find it to play again.`);
      onFindResult({ done: true, score: f.score, total: f.order.length });
      state.find = null; $("findBtn").setAttribute("aria-pressed", "false"); wrap.classList.remove("finding");
      return;
    }
    const [prompt, type] = f.order[f.i];
    const t = T(type);
    if (state.hiddenCats.has(t.cat)) { state.hiddenCats.delete(t.cat); applyLayerClasses(); onLayerChange(); }
    banner(`🎯 Question ${f.i + 1} of ${f.order.length} · Score ${f.score}  —  Find ${prompt}.`);
  }
  function findClick(type) {
    const f = state.find, [, want] = f.order[f.i];
    const ok = type === want || (want === "comm-brit" && type === "comm-ger");
    if (ok) {
      f.score += f.tries ? 0.5 : 1; f.tries = 0;
      banner(`✔ Correct: that is the ${T(want).name}.`);
      highlight(want); onFindResult({ ok: true, type: want });
      f.i++; setTimeout(() => { if (state.find === f) { highlight(null); findPrompt(); } }, 1400);
    } else {
      f.tries++;
      if (f.tries >= 2) {
        banner(`✖ That is ${type ? "the " + T(type).name : "empty ground"}. Here is the ${T(want).name}.`);
        highlight(want); flyToType(want); onFindResult({ ok: false, type: want });
        f.i++; f.tries = 0; setTimeout(() => { if (state.find === f) { highlight(null); findPrompt(); } }, 2600);
      } else banner(`✖ That is ${type ? "the " + T(type).name : "empty ground"}. Try again: find ${f.order[f.i][0]}.`);
    }
    if (state.find) state.find.score = Math.round(state.find.score * 2) / 2;
  }

  // ------------------------------------------------------------------ atmosphere
  function setTime(h) {
    state.time = h;
    const night = h < 4.5 || h >= 20.5, dawn = h >= 4.5 && h < 6.5, dusk = h >= 18 && h < 20.5;
    wrap.classList.toggle("night", night);
    wrap.classList.toggle("twilight", dawn || dusk);
    const tintEl = $("fxTint");
    let op = 0, col = "transparent";
    if (night) { op = 0.62; col = "#07101f"; }
    else if (dawn) { op = 0.42 * (1 - (h - 4.5) / 2); col = "#3a2030"; }
    else if (dusk) { op = 0.18 + 0.4 * ((h - 18) / 2.5); col = "#2a1a28"; }
    tintEl.style.background = col; tintEl.style.opacity = "0";
    tint.style.fill = col; tint.style.opacity = op.toFixed(2);
    flareLoop();
  }
  let flareTimer = null;
  function flareLoop() {
    clearTimeout(flareTimer);
    const night = state.time < 4.5 || state.time >= 20.5;
    if (!night || state.reduce) { while (gFlares.firstChild) gFlares.firstChild.remove(); return; }
    const L2 = G.L, x = Math.random() * G.W, top = L2.gFront(x), bot = L2.bFront(x);
    const y = top + (bot - top) * Math.random();
    const gg = s("g", { class: "flare" }, gFlares);
    s("circle", { cx: x, cy: y, r: 140, fill: "url(#flareGrad)", class: "flare-glow" }, gg);
    s("circle", { cx: x, cy: y, r: 3, class: "flare-core" }, gg);
    setTimeout(() => gg.remove(), 6500);
    flareTimer = setTimeout(flareLoop, 1200 + Math.random() * 2600);
  }
  function setRain(on) { state.rain = on; wrap.classList.toggle("raining", on); }
  function setSmoke(on) { state.smoke = on; wrap.classList.toggle("no-smoke", !on); }
  function setReduce(on) { state.reduce = on || matchMedia("(prefers-reduced-motion: reduce)").matches; wrap.classList.toggle("reduce", state.reduce); setTime(state.time); }

  // distant guns (Web Audio, generated in the browser: nothing is downloaded)
  let audio = null, gunTimer = null;
  function setSound(on) {
    state.sound = on;
    clearTimeout(gunTimer);
    if (!on) { if (audio) { audio.close(); audio = null; } return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = new AC();
    const master = audio.createGain(); master.gain.value = 0.5; master.connect(audio.destination);
    const noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    // low rumble bed
    const bed = audio.createBufferSource(); bed.buffer = noise; bed.loop = true;
    const bf = audio.createBiquadFilter(); bf.type = "lowpass"; bf.frequency.value = 90;
    const bg = audio.createGain(); bg.gain.value = 0.25;
    bed.connect(bf); bf.connect(bg); bg.connect(master); bed.start();
    const thud = () => {
      if (!audio) return;
      const t = audio.currentTime, src = audio.createBufferSource(); src.buffer = noise;
      const f = audio.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 60 + Math.random() * 120;
      const g = audio.createGain(); const v = 0.4 + Math.random() * 0.9;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 1.6 + Math.random() * 1.5);
      src.connect(f); f.connect(g); g.connect(master); src.start(t, Math.random()); src.stop(t + 3.5);
      if (Math.random() < 0.18) { // distant machine gun
        for (let i = 0; i < 8 + Math.random() * 10; i++) {
          const tt = t + 0.6 + i * 0.125, s2 = audio.createBufferSource(); s2.buffer = noise;
          const bp = audio.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 700; bp.Q.value = 2;
          const g2 = audio.createGain(); g2.gain.setValueAtTime(0.0001, tt); g2.gain.linearRampToValueAtTime(0.09, tt + 0.005); g2.gain.exponentialRampToValueAtTime(0.0001, tt + 0.06);
          s2.connect(bp); bp.connect(g2); g2.connect(master); s2.start(tt, Math.random()); s2.stop(tt + 0.1);
        }
      }
      gunTimer = setTimeout(thud, 900 + Math.random() * 4200);
    };
    thud();
  }

  // ------------------------------------------------------------------ tours
  const TOURS = [
    { id: "journey", name: "Journey to the front line", era: 1916, desc: "Follow a British soldier from the rest billets to a listening post in no man's land.", steps: [
      { title: "Rest billets", type: "billets", time: 14, text: "You are a British infantryman in 1916. Your battalion has been resting in a village several miles behind the line. Tonight it is your turn to go back up. Battalions moved up at dusk, so the enemy could not see them." },
      { title: "Horse lines and supply dumps", type: "dump-ammo", time: 17, text: "You march past horse lines, ammunition dumps and a light railway. Everything the front line needs, from shells to drinking water, comes up this way, mostly at night." },
      { title: "The guns", type: "battery-18", time: 18.5, text: "About 2,000–4,000 yards behind the front you pass the field artillery: 18-pounder guns dug into camouflaged pits. Heavier howitzers are further back still. The gunners cannot see their targets; observers phone corrections back to them." },
      { title: "Brigade headquarters", type: "hq-bde", time: 19, text: "Brigade HQ runs four battalions. Telephone cables (dotted lines) link it forward to the battalions and back to division. Switch on 'Headquarters & signals' in the key to follow them." },
      { title: "Into the communication trench", type: "comm-brit", time: 20, text: "The roads stop where the enemy can see them. From here you file into a zig-zag communication trench called Regent Street, marked 'UP'. It is dark, crowded and ankle-deep in water, and the walk can take hours." },
      { title: "The reserve line", type: "dump-ration", time: 21, text: "At the reserve trench, ration and water dumps are waiting for carrying parties. Reserve companies live here, ready to counter-attack." },
      { title: "The support line", type: "hq-bn", time: 22, text: "About 70–100 yards behind the front is the support line, with dugouts, Battalion HQ and the Regimental Aid Post where the battalion doctor works." },
      { title: "The front line", type: "brit-front", time: 4.5, text: "You reach the fire trench at last and take over a fire bay from the outgoing battalion. Before dawn, everyone stands to on the fire step, rifle ready: dawn is the most likely time for an attack." },
      { title: "Out to the listening post", type: "lp", time: 1, text: "The next night you are sent along a sap into no man's land to a listening post. You lie in the dark for hours, listening for German patrols and wiring parties. When a flare goes up, you freeze." },
      { title: "Looking across", type: "ger-front", time: 12, text: "Through a periscope you can see the German wire and the red line of their trench, a couple of hundred yards away on slightly higher ground. In about a week you will be back in support, and in a few weeks out at rest again." },
    ] },
    { id: "depth", name: "Defence in depth: the German side", era: 1917, desc: "How the German army defended in 1917–18: wire funnels, pillboxes and the battle zone.", steps: [
      { title: "Wire", type: "wire-ger", text: "German wire belts were deep and, by 1917, laid in zig-zags to funnel attackers into gaps covered by machine guns." },
      { title: "Machine-gun nests", type: "fields-of-fire", text: "Each machine gun covered an arc of ground. Their arcs crossed in front of the wire, so attackers came under fire from several directions." },
      { title: "The outpost zone", type: "zone-outpost", text: "In 1917 the front was held lightly by small posts. When the enemy bombarded it, few men were there to be killed." },
      { title: "Pillboxes", type: "pillbox", text: "Concrete pillboxes, spread out in a checkerboard, protected each other. Only a direct hit from a heavy shell could break one." },
      { title: "The battle zone", type: "zone-battle", text: "Behind the outposts was the deep battle zone with strongpoints such as this redoubt. Here the defenders meant to stop the attack, then destroy it with counter-attacks." },
      { title: "Deep dugouts", type: "dugout-ger", text: "German dugouts protected the garrison from shellfire. The men climbed out as soon as the shelling lifted." },
      { title: "Second Position and guns", type: "ger-second", text: "Thousands of yards back lay a complete Second Position, with the German artillery near it. An attacker who broke into the first position would have to start all over again." },
      { title: "High ground", type: "ridge", text: "The contour lines show the Germans on the higher ground, overlooking the British. That view was worth many lives to both sides." },
    ] },
    { id: "underground", name: "The war underground", era: 1916, desc: "Tunnels, mines and craters under no man's land.", steps: [
      { title: "The salient", type: "salient", text: "Here the British line bulges toward the Germans. Where the lines were close, both sides started tunnelling." },
      { title: "The shaft", type: "mine-shaft", text: "Tunnellers, many of them coal miners, dug a deep shaft just behind the front line, then a gallery forward under no man's land." },
      { title: "The galleries", type: "tunnel", text: "The dashed lines show the secret tunnels. Listeners with geophones tried to hear the enemy digging." },
      { title: "The counter-mine", type: "countermine", text: "The Germans dug toward the British tunnel to blow a camouflet and collapse it. Sometimes tunnels broke into each other and the miners fought underground." },
      { title: "The charges", type: "mine-charge", text: "Under the German line, chambers were packed with tons of explosive, to be blown just before an attack." },
      { title: "The craters", type: "mine-crater", text: "Earlier mines have left huge craters in no man's land. Both sides fought to hold the crater lips, which gave a view of the enemy line." },
    ] },
    { id: "wounded", name: "The chain of evacuation", era: 1916, desc: "What happened to a wounded soldier.", steps: [
      { title: "Wounded in the front line", type: "brit-front", text: "A soldier is hit by a shell splinter in the front line. A comrade puts on his field dressing; stretcher-bearers are called." },
      { title: "Down the communication trench", type: "comm-brit", text: "Carrying a stretcher round the zig-zags of a muddy communication trench was exhausting and slow. In deep mud it took six or more bearers." },
      { title: "Regimental Aid Post", type: "rap", text: "In a support-line dugout, the battalion's medical officer stops the bleeding, splints the wound and gives morphine." },
      { title: "Advanced Dressing Station", type: "ads", text: "Royal Army Medical Corps bearers carry him further back to the dressing station, where wounds are re-dressed and patients sorted by urgency." },
      { title: "Casualty Clearing Station", type: "ccs", text: "An ambulance takes him miles back to a Casualty Clearing Station near a railway, where surgeons operate. A hospital train may then take him to the coast and home." },
      { title: "Those who did not survive", type: "cemetery", text: "Men who died were buried in cemeteries near the aid posts and dressing stations. Many of these small cemeteries are still cared for today." },
    ] },
    { id: "night", name: "A night in no man's land", era: 1916, desc: "Wiring parties, patrols and flares.", steps: [
      { title: "Dusk stand-to", type: "brit-front", time: 18.5, text: "At dusk everyone stands to. Then, in darkness, the trench comes alive." },
      { title: "Ration parties", type: "comm-brit", time: 21, text: "Parties go back to the dumps for food, water, ammunition and mail, and carry it up through the communication trenches." },
      { title: "Wiring party", type: "wire-brit", time: 23, text: "Men climb over the parapet to repair the wire. Screw pickets can be twisted into the ground without hammering. When a flare (Very light) goes up, the rule is to freeze." },
      { title: "The patrol", type: "patrol", time: 1, text: "A patrol crawls across to the German wire to find out who is holding the trench opposite, and whether the wire has been cut." },
      { title: "Listening post", type: "lp", time: 2, text: "Out in front, men in listening posts lie still, listening for the enemy. A tug on a string warns the trench behind them." },
    ] },
  ];
  let tour = null;
  function startTour(id) {
    endAttack();
    const t = TOURS.find((x) => x.id === id); if (!t) return;
    tour = { t, i: 0, prevEra: state.era, prevTime: state.time };
    if (t.era && t.era !== state.era) setEraExternal(t.era);
    $("tourBar").hidden = false; $("tourTitle").textContent = t.name;
    showStep();
  }
  function showStep() {
    const { t, i } = tour, st = t.steps[i];
    $("tourCount").textContent = `Step ${i + 1} of ${t.steps.length}`;
    $("tourStepTitle").textContent = st.title;
    $("tourText").textContent = st.text;
    $("tourPrev").disabled = i === 0;
    $("tourNext").textContent = i === t.steps.length - 1 ? "Finish ✓" : "Next →";
    if (st.time != null) setTimeExternal(st.time);
    select(st.type, true);
  }
  $("tourPrev").addEventListener("click", () => { if (tour && tour.i > 0) { tour.i--; showStep(); } });
  $("tourNext").addEventListener("click", () => { if (!tour) return; if (tour.i < tour.t.steps.length - 1) { tour.i++; showStep(); } else endTour(); });
  $("tourEnd").addEventListener("click", () => endTour());
  function endTour() { if (!tour) return; tour = null; $("tourBar").hidden = true; setTimeExternal(12); }

  // ------------------------------------------------------------------ attack simulator
  const ATK = {
    1916: {
      keys: [[0, 385], [200, 450], [520, 462], [760, 480], [1000, 600]],
      text: [
        [0, "06:25 · The final hour of a week-long bombardment. About 1.5 million shells have fallen on the German lines. But the German garrison is sheltering in deep dugouts, and the shrapnel has left much of the wire uncut."],
        [150, "07:20 · A mine is blown under the German front line, ten minutes before zero hour. It destroys a strongpoint, but warns the Germans that the attack is coming."],
        [200, "07:30 · Zero hour. Whistles blow and the British infantry climb out and walk forward in long lines. At the same moment the barrage 'lifts' off the German front line to the trenches behind it."],
        [260, "07:31 · The German machine-gun crews race up their dugout steps and set up their guns before the British are across no man's land. Watch the fields of fire open up."],
        [420, "07:40 · The waves reach the German wire. Where it is uncut, men bunch up looking for gaps, under crossing machine-gun fire. Only a few parties get into the German trench, near the mine crater and where the wire was cut."],
        [700, "08:00 · The barrage is now far behind the German lines, out of reach of the attackers. Later waves are cut down in no man's land. The small groups in the German trench run short of grenades and are cut off."],
        [900, "Mid-morning · The attack has failed on most of this front. On 1 July 1916 the British army suffered about 57,000 casualties, about 19,000 of them killed. The lessons learned would change how the British fought."],
      ],
    },
    1918: {
      keys: [[0, 240], [100, 260], [1000, 335]],
      text: [
        [0, "04:00 · No long bombardment to warn the enemy. Tanks and infantry creep forward in the dark to taped jumping-off lines in no man's land. The artillery has secretly measured its targets in advance."],
        [100, "04:20 · Zero hour. Every gun opens fire at once. Some fire on the German batteries (counter-battery fire), others lay a creeping barrage that moves forward about 100 yards every few minutes."],
        [180, "04:25 · The infantry follow close behind the barrage in small groups with Lewis guns, bombers and rifle grenadiers, not long lines. Tanks crush paths through the wire."],
        [380, "04:45 · Machine guns that survive the barrage open fire, but are tackled by tanks and by small groups working round their flanks. The barrage pauses on the German support line as a protective screen."],
        [650, "05:05 · The German front positions are overrun. Fresh waves 'leapfrog' through to the next objectives behind the moving barrage."],
        [880, "05:25 · The first position has fallen. Attacks like this, combining artillery, infantry, tanks and aircraft, finally broke the trench deadlock in the 'Hundred Days' of August–November 1918 (for example at Amiens, 8 August 1918)."],
      ],
    },
  };
  let atk = null, atkRedraw = null;
  function startAttack() {
    endTour(); setTool(null); if (state.find) stopFind();
    if (state.era !== 1916) setEraExternal(1916);
    atk = { kind: 1916, t: 0, playing: false, last: 0 };
    $("attackBar").hidden = false;
    setTimeExternal(5.5);
    flyTo(1200, 1180, 1.6);
    buildAttack(); drawAttack();
  }
  function endAttack() {
    if (!atk) return;
    atk.playing = false; atk = null; $("attackBar").hidden = true; setTimeExternal(12);
    while (gAttack.firstChild) gAttack.firstChild.remove();
    $("atkPlay").textContent = "▶ Play";
  }
  let A = null;
  function buildAttack() {
    while (gAttack.firstChild) gAttack.firstChild.remove();
    const r = rng(atk.kind === 1916 ? 1 : 2), Lf = G.L;
    A = { band: s("path", { class: "barrage" }, gAttack), bursts: s("g", {}, gAttack), arcs: s("g", {}, gAttack), men: [], tanks: [], boom: s("circle", { r: 0, class: "mine-boom", cx: 712, cy: Lf.gFront(712) }, gAttack) };
    const gm = s("g", { class: "men" }, gAttack);
    const n = 150;
    for (let i = 0; i < n; i++) {
      const x = 40 + r() * (G.W - 80), wave = Math.floor(r() * 4);
      const gapNear = Math.abs(x - 712) < 90 || Math.abs(x - 1370) < 40 || Math.abs(x - 2070) < 35;
      const m = { x, wave, sp: 0.9 + r() * 0.25, jitter: (r() - 0.5) * 10, el: s("circle", { r: 2.6, class: "man" }, gm), stopAt: null, gap: gapNear };
      if (atk.kind === 1916) m.stopAt = gapNear ? (r() < 0.55 ? null : 0.6 + r() * 0.4) : (r() < 0.93 ? 0.25 + r() * 0.8 : null);
      else m.stopAt = r() < 0.12 ? 0.2 + r() * 0.8 : null;
      A.men.push(m);
    }
    if (atk.kind === 1918) for (let i = 0; i < 7; i++) {
      const x = 180 + i * 330 + r() * 60;
      A.tanks.push({ x, el: s("path", { d: "M-9 4 L-6 -4 L7 -5 L10 3Z", class: "tank-mk" }, gAttack) });
    }
    A.mgs = built.points.filter((p) => (p.type === "mg08" || p.type === "pillbox") && p.arc && p.y > 900).map((p) => {
      const [ang, half, range] = p.arc, a0 = (ang - half) * Math.PI / 180, a1 = (ang + half) * Math.PI / 180;
      const d = `M${f1(p.x)} ${f1(p.y)}L${f1(p.x + Math.cos(a0) * range)} ${f1(p.y + Math.sin(a0) * range)}A${range} ${range} 0 0 1 ${f1(p.x + Math.cos(a1) * range)} ${f1(p.y + Math.sin(a1) * range)}Z`;
      return { p, el: s("path", { d, class: "atk-arc" }, A.arcs) };
    });
  }
  const interp = (keys, t) => { for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return va + (vb - va) * (t - a) / (b - a); } return keys[keys.length - 1][1]; };
  function drawAttack() {
    if (!atk || !A) return;
    const t = atk.t, cfg = ATK[atk.kind], Lf = G.L;
    const mins = interp(cfg.keys, t), hh = Math.floor(mins / 60), mm = Math.floor(mins % 60);
    $("atkClock").textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
    $("atkTime").value = String(Math.round(t));
    let txt = cfg.text[0][1]; for (const [k, v] of cfg.text) if (t >= k) txt = v;
    if ($("atkText").textContent !== txt) $("atkText").textContent = txt;
    // barrage line
    let bandFn = null;
    if (atk.kind === 1916) {
      if (t < 200) bandFn = (x) => (Math.floor(t / 6) % 2 ? Lf.gFront(x) - 10 : Lf.gSupport(x));
      else if (t < 300) bandFn = Lf.gSupport;
      else if (t < 420) bandFn = Lf.gReserve;
      else bandFn = Lf.gSecond;
    } else if (t >= 100) {
      const since = interp(cfg.keys, t) - 260; // minutes since zero
      let adv = 140 + since * 25; // about 100 yards every 4 minutes
      // pause on the German support line for 12 minutes
      const pauseAt = 470; if (adv > pauseAt) adv = Math.max(pauseAt, adv - 300);
      bandFn = (x) => Math.max(Lf.gReserve(x) - 120, Lf.bFront(x) - adv);
      A.adv = adv;
    }
    let d = "";
    if (bandFn) for (let x = 0; x <= G.W; x += 40) d += (x ? "L" : "M") + x + " " + f1(bandFn(x));
    A.band.setAttribute("d", d);
    // bursts
    while (A.bursts.firstChild) A.bursts.firstChild.remove();
    if (bandFn) {
      const rb = rng(Math.floor(t / 3) + 7);
      const nb = atk.kind === 1916 && t < 200 ? 45 : 32;
      for (let i = 0; i < nb; i++) {
        const x = rb() * G.W, y = bandFn(x) + (rb() - 0.5) * 40;
        s("circle", { cx: f1(x), cy: f1(y), r: f1(8 + rb() * 16), class: "burst", fill: "url(#burstGrad)", opacity: f1(0.4 + rb() * 0.6) }, A.bursts);
      }
      if (atk.kind === 1918 && t > 100 && t < 500) for (let i = 0; i < 10; i++) { // counter-battery fire on the German guns
        const bx = [450, 1150, 1950, 800, 1850][i % 5] + (rb() - 0.5) * 90, by = [390, 360, 400, 150, 170][i % 5] + (rb() - 0.5) * 30;
        s("circle", { cx: f1(bx), cy: f1(by), r: f1(10 + rb() * 14), class: "burst", fill: "url(#burstGrad)", opacity: f1(0.5 + rb() * 0.5) }, A.bursts);
      }
    }
    // mine
    if (atk.kind === 1916) { const k = (t - 150) / 30; A.boom.setAttribute("r", k > 0 && k < 1 ? f1(20 + k * 90) : 0); A.boom.style.opacity = k > 0 && k < 1 ? f1(1 - k) : 0; }
    else A.boom.setAttribute("r", 0);
    // men
    for (const m of A.men) {
      const y0 = Lf.bFront(m.x) + 4, yW = Lf.gFront(m.x) + 62, yT = Lf.gFront(m.x) - 4;
      let y, down = false, hide = false;
      if (atk.kind === 1916) {
        const start = 200 + m.wave * 40, prog = Math.max(0, (t - start) * 1.6 * m.sp);
        hide = t < start;
        const full = (m.gap ? y0 - yT : y0 - yW);
        let p = Math.min(prog, full);
        if (m.stopAt != null && p >= full * Math.min(1, m.stopAt)) { p = full * Math.min(1, m.stopAt); down = prog > full * m.stopAt + 2; }
        if (!m.gap && p >= full && m.stopAt == null) { down = false; }
        y = y0 - p;
      } else {
        const startY = Lf.bFront(m.x) - 40 - m.wave * 14;
        if (t < 100) y = startY;
        else {
          const target = Lf.bFront(m.x) - (A.adv || 0) + 70 + m.wave * 18;
          y = Math.min(startY, Math.max(target, Lf.gReserve(m.x) + 20));
          if (m.stopAt != null) { const yStop = startY - (startY - (Lf.gSupport(m.x))) * m.stopAt; if (y < yStop) { y = yStop; down = true; } }
        }
      }
      if (hide) { m.el.setAttribute("r", 0); continue; }
      m.el.setAttribute("r", f1((down ? 2.4 : 3.4) / Math.min(state.s, 1.2)));
      m.el.setAttribute("cx", f1(m.x + m.jitter)); m.el.setAttribute("cy", f1(y));
      m.el.setAttribute("class", down ? "man down" : "man");
    }
    for (const tk of A.tanks) {
      const y0 = Lf.bFront(tk.x) - 30;
      const y = t < 100 ? y0 : Math.min(y0, Math.max(Lf.bFront(tk.x) - (A.adv || 0) + 30, Lf.gSupport(tk.x) - 40));
      tk.el.setAttribute("transform", `translate(${f1(tk.x)} ${f1(y)}) scale(${(1.3 / Math.min(state.s, 1.2)).toFixed(2)})`);
    }
    // machine guns
    for (const mg of A.mgs) {
      let on;
      if (atk.kind === 1916) on = t > 255;
      else { const dist = Lf.bFront(mg.p.x) - mg.p.y; on = (A.adv || 0) > dist - 60 && (A.adv || 0) < dist + 90 && t > 100; }
      mg.el.classList.toggle("on", !!on);
      if (on) mg.el.style.opacity = (0.45 + 0.45 * Math.abs(Math.sin(t * 0.9 + mg.p.x))).toFixed(2);
    }
  }
  function playLoop(now) {
    if (!atk || !atk.playing) return;
    const dt = Math.min(80, now - (atk.last || now)); atk.last = now;
    atk.t = Math.min(1000, atk.t + dt * 0.045);
    drawAttack();
    if (atk.t >= 1000) { atk.playing = false; $("atkPlay").textContent = "↺ Replay"; return; }
    requestAnimationFrame(playLoop);
  }
  $("atkPlay").addEventListener("click", () => {
    if (!atk) return;
    if (atk.t >= 1000) atk.t = 0;
    atk.playing = !atk.playing; $("atkPlay").textContent = atk.playing ? "❚❚ Pause" : "▶ Play";
    atk.last = performance.now();
    if (atk.playing) requestAnimationFrame(playLoop);
  });
  $("atkTime").addEventListener("input", (e) => { if (!atk) return; atk.t = +e.target.value; atk.playing = false; $("atkPlay").textContent = "▶ Play"; drawAttack(); });
  $("atkClose").addEventListener("click", () => endAttack());
  $("atkSeg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-atk]"); if (!b || !atk) return;
    for (const x of $("atkSeg").querySelectorAll("button")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
    atk.kind = +b.dataset.atk; atk.t = 0; atk.playing = false; $("atkPlay").textContent = "▶ Play";
    const wantEra = atk.kind === 1916 ? 1916 : 1917;
    if (state.era !== wantEra) setEraExternal(wantEra);
    setTimeExternal(atk.kind === 1916 ? 7 : 4.5);
    buildAttack(); drawAttack();
  });

  // ------------------------------------------------------------------ public API
  let setEraExternal = (e) => setEra(e), setTimeExternal = (h) => setTime(h), setOptExternal = () => {}, onLayerChange = () => {};
  function setEra(e) {
    state.era = e; render(); buildMini();
    if (atk) { buildAttack(); drawAttack(); }
  }
  function init(opts) {
    onSelect = opts.onSelect || onSelect;
    onFindResult = opts.onFindResult || onFindResult;
    if (opts.setEra) setEraExternal = opts.setEra;
    if (opts.setTime) setTimeExternal = opts.setTime;
    if (opts.setOpt) setOptExternal = opts.setOpt;
    if (opts.onLayerChange) onLayerChange = opts.onLayerChange;
    fit(); render(); buildMini();
    const { w } = size(); const zw = Math.max(1.2, (w / G.W) / state.sFit);
    const v = viewFor(1200, 1250, zw); setView(v.s, v.tx, v.ty);
    setTime(12);
  }
  return {
    init, setEra, select, clearSel, flyToType, setCat, setSide, setOpt, setTime, setRain, setSmoke, setSound, setReduce,
    setLabelSize: (k) => { state.labelK = k; apply(); },
    setTool: (t) => setTool(state.tool === t ? null : t),
    startFind: () => (state.find ? stopFind() : startFind()), stopFind,
    startTour, endTour, startAttack, endAttack, TOURS, home, front,
    count: (type) => countOf(type),
    get era() { return state.era; }, get hiddenCats() { return state.hiddenCats; }, get hiddenSides() { return state.hiddenSides; },
    relayout: () => { fit(); apply(); },
  };
})();
