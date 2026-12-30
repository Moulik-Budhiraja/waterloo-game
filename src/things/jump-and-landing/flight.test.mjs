import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix3,Vector3} from 'three'
import {Walker,Bounds,Physics} from '../../physics.ts'
import {Body} from '../physics-and-ragdoll/body.ts'
import {capsule,height} from '../player-controller/cast.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PlayerController} from '../player-controller/controller.ts'
import {DamageModel} from '../damage-model/model.ts'
import {impacts,markLanding} from '../damage-model/impacts.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {registerOwners} from '../player-activity-state/live.ts'
import {direction,grade,producer,stable,turn} from './landing.ts'
import {JumpFlight} from './flight.ts'
import {rise,descent,liftFor,trajectory} from './arc.ts'

const dt=1/120,walk={forward:1},run={...walk,run:true}
const near=(actual,expected,tolerance=1e-6)=>assert(Math.abs(actual-expected)<tolerance,actual+' != '+expected)
function fixture(plate=true,services){
  const p=new Walker(),plan={floor:()=>0,terrain:{},blocks:{around:()=>[]}}
  const phys={plan,wet:()=>false,swimmable:()=>false,roof:()=>Infinity,height:()=>0,furniture:new Bounds()}
  const s=phys.bodies=new PhysicsService(liveWorld({physics:phys,ground:{},plan,rooms:{live:new Map()},sound:{}}))
  const controller=new PlayerController(p,phys,s,()=>{})
  const flight=new JumpFlight(controller,p,phys,undefined,services)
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

test('the underside of a stair landing stops a jump even within one capsule radius of the ramp',()=>{
  const y=2.85,vertices=[new Vector3(-2,0,-2),new Vector3(2,0,-2),new Vector3(0,0,2)]
  const landing=new Body({owner:'world',id:'landing',mode:'static',group:'world',parts:[],position:[0,y,0]},0,
    {center:new Vector3(),tensor:new Matrix3(),lobes:[{id:'room',vertices,faces:[new Vector3(0,-1,0)],
      reach:3,radius:0,material:'wall',edges:[[0,1],[1,2],[2,0]]}]})
  const s=new PhysicsService(()=>[landing])
  const stair={bottom:[-6,0],top:[0,0],width:2,lower:1,y:0,rise:3,landing:0,entryRiser:.15}
  const phys={current:true,stairs:[stair],flightAt:()=>undefined,roof:()=>Infinity,height:()=>0,swimmable:()=>false}
  try{
    for(const x of [.32,.15]){
      const p={x,y:y-height-.01,z:0,vx:0,vy:4,vz:0}
      const {contacts}=trajectory()(p,phys,s,{x:0,z:0},capsule)
      assert.equal(contacts.length,1,'distance past ramp '+x)
      assert.equal(contacts[0].part,'room')
      assert.equal(contacts[0].normal[1],-1)
      near(contacts[0].at[1]+height,y)
      assert(p.y+height<=y&&p.vy<=0)
    }
  }finally{s.dispose()}
})

test('sprinting into a stair landing edge stops horizontal motion and leaves the jumper free to fall',()=>{
  for(const [d,sign] of [[3.92,1],[5.38,-1]]){
    const rise=2.58
    const landing=new Body({owner:'world',id:'landing',mode:'static',group:'world',position:[0,rise-.1,-d-.1],
      parts:[{id:'room',shape:{kind:'box',half:[1,.1,.1]}}]},0)
    const stair={bottom:[0,-d-6.08],top:[0,-d-.08],width:2,lower:1,y:0,rise,landing:0,entryRiser:.15,treads:16}
    const s=new PhysicsService(()=>[landing])
    const phys={current:true,plan:{terrain:{}},bodies:s,stairs:[stair],flightAt:Physics.prototype.flightAt,
      roof:()=>Infinity,height:()=>0,swimmable:()=>false,wet:()=>false}
    const p=new Walker(),c=new PlayerController(p,phys,s,()=>{}),flight=new JumpFlight(c,p,phys),trace=[]
    c.onMotion(e=>trace.push(e))
    try{
      p.teleport(0,0,0,0)
      for(let i=0;i<180;i++){
        c.frame();c.collect(dt,{...run,right:0,jump:i===60},0);s.advance(dt)
      }
      const hit=trace.find(e=>e.kind==='contact')
      assert.equal(hit?.contact.body.id,'landing')
      near(hit.contact.at[2],-d+capsule.radius)
      near(hit.after.velocity[2],0)
      assert(hit.after.velocity[1]*sign>0)
      assert(!trace.some(e=>e.kind==='repair'))
      assert.equal(trace.filter(e=>e.kind==='landing').length,1)
      assert(p.grounded)
      near(p.y,0)
    }finally{flight.stop();c.dispose();s.dispose()}
  }
})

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
    near(of('launch')[0].feet[2],z)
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
test('a static rim clears the capsule without lifting the next arc or losing travel at touchdown',()=>{
  for(const [drop,reference] of [[1.171,126],[1.223115,127]])for(const hz of [30,144]){
    const {p,box,step,of,trace}=fixture()
    const y=.4+drop
    box('lip',[0,y-.06,0],[2,.06,1])
    p.teleport(0,y,0,0)
    step(144,walk,hz)
    const air=trace.filter(e=>e.kind==='motion'&&e.after.state==='airborne')
    assert.equal(air[0].after.step,81)
    assert.equal(of('edgeLeave').length,1)
    for(const {before,after} of air.slice(1)){
      const d=-after.feet[2]-1
      if(d<.29)assert(after.feet[1]>=y-.29+Math.sqrt(.29**2-d*d)-1e-6)
      near(after.velocity[1]**2,before.velocity[1]**2+31.6*(before.feet[1]-after.feet[1]))
    }
    const [touch]=of('landingResolved')
    assert.equal(of('landingResolved').length,1)
    assert(Math.abs(touch.step-reference)<=1)
    assert.equal(touch.outcome,'crouch')
    near(-touch.feet[2],1.93*((touch.step-1+touch.fraction)*dt-.15))
    const landing=trace.find(e=>e.kind==='landing').after
    near(landing.stride,1.93*dt*(1-touch.fraction))
    near(-p.z,1.93*(144*dt-.15))
    assert(!trace.some(e=>e.kind==='repair'||e.kind==='contact'))
  }
})
test('the remaining stride uses one air steering impulse and only credits drive in the requested direction',()=>{
  for(const forward of [1,0,-1]){
    const {p,box,step,controller,trace,of}=fixture()
    controller.bindGaits('locomotion-gaits',{walk:1.93,run:5.8,stride:()=>1.6})
    box('lip',[0,1.25,0],[2,.05,1])
    p.teleport(0,1.3,0,0)
    step(120,walk);step(5,{forward})
    const [touch]=of('landingResolved')
    const {before,after,metres,driven}=trace.find(e=>e.kind==='landing')
    const speed=1.93*(forward+(1-forward)*Math.exp(-4*(touch.step-120)*dt))
    const rest=(1-touch.fraction)*dt
    assert(speed>0&&rest>0)
    near(-after.velocity[2],speed)
    near(after.stride,speed*rest)
    near(after.phase-before.phase,2*Math.PI*after.stride/1.6)
    near(driven,forward>0?rest:0)
    near(metres,forward>0?after.stride:0)
  }
})
test('the remaining stride sweeps to a pane after a soft landing and records the time within the whole step',()=>{
  const {p,box,step,trace,of}=fixture()
  const stop=1.36
  box('lip',[0,.6,0],[2,.05,1])
  box('pane',[0,1.4,-stop-.29-.005],[1,1,.005])
  p.teleport(0,.65,0,0)
  step(110,walk)
  const [touch]=of('landingResolved')
  const hit=trace.find(e=>e.kind==='contact')
  assert.equal(touch.outcome,'soft')
  assert.equal(hit.after.step,touch.step)
  assert.equal(hit.contact.part,'pane')
  assert(hit.contact.fraction>touch.fraction)
  near((hit.after.step-1+hit.contact.fraction)*dt,stop/1.93+.15)
  near(hit.after.stride,stop+touch.feet[2])
  near(-p.z,stop);near(p.vz,0)
  assert(!trace.some(e=>e.kind==='repair'))
})
test('a hard fall off a static lip stops at the first contact and keeps the incoming impact',()=>{
  const {p,box,step,of,trace}=fixture()
  box('lip',[0,4.35,0],[2,.05,1])
  p.teleport(0,4.4,0,0)
  step(180,walk)
  const [touch]=of('landingResolved')
  assert.equal(touch.outcome,'hard')
  near(touch.closing,Math.sqrt(31.6*4),.001)
  near(touch.velocity[2],-1.93)
  near(p.z,touch.feet[2]);near(p.vz,0)
  near(trace.find(e=>e.kind==='landing').after.stride,0)
})
test('a driven lip retains its own release time, carriage and sole path',()=>{
  const {p,s,controller,box,step,of,trace}=fixture()
  const deck=box('lip',[0,.75,0],[2,.05,1],'driven')
  const from=s.read(deck.handle)
  assert(s.drive(deck.handle,from,{position:[2.9,.75,0]},2).ok)
  p.teleport(0,.8,0,0)
  step(84,walk)
  const elapsed=(1.93*(84*dt-.15)-1)/1.93
  assert.equal(of('edgeLeave').length,1)
  near(p.x,1.45*84*dt);near(p.vx,1.45)
  near(controller.readMotion().sole,.8-7.9*elapsed**2,.00001)
  near(p.y,.8-.29+Math.sqrt(.29**2-(1.93*elapsed)**2),.0001)
  assert(!trace.some(e=>e.kind==='repair'))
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
test('one jump after a leash handoff consumes the tap but leaves held forward suppressed until release',async()=>{
  const {Life}=await import('../../life.ts'),{PetWalk}=await import('../../pet-walk.ts')
  const {household}=await import('../../care.ts')
  const {p,s,controller,phys,of}=fixture(),life=new Life(),cam={yaw:0}
  const pets=Object.assign(Object.create(PetWalk.prototype),{
    s:{...household(),phase:'returned'},stopForward:true,at:()=>({moving:0}),route:{times:[0,2,4,6,8,10,12]},
    crowd:{phys,selected:[],dogs:{}},gait:0,ownerGait:0,save(){}
  })
  const input={forward:1,right:0,run:false,jump:true}
  function tick(){
    controller.frame()
    assert.equal(pets.step(dt,p,input.forward,720),false)
    pets.stepOnFoot(life,dt,p,input,cam,phys,controller.collect)
    s.advance(dt)
  }
  tick()
  assert.equal(input.jump,false)
  assert.equal(input.forward,1)
  for(let i=1;i<240;i++)tick()
  assert.equal(of('launch').length,1)
  assert.equal(of('landingResolved').length,1)
  assert.ok(p.grounded&&pets.stopForward)
  near(p.z,0)
  input.forward=0;tick()
  assert.equal(pets.stopForward,false)
  input.forward=1
  for(let i=0;i<60;i++)tick()
  assert.ok(p.z<-.5)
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
test('stale ground time, real 10 m drop, one pre-correction fallback, detach and stop twice',()=>{
  for(const stale of [-1,1.6]){
    const {p,step,flight,of}=fixture(false)
    p.teleport(0,10,0,0);p.grounded=false;p.lastGround=stale
    const hits=[]
    p.hardLanding=(drop,speed)=>hits.push([drop,speed,p.vy])
    step(72);step(1,{jump:true});near(p.vy,-9.611666667)
    step(63)
    assert.equal(of('launch').length,0)
    assert.equal(hits.length,1)
    near(hits[0][0],10);near(hits[0][1],Math.sqrt(31.6*10));near(hits[0][2],-hits[0][1])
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

function drop(height,plate=true,stale=-1){
  const damage=new DamageModel(),activity=createActivity(),shoes=[],changes=[],legacy=[]
  damage.bindOwner(producer);damage.subscribe(events=>changes.push(...events))
  registerOwners(activity);activity.register(producer,{use:0})
  const world=fixture(plate,{damage,activity,shoe:w=>shoes.push(w)})
  const {p}=world
  p.teleport(0,(plate?.4:0)+height,0,0)
  p.grounded=false;p.lastGround=stale
  p.hardLanding=(...args)=>legacy.push(args)
  return {...world,activity,damage,shoes,changes,legacy}
}

test('5: dry bands, one zero receipt and material cue, 0.80 s windout, no persistent veto',()=>{
  for(const [height,outcome,w] of [[.749,'soft',.25],[.75,'crouch',.5],[1.291,'crouch',.5],
    [2,'crouch',.5],[2.999,'crouch',.5],[3,'hard',.85],[8.999,'hard',.85]]){
    const {p,step,of,damage,shoes,changes,legacy,activity}=drop(height,false)
    const t=Math.sqrt(height/7.9)
    step(Math.ceil(t/dt))
    const [hit]=of('landingResolved')
    assert.equal(hit.outcome,outcome)
    near((hit.step-1+hit.fraction)*dt,t);near(hit.closing,Math.sqrt(height*31.6))
    near(hit.drop,height);near(p.land,Math.min(1,hit.closing/5))
    assert.deepEqual(hit.receipt.results,[])
    const locked=outcome==='hard'
    assert.equal(activity.can('fight',{owner:'combat'}).allowed,!locked)
    if(locked){
      step(95,{...run,jump:true});near(p.z,0);near(p.vz,0)
      assert.equal(of('ready').length,0)
      step(1,run);near(p.z,0)
      assert.equal(of('exhale').length,1);assert.equal(of('breath').length,1)
      assert.equal(activity.read().action,undefined)
    }
    step(60,run);near(-p.z,2.03)
    assert.equal(of('launch').length,0)
    assert.equal(of('ready').length,1)
    assert.deepEqual(shoes,[w]);assert.deepEqual(legacy,[]);assert.deepEqual(changes,[])
    assert.equal(damage.hp,100);assert.equal(damage.next(producer),2)
  }
})

test('6: same 4 m descent, strict press, speed, direction, contact and height gates',()=>{
  for(const [age,vy,closing,expected] of [[0,-1,4,'roll'],[.149999,-1,7,'roll'],[.15,-1,7,'hard'],
    [-.001,-1,7,'hard'],[.1,.1,7,'hard'],[.1,0,7,'hard'],[.1,-1,3.999,'crouch'],
    [.1,-1,4,'roll'],[.2,-1,6.999,'crouch'],[.2,-1,7,'hard']])
    assert.equal(grade(4,closing,age,vy<0,()=>true),expected)
  assert.equal(grade(9,20,.05,true,()=>true),'injury')
  assert.equal(grade(.749,10,.05,true,()=>true),'soft')
  assert.equal(grade(.75,10,.05,true,()=>true),'roll')
  near(direction([1.499,0,0],[1,0,0],0),0)
  near(direction([1.5,0,0],[1,0,0],0),-Math.PI/2)
  near(turn(0,-Math.PI),Math.PI)
})

test('6/8: stale ground stamps, no replay or stride, one shoulder, rate independent tangent and return',()=>{
  for(const stale of [-1,1.6])for(const hz of [30,60,120,144]){
    const {step,of,p,shoes,activity,legacy}=drop(4,true,stale)
    step(72,{},hz);near(p.vy,-9.48)
    step(1,{jump:true},hz);near(p.vy,-9.611666667)
    step(13,{},hz)
    const [hit]=of('landingResolved')
    assert.equal(hit.outcome,'roll');near(hit.resolvedDrop,0)
    assert.equal(hit.receipt.status,'accepted');assert.deepEqual(hit.receipt.results,[])
    near(hit.closing,Math.sqrt(126.4));near(p.z,0)
    assert.equal(activity.can('jump',{owner:'walker'}).allowed,false)
    for(const [n,d] of [[24,.36],[36,.90],[36,1.44],[24,1.8]]){
      step(n,{forward:-1,jump:true},hz)
      near(-p.z,d);near(p.phase,0)
    }
    near(p.vz,-1.8);assert.equal(of('shoulder').length,1)
    assert.equal(of('ready').length,1);assert.equal(activity.read().action,undefined)
    step(60,{},hz)
    assert.equal(of('landingResolved').length,1);assert.equal(of('launch').length,0)
    assert.deepEqual(shoes,[.5]);assert.deepEqual(legacy,[])
  }
})
test('7: block before or during roll, denial spends the press, no second cue on interruption',()=>{
  for(const when of [0,24]){
    const {box,p,step,of,shoes,damage}=drop(4)
    const block=()=>box('glass',[0,1.4,-1.2],[1,1,.05])
    if(!when)block()
    step(72);step(14,{jump:true})
    assert.equal(of('landingResolved')[0].outcome,when?'roll':'hard')
    if(when){step(when);block()}
    step(when?48:96,{jump:true})
    near(-p.z,when?.36:0)
    assert.equal(of('interrupted').length,+!!when)
    assert.equal(of('exhale').length,+!when)
    assert.equal(of('shoulder').length,0)
    assert.equal(of('ready').length,1)
    assert.equal(of('launch').length,0);assert.equal(damage.next(producer),2)
    assert.deepEqual(shoes,[when?.5:.85])
    step(24,{forward:-1});assert(p.z>(when?-.36:0))
  }
  for(const angle of [10,10.001])assert.equal(stable(Math.cos(angle*Math.PI/180),0),angle===10)
  for(const rise of [.02,.021])assert.equal(stable(1,rise),rise===.02)
})

test('loss of support and interrupted ownership cancel a future shoulder without resetting the old drop',()=>{
  for(const transfer of ['remove','teleport','takeover']){
    const {box,p,s,step,of,damage,activity}=drop(5,false)
    const floor=box('removable',[0,.95,-2],[3,.05,5])
    step(72);step(14,{jump:true});step(12)
    assert.equal(of('landingResolved')[0].outcome,'roll')
    if(transfer==='remove'){
      floor.remove()
      step()
      assert(!p.grounded)
      step(120)
      const hits=of('landingResolved')
      assert.equal(hits.length,2);near(hits[1].drop,1)
      assert.equal(hits[1].outcome,'crouch')
    }else if(transfer==='takeover'){
      s.falls={player:{},before(){},after(){}}
      step()
      s.falls=undefined
      step(120)
    }else{
      p.teleport(10,0,10,0)
      step(120)
    }
    assert(!activity.read().action)
    assert.equal(of('shoulder').length,0);assert.equal(damage.hp,100)
    assert.equal(damage.next(producer),transfer==='remove'?3:2)
  }
})

test('alternate conditions: a thin post outside standing radius catches a rolling elbow, a sensor does not',()=>{
  for(const mode of ['static','sensor']){
    const {box,p,step,of}=drop(4)
    box('post',[.39,1,-1.2],[.01,.6,.01],mode)
    step(72);step(14,{jump:true})
    assert.equal(of('landingResolved')[0].outcome,mode==='static'?'hard':'roll')
    step(120);near(-p.z,mode==='static'?0:1.8)
  }
})

test('one material shoe per contact, no transition accent, ordinary stride and legacy cues resume',async()=>{
  const {Sound}=await import('../../sound.ts')
  const sounds=[],terrain={surface(){return 1}}
  const sound=Object.assign(Object.create(Sound.prototype),{grounded:false,lastStep:-1,nextMix:1,
    engine:{active:true,foot:(side,material,run,w)=>sounds.push([material,w]),tone:hz=>sounds.push(hz)}})
  const p=new Walker()
  p.teleport(0,0,0,0)
  for(const w of [.25,.5,.85]){
    sound.grounded=false
    sound.landing(p,w,terrain)
    sound.tick(p,terrain,undefined,0,false)
  }
  p.speed=1;p.phase=Math.PI
  sound.tick(p,terrain,undefined,0,false)
  p.land=1;sound.grounded=false
  sound.tick(p,terrain,undefined,0,false)
  assert.deepEqual(sounds,[['grass',.25],['grass',.5],['grass',.85],['grass',0],['grass',1],97])
})

test('the exact same late tap is spent by a short blocked roll, but blur before contact cancels the offer',()=>{
  for(const blur of [true,false]){
    const {box,p,step,of}=drop(2)
    if(!blur)box('closed',[0,1.4,-1.20],[1,1,.005])
    step(48);step(1,{jump:true});if(blur)p.clearEdges()
    step(96)
    assert.equal(of('landingResolved')[0].outcome,'crouch')
    assert.equal(of('launch').length,0);assert.equal(p.lastJump,-1)
  }
})

test('completed drive takes its direction from real momentum and ignores reversal until the feet return',()=>{
  const {step,p,of}=drop(4)
  step(72,{right:1});step(14,{jump:true,right:1})
  const start=p.x
  assert.equal(of('landingResolved')[0].outcome,'roll')
  step(24,{right:-1});near(p.heading,-Math.PI/2);near(p.x-start,.36)
  step(96,{right:-1});near(p.x-start,1.8);near(p.vx,1.8)
  step(1,{right:-1});assert(p.vx<1.8)
})

test('real deck: a 20 mm join is rollable, 21 mm or missing support is not',()=>{
  for(const rise of [.020,.021]){
    const {step,of,box}=drop(4)
    box('join',[0,.4+rise/2,-2],[2,rise/2,1])
    step(72);step(14,{jump:true})
    assert.equal(of('landingResolved')[0].outcome,rise===.020?'roll':'hard')
  }
  const {step,of,box}=drop(5,false)
  box('short',[0,.95,0],[2,.05,1])
  step(72);step(14,{jump:true})
  assert.equal(of('landingResolved')[0].outcome,'hard')
})

test('moving deck carries a winded landing once and sets roll direction relative to the arriving top',()=>{
  for(const jump of [false,true]){
    const {p,s,step,of,box}=drop(4.4,false)
    const deck=box('moving',[0,.35,-5],[5,.05,9],'driven')
    assert(s.drive(deck.handle,s.read(deck.handle),{position:[2,.35,-5]},2).ok)
    step(72);step(14,{jump})
    const [hit]=of('landingResolved')
    assert.equal(hit.outcome,jump?'roll':'hard')
    near(hit.incoming.pointVelocity[0],1);near(hit.incoming.velocity[0],0)
    const x=p.x
    step(jump?120:96,run)
    near(p.x-x,jump?1-1.8:.8)
    near(p.z,0)
    assert.equal(of('interrupted').length,0)
    assert.equal(of('ready').length,1)
  }
})

test('10: high falls grade once at touchdown, including the former 10 m legacy probe',()=>{
  for(const [height,loss] of [[9,30],[10,30],[11.999,30],[12,60],[15.681,60],[17.999,60],[18,100],[100,100]]){
    const {step,p,damage,legacy,changes,of,shoes}=drop(height,false)
    const n=Math.ceil(120*Math.sqrt(height/7.9))
    step(n-12);step(12,{jump:true})
    const [hit]=of('landingResolved')
    assert(hit,JSON.stringify({height,y:p.y}))
    assert.equal(hit.outcome,loss===30?'injury':'down')
    near(hit.closing,Math.sqrt(31.6*height));near(hit.drop,height)
    assert.equal(damage.hp,100-loss)
    assert.equal(hit.receipt.results[0].loss,loss)
    const body=damage.readBody()
    assert.equal(body.wounds.length,1)
    const [wound]=body.wounds
    assert.deepEqual([wound.zone,wound.grade,wound.kind],['leftLeg','severe','fracture'])
    assert.deepEqual(changes.map(e=>e.kind),['healthChanged','injuryChanged',...loss===30?[]:['bodyStateChanged'],'resolved'])
    const count=changes.length
    assert.deepEqual(damage.applyBatch([hit.receipt.results[0].contact]),hit.receipt)
    assert.equal(changes.length,count);assert.equal(damage.hp,100-loss)
    assert.equal(of('landingResolved').length,1);assert.equal(of('pain').length,1)
    assert.equal(of('launch').length,0);assert.deepEqual(legacy,[]);assert.deepEqual(shoes,[1])
    assert.equal(damage.next(producer),2)
  }
})

test('10: standing injury stops travel for 430 ms, then allows the full sprint and a fresh jump',()=>{
  const {step,p,damage,of,activity}=drop(10,false)
  const t=Math.sqrt(10/7.9),n=Math.ceil(120*t),back=Math.ceil(120*(t+.43))
  step(n,run)
  const z=p.z
  near(p.vz,0)
  assert(!activity.can('jump',{owner:'walker'}).allowed)
  step(back-n-1,{...run,jump:true})
  near(p.z,z);assert.equal(of('ready').length,0)
  step(1,run);near(p.z,z);assert.equal(of('ready').length,1)
  step(60,run);near(z-p.z,2.03)
  step(1,{...run,jump:true})
  near(of('launch')[0].lift,6.32);assert.equal(damage.hp,70)
})

test('11: refusal retains one deadline, including depleted HP and a retry after recovery',()=>{
  for(const prior of [20,100]){
    const {damage,step,of,legacy}=drop(prior===20?9:12,false)
    if(prior===20)damage.contact('player','ground','explicit',{dose:80,zone:'torso'})
    if(prior===20)damage.advance(2.4)
    step(150)
    const [hit]=of('landingResolved'),due=damage.deadline
    assert(hit.refused)
    assert.equal(hit.outcome,'down')
    assert.equal(hit.receipt.results[0].loss,prior===20?20:60)
    assert.equal(damage.readBody().wounds.find(w=>w.zone==='leftLeg').kind,'fracture')
    const duration=prior===20?4000:2400
    assert.equal(due,damage.now+duration)
    damage.advance((duration-1)/1000)
    assert.equal(damage.deadline,due);assert(damage.incapacitated)
    damage.advance(.001)
    assert.equal(damage.deadline,null)
    damage.advance(.1)
    assert.deepEqual(damage.applyBatch([hit.receipt.results[0].contact]),hit.receipt)
    assert.equal(damage.hp,prior===20?25:40);assert(!damage.incapacitated)
    assert.equal(of('ready').length,1);assert.deepEqual(legacy,[])
  }
})

test('12: a tap reaches the same decision on outdoor, indoor, roof, stair and bridge approaches',async()=>{
  const {Physics}=await import('../../physics.ts')
  for(const kind of ['outdoor','room','roof','stairs','bridge']){
    const {p,phys,box,step,of,damage}=drop(kind==='outdoor'?4:4.4,false)
    if(kind==='room'){
      phys.current={level:2}
      phys.height=()=>.4
    }else if(kind==='stairs'){
      for(let i=0;i<4;i++)box('tread-'+i,[0,.35-.15*i,-.35*i],[1,.05,.175])
    }else if(kind!=='outdoor')box(kind,[0,.35,-3],[2,.05,5])
    if(kind==='bridge'){
      const lake={name:'Silver Lake',p:[[-10,-10],[10,-10],[10,10],[-10,10]]}
      phys.streams={at:()=>[lake],around:()=>[lake]}
      phys.bridges={at:()=>[]}
      phys.wet=Physics.prototype.wet;phys.swimmable=Physics.prototype.swimmable
      assert(phys.swimmable(0,0))
      phys.bridges.at=()=>[{p:[[0,-8],[0,8]],w:4}]
      assert(!phys.swimmable(0,0))
    }
    step(72);step(14,{jump:true})
    const records=of('landingResolved')
    assert.equal(records.length,1,kind)
    near(records[0].drop,4)
    assert.equal(records[0].outcome,kind==='stairs'?'hard':'roll',kind)
    step(120)
    assert.equal(of('ready').length,1);assert.equal(damage.next(producer),2);assert(!p.swimming)
  }
})

test('12: dive and voice consumers see one legal launch, contact and return, with no callbacks after teardown',()=>{
  for(const [mode,lift] of [['valid',6],['stale',5.55],['range',5.55],['unbounded',5.55]]){
    const {p,step,flight,of}=fixture()
    const off=flight.registerDive(q=>({...q,step:q.step-Number(mode==='stale'),token:'test-board',
      range:mode==='unbounded'?undefined:[4,mode==='range'?5:6.2],lift:6}))
    assert.throws(()=>flight.registerDive(()=>{}))
    step(120,{jump:true,jumpHeld:true})
    near(of('launch')[0].lift,lift)
    for(const kind of ['launch','landingResolved','ready'])assert.equal(of(kind).length,1)
    off();off();flight.stop();flight.stop()
    p.teleport(0,.4,0,0);step(120,{jump:true})
    assert.equal(of('launch').length,1)
    assert.throws(()=>flight.registerGrip(()=>{}))
    assert.throws(()=>flight.registerDive(()=>{}))
  }
})

test('12: rejected and stale proposals, one new serial after restore, right leg on a left-to-right rise',async()=>{
  const {loadedLeg}=await import('./landing.ts')
  assert.equal(loadedLeg({normal:[-.1,Math.sqrt(.99),0],heading:0}),'rightLeg')
  assert.equal(loadedLeg({normal:[0,1,0],heading:0}),'leftLeg')
  const {damage,step,of}=drop(9,false)
  const preview=damage.preview.bind(damage)
  let calls=0
  damage.preview=batch=>++calls===1?{status:'rejected',reason:'revision'}:preview(batch)
  step(129)
  assert.equal(calls,2);assert.equal(damage.hp,70)
  const receipt=of('landingResolved')[0].receipt
  const restored=new DamageModel(damage.save())
  restored.bindOwner(producer)
  const updates=[]
  restored.subscribe(e=>updates.push(...e))
  assert.deepEqual(restored.applyBatch([receipt.results[0].contact]),receipt)
  assert.equal(restored.hp,70);assert.equal(restored.next(producer),2);assert.deepEqual(updates,[])
  const world=fixture(false,{damage:restored})
  world.p.teleport(0,10,0,0);world.p.grounded=false
  world.step(136)
  assert.equal(restored.hp,40);assert.equal(restored.next(producer),3)
  assert.equal(updates.filter(e=>e.kind==='healthChanged').length,1)
})

test('lost acknowledgement reads the committed receipt without applying the hit again',()=>{
  const {step,damage,of,changes}=drop(10,false)
  const apply=damage.applyBatch.bind(damage)
  let calls=0
  damage.applyBatch=batch=>{calls++;apply(batch);throw Error('lost response')}
  step(136)
  assert.equal(calls,1)
  assert.equal(damage.hp,70)
  assert.equal(of('landingResolved')[0].receipt.results[0].loss,30)
  assert.equal(changes.filter(e=>e.kind==='resolved').length,1)
  assert.equal(of('pain').length,1)
})

test('only the landed face coalesces both feet until separation, never a separate strike',()=>{
  for(const variant of ['separated','arm','wall','car','other face','new fall']){
    const model=new DamageModel()
    model.bindOwner('physics-and-ragdoll')
    const body={owner:'test',id:'deck'},player={token:{}}
    const solver={falls:{player,resident:()=>undefined},read:h=>({mode:'awake',mass:h.owner.startsWith('rig/')?1.5:1500})}
    const {impact,end}=impacts({city:{},people:{}},solver,model)
    markLanding(player.token,{body,part:'top'})
    function hit(episode,bone='FootL',a=body,part='top',normal=[0,1,0],instigator){
      impact({a,b:{owner:'rig/'+bone,id:'player'},episode,step:12,substep:0,instigator,
        point:[0,0,0],normal,parts:[[part,bone]],closing:6})
    }
    hit('left');hit('right','FootR')
    end({episode:'left'})
    hit('thigh','ThighL');hit('palm','HandR')
    end({episode:'thigh'});end({episode:'palm'})
    assert.equal(model.hp,100)
    if(variant==='separated'){end({episode:'right'});hit('again')}
    if(variant==='arm')hit('arm','ArmL',body,'top',[0,1,0],'striker')
    if(variant==='wall')hit('wall','FootL',body,'top',[1,0,0])
    if(variant==='car')hit('car','FootL',{owner:'cars',id:'car'})
    if(variant==='other face')hit('rail','FootL',body,'rail')
    if(variant==='new fall'){player.token={};hit('again')}
    assert(model.hp<100,variant)
  }
})
