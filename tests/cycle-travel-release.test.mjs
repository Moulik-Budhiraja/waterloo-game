import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import ts from 'typescript'
import {Object3D,Vector2} from 'three'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'
import {BicycleService} from '../src/things/bicycle-riding/index.ts'
import {recover,solve} from '../src/things/bicycle-riding/road.ts'

const source=new URL('../src/cycles.ts',import.meta.url).href
const hooks=registerHooks({load(url,context,nextLoad){
  if(url!==source)return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ESNext}
  }).outputText}
}})
const {Cycles}=await import(source).finally(()=>hooks.deregister())

function mounted(active,allowExit=true){
  const activity=createActivity(),saddle=[]
  registerOwners(activity)
  activity.sync('transport',{support:{role:'rider',id:'cycle-'+active}})
  const p={x:0,y:0,z:0,teleport(x,y,z){Object.assign(this,{x,y,z})}}
  const cycles=Object.assign(Object.create(Cycles.prototype),{
    active,mounted:true,helmet:true,speed:0,fuel:1,guest:1,p,bike:new BicycleService(),
    vehicles:[0,1].map(()=>({at:new Vector2(),yaw:0})),
    phys:{height:()=>0,wet:()=>false,blocked:()=>true},people:()=>[],landingBlocked:()=>false,
    saddle(exit,forced){saddle.push([exit,forced]);return allowExit},save(){},changed(){}
  })
  return {cycles,p,saddle,activity}
}

for(const active of [0,1])test(`map travel releases a stationary ${active?'motorcycle':'bicycle'} rider despite blocked local exits`,()=>{
  const {cycles,p,saddle,activity}=mounted(active)
  cycles.off()
  assert.equal(cycles.message,'Exit blocked')
  assert(cycles.mounted)
  assert.deepEqual(saddle,[])

  assert(activity.can('openMenu',{owner:'map'}).allowed)
  activity.sync('map',{focus:{owner:'map',page:'map'}})
  const token=activity.begin('travel',{owner:'map',target:'50/60'})
  assert(token&&activity.commit(token,{world:true}))
  assert.equal(cycles.releaseForTravel(),true)
  assert.deepEqual([p.x,p.z],[0,0],'no intermediate local teleport')
  if(active)assert.deepEqual(cycles.vehicles[1].at.toArray(),[274.527,-255.36])
  p.teleport(50,0,60)
  assert.equal(cycles.mounted,false)
  assert.equal(cycles.active,-1)
  assert.deepEqual(saddle,active?[]:[[true,true]])
})

test('manual bicycle dismount checks both paths and retries on the second side without ending the lease',()=>{
  const {cycles,p,saddle}=mounted(0)
  const input={bicycle:{pedal:0,brake:1,steer:0}},landings=[]
  cycles.resident={lease:true}
  cycles.rideInput=input
  const teleport=p.teleport.bind(p)
  p.teleport=(x,y,z)=>{landings.push([x,y,z]);teleport(x,y,z)}
  // Both endpoints at x = ±1 are clear; only the intervening paths are blocked.
  let secondBlocked=true
  cycles.phys.blocked=x=>Math.abs(Math.abs(x)-.5)<.15&&(x<0||secondBlocked)
  cycles.off()
  assert.equal(cycles.message,'Exit blocked')
  assert.equal(cycles.mounted,true)
  assert.equal(cycles.active,0)
  assert.equal(cycles.resident.lease,true)
  assert.equal(cycles.rideInput,input)
  assert.deepEqual(saddle,[])
  assert.deepEqual(landings,[])

  secondBlocked=false
  cycles.off()
  assert.deepEqual(landings,[[1,0,0]])
  assert.deepEqual(saddle,[[true,false]])
  assert.equal(cycles.mounted,false)
  assert.equal(cycles.active,-1)
  assert.equal(cycles.rideInput,undefined)
  assert.equal(cycles.resident.lease,true)
})

test('bicycle dismount beside the plaza guest keeps the saddle until the other side clears',()=>{
  const {cycles,p,saddle}=mounted(0)
  const guest={x:275.677,y:0,z:-256.01}
  cycles.vehicles[0].at.set(guest.x+1,guest.z)
  cycles.sync()
  cycles.phys.blocked=()=>false
  cycles.people=()=>[{...guest,x:guest.x+2}]
  cycles.off()
  assert.equal(cycles.message,'Exit blocked')
  assert.equal(cycles.mounted,true)
  assert.deepEqual([p.x,p.z],[guest.x+1,guest.z])
  assert.deepEqual(saddle,[])
  cycles.people=()=>[]
  cycles.off()
  assert.deepEqual([p.x,p.z],[guest.x+2,guest.z])
  assert.deepEqual(saddle,[[true,false]])
})

test('bicycle dismount avoids station witness B and counts the officer only on foot',()=>{
  const {cycles,p,saddle}=mounted(0)
  const witness={x:53.5021,z:-432.2837},officer={x:witness.x,z:witness.z-2}
  cycles.station={residents:[witness,officer],officer,onFoot:true}
  const bike=cycles.vehicles[0]
  bike.at.set(witness.x,witness.z-1)
  bike.yaw=Math.PI/2
  p.teleport(bike.at.x,7,bike.at.y)
  cycles.phys={height:()=>7,plan:{floor:()=>7},wet:()=>false,blocked:()=>false}
  cycles.off()
  assert.equal(cycles.message,'Exit blocked')
  assert.equal(cycles.mounted,true)
  assert.deepEqual(saddle,[])
  cycles.station.onFoot=false
  cycles.off()
  assert.deepEqual([p.x,p.y,p.z],[witness.x,7,witness.z-2])
  assert.deepEqual(saddle,[[true,false]])
  assert.equal(cycles.mounted,false)
})

function panelEnvironment(t){
  for(const [key,value] of Object.entries({innerWidth:900,innerHeight:700,document:{getElementById:()=>null}})){
    const previous=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key]})
  }
}

test('Maya’s helmet handoff changes from Cancel to Finish at palm contact',t=>{
  panelEnvironment(t)
  const {cycles:c,p}=mounted(1),parts=new Map()
  // Keep the real pose and palm-contact calculation; only the visual parts need stand-ins.
  const root={getObjectByName(name){
    if(!parts.has(name))parts.set(name,Object.assign(new Object3D(),{geometry:{boundingBox:{min:{y:0},max:{y:1}}}}))
    return parts.get(name)
  }}
  const panel={hidden:false,style:{},offsetTop:0,offsetHeight:40}
  const inventory={spare:true,bagKg:3}
  Object.assign(c,{root,panel,extra:{style:{}},messageBay:1,leg:1,distance:0,segment:0,
    met:true,offered:true,hasHelmet:false,passenger:false,transition:0,exchange:0,
    resident:{title:true,licensed:true,cents:4500,inventory},enabled:()=>true,life:{},reachable:()=>true})
  p.elapsed=0
  c.vehicles[1].at.set(274.527,-255.36)
  root.getObjectByName('moto').position.set(p.x=274.527,0,p.z=-255.36)
  const tick=n=>{for(let i=0;i<n;i++)c.step(.05,{forward:0,right:0})}
  c.act(true);tick(8)
  c.refreshText()
  assert.match(panel.textContent,/R · Cancel handoff/)
  c.act()
  assert.deepEqual([c.exchange,c.hasHelmet,inventory.spare],[0,false,true])
  c.act(true);tick(8)
  c.refreshText()
  assert.match(panel.textContent,/R · Cancel handoff/)
  tick(5)
  assert.ok(c.exchange>0)
  assert.deepEqual([c.hasHelmet,inventory.spare],[true,false])
  c.refreshText()
  assert.match(panel.textContent,/R · Finish/)
  assert.doesNotMatch(panel.textContent,/Cancel handoff/)
  c.act()
  assert.deepEqual([c.exchange,c.hasHelmet,inventory.spare],[0,true,false])
  c.refreshText()
  assert.match(c.extra.textContent,/Invite Maya aboard/)
  c.act(true)
  c.refreshText()
  assert.match(panel.textContent,/R · Cancel boarding/)
  c.act()
  assert.deepEqual([c.transition,c.passenger,c.hasHelmet,inventory.spare],[0,false,true,false])
})

test('righting replaces Mount and Return with Cancel until interrupted or mounted',t=>{
  panelEnvironment(t)
  const {cycles:c}=mounted(0)
  const panel={hidden:false,style:{},offsetTop:0,offsetHeight:40}
  Object.assign(c,{active:-1,mounted:false,panel,extra:{style:{}},messageBay:0,charge:75,
    resident:{lease:true,cents:4500,inventory:{helmet:true,bagKg:3}},enabled:()=>true,life:{},near:()=>0})
  c.vehicles[0].at.set(255.031,-244.709)
  c.phys.outdoor={blocked:()=>false}
  c.bike.fall(1)
  for(let i=0;i<49;i++)recover(c)
  function check(verb,label,canReturn){
    c.refreshText()
    assert.equal(c.bicycleAction().verb,verb)
    assert.ok(panel.textContent.includes('R · '+label),panel.textContent)
    assert.equal(c.extra.hidden,!canReturn)
    if(canReturn)assert.match(c.extra.textContent,/Return bike/)
  }
  check('mount','Mount',true)
  c.act();recover(c)
  check('cancel','Cancel',false)
  c.act()
  assert.equal(c.bike.lifting,0)
  assert.equal(c.mounted,false)
  check('mount','Mount',true)
  c.act()
  for(let i=0;i<47;i++)recover(c)
  check('cancel','Cancel',false)
  recover(c)
  assert.equal(c.mounted,true)
  assert.equal(c.resident.lease,true)
  check('dismount','Dismount',false)
})

test('airborne bicycle shows status only and ignores actions until landing',t=>{
  panelEnvironment(t)
  const {cycles,saddle}=mounted(0)
  const panel={hidden:false,style:{},offsetTop:0,offsetHeight:40}
  let saves=0,changes=0
  Object.assign(cycles,{panel,extra:{style:{}},messageBay:0,speed:2,charge:75,
    resident:{lease:true,cents:4500},enabled:()=>true,life:{},save(){saves++},changed(){changes++}})
  cycles.refreshText()
  assert.match(panel.textContent,/R · Brake/)
  cycles.bike.air=true
  for(const speed of [2,0]){
    cycles.speed=speed
    cycles.refreshText()
    assert.equal(panel.disabled,true)
    assert.equal(panel.hidden,false)
    assert.match(panel.textContent,/Airborne.*45.*75%/)
    assert.doesNotMatch(panel.textContent,/R ·|Brake|Dismount/)
    cycles.act()
    cycles.act(true)
    assert.equal(cycles.bike.stopping,false)
    assert.deepEqual([changes,saves],[0,0])
    assert.deepEqual(saddle,[])
  }
  cycles.bike.land(0)
  cycles.refreshText()
  assert.equal(panel.disabled,false)
  assert.match(panel.textContent,/R · Dismount/)
  cycles.phys.blocked=()=>false
  cycles.act()
  assert.deepEqual(saddle,[[true,false]])
  assert.equal(cycles.mounted,false)
  assert.equal(saves,1)
})

test('a collision stops the bicycle mid-hop but map travel must wait for landing',()=>{
  const {cycles,p,saddle,activity}=mounted(0)
  const input={bicycle:{pedal:0,brake:0,steer:0}}
  Object.assign(cycles,{speed:2,distance:0,charge:100,rideInput:input,resident:{lease:true}})
  const {bike,phys}=cycles
  bike.patches=['asphalt','asphalt']
  const tick=()=>solve(cycles,input.bicycle,[],()=>assert.fail('unexpected crash'))
  const canTravel=()=>{
    activity.sync('world',{status:{moving:!!(cycles.speed||cycles.airborne)}})
    return activity.can('travel',{owner:'map'}).allowed
  }
  phys.blocked=()=>false
  tick() // Establish wheel contact before requesting the hop.
  bike.hop(cycles.speed)
  for(let i=0;i<28;i++)tick()
  phys.blocked=()=>true
  tick()
  cycles.sync()
  assert.equal(cycles.speed,0)
  assert.ok(bike.air&&bike.height>0)
  const pose=[p.x,p.y,p.z,bike.height,bike.vertical]
  assert.equal(canTravel(),false)
  assert.equal(cycles.releaseForTravel(),false)
  assert.deepEqual(saddle,[])
  assert.equal(cycles.mounted,true)
  assert.equal(cycles.active,0)
  assert.equal(cycles.rideInput,input)
  assert.equal(cycles.resident.lease,true)
  assert.equal(bike.air,true)
  assert.deepEqual([p.x,p.y,p.z,bike.height,bike.vertical],pose)

  for(let i=0;i<120&&bike.air;i++)tick()
  cycles.sync()
  assert.equal(bike.air,false)
  assert.equal(canTravel(),true)
  assert.equal(cycles.releaseForTravel(),true)
  assert.deepEqual(saddle,[[true,true]])
  assert.equal(cycles.mounted,false)
  assert.equal(cycles.rideInput,undefined)
  assert.equal(cycles.resident.lease,true)
})

test('a refused forced saddle release stops travel and keeps the rider mounted',()=>{
  const {cycles,p,saddle}=mounted(0,false)
  const released=cycles.releaseForTravel()
  if(released)p.teleport(50,0,60)
  assert.equal(released,false)
  assert.deepEqual(saddle,[[true,true]])
  assert.equal(cycles.active,0)
  assert(cycles.mounted)
  assert.deepEqual([p.x,p.z],[0,0])
})

test('motorcycle recovery clears the guest returning to the plaza stand',()=>{
  const {cycles,p,saddle}=mounted(1)
  cycles.passenger=true
  cycles.phys.blocked=()=>false
  cycles.recover()
  const {at}=cycles.vehicles[1]
  assert.deepEqual(at.toArray(),[274.527,-255.36])
  assert.equal(cycles.mounted,false)
  assert.equal(cycles.passenger,false)
  assert.ok(Math.hypot(p.x-275.677,p.z+256.01)>2.3)
  assert.ok(Math.abs(Math.hypot(p.x-at.x,p.z-at.y)-1)<1e-8)
  assert.deepEqual(saddle,[])
})

test('plaza motorcycle stays mounted between guest and pedestrian until the opposite path clears',()=>{
  const {cycles,p,saddle}=mounted(1)
  cycles.phys.blocked=()=>false
  cycles.people=()=>[{x:273.65,y:0,z:-254.88}]
  cycles.recover()
  assert.equal(cycles.message,'Exit blocked')
  assert.equal(cycles.mounted,true)
  assert.deepEqual([p.x,p.z],[274.527,-255.36])
  cycles.people=()=>[]
  cycles.phys.blocked=x=>Math.abs(x-274.09)<.05
  cycles.off()
  assert.equal(cycles.mounted,true,'a clear endpoint beyond an obstruction is not enough')
  cycles.phys.blocked=()=>false
  cycles.off()
  assert.equal(cycles.mounted,false)
  assert.ok(Math.hypot(p.x-273.65,p.z+254.88)<.01)
  assert.deepEqual(saddle,[])
})

test('local motorcycle recovery reports a blocked plaza exit',()=>{
  const {cycles}=mounted(1)
  cycles.recover()
  assert(cycles.mounted)
  assert.equal(cycles.message,'Exit blocked')
})
