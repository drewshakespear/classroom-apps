/* How the U.S. Government Works — numbers that change over time.
   Every function takes a year and returns the value in effect during that year. */
(function () {
  "use strict";

  // Year each state ratified the Constitution (first 13) or was admitted to the Union.
  const ADMITTED = [
    ["Delaware", 1787], ["Pennsylvania", 1787], ["New Jersey", 1787], ["Georgia", 1788], ["Connecticut", 1788],
    ["Massachusetts", 1788], ["Maryland", 1788], ["South Carolina", 1788], ["New Hampshire", 1788], ["Virginia", 1788],
    ["New York", 1788], ["North Carolina", 1789], ["Rhode Island", 1790], ["Vermont", 1791], ["Kentucky", 1792],
    ["Tennessee", 1796], ["Ohio", 1803], ["Louisiana", 1812], ["Indiana", 1816], ["Mississippi", 1817],
    ["Illinois", 1818], ["Alabama", 1819], ["Maine", 1820], ["Missouri", 1821], ["Arkansas", 1836],
    ["Michigan", 1837], ["Florida", 1845], ["Texas", 1845], ["Iowa", 1846], ["Wisconsin", 1848],
    ["California", 1850], ["Minnesota", 1858], ["Oregon", 1859], ["Kansas", 1861], ["West Virginia", 1863],
    ["Nevada", 1864], ["Nebraska", 1867], ["Colorado", 1876], ["North Dakota", 1889], ["South Dakota", 1889],
    ["Montana", 1889], ["Washington", 1889], ["Idaho", 1890], ["Wyoming", 1890], ["Utah", 1896],
    ["Oklahoma", 1907], ["New Mexico", 1912], ["Arizona", 1912], ["Alaska", 1959], ["Hawaii", 1959],
  ];

  // Voting seats in the House at the start of each apportionment period (seats added
  // between censuses for newly admitted states are not shown).
  const HOUSE = [[1789, 65], [1793, 105], [1803, 142], [1813, 182], [1823, 213], [1833, 240], [1843, 223],
    [1853, 234], [1863, 241], [1873, 292], [1883, 325], [1893, 356], [1903, 386], [1913, 435],
    [1959, 436], [1960, 437], [1963, 435]];

  // Authorized seats on the Supreme Court.
  const JUSTICES = [[1789, 6, "Judiciary Act of 1789"], [1807, 7, "Seventh Circuit Act of 1807"], [1837, 9, "Eighth and Ninth Circuits Act of 1837"],
    [1863, 10, "Tenth Circuit Act of 1863"], [1866, 7, "Judicial Circuits Act of 1866 (cut to 7 as justices left; it never fell below 8)"],
    [1869, 9, "Judiciary Act of 1869"]];

  // Ratification year of each amendment.
  const AMENDMENTS = [1791, 1791, 1791, 1791, 1791, 1791, 1791, 1791, 1791, 1791, 1795, 1804, 1865, 1868, 1870,
    1913, 1913, 1919, 1920, 1933, 1933, 1951, 1961, 1964, 1967, 1971, 1992];

  const step = (table, y) => { let v = null; for (const row of table) if (row[0] <= y) v = row; return v; };

  const S = {
    ADMITTED,
    states: (y) => (y < 1789 ? 13 : ADMITTED.filter((a) => a[1] <= y).length),
    newStates: (y) => ADMITTED.filter((a) => a[1] === y).map((a) => a[0]),
    senators: (y) => (y < 1789 ? null : 2 * S.states(y)),
    house: (y) => { const r = step(HOUSE, y); return r ? r[1] : null; },
    justices: (y) => { const r = step(JUSTICES, y); return r ? { n: r[1], law: r[2] } : null; },
    amendments: (y) => AMENDMENTS.filter((a) => a <= y).length,
    congress: (y) => (y < 1789 ? null : Math.floor((y - 1789) / 2) + 1),
    electoralVotes: (y) => (y < 1789 ? null : S.senators(y) + S.house(y) + (y >= 1961 ? 3 : 0)),
    votingAge: (y) => (y >= 1971 ? "18 nationwide (26th Amendment)" : "Set by each state; 21 almost everywhere (Georgia lowered it to 18 in 1943, Kentucky in 1955)"),
    senateChosen: (y) => (y < 1789 ? null : y >= 1913 ? "Elected directly by each state's voters (17th Amendment)" : "Chosen by state legislatures (Article I, Section 3)"),
    vpRule: (y) => (y < 1789 ? null : y >= 1804
      ? "Electors cast separate votes for president and vice president (12th Amendment)"
      : "Each elector cast two votes for president; the runner-up became vice president"),
    termLimit: (y) => (y < 1789 ? null : y >= 1951 ? "Two elected terms at most (22nd Amendment)" : "No legal limit; most presidents followed Washington's two-term tradition"),
    inauguration: (y) => (y < 1789 ? null : y >= 1937 ? "January 20 (20th Amendment)" : y === 1789 ? "April 30, 1789 (Washington)" : "March 4"),
    cloture: (y) => (y < 1789 ? null : y >= 2017 ? "60 votes to end debate on bills; a simple majority for all nominations (2013, 2017)"
      : y >= 2013 ? "60 votes on bills and Supreme Court nominations; simple majority for other nominations (2013)"
        : y >= 1975 ? "60 votes (three-fifths of senators) to end debate (1975)"
          : y >= 1917 ? "Two-thirds of senators voting to end debate (Rule XXII, 1917)"
            : "No way to force an end to debate"),
    votingRights: (y) => {
      const out = [];
      if (y < 1870) out.push("Voting rules were set by the states. Most limited voting to white men; property requirements were mostly gone by the 1850s.");
      if (y >= 1870) out.push("15th Amendment (1870): no denial because of race (widely evaded by Jim Crow laws until the 1960s)");
      if (y >= 1920) out.push("19th Amendment (1920): no denial because of sex");
      if (y >= 1924) out.push("Indian Citizenship Act (1924): all Native Americans born in the U.S. are citizens");
      if (y >= 1961) out.push("23rd Amendment (1961): D.C. residents vote for president");
      if (y >= 1964) out.push("24th Amendment (1964): no poll taxes in federal elections");
      if (y >= 1965) out.push("Voting Rights Act (1965): federal enforcement against racial discrimination in voting");
      if (y >= 1971) out.push("26th Amendment (1971): voting age 18");
      return out;
    },
  };
  window.GOV_STATS = S;
})();
