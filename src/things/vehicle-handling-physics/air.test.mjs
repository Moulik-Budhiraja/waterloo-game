import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Body,dt} from '../physics-and-ragdoll/body.ts'
import {rows,properties} from './rows.ts'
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
    b.torque.fromArray(result.torque)
    for(const wheel of result.samples)if(wheel){
      const f=new Vector3(...wheel.force)
      b.acceleration.addScaledVector(f,1/b.mass)
      b.torque.add(new Vector3(...wheel.point).sub(b.p).cross(f))
    }
    b.advance(dt)
  }
  return {s,b,step}
}
test('full throttle after 90 seconds and hatchback acceleration',t=>{
  for(const [name,target] of [['exotic',324],['hatch06',165],['ev',217]]){
    const {step,b}=pad(0,rows[name])
    let t150=0
    for(let i=1;i<=90/dt;i++){
      step({throttle:1})
      if(!t150&&-b.v.z*3.6>=150)t150=i*dt
    }
    const speed=-b.v.z*3.6
    t.diagnostic(JSON.stringify({name,speed,t150}))
    assert(Math.abs(speed-target)<.05*target)
    if(name==='hatch06')assert(Math.abs(t150-48)<2.4)
  }
})
test('lift-off slows the sedan with the engine running',t=>{
  for(const [engine,target] of [[true,7.2],[false,37]]){
    const {step,b}=pad(50)
    let i=0
    while(-b.v.z*3.6>30&&i<6000){step({engine});i++}
    t.diagnostic(JSON.stringify({engine,seconds:i*dt}))
    assert(Math.abs(i*dt-target)<.05*target)
  }
})
test('yaw damping ramps over ten degrees and waits for three loaded tyres',()=>{
  function moment(angle,speed=10,hand=0,contacts=4){
    const r=rows.sedan,{b,s}=pad(0,r),p=properties(r)
    b.v.set(Math.sin(angle*Math.PI/180)*speed,0,-Math.cos(angle*Math.PI/180)*speed)
    b.w.y=-1
    const result=solve(r,p.centre,s,b,hub=>contacts-->0?{
      point:new Vector3(hub.x,0,hub.z),normal:new Vector3(0,1,0),part:'pad',world:'pad',compression:.2
    }:undefined,{hand})
    return result.torque[1]/p.inertia[1]
  }
  assert.equal(moment(10),0)
  assert(Math.abs(moment(-19)-1.5)<1e-8)
  assert.equal(moment(30,10,0,3),3)
  assert.equal(moment(30,10,0,2),0)
  assert.equal(moment(30,3),0)
  assert.equal(moment(30,10,1),0)
  assert.equal(moment(75,10,1),3)
})
test('drag follows relative air speed and downforce acts ahead of the exotic CG',()=>{
  for(const r of [rows.exotic,rows.sedan]){
    const {s,b}=pad(72,r),p=properties(r)
    const {force,torque}=solve(r,p.centre,s,b,()=>undefined,{},undefined,[0,-10])
    assert(Math.abs(force[2]-.6*r.CdA*100)<1e-8)
    const down=r===rows.exotic?192:0
    assert.equal(force[1]+down,0)
    assert(Math.abs(torque[0]-down*(r.front-.6)*r.wb)<1e-8)
  }
})
