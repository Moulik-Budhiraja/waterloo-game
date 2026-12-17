import {test} from 'node:test'
import assert from 'node:assert/strict'
import {data,phys} from './world.mjs'
import {dogClear} from '../src/dog-walk.ts'
import {distSq,local,segments} from '../src/geo.ts'
import {pathways,sample} from '../src/paths.ts'
import {Group} from 'three'
import {PetWalk,courtWalk} from '../src/pet-walk.ts'
import {dogs} from '../src/care.ts'
const rails=data.streets.filter(l=>l.type==='rail').flatMap(l=>[...segments(l.p)])
for(const d of dogs)test(d.name+' court junction, bend and return',()=>{
 const m=courtWalk()
 m.speed=d.speed
 assert.equal(m.points,12)
 assert(Math.hypot(m.path[0][0]-696.8431,m.path[0][1]-446.9235)<.01)
 assert(Math.abs(m.span-102.580814)<.000001)
 assert.deepEqual([2,4,6].map(i=>+m.times[i].toFixed(3)),[51.864,60.513,66.162])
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

test('Mina keeps her court walk without a crowd entry and reserves only matching dog walks',t=>{
 const route=courtWalk()
 const other=pathways(phys).paths.slice(0,2)
 const nearby=structuredClone(route)
 nearby.path[4][0]+=.25
 const duplicate=structuredClone(route)
 const reverse=structuredClone(route)
 reverse.path.reverse()
 const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem(){}}})
 t.after(()=>{
  if(storage)Object.defineProperty(globalThis,'localStorage',storage)
  else delete globalThis.localStorage
 })
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
 try{
  for(const paths of [[],other,[...other].reverse(),[nearby,duplicate,...other,reverse]]){
   const routes=new Map(paths.map(m=>[m,{}]))
   const crowd={phys,group:new Group(),models:[,,new Group()],walks:{paths},dogs:{routes}}
   const pets=new PetWalk(crowd,{})
   assert.deepEqual(pets.route,route)
   assert.deepEqual([...routes.keys()],paths.filter(m=>m!==duplicate&&m!==reverse))
   pets.open=true
   const p={x:696.05,z:447.5,y:phys.plan.floor(696.05,447.5)}
   const offer=pets.offer(p)
   assert.equal(offer.label,'Talk to Mina')
   offer.perform()
   assert.equal(pets.offer(p).label,'Offer to walk Fern')
  }
 }finally{delete globalThis.document}
})
