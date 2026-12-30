"""Clip the Ontario ODbL extract after resolving native ways and multipolygons.
Usage: python3 ontario.py ../registers. Requires osmium 4 and Shapely 2.
"""
from pathlib import Path
from collections import Counter
import hashlib, json, sys
import osmium as osm
import shapely as s
from shapely.geometry import LineString, mapping
from shapely.ops import polygonize, unary_union
import tempfile

root = Path(sys.argv[1])
source = root/'ontario.osm.pbf'
with source.open('rb') as stream:
    print('© OpenStreetMap contributors, ODbL',hashlib.file_digest(stream,'sha256').hexdigest(),flush=True)
areas = {}
for b in json.load((root/'boundaries.json').open())['elements']:
    def coords(m):
        return [(p['lon'],p['lat']) for p in m['geometry']]
    def fill(role):
        return unary_union(list(polygonize([LineString(coords(m)) for m in b['members']
                                            if m['type']=='way' and m['role']==role])))
    a = fill('outer').difference(fill('inner'))
    assert a.is_valid and a.area > .005
    s.prepare(a)
    areas[b['tags']['name']] = a
    print(b['id'], b['version'], a.bounds, flush=True)
assert set(areas)=={'Waterloo','Kitchener'}
factory = osm.geom.WKBFactory()
keys = ('building','building:part')
tmp = tempfile.TemporaryDirectory(dir=root)
proc = (osm.FileProcessor(source).with_locations('sparse_file_array,'+tmp.name+'/location.idx')
        .with_areas(osm.filter.KeyFilter(*keys))
        .with_filter(osm.filter.EntityFilter(osm.osm.AREA))
        .with_filter(osm.filter.KeyFilter(*keys)))
counts=Counter()
with (root/'ontario.pending').open('w') as out, (root/'unassembled.ndjson').open('w') as bad:
    for a in proc:
        # Resolve geometry before filtering, including crossings with no vertex
        # inside a municipal boundary. Log failed province-wide assemblies so
        # area controls can distinguish a malformed ring from a missing key.
        try:
            if not a.num_rings()[0]:
                raise ValueError('no exterior')
            shape = s.from_wkb(factory.create_multipolygon(a))
        except (RuntimeError,ValueError) as exc:
            counts['unassembled']+=1
            bad.write(json.dumps(dict(id=('way/' if a.from_way() else 'relation/')+str(a.orig_id()),reason=str(exc)))+'\n')
            continue
        cities = [k for k,v in areas.items() if v.intersects(shape)]
        if not cities:
            continue
        tags = dict(a.tags)
        for city in cities:
            if 'building' in tags:
                counts[city]+=1
                counts[city+' yes']+=int(tags['building']=='yes')
        kind = 'way' if a.from_way() else 'relation'
        counts[kind]+=1
        counts['crossing']+=int(len(cities)>1)
        out.write(json.dumps(dict(id=kind+'/'+str(a.orig_id()),version=a.version,
                    date=str(a.timestamp),cities=cities,tags=tags,geometry=mapping(shape)))+'\n')
assert counts['way']>0 and all(counts[k]>0 for k in areas)
(root/'ontario.pending').replace(root/'ontario.ndjson')
print(counts)
