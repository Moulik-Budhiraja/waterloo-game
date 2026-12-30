"""Run from source with Python 3.11+, requests, shapely 2 and an external cache."""
from collections import Counter
from pathlib import Path
from sys import argv
import json
import requests
from shapely.geometry import Polygon, Point

cache = Path(argv[1]).resolve()
assert cache.is_dir() and not cache.is_relative_to(Path.cwd())
waterloo = 'https://gis.waterloo.ca/maps/rest/services/Public/'
kitchener = 'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'

def get(name, url, fields, **params):
    path = cache / (name + '.json')
    if not path.exists():
        response = requests.get(url + '/query', params=dict(
            f='json', outFields=fields, **params), timeout=60)
        response.raise_for_status()
        data = response.json()
        assert 'features' in data and not data.get('exceededTransferLimit')
        path.write_bytes(response.content)
    data = json.loads(path.read_bytes())
    assert not data.get('exceededTransferLimit')
    return data['features']

def measure(p):
    c = p.minimum_rotated_rectangle.exterior.coords
    return round(p.area, 2), sorted(round(Point(a).distance(Point(b)), 3)
                                    for a,b in zip(c[:2],c[1:3]))

addresses = {}
for name, names in [('addr',['FIR ST','STATE ST','MAPLE CRT','STATE CRT']),
                    ('hazel',['HICKORY ST W','HAZEL ST','BEECH ST','COLONIAL DR']),
                    ('normandy',['NORMANDY%'])]:
    results = get(name, waterloo+'Public_Operations/MapServer/5',
                  'OBJECTID,CIVIC_ADDR,STATUS,TYPE,CODE,UPDATE_DATE',
                  where=' OR '.join("CIVIC_ADDR LIKE '% "+s+"'" for s in names),outSR=4326)
    for r in results:
        a = r['attributes']
        if a['STATUS']=='Active' and a['TYPE']=='Primary':
            addresses[a['CIVIC_ADDR']] = (a['CODE'], Point(r['geometry']['x'],r['geometry']['y']))
for street in [' FIR ST',' NORMANDY AVE']:
    print(street,Counter(v[0] for k,v in addresses.items() if k.endswith(street)))
for area, bbox, targets in [('northdale','-80.530,43.4748,-80.524,43.4785',
        ['20 FIR ST','21 FIR ST','22 FIR ST','23A FIR ST','23B FIR ST','31 FIR ST','33 FIR ST',
         '247 HAZEL ST','262 HAZEL ST','267 HAZEL ST','277 STATE ST','42 HICKORY ST W']),
        ('colonial','-80.513,43.496,-80.5115,43.497',['268 NORMANDY AVE'])]:
    shapes = get(area,waterloo+'Public_Base/MapServer/3',
                 'OBJECTID,STATUS,YEAR_BUILT_MPAC,FULL_STOREYS_MPAC,HALF_STOREYS_MPAC,SHAPE.AREA',
                 geometry=bbox,inSR=4326,geometryType='esriGeometryEnvelope',
                 spatialRel='esriSpatialRelIntersects',outSR=4326)
    for address in targets:
        pt = addresses[address][1]
        print(address,[r['attributes'] for r in shapes if
                       Polygon(r['geometry']['rings'][0]).covers(pt)])

district = [r for i in range(3) for r in json.loads(Path(
    f'public/assets/things/kitchener-heritage-districts/{i}.json').read_text())
    if r['raw']['HERITAGE_DISTRICT']=='ST MARYS HERITAGE CONSERVATION DISTRICT']
ids = sorted({i for r in district for i in r['buildings']})
houses = {}
for i in range(0,len(ids),80):
    features = get('mary'+str(i),kitchener,
                   'BUILDINGID,LOCATION,STATUS,SUBCATEGORY,YEAR_BUILT,YEAR_BUILT_DESC,STORIES,OCCUPANCY_TYPE',
                   where='BUILDINGID IN ('+','.join(map(str,ids[i:i+80]))+')',outSR=26917)
    for r in features:
        a = r['attributes']
        houses[a['BUILDINGID']] = a,Polygon(r['geometry']['rings'][0])
assert sorted(houses)==ids
print(Counter((a['STATUS'],a['SUBCATEGORY']) for a,p in houses.values()))
homes = {i:(a,p) for i,(a,p) in houses.items()
         if a['SUBCATEGORY']=='SINGLE/SEMI/DUPLEX' and a['STATUS']=='ACTIVE'}
period = {i:(a,p) for i,(a,p) in homes.items() if 1940 <= (a['YEAR_BUILT'] or 0) <= 1960}
print('Period',len(period),Counter(a['YEAR_BUILT'] for a,p in period.values()),
      Counter(a['YEAR_BUILT_DESC'] for a,p in period.values()),
      Counter(a['STORIES'] for a,p in period.values()))
print('Other',[(a['LOCATION'],a['YEAR_BUILT']) for i,(a,p) in homes.items() if i not in period])
for i,(a,p) in homes.items():
    if i in (2025758,2026296,2026349,2026226,2026219):
        near = min((p.distance(q),j) for j,(b,q) in homes.items() if j!=i)
        print(i,a['LOCATION'],a['YEAR_BUILT'],a['OCCUPANCY_TYPE'],measure(p),near)
        print('Ring',[(round(x,2),round(y,2)) for x,y in p.exterior.coords])
print('Confirmed dates',[(i,a['LOCATION'],a['YEAR_BUILT']) for i,(a,p) in period.items() if a['YEAR_BUILT_DESC']=='CONFIRMED'])
p = homes[2025758][1].exterior.coords
print('100 street side',p[-2],p[-1],round(Point(p[-2]).distance(Point(p[-1])),3))
print('108/110 shared',homes[2026296][1].boundary.intersection(homes[2026349][1].boundary).length)
a = homes[2026296][1].exterior.coords
b = homes[2026349][1].exterior.coords
print('108/110 seam ends',a[0],b[-2],a[-2],b[0],
      round(Point(a[0]).distance(Point(b[-2])),4),round(Point(a[-2]).distance(Point(b[0])),4))
print('100 date basis',homes[2025758][0]['YEAR_BUILT_DESC'])

north = json.loads((cache/'northdale.json').read_text())['features']
firs = {k:[r['attributes']['OBJECTID'] for r in north if
           r['attributes']['STATUS']=='BUILT' and Polygon(r['geometry']['rings'][0]).covers(pt)]
        for k,(use,pt) in addresses.items() if k.endswith(' FIR ST')}
print('Fir points',len(firs),'ring counts',Counter(map(len,firs.values())),
      'unique',len({i for ids in firs.values() for i in ids}))
print(firs)
ids = sorted({i for hits in firs.values() for i in hits})
metric = get('metric',waterloo+'Public_Base/MapServer/3','OBJECTID',
             where='OBJECTID IN ('+','.join(map(str,ids))+')',outSR=26917)
for r in metric:
    i = r['attributes']['OBJECTID']
    if i not in (13133,13134,7544,3307,3308,38015):
        continue
    p = Polygon(r['geometry']['rings'][0])
    print('Fir',i,measure(p),[(round(x,2),round(y,2)) for x,y in p.exterior.coords])
print('Register uses on period IDs',
      Counter(r['raw']['PRESENT_USE'] for r in district for i in r['buildings'] if i in period))
