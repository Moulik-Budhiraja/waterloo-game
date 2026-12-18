"""Pass the archived GRT static bus zip. Stdlib only."""
import csv
import io
import sys
from collections import Counter
from zipfile import ZipFile

feed = ZipFile(sys.argv[1])


def rows(name):
    return csv.DictReader(io.TextIOWrapper(feed.open(name+'.txt'),encoding='utf-8-sig'))


active = {r['service_id'] for r in rows('calendar_dates')
          if r['date']=='20261218' and r['exception_type']=='1'}
assert active, 'use a feed covering 18 Dec 2026'
stops = {r['stop_id']:r for r in rows('stops')}
trips = {r['trip_id']:r for r in rows('trips') if r['service_id'] in active}
targets = {'4058','4057','2665','2835'}
counts = Counter()
calls = {}
for row in rows('stop_times'):
    tid, sid = row['trip_id'],row['stop_id']
    if tid not in trips:
        continue
    t = trips[tid]
    if t['route_id']=='29':
        calls.setdefault(tid,[]).append((int(row['stop_sequence']),sid))
    if sid in targets:
        counts[sid,t['route_id'],t['direction_id'],t['trip_headsign'],t['shape_id']]+=1
        assert row['pickup_type']==row['drop_off_type']=='0'
for key,n in sorted(counts.items()):
    s=stops[key[0]]
    print(key,n,s['stop_name'],s['stop_lat'],s['stop_lon'])
assert {k[:2] for k in counts} == {('4058','29'),('4057','29'),('2665','8'),('2835','8')}
for sid,trip,neighbours in [('4058','4223183',['2833','4058','4059']),
                            ('4057','4223216',['4060','4057','2667'])]:
    seq = [s for _,s in sorted(calls[trip])]
    i=seq.index(sid)
    print(trip,seq[i-1:i+2])
    assert seq[i-1:i+2]==neighbours
    assert sum(v for k,v in counts.items() if k[0]==sid)==37
