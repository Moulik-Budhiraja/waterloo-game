import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {data,ground,site,phys} from './world.mjs'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {landing} from '../src/travel.ts'
import {dogEntry,dogFence,fetchRun,tossGrip} from '../src/park-plan.ts'
import {fetchPose,fetchBall} from '../src/park-dogs.ts'
import {inRing,midpoint,segments} from '../src/geo.ts'

const floor=(x,z)=>ground.at(x,z)
const blocked=(x,z)=>phys.blocked(x,floor(x,z)+.144,z,.292,1.369)
const mesh=name=>site.group.getObjectByName(name)
const lab=mesh('Golden retriever'),collie=mesh('Border collie'),ball=mesh('Fetch ball')

test('the off-leash lawn is enclosed and the double gate admits a walking player',()=>{
  const field=data.areas.find(a=>a.name==='Leash-free dog park')
  assert.ok(field&&inRing(fetchRun.x,fetchRun.z,field.p))
  for(const [a,b] of segments(dogFence))assert.equal(blocked(...midpoint([a,b])),true)
  const front=mesh('Dog park street gate'),back=mesh('Dog park field gate')
  for(const sign of [-1,1])for(let v=-4;v<4;v+=.04){
    const [x,z]=dogEntry.at(0,v*sign)
    site.tick(.01,{x,z})
    assert.equal(blocked(x,z),false)
    const a=Math.abs(front.rotation.y-dogEntry.yaw),b=Math.abs(back.rotation.y-dogEntry.yaw)
    assert.ok(a<.01||b<.01,'Both gates open')
    if(Math.abs(v*sign-1.386)<.37)assert.ok(a>1.5)
    if(Math.abs(v*sign+1.386)<.37)assert.ok(b>1.5)
  }
})

test('throw leaves the wrist, bounces twice, reaches the muzzle, and returns on cue',()=>{
  const [u,y,v]=tossGrip(.25),release=fetchRun.at(-u,-v)
  const first=fetchBall(.25,floor)
  assert.deepEqual(first,[release[0],floor(fetchRun.x,fetchRun.z)+y,release[1]])
  let previous=first
  for(let i=1;i<=379;i++){
    const now=fetchBall(.25+i*.01,floor)
    assert.ok(now[1]>.042+floor(now[0],now[2]))
    assert.ok(Math.hypot(...now.map((q,j)=>q-previous[j]))<.171)
    assert.ok(inRing(now[0],now[2],dogFence))
    previous=now
  }
  const height=t=>{const [x,y,z]=fetchBall(t,floor);return y-floor(x,z)}
  assert.ok(height(.963)>3.42&&height(1.976)>.414&&height(2.442)>.16)
  for(const t of [1.676,2.277,2.606,3.066])assert.ok(height(t)<.044)
  for(const t of [-1,0,1.84,3.88,4.738,7.68]){
    const {x,z}=fetchPose(t)
    assert.ok(inRing(x,z,dogFence)&&!blocked(x,z))
  }
  const p=new Walker(),cam=new Chase(),life=new Life()
  const rooms={phys},crowd={selected:[]}
  const [x,z]=fetchRun.at(-.44,-1.651)
  p.teleport(x,floor(x,z),z,fetchRun.yaw+Math.PI)
  cam.place(p.heading,.123)
  assert.equal(life.offer(p,cam,rooms,site,crowd)?.label,'Play fetch')
  for(const ratio of [1.777,.499]){
    life.reset()
    life.act(p,cam,rooms,site,crowd,{})
    assert.equal(life.motion,'toss')
    assert.ok(Math.abs(life.delay-p.elapsed-7.9)<.001)
    cam.camera.aspect=ratio
    cam.camera.updateProjectionMatrix()
    cam.tick(.04,p,phys,true)
    const q=new Vector3(),old=new Vector3()
    for(let i=0;i<=320;i++){
      site.tick(i?.025:0,p)
      if(i===10)assert.ok(ball.position.distanceTo(q.fromArray(first))<.001)
      if(i===159)assert.ok(old.distanceTo(ball.position)<.006,'Ball jumped at pickup')
      if(i>158)assert.ok(ball.position.distanceTo(lab.position)<.919,'Ball left the dog')
      old.copy(ball.position)
      assert.ok(ball.position.y-floor(ball.position.x,ball.position.z)>.041)
      for(const {position:{x,z}} of [lab,collie])assert.ok(!blocked(x,z)&&inRing(x,z,dogFence))
      // At all times the chase camera keeps the retriever alongside
      // the avatar's silhouette, including in the portrait view.
      q.copy(lab.position)
      q.y+=.381
      q.project(cam.camera)
      assert.ok(Math.abs(q.x*ratio)>.125&&Math.abs(q.x)<.941&&Math.abs(q.y)<.951)
    }
    assert.ok(Math.hypot(ball.position.x-p.x,ball.position.z-p.z)<1.924)
  }
})

test('map travel back to the throw mark cannot restart fetch before the retriever returns',()=>{
  const p=new Walker(),cam=new Chase(),life=new Life(),rooms={phys},crowd={selected:[]}
  const pin=landing(phys,...fetchRun.at(-.44,-1.651))
  assert.equal(pin?.offset,0)
  const arrive=yaw=>{
    p.teleport(pin.x,phys.height(pin.x,pin.z),pin.z,yaw)
    cam.place(yaw,.16);cam.tick(0,p,phys,true);site.tick(0,p)
  }
  const offer=()=>life.offer(p,cam,rooms,site,crowd)?.point
  const act=()=>life.act(p,cam,rooms,site,crowd,{})
  const wait={forward:0,right:0,run:false,jump:false}
  function advance(frames){
    for(let i=0;i<frames;i++){
      life.step(1/60,p,wait,cam,phys);site.tick(1/60,p);cam.tick(1/60,p,phys)
    }
  }
  arrive(fetchRun.yaw+Math.PI)
  const toss=offer()
  assert.ok(toss?.fetch)
  act();assert.equal(life.motion,'toss')
  advance(222) // 3.7 seconds, at the far end of the run
  const far=lab.position.clone()
  assert.ok(Math.hypot(far.x-p.x,far.z-p.z)>20)
  life.reset();arrive(cam.yaw)
  assert.notEqual(offer(),toss)
  act();assert.notEqual(life.motion,'toss')
  toss.run() // A previously captured callback must not rewind the run either.
  advance(1)
  assert.ok(lab.position.distanceTo(far)<.1)
  advance(245) // 7.8 seconds total: the local run has ended.
  assert.equal(offer(),toss)
  act();assert.equal(life.motion,'toss')
  advance(15)
  assert.ok(ball.position.distanceTo(new Vector3(...fetchBall(.25,floor)))<.001)
  site.tick(8,p)
})

test('the collie changes pace, stays inside, and leaves the throwing path clear',()=>{
  site.tick(0,fetchRun)
  const origin=collie.position.clone()
  let travel=0,maxSpeed=0
  for(let i=0;i<530;i++){
    const previous=collie.position.clone()
    site.tick(.05,fetchRun)
    const {x,z}=collie.position
    assert.ok(inRing(x,z,dogFence)&&!blocked(x,z))
    const distance=collie.position.distanceTo(previous)
    travel+=distance
    maxSpeed=Math.max(maxSpeed,distance/.05)
    assert.ok(collie.position.distanceTo(lab.position)>2)
  }
  assert.ok(travel>47&&maxSpeed>3.5&&maxSpeed<5)
  assert.ok(origin.distanceTo(collie.position)>1)
  site.tick(0,{x:0,z:0})
  assert.equal(lab.parent.visible,false)
})
