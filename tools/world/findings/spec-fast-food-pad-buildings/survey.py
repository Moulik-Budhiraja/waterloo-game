"""From source run with Python 3.12, osmium 4.4 and shapely 2.2 against the BBBike Waterloo PBF."""
import json, sys, hashlib, collections
import osmium as osm
from shapely import Point, Polygon, LineString, STRtree, from_wkb, transform
print(hashlib.sha256(open(sys.argv[1], 'rb').read()).hexdigest())
factory = osm.geom.WKBFactory()
cities, buildings, lanes, outlets = {}, [], [], []
def xy(x,y):
    return ((x+80.542)*80920,(43.47-y)*111110)
for o in osm.FileProcessor(sys.argv[1]).with_areas().with_filter(osm.filter.KeyFilter('amenity','building','boundary','service','drive_through')):
    t = o.tags
    if o.is_area() and not o.from_way() and o.orig_id() in (2062154,2062153):
        cities[t['name']] = transform(from_wkb(factory.create_multipolygon(o)), xy, interleaved=False)
    if o.is_way() and t.get('service') == 'drive-through':
        lanes.append((o.id, LineString([xy(n.lon,n.lat) for n in o.nodes]), str(o.timestamp), t.get('oneway')))
    if o.is_area() and t.get('building') not in (None,'no','roof'):
        geom = transform(from_wkb(factory.create_multipolygon(o)), xy, interleaved=False)
        buildings.append((('w' if o.from_way() else 'r')+str(o.orig_id()),geom,str(o.timestamp),t.get('building')))
    if t.get('amenity') not in ('fast_food','cafe','restaurant'): continue
    if o.is_node():
        p = Point(*xy(o.location.lon,o.location.lat))
        key = 'n'+str(o.id)
    elif o.is_area():
        p = transform(from_wkb(factory.create_multipolygon(o)), xy, interleaved=False).representative_point()
        key = ('w' if o.from_way() else 'r')+str(o.orig_id())
    else: continue
    outlets.append((key,p,str(o.timestamp),dict(t)))
print({c:g.area/1e6 for c,g in cities.items()})
assert len(cities)==2
campus = json.load(open('public/assets/campus.json'))
blocks = [(b['id'], Polygon(b['p']), b.get('name')) for b in campus['blocks']]
trees = [STRtree([r[1] for r in rows]) for rows in (buildings, lanes, blocks)]
for city,limits in cities.items():
    count = collections.Counter()
    for key,p,date,t in outlets:
        if not limits.covers(p): continue
        count[t['amenity']]+=1
        if t.get('drive_through') != 'yes': continue
        count['yes '+t['amenity']]+=1
        b = [buildings[i] for i in trees[0].query(p,'covered_by')]
        matches = [blocks[i] for i in trees[2].query(p,'covered_by')]
        if len(b)==1:
            count['one footprint']+=1
            near = [lanes[i] for i in trees[1].query(b[0][1],'dwithin',distance=8)]
            if near: count['lane near single']+=1
        else: near=[]
        print(city,key,date[:10],t.get('name'),t.get('cuisine'),round(p.x,2),round(p.y,2),
              [(k,round(g.area,1),d[:10],kind) for k,g,d,kind in b],
              [(k,round(g.length,1),d[:10],v) for k,g,d,v in near],
              'campus',[(k,n) for k,g,n in matches])
    print(city,count,'lanes intersecting',sum(limits.intersects(r[1]) for r in lanes))

# Match actual shared node references, including crossings away from endpoints.
focus = {133940148,264542375,156271434,143670689,553610435,599100116,705616394,1351998928}
links, controls = {}, {}
for o in osm.FileProcessor(sys.argv[1]).with_locations().with_filter(osm.filter.KeyFilter('highway','entrance','building')):
    if o.is_node() and 'entrance' in o.tags:
        links['n'+str(o.id)] = (o.tags['entrance'], str(o.timestamp)[:10], {o.id:xy(o.location.lon,o.location.lat)})
    if not o.is_way(): continue
    h = o.tags.get('highway')
    if h not in ('footway','service','path') and o.id not in focus: continue
    nodes = {n.ref:xy(n.lon,n.lat) for n in o.nodes}
    if o.id in focus: controls[o.id] = nodes
    if h: links['w'+str(o.id)] = (o.tags.get('service',h), str(o.timestamp)[:10], nodes)
for key, nodes in controls.items():
    for other, (kind, date, points) in links.items():
        if other=='w'+str(key): continue
        for n in sorted(nodes.keys() & points.keys()):
            print('join',key,other,kind,date,n,tuple(round(x,2) for x in points[n]))
