import urllib.request, urllib.parse, json, hashlib, gzip, pathlib, concurrent.futures
here=pathlib.Path(__file__).resolve().parent
root='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
def fetch(name,box=None):
    params=dict(where='1=1')
    if box:
        x,y=zip(*box['geometry']['coordinates'][0])
        params.update(geometryType='esriGeometryEnvelope',inSR=4326,spatialRel='esriSpatialRelIntersects',geometry=','.join(map(str,[min(x),min(y),max(x),max(y)])))
    key=name+(str(box['id']) if box else '')
    pages=[]
    def read(**kw):
        url=root+name+'/FeatureServer/0/query?'+urllib.parse.urlencode(dict(params,**kw))
        raw=urllib.request.urlopen(url,timeout=75).read()
        obj=json.loads(raw)
        if 'error' in obj: raise ValueError(obj)
        (here/(key+'-'+str(len(pages))+'.gz')).write_bytes(gzip.compress(raw,mtime=0))
        pages.append(dict(url=url,sha256=hashlib.sha256(raw).hexdigest()))
        return obj
    count=read(returnCountOnly='true',f='json')['count']
    rows=[]
    while len(rows)<count:
        batch=read(outFields='*',outSR=4326,orderByFields='OBJECTID',f='geojson',where='OBJECTID>'+str(rows[-1]['id'] if rows else 0))['features']
        assert batch
        rows.extend(batch)
    ids=[r['properties']['OBJECTID'] for r in rows]
    assert ids==sorted(set(ids)) and len(ids)==count
    (here/(key+'.json')).write_text(json.dumps(dict(layer=name,retrieved='2026-12-19',license='See sources.json for City terms' if name!='Addresses' else 'Open Data tag, licence field empty',count=count,ids=ids,pages=pages)))
    print(key,count,flush=True)
    return rows
with concurrent.futures.ThreadPoolExecutor(5) as pool:
    p=pool.submit(fetch,'Heritage_Properties')
    b=[pool.submit(fetch,name,d) for d in fetch('Heritage_District') for name in ['Building_Outlines','Addresses']]
    for f in [p]+b:f.result()
