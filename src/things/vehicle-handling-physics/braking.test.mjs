import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Vector3,Matrix4} from 'three'
import {Body,dt} from '../physics-and-ragdoll/body.ts'
import {rows,properties} from './rows.ts'
import {playerWheels} from './thing.ts'
import {steering} from './steering.ts'
import {rowFor} from './rows.ts'
import {initial,solve} from './model.ts'

function pad(kmh){
  const r=rows.sedan,p=properties(r),s=initial(r,kmh/3.6)
  const b=new Body({owner:'pad',id:'sedan',parts:[{id:'chassis',shape:{kind:'box',half:[1,.6,2]}}],
    position:p.centre,velocity:[0,0,-kmh/3.6],mass:p.mass,massProperties:p},1)
  function step(input){
    const result=solve(r,p.centre,s,b,(hub,radius)=>({
      point:new Vector3(hub.x,0,hub.z),normal:new Vector3(0,1,0),part:'pad',world:'pad',compression:.2+radius-hub.y
    }),input)
    b.acceleration.fromArray(result.force).divideScalar(b.mass);b.acceleration.y-=9.81
    b.torque.setScalar(0)
    for(const wheel of result.samples)if(wheel){
      const f=new Vector3(...wheel.force)
      b.acceleration.addScaledVector(f,1/b.mass)
      b.torque.add(new Vector3(...wheel.point).sub(b.p).cross(f))
    }
    b.advance(dt)
  }
  return {s,b,step}
}
test('steering under full braking and reverse ABS',t=>{
  for(const sign of [1,-1]){
    const {s,b,step}=pad(sign*80)
    let min=0
    for(let i=0;i<120;i++){
      step({brake:1,steer:sign===1?.5:0})
      for(const w of s.wheels.slice(0,2))min=Math.min(min,sign*w.slipAlong)
    }
    const turn=-new Euler().setFromQuaternion(b.q,'YXZ').y*180/Math.PI,speed=b.v.length()*3.6
    t.diagnostic(JSON.stringify({sign,min,turn,speed}))
    assert(min>=-1.05)
    if(sign===1)assert(Math.abs(turn-19)<=4&&Math.abs(speed-48)<=2.4)
  }
})
test('handbrake locks each rear once and releases',t=>{
  const {s,step}=pad(60),locks=[]
  for(let i=1;i<=120;i++){
    const prev=s.wheels.map(w=>w.locked)
    step({hand:1})
    s.wheels.forEach((w,j)=>{if(w.locked&&!prev[j])locks.push([j,i*dt])})
  }
  t.diagnostic(JSON.stringify(locks))
  assert.deepEqual(locks.map(l=>l[0]),[2,3])
  assert(locks.every(([,time])=>time>=.03&&time<=.08))
  step({})
  assert(s.wheels.every(w=>!w.locked))
})
test('automatic flat hold takes 12 steps and releases on the first throttle step',()=>{
  const {s,step}=pad(0)
  for(let i=0;i<11;i++)step({})
  assert(!s.held)
  step({})
  assert(s.held&&s.wheels.every(w=>w.omega===0))
  step({throttle:.05})
  assert(!s.held)
})
test('a shove or loss of support breaks the hold immediately',()=>{
  const {s,b,step}=pad(0)
  for(let i=0;i<12;i++)step({hand:1})
  assert(s.held)
  b.v.x=.16
  step({hand:1})
  assert(!s.held)
  const r=rows.sedan
  s.held=true;s.still=12
  solve(r,properties(r).centre,s,b,()=>undefined,{brake:1})
  assert(!s.held&&s.airborne&&s.still===0)
})

test('the player brake uses the tyre solve while the existing request still drives',()=>{
  const car={matrix:new Matrix4(),body:0,coat:0}
  rowFor(car,'sedan')
  let pedal=false
  const wheels=playerWheels(()=>car,()=>pedal)
  const {b}=pad(50)
  const sample=hub=>({point:new Vector3(hub.x,0,hub.z),normal:new Vector3(0,1,0),
    part:'pad',world:'pad',compression:.2})
  const request={acceleration:1,yaw:0,grip:1.35}
  assert(wheels(b,sample,request,car).samples.every(w=>w.force[2]<0))
  pedal=true
  assert(wheels(b,sample,request,car).samples.every(w=>w.force[2]>0))
  assert(steering.get(car.matrix).wheels.every(w=>w.slipAlong<0&&w.slipAlong>=-1.00001))
  pedal=false
  assert(wheels(b,sample,request,car).samples.every(w=>w.force[2]<0))
})
