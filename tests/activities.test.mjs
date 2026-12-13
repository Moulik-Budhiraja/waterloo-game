import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life.ts'
import {Walker,Physics} from '../src/physics.ts'
import {SimulatedRooms} from './routes.mjs'
import {Chase} from '../src/camera.ts'
import {Activity} from '../src/actions.ts'
import {plan,interior,labels,venues,where,site} from './world.mjs'
import {approaches,actions} from './activity.mjs'

const quiet={selected:[]}
const wait={forward:0,right:0,run:false,jump:false}
test('Restaurant orders can be reached from a public door, including the full-width display cases',t=>{
  let total=0,stores=0
  for(const l of venues){
    if(!l.b.shop&&!['PSE','HLTH','MC','SLC','DC'].includes(l.b.ref))continue
    const r=interior(l,l.b.ref==='MC'?3:1)
    const options=approaches(r)
    if(options.length&&l.b.shop)stores++
    for(const {point,positions,centre} of options){
      assert.ok(positions.length>=3,[l.b.shop||l.b.ref,point.label,centre].join(' '))
      total++
    }
    if(['Campus Pizza','Indian Sweet Master','Lazeez Shawarma','Williams Fresh Cafe','The Alley'].includes(l.b.shop))assert.ok(options.length)
  }
  assert.ok(stores>=60&&total>=81)
  t.diagnostic(stores+' stores with service, '+total+' action points checked')
})
test('Enter and leave a seat without a collision, play the piano, and carry a drink',()=>{
  const life=new Life(),cam=new Chase(),p=new Walker(),world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const r=interior(where('HLTH'),1),all=approaches(r)
  rooms.enter(r)
  const notes=[],sound={engine:{tone(){},piano(...args){notes.push(args)}}}
  const tick=t=>{for(let i=0;i<t*60;i++)life.step(1/60,p,wait,cam,world)}
  const act=()=>life.act(p,cam,rooms,site,quiet,sound)
  const place=({positions})=>{
    const [u,v,a]=positions[Math.floor(positions.length*.5)]
    const [x,z]=r.world(u,v)
    p.teleport(x,r.y,z,a);cam.yaw=a
    return [p.x,p.y,p.z]
  }
  const before=place(all.find(a=>a.point.motion==='piano'))
  act();tick(1)
  assert.equal(life.motion,'piano')
  assert.ok(notes.length>8&&notes.every(([f,g,d])=>f>100&&g>0&&d>.1))
  tick(3)
  assert.ok(life.seat)
  act()
  assert.equal(life.seat,undefined)
  assert.deepEqual([p.x,p.y,p.z],before)
  assert.equal(world.blocked(p.x,p.y+.11,p.z),false)
  const order=all.find(a=>a.point.product==='coffee')
  place(order)
  act();tick(1)
  assert.equal(life.product,'coffee')
  const seats=approaches(r,actions(r).filter(a=>a.seat!==undefined).slice(0,18))
  const seat=seats.find(s=>s.positions.length)
  assert.ok(seat)
  const origin=place(seat)
  act()
  assert.ok(life.seat)
  for(let i=0;i<3;i++){act();act();tick(1.75)}
  assert.equal(life.product,undefined)
  assert.ok(life.seat)
  life.step(.01,p,{...wait,forward:1},cam,world)
  assert.equal(life.seat,undefined)
  assert.ok(Math.hypot(origin[0]-p.x,origin[2]-p.z)<.035)
})
test('Activities respect walls, occupied seats, floor height, and the direction of view',()=>{
  const life=new Life(),p=new Walker(),cam=new Chase(),world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const a=new Activity(),crowd={selected:[]}
  p.teleport(0,105,0,0);cam.yaw=0
  const offer=()=>life.offer(p,cam,rooms,a,crowd)?.label
  a.seat(0,109,-.6,0)
  a.serve(0,105,2,'Order','meal')
  assert.equal(offer(),undefined)
  a.seat(0,105,-1.3,0)
  assert.equal(offer(),'Sit down')
  crowd.selected=[{x:0,y:105,z:-1.3}]
  assert.equal(offer(),undefined)
  crowd.selected=[]
  world.walls.line([-1,-.67],[2,-.67],.05,104,108)
  assert.equal(offer(),undefined)
  cam.yaw=Math.PI
  assert.equal(offer(),'Order')
})
