"""Reconcile private source evidence without promoting provisional identities.
One disposition per source, including dormant projects, prior IDs and relations.
"""
import json,gzip,sys,shutil,math
from shapely.geometry import shape,box
from collections import Counter
from pathlib import Path

fields='type era style storeys roof cladding unitCount'.split()

def rows(path):
    with (gzip.open(path,'rt') if path.suffix=='.gz' else path.open()) as stream:
        for line in stream:
            yield json.loads(line)

def verify(r):
    for field in fields:
        value=r[field]
        b=r['basis'][field]
        assert b['decision']==value and value not in ('','unknown','yes',None)
        assert b['source'] and b['extent'] and b['meaning'] and b['reason'] and b['date']
        assert b['confidence'] in ('observed','interpreted','inferred')
        assert isinstance(b['alternatives'],list)
        if b['confidence']=='inferred':
            assert b['rule']==1 and b['seed']==12345
        if field in ('unitCount','storeys'):
            assert type(value)==int and value>=0
        if 'donors' in b:
            assert 1<=len(b['donors'])<=7 and r['key'] not in b['donors']
            assert not set(r.get('aliases',[])).intersection(b['donors'])
    assert r['confidence']==next(c for c in ('inferred','interpreted','observed')
        if any(r['basis'][f]['confidence']==c for f in fields))

def run(raw,stage):
    read=lambda name: json.loads((stage/name).read_text())
    topo=read('topology.json')
    links=read('lineage.json')
    accepted={}
    def alias(k,i,reason):
        assert k not in accepted and k!=i
        accepted[k]=(i,reason)
    for entry in links:
        a,b=entry['source'],entry['target']
        if a.startswith('building-classification/'):
            a,b=b,a
        alias(a,b,entry['basis'])
    resolved={k:'single survey with permit' for k in read('singles.json')['decisions']}
    for k in read('accessories.json')['decisions']:
        assert k not in resolved
        resolved[k]='dated accessory'
    for k,v in read('history.json')['absorbed'].items():
        alias(k,v['parent'],v['reason'])
    rowgroups=read('rowhouses.json')['decisions']
    for shell,group in rowgroups.items():
        assert shell not in accepted
        for k in group['parts']:
            assert k not in resolved
            resolved[k]='independent row bay'
    screen={}
    for r in rows(stage/'civic.ndjson.gz'):
        screen[r['source']]=r['screen'] if not r['flags'] else ', '.join(r['flags'])
        if r.get('merge'):
            alias(r['source'],r['target'],'permit and civic')
            resolved[r['target']]='permit and civic'
    for r in read('owner-decisions.json'):
        alias(r['alias'],r['id'],'documented site')
        resolved[r['id']]='documented site'
    for k,v in topo['parts'].items():
        if v['parent'] and k not in accepted:
            alias(k,v['parent'],v['state'])
    for k,v in topo['relations'].items():
        alias(k,v['parent'],'building relation')
    cells={}
    source={}
    for file in [stage/'observations.ndjson',raw/'ontario.ndjson',stage/'campus.ndjson']:
        for r in rows(file):
            k=r['id']
            if k in resolved:
                g=shape(r['geometry'])
                x,z,u,v=[math.floor(n/256) for n in g.bounds]
                for a in range(x,u+1):
                    for b in range(z,v+1):
                        rect=box(a*256,b*256,math.nextafter((a+1)*256,-math.inf),math.nextafter((b+1)*256,-math.inf))
                        if g.intersects(rect):
                            cells.setdefault(f'{a}_{b}',[]).append(k)
            assert k not in source
            source[k]='pending' if r.get('pending') else 'void' if r.get('excluded') else 'review'
    for k in topo['relations']:
        assert k not in source
        source[k]='relation'
    for k,(i,reason) in accepted.items():
        assert source[k] in ('review','relation') and source[i]=='review'
    for k in resolved:
        assert k not in accepted and source[k]=='review'
    for k in source:
        if k.startswith('building-classification/'):
            source[k]='published identity'
    for k,(_,reason) in accepted.items():
        source[k]='legacy source lineage' if reason.startswith('tools/map.mjs') else 'alias or part'
    for shell in rowgroups:
        assert source[shell]=='review'
        source[shell]='coarse shell'
    for k in resolved:
        source[k]='evidence decision'
    seen=set()
    checked=Counter()
    stats=Counter()
    for r in rows(stage/'review.ndjson.gz'):
        k=r['key']
        assert k in source and k not in seen
        seen.add(k)
        if 'review' not in r:
            verify(r)
            checked[source[k]]+=1
            if k in resolved:
                if resolved[k]=='independent row bay':
                    assert r['type']=='row' and r['unitCount']==1 and k in rowgroups[r['rowGroup']]['parts']
                if resolved[k]=='dated accessory':
                    assert r['type'] in ('shed','garage') and r['unitCount']==0
                stats['structures']+=1
                stats['private units, occupancy unknown']+=r['unitCount']
                stats['after census']+=int(r['era']=='2022-onward')
                stats['with competing storey evidence']+=int(bool(r['basis']['storeys']['alternatives']))
        elif k in resolved:
            raise ValueError('missing fields '+k)
        if source[k] in ('pending','void','alias or part','coarse shell'):
            assert 'review' in r and 'unitCount' not in r
        if k in rowgroups:
            assert r['aliases']==['row-group/'+k]
        elif r.get('review')=='alias':
            assert r['aliases']==[accepted[k][0]]
    assert seen=={k for k in source if not k.startswith('building-classification/') and k not in topo['relations']}
    assert stats['structures']==len(resolved)
    reasons={r['key']:r['reason'] for r in rows(stage/'ontario-decisions.ndjson')}
    population=Counter()
    counts=Counter()
    seen.clear()
    assert shutil.disk_usage(stage).free>3500000000
    pending=stage/'ledger.pending.gz'
    with gzip.open(pending,'wt',compresslevel=2) as out:
        def record(k,group):
            assert k not in seen
            seen.add(k)
            target,reason=accepted.get(k,(None,resolved.get(k,screen.get(k,reasons.get(k)))))
            if not reason and source[k]=='review':
                reason='municipal outline requires physical review'
            item=dict(key=k,group=group,state=source[k],target=target,reason=reason)
            if k in rowgroups:
                item.update(parts=sorted(rowgroups[k]['parts']),reason=rowgroups[k]['reason'])
            if k in topo['parts']:
                item['part']=topo['parts'][k]['state']
            if k in topo['crossings']:
                item['allocation']=topo['crossings'][k]['city']
            out.write(json.dumps(item,separators=(',',':'))+'\n')
        for group in rows(stage/'groups.ndjson.gz'):
            keys=group['members']
            n=sum(source[k] in ('review','legacy source lineage') for k in keys)
            population['remaining' if n else 'no unassigned source']+=1
            if n:
                counts['singleton' if len(keys)==1 else 'pair' if len(keys)==2 else 'larger']+=1
            for k in keys:
                record(k,group['review'])
        for k in source:
            if k not in seen:
                assert source[k] in ('void','pending') or k in topo['relations']
                record(k,None)
    assert seen==set(source)
    pending.replace(stage/'ledger.ndjson.gz')
    summary=dict(sources=len(source),states=Counter(source.values()),groups=population,residualGroups=counts,
                 fieldChecks=checked,decidedSubset=stats,
                 limitations='Review groups are not physical buildings. No verified census occupancy. No coverage release.')
    (stage/'subset-cells.json').write_text(json.dumps({k:sorted(v) for k,v in cells.items()}))
    print(summary)
    (stage/'ledger.json').write_text(json.dumps(summary,indent=2))

if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
