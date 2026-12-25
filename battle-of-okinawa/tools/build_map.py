# Builds battle-of-okinawa/map.js, relief.webp and relief-south.webp.
# Only needed to change the base map; the website does not use this file.
#   Sources (both open):
#     - Coastline: Japan's National Land Numerical Information (MLIT, N03 administrative areas, 2021), as simplified by
#       https://github.com/smartnews-smri/japan-topography  data/municipality/geojson/s0010/N03-21_47_210101.json
#     - Terrain: Terrain Tiles on AWS (terrarium format, zoom 12), https://registry.opendata.aws/terrain-tiles/
#         saved as <tiles>/<x>_<y>.png
#   pip install shapely numpy pillow
#   python build_map.py <coastline.json> <tiles folder> <output folder>
import json, math, os, sys
import numpy as np
from PIL import Image
from shapely.geometry import shape, box
from shapely.ops import unary_union

COAST, TILES, OUT = sys.argv[1:4]
LON0, LON1, LAT0, LAT1 = 127.2, 128.42, 26.02, 26.95
KY = 2215.0                                                     # 1 map unit is about 50 m
KX = KY * 111.32 * math.cos(math.radians(26.45)) / 110.77
W, H = (LON1 - LON0) * KX, (LAT1 - LAT0) * KY
proj = lambda lon, lat: (round((lon - LON0) * KX, 1), round((LAT1 - lat) * KY, 1))

feats = json.load(open(COAST))['features']
land = unary_union([shape(f['geometry']).buffer(0.0003) for f in feats if f['geometry']]).buffer(-0.0003)
land = land.intersection(box(LON0, LAT0, LON1, LAT1))
polys = sorted((p for p in land.geoms if p.area > 2e-6), key=lambda p: -p.area)
coords = [[proj(*c) for c in p.simplify(0.0004).exterior.coords[:-1]] for p in polys]
with open(os.path.join(OUT, 'map.js'), 'w') as f:
    f.write('// Base map of Okinawa and nearby islands, built by tools/build_map.py. Units: 1 = about 50 m. lands[0] is Okinawa.\n')
    f.write('window.OKINAWA_MAP = {\n')
    f.write(f'  lon0: {LON0}, lat1: {LAT1}, kx: {KX:.3f}, ky: {KY}, width: {W:.1f}, height: {H:.1f}, unitMeters: 50.01,\n')
    f.write('  lands: ' + json.dumps(coords, separators=(',', ':')) + ',\n};\n')
print('land polygons', len(coords), 'points', sum(map(len, coords)))

Z = 12
N = 2 ** Z * 256
names = [tuple(map(int, n[:-4].split('_'))) for n in os.listdir(TILES) if n.endswith('.png')]
tx0, ty0 = min(n[0] for n in names), min(n[1] for n in names)
tx1, ty1 = max(n[0] for n in names), max(n[1] for n in names)
dem = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
for x, y in names:
    a = np.asarray(Image.open(f'{TILES}/{x}_{y}.png').convert('RGB')).astype(np.float32)
    dem[(y - ty0) * 256:(y - ty0 + 1) * 256, (x - tx0) * 256:(x - tx0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
dem = np.clip(dem, 0, None)

def relief(lon0, lon1, lat0, lat1, step_m, exag, name):
    w, h = int((lon1 - lon0) * KX * 50 / step_m), int((lat1 - lat0) * KY * 50 / step_m)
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
    alpha[e <= 0] = 0
    v = np.where(d < 0, 30, 255).astype(np.uint8)
    img = np.dstack([v, v, v, (np.round(alpha * 40) / 40 * 255).astype(np.uint8)])
    Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name), 'WEBP', quality=55, alpha_quality=60, method=6)
    print(name, w, h, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB')

relief(LON0, LON1, LAT0, LAT1, 60, 2.2, 'relief.webp')
relief(127.62, 127.92, 26.06, 26.46, 24, 2.2, 'relief-south.webp')
