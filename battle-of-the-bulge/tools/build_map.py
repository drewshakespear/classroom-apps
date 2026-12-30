# Builds battle-of-the-bulge/map.js, relief.webp, relief-bulge.webp and forest.webp.
# Only needed to change the base map; the website does not use this file.
#   Sources (all open):
#     - Rivers, roads, railways, borders: Overture Maps (from OpenStreetMap, ODbL), https://overturemaps.org
#     - Forest: Overture Maps land_cover (from ESA WorldCover, CC BY 4.0)
#     - Terrain: Terrain Tiles on AWS (terrarium format, zoom 9 and 11), https://registry.opendata.aws/terrain-tiles/
#     - WORK/ne50.json: Natural Earth 1:50m land (public domain), only for the small Europe map on the Context tab
#   pip install pyarrow shapely numpy pillow
#   python build_map.py <work folder for downloads> <output folder>
# Roads are today's main roads without the motorways (all built after the war). Reservoirs are left out; most were built after 1944.
import json, math, os, pickle, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from shapely import wkb
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import linemerge, unary_union

WORK, OUT = sys.argv[1:3]
RELEASE = 'overturemaps-us-west-2/release/2026-12-16.0/'
LON0, LON1, LAT0, LAT1 = 4.0, 7.2, 49.45, 51.4
KY = 5560.0                                                     # 1 map unit is about 20 m
KX = KY * 111.41 * math.cos(math.radians(50.2)) / 111.2
W, H = (LON1 - LON0) * KX, (LAT1 - LAT0) * KY
BULGE = (4.75, 49.68, 6.65, 50.70)
FOREST = (4.55, 49.5, 6.85, 50.9)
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
    return [((x.get('names') or {}).get('primary'), x['subtype'], x.get('class'), wkb.loads(x['geometry'])) for x in pickle.load(open(path, 'rb'))]


water = overture('water', 'base', 'water', (3.9, 49.4, 7.3, 51.45))
road = overture('road', 'transportation', 'segment', (4.6, 49.5, 6.8, 50.85), ['road'])     # then only primary, trunk and secondary are used
rail = overture('rail', 'transportation', 'segment', (4.6, 49.5, 6.8, 50.85), ['rail'])
border = overture('div', 'divisions', 'division_boundary', (LON0, LAT0, LON1, LAT1), ['country'])
cover = overture('cover', 'base', 'land_cover', (4.5, 49.45, 6.9, 50.95), ['forest'])
frame = box(LON0, LAT0, LON1, LAT1)
isl, isp = (lambda g: 'Line' in g.geom_type), (lambda g: 'Poly' in g.geom_type)
parts = lambda g: list(getattr(g, 'geoms', [g]))
rings = lambda g, tol, amin: [[proj(c) for c in Polygon(r).simplify(tol).exterior.coords[:-1]] for p in parts(g) if p.geom_type == 'Polygon'
                              for r in [p.exterior, *p.interiors] if Polygon(r).area > amin]
L_ = lambda g, tol, lmin=0: [[proj(c) for c in p.simplify(tol).coords] for p in parts(g) if p.geom_type == 'LineString' and p.length > lmin]
def merged(gs):
    u = unary_union(gs) if gs else LineString()
    return linemerge(u) if u.geom_type == 'MultiLineString' else u

RIVERS = {
    'big': ['La Meuse', 'Maas', 'Meuse', 'Rhein', 'Mosel', 'Moselle', 'La Moselle', 'Schelde', 'Schelde - Escaut'],
    'mid': ["L'Ourthe", 'Ourthe', "L'Ourthe orientale", "L'Ourthe occidentale", 'Our', 'Sûre', 'La Sûre', 'Sauer - Sûre', 'Sauer', 'Rur', 'Roer', 'Amblève', "L'Amblève", 'la Semois', 'La Semois', 'La Semoy', 'La Sambre',
            'Lesse', 'La Lesse', 'La Salm', 'Salm', 'Le Glain', 'Glain', 'Vesdre', 'La Vesdre', 'Clerve', 'Wiltz', 'La Warche', 'Warche', 'Kyll', 'Prüm', 'Alzette', 'Urft', 'La Lomme', "L'Attert", 'La Lienne', 'Lienne', 'La Wiltz', 'Demer', 'Dijle', 'Dyle', 'Ahr', 'Erft', 'La Wamme', 'La Chiers'],
}
print({n: round(sum(g.length for m, s, c, g in water if m == n and isl(g)), 2) for k in RIVERS for n in RIVERS[k]})
riv = {k: merged([g for n, s, c, g in water if n in v and isl(g) and s == 'river']).intersection(frame) for k, v in RIVERS.items()}
wide = unary_union([g for n, s, c, g in water if isp(g) and (s == 'ocean' or s == 'river')]).intersection(frame).buffer(.0002)
main = merged([g for n, s, c, g in road if c in ('primary', 'trunk') and isl(g)]).intersection(box(4.62, 49.5, 6.78, 50.84))
second = merged([g for n, s, c, g in road if c == 'secondary' and isl(g)]).intersection(box(4.75, 49.68, 6.65, 50.70))
rl = merged([g for n, s, c, g in rail if c == 'standard_gauge' and isl(g)])
bd = unary_union([g for n, s, c, g in border if isl(g)]).intersection(frame)
eur = unary_union([shape(f['geometry']).buffer(0).intersection(box(-11, 36, 30, 60)) for f in json.load(open(os.path.join(WORK, 'ne50.json')))['features']])
euro = [[[round(a, 2), round(b, 2)] for a, b in Polygon(r).simplify(.05).exterior.coords[:-1]] for p in parts(eur) for r in [p.exterior, *p.interiors] if Polygon(r).area > .15]
d = {'lon0': LON0, 'lat1': LAT1, 'kx': round(KX, 3), 'ky': KY, 'width': round(W, 1), 'height': round(H, 1), 'unitMeters': 20.0, 'bulge': BULGE, 'forest': FOREST,
     'water': rings(wide, .0012, 3e-6), 'rivers': L_(riv['big'], .001, .01), 'streams': L_(riv['mid'], .0008, .015), 'roads': L_(main, .001, .003), 'roads2': L_(second, .0012, .01),
     'rail': L_(rl, .001, .03), 'borders': L_(merged(parts(bd)), .0012, .002), 'europe': euro}
with open(os.path.join(OUT, 'map.js'), 'w') as f:
    f.write('// Base map of the Ardennes and the road to Antwerp, built by tools/build_map.py. Units: 1 = about 20 m.\n'
            '// Map data © OpenStreetMap contributors, Overture Maps Foundation (ODbL).\nwindow.BULGE_MAP = {\n')
    for k, v in d.items(): f.write(f'  {k}: ' + json.dumps(v, separators=(',', ':')) + ',\n')
    f.write('};\n')
print('map.js', os.path.getsize(os.path.join(OUT, 'map.js')) // 1024, 'KB', {k: sum(map(len, v)) for k, v in d.items() if isinstance(v, list) and v and isinstance(v[0], list)})


def forest(b, step):
    w, h = int((b[2] - b[0]) * KX * 20 / step), int((b[3] - b[1]) * KY * 20 / step)
    im = Image.new('L', (w * 2, h * 2), 0); dr = ImageDraw.Draw(im)
    q = lambda r: [((x - b[0]) / (b[2] - b[0]) * w * 2, (b[3] - y) / (b[3] - b[1]) * h * 2) for x, y in r.coords]
    for n, s, c, g in cover:
        for p in parts(g):
            if not isp(p) or p.area < 2e-6: continue
            dr.polygon(q(p.exterior), fill=255)
            for r in p.interiors: dr.polygon(q(r), fill=0)
    a = np.asarray(im.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32)
    edge = lambda k: np.clip(np.minimum(np.arange(k), np.arange(k)[::-1]) / 120, 0, 1)
    a = np.round(a * edge(h)[:, None] * edge(w)[None, :] / 32) * 32
    img = np.dstack([np.full((h, w), 62, np.uint8), np.full((h, w), 110, np.uint8), np.full((h, w), 66, np.uint8), np.clip(a, 0, 255).astype(np.uint8)])
    p = os.path.join(OUT, 'forest.webp')
    Image.fromarray(img, 'RGBA').save(p, 'WEBP', quality=10, alpha_quality=40, method=6)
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
    img = np.dstack([v, v, v, (np.round(alpha * 30) / 30 * 255).astype(np.uint8)])
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name), 'WEBP', quality=50, alpha_quality=50, method=6)
    print(name, w, h, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')


forest(FOREST, 100)
relief(9, (LON0, LAT0, LON1, LAT1), 200, 5, 'relief.webp')
relief(11, BULGE, 95, 3.6, 'relief-bulge.webp', 120)
