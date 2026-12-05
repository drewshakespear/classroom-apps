/* Boom to Bust — the economic model.
   A simplified teaching model, not a real economic forecast. Pure functions only:
   no DOM, no storage, no network. Used by app.js (and by tests under Node). */
(function (root) {
  "use strict";

  var CAUSES = ["consumer", "credit", "overprod", "specul", "banks"];
  var TOTAL_BANKS = 25000;   // about how many U.S. banks existed in 1929

  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function round1(x) { return Math.round(x * 10) / 10; }

  /* choices: array of 4 rounds, each { consumer, credit, overprod, specul, banks } with levels 0, 1 or 2. */
  function simulate(choices) {
    var st = {
      year: 1922, gdp: 100, dow: 100, value: 100, debt: 10, unsold: 2,
      margin: 1, bankRisk: 12, unemp: 6.7, lastDowG: 0
    };
    var rounds = [];
    var sumS = 0;

    choices.forEach(function (ch, r) {
      var s = ch.consumer, c = ch.credit, o = ch.overprod, m = ch.specul, b = ch.banks;
      var links = [];
      sumS += s;

      // Families' spending: wages grow a little; consumerism and credit add more,
      // stock gains make people feel rich, old debts take a bite out of paychecks.
      var wealth = st.lastDowG >= 40 ? 3 : st.lastDowG >= 20 ? 1.5 : 0;
      var debtDrag = st.debt / 7;
      var combo = 1.5 * s * c;
      var demandG = 4 + 2 * s + 3 * c + combo + wealth - debtDrag;
      if (combo > 0) links.push(["consumer", "credit", "Credit let families buy more of the goods they wanted than their paychecks allowed."]);
      if (wealth > 0) links.push(["specul", "consumer", "Stock gains made investors feel rich, so they spent more on new goods."]);
      if (debtDrag > 3) links.push(["credit", "consumer", "Monthly payments on old debts are starting to eat into what families can spend."]);

      // Factories: expand when owners choose to, faster when sales are booming or loans are easy.
      var boomPull = demandG >= 10 ? 3 : 0;
      var prodG = 4 + 4.5 * o + boomPull + 1.5 * b;
      if (boomPull) links.push(["consumer", "overprod", "Booming sales convinced factory owners to build even more."]);
      if (b > 0 && o > 0) links.push(["banks", "overprod", "Easy bank loans paid for new factories and machines."]);

      // Household debt
      var debtAdd = 4 * c + 2.5 * s * c - (c === 0 ? 4 : 0);
      st.debt = clamp(st.debt + debtAdd, 4, 120);

      // Goods made but not sold pile up in warehouses
      st.unsold = Math.max(0, st.unsold + prodG - demandG);
      if (prodG - demandG > 2) links.push(["overprod", "overprod", "Factories made more than families could buy. Unsold goods are piling up."]);

      // Real value of companies follows the goods they actually sell
      var realG = Math.min(prodG, demandG);
      st.value *= 1 + realG * 1.1 / 100;
      st.gdp *= 1 + realG / 100;

      // Stock prices: real growth, plus speculation, fed by bank loans and by rising prices themselves
      var dowG;
      if (m === 0) {
        dowG = realG * 1.1;
        var next = st.dow * (1 + dowG / 100);
        st.dow = next + (st.value - next) * 0.5;
      } else {
        var momentum = st.lastDowG * 0.35 * m / 2;
        var fuel = 4 * b * m;
        dowG = realG * 1.1 + [0, 7, 13][m] + fuel + momentum;
        st.dow *= 1 + dowG / 100;
        if (fuel > 0) links.push(["banks", "specul", "Banks lent money to speculators, so they could buy even more stock."]);
        if (momentum > 6) links.push(["specul", "specul", "Rising prices attracted new buyers, which pushed prices even higher: a bubble."]);
        if (o > 0) links.push(["overprod", "specul", "Growing company output made stocks look like a sure thing."]);
      }
      st.margin = clamp(st.margin + [0, 1, 2.4][m] * (1 + 0.5 * b) - (m === 0 ? 0.8 : 0), 0.3, 20);

      // How much of the banks' money is in risky places
      st.bankRisk = clamp(st.bankRisk + 4.5 * b + 3 * b * m + 1.5 * b * c - (b === 0 ? 5 : 0), 3, 100);
      if (b > 0 && m > 0) links.push(["specul", "banks", "Banks put depositors' money into the stock market and into loans to speculators."]);
      if (b > 0 && c > 0) links.push(["banks", "credit", "Banks made credit easy to get, so families borrowed more."]);

      st.unemp = clamp(st.unemp - realG * 0.12 + (st.unsold > 12 ? 0.6 : 0), 3.2, 30);

      var gdpG = realG;
      st.lastDowG = (st.dow / (rounds.length ? rounds[rounds.length - 1].dow : 100) - 1) * 100;
      rounds.push({
        years: (1922 + r * 2) + "–" + (1923 + r * 2),
        dow: round1(st.dow), value: round1(st.value), debt: round1(st.debt), unsold: round1(st.unsold),
        margin: round1(st.margin), bankRisk: round1(st.bankRisk), unemp: round1(st.unemp), gdp: round1(st.gdp),
        demandG: round1(demandG), prodG: round1(prodG), dowG: round1(st.lastDowG), gdpG: round1(gdpG), links: links
      });
    });

    var bust = runBust(st, sumS / (2 * choices.length));
    return { rounds: rounds, boom: st, bust: bust.years, outcome: bust.outcome, weak: bust.weak };
  }

  /* 1929–1933: the shocks feed each other year after year. */
  function runBust(st, consumerShare) {
    var peak = { dow: st.dow, gdp: st.gdp };
    var bubble = st.dow / st.value;
    var w = {
      specul: clamp((bubble - 1) / 1.6 + st.margin / 20, 0, 1.3),
      banks: clamp((st.bankRisk - 8) / 75, 0, 1.3),
      credit: clamp((st.debt - 6) / 65, 0, 1.3),
      overprod: clamp(st.unsold / 20, 0, 1.3),
      consumer: clamp(consumerShare, 0, 1)
    };

    var years = [];
    var dow = st.dow, gdp = st.gdp, unemp = st.unemp;
    var failedTotal = 0, money = 100;
    var prevFail = 0, prevLayoff = 0, unsold = st.unsold;

    // The crash (October–November 1929): air comes out of the bubble; margin calls force more selling
    var bubbleDrop = 1 - Math.pow(1 / Math.max(bubble, 1), 0.45);
    var marginDrop = clamp(st.margin * 0.008, 0, 0.12);
    var crashDrop = clamp(0.04 + bubbleDrop + marginDrop, 0, 0.55);
    var dowAfterCrash = dow * (1 - crashDrop);
    years.push({
      key: "crash", year: "Oct. 1929",
      dowFrom: round1(dow), dowTo: round1(dowAfterCrash), crashDrop: Math.round(crashDrop * 100),
      bubblePct: Math.round((bubble - 1) * 100), marginDropPct: Math.round(marginDrop * 100), margin: round1(st.margin)
    });
    dow = dowAfterCrash;
    var stockShock = crashDrop;

    [1930, 1931, 1932, 1933].forEach(function (yr, i) {
      // 1. Banks lose money: stocks they own, loans to speculators, loans to families who can't pay
      var defaults = w.credit * (0.9 * prevLayoff + 0.01);
      var bankLoss = w.banks * (0.25 * stockShock * Math.min(1, w.specul + 0.2) + 0.5 * defaults);
      var runs = prevFail * 0.7 * Math.min(1, w.banks);           // panic spreads from failed banks
      var failRate = clamp(bankLoss * 0.35 + runs, 0, 0.2);
      if (i === 3) failRate *= 1.15;                               // the 1933 banking panic
      var failedNow = Math.round(TOTAL_BANKS * failRate);
      failedTotal += failedNow;

      // 2. Money disappears with the failed banks
      var moneyLoss = clamp(failRate * 0.9, 0, 0.4);
      money *= 1 - moneyLoss;

      // 3. Families spend less: lost savings, debt payments, luxury goods cut first, laid-off workers
      var parts = {
        money: 0.4 * moneyLoss,
        debt: w.credit * (i < 3 ? 0.017 : 0.006),
        luxury: w.consumer * (i === 0 ? 0.03 : 0.008) * (0.4 + stockShock),
        layoffs: 0.3 * prevLayoff,
        stocks: 0.05 * stockShock * Math.min(1, w.specul)
      };
      var spendDrop = clamp(parts.money + parts.debt + parts.luxury + parts.layoffs + parts.stocks, 0, 0.3);

      // 4. Factories cut back: less spending plus warehouses already full
      var cleared = Math.min(unsold * 0.4, 7);
      var clearOut = cleared / 100;
      unsold -= cleared;
      var prodCut = clamp(spendDrop + clearOut * 0.4, 0, 0.2);
      if (i === 3) prodCut *= 0.4;  // the fall slows by 1933
      gdp *= 1 - prodCut;

      // 5. Layoffs
      var layoff = prodCut;
      unemp = clamp(unemp + layoff * 64, 2, 40);

      // 6. Stocks follow profits down
      var dowDrop = clamp(prodCut * 1.6 + failRate * 1.5 + (i < 3 ? 0.12 * Math.min(1, w.specul) : 0), 0, 0.6);
      if (i === 3) dowDrop = -0.15;   // a small bounce in 1933
      var dowFrom = dow;
      dow *= 1 - dowDrop;
      stockShock = Math.max(0, dowDrop);

      years.push({
        key: "y" + yr, year: String(yr),
        failed: failedNow, failedTotal: failedTotal, moneyLossPct: Math.round(moneyLoss * 100), money: round1(money),
        spendDropPct: Math.round(spendDrop * 100), prodCutPct: Math.round(prodCut * 100), clearOutPct: Math.round(clearOut * 100),
        unemp: round1(unemp), gdpDropTotal: Math.round((1 - gdp / peak.gdp) * 100),
        dowFrom: round1(dowFrom), dow: round1(dow), defaultsPct: Math.round(defaults * 100), parts: parts
      });
      prevFail = failRate; prevLayoff = layoff;
    });

    var minDow = years.reduce(function (a, y) { return Math.min(a, y.dow !== undefined ? y.dow : y.dowTo); }, Infinity);
    var maxUnemp = years.reduce(function (a, y) { return y.unemp ? Math.max(a, y.unemp) : a; }, 0);
    var maxGdp = years.reduce(function (a, y) { return y.gdpDropTotal !== undefined ? Math.max(a, y.gdpDropTotal) : a; }, 0);
    return {
      years: years, weak: w,
      outcome: {
        peakDow: round1(peak.dow), lowDow: round1(minDow), dowFallPct: Math.round((1 - minDow / peak.dow) * 100),
        unemp: round1(maxUnemp), banksFailed: failedTotal, moneyFallPct: Math.round(100 - money), gdpFallPct: maxGdp
      }
    };
  }

  function constant(levels) {
    return [0, 1, 2, 3].map(function () { return Object.assign({}, levels); });
  }

  var HISTORY = [
    { consumer: 1, credit: 1, overprod: 1, specul: 1, banks: 1 },
    { consumer: 2, credit: 2, overprod: 1, specul: 1, banks: 1 },
    { consumer: 2, credit: 2, overprod: 2, specul: 2, banks: 2 },
    { consumer: 2, credit: 2, overprod: 2, specul: 2, banks: 2 }
  ];

  root.GD_MODEL = { simulate: simulate, constant: constant, HISTORY: HISTORY, CAUSES: CAUSES, TOTAL_BANKS: TOTAL_BANKS };
})(typeof window !== "undefined" ? window : globalThis);
