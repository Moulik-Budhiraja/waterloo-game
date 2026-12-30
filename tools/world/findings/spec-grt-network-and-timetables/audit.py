"""From the source root, pass the Region's December 11 bus ZIP as argv[1].
Stream the large call table one trip at a time. Pass a second path to export the rehearsal calls.
The optional small extract is for regression tests after the publication rotates.
"""
from collections import Counter, defaultdict
from itertools import groupby
from pathlib import Path
from zipfile import ZipFile
import csv
import gzip
import hashlib
import io
import json
import math
import re
import subprocess
import sys

archive = Path(sys.argv[1])
digest = hashlib.sha256()
with archive.open('rb') as stream:
    for chunk in iter(lambda: stream.read(65536), b''):
        digest.update(chunk)
print('Bus ZIP', digest.hexdigest())
feed = ZipFile(archive)


def rows(name):
    with feed.open(name + '.txt') as data:
        yield from csv.DictReader(io.TextIOWrapper(data, encoding='utf-8-sig', newline=''))


def point(lon, lat):
    return round((float(lon)+80.542)*80920, 2), round((43.47-float(lat))*111110, 2)


def contains(ring, pt):
    x, z = pt
    inside = False
    a, b = ring[-1]
    for c, d in ring:
        if (b > z) != (d > z) and x < (c-a)*(z-b)/(d-b)+a:
            inside = not inside
        a, b = c, d
    return inside


survey = Path('tools/things/street-furniture-survey/placements/bus-stop-signs')
family = json.loads((survey/'family.json').read_text())
areas = {r['city'][0]: r['geometry']['coordinates'] for r in family['coverage']}
assert all(len(rings) == 1 for rings in areas.values())
snapshot = json.loads((survey.parents[1]/'atlas.json').read_text())
osmfile = survey/('osm-bus-stop-signs-' + snapshot['files']['osm-bus-stop-signs']['digest'] + '.json.gz')
osm = json.loads(gzip.decompress(osmfile.read_bytes()))
stops = {s['stop_id']: s for s in rows('stops')}
xy = {k: point(s['stop_lon'], s['stop_lat']) for k, s in stops.items() if s['location_type'] == '0'}
city = {k: next((a for a, rings in areas.items() if contains(rings[0], p)), 'other') for k, p in xy.items()}
print('Location types', Counter(s['location_type'] for s in stops.values()), 'platforms', Counter(city.values()))
for a in areas:
    records = [o['element'] for o in osm if a in o['areas'] and o['element']['tags'].get('highway') == 'bus_stop']
    codes = {e['tags']['ref'] for e in records if e['tags'].get('ref')}
    expected = {stops[k]['stop_code'] for k in city if city[k] == a}
    print(a, 'OSM bus features, unique refs, shared refs, GTFS only, OSM only',
          len(records), len(codes), len(codes & expected), len(expected-codes), len(codes-expected))
print('Survey controls', family['survey']['counts'])
game = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import {insideWorld} from './src/geo.ts'
import {terminalStops} from './src/terminal-plan.ts'
import {busway} from './src/rail-line.ts'
import {pickups} from './src/ion-day.ts'
import {readFileSync} from 'node:fs'
import {load} from './tools/world/wishlist.mjs'
const points=JSON.parse(readFileSync(0,'utf8'))
const props=JSON.parse(readFileSync('public/assets/campus.json')).props.filter(t=>t[2]==='bus')
console.log(JSON.stringify({props:props.length,pickups,
  consumers:load().filter(i=>i.deps.includes('grt-network-and-timetables')).map(i=>i.id),
  live:Object.keys(points).filter(k=>insideWorld(...points[k])),
  flags:terminalStops.map(s=>[String(s.code),busway.world(s.u,s.v)])}))
"""], input=json.dumps(xy).encode()))
print('World platforms, props and consumers', len(game['live']), game['props'], len(game['consumers']), game['consumers'])
for k, p in game['flags']:
    if k in xy:
        print('UW', k, xy[k], 'flag', [round(v, 3) for v in p], 'gap m', round(math.dist(p, xy[k]), 3))

dates = defaultdict(set)
for row in rows('calendar_dates'):
    assert row['exception_type'] == '1'
    dates[row['date']].add(row['service_id'])
routes = {r['route_id']: r['route_long_name'] for r in rows('routes') if r['route_type'] == '3'}
shapes = Counter(r['shape_id'] for r in rows('shapes'))
trips = {r['trip_id']: r for r in rows('trips')}
print('Date range, days, entries, services', min(dates), max(dates), len(dates),
      sum(map(len, dates.values())), len(set.union(*dates.values())))
print('Routes, trips, shapes, vertices', len(routes), len(trips), len(shapes), sum(shapes.values()))
print('Shuttle days', [d for d in sorted(dates) if any(s.startswith('3011-') for s in dates[d])])
day = '20261217'
daily = Counter()
for d in [day, '20261218', '20261219', '20261221', '20261225', '20261226', '20270104']:
    daily = Counter(t['route_id'] for t in trips.values() if t['service_id'] in dates[d])
    print(d, 'routes, trips, 302, 91, 29, 13', len(daily), sum(daily.values()), *[daily[k] for k in ('302', '91', '29', '13')])
used = defaultdict(set)
blocks = defaultdict(list)
calls = Counter()
times = Counter()
flags = Counter()
line = Counter()
seen = set()
patterns = defaultdict(set)
anomalies = Counter()
within = set()
pickups = []
route302 = Counter()
after = []
dailyStops = Counter()
platforms = {k: s['parent_station'] or ('UW' if s['stop_name'] == 'University Of Waterloo Station' else '') for k,s in stops.items()}
live = set(game['live'])
samples = {}
controls = {'4236054','4235941','4235942','4236085','4224686','4224761','4224762','4224763','4223651','4223668','4224840'}
scheduled = Counter()
days = Counter(s for v in dates.values() for s in v)
for tid, group in groupby(rows('stop_times'), key=lambda r: r['trip_id']):
    assert tid not in seen
    seen.add(tid)
    t = trips[tid]
    rid = t['route_id']
    assert rid in routes and t['shape_id'] in shapes
    qs = sorted(group, key=lambda r: int(r['stop_sequence']))
    ids = [q['stop_id'] for q in qs]
    assert all(k in xy for k in ids)
    used[rid].update(ids)
    patterns[rid].add((t['direction_id'], t['trip_headsign'], t['shape_id'], tuple(ids)))
    if set(ids) & live:
        within.add(rid)
    anomalies['repeated stop'] += len(ids) != len(set(ids))
    anomalies['arrival differs from departure'] += sum(q['arrival_time'] != q['departure_time'] for q in qs)
    anomalies['pickup error'] += qs[-1]['pickup_type'] != '1' or any(q['pickup_type'] != '0' for q in qs[:-1])
    anomalies['equal adjacent time'] += sum(a['departure_time'] == b['arrival_time'] for a,b in zip(qs,qs[1:]))
    anomalies['backwards time'] += sum(a['departure_time'] > b['arrival_time'] for a,b in zip(qs,qs[1:]))
    if rid == '302' and ids[-1]=='6017':
        print('Short', tid, qs[0]['departure_time'], qs[-1]['arrival_time'], t['trip_headsign'],
              day if t['service_id'] in dates[day] else min(d for d in dates if t['service_id'] in dates[d]))
    calls['all'] += len(qs)
    assert all(q['arrival_time'] <= q['departure_time'] for q in qs)
    flags.update((q['pickup_type'], q['drop_off_type']) for q in qs)
    times.update(q['departure_time'] for q in qs)
    if rid == '302':
        route302[ids[0], ids[-1], tuple(k for k in ids if platforms[k] == 'place_SPW')] += 1
        assert not any(platforms[k] == 'place_CML' for k in ids)
    scheduled['trips'] += days[t['service_id']]
    scheduled['calls'] += days[t['service_id']]*len(qs)
    if t['service_id'] not in dates[day]:
        continue
    calls[day] += len(qs)
    dailyStops.update(ids)
    if tid in controls:
        samples[tid] = dict(route=rid, block=t['block_id'], headsign=t['trip_headsign'],
                            direction=t['direction_id'], shape=t['shape_id'],
                            calls=[[q[k] for k in ('stop_sequence','stop_id','arrival_time','departure_time',
                                                   'pickup_type','drop_off_type')] for q in qs])
    line[rid] += 1
    start, end = qs[0]['departure_time'], qs[-1]['arrival_time']
    blocks[t['block_id']].append((start,end,tid,ids[0],ids[-1],rid))
    if tid in controls:
        print('Link', rid, tid, t['block_id'], ids[0], start, ids[1], qs[1]['arrival_time'], ids[-1], end)
    if tid in ('4235941', '4224761', '4224686'):
        print('Control', tid, t['shape_id'], t['block_id'], [(q['stop_id'],q['departure_time']) for q in qs])
    if rid == '13' and ids[0] == '1262':
        h,m,s = map(int,start.split(':'))
        pickups.append([h*3600+m*60+s,int(tid)])
    if end >= '24:00:00':
        after.append((end,rid,tid,ids[-1]))
assert len(seen) == len(trips)
print('Calls, flags, first and last times', calls, flags, min(times), max(times))
print('302 patterns', route302)
print('Thursday per route', sorted(line.items(),key=lambda p:int(p[0])))
print('UW outbound 13', len(pickups), sorted(pickups)[:7], 'legacy missing', [p for p in game['pickups'] if p not in pickups])
print('Overnight',len(after),sorted(after)[-3:])
print('Charles/Water', dailyStops['1273'], dailyStops['1292'])
print('Used stops', Counter(city[k] for k in set.union(*used.values())))
for a in ['W','K','WK']:
    keys = sorted([route for route, ids in used.items() if any(city[k] in a for k in ids)],key=int)
    print(a, len(keys), ','.join(keys))
print('World served', len(set(game['live']) & set.union(*used.values())))
gaps = defaultdict(list)
for block, runs in blocks.items():
    runs.sort()
    for prev, nxt in zip(runs, runs[1:]):
        hub = platforms[prev[4]]
        if hub in ('UW', 'place_CML', 'place_FVM', 'place_SPW') and hub == platforms[nxt[3]] and prev[1] < nxt[0]:
            gaps[hub].append((prev[1],nxt[0],block,prev[2],prev[4],nxt[2],nxt[3],prev[5],nxt[5]))
print('Blocks', len(blocks))
for hub, pairs in sorted(gaps.items()):
    print('Positive intervals', hub, len(pairs), sorted(pairs)[0], [p for p in pairs if p[5]=='4235941'])

print('Variant count by route', sum(map(len,patterns.values())), sorted(((r,len(v)) for r,v in patterns.items()),key=lambda p:int(p[0])))
print('Audit', anomalies, 'world routes', sorted(within,key=int))
print('Charles terminal matches', [k for k,s in stops.items() if 'charles' in s['stop_name'].lower() and 'terminal' in s['stop_name'].lower()])
print('Thursday trips by routes serving either city, used stops and routes outside both cities',
      sum(line[r] for r in keys),Counter(city[k] for k in dailyStops), sorted(set(routes)-set(keys)))

print('Expanded service', scheduled)
print('Selected control trips and calls', len(samples), sum(len(t['calls']) for t in samples.values()))
feed.close()
if len(sys.argv) > 2:
    assert samples.keys() == controls
    data = {'source': 'https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1',
            'sha256': digest.hexdigest(), 'date': day, 'zone': 'America/Toronto',
            'fields': ['stop_sequence','stop_id','arrival_time','departure_time','pickup_type','drop_off_type'],
            'trips': samples}
    formatted = json.dumps(data, sort_keys=True, indent=2)
    compact = re.sub(r'\[[^\[\]]+\]', lambda m: json.dumps(json.loads(m[0])), formatted)
    Path(sys.argv[2]).write_text(compact+'\n')
