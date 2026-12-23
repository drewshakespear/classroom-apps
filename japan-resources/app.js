/* Japan's Resource Problem: map, resource buttons, info panel and two charts.
   Everything runs in the browser. Nothing is saved or sent. */
(function () {
  "use strict";
  const D = window.JR_DATA, M = window.JR_MAP;
  const $ = (id) => document.getElementById(id);
  const SVG = "http://www.w3.org/2000/svg";
  const SIDES = {
    jp: "Japan", emp: "Controlled by Japan", west: "Western powers and their colonies", ind: "Other independent countries",
  };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs, parent) {
    const e = document.createElementNS(SVG, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  }

  // ---------- Map ----------
  const map = $("map"), tip = $("tip"), panel = $("panel");
  // Must match LON0, LAT1 and the scale in tools/build_map.py
  const KX = M.width / 106, KY = KX / Math.cos(18 * Math.PI / 180);
  const xy = (lon, lat) => [(lon - 66) * KX, (54 - lat) * KY];
  const INSET = { x: 792, y: 232, w: 196, h: 146 };
  // Where each supply arrow starts (lon, lat). Arrows end near Tokyo or western Japan.
  const FROM = { malaya: [103.2, 3.8], indies: [114, -1], china: [114, 30.5], india: [79, 20], australia: [146, -24], manchuria: [123.5, 42.5], indochina: [106.8, 21.2] };

  map.setAttribute("viewBox", `0 0 ${M.width} ${M.height}`);
  const defs = svg("defs", {}, map);
  const mk = svg("marker", { id: "ah", viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 24, markerHeight: 24, markerUnits: "userSpaceOnUse", orient: "auto" }, defs);
  svg("path", { d: "M0 0L10 5L0 10z", class: "arrowhead" }, mk);
  svg("path", { d: M.paths.other, class: "other" }, map);
  const gPlaces = svg("g", {}, map), gArrows = svg("g", { class: "arrows" }, map), gLabels = svg("g", { class: "labels" }, map);
  const nodes = {}, labels = {}, texts = [];

  function addText(parent, x, y, str, cls) {
    const t = svg("text", { x, y, class: cls || "" }, parent);
    t.textContent = str;
    texts.push(t);
    return t;
  }

  for (const [id, p] of Object.entries(D.PLACES)) {
    const g = svg("g", { class: `place ${p.side}`, tabindex: 0, role: "button", "aria-pressed": "false" }, gPlaces);
    g.setAttribute("aria-label", `${p.name}. ${p.list.map((r) => r[1]).join(", ")}`);
    nodes[id] = g;
    let lab;
    if (id === "usa") {
      svg("rect", { x: INSET.x, y: INSET.y, width: INSET.w, height: INSET.h, rx: 8, class: "inset" }, g);
      svg("path", { d: M.usa, transform: `translate(${INSET.x + 11} ${INSET.y + 14}) scale(1.73)`, class: "shape" }, g);
      lab = svg("g", { class: "lab" }, gLabels);
      addText(lab, INSET.x + INSET.w / 2, INSET.y + INSET.h - 12, "United States →");
    } else {
      svg("path", { d: M.paths[id], class: "shape" }, g);
      const [x, y] = xy(...p.label);
      lab = svg("g", { class: `lab ${id === "japan" ? "big" : ""}` }, gLabels);
      addText(lab, x, y, p.short || p.name);
    }
    labels[id] = lab;
    for (const n of [g, lab]) {
      n.addEventListener("click", () => { select(id); if (n === lab) g.focus({ preventScroll: true }); });
      n.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hover(id, true); moveTip(e); } });
      n.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") moveTip(e); });
      n.addEventListener("pointerleave", () => hover(id, false));
    }
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(id); } });
  }

  // Keep labels readable at any map size: about 13px on a laptop, 10px on a phone.
  function fitText() {
    const w = map.getBoundingClientRect().width;
    if (!w) return;
    const px = w < 480 ? 9.5 : w < 680 ? 12 : 13.5;
    map.style.setProperty("--fs", `${(px * M.width / w).toFixed(1)}px`);
  }
  new ResizeObserver(fitText).observe(map);
  fitText();

  // ---------- Hover box ----------
  function hover(id, on) {
    nodes[id].classList.toggle("hover", on);
    tip.hidden = !on;
    if (!on) return;
    const p = D.PLACES[id];
    tip.replaceChildren(el("b", null, p.name));
    if (p.lacks) tip.append(el("div", "tiphead", "Had"));
    const ul = el("ul");
    for (const [icon, name] of p.list) ul.append(el("li", null, `${icon} ${name}`));
    tip.append(ul);
    if (p.lacks) {
      tip.append(el("div", "tiphead", "Lacked"));
      const u2 = el("ul");
      for (const [icon, name] of p.lacks) u2.append(el("li", null, `${icon} ${name}`));
      tip.append(u2);
    }
  }
  function moveTip(e) {
    const box = $("mapbox").getBoundingClientRect();
    const x = e.clientX - box.left, y = e.clientY - box.top;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = `${x + 18 + w > box.width ? Math.max(4, x - w - 14) : x + 18}px`;
    tip.style.top = `${Math.max(4, Math.min(y + 14, box.height - h - 4))}px`;
  }

  // ---------- Panel ----------
  let selected = "japan", resource = null;

  function resourceList(items, cls) {
    const ul = el("ul", `res ${cls || ""}`);
    for (const [icon, name, note] of items) {
      const li = el("li"), i = el("span", "ic", icon), t = el("span");
      i.setAttribute("aria-hidden", "true");
      t.append(el("b", null, name));
      if (note) t.append(el("span", "rn", ` – ${note}`));
      li.append(i, t);
      ul.append(li);
    }
    return ul;
  }

  function showPlace(id) {
    const p = D.PLACES[id];
    const out = [el("h3", null, p.name)];
    if (p.alt) out.push(el("p", "alt", `(${p.alt})`));
    out.push(el("p", `ruler ${p.side}`, p.ruler));
    if (p.lacks) {
      out.push(el("h4", null, "What it had"), resourceList(p.list), el("h4", null, "What it lacked"), resourceList(p.lacks, "lacks"));
    } else {
      out.push(el("h4", null, "Raw materials and goods"), resourceList(p.list));
      out.push(el("h4", null, "What Japan got from here"), el("p", null, p.buys));
    }
    out.push(el("h4", null, "Why it matters"), el("p", null, p.why));
    panel.replaceChildren(...out);
    panel.scrollTop = 0;
  }

  function showResource(key) {
    const r = D.RESOURCES[key];
    const out = [el("h3", null, `${r.icon} ${r.name}`), el("p", null, r.text)];
    out.push(el("h4", null, "Major sources on this map"));
    const ul = el("ul", "srcs");
    for (const id in D.PLACES) {
      const p = D.PLACES[id];
      if (!p.has.includes(key)) continue;
      const li = el("li"), b = el("button", null, p.name);
      b.type = "button";
      b.addEventListener("click", () => select(id));
      li.append(el("span", `dot ${p.side}`), b);
      if (r.share[id]) li.append(el("span", "pct", `${r.share[id]}% of imports`));
      ul.append(li);
    }
    out.push(ul);
    if (Object.keys(r.share).length) out.push(el("p", "small", `Arrows show the main places Japan bought ${r.name.toLowerCase()} from in 1935. Thicker means more.`));
    panel.replaceChildren(...out);
    panel.scrollTop = 0;
  }

  // ---------- Resource buttons and arrows ----------
  function drawArrows(key) {
    gArrows.replaceChildren();
    for (let i = texts.length - 1; i >= 0; i--) if (!texts[i].isConnected) texts.splice(i, 1);
    if (!key) return;
    for (const [id, pct] of Object.entries(D.RESOURCES[key].share)) {
      const usa = id === "usa";
      const [x1, y1] = usa ? [INSET.x, INSET.y + 40] : xy(...((D.RESOURCES[key].from || {})[id] || FROM[id]));
      const [x2, y2] = usa ? xy(141.6, 35.6) : id === "australia" ? xy(138, 33.6) : id === "manchuria" ? xy(132.4, 35.6) : xy(131, 32.2);
      const dx = x2 - x1, dy = y2 - y1, bend = usa ? 0.12 : id === "manchuria" ? -0.15 : 0.2;
      const cx = (x1 + x2) / 2 - dy * -bend, cy = (y1 + y2) / 2 + dx * bend * (usa ? 1 : 0.9);
      svg("path", { d: `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`, "stroke-width": Math.min(11, Math.max(3, pct / 6)), "marker-end": "url(#ah)" }, gArrows);
      const t = 0.5, u = 1 - t;
      addText(gArrows, u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2, `${pct}%`, "apct");
    }
  }

  const buttons = {};
  function addFilter(key, text) {
    const b = el("button", null, text);
    b.type = "button";
    b.addEventListener("click", () => setResource(key));
    buttons[key || "all"] = b;
    $("filters").append(b);
  }
  $("filters").append(el("span", "flabel", "Show who had:"));
  addFilter(null, "Everything");
  for (const [k, r] of Object.entries(D.RESOURCES)) addFilter(k, `${r.icon} ${r.name}`);

  function paint() {
    for (const id in D.PLACES) {
      const dim = Boolean(resource) && !D.PLACES[id].has.includes(resource);
      nodes[id].classList.toggle("dim", dim);
      labels[id].classList.toggle("dim", dim && id !== "japan");
      nodes[id].classList.toggle("sel", id === selected);
      nodes[id].setAttribute("aria-pressed", String(id === selected));
    }
    if (selected) gPlaces.append(nodes[selected]); // draw its outline on top
    for (const k in buttons) buttons[k].setAttribute("aria-pressed", String(k === (resource || "all")));
  }
  function setResource(key) {
    resource = key;
    selected = key ? null : "japan";
    drawArrows(key);
    paint();
    if (key) showResource(key); else showPlace("japan");
  }
  function select(id) {
    const focused = document.activeElement === nodes[id];
    selected = id;
    paint();
    if (focused) nodes[id].focus({ preventScroll: true }); // moving the node can drop focus
    showPlace(id);
    if (window.matchMedia("(max-width: 860px)").matches) panel.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  for (const [k, name] of Object.entries(SIDES)) {
    const li = el("li");
    li.append(el("span", `dot ${k}`), document.createTextNode(name));
    $("legend").append(li);
  }

  // ---------- Charts ----------
  function row(cls, label, extra, pct, width, value, under) {
    const r = el("div", "row");
    const name = el("div", "rname");
    name.append(label);
    if (extra) name.append(el("span", "ruse", extra));
    const track = el("div", "track"), bar = el("div", `bar ${cls}`);
    bar.style.width = `${width}%`;
    track.append(bar);
    r.append(name, track, el("div", "rval", value), under);
    return r;
  }

  for (const n of D.NEEDS) {
    const label = el("b", null, `${n.icon} ${n.name}`);
    const r = row("need", label, n.use, n.pct, n.pct, `${n.pct}%`, el("div", "under", n.from));
    r.querySelector(".track").classList.add("full");
    $("needs").append(r);
  }

  const max = D.PARTNERS[0].yen;
  D.PARTNERS.forEach((p, i) => {
    const pct = p.yen / D.TOTAL_IMPORTS * 100;
    const goods = el("ul", "under goods");
    for (const [name, yen] of p.goods) {
      const li = el("li", null, `${name} `);
      li.append(el("span", null, `¥${Math.round(yen / 1000)}M`));
      goods.append(li);
    }
    $("partners").append(row(p.side, el("b", null, `${i + 1}. ${p.name}`), null, pct, p.yen / max * 100, `${Math.round(pct)}%`, goods));
  });
  const key = el("ul", "legend");
  for (const k of ["west", "emp", "ind"]) {
    const li = el("li");
    li.append(el("span", `dot ${k}`), document.createTextNode(SIDES[k]));
    key.append(li);
  }
  $("partners").append(key);

  setResource(null);
})();
