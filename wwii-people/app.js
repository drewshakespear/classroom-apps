// People of World War II: student encyclopedia.
// No database, no storage, no cookies, no network requests. Everything runs in the browser.
(() => {
  "use strict";
  const REF = window.WW2_REF, CREDITS = window.WW2_CREDITS || {};
  const PEOPLE = window.WW2_PEOPLE, BATTLES = window.WW2_BATTLES;
  const byId = new Map(PEOPLE.map((p) => [p.id, p]));
  const main = document.getElementById("main");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // ---------- helpers (text only, never HTML strings) ----------
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c);
    return e;
  }
  const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/Ł/g, "L").replace(/ø/g, "o").toLowerCase();
  const sortName = (p) => {
    const special = { "de-gaulle": "de gaulle", "george-vi": "george vi", "victor-emmanuel": "victor emmanuel", "pius-xii": "pius xii", wilhelmina: "wilhelmina", "ten-boom": "ten boom", "t-roosevelt-jr": "roosevelt, theodore", "xue-yue": "xue", "sun-li-jen": "sun", peng: "peng", "mackenzie-king": "king, william", king: "king, ernest",
      mao: "mao", chiang: "chiang", soong: "soong", selassie: "haile selassie", hirohito: "hirohito", "von-braun": "von braun", davis: "davis", manteuffel: "manteuffel", "e-roosevelt": "roosevelt, eleanor", roosevelt: "roosevelt, franklin" };
    return special[p.id] || fold(p.name.split(" ").pop());
  };
  PEOPLE.sort((a, b) => sortName(a).localeCompare(sortName(b)));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nation = (p) => REF.nations[p.nation];
  const side = (p) => REF.sides[p.side];

  function fmt(d) { const [y, m, day] = d.split("-").map(Number); return day ? `${MONTHS[m - 1]} ${day}, ${y}` : m ? `${MONTHS[m - 1]} ${y}` : String(y); }
  function fmtRange(s) {
    const [a, b] = s.split("/");
    if (!b) return fmt(a);
    const x = a.split("-").map(Number), y = b.split("-").map(Number);
    if (x[2] && y[2] && x[0] === y[0]) return x[1] === y[1] ? `${MONTHS[x[1] - 1]} ${x[2]}–${y[2]}, ${x[0]}` : `${MONTHS[x[1] - 1]} ${x[2]} – ${MONTHS[y[1] - 1]} ${y[2]}, ${x[0]}`;
    if (x[1] && y[1] && !x[2] && !y[2] && x[0] === y[0]) return `${MONTHS[x[1] - 1]}–${MONTHS[y[1] - 1]} ${x[0]}`;
    return `${fmt(a)} – ${fmt(b)}`;
  }
  const born = (p) => p.bornLabel || fmt(p.born);
  const died = (p) => p.diedLabel || (p.died ? fmt(p.died) : "Unknown");
  function ageAt(p, date) {
    const b = p.born.split("-").map(Number), d = date.split("-").map(Number);
    if (b.length < 3 || d.length < 2) return null;
    return d[0] - b[0] - (d[1] < b[1] || (d[1] === b[1] && (d[2] || 28) < b[2]) ? 1 : 0);
  }

  const initials = (p) => h("span", { class: "noimg", "aria-hidden": "true" }, p.name.split(/[ -]/).map((w) => w[0]).join("").slice(0, 3));
  function portrait(p, alt) {
    if (!CREDITS[p.id]) return initials(p);
    const img = h("img", { src: `img/${p.id}.jpg`, alt: alt == null ? `Portrait of ${p.name}` : alt, width: 400, height: 500, loading: "lazy", decoding: "async" });
    img.addEventListener("error", () => img.replaceWith(initials(p)), { once: true });
    return img;
  }
  const link = (p, text) => h("a", { href: `#/p/${p.id}` }, text || p.name);
  const head = (title, text) => h("header", { class: "head" }, h("h1", null, title), text && h("p", null, text));
  const field = (label, control, cls) => h("label", { class: `field ${cls || ""}` }, label, control);
  const select = (opts, value, onchange) => { const s = h("select", { onchange: (e) => onchange(e.target.value) }, opts.map(([v, t]) => h("option", { value: v }, t))); s.value = value; return s; };

  // ---------- battles each person fought in or directed ----------
  const battlesOf = new Map(PEOPLE.map((p) => [p.id, []]));
  for (const b of BATTLES) for (const [id, unit] of [...b.a, ...b.x]) battlesOf.get(id).push([b, unit]);

  // ---------- merged events: same title = same event, listed once with everyone in it ----------
  // Titles that happened to different people at different times are kept apart.
  const PERSONAL = /^(arrest|execution|resignation|surrender|meets hitler|removed from command|becomes prime minister|parachutes into france|deportation to auschwitz|escape over the pyrenees|war bond tour)$/i;
  const eventKey = (p, title) => title.toLowerCase() + (PERSONAL.test(title) ? "|" + p.id : "");
  const EVENTS = (() => {
    const m = new Map();
    for (const p of PEOPLE) for (const [date, title, text] of p.ev) {
      const k = eventKey(p, title);
      if (!m.has(k)) m.set(k, { title, date, who: [] });
      const e = m.get(k);
      e.who.push({ p, text, date });
      if (date < e.date) e.date = date;
    }
    return [...m.values()].sort((a, b) => a.date.localeCompare(b.date));
  })();
  const eventByTitle = new Map(EVENTS.map((e) => [eventKey(e.who[0].p, e.title), e]));

  // ---------- people (home) ----------
  const state = { q: "", side: "", cat: "", nation: "", battle: "", sort: "name" };
  const haystack = new Map(PEOPLE.map((p) => [p.id, fold([p.name, p.full, p.role, nation(p), p.clue, p.rank || "", ...p.ev.map((e) => e[1]), ...battlesOf.get(p.id).map(([b, u]) => `${b.name} ${u}`)].join(" "))]));

  function matches(p) {
    return (!state.side || p.side === state.side) && (!state.cat || p.cats.includes(state.cat)) && (!state.nation || p.nation === state.nation) && (!state.battle || battlesOf.get(p.id).some(([b]) => b.id === state.battle)) &&
      fold(state.q).split(/\s+/).every((w) => haystack.get(p.id).includes(w));
  }
  const SORTS = {
    name: () => 0, born: (a, b) => a.born.localeCompare(b.born),
    country: (a, b) => nation(a).localeCompare(nation(b))
  };
  function cover(p) {
    return h("li", null, h("a", { class: `cover s-${p.side}`, href: `#/p/${p.id}` },
      h("span", { class: "where" }, nation(p)), h("span", { class: "pic" }, portrait(p, "")),
      h("span", { class: "who" }, h("span", { class: "name" }, p.name), h("span", { class: "role" }, p.role))));
  }
  function viewPeople() {
    const count = h("p", { class: "soft", role: "status" }), list = h("div");
    const draw = () => {
      const r = PEOPLE.filter(matches).sort(SORTS[state.sort]);
      count.textContent = r.length === PEOPLE.length ? `Showing all ${r.length} people` : `Showing ${r.length} of ${PEOPLE.length} people`;
      list.replaceChildren(r.length ? h("ul", { class: "covers" }, r.map(cover))
        : h("div", { class: "empty" }, h("p", null, "Nobody matches that search. Try a last name, a country or a battle, or clear the filters."), h("div", { class: "actions" }, h("button", { class: "btn", type: "button", onclick: clear }, "Clear filters"))));
      sideBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === state.side)));
    };
    const clear = () => { Object.assign(state, { q: "", side: "", cat: "", nation: "", battle: "" }); route(); };
    const sideBtns = [["", "Everyone"], ...Object.entries(REF.sides).map(([k, v]) => [k, v.label])].map(([k, t]) => {
      const b = h("button", { type: "button", class: k && `s-${k}`, onclick: () => { state.side = k; draw(); } }, t); b.dataset.v = k; return b;
    });
    const nations = [...new Set(PEOPLE.map((p) => p.nation))].map((n) => [n, REF.nations[n]]).sort((a, b) => a[1].localeCompare(b[1]));
    main.replaceChildren(
      head("The people who shaped World War II", `${PEOPLE.length} leaders, commanders, resisters, scientists, victims and witnesses. Some did great good and some committed terrible crimes. Being listed here means a person mattered to the history of the war. It is not an honor.`),
      h("div", { class: "filters" },
        h("div", { class: "sides", role: "group", "aria-label": "Side in the war" }, sideBtns),
        h("div", { class: "row" },
          field("Search by name, country, unit or event", h("input", { type: "search", value: state.q, maxlength: 60, autocomplete: "off", oninput: (e) => { state.q = e.target.value.trim(); draw(); } }), "grow"),
          field("Role", select([["", "All roles"], ...Object.entries(REF.cats)], state.cat, (v) => { state.cat = v; draw(); })),
          field("Country", select([["", "All countries"], ...nations], state.nation, (v) => { state.nation = v; draw(); })),
          field("Battle", select([["", "All battles"], ...BATTLES.map((b) => [b.id, b.name])], state.battle, (v) => { state.battle = v; draw(); })),
          field("Sort by", select([["name", "Last name"], ["born", "Birth date"], ["country", "Country"]], state.sort, (v) => { state.sort = v; draw(); })),
          h("button", { class: "btn", type: "button", onclick: () => { location.hash = `#/p/${PEOPLE[Math.floor(Math.random() * PEOPLE.length)].id}`; } }, "Surprise me")),
        count),
      list);
    draw();
  }

  // ---------- entry ----------
  function questions(p) {
    const n = p.name, q = [];
    if (p.side === "axis") q.push(`What choices did ${n} have, and what were the consequences of the choices they made?`);
    else if (p.side === "resist") q.push(`What did ${n} risk or lose, and why do people still remember their story?`);
    else if (p.side === "neutral") q.push(`Was it possible to be truly neutral in World War II? Use ${n} as evidence.`);
    else q.push(`Which decision or action by ${n} mattered most to the outcome of the war? Explain with evidence.`);
    q.push(`How did ${n}'s life before the war shape what they did during it?`);
    if (p.debate) q.push("Read the historians' debate section. What kind of evidence would help settle the question?");
    if (p.rel.length) q.push(`Compare ${n} with ${byId.get(p.rel[0][0]).name}. How did their goals or beliefs differ?`);
    return q;
  }
  function citation(p) { return `"${p.name.replace(/\.$/, "")}." People of World War II, Classroom Apps, ${typeof window.location.host === "string" ? window.location.host : ""}/wwii-people/#/p/${p.id}.`; }

  function viewEntry(id) {
    const p = byId.get(id);
    if (!p) return main.replaceChildren(head("That entry doesn't exist", "The link may be out of date."), h("a", { class: "btn main", href: "#/" }, "See all people"));
    const c = CREDITS[p.id], i = PEOPLE.indexOf(p), prev = PEOPLE[(i - 1 + PEOPLE.length) % PEOPLE.length], next = PEOPLE[(i + 1) % PEOPLE.length];
    const secs = [];
    const sec = (title, ...kids) => { const s = h("section", { tabindex: "-1" }, h("h2", null, title), kids); secs.push([title, s]); return s; };
    const fact = (k, v) => v && h("div", null, h("dt", null, k), h("dd", null, v));
    const age39 = ageAt(p, "1939-09-01"), ageD = p.died && ageAt(p, p.died);
    const copyMsg = h("span", { role: "status", class: "soft" });

    const body = h("div", { class: "body" },
      sec("Overview", h("p", { class: "prose" }, p.sum), h("div", { class: "why" }, h("h3", null, "Why this person matters"), h("p", { class: "prose" }, p.why))),
      battlesOf.get(p.id).length ? sec("Battles and commands", h("table", { class: "jobs" }, h("tbody", null, battlesOf.get(p.id).map(([b, u]) => h("tr", null, h("th", { scope: "row" }, b.y.slice(0, 4)), h("td", null, h("a", { href: `#/battles/${b.id}` }, b.name), h("span", { class: "unit" }, u))))))) : null,
      p.quote && sec("In their own words", h("blockquote", null, h("p", null, `“${p.quote[0]}”`), h("footer", null, p.quote[1]))),
      sec("Positions held", h("table", { class: "jobs" }, h("tbody", null, p.pos.map(([y, t]) => h("tr", null, h("th", { scope: "row" }, y), h("td", null, t)))))),
      sec("Key events", h("ol", { class: "line" }, p.ev.map(([d, t, x]) => {
        const others = eventByTitle.get(eventKey(p, t)).who.filter((w) => w.p !== p);
        return h("li", null, h("time", null, fmtRange(d)), h("h3", { style: "margin:0 0 3px" }, t), h("p", { class: "prose" }, x),
          others.length ? h("p", { class: "also" }, "Also involved: ", others.map((o, j) => [j ? ", " : "", link(o.p)])) : null);
      }))),
      sec("Loyalties and beliefs", h("h3", null, "Loyalties"), h("p", { class: "prose" }, p.loyal), h("h3", null, "Ideology and beliefs"), h("p", { class: "prose" }, p.ideas)),
      sec("Life before the war", h("p", { class: "prose" }, p.before)),
      sec("After the war and legacy", h("p", { class: "prose" }, p.after)),
      sec(p.side === "axis" || p.side === "resist" || p.cats.includes("holocaust") ? "Lesser-known facts" : "Fun and surprising facts", h("ul", { class: "plain prose" }, p.facts.map((f) => h("li", null, f)))),
      p.debate && sec("What historians debate", h("p", { class: "prose" }, p.debate)),
      sec("Connections", h("ul", { class: "rel" }, p.rel.map(([r, t]) => { const o = byId.get(r); return h("li", null, h("a", { href: `#/p/${r}`, class: `s-${o.side}` }, portrait(o, ""), h("span", null, h("strong", null, o.name), t))); }))),
      sec("Think about it", h("ul", { class: "plain prose" }, questions(p).map((q) => h("li", null, q)))),
      sec("Read more and cite this page",
        h("ul", { class: "plain prose" }, p.read.map(([a, t, y]) => h("li", null, `${a}, `, h("em", null, t), `, ${y}.`)),
          (c && c.wiki) || p.wiki ? h("li", null, "Quick background: ", h("a", { href: `https://en.wikipedia.org/wiki/${encodeURIComponent((p.wiki || c.wiki).replace(/ /g, "_"))}`, target: "_blank", rel: "noopener noreferrer" }, "Wikipedia article"), " (use its footnotes to find stronger sources).") : null),
        h("h3", null, "Suggested citation"), h("p", { class: "cite" }, citation(p)),
        h("div", { class: "actions" },
          h("button", { class: "btn", type: "button", onclick: async () => { try { await navigator.clipboard.writeText(citation(p)); copyMsg.textContent = "Citation copied"; } catch { copyMsg.textContent = "Select the citation above and copy it."; } } }, "Copy citation"),
          h("button", { class: "btn", type: "button", onclick: () => window.print() }, "Print this entry"),
          h("a", { class: "btn", href: `#/compare/${p.id}/${p.rel[0][0]}` }, `Compare with ${byId.get(p.rel[0][0]).name}`), copyMsg)),
      h("div", { class: "turn" }, h("span", null, "Previous: ", link(prev)), h("span", null, "Next: ", link(next))));

    const aside = h("aside", { class: "side", "aria-label": "Quick facts" },
      h("figure", null, portrait(p), !c ? h("figcaption", null, p.photoNote || "No freely licensed portrait was found.", p.photoLink ? [" ", h("a", { href: p.photoLink, target: "_blank", rel: "noopener noreferrer" }, "See a photo")] : null) : h("figcaption", null, "Image: ", c.artist ? `${c.artist}. ` : "", c.license, ". ", h("a", { href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.file.replace(/ /g, "_"))}`, target: "_blank", rel: "noopener noreferrer" }, "Source"), " (cropped).")),
      h("dl", { class: "facts" },
        fact("Full name", p.full), fact("Say it", p.say), fact("Country", nation(p)), fact("Side", side(p).label), fact("Main role in the war", p.role), fact("Rank", p.rank),
        fact("Born", `${born(p)}, ${p.bornAt}`), fact("Died", `${died(p)}${ageD ? ` (age ${ageD})` : ""}. ${p.diedAt}`), fact("Age when war began in Europe", age39 != null && age39), fact("Fields", p.cats.map((k) => REF.cats[k]).join(", "))),
      h("div", { class: "jump" }, h("h2", null, "On this page"), secs.map(([t, s]) => h("button", { type: "button", onclick: () => { s.scrollIntoView(); s.focus({ preventScroll: true }); } }, t))));

    main.replaceChildren(
      h("div", { class: `entry-band s-${p.side}` }, h("a", { href: "#/" }, "All people"), h("h1", null, p.name), h("p", { class: "role" }, `${p.role}, ${nation(p)}`)),
      h("div", { class: `entry s-${p.side}` }, aside, body));
    document.title = `${p.name} | People of World War II`;
  }

  // ---------- collections ----------
  function viewCollections() {
    main.replaceChildren(head("Collections", "People grouped by theme, each with a question for class discussion or a short essay."),
      h("div", { class: "coll" }, REF.collections.map((c) => h("article", null, h("h2", null, c.name), h("p", { class: "prose" }, c.text),
        h("ul", { class: "faces" }, c.people.map((id) => { const p = byId.get(id); return h("li", null, h("a", { href: `#/p/${id}`, class: `s-${p.side}` }, portrait(p, ""), p.name)); })),
        h("p", { class: "ask" }, h("strong", null, "Discuss: "), c.ask),
        c.apps.length ? h("p", null, "Explore more: ", c.apps.map(([s, t], i) => [i ? ", " : "", h("a", { href: `../${s}/` }, t)])) : null))));
  }

  // ---------- battles ----------
  function viewBattles(id) {
    const cards = new Map();
    const col = (label, list, cls) => h("div", null, h("h3", null, label), list.length ? h("ul", { class: "orders" }, list.map(([pid, unit]) => { const p = byId.get(pid); return h("li", null, h("a", { href: `#/p/${pid}`, class: `s-${p.side}` }, portrait(p, ""), h("span", null, h("strong", null, p.name), unit))); })) : h("p", { class: "soft" }, "No one from this side has an entry yet."));
    const list = BATTLES.map((b) => { const c = h("article", { tabindex: "-1" }, h("h2", null, b.name), h("p", { class: "soft" }, `${b.when}. ${b.place}`), h("p", { class: "prose" }, b.text), h("p", null, h("strong", null, "Result: "), b.result),
      h("div", { class: "versus" }, col("Allies and resistance", b.a), col("Axis", b.x)), b.app ? h("p", null, "Explore more: ", h("a", { href: `../${b.app[0]}/` }, b.app[1])) : null); cards.set(b.id, c); return c; });
    const go = (c) => { c.scrollIntoView(); c.focus({ preventScroll: true }); };
    main.replaceChildren(head("Battles and commanders", "Who led which forces in the major battles and campaigns, in the order that they began."),
      h("div", { class: "filters" }, field("Go to a battle", select([["", "Choose a battle"], ...BATTLES.map((b) => [b.id, b.name])], id || "", (v) => { if (v) go(cards.get(v)); }))),
      h("div", { class: "coll" }, list));
    if (cards.has(id)) return () => go(cards.get(id));
  }

  // ---------- events ----------
  const evState = { side: "", q: "" };
  function viewEvents() {
    const out = h("div"), jump = h("div", { class: "years" });
    const draw = () => {
      const groups = new Map();
      for (const e of EVENTS) {
        const who = e.who.filter((w) => !evState.side || w.p.side === evState.side);
        if (!who.length || !fold(`${e.title} ${who.map((w) => w.p.name + " " + w.text).join(" ")}`).includes(fold(evState.q))) continue;
        const y = e.date.slice(0, 4); if (!groups.has(y)) groups.set(y, []); groups.get(y).push([e, who]);
      }
      const secs = [...groups].map(([y, list]) => [y, h("section", { class: "year" }, h("h2", null, y), h("ol", { class: "line" }, list.map(([e, who]) =>
        h("li", null, h("time", null, fmtRange(e.date)), h("h3", null, e.title), who.length === 1 ? h("p", { class: "prose" }, who[0].text) : null,
          h("div", { class: "chips" }, who.map((w) => h("a", { class: `chip s-${w.p.side}`, href: `#/p/${w.p.id}` }, w.p.name)))))))]);
      jump.replaceChildren(...secs.map(([y, s]) => h("button", { type: "button", class: "btn", onclick: () => s.scrollIntoView() }, y)));
      out.replaceChildren(...(secs.length ? secs.map((s) => s[1]) : [h("p", { class: "empty" }, "No events match. Try a shorter search.")]));
    };
    main.replaceChildren(head("Events and the people in them", "Every key event from every entry, in date order. Choose a name to see that person's part in it."),
      h("div", { class: "filters" }, h("div", { class: "row" },
        field("Search events", h("input", { type: "search", value: evState.q, maxlength: 60, autocomplete: "off", oninput: (e) => { evState.q = e.target.value.trim(); draw(); } }), "grow"),
        field("Side", select([["", "Everyone"], ...Object.entries(REF.sides).map(([k, v]) => [k, v.label])], evState.side, (v) => { evState.side = v; draw(); }))), jump), out);
    draw();
  }

  // ---------- compare ----------
  function viewCompare(a, b) {
    const A = byId.get(a) || byId.get("churchill"), B = byId.get(b) || byId.get("hitler");
    const opts = PEOPLE.map((p) => [p.id, p.name]);
    const go = (x, y) => { location.hash = `#/compare/${x}/${y}`; };
    const row = (label, f) => h("tr", null, h("th", { scope: "row" }, label), h("td", null, f(A)), h("td", null, f(B)));
    main.replaceChildren(head("Compare two people"),
      h("div", { class: "filters" }, h("div", { class: "row" }, field("First person", select(opts, A.id, (v) => go(v, B.id))), field("Second person", select(opts, B.id, (v) => go(A.id, v))))),
      h("div", { class: "scroll" }, h("table", { class: "data cmp" },
        h("thead", null, h("tr", null, h("td"), h("th", { scope: "col", class: `s-${A.side}` }, A.name), h("th", { scope: "col", class: `s-${B.side}` }, B.name))),
        h("tbody", null, row("Portrait", (p) => portrait(p)), row("Country", nation), row("Side", (p) => side(p).label), row("Role", (p) => p.role), row("Born", (p) => `${born(p)}, ${p.bornAt}`), row("Died", (p) => `${died(p)}, ${p.diedAt}`),
          row("Why they matter", (p) => p.why), row("Loyalties", (p) => p.loyal), row("Beliefs", (p) => p.ideas), row("Before the war", (p) => p.before), row("Battles", (p) => battlesOf.get(p.id).length ? h("ul", { class: "plain" }, battlesOf.get(p.id).map(([b, u]) => h("li", null, `${b.name}: ${u}`))) : "None listed"), row("Key events", (p) => h("ul", { class: "plain" }, p.ev.map((e) => h("li", null, `${e[1]} (${e[0].slice(0, 4)})`)))),
          row("After the war", (p) => p.after), row("Full entry", (p) => link(p, `Read about ${p.name}`))))));
  }

  // ---------- table ----------
  const tb = { k: "name", dir: 1 };
  function viewTable() {
    const cols = [["name", "Name", sortName], ["country", "Country", nation], ["side", "Side", (p) => side(p).label], ["role", "Role", (p) => p.role], ["born", "Born", (p) => p.born], ["died", "Died", (p) => p.died || "9999"], ["age", "Age in September 1939", (p) => String(ageAt(p, "1939-09-01") ?? 0).padStart(3, "0")]];
    const f = cols.find((c) => c[0] === tb.k)[2];
    const rows = PEOPLE.slice().sort((a, b) => tb.dir * f(a).localeCompare(f(b)));
    main.replaceChildren(head("Everyone in one table", "Choose a column heading to sort."),
      h("div", { class: "scroll" }, h("table", { class: "data" },
        h("thead", null, h("tr", null, cols.map(([k, t]) => h("th", { scope: "col", "aria-sort": tb.k === k ? (tb.dir > 0 ? "ascending" : "descending") : null }, h("button", { type: "button", "data-k": k, onclick: () => { tb.dir = tb.k === k ? -tb.dir : 1; tb.k = k; viewTable(); main.querySelector(`[data-k="${k}"]`).focus(); } }, t, tb.k === k ? (tb.dir > 0 ? " ▲" : " ▼") : ""))))),
        h("tbody", null, rows.map((p) => h("tr", null, h("td", { class: `key s-${p.side}` }, link(p)), h("td", null, nation(p)), h("td", null, side(p).short), h("td", null, p.role), h("td", null, born(p)), h("td", null, died(p)), h("td", null, ageAt(p, "1939-09-01") ?? "about 20")))))));
  }

  // ---------- quiz ----------
  const LEN = 10;
  function makeQuiz(sideKey) {
    const pool = PEOPLE.filter((p) => !sideKey || p.side === sideKey);
    return shuffle(pool.slice()).slice(0, LEN).map((p, i) => {
      const near = shuffle(PEOPLE.filter((o) => o !== p && o.side === p.side && o.cats.some((c) => p.cats.includes(c))));
      const rest = shuffle(PEOPLE.filter((o) => o !== p && !near.includes(o)));
      return { p, photo: i % 3 === 2 && !!CREDITS[p.id], opts: shuffle([p, ...near.concat(rest).slice(0, 3)]) };
    });
  }
  function viewQuiz() {
    const box = h("div", { class: "quiz", tabindex: "-1" });
    let qs, n, score, missed, chosen = "";
    const start = () => { qs = makeQuiz(chosen); n = 0; score = 0; missed = []; ask(); };
    const intro = () => box.replaceChildren(h("h2", null, "Ten questions"), h("p", { class: "ask" }, "Match people to what they did, and recognize faces. You get new questions each time. Your score is not saved or sent anywhere."),
      h("div", { class: "row" }, field("Questions about", select([["", "Everyone"], ["allied", "Allied powers"], ["axis", "Axis powers and collaborators"], ["resist", "Resisters, rescuers and witnesses"]], chosen, (v) => { chosen = v; })), h("button", { class: "btn main", type: "button", onclick: start }, "Start quiz")));
    const ask = () => {
      const { p, photo, opts } = qs[n], after = h("div", { class: "verdict", role: "status" });
      const btns = opts.map((o) => h("button", { type: "button", onclick: () => {
        const ok = o === p; if (ok) score++; else missed.push(p);
        btns.forEach((b, i) => { b.disabled = true; if (opts[i] === p) b.classList.add("right"); else if (opts[i] === o) b.classList.add("wrong"); });
        const nx = h("button", { class: "btn main", type: "button", onclick: () => { n++; if (n < qs.length) ask(); else done(); } }, n + 1 < qs.length ? "Next question" : "See your score");
        after.replaceChildren(h("strong", null, ok ? "Correct." : `Not quite. The answer is ${p.name}.`), h("p", null, p.why), h("div", { class: "actions" }, nx));
        nx.focus();
      } }, o.name));
      box.replaceChildren(h("p", { class: "soft" }, `Question ${n + 1} of ${qs.length}. Score: ${score}`), h("p", { class: "ask" }, photo ? "Who is this?" : `Who fits this description? ${p.clue}.`),
        photo ? portrait(p, "Portrait of the person to identify") : "", h("div", { class: "opts" }, btns), after);
      box.focus({ preventScroll: true });
    };
    const done = () => { box.replaceChildren(h("h2", null, `You scored ${score} out of ${qs.length}`),
      missed.length ? h("div", null, h("p", { class: "ask" }, "Review the people you missed:"), h("ul", { class: "plain" }, missed.map((p) => h("li", null, link(p))))) : h("p", { class: "ask" }, "You got every question right."),
      h("div", { class: "actions" }, h("button", { class: "btn main", type: "button", onclick: start }, "Try ten more"), h("button", { class: "btn", type: "button", onclick: intro }, "Change topic"))); box.focus({ preventScroll: true }); };
    main.replaceChildren(head("Quiz"), box);
    intro();
  }

  // ---------- glossary and about ----------
  const viewGlossary = () => main.replaceChildren(head("Glossary", "Words and ideas that come up in the entries."), h("dl", { class: "gloss" }, REF.glossary.map(([t, d]) => h("div", null, h("dt", null, t), h("dd", null, d)))));
  function viewAbout() {
    const s = (t, ...k) => h("section", null, h("h2", null, t), k), p = (t) => h("p", { class: "prose" }, t);
    main.replaceChildren(head("About this guide"), h("div", { class: "about" },
      s("What the colors mean", h("ul", { class: "key" }, Object.entries(REF.sides).map(([k, v]) => h("li", { class: `s-${k}` }, h("strong", null, v.label), h("br"), v.note)))),
      s("Why these people", p("The list balances top leaders with people whose stories show what the war meant: soldiers, spies, victims, rescuers, scientists and protesters. A large share are officers who led important units in important battles. It is not complete. Millions of people shaped the war, and most of their names are not in any encyclopedia."),
        p("Sorting people into sides simplifies real life. Some people changed sides, served one country while saving people from another, or were persecuted by their own government. Read each entry before you judge the label.")),
      s("How to use the information", p("Death tolls and other wartime figures are estimates, and different historians give different numbers. Words like 'about' and 'estimated' are there on purpose. When an entry says that a story is told or reported, treat it with extra care."),
        p("For a research paper, start here and then use the books listed at the end of each entry. Compare at least two sources before you rely on a fact. Dates for events in the Pacific are usually given in U.S. time.")),
      s("Sources", p("Entries were written for this guide from general historical knowledge and checked against reference articles on Wikipedia. The books under 'Read more' are standard biographies and histories for going deeper. Portraits come from Wikimedia Commons and are in the public domain or freely licensed. The credit and license appear under each picture.")),
      s("Privacy", p("The guide does not ask for your name or save anything about you."))));
  }

  // ---------- routing ----------
  const VIEWS = { "": ["people", viewPeople, "People"], p: ["people", viewEntry], collections: ["collections", viewCollections, "Collections"], battles: ["battles", viewBattles, "Battles"], events: ["events", viewEvents, "Events"], compare: ["compare", viewCompare, "Compare"],
    table: ["table", viewTable, "Table"], quiz: ["quiz", viewQuiz, "Quiz"], glossary: ["glossary", viewGlossary, "Glossary"], about: ["about", viewAbout, "About"] };
  let first = true;
  function route() {
    const parts = window.location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent), v = VIEWS[parts[0]] || VIEWS[""];
    document.title = v[2] && v[0] !== "people" ? `${v[2]} | People of World War II` : "People of World War II";
    document.querySelectorAll("[data-nav]").forEach((a) => { if (a.dataset.nav === v[0]) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    const after = v[1](...parts.slice(1));
    window.scrollTo(0, 0);
    if (typeof after === "function") after(); else if (!first) main.focus({ preventScroll: true });
    first = false;
  }
  window.addEventListener("hashchange", route);
  document.getElementById("skip").addEventListener("click", (e) => { e.preventDefault(); main.focus(); });

  const themeBtn = document.getElementById("themeBtn"), rootEl = document.documentElement;
  const setTheme = (t) => { rootEl.dataset.theme = t; themeBtn.textContent = t === "dark" ? "Light mode" : "Dark mode"; };
  setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  themeBtn.addEventListener("click", () => setTheme(rootEl.dataset.theme === "dark" ? "light" : "dark"));
  route();
})();
