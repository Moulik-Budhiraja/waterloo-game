"""Resolve explicit OSM part roles and account for each crossing once.
Geometry alone only produces a review candidate for an ungrouped part.
"""
import json,sys
from pathlib import Path
from collections import Counter, defaultdict
from shapely.geometry import shape,LineString
from shapely.ops import polygonize,unary_union
from shapely import STRtree,transform
import numpy as np
from overpass_rows import elements

def grid(x):
    return np.floor((x-[-80.542,43.47])*[8092000,-11111000]+.5)/100

def allocate(areas,entrance=None):
    assert all(a>=0 for a in areas.values()) and sum(areas.values())>0
    if entrance is not None:
        assert entrance in areas and areas[entrance]>0
        return entrance
    return min(areas,key=lambda k:(-areas[k],k))

def role(owners,explicit,covered,child):
    if len(explicit)>1:
        return 'multiple relations'
    if not explicit:
        return 'unverified containment' if len(owners)==1 and covered else 'missing or competing outlines'
    if not child or not covered or len(owners)!=1 or owners[0]!=explicit[0]:
        return 'check role and extent'
    return 'linked part'

def run(raw,stage):
    cities={}
    for city in json.loads((raw/'boundaries.json').read_text())['elements']:
        def fill(role):
            return unary_union(list(polygonize([LineString([(p['lon'],p['lat']) for p in m['geometry']])
                for m in city['members'] if m['type']=='way' and m['role']==role])))
        cities[city['tags']['name']]=transform(fill('outer').difference(fill('inner')),grid)
    delta=json.loads((stage/'source-delta.json').read_text())['groups']
    refs=defaultdict(list)
    relations={}
    edits={}
    for city in ('3602062154','3602062153'):
        for e in elements(raw/(city+'.json')):
            k=e['type']+'/'+str(e['id'])
            edits[k]=(e['version'],e['changeset'],e['tags'])
            if k not in delta:
                continue
            assert e['tags']['type']=='building' and not delta[k]['unselected']
            outline,=[i for i,r in delta[k]['members'] if r=='outline']
            relations[k]=dict(version=e['version'],date=e['timestamp'],parent=outline)
            for i,r in delta[k]['members']:
                if r=='part':
                    refs[i].append(k)
    assert set(relations)==set(delta)
    parts={}
    outlines=[]
    keys=[]
    versions={}
    crossings={}
    with (raw/'ontario.ndjson').open() as stream:
        for line in stream:
            row=json.loads(line)
            i,t=row['id'],row['tags']
            versions[i]=row['version']
            g=transform(shape(row['geometry']),grid)
            if len(row['cities'])>1:
                areas={city:g.intersection(poly).area for city,poly in cities.items()}
                crossings[i]=dict(areas=areas,city=allocate(areas),scope='both',version=row['version'],
                    reason='No documented civic entrance in this extract. Larger registered area, ASCII city on tie.')
            if i in refs or 'building:part' in t:
                parts[i]=(g,t)
            elif g.is_valid and g.area and t.get('building') not in (None,'no','proposed'):
                keys.append(i)
                outlines.append(g)
    tree=STRtree(outlines)
    results={}
    for i,(g,t) in sorted(parts.items()):
        links=sorted((keys[n],g.intersection(outlines[n]).area/g.area)
            for n in tree.query(g,predicate='intersects') if g.area and g.is_valid)
        links=[(k,a) for k,a in links if a>0]
        explicit=[relations[r]['parent'] for r in refs[i]]
        state=role([k for k,a in links],explicit,any(a>=1-1e-9 for k,a in links),
                   t.get('building:part') not in (None,'no'))
        changeset=None
        if state=='unverified containment':
            parent=links[0][0]
            v,c,child=edits[i]
            pv,pc,outer=edits[parent]
            if (v==versions[i] and pv==versions[parent] and c==pc and child.get('building:part') not in (None,'no')
                and 'building' not in child and not any(k in child and child[k]!=outer.get(k)
                  for k in ('addr:housenumber','addr:street','start_date','building:flats','ref'))
                and not any(k.startswith(('demolished','construction','ruins')) for k in child)):
                explicit=[parent]
                changeset=c
                state='co-surveyed part'
        results[i]=dict(changeset=changeset,version=versions[i],state=state,relations=refs[i],overlap=links,
            parent=explicit[0] if state in ('linked part','co-surveyed part') else None,
            parentVersion=versions[explicit[0]] if explicit else None,
            levels={k:t[k] for k in ('building:levels','building:min_level','height','min_height','roof:levels') if k in t},
            countSeparately=False)
    assert set(refs)<=parts.keys()
    counts=Counter(r['state'] for r in results.values())
    print(len(relations),len(parts),counts,Counter(r['city'] for r in crossings.values()))
    (stage/'topology.json').write_text(json.dumps(dict(relations=relations,parts=results,crossings=crossings),indent=2))

if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
