import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {DamageModel} from '../damage-model/model.ts'
import {createVehicles,placements,identity} from './index.ts'
import {roadRow} from './models.ts'
import {propulsion} from './condition.ts'
import {Sockets} from '../night-light-rendering/vehicles.ts'
import {mask,intact,parkedLights,filterLights} from './projection.ts'
import {trials} from './fixtures.ts'

function setup(){
  const m=new DamageModel(),service=createVehicles(m)
  m.bindOwner('vehicle-framework')
  const units=placements.map(p=>{
    const id=identity(p.source)
    service.define(roadRow(p.body))
    const matrix=new Matrix4().makeRotationY(Math.PI/2).setPosition(5,10,2)
    const car={body:p.body,parking:{key:p.alias},coat:14474971,matrix}
    const h=service.attach(p,'first',car)
    return {id,h,matrix,car,run:trials(id,service,m),state:()=>service.read(id).condition}
  })
  return {service,sedan:units[0],utility:units[1]}
}
test('winter utility lens and pane stay independent through retry, repair and rebind',()=>{
  const {service:s,utility:u,sedan:c}=setup()
  const before=c.state()
  u.run('lamps',0)
  assert.deepEqual(u.state().lamps,[true,true])
  assert.deepEqual(s.probe(u.id).pane,['glass-front-left'])
  assert.deepEqual(u.run('break',.1),u.run('repeat',.2))
  assert.equal(u.state().breaks,1)
  assert.deepEqual(mask(u.matrix).toArray(),[-1,1,0,0])
  u.run('remove',.3)
  assert.deepEqual(s.probe(u.id),{pane:[],frame:['upright-left'],bumper:['bumper-front']})
  assert.equal(s.part(u.id,'glass-front-right').cp,100)
  u.run('lens',.5)
  assert.deepEqual(mask(u.matrix).toArray(),[1,1,1,0])
  assert.deepEqual(c.state(),before)
  assert.equal(mask(c.matrix),intact)
  s.detach(u.h)
  assert.equal(mask(u.matrix),intact)
  s.attach(placements[1],'second',u.car)
  assert.deepEqual(mask(u.matrix).toArray(),[1,1,1,0])
  s.dispose();s.dispose()
  assert.equal(mask(u.matrix),intact)
})
test('empty, refill, ready, disable and repair never silently restart',()=>{
  const {sedan:c}=setup()
  c.run('tank',0)
  assert.equal(c.run('drain',0).applied,-1)
  assert.equal(c.state().engine,'stalled')
  assert.equal(c.state().torque,0)
  assert.equal(c.run('fill',.1).applied,2)
  assert.equal(c.state().engine,'stalled')
  c.run('ignite',.2)
  assert.equal(c.state().engine,'running')
  c.run('fail',.3)
  assert.equal(c.state().engine,'disabled')
  assert.equal(c.run('ignite',.4).status,'refused')
  c.run('engine',.5)
  assert.equal(c.state().engine,'off')
  assert.equal(c.state().stores[0].amount,2)
  const pedal=c.run('pedal',.5)
  assert(pedal.pedals&&!pedal.stores.length&&pedal.meter===null)
})
test('metering endpoints, wrong source, hybrid fallback, interrupted start',()=>{
  const tank=amount=>({kind:'petrol',amount,capacity:50000})
  for(const [amount,out,add] of [[0,0,2],[1,-1,2],[49999,-2,1],[50000,-2,0]]){
    const p=propulsion([tank(amount)])
    assert.equal(p.meter(0,'Wh',1),null)
    assert.equal(p.meter(0,'petrol',.5),null)
    assert.equal(p.meter(0,'petrol',-2),out)
    assert.equal(propulsion([tank(amount)]).meter(0,'petrol',2),add)
  }
  assert.throws(()=>propulsion([{...tank(0),capacity:0}]))
  const p=propulsion([tank(1),{kind:'Wh',amount:5,capacity:10}])
  p.start(true,false);p.stop()
  assert.equal(p.read().engine,'off')
  p.start(true,true);p.meter(0,'petrol',-1)
  assert.equal(p.read().source,1)
  assert.equal(p.read().engine,'running')
})
test('release carries point velocity and one impulse, stale or blocked refit leaves it loose',()=>{
  const {service:s,sedan:c}=setup(),before=c.state()
  const q={producer:'owner',serial:1,revision:0,time:.6,op:'release',key:'bumper-front',velocity:[2,0,0],spin:[0,1,0],impulse:[12,0,0]}
  const r=s.apply(c.id,q)
  assert.equal(r.status,'accepted')
  assert.equal(s.apply(c.id,q),r)
  assert.equal(s.apply(c.id,{...q,time:.7}).reason,'conflict')
  const loose=c.state().free[0]
  assert.equal(c.state().free.length,1)
  assert.equal(loose.mass+c.state().attachedMass,before.attachedMass)
  assert(Math.abs(loose.velocity[0]-3)<1e-9&&Math.abs(loose.velocity[2]-2.368)<1e-9)
  assert.deepEqual(s.probe(c.id).bumper,[])
  const repair={producer:'owner',time:1,op:'refit',key:q.key,serial:2,revision:1,clear:false,partRevision:0,destination:'salvage'}
  assert.equal(s.apply(c.id,repair).reason,'blocked')
  assert.equal(s.apply(c.id,{...repair,serial:3,revision:0}).reason,'stale')
  assert.equal(s.apply(c.id,{...repair,serial:4,clear:true}).status,'accepted')
  assert.deepEqual(s.probe(c.id).bumper,[q.key])
  assert.equal(c.state().free.length,0)
})
test('legacy surface hits refine only the bound door and lens, and pass through missing glass',()=>{
  const m=new DamageModel(),alias=placements[1].alias
  m.bindOwner('vehicle-framework')
  const fallback={key:'cars:'+alias+'/body/left'}
  const locate=()=>fallback
  m.locate=locate
  const s=createVehicles(m),p=placements[1],id=identity(p.source)
  s.define(roadRow(1))
  s.attach(p,'page',{body:1,parking:{key:alias},coat:1,matrix:new Matrix4()})
  const hit=(...point)=>m.surface({owner:'world',id:'wall'},'wall',point)
  assert.equal(hit(-.56,.85,-2.41).key,s.part(id,'lamp-low-left').key)
  assert.equal(hit(-.8,1.39,-.2).key,s.part(id,'glass-front-left').key)
  assert.equal(hit(-.8,1.39,.16),fallback)
  trials(id,s,m)('remove',0)
  assert.equal(hit(-.8,1.39,-.2),undefined)
  assert.equal(hit(.8,1.39,-.2).key,s.part(id,'glass-front-right').key)
  s.dispose()
  assert.equal(m.locate,locate)
})

test('a parked emitter becomes a moving emitter once, preserving brake and signal channels',()=>{
  const {utility:u}=setup()
  u.car.parking.len=2.412
  u.run('lamps',0);u.run('break',.1)
  const sockets=new Sockets()
  parkedLights(sockets,u.car)
  assert.equal(sockets.rows.length,1)
  assert.equal(sockets.rows[0].face,'head')
  sockets.rows.length=0
  sockets.road({...u.car,x:5,y:10,z:2,half:2.412,brake:1},-1,1,0)
  filterLights(sockets,0,u.matrix)
  assert.deepEqual(sockets.rows.filter(f=>f.face==='head').map(f=>f.id),['road/player/1/head'])
  assert.equal(sockets.rows.filter(f=>f.face==='tail').length,2)
  assert.equal(sockets.rows.filter(f=>f.face==='indicator').length,2)
})
test('an invalid command consumes no serial and an interrupted supply retains the request',()=>{
  const {service:s,utility:u}=setup()
  const low={producer:'switch',serial:1,revision:0,time:0,op:'low',supply:false,requested:true}
  assert.equal(s.apply(u.id,{...low,supply:1}).reason,'invalid')
  assert.equal(s.apply(u.id,{...low,serial:2}).reason,'serial')
  assert.equal(s.apply(u.id,low).status,'accepted')
  assert.equal(u.state().requested,true)
  assert.deepEqual(u.state().lamps,[false,false])
  assert.equal(s.apply(u.id,{...low,supply:true,serial:2,revision:1}).status,'accepted')
  assert.deepEqual(u.state().lamps,[true,true])
})
