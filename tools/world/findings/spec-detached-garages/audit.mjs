// Node 24 from source. --live refreshes public totals and address joins.
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {load} from '../../wishlist.mjs'
import {plan,data,ground,phys} from '../../../../tests/world.mjs'
import {insideWorld,local,inRing} from '../../../../src/geo.ts'
import {homeEntries,homes} from '../../../../src/city-homes.ts'
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import proj4 from 'proj4'
const rows=[...readBuildings('.',true).rows()]
const byId=new Map(rows.map(r=>[r.attributes.legacy,r]))
const count=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
const garages=rows.filter(r=>r.attributes.type==='garage')
const sites=plan.layouts.flatMap(({b,origin,edges,doors})=>{
 if(!b.city||!homes.has(b.city.style)||b.lifted)return []
 const openings=edges.flatMap(e=>homeEntries(b,e).filter(d=>d.garage).map(d=>{
  const at=m=>local(e.x,e.z,e.yaw,d.x,m),[x,z]=at(0),[u,v]=at(4)
  const y=ground.at(x,z),yaw=Math.atan2(u-x,v-z)
  const paths=data.streets.filter(s=>s.type==='approach'&&Math.hypot(s.p[0][0]-x,s.p[0][1]-z)<.01)
  return {x,z,y,yaw,w:d.w,blocked:phys.blocked(x,y+.28,z,.24),u,v,paths}
 }))
 const a=byId.get(b.id)?.attributes
 return [{id:b.id,kind:b.kind,type:a?.type,confidence:a?.basis.type.confidence,inside:insideWorld(...origin),style:b.city.style,openings,panels:doors.length}]
})
const active=sites.filter(r=>r.inside&&r.openings.length)
const cuts=active.flatMap(r=>r.openings)
console.log(data.date,data.blocks.length,rows.length,count(rows,r=>r.city),count(garages,r=>r.city+' '+r.attributes.basis.type.confidence))
console.log('consumers',load().filter(i=>i.deps.includes('detached-garages')).map(i=>i.id))
console.log('garage fields',data.blocks.filter(b=>b.city?.garage).length,'driveways',data.streets.filter(s=>s.type==='driveway').length)
console.log('playable origin with proposals',active.length,count(active,r=>r.type),count(active,r=>r.kind),count(active,r=>r.style))
console.log('proposals, >=1.72, blocked, approach',cuts.length,cuts.filter(d=>d.w>=1.72).length,cuts.filter(d=>d.blocked).length,cuts.filter(d=>d.paths.length).length)
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
for(const id of [760090112,220675428,1183834474,243698216,638265187]){
 const b=data.blocks.find(b=>b.id===id)
 const ring=b.p.map(([x,z])=>utm.forward([-80.542+x/80920,43.47-z/111110]))
 console.log(JSON.stringify({b,ring,site:sites.find(s=>s.id===id)}))
}
console.log('drive 5350',data.streets[5350])
if(process.argv.includes('--trace')){
 const groups={
  facade:/homeEntries|homeFacade|garageDoor|citySkin|city-homes|city-skin|villaEntries/,
  migration:/Architecture|CitySkyline|skyline\.update|city-skyline|\.walls\b|\.headers\b|\.panels\b|replaceWorld|wallSections/,
  survey:/garage|cityAccess|gradeThresholds|gradeCity|restore-bays|city-driveways|city-profiles/i,
  replay:/walk\.(info|arch|go|freeze|render)|\?qa|#loading|tests\/world\.mjs/
 }
 for(const dir of ['src','tools','tests']){
  for(const f of readdirSync(dir,{recursive:true}).sort()){
   if(!/\.(?:[cm]?js|ts|py|sh)$/.test(f)||/claim|secret|spec-detached-garages/i.test(f))continue
   const file=dir+'/'+f,code=readFileSync(file,'utf8')
   const tags=Object.keys(groups).filter(k=>groups[k].test(code))
   if(tags.length)console.log('trace',file,...tags)
  }
 }
}
if(process.argv.includes('--live')){
 const w='https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Addresses/FeatureServer/0'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 async function get(url,params={},sample=false){
  const r=await fetch(url+'?'+new URLSearchParams({f:'json',...params}),{signal:AbortSignal.timeout(40000)})
  const d=await r.json()
  if(!r.ok||d.error||(!sample&&d.exceededTransferLimit))throw Error(JSON.stringify(d.error??r.status))
  return d
 }
 for(const url of [w,k])console.log(url,new Date((await get(url)).editingInfo.dataLastEditDate))
 const addr=await get(w+'/query',{where:"CIVIC_ADDR IN ('105 ALBERT ST','145 ALBERT ST','165 ALBERT ST','56 DORSET ST','10 SPRING ST W','264 SHAKESPEARE DR')",outFields:'CIVIC_ADDR',outSR:26917})
 for(const {attributes,geometry:{x,y}} of addr.features){
  const p=project([x,y],'EPSG:26917').map(v=>v/100)
  console.log(attributes,x,y,p,insideWorld(...p),data.blocks.filter(b=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h))).map(b=>b.id))
 }
 const group=await get(k+'/query',{where:"STATUS='ACTIVE'",groupByFieldsForStatistics:'SUBCATEGORY',returnGeometry:false,
 outStatistics:JSON.stringify([{statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'cnt'}])})
 console.log(group.features.map(f=>f.attributes))
 const sample=await get(k+'/query',{where:"STATUS='ACTIVE' AND SUBCATEGORY='GARAGE'",outFields:'BUILDINGID,YEAR_BUILT,SOURCE_DATE',outSR:26917,orderByFields:'BUILDINGID ASC',resultRecordCount:1,returnExceededLimitFeatures:true},true)
 for(const f of sample.features){
  const ring=f.geometry.rings[0].map(p=>project(p,'EPSG:26917').map(v=>v/100))
  console.log('first Kitchener garage',f.attributes,ring,insideWorld(...ring[0]))
 }
 const a=k.replace('Building_Outlines','Addresses')
 const units=(await get(a+'/query',{where:"STATUS='ACTIVE' AND STREET='MICHAEL ST' AND CIVIC_NO=41",outFields:'PROPERTY_UNIT_ID',outSR:26917})).features
 for(const u of units){
  const id=u.attributes.PROPERTY_UNIT_ID
  const b=await get(k+'/query',{where:'MAIN_PROPERTYUNITID='+Number(id),outFields:'BUILDINGID,STATUS,SUBCATEGORY,SOURCE_DATE',outSR:26917})
  for(const f of b.features){
   const ring=f.geometry.rings[0].map(p=>project(p,'EPSG:26917').map(v=>v/100))
   console.log('Michael',id,f.attributes,ring[0],insideWorld(...ring[0]))
  }
 }
 for(const area of [3602062154,3602062153]){
  const q='[out:json][timeout:70];area('+area+')->.a;.a out tags;nwr[building~"^garages?$"](area.a);out count;out tags;'
  const d=JSON.parse(execFileSync('curl',['-fsSL','--max-time','85','-G','--data-urlencode','data='+q,'https://overpass.openstreetmap.fr/api/interpreter'],{maxBuffer:8e6}))
  const [city,total,...tags]=d.elements
  if(d.remark||+total.tags.total!==tags.length)throw Error('Incomplete Overpass response')
  const ways=new Set(tags.filter(t=>t.type==='way').map(t=>t.id))
  const matches=data.blocks.filter(b=>ways.has(b.id))
  console.log(city.tags.name,d.osm3s.timestamp_osm_base,count(tags,t=>t.type+' '+t.tags.building),
   'same ID',matches.length,'with in-bounds proposals',active.filter(s=>ways.has(s.id)).length,'single',ways.has(760090112))
 }
}
