import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {DamageModel} from '../damage-model/model.ts'
import {validate} from '../feature-modules/storage.ts'
import {createVehicles,identity,placements} from './index.ts'
import {trials} from './fixtures.ts'
import {roadRow} from './models.ts'
import {accepts,parked} from './persistence.ts'

const p=placements[1],id=identity(p.source)
function session(saved,grant=false,parts){
  const writes=[],damage=new DamageModel(parts)
  damage.bindOwner('vehicle-framework')
  const s=createVehicles(damage,undefined,saved,()=>writes.push(s.save()),()=>grant)
  s.define(roadRow(1))
  const car={body:1,coat:14474971,x:257.45,y:7.44,z:-246.19,a:0,matrix:new Matrix4().setPosition(257.45,7.44,-246.19),
    parking:{key:p.alias,half:.965,len:2.412,top:1.812,walls:[]}}
  const h=s.attach(p,'first',car)
  return {s,car,writes,damage,h,run:trials(id,s,damage)}
}
test('last lease freezes the body, stale control fails, a debit and loose part survive a cold start once',()=>{
  const {s,run,damage,h}=session()
  assert.deepEqual(s.save().units,[])
  run('lamps',0);run('lock',0);run('charge',0);run('break',0);run('bumper',0)
  const prior=s.read(id)
  s.detach(h)
  const remote=s.read(id)
  assert.equal(remote.controller,'remote')
  const q={op:'energy',kind:'Wh',delta:-5,index:0,serial:1,producer:'route',time:.1,revision:remote.condition.revision}
  assert.equal(s.apply(id,q,prior.authority),undefined)
  const receipt=s.apply(id,q,remote.authority)
  assert.equal(receipt.applied,-5)
  const data=s.save()
  validate(data)
  assert(accepts(data))
  const after=session(JSON.parse(JSON.stringify(data)),false,damage.save()).s
  assert.deepEqual(after.apply(id,q),receipt)
  const c=after.read(id).condition
  assert.equal(c.stores[0].amount,12340)
  assert(c.rear&&c.requested&&c.free.length===1)
  assert.deepEqual(c.lamps,[false,true])
  assert.equal(after.part(id,'lamp-low-left').cp,0)
  assert.deepEqual(after.probe(id).bumper,[])
  assert.equal(after.apply(id,{...q,delta:-10}).reason,'conflict')
})
test('interrupted transfer restores one projection or cancels without billing, disagreement stays protected',()=>{
  const {s,car,writes}=session(undefined,true)
  const finish=s.prepare(id,car,false)
  const prepared=writes[0]
  finish(true);finish(true)
  assert.equal(writes.length,3)
  const acknowledged=writes[1]
  for(const image of writes){validate(image);assert(accepts(image))}
  const complete=session(acknowledged,true).s
  assert.equal(complete.read(id).recovery,'completed')
  assert.equal(complete.save().units[0].sequence,1)
  assert.deepEqual(parked(complete.parkedAt(id),1,p.alias),car)
  assert.equal(session(complete.save(),true).s.read(id).recovery,'idle')
  const cancelled=session(prepared,true).s
  assert.equal(cancelled.read(id).recovery,'cancelled')
  assert.equal(cancelled.parkedAt(id),null)
  assert.equal(cancelled.save().units[0].pending,null)
  const conflict=session(prepared,false).s
  assert(conflict.protected(id))
  assert.deepEqual(conflict.save(),prepared)
  assert.equal(conflict.prepare(id,car,false),undefined)
  const fresh=session()
  fresh.s.prepare(id,fresh.car,false)
  assert.equal(session(fresh.writes[0],true).s.read(id).recovery,'completed')
})
test('guard protects bad poses, stores, receipts and duplicate rows, retaining unknown payload extensions',()=>{
  const {s,car,run}=session()
  run('charge',0);s.prepare(id,car,false)(true)
  const image=s.save()
  image.extensions={future:{version:2}}
  assert.deepEqual(session(image).s.save(),image)
  for(const corrupt of [
    r=>r.stop.matrix.pop(),r=>r.condition.store.amount=-1,r=>r.condition.receipts[0][1].signature='no',
    r=>r.condition.engine='impossible',r=>r.stop.half=Infinity,r=>r.sequence=-1
  ]){
    const bad=structuredClone(image)
    corrupt(bad.units[0])
    assert(!accepts(bad))
  }
  assert(!accepts({...image,units:image.units.concat(image.units)}))
})
test('late replacement after retry or teardown releases its own staging resources once',async()=>{
  const {s}=session()
  let resume,disposals=0
  const row=roadRow(1);row.revision++
  const stage=()=>s.replace(()=>new Promise(resolve=>{resume=()=>resolve({row,dispose(){disposals++}})}))
  const pending=stage()
  s.cancelLoad()
  assert(await s.replace(async()=>({row,dispose(){}})))
  resume();assert.equal(await pending,false)
  assert.equal(disposals,1)
  assert.equal(s.definition('utility').revision,2)
  const closing=stage()
  s.dispose();s.dispose();resume()
  assert.equal(await closing,false)
  assert.equal(disposals,2)
})
test('restart at another address restores remote authority without a car, then binds the latest state',()=>{
  const {s,run,car}=session()
  run('charge',0)
  const damage=new DamageModel()
  damage.bindOwner('vehicle-framework')
  const restored=createVehicles(damage,undefined,s.save())
  restored.define(roadRow(1))
  const remote=restored.read(id)
  assert.equal(remote.controller,'remote')
  assert.deepEqual(remote.leases,[])
  const q={op:'energy',kind:'Wh',delta:-5,index:0,serial:1,producer:'route',time:0,revision:remote.condition.revision}
  assert.equal(restored.apply(id,q,remote.authority).applied,-5)
  restored.attach(p,'home',car)
  assert.equal(restored.apply(id,{...q,serial:2,revision:2},remote.authority),undefined)
  assert.equal(restored.read(id).condition.stores[0].amount,12340)
})

import {Driving} from '../../driving.ts'
import {Grid} from '../../geo.ts'
import {Walker,Bounds} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {evict,poseOf} from './persistence.ts'
test('paused final release retires the real road handle and every wall before immediate return',()=>{
  const plan={floor:()=>0,blocks:new Grid(),terrain:{at:()=>0},data:{drives:[]}}
  const physics={plan,outdoor:new Bounds(),vehicles:new Bounds(),blocked:()=>false,wet:()=>false,height:()=>0}
  const drive=new Driving(new Grid(52),physics)
  const ctx={plan,physics,ground:{},rooms:{live:new Map()},sound:{},player:new Walker(),checkpoint(){},
    city:{drive,cam:{},motors:{update(){}}}}
  const solver=physics.bodies=new PhysicsService(liveWorld(ctx))
  const cars=solver.connectCars(ctx,[])
  const {car}=session()
  const pose=poseOf(car)
  drive.store(car)
  const handle=cars.handle(car)
  assert(solver.read(handle))
  assert(evict(drive,car))
  assert.equal(cars.owns(car),false)
  assert.equal(solver.states().length,0)
  assert.equal([...physics.outdoor.grid.around(car.x,car.z,5)].length,0)
  assert(!evict(drive,car))
  const next=parked(pose,p.body,p.alias)
  drive.store(next)
  assert.equal(solver.states().length,1)
  assert.notEqual(cars.handle(next),handle)
  assert.equal(solver.tick,0)
})

import vehicle from './thing.ts'
import {createActivity} from '../player-activity-state/index.ts'
test('area commit hands the parked SUV to remote control and rebinds with no physics tick between pages',()=>{
  const plan={floor:()=>0,blocks:new Grid(),terrain:{at:()=>0},data:{drives:[]}}
  let blocked=false
  const physics={plan,outdoor:new Bounds(),vehicles:new Bounds(),blocked:()=>blocked,wet:()=>false,height:()=>7.44}
  const drive=new Driving(new Grid(52),physics),player=new Walker()
  const city={drive,cam:{yaw:0,distance:5,place(){}},motors:{map:drive.map,update(){}},state:{data:{keys:[],taken:[]}}}
  let keys=['0_-1','1_-1'],ready
  const cleanups=[]
  const world={current:()=>({keys}),sample:()=>[p.record],on(event,fn){assert.equal(event,'ready');ready=fn;return ()=>{}}}
  const services={'world-streaming':world,'damage-model':new DamageModel(),'player-activity-state':createActivity()}
  services['player-activity-state'].register('transport',{enter:0,exit:0,control:0})
  const ctx={id:vehicle.id,plan,physics,ground:{},rooms:{live:new Map()},sound:{},player,checkpoint(){},city,
    get:id=>services[id],onCleanup:fn=>cleanups.push(fn)}
  const solver=physics.bodies=new PhysicsService(liveWorld(ctx))
  solver.connectCars(ctx,[])
  const {car}=session()
  drive.store(car)
  const {service:s,save}=vehicle.setup(ctx)
  assert.equal(s.read(id).leases.length,2)
  player.teleport(car.x-1.52,car.y,car.z,0)
  assert(city.transfers.transfer(car,false,-1,()=>drive.enter(car,player,city.cam)))
  assert(city.transfers.transfer(car,true,-1,()=>drive.park(player,city.cam)))
  const run=trials(id,s,services['damage-model'])
  run('charge',0);run('break',0);run('lock',0);run('lamps',0)
  keys=['0_-4'];ready()
  assert.equal(s.read(id).controller,'remote')
  assert.equal(solver.states().length,0)
  assert(!drive.obstacles.size)
  assert.equal([...physics.outdoor.grid.around(car.x,car.z,5)].length,0)
  assert.equal(run('debit',.1).applied,-5)
  blocked=true;keys=['0_-1','1_-1'];ready()
  assert.equal(solver.states().length,0)
  blocked=false;ready();ready()
  assert.equal(solver.states().length,1)
  assert.equal(solver.tick,0)
  assert.equal(s.read(id).controller,'local')
  assert.equal(s.read(id).condition.stores[0].amount,12340)
  assert.deepEqual(s.read(id).condition.lamps,[false,true])
  assert.equal(drive.obstacles.size,1)
  assert(accepts(save()))
  for(const fn of cleanups.reverse())fn()
})
