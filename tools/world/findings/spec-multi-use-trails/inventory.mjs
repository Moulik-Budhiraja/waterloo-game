// Read-only city census. Run from source with Node 24 and curl.
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const get=url=>JSON.parse(execFileSync('curl',['-fsSL','--max-time','90',url],{maxBuffer:32*1024*1024}))
const read=file=>JSON.parse(readFileSync(file))
const sources=[
 ['Waterloo','https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Trails_and_Pathways/FeatureServer/0','LENGTH_M','ASSET_ID',['LIFECYCLESTATUS','PATH_TYPE','SURFACE','BLVD_TYPE']],
 ['Kitchener','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Trails/FeatureServer/0','Shape__Length','GlobalID',['STATUS','SUBCATEGORY','FEATURE_TYPE','SURFACE_MATERIAL','GRADE','WIDTH_M']]
]
const original={}
for(const [city,url,length,id,fields] of sources){
 const meta=get(url+'?f=json')
 const {count}=get(url+'/query?where=1%3D1&returnCountOnly=true&f=json')
 const rows=[]
 let last=-1
 for(;;){
  const page=get(url+'/query?where=1%3D1&outFields=*&outSR=4326&f=geojson'+(rows.length?'&resultOffset='+rows.length:''))
  assert.ok(page.features.length)
  for(const {geometry:g,properties:p} of page.features){
   assert.ok(p.OBJECTID>last&&p[id]&&p[length]>0)
   last=p.OBJECTID
   assert.ok(['LineString','MultiLineString'].includes(g.type))
   rows.push({...p,parts:g.type==='LineString'?1:g.coordinates.length})
  }
  if(!page.properties?.exceededTransferLimit)break
 }
 assert.equal(rows.length,count)
 assert.equal(new Set(rows.map(r=>r[id])).size,count)
 original[city]=new Set(rows.map(r=>r.ASSET_ID??r.ACTIVETRANSPORTID))
 const sum=list=>+list.reduce((a,r)=>a+r[length],0).toFixed(3)
 console.log(city,new Date(meta.editingInfo.dataLastEditDate).toISOString(),{count,metres:sum(rows),multi:rows.filter(r=>r.parts>1).length,parts:rows.reduce((a,r)=>a+r.parts,0)})
 for(const field of fields){
  const bins=Object.groupBy(rows,r=>r[field])
  console.log(field,JSON.stringify(Object.fromEntries(Object.entries(bins).map(([k,v])=>[k,[v.length,sum(v)]]))))
 }
}
const map=read('public/assets/campus.json')
console.log(map.date,map.tiles.length)
for(const type of ['foot','bike'])console.log(type,map.streets.filter(r=>r.type===type).length)
for(const r of map.streets)if(r.p.some(([x,z])=>x===671.68&&z===201.2||Math.hypot(x-842.113,z-339.613)<.005||Math.hypot(x-846.278,z-336.153)<.005))console.log(r.name,r.type,r.w,r.surface,r.p[0])
const dir='design/wishlist/'
const ids=readdirSync(dir).filter(f=>f.endsWith('.json')).flatMap(f=>read(dir+f)).filter(r=>r.deps.includes('multi-use-trails')).map(r=>r.id)
console.log(ids.length,ids.sort())

for(const [city,url,where,key,length,fields] of [
 ['Waterloo','https://gis.waterloo.ca/maps/rest/services/Public/Public_WinterSidewalkClearing/MapServer/0',"PATH_TYPE <> 'Sidewalk'",'ASSET_ID','SHAPE.LEN',['PATH_TYPE','COMPOSITION','BLVD_TYPE','WIDTH_M']],
 ['Kitchener','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Active_Transportation/FeatureServer/0',"CATEGORY='PATHWAYS'",'ACTIVETRANSPORTID','Shape__Length',['SUBCATEGORY','SURFACE_MATERIAL','FEATURE_TYPE','SLOPE_GRADIENT_SOURCE','SLOPE_GRADIENT_MAX','WIDTH_M']]
]){
 const life=city==='Waterloo'?'LIFECYCLESTATUS':'STATUS'
 const query=q=>get(url+'/query?'+new URLSearchParams({f:'json',where,...q}))
 const n=query({returnCountOnly:true}).count
 const rows=[]
 while(rows.length<n){
  const page=query({outFields:['OBJECTID',life,key,length,'UPDATE_DATE',...fields].join(','),orderByFields:'OBJECTID ASC',returnGeometry:false,resultOffset:rows.length,resultRecordCount:1000})
  if(!page.features?.length)throw Error(JSON.stringify(page.error))
  rows.push(...page.features.map(f=>f.attributes))
 }
 assert.equal(n,rows.length)
 assert.equal(n,query({returnCountOnly:true}).count)
 assert.equal(n,new Set(rows.map(r=>r.OBJECTID)).size)
 const live=rows.filter(r=>r[life].toUpperCase()==='ACTIVE')
 const curr=new Set(live.map(r=>r[key]))
 const sum=list=>[list.length,+list.reduce((a,r)=>a+r[length],0).toFixed(3)]
 console.log(city,'new',n,new Date(Math.max(...live.map(r=>r.UPDATE_DATE))),sum(live),curr.size,'overlap',curr.intersection(original[city]).size,'old-only',original[city].difference(curr).size,'new-only',curr.difference(original[city]).size)
 for(const field of [life,...fields]){
  const bins=Object.groupBy(field===life?rows:live,r=>r[field])
  console.log(field,Object.keys(bins).length>24?{missing:bins.null?.length,zero:bins['0']?.length,three:bins['3']?.length}:JSON.stringify(Object.fromEntries(Object.entries(bins).map(([k,v])=>[k,sum(v)]))))
 }
 const groups=Object.groupBy(live,r=>r[key])
 console.log(live.filter(r=>[10142441,10137408,10318011,10302334,307923].includes(r[key])||groups[r[key]].length>1||r.FEATURE_TYPE==='NA (VIRTUAL LINK)'))
}
