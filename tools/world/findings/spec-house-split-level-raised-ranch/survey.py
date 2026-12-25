"""From source, pass an external cache directory. Requires requests, pyproj and shapely 2."""
from pathlib import Path
import json
import sys
import requests
from pyproj import Transformer
from shapely.geometry import Point, Polygon

cache = Path(sys.argv[1]).resolve()
assert cache.is_dir() and not cache.is_relative_to(Path.cwd())
waterloo = 'https://gis.waterloo.ca/maps/rest/services/Public/'
kitchener = 'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
project = Transformer.from_crs(4326, 26917, always_xy=True).transform


def query(name, server, fields, **params):
    path = cache / (name + '.json')
    if not path.exists():
        response = requests.get(server + '/query', params=dict(
            f='json', outFields=fields, outSR=params.pop("outSR", 4326), **params), timeout=60)
        response.raise_for_status()
        result = response.json()
        assert 'features' in result and not result.get('exceededTransferLimit')
        path.write_bytes(response.content)
    return json.loads(path.read_bytes())['features']


def measure(feature):
    ring = feature['geometry']['rings']
    assert len(ring) == 1
    p = Polygon([project(x, y) for x, y in ring[0]])
    v = p.minimum_rotated_rectangle.exterior.coords
    print(feature['attributes'], round(p.area, 3),
          sorted(round(Point(a).distance(Point(b)), 3) for a, b in zip(v[:2], v[1:3])),
          Polygon(ring[0]).centroid.coords[:])


for n, address in enumerate(['325 COLERIDGE DR', '347 COLERIDGE PL', '254 QUICKFALL DR']):
    rows = query('address'+str(n), waterloo+'Public_Operations/MapServer/5',
                 'OBJECTID,CIVIC_ADDR,STATUS,TYPE,CODE', where=f"CIVIC_ADDR='{address}'")
    [row] = [r for r in rows if r['attributes']['TYPE'] == 'Primary' and r['attributes']['STATUS'] == 'Active']
    print(row)
    g = row['geometry']
    for building in query('outline'+str(n), waterloo+'Public_Base/MapServer/3',
                          'OBJECTID,STATUS,YEAR_BUILT_MPAC,FULL_STOREYS_MPAC,HALF_STOREYS_MPAC,SHAPE.AREA',
                          geometry=f"{g['x']},{g['y']}", inSR=4326, geometryType='esriGeometryPoint',
                          spatialRel='esriSpatialRelIntersects'):
        measure(building)

for building in query('south', kitchener,
                      'BUILDINGID,LOCATION,STATUS,SUBCATEGORY,YEAR_BUILT,YEAR_BUILT_DESC,STORIES,OCCUPANCY_TYPE',
                      where='BUILDINGID IN (2041828,2046631,2044689)'):
    measure(building)

# These counts screen eras only. No form or location is inferred from the counts.
for layer, clause in [
    (kitchener, "STATUS='ACTIVE' AND SUBCATEGORY='SINGLE/SEMI/DUPLEX' "
                "AND OCCUPANCY_TYPE='RESIDENTIAL SINGLE' AND YEAR_BUILT BETWEEN 1960 AND 1989"),
    (waterloo+'Public_Base/MapServer/3', "STATUS='BUILT' AND YEAR_BUILT_MPAC BETWEEN 1960 AND 1989")
]:
    response = requests.get(layer+'/query', params=dict(
        where=clause, f='json', returnCountOnly='true'), timeout=60)
    response.raise_for_status()
    print(clause, response.json()['count'])


# Compare the current native roof to the fitted wall, at placement centimetres.
[native] = query('native325', waterloo+'Public_Base/MapServer/3', 'OBJECTID,GLOBALID',
                 where='OBJECTID=32272', outSR=26917)
unproject = Transformer.from_crs(26917, 4326, always_xy=True).transform
def grid(lon, lat):
    return round((lon+80.542)*80920, 2), round((43.47-lat)*111110, 2)


blocks = json.loads(Path('public/assets/campus.json').read_text())['blocks']
wall = Polygon(next(b['p'] for b in blocks if b['id'] == 555301846))
roof = Polygon([grid(*unproject(x, y)) for x, y in native['geometry']['rings'][0]])
shared = wall.intersection(roof).area
print(native['attributes'], roof.area, wall.area, shared, shared/roof.area, shared/wall.area)
print('intersections', sorted(b['id'] for b in blocks
                              if Polygon(b['p'], b.get('holes')).intersection(roof).area > 0))
