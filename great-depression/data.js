/* Boom to Bust — text content: causes, decisions, chain diagram, key terms and quiz. */
(function () {
  "use strict";

  var CAUSES = {
    consumer: { name: "Consumerism", icon: "🛍️", short: "Consumerism",
      blurb: "Advertising and new products (cars, radios, refrigerators) taught Americans to want and buy more and more goods." },
    credit: { name: "Buying on Credit", icon: "💳", short: "Credit",
      blurb: "Installment plans let families take goods home now and pay later, with interest. Household debt piled up." },
    overprod: { name: "Overproduction", icon: "🏭", short: "Overproduction",
      blurb: "Factories and farms produced more goods than people could afford to buy, so unsold goods piled up." },
    specul: { name: "Stock Market Speculation", icon: "📈", short: "Speculation",
      blurb: "People bought stocks hoping to get rich quick, often on margin with borrowed money, pushing prices far above what companies were worth." },
    banks: { name: "Poor Banking Policies", icon: "🏦", short: "Banking",
      blurb: "Poorly regulated banks lent too freely, kept too little cash on hand and gambled depositors' money in the stock market." }
  };
  var ORDER = ["consumer", "credit", "overprod", "specul", "banks"];

  /* Decisions: one card per cause each round. Levels 0 = careful, 1 = moderate, 2 = all-in (what many Americans did). */
  var DECISIONS = {
    consumer: { role: "Families: shopping", question: "New products are in every store window and ad. What will families buy?",
      options: ["Only what we need", "A few new things", "Keep up with the neighbors: the newest of everything"],
      details: ["Save the rest of the paycheck.", "A radio or a new washing machine.", "A car, a radio, a vacuum, new clothes: if it's new, we want it."] },
    credit: { name: "credit", role: "Families: paying", question: "Stores say: “Why wait? A dollar down, a dollar a week!” How will families pay?",
      options: ["Pay cash only", "One big item on an installment plan", "Buy almost everything on credit"],
      details: ["Save up first, then buy.", "Pay off one purchase a little each month, with interest.", "Take it home today, worry about the payments later."] },
    overprod: { role: "Factory owners", question: "Sales have been strong. How much will factories produce?",
      options: ["Keep production steady", "Expand a little", "Build new plants and run at full speed"],
      details: ["Make about what people bought last year.", "Hire some workers, add a production line.", "Bet that sales will keep growing forever."] },
    specul: { role: "Investors", question: "Everyone says stocks only go up. What will investors do?",
      options: ["Stay out, or buy only to hold for years", "Buy stocks with our own savings", "Buy on margin: 10% down, borrow the rest"],
      details: ["Invest only in companies worth the price.", "Hope prices rise, but risk only money we have.", "Borrow from a broker to buy far more stock than we can afford."] },
    banks: { role: "Bankers", question: "Customers want loans, and the stock market is booming. What will banks do?",
      options: ["Keep strong cash reserves, lend carefully", "Lend more freely", "Lend to almost anyone and invest deposits in stocks"],
      details: ["Make sure depositors can always get their money.", "More loans, more interest, a little more risk.", "Big loans to speculators; put savers' money in the market."] }
  };

  var ROUNDS = [
    { years: "1922–1923", title: "The boom begins",
      text: "A short recession after World War I is over. Factories using assembly lines turn out cars, radios and electric appliances faster and cheaper than ever. Wages are rising, but slowly." },
    { years: "1924–1925", title: "Buy now, pay later",
      text: "Advertising is everywhere. A Ford Model T now costs under $300, and stores offer installment plans for almost anything. Stock prices are starting to climb." },
    { years: "1926–1927", title: "Everyone's doing it",
      text: "Most new cars and radios are now bought on installment plans. Stock tips are the talk of barbershops and dinner tables. Banks are competing to make loans." },
    { years: "1928–1929", title: "The Big Bull Market",
      text: "Stock prices nearly double in less than two years. Brokers lend investors up to 90% of a stock's price. A few experts warn that prices are too high, but most people aren't listening." }
  ];

  /* Readouts on the dashboard. */
  var METERS = [
    { key: "dow", label: "Stock prices", sub: "Dow index (1922 = 100)", cause: "specul", fmt: "num" },
    { key: "bubble", label: "Bubble", sub: "Stock price above real company value", cause: "specul", fmt: "pct", danger: 50 },
    { key: "debt", label: "Household debt", sub: "Debt load (game units)", cause: "credit", fmt: "num", danger: 45 },
    { key: "unsold", label: "Unsold goods", sub: "Piled up in warehouses (game units)", cause: "overprod", fmt: "num", danger: 6 },
    { key: "bankRisk", label: "Bank risk", sub: "Share of bank money in risky loans and stocks", cause: "banks", fmt: "pct", danger: 50 },
    { key: "unemp", label: "Unemployment", sub: "Workers without jobs", cause: null, fmt: "pct1" }
  ];

  /* Real history to compare with (approximate). */
  var HISTORY = {
    dowPeak: 381, dowLow: 41, dowFallPct: 89, unemp: 25, banksFailed: 9000, gdpFallPct: 25, moneyFallPct: 33,
    unempByYear: { 1929: 3.2, 1930: 8.7, 1931: 15.9, 1932: 23.6, 1933: 24.9 },
    banksByYear: { 1930: 1350, 1931: 2290, 1932: 1450, 1933: 4000 }
  };

  /* Chain diagram: causes plus what happened after 1929. */
  var NODES = {
    consumer: { label: "Consumerism", x: 112, y: 226, kind: "cause" },
    credit: { label: "Buying on Credit", x: 330, y: 64, kind: "cause" },
    banks: { label: "Poor Banking", x: 558, y: 226, kind: "cause" },
    specul: { label: "Speculation", x: 471, y: 494, kind: "cause" },
    overprod: { label: "Overproduction", x: 189, y: 494, kind: "cause" },
    spending: { label: "Spending Falls", x: 760, y: 70, kind: "effect", icon: "🛒" },
    layoffs: { label: "Layoffs", x: 990, y: 200, kind: "effect", icon: "👷" },
    bankfail: { label: "Banks Fail", x: 960, y: 380, kind: "effect", icon: "🏚️" },
    crash: { label: "Stock Crash", x: 770, y: 500, kind: "effect", icon: "📉" }
  };

  var LINKS = {
    boom: [
      { from: "consumer", to: "credit", text: "Families wanted the newest goods but couldn't afford them with cash, so they bought on installment plans." },
      { from: "credit", to: "consumer", text: "Easy credit let people buy more than their paychecks allowed, so stores sold even more and advertised even harder." },
      { from: "consumer", to: "overprod", text: "Booming sales convinced factory owners that demand would keep growing, so they built more factories and made more goods." },
      { from: "credit", to: "overprod", text: "Credit hid a problem: wages weren't rising as fast as production. Families were buying with borrowed money, so factories built for demand that couldn't last." },
      { from: "banks", to: "credit", text: "Banks made loans easy to get, so families and businesses borrowed more and more." },
      { from: "banks", to: "specul", text: "Banks lent money to brokers and investors for buying on margin, and even put depositors' money into stocks themselves." },
      { from: "specul", to: "consumer", text: "Rising stock prices made investors feel rich, so they spent more on cars, radios and other goods." },
      { from: "overprod", to: "specul", text: "Rising company output and profits made stocks look like a sure thing, so more people rushed to buy." },
      { from: "specul", to: "banks", text: "The more the market rose, the more of the banks' money was tied up in stocks and stock loans. Banks were now gambling with savers' money." }
    ],
    bust: [
      { from: "specul", to: "crash", text: "Stock prices were far above what companies were really worth: a bubble. When prices started falling in October 1929, margin calls forced investors to sell, and panic selling turned the fall into a crash." },
      { from: "crash", to: "bankfail", text: "Banks lost the money they had put into stocks, and speculators couldn't repay the money they had borrowed to buy on margin." },
      { from: "banks", to: "bankfail", text: "Banks had kept too little cash on hand. When worried depositors rushed to withdraw their savings (bank runs), many banks simply ran out of money and closed." },
      { from: "credit", to: "bankfail", bend: -0.38, text: "Families and businesses deep in debt could not repay their loans (they defaulted), so banks lost even more money." },
      { from: "bankfail", to: "spending", text: "When a bank failed, its depositors' savings were gone. Over 9,000 banks failed and the money supply fell by about a third, so people had far less money to spend." },
      { from: "crash", to: "spending", text: "Investors lost fortunes in the crash and stopped spending. Everyone else became afraid and cut back too." },
      { from: "credit", to: "spending", text: "Families still had to make payments on old debts, so they had even less left to buy new things." },
      { from: "consumer", to: "spending", text: "So much of the 1920s economy depended on things people wanted but didn't need, like cars and radios. Those are the first purchases people stop making in hard times." },
      { from: "spending", to: "layoffs", text: "With fewer customers, businesses cut prices, cut production and laid off workers." },
      { from: "overprod", to: "layoffs", text: "Warehouses were already full of unsold goods, so factories had no reason to keep making more. They shut down production lines and let workers go." },
      { from: "layoffs", to: "spending", text: "Workers who lost their jobs couldn't buy goods, so businesses lost more customers and laid off more workers: a vicious cycle." },
      { from: "layoffs", to: "bankfail", text: "People without jobs couldn't repay their loans, so even more banks failed." }
    ]
  };

  /* Order for "Play the downward spiral" (indexes into LINKS.bust). */
  var SPIRAL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  var TERMS = [
    { t: "Economic depression", c: "general", d: "A severe and long-lasting decline in economic activity. It usually includes high unemployment, falling GDP, deflation and bank failures.", e: "The Great Depression lasted from 1929 until about 1939." },
    { t: "Recession", c: "general", d: "A decline in economic activity that is shorter and milder than a depression.", e: "The U.S. had a short recession in 1920–1921 before the boom of the Roaring Twenties." },
    { t: "Great Depression", c: "general", d: "The worst economic downturn in U.S. history, from 1929 to about 1939. It spread around the world and had major effects on world history.", e: "By 1933 about one in four American workers had no job." },
    { t: "Roaring Twenties", c: "general", d: "Nickname for the 1920s, a decade of economic growth, new technology, new consumer goods and changing culture.", e: "U.S. manufacturing output rose by more than 60% during the 1920s." },
    { t: "Gross Domestic Product (GDP)", c: "general", d: "The total value of all goods and services produced in a country in a year. It measures the size of an economy.", e: "U.S. GDP fell by about 25% between 1929 and 1933." },
    { t: "Unemployment rate", c: "general", d: "The percentage of people who want a job but cannot find one.", e: "About 3% in 1929; about 25% in 1933." },
    { t: "Consumerism", c: "consumer", d: "The idea that buying more and more goods is good for people and for the economy. An economy built on consumerism depends on people continuing to buy.", e: "Ads in the 1920s convinced Americans that they needed the latest car, radio and appliances." },
    { t: "Consumer goods", c: "consumer", d: "Products that people buy for their own use, such as cars, clothes, radios and appliances.", e: "Electric refrigerators, washing machines and vacuum cleaners became popular in the 1920s." },
    { t: "Advertising", c: "consumer", d: "Messages that try to persuade people to buy a product. In the 1920s advertising spread through magazines, newspapers, billboards and radio.", e: "Ads promised that new products would make people happier, healthier and more modern." },
    { t: "Mass production", c: "overprod", d: "Making large numbers of identical products quickly and cheaply, often on an assembly line.", e: "Henry Ford's assembly line cut the price of a Model T to under $300." },
    { t: "Overproduction", c: "overprod", d: "Producing more goods than people are willing or able to buy.", e: "By the late 1920s, warehouses were filling with unsold cars, radios and farm crops." },
    { t: "Surplus", c: "overprod", d: "An amount of goods left over after demand has been met; more supply than people want to buy.", e: "Farm surpluses kept crop prices low for farmers throughout the 1920s." },
    { t: "Supply and demand", c: "overprod", d: "Supply is how much of a good is available; demand is how much people want to buy. When supply is greater than demand, prices fall.", e: "Prices fell → company revenue fell → companies laid off workers." },
    { t: "Buying on credit", c: "credit", d: "Buying something with money you don't have yet, and paying it back later with interest.", e: "In the 1920s many families bought cars, radios and furniture on credit." },
    { t: "Installment plan", c: "credit", d: "A way of buying on credit: you make a small down payment, take the item home, and pay the rest in regular payments (installments) plus interest.", e: "“A dollar down and a dollar a week.”" },
    { t: "Interest", c: "credit", d: "The extra money a borrower pays a lender for the use of borrowed money.", e: "A $100 radio bought on an installment plan could end up costing much more than $100." },
    { t: "Debt", c: "credit", d: "Money that is owed to someone else.", e: "Household debt rose sharply during the 1920s." },
    { t: "Default", c: "credit", d: "Failing to repay a loan.", e: "When workers lost their jobs in the 1930s, millions defaulted on their loans, and banks lost that money." },
    { t: "Stock (share)", c: "specul", d: "A small piece of ownership in a company. If the company does well, the stock's price usually goes up; if it does badly, the price goes down.", e: "Owning one share of RCA meant owning a tiny part of the Radio Corporation of America." },
    { t: "Stock market", c: "specul", d: "The place where people buy and sell shares of companies. In the 1920s the most important was the New York Stock Exchange on Wall Street.", e: "Prices change constantly depending on what buyers and sellers think stocks are worth." },
    { t: "Dow Jones Industrial Average (the Dow)", c: "specul", d: "A number that tracks the stock prices of a group of large companies. It is used to show whether the stock market as a whole is rising or falling.", e: "The Dow hit 381 in September 1929 and fell to 41 by July 1932." },
    { t: "Investor", c: "specul", d: "A person or business that puts money into something, like stocks, hoping to make a profit.", e: "By 1929 millions of Americans owned stocks." },
    { t: "Speculation", c: "specul", d: "Buying stocks (or other things) hoping to sell them soon at a higher price, instead of because of the company's real value.", e: "In the late 1920s many people bought stocks only because they expected prices to keep rising." },
    { t: "Buying on margin", c: "specul", d: "Buying stocks with borrowed money. The investor pays only part of the price (sometimes as little as 10%) and borrows the rest from a broker, planning to repay it from profits.", e: "If prices fall, the investor still owes the full loan." },
    { t: "Margin call", c: "specul", d: "A demand from a broker that an investor who bought on margin repay the loan right away, often because the stock price has fallen.", e: "In October 1929, margin calls forced investors to sell their stocks at any price." },
    { t: "Economic bubble", c: "specul", d: "When the price of something rises far above its real value because people expect the price to keep rising. Eventually the bubble “pops” and prices crash.", e: "Stock prices in 1929 were far higher than the companies were really worth." },
    { t: "Bull market / bear market", c: "specul", d: "A bull market is a long period of rising stock prices. A bear market is a long period of falling prices.", e: "The “Big Bull Market” of 1928–1929 ended in the crash." },
    { t: "Panic selling", c: "specul", d: "When many investors rush to sell at the same time out of fear, which drives prices down even faster.", e: "Panic selling turned a falling market into a crash in October 1929." },
    { t: "Black Tuesday", c: "specul", d: "October 29, 1929, the worst day of the stock market crash, when about 16 million shares were sold in a single day.", e: "It is often used as the start date of the Great Depression." },
    { t: "Bank", c: "banks", d: "A business that keeps people's money safe (deposits) and lends money to others (loans), earning interest.", e: "Most Americans in the 1920s believed their money was safe in a bank." },
    { t: "Deposit", c: "banks", d: "Money that a person puts into a bank account.", e: "In the 1920s deposits were not insured. If a bank failed, depositors could lose everything." },
    { t: "Loan", c: "banks", d: "Money that is borrowed and must be paid back, usually with interest.", e: "Banks made loans to families, farmers, businesses and stock speculators." },
    { t: "Bank reserves", c: "banks", d: "Cash a bank keeps on hand so that depositors can withdraw their money.", e: "Many 1920s banks kept too little in reserve and lent or invested the rest." },
    { t: "Bank run", c: "banks", d: "When many depositors rush to withdraw their money at once because they fear the bank will fail. Because banks lend most deposits out, a run can make a bank fail.", e: "Bank runs spread from town to town starting in 1930." },
    { t: "Bank failure", c: "banks", d: "When a bank runs out of money and has to close. In the 1930s, depositors usually lost their savings.", e: "More than 9,000 U.S. banks failed between 1930 and 1933." },
    { t: "Money supply", c: "banks", d: "The total amount of money available in an economy, including cash and money in bank accounts.", e: "As banks failed, the U.S. money supply fell by about a third." },
    { t: "Purchasing power", c: "general", d: "How much people are able to buy with the money they have.", e: "When savings vanished and wages fell, purchasing power dropped." },
    { t: "Deflation", c: "general", d: "A general fall in prices. It sounds good, but it makes it harder for businesses to earn enough to pay workers and repay loans.", e: "Prices fell sharply in the early 1930s." },
    { t: "Federal Reserve (the Fed)", c: "banks", d: "The central bank of the United States, created in 1913. It sets interest rates, controls the money supply and supervises banks.", e: "The Fed did little to stop risky bank practices in the 1920s and let the money supply shrink after the crash." },
    { t: "Interest rate", c: "banks", d: "The percentage charged for borrowing money. Higher rates make borrowing more expensive, so people borrow and spend less.", e: "The Fed raised interest rates in 1928–1929 to try to slow down speculation." },
    { t: "Consumer confidence", c: "general", d: "How optimistic people feel about the economy. Confident people spend; worried people save.", e: "After the crash, fear made people stop spending, even those who still had money." },
    { t: "Vicious cycle (downward spiral)", c: "general", d: "A chain of events in which each problem makes the next one worse, which loops back to make the first problem worse again.", e: "Layoffs → less spending → more layoffs → even less spending." }
  ];

  var QUIZ = [
    { q: "A family buys a $100 radio by paying $5 now and $5 a month plus interest. This is an example of:",
      a: ["Buying on margin", "An installment plan", "Speculation", "A bank run"], ok: 1,
      why: "An installment plan is a form of buying on credit: a small down payment, then regular payments with interest." },
    { q: "Why was buying stocks on margin so risky?",
      a: ["Margin stocks paid no dividends", "The government could take the stocks back", "If prices fell, investors still owed the borrowed money and could be forced to sell", "Margin stocks could only be sold on Tuesdays"], ok: 2,
      why: "Investors borrowed most of the price. When prices fell, brokers made margin calls, and investors had to repay loans they couldn't afford." },
    { q: "What is overproduction?",
      a: ["Making more goods than people can afford to buy", "Making goods too slowly", "Paying workers too much", "Selling goods to other countries"], ok: 0,
      why: "When supply is greater than demand, prices fall, profits fall and companies lay off workers." },
    { q: "How did buying on credit help HIDE the overproduction problem during the 1920s?",
      a: ["Credit made factories produce less", "Families kept buying with borrowed money even though wages weren't rising as fast as production", "Credit was illegal, so nobody knew about it", "Banks bought all the unsold goods"], ok: 1,
      why: "Borrowed money kept sales going for a while. Once families were deep in debt, they stopped buying, and the unsold goods piled up." },
    { q: "How were poor banking policies connected to stock market speculation?",
      a: ["Banks refused to lend to investors", "Banks lent money to speculators and invested depositors' money in stocks", "Banks closed the stock market", "Banks paid people not to buy stocks"], ok: 1,
      why: "Bank loans fueled the bubble, and when it popped, banks lost the money they had lent and invested." },
    { q: "What is a bank run?",
      a: ["A race between bankers", "When a bank raises interest rates", "When many depositors try to withdraw their money at once because they fear the bank will fail", "When a bank opens a new branch"], ok: 2,
      why: "Banks lend out most deposits, so they can't pay everyone at once. Runs made many banks fail." },
    { q: "Why did bank failures cause people to spend less?",
      a: ["Depositors lost their savings, so the money supply shrank", "Stores were closed on bank holidays", "Banks raised prices", "People spent more, not less"], ok: 0,
      why: "In the 1930s bank deposits weren't insured. When a bank failed, its depositors' money was simply gone." },
    { q: "Which of these is a vicious cycle?",
      a: ["Wages rise → people buy more → factories hire more", "Layoffs → people spend less → businesses lose money → more layoffs", "Stock prices rise → stock prices rise", "A family pays off its debt"], ok: 1,
      why: "Each step makes the next one worse and loops back to the start. That's why the Depression kept getting deeper from 1930 to 1933." },
    { q: "Why were consumer goods like cars and radios a weak point once hard times came?",
      a: ["They broke easily", "They were made overseas", "They were things people wanted but didn't need, so they were the first purchases people stopped making", "They were too cheap"], ok: 2,
      why: "An economy built on consumerism depends on people buying extras. Fear and lost income stopped those purchases first." },
    { q: "What happened on Black Tuesday, October 29, 1929?",
      a: ["The Federal Reserve was created", "Panic selling caused the worst day of the stock market crash", "Banks closed for a holiday", "Herbert Hoover was elected"], ok: 1,
      why: "About 16 million shares were sold in a single day as prices collapsed." },
    { q: "In the simulation, each cause alone caused only a mild downturn, but all five together caused a Great Depression. Why?",
      a: ["The simulation has a bug", "The causes fed each other, so each problem made the others bigger", "Only one cause really mattered", "Depressions happen at random"], ok: 1,
      why: "Credit fueled consumerism, which fueled overproduction; bank loans fueled speculation. After the crash, every problem made the others worse." }
  ];

  window.GD_DATA = { CAUSES: CAUSES, ORDER: ORDER, DECISIONS: DECISIONS, ROUNDS: ROUNDS, METERS: METERS, HISTORY: HISTORY,
    NODES: NODES, LINKS: LINKS, SPIRAL: SPIRAL, TERMS: TERMS, QUIZ: QUIZ };
})();
