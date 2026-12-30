import test from 'node:test'
import assert from 'node:assert/strict'
import {occupancy,roadTransfers} from './occupancy.ts'
import {roadRow} from './models.ts'
import {residents} from './residents.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {Driving} from '../../driving.ts'
import {Bounds} from '../../physics.ts'
import {Grid} from '../../geo.ts'

for(const barrier of ['pane','floor'])test('two arrivals and a '+barrier,()=>{
  const f=residents('unit',roadRow(1))
  assert.deepEqual(f.run('race'),[true,false])
  assert.equal(f.run(barrier),false)
  assert.deepEqual(f.read().held,[])
  f.run('clear')
  assert(f.run('retry')&&f.run('contact'))
  assert.equal(f.run('stale'),false)
  assert.equal(f.read().occupants[0].actor,'S')
  assert(f.run('loss'))
  assert.equal(f.run('loss'),false)
  assert.deepEqual(f.read().releases,[[0,0,0]])
})

test('failed unstore never debits, failed authorization returns parked body',()=>{
  const drive=new Driving(new Grid(52),{outdoor:new Bounds(),blocked:()=>false})
  const car={x:0,y:0,z:0,a:0,parking:{key:'test',half:.965,len:2.412,top:1.812}}
  const p={x:-1.61,y:0,z:0}
  drive.store(car)
  let calls=0
  const authorize=()=>{calls++;return false}
  const unstore=drive.unstore
  drive.unstore=()=>false
  assert(!drive.enter(car,p,{},authorize))
  assert.equal(calls,0)
  drive.unstore=unstore
  assert(!drive.enter(car,p,{},authorize))
  assert.equal(calls,1)
  assert.equal(drive.car,undefined)
  assert.deepEqual(drive.map.at(0,0),[car])
  assert(drive.phys.outdoor.blocked(.96,.2,0,.3,1))
})

test('contact failure keeps support and a fresh action can leave',()=>{
  const s=occupancy(),a=createActivity(),car={parking:{key:'x'}}
  a.register('transport',{enter:0,exit:0,control:0})
  const t=roadTransfers(s,a,k=>k)
  assert(t.transfer(car,false,-1,()=>true))
  assert(t.exit(car,1))
  assert(!t.transfer(car,true,1,()=>false))
  assert.equal(a.read().body,'driving')
  assert.equal(s.manifest('x').held.length,0)
  assert(t.exit(car,-1))
  assert(t.transfer(car,true,-1,()=>true))
  assert.equal(a.read().body,'idle')
  assert.equal(s.occupant('player'),null)
})

for(const speed of [-.551,.551,-.55,.55])test('fresh road exit at '+speed+' m/s',()=>{
  const drive=new Driving(new Grid(52),{outdoor:new Bounds(),height:()=>0,blocked:()=>false,wet:()=>false})
  drive.car={x:0,y:0,z:0,a:0,parking:{key:'test',half:.965,len:2.412,top:1.812}}
  drive.speed=speed
  const brake=Math.abs(speed)>.55
  assert.equal(drive.brakeBeforeExit,brake)
  assert.equal(drive.park({teleport(){}},{}),!brake)
  assert.equal(!!drive.car,brake)
})
