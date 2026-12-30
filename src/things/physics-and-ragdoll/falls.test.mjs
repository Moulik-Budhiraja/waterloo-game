import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,Quaternion as Q,Vector3 as V} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Bindings,sampleBody} from '../character-animation/rig.ts'
import {recover} from '../character-animation/transfer.ts'
import {Walker} from '../../physics.ts'
import {Encounters} from '../../encounters.ts'
import {PhysicsService} from './service.ts'
import {dt} from './body.ts'
import {settledPose} from './fall-lab.ts'
import {pitch,roll,yaw} from './anatomy.ts'
import {bounded} from './articulation.ts'
import {ease,riseTrack} from './rise.ts'
import {offered,settled} from './falls.ts'

const near=(a,b,e=.000001)=>assert(Math.abs(a-b)<=e,a+' != '+b)
const loaded=async name=>{
  const bytes=await readFile('public/assets/'+name+'.glb')
  const model=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
  const h=new Bindings().attach(name,1,model,138)
  const group=new Group();group.add(model);h.root=group
  return {group,body:h}
}
async function setup(){
  const avatar=await loaded('student'),h=avatar.body
  const p=new Walker(),s=new PhysicsService()
  const physics={bodies:s,blocked:()=>false,roof:()=>Infinity,height:()=>0,move:(x,z,y,dx,dz)=>[x+dx,z+dz]}
  const ctx={physics,avatar,player:p,controls:{input:{}},city:{drive:{},life:{},state:{data:{}}},
    people:{selected:[],encounters:new Encounters()}}
  const falls=s.connectRigs(ctx)
  const place=(id,position,half,mode='static')=>{
    const result=s.registerBody({owner:'tests',id,mode,position,parts:[{id,shape:{kind:'box',half}}]})
    assert(result.ok,result.reason);return result
  }
  const plate=place('plate',[0,-.05,0],[8,.05,12])
  const events=[],markers=[]
  s.on('*',e=>{if(['down','interrupted','lift','low','brace','recovered','fault'].includes(e.kind))events.push(e)})
  h.listeners.add(e=>markers.push(e))
  function advance(t){
    for(let n=0;n<Math.round(t/dt);n++){
      p.elapsed+=dt
      falls.prepare(dt);s.advance(dt)
    }
  }
  function flat(up){
    settledPose(h,up,new V())
    assert(s.bindRig(avatar));assert(s.knockDown(h,undefined,true))
  }
  const times=kind=>events.filter(e=>e.kind===kind).map(e=>e.time)
  return {avatar,p,physics,h,s,advance,events,markers,ctx,falls,plate,place,flat,times}
}
test('9. Inclusive central estimate, stable and airborne boundaries, marked easing',()=>{
  for(const speed of [0,3.19,3.2,3.21])near(offered(speed,75,0,0),speed)
  near(offered(9,75,1/1480,.1),9*1.1*1480/1555)
  assert(settled(.349,.999));assert(!settled(.35,.5));assert(!settled(.2,1))
  for(const [t,w] of [[-1,0],[0,0],[.5,.5],[1,1],[2,1]])near(ease(t),w)
})
test('9. Moving scaled rig keeps the full pose, mass shares, inherited spin and one impulse',async()=>{
  const {h,p,avatar,s,markers,advance,events}=await setup()
  avatar.group.scale.set(1.06,1.02,1.02)
  h.bones.Chest.scale.y=1.011
  sampleBody(h,0)
  p.elapsed=.01;avatar.group.position.x=.02
  h.bones.ArmL.rotation.x=.04
  const pose=sampleBody(h,p.elapsed)
  assert.equal(s.bindRig(avatar),h)
  assert(!s.knockDown(h,[239.25,0,0]))
  assert(!h.controlled)
  assert(s.knockDown(h,[240,0,0]))
  const state=s.pose(h)
  assert.equal(state.parts.length,15);assert.equal(state.joints,14)
  near(state.parts.reduce((a,b)=>a+b.mass,0),75)
  near(state.parts[0].velocity[0],2+240/12)
  near(state.parts.find(b=>b.parts[0]==='ArmL').spin[0],4,.001)
  for(const [n,m] of Object.entries(pose)){
    const actual=n==='Actor'?avatar.group:h.bones[n]
    actual.matrixWorld.elements.forEach((v,i)=>near(v,m.elements[i]))
  }
  advance(dt)
  const first=h.history.at(-1).pose
  const snapshot=Object.fromEntries(Object.entries(first).map(([n,m])=>[n,m.toArray()]))
  advance(2*dt)
  // The physics scratch pose is rewritten every tick. Neither the
  // animation history nor a previously read pose may alias its matrices.
  assert.notDeepEqual(h.history.at(-1).pose.Hips.toArray(),snapshot.Hips)
  for(const [n,m] of Object.entries(first))assert.deepEqual(m.toArray(),snapshot[n])
  assert.equal(markers.filter(m=>m.type==='takeover').length,1)
  assert.equal(events.filter(e=>e.kind==='down').length,1)
  assert(s.pose(h).error<.01)
  assert(s.driveJoint(h,'ArmL',pitch(.15)))
  s.dispose();assert(!h.controlled);assert.equal(s.pose(h),null)
})
test('joint bounds resist extension and twist without blocking the return',()=>{
  const limits={elbow:2.62,knee:2.79}
  for(const side of ['L','R']){
    for(const [part,sign,max] of [['Fore',1,145],['Shin',-1,140]]){
      const cut=q=>bounded(part+side,q,limits).angleTo(new Q())
      near(cut(pitch(-.4*sign)),0);near(cut(pitch(3*sign)),max*Math.PI/180)
      near(cut(pitch(.5*sign)),.5);near(cut(roll(.5)),0)
    }
    near(bounded('Hand'+side,yaw(1.6),limits).angleTo(new Q()),Math.PI/4)
    near(bounded('Arm'+side,roll(2.9),limits).angleTo(new Q()),115*Math.PI/180)
  }
  near(bounded('ShinL',pitch(-2),{...limits,knee:1}).angleTo(new Q()),1)
})
test('11. Supported front and back, rise markers, exactly one return',async()=>{
  for(const up of [false,true]){
    const {flat,advance,events,markers,falls,times}=await setup()
    flat(up)
    advance(1.15)
    assert.deepEqual(events.map(e=>e.kind),['down','brace','lift','recovered'])
    assert.equal(events[1].reason,up?'up':'down')
    near(times('brace')[0],.2,dt);near(times('lift')[0],.6,dt);near(times('recovered')[0],1.15,dt)
    assert(!falls.player);assert.equal(markers.filter(e=>e.type==='returned').length,1)
  }
})
test('both palms and both toes plant on their own tread at lift',async()=>{
  for(const up of [false,true])for(const sign of [-1,1]){
    const {s,h,avatar,plate,place,advance,times}=await setup()
    plate.remove()
    place('low',[-1.52*sign,.35,-3],[1.5,.05,2.5])
    place('high',[1.48*sign,.49,-3],[1.5,.05,2.5])
    settledPose(h,up,new V(0,.54,-3))
    assert(s.bindRig(avatar)&&s.knockDown(h,undefined,true))
    while(s.tick<300&&!times('lift').length)advance(dt)
    assert.equal(times('lift').length,1)
    const plants=s.pose(h).plants
    assert.deepEqual(plants.map(p=>p.name),['palmL','palmR','ballL','ballR'])
    for(const {point:[x,y,z]} of plants){
      const hit=s.ray([x,y+.2,z],[x,y-.3,z],{owner:'tests'})[0]
      assert.equal(hit.part,x*sign<0?'low':'high')
      near(y,hit.point[1],.005)
    }
  }
})
test('11. Reimpact invalidates old completion and uses one supported deadline',async()=>{
  const {flat,advance,h,s,falls,times,markers}=await setup()
  flat(false)
  const old=falls.player.token
  advance(.3)
  assert.equal(falls.player.phase,'brace')
  assert(s.knockDown(h,[240,0,0]))
  assert.equal(recover(old,1.15),undefined)
  advance(3.2)
  assert.equal(times('interrupted').length,1)
  assert.equal(markers.filter(e=>e.type==='returned').length,1)
  assert(!falls.player)
})
test('11. Low movement keeps the head under the ceiling and expands on removal',async()=>{
  const {flat,advance,falls,h,p,place,times}=await setup()
  const ceiling=place('ceiling',[0,.95,0],[7,.05,10])
  flat(false)
  advance(2.5)
  falls.input({right:0,forward:1,run:true},0)
  advance(.6)
  assert.equal(falls.player.phase,'low');assert(p.z<-2)
  assert(h.bones.Head.matrixWorld.elements[13]<.74)
  ceiling.remove()
  for(let i=0;i<66;i++){
    advance(dt)
    for(const foot of [h.bones.FootL,h.bones.FootR])for(const z of [-.2,.074])
      assert(new V(0,-.094,z).applyMatrix4(foot.matrixWorld).y>-.005)
  }
  near(p.speed,5.8);near(p.vz,-5.8)
  assert(!falls.player);assert.equal(times('recovered').length,1)
})
test('12. Walker passes the final incoming speed before correction, including equality, excluding ride and water',async()=>{
  const {p,physics}=await setup()
  const hits=[]
  p.hardLanding=()=>hits.push(p.vy)
  for(const [height,exact,riding,water] of [[1.4],[1.6],[1.5,true],[1.5,true,true],[1.5,true,false,true]]){
    physics.riding=!!riding;physics.swimmable=()=>!!water
    p.teleport(0,height,0,0);p.grounded=false
    if(exact){p.vy=-7+15.8*dt;p.y=7*dt-1e-8}
    for(let i=0;i<100&&!p.grounded&&!p.swimming;i++)p.tick(dt,{forward:0,right:0},0,physics)
  }
  assert.equal(hits.length,2);assert(hits[0]<-7);near(hits[1],-7)
})
test('Seat refuses transfer. Moving support lost during a rise returns the same rig to free motion',async()=>{
  const {s,h,avatar,ctx,flat,plate,advance,falls}=await setup()
  ctx.city.life.seat={};assert(!s.bindRig(avatar))
  ctx.city.life.seat=undefined
  flat(false);advance(.3);assert.equal(falls.player.phase,'brace')
  plate.remove();advance(.05)
  assert.equal(falls.player.phase,'free')
  assert(h.controlled)
})

test('10. A moving chassis hits visible skin once and a fatal reaction stays down without the legacy arc',async()=>{
  const {s,ctx,falls,advance,times,plate,place,events}=await setup()
  plate.remove()
  // Keep the entire flight and slide over the road after removing the car.
  place('road',[0,-.05,-65],[30,.05,85])
  ctx.city.drive.car={}
  const npc=await loaded('pedestrian')
  npc.group.rotation.y=Math.PI
  npc.group.scale.set(1.04,.98,.98)
  npc.group.position.set(0,0,-6)
  const r={id:321,x:0,y:0,z:-6,a:Math.PI,rank:0,action:'walk',actor:{person:npc}}
  ctx.people.selected.push(r)
  const hit=s.ray([0,1.2,-3],[0,1.2,-6])[0]
  assert.equal(hit.body.id,'321')
  assert.equal(hit.part,'Spine')
  const {chassis,centre}=await import('./wheels.ts')
  const car=s.registerBody({...chassis('test',0,[0,centre(0),-2],0),gravity:false,velocity:[0,0,-25]})
  assert(car.ok)
  const applied=[]
  s.on('impact',e=>{
    if(e.a!==car.handle||!falls.resident(e.b))return
    const f=ctx.people.encounters.vehicleHit(r,ctx.player.elapsed,0,-e.closing)
    if(f)applied.push({f,e})
  })
  advance(.09)
  assert.equal(applied.length,1)
  const {f,e}=applied[0]
  assert(f.fatal);near(e.closing,25)
  assert.equal(times('down').length,1)
  const pose=s.pose(npc.body)
  assert.equal(pose.parts.length,15);assert(pose.error<.01)
  const {x,y,z}=f
  ctx.people.encounters.step(.4,ctx.player,ctx.physics,()=>true,()=>{})
  assert.deepEqual([f.x,f.y,f.z],[x,y,z])
  s.remove(car.handle);advance(.2)
  assert(!f.crash&&f.mode==='down'&&falls.owns(321))
  assert(s.pose(npc.body).parts.every(b=>b.position.every(Number.isFinite)&&b.spin.every(Number.isFinite)))
  while(s.tick<3600&&s.pose(npc.body).parts.some(b=>b.mode!=='sleeping'))advance(.25)
  const parts=s.pose(npc.body).parts
  assert.equal(parts.filter(b=>b.mode==='sleeping').length,15)
  const hips=parts.find(b=>b.owner==='rig/Hips')
  assert(s.impulseAt(events.find(e=>e.kind==='down').a,hips.position,[0,120,0]).ok)
  assert(s.pose(npc.body).parts.every(b=>b.mode==='awake'))
  advance(.1)
  assert(s.pose(npc.body).parts.find(b=>b.owner==='rig/Hips').position[1]>hips.position[1])
  assert.equal(applied.length,1)
})

test('A borrowed actor handle survives an idle interval and a query has one readable generation',async()=>{
  const {avatar,h,s,advance}=await setup()
  assert.equal(s.bindRig(h),h)
  const hit=s.ray([0,1.2,-2],[0,1.2,.5])[0]
  assert.equal(s.read(hit.body)?.id,'player')
  advance(.1)
  assert.equal(s.read(hit.body),null)
  assert(!s.states().some(b=>b.owner.startsWith('rig/')))
  avatar.group.position.x=.08
  assert(s.knockDown(h,[240,0,0]))
  near(h.root.position.x,.08)
  assert.equal(s.pose(h).parts.length,15)
})
test('Rising on a platform carries both plants and hands back its velocity once',async()=>{
  const {plate,place,s,flat,advance,h,p}=await setup()
  plate.remove()
  const lift=place('elevator',[0,-.05,0],[5,.05,5],'driven')
  flat(false);advance(.2)
  assert.equal(s.pose(h).phase,'brace')
  assert(s.drive(lift.handle,s.read(lift.handle),{position:[.6,-.05,0]},1.7).ok)
  advance(.4)
  const {plants}=s.pose(h)
  assert.deepEqual(plants.map(c=>c.name),['palmL','palmR','ballL','ballR'])
  const x=plants[2].point[0]
  advance(.25);near(s.pose(h).plants.find(c=>c.name==='ballL').point[0]-x,.1,.005)
  advance(.3)
  near(p.x,.38,.005);near(p.vx,.4,.001)
  assert(!h.controlled)
})
test('A deleted low platform resumes free motion without waiting for expansion',async()=>{
  const {plate,place,flat,advance,h,falls}=await setup()
  place('roof',[0,.95,0],[7,.05,10])
  flat(true);advance(2.15)
  assert.equal(falls.player.phase,'low')
  plate.remove();advance(.05)
  assert.equal(falls.player.phase,'free')
  assert(h.controlled)
})
test('Separate treads hold shoe contacts at their measured heights throughout lift',async()=>{
  const {h}=await setup()
  const track=riseTrack(h,sampleBody(h,0),'down',-1)
  const site={p:new V(),feet:[0,.14],heading:0}
  for(const t of [.4,.575,.675,.85,.95]){
    const pose=track(site,t)
    for(const side of ['L','R']){
      const toe=new V(0,-.094,-.2).applyMatrix4(pose['Foot'+side])
      near(toe.y,side==='L'?0:.14,.001);near(toe.z,-.192,.001)
    }
  }
})
test('Walker accepts one water handoff only on reaching the wet surface',async()=>{
  const {p,physics}=await setup()
  physics.swimmable=()=>true
  assert(!p.acceptSwim(physics,0,20,0,1,2))
  assert(p.acceptSwim(physics,0,-20,0,1,2))
  assert(p.swimming&&!p.grounded);near(p.vx,1);near(p.vz,2)
})
test('A descending driven door cannot pinch the last supported crawl space',async()=>{
  const {s,flat,place,advance,falls}=await setup()
  const door=place('door',[0,.95,0],[6,.05,9],'driven')
  flat(false);advance(2.2)
  assert.equal(falls.player.phase,'low')
  assert(s.drive(door.handle,s.read(door.handle),{position:[0,.15,0]},2.7).ok)
  advance(.6)
  const room=s.read(door.handle).position[1]-.05
  assert(room>=.58&&room<.62)
  assert.equal(falls.player.phase,'low')
  assert(s.drive(door.handle,s.read(door.handle),{position:[0,2.5,0]},3.3).ok)
  advance(1.15)
  assert(!falls.player)
})

test('passive joints cannot stop a skeleton sliding on frictionless ground',()=>{
  for(const override of [false,true]){
    const s=new PhysicsService()
    try{
      if(override)assert.ok(s.surface('flesh','hard',()=>({friction:0,restitution:0})).ok)
      else assert.ok(s.material('slick',{friction:0,restitution:0}).ok)
      assert.ok(s.registerBody({id:'plate',owner:'test',mode:'static',material:override?'hard':'slick',position:[0,-.1,0],
        parts:[{id:'floor',shape:{kind:'box',half:[10,.1,10]}}]}).ok)
      const hip=s.registerBody({id:'hip',owner:'rig/Hips',resistance:0,position:[0,.2,0],velocity:[.04,0,0],
        material:'flesh',parts:[{id:'hip',shape:{kind:'sphere',radius:.2}}]})
      assert.ok(hip.ok,hip.reason)
      const body=s.space.bodies.registered(hip.handle)
      body.rig={}
      s.solver.passive.add(body.rig)
      for(let i=0;i<75;i++){
        s.advance(dt)
        near(body.v.x,.04,1e-10)
        assert.equal(body.mode,'awake')
      }
      assert.equal(body.support.body.id,'plate')
      near(body.p.x,.04*75*dt)
    }finally{s.dispose()}
  }
})

function skatingPair(s,{gap=0,mass=1,drift=0,pavementMass}={}){
  const rig={}
  const add=definition=>{
    const r=s.registerBody(definition)
    assert.ok(r.ok,r.reason)
    return s.space.bodies.registered(r.handle)
  }
  assert.ok(s.material('ice',{friction:0,restitution:0}).ok)
  const slab=(id,x,z,material)=>add({owner:'test',id,mode:'static',position:[x,-.1,z],material,
    parts:[{id:'floor',shape:{kind:'box',half:[10,.1,1]}}]})
  const radius=.2
  if(pavementMass===undefined){
    slab('ice',0,-1,'ice')
    slab('pavement',0,1+Math.sqrt((radius+gap)**2-radius**2),'hard')
  }else{
    // One limb on each surface, with a horizontal link carrying no weight.
    slab('ice',-10,0,'ice')
    slab('pavement',10,0,'hard')
  }
  const limb=(owner,x,mass)=>{
    const b=add({owner,id:'skater',mass,group:'actor',position:[x,radius,0],velocity:[.08,0,drift],resistance:0,
      material:'flesh',parts:[{id:'joint',shape:{kind:'sphere',radius}}]})
    b.rig=rig
    return b
  }
  const a=limb('rig/Hips',-.5,mass),b=limb('rig/Spine',.5,pavementMass??mass)
  assert.ok(s.joint({id:'link',kind:'distance',a:a.handle,b:b.handle,length:1,collide:false}).ok)
  return {rig,a,b}
}

test('a linked rig keeps sliding on ice past nearby and unloaded pavement',()=>{
  // At the shared edge both faces enter the solve, but only the ice carries weight.
  // Both very light and heavy limbs must distinguish contact noise from grip.
  for(const [gap,mass] of [[.00066,1],[.0002,1],[.0002,1e8],[.00005,1e-8],[0,1]]){
    const s=new PhysicsService()
    try{
      const {rig,a,b}=skatingPair(s,{gap,mass})
      s.solver.passive.add(rig)
      for(let i=0;i<75;i++){
        s.advance(dt)
        for(const limb of [a,b]){
          assert.equal(limb.support.body.id,'ice')
          near(limb.v.x,.08,1e-10)
        }
      }
      // Grip on the loaded face still settles the whole rig.
      assert.ok(s.surface('flesh','ice',{friction:.7,restitution:0}).ok)
      for(let i=0;i<75;i++)s.advance(dt)
      assert.equal(a.mode,'sleeping')
      assert.equal(b.mode,'sleeping')
    }finally{s.dispose()}
  }
})

test('a sideways drift into a pavement seam cannot stop a rig supported by ice',()=>{
  const s=new PhysicsService()
  try{
    const {rig,a,b}=skatingPair(s,{gap:.0002,drift:.000003})
    for(let i=0;i<60;i++)s.advance(dt)
    s.solver.passive.add(rig)
    for(let i=0;i<2;i++)s.advance(dt)
    for(const limb of [a,b]){
      assert.equal(limb.support.body.id,'ice')
      near(limb.v.x,.07995,1e-5)
    }
  }finally{s.dispose()}
})

test('settling drag follows the fraction of the rig supported by pavement',()=>{
  function speed(mass,pavementMass,settle){
    const s=new PhysicsService()
    try{
      const {rig,a,b}=skatingPair(s,{mass,pavementMass})
      s.advance(dt)
      if(settle)s.solver.passive.add(rig)
      s.advance(dt)
      assert.equal(a.support.body.id,'ice')
      assert.equal(b.support.body.id,'pavement')
      return a.v.length()
    }finally{s.dispose()}
  }
  for(const [ice,road] of [[99999,1],[9,1],[1,1],[1,9]]){
    const change=speed(ice,road,false)-speed(ice,road,true)
    near(change,6*dt*road/(ice+road),1e-10)
  }
})

test('trying to run past a ledge while straightening does not knock the player down again',async()=>{
  const {flat,plate,place,advance,falls,p,times}=await setup()
  plate.remove()
  place('platform',[0,-.05,0],[8,.05,2.5])
  const ceiling=place('ceiling',[0,.95,0],[7,.05,10])
  flat(false)
  advance(2.5)
  assert.equal(falls.player.phase,'low')
  ceiling.remove()
  falls.input({right:0,forward:1,run:true},0)
  advance(.2)
  assert.equal(falls.player.phase,'expand')
  advance(.36)
  assert.equal(times('interrupted').length,0)
  assert.equal(times('recovered').length,1)
  assert(!falls.player)
  assert(p.z>=-2.5&&p.z< -2.4)
  near(p.y,0)
})

test('losing the floor while running out of a low space still interrupts straightening',async()=>{
  const {flat,plate,place,advance,falls,h,times}=await setup()
  const ceiling=place('ceiling',[0,.95,0],[7,.05,10])
  flat(false)
  advance(2.5)
  ceiling.remove()
  falls.input({right:0,forward:1,run:true},0)
  advance(.2)
  assert.equal(falls.player.phase,'expand')
  plate.remove()
  advance(.05)
  assert.equal(falls.player.phase,'free')
  assert(h.controlled)
  assert.equal(times('interrupted').length,1)
  assert.equal(times('recovered').length,0)
})
