// The Trenches of the Western Front: page controller (tabs, panels, key, glossary, quiz, daily life).
// No database, no storage, no network requests. All DOM built with createElement/textContent.
(() => {
  "use strict";
  const D = window.TRENCH, M = window.TrenchMap, S = window.TrenchSection;
  const $ = (id) => document.getElementById(id);
  function h(tag, attrs, parent) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "text") e.textContent = v;
      else if (k === "class") e.className = v;
      else if (k === "on") for (const ev in v) e.addEventListener(ev, v[ev]);
      else e.setAttribute(k, v === true ? "" : v);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  const clear = (e) => { while (e.firstChild) e.firstChild.remove(); return e; };

  // ------------------------------------------------------------------ theme
  $("themeBtn").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    $("themeBtn").textContent = dark ? "☾" : "☀";
  });

  // ------------------------------------------------------------------ tabs
  const VIEWS = { map: "mapView", section: "sectionView", learn: "learnView", life: "lifeView", glossary: "glossaryView", quiz: "quizView", sources: "sourcesView" };
  function tab(name) {
    for (const [k, id] of Object.entries(VIEWS)) $(id).hidden = k !== name;
    for (const b of document.querySelectorAll(".mainnav button")) { if (b.dataset.tab === name) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }
    document.body.classList.toggle("on-map", name === "map");
    closePops();
    if (name === "map") requestAnimationFrame(() => M.relayout());
    if (name !== "map") window.scrollTo(0, 0);
  }
  for (const b of document.querySelectorAll(".mainnav button")) b.addEventListener("click", () => tab(b.dataset.tab));

  // ------------------------------------------------------------------ popovers
  const pops = [["tourBtn", "tourMenu"], ["customBtn", "customMenu"]];
  function closePops(except) {
    for (const [b, p] of pops) if (p !== except) { $(p).hidden = true; $(b).setAttribute("aria-expanded", "false"); }
  }
  for (const [b, p] of pops) $(b).addEventListener("click", (e) => {
    e.stopPropagation();
    const open = $(p).hidden; closePops(p);
    $(p).hidden = !open; $(b).setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".popover")) closePops(); });
  for (const b of document.querySelectorAll(".pop-close")) b.addEventListener("click", () => closePops());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePops(); });

  // tours
  for (const t of M.TOURS) {
    h("button", { type: "button", class: "tour-item", on: { click: () => { closePops(); M.startTour(t.id); } } }, $("tourList"))
      .append(h("strong", { text: t.name }), h("span", { text: t.desc + " (" + t.steps.length + " steps)" }));
  }

  // ------------------------------------------------------------------ panel (key + details)
  const panel = $("panel");
  function panelMode(mode) {
    $("pKey").hidden = mode !== "key"; $("pInfo").hidden = mode !== "info";
    $("pKeyBtn").setAttribute("aria-selected", mode === "key" ? "true" : "false");
    $("pInfoBtn").setAttribute("aria-selected", mode === "info" ? "true" : "false");
    panel.classList.add("open");
  }
  $("pKeyBtn").addEventListener("click", () => panelMode("key"));
  $("pInfoBtn").addEventListener("click", () => panelMode("info"));

  const typesByCat = {};
  for (const t of Object.values(D.TYPES)) (typesByCat[t.cat] = typesByCat[t.cat] || []).push(t);
  function miniBadge(t, parent) {
    const sp = h("span", { class: `kb kb-${t.shape || "none"} side-${t.side} cat-${t.cat}`, "aria-hidden": "true" }, parent);
    if (t.shape && t.shape !== "none") sp.textContent = t.badge || "";
    return sp;
  }
  function buildKey() {
    const list = clear($("keyList")), q = $("keySearch").value.trim().toLowerCase();
    const era = h("div", { class: "era-card" }, list);
    const E = D.ERAS[M.era];
    h("strong", { text: E.title }, era); h("p", { class: "small", text: E.text }, era);
    for (const [cat, info] of Object.entries(D.CATS)) {
      const types = (typesByCat[cat] || []).filter((t) => !q || t.name.toLowerCase().includes(q) || (t.short || "").toLowerCase().includes(q));
      if (!types.length) continue;
      const sec = h("section", { class: "key-cat" }, list);
      const head = h("div", { class: "key-head" }, sec);
      const lbl = h("label", {}, head);
      const cb = h("input", { type: "checkbox" }, lbl);
      cb.checked = !M.hiddenCats.has(cat);
      cb.addEventListener("change", () => M.setCat(cat, cb.checked));
      h("span", { class: "key-icon", "aria-hidden": "true", text: info.icon }, lbl);
      h("span", { class: "key-name", text: info.name }, lbl);
      const ul = h("ul", {}, sec);
      for (const t of types) {
        const n = M.count(t.id);
        const li = h("li", {}, ul);
        const b = h("button", { type: "button", class: "key-item" + (n || !t.eras ? "" : " absent"), on: { click: () => { if (n) pick(t.id, true); else { M.clearSel(); showInfo(t.id); } } } }, li);
        miniBadge(t, b);
        h("span", { class: "ki-name", text: t.name }, b);
        h("span", { class: "ki-n", text: n ? (n > 1 && t.shape !== "none" ? "×" + n : "") : t.eras ? "not in " + D.ERAS[M.era].name : t.section ? "cross-section" : "" }, b);
      }
    }
  }
  $("keySearch").addEventListener("input", buildKey);
  $("showBrit").addEventListener("change", (e) => M.setSide("brit", e.target.checked));
  $("showGer").addEventListener("change", (e) => M.setSide("ger", e.target.checked));

  let cur = null, cycle = 0;
  function pick(type, fly) { cycle = 0; M.select(type, fly); }
  function showInfo(type, count) {
    cur = type;
    const t = D.TYPES[type]; if (!t) return;
    const box = clear($("pInfo"));
    panelMode("info");
    const card = h("article", { class: "info-card" }, box);
    const chips = h("div", { class: "chips" }, card);
    h("span", { class: "chip cat", text: D.CATS[t.cat].name }, chips);
    if (t.side !== "none") h("span", { class: "chip side-" + t.side, text: D.SIDES[t.side].short }, chips);
    if (t.eras) h("span", { class: "chip", text: "Shown: " + t.eras.map((e) => D.ERAS[e].name).join(", ") }, chips);
    h("h2", { text: t.name }, card);
    if (t.short) h("p", { class: "lead", text: t.short }, card);
    for (const p of t.text || []) h("p", { text: p }, card);
    if (t.facts && t.facts.length) {
      h("h3", { text: "Key facts" }, card);
      const ul = h("ul", { class: "facts" }, card);
      for (const f of t.facts) h("li", { text: f }, ul);
    }
    if (t.quote) {
      const bq = h("blockquote", { class: "quote" }, card);
      bq.append(document.createTextNode(t.quote.text));
      h("cite", { text: t.quote.by }, bq);
    }
    const acts = h("div", { class: "acts" }, card);
    const n = count != null ? count : M.count(type);
    if (n) {
      const pts = n > 1 && t.shape !== "none";
      h("button", { type: "button", class: "btn", text: pts ? `Show on map (1 of ${n})` : "Show on map", on: { click: (e) => {
        if (pts) { M.flyToType(type, cycle); cycle = (cycle + 1) % n; e.target.textContent = `Next one (${cycle + 1} of ${n})`; }
        else M.flyToType(type);
        panel.classList.remove("open");
      } } }, acts);
    } else h("p", { class: "small muted", text: t.eras ? `Not shown on the ${D.ERAS[M.era].name} map. Change the year at the top to see it.` : t.section ? "Shown in the Cross-section tab rather than on the map." : "Explained here rather than drawn as a separate map symbol." }, card);
    if (t.section) h("button", { type: "button", class: "btn", text: "See it in the cross-section", on: { click: () => { tab("section"); S.show(t.section); syncSecSeg(); } } }, acts);
    if (t.related && t.related.length) {
      h("h3", { text: "Related" }, card);
      const rel = h("div", { class: "related" }, card);
      for (const r of t.related) if (D.TYPES[r]) h("button", { type: "button", class: "chip-btn", text: D.TYPES[r].name, on: { click: () => pick(r, true) } }, rel);
    }
    box.scrollTop = 0;
  }
  function welcome() {
    const box = clear($("pInfo"));
    const card = h("article", { class: "info-card" }, box);
    h("h2", { text: "How to use the map" }, card);
    const ul = h("ul", { class: "facts" }, card);
    for (const x of ["Drag to move the map; scroll, pinch or use + and − to zoom.", "Click anything on the map to read about it here.", "Use the Key to show or hide layers and to find every feature.", "Change the year to see how the trenches changed from 1915 to 1918.", "Try a guided tour, the attack simulator, the measuring tool, or the 🎯 Find it challenge.", "⚙ Customize changes the map style, time of day, weather and more."]) h("li", { text: x }, ul);
    h("p", { class: "small muted", text: "British trench maps printed German trenches in red; this map does the same, with British trenches in blue. The map is a representative sector, not one real place." }, card);
  }

  // ------------------------------------------------------------------ era
  function setEra(e) {
    for (const b of $("eraSeg").querySelectorAll("button")) b.setAttribute("aria-pressed", +b.dataset.era === e ? "true" : "false");
    if (M.era !== e) M.setEra(e);
    buildKey();
    if (cur) showInfo(cur);
  }
  $("eraSeg").addEventListener("click", (e) => { const b = e.target.closest("[data-era]"); if (b) setEra(+b.dataset.era); });

  // ------------------------------------------------------------------ tools
  $("measureBtn").addEventListener("click", () => { M.setTool("measure"); });
  $("findBtn").addEventListener("click", () => { M.startFind(); });
  $("attackBtn").addEventListener("click", () => { M.startAttack(); });
  $("quizFind").addEventListener("click", () => { tab("map"); setTimeout(() => M.startFind(), 50); });

  // ------------------------------------------------------------------ customize
  const wrap = $("mapWrap");
  for (const r of document.querySelectorAll('input[name="mapstyle"]')) r.addEventListener("change", () => { if (r.checked) wrap.dataset.mapstyle = r.value; });
  wrap.dataset.mapstyle = "paper";
  const opt = (id, name) => { const el = $(id); const f = () => M.setOpt(name, el.checked); el.addEventListener("change", f); f(); };
  opt("optLabels", "labels"); opt("optTrenchNames", "names"); opt("optGrid", "grid"); opt("optFire", "fire"); opt("optRange", "range"); opt("optContours", "contours"); opt("optMini", "mini");
  $("optCB").addEventListener("change", (e) => wrap.classList.toggle("cb", e.target.checked));
  $("optRain").addEventListener("change", (e) => M.setRain(e.target.checked));
  $("optSmoke").addEventListener("change", (e) => M.setSmoke(e.target.checked));
  $("optSound").addEventListener("change", (e) => M.setSound(e.target.checked));
  $("optMotion").addEventListener("change", (e) => M.setReduce(e.target.checked));
  $("optSize").addEventListener("input", (e) => M.setLabelSize(+e.target.value));
  function timeName(hr) {
    const hh = Math.floor(hr), mm = hr % 1 ? "30" : "00";
    const t = String(hh).padStart(2, "0") + ":" + mm;
    const what = hr < 4.5 || hr >= 20.5 ? "night" : hr < 6.5 ? "dawn" : hr >= 18 ? "dusk" : hr === 12 ? "noon" : "day";
    return `${t} (${what})`;
  }
  function setTime(hr) { $("optTime").value = String(hr); $("timeLbl").textContent = timeName(hr); M.setTime(hr); }
  $("optTime").addEventListener("input", (e) => setTime(+e.target.value));
  function setOpt(id, on) { const el = $(id); if (el.checked !== on) { el.checked = on; el.dispatchEvent(new Event("change")); } }

  // ------------------------------------------------------------------ map init
  M.init({
    onSelect: (type, n) => { showInfo(type, n); },
    onFindResult: () => {},
    setEra: (e) => setEra(e),
    setTime: (hr) => setTime(hr),
    setOpt: setOpt,
    onLayerChange: () => buildKey(),
  });
  buildKey(); welcome(); setTime(12);
  document.body.classList.add("on-map");

  // ------------------------------------------------------------------ cross-section
  const secPanel = $("secPanel");
  function secIntro() {
    const c = h("article", { class: "info-card" }, clear(secPanel));
    h("h2", { text: "Parts of a trench" }, c);
    h("p", { text: "Click any part of either drawing to find out what it was for." }, c);
    h("p", { class: "small muted", text: "Switch to the German trench to see how deep German dugouts were on the Somme in 1916." }, c);
  }
  S.init({ onPick: (id, p) => {
    const c = h("article", { class: "info-card" }, clear(secPanel));
    h("h2", { text: p.name }, c);
    h("p", { text: p.text }, c);
    if (p.facts) { const ul = h("ul", { class: "facts" }, c); for (const f of p.facts) h("li", { text: f }, ul); }
    if (p.map && D.TYPES[p.map]) h("button", { type: "button", class: "btn", text: "Show it on the trench map", on: { click: () => { tab("map"); setTimeout(() => pick(p.map, true), 60); } } }, c);
    secPanel.classList.add("open");
  } });
  secIntro();
  function syncSecSeg() { for (const b of $("secSide").querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.sec === S.side ? "true" : "false"); }
  $("secSide").addEventListener("click", (e) => { const b = e.target.closest("[data-sec]"); if (!b) return; S.setSide(b.dataset.sec); syncSecSeg(); secIntro(); });

  // ------------------------------------------------------------------ daily life
  for (const r of D.ROUTINE) {
    const li = h("li", {}, $("routineList"));
    h("span", { class: "r-time", text: r.t }, li);
    const body = h("div", {}, li);
    h("strong", { text: r.title }, body);
    h("p", { text: r.text }, body);
    h("button", { type: "button", class: "linkbtn", text: "See it on the map →", on: { click: () => { tab("map"); setTime(r.h); setTimeout(() => pick(r.focus, true), 60); } } }, body);
  }
  const total = D.ROTATION.reduce((a, r) => a + r.days, 0);
  for (const r of D.ROTATION) {
    const seg = h("div", { class: "rot-seg " + r.cls, title: `${r.where}: ${r.days} days` }, $("rotation"));
    seg.style.flex = String(r.days);
    h("span", { text: r.days + "d" }, seg);
    const lg = h("span", { class: "rot-l" }, $("rotLegend"));
    h("span", { class: "rot-sw " + r.cls }, lg); lg.append(document.createTextNode(`${r.where} (${r.days} days)`));
  }
  void total;
  for (const z of D.HAZARDS) { const c = h("div", { class: "hazard" }, $("hazards")); h("strong", { text: z.title }, c); h("p", { text: z.text }, c); }

  // ------------------------------------------------------------------ glossary
  function buildGloss() {
    const q = $("glossSearch").value.trim().toLowerCase(), dl = clear($("glossList"));
    let n = 0;
    for (const [term, def, link] of D.GLOSSARY) {
      if (q && !term.toLowerCase().includes(q) && !def.toLowerCase().includes(q)) continue;
      n++;
      const wrapEl = h("div", { class: "g-item" }, dl);
      h("dt", { text: term }, wrapEl);
      const dd = h("dd", { text: def }, wrapEl);
      if (link && D.TYPES[link]) { dd.append(" "); h("button", { type: "button", class: "linkbtn", text: "Show on map →", on: { click: () => { tab("map"); setTimeout(() => pick(link, true), 60); } } }, dd); }
    }
    if (!n) h("p", { class: "muted", text: "No words match." }, dl);
  }
  $("glossSearch").addEventListener("input", buildGloss);
  buildGloss();

  // ------------------------------------------------------------------ quiz
  function buildQuiz() {
    const box = clear($("quizBox"));
    const answers = new Array(D.QUIZ.length).fill(null);
    const score = h("p", { class: "score", "aria-live": "polite" });
    D.QUIZ.forEach((q, i) => {
      const fs = h("fieldset", { class: "q" }, box);
      h("legend", { text: `${i + 1}. ${q.q}` }, fs);
      const opts = h("div", { class: "q-opts" }, fs);
      const fb = h("p", { class: "q-fb", "aria-live": "polite" });
      q.a.forEach((a, j) => {
        h("button", { type: "button", class: "q-opt", text: a, on: { click: (e) => {
          if (answers[i] != null) return;
          answers[i] = j;
          for (const [k, b] of [...opts.children].entries()) { b.disabled = true; if (k === q.c) b.classList.add("right"); }
          if (j !== q.c) e.target.classList.add("wrong");
          fb.textContent = (j === q.c ? "✔ Correct. " : "✖ Not quite. ") + q.e;
          fb.className = "q-fb " + (j === q.c ? "ok" : "bad");
          const done = answers.filter((x) => x != null).length, right = answers.filter((x, k) => x === D.QUIZ[k].c).length;
          score.textContent = `Score: ${right} out of ${done} answered` + (done === D.QUIZ.length ? ` · Finished! ${right}/${D.QUIZ.length}` : "");
        } } }, opts);
      });
      fs.appendChild(fb);
    });
    box.appendChild(score);
    h("button", { type: "button", class: "btn", text: "Start again", on: { click: buildQuiz } }, box);
  }
  buildQuiz();
})();
