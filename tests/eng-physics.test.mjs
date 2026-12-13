import test from 'node:test'
import assert from 'node:assert/strict'
import {local} from '../src/geo.ts'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {storeys} from '../src/levels.ts'
import {physicsCores} from '../src/eng-physics-stairs.ts'
import {where,phys,plan,labels} from './world.mjs'
import {approaches,actions} from './activity.mjs'
import {walk,floor,SimulatedRooms} from './routes.mjs'
import {walkFlights,walkReturns} from '../tools/survey/walk.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {headroom} from '../tools/survey/clearance.mjs'

const l=where('PHY')
const room=n=>floor(l,n)
const route=(ref,n,...points)=>points.map(p=>[...p,ref,n])
const P=(n,...points)=>route('PHY',n,...points)
const E=(n,...points)=>route('EIT',n,...points)
function both(path,start,outdoors){
  walk(path,start,outdoors)
  walk(path.slice().reverse(),start,outdoors)
}

test('All four Physics entries meet the surveyed landings and the lobby leads to the lecture rooms',()=>{
  assert.deepEqual(storeys(l),[1,2,3,4])
  assert.equal(l.doors.length,4)
  for(const gate of l.doors){
    for(const offset of [-.16,0,.16]){
      const p=d=>room(1).toRoom(local(gate.x,gate.z,gate.yaw,offset,d))
      both([[...p(-1.241),'PHY',1],p(2.84)],1,w=>{w.outdoor=phys.outdoor})
    }
  }
  both(P(1,[-17.52,153.25],[-18.7,154.061],[-23.563,154.06],[-25.731,153.169],[-28.6,153.16]))
  both(P(1,[-49.596,202.66],[-49.596,195.143],[-58.8,195.143],[-67.58,195.143],[-70.834,195.621]))
  both(P(1,[-49.698,198.307],[-52.636,198.307]))
  both(P(1,[-83.938,201.731],[-82.271,201.731],[-81.743,202.232],[-80.311,202.232]))
})

test('Stairs in the main hall and annex, two triple flights and the rooftop walk are traversable',()=>{
  const flights=[...walkFlights('PHY'),...walkReturns('PHY')]
  assert.ok(flights.length>=6)
  assert.deepEqual(flights.filter(t=>t.error),[])
  const report=headroom('PHY');assert.ok(report.lines>=31);assert.deepEqual(report.hits,[])
  for(const c of physicsCores)for(let n=c.first??1;n<c.top;n++){
    const p=(i,v,up=0)=>[...local(c.x,c.z,c.a,(c.w+c.well)*.5*c.s*i,v),'PHY',n+up]
    both([p(-1,.543),p(-1,-c.d-.523),p(1,-c.d-.523,1),p(1,.554,1)])
  }
  for(const n of [2,3]){
    both(P(n,[-28.6,219.31],[-23.821,219.31],[-23.821,221.972],[-18.145,221.972],[-18.11,222.857],
      [-14.127,222.857],[-14.128,215.038],[-7.579,215.038],[-7.22,190.233]))
  }
  for(const [z,s] of [[182.033,1],[205.211,-1]]){
    const x=-31.274,w=.595,a=z-s*.531,b=z+s*1.947
    both([...P(3,[x-w,a],[x-w,b],[x+w,b]),...P(4,[x+w,a],[x-w,a],[x-w,b],[x+1.68,b])])
  }
  // The rooftop walk returns over the fourth-floor hall. Start and end
  // under the roof so the first step is unambiguous in both directions.
  const tour=P(4,[-28.761,201.619],[-28.743,211.148],[-27.224,211.149],
    [-27.224,205.809],[-28.835,205.801],[-28.835,202.071])
  walk([...tour,...tour.slice(0,-1).reverse()])
})

test('The museum car serves seven landings and the three staggered public routes meet Physics',()=>{
  both([...E(2,[-39.488,113.433],[-36.02,113.433]),...P(1,[-28.576,113.433],[-28.576,120.231])])
  both([...E(2,[-38.868,111.443],[-34.162,111.443]),...P(2,[-34.162,113.455],[-28.587,113.455],[-28.587,119])])
  both([...E(3,[-28.694,111.443],[-24.058,111.443]),...P(3,[-24.058,113.465],[-28.581,113.465],[-28.581,119])])
  const world=new Physics(plan),scene=new SimulatedRooms(world,labels),p=new Walker(),chase=new Chase()
  const car=room(1).elevators.find(l=>l.peer)
  scene.enter(room(1))
  p.teleport(car.x,room(1).y,car.z,0)
  for(const [name,level] of [['EIT',0],['PHY',3],['EIT',2],['PHY',2],['EIT',3],['EIT',1],['PHY',1]]){
    scene.choose(level,p,chase,scene.active.l.b.ref!==name)
    assert.equal(scene.active.l.b.ref,name)
    assert.equal(scene.active.level,level)
    assert.ok(scene.liftAvailable(p))
    assert.ok(!world.blocked(p.x,p.y+.157,p.z))
  }
})

test('All 300 Physics seats see their own display, all lecterns and lobby amenities can be used',()=>{
  const sizes={'PHY 145':109,'PHY 150':63,'PHY 313':80}
  const screens=sightlines('PHY')
  assert.equal(screens.length,11)
  assert.equal(screens.filter(s=>s.owner.startsWith('PHY 235 ')).length,8)
  assert.equal(screens.reduce((sum,s)=>sum+s.seats,0),300)
  for(const s of screens){
    assert.equal(s.seats,s.owner.startsWith('PHY 235 ')?6:sizes[s.owner])
    assert.equal(s.obscured,0)
  }
  const offers=[]
  for(const n of [1,2,3,4])for(const {point,positions} of approaches(room(n))){
    assert.ok(positions.length,point.label+' unreachable')
    offers.push(point)
  }
  assert.equal(offers.filter(q=>q.label==='Start presentation').length,11)
  for(const q of ['Get a drink','Get a snack','Fill water bottle'])assert.ok(offers.some(p=>p.label===q))
  const dome=offers.find(q=>q.label==='Track Jupiter')
  for(const title of ['Track Saturn','Track the Moon','Track Jupiter']){
    dome.run(()=>{})
    assert.equal(dome.label,title)
  }
  const seats=actions(room(1)).filter(q=>q.seat!==undefined&&
    !['PHY 145','PHY 150'].includes(room(1).at(q.x,q.z)))
  const pods=actions(room(2)).filter(q=>q.seat!==undefined&&room(2).at(q.x,q.z)==='PHY 235')
  assert.ok(pods.length>=40)
  for(const {positions,centre} of approaches(room(2),pods))assert.ok(positions.length,'pod seat '+centre)
  both(P(2,[-28.591,177.971],[-34.393,177.971],[-34.393,186.539],[-28.591,186.539]))
  assert.ok(seats.length>=67)
  for(const {positions,centre} of approaches(room(1),seats))assert.ok(positions.length,'seat '+centre)
})
