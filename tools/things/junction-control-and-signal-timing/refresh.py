"""Run from source with the GRT staticfeeds/2 ZIP as the only argument.
Reproduce the public input snapshot. No network is used during builds.
"""
import contextlib, io, json, pathlib, runpy, subprocess, sys, urllib.parse
from hashlib import sha256

here=pathlib.Path(__file__).resolve().parent
with contextlib.redirect_stdout(io.StringIO()):
    survey=runpy.run_path(str(here.parents[1]/'world/findings/spec-junction-control-and-signal-timing/survey.py'))
s=survey
assert s['edit']==1797717940056 and sha256(s['raw']).hexdigest()=='9f872bb7bc6ca99029e6426a50e5a2167a96522f13ad97b92a8177b04a84b34c'
controllers=[]
for r,(p,inside) in zip(s['rows'],s['projected']['places']):
    a=r['attributes']
    assert a['LifeStatus']=='In Service'
    mode={'Fixed':'fixed','Semi-Actuated':'semi','Fully-Actuated':'full'}[a['ModeOfControl']]
    ds=[s['nearest'](*p,s['shapes'][s['trips'][k]['shape_id']])[0] for k in (115,206)]
    controllers.append([a['RMWID'],a['OBJECTID'],a['Municipality'][0],a['IntersectionName'],mode,p,inside,*ds])

def read(url,**args):
    full=url+'?'+urllib.parse.urlencode(args)
    return json.loads(subprocess.check_output(['curl','-fsSL','--max-time','40','--retry','1','-A',
        'WaterlooWalkIntersectionSurvey/1.0 (https://world.moulik.dev)',full]))

city='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Lights/FeatureServer/0'
def stamp():
    return read(city,f='json')['editingInfo']['dataLastEditDate']

edit=stamp()
k=read(city+'/query',where='1=1',outFields='OBJECTID,TRAFFICCONTROLID,SUBCATEGORY,STATUS',outSR=4326,f='json')
assert not k.get('exceededTransferLimit') and stamp()==edit
lights=[]
for f in k['features']:
    a,g=f['attributes'],f['geometry']
    lights.append([a['TRAFFICCONTROLID'],a['OBJECTID'],a['SUBCATEGORY'],a['STATUS'],g['x'],g['y']])
osm={}
for name,area in [('W',3602062154),('K',3602062153)]:
    values=read('https://overpass.openstreetmap.fr/api/interpreter',
                data=f'[out:json][timeout:25];area({area})->.city;node[highway=traffic_signals](area.city);out skel;')
    assert 'remark' not in values
    osm[name]=[[v['id'],v['lon'],v['lat']] for v in values['elements']]
assert [len(controllers),len(lights),len(osm['W']),len(osm['K'])]==[378,241,230,380]
out=dict(regionEdit=s['edit'],cityEdit=edit,day=s['day'],trips=len(s['trips']),matched=len(s['matched']),
         examples=s['examples'],controllers=controllers,lights=lights,osm=osm)
(here/'inventory.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')).replace('],[','],\n[')+'\n')
