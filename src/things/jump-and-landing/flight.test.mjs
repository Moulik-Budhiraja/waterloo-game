import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Walker,Bounds} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PlayerController} from '../player-controller/controller.ts'
import {JumpFlight} from './flight.ts'
import {rise,descent,liftFor} from './arc.ts'

const dt=1/120,walk={forward:1},run={...walk,run:true}
const near=(actual,expected,tolerance=1e-6)=>assert(Math.abs(actual-expected)<tolerance,actual+' != '+expected)
function fixture(plate=true){
  const p=new Walker(),plan={floor:()=>0,terrain:{},blocks:{around:()=>[]}}
  const phys={plan,wet:()=>false,swimmable:()=>false,roof:()=>Infinity,height:()=>0,furniture:new Bounds()}
  const s=phys.bodies=new PhysicsService(liveWorld({physics:phys,ground:{},plan,rooms:{live:new Map()},sound:{}}))
  const controller=new PlayerController(p,phys,s,()=>{})
  const flight=new JumpFlight(controller,p,phys)
  const events=[],trace=[]
  flight.onFlight(e=>events.push(e))
  controller.onMotion(e=>trace.push(e))
  function box(id,position,half,mode='static'){
    const result=s.registerBody({owner:'test',id,mode,position,parts:[{id,shape:{kind:'box',half}}]})
    assert(result.ok,result.reason)
    return result
  }
  if(plate)box('plate',[0,.35,-5],[5,.05,9])
  p.teleport(0,plate?.4:0,0,0)
  function step(n=1,input={},hz=120){
    let seconds=n*dt
    while(seconds>1e-12){
      const h=Math.min(1/hz,seconds)
      controller.frame()
      controller.collect(h,{forward:0,right:0,jump:false,run:false,...input},0)
      s.advance(h)
      input={...input,jump:false}
      seconds-=h
    }
  }
  return {p,s,controller,phys,events,trace,box,step,flight,of:kind=>events.filter(e=>e.kind===kind)}
}

test('flat walk and sprint solve exact flight time, range and incoming velocity independent of outer frequency',()=>{
  for(const hz of [30,60,120,144])for(const input of [walk,run]){
    const {p,s,step,trace,of}=fixture()
    step(60,input,hz)
    const speed=input.run?5.8:1.93,lift=input.run?6.32:5.55,z=p.z,phase=p.phase
    near(-z,speed*.35)
    step(6,{...input,jump:true},hz)
    near(p.vy,lift-.79);near(p.y-.4,rise(lift,.05));near(p.phase,phase)
    step(114,input,hz)
    assert.equal(s.tick,180)
    assert.equal(of('launch').length,1)
    const [touch]=of('landingResolved')
    assert.equal(of('landingResolved').length,1)
    near((touch.step-61+touch.fraction)*dt,2*lift/15.8)
    near(z-touch.feet[2],speed*2*lift/15.8)
    near(touch.closing,lift)
    near(Math.max(...trace.map(e=>e.after.feet[1]))-.4,lift**2/31.6,.00014)
    assert(!trace.some(e=>e.kind==='repair'||e.kind==='contact'))
  }
})
test('run requires prior accepted projection and keeps its launch on release',()=>{
  for(const [speed,expected] of [[0,5.55],[3.999,5.55],[4,6.32]]){
    const {p,step,of}=fixture()
    p.vz=-speed;step(1,{...run,jump:true});step(5)
    near(p.vy,expected-.79)
    assert.equal(of('launch')[0].lift,expected)
  }
  assert.equal(liftFor(true,{x:0,z:0},[5,0,0]),5.55)
  assert.equal(liftFor(true,{x:0,z:1},[0,0,-5]),5.55)
  assert.equal(liftFor(false,{x:0,z:-1},[0,0,-5]),5.55)
})
test('hold, second edge, miss, cancellation, immediate blur and generation reset',()=>{
  for(const mode of ['hold','tap','miss','blur','cancel','reset']){
    const {p,step,of,flight}=fixture(false)
    if(mode==='miss')flight.registerGrip(()=>undefined)
    if(mode==='cancel'){
      step(.12,{jump:true},1000);p.clearEdges();step(23.88)
      assert.equal(of('launch').length,0)
    }
    step(6,{jump:true,jumpHeld:true})
    near(p.y,.25775);near(p.vy,4.76)
    step(66,{jumpHeld:mode==='hold'})
    step(6,{jump:['tap','miss','blur','reset'].includes(mode),jumpHeld:mode==='hold'})
    if(mode==='blur')p.clearEdges()
    if(mode==='reset')p.teleport(0,0,0,0)
    step(114,{jumpHeld:mode==='hold'})
    assert.equal(of('launch').length,mode==='tap'||mode==='miss'?2:1)
    assert(p.grounded)
    assert(of('launch').every(e=>Object.isFrozen(e.feet)))
  }
})
test('confirmed grip wins, late or unrelated token cannot consume a fresh tap',()=>{
  for(const stale of [0,1]){
    const {p,step,of,flight,box}=fixture()
    box('grip',[0,1.25,-1],[1,.05,.55])
    flight.registerGrip(q=>({...q,token:'test',generation:q.generation-stale,tx:0,ty:1.3,tz:-.85}))
    step(72,{jump:true});step(1,{jump:true})
    assert.equal(!!p.mantle,!stale)
    assert.equal(of('gripAccepted').length,1-stale)
    step(50)
    assert.equal(of('launch').length,1+stale)
    assert.equal(of('landingResolved').length,stale)
  }
})
test('one metre lip permits ten unsupported ticks but not eleven, without refreshing in flight',()=>{
  for(const n of [10,11]){
    const {p,box,step,of,trace}=fixture()
    box('lip',[0,1.35,1],[2,.05,1])
    p.teleport(0,1.4,0,0);p.vz=-1.93
    step(n,walk)
    assert(!p.grounded)
    step(1,{...walk,jump:true})
    assert.equal(of('launch').length,+(n===10))
    assert.equal(p.vy>0,n===10)
    near(p.launchY,1.4)
    near(-p.z,(n+1)*1.93*dt)
    step(120,walk)
    assert(p.grounded)
    near(p.y,.4)
    assert.equal(of('landingResolved').length,1)
    assert(!trace.some(e=>e.kind==='repair'))
  }
})
test('17-tick tap buffers after soft contact, 18 expires, a spent jump cannot relaunch in air',()=>{
  for(const ticks of [17,18]){
    const {p,step,of}=fixture()
    p.teleport(0,.4+7.9*(ticks*dt)**2,0,0);p.grounded=false
    step(ticks,{jump:true})
    assert(p.grounded);step()
    assert.equal(of('launch').length,+(ticks===17))
  }
  const {step,of}=fixture()
  step(24,{jump:true});step(24,{jump:true,jumpHeld:true});step(72)
  assert.equal(of('launch').length,1)
})
test('strict swept lintel, clipped ascent, then release of a buffered press',()=>{
  for(const gap of [2.05,2.051]){
    const {p,box,step,of,trace}=fixture()
    box('lintel',[0,.45+gap,0],[1,.05,1])
    step(24,{jump:true})
    const peak=Math.max(...trace.map(e=>e.after.feet[1]))-.4
    near(peak,gap===2.05?0:.311,.0006)
    if(gap>2.05)near(trace.find(e=>e.kind==='contact').contact.at[1]-.4,.311)
    assert.equal(of('launch').length,+(gap>2.05))
    assert(!trace.some(e=>e.kind==='repair'))
    step(96);assert(p.grounded)
  }
  const {box,step,of}=fixture()
  const roof=box('lintel',[0,2.5,0],[1,.05,1])
  step(17,{jump:true});roof.remove();step()
  assert.equal(of('launch').length,1)
})
test('camera-excluded post at takeoff and from run-up removes inward drive only, reverse separates',()=>{
  for(const fresh of [false,true]){
    const {p,phys,step,of,trace}=fixture(false)
    phys.furniture.circle(0,-1,.01,0,2,false).slender=true
    if(fresh){p.z=-.7;p.vz=-5.8}else step(60,run)
    near(-p.z,.7)
    step(120,{...run,jump:true})
    near(-p.z,.7);near(p.vz,0);near(of('launch')[0].lift,5.55)
    assert(!trace.some(e=>e.kind==='repair'))
    step(1,{forward:-1});assert(p.z>-.7)
    step(59,{forward:-1});near(.7+p.z,.6755)
  }
})
test('stale ground time, real high drop, one pre-correction fallback, detach and stop twice',()=>{
  for(const stale of [-1,1.6]){
    const {p,step,flight,of}=fixture(false)
    p.teleport(0,4,0,0);p.grounded=false;p.lastGround=stale
    const hits=[]
    p.hardLanding=(drop,speed)=>hits.push([drop,speed,p.vy])
    step(72);step(1,{jump:true});near(p.vy,-9.611666667)
    step(13)
    assert.equal(of('launch').length,0)
    assert.equal(hits.length,1)
    near(hits[0][0],4);near(hits[0][1],Math.sqrt(31.6*4));near(hits[0][2],-hits[0][1])
    flight.stop();flight.stop()
    p.teleport(0,0,0,0);step(6,{jump:true})
    near(p.y,.25775-.5*15.8*6*dt**2)
  }
  near(descent(0,18),Math.sqrt(18/7.9))
})

test('a driven floor cannot sponsor sprint lift. Carriage survives hands-off flight until constrained',()=>{
  const {p,box,step,of,s}=fixture(false)
  const deck=box('deck',[0,.35,-5],[5,.05,9],'driven')
  p.teleport(0,.4,0,0)
  const state=s.read(deck.handle)
  assert(s.drive(deck.handle,state,{position:[0,.35,-10]},1).ok)
  step(12)
  near(-p.z,.5);near(p.vz,0)
  step(1,{...run,jump:true})
  near(of('launch')[0].lift,5.55)
  const relative=5.8*(1-Math.exp(-4*dt))
  near(p.vz,-5-relative)
  step(24)
  near(p.vz,-5-relative*Math.exp(-.8))
  box('glass',[0,2.3,-2.2],[2,1.8,.005])
  step(12)
  near(p.z,-1.905);near(p.vz,0)
  step(10,{forward:-1});assert(p.vz>0)
})
test('a support removed in place cannot renew grace. A slide cannot launch',()=>{
  for(const angle of [0,Math.PI/4]){
    const {p,s,step,of}=fixture(false)
    const b=s.registerBody({owner:'test',id:'floor',mode:'static',
      position:[0,2.4-.05/Math.cos(angle),0],orientation:[Math.sin(angle/2),0,0,Math.cos(angle/2)],
      parts:[{id:'bank',shape:{kind:'box',half:[2,.05,2]}}]})
    p.teleport(0,2.4+.29*(1/Math.cos(angle)-1),0,0)
    step(2);if(!angle)b.remove()
    step(2,{...run,jump:true})
    assert.equal(of('launch').length,0);assert(p.vy<=0);assert(!p.grounded)
  }
})
test('a thin pane half-way through flight removes only inward travel and no stride',()=>{
  const {p,step,trace,box}=fixture()
  p.vx=p.vz=-5.8/Math.SQRT2
  box('high pane',[0,2,-1],[2,.6,.001])
  step(42,{...run,right:-1,jump:true})
  near(-p.z,.709);near(p.vz,0);near(-p.x,.35*5.8/Math.SQRT2)
  near(p.phase,0);near(p.y,.4+rise(6.32,.35))
  assert.equal(trace.filter(e=>e.kind==='contact').length,1)
  assert(!trace.some(e=>e.kind==='repair'))
})
test('first active solver tick, committed delivery, stale binding and refused draw-free ownership',()=>{
  const {step,p,controller,flight,of}=fixture()
  assert.throws(()=>new JumpFlight(controller,p,{}),/unavailable/)
  let seen=0
  const off=flight.onFlight(()=>seen++)
  step(.12,{jump:true});assert.equal(seen,0)
  step(.88);assert.equal(seen,1)
  off();off();step(96)
  assert.equal(seen,1);assert.equal(of('launch').length,1)
  assert.equal(flight.readFlight().kind,'ready')
  p.teleport(0,.4,0,0);assert.equal(flight.readFlight(),undefined)
  flight.stop()
  assert.throws(()=>flight.bind(),/Inactive/)
})

test('a 200 mm descent stays supported. One extra millimetre begins a flight and grants only fresh grace',()=>{
  for(const height of [.2,.201]){
    const {box,p,step,of,trace}=fixture()
    box('step',[0,.4+height/2,1],[2,height/2,1])
    p.teleport(0,.4+height,0,0);p.vz=-1.93
    step(1,walk)
    assert.equal(p.grounded,height===.2)
    step(60,walk)
    near(p.y,.4);assert(p.grounded)
    assert.equal(of('landingResolved').length,+(height>.2))
    assert(!trace.some(e=>e.kind==='repair'))
  }
})

test('grace uses the last supported run and the current heading. A reversal cannot earn a boost',()=>{
  for(const forward of [1,-1]){
    const {box,p,step,of}=fixture()
    box('edge',[0,1.35,1],[2,.05,1])
    p.teleport(0,1.4,0,0);p.vz=-4
    step(1,{...run,forward:1})
    step(9)
    assert(-p.vz<4)
    step(1,{forward,run:true,jump:true})
    assert.equal(of('launch')[0].lift,forward>0?6.32:5.55)
  }
})

test('an overhead interruption preserves horizontal momentum. Upward velocity cannot reappear on release',()=>{
  const {p,box,step,of,trace}=fixture()
  box('slab',[0,2.65,0],[2,.05,2])
  p.vz=-1.93
  step(20,{...walk,jump:true})
  near(p.vz,-1.93);near(-p.z,20*dt*1.93)
  const contact=trace.find(e=>e.kind==='contact').contact
  near(contact.at[1],.86);assert(p.vy<0)
  step(90,walk);assert(p.grounded)
  assert.equal(of('landingResolved').length,1);near(of('landingResolved')[0].drop,0)
})
