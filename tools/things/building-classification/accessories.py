"""Evaluate single-source accessories independently of automatic aliasing.
Restrict this pass to the register's dated 2025 ortho survey.
"""
import json,gzip,sys,hashlib
from collections import Counter
from pathlib import Path
import numpy as np
from shapely import STRtree,transform
from shapely.geometry import shape,Point
from pyproj import Transformer
from permit_match import date
from topology import grid

def eligible(a):
    return (a['SOURCE']=='ORTHO 2025' and a['SOURCE_DATE'] and date(a['SOURCE_DATE'])[:4]=='2025'
        and a['STATUS']=='ACTIVE' and a['BUILDINGID'] and a['CATEGORY']=='RESIDENTIAL'
        and a['SUBCATEGORY'] in ('SHED','GARAGE') and a['STORIES']==1
        and a['UNITS'] in (None,0) and not a['LOCATION'] and not a['MAIN_PROPERTYUNITID']
        and a['NOTES'] in (None,'ADDED AS PER 2025 ORTHO','UPDATED AS PER 2025 ORTHO') and not a['OCCUPANCY_TYPE'] and not a['YEAR_RENOVATED']
        and (not a['YEAR_BUILT'] or 0<a['YEAR_BUILT']<=2025))

def rows(path):
    with path.open() as stream:
        for line in stream:
            yield json.loads(line)

def run(raw,stage):
    with gzip.open(stage/'groups.ndjson.gz','rt') as stream:
        single={g['members'][0] for g in map(json.loads,stream) if len(g['members'])==1}
    candidates={}
    outlines=[]
    reasons=Counter()
    for r in rows(stage/'observations.ndjson'):
        a=r['attributes']
        if (r['id'] not in single or r['city']!='Kitchener' or a.get('SOURCE')!='ORTHO 2025'
            or a['SUBCATEGORY'] not in ('SHED','GARAGE')):
            continue
        g=shape(r['geometry'])
        if not eligible(a) or r.get('repair') or g.geom_type!='Polygon' or not g.is_valid or g.interiors:
            reasons['attribute or geometry hold']+=1
            continue
        outlines.append(g)
        candidates[r['id']]=dict(oid=r['oid'],file=r['file'],survey=a['SOURCE'],registerDate=date(a['SOURCE_DATE']),
            type=a['SUBCATEGORY'].lower(),reason='Active, separately surveyed in the 2025 ortho survey, single-storey accessory, no competing outline or civic point within two metres. No independent housing evidence.')
    keys=list(candidates)
    tree=STRtree(outlines)
    def check(g,kind,other=None):
        for n in tree.query(g,predicate='dwithin',distance=2):
            k=keys[n]
            if k!=other and k in candidates:
                del candidates[k]
                reasons[kind]+=1
    for path in (stage/'observations.ndjson',raw/'ontario.ndjson',stage/'campus.ndjson'):
        for r in rows(path):
            if 'geometry' in r:
                g=shape(r['geometry'])
                check(transform(g,grid) if 'tags' in r else g,'nearby '+path.stem,r['id'])
    project=Transformer.from_crs(26917,4326,always_xy=True)
    for layer in ('Addresses','kitchener'):
        for page in json.loads((raw/(layer+'.json')).read_text())['pages']:
            data=(raw/page['file']).read_bytes()
            assert hashlib.sha256(data).hexdigest()==page['digest']
            for f in json.loads(data)['features']:
                a,g=f['attributes'],f.get('geometry')
                if not g:
                    continue
                if layer=='Addresses' and a['STATUS']=='ACTIVE':
                    check(Point(grid(np.array(project.transform(g['x'],g['y'])))),'near active civic point')
                if layer=='kitchener' and a['STATUS']!='ACTIVE':
                    from shapely.geometry import Polygon
                    for ring in g.get('rings',[]):
                        if len(ring)>=3:
                            p=np.array(ring)
                            check(Polygon(grid(np.column_stack(project.transform(p[:,0],p[:,1])))),'near pending change')
    print('Current ortho',len(candidates),Counter(r['type'] for r in candidates.values()),reasons)
    (stage/'accessories.json').write_text(json.dumps(dict(decisions=candidates,held=reasons)))
if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
