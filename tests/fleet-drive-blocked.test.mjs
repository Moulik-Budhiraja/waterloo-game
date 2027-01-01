import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {Group} from 'three'
import {phys,plan} from './world.mjs'
import {CityState} from '../src/city-state.ts'
import {initial,settle,stops} from '../src/fleet.ts'
import {Walker} from '../src/physics.ts'
import {Traffic} from '../src/traffic.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'
import {select} from '../src/things/world-streaming/index.ts'
import {Controller} from '../src/things/junction-control-and-signal-timing/index.ts'
import {ticket} from '../src/things/junction-control-and-signal-timing/adapters.ts'
import {fleetGate,fleetGates} from '../src/things/junction-control-and-signal-timing/fleet.ts'
import {columbia} from '../src/things/junction-control-and-signal-timing/layout.ts'
import {compile} from '../src/things/junction-control-and-signal-timing/plan.ts'

// Only the scenery is stubbed: people, car meshes and the model loader.
const three=import.meta.resolve('three'),host=new URL('../src/fleet-world.ts',import.meta.url).href
const scenery={
  './people.ts':`import {Group} from '${three}'
    export class Person{group=new Group();bones={};resident(){return this}pose(){}}`,
  './motors.ts':`import {Object3D} from '${three}'
    export const rolling=()=>{},chassisShade=()=>Object.assign(new Object3D(),{setMatrixAt(){},instanceMatrix:{}})`,
  './fleet-grade.ts':`import {Matrix4} from '${three}'
    export const suspension=()=>()=>new Matrix4()`,
  './things/level-of-detail/cold.ts':`import {Group,Mesh,BoxGeometry} from '${three}'
    export async function loadCold(){
      const scene=new Group()
      for(const n of ['fleet','visitor-sedan','visitor-utility','visitor-hatch'])scene.add(Object.assign(new Mesh(new BoxGeometry()),{name:n}))
      return {scene}
    }`
}
const hooks=registerHooks({
  resolve:(name,context,next)=>scenery[name]&&context.parentURL===host?{url:'scenery:'+name,shortCircuit:true}:next(name,context),
  load:(url,context,next)=>url.startsWith('scenery:')?{format:'module',shortCircuit:true,source:scenery[url.slice(8)]}:next(url,context)
})
globalThis.window=globalThis
globalThis.addEventListener??=()=>{}
const {installFleet}=await import(host).finally(()=>hooks.deregister())

const dt=1/15
// A player who has bought and registered the used car, standing at its door
// in the plaza, about to drive to the fuel stop. `lane` fills the road.
async function drive(lane=()=>{}){
  let state=initial(),n=0
  for(const action of ['talk','offer','inspect','buy','register'])
    state=settle(state,{id:'step'+n++,revision:state.revision,action,minute:600,epoch:state.epoch})
  const wallet=new CityState({getItem:()=>null,setItem(){}})
  wallet.data.fleet=state
  const p=new Walker(),spots=[],camera={distance:4,yaw:0,place(){}},activity=createActivity()
  registerOwners(activity)
  const site={plan,physics:phys,animate(){},
    interact(x,y,z,label,run,radius){const q={x,y,z,label,run,radius};spots.push(q);return q}}
  const fleet=await installFleet(site,{bins:[{}],group:new Group()},p,new Group(),wallet,()=>true,()=>600,camera,
    {group:new Group()},()=>activity)
  const [,,,,x,,z]=stops.plaza
  p.teleport(x,phys.height(x,z),z,.5)
  const s={fleet,p,activity,camera,time:0,
    label:()=>door.label,
    // The player presses the key at the car. Resolves with the seconds it took.
    async go(limit=400){
      const from=s.time
      void door.run()
      await null
      assert(fleet.moving,'the drive must start')
      assert(!activity.can('move',{owner:'walker'}).allowed)
      while(fleet.moving&&s.time-from<limit){
        phys.vehicles.grid.cells.clear()
        lane(s)
        fleet.collide()
        for(let i=0;i<4;i++)fleet.step(dt/4)
        s.time+=dt
      }
      // Let the purchase record and the activity rules catch up.
      for(let i=0;i<20;i++)await new Promise(setImmediate)
      return s.time-from
    }}
  const door=spots.find(q=>q.radius>0&&Math.hypot(q.x-x,q.z-z)<.01)
  return s
}
const box=(x,z,w,d,traffic=false)=>{
  for(const wall of phys.vehicles.box(x,z,w,d,0,phys.height(x,z),1.5))if(traffic)wall.traffic=true
}
// The city bike where the report left it, 2.5 m behind the car.
const bike=()=>box(262.2,-243.4,.6,1.7)
// Ten metres on, in the court.
const ahead=traffic=>box(281,-253,2,2,traffic)
// The real lights beside the fuel stop.
function lights(t){
  const c=new Controller(compile(plan.data,columbia),Date.parse('2026-10-06T13:00:00-04:00'),0)
  fleetGates.set(phys,fleetGate(c))
  t.after(()=>fleetGates.delete(phys))
  return c
}
const atLine=p=>Math.hypot(p.x-182,p.z+753.4)<3
function arrived(s){
  assert(!s.fleet.moving,'still driving')
  assert.equal(s.fleet.read().location,'shell')
  assert(Math.hypot(s.p.x-stops.shell[4],s.p.z-stops.shell[6])<.01)
  assert(s.activity.can('move',{owner:'walker'}).allowed)
}

test('a bike left behind the used car gives the controls back, and the drive works once it is moved',async()=>{
  let left=true
  const s=await drive(()=>{if(left)bike()}),before=structuredClone(s.fleet.read())
  const took=await s.go()
  assert(!s.fleet.moving,'the player is still locked in')
  assert(took<12,'locked for '+took+' s')
  assert(Math.hypot(s.p.x-stops.plaza[4],s.p.z-stops.plaza[6])<.01,'put down at '+[s.p.x,s.p.z])
  for(const [intent,owner] of [['move','walker'],['enter','transport'],['travel','travel']])
    assert(s.activity.can(intent,{owner}).allowed,intent+' is still refused')
  assert.deepEqual(s.fleet.read(),before,'a trip that never happened was recorded')
  assert.equal(s.camera.distance,4)
  assert.deepEqual(s.fleet.position,stops.plaza,'the car is back in its bay')
  assert.match(JSON.stringify(s.label()),/blocked/i)
  // Nothing was moved, so the same happens again and not something worse.
  assert(await s.go()<12)
  assert.deepEqual(s.fleet.read(),before)
  left=false
  await s.go()
  arrived(s)
  assert.doesNotMatch(JSON.stringify(s.label()),/blocked/i)
})

test('the scripted drive waits for traffic and for anything else that moves on',async()=>{
  const clear=await drive(),alone=await clear.go()
  arrived(clear)
  // A queue that stands for a minute, and something unmarked that is gone in four seconds.
  for(const [traffic,seconds] of [[true,60],[false,4]]){
    const s=await drive(({time})=>{if(time<seconds+8)ahead(traffic)}),took=await s.go()
    arrived(s)
    assert(took>=alone-1)
  }
})

test('a queue that never clears ends the drive too',async()=>{
  // Traffic stuck for good behind a crashed car, creeping half a metre at a time.
  const s=await drive(({time})=>box(281+Math.min(3,time*.02),-253,2,2,true)),before=structuredClone(s.fleet.read())
  const took=await s.go(600)
  assert(!s.fleet.moving,'the player is still locked in')
  assert(took<250,'locked for '+took+' s')
  assert.deepEqual(s.fleet.read(),before)
  assert(s.activity.can('move',{owner:'walker'}).allowed)
})

test('the scripted drive arrives in the real traffic',async()=>{
  const traffic=new Traffic(phys),rail={closed:()=>false}
  const s=await drive(({p})=>traffic.tick(dt,p,rail))
  traffic.transfer(select(s.p.x,s.p.z))
  for(let i=0;i<200;i++){s.p.elapsed+=.1;traffic.tick(.1,s.p,rail)}
  await s.go()
  arrived(s)
})

test('a light that never changes ends the drive, and the longest red does not',async t=>{
  const c=lights(t)
  let red=0
  // Rush hour, and the light turns red as the car reaches the line.
  const waited=await drive(({p})=>{
    c.phase.pending=true
    if(!red&&atLine(p))c.reset(c.phase.instant,0,true,{peak:true})
    if(atLine(p))red+=dt
    c.step(dt)
  })
  await waited.go()
  arrived(waited)
  assert(red>50,'the car only waited '+red+' s')

  // A car broken down in the junction holds every light at red.
  const stuck=ticket(c,'stop:0:2','stuck','traffic')
  const s=await drive(()=>c.step(dt)),before=structuredClone(s.fleet.read())
  assert(c.observe(stuck,'stop:0:2',true))
  const took=await s.go(600)
  assert(!s.fleet.moving,'the player is still locked in')
  assert(took<250,'locked for '+took+' s')
  assert.deepEqual(s.fleet.read(),before)
  assert(s.activity.can('move',{owner:'walker'}).allowed)
  // Once it is towed away the same trip works.
  c.observe(stuck,'stop:0:2',false)
  await s.go()
  arrived(s)
})

test('a drive that ends past the lights does not hold them red',async t=>{
  const c=lights(t)
  let entered=false
  const s=await drive(()=>{
    c.step(dt)
    entered||=c.occupancy().length>0
    box(189,-782,2,2)
  })
  await s.go()
  assert(!s.fleet.moving,'the player is still locked in')
  assert(entered,'the car never reached the junction')
  assert.equal(s.fleet.read().location,'plaza')
  assert.deepEqual(c.occupancy(),[])
})
