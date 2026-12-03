# Builds battle-of-the-atlantic/map.js from Natural Earth 1:50m land (public domain).
#   python build_map.py ne_50m_land.geojson ../map.js
import json, math, sys
from shapely.geometry import shape, box
from shapely.ops import unary_union
LON0, LON1, LAT0, LAT1 = -82.0, 14.0, 18.0, 68.0
W = 1200.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi/4 + math.radians(lat)/2))
YTOP = ym(LAT1); H = K * (YTOP - ym(LAT0))
def P(lon, lat): return ((math.radians(lon - LON0)) * K, (YTOP - ym(lat)) * K)
feats = json.load(open(sys.argv[1]))['features']
clip = box(LON0 - 2, LAT0 - 2, LON1 + 2, LAT1 + 2)
geoms = []
for f in feats:
    g = shape(f['geometry']).buffer(0)
    if g.intersects(clip): geoms.append(g.intersection(clip))
land = unary_union(geoms).simplify(0.06, preserve_topology=True)
polys = list(land.geoms) if land.geom_type == 'MultiPolygon' else [land]
parts = []
for p in polys:
    if p.area < 0.04: continue
    for ring in [p.exterior] + list(p.interiors):
        pts = [P(x, y) for x, y in ring.coords]
        s = "M%.1f %.1f" % pts[0]
        px, py = pts[0]
        for x, y in pts[1:]:
            dx, dy = x - px, y - py
            if abs(dx) < 0.05 and abs(dy) < 0.05: continue
            s += "l%.1f %.1f" % (dx, dy); px, py = x, y
        parts.append(s + "z")
out = {"lon0": LON0, "lon1": LON1, "lat0": LAT0, "lat1": LAT1, "width": W, "height": round(H, 1), "land": "".join(parts)}
open(sys.argv[2], "w").write("// Generated from Natural Earth 1:50m land (public domain, naturalearthdata.com).\n// Mercator projection, North Atlantic. Built by tools/build_map.py.\nwindow.BOTA_MAP = " + json.dumps(out, separators=(",", ":")) + ";\n")
print(W, H, len(out["land"]))
