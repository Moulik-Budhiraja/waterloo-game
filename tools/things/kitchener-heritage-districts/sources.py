"""Pin supporting documents and the actual licence for each City layer."""
import urllib.request,json,hashlib,pathlib
root=pathlib.Path(__file__).resolve().parent
def read(url):
    return urllib.request.urlopen(url,timeout=45).read()
sources={}
for name in ['Heritage_District','Heritage_Properties','Building_Outlines','Addresses']:
    service='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'+name+'/FeatureServer?f=json'
    item=json.loads(read(service))['serviceItemId']
    url='https://www.arcgis.com/sharing/rest/content/items/'+item+'?f=json'
    sources[name]=dict(url=url,licence=json.loads(read(url))['licenseInfo'],retrieved='2026-12-19')
for name,url in [('history.html','https://app2.kitchener.ca/appdocs/GISImages/GIS_Web_External/GIS_Metadata_Open_Data/Heritage_District.html'),('part-v.pdf','https://www.kitchener.ca/media/euhotcts/cor_leg_part_v_con_districts.pdf')]:
    raw=read(url)
    (root/name).write_bytes(raw)
    sources[name]=dict(url=url,sha256=hashlib.sha256(raw).hexdigest(),retrieved='2026-12-19')
(root/'sources.json').write_text(json.dumps(sources,indent=2))
