/* Balance of Terror — Cold War nuclear strategy simulation.
   Runs entirely in the browser: no database, no storage, no network requests.
   All text is added with textContent (never innerHTML). */
(function () {
  "use strict";
  var D = window.NUKE;
  var main = document.getElementById("main");
  var SVGNS = "http://www.w3.org/2000/svg";
  var NOTE_MAX = 300;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SIDES = {
    us: { id: "us", name: "United States", short: "U.S.", leader: "the President", other: "su" },
    su: { id: "su", name: "Soviet Union", short: "USSR", leader: "the Soviet Premier", other: "us" }
  };

  var state = {
    view: "briefing",
    side: "us",
    notes: {},
    game: null,
    crises: null,
    race: { sel: null, year: 1962, table: false, checks: {} },
    fit: { built: [], checked: false, pool: null, match: {}, matchChecked: false, quiz: {} },
    strike: null,          // owned by strike.js
    visited: {}
  };

  /* ---------- helpers ---------- */
  function setAttrs(e, attrs) {
    if (!attrs) return;
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") e.setAttribute("class", v);
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    });
  }
  function add(e, kids) {
    if (kids === null || kids === undefined || kids === false) return;
    if (!Array.isArray(kids)) kids = [kids];
    kids.forEach(function (k) {
      if (k === null || k === undefined || k === false) return;
      if (Array.isArray(k)) add(e, k);
      else if (typeof k === "string" || typeof k === "number") e.appendChild(document.createTextNode(String(k)));
      else e.appendChild(k);
    });
  }
  function el(tag, attrs, kids) { var e = document.createElement(tag); setAttrs(e, attrs); add(e, kids); return e; }
  function s(tag, attrs, kids) { var e = document.createElementNS(SVGNS, tag); setAttrs(e, attrs); add(e, kids); return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function signed(n) { return (n > 0 ? "+" : "") + n; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function btn(label, onclick, cls, extra) {
    var a = { type: "button", class: "btn" + (cls ? " " + cls : ""), onclick: onclick };
    if (extra) Object.keys(extra).forEach(function (k) { a[k] = extra[k]; });
    return el("button", a, label);
  }
  function quote(q) { return el("blockquote", { class: "src" }, [q.text, el("cite", null, "— " + q.by)]); }

  function noteBox(key, question) {
    var ta = el("textarea", { class: "notes", maxlength: String(NOTE_MAX), "aria-label": question, rows: "3" });
    ta.value = state.notes[key] || "";
    var cnt = el("div", { class: "counter" });
    function upd() { cnt.textContent = ta.value.length + " / " + NOTE_MAX; }
    ta.addEventListener("input", function () { state.notes[key] = ta.value.slice(0, NOTE_MAX); upd(); });
    upd();
    return el("div", { class: "q" }, [el("p", null, el("strong", null, question)), ta, cnt,
      el("p", { class: "small muted" }, "Your notes stay on this page only and appear in your printable Report.")]);
  }

  var views = {};
  function go(view, opts) {
    state.view = view;
    state.visited[view] = true;
    document.querySelectorAll(".mainnav button").forEach(function (b) {
      if (b.getAttribute("data-go") === view) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
      b.classList.toggle("done", isDone(b.getAttribute("data-go")));
    });
    if (window.NUKE_STRIKE && view !== "strike") window.NUKE_STRIKE.stop();
    clear(main);
    views[view](opts || {});
    if (!opts || !opts.keepScroll) window.scrollTo(0, 0);
  }
  function rerender() { var y = window.scrollY; clear(main); views[state.view]({}); window.scrollTo(0, y); }
  function isDone(v) {
    if (v === "game") return !!(state.game && state.game.phase === "over");
    if (v === "crises") return !!(state.crises && state.crises.phase === "done");
    if (v === "race") return Object.keys(state.race.checks).length >= 2;
    if (v === "strike") return !!(state.strike && state.strike.results && Object.keys(state.strike.results).length >= 3);
    if (v === "fit") return state.fit.checked && Object.keys(state.fit.quiz).length === D.QUIZ.length;
    return false;
  }

  /* =====================================================================
     BRIEFING
     ===================================================================== */
  views.briefing = function () {
    var missions = [
      ["game", "1", "The Deterrence Game", "Disarm, arm or retaliate? Play five rounds against a mystery Cold War leader (or a classmate) and learn why threats must be credible."],
      ["crises", "2", "Massive Retaliation, 1953–1958", "Advise President Eisenhower through seven real crises while the U.S. enjoys nuclear asymmetry, and watch the strategy run out of road."],
      ["race", "3", "The Arms Race", "Explore real warhead estimates from 1945 to 1991 and see asymmetry turn into parity."],
      ["strike", "4", "The Strike Room", "Command your country's nuclear forces in four rounds: one exposed silo, a surprise attack, the full triad, and a 1983 false alarm. Learn first strike, second strike and MAD by doing."],
      ["fit", "5", "Putting It Together", "Build the chain from asymmetry to MAD, match the key terms, and check your understanding."]
    ];
    add(main, [
      el("div", { class: "hero" }, [
        el("section", { class: "card" }, [
          el("p", { class: "eyebrow" }, "Briefing · 1945–1991"),
          el("h1", null, "What made the Cold War \"cold\"?"),
          el("p", { class: "lead" }, "For more than forty years the United States and the Soviet Union prepared to destroy each other, and yet they never fought a war directly. The reason was nuclear deterrence: the fear of what the other side's weapons would do."),
          el("p", null, "In this simulation you will make the decisions Cold War leaders faced. As you play, watch how six ideas connect:"),
          el("p", null, ["nuclear ", el("strong", null, "asymmetry"), " → ", el("strong", null, "parity"), " → fear of a ", el("strong", null, "first strike"),
            " → the ", el("strong", null, "nuclear triad"), " → ", el("strong", null, "second strike"), " capability → ", el("strong", null, "Mutually Assured Destruction"), "."]),
          el("div", { class: "note" }, [
            el("p", null, el("strong", null, "Deterrence works only if a potential aggressor believes three things:")),
            el("ol", null, [
              el("li", null, "which actions will bring retaliation;"),
              el("li", null, "that retaliation would cost them more than they could gain;"),
              el("li", null, "that if they avoid those actions, retaliation won't happen anyway.")
            ])
          ]),
          quote(D.ORWELL)
        ]),
        el("section", { class: "card" }, [
          el("h2", null, "Choose your side"),
          el("p", { class: "small muted" }, "Used in the Deterrence Game and the Strike Room. (In Mission 2 everyone advises the U.S. President, because Massive Retaliation was an American strategy.)"),
          el("div", { class: "row", role: "group", "aria-label": "Your side" }, ["us", "su"].map(function (id) {
            return el("button", { type: "button", class: "choice", "aria-pressed": String(state.side === id), style: "flex:1",
              onclick: function () { state.side = id; rerender(); } }, [
              el("strong", null, [el("span", { class: "swatch " + id }), SIDES[id].name]),
              el("span", null, id === "us" ? "Washington · NATO" : "Moscow · Warsaw Pact")
            ]);
          })),
          el("h2", { style: "margin-top:16px" }, "Your missions"),
          el("div", { class: "missions" }, missions.map(function (m) {
            return el("button", { type: "button", class: "mission" + (isDone(m[0]) ? " done" : ""), onclick: function () { go(m[0]); } }, [
              el("span", { class: "mnum" }, isDone(m[0]) ? "✓" : m[1]),
              el("span", null, [el("strong", null, m[2]), el("span", { class: "small muted" }, m[3])])
            ]);
          }))
        ])
      ]),
      el("section", { class: "card" }, [
        el("h2", null, "Key terms"),
        el("p", { class: "small muted" }, "The six highlighted terms are the core of this simulation. Open \"Example\" for Cold War context."),
        el("div", { class: "terms" }, D.TERMS.map(function (t) {
          return el("div", { class: "term" + (t.core ? " core" : "") }, [
            el("h3", null, t.term), el("p", { class: "small" }, t.def),
            el("details", null, [el("summary", null, "Example"), el("p", null, t.ex)])
          ]);
        }))
      ])
    ]);
  };

  /* =====================================================================
     1. DETERRENCE GAME (Prisoner's Dilemma, Cold War style)
     ===================================================================== */
  function aiSignal(leader) {
    if (leader === "cautious") return "retaliate";
    if (leader === "opportunist") return "peace";
    if (leader === "mirror") return "mirror";
    return pick(["retaliate", "peace", "nofirst", "silent"]);
  }
  function aiMove(leader, rounds) {
    var last = rounds.length ? rounds[rounds.length - 1].a : null;
    var r = Math.random();
    if (leader === "cautious") return r < 0.85 ? "retaliate" : "disarm";
    if (leader === "opportunist") {
      if (last === "disarm") return r < 0.7 ? "arm" : "retaliate";
      if (!last) return r < 0.5 ? "disarm" : "retaliate";
      return r < 0.7 ? "retaliate" : "disarm";
    }
    if (leader === "mirror") return last || "disarm";
    return r < 0.4 ? "retaliate" : r < 0.8 ? "disarm" : "arm";
  }
  function newGame(mode, leaderChoice) {
    var leader = leaderChoice === "mystery" ? pick(Object.keys(D.LEADERS)) : leaderChoice;
    return { mode: mode, leader: leader, mystery: leaderChoice === "mystery", rounds: [], cur: {}, scoreA: 0, scoreB: 0,
      phase: mode === "cpu" ? "sigA" : "sigA" };
  }
  function gameNames() {
    var g = state.game;
    if (g.mode === "two") return { A: "Country A (United States)", B: "Country B (Soviet Union)", Aid: "us", Bid: "su" };
    return { A: SIDES[state.side].name + " (you)", B: SIDES[SIDES[state.side].other].name, Aid: state.side, Bid: SIDES[state.side].other };
  }
  function sigText(id) { for (var i = 0; i < D.SIGNALS.length; i++) if (D.SIGNALS[i].id === id) return D.SIGNALS[i].text; return ""; }

  function matrixTable(hitKey) {
    var rows = [["disarm", "disarm"], ["arm", "disarm"], ["arm", "retaliate"], ["retaliate", "retaliate"], ["retaliate", "disarm"], ["arm", "arm"]];
    return el("table", { class: "data matrix" }, [
      el("thead", null, el("tr", null, [el("th", null, "Country A"), el("th", null, "Country B"), el("th", null, "Global outcome & points")])),
      el("tbody", null, rows.map(function (r) {
        var m = D.MATRIX[r[0] + "|" + r[1]];
        var hit = hitKey && (hitKey === r[0] + "|" + r[1] || hitKey === r[1] + "|" + r[0]);
        var pts = r[0] === r[1] ? "Both get " + signed(m[0]) :
          (r[0] === "arm" && r[1] === "disarm") ? "Attacker " + signed(m[0]) + ", peaceful country " + signed(m[1]) :
          (r[0] === "retaliate" && r[1] === "disarm") ? "Retaliating country " + signed(m[0]) + ", peaceful country " + signed(m[1]) :
          "Both get " + signed(m[0]);
        return el("tr", { class: hit ? "hit" : null }, [el("td", null, D.MOVES[r[0]].label), el("td", null, D.MOVES[r[1]].label),
          el("td", null, [el("strong", null, m[2] + ": "), m[3] + " ", el("strong", null, pts)])]);
      }))
    ]);
  }

  function scoreSheet() {
    var g = state.game, n = gameNames(), totA = 0, totB = 0;
    return el("table", { class: "data" }, [
      el("thead", null, el("tr", null, [el("th", null, "Round"), el("th", null, n.A), el("th", null, n.B), el("th", null, "Outcome"),
        el("th", { class: "num-cell" }, "Points (A / B)"), el("th", { class: "num-cell" }, "Totals (A / B)")])),
      el("tbody", null, g.rounds.map(function (r, i) {
        totA += r.pa; totB += r.pb;
        return el("tr", null, [el("td", null, String(i + 1)), el("td", null, D.MOVES[r.a].label), el("td", null, D.MOVES[r.b].label),
          el("td", null, D.MATRIX[r.a + "|" + r.b][2]), el("td", { class: "num-cell" }, signed(r.pa) + " / " + signed(r.pb)),
          el("td", { class: "num-cell" }, totA + " / " + totB)]);
      }))
    ]);
  }

  views.game = function () {
    var g = state.game;
    var head = el("section", { class: "card" }, [
      el("p", { class: "eyebrow" }, "Mission 1 · 1949: the arms race begins"),
      el("h1", null, "The Deterrence Game"),
      el("p", null, "The Soviet Union has just tested its first atomic bomb. Your goal: collect the most Security Points over 5 rounds. Each round both countries secretly choose DISARM, ARM or RETALIATE after a short public signal."),
      el("details", null, [el("summary", null, "Show the point matrix"), matrixTable(null)])
    ]);
    add(main, head);

    if (!g) {
      var mode = "cpu", leader = "mystery";
      var leaderSel = el("select", { "aria-label": "Opponent", class: "btn", style: "font-weight:500" }, [
        el("option", { value: "mystery" }, "Mystery leader (revealed at the end)")
      ].concat(Object.keys(D.LEADERS).map(function (k) { return el("option", { value: k }, D.LEADERS[k].name); })));
      leaderSel.addEventListener("change", function () { leader = leaderSel.value; });
      var modeBtns = el("div", { class: "choice-grid" }, [
        ["cpu", "Play against the computer", "You lead the " + SIDES[state.side].name + " (change your side in the Briefing). The other side is a Cold War leader with a hidden personality."],
        ["two", "Two players, one device", "Country A (U.S.) and Country B (USSR) take turns. Pass the device so the other player can't see your secret choice."]
      ].map(function (m) {
        return el("button", { type: "button", class: "choice", "aria-pressed": String(mode === m[0]), onclick: function (ev) {
          mode = m[0];
          modeBtns.querySelectorAll(".choice").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          ev.currentTarget.setAttribute("aria-pressed", "true");
          leaderRow.hidden = mode !== "cpu";
        } }, [el("strong", null, m[1]), el("span", null, m[2])]);
      }));
      var leaderRow = el("div", { class: "row", style: "margin-top:10px" }, [el("label", null, el("strong", null, "Opponent: ")), leaderSel]);
      add(main, el("section", { class: "card" }, [
        el("h2", null, "Set up the game"), modeBtns, leaderRow,
        el("div", { class: "row", style: "margin-top:14px" }, btn("Start round 1", function () { state.game = newGame(mode, leader); rerender(); }, "primary"))
      ]));
      return;
    }

    var n = gameNames();
    var round = g.rounds.length + 1;
    var status = el("div", { class: "row card tight" }, [
      el("span", { class: "chip " + n.Aid }, n.A + ": " + g.scoreA),
      el("span", { class: "chip " + n.Bid }, n.B + ": " + g.scoreB),
      el("span", { class: "spacer" }),
      el("span", { class: "muted" }, g.phase === "over" ? "Game over" : "Round " + round + " of 5"),
      btn("Restart", function () { state.game = null; rerender(); }, "sm ghost")
    ]);
    add(main, status);
    var box = el("section", { class: "card" });
    add(main, box);

    function signalPicker(who) {
      add(box, [el("h2", null, "Phase 1 · Signal (" + (who === "A" ? n.A : n.B) + ")"),
        el("p", null, "Make a public declaration to the other country. It does not have to be true."),
        el("div", { class: "choice-grid" }, D.SIGNALS.map(function (sg) {
          return el("button", { type: "button", class: "choice", onclick: function () {
            if (who === "A") {
              g.cur.sigA = sg.id;
              if (g.mode === "cpu") { g.cur.sigB = aiSignal(g.leader); g.phase = "choA"; }
              else g.phase = "passB1";
            } else { g.cur.sigB = sg.id; g.phase = "signals"; }
            rerender();
          } }, el("strong", null, sg.text));
        }))]);
    }
    function signalsShown() {
      return el("div", { class: "grid2" }, [
        el("div", { class: "note" }, [el("p", { class: "eyebrow" }, n.A + " declares"), el("p", null, el("strong", null, sigText(g.cur.sigA)))]),
        el("div", { class: "note" }, [el("p", { class: "eyebrow" }, n.B + " declares"), el("p", null, el("strong", null, sigText(g.cur.sigB)))])
      ]);
    }
    function movePicker(who) {
      var picked = null;
      var go2 = btn("Lock in secret choice", function () {
        if (!picked) return;
        if (who === "A") {
          g.cur.a = picked;
          if (g.mode === "cpu") { g.cur.b = aiMove(g.leader, g.rounds); resolve(); }
          else g.phase = "passB2";
        } else { g.cur.b = picked; resolve(); }
        rerender();
      }, "primary", { disabled: true });
      var grid = el("div", { class: "choice-grid" }, ["disarm", "arm", "retaliate"].map(function (k) {
        return el("button", { type: "button", class: "choice", "aria-pressed": "false", onclick: function (ev) {
          picked = k; grid.querySelectorAll(".choice").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          ev.currentTarget.setAttribute("aria-pressed", "true"); go2.disabled = false;
        } }, [el("strong", null, D.MOVES[k].label), el("span", null, D.MOVES[k].desc)]);
      }));
      add(box, [el("h2", null, "Phase 2 · Secret choice (" + (who === "A" ? n.A : n.B) + ")"), signalsShown(),
        el("p", null, "Choose your move in secret."), grid, el("div", { class: "row", style: "margin-top:12px" }, go2)]);
    }
    function passScreen(to, next, msg) {
      add(box, el("div", { class: "pass-screen" }, [
        el("p", { class: "eyebrow" }, "Pass the device"),
        el("h2", null, "Hand the device to " + to),
        el("p", { class: "muted" }, msg || "No peeking: the other player's choice is hidden."),
        btn("I am " + to + ". Continue", function () { g.phase = next; rerender(); }, "primary")
      ]));
    }
    function resolve() {
      var m = D.MATRIX[g.cur.a + "|" + g.cur.b];
      var r = { sigA: g.cur.sigA, sigB: g.cur.sigB, a: g.cur.a, b: g.cur.b, pa: m[0], pb: m[1] };
      g.rounds.push(r); g.scoreA += m[0]; g.scoreB += m[1];
      g.cur = {};
      g.phase = (m[4] || g.rounds.length >= 5) ? "over" : "reveal";
      g.ended = m[4];
    }

    if (g.phase === "sigA") signalPicker("A");
    else if (g.phase === "passB1") passScreen(n.B, "sigB");
    else if (g.phase === "sigB") signalPicker("B");
    else if (g.phase === "signals") {
      add(box, [el("h2", null, "Both signals are public"), signalsShown(),
        el("p", null, "Discuss: do you believe them? Then hand the device to " + n.A + " for the secret choices."),
        btn(n.A + ": make your secret choice", function () { g.phase = "choA"; rerender(); }, "primary")]);
    }
    else if (g.phase === "choA") movePicker("A");
    else if (g.phase === "passB2") passScreen(n.B, "choB");
    else if (g.phase === "choB") movePicker("B");
    else if (g.phase === "reveal" || g.phase === "over") {
      var last = g.rounds[g.rounds.length - 1];
      var m = D.MATRIX[last.a + "|" + last.b];
      var mood = m[4] ? "bad" : (last.a === "arm" || last.b === "arm") ? "warn" : "ok";
      add(box, [
        el("h2", null, "Phase 3 · The reveal: round " + g.rounds.length),
        el("div", { class: "reveal" }, [
          el("div", { class: "side " + n.Aid }, [el("div", { class: "small muted" }, n.A), el("div", { class: "move" }, D.MOVES[last.a].label),
            el("div", { class: "small muted" }, "said: " + sigText(last.sigA))]),
          el("div", { class: "score-big", "aria-hidden": "true" }, "vs"),
          el("div", { class: "side " + n.Bid }, [el("div", { class: "small muted" }, n.B), el("div", { class: "move" }, D.MOVES[last.b].label),
            el("div", { class: "small muted" }, "said: " + sigText(last.sigB))])
        ]),
        el("div", { class: "outcome " + mood, style: "margin-top:12px" }, [
          el("h3", null, m[2]), el("p", null, m[3]),
          el("p", null, el("strong", null, n.A + " " + signed(last.pa) + " · " + n.B + " " + signed(last.pb)))
        ]),
        g.phase === "reveal" ? btn("Start round " + (g.rounds.length + 1), function () { g.phase = "sigA"; rerender(); }, "primary") : null
      ]);
      if (g.phase === "over") gameOver();
    }

    if (g.rounds.length) add(main, el("section", { class: "card" }, [el("h2", null, "Team score tracking sheet"), scoreSheet()]));

    function gameOver() {
      var winner = g.scoreA === g.scoreB ? "It's a tie." : (g.scoreA > g.scoreB ? n.A : n.B) + " wins on Security Points.";
      var told = [];
      if (g.ended) told.push(el("p", null, "The game ended early: a nuclear exchange means there is no round " + (g.rounds.length + 1) + ". In a real war there is no \"next game\" either."));
      if (g.mode === "cpu") {
        var L = D.LEADERS[g.leader];
        told.push(el("div", { class: "note" }, [el("p", null, [el("strong", null, (g.mystery ? "Your mystery opponent was " : "Your opponent was ") + L.name + ". "), L.desc]),
          el("p", null, g.leader === "opportunist" ? "Notice the difference between what this leader SAID (peace) and what they DID when you looked weak. That is why signals alone are not credible." :
            g.leader === "cautious" ? "This leader's threat to retaliate was credible because they kept their forces on alert every round, even though it cost them." :
            g.leader === "mirror" ? "A leader who answers every move in kind is predictable: attacking them is guaranteed to bring retaliation." :
            "An unpredictable leader is hard to read. Was that frightening, or did it make you more careful?")]));
      }
      add(box, el("div", { style: "margin-top:16px" }, [
        el("h2", null, "Final result: " + winner), told,
        el("div", { class: "note warn" }, [
          el("p", null, el("strong", null, "The big idea")),
          el("p", null, "RETALIATE is the move that makes ARM a disaster. If your enemy truly believes you will fire back, attacking you earns them -10 instead of +5. That belief, not the weapons sitting unused, is deterrence. It costs something every round (-1), but it keeps the peace.")
        ]),
        el("h3", null, "Debrief"),
        D.GAME_DEBRIEF.map(function (q, i) { return noteBox("game" + i, q); }),
        el("div", { class: "row" }, [btn("Play again", function () { state.game = null; rerender(); }), btn("Next: Massive Retaliation →", function () { go("crises"); }, "primary")])
      ]));
    }
  };

  /* =====================================================================
     2. MASSIVE RETALIATION CRISES (1953–1958)
     ===================================================================== */
  function newCrises() { return { idx: 0, cred: 60, risk: 10, cost: 50, log: [], phase: "intro", last: null }; }
  function applyFx(c, fx) {
    c.cred = clamp(c.cred + (fx.cred || 0), 0, 100);
    c.risk = clamp(c.risk + (fx.risk || 0), 0, 100);
    c.cost = clamp(c.cost + (fx.cost || 0), 0, 100);
  }
  function meter(label, val, cls, hint) {
    return el("div", { class: "meter" }, [
      el("div", { class: "lbl" }, [el("span", null, label), el("span", null, String(val))]),
      el("div", { class: "bar " + cls, role: "meter", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(val), "aria-label": label },
        el("span", { style: "width:" + val + "%" })),
      el("div", { class: "small muted" }, hint)
    ]);
  }
  function balance(cr) {
    var max = 8000;
    function row(cls, name, v) {
      return el("div", { class: "brow" }, [el("span", null, name),
        el("div", { class: "btrack" }, el("div", { class: "bfill " + cls, style: "width:" + Math.max(0.6, v / max * 100) + "%" })),
        el("span", { class: "num-cell" }, fmt(v))]);
    }
    return el("div", null, [
      el("p", { class: "eyebrow" }, "Balance of forces, " + cr.year + " (approx. warheads)"),
      el("div", { class: "balance" }, [row("us", "United States", cr.us), row("su", "Soviet Union", cr.su)]),
      el("p", { class: "small", style: "margin-top:6px" }, [el("strong", null, "Can the Soviets hit America? "), cr.reach])
    ]);
  }
  views.crises = function () {
    if (!state.crises) state.crises = newCrises();
    var c = state.crises;
    var total = D.CRISES.length;
    add(main, el("section", { class: "card" }, [
      el("p", { class: "eyebrow" }, "Mission 2 · Nuclear asymmetry, 1953–1958"),
      el("h1", null, "Massive Retaliation"),
      el("p", null, "You are an adviser on President Eisenhower's National Security Council. The United States is far ahead in nuclear weapons and long-range bombers: nuclear asymmetry. Use that advantage wisely through seven real crises."),
      el("div", { class: "row" }, [el("div", { class: "progress-dots", "aria-label": "Crisis " + Math.min(c.idx + 1, total) + " of " + total },
        D.CRISES.map(function (x, i) { return el("span", { class: i < c.idx || (i === c.idx && c.phase === "result") ? "on" : "" }); })),
        el("span", { class: "spacer" }), btn("Restart", function () { state.crises = null; rerender(); }, "sm ghost")])
    ]));
    add(main, el("div", { class: "meters", style: "margin-bottom:16px" }, [
      meter("U.S. credibility", c.cred, "cred", "Do allies and enemies believe U.S. threats and promises?"),
      meter("Risk of nuclear war", c.risk, "risk", "How close have your choices brought the world to the brink?"),
      meter("Defense spending", c.cost, "cost", "Eisenhower wanted security \"at a bearable cost.\"")
    ]));
    var box = el("section", { class: "card" });
    add(main, box);

    if (c.phase === "intro") {
      add(box, [el("h2", null, "Your mission"),
        el("p", null, "For each crisis, choose a response. Watch three things: credibility, risk, and cost. Also watch the balance of forces: the Soviet Union is catching up."),
        el("div", { class: "note" }, el("p", null, "Massive Retaliation: the U.S. will answer aggression with a huge nuclear strike \"instantly, by means and at places of our own choosing\" (Dulles, 1954). It assumes any conflict could become a nuclear conflict.")),
        btn("Begin: 1953", function () { c.phase = "card"; rerender(); }, "primary")]);
      return;
    }
    if (c.phase === "done") { crisesSummary(box); return; }

    var cr = D.CRISES[c.idx];
    add(box, [el("p", { class: "eyebrow" }, "Crisis " + (c.idx + 1) + " of " + total + " · " + cr.year), el("h2", null, cr.title), balance(cr),
      el("p", { style: "margin-top:12px" }, cr.setup), cr.quote ? quote(cr.quote) : null]);

    if (c.phase === "card") {
      add(box, [el("h3", null, cr.question), el("div", { class: "opt-list" }, cr.options.map(function (o) {
        return el("button", { type: "button", class: "opt", onclick: function () {
          applyFx(c, o.fx);
          c.last = { crisis: cr.id, opt: o.id, label: o.label, tag: o.tag, bluff: null };
          c.phase = o.bluff ? "bluff" : "result";
          rerender();
        } }, [el("span", { class: "chip" }, o.tag), o.label]);
      }))]);
    } else if (c.phase === "bluff") {
      add(box, [el("div", { class: "outcome warn" }, [el("h3", null, "Your bluff is called"), el("p", null, cr.bluffNote),
        el("p", null, el("strong", null, "You threatened massive retaliation. Now what?"))]),
        el("div", { class: "opt-list" }, [
          el("button", { type: "button", class: "opt", onclick: function () {
            applyFx(c, { cred: 5, risk: 100, cost: 10 }); c.last.bluff = "carried"; c.phase = "result"; rerender();
          } }, [el("span", { class: "chip bad" }, "Carry it out"), "Order the nuclear strike you threatened."]),
          el("button", { type: "button", class: "opt", onclick: function () {
            applyFx(c, { cred: -18, risk: -4 }); c.last.bluff = "backed"; c.phase = "result"; rerender();
          } }, [el("span", { class: "chip" }, "Back down"), "Do not launch. Look for another way."])
        ])]);
    } else if (c.phase === "result") {
      var o = cr.options.filter(function (x) { return x.id === c.last.opt; })[0];
      var parts = [];
      if (c.last.bluff === "carried") {
        parts.push(el("div", { class: "outcome bad" }, [el("h3", null, "The simulation stops here"),
          el("p", null, "Using nuclear weapons over " + (cr.id === "dienbienphu" ? "a local war in Vietnam" : cr.id === "hungary" ? "Hungary" : "Berlin") +
            " would have killed huge numbers of people, horrified U.S. allies, and risked a Soviet nuclear response against Western Europe" + (cr.year >= 1957 ? " and the United States itself" : "") + "."),
          el("p", null, "No U.S. leader was willing to do this, and the other side knew it. That is exactly why the threat was not credible. The game continues with what really happened.")]));
      } else if (c.last.bluff === "backed") {
        parts.push(el("div", { class: "outcome warn" }, [el("h3", null, "You backed down"),
          el("p", null, "You avoided war, but you made a threat and did not follow through. Allies and enemies will now doubt your next threat too. Credibility fell sharply.")]));
      } else {
        parts.push(el("div", { class: "outcome" }, [el("h3", null, "Result"), el("p", null, o.result)]));
      }
      parts.push(el("p", { class: "small muted" }, "Effects: credibility " + signed(c.last.bluff === "carried" ? 5 : c.last.bluff === "backed" ? -18 : o.fx.cred) +
        ", risk " + signed(c.last.bluff === "carried" ? 100 : c.last.bluff === "backed" ? o.fx.risk - 4 : o.fx.risk) + ", spending " + signed(c.last.bluff === "carried" ? 10 : o.fx.cost) + "."));
      parts.push(el("div", { class: "note" }, [el("p", { class: "eyebrow" }, "What actually happened"), el("p", null, cr.history)]));
      parts.push(btn(c.idx + 1 < total ? "Next crisis →" : "See your record →", function () {
        c.log.push(c.last); c.idx++; c.phase = c.idx < total ? "card" : "done";
        if (c.last.bluff === "carried") c.risk = clamp(c.risk - 60, 0, 100);
        rerender();
      }, "primary"));
      add(box, parts);
    }
  };
  function crisesSummary(box) {
    var c = state.crises;
    var threats = c.log.filter(function (l) { return l.tag === "Nuclear threat" || l.tag === "Massive Retaliation"; }).length;
    add(box, [
      el("h2", null, "Your record, 1953–1958"),
      el("table", { class: "data" }, [el("thead", null, el("tr", null, [el("th", null, "Year"), el("th", null, "Crisis"), el("th", null, "Your choice")])),
        el("tbody", null, c.log.map(function (l, i) {
          var cr = D.CRISES[i];
          return el("tr", null, [el("td", null, String(cr.year)), el("td", null, cr.title),
            el("td", null, [el("span", { class: "chip" }, l.tag), " " + l.label + (l.bluff === "carried" ? " (then carried out the threat)" : l.bluff === "backed" ? " (then backed down)" : "")])]);
        }))]),
      el("p", { style: "margin-top:10px" }, "You chose a nuclear threat or Massive Retaliation " + threats + " time" + (threats === 1 ? "" : "s") + ". Final credibility " + c.cred + ", risk " + c.risk + ", spending " + c.cost + "."),
      el("div", { class: "note warn" }, [
        el("p", null, el("strong", null, "Why Massive Retaliation ran out of road")),
        el("ul", null, [
          el("li", null, "It worked best when the U.S. was far ahead (asymmetry) and the stakes were clear, as in Korea and the Taiwan Strait."),
          el("li", null, "It was not credible for smaller conflicts like Dien Bien Phu or Hungary. Would the U.S. really start a nuclear war over them? Everyone knew the answer, so the superpowers competed through proxy wars instead."),
          el("li", null, "After Sputnik (1957) the Soviets could start to strike back at America. As they moved toward parity, threatening massive retaliation began to mean threatening your own destruction.")
        ]),
        el("p", null, "In 1961 President Kennedy replaced it with Flexible Response: be able to answer aggression at every level, not just with all-out nuclear war.")
      ]),
      quote(D.MCNAMARA),
      noteBox("crises1", "Define nuclear asymmetry. Why did it make Massive Retaliation possible in the 1950s?"),
      noteBox("crises2", "How did nuclear parity between the Soviet Union and the United States undermine deterrence through Massive Retaliation?"),
      el("div", { class: "row" }, [btn("Play again", function () { state.crises = null; rerender(); }), btn("Next: The Arms Race →", function () { go("race"); }, "primary")])
    ]);
  }

  /* =====================================================================
     3. ARMS RACE CHART
     ===================================================================== */
  views.race = function () {
    var R = state.race;
    add(main, el("section", { class: "card" }, [
      el("p", { class: "eyebrow" }, "Mission 3 · 1945–1991"),
      el("h1", null, "The Arms Race: from asymmetry to parity"),
      el("p", null, "Estimated nuclear warheads held by each superpower. Hover over the chart (or use the slider) to read any year, and click a milestone to learn what changed."),
      buildChart(),
      el("p", { class: "small muted" }, "Source: approximate stockpile estimates by Robert S. Norris and Hans M. Kristensen (Natural Resources Defense Council / Bulletin of the Atomic Scientists). Soviet numbers after 1985 are rounded estimates.")
    ]));
    add(main, el("section", { class: "card" }, [
      el("h2", null, "Counting warheads is not the whole story"),
      el("div", { class: "grid2" }, [
        el("div", null, [el("p", null, el("strong", null, "Asymmetry is about delivery too.")),
          el("p", null, "In 1955 the Soviets had about 200 warheads, but almost no way to deliver them to the United States. The U.S. had over 2,400, hundreds of long-range bombers, and bases surrounding the USSR.")]),
        el("div", null, [el("p", null, el("strong", null, "Parity is about damage, not equal numbers.")),
          el("p", null, "By about 1970 each side could destroy the other even after being attacked first, so they were \"equal\" in the way that mattered, even though the counts were different. The Soviets did not pass the U.S. in warhead numbers until about 1978.")])
      ])
    ]));
    var checks = [
      { id: "asym", q: "During which years was there clear nuclear ASYMMETRY in favor of the United States?", a: ["1945–1949", "1949–about 1960", "1970–1991", "1978–1991"], c: 1,
        why: "After the 1949 Soviet test there were two nuclear powers, but through the 1950s the U.S. was far ahead in weapons and delivery." },
      { id: "par", q: "By roughly when had the superpowers reached nuclear PARITY?", a: ["1949", "1957", "about 1970", "1991"], c: 2,
        why: "The Soviet build-up of the 1960s produced rough parity by about 1970, recognized in the SALT I treaty (1972)." },
      { id: "start", q: "What started the nuclear arms race?", a: ["Sputnik", "The Soviet atomic bomb test of 1949", "The Cuban Missile Crisis", "The Korean War"], c: 1,
        why: "The 1949 Soviet test ended the U.S. monopoly; both sides then raced to build more and better weapons." }
    ];
    add(main, el("section", { class: "card" }, [el("h2", null, "Quick check"), checks.map(function (q) { return mcq(q, R.checks); })]));
    add(main, el("div", { class: "row" }, btn("Next: The Strike Room →", function () { go("strike"); }, "primary")));
  };

  function buildChart() {
    var R = state.race, data = D.STOCKPILE;
    var W = 900, H = 380, m = { l: 62, r: 110, t: 34, b: 58 };
    var iw = W - m.l - m.r, ih = H - m.t - m.b, maxY = 50000;
    function x(yr) { return m.l + (yr - 1945) / (1991 - 1945) * iw; }
    function y(v) { return m.t + ih - v / maxY * ih; }
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Line chart of U.S. and Soviet nuclear warheads, 1945 to 1991. The U.S. leads until about 1978; the Soviet stockpile peaks near 45,000 in 1986." });
    D.ERAS.forEach(function (e, i) {
      svg.appendChild(s("rect", { x: x(e.from), y: m.t, width: x(e.to) - x(e.from), height: ih, fill: i % 2 ? "var(--surface-2)" : "var(--surface)", opacity: "0.9" }));
      svg.appendChild(s("text", { x: (x(e.from) + x(e.to)) / 2, y: m.t - 10, "text-anchor": "middle", class: "svg-small" }, e.name));
    });
    for (var v = 0; v <= maxY; v += 10000) {
      svg.appendChild(s("line", { x1: m.l, x2: m.l + iw, y1: y(v), y2: y(v), stroke: v ? "var(--grid)" : "var(--axis)", "stroke-width": "1" }));
      svg.appendChild(s("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end", class: "svg-small" }, fmt(v)));
    }
    for (var yr = 1945; yr <= 1990; yr += 5) {
      svg.appendChild(s("text", { x: x(yr), y: m.t + ih + 18, "text-anchor": "middle", class: "svg-small" }, String(yr)));
    }
    function path(key) {
      return data.map(function (d, i) { return (i ? "L" : "M") + x(d.year).toFixed(1) + " " + y(d[key]).toFixed(1); }).join(" ");
    }
    svg.appendChild(s("path", { d: path("su"), fill: "none", stroke: "var(--su)", "stroke-width": "2", "stroke-linejoin": "round" }));
    svg.appendChild(s("path", { d: path("us"), fill: "none", stroke: "var(--us)", "stroke-width": "2", "stroke-linejoin": "round" }));
    var lastD = data[data.length - 1];
    svg.appendChild(s("text", { x: x(1991) + 8, y: y(lastD.us) + 4, class: "svg-label" }, "United States"));
    svg.appendChild(s("text", { x: x(1991) + 8, y: y(lastD.su) + 4, class: "svg-label" }, "Soviet Union"));
    // milestones on the baseline
    var mileG = s("g");
    D.MILESTONES.forEach(function (mi, i) {
      var c = s("circle", { cx: x(mi.year), cy: m.t + ih + 36, r: "5", fill: R.sel === i ? "var(--accent)" : "var(--surface)", stroke: "var(--accent)", "stroke-width": "2", style: "cursor:pointer" });
      c.addEventListener("click", function () { R.sel = i; R.year = mi.year; refresh(); });
      mileG.appendChild(c);
    });
    svg.appendChild(mileG);
    svg.appendChild(s("text", { x: m.l - 8, y: m.t + ih + 40, "text-anchor": "end", class: "svg-small" }, "Events"));
    var cross = s("line", { y1: m.t, y2: m.t + ih, stroke: "var(--muted)", "stroke-width": "1", "stroke-dasharray": "3 3" });
    var dotUS = s("circle", { r: "5", fill: "var(--us)", stroke: "var(--surface)", "stroke-width": "2" });
    var dotSU = s("circle", { r: "5", fill: "var(--su)", stroke: "var(--surface)", "stroke-width": "2" });
    svg.appendChild(cross); svg.appendChild(dotSU); svg.appendChild(dotUS);
    var hit = s("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent" });
    svg.appendChild(hit);

    var tip = el("div", { class: "chart-tip", hidden: true });
    var wrap = el("div", { class: "chart-wrap" }, [svg, tip]);
    var slider = el("input", { type: "range", min: "1945", max: "1991", step: "1", value: String(R.year), "aria-label": "Year", style: "flex:1" });
    var yearOut = el("strong", { style: "min-width:48px" });
    var detail = el("div", { class: "note", "aria-live": "polite" });
    var mileBtns = el("div", { class: "mile-list" }, D.MILESTONES.map(function (mi, i) {
      return el("button", { type: "button", "aria-pressed": String(R.sel === i), onclick: function () { R.sel = i; R.year = mi.year; refresh(); } }, mi.year + " " + mi.title);
    }));
    var tableBox = el("div");
    function eraOf(yr) { for (var i = D.ERAS.length - 1; i >= 0; i--) if (yr >= D.ERAS[i].from) return D.ERAS[i]; return D.ERAS[0]; }
    function showYear(yr, showTip, px) {
      var d = data[yr - 1945];
      cross.setAttribute("x1", x(yr)); cross.setAttribute("x2", x(yr));
      dotUS.setAttribute("cx", x(yr)); dotUS.setAttribute("cy", y(d.us));
      dotSU.setAttribute("cx", x(yr)); dotSU.setAttribute("cy", y(d.su));
      if (showTip) {
        clear(tip);
        add(tip, [el("div", null, el("strong", null, String(yr) + " · " + eraOf(yr).name)),
          el("div", { class: "tt-row" }, [el("span", null, [el("span", { class: "swatch us" }), "United States"]), el("strong", null, fmt(d.us))]),
          el("div", { class: "tt-row" }, [el("span", null, [el("span", { class: "swatch su" }), "Soviet Union"]), el("strong", null, fmt(d.su))])]);
        tip.hidden = false;
        var rect = wrap.getBoundingClientRect();
        var left = px - rect.left + 14;
        if (left > rect.width - 190) left = px - rect.left - 190;
        tip.style.left = left + "px"; tip.style.top = "30px";
      }
    }
    function refresh() {
      slider.value = String(R.year); yearOut.textContent = String(R.year);
      showYear(R.year, false);
      mileG.childNodes.forEach(function (c, i) { c.setAttribute("fill", R.sel === i ? "var(--accent)" : "var(--surface)"); });
      mileBtns.querySelectorAll("button").forEach(function (b, i) { b.setAttribute("aria-pressed", String(R.sel === i)); });
      clear(detail);
      var d = data[R.year - 1945], era = eraOf(R.year);
      var kids = [el("p", { class: "eyebrow" }, R.year + " · " + era.name),
        el("p", null, [el("span", { class: "swatch us" }), "U.S. " + fmt(d.us) + " warheads   ", el("span", { class: "swatch su" }), "USSR " + fmt(d.su) + " warheads"]),
        el("p", null, era.note)];
      if (R.sel !== null && D.MILESTONES[R.sel].year === R.year) {
        var mi = D.MILESTONES[R.sel];
        kids.splice(1, 0, el("h3", null, mi.title), el("p", null, mi.text));
      }
      add(detail, kids);
    }
    function fromEvent(ev) {
      var r = svg.getBoundingClientRect();
      var sx = (ev.clientX - r.left) / r.width * W;
      return { yr: clamp(Math.round(1945 + (sx - m.l) / iw * (1991 - 1945)), 1945, 1991), px: ev.clientX };
    }
    hit.addEventListener("pointermove", function (ev) { var p = fromEvent(ev); showYear(p.yr, true, p.px); });
    hit.addEventListener("pointerleave", function () { tip.hidden = true; showYear(R.year, false); });
    hit.addEventListener("click", function (ev) { var p = fromEvent(ev); R.year = p.yr; R.sel = null; refresh(); });
    slider.addEventListener("input", function () { R.year = Number(slider.value); R.sel = null; for (var i = 0; i < D.MILESTONES.length; i++) if (D.MILESTONES[i].year === R.year) R.sel = i; refresh(); });
    var tblBtn = btn(R.table ? "Hide data table" : "Show data table", function () {
      R.table = !R.table; tblBtn.textContent = R.table ? "Hide data table" : "Show data table"; drawTable();
    }, "sm");
    function drawTable() {
      clear(tableBox);
      if (!R.table) return;
      add(tableBox, el("div", { style: "max-height:320px;overflow:auto;margin-top:8px" }, el("table", { class: "data" }, [
        el("thead", null, el("tr", null, [el("th", null, "Year"), el("th", { class: "num-cell" }, "United States"), el("th", { class: "num-cell" }, "Soviet Union"), el("th", null, "Era")])),
        el("tbody", null, data.map(function (d) { return el("tr", null, [el("td", null, String(d.year)), el("td", { class: "num-cell" }, fmt(d.us)), el("td", { class: "num-cell" }, fmt(d.su)), el("td", null, eraOf(d.year).name)]); }))
      ])));
    }
    var box = el("div", null, [
      el("div", { class: "legend" }, [el("span", null, [el("span", { class: "swatch us" }), "United States"]), el("span", null, [el("span", { class: "swatch su" }), "Soviet Union"])]),
      wrap,
      el("div", { class: "row", style: "margin:8px 0" }, [el("label", null, "Year"), slider, yearOut, tblBtn]),
      detail,
      el("p", { class: "eyebrow", style: "margin-top:10px" }, "Milestones"),
      mileBtns, tableBox
    ]);
    refresh(); drawTable();
    return box;
  }

  function mcq(q, store) {
    var key = q.id || q.q;
    var wrap = el("div", { class: "q" });
    function draw() {
      clear(wrap);
      var ans = store[key];
      add(wrap, [el("p", null, el("strong", null, q.q)), el("div", { class: "answers" }, q.a.map(function (a, i) {
        var cls = ans === undefined ? null : i === q.c ? "right" : i === ans ? "wrong" : null;
        return el("button", { type: "button", class: cls, disabled: ans !== undefined, onclick: function () { store[key] = i; draw(); refreshNav(); } }, a);
      }))]);
      if (ans !== undefined) add(wrap, el("p", { class: "small", style: "margin-top:6px" }, [el("strong", null, ans === q.c ? "Correct. " : "Not quite. "), q.why]));
    }
    draw();
    return wrap;
  }
  function refreshNav() {
    document.querySelectorAll(".mainnav button").forEach(function (b) { b.classList.toggle("done", isDone(b.getAttribute("data-go"))); });
  }

  /* =====================================================================
     5. PUTTING IT TOGETHER
     ===================================================================== */
  views.fit = function () {
    var F = state.fit;
    if (!F.pool) F.pool = shuffle(D.CHAIN.map(function (c) { return c.id; }));
    add(main, el("section", { class: "card" }, [
      el("p", { class: "eyebrow" }, "Mission 5"),
      el("h1", null, "Putting it together"),
      el("p", null, "Each idea in this unit leads to the next. Rebuild the chain from 1945 to MAD.")
    ]));

    // chain
    var chainCard = el("section", { class: "card" });
    add(main, chainCard);
    function textOf(id) { for (var i = 0; i < D.CHAIN.length; i++) if (D.CHAIN[i].id === id) return D.CHAIN[i].text; }
    function drawChain() {
      clear(chainCard);
      var left = F.pool.filter(function (id) { return F.built.indexOf(id) < 0; });
      var correct = F.built.every(function (id, i) { return D.CHAIN[i].id === id; }) && F.built.length === D.CHAIN.length;
      add(chainCard, [el("h2", null, "Build the chain"),
        el("p", { class: "small muted" }, "Tap the cards in order, starting with the earliest. Tap \"Undo\" to take back the last card."),
        el("div", { class: "grid2" }, [
          el("div", null, [el("p", { class: "eyebrow" }, "Cards (" + left.length + " left)"), el("div", { class: "chain-pool" }, left.map(function (id) {
            return el("button", { type: "button", class: "chain-card", onclick: function () { F.built.push(id); F.checked = false; drawChain(); } }, textOf(id));
          }))]),
          el("div", null, [el("p", { class: "eyebrow" }, "Your chain"), el("div", { class: "chain-built" }, F.built.map(function (id, i) {
            var cls = F.checked ? (D.CHAIN[i].id === id ? " right" : " wrong") : "";
            return [i ? el("div", { class: "arrow", "aria-hidden": "true" }, "↓") : null,
              el("div", { class: "chain-card" + cls }, [el("span", { class: "n" }, String(i + 1)), el("span", null, textOf(id))])];
          }))])
        ]),
        el("div", { class: "row", style: "margin-top:12px" }, [
          btn("Undo", function () { F.built.pop(); F.checked = false; drawChain(); }, "sm", { disabled: !F.built.length }),
          btn("Start over", function () { F.built = []; F.checked = false; drawChain(); }, "sm", { disabled: !F.built.length }),
          btn("Check my chain", function () { F.checked = true; drawChain(); refreshNav(); }, "primary", { disabled: F.built.length !== D.CHAIN.length })
        ]),
        F.checked ? el("div", { class: "note " + (correct ? "ok" : "warn") }, correct ?
          [el("p", null, el("strong", null, "Correct! This is the logic of the nuclear Cold War.")),
            el("p", null, "Asymmetry let the U.S. rely on Massive Retaliation. Parity created fear of a first strike. The triad created a survivable second strike, and second strike on both sides produced MAD: a stable, frightening balance of terror.")] :
          el("p", null, "Some cards are out of place (marked in red). Undo back to the first red card and try again.")) : null
      ]);
    }
    drawChain();

    // matching
    var matchCard = el("section", { class: "card" });
    add(main, matchCard);
    var defs = D.MATCH.map(function (id) { return D.TERMS.filter(function (t) { return t.id === id; })[0]; });
    var order = F.defOrder || (F.defOrder = shuffle(defs.map(function (t) { return t.id; })));
    function drawMatch() {
      clear(matchCard);
      var right = 0;
      add(matchCard, [el("h2", null, "Match the terms"), el("p", { class: "small muted" }, "Choose the definition that fits each term.")]);
      defs.forEach(function (t) {
        var sel = el("select", { "aria-label": "Definition for " + t.term }, [el("option", { value: "" }, "Choose a definition…")].concat(order.map(function (id) {
          var d = D.TERMS.filter(function (x) { return x.id === id; })[0];
          return el("option", { value: id }, d.def);
        })));
        sel.value = F.match[t.id] || "";
        sel.addEventListener("change", function () { F.match[t.id] = sel.value; F.matchChecked = false; drawMatch(); });
        var mark = null;
        if (F.matchChecked) { var ok = F.match[t.id] === t.id; if (ok) right++; mark = el("span", { class: "chip " + (ok ? "ok" : "bad") }, ok ? "✓ Correct" : "✗ Try again"); }
        add(matchCard, el("div", { class: "match-row" }, [el("div", null, [el("strong", null, t.term), " ", mark]), sel]));
      });
      add(matchCard, el("div", { class: "row", style: "margin-top:10px" }, [
        btn("Check matches", function () { F.matchChecked = true; drawMatch(); }, "primary", { disabled: Object.keys(F.match).filter(function (k) { return F.match[k]; }).length < defs.length }),
        F.matchChecked ? el("span", null, right + " of " + defs.length + " correct") : null
      ]));
    }
    drawMatch();

    // quiz
    var right = 0, answered = 0;
    D.QUIZ.forEach(function (q, i) { if (F.quiz[i] !== undefined) { answered++; if (F.quiz[i] === q.c) right++; } });
    add(main, el("section", { class: "card" }, [el("h2", null, "Check your understanding"),
      el("p", { class: "small muted" }, "Self-checking: you see the answer right away."),
      D.QUIZ.map(function (q, i) { return mcq({ id: i, q: (i + 1) + ". " + q.q, a: q.a, c: q.c, why: q.why }, F.quiz); }),
      btn("Show my score", function () { rerender(); }, "sm"),
      answered ? el("p", { style: "margin-top:8px" }, el("strong", null, "Score so far: " + right + " / " + answered + " answered (" + D.QUIZ.length + " questions)")) : null]));
    add(main, el("section", { class: "card" }, [el("h2", null, "Final reflection"),
      noteBox("fit1", "Why is second strike capability essential to ensuring a state of mutually assured destruction?"),
      noteBox("fit2", "Describe mutually assured destruction. Why is nuclear parity essential for MAD to work?"),
      noteBox("fit3", "How would making nuclear weapons more retaliatory and hidden (like submarines) make the world more stable rather than less stable?"),
      btn("Go to my Report →", function () { go("report"); }, "primary")]));
  };

  /* =====================================================================
     REPORT
     ===================================================================== */
  views.report = function () {
    add(main, el("section", { class: "card" }, [
      el("p", { class: "eyebrow" }, "Report"),
      el("h1", null, "Balance of Terror: my report"),
      el("p", null, "Everything below lives only in this tab. Print it or save it as a PDF to hand in."),
      el("div", { class: "row no-print" }, [btn("Print / Save as PDF", function () { window.print(); }, "primary")]),
      el("p", { class: "small muted" }, "Side played: " + SIDES[state.side].name)
    ]));

    var g = state.game;
    add(main, el("section", { class: "card" }, [el("h2", null, "1 · The Deterrence Game"),
      g && g.rounds.length ? [scoreSheet(), el("p", { style: "margin-top:8px" }, "Final: " + gameNames().A + " " + g.scoreA + ", " + gameNames().B + " " + g.scoreB +
        (g.mode === "cpu" && g.phase === "over" ? ". Opponent: " + D.LEADERS[g.leader].name + "." : ""))] : el("p", { class: "muted" }, "Not played yet."),
      notesFor(D.GAME_DEBRIEF.map(function (q, i) { return ["game" + i, q]; }))]));

    var c = state.crises;
    add(main, el("section", { class: "card" }, [el("h2", null, "2 · Massive Retaliation"),
      c && c.log.length ? el("table", { class: "data" }, [el("thead", null, el("tr", null, [el("th", null, "Year"), el("th", null, "Crisis"), el("th", null, "Choice")])),
        el("tbody", null, c.log.map(function (l, i) { return el("tr", null, [el("td", null, String(D.CRISES[i].year)), el("td", null, D.CRISES[i].title),
          el("td", null, l.tag + ": " + l.label + (l.bluff === "carried" ? " (carried out the threat)" : l.bluff === "backed" ? " (backed down)" : ""))]); }))]) :
        el("p", { class: "muted" }, "Not played yet."),
      c && c.phase === "done" ? el("p", null, "Final credibility " + c.cred + " · risk " + c.risk + " · spending " + c.cost) : null,
      notesFor([["crises1", "Define nuclear asymmetry. Why did it make Massive Retaliation possible in the 1950s?"], ["crises2", "How did nuclear parity undermine deterrence through Massive Retaliation?"]])]));

    var rc = state.race.checks;
    add(main, el("section", { class: "card" }, [el("h2", null, "3 · The Arms Race"), el("p", null, Object.keys(rc).length ? "Quick-check questions answered: " + Object.keys(rc).length + " of 3." : "Not explored yet.")]));

    var st = state.strike;
    var res = st && st.results ? st.results : {};
    var rounds = window.NUKE_STRIKE ? window.NUKE_STRIKE.ROUNDS : [];
    add(main, el("section", { class: "card" }, [el("h2", null, "4 · The Strike Room"),
      Object.keys(res).length ? el("table", { class: "data" }, [el("thead", null, el("tr", null, [el("th", null, "Round"), el("th", null, "Outcome"), el("th", null, "Your cities lost"), el("th", null, "Enemy cities lost")])),
        el("tbody", null, rounds.filter(function (r) { return res[r.id]; }).map(function (r) {
          var x = res[r.id];
          return el("tr", null, [el("td", null, r.short), el("td", null, x.title), el("td", null, x.myCities === undefined ? "—" : String(x.myCities)), el("td", null, x.theirCities === undefined ? "—" : String(x.theirCities))]);
        }))]) : el("p", { class: "muted" }, "Not played yet."),
      notesFor(Object.keys(D.STRIKE_QUESTIONS).map(function (k) { return ["strike_" + k, D.STRIKE_QUESTIONS[k]]; }))]));

    var F = state.fit, right = 0, answered = 0;
    D.QUIZ.forEach(function (q, i) { if (F.quiz[i] !== undefined) { answered++; if (F.quiz[i] === q.c) right++; } });
    add(main, el("section", { class: "card" }, [el("h2", null, "5 · Putting It Together"),
      el("p", null, "Chain: " + (F.checked ? (F.built.every(function (id, i) { return D.CHAIN[i] && D.CHAIN[i].id === id; }) && F.built.length === D.CHAIN.length ? "completed correctly" : "checked, with mistakes") : "not finished") + "."),
      el("p", null, "Quiz: " + right + " correct out of " + answered + " answered (" + D.QUIZ.length + " questions)."),
      notesFor([["fit1", "Why is second strike capability essential to ensuring MAD?"], ["fit2", "Describe MAD. Why is nuclear parity essential for MAD to work?"], ["fit3", "How would making nuclear weapons more retaliatory and hidden make the world more stable?"]])]));
  };
  function notesFor(list) {
    var have = list.filter(function (p) { return state.notes[p[0]]; });
    if (!have.length) return el("p", { class: "small muted" }, "No written answers yet.");
    return el("div", null, have.map(function (p) { return el("div", { style: "margin-top:8px" }, [el("p", { class: "small", style: "margin:0" }, el("strong", null, p[1])), el("p", null, state.notes[p[0]])]); }));
  }

  /* ---------- wiring ---------- */
  document.querySelectorAll(".mainnav button").forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-go")); main.focus({ preventScroll: true }); }); });
  document.getElementById("themeBtn").addEventListener("click", function () {
    var root = document.documentElement;
    var dark = root.getAttribute("data-theme") ? root.getAttribute("data-theme") === "dark"
      : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.setAttribute("data-theme", dark ? "light" : "dark");
  });

  // Shared with strike.js
  window.NUKEAPP = { state: state, SIDES: SIDES, el: el, s: s, add: add, clear: clear, btn: btn, noteBox: noteBox, go: go, rerender: rerender,
    views: views, refreshNav: refreshNav, reduceMotion: reduceMotion, fmt: fmt, pick: pick, clamp: clamp, main: main };

  document.addEventListener("DOMContentLoaded", function () { go(views.strike ? state.view : "briefing"); });
})();
