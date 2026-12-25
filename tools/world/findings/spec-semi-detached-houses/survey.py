"""Python 3.11+, requests, shapely 2.1+, pyproj. Use the audit's external cache."""
from pathlib import Path
from sys import argv
from collections import Counter
import json
import requests
from shapely.geometry import Polygon, Point
from shapely import STRtree, transform as project
from pyproj import Transformer

cache = Path(argv[1]).resolve()
assert cache.is_dir() and not cache.is_relative_to(Path.cwd())
w = 'https://gis.waterloo.ca/maps/rest/services/Public/'
k = 'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
addr, built = w+'Public_Operations/MapServer/5', w+'Public_Base/MapServer/3'
def query(name, layer, fields, **params):
    path = cache/(name+'.json')
    if not path.exists():
        r = requests.get(layer+'/query', params=dict(f='json', outFields=fields, **params), timeout=70)
        r.raise_for_status()
        data = r.json()
        assert 'features' in data and (not data.get('exceededTransferLimit') or len(data['features'])==params.get('resultRecordCount')), str(data)[:200]
        path.write_bytes(r.content)
    data = json.loads(path.read_bytes())
    assert (not data.get('exceededTransferLimit') or len(data['features'])==params.get('resultRecordCount'))
    return [(f['attributes'], f.get('geometry')) for f in data['features']]

def footprint(g):
    return Polygon(g['rings'][0],g['rings'][1:])

def dims(p):
    v = p.minimum_rotated_rectangle.exterior.coords
    return round(p.area,2),sorted(round(Point(a).distance(Point(b)),3) for a,b in zip(v[:2],v[1:3]))

K = query('ahrens',k,'BUILDINGID,LOCATION,STATUS,SUBCATEGORY,YEAR_BUILT,YEAR_BUILT_DESC,STORIES,OCCUPANCY_TYPE,UNITS',
          where='BUILDINGID IN (2011262,2011285,2026296,2026349,2025758)',outSR=26917)
polys = {}
for a,g in K:
    p = footprint(g)
    polys[a['BUILDINGID']] = p
    print(a,dims(p),p.centroid, list(p.exterior.coords))
for i,j in [(2011262,2011285),(2026296,2026349)]:
    p,q = polys[i],polys[j]
    print('common',i,j,p.distance(q),p.boundary.intersection(q.boundary).length,p.boundary.intersection(q.boundary.buffer(.02)).length)
toUTM = Transformer.from_crs(4326,26917,always_xy=True).transform
def transform(fn, polygon):
    return project(polygon,fn,interleaved=False)

def game(x,z):
    return toUTM(x/80920-80.542,43.47-z/111110)
cases=json.loads((cache/'cases.json').read_text())
for n,bounds in enumerate([(670,-350,740,-290),(1310,220,1400,290),(1120,800,1220,930),(630,950,810,1240)]):
    args=dict(geometry=','.join(map(str,[bounds[0]/80920-80.542,43.47-bounds[3]/111110,bounds[2]/80920-80.542,43.47-bounds[1]/111110])),inSR=4326,outSR=26917,geometryType='esriGeometryEnvelope',spatialRel='esriSpatialRelIntersects')
    A=query('points'+str(n),addr,'OBJECTID,CIVIC_ADDR,CODE,TYPE,STATUS,UPDATE_DATE',**args)
    B=query('buildings'+str(n),built,'OBJECTID,STATUS,YEAR_BUILT_MPAC,FULL_STOREYS_MPAC,HALF_STOREYS_MPAC',**args)
    for case in cases:
        f=Polygon(case['p'],case.get('holes'))
        if not(bounds[0]<f.centroid.x<bounds[2] and bounds[1]<f.centroid.y<bounds[3]):continue
        p=transform(game,f)
        print(case['id'],case['inside'],dims(f),p.centroid)
        print('points',[(a['CIVIC_ADDR'],a['CODE']) for a,g in A if a['TYPE']=='Primary' and a['STATUS']=='Active' and p.covers(Point(g['x'],g['y']))])
        for a,g in B:
            if a['STATUS']!='BUILT':continue
            q=footprint(g)
            if p.intersection(q).area<1:continue
            print('built',a,dims(q),round(p.intersection(q).area/p.union(q).area,3),[(r['CIVIC_ADDR'],r['CODE']) for r,h in A if r['TYPE']=='Primary' and r['STATUS']=='Active' and q.covers(Point(h['x'],h['y']))])

blocks=json.loads((cache/'blocks.json').read_text())
gamePolys=[transform(game,Polygon(b['p'],b.get('holes'))) for b in blocks]
idx=STRtree(gamePolys)
codes=['Semi-detached residential','Semi-detached with both units under one ownership','Link home']
hits=[]
for n,code in enumerate(codes):
    where="STATUS='Active' AND TYPE='Primary' AND CODE='"+code+"'"
    rows=[]
    for offset in range(0,10000,500):
        chunk=query('addresses'+str(n)+'-'+str(offset),addr,'OBJECTID,CIVIC_ADDR,CODE,UPDATE_DATE',
                    where=where,outSR=26917,orderByFields='OBJECTID',resultOffset=offset,resultRecordCount=500)
        rows+=chunk
        if len(chunk)<500:break
    assert len(rows)==len(set(a['OBJECTID'] for a,g in rows))
    print(code,len(rows),Counter(bool(g) for a,g in rows))
    for a,g in rows:
        if not g:continue
        pt=Point(g['x'],g['y'])
        for j in idx.query(pt,predicate='covered_by'):
            b=blocks[j]
            hits.append((b['id'], b['inside'],n))
            print('matched',a['CIVIC_ADDR'],code,b['id'],b['kind'],b['inside'])
    if n==2:print('links',[(a['CIVIC_ADDR'],g) for a,g in rows[:5]])

print('joins',len(hits),len(set(i for i,_,_ in hits)),Counter((n,t) for i,t,n in hits))
print('playable',Counter(i for i,t,n in hits if t))
for n,(x,y,targets) in enumerate([(538131,4812273,[243697039]),(538354,4813097,[220798641]),(541216,4815791,[])]):
    args=dict(geometry=f'{x-25},{y-25},{x+25},{y+25}',inSR=26917,outSR=26917,geometryType='esriGeometryEnvelope',spatialRel='esriSpatialRelIntersects')
    A=query('nearA'+str(n),addr,'OBJECTID,CIVIC_ADDR,CODE,TYPE,STATUS,UPDATE_DATE',**args)
    B=query('nearB'+str(n),built,'OBJECTID,STATUS,YEAR_BUILT_MPAC,FULL_STOREYS_MPAC,HALF_STOREYS_MPAC',**args)
    if n==2:
        for r,h in A:
            if r['CIVIC_ADDR'].strip() in ('556 DANSBURY DR','558 DANSBURY DR'):
                print('nearest',r['CIVIC_ADDR'],min((footprint(g).distance(Point(h['x'],h['y'])),a['OBJECTID']) for a,g in B))
    shapes=[]
    for a,g in B:
        if a['STATUS']!='BUILT':continue
        q=footprint(g)
        points=[r['CIVIC_ADDR'] for r,h in A if r['TYPE']=='Primary' and r['STATUS']=='Active' and q.covers(Point(h['x'],h['y']))]
        if not any(v.strip() in ['5 MENNO ST','7 MENNO ST','29 CENTRAL ST','31 CENTRAL ST','556 DANSBURY DR','558 DANSBURY DR'] for v in points):continue
        print('near',a,points,dims(q),list(q.exterior.coords))
        shapes.append(q)
        for j in idx.query(q,predicate='intersects'):
            if blocks[j]['id'] not in targets:continue
            p=gamePolys[j]
            print('IoU',blocks[j]['id'],p.intersection(q).area/p.union(q).area,p.area,p.length)
            for r,h in A:
                pt=Point(h['x'],h['y'])
                if p.covers(pt) and q.covers(pt):
                    print('both',r['CIVIC_ADDR'],r['UPDATE_DATE'])

    if len(shapes)==2: print('gap',shapes[0].distance(shapes[1]))
for ids in [(2000149,2000347),(2004676,2004683),(2026255,2026215)]:
    houses=query(str(ids[0]),k,'BUILDINGID,LOCATION,STATUS,SUBCATEGORY,YEAR_BUILT,YEAR_BUILT_DESC,STORIES,OCCUPANCY_TYPE,UNITS',
                 where='BUILDINGID IN '+str(ids),outSR=26917)
    p,q=[footprint(g) for a,g in houses]
    print('period',[(a,dims(footprint(g))) for a,g in houses],p.boundary.intersection(q.boundary).length,p.distance(q),p.union(q).centroid)

# Replay side ordering using the actual homeEntries edge frames.
import math
toLL=Transformer.from_crs(26917,4326,always_xy=True).transform
for n,x,z,yaw in [(0,1085.295,843.595,2.094172023),(1,1310.03,16.005,2.950108189)]:
    for f in json.loads((cache/f'nearA{n}.json').read_text())['features']:
        a,g=f['attributes'],f['geometry']
        if a['TYPE']!='Primary' or not (a['CODE'] or '').startswith('Semi'):continue
        lon,lat=toLL(g['x'],g['y'])
        dx,dz=(lon+80.542)*80920-x,(43.47-lat)*111110-z
        print('station',a['CIVIC_ADDR'],round(dx*math.cos(yaw)-dz*math.sin(yaw),3))
print('Ahrens fronts',*[round(math.dist(*list(polys[i].exterior.coords)[-2:]),3) for i in (2011262,2011285)])
print('Lorne residual',math.dist(polys[2026349].exterior.coords[0],polys[2026296].exterior.coords[-2]))

stats=[dict(statisticType='count',onStatisticField='OBJECTID',outStatisticFieldName='total')]
for a,g in query('Kgroups',k,'OCCUPANCY_TYPE',where="STATUS='ACTIVE' AND SUBCATEGORY='SINGLE/SEMI/DUPLEX'",
                 returnGeometry='false',groupByFieldsForStatistics='OCCUPANCY_TYPE',outStatistics=json.dumps(stats)):
    if a['OCCUPANCY_TYPE']=='RESIDENTIAL SEMI': print('Kitchener',a)
