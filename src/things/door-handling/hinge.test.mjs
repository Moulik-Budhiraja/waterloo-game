import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import {Leaf,bindPhysics,drive,inverseWeight,limit,rate,seating,sweep,width} from './hinge.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import {accepts} from './world.ts'

const fresh=(sign=1)=>new Leaf({x:0,y:2.089,z:0,yaw:0},sign)
const near=(a,b,eps=1e-7)=>assert(Math.abs(a-b)<=eps,a+' vs '+b)

test('both mirrored pivots preserve the measured grip offset and travel',()=>{
  for(const sign of [1,-1]){
    const l=fresh(sign)
    near(l.grip(1).x,-.058*sign)
    near(l.grip(-1).z,-.077)
    near(l.grip(-1).y,3.069)
    for(const q of [0,.25,.5,1]){
      near(l.yaw(q),q*sign*limit)
      near(Math.hypot(...l.point(width,0,q).map((v,i)=>v-l.pivot[i])),.86)
      near(smoothWeight(inverseWeight(q)),q)
    }
  }
})
test('projection, reverse through half travel, no hidden travel and brake area',()=>{
  const l=fresh()
  l.motion='held'
  near(l.next(.48,0),0)
  near(l.next(.24,.5),.25)
  l.q=l.next(.24,1)
  near(l.q,.5)
  near(l.next(.32,-1),0)
  near(l.next(.2,-1,true),0)
  l.q=l.next(.12,1)
  l.release()
  const speed=rate(1)
  l.q=l.next(.09)
  near(l.speed,speed/2)
  l.q=l.next(.09)
  near(l.q,.75+speed*.09)
  near(l.speed,0)
  assert.equal(seating(2.499),'click');assert.equal(seating(2.5),'slam')
})
test('hand release retains the fitted powered closer, interrupted wait restarts',()=>{
  const l=fresh()
  l.q=1;l.rest()
  near(l.next(5),1)
  near(l.next(1.7),.5)
  l.q=.5;l.rest()
  near(l.next(4.99),.5)
  near(l.next(1.71),0)
})
test('sweep stops before capsule, supports retreat and clears overhead',()=>{
  const l=fresh(),p={x:-.25,y:2.089,z:-.53,r:.30,h:1.74,id:'player'}
  const {q,hit}=l.clearance(1,[p])
  assert.equal(hit,'player');assert(q>0&&q<1)
  near(l.distance(p,q),0,.0001)
  l.q=q
  near(l.clearance(0,[p]).q,0)
  near(l.clearance(1,[{...p,y:p.y+2.081}]).q,1)
  near(l.clearance(1,[{...p,z:-2}]).q,1)
})
test('registered joint follows the same solved transforms and stops at a fixed cube',()=>{
  const s=new PhysicsService(),l=fresh()
  bindPhysics(s,l)
  assert.equal(s.read(l.handle).mass,28)
  const cube=s.registerBody({owner:'fixture',id:'crate',mode:'static',position:[-.25,3.089,-.53],
    parts:[{id:'box',shape:{kind:'box',half:[.2,.2,.2]}}]})
  assert(cube.ok)
  let blocked=false
  const stop=s.beforeStep((_,tick)=>{
    if(blocked)return
    const q=Math.min(1,l.q+dt/.48),hit=sweep(s,l,q)
    if(hit){assert.equal(hit.body.id,'crate');blocked=true}
    drive(s,l,hit?l.q+(q-l.q)*hit.fraction:q,tick)
  })
  s.advance(.5)
  assert(blocked&&l.q<1&&l.q>0)
  const solved=s.read(l.handle)
  solved.position.forEach((v,i)=>near(v,l.pose().position[i]))
  solved.orientation.forEach((v,i)=>near(v,l.pose().orientation[i]))
  assert.deepEqual(s.read(cube.handle).position,[-.25,3.089,-.53])
  cube.remove();blocked=false;s.advance(.5)
  near(l.q,1)
  near(s.read(l.handle).orientation[1],Math.sin(.75))
  stop();l.dispose();l.dispose()
  assert.equal(s.states().length,0)
  s.dispose()
})
test('save accepts finite bounded poses, never duplicate or corrupt records',()=>{
  const row={key:fresh().key,q:.6,delay:3,returning:false,revision:2,locked:true}
  assert(accepts([row]))
  for(const bad of [null,[row,row],[{...row,q:NaN}],[{...row,delay:6}],[{...row,q:1.001}]])assert(!accepts(bad))
})

test('free impact keeps the pivot and receives a single physical reaction',async()=>{
  const {impact}=await import('./impact.ts')
  const l=fresh(),s=new PhysicsService(),hits=[]
  const body={id:'player',x:-.25,z:-.53,y:l.at.y,r:.30,h:1.74}
  bindPhysics(s,l)
  s.on('impact',e=>hits.push(e))
  const end=l.clearance(1,[body]).q
  let ticket
  const stop=s.beforeStep(()=>{ticket=impact(s,l,end,1/.48,1,body)})
  s.advance(dt)
  stop()
  ticket.finish()
  assert.equal(hits.length,1)
  assert(hits[0].impulse>0&&hits[0].impulse<240)
  assert(l.distance(body)>=-.001)
  assert.equal(s.states().length,2)
  assert.equal(s.read(l.handle).mode,'driven')
  s.dispose()
})

test('owner revisions, deferred observers, unload and saved return keep one binding',async()=>{
  const {DoorWorld}=await import('./world.ts')
  const {createResolver}=await import('../interaction-arbitration/index.ts')
  const {createActivity}=await import('../player-activity-state/index.ts')
  const solver=new PhysicsService(),activity=createActivity(),resolver=createResolver(activity)
  const services={'physics-and-ragdoll':solver,'player-activity-state':activity,'interaction-arbitration':resolver}
  const cleanup=[],ctx={controls:{input:{forward:0,right:0,run:false}},physics:{bodies:solver},sound:{},
    people:{selected:[]},player:{elapsed:0,x:2,y:2.089,z:2},get:id=>services[id],onCleanup:fn=>cleanup.push(fn)}
  const w=new DoorWorld(ctx),l=fresh(),events=[]
  w.subscribe('',e=>{
    events.push(e.event)
    if(e.event==='ready')assert.equal(w.request(e.key,e.revision,'other',2,'open').status,'queued')
  })
  const bind=w.bind('room',1,[l,fresh(-1)])
  await bind.ready
  assert.equal(w.audit('Waterloo').length,2)
  assert.equal(solver.states().length,4)
  assert.equal(l.q,0)
  solver.advance(.2)
  assert(l.q>0)
  assert.equal(w.request(l.key,1,'other',7,'close').status,'refused')
  assert.equal(w.request(l.key,l.revision,'other',2,'open').status,'refused')
  const saved=w.save()
  bind.release();bind.release()
  assert.equal(solver.states().length,0)
  assert.equal(events.filter(n=>n==='removed').length,2)
  solver.advance(1)
  const next=fresh(),again=w.bind('room',2,[next,fresh(-1)])
  near(next.q,saved[0].q)
  assert.equal(next.motion,'waiting')
  again.release();w.dispose()
  cleanup.reverse().forEach(fn=>fn())
  assert.equal(resolver.registered,0)
  resolver.dispose();solver.dispose()
})

test('assisted movement sweeps floor, headroom, bodies and gait before applying a step',async()=>{
  const {Walker}=await import('../../physics.ts')
  const p=new Walker()
  const floor={height:()=>0,move:(x,z,y,dx,dz)=>[x+dx,z+dz],roof:()=>3,blocked:()=>false}
  const clear=()=>true
  for(const change of [{height:()=>.301},{roof:()=>1.8},{blocked:()=>true}]){
    p.assistedStep({...floor,...change},0,.3,.3,clear)
    near(p.z,0);near(p.phase,0)
  }
  p.assistedStep(floor,0,.3,.3,(_,y,z)=>z<.16)
  near(p.z,.15);near(p.phase,-Math.PI*2*.15/1.62)
  assert(p.moving>0)
  p.grounded=false
  p.assistedStep(floor,0,.3,.3,clear)
  near(p.z,.15)
})

test('assisted walking follows the actual pace and stops animating against an obstacle',async()=>{
  const {Walker}=await import('../../physics.ts')
  for(const fps of [30,60,120]){
    const p=new Walker(),dt=1/fps
    const floor={height:()=>0,move:(x,z,y,dx,dz)=>[x+dx,z+dz],roof:()=>3,blocked:()=>false}
    for(let i=0;i<fps;i++)p.assistedStep(floor,0,-1.93*dt,dt,()=>true)
    near(p.z,-1.93)
    assert(p.speed>1.92&&p.speed<=1.93,'the car approach cannot exceed walking pace')
    const phase=p.phase
    for(let i=0;i<fps/2;i++)p.assistedStep(floor,0,-1.93*dt,dt,()=>false)
    near(p.phase,phase)
    assert.equal(p.moving,0)
    assert(p.speed<.001)
  }
})
