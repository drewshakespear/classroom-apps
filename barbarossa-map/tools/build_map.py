# Builds barbarossa-map/map-base.js: the base map for the Operation Barbarossa atlas.
# Only needed if you want to change the map. Not used by the website itself.
#
# Source: Natural Earth 1:10m (public domain, naturalearthdata.com), from
#   https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
#   ne_10m_admin_0_countries, ne_10m_admin_1_states_provinces, ne_10m_rivers_lake_centerlines, ne_10m_lakes
#
#   pip install shapely
#   python build_map.py <folder with the files above> ../map-base.js
#
# The borders of 22 June 1941 are rebuilt from modern countries and provinces plus hand-drawn
# polygons, so they are approximate (to a few kilometres). Reservoirs built after 1941 are left out.
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString, MultiLineString
import warnings
from shapely.ops import unary_union, transform
warnings.filterwarnings('ignore', category=DeprecationWarning)

NE, OUT = sys.argv[1], sys.argv[2]
a0 = json.load(open(NE + '/ne_10m_admin_0_countries.geojson'))['features']
a1 = json.load(open(NE + '/ne_10m_admin_1_states_provinces.geojson'))['features']

LON0, LON1, LAT0, LAT1 = 13.0, 52.0, 42.6, 70.4
W = 2000.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))
CLIP = box(LON0 - 1, LAT0 - 1, LON1 + 1, LAT1 + 1)

def C(*codes):
    gs = [shape(f['geometry']).buffer(0) for f in a0 if f['properties']['ADM0_A3'] in codes]
    found = {f['properties']['ADM0_A3'] for f in a0 if f['properties']['ADM0_A3'] in codes}
    if set(codes) - found: print('WARNING missing country', set(codes) - found)
    return unary_union(gs).intersection(CLIP).buffer(0)
def P(code, names):
    gs = [shape(f['geometry']).buffer(0) for f in a1
          if f['properties']['adm0_a3'] == code and (f['properties']['name'] or '') in names]
    missing = set(names) - {(f['properties']['name'] or '') for f in a1 if f['properties']['adm0_a3'] == code}
    if missing: print('WARNING missing admin-1', code, missing)
    return unary_union(gs).intersection(CLIP).buffer(0)
def ring(pts): return Polygon(pts).buffer(0)
def minus(g, *others): return g.difference(unary_union(others).buffer(0.001)).buffer(0)

# ---------------------------------------------------------------- pieces of the 1941 borders
kalin = P('RUS', ['Kaliningrad'])
memel = P('LTU', ['Klaipedos'])
# Poland east of the German-Soviet line of 1939 (Bialystok, Lomza, Przemysl east of the San): Soviet in June 1941
pl_soviet_mask = ring([(23.55, 54.3), (23.2, 54.15), (22.75, 54.0), (22.55, 53.8), (22.3, 53.6), (21.95, 53.42), (21.65, 53.2),
    (21.75, 52.98), (21.95, 52.85), (22.05, 52.7), (22.35, 52.55), (22.75, 52.4), (23.15, 52.3), (23.55, 52.1), (23.65, 51.65),
    (23.8, 51.2), (24.05, 50.75), (24.1, 50.5), (23.75, 50.38), (23.45, 50.3), (23.05, 50.22), (22.75, 50.05), (22.78, 49.8),
    (22.62, 49.55), (22.68, 49.3), (22.75, 49.0), (24.5, 48.8), (25.5, 52.0), (24.5, 54.6)])
pl_soviet = C('POL').intersection(pl_soviet_mask).buffer(0)
pl_soviet_n = pl_soviet.intersection(box(20, 51.6, 26, 55)).buffer(0)   # in the Byelorussian SSR
pl_soviet_s = pl_soviet.difference(pl_soviet_n).buffer(0)               # in the Ukrainian SSR
# Polish lands annexed to the Reich in 1939 (Warthegau, Danzig-West Prussia, East Upper Silesia, Zichenau, Suwalki) + pre-1939 German lands
pl_reich = unary_union([P('POL', ['West Pomeranian', 'Lubusz', 'Lower Silesian', 'Opole', 'Warmian-Masurian', 'Greater Poland',
    'Kuyavian-Pomeranian', 'Pomeranian', 'Silesian']), P('POL', ['Łódź']).intersection(box(14, 51.45, 19.8, 53)),
    P('POL', ['Masovian']).intersection(box(19, 52.62, 21.95, 54)), P('POL', ['Podlachian']).intersection(box(21.9, 53.85, 23.5, 54.5))])
pl_reich = minus(pl_reich, pl_soviet)
gg = minus(C('POL'), pl_reich, pl_soviet)       # General Government (German-occupied Poland)
# Romania's losses of 1940
transnistria = P('MDA', ['Transnistria', 'Stîngă Nistrului', 'Camenca'])
budjak = P('UKR', ['Odessa']).intersection(ring([(28.2, 45.1), (28.2, 46.75), (29.0, 46.6), (29.6, 46.5), (30.05, 46.42),
    (30.35, 46.12), (30.1, 45.6), (29.8, 45.1)]))
bukovina = P('UKR', ['Chernivtsi'])
bessarabia = unary_union([minus(C('MDA'), transnistria), bukovina, budjak]).buffer(0)
n_transylvania = P('ROU', ['Bihor', 'Salaj', 'Satu Mare', 'Maramures', 'Cluj', 'Bistrita-Nasaud', 'Mures', 'Harghita', 'Covasna'])
dobruja_s = P('BGR', ['Dobrich', 'Silistra'])
ruthenia = P('UKR', ['Transcarpathia'])
sk_south = C('SVK').intersection(ring([(17.2, 47.8), (17.8, 48.15), (18.3, 48.3), (19.0, 48.3), (19.8, 48.42), (20.5, 48.58),
    (21.2, 48.78), (21.7, 48.72), (22.3, 48.62), (22.3, 47.5), (17.2, 47.5)]))
# Finland's losses of March 1940 (Karelian Isthmus, Ladoga Karelia, Salla). Petsamo stayed Finnish until 1944.
fi_isthmus = C('RUS').intersection(ring([(27.5, 60.4), (29.97, 60.17), (30.25, 60.32), (30.55, 60.5), (31.0, 60.75),
    (31.6, 61.05), (32.05, 61.32), (31.7, 61.75), (31.2, 62.1), (30.7, 62.3), (29.0, 62.3), (27.5, 61.0)]))
fi_salla = C('RUS').intersection(ring([(28.6, 66.3), (29.9, 66.55), (30.1, 67.0), (29.8, 67.45), (28.6, 67.45)]))
fi_ceded = unary_union([fi_isthmus, fi_salla]).buffer(0)
fi_petsamo = C('RUS').intersection(ring([(28.3, 68.85), (28.9, 68.75), (29.6, 68.95), (30.6, 69.25), (31.0, 69.5),
    (31.9, 69.85), (32.2, 70.0), (32.2, 70.5), (28.3, 70.5)]))
crimea = P('RUS', ['Crimea', 'Sevastopol'])

baltic = minus(C('LTU', 'LVA', 'EST'), memel)
ukr41 = unary_union([minus(C('UKR'), ruthenia, bukovina, budjak), bukovina, budjak, pl_soviet_s]).buffer(0)
blr41 = unary_union([C('BLR'), pl_soviet_n]).buffer(0)
mda41 = minus(C('MDA'), budjak)
rus41 = minus(C('RUS'), kalin, fi_petsamo)       # includes Crimea (part of the Russian republic in 1941)
ussr = unary_union([rus41, ukr41, blr41, mda41, baltic, C('GEO', 'ARM', 'AZE', 'KAZ')]).buffer(0)
# lands the Soviet Union took in 1939-40 (eastern Poland, the Baltic states, Bessarabia & N. Bukovina, Finnish Karelia)
pl_east39 = unary_union([C('BLR').intersection(ring([(22, 56.6), (28.35, 56.2), (28.2, 55.75), (27.6, 55.15), (27.05, 54.4),
    (27.0, 53.9), (27.3, 53.3), (27.6, 52.5), (27.8, 51.4), (22, 51.4)])),
    P('UKR', ["L'viv", "Ternopil'", "Ivano-Frankivs'k", 'Volyn', 'Rivne']), pl_soviet])
annexed = unary_union([baltic, pl_east39, bessarabia, fi_ceded]).intersection(ussr).buffer(0)

U = []
def unit(uid, name, grp, geom): U.append((uid, name, grp, geom))
unit('reich', 'Greater German Reich', 'de', unary_union([C('DEU', 'AUT'), pl_reich, kalin, memel]))
unit('protectorate', 'Protectorate of Bohemia and Moravia (German)', 'de', C('CZE'))
unit('gg', 'General Government (German-occupied Poland)', 'de', gg)
unit('slovakia', 'Slovakia', 'ax', minus(C('SVK'), sk_south))
unit('hungary', 'Hungary', 'ax', unary_union([C('HUN'), sk_south, ruthenia, n_transylvania]))
unit('romania', 'Romania', 'ax', minus(C('ROU'), n_transylvania))
unit('bulgaria', 'Bulgaria', 'ax', C('BGR'))
unit('finland', 'Finland', 'fi', unary_union([C('FIN', 'ALD'), fi_petsamo]))
unit('norway', 'Norway (German-occupied)', 'de', C('NOR'))
unit('sweden', 'Sweden', 'ne', C('SWE'))
unit('denmark', 'Denmark (German-occupied)', 'de', C('DNK'))
unit('yugoslavia', 'Occupied Yugoslavia', 'de', C('SVN', 'HRV', 'BIH', 'SRB', 'MNE', 'MKD', 'KOS'))
unit('albania', 'Albania (Italian)', 'ax', C('ALB'))
unit('greece', 'Greece (occupied)', 'de', C('GRC'))
unit('italy', 'Italy', 'ax', C('ITA', 'SMR', 'VAT'))
unit('turkey', 'Turkey', 'ne', C('TUR', 'CYP', 'CYN'))
unit('iran', 'Iran', 'ne', C('IRN', 'IRQ', 'SYR'))
unit('ussr', 'Soviet Union', 'su', ussr)

def proj(lon, lat): return (math.radians(lon - LON0) * K, (YTOP - ym(lat)) * K)
def path(g, close=True):
    out = []
    def r(coords, closeit):
        pts = [(round(x * 10), round(y * 10)) for x, y in coords]
        dd = [pts[0]]
        for q in pts[1:]:
            if q != dd[-1]: dd.append(q)
        if len(dd) < (4 if closeit else 2): return
        s = 'M%g %g' % (dd[0][0] / 10, dd[0][1] / 10)
        px_, py_ = dd[0]; rel = []
        for x, y in dd[1:-1] if closeit else dd[1:]:
            rel.append('%g %g' % ((x - px_) / 10, (y - py_) / 10)); px_, py_ = x, y
        out.append(s + 'l' + ' '.join(rel).replace(' -', '-') + ('z' if closeit else ''))
    geoms = list(g.geoms) if hasattr(g, 'geoms') else [g]
    for p in geoms:
        if p.geom_type == 'Polygon':
            for rr in [p.exterior] + list(p.interiors): r(rr.coords, True)
        elif p.geom_type == 'LineString': r(p.coords, False)
        elif hasattr(p, 'geoms'):
            for q in p.geoms:
                if q.geom_type == 'Polygon':
                    for rr in [q.exterior] + list(q.interiors): r(rr.coords, True)
                elif q.geom_type == 'LineString': r(q.coords, False)
    return ''.join(out)
def screen(g, tol=0.5, minarea=1.5):
    g = g.buffer(0).intersection(CLIP)
    if g.is_empty: return None
    g = transform(lambda x, y, z=None: proj(x, y), g).simplify(tol, preserve_topology=True)
    if hasattr(g, 'geoms'):
        keep = [p for p in g.geoms if p.geom_type == 'Polygon' and p.area > minarea]
        g = MultiPolygon(keep) if keep else Polygon()
    return None if g.is_empty else g
def screen_line(g, tol=0.6):
    g = g.intersection(CLIP)
    if g.is_empty: return None
    return transform(lambda x, y, z=None: proj(x, y), g).simplify(tol)

units_out = []
for uid, name, grp, geom in U:
    g = screen(geom)
    if g is None: print('empty unit', uid); continue
    units_out.append({'id': uid, 'name': name, 'group': grp, 'd': path(g)})

# Soviet republics in 1941 (thin internal borders) and the lands annexed in 1939-40
ssr_out = []
for sid, name, geom in [('rsfsr', 'Russian SFSR', rus41), ('ukr', 'Ukrainian SSR', minus(ukr41, crimea)), ('blr', 'Byelorussian SSR', blr41),
                        ('mda', 'Moldavian SSR', mda41), ('ltu', 'Lithuanian SSR', minus(C('LTU'), memel)), ('lva', 'Latvian SSR', C('LVA')),
                        ('est', 'Estonian SSR', C('EST')), ('kfssr', 'Karelo-Finnish SSR', unary_union([P('RUS', ['Karelia']), fi_isthmus.intersection(box(29.5, 60.9, 33, 63))]))]:
    g = screen(geom.intersection(ussr), 0.8, 4)
    if g is not None: ssr_out.append({'id': sid, 'name': name, 'd': path(g)})
annexed_d = path(screen(annexed, 0.6, 3))

# Rivers (named) and lakes that existed in 1941
RIV = {'Dnipro': 'Dnieper', 'Dnepre': 'Dnieper', 'Daugava': 'W. Dvina', 'Don': 'Don', 'Volga': 'Volga', 'Neva': 'Neva', 'Volkhov': 'Volkhov',
       'Desna': 'Desna', 'Pripyat': 'Pripyat', 'Bug': 'Bug', 'Southern Bug': 'S. Bug', 'Dniester': 'Dniester', 'Prut': 'Prut',
       'Danube': 'Danube', 'Donau': 'Danube', 'Bratul Chillia': 'Danube', 'Bratul Sulina': 'Danube', 'Bratul Sfintu Gheorghe': 'Danube',
       'Svir': 'Svir', 'Oka': 'Oka', 'Neman': 'Neman', 'Donets': 'Donets', 'Vistula': 'Vistula', 'Velikaya': 'Velikaya',
       'Narva': 'Narva', 'Seym': 'Seym', 'Msta': 'Msta', 'Neris': 'Neris', 'Kuban': 'Kuban', 'Tisa': 'Tisza', 'Oder': 'Oder',
       'Vuoksi': 'Vuoksi', 'Kem': 'Kem', 'Tuloma': 'Tuloma', 'Mukhavyets': 'Mukhavets', 'Tvertsa': 'Tvertsa', 'Severnaya Dvina': 'N. Dvina',
       'Sava': 'Sava', 'Drau': 'Drava', 'Elbe': 'Elbe', 'Warta': 'Warta', 'Kemijoki': 'Kemijoki', 'Khopr': 'Khopyor', 'Sheksna': 'Sheksna',
       'Morava': 'Morava', 'Olt': 'Olt', 'Mures': 'Mures', 'Onega': 'Onega'}
rivers = {}
for f in json.load(open(NE + '/ne_10m_rivers_lake_centerlines.geojson'))['features']:
    n = f['properties'].get('name')
    if n not in RIV or not f['geometry']: continue
    g = shape(f['geometry']).intersection(CLIP)
    if not g.is_empty: rivers.setdefault(RIV[n], []).append(g)
# Hand-traced: rivers Natural Earth lacks (approximate, through towns on their banks)
HAND = {
    'Berezina': [(28.55, 54.55), (28.6, 54.25), (28.5, 54.0), (28.6, 53.6), (29.05, 53.3), (29.25, 53.1), (29.6, 52.6), (30.1, 52.3), (30.4, 52.1)],
    'Luga': [(30.3, 58.75), (29.85, 58.74), (29.45, 58.88), (29.1, 59.05), (28.75, 59.25), (28.6, 59.37), (28.35, 59.62)],
    'Lovat': [(30.55, 56.3), (30.85, 56.8), (31.1, 57.15), (31.2, 57.6), (31.35, 58.0), (31.55, 58.2)],
    'Mius': [(38.75, 48.05), (38.85, 47.75), (38.85, 47.45), (38.85, 47.25)],
    'Nara': [(37.05, 55.45), (36.75, 55.4), (36.5, 55.2)],
    'Ugra': [(34.2, 54.85), (34.8, 54.55), (35.5, 54.6), (36.2, 54.5)],
    'Mozhaysk Lama': [],
}
for n, pts in HAND.items():
    if len(pts) > 1: rivers.setdefault(n, []).append(LineString(pts))
riv_out = []
for n, gs in rivers.items():
    g = screen_line(unary_union(gs))
    if g is not None and not g.is_empty: riv_out.append({'name': n, 'd': path(g, False)})

lakes = []
for f in json.load(open(NE + '/ne_10m_lakes.geojson'))['features']:
    n = f['properties'].get('name') or ''
    if any(w in n for w in ['Reservoir', 'Kauno', 'Rybinsk']) and n not in ('Ivankovo Reservoir', 'Uglich Reservoir'): continue
    g = shape(f['geometry']).buffer(0)
    if not g.intersects(CLIP) or g.area < 0.004: continue
    s = screen(g, 0.5, 1)
    if s is not None: lakes.append({'name': n, 'd': path(s)})


# The Soviet Union's western border of June 1941 with Germany, the General Government, Hungary and Romania,
# as [lon, lat] points from the Baltic Sea to the Black Sea (the "front line" on the first day)
from shapely.ops import linemerge
axis_land = unary_union([u[3] for u in U if u[0] in ('reich', 'gg', 'hungary', 'romania', 'slovakia')]).buffer(0.03)
b = ussr.boundary.intersection(axis_land)
b = linemerge(b) if b.geom_type == 'MultiLineString' else b
parts = [g for g in (list(b.geoms) if hasattr(b, 'geoms') else [b]) if g.length > 0.05]
# chain the pieces from north to south (they meet, or nearly meet, at the corners where three countries meet)
cur = max(parts, key=lambda g: max(g.coords[0][1], g.coords[-1][1]))
parts.remove(cur)
chain = list(cur.coords) if cur.coords[0][1] > cur.coords[-1][1] else list(cur.coords)[::-1]
while parts:
    end = chain[-1]
    def dist(pt): return math.hypot(pt[0] - end[0], pt[1] - end[1])
    nxt = min(parts, key=lambda g: min(dist(g.coords[0]), dist(g.coords[-1])))
    parts.remove(nxt)
    cs = list(nxt.coords)
    if dist(cs[-1]) < dist(cs[0]): cs = cs[::-1]
    chain += cs
line = LineString(chain).simplify(0.02)
bpts = [[round(x, 3), round(y, 3)] for x, y in line.coords]
print('border ', 'start', bpts[0], 'end', bpts[-1], 'n', len(bpts))

data = {'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1, 'width': W, 'height': round(H, 1),
        'units': units_out, 'border': bpts, 'ssr': ssr_out, 'annexed': annexed_d, 'rivers': riv_out, 'lakes': lakes}
js = ('// Generated by tools/build_map.py from Natural Earth data (public domain, naturalearthdata.com).\n'
      '// Mercator projection. Borders as on 22 June 1941 (approximate).\n'
      'window.BB_MAP = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
open(OUT, 'w', encoding='utf-8').write(js)
print('W', W, 'H', round(H, 1), 'bytes', len(js.encode()), 'units', [u['id'] for u in units_out], 'rivers', sorted(r['name'] for r in riv_out), 'lakes', len(lakes))
