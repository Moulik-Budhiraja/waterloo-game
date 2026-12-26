import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Body,dt} from '../physics-and-ragdoll/body.ts'
import {rows,properties} from './rows.ts'
import {playerWheels} from './thing.ts'
import {steering} from './steering.ts'
import {rowFor} from './rows.ts'
import {initial,solve} from './model.ts'

function pad(kmh,r=rows.sedan){
  const p=properties(r),s=initial(r,kmh/3.6)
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
test('brake to reverse and hold for twenty seconds',t=>{
  const {b,s,step}=pad(20)
  let brake=0,reverse=0,top=0
  for(let i=1;i<=2400;i++){
    step(-b.v.z>.5?{brake:1}:{throttle:-1})
    if(-b.v.z<=.5&&!brake)brake=i*dt
    if(b.v.z>=2&&!reverse)reverse=i*dt
    top=Math.max(top,b.v.z*3.6)
  }
  t.diagnostic(JSON.stringify({brake,reverse,top}))
  assert(Math.abs(brake-.58)<.029&&Math.abs(reverse-.99)<.0495&&top<=46)
  assert.equal(s.gear,-1)
})
test('only eligible rear drive cars spin against the front brakes',t=>{
  for(const r of [rows.coupe,rows.ev,rows.sedan,rows.exotic]){
    const {s,b,step}=pad(0,r)
    for(let i=0;i<360;i++)step({throttle:1,brake:1})
    if(r===rows.coupe){
      const speed=s.wheels.slice(2).map(w=>w.omega*r.R*3.6)
      t.diagnostic(JSON.stringify({distance:-b.p.z,speed}))
      assert(speed.every(v=>Math.abs(v-36)<3)&&Math.abs(b.p.z)<.8)
    }else assert.equal(s.driveTorque,0)
  }
})
test('full throttle launch, shift cut and driven wheels',t=>{
  for(const [r,target] of [[rows.sedan,10.3],[rows.ev,4.33],[rows.hatch06,15.77],[rows.coupe,4.73]]){
    const {s,b,step}=pad(0,r)
    let gap=0,time=0
    for(let i=1;i<=2400;i++){
      step({throttle:1})
      if(i===1)for(const [j,w] of s.wheels.entries()){
        assert.equal(w.omega>0,j<2?r.drive>0:r.drive<1)
      }
      if(s.shifting){gap++;assert.equal(s.driveTorque,0)}
      if(-b.v.z*3.6>=100){time=i*dt;break}
    }
    t.diagnostic(JSON.stringify({target,time,gap}))
    assert(Math.abs(time-target)<.05*target)
    if(r===rows.sedan)assert.equal(gap,60)
    if(r===rows.ev)assert.equal(gap,0)
  }
})
test('reverse motor reduction and loss of power',()=>{
  const {s,step}=pad(0,rows.ev)
  step({throttle:-1})
  assert(Math.abs(s.driveTorque+.6*rows.ev.T*9*rows.ev.eff)<1e-9)
  step({engine:false,throttle:1})
  assert.equal(s.driveTorque,0)
  assert.equal(s.gear,0)
  assert.equal(s.rpm,0)
})

test('a spinning wheel transfers torque to its partner without triggering an upshift',()=>{
  const r=rows.sedan
  function launch(side){
    const {s,step}=pad(0,r)
    s.wheels[side].omega=120
    step({throttle:1})
    assert.equal(s.gear,1)
    assert.equal(s.shifting,0)
    return s.wheels.map(w=>w.omega)
  }
  const left=launch(0),right=launch(1)
  assert.deepEqual(left,[right[1],right[0],right[3],right[2]])
})
