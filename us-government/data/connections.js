/* How the U.S. Government Works — connections drawn between boxes (besides the
   "part of / oversees" lines, which come from each node's parent).
   type: "checks" (checks and balances), "select" (who chooses whom), "federal" (federalism and other levels). */
(function () {
  "use strict";
  const E = (from, to, type, label, since, until) => ({ from, to, type, label, since: since || 0, until: until || 0 });
  window.GOV_EDGES = [
    // ---- Who chooses whom ----
    E("people", "house", "select", "Voters elect representatives every 2 years", 1789),
    E("people", "senate", "select", "Voters elect senators (17th Amendment)", 1913),
    E("state-legislature", "senate", "select", "State legislatures chose U.S. senators", 1789, 1913),
    E("people", "electoral-college", "select", "Voters in each state choose electors", 1789),
    E("electoral-college", "president", "select", "Electors elect the president (majority needed)", 1789),
    E("electoral-college", "vice-president", "select", "Electors elect the vice president", 1789),
    E("house", "president", "select", "If no Electoral College majority, the House picks the president (one vote per state)", 1789),
    E("senate", "vice-president", "select", "If no Electoral College majority, the Senate picks the vice president", 1804),
    E("president", "cabinet", "select", "President nominates department heads", 1789),
    E("senate", "cabinet", "select", "Senate confirms department heads (majority)", 1789),
    E("president", "independent-agencies", "select", "President nominates agency heads and commissioners", 1789),
    E("president", "eop", "select", "President appoints White House staff", 1939),
    E("president", "supreme-court", "select", "President nominates justices", 1789),
    E("senate", "supreme-court", "select", "Senate confirms justices", 1789),
    E("president", "courts-of-appeals", "select", "President nominates appeals judges; Senate confirms", 1891),
    E("president", "district-courts", "select", "President nominates district judges; Senate confirms", 1789),
    E("house", "speaker", "select", "The House elects its Speaker", 1789),
    E("senate", "pro-tem", "select", "The Senate elects its president pro tempore", 1789),
    E("people", "state-legislature", "select", "Voters elect state legislators", 1781),
    E("people", "governor", "select", "Voters elect the governor", 1781),
    E("state-legislature", "governor", "select", "Many early legislatures chose the governor", 1781, 1850),
    E("people", "state-supreme-court", "select", "In many states voters elect or retain judges", 1832),
    E("governor", "state-supreme-court", "select", "In many states the governor appoints judges", 1781),
    E("governor", "state-agencies", "select", "Governor appoints most agency heads", 1781),
    E("people", "county", "select", "Voters elect county officials", 1781),
    E("people", "municipality", "select", "Voters elect mayors and councils", 1781),
    E("people", "school-district", "select", "Voters elect school boards", 1781),
    E("state-legislature", "confed-congress", "select", "State legislatures appointed delegates", 1781, 1789),
    E("confed-congress", "court-capture", "select", "Congress elected the court's three judges", 1781, 1789),
    E("confed-congress", "president-of-congress", "select", "Congress elected its president", 1781, 1789),

    // ---- Checks and balances (federal) ----
    E("president", "congress", "checks", "Veto bills; call special sessions; recommend laws (State of the Union)", 1789),
    E("congress", "president", "checks", "Override vetoes (2/3 of each house); control spending; investigate; declare war", 1789),
    E("house", "president", "checks", "Impeach the president or other officials (majority vote)", 1789),
    E("senate", "president", "checks", "Approve treaties (2/3); try impeachments (2/3 to remove)", 1789),
    E("vice-president", "senate", "checks", "Presides over the Senate; breaks tie votes", 1789),
    E("president", "supreme-court", "checks", "Pardons federal crimes; enforces (or resists) court rulings", 1789),
    E("congress", "supreme-court", "checks", "Sets the Court's size and appeals jurisdiction; impeaches judges; proposes amendments to overturn rulings", 1789),
    E("congress", "district-courts", "checks", "Creates the lower courts and sets their jurisdiction", 1789),
    E("supreme-court", "congress", "checks", "Judicial review: strikes down unconstitutional laws (Marbury v. Madison)", 1803),
    E("supreme-court", "president", "checks", "Rules executive actions unconstitutional (e.g., Youngstown 1952, U.S. v. Nixon 1974); Chief Justice presides at presidential impeachment trials", 1803),
    E("congress", "departments", "checks", "Creates, funds and oversees departments", 1789),

    // ---- Checks and balances (state) ----
    E("governor", "state-legislature", "checks", "Veto (line-item veto in most states); call special sessions", 1781),
    E("state-legislature", "governor", "checks", "Override vetoes; approve budget and appointments; impeach", 1781),
    E("state-supreme-court", "state-legislature", "checks", "Strike down laws that violate the state or U.S. constitution", 1781),

    // ---- Federalism and other levels ----
    E("constitution", "states", "federal", "Supremacy Clause binds the states; 10th Amendment reserves other powers to them", 1789),
    E("articles", "states", "federal", "States kept their “sovereignty, freedom and independence”", 1781, 1789),
    E("states", "constitution", "federal", "3/4 of states must ratify amendments", 1789),
    E("supreme-court", "state-supreme-court", "federal", "Reviews state court decisions that involve federal law", 1789),
    E("congress", "states", "federal", "Grants-in-aid and conditions on federal money; laws under the Commerce Clause and 14th Amendment", 1789),
    E("congress", "tribal", "federal", "Government-to-government relationship: treaties (until 1871) and federal Indian law", 1789),
    E("dept-interior", "tribal", "federal", "Bureau of Indian Affairs carries out the federal trust responsibility", 1849),
    E("congress", "dc-territories", "federal", "Exclusive authority over D.C.; governs territories", 1790),
  ];
})();
