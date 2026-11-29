# Builds pacific-war-map/map-1939.js from Natural Earth 1:10m data (public domain).
# Only needed if you want to change the map. Not used by the website itself.
#   1. Download ne_10m_admin_0_countries.geojson and ne_10m_admin_1_states_provinces.geojson
#      from https://github.com/nvkelso/natural-earth-vector/tree/master/geojson into a folder.
#   2. pip install shapely
#   3. python build_map.py <that folder> ../map-1939.js
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
NE = sys.argv[1]; OUT = sys.argv[2]
a0 = json.load(open(NE + '/ne_10m_admin_0_countries.geojson'))['features']
a1 = json.load(open(NE + '/ne_10m_admin_1_states_provinces.geojson'))['features']

LON0, LON1, LAT0, LAT1 = 58.0, 278.0, -38.0, 63.0
W = 2650.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi/4 + math.radians(lat)/2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))

def shift(g):
    """Move western-hemisphere polygons +360 so the Pacific is continuous."""
    polys = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g]
    out = []
    for p in polys:
        if p.bounds[2] <= 0.0001:
            p = affinity.translate(p, 360, 0)
        out.append(p)
    return unary_union(out)

def C(code):  return unary_union([shape(f['geometry']) for f in a0 if f['properties']['ADM0_A3'] == code])
def P(code, names=None, exclude=None):
    gs = []
    for f in a1:
        p = f['properties']
        if p['adm0_a3'] != code: continue
        if names is not None and p['name'] not in names: continue
        if exclude is not None and p['name'] in exclude: continue
        gs.append(shape(f['geometry']).buffer(0))
    return unary_union(gs)

# --- splits ---------------------------------------------------------------
china = C('CHN')
manchu_cut = Polygon([(115.3,54),(140,54),(140,38.0),(122.5,38.3),(121,38.6),(119.8,39.9),(118.5,40.2),
    (117.0,40.4),(115.9,40.9),(116.5,41.8),(117.5,42.5),(117.8,43.4),(119.0,44.6),(119.8,45.6),
    (119.7,46.6),(117.8,46.6),(115.6,47.3)])
manchukuo = china.intersection(manchu_cut)
roc = china.difference(manchu_cut)

sakh = P('RUS', ['Sakhalin'])
jp_north = sakh.intersection(unary_union([box(130,40,160,50.0), box(145.3,40,160,52)]))
ussr = unary_union([C('RUS').difference(P('RUS', ['Tuva'])).difference(jp_north.buffer(0.001)), C('KAZ'), C('UZB'), C('TKM'), C('TJK'), C('KGZ'), C('KAB')])
tuva = P('RUS', ['Tuva'])

papua_names = ['Western','Gulf','Central','National Capital District','Milne Bay','Northern','Southern Highlands']
png = C('PNG'); papua = png.intersection(P('PNG', papua_names).buffer(0.01)); newguinea = png.difference(papua)
mys = C('MYS')
sabah = mys.intersection(P('MYS', ['Sabah']).buffer(0.01))
sarawak = mys.intersection(P('MYS', ['Sarawak','Labuan']).buffer(0.01)).difference(sabah)
malaya = unary_union([mys.difference(sabah).difference(sarawak), C('SGP')])
usa = C('USA')
alaska = usa.intersection(P('USA', ['Alaska']).buffer(0.01))
hawaii = usa.intersection(P('USA', ['Hawaii']).buffer(0.01))
us48 = usa.difference(alaska).difference(hawaii)

U = lambda *codes: unary_union([C(c) for c in codes])
# id, 1939 name, ruling-power group, geometry
units = [
  ('us48','United States','us', us48), ('alaska','Territory of Alaska','us', alaska),
  ('hawaii','Territory of Hawaii','us', hawaii), ('usmi','U.S. islands','us', U('UMI')),
  ('guam','Guam (U.S.)','us', U('GUM')), ('asamoa','American Samoa (U.S.)','us', U('ASM')),
  ('phil','Commonwealth of the Philippines (U.S.)','us', U('PHL')),
  ('japan','Empire of Japan','jp', unary_union([C('JPN'), jp_north])),
  ('korea','Korea (Japan)','jp', U('PRK','KOR')), ('formosa','Formosa (Japan)','jp', U('TWN')),
  ('mandate','South Seas Mandate (Japan)','jp', U('MNP','FSM','PLW','MHL')),
  ('manchukuo','Manchukuo (Japanese puppet state)','jp', manchukuo),
  ('china','Republic of China','cn', roc),
  ('hk','Hong Kong (U.K.)','uk', U('HKG')), ('macau','Macau (Portugal)','pt', U('MAC')),
  ('ussr','Soviet Union','su', ussr), ('tuva','Tannu Tuva','ot', tuva), ('mongolia','Mongolia','ot', U('MNG')),
  ('indochina','French Indochina','fr', U('VNM','LAO','KHM')), ('siam','Thailand (Siam)','ot', U('THA')),
  ('burma','Burma (U.K.)','uk', U('MMR')), ('india','British India','uk', U('IND','BGD','PAK','KAS')),
  ('nepal','Nepal','ot', U('NPL')), ('bhutan','Bhutan','ot', U('BTN')),
  ('malaya','British Malaya','uk', malaya), ('sarawak','Sarawak (U.K.)','uk', sarawak),
  ('nborneo','British North Borneo','uk', sabah), ('brunei','Brunei (U.K.)','uk', U('BRN')),
  ('dei','Netherlands East Indies','nl', U('IDN')), ('ptimor','Portuguese Timor','pt', U('TLS')),
  ('australia','Australia','uk', U('AUS','CSI','ATC','NFK')),
  ('papua','Territory of Papua (Australia)','uk', papua),
  ('newguinea','Territory of New Guinea (Australia)','uk', newguinea),
  ('solomons','British Solomon Islands','uk', U('SLB')), ('nhebrides','New Hebrides (U.K. & France)','fr', U('VUT')),
  ('newcal','New Caledonia (France)','fr', U('NCL')), ('fiji','Fiji (U.K.)','uk', U('FJI')),
  ('geic','Gilbert & Ellice Islands (U.K.)','uk', U('KIR','TUV')), ('nauru','Nauru (Australia)','uk', U('NRU')),
  ('wsamoa','Western Samoa (New Zealand)','uk', U('WSM')), ('tonga','Tonga (U.K.)','uk', U('TON')),
  ('nz','New Zealand','uk', U('NZL','COK','NIU')), ('frpac','French Oceania','fr', U('PYF','WLF','CLP')),
  ('pitcairn','Pitcairn (U.K.)','uk', U('PCN')), ('xmas','Christmas Island (U.K.)','uk', U('IOA')),
  ('ceylon','Ceylon (U.K.)','uk', U('LKA')), ('afghanistan','Afghanistan','ot', U('AFG')), ('iran','Iran','ot', U('IRN')),
  ('oman','Muscat and Oman','ot', U('OMN')), ('maldives','Maldive Islands (U.K.)','uk', U('MDV')),
  ('guatemala','Guatemala','ot', U('GTM')), ('bhonduras','British Honduras','uk', U('BLZ')), ('salvador','El Salvador','ot', U('SLV')),
  ('honduras','Honduras','ot', U('HND')), ('nicaragua','Nicaragua','ot', U('NIC')), ('costarica','Costa Rica','ot', U('CRI')),
  ('cuba','Cuba','ot', U('CUB')), ('panama','Panama','ot', U('PAN')), ('ioc','British Indian Ocean islands','uk', U('IOT','MUS')), ('atf','French islands','fr', U('ATF')), ('galapagos','Ecuador','ot', U('ECU')), ('chile','Chile','ot', U('CHL')),
  ('canada','Canada','uk', U('CAN')), ('mexico','Mexico','ot', U('MEX')),
]
clip = box(LON0, LAT0, LON1, LAT1)

def proj(lon, lat):
    return ((math.radians(lon - LON0)) * K, (YTOP - ym(lat)) * K)

def path(g):
    parts = []
    polys = list(g.geoms) if g.geom_type == 'MultiPolygon' else [g] if g.geom_type == 'Polygon' else \
            [x for x in getattr(g, 'geoms', []) if x.geom_type in ('Polygon','MultiPolygon')]
    flat = []
    for p in polys:
        flat += list(p.geoms) if p.geom_type == 'MultiPolygon' else [p]
    for p in flat:
        for ring in [p.exterior] + list(p.interiors):
            pts = [(round(x*10), round(y*10)) for x, y in ring.coords]
            dedup = [pts[0]]
            for q in pts[1:]:
                if q != dedup[-1]: dedup.append(q)
            if len(dedup) < 4: continue
            s = 'M%s %s' % (dedup[0][0]/10, dedup[0][1]/10)
            px, py = dedup[0]
            rel = []
            for x, y in dedup[1:-1]:
                rel.append('%g %g' % ((x-px)/10, (y-py)/10)); px, py = x, y
            parts.append(s + 'l' + ' '.join(rel).replace(' -', '-') + 'z')
    return ''.join(parts)

out = []
for uid, name, grp, g in units:
    g = shift(g.buffer(0)).intersection(clip)
    if g.is_empty: print('empty', uid); continue
    # project then simplify in screen units
    def pj(geom):
        from shapely.ops import transform
        return transform(lambda x, y, z=None: proj(x, y), geom)
    gp = pj(g).simplify(0.22, preserve_topology=True)
    # keep tiny islands visible: replace sub-pixel polygons with a small square-ish polygon
    d = path(gp)
    if d: out.append({'id': uid, 'name': name, 'group': grp, 'd': d})
js = ('// Generated from Natural Earth 1:10m data (public domain, naturalearthdata.com),\n'
      '// regrouped into 1939 political units. Mercator, Pacific-centred.\n'
      'window.MAP_1939 = ' + json.dumps({'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1,
      'width': W, 'height': round(H, 1), 'units': out}, separators=(',', ':')) + ';\n')
open(OUT, 'w').write(js)
