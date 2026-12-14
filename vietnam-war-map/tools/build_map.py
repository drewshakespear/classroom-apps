# Builds vietnam-war-map/map.js: the base map for the Vietnam War atlas (1945-1975).
# Only needed if you want to change the map. Not used by the website itself.
#
# Sources
#   - Natural Earth (public domain): 10m admin-0 countries, 10m admin-1 provinces, 10m land,
#     10m rivers and lakes. Coastlines and the borders of Southeast Asia, which (apart from the
#     division of Vietnam) did not change between 1945 and 1975.
#   - CShapes 2.0 (Schvitz, Girardin, Ruegger, Weidmann, Cederman & Gleditsch, 2022,
#     Journal of Conflict Resolution 66(1)): the 1954-1975 line between North and South Vietnam.
#     cshapes_2_gw.topojson from https://github.com/cran/cshapes (inst/extdata, unpack with xz -d).
#   - Historical boundaries made from groups of modern provinces (approximate): the French regions
#     of Tonkin, Annam and Cochinchina; the land Thailand annexed from French Indochina in 1941
#     and returned in 1946; South Vietnam's four Corps Tactical Zones.
#
#   pip install shapely
#   python build_map.py <folder with the files above> ../map.js
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon, LineString, MultiLineString, GeometryCollection
from shapely.ops import unary_union, linemerge

SRC, OUT = sys.argv[1], sys.argv[2]
LON0, LON1, LAT0, LAT1 = 92.0, 122.0, 0.0, 26.5
W = 2000.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))
def px(lon, lat): return ((math.radians(lon - LON0)) * K, (YTOP - ym(lat)) * K)
CLIP = box(LON0 - 1, LAT0 - 1, LON1 + 1, LAT1 + 1)
TOL = 0.008

def path_of(geom, close=True):
    def ring(coords, closeit):
        s = []; lx = ly = None
        for (x, y) in (px(a, b) for a, b in coords):
            x, y = round(x, 1), round(y, 1)
            if (x, y) == (lx, ly): continue
            s.append(('M' if not s else 'L') + f'{x:g} {y:g}'); lx, ly = x, y
        if len(s) < 2: return ''
        return ''.join(s) + ('Z' if closeit else '')
    if geom is None or geom.is_empty: return ''
    if isinstance(geom, Polygon): geoms = [geom]
    elif isinstance(geom, MultiPolygon): geoms = list(geom.geoms)
    elif isinstance(geom, LineString): return ring(geom.coords, False)
    elif isinstance(geom, MultiLineString): return ''.join(ring(g.coords, False) for g in geom.geoms)
    else: return ''.join(path_of(g, close) for g in getattr(geom, 'geoms', []))
    out = []
    for p in geoms:
        out.append(ring(p.exterior.coords, True))
        for r in p.interiors: out.append(ring(r.coords, True))
    return ''.join(o for o in out if o)

def polys_only(g, min_area=0.0):
    if isinstance(g, Polygon): ps = [g]
    elif isinstance(g, (MultiPolygon, GeometryCollection)): ps = [q for q in g.geoms if isinstance(q, Polygon)]
    else: ps = []
    ps = [q for q in ps if q.area >= min_area]
    return MultiPolygon(ps) if ps else Polygon()

def lines_only(g):
    if isinstance(g, LineString): return g
    ls = []
    for q in getattr(g, 'geoms', []):
        if isinstance(q, LineString): ls.append(q)
        elif isinstance(q, MultiLineString): ls.extend(q.geoms)
    return linemerge(ls) if ls else LineString()

# ---------------------------------------------------------------- countries (Natural Earth)
ne0 = json.load(open(SRC + '/ne_10m_admin_0_countries.geojson'))['features']
def country(code):
    return unary_union([shape(f['geometry']).buffer(0) for f in ne0 if f['properties']['ADM0_A3'] == code]).intersection(CLIP)
ne1 = json.load(open(SRC + '/ne_10m_admin_1_states_provinces.geojson'))['features']
def provs(a3, names=None, pred=None):
    gs = []
    for f in ne1:
        p = f['properties']
        if p['adm0_a3'] != a3: continue
        g = shape(f['geometry']).buffer(0)
        if names is not None and p['name'] not in names: continue
        if pred is not None and not pred(p['name'], g): continue
        gs.append(g)
    return unary_union(gs)

VN = country('VNM')
# North / South Vietnam (1954-1975) from CShapes
t = json.load(open(SRC + '/cshapes_2_gw.topojson'))
arcs = t['arcs']
def arc(i): return arcs[i] if i >= 0 else arcs[~i][::-1]
def ringc(r):
    pts = []
    for i in r:
        c = arc(i); pts.extend(c if not pts else c[1:])
    return pts
def cs_geom(gw, date):
    for g in t['objects']['cshapes_2_gw']['geometries']:
        p = g['properties']
        if p['gwcode'] == gw and p['start'] <= date <= p['end']:
            polys = [g['arcs']] if g['type'] == 'Polygon' else g['arcs']
            ps = []
            for poly in polys:
                rings = [ringc(r) for r in poly]
                if len(rings[0]) >= 4: ps.append(Polygon(rings[0], [r for r in rings[1:] if len(r) >= 4]).buffer(0))
            return unary_union(ps)
# The Provisional Military Demarcation Line (Geneva, July 1954): the Ben Hai River from the sea to
# Bo Ho Su, then due west near the 17th parallel to the Lao border. Hand-traced (approximate);
# checked against CShapes, whose own line is too coarse to draw at this scale.
DML = [(106.00, 17.05), (106.30, 17.05), (106.45, 17.00), (106.56, 16.975), (106.62, 16.98), (106.70, 16.99), (106.78, 17.00),
       (106.86, 17.005), (106.93, 16.995), (107.00, 17.00), (107.05, 17.015), (107.10, 17.035), (107.40, 17.10)]
from shapely.ops import split
parts = split(VN, LineString(DML)).geoms
SVN = unary_union([g for g in parts if g.representative_point().y < 17.0 or g.representative_point().y < 16.9])
SVN = unary_union([g for g in parts if g.representative_point().y < 16.97])
NVN = VN.difference(SVN).buffer(0)
partition = LineString(DML).intersection(VN.buffer(0.002))
partition = lines_only(partition) if not isinstance(partition, LineString) else partition
cs_s = cs_geom(817, '1960-01-01')
print('area check svn ours vs cshapes', SVN.area, cs_s.area)
DMZ = partition.buffer(0.046, cap_style=2).intersection(VN)

UNITS = [
    ('vn', VN), ('nvn', NVN), ('svn', SVN),
    ('la', country('LAO')), ('kh', country('KHM')), ('th', country('THA')), ('mm', country('MMR')),
    ('cn', country('CHN')), ('tw', country('TWN')), ('hk', country('HKG')), ('mo', country('MAC')),
    ('my', polys_only(country('MYS').intersection(box(90, -2, 105, 8)))),
    ('sw', provs('MYS', ['Sarawak'])), ('sb', provs('MYS', ['Sabah'])),
    ('bn', country('BRN')), ('sg', country('SGP')), ('id', country('IDN')), ('ph', country('PHL')),
    ('in', country('IND')), ('bd', country('BGD')),
]
units = []
for uid, g in UNITS:
    g = polys_only(g.intersection(CLIP).simplify(TOL, preserve_topology=True), 0.0004)
    units.append({'id': uid, 'd': path_of(g)})

# ---------------------------------------------------------------- historical boundaries
TONKIN = {'Hà Giang', 'Cao Bằng', 'Lào Cai', 'Lai Chau', 'Điện Biên', 'Son La', 'Yên Bái', 'Tuyên Quang', 'Lạng Sơn',
          'Thái Nguyên', 'Bắc Giang', 'Bắc Ninh', 'Quảng Ninh', 'Phú Thọ', 'Vĩnh Phúc', 'Ha Noi', 'Hòa Bình', 'Hải Dương',
          'Hải Phòng', 'Hà Nam', 'Nam Định', 'Thái Bình', 'Ninh Bình', 'Đông Bắc', 'Đồng Bằng Sông Hồng'}
COCHIN = {'An Giang', 'Bạc Liêu', 'Bến Tre', 'Can Tho', 'Cà Mau', 'Hau Giang', 'Kiên Giang', 'Long An', 'Sóc Trăng',
          'Tiền Giang', 'Trà Vinh', 'Vĩnh Long', 'Ðong Tháp', 'Hồ Chí Minh city', 'Bà Rịa - Vũng Tàu', 'Bình Dương',
          'Bình Phước', 'Tây Ninh', 'Đông Nam Bộ'}
tonkin = provs('VNM', TONKIN)
cochin = provs('VNM', COCHIN)
annam = VN.difference(tonkin.buffer(0.01)).difference(cochin.buffer(0.01))
def shared(a, b): return lines_only(a.buffer(0.003).boundary.intersection(b.buffer(0.02))).simplify(TOL)
regions = unary_union([shared(tonkin, VN.difference(tonkin)), shared(cochin, VN.difference(cochin))])
regions = lines_only(regions.intersection(VN.buffer(-0.01)))

CORPS = {
    'I': {'Quảng Trị', 'Thừa Thiên - Huế', 'Đà Nẵng', 'Quàng Nam', 'Quảng Ngãi'},
    'II': {'Kon Tum', 'Gia Lai', 'Bình Định', 'Phú Yên', 'Đắk Lắk', 'Đắk Nông', 'Khánh Hòa', 'Ninh Thuận', 'Bình Thuận', 'Lâm Đồng'},
    'III': {'Bình Phước', 'Tây Ninh', 'Bình Dương', 'Đông Nam Bộ', 'Bà Rịa - Vũng Tàu', 'Hồ Chí Minh city', 'Long An'},
}
cz = {k: provs('VNM', v).intersection(SVN) for k, v in CORPS.items()}
corps_lines = lines_only(unary_union([shared(cz['I'], cz['II']), shared(cz['II'], cz['III']),
                                      shared(cz['III'], SVN.difference(cz['I'].union(cz['II']).union(cz['III']).buffer(0.01)))])
                         .intersection(SVN.buffer(-0.01)))
def lab(g):
    c = g.representative_point(); return [round(c.x, 2), round(c.y, 2)]

# Land Thailand annexed from French Indochina in 1941 (returned to France in December 1946)
thai = unary_union([
    provs('KHM', {'Batdâmbâng', 'Bântéay Méanchey', 'Krong Pailin', 'Otdar Mean Chey', 'Preah Vihéar'}),
    provs('KHM', {'Siemréab'}).difference(box(103.6, 13.25, 104.2, 13.6)),     # Angkor stayed Cambodian
    provs('LAO', {'Xaignabouri'}),
    provs('LAO', {'Champasak'}).intersection(Polygon([(105.2, 13.8), (105.87, 13.8), (105.86, 15.15), (105.75, 15.4), (105.2, 15.4)])),
]).buffer(0.005).buffer(-0.005).simplify(TOL)

# ---------------------------------------------------------------- rivers and lakes
RIV = {'Mekong': 'Mekong', 'Lancang': 'Mekong', 'Hong': 'Red River', 'Yuan': 'Red River', 'Da': 'Black River', 'Ca': 'Ca River',
       'Chao Phraya': 'Chao Phraya', 'Tonle Sap': 'Tonle Sap', 'Srepok': 'Srepok', 'Kong': 'Se Kong', 'Mun': 'Mun', 'Chi': 'Chi',
       'Ou': 'Nam Ou', 'Xi': 'Xi (West River)', 'Salween': 'Salween', 'Nu': 'Salween', 'Ayeyarwady': 'Irrawaddy', 'Ping': 'Ping',
       'Yom': 'Yom', 'Sittong': 'Sittaung', 'Ba': 'Ba River', 'Pahang': 'Pahang', 'Dong': 'Dong', 'Krong': 'Krong',
       'Yu': 'Yu', 'You': 'You', 'Zuo': 'Zuo', 'Ngun': 'Ngum', 'Rong': 'Rong', 'Mae Klong': 'Mae Klong', 'Kapuas': 'Kapuas',
       'Cagayan': 'Cagayan', 'Irrawaddy Delta': 'Irrawaddy', 'Chindwin': 'Chindwin'}
rivers = {}
for f in json.load(open(SRC + '/ne_10m_rivers_lake_centerlines.geojson'))['features']:
    n = f['properties'].get('name')
    if n not in RIV or not f['geometry']: continue
    g = shape(f['geometry']).intersection(CLIP)
    if g.is_empty: continue
    rivers.setdefault(RIV[n], []).append(g)
# Small rivers Natural Earth lacks: hand-traced through places on their banks (approximate).
HAND = {
    'Ben Hai': [(106.50, 16.97), (106.62, 16.98), (106.78, 17.00), (106.90, 16.99), (107.00, 17.00), (107.06, 17.02), (107.11, 17.04)],
    'Thach Han': [(106.85, 16.55), (106.98, 16.62), (107.10, 16.70), (107.19, 16.75), (107.18, 16.82), (107.18, 16.90)],
    'Perfume': [(107.45, 16.25), (107.53, 16.40), (107.58, 16.47), (107.62, 16.52), (107.66, 16.56)],
    'Saigon': [(106.25, 11.75), (106.45, 11.30), (106.55, 11.05), (106.65, 10.90), (106.71, 10.78), (106.78, 10.68), (106.85, 10.55), (106.95, 10.40)],
    'Dong Nai': [(108.0, 11.75), (107.6, 11.45), (107.25, 11.20), (107.0, 11.05), (106.82, 10.95), (106.75, 10.80)],
    'Bassac': [(104.93, 11.55), (105.05, 11.10), (105.12, 10.70), (105.40, 10.45), (105.78, 10.03), (106.05, 9.75), (106.25, 9.55)],
    'Ma': [(103.95, 21.15), (104.45, 20.75), (104.85, 20.45), (105.30, 20.15), (105.62, 19.95), (105.80, 19.85), (105.95, 19.78)],
    'Clear River (Lo)': [(105.0, 22.8), (105.1, 22.3), (105.22, 21.82), (105.30, 21.50), (105.40, 21.30)],
}
for n, pts in HAND.items(): rivers.setdefault(n, []).append(LineString(pts))
riv_out = [{'name': n, 'd': path_of(unary_union(gs).simplify(TOL), False)} for n, gs in rivers.items()]
lakes = []
for f in json.load(open(SRC + '/ne_10m_lakes.geojson'))['features']:
    g = shape(f['geometry']).buffer(0)
    if not g.intersects(CLIP) or g.area < 0.004: continue
    lakes.append(path_of(g.intersection(CLIP).simplify(TOL)))

data = {
    'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1, 'width': W, 'height': round(H, 1),
    'units': units,
    'partition': path_of(partition, False),
    'partitionPts': [[round(x, 3), round(y, 3)] for x, y in (partition.coords if isinstance(partition, LineString) else [c for g in partition.geoms for c in g.coords])],
    'dmz': path_of(DMZ.simplify(0.004)),
    'regions': path_of(regions, False),
    'regionLabels': {'Tonkin': lab(tonkin.intersection(VN)), 'Annam': [108.15, 14.2], 'Cochinchina': lab(cochin.intersection(VN))},
    'corps': path_of(corps_lines, False),
    'corpsLabels': {k: lab(v) for k, v in cz.items()} | {'IV': lab(SVN.difference(unary_union(list(cz.values())).buffer(0.01)))},
    'thaiAnnex': path_of(thai),
    'rivers': riv_out,
    'lakes': [l for l in lakes if l],
}
with open(OUT, 'w') as fh:
    fh.write('// Generated by tools/build_map.py. Coastlines, borders, rivers and lakes from Natural Earth (public domain);\n')
    fh.write('// the 1954-1975 North/South Vietnam line from CShapes 2.0 (Schvitz et al. 2022). Mercator projection.\n')
    fh.write('window.VW_MAP = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('H', H, 'units', sum(len(u['d']) for u in units), 'rivers', sum(len(r['d']) for r in riv_out), 'partition', partition.geom_type, partition.length)
print(data['corpsLabels'], data['regionLabels'])
