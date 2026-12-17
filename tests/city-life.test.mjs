import {Crowd} from '../src/crowd.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import {CityState,prices} from '../src/city-state.ts'
import {systemJobs} from '../tools/world/systems.mjs'
import {apply,board} from '../tools/world/queue.mjs'
import {Driving} from '../src/driving.ts'
import {Grid,local} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {phys,site} from './world.mjs'
const a={id:1,x:45,z:43,place:'Arts Quad'},b={id:2,x:248,z:-244,place:'Plaza'}
test('one receipt survives leaving, reloads and one handoff without duplicating pay',()=>{
  let value
  const storage={getItem:()=>value,setItem:(_,s)=>value=s}
  for(const type of Object.keys(prices)){
    value=undefined
    const s=new CityState(storage)
    assert.ok(s.order(a))
    assert.ok(!s.order(b))
    assert.ok(!s.handoff(a.id))
    assert.equal(s.remember(a.id).lunchReceived,undefined)
    assert.ok(s.purchase(type))
    assert.ok(!s.purchase(type))
    const restored=new CityState(storage)
    assert.equal(restored.data.cash,45-prices[type])
    assert.ok(!restored.handoff(b.id))
    assert.ok(restored.handoff(a.id))
    assert.ok(!restored.handoff(a.id))
    assert.ok(!restored.order(a))
    const end=new CityState(storage)
    assert.equal(end.remember(a.id).lunchReceived,type)
    assert.ok(!end.order(a))
    assert.equal(end.data.work,undefined)
    assert.equal(end.data.jobs,1)
    assert.ok(end.order(b))
    assert.equal(end.data.cash,53)
    assert.equal(end.data.item,undefined)
    assert.equal(end.remember(a.id).trust,1)
  }
})
test('stolen or opened food cannot be reimbursed, and witnesses change later access',()=>{
  for(const stolen of [true,false]){
    const s=new CityState()
    s.order(a)
    s.purchase('meal',stolen)
    if(!stolen)s.data.item.left--
    assert.ok(!s.handoff(a.id))
    assert.equal(s.data.jobs,0)
  }
  const s=new CityState()
  s.incident('Assault',25,[],17)
  assert.equal(s.data.reports,0)
  assert.ok(s.remember(17).trust<0)
  assert.ok(s.access('first',false,[5,7]))
  assert.ok(s.access('first',false,[5]))
  assert.equal(s.data.reports,1)
  assert.ok(!s.access('second',true,[]))
  assert.ok(!s.order(a))
  s.repay()
  assert.equal(s.data.cash,0)
  assert.ok(!s.purchase('snack'))
  assert.ok(s.order(b,a))
  assert.ok(!s.handoff(b.id))
  assert.ok(s.handoff(a.id))
  assert.ok(!s.handoff(a.id))
  assert.ok(s.handoff(b.id))
  s.repay()
  assert.equal(s.data.owed,0)
  assert.ok(s.order(a))
  assert.ok(s.remember(7).trust<0)
})
test('paid car access is per vehicle and has no repeat charge',()=>{
  const s=new CityState()
  assert.ok(s.access('one',true,[]))
  assert.ok(s.access('one',true,[]))
  assert.equal(s.data.cash,33)
  assert.ok(s.access('two',true,[]))
  assert.equal(s.data.cash,21)
})
test('all four car bodies leave their parking collider behind only until parked again',()=>{
  const map=new Grid(52),cam=new Chase(),p=new Walker(),drive=new Driving(map,phys)
  for(const c of site.cars)map.add(c,c.x,c.z)
  for(const body of [0,1,2,3]){
    const car=site.cars.find(c=>{
      if(c.body!==body||!c.parking)return false
      const [x,z]=local(c.x,c.z,c.a,-1.55,0)
      p.teleport(x,c.y,z,c.a)
      return !phys.blocked(x,c.y+.16,z)&&drive.nearby(p)===c
    })
    assert.ok(car)
    for(let i=0;i<2;i++){
      assert.ok(drive.enter(car,p,cam))
      assert.ok(!phys.outdoor.blocked(car.x,car.y+.3,car.z,.25,1))
      assert.ok(!map.at(car.x,car.z).includes(car))
      assert.ok(drive.park(p,cam))
      assert.ok(phys.outdoor.blocked(car.x,car.y+.3,car.z,.25,1))
      assert.equal(map.at(car.x,car.z).filter(c=>c===car).length,1)
      assert.ok(!phys.blocked(p.x,p.y+.16,p.z))
    }
  }
})
test('plaza driving checks passengers, reverse steering, stopping, safe exit and re-entry',()=>{
  const map=new Grid(52),cam=new Chase(),p=new Walker(),drive=new Driving(map,phys)
  const c=site.cars.find(c=>c.parking?.key==='257.45/-246.19/1')
  map.add(c,c.x,c.z)
  p.teleport(258.8173,c.y,-246.9198,c.a)
  const {x,z,a}=c
  assert.ok(drive.enter(c,p,cam))
  const run=(forward,right=0,people=[],n=72)=>{
    for(let i=0;i<n;i++)drive.step(1/72,p,{forward,right,jump:false},cam,people)
  }
  const [u,v]=local(x,z,a,0,2.54)
  run(-1,0,[{x:u,y:c.y,z:v}])
  assert.equal(drive.distance,0)
  run(-1,.18)
  assert.ok(drive.distance>1.9&&c.a>a)
  assert.ok(!drive.park(p,cam))
  drive.braking=true
  run(0)
  assert.equal(drive.speed,0)
  assert.ok(drive.park(p,cam))
  assert.ok(drive.enter(c,p,cam))
  run(-1,0,[],90)
  assert.ok(drive.park(p,cam,true))
  assert.ok(!phys.outdoor.blocked(x,c.y+.3,z,.1,.3))
  assert.ok(phys.outdoor.blocked(c.x,c.y+.3,c.z,.1,.3))
})
test('each simulation sequence waits for grounded research and requires visual review',()=>{
  const state={tasks:[],history:[]}
  apply(state,'add',{tasks:systemJobs()},true)
  const {tasks}=board(state)
  assert.deepEqual(systemJobs(tasks),[])
  assert.ok(tasks.length>=32)
  for(const t of tasks){
    if(t.role==='research'){assert.ok(t.ready);assert.equal(t.level,'high');continue}
    assert.equal(t.level,'medium')
    assert.ok(!t.ready&&t.needsDemo)
    assert.deepEqual(t.waiting,[t.id.slice(0,-5)])
  }
})

test('plaza contacts stand clear of the storefront and parked vehicles',()=>{
  const crowd=new Crowd(phys,[])
  const pair=[...crowd.seats.around(247,-245,4)].filter(r=>r.action==='talk'&&Math.hypot(r.x-247,r.z+245)<4)
  assert.equal(pair.length,2)
  for(const {x,z} of pair){
    assert.equal(phys.blocked(x,phys.height(x,z)+.12,z,.52,1.65),false)
    for(const car of site.cars){
      if(!car.parking)continue
      const [u,v]=local(0,0,-car.a,x-car.x,z-car.z)
      assert.ok(Math.hypot(Math.max(0,Math.abs(u)-car.parking.half),Math.max(0,Math.abs(v)-car.parking.len))>.52)
    }
  }
})

test('reverse plaza walk retracts the camera below the shop signs',()=>{
  const p=new Walker(),cam=new Chase(),x=247.33,z=-244.71,yaw=Math.PI-1.1
  p.teleport(x,phys.height(x,z),z,yaw)
  cam.place(yaw,.24)
  cam.tick(0,p,phys,true)
  assert.ok(cam.arm>2&&cam.arm<4.2)
})

test('walking into either courier contact stops outside the camera fade radius and allows retreat',()=>{
  const crowd=new Crowd(phys,[])
  for(const [x,z,yaw] of [[45.34,42.96,.644],[247.2,-244.65,-1.1],[46.57,42.16,2.2]]){
    const r=[...crowd.seats.around(x,z,1)].find(r=>r.x===x&&r.z===z)
    assert.equal(r.action,'talk')
    crowd.selected=[r]
    const p=new Walker()
    p.teleport(x+Math.sin(yaw),r.y,z+Math.cos(yaw),yaw)
    for(const direction of [1,-1]){
      for(let i=0;i<32;i++){
        const {x,z}=p
        p.tick(1/60,{forward:direction,right:0,jump:false,run:false},yaw,phys)
        crowd.separateContacts(p,x,z)
        assert.ok(Math.hypot(p.x-r.x,p.z-r.z)>.68)
      }
      if(direction===1)assert.ok(Math.hypot(p.x-x,p.z-z)<.71)
      else assert.ok(Math.hypot(p.x-x,p.z-z)>1.1)
    }
  }
})

test('a gift only consumes the original unopened item against the original work',()=>{
  for(const type of ['coffee','bowl']){
    let value
    const storage={getItem:()=>value,setItem:(_,s)=>value=s}
    const s=new CityState(storage)
    s.purchase(type)
    const item=s.data.item
    s.data.item={...item}
    assert.ok(!s.share(a.id,item,undefined))
    s.data.item=item
    assert.ok(s.order(b))
    assert.ok(!s.share(a.id,item,undefined))
    const work=s.data.work
    assert.ok(!s.share(b.id,item,work))
    item.left--
    assert.ok(!s.share(a.id,item,work))
    item.left++
    item.stolen=true
    assert.ok(!s.share(a.id,item,work))
    item.stolen=false
    assert.ok(s.share(a.id,item,work))
    assert.ok(!s.share(a.id,item,work))
    const restored=new CityState(storage)
    assert.deepEqual(restored.data.work,JSON.parse(JSON.stringify(work)))
    assert.equal(restored.data.cash,45-prices[type])
    assert.equal(restored.data.jobs,0)
    assert.equal(restored.remember(a.id).trust,1)
    assert.equal(restored.remember(a.id).lunchReceived,type)
    assert.equal(restored.remember(b.id).lunchReceived,undefined)
    assert.ok(restored.purchase(type))
    assert.ok(restored.handoff(b.id))
    assert.equal(restored.data.cash,53-prices[type])
    assert.ok(!restored.order(a))
  }
})

test('Free water survives a reload without becoming an unopened lunch or a receipt',()=>{
  for(const cash of [0,1,45]){
    let value
    const store={getItem:()=>value,setItem:(_,s)=>value=s}
    const city=new CityState(store)
    city.data.cash=cash
    assert.ok(city.order(a))
    const history=[...city.data.history]
    assert.ok(city.refill())
    const item=city.data.item
    assert.equal(item.type,'drink')
    assert.equal(item.left,3)
    assert.ok(!city.refill())
    assert.ok(!city.purchase('drink'))
    assert.equal(city.data.item,item)
    const next=new CityState(store)
    assert.deepEqual(next.data.item,item)
    assert.ok(!next.share(b.id,next.data.item,next.data.work))
    assert.ok(!next.handoff(a.id))
    assert.ok(next.data.work)
    assert.equal(next.data.jobs,0)
    assert.equal(next.data.cash,cash)
    assert.deepEqual(next.data.history,history)
    next.data.item.left--
    next.save()
    const partial=new CityState(store)
    assert.ok(!partial.refill())
    assert.equal(partial.data.item.left,2)
    assert.ok(partial.data.item.refill)
  }
})

test('A refill cannot replace a paid drink or alter its reimbursement',()=>{
  const s=new CityState()
  assert.ok(s.order(a))
  assert.ok(s.purchase('drink'))
  assert.equal(s.data.cash,43)
  assert.ok(!s.refill())
  assert.ok(s.handoff(a.id))
  assert.equal(s.data.cash,53)
})
