"""Run from source with the Region's static bus ZIP. Read only, one pass over calls."""
from collections import Counter, defaultdict
import csv
import gzip
import hashlib
import io
import json
import math
from pathlib import Path
import re
import subprocess
import sys
import zipfile

archive = Path(sys.argv[1])
print('SHA256', hashlib.sha256(archive.read_bytes()).hexdigest())
feed = zipfile.ZipFile(archive)


def rows(name):
    with feed.open(name + '.txt') as f:
        yield from csv.DictReader(io.TextIOWrapper(f, encoding='utf-8-sig', newline=''))


def inside(ring, x, z):
    a, b = ring[-1]
    result = False
    for c, d in ring:
        if (b > z) != (d > z) and x < a + (c-a)*(z-b)/(d-b):
            result = not result
        a, b = c, d
    return result


owner = Path('tools/things/street-furniture-survey')
base = owner / 'placements/bus-stop-signs'
survey = json.loads((base / 'family.json').read_text())
digest = json.loads((owner / 'atlas.json').read_text())['files']['osm-bus-stop-signs']['digest']
with gzip.open(base / ('osm-bus-stop-signs-' + digest + '.json.gz')) as f:
    osm = json.load(f)
print('Survey', digest, survey['survey']['counts'])
locations = list(rows('stops'))
print('Locations', Counter(r['location_type'] for r in locations))
stops = {r['stop_id']: r for r in locations if r['location_type'] == '0'}
points = {k: [round((float(s['stop_lon'])+80.542)*80920, 2),
              round((43.47-float(s['stop_lat']))*111110, 2)] for k, s in stops.items()}
game = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import {insideWorld} from './src/geo.ts'
import {terminalStops} from './src/terminal-plan.ts'
import {busway} from './src/rail-line.ts'
import fs from 'node:fs'
const points=JSON.parse(fs.readFileSync(0))
const map=JSON.parse(fs.readFileSync('public/assets/campus.json'))
const posts=map.streetPlan.posts.filter(r=>r[3]==='bus')
console.log(JSON.stringify({
  raw:map.props.filter(r=>r[2]==='bus').length,posts,
  live:Object.keys(points).filter(k=>insideWorld(...points[k])),
  flags:terminalStops.map(s=>[String(s.code),busway.world(s.u,s.v)])
}))
"""], input=json.dumps(points).encode()))
live = set(game['live'])
codes = {s['stop_code']: k for k, s in stops.items()}
print('Distinct codes, invalid format', len(codes), [k for k in codes if not re.fullmatch('[0-9]{4}', k)])
routes = {r['route_id']: r for r in rows('routes') if r['route_type'] == '3'}
express = {r['route_short_name'] for r in routes.values() if r['route_long_name'].startswith('iXpress')}
dates = defaultdict(set)
for row in rows('calendar_dates'):
    assert row['exception_type'] == '1'
    dates[row['service_id']].add(row['date'])
days = set.union(*dates.values())
print('Dates', min(days), max(days), len(days), 'routes', len(routes), 'iXpress', sorted(express))
trips = {t['trip_id']: (t['route_id'], t['service_id']) for t in rows('trips')}
calls, board, thursday = (defaultdict(set) for _ in range(3))
departures = defaultdict(list)
total = 0
for r in rows('stop_times'):
    rid, service = trips[r['trip_id']]
    if rid not in routes or not dates[service]:
        continue
    total += 1
    route = '301R' if rid == '3011' else routes[rid]['route_short_name']
    key = r['stop_id']
    assert key in stops and r['drop_off_type'] == '0' and r['pickup_type'] in ('0', '1')
    calls[key].add(route)
    if r['pickup_type'] == '0':
        board[key].add(route)
        if '20261217' in dates[service]:
            thursday[key].add(route)
            departures[key].append((r['departure_time'], route, r['trip_id']))
print('Trips, calls, distinct platforms', len(trips), total, len(calls))


def describe(name, keys):
    print(name, len(keys), 'served Thursday pickups', sum(bool(thursday[k]) for k in keys),
          'arrival only', sum(not board[k] for k in keys),
          'has arrival-only route', sum(bool(calls[k]-board[k]) for k in keys),
          'shuttle only', sum(calls[k] == {'301R'} for k in keys),
          '302', sum('302' in calls[k] for k in keys))
    print('All calls by route count', sorted(Counter(len(calls[k]) for k in keys).items()),
          'express only / mixed / other',
          sum(bool(calls[k]) and calls[k] <= express for k in keys),
          sum(bool(calls[k] & express and calls[k]-express) for k in keys),
          sum(not (calls[k] & express) for k in keys))
    print('Most routes', max((len(calls[k]), k, sorted(calls[k])) for k in keys))


describe('Region', set(calls))
describe('World', live)
cities = set()
for area in survey['coverage']:
    city = area['city']
    ring, = area['geometry']['coordinates']
    keys = {k for k in calls if inside(ring, *points[k])}
    cities.update(keys)
    describe(city, keys)
    expected = {stops[k]['stop_code'] for k in keys}
    observations = [o['element']['tags'] for o in osm if city[0] in o['areas']]
    bus = [o for o in observations if o.get('highway') == 'bus_stop']
    refs = {o['ref'] for o in bus if o.get('ref')}
    print('World overlap, observations, bus, ref, both, feed only, OSM only',
          len(keys & live), len(observations), len(bus), len(refs),
          len(refs & expected), len(expected-refs), len(refs-expected))
describe('Both cities', cities)
print('Outside both', len(set(calls)-cities), 'world outside both', sorted(live-cities))
old = {p[4] for p in game['posts']}
flags = dict(game['flags'])
legacy = old | flags.keys()
current = {stops[k]['stop_code'] for k in live}
print('Raw props, street posts, terminal, matches, unmatched old, new',
      game['raw'], len(game['posts']), len(flags), len(legacy & current), sorted(legacy-current), sorted(current-legacy))
for label in sorted(set('1260 1262 1223 1264 1078 1123 2531 4254 1112 3949 4250 3309 6017 6107 3493 3486 6024'.split()) |
                    (current-legacy) | {max(cities, key=lambda k: (len(calls[k]), k))}):
    k = codes.get(label)
    if k:
        print(label, stops[k]['stop_name'], points[k], 'inside', k in live, 'board', sorted(board[k]),
              'arrival only', sorted(calls[k]-board[k]), 'Thu', sorted(thursday[k]),
              'lamp gap m', round(math.dist(points[k], flags[label]), 3) if label in flags else '-')
    else:
        print(label, 'absent')
print('1262 departures', sorted(departures[codes['1262']])[:7])
for label in ('1262', '1260', '1123', '3641'):
    day = departures[codes[label]]
    for route in sorted(thursday[codes[label]]):
        times = sorted(time for time, rid, _ in day if rid == route)
        print('Dec 17', label, route, len(times), times[0], times[-1])
print('301R service dates', sorted(set().union(*(dates[s] for r,s in trips.values() if r == '3011'))))
print('Arrival-only and shuttle-only codes', sorted(k for k in calls if not board[k]),
      sorted(k for k in calls if calls[k] == {'301R'}))
for name, keys in [('Cities', cities), ('World', live)]:
    print(name, 'boarding express / other, busiest departure day sample',
          sum(bool(board[k] & express) for k in keys), sum(not (board[k] & express) for k in keys),
          max((len(departures[k]), k) for k in keys))
if len(sys.argv) > 2:
    # Three pages of the separate Region inventory. Keep raw downloads out of source.
    from datetime import datetime, timezone
    data = json.loads(Path(sys.argv[2]).read_text())
    assert len(data) == len({r['OBJECTID'] for r in data})
    print('Inventory', Counter(r['Status'] for r in data), len({r['EasyGo'] for r in data}),
          datetime.fromtimestamp(max(r['EditDate'] or 0 for r in data)/1000, timezone.utc))
    for area in survey['coverage']:
        city = area['city']
        ring, = area['geometry']['coordinates']
        expected = {stops[k]['stop_code'] for k in calls if inside(ring, *points[k])}
        local = [r for r in data if r['Municipality'] == city]
        active = {str(r['EasyGo']) for r in local if r['Status'] == 'Active'}
        print(city, Counter(r['Status'] for r in local), 'unique active, both, active only, feed only',
              len(active), len(active & expected), len(active-expected), len(expected-active), sorted(expected-active))
