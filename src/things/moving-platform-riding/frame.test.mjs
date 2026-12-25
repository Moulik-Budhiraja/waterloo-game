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
  return {s,p,c,phys,events,box,plate,step,drive}
}
import {Look} from '../third-person-camera/look.ts'
import {follow} from './frame.ts'
test('rocking deck carries the sole without accumulating the lower cap correction',()=>{
  const {c,s,p,plate,step,events}=scene(),deck=plate(),from=s.read(deck.handle)
  assert(s.drive(deck.handle,from,{position:from.position,orientation:[Math.sin(-.02),0,0,Math.cos(.02)]},1).ok)
  step(1)
  assert.deepEqual(events.filter(e=>e.kind==='repair').map(e=>e.fault),[])
  assert.equal(c.readMotion().step,120)
  near(c.readMotion().sole,.35+.05*Math.cos(.04)+5*Math.sin(.04))
  near(c.readMotion().floor.transform.local[1],.05)
  near(c.readMotion().floor.transform.local[2],5)
  near(p.phase,0)
})
test('bend preserves pending look and respects an independent camera',()=>{
  const {c,p,plate,drive,step}=scene(),deck=plate(),look=new Look()
  look.change(.3,.18)
  const cam={views:{},follow:{look},yaw:.3},start=look.a
  const off=c.bindRiding(delta=>follow(cam,delta))
  drive(deck,[0,0,0],1,.2)
  step(.5);near(cam.yaw,.4);near(look.a,start+.1)
  cam.views.active={}
  step(.5);near(cam.yaw,.4);near(p.heading,.2)
  off();off()
})
test('pinched lift holds its accompanying wall at the same fraction',()=>{
  const {c,s,plate,box,step,drive,p}=scene(),deck=plate()
  const side=box('wall',[2.5,1.4,0],[.05,1,1],'driven')
  box('ceiling',[0,2.25,0],[2,.05,2])
  c.bindRiding(()=>{},()=> 'lift')
  for(const b of [side,deck])drive(b,[0,.5,0])
  step(.5)
  near(p.y,.46);near(s.read(side.handle).position[1],1.46)
})
