# Builds battle-of-saipan/map.js and relief.webp.
# Only needed to change the base map; the website does not use this file.
#   Sources (both open):
#     - Coastline, reef and Lake Susupe: OpenStreetMap contributors (ODbL), through Overture Maps release 2026-12-16.0,
#       theme=base, type=land and type=water, clipped to 145.6-145.9 E, 15.05-15.33 N and saved as one GeoJSON file
#       whose properties are {cls: class, name: primary name}. https://overturemaps.org
#     - Terrain: Terrain Tiles on AWS (terrarium format, zoom 14), https://registry.opendata.aws/terrain-tiles/
#       tiles x 14818-14832, y 7485-7499, saved as <tiles>/<x>_<y>.png
#   pip install shapely numpy pillow
#   python build_map.py <shapes.geojson> <tiles folder> <output folder>
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from shapely.geometry import shape, box
from shapely.ops import unary_union
from shapely import transform

SHAPES, TILES, OUT = sys.argv[1:4]
LON0, LON1, LAT0, LAT1 = 145.62, 145.89, 15.065, 15.315
KY = 11077.0                                                    # 1 map unit is about 10 m
KX = KY * math.cos(math.radians(15.19)) * 111.32 / 110.66
W, H = (LON1 - LON0) * KX, (LAT1 - LAT0) * KY
proj = lambda lon, lat: (round((lon - LON0) * KX, 1), round((LAT1 - lat) * KY, 1))

Z = 14
N = 2 ** Z * 256
names = [tuple(map(int, n[:-4].split('_'))) for n in os.listdir(TILES) if n.endswith('.png')]
tx0, ty0 = min(n[0] for n in names), min(n[1] for n in names)
tx1, ty1 = max(n[0] for n in names), max(n[1] for n in names)
dem = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
for x, y in names:
    a = np.asarray(Image.open(f'{TILES}/{x}_{y}.png').convert('RGB')).astype(np.float32)
    dem[(y - ty0) * 256:(y - ty0 + 1) * 256, (x - tx0) * 256:(x - tx0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

feats = json.load(open(SHAPES))['features']
def get(test, tol, minarea, grow=0):
    g = unary_union([shape(f['geometry']).buffer(0) for f in feats if test(f['properties']) and 'Polygon' in f['geometry']['type']])
    g = g.intersection(box(LON0, LAT0, LON1, LAT1))
    g = transform(g, lambda c: np.c_[(c[:, 0] - LON0) * KX, (LAT1 - c[:, 1]) * KY]).buffer(grow).buffer(-grow)
    ps = sorted((p for p in getattr(g, 'geoms', [g]) if p.area > minarea), key=lambda p: -p.area)
    return [[(round(x, 1), round(y, 1)) for x, y in p.simplify(tol).exterior.coords[:-1]] for p in ps]
lands = get(lambda p: p['cls'] == 'land', .8, 30, 1)
lagoons = get(lambda p: p['cls'] == 'lagoon', 1.5, 100, 2)
reefs = get(lambda p: p['cls'] == 'reef', 1.5, 60, 2)
lakes = get(lambda p: p['name'] == 'Hagoi Susupi', .8, 20)
with open(os.path.join(OUT, 'map.js'), 'w') as f:
    f.write('// Base map of Saipan, built by tools/build_map.py. Units: 1 = about 10 m. lands[0] is Saipan.\n')
    f.write('// Coastline and reef: (c) OpenStreetMap contributors (ODbL), from Overture Maps.\n')
    f.write('window.SAIPAN_MAP = {\n')
    f.write(f'  lon0: {LON0}, lat1: {LAT1}, kx: {KX:.3f}, ky: {KY}, width: {W:.1f}, height: {H:.1f}, unitMeters: 9.99,\n')
    for n, v in (('lands', lands), ('lagoons', lagoons), ('reefs', reefs), ('lakes', lakes)):
        f.write(f'  {n}: ' + json.dumps(v, separators=(',', ':')) + ',\n')
    f.write('};\n')
for n, v in (('lands', lands), ('lagoons', lagoons), ('reefs', reefs), ('lakes', lakes)):
    print(n, len(v), sum(map(len, v)))
dem = np.clip(dem, 0, None)

def mask(w, h, lon0, lat1, step_m):
    im = Image.new('L', (w, h), 0)
    k = 10 / step_m
    for p in lands:
        ImageDraw.Draw(im).polygon([((x - (lon0 - LON0) * KX) * k, (y - (LAT1 - lat1) * KY) * k) for x, y in p], fill=1)
    return np.asarray(im)

def relief(lon0, lon1, lat0, lat1, step_m, exag, name):
    w, h = int((lon1 - lon0) * KX * 10 / step_m), int((lat1 - lat0) * KY * 10 / step_m)
    lon = lon0 + (np.arange(w) + .5) / w * (lon1 - lon0)
    lat = lat1 - (np.arange(h) + .5) / h * (lat1 - lat0)
    X = (lon + 180) / 360 * N - tx0 * 256 - .5
    Y = (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * N - ty0 * 256 - .5
    xi, yi = np.floor(X).astype(int), np.floor(Y).astype(int)
    fx, fy = (X - xi)[None, :], (Y - yi)[:, None]
    g = lambda j, i: dem[np.clip(j, 0, dem.shape[0] - 1)][:, np.clip(i, 0, dem.shape[1] - 1)]
    e = (g(yi, xi) * (1 - fx) + g(yi, xi + 1) * fx) * (1 - fy) + (g(yi + 1, xi) * (1 - fx) + g(yi + 1, xi + 1) * fx) * fy
    dy, dx = np.gradient(e * exag, step_m)
    n = np.sqrt(dx * dx + dy * dy + 1)
    az, alt = math.radians(315), math.radians(45)               # light from the northwest
    lx, ly, lz = math.sin(az) * math.cos(alt), -math.cos(az) * math.cos(alt), math.sin(alt)
    d = (-dx * lx - dy * ly + lz) / n - lz                      # 0 on flat ground, + lit, - shaded
    alpha = np.where(d < 0, np.clip(-d * 1.05, 0, .62), np.clip(d * 1.3, 0, .5))
    alpha *= mask(w, h, lon0, lat1, step_m)                     # nothing outside the coastline
    v = np.where(d < 0, 30, 255).astype(np.uint8)
    img = np.dstack([v, v, v, (np.round(alpha * 40) / 40 * 255).astype(np.uint8)])
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name), 'WEBP', quality=55, alpha_quality=60, method=6)
    print(name, w, h, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')

relief(LON0, LON1, LAT0, LAT1, 12, 1.9, 'relief.webp')
