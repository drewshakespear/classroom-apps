# Builds d-day-normandy/map-data.js. Only needed to change the map; the website does not use this file.
#   Sources (both public / open):
#     - Natural Earth 1:10m admin-0 countries (public domain):
#         https://github.com/nvkelso/natural-earth-vector/tree/master/geojson  (ne_10m_admin_0_countries.geojson)
#     - French department outlines (Etalab open licence, IGN data) for a more detailed Normandy coast:
#         https://github.com/gregoiredavid/france-geojson  departements/<NN-name>/departement-<NN-name>.geojson
#         for 14-calvados, 50-manche, 27-eure, 61-orne, 76-seine-maritime, 35-ille-et-vilaine
#   pip install shapely
#   python build_map.py <folder with those files> ../map-data.js
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon
from shapely.ops import unary_union

SRC, OUT = sys.argv[1], sys.argv[2]
LON0, LON1, LAT0, LAT1 = -6.0, 2.7, 48.3, 52.0
W = 2000.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))
def proj(lon, lat): return (math.radians(lon - LON0) * K, (YTOP - ym(lat)) * K)

CLIP = box(LON0 - 0.3, LAT0 - 0.3, LON1 + 0.3, LAT1 + 0.3)
NORM = box(-1.97, 48.62, 0.6, 49.95)   # detailed Normandy area

a0 = json.load(open(SRC + '/ne_10m_admin_0_countries.geojson'))['features']
def country(*codes):
    return unary_union([shape(f['geometry']).buffer(0) for f in a0 if f['properties']['ADM0_A3'] in codes]).intersection(CLIP)

deps = ['14-calvados', '50-manche', '27-eure', '61-orne', '76-seine-maritime', '35-ille-et-vilaine']
dep = unary_union([shape(json.load(open(f'{SRC}/dep-{d}.geojson'))['geometry']).buffer(0) for d in deps])
fra_ne = country('FRA')
# Inside the Normandy box use the detailed outline; elsewhere Natural Earth.
fra = unary_union([fra_ne.difference(NORM.buffer(-0.01)), dep.intersection(NORM)]).buffer(0.004).buffer(-0.004)

def to_path(g, tol):
    g = g.simplify(tol, preserve_topology=True)
    polys = [g] if isinstance(g, Polygon) else list(getattr(g, 'geoms', []))
    out = []
    for p in polys:
        if not isinstance(p, Polygon) or p.area < 0.00002: continue
        for ring in [p.exterior] + list(p.interiors):
            pts = [proj(x, y) for x, y in ring.coords]
            s = 'M%.1f %.1f' % pts[0]
            px, py = pts[0]
            for x, y in pts[1:-1]:
                dx, dy = round(x - px, 1), round(y - py, 1)
                if dx == 0 and dy == 0: continue
                s += 'l%g %g' % (dx, dy)
                px, py = px + dx, py + dy
            out.append(s + 'Z')
    return ''.join(out)

def detailed(g):
    # finer detail near Normandy, coarser elsewhere
    near, far = g.intersection(NORM.buffer(0.05)), g.difference(NORM.buffer(0.05))
    g2 = unary_union([near.simplify(0.0012, preserve_topology=True), far.simplify(0.006, preserve_topology=True)])
    return to_path(g2.buffer(0.0015).buffer(-0.0015), 0.0005)

units = [
    {'id': 'fr', 'name': 'France (German-occupied)', 'd': detailed(fra)},
    {'id': 'uk', 'name': 'United Kingdom', 'd': to_path(country('GBR'), 0.005)},
    {'id': 'ci', 'name': 'Channel Islands (German-occupied)', 'd': to_path(country('JEY', 'GGY'), 0.002)},
    {'id': 'be', 'name': 'Belgium (German-occupied)', 'd': to_path(country('BEL'), 0.006)},
]
# The five beaches: the stretch of the (detailed) coastline inside each box
BEACH_BOX = {'utah': (-1.235, 49.385, -1.15, 49.455), 'omaha': (-0.925, 49.345, -0.81, 49.395),
             'gold': (-0.655, 49.32, -0.488, 49.36), 'juno': (-0.488, 49.31, -0.385, 49.35),
             'sword': (-0.345, 49.27, -0.245, 49.31)}
def line_path(g):
    lines = [g] if g.geom_type == 'LineString' else [l for l in getattr(g, 'geoms', []) if l.geom_type == 'LineString']
    out = ''
    for l in lines:
        pts = [proj(x, y) for x, y in l.simplify(0.0004).coords]
        out += 'M' + 'L'.join('%.1f %.1f' % p for p in pts)
    return out
coast = dep.boundary
beaches = {k: line_path(coast.intersection(box(*b))) for k, b in BEACH_BOX.items()}
riv = json.load(open(SRC + '/ne_10m_rivers_europe.geojson'))['features'] + json.load(open(SRC + '/ne_10m_rivers_lake_centerlines.geojson'))['features']
seine = unary_union([shape(f['geometry']) for f in riv if f['properties'].get('name') == 'Seine']).intersection(CLIP).difference(dep.boundary.buffer(0.0001))
# Atlantic Wall: the French and Belgian coast (land borders and the map edges removed)
bel = country('BEL')
fra_be = unary_union([fra, bel])
edges = unary_union([box(LON0 - 1, LAT0 - 1, LON1 + 1, LAT0 + 0.15), box(LON1 - 0.15, LAT0 - 1, LON1 + 1, LAT1 + 1), box(LON0 - 1, LAT0 - 1, LON0 + 0.1, LAT1 + 1)])
inland_border = box(1.5, 49.9, LON1 + 1, 51.08)  # the Franco-Belgian land border lies inside this box, south of the coast
wall = fra_be.boundary.difference(edges).difference(inland_border.difference(box(1.5, 50.6, 2.6, 51.15)))
wall = unary_union([l for l in getattr(wall, 'geoms', [wall]) if l.length > 0.15])
data = {'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1, 'width': W, 'height': round(H, 1), 'units': units, 'beaches': beaches, 'seine': line_path(seine.simplify(0.003)), 'wall': line_path(wall.simplify(0.004))}
with open(OUT, 'w') as f:
    f.write('// Generated by tools/build_map.py from Natural Earth 1:10m (public domain) and French department outlines\n'
            '// (IGN / Etalab open licence, via github.com/gregoiredavid/france-geojson). Mercator projection.\n')
    f.write('window.DDAY_MAP = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('height', H, 'bytes', sum(len(u['d']) for u in units))
