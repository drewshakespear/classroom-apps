/* The 1933 Family Dilemma.
   Runs entirely in the browser: no database, no storage, no network requests.
   All text is added with textContent (never innerHTML). */
(function () {
  "use strict";
  var D = window.FD_DATA;
  var main = document.getElementById("main");

  var STEPS = [
    { key: "intro", label: "The family", min: 2 },
    { key: "nov", label: "January budget", min: 4 },
    { key: "novResult", label: "January", min: 2 },
    { key: "twist", label: "Twist card", min: 3 },
    { key: "relief", label: "Relief office", min: 1 },
    { key: "dec", label: "February budget", min: 4 },
    { key: "decResult", label: "February", min: 2 },
    { key: "ending", label: "March 1933", min: 3 }
  ];

  var S;           // game state
  var tab = "activity";
  var vocabQuery = "";

  function newGame() {
    S = {
      step: "intro",
      stats: { health: 70, shelter: 70, spirits: 60, future: 65 },
      prev: null,
      f: { owed: 0, novOwed: 0, sick: 1, boots: "holes" }, // flags
      nov: {}, dec: {},
      twist: null, relief: null, evictChoice: null,
      novCash: 18, decCash: 0, voucher: 0, leftover: 0,
      novResults: [], decResults: [], log: []
    };
  }

  /* ---------- helpers ---------- */
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    });
    add(e, kids);
    return e;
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
  function btn(label, onclick, cls, extra) {
    var a = { type: "button", class: cls || "btn", onclick: onclick };
    if (extra) Object.keys(extra).forEach(function (k) { a[k] = extra[k]; });
    return el("button", a, label);
  }
  function money(n) { return "$" + n; }
  function clamp(n) { return Math.max(0, Math.min(100, Math.round(n))); }
  function go(step) {
    S.step = step;
    render();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function fx(R, text, changes, tone) {
    R.push({ text: text, fx: changes || {}, tone: tone || null });
  }
  function applyResults(R) {
    S.prev = JSON.parse(JSON.stringify(S.stats));
    R.forEach(function (r) {
      Object.keys(r.fx).forEach(function (k) { S.stats[k] = clamp(S.stats[k] + r.fx[k]); });
    });
  }

  /* =====================================================================
     JANUARY 1933: the budget menu (fixed)
     ===================================================================== */
  function novCategories() {
    return [
      { key: "rent", icon: "🏠", title: "Rent", full: 12, desc: "The landlord expects $12 on the first of the month.", options: [
        { id: "pay", cost: 12, label: "Pay the full rent" },
        { id: "half", cost: 6, label: "Pay half and beg the landlord for more time" },
        { id: "skip", cost: 0, label: "Skip the rent and risk eviction" }
      ] },
      { key: "food", icon: "🍞", title: "Food", full: 10, desc: "$10 buys basic groceries for four people for a month.", options: [
        { id: "full", cost: 10, label: "Buy basic groceries" },
        { id: "lean", cost: 7, label: "Stretch it: flour, dried beans, day-old bread" },
        { id: "bare", cost: 4, label: "Rely on soup kitchens; the parents skip meals" }
      ] },
      { key: "heat", icon: "🔥", title: "Coal / heating", full: 4, desc: "It's the middle of winter, and the coal bin is almost empty. The coal stove heats the flat.", options: [
        { id: "buy", cost: 4, label: "Buy a month of coal" },
        { id: "half", cost: 2, label: "Buy half; heat one room and wear coats indoors" },
        { id: "scavenge", cost: 0, label: "Send Joe to pick up coal along the railroad tracks" }
      ] },
      { key: "light", icon: "💡", title: "Electricity", full: 2, desc: "Lights for the evening, and power for the family radio.", options: [
        { id: "keep", cost: 2, label: "Keep the electricity on" },
        { id: "cut", cost: 0, label: "Let it be shut off; use candles and an oil lamp" }
      ] },
      { key: "shoes", icon: "👢", title: "Shoes / clothing", full: 3, desc: "Dottie's winter boots have holes in the soles.", options: [
        { id: "buy", cost: 3, label: "Buy Dottie a new pair of boots" },
        { id: "repair", cost: 1, label: "Have the cobbler patch the old boots" },
        { id: "cardboard", cost: 0, label: "Line the boots with cardboard" }
      ] },
      { key: "medical", icon: "🩺", title: "Medical", full: 3, desc: "Dottie has had a fever and a cough for a week.", options: [
        { id: "doctor", cost: 3, label: "Pay for a doctor's visit" },
        { id: "tonic", cost: 1, label: "Buy a cheap 'tonic' at the drugstore" },
        { id: "wait", cost: 0, label: "Wait and hope it passes" }
      ] }
    ];
  }

  function resolveJanuary() {
    var c = S.nov, f = S.f, R = [];
    // rent
    if (c.rent === "pay") fx(R, "Rent is paid. The landlord nods. The roof is safe, for now.", { shelter: 8 }, "good");
    else if (c.rent === "half") { f.owed = 6; fx(R, "The landlord takes $6 and warns: \"The other $6 by the end of February, or you're out.\"", { shelter: -12, spirits: -3 }, "bad"); }
    else { f.owed = 12; fx(R, "An eviction notice is nailed to your door: pay what you owe by the end of February or leave.", { shelter: -28, spirits: -6 }, "bad"); }
    f.novOwed = f.owed;
    // food
    if (c.food === "full") fx(R, "Meals are plain but filling: potatoes, bread, beans and a little milk.", { health: 4 }, "good");
    else if (c.food === "lean") fx(R, "Meals are thin. Mom waters down the soup to make it last the week.", { health: -5 });
    else { f.adultsHungry = true; fx(R, "Dad waits two hours in a breadline for soup. Mom and Dad skip meals so the kids can eat. Dad is getting weak.", { health: -9, spirits: -6 }, "bad"); }
    // heat
    if (c.heat === "buy") fx(R, "The coal stove stays lit. The kitchen is warm in the evenings.", { health: 3 }, "good");
    else if (c.heat === "half") fx(R, "You heat only the kitchen. Everyone wears coats indoors and sleeps in their clothes.", { health: -4, spirits: -3 });
    else { f.joeWarned = true; fx(R, "Joe fills sacks with coal that fell from passing trains, missing school to do it. A railroad \"bull\" (guard) catches him and warns: next time, jail.", { future: -6, spirits: -3 }, "bad"); }
    // light
    if (c.light === "keep") fx(R, "The family gathers around the radio for music and comedy shows in the evenings. It's the only entertainment they can afford.", { spirits: 3 }, "good");
    else { f.lightsOff = true; fx(R, "The electric company shuts off the power. Evenings are dark and smoky. Dottie does homework by candlelight, and there's no radio.", { spirits: -4, future: -2 }); }
    // shoes
    if (c.shoes === "buy") { f.boots = "new"; fx(R, "Dottie loves her new boots and shows them to everyone at school.", { health: 2, spirits: 3 }, "good"); }
    else if (c.shoes === "repair") { f.boots = "patched"; fx(R, "The cobbler patches the holes for a dollar. They should last a while.", {}); }
    else { f.boots = "cardboard"; fx(R, "The cardboard soaks through in the first rain. Dottie's feet are always cold and wet.", { health: -3, spirits: -3 }); }
    // medical
    if (c.medical === "doctor") { f.sick = 0; fx(R, "The doctor says it's bronchitis: rest, warm broth and cough syrup. Dottie is getting better.", { health: 4 }, "good"); }
    else if (c.medical === "tonic") { f.sick = 1; fx(R, "The \"tonic\" tastes awful and does little. Dottie's cough hangs on.", { health: -3 }); }
    else { f.sick = 2; fx(R, "Dottie's fever climbs at night. Mom sits up with her, worried sick.", { health: -6, spirits: -5 }, "bad"); }
    // combinations
    if (f.sick > 0 && c.heat !== "buy") fx(R, "Combined effect: a cold flat makes Dottie's cough worse.", { health: -3 }, "bad");
    if (c.food === "bare" && c.heat !== "buy") fx(R, "Combined effect: being cold AND hungry wears everyone down faster than either one alone.", { health: -3 }, "bad");
    if (c.heat === "scavenge" && c.food === "bare") fx(R, "Combined effect: Joe is hauling coal on an empty stomach.", { health: -2 });
    if (c.shoes === "cardboard" && f.sick > 0) fx(R, "Combined effect: wet feet and a fever. Dottie stays home from school for three days.", { future: -3, health: -2 }, "bad");

    var spent = total(novCategories(), S.nov);
    S.leftover = S.novCash - spent;
    if (S.leftover > 0) fx(R, "You saved " + money(S.leftover) + ". Mom hides it in a coffee can for February.", { spirits: 2 }, "good");
    S.novResults = R;
    applyResults(R);
  }

  /* =====================================================================
     TWIST CARD (February 1): options change with earlier choices
     ===================================================================== */
  function twistOptions() {
    var f = S.f, o = [];
    var boarderWhy = f.owed === 12 ? "His rent could pay off the eviction notice just in time." :
      f.owed === 6 ? "His rent would cover the $6 you still owe the landlord." :
      "His rent would keep the rent paid through the winter.";
    var boarderCost = "Five people in a small flat. No privacy; the kids share a bed in the kitchen.";
    if (f.sick > 0) boarderCost += " Dottie is still sick, and crowding spreads illness.";
    o.push({ id: "boarder", card: "Option A", icon: "🧳", title: "Take in a boarder",
      text: "Mr. Becker, a laid-off streetcar mechanic down the hall, offers $3 a week to sleep on a cot in your living room.",
      gain: "+$12 this month. " + boarderWhy, cost: boarderCost });
    o.push({ id: "job", card: "Option B1", icon: "🛠️", title: "Joe drops out of school to work",
      text: "A warehouse foreman will pay Joe $1 a day for odd jobs, loading trucks and sweeping, when there's work.",
      gain: "About $15 this month (work isn't every day).",
      cost: "Joe leaves 11th grade and may never go back." + (f.adultsHungry ? " He's been eating less too, and the work is heavy." : "") });
    o.push({ id: "rails", card: "Option B2", icon: "🚂", title: "Joe rides the rails west",
      text: "Joe's friend is hopping a freight train to California, where he heard there's farm work. Joe wants to go.",
      gain: "One less mouth to feed: food costs drop. Joe might send money home.",
      cost: "The family splits up. Train-hopping is illegal and dangerous." + (f.joeWarned ? " Joe already knows the railroad bulls, and they know him." : "") });
    o.push({ id: "none", card: "Decline", icon: "🚪", title: "Say no to both",
      text: "Keep the family together, keep your privacy, and keep Joe in school.",
      gain: "Pride, privacy and Joe's education.",
      cost: "No new money for February." + (f.owed === 12 ? " The eviction notice is still on the door." : "") });
    return o;
  }

  /* =====================================================================
     FEBRUARY 1933: the menu changes with earlier choices
     ===================================================================== */
  function decCategories() {
    var f = S.f, t = S.twist, cats = [];
    var owed = f.owed, rentOpts = [];
    if (owed > 0) rentOpts.push({ id: "all", cost: 12 + owed, label: "Pay February's rent AND what you owe (" + money(owed) + ")" });
    rentOpts.push({ id: "month", cost: 12, label: owed > 0 ? "Pay February's rent only (still owe " + money(owed) + ")" : "Pay the full rent" });
    rentOpts.push({ id: "half", cost: 6, label: "Pay half" });
    rentOpts.push({ id: "skip", cost: 0, label: "Pay nothing this month" });
    cats.push({ key: "rent", icon: "🏠", title: "Rent", full: 12 + owed,
      desc: owed > 0 ? "February's $12, plus the " + money(owed) + " you owe from January. The landlord is watching you closely." : "$12 is due on February 1.",
      options: rentOpts });

    var gone = t === "rails";
    cats.push({ key: "food", icon: "🍞", title: "Food", full: gone ? 8 : 10,
      desc: gone ? "With Joe gone, groceries for three cost less." : (f.adultsHungry ? "Mom and Dad skipped meals all January. Dad is lightheaded." : "Groceries for four for a month."),
      options: [
        { id: "full", cost: gone ? 8 : 10, label: "Buy basic groceries" },
        { id: "lean", cost: gone ? 5 : 7, label: "Stretch it: flour, beans, day-old bread" },
        { id: "bare", cost: gone ? 3 : 4, label: "Soup kitchens; the parents skip meals" + (f.adultsHungry ? " again" : "") },
        { id: "none", cost: 0, label: "Buy nothing: breadlines and soup kitchens only" }
      ] });

    var heatOpts = [{ id: "buy", cost: 5, label: "Buy a month of coal" }, { id: "half", cost: 3, label: "Buy half; heat one room, coats indoors" }];
    if (!gone) heatOpts.push({ id: "scavenge", cost: 0, label: "Send Joe to the railroad tracks for coal" + (f.joeWarned ? " (he's already been warned once)" : "") });
    else heatOpts.push({ id: "burn", cost: 0, label: "Burn old furniture and wear coats indoors" });
    cats.push({ key: "heat", icon: "🔥", title: "Coal / heating", full: 5, desc: "February brings the worst cold snap of the winter. Coal costs more now: $5 for the month.", options: heatOpts });

    if (f.lightsOff) cats.push({ key: "light", icon: "💡", title: "Electricity", full: 3, desc: "The power was shut off in January. Turning it back on costs $2 plus a $1 reconnection fee.", options: [
      { id: "reconnect", cost: 3, label: "Pay to turn the power back on" },
      { id: "dark", cost: 0, label: "Stay with candles and the oil lamp" }
    ] });
    else cats.push({ key: "light", icon: "💡", title: "Electricity", full: 2, desc: "Lights and the radio.", options: [
      { id: "keep", cost: 2, label: "Keep the electricity on" },
      { id: "cut", cost: 0, label: "Let it be shut off; use candles" }
    ] });

    if (f.boots === "cardboard") cats.push({ key: "shoes", icon: "👢", title: "Dottie's boots", full: 3, desc: "The cardboard has fallen apart. There's snow on the ground and Dottie's toes are red and swollen.", options: [
      { id: "buy", cost: 3, label: "Buy new boots" },
      { id: "repair", cost: 1, label: "Have the cobbler patch them" },
      { id: "home", cost: 0, label: "Keep Dottie home from school on snowy days" }
    ] });
    else if (f.boots === "patched") cats.push({ key: "shoes", icon: "👢", title: "Dottie's boots", full: 1, desc: "The patches are wearing thin in the snow.", options: [
      { id: "repair", cost: 1, label: "Patch them again" },
      { id: "leave", cost: 0, label: "Leave them and hope they hold" }
    ] });

    if (f.sick === 1) cats.push({ key: "medical", icon: "🩺", title: "Medical", full: 3, desc: "Dottie's cough has lasted a month now.", options: [
      { id: "doctor", cost: 3, label: "Pay for a doctor's visit" },
      { id: "tonic", cost: 1, label: "Buy more drugstore tonic" },
      { id: "wait", cost: 0, label: "Keep waiting" }
    ] });
    else if (f.sick === 2) cats.push({ key: "medical", icon: "🩺", title: "Medical", full: 5, desc: "Dottie's fever is worse and she's struggling to breathe. A doctor's visit plus medicine now costs $5.", options: [
      { id: "doctor", cost: 5, label: "Pay for the doctor and medicine" },
      { id: "tonic", cost: 1, label: "Buy drugstore tonic" },
      { id: "wait", cost: 0, label: "Keep waiting" }
    ] });

    cats.push({ key: "xmas", icon: "🎂", title: "Dottie's birthday", full: 1, desc: "Dottie turns 10 this month. She has been asking about it for weeks.", options: [
      { id: "gift", cost: 1, label: "A small cake, peppermint candy and a secondhand doll" },
      { id: "homemade", cost: 0, label: "Homemade gifts: Mom sews a doll from flour sacks" },
      { id: "skip", cost: 0, label: "Skip the birthday this year" }
    ] });
    return cats;
  }

  function reliefAmount() { return (S.twist === "boarder" || S.twist === "job") ? 4 : 8; }

  function startFebruary() {
    var income = 4; // Mom's mending and laundry money
    if (S.twist === "boarder") income += 12;
    if (S.twist === "job") income += 15;
    S.decCash = S.leftover + income;
    S.voucher = S.relief === "apply" ? reliefAmount() : 0;
  }

  function resolveFebruary() {
    var c = S.dec, f = S.f, R = [], t = S.twist;
    // twist + relief consequences
    if (t === "boarder") {
      fx(R, "Mr. Becker moves onto a cot in the living room. His $12 helps, but the flat is crowded and nobody has any privacy.", { shelter: 10, spirits: -6, health: -2 });
      if (f.sick > 0) fx(R, "Combined effect: in the crowded flat, Mr. Becker catches Dottie's cough, and she can't rest.", { health: -3 }, "bad");
    } else if (t === "job") {
      f.joeJob = true;
      fx(R, "Joe leaves school. His teacher comes by to ask Mom to change her mind. Joe brings home his wages every Saturday.", { future: -18, spirits: -3 }, "bad");
    } else if (t === "rails") {
      f.joeGone = true;
      fx(R, "Joe climbs into a boxcar before dawn with $1 and a bag of bread. Mom cries at the kitchen table.", { spirits: -14, future: -6 }, "bad");
    } else {
      fx(R, "You turn down both offers. The family stays together, and Joe stays in school.", { spirits: 4, future: 3 }, "good");
    }
    if (S.relief === "apply") {
      f.onRelief = true;
      var cut = reliefAmount() < 8;
      fx(R, "A relief investigator inspects your cupboards and asks questions. Dad stares at the floor. You get a grocery order for " + money(reliefAmount()) + (cut ? ", cut in half because of your " + (t === "boarder" ? "boarder's rent" : "son's wages") + "." : "."), { spirits: -5 });
    } else {
      fx(R, "Dad refuses relief: \"We're not taking charity.\" The family keeps its pride.", { spirits: 2 });
    }

    // rent
    var cats = decCategories(), paid = 0;
    cats[0].options.forEach(function (o) { if (o.id === c.rent) paid = o.cost; });
    var newOwed = f.owed + 12 - paid;
    f.decOwed = newOwed;
    if (f.novOwed > 0 && newOwed >= 12) {
      f.evicted = true;
      fx(R, "In the last week of February, the landlord and a constable put your furniture out on the sidewalk. You've been evicted.", { shelter: -60, spirits: -15 }, "bad");
    } else if (newOwed === 0) fx(R, f.novOwed > 0 ? "You pay off everything you owe. The landlord tears up his warning." : "Rent is paid again. The roof is safe.", { shelter: f.novOwed > 0 ? 18 : 8 }, "good");
    else if (newOwed <= 6) fx(R, "You owe the landlord " + money(newOwed) + ". He grumbles but gives you until January.", { shelter: -8 });
    else fx(R, "You owe the landlord " + money(newOwed) + ". He gives you a final warning: pay up in January or you're out.", { shelter: -18, spirits: -4 }, "bad");

    // food
    if (c.food === "full") fx(R, "Everyone eats regular meals." + (f.adultsHungry ? " Dad's strength starts coming back." : ""), { health: f.adultsHungry ? 7 : 4 }, "good");
    else if (c.food === "lean") fx(R, "Another month of thin soup and bread.", { health: -5 });
    else if (c.food === "none") { if (f.adultsHungry) f.dadSick = true; f.adultsHungry = true; fx(R, "With no money for groceries, the whole family lives on breadline soup and church handouts. Some days there's nothing at all." + (f.dadSick ? " Dad is too weak to look for work." : ""), { health: f.dadSick ? -16 : -12, spirits: -8 }, "bad"); }
    else if (f.adultsHungry) { f.dadSick = true; fx(R, "After two months of skipped meals, Dad faints while waiting in a job line and is too weak to look for work for a week.", { health: -12, spirits: -6 }, "bad"); }
    else { f.adultsHungry = true; fx(R, "The parents skip meals so the kids can eat. Mom is losing weight.", { health: -8, spirits: -4 }, "bad"); }

    // heat
    if (c.heat === "buy") fx(R, "The coal stove keeps the flat warm through the first snow.", { health: 3 }, "good");
    else if (c.heat === "half") fx(R, "Frost forms on the inside of the windows. Everyone sleeps in coats.", { health: -4, spirits: -3 }, "bad");
    else if (c.heat === "burn") fx(R, "You burn two chairs and a dresser. The family sits on crates now.", { health: -5, spirits: -5 }, "bad");
    else if (f.joeWarned) { f.joeArrested = true; fx(R, "The railroad bull catches Joe again. He spends a night in jail before a judge lets him go with a warning.", { spirits: -10, future: -8, health: -3 }, "bad"); }
    else { f.joeWarned = true; fx(R, "Joe brings home sacks of coal from the tracks, missing more school, and narrowly escapes a railroad bull.", { future: -6 }); }

    // light
    if (c.light === "reconnect") fx(R, "The lights are back on, and so is the radio.", { spirits: 4 }, "good");
    else if (c.light === "keep") fx(R, "The radio keeps the family company on long winter evenings.", { spirits: 3 }, "good");
    else if (c.light === "cut") { f.lightsOff = true; fx(R, "The power is shut off. The flat is dark by 4:30 in the afternoon.", { spirits: -4, future: -2 }); }
    else fx(R, "Another dark month of candles and oil lamps.", { spirits: -3, future: -2 });

    // shoes
    if (c.shoes === "buy") { f.boots = "new"; fx(R, "Dottie has dry feet at last.", { health: 3, spirits: 2 }, "good"); }
    else if (c.shoes === "repair") { f.boots = "patched"; fx(R, "The cobbler's patches keep the snow out, mostly.", { health: 1 }); }
    else if (c.shoes === "home") { f.missedSchool = true; fx(R, "Dottie misses 8 days of school because she has nothing to wear in the snow.", { future: -8, health: -2 }, "bad"); }
    else if (c.shoes === "leave") fx(R, "The patches give out by mid-February. Dottie's feet are wet again.", { health: -3 });

    // medical
    if (f.sick > 0) {
      var before = f.sick;
      if (c.medical === "doctor") { f.sick = 0; fx(R, before === 2 ? "The doctor arrives just in time. With medicine and rest, Dottie slowly recovers." : "The doctor's care works. Dottie's cough finally clears.", { health: 6, spirits: 4 }, "good"); }
      else if (before === 2 || c.medical === "wait") {
        f.sick = before === 2 ? 3 : 2;
        if (f.sick === 3) fx(R, "Dottie's illness turns into pneumonia. She's rushed to the charity ward of the county hospital, where she spends two weeks. She survives, but is weak for months.", { health: -12, spirits: -10, future: -4 }, "bad");
        else fx(R, "Dottie's cough gets worse. Now she has a high fever.", { health: -5, spirits: -4 }, "bad");
      } else fx(R, "More tonic, same cough. Dottie is pale and tired.", { health: -3 });
    }

    // birthday
    if (c.xmas === "gift") fx(R, "Dottie's birthday: she eats her cake slowly to make it last. She names the doll Shirley.", { spirits: 7 }, "good");
    else if (c.xmas === "homemade") fx(R, "Dottie's birthday: she hugs her flour-sack doll. Joe carved her a wooden whistle.", { spirits: 4 }, "good");
    else fx(R, "Dottie's birthday comes and goes with nothing. She pretends she doesn't mind.", { spirits: -6 }, "bad");

    // combinations
    if (f.sick > 0 && c.heat !== "buy") fx(R, "Combined effect: a cold flat and a sick child.", { health: -2 }, "bad");
    if (t === "job" && c.heat === "scavenge") fx(R, "Combined effect: Joe works all day, then hauls coal at night. He's exhausted.", { health: -3 });

    S.leftover = S.decCash - cashSpent(cats, S.dec);
    if (S.leftover > 0) fx(R, "You end the month with " + money(S.leftover) + " in the coffee can.", { spirits: 2 }, "good");
    S.decResults = R;
    applyResults(R);
  }

  function total(cats, picks) {
    var sum = 0;
    cats.forEach(function (c) { c.options.forEach(function (o) { if (picks[c.key] === o.id) sum += o.cost; }); });
    return sum;
  }
  function foodCost(cats, picks) {
    var x = 0;
    cats.forEach(function (c) { if (c.key === "food") c.options.forEach(function (o) { if (picks.food === o.id) x = o.cost; }); });
    return x;
  }
  // cash spent in February: the grocery order can pay for food only
  function cashSpent(cats, picks) {
    var food = foodCost(cats, picks);
    return total(cats, picks) - food + Math.max(0, food - S.voucher);
  }

  /* =====================================================================
     RENDERING
     ===================================================================== */
  function render() {
    main.textContent = "";
    document.querySelectorAll(".mainnav button").forEach(function (b) {
      if (b.getAttribute("data-tab") === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (tab === "vocab") { renderVocab(); return; }
    add(main, progress());
    ({ intro: renderIntro, nov: function () { renderBudget("nov"); }, novResult: function () { renderResults("nov"); },
      twist: renderTwist, relief: renderRelief, dec: function () { renderBudget("dec"); },
      decResult: function () { renderResults("dec"); }, ending: renderEnding })[S.step]();
  }

  function progress() {
    var idx = STEPS.findIndex(function (s) { return s.key === S.step; });
    return el("ol", { class: "progress", "aria-label": "Progress" }, STEPS.map(function (s, i) {
      return el("li", { class: i < idx ? "done" : i === idx ? "now" : null, "aria-current": i === idx ? "step" : null, text: s.label });
    }));
  }

  function meters(showDelta) {
    return el("div", { class: "meters", role: "group", "aria-label": "How your family is doing" }, D.STATS.map(function (st) {
      var v = S.stats[st.key], d = showDelta && S.prev ? v - S.prev[st.key] : 0;
      var lvl = v >= 60 ? "ok" : v >= 35 ? "mid" : "low";
      return el("div", { class: "meter lvl-" + lvl, title: st.help }, [
        el("div", { class: "meter-top" }, [el("span", { class: "meter-label" }, [el("span", { "aria-hidden": "true", text: st.icon + " " }), st.label]),
          d ? el("span", { class: "delta " + (d > 0 ? "good" : "bad"), text: (d > 0 ? "▲ +" : "▼ ") + d }) : null]),
        el("div", { class: "bar", "aria-hidden": "true" }, el("span", { class: "fill", style: "width:" + v + "%" })),
        el("div", { class: "meter-sub", text: v + " / 100 · " + (lvl === "ok" ? "Okay" : lvl === "mid" ? "Struggling" : "In crisis") })
      ]);
    }));
  }

  function renderIntro() {
    add(main, [
      el("section", { class: "hero" }, [
        el("p", { class: "eyebrow", text: "Great Depression · Decision simulation · about 15–20 minutes" }),
        el("h1", { text: "The 1933 Family Dilemma" }),
        el("p", { class: "lead", text: "It is January 1933, the fourth winter of the Great Depression. One in four American workers has no job. Your family of four has $18 left to live on for the whole month, and the bills add up to $34." })
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "Meet your family" }),
        el("div", { class: "family" }, D.FAMILY.map(function (m) {
          return el("div", { class: "member" }, [el("div", { class: "member-icon", "aria-hidden": "true", text: m.icon }), el("h3", { text: m.who }), el("p", { text: m.text })]);
        }))
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "How it works" }),
        el("ol", { class: "steps" }, [
          el("li", { text: "Work with your partner or group. Talk through every decision before you click. You must agree!" }),
          el("li", { text: "Make a budget for January. You can't afford everything, so you'll have to cut and trade off." }),
          el("li", { text: "See what happens to your family. Watch out: choices combine and carry over into the next month." }),
          el("li", { text: "Draw a Twist Card, decide whether to ask for relief, then budget for February with the choices you're left with." }),
          el("li", { text: "Find out where your family stands in March 1933, then compare your choices with another group." })
        ]),
        el("p", { class: "muted small", text: "There is no perfect answer. Real families faced these choices every month. Unfamiliar word? Check the Vocabulary tab." })
      ]),
      el("div", { class: "card" }, [el("h2", { text: "Your family right now" }), meters(false)]),
      el("div", { class: "actions" }, btn("Start the January budget →", function () { go("nov"); }, "btn primary big"))
    ]);
  }

  function renderBudget(month) {
    var isNov = month === "nov";
    var cats = isNov ? novCategories() : decCategories();
    var picks = isNov ? S.nov : S.dec;
    // drop picks for options that no longer exist
    Object.keys(picks).forEach(function (k) {
      var cat = cats.filter(function (c) { return c.key === k; })[0];
      if (!cat || !cat.options.some(function (o) { return o.id === picks[k]; })) delete picks[k];
    });
    var cash = isNov ? S.novCash : S.decCash;
    var fullCost = cats.reduce(function (s, c) { return s + c.full; }, 0);

    var head = el("div", { class: "card round-head" }, [
      el("p", { class: "eyebrow", text: isNov ? "January 1933" : "February 1933" }),
      el("h1", { text: isNov ? "Make the January budget" : "Make the February budget" }),
      isNov ? el("p", { class: "lead", text: "You have $18. Paying for everything costs $34. Choose one option in every category, and spend no more than you have." })
        : el("div", {}, [
          el("p", { class: "lead", text: "Winter drags on. Your choices in January changed what's on the menu this month." }),
          el("ul", { class: "income" }, [
            el("li", { text: "Saved from January: " + money(S.leftover >= 0 ? S.leftover : 0) }),
            el("li", { text: "Mom's mending and laundry work: $4" }),
            S.twist === "boarder" ? el("li", { text: "Mr. Becker's rent: $12" }) : null,
            S.twist === "job" ? el("li", { text: "Joe's wages: about $15" }) : null,
            S.voucher ? el("li", { text: "Relief grocery order: " + money(S.voucher) + " (can only be spent on food)" }) : null,
            el("li", {}, el("strong", { text: "Cash to spend: " + money(cash) + (S.voucher ? " + " + money(S.voucher) + " grocery order" : "") }))
          ]),
          el("p", { class: "muted small", text: "Paying for everything this month would cost " + money(fullCost) + "." })
        ])
    ]);

    var bar = el("div", { class: "budgetbar", role: "status", "aria-live": "polite" });
    var nextBtn = btn(isNov ? "Lock in January →" : "Lock in February →", function () {
      if (isNov) { resolveJanuary(); go("novResult"); } else { resolveFebruary(); go("decResult"); }
    }, "btn primary big");

    function update() {
      var spent = isNov ? total(cats, picks) : cashSpent(cats, picks);
      var left = cash - spent;
      var chosen = cats.filter(function (c) { return picks[c.key]; }).length;
      bar.textContent = "";
      var over = left < 0;
      add(bar, [
        el("div", { class: "budget-nums" }, [
          el("span", { text: "Cash spent: " }), el("strong", { text: money(spent) + " of " + money(cash) }),
          el("span", { class: "left " + (over ? "over" : ""), text: over ? "Over budget by " + money(-left) + "!" : money(left) + " left" })
        ]),
        el("div", { class: "bar big", "aria-hidden": "true" }, el("span", { class: "fill" + (over ? " over" : ""), style: "width:" + Math.min(100, cash ? spent / cash * 100 : (spent ? 100 : 0)) + "%" })),
        el("div", { class: "budget-msg muted small", text: chosen < cats.length ? "Choose an option in every category (" + chosen + " of " + cats.length + " done)." : over ? "You can't spend money you don't have. Cut something." : "Ready! Make sure your whole group agrees." })
      ]);
      nextBtn.disabled = over || chosen < cats.length;
    }

    var grid = el("div", { class: "decisions" }, cats.map(function (c) {
      var name = month + "-" + c.key;
      return el("fieldset", { class: "decision" }, [
        el("legend", {}, [el("span", { "aria-hidden": "true", text: c.icon + " " }), c.title, el("span", { class: "full-cost", text: " · full cost " + money(c.full) })]),
        el("p", { class: "muted small", text: c.desc }),
        c.options.map(function (o) {
          var input = el("input", { type: "radio", name: name, value: o.id });
          input.checked = picks[c.key] === o.id;
          input.addEventListener("change", function () { picks[c.key] = o.id; update(); });
          return el("label", { class: "opt" }, [input, el("span", { class: "opt-label", text: o.label }), el("span", { class: "opt-cost", text: money(o.cost) })]);
        })
      ]);
    }));

    add(main, [head, grid, el("div", { class: "sticky-foot" }, el("div", { class: "sticky-inner" }, [bar, nextBtn]))]);
    update();
  }

  function renderResults(month) {
    var isNov = month === "nov", R = isNov ? S.novResults : S.decResults;
    add(main, [
      el("div", { class: "card round-head" }, [
        el("p", { class: "eyebrow", text: isNov ? "End of January 1933" : "End of February 1933" }),
        el("h1", { text: isNov ? "How January went" : "How February went" }),
        el("p", { class: "lead", text: isNov ? "Here's what your choices meant for your family. Some of these will follow you into February." : "Here's what happened after the Twist Card, the relief office and your February budget." })
      ]),
      el("div", { class: "card" }, [el("h2", { text: "Your family now" }), meters(true)]),
      el("div", { class: "card" }, [
        el("h2", { text: "What happened" }),
        el("ul", { class: "results" }, R.map(function (r) {
          var chips = Object.keys(r.fx).filter(function (k) { return r.fx[k]; }).map(function (k) {
            var st = D.STATS.filter(function (s) { return s.key === k; })[0];
            return el("span", { class: "fxchip " + (r.fx[k] > 0 ? "good" : "bad"), text: st.icon + " " + (r.fx[k] > 0 ? "+" : "") + r.fx[k] });
          });
          return el("li", { class: r.tone ? "tone-" + r.tone : null }, [el("span", { text: r.text }), chips.length ? el("span", { class: "fxchips" }, chips) : null]);
        }))
      ]),
      el("div", { class: "card discuss" }, [
        el("h2", { text: "Talk it over (30 seconds)" }),
        el("p", { text: isNov ? "Which cut hurt your family the most? Would you make the same choice again?" : "Which February choice was only possible (or only necessary) because of something you chose in January?" })
      ]),
      el("div", { class: "actions" }, btn(isNov ? "February 1: Draw the Twist Card →" : "Go to March 1933 →", function () {
        if (isNov) go("twist"); else go("ending");
      }, "btn primary big"))
    ]);
  }

  function choiceCards(name, opts, selected, onPick) {
    return el("div", { class: "twist-grid", role: "radiogroup" }, opts.map(function (o) {
      var input = el("input", { type: "radio", name: name, value: o.id });
      input.checked = selected === o.id;
      input.addEventListener("change", function () { onPick(o.id); });
      return el("label", { class: "twist-card" }, [
        input,
        el("span", { class: "twist-tag", text: o.card }),
        el("span", { class: "twist-icon", "aria-hidden": "true", text: o.icon }),
        el("strong", { class: "twist-title", text: o.title }),
        el("span", { class: "twist-text", text: o.text }),
        el("span", { class: "gain" }, [el("b", { text: "You get: " }), o.gain]),
        el("span", { class: "cost" }, [el("b", { text: "It costs you: " }), o.cost])
      ]);
    }));
  }

  function renderTwist() {
    var go2 = btn("Decide →", function () { go("relief"); }, "btn primary big");
    go2.disabled = !S.twist;
    add(main, [
      el("div", { class: "card round-head twist-head" }, [
        el("p", { class: "eyebrow", text: "February 1, 1933 · Twist Card" }),
        el("h1", { text: "🃏 Two offers arrive on the same day" }),
        el("p", { class: "lead", text: twistLead() }),
        el("p", { class: "muted small", text: "Choose ONE. Discuss: what matters most to your family right now?" })
      ]),
      choiceCards("twist", twistOptions(), S.twist, function (id) { S.twist = id; go2.disabled = false; }),
      el("div", { class: "actions" }, go2)
    ]);
  }
  function twistLead() {
    var f = S.f, bits = [];
    if (f.owed === 12) bits.push("the eviction notice is still on your door");
    else if (f.owed === 6) bits.push("you still owe the landlord $6");
    if (f.sick === 2) bits.push("Dottie's fever is getting worse");
    if (f.adultsHungry) bits.push("Mom and Dad are weak from skipping meals");
    if (f.lightsOff) bits.push("the flat is dark at night");
    var start = "February has come. You have " + money(Math.max(0, S.leftover)) + " saved";
    if (bits.length > 1) bits[bits.length - 1] = "and " + bits[bits.length - 1];
    return bits.length ? start + ", " + bits.join(bits.length > 2 ? ", " : " ") + "." : start + ", and things are tight but holding.";
  }

  function renderRelief() {
    var amt = reliefAmount();
    var go2 = btn("Go to the February budget →", function () { startFebruary(); go("dec"); }, "btn primary big");
    go2.disabled = !S.relief;
    var opts = [
      { id: "apply", card: "Apply", icon: "📋", title: "Apply for relief",
        text: "Stand in line at the relief office. An investigator will visit your home, check your cupboards and ask about every penny.",
        gain: "A grocery order worth " + money(amt) + " (food only)." + (amt < 8 ? " It's been cut from $8 because the means test counts your " + (S.twist === "boarder" ? "boarder's rent." : "son's wages.") : "") + " Dad can also sign up for the city's work-relief shifts.",
        cost: "Pride. Neighbors will see you in line, and Dad hates asking for \"charity.\"" },
      { id: "refuse", card: "Refuse", icon: "✋", title: "Don't apply",
        text: "Many families waited until they were desperate before asking for help. Dad says you'll get by on your own.",
        gain: "Your family keeps its pride and privacy.",
        cost: "No grocery order, and Dad can't get any of the city's work-relief shifts." }
    ];
    add(main, [
      el("div", { class: "card round-head" }, [
        el("p", { class: "eyebrow", text: "February 1933 · The relief office" }),
        el("h1", { text: "Will you ask for help?" }),
        el("p", { class: "lead", text: "There is no unemployment insurance, and the federal government gives families almost no direct help. Relief comes from the city and private charities, and their money is running low. Families have to apply, and prove they need it." })
      ]),
      choiceCards("relief", opts, S.relief, function (id) { S.relief = id; go2.disabled = false; }),
      el("div", { class: "actions" }, go2)
    ]);
  }

  /* ---------- March 1933 ending ---------- */
  function renderEnding() {
    var f = S.f;
    if (f.evicted && !S.evictChoice) { renderEviction(); return; }
    var lines = endingLines();
    var avg = (S.stats.health + S.stats.shelter + S.stats.spirits + S.stats.future) / 4;
    var level = avg >= 42 ? 2 : avg >= 28 ? 1 : 0;
    var minStat = Math.min(S.stats.health, S.stats.shelter, S.stats.spirits, S.stats.future);
    if (minStat < 10) level = Math.max(0, level - 1); // one part of family life in crisis drags everything down
    if (f.evicted && S.evictChoice === "hooverville") level = 0;
    var title = ["At the Breaking Point", "Scraping By", "Holding On Together"][level];
    var sub = title === "Holding On Together" ? "Your family is battered but intact, like millions of others who made it through the winter of 1932–33." :
      title === "Scraping By" ? "Your family is surviving, but one more bad month could change everything." :
      "Your family has lost a great deal. Many real families ended up exactly here.";

    add(main, [
      el("div", { class: "card round-head ending-head" }, [
        el("p", { class: "eyebrow", text: "Early March 1933" }),
        el("h1", { text: title }),
        el("p", { class: "lead", text: sub })
      ]),
      el("div", { class: "card" }, [el("h2", { text: "Your family now" }), meters(false)]),
      el("div", { class: "card" }, [
        el("h2", { text: "Where everyone stands" }),
        el("ul", { class: "fates" }, lines.map(function (l) {
          return el("li", {}, [el("span", { class: "fate-icon", "aria-hidden": "true", text: l[0] }), el("span", {}, [el("strong", { text: l[1] + ": " }), l[2]])]);
        }))
      ]),
      el("div", { class: "card" }, [el("h2", { text: "Your decisions" }), decisionLog()]),
      el("div", { class: "card discuss" }, [
        el("h2", { text: "Discuss with your group" }),
        el("ol", {}, discussionQs().map(function (q) { return el("li", { text: q }); })),
        el("p", { class: "muted small", text: "Then find another group that ended up differently. Which choices made the difference?" })
      ]),
      el("div", { class: "card" }, [
        el("h2", { text: "What really happened to families like yours" }),
        el("ul", {}, D.FACTS.map(function (x) { return el("li", { text: x }); }))
      ]),
      el("div", { class: "actions" }, [
        btn("📖 Vocabulary", function () { setTab("vocab"); }, "btn"),
        btn("↺ Play again with different choices", function () { newGame(); go("intro"); }, "btn primary big")
      ])
    ]);
  }

  function renderEviction() {
    var pick = null;
    var go2 = btn("Decide →", function () {
      S.prev = JSON.parse(JSON.stringify(S.stats));
      S.evictChoice = pick;
      if (pick === "aunt") { S.stats.shelter = 35; S.stats.future = clamp(S.stats.future - 6); S.stats.spirits = clamp(S.stats.spirits - 4); }
      else { S.stats.shelter = 10; S.stats.health = clamp(S.stats.health - 10); }
      go("ending");
    }, "btn primary big");
    go2.disabled = true;
    var opts = [
      { id: "aunt", card: "Option 1", icon: "🏚️", title: "Move into Aunt Helen's basement",
        text: "Mom's sister lives in a small town 40 miles away. She has room in her damp basement.",
        gain: "A roof, a coal furnace and family nearby.",
        cost: "The kids change schools. Dad leaves the city where the jobs (and any relief list) are. Ten people share one house." },
      { id: "hooverville", card: "Option 2", icon: "⛺", title: "Build a shack in the Hooverville",
        text: "Hundreds of families live in a shantytown by the river, in shacks of scrap wood, tar paper and tin.",
        gain: "You stay in the city, close to any work that turns up.",
        cost: "No running water, no heat but a barrel fire, and police sometimes burn the camps down." }
    ];
    add(main, [
      el("div", { class: "card round-head" }, [
        el("p", { class: "eyebrow", text: "Late February 1933 · Evicted" }),
        el("h1", { text: "Your furniture is on the sidewalk" }),
        el("p", { class: "lead", text: "You couldn't pay what you owed. The constable has put your family's belongings out on the curb in the snow. Where will you go tonight?" })
      ]),
      choiceCards("evict", opts, null, function (id) { pick = id; go2.disabled = false; }),
      el("div", { class: "actions" }, go2)
    ]);
  }

  function endingLines() {
    var f = S.f, L = [];
    // home
    if (f.evicted) L.push(["🏠", "Home", S.evictChoice === "aunt" ? "You live in Aunt Helen's basement, 40 miles from home, with your furniture stacked in her garage." : "You live in a tar-paper shack in the Hooverville. Mom melts snow for water."]);
    else if (f.decOwed === 0) L.push(["🏠", "Home", "You're still in your flat, and the rent is paid up." + (S.twist === "boarder" ? " Mr. Becker's cot is still in the living room." : "")]);
    else L.push(["🏠", "Home", "You're still in your flat, but you owe the landlord " + money(f.decOwed) + ". January's rent is due."]);
    // Dad
    if (f.onRelief && !(f.evicted && S.evictChoice === "aunt")) {
      L.push(["👨", "Dad", (f.dadSick ? "Still weak from hunger, but " : "") + "because the family is on the relief rolls, Dad is given \"work relief\": two days a week shoveling snow and clearing city lots, paid in grocery orders, not cash. It isn't a real job, but it's something."]);
    } else if (f.onRelief) {
      L.push(["👨", "Dad", "Dad was on the city's relief rolls, but after moving away he lost his place. He chops wood for farmers in exchange for meals."]);
    } else {
      L.push(["👨", "Dad", (f.dadSick ? "Weak from skipped meals, " : "") + "Dad still walks to factory gates every morning. Because the family never applied for relief, he can't get the city's work-relief shifts. He shovels snow for a quarter when he can."]);
    }
    // Mom
    L.push(["👩", "Mom", f.adultsHungry ? "Mom has lost so much weight her dress hangs loose. She still says she \"isn't hungry\" at dinner." :
      S.twist === "boarder" ? "Mom now cooks and does laundry for five, and takes in extra mending at night." : "Mom keeps the budget to the penny and takes in mending when she can."]);
    // Joe
    var joe;
    if (S.twist === "rails") joe = S.stats.health >= 45 ? "A postcard arrives from California. Joe is picking crops for pennies and sleeping in a work camp. He sent $1." : "No letter from Joe yet. Mom checks the mailbox every day. Riding the rails was dangerous: teens were injured, arrested or worse.";
    else if (S.twist === "job") joe = "Joe works whenever the warehouse needs him. He tells Mom he'll go back to school \"when things get better.\" Many teens like him never did.";
    else if (f.joeArrested) joe = "Joe has a police record for trespassing on railroad property. He is still in school, but behind.";
    else if (f.joeWarned) joe = "Joe is still in school, but he's fallen behind from all the days hauling coal.";
    else if (f.evicted && S.evictChoice === "hooverville") joe = "Joe still goes to school, but has to walk two miles from the camp.";
    else joe = "Joe is still in 11th grade. His math teacher says he could go to college someday.";
    L.push(["🧑", "Joe", joe]);
    // Dottie
    var dot = f.sick === 3 ? "Dottie survived pneumonia in the charity ward, but she is thin and weak and missed a month of school." :
      f.sick === 2 ? "Dottie is still feverish and coughing. The family is frightened." :
      f.sick === 1 ? "Dottie still has a lingering cough." : "Dottie is healthy again.";
    if (f.missedSchool && f.sick !== 3) dot += " She missed many school days without boots.";
    else if (f.boots === "new") dot += " Her boots keep her feet dry.";
    L.push(["👧", "Dottie", dot]);
    if (S.stats.health < 20) L.push(["⚠️", "Everyone", "The whole family is worn down by hunger and cold. Malnutrition was widespread among children during the Depression."]);
    if (S.stats.spirits < 20) L.push(["💔", "The family", "Tempers are short and hope is thin. Many families of the Depression said these years left scars that never fully healed."]);
    return L;
  }

  function decisionLog() {
    var rows = [];
    function lbl(cats, picks) {
      return cats.map(function (c) {
        var o = c.options.filter(function (x) { return x.id === picks[c.key]; })[0];
        return o ? c.title + ": " + o.label + " (" + money(o.cost) + ")" : null;
      }).filter(Boolean);
    }
    rows.push(["January", lbl(novCategories(), S.nov)]);
    var tw = twistOptions().filter(function (o) { return o.id === S.twist; })[0];
    rows.push(["Twist Card", [tw ? tw.title : "-", S.relief === "apply" ? "Applied for relief" : "Did not apply for relief"]]);
    rows.push(["February", lbl(decCategories(), S.dec)]);
    if (S.f.evicted) rows.push(["Evicted", [S.evictChoice === "aunt" ? "Moved to Aunt Helen's basement" : "Moved to the Hooverville"]]);
    return el("div", { class: "log" }, rows.map(function (r) {
      return el("div", { class: "log-row" }, [el("h3", { text: r[0] }), el("ul", {}, r[1].map(function (x) { return el("li", { text: x }); }))]);
    }));
  }

  function discussionQs() {
    var f = S.f, q = [];
    if (f.evicted) q.push("You were evicted. Looking back, which earlier choice made that hard to avoid?");
    else if (S.nov.rent === "pay") q.push("You paid the rent first. What did you have to give up to protect your home?");
    if (S.twist === "job") q.push("Joe left school to earn money. How might that decision affect him for the rest of his life?");
    if (S.twist === "rails") q.push("Joe left on a freight train. Why would a family let a 16-year-old go?");
    if (S.twist === "boarder") q.push("You took in a boarder. Was the money worth losing your privacy? Why did the relief office count his rent against you?");
    if (S.relief === "refuse") q.push("Your family refused relief. Why did so many Americans feel ashamed to ask for help in the 1930s?");
    if (S.relief === "apply") q.push("You applied for relief. Was the help you got enough for your family to live on? Why do you think it was so small?");
    if (f.sick >= 2) q.push("Dottie got sicker. How did poverty turn an ordinary illness into an emergency?");
    q.push("Which family member paid the highest price for the family's survival? Was that fair?");
    q.push("In early 1933, the federal government gave families almost no direct help. Should it have? What would you want the government to do for families like yours?");
    return q.slice(0, 5);
  }

  /* ---------- vocabulary tab ---------- */
  function renderVocab() {
    var list = el("dl", { class: "vocab" });
    var count = el("p", { class: "muted small", role: "status" });
    function fill() {
      list.textContent = "";
      var q = vocabQuery.trim().toLowerCase();
      var items = D.VOCAB.filter(function (v) { return !q || (v.term + " " + v.def).toLowerCase().indexOf(q) !== -1; });
      items.forEach(function (v) { add(list, el("div", { class: "vocab-item" }, [el("dt", { text: v.term }), el("dd", { text: v.def })])); });
      count.textContent = items.length + " of " + D.VOCAB.length + " terms";
    }
    var input = el("input", { type: "search", class: "search", placeholder: "Search terms…", "aria-label": "Search vocabulary", maxlength: "40" });
    input.value = vocabQuery;
    input.addEventListener("input", function () { vocabQuery = input.value; fill(); });
    add(main, [
      el("div", { class: "card round-head" }, [
        el("p", { class: "eyebrow", text: "Reference" }),
        el("h1", { text: "📖 Vocabulary" }),
        el("p", { class: "lead", text: "Key words for the 1933 Family Dilemma and the Great Depression." }),
        input, count
      ]),
      list,
      el("div", { class: "actions" }, btn("← Back to the activity", function () { setTab("activity"); }, "btn primary"))
    ]);
    fill();
  }

  function setTab(t) {
    tab = t;
    render();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ---------- header ---------- */
  document.querySelectorAll(".mainnav button").forEach(function (b) {
    b.addEventListener("click", function () { setTab(b.getAttribute("data-tab")); });
  });
  document.getElementById("restartBtn").addEventListener("click", function () {
    if (S.step === "intro" || window.confirm("Start over with a new family budget? Your choices so far will be cleared.")) { newGame(); tab = "activity"; go("intro"); }
  });
  document.getElementById("themeBtn").addEventListener("click", function () {
    var root = document.documentElement;
    var dark = root.getAttribute("data-theme") ? root.getAttribute("data-theme") === "dark"
      : window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "light" : "dark");
  });

  newGame();
  render();
})();
