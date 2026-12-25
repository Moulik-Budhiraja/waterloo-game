// Run from source with Node 24. --live compares the two current municipal ID sets.
// This is an investigation of existing data, not the proposed route solver.
import {data,plan,phys} from '../../../../tests/world.mjs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {CENTER,edgeRadius,insideWorld,inRing,distSq} from '../../../../src/geo.ts'
import {widths,lengths,roofs} from '../../../../src/road-contact.ts'
import {readFileSync,readdirSync} from 'node:fs'
import shops from './shops.json' with {type:'json'}
import proj4 from 'proj4'
const area=ring=>Math.abs(ring.reduce((n,[x,z],i)=>{
 const [a,b]=ring[(i+1)%ring.length]
 return n+x*b-z*a
},0))/2
const count=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
const byId=new Map([...readBuildings('.',true).rows()].map(r=>[r.attributes.legacy,r.attributes.type]))
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
console.log(data.date,data.blocks.length)
for(const [city,id] of [['Waterloo',2062154],['Kitchener',2062153]]){
 const rows=shops[city],hosts=rows.flatMap(r=>r[4]??[])
 console.log(city,count(rows,r=>r[1]),'PBF joins',count(rows,r=>r[4]?.length??'absent'),
   'unique',new Set(hosts).size,'perimeter nodes',rows.flatMap(r=>r[5]??[]).length)
 if(process.argv.includes('--live')){
  const q='[out:json][timeout:45];area(360'+id+')->.c;nwr(area.c)["shop"~"^(car_repair|tyres|car_parts|car)$"];out center;'
  const a=await (await fetch('https://overpass.openstreetmap.fr/api/interpreter?'+new URLSearchParams({data:q}),{signal:AbortSignal.timeout(60000)})).json()
  if(a.remark||!a.elements?.length)throw Error(a.remark||'Incomplete response')
  const now=a.elements.filter(x=>x.tags.shop!=='car').map(x=>x.type[0]+x.id+':'+x.tags.shop),old=rows.map(r=>r[0]+':'+r[1])
  console.log(a.osm3s.timestamp_osm_base,'added',now.filter(k=>!old.includes(k)),'lost',old.filter(k=>!now.includes(k)))
 }
 for(const [id,shop,lon,lat,hosts] of rows){
  const x=(lon+80.542)*80920,z=(43.47-lat)*111110
  const matches=data.blocks.filter(b=>hosts?.includes(b.id)||inRing(x,z,b.p)&&!b.holes?.some(h=>inRing(x,z,h)))
  if(!insideWorld(x,z)&&!matches.length)continue
  console.log(id,shop,x,z,insideWorld(x,z))
  for(const b of matches){
   const l=plan.layouts.find(l=>l.b.id===b.id)
   console.log(b.id,byId.get(b.id),b.city?.style,b.base,b.h,area(b.p),l?.doors.length,
     'margin',Math.min(...b.p.map(([x,z])=>edgeRadius(x,z)-Math.hypot(x-CENTER[0],z-CENTER[1]))))
   console.log('UTM',b.p.map(([x,z])=>utm.forward([-80.542+x/80920,43.47-z/111110])))
  }
 }
}
const b=data.blocks.find(b=>b.id===222401116),[x,z]=b.p[0]
const L=Math.hypot(9.78,5.8),c=9.78/L,s=5.8/L
const local=([a,b])=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]
const world=(u,d)=>[x+c*u+s*d,z-s*u+c*d]
console.log('frame',L,b.p.map(local),world(-7.5,11.8),world(-7.5,17.787))
for(const line of data.streets.filter(f=>f.p.some(([a,b])=>Math.hypot(a-821.73,b-979.01)<.01)))console.log(line)
console.log('nearest parking row origin',Math.min(...data.parking.map(r=>Math.hypot(r.p[0]-821.73,r.p[1]-979.01))))
// Test the entire rectangular footprint against wall segments at each pose in plan.
// Include both endpoints, edge crossings and capsules along the edges.
function sample(u,d,angle){
 const [a,b]=world(u,d),y=plan.floor(a,b),co=Math.cos(angle),si=Math.sin(angle)
 const w=widths[0],l=lengths[0]
 const box=[[-l,-w],[l,-w],[l,w],[-l,w]].map(([i,j])=>world(u+i*co-j*si,d+i*si+j*co))
 const sign=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
 const hit=(p,q,r,t,h)=>sign(p,q,r)*sign(p,q,t)<0&&sign(r,t,p)*sign(r,t,q)<0||
  Math.min(distSq(...p,r,t),distSq(...q,r,t),distSq(...r,p,q),distSq(...t,p,q))<=h*h
 const contact=['walls','outdoor','parcels','vehicles','coach','furniture'].some(k=>{
   for(const e of phys[k].grid.around(a,b,4)){
    if(e.breached||e.traffic||e.top<y+.14||e.base>y+roofs[0])continue
    if(inRing(...e.a,box)||box.some((p,i)=>hit(p,box[(i+1)%4],e.a,e.b,e.r)))return true
   }
   return false
 })
 return {u,d,y,contact,centre:phys.blocked(a,y+.14,b,.29,1.74,false,true),inside:!!plan.at(a,b),
  corners:box.some(([x,z])=>!!plan.at(x,z)||phys.wet(x,z)||!insideWorld(x,z))}
}
const arc=Array.from({length:91},(_,i)=>{const a=i*Math.PI/180;return sample(-13.5+6*Math.sin(a),-5.76-6*Math.cos(a),a)})
const straight=Array.from({length:281},(_,i)=>sample(-7.5,-5.76+i*.1,Math.PI/2))
console.log('arc',arc.length,arc.filter(r=>r.contact||r.corners||r.inside).length)
for(const key of ['contact','centre','inside','corners'])console.log('first',key,straight.find(r=>r[key])?.d)
for(const [u,d] of [[-7.5,17.787],[-7.5,22],[8.5,0],[8.5,-8],[3,-3.5]])console.log(u,d,sample(u,d,Math.PI/2))
if(process.argv.includes('--trace')){
 const groups={shell:/citySkin|cityOutline|CitySkyline|Architecture|strips\(|homeFacade|replaceWorld|wallSections/,
  access:/ExteriorDoors|\.panels\b|door-handling|\.walls\b|\.headers\b|\.plan\.at\(|\.plan\.floor\(/,
  fleet:/\bDriving\b|road-contact|vehicle-framework|damage-model|\bparkedAt\b|\.parking\b|finishRepair/,
  survey:/city-access|city-driveways|city-profiles|campus\.json|222401116|43325861/,
  replay:/walk\.(info|arch|go|freeze|render)|\?qa|#loading|tests\/world\.mjs/}
 for(const root of ['src','tools','tests'])for(const f of readdirSync(root,{recursive:true}).sort()){
  if(!/\.(?:[cm]?js|ts|py|sh)$/.test(f)||/secret|claim|spec-auto-repair-and-tire-shops/.test(f))continue
  const file=root+'/'+f,code=readFileSync(file,'utf8'),keys=Object.keys(groups).filter(k=>groups[k].test(code))
  if(keys.length)console.log('trace',file,...keys)
 }
}
// Local stock fits only. A single circular test cannot certify a complete car.
import {home,catalogue} from '../../../things/exterior-door-family/audit.mjs'
import {fit,point} from '../../../../src/things/exterior-door-family/fit.ts'
import {Mechanism} from '../../../../src/things/exterior-door-family/mechanism.ts'
const stockAssets=catalogue()
for(const [stock,width,height] of [['rolling',3.4,2.1336],['shop',1.2,2.284]]){
 const frame={x:0,y:0,z:0,yaw:0}
 const assembly=fit(home({building:'222401116',role:stock==='rolling'?'garage':'shop',stock,width,height,frame,
    depth:.6,overhead:.5,trim:.2}),stockAssets)
 const bank=new Mechanism(assembly,1,[]),leaf=bank.operator.main
 console.log(stock,assembly.members.length,assembly.members.reduce((s,m)=>s+m.triangles,0))
 if(stock==='rolling'){
  const ok=bank.request(leaf.m.key,leaf.revision,'worker',1,{phase:'contact',part:'switch',side:-1,generation:1})
  console.log(ok.status)
  for(const time of [0,4,8]){
   bank.advance(time-bank.time)
   console.log(time,leaf.q,bank.operator.clearance,bank.aperture(leaf.m.key,{id:'test',x:0,y:.03,z:0,r:.907,h:1.493}))
  }
 }
 // Conservative AABB enclosure per transformed collision part in the wall frame.
 for(const q of [0,.5,1]){
  const boxes=[]
  for(const m of assembly.members)for(const b of m.boxes){
   const pts=Array.from({length:8},(_,i)=>point(frame,m,q,b.center.map((v,k)=>v+(i&(1<<k)?.5:-.5)*b.size[k])))
   const range=k=>[Math.min(...pts.map(p=>p[k])),Math.max(...pts.map(p=>p[k]))]
   const [a,h]=range('y'),[left,right]=range('x')
   if(h>.03&&a<(stock==='rolling'?1.842:1.77))boxes.push({part:b.part,left,right})
  }
  console.log('minimum lateral clearance at q',q,Math.min(...boxes.map(b=>Math.max(0,b.left,-b.right))))
 }
}
let max=-Infinity,min=Infinity
for(let i=785;i<=830;i+=.25)for(let j=965;j<=1003;j+=.25)if(inRing(i,j,b.p)){
 const h=plan.floor(i,j)
 max=Math.max(h,max);min=Math.min(h,min)
}
console.log('0.25 m interior sample range',min,max)
console.log('world audit',Object.entries(shops).filter(([k])=>k==='Waterloo'||k==='Kitchener').map(([city,v])=>[city,v.length,v.filter(([,,,lat])=>!Number.isFinite(lat)).length]))
// Compare the corridor inventory by host, separately from the two-city denominator.
const street=JSON.parse(readFileSync('tools/things/landmark-register/city.json')).rows
const trades=street.filter(r=>['car_repair','tyres','car_parts'].includes(r.tags?.shop))
console.log('corridor',trades.length,'unmatched hosts',trades.filter(r=>
 !shops[r.city].some(row=>row[4]?.includes(Number(r.host.split('/')[1])))).map(r=>r.host))
console.log('second customer stall',sample(-3.1,6,Math.PI/2))
// Probe existing vehicle and damage APIs as in vehicle-framework/condition.test.mjs.
// This uses an isolated model, no site, customer, payment or driving simulation.
import {Matrix4} from 'three'
import assert from 'node:assert/strict'
import {createVehicles,placements,identity} from '../../../../src/things/vehicle-framework/index.ts'
import {target} from '../../../../src/things/vehicle-framework/condition.ts'
import {roadRow} from '../../../../src/things/vehicle-framework/models.ts'
import {DamageModel} from '../../../../src/things/damage-model/model.ts'
const m=new DamageModel(),service=createVehicles(m),producer='vehicle-framework'
const unit=placements[0],id=identity(unit.source),actor='audit'
m.bindOwner(producer)
service.define(roadRow(unit.body))
service.attach(unit,'audit',{body:unit.body,parking:{key:unit.alias},coat:14474971,matrix:new Matrix4()})
const part=k=>service.part(id,k)
function perform(q){
 const r=m.applyBatch([q])
 assert.equal(r.status,'accepted',r.reason)
}
for(const [key,dose] of [['hood',80],['trunk',50]]){
 const serial=m.next(producer),event='strike/'+serial
 perform({producer,serial,actor,event,incident:event,target:target(id,key),revision:part(key).revision,
  cause:'explicit',dose,zone:'torso',time:0,point:[0,0,0],normal:[1,0,0]})
}
const cp=()=>[part('hood').cp,part('trunk').cp]
assert.deepEqual(cp(),[60,75])
let finish
for(const phase of ['booked','working','finished']){
 const serial=m.next(producer)
 const q={producer,serial,actor,incident:'service',target:target(id,'hood'),revision:part('hood').revision,
  cause:'repair',job:'service',authorizedBy:producer,receipt:'service/'+serial,phase,
  ...phase==='finished'?{amount:40,clear:true}:{}}
 perform(q)
 console.log('sedan',unit.alias,phase,cp())
 finish=q
}
const before=part('hood').revision
console.log('repeat finish',m.applyBatch([finish]).status,cp())
assert.equal(part('hood').revision,before)
assert.deepEqual(cp(),[100,75])
service.dispose()
