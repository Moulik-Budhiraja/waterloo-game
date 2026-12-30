"""Pipe one day of Regional GTFS to the fleet-only block rehearsal."""
import csv
import io
import json
import sys
from zipfile import ZipFile


def rows(name):
    with feed.open(name + '.txt') as stream:
        yield from csv.DictReader(io.TextIOWrapper(stream, encoding='utf-8-sig', newline=''))


def seconds(value):
    h, m, s = map(int, value.split(':'))
    return h * 3600 + m * 60 + s


with ZipFile(sys.argv[1]) as feed:
    services = {r['service_id'] for r in rows('calendar_dates')
                if r['date'] == sys.argv[2] and r['exception_type'] == '1'}
    if not services:
        sys.exit('No service date in archive')
    numbers = {r['route_id']: r['route_short_name'] for r in rows('routes') if r['route_type'] == '3'}
    trips = {r['trip_id']: r for r in rows('trips') if r['service_id'] in services and r['route_id'] in numbers}
    starts = {}
    for r in rows('stop_times'):
        trip = r['trip_id']
        if trip in trips:
            start = seconds(r['departure_time'])
            starts[trip] = min(starts.get(trip, start), start)
    assert len(starts) == len(trips)
    print(json.dumps([dict(block=r['block_id'], route=numbers[r['route_id']], departure=starts[k], trip=k)
                      for k, r in trips.items()]))
