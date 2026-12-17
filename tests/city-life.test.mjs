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
    assert.ok(s.purchase(type))
    assert.ok(!s.purchase(type))
    const restored=new CityState(storage)
    assert.equal(restored.data.cash,45-prices[type])
    assert.ok(!restored.handoff(b.id))
    assert.ok(restored.handoff(a.id))
    assert.ok(!restored.handoff(a.id))
    const end=new CityState(storage)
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
