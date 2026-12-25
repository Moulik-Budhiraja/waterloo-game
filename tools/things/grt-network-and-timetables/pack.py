"""Run from source: python3 tools/things/grt-network-and-timetables/pack.py /path/to/fresh.zip
Keep the previous manifest and immutable pages until the replacement validates.
"""
import csv, datetime as dt, gzip, hashlib, io, json, math, os, re, sys, zipfile
from collections import defaultdict
from pathlib import Path

url='https://webapps.regionofwaterloo.ca/api/grt-routes/api/staticfeeds/1'
week='monday tuesday wednesday thursday friday saturday sunday'.split()
def pack(path, out):
    archive=zipfile.ZipFile(path)
    revision=hashlib.sha256(path.read_bytes()).hexdigest()
    entries={e.filename: list(e.date_time) for e in archive.infolist()}
    def require(ok, reason):
        if not ok: raise ValueError(f'{file}:{line}: {reason}')
    file,line='archive',1
    require(len(entries)==len(archive.infolist()),'duplicate ZIP entry')
    for file in entries:
        require(file in {k+'.txt' for k in 'routes trips agency stops shapes stop_times calendar calendar_dates fare_attributes feed_info'.split()},'unsupported table')
    def rows(table, fields):
        nonlocal file,line
        file,line=table+'.txt',1
        require(file in entries,'missing table')
        with archive.open(file) as raw:
            reader=csv.DictReader(io.TextIOWrapper(raw,encoding='utf-8-sig',newline=''),strict=True)
            names=reader.fieldnames or []
            require(len(set(names))==len(names) and set(fields.split())<=set(names),'duplicate or missing header')
            for row in reader:
                line=reader.line_num
                require(None not in row and None not in row.values(),'malformed row')
                yield row
    def unique(table, field, fields):
        result={}
        for r in rows(table,field+' '+fields):
            k=r[field]
            require(k and k not in result,'empty or duplicate '+field)
            result[k]=r
        return result
    def num(v,hi=2**53-1):
        require(re.fullmatch('[0-9]+',v) and int(v)<=hi,'invalid integer '+v)
        return int(v)
    def time(v):
        require(re.fullmatch('[0-9]+:[0-5][0-9]:[0-5][0-9]',v),'invalid time '+v)
        h,m,s=map(int,v.split(':'))
        return num(str(h*3600+m*60+s),999999)
    def date(v):
        require(re.fullmatch('[0-9]{8}',v),'bad date')
        try: return dt.datetime.strptime(v,'%Y%m%d').date()
        except ValueError: require(False,'bad date')
    def point(lat,lon):
        try: x,y=float(lat),float(lon)
        except ValueError: require(False,'invalid position')
        require(-90<=x<=90 and -180<=y<=180,'invalid position')
        return [lat,lon,round((y+80.542)*80920,2),round((43.47-x)*111110,2)]
    agencies=list(rows('agency','agency_timezone agency_name'))
    require(len(agencies)==1 and agencies[0]['agency_timezone']=='America/Toronto','agency or timezone')
    routes=unique('routes','route_id','route_type route_short_name route_long_name')
    for r in routes.values():
        require(r['route_type']=='3' and r.get('agency_id')==agencies[0].get('agency_id'),'unsupported route or agency')
    stops=unique('stops','stop_id','stop_name stop_lat stop_lon')
    for i,r in enumerate(stops.values(),2):
        line=i
        r['point']=point(r['stop_lat'],r['stop_lon'])
        p=r.get('parent_station')
        require(not p or p in stops and stops[p].get('location_type')=='1' and p!=r['stop_id'],'unknown parent')
        require(not re.search('charles.*terminal|terminal.*charles',r['stop_name'],re.I),'closed terminal')
    shapes=defaultdict(list)
    for r in rows('shapes','shape_id shape_pt_sequence shape_pt_lat shape_pt_lon'):
        shapes[r['shape_id']].append([num(r['shape_pt_sequence']),*point(r['shape_pt_lat'],r['shape_pt_lon']),r.get('shape_dist_traveled',''),line])
    def ordered(q):
        nonlocal line
        q.sort(key=lambda a:a[0])
        last=-1
        for v in q:
            line=v.pop()
            require(v[0]>last,'duplicate sequence')
            last=v[0]
    for q in shapes.values():
        ordered(q)
        require(len(q)>1,'short shape')
    dates=defaultdict(set)
    services=set()
    if 'calendar.txt' in entries:
        for k,r in unique('calendar','service_id','start_date end_date '+' '.join(week)).items():
            services.add(k)
            d,end=date(r['start_date']),date(r['end_date'])
            require(d<=end,'reversed calendar')
            while d<=end:
                active=dates[d]
                if num(r[week[d.weekday()]],1): active.add(k)
                d+=dt.timedelta(days=1)
    seen=set()
    if 'calendar_dates.txt' in entries:
        for r in rows('calendar_dates','service_id date exception_type'):
            k,d=r['service_id'],date(r['date'])
            require(k and (d,k) not in seen and r['exception_type'] in ('1','2'),'invalid or duplicate exception')
            seen.add((d,k))
            services.add(k)
            (dates[d].add if r['exception_type']=='1' else dates[d].discard)(k)
    require(dates,'no coverage')
    trips=unique('trips','trip_id','route_id service_id shape_id')
    for i,r in enumerate(trips.values(),2):
        line=i
        require(r['route_id'] in routes and r['service_id'] in services and r['shape_id'] in shapes,'missing route, calendar or shape')
        r['calls']=[]
    for r in rows('stop_times','trip_id stop_id arrival_time departure_time stop_sequence'):
        t,k=r['trip_id'],r['stop_id']
        require(t in trips and k in stops and (stops[k].get('location_type') or '0')=='0','missing trip or invalid stand')
        a,b=time(r['arrival_time']),time(r['departure_time'])
        require(a<=b,'reversed dwell')
        trips[t]['calls'].append([num(r['stop_sequence']),k,a,b,num(r.get('pickup_type') or '0',3),num(r.get('drop_off_type') or '0',3),r.get('stop_headsign',''),r.get('shape_dist_traveled',''),line])
    patterns,templates,records={},{},[]
    for i,(tid,r) in enumerate(trips.items(),2):
        q=r['calls']
        line=i
        require(len(q)>1,'missing calls for '+tid)
        ordered(q)
        require(all(a[3]<=b[2] for a,b in zip(q,q[1:])),'reversed leg '+tid)
        pattern=(r['route_id'],r.get('direction_id',''),r.get('trip_headsign',''),r['shape_id'],tuple(c[1] for c in q))
        start=q[0][2]
        template=tuple((seq,a-start,b-start,p,d,h,m) for seq,k,a,b,p,d,h,m in q)
        records.append([tid,r['service_id'],r.get('block_id',''),patterns.setdefault(pattern,len(patterns)),templates.setdefault(template,len(templates)),start,num(r.get('wheelchair_accessible') or '0',2),num(r.get('bikes_allowed') or '0',2)])
    meta=dict(source=url,revision=revision,entries=entries,retrieved=dt.datetime.fromtimestamp(path.stat().st_mtime,dt.timezone.utc).isoformat(),publisher=agencies[0]['agency_name'],zone=agencies[0]['agency_timezone'],attribution='Contains information provided by the Region of Waterloo under its Open Data Licence.',first=str(min(dates)),last=str(max(dates)))
    data=dict(meta=meta,dates={str(d):sorted(ids) for d,ids in dates.items()},routes=routes,stops=stops,shapes=shapes,patterns=list(patterns),templates=list(templates),records=records)
    raw=json.dumps(data,separators=(',',':'),allow_nan=False).encode()
    blob=gzip.compress(raw,mtime=0)
    digest=hashlib.sha256(blob).hexdigest()
    out.mkdir(parents=True,exist_ok=True)
    manifest=out/'index.json'
    history=json.loads(manifest.read_text()) if manifest.exists() else []
    current=dict(meta,digest=digest)
    (out/(digest+'.bin')).write_bytes(blob)
    keep=[m for m in history if m['first']<meta['first'] or m['last']>meta['last']]
    tmp=manifest.with_suffix('.tmp')
    tmp.write_text(json.dumps([current,*keep],indent=2)+'\n')
    os.replace(tmp,manifest)
    print(meta,len(blob),len(records),len(patterns),len(templates))
if __name__=='__main__':
    pack(Path(sys.argv[1]),Path('public/assets/things/grt-network-and-timetables'))
