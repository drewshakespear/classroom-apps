# Builds ww1-western-front/map-1914.js: the 1914 base map for the Western Front atlas.
# Only needed if you want to change the map. Not used by the website itself.
#
# Sources
#   - CShapes 2.0 (Schvitz, Girardin, Ruegger, Weidmann, Cederman & Gleditsch, 2022,
#     Journal of Conflict Resolution 66(1)): country borders as they stood on 1 August 1914.
#     cshapes_2_gw.topojson from https://github.com/cran/cshapes (inst/extdata, unpack with xz -d).
#   - Natural Earth (public domain): 10m rivers (+ Europe supplement), 10m lakes,
#     50m admin-0 countries (modern France/Belgium, used to outline Alsace-Lorraine
#     and for the optional "modern borders" layer).
#
#   pip install shapely
#   python build_map.py <folder with the files above> ../map-1914.js
#
# Output: SVG path strings in a Mercator projection (same formula as app.js uses).
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString, MultiLineString, mapping
from shapely.ops import unary_union, linemerge

SRC, OUT = sys.argv[1], sys.argv[2]
DATE = '1914-08-01'
LON0, LON1, LAT0, LAT1 = -11.0, 22.0, 41.0, 58.5
W = 2000.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))
def px(lon, lat): return ((math.radians(lon - LON0)) * K, (YTOP - ym(lat)) * K)
CLIP = box(LON0 - 1, LAT0 - 1, LON1 + 1, LAT1 + 1)
TOL = 0.006

def path_of(geom, close=True):
    out = []
    def ring(coords, closeit):
        pts = [px(x, y) for x, y in coords]
        s = []
        lx = ly = None
        for i, (x, y) in enumerate(pts):
            x, y = round(x, 1), round(y, 1)
            if (x, y) == (lx, ly): continue
            s.append(('M' if not s else 'L') + f'{x:g} {y:g}')
            lx, ly = x, y
        if len(s) < 2: return ''
        return ' '.join(s) + ('Z' if closeit else '')
    if geom.is_empty: return ''
    if isinstance(geom, Polygon): geoms = [geom]
    elif isinstance(geom, MultiPolygon): geoms = list(geom.geoms)
    elif isinstance(geom, LineString): return ring(geom.coords, False)
    elif isinstance(geom, MultiLineString): return ' '.join(ring(g.coords, False) for g in geom.geoms)
    else:
        geoms = [g for g in getattr(geom, 'geoms', []) if isinstance(g, (Polygon, MultiPolygon, LineString, MultiLineString))]
        return ' '.join(path_of(g) for g in geoms)
    for p in geoms:
        out.append(ring(p.exterior.coords, True))
        for r in p.interiors: out.append(ring(r.coords, True))
    return ' '.join(o for o in out if o)

# ---------------------------------------------------------------- CShapes 1914
t = json.load(open(SRC + '/cshapes.topojson'))
arcs = t['arcs']
def arc(i): return arcs[i] if i >= 0 else arcs[~i][::-1]
def ringc(r):
    pts = []
    for i in r:
        c = arc(i); pts.extend(c if not pts else c[1:])
    return pts
def geom_of(g):
    polys = [g['arcs']] if g['type'] == 'Polygon' else g['arcs']
    ps = []
    for poly in polys:
        rings = [ringc(r) for r in poly]
        if len(rings[0]) < 4: continue
        ps.append(Polygon(rings[0], [r for r in rings[1:] if len(r) >= 4]).buffer(0))
    return unary_union(ps)

NAMES = {
    'United Kingdom': ('United Kingdom of Great Britain and Ireland', 'uk', 'Allies'),
    'France': ('France', 'fr', 'Allies'), 'Belgium': ('Belgium', 'be', 'Allies'),
    'Germany (Prussia)': ('German Empire', 'de', 'Central'), 'Austria-Hungary': ('Austria-Hungary', 'ah', 'Central'),
    'Italy/Sardinia': ('Kingdom of Italy', 'it', 'Neutral'), 'Netherlands': ('Netherlands', 'nl', 'Neutral'),
    'Luxembourg': ('Luxembourg', 'lu', 'Occupied'), 'Switzerland': ('Switzerland', 'ch', 'Neutral'),
    'Spain': ('Spain', 'es', 'Neutral'), 'Portugal': ('Portugal', 'pt', 'Neutral'), 'Denmark': ('Denmark', 'dk', 'Neutral'),
    'Norway': ('Norway', 'no', 'Neutral'), 'Sweden': ('Sweden', 'se', 'Neutral'),
    'Russia (Soviet Union)': ('Russian Empire', 'ru', 'Allies'), 'Russia': ('Russian Empire', 'ru', 'Allies'),
    'Serbia': ('Serbia', 'rs', 'Allies'), 'Albania': ('Albania', 'al', 'Neutral'), 'Greece': ('Greece', 'gr', 'Neutral'),
    'Bulgaria': ('Bulgaria', 'bg', 'Neutral'), 'Rumania': ('Romania', 'ro', 'Neutral'), 'Montenegro': ('Montenegro', 'me', 'Allies'),
}
units = []
geo = {}
for g in t['objects']['cshapes_2_gw']['geometries']:
    p = g['properties']
    if not (p['start'] <= DATE <= p['end']): continue
    gm = geom_of(g)
    if not gm.intersects(CLIP): continue
    nm = p['country_name']
    if nm not in NAMES:
        print('skip', nm); continue
    name, uid, side = NAMES[nm]
    gm = gm.intersection(CLIP).buffer(0)
    geo[uid] = unary_union([geo[uid], gm]) if uid in geo else gm

# Sharper coastlines: CShapes coasts are coarse, so each country is clipped to Natural Earth 10m land,
# and land CShapes leaves uncovered next to a country is given to it.
ne_land = unary_union([shape(f['geometry']).buffer(0) for f in json.load(open(SRC + '/ne_10m_land.geojson'))['features']
                       if shape(f['geometry']).intersects(CLIP)]).intersection(CLIP)
covered = unary_union(list(geo.values()))
gap = ne_land.difference(covered)
taken = None
for uid in list(geo):
    extra = gap.intersection(geo[uid].buffer(0.08))
    if taken is not None: extra = extra.difference(taken)
    taken = extra if taken is None else unary_union([taken, extra])
    geo[uid] = unary_union([geo[uid], extra]).intersection(ne_land.buffer(0.004)).buffer(0)

order = ['uk', 'fr', 'be', 'nl', 'lu', 'de', 'ch', 'it', 'ah', 'es', 'pt', 'dk', 'no', 'se', 'ru', 'rs', 'me', 'al', 'gr', 'bg', 'ro']
meta = {v[1]: v for v in NAMES.values()}
for uid in order:
    if uid not in geo: continue
    gm = geo[uid].simplify(TOL, preserve_topology=True)
    # drop tiny islands
    if isinstance(gm, MultiPolygon):
        gm = MultiPolygon([q for q in gm.geoms if q.area > 0.002])
    name, _, side = meta[uid]
    units.append({'id': uid, 'name': name, 'side': side, 'd': path_of(gm)})

# Alsace-Lorraine: German in 1914, French today
ne0 = json.load(open(SRC + '/ne_50m_admin_0_countries.geojson'))['features']
def ne(code): return unary_union([shape(f['geometry']).buffer(0) for f in ne0 if f['properties']['ADM0_A3'] == code])
fr_mod = ne('FRA').intersection(box(4, 47, 9, 50))
al = geo['de'].intersection(fr_mod).buffer(0)
al = MultiPolygon([q for q in (al.geoms if isinstance(al, MultiPolygon) else [al]) if q.area > 0.05]) if not al.is_empty else al
al = al.simplify(TOL)

# The 1914 frontier between Germany and France/Belgium/Luxembourg (the start line in August 1914)
def shared(a, b):
    l = geo[a].boundary.intersection(geo[b].buffer(0.02))
    return l
fr_line = unary_union([shared('de', 'fr'), shared('de', 'be'), shared('de', 'lu')])
fr_line = linemerge(fr_line) if not isinstance(fr_line, LineString) else fr_line
fr_line = fr_line.simplify(TOL)

# rivers
RIV = {'Somme': 'Somme', 'Marne': 'Marne', 'Maas': 'Meuse', 'Mosel': 'Moselle', 'Rhein': 'Rhine', 'Rhin': 'Rhine',
       'Rhine': 'Rhine', 'Schelde': 'Scheldt', 'Seine': 'Seine', 'Aire': 'Aire', 'Aube': 'Aube', 'Sarre': 'Saar',
       'Thames': 'Thames', 'Waal': 'Waal', 'Lek': 'Lek', 'Nederrijn': 'Rhine', 'IJssel': 'IJssel', 'Main': 'Main',
       'Neckar': 'Neckar', 'Ill': 'Ill', 'Saône': 'Saône', 'Doubs': 'Doubs', 'Loire': 'Loire', 'Yonne': 'Yonne',
       'Ruhr': 'Ruhr', 'Lippe': 'Lippe', 'Donau': 'Danube', 'Ems': 'Ems', 'Elbe': 'Elbe', 'Weser': 'Weser', 'Sûre': 'Sûre',
       'Aare': 'Aare', 'Rhône': 'Rhône', 'Po': 'Po', 'Garonne': 'Garonne', 'Dordogne': 'Dordogne', 'Severn': 'Severn'}
rivers = {}
for fn in ['ne_10m_rivers_lake_centerlines.geojson', 'ne_10m_rivers_europe.geojson']:
    for f in json.load(open(SRC + '/' + fn))['features']:
        n = f['properties'].get('name')
        if n not in RIV or not f['geometry']: continue
        gm = shape(f['geometry']).intersection(CLIP)
        if gm.is_empty: continue
        rivers.setdefault(RIV[n], []).append(gm)
# Rivers Natural Earth does not have: hand-traced through towns on their banks (approximate).
HAND = {
    'Aisne': [(4.93, 49.10), (4.87, 49.25), (4.72, 49.40), (4.55, 49.48), (4.37, 49.51), (4.12, 49.46), (3.92, 49.40),
              (3.72, 49.39), (3.52, 49.40), (3.32, 49.385), (3.12, 49.40), (2.95, 49.42), (2.83, 49.425)],
    'Oise': [(4.30, 50.02), (4.08, 49.92), (3.85, 49.91), (3.63, 49.90), (3.48, 49.78), (3.37, 49.66), (3.22, 49.61),
             (3.00, 49.575), (2.90, 49.48), (2.83, 49.425), (2.60, 49.30), (2.47, 49.26), (2.25, 49.12), (2.09, 48.99)],
    'Yser': [(2.40, 50.83), (2.55, 50.88), (2.62, 50.92), (2.75, 50.97), (2.86, 51.03), (2.80, 51.10), (2.73, 51.15)],
    'Lys': [(2.25, 50.62), (2.40, 50.64), (2.64, 50.645), (2.80, 50.67), (2.88, 50.69), (3.00, 50.77), (3.12, 50.80),
            (3.27, 50.83), (3.45, 50.92), (3.62, 51.0), (3.72, 51.05)],
    'Ancre': [(2.76, 50.11), (2.70, 50.06), (2.65, 50.00), (2.58, 49.95), (2.51, 49.91)],
    'Scarpe': [(2.62, 50.32), (2.78, 50.29), (2.93, 50.31), (3.08, 50.37), (3.30, 50.42), (3.47, 50.48)],
    'Vesle': [(4.30, 49.12), (4.03, 49.25), (3.80, 49.29), (3.68, 49.31), (3.55, 49.36), (3.52, 49.40)],
    'Sambre': [(3.80, 50.05), (3.69, 50.12), (3.80, 50.22), (3.97, 50.28), (4.20, 50.33), (4.44, 50.41), (4.70, 50.43), (4.87, 50.465)],
    'Ourcq': [(3.65, 49.20), (3.40, 49.15), (3.20, 49.13), (3.05, 49.08), (2.95, 49.05)],
    'Meuse (Belgium)': [],
}
for n, pts in HAND.items():
    if len(pts) > 1: rivers.setdefault(n, []).append(LineString(pts))
riv_out = []
for n, gs in rivers.items():
    gm = unary_union(gs).simplify(TOL * 0.7)
    riv_out.append({'name': n, 'd': path_of(gm, False)})

lakes = []
for f in json.load(open(SRC + '/ne_10m_lakes.geojson'))['features']:
    gm = shape(f['geometry']).buffer(0)
    if not gm.intersects(box(-6, 44, 16, 56)) or gm.area < 0.01: continue
    lakes.append(path_of(gm.intersection(CLIP).simplify(TOL)))

# Land: used to outline the sea
land = unary_union(list(geo.values())).simplify(TOL)

# Modern borders, for comparison (optional layer)
mod = json.load(open(SRC + '/ne_50m_admin_0_boundary_lines_land.geojson'))['features']
modern = unary_union([shape(f['geometry']) for f in mod]).intersection(CLIP).simplify(TOL)

def lab(uid):
    c = geo[uid].representative_point(); return [round(c.x, 2), round(c.y, 2)]

data = {
    'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1, 'width': W, 'height': round(H, 1),
    'units': units,
    'alsaceLorraine': path_of(al),
    'frontier1914': [[round(x, 3), round(y, 3)] for x, y in (fr_line.coords if isinstance(fr_line, LineString) else [c for g in fr_line.geoms for c in g.coords])],
    'frontier1914d': path_of(fr_line, False),
    'rivers': riv_out,
    'lakes': [l for l in lakes if l],
    'modern': path_of(modern, False),
}
with open(OUT, 'w') as fh:
    fh.write('// Generated by tools/build_map.py. Borders on 1 August 1914 from CShapes 2.0 (Schvitz et al. 2022);\n')
    fh.write('// rivers and lakes from Natural Earth (public domain). Mercator projection.\n')
    fh.write('window.WF_MAP = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('size', sum(len(u['d']) for u in units), 'rivers', len(riv_out), 'H', H)
print('frontier type', fr_line.geom_type)
