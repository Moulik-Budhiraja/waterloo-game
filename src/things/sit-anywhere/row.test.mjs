import assert from 'node:assert/strict'
import test from 'node:test'
import seating from './thing.ts'
import {chases} from '../../camera.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {registerOwners} from '../player-activity-state/live.ts'
import {foldAmount} from '../../folding-seats.ts'

const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b)
function row(){
  const camera={},activity=createActivity(),locks=new Set(),events=[]
  registerOwners(activity)
  chases.set(camera,{yaw:0,pitch:.7})
  const p={x:0,y:0,z:1,heading:0,phase:0,grounded:true,elapsed:0}
  const life={occupancy:{take(q){if(locks.has(q))return false;locks.add(q);return ()=>locks.delete(q)}},detachSeat(){this.seat=undefined}}
  const {service}=seating.setup({camera,player:p,avatar:{pose(){}},city:{life},people:{selected:[]},rooms:{},
    physics:{height:()=>0},get:()=>activity,onCleanup(){}})
  const left={x:0,y:0,z:0,seat:0,radius:1.77},right={...left,x:-.6,left}
  left.right=right
  const seats=[left,right],frame={x:0,y:0,z:0},fold=[1,1],down=[false,false]
  let valid=true
  seats.forEach((q,i)=>service.bindSupport(q,{profile:'flip',hip:{x:q.x,y:.45,z:.075},stance:{x:q.x,y:0,z:.675},
    valid:()=>valid,clear:()=>true,offset:()=>({...frame}),fold:v=>down[i]=v}))
  const handle={signal:{},winner:{verb:'sit'},report:()=>true}
  service.subscribe(e=>events.push(e.event))
  const step=(ms,right=0,jump=false)=>{
    service.step(ms/1000,{right,forward:0,jump})
    for(let i=0;i<2;i++)fold[i]=foldAmount(fold[i],down[i],ms/1000)
  }
  assert.equal(service.use({point:left},handle),'pending')
  step(80);near(fold[0],0);step(532.5)
  assert.equal(life.seat.point,left)
  return {activity,service,step,life,locks,p,frame,events,left,right,fold,handle,remove:()=>valid=false}
}
test('both claims survive until landing and interrupted arch reverses before rise',()=>{
  const {service,step,locks,p,life,left,right,fold,handle}=row()
  step(80,1);near(fold[1],0);step(84)
  near(p.x,-.3);near(p.y,.138);assert.equal(locks.size,2);assert.equal(life.seat.point,left)
  assert.equal(service.breakShift(handle),'pending')
  step(164);near(p.x,0);assert(!locks.has(right));assert.equal(service.read().phase,'rising')
  step(600);assert(!life.seat);assert(!locks.size);near(p.z,1)
})
test('owner motion is absolute across a shift and exit',()=>{
  const {service,step,locks,p,life,frame,right,handle}=row()
  frame.x=.164;step(164,1);near(p.x,-.136)
  frame.x=.328;step(164);near(p.x,-.272);assert.equal(locks.size,1);assert.equal(life.seat.point,right)
  frame.x=2;step(1672);near(p.x,1.4)
  handle.winner.verb='stand';service.use({},handle);step(1000);near(p.x,2);near(p.z,1)
})
test('loss transfers the current velocity once',()=>{
  const {step,p,frame,remove,events,locks}=row()
  frame.x=.99;step(990);remove();frame.x=1;step(10);step(10)
  near(p.vx,1);assert(!locks.size);assert.equal(events.filter(e=>e==='detached').length,1)
})

import {createResolver} from '../interaction-arbitration/index.ts'
import {adapter,choices} from '../interaction-arbitration/live.ts'
test('cancel the gesture token and report the full stand under the new reservation',()=>{
  const {service,activity,step,life}=row(),resolver=createResolver(activity)
  const zero={x:0,y:0,z:0},events=[]
  const token=activity.begin('use',{owner:'life',subtype:'eat',target:'gesture',movement:'free'})
  assert(token)
  life.cancelServing=()=>{activity.cancel(token,'interrupted');life.cancelServing=undefined}
  resolver.register(adapter('life',()=>{
    const offer=choices()({label:'Stand up'},false,h=>service.use({},h),true,false)
    service.decorate(offer)
    return [offer]
  },()=>{}))
  resolver.subscribe(e=>{if(e.serial)events.push(e.event)})
  resolver.present({actor:'player',item:'coffee',feet:zero,lens:zero,width:960,height:540,fov:55,yaw:0,
    matrix:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],clear:()=>true})
  for(const down of [true,false])resolver.input({slot:'interact',device:'keyboard',control:'KeyE',down})
  step(800)
  assert.deepEqual(events,['begin','contact','commit','finish'])
  assert(!life.seat&&!activity.read().action)
})
