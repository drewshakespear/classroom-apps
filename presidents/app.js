// U.S. Presidents Reference — student app.
// No database, no storage, no cookies, no network requests. Everything runs in the browser.
(() => {
  "use strict";

  const PRES = window.PRESIDENTS.slice().sort((a, b) => a.n[0] - b.n[0]);
  const byId = Object.create(null);
  PRES.forEach((p) => { byId[p.id] = p; });
  const X = window.PRES_EXTRAS;
  const CREDITS = window.PORTRAIT_CREDITS || {};
  const CONG = window.CONGRESSES;
  const PN = window.PARTY_NAMES;
  const ERA = Object.create(null);
  X.eras.forEach((e) => { ERA[e.id] = e; });
  const main = document.getElementById("main");
  const TODAY = new Date().toISOString().slice(0, 10);

  // ---------- tiny DOM helper (text only — never innerHTML) ----------
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === "class") e.className = v;
        else if (k === "text") e.textContent = v;
        else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
        else if (k === "style") Object.assign(e.style, v);
        else e.setAttribute(k, v === true ? "" : v);
      }
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return e;
  }

  // ---------- dates & numbers ----------
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const parts = (iso) => iso.split("-").map(Number);
  function fmtDate(iso) { if (!iso) return "—"; const [y, m, d] = parts(iso); return `${MONTHS[m - 1]} ${d}, ${y}`; }
  function ageAt(born, at) {
    const [by, bm, bd] = parts(born), [ay, am, ad] = parts(at);
    let a = ay - by; if (am < bm || (am === bm && ad < bd)) a--; return a;
  }
  const dayNum = (iso) => { const [y, m, d] = parts(iso); return Date.UTC(y, m - 1, d) / 86400000; };
  const daysBetween = (a, b) => dayNum(b) - dayNum(a);
  function ordinal(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  const numLabel = (p) => p.n.map(ordinal).join(" & ");
  const yearOf = (iso) => (iso ? parts(iso)[0] : null);
  function termYears(t) { return `${yearOf(t[0])}–${t[1] ? yearOf(t[1]) : "present"}`; }
  const yearsLabel = (p) => p.terms.map(termYears).join(", ");
  const firstStart = (p) => p.terms[0][0];
  const ageLabel = (p) => p.terms.map((t) => ageAt(p.born, t[0])).join(" / ");
  const maxAge = (p) => Math.max(...p.terms.map((t) => daysBetween(p.born, t[0]))); // in days, for precise sorting
  const daysInOffice = (p) => p.terms.reduce((s, t) => s + daysBetween(t[0], t[1] || TODAY), 0);
  function durationText(days) {
    const y = Math.floor(days / 365.25), d = Math.round(days - y * 365.25);
    if (y === 0) return `${days} days`;
    return `${y} year${y === 1 ? "" : "s"}, ${d} day${d === 1 ? "" : "s"}`;
  }
  const lastName = (p) => { if (/Van Buren$/.test(p.name)) return "Van Buren"; const w = p.name.split(" "); return w[w.length - 1]; };
  const partyInfo = (p) => X.parties[p.pk] || X.parties.none;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- portraits ----------
  function portrait(p, cls) {
    const wrap = h("div", { class: cls || "" });
    const img = h("img", { src: `img/${p.id}.jpg`, alt: `Portrait of ${p.name}`, loading: "lazy", decoding: "async", width: 330, height: 412 });
    img.addEventListener("error", () => {
      const ini = p.name.split(" ").filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join("").slice(0, 3);
      img.replaceWith(h("div", { class: "initials", role: "img", "aria-label": `${p.name} (portrait unavailable)` }, ini));
    }, { once: true });
    wrap.append(img);
    return wrap;
  }
  const partyPill = (p) => h("span", { class: `pill party-${p.pk}` }, h("span", { class: "dot pc-dot" }), partyInfo(p).label);

  // ---------- Congress control ----------
  const cStart = (n) => { const y = 1789 + 2 * (n - 1); return n <= 73 ? `${y}-03-04` : `${y}-01-03`; };
  const FRIENDLY = {
    washington: ["PA", "F"], "j-adams": ["F"], jefferson: ["DR"], madison: ["DR"], monroe: ["DR"],
    "jq-adams": ["AD", "AJ"], jackson: ["J", "D"], "van-buren": ["J", "D"], "a-johnson": ["D"],
  };
  const PARTY_CODES = { democratic: ["D"], republican: ["R"], whig: ["W"], federalist: ["F"], "dem-rep": ["DR"], nationalunion: ["D"], none: [] };
  function congressesFor(p) {
    const out = [];
    for (const c of CONG) {
      const n = c[0], s = cStart(n), e = cStart(n + 1);
      let overlap = 0;
      for (const [ts, te0] of p.terms) {
        const te = te0 || TODAY;
        const a = ts > s ? ts : s, b = te < e ? te : e;
        if (b > a) overlap += daysBetween(a, b);
      }
      if (overlap >= 30) out.push({ n, s, e, senate: c[1], house: c[2], note: c[3] || "" });
    }
    return out;
  }
  function govType(p, c) {
    const f = FRIENDLY[p.id] || PARTY_CODES[p.pk] || [];
    const s = f.includes(c.senate), hh = f.includes(c.house);
    if (s && hh) return ["unified", "Same party as president"];
    if (!s && !hh) return ["opposed", "Both chambers opposed"];
    return ["split", "Split control"];
  }
  const ctl = (code) => h("span", { class: "ctl" }, h("span", { class: "sw", style: { background: `var(--c-${code})` } }), PN[code] || code);

  // ---------- search index ----------
  function flatText(p) {
    const bits = [p.name, p.nickname, p.party, p.state, p.summary, p.bornPlace, p.spouse, p.education, p.career,
      ...(p.vp || []), ...p.before, ...p.domestic, ...p.foreign, ...p.after, ...p.facts, p.legacy,
      ...p.events.map((e) => e.join(" ")), ...p.laws.map((l) => l.join(" ")),
      ...p.cabinet.map((c) => c[0] + " " + c[1].join(" ")), ...p.court.map((c) => c.join(" ")),
      ...p.elections.map((e) => [e.y, e.ev, e.opp, e.pv, e.note].join(" "))];
    return bits.filter(Boolean).join(" \n ").toLowerCase();
  }
  const INDEX = PRES.map((p) => ({ p, all: flatText(p), name: [p.name, p.nickname].join(" ").toLowerCase() }));
  function whereFound(p, q) {
    const tests = [["Legislation", p.laws.map((l) => l.join(" "))], ["Cabinet", p.cabinet.flatMap((c) => c[1])], ["Supreme Court", p.court.map((c) => c[0])],
      ["Events", p.events.map((e) => e[1])], ["Domestic policy", p.domestic], ["Foreign policy", p.foreign], ["Elections", p.elections.map((e) => [e.opp, e.note, e.ev].join(" "))],
      ["Before office", p.before], ["After office", p.after], ["Fun facts", p.facts]];
    for (const [label, arr] of tests) if (arr.some((s) => (s || "").toLowerCase().includes(q))) return label;
    return null;
  }

  // ---------- router ----------
  const routes = { "": viewBrowse, p: viewPresident, timeline: viewTimeline, table: viewTable, compare: viewCompare, quiz: viewQuiz, guide: viewGuide };
  let tocObserver = null;
  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    const seg = path.split("/").filter(Boolean);
    const params = new URLSearchParams(qs || "");
    return { seg, params };
  }
  function render() {
    const { seg, params } = parseHash();
    const view = routes[seg[0] || ""] || viewBrowse;
    if (tocObserver) { tocObserver.disconnect(); tocObserver = null; }
    main.replaceChildren();
    delete main.dataset.entry;
    view(seg, params);
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === (seg[0] || "browse") || (seg[0] === "p" && a.dataset.nav === "browse");
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("hashchange", () => {
    const { seg } = parseHash();
    // Section links inside an entry page use #/p/id/section — scroll instead of re-rendering
    if (seg[0] === "p" && seg[2] && main.dataset.entry === seg[1]) { scrollToSection(seg[2]); return; }
    render();
    if (!(seg[0] === "p" && seg[2])) window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });

  // ---------- theme (not remembered: no storage) ----------
  document.getElementById("themeBtn").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
  });

  // =====================================================================
  //  BROWSE
  // =====================================================================
  const browseState = { q: "", party: "", era: "", sort: "num" };
  function viewBrowse() {
    document.title = "U.S. Presidents Reference";
    main.append(h("div", { class: "pagehead" },
      h("h1", null, "Presidents of the United States"),
      h("p", null, `${PRES.length} people have served in ${PRES.reduce((s, p) => s + p.n.length, 0)} presidencies (Grover Cleveland and Donald Trump each served two non-consecutive terms). Choose a president to explore their life, elections, Congress, cabinet, Supreme Court appointments, policies and legacy.`)));

    const dykText = h("p");
    const dyk = h("div", { class: "card dyk", "aria-live": "polite" }, h("b", null, "Did you know?"), dykText,
      h("button", { class: "btn", type: "button", onclick: () => newFact() }, "Another"));
    function newFact() {
      const p = pick(PRES);
      dykText.replaceChildren(pick(p.facts) + " ", h("a", { href: `#/p/${p.id}` }, `— ${p.name}`));
    }
    newFact();
    main.append(dyk);

    const q = h("input", { type: "search", placeholder: "Name, law, event, justice, cabinet member…", value: browseState.q, "aria-label": "Search presidents" });
    const partySel = h("select", { "aria-label": "Filter by party" }, h("option", { value: "" }, "All parties"),
      Object.entries(X.parties).map(([k, v]) => h("option", { value: k }, v.label)));
    const eraSel = h("select", { "aria-label": "Filter by era" }, h("option", { value: "" }, "All eras"),
      X.eras.map((e) => h("option", { value: e.id }, `${e.name} (${e.years})`)));
    const sortSel = h("select", { "aria-label": "Sort" },
      h("option", { value: "num" }, "Order in office"), h("option", { value: "name" }, "Last name (A–Z)"),
      h("option", { value: "age" }, "Age at inauguration"), h("option", { value: "days" }, "Time in office (longest first)"),
      h("option", { value: "born" }, "Birth date"));
    partySel.value = browseState.party; eraSel.value = browseState.era; sortSel.value = browseState.sort;

    main.append(h("div", { class: "toolbar" },
      h("label", { class: "search" }, "Search", q), h("label", null, "Party", partySel), h("label", null, "Era", eraSel), h("label", null, "Sort by", sortSel)));
    const line = h("p", { class: "resultline", "aria-live": "polite" });
    const grid = h("div", { class: "grid" });
    main.append(line, grid);

    function update() {
      Object.assign(browseState, { q: q.value.trim(), party: partySel.value, era: eraSel.value, sort: sortSel.value });
      const term = browseState.q.toLowerCase();
      let list = INDEX.filter(({ p, all }) => (!browseState.party || p.pk === browseState.party) && (!browseState.era || p.era === browseState.era) && (!term || all.includes(term)));
      const cmp = {
        num: (a, b) => a.p.n[0] - b.p.n[0],
        name: (a, b) => lastName(a.p).localeCompare(lastName(b.p)) || a.p.n[0] - b.p.n[0],
        age: (a, b) => daysBetween(a.p.born, firstStart(a.p)) - daysBetween(b.p.born, firstStart(b.p)),
        days: (a, b) => daysInOffice(b.p) - daysInOffice(a.p),
        born: (a, b) => a.p.born.localeCompare(b.p.born),
      }[browseState.sort];
      list = list.slice().sort(cmp);
      line.textContent = list.length === PRES.length ? `Showing all ${list.length} presidents` : `${list.length} of ${PRES.length} presidents match`;
      grid.replaceChildren(...list.map(({ p, name }) => {
        let hint = null;
        if (term && !name.includes(term)) { const w = whereFound(p, term); if (w) hint = h("span", { class: "hit" }, `Found in: ${w}`); }
        let sub = yearsLabel(p);
        if (browseState.sort === "age") sub += ` · age ${ageLabel(p)}`;
        if (browseState.sort === "days") sub += ` · ${durationText(daysInOffice(p))}`;
        return h("a", { class: `card pcard party-${p.pk}`, href: `#/p/${p.id}` },
          h("div", { class: "ph" }, portrait(p, "ph-in"), h("span", { class: "num" }, `#${p.n.join(" & ")}`)),
          h("div", { class: "body" }, h("span", { class: "nm" }, p.name), h("span", { class: "yrs" }, sub), h("span", null, partyPill(p)), hint));
      }));
      if (!list.length) grid.append(h("p", { class: "empty" }, "No presidents match. Try a different word or clear the filters."));
    }
    q.addEventListener("input", update);
    [partySel, eraSel, sortSel].forEach((s) => s.addEventListener("change", update));
    update();
  }

  // =====================================================================
  //  PRESIDENT ENTRY
  // =====================================================================
  const SECTIONS = [
    ["overview", "Overview", "📜"], ["facts", "Key Facts", "🗂️"], ["elections", "Elections", "🗳️"], ["before", "Before the Presidency", "🎓"],
    ["events", "Major Events", "📅"], ["laws", "Legislation & Programs", "⚖️"], ["domestic", "Domestic Policy", "🏠"], ["foreign", "Foreign Policy", "🌎"],
    ["congress", "Congress", "🏛️"], ["cabinet", "Cabinet", "💼"], ["court", "Supreme Court", "👩‍⚖️"], ["after", "After the Presidency", "🌅"],
    ["fun", "Fun Facts", "⭐"], ["legacy", "Legacy", "🏅"], ["cite", "Cite This Page", "🔖"],
  ];
  function scrollToSection(id) {
    const el = document.getElementById("s-" + id);
    if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.focus({ preventScroll: true }); }
  }

  function viewPresident(seg) {
    const p = byId[seg[1]];
    if (!p) { main.append(h("p", { class: "empty" }, "That president wasn't found. ", h("a", { href: "#/" }, "Back to all presidents"))); return; }
    main.dataset.entry = p.id;
    document.title = `${p.name} — U.S. Presidents Reference`;
    const idx = PRES.indexOf(p), prev = PRES[idx - 1], next = PRES[idx + 1];

    main.append(h("nav", { class: "crumbs", "aria-label": "Breadcrumb" },
      h("a", { href: "#/" }, "← All presidents"),
      h("span", null, prev ? h("a", { href: `#/p/${prev.id}` }, `‹ ${prev.name}`) : null, prev && next ? "  ·  " : null, next ? h("a", { href: `#/p/${next.id}` }, `${next.name} ›`) : null)));

    // Hero
    const cr = CREDITS[p.id];
    const age = ageAt(p.born, firstStart(p));
    main.append(h("section", { class: `card hero party-${p.pk}`, "aria-labelledby": "pname" },
      h("div", null, portrait(p, "portrait"),
        cr ? h("div", { class: "credit" }, `Portrait: ${cr.artist || "Unknown"} · ${cr.license}`) : null),
      h("div", null,
        h("div", { class: "ordinal" }, `${numLabel(p)} President of the United States`),
        h("h1", { id: "pname" }, p.name),
        p.nickname ? h("p", { class: "nick" }, `Nickname: ${p.nickname}`) : null,
        h("div", { class: "chips" }, partyPill(p), h("span", { class: "pill" }, yearsLabel(p)), h("span", { class: "pill" }, `Age ${ageLabel(p)} at inauguration`),
          h("span", { class: "pill" }, ERA[p.era] ? ERA[p.era].name : ""), p.current ? h("span", { class: "pill" }, "In office now") : null)),
      h("p", { class: "summary" }, p.summary)));

    // Sections
    const toc = h("nav", { class: "card toc", "aria-label": "Sections on this page" }, h("ol", null,
      SECTIONS.map(([id, label]) => h("li", null, h("a", { href: `#/p/${p.id}/${id}`, "data-sec": id }, label)))));
    const secs = h("div", { class: "sections" });
    const sec = (id, ...content) => {
      const [, label, ic] = SECTIONS.find((s) => s[0] === id);
      return h("section", { class: "card sec", id: `s-${id}`, tabindex: "-1", "aria-labelledby": `h-${id}` },
        h("h2", { id: `h-${id}` }, h("span", { class: "ic", "aria-hidden": "true" }, ic), label), ...content);
    };
    const list = (arr) => h("ul", null, arr.map((t) => h("li", null, t)));

    // Overview
    secs.append(sec("overview", h("p", null, p.summary),
      p.quote ? h("blockquote", { class: "quote" }, `“${p.quote[0]}”`, h("footer", null, `— ${p.name}, ${p.quote[1]}`)) : null));

    // Key facts
    const died = p.died ? `${fmtDate(p.died)}, ${p.diedPlace} (age ${ageAt(p.born, p.died)})` : `Living (age ${ageAt(p.born, TODAY)})`;
    const termRows = p.terms.map((t, i) => `${p.terms.length > 1 ? (i === 0 ? "First term: " : "Second term: ") : ""}${fmtDate(t[0])} – ${t[1] ? fmtDate(t[1]) : "present"}`);
    const kf = [
      ["Number", `${numLabel(p)} president`], ["Political party", p.party], ["Term in office", termRows.join("; ")],
      ["Time in office", durationText(daysInOffice(p)) + (p.current ? " (so far)" : "")],
      ["Born", `${fmtDate(p.born)}, ${p.bornPlace}`], ["Died", died], ["Age at inauguration", p.terms.length > 1 ? p.terms.map((t, i) => `${ageAt(p.born, t[0])} (${i ? "second" : "first"} term)`).join("; ") : `${age}`],
      ["Home state", p.state], ["Vice president(s)", (p.vp || []).join("; ")], ["Spouse", p.spouse],
      ["Education", p.education], ["Occupation(s)", p.career], ["Religion", p.religion], ["Era", ERA[p.era] ? `${ERA[p.era].name} (${ERA[p.era].years})` : ""],
    ];
    secs.append(sec("facts", h("dl", { class: "facts" }, kf.filter((r) => r[1]).map(([k, v]) => h("div", null, h("dt", null, k), h("dd", null, v))))));

    // Elections
    secs.append(sec("elections",
      p.elections.map((e) => {
        const self = lastName(p).toLowerCase();
        const won = (e.win || "").toLowerCase().includes(self) && !(p.id === "j-adams" && e.y !== 1796) && !(p.id === "jq-adams" && e.y === 1828);
        const asVP = /vice president|appointed|withdrew/i.test(e.ev) || e.win === "—";
        const resultCls = asVP ? "na" : won ? "won" : "lost";
        const resultText = asVP ? (/withdrew/i.test(e.ev) ? "Withdrew" : "Not elected president") : won ? "Won" : "Lost";
        return h("div", { class: "election" },
          h("div", null, h("span", { class: "yr" }, String(e.y)), h("span", { class: `res ${resultCls}` }, resultText)),
          h("dl", null,
            h("dt", null, "Electoral vote"), h("dd", null, e.ev),
            e.opp && e.opp !== "—" ? [h("dt", null, "Opponent(s)"), h("dd", null, e.opp)] : null,
            e.pv && e.pv !== "—" ? [h("dt", null, "Popular vote"), h("dd", null, e.pv)] : null),
          e.note ? h("p", { class: "note" }, e.note) : null);
      })));

    secs.append(sec("before", list(p.before)));

    // Events timeline
    secs.append(sec("events", h("ol", { class: `tl party-${p.pk}` }, p.events.map(([y, t]) =>
      h("li", { style: { "--pc": `var(--p-${p.pk})` } }, h("span", { class: `y${y.length > 4 ? " long" : ""}` }, y), h("span", null, t))))));

    // Laws
    secs.append(sec("laws", h("div", { class: `laws party-${p.pk}` }, p.laws.map(([n, y, d]) =>
      h("div", { class: "law" }, h("b", null, n), h("span", { class: "yr" }, y), d ? h("div", null, d) : null)))));

    secs.append(sec("domestic", list(p.domestic)));
    secs.append(sec("foreign", list(p.foreign)));

    // Congress
    const cs = congressesFor(p);
    const unified = cs.filter((c) => govType(p, c)[0] === "unified").length;
    secs.append(sec("congress",
      h("p", null, `${p.name}'s time in office overlapped ${cs.length} Congress${cs.length === 1 ? "" : "es"}. `,
        p.pk === "none" ? "Washington belonged to no party; \"Pro-Administration\" members supported his government." :
          `The president's party controlled both chambers in ${unified} of ${cs.length}.`),
      h("div", { class: "tablewrap" }, h("table", { class: "data" },
        h("thead", null, h("tr", null, ["Congress", "Years", "Senate", "House", "Government"].map((t) => h("th", { scope: "col" }, t)))),
        h("tbody", null, cs.map((c) => {
          const [cls, label] = govType(p, c);
          return h("tr", null, h("td", null, ordinal(c.n)), h("td", null, `${yearOf(c.s)}–${yearOf(c.e)}`),
            h("td", null, ctl(c.senate)), h("td", null, ctl(c.house)),
            h("td", null, h("span", { class: `gov ${cls}` }, label), c.note ? h("div", { class: "small muted" }, c.note) : null));
        })))),
      h("p", { class: "note" }, "A new Congress begins every two years, so Congress terms and presidential terms do not line up exactly. Congresses that overlapped this presidency by less than a month are not shown."),
      p.id === "tyler" ? h("p", { class: "note" }, "Tyler was elected as a Whig, but the Whigs expelled him in 1841, so even the Whig Congress of 1841–1843 was hostile to him.") : null,
      p.id === "a-johnson" ? h("p", { class: "note" }, "Johnson was a Democrat elected on the National Union ticket. The Republican Congress opposed his Reconstruction policies and overrode many of his vetoes.") : null));

    // Cabinet
    secs.append(sec("cabinet",
      h("div", { class: "cab" }, p.cabinet.map(([post, people]) => h("div", null, h("h3", null, post), h("ul", null, people.map((x) => h("li", null, x)))))),
      p.cabinetNote ? h("p", { class: "note" }, p.cabinetNote) : null,
      h("p", { class: "small muted" }, "The four oldest and most senior cabinet posts are shown, plus a few notable others. The War Department became part of the Department of Defense in 1947.")));

    // Court
    secs.append(sec("court",
      p.court.length ? h("div", { class: "court" }, p.court.map(([name, yr, role, note]) =>
        h("div", { class: `justice${role === "Chief Justice" ? " chief" : ""}` }, h("span", { class: "gavel", "aria-hidden": "true" }, role === "Chief Justice" ? "⭐" : "⚖️"),
          h("b", null, name), h("span", { class: "role" }, `${role} · ${yr}${note ? " · " + note : ""}`)))) :
        h("p", null, "No Supreme Court appointments."),
      p.court.length ? h("p", { class: "small muted" }, `${p.court.length} appointment${p.court.length === 1 ? "" : "s"}. Year shown is the year the justice was appointed or confirmed.`) : null,
      p.courtNote ? h("p", { class: "note" }, p.courtNote) : null));

    secs.append(sec("after", list(p.after)));
    secs.append(sec("fun", h("ol", { class: "funfacts" }, p.facts.map((f, i) => h("li", null, h("span", { class: "n" }, String(i + 1)), h("span", null, f))))));
    secs.append(sec("legacy", h("p", null, p.legacy)));

    // Cite
    const site = location.origin && location.origin !== "null" ? location.origin + location.pathname : "U.S. Presidents Reference Guide";
    const today = new Date();
    const acc = `${today.getDate()} ${["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."][today.getMonth()]} ${today.getFullYear()}`;
    const mla = `“${p.name}.” U.S. Presidents Reference Guide, ${site}#/p/${p.id}. Accessed ${acc}.`;
    secs.append(sec("cite",
      h("p", null, "MLA style (check your teacher's preferred format):"), h("p", { class: "cite" }, mla),
      h("button", { class: "btn", type: "button", onclick: (ev) => {
        const b = ev.currentTarget;
        (navigator.clipboard ? navigator.clipboard.writeText(mla) : Promise.reject()).then(() => { b.textContent = "Copied ✓"; }, () => { b.textContent = "Select the text above to copy"; });
      } }, "Copy citation"),
      cr ? h("p", { class: "small muted" }, "Portrait: ", `${cr.artist || "Unknown"}, ${cr.license}, via Wikimedia Commons.`) : null,
      h("p", { class: "small muted" }, "This guide is a starting point. For research papers, also cite primary sources and the scholarly sources listed in the ", h("a", { href: "#/guide" }, "Glossary & Sources"), " page.")));

    main.append(h("div", { class: "layout" }, toc, secs));

    // Prev / next
    main.append(h("nav", { class: "pager", "aria-label": "Previous and next president" },
      prev ? h("a", { class: "card", href: `#/p/${prev.id}` }, h("small", null, "← Previous"), prev.name) : h("span"),
      next ? h("a", { class: "card next", href: `#/p/${next.id}` }, h("small", null, "Next →"), next.name) : h("span")));

    // Highlight current section in the side nav
    if ("IntersectionObserver" in window) {
      const links = toc.querySelectorAll("a");
      tocObserver = new IntersectionObserver((entries) => {
        for (const en of entries) if (en.isIntersecting) {
          const id = en.target.id.slice(2);
          links.forEach((a) => a.classList.toggle("on", a.dataset.sec === id));
        }
      }, { rootMargin: "-80px 0px -65% 0px" });
      secs.querySelectorAll(".sec").forEach((s) => tocObserver.observe(s));
    }
    if (seg[2]) requestAnimationFrame(() => scrollToSection(seg[2]));
  }

  // =====================================================================
  //  TIMELINE
  // =====================================================================
  function viewTimeline() {
    document.title = "Timeline — U.S. Presidents Reference";
    main.append(h("div", { class: "pagehead" }, h("h1", null, "Timeline of the Presidency"),
      h("p", null, "Every presidency from 1789 to today, grouped by era. Within each era, the bars show when each president served and for how long, colored by party.")));
    main.append(h("div", { class: "legend" }, Object.entries(X.parties).map(([k, v]) => h("span", { class: `pill party-${k}` }, h("span", { class: "dot pc-dot" }), v.label))));
    for (const era of X.eras) {
      const ps = PRES.filter((p) => p.era === era.id);
      if (!ps.length) continue;
      const rows = h("div", { class: "rows" });
      const Y0 = Math.min(...ps.map((p) => yearOf(firstStart(p))));
      const Y1 = Math.max(...ps.flatMap((p) => p.terms.map((t) => yearOf(t[1] || TODAY) + (t[1] ? 0 : 1))));
      const pct = (iso) => ((dayNum(iso) - dayNum(`${Y0}-01-01`)) / (dayNum(`${Y1}-01-01`) - dayNum(`${Y0}-01-01`))) * 100;
      const step = Y1 - Y0 > 30 ? 10 : 5;
      const ticks = [];
      for (let y = Math.ceil(Y0 / step) * step; y <= Y1; y += step) if (pct(`${y}-01-01`) <= 96) ticks.push(y);
      const axis = h("div", { class: "axis", "aria-hidden": "true" }, h("div", { class: "axis-in" }, ticks.map((y) => h("span", { style: { left: pct(`${y}-01-01`) + "%" } }, String(y)))));
      for (const p of ps) {
        const track = h("div", { class: "track", "aria-hidden": "true" },
          p.terms.map(([s, e]) => h("i", { style: { left: pct(s) + "%", width: Math.max(0.35, pct(e || TODAY) - pct(s)) + "%" } })));
        rows.append(h("a", { class: `card trow party-${p.pk}`, href: `#/p/${p.id}` },
          h("span", { class: "tn" }, p.n.join("/")), portrait(p, "thumb"),
          h("span", { class: "tname" }, h("b", null, p.name), h("span", null, `${yearsLabel(p)} · ${partyInfo(p).label}`)), track));
      }
      main.append(h("section", { class: "era" }, h("span", { class: "ey" }, era.years), h("h2", null, era.name), h("p", null, era.text),
        axis, rows));
    }
  }

  // =====================================================================
  //  AT A GLANCE TABLE
  // =====================================================================
  const tableState = { key: "num", dir: 1 };
  function viewTable() {
    document.title = "At a Glance — U.S. Presidents Reference";
    main.append(h("div", { class: "pagehead" }, h("h1", null, "Presidents at a Glance"),
      h("p", null, "Click a column heading to sort. Look for patterns: Which states produced the most presidents? Who was youngest? Which party held the office longest?")));
    const cols = [
      ["num", "#", (p) => p.n[0], (p) => p.n.join(", ")],
      ["img", "", null, null],
      ["name", "President", (p) => lastName(p), null],
      ["party", "Party", (p) => partyInfo(p).label, (p) => partyPill(p)],
      ["term", "Years", (p) => firstStart(p), (p) => yearsLabel(p)],
      ["age", "Age at inauguration", (p) => maxAge(p), (p) => ageLabel(p)],
      ["days", "Time in office", (p) => daysInOffice(p), (p) => durationText(daysInOffice(p))],
      ["state", "Home state", (p) => p.state, (p) => p.state],
      ["vp", "Vice president(s)", (p) => (p.vp || []).join(), (p) => (p.vp || []).join("; ")],
      ["court", "Justices appointed", (p) => p.court.length, (p) => String(p.court.length)],
    ];
    const tbody = h("tbody");
    const ths = cols.map(([key, label, sortFn]) => sortFn ? h("th", { scope: "col", "aria-sort": "none", "data-key": key },
      h("button", { type: "button", onclick: () => { tableState.dir = tableState.key === key ? -tableState.dir : 1; tableState.key = key; draw(); } }, label)) :
      h("th", { scope: "col" }, h("span", { class: "sr" }, label)));
    function draw() {
      const col = cols.find((c) => c[0] === tableState.key);
      const rows = PRES.slice().sort((a, b) => { const x = col[2](a), y = col[2](b); return (x < y ? -1 : x > y ? 1 : a.n[0] - b.n[0]) * tableState.dir; });
      ths.forEach((th) => { if (th.dataset.key) th.setAttribute("aria-sort", th.dataset.key === tableState.key ? (tableState.dir > 0 ? "ascending" : "descending") : "none"); });
      tbody.replaceChildren(...rows.map((p) => h("tr", null, cols.map(([key, , , cell]) => {
        if (key === "img") return h("td", { class: "t-img" }, portrait(p, ""));
        if (key === "name") return h("td", null, h("a", { href: `#/p/${p.id}` }, p.name));
        const v = cell(p);
        return h("td", null, v);
      }))));
    }
    main.append(h("div", { class: "tablewrap card" }, h("table", { class: "data" }, h("thead", null, h("tr", null, ths)), tbody)));
    draw();
  }

  // =====================================================================
  //  COMPARE
  // =====================================================================
  function viewCompare(seg, params) {
    document.title = "Compare — U.S. Presidents Reference";
    main.append(h("div", { class: "pagehead" }, h("h1", null, "Compare Two Presidents"),
      h("p", null, "Pick any two presidents to compare their backgrounds, elections, Congresses and achievements side by side.")));
    const mk = (val, label) => {
      const s = h("select", { "aria-label": label }, PRES.map((p) => h("option", { value: p.id }, `${p.n.join(" & ")}. ${p.name}`)));
      s.value = byId[val] ? val : "";
      return s;
    };
    const a = mk(params.get("a") || "lincoln", "First president"), b = mk(params.get("b") || "f-roosevelt", "Second president");
    const out = h("div");
    main.append(h("div", { class: "cmpsel" }, h("label", null, "First president", a), h("span", { class: "vs", "aria-hidden": "true" }, "vs."), h("label", null, "Second president", b)), out);
    function draw() {
      history.replaceState(null, "", `#/compare?a=${a.value}&b=${b.value}`);
      const A = byId[a.value], B = byId[b.value];
      const summaryCong = (p) => { const cs = congressesFor(p); const u = cs.filter((c) => govType(p, c)[0] === "unified").length; return `${u} of ${cs.length} Congresses unified with the president's party`; };
      const won = (p) => p.elections.filter((e) => (e.win || "").toLowerCase().includes(lastName(p).toLowerCase()) && !/vice president|appointed/i.test(e.ev) && !(p.id === "j-adams" && e.y !== 1796) && !(p.id === "jq-adams" && e.y === 1828)).map((e) => e.y);
      const rows = [
        ["", (p) => h("a", { href: `#/p/${p.id}` }, portrait(p, "cimg"))],
        ["Name", (p) => h("a", { href: `#/p/${p.id}` }, h("b", null, p.name))],
        ["Number", (p) => numLabel(p)],
        ["Party", (p) => partyPill(p)],
        ["Years in office", (p) => `${yearsLabel(p)} (${durationText(daysInOffice(p))})`],
        ["Era", (p) => (ERA[p.era] || {}).name],
        ["Age at inauguration", (p) => ageLabel(p)],
        ["Home state", (p) => p.state],
        ["Education", (p) => p.education],
        ["Career before", (p) => p.career],
        ["Presidential elections won", (p) => won(p).join(", ") || "None (succeeded to office)"],
        ["Congress", summaryCong],
        ["Supreme Court appointments", (p) => p.court.length ? p.court.map((c) => c[0]).join(", ") : "None"],
        ["Key legislation", (p) => h("ul", null, p.laws.slice(0, 4).map((l) => h("li", null, `${l[0]} (${l[1]})`)))],
        ["Foreign policy highlight", (p) => p.foreign[0]],
        ["Legacy", (p) => p.legacy],
      ];
      out.replaceChildren(h("div", { class: "tablewrap card" }, h("table", { class: "data cmp" },
        h("tbody", null, rows.map(([label, f]) => h("tr", null, h("th", { scope: "row" }, label), h("td", null, f(A)), h("td", null, f(B))))))));
    }
    a.addEventListener("change", draw); b.addEventListener("change", draw);
    draw();
  }

  // =====================================================================
  //  QUIZ (self-checking; nothing is saved or sent anywhere)
  // =====================================================================
  function maskNames(text, p) {
    let t = text;
    const words = new Set([p.name, ...p.name.split(" ").filter((w) => w.length > 2 && /^[A-Z]/.test(w) && !/^(Jr|Sr)\.?$/.test(w))]);
    [...words].sort((x, y) => y.length - x.length).forEach((w) => { t = t.split(w).join("____"); });
    return t;
  }
  function distractors(p, n = 3, bad = () => false) {
    const near = PRES.filter((o) => o !== p && !bad(o) && Math.abs(o.n[0] - p.n[0]) <= 10 && lastName(o) !== lastName(p));
    const pool = shuffle(near.length >= n ? near : PRES.filter((o) => o !== p && !bad(o)));
    return pool.slice(0, n);
  }
  function makeQuestion(pool) {
    const p = pick(pool);
    const types = ["number", "party", "law", "quote", "event", "fact", "vp"];
    if (p.court.length) types.push("court", "court");
    const type = pick(types);
    // "bad" removes distractors that would also be a correct answer (e.g. a VP who served two presidents)
    const nameOpts = (bad) => shuffle([p, ...distractors(p, 3, bad)]).map((o) => ({ label: o.name, right: o === p }));
    const link = { href: `#/p/${p.id}`, label: `Read about ${p.name}` };
    switch (type) {
      case "number": return { q: [`Who was the ${p.n.map(ordinal).join(" and ")} president of the United States?`], opts: nameOpts(), why: `${p.name} served ${yearsLabel(p)}.`, link };
      case "party": {
        const right = partyInfo(p).label;
        const others = shuffle(Object.values(X.parties).map((x) => x.label).filter((l) => l !== right && l !== "National Union" && (p.n[0] > 16 ? !["Federalist", "Democratic-Republican", "Whig", "No party"].includes(l) : true)));
        const opts = shuffle([right, ...others.slice(0, 3)]).map((l) => ({ label: l, right: l === right }));
        return { q: [`Which political party did ${p.name} belong to when he became president?`], opts, why: `${p.name}: ${p.party}.`, link };
      }
      case "law": {
        const laws = p.laws.filter((l) => !/^\(/.test(l[0]));
        if (!laws.length) return makeQuestion(pool);
        const l = pick(laws);
        return { q: [`Which president was in office when the `, h("b", null, l[0]), ` (${l[1]}) became law or took effect?`], opts: nameOpts((o) => o.laws.some((x) => x[0] === l[0])), why: `${l[0]}: ${l[2]}`, link };
      }
      case "court": {
        const c = pick(p.court);
        return { q: [`Which president appointed `, h("b", null, c[0]), ` to the Supreme Court as ${c[2]} (${c[1]})?`], opts: nameOpts((o) => o.court.some((x) => x[0] === c[0] && x[2] === c[2])), why: `${p.name} appointed ${c[0]}.${c[3] ? " " + c[3] + "." : ""}`, link };
      }
      case "quote": return { q: ["Who said this? ", h("q", null, maskNames(p.quote[0], p))], opts: nameOpts(), why: `${p.name}, ${p.quote[1]}.`, link };
      case "event": {
        const e = pick(p.events);
        const y0 = Number(e[0].slice(0, 4)), y1 = Number((e[0].match(/(\d{4})$/) || [0, y0])[1]);
        const overlaps = (o) => o.terms.some(([ts, te]) => yearOf(ts) <= y1 && (te ? yearOf(te) : 9999) >= y0);
        return { q: [`During which president's time in office did this happen? `, h("b", null, `(${e[0]}) `), maskNames(e[1], p)], opts: nameOpts(overlaps), why: `${e[0]}: ${e[1]}`, link };
      }
      case "fact": return { q: ["Which president is this fun fact about? ", maskNames(pick(p.facts), p)], opts: nameOpts(), why: `This fact is about ${p.name}.`, link };
      case "vp": {
        const vps = (p.vp || []).filter((v) => !/^None/.test(v));
        if (!vps.length) return makeQuestion(pool);
        const v = pick(vps);
        const vname = v.replace(/\s*\(.*$/, "");
        return { q: ["Which president had this vice president? ", h("b", null, vname)], opts: nameOpts((o) => (o.vp || []).some((x) => x.startsWith(vname))), why: `${v} served under ${p.name}.`, link };
      }
    }
    return makeQuestion(pool);
  }
  function viewQuiz() {
    document.title = "Quiz — U.S. Presidents Reference";
    main.append(h("div", { class: "pagehead" }, h("h1", null, "Test Yourself"),
      h("p", null, "A practice quiz built from this guide. Questions are random each time. Your answers are checked instantly and are not saved or sent anywhere.")));
    const wrap = h("div", { class: "quiz" });
    main.append(wrap);
    const eraSel = h("select", null, h("option", { value: "" }, "All eras"), X.eras.map((e) => h("option", { value: e.id }, `${e.name} (${e.years})`)));
    const lenSel = h("select", null, [5, 10, 15, 20].map((n) => h("option", { value: n }, `${n} questions`)));
    lenSel.value = "10";
    const startBtn = h("button", { class: "btn primary", type: "button" }, "Start quiz");
    const stage = h("div");
    wrap.append(h("div", { class: "card qsetup" }, h("label", null, "Era", eraSel), h("label", null, "Length", lenSel), startBtn), stage);

    startBtn.addEventListener("click", start);
    function start() {
      const pool = eraSel.value ? PRES.filter((p) => p.era === eraSel.value) : PRES;
      const total = Number(lenSel.value);
      let i = 0, score = 0;
      const seen = new Set();
      next();
      function next() {
        if (i >= total) return finish();
        let qq, tries = 0;
        do { qq = makeQuestion(pool); tries++; } while (seen.has(qq.why) && tries < 20);
        seen.add(qq.why);
        i++;
        const fb = h("div", { "aria-live": "polite" });
        const nextBtn = h("button", { class: "btn primary", type: "button", hidden: true, onclick: next }, i >= total ? "See my score" : "Next question →");
        const opts = h("div", { class: "opts", role: "group", "aria-label": "Answer choices" }, qq.opts.map((o) => h("button", { class: "opt", type: "button", onclick: (ev) => answer(ev.currentTarget, o) }, o.label)));
        function answer(btn, o) {
          opts.querySelectorAll("button").forEach((b, k) => { b.disabled = true; if (qq.opts[k].right) b.classList.add("right"); });
          if (o.right) { score++; fb.className = "feedback good"; fb.replaceChildren(h("b", null, "Correct! "), qq.why); }
          else { btn.classList.add("wrong"); fb.className = "feedback bad"; fb.replaceChildren(h("b", null, "Not quite. "), qq.why, " ", h("a", { href: qq.link.href }, qq.link.label)); }
          nextBtn.hidden = false; nextBtn.focus();
        }
        stage.replaceChildren(h("div", { class: "card qcard" },
          h("div", { class: "qprog" }, h("span", null, `Question ${i} of ${total}`), h("span", null, `Score: ${score}`)),
          h("div", { class: "qbar" }, h("i", { style: { width: `${((i - 1) / total) * 100}%` } })),
          h("p", { class: "qtext" }, qq.q), opts, fb, h("p", null, nextBtn)));
        stage.querySelector(".opt").focus();
      }
      function finish() {
        const pctScore = Math.round((score / total) * 100);
        const msg = pctScore === 100 ? "Perfect score. Impressive!" : pctScore >= 80 ? "Excellent work!" : pctScore >= 60 ? "Good job. Review the entries you missed and try again." : "Keep studying. Browse a few entries and try again.";
        stage.replaceChildren(h("div", { class: "card qcard" }, h("p", { class: "muted" }, "Your score"), h("p", { class: "score" }, `${score} / ${total}`), h("p", null, msg),
          h("button", { class: "btn primary", type: "button", onclick: start }, "Try another quiz")));
      }
    }
  }

  // =====================================================================
  //  GLOSSARY & SOURCES
  // =====================================================================
  function viewGuide() {
    document.title = "Glossary & Sources — U.S. Presidents Reference";
    main.append(h("div", { class: "pagehead" }, h("h1", null, "Glossary, Parties & Sources"),
      h("p", null, "Key terms for studying the presidency, the major political parties, and trusted places to research further.")));
    main.append(h("section", { class: "card sec" }, h("h2", null, "Political Parties"),
      h("div", { class: "parties" }, Object.entries(X.parties).map(([k, v]) => {
        const count = PRES.filter((p) => p.pk === k).length;
        return h("div", { class: `party-${k}` }, h("h3", null, v.label), h("p", { class: "small muted" }, `${count} president${count === 1 ? "" : "s"}`), h("p", null, v.text));
      }))));
    main.append(h("section", { class: "card sec", style: { marginTop: "16px" } }, h("h2", null, "Eras of American History"),
      h("dl", { class: "gl" }, X.eras.map((e) => [h("dt", null, `${e.name} (${e.years})`), h("dd", null, e.text)]))));
    const gl = X.glossary.slice().sort((a, b) => a[0].localeCompare(b[0]));
    main.append(h("section", { class: "card sec", style: { marginTop: "16px" } }, h("h2", null, "Glossary"),
      h("dl", { class: "gl" }, gl.map(([t, d]) => [h("dt", null, t), h("dd", null, d)]))));
    main.append(h("section", { class: "card sec", style: { marginTop: "16px" } }, h("h2", null, "Sources & Further Reading"),
      h("p", null, "These reliable sources were used to check the facts in this guide and are good places to continue your research:"),
      h("ul", { class: "src" }, X.sources.map(([t, u]) => h("li", null, h("a", { href: u, target: "_blank", rel: "noopener noreferrer" }, t)))),
      h("p", { class: "small muted" }, "Election percentages are rounded. Early elections (before 1824) had no national popular vote because many states let their legislatures choose electors. Information about the current presidency is up to date through early 2026.")));
  }

  render();
  main.focus({ preventScroll: true });
})();
