"""Independently check comparable provenance and reconcile field populations."""
import json,sys
from collections import Counter
from pathlib import Path
from ledger import rows,fields
from statistics import median_low

def audit(stage):
    # Do not materialise the (much larger) full field evidence table.
    eligible={}
    groups={}
    for g in rows(stage/'groups.ndjson.gz'):
        if len(g['members'])>1:
            for k in g['members']:
                groups[k]=g['review']
    for row in rows(stage/'review.ndjson.gz'):
        if 'review' in row:
            continue
        k=row['key']
        for f in fields:
            b=row['basis'][f]
            if b['confidence']!='inferred':
                eligible.setdefault(k,{})[f]=row[f]
    tables=json.loads((stage/'frequencies.json').read_text())
    population=Counter()
    stats=Counter()
    rank=['through-1960','1961-1980','1981-1990','1991-2000','2001-2005','2006-2010','2011-2015','2016-2021','2022-onward']
    for row in rows(stage/'review.ndjson.gz'):
        if 'review' in row:
            continue
        k=row['key']
        if k.startswith(('way/','relation/')):
            population['osm']+=1
        else:
            population['municipal']+=1
        for f in fields:
            b=row['basis'][f]
            if 'donors' not in b:
                continue
            if b.get('tier')=='analogue':
                assert f in ('roof','cladding') and len(b['donors'])==1
                assert b['donors'][0] in {'building-classification/footprints/campus-'+x for x in ('219960315','466403500','133952430')}
                stats['analogue fields']+=1
                continue
            assert b['confidence']=='inferred' and len(set(b['donors']))==len(b['donors'])
            values=[]
            for d in b['donors']:
                assert k!=d and d not in row['aliases'] and (k not in groups or groups[k]!=groups.get(d))
                assert f in eligible.get(d,{}),(k,f,d)
                values.append(eligible[d][f])
                stats['links']+=1
            if f in ('unitCount','storeys'):
                assert row[f]==median_low(values)
            elif f=='era':
                assert rank.index(row[f])==median_low([rank.index(v) for v in values])
            else:
                assert values.count(row[f])==max(map(values.count,values))
            stats['comparable fields']+=1
    for family,n in population.items():
        assert sum(g['estimated'] for k,g in tables['counts'].items() if k.startswith(family+'/'))==n
    result=dict(eligible=len(eligible),population=population,checks=stats)
    print(result)
    (stage/'provenance.json').write_text(json.dumps(result,indent=2))

if __name__=='__main__':
    audit(Path(sys.argv[1]))
