# Builds ww1-eastern-front/map-1914.js: the 1914 base map for the Eastern Front atlas.
# Only needed if you want to change the map. Not used by the website itself.
#
# Sources
#   - CShapes 2.0 (Schvitz, Girardin, Ruegger, Weidmann, Cederman & Gleditsch, 2022,
#     Journal of Conflict Resolution 66(1)): country borders as they stood on 1 August 1914.
#     cshapes_2_gw.topojson from https://github.com/cran/cshapes (inst/extdata, unpack with xz -d),
#     saved as cshapes.topojson.
#   - Natural Earth (public domain): 10m land, 10m rivers (+ Europe supplement), 10m lakes (+ Europe
#     supplement), 50m admin-0 boundary lines (for the optional "today's borders" layer).
#
#   pip install shapely
#   python build_map.py <folder with the files above> ../map-1914.js
#
# Output: SVG path strings in a Mercator projection (same formula as app.js uses), plus the 1914
# borders between the warring countries as [lon, lat] lists, which fronts.js uses for the front lines.
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString, MultiLineString, Point
from shapely.ops import unary_union, linemerge

SRC, OUT = sys.argv[1], sys.argv[2]
DATE = '1914-08-01'
LON0, LON1, LAT0, LAT1 = 10.0, 44.0, 40.0, 61.0
W = 2000.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))
def px(lon, lat): return ((math.radians(lon - LON0)) * K, (YTOP - ym(lat)) * K)
CLIP = box(LON0 - 1, LAT0 - 1, LON1 + 1, LAT1 + 1)
TOL = 0.006

def path_of(geom, close=True):
    out = []
    def ring(coords, closeit):
        pts = [px(x, y) for x, y in coords]
        s = []
        lx = ly = None
        for x, y in pts:
            x, y = round(x, 1), round(y, 1)
            if (x, y) == (lx, ly): continue
            s.append(('M' if not s else 'L') + f'{x:g} {y:g}')
            lx, ly = x, y
        if len(s) < 2: return ''
        return ' '.join(s) + ('Z' if closeit else '')
    if geom.is_empty: return ''
    if isinstance(geom, Polygon): geoms = [geom]
    elif isinstance(geom, MultiPolygon): geoms = list(geom.geoms)
    elif isinstance(geom, LineString): return ring(geom.coords, False)
    elif isinstance(geom, MultiLineString): return ' '.join(ring(g.coords, False) for g in geom.geoms)
    else:
        geoms = [g for g in getattr(geom, 'geoms', []) if isinstance(g, (Polygon, MultiPolygon, LineString, MultiLineString))]
        return ' '.join(path_of(g, close) for g in geoms)
    for p in geoms:
        out.append(ring(p.exterior.coords, True))
        for r in p.interiors: out.append(ring(r.coords, True))
    return ' '.join(o for o in out if o)

# ---------------------------------------------------------------- CShapes 1914
t = json.load(open(SRC + '/cshapes.topojson'))
arcs = t['arcs']
def arc(i): return arcs[i] if i >= 0 else arcs[~i][::-1]
def ringc(r):
    pts = []
    for i in r:
        c = arc(i); pts.extend(c if not pts else c[1:])
    return pts
def geom_of(g):
    polys = [g['arcs']] if g['type'] == 'Polygon' else g['arcs']
    ps = []
    for poly in polys:
        rings = [ringc(r) for r in poly]
        if len(rings[0]) < 4: continue
        ps.append(Polygon(rings[0], [r for r in rings[1:] if len(r) >= 4]).buffer(0))
    return unary_union(ps)

NAMES = {
    'Russia (Soviet Union)': ('Russian Empire', 'ru'), 'Germany (Prussia)': ('German Empire', 'de'),
    'Austria-Hungary': ('Austria-Hungary', 'ah'), 'Rumania': ('Romania', 'ro'), 'Bulgaria': ('Bulgaria', 'bg'),
    'Serbia': ('Serbia', 'rs'), 'Montenegro': ('Montenegro', 'me'), 'Albania': ('Albania', 'al'), 'Greece': ('Greece', 'gr'),
    'Turkey (Ottoman Empire)': ('Ottoman Empire', 'ot'), 'Italy/Sardinia': ('Kingdom of Italy', 'it'),
    'Switzerland': ('Switzerland', 'ch'), 'Denmark': ('Denmark', 'dk'), 'Sweden': ('Sweden', 'se'), 'Norway': ('Norway', 'no'),
}
geo = {}
for g in t['objects']['cshapes_2_gw']['geometries']:
    p = g['properties']
    if not (p['start'] <= DATE <= p['end']): continue
    gm = geom_of(g)
    if not gm.intersects(CLIP): continue
    nm = p['country_name']
    if nm not in NAMES:
        print('skip', nm); continue
    name, uid = NAMES[nm]
    gm = gm.intersection(CLIP).buffer(0)
    geo[uid] = unary_union([geo[uid], gm]) if uid in geo else gm

# CShapes puts the Memel territory (north of the Neman) in Russia in 1914; it was German until 1920.
# Its 1914 border is traced here from towns on either side of it (approximate).
MEMEL = Polygon([(20.9, 55.95), (21.07, 55.89), (21.20, 55.86), (21.27, 55.80), (21.38, 55.74), (21.45, 55.68), (21.56, 55.60),
                 (21.63, 55.50), (21.75, 55.42), (21.95, 55.33), (22.15, 55.28), (22.27, 55.22), (22.38, 55.12), (22.57, 55.07),
                 (22.50, 54.95), (20.9, 54.95)])
moved = geo['ru'].intersection(MEMEL)
geo['ru'] = geo['ru'].difference(MEMEL).buffer(0)
geo['de'] = unary_union([geo['de'], moved]).buffer(0)

# Sharper coastlines: CShapes coasts are coarse, so each country is clipped to Natural Earth 10m land,
# and land CShapes leaves uncovered next to a country is given to it.
ne_land = unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(SRC + '/ne_10m_land.geojson'))['features']
                       if shape(f['geometry']).intersects(CLIP)]).intersection(CLIP)
raw = dict(geo)  # unclipped borders, used for the frontier lines
covered = unary_union(list(geo.values()))
gap = ne_land.difference(covered)
taken = None
for uid in list(geo):
    extra = gap.intersection(geo[uid].buffer(0.08))
    if taken is not None: extra = extra.difference(taken)
    taken = extra if taken is None else unary_union([taken, extra])
    geo[uid] = unary_union([geo[uid], extra]).intersection(ne_land.buffer(0.004)).buffer(0)

order = ['de', 'ah', 'ru', 'ro', 'bg', 'rs', 'me', 'al', 'gr', 'ot', 'it', 'ch', 'dk', 'se', 'no']
meta = {v[1]: v[0] for v in NAMES.values()}
units = []
for uid in order:
    if uid not in geo: continue
    gm = geo[uid].simplify(TOL, preserve_topology=True)
    if isinstance(gm, MultiPolygon):
        gm = MultiPolygon([q for q in gm.geoms if q.area > 0.002])
    units.append({'id': uid, 'name': meta[uid], 'd': path_of(gm)})

# ---------------------------------------------------------------- 1914 borders between the warring countries
def shared(a, bs):
    other = unary_union([raw[b] for b in bs]).buffer(0.02)
    l = raw[a].boundary.intersection(other)
    l = linemerge(l) if not isinstance(l, LineString) else l
    if isinstance(l, MultiLineString):  # keep the longest piece
        l = max(l.geoms, key=lambda g: g.length)
    return l.simplify(TOL * 1.5)
def oriented(l, start_near):
    c = list(l.coords)
    if Point(c[-1]).distance(Point(start_near)) < Point(c[0]).distance(Point(start_near)): c = c[::-1]
    return [[round(x, 3), round(y, 3)] for x, y in c]
ru_cp = shared('ru', ['de', 'ah'])
ru_cp_c = oriented(ru_cp, (21, 56))           # Baltic coast to the Romanian border
tri = ru_cp_c[-1]
ro_ah = oriented(shared('ro', ['ah']), tri)   # Bukovina, round the Carpathians to the Danube
ro_bg = oriented(shared('ro', ['bg']), (22.5, 44))  # the Danube, then the Dobruja border to the Black Sea
ru_ro = oriented(shared('ro', ['ru']), tri)   # the Prut, from Bukovina to the Danube
borders = {'ruCP': ru_cp_c, 'roAH': ro_ah, 'roBG': ro_bg, 'ruRO': ru_ro}
for k, v in borders.items(): print(k, len(v), v[0], v[-1])
frontier = unary_union([LineString(v) for v in borders.values()])

# ---------------------------------------------------------------- rivers
RIV = {'Vistula': 'Vistula', 'Bug': 'Bug', 'Zakhidnyy Buh': 'Bug', 'Mukhavyets': 'Mukhavets', 'Narew': 'Narew', 'San': 'San',
       'Dniester': 'Dniester', 'Neman': 'Neman', 'Neris': 'Neris', 'Daugava': 'Daugava', 'Pripyat': 'Pripyat', 'Prypyat': 'Pripyat',
       'Dnepre': 'Dnieper', 'Dnipro': 'Dnieper', 'Dnepr': 'Dnieper', 'Danube': 'Danube', 'Donau': 'Danube', 'Prut': 'Prut', 'Siret': 'Siret',
       'Bzura': 'Bzura', 'Dunajec': 'Dunajec', 'Styr': 'Styr', 'Pilica': 'Pilica', 'Wieprz': 'Wieprz', 'Wkra': 'Wkra', 'Warta': 'Warta',
       'Oder': 'Oder', 'Elbe': 'Elbe', 'Don': 'Don', 'Desna': 'Desna', 'Southern Bug': 'Southern Bug', 'Bóbr': 'Biebrza?', 'Łyna': 'Łyna',
       'Drwęca': 'Drwęca', 'Haryn': 'Horyn', 'Sluch': 'Sluch', 'Teteriv': 'Teteriv', 'Byarezina': 'Berezina', 'Shchara': 'Shchara',
       'Yasyelda': 'Yaselda', 'Velikaya': 'Velikaya', 'Narva': 'Narva', 'Neva': 'Neva', 'Volkhov': 'Volkhov', 'Olt': 'Olt', 'Mures': 'Mureș',
       'Argeș': 'Argeș', 'Jiu': 'Jiu', 'Ialomița': 'Ialomița', 'Buzău': 'Buzău', 'Trotuș': 'Trotuș', 'Bistrița': 'Bistrița', 'Tisa': 'Tisza',
       'Sava': 'Sava', 'Morava': 'Morava', 'Drina': 'Drina', 'Seversky Donets': 'Donets', 'Donets': 'Donets', 'Sozh': 'Sozh', 'Seym': 'Seym',
       'Venta': 'Venta', 'Gauja': 'Gauja', 'Ubort': 'Ubort', 'Bratul Chillia': 'Danube', 'Bratul Sfintu Gheorghe': 'Danube', 'Bratul Sulina': 'Danube',
       'Borcea': 'Danube', 'Moldova': 'Moldova', 'Oka': 'Oka', 'Volga': 'Volga', 'Vltava': 'Vltava', 'Maritsa': 'Maritsa', 'Yantra': 'Yantra',
       'Vedea': 'Vedea', 'Ros': 'Ros', 'Drysa': 'Drysa', 'Shelon': 'Shelon', 'Luga': 'Luga', 'Emajõgi': 'Emajõgi', 'Pärnu': 'Pärnu'}
RIV.pop('Bóbr')  # the Bóbr in Natural Earth is the Silesian Bober, not the Biebrza
rivers = {}
for fn in ['ne_10m_rivers_lake_centerlines.geojson', 'ne_10m_rivers_europe.geojson']:
    for f in json.load(open(SRC + '/' + fn))['features']:
        n = f['properties'].get('name')
        if n not in RIV or not f['geometry']: continue
        gm = shape(f['geometry']).intersection(CLIP)
        if gm.is_empty: continue
        rivers.setdefault(RIV[n], []).append(gm)
# Rivers Natural Earth does not have: hand-traced through towns on their banks (approximate).
HAND = {
    'Rawka': [(20.30, 51.62), (20.27, 51.75), (20.22, 51.90), (20.17, 52.02), (20.14, 52.10)],
    'Nida': [(20.10, 50.95), (20.38, 50.82), (20.55, 50.62), (20.62, 50.45), (20.72, 50.30)],
    'Biebrza': [(23.55, 53.55), (23.10, 53.65), (22.80, 53.58), (22.62, 53.47), (22.45, 53.30), (22.20, 53.20), (22.05, 53.17)],
    'Strypa': [(25.12, 49.82), (25.20, 49.62), (25.33, 49.42), (25.38, 49.22), (25.40, 49.06), (25.45, 48.92), (25.48, 48.84)],
    'Zbruch': [(26.10, 49.75), (26.12, 49.45), (26.15, 49.15), (26.22, 48.88), (26.35, 48.65), (26.40, 48.53)],
    'Zolota Lypa': [(24.85, 49.62), (24.93, 49.43), (24.98, 49.25), (25.05, 49.05), (25.10, 48.90)],
    'Stokhid': [(24.55, 51.0), (24.80, 51.18), (25.00, 51.40), (25.10, 51.62), (25.30, 51.85), (25.55, 51.95)],
    'Angerapp': [(22.05, 54.30), (21.98, 54.38), (21.88, 54.50), (21.85, 54.63)],
    'Aa (Lielupe)': [(24.18, 56.40), (23.95, 56.55), (23.72, 56.66), (23.70, 56.80), (23.82, 56.95), (23.95, 57.00)],
}
for n, pts in HAND.items():
    if len(pts) > 1: rivers.setdefault(n, []).append(LineString(pts))
riv_out = []
for n, gs in rivers.items():
    gm = unary_union(gs).simplify(TOL * 0.7)
    riv_out.append({'name': n, 'd': path_of(gm, False)})

lakes = []
FRONT_ZONE = box(18, 46, 31, 58.5)
for fn in ['ne_10m_lakes.geojson', 'ne_10m_lakes_europe.geojson']:
    for f in json.load(open(SRC + '/' + fn))['features']:
        nm = f['properties'].get('name') or ''
        if 'Reservoir' in nm: continue  # built after 1914
        gm = shape(f['geometry']).buffer(0)
        if not gm.intersects(CLIP): continue
        if gm.area < (0.0025 if gm.intersects(FRONT_ZONE) else 0.01): continue
        lakes.append(path_of(gm.intersection(CLIP).simplify(TOL * 0.6)))

# Modern borders, for comparison (optional layer)
mod = json.load(open(SRC + '/ne_50m_admin_0_boundary_lines_land.geojson'))['features']
modern = unary_union([shape(f['geometry']) for f in mod]).intersection(CLIP).simplify(TOL)

data = {
    'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1, 'width': W, 'height': round(H, 1),
    'units': units,
    'borders': borders,
    'frontier1914d': path_of(frontier, False),
    'rivers': riv_out,
    'lakes': [l for l in lakes if l],
    'modern': path_of(modern, False),
}
with open(OUT, 'w') as fh:
    fh.write('// Generated by tools/build_map.py. Borders on 1 August 1914 from CShapes 2.0 (Schvitz et al. 2022);\n')
    fh.write('// coastlines, rivers and lakes from Natural Earth (public domain). Mercator projection.\n')
    fh.write('window.EF_MAP = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('size', sum(len(u['d']) for u in units), 'rivers', len(riv_out), 'lakes', len(lakes), 'H', H)
