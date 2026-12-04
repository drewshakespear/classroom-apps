# Builds mediterranean-war-map/map-1939.js from Natural Earth 1:10m data (public domain).
# Only needed if you want to change the map. Not used by the website itself.
#   1. Download ne_10m_admin_0_countries.geojson and ne_10m_admin_1_states_provinces.geojson
#      from https://github.com/nvkelso/natural-earth-vector/tree/master/geojson into a folder.
#   2. pip install shapely
#   3. python build_map.py <that folder> ../map-1939.js
#
# Output:
#   units   = 1939 political units (drawn as borders, coloured by 1939 ruler)
#   regions = pieces of units whose CONTROL changed at different times during the war
#             (Libya in coastal strips, Italy by province, France by zone ...).
#             Who held each region in each month is in control.js, not here.
import json, math, sys
from shapely.geometry import shape, box, Polygon, Point
from shapely.ops import unary_union, transform
NE = sys.argv[1]; OUT = sys.argv[2]
a0 = json.load(open(NE + '/ne_10m_admin_0_countries.geojson'))['features']
a1 = json.load(open(NE + '/ne_10m_admin_1_states_provinces.geojson'))['features']

LON0, LON1, LAT0, LAT1 = -20.0, 62.0, -2.0, 50.0
W = 2400.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))
CLIP = box(LON0 - 0.5, LAT0 - 0.5, LON1 + 0.5, LAT1 + 0.5)

def C(*codes): return unary_union([shape(f['geometry']).buffer(0) for f in a0 if f['properties']['ADM0_A3'] in codes])
def P(code, names):
    gs = [shape(f['geometry']).buffer(0) for f in a1
          if f['properties']['adm0_a3'] == code and (f['properties']['name'] or '') in names]
    missing = set(names) - {(f['properties']['name'] or '') for f in a1 if f['properties']['adm0_a3'] == code}
    if missing: print('WARNING missing admin-1', code, missing)
    return unary_union(gs)
def lonband(a, b, lat_min=-90, lat_max=90): return box(a, lat_min, b, lat_max)
def ellipse(lon, lat, rx, ry, n=48):
    return Polygon([(lon + rx * math.cos(2 * math.pi * i / n), lat + ry * math.sin(2 * math.pi * i / n)) for i in range(n)])
def ring_poly(pts): return Polygon(pts).buffer(0)

# ---------------------------------------------------------------- special pieces
italy_julian = C('SVN', 'HRV').intersection(ring_poly([(12.9, 46.7), (13.72, 46.55), (14.05, 46.2), (14.28, 45.8),
    (14.45, 45.32), (14.3, 44.6), (12.9, 44.6)]))                      # Istria & Julian March were Italian in 1939
dodecanese = P('GRC', ['Notio Aigaio']).intersection(box(26.25, 35.35, 30.5, 37.45))
dobruja_s = P('BGR', ['Dobrich', 'Silistra'])                         # Southern Dobruja was Romanian until Sept 1940
pl_east = P('UKR', ["L'viv", "Ternopil'", "Ivano-Frankivs'k", 'Volyn', 'Rivne'])  # eastern Poland in 1939
bukovina = P('UKR', ['Chernivtsi'])                                   # Romanian in 1939
ruthenia = P('UKR', ['Transcarpathia'])                               # Hungarian from March 1939
sp_morocco = C('MAR').intersection(ring_poly([(-6.45, 34.92), (-5.4, 34.78), (-4.3, 34.97), (-3.2, 34.78), (-2.33, 35.08),
    (-2.2, 36.2), (-6.45, 36.2)]))
tangier = C('MAR').intersection(box(-5.98, 35.62, -5.55, 35.82))
sp_morocco = sp_morocco.difference(tangier)
ifni = C('MAR').intersection(box(-10.45, 29.05, -9.85, 29.62))
cape_juby = C('MAR').intersection(box(-13.5, 27.6, -8.67, 28.72))
fr_morocco = C('MAR').difference(sp_morocco).difference(tangier).difference(ifni).difference(cape_juby)
yemen_s_names = ['Abyan', "Al Dali'", 'Al Mahrah', 'Hadramawt', 'Lahij', 'Shabwah', '`Adan']
aden = P('YEM', yemen_s_names)
yemen = C('YEM').difference(aden.buffer(0.001))

# ---------------------------------------------------------------- 1939 units
# (id, 1939 name, 1939 ruling power, geometry, [(region id, mask)])  -- masks are applied in order,
# the rest of the unit becomes a region with the unit's own id.
U = []
def unit(uid, name, grp, geom, splits=None): U.append((uid, name, grp, geom, splits or []))

# Europe
unit('spain', 'Spain', 'es', C('ESP', 'AND'))
unit('portugal', 'Portugal', 'pt', C('PRT'))
unit('gibraltar', 'Gibraltar (U.K.)', 'uk', C('GIB'))
fr = C('FRA', 'MCO')
fr_alsace = P('FRA', ['Bas-Rhin', 'Moselle']); fr_hautrhin = P('FRA', ['Haute-Rhin'])
fr_corsica = P('FRA', ['Corse-du-Sud', 'Haute-Corse'])
fr_itzone = P('FRA', ['Alpes-Maritimes', 'Var', 'Alpes-de-Haute-Provence', 'Hautes-Alpes', 'Savoie', 'Haute-Savoie', 'Isère', 'Drôme'])
fr_normandy = P('FRA', ['Calvados', 'Manche'])
fr_ne_sep = P('FRA', ['Meuse', 'Meurthe-et-Moselle', 'Haute-Marne', 'Haute-Saône', 'Doubs'])
fr_vosges = P('FRA', ['Vosges']); fr_belfort = P('FRA', ['Territoire de Belfort'])
free_zone = ring_poly([(-1.75, 42.9), (-1.3, 43.15), (-0.55, 43.9), (-0.25, 44.6), (0.1, 45.3), (0.6, 45.9), (0.75, 46.4),
    (1.0, 47.12), (2.0, 47.25), (2.6, 46.95), (3.3, 46.6), (4.1, 46.45), (4.85, 46.75), (5.5, 46.85), (6.05, 46.42),
    (7.3, 46.45), (8.0, 45.8), (8.2, 43.5), (6.0, 42.6), (3.0, 41.9), (0.0, 42.2)])
pockets = [('fr_lorient', ellipse(-3.37, 47.74, 0.28, 0.17)), ('fr_stnazaire', ellipse(-2.2, 47.27, 0.34, 0.2)),
           ('fr_larochelle', ellipse(-1.15, 46.16, 0.26, 0.17)), ('fr_royan', ellipse(-1.03, 45.62, 0.22, 0.14))]
unit('france', 'France', 'fr', fr.difference(fr_corsica), [
    ('fr_alsace', fr_alsace), ('fr_hautrhin', fr_hautrhin), ('fr_itzone', fr_itzone), ('fr_normandy', fr_normandy),
    ('fr_ne', fr_ne_sep), ('fr_vosges', fr_vosges), ('fr_belfort', fr_belfort)] + pockets +
    [('fr_free', free_zone)])               # remainder = 'france' = occupied zone
unit('corsica', 'Corsica (France)', 'fr', fr_corsica)
unit('swiss', 'Switzerland', 'ot', C('CHE', 'LIE'))
unit('belgium', 'Belgium', 'ot', C('BEL'))
unit('lux', 'Luxembourg', 'ot', C('LUX'))
unit('reich', 'Greater German Reich', 'de', C('DEU', 'AUT', 'CZE'))
unit('slovakia', 'Slovakia', 'de', C('SVK'))
unit('poland', 'Poland', 'ot', unary_union([C('POL'), pl_east]), [('pl_east', pl_east)])
unit('hungary', 'Hungary', 'ot', unary_union([C('HUN'), ruthenia]))
unit('romania', 'Romania', 'ot', unary_union([C('ROU', 'MDA'), dobruja_s, bukovina]),
     [('ro_bessarabia', unary_union([C('MDA'), bukovina])), ('ro_dobruja', dobruja_s)])
unit('bulgaria', 'Bulgaria', 'ot', C('BGR').difference(dobruja_s.buffer(0.001)))
ita = C('ITA', 'SMR', 'VAT')
prov = lambda *n: P('ITA', list(n))
it_sicily = prov('Agrigento', 'Caltanissetta', 'Catania', 'Enna', 'Messina', 'Palermo', 'Ragusa', 'Siracusa', 'Trapani')
it_sard = prov('Cagliari', 'Carbonia-Iglesias', 'Medio Campidano', 'Nuoro', 'Ogliastra', 'Olbia-Tempio', 'Oristrano', 'Sassari')
pantelleria = ita.intersection(box(11.85, 36.65, 12.1, 36.9)).union(ita.intersection(box(12.3, 35.4, 12.9, 35.9)))
unit('sicily', 'Sicily (Italy)', 'it', it_sicily.difference(pantelleria), [])
unit('sardinia', 'Sardinia (Italy)', 'it', it_sard)
anzio = ellipse(12.66, 41.47, 0.24, 0.17)
unit('italy', 'Italy', 'it', unary_union([ita.difference(it_sicily).difference(it_sard), pantelleria, italy_julian]), [
    ('it_pantelleria', pantelleria), ('it_julian', unary_union([italy_julian, prov('Trieste', 'Gorizia')])),
    ('it_anzio', ita.intersection(anzio)),
    ('it_4309', prov('Reggio Calabria', 'Vibo Valentia', 'Catanzaro', 'Crotene', 'Cosenza', 'Matera', 'Potenza', 'Taranto',
        'Brindisi', 'Lecce', 'Bari', 'Barletta-Andria Trani', 'Foggia', 'Salerno')),
    ('it_4310', prov('Napoli', 'Avellino', 'Benevento', 'Caserta', 'Campobasso', 'Isernia')),
    ('it_4405', prov('Latina', 'Frosinone')),
    ('it_4406', prov('Roma', 'Rieti', "L'Aquila", 'Chieti', 'Pescara', 'Teramo', 'Viterbo', 'Terni', 'Grosseto', 'Perugia',
        'Ascoli Piceno', 'Fermo', 'Macerata')),
    ('it_4407', prov('Siena', 'Arezzo', 'Livorno', 'Ancona')),
    ('it_4408', prov('Firenze', 'Prato')),
    ('it_4409', prov('Pisa', 'Lucca', 'Pistoia', 'Pesaro e Urbino', 'Rimini')),
    ('it_4411', prov('Forlì-Cesena')), ('it_4412', prov('Ravenna'))])   # remainder 'italy' = the north
unit('malta', 'Malta (U.K.)', 'uk', C('MLT'))
alb_s = ring_poly([(19.0, 40.62), (20.0, 40.45), (20.5, 40.78), (21.2, 40.9), (21.2, 39.5), (19.0, 39.5)])
unit('albania', 'Albania (Italy)', 'it', C('ALB'), [('al_south', alb_s)])
yu = unary_union([C('SVN', 'HRV').difference(italy_julian), C('BIH', 'SRB', 'MNE', 'MKD', 'KOS')])
unit('yugoslavia', 'Yugoslavia', 'ot', yu, [
    ('yu_slo_n', C('SVN').difference(italy_julian).intersection(box(13, 46.17, 17, 47))),
    ('yu_slo_s', C('SVN').difference(italy_julian)), ('yu_cro', C('HRV').difference(italy_julian)), ('yu_bos', C('BIH')),
    ('yu_backa', P('SRB', ['Severno-Backi', 'Zapadno-Backi', 'Južno-Backi'])), ('yu_mne', C('MNE')),
    ('yu_kos', C('KOS')), ('yu_mac', C('MKD'))])                       # remainder 'yugoslavia' = Serbia & Banat
grc = C('GRC')
crete = P('GRC', ['Kriti'])
unit('greece', 'Greece', 'ot', grc.difference(dodecanese).difference(crete), [
    ('gr_thrace', P('GRC', ['Anatoliki Makedonia kai Thraki'])),
    ('gr_german', P('GRC', ['Kentriki Makedonia', 'Ayion Oros', 'Attiki', 'Voreio Aigaio']))])
unit('crete', 'Crete (Greece)', 'ot', crete, [('crete_w', box(23.0, 34.5, 24.25, 36))])
unit('dodecanese', 'Dodecanese Islands (Italy)', 'it', dodecanese)
unit('turkey', 'Turkey', 'ot', C('TUR'))
unit('cyprus', 'Cyprus (U.K.)', 'uk', C('CYP', 'CYN', 'ESB', 'WSB'))
ussr = unary_union([C('RUS', 'UKR', 'BLR', 'GEO', 'ARM', 'AZE', 'KAZ', 'TKM', 'UZB').difference(unary_union([pl_east, bukovina, ruthenia]).buffer(0.001))])
unit('ussr', 'Soviet Union', 'su', ussr, [
    ('su_crimea', P('RUS', ['Crimea', 'Sevastopol'])),
    ('su_cauc', P('RUS', ['Krasnodar', 'Adygey', "Stavropol'", 'Karachay-Cherkess', 'Kabardin-Balkar', 'Kalmyk', 'Rostov'])),
    ('su_ukr_w', P('UKR', ['Odessa', 'Mykolayiv', 'Vinnytsya', 'Kirovohrad', "Khmel'nyts'kyy", 'Zhytomyr', 'Kiev', 'Kiev City', 'Cherkasy'])),
    ('su_ukr_e', P('UKR', ["Dnipropetrovs'k", "Donets'k", "Luhans'k", 'Zaporizhzhya', 'Kharkiv', 'Poltava', 'Sumy', 'Chernihiv', 'Kherson']))])

# Middle East
unit('egypt', 'Kingdom of Egypt', 'ot', C('EGY'), [
    ('eg_e3', lonband(24, 25.9, 29.0)), ('eg_e2', lonband(25.9, 27.0, 29.0)), ('eg_e1', lonband(27.0, 28.95, 29.0))])
unit('palestine', 'Palestine (British Mandate)', 'uk', C('ISR', 'PSX'))
unit('transjordan', 'Transjordan (British Mandate)', 'uk', C('JOR'))
unit('syria', 'Syria (French Mandate)', 'fr', C('SYR'))
unit('lebanon', 'Lebanon (French Mandate)', 'fr', C('LBN'))
unit('iraq', 'Kingdom of Iraq', 'ot', C('IRQ'))
unit('iran', 'Iran', 'ot', C('IRN'), [('iran_n', P('IRN', ['East Azarbaijan', 'West Azarbaijan', 'Ardebil', 'Zanjan', 'Gilan',
    'Mazandaran', 'Golestan', 'Qazvin', 'North Khorasan', 'Razavi Khorasan']))])
unit('saudi', 'Saudi Arabia', 'ot', C('SAU'))
unit('yemen', 'Kingdom of Yemen', 'ot', yemen)
unit('aden', 'Aden Protectorate (U.K.)', 'uk', aden)
unit('oman', 'Muscat and Oman', 'ot', C('OMN'))
unit('trucial', 'Trucial States (U.K.)', 'uk', C('ARE'))
unit('qatar', 'Qatar (U.K.)', 'uk', C('QAT'))
unit('bahrain', 'Bahrain (U.K.)', 'uk', C('BHR'))
unit('kuwait', 'Kuwait (U.K.)', 'uk', C('KWT'))
unit('afghanistan', 'Afghanistan', 'ot', C('AFG'))
unit('india', 'British India', 'uk', C('PAK'))

# North Africa
unit('frmorocco', 'French Morocco', 'fr', fr_morocco)
unit('spmorocco', 'Spanish Morocco', 'es', unary_union([sp_morocco, C('SPI')]))
unit('tangier', 'Tangier (International Zone)', 'ot', tangier)
unit('ifni', 'Ifni (Spain)', 'es', ifni)
unit('spsahara', 'Spanish Sahara', 'es', unary_union([C('SAH'), cape_juby]))
unit('algeria', 'Algeria (France)', 'fr', C('DZA'))
tun_w = ring_poly([(7.0, 37.8), (9.6, 37.8), (9.6, 36.4), (9.4, 35.8), (9.2, 35.0), (9.2, 34.2), (8.7, 33.3), (7.0, 32.6)])
unit('tunisia', 'Tunisia (France)', 'fr', C('TUN'), [
    ('tn_wn', tun_w.intersection(box(5, 35.6, 12, 38))), ('tn_ws', tun_w),
    ('tn_s', box(5, 29, 12, 34.0)), ('tn_c', box(5, 34.0, 12, 36.05))])        # remainder 'tunisia' = Tunis & Bizerte
tobruk = ellipse(23.96, 32.03, 0.22, 0.17)
unit('libya', 'Libya (Italy)', 'it', C('LBY'), [
    ('ly_tobruk', tobruk), ('ly_tobruk_strip', lonband(23.0, 26.0, 28.0)), ('ly_benghazi', lonband(19.8, 23.0, 28.0)),
    ('ly_sirte', lonband(17.5, 19.8, 28.0)), ('ly_kufra', lonband(20.5, 30, -90, 28.0)), ('ly_fezzan', lonband(0, 20.5, -90, 28.0))])
                                                                       # remainder 'libya' = Tripolitania
# Africa south of the Sahara
unit('fwa', 'French West Africa', 'fr', C('MRT', 'SEN', 'MLI', 'NER', 'GIN', 'CIV', 'BFA', 'BEN'))
unit('togo', 'Togo (French Mandate)', 'fr', C('TGO'))
unit('fea', 'French Equatorial Africa', 'fr', C('TCD', 'CAF', 'COG'))
unit('gabon', 'Gabon (French Equatorial Africa)', 'fr', C('GAB'))
unit('cameroun', 'Cameroun (French Mandate)', 'fr', C('CMR'))
unit('gambia', 'Gambia (U.K.)', 'uk', C('GMB'))
unit('sleone', 'Sierra Leone (U.K.)', 'uk', C('SLE'))
unit('goldcoast', 'Gold Coast (U.K.)', 'uk', C('GHA'))
unit('nigeria', 'Nigeria (U.K.)', 'uk', C('NGA'))
unit('liberia', 'Liberia', 'ot', C('LBR'))
unit('ptguinea', 'Portuguese Guinea', 'pt', C('GNB'))
unit('spguinea', 'Spanish Guinea', 'es', C('GNQ'))
unit('saotome', 'São Tomé (Portugal)', 'pt', C('STP'))
unit('congo', 'Belgian Congo', 'be', C('COD', 'RWA', 'BDI'))
unit('sudan', 'Anglo-Egyptian Sudan', 'uk', C('SDN', 'SDS'), [('sd_kassala', ellipse(36.4, 15.45, 0.45, 0.4))])
unit('kenya', 'Kenya Colony (U.K.)', 'uk', C('KEN'))
unit('uganda', 'Uganda (U.K.)', 'uk', C('UGA'))
unit('tanganyika', 'Tanganyika (U.K.)', 'uk', C('TZA'))
unit('ethiopia', 'Ethiopia (Italian East Africa)', 'it', C('ETH'), [('et_gondar', ellipse(37.47, 12.6, 1.0, 0.9))])
unit('eritrea', 'Eritrea (Italian East Africa)', 'it', C('ERI'))
unit('itsomali', 'Italian Somaliland (Italian East Africa)', 'it', C('SOM'))
unit('brsomali', 'British Somaliland', 'uk', C('SOL'))
unit('frsomali', 'French Somaliland', 'fr', C('DJI'))

# ---------------------------------------------------------------- output
def proj(lon, lat): return ((math.radians(lon - LON0)) * K, (YTOP - ym(lat)) * K)
def path(g):
    parts = []
    polys = list(g.geoms) if hasattr(g, 'geoms') else [g]
    flat = []
    for p in polys:
        if p.geom_type == 'Polygon': flat.append(p)
        elif p.geom_type == 'MultiPolygon': flat += list(p.geoms)
    for p in flat:
        for ring in [p.exterior] + list(p.interiors):
            pts = [(round(x * 10), round(y * 10)) for x, y in ring.coords]
            dedup = [pts[0]]
            for q in pts[1:]:
                if q != dedup[-1]: dedup.append(q)
            if len(dedup) < 4: continue
            s = 'M%s %s' % (dedup[0][0] / 10, dedup[0][1] / 10)
            px, py = dedup[0]; rel = []
            for x, y in dedup[1:-1]:
                rel.append('%g %g' % ((x - px) / 10, (y - py) / 10)); px, py = x, y
            parts.append(s + 'l' + ' '.join(rel).replace(' -', '-') + 'z')
    return ''.join(parts)
def screen(g, tol):
    g = g.buffer(0).intersection(CLIP)
    if g.is_empty: return None
    return transform(lambda x, y, z=None: proj(x, y), g).simplify(tol, preserve_topology=True)

units_out, regions_out = [], []
for uid, name, grp, geom, splits in U:
    g = screen(geom, 0.25)
    if g is None or g.is_empty: print('empty unit', uid); continue
    units_out.append({'id': uid, 'name': name, 'group': grp, 'd': path(g)})
    rest = geom.buffer(0)
    pieces = []
    for rid, mask in splits:
        piece = rest.intersection(mask.buffer(0))
        if piece.is_empty or piece.area < 1e-6: print('empty region', rid); continue
        pieces.append((rid, piece)); rest = rest.difference(mask.buffer(0))
    if pieces:
        if not rest.is_empty and rest.area > 1e-6: pieces.append((uid, rest))
        for rid, piece in pieces:
            pg = screen(piece, 0.25)
            if pg is None or pg.is_empty: print('empty region (clip)', rid); continue
            regions_out.append({'id': rid, 'unit': uid, 'd': path(pg)})
    else:
        regions_out.append({'id': uid, 'unit': uid})          # same shape as the unit
js = ('// Generated by tools/build_map.py from Natural Earth 1:10m data (public domain, naturalearthdata.com),\n'
      '// regrouped into 1939 political units. Mercator projection.\n'
      'window.MAP_1939 = ' + json.dumps({'lon0': LON0, 'lon1': LON1, 'lat0': LAT0, 'lat1': LAT1, 'width': W, 'height': round(H, 1),
      'units': units_out, 'regions': regions_out}, separators=(',', ':'), ensure_ascii=False) + ';\n')
open(OUT, 'w', encoding='utf-8').write(js)
print('units', len(units_out), 'regions', len(regions_out), 'bytes', len(js.encode()))
