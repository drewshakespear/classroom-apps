/* You Decide: Intervening in Korea — a decision simulation.
   Runs entirely in the browser: no database, no storage, no network requests.
   Choices live only in this page's memory and are gone when the tab closes.
   All text is added with textContent (never innerHTML). */
(function () {
  "use strict";
  var D = window.KW_DATA;
  var MAP = window.KW_MAP;
  var main = document.getElementById("main");
  var SVGNS = "http://www.w3.org/2000/svg";
  var mapCount = 0;

  var VIEWS = [
    { id: "start", label: "Start" },
    { id: "background", label: "Background" },
    { id: "role", label: "Your Role" },
    { id: "p1", label: "Phase 1" },
    { id: "p2", label: "Phase 2" },
    { id: "p3", label: "Phase 3" },
    { id: "after", label: "After the War" },
    { id: "worksheet", label: "My Worksheet" }
  ];
  var STEPS = ["Situation & Sources", "My Recommendation", "Group Decision", "What Happened"];

  var state = {
    view: "start",
    role: null,
    phases: {},
    check: {}
  };
  D.phases.forEach(function (p) {
    state.phases[p.id] = { step: 0, mine: null, evidence: [], why: "", group: null, happy: null, upset: null, revealed: false, event: 0, open: {} };
  });

  /* ---------- helpers ---------- */
  function el(tag, attrs, kids) { var e = document.createElement(tag); setAttrs(e, attrs); add(e, kids); return e; }
  function svg(tag, attrs, kids) { var e = document.createElementNS(SVGNS, tag); setAttrs(e, attrs); add(e, kids); return e; }
  function setAttrs(e, attrs) {
    if (!attrs) return;
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    });
  }
  function add(e, kids) {
    if (kids === null || kids === undefined || kids === false) return;
    if (!Array.isArray(kids)) kids = [kids];
    kids.forEach(function (k) {
      if (k === null || k === undefined || k === false) return;
      if (Array.isArray(k)) { add(e, k); return; }
      e.appendChild(typeof k === "string" || typeof k === "number" ? document.createTextNode(String(k)) : k);
    });
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function roleById(id) { for (var i = 0; i < D.roles.length; i++) if (D.roles[i].id === id) return D.roles[i]; return null; }
  function phaseById(id) { for (var i = 0; i < D.phases.length; i++) if (D.phases[i].id === id) return D.phases[i]; return null; }
  function optById(phase, id) { for (var i = 0; i < phase.options.length; i++) if (phase.options[i].id === id) return phase.options[i]; return null; }
  function btn(label, cls, onclick, extra) {
    var a = { type: "button", class: "btn " + (cls || ""), onclick: onclick };
    if (extra) Object.keys(extra).forEach(function (k) { a[k] = extra[k]; });
    return el("button", a, label);
  }
  function bullets(list) { return el("ul", { class: "bullets" }, list.map(function (t) { return el("li", { text: t }); })); }

  function go(view, opts) {
    state.view = view;
    render();
    if (!opts || !opts.keepScroll) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }

  /* ---------- header nav + theme ---------- */
  var nav = document.getElementById("mainnav");
  VIEWS.forEach(function (v) {
    nav.appendChild(el("button", { type: "button", "data-go": v.id, onclick: function () { go(v.id); } }, v.label));
  });
  function updateNav() {
    Array.prototype.forEach.call(nav.querySelectorAll("button"), function (b) {
      var id = b.getAttribute("data-go");
      if (id === state.view) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
      var p = state.phases[id];
      b.classList.toggle("done", Boolean(p && p.revealed) || (id === "role" && Boolean(state.role)));
    });
    var chip = document.getElementById("roleChip");
    var r = roleById(state.role);
    if (r) { chip.hidden = false; chip.textContent = r.icon + " " + r.name; }
    else chip.hidden = true;
  }
  document.getElementById("roleChip").addEventListener("click", function () { go("role"); });
  document.getElementById("themeBtn").addEventListener("click", function () {
    var root = document.documentElement;
    var dark = root.getAttribute("data-theme") ? root.getAttribute("data-theme") === "dark"
      : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.setAttribute("data-theme", dark ? "light" : "dark");
  });

  /* ---------- map ---------- */
  var RAD = Math.PI / 180;
  function ym(lat) { return Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)); }
  var K = MAP.width / ((MAP.lon1 - MAP.lon0) * RAD);
  function px(ll) { return [K * (ll[0] - MAP.lon0) * RAD, K * (ym(MAP.lat1) - ym(ll[1]))]; }
  function pts(list) { return list.map(function (ll) { var p = px(ll); return p[0].toFixed(1) + " " + p[1].toFixed(1); }); }
  function linePath(list) { return "M" + pts(list).join("L"); }
  function southPoly(front) {
    var all = front.concat([[MAP.lon1 + 1, MAP.lat0 - 1], [MAP.lon0 - 1, MAP.lat0 - 1]]);
    return "M" + pts(all).join("L") + "Z";
  }
  function frontFor(split) {
    if (split === "dmz") {
      var d = MAP.dmz;
      return [[MAP.lon0 - 1, 37.62], [126.35, 37.62], [126.6, 37.75]].concat(d).concat([[129.0, d[d.length - 1][1]], [MAP.lon1 + 1, d[d.length - 1][1]]]);
    }
    return D.fronts[split];
  }
  function curve(list) {
    var p = list.map(px);
    if (p.length === 2) return "M" + p[0].join(" ") + "L" + p[1].join(" ");
    return "M" + p[0].join(" ") + "Q" + p[1].join(" ") + " " + p[2].join(" ");
  }

  function renderMap(key) {
    var m = D.maps[key];
    var id = "m" + (++mapCount);
    var korea = MAP.land.filter(function (l) { return l.id === "korea"; })[0];
    var s = svg("svg", { viewBox: "40 40 580 920", class: "map", role: "img", "aria-label": "Map: " + m.caption });
    s.appendChild(svg("title", { text: "Map: " + m.caption }));
    var defs = svg("defs");
    defs.appendChild(svg("clipPath", { id: id + "k" }, svg("path", { d: korea.d })));
    ["red", "blue"].forEach(function (side) {
      defs.appendChild(svg("marker", { id: id + side, viewBox: "0 0 10 10", refX: 6, refY: 5, markerWidth: 4, markerHeight: 4, orient: "auto-start-reverse" },
        svg("path", { d: "M0 0L10 5L0 10z", class: "arrowhead " + side })));
    });
    s.appendChild(defs);
    s.appendChild(svg("rect", { x: 0, y: 0, width: MAP.width, height: MAP.height, class: "sea" }));
    MAP.land.forEach(function (l) {
      if (l.id !== "korea") s.appendChild(svg("path", { d: l.d, class: "land " + l.id }));
    });

    // Korea: communist-held (red) underneath, UN/South Korea-held (blue) clipped on top.
    s.appendChild(svg("path", { d: korea.d, class: "korea red" }));
    var blue;
    if (m.split === "pusan") blue = "M" + pts(D.pusan).join("L") + "Z";
    else blue = southPoly(frontFor(m.split));
    s.appendChild(svg("path", { d: blue, class: "korea blue", "clip-path": "url(#" + id + "k)" }));
    s.appendChild(svg("path", { d: korea.d, class: "coast" }));

    // 38th parallel (always shown), front line, DMZ
    var p38 = px([MAP.lon0, 38])[1];
    s.appendChild(svg("line", { x1: 60, x2: 600, y1: p38, y2: p38, class: "p38" }));
    s.appendChild(svg("text", { x: 596, y: p38 - 6, class: "p38-label", "text-anchor": "end", text: "38th parallel" }));
    if (m.split === "pusan") s.appendChild(svg("path", { d: linePath(D.pusan.slice(0, 1).concat(D.pusan.slice(4))), class: "front", "clip-path": "url(#" + id + "k)" }));
    else if (m.split === "dmz") s.appendChild(svg("path", { d: linePath(MAP.dmz), class: "front dmz" }));
    else if (m.split !== "p38") s.appendChild(svg("path", { d: linePath(D.fronts[m.split]), class: "front", "clip-path": "url(#" + id + "k)" }));

    // country / sea labels
    [["CHINA", [125.0, 41.95]], ["SOVIET UNION", [130.55, 42.95], "end"], ["JAPAN", [130.75, 33.55]],
      ["Yellow Sea", [124.5, 36.6], null, "sea-label"], ["Sea of Japan", [130.3, 38.6], null, "sea-label"]].forEach(function (c) {
      var p = px(c[1]);
      s.appendChild(svg("text", { x: p[0], y: p[1], class: c[3] || "country", "text-anchor": c[2] || "middle", text: c[0] }));
    });

    (m.arrows || []).forEach(function (a) {
      s.appendChild(svg("path", { d: curve(a.pts), class: "arrow " + a.side, "marker-end": "url(#" + id + a.side + ")" }));
    });

    (m.places || []).forEach(function (k) {
      var pl = D.places[k];
      var p = px(pl.ll);
      var g = svg("g", { class: "place" + (pl.capital ? " capital" : "") });
      if (k === "chosin") g.appendChild(svg("ellipse", { cx: p[0], cy: p[1], rx: 7, ry: 4, class: "lake" }));
      else g.appendChild(svg("circle", { cx: p[0], cy: p[1], r: pl.capital ? 5.5 : 4 }));
      g.appendChild(svg("text", { x: p[0] + (pl.dx || 8), y: p[1] + 5, "text-anchor": pl.anchor || "start", text: pl.name }));
      s.appendChild(g);
    });
    (m.labels || []).forEach(function (l) {
      var p = px(l.ll);
      s.appendChild(svg("text", { x: p[0], y: p[1], "text-anchor": l.anchor || "middle",
        class: "map-label " + (l.side || "region") + (l.italic ? " italic" : ""), text: l.text }));
    });
    return s;
  }

  function mapFigure(key) {
    var m = D.maps[key];
    return el("figure", { class: "mapfig" }, [
      renderMap(key),
      el("figcaption", null, [
        el("strong", { text: m.caption }),
        el("span", { class: "legend" }, [
          el("span", { class: "key blue" }), "UN & South Korea",
          el("span", { class: "key red" }), "North Korea" + (key === "nov1950" || key === "dec1950" || key === "mid1951" ? " & China" : "")
        ])
      ])
    ]);
  }

  /* ---------- views ---------- */
  function viewStart() {
    return [
      el("section", { class: "hero" }, [
        el("p", { class: "eyebrow", text: "Unit 2 · The Cold War Turns Hot" }),
        el("h1", { text: "You Decide: Intervening in Korea" }),
        el("p", { class: "lead", text: "It is June 1950. You are one of President Harry S. Truman’s advisors. Over three phases of the Korean War, your group will read primary sources, argue from your role, and recommend what the President should do. Then you’ll find out what really happened." })
      ]),
      el("div", { class: "grid2" }, [
        el("div", { class: "card dilemma" }, [
          el("p", { class: "eyebrow", text: "Core dilemma" }),
          el("p", { class: "big-q", text: D.coreDilemma })
        ]),
        el("div", { class: "card" }, [
          el("p", { class: "eyebrow", text: "Daily objective" }),
          el("p", { class: "objective", text: D.objective })
        ])
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "How it works" }),
        el("ol", { class: "how" }, [
          el("li", null, [el("strong", { text: "Get in groups of 4." }), " Each group is President Truman’s inner circle."]),
          el("li", null, [el("strong", { text: "Choose your role." }), " Each person in your group takes a different role: the Diplomat, the General, the Intelligence Analyst, or the Politician."]),
          el("li", null, [el("strong", { text: "For each phase:" }), " read the situation and primary sources, make your own recommendation, discuss, and record your group’s decision."]),
          el("li", null, [el("strong", { text: "See what actually happened" }), " and compare it with your group’s choice."]),
          el("li", null, [el("strong", { text: "Fill in your worksheet." }), " The My Worksheet page collects everything you need for the “Intervening in Korea” assignment."])
        ]),
        el("p", { class: "muted small", text: "Nothing you choose is saved or sent anywhere. If you close or refresh this tab, your choices are cleared, so write them on your worksheet as you go." })
      ]),
      el("div", { class: "actions" }, [
        btn("Skip to choosing a role", "ghost", function () { go("role"); }),
        btn("Start with the background →", "primary big", function () { go("background"); })
      ])
    ];
  }

  function viewBackground() {
    var b = D.background;
    return [
      el("p", { class: "eyebrow", text: "Background" }),
      el("h1", { text: "How did Korea get here?" }),
      el("div", { class: "card" }, [el("h2", { text: b[0].title }), bullets(b[0].points)]),
      el("div", { class: "split" }, [
        el("div", null, [
          el("div", { class: "card" }, [el("h2", { text: b[1].title }), bullets(b[1].points)])
        ]),
        mapFigure("1948")
      ]),
      el("div", { class: "card telegram" }, [
        el("p", { class: "eyebrow", text: "Primary source · June 24, 1950" }),
        el("h2", { text: D.telegram.title }),
        el("p", { class: "tele-text", text: D.telegram.text })
      ]),
      el("div", { class: "card" }, [el("h2", { text: b[2].title }), bullets(b[2].points)]),
      el("div", { class: "card" }, [
        el("h2", { text: "Key terms" }),
        el("dl", { class: "terms" }, D.terms.map(function (t) {
          return el("div", null, [el("dt", { text: t[0] }), el("dd", { text: t[1] })]);
        }))
      ]),
      el("div", { class: "actions" }, [btn("Next: choose your role →", "primary big", function () { go("role"); })])
    ];
  }

  function roleCard(r, selectable) {
    var chosen = state.role === r.id;
    var kids = [
      el("div", { class: "role-head" }, [
        el("span", { class: "role-icon", "aria-hidden": "true", text: r.icon }),
        el("span", null, [el("strong", { class: "role-name", text: r.name }), el("span", { class: "role-title", text: r.title })])
      ]),
      el("p", null, [el("strong", { text: "Primary goal: " }), r.goal]),
      el("p", null, [el("strong", { text: "Mindset: " }), r.mindset]),
      el("p", { class: "keyq" }, [el("strong", { text: "Key question for the group: " }), "“" + r.question + "”"])
    ];
    if (!selectable) return el("div", { class: "card role-card" }, kids);
    kids.push(el("div", { class: "role-pick" }, chosen ? el("span", { class: "chosen-tag", text: "✓ This is your role" })
      : btn("Choose " + r.name, "primary", function () { state.role = r.id; render(); })));
    return el("div", { class: "card role-card" + (chosen ? " chosen" : "") }, kids);
  }

  function viewRole() {
    return [
      el("p", { class: "eyebrow", text: "President Truman’s inner circle" }),
      el("h1", { text: "Choose your role" }),
      el("p", { class: "lead", text: "Get in a group of 4. Each person takes a different role. Argue from your role’s point of view in every phase, and ask your role’s key question during each discussion." }),
      el("div", { class: "roles" }, D.roles.map(function (r) { return roleCard(r, true); })),
      el("div", { class: "actions" }, [
        btn(state.role ? "Go to Phase 1 →" : "Choose a role first", "primary big", function () { go("p1"); }, { disabled: !state.role })
      ])
    ];
  }

  /* ----- phase ----- */
  function sourceCard(phase, s, ps, highlight) {
    var open = ps.open[s.key] !== false;
    var body = el("div", { class: "src-body", hidden: !open, id: phase.id + "src" + s.key }, [
      el("blockquote", null, s.quote.map(function (q) { return el("p", { text: q }); })),
      el("p", { class: "cite", text: "— " + s.cite })
    ]);
    return el("article", { class: "card source" + (highlight ? " start-here" : "") }, [
      el("button", { type: "button", class: "src-toggle", "aria-expanded": String(open), "aria-controls": phase.id + "src" + s.key,
        onclick: function () { ps.open[s.key] = !open; render({ keepScroll: true }); } }, [
        el("span", { class: "exhibit", text: "Exhibit " + s.key }),
        el("span", { class: "src-title", text: s.title }),
        highlight ? el("span", { class: "chip", text: "Start here" }) : null,
        el("span", { class: "caret", "aria-hidden": "true", text: open ? "▾" : "▸" })
      ]),
      body
    ]);
  }

  function stepTabs(phase, ps) {
    return el("nav", { class: "steps", "aria-label": "Phase " + phase.num + " steps" }, STEPS.map(function (label, i) {
      var locked = i === 3 && !ps.revealed;
      return el("button", { type: "button", class: "step" + (ps.step === i ? " on" : "") + (locked ? " locked" : ""),
        "aria-current": ps.step === i ? "step" : null, disabled: locked,
        onclick: function () { ps.step = i; go(phase.id); } }, [el("span", { class: "n", text: String(i + 1) }), label + (locked ? " 🔒" : "")]);
    }));
  }

  function roleReminder() {
    var r = roleById(state.role);
    return el("div", { class: "card reminder" }, [
      el("span", { class: "role-icon", "aria-hidden": "true", text: r.icon }),
      el("div", null, [
        el("p", { class: "eyebrow", text: "Think like " + r.name.replace(/^The /, "the ") }),
        el("p", { class: "goal", text: r.goal }),
        el("p", { class: "keyq" }, [el("strong", { text: "Your key question: " }), "“" + r.question + "”"])
      ])
    ]);
  }

  function optionList(phase, selected, name, onpick) {
    return el("div", { class: "options", role: "radiogroup", "aria-label": name }, phase.options.map(function (o, i) {
      var on = selected === o.id;
      return el("button", { type: "button", role: "radio", "aria-checked": String(on), class: "option" + (on ? " on" : ""),
        onclick: function () { onpick(o.id); } }, [
        el("span", { class: "letter", text: String.fromCharCode(65 + i) }),
        el("span", { text: o.label })
      ]);
    }));
  }

  function phaseSituation(phase, ps) {
    var starts = phase.startWith[state.role] || [];
    var kids = [];
    if (phase.intro) kids.push(el("div", { class: "card" }, [el("h2", { text: phase.intro.title }), bullets(phase.intro.points)]));
    kids.push(el("div", { class: "split" }, [
      el("div", null, [
        el("div", { class: "card situation" }, [
          el("p", { class: "eyebrow", text: "The situation" }),
          el("p", { class: "sit", text: phase.situation }),
          el("p", { class: "eyebrow", text: "The dilemma" }),
          el("p", { class: "dil", text: phase.dilemma })
        ]),
        roleReminder(),
        el("div", { class: "card" }, [
          el("p", { class: "eyebrow", text: "What to do" }),
          el("p", { text: "Read the primary sources for this phase and discuss them with your group. Your role should start with the sources marked “Start here,” but read them all. Then write down your recommendation to President Truman." })
        ])
      ]),
      mapFigure(phase.map)
    ]));
    kids.push(el("h2", { class: "section-h", text: "Phase " + phase.num + " primary sources" }));
    kids.push(el("div", { class: "src-tools" }, [
      btn("Expand all", "small ghost", function () { phase.sources.forEach(function (s) { ps.open[s.key] = true; }); render({ keepScroll: true }); }),
      btn("Collapse all", "small ghost", function () { phase.sources.forEach(function (s) { ps.open[s.key] = false; }); render({ keepScroll: true }); })
    ]));
    phase.sources.forEach(function (s) { kids.push(sourceCard(phase, s, ps, starts.indexOf(s.key) !== -1)); });
    kids.push(el("div", { class: "actions" }, [btn("Next: my recommendation →", "primary big", function () { ps.step = 1; go(phase.id); })]));
    return kids;
  }

  function phaseMine(phase, ps) {
    var left = 250 - ps.why.length;
    var counter = el("span", { class: "muted small", "aria-live": "polite", text: left + " characters left" });
    var ta = el("textarea", { id: phase.id + "why", rows: 3, maxlength: 250, spellcheck: "true",
      placeholder: "In a sentence or two: why should the President do this?" });
    ta.value = ps.why;
    ta.addEventListener("input", function () { ps.why = ta.value.slice(0, 250); counter.textContent = (250 - ps.why.length) + " characters left"; });
    return [
      roleReminder(),
      el("div", { class: "card" }, [
        el("h2", { text: "My recommendation to President Truman" }),
        el("p", { class: "dil", text: phase.dilemma }),
        optionList(phase, ps.mine, "My recommendation", function (id) { ps.mine = id; render({ keepScroll: true }); })
      ]),
      el("div", { class: "card" }, [
        el("h3", { text: "Which exhibit best supports your recommendation?" }),
        el("p", { class: "muted small", text: "Pick one or more." }),
        el("div", { class: "chips" }, phase.sources.map(function (s) {
          var on = ps.evidence.indexOf(s.key) !== -1;
          return el("button", { type: "button", class: "pick" + (on ? " on" : ""), "aria-pressed": String(on),
            onclick: function () {
              if (on) ps.evidence.splice(ps.evidence.indexOf(s.key), 1); else ps.evidence.push(s.key);
              ps.evidence.sort(); render({ keepScroll: true });
            } }, "Exhibit " + s.key + ": " + s.title);
        })),
        el("label", { class: "lbl", for: phase.id + "why", text: "Why? (optional — keep it short)" }),
        ta, counter
      ]),
      el("div", { class: "actions" }, [
        btn("← Sources", "ghost", function () { ps.step = 0; go(phase.id); }),
        btn(ps.mine ? "Next: group decision →" : "Choose a recommendation first", "primary big", function () { ps.step = 2; go(phase.id); }, { disabled: !ps.mine })
      ])
    ];
  }

  function rolePicker(label, value, onpick) {
    return el("div", { class: "rolepick" }, [
      el("p", { class: "lbl", text: label }),
      el("div", { class: "chips", role: "radiogroup", "aria-label": label }, D.roles.map(function (r) {
        var on = value === r.id;
        return el("button", { type: "button", role: "radio", "aria-checked": String(on), class: "pick" + (on ? " on" : ""),
          onclick: function () { onpick(on ? null : r.id); } }, r.icon + " " + r.name.replace(/^The /, ""));
      }))
    ]);
  }

  function phaseGroup(phase, ps) {
    return [
      el("div", { class: "card" }, [
        el("h2", { text: "Discuss as a group" }),
        el("p", { text: "Each advisor shares a recommendation and asks their key question. Then your group decides what to recommend to President Truman." }),
        el("ul", { class: "advisors" }, D.roles.map(function (r) {
          return el("li", { class: state.role === r.id ? "me" : "" }, [
            el("span", { class: "role-icon sm", "aria-hidden": "true", text: r.icon }),
            el("span", null, [el("strong", { text: r.name + (state.role === r.id ? " (you)" : "") + ": " }), "“" + r.question + "”"])
          ]);
        }))
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "My group’s decision" }),
        optionList(phase, ps.group, "My group's decision", function (id) { ps.group = id; render({ keepScroll: true }); }),
        ps.mine && ps.group ? el("p", { class: "muted small", text: ps.mine === ps.group ? "Your group agreed with your recommendation." : "Your group chose differently from your recommendation (" + optById(phase, ps.mine).short + ")." }) : null
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "Reflection" }),
        el("ol", { class: "reflect" }, D.reflection.map(function (q) { return el("li", { text: q }); })),
        el("p", { class: "muted small", text: "Talk through questions 1–3 with your group. For question 4:" }),
        el("div", { class: "grid2" }, [
          rolePicker("Made most happy", ps.happy, function (id) { ps.happy = id; render({ keepScroll: true }); }),
          rolePicker("Made most upset", ps.upset, function (id) { ps.upset = id; render({ keepScroll: true }); })
        ])
      ]),
      el("div", { class: "actions" }, [
        btn("← My recommendation", "ghost", function () { ps.step = 1; go(phase.id); }),
        btn(ps.group ? "See what actually happened →" : "Choose your group’s decision first", "primary big", function () {
          ps.revealed = true; ps.step = 3; ps.event = 0; go(phase.id);
        }, { disabled: !ps.group })
      ])
    ];
  }

  function phaseHistory(phase, ps) {
    var h = phase.history;
    var match = ps.group === h.choice;
    var ev = h.events[ps.event];
    var last = phase.num === D.phases.length;
    return [
      el("div", { class: "card verdict " + (match ? "same" : "diff") }, [
        el("p", { class: "eyebrow", text: "Historical decision" }),
        el("p", { class: "big-q", text: optById(phase, h.choice).label }),
        el("p", { class: "compare" }, [
          "You recommended: ", el("strong", { text: ps.mine ? optById(phase, ps.mine).short : "—" }), " · ",
          "Your group decided: ", el("strong", { text: optById(phase, ps.group).short }), " · ",
          match ? "Your group made the same choice as President Truman." : "Your group made a different choice than President Truman."
        ])
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "What decision was made?" }),
        el("p", { class: "lead2", text: h.decision }),
        el("h3", { text: "Why?" }),
        el("div", { class: "whys" }, h.why.map(function (w) {
          return el("div", { class: "why" }, [el("strong", { text: w[0] }), el("p", { text: w[1] })]);
        })),
        h.extra ? el("div", { class: "extra" }, [el("h3", { text: h.extraTitle }), bullets(h.extra)]) : null
      ]),
      el("h2", { class: "section-h", text: "What actually happened" }),
      el("div", { class: "split" }, [
        el("div", null, [
          el("div", { class: "card story" }, [
            el("p", { class: "eyebrow", text: ev.date + (h.events.length > 1 ? " · " + (ps.event + 1) + " of " + h.events.length : "") }),
            el("h3", { text: ev.title }),
            bullets(ev.points),
            ev.quote ? el("blockquote", { class: "small-quote" }, [el("p", { text: ev.quote.text }), el("p", { class: "cite", text: "— " + ev.quote.cite })]) : null,
            h.events.length > 1 ? el("div", { class: "row story-nav" }, [
              btn("← Back", "small", function () { ps.event--; render({ keepScroll: true }); }, { disabled: ps.event === 0 }),
              btn("Next →", "small primary", function () { ps.event++; render({ keepScroll: true }); }, { disabled: ps.event === h.events.length - 1 })
            ]) : null
          ])
        ]),
        mapFigure(ev.map)
      ]),
      el("div", { class: "card ws-hint" }, [
        el("p", { class: "eyebrow", text: "For your worksheet" }),
        el("p", null, [el("strong", { text: "Historical decision and reasoning: " }), h.summary]),
        el("p", null, [el("strong", { text: "What actually happened: " }), h.outcome])
      ]),
      el("div", { class: "actions" }, [
        btn("My worksheet", "ghost", function () { go("worksheet"); }),
        btn(last ? "Next: after the war →" : "Next: Phase " + (phase.num + 1) + " →", "primary big", function () { go(last ? "after" : D.phases[phase.num].id); })
      ])
    ];
  }

  function viewPhase(id) {
    var phase = phaseById(id);
    var ps = state.phases[id];
    var head = [
      el("p", { class: "eyebrow", text: "Phase " + phase.num + " of 3" }),
      el("h1", { text: phase.title })
    ];
    if (!state.role) {
      return head.concat([
        el("div", { class: "card notice" }, [
          el("p", { text: "Choose your role before you start this phase. Each person in your group takes a different role." }),
          btn("Choose your role →", "primary", function () { go("role"); })
        ])
      ]);
    }
    var body;
    if (ps.step === 3 && ps.revealed) body = phaseHistory(phase, ps);
    else if (ps.step === 2) body = phaseGroup(phase, ps);
    else if (ps.step === 1) body = phaseMine(phase, ps);
    else body = phaseSituation(phase, ps);
    return head.concat([stepTabs(phase, ps)]).concat(body);
  }

  /* ----- after the war ----- */
  var CHECK = [
    { q: "Which of these were reasons the U.S. intervened in Korea in June 1950? Choose all that apply.", multi: true,
      opts: ["To contain communism where it already existed", "To protect Japan, its key ally and main base in Asia", "To avoid setting a precedent that communist aggression works", "Because Congress declared war on North Korea"],
      ans: [0, 1, 2], explain: "The slides list containment, protecting Japan, and setting a precedent. Congress never declared war: Truman called it a “police action” approved by the UN." },
    { q: "Which decision turned a three-month war into a war that lasted three years?", multi: false,
      opts: ["Sending U.S. forces under a UN flag", "Crossing the 38th parallel to invade North Korea", "Firing General MacArthur"],
      ans: [1], explain: "As UN forces neared the Chinese border, China sent hundreds of thousands of troops into the war." },
    { q: "Why did Truman fire General MacArthur?", multi: false,
      opts: ["MacArthur lost the Battle of Inchon", "To keep the war limited and avoid a wider war with China and the Soviet Union", "MacArthur wanted to withdraw from Korea"],
      ans: [1], explain: "MacArthur publicly called for attacking China, even with nuclear weapons. Truman wanted a limited war." },
    { q: "How did the fighting in Korea end?", multi: false,
      opts: ["With a peace treaty that reunited Korea", "With an armistice in 1953, so officially the two Koreas are still at war", "With North Korea’s surrender"],
      ans: [1], explain: "An armistice was signed on July 27, 1953. No peace treaty was ever signed." }
  ];
  function viewAfter() {
    return [
      el("p", { class: "eyebrow", text: "1953 and after" }),
      el("h1", { text: "After the War" }),
      el("div", { class: "split" }, [
        el("div", null, [
          el("div", { class: "card" }, [el("h2", { text: "Consequences for Korea" }), bullets(D.consequences)]),
          el("div", { class: "card" }, [el("h2", { text: "The impact of the Korean War" }), bullets(D.impact)])
        ]),
        mapFigure("1953")
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "Your decisions vs. history" }),
        el("div", { class: "table-wrap" }, el("table", { class: "vs" }, [
          el("thead", null, el("tr", null, [el("th", { text: "Phase" }), el("th", { text: "Your group" }), el("th", { text: "President Truman" })])),
          el("tbody", null, D.phases.map(function (p) {
            var ps = state.phases[p.id];
            return el("tr", null, [
              el("th", { scope: "row", text: p.num + ". " + p.title }),
              el("td", { text: ps.group ? optById(p, ps.group).short : "—" }),
              el("td", { text: ps.revealed ? optById(p, p.history.choice).short : "Not revealed yet" })
            ]);
          }))
        ])),
        el("p", { class: "muted small", text: "Think back to the core dilemma: “" + D.coreDilemma + "” Did your group’s choices manage it better or worse than Truman’s?" })
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "Check yourself" }),
        el("p", { class: "muted small", text: "Daily objective: " + D.objective }),
        CHECK.map(function (c, qi) {
          var a = state.check[qi] || { picks: [], done: false };
          state.check[qi] = a;
          var right = a.done && a.picks.slice().sort().join() === c.ans.join();
          return el("fieldset", { class: "q" }, [
            el("legend", { text: (qi + 1) + ". " + c.q }),
            el("div", { class: "qopts" }, c.opts.map(function (o, oi) {
              var on = a.picks.indexOf(oi) !== -1;
              var cls = "qopt" + (on ? " on" : "") + (a.done && c.ans.indexOf(oi) !== -1 ? " correct" : "") + (a.done && on && c.ans.indexOf(oi) === -1 ? " wrong" : "");
              return el("button", { type: "button", class: cls, role: c.multi ? "checkbox" : "radio", "aria-checked": String(on), disabled: a.done,
                onclick: function () {
                  if (c.multi) { if (on) a.picks.splice(a.picks.indexOf(oi), 1); else a.picks.push(oi); }
                  else a.picks = [oi];
                  render({ keepScroll: true });
                } }, o);
            })),
            a.done ? el("p", { class: "feedback " + (right ? "ok" : "bad"), "aria-live": "polite" }, [el("strong", { text: right ? "Correct. " : "Not quite. " }), c.explain])
              : el("div", { class: "row" }, [
                btn("Check", "small primary", function () { a.done = true; render({ keepScroll: true }); }, { disabled: !a.picks.length })
              ]),
            a.done && !right ? btn("Try again", "small ghost", function () { a.done = false; a.picks = []; render({ keepScroll: true }); }) : null
          ]);
        })
      ]),
      el("div", { class: "actions" }, [btn("Go to my worksheet →", "primary big", function () { go("worksheet"); })])
    ];
  }

  /* ----- worksheet ----- */
  function mineText(p, ps) {
    if (!ps.mine) return "";
    var t = optById(p, ps.mine).short;
    if (ps.evidence.length) t += " (Exhibit" + (ps.evidence.length > 1 ? "s " : " ") + ps.evidence.join(", ") + ")";
    if (ps.why.trim()) t += ". " + ps.why.trim();
    return t;
  }
  function worksheetRows() {
    var r = roleById(state.role);
    var rows = [["My Role", r ? r.name + " (" + r.title + ")" : ""]];
    D.phases.forEach(function (p) {
      var ps = state.phases[p.id];
      rows.push({ head: "Phase " + p.num + ": " + p.title });
      rows.push(["My recommendation", mineText(p, ps)]);
      rows.push(["My group’s decision", ps.group ? optById(p, ps.group).short : ""]);
      rows.push(["Historical decision and reasoning", ps.revealed ? p.history.summary : ""]);
      rows.push(["What actually happened", ps.revealed ? p.history.outcome : ""]);
    });
    return rows;
  }
  function viewWorksheet() {
    var rows = worksheetRows();
    var status = el("span", { class: "muted small", "aria-live": "polite" });
    function asText() {
      return "Intervening in Korea\n" + rows.map(function (r) {
        return r.head ? "\n" + r.head : r[0] + ": " + (r[1] || "(not done yet)");
      }).join("\n");
    }
    return [
      el("p", { class: "eyebrow", text: "Intervening in Korea" }),
      el("h1", { text: "My Worksheet" }),
      el("p", { class: "lead", text: "Use this to fill in your “Intervening in Korea” assignment. Blank boxes fill in as you work through each phase." }),
      el("div", { class: "card ws" }, el("table", { class: "ws-table" }, el("tbody", null, rows.map(function (r) {
        if (r.head) return el("tr", { class: "ws-head" }, el("th", { colspan: 2, scope: "colgroup", text: r.head }));
        return el("tr", null, [el("th", { scope: "row", text: r[0] }), el("td", { class: r[1] ? "" : "empty", text: r[1] || "Not done yet" })]);
      })))),
      el("div", { class: "actions" }, [
        status,
        btn("Print", "ghost", function () { window.print(); }),
        btn("Copy as text", "primary", function () {
          var done = function () { status.textContent = "Copied. Paste it into your assignment."; };
          var fail = function () { status.textContent = "Copy didn’t work here. Select the table and copy it instead."; };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(asText()).then(done, fail);
          else fail();
        })
      ]),
      el("p", { class: "muted small", text: "Your choices are kept only in this tab. They are not saved or sent anywhere, and they disappear when you close or refresh the tab." })
    ];
  }

  /* ---------- render ---------- */
  function render(opts) {
    var y = window.scrollY;
    clear(main);
    var v = state.view, kids;
    if (v === "start") kids = viewStart();
    else if (v === "background") kids = viewBackground();
    else if (v === "role") kids = viewRole();
    else if (v === "after") kids = viewAfter();
    else if (v === "worksheet") kids = viewWorksheet();
    else kids = viewPhase(v);
    add(main, kids);
    updateNav();
    if (opts && opts.keepScroll) window.scrollTo(0, y);
  }

  // Warn before leaving once a student has made choices (nothing is saved).
  window.addEventListener("beforeunload", function (e) {
    var any = state.role || D.phases.some(function (p) { return state.phases[p.id].mine; });
    if (any) { e.preventDefault(); e.returnValue = ""; }
  });

  render();
})();
