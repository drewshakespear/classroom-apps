// The Trenches of the Western Front: map layout.
// Builds a representative (composite, invented) British / German trench sector.
// World units are yards. Between Y_A and Y_B the map is to scale; the rear
// areas above and below are compressed by RK (10:1) so the artillery and HQs fit.
window.TRENCH_GEO = (() => {
  "use strict";
  const W = 2400, H = 2700, Y_A = 700, Y_B = 2050, RK = 10;

  // svg y  <->  true yards (north = 0 at the top of the to-scale band, measured downward)
  const trueY = (y) => (y < Y_A ? Y_A - (Y_A - y) * RK : y > Y_B ? Y_B + (y - Y_B) * RK : y);
  const svgY = (t) => (t < Y_A ? Y_A - (Y_A - t) / RK : t > Y_B ? Y_B + (t - Y_B) / RK : t);

  const g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  // baselines (functions of x)
  const L = {
    gFront: (x) => 1100 + 22 * Math.sin(x / 230 + 0.5) + 9 * Math.sin(x / 71) + 55 * g(x, 1760, 170),
    gSupport: (x) => 1100 + 22 * Math.sin(x / 230 + 0.5) - 160 + 12 * Math.sin(x / 190 + 2) + 25 * g(x, 1760, 200),
    gReserve: (x) => 785 + 15 * Math.sin(x / 280 + 1) + 8 * Math.sin(x / 97),
    gSecond: (x) => 470 + 10 * Math.sin(x / 400) + 6 * Math.sin(x / 120),
    bFront: (x) => 1350 + 18 * Math.sin(x / 260 + 2) + 8 * Math.sin(x / 53) - 118 * g(x, 700, 165),
    bSupport: (x) => 1435 + 15 * Math.sin(x / 300 + 1) + 6 * Math.sin(x / 61) - 62 * g(x, 700, 220),
    bReserve: (x) => 1840 + 20 * Math.sin(x / 340 + 1) + 7 * Math.sin(x / 83),
    old: (x) => 1640 + 25 * Math.sin(x / 200) + 9 * Math.sin(x / 47),
  };

  // seeded random
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const f1 = (n) => Math.round(n * 10) / 10;
  const P = (pts, close) => pts.map((p, i) => (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1])).join("") + (close ? "Z" : "");

  // sample a baseline into points spaced ~step apart by arc length
  function sample(fn, x0, x1, step) {
    const raw = [];
    for (let x = x0; x <= x1; x += 1) raw.push([x, fn(x)]);
    const out = [raw[0]];
    let acc = 0;
    for (let i = 1; i < raw.length; i++) {
      acc += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
      if (acc >= step) { out.push(raw[i]); acc = 0; }
    }
    if (out[out.length - 1] !== raw[raw.length - 1]) out.push(raw[raw.length - 1]);
    return out;
  }
  function samplePoly(pts, step) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
      for (let k = 1; k <= n; k++) out.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]);
    }
    return out;
  }
  const normalAt = (pts, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };

  // Fire trench: square-wave of fire bays and traverses along a baseline.
  // dir = +1 pushes bays toward +normal (downward for a left-to-right line), -1 upward.
  function crenellate(fn, x0, x1, bay, trav, amp, dir) {
    const pts = sample(fn, x0, x1, 1);
    const out = [];
    let i = 0, up = true, seg = 0;
    while (i < pts.length) {
      const len = up ? bay : trav;
      const off = (up ? amp : -amp) * dir;
      const start = i;
      let acc = 0;
      while (i < pts.length - 1 && acc < len) { acc += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); i++; }
      for (const k of [start, i]) {
        const [nx, ny] = normalAt(pts, k);
        out.push([pts[k][0] + nx * off, pts[k][1] + ny * off]);
      }
      if (i >= pts.length - 1) break;
      up = !up; seg++;
    }
    return out;
  }
  // Communication trench / sap: zig-zag along a polyline.
  function zigzag(pts, step, amp, seed) {
    const r = rng(seed);
    const s = samplePoly(pts, step);
    return s.map((p, i) => {
      if (i === 0 || i === s.length - 1) return p;
      const [nx, ny] = normalAt(s, i), o = (i % 2 ? amp : -amp) * (0.7 + 0.6 * r());
      return [p[0] + nx * o, p[1] + ny * o];
    });
  }
  // A belt of barbed wire: a row of small x marks along an offset baseline.
  function wireBelt(fn, x0, x1, offset, gaps, seed, funnel) {
    const r = rng(seed);
    let d = "";
    for (let x = x0; x <= x1; x += 4.2 + r() * 1.6) {
      if (gaps.some(([a, b]) => x > a && x < b)) continue;
      const fy = funnel ? funnel(x) : 0;
      const y = fn(x) + offset + fy + (r() - 0.5) * 3;
      const s = 1.5 + r() * 0.6;
      d += `M${f1(x - s)} ${f1(y - s)}L${f1(x + s)} ${f1(y + s)}M${f1(x - s)} ${f1(y + s)}L${f1(x + s)} ${f1(y - s)}`;
    }
    for (const [ys] of [[0]]) {
      // the strand joining the posts
      const pts = [];
      for (let x = x0; x <= x1; x += 12) pts.push([x, fn(x) + offset + (funnel ? funnel(x) : 0) + ys]);
      d += splitByGaps(pts, gaps);
    }
    return d;
  }
  function splitByGaps(pts, gaps) {
    let d = "", pen = false;
    for (const p of pts) {
      const inGap = gaps.some(([a, b]) => p[0] > a && p[0] < b);
      if (inGap) { pen = false; continue; }
      d += (pen ? "L" : "M") + f1(p[0]) + " " + f1(p[1]);
      pen = true;
    }
    return d;
  }
  const between = (fa, fb, x0, x1, step) => {
    const top = [], bot = [];
    for (let x = x0; x <= x1; x += step) { top.push([x, fa(x)]); bot.push([x, fb(x)]); }
    return P(top.concat(bot.reverse()), true);
  };
  const angleAt = (fn, x) => Math.atan2(fn(x + 5) - fn(x - 5), 10) * 180 / Math.PI;

  function build(era) {
    const inEra = (from, to) => era >= (from || 1915) && era <= (to || 1917);
    const out = { zones: [], overlays: [], lines: [], wire: [], craters: [], mineCraters: [], points: [], decor: [], arcs: [],
      phone: [], contours: [], roads: [], rails: [], tunnels: [], labels: [], patrols: [] };
    const pt = (type, x, y, o) => out.points.push(Object.assign({ type, x, y }, o || {}));

    // ---------------- zones (background, clickable)
    const top = () => 0, bot = () => H;
    out.zones.push({ type: "zone-ger-rear", d: between(top, (x) => L.gReserve(x) - 30, 0, W, 40) });
    out.zones.push({ type: "zone-ger-trench", d: between((x) => L.gReserve(x) - 30, L.gFront, 0, W, 10) });
    out.zones.push({ type: "zone-nml", d: between(L.gFront, L.bFront, 0, W, 5) });
    out.zones.push({ type: "zone-brit-trench", d: between(L.bFront, (x) => L.bReserve(x) + 40, 0, W, 10) });
    out.zones.push({ type: "zone-brit-rear", d: between((x) => L.bReserve(x) + 40, bot, 0, W, 40) });
    if (era >= 1917) {
      out.overlays.push({ type: "zone-outpost", d: between((x) => L.gSupport(x) + 20, (x) => L.gFront(x) + 60, 0, W, 10), label: "OUTPOST ZONE", lx: 2210, ly: L.gSupport(2210) + 60 });
      out.overlays.push({ type: "zone-battle", d: between((x) => Math.min(L.gSecond(x) + 120, 640), (x) => L.gSupport(x) + 20, 0, W, 10), label: "BATTLE ZONE", lx: 2210, ly: 700 });
    }

    // ---------------- contours (height in metres)
    const CONT = [[140, 360], [135, 610], [130, 760], [125, 945], [120, 1105], [115, 1270], [110, 1460], [105, 1700], [100, 1960], [95, 2240], [90, 2520]];
    CONT.forEach(([h, base], k) => {
      const fn = (x) => base + 34 * Math.sin(x / 360 + k * 0.7) + 14 * Math.sin(x / 140 + k) + (k < 6 ? 40 * g(x, 1250, 260) : 0);
      const pts = sample(fn, 0, W, 20);
      out.contours.push({ d: P(pts), h, minor: h % 10 !== 0, labels: [300 + (k % 3) * 170, 1500 + (k % 2) * 260].map((x) => ({ x, y: fn(x), a: angleAt(fn, x) })) });
    });

    // ---------------- craters
    const r = rng(era * 7 + 3);
    const nNml = era === 1915 ? 110 : era === 1916 ? 420 : 720;
    for (let i = 0; i < nNml; i++) {
      const x = r() * W, a = L.gFront(x) + 6, b = L.bFront(x) - 6;
      const y = a + (b - a) * r();
      out.craters.push({ x, y, r: 1.6 + r() * r() * 7.5, wet: r() < (era === 1917 ? 0.35 : 0.12) });
    }
    const nGer = era === 1915 ? 70 : era === 1916 ? 330 : 520;
    for (let i = 0; i < nGer; i++) {
      const x = r() * W, a = L.gReserve(x) - 60, b = L.gFront(x);
      out.craters.push({ x, y: a + (b - a) * Math.sqrt(r()), r: 1.4 + r() * r() * 6.5, wet: r() < 0.08 });
    }
    const nBrit = era === 1915 ? 60 : era === 1916 ? 160 : 280;
    for (let i = 0; i < nBrit; i++) {
      const x = r() * W, a = L.bFront(x), b = L.bReserve(x) + 80;
      out.craters.push({ x, y: a + (b - a) * r() * r(), r: 1.4 + r() * r() * 6, wet: r() < 0.1 });
    }
    for (let i = 0; i < (era === 1915 ? 25 : 70); i++) out.craters.push({ x: r() * W, y: r() < 0.5 ? 60 + r() * 600 : 2080 + r() * 600, r: 2 + r() * 2.5, wet: false, far: true });
    // mine craters in front of the salient
    const mc = [[655, 0.55, 22, 1915], [705, 0.5, 30, 1916], [752, 0.45, 18, 1916], [800, 0.6, 14, 1917]];
    for (const [x, t, rad, from] of mc) {
      if (era < from) continue;
      const y = L.gFront(x) + (L.bFront(x) - L.gFront(x)) * t;
      out.mineCraters.push({ type: "mine-crater", x, y, r: rad });
    }

    // ---------------- trench lines
    const gapsSalient = [];
    const line = (type, id, fn, x0, x1, o) => {
      const cren = o.cren ? crenellate(fn, x0, x1, o.cren[0], o.cren[1], o.cren[2], o.cren[3]) : sample(fn, x0, x1, 6);
      const extra = o.lx != null ? { lxy: [o.lx, fn(o.lx)], rot: angleAt(fn, o.lx), ldy: o.side === "ger" ? -1 : 1 } : {};
      out.lines.push(Object.assign({ type, id, d: P(cren), hit: P(sample(fn, x0, x1, 8)) }, o, extra));
    };
    line("ger-front", "gf", L.gFront, 0, W, { side: "ger", cls: "t-front", cren: [9, 4, 2.6, 1], label: era >= 1917 ? "GERMAN FRONT LINE (OUTPOSTS)" : "GERMAN FRONT LINE", sub: "‘Fritz Trench’", lx: 1150 });
    line("ger-support", "gs", L.gSupport, 0, W, { side: "ger", cls: "t-support", cren: [12, 4, 2.2, 1], label: "GERMAN SUPPORT TRENCH", sub: "‘Baden Trench’", lx: 1350 });
    line("ger-reserve", "gr", L.gReserve, 0, W, { side: "ger", cls: "t-reserve", cren: era >= 1916 ? [15, 5, 2, 1] : null, label: "GERMAN RESERVE TRENCH", sub: "‘Zollern Trench’", lx: 1500 });
    if (era >= 1916) line("ger-second", "g2", L.gSecond, 0, W, { side: "ger", cls: "t-second", cren: [15, 5, 2, 1], label: "GERMAN SECOND POSITION", sub: "about 2,500 yards behind the front", lx: 1150 });
    line("brit-front", "bf", L.bFront, 0, W, { side: "brit", cls: "t-front", cren: [9, 4, 2.6, -1], label: "BRITISH FRONT LINE (FIRE TRENCH)", sub: "‘Cheapside’", lx: 980 });
    line("brit-support", "bs", L.bSupport, 0, W, { side: "brit", cls: "t-support", cren: [12, 4, 2.2, -1], label: "SUPPORT TRENCH", sub: "‘Hyde Park Terrace’", lx: 1290 });
    line("brit-reserve", "br", L.bReserve, 0, W, { side: "brit", cls: "t-reserve", cren: era >= 1916 ? [15, 5, 2, -1] : null, label: "RESERVE TRENCH", sub: "‘Kensington Lane’", lx: 600 });
    // old 1914 trench, broken into pieces
    for (const [a, b] of [[60, 420], [560, 980], [1180, 1420], [1600, 2050], [2150, 2360]]) {
      out.lines.push({ type: "old-trench", id: "old" + a, d: P(sample(L.old, a, b, 8)), hit: P(sample(L.old, a, b, 8)), side: "brit", cls: "t-old", label: a === 1600 ? "OLD 1914 TRENCH (DISUSED)" : null, lxy: [1800, L.old(1800)], rot: angleAt(L.old, 1800), ldy: 1 });
    }

    // communication trenches (British): from the rear road-head to the front line
    const bComm = [[230, "PICCADILLY", "UP"], [960, "REGENT STREET", "UP"], [1560, "TOTTENHAM ROAD", "DOWN"], [2160, "GORDON ALLEY", "DOWN"]];
    bComm.forEach(([x, name, dirn], i) => {
      const pts = [[x + 40, 2075], [x + 15, L.bReserve(x + 15)], [x - 10, (L.bReserve(x) + L.bSupport(x)) / 2], [x, L.bSupport(x)], [x + 12, L.bFront(x + 12)]];
      const zz = zigzag(pts, 11, 3.2, 100 + i);
      out.lines.push({ type: "comm-brit", id: "bc" + i, d: P(zz), hit: P(pts), side: "brit", cls: "t-comm", label: name, sub: dirn + " trench", lxy: [x - 2, 1650], rot: -88 });
    });
    // short connecting trenches between front and support
    for (const x of [520, 1250, 1880]) {
      const pts = [[x, L.bSupport(x)], [x + 8, L.bFront(x + 8)]];
      out.lines.push({ type: "comm-brit", id: "bcs" + x, d: P(zigzag(pts, 9, 2.5, x)), hit: P(pts), side: "brit", cls: "t-comm" });
    }
    // German communication trenches
    const gComm = [[380, "FRITZ ALLEY"], [1120, "KAISER LANE"], [1710, "VILLAGE TRENCH"], [2260, "BRANDENBURG TRENCH"]];
    gComm.forEach(([x, name], i) => {
      const pts = [[x - 30, L.gSecond(x - 30)], [x - 10, L.gReserve(x - 10)], [x + 10, (L.gReserve(x) + L.gSupport(x)) / 2], [x, L.gSupport(x)], [x + 10, L.gFront(x + 10)]];
      const zz = zigzag(pts, 11, 3.2, 200 + i);
      out.lines.push({ type: "comm-ger", id: "gc" + i, d: P(zz), hit: P(pts), side: "ger", cls: "t-comm", label: name, lxy: [x + 2, 900], rot: -88 });
    });
    for (const x of [760, 1450, 2000]) {
      const pts = [[x, L.gSupport(x)], [x - 6, L.gFront(x - 6)]];
      out.lines.push({ type: "comm-ger", id: "gcs" + x, d: P(zigzag(pts, 9, 2.5, x)), hit: P(pts), side: "ger", cls: "t-comm" });
    }

    // saps + listening posts
    const bSaps = [[470, 60], [700, 55], [1200, 75], [1930, 80]];
    bSaps.forEach(([x, len], i) => {
      const y0 = L.bFront(x), pts = [[x, y0], [x + 6, y0 - len * 0.5], [x + 2, y0 - len]];
      out.lines.push({ type: "sap", id: "bsap" + i, d: P(zigzag(pts, 7, 1.6, 300 + i)), hit: P(pts), side: "brit", cls: "t-sap" });
      pt("lp", x + 2, y0 - len - 5, { side: "brit" });
      gapsSalient.push([x - 12, x + 14]);
    });
    const gSaps = [[600, 45], [1370, 60], [2070, 50]];
    gSaps.forEach(([x, len], i) => {
      const y0 = L.gFront(x), pts = [[x, y0], [x - 5, y0 + len * 0.5], [x - 2, y0 + len]];
      out.lines.push({ type: "sap", id: "gsap" + i, d: P(zigzag(pts, 7, 1.6, 400 + i)), hit: P(pts), side: "ger", cls: "t-sap" });
      pt("lp", x - 2, y0 + len + 5, { side: "ger" });
    });

    // redoubt (German strongpoint) between support and reserve
    {
      const cx = 1080, cy = (L.gSupport(1080) + L.gReserve(1080)) / 2 + 5;
      const ring = [];
      for (let a = 0; a < 6; a++) { const t = a / 6 * Math.PI * 2 + 0.3; ring.push([cx + Math.cos(t) * 48, cy + Math.sin(t) * 30]); }
      ring.push(ring[0]);
      out.lines.push({ type: "redoubt", id: "redoubt", d: P(crenPoly(ring)), hit: P(ring), side: "ger", cls: "t-redoubt", label: "STUFF REDOUBT", lxy: [cx, cy - 40] });
      pt("redoubt", cx, cy, { side: "ger" });
      pt("mg08", cx + 40, cy + 18, { side: "ger", arc: [90, 28, 300] });
    }
    function crenPoly(ring) {
      const pts = samplePoly(ring, 1);
      const res = []; let up = true; let i = 0;
      while (i < pts.length) {
        const start = i; let acc = 0, len = up ? 8 : 3;
        while (i < pts.length - 1 && acc < len) { acc += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); i++; }
        for (const k of [start, i]) { const [nx, ny] = normalAt(pts, k); const o = up ? 2 : -2; res.push([pts[k][0] + nx * o, pts[k][1] + ny * o]); }
        if (i >= pts.length - 1) break; up = !up;
      }
      return res;
    }

    // ---------------- barbed wire
    const sapGaps = gapsSalient.concat([[300, 318], [1060, 1076], [1660, 1680], [2240, 2258]]);
    const gGaps = [[596, 606], [1365, 1376], [2064, 2076], [880, 892]];
    const funnel = era >= 1917 ? (x) => 16 * Math.abs(((x / 120) % 2) - 1) - 8 : null;
    out.wire.push({ type: "wire-brit", d: wireBelt(L.bFront, 0, W, -22, sapGaps, 11) });
    if (era >= 1916) out.wire.push({ type: "wire-brit", d: wireBelt(L.bFront, 0, W, -38, sapGaps, 12) });
    out.wire.push({ type: "wire-brit", d: wireBelt(L.bSupport, 0, W, -14, [[0, 0]], 13) });
    if (era >= 1916) out.wire.push({ type: "wire-brit", d: wireBelt(L.bReserve, 0, W, -16, [[0, 0]], 14) });
    out.wire.push({ type: "wire-ger", d: wireBelt(L.gFront, 0, W, 20, gGaps, 21) });
    out.wire.push({ type: "wire-ger", d: wireBelt(L.gFront, 0, W, era >= 1916 ? 32 : 28, gGaps, 22) });
    if (era >= 1916) out.wire.push({ type: "wire-ger", d: wireBelt(L.gFront, 0, W, 52, gGaps, 23, funnel) });
    if (era >= 1916) out.wire.push({ type: "wire-ger", d: wireBelt(L.gFront, 0, W, 64, gGaps, 24, funnel) });
    out.wire.push({ type: "wire-ger", d: wireBelt(L.gSupport, 0, W, 16, [[0, 0]], 25) });
    if (era >= 1916) out.wire.push({ type: "wire-ger", d: wireBelt(L.gSupport, 0, W, 26, [[0, 0]], 26) });
    out.wire.push({ type: "wire-ger", d: wireBelt(L.gReserve, 0, W, 16, [[0, 0]], 27) });
    if (era >= 1916) {
      out.wire.push({ type: "wire-ger", d: wireBelt(L.gSecond, 0, W, 10, [[0, 0]], 28) });
      out.wire.push({ type: "wire-ger", d: wireBelt(L.gSecond, 0, W, 16, [[0, 0]], 29) });
    }

    // ---------------- machine guns & weapons (with fields of fire: [angle deg, half-width deg, range yd])
    const bF = L.bFront, bS = L.bSupport, gF = L.gFront, gS = L.gSupport;
    [[440, -60], [1040, -120], [1640, -60], [2240, -120]].forEach(([x, a]) => pt("vickers", x, bS(x) - 6, { side: "brit", arc: [a, 18, 420] }));
    if (era >= 1916) [300, 610, 860, 1350, 1720, 2020, 2330].forEach((x, i) => pt("lewis", x, bF(x) + 4, { side: "brit", arc: [i % 2 ? -75 : -105, 14, 260] }));
    [[380, 60], [770, 130], [1230, 60], [1640, 120], [2150, 60]].forEach(([x, a]) => pt("mg08", x, gF(x) - 5, { side: "ger", arc: [a, 18, 380] }));
    [[560, 70], [1460, 110], [1930, 75]].forEach(([x, a]) => pt("mg08", x, gS(x) - 4, { side: "ger", arc: [a, 14, 480] }));
    if (era >= 1917) {
      [[690, 100], [1290, 80], [2010, 95], [470, 85], [1660, 70]].forEach(([x, a], i) => {
        const y = (gF(x) + gS(x)) / 2 + (i % 2 ? -10 : 15);
        pt("pillbox", x, y, { side: "ger", arc: [a, 20, 420] });
      });
      [[260, 900], [1500, 870], [2300, 880], [880, 760]].forEach(([x, y]) => pt("pillbox", x, y, { side: "ger" }));
    }
    pt("sniper", 1150, bF(1150) - 2, { side: "brit" });
    pt("sniper", 1790, gF(1790) - 30, { side: "ger" });
    pt("sniper", 930, gF(930) - 3, { side: "ger" });
    if (era >= 1916) { pt("stokes", 560, (bF(560) + bS(560)) / 2, { side: "brit" }); pt("stokes", 1460, (bF(1460) + bS(1460)) / 2, { side: "brit" }); }
    pt("minnie", 1000, gS(1000) + 14, { side: "ger" });
    pt("minnie", 2200, gS(2200) + 12, { side: "ger" });
    if (era <= 1916) [1300, 1380, 1460].forEach((x) => pt("gas", x, bF(x) + 1, { side: "brit" }));

    // ---------------- shelters
    for (let x = 90; x < W; x += 210) pt("dugout-brit", x, bS(x) + 9, { side: "brit", minZ: 2.2 });
    for (let x = 170; x < W; x += 260) pt("dugout-brit", x, bF(x) + 9, { side: "brit", minZ: 2.2 });
    for (let x = 60; x < W; x += 180) pt("dugout-ger", x, gF(x) - 9, { side: "ger", minZ: 2.2 });
    for (let x = 130; x < W; x += 200) pt("dugout-ger", x, gS(x) - 9, { side: "ger", minZ: 2.2 });
    for (const x of [400, 1280, 2050]) pt("latrine", x, bF(x) + 18, { side: "brit", minZ: 3 });
    for (const x of [820, 1700]) pt("latrine", x, bS(x) + 18, { side: "brit", minZ: 3 });
    for (const x of [500, 1600]) pt("latrine", x, gS(x) - 18, { side: "ger", minZ: 3 });

    // ---------------- command
    [[350, bF], [930, bS], [1550, bS], [2100, bF]].forEach(([x, fn]) => pt("hq-coy", x, fn(x) + 14, { side: "brit", minZ: 1.5 }));
    pt("hq-bn", 640, bS(640) + 18, { side: "brit", label: "1st Bn HQ" });
    pt("hq-bn", 1780, L.bReserve(1780) + 14, { side: "brit", label: "2nd Bn HQ" });
    pt("hq-bde", 1180, svgY(L.bFront(1180) + 2300) , { side: "brit", label: "Brigade HQ" });
    pt("hq-div", 1260, 2640, { side: "brit", label: "Division HQ (chateau)" });
    pt("ghq-bn", 900, L.gReserve(900) - 12, { side: "ger", label: "Btl.-Gef.-Stand" });
    pt("ghq-bn", 2030, L.gReserve(2030) - 12, { side: "ger" });
    pt("ghq-reg", 1350, 600, { side: "ger", label: "Regimental HQ" });
    pt("ghq-div", 1400, 70, { side: "ger", label: "Division HQ" });

    // ---------------- medical
    pt("rap", 700, bS(700) + 20, { side: "brit" });
    pt("rap", 1830, bS(1830) + 16, { side: "brit" });
    pt("ads", 900, 2150, { side: "brit" });
    pt("ccs", 2260, 2670, { side: "brit", label: "To C.C.S. ↓ (6–10 miles)" });
    pt("gaid", 1000, gS(1000) - 14, { side: "ger" });
    pt("cemetery", 1980, 2410, { side: "brit", label: "Military cemetery" });

    // ---------------- artillery (gun pits drawn as decor)
    const battery = (type, x, y, n, side, dir) => {
      pt(type, x, y - 12 * dir, { side, label: null });
      for (let k = 0; k < n; k++) out.decor.push({ type, cls: "gunpit " + side, d: gunPit(x - (n - 1) * 11 + k * 22, y, dir) });
    };
    const bguns = era >= 1917 ? 6 : 4;
    [[320, 2215], [820, 2250], [1420, 2205], [1960, 2240]].forEach(([x, y]) => battery("battery-18", x, y, bguns, "brit", -1));
    if (era >= 1917) battery("battery-18", 2250, 2190, 6, "brit", -1);
    [[600, 2560], [1750, 2585]].forEach(([x, y]) => battery("battery-heavy", x, y, 4, "brit", -1));
    if (era >= 1916) battery("battery-heavy", 2150, 2520, 4, "brit", -1);
    [[450, 390], [1150, 360], [1950, 400]].forEach(([x, y]) => battery("gbattery-field", x, y, 4, "ger", 1));
    [[800, 150], [1850, 170]].forEach(([x, y]) => battery("gbattery-heavy", x, y, 4, "ger", 1));
    pt("op", 712, bF(712) + 3, { side: "brit", label: "O.P." });
    pt("op", 1980, L.bReserve(1980) + 2, { side: "brit" });
    pt("op", 1760, gF(1760) - 42, { side: "ger", label: "Church O.P." });
    pt("op", 620, L.gReserve(620) - 6, { side: "ger" });
    pt("balloon", 1100, 2470, { side: "brit", tether: true });
    pt("balloon", 1250, 250, { side: "ger", tether: true });

    // ---------------- supply
    pt("dump-ration", 975, L.bReserve(975) + 24, { side: "brit" });
    pt("dump-ration", 1575, L.bReserve(1575) + 24, { side: "brit" });
    pt("kitchen", 560, 2110, { side: "brit" });
    pt("kitchen", 1700, 2105, { side: "brit" });
    pt("re-dump", 1270, 2120, { side: "brit" });
    pt("dump-ammo", 1420, 2340, { side: "brit" });
    pt("horse", 480, 2430, { side: "brit" });
    pt("billets", 1900, 2560, { side: "brit", label: "Rest billets" });

    // roads
    const road = (pts, cls) => out.roads.push({ type: "road", d: P(pts), cls: cls || "" });
    road([[0, 2390], [400, 2380], [900, 2400], [1300, 2385], [1800, 2400], [2400, 2380]]);
    road([[1260, 2700], [1260, 2640], [1230, 2500], [1300, 2385]]);
    road([[960, 2400], [990, 2250], [975, 2080], [980, 1900]], "fwd");
    road([[1560, 2385], [1580, 2240], [1575, 2080], [1575, 1900]], "fwd");
    road([[1900, 2700], [1900, 2560], [1820, 2400]]);
    road([[0, 300], [500, 290], [1100, 310], [1700, 290], [2400, 300]]);
    road([[1400, 0], [1400, 70], [1380, 300], [1350, 600], [1300, 760]]);
    road([[2050, 300], [1950, 520], [1800, 800], [1760, 1000]]);
    // old road crossing no man's land: sunken road
    const sr = [[2040, L.gFront(2040) + 24], [2150, L.gFront(2150) + 95], [2280, L.bFront(2280) - 40]];
    out.roads.push({ type: "sunken-road", d: P(sr), cls: "sunken" });
    out.labels.push({ type: "sunken-road", text: "Sunken road", x: 2150, y: L.gFront(2150) + 82, a: 34, cls: "place-s", minZ: 1.6 });

    // light railway + trench tramway
    out.rails.push({ type: "light-rail", d: P(samplePoly([[2400, 2620], [2100, 2470], [1700, 2350], [1440, 2345], [1000, 2280], [700, 2290]], 20)) });
    out.rails.push({ type: "light-rail", d: P(samplePoly([[0, 220], [600, 240], [1200, 230], [1800, 250], [2400, 240]], 20)) });
    out.rails.push({ type: "tramway", d: P(samplePoly([[1000, 2280], [985, 2120], [978, L.bReserve(978) + 30]], 10)), tram: true });
    out.rails.push({ type: "tramway", d: P(samplePoly([[1440, 2345], [1560, 2200], [1578, L.bReserve(1578) + 30]], 10)), tram: true });

    // telephone lines (buried cable)
    const phone = (a, b) => out.phone.push({ type: "phone", d: P([a, [(a[0] + b[0]) / 2 + 20, (a[1] + b[1]) / 2], b]) });
    const bde = [1180, svgY(L.bFront(1180) + 2300)];
    phone(bde, [640, bS(640) + 18]); phone(bde, [1780, L.bReserve(1780) + 14]); phone([1260, 2640], bde);
    phone([640, bS(640) + 18], [350, bF(350) + 14]); phone([640, bS(640) + 18], [930, bS(930) + 14]);
    phone([1780, L.bReserve(1780) + 14], [1550, bS(1550) + 14]); phone([1780, L.bReserve(1780) + 14], [2100, bF(2100) + 14]);
    phone([820, 2250], [712, bF(712) + 3]); phone([1960, 2240], [1980, L.bReserve(1980) + 2]); phone([320, 2215], [712, bF(712) + 3]);

    // ---------------- underground (mine tunnels)
    if (era <= 1917) {
      const sx = 690, sy = bF(690) + 6;
      pt("mine-shaft", sx, sy + 8, { side: "brit" });
      const tx = 712, ty = gF(712) - 6;
      out.tunnels.push({ type: "tunnel", d: P([[sx, sy + 8], [sx + 6, sy - 40], [tx - 6, (sy + ty) / 2], [tx, ty]]), side: "brit" });
      out.tunnels.push({ type: "tunnel", d: P([[sx, sy + 8], [sx + 40, sy - 30], [790, gF(790) + 10], [800, gF(800) - 4]]), side: "brit" });
      pt("mine-charge", tx, ty, { side: "brit" });
      pt("mine-charge", 800, gF(800) - 4, { side: "brit" });
      out.tunnels.push({ type: "countermine", d: P([[610, gF(610) - 4], [640, gF(640) + 40], [672, (sy + ty) / 2 + 10]]), side: "ger" });
    }

    // ---------------- places
    // ruined village (German front, right)
    {
      const rv = rng(91), cx = 1760, cy = gF(1760) - 70;
      const streets = [[[1640, cy + 10], [1880, cy - 5]], [[1760, cy - 90], [1765, cy + 70]], [[1700, cy - 60], [1820, cy + 50]]];
      for (const s of streets) out.decor.push({ type: "village", cls: "street", d: P(s) });
      let houses = "";
      for (let i = 0; i < 46; i++) {
        const hx = 1650 + rv() * 220, hy = cy - 80 + rv() * 150, w = 6 + rv() * 9, h = 5 + rv() * 7;
        if (Math.abs(hy - (cy + 5)) < 6) continue;
        const broken = rv() < (era === 1915 ? 0.35 : 0.85);
        houses += broken ? `M${f1(hx)} ${f1(hy + h)}L${f1(hx)} ${f1(hy)}L${f1(hx + w * 0.6)} ${f1(hy)}M${f1(hx + w)} ${f1(hy + h * 0.4)}L${f1(hx + w)} ${f1(hy + h)}L${f1(hx + w * 0.3)} ${f1(hy + h)}` : `M${f1(hx)} ${f1(hy)}h${f1(w)}v${f1(h)}h${f1(-w)}Z`;
      }
      out.decor.push({ type: "village", cls: "houses", d: houses });
      out.decor.push({ type: "village", cls: "church", d: `M${cx - 6} ${cy - 40}h12v22h-12Z M${cx} ${cy - 52}v10 M${cx - 4} ${cy - 48}h8` });
      out.decor.push({ type: "village", cls: "areahit", d: P([[1640, cy - 95], [1885, cy - 95], [1885, cy + 75], [1640, cy + 75]], true) });
      out.labels.push({ type: "village", text: era === 1915 ? "VAUX-LE-BOIS" : "VAUX-LE-BOIS (ruins)", x: 1700, y: cy - 100, a: 0, cls: "place", minZ: 0 });
    }
    // shattered wood (German support, left)
    {
      const rw = rng(77), blob = [];
      for (let a = 0; a < 14; a++) { const t = a / 14 * Math.PI * 2; blob.push([420 + Math.cos(t) * (120 + rw() * 30), 935 + Math.sin(t) * (55 + rw() * 15)]); }
      out.decor.push({ type: "wood", cls: "wood-area", d: P(blob, true) });
      let stumps = "";
      for (let i = 0; i < 160; i++) {
        const t = rw() * Math.PI * 2, rr = Math.sqrt(rw());
        const x = 420 + Math.cos(t) * 115 * rr, y = 935 + Math.sin(t) * 52 * rr;
        const tall = era === 1915 ? 6 : era === 1916 ? 3.5 : 2;
        stumps += era === 1915 && rw() < 0.6 ? `M${f1(x)} ${f1(y)}m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0` : `M${f1(x)} ${f1(y)}l${f1((rw() - 0.5) * 2)} ${f1(-tall)}M${f1(x)} ${f1(y - tall * 0.6)}l${f1(rw() * 2)} -1.4`;
      }
      out.decor.push({ type: "wood", cls: "stumps", d: stumps });
      out.labels.push({ type: "wood", text: era === 1915 ? "CROW WOOD" : "CROW WOOD (shattered)", x: 420, y: 875, a: 0, cls: "place", minZ: 0 });
    }
    // ruined farm in no man's land
    {
      const fx = 1290, fy = (gF(1290) + bF(1290)) / 2;
      out.decor.push({ type: "ruin-farm", cls: "houses", d: `M${fx - 14} ${fy - 8}h12v9 M${fx - 14} ${fy - 8}v9h5 M${fx + 2} ${fy - 6}h14v5 M${fx + 16} ${fy + 4}v-4 M${fx - 4} ${fy + 6}h9v6h-9Z` });
      out.decor.push({ type: "ruin-farm", cls: "areahit", d: P([[fx - 24, fy - 18], [fx + 24, fy - 18], [fx + 24, fy + 18], [fx - 24, fy + 18]], true) });
      out.labels.push({ type: "ruin-farm", text: "Mill Farm (ruins)", x: fx, y: fy - 22, a: 0, cls: "place-s", minZ: 1.6 });
    }
    // salient label
    out.labels.push({ type: "salient", text: "THE BULGE (salient)", x: 840, y: bS(840) + 40, a: 0, cls: "place-s", minZ: 0.9 });
    // derelict tank
    if (era >= 1917) {
      const tx = 1530, ty = (gF(1530) + bF(1530)) / 2 + 25;
      out.decor.push({ type: "tank", cls: "tank", d: `M${tx - 10} ${ty + 4}L${tx - 7} ${ty - 4}L${tx + 9} ${ty - 5}L${tx + 12} ${ty + 3}Z M${tx - 2} ${ty - 4}v-3h5v3` });
      out.decor.push({ type: "tank", cls: "areahit", d: P([[tx - 18, ty - 14], [tx + 18, ty - 14], [tx + 18, ty + 12], [tx - 18, ty + 12]], true) });
    }
    // Division HQ chateau, billets village, horse lines, cemetery decor
    out.decor.push({ type: "hq-div", cls: "houses solid", d: "M1240 2652h40v10h-40Z M1226 2668h68v24h-68" });
    {
      const rb = rng(5); let d = "";
      for (let i = 0; i < 22; i++) { const x = 1850 + rb() * 110, y = 2540 + rb() * 60; d += `M${f1(x)} ${f1(y)}h${f1(8 + rb() * 6)}v${f1(5 + rb() * 3)}h${f1(-(8 + rb() * 6))}Z`; }
      out.decor.push({ type: "billets", cls: "houses solid", d });
    }
    {
      let d = ""; for (let i = 0; i < 6; i++) d += `M440 ${2418 + i * 5}h80`;
      out.decor.push({ type: "horse", cls: "horselines", d });
      let c = ""; for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) c += `M${1958 + j * 7} ${2400 + i * 6}v4M${1956 + j * 7} ${2401.5 + i * 6}h4`;
      out.decor.push({ type: "cemetery", cls: "crosses", d: c + "M1952 2396h52v26h-52Z" });
    }
    // patrol route (night)
    out.patrols.push({ type: "patrol", d: P([[1200, bF(1200) - 75], [1180, bF(1200) - 120], [1120, gF(1120) + 60], [1060, gF(1060) + 30], [1000, gF(1000) + 70], [1050, bF(1050) - 60], [1200, bF(1200) - 75]]) });
    out.labels.push({ type: "patrol", text: "night patrol route", x: 1110, y: gF(1110) + 110, a: 0, cls: "place-s", minZ: 2 });

    // zone/scale labels
    out.labels.push({ type: "zone-nml", text: "NO MAN'S LAND", x: 1000, y: (gF(1000) + bF(1000)) / 2 + 16, a: 0, cls: "nml-l", minZ: 0 });
    out.labels.push({ type: "zone-nml", text: "NO MAN'S LAND", x: 2200, y: (gF(2200) + bF(2200)) / 2 + 6, a: 0, cls: "nml-l", minZ: 0.9 });
    out.labels.push({ type: "zone-ger-rear", text: "GERMAN REAR AREA", x: 300, y: 560, a: 0, cls: "zone-l ger", minZ: 0 });
    out.labels.push({ type: "zone-brit-rear", text: "BRITISH REAR AREA", x: 300, y: 2140, a: 0, cls: "zone-l brit", minZ: 0 });

    return out;
  }

  function gunPit(x, y, dir) {
    // horseshoe-shaped gun pit opening toward the enemy, plus a barrel
    const r = 6;
    return `M${f1(x - r)} ${f1(y - dir * 2)}A${r} ${r} 0 1 ${dir > 0 ? 0 : 1} ${f1(x + r)} ${f1(y - dir * 2)}M${f1(x)} ${f1(y)}L${f1(x)} ${f1(y + dir * 9)}`;
  }

  return { W, H, Y_A, Y_B, RK, L, trueY, svgY, build };
})();
