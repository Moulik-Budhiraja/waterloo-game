"""Read the Region's 11 December 2026 bus ZIP offline. Pass its path as argv[1]."""
from collections import Counter
import csv
import hashlib
import io
from pathlib import Path
import sys
from zipfile import ZipFile


def rows(archive, name):
    with archive.open(name + '.txt') as stream:
        yield from csv.DictReader(io.TextIOWrapper(stream, encoding='utf-8-sig', newline=''))


path = Path(sys.argv[1])
digest = hashlib.sha256(path.read_bytes()).hexdigest()
print('Bus ZIP', digest)
if digest != 'f60de504944d160d14b972dbdc8d7b1dcdf81621cb88dd1dd4f2341841a1d2a0':
    sys.exit('Different publication. Recheck calendar format, service date and selected trips.')

with ZipFile(path) as feed:
    active = {r['service_id'] for r in rows(feed, 'calendar_dates')
              if r['exception_type'] == '1' and r['date'] == '20261217'}
    trips = list(rows(feed, 'trips'))
    day = [r for r in trips if r['service_id'] in active]
    print('All trips, wheelchair/bike flags', len(trips),
          Counter((r['wheelchair_accessible'], r['bikes_allowed']) for r in trips))
    print('Longest headsign', max((len(r['trip_headsign']), r['trip_headsign']) for r in trips))
    print('All 302 destinations', Counter(r['trip_headsign'] for r in trips if r['route_id'] == '302'))
    for label, routes in [('region', None), ('302', {'302'}), ('iXpress', set(map(str, range(201, 207)))),
                          ('13', {'13'})]:
        selected = [r for r in day if routes is None or r['route_id'] in routes]
        assert all(r['block_id'] for r in selected)
        print('17 Dec', label, 'trips / distinct blocks', len(selected), len({r['block_id'] for r in selected}))
    picks = {'4235941', '4236054'}
    for trip in day:
        if trip['trip_id'] in picks:
            print('UW', trip['trip_id'], trip['route_id'], trip['block_id'], trip['trip_headsign'])
    calls = {t: [] for t in picks}
    for row in rows(feed, 'stop_times'):
        if row['trip_id'] in picks:
            calls[row['trip_id']].append((int(row['stop_sequence']), row['stop_id'],
                                          row['arrival_time'], row['departure_time']))
    print('UW turnaround', sorted(calls['4236054'])[-1], sorted(calls['4235941'])[:3])

# Explicit design inputs, independent of the public timetable.
lots = {
    'lfs': [(21201, 20), (21301, 20), (21401, 20)],
    'lfs-express': [(21421, 12)],
    'hev': [(22101, 16), (22201, 16), (22401, 44), (22501, 16)],
    'lfse': [(22301, 11)],
    'xd40': [(21501, 20), (21701, 30), (21901, 5)],
    'xd40-express': [(21601, 20)],
    'xd40-ion': [(21759, 9)]
}
fleet = [(variant, number) for variant, ranges in lots.items() for first, count in ranges
         for number in range(first, first + count)]
assert len(fleet) == len({number for _, number in fleet}) == 259
ages = [2026 - (2000 + (number // 100) % 100) for _, number in fleet]
print('Chosen active mix', len(fleet), Counter(k for k, _ in fleet))
print('Chosen age span, sum, clean/used/worn', min(ages), max(ages), sum(ages),
      Counter('clean' if a < 3 else 'used' if a < 9 else 'worn' for a in ages))
print('Including one heritage unit', len(fleet) + 1)
