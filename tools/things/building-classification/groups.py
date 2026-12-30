"""Connect evidence for review, never use connected components as building IDs.
Run after crosswalk.py with the same two directory arguments.
"""
from pathlib import Path
from collections import Counter,defaultdict
import gzip,json,re,sys
import shapely as s
from shapely.geometry import shape
import numpy as np

raw,stage=map(Path,sys.argv[1:])
def rows(file):
    with file.open() as stream:
        for line in stream:
            yield json.loads(line)

def address(city,text):
    if not text or not re.match(r'^\d+[A-Z]?\s+',text.strip().upper()):
        return None
    words=text.upper().replace('.','').split()
    abbreviate=dict(STREET='ST',ROAD='RD',AVENUE='AVE',DRIVE='DR',COURT='CT',PLACE='PL',
                    NORTH='N',SOUTH='S',EAST='E',WEST='W',CRESCENT='CRES',BOULEVARD='BLVD')
    return city+' '+' '.join(abbreviate.get(w,w) for w in words)

def grid(p):
    return np.floor((p-[-80.542,43.47])*[8092000,-11111000]+.5)/100

parent={}
def root(i):
    while i!=parent[i]:
        parent[i]=parent[parent[i]]
        i=parent[i]
    return i

def connect(i,j):
    x,y=root(i),root(j)
    parent[max(x,y)]=min(x,y)

prefix='building-classification/footprints/'
civic=defaultdict(list)
evidence={}
oid={}
for row in rows(stage/'observations.ndjson'):
    if not row.get('geometry'):
        continue
    k=row['id']
    parent[k]=k
    a=row['attributes']
    addr=address(row['city'],a.get('LOCATION') or a.get('CIVIC_ADDR'))
    if addr:
        civic[addr].append(k)
    if row['city']=='Waterloo':
        oid[row['oid']]=k
    evidence[k]=(addr,a.get('YEAR_BUILT') or a.get('YEAR_BUILT_MPAC'))
campus={r['id']:shape(r['geometry']) for r in rows(stage/'campus.ndjson')}
parent.update({k:k for k in campus})
legacy={}
for k in campus:
    short=k.removeprefix(prefix)
    if short.startswith('campus-'):
        n=int(short.removeprefix('campus-').replace('negative-','-'))
        # tools/map.mjs processFeature, storefront splits, Davis and M4.
        if n in (43250595,-43250595,39606053,39606069,-45009044) or abs(n)>=90000000 and n<0 or n>=2000000000:
            continue
        legacy[('way/' if n>0 else 'relation/')+str(abs(n))]=k

known=[]
def prior(a,b,note):
    assert a in parent and b in parent
    connect(a,b)
    known.append(dict(source=a,target=b,basis=note))
for k in campus:
    if k.removeprefix(prefix) in evidence:
        prior(k,k.removeprefix(prefix),'First survey approved city alias')
# Only the eight fitted outbuildings documented in city-landmarks.mjs.
for n in [28714,24016,29516,29515,34588,32217,21242,40346]:
    k=prefix+'campus-negative-'+str(90000000+n)
    if k in campus and n in oid:
        prior(k,oid[n],'city-landmarks.mjs outbuildings: municipal object number and spring flights')
parts={}
for main,start,count in [(141712447,293225023,4),(141712436,293225027,2),(141712451,293219225,4),(67691661,149827766,2)]:
    for n in range(start,start+count):
        parts['way/'+str(n)]=prefix+'campus-'+str(main)
osm=set()
for row in rows(raw/'ontario.ndjson'):
    k,t=row['id'],row['tags']
    parent[k]=k
    osm.add(k)
    addr=None
    if len(row['cities'])==1 and t.get('addr:housenumber') and t.get('addr:street'):
        addr=address(row['cities'][0],t['addr:housenumber']+' '+t['addr:street'])
    if addr:
        civic[addr].append(k)
    evidence[k]=(addr,t.get('start_date'))
    if k=='way/43250626':
        prior(k,prefix+oid[34807],'First survey library way v28')
    elif k in parts and parts[k] in campus:
        prior(k,parts[k],'city-map.mjs mergeBlocks: wing or upper floor, no additional homes')
    elif k in legacy:
        g=s.make_valid(s.transform(shape(row['geometry']),grid))
        p=campus[legacy[k]]
        shared=p.intersection(g).area
        if shared>0 and shared>=.8*max(g.area,p.area):
            prior(k,legacy[k],'tools/map.mjs typed source lineage corroborated by both polygon ratios >= 0.8')
for ids in civic.values():
    for k in ids[1:]:
        connect(ids[0],k)
stats=Counter()
examples={}
for name in ['campus','ontario']:
    for row in rows(stage/(name+'-decisions.ndjson')):
        k=row['key']
        for i,a,b in row['links']:
            connect(k,i)
        if name!='ontario':
            continue
        reason=row['reason']
        if reason=='review evidence' or reason=='same civic and construction year':
            i,a,b=row['links'][0]
            (addr,date),(other,year)=evidence[k],evidence[i]
            if not addr or not other:
                reason='missing civic'
            elif addr!=other:
                reason='conflicting civic'
            elif len(civic[addr])!=2:
                reason='shared address'
            elif not date or not year:
                reason='same civic, missing generation'
            elif str(year)!=date:
                reason='same civic, inconsistent year'
        stats[reason]+=1
        examples.setdefault(reason,dict(id=k,links=row['links'][:3]))
groups=defaultdict(list)
for k in parent:
    groups[root(k)].append(k)
sizes=Counter()
with gzip.open(stage/'groups.ndjson.gz','wt',compresslevel=2) as out:
    for k in sorted(groups):
        members=sorted(groups[k])
        sizes[len(members)]+=1
        out.write(json.dumps(dict(review=k,members=members))+'\n')
assert sum(n*c for n,c in sizes.items())==len(parent)
report=dict(sources=len(parent),groups=len(groups),sizes=sizes,osm=stats,examples=examples,
            lineage=Counter(r['basis'] for r in known))
(stage/'identity-report.json').write_text(json.dumps(report,indent=2))
(stage/'lineage.json').write_text(json.dumps(known,indent=2))
print(len(parent),len(groups),stats,report['lineage'])
