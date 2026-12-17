import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,phys} from './world.mjs'
import {dogClear} from '../src/dog-walk.ts'
import {distSq,local,segments} from '../src/geo.ts'
import {pathways,sample} from '../src/paths.ts'
import {dogs} from '../src/care.ts'
const rails=data.streets.filter(l=>l.type==='rail').flatMap(l=>[...segments(l.p)])
for(const d of dogs)test(d.name+' court junction, bend and return',()=>{
 const m={...pathways(phys).paths.find(r=>Math.hypot(r.path[0][0]-696.8431,r.path[0][1]-446.9235)<.01&&Math.abs(r.span-102.581)<.1),time:0,speed:d.speed}
 let n=0,rail=Infinity,diff=0
 for(let t=0;t<=2*(m.span/m.speed+2.7);t+=.05){
  sample(m,t)
  const [x,z]=local(m.x,m.z,m.a,-.76,-.4775)
  const [u,v]=local(m.x,m.z,m.a,-.68,.36)
  const y=phys.plan.floor(x,z)
  assert(dogClear(phys,x,y,z,m.a))
  for(const [a,b] of [[m.x,m.z],[u,v]]){
   assert(!phys.blocked(a,phys.plan.floor(a,b)+.06,b,.28,1.65))
   diff=Math.max(diff,Math.abs(phys.plan.floor(a,b)-y))
  }
  for(const [a,b] of rails)rail=Math.min(rail,distSq(x,z,a,b))
  n++
 }
 console.log({n,nearestRail:Math.sqrt(rail),diff})
 assert(n>3300&&Math.sqrt(rail)>90&&diff<.16)
})
