"""Read-only field audit. Run with Python 3.9+ from any directory. No game imports."""
import collections
import json
import math
import urllib.parse
import urllib.request

root = 'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'

def fetch(name, ring=None):
    query = dict(outFields='*', outSR=4326, orderByFields='OBJECTID', f='geojson')
    if ring:
        x, y = zip(*ring)
        query.update(geometryType='esriGeometryEnvelope', inSR=4326,
                     spatialRel='esriSpatialRelIntersects',
                     geometry=','.join(map(str, [min(x), min(y), max(x), max(y)])))
    def read(args):
        url = root + name + '/FeatureServer/0/query?' + urllib.parse.urlencode(args)
        with urllib.request.urlopen(url, timeout=45) as response:
            return json.load(response)
    where = dict(where='1=1', returnCountOnly='true', f='json')
    if ring:
        for key in ('geometryType','geometry','inSR','spatialRel'):
            where[key] = query[key]
    count = read(where)['count']
    rows = []
    while len(rows) < count:
        last = rows[-1]['properties']['OBJECTID'] if rows else 0
        batch = read(dict(query, where=f'OBJECTID>{last}'))['features']
        if not batch or batch[0]['properties']['OBJECTID'] <= last:
            raise ValueError(f'Incomplete page for {name}')
        rows.extend(batch)
    if len(rows) != count:
        raise ValueError(f'Count changed while reading {name}')
    return rows

def local(q):
    return (round((q[0] + 80.542) * 80920, 2), round((43.47 - q[1]) * 111110, 2))

def inside(p, r):
    (x, y) = p
    return sum(((a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0] for (a, b) in zip(r, r[1:]))) % 2

def nearest(p, a, b):
    (x, y) = p
    (u, v) = a
    dx = b[0] - u
    dy = b[1] - v
    t = min(1, max(0, ((x - u) * dx + (y - v) * dy) / (dx * dx + dy * dy or 1)))
    h = (u + t * dx, v + t * dy)
    return (math.dist(p, h), h)

def pt(t):
    return local(t['geometry']['coordinates'])

def report():
    f = fetch('Heritage_Properties')
    print(len(f), len(set((t['properties']['HERITAGEREGISTERID'] for t in f))))
    active = [s['properties'] for s in f if s['properties']['STATUS'] == 'ACTIVE']
    protected = [a for a in active if a['CATEGORY'] in ('PART V', 'PART IV AND V')]
    print('Categories', collections.Counter(a['CATEGORY'] for a in active))
    print('Part V, null heritage address, detached', len(protected),
          sum(a['HERITAGE_ADDRESS'] is None for a in protected),
          sum(a['PRESENT_USE'] == 'SINGLE DETACHED' for a in protected))
    print('No district name', [(a['HERITAGEREGISTERID'], a['HERITAGE_ADDRESS'])
                               for a in protected if not a['HERITAGE_DISTRICT']])
    print('Combined', [a['HERITAGEREGISTERID'] for a in protected if a['CATEGORY'] == 'PART IV AND V'])
    poses = []
    for t in fetch('Heritage_District'):
        i = t['id']
        d = t['properties']['HERITAGE_DISTRICT'][:-4]
        r = [[local(p) for p in ring] for ring in t['geometry']['coordinates']]

        def within(p):
            return inside(p, r[0]) and (not any((inside(p, h) for h in r[1:])))

        def dist(p):
            return min((nearest(p, a, b)[0] for h in r for (a, b) in zip(h, h[1:])))

        def data(n):
            return fetch(n, t['geometry']['coordinates'][0])

        def named(a):
            return a['HERITAGE_DISTRICT'] == d + ' HERITAGE CONSERVATION DISTRICT'
        rows = [s for s in f if named(s['properties'])]
        print(d, len(r), sum(map(len, r)), len(rows))
        for key in ['CATEGORY', 'DISTRICT_SIGNIFICANCE', 'PRESENT_USE']:
            print(key, collections.Counter((s['properties'][key] for s in rows)))
        print('Exceptions', [(s['properties']['HERITAGEREGISTERID'], s['properties']['HERITAGE_ADDRESS'], s['properties']['CATEGORY'], round(dist(pt(s)), 2)) for s in f if bool(within(pt(s))) != named(s['properties'])])
        trees = [s for s in data('Tree_Inventory') if within(pt(s)) and s['properties']['STATUS'] == 'ACTIVE']
        print('trees', len(trees), collections.Counter((s['properties']['LOCATION'] for s in trees)), collections.Counter((s['properties']['SPECIES_NAME'] for s in trees)).most_common(3))
        roads = [s for s in data('Roads') if s['properties']['STATUS'] == 'ACTIVE']
        edges = set()
        for s in roads:
            l = s['geometry']['coordinates']
            for b in (l[0], l[-1]):
                p = local(b)
                if within(p) or dist(p) <= 5:
                    edges.add(p)
        print('road endpoints', len(edges))
        if i == 3:
            line = next((s['geometry']['coordinates'] for s in roads if s['properties']['ROADSEGMENTID'] == 9167))
            (u, v) = local(line[-1])
            (a, b) = local(line[-2])
            yaw = math.atan2(a - u, b - v)
            print('David corner', u, v, 'approach', round(u + 12 * math.sin(yaw), 2), round(v + 12 * math.cos(yaw), 2), round(yaw, 5))
        adr = ['1087 DOON VILLAGE RD', '27 MANSION ST', '26 SCHNEIDER AVE', '59 LORNE CRES'][i - 1]
        s = next((s for s in rows if s['properties']['HERITAGE_ADDRESS'] == adr))
        p = pt(s)
        bld = [s for s in data('Building_Outlines') if s['properties']['LOCATION'] == adr]
        print(adr, p, [(b['properties']['BUILDINGID'], b['properties']['STORIES'], b['properties']['SUBCATEGORY']) for b in bld])
        wanted = [2052100, 2010498, 2019533, 2026226][i - 1]
        building = next((b for b in bld if b['properties']['BUILDINGID'] == wanted))
        box = list(map(local, building['geometry']['coordinates'][0]))
        p = tuple((round((min(c) + max(c)) / 2, 2) for c in zip(*box)))
        line = [list(map(local, t['geometry']['coordinates'])) for t in roads if adr.endswith(' ' + str(t['properties']['STREET']))]
        (w, h) = min((nearest(p, a, b) for l in line for (a, b) in zip(l, l[1:])))
        yaw = math.atan2(h[0] - p[0], h[1] - p[1])
        print('road', w, h, 'yaw', yaw)
        poses.append([round(h[0], 2), round(h[1], 2), round(yaw, 5)])
    print(poses)
if __name__ == '__main__':
    report()
