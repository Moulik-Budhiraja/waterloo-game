// Node 24, from source. Independent inventories overlap. --live reads public services.
import {globSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {hash} from '../../../things/placement-data/records.mjs'
import {inRing,insideWorld,local} from '../../../../src/geo.ts'
import {homeEntries,homes} from '../../../../src/city-homes.ts'
import {data,plan,phys} from '../../../../tests/world.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const root='public/assets/things/building-classification/placements/footprints/'
const manifest=JSON.parse(readFileSync(root+'manifest.json'))
const byId=new Map()
for(const cell of manifest.cells){
 const bytes=readFileSync(root+cell.file)
 assert.equal(hash(bytes),cell.digest)
 for(const row of parse(bytes).rows)byId.set(row.id,row)
}
const rows=[...byId.values()],sheds=rows.filter(r=>r.attributes.type==='shed')
const by=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).sort().map(([k,v])=>[k,v.length]))
const block=new Map(data.blocks.map(b=>[b.id,b]))
console.log(data.date,block.size,manifest.revision,manifest.cells.length,rows.length)
console.log('consumers',load().filter(i=>i.deps.includes('garden-sheds-and-outbuildings')).map(i=>i.id))
console.log('candidates',by(rows.filter(r=>['shed','garage','carport'].includes(r.attributes.type)),r=>r.city+'/'+r.attributes.type))
for(const field of ['type','cladding','roof'])console.log(field,by(sheds,r=>r.attributes[field]+'/'+r.attributes.basis[field].confidence))
console.log('kind/style',by(sheds,({attributes:{legacy}})=>{const b=block.get(legacy);return b?.kind+'/'+b?.city?.style}))
console.log('raw',by(data.blocks.filter(b=>['shed','garage','garages','carport'].includes(b.kind)),b=>b.kind))
const shedIds=new Set(sheds.map(r=>r.attributes.legacy))
const layouts=plan.layouts.filter(l=>shedIds.has(l.b.id)&&insideWorld(...l.origin))
const competing=layouts.filter(({b,edges})=>b.city&&homes.has(b.city.style)&&!b.lifted&&edges.some(e=>homeEntries(b,e).some(d=>d.garage)))
console.log('insideWorld origins',layouts.length,'garage proposal conflicts',competing.length,competing.map(l=>l.b.id).sort((a,b)=>a-b))
const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
function pin(label,p,crs){
 const m=project(p,crs).map(x=>x/100)
 console.log(label,m,'inside',data.blocks.filter(b=>inRing(...m,b.p)&&!b.holes?.some(h=>inRing(...m,h))).map(b=>b.id))
}
for(const id of [1180362760,1055860422,799387251,1174907846]){
 const b=block.get(id),l=plan.layouts.find(l=>l.b.id===id)
 const doors=l.edges.flatMap(e=>homeEntries(b,e).map(d=>[local(e.x,e.z,e.yaw,d.x,0),d.w,d.garage]))
 for(const [[x,z]] of doors)console.log('threshold',id,phys.blocked(x,plan.terrain.at(x,z)+.01,z,.30,1.74))
 console.log(id,b.p,b.base,b.h,b.levels,b.city.form,sheds.find(r=>r.attributes.legacy===id)?.attributes.area,'plan doors',l.doors.length,doors)
 for(const s of data.streets.filter(s=>['approach','driveway'].includes(s.type)&&doors.some(([p])=>dist(s.p[0],p)<.03))){
  console.log(s.type,s.w,s.p,dist(...s.p),s.p.map(q=>plan.terrain.at(...q)))
 }
}
if(process.argv.includes('--callers')){
 const patterns={drawing:/\b(homeEntries|homeFacade|citySkin|cityOutline|CitySkyline|pitchedRoof|Architecture|Aerial)\b/,
  contact:/\b(viewCast|cameraLimit|replaceWorld|homeDoors|movingDoors|registerGate|clearSpans)\b|\.(walls|headers|parcels)\b/,
  survey:/\b(cityAccess|gradeCity|1180362760|1055860422|799387251)\b|city-(homes|driveways|access|profiles|landmarks|map)/}
 const files=globSync('{src,tests,tools}/**/*.{mjs,js,ts,py}').sort()
 for(const file of files){
  const s=readFileSync(file,'utf8')
  const hits=Object.keys(patterns).filter(k=>patterns[k].test(s))
  if(hits.length)console.log(file,hits.join(','))
 }
}
if(process.argv.includes('--live')){
 const get=(url,args)=>JSON.parse(execFileSync('curl',['-fsSG','--max-time','80',url,...Object.entries(args).flatMap(([k,v])=>['--data-urlencode',k+'='+v])],{maxBuffer:8000000}))
 const areas=['3602062154','3602062153']
 const query='[out:json][timeout:55];'+areas.map(a=>'area('+a+')->.city;'+['shed','carport','garage'].map(t=>'nwr[building='+t+'](area.city);out count;out ids;').join('')).join('')+
  'way(id:1180362760,1055860422,799387251,799387250,799387272,760442263,924519144);out meta center;'
 const osm=get('https://overpass.openstreetmap.fr/api/interpreter',{data:query})
 assert(!osm.remark)
 console.log('OSM contributors ODbL',osm.osm3s)
 const groups=[]
 for(const e of osm.elements){
  if(e.type==='count')groups.push({counts:e.tags,ids:[]})
  else if(e.center)pin([e.id,e.timestamp,e.tags.building], [e.center.lon,e.center.lat],'EPSG:4326')
  else if(e.type==='way')groups.at(-1).ids.push(e.id)
 }
 assert.equal(groups.length,6)
 for(const [index,{counts,ids}] of groups.entries()){
  console.log(areas[Math.floor(index/3)],['shed','carport','garage'][index%3],'matching shed origins in bounds',layouts.filter(l=>ids.includes(l.b.id)).length)
  assert.equal(+counts.ways,ids.length)
  console.log(counts,'numeric block matches',ids.filter(k=>block.has(k)).length,'classified shed matches',sheds.filter(r=>ids.includes(r.attributes.legacy)).length)
 }
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 console.log('Kitchener edit',new Date(get(k,{f:'json'}).editingInfo.dataLastEditDate))
 const queryK=opts=>{
  const x=get(k+'/query',{f:'json',...opts})
  assert(!x.error&&!x.exceededTransferLimit)
  return x.features
 }
 const totals=queryK({where:"STATUS='ACTIVE'",returnGeometry:'false',groupByFieldsForStatistics:'SUBCATEGORY',
  outStatistics:JSON.stringify([{statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'cnt'}])})
 console.log(totals.map(f=>f.attributes).filter(t=>['SHED','GARAGE','ADU'].includes(t.SUBCATEGORY)))
 const [{attributes,geometry}]=queryK({where:'BUILDINGID=2163733',outFields:'BUILDINGID,SUBCATEGORY,MAIN_PROPERTYUNITID,STATUS,SOURCE_DATE',returnGeometry:'true',outSR:26917})
 const p=geometry.rings[0]
 console.log(attributes,new Date(attributes.SOURCE_DATE),p.slice(1).map((q,i)=>dist(p[i],q)))
 pin('Kitchener first corner',p[0],'EPSG:26917')
}
