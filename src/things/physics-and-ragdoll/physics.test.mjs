import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PhysicsService} from './service.ts'
import {dt} from './body.ts'
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<=tol,a+' != '+b)
const ball=(radius=.2)=>({kind:'sphere',radius})
const box=(x=.2,y=x,z=x)=>({kind:'box',half:[x,y,z]})
const part=(shape,id='main')=>({id,shape})
function placed(s,id,position,shape=ball(),options={}){
  const r=s.registerBody({id,owner:'test',gravity:false,position,parts:[part(shape)],...options})
  assert.ok(r.ok,r.reason)
  return r
}
function trace(s,kind){
  const events=[]
  s.on(kind,e=>events.push(e))
  return events
}
test('single-tick forces expire without dropping or reordering longer forces and torques',()=>{
  const sustained=new PhysicsService(),single=new PhysicsService()
  const a=placed(sustained,'body',[0,0,0],box(),{mass:13}).handle
  const b=placed(single,'body',[0,0,0],box(),{mass:13}).handle
  const commands=[
    [1,[0,1,0],[3,-2,5]],
    [4,[.2,-.5,0],[3.5,2,-1]],
    [2,null,[.1,.2,-.3]],
    [1,null,[0,.1,0]],
    [3,[.2,1,0],[0,.1,0]]
  ]
  const submit=(s,h,steps,point,v)=>point?s.forceAt(h,point,v,steps):s.torque(h,v,steps)
  for(const c of commands)assert.ok(submit(sustained,a,...c).ok)
  for(let tick=0;tick<7;tick++){
    for(const [duration,p,v] of commands)if(tick<duration)assert.ok(submit(single,b,1,p,v).ok)
    sustained.advance(dt)
    single.advance(dt)
    assert.deepEqual(sustained.read(a),{...single.read(b),generation:a.generation})
  }
})
function pair(speed=4,mass=2,hz=60,mode='awake'){
  const s=new PhysicsService(),events=trace(s,'*')
  assert.ok(s.surface('hard','hard',{friction:0,restitution:.5}).ok)
  const a=placed(s,'A',[-1.4,1,-3],ball(),{mass:2,velocity:[speed,0,0]})
  const b=placed(s,'B',[0,1,-3],ball(),{mass,mode})
  if(hz){for(let t=0;t<.5-1e-10;t+=1/hz)s.advance(Math.min(1/hz,.5-t))}
  else{s.advance(.4);s.advance(.1)}
  assert.equal(s.tick,60)
  const [hit,...extra]=events.filter(e=>e.kind==='impact')
  assert.equal(extra.length,0)
  return {s,hit,events,a:s.read(a.handle),b:s.read(b.handle)}
}
test('one solve clock, exact calibrated impacts, mass and speed scaling',()=>{
  for(const hz of [30,60,120,144,0]){
    const {hit,a,b,events}=pair(4,2,hz)
    near(hit.time,.25);near(hit.impulse,6);near(hit.energy,8)
    near(a.velocity[0],1);near(b.velocity[0],3)
    near(a.position[0],-.15);near(b.position[0],.75)
    assert.deepEqual(events.map(e=>e.kind),['contactBegin','impact','contactEnd'])
  }
  const heavy=pair(4,6),fast=pair(8)
  near(heavy.hit.impulse,9);near(heavy.a.velocity[0],-.5);near(heavy.b.velocity[0],1.5)
  near(fast.hit.time,.125);near(fast.hit.impulse,12);near(fast.hit.energy,32)
})
test('sensor crossing records both edges without exchange, including a single-step traversal',()=>{
  for(const speed of [4,400]){
    const {hit,events,a}=pair(speed,2,30,'sensor')
    assert.equal(hit,undefined)
    assert.deepEqual(events.map(e=>e.kind),['contactBegin','contactEnd'])
    near(events[0].time,1/speed);near(events[1].exit,1.8/speed)
    near(a.velocity[0],speed)
  }
})
test('slack, taut and inclusive cap, impulse before break',()=>{
  for(const breakImpulse of [2,3]){
    const s=new PhysicsService(),events=trace(s,'jointBreak')
    const a=placed(s,'A',[-.5,1,0],ball(),{mass:2,velocity:[-1,0,0]}).handle
    const b=placed(s,'B',[.5,1,0],ball(),{mass:2,velocity:[1,0,0]}).handle
    assert.ok(s.joint({id:'line',kind:'rope',a,b,length:1.2,breakImpulse}).ok)
    s.advance(.1-dt);near(s.read(a).velocity[0],-1)
    s.advance(dt);near(s.read(a).velocity[0],0);near(s.read(b).velocity[0],0)
    assert.equal(events.length,breakImpulse===2?1:0)
    if(events.length){near(events[0].impulse,2);near(events[0].time,.1)}
    s.advance(.1);s.impulseAt(a,s.read(a).position,[-1,0,0]);s.advance(.1)
    near(s.read(a).velocity[0],breakImpulse===2?-.5:-.25)
    near(s.read(b).velocity[0],breakImpulse===2?0:-.25)
  }
})
test('island sleeps, remains queryable, rejects deep insertion, loses support as a group',()=>{
  const s=new PhysicsService(),wake=trace(s,'wake'),sleep=trace(s,'sleep'),impacts=trace(s,'impact')
  s.surface('hard','hard',{restitution:0,friction:.6})
  const slab=placed(s,'slab',[0,.35,-4],box(1.5,.05,1.5),{mode:'static'})
  const cubes=[.6,1,1.4].map((y,i)=>placed(s,String(i),[0,y,-4],box(),{gravity:true}).handle)
  s.advance(2)
  assert.equal(sleep.length,3);assert.equal(impacts.length,0)
  const before=cubes.map(h=>s.read(h))
  before.forEach((v,i)=>{near(v.position[1],.6+i*.4,.005);assert.equal(v.mode,'sleeping')})
  assert.equal(s.ray([0,2,-4],[0,.1,-4])[0].body,cubes[2])
  assert.equal(s.registerBody({id:'fourth',owner:'test',position:[0,1.4,-4],parts:[part(box())]}).ok,false)
  assert.deepEqual(cubes.map(h=>s.read(h)),before)
  slab.remove();slab.remove()
  assert.equal(wake.length,3)
  s.advance(.1)
  cubes.forEach((h,i)=>near(before[i].position[1]-s.read(h).position[1],.04905,.005))
})
test('thin panes, both directions, moving targets and ordered visibility',()=>{
  for(const sign of [1,-1]){
    const s=new PhysicsService(),events=trace(s,'impact')
    const a=placed(s,'shot',[0,1,sign],ball(.04),{velocity:[0,0,-sign*360]})
    const b=placed(s,'pane',[0,1,0],box(1,1,.005),{mode:'driven'})
    placed(s,'back',[0,1,-sign],box(),{mode:'static'})
    const hits=s.ray([0,1,sign],[0,1,-sign],{ignore:[a.handle]})
    assert.deepEqual(hits.map(v=>v.body.id),['pane','back'])
    near(hits[0].fraction,.4975)
    s.drive(b.handle,s.read(b.handle),{position:[0,1,sign*.1]},dt)
    s.advance(dt)
    near(events[0].time,.955/372);near(events[0].closing,372)
    assert.ok(s.read(a.handle).position[2]*sign>0)
  }
})

test('exact free flight, torque, point impulses, carried time and shortest-arc interpolation',()=>{
  const s=new PhysicsService(),shown=[]
  const h=placed(s,'ball',[512,10,-607],ball(.5),{mass:2,gravity:true,writePose:p=>shown.push(p)}).handle
  s.advance(0);s.advance(.001)
  assert.equal(s.tick,0)
  s.advance(.083)
  assert.equal(s.tick,10);near(s.remaining,.084-10*dt)
  near(s.read(h).position[1],10-4.905*(10*dt)**2)
  s.advance(.916);near(s.read(h).position[1],5.095)
  near(shown.at(-1).position[1],10-4.905*(1-dt)**2)
  assert.ok(s.impulseAt(h,[512,6.095,-607],[2,0,0]).ok)
  near(s.read(h).spin[2],-10)
  s.setMass(h,4);near(s.read(h).velocity[0],.5);near(s.read(h).spin[2],-5)
  assert.ok(s.forceAt(h,s.read(h).position,[120,0,0],2).ok)
  s.advance(3*dt);near(s.read(h).velocity[0],1)
  near(Math.hypot(...s.read(h).orientation),1)
})
test('validated hull and parallel-axis mass properties, mutual groups and atomic replacement',()=>{
  const s=new PhysicsService()
  const parts=[-1,1].map(x=>({id:String(x),shape:ball(.5),offset:[x,0,0]}))
  const h=placed(s,'compound',[100,0,100],ball(),{parts,mass:2,group:'toy',accepts:['hand']}).handle
  const state=s.read(h)
  near(state.inertia[0],.2);near(state.inertia[4],2.2)
  assert.throws(()=>{state.position[0]=0})
  assert.equal(s.overlap(ball(.2),{position:[101,0,100]}).length,0)
  const hit=s.overlap(ball(.2),{position:[101,0,100]},{group:'hand',accepts:['toy']})[0]
  assert.equal(hit.fraction,0);assert.equal(hit.part,'1')
  assert.equal(s.replaceParts(h,[{...parts[0],share:-1}],2).ok,false)
  assert.equal(s.replaceParts(h,[part({kind:'hull',vertices:[[0,0,0],[0,1,0],[0,0,1],[0,1,1]]})],2).ok,false)
  assert.deepEqual(s.read(h),state)
  const vertices=Array.from({length:8},(_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1])
  assert.ok(s.replaceParts(h,[part({kind:'hull',vertices})],2).ok)
  near(s.read(h).inertia[0],4/3)
  assert.equal(s.replaceParts(h,parts,2).ok,false)
})
test('release is atomic, old handle stays invalid and notification writes are deferred',()=>{
  const s=new PhysicsService()
  const held=placed(s,'item',[0,1,0],ball(),{mode:'held'})
  placed(s,'wall',[2,1,0],box(),{mode:'static'})
  const launch={transaction:'once',position:[2,1,0],velocity:[10,0,0],spin:[0,0,0]}
  assert.equal(s.release(held.handle,launch).ok,false)
  assert.equal(s.read(held.handle).mode,'held')
  launch.position=[0,1,0]
  assert.ok(s.release(held.handle,launch).ok)
  assert.equal(s.release(held.handle,launch).ok,false)
  const events=trace(s,'*')
  s.on('impact',held.remove)
  s.advance(20*dt)
  assert.ok(s.read(held.handle))
  s.advance(dt)
  assert.equal(s.read(held.handle),null)
  assert.deepEqual(events.map(e=>e.kind),['contactBegin','impact','contactEnd','removed'])
  const next=placed(s,'item',[0,0,0])
  held.remove()
  assert.equal(s.wake(held.handle).ok,false)
  assert.ok(s.read(next.handle))
  s.dispose();assert.equal(s.read(next.handle),null)
})
test('all force owners observe one start state and no airborne sleep',()=>{
  const s=new PhysicsService(),h=placed(s,'free',[0,0,0]).handle
  s.advance(1);assert.equal(s.read(h).mode,'awake')
  const off=s.beforeStep(()=>s.impulseAt(h,[0,0,0],[1,0,0]))
  let other
  const stop=s.beforeStep(states=>{other=[states[0].velocity[0],s.read(h).velocity[0]]})
  s.advance(dt);off();stop()
  assert.deepEqual(other,[0,0])
  near(s.read(h).velocity[0],1)
})
test('event listeners share one frozen motion until the next step',()=>{
  const s=new PhysicsService(),samples=[]
  placed(s,'wall',[0,1,0],box(),{mode:'static'})
  const h=placed(s,'ball',[-1.4,1,0],ball(),{mass:2,velocity:[4,0,0]}).handle
  s.on('impact',()=>{
    samples.push(s.motion(h))
    s.impulseAt(h,s.read(h).position,[0,4,0])
    s.on('*',e=>{if(e.kind==='impact')samples.push(s.motion(h))})
  })
  s.advance(.25)
  const {mode,mass,level,revision,velocity}=s.read(h)
  assert.equal(samples.length,2)
  assert.equal(samples[0],samples[1])
  assert.deepEqual(samples[0],{mode,mass,level,revision,velocity})
  assert.ok(Object.isFrozen(samples[0])&&Object.isFrozen(samples[0].velocity))
  s.advance(dt)
  near(samples[0].velocity[1],0)
  near(s.motion(h).velocity[1],2)
})
test('sorted state and motion reads track removals and replacement generations',()=>{
  const s=new PhysicsService()
  const first=placed(s,'b',[0,1,0]).handle
  const ids=()=>s.states().map(state=>state.id)
  assert.deepEqual(ids(),['b'])
  placed(s,'a',[3,1,0])
  assert.deepEqual(ids(),['a','b'])
  assert.equal(s.motion({...first}),null)
  assert.equal(s.read({...first}),null)
  assert.ok(s.remove(first).ok)
  assert.deepEqual(ids(),['a'])
  const next=placed(s,'b',[0,1,0],ball(),{mass:3}).handle
  assert.deepEqual(ids(),['a','b'])
  assert.equal(s.motion(first),null)
  assert.equal(s.motion(next).mass,3)
  s.dispose()
  assert.deepEqual(ids(),[])
  assert.equal(s.motion(next),null)
})
test('support, slide and roll share a frozen contact and respect listener changes',()=>{
  const s=new PhysicsService(),events=[]
  placed(s,'floor',[0,-.1,0],box(5,.1,5),{mode:'static'})
  placed(s,'ball',[0,.2,0],ball(),{gravity:true,velocity:[3,0,0],spin:[1,0,0]})
  const names=['support','slide','roll']
  const stop=s.on('*',e=>{if(names.includes(e.kind))events.push(e)})
  s.advance(dt)
  assert.deepEqual(events.map(e=>e.kind),names)
  assert.ok(events[1].slip>0)
  for(const e of events){
    assert.ok(Object.isFrozen(e)&&Object.isFrozen(e.parts[0]))
    for(const field of ['parts','materials','normal','point','a','b']){
      assert.ok(Object.isFrozen(e[field]))
      assert.equal(e[field],events[0][field])
    }
  }
  stop()
  const roll=trace(s,'roll')
  s.advance(dt)
  assert.equal(roll.length,1)
  assert.notDeepEqual(roll[0].point,events[0].point)
  assert.equal(events.length,3)
})
test('a new impulse on a resting pair still reports the full incoming contact',()=>{
  const s=new PhysicsService(),impacts=trace(s,'impact'),begins=trace(s,'contactBegin')
  placed(s,'floor',[0,-.1,0],box(5,.1,5),{mode:'static'})
  const {handle}=placed(s,'ball',[0,.2,0],ball(),{gravity:true})
  s.advance(12*dt)
  assert.equal(impacts.length,0)
  assert.equal(begins.length,1)
  assert.ok(s.impulseAt(handle,s.read(handle).position,[1,-3,0]).ok)
  s.advance(dt)
  assert.equal(impacts.length,1)
  const [hit]=impacts
  assert.equal(hit.episode,begins[0].episode)
  assert.equal(hit.contacts.length,1)
  const [contact]=hit.contacts
  assert.deepEqual(contact.incoming,hit.incoming)
  assert.deepEqual(contact.friction,hit.friction)
  assert.equal(contact.energy,hit.energy)
  assert.equal(contact.slip,hit.slip)
  assert.ok(contact.closing>=3&&contact.energy>0&&contact.slip>0)
})
test('swept rotating tip, query order, smooth recovery after changing the surface',()=>{
  const s=new PhysicsService()
  const wall=placed(s,'wall',[.7,0,-.7],box(.025,.2,.025),{mode:'static'})
  const shape=box(1.2,.03,.03)
  const p={position:[0,0,0]}
  const hits=s.sweep(shape,p,{...p,orientation:[0,Math.SQRT1_2,0,Math.SQRT1_2]})
  assert.equal(hits[0].body,wall.handle)
  assert.ok(hits[0].fraction>.4&&hits[0].fraction<.5)
  const bar=placed(s,'bar',[0,0,0],shape,{spin:[0,Math.PI/2/dt,0]})
  const impact=trace(s,'impact')
  s.advance(dt)
  assert.ok(impact.length===1&&s.read(bar.handle).spin[1]<Math.PI/2/dt)
  wall.remove()
  assert.equal(s.ray([0,0,0],[1,0,-1],{ignore:[bar.handle]}).length,0)
})

test('rounded barrier cap is solid at body height, transparent above and after grid change',async()=>{
  const {Grid}=await import('../../geo.ts')
  const {liveWorld}=await import('./world.ts')
  const outdoor={grid:new Grid(1)},empty={grid:new Grid(1)}
  const barrier={a:[603,209],b:[605,209],r:.041,base:-1,top:2.44,camera:false}
  outdoor.grid.addBox(barrier,[603,209,605,209],.5)
  const world=liveWorld({physics:{outdoor,furniture:empty},plan:{floor:()=>0,blocks:new Grid()},
    ground:{},rooms:{live:new Map()},sound:{}})
  const s=new PhysicsService(world)
  const events=trace(s,'impact')
  s.surface('hard','wall',{friction:0,restitution:.2})
  const a=placed(s,'ball',[598.5,1,209],ball(.04),{velocity:[90,0,0]})
  s.advance(.075)
  near(events[0].time,4.419/90)
  near(events[0].impulse,108);near(s.read(a.handle).velocity[0],-18)
  assert.equal(s.ray([600,3,209],[606,3,209]).length,0)
  assert.equal(s.ray([600,1,209],[606,1,209],{owner:'world'}).length,1)
  outdoor.grid=new Grid(1)
  assert.equal(s.ray([600,1,209],[606,1,209],{owner:'world'}).length,0)
})
test('below rebound threshold, inclusive restitution boundary and invalid inputs',()=>{
  for(const [speed,e] of [[.499,0],[.5,1],[40,1]]){
    const s=new PhysicsService()
    assert.equal(s.surface('hard','hard',{restitution:1.01,friction:0}).ok,false)
    assert.equal(s.material('glass',{friction:2.01,restitution:.3}).ok,false)
    assert.ok(s.surface('hard','hard',{restitution:1,friction:0}).ok)
    placed(s,'wall',[.4,0,0],ball(),{mode:'static'})
    const a=placed(s,'ball',[0,0,0],ball(),{velocity:[speed,0,0]})
    assert.equal(s.impulseAt(a.handle,[0,0,0],[NaN,0,0]).ok,false)
    assert.equal(s.setMass(a.handle,0).ok,false)
    assert.equal(s.registerBody({owner:'test',id:'wall',position:[0,0,0],parts:[part(box())]}).ok,false)
    s.advance(dt)
    near(s.read(a.handle).velocity[0],-speed*e)
  }
})

test('a driven sweep ends at its timestamp and cannot strike beyond its endpoint',()=>{
  const s=new PhysicsService()
  const a=placed(s,'driver',[0,0,0],ball(.1),{mode:'driven'}).handle
  placed(s,'target',[.5,0,0],ball(.1))
  const events=trace(s,'impact')
  s.drive(a,s.read(a),{position:[.2,0,0]},dt/4)
  s.advance(dt)
  assert.equal(events.length,0)
  near(s.read(a).position[0],.2)
  assert.equal(s.drive(a,s.read(a),{position:[.3,0,0]},dt/4).ok,false)
})
test('surface callbacks and force producers see the same immutable state, torque lasts one tick',()=>{
  const s=new PhysicsService()
  const a=placed(s,'a',[0,0,0],ball(.5),{mass:2}).handle
  let surface
  assert.ok(s.surface('rubber','turf',(states,tick)=>{
    surface=states
    assert.equal(tick,1)
    return {friction:0,restitution:.2}
  }).ok)
  s.beforeStep(states=>{
    assert.equal(states,surface)
    s.torque(a,[0,24,0])
  })
  s.advance(dt)
  near(s.read(a).spin[1],1)
  near(s.read(a).orientation[1],Math.sin(dt/4))
})
test('hinge, fixed, distance and ball anchors constrain the selected degrees of freedom',()=>{
  for(const kind of ['fixed','hinge','ball','distance']){
    const s=new PhysicsService()
    const a=placed(s,'anchor',[0,0,0],ball(.1),{mode:'static'}).handle
    const b=placed(s,'door',[1,0,0],ball(),{velocity:[3,0,0],spin:[0,2,0]}).handle
    const d={kind,id:'link',a,b,anchorA:[kind==='distance'?0:1,0,0],length:1,axis:[0,1,0],min:-.2,max:.2}
    assert.ok(s.joint(d).ok)
    s.advance(.25)
    const state=s.read(b)
    near(state.velocity[0],0)
    near(state.position[0],1)
    near(state.spin[1],kind==='fixed'||kind==='hinge'?0:2)
    near(2*Math.asin(state.orientation[1]),kind==='fixed'?0:kind==='hinge'?.2:.5)
  }
})
test('sweep the remainder after rebound and contain repeated reflections in one tick',()=>{
  const s=new PhysicsService()
  s.surface('hard','hard',{friction:0,restitution:1})
  for(const side of [-1,1])placed(s,'stop'+side,[side*.25,0,0],box(.05,1,2),{mode:'static'})
  const a=placed(s,'shot',[0,0,0],ball(.1),{velocity:[1000,0,2]}).handle
  s.advance(dt)
  const result=s.read(a)
  near(Math.abs(result.position[0]),.1,.0001)
  near(result.velocity[0],0,.0001)
  near(result.position[2],2*dt)
})

test('unexpected replacement and nonfinite load recover locally without delaying a free pair',async()=>{
  const {Body}=await import('./body.ts')
  const plank=new Body({owner:'world',id:'deck',position:[0,.35,0],mode:'static',parts:[part(box(2,.05,2))]},0)
  let loaded=true
  const s=new PhysicsService(bounds=>loaded&&bounds.intersectsBox(plank.swept(plank.lobes[0],0))?[plank]:[])
  const actor=placed(s,'actor',[0,.6,0],ball(),{gravity:true}).handle
  s.advance(.6);assert.equal(s.read(actor).mode,'sleeping')
  loaded=false;s.advance(dt)
  assert.equal(s.read(actor).mode,'awake')
  near(s.read(actor).velocity[1],-9.81*dt)
  const fault=trace(s,'fault')
  loaded=true;plank.p.y=.45
  const free=placed(s,'other',[5,1,0],ball(),{velocity:[1,0,0]}).handle
  s.advance(dt)
  assert.equal(fault.length,1)
  assert.ok(s.read(actor).position[1]>=.699)
  s.forceAt(actor,[0,.7,0],[1e300,0,0])
  s.advance(dt)
  assert.equal(fault.length,2);near(s.read(free).position[0],5+2*dt)
  assert.ok(s.read(actor).velocity.every(Number.isFinite))
})

test('material ownership survives late cleanup and active surface references',()=>{
  const s=new PhysicsService(),m={friction:.4,restitution:.6}
  const old=s.material('clay',m)
  assert.ok(old.ok&&old.remove().ok)
  const current=s.material('clay',m)
  assert.ok(current.ok)
  assert.ok(old.remove().ok)
  const get=()=>m
  const surface=s.surface('clay','wall',get)
  assert.ok(surface.ok)
  assert.equal(current.remove().ok,false)
  assert.ok(surface.remove().ok)
  const replacement=s.surface('wall','clay',get)
  assert.ok(replacement.ok&&surface.remove().ok)
  assert.equal(s.surface('clay','wall',m).ok,false)
  assert.ok(replacement.remove().ok)
  const a=placed(s,'pot',[0,0,0],ball(),{material:'clay'})
  assert.equal(current.remove().ok,false)
  assert.ok(a.remove().ok&&current.remove().ok)
  assert.equal(s.surface('clay','wall',m).ok,false)
})
