# Builds battle-of-berlin/map.js, relief.webp, relief-oder.webp and forest.webp.
# Only needed to change the base map; the website does not use this file.
#   Sources (all open):
#     - Rivers, roads, railways, streets, parks, borders: Overture Maps (from OpenStreetMap, ODbL), https://overturemaps.org
#     - Forest and built-up areas: Overture Maps land_cover (from ESA WorldCover, CC BY 4.0)
#     - Terrain: Terrain Tiles on AWS (terrarium format, zoom 9 and 11), https://registry.opendata.aws/terrain-tiles/
#     - WORK/ne50.json: Natural Earth 1:50m land (public domain), only for the small Europe map on the Context tab
#   pip install pyarrow shapely numpy pillow
#   python build_map.py <work folder for downloads> <output folder>
# Roads are today's main roads without the motorways. City streets are today's streets; most of Berlin's street plan is older than 1945.
import json, math, os, pickle, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from shapely import wkb
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import linemerge, unary_union

WORK, OUT = sys.argv[1:3]
RELEASE = 'overturemaps-us-west-2/release/2026-12-16.0/'
LON0, LON1, LAT0, LAT1 = 11.0, 15.6, 50.95, 53.75
KY = 5560.0                                                     # 1 map unit is about 20 m
KX = KY * 111.41 * math.cos(math.radians(52.3)) / 111.2
W, H = (LON1 - LON0) * KX, (LAT1 - LAT0) * KY
ODER = (12.85, 52.22, 14.85, 52.88)                             # Berlin to the Oder, with sharper hills
CITY = (13.05, 52.34, 13.78, 52.68)
INNER = (13.175, 52.462, 13.50, 52.565)                         # small streets only here
REG = (10.9, 50.9, 15.7, 54.0)
proj = lambda p: (round((p[0] - LON0) * KX, 1), round((LAT1 - p[1]) * KY, 1))


def overture(name, theme, typ, b, subtype=None, cls=None):
    path = os.path.join(WORK, name + '.pkl')
    if not os.path.exists(path):
        import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
        d = ds.dataset(RELEASE + f'theme={theme}/type={typ}/', filesystem=fs.S3FileSystem(anonymous=True, region='us-west-2'), format='parquet')
        f = (pc.field('bbox', 'xmin') < b[2]) & (pc.field('bbox', 'xmax') > b[0]) & (pc.field('bbox', 'ymin') < b[3]) & (pc.field('bbox', 'ymax') > b[1])
        if subtype: f = f & pc.field('subtype').isin(subtype)
        if cls: f = f & pc.field('class').isin(cls)
        cols = [c for c in ('geometry', 'subtype', 'class', 'names') if c in d.schema.names]
        pickle.dump(d.to_table(filter=f, columns=cols).to_pylist(), open(path, 'wb'))
    return [((x.get('names') or {}).get('primary'), x['subtype'], x.get('class'), wkb.loads(x['geometry'])) for x in pickle.load(open(path, 'rb'))]


water = overture('water_reg2', 'base', 'water', REG, None, ['river', 'canal', 'lake', 'reservoir', 'ocean', 'lagoon', 'water'])
water_city = overture('water_city', 'base', 'water', (13.0, 52.30, 13.85, 52.72))
road = overture('road_reg2', 'transportation', 'segment', REG, ['road'], ['primary', 'trunk'])
street = overture('road_city', 'transportation', 'segment', CITY, ['road'])
rail = overture('rail_reg', 'transportation', 'segment', REG, ['rail'])
use = overture('use_city', 'base', 'land_use', (13.0, 52.30, 13.85, 52.72))
border = overture('div', 'divisions', 'division_boundary', REG, ['country'])
berlin = [g for n, s, c, g in overture('berlin', 'divisions', 'division_area', CITY, ['region']) if n == 'Berlin' and 'Poly' in g.geom_type]
cover = overture('cover_reg', 'base', 'land_cover', REG, ['forest'])
urban = overture('cover_city', 'base', 'land_cover', (13.0, 52.30, 13.85, 52.72), ['forest', 'urban'])
frame, cbox, ibox = box(LON0, LAT0, LON1, LAT1), box(*CITY), box(*INNER)
isl, isp = (lambda g: 'Line' in g.geom_type), (lambda g: 'Poly' in g.geom_type)
parts = lambda g: [q for p in getattr(g, 'geoms', [g]) for q in (getattr(p, 'geoms', [p]))]
rings = lambda g, tol, amin: [[proj(c) for c in Polygon(r).simplify(tol).exterior.coords[:-1]] for p in parts(g) if p.geom_type == 'Polygon'
                              for r in [p.exterior, *p.interiors] if Polygon(r).area > amin]
L_ = lambda g, tol, lmin=0: [[proj(c) for c in p.simplify(tol).coords] for p in parts(g) if p.geom_type == 'LineString' and p.length > lmin]
def merged(gs):
    gs = [p for g in gs for p in parts(g) if p.geom_type == 'LineString']
    u = unary_union(gs) if gs else LineString()
    return linemerge(u) if u.geom_type == 'MultiLineString' else u

RIVERS = {
    'big': ['Elbe', 'Oder/Odra', 'Odra', 'Odra/Oder', 'Odra Zachodnia', 'Oder', 'Westoder/Odra Zachodnia', 'Odra Zachodnia/Westoder'],
    'mid': ['Spree', 'Havel', 'Lausitzer Neiße / Nysa Łużycka', 'Nysa Łużycka', 'Schwarze Elster', 'Saale', 'Mulde', 'Vereinigte Mulde', 'Freiberger Mulde', 'Warta', 'Dahme', 'Randow', 'Uecker', 'Oder-Spree-Kanal', 'Oder-Havel-Kanal', 'Finowkanal',
            'Teltowkanal', 'Landwehrkanal', 'Berlin-Spandauer Schifffahrtskanal', 'Nuthe', 'Müggelspree', 'Treptower Spree', 'Alte Oder', 'Elde', 'Müritz-Elde-Wasserstraße', 'Peene', 'Bóbr', 'Kwisa', 'Dosse', 'Plane', 'Ihna', 'Ina', 'Aland', 'Bode', 'Weiße Elster'],
}
ok = lambda s: s in ('river', 'canal')
print({n: round(sum(g.length for m, s, c, g in water if m == n and isl(g)), 2) for k in RIVERS for n in RIVERS[k]})
riv = {k: merged([g for n, s, c, g in water if n in v and isl(g) and ok(s)]).intersection(frame) for k, v in RIVERS.items()}
wide = unary_union([g.buffer(0) for n, s, c, g in water if isp(g) and g.area > 7e-5 and c in ('ocean', 'lake', 'river', 'lagoon', 'water')]).intersection(frame).buffer(.0002)
cw = unary_union([g.buffer(0) for n, s, c, g in water_city if isp(g) and s in ('river', 'canal', 'lake', 'water') and g.area > 1.5e-6]).intersection(cbox)
main = merged([g for n, s, c, g in road if isl(g)]).intersection(frame.difference(cbox))
major = merged([g for n, s, c, g in street if c in ('primary', 'trunk', 'secondary') and isl(g)]).intersection(cbox)
minor = merged([g for n, s, c, g in street if c in ('tertiary', 'residential', 'unclassified', 'pedestrian') and isl(g)]).intersection(ibox)
rl = merged([g for n, s, c, g in rail if c == 'standard_gauge' and isl(g) and not cbox.contains(g)]).intersection(frame)
# the S-Bahn ring, drawn as a smooth line through its stations, clockwise from Westkreuz
RING = [(13.2835, 52.5012), (13.2837, 52.5077), (13.2840, 52.5183), (13.2995, 52.5305), (13.3286, 52.5344), (13.3437, 52.5363), (13.3662, 52.5427), (13.3885, 52.5486), (13.4150, 52.5493),
        (13.4274, 52.5448), (13.4393, 52.5402), (13.4550, 52.5290), (13.4649, 52.5238), (13.4754, 52.5137), (13.4691, 52.5030), (13.4617, 52.4933), (13.4556, 52.4729), (13.4422, 52.4694),
        (13.4317, 52.4676), (13.3857, 52.4707), (13.3655, 52.4755), (13.3522, 52.4795), (13.3432, 52.4785), (13.3290, 52.4773), (13.3122, 52.4796), (13.3003, 52.4885), (13.2905, 52.4964)]
STADT = [g for n, s, c, g in rail if isl(g) and n and ('Stadtbahn' in n) and cbox.contains(g)]
bd = unary_union([g for n, s, c, g in border if isl(g)]).intersection(frame)
park = unary_union([g.buffer(0) for n, s, c, g in use if isp(g) and g.area > 1.2e-5 and (s == 'park' or n in ('Tempelhofer Feld', 'Grunewald', 'Großer Tiergarten'))]).intersection(cbox)
town = unary_union([g.buffer(.0003) for n, s, c, g in urban if s == 'urban' and isp(g)]).intersection(cbox)
eur = unary_union([shape(f['geometry']).buffer(0).intersection(box(-11, 36, 42, 62)) for f in json.load(open(os.path.join(WORK, 'ne50.json')))['features']])
euro = [[[round(a, 2), round(b, 2)] for a, b in Polygon(r).simplify(.05).exterior.coords[:-1]] for p in parts(eur) for r in [p.exterior, *p.interiors] if Polygon(r).area > .2]
d = {'lon0': LON0, 'lat1': LAT1, 'kx': round(KX, 3), 'ky': KY, 'width': round(W, 1), 'height': round(H, 1), 'unitMeters': 20.0, 'oder': ODER,
     'water': rings(wide, .0011, 3e-5), 'rivers': L_(riv['big'], .001, .02), 'streams': L_(riv['mid'], .001, .015), 'roads': L_(main, .0015, .02),
     'rail': L_(rl, .002, .12), 'borders': L_(merged(parts(bd)), .0012, .002), 'berlin': rings(unary_union(berlin), .0006, 1e-4),
     'town': rings(town, .0011, 2.5e-5), 'parks': rings(park, .0003, 8e-6), 'cityWater': rings(cw, .00012, 1.5e-6), 'major': L_(major, .00015, .002), 'minor': L_(minor, .00015, .0014),
     'ring': [proj(c) for c in RING], 'stadtbahn': L_(merged(STADT), .0002, .004), 'europe': euro}
with open(os.path.join(OUT, 'map.js'), 'w') as f:
    f.write('// Base map of Berlin and the land between the Elbe and the Oder, built by tools/build_map.py. Units: 1 = about 20 m.\n'
            '// Map data © OpenStreetMap contributors, Overture Maps Foundation (ODbL).\nwindow.BERLIN_MAP = {\n')
    for k, v in d.items(): f.write(f'  {k}: ' + json.dumps(v, separators=(',', ':')) + ',\n')
    f.write('};\n')
print('map.js', os.path.getsize(os.path.join(OUT, 'map.js')) // 1024, 'KB', {k: len(json.dumps(v)) // 1024 for k, v in d.items()})


def forest(b, step):
    w, h = int((b[2] - b[0]) * KX * 20 / step), int((b[3] - b[1]) * KY * 20 / step)
    im = Image.new('L', (w * 2, h * 2), 0); dr = ImageDraw.Draw(im)
    q = lambda r: [((x - b[0]) / (b[2] - b[0]) * w * 2, (b[3] - y) / (b[3] - b[1]) * h * 2) for x, y in r.coords]
    for n, s, c, g in cover:
        for p in parts(g):
            if not isp(p) or p.area < 4e-6: continue
            dr.polygon(q(p.exterior), fill=255)
            for r in p.interiors: dr.polygon(q(r), fill=0)
    a = np.asarray(im.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32)
    a = np.round(a / 32) * 32
    img = np.dstack([np.full((h, w), 62, np.uint8), np.full((h, w), 110, np.uint8), np.full((h, w), 66, np.uint8), np.clip(a, 0, 255).astype(np.uint8)])
    p = os.path.join(OUT, 'forest.webp')
    Image.fromarray(img, 'RGBA').save(p, 'WEBP', quality=10, alpha_quality=30, method=6)
    print('forest.webp', w, h, os.path.getsize(p) // 1024, 'KB')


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
    img = np.dstack([v, v, v, (np.round(alpha * 24) / 24 * 255).astype(np.uint8)])
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name), 'WEBP', quality=40, alpha_quality=35, method=6)
    print(name, w, h, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')


if '--map' not in sys.argv:
    forest((LON0, LAT0, LON1, LAT1), 200)
    relief(9, (LON0, LAT0, LON1, LAT1), 270, 7, 'relief.webp')
    relief(11, ODER, 80, 7, 'relief-oder.webp', 120)
