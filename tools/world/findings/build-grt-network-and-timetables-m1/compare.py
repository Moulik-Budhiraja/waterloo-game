import json,csv,zipfile,gzip,io,collections,sys
from pathlib import Path
archive=zipfile.ZipFile(sys.argv[1])
def rows(table):
    return csv.DictReader(io.TextIOWrapper(archive.open(table+'.txt'),encoding='utf-8-sig',newline=''))
def seconds(t):
    h,m,s=map(int,t.split(':'))
    return h*3600+m*60+s
root=Path('public/assets/things/grt-network-and-timetables')
blob=root/(json.loads((root/'index.json').read_text())[0]['digest']+'.bin')
p=json.loads(gzip.decompress(blob.read_bytes()))
records={r[0]:r for r in p['records']}
assert {r['stop_id']:r for r in rows('stops')}=={k:{f:v for f,v in s.items() if f!='point'} for k,s in p['stops'].items()}
shapes=collections.Counter()
for r in rows('shapes'):
    id=r['shape_id']
    a,lat,lon,*_=p['shapes'][id][shapes[id]]
    assert (a,lat,lon)==(int(r['shape_pt_sequence']),r['shape_pt_lat'],r['shape_pt_lon'])
    shapes[id]+=1
for r in rows('trips'):
    id,s,b,i,m,start,w,bikes=records[r['trip_id']]
    route,d,h,shape,stops=p['patterns'][i]
    assert [s,b,route,d,h,shape,str(w),str(bikes)]==[r[k] for k in ['service_id','block_id','route_id','direction_id','trip_headsign','shape_id','wheelchair_accessible','bikes_allowed']]
days=collections.defaultdict(set)
for r in rows('calendar_dates'):
    d=r['date']
    days[d[:4]+'-'+d[4:6]+'-'+d[6:]].add(r['service_id'])
assert {d:sorted(s) for d,s in days.items()}==p['dates']
calls=collections.Counter()
for r in rows('stop_times'):
    id,s,b,i,m,start,w,bikes=records[r['trip_id']]
    j=calls[id]
    seq,a,d,pick,drop,h,dist=p['templates'][m][j]
    assert [seq,a+start,d+start,pick,drop,p['patterns'][i][-1][j]]==[int(r['stop_sequence']),seconds(r['arrival_time']),seconds(r['departure_time']),int(r['pickup_type']),int(r['drop_off_type']),r['stop_id']]
    calls[id]+=1
assert all(len(p['templates'][r[4]])==calls[r[0]] for r in records.values())
print(len(days),len(records),len(shapes),sum(shapes.values()),sum(calls.values()))
