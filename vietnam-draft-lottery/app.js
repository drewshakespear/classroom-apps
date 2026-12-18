// The Vietnam Draft Lottery — runs entirely in the browser.
// Privacy: the chosen month and day live only in the variables below. Nothing is stored
// (no sessionStorage, no URL), and nothing is sent anywhere (this page has no network access).
(function () {
  "use strict";

  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // leap-year calendar (index includes Feb 29)

  // cutoff = highest number called for induction; null = no one was drafted.
  const LOTTERIES = [
    { key: 1969, title: "1969 lottery", held: "Drawn Dec. 1, 1969", born: "Men born 1944–1950", year: "for the 1970 draft", cutoff: 195, max: 366 },
    { key: 1970, title: "1970 lottery", held: "Drawn July 1, 1970", born: "Men born in 1951", year: "for the 1971 draft", cutoff: 125, max: 365 },
    { key: 1971, title: "1971 lottery", held: "Drawn Aug. 5, 1971", born: "Men born in 1952", year: "for the 1972 draft", cutoff: 95, max: 366 },
    { key: 1972, title: "1972 lottery", held: "Drawn Feb. 2, 1972", born: "Men born in 1953", year: "for the 1973 draft", cutoff: null, max: 365 },
  ];

  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const monthSel = $("month"), daySel = $("day");
  let month = -1, day = 0;      // nothing chosen yet
  let gridLottery = 1969;

  function dayIndex(m, d) {
    let i = 0;
    for (let k = 0; k < m; k++) i += DAYS_IN[k];
    return i + d - 1;
  }
  function numberFor(key, m, d) { return window.DRAFT_NUMBERS[key][dayIndex(m, d)]; }
  function isCalled(lot, n) { return lot.cutoff != null && n != null && n <= lot.cutoff; }
  function ordinalDate(m, d) { return MONTHS[m] + " " + d; }

  // ---------- picker ----------
  function fillMonths() {
    const ph = el("option", null, "Choose…"); ph.value = ""; monthSel.append(ph);
    MONTHS.forEach((name, i) => { const o = el("option", null, name); o.value = String(i); monthSel.append(o); });
  }
  function fillDays() {
    const keep = day;
    daySel.replaceChildren();
    const ph = el("option", null, "Choose…"); ph.value = ""; daySel.append(ph);
    const count = month >= 0 ? DAYS_IN[month] : 31;
    for (let d = 1; d <= count; d++) { const o = el("option", null, String(d)); o.value = String(d); daySel.append(o); }
    day = keep && keep <= count ? keep : 0;
    daySel.value = day ? String(day) : "";
  }

  function choose(m, d) {
    month = m; fillDays(); day = d; daySel.value = String(d); monthSel.value = String(m);
    render();
  }

  // ---------- results ----------
  function render() {
    const ready = month >= 0 && day > 0;
    $("results").hidden = !ready;
    renderGrid();
    if (!ready) return;

    const first = LOTTERIES[0];
    const n69 = numberFor(1969, month, day);
    const called69 = isCalled(first, n69);
    const hl = $("headline");
    hl.className = "card headline " + (called69 ? "called" : "safe");
    $("hlKicker").textContent = ordinalDate(month, day) + " · 1969 lottery (the first and largest)";
    $("hlBig").textContent = called69 ? "Number " + n69 + ": called up" : "Number " + n69 + ": not called";
    $("hlText").textContent = called69
      ? "A man born on " + ordinalDate(month, day) + " between 1944 and 1950 drew number " + n69 + ". Draft boards called every number up to 195 in 1970, so he could have received an order to report for a physical exam and induction into the Army."
      : "A man born on " + ordinalDate(month, day) + " between 1944 and 1950 drew number " + n69 + ". Draft boards stopped at 195 in 1970, so he would almost certainly not have been drafted.";

    const wrap = $("lotteries");
    wrap.replaceChildren();
    for (const lot of LOTTERIES) wrap.append(lotteryCard(lot, numberFor(lot.key, month, day)));
  }

  function lotteryCard(lot, n) {
    const status = n == null || lot.cutoff == null ? "none" : (n <= lot.cutoff ? "called" : "safe");
    const card = el("article", "lot " + status);
    card.append(el("h3", null, lot.title));
    card.append(el("p", "who", lot.born + " · " + lot.year));

    if (n == null) {
      card.append(el("p", "num", "—"));
      card.append(el("span", "verdict", "No such date"));
      card.append(el("p", "why", lot.born.replace("Men born in ", "") + " was not a leap year, so no one in this lottery was born on February 29."));
      return card;
    }
    const num = el("p", "num", String(n));
    num.append(el("small", null, " of " + lot.max));
    card.append(num);

    const gauge = el("div", "gauge");
    gauge.setAttribute("role", "img");
    if (lot.cutoff != null) {
      const zone = el("div", "zone"); zone.style.width = (lot.cutoff / lot.max * 100) + "%"; gauge.append(zone);
      gauge.setAttribute("aria-label", "Number " + n + " out of " + lot.max + "; numbers 1 to " + lot.cutoff + " were called");
    } else {
      gauge.setAttribute("aria-label", "Number " + n + " out of " + lot.max + "; no numbers were called");
    }
    const mark = el("div", "mark"); mark.style.left = ((n - 0.5) / lot.max * 100) + "%"; gauge.append(mark);
    card.append(gauge);
    const labels = el("div", "gauge-labels");
    labels.append(el("span", null, "1 (called first)"), el("span", null, String(lot.max)));
    card.append(labels);

    if (status === "called") {
      card.append(el("span", "verdict", "Called"));
      card.append(el("p", "why", "Cutoff was " + lot.cutoff + ". Number " + n + " was " + (lot.cutoff - n === 0 ? "the very last number called." : (lot.cutoff - n) + " below the cutoff.")));
    } else if (status === "safe") {
      card.append(el("span", "verdict", "Not called"));
      card.append(el("p", "why", "Cutoff was " + lot.cutoff + ". Number " + n + " was " + (n - lot.cutoff) + " above it."));
    } else {
      card.append(el("span", "verdict", "No one drafted"));
      card.append(el("p", "why", "The draft ended before these numbers were used. No man born in 1953 was drafted."));
    }
    return card;
  }

  // ---------- month chart (1969 unfairness) ----------
  function renderMonthChart() {
    const box = $("monthChart");
    box.append(el("div", "mc-title", "1969 lottery: share of each month’s birthdays that were called (number 195 or lower)"));
    const nums = window.DRAFT_NUMBERS[1969];
    let idx = 0;
    for (let m = 0; m < 12; m++) {
      let called = 0;
      for (let d = 0; d < DAYS_IN[m]; d++, idx++) if (nums[idx] <= 195) called++;
      const row = el("div", "mc-row");
      const bar = el("div", "mc-bar");
      const fill = el("span"); fill.style.width = (called / DAYS_IN[m] * 100) + "%"; bar.append(fill);
      row.append(el("span", null, SHORT[m]), bar, el("b", null, called + "/" + DAYS_IN[m]));
      row.setAttribute("aria-label", MONTHS[m] + ": " + called + " of " + DAYS_IN[m] + " days called");
      box.append(row);
    }
    box.append(el("p", "muted small", "If the drawing had been fair, each month would be called about 53% of the time (195 out of 366 days)."));
  }

  // ---------- explore grid ----------
  function renderTabs() {
    const tabs = $("tabs");
    for (const lot of LOTTERIES) {
      const b = el("button", null, lot.title + " (" + lot.born.replace(/^Men born (in )?/, "") + ")");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => { gridLottery = lot.key; renderGrid(); });
      b.dataset.key = String(lot.key);
      tabs.append(b);
    }
  }

  function renderGrid() {
    const lot = LOTTERIES.find(l => l.key === gridLottery);
    for (const b of $("tabs").children) b.setAttribute("aria-selected", String(b.dataset.key === String(gridLottery)));
    const grid = $("grid");
    grid.replaceChildren();
    const nums = window.DRAFT_NUMBERS[lot.key];
    for (let m = 0; m < 12; m++) {
      const row = el("div", "grow");
      row.append(el("span", "ml", SHORT[m]));
      for (let d = 1; d <= 31; d++) {
        if (d > DAYS_IN[m]) { const c = el("span", "cell blank"); row.append(c); continue; }
        const n = nums[dayIndex(m, d)];
        if (n == null) { const c = el("span", "cell blank"); row.append(c); continue; }
        const c = el("button", "cell");
        c.type = "button";
        if (isCalled(lot, n)) c.classList.add("called");
        if (m === month && d === day) c.classList.add("sel");
        const label = ordinalDate(m, d) + ": number " + n + (lot.cutoff == null ? " (no one drafted)" : isCalled(lot, n) ? " (called)" : " (not called)");
        c.title = label;
        c.setAttribute("aria-label", label);
        c.addEventListener("click", () => {
          choose(m, d);
          $("results").scrollIntoView({ block: "start" });
        });
        row.append(c);
      }
      grid.append(row);
    }
  }

  // ---------- wire up ----------
  fillMonths();
  fillDays();
  renderTabs();
  renderMonthChart();
  render();

  monthSel.addEventListener("change", () => {
    month = monthSel.value === "" ? -1 : Number(monthSel.value);
    fillDays();
    render();
  });
  daySel.addEventListener("change", () => {
    day = daySel.value === "" ? 0 : Number(daySel.value);
    render();
  });
  $("randomBtn").addEventListener("click", () => {
    const i = Math.floor(Math.random() * 366);
    let m = 0, rest = i;
    while (rest >= DAYS_IN[m]) { rest -= DAYS_IN[m]; m++; }
    choose(m, rest + 1);
  });
  $("picker").addEventListener("submit", e => e.preventDefault());
})();
