"""Inspect coarse OSM shells over several registered footprints.

Test a possible split in registered coordinates. Keep full evidence, including
failed gates. A union match is never a one-to-one automatic match.
"""
from collections import Counter
from pathlib import Path
import gzip,json,sys
from shapely import transform,union_all
from shapely.geometry import shape
from ledger import rows
from topology import grid

def assess(outer,parts):
    if not outer.is_valid or not outer.area or any(not g.is_valid or not g.area for g in parts):
        return dict(result='invalid geometry')
    union=union_all(parts)
    overlap=outer.intersection(union).area
    def ratio(area,total):
        assert 0<=area<=total*(1+1e-12)
        return min(1,area/total)
    ratios=[ratio(overlap,outer.area),ratio(overlap,union.area)]
    covered=[ratio(outer.intersection(g).area,g.area) for g in parts]
    # Shared edges are recorded evidence of adjacency only. A corner point,
    # a small gap, or an overlapping roof does not establish a party wall.
    edges=[]
    conflicts=[]
    for i,a in enumerate(parts):
        for j,b in enumerate(parts[:i]):
            common=a.intersection(b)
            if common.area:
                conflicts.append([j,i,common.area])
            elif common.length:
                edges.append([j,i,common.length])
    if conflicts:
        result='intersecting registered interiors'
    elif min(ratios+covered)<.8:
        result='partial or displaced'
    elif union.geom_type!='Polygon':
        result='separated outlines'
    else:
        result='continuous candidate'
    return dict(result=result,ratios=ratios,covered=covered,edges=edges,conflicts=conflicts)

def run(raw,stage):
    subset={}
    for row in rows(stage/'groups.ndjson.gz'):
        members=row['members']
        osm=[k for k in members if k.startswith(('way/','relation/'))]
        targets=[k for k in members if k.startswith(('waterloo-','kitchener-'))]
        if len(osm)==1 and len(targets)>1 and len(targets)+1==len(members):
            subset[osm[0]]=targets
    selected={}
    for row in rows(stage/'ontario-decisions.ndjson'):
        k=row['key']
        if k in subset and sorted(m for m,_,_ in row['links'])==subset[k]:
            selected[k]=subset[k]
    wanted={i for targets in selected.values() for i in targets}
    city={}
    for r in rows(stage/'observations.ndjson'):
        if r['id'] not in wanted:
            continue
        a=r['attributes']
        city[r['id']]=(shape(r['geometry']),dict(oid=r['oid'],form=a.get('SUBCATEGORY') or a.get('BUILDING_TYPE'),
            year=a.get('YEAR_BUILT') or a.get('YEAR_BUILT_MPAC'),basis=a.get('YEAR_BUILT_DESC'),
            location=a.get('LOCATION') or a.get('CIVIC_ADDR'),units=a.get('UNITS'),status=a.get('STATUS')))
    summary=Counter()
    with gzip.open(stage/'partition-review.ndjson.gz','wt',compresslevel=2) as out:
        for row in rows(raw/'ontario.ndjson'):
            k=row['id']
            if k not in selected:
                continue
            ids=selected[k]
            parts=[city[i][0] for i in ids]
            fields=[city[i][1] for i in ids]
            info=assess(transform(shape(row['geometry']),grid),parts)
            t=row['tags']
            flags=[]
            if 'building:part' in t or t.get('building') in (None,'construction','no','proposed','ruins'):
                flags.append('scope')
            if any(a['form']!='TOWNHOUSE' for a in fields):
                flags.append('no unanimous townhouse record')
            if any(not a['location'] for a in fields) or len({a['location'] for a in fields})!=len(fields):
                flags.append('missing or shared address')
            if any(a['basis']!='CONFIRMED' or not a['year'] or str(a['year'])!=t.get('start_date') for a in fields):
                flags.append('generation not corroborated')
            if any(a['units']!=1 for a in fields):
                flags.append('independent dwelling count not established')
            summary[info['result']]+=1
            record=dict(source=k,version=row['version'],members=ids,fields=fields,geometry=info,
                flags=flags,status='review',reason='Requires wall and division evidence. Never distribute a coarse total to these parts.')
            out.write(json.dumps(record)+'\n')
    assert sum(summary.values())==len(selected)
    result=dict(oneMappedShell=len(subset),intersectsAll=len(selected),geometry=summary)
    print(result)
    (stage/'partitions.json').write_text(json.dumps(result,indent=2))

if __name__=='__main__':
    run(*map(Path,sys.argv[1:]))
