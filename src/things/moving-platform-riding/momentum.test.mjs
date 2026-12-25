import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Walker} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {PlayerController} from '../player-controller/controller.ts'


const dt=1/120
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<t,a+' != '+b)
function scene(x=0,y=.4,z=0){
  const p=new Walker(),s=new PhysicsService(),events=[]
  const phys={plan:{terrain:{},floor:()=>0},bodies:s,height:()=>0,roof:()=>Infinity,
    swimmable:()=>false,wet:()=>false}
  const c=new PlayerController(p,phys,s,()=>{})
  p.teleport(x,y,z,0)
  new JumpFlight(c,p,phys)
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
  return {s,p,c,events,box,plate,step,drive}
}
import {JumpFlight} from '../jump-and-landing/flight.ts'
import {brake,mismatch} from './momentum.ts'

test('opposed surfaces, exact stop and traction',()=>{
  const d=mismatch([2,0,0],[-2,0,0],[0,1,0],1)
  near(d.x,4)
  for(const traction of [0,.5,1]){
    const q=brake({...d,x:2.9,traction},.15)
    near(q.end.x,Math.max(0,2.9-29*.15*traction))
    near(q.move.x,traction===1?.145:2.9*.15-14.5*traction*.15**2)
  }
})

for(const name of ['exit','entry','tread','edge','jump','remove'])test(name,()=>{
  const {p,s,step,events,c,box,drive,plate}=scene()
  if(name==='jump'||name==='remove'){
    const b=plate()
    drive(b,[2,0,0],2)
    step(.5)
    if(name==='remove')s.beforeStep((_,tick)=>{if(tick===61)b.remove()})
    step(.1,0,name==='jump')
    near(p.x,.6)
    near(p.y,name==='jump'?.876:.321)
    if(name==='remove')assert.equal(p.lastGround,-1)
    step(.7)
    if(name==='jump'){near(p.x,1.3);near(c.readMotion().relative[0],0)}
    assert.equal(events.filter(e=>e.kind==='landing').length,1)
  }else{
    const a=box('near',[0,.35,1.5],[5,.05,2.5],'driven')
    const b=name!=='edge'&&box('far',[0,name==='tread'?.45:.35,-3],[5,.05,2],'driven')
    if(name!=='entry')drive(a,[2.9,0,0],2)
    if(name==='entry'||name==='tread')drive(b,[2.9,0,0],2)
    step(.7,1)
    if(name==='edge'){near(p.x,1.015);near(c.readMotion().sole,.391978,.00001);near(p.y,.4-.29+Math.sqrt(.29**2-.0615**2),.0001)}
    step(.3,1);step(.2)
    if(name!=='edge'){
      near(p.x,name==='tread'?1.74:name==='exit'?1.005045:.734955,.00001)
      near(p.z,-1.8335)
      near(p.y,name==='tread'?.5:.4)
      assert.equal(events.filter(e=>e.kind==='driveStop'||e.kind==='landing').length,0)
    }
  }
  assert(!events.some(e=>e.fault))
})

test('opposite drives carry residual independently of gait on a frictionless receiver',()=>{
  const {c,box,drive,step,p,events}=scene()
  const a=box('a',[0,.35,1.5],[8,.05,2.5],'driven')
  const b=box('b',[0,.35,-3],[8,.05,2],'driven')
  c.bindRiding(()=>{},undefined,h=>h===b.handle)
  drive(a,[4,0,0],2);drive(b,[-4,0,0],2)
  step(1,1);step(.2)
  const m=c.readMotion()
  assert(!events.some(e=>e.stop||e.fault))
  near(m.residual[0],4);near(m.velocity[0],2)
  near(p.x,2.4);near(p.z,-1.8335);near(p.speed,0)
  near(p.phase,1.8335*2*Math.PI/1.62)
})

test('a braking floor cannot slow a rider in flight',()=>{
  const {p,plate,drive,step,c}=scene()
  drive(plate(),[.6,0,0],.6)
  step(.5);step(.2,0,true)
  near(p.x,.7);near(p.vx,1)
  step(.6)
  near(p.x,.5+11.1/15.8+1/58,.0001)
  near(c.readMotion().residual[0],0)
})
