/* Boom to Bust — causes of the Great Depression.
   Runs entirely in the browser: no database, no storage, no network requests.
   All text is added with textContent (never innerHTML). */
(function () {
  "use strict";
  var D = window.GD_DATA;
  var M = window.GD_MODEL;
  var main = document.getElementById("main");
  var SVGNS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var START = { dow: 100, value: 100, debt: 10, unsold: 2, bankRisk: 12, unemp: 6.7, gdp: 100 };
  var LEVEL_NAMES = ["Careful", "Moderate", "1920s-style"];

  var state = {
    view: "start",
    sim: { round: 0, choices: [{}, {}, {}, {}], stage: "decide", step: 0, result: null },
    chain: { mode: "boom", sel: null, step: -1 },
    lab: { consumer: 2, credit: 2, overprod: 2, specul: 2, banks: 2 },
    terms: { q: "", filter: "all" },
    quiz: {}
  };
  var timers = [];

  /* ---------- helpers ---------- */
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    setAttrs(e, attrs);
    add(e, kids);
    return e;
  }
  function svg(tag, attrs, kids) {
    var e = document.createElementNS(SVGNS, tag);
    setAttrs(e, attrs);
    add(e, kids);
    return e;
  }
  function setAttrs(e, attrs) {
    if (!attrs) return;
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "text") e.textContent = v;
      else if (k === "style" && typeof v === "object") Object.keys(v).forEach(function (p) { e.style.setProperty(p, v[p]); });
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
  function clearTimers() { timers.forEach(function (t) { clearInterval(t); clearTimeout(t); }); timers = []; }
  function num(x) { return Math.round(x).toLocaleString("en-US"); }
  function causeColor(key) { return "var(--" + key + ")"; }
  function chip(key, small) {
    var c = D.CAUSES[key];
    if (!c) return null;
    return el("span", { class: "chip c-" + key + (small ? " chip-sm" : "") }, [el("span", { "aria-hidden": "true", text: c.icon + " " }), c.short]);
  }
  function btn(label, onclick, cls, extra) {
    var a = { type: "button", class: cls || "btn", onclick: onclick };
    if (extra) Object.keys(extra).forEach(function (k) { a[k] = extra[k]; });
    return el("button", a, label);
  }
  function go(view) {
    state.view = view;
    render();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ---------- small SVG line chart ---------- */
  function lineChart(o) {
    var W = o.width || 560, H = o.height || 230, L = 46, R = 14, T = 14, B = 30;
    var yMax = o.yMax, yMin = o.yMin || 0;
    var n = o.xs.length;
    function X(i) { return L + (n === 1 ? 0 : i * (W - L - R) / (n - 1)); }
    function Y(v) { return T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B); }
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, class: "chart", role: "img", "aria-label": o.label });
    var ticks = o.ticks || 4;
    for (var t = 0; t <= ticks; t++) {
      var v = yMin + (yMax - yMin) * t / ticks;
      s.appendChild(svg("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: "grid" }));
      s.appendChild(svg("text", { x: L - 6, y: Y(v) + 4, class: "tick", "text-anchor": "end", text: o.yFmt ? o.yFmt(v) : num(v) }));
    }
    o.xs.forEach(function (x, i) {
      s.appendChild(svg("text", { x: X(i), y: H - 10, class: "tick", "text-anchor": "middle", text: x }));
    });
    if (o.band) {
      var hi = o.series[o.band[0]].vals, lo = o.series[o.band[1]].vals, pts = [];
      hi.forEach(function (v, i) { if (v !== null) pts.push(X(i) + "," + Y(v)); });
      for (var i = lo.length - 1; i >= 0; i--) if (lo[i] !== null && hi[i] !== null) pts.push(X(i) + "," + Y(lo[i]));
      s.appendChild(svg("polygon", { points: pts.join(" "), class: "band" }));
    }
    o.series.forEach(function (se) {
      var d = "";
      se.vals.forEach(function (v, i) {
        if (v === null || v === undefined) return;
        d += (d ? " L" : "M") + X(i).toFixed(1) + " " + Y(Math.min(v, yMax)).toFixed(1);
      });
      var p = svg("path", { d: d, class: "series" + (se.dash ? " dashed" : "") });
      p.style.stroke = se.color;
      s.appendChild(p);
      se.vals.forEach(function (v, i) {
        if (v === null || v === undefined) return;
        var c = svg("circle", { cx: X(i), cy: Y(Math.min(v, yMax)), r: se.dash ? 3 : 4, class: "dot" });
        c.style.fill = se.color;
        c.appendChild(svg("title", { text: se.name + ", " + o.xs[i] + ": " + (o.yFmt ? o.yFmt(v) : num(v)) }));
        s.appendChild(c);
      });
    });
    var legend = el("div", { class: "legend" }, o.series.map(function (se) {
      var sw = el("span", { class: "sw" + (se.dash ? " dashed" : "") });
      sw.style.borderColor = se.color;
      return el("span", null, [sw, se.name]);
    }));
    if (o.band) legend.appendChild(el("span", null, [el("span", { class: "sw band-sw" }), o.bandLabel || "Gap"]));
    return el("figure", { class: "chart-fig" }, [o.title ? el("figcaption", { text: o.title }) : null, s, legend]);
  }

  /* ---------- header nav + theme ---------- */
  function syncNav() {
    document.querySelectorAll("[data-go]").forEach(function (b) {
      if (b.getAttribute("data-go") === state.view) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
  }
  document.querySelectorAll("[data-go]").forEach(function (b) {
    b.addEventListener("click", function () { go(b.getAttribute("data-go")); });
  });
  document.getElementById("themeBtn").addEventListener("click", function () {
    var root = document.documentElement;
    var dark = root.getAttribute("data-theme") ? root.getAttribute("data-theme") === "dark"
      : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.setAttribute("data-theme", dark ? "light" : "dark");
    this.textContent = dark ? "☾" : "☀";
  });

  function render() {
    clearTimers();
    main.textContent = "";
    syncNav();
    var v = state.view;
    if (v === "start") renderStart();
    else if (v === "sim") renderSim();
    else if (v === "chain") renderChain();
    else if (v === "lab") renderLab();
    else if (v === "terms") renderTerms();
    else if (v === "quiz") renderQuiz();
  }

  /* =====================================================================
     START
     ===================================================================== */
  function renderStart() {
    main.appendChild(el("section", { class: "hero" }, [
      el("p", { class: "eyebrow", text: "U.S. History · Unit 5" }),
      el("h1", { text: "Boom to Bust: What Caused the Great Depression?" }),
      el("p", { class: "lead", text: "In the 1920s, millions of ordinary decisions by families, factory owners, investors and bankers built a booming economy. In 1929 it collapsed into the worst depression in American history. In this simulation, you make those decisions and watch how the causes feed each other." }),
      el("div", { class: "row" }, [
        btn("Start the simulation →", function () { go("sim"); }, "btn primary big"),
        btn("Look up key terms", function () { go("terms"); }, "btn big")
      ])
    ]));

    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "What is an economic depression?" }),
      el("p", { text: "A severe and long-lasting economic decline. A depression usually includes:" }),
      el("ul", { class: "ticks" }, [
        el("li", { text: "High unemployment: many people can't find jobs" }),
        el("li", { text: "A falling GDP: the economy produces less" }),
        el("li", { text: "Deflation: prices fall, so businesses earn less" }),
        el("li", { text: "Bank failures: banks close and savings disappear" })
      ]),
      el("p", { text: "It was called the Great Depression because it was the worst in U.S. history, it spread around the world, and it changed world history." })
    ]));

    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "The five causes you will explore" }),
      el("p", { class: "muted", text: "Each cause has its own color. Watch for these colors throughout the app." }),
      el("div", { class: "cause-grid" }, D.ORDER.map(function (k) {
        var c = D.CAUSES[k];
        return el("div", { class: "cause-card c-" + k }, [
          el("div", { class: "cause-icon", "aria-hidden": "true", text: c.icon }),
          el("h3", { text: c.name }),
          el("p", { text: c.blurb })
        ]);
      }))
    ]));

    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "How it works" }),
      el("ol", { class: "steps" }, [
        el("li", null, [el("strong", { text: "Simulation: " }), "Make choices for five groups of Americans from 1922 to 1929. Watch the stock market, debt, unsold goods and bank risk on the dashboard. Then live through the crash and the years 1930–1933."]),
        el("li", null, [el("strong", { text: "Chain Reaction: " }), "An interactive map of how each cause fed the others, before and after the crash."]),
        el("li", null, [el("strong", { text: "What-If Lab: " }), "Turn each cause up or down and see how much it changes the outcome."]),
        el("li", null, [el("strong", { text: "Key Terms: " }), "Definitions of all the vocabulary for this unit."]),
        el("li", null, [el("strong", { text: "Check Yourself: " }), "A quick self-checking quiz."])
      ]),
      el("p", { class: "muted small", text: "This is a simplified model made for learning, not a real economic forecast. The final results are compared with real history so you can see how close your economy came." })
    ]));
  }

  /* =====================================================================
     SIMULATION
     ===================================================================== */
  function simRun(upTo) {
    var ch = state.sim.choices.slice(0, upTo);
    return M.simulate(ch);
  }
  function snapshot(r) {
    if (!r) return START;
    return r;
  }
  function meterValue(key, s) {
    if (key === "bubble") return Math.max(0, (s.dow / s.value - 1) * 100);
    return s[key];
  }
  var METER_MAX = { dow: 600, bubble: 200, debt: 100, unsold: 25, bankRisk: 100, unemp: 30 };

  function dashboard(cur, prev) {
    return el("div", { class: "meters" }, D.METERS.map(function (m) {
      var v = meterValue(m.key, cur);
      var pv = prev ? meterValue(m.key, prev) : null;
      var shown = m.fmt === "pct" ? Math.round(v) + "%" : m.fmt === "pct1" ? (Math.round(v * 10) / 10) + "%" : num(v);
      var delta = null;
      if (pv !== null) {
        var dv = v - pv;
        if (Math.abs(dv) >= 0.5) {
          var up = dv > 0;
          var good = m.key === "dow" ? up : !up;
          delta = el("span", { class: "delta " + (good ? "good" : "bad") },
            (up ? "▲ " : "▼ ") + (m.fmt === "num" ? num(Math.abs(dv)) : (Math.round(Math.abs(dv) * 10) / 10) + " pts"));
        }
      }
      var danger = m.danger !== undefined && v >= m.danger;
      var fill = el("span", { class: "fill" });
      fill.style.width = Math.min(100, v / METER_MAX[m.key] * 100) + "%";
      fill.style.background = m.cause ? causeColor(m.cause) : "var(--muted)";
      return el("div", { class: "meter" + (danger ? " danger" : "") + (m.cause ? " c-" + m.cause : "") }, [
        el("div", { class: "meter-top" }, [el("span", { class: "meter-label", text: m.label }), m.cause ? chip(m.cause, true) : null]),
        el("div", { class: "meter-val" }, [shown, " ", delta]),
        el("div", { class: "bar", "aria-hidden": "true" }, fill),
        el("div", { class: "meter-sub" }, [m.sub, danger ? el("strong", { class: "warn-tag", text: " ⚠ danger zone" }) : null])
      ]);
    }));
  }

  function boomChart(r) {
    var xs = ["1922", "1923", "1925", "1927", "1929"];
    var dow = [100], val = [100];
    (r ? r.rounds : []).forEach(function (x) { dow.push(x.dow); val.push(x.value); });
    while (dow.length < 5) { dow.push(null); val.push(null); }
    var maxV = Math.max(200, Math.ceil(Math.max.apply(null, dow.filter(function (v) { return v !== null; })) / 100) * 100);
    return lineChart({
      xs: xs, yMax: maxV, label: "Stock prices compared with what companies were really worth, 1922 to 1929",
      title: "Stock prices vs. what companies are really worth",
      series: [
        { name: "Stock prices (Dow index)", color: "var(--specul)", vals: dow },
        { name: "Real value of companies", color: "var(--muted)", vals: val, dash: true }
      ],
      band: [0, 1], bandLabel: "The bubble"
    });
  }

  function renderSim() {
    var sim = state.sim;
    if (sim.stage === "decide") renderDecide();
    else if (sim.stage === "crash") renderCrash();
    else if (sim.stage === "bust") renderBust();
    else renderResults();
  }

  function progress() {
    var sim = state.sim;
    var stepsList = ["1922–23", "1924–25", "1926–27", "1928–29", "Crash", "1930", "1931", "1932", "1933", "Results"];
    var cur = sim.stage === "decide" ? sim.round : sim.stage === "crash" ? 4 : sim.stage === "bust" ? 4 + sim.step : 9;
    return el("ol", { class: "progress", "aria-label": "Simulation progress" }, stepsList.map(function (s, i) {
      return el("li", { class: i < cur ? "done" : i === cur ? "now" : "", "aria-current": i === cur ? "step" : null, text: s });
    }));
  }

  function renderDecide() {
    var sim = state.sim, r = sim.round;
    var prevRun = r > 0 ? simRun(r) : null;
    var prevPrev = r > 1 ? simRun(r - 1) : null;
    var cur = prevRun ? prevRun.rounds[r - 1] : START;
    var before = prevRun ? (prevPrev ? prevPrev.rounds[r - 2] : START) : null;
    var info = D.ROUNDS[r];

    main.appendChild(progress());
    main.appendChild(el("section", { class: "round-head" }, [
      el("p", { class: "eyebrow", text: "Round " + (r + 1) + " of 4 · The Boom Years" }),
      el("h1", { text: info.years + ": " + info.title }),
      el("p", { class: "lead", text: info.text })
    ]));

    if (prevRun) main.appendChild(roundReport(prevRun.rounds[r - 1], before, r));

    var dash = el("section", { class: "card dash" }, [
      el("h2", { text: r === 0 ? "The economy in 1922" : "The economy at the end of " + D.ROUNDS[r - 1].years.slice(-4) }),
      el("div", { class: "dash-grid" }, [dashboard(cur, before), boomChart(prevRun)])
    ]);
    main.appendChild(dash);

    var choices = sim.choices[r];
    var cards = el("div", { class: "decisions" }, D.ORDER.map(function (k) {
      var d = D.DECISIONS[k];
      var group = el("div", { class: "opts", role: "radiogroup", "aria-label": d.role });
      d.options.forEach(function (label, lvl) {
        var on = choices[k] === lvl;
        group.appendChild(el("button", {
          type: "button", role: "radio", "aria-checked": on ? "true" : "false", class: "opt" + (on ? " on" : ""),
          onclick: function () { choices[k] = lvl; render(); restoreScroll(k); }
        }, [el("span", { class: "opt-title", text: label }), el("span", { class: "opt-detail", text: d.details[lvl] })]));
      });
      return el("article", { class: "decision c-" + k, id: "dec-" + k }, [
        el("div", { class: "decision-top" }, [chip(k), el("span", { class: "role", text: d.role })]),
        el("p", { class: "q", text: d.question }),
        group
      ]);
    }));
    var ready = D.ORDER.every(function (k) { return choices[k] !== undefined; });
    var nextYear = r < 3 ? D.ROUNDS[r + 1].years.slice(0, 4) : null;
    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "Your decisions for " + info.years }),
      el("p", { class: "muted", text: "You are making choices for the whole country. Pick one option for each group, then move forward two years." }),
      cards,
      el("div", { class: "actions" }, [
        btn("Fill in what most Americans actually did", function () {
          D.ORDER.forEach(function (k) { choices[k] = M.HISTORY[r][k]; });
          render();
        }, "btn"),
        btn(ready ? (r < 3 ? "Advance to " + nextYear + " →" : "Continue to October 1929 →") : "Choose for all five groups first",
          function () {
            if (!ready) return;
            if (r < 3) sim.round++;
            else { sim.result = simRun(4); sim.stage = "crash"; }
            render(); window.scrollTo(0, 0);
          }, "btn primary", { disabled: ready ? null : true })
      ])
    ]));
  }
  function restoreScroll(k) {
    var e = document.getElementById("dec-" + k);
    if (e && e.scrollIntoView && e.getBoundingClientRect().top < 0) e.scrollIntoView({ block: "nearest" });
    var b = e && e.querySelector(".opt.on");
    if (b) b.focus({ preventScroll: true });
  }

  function roundReport(rd, before, r) {
    var good = [], bad = [];
    var b = before || START;
    good.push("Stock prices " + (rd.dow >= b.dow ? "rose " : "fell ") + Math.abs(Math.round((rd.dow / b.dow - 1) * 100)) + "%.");
    good.push("The economy grew " + Math.round(rd.gdpG) + "% in two years.");
    if (rd.unemp < b.unemp) good.push("Unemployment fell to " + rd.unemp + "%.");
    var bubble = Math.round((rd.dow / rd.value - 1) * 100);
    if (bubble >= 15) bad.push({ k: "specul", t: "Stock prices are now " + bubble + "% higher than companies are really worth." });
    if (rd.debt > b.debt + 2) bad.push({ k: "credit", t: "Household debt grew from " + num(b.debt) + " to " + num(rd.debt) + "." });
    if (rd.unsold > b.unsold + 1) bad.push({ k: "overprod", t: "Factories made more than people bought: unsold goods grew to " + num(rd.unsold) + "." });
    if (rd.bankRisk > b.bankRisk + 2) bad.push({ k: "banks", t: Math.round(rd.bankRisk) + "% of the banks' money is now in risky loans and stocks." });
    if (rd.margin > 3) bad.push({ k: "specul", t: "More and more investors are buying on margin with borrowed money. They will owe it back even if prices fall." });

    var links = rd.links.filter(function (l, i, arr) {
      return arr.findIndex(function (x) { return x[0] === l[0] && x[1] === l[1]; }) === i;
    });
    return el("section", { class: "card report" }, [
      el("h2", { text: "What happened in " + D.ROUNDS[r - 1].years }),
      el("div", { class: "report-cols" }, [
        el("div", { class: "good-news" }, [
          el("h3", { text: "🎉 How it felt: good times!" }),
          el("ul", null, good.map(function (t) { return el("li", { text: t }); }))
        ]),
        el("div", { class: "bad-news" }, [
          el("h3", { text: "⚠ Hidden dangers building up" }),
          bad.length ? el("ul", { class: "plain" }, bad.map(function (x) { return el("li", null, [chip(x.k, true), " ", x.t]); }))
            : el("p", { class: "muted", text: "Nothing dangerous is building up yet. Your careful choices kept the economy steady (but growth was slower)." })
        ])
      ]),
      links.length ? el("div", { class: "links" }, [
        el("h3", { text: "🔗 How the causes fed each other this round" }),
        el("ul", { class: "plain link-list" }, links.map(function (l) {
          return el("li", null, [
            el("span", { class: "link-pair" }, l[0] === l[1] ? [chip(l[0], true), el("span", { class: "loop", text: " ↻ " })]
              : [chip(l[0], true), el("span", { class: "arrow", "aria-label": "feeds", text: " → " }), chip(l[1], true)]),
            el("span", { text: l[2] })
          ]);
        }))
      ]) : null
    ]);
  }

  /* ----- The crash ----- */
  function renderCrash() {
    var res = state.sim.result, c = res.bust[0];
    main.appendChild(progress());
    var tick = el("div", { class: "ticker-num", "aria-hidden": "true", text: num(c.dowFrom) });
    var big = c.crashDrop >= 25;
    main.appendChild(el("section", { class: "round-head crash-head" }, [
      el("p", { class: "eyebrow", text: "October 1929" }),
      el("h1", { text: big ? "The Crash" : "A stumble on Wall Street" }),
      el("p", { class: "lead", text: "In September 1929, stock prices stopped rising. In October, nervous investors began to sell. On Black Tuesday, October 29, panic set in." })
    ]));
    main.appendChild(el("section", { class: "card ticker-card" }, [
      el("div", { class: "ticker" }, [
        el("div", { class: "ticker-label", text: "Dow index" }), tick,
        el("div", { class: "ticker-sub", text: num(c.dowFrom) + " → " + num(c.dowTo) + " (down " + c.crashDrop + "% in a few weeks)" })
      ]),
      el("div", { class: "explain" }, [
        el("h2", { text: "Why did it fall so far?" }),
        el("ul", { class: "plain" }, [
          el("li", null, [chip("specul", true), " ", c.bubblePct > 10
            ? "Stock prices were " + c.bubblePct + "% higher than the companies were really worth. Once prices stopped rising, there was a long way to fall."
            : "Your stock prices were close to what companies were really worth, so there was not much of a bubble to pop."]),
          el("li", null, [chip("specul", true), " ", c.margin > 3
            ? "Many investors had bought on margin with borrowed money (in real life, about $8.5 billion by 1929). As prices fell, brokers made margin calls, so investors were forced to sell at any price. That pushed prices down another " + c.marginDropPct + "%."
            : "Few investors had bought on margin, so there were few margin calls and little forced selling."]),
          el("li", null, [chip("banks", true), " ", res.weak.banks > 0.4
            ? "Banks had loaned money to speculators and bought stocks themselves. Their money just shrank with the market."
            : "Your banks had stayed out of the stock market, so the crash did not hit them directly."])
        ]),
        el("p", { class: "muted small", text: "Real history: the Dow fell from 381 in September 1929 to about 230 by mid-November." })
      ])
    ]));
    main.appendChild(el("div", { class: "actions" }, btn("What happens next? 1930 →", function () {
      state.sim.stage = "bust"; state.sim.step = 1; render(); window.scrollTo(0, 0);
    }, "btn primary big")));

    if (!reduceMotion) {
      var from = c.dowFrom, to = c.dowTo, t0 = Date.now();
      var id = setInterval(function () {
        var p = Math.min(1, (Date.now() - t0) / 2500);
        var e = 1 - Math.pow(1 - p, 2);
        tick.textContent = num(from + (to - from) * e);
        if (p >= 1) { clearInterval(id); tick.classList.add("fallen"); }
      }, 50);
      timers.push(id);
    } else { tick.textContent = num(c.dowTo); tick.classList.add("fallen"); }
  }

  /* ----- 1930–1933 ----- */
  var CHAIN_STEPS = [
    { key: "banks", icon: "🏚️", label: "Banks fail" },
    { key: "money", icon: "💵", label: "Money disappears" },
    { key: "spend", icon: "🛒", label: "Spending falls" },
    { key: "prod", icon: "🏭", label: "Factories cut back" },
    { key: "jobs", icon: "👷", label: "Workers laid off" },
    { key: "stocks", icon: "📉", label: "Stocks fall" }
  ];

  function renderBust() {
    var sim = state.sim, res = sim.result, y = res.bust[sim.step], prev = res.bust[sim.step - 1];
    var w = res.weak;
    var yearNum = Number(y.year);
    main.appendChild(progress());
    main.appendChild(el("section", { class: "round-head" }, [
      el("p", { class: "eyebrow", text: "The Bust · Year " + sim.step + " of 4" }),
      el("h1", { text: y.year + ": " + (y.unemp >= 20 ? "The depression deepens" : y.unemp >= 12 ? "Hard times spread" : y.unemp >= 8 ? "A slowdown" : "Holding steady") }),
      el("p", { class: "lead", text: "Follow the chain reaction. Each step feeds the next, and the last step loops back to make next year's first step worse." })
    ]));

    var priorUnemp = prev.unemp !== undefined ? prev.unemp : res.rounds[3].unemp;
    var priorDow = prev.dow !== undefined ? prev.dow : prev.dowTo;
    var p = y.parts;
    var spendTotal = p.money + p.debt + p.luxury + p.layoffs + p.stocks;

    var steps = [
      { k: "banks", body: [
        y.failed > 0
          ? el("p", null, [el("strong", { text: num(y.failed) + " banks failed" }), " this year (" + num(y.failedTotal) + " in total since the crash)."])
          : el("p", null, [el("strong", { text: "No banks failed." }), " Your banks kept enough cash on hand to pay depositors."]),
        y.failed > 0 ? el("ul", { class: "plain small" }, [
          w.specul > 0.3 && w.banks > 0.3 ? el("li", null, [chip("specul", true), " ", chip("banks", true), " Banks lost money they had invested in stocks or loaned to speculators."]) : null,
          w.credit > 0.3 && y.defaultsPct > 0 ? el("li", null, [chip("credit", true), " Families who lost jobs defaulted on loans, so banks lost that money too."]) : null,
          sim.step > 1 && prev.failed > 0 ? el("li", null, [chip("banks", true), " News of last year's failures caused bank runs: scared depositors rushed to pull out their money."]) : null
        ]) : null,
        D.HISTORY.banksByYear[yearNum] ? el("p", { class: "hist", text: "Real history: about " + num(D.HISTORY.banksByYear[yearNum]) + " banks failed in " + y.year + "." }) : null
      ] },
      { k: "money", body: [
        el("p", null, y.moneyLossPct > 0
          ? [el("strong", { text: "The money supply fell " + y.moneyLossPct + "%." }), " Savings in failed banks were simply gone; there was no deposit insurance."]
          : [el("strong", { text: "The money supply held steady." }), " People's savings were safe."])
      ] },
      { k: "spend", body: [
        el("p", null, [el("strong", { text: "Spending fell " + y.spendDropPct + "%." }), " Here is why:"]),
        spendBar(p, spendTotal)
      ] },
      { k: "prod", body: [
        el("p", null, [el("strong", { text: "Factories cut production " + y.prodCutPct + "%." }), " Fewer customers means fewer goods are needed."]),
        y.clearOutPct > 0 ? el("p", { class: "small" }, [chip("overprod", true), " Warehouses were still full of unsold goods from the 1920s, so factories cut even deeper."]) : null
      ] },
      { k: "jobs", body: [
        el("p", null, [el("strong", { text: "Unemployment: " + y.unemp + "%" }), " (up from " + priorUnemp + "%). About 1 in every " + Math.max(1, Math.round(100 / y.unemp)) + " workers has no job."]),
        el("p", { class: "hist", text: "Real history: " + D.HISTORY.unempByYear[yearNum] + "% in " + y.year + "." })
      ] },
      { k: "stocks", body: [
        el("p", null, [el("strong", { text: "Dow index: " + num(y.dow) }), " (" + (y.dow < priorDow ? "down" : "up") + " from " + num(priorDow) + "). Companies earning less are worth less."])
      ] }
    ];

    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "The chain reaction in " + y.year }),
      el("ol", { class: "chain" }, steps.map(function (s, i) {
        var info = CHAIN_STEPS[i];
        return el("li", { class: "chain-step", style: { "--d": (i * 0.12) + "s" } }, [
          el("div", { class: "chain-icon", "aria-hidden": "true", text: info.icon }),
          el("div", { class: "chain-body" }, [el("h3", { text: info.label })].concat(s.body))
        ]);
      })),
      el("p", { class: "loop-note" }, [el("strong", { text: "↻ The loop: " }),
        sim.step < 4 ? "Every worker laid off this year stops spending and may stop paying loans. That makes next year's bank failures and spending cuts even worse."
          : "By 1933 the fall finally slowed, but the damage was done. It would take years (and the New Deal and World War II) for the economy to recover."])
    ]));

    var xs = ["1929", "1930", "1931", "1932", "1933"];
    var mine = [res.rounds[3].unemp], hist = xs.map(function (x) { return D.HISTORY.unempByYear[x]; });
    res.bust.slice(1).forEach(function (b, i) { mine.push(i < sim.step ? b.unemp : null); });
    main.appendChild(el("section", { class: "card" }, lineChart({
      xs: xs, yMax: 40, label: "Unemployment rate in your economy compared with real history", title: "Unemployment rate",
      yFmt: function (v) { return Math.round(v) + "%"; },
      series: [{ name: "Your economy", color: "var(--bad)", vals: mine }, { name: "Real history", color: "var(--muted)", vals: hist, dash: true }]
    })));

    main.appendChild(el("div", { class: "actions" }, [
      btn("← Back", function () { if (sim.step > 1) sim.step--; else sim.stage = "crash"; render(); }, "btn"),
      btn(sim.step < 4 ? "Next year: " + (yearNum + 1) + " →" : "See your results →", function () {
        if (sim.step < 4) sim.step++; else sim.stage = "results";
        render(); window.scrollTo(0, 0);
      }, "btn primary big")
    ]));
  }

  function spendBar(p, total) {
    var parts = [
      { k: "banks", v: p.money, t: "Savings lost in failed banks" },
      { k: "credit", v: p.debt, t: "Families paying off old debts" },
      { k: "consumer", v: p.luxury, t: "Cars, radios and extras cut first" },
      { k: "loop", v: p.layoffs, t: "Laid-off workers can't buy" },
      { k: "specul", v: p.stocks, t: "Investors' stock losses" }
    ].filter(function (x) { return x.v > 0.0005; });
    if (!parts.length) return el("p", { class: "muted", text: "Spending barely changed." });
    var bar = el("div", { class: "stack", role: "img", "aria-label": "What made spending fall" }, parts.map(function (x) {
      var s = el("span", { class: "seg" });
      s.style.flex = String(x.v);
      s.style.background = x.k === "loop" ? "var(--bad)" : causeColor(x.k);
      s.title = x.t + ": " + Math.round(x.v / total * 100) + "%";
      return s;
    }));
    var list = el("ul", { class: "plain stack-key" }, parts.map(function (x) {
      var sw = el("span", { class: "sw-box" });
      sw.style.background = x.k === "loop" ? "var(--bad)" : causeColor(x.k);
      return el("li", null, [sw, x.k === "loop" ? el("span", { class: "chip chip-sm c-loop", text: "↻ Loop" }) : chip(x.k, true), " ", x.t, el("span", { class: "muted", text: " (" + Math.round(x.v / total * 100) + "% of the drop)" })]);
    }));
    return el("div", null, [bar, list]);
  }

  /* ----- Results ----- */
  function impactOfEach(choices) {
    var base = M.simulate(choices).outcome;
    return D.ORDER.map(function (k) {
      var alt = choices.map(function (c) { var o = Object.assign({}, c); o[k] = 0; return o; });
      var r = M.simulate(alt).outcome;
      return { k: k, unemp: r.unemp, saved: Math.max(0, base.unemp - r.unemp), banks: r.banksFailed, banksSaved: Math.max(0, base.banksFailed - r.banksFailed) };
    });
  }

  function compareTable(o) {
    var H = D.HISTORY;
    var rows = [
      ["Highest unemployment", o.unemp + "%", H.unemp + "%"],
      ["Banks that failed, 1930–33", num(o.banksFailed), "over " + num(H.banksFailed)],
      ["Stock market fall (peak to bottom)", o.dowFallPct + "%", H.dowFallPct + "% (381 → 41)"],
      ["Economy shrank (GDP)", o.gdpFallPct + "%", "about " + H.gdpFallPct + "%"],
      ["Money supply fell", o.moneyFallPct + "%", "about " + H.moneyFallPct + "%"]
    ];
    return el("table", { class: "compare" }, [
      el("thead", null, el("tr", null, [el("th", { scope: "col", text: "" }), el("th", { scope: "col", text: "Your economy" }), el("th", { scope: "col", text: "Real history" })])),
      el("tbody", null, rows.map(function (r) {
        return el("tr", null, [el("th", { scope: "row", text: r[0] }), el("td", { class: "mine", text: r[1] }), el("td", { text: r[2] })]);
      }))
    ]);
  }

  function verdict(o) {
    if (o.unemp >= 20) return { t: "A Great Depression", d: "Your economy collapsed much like the real one did. The boom felt great, but the five causes fed each other until the whole system broke.", cls: "bad" };
    if (o.unemp >= 12) return { t: "A severe depression", d: "Your economy took a serious hit. Some of your choices kept the damage smaller than in real history, but the causes you allowed still fed each other.", cls: "warn" };
    if (o.unemp >= 8) return { t: "A recession", d: "Your economy slowed down, but it did not spiral out of control. Your careful choices kept most of the causes from feeding each other.", cls: "ok" };
    return { t: "Steady (but slow) growth", d: "Your economy never had a big boom, so it never had a big bust. The trade-off: slower growth and fewer new goods during the 1920s.", cls: "ok" };
  }

  function impactBars(list, unit) {
    var max = Math.max.apply(null, list.map(function (x) { return x.saved; }).concat([1]));
    return el("div", { class: "impact" }, list.slice().sort(function (a, b) { return b.saved - a.saved; }).map(function (x) {
      var f = el("span", { class: "fill" });
      f.style.width = (x.saved / max * 100) + "%";
      f.style.background = causeColor(x.k);
      return el("div", { class: "impact-row" }, [
        el("div", { class: "impact-label" }, chip(x.k)),
        el("div", { class: "impact-bar" }, f),
        el("div", { class: "impact-num", text: x.saved < 0.5 ? "little change" : "−" + (Math.round(x.saved * 10) / 10) + " " + unit })
      ]);
    }));
  }

  function renderResults() {
    var sim = state.sim, res = sim.result, o = res.outcome;
    var v = verdict(o);
    main.appendChild(progress());
    main.appendChild(el("section", { class: "round-head" }, [
      el("p", { class: "eyebrow", text: "Results · 1933" }),
      el("h1", { text: "Your outcome: " + v.t }),
      el("p", { class: "lead verdict " + v.cls, text: v.d })
    ]));
    main.appendChild(el("section", { class: "card" }, [el("h2", { text: "Your economy vs. real history" }), compareTable(o)]));

    var allDow = [100].concat(res.rounds.map(function (r) { return r.dow; }), [res.bust[0].dowTo], res.bust.slice(1).map(function (b) { return b.dow; }));
    var xs = ["1922", "'23", "'25", "'27", "'29", "Nov '29", "'30", "'31", "'32", "'33"];
    var maxD = Math.ceil(Math.max.apply(null, allDow) / 100) * 100;
    main.appendChild(el("section", { class: "card" }, lineChart({
      xs: xs, yMax: maxD, width: 640, label: "Stock prices in your economy from 1922 to 1933",
      title: "Boom and bust: your stock market, 1922–1933",
      series: [{ name: "Your Dow index", color: "var(--specul)", vals: allDow }]
    })));

    var imp = impactOfEach(sim.choices);
    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "Which causes did the most damage in your economy?" }),
      el("p", { text: "We re-ran your exact game five more times. Each time, ONE group made careful choices instead of yours. The bar shows how much lower the highest unemployment rate would have been." }),
      impactBars(imp, "pts"),
      el("p", { class: "muted small", text: "Notice: fixing one cause helps, but never fixes everything, because the other causes keep feeding each other." })
    ]));

    main.appendChild(el("section", { class: "card think" }, [
      el("h2", { text: "Think about it" }),
      el("ol", null, [
        el("li", { text: "During the boom rounds, the dashboard said things were great. Which hidden danger do you think people in the 1920s should have noticed first? Why didn't they?" }),
        el("li", { text: "Pick two causes and explain how one made the other worse." }),
        el("li", { text: "Why did the depression keep getting worse every year from 1930 to 1933 instead of bouncing back?" })
      ])
    ]));

    main.appendChild(el("div", { class: "actions" }, [
      btn("Play again", function () {
        state.sim = { round: 0, choices: [{}, {}, {}, {}], stage: "decide", step: 0, result: null };
        render(); window.scrollTo(0, 0);
      }, "btn"),
      btn("See the Chain Reaction map →", function () { go("chain"); }, "btn"),
      btn("Experiment in the What-If Lab →", function () { go("lab"); }, "btn primary")
    ]));
  }

  /* =====================================================================
     CHAIN REACTION
     ===================================================================== */
  var NW = 200, NH = 66;
  function edgePoints(a, b, bend) {
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    function trim(n, sx, sy) {
      var tx = sx === 0 ? Infinity : (NW / 2 + 8) / Math.abs(sx), ty = sy === 0 ? Infinity : (NH / 2 + 8) / Math.abs(sy);
      var t = Math.min(tx, ty);
      return { x: n.x + sx * t, y: n.y + sy * t };
    }
    var ux = dx / len, uy = dy / len;
    var nx = -uy, ny = ux;
    var p1 = trim(a, ux + nx * bend * 0.5, uy + ny * bend * 0.5);
    var p2 = trim(b, -ux + nx * bend * 0.5, -uy + ny * bend * 0.5);
    var mx = (p1.x + p2.x) / 2 + nx * bend * len * 0.5, my = (p1.y + p2.y) / 2 + ny * bend * len * 0.5;
    return { d: "M" + p1.x.toFixed(1) + " " + p1.y.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + p2.x.toFixed(1) + " " + p2.y.toFixed(1),
      mx: 0.25 * p1.x + 0.5 * mx + 0.25 * p2.x, my: 0.25 * p1.y + 0.5 * my + 0.25 * p2.y };
  }

  function renderChain() {
    var ch = state.chain;
    var links = D.LINKS[ch.mode];
    main.appendChild(el("section", { class: "round-head" }, [
      el("p", { class: "eyebrow", text: "Chain Reaction" }),
      el("h1", { text: "How the causes fed each other" }),
      el("p", { class: "lead", text: "The causes of the Great Depression were not separate problems. Each one made the others bigger: first during the boom, then during the bust. Tap any arrow (or a connection in the list) to see how." })
    ]));

    var tabs = el("div", { class: "seg-ctl", role: "tablist", "aria-label": "Time period" }, [
      ["boom", "1920s: The Boom"], ["bust", "1929–1933: The Bust"]
    ].map(function (m) {
      return el("button", { type: "button", role: "tab", "aria-selected": ch.mode === m[0] ? "true" : "false", class: ch.mode === m[0] ? "on" : "",
        onclick: function () { ch.mode = m[0]; ch.sel = null; ch.step = -1; render(); } }, m[1]);
    }));

    var sel = ch.sel;
    var activeNodes = {};
    if (sel !== null) { activeNodes[links[sel].from] = true; activeNodes[links[sel].to] = true; }

    var s = svg("svg", { viewBox: ch.mode === "boom" ? "-10 20 690 520" : "0 0 1100 575", class: "diagram" + (ch.mode === "boom" ? " boom" : ""), role: "group", "aria-label": "Diagram of how the causes are connected" });
    var defs = svg("defs");
    ["norm", "hot"].forEach(function (id) {
      defs.appendChild(svg("marker", { id: "arr-" + id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" },
        svg("path", { d: "M0 0 L10 5 L0 10 z", class: "arrowhead " + id })));
    });
    s.appendChild(defs);
    if (ch.mode === "bust") {
      s.appendChild(svg("text", { x: 1090, y: 566, "text-anchor": "end", class: "zone", text: "Dashed boxes = what happened after 1929" }));
    }

    var visible = {};
    links.forEach(function (l) { visible[l.from] = true; visible[l.to] = true; });
    if (ch.mode === "boom") D.ORDER.forEach(function (k) { visible[k] = true; });

    links.forEach(function (l, i) {
      var a = D.NODES[l.from], b = D.NODES[l.to];
      var reverse = links.some(function (x) { return x.from === l.to && x.to === l.from; });
      var e = edgePoints(a, b, l.bend !== undefined ? l.bend : reverse ? 0.18 : 0.06);
      var hot = sel === i;
      var dim = sel !== null && !hot;
      var g = svg("g", { class: "edge" + (hot ? " hot" : "") + (dim ? " dim" : ""), tabindex: "0", role: "button",
        "aria-label": D.NODES[l.from].label + " leads to " + D.NODES[l.to].label,
        onclick: function () { ch.sel = i; ch.step = -1; render(); },
        onkeydown: function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ch.sel = i; render(); } } });
      g.appendChild(svg("path", { d: e.d, class: "edge-hit" }));
      var path = svg("path", { d: e.d, class: "edge-line", "marker-end": "url(#arr-" + (hot ? "hot" : "norm") + ")" });
      if (D.CAUSES[l.from]) path.style.stroke = hot ? "" : causeColor(l.from);
      g.appendChild(path);
      g.appendChild(svg("circle", { cx: e.mx, cy: e.my, r: 13, class: "edge-num" }));
      g.appendChild(svg("text", { x: e.mx, y: e.my + 5, class: "edge-num-t", "text-anchor": "middle", text: String(i + 1) }));
      s.appendChild(g);
    });

    Object.keys(D.NODES).forEach(function (k) {
      if (!visible[k]) return;
      var n = D.NODES[k], c = D.CAUSES[k];
      var g = svg("g", { class: "node " + n.kind + (activeNodes[k] ? " active" : "") + (sel !== null && !activeNodes[k] ? " dim" : "") });
      var r = svg("rect", { x: n.x - NW / 2, y: n.y - NH / 2, width: NW, height: NH, rx: 14 });
      if (c) r.style.stroke = causeColor(k);
      g.appendChild(r);
      g.appendChild(svg("text", { x: n.x, y: n.y + 8, "text-anchor": "middle", class: "node-t", text: (c ? c.icon : n.icon) + " " + n.label }));
      s.appendChild(g);
    });

    var panel;
    if (sel !== null) {
      var L = links[sel];
      panel = el("div", { class: "link-panel", "aria-live": "polite" }, [
        el("div", { class: "link-pair big" }, [nodeChip(L.from), el("span", { class: "arrow", text: " → " }), nodeChip(L.to)]),
        el("p", { text: L.text }),
        el("div", { class: "row" }, [
          btn("← Previous", function () { ch.sel = (sel - 1 + links.length) % links.length; render(); }, "btn small"),
          btn("Next →", function () { ch.sel = (sel + 1) % links.length; render(); }, "btn small"),
          btn("Show all", function () { ch.sel = null; render(); }, "btn small ghost")
        ])
      ]);
    } else {
      panel = el("div", { class: "link-panel muted", "aria-live": "polite" }, [
        el("p", { text: ch.mode === "boom"
          ? "During the 1920s, these connections made the boom bigger and bigger, and made the economy more fragile at the same time."
          : "After the crash, the same connections ran in reverse. Each problem made the others worse, and the Layoffs ↔ Spending loop kept the economy falling year after year." }),
        btn(ch.mode === "boom" ? "Walk through the boom, step by step →" : "Walk through the downward spiral, step by step →", function () { ch.sel = 0; render(); }, "btn primary")
      ]);
    }

    main.appendChild(el("section", { class: "card" }, [tabs, el("div", { class: "diagram-wrap" }, s), panel]));

    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "All connections (" + (ch.mode === "boom" ? "the boom" : "the bust") + ")" }),
      el("ol", { class: "conn-list" }, links.map(function (l, i) {
        return el("li", null, btn([el("span", { class: "link-pair" }, [nodeChip(l.from), el("span", { class: "arrow", text: " → " }), nodeChip(l.to)]),
          el("span", { class: "conn-text", text: l.text })], function () { ch.sel = i; render(); window.scrollTo(0, 0); }, "conn" + (sel === i ? " on" : "")));
      }))
    ]));
  }
  function nodeChip(k) {
    if (D.CAUSES[k]) return chip(k, true);
    var n = D.NODES[k];
    return el("span", { class: "chip chip-sm c-effect", text: n.icon + " " + n.label });
  }

  /* =====================================================================
     WHAT-IF LAB
     ===================================================================== */
  function labChoices(levels) {
    return [0, 1, 2, 3].map(function (r) {
      var o = {};
      D.ORDER.forEach(function (k) {
        var lv = levels[k];
        o[k] = lv === 2 ? M.HISTORY[r][k] : lv;
      });
      return o;
    });
  }

  function renderLab() {
    var lab = state.lab;
    main.appendChild(el("section", { class: "round-head" }, [
      el("p", { class: "eyebrow", text: "What-If Lab" }),
      el("h1", { text: "What if Americans had made different choices?" }),
      el("p", { class: "lead", text: "Turn each cause up or down for the whole decade, 1922–1929. “1920s-style” means the choices most Americans really made. The results update instantly." })
    ]));

    var controls = el("div", { class: "lab-controls" }, D.ORDER.map(function (k) {
      return el("div", { class: "lab-row c-" + k }, [
        el("div", { class: "lab-name" }, [chip(k), el("span", { class: "muted small", text: " " + D.DECISIONS[k].role })]),
        el("div", { class: "seg-ctl small", role: "radiogroup", "aria-label": D.CAUSES[k].name }, LEVEL_NAMES.map(function (nm, lv) {
          return el("button", { type: "button", role: "radio", "aria-checked": lab[k] === lv ? "true" : "false", class: lab[k] === lv ? "on" : "",
            onclick: function () { lab[k] = lv; render(); var f = document.querySelector(".lab-row.c-" + k + " .on"); if (f) f.focus({ preventScroll: true }); } }, nm);
        }))
      ]);
    }));
    var presets = el("div", { class: "row" }, [
      btn("All careful", function () { D.ORDER.forEach(function (k) { lab[k] = 0; }); render(); }, "btn small"),
      btn("All moderate", function () { D.ORDER.forEach(function (k) { lab[k] = 1; }); render(); }, "btn small"),
      btn("Real 1920s", function () { D.ORDER.forEach(function (k) { lab[k] = 2; }); render(); }, "btn small")
    ]);

    var ch = labChoices(lab);
    var res = M.simulate(ch), o = res.outcome;
    var v = verdict(o);
    var tiles = el("div", { class: "tiles" }, [
      tile("Highest unemployment", o.unemp + "%", "Real: " + D.HISTORY.unemp + "%", o.unemp / 30),
      tile("Banks failed", num(o.banksFailed), "Real: over " + num(D.HISTORY.banksFailed), o.banksFailed / 10000),
      tile("Stock market fall", o.dowFallPct + "%", "Real: " + D.HISTORY.dowFallPct + "%", o.dowFallPct / 90),
      tile("Economy shrank", o.gdpFallPct + "%", "Real: about " + D.HISTORY.gdpFallPct + "%", o.gdpFallPct / 30)
    ]);

    var xs = ["1929", "1930", "1931", "1932", "1933"];
    var mine = [res.rounds[3].unemp].concat(res.bust.slice(1).map(function (b) { return b.unemp; }));
    var hist = xs.map(function (x) { return D.HISTORY.unempByYear[x]; });

    main.appendChild(el("section", { class: "card lab" }, [
      el("div", { class: "lab-grid" }, [
        el("div", null, [el("h2", { text: "Your settings" }), controls, presets]),
        el("div", { "aria-live": "polite" }, [
          el("h2", { text: "Result: " + v.t }),
          tiles,
          lineChart({ xs: xs, yMax: 40, label: "Unemployment with these settings compared with real history", title: "Unemployment rate",
            yFmt: function (x) { return Math.round(x) + "%"; },
            series: [{ name: "These settings", color: "var(--bad)", vals: mine }, { name: "Real history", color: "var(--muted)", vals: hist, dash: true }] })
        ])
      ])
    ]));

    var imp = impactOfEach(ch);
    main.appendChild(el("section", { class: "card" }, [
      el("h2", { text: "With these settings, which single fix helps most?" }),
      el("p", { text: "Each bar shows how much lower the highest unemployment rate would be if only that ONE group had been careful." }),
      impactBars(imp, "pts")
    ]));

    main.appendChild(teamworkPanel());
  }
  function tile(label, val, sub, frac) {
    var f = el("span", { class: "fill" });
    f.style.width = Math.min(100, Math.max(2, frac * 100)) + "%";
    return el("div", { class: "tile" }, [el("div", { class: "tile-label", text: label }), el("div", { class: "tile-val", text: val }),
      el("div", { class: "bar", "aria-hidden": "true" }, f), el("div", { class: "tile-sub", text: sub })]);
  }

  /* Alone vs together: the key idea that causes amplify each other. */
  var teamworkCache = null;
  function teamworkPanel() {
    if (!teamworkCache) {
      var zero = { consumer: 0, credit: 0, overprod: 0, specul: 0, banks: 0 };
      var base = M.simulate(labChoices(zero)).outcome;
      var alone = D.ORDER.map(function (k) {
        var lv = Object.assign({}, zero); lv[k] = 2;
        var o = M.simulate(labChoices(lv)).outcome;
        return { k: k, add: Math.max(0, o.unemp - base.unemp), banks: o.banksFailed };
      });
      var all = M.simulate(M.HISTORY).outcome;
      teamworkCache = { base: base, alone: alone, all: all,
        sum: alone.reduce(function (a, x) { return a + x.add; }, 0),
        together: all.unemp - base.unemp,
        sumBanks: alone.reduce(function (a, x) { return a + x.banks; }, 0) };
    }
    var t = teamworkCache;
    var max = Math.max(t.sum, t.together);
    function seg(k, v) {
      var s = el("span", { class: "seg" });
      s.style.flex = "0 0 " + (v / max * 100) + "%";
      s.style.background = causeColor(k);
      s.title = D.CAUSES[k].name + ": +" + Math.round(v * 10) / 10 + " points";
      return s;
    }
    var together = el("span", { class: "seg" });
    together.style.flex = "0 0 " + (t.together / max * 100) + "%";
    together.style.background = "var(--bad)";
    return el("section", { class: "card teamwork" }, [
      el("h2", { text: "The big idea: the causes made each other worse" }),
      el("p", { text: "We tested each cause ALONE at 1920s strength (everyone else careful), then all five TOGETHER, the way it really happened. Here is how many points each added to unemployment:" }),
      el("div", { class: "tw-row" }, [el("div", { class: "tw-label", text: "Each cause alone, added up" }), el("div", { class: "stack" }, t.alone.map(function (x) { return seg(x.k, x.add); })), el("div", { class: "tw-num", text: "+" + Math.round(t.sum) + " pts" })]),
      el("div", { class: "tw-row" }, [el("div", { class: "tw-label", text: "All five together" }), el("div", { class: "stack" }, together), el("div", { class: "tw-num", text: "+" + Math.round(t.together) + " pts" })]),
      el("ul", { class: "plain small" }, t.alone.map(function (x) {
        return el("li", null, [chip(x.k, true), " alone: unemployment +" + Math.round(x.add * 10) / 10 + " points, " + num(x.banks) + " banks failed"]);
      })),
      el("p", null, [el("strong", { text: "Together: +" + Math.round(t.together) + " points and " + num(t.all.banksFailed) + " banks failed. " }),
        "Alone, no single cause comes close to a Great Depression: some do almost no harm by themselves, and the worst causes a recession. Combined, they feed each other and the damage is far bigger than the parts added up. Look at the banks especially: almost no banks fail from any single cause, but thousands fail when risky banks meet a stock bubble and families drowning in debt."])
    ]);
  }

  /* =====================================================================
     KEY TERMS
     ===================================================================== */
  function renderTerms() {
    var tm = state.terms;
    main.appendChild(el("section", { class: "round-head" }, [
      el("p", { class: "eyebrow", text: "Reference" }),
      el("h1", { text: "Key Terms" }),
      el("p", { class: "lead", text: "Vocabulary for the causes of the Great Depression. Search, or filter by cause." })
    ]));
    var list = el("div", { class: "terms", "aria-live": "polite" });
    var count = el("p", { class: "muted small" });
    function draw() {
      list.textContent = "";
      var q = tm.q.trim().toLowerCase();
      var shown = D.TERMS.filter(function (x) {
        return (tm.filter === "all" || x.c === tm.filter) &&
          (!q || x.t.toLowerCase().indexOf(q) >= 0 || x.d.toLowerCase().indexOf(q) >= 0);
      }).sort(function (a, b) { return a.t.localeCompare(b.t); });
      count.textContent = shown.length + " of " + D.TERMS.length + " terms";
      if (!shown.length) list.appendChild(el("p", { class: "muted", text: "No terms match. Try a different word." }));
      shown.forEach(function (x) {
        list.appendChild(el("article", { class: "term" + (x.c !== "general" ? " c-" + x.c : "") }, [
          el("div", { class: "term-top" }, [el("h3", { text: x.t }), x.c === "general" ? el("span", { class: "chip chip-sm c-effect", text: "General" }) : chip(x.c, true)]),
          el("p", { text: x.d }),
          el("p", { class: "ex" }, [el("strong", { text: "1920s–30s: " }), x.e])
        ]));
      });
    }
    var input = el("input", { type: "search", id: "termSearch", maxlength: "40", placeholder: "Search terms…", "aria-label": "Search key terms", value: tm.q, autocomplete: "off",
      oninput: function () { tm.q = this.value; draw(); } });
    var filters = el("div", { class: "filters", role: "group", "aria-label": "Filter by cause" },
      [["all", "All"], ["general", "General"]].concat(D.ORDER.map(function (k) { return [k, D.CAUSES[k].icon + " " + D.CAUSES[k].short]; })).map(function (f) {
        return el("button", { type: "button", class: "filter" + (tm.filter === f[0] ? " on" : "") + (D.CAUSES[f[0]] ? " c-" + f[0] : ""), "aria-pressed": tm.filter === f[0] ? "true" : "false",
          onclick: function () { tm.filter = f[0]; render(); } }, f[1]);
      }));
    main.appendChild(el("section", { class: "card" }, [el("div", { class: "term-tools" }, [input, filters]), count, list]));
    draw();
  }

  /* =====================================================================
     QUIZ
     ===================================================================== */
  function renderQuiz() {
    var qz = state.quiz;
    var answered = Object.keys(qz).length;
    var right = Object.keys(qz).filter(function (i) { return qz[i] === D.QUIZ[i].ok; }).length;
    main.appendChild(el("section", { class: "round-head" }, [
      el("p", { class: "eyebrow", text: "Check Yourself" }),
      el("h1", { text: "Quick check" }),
      el("p", { class: "lead", text: "Answer each question to see if you're right. Nothing is saved or sent to anyone." }),
      el("p", { class: "score", text: "Score: " + right + " / " + answered + " answered (" + D.QUIZ.length + " questions)" })
    ]));
    main.appendChild(el("ol", { class: "quiz" }, D.QUIZ.map(function (q, i) {
      var done = qz[i] !== undefined;
      return el("li", { class: "card q-card", id: "q" + i }, [
        el("p", { class: "q", text: q.q }),
        el("div", { class: "q-opts" }, q.a.map(function (a, j) {
          var cls = "opt";
          if (done && j === q.ok) cls += " correct";
          else if (done && j === qz[i]) cls += " wrong";
          return el("button", { type: "button", class: cls, disabled: done ? true : null,
            onclick: function () { qz[i] = j; render(); var c = document.getElementById("q" + i); if (c) { c.scrollIntoView({ block: "nearest" }); } } },
            [done && j === q.ok ? "✓ " : done && j === qz[i] ? "✗ " : "", a]);
        })),
        done ? el("p", { class: "why " + (qz[i] === q.ok ? "good" : "bad") }, [el("strong", { text: qz[i] === q.ok ? "Correct! " : "Not quite. " }), q.why]) : null
      ]);
    })));
    if (answered) main.appendChild(el("div", { class: "actions" }, btn("Reset the quiz", function () { state.quiz = {}; render(); window.scrollTo(0, 0); }, "btn")));
  }

  render();
})();
