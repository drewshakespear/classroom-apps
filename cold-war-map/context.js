// Context shown for the selected month: leaders, the Doomsday Clock and nuclear-armed states.
window.CW_CONTEXT = {
  // [took office, name]
  usPresidents: [
    ["1933-03-04", "Franklin D. Roosevelt"], ["1945-04-12", "Harry S. Truman"], ["1953-01-20", "Dwight D. Eisenhower"],
    ["1961-01-20", "John F. Kennedy"], ["1963-11-22", "Lyndon B. Johnson"], ["1969-01-20", "Richard Nixon"], ["1974-08-09", "Gerald Ford"],
    ["1977-01-20", "Jimmy Carter"], ["1981-01-20", "Ronald Reagan"], ["1989-01-20", "George H. W. Bush"], ["1993-01-20", "Bill Clinton"],
    ["2001-01-20", "George W. Bush"],
  ],
  sovietLeaders: [
    ["1924-01-21", "Joseph Stalin", "Soviet leader"], ["1953-03-05", "Georgy Malenkov (collective leadership)", "Soviet leader"],
    ["1953-09-07", "Nikita Khrushchev", "Soviet leader"], ["1964-10-14", "Leonid Brezhnev", "Soviet leader"], ["1982-11-12", "Yuri Andropov", "Soviet leader"],
    ["1984-02-13", "Konstantin Chernenko", "Soviet leader"], ["1985-03-11", "Mikhail Gorbachev", "Soviet leader"],
    ["1991-12-25", "Boris Yeltsin", "Russian president"], ["1999-12-31", "Vladimir Putin", "Russian president"],
  ],
  // Bulletin of the Atomic Scientists' Doomsday Clock: [month set, minutes to midnight]
  doomsday: [
    ["1947-06", 7], ["1949-10", 3], ["1953-09", 2], ["1960-12", 7], ["1963-10", 12], ["1968-01", 7], ["1969-04", 10], ["1972-03", 12],
    ["1974-08", 9], ["1980-01", 7], ["1981-01", 4], ["1984-01", 3], ["1988-01", 6], ["1990-04", 10], ["1991-12", 17], ["1995-12", 14], ["1998-06", 9],
  ],
  // Nuclear-armed states: [first month, last month or null, name, [lat, lon] of capital, note]
  nuclear: [
    ["1945-07", null, "United States", [38.9, -77.04], "First test: July 1945 (Trinity)."],
    ["1949-08", null, "Soviet Union / Russia", [55.75, 37.62], "First test: August 1949."],
    ["1952-10", null, "United Kingdom", [51.5, -0.12], "First test: October 1952."],
    ["1960-02", null, "France", [48.86, 2.35], "First test: February 1960."],
    ["1964-10", null, "China", [39.9, 116.4], "First test: October 1964."],
    ["1967-01", null, "Israel (never confirmed)", [31.77, 35.21], "Believed to have built weapons by about 1967; Israel has never confirmed or denied it."],
    ["1974-05", null, "India", [28.61, 77.21], "First test: May 1974 ('peaceful nuclear explosion'); weapons tests 1998."],
    ["1982-01", "1991-06", "South Africa (secret)", [-25.75, 28.19], "Secretly built six bombs in the 1980s; dismantled them before joining the Non-Proliferation Treaty in 1991."],
    ["1991-12", "1996-05", "Ukraine (Soviet weapons)", [50.45, 30.52], "Inherited thousands of Soviet nuclear weapons; the last were sent to Russia in 1996."],
    ["1991-12", "1995-04", "Kazakhstan (Soviet weapons)", [43.24, 76.9], "Inherited Soviet nuclear weapons; the last were removed in 1995."],
    ["1991-12", "1996-11", "Belarus (Soviet weapons)", [53.9, 27.56], "Inherited Soviet nuclear weapons; the last were removed in 1996."],
    ["1998-05", null, "Pakistan", [33.69, 73.05], "First tests: May 1998."],
  ],
};
