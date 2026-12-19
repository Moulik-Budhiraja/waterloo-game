import json, gzip, hashlib, pathlib, re, collections
here=pathlib.Path(__file__).resolve().parent
out=here.parents[2]/'public/assets/things'/here.name
sha=lambda raw:hashlib.sha256(raw).hexdigest()
sources=json.loads((here/'sources.json').read_text())
for name,meta in sources.items():
    if 'sha256' in meta:assert sha((here/name).read_bytes())==meta['sha256']
    else:assert meta['licence'] or (name=='Addresses' and meta['licence']=='')
def read(key):
    m=json.loads((here/(key+'.json')).read_text())
    rows=[]
    for i,page in enumerate(m['pages']):
        raw=gzip.decompress((here/(key+'-'+str(i)+'.gz')).read_bytes())
        assert sha(raw)==page['sha256']
        if i: rows+=json.loads(raw)['features']
        else: assert json.loads(raw)['count']==m['count']
    assert [f['properties']['OBJECTID'] for f in rows]==m['ids']==sorted(set(m['ids'])) and len(rows)==m['count']
    return rows
def local(q):return [round((q[0]+80.542)*8092000),round((43.47-q[1])*11111000)]
def extract(name):
    return {f['id']:f['properties'] for i in range(1,5) for f in read(name+str(i)) if f['properties']['STATUS']=='ACTIVE'}
buildings=extract('Building_Outlines')
units=extract('Addresses')
addresses=collections.defaultdict(set)
byUnit=collections.defaultdict(set)
byAddress=collections.defaultdict(set)
for u in units.values():
    addresses[u['STREET']].add(u['CIVIC_NO'])
    byAddress[str(u['CIVIC_NO'])+' '+u['STREET']].add(u['PROPERTY_UNIT_ID'])
for b in buildings.values():
    byUnit[b['MAIN_PROPERTYUNITID']].add(b['BUILDINGID'])
outline={b['BUILDINGID']:b for b in buildings.values()}
def expand(a):
    yield a
    m=re.fullmatch(r'(\d+)-(\d+) (.+)',a)
    if m:
        lo,hi,st=m.groups()
        for n in sorted(addresses[st]-{None}):
            if int(lo)<=n<=int(hi) and (int(lo)%2!=int(hi)%2 or n%2==int(lo)%2):yield str(n)+' '+st
byLocation=collections.defaultdict(set)
for b in buildings.values():
    if b['MUNICIPALITY']=='KITCHENER':byLocation[b['LOCATION']].add(b['BUILDINGID'])
def contains(r,x,y):
    return sum((b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a for (a,b),(c,d) in zip(r,r[1:]))%2
# For outlines with no street field, intersect actual civic address points.
points=collections.defaultdict(set)
for j in range(1,5):
    for f in read('Addresses'+str(j)):
        u=f['properties']
        if f['id'] in units and u['CIVIC_NO']:points[str(u['CIVIC_NO'])+' '+u['STREET']].add(tuple(local(f['geometry']['coordinates'])))
unknown={}
for j in range(1,5):
    for f in read('Building_Outlines'+str(j)):
        b=f['properties']
        if f['id'] in buildings and not b['LOCATION']:
            g=f['geometry']
            for poly in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
                r=list(map(local,poly[0]))
                x,y=zip(*r)
                unknown.setdefault(b['BUILDINGID'],[]).append((min(x),min(y),max(x),max(y),r))
rows=[]
for f in read('Heritage_Properties'):
    p=f['properties']
    i=p['HERITAGEREGISTERID']
    aliases={a.strip() for k in ['HERITAGE_ADDRESS','ADDRESSES'] for a in (p[k] or '').split('/') if a.strip()}
    aliases={a for s in aliases for a in expand(s)}
    matches={n for a in aliases for n in byLocation[a]}
    inferred={n for a in aliases for x,y in points[a] for n,parts in unknown.items() for l,t,r,b,path in parts if l<=x<=r and t<=y<=b and contains(path,x,y)}
    matches.update(inferred)
    matches.update(n for a in aliases for uid in byAddress[a] for n in byUnit[uid])
    if i==2236:aliases.add('57 COURTLAND AVE W')
    links=sorted(matches,key=lambda n:(outline[n]['MAJOR_MINOR']!='MAJOR',-(outline[n]['STORIES'] or 0),n))
    if p['CATEGORY'] in ('PART V','PART IV AND V') and not links and aliases:print(i,sorted(aliases),p['PRESENT_USE'])
    rows.append(dict(id=i,raw=p,point=local(f['geometry']['coordinates']),aliases=sorted(aliases),buildings=links,inferred=sorted(inferred)))
print('controls',[(r['id'],r['buildings']) for r in rows if r['id'] in [1241,1922,679,3,954,33,486]])
def emit(name,data):
    raw=json.dumps(data,separators=(',',':'),sort_keys=True).encode()
    (out/name).write_bytes(raw)
    return sha(raw)
districts=[]
for f,law in zip(read('Heritage_District'),['88-17','2008-38','96-91','2001-216']):
    p=f['properties']
    districts.append(dict(id=int(p['HERITAGEDISTRICTID']),raw=p,bylaw=law,rings=[list(map(local,r)) for r in f['geometry']['coordinates']]))
assert len(rows)==len({r['id'] for r in rows})==1359
rows.sort(key=lambda r:r['id'])
pages=[emit(str(i//500)+'.json',rows[i:i+500]) for i in range(0,len(rows),500)]
used={n for r in rows for n in r['buildings']}
fields=['OBJECTID','LOCATION','MAIN_PROPERTYUNITID','SOURCE','SOURCE_DATE','UPDATE_DATE','YEAR_BUILT','SUBCATEGORY','STORIES']
links={n:{k:outline[n][k] for k in fields} for n in used}
revision=emit('manifest.json',dict(districts=districts,pages=pages,links=links,retrieved='2026-12-19'))
(here.parents[2]/'src/things'/here.name/'revision.ts').write_text("export const revision='"+revision+"'\n")
print(len(links),'outlines',sum(bool(r['inferred']) for r in rows),'spatial joins')
