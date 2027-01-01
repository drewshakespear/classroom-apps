# Builds battle-of-el-alamein/map.js, relief.webp and relief-alamein.webp.
# Only needed to change the base map; the website does not use this file.
#   Sources (all open):
#     - Coast, road and railway: Overture Maps (from OpenStreetMap, ODbL), https://overturemaps.org
#     - Terrain: Terrain Tiles on AWS (terrarium format, zoom 10 and 11), https://registry.opendata.aws/terrain-tiles/
#     - WORK/ne_50m_land.json: Natural Earth 1:50m land (public domain), only for the small map on the Context tab
#     - WORK/ov_water.pq and WORK/ov_seg.pq: Overture "base/water" and "transportation/segment" for the box 26.9, 29.55, 30.25, 31.75
#   pip install pyarrow shapely numpy pillow scipy scikit-image
#   python build_map.py <work folder for downloads> <output folder>
# The road is today's coast road, which follows the road of 1942. Modern motorways and the modern desert roads are left out.
import json, math, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import pyarrow.parquet as pq
from PIL import Image
from scipy.ndimage import gaussian_filter, label
from shapely import wkb
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import linemerge, unary_union

WORK, OUT = sys.argv[1:3]
LON0, LON1, LAT0, LAT1 = 26.98, 30.24, 29.60, 31.62
KY = 5560.0                                                     # 1 map unit is about 20 m
KX = KY * 111.41 * math.cos(math.radians(30.75)) / 110.87
W, H = (LON1 - LON0) * KX, (LAT1 - LAT0) * KY
DETAIL = (28.36, 30.30, 29.36, 31.08)
proj = lambda p: (round((p[0] - LON0) * KX, 1), round((LAT1 - p[1]) * KY, 1))
frame = box(LON0, LAT0, LON1, LAT1)
parts = lambda g: list(getattr(g, 'geoms', [g]))


def read(name, classes):
    t = pq.read_table(os.path.join(WORK, name), columns=['class', 'geometry'])
    return [(c, wkb.loads(g)) for c, g in zip(t['class'].to_pylist(), t['geometry'].to_pylist()) if c in classes]


def merged(gs):
    u = unary_union(gs)
    return linemerge(u) if u.geom_type == 'MultiLineString' else u


L_ = lambda g, tol, lmin=0: [[proj(c) for c in p.simplify(tol).coords] for p in parts(g) if p.geom_type == 'LineString' and p.length > lmin]
sea = unary_union([g.buffer(0) for c, g in read('ov_water.pq', ('ocean',)) if 'Poly' in g.geom_type]).intersection(frame)
sea = [[proj(c) for c in Polygon(r).simplify(.0012).exterior.coords[:-1]] for p in parts(sea) if p.geom_type == 'Polygon' for r in [p.exterior, *p.interiors] if Polygon(r).area > 2e-5]
coast = unary_union([g.buffer(0) for c, g in read('ov_water.pq', ('ocean',)) if 'Poly' in g.geom_type])
near = coast.buffer(.062)
seg = read('ov_seg.pq', ('trunk', 'standard_gauge'))
road = merged([g for c, g in seg if c == 'trunk' and 'Line' in g.geom_type]).intersection(near).intersection(box(27.1, 29.9, 29.9, 31.5))
rail = merged([g for c, g in seg if c == 'standard_gauge' and 'Line' in g.geom_type]).intersection(box(LON0, 30.7, 30.0, 31.5))
ne = json.load(open(os.path.join(WORK, 'ne_50m_land.json')))
med = unary_union([shape(f['geometry']).buffer(0).intersection(box(-12, 18, 48, 54)) for f in ne['features']])
med = [[[round(a, 2), round(b, 2)] for a, b in Polygon(r).simplify(.07).exterior.coords[:-1]] for p in parts(med) for r in [p.exterior, *p.interiors] if Polygon(r).area > .2]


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


def heights(z, b, step):
    dem, x0, y0, N = load(z, b)
    w, h = int((b[2] - b[0]) * KX * 20 / step), int((b[3] - b[1]) * KY * 20 / step)
    lon = b[0] + (np.arange(w) + .5) / w * (b[2] - b[0])
    lat = b[3] - (np.arange(h) + .5) / h * (b[3] - b[1])
    X = (lon + 180) / 360 * N - x0 * 256 - .5
    Y = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * N - y0 * 256 - .5
    xi, yi = np.floor(X).astype(int), np.floor(Y).astype(int)
    fx, fy = (X - xi)[None, :], (Y - yi)[:, None]
    g = lambda j, i: dem[np.clip(j, 0, dem.shape[0] - 1)][:, np.clip(i, 0, dem.shape[1] - 1)]
    return (g(yi, xi) * (1 - fx) + g(yi, xi + 1) * fx) * (1 - fy) + (g(yi + 1, xi) * (1 - fx) + g(yi + 1, xi + 1) * fx) * fy, lon, lat


def relief(z, b, step, exag, soft, name, fade=0):
    e, lon, lat = heights(z, b, step)
    h, w = e.shape
    dy, dx = np.gradient(gaussian_filter(e, soft) * exag, step)   # the desert is very flat, so heights are exaggerated a lot
    n = np.sqrt(dx * dx + dy * dy + 1)
    az, alt = math.radians(315), math.radians(45)               # light from the northwest
    lx, ly, lz = math.sin(az) * math.cos(alt), -math.cos(az) * math.cos(alt), math.sin(alt)
    s = (-dx * lx - dy * ly + lz) / n - lz                      # 0 on flat ground, + lit, - shaded
    alpha = np.where(s < 0, np.clip(-s * 1.05, 0, .55), np.clip(s * 1.1, 0, .45))
    if fade:                                                    # soft edges, so the detailed picture blends into the regional one
        edge = lambda k: np.clip(np.minimum(np.arange(k), np.arange(k)[::-1]) / fade, 0, 1)
        alpha = alpha * edge(h)[:, None] * edge(w)[None, :]
    v = np.where(s < 0, 60, 255).astype(np.uint8)
    img = np.dstack([v, (v * .9 + 8).clip(0, 255).astype(np.uint8), (v * .7 + 10 + (v > 200) * 66).clip(0, 255).astype(np.uint8), (np.round(alpha * 30) / 30 * 255).astype(np.uint8)])
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name), 'WEBP', quality=50, alpha_quality=50, method=6)
    print(name, w, h, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')


def depression():                                               # the Qattara Depression: low ground connected to the southwest corner
    from skimage import measure
    e, lon, lat = heights(10, (LON0, LAT0, LON1, LAT1), 300)
    e = gaussian_filter(e, 2.2)
    lab, n = label(e < 15)
    sizes = np.bincount(lab[lat < 30.6].ravel()); sizes[0] = 0
    m = np.pad((lab == sizes.argmax()).astype(float), 1)
    out = []
    for c in measure.find_contours(gaussian_filter(m, 1), .5):
        q = [(lon[int(np.clip(round(x) - 1, 0, len(lon) - 1))], lat[int(np.clip(round(y) - 1, 0, len(lat) - 1))]) for y, x in c]
        p = Polygon(q).buffer(0).simplify(.004)
        out += [[proj(c) for c in r.exterior.coords[:-1]] for r in parts(p) if r.area > .004]
    return out


relief(10, (LON0, LAT0, LON1, LAT1), 190, 9, 1.0, 'relief.webp')
relief(11, DETAIL, 62, 9, 2.0, 'relief-alamein.webp', 120)
d = {'lon0': LON0, 'lat1': LAT1, 'kx': round(KX, 3), 'ky': KY, 'width': round(W, 1), 'height': round(H, 1), 'unitMeters': 20.0, 'detail': DETAIL,
     'water': sea, 'qattara': depression(), 'roads': L_(road, .0012, .01), 'rail': L_(rail, .0012, .02), 'med': med}
with open(os.path.join(OUT, 'map.js'), 'w') as f:
    f.write('// Base map of the Western Desert of Egypt, built by tools/build_map.py. Units: 1 = about 20 m.\n'
            '// Map data © OpenStreetMap contributors, Overture Maps Foundation (ODbL).\nwindow.ALAMEIN_MAP = {\n')
    for k, v in d.items(): f.write(f'  {k}: ' + json.dumps(v, separators=(',', ':')) + ',\n')
    f.write('};\n')
print('map.js', os.path.getsize(os.path.join(OUT, 'map.js')) // 1024, 'KB', {k: (len(v), sum(map(len, v))) for k, v in d.items() if isinstance(v, list) and v and isinstance(v[0], list)})
