"""From source run python3 .../survey.py OUT with Shapely 2. OUT caches dated city responses outside source."""
import collections
import json
from pathlib import Path
import sys
import urllib.parse
import urllib.request
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

out = Path(sys.argv[1]).resolve()
assert out != Path.cwd() and Path.cwd() not in out.parents
out.mkdir(exist_ok=True, parents=True)
waterloo = 'https://gis.waterloo.ca/maps/rest/services/Public/'
urls = dict(w=waterloo+'Public_Base/MapServer/3', a=waterloo+'Public_Operations/MapServer/5',
            k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0')


def query(name, city, where, **params):
    url = urls[city]+'/query?'+urllib.parse.urlencode(dict(f='json', where=where, outSR=4326, **params))
    file = out/(name+'.json')
    if not file.exists():
        obj = json.load(urllib.request.urlopen(url, timeout=60))
        assert 'error' not in obj and not obj.get('exceededTransferLimit'), obj.get('error')
        file.write_text(json.dumps(dict(url=url, result=obj)))
    cache = json.loads(file.read_text())
    assert cache['url'] == url
    d = cache['result']
    return d.get('features', d.get('count'))


def project(x, y):
    return (x+80.542)*80920, (43.47-y)*111110


blocks = json.load(open('public/assets/campus.json'))['blocks']
game = {b['id']: Polygon(b['p'], b.get('holes', [])).buffer(0) for b in blocks}


def measure(row):
    a = row['attributes']
    rings = row['geometry']['rings']
    shape = unary_union([Polygon([project(*p) for p in r]).buffer(0) for r in rings])
    assert len(rings) == 1  # Require explicit review of holes or multiple parts on a new vintage.
    hits = []
    for key, g in game.items():
        if not shape.intersects(g):
            continue
        area = shape.intersection(g).area
        hits.append((key, round(g.area, 2), round(area/min(shape.area, g.area), 5)))
    print(a.get('BUILDINGID', a.get('OBJECTID')), a['STATUS'], a.get('UNITS'), a.get('SUBCATEGORY'),
          a.get('FIRE_STOREYS', a.get('STORIES')), round(shape.area, 2), (round(shape.centroid.x, 2),
          round(shape.centroid.y, 2)), hits)
    return shape


for city, where in [('w', "STATUS='BUILT' AND FIRE_STOREYS IN (3,4)"),
                    ('k', "STATUS='ACTIVE' AND SUBCATEGORY='TOWNHOUSE' AND STORIES IN (3,4) AND UNITS>=4")]:
    print(city, where, query(city+'count', city, where, returnCountOnly='true'))

for address in ['338 ALBERT ST', '288 ALBERT ST', '253 ALBERT ST', '362 ERB ST W', '142 FOAMFLOWER PL']:
    prefix = address.split()[0]
    points = query(prefix, 'a', f"CIVIC_ADDR LIKE '{address}%' AND STATUS='Active'",
                   outFields='OBJECTID,CIVIC_ADDR,CODE,TYPE', returnGeometry='true', orderByFields='OBJECTID')
    codes = collections.defaultdict(list)
    for row in points:
        a = row['attributes']
        codes[a['CODE']].append(a['CIVIC_ADDR'][len(address):].strip())
    print(address, {k: (len(v), sorted(v)) for k, v in codes.items()})
    g = points[0]['geometry']
    print('first point', project(g['x'], g['y']))
    for row in query(prefix+'b', 'w', "STATUS='BUILT'", outFields='OBJECTID,STATUS,FIRE_STOREYS,UPDATE_DATE',
                     geometry=str(g['x'])+','+str(g['y']), inSR=4326, geometryType='esriGeometryPoint',
                     spatialRel='esriSpatialRelIntersects', distance=10, units='esriSRUnit_Meter', returnGeometry='true'):
        shape = measure(row)
        if prefix in ('338', '288'):
            owner = game[741767829 if prefix == '338' else 741767828]
            homes = [Point(project(p['geometry']['x'], p['geometry']['y'])) for p in points
                     if p['attributes']['CODE'] == 'Residential condominium']
            print('residential points, distinct positions, in both outlines', len(homes),
                  len(set(homes)), sum(shape.covers(p) and owner.covers(p) for p in homes))
            for p in sorted(set(homes), key=lambda p: (p.x, p.y)):
                print('east, south, city and game distances', *(round(v, 3) for v in
                      (p.x, p.y, shape.distance(p), owner.distance(p))))

sites = query('cases', 'k', "LOCATION IN ('86 PINNACLE DR','1154 QUEENS BLVD','1430 HIGHLAND RD W','2155 STRASBURG RD')",
              outFields='BUILDINGID,STATUS,SUBCATEGORY,STORIES,LOCATION,UNITS,YEAR_BUILT,UPDATE_DATE',
              returnGeometry='true', orderByFields='BUILDINGID')
for site in sites:
    print(site['attributes']['LOCATION'], end=' ')
    measure(site)
