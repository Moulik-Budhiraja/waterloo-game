"""Run with Python 3.11+, numpy, shapely 2 and pyproj. No network needed."""
from pathlib import Path
import json
from math import dist, hypot, degrees
import numpy as np
from pyproj import Transformer
from shapely.geometry import Polygon, LineString

here = Path(__file__).resolve().parent
utm = Transformer.from_crs(4326, 26917, always_xy=True)
pitch = 440 / 4096


def pixel(e, n):
    return ((e-538960)/pitch, (4813360-n)/pitch)


def world(x, y):
    lon, lat = utm.transform(538960+x*pitch, 4813360-y*pitch, direction='INVERSE')
    return ((lon+80.542)*80920, (43.47-lat)*111110)


def project(x, z):
    return pixel(*utm.transform(-80.542+x/80920, 43.47-z/111110))


ring = [pixel(*p) for p in json.loads((here/'9927.json').read_text())]
# Approximate keep-outs traced in the same north-up raster. No width guarantee.
obstacles = {
    '9927': Polygon(ring),
    'sign bed': Polygon([(3362,1201),(3394,1179),(3414,1177),(3440,1209),(3404,1240)]),
    'island at zebra': Polygon([(2634,1757),(2689,1779),(2647,1811),(2628,1799)]),
    'parking by Sobeys': Polygon([(2302,2139),(2483,1958),(2522,2001),(2332,2141)]),
    'end stall': Polygon([(2274,2113),(2293,2100),(2326,2143),(2306,2157)]),
    '4058 shelter roof': Polygon([(3782,898),(3808,880),(3818,894),(3791,912)]),
    'main lot': Polygon([(2680,1790),(3118,1470),(3230,1610),(2840,1930)]),
    'Walmart parking': Polygon([(1919,2510),(2067,2400),(2110,2459),(1961,2570)])
}
# Ordered survey points. B is only the historical bay reference, not a door.
points = {
    '58': pixel(*utm.transform(-80.513242, 43.471273)),
    'pad': (3832,886), 'walk': (3815,915), 'bend': (3640,1041),
    'SE': (3605,1065), 'SW': (3461,1169), 'J': (3441,1168),
    'sign': (3390,1172), '1a': (3091,1391), '1b': (3033,1434),
    '2a': (2960,1496), '2b': (2913,1531),
    '3a': (2827,1596), '3b': (2771,1638), 'island': (2634,1745), 'S': (2544,1738),
    'turn': (2527,1869), 'wide': (2498,1919), 'end': (2292,2075),
    'neck': (2271,2108), 'pad2': (2256,2150), 'Y': (2232,2216),
    'shade': (2041,2352), 'A': (1956,2424), 'B': project(2124.15,21.05),
    'drive': (3428,1156), 'NW': (3345,1045), 'west': (3349,1019),
    'NE': (3481,918), 'north': (3508,910),
    '57': pixel(*utm.transform(-80.513589,43.471278)),
}
shared = 'J sign 1a 1b 2a 2b 3a 3b island S turn wide end neck pad2 Y shade A B'.split()
arrival = '58 pad walk bend SE SW'.split()+shared
back = shared[::-1]+'drive NW west NE north 57'.split()

# Pixel coordinates on operator page at 108 dpi, keyed by municipal ring vertex.
plan = {15:(311,271),16:(366,271),17:(366,396),19:(384,446),20:(443,442),
        21:(491,483),9:(291,573),6:(291,810),5:(402,829),4:(481,829),0:(518.5,788)}
# Independent manual picks on roofs, not reprojected ground points.
roofs = {
    8: {6:(857,2106),9:(1698,1468),4:(1237,2753),19:(2376,1407),
        17:(2516,1221),20:(2532,1596),21:(2499,1867)},
    43:{6:(847,2080),9:(1687,1442),4:(1229,2732),19:(2368,1395),
        17:(2501,1190),20:(2528,1606),21:(2494,1842)},
    44:{6:(847,2093),9:(1690,1453),4:(1232,2748),19:(2371,1403),
        17:(2507,1210),20:(2529,1616),21:(2492,1857)}
}
train = [6,9,4,19,17]


def fit(target):
    # Orientation-preserving similarity in east/south metres relative to image NW.
    a,b = np.linalg.lstsq([[complex(*plan[i]),1] for i in train],
                          [pitch*complex(*target[i]) for i in train], rcond=None)[0]
    def error(i):
        return abs(a*complex(*plan[i])+b-pitch*complex(*target[i]))
    rmse = np.mean([error(i)**2 for i in train])**.5
    print(f'scale {abs(a):.5f} clockwise {degrees(np.angle(a)):.2f}° offset {b:.2f}')
    print('residuals', {i:round(float(error(i)),2) for i in train+[20,21]},
          f'fit RMS {rmse:.2f} held RMS {hypot(error(20),error(21))/2**.5:.2f}')
    p = (a*complex(497.5,658.5)+b)/pitch
    print('plan throat vs B',round(dist((p.real,p.imag),points['B'])*pitch,2))
    return a,b


def line(path):
    return LineString([points[k] for k in path])


def inspect(path):
    trace = line(path)
    print(path[0],path[-1], 'length, chord', round(trace.length*pitch,2),
          round(dist(trace.coords[0],trace.coords[-1])*pitch,2))
    print('minimum separations (signed overlap not inferred)')
    for name,o in obstacles.items():
        print(name,round(trace.distance(o)*pitch,2),'intersection',round(trace.intersection(o).length*pitch,2))
    for i,j in zip(path,path[1:]):
        s = line([i,j])
        d = min(s.distance(o) for o in obstacles.values())*pitch
        print(i,j,round(s.length*pitch,2),round(d,2))
    return trace


if __name__ == '__main__':
    for k,p in points.items():
        print(k, 'px %.2f %.2f'%p, 'game %.2f %.2f'%world(*p))
    for name,target in [('9927',ring),*roofs.items()]:
        print(name)
        fit(target)
    for i in (28,29):
        print('city canopy',i,world(*ring[i]))
    for p in (arrival,back):
        inspect(p)
    for path in (['58','B'],['57','B'],['NW','B']):
        print('shortcut',path,line(path).intersection(obstacles['9927']).length*pitch)
    print('Sobeys separation',line(['S','B']).length*pitch)
