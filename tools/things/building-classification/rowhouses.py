"""Adjudicate continuous rowhouse groups with independent dwelling permits.
Retain municipal IDs and relate each coarse source once, through scoped parts.
"""
from collections import Counter,defaultdict
from pathlib import Path
import json,hashlib,sys
import numpy as np
from pyproj import Transformer
from shapely.geometry import shape,Point
from shapely import transform
from permit_match import date,ancillary
from topology import grid
from ledger import rows

def pages(raw,layer):
    meta=json.loads((raw/(layer+'.json')).read_text())
    total=0
    for page in meta['pages']:
        data=(raw/page['file']).read_bytes()
        assert hashlib.sha256(data).hexdigest()==page['digest']
        features=json.loads(data)['features']
        assert len(features)==page['count']
        total+=len(features)
        yield from features
    assert total==meta['count']

def chain(n,edges):
    # A path of separately surveyed outlines, with exactly two end units.
    degree=Counter()
    neighbours=defaultdict(set)
    for i,j,length in edges:
        if i==j or length<=0 or not (0<=i<n and 0<=j<n):
            return False
        neighbours[i].add(j)
        neighbours[j].add(i)
        degree.update([i,j])
    seen=set()
    todo=[0]
    while todo:
        k=todo.pop()
        if k not in seen:
            seen.add(k)
            todo.extend(neighbours[k]-seen)
    return len(seen)==n and sorted(degree.values())==[1,1]+[2]*(n-2)

def compatible(a,e,edited):
    return (e['PERMITNO']==a['SOURCE'] and a['YEAR_BUILT_DESC']=='CONFIRMED'
        and a['STATUS']=='ACTIVE' and a['BUILDINGID'] and a['UNITS']==1 and a['SUBCATEGORY']=='TOWNHOUSE'
        and e['WORK_TYPE']=='New Construction' and e['SUB_WORK_TYPE'] in ('Rowhouse','Rowhouse - Condo')
        and e['PERMIT_STATUS']=='Closed' and e['UNITS_CREATED']=='1' and e['ISSUE_DATE'] and e['FINAL_DATE']
        and e['ISSUE_DATE']<=e['FINAL_DATE'] and date(e['FINAL_DATE'])<edited
        and date(e['FINAL_DATE'])[:4]==str(a['YEAR_BUILT']))

def run(raw,stage):
    cases={r['source']:r for r in rows(stage/'partition-review.ndjson.gz')
        if r['geometry']['result']=='continuous candidate' and r['flags']==['generation not corroborated']}
    wanted={k for r in cases.values() for k in r['members']}
    city={}
    sources=Counter()
    addresses=Counter()
    for row in rows(stage/'observations.ndjson'):
        if row['city']=='Kitchener':
            a=row['attributes']
            sources[a['SOURCE']]+=1
            addresses[a['LOCATION']]+=1
            if row['id'] in wanted:
                city[row['id']]=(a,shape(row['geometry']))
    parcels=defaultdict(list)
    permits=defaultdict(list)
    for f in pages(raw,'Building_Permits'):
        a=f['attributes']
        permits[a['PERMITNO']].append(a)
        parcels[a['PARCELID']].append(a)
    points=defaultdict(list)
    project=Transformer.from_crs(26917,4326,always_xy=True)
    for f in pages(raw,'Addresses'):
        a=f['attributes']
        if a['STATUS']=='ACTIVE' and a['PROPERTY_UNIT_ID']:
            points[a['PROPERTY_UNIT_ID']].append(f)
    def inspect(o,c):
        t=o['tags']
        if (o['version']!=1 or o['cities']!=['Kitchener'] or t.get('building') not in ('yes','terrace','residential')
                or any(k.startswith(('addr:','disused','construction','demolished','building:part','building:flats','start_date')) for k in t)):
            return 'version, scope or competing tags'
        if not chain(len(c['members']),c['geometry']['edges']):
            return 'not a row'
        g=transform(shape(o['geometry']),grid)
        decisions={}
        for k in c['members']:
            a,polygon=city[k]
            key=a['SOURCE']
            if sources[key]!=1 or len(permits[key])!=1:
                return 'shared or missing permit'
            e=permits[key][0]
            if not compatible(a,e,o['date'][:10]):
                return 'generation or permit scope'
            if not e['PARCELID'] or any(x!=e and not ancillary(x) for x in parcels[e['PARCELID']]):
                return 'additional parcel work'
            if addresses[a['LOCATION']]!=1 or len(points[a['MAIN_PROPERTYUNITID']])!=1:
                return 'shared or missing civic'
            f=points[a['MAIN_PROPERTYUNITID']][0]
            b,p=f['attributes'],f.get('geometry')
            if (not p or b['PARCELID']!=e['PARCELID'] or str(b['CIVIC_NO'])+' '+str(b['STREET'])!=a['LOCATION']):
                return 'address or parcel disagreement'
            point=Point(grid(np.array(project.transform(p['x'],p['y']))))
            if not polygon.contains(point) or not g.contains(point):
                return 'outside common interior'
            decisions[k]=dict(permit=e['OBJECTID'],number=key,completed=date(e['FINAL_DATE']),
                type='row',subtype=e['SUB_WORK_TYPE'],point=b['OBJECTID'],parcel=e['PARCELID'],
                reason='Separate active townhouse and single-home completion permit per surveyed footprint. Unique civic point in both outlines. Connected row predates the mapped shell.')
        return decisions
    held={}
    decisions={}
    for o in rows(raw/'ontario.ndjson'):
        k=o['id']
        if k not in cases:
            continue
        c=cases[k]
        result=inspect(o,c)
        if isinstance(result,str):
            held[k]=result
        else:
            decisions[k]=dict(parts=result,version=o['version'],edited=o['date'],geometry=c['geometry'],
                reason='Coarse outline only. Preserve separate municipal keys and one dwelling per independently permitted part.')
    assert len(decisions)+len(held)==len(cases)
    print('Row groups',len(decisions),'parts',sum(len(v['parts']) for v in decisions.values()),Counter(held.values()))
    (stage/'rowhouses.json').write_text(json.dumps(dict(decisions=decisions,held=held),indent=2))

if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
