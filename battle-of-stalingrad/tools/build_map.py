# Builds battle-of-stalingrad/map.js, relief.webp and relief-city.webp.
# Only needed to change the base map; the website does not use this file.
#   Sources (both open):
#     - Rivers, railways, streets and factory grounds: Overture Maps (from OpenStreetMap, ODbL), https://overturemaps.org
#     - Terrain: Terrain Tiles on AWS (terrarium format, zoom 9 and 13), https://registry.opendata.aws/terrain-tiles/
#   pip install pyarrow shapely numpy pillow
#   python build_map.py <work folder for downloads> <output folder>
# The map is turned back to 1942 as far as possible: the Tsimlyansk Reservoir (1952), the Volga–Don Canal (1952) and the
# Volgograd Reservoir (1961) are left out, and the old river courses are drawn in their place (approximate).
import json, math, os, pickle, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from shapely import wkb
from shapely.geometry import LineString, Polygon, box
from shapely.ops import linemerge, unary_union

WORK, OUT = sys.argv[1:3]
RELEASE = 'overturemaps-us-west-2/release/2026-12-16.0/'
# WORK/ne50.json: Natural Earth 1:50m land (public domain), used only for the small Europe map on the Context tab
LON0, LON1, LAT0, LAT1 = 41.0, 45.7, 47.3, 50.05
KY = 5560.0                                                     # 1 map unit is about 20 m
KX = KY * 111.41 * math.cos(math.radians(48.7)) / 111.2
W, H = (LON1 - LON0) * KX, (LAT1 - LAT0) * KY
CITY = (44.33, 48.56, 44.72, 48.90)
proj = lambda p: (round((p[0] - LON0) * KX, 1), round((LAT1 - p[1]) * KY, 1))


def overture(name, theme, typ, b, subtype=None):
    path = os.path.join(WORK, name + '.pkl')
    if not os.path.exists(path):
        import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
        d = ds.dataset(RELEASE + f'theme={theme}/type={typ}/', filesystem=fs.S3FileSystem(anonymous=True, region='us-west-2'), format='parquet')
        f = (pc.field('bbox', 'xmin') < b[2]) & (pc.field('bbox', 'xmax') > b[0]) & (pc.field('bbox', 'ymin') < b[3]) & (pc.field('bbox', 'ymax') > b[1])
        if subtype: f = f & pc.field('subtype').isin(subtype)
        cols = [c for c in ('geometry', 'subtype', 'class', 'names') if c in d.schema.names]
        pickle.dump(d.to_table(filter=f, columns=cols).to_pylist(), open(path, 'wb'))
    return [((x['names'] or {}).get('primary'), x['subtype'], x['class'], wkb.loads(x['geometry'])) for x in pickle.load(open(path, 'rb'))]


reg = overture('water_reg', 'base', 'water', (LON0, LAT0, LON1, LAT1), ['river', 'lake', 'reservoir', 'canal'])
cityw = overture('water_city', 'base', 'water', (44.2, 48.45, 44.85, 48.95))
regrail = overture('regrail', 'transportation', 'segment', (LON0, LAT0, LON1, LAT1), ['rail'])
rail = overture('rail', 'transportation', 'segment', (44.25, 48.5, 44.75, 48.9), ['rail'])
road = overture('road', 'transportation', 'segment', (44.40, 48.62, 44.70, 48.88), ['road'])
use = overture('lu', 'base', 'land_use', (44.25, 48.5, 44.75, 48.9))
frame = box(LON0, LAT0, LON1, LAT1)
isl, isp = (lambda g: 'Line' in g.geom_type), (lambda g: 'Poly' in g.geom_type)
parts = lambda g: list(getattr(g, 'geoms', [g]))
P_ = lambda g, tol, amin=0: [[proj(c) for c in p.simplify(tol).exterior.coords[:-1]] for p in parts(g) if p.geom_type == 'Polygon' and p.area > amin]
rings = lambda g, tol, amin: [[proj(c) for c in Polygon(r).simplify(tol).exterior.coords[:-1]] for p in parts(g) if p.geom_type == 'Polygon'
                              for r in [p.exterior, *p.interiors] if Polygon(r).area > amin]
L_ = lambda g, tol, lmin=0: [[proj(c) for c in p.simplify(tol).coords] for p in parts(g) if p.geom_type == 'LineString' and p.length > lmin]
def merged(gs):
    u = unary_union(gs) if gs else LineString()
    return linemerge(u) if u.geom_type == 'MultiLineString' else u

# ---- the Volga: real banks below the modern dam; above it, a strip along the high right bank (the old bed)
modern = unary_union([g for n, s, c, g in reg if n == 'Волга' and isp(g)])
west, east = [], []
for i in range(0, 26):
    y = 48.822 + i * .05
    c = modern.intersection(LineString([(44, y), (46, y)]))
    if c.is_empty: continue
    x = c.bounds[0]
    west.append((x, y)); east.append((x + .021 + max(0, 2 - i) * .012, y))
sm = lambda p: [((p[max(0, i - 1)][0] + 2 * p[i][0] + p[min(len(p) - 1, i + 1)][0]) / 4, p[i][1]) for i in range(len(p))]
old = Polygon(sm(west) + sm(east)[::-1]).buffer(0)
below = unary_union([g for n, s, c, g in cityw + reg if isp(g) and n in ('Волга', 'Ахтуба', 'Воложка Денежная', None) and c == 'river'])
below = below.intersection(box(44.35, LAT0, LON1, 48.823))
canal = unary_union([g for n, s, c, g in cityw + reg if isp(g) and n and ('Дон' in n or 'подходной' in n)])
volga = unary_union([below.difference(canal.buffer(.0005)), old]).buffer(.0002).buffer(-.0002)
volga = volga.difference(box(44.70, 48.79, 44.9, 48.823).difference(old))      # harbor basins of the dam
don = merged([g for n, s, c, g in reg if n == 'Дон' and isl(g)]
             + [LineString(p) for p in ([(43.316, 49.395), (43.318, 49.405)], [(43.36, 49.487), (43.42, 49.505), (43.482, 49.49)], [(43.616, 49.463), (43.69, 49.401)])]).intersection(frame)
small = {}
for n in ('Чир', 'Аксай Есауловский', 'Мышкова', 'Иловля', 'Карповка', 'Россошка', 'Хопёр', 'Медведица', 'Цимла', 'Сал', 'Аксай Курмоярский', 'Червленая', 'Лиска', 'Куртлак', 'Царица', 'Ерзовка'):
    g = merged([g for m, s, c, g in reg + cityw if m == n and isl(g)])
    if n == 'Царица': g = LineString([(44.393, 48.719), (44.431, 48.720), (44.462, 48.7155), (44.490, 48.708), (44.503, 48.7035), (44.516, 48.6985)])
    if not g.is_empty: small[n] = L_(g.intersection(frame), .003, .02)
lakes = unary_union([g for n, s, c, g in reg if s == 'lake' and isp(g) and g.area > 2e-4 and 44.4 < g.centroid.x < 45.3 and g.centroid.y < 48.35])
streams = merged([g for n, s, c, g in cityw if isl(g) and s in ('stream', 'river') and n not in ('Волга', 'Ахтуба') and 'Дон' not in (n or '')]).intersection(box(44.36, 48.60, 44.70, 48.88))
streams = streams.difference(box(44.545, 48.60, 44.70, 48.79)).difference(volga)

# ---- city: rail, streets inside the built-up area of 1942 (outline drawn by hand), factories
built = [[(44.622, 48.846), (44.652, 48.846), (44.655, 48.828), (44.632, 48.806), (44.612, 48.795), (44.600, 48.777), (44.585, 48.760), (44.565, 48.744), (44.553, 48.731), (44.545, 48.720),
          (44.532, 48.711), (44.517, 48.700), (44.500, 48.689), (44.484, 48.676), (44.468, 48.660), (44.459, 48.645), (44.449, 48.645), (44.450, 48.664), (44.455, 48.676), (44.462, 48.688),
          (44.470, 48.697), (44.478, 48.706), (44.490, 48.714), (44.500, 48.724), (44.512, 48.733), (44.525, 48.745), (44.535, 48.757), (44.548, 48.770), (44.560, 48.785), (44.578, 48.797), (44.592, 48.808), (44.604, 48.818), (44.612, 48.832)]]
town = unary_union([Polygon(p) for p in built]).difference(volga)
rl = merged([g for n, s, c, g in rail if c == 'standard_gauge' and isl(g)])
rl = unary_union([p for p in parts(rl) if p.length > .008]).difference(box(44.66, 48.79, 44.8, 48.9))
rl = rl.difference(box(44.648, 48.80, 44.8, 48.9))
# (leaves out the post-war Volgodonsk line; short links join pieces that the map data splits at stations and bridges)
LINKS = [[(41.11, 48.18), (41.29, 48.19)], [(41.47, 48.24), (41.60, 48.31)], [(41.81, 48.35), (41.97, 48.39)], [(43.15, 48.48), (43.18, 48.48)], [(43.33, 48.46), (43.42, 48.47), (43.50, 48.50)],
         [(43.71, 48.63), (43.82, 48.67), (43.92, 48.68)], [(44.05, 48.68), (44.07, 48.68)], [(44.24, 48.67), (44.27, 48.672)], [(44.21, 48.95), (44.25, 48.90)], [(43.86, 48.02), (43.87, 48.03)],
         [(44.27, 48.28), (44.29, 48.30)], [(44.38, 48.42), (44.42, 48.45)], [(43.71, 49.71), (43.65, 49.77)], [(43.89, 49.39), (43.87, 49.49)], [(44.00, 49.32), (44.03, 49.32), (44.01, 49.27)],
         [(42.21, 48.43), (42.23, 48.42)], [(42.50, 48.54), (42.52, 48.55)], [(42.83, 48.61), (42.85, 48.61)]]
rr = merged([g for n, s, c, g in regrail if c == 'standard_gauge' and isl(g)] + [LineString(l) for l in LINKS]).difference(unary_union([box(44.25, 48.5, 44.75, 48.9), box(41, 47, 42.99, 48.12), box(41.84, 48, 41.96, 48.34), box(44.8, 48.5, 45.7, 48.8)]))
major = merged([g for n, s, c, g in road if c in ('primary', 'secondary', 'trunk') and isl(g)]).intersection(town)
minor = merged([g for n, s, c, g in road if c in ('tertiary', 'residential', 'unclassified') and isl(g)]).intersection(town)
find = lambda t: max((g for n, s, c, g in use if n and t in n and isp(g)), key=lambda g: g.area)
fact = {'redoctober': find('Красный Октябрь'), 'barrikady': find('Титан-Баррикады'), 'elevator': find('Волгоградский элеватор'),
        'tractor': Polygon([(44.5988, 48.7908), (44.6010, 48.8035), (44.6085, 48.8065), (44.6150, 48.8035), (44.6120, 48.7965), (44.6060, 48.7900)]),
        'lazur': Polygon([(44.5450, 48.7365), (44.5500, 48.7405), (44.5545, 48.7385), (44.5500, 48.7340)])}

from shapely.geometry import shape
eur = unary_union([shape(f['geometry']).buffer(0).intersection(box(8, 38, 54, 62)) for f in json.load(open(os.path.join(WORK, 'ne50.json')))['features']])
euro = [[[round(a, 2), round(b, 2)] for a, b in Polygon(r).simplify(.07).exterior.coords[:-1]] for p in parts(eur) for r in [p.exterior, *p.interiors] if Polygon(r).area > .25]
d = {'lon0': LON0, 'lat1': LAT1, 'kx': round(KX, 3), 'ky': KY, 'width': round(W, 1), 'height': round(H, 1), 'unitMeters': 20.0, 'city': CITY,
     'volga': rings(volga, .00025, 3e-6), 'don': L_(don, .002, .05), 'rivers': sum(small.values(), []), 'lakes': P_(lakes, .001),
     'streams': L_(streams, .0004, .004), 'town': P_(town, .0003), 'rail': L_(rl, .0004, .004), 'railRegion': L_(rr, .003, .12), 'major': L_(major, .0002, .001), 'minor': L_(minor, .0002, .0012),
     'europe': euro, 'factories': {k: P_(g, .0002)[0] for k, g in fact.items()}}
with open(os.path.join(OUT, 'map.js'), 'w') as f:
    f.write('// Base map of Stalingrad and the Don–Volga region, built by tools/build_map.py. Units: 1 = about 20 m.\n'
            '// Map data © OpenStreetMap contributors, Overture Maps Foundation (ODbL).\nwindow.STALINGRAD_MAP = {\n')
    for k, v in d.items(): f.write(f'  {k}: ' + json.dumps(v, separators=(',', ':')) + ',\n')
    f.write('};\n')
print('map.js', os.path.getsize(os.path.join(OUT, 'map.js')) // 1024, 'KB', {k: sum(map(len, v)) for k, v in d.items() if isinstance(v, list) and v and isinstance(v[0], list)})


def load(z, b):
    folder, n = os.path.join(WORK, f't{z}'), 2 ** z
    os.makedirs(folder, exist_ok=True)
    tx, ty = (lambda l: int((l + 180) / 360 * n)), (lambda p: int((1 - math.asinh(math.tan(math.radians(p))) / math.pi) / 2 * n))
    x0, x1, y0, y1 = tx(b[0]), tx(b[2]), ty(b[3]), ty(b[1])
    dem = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    def one(t):
        x, y = t; p = f'{folder}/{x}_{y}.png'
        if not os.path.exists(p): urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', p)
        a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
        dem[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    list(ThreadPoolExecutor(8).map(one, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]))
    return dem, x0, y0, n * 256


def relief(z, b, step, exag, name, fade=0):
    dem, x0, y0, N = load(z, b)
    w, h = int((b[2] - b[0]) * KX * 20 / step), int((b[3] - b[1]) * KY * 20 / step)
    lon = b[0] + (np.arange(w) + .5) / w * (b[2] - b[0])
    lat = b[3] - (np.arange(h) + .5) / h * (b[3] - b[1])
    X = (lon + 180) / 360 * N - x0 * 256 - .5
    Y = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * N - y0 * 256 - .5
    xi, yi = np.floor(X).astype(int), np.floor(Y).astype(int)
    fx, fy = (X - xi)[None, :], (Y - yi)[:, None]
    g = lambda j, i: dem[np.clip(j, 0, dem.shape[0] - 1)][:, np.clip(i, 0, dem.shape[1] - 1)]
    e = (g(yi, xi) * (1 - fx) + g(yi, xi + 1) * fx) * (1 - fy) + (g(yi + 1, xi) * (1 - fx) + g(yi + 1, xi + 1) * fx) * fy
    dy, dx = np.gradient(e * exag, step)
    n = np.sqrt(dx * dx + dy * dy + 1)
    az, alt = math.radians(315), math.radians(45)               # light from the northwest
    lx, ly, lz = math.sin(az) * math.cos(alt), -math.cos(az) * math.cos(alt), math.sin(alt)
    s = (-dx * lx - dy * ly + lz) / n - lz                      # 0 on flat ground, + lit, - shaded
    alpha = np.where(s < 0, np.clip(-s * 1.05, 0, .55), np.clip(s * 1.1, 0, .45))
    if fade:                                                    # soft edges, so the detailed picture blends into the regional one
        edge = lambda k: np.clip(np.minimum(np.arange(k), np.arange(k)[::-1]) / fade, 0, 1)
        alpha = alpha * edge(h)[:, None] * edge(w)[None, :]
    v = np.where(s < 0, 30, 255).astype(np.uint8)
    img = np.dstack([v, v, v, (np.round(alpha * 30) / 30 * 255).astype(np.uint8)])
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name), 'WEBP', quality=50, alpha_quality=50, method=6)
    print(name, w, h, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')


relief(9, (LON0, LAT0, LON1, LAT1), 300, 7, 'relief.webp')
relief(13, CITY, 28, 3.2, 'relief-city.webp', 160)
