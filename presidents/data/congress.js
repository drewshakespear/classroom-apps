// =====================================================================
//  Party control of each Congress (1st–119th).
//  [number, senate majority, house majority, note]
//  Congress n began in the year 1789 + 2(n-1): on March 4 through the 73rd
//  Congress, and on January 3 from the 74th (1935) on (20th Amendment).
//  The app works out which Congresses overlapped each presidency.
//  Party codes are explained in window.PARTY_NAMES below.
// =====================================================================
window.PARTY_NAMES = {
  PA: "Pro-Administration", AA: "Anti-Administration", F: "Federalist", DR: "Democratic-Republican",
  J: "Jacksonian", AJ: "Anti-Jacksonian", AD: "Adams supporters", D: "Democratic", W: "Whig",
  O: "Opposition coalition", R: "Republican",
};

window.CONGRESSES = [
  [1, "PA", "PA"], [2, "PA", "PA"], [3, "PA", "AA"],
  [4, "F", "F"], [5, "F", "F"], [6, "F", "F"],
  [7, "DR", "DR"], [8, "DR", "DR"], [9, "DR", "DR"], [10, "DR", "DR"], [11, "DR", "DR"], [12, "DR", "DR"],
  [13, "DR", "DR"], [14, "DR", "DR"], [15, "DR", "DR"], [16, "DR", "DR"], [17, "DR", "DR"],
  [18, "DR", "DR", "Nearly everyone was a Democratic-Republican, but the party was splitting into rival factions."],
  [19, "J", "AD", "The House was led by supporters of President John Quincy Adams."],
  [20, "J", "J"], [21, "J", "J"], [22, "J", "J"],
  [23, "AJ", "J", "The Anti-Jacksonian Senate censured Jackson in 1834 over the Bank War."],
  [24, "J", "J"],
  [25, "D", "D"], [26, "D", "D"],
  [27, "W", "W"], [28, "W", "D"], [29, "D", "D"], [30, "D", "W"],
  [31, "D", "D", "Democrats held only a plurality in the House; electing a Speaker took 63 ballots."],
  [32, "D", "D"], [33, "D", "D"],
  [34, "D", "O", "The House was run by an anti-Nebraska coalition of Know-Nothings, Republicans and others; electing Speaker Nathaniel Banks took 133 ballots."],
  [35, "D", "D"],
  [36, "D", "R", "Republicans held a plurality in the House."],
  [37, "R", "R", "Southern members left as their states seceded."],
  [38, "R", "R"], [39, "R", "R", "Republicans held veto-proof majorities and overrode President Andrew Johnson repeatedly."],
  [40, "R", "R"], [41, "R", "R"], [42, "R", "R"], [43, "R", "R"],
  [44, "R", "D"], [45, "R", "D"], [46, "D", "D"],
  [47, "R", "R", "The Senate was split evenly; Republicans organized it with the help of independent William Mahone and the vice president's tie-breaking vote."],
  [48, "R", "D"], [49, "R", "D"], [50, "R", "D"], [51, "R", "R"], [52, "R", "D"], [53, "D", "D"],
  [54, "R", "R", "Republicans held a plurality in the Senate; Populists and Silver Republicans held the balance."],
  [55, "R", "R"], [56, "R", "R"], [57, "R", "R"], [58, "R", "R"], [59, "R", "R"], [60, "R", "R"], [61, "R", "R"],
  [62, "R", "D"], [63, "D", "D"], [64, "D", "D"],
  [65, "D", "D", "Republicans won slightly more House seats, but Democrats kept control with the support of minor-party members."],
  [66, "R", "R"], [67, "R", "R"], [68, "R", "R"], [69, "R", "R"], [70, "R", "R"], [71, "R", "R"],
  [72, "R", "D", "Democrats gained control of the House through special elections held after the 1930 election."],
  [73, "D", "D"], [74, "D", "D"], [75, "D", "D"], [76, "D", "D"], [77, "D", "D"], [78, "D", "D"], [79, "D", "D"],
  [80, "R", "R", "Truman campaigned against this \"do-nothing\" Congress in 1948."],
  [81, "D", "D"], [82, "D", "D"], [83, "R", "R"],
  [84, "D", "D"], [85, "D", "D"], [86, "D", "D"], [87, "D", "D"], [88, "D", "D"], [89, "D", "D"], [90, "D", "D"],
  [91, "D", "D"], [92, "D", "D"], [93, "D", "D"], [94, "D", "D"], [95, "D", "D"], [96, "D", "D"],
  [97, "R", "D"], [98, "R", "D"], [99, "R", "D"],
  [100, "D", "D"], [101, "D", "D"], [102, "D", "D"], [103, "D", "D"],
  [104, "R", "R", "The \"Republican Revolution\": the GOP's first House majority in 40 years."],
  [105, "R", "R"], [106, "R", "R"],
  [107, "R", "R", "The Senate was split 50–50. Republicans controlled it with the vice president's tie-breaking vote until June 2001, when Sen. Jim Jeffords left the GOP and Democrats took control."],
  [108, "R", "R"], [109, "R", "R"], [110, "D", "D"], [111, "D", "D"], [112, "D", "R"], [113, "D", "R"],
  [114, "R", "R"], [115, "R", "R"], [116, "R", "D"],
  [117, "D", "D", "The Senate was split 50–50; Democrats controlled it through Vice President Kamala Harris's tie-breaking vote."],
  [118, "D", "R"], [119, "R", "R"],
];
