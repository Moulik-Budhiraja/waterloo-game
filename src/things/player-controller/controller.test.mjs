import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Walker,Bounds} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PlayerController} from './controller.ts'
import {capsule} from './sweep.ts'
import {project,segment} from './drive.ts'

const near=(x,y,t=1e-6)=>assert.ok(Math.abs(x-y)<=t,x+' != '+y)
const walk={forward:1},run={...walk,run:true}
function create(room){
  const p=new Walker(),plan={floor:()=>0,terrain:{},blocks:{around:()=>room?[room.l]:[]}}
  const phys={plan,wet:()=>false,swimmable:()=>false,roof:()=>Infinity,height:()=>0,furniture:new Bounds()}
  const s=phys.bodies=new PhysicsService(liveWorld({physics:phys,ground:{},plan,rooms:{live:new Map(room?[[room.l,room]]:[])},sound:{}}))
  const c=new PlayerController(p,phys,s,()=>{})
  const events=[]
  c.onMotion(e=>events.push(e))
  function box(id,x,z,w,d,y=1,h=1){
    const b=s.registerBody({owner:'fixture',mode:'static',id,position:[x,y,z],
      parts:[{id,shape:{kind:'box',half:[w,h,d]}}]})
    assert.ok(b.ok,b.reason)
    return b.remove
  }
  function step(time,input={},yaw=0){
    c.frame()
    c.collect(time,{forward:0,right:0,run:false,jump:false,...input},yaw)
    s.advance(time)
  }
  return {s,c,p,phys,step,box,events,count:type=>events.filter(e=>e.kind===type).length}
}
test('linear rise, brake and idle distance through all display rates',()=>{
  for(const hz of [30,60,120,144])for(const [input,speed] of [[walk,1.93],[run,5.8],[{forward:.5},.965]]){
    const {p,s,step}=create()
    for(let i=0;i<hz;i++)step(1/hz,input)
    assert.equal(s.tick,120)
    near(p.speed,speed)
    const factor=input.forward
    near(-p.z,speed*(1-.15*factor))
    step(.2)
    near(p.speed,0)
    near(-p.z,speed*(1-.05*factor))
    const phase=p.phase
    step(.5);near(p.phase,phase)
  }
})
test('velocity steering, reversal, outgoing gait, cap and opposite planes',()=>{
  const {p,step}=create()
  step(.3,walk);near(-p.z,.2895)
  step(.3,run);near(p.speed,5.8)
  step(.1,walk);near(p.speed,2.9)
  step(.1);near(p.speed,0)
  step(.3,walk,-Math.PI/2);near(p.vx,1.93)
  step(.3,{forward:-1},-Math.PI/2);near(p.vx,-1.93/3)
  p.pace=.2;step(.1,run);assert.ok(p.speed<=.2000001)
  const v=project({x:1,z:-2},[{x:-1,z:0},{x:0,z:1}])
  near(v.x,0);near(v.z,0)
  const half=segment({x:0,z:0},{x:0,z:-.965},1.93,5.8,.3)
  near(half.duration,.15);near(half.move.z,-.072375)
})
test('a 580 mm jamb is tangent, a 579 mm jamb blocks and immediately lets go',()=>{
  for(const gap of [.6,.58,.579]){
    const {box,step,p,count}=create()
    for(const i of [-1,1])box('side'+i,i*(gap/2+.05),-1.5,.05,1)
    step(1.5,walk);step(.2)
    const z=gap<.58?-.5+Math.sqrt(.29**2-(gap/2)**2):-2.7985
    near(p.z,z);near(p.x,0);near(p.vz,0)
    assert.equal(count('contact'),gap<.58?2:0)
    step(.5,{forward:-1});near(p.z,z+.6755)
  }
})
test('thin post, hold, removal, phase, continuous wall slide and 2 m sweep',()=>{
  const {box,p,step,c,events,count}=create()
  const remove=box('post',0,-1,.01,.01)
  near(c.probeMove(capsule,[0,0,0],[0,0,-2]).fraction,.35)
  step(.6,walk)
  const phase=p.phase
  near(-p.z,.70);near(p.vz,0);near(p.speed,0)
  step(.15,walk);near(p.phase,phase)
  assert.equal(count('contact'),1)
  const e=events.find(e=>e.kind==='contact')
  near((e.after.step-1+e.contact.fraction)/120,.30+(.70-.2895)/1.93)
  near(e.contact.speed,1.93)
  remove();step(.3,walk);near(-p.z,.9895)
  p.teleport(0,0,0,0)
  box('pane',0,-1,1,.005)
  step(.6,walk);step(.4,{...walk,right:1})
  near(-p.z,.705);near(p.vz,0);near(p.vx,1.93/Math.SQRT2)
  assert.equal(count('contact'),2)
  assert.ok(Object.isFrozen(e.after.feet))
})
test('camera-excluded live stem and tangent graze on the same input',()=>{
  const {p,phys,step,box}=create()
  box('graze',.3,-1,.01,.01)
  step(.5,run);near(-p.z,2.03)
  p.teleport(0,0,0,0)
  phys.furniture.circle(0,-1,.01,0,2,false).slender=true
  step(.5,run);near(-p.z,.7);near(p.vz,0)
  step(1/120,{forward:-1});assert.ok(p.z>-.7)
})
test('no replay after cancellation or teleport including stale future ground in air',()=>{
  const {p,c,step,count}=create()
  step(.001,{jump:true});p.clearEdges()
  step(.4);assert.equal(count('launch'),0)
  step(.05,{jump:true});near(p.vy,4.76)
  step(.95,{jumpHeld:true});assert.equal(count('launch'),1);assert.equal(count('landing'),1)
  p.lastGround=1.6;p.teleport(0,4,0,0)
  assert.equal(p.lastGround,-1)
  p.elapsed=0;p.grounded=false
  step(.6);near(p.vy,-9.48)
  p.lastGround=1.6
  step(1/120,{jump:true});near(p.vy,-9.48-15.8/120)
  let hard=0
  p.hardLanding=()=>{hard++;near(p.vy,-15.8*85/120)}
  step(.1);assert.equal(hard,1)
  c.dispose();c.dispose()
})
test('launch clearance is strict, clip crown at 1.74 m and keep the ground',()=>{
  for(const gap of [2.05,2.051]){
    const {box,step,p,count}=create()
    box('lintel',0,0,2,2,gap+.05,.05)
    step(.1,{jump:true})
    assert.equal(count('launch'),gap>2.05?1:0)
    assert.ok(p.y>=0&&p.y<=gap-1.74+1e-6)
  }
})
test('solve ownership, rebind and disposal',()=>{
  const {c,p,phys,s,step,count}=create()
  step(.001,walk);near(p.z,0)
  step(.084,walk);assert.equal(count('motion'),10)
  const fresh=phys.bodies=new PhysicsService()
  c.connect(fresh)
  c.collect(.4,{...run,right:0,jump:false},0)
  s.advance(.4);assert.equal(count('motion'),10)
  fresh.advance(.4);assert.equal(count('motion'),58)
  const held=p.z
  c.dispose();c.dispose()
  fresh.advance(.4);near(p.z,held)
})
test('a loaded walker keeps moving while every registered mobile body waits for a distant tile',()=>{
  const {s,c,p,step,count}=create()
  const remote=s.registerBody({owner:'prop',id:'remote',position:[514,1,2],velocity:[1,0,0],gravity:false,
    parts:[{id:'shell',shape:{kind:'sphere',radius:.1}}]})
  assert(remote.ok)
  let loaded=false
  s.connectRegions({ready:key=>key!=='2_0'||loaded})
  for(let i=0;i<90;i++)step(1/60,walk)
  assert.equal(count('motion'),180)
  assert(p.z< -2)
  near(s.read(remote.handle).position[0],514)
  assert.deepEqual(s.regions.missing(),['2_0'])
  loaded=true
  step(1/120)
  near(s.read(remote.handle).position[0],514+1/120)
  assert.deepEqual(s.regions.missing(),[])
  c.dispose();s.dispose()
})
test('an idle controller or an unloaded edge underfoot cannot advance a suspended world',()=>{
  const {s,c,p,step}=create()
  const remote=s.registerBody({owner:'prop',id:'remote',position:[514,1,2],gravity:false,
    parts:[{id:'shell',shape:{kind:'sphere',radius:.1}}]})
  assert(remote.ok)
  s.connectRegions({ready:key=>key!=='2_0'})
  s.advance(.1)
  near(s.time,0)
  // The player is at the origin, so the capsule also needs the negative tiles.
  const release=s.regions.suspend('-1_-1')
  step(.1,walk)
  near(s.time,0);near(p.z,0)
  release()
  step(1/60,walk)
  near(s.time,1/60);assert(p.z<0)
  c.frame()
  s.advance(.1)
  near(s.time,1/60)
  c.dispose();s.dispose()
})
test('a command that suspends a prepared tick cannot publish or spend a cleared jump',()=>{
  const {s,c,p,step,count}=create()
  let ready=false
  s.connectRegions({ready:key=>ready||key!=='1_0'})
  const body=s.registerBody({owner:'prop',id:'redirect',position:[255.8,1,2],gravity:false,
    parts:[{id:'shell',shape:{kind:'sphere',radius:.1}}]})
  assert(body.ok)
  s.beforeStep((_,tick)=>{
    if(tick===1)s.impulseAt(body.handle,s.read(body.handle).position,[18,0,0])
  })
  step(.4,{...run,jump:true})
  assert.equal(s.tick,0);near(p.z,0);near(p.vy,0)
  assert.equal(count('motion'),0)
  p.clearEdges()
  ready=true
  step(1/120)
  assert.equal(count('motion'),1);assert.equal(count('launch'),0);near(p.z,0)
  c.dispose();s.dispose()
})
test('stationary contact is quiet, glancing approach keeps the tangent, corner blocks both axes',()=>{
  const {box,p,step,count}=create()
  box('north',0,-1,3,.005)
  box('east',1,.005,.005,1)
  step(1,{...walk,right:1})
  near(p.x,.705);near(p.z,-.705);near(p.vx,0);near(p.vz,0)
  const phase=p.phase
  step(.5,{...walk,right:1})
  near(p.phase,phase);assert.equal(count('contact'),2)
  step(.3,{right:-1});near(p.vx,-1.93)
  step(.6,{right:1});near(p.x,.705)
  assert.equal(count('contact'),3)
})
test('short tap survives a fractional frame, launch spends grace, held key never repeats',()=>{
  const {p,step,count}=create()
  step(.001,{jump:true});step(.049)
  near(p.vy,4.76)
  step(.05,{jump:true});near(p.vy,3.97)
  step(1,{jumpHeld:true})
  assert.equal(count('launch'),1);assert.equal(count('landing'),1)
})
test('stand probe admits exact tangency, rejects overlap and leaves both samples alone',()=>{
  const {c,box,p,phys}=create()
  box('pane',0,-1,1,.005)
  phys.walkY=17
  const before=c.readMotion()
  assert.equal(c.canStand([0,0,-.705]).clear,true)
  assert.equal(c.canStand([0,0,-.706]).fraction,0)
  assert.equal(c.canStand([0,1,0]).reason,'unsupported')
  assert.equal(c.canStand([0,NaN,0]).reason,'nonfinite')
  assert.deepEqual(c.readMotion(),before);near(phys.walkY,17);near(p.z,0)
})
test('the solved door endpoint supersedes a clear start before player publication',()=>{
  const {p,phys,s,step}=create()
  const leaf=s.registerBody({owner:'door-handling',id:'leaf',mode:'driven',accepts:['solid'],
    position:[0,1,-.45],parts:[{id:'frame',shape:{kind:'box',half:[1,1,.005]}}]})
  assert(leaf.ok)
  step(.3,{right:1})
  p.vx=0;p.vz=-5.8
  const z=p.z
  s.beforeStep((_,tick)=>{
    const from=s.read(leaf.handle)
    assert(s.drive(leaf.handle,from,{position:[0,1,z-.315]},tick/120).ok)
    phys.movingDoors=new Bounds()
  })
  step(1/120,run)
  near(p.z,z-.02);near(p.vz,0)
})

test('sweep the full body over a room sill, checking the crown and returning to plan height',()=>{
  for(const ceiling of [1.75,Infinity]){
    const h=.012
    const room={l:{b:{id:123}},group:{children:[]},world:(x,z)=>[x,z],toRoom:p=>p,level:1,y:0,
      bounds:[-2,-3,2,2],body:{index:{array:[0,1,2,2,1,3]},
        attributes:{position:{array:[-1,h,-.9,1,h,-.9,-1,h,-1.1,1,h,-1.1]}}}}
    const {phys,p,step,events}=create(room)
    phys.roof=()=>ceiling
    step(1,walk)
    if(ceiling<1.74+h){
      near(p.speed,0);near(-p.z,.9-Math.sqrt(.29**2-(.29-h)**2))
    }else{
      near(-p.z,1.6405)
      near(Math.max(...events.map(e=>e.after.feet[1])),h)
      assert(events.every(e=>e.after.state==='supported'))
    }
    near(p.y,0)
  }
})

function plate(h,clearance){
  const rig=create()
  rig.box('plate',0,-5,5,9,.35,.05)
  rig.box('kerb',0,-2,2,1,.4+h/2,h/2)
  if(clearance)rig.box('soffit',0,-1.5,2,1,.4+h+clearance+.05,.05)
  rig.p.teleport(0,.4,0,0)
  return rig
}

test('M2: 200 mm rise, exact soffit fit, full decline and rejected millimetres',()=>{
  for(const [h,clearance,pass] of [[.2,0,true],[.201,0,false],[.2,1.739,false],[.2,1.74,true]]){
    const {step,p,count,events}=plate(h,clearance)
    step(1,walk);step(.2)
    near(-p.z,pass?1.8335:1-Math.sqrt(.29**2-(.29-h)**2))
    near(p.y,pass?.6:.4)
    if(pass){
      step(1,{forward:-1});step(.2)
      near(p.y,.4);near(p.z,0)
      for(const e of events){
        const [x,y,z]=e.after.feet,d=Math.max(0,1+z)
        if(d<.29)near(y,Math.max(.4,.6-.29+Math.sqrt(.29**2-d*d)))
        near(x,0)
      }
    }
    assert(events.every(e=>e.after.state==='supported'))
    assert.equal(count('landing'),0)
  }
})
test('M2: 201 mm descent has one air interval and a soft landing',()=>{
  const {p,step,count,events}=plate(.201)
  p.teleport(0,.601,-1.8,0)
  step(1,{forward:-1})
  assert(events.some(e=>e.after.state==='airborne'))
  assert.equal(count('landing'),1)
  assert.equal(events.find(e=>e.kind==='landing').landing.hard,false)
  near(p.y,.4)
})
function slope(degrees){
  const rig=create(),a=degrees*Math.PI/180
  const ok=rig.s.registerBody({owner:'fixture',mode:'static',id:'bank',position:[0,2.4-.05/Math.cos(a),0],
    orientation:[Math.sin(a/2),0,0,Math.cos(a/2)],parts:[{id:'bank',shape:{kind:'box',half:[2,.05,2]}}]})
  assert(ok.ok)
  rig.p.teleport(0,2.4+.29*(1/Math.cos(a)-1),0,0)
  return rig
}
test('M2: along-plane speed through 40 degrees, gravity above, no uphill drive or jump',()=>{
  for(const degrees of [39.999,40,40.001,45])for(const input of [walk,{}]){
    const {p,step,c,count}=slope(degrees)
    const a=degrees*Math.PI/180,slip=degrees>40
    const d=slip?-9.81*Math.sin(a)*.125:input.forward?.6755:0
    const y=p.y
    step(.5,input)
    near(-p.z,d*Math.cos(a));near(p.y-y,d*Math.sin(a))
    assert.equal(!!c.readMotion().slide,slip)
    if(slip){
      near(p.phase,0);near(Math.hypot(p.vy,p.vz),9.81*Math.sin(a)*.5)
      step(1/120,{jump:true})
      assert.equal(count('launch'),0);assert.equal(count('slideStart'),1)
    }else{
      step(.2);near(p.speed,0);assert(p.grounded)
    }
  }
})
test('M2: strict grace and buffer ages, single-owner landing, stale and consumed answers',()=>{
  for(const ticks of [10,11]){
    const {step,p,count}=create()
    p.teleport(0,.1,0,0)
    Object.assign(p,{elapsed:1,grounded:false,lastGround:1-ticks/120})
    step(1/120,{jump:true})
    assert.equal(count('launch'),+(ticks===10))
  }
  for(const ticks of [17,18])for(const roll of ['soft','roll','stale','older-press','blur']){
    const {step,p,c,count}=create()
    const calls=[]
    const off=c.bindFlight('jump-and-landing',{
      beforeSupport:event=>{
        assert.ok(event.velocity[1]<0&&event.edge>0)
        return {...event,outcome:roll==='soft'?'soft':'roll',step:event.step+Number(roll==='stale'),
          edge:event.edge-Number(roll==='older-press')}
      },
      commit:()=>calls.push('commit'),discard:()=>calls.push('discard')
    })
    const n=ticks
    p.teleport(0,15.8*n*n/2/120**2,0,0)
    p.grounded=false
    step(1/120,{jump:true});step((ticks-1)/120)
    assert.equal(count('landing'),1)
    if(roll==='blur')p.clearEdges()
    step(1/120)
    const stale=roll==='stale'||roll==='older-press'
    assert.equal(count('launch'),+(ticks===17&&(roll==='soft'||stale)))
    assert.deepEqual(calls,[stale?'discard':'commit'])
    off();off()
  }
})
test('M2: air owner uses one legal edge and the same sweeps, stale targets fall back',()=>{
  for(const stale of [false,true]){
    const {p,c,step,count,box}=create()
    box('pane',.34,0,.01,2)
    const release=c.bindFlight('jump-and-landing',{
      beforeMove:request=>{
        assert(Object.isFrozen(request.input))
        return {...request,step:request.step+Number(stale),lift:6.32,target:{x:1.93,z:0}}
      },
      beforeSupport:()=>undefined
    })
    step(.05,{jump:true});near(p.vy,(stale?5.55:6.32)-.79)
    step(.2,{jump:true})
    near(p.x,stale?0:.04);near(p.vx,0)
    assert.equal(count('launch'),1)
    assert.equal(count('contact'),stale?0:1)
    release();release()
    step(.8)
    assert.equal(count('landing'),1)
  }
})
test('M2: reverse halfway up the cap and skim along a refused riser',()=>{
  const {p,step,events}=plate(.2)
  step(.52,walk);step(.2)
  assert(p.y>.4&&p.y<.6)
  const z=p.z,y=p.y
  step(.1)
  near(p.y,y);near(p.z,z)
  step(.5,{forward:-1});near(p.y,.4)
  assert(events.every(e=>e.after.state==='supported'))
  const other=plate(.201)
  other.step(.6,walk)
  other.step(.5,{forward:1,right:1})
  near(other.p.y,.4);near(other.p.vx,1.93/Math.SQRT2);near(other.p.vz,0)
  near(-other.p.z,1-Math.sqrt(.29**2-.089**2))
})
test('M2: contour travel, downhill obstruction and release into air',()=>{
  const bank=slope(40)
  bank.step(.5,{right:1})
  near(bank.p.x,.6755);near(bank.p.vy,0)
  const {step,p,box,count}=slope(45)
  const remove=box('wall',0,.9,2,.01,3,1.35)
  step(.6,{right:1})
  near(p.z,.6);near(p.vz,0)
  assert(p.x>.7)
  assert.equal(count('landing'),0)
  remove()
  step(.1)
  assert(p.z>.6)
  step(1)
  assert.equal(count('slideEnd'),1)
})
test('M2: slide speed saturates at run pace and a level runout is not a landing',()=>{
  const {s,p,phys,c,step,count}=create()
  const a=Math.PI/4
  const registration=s.registerBody({owner:'fixture',mode:'static',id:'long-bank',
    position:[0,8-.05/Math.cos(a),0],orientation:[Math.sin(a/2),0,0,Math.cos(a/2)],
    parts:[{id:'bank',shape:{kind:'box',half:[2,.05,7]}}]})
  assert(registration.ok)
  p.teleport(0,8+.29*(Math.SQRT2-1),0,0)
  phys.height=()=>5.35
  step(1,walk)
  const g=9.81*Math.sin(a),t=5.8/g
  near(p.z,(g*t*t/2+5.8*(1-t))*Math.cos(a))
  near(Math.hypot(p.vz,p.vy),5.8)
  assert(c.readMotion().slide)
  step(.6)
  assert(p.grounded)
  assert.equal(count('slideEnd'),1)
  assert.equal(count('landing'),0)
  near(p.phase,0);near(p.speed,0)
  step(.3,{right:1});near(p.vx,1.93)
})
