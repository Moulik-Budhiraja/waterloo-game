"""Reproduce the 20 December 2026 source survey from the source root.

Use Python 3 with Shapely 2. Pass an empty directory outside source for the
download cache. Use a fresh directory for another vintage. No game writes.
"""
import csv
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import urlencode

from shapely import STRtree
from shapely.geometry import Point, shape
from shapely.ops import unary_union

cache = Path(sys.argv[1]).resolve()
assert cache != Path.cwd() and Path.cwd() not in cache.parents
cache.mkdir(parents=True, exist_ok=True)
maps = 'https://geo.statcan.gc.ca/geo_wa/rest/services/2021/Digital_boundary_files/MapServer/'
kitchener = 'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
waterloo = 'https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/'
profiles = 'https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_'
cities = ['3530013', '3530016']
leaves = [*range(1532, 1543), *range(1544, 1560), *range(1561, 1571), *range(1572, 1590)]
languages = [835, 843, 897, 917, 940, 949, 953, 969, 970, 971, 1014, 1018]
ids = [1, 4, 5, 8, 9, 13, 15, 24, 41, 47, 50, 51, 52, 53, 54, 55, 57, 100,
       *range(103, 111), 228, 229, 230, *range(246, 267), 721, 722, 724, 725, 726,
       *languages, 1046, 1400, 1401, 1402, 1403, 1513, 1514, 1515, 1522, 1523, 1530, *leaves]


def fetch(name, url):
    path = cache / name
    if not path.exists():
        raw = subprocess.check_output(['curl', '-fsSL', '--retry', '2', '--max-time', '90', url])
        path.write_bytes(raw)
    return path


def features(name, url, where, fields, key):
    query = urlencode(dict(where=where, outFields=fields, returnGeometry='true', outSR=4326, f='geojson'))
    data = json.loads(fetch(name + '.geojson', url + '/query?' + query).read_bytes())
    assert not data.get('exceededTransferLimit') and not data.get('properties', {}).get('exceededTransferLimit')
    result = {}
    for row in data['features']:
        p = row['properties']
        uid = p[key]
        g = shape(row['geometry'])
        assert uid and uid not in result and g.is_valid and g.area > 0
        result[uid] = (p, g)
    return dict(sorted(result.items()))


csd = features('9', maps + '9', "CSDUID IN ('3530013','3530016')", '*', 'CSDUID')
ct = features('11', maps + '11', "CTUID LIKE '541%'", '*', 'CTUID')
da = features('12', maps + '12', "DAUID LIKE '3530%'", '*', 'DAUID')
plan = features('planning', kitchener + 'Planning_Communities/FeatureServer/0', '1=1',
                'PLANNINGCOMMUNITYID,PLANNING_COMMUNITY,CENSUSID', 'PLANNINGCOMMUNITYID')
assoc = features('associations', kitchener + 'Neighbourhood_Association/FeatureServer/0', '1=1',
                 'NEIGHBOURHOODASSOCIATIONID,NEIGHBOURHOOD_ASSOCIATION,CATEGORY', 'NEIGHBOURHOODASSOCIATIONID')
west = features('waterloo', waterloo + 'NeighbourhoodAssociations/FeatureServer/0', '1=1',
                'NAME,STATUS', 'NAME')
print('Boundary counts', *(len(layer) for layer in (csd, ct, da, plan, assoc, west)))
print('Planning CENSUSID count', len({p['CENSUSID'] for p, _ in plan.values()}))
print('Waterloo statuses', Counter(p['STATUS'] for p, _ in west.values()))
print('Kitchener categories', Counter(p['CATEGORY'] for p, _ in assoc.values()))


def covers(layer, point):
    return [k for k, (_, g) in layer.items() if g.covers(point)]


parents = {}
for d, (_, g) in da.items():
    point = g.representative_point()
    found = covers(csd, point)
    if found:
        city, = found
        tract, = covers(ct, point)
        for parent in (csd[city][1], ct[tract][1]):
            assert g.difference(parent).area < g.area * 1e-8
        parents[d] = city, tract
for col, layer in enumerate((csd, ct)):
    counts = Counter(v[col] for v in parents.values())
    for uid in counts:
        combined = unary_union([da[d][1] for d, pair in parents.items() if pair[col] == uid])
        polygon = layer[uid][1]
        assert combined.symmetric_difference(polygon).area < polygon.area * 1e-8
print('City and tract joins', Counter(c for c, t in set(parents.values())), Counter(c for c, t in parents.values()))
for x, z in [(461.62, -688.55), (446.84, -739.8), (465.38, -702.62)]:
    pt = Point(-80.542 + x / 80920, 43.47 - z / 111110)
    print('Lester', x, z, *(covers(layer, pt) for layer in [csd, ct, da, west]))

values = {}
flags = Counter()
for level, layer, keys in [('CSD', csd, cities), ('CT', ct, sorted({t for c, t in parents.values()})),
                           ('DA', da, sorted(parents))]:
    for i in range(0, len(keys), 22):
        batch = keys[i:i+22]
        refs = {k: layer[k][0]['DGUID'].replace('.', '_') for k in batch}
        url = profiles + level + '/A5.' + '+'.join(refs.values()) + '.1.' + '+'.join(map(str, ids)) + '.1?format=csv'
        with fetch(level + str(i) + '.csv', url).open(encoding='utf-8-sig') as stream:
            for r in csv.DictReader(stream):
                k, j = r['ALT_GEO_CODE'], int(r['CHARACTERISTIC'])
                assert r['REF_AREA'] == refs[k] and r['DATAFLOW'] == 'STC_CP:DF_' + level + '(1.3)'
                assert (r['FREQ'], r['TIME_PERIOD'], r['GENDER'], r['STATISTIC']) == ('A5', '2021', '1', '1')
                assert r['GEO_LEVEL'] == {'CSD': '4', 'CT': '12', 'DA': '13'}[level]
                cells = values.setdefault(k, {})
                assert j in ids and j not in cells
                if r['FLAG']:
                    flags[level, k, r['FLAG']] += 1
                cells[j] = int(r['OBS_VALUE']) if r['OBS_VALUE'] else None
                assert (cells[j] is None) == (r['FLAG'] == '6')
        assert all(set(values[k]) == set(ids) for k in batch)

print('Cells', len(values), len(ids), sum(map(len, values.values())), 'flags', sorted(flags.items()))
display = [1, 5, 8, 9, 15, 24, 41, 47, 100, 103, 105, 109, 110, 229, 721, 726, 1046, 1400, 1402, 1513, 1515, 1522, 1523, *languages, 1552, 1554, 1558, 1564, 1576, 1578, 1585]
print('City columns', ids)
for city in cities:
    print(city, [values[city][j] for j in ids])
    for group in (sorted({t for c, t in parents.values() if c == city}), [d for d, (c, t) in parents.items() if c == city]):
        sums = [sum(values[k][j] for k in group) for j in (1, 4, 5)]
        assert sums == [values[city][j] for j in (1, 4, 5)]
        print(city, len(group), sums, 'missing medians', sum(values[k][229] is None for k in group))
    for t in sorted({t for c, t in parents.values() if c == city}):
        for j in (1, 4, 5):
            assert sum(values[d][j] for d in parents if parents[d][1] == t) == values[t][j]

print('DA and CT columns', display)
for d, polygon in [('35300372', plan[7]), ('35300843', plan[10]), ('35300135', assoc[7731]),
                   ('35300129', assoc[7731]), ('35300357', plan[16]), ('35300717', plan[20]),
                   ('35301033', assoc[7926]), ('35301060', assoc[7926]), ('35301031', plan[46]),
                   ('35300919', assoc[7754]), ('35300296', west['Northdale']), ('35300066', west['Northdale']),
                   ('35300273', west['Westvale']), ('35300222', plan[20])]:
    assert polygon[1].intersection(da[d][1]).area > 0
    for k in (d, parents[d][1]):
        print(k, [values[k][j] for j in display])

# Check the numeric columns printed in the spec against the extracts.
spec = Path('design/specs/neighbourhood-demographic-profiles.md').read_text()
samples = [line for line in spec.splitlines() if line.startswith('| ') and ' · 541' in line]
assert len(samples) == 13
for line in samples:
    cells = [cell.strip() for cell in line.strip('|').split('|')]
    d, t = cells[1].split(' · ')
    assert parents[d][1] == t
    actual = [int(n) for n in re.findall(r'[0-9]+', ' '.join(cells[2:]))]
    v = values[d]
    expected = [v[i] for i in [9, 15, 24, 8, 103, 109, 110, 100, 229]]
    expected += [values[t][229]] + [v[i] for i in [1515, 1522, 1513, 726, 721, 1402, 1400]]
    assert actual == expected, (d, actual, expected)
print('Verified', len(samples), 'DA and CT examples against the spec')

for layer, city in [(plan, cities[0]), (assoc, cities[0]), (west, cities[1])]:
    matches = Counter()
    for d, (c, t) in parents.items():
        if c != city:
            continue
        clipped = [k for k, (_, g) in layer.items() if da[d][1].intersection(g).area > 0]
        if layer is assoc and 7926 in clipped:
            print('Huron overlap', d, t)
        matches[len(clipped)] += 1
    print('Layer', len(layer), 'DA counts by positive-area intersections', sorted(matches.items()))
    assert all(g.intersection(csd[city][1]).area > 0 for _, g in layer.values())

# Verify the actual two-city extent of the game export independently of the survey.
anchors = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
    import {readBuildings} from './tools/things/building-classification/survey.mjs'
    const rows=[...readBuildings('.').rows()]
    console.log(JSON.stringify(rows.map(r=>[r.anchor,r.city,r.attributes.neighbourhood])))
"""]))
tree = STRtree([g for _, g in da.values()])
for city, code in zip(['Kitchener', 'Waterloo'], cities):
    pts = [Point(-80.542 + x/80920, 43.47 - z/111110) for (x, z), c, _ in anchors if c == city]
    assert all(csd[code][1].covers(pt) for pt in pts)
    print(city, 'anchors', len(pts), 'distinct DAs', len({d for pt in pts for d in tree.query(pt, predicate='intersects')}))
print('Classified neighbourhoods', sum(label is not None for _, _, label in anchors))
