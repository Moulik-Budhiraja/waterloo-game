// Run from the worker source. Read only public fields, one sorted page at a time.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const sources={
 w:['https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Roads/FeatureServer/0','SEGMENT_ID STREET_NAME FROM_STREET TO_STREET STATUS_PHYSICAL CARTO_CLASS OWNED_BY FLOW_DIRECTION NUMBER_LANES SPEED_ZONE MEDIAN LENGTH_M'],
 k:['https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0','ROADSEGMENTID STREET FROM_STREET TO_STREET STATUS CARTO_CLASS OWNERSHIP FLOW_DIRECTION LANES SPEED_LIMIT_KM MEDIAN_TYPE SHOULDER PAVEMENT_WIDTH_M ROW_WIDTH_M REGIONAL_ROAD HIGHWAY Shape__Length']
}
function get(url,p={}){
 const raw=execFileSync('curl',['-fsSL','--max-time','35','--retry','2',url+'?'+new URLSearchParams({f:'json',...p})],{maxBuffer:2**21})
 const j=JSON.parse(raw)
 if(j.error)throw Error(JSON.stringify(j.error))
 return j
}
const result={}
for(const [city,[url,fields]] of Object.entries(sources)){
 const dir='tools/things/street-furniture-survey/'
 const files=readdirSync(dir).filter(f=>f.startsWith(city+'-roads-')&&f.endsWith('.json.gz'))
 assert.equal(files.length,1)
 const [file]=files
 const pins=JSON.parse(gunzipSync(readFileSync(dir+file))).data.flatMap(p=>p.features)
 const [key,,,,status]=fields.split(' ')
 const lookup=new Map(pins.map(f=>[f.attributes[key],f]))
 const meta=get(url),query=url+'/query',where='1=1',size=500
 const {count}=get(query,{where,returnCountOnly:true})
 const params={where,returnGeometry:false,outFields:'OBJECTID,'+fields.replaceAll(' ',','),orderByFields:'OBJECTID ASC',resultRecordCount:size}
 const values=[],digest=createHash('sha256')
 let last=-1
 while(values.length<count){
  const p=get(query,{...params,resultOffset:values.length})
  assert.ok(p.features.length)
  for(const {attributes:r} of p.features){
   assert.ok(r.OBJECTID>last)
   last=r.OBJECTID
   digest.update(JSON.stringify(r)+'\n')
   values.push(r)
  }
  if(!p.exceededTransferLimit)break
 }
 assert.equal(values.length,count)
 assert.equal(get(url).editingInfo.dataLastEditDate,meta.editingInfo.dataLastEditDate)
 const ids=new Set(values.map(r=>r[key]))
 const by=(field,rows=values)=>Object.fromEntries(Object.entries(Object.groupBy(rows,r=>String(r[field]))).map(([k,v])=>[k,v.length]))
 const len=city==='w'?'LENGTH_M':'Shape__Length'
 const sum=rows=>+rows.reduce((v,r)=>v+r[len],0).toFixed(3)
 const stats=Object.fromEntries(fields.split(' ').slice(4).filter(f=>!['PAVEMENT_WIDTH_M','ROW_WIDTH_M',len].includes(f)).map(f=>[f,by(f)]))
 const controls=city==='w'?[80996,7181,7291,268,27138,27139]:[6668,602283,22645]
 const roads=values.filter(r=>controls.includes(r[key]))
 const widths=values.map(r=>r.PAVEMENT_WIDTH_M).filter(n=>n>0)
 result[city]={url,params,edit:new Date(meta.editingInfo.dataLastEditDate),digest:digest.digest('hex'),count,unique:ids.size,pins:pins.length,uniquePins:lookup.size,
  unpinned:values.filter(r=>!lookup.has(r[key])).length,missing:pins.filter(f=>!ids.has(f.attributes[key])).length,
  lengthMetres:sum(values),byStatus:Object.fromEntries(Object.entries(Object.groupBy(values,r=>r[status])).map(([s,list])=>[s,sum(list)])),stats,
  widths:widths.length?[widths.length,Math.min(...widths),Math.max(...widths)]:null,roads}
}
const url='https://services1.arcgis.com/TJH5KDher0W13Kgo/arcgis/rest/services/Ontario_Road_Network_Composite_Service_GeoHub_View_EN/FeatureServer/5'
const params={where:"ROUTE_NUMBER = '401'",geometryType:'esriGeometryEnvelope',geometry:'-80.403,43.388,-80.4,43.390',
 inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'ROAD_NET_ELEMENT_ID,ROAD_CLASS,DIRECTION_OF_TRAFFIC_FLOW,NUMBER_OF_LANES,SPEED_LIMIT,ROUTE_NUMBER,FULL_STREET_NAME,L_STANDARD_MUNICIPALITY,R_STANDARD_MUNICIPALITY,GEOMETRY_UPDATE_DATETIME',returnGeometry:false}
const orn=get(url+'/query',params)
assert.ok(!orn.exceededTransferLimit)
result.ontario={url,edit:new Date(get(url).editingInfo.dataLastEditDate),params,roads:orn.features.map(f=>f.attributes).sort((a,b)=>a.ROAD_NET_ELEMENT_ID-b.ROAD_NET_ELEMENT_ID)}
const sections={where:'ROAD_NET_ELEMENT_ID IN (1500347720,1500317957,7144323)',outFields:'OBJECTID,ROAD_NET_ELEMENT_ID,ROAD_CLASS,DIRECTION_OF_TRAFFIC_FLOW,NUMBER_OF_LANES,SPEED_LIMIT,ROUTE_NUMBER,FULL_STREET_NAME,GEOMETRY_UPDATE_DATETIME',outSR:4326,returnGeometry:true}
const sample=get(url+'/query',sections)
assert.ok(!sample.exceededTransferLimit)
result.highways={url,params:sections,parts:sample.features.map(({attributes,geometry})=>{
 const path=geometry.paths[0]
 return {attributes,first:path[0],last:path.at(-1)}
}).sort((a,b)=>a.attributes.OBJECTID-b.attributes.OBJECTID)}
console.log(JSON.stringify(result,null,2))
