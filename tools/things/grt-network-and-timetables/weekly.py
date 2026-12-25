"""Exercise the production packer against a private, unsorted weekly archive."""
import json, tempfile, zipfile, gzip, sys
from pathlib import Path
from pack import pack

def build(root):
    tables={
        'agency':'agency_name,agency_timezone\nTest,America/Toronto',
        'routes':'route_short_name,route_id,route_type,route_long_name\n13,13,3,"Boardwalk, UW"',
        'trips':'route_id,service_id,trip_id,shape_id\n13,Thursday,4235941,path',
        'calendar':'service_id,start_date,end_date,monday,tuesday,wednesday,thursday,friday,saturday,sunday\nThursday,20261210,20261218,0,0,0,1,0,0,0',
        'calendar_dates':'service_id,date,exception_type\nThursday,20261217,2\nThursday,20261218,1',
        'stops':'stop_id,stop_name,stop_lat,stop_lon\n1262,UW,43.47,-80.54\n2531,Next,43.48,-80.55',
        'shapes':'shape_id,shape_pt_sequence,shape_pt_lat,shape_pt_lon\npath,2,43.48,-80.55\npath,1,43.47,-80.54',
        'stop_times':'trip_id,arrival_time,departure_time,stop_id,stop_sequence\n4235941,08:19:00,08:19:00,2531,2\n4235941,08:17:00,08:17:00,1262,1'
    }
    def run(tables):
        path=root/'sample.zip'
        with zipfile.ZipFile(path,'w') as f:
            for k,v in tables.items(): f.writestr(k+'.txt',v.encode('utf-8-sig'))
        pack(path,root)
        meta=json.loads((root/'index.json').read_text())[0]
        return json.loads(gzip.decompress((root/(meta['digest']+'.bin')).read_bytes()))
    week=run(tables)
    before=(root/'index.json').read_bytes()
    for k,v in [('stop_times',tables['stop_times'].replace('2531,2','2531,1')),
                ('calendar_dates',tables['calendar_dates']+'\nThursday,20261217,1'),
                ('frequencies','trip_id'),('stops',tables['stops'].replace('43.47','nan')),
                ('trips',tables['trips'].replace('path','unknown')),
                ('stop_times',tables['stop_times'].replace('08:17','08:63'))]:
        try: run({**tables,k:v})
        except ValueError as err: assert k+'.txt:' in str(err),err
        else: raise AssertionError(k)
        assert (root/'index.json').read_bytes()==before
    empty=run({**tables,'calendar_dates':tables['calendar_dates'].replace('20261218,1','20261218,2')})
    return [week,empty]

with tempfile.TemporaryDirectory(dir=sys.argv[1]) as folder:
    print(json.dumps(build(Path(folder))))
