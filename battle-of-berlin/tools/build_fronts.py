# Builds battle-of-berlin/fronts.js: who held which ground on each date. Run after build_map.py (uses the same work folder).
#   python build_fronts.py <work folder> <output folder>
# Sources: April 15 and April 25 follow Map 42, "Berlin, 16 April-7 May 1945", in Earl F. Ziemke, Stalingrad to Berlin (U.S. Army, 1968, public domain),
# matched to real coordinates with about 20 towns (typical error 1 to 2 km), and the Oder, Neisse, Elbe and Mulde rivers themselves.
# All other dates, and all lines inside Berlin, are estimates from written accounts (Ziemke; Wikipedia articles on the battle): see SOURCES in index.html.
import json, os, pickle, sys
from shapely import wkb
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.ops import linemerge, substring, unary_union

WORK, OUT = sys.argv[1:3]
FRAME = box(11.0, 50.95, 15.6, 53.75)
water = [((x.get('names') or {}).get('primary') or '', x['class'], wkb.loads(x['geometry'])) for x in pickle.load(open(os.path.join(WORK, 'water_reg2.pkl'), 'rb'))]
net = {}
for n, c, g in water:
    if 'Line' in g.geom_type and c == 'river':
        k = 'neisse' if 'Neiße / Nysa' in n else 'oder' if n in ('Oder/Odra', 'Odra', 'Odra/Oder', 'Odra Zachodnia', 'Odra Zachodnia/Westoder') else n.lower() if n in ('Elbe', 'Mulde', 'Vereinigte Mulde') else None
        if k: net.setdefault('mulde' if 'mulde' in k else k, []).extend(getattr(g, 'geoms', [g]))


def river(k, *way):
    """the river between two or more points: shortest way along its center line (small gaps in the data are bridged)"""
    import heapq, math
    G = {}
    add = lambda a, b, l: (G.setdefault(a, []).append((l, b)), G.setdefault(b, []).append((l, a)))
    ends = []
    for l in net[k]:
        cs = [(round(x, 5), round(y, 5)) for x, y, *_ in l.coords]
        ends += [cs[0], cs[-1]]
        for a, b in zip(cs, cs[1:]): add(a, b, math.dist(a, b))
    for a in ends:
        for b in ends:
            if a != b and math.dist(a, b) < .12: add(a, b, math.dist(a, b) * 4 + 1e-6)
    near = lambda p: min(G, key=lambda q: math.dist(p, q))
    out = []
    for p, q in zip(way, way[1:]):
        a, b = near(p), near(q); best, prev, heap = {a: 0}, {}, [(0, a)]
        while heap:
            dd, u = heapq.heappop(heap)
            if u == b: break
            for l, r in G[u]:
                if dd + l < best.get(r, 99): best[r] = dd + l; prev[r] = u; heapq.heappush(heap, (dd + l, r))
        leg = [b]
        while leg[-1] != a: leg.append(prev[leg[-1]])
        out += leg[::-1]
    return [tuple(c) for c in LineString(out).simplify(.004).coords]


def soft(pts, n=2, closed=False):
    """round the corners of a hand-drawn line"""
    for _ in range(n):
        q = []
        pairs = list(zip(pts, pts[1:] + pts[:1])) if closed else list(zip(pts, pts[1:]))
        for (a, b), (c, d) in pairs: q += [(a * .75 + c * .25, b * .75 + d * .25), (a * .25 + c * .75, b * .25 + d * .75)]
        pts = q if closed else [pts[0]] + q + [pts[-1]]
    return pts


S, P = (lambda *p: soft(list(p))), (lambda *p: Polygon(soft(list(p), 2, True)).buffer(0))
east = lambda l: Polygon(l + [(16.5, l[-1][1]), (16.5, 54.6), (l[0][0], 54.6)]).buffer(0)
west = lambda l: Polygon(l + [(l[-1][0], 50.5), (10.0, 50.5), (10.0, 54.6), (l[0][0], 54.6)]).buffer(0)

# ---- parts of lines that are used several times
SE = S((14.64, 51.50), (14.80, 51.44), (14.90, 51.30), (14.98, 51.21), (15.22, 51.13), (15.45, 51.07), (15.9, 51.03))         # Neisse north of Goerlitz, then southeast
NEISSE = river('neisse', (14.72, 51.97), (14.66, 51.74), (14.72, 51.56))
COAST = S((14.60, 54.2), (14.59, 53.85), (14.50, 53.78), (14.36, 53.69), (14.47, 53.66), (14.565, 53.54), (14.56, 53.43))     # east of the Stettin lagoon
ODER_N = river('oder', (14.57, 53.42), (14.42, 53.20), (14.30, 53.06), (14.12, 52.85))
KUSTRIN = S((14.13, 52.835), (14.20, 52.80), (14.22, 52.75), (14.30, 52.69), (14.40, 52.65), (14.44, 52.60), (14.45, 52.53), (14.47, 52.47), (14.52, 52.42), (14.55, 52.385))
ODER_S = river('oder', (14.55, 52.37), (14.57, 52.33)) + S((14.55, 52.30), (14.54, 52.25), (14.60, 52.22), (14.66, 52.19)) + river('oder', (14.70, 52.15), (14.75, 52.07))

ELBE_N = river('elbe', (10.95, 53.27), (11.60, 53.07), (11.95, 52.88))
ELBE_M = river('elbe', (11.95, 52.87), (12.0, 52.55), (11.70, 52.20), (11.80, 51.98), (12.22, 51.87))
MULDE = river('mulde', (12.24, 51.86), (12.33, 51.66), (12.63, 51.46), (12.73, 51.24)) + S((12.76, 51.20), (12.82, 51.08), (12.88, 50.90), (12.88, 50.5))

F = {}
# ---- April 15: the night before the attack
d15 = COAST + ODER_N + KUSTRIN + ODER_S + NEISSE + SE
harz = P((10.6, 51.95), (10.95, 51.93), (11.22, 51.82), (11.28, 51.66), (11.12, 51.56), (10.6, 51.55))
bridgehead = P((11.84, 51.985), (11.92, 52.03), (12.02, 52.03), (12.08, 51.97), (12.04, 51.91), (11.90, 51.93))                # U.S. 83rd Division, Barby
al15 = west(S((10.6, 52.84), (11.1, 52.84), (11.5, 52.86), (11.93, 52.88)) + ELBE_M[:-1] + S((12.17, 51.89), (12.20, 51.77), (12.16, 51.68), (11.99, 51.60), (11.93, 51.50), (12.00, 51.38), (12.20, 51.30), (12.33, 51.24), (12.60, 51.26), (12.74, 51.24), (12.80, 51.12), (12.86, 50.9), (12.86, 50.5))).union(bridgehead).difference(harz)
F['d15'] = (east(d15), al15)

# ---- April 19 (evening): the Seelow Heights are broken, Konev is over the Spree
d19 = COAST + ODER_N + S((14.12, 52.85), (14.10, 52.80), (14.08, 52.73), (13.98, 52.68), (13.96, 52.62), (14.02, 52.56), (14.07, 52.50), (14.20, 52.47), (14.34, 52.46), (14.42, 52.42), (14.50, 52.385), (14.555, 52.37)) + ODER_S \
    + S((14.72, 51.99), (14.63, 51.90), (14.50, 51.84), (14.40, 51.76), (14.30, 51.74), (14.14, 51.80), (13.97, 51.80), (13.93, 51.73), (14.10, 51.67), (14.28, 51.64), (14.36, 51.57), (14.28, 51.49), (14.38, 51.40), (14.55, 51.30), (14.72, 51.25), (14.90, 51.24), (15.05, 51.18), (15.45, 51.07), (15.9, 51.03))
al19 = west(S((10.6, 53.05), (11.0, 52.98), (11.5, 52.90), (11.93, 52.88)) + ELBE_M + MULDE).union(bridgehead).difference(P((10.5, 51.85), (10.95, 51.84), (11.1, 51.74), (10.95, 51.66), (10.5, 51.68)))
F['d19'] = (east(d19), al19)

# ---- April 22 (evening): Zhukov at the northeastern suburbs, Konev at the Teltow Canal
BIG_N = S((14.55, 53.42), (14.46, 53.36), (14.42, 53.26), (14.38, 53.20)) + river('oder', (14.37, 53.15), (14.30, 53.06), (14.12, 52.87))
d22 = COAST + BIG_N + S((14.06, 52.865), (13.84, 52.845), (13.60, 52.845), (13.36, 52.815), (13.24, 52.765), (13.18, 52.70), (13.20, 52.645), (13.28, 52.605), (13.34, 52.590), (13.40, 52.575), (13.45, 52.555), (13.48, 52.535), (13.505, 52.515), (13.53, 52.48), (13.60, 52.455), (13.72, 52.43), (13.90, 52.41), (14.08, 52.38), (14.30, 52.39), (14.42, 52.39), (14.50, 52.38), (14.55, 52.365)) + ODER_S \
    + S((14.71, 51.99), (14.60, 51.92), (14.40, 51.84), (14.20, 51.87), (13.98, 51.94), (13.83, 52.00), (13.70, 52.10), (13.66, 52.22), (13.63, 52.30), (13.56, 52.335), (13.47, 52.37), (13.38, 52.395), (13.27, 52.398), (13.19, 52.375), (13.10, 52.33), (12.98, 52.25), (12.90, 52.14), (12.86, 52.06), (12.95, 51.97), (13.12, 51.88), (13.30, 51.72), (13.45, 51.56), (13.60, 51.44), (13.80, 51.36), (14.00, 51.28), (14.20, 51.19), (14.42, 51.16), (14.62, 51.18), (14.80, 51.22), (14.97, 51.18), (15.2, 51.13), (15.45, 51.07), (15.9, 51.03))
al22 = west(S((10.6, 53.33), (10.95, 53.26)) + ELBE_N + ELBE_M + MULDE)
F['d22'] = (east(d22), al22)

# ---- April 25: Berlin is surrounded, Americans and Soviets meet (Map 42)
S25 = S((12.35, 52.637), (12.52, 52.503), (12.607, 52.415), (12.582, 52.254), (12.642, 52.122), (12.64, 51.96), (12.69, 51.90), (12.82, 51.84), (12.845, 51.739), (12.90, 51.65))
TOR = river('elbe', (12.95, 51.60), (13.01, 51.56), (13.30, 51.31), (13.47, 51.17))
SOUTH = S((13.48, 51.17), (13.65, 51.23), (13.90, 51.29), (14.10, 51.28), (14.30, 51.25), (14.45, 51.24), (14.62, 51.28), (14.80, 51.27), (14.97, 51.18), (15.2, 51.13), (15.45, 51.07), (15.9, 51.03))
d25 = COAST + S((14.56, 53.42), (14.404, 53.394), (14.202, 53.379), (14.109, 53.315), (14.134, 53.255), (14.22, 53.17), (14.25, 53.06), (14.12, 52.90), (13.841, 52.864), (13.515, 52.855), (13.353, 52.842), (13.244, 52.809), (13.113, 52.75), (12.973, 52.814), (12.756, 52.767), (12.50, 52.68)) + S25 + TOR + SOUTH
berlin25 = P((12.93, 52.47), (13.02, 52.50), (13.10, 52.53), (13.17, 52.555), (13.25, 52.558), (13.33, 52.553), (13.385, 52.557), (13.425, 52.550), (13.455, 52.535), (13.476, 52.515), (13.468, 52.503), (13.457, 52.492), (13.452, 52.472), (13.425, 52.456), (13.385, 52.450), (13.35, 52.440), (13.32, 52.431), (13.27, 52.424), (13.20, 52.430), (13.13, 52.398), (13.06, 52.372), (12.97, 52.375), (12.90, 52.42))
halbe25 = P((13.62, 52.27), (13.75, 52.34), (13.95, 52.33), (14.12, 52.28), (14.20, 52.17), (14.08, 52.07), (13.90, 52.04), (13.72, 52.07), (13.64, 52.17))
F['d25'] = (east(d25).difference(unary_union([berlin25, halbe25])), al22)

# ---- April 26 (night): the attack through the S-Bahn ring has begun
potsdam = P((12.98, 52.42), (13.04, 52.435), (13.09, 52.41), (13.07, 52.385), (13.01, 52.375), (12.96, 52.39))
wannsee = P((13.10, 52.418), (13.13, 52.436), (13.165, 52.425), (13.16, 52.408), (13.12, 52.400))
citadel = P((13.205, 52.5385), (13.205, 52.5435), (13.219, 52.5435), (13.219, 52.5385))
berlin26 = P((13.165, 52.540), (13.20, 52.552), (13.26, 52.545), (13.31, 52.541), (13.345, 52.538), (13.368, 52.546), (13.390, 52.552), (13.412, 52.545), (13.432, 52.535), (13.442, 52.525), (13.436, 52.513), (13.430, 52.506), (13.428, 52.496), (13.415, 52.489), (13.392, 52.484), (13.370, 52.479), (13.340, 52.474), (13.305, 52.474), (13.275, 52.480), (13.235, 52.483), (13.195, 52.478), (13.165, 52.505))
halbe26 = P((13.61, 52.20), (13.72, 52.25), (13.90, 52.24), (14.02, 52.18), (13.96, 52.09), (13.80, 52.04), (13.66, 52.07), (13.60, 52.13))
d26 = COAST + S((14.56, 53.42), (14.38, 53.43), (14.15, 53.42), (14.00, 53.36), (13.98, 53.24), (14.08, 53.12), (14.10, 52.98), (14.02, 52.88), (13.841, 52.864), (13.515, 52.855), (13.353, 52.842), (13.244, 52.809), (13.113, 52.75), (12.973, 52.814), (12.756, 52.767), (12.50, 52.68)) + S25 + TOR + SOUTH
F['d26'] = (east(d26).difference(unary_union([berlin26, potsdam, wannsee, halbe26])), al22)

# ---- April 28 (night): the long thin pocket
berlin28 = P((13.185, 52.508), (13.195, 52.524), (13.240, 52.525), (13.285, 52.523), (13.322, 52.5262), (13.345, 52.5265), (13.358, 52.5248), (13.369, 52.5218), (13.378, 52.5248), (13.383, 52.5345), (13.398, 52.5375), (13.418, 52.5305), (13.433, 52.5320), (13.433, 52.5255), (13.423, 52.5205), (13.416, 52.5120), (13.407, 52.5050), (13.392, 52.4980), (13.376, 52.4990), (13.360, 52.5030), (13.340, 52.5020), (13.312, 52.4945), (13.290, 52.4935), (13.262, 52.4985), (13.220, 52.5010))
humboldt = P((13.3795, 52.5445), (13.3795, 52.5500), (13.3900, 52.5500), (13.3900, 52.5445))
halbe28 = P((13.56, 52.09), (13.64, 52.13), (13.78, 52.13), (13.84, 52.10), (13.78, 52.05), (13.66, 52.05), (13.57, 52.05))
W28 = S((12.35, 52.637), (12.52, 52.503), (12.64, 52.420), (12.80, 52.355), (12.95, 52.330), (12.98, 52.285), (12.94, 52.235), (12.80, 52.175), (12.68, 52.10), (12.64, 51.97), (12.69, 51.90), (12.82, 51.84), (12.845, 51.739), (12.90, 51.65))
d28 = S((14.35, 54.2), (14.30, 53.85), (14.05, 53.74), (13.80, 53.72), (13.55, 53.66), (13.36, 53.56), (13.30, 53.42), (13.24, 53.26), (13.32, 53.10), (13.30, 52.96), (13.20, 52.85), (13.113, 52.75), (12.973, 52.80), (12.756, 52.767), (12.50, 52.68)) + W28 + TOR + SOUTH
F['d28'] = (east(d28).difference(unary_union([berlin28, humboldt, citadel, potsdam, wannsee, halbe28])), al22)

# ---- April 30 (night): the Reichstag is taken
berlin30 = P((13.186, 52.508), (13.200, 52.520), (13.245, 52.519), (13.280, 52.5165), (13.315, 52.5150), (13.335, 52.5185), (13.352, 52.5180), (13.366, 52.5165), (13.3745, 52.5172), (13.3785, 52.5195), (13.3860, 52.5240), (13.3950, 52.5280), (13.4050, 52.5265), (13.4110, 52.5215), (13.4060, 52.5145), (13.3970, 52.5085), (13.3870, 52.5050), (13.3760, 52.5045), (13.3650, 52.5060), (13.3480, 52.5040), (13.3300, 52.5010), (13.3100, 52.4985), (13.2880, 52.4990), (13.2500, 52.5035), (13.2200, 52.5040))
friedrich = P((13.4285, 52.5265), (13.4285, 52.5310), (13.4360, 52.5310), (13.4360, 52.5265))
W30 = S((12.35, 52.637), (12.52, 52.503), (12.64, 52.420), (12.80, 52.355), (12.95, 52.335), (12.99, 52.290), (13.00, 52.225), (12.86, 52.165), (12.68, 52.10), (12.58, 51.97), (12.60, 51.89), (12.70, 51.84), (12.72, 51.74), (12.74, 51.65), (12.85, 51.58))
d30 = S((14.0, 54.2), (13.6, 53.86), (13.10, 53.74), (12.85, 53.62), (12.80, 53.45), (12.95, 53.30), (12.95, 53.10), (12.90, 52.95), (12.75, 52.84), (12.50, 52.72)) + W30 + [(13.0, 51.56)] + TOR[2:] + SOUTH
halbe30 = P((13.02, 52.19), (13.06, 52.225), (13.17, 52.215), (13.28, 52.18), (13.24, 52.14), (13.10, 52.15))
F['d30'] = (east(d30).difference(unary_union([berlin30, humboldt, friedrich, citadel, halbe30])), al22)

# ---- May 1 (evening): the last quarter
berlin01 = P((13.3260, 52.5065), (13.3260, 52.5135), (13.3450, 52.5165), (13.3600, 52.5158), (13.3740, 52.5162), (13.3790, 52.5195), (13.3860, 52.5238), (13.3935, 52.5262), (13.4005, 52.5235), (13.3985, 52.5165), (13.3920, 52.5105), (13.3860, 52.5078), (13.3770, 52.5068), (13.3640, 52.5082), (13.3460, 52.5060))
west01 = P((13.186, 52.508), (13.200, 52.517), (13.245, 52.517), (13.285, 52.513), (13.300, 52.508), (13.288, 52.503), (13.250, 52.505), (13.220, 52.505))
d01 = S((13.0, 54.2), (12.6, 53.86), (12.35, 53.60), (12.25, 53.40), (12.30, 53.20), (12.45, 53.05), (12.45, 52.92), (12.38, 52.78)) + S((12.33, 52.65), (12.45, 52.50), (12.52, 52.38), (12.58, 52.28), (12.52, 52.18), (12.35, 52.10), (12.25, 52.00), (12.24, 51.88)) + river('mulde', (12.24, 51.86), (12.33, 51.66), (12.63, 51.46)) + S((12.72, 51.40), (12.95, 51.34), (13.28, 51.32)) + river('elbe', (13.30, 51.31), (13.47, 51.17)) + SOUTH
al01 = west(S((10.6, 53.66), (10.9, 53.62), (11.10, 53.50), (11.20, 53.35), (11.15, 53.22)) + ELBE_N[3:] + ELBE_M + MULDE)
F['m01'] = (east(d01).difference(unary_union([berlin01, west01, friedrich])).difference(al01), al01)

# ---- May 2: Berlin has surrendered
F['m02'] = (east(d01).difference(al01), al01)

# ---- May 7: the last day before the general surrender. The Germans hold only the hills in the south
MEET = S((11.47, 54.2), (11.48, 53.80), (11.52, 53.60), (11.55, 53.40), (11.50, 53.25), (11.52, 53.12)) + ELBE_N[-4:] + ELBE_M + MULDE[:-1]
al07 = west(MEET + [(12.88, 50.5)])
d07 = S((12.74, 51.25), (12.90, 51.15), (13.10, 51.10), (13.35, 51.10), (13.55, 51.15), (13.75, 51.12), (13.95, 51.17), (14.20, 51.15), (14.45, 51.17), (14.62, 51.22), (14.80, 51.22), (14.97, 51.15), (15.2, 51.08), (15.45, 51.02), (15.9, 50.98))
F['m07'] = (east(MEET[:-12] + river('mulde', (12.24, 51.86), (12.33, 51.66), (12.63, 51.46), (12.73, 51.24)) + d07).union(Polygon(MEET + [(12.88, 51.5), (15, 51.5), (15, 54.2)]).buffer(0).intersection(box(10, 51.28, 16, 55))).difference(al07), al07)

polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']
inner = FRAME.buffer(-.0015)
out = {}
for k, (su, al) in F.items():
    su, al = su.difference(al).intersection(FRAME.buffer(.02)).simplify(.00025), al.intersection(FRAME.buffer(.02)).simplify(.0006)
    R = lambda g: [[[round(x, 4), round(y, 4)] for x, y in r.coords[:-1]] for p in polys(g) if p.area > 1e-6 for r in [p.exterior, *p.interiors]]
    li = lambda g: unary_union([LineString(r.coords) for p in polys(g) if p.area > 1e-6 for r in [p.exterior, *p.interiors]]).intersection(inner)
    def lines(g):
        l = li(g)
        l = linemerge(l) if l.geom_type == 'MultiLineString' else l
        return [[[round(x, 4), round(y, 4)] for x, y in p.coords] for p in getattr(l, 'geoms', [l]) if p.length > .003]
    out[k] = {'su': R(su), 'al': R(al), 'sl': lines(su), 'wl': lines(al)}
with open(os.path.join(OUT, 'fronts.js'), 'w') as f:
    f.write('''// Who held which ground on each date, [longitude, latitude]. Built by tools/build_fronts.py.
// April 15 and 25 follow Map 42 in E. F. Ziemke, Stalingrad to Berlin (U.S. Army, 1968, public domain). All other dates and all lines inside Berlin are estimates from written accounts.
// su: rings of the Soviet and Polish area. al: rings of the American and British area. sl, wl: the front lines of each. Everything else was still held by Germany.
window.BERLIN_FRONTS = {\n''')
    for k, v in out.items(): f.write(f'  {k}: ' + json.dumps(v, separators=(',', ':')) + ',\n')
    f.write('};\n')
print(os.path.getsize(os.path.join(OUT, 'fronts.js')) // 1024, 'KB')
if '--plot' in sys.argv:                                        # a quick picture of every date, to check the lines
    from PIL import Image, ImageDraw
    import math
    for k, v in out.items():
        im = Image.new('RGB', (1900, 950), (200, 205, 212)); d = ImageDraw.Draw(im)
        for ox, b in ((0, (11, 50.95, 15.6, 53.75)), (950, (12.85, 52.33, 13.75, 52.68) if k != 'd15' else (13.9, 52.1, 15, 52.9))):
            kx = 940 / (b[2] - b[0]); ky = kx * 1.64
            q = lambda p: (ox + min(max((p[0] - b[0]) * kx, 0), 940), min(max((b[3] - p[1]) * ky, 0), 949))
            import itertools
            for key, col in (('su', (235, 170, 165)), ('al', (170, 195, 235))):
                g = None
                for r in v[key]:
                    m = Image.new('1', im.size); ImageDraw.Draw(m).polygon([q(p) for p in r], fill=1)
                    from PIL import ImageChops
                    g = m if g is None else ImageChops.logical_xor(g, m)
                if g: im.paste(col, (0, 0), g)
            for l in v['sl'] + v['wl']: d.line([q(p) for p in l], fill=(0, 0, 0), width=2)
            for n, x, y in (('Stettin', 14.55, 53.43), ('Berlin', 13.4, 52.52), ('Kustrin', 14.65, 52.58), ('Frankfurt', 14.55, 52.34), ('Torgau', 13.0, 51.56), ('Magdeburg', 11.63, 52.13), ('Cottbus', 14.33, 51.76), ('Dresden', 13.74, 51.05), ('Leipzig', 12.37, 51.34), ('Potsdam', 13.06, 52.4), ('Reichstag', 13.376, 52.5186), ('Seelow', 14.38, 52.53), ('Rathenow', 12.33, 52.6), ('Halbe', 13.7, 52.1), ('Alexanderplatz', 13.413, 52.522), ('Stadium', 13.239, 52.515), ('Zoo', 13.337, 52.51)):
                if b[0] < x < b[2] and b[1] < y < b[3]: px = q((x, y)); d.ellipse([px[0] - 3, px[1] - 3, px[0] + 3, px[1] + 3], fill=(0, 90, 0)); d.text((px[0] + 5, px[1] - 5), n, fill=(0, 60, 0))
        im.save(os.path.join(WORK, f'front_{k}.png'))
