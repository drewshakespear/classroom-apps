# Builds europe-war-map/map-1939.js from Natural Earth 1:10m data (public domain).
# Only needed if you want to change the map. Not used by the website itself.
#   1. Download ne_10m_admin_0_countries.geojson and ne_10m_admin_1_states_provinces.geojson
#      from https://github.com/nvkelso/natural-earth-vector/tree/master/geojson into a folder.
#   2. pip install shapely
#   3. python build_map.py <that folder> ../map-1939.js
#
# Output:
#   units   = 1939 political units (drawn as borders, coloured by 1939 ruler)
#   regions = pieces of units whose CONTROL changed at different times during the war
#             (the Soviet Union by province, France by zone, Germany by region ...).
#             Who held each region in each month is in control.js, not here.
# Many 1939 borders no longer exist (Poland, Finland, Germany, Romania ...); they are rebuilt here
# from modern provinces plus hand-drawn polygons, so they are approximate.
import json, math, sys
from shapely.geometry import shape, box, Polygon, MultiPolygon
from shapely.ops import unary_union, transform
NE = sys.argv[1]; OUT = sys.argv[2]
a0 = json.load(open(NE + '/ne_10m_admin_0_countries.geojson'))['features']
a1 = json.load(open(NE + '/ne_10m_admin_1_states_provinces.geojson'))['features']

LON0, LON1, LAT0, LAT1 = -45.0, 62.0, 27.0, 75.5
W = 2400.0
K = W / math.radians(LON1 - LON0)
def ym(lat): return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
YTOP = ym(LAT1)
H = K * (YTOP - ym(LAT0))
CLIP = box(LON0 - 0.5, LAT0 - 0.5, LON1 + 0.5, LAT1 + 0.5)

def C(*codes):
    gs = [shape(f['geometry']).buffer(0) for f in a0 if f['properties']['ADM0_A3'] in codes]
    found = {f['properties']['ADM0_A3'] for f in a0 if f['properties']['ADM0_A3'] in codes}
    if set(codes) - found: print('WARNING missing country', set(codes) - found)
    return unary_union(gs).intersection(CLIP)
def P(code, names):
    gs = [shape(f['geometry']).buffer(0) for f in a1
          if f['properties']['adm0_a3'] == code and (f['properties']['name'] or '') in names]
    missing = set(names) - {(f['properties']['name'] or '') for f in a1 if f['properties']['adm0_a3'] == code}
    if missing: print('WARNING missing admin-1', code, missing)
    return unary_union(gs).intersection(CLIP)
def lonband(a, b, lat_min=-90, lat_max=90): return box(a, lat_min, b, lat_max)
def ellipse(lon, lat, rx, ry, n=48):
    return Polygon([(lon + rx * math.cos(2 * math.pi * i / n), lat + ry * math.sin(2 * math.pi * i / n)) for i in range(n)])
def ring_poly(pts): return Polygon(pts).buffer(0)
def minus(g, *others): return g.difference(unary_union(others).buffer(0.001))

# ---------------------------------------------------------------- pieces of 1939 borders
# Germany's eastern lands in 1939 (now in Poland and Russia)
pol_ger = P('POL', ['West Pomeranian', 'Lubusz', 'Lower Silesian', 'Opole', 'Warmian-Masurian'])
pom_w = P('POL', ['Pomeranian']).intersection(box(15, 53, 17.62, 55.5))
danzig = P('POL', ['Pomeranian']).intersection(ring_poly([(18.42, 54.42), (18.62, 54.5), (18.95, 54.38), (19.4, 54.38), (19.45, 54.2),
    (19.0, 54.05), (18.55, 54.12), (18.42, 54.25)]))
sil_w = P('POL', ['Silesian']).intersection(ring_poly([(17.9, 49.95), (18.55, 50.05), (18.85, 50.33), (18.95, 50.55), (18.9, 50.95), (17.9, 50.95)]))
kalin = P('RUS', ['Kaliningrad'])
memel = P('LTU', ['Klaipedos'])
eprussia = unary_union([kalin, P('POL', ['Warmian-Masurian'])])
# Poland's eastern lands in 1939 (now in Belarus, Lithuania and Ukraine)
pl_ne_mask = ring_poly([(22, 56.6), (28.35, 56.2), (28.2, 55.75), (27.6, 55.15), (27.05, 54.4), (27.0, 53.9), (27.3, 53.3),
    (27.6, 52.5), (27.8, 51.4), (22, 51.4)])
pl_ne = C('BLR').intersection(pl_ne_mask)
vilnius = P('LTU', ['Vilniaus'])
pl_se = P('UKR', ["L'viv", "Ternopil'", "Ivano-Frankivs'k", 'Volyn', 'Rivne'])
# Romania's lands in 1939 (now in Moldova, Ukraine and Bulgaria)
transnistria = P('MDA', ['Transnistria', 'Stîngă Nistrului', 'Camenca'])
budjak = P('UKR', ['Odessa']).intersection(ring_poly([(28.2, 45.1), (28.2, 46.75), (29.0, 46.6), (29.6, 46.5), (30.05, 46.42),
    (30.35, 46.12), (30.1, 45.6), (29.8, 45.1)]))
bukovina = P('UKR', ['Chernivtsi'])
bessarabia = unary_union([minus(C('MDA'), transnistria), bukovina, budjak])
dobruja_s = P('BGR', ['Dobrich', 'Silistra'])
ruthenia = P('UKR', ['Transcarpathia'])
sk_south = C('SVK').intersection(ring_poly([(17.2, 47.8), (17.8, 48.15), (18.3, 48.3), (19.0, 48.3), (19.8, 48.42), (20.5, 48.58),
    (21.2, 48.78), (21.7, 48.72), (22.3, 48.62), (22.3, 47.5), (17.2, 47.5)]))
# Finland's lands in 1939 (now in Russia)
fi_isthmus = C('RUS').intersection(ring_poly([(27.5, 60.4), (29.97, 60.17), (30.25, 60.32), (30.55, 60.5), (31.0, 60.75),
    (31.6, 61.05), (32.05, 61.32), (31.7, 61.75), (31.2, 62.1), (30.7, 62.3), (29.0, 62.3), (27.5, 61.0)]))
fi_salla = C('RUS').intersection(ring_poly([(28.6, 66.3), (29.9, 66.55), (30.1, 67.0), (29.8, 67.45), (28.6, 67.45)]))
fi_petsamo = C('RUS').intersection(ring_poly([(28.3, 68.85), (28.9, 68.75), (29.6, 68.95), (30.6, 69.25), (31.0, 69.5),
    (31.9, 69.85), (32.2, 70.0), (32.2, 70.5), (28.3, 70.5)]))
fi_ceded = unary_union([fi_isthmus, fi_salla, fi_petsamo])
spain_mor = C('MAR').intersection(ring_poly([(-6.45, 34.92), (-5.4, 34.78), (-4.3, 34.97), (-3.2, 34.78), (-2.33, 35.08),
    (-2.2, 36.2), (-6.45, 36.2)]))
tangier = C('MAR').intersection(box(-5.98, 35.62, -5.55, 35.82))
spain_mor = spain_mor.difference(tangier)
cape_juby = C('MAR').intersection(box(-13.5, 27.0, -8.67, 28.72))
fr_morocco = C('MAR').difference(spain_mor).difference(tangier).difference(cape_juby)
italy_julian = C('SVN', 'HRV').intersection(ring_poly([(12.9, 46.7), (13.72, 46.55), (14.05, 46.2), (14.28, 45.8),
    (14.45, 45.32), (14.3, 44.6), (12.9, 44.6)]))
dodecanese = P('GRC', ['Notio Aigaio']).intersection(box(26.25, 35.35, 30.5, 37.45))

# ---------------------------------------------------------------- 1939 units
# (id, 1939 name, 1939 ruling power, geometry, [(region id, mask)]) -- masks are applied in order,
# the rest of the unit becomes a region with the unit's own id.
U = []
def unit(uid, name, grp, geom, splits=None): U.append((uid, name, grp, geom, splits or []))

# --- British Isles & North Atlantic
unit('uk', 'United Kingdom', 'uk', C('GBR', 'IMN'))
unit('channel', 'Channel Islands (U.K.)', 'uk', C('GGY', 'JEY'))
unit('ireland', 'Ireland', 'ot', C('IRL'))
unit('iceland', 'Iceland', 'dk', C('ISL'))
unit('faroe', 'Faroe Islands (Denmark)', 'dk', C('FRO'))
unit('greenland', 'Greenland (Denmark)', 'dk', C('GRL'))
# --- Scandinavia & Finland
unit('norway', 'Norway', 'ot', C('NOR'), [('no_north', P('NOR', ['Nordland', 'Troms'])), ('no_finnmark', P('NOR', ['Finnmark']))])
unit('sweden', 'Sweden', 'ot', C('SWE'))
unit('denmark', 'Denmark', 'dk', C('DNK'))
fin = unary_union([C('FIN', 'ALD'), fi_ceded])
unit('finland', 'Finland', 'ot', fin, [('fi_karelia', fi_isthmus), ('fi_petsamo', fi_petsamo), ('fi_salla', fi_salla),
    ('fi_lapland', P('FIN', ['Lapland']))])
# --- Western Europe
unit('netherlands', 'Netherlands', 'ot', C('NLD'), [('nl_south', P('NLD', ['Limburg', 'Noord-Brabant', 'Zeeland'])),
    ('nl_east', P('NLD', ['Gelderland', 'Overijssel', 'Drenthe', 'Groningen', 'Friesland']))])
unit('belgium', 'Belgium', 'ot', C('BEL'), [('be_ardennes', P('BEL', ['Luxembourg']))])
unit('lux', 'Luxembourg', 'ot', C('LUX'))
fr = C('FRA', 'MCO')
fr_corsica = P('FRA', ['Corse-du-Sud', 'Haute-Corse'])
fr_alsace = P('FRA', ['Bas-Rhin', 'Moselle']); fr_hautrhin = P('FRA', ['Haute-Rhin'])
fr_itzone = P('FRA', ['Alpes-Maritimes', 'Var', 'Alpes-de-Haute-Provence', 'Hautes-Alpes', 'Savoie', 'Haute-Savoie', 'Isère', 'Drôme'])
fr_normandy = P('FRA', ['Calvados', 'Manche', 'Orne'])
fr_brittany = P('FRA', ['Finistère', "Côtes-d'Armor", 'Morbihan', 'Ille-et-Vilaine', 'Mayenne', 'Sarthe'])
fr_north = P('FRA', ['Nord', 'Pas-de-Calais', 'Somme', 'Aisne', 'Ardennes', 'Oise', 'Seine-Maritime', 'Eure'])
fr_east = P('FRA', ['Meuse', 'Meurthe-et-Moselle', 'Haute-Marne', 'Haute-Saône', 'Doubs', 'Vosges', 'Territoire de Belfort', 'Marne', 'Aube', 'Jura'])
free_zone = ring_poly([(-1.75, 42.9), (-1.3, 43.15), (-0.55, 43.9), (-0.25, 44.6), (0.1, 45.3), (0.6, 45.9), (0.75, 46.4),
    (1.0, 47.12), (2.0, 47.25), (2.6, 46.95), (3.3, 46.6), (4.1, 46.45), (4.85, 46.75), (5.5, 46.85), (6.05, 46.42),
    (7.3, 46.45), (8.0, 45.8), (8.2, 43.5), (6.0, 42.6), (3.0, 41.9), (0.0, 42.2)])
pockets = [('fr_dunkirk', ellipse(2.3, 51.0, 0.3, 0.13)), ('fr_lorient', ellipse(-3.37, 47.74, 0.28, 0.17)),
           ('fr_stnazaire', ellipse(-2.2, 47.27, 0.34, 0.2)), ('fr_larochelle', ellipse(-1.15, 46.16, 0.26, 0.17)),
           ('fr_royan', ellipse(-1.03, 45.62, 0.22, 0.14))]
unit('france', 'France', 'fr', fr.difference(fr_corsica), pockets + [
    ('fr_alsace', fr_alsace), ('fr_hautrhin', fr_hautrhin), ('fr_itzone', fr_itzone), ('fr_normandy', fr_normandy),
    ('fr_brittany', fr_brittany), ('fr_north', fr_north), ('fr_east', fr_east), ('fr_free', free_zone)])
unit('corsica', 'Corsica (France)', 'fr', fr_corsica)
unit('swiss', 'Switzerland', 'ot', C('CHE', 'LIE'))
unit('spain', 'Spain', 'es', C('ESP', 'AND'))
unit('portugal', 'Portugal', 'pt', C('PRT'))
unit('gibraltar', 'Gibraltar (U.K.)', 'uk', C('GIB'))
# --- Germany & Central Europe
deu = C('DEU')
reich = unary_union([deu, C('AUT'), pol_ger, pom_w, sil_w, kalin, memel])
unit('reich', 'Germany', 'de', reich, [
    ('de_eprussia', eprussia), ('de_memel', memel), ('de_pomerania', unary_union([P('POL', ['West Pomeranian']), pom_w])),
    ('de_silesia', unary_union([P('POL', ['Lower Silesian', 'Opole', 'Lubusz']), sil_w])),
    ('de_aachen', deu.intersection(ellipse(6.15, 50.72, 0.32, 0.2))),
    ('de_rhineland', unary_union([P('DEU', ['Rheinland-Pfalz', 'Saarland']), P('DEU', ['Nordrhein-Westfalen']).intersection(lonband(0, 6.75))])),
    ('de_west', P('DEU', ['Nordrhein-Westfalen', 'Hessen'])), ('de_north', P('DEU', ['Niedersachsen', 'Bremen', 'Hamburg', 'Schleswig-Holstein'])),
    ('de_south', P('DEU', ['Bayern', 'Baden-Württemberg'])), ('de_central', P('DEU', ['Thüringen', 'Sachsen-Anhalt'])),
    ('de_saxony', P('DEU', ['Sachsen'])), ('de_berlin', P('DEU', ['Berlin'])), ('de_brandenburg', P('DEU', ['Brandenburg'])),
    ('at_east', P('AUT', ['Wien', 'Niederösterreich', 'Burgenland', 'Steiermark'])), ('at_west', C('AUT'))])
    # remainder 'reich' = Mecklenburg & Pomerania west of the Oder
unit('danzig', 'Free City of Danzig', 'ot', danzig)
unit('bohemia', 'Bohemia & Moravia (German protectorate)', 'de', C('CZE'), [('cz_west', P('CZE', ['Plzeňský', 'Karlovarský', 'Jihočeský']))])
unit('slovakia', 'Slovakia', 'ot', minus(C('SVK'), sk_south))
unit('hungary', 'Hungary', 'ot', unary_union([C('HUN'), sk_south, ruthenia]), [('hu_ruthenia', ruthenia),
    ('hu_east', C('HUN').intersection(lonband(19.75, 23.5))), ('hu_budapest', C('HUN').intersection(ellipse(19.05, 47.5, 0.45, 0.3)))])
pl_core = minus(C('POL'), pol_ger, pom_w, danzig, sil_w)
poland = unary_union([pl_core, pl_ne, vilnius, pl_se])
unit('poland', 'Poland', 'ot', poland, [
    ('pl_vilnius', vilnius), ('pl_ne', pl_ne), ('pl_se', pl_se),
    ('pl_west', unary_union([P('POL', ['Greater Poland', 'Kuyavian-Pomeranian', 'Pomeranian', 'Silesian']), pl_core.intersection(box(14, 51.7, 20.3, 55))])),
    ('pl_lublin', P('POL', ['Lublin', 'Subcarpathian'])), ('pl_east_vistula', P('POL', ['Podlachian']).union(P('POL', ['Masovian']).intersection(lonband(21.05, 25))))])
    # remainder 'poland' = Warsaw, Kraków & Radom (General Government)
# --- Baltic states
unit('lithuania', 'Lithuania', 'ot', minus(C('LTU'), memel, vilnius))
unit('latvia', 'Latvia', 'ot', C('LVA'), [('lv_courland', C('LVA').intersection(ring_poly([(20.8, 56.3), (22.9, 56.3), (23.2, 57.0), (22.6, 57.8), (20.8, 57.8)])))])
unit('estonia', 'Estonia', 'ot', C('EST'))
# --- Balkans & Italy
unit('romania', 'Romania', 'ot', unary_union([minus(C('ROU'), dobruja_s), bessarabia, dobruja_s]),
     [('ro_bessarabia', bessarabia), ('ro_dobruja', dobruja_s), ('ro_transylvania', P('ROU', ['Bihor', 'Salaj', 'Satu Mare', 'Maramures', 'Cluj',
      'Bistrita-Nasaud', 'Mures', 'Harghita', 'Covasna']))])
unit('bulgaria', 'Bulgaria', 'ot', minus(C('BGR'), dobruja_s))
yu = unary_union([C('SVN', 'HRV').difference(italy_julian), C('BIH', 'SRB', 'MNE', 'MKD', 'KOS')])
unit('yugoslavia', 'Yugoslavia', 'ot', yu, [('yu_slo', C('SVN').difference(italy_julian)), ('yu_cro', C('HRV').difference(italy_julian)),
    ('yu_bos', C('BIH')), ('yu_mne', C('MNE')), ('yu_mac', C('MKD', 'KOS'))])     # remainder 'yugoslavia' = Serbia
unit('albania', 'Albania (Italy)', 'it', C('ALB'))
grc = C('GRC'); crete = P('GRC', ['Kriti'])
unit('greece', 'Greece', 'ot', grc.difference(dodecanese).difference(crete), [
    ('gr_thrace', P('GRC', ['Anatoliki Makedonia kai Thraki'])), ('gr_north', P('GRC', ['Kentriki Makedonia', 'Ayion Oros', 'Voreio Aigaio']))])
unit('crete', 'Crete (Greece)', 'ot', crete)
unit('dodecanese', 'Dodecanese Islands (Italy)', 'it', dodecanese)
ita = C('ITA', 'SMR', 'VAT')
prov = lambda *n: P('ITA', list(n))
it_sicily = prov('Agrigento', 'Caltanissetta', 'Catania', 'Enna', 'Messina', 'Palermo', 'Ragusa', 'Siracusa', 'Trapani')
it_sard = prov('Cagliari', 'Carbonia-Iglesias', 'Medio Campidano', 'Nuoro', 'Ogliastra', 'Olbia-Tempio', 'Oristrano', 'Sassari')
unit('sicily', 'Sicily (Italy)', 'it', it_sicily)
unit('sardinia', 'Sardinia (Italy)', 'it', it_sard)
unit('italy', 'Italy', 'it', unary_union([ita.difference(it_sicily).difference(it_sard), italy_julian]), [
    ('it_anzio', ita.intersection(ellipse(12.66, 41.47, 0.24, 0.17))),
    ('it_south', prov('Reggio Calabria', 'Vibo Valentia', 'Catanzaro', 'Crotene', 'Cosenza', 'Matera', 'Potenza', 'Taranto',
        'Brindisi', 'Lecce', 'Bari', 'Barletta-Andria Trani', 'Foggia', 'Salerno')),
    ('it_naples', prov('Napoli', 'Avellino', 'Benevento', 'Caserta', 'Campobasso', 'Isernia')),
    ('it_cassino', prov('Latina', 'Frosinone')),
    ('it_rome', prov('Roma', 'Rieti', "L'Aquila", 'Chieti', 'Pescara', 'Teramo', 'Viterbo', 'Terni', 'Grosseto', 'Perugia',
        'Ascoli Piceno', 'Fermo', 'Macerata')),
    ('it_tuscany', prov('Siena', 'Arezzo', 'Livorno', 'Ancona', 'Firenze', 'Prato', 'Pisa', 'Lucca', 'Pistoia', 'Pesaro e Urbino')),
    ('it_gothic', prov('Rimini', 'Forlì-Cesena', 'Ravenna', 'Massa-Carrara'))])    # remainder 'italy' = the north
unit('malta', 'Malta (U.K.)', 'uk', C('MLT'))
# --- Soviet Union
rus = minus(C('RUS'), kalin, fi_ceded)
ukr_su = minus(C('UKR'), pl_se, bukovina, budjak, ruthenia)
blr_su = minus(C('BLR'), pl_ne)
ussr = unary_union([rus, ukr_su, blr_su, transnistria, C('GEO', 'ARM', 'AZE', 'KAZ', 'TKM', 'UZB')])
R = lambda *n: P('RUS', list(n))
Uk = lambda *n: P('UKR', list(n))
unit('ussr', 'Soviet Union', 'su', ussr, [
    ('su_lencity', ussr.intersection(ellipse(30.25, 59.95, 0.42, 0.2))),
    ('su_leningrad', R('Leningrad', 'City of St. Petersburg').intersection(box(27, 58.4, 33.6, 60.05))),
    ('su_ekarelia', R('Karelia').intersection(ring_poly([(29, 61.0), (33.5, 60.6), (35.6, 61.5), (35.2, 62.8), (34.8, 64.0), (32.0, 65.5), (29, 65.5)]))),
    ('su_baltic', unary_union([R('Pskov', 'Novgorod'), R('Leningrad').intersection(box(27, 58, 35, 59.5))])),
    ('su_belarus', blr_su), ('su_smolensk', R('Smolensk')),
    ('su_moscow_w', unary_union([R("Tver'").intersection(lonband(30, 36.4)), R('Moskovskaya').intersection(lonband(30, 37.1)), R('Kaluga')])),
    ('su_bryansk', R('Bryansk', 'Orel')), ('su_kursk', R('Kursk', 'Belgorod')),
    ('su_kiev', Uk('Kiev', 'Kiev City', 'Chernihiv', 'Zhytomyr')),
    ('su_ukr_w', Uk('Vinnytsya', 'Kirovohrad', 'Cherkasy', "Khmel'nyts'kyy")),
    ('su_odessa', unary_union([minus(Uk('Odessa'), budjak), transnistria])), ('su_ukr_s', Uk('Mykolayiv', 'Kherson')),
    ('su_dnieper', Uk("Dnipropetrovs'k", 'Zaporizhzhya')), ('su_kharkiv', Uk('Kharkiv', 'Poltava', 'Sumy')),
    ('su_donbas', Uk("Donets'k")), ('su_luhansk', Uk("Luhans'k")),
    ('su_crimea', R('Crimea', 'Sevastopol')),
    ('su_rostov', R('Rostov')), ('su_voronezh', R('Voronezh').intersection(lonband(30, 39.6))),
    ('su_stalingrad', R('Volgograd').intersection(lonband(30, 45.1))), ('su_kalmyk', R('Kalmyk').intersection(lonband(30, 45.0))),
    ('su_taman', R('Krasnodar').intersection(lonband(36, 38.2))),
    ('su_kuban', R('Krasnodar', 'Adygey')), ('su_caucasus', R("Stavropol'", 'Karachay-Cherkess', 'Kabardin-Balkar')),
    ('su_ossetia', R('North Ossetia').intersection(lonband(40, 44.45)))])
# --- Turkey, Cyprus & the Middle East
unit('turkey', 'Turkey', 'ot', C('TUR'))
unit('cyprus', 'Cyprus (U.K.)', 'uk', C('CYP', 'CYN', 'ESB', 'WSB', 'CNM'))
unit('syria', 'Syria (French Mandate)', 'fr', C('SYR'))
unit('lebanon', 'Lebanon (French Mandate)', 'fr', C('LBN'))
unit('palestine', 'Palestine (British Mandate)', 'uk', C('ISR', 'PSX'))
unit('transjordan', 'Transjordan (British Mandate)', 'uk', C('JOR'))
unit('iraq', 'Kingdom of Iraq', 'ot', C('IRQ'))
unit('iran', 'Iran', 'ot', C('IRN'), [('iran_n', P('IRN', ['East Azarbaijan', 'West Azarbaijan', 'Ardebil', 'Zanjan', 'Gilan',
    'Mazandaran', 'Golestan', 'Qazvin', 'North Khorasan', 'Razavi Khorasan']))])
unit('saudi', 'Saudi Arabia', 'ot', C('SAU'))
unit('kuwait', 'Kuwait (U.K.)', 'uk', C('KWT'))
unit('afghanistan', 'Afghanistan', 'ot', C('AFG'))
unit('india', 'British India', 'uk', C('PAK'))
# --- North Africa
unit('egypt', 'Kingdom of Egypt', 'ot', C('EGY'), [('eg_west', lonband(24, 29.0))])
unit('libya', 'Libya (Italy)', 'it', C('LBY'), [('ly_east', lonband(19.8, 26))])    # remainder = Tripolitania
unit('tunisia', 'Tunisia (France)', 'fr', C('TUN'))
unit('algeria', 'Algeria (France)', 'fr', C('DZA'))
unit('frmorocco', 'French Morocco', 'fr', fr_morocco)
unit('spmorocco', 'Spanish Morocco', 'es', unary_union([spain_mor, C('SAH'), cape_juby]))
unit('tangier', 'Tangier (International Zone)', 'ot', tangier)
unit('mauritania', 'French West Africa', 'fr', C('MRT'))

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
    g = transform(lambda x, y, z=None: proj(x, y), g).simplify(tol, preserve_topology=True)
    # drop specks smaller than about a pixel
    if hasattr(g, 'geoms'):
        keep = [p for p in g.geoms if p.geom_type == 'Polygon' and p.area > 0.6]
        g = MultiPolygon(keep) if keep else Polygon()
    return None if g.is_empty else g

units_out, regions_out = [], []
for uid, name, grp, geom, splits in U:
    g = screen(geom, 0.4)
    if g is None or g.is_empty: print('empty unit', uid); continue
    units_out.append({'id': uid, 'name': name, 'group': grp, 'd': path(g)})
    rest = geom.buffer(0)
    pieces = []
    for rid, mask in splits:
        piece = rest.intersection(mask.buffer(0))
        if piece.is_empty or piece.area < 1e-6: print('empty region', rid); continue
        pieces.append((rid, piece)); rest = rest.difference(mask.buffer(0))
    if pieces:
        if not rest.is_empty and rest.area > 1e-4: pieces.append((uid, rest))
        else: print('no remainder for', uid)
        for rid, piece in pieces:
            pg = screen(piece, 0.4)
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
print('region ids:', ' '.join(r['id'] for r in regions_out))
