#!/usr/bin/env node
// =====================================================================
//  Builds wwii-timeline/data-base.js from the events in the three WWII
//  map apps (europe-war-map, mediterranean-war-map, pacific-war-map),
//  so the timeline and the maps tell the same story with the same dates.
//
//  Run from the repo root after changing any of those events files:
//      node wwii-timeline/tools/build-base-data.mjs
//
//  Each event gets: a theater (pac | eur | med), a category (pol | mil | oth),
//  a military type (land | sea | air | amph) and, for "other" events, a subtype.
//  Events that appear in more than one map are kept once, in one theater.
//  Extra events written only for the timeline are in data-*.js next to this.
// =====================================================================
import vm from "node:vm";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
const w = {};
const ctx = { window: w };
for (const f of ["europe-war-map/events.js", "europe-war-map/events-sea-air.js", "europe-war-map/events-east.js",
  "europe-war-map/events-west.js", "mediterranean-war-map/events.js", "pacific-war-map/events.js"]) {
  vm.runInNewContext(readFileSync(join(ROOT, f), "utf8"), ctx);
}

// --- Which theater gets an event the Europe and Mediterranean maps share ---
// Europe-map events dropped because the Mediterranean timeline has them (same or better entry).
const EU_SKIP = new Set(["italywar", "famine", "thessaloniki", "casablanca", "mussolinifall", "salo", "cobelligerent",
  "marzabotto", "mussolinidies", "italysurrender", "turkeywar", "belgrade", "dragoon", "ploiesti43"]);
// Europe-map events in the Mediterranean campaigns (med, italy) that the Mediterranean map lacks: keep them, in med.
const EU_TO_MED = new Set(["malta", "ardeatine"]);
// The Europe map's "armistice" id is France 1940 (kept); the Mediterranean map's is Italy 1943 (kept).
// Mediterranean-map events dropped because the European timeline has them.
const MED_SKIP = new Set(["warbegins", "vichy", "hendaye", "tehran", "dday", "paris", "strasbourg"]);

// --- Categories -------------------------------------------------------------
// Default: type "pol" = political, anything else = military. These override it.
const HOLO = "Holocaust, war crimes & atrocities";
const CIV = "Civilians & home front";
const SCI = "Science, technology & intelligence";
const RES = "Resistance & occupation";
const CUL = "Culture & society";
const OTHER = {
  // Europe map
  katyn: HOLO, auschwitz: HOLO, ghetto: HOLO, baltdeport: HOLO, babiyar: HOLO, wannsee: HOLO, lidice: HOLO,
  velodhiv: HOLO, treblinka: HOLO, hungarianjews: HOLO, tatars: HOLO, oradour: HOLO, majdanek: HOLO,
  annefrank: HOLO, auschwitzlib: HOLO, buchenwald: HOLO, belsen: HOLO, dachau: HOLO, malmedy: HOLO, ardeatine: HOLO,
  whiterose: RES, danishjews: RES,
  famine: CIV, roadoflife: CIV, hungerwinter: CIV,
  enigma: SCI, buttreport: SCI,
  symphony: CUL,
  // Mediterranean map
  thessaloniki: HOLO, farhud: HOLO, marzabotto: HOLO, cephalonia: HOLO,
  georgecross: CIV,
};
const POLITICAL_OVERRIDE = new Set(["rostov42"]); // Stalin's "Not One Step Back" order
const MILITARY_OVERRIDE = new Set(["fortitude", "mincemeat", "railwar", "vemork", "elbrus", "harris", "bombingend", "kreipe"]);

// The Pacific map has no type field; set it here.
const PAC_TYPE = {
  pearl: "air", guam41: "amph", wake41: "amph", hongkong: "land", malaya: "amph", pow: "sea", philinv: "amph",
  rabaul42: "amph", burma42: "land", singapore: "land", darwin: "air", javasea: "sea", bataan: "land", corregidor: "amph",
  doolittle: "air", coralsea: "sea", midway: "sea", aleut42: "amph", attu: "amph", kiska: "amph", guadalcanal: "amph",
  savo: "sea", yamamoto: "air", newgeorgia: "amph", bougainville: "amph", rabaul43: "air", kokoda: "land",
  milnebay: "amph", buna: "land", bismarck: "sea", lae: "amph", capeglou: "amph", admiralty: "amph", hollandia: "amph",
  biak: "amph", morotai: "amph", tarawa: "amph", kwajalein: "amph", truk: "air", eniwetok: "amph", saipan: "amph",
  philsea: "sea", guam44: "amph", tinian: "amph", peleliu: "amph", leyte: "amph", leytegulf: "sea", mindoro: "amph",
  luzon: "amph", manila: "land", iwojima: "amph", tokyo45: "air", okinawa: "amph", yamato: "sea", hiroshima: "air",
  manchuria: "land", nagasaki: "air", surrender: "pol",
};
const PAC_POL = new Set(["surrender"]);

// Turning points and other events most textbooks single out.
const MAJOR = new Set([
  "eur:pact", "eur:westerplatte", "eur:warbegins", "eur:churchill", "eur:fallgelb", "eur:dunkirk", "eur:armistice", "eur:bob",
  "eur:blitzbegins", "eur:barbarossa", "eur:moscowcounter", "eur:decwarus", "eur:wannsee", "eur:stalingrad", "eur:uranus",
  "eur:kursk", "eur:tehran", "eur:omaha", "eur:bagration", "eur:july20", "eur:paris44", "eur:bulge", "eur:auschwitzlib",
  "eur:yalta", "eur:dresden", "eur:berlin", "eur:hitlerdeath", "eur:veday", "eur:leningradsiege", "eur:blackmay",
  "eur:marketgarden", "eur:warsawrising", "eur:ghettorising", "eur:auschwitz", "eur:remagen", "eur:torgau", "eur:enigma",
  "med:italywar", "med:compass", "med:rommelarrives", "med:crete", "med:tobruksiege", "med:alamein2", "med:torchcasa",
  "med:kasserine", "med:capbon", "med:casablanca", "med:husky", "med:mussolinifall", "med:armistice", "med:salerno",
  "med:cassino", "med:anzio", "med:rome", "med:dragoon", "med:pedestal", "med:mussolinidies", "med:italysurrender", "med:malta",
  "pac:pearl", "pac:singapore", "pac:bataan", "pac:doolittle", "pac:coralsea", "pac:midway", "pac:guadalcanal",
  "pac:tarawa", "pac:saipan", "pac:philsea", "pac:leytegulf", "pac:iwojima", "pac:tokyo45", "pac:okinawa",
  "pac:hiroshima", "pac:manchuria", "pac:nagasaki", "pac:surrender", "pac:leyte",
]);

function convert(e, th, src) {
  const type = th === "pac" ? PAC_TYPE[e.id] || "land" : e.type;
  let cat = type === "pol" ? "pol" : "mil";
  let sub = "";
  if (OTHER[e.id]) { cat = "oth"; sub = OTHER[e.id]; }
  else if (POLITICAL_OVERRIDE.has(e.id)) cat = "pol";
  else if (MILITARY_OVERRIDE.has(e.id)) cat = "mil";
  if (th === "pac" && PAC_POL.has(e.id)) cat = "pol";
  if (e.campaign === "holo" && cat === "mil") sub = RES; // ghetto and national uprisings
  const id = `${th}:${e.id}`;
  const o = { id, th, start: e.start };
  if (e.end && e.end !== e.start) o.end = e.end;
  o.cat = cat;
  if (cat === "mil" && type !== "pol") o.type = type;
  if (sub) o.sub = sub;
  o.name = e.name;
  o.desc = e.desc;
  for (const k of ["result", "who", "why", "losses"]) if (e[k]) o[k] = e[k];
  if (MAJOR.has(id)) o.major = true;
  o.map = src;
  return o;
}

const out = [];
for (const e of w.EU_EVENTS) {
  if (EU_TO_MED.has(e.id)) { out.push(convert(e, "med", "europe-war-map")); continue; }
  if (EU_SKIP.has(e.id) || e.campaign === "med" || e.campaign === "italy") continue;
  out.push(convert(e, "eur", "europe-war-map"));
}
for (const e of w.MED_EVENTS) {
  if (MED_SKIP.has(e.id)) continue;
  out.push(convert(e, "med", "mediterranean-war-map"));
}
for (const e of w.PACIFIC_EVENTS) out.push(convert(e, "pac", "pacific-war-map"));

// Sanity checks
const seen = new Set();
for (const o of out) {
  if (seen.has(o.id)) throw new Error("duplicate id " + o.id);
  seen.add(o.id);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.start) || (o.end && !/^\d{4}-\d{2}-\d{2}$/.test(o.end))) throw new Error("bad date " + o.id);
}
for (const id of MAJOR) if (!seen.has(id)) throw new Error("MAJOR lists unknown event " + id);

out.sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
const header = `// GENERATED by wwii-timeline/tools/build-base-data.mjs from the three WWII map apps. Do not edit by hand:
// change the map's events file and re-run the script. Extra timeline-only events are in data-*.js.
`;
writeFileSync(join(ROOT, "wwii-timeline", "data-base.js"),
  header + "window.WWII_EVENTS = (window.WWII_EVENTS || []).concat([\n" + out.map(o => "  " + JSON.stringify(o)).join(",\n") + "\n]);\n");
const by = {};
for (const o of out) by[o.th + " " + o.cat] = (by[o.th + " " + o.cat] || 0) + 1;
console.log(`Wrote ${out.length} events`, by);
