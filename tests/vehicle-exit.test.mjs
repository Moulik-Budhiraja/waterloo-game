import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {Cabins} from '../src/cabins.ts'
import {CityState} from '../src/city-state.ts'
import {Controls} from '../src/input.ts'
import {Driving} from '../src/driving.ts'
import {Grid,local} from '../src/geo.ts'
import {Bounds,Physics,Walker} from '../src/physics.ts'
import {widths,lengths,roofs} from '../src/road-contact.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {bindings} from '../src/things/vehicle-framework/bindings.ts'
import {hosts,providers} from '../src/things/vehicle-framework/providers.ts'
import {register,examples} from '../src/things/vehicle-enter-and-exit/fittings.ts'
import {DamageModel} from '../src/things/damage-model/model.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {PlayerController} from '../src/things/player-controller/controller.ts'
import passage from '../src/things/vehicle-enter-and-exit/thing.ts'
import {Entry} from '../src/things/vehicle-enter-and-exit/entry.ts'
import {createVehicles,placements} from '../src/things/vehicle-framework/index.ts'
import {parking} from '../src/things/vehicle-framework/parking.ts'
import {roadRow} from '../src/things/vehicle-framework/models.ts'
import {roadTransfers} from '../src/things/vehicle-framework/occupancy.ts'

function vehicle(seated=true,device,body=1,live=false){
  const player=new Walker()
  const physics={plan:{terrain:{},floor:()=>0,blocks:new Grid(16)},height:()=>0,roof:()=>Infinity,
    swimmable:()=>false,wet:()=>false,blocked:()=>false,outdoor:new Bounds(),walls:new Bounds()}
  if(live)Object.assign(physics,{move:Physics.prototype.move,blocked:Physics.prototype.blocked,
    vehicles:new Bounds(),coach:new Bounds(),parcels:new Bounds(),furniture:new Bounds()})
  const world=live?liveWorld({physics,plan:physics.plan,rooms:{live:new Map()},ground:{finished:()=>0},sound:{}}):undefined
  const bodies=physics.bodies=new PhysicsService(world)
  new PlayerController(player,physics,bodies,()=>{})
  const damage=new DamageModel(),activity=createActivity()
  damage.bindOwner('vehicle-framework')
  activity.register('transport',{enter:0,exit:0,control:0})
  const service=createVehicles(damage),placement=live?parking.find(p=>p.alias&&p.body===body):placements[1]
  service.define(roadRow(body))
  const car={body,coat:0,x:0,y:0,z:0,a:0,matrix:new Matrix4(),
    parking:{key:placement.alias,half:widths[body],len:lengths[body],top:roofs[body],walls:[]}}
  const {id}=service.attach(placement,'road',car)
  const drive=new Driving(new Grid(52),physics),cam={distance:4,place(){}}
  const traffic=live==='traffic'
  if(traffic)car.parking.key='driver/76'
  const transfers=roadTransfers(service,activity,traffic?providers(undefined,drive,1).identify:()=>id)
  const city={p:player,drive,cam,transfers,activity,state:{data:{}},motors:{split:()=>()=>{},update(){}},
    crowd:{selected:[],encounters:{active:new Map()}},notify(){},clear(){},
    leave:(travel,side,v,clear)=>transfers.transfer(car,true,side,()=>drive.park(player,cam,travel,side,v,clear))}
  if(live)bodies.connectCars({city,player,physics,plan:physics.plan,ground:physics.plan.terrain,checkpoint(){}})
  drive.store(car)
  player.teleport(-1.61,0,.16,0)
  if(seated)assert(transfers.transfer(car,false,-1,()=>drive.enter(car,player,cam)))
  const services={'vehicle-framework':service,'player-activity-state':activity}
  const controls=Object.assign(device??Object.create(Controls.prototype),{activity,input:{},keys:new Set(),stickX:0,stickY:0})
  const ctx={city,physics,player,controls,get:key=>services[key],sound:{},avatar:{group:{scale:{setScalar(){}}}}}
  services['interaction-arbitration']={register:()=>()=>{}}
  const entry=live==='input'?passage.setup({...ctx,signal:new AbortController().signal,onCleanup(){}}).service:new Entry(ctx)
  function block(x,half){
    const b=bodies.registerBody({id:'panel'+x,owner:'fixture',mode:'static',position:[x,.9,.16],
      parts:[{id:'panel',shape:{kind:'box',half:[.05,.9,half]}}]})
    assert(b.ok)
    return b.remove
  }
  function frame(fps){
    const n=Math.ceil(72/fps)
    for(let k=0;k<n;k++)entry.step(1/fps/n)
    // As in main, the previous frame's door stays in the grid until the
    // next transport update, including during the first standing query.
    physics.vehicles.grid.cells.clear()
    entry.presentExit()
    bodies.cars.prepare(1/fps)
    bodies.advance(1/fps)
    bodies.cars.finish(1/fps)
  }
  function play(fps){
    for(let i=0;i<fps*3&&entry.active;i++)frame(fps)
    assert(!entry.active)
  }
  return {player,city,controls,drive,entry,car,service,block,cabins:new Cabins([],{}),physics,frame,play}
}

for(const passage of [true,false])for(const wide of [true,false])
  test((passage?'car share':'cabins')+' exit uses '+(wide?'the far door':'a later spot at the same door')+' when the controller rejects the first spot',()=>{
    const {player,city,drive,entry,car,service,block,cabins}=vehicle()
    // A solver body can block the capsule without appearing in the legacy wall grid.
    block(-1.61,wide?1:.01)
    assert.equal(player.standY(-1.61,0,.16),undefined)
    if(passage){
      assert(entry.beginExit(car,cabins,'keyboard'))
      for(let i=0;i<240&&entry.active;i++)entry.step(1/60)
    }else{
      cabins.exit(city)
      for(let i=0;i<120&&cabins.exiting;i++){player.elapsed+=1/60;cabins.step({},player,city)}
    }
    assert.equal(drive.car,undefined)
    assert.equal(service.occupant('player'),null)
    assert.equal(player.x,wide?1.61:-1.61)
    assert.equal(player.z,wide?.16:.47)
  })

for(const passage of [true,false])for(const who of ['station officer','waiting guest'])
  test((passage?'car share':'cabins')+' keeps control when a '+who+' blocks the last exit',()=>{
    const {entry,car,service,cabins,city,drive,player,block}=vehicle()
    const seat=service.occupant('player'),person={x:-1.61,y:0,z:.16}
    if(who==='station officer')city.crowd.station={residents:[person],officer:person,onFoot:true}
    else hosts.set(city,{cycles:{waitingGuest:person}})
    const clear=block(1.61,1)
    const exit=()=>{
      if(passage)return entry.beginExit(car,cabins,'keyboard')
      cabins.exit(city)
      return !!cabins.exiting
    }
    assert.equal(exit(),false)
    assert.equal(service.occupant('player'),seat)
    assert.deepEqual(service.manifest(seat.id).held,[])
    assert.equal(city.activity.can('control',{owner:'transport'}).allowed,true)
    assert.equal(drive.braking,false)
    clear()
    assert.equal(exit(),true)
    for(let i=0;i<150&&(entry.active||cabins.exiting);i++){
      if(passage)entry.step(1/60)
      else{player.elapsed+=1/60;cabins.step({},player,city)}
    }
    assert.equal(service.occupant('player'),null)
    assert.deepEqual([player.x,player.z],[1.61,.16])
  })

for(const passage of [true,false])
  test((passage?'car share':'cabins')+' exit steps past a station witness beside the first foothold',()=>{
    const {entry,car,service,cabins,city,player,block}=vehicle()
    block(-1.61,1)
    city.crowd.station={residents:[{x:2.18,y:0,z:.14}]}
    if(passage)assert.equal(entry.beginExit(car,cabins,'keyboard'),true)
    else{cabins.exit(city);assert(cabins.exiting)}
    for(let i=0;i<150&&(entry.active||cabins.exiting);i++){
      if(passage)entry.step(1/60)
      else{player.elapsed+=1/60;cabins.step({},player,city)}
    }
    assert.equal(service.occupant('player'),null)
    assert.deepEqual([player.x,player.z],[1.61,.47])
  })

test('a rear passenger checks the actual rear landing for a standing resident',()=>{
  const {player,entry,drive,car,service,cabins,city,play}=vehicle(false,undefined,1,true)
  Object.assign(service,bindings(service,providers(undefined,drive),()=>true))
  entry.fixture=register(service,car,examples.family)
  player.teleport(-1.61,0,1.02,0)
  const choice=entry.preview(car,true)
  assert.ok(choice)
  entry.start(choice,()=>true)
  play(60)
  assert.equal(service.occupant('player')?.passage,'rear-left')
  city.crowd.selected.push({...choice.landing,action:'walk',actor:{person:{group:{visible:true}}}})
  assert(entry.beginExit(car,cabins,'keyboard'))
  play(60)
  assert.equal(service.occupant('player'),null)
  assert.deepEqual([player.x,player.z],[1.61,1.02])
})

test('blocked exits keep the seat and the player can retry after a door clears',()=>{
  const {entry,car,service,block,cabins}=vehicle()
  const seat=service.occupant('player')
  const clear=block(-1.61,1)
  block(1.61,1)
  assert.equal(entry.beginExit(car,cabins,'keyboard'),false)
  assert.equal(service.occupant('player'),seat)
  assert.deepEqual(service.manifest(seat.id).held,[])
  clear()
  assert(entry.beginExit(car,cabins,'keyboard'))
  entry.step(.4)
  block(-1.61,1)
  for(let i=0;i<180&&entry.active;i++)entry.step(1/60)
  assert.equal(entry.active,false)
  assert.equal(service.occupant('player'),seat)
  assert.deepEqual(service.manifest(seat.id).held,[])
})

for(const axis of [0,1])test('fresh gamepad movement on axis '+axis+' cancels entry before paying for the car',()=>{
  const {controls,entry,car,service,drive}=vehicle(false)
  let calls=0
  function sample(value){
    controls.pad=()=>axis?[0,value]:[value,0]
    controls.tick(1/60,{arrows(){}})
  }
  sample(.7)
  const choice=entry.preview(car)
  assert(choice)
  entry.start(choice,()=>{calls++;return true})
  assert(entry.active)
  for(const value of [.7,.7,0,.2]){
    sample(value)
    entry.step(.1)
    assert(entry.active,'ignore held movement until neutral and allow the threshold')
  }
  sample(-.21)
  assert.equal(controls.input.forward,0)
  assert.equal(controls.input.right,0)
  for(let i=0;i<100&&entry.active;i++)entry.step(1/60)
  assert.equal(calls,0)
  assert.equal(entry.active,false)
  assert.equal(drive.car,undefined)
  assert.equal(service.occupant('player'),null)
  assert.deepEqual(service.manifest(choice.id).held,[])
})

for(const passage of [true,false])test((passage?'car share':'cabins')+' keeps the chosen foothold if a nearer one clears mid-exit',()=>{
  const {player,city,drive,entry,car,service,block,cabins}=vehicle()
  const clear=block(-1.61,.01)
  if(passage){
    assert(entry.beginExit(car,cabins,'keyboard'))
    entry.step(.45)
    clear()
    for(let i=0;i<120&&entry.active;i++)entry.step(1/60)
  }else{
    cabins.exit(city)
    player.elapsed+=1
    cabins.step({},player,city)
    assert.equal(player.z,.47)
    clear()
    player.elapsed+=.35
    cabins.step({},player,city)
  }
  assert.equal(drive.car,undefined)
  assert.equal(service.occupant('player'),null)
  assert.equal(player.z,.47)
})

test('a late obstacle cannot redirect a cabin exit onto a pedestrian at another foothold',()=>{
  const {player,city,drive,car,service,block,cabins}=vehicle()
  const seat=service.occupant('player')
  cabins.exit(city)
  assert.equal(cabins.exiting.v,.16)
  player.elapsed+=1
  cabins.step({},player,city)
  block(-1.61,.01)
  // Outside the reserved landing, inside the radius of the next unreserved one.
  city.crowd.encounters.active.set(7,{x:-1.61,y:0,z:.97})
  player.elapsed+=.35
  cabins.step({},player,city)
  assert.equal(drive.car,car)
  assert.equal(service.occupant('player'),seat)
  assert.deepEqual(service.manifest(seat.id).held,[])
  assert.deepEqual([player.x,player.z],[car.x,car.z])
})

for(const late of [false,true])test('a post inside the front door swing blocks '+(late?'payment if it arrives mid-entry':'the entry offer'),()=>{
  const {entry,drive,car,service}=vehicle(false)
  const {outdoor}=drive.phys
  drive.phys.blocked=outdoor.blocked.bind(outdoor)
  const post=()=>outdoor.circle(-1.93,-.61,.025,0,1.5)
  const choice=entry.preview(car)
  assert(choice,'the parked car must not block its own door')
  if(!late){
    post()
    assert(drive.landing(-1,car),'the post is between the three coarse door probes')
    assert.equal(entry.preview(car),undefined)
    return
  }
  let paid=0
  entry.start(choice,()=>{paid++;return true})
  entry.step(.25)
  assert(entry.active)
  post()
  for(let i=0;i<120&&entry.active;i++)entry.step(1/60)
  assert.equal(paid,0)
  assert.equal(drive.car,undefined)
  assert.equal(service.occupant('player'),null)
  assert.deepEqual(service.manifest(choice.id).held,[])
})

function inputDevice(t){
  const node=()=>Object.assign(new EventTarget(),{firstElementChild:{style:{}},classList:{toggle(){}},after(){},
    setPointerCapture(){},hasPointerCapture:()=>false})
  const jump=node()
  globalThis.document=Object.assign(new EventTarget(),{getElementById:id=>id==='jump'?jump:node(),createElement:node,hasFocus:()=>true})
  globalThis.window=new EventTarget()
  globalThis.HTMLButtonElement=globalThis.HTMLElement=class{}
  t.after(()=>{delete globalThis.document;delete globalThis.window;delete globalThis.HTMLButtonElement;delete globalThis.HTMLElement})
  return {jump,device:new Controls({interrupt(){}},()=>false,()=>{},()=>{})}
}

for(const age of [.1,.45,1])test('the touch jump button cancels only unpaid car entry at '+age+' s',t=>{
  const {device,jump}=inputDevice(t)
  const {entry,controls,drive,car,service,city}=vehicle(false,device)
  city.activity.register('walker',{move:0,jump:0,run:0,look:0})
  let paid=0
  const choice=entry.preview(car)
  entry.start(choice,()=>{paid++;return true})
  entry.step(age)
  assert(entry.active)
  const down={pointerType:'touch',pointerId:3,button:0,preventDefault(){}}
  jump.onpointerdown(down)
  jump.onpointerup({...down,type:'pointerup'})
  controls.tick(1/60,{arrows(){}})
  for(let i=0;i<140&&entry.active;i++)entry.step(1/60)
  assert.equal(paid,age<.9?0:1)
  assert.equal(drive.car,age<.9?undefined:car)
  assert.equal(entry.active,false)
  assert.equal(controls.vertical,undefined)
  assert(!controls.input.jump,'the cancel tap cannot launch the walker')
  assert.deepEqual(service.manifest(choice.id).held,[])
})

test('car entry uses the clear foothold where the player stands and keeps it when the first one clears',()=>{
  const {entry,drive,car,player,block}=vehicle(false)
  player.teleport(-1.61,0,.47,0)
  const clear=block(-1.61,.01)
  assert.equal(player.standY(-1.61,0,.16),undefined)
  const choice=entry.preview(car)
  assert.equal(choice?.landing.v,.47)
  entry.start(choice,()=>true)
  entry.step(.25)
  clear()
  for(let i=0;i<100&&entry.active;i++)entry.step(1/60)
  assert.equal(drive.car,car)
})

test('a solver body occupying the chosen stance before payment cancels entry',()=>{
  const {entry,drive,car,service,block}=vehicle(false)
  let paid=0
  const choice=entry.preview(car)
  entry.start(choice,()=>{paid++;return true})
  entry.step(.31)
  block(-1.61,.01)
  for(let i=0;i<100&&entry.active;i++)entry.step(1/60)
  assert.equal(paid,0)
  assert.equal(drive.car,undefined)
  assert.equal(service.occupant('player'),null)
  assert.deepEqual(service.manifest(choice.id).held,[])
})

for(const fps of [30,60,120])for(const sign of [-1,1])for(const body of [0,1,2,3,'fitted'])
  test('live door clears the '+(sign<0?'driver':'passenger')+' on model '+body+' at '+fps+' fps',()=>{
    const {player,entry,drive,car,service,cabins,play}=vehicle(false,undefined,body==='fitted'?1:body,true)
    if(body==='fitted'){
      Object.assign(service,bindings(service,providers(undefined,drive),()=>true))
      entry.fixture=register(service,car,examples.family)
    }
    player.teleport(sign*1.61,0,.16,0)
    let paid=0
    const choice=entry.preview(car)
    assert(choice)
    entry.start(choice,()=>{paid++;return true})
    play(fps)
    assert.equal(paid,1)
    assert.equal(service.occupant('player')?.passage,sign<0?'front-left':'front-right')
    assert(entry.beginExit(car,cabins,'keyboard'))
    play(fps)
    assert.equal(service.occupant('player'),null)
    assert.equal(drive.car??entry.passengerCar,undefined)
    assert.deepEqual(service.manifest(choice.id).held,[])
    assert.equal(player.x,sign*1.61)
  })

function bump(physics,car,speed){
  const bodies=physics.bodies,handle=bodies.cars.handle(car)
  const {position,mass}=bodies.read(handle)
  assert(bodies.impulseAt(handle,position,[0,0,mass*speed]).ok)
}

for(const sign of [-1,1])for(const shift of ['car','walker'])test('no charge after the '+shift+' shifts away from the reserved stance on side '+sign,()=>{
  const {entry,car,player,city,service,physics,frame,block,play}=vehicle(false,undefined,1,true)
  city.state=new CityState({getItem:()=>null,setItem(){}})
  player.teleport(sign*1.61,0,shift==='car'?-1.25:.16,0)
  const q=entry.preview(car)
  assert(q)
  let charges=0
  entry.start(q,()=>{charges++;return city.state.access(q.key,true,[])})
  if(shift==='car'){
    for(let i=0;i<5;i++)frame(60)
    bump(physics,car,-3.25)
    for(let i=0;i<58;i++)frame(60)
    assert(Math.abs(car.z)>.04)
    physics.outdoor.circle(sign*1.61,.4,.025,0,1.5)
  }else{
    for(let i=0;i<50;i++)frame(60)
    player.x+=sign*.03
    block(sign*1.96,.01)
    assert.equal(player.standY(player.x,player.y,player.z),undefined)
    assert.equal(player.standY(q.landing.x,0,q.landing.z),0)
  }
  play(60)
  assert.equal(charges,0)
  assert.equal(city.state.data.cash,45)
  assert.equal(service.occupant('player'),null)
  assert.deepEqual(service.manifest(q.id).held,[])
})

for(const fps of [30,60,120])test('traffic car bumped toward a pedestrian during exit keeps the seat until clear at '+fps+' fps',async()=>{
  const {registerHooks}=await import('node:module')
  const css=registerHooks({load(url,context,next){
    return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,context)
  }})
  const {Connections}=await import('../src/connections.ts').finally(()=>css.deregister())
  const {player,city,drive,entry,car,service,physics,cabins}=vehicle(true,undefined,1,'traffic')
  city.leave=Connections.prototype.leave.bind(city)
  assert(!entry.bound(car))
  const {bodies}=physics,seat=service.occupant('player')
  const people=city.crowd.encounters.active
  people.set(77,{x:-1.61,y:0,z:.92,mode:'down'})
  function exit(hit){
    cabins.exit(city)
    assert.equal(cabins.exiting.v,.16)
    for(let i=0;i<2*fps&&cabins.exiting;i++){
      player.elapsed+=1/fps
      physics.vehicles.grid.cells.clear()
      if(hit&&i===Math.round(.1*fps))bump(physics,car,3.25)
      cabins.step({},player,city)
      bodies.cars.prepare(1/fps)
      bodies.advance(1/fps)
      bodies.cars.finish(1/fps)
    }
    assert(!cabins.exiting)
    assert.deepEqual(service.manifest(seat.id).held,[])
  }
  exit(true)
  assert(Math.abs(.92-(car.z+.16))<.62,'the moving landing reaches the pedestrian')
  assert.equal(service.occupant('player'),seat)
  assert.equal(drive.car,car)
  people.clear()
  exit(false)
  assert.equal(service.occupant('player'),null)
  assert.equal(drive.car,undefined)
  assert.deepEqual([player.x,player.z],local(car.x,car.z,car.a,-1.61,.16))
})

for(const mode of ['unpaid','paid','suspended','touch suspended','modified','exit'])
  test('Space and touch car cancellation respect the current phase and HUD — '+mode,t=>{
    const {device,jump}=inputDevice(t)
    const {entry,city,controls,drive,car,service,cabins,frame,play}=vehicle(false,device,1,'input')
    city.activity.register('walker',{move:0,jump:0,run:0,look:0})
    let charged=0
    const events=[],q=entry.preview(car)
    entry.subscribePassage(e=>events.push(e.event))
    entry.start(q,()=>{charged++;return true})
    if(mode==='exit'){
      play(60)
      assert(entry.beginExit(car,cabins,'keyboard'))
    }
    for(let i=0;i<(mode==='paid'?60:27);i++)frame(60)
    assert(entry.active)
    if(mode.includes('suspended')){
      controls.suspended=true
      controls.clear()
    }
    if(mode==='touch suspended'){
      const down={pointerType:'touch',pointerId:1,preventDefault(){}}
      jump.onpointerdown(down)
      jump.onpointerup({...down,type:'pointerup'})
    }else window.dispatchEvent(Object.assign(new Event('keydown'),{code:'Space',ctrlKey:mode==='modified'}))
    controls.tick(1/60,{arrows(){}})
    play(60)
    assert.equal(events.at(-1),mode==='unpaid'||mode==='exit'?'cancelled':'finished')
    assert.equal(charged,mode==='unpaid'?0:1)
    assert.equal(drive.car,mode==='unpaid'?undefined:car)
    assert.equal(!!service.occupant('player'),mode!=='unpaid')
    assert.deepEqual(service.manifest(q.id).held,[])
    assert(!controls.input.jump)
  })

test('an unobstructed car approach checks the stationary door once per frame, then rechecks before payment',()=>{
  const {entry,car,physics,play}=vehicle(false,undefined,1,true)
  let calls=0,paid=0
  const blocked=physics.blocked.bind(physics)
  physics.blocked=(...args)=>{calls++;return blocked(...args)}
  entry.start(entry.preview(car),()=>{paid++;return true})
  calls=0
  play(60)
  assert.equal(paid,1)
  // 54 frames to seat contact plus a fresh payment check. Allow 25
  // barrier probes each, including the landing and vehicle proximity.
  assert(calls<=55*25,'too many clear-path probes: '+calls)
})

test('a post appearing between substeps must block payment even before the next physics frame',()=>{
  const {entry,car,physics,service,frame}=vehicle(false,undefined,1,true)
  let paid=0
  const q=entry.preview(car)
  entry.start(q,()=>{paid++;return true})
  for(let i=0;i<53;i++)frame(60)
  entry.step(1/120)
  physics.vehicles.circle(-1.93,-.61,.025,0,1.5)
  entry.step(1/120)
  assert.equal(paid,0)
  assert.equal(service.occupant('player'),null)
  assert.deepEqual(service.manifest(q.id).held,[])
})
