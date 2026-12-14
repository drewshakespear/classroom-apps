# Builds korean-war-map/map-base.js: the base map for the Korean War atlas.
# Only needed if you want to change the map. Not used by the website itself.
#
# Source: Natural Earth (public domain, naturalearthdata.com), from
#   https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
#   ne_10m_admin_0_countries, ne_10m_rivers_lake_centerlines, ne_10m_lakes
#
#   pip install shapely
#   python build_map.py <folder with the files above> ../map-base.js
#
# The land borders of Korea, China and the Soviet Union did not change between 1945 and 1953,
# so modern coastlines and international borders are used. The things that DID change are drawn
# from this data in app.js: Manchukuo and the Kwantung Leased Territory (Japanese until August 1945)
# are cut out of China here; the 38th parallel, the front lines and the armistice line are drawn by
# the app. North and South Korea are one landmass here; "dmz" is the 1953 Military Demarcation Line
# (the land border between the two Koreas today).
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString, MultiLineString
from shapely.ops import unary_union, linemerge

SRC, OUT = sys.argv[1], sys.argv[2]
LON0, LON1, LAT0, LAT1 = 118.5, 133.0, 32.6, 44.6
W = 2000.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))
def px(lon, lat): return (math.radians(lon - LON0) * K, (YTOP - ym(lat)) * K)
CLIP = box(LON0 - 1, LAT0 - 1, LON1 + 1, LAT1 + 1)
TOL = 0.005

def path_of(geom, close=True):
    def ring(coords, closeit):
        s, lx, ly = [], None, None
        for lon, lat in coords:
            x, y = px(lon, lat)
            x, y = round(x, 1), round(y, 1)
            if (x, y) == (lx, ly): continue
            s.append(('M' if not s else 'L') + f'{x:g} {y:g}')
            lx, ly = x, y
        if len(s) < 2: return ''
        return ''.join(s) + ('Z' if closeit else '')
    if geom.is_empty: return ''
    if isinstance(geom, LineString): return ring(geom.coords, False)
    if isinstance(geom, MultiLineString): return ''.join(ring(g.coords, False) for g in geom.geoms)
    polys = [geom] if isinstance(geom, Polygon) else [g for g in getattr(geom, 'geoms', []) if isinstance(g, Polygon)]
    out = []
    for p in polys:
        out.append(ring(p.exterior.coords, True))
        for r in p.interiors: out.append(ring(r.coords, True))
    return ''.join(o for o in out if o)

feats = json.load(open(SRC + '/ne_10m_admin_0_countries.geojson'))['features']
def C(*codes): return unary_union([shape(f['geometry']).buffer(0) for f in feats if f['properties']['ADM0_A3'] in codes]).intersection(CLIP).buffer(0)
def tidy(g, minarea=0.0006):
    g = g.simplify(TOL, preserve_topology=True)
    if isinstance(g, MultiPolygon): g = MultiPolygon([q for q in g.geoms if q.area > minarea])
    return g

chn = C('CHN')
# Manchukuo (Japanese puppet state 1932-1945): China north-east of the Great Wall (approximate in the far west of the map)
manch_box = Polygon([(118, 40.6), (119.2, 40.2), (119.85, 39.95), (121.2, 38.5), (124.5, 38.5), (135, 41), (135, 46), (118, 46)])
kwantung_box = Polygon([(120.8, 38.5), (122.6, 38.5), (122.6, 39.15), (121.85, 39.5), (120.8, 39.5)])
kwantung = chn.intersection(kwantung_box).buffer(0)
manch = chn.intersection(manch_box).difference(kwantung_box).buffer(0)
china = chn.difference(manch_box).difference(kwantung_box).buffer(0)
kor, prk = C('KOR'), C('PRK')
korea = unary_union([kor.buffer(0.003), prk.buffer(0.003)]).buffer(-0.003)
units = [
    ('china', 'China (south of the Great Wall)', china),
    ('manchuria', 'Manchuria (north-east China)', manch),
    ('kwantung', 'Kwantung Leased Territory (Port Arthur and Dairen)', kwantung),
    ('ussr', 'Soviet Union', C('RUS')),
    ('japan', 'Japan', C('JPN')),
    ('korea', 'Korea', korea),
]
out_units = [{'id': i, 'name': n, 'd': path_of(tidy(g))} for i, n, g in units]

# Military Demarcation Line, 1953 = today's land border between North and South Korea
kb = max((kor.geoms if isinstance(kor, MultiPolygon) else [kor]), key=lambda p: p.area).exterior
dmz = kb.intersection(prk.buffer(0.02))
dmz = linemerge(dmz) if not isinstance(dmz, LineString) else dmz
parts = list(dmz.geoms) if hasattr(dmz, 'geoms') else [dmz]
dl = max(parts, key=lambda p: p.length).simplify(0.006)
dpts = [[round(a, 3), round(b, 3)] for a, b in dl.coords]
if dpts[0][0] > dpts[-1][0]: dpts = dpts[::-1]

# Rivers: Natural Earth, plus rivers it lacks, hand-traced through towns on their banks (approximate)
RIV = {'Yalu': 'Yalu', 'Tumen': 'Tumen', 'Han': 'Han', 'Namhan': 'Han', 'Nakdong': 'Naktong', 'Liao': 'Liao', 'Daling': 'Daling'}
rivers = {}
for f in json.load(open(SRC + '/ne_10m_rivers_lake_centerlines.geojson'))['features']:
    n = f['properties'].get('name')
    if n not in RIV or not f['geometry']: continue
    g = shape(f['geometry']).intersection(CLIP)
    if not g.is_empty: rivers.setdefault(RIV[n], []).append(g)
HAND = {
    'Taedong': [(127.0, 40.0), (126.7, 39.8), (126.35, 39.62), (126.1, 39.4), (125.95, 39.2), (125.82, 39.08), (125.75, 39.02),
                (125.62, 38.92), (125.47, 38.8), (125.33, 38.72), (125.15, 38.69)],
    "Ch'ongch'on": [(126.9, 40.55), (126.62, 40.27), (126.32, 39.97), (126.08, 39.77), (125.95, 39.64), (125.8, 39.6), (125.66, 39.6),
                    (125.55, 39.59), (125.42, 39.55)],
    'Imjin': [(127.32, 38.9), (127.25, 38.55), (127.13, 38.27), (127.07, 38.1), (126.95, 37.98), (126.85, 37.9), (126.76, 37.8), (126.68, 37.76)],
    'Pukhan': [(127.95, 38.65), (127.82, 38.35), (127.75, 38.12), (127.73, 37.9), (127.6, 37.85), (127.5, 37.8), (127.4, 37.66), (127.32, 37.54)],
    'Soyang': [(128.42, 38.2), (128.17, 38.07), (128.0, 37.98), (127.85, 37.95), (127.74, 37.9)],
    'Kum': [(127.5, 35.75), (127.65, 36.0), (127.6, 36.3), (127.5, 36.45), (127.35, 36.5), (127.12, 36.47), (126.95, 36.3), (126.85, 36.15),
            (126.7, 36.02), (126.55, 36.0)],
    'Naktong (upper)': [],
}
for n, pts in HAND.items():
    if len(pts) > 1: rivers.setdefault(n, []).append(LineString(pts))
riv_out = [{'name': n, 'd': path_of(unary_union(gs).simplify(TOL * 0.7), False)} for n, gs in rivers.items()]

lakes = []
for f in json.load(open(SRC + '/ne_10m_lakes.geojson'))['features']:
    g = shape(f['geometry']).buffer(0)
    if g.intersects(box(119, 33, 133, 44)) and g.area > 0.005: lakes.append(path_of(g.intersection(CLIP).simplify(TOL)))
# Chosin (Changjin) Reservoir, approximate outline
lakes.append(path_of(Polygon([(127.22, 40.36), (127.27, 40.375), (127.3, 40.44), (127.33, 40.51), (127.31, 40.6), (127.26, 40.58),
                              (127.24, 40.52), (127.19, 40.5), (127.14, 40.47), (127.18, 40.44), (127.2, 40.4)])))

data = {'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1, 'width': W, 'height': round(H, 1),
        'units': out_units, 'dmz': dpts, 'rivers': riv_out, 'lakes': [l for l in lakes if l]}
with open(OUT, 'w') as fh:
    fh.write('// Generated by tools/build_map.py from Natural Earth data (public domain, naturalearthdata.com).\n')
    fh.write('// Mercator projection. Korea is one landmass; "dmz" is the 1953 Military Demarcation Line as [lon, lat] points.\n')
    fh.write('window.KW_MAP = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('H', H, {u['id']: len(u['d']) for u in out_units}, 'dmz pts', len(dpts), dpts[0], dpts[-1], 'rivers', [r['name'] for r in riv_out])
