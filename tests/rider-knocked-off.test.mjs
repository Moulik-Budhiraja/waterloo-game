import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import ts from 'typescript'
import {Group,Vector2} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Encounters} from '../src/encounters.ts'
import {Bounds,Walker} from '../src/physics.ts'
import {BicycleService} from '../src/things/bicycle-riding/index.ts'
import {Bindings} from '../src/things/character-animation/rig.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {reconcile,registerOwners} from '../src/things/player-activity-state/live.ts'
import {hosts} from '../src/things/vehicle-framework/providers.ts'

const sources=['../src/cycles.ts','../src/things/bicycle-riding/thing.ts'].map(p=>new URL(p,import.meta.url).href)
const hooks=registerHooks({load(url,context,nextLoad){
  if(!sources.includes(url))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ESNext}
  }).outputText}
}})
globalThis.window=globalThis
globalThis.location={hostname:'test',search:''}
const [{Cycles},{default:bicycle}]=await Promise.all(sources.map(s=>import(s))).finally(()=>hooks.deregister())
const bytes=readFileSync(new URL('../public/assets/student.glb',import.meta.url))

const dt=1/60,still=()=>({forward:0,right:0,run:false,jump:false,bicycle:{pedal:0,brake:0,steer:0}})
// The player beside or on one of the city's two cycles, with the real rig,
// falls, solver, activity rules, saddle and ride. Only the map is a plain.
async function city(active){
  const model=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
  const body=new Bindings().attach('student',1,model,138),group=new Group()
  group.add(model);body.root=group
  // The car's own body is what hits people. Its footprint only stops them standing inside it.
  const avatar={group,body,bones:body.bones},p=new Walker(),footprint=new Bounds()
  const physics={plan:{floor:()=>0,terrain:{},blocks:{around:()=>[]}},vehicles:new Bounds(),walls:new Bounds(),outdoor:new Bounds(),
    furniture:new Bounds(),roof:()=>Infinity,height:()=>0,wet:()=>false,swimmable:()=>false,move:(x,z,y,dx,dz)=>[x+dx,z+dz],
    blocked(x,y,z,r=.33,t=1.79){return [this.vehicles,this.outdoor,footprint].some(b=>b.blocked(x,y,z,r,t))}}
  // Walls and parked vehicles, the cycles among them, are solid to the solver.
  const solver=physics.bodies=new PhysicsService(liveWorld({physics,ground:{},plan:physics.plan,rooms:{live:new Map()},sound:{}}))
  const activity=createActivity(),encounters=new Encounters(),seats=new Map(),log=[]
  registerOwners(activity)
  const world={drive:{},life:{},state:{data:{}},get out(){
    const f=solver.falls.player
    return f?f.phase!=='low'&&f.phase!=='expand':p.elapsed<encounters.outUntil
  }}
  const services={'player-activity-state':activity,'vehicle-framework':{occupant:a=>seats.get(a),reserve:m=>m,cancel(){},
    commit(m){m.exit?seats.delete(m.actor):seats.set(m.actor,{id:m.id});return true}}}
  const ctx={physics,avatar,player:p,controls:{input:{}},city:world,people:{selected:[],encounters},sound:{},
    signal:new AbortController().signal,get:k=>services[k],onCleanup(){},checkpoint(){}}
  solver.connectRigs(ctx)
  const c=Object.assign(Object.create(Cycles.prototype),{
    active:-1,mounted:false,helmet:true,speed:0,distance:0,charge:100,fuel:1,leg:1,guest:1,steering:0,offset:0,lateral:0,segment:0,
    footSide:-1,transition:0,exchange:0,buying:0,nozzle:0,saveTime:1e9,lastYaw:0,manualUntil:0,p,phys:physics,actor:avatar,
    chase:{yaw:0,views:{active:false},place(){}},bike:new BicycleService(),vehicles:[0,1].map(()=>({at:new Vector2(),yaw:0,roll:0})),
    people:()=>[],landingBlocked:()=>false,life:{},city:{data:{},save(){}},saves:0,save(){this.saves++},checkpoint(){},
    resident:{lease:true,started:-30,cents:900,title:true,licensed:true,inventory:{helmet:true,keys:true,bagKg:3}},
    enabled:()=>activity.can(c.mounted?'control':'enter',{owner:'transport'}).allowed&&!world.out,
    changed(){reconcile(activity,c.mounted?{role:'rider',id:'cycle-'+c.active}:undefined,undefined,undefined,
      {down:world.out,injured:world.out,moving:!!c.speed},'free')}
  })
  const fleet={moving:false}
  hosts.set(world,{cycles:c,fleet})
  c.returnMotorcycle()
  c.vehicles[0].at.copy(c.vehicles[1].at).x+=40
  bicycle.setup(ctx)
  const v=c.vehicles[active]
  p.teleport(v.at.x-Math.cos(v.yaw),0,v.at.y+Math.sin(v.yaw),0)
  for(const kind of ['down','recovered'])solver.on(kind,e=>{if(e.a.id==='player')log.push(kind)})
  solver.registerBody({owner:'test',id:'ground',mode:'static',position:[v.at.x,-.05,v.at.y],
    parts:[{id:'ground',shape:{kind:'box',half:[90,.05,90]}}]})
  let hits=0,car
  const s={c,p,v,fleet,log,solver,world,seats,activity,
    hips:()=>solver.pose(body)?.parts[0].position,
    // A 1.3 t car comes at the player from the side.
    hit(speed=8,lead=0){
      const x=Math.cos(v.yaw),z=-Math.sin(v.yaw)
      car=solver.registerBody({owner:'cars',id:'hit'+hits++,group:'car',mode:'awake',mass:1305,
        position:[p.x+5*x+lead*z,.75,p.z+5*z-lead*x],velocity:[-speed*x,0,-speed*z],orientation:[0,Math.sin(v.yaw/2+Math.PI/4),0,Math.cos(v.yaw/2+Math.PI/4)],
        parts:[{id:'body',shape:{kind:'box',half:[.9,.6,2.2]}}]})
      assert(car.ok)
    },
    clear(){car.remove();car=undefined},
    // main.ts pauses every vehicle while the solver has the player.
    frame(input=still()){
      c.changed()
      for(const b of [physics.vehicles,footprint])b.grid.cells.clear()
      c.vehicles.forEach((v,i)=>{if(i!==c.active)c.outline(v,i)})
      if(car){const {position:[x,,z]}=solver.read(car.handle);footprint.box(x,z,1.8,4.4,v.yaw+Math.PI/2,.15,1.3)}
      if(solver.falls.player)p.elapsed+=dt
      else{
        if(!c.step(dt,input))p.elapsed+=dt
        group.position.set(p.x,p.y,p.z);group.rotation.y=p.heading
        group.updateMatrixWorld(true)
      }
      solver.falls.prepare(dt);solver.advance(dt)
    },
    // Run until the player has stood up again, and return where the body lay.
    fall(){
      let lay
      for(let i=0;i<600&&!log.includes('recovered');i++){
        s.frame()
        if(solver.falls.player)lay=s.hips()
      }
      assert(log.includes('recovered'),'never knocked down')
      for(let i=0;i<60;i++)s.frame()
      return lay
    }}
  return s
}
const ride=(s,speed)=>{
  s.c.perform(false)
  assert(s.c.mounted&&s.seats.size===(s.c.active===0?1:0))
  for(let i=0;i<600&&s.c.speed<speed;i++)s.frame({...still(),forward:1,bicycle:{pedal:speed<3?.35:1,brake:0,steer:0}})
}
function landed(s,lay){
  const {c,p,v,log}=s,bike=[v.at.x,v.at.y]
  assert.equal(c.mounted,false)
  assert.equal(c.active,-1)
  assert.equal(s.seats.size,0)
  assert(Math.hypot(p.x-lay[0],p.z-lay[2])<.35,'stands away from where the body lay')
  assert(Math.hypot(p.x-bike[0],p.z-bike[1])>.5,'back at the bike')
  assert.deepEqual(log,['down','recovered'])
  assert(s.activity.can('move',{owner:'walker'}).allowed)
}

for(const speed of [0,2])test(`a cyclist hit by a car at ${speed} m/s stays where they fell and can ride again`,async()=>{
  const s=await city(0),{c,p,v}=s
  ride(s,speed)
  const {lease,started,cents}=c.resident
  s.hit()
  landed(s,s.fall())
  assert(Math.hypot(p.x-v.at.x,p.z-v.at.y)<12,'the bike is out of reach')
  assert.equal(c.bike.events.filter(e=>e.name==='crash').length,1)
  assert.deepEqual([c.resident.lease,c.resident.started,c.resident.cents],[lease,started,cents])
  // Walk back, lift it and ride on.
  s.clear()
  const at=v.at.clone()
  p.teleport(at.x-Math.cos(v.yaw),0,at.y+Math.sin(v.yaw),0)
  c.perform(false)
  for(let i=0;i<60;i++)s.frame()
  assert(c.mounted&&c.active===0&&!c.bike.fallen)
  assert(v.at.distanceTo(at)<1e-6)
  for(let i=0;i<120;i++)s.frame({...still(),forward:1,bicycle:{pedal:1,brake:0,steer:0}})
  assert(v.at.distanceTo(at)>1)
  assert.equal(c.resident.lease,lease)
})

test('a cyclist who lands against the fallen bike gets up without a key, clear of it',async()=>{
  for(const [speed,hit,lead] of [[0,12,-.6],[0,12,0],[4,12,-.6],[4,12,0]]){
    const s=await city(0),{c,p,v,solver}=s
    ride(s,speed)
    s.hit(hit,lead+c.speed*4/hit)
    for(let i=0;i<180&&!solver.falls.player;i++)s.frame()
    assert(solver.falls.player,'never knocked down')
    // The car drives on, so only the bike is left beside the rider.
    s.clear()
    let time=0
    for(;solver.falls.player&&time<10;time+=dt)s.frame()
    assert(time<4,'still down after '+time.toFixed(1)+' s')
    s.frame()
    assert.equal(c.mounted,false,'back on the bike')
    assert(!c.phys.blocked(p.x,.06,p.z,.29,1.68),'stood up inside the bike')
    assert(Math.hypot(p.x-v.at.x,p.z-v.at.y)<12)
  }
})

test('a cyclist who rides into the car at speed is counted as one crash',async()=>{
  const s=await city(0),{c,v}=s
  ride(s,5)
  // A parked car straight ahead.
  const x=v.at.x-7*Math.sin(v.yaw),z=v.at.y-7*Math.cos(v.yaw)
  c.phys.outdoor.box(x,z,4.4,1.8,v.yaw,0,1.4)
  assert(s.solver.registerBody({owner:'cars',id:'parked',group:'car',mode:'static',position:[x,.75,z],
    orientation:[0,Math.sin(v.yaw/2),0,Math.cos(v.yaw/2)],parts:[{id:'body',shape:{kind:'box',half:[2.2,.6,.9]}}]}).ok)
  for(let i=0;i<600&&!s.log.includes('recovered');i++)s.frame({...still(),forward:1,bicycle:{pedal:1,brake:0,steer:0}})
  assert.deepEqual(s.log,['down','recovered'])
  assert.equal(c.bike.events.filter(e=>e.name==='crash').length,1)
  assert.equal(c.mounted,false)
})

test('a motorcyclist hit by a car stays where they fell and rides on from there',async()=>{
  const s=await city(1),{c,p,v}=s
  ride(s,1.5)
  for(let i=0;i<120;i++)s.frame({...still(),forward:1})
  const {distance}=c
  assert(distance>2,'the ride must be under way')
  s.hit()
  landed(s,s.fall())
  const at=v.at.clone(),gone=c.fuel
  assert(Math.hypot(p.x-at.x,p.z-at.y)<12,'the motorcycle is out of reach')
  s.clear()
  p.teleport(at.x-Math.cos(v.yaw),0,at.y+Math.sin(v.yaw),0)
  for(let i=0;i<3&&!c.mounted;i++)c.perform(false)
  assert(c.mounted&&c.active===1)
  s.frame()
  assert(v.at.distanceTo(at)<1e-6,'remounting moved the motorcycle')
  for(let i=0;i<30;i++)s.frame({...still(),forward:1})
  const moved=v.at.distanceTo(at)
  assert(moved>.2&&moved<2,'rode on '+moved+' m')
  assert(c.fuel<gone&&c.distance>=distance)
})

test('the passenger of the used car is inside it, so traffic cannot knock them off the drive',async()=>{
  const s=await city(0)
  // Away from the bike, which would take the blow.
  s.p.teleport(s.p.x-15,0,s.p.z,0)
  s.fleet.moving=true
  s.hit()
  for(let i=0;i<120;i++)s.frame()
  assert.deepEqual(s.log,[])
  s.clear()
  s.fleet.moving=false
  s.hit()
  s.fall()
  assert.deepEqual(s.log,['down','recovered'],'on foot the same car must still connect')
})

// A car left standing on the fallen bike, as the solver sees both.
const solid=s=>s.solver.overlap({kind:'sphere',radius:.1},{position:[s.v.at.x,.6,s.v.at.y]},{accepts:['world'],actors:false}).length>0
function cover(s){
  const {v,solver}=s,x=Math.cos(v.yaw),z=-Math.sin(v.yaw)
  const car=solver.registerBody({owner:'cars',id:'over',group:'car',mode:'awake',mass:1305,position:[v.at.x+1.9*x,.75,v.at.y+1.9*z],
    orientation:[0,Math.sin(v.yaw/2+Math.PI/4),0,Math.cos(v.yaw/2+Math.PI/4)],parts:[{id:'body',shape:{kind:'box',half:[.9,.6,2.2]}}]})
  assert(car.ok,car.reason)
  return {stays(n,name){
    const [x,y,z]=solver.read(car.handle).position
    for(let i=0;i<n;i++){
      s.frame()
      const [u,h,w]=solver.read(car.handle).position
      assert(Math.hypot(u-x,w-z)<.1&&Math.abs(h-y)<.15,name+': the bike threw the car to '+[u-x,h-y,w-z].map(k=>k.toFixed(2)))
    }
    assert(!solid(s),name+': solid under a car')
  },leave(){
    car.remove()
    for(let i=0;i<3;i++)s.frame()
    assert(solid(s),'still loose with no car near')
    // The next car stops against it.
    const next=solver.registerBody({owner:'cars',id:'next',group:'car',mode:'awake',mass:1305,position:[v.at.x+6*x,.75,v.at.y+6*z],velocity:[-4*x,0,-4*z],
      orientation:[0,Math.sin(v.yaw/2+Math.PI/4),0,Math.cos(v.yaw/2+Math.PI/4)],parts:[{id:'body',shape:{kind:'box',half:[.9,.6,2.2]}}]})
    for(let i=0;i<120;i++)s.frame()
    const [u,,w]=solver.read(next.handle).position
    assert((u-v.at.x)*x+(w-v.at.y)*z>2.3,'drove through the bike')
    assert(solid(s))
    next.remove()
  }}
}
for(const active of [0,1])test(`a car on top of fallen cycle ${active} is never thrown off it`,async()=>{
  const s=await city(active),{c,v,solver}=s
  ride(s,1)
  s.hit()
  for(let i=0;i<180&&!solver.falls.player;i++)s.frame()
  assert(solver.falls.player,'never knocked down')
  for(let i=0;i<30;i++)s.frame()
  s.clear()
  const car=cover(s)
  for(let i=0;i<600&&solver.falls.player;i++)s.frame()
  assert(!solver.falls.player)
  car.stays(120,'after standing up')
  // A reload makes new cycles and forgets that this one was loose.
  s.v=c.vehicles[active]={...v,at:v.at.clone()}
  car.stays(120,'after a reload')
  car.leave()
})

for(const active of [0,1])test(`cycle ${active} never turns solid round someone standing in it`,async()=>{
  for(const end of [-1,0,1])for(const who of ['player','resident']){
    const s=await city(active),{c,p,v}=s,name=who+' at '+end
    const along=[Math.sin(v.yaw),Math.cos(v.yaw)],resident={x:p.x+9,y:0,z:p.z}
    c.people=()=>[resident]
    // `off` metres to the side of one end, or of the middle.
    const put=(off,q=end*.6)=>{
      const x=v.at.x+q*along[0]+off*along[1],z=v.at.y+q*along[1]-off*along[0]
      if(who==='player')p.teleport(x,0,z,0);else Object.assign(resident,{x,z})
    }
    for(const off of [0,.3,-.55]){
      put(off)
      for(let i=0;i<5;i++)s.frame()
      assert(!solid(s),`${name}: solid round them, ${off} m off`)
    }
    // Someone on a deck above it is not in the way. Nor is anyone beside it.
    if(who==='resident'){put(0);resident.y=3}
    else put(1)
    s.frame()
    assert(solid(s),name+': still loose')
  }
})

test('light loose boxes all round a fallen rider do not keep them down',async()=>{
  for(const mass of [3,14]){
    const s=await city(0),{solver}=s
    ride(s,.9)
    s.hit()
    for(let i=0;i<180&&!solver.falls.player;i++)s.frame()
    s.clear()
    let boxes=0,time=0
    for(;solver.falls.player&&time<10;time+=dt){
      s.frame()
      if(boxes||!(solver.falls.player?.supported>.25))continue
      // Ten of them, each as close to the body as it fits.
      const [x,,z]=s.hips()
      for(let k=0;k<10;k++)for(let a=k*Math.PI/5,d=.4;d<1.2;d+=.04)
        if(solver.registerBody({owner:'loose',id:'box'+k,mode:'awake',mass,position:[x+d*Math.sin(a),.235,z+d*Math.cos(a)],
          orientation:[0,Math.sin(a/2),0,Math.cos(a/2)],parts:[{id:'box',shape:{kind:'box',half:[.15,.225,.09]}}]}).ok){boxes++;break}
    }
    assert.equal(boxes,10)
    assert(time<4,`still down among ${mass} kg boxes after ${time.toFixed(1)} s`)
  }
})
