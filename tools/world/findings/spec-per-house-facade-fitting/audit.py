"""Run from source. Optional positional arguments are GRT bus and rail GTFS ZIPs, in order.
Supply the Overpass JSON as a third file to repeat the campus sample.
This is a regression sample on the old home style, not a classification or final survey.
"""
from collections import Counter, defaultdict
import csv
import gzip
import hashlib
import io
import json
from pathlib import Path
import sys
import zipfile

if len(sys.argv) not in (1,3,4):
    raise SystemExit('usage: python3 audit.py [BUS.zip RAIL.zip [CAMPUS.json]]')

data = json.loads(Path('public/assets/campus.json').read_bytes())
homes = {b['id']: b for b in data['blocks'] if b.get('city', {}).get('style') == 'home'}
print(data['date'], len(data['blocks']), len(homes), sorted(Counter(b['levels'] for b in homes.values()).items()))
print('fields', {k:sum(k in b['city'] for b in homes.values()) for k in ['front','garage','form','wing','number']})
print('consumers', sorted(x['id'] for p in Path('design/wishlist').glob('*.json')
                          for x in json.loads(p.read_bytes()) if 'per-house-facade-fitting' in x['deps']))

def point(lon, lat):
    return (round((float(lon)+80.542)*80920, 2), round((43.47-float(lat))*111110, 2))

def distance2(p, a, b):
    x, y = p[0]-a[0], p[1]-a[1]
    u, v = b[0]-a[0], b[1]-a[1]
    t = min(1, max(0, (x*u+y*v)/(u*u+v*v))) if u or v else 0
    return (x-t*u)**2 + (y-t*v)**2

def turn(p, a, b):
    return (p[0]-a[0])*(b[1]-a[1]) - (p[1]-a[1])*(b[0]-a[0])

def separation2(a, b, c, d):
    if turn(a,c,d)*turn(b,c,d)<0 and turn(c,a,b)*turn(d,a,b)<0:
        return 0
    return min(distance2(a,c,d), distance2(b,c,d), distance2(c,a,b), distance2(d,a,b))

def nearest(lines):
    ring = homes[222365343]['p']
    return min((separation2(a,b,c,d)**0.5, key) for key,line in lines
               for c,d in zip(line,line[1:]) for a,b in zip(ring,ring[1:]+ring[:1]))

def sample(lines):
    cells = defaultdict(set)
    for line in lines:
        for p,q in zip(line,line[1:]):
            for x in range(int((min(p[0],q[0])-60)//100), int((max(p[0],q[0])+60)//100)+1):
                for y in range(int((min(p[1],q[1])-60)//100), int((max(p[1],q[1])+60)//100)+1):
                    cells[x,y].add((p,q))
    hits = set()
    for key, b in homes.items():
        ring = b['p']
        xs,ys = zip(*ring)
        candidates = {s for x in range(int(min(xs)//100), int(max(xs)//100)+1)
                      for y in range(int(min(ys)//100), int(max(ys)//100)+1) for s in cells[x,y]}
        if any(separation2(a,b,c,d) <= 60**2 for c,d in candidates for a,b in zip(ring,ring[1:]+ring[:1])):
            hits.add(key)
    return hits

ways = json.loads(gzip.decompress(next(Path('tools/things/street-furniture-survey').glob('ways-w-*.json.gz')).read_bytes()))
roads = [(e['id'], [point(p['lon'],p['lat']) for p in e['geometry']]) for e in ways['elements']
         if e['tags']['highway'].removesuffix('_link') in ('motorway','trunk','primary','secondary','tertiary')]
sets = [sample([line for _,line in roads])]
print('OSM',ways['timestamp_osm_base'],len(roads),len(sets[0]),nearest(roads))
for path in sys.argv[1:3]:
    with zipfile.ZipFile(path) as z:
        def rows(f):
            with z.open(f+'.txt') as stream:
                yield from csv.DictReader(io.TextIOWrapper(stream,encoding='utf-8-sig'))
        services = {r['service_id'] for r in rows('calendar_dates') if r['exception_type']=='1'}
        keys = {r['shape_id'] for r in rows('trips') if r['service_id'] in services}
        shapes = defaultdict(list)
        for r in rows('shapes'):
            if r['shape_id'] in keys:
                shapes[r['shape_id']].append((int(r['shape_pt_sequence']),point(r['shape_pt_lon'],r['shape_pt_lat'])))
        if not keys or shapes.keys() != keys or any(len(s)<2 for s in shapes.values()):
            raise ValueError('Missing or incomplete shapes in '+path)
        sets.append(sample([[p for _,p in sorted(s)] for s in shapes.values()]))
        print(hashlib.sha256(Path(path).read_bytes()).hexdigest(),len(keys),len(sets[-1]))
# GET https://overpass.openstreetmap.fr/api/interpreter with the following data parameter.
# [out:json][timeout:35];(way["amenity"~"^(college|university)$"](43.45,-80.565,43.50,-80.515);rel["amenity"~"^(college|university)$"](43.45,-80.565,43.50,-80.515););out meta geom;
if len(sys.argv) == 4:
    campus = json.loads(Path(sys.argv[3]).read_bytes())
    if campus.get('remark') or not campus['elements']:
        raise ValueError('Incomplete campus response')
    borders = []
    for item in campus['elements']:
        parts = [item] if item['type']=='way' else [m for m in item['members'] if m['role']=='outer']
        lines = [[point(p['lon'],p['lat']) for p in part['geometry']] for part in parts]
        print(item['id'], item['version'], len(sample(lines)))
        borders.extend((m.get('ref',item['id']),line) for m,line in zip(parts,lines))
    sets.append(sample([line for _,line in borders]))
    print('campus',campus['osm3s']['timestamp_osm_base'],len(sets[-1]),nearest(borders))
print('masks',sorted(Counter(''.join(str(int(k in s)) for s in sets) for k in homes).items()))
print('control',222365343,[222365343 in s for s in sets])
