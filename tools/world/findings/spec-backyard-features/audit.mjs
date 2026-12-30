// Node 24 from source. Optional --live prints aggregates, never applicant data.
import {plan,data,ground,phys} from '../../../../tests/world.mjs'
import {insideWorld,local,inRing,distSq} from '../../../../src/geo.ts'
import {homeEntries} from '../../../../src/city-homes.ts'
import {load} from '../../wishlist.mjs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
const rows=[...readBuildings('.',true).rows()]
console.log(data.date,rows.length,Object.entries(Object.groupBy(rows,r=>r.city)).map(([k,a])=>[k,a.length]))
console.log(load().filter(i=>i.deps.includes('backyard-features')).map(i=>i.id))
const homes=plan.layouts.filter(l=>l.b.city?.style==='home')
const waters=data.areas.filter(a=>a.type==='water')
const near=waters.filter(({p})=>{
 const [x,z]=p[0]
 const spans=[0,1].map(i=>Math.max(...p.map(q=>q[i]))-Math.min(...p.map(q=>q[i])))
 return Math.min(...spans)>2&&Math.max(...spans)<22&&homes.some(l=>l.b.p.some(([u,v])=>Math.hypot(x-u,z-v)<30))
})
console.log({homes:homes.length,water:waters.length,near:near.length})
for(const start of [-374.39,-659.4]){
 const {p}=near.find(a=>a.p[0][0]===start)
 const area=Math.abs(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0))/2
 const h=p.map(q=>ground.raw(...q))
 const centre=start===-374.39?[-381,425]:[-656,651]
 const distance=q=>Math.sqrt(Math.min(...p.map((a,i)=>distSq(...q,a,p[(i+1)%p.length]))))
 const houses=homes.map(l=>[l.b.id,Math.min(...l.b.p.map(distance))]).sort((a,b)=>a[1]-b[1])
 console.log({start,area,lo:Math.min(...h),hi:Math.max(...h),centre,inside:inRing(...centre,p),wet:phys.wet(...centre),swim:phys.swimmable(...centre),houses:houses.slice(0,3)})
}
const l=homes.find(l=>l.b.id===799387306)
console.log('house',l.b.city.front,l.doors.length,rows.find(r=>r.attributes.legacy===l.b.id)?.attributes.type)
for(const e of l.edges)for(const d of homeEntries(l.b,e))console.log('opening',local(e.x,e.z,e.yaw,d.x,0),d.w,d.garage)
for(const s of data.streets.filter(s=>s.p.some(([x,z])=>Math.hypot(x+401,z-442)<8))){
 console.log(s.type,s.p,s.w,s.p.slice(1).reduce((v,[x,z],i)=>v+Math.hypot(x-s.p[i][0],z-s.p[i][1]),0),s.p.map(q=>ground.raw(...q)))
}
const pin=q=>project(q,'EPSG:26917').map(v=>v/100)
const at=q=>data.blocks.filter(b=>inRing(...q,b.p)&&!b.holes?.some(h=>inRing(...q,h)))
const k=pin([540763.1125,4809422.0431])
console.log('Norfolk',k,insideWorld(...k),at(k).length)
if(process.argv.includes('--live')){
 for(const [url,group,where] of [
 ['https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0','WORKDESC',"STATUS='Complete' AND SUBDESC='Single Detached Dwelling' AND WORKDESC IN ('AboveGroundPool','InGroundPool')"],
 ['https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Permits/FeatureServer/0','SUB_WORK_TYPE',"PERMIT_STATUS='Closed' AND SUB_WORK_TYPE IN ('AboveGround Pool','Inground Pool','Pool with Deck','Swimming Pool','Pool Enclosure')"]]){
  const read=async path=>{
   const resp=await fetch(url+path,{signal:AbortSignal.timeout(30000)})
   const r=await resp.json()
   if(!resp.ok||r.error)throw Error(JSON.stringify(r.error??'incomplete'))
   return r
  }
  const stamp=async()=>new Date((await read('?f=json')).editingInfo.dataLastEditDate).toISOString()
  const date=await stamp()
  const query=options=>read('/query?'+new URLSearchParams({f:'json',where,...options}))
  const n=(await query({returnCountOnly:true})).count
  const points=[]
  for(let i=0;i<n;i+=500){
   const r=await query({resultOffset:i,resultRecordCount:500,outFields:'OBJECTID,'+group,orderByFields:'OBJECTID',outSR:26917,returnGeometry:true})
   points.push(...r.features)
  }
  if(date!==await stamp()||new Set(points.map(t=>t.attributes.OBJECTID)).size!==n||points.length!==n)throw Error('changed snapshot')
  const pins=points.filter(t=>Number.isFinite(t.geometry?.x)).map(t=>pin([t.geometry.x,t.geometry.y]))
  const local=pins.filter(q=>insideWorld(...q))
  const links=local.flatMap(q=>at(q).filter(b=>b.city?.style==='home').map(b=>b.id))
  for(const id of [...new Set(links)].sort()){
   const l=homes.find(l=>l.b.id===id)
   const pool=near.filter(({p})=>l.b.p.some(([u,v])=>Math.hypot(p[0][0]-u,p[0][1]-v)<30))
   console.log('lead',id,l.origin,pool.map(a=>a.p[0]))
  }
  console.log(date,group,n,Object.entries(Object.groupBy(points,t=>t.attributes[group])).map(([k,v])=>[k,v.length]),'pins, inside, home hits, distinct, subject',pins.length,local.length,links.length,new Set(links).size,links.includes(l.b.id))
 }
}
// Sample the real perception resolver separately from the physical view.
const {resolve}=await import('../../../../src/things/perception/senses.ts')
const actor={x:-381,y:10.4,z:428,world:'outside'}
const event={world:actor.world,revision:1,action:'swim',required:['pull'],points:[{...actor,role:'pull',detail:'action'}],sound:{...actor,kind:'splash',R:16,subtype:'entry'}}
const observer={...actor,x:-387,eye:{...actor,x:-387},yaw:-Math.PI/2}
for(const kind of ['open','clear','door','wall','floor']){
 console.log(kind,JSON.stringify(resolve(observer,event,{hits:()=>[{id:'one',kind}],light:()=>.75,sky:'Clear'})))
}
const {households}=JSON.parse((await import('node:fs')).readFileSync('public/assets/population.json'))
const bound=households.filter(h=>homes.some(l=>l.b.id===h.home))
const leads=new Set([222365323,799387255,799387289,799387306])
console.log('households, home style links, unique links, control links',households.length,bound.length,new Set(bound.map(h=>h.home)).size,bound.filter(h=>leads.has(h.home)).map(h=>h.home))
// Independent exhaustive demand check before overlap and fit.
for(const limits of [[2,3,4,6,5,4,12,10,14,8,4,5],[6,9,10,24,20,16,36,30,42,24,10,25]]){
 const counts=limits.map(n=>Array.from({length:100},(_,d)=>d).filter(d=>d<n).length)
 console.log('requests per 100 eligible slots',counts,counts.reduce((a,b)=>a+b))
}
