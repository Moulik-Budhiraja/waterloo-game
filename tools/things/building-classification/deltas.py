"""Compare the dated area queries with the independent provincial polygon clip."""
import json,sys
from collections import Counter
from pathlib import Path
from overpass_rows import elements
raw,stage=map(Path,sys.argv[1:])
groups={}
wanted=set(json.loads((stage/'delta.json').read_text())['areaOnly'])
polygon={}
counts=Counter()
with (raw/'ontario.ndjson').open() as stream:
    for line in stream:
        row=json.loads(line)
        polygon[row['id']]=(row['tags'].get('building'),row['cities'],row['version'])
        if len(row['cities'])>1:
            counts['crossings']+=1
changes=[]
for city,key in [('Waterloo','3602062154'),('Kitchener','3602062153')]:
    for e in elements(raw/(key+'.json')):
        k=e['type']+'/'+str(e['id'])
        if k in wanted:
            assert e['tags']['type']=='building'
            members=[(m['type']+'/'+str(m['ref']),m['role']) for m in e['members']]
            groups[k]=dict(tags=e['tags'],members=members,unselected=[p for p in members if p[0] not in polygon])
            continue
        tag,cities,version=polygon[k]
        old=e['tags'].get('building')
        if old!=tag or city not in cities:
            changes.append([city,k,old,e['version'],tag,version,cities])
assert set(groups)==wanted
print('Groups',[(k,len(v['members']),len(v['unselected'])) for k,v in groups.items()])
print('Changes',changes[:12])
print('Totals',len(changes),counts)
(stage/'source-delta.json').write_text(json.dumps(dict(groups=groups,changes=changes,counts=counts),indent=2))
