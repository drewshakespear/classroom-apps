# Builds cold-war-map/borders.js: dated world borders for 1939-2001.
# Only needed if you want to change the map. Not used by the website itself.
#
# Sources
#   - CShapes 2.0 (Schvitz, Girardin, Rüegger, Weidmann, Cederman & Gleditsch, 2022,
#     "Mapping the International System, 1886-2019: The CShapes 2.0 Dataset",
#     Journal of Conflict Resolution 66(1)). Country and colony borders with start/end dates.
#     Get cshapes_2_gw.topojson from the R package's inst/extdata folder
#     (https://github.com/cran/cshapes) and unpack it with `xz -d`.
#   - Natural Earth 1:50m land and admin-0 countries (public domain), for land CShapes
#     does not cover (Greenland, the Falklands, Antarctica's edge ...).
#
#   pip install shapely
#   python build_map.py cshapes_2_gw.topojson ne_50m_land.geojson ne_50m_admin_0_countries.geojson ../borders.js
#
# Output (lon/lat in hundredths of a degree, delta-encoded; the app projects them):
#   arcs  = shared border lines (TopoJSON style, so neighbouring countries share edges)
#   units = one entry per CShapes polygon: gw code, name, start/end dates, status, owner,
#           rings as lists of arc indexes (negative = reversed, ~i), label point
#   land  = background land outlines
import json, sys
from shapely.geometry import LineString, Polygon, shape, box
from shapely.ops import unary_union

TOPO, LAND, NE0, OUT = sys.argv[1:5]
FROM, TO = '1939-01-01', '2001-12-31'
TOL = 0.035          # simplification tolerance (degrees)
Q = 100              # quantization: 0.01 degree

t = json.load(open(TOPO))
geoms = [g for g in t['objects']['cshapes_2_gw']['geometries']
         if g['properties']['end'] >= FROM and g['properties']['start'] <= TO]
arcs_src = t['arcs']

def rings_of(g):
    polys = [g['arcs']] if g['type'] == 'Polygon' else g['arcs']
    return polys

def arc_coords(i):
    a = arcs_src[i if i >= 0 else ~i]
    return a if i >= 0 else a[::-1]

def ring_coords(ring):
    pts = []
    for i in ring:
        c = arc_coords(i)
        pts.extend(c if not pts else c[1:])
    return pts

def ring_area(ring):
    pts = ring_coords(ring)
    return abs(Polygon(pts).area) if len(pts) >= 4 else 0

# Drop tiny islands (except where they are all a unit has).
units = []
used = set()
for g in geoms:
    p = g['properties']
    polys = rings_of(g)
    areas = [ring_area(poly[0]) for poly in polys]
    biggest = max(areas)
    keep = [poly for poly, a in zip(polys, areas) if a >= 0.02 or a == biggest or (a >= 0.003 and biggest < 2)]
    # label point: inside the largest polygon
    big = polys[areas.index(biggest)]
    shp = Polygon(ring_coords(big[0]), [ring_coords(r) for r in big[1:]]).buffer(0)
    lp = shp.representative_point()
    # a nicer label point: centroid if inside
    c = shp.centroid
    if shp.contains(c): lp = c
    for poly in keep:
        for ring in poly:
            for i in ring: used.add(i if i >= 0 else ~i)
    units.append({'gw': p['gwcode'], 'name': p['country_name'], 'start': p['start'], 'end': p['end'],
                  'status': p['status'], 'owner': str(p['owner']), 'polys': keep,
                  'lab': [round(lp.x, 2), round(lp.y, 2)], 'area': round(sum(areas), 2)})

# Simplify used arcs, keep endpoints (shared topology survives).
index = {}
out_arcs = []
for i in sorted(used):
    a = arcs_src[i]
    ls = LineString(a)
    s = list(ls.simplify(TOL, preserve_topology=False).coords)
    closed = a[0] == a[-1]
    if closed and len(s) < 4:
        s = list(ls.simplify(TOL / 4, preserve_topology=False).coords)
        if len(s) < 4: s = a
    q = []
    for x, y in s:
        pt = (round(x * Q), round(y * Q))
        if not q or q[-1] != pt: q.append(pt)
    if len(q) < 2: q = [(round(a[0][0] * Q), round(a[0][1] * Q)), (round(a[-1][0] * Q), round(a[-1][1] * Q))]
    d = [q[0][0], q[0][1]]
    for (x0, y0), (x1, y1) in zip(q, q[1:]): d += [x1 - x0, y1 - y0]
    index[i] = len(out_arcs)
    out_arcs.append(d)

def remap(i): return index[i] if i >= 0 else ~index[~i]
for u in units:
    u['polys'] = [[[remap(i) for i in ring] for ring in poly] for poly in u['polys']]

# Extra territories CShapes leaves out, from Natural Earth (drawn as single polygons).
ne = json.load(open(NE0))['features']
EXTRA = [  # (NE ADM0_A3, gw-like id, name, start, end, status, owner)
    ('GRL', 3901, 'Greenland', '1886-01-01', '2019-12-31', 'colony', '390'),
    ('FLK', 2001, 'Falkland Islands', '1886-01-01', '2019-12-31', 'colony', '200'),
]
def ring_delta(coords):
    q = []
    for x, y in coords:
        pt = (round(x * Q), round(y * Q))
        if not q or q[-1] != pt: q.append(pt)
    d = [q[0][0], q[0][1]]
    for (x0, y0), (x1, y1) in zip(q, q[1:]): d += [x1 - x0, y1 - y0]
    return d
extras = []
for a3, gw, name, s, e, st, ow in EXTRA:
    gs = [shape(f['geometry']) for f in ne if f['properties']['ADM0_A3'] == a3]
    if not gs: print('missing', a3); continue
    g = unary_union(gs).simplify(TOL)
    # Only add what CShapes does not already cover at that time
    polys = list(g.geoms) if hasattr(g, 'geoms') else [g]
    polys = [p for p in polys if p.area > 0.02]
    rings = []
    for p in polys:
        ai = len(out_arcs); out_arcs.append(ring_delta(list(p.exterior.coords)))
        rings.append([[ai]])
    big = max(polys, key=lambda p: p.area)
    lp = big.representative_point()
    extras.append({'gw': gw, 'name': name, 'start': s, 'end': e, 'status': st, 'owner': ow, 'polys': rings,
                   'lab': [round(lp.x, 2), round(lp.y, 2)], 'area': round(sum(p.area for p in polys), 2)})
units += extras

# Background land (Natural Earth), cropped to the map's latitudes.
land = json.load(open(LAND))['features']
lg = unary_union([shape(f['geometry']) for f in land]).intersection(box(-180, -58, 180, 84)).simplify(TOL * 1.5)
lpolys = [p for p in (lg.geoms if hasattr(lg, 'geoms') else [lg]) if p.area > 0.05]
land_out = [ring_delta(list(p.exterior.coords)) for p in lpolys]

data = {'q': Q, 'arcs': out_arcs, 'land': land_out,
        'units': [[u['gw'], u['name'], u['start'], u['end'], u['status'], u['owner'], u['polys'], u['lab'], u['area']] for u in units]}
with open(OUT, 'w') as f:
    f.write('// Generated by tools/build_map.py. Borders: CShapes 2.0 (Schvitz et al. 2022), via the cshapes R package.\n')
    f.write('// Background land: Natural Earth (public domain). Coordinates are lon/lat x 100, delta-encoded.\n')
    f.write('// units: [gwcode, name, start, end, status, owner, polygons (rings of arc indexes), label [lon,lat], area]\n')
    f.write('window.CW_BORDERS = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print(len(units), 'units', len(out_arcs), 'arcs', sum(len(a) // 2 for a in out_arcs), 'points')
