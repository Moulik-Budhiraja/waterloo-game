"""Create a review ledger, keeping proposed links separate from established IDs."""
import json, re, sys
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np
import shapely as s
from shapely.geometry import shape

root, stage = map(Path,sys.argv[1:])
assert (root/'ontario.ndjson').is_file() and not (root/'ontario.pending').exists(), 'incomplete Ontario clip'
def rows(path):
    with path.open() as stream:
        for line in stream:
            yield json.loads(line)

def civic(text):
    if not text:
        return ''
    words = re.sub('[^A-Z0-9 ]','',text.upper()).split()
    abbreviate = dict(STREET='ST',ROAD='RD',AVENUE='AVE',DRIVE='DR',COURT='CT',
                      NORTH='N',SOUTH='S',EAST='E',WEST='W',CRESCENT='CRES')
    return ' '.join(abbreviate.get(w,w) for w in words)

def grid(points):
    return np.floor((points-[-80.542,43.47])*[8092000,-11111000]+0.5)/100

polys, keys, addresses, years = [], [], [], []
clusters=defaultdict(list)
for row in rows(stage/'observations.ndjson'):
    if 'geometry' not in row:
        continue
    a = row['attributes']
    polys.append(shape(row['geometry']))
    keys.append(row['id'])
    address=civic(a.get('LOCATION') or a.get('CIVIC_ADDR'))
    addresses.append(address)
    if address:
        clusters[row['city'],address].append(len(keys)-1)
    years.append(a.get('YEAR_BUILT') or a.get('YEAR_BUILT_MPAC'))
tree=s.STRtree(polys)
print('municipal',len(keys),flush=True)

def match(filename,osm):
    counts=Counter()
    inverse=Counter()
    seen=set()
    tmp=stage/(filename+'.pairs')
    with tmp.open('w') as out:
        for row in rows((root if osm else stage)/(filename+'.ndjson')):
            k=row['id']
            assert k not in seen
            seen.add(k)
            g=shape(row['geometry'])
            if osm:
                g=s.transform(g,grid)
            if not g.is_valid:
                counts['invalid']+=1
                g=s.make_valid(g)
                row['repair']=True
            links=[]
            for n in tree.query(g,predicate='intersects'):
                shared=g.intersection(polys[n]).area
                if shared>1e-7:
                    inverse[int(n)]+=1
                    links.append([int(n),shared/g.area,shared/polys[n].area])
            if links:
                counts['overlaps']+=1
            out.write(json.dumps([k,sorted(links),row.get('tags',{}),row.get('cities',[]),row.get('repair',False)])+'\n')
    with (stage/(filename+'-decisions.ndjson')).open('w') as out:
        for k,links,t,cities,repair in rows(tmp):
            reason='cluster' if links else 'source only'
            if len(links)==1:
                i,a,b=links[0]
                if inverse[i]==1:
                    reason='below overlap'
                    if min(a,b)>=.8:
                        counts['unique80']+=1
                        reason='review evidence'
                        if osm:
                            address=civic(t.get('addr:housenumber','')+' '+t.get('addr:street',''))
                            date=t.get('start_date','')
                            if (not repair and len(cities)==1 and address and address==addresses[i]
                                and len(clusters[cities[0],address])==1 and 'building:part' not in t
                                and keys[i].startswith(cities[0].lower()+'-') and re.fullmatch(r'\d{4}',date)
                                and int(date)==years[i] and 0<int(date)<=2026 and 'building' in t
                                and t['building'] not in ('construction','ruins','no','proposed')):
                                reason='same civic and construction year'
            if k in ('way/43250626','building-classification/footprints/waterloo-0297d522-fe60-4d70-848b-838278b4a8cb',
                     'building-classification/footprints/kitchener-2166381'):
                if any(k.endswith(keys[i]) or k=='way/43250626' and keys[i]=='waterloo-0297d522-fe60-4d70-848b-838278b4a8cb' for i,_,_ in links):
                    reason='existing crosswalk'
            counts[reason]+=1
            out.write(json.dumps(dict(key=k,reason=reason,links=[[keys[i],a,b] for i,a,b in links]))+'\n')
    tmp.unlink()
    print(filename,len(seen),len(inverse),counts,flush=True)
    return seen

match('campus',False)
seen=match('ontario',True)
from overpass_rows import elements
area=set()
for id in ('3602062154','3602062153'):
    def tags(prefix):
        result={}
        counts=Counter()
        for e in elements(root/(prefix+id+'.json')):
            k=e['type']+'/'+str(e['id'])
            assert k not in result
            t=e['tags']
            result[k]=t.get('building')
            if 'building' in t:
                counts[e['type']]+=1
                counts['yes']+=int(t['building']=='yes')
        print(prefix+id,counts)
        return result
    before,after=tags('old-'),tags('')
    area.update(after)
    changes={k:(before.get(k),after.get(k)) for k in sorted(before.keys()|after.keys()) if before.get(k)!=after.get(k)}
    print(id,'changes',changes)
print('area',len(area),'area only',len(area-seen),'Ontario only',len(seen-area))
(stage/'delta.json').write_text(json.dumps(dict(areaOnly=sorted(area-seen),clipOnly=sorted(seen-area))))
