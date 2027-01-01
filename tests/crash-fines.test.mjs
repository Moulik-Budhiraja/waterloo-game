// What a crash costs the driver. The solver, car, bodies, damage, wallet and city are the shipped ones.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {Group,Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {world} from './wallet-world.mjs'
import {Bindings} from '../src/things/character-animation/rig.ts'
import {Driving} from '../src/driving.ts'
import {Encounters} from '../src/encounters.ts'
import {Grid} from '../src/geo.ts'
import {Bounds,Walker} from '../src/physics.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {chassis} from '../src/things/physics-and-ragdoll/wheels.ts'
import {DamageModel} from '../src/things/damage-model/model.ts'
import {impacts} from '../src/things/damage-model/impacts.ts'

const css=registerHooks({load:(url,ctx,next)=>url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,ctx)})
const {Connections}=await import('../src/connections.ts')
css.deregister()

const bytes=readFileSync(new URL('../public/assets/student.glb',import.meta.url)),dt=1/60
async function student(){
  const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  const body=new Bindings().attach('student',1,model,138),group=new Group()
  group.add(model);body.root=group
  return {group,body,bones:body.bones,model}
}
// Someone stands in front of the player's car, and a witness stands beside the road.
async function road(t,x,z){
  const plan={floor:()=>.4,blocks:new Grid(),terrain:{at:()=>.4},data:{drives:[]},at:()=>undefined}
  const physics={plan,outdoor:new Bounds(),vehicles:new Bounds(),walls:new Bounds(),blocked:()=>false,wet:()=>false,
    height:()=>.4,roof:()=>Infinity,move:(x,z,y,dx,dz)=>[x+dx,z+dz]}
  const drive=new Driving(new Grid(52),physics),cam={yaw:0,distance:5,place(){}},p=new Walker(),shop=world()
  const avatar=await student(),person=await student(),encounters=new Encounters(),model=new DamageModel()
  t.after(()=>shop.stop())
  person.group.position.set(x,.4,z);person.group.updateMatrixWorld(true)
  const victim={id:100068,x,y:.4,z,a:0,action:'walk',actor:{id:100068,person}},witness={id:100067,x:4,y:.4,z:-8,a:0,action:'walk'}
  const people={selected:[victim,witness],encounters,phys:physics}
  const ctx={plan,physics,ground:{},rooms:{live:new Map()},sound:{},player:p,avatar,controls:{input:{}},checkpoint(){},onCleanup(){},people}
  const city=ctx.city=Object.assign(Object.create(Connections.prototype),{state:shop.city,p,drive,cam,motors:{update(){}},
    crowd:{...people,flee:new Map(),dogs:{visible:new Map()}},life:{visible:()=>true},panel:{hidden:true},notify(){},
    damage:model,satchels:{air:new Map()}})
  const solver=physics.bodies=new PhysicsService(liveWorld(ctx)),cars=solver.connectCars(ctx)
  cars.fixture();solver.connectRigs(ctx)
  encounters.model=model;encounters.bound=true;model.bindOwner('physics-and-ragdoll')
  const bridge=impacts(ctx,solver,model)
  solver.on('impact',bridge.impact)
  for(const k of ['recovered','low','down'])solver.on(k,e=>{if(e.a.id==='player'&&k!=='down')model.returned();else bridge.actor(e)})
  for(const k of ['contactEnd','removed','fault'])solver.on(k,bridge.end)
  let touches=0
  const collision=city.collision
  city.collision=(r,vx,vz,solved,...rest)=>{if(solved)touches++;return collision.call(city,r,vx,vz,solved,...rest)}
  drive.impact=(r,vx,vz)=>city.collision(r,vx,vz)
  const car={x:0,y:.4,z:0,a:0,body:0,coat:123,matrix:new Matrix4().makeTranslation(0,.4,0),
    parking:{key:'0/0/0',half:.907,len:2.368,top:1.493,walls:[]}}
  drive.map.add(car,0,0);p.teleport(-1.52,.4,0,0)
  assert(drive.enter(car,p,cam))
  solver.registerBody({id:'plate',owner:'lab',mode:'static',position:[0,.35,-40],parts:[{id:'plate',shape:{kind:'box',half:[40,.05,90]}}]})
  return {city:shop.city,d:shop.city.data,victim:victim.id,drive,solver,touches:()=>touches,
    speed(v){
      const h=cars.handle(car),s=solver.read(h)
      solver.impulseAt(h,s.position,[0,0,(-v-s.velocity[2])*s.mass]);drive.speed=v
    },
    run(seconds,forward=0){
      for(let n=0;n<seconds*60;n++){
        physics.vehicles.grid.cells.clear()
        drive.step(dt,p,{forward:typeof forward==='function'?forward():forward,right:0,jump:false},cam,[])
        solver.falls.prepare(dt);cars.prepare(dt);solver.advance(dt);cars.finish(dt);model.advance(dt)
      }
    }}
}
const bill=s=>[s.d.owed,s.d.reports,s.d.people[s.victim]?.hits??0]

test('a car that rolls into the person it knocked down has crashed once',async t=>{
  let again=0
  for(const [v,x] of [[10,0],[10,.5],[12,0]]){
    const s=await road(t,x,-7)
    s.speed(v);s.run(6)
    again+=s.touches()-1
    assert.deepEqual(bill(s),[45,1,1],`${v} m/s, ${x} m off centre, touched ${s.touches()} times`)
    s.city.money.post('Test pay',10000,'test');s.city.repay()
    assert.equal(s.d.reports,0)
    assert(s.city.apologize(s.victim),'one crash can be forgiven once it is paid')
  }
  assert(again>0,'at least one of these cars has to touch them twice')
})
test('a stopped driver is not fined for the person another car pushes them into',async t=>{
  for(const [v,pedal] of [[5,0],[9,0],[5,1]]){
    const s=await road(t,0,-3.4)
    s.run(.5)
    assert(s.solver.registerBody({...chassis('other',0,[0,1.2265,6.2],0),owner:'cars',velocity:[0,0,-v]}).ok)
    s.run(3,()=>s.drive.shoved===undefined?0:pedal)
    assert(s.touches()>0,'the pushed car has to reach them')
    assert.deepEqual(bill(s),pedal?[45,1,1]:[0,0,0],`hit from behind at ${v} m/s with the accelerator ${pedal?'down':'up'}`)
  }
})
test('a push excuses the driver for a moment and only until they pull away',()=>{
  const drive=new Driving(new Grid(52),{})
  assert.equal(drive.pushed(10),false)
  drive.pressed=9;drive.shoved=10
  assert.equal(drive.pushed(12.9),true)
  assert.equal(drive.pushed(13),false)
  drive.pressed=10.5
  assert.equal(drive.pushed(11),false)
})

function street(t){
  const shop=world(),encounters=new Encounters(),p={x:0,y:0,z:0,heading:0,elapsed:10},victim={id:100068,x:0,y:0,z:-2,a:0,action:'seated'}
  t.after(()=>shop.stop())
  encounters.model=new DamageModel();encounters.bound=true
  const city=Object.assign(Object.create(Connections.prototype),{state:shop.city,p,drive:{pressed:10},life:{visible:()=>true},
    crowd:{encounters,selected:[victim,{id:100067,x:3,y:0,z:-2,a:0,action:'walk'}],dogs:{visible:new Map()},flee:new Map()},
    panel:{hidden:true},notify(){},damage:encounters.model})
  return {d:shop.city.data,victim:victim.id,city,encounters,
    hit(at,speed,mine=true){p.elapsed=at;return city.collision(victim,0,-speed,undefined,'vehicle',mine)}}
}
test('driving at somebody on the ground after a pause is another crash',t=>{
  const s=street(t)
  s.hit(10,6)
  assert.deepEqual(bill(s),[45,1,1])
  s.hit(10.4,1)
  s.city.drive.pressed=13;s.hit(13,1)
  assert.deepEqual(bill(s),[45,1,1],'2.6 s on the accelerator is the same crash')
  s.hit(20,1)
  assert.deepEqual(bill(s),[45,1,1],'so is a car nobody has accelerated since')
  s.city.drive.pressed=23;s.hit(23.5,1)
  assert.deepEqual(bill(s),[90,2,2])
})
test('a later hit that kills somebody who was only hurt still counts, once',t=>{
  const s=street(t)
  s.hit(10,6)
  assert.equal(s.encounters.active.get(s.victim).fatal,false)
  s.hit(10.5,30)
  assert.equal(s.encounters.active.get(s.victim).fatal,true)
  assert.deepEqual(s.d.incidents.map(i=>[i.description,i.fine]),[['Vehicle collision',45],['Fatal collision',160]])
  s.city.drive.pressed=20;s.hit(20,30)
  assert.equal(s.d.incidents.length,2)
})
test('the player answers for hitting somebody traffic had already knocked down',t=>{
  const s=street(t)
  s.hit(10,6,false)
  assert.deepEqual(bill(s),[0,0,0])
  s.hit(10.5,2)
  assert.deepEqual(bill(s),[45,1,1])
})
