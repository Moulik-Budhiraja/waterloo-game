// From source with Node 24. Only --live contacts the two City services.
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {data,plan} from '../../../../tests/world.mjs'
import {inventory} from '../../../../src/things/storefront-kit/coverage.ts'
import {assemble} from '../../../../src/things/storefront-kit/families.ts'
import {insideWorld,local} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const dir='public/assets/things/building-classification/placements/footprints/'
const all=readdirSync(dir).filter(f=>/^-?\d+_-?\d+_[a-f0-9]+\.json$/.test(f))
 .flatMap(f=>parse(readFileSync(dir+f)).rows)
const ids=new Map()
for(const row of all){
 if(ids.has(row.id))assert.deepEqual(ids.get(row.id),row)
 ids.set(row.id,row)
}
const rows=[...ids.values()]
const counts=a=>Object.fromEntries(Object.entries(Object.groupBy(a,x=>x)).sort().map(([k,v])=>[k,v.length]))
const extent=p=>[0,1].map(i=>[Math.min(...p.map(a=>a[i])),Math.max(...p.map(a=>a[i]))])
const boxes=data.blocks.map(b=>extent(b.p))
const overlaps=a=>boxes.filter(b=>a.every(([lo,hi],i)=>lo<=b[i][1]&&hi>=b[i][0])).length
console.log(data.date,data.blocks.length,extent(data.blocks.flatMap(b=>b.p)))
console.log(all.length,rows.length,counts(rows.map(r=>r.city)),counts(rows.map(r=>r.attributes.era)),
 counts(rows.map(r=>r.attributes.basis.era.confidence)))
const retail=rows.filter(({attributes:a})=>a.type==='retail'&&a.storeys>=2&&a.storeys<=4&&a.cladding==='brick')
console.log('brick retail screen',retail.length,counts(retail.map(r=>r.attributes.basis.era.confidence)))
const spans=inventory(plan.layouts)
const per=new Map(spans.map(r=>[r.building,r.family]))
console.log('shops',per.size,counts([...per.values()]),'spans',spans.length,counts(spans.map(r=>r.disposition)))
console.log('street shop levels',counts(data.blocks.filter(b=>per.get(b.id)==='main-street').map(b=>b.levels)))
console.log('control',spans.filter(r=>r.building===2100280106).map(r=>[r.edge,r.width,r.opening,r.disposition]))
console.log('stock',assemble({family:'street'}).banks,load().filter(r=>r.deps.includes('main-street-commercial-blocks')).map(r=>r.id))
const street=[[150152312,2],[724649584,2],[150152322,3],[150152307,2],[150152310,1],[150152670,1]]
for(const [id,edge] of street){
 const l=plan.layouts.find(l=>l.b.id===id),a=ids.get('building-classification/footprints/campus-'+id).attributes
 const e=l.edges[edge]
 console.log(id,l.b.base,l.b.h,l.b.levels,e.length,l.doors.length,a.style,a.storeys,a.basis.era.confidence,insideWorld(...local(e.x,e.z,e.yaw,0,1.5)))
}
const run=street.slice(0,4).map(([id,i])=>plan.layouts.find(l=>l.b.id===id).edges[i])
console.log('contiguous',run.slice(1).map((e,i)=>Math.hypot(e.a[0]-run[i].b[0],e.a[1]-run[i].b[1])),run.reduce((sum,e)=>sum+e.length,0))
const heritage=[0,1,2].flatMap(i=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+i+'.json')))
for(const r of heritage.filter(r=>[542,557,1655,1656].includes(r.id)))
 console.log('heritage',r.id,r.aliases,r.buildings,r.raw.YEAR_BUILT,r.raw.CATEGORY)
console.log('parent',data.blocks.filter(b=>b.city?.retail?.includes(2100280106)).map(b=>[b.id,b.levels]))
if(process.argv.includes('--live'))survey()
function survey(){
 function query(layer,args){
  const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'+layer+'/FeatureServer/0/query?'+new URLSearchParams({f:'json',outSR:4326,...args})
  const result=JSON.parse(execFileSync('curl',['-fsSL','--max-time','40',url],{maxBuffer:10000000}))
  if(result.error||result.exceededTransferLimit)throw Error(JSON.stringify(result.error||'truncated'))
  return result.features
 }
 const addr=query('Addresses',{where:"STREET='KING ST W' AND CIVIC_NO>=83 AND CIVIC_NO<=165",outFields:'STREET,CIVIC_NO',returnGeometry:true})
 const buildings=query('Building_Outlines',{geometry:'-80.4956,43.448,-80.487,43.453',geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'BUILDINGID,STATUS,CATEGORY,SUBCATEGORY,STORIES,YEAR_BUILT,SOURCE_DATE,UPDATE_DATE',returnGeometry:true})
 function inside({x,y},ring){
  let hit=false
  for(let i=1;i<ring.length;i++){
   const [a,b]=ring[i-1],[c,d]=ring[i]
   if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))hit=!hit
  }
  return hit
 }
 const sample=[]
 for(const {attributes:a,geometry:{rings}} of buildings){
  const nos=[...new Set(addr.filter(p=>p.attributes.CIVIC_NO%2&&rings.filter(r=>inside(p.geometry,r)).length%2).map(p=>p.attributes.CIVIC_NO))].sort((a,b)=>a-b)
  if(!nos.length||a.STATUS!=='ACTIVE')continue
  const p=rings[0].map(v=>point(...v))
  sample.push({nos:nos.join('/'),id:a.BUILDINGID,type:a.SUBCATEGORY,n:a.STORIES,year:a.YEAR_BUILT,
   update:new Date(a.UPDATE_DATE).toISOString().slice(0,10),overlap:overlaps(extent(rings.flat().map(v=>point(...v)))),p})
 }
 sample.sort((a,b)=>parseInt(a.nos)-parseInt(b.nos))
 console.log('addresses, outlines, joined',addr.length,buildings.length,sample.length)
 console.table(sample.map(({p,...r})=>r))
 // The King edges face northeast. Select manually inspected endpoints by coordinates,
 // independent of ring start and winding. Stop on geometry drift.
 const chain=[[4149.45,2185.60],[4144.08,2182.87],[4144.06,2182.86],[4135.26,2178.39],
  [4135.26,2178.39],[4131.23,2176.33],[4131.23,2176.33],[4122.59,2171.96]]
 const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
 for(let j=0;j<4;j++){
  const {p,id}=sample[j],a=chain[2*j],b=chain[2*j+1]
  assert(p.some((v,i)=>i&&(!distance(v,a)&&!distance(p[i-1],b)||!distance(v,b)&&!distance(p[i-1],a))))
  console.log(id,'front, next seam (m)',distance(a,b),j<3?distance(b,chain[2*j+2]):null)
 }
}
