// Public inventories only. Run from source with Node 24 and redirect stdout outside source.
// Keep measurements and a few regression controls. Do not save contributor details.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import proj4 from 'proj4'
import {point} from '../../../elevation.mjs'
import {CENTER,insideWorld,distSq} from '../../../../src/geo.ts'

const grid=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const game=p=>point(...grid.forward(p))
const fix=n=>+n.toFixed(6)
const lengths=paths=>paths.reduce((s,p)=>s+p.slice(1).reduce((v,[x,y],i)=>v+Math.hypot(x-p[i][0],y-p[i][1]),0),0)
const tally=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,g])=>[k,g.length]))
const hash=rows=>createHash('sha256').update(rows.map(r=>JSON.stringify(r)+'\n').join('')).digest('hex')
function fetchJSON(url,params){
 const response=execFileSync('curl',['-fsSG','--max-time','38','--retry','1','-A',
  'WaterlooWalkCrosswalkSurvey/1.0 (https://world.moulik.dev)',url,
  ...Object.entries(params).flatMap(([k,v])=>['--data-urlencode',k+'='+v])],{maxBuffer:4*1024*1024})
 const j=JSON.parse(response)
 assert.ok(!j.error&&!j.remark,JSON.stringify(j.error??j.remark))
 return j
}

const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Crosswalks/FeatureServer/1'
const stamp=()=>fetchJSON(url,{f:'json'}).editingInfo.dataLastEditDate
const count=()=>fetchJSON(url+'/query',{f:'json',where:'1=1',returnCountOnly:true}).count
const edit=stamp(),n=count(),rows=[]
const query={f:'json',where:'1=1',outFields:'OBJECTID,ACTIVETRANSPORTID,STATUS,SUBCATEGORY,FEATURE_TYPE,ROADSEGMENTID,STREET,SURFACE_MATERIAL,INSTALLATION_YEAR,OWNERSHIP,SOURCE,SOURCE_DATE',
 outSR:26917,returnGeometry:true,orderByFields:'OBJECTID ASC',resultRecordCount:400}
let last=-1,nearest=Infinity,nearestId
while(rows.length<n){
 const page=fetchJSON(url+'/query',{...query,resultOffset:rows.length})
 assert.equal(page.spatialReference.wkid,26917)
 assert.ok(page.features.length>0&&page.features.length<=400)
 for(const f of page.features){
  const {attributes:a,geometry:{paths}}=f
  assert.ok(a.OBJECTID>last&&paths.length)
  last=a.OBJECTID
  for(const p of paths){
   assert.ok(p.length>=2&&p.flat().every(Number.isFinite))
   const points=p.map(game)
   for(let i=1;i<p.length;i++){
    const d=Math.sqrt(distSq(...CENTER,points[i-1],points[i]))
    if(d<nearest){nearest=d;nearestId=a.ACTIVETRANSPORTID}
   }
  }
  rows.push(f)
 }
 if(!page.exceededTransferLimit)break
 assert.ok(rows.length<n)
}
assert.equal(rows.length,n)
assert.equal(count(),n)
assert.equal(stamp(),edit)
const attrs=rows.map(f=>f.attributes)
const kit={url,editUTC:new Date(edit),query,n,sha256:hash(rows),distinct:new Set(attrs.map(a=>a.ACTIVETRANSPORTID)).size,
 nearest:fix(nearest),nearestId,insideByVertex:rows.filter(f=>f.geometry.paths.flat().some(p=>insideWorld(...game(p)))).length,
 multipart:rows.filter(f=>f.geometry.paths.length>1).length,
 lengths:Object.fromEntries(Object.entries(Object.groupBy(rows,f=>f.attributes.SUBCATEGORY)).map(([k,g])=>[k,fix(lengths(g.flatMap(f=>f.geometry.paths)))])),
 groups:Object.fromEntries(['SUBCATEGORY','FEATURE_TYPE','SURFACE_MATERIAL','OWNERSHIP','STATUS','SOURCE'].map(k=>[k,tally(attrs,a=>a[k])])),
 controls:rows.filter(f=>[308882,402345,305641,387899,422992,337384,393420,390010,400102,307747,400103].includes(f.attributes.ACTIVETRANSPORTID))
 .map(({attributes:a,geometry:{paths}})=>({...a,paths,metres:fix(lengths(paths)),game:paths.map(p=>p.map(game))}))}

const markingsUrl=url.replace('Crosswalks/FeatureServer/1','Traffic_Markings/FeatureServer/0')
const params={geometry:'542950,4810514,543016,4810580',inSR:26917,outSR:26917,
 geometryType:'esriGeometryEnvelope',where:'1=1',outFields:'TRAFFICMARKINGID,CATEGORY,SUBCATEGORY,SOURCE,SOURCE_DATE',f:'json'}
const marks=fetchJSON(markingsUrl+'/query',params)
assert.ok(!marks.exceededTransferLimit)
kit.east={markingsUrl,params,n:marks.features.length,
 editUTC:new Date(fetchJSON(markingsUrl,{f:'json'}).editingInfo.dataLastEditDate),
 yields:marks.features.filter(f=>f.attributes.CATEGORY==='YIELD LINE').map(({attributes:a,geometry:{paths}})=>({...a,paths,metres:fix(lengths(paths))}))}

const endpoint='https://overpass.openstreetmap.fr/api/interpreter'
const data='[out:json][timeout:25];area(3602062154)->.w;node[highway=crossing](area.w);out meta qt;'
const raw=fetchJSON(endpoint,{data})
const nodes=raw.elements.map(({id,type,lon,lat,version,timestamp,tags})=>{
 assert.ok(type==='node'&&tags.highway==='crossing'&&Number.isFinite(lon)&&Number.isFinite(lat))
 return {id,lon,lat,version,timestamp,tags,p:point(lon,lat)}
}).sort((a,b)=>a.id-b.id)
assert.ok(nodes.length&&new Set(nodes.map(n=>n.id)).size===nodes.length)
const areas={Phillip:[464,-227,25],Westmount:[46,640,35],Service:[474,704,15],Willis:[1552.92,752.2,5],Ring:[174,118,32]}
const osm={endpoint,data,...raw.osm3s,n:nodes.length,sha256:hash(nodes),inside:nodes.filter(r=>insideWorld(...r.p)).length,
 groups:Object.fromEntries(['crossing','crossing:markings','crossing:signals','tactile_paving','button_operated'].map(k=>[k,tally(nodes,r=>r.tags[k]??'absent')])),
 controls:Object.fromEntries(Object.entries(areas).map(([k,[x,z,r]])=>[k,nodes.filter(({p})=>Math.hypot(p[0]-x,p[1]-z)<=r)]))}
// Rough visual picks in Waterloo spring 2026 exports. Top left pixel edge, 0.10 m per pixel.
const picks=[['Willis',538566,4812410,350,420,6091347617],['Service',537493,4812440,296,298,8195956596],
 ['Westmount',537034.5,4812532,349,718,1613888826],['Westmount',537034.5,4812532,682,874,1821041636],
 ['Westmount',537034.5,4812532,821,554,1821041635]].map(([site,e,n,u,v,id])=>{
 const a=game([e+u/10,n-v/10]),b=nodes.find(r=>r.id===id)?.p
 return {site,e,n,u,v,id,a,b,delta:b&&fix(Math.hypot(a[0]-b[0],a[1]-b[1])),inside:insideWorld(...a)}
})
console.log(JSON.stringify({kit,osm,picks},null,2))
