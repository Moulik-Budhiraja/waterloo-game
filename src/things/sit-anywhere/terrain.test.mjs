import test from 'node:test'
import assert from 'node:assert/strict'
import {phys,site} from '../../../tests/world.mjs'
import {terrain} from './terrain.ts'
import {supports} from './bench.ts'
import {passenger} from './passenger.ts'
import {Activity} from '../../actions.ts'
import {Lrv} from '../../transit.ts'
import {stepTop} from '../../arts-steps.ts'

test('Arts slots are stable on stone, refuse the same approach through glass and recover',()=>{
 const p={x:-13.2,z:105,y:phys.height(-13.2,105)}
 const find=terrain({player:p,physics:phys},{})
 const read=()=>find(-Math.PI/2,.99,false)
 const seats=read()
 assert(seats.length)
 assert.equal(new Set(seats).size,seats.length)
 for(const q of seats){
  const s=supports.get(q)
  assert.equal(s.hip.y,stepTop(q.x,q.z))
  assert(s.footHeight<s.hip.y&&s.stance.x<q.x)
 }
 const glass=phys.outdoor.line([-12.49,104],[-12.49,106],.005,3.4,5.4)
 try{assert.equal(read().length,0)}finally{glass.breached=true}
 assert.equal(read()[0],seats[0])
})
test('on-demand turf uses inclusive pitch, continuous patch, live flood check and no grid writes',()=>{
 const p={x:-705,z:-694,y:phys.height(-705,-694)}
 let ready=true
 const count=site.points.cells.size
 const find=terrain({player:p,physics:phys},{world:{restAt:()=>ready}})
 assert.equal(find(0,.849,false).length,0)
 const [q]=find(0,.85,false)
 assert(q)
 assert.equal(find(0,1,false)[0],q)
 ready=false
 assert(!supports.get(q).valid())
 ready=true
 const wet=phys.wet
 phys.wet=()=>true
 try{assert.equal(find(0,.85,false).length,0)}finally{phys.wet=wet}
 assert.equal(find(0,.85,false).length,1)
 assert.equal(site.points.cells.size,count)
})
test('all train sections carry private anchors once around bends and retire on unload',()=>{
 for(const track of phys.tracks){
  const train=new Lrv(track,0),ride=new Activity()
  train.offerSeats(ride)
  const records=train.chairs.map(({point})=>({q:point,at:{x:point.x,y:point.y,z:point.z},
   frame:passenger(point,point.aisle(),{ride},{riding:true})}))
  for(const d of [40,70,155,300]){
   train.poses=train.positions(d)
   ride.points.cells.clear()
   train.offerSeats(ride)
   for(const {q,at,frame} of records){
    frame.advance([at],1)
    frame.advance([at],0)
    assert(Math.hypot(at.x-q.x,at.z-q.z,at.y-q.y)<1e-6)
    assert(supports.get(q).valid())
   }
  }
  ride.points.cells.clear()
  assert(records.every(({q})=>!supports.get(q).valid()))
 }
})

import seating from './thing.ts'
import {chases} from '../../camera.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {registerOwners} from '../player-activity-state/live.ts'
import {Walker,Physics} from '../../physics.ts'
import {Life} from '../../life.ts'
import {plan} from '../../../tests/world.mjs'
test('hosted passenger bends with the section, then leaves in its current aisle',()=>{
 const train=new Lrv(phys.tracks[0],0),ride=new Activity(),world=new Physics(plan)
 const life=new Life(),camera={},activity=createActivity(),p=new Walker()
 registerOwners(activity)
 life.ride=ride
 world.riding=true
 train.offerSeats(ride)
 const point=train.chairs[6].point,start=point.aisle()
 p.teleport(start.x,start.y,start.z,start.heading)
 const cam={yaw:start.heading,pitch:.4}
 chases.set(camera,cam)
 activity.sync('transport',{support:{role:'passenger',id:'ion'}})
 const {service}=seating.setup({camera,player:p,avatar:{pose(){}},city:{life},people:{selected:[]},rooms:{},
   physics:world,get:()=>activity,onCleanup(){}})
 const handle={signal:{},winner:{verb:'sit'},report:()=>true}
 const step=dt=>service.step(dt,{right:0,forward:0,jump:false})
 assert.equal(service.use({point,scope:'transit'},handle),'pending')
 step(.45)
 assert.equal(life.seat?.point,point)
 for(const d of [50,125,300]){
  train.poses=train.positions(d)
  ride.points.cells.clear()
  train.offerSeats(ride)
  Object.assign(p,{x:point.x,y:point.y,z:point.z,heading:point.seat+Math.PI})
  step(.1)
  const hip=service.read().hip
  assert(Math.hypot(p.x-hip.x,p.y+.461-hip.y,p.z-hip.z)<.00001)
 }
 cam.yaw=.9
 assert.equal(service.use({},{...handle,winner:{verb:'stand'}}),'pending')
 step(.36)
 assert(!life.seat&&!service.read())
 const end=point.aisle()
 assert(Math.hypot(p.x-end.x,p.y-end.y,p.z-end.z)<.00001)
 assert(Math.abs(p.heading-.9)<.00001)
})

import {siteSupport,picnicPlaces} from './site.ts'
import {boards,route} from './bench.ts'
import {local} from '../../geo.ts'
test('each picnic keeps four table-facing slots and its own retirement',()=>{
 const activity=new Activity(),world=new Physics(plan)
 world.streetActivity=activity
 const x=-705,z=-694,y=world.height(x,z)
 activity.picnic(x,y,z,0)
 const seats=[...new Set([...activity.points.cells.values()].flat())]
 assert.equal(seats.length,4)
 for(const q of seats){
  assert(picnicPlaces.has(q))
  assert(Math.abs(Math.abs(q.x-x)-.45)<1e-6)
  assert(Math.abs(Math.abs(q.z-z)-.686)<1e-6)
  assert((q.z-z)*Math.cos(q.seat)<0)
  const from={x:q.x,y,z:q.z+Math.sign(q.z-z)*.8}
  siteSupport(q,from,world)
  const r=route(q,from,world)
  assert.equal(r.hip.y,y+.4855)
  assert(r.bend()&&r.walkable(from,r.stance))
 }
 activity.points.cells.clear()
 assert(seats.every(q=>!supports.get(q).valid()))
})
test('street owner lifetime follows the streamed barriers',()=>{
 const seats=[...new Set([...site.points.cells.values()].flat())].filter(q=>boards.get(q)?.()?.street)
 assert(seats.length)
 const q=seats[0],s=boards.get(q)()
 const [x,z]=local(q.x,q.z,q.seat,0,.9)
 const p={x,z,y:phys.height(x,z)}
 assert.equal(route(q,p,phys).hip.y,q.y+.481)
 s.terminal.breached=true
 try{assert(!boards.get(q)());assert(!route(q,p,phys))}finally{s.terminal.breached=false}
 assert(boards.get(q)())
})
test('a translated bus pair shifts once and returns to the translated aisle',()=>{
 const camera={},cam={yaw:0,pitch:.4},p=new Walker(),life=new Life(),activity=createActivity()
 registerOwners(activity)
 chases.set(camera,cam)
 const world=new Physics(plan),bus=new Activity()
 world.streetActivity=bus
 const q=bus.seat(-705,16,-694,0),dest=bus.seat(-705.6,16,-694,0)
 q.right=dest;dest.left=q
 q.radius=dest.radius=1.122
 p.teleport(-705,16,-693.4,0)
 activity.sync('transport',{support:{role:'passenger',id:'bus'}})
 const {service}=seating.setup({camera,player:p,avatar:{pose(){}},city:{life},people:{selected:[]},rooms:{},
   physics:world,get:()=>activity,onCleanup(){}})
 const handle={signal:{},winner:{verb:'sit'},report:()=>true}
 const step=(dt,right=0)=>service.step(dt,{right,forward:0,jump:false})
 assert.equal(service.use({point:q,scope:'site'},handle),'pending')
 step(.45)
 assert.equal(life.seat?.point,q)
 step(.164,1)
 for(const target of [q,dest,p,life.seat])target.x+=2
 bus.points.cells.clear()
 for(const t of [q,dest])bus.points.add(t,t.x,t.z,2.35)
 step(.164)
 assert.equal(life.seat.point,dest)
 assert(Math.abs(p.x-dest.x)<.00001)
 assert.equal(service.use({},{...handle,winner:{verb:'stand'}}),'pending')
 step(1)
 assert(!service.read()&&!life.seat)
 assert(Math.hypot(p.x+703,p.z+693.4)<.00001)
})
