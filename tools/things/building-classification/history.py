"""Audit historic tag keys and trace missing ways through the frozen PBF.
No network, no geometry index, no assumption that a missing way was demolished.
"""
import json,sys,hashlib
from collections import Counter
from pathlib import Path
import osmium as osm
from overpass_rows import elements

def audit(raw,stage):
    # Some interrupted downloads predate the manifest writer. Pin the private
    # snapshots separately, stating exactly when the hash was established.
    manifest=raw/'sources.json'
    pins=stage/'offline-digests.json'
    original={e['file']:e['digest'] for e in json.loads(manifest.read_text())['sources']} if manifest.exists() else {}
    actual={}
    for name in ['boundaries','3602062153','3602062154','old-3602062153','old-3602062154']:
        with (raw/(name+'.json')).open('rb') as stream:
            actual[name]=hashlib.file_digest(stream,'sha256').hexdigest()
        if original:
            assert original[name]==actual[name]
    with (raw/'ontario.osm.pbf').open('rb') as stream:
        actual['pbf']=hashlib.file_digest(stream,'sha256').hexdigest()
        assert actual['pbf']=='12a1655802e1e28d37d1b751b0b90784810064204e7289f8720fc22ad7d45245'
    if pins.exists():
        assert json.loads(pins.read_text())['actual']==actual
    else:
        pins.write_text(json.dumps(dict(originalManifest=bool(original),actual=actual),indent=2))
    change={}
    ids={}
    members={}
    counts={}
    for city,key in [('Kitchener','3602062153'),('Waterloo','3602062154')]:
        old={}
        for e in elements(raw/('old-'+key+'.json')):
            k=e['type']+'/'+str(e['id'])
            assert k not in old
            old[k]=e['tags']
        current=set()
        for e in elements(raw/(key+'.json')):
            k=e['type']+'/'+str(e['id'])
            assert k not in current
            current.add(k)
            ids[k]=e['version']
            if e['type']=='relation' and e['tags'].get('type')=='multipolygon':
                members[k]=[(m['type']+'/'+str(m['ref']),m['role']) for m in e['members']]
            before=old.get(k,{})
            if k not in old or any(e['tags'].get(t)!=before.get(t) for t in ('building','building:part')):
                change[k]=dict(city=city,before=before,after=e['tags'],version=e['version'])
        for k in old.keys()-current:
            change[k]=dict(city=city,before=old[k],after=None)
        counts[city]=dict(before=len(old),after=len(current))
    missing={int(k.split('/')[1]) for k,v in change.items() if not v['after'] and k.startswith('way/') and k not in ids}
    if missing:
        stream=osm.FileProcessor(raw/'ontario.osm.pbf',osm.osm.WAY).with_filter(osm.filter.IdFilter(sorted(missing)))
        for way in stream:
            if way.id in missing:
                change['way/'+str(way.id)]['pbf']=dict(version=way.version,date=str(way.timestamp),tags=dict(way.tags))
        for rel in osm.FileProcessor(raw/'ontario.osm.pbf',osm.osm.RELATION):
            for m in rel.members:
                if m.type=='w' and m.ref in missing:
                    change['way/'+str(m.ref)].setdefault('memberships',[]).append([rel.id,rel.version,m.role])
    duplicates={k:[(i,r) for i,r in ms if i in ids] for k,ms in members.items()}
    duplicates={k:v for k,v in duplicates.items() if v}
    # A tagged inner ring can be a real structure in a courtyard. Absorb only
    # a sole declared outer that exactly reproduces the relation's exterior.
    from shapely.geometry import shape,Polygon
    wanted=set(duplicates)|{k for links in duplicates.values() for k,role in links if role=='outer'}
    rawRows={}
    with (raw/'ontario.ndjson').open() as stream:
        for row in map(json.loads,stream):
            if row['id'] in wanted:
                rawRows[row['id']]=row
    absorbed={}
    for rel,links in duplicates.items():
        outer=[k for k,role in members[rel] if role=='outer']
        if len(outer)!=1 or outer[0] not in rawRows:
            continue
        key=outer[0]
        r,o=rawRows[rel],rawRows[key]
        g,h=shape(r['geometry']),shape(o['geometry'])
        if (len(g.geoms)==1 and Polygon(g.geoms[0].exterior).equals(h)
                and r['version']==ids[rel] and o['version']==ids[key]
                and r['tags'].get('building')==o['tags'].get('building')):
            absorbed[key]=dict(parent=rel,version=o['version'],parentVersion=r['version'],
                reason='Single declared outer matches the complete exterior. Preserve the relation courtyard.')
    result=dict(absorbed=absorbed,counts=counts,deltas=change,relations=len(members),members=sum(map(len,members.values())),
                independentlyTaggedMembers=duplicates)
    (stage/'history.json').write_text(json.dumps(result,indent=2))
    print(counts,list(change),len(members),result['members'],len(duplicates))

if __name__=='__main__':
    audit(*map(Path,sys.argv[1:]))
