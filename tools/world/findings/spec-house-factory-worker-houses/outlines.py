"""Run with Python 3, requests and Shapely 2.2. Pass a cache directory outside source."""
from pathlib import Path
from sys import argv
from collections import Counter
import json
import requests
from shapely.geometry import Polygon, Point

url = 'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
cache = Path(argv[1]).resolve()
assert cache.is_dir() and not cache.is_relative_to(Path.cwd())

def read(name, where):
    path = cache / (name + '.json')
    if not path.exists():
        response = requests.get(url + '/query', params=dict(where=where, outFields='*',
                                outSR=26917, f='json'), timeout=60)
        response.raise_for_status()
        result = response.json()
        assert 'features' in result and not result.get('exceededTransferLimit')
        path.write_bytes(response.content)
    result = json.loads(path.read_bytes())
    assert not result.get('exceededTransferLimit')
    return [(f['attributes'], Polygon(f['geometry']['rings'][0])) for f in result['features']]

places = read('houses', "LOCATION LIKE '% HILDA PL%' OR LOCATION IN ('231 VICTORIA ST N','61 ELLEN ST W','307 QUEEN ST S')")
streets = ['LOUISA ST', 'AHRENS ST W', 'WATERLOO ST']
survey = read('streets', ' OR '.join(f"LOCATION LIKE '% {name}'" for name in streets))
print('Outlines', len(places), len(survey))
for name in streets:
    homes = [r for r,p in survey if r['LOCATION'].endswith(' ' + name)
             and r['STATUS']=='ACTIVE' and r['SUBCATEGORY']=='SINGLE/SEMI/DUPLEX']
    period = [r for r in homes if 1890 <= (r['YEAR_BUILT'] or 0) <= 1925]
    print(name, len(homes), len(period), Counter(r['STORIES'] for r in period))

for r,p in sorted(places, key=lambda pair: pair[0]['LOCATION']):
    assert r['STATUS']=='ACTIVE'
    b = p.minimum_rotated_rectangle.exterior.coords
    dimensions = sorted(round(Point(u).distance(Point(v)),3) for u,v in zip(b[:2],b[1:3]))
    gap = min(q.distance(p) for s,q in places if r!=s)
    print(r['LOCATION'], r['BUILDINGID'], r['YEAR_BUILT'], r['STORIES'],
          round(p.area,2), dimensions, round(gap,2), tuple(round(v,2) for v in p.centroid.coords[0]))
    # Most northerly midpoint on the run looking toward the public street identified on the 2026 orthophoto.
    if r['BUILDINGID'] in (2018554,2009227):
        c = p.exterior.coords
        a,b = max(zip(c,c[1:]), key=lambda ab: (ab[0][1]+ab[1][1])/2)
        print('Street edge', a, b, round(Point(a).distance(Point(b)),3))

factory = read('rumpel', "LOCATION = '60 VICTORIA ST N'")
target = next(p for r,p in factory if r['BUILDINGID']==2011792)
for r,p in places + survey:
    if r['BUILDINGID'] in (2009227,2010261,2000085,2011786):
        print('Centre distance',r['LOCATION'],r['BUILDINGID'],r['YEAR_BUILT'],round(target.centroid.distance(p.centroid),2))
