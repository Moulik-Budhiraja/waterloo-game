import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Walker} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {PlayerController} from './controller.ts'
import {capsule} from './cast.ts'

const dt=1/120
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<t,a+' != '+b)
function scene(x=0,y=.4,z=0){
  const p=new Walker(),s=new PhysicsService(),events=[]
  const phys={plan:{terrain:{},floor:()=>0},bodies:s,height:()=>0,roof:()=>Infinity,
    swimmable:()=>false,wet:()=>false}
  const c=new PlayerController(p,phys,s,()=>{})
  p.teleport(x,y,z,0)
  c.onMotion(e=>events.push(e))
  function box(id,position,half,mode='static'){
    const b=s.registerBody({id,owner:'test',position,parts:[{id,shape:{kind:'box',half}}],mode})
    assert(b.ok,b.reason)
    return b
  }
  const plate=()=>box('deck',[0,.35,-5],[5,.05,9],'driven')
  function drive(b,offset,time=1,angle=0){
    const from=s.read(b.handle)
    const to={position:from.position.map((a,i)=>a+offset[i]),orientation:[0,Math.sin(angle/2),0,Math.cos(angle/2)]}
    const r=s.drive(b.handle,from,to,time)
    assert(r.ok,r.reason)
  }
  function step(seconds=dt,forward=0,jump=false){
    c.frame()
    c.collect(seconds,{forward,jump,run:false,right:0},0)
    s.advance(seconds)
  }
  let token=0
  function request(owner){
    const {generation,step,session}=c.readMotion()
    return {owner,token:String(++token),generation,step,session}
  }
  return {s,p,c,phys,events,box,plate,step,drive,request}
}

test('driven aisle carries a fixed anchor and a local stride once, including after stop',()=>{
  for(const walk of [0,1]){
    const {c,p,step,plate,box,drive,request,events}=scene(),deck=plate()
    assert(c.attach({...request('moving-platform-riding'),part:'deck',body:deck.handle}).ok)
    drive(deck,[1,0,0])
    if(walk)for(const a of [-1,1])drive(box('side'+a,[a*.35,1.4,-1.5],[.05,1,1],'driven'),[1,0,0])
    step(.5,walk)
    const m=c.readMotion()
    near(m.velocity[0],1);near(m.relative[0],0);near(m.floor.transform.local[0],0)
    step(.5,walk);step(.2)
    near(p.x,1);near(-p.z,walk*1.8335);near(p.y,.4)
    near(p.phase,walk*1.8335*Math.PI*2/1.62)
    assert(!events.some(e=>e.kind==='contact'||e.kind==='repair'||e.kind==='landing'))
  }
})
test('rotation about an offset anchor, jump and genuine support removal inherit velocity once',()=>{
  for(const jump of [false,true]){
    const {c,p,step,plate,drive}=scene(1,.4,-5),deck=plate()
    drive(deck,[0,0,0],1,Math.PI/2)
    step(.5)
    near(p.x,Math.SQRT1_2);near(p.z,-5-Math.SQRT1_2);near(p.heading,Math.PI/4)
    const v=c.readMotion().floor.velocity
    near(v[0],-Math.PI/2*Math.SQRT1_2);near(p.phase,0)
    if(!jump)deck.remove()
    step(dt,0,jump)
    assert(!p.grounded)
    near(p.vx,v[0],.05);near(p.vz,v[2],.05)
    step()
    near(p.vx,v[0],.1)
  }
})
test('closing wall and lift stop before a pinch, including crossing both endpoints in one solve',()=>{
  for(const lift of [false,true]){
    const {s,p,step,plate,box,drive,events}=scene(),deck=plate()
    const driven=lift?deck:box('leaf',[1,1.4,0],[.01,1,.7],'driven')
    if(lift)box('ceiling',[0,2.25,0],[2,.05,2])
    drive(driven,lift?[0,.5,0]:[-2,0,0],dt)
    step()
    const st=s.read(driven.handle)
    if(lift){near(p.y,.46);near(st.position[1],.41)}
    else {near(p.x,0);near(st.position[0],.30,.00011)}
    assert.equal(events.filter(e=>e.kind==='driveStop').length,1)
    assert(!events.some(e=>e.kind==='repair'))
  }
})
test('transfer tickets are single use and recheck the destination, refusal preserves origin and control',()=>{
  const {c,p,step,box,plate,request,events,s}=scene()
  plate()
  const ask=()=>c.transfer({...request('vehicle-enter-and-exit'),feet:[0,.4,-1],heading:0})
  const old=ask()
  assert(old.ok&&old.cancel())
  const current=ask()
  assert(!old.commit().ok)
  const pane=box('pane',[0,1.4,-1],[1,1,.005])
  assert(!current.commit().ok&&!ask().ok)
  near(p.z,0)
  step(.5,-1);near(p.z,.6755)
  pane.remove()
  const stale=request('stuck-recovery')
  assert(ask().commit().ok)
  near(p.z,-1);assert.deepEqual(c.interpolatedFeet(),[0,.4,-1])
  assert(!c.requestMove({...stale,delta:[0,0,.1]}).ok)
  assert.equal(events.filter(e=>e.kind==='transfer').length,1)
  const late=ask()
  c.dispose();c.dispose()
  assert(!late.commit().ok&&!s.movement)
})
test('one invalid placement produces one fault without a phantom launch, then normal motion',()=>{
  for(const at of [[0,-1,0],[0,1,0],[0,0,-1],[NaN,0,0]]){
    const {c,p,step,box,events}=scene(0,0)
    const stem=box('stem',[0,1,-1],[.01,1,.01])
    step()
    assert(!c.validateCandidate(at,true))
    step()
    near(p.z,0);near(p.y,0)
    stem.remove()
    step(.3,1);near(p.speed,1.93)
    assert.equal(events.filter(e=>e.kind==='repair').length,1)
    assert(!events.some(e=>e.kind==='launch'))
    assert(Object.isFrozen(c.readMotion().history))
  }
  const {step,p}=scene(0,0)
  step()
  p.z=NaN
  step()
  near(p.z,0)
})
test('both posture owners preserve the base under a lintel, stale and duplicate moves are inert',()=>{
  const {p,c,box,step,request}=scene(0,0)
  const folded={...capsule,halfLength:.2}
  assert(c.resize({...request('crouch-and-sneak'),shape:folded}).ok)
  const ceiling=box('low',[0,1.2,0],[1,.1,3])
  step(.3,1);near(-p.z,.2895);near(p.y,0)
  assert(!c.resize({...request('prone-crawl'),shape:capsule}).ok)
  assert.deepEqual(c.readMotion().shape,folded)
  ceiling.remove()
  assert(c.resize({...request('prone-crawl'),shape:capsule}).ok)
  const correction={...request('crowd-contact'),delta:[.1,0,0]}
  assert(c.requestMove(correction).ok)
  assert(!c.requestMove(correction).ok)
  near(p.x,.1)
})
test('gait spans, traction priority, camera, course, stumble and delegated separation use committed samples',()=>{
  const {p,c,box,step,request,events}=scene(0,0)
  step()
  const off=c.bindGaits('locomotion-gaits',{walk:1.4,run:7,walkSpan:2,runSpan:4})
  for(const [owner,traction,cap] of [['ice-and-snow-footing',.5,1.4],['wading-and-mud',.7,.9]]){
    assert(c.coating({...request(owner),id:'one',part:'floor',revision:0,acceleration:1,traction,cap}).ok)
  }
  step(.3,1);near(p.speed,.7);near(p.phase,Math.PI*.105)
  step(.1,1);near(p.speed,.9)
  box('post',[0,1,-1],[.01,1,.01])
  const probe=c.probeMove(capsule,c.interpolatedFeet(),[0,0,-2])
  assert(!probe.clear&&probe.contact.part==='post')
  let once=false
  c.onMotion(e=>{
    if(e.kind!=='contact'||once)return
    once=true
    c.requestMove({...request('crowd-contact'),delta:[.1,0,0]})
    near(p.x,0)
  })
  step(1,1)
  const hit=events.find(e=>e.kind==='contact')
  assert(hit.contact.speed>0&&hit.contact.blocked>0&&hit.contact.part==='post')
  assert(Object.isFrozen(hit.after)&&once&&p.x>0)
  off();off()
})
test('unavailable terrain does not accrue debt and confirmed water transfer invalidates dry edges',()=>{
  const {s,c,p,phys,request,step}=scene(0,0)
  let valid=false
  const requested=new Set()
  s.connectRegions({ready:()=>valid,request:key=>requested.add(key)})
  assert(!c.canStand([0,0,0]).clear&&!requested.size)
  step(.5,1);near(p.z,0)
  assert(requested.has('-1_-1'))
  valid=true
  step(.3,1);near(-p.z,.2895)
  const at={feet:[0,-20,0],heading:0,velocity:[.3,0,.4],swim:true}
  assert(!c.transfer({...request('surface-swimming'),...at}).ok)
  phys.swimmable=()=>true
  assert(c.transfer({...request('surface-swimming'),...at}).commit().ok)
  assert(p.swimming&&!p.grounded);near(p.vx,.3);near(p.vz,.4)
})


test('remote loaded Kitchener deck and Waterloo negative seam keep the same body at a post',async()=>{
  const {municipality}=await import('../held-props-and-grips/municipality.ts')
  for(const [city,x,z] of [['Waterloo',-256.1,-255.9],['Kitchener',4500,4500]]){
    assert.equal(municipality(x,z),city)
    const {p,s,c,step,box,events}=scene(x,0,z),pages=new Set()
    s.connectRegions({ready:key=>{pages.add(key);return true}})
    box('post',[x,1,z-1],[.01,1,.01])
    step(1,1)
    near(z-p.z,.7);near(p.vz,0)
    assert.equal(events.filter(e=>e.kind==='contact').length,1)
    assert(c.readMotion().history.region===Math.floor(x/256)+'_'+Math.floor((z-.7)/256))
    if(city==='Waterloo')assert(pages.has('-2_-1')&&pages.has('-1_-2'))
    step(.5,-1);near(p.z,z-.0245)
    c.dispose();s.dispose()
  }
})
test('the loaded neighbourhood outside a map edge never allows a crossing from inside',async()=>{
  const {CENTER,RADIUS}=await import('../../geo.ts')
  const {p,s,step}=scene(CENTER[0],0,CENTER[1]-RADIUS+.05)
  s.connectRegions({ready:()=>true})
  step(.5,1)
  near(p.z,CENTER[1]-RADIUS)
})

test('free prop receives one real impulse and the transient trajectory leaves no registration',()=>{
  const {step,s,p}=scene(0,0)
  const hits=[]
  s.on('impact',e=>hits.push(e))
  const b=s.registerBody({owner:'fixture',id:'loose',mass:2,position:[0,.8,-1],gravity:false,
    parts:[{id:'ball',shape:{kind:'sphere',radius:.15}}]})
  assert(b.ok)
  step(.47,1)
  assert(s.read(b.handle).velocity[2]<0)
  assert.equal(hits.length,1)
  assert(s.read(b.handle).position[2]<=p.z-.44+.001)
  assert.equal(s.states().length,1)
})

test('a shallow initial overlap separates once by the signed physics depth and cannot push through a second face',()=>{
  for(const trapped of [false,true]){
    const {p,step,box,events}=scene(0,0)
    step()
    if(trapped)box('rail',[.302,1,0],[.01,1,1])
    const wall=box('wall',[-.29,1,0],[.01,1,1])
    step()
    near(p.x,trapped?0:.01)
    assert.equal(events.filter(e=>e.kind==='repair').length,1)
    wall.remove()
    step(.3,1)
    near(p.speed,1.93)
  }
})
test('a failed car or seat exit keeps its owner until the same landing becomes clear',async()=>{
  const {Life}=await import('../../life.ts')
  const {Driving}=await import('../../driving.ts')
  const {p,box,phys}=scene(0,0)
  const leaf=box('door',[1,1,0],[.01,1,1])
  const life=new Life()
  life.seat={point:{},x:1,y:0,z:0,heading:0}
  life.stand(p)
  assert(life.seat);near(p.x,0)
  const drive=new Driving({},phys)
  drive.landing=()=>({x:1,y:0,z:0})
  drive.car={a:0};drive.store=()=>{}
  assert(!drive.park(p,{}));assert(drive.car)
  leaf.remove()
  assert(drive.park(p,{}));near(p.x,1)
  life.stand(p)
  assert.equal(life.seat,undefined)
})

test('exterior arrival ignores the departed vehicle, refuses a blocked floor and preserves the old level',()=>{
  const {c,p,box,phys}=scene(0,0)
  Object.assign(phys,{riding:true,carFloor:()=>8,upper:8,walkY:8,
    height(){return this.upper??this.carFloor?.()??this.plan.floor()}})
  assert.equal(c.arrivalY(3,0),0)
  const gate=box('gate',[3,.9,0],[.01,1,1])
  assert.equal(c.arrivalY(3,0),undefined)
  assert.equal(c.arrivalY(NaN,0),undefined)
  assert.equal(phys.upper,8);assert.equal(phys.walkY,8);near(p.x,0)
  gate.remove()
  assert.equal(c.arrivalY(3,0),0)
})
test('the swim handoff rechecks clearance at the actual waterline before changing owners',()=>{
  const {p,c,phys,box,request}=scene(0,0)
  phys.swimmable=()=>true
  const at={feet:[0,-20,0],velocity:[0,0,1],heading:1,swim:true}
  const a=c.transfer({...request('surface-swimming'),...at})
  assert(a.ok)
  const preview=new Walker()
  assert(preview.acceptSwim(phys,...at.feet,0,1))
  const rail=box('rail',[0,preview.y+1,0],[1,.1,.1])
  assert(!a.commit().ok)
  assert(!p.swimming);near(p.y,0)
  rail.remove()
  assert(c.transfer({...request('surface-swimming'),...at}).commit().ok)
  near(p.heading,1);near(p.y,preview.y)
})

test('standing up on a translating support keeps exactly one copy of its point velocity',()=>{
  const {s,p,c,plate,drive,step}=scene(),deck=plate()
  drive(deck,[1,0,0])
  s.falls={player:{},before(){},after(){}}
  step()
  s.falls.after=()=>{
    p.x=2*dt;p.vx=1
    s.falls=undefined
  }
  step()
  const sample=c.readMotion()
  near(sample.relative[0],0);near(sample.velocity[0],1)
  near(sample.floor.transform.local[0],0)
  step(.25)
  near(p.x,.25+2*dt);near(p.phase,0)
})

for(const crowd of [true,false])test((crowd?'a crowd nudge':'a reach step')+' onto the landing drops the moving deck before the next jump',()=>{
  const {s,p,c,box,drive,step,request}=scene(-.08,.4,0)
  const deck=box('deck',[-1,.35,0],[1,.05,3],'driven')
  box('landing',[1,.35,0],[1,.05,3])
  drive(deck,[0,0,1])
  step()
  near(c.readMotion().floor.velocity[2],1)
  if(crowd){
    c.frame(()=>{p.x+=.16})
    c.collect(dt,{forward:0,right:0,run:false,jump:false},0)
    s.advance(dt)
  }else assert(c.requestMove({...request('reach'),delta:[.16,0,0]}).ok)
  near(p.x,.08)
  const arrived=c.readMotion()
  assert.equal(arrived.floor.part,'landing')
  deck.remove()
  step(dt,0,true)
  assert(p.vy>5,'jump from the pavement should launch immediately')
  near(p.vz,0)
  near(arrived.floor.velocity[2],0)
  assert.equal(arrived.floor.transform,undefined)
})
