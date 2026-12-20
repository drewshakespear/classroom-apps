/* The Eastern Front, 1914–1918: front lines.
   Each snapshot is the approximate line between the armies on that date, drawn [longitude, latitude]
   from north (the Baltic) to south: to the point where Russia, Austria-Hungary and Romania met, or, once
   Romania is in the war, to the Black Sea (or, in 1918, the Sea of Azov).
   Land to the WEST of the line is held by the Central Powers (Germany, Austria-Hungary and their allies);
   land to the EAST by Russia (and Romania).
   Where the front followed the 1914 border, the border itself is used (EF_MAP.borders, from map-1914.js).
   Lines are simplified from published campaign atlases (see the Sources tab); they are accurate to
   10–20 km at best, and leave out small local changes and besieged fortresses behind the lines.
   Optional fields: nw = points used to close the Central Powers' side to the north-west (so islands and
   peninsulas fall on the right side); occ = extra areas held by the Central Powers; holes = areas inside
   the Central Powers' side that they did not hold; extra = extra front lines drawn on the map. */
(function () {
  "use strict";
  const B = window.EF_MAP.borders;

  // part of a border line, from the point nearest `from` to the point nearest `to` (either direction)
  function along(line, from, to) {
    const near = (p) => {
      let best = 0, bd = Infinity;
      line.forEach((q, i) => { const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d < bd) { bd = d; best = i; } });
      return best;
    };
    const i = near(from), j = near(to);
    return i <= j ? line.slice(i, j + 1) : line.slice(j, i + 1).reverse();
  }
  function join(...parts) {
    const out = [];
    for (const p of parts) for (const pt of p) {
      const last = out[out.length - 1];
      if (last && Math.abs(last[0] - pt[0]) < 1e-6 && Math.abs(last[1] - pt[1]) < 1e-6) continue;
      out.push(pt);
    }
    return out;
  }

  // ---------------------------------------------------------------- 1914 borders used by the lines
  const COAST = B.ruCP[0];                            // the Baltic coast north of Memel
  const TRI = B.ruCP[B.ruCP.length - 1];              // where Russia, Austria-Hungary and Romania met
  const ru = (a, b) => along(B.ruCP, a, b);
  const roah = (a, b) => along(B.roAH, a, b);
  const robg = (a, b) => along(B.roBG, a, b);
  const EP_NORTH = ru(COAST, [22.57, 55.07]);         // Memel territory border, coast to the Neman
  const EP_EAST = ru(COAST, [22.443, 53.705]);        // all of East Prussia's eastern border
  const EP_SOUTH = ru([22.443, 53.705], [18.813, 52.956]); // East Prussia's southern border, to the Vistula
  const POSEN = ru([18.813, 52.956], [19.163, 50.242]);    // Posen and Silesia, to the "Three Emperors' Corner"
  const BESS = ru([26.366, 48.509], TRI);             // Bukovina–Bessarabia border
  const IRON_GATES = [[22.485, 44.703], [22.66, 44.62], [22.78, 44.55], [22.75, 44.42], [22.69, 44.27], [22.686, 44.241]]; // the Danube, Orșova to the Timok
  const ROM_FRONTIER = join(roah(TRI, [22.485, 44.703]), IRON_GATES, robg([22.686, 44.241], [28.1, 43.37]));
  const BUKO_CORNER = [25.353, 47.231];               // where Bukovina, Hungary and Romania met

  // ---------------------------------------------------------------- sectors of the 1915–1917 front
  // Gulf of Riga (west of Riga) along the Daugava to Dvinsk, then south through Lake Naroch, Smorgon and Baranovichi to Pinsk and the Styr
  const NORTH_15 = [[23.40, 56.98], [23.55, 56.88], [23.75, 56.83], [24.05, 56.80], [24.30, 56.80], [24.48, 56.82], [24.70, 56.77], [24.95, 56.66],
    [25.25, 56.62], [25.55, 56.58], [25.80, 56.48], [26.05, 56.30], [26.25, 56.05], [26.33, 55.93], [26.48, 55.80], [26.62, 55.65], [26.70, 55.45],
    [26.72, 55.20], [26.65, 55.00], [26.70, 54.85], [26.55, 54.65], [26.40, 54.50], [26.30, 54.32], [26.15, 54.05], [26.05, 53.80], [25.95, 53.55],
    [25.98, 53.30], [26.10, 53.12], [26.15, 52.90], [26.10, 52.65], [26.05, 52.40], [26.12, 52.15], [25.95, 51.95], [25.75, 51.75], [25.65, 51.50],
    [25.65, 51.25]];
  // after the fall of Riga (September 1917): the Germans hold Riga and the Daugava up to Jacobstadt
  const NORTH_17 = join([[24.40, 57.30], [24.62, 57.15], [24.85, 56.95], [25.10, 56.78], [25.40, 56.65], [25.55, 56.58], [25.80, 56.48]], NORTH_15.slice(11));
  const NW_COURLAND = [[5, 57.8], [23.2, 57.8]];                     // keeps all of Courland on the German side
  const NW_RIGA = [[5, 57.8], [23.6, 57.8], [23.9, 57.3]];
  const NW_ISLANDS = [[5, 59.35], [22.9, 59.35], [23.2, 58.85], [23.45, 58.57], [23.40, 58.30], [23.6, 57.8], [23.9, 57.3]]; // after Operation Albion
  // Volhynia and Galicia, autumn 1915 – spring 1916: the Styr, east of Lutsk and Dubno, west of Tarnopol, the Strypa, the Dniester, to Bukovina
  const SOUTH_15 = join([[25.65, 51.25], [25.62, 51.05], [25.72, 50.88], [25.82, 50.72], [25.90, 50.55], [25.92, 50.38], [25.78, 50.18], [25.62, 50.00],
    [25.55, 49.80], [25.48, 49.62], [25.42, 49.40], [25.40, 49.20], [25.43, 49.03], [25.52, 48.85], [25.75, 48.68], [26.00, 48.52], [26.12, 48.40],
    [26.247, 48.337]], ru([26.247, 48.337], TRI));
  // after the Brusilov Offensive (autumn 1916 – summer 1917): the Stokhid, Brody, Zborov, Brzeżany, Stanislau, the Carpathians
  const SOUTH_16_TOP = [[26.12, 52.15], [25.80, 51.95], [25.45, 51.90], [25.25, 51.75], [25.10, 51.55], [24.95, 51.35], [24.80, 51.18], [24.65, 51.00],
    [24.60, 50.78], [24.70, 50.55], [24.85, 50.35], [24.95, 50.10]];
  const GAL_16 = [[25.00, 49.85], [24.95, 49.60], [24.85, 49.35], [24.70, 49.15], [24.55, 48.95], [24.40, 48.70], [24.35, 48.40], [24.55, 48.05],
    [24.75, 47.85], [24.90, 47.72], [25.20, 47.45], BUKO_CORNER];
  // the Romanian front in Moldavia, 1917: the Carpathians to the Oituz pass, then Mărăști, Focșani, the Siret and the Danube delta
  const MOLDAVIA = join(roah(BUKO_CORNER, [26.424, 46.138]), [[26.55, 46.00], [26.80, 45.95], [27.05, 45.85], [27.20, 45.78], [27.35, 45.70], [27.50, 45.55],
    [27.75, 45.45], [27.95, 45.42], [28.10, 45.38], [28.30, 45.33], [28.55, 45.25], [28.80, 45.20], [29.10, 45.15], [29.40, 45.00], [29.65, 44.88]]);
  const MOLDAVIA_17 = join(roah(BUKO_CORNER, [26.424, 46.138]), [[26.55, 46.00], [26.75, 45.98], [26.95, 45.98], [27.10, 45.88], [27.22, 45.80], [27.35, 45.70]],
    MOLDAVIA.slice(MOLDAVIA.findIndex((p) => p[0] === 27.50)));
  // 1918: the line between the German-held lands and Soviet Russia, from Narva on the Gulf of Finland
  const NARVA_POLOTSK = [[28.10, 59.42], [27.95, 59.10], [27.55, 58.75], [27.70, 58.25], [28.20, 57.95], [28.45, 57.82], [28.35, 57.40], [28.20, 56.90],
    [28.25, 56.40], [28.55, 55.95], [28.95, 55.50]];
  const NW_ESTONIA = [[5, 59.65], [28.0, 59.65]];
  // Romanian Moldavia and Bessarabia, never occupied: after the Treaty of Bucharest a hole in the occupied lands
  const FREE_ROMANIA_LINE = join([[30.15, 46.15], [29.95, 46.40], [29.60, 46.85], [29.15, 47.25], [28.90, 47.60], [28.65, 47.90], [28.30, 48.15], [27.80, 48.45],
    [27.40, 48.50], [27.05, 48.55], [26.70, 48.55]], BESS, roah(TRI, BUKO_CORNER), MOLDAVIA_17.slice(1));
  const FREE_ROMANIA = join(FREE_ROMANIA_LINE, [[29.75, 45.20], [29.80, 45.60], [30.15, 46.15]]);

  // ---------------------------------------------------------------- snapshots
  const SNAP = [];
  const add = (date, label, line, note, opts) => SNAP.push(Object.assign({ date, label, line, note }, opts || {}));

  add("1914-08-01", "The border on the day Germany declares war on Russia", join(EP_EAST, EP_SOUTH, POSEN, ru([19.163, 50.242], TRI)),
    "This is the 1914 border between the Russian Empire and Germany and Austria-Hungary, not yet a battle line. Russian Poland juts west between East Prussia and Austrian Galicia.");
  add("1914-08-27", "Russia invades East Prussia; armies clash in Galicia", join(
    ru(COAST, [22.38, 55.12]), [[22.0, 55.03], [21.85, 55.06], [21.55, 54.98], [21.42, 54.80], [21.32, 54.60], [21.30, 54.45], [21.50, 54.32], [21.80, 54.15],
      [21.70, 54.00], [21.30, 53.90], [20.85, 53.86], [20.45, 53.75], [20.20, 53.58], [20.02, 53.42], [20.10, 53.25]],
    ru([20.248, 53.143], [21.861, 50.781]), [[21.85, 51.05], [22.20, 51.08], [22.55, 51.03], [22.95, 50.93], [23.40, 50.78], [23.80, 50.62]],
    ru([24.047, 50.528], [24.478, 50.541]), [[24.55, 50.25], [24.60, 49.95], [24.68, 49.70], [24.80, 49.45], [25.00, 49.15], [25.30, 48.90], [25.60, 48.70], [25.95, 48.52]],
    ru([26.149, 48.449], TRI)),
    "Two Russian armies have crossed into East Prussia and pushed back the Germans. In the south, Austro-Hungarian armies have marched north into Russian Poland, while Russian armies advance on Lemberg.");
  add("1914-09-03", "Tannenberg: a Russian army destroyed; Lemberg falls", join(
    ru(COAST, [22.38, 55.12]), [[22.0, 55.03], [21.85, 55.06], [21.55, 54.98], [21.42, 54.80], [21.32, 54.60], [21.30, 54.45], [21.50, 54.32], [21.80, 54.15],
      [22.0, 54.0], [22.28, 53.85]], ru([22.443, 53.705], [21.861, 50.781]),
    [[21.85, 51.08], [22.20, 51.12], [22.60, 51.05], [23.10, 50.95], [23.45, 50.70], [23.55, 50.45], [23.70, 50.25], [23.85, 50.00], [23.85, 49.80],
      [23.95, 49.55], [24.20, 49.30], [24.45, 49.10], [24.70, 48.85], [25.10, 48.55], [25.50, 48.30], [25.80, 48.12]], roah([26.096, 48.101], TRI)),
    "The German Eighth Army has surrounded and destroyed Samsonov's Second Army at Tannenberg; Rennenkampf's First Army still holds north-east East Prussia. In Galicia the Russians have taken Lemberg and Czernowitz.");
  add("1914-09-14", "Russia driven out of East Prussia; Austria-Hungary retreats to the San", join(
    ru(COAST, [21.861, 50.781]), [[22.00, 50.58], [22.25, 50.35], [22.45, 50.20], [22.65, 50.03], [22.82, 49.80], [22.75, 49.55], [22.85, 49.30], [23.30, 49.05],
      [23.80, 48.85], [24.30, 48.55], [24.80, 48.15], [25.25, 47.80], [25.60, 47.50]], roah([25.822, 47.315], TRI)),
    "After the First Battle of the Masurian Lakes the Russians are back across their border. In the south the Austro-Hungarian armies have lost the Battle of Galicia and are falling back behind the San, leaving the fortress of Przemyśl to be besieged.");
  add("1914-10-12", "The Germans advance on Warsaw; Przemyśl relieved", join(
    ru(COAST, [19.102, 53.062]), [[19.25, 52.85], [19.45, 52.62], [19.85, 52.45], [20.25, 52.38], [20.55, 52.30], [20.85, 52.15], [21.05, 51.95], [21.35, 51.75],
      [21.75, 51.58], [21.80, 51.25], [21.85, 51.00], [21.82, 50.78], [22.05, 50.55], [22.30, 50.35], [22.55, 50.15], [22.75, 49.95], [22.95, 49.75], [23.10, 49.55],
      [23.40, 49.40], [23.70, 49.20], [24.10, 48.90], [24.60, 48.55], [25.00, 48.15], [25.40, 47.80], [25.65, 47.45]], roah([25.76, 47.405], TRI)),
    "The German Ninth Army has marched across western Poland to within 12 km of Warsaw. Further south the Austro-Hungarians are back on the San and have relieved Przemyśl.");
  add("1914-11-08", "The Germans fall back; the Russians advance on Kraków", join(
    EP_EAST, EP_SOUTH, POSEN, [[19.60, 50.20], [19.85, 50.22], [20.15, 50.12], [20.25, 49.95], [20.45, 49.75], [20.70, 49.60], [21.05, 49.45], [21.55, 49.42],
      [22.10, 49.25], [22.80, 49.00], [23.30, 48.85], [23.90, 48.62], [24.40, 48.45], [24.90, 48.55], [25.40, 48.45], [25.80, 48.38], [26.05, 48.28]],
    roah([26.256, 48.19], TRI)),
    "The Russians have pushed the Germans back to their border and besieged Przemyśl again. Russian armies are approaching Kraków and the Carpathian passes into Hungary.");
  const WINTER_14 = [[19.30, 52.80], [19.60, 52.58], [20.10, 52.38], [20.20, 52.25], [20.15, 52.10], [20.22, 51.90], [20.27, 51.75], [20.30, 51.55],
    [20.45, 51.40], [20.45, 51.15], [20.40, 50.85], [20.55, 50.62], [20.62, 50.45], [20.72, 50.30], [20.88, 50.22], [20.88, 50.10], [20.90, 50.00],
    [20.95, 49.85], [21.05, 49.72], [21.15, 49.65], [21.45, 49.48], [21.70, 49.42], [22.10, 49.25], [22.55, 49.10], [22.85, 48.98], [23.30, 48.85],
    [23.80, 48.68], [24.30, 48.45]];
  add("1914-12-20", "Łódź and Limanowa: the front settles for the winter", join(
    ru(COAST, [22.57, 55.07]), [[22.40, 55.05], [22.10, 54.85], [21.95, 54.62], [22.00, 54.40], [21.95, 54.15], [22.05, 53.95], [22.10, 53.75], [22.00, 53.55]],
    ru([22.015, 53.532], [19.102, 53.062]), WINTER_14, [[24.80, 48.25], [25.20, 47.95], [25.50, 47.70]], roah([25.689, 47.399], TRI)),
    "After the Battle of Łódź the Russians have pulled back to the Bzura and Rawka rivers, 50 km west of Warsaw. The Austro-Hungarian victory at Limanowa has saved Kraków. Both sides dig trenches for the winter.");
  const MASURIA_15 = [[22.95, 55.05], [23.10, 54.85], [23.25, 54.60], [23.30, 54.35], [23.35, 54.10], [23.30, 53.85], [23.15, 53.70], [22.85, 53.62], [22.65, 53.50],
    [22.40, 53.35], [22.10, 53.22], [21.75, 53.15], [21.40, 53.10], [21.05, 53.05], [20.70, 53.05], [20.40, 53.10]];
  const DNIESTER_15 = [[24.80, 48.60], [25.20, 48.72], [25.60, 48.65], [26.00, 48.55]];
  add("1915-02-22", "The Winter Battle in Masuria; war in the Carpathian snow", join(
    EP_NORTH, MASURIA_15, ru([20.041, 53.176], [19.102, 53.062]), WINTER_14, DNIESTER_15, BESS),
    "The Germans have driven the Russians out of East Prussia for good and taken the Augustów forest. In the Carpathians, Austro-Hungarian attacks to relieve Przemyśl are failing in deep snow; they have retaken Czernowitz.");
  add("1915-03-22", "Przemyśl surrenders", join(EP_NORTH, MASURIA_15.slice(0, 10), [[22.20, 53.30], [22.0, 53.47]], ru([22.015, 53.532], [19.102, 53.062]), WINTER_14, DNIESTER_15, BESS),
    "After a 133-day siege the fortress of Przemyśl has surrendered with about 120,000 men. The Russians have pushed the Germans back from Przasnysz and hold the crest of the Carpathians.");
  const COURLAND_15 = [[21.10, 56.80], [21.60, 56.65], [22.20, 56.40], [22.80, 56.20], [23.20, 55.95], [23.10, 55.60], [23.05, 55.30], [22.95, 55.08]];
  add("1915-05-10", "Gorlice–Tarnów: the Russian front breaks", join(
    COURLAND_15, MASURIA_15.slice(1, 10), [[22.20, 53.30], [22.0, 53.47]], ru([22.015, 53.532], [19.102, 53.062]), WINTER_14.slice(0, 14),
    [[21.00, 50.33], [21.25, 50.33], [21.45, 50.28], [21.45, 50.05], [21.55, 49.85], [21.70, 49.60], [21.90, 49.40], [22.30, 49.20], [22.85, 48.98]], WINTER_14.slice(25), DNIESTER_15, BESS),
    "German and Austro-Hungarian armies broke through between Gorlice and Tarnów on 2 May. The Russians are falling back from the Carpathians. In the north, German troops have invaded Courland and taken the port of Libau.");
  add("1915-06-23", "Lemberg retaken", join(
    COURLAND_15, MASURIA_15.slice(1, 10), [[22.20, 53.30], [22.0, 53.47]], ru([22.015, 53.532], [19.102, 53.062]), WINTER_14.slice(0, 14), ru([20.79, 50.275], [21.861, 50.781]),
    [[22.05, 50.65], [22.40, 50.62], [22.85, 50.50], [23.25, 50.40], [23.55, 50.25], [23.95, 50.00], [24.15, 49.85], [24.35, 49.65], [24.55, 49.40], [24.70, 49.15],
      [24.90, 48.95], [25.30, 48.85], [25.70, 48.68], [26.05, 48.55]], BESS),
    "In seven weeks the Russians have lost almost all of Galicia, including Przemyśl (3 June) and Lemberg (22 June). Austro-Hungarian armies are now crossing into Russian Poland towards Lublin.");
  add("1915-08-05", "Warsaw falls", join(
    [[23.10, 56.98], [23.40, 56.75], [23.75, 56.62], [24.10, 56.50], [24.30, 56.30], [24.35, 56.00], [24.05, 55.60], [23.85, 55.30], [23.80, 55.00], [23.65, 54.80],
      [23.45, 54.55], [23.40, 54.20], [23.30, 53.90], [23.15, 53.70], [22.70, 53.52], [22.35, 53.30], [22.10, 53.10], [21.85, 52.85], [21.55, 52.60], [21.35, 52.40],
      [21.20, 52.22], [21.40, 52.00], [21.85, 51.75], [22.20, 51.55], [22.55, 51.40], [23.00, 51.30], [23.45, 51.20], [23.70, 51.00], [24.00, 50.80], [24.25, 50.55],
      [24.70, 50.35]], ru([25.175, 50.278], [25.214, 50.1]), [[25.05, 49.85], [24.95, 49.60], [24.95, 49.35], [25.05, 49.05], [25.25, 48.90], [25.70, 48.68], [26.05, 48.55]], BESS),
    "German armies attacking from East Prussia and from the south have squeezed the Russians out of the Polish salient. Warsaw falls on 5 August; only the fortress of Novogeorgievsk still holds out behind German lines.",
    { nw: NW_COURLAND });
  add("1915-09-01", "Kovno, Brest-Litovsk and Grodno fall", join(
    [[23.45, 56.97], [23.70, 56.85], [24.10, 56.75], [24.45, 56.72], [24.85, 56.65], [25.10, 56.58], [25.40, 56.30], [25.40, 55.95], [25.20, 55.60], [24.90, 55.30],
      [24.75, 55.05], [24.60, 54.75], [24.40, 54.40], [24.15, 54.05], [24.05, 53.70], [24.20, 53.40], [24.40, 53.10], [24.55, 52.80], [24.55, 52.45], [24.60, 52.20],
      [24.85, 51.95], [25.00, 51.65], [24.95, 51.35], [25.10, 51.05], [25.35, 50.78], [25.65, 50.50], [25.70, 50.25], [25.50, 50.05], [25.35, 49.85], [25.30, 49.60],
      [25.35, 49.35], [25.40, 49.10], [25.50, 48.85], [25.75, 48.68], [26.05, 48.55]], BESS),
    "The 'Great Retreat' goes on. The Russians have lost the fortresses of Kovno, Novogeorgievsk, Brest-Litovsk and Grodno, and with them all of Poland and most of Lithuania. In Courland the Germans have reached the Daugava.",
    { nw: NW_COURLAND });
  const STATIC_15 = join(NORTH_15, SOUTH_15);
  add("1915-10-15", "The Great Retreat ends", STATIC_15,
    "After losing Vilna in September the Russian armies have stopped the German advance. The front now runs almost straight for 1,000 km, from the Gulf of Riga to the Romanian border, and will move little until June 1916.",
    { nw: NW_COURLAND });
  add("1916-06-20", "The Brusilov Offensive: Lutsk and Czernowitz retaken", join(NORTH_15,
    [[25.45, 51.15], [25.15, 51.05], [25.00, 50.85], [24.95, 50.60], [25.05, 50.40], [25.25, 50.25], [25.40, 50.05], [25.45, 49.80], [25.42, 49.55], [25.35, 49.25],
      [25.25, 49.00], [25.00, 48.80], [24.90, 48.60], [25.00, 48.40], [25.20, 48.15], [25.40, 47.90], [25.45, 47.60], [25.40, 47.40]], roah(BUKO_CORNER, TRI)),
    "Brusilov's armies attacked on 4 June along 400 km of front and smashed the Austro-Hungarian lines. They have retaken Lutsk and overrun Bukovina, including Czernowitz.",
    { nw: NW_COURLAND });
  const TRANSYLVANIA_AUG = [[25.40, 47.10], [25.50, 46.80], [25.55, 46.45], [25.45, 46.15], [25.40, 45.85], [25.25, 45.75], [24.95, 45.70], [24.55, 45.68], [24.25, 45.70],
    [23.95, 45.62], [23.60, 45.55], [23.40, 45.42], [23.05, 45.33]];
  const BRUSILOV_END = join(NORTH_15.slice(0, -4), SOUTH_16_TOP, GAL_16);
  add("1916-08-31", "Brusilov's furthest advance; Romania invades Transylvania", join(BRUSILOV_END, TRANSYLVANIA_AUG, roah([22.777, 45.316], [22.485, 44.703]), IRON_GATES, robg([22.686, 44.241], [28.1, 43.37])),
    "The Brusilov Offensive has reached the Stokhid river and the Carpathians. Encouraged, Romania declared war on Austria-Hungary on 27 August, and its armies are pouring through the mountain passes into Transylvania.",
    { nw: NW_COURLAND });
  const DANUBE_E = [[26.50, 44.07], [26.95, 44.10], [27.27, 44.13], [27.60, 44.12], [27.85, 44.20], [27.94, 44.25]];
  add("1916-09-20", "Romania's high tide: Transylvania, but Dobruja invaded", join(BRUSILOV_END,
    [[25.30, 47.05], [25.15, 46.75], [25.05, 46.40], [24.85, 46.10], [24.60, 45.90], [24.30, 45.80], [24.00, 45.68], [23.65, 45.58], [23.40, 45.45], [23.05, 45.33]],
    roah([22.777, 45.316], [22.485, 44.703]), IRON_GATES, robg([22.686, 44.241], [26.306, 44.031]), DANUBE_E, [[28.20, 44.08], [28.45, 44.02], [28.62, 44.00]]),
    "Romanian armies have advanced up to 80 km into Transylvania. But Mackensen's Bulgarian, German and Ottoman army has stormed Turtucaia and Silistra on the Danube and invaded Dobruja from the south.",
    { nw: NW_COURLAND });
  add("1916-10-25", "Romania pushed back to its mountains; Constanța falls", join(BRUSILOV_END, roah(BUKO_CORNER, [22.485, 44.703]), IRON_GATES, robg([22.686, 44.241], [26.306, 44.031]),
    DANUBE_E, [[28.03, 44.34], [28.25, 44.40], [28.50, 44.42], [28.68, 44.40]]),
    "Falkenhayn's Ninth Army has driven the Romanians out of Transylvania and is attacking the mountain passes. In Dobruja, Mackensen has taken the port of Constanța and the great Danube bridge at Cernavodă.",
    { nw: NW_COURLAND });
  add("1916-12-07", "Bucharest falls", join(BRUSILOV_END, roah(BUKO_CORNER, [26.433, 45.663]),
    [[26.45, 45.40], [26.55, 45.10], [26.62, 44.80], [26.80, 44.55], [27.05, 44.35], [27.40, 44.30], [27.75, 44.55], [27.95, 44.70], [28.10, 44.72], [28.45, 44.75], [28.75, 44.72]]),
    "Central Powers armies crossed the mountains and the Danube and took Bucharest on 6 December. The Romanian government has fled to Iași in Moldavia; Russian troops are hurrying south to help.",
    { nw: NW_COURLAND });
  const STATIC_17 = join(BRUSILOV_END, MOLDAVIA.slice(1));
  add("1917-01-20", "The Siret line: Romania holds on in Moldavia", STATIC_17,
    "Two-thirds of Romania, including the capital and the oil fields, is occupied. Romanian and Russian armies now hold a line from the Carpathians along the Siret river to the Danube delta.",
    { nw: NW_COURLAND });
  add("1917-07-12", "The Kerensky Offensive", join(NORTH_15.slice(0, -4), SOUTH_16_TOP, [[25.00, 49.85], [24.95, 49.60], [24.85, 49.35], [24.60, 49.20], [24.35, 49.10],
    [24.20, 49.00], [24.15, 48.80], [24.30, 48.55], [24.35, 48.40]], GAL_16.slice(7), MOLDAVIA.slice(1)),
    "Russia's new government ordered one more offensive. In Galicia, General Kornilov's army broke through and took Halicz and Kalusz, but many units then refused to go on fighting.",
    { nw: NW_COURLAND });
  const ZBRUCH_17 = join([[25.15, 50.00], [25.55, 49.85], [25.75, 49.62], [25.90, 49.35], [26.05, 49.10], [26.17, 48.974]], ru([26.17, 48.974], TRI), roah(TRI, BUKO_CORNER));
  add("1917-08-05", "German counter-attack: the Russians flee from Galicia", join(NORTH_15.slice(0, -4), SOUTH_16_TOP, ZBRUCH_17, MOLDAVIA_17.slice(1)),
    "A German counter-attack from 19 July sent the Russians fleeing back almost to their border; Tarnopol and Czernowitz have been lost. In Romania the Romanian army has won the Battle of Mărăști.",
    { nw: NW_COURLAND });
  add("1917-09-08", "Riga falls; Romania holds at Mărășești", join(NORTH_17.slice(0, -4), SOUTH_16_TOP, ZBRUCH_17, MOLDAVIA_17.slice(1)),
    "Using new artillery and infiltration tactics, the German Eighth Army crossed the Daugava and took Riga on 3 September. In Moldavia the Romanians have stopped Mackensen's offensive at Mărășești.",
    { nw: NW_RIGA });
  add("1917-10-20", "Operation Albion: the Baltic islands taken", join(NORTH_17.slice(0, -4), SOUTH_16_TOP, ZBRUCH_17, MOLDAVIA_17.slice(1)),
    "German troops landed on the island of Ösel on 12 October and took the islands at the mouth of the Gulf of Riga, threatening the sea route to Petrograd.",
    { nw: NW_ISLANDS });
  add("1917-12-15", "Armistice: the fighting stops", join(NORTH_17.slice(0, -4), SOUTH_16_TOP, ZBRUCH_17, MOLDAVIA_17.slice(1)),
    "After seizing power in November, the Bolsheviks asked for peace. Romania signed an armistice at Focșani on 9 December; Russia signed one at Brest-Litovsk on 15 December. The armies stay where they are.",
    { nw: NW_ISLANDS });
  add("1918-03-03", "Operation Faustschlag and the Treaty of Brest-Litovsk", join(NARVA_POLOTSK,
    [[29.10, 55.00], [28.90, 54.60], [28.75, 54.20], [29.00, 53.80], [29.40, 53.30], [29.80, 52.90], [30.30, 52.40], [30.70, 51.90], [30.80, 51.30], [30.75, 50.70],
      [30.70, 50.45], [30.40, 50.00], [29.90, 49.60], [29.30, 49.20], [28.70, 48.85], [28.20, 48.60], [27.80, 48.45], [27.40, 48.50], [27.05, 48.55], [26.70, 48.55]],
    BESS, roah(TRI, BUKO_CORNER), MOLDAVIA_17.slice(1)),
    "When peace talks stalled, German armies advanced up to 250 km in eleven days against almost no resistance, taking Estonia, Livonia, Minsk and Kiev. Lenin's government gave in and signed the Treaty of Brest-Litovsk on 3 March.",
    { nw: NW_ESTONIA });
  const AZOV_SW = [[38.6, 46.7], [37.4, 45.9], [36.6, 45.35], [36.6, 39]];   // through the Sea of Azov and the Kerch Strait
  const EMPIRE_18 = join(NARVA_POLOTSK, [[29.60, 55.00], [30.10, 54.60], [30.50, 54.40], [30.55, 54.00], [30.60, 53.50], [30.90, 53.00], [31.60, 52.70], [32.40, 52.55],
    [33.20, 52.30], [33.80, 51.85], [34.40, 51.40], [35.20, 51.05], [35.90, 50.80], [36.60, 50.55], [37.40, 50.35], [38.10, 50.15], [38.60, 49.70], [39.10, 49.10],
    [39.80, 48.50], [40.10, 47.90], [39.95, 47.40], [39.75, 47.25], [39.40, 47.10]]);
  add("1918-05-10", "Germany's empire in the east at its largest", EMPIRE_18,
    "German and Austro-Hungarian troops occupy the Baltic lands, Belarus and all of Ukraine, including Crimea and Rostov-on-Don. Romania made peace on 7 May; its unoccupied north-east (Moldavia and Bessarabia) is shown without hatching.",
    { nw: NW_ESTONIA, sw: AZOV_SW, holes: [FREE_ROMANIA], extra: [FREE_ROMANIA_LINE] });
  add("1918-11-11", "The Armistice: Germany must give up its eastern conquests", EMPIRE_18,
    "The Armistice in the west cancels the treaties of Brest-Litovsk and Bucharest. German troops begin to leave the east, and Poland, Lithuania, Latvia, Estonia and Ukraine fight to secure their independence.",
    { nw: NW_ESTONIA, sw: AZOV_SW, holes: [FREE_ROMANIA], extra: [FREE_ROMANIA_LINE] });

  // Romania counts as being in the war (its land can be occupied) from 27 August 1916
  SNAP.forEach((s) => { s.ro = s.date >= "1916-08-27"; });
  window.EF_FRONTS = SNAP;
})();
