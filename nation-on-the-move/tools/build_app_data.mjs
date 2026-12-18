// Builds nation-on-the-move/map.js (state shapes) and data.js (numbers) from:
//   - out.json made by build_data.py (census + immigration tables)
//   - us-atlas 3 states-10m.json (U.S. Census Bureau cartographic boundaries, public domain)
// Only needed to rebuild. Not used by the website itself.
//   npm i us-atlas@3 topojson-client d3-geo
//   node build_app_data.mjs out.json <node_modules folder> ..
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
const [RAW, NM0, OUTDIR] = process.argv.slice(2);
const NM = resolve(NM0);
const require = createRequire(NM + "/x.js");
const topo = require("topojson-client");
const d3 = require("d3-geo");
const simp = require("topojson-simplify");
const raw = JSON.parse(readFileSync(RAW, "utf8"));
let us = JSON.parse(readFileSync(NM + "/us-atlas/states-10m.json", "utf8"));
// Drop detail smaller than the map can show (corners smaller than about a pixel at this scale (area in square degrees))
us = simp.simplify(simp.presimplify(us), 0.002);
const YEARS = [1850, 1860, 1870, 1880, 1890, 1900, 1910, 1920];

// abbr, name, Census region, year admitted
const STATES = `AL Alabama S 1819|AK Alaska W 1959|AZ Arizona W 1912|AR Arkansas S 1836|CA California W 1850|CO Colorado W 1876|CT Connecticut NE 1788|DE Delaware S 1787|DC District_of_Columbia S 0|FL Florida S 1845|GA Georgia S 1788|HI Hawaii W 1959|ID Idaho W 1890|IL Illinois MW 1818|IN Indiana MW 1816|IA Iowa MW 1846|KS Kansas MW 1861|KY Kentucky S 1792|LA Louisiana S 1812|ME Maine NE 1820|MD Maryland S 1788|MA Massachusetts NE 1788|MI Michigan MW 1837|MN Minnesota MW 1858|MS Mississippi S 1817|MO Missouri MW 1821|MT Montana W 1889|NE Nebraska MW 1867|NV Nevada W 1864|NH New_Hampshire NE 1788|NJ New_Jersey NE 1787|NM New_Mexico W 1912|NY New_York NE 1788|NC North_Carolina S 1789|ND North_Dakota MW 1889|OH Ohio MW 1803|OK Oklahoma S 1907|OR Oregon W 1859|PA Pennsylvania NE 1787|RI Rhode_Island NE 1790|SC South_Carolina S 1788|SD South_Dakota MW 1889|TN Tennessee S 1796|TX Texas S 1845|UT Utah W 1896|VT Vermont NE 1791|VA Virginia S 1788|WA Washington W 1889|WV West_Virginia S 1863|WI Wisconsin MW 1848|WY Wyoming W 1890`
  .split("|").map((s) => { const [a, n, r, y] = s.split(" "); return { abbr: a, name: n.replace(/_/g, " "), region: r, admitted: +y }; });

// ---------- map ----------
const proj = d3.geoAlbersUsa().scale(1300).translate([487.5, 305]);
const path = d3.geoPath(proj);
const feats = topo.feature(us, us.objects.states).features;
const R_MI = 3958.8;
const round = (s) => s.replace(/(\d+\.\d)\d+/g, "$1");
const shapes = {};
for (const f of feats) {
  const st = STATES.find((s) => s.name === f.properties.name);
  if (!st) continue;
  const c = path.centroid(f);
  shapes[st.abbr] = { d: round(path(f)), c: [Math.round(c[0] * 10) / 10, Math.round(c[1] * 10) / 10], area: Math.round(d3.geoArea(f) * R_MI * R_MI) };
}
const nation = topo.mesh(us, us.objects.states, (a, b) => a === b);
const P = (lon, lat) => { const p = proj([lon, lat]); return p ? [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10] : null; };

// ---------- cities (lat, lon) ----------
const COORDS = {
  "New York|New York": [40.71, -74.01], "Baltimore|Maryland": [39.29, -76.61], "Boston|Massachusetts": [42.36, -71.06],
  "Philadelphia|Pennsylvania": [39.95, -75.17], "New Orleans|Louisiana": [29.95, -90.07], "Cincinnati|Ohio": [39.10, -84.51],
  "Brooklyn|New York": [40.68, -73.94], "St. Louis|Missouri": [38.63, -90.20], "Spring Garden|Pennsylvania": [39.965, -75.16],
  "Albany|New York": [42.65, -73.76], "Northern Liberties|Pennsylvania": [39.96, -75.14], "Kensington|Pennsylvania": [39.985, -75.13],
  "Pittsburgh|Pennsylvania": [40.44, -80.00], "Louisville|Kentucky": [38.25, -85.76], "Charleston|South Carolina": [32.78, -79.93],
  "Buffalo|New York": [42.89, -78.88], "Providence|Rhode Island": [41.82, -71.41], "Washington|District of Columbia": [38.90, -77.04],
  "Newark|New Jersey": [40.74, -74.17], "Southwark|Pennsylvania": [39.93, -75.15], "Rochester|New York": [43.16, -77.61],
  "Lowell|Massachusetts": [42.64, -71.32], "Williamsburgh|New York": [40.71, -73.96], "Chicago|Illinois": [41.88, -87.63],
  "Troy|New York": [42.73, -73.69], "Richmond|Virginia": [37.54, -77.44], "Moyamensing|Pennsylvania": [39.925, -75.165],
  "Syracuse|New York": [43.05, -76.15], "Allegheny|Pennsylvania": [40.455, -80.01], "Detroit|Michigan": [42.33, -83.05],
  "Portland|Maine": [43.66, -70.26], "Mobile|Alabama": [30.69, -88.04], "New Haven|Connecticut": [41.31, -72.92],
  "Salem|Massachusetts": [42.52, -70.90], "Milwaukee|Wisconsin": [43.04, -87.91], "Roxbury|Massachusetts": [42.33, -71.09],
  "Columbus|Ohio": [39.96, -83.00], "Utica|New York": [43.10, -75.23], "Charlestown|Massachusetts": [42.38, -71.06],
  "Worcester|Massachusetts": [42.26, -71.80], "Cleveland|Ohio": [41.50, -81.69], "New Bedford|Massachusetts": [41.64, -70.93],
  "Reading|Pennsylvania": [40.34, -75.93], "Savannah|Georgia": [32.08, -81.09], "Cambridge|Massachusetts": [42.37, -71.11],
  "Bangor|Maine": [44.80, -68.77], "Norfolk|Virginia": [36.85, -76.29], "Lynn|Massachusetts": [42.47, -70.95],
  "Lafayette|Louisiana": [29.93, -90.08], "Petersburg|Virginia": [37.23, -77.40], "San Francisco|California": [37.77, -122.42],
  "Jersey City|New Jersey": [40.73, -74.08], "Hartford|Connecticut": [41.76, -72.69], "Memphis|Tennessee": [35.15, -90.05],
  "Wilmington|Delaware": [39.74, -75.55], "Manchester|New Hampshire": [42.99, -71.46], "Dayton|Ohio": [39.76, -84.19],
  "Paterson|New Jersey": [40.92, -74.17], "Indianapolis|Indiana": [39.77, -86.16], "Scranton|Pennsylvania": [41.41, -75.66],
  "Kansas City|Missouri": [39.10, -94.58], "Toledo|Ohio": [41.65, -83.54], "Lawrence|Massachusetts": [42.71, -71.16],
  "Fall River|Massachusetts": [41.70, -71.16], "Minneapolis|Minnesota": [44.98, -93.27], "Nashville|Tennessee": [36.16, -86.78],
  "Camden|New Jersey": [39.93, -75.12], "Saint Paul|Minnesota": [44.95, -93.09], "Atlanta|Georgia": [33.75, -84.39],
  "Denver|Colorado": [39.74, -104.99], "Omaha|Nebraska": [41.26, -95.94], "Grand Rapids|Michigan": [42.96, -85.67],
  "Trenton|New Jersey": [40.22, -74.76], "St. Joseph|Missouri": [39.77, -94.85], "Los Angeles|California": [34.05, -118.24],
  "Portland|Oregon": [45.52, -122.68], "Seattle|Washington": [47.61, -122.33], "Oakland|California": [37.80, -122.27],
  "Birmingham|Alabama": [33.52, -86.80], "Spokane|Washington": [47.66, -117.43], "Bridgeport|Connecticut": [41.19, -73.20],
  "Akron|Ohio": [41.08, -81.52], "San Antonio|Texas": [29.42, -98.49], "Dallas|Texas": [32.78, -96.80],
  "Houston|Texas": [29.76, -95.37], "Youngstown|Ohio": [41.10, -80.65],
};
const cityIndex = {}; const cities = [];
for (const y of YEARS) {
  for (const [rank, name, state, n] of raw.cities[y]) {
    const key = `${name}|${state}`;
    if (!COORDS[key]) continue;          // only cities that were ever in the top 50 are mapped
    if (!(key in cityIndex)) {
      const st = STATES.find((s) => s.name === state);
      cityIndex[key] = cities.length;
      cities.push({ name, st: st.abbr, xy: P(COORDS[key][1], COORDS[key][0]), pop: {}, rank: {} });
    }
    const c = cities[cityIndex[key]];
    c.pop[y] = n; c.rank[y] = rank;
  }
}
const missing = Object.keys(COORDS).filter((k) => !(k in cityIndex));
if (missing.length) console.log("unused coords", missing);
// Number of cities over 100,000 / 25,000 people at each census (from the full top-100 lists)
const cityCounts = {};
for (const y of YEARS) {
  const l = raw.cities[y];
  cityCounts[y] = { over100k: l.filter((c) => c[3] >= 100000).length, over250k: l.filter((c) => c[3] >= 250000).length,
    over500k: l.filter((c) => c[3] >= 500000).length, over1m: l.filter((c) => c[3] >= 1000000).length };
}

// ---------- states ----------
const nm = (n) => (n === "Georgia" ? "Georgia" : n);
const states = {};
for (const s of STATES) {
  const pop = raw.pop[s.name] || raw.pop[nm(s.name)];
  if (!pop) { console.log("no pop", s.name); continue; }
  const fb = raw.fbPct[s.name] || {}, ur = raw.urban[s.name] || {}, en = raw.enslaved[s.name] || {};
  states[s.abbr] = {
    name: s.name, region: s.region, admitted: s.admitted,
    pop: YEARS.map((y) => pop[y] ?? null),
    pop1840: pop[1840] ?? null,
    urban: YEARS.map((y) => (ur[y] == null ? null : ur[y])),
    fb: YEARS.map((y) => (fb[y] == null ? null : fb[y])),
    enslaved: [en[1850] ?? 0, en[1860] ?? 0],
  };
}
for (const s of Object.values(states)) if (!s.urban.some((v) => v != null)) console.log("no urban", s.name);
for (const s of Object.values(states)) if (!s.fb.some((v) => v != null)) console.log("no fb", s.name);
const regionUrban = {};
for (const [k, n] of [["US", "United States"], ["NE", "Northeast"], ["MW", "Midwest"], ["S", "South"], ["W", "West"]])
  regionUrban[k] = [1790, 1800, 1810, 1820, 1830, 1840, ...YEARS].map((y) => raw.urban[n][y] ?? null);
const usFbPct = YEARS.map((y) => raw.fbPct["United States"][y]);

// ---------- foreign-born population by country of birth (census) ----------
const S = raw.stockRaw;
const g = (k, y) => { const v = S[k] && S[k][y]; return v == null ? 0 : v; };
const stock = {};
const STOCK_DEF = {
  ireland: (y) => g("Ireland", y),
  britain: (y) => g("Great Britain (total)", y),
  germany: (y) => g("Germany", y),
  scandinavia: (y) => g("Scandinavia", y),
  othernw: (y) => g("Northern and Western Europe", y) - g("Ireland", y) - g("Great Britain (total)", y) - g("Germany", y) - g("Scandinavia", y) - g("Austria", y),
  italy: (y) => g("Italy", y),
  austria: (y) => g("Austria", y) + g("Hungary", y) + g("Czechoslovakia (former)", y),
  russia: (y) => g("Soviet Union (former, total)", y) + g("Poland", y) + g("Lithuania", y),
  greece: (y) => g("Greece", y),
  otherse: (y) => g("Southern and Eastern Europe", y) + g("Europe n.e.c.", y) - g("Italy", y) - g("Hungary", y) - g("Czechoslovakia (former)", y) - g("Soviet Union (former, total)", y) - g("Poland", y) - g("Lithuania", y) - g("Greece", y),
  china: (y) => g("China", y),
  japan: (y) => g("Japan", y),
  otherasia: (y) => g("Asia", y) - g("China", y) - g("Japan", y),
  canada: (y) => g("Canada", y),
  mexico: (y) => g("Mexico", y),
  caribbean: (y) => g("Caribbean", y),
  otheram: (y) => g("Latin America", y) - g("Mexico", y) - g("Caribbean", y) + g("Northern America", y) - g("Canada", y),
  other: (y) => g("Africa", y) + g("Oceania", y) + g("Region or country not reported", y),
};
for (const [k, f] of Object.entries(STOCK_DEF)) stock[k] = YEARS.map(f);
const stockTotal = YEARS.map((y) => g("Total", y));
YEARS.forEach((y, i) => {
  const sum = Object.values(stock).reduce((a, v) => a + v[i], 0);
  const diff = stockTotal[i] - sum;
  if (Math.abs(diff) > 0) { stock.other[i] += diff; }
});

// ---------- arrivals by decade (country of last residence) ----------
const MAP = [
  [/^(25px )?Germany$|German Confederation|German Empire|Weimar/, "germany"],
  [/^(Sweden|Norway|Denmark|Finland)$|Sweden and Norway/, "scandinavia"],
  [/France|July Monarchy|French|Netherlands|Belgium|Switzerland|Luxembourg/, "othernw"],
  [/Italy|Two Sicilies/, "italy"],
  [/Austria|Hungary|Czechoslovak/, "austria"],
  [/Russia|Duchy of Warsaw|Polish|Soviet/, "russia"],
  [/Greece/, "greece"],
  [/Portugal|Ditadura|Spain|Restoration \(Spain\)|Romania|Bulgaria|Yugoslavia|Ottoman Empire|^Turkey$|Other Europe/, "otherse"],
  [/China|Qing/, "china"],
  [/Japan/, "japan"],
  [/India|British Raj|Persia|Iran|Syria|Philippine|Other Asia|^Asia$/, "otherasia"],
  [/Canada/, "canada"],
  [/Mexic|Porfiriato|Restored Republic/, "mexico"],
  [/Cuba|Caribbean|Jamaica|Haiti/, "caribbean"],
  [/America|Brazil|Argentina|Chile|Peru|Colombia|Venezuela|Guiana|Honduras|Belize|Ecuador|Uruguay|Paraguay|Bolivia|Guatemala|Salvador|Costa Rica|Nicaragua/, "otheram"],
];
const decades = {}; const KEYS = Object.keys(STOCK_DEF);
for (const k of KEYS) decades[k] = [];
const decadeTotal = [];
const DEC = Object.keys(raw.decadesRaw).map(Number);
DEC.forEach((d, i) => {
  for (const k of KEYS) decades[k][i] = 0;
  let total = 0, sum = 0;
  for (const [name, v, split] of raw.decadesRaw[d]) {
    if (name === "Total") { total = v; continue; }
    sum += v;
    if (/^United Kingdom( of Great Britain and Ireland)?$|Irish Free State/.test(name)) {
      if (name === "Irish Free State") { decades.ireland[i] += v; continue; }
      const ire = split && split.find((s) => /Ireland/.test(s[1]));
      if (ire) { decades.ireland[i] += ire[0]; decades.britain[i] += v - ire[0]; }
      else decades.britain[i] += v;      // 1920s: Ireland listed separately as the Irish Free State
      continue;
    }
    const m = MAP.find(([re]) => re.test(name));
    if (!m) { decades.other[i] += v; continue; }
    // The Ottoman Egypt / Khedivate rows are in Africa
    if (/Egypt/.test(name)) { decades.other[i] += v; continue; }
    decades[m[1]][i] += v;
  }
  // Use the official decade total; any difference between it and the listed rows goes to "other"
  decades.other[i] += total - sum;
  if (decades.other[i] < 0) { console.log("negative other", d, decades.other[i]); }
  decadeTotal.push(total);
});

const out = {
  years: YEARS, decades: DEC, states, regionUrban, usFbPct,
  usPop: YEARS.map((y) => raw.pop["United States"]?.[y] ?? null),
  cities, cityCounts, stock, stockTotal, arrivals: decades, arrivalsTotal: decadeTotal,
  annual: raw.annual,
  centers: raw.centers.map((c) => ({ ...c, xy: P(c.lon, c.lat) })),
};
const map = { w: 975, h: 610, shapes, nation: round(path(nation)) };
const P2 = {};
for (const [k, lon, lat] of [["nyc", -74.04, 40.70], ["boston", -71.05, 42.35], ["philly", -75.14, 39.95], ["baltimore", -76.58, 39.27],
  ["neworleans", -90.06, 29.95], ["galveston", -94.80, 29.30], ["sf", -122.43, 37.86], ["seattle", -122.34, 47.6], ["elpaso", -106.49, 31.76],
  ["detroit", -83.05, 42.33], ["keywest", -81.78, 24.56], ["tampa", -82.46, 27.95], ["vermont", -73.2, 45.0]]) P2[k] = P(lon, lat);
map.points = P2;
const head = "// Generated by tools/build_app_data.mjs. U.S. Census Bureau and DHS figures; see tools/build_data.py for sources.\n";
writeFileSync(OUTDIR + "/data.js", head + "window.NOM_DATA = " + JSON.stringify(out) + ";\n");
writeFileSync(OUTDIR + "/map.js", "// Generated by tools/build_app_data.mjs from us-atlas 3 (U.S. Census Bureau cartographic boundaries, public domain).\n// Albers equal-area projection (d3.geoAlbersUsa, scale 1300) with Alaska and Hawaii moved and resized.\nwindow.NOM_MAP = " + JSON.stringify(map) + ";\n");
console.log("cities", cities.length, "states", Object.keys(states).length, "shapes", Object.keys(shapes).length);
console.log("arrivals", DEC.map((d, i) => d + ":" + KEYS.map((k) => k + "=" + decades[k][i]).join(",")).join("\n"));
console.log("stock 1910", KEYS.map((k) => k + "=" + stock[k][6]).join(","));
