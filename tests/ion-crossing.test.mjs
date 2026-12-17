import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {Track,railCrossings} from '../src/rail-line.ts'
import {Ground} from '../src/height.ts'
import {Plan} from '../src/layout.ts'
import {local} from '../src/geo.ts'
import {approach} from '../src/approach.ts'
import {rails} from '../src/rail-bed.ts'
const read=f=>readFileSync((process.env.S||'.')+'/public/assets/'+f)
const data=JSON.parse(read('campus.json'))
data.assembly=JSON.parse(read('assembly.json'))
const bytes=f=>Uint8Array.from(read(f)).buffer
const plan=new Plan(data,new Ground(bytes('ground.bin'),bytes('cover.bin')))
const tracks=[true,false].map(s=>new Track(data,plan.terrain,s))
const {origin,yaw}=plan.engineering
const pos=([x,,z])=>local(0,0,-yaw,x-origin[0],z-origin[1])[0]-approach.center
for(const track of tracks){
 const c=railCrossings(track).find(k=>k.stairs)
 const quads=[],ties=[]
 const mesh={frame(){},tube(){},
  quad(a,b,c,d,color){quads.push({p:[a,b,c,d],color})},
  box(x,y,z,w,h,l,col,kind,a){
   if(col!==0xb9afa0)return
   const [u,v]=local(0,0,-yaw,x-origin[0],z-origin[1])
   ties.push([Math.sign(u-approach.center),Math.abs(u-approach.center)-approach.half-Math.abs(Math.cos(a-yaw))*w/2-Math.abs(Math.sin(a-yaw))*l/2])
  }
 }
 rails({tracks,plan,physics:{outdoor:{circle(){},line(){}}},group:new Group(),add(x,z,build){
  if(Math.hypot(x-c.x,z-c.z)<10)build(mesh)
 }},track)
 assert.ok(ties.every(([,x])=>x>=0),'sleeper penetrated slab')
 for(const sign of [-1,1]){
  const distance=p=>pos(p)*sign-approach.half
  const clearance=Math.min(...ties.filter(([side])=>side===sign).map(([,x])=>x))
  assert.ok(clearance>.04&&clearance<.06,'final tie clearance '+clearance)
  for(const [col,count] of [[0x777977,4],[0x886650,12],[0xc2c9ca,8],[0x393734,4]]){
   const faces=quads.filter(q=>q.color===col)
   const ends=faces.flatMap(q=>q.p.filter(p=>Math.abs(distance(p))<.001))
   console.log(track.south,sign,col.toString(16),ends.length,Math.min(...faces.flatMap(q=>q.p.map(p=>Math.abs(distance(p))))))
   assert.ok(ends.length>=count,'missing joint at '+col.toString(16))
  }
 }

}

import {Lrv} from '../src/transit.ts'
import {cars,deck} from '../src/light-rail.ts'
import {platforms} from '../src/rail-line.ts'
for(const t of tracks){
 const train=new Lrv(t,0)
 for(const [i,p] of platforms.entries()){
  const poses=train.positions(t.stations[i])
  for(const [j,c] of cars.entries()){
   if(!c.gap)continue
   const q=poses[j], [u,v]=p.uv(...local(q.x,q.z,q.a,c.door,-train.dir*(1.246+.165/2)))
   const step=q.y+deck+q.grade*c.door-p.deck(u),gap=Math.abs(v)-p.width(u)
   console.log(p.name,t.south,j,step,gap)
   assert.ok(Math.abs(step)<.01&&gap>.10&&gap<.12)
  }
 }
}

// Measure both edges of each head, foot and channel along consecutive chords.
for(const track of tracks){
 const cuts=railCrossings(track),e5=cuts.find(k=>k.stairs),next=cuts.find(k=>k.name==='Engineer Crossing')
 const ends=new Map(),worst=new Map()
 let heads=0
 rails({tracks,plan,physics:{outdoor:{circle(){},line(){}}},group:new Group(),add(x,z,build){
  const d=track.nearest(x,z)
  if(d<e5.d-28||d>next.d+18)return
  const counts=new Map()
  build({post(){},frame(){},tube(){},box(){},quad(a,b,c,h,color){
   if(![0xc2c9ca,0x886650,0x322f2c,0x82817a,0xb3b0a5,0x393734,0x777977].includes(color))return
   if(color===0x886650&&Math.abs(a[1]-h[1])>.04)return
   const i=counts.get(color)??0
   counts.set(color,i+1)
   const k=color.toString(16)+'/'+i,last=ends.get(k)
   if(color===0xc2c9ca)heads++
   if(last&&Math.hypot(last[0][0]-a[0],last[0][2]-a[2])<1){
    for(const [l,r] of [[last[0],a],[last[1],h]]){
     const gap=Math.hypot(...r.map((n,j)=>n-l[j]))
     worst.set(k,Math.max(worst.get(k)??0,gap))
    }
   }
   ends.set(k,[b,c])
  }})
 }},track)
 console.log('Joint gaps in metres',track.south,heads,worst)
 assert.ok(heads>20&&worst.has('322f2c/0')&&worst.has('b3b0a5/0'))
 for(const [key,gap] of worst)assert.ok(gap<.001,key+' gap '+gap)
}

import {westApproach} from '../src/eng-path.ts'
import {Batch} from '../src/mesh.ts'
const batch=new Batch(),bands=[]
const quad=batch.quad.bind(batch)
batch.quad=(...args)=>{
 if(args[4]===0x947c67)bands.push(args)
 quad(...args)
}
westApproach({plan},batch)
assert.equal(bands.length,4)
for(const [a,b,c] of bands){
 assert.ok(Math.abs(Math.abs(a[0]-b[0])-7.824)<.001)
 assert.ok(Math.abs(Math.abs(b[2]-c[2])-.45)<.001)
}
