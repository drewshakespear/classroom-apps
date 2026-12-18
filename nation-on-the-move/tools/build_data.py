# Builds the census and immigration numbers for nation-on-the-move/data.js.
# Only needed to rebuild the data. Not used by the website itself.
#
# Sources (exported from English Wikipedia with Special:Export, which copies
# the official tables; each table cites the government source given here):
#   List_of_U.S._states_and_territories_by_historical_population
#       -> U.S. Census Bureau decennial counts, by present-day state borders
#   Urbanization_in_the_United_States
#       -> U.S. Census Bureau, urban population as % of total, by state and region
#   History_of_immigration_to_the_United_States
#       -> Census Bureau Working Paper 81 (Gibson & Jung): foreign-born % by state;
#          DHS Yearbook Table 1: immigrants per fiscal year (every 5th year)
#   Immigration_to_the_United_States -> DHS Yearbook Table 1 (every 5th year, 1855+)
#   United_States_immigration_statistics
#       -> DHS Yearbook of Immigration Statistics Table 2 (arrivals by country of last
#          residence, each decade 1820-1929); Census Bureau Working Paper 29
#          (Gibson & Lennon) Table 4 (foreign-born population by country of birth)
#   1850 ... 1920 United_States_census -> Census Bureau Working Paper 27 (Gibson):
#          the 100 largest urban places at each census
#   Mean_center_of_the_United_States_population -> Census Bureau
#
#   python build_data.py <folder with the exported .xml pages> out.json
import sys, json, re
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from wikitable import load, rows, table_after, num, clean

W = sys.argv[1].rstrip('/') + '/'
OUT = sys.argv[2]
YEARS = [1850, 1860, 1870, 1880, 1890, 1900, 1910, 1920]
D = {}

# ---------------- state populations (present-day borders) ----------------
t = load(W + 'List_of_U.S._states_and_territories_by_historical_population.xml')
pop = {}
for marker, years, off in [('=== Total population, 1790 to 1860', [1790,1800,1810,1820,1830,1840,1850,1860], 2),
                           ('=== Total population, 1870 to 1950', [1870,1880,1890,1900,1910,1920,1930,1940,1950], 1)]:
    for r in rows(table_after(t, marker)):
        if not r: continue
        name = re.sub(r'\{\{.*', '', r[0][1]).replace(' (U.S. state)', '').strip()
        for i, y in enumerate(years):
            if off + i < len(r) and (y in YEARS or y == 1840):
                pop.setdefault(name, {})[y] = num(r[off + i][1])
# The Oklahoma row has a long footnote that breaks the cell split: the census figures are
# 1890 258,657 (Oklahoma Territory + Indian Territory), 1900 790,391, 1910 1,657,155, 1920 2,028,283.
pop['Oklahoma'] = {1850: None, 1860: None, 1870: None, 1880: None, 1890: 258657, 1900: 790391, 1910: 1657155, 1920: 2028283}
ens = {}
for r in rows(table_after(t, '=== Enslaved population, 1790 to 1860')):
    if not r: continue
    name = r[0][1].replace(' (U.S. state)', '').strip()
    ens[name] = {1850: num(r[7][1]) if len(r) > 7 else None, 1860: num(r[8][1]) if len(r) > 8 else None}
D['pop'] = pop
D['enslaved'] = ens

# ---------------- urban % by state and region ----------------
t = load(W + 'Urbanization_in_the_United_States.xml')
rs = rows(table_after(t, 'The Urban Population as a Percentage', inside=True))
head = [v for a, v in rs[0]]
urban = {}
for r in rs[1:]:
    name = re.sub(r'\{\{.*', '', r[0][1]).strip()
    for i, h in enumerate(head):
        if h.isdigit() and int(h) in YEARS + [1790,1800,1810,1820,1830,1840] and i < len(r):
            urban.setdefault(name, {})[int(h)] = num(r[i][1])
D['urban'] = urban

# ---------------- foreign-born % by state ----------------
t = load(W + 'History_of_immigration_to_the_United_States.xml')
rs = rows(table_after(t, 'Foreign-born population by U.S. state as a percentage', inside=True))
head = [v for a, v in rs[0]]
fb = {}
for r in rs[1:]:
    name = r[0][1].replace('United States of America', 'United States').strip()
    for i, h in enumerate(head):
        if h.isdigit() and int(h) in YEARS and i < len(r):
            fb.setdefault(name, {})[int(h)] = num(r[i][1])
D['fbPct'] = fb

# ---------------- immigrants per year, every 5th year ----------------
ann = {}
for f, marker in [('History_of_immigration_to_the_United_States.xml', 'Persons obtaining legal permanent resident status fiscal years 1820'),
                  ('Immigration_to_the_United_States.xml', 'Persons obtaining legal permanent resident status by fiscal year')]:
    t = load(W + f)
    for r in rows(table_after(t, marker, inside=True)):
        v = [x for a, x in r]
        for i in range(0, len(v) - 1, 2):
            if v[i].isdigit() and num(v[i + 1]) is not None:
                ann[int(v[i])] = int(num(v[i + 1]))
D['annual'] = {y: ann[y] for y in sorted(ann) if 1820 <= y <= 1930}

# ---------------- foreign-born population by country of birth ----------------
t = load(W + 'United_States_immigration_statistics.xml')
rs = rows(table_after(t, 'Region and country or area of birth of the foreign-born population', inside=True))
head = [v for a, v in rs[0]]
stock = {}
for r in rs[1:]:
    name = r[0][1]
    for i, h in enumerate(head):
        if h.isdigit() and int(h) in YEARS and i < len(r):
            stock.setdefault(name, {})[int(h)] = num(r[i][1])
D['stockRaw'] = stock

# ---------------- arrivals by decade and country of last residence ----------------
dec = {}
for d in range(1820, 1930, 10):
    i = t.find(f"({d}–{d+9} fiscal years)"); j = t.rfind('{|', 0, i); k = t.find('\n|}', j)
    ents = []
    for r in re.split(r'\n\|-[^\n]*', t[j:k])[1:]:
        efn = re.search(r'\{\{[Ee]fn\|([^}]*)\}\}', r)
        cells = rows('{|\n|-\n' + r)[0] if r.strip() else []
        if len(cells) < 2 or num(cells[1][1]) is None: continue
        split = None
        if efn:
            split = [(int(a.replace(',', '')), b.strip()) for a, b in
                     re.findall(r'([\d,]+) from (?:the )?([A-Za-z ]+?)(?:,| and|\.|$)', clean(efn.group(1)))]
        ents.append((cells[0][1], int(num(cells[1][1])), split))
    dec[d] = ents
D['decadesRaw'] = dec

# ---------------- 100 largest cities at each census ----------------
cities = {}
for y in YEARS:
    t = load(W + f'{y}_United_States_census.xml')
    i = t.find('ity ranking')
    if i < 0: i = t.find('ity Ranking')
    j = t.find('{|', i)
    tb = t[j:t.find('\n|}', j)]
    rs = [[v for a, v in r] for r in rows(tb)]
    cities[y] = [(int(r[0]), r[1], r[2], int(num(r[3]))) for r in rs if r and re.match(r'^\d+$', r[0])]
D['cities'] = cities

# ---------------- mean center of population ----------------
t = load(W + 'Mean_center_of_the_United_States_population.xml')
centers = []
for m in re.finditer(r'\[\[(\d{4}) United States census\|\d{4}\]\]\s*\n\|([^\n]*)\n\|([^\n]*)\n\|\s*\{\{coord\|([\d.]+)\|N\|([\d.]+)\|W', t):
    y = int(m.group(1))
    if y <= 1920:
        centers.append({'year': y, 'county': clean(m.group(2)), 'where': clean(m.group(3)),
                        'lat': float(m.group(4)), 'lon': -float(m.group(5))})
D['centers'] = centers

json.dump(D, open(OUT, 'w'), indent=0)
print('ok', len(pop), 'states;', len(centers), 'centers;', len(D['annual']), 'annual')
