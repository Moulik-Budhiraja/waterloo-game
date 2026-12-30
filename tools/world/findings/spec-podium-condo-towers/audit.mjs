// Node 24 from source. Optional --live repeats the two municipal candidate queries.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {data,plan,phys} from '../../../../tests/world.mjs'
import {point} from '../../../elevation.mjs'
import {local,inRing,insideWorld} from '../../../../src/geo.ts'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {albertLobbies} from '../../../../src/city-albert-plan.ts'
import {passageFrame,iconColumns,iconPier} from '../../../../src/city-passages.ts'
import {load} from '../../wishlist.mjs'
const counts=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const area=p=>Math.abs(p.reduce((s,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-y*u},0))/2
const lengths=p=>p.map(([x,y],i)=>Math.hypot(x-p[(i+1)%p.length][0],y-p[(i+1)%p.length][1]))
const fixed=n=>+n.toFixed(3)
// The observed pairs have disjoint rectangular plates. Minimise both vertex-edge directions.
function gap(a,b){
 return Math.min(...a.flatMap(([x,z])=>b.map(([u,v],i)=>{
  const [s,t]=b[(i+1)%b.length],dx=s-u,dz=t-v
  const f=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-u-f*dx,z-v-f*dz)
 })))
}
const rows=[...readBuildings('.',true).rows()]
const tall=data.blocks.filter(b=>b.levels>=15)
console.log(data.date,data.blocks.length,counts(rows,r=>r.city),counts(tall,b=>b.kind),counts(tall,b=>b.city?.style))
console.log('dependents',load().filter(i=>i.deps.includes('podium-condo-towers')).map(i=>i.id))
console.log('all podiums',counts(data.blocks.filter(b=>b.city?.podium),b=>b.levels))
for(const b of tall.filter(b=>b.city?.podium)){
 const l=plan.layouts.find(l=>l.b.id===b.id),a=rows.find(r=>r.attributes.legacy===b.id)?.attributes
 console.log(b.id,a?.type,a?.storeys,a?.cladding,b.base,b.city.front,insideWorld(...b.city.front),l.doors.length,fixed(area(b.p)),b.city.podium)
 for(const p of b.city.parts) console.log('part',p.style,p.levels,p.from,p.h,fixed(area(p.p)),lengths(p.p).map(fixed))
 const shafts=b.city.parts.filter(p=>!p.style)
 if(shafts.length===2){
  const [a,c]=shafts.map(p=>p.p)
  console.log('wall spacing',b.id,fixed(Math.min(gap(a,c),gap(c,a))))
 }
 function seat(e,u,d){
  const pos=local(e.x,e.z,e.yaw,u,d),grade=plan.terrain.at(...pos)
  console.log('seat',u,d,pos.map(fixed),fixed(grade),fixed(grade-b.base))
 }
 if(b.city.style==='corner'){
  const [edge,u]=albertLobbies.get(b.id)
  const row=b.city.stores.rows.find(r=>r.from===edge)
  seat(row,u,.194)
  for(const face of b.city.stores.rows){
   const distances=shafts[0].p.map(([x,z])=>-local(0,0,-face.yaw,x-face.x,z-face.z)[1])
   console.log('Albert street plane',face.from,fixed(Math.min(...distances)))
  }
 }
 if(b.city.style==='icon'){
  const {yaw,uv}=passageFrame(b.city.ground.p)
  for(const e of l.edges){
   const [a,v]=uv([e.x,e.z]),u=(v<0?-53.63:52.83)-v
   if(Math.sin(e.yaw-yaw)<=-.995&&a<=1.01&&Math.abs(u)<e.length/2)
    seat(e,v<0?u:local(0,0,-e.yaw,b.city.front[0]-e.x,b.city.front[1]-e.z)[0],.166)
  }
 }
 for(const e of l.edges){
  const door=lobbyDoor(b,e)
  if(!door)continue
  console.log('front proxy',door,e.yaw)
  if(b.city.style==='society')seat(e,door.x,.162)
  for(const offset of [.162,1,6,10]){
   const [x,z]=local(e.x,e.z,e.yaw,door.x,offset),y=phys.height(x,z)
   console.log(offset,[x,z,y,plan.terrain.at(x,z)].map(fixed),phys.blocked(x,y+.2,z))
  }
 }
 for(const id of b.city.retail??[])console.log('tenant',id,plan.layouts.find(l=>l.b.id===id).doors)
}
const icon=data.blocks.find(b=>b.id===553423731).city.ground
const {at,length}=passageFrame(icon.p)
function blocked(p){return phys.blocked(p[0],phys.height(...p)+.01,p[1],.29,1.74)}
console.log('passage',length,icon.half,icon.h,Array.from({length:101},(_,i)=>at(length*i/100,0)).filter(blocked).length,
 iconColumns(length).flatMap(u=>[-iconPier,iconPier].map(v=>at(u,v-Math.sign(v)*.4625))).filter(blocked).length)
if(process.argv.includes('--live')){
 const {inputs}=JSON.parse(readFileSync('tools/things/building-classification/placements/footprints/inputs.json'))
 for(const [city,field] of [['waterloo','FIRE_STOREYS'],['kitchener','STORIES']]){
  const url=new URL(inputs[city].url)
  url.searchParams.set('where',field+'>=15')
  url.searchParams.set('outSR',4326)
  const raw=execFileSync('curl',['-fsSL','--retry','2','--max-time','45',url.href])
  const {features,exceededTransferLimit}=JSON.parse(raw)
  if(!features||exceededTransferLimit)throw Error('incomplete response')
  console.log(url.href,features.length,counts(features,f=>f.attributes[field]>25?'high':'ordinary'),counts(features,f=>f.attributes.STATUS))
  if(city==='kitchener')console.log('high by status',counts(features.filter(f=>f.attributes.STORIES>25),f=>f.attributes.STATUS))
  if(city==='waterloo'){
   const extra=new URL(url)
   for(const [k,v] of Object.entries({where:'1=1',geometry:'-80.53174,43.47331',geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects'}))extra.searchParams.set(k,v)
   console.log('supplementary point',extra.href)
   features.push(...JSON.parse(execFileSync('curl',['-fsSL','--retry','2','--max-time','45',extra.href])).features)
  }
  for(const {attributes:r,geometry:g} of features){
   const p=g.rings[0].slice(0,-1).map(v=>point(...v))
   const m=[0,1].map(i=>p.reduce((s,v)=>s+v[i],0)/p.length)
   const matches=data.blocks.filter(b=>inRing(...m,b.p)&&!b.holes?.some(h=>inRing(...m,h)))
   for(const b of matches)for(const q of b.city?.parts??[])if(inRing(...m,q.p))
    console.log('nested point',r.OBJECTID,b.id,q.levels,fixed(area(q.p)-area(p)))
   console.log(r.OBJECTID,r.BUILDINGID??'-',r[field],r.STATUS??'-',new Date(r.UPDATE_DATE).toISOString().slice(0,10),m.map(fixed),fixed(area(p)),matches.map(b=>b.id))
  }
 }
}
