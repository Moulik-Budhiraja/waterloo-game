"""Assess unique overlap pairs against independent dated civic and permit evidence.
A property key alone cannot join buildings. Retain every reason for abstention.
"""
from permit_match import decide,date,ancillary
import hashlib,json,re,sys,gzip
from collections import defaultdict,Counter
from pathlib import Path
import numpy as np
from shapely.geometry import shape,Point
from shapely import transform
from pyproj import Transformer

root,stage=map(Path,sys.argv[1:])
def rows(path):
    with path.open() as stream:
        for line in stream:
            yield json.loads(line)

def pages(layer):
    meta=json.loads((root/(layer+'.json')).read_text())
    n=0
    for page in meta['pages']:
        raw=(root/page['file']).read_bytes()
        assert hashlib.sha256(raw).hexdigest()==page['digest']
        features=json.loads(raw)['features']
        assert len(features)==page['count']
        yield from features
        n+=len(features)
    assert n==meta['count']

def clean(value):
    words=(value or '').upper().replace('.','').split()
    abbrev=dict(ROAD='RD',STREET='ST',DRIVE='DR',AVENUE='AVE',CRESCENT='CRES',COURT='CT',
       BOULEVARD='BLVD',LANE='LANE',PLACE='PL',NORTH='N',SOUTH='S',EAST='E',WEST='W',TRAIL='TR')
    return ' '.join(abbrev.get(w,w) for w in words)
def grid(p):
    return np.floor((p-[-80.542,43.47])*[8092000,-11111000]+.5)/100
isolated={}
singles=set()
with gzip.open(stage/'groups.ndjson.gz','rt') as stream:
    for line in stream:
        members=json.loads(line)['members']
        if len(members)==1 and members[0].startswith('kitchener-'):
            singles.add(members[0])
        if len(members)==2:
            for k,i in (members,members[::-1]):
                if k.startswith(('way/','relation/')):
                    isolated[k]=i
source_counts=Counter()
pairs={}
for row in rows(stage/'ontario-decisions.ndjson'):
    if row['reason'] in ('review evidence','same civic and construction year'):
        i,a,b=row['links'][0]
        if i.startswith('kitchener-'):
            pairs[row['key']]=(i,a,b)
wanted={i for i,_,_ in pairs.values()}
buildings={}
addresses=Counter()
for row in rows(stage/'observations.ndjson'):
    if row['city']=='Kitchener':
        source_counts[row['attributes']['SOURCE']]+=1
    if 'geometry' not in row or row['city']!='Kitchener':
        continue
    a=row['attributes']
    addr=clean(a['LOCATION'])
    if addr:
        addresses[addr]+=1
    if row['id'] in wanted or row['id'] in singles:
        buildings[row['id']]=(a,shape(row['geometry']))
points=defaultdict(list)
project=Transformer.from_crs(26917,4326,always_xy=True)
for f in pages('Addresses'):
    a,g=f['attributes'],f.get('geometry')
    if a['STATUS']!='ACTIVE' or not g or not a['CIVIC_NO'] or not a['STREET']:
        continue
    addr=clean(str(a['CIVIC_NO'])+' '+a['STREET'])
    p=Point(grid(np.array(project.transform(g['x'],g['y']))))
    points[addr].append((a['OBJECTID'],p,a['PROPERTY_UNIT_ID'],a['PARCELID']))
permits=defaultdict(list)
works=Counter()
for f in pages('Building_Permits'):
    a=f['attributes']
    works[a['WORK_TYPE']]+=1
    if a['PARCELID']:
        permits[a['PARCELID']].append(a)
print('Permit categories',works.most_common(15))
def assess(row):
    i,x,y=pairs[row['id']]
    a,g=buildings[i]
    t=row['tags']
    addr=clean(a['LOCATION'])
    result=dict(source=row['id'],target=i,ratios=[x,y],version=row['version'],edited=row['date'][:10],
        street=addr,year=a['YEAR_BUILT'],yearBasis=a['YEAR_BUILT_DESC'],osmYear=t.get('start_date'))
    flags=[]
    if row['cities']!=['Kitchener'] or 'building:part' in t or t.get('building') in (None,'no','construction','ruins','proposed'):
        flags.append('scope')
    if not addr:
        flags.append('no location')
    elif addresses[addr]!=1:
        flags.append('shared location')
    tag=clean(t.get('addr:housenumber','')+' '+t.get('addr:street',''))
    if tag and tag!=addr:
        flags.append('different civic')
    poly=transform(shape(row['geometry']),grid)
    hits=[(oid,parcel) for oid,p,unit,parcel in points.get(addr,[]) if unit and unit==a['MAIN_PROPERTYUNITID'] and g.contains(p) and poly.contains(p)]
    result['points']=[oid for oid,_ in hits]
    parcels={p for _,p in hits if p}
    if not hits and not (tag and tag==addr):
        flags.append('no common civic evidence')
    if len(parcels)>1:
        flags.append('multiple parcels')
    events=[e for p in parcels for e in permits.get(p,[]) if re.search('new building|demoli|replacement|new construction',e['WORK_TYPE'] or '',re.I)]
    result['construction']=[(e['OBJECTID'],e['WORK_TYPE'],e['PERMIT_STATUS'],date(e['FINAL_DATE'])) for e in events]
    year=a['YEAR_BUILT']
    if not year or year>2026 or a['YEAR_BUILT_DESC']!='CONFIRMED':
        flags.append('unconfirmed year')
    elif t.get('start_date') and str(year)!=t['start_date']:
        flags.append('year disagreement')
    elif not t.get('start_date'):
        # Require an actual construction record, not a proposed development,
        # and an independent OSM creation AFTER completion, not a tag edit.
        verified=[e for e in events if e['PERMIT_STATUS']=='Closed' and e['FINAL_DATE'] and
                  not re.search('demoli',e['WORK_TYPE'],re.I) and str(year)==date(e['FINAL_DATE'])[:4]
                  and e['PERMITNO']==a['SOURCE'] and date(e['FINAL_DATE'])<row['date'][:10]]
        if len(verified)!=1 or row['version']!=1:
            flags.append('generation not established')
        if any(e['FINAL_DATE'] and date(e['FINAL_DATE'])[:4]>str(year) for e in events):
            flags.append('later construction')
    if a['SUBCATEGORY'] in ('GARAGE','SHED') and t.get('building') not in ('yes',a['SUBCATEGORY'].lower()):
        flags.append('accessory conflict')
    result['flags']=flags
    work=[e for parcel in sorted(parcels) for e in permits[parcel]]
    decision=decide(result,a,t,work,isolated.get(row['id'])==i,source_counts[a['SOURCE']],
                    poly.is_valid and g.is_valid,len(points.get(addr,[])))
    result['screen']=decision
    screens[decision]+=1
    if decision in ('industrial','detached'):
        e,=[event for event in work if not ancillary(event)]
        result['ancillary']=[(event['OBJECTID'],event['WORK_TYPE'],event['SUB_WORK_TYPE']) for event in work if ancillary(event)]
        result['merge']=dict(type=decision,permit=e['OBJECTID'],number=e['PERMITNO'],
           parcel=e['PARCELID'],issued=date(e['ISSUE_DATE']),completed=date(e['FINAL_DATE']),
           subtype=e['SUB_WORK_TYPE'],created=e['UNITS_CREATED'],municipalOID=a['OBJECTID'],
           reason='Isolated reciprocal overlap, one shared interior civic point, unique closed new build cited by the active outline, confirmed year before first mapped version, compatible form and no other construction or unit changes on parcel.')

    return result

screens=Counter()
stats=Counter()
unique=set()
with gzip.open(stage/'civic.ndjson.gz','wt',compresslevel=2) as out:
    for row in rows(root/'ontario.ndjson'):
        if row['id'] not in pairs:
            continue
        decision=assess(row)
        unique.add(row['id'])
        stats.update(decision['flags'] or ['passes civic and date checks'])
        if decision['points']:
            stats['common interior point']+=1
        out.write(json.dumps(decision)+'\n')
assert len(unique)==len(pairs)
print(len(pairs),stats,screens)
(stage/'civic-results.json').write_text(json.dumps(dict(pairs=len(pairs),counts=stats,screens=screens,permitTypes=works),indent=2))

# A sole active register record can stand on its own dated evidence. Do not
# invent a second survey version or infer an alias from a nearby structure.
from shapely import STRtree
candidates={}
residual=Counter()
for i in sorted(singles):
    a,g=buildings[i]
    addr=clean(a['LOCATION'])
    if (a['STATUS']!='ACTIVE' or a['SUBCATEGORY']!='SINGLE/SEMI/DUPLEX' or not g.is_valid
        or not a['BUILDINGID'] or not a['SOURCE'] or source_counts[a['SOURCE']]!=1
        or a['YEAR_BUILT_DESC']!='CONFIRMED' or a['UNITS'] not in (0,None,1)):
        residual['insufficient building evidence']+=1
        continue
    if not addr or addresses[addr]!=1 or len(points[addr])!=1:
        residual['ambiguous civic']+=1
        continue
    oid,p,unit,parcel=points[addr][0]
    if not unit or not parcel or unit!=a['MAIN_PROPERTYUNITID'] or not g.contains(p):
        residual['no interior point']+=1
        continue
    work=[e for e in permits[parcel] if not ancillary(e)]
    if len(work)!=1:
        residual['permit history']+=1
        continue
    e=work[0]
    if not (e['WORK_TYPE']=='New Construction' and e['PERMIT_STATUS']=='Closed'
            and e['PERMITNO']==a['SOURCE'] and e['ISSUE_DATE'] and e['FINAL_DATE']
            and e['ISSUE_DATE']<=e['FINAL_DATE'] and date(e['FINAL_DATE'])[:4]==str(a['YEAR_BUILT'])
            and date(e['FINAL_DATE'])<'2026-12-08' and e['SUB_WORK_TYPE']=='Single Detached Dwelling'
            and e['UNITS_CREATED']=='1'):
        residual['no matching completed single']+=1
        continue
    candidates[i]=dict(type='detached',permit=e['OBJECTID'],number=e['PERMITNO'],parcel=parcel,
        issued=date(e['ISSUE_DATE']),completed=date(e['FINAL_DATE']),subtype=e['SUB_WORK_TYPE'],
        created=e['UNITS_CREATED'],municipalOID=a['OBJECTID'],point=oid,
        ancillary=[v['OBJECTID'] for v in permits[parcel] if ancillary(v)],
        reason='Active isolated single with one matching interior address, unique completed construction and confirmed year. No nearby competing register or mapped outline.')
# Check displacement on both sides of the two 1 m register tolerances.
keys=list(candidates)
tree=STRtree([buildings[k][1] for k in keys])
for path in (stage/'observations.ndjson',root/'ontario.ndjson',stage/'campus.ndjson'):
    for r in rows(path):
        if 'geometry' not in r:
            continue
        g=shape(r['geometry'])
        if 'tags' in r:
            g=transform(g,grid)
        for index in tree.query(g,predicate='dwithin',distance=2):
            k=keys[index]
            if k!=r['id'] and k in candidates:
                del candidates[k]
                residual['within two metres of another survey']+=1
assert sum(residual.values())+len(candidates)==len(singles)
print('Isolated Kitchener',len(singles),len(candidates),residual)
(stage/'singles.json').write_text(json.dumps(dict(decisions=candidates,held=residual)))
