"""From source, pass the public GRT rail ZIP (staticfeeds/2). Print aggregates and selected controls only."""
from collections import Counter, defaultdict
import csv, hashlib, io, json, math, subprocess, sys, urllib.parse, zipfile

url='https://services.arcgis.com/OmHQFOzJVFkeeZs8/arcgis/rest/services/Traffic_Controllers/FeatureServer/0'
def get(suffix='',**args):
    query=urllib.parse.urlencode(dict(f='json',**args))
    data=json.loads(subprocess.check_output(['curl','-fsSL','--max-time','35','--retry','1',url+suffix+'?'+query]))
    assert 'error' not in data
    return data

edit=get()['editingInfo']['dataLastEditDate']
where="Municipality IN ('Waterloo','Kitchener')"
features=get('/query',where=where,outFields='OBJECTID,RMWID,IntersectionName,Municipality,LifeStatus,ModeOfControl',
             outSR=4326,orderByFields='OBJECTID ASC',returnGeometry='true')
rows=features['features']
assert not features.get('exceededTransferLimit') and features['spatialReference']['wkid']==4326
assert get('/query',where=where,returnCountOnly='true')['count']==len(rows)==len({r['attributes']['RMWID'] for r in rows})
assert get()['editingInfo']['dataLastEditDate']==edit
def node(script,data):
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',script],input=json.dumps(data).encode()))

projected=node("""
import {point} from './tools/elevation.mjs'
import {insideWorld} from './src/geo.ts'
import {rail} from './src/ion-day.ts'
const places=(await new Response(process.stdin).json()).map(({geometry:g})=>{
 const p=point(g.x,g.y)
 return [p,insideWorld(...p)]
})
console.log(JSON.stringify({places,rail}))
""",rows)
tally=Counter()
selected=[]
for r,(p,live) in zip(rows,projected['places']):
    a=r['attributes']
    tally['/'.join(a[k] for k in ('Municipality','LifeStatus','ModeOfControl'))]+=1
    if live or a['RMWID'] in ['CTR44294','CTR41088','CTR44688','CTR11888','CTR21090','CTR44289']:
        selected.append([a['RMWID'],a['IntersectionName'],a['ModeOfControl'],p,live])
raw=open(sys.argv[1],'rb').read()
f=zipfile.ZipFile(io.BytesIO(raw))
def records(name):
    return csv.DictReader(io.TextIOWrapper(f.open(name+'.txt'),'utf-8-sig'))

day='20261217'
service={t['service_id'] for t in records('calendar_dates') if t['date']==day and t['exception_type']=='1'}
trips={int(t['trip_id']):t for t in records('trips') if t['service_id'] in service and t['route_id']=='301'}
times=defaultdict(list)
def seconds(s):
    h,m,s=map(int,s.split(':'))
    return h*3600+m*60+s

for t in records('stop_times'):
    k=int(t['trip_id'])
    if k in trips:
        times[k].append((int(t['stop_sequence']),t['stop_id'],seconds(t['arrival_time']),seconds(t['departure_time'])))
for v in times.values():
    v.sort()
matched=[]
for group in projected['rail']:
    for k,*pair in group:
        obs=[n for _,s,a,b in times[k] if s in ('6004','6005','6119','6120') for n in (a,b)]
        if obs==pair:
            matched.append(k)
shapes=defaultdict(list)
for t in records('shapes'):
    shapes[t['shape_id']].append([int(t['shape_pt_sequence']),(float(t['shape_pt_lon'])+80.542)*80920,
                                   (43.47-float(t['shape_pt_lat']))*111110])
def nearest(x,z,shape):
    def dist(a,b):
        i,u,v=a
        dx,dz=b[1]-u,b[2]-v
        t=min(1,max(0,((x-u)*dx+(z-v)*dz)/(dx**2+dz**2))) if dx or dz else 0
        return math.hypot(x-u-t*dx,z-v-t*dz),i
    ps=sorted(shape)
    d,i=min(dist(a,b) for a,b in zip(ps,ps[1:]))
    return [round(d,2),i]

examples={}
for k in [115,206]:
    t=trips[k]
    examples[k]=dict(to=t['trip_headsign'],shape=t['shape_id'],calls=times[k],
        closest={i:nearest(*p,shapes[t['shape_id']]) for i,_,_,p,_ in selected
                 if i in ('CTR43487','CTR44289','CTR44294','CTR41088','CTR44688','CTR11888')})
print(json.dumps(dict(edit=edit,n=len(rows),modes=tally,inside=sum(live for p,live in projected['places']),
    nameless=sum(not r['attributes']['IntersectionName'] for r in rows),selected=selected,
    railZip=hashlib.sha256(raw).hexdigest(),serviceDay=day,trips=len(trips),matchingCampusPairs=len(matched),
    directions=Counter(t['trip_headsign'] for t in trips.values()),examples=examples),indent=2))
