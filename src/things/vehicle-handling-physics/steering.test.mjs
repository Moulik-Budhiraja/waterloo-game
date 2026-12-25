import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Vector3} from 'three'
import {Body,dt} from '../physics-and-ragdoll/body.ts'
import {rows,properties} from './rows.ts'
import {initial,solve,grip} from './model.ts'

test('tyre grip peaks at unit slip and retains sliding grip',()=>{
  for(const [s,g] of [[0,0],[.5,.6875],[1,1],[2.5,.93],[1e9,.86]])
    assert(Math.abs(grip(s,.86)-g)<1e-9)
})

function pad(kmh,period){
  const r=rows.sedan,p=properties(r),s=initial(r,kmh/3.6)
  const b=new Body({owner:'pad',id:'sedan',parts:[{id:'chassis',shape:{kind:'box',half:[1,.6,2]}}],
    position:p.centre,velocity:[0,0,-kmh/3.6],mass:p.mass,massProperties:p},1)
  let roll=0,drift=0,min=4
  const e=new Euler()
  for(let i=0;i<1200;i++){
    const steer=period?(Math.floor(i/Math.round(period/dt))%2?-1:1):0
    const result=solve(r,p.centre,s,b,(hub,radius)=>({
      point:new Vector3(hub.x,0,hub.z),normal:new Vector3(0,1,0),part:'pad',world:'pad',compression:.2+radius-hub.y
    }),{hold:kmh,steer})
    b.acceleration.fromArray(result.force).divideScalar(b.mass);b.acceleration.y-=9.81
    b.torque.setScalar(0)
    for(const wheel of result.samples)if(wheel){
      const f=new Vector3(...wheel.force)
      b.acceleration.addScaledVector(f,1/b.mass)
      b.torque.add(new Vector3(...wheel.point).sub(b.p).cross(f))
    }
    b.advance(dt)
    roll=Math.max(roll,Math.abs(e.setFromQuaternion(b.q,'YXZ').z)*180/Math.PI)
    min=Math.min(min,s.wheels.filter(w=>w.load>0).length)
    drift=Math.max(drift,Math.abs(b.p.x))
  }
  return {drift,roll,min}
}
test('ten seconds straight and nine full-lock reversals on the pad',t=>{
  const {drift}=pad(50,0)
  t.diagnostic('straight drift '+drift)
  assert(drift<.01)
  for(const kmh of [60,80,100])for(const period of [.6,1,1.6]){
    const {roll,min}=pad(kmh,period)
    t.diagnostic(JSON.stringify({kmh,period,roll,min}))
    assert(roll<=6&&min>=2)
  }
})

test('sedan rack reaches lock in 18 steps, limits at speed and centres on release',()=>{
  const r=rows.sedan,p=properties(r)
  for(const [kmh,limit] of [[0,35],[30,28.7],[50,15],[80,10],[130,8]]){
    const b=new Body({owner:'pad',id:'rack',parts:[{id:'chassis',shape:{kind:'box',half:[1,.6,2]}}],
      position:p.centre,velocity:[0,0,-kmh/3.6],mass:p.mass,massProperties:p},1)
    const s=initial(r,kmh/3.6)
    for(const steer of [1,0,-1,0]){
      for(let step=1;step<=18;step++){
        solve(r,p.centre,s,b,()=>undefined,{steer})
        if(step===1&&steer)assert(Math.abs(s.rack-steer/18)<1e-8)
      }
      assert(Math.abs(s.steerAngle*180/Math.PI-steer*limit)<.15)
    }
  }
})

test('near and far steering share the wetness slot and reset when a car leaves',async()=>{
  const {BoxGeometry,BufferAttribute,Matrix4,ShaderLib}=await import('three')
  const {Motors}=await import('../../motors.ts')
  const {steering}=await import('./steering.ts')
  const shells=Array.from({length:4},()=>{
    const g=new BoxGeometry()
    g.setAttribute('_surface',new BufferAttribute(new Float32Array(g.attributes.position.count).fill(4),1))
    return g
  })
  const car={x:0,y:0,z:0,a:0,matrix:new Matrix4(),coat:0,body:0,wheel:0,blinker:0,brake:0,priority:0}
  const m=new Motors([],shells,true)
  m.update(0,0)
  const shader={...ShaderLib.lambert,uniforms:{}}
  m.bins[0].material.onBeforeCompile(shader)
  assert.match(shader.vertexShader,/roadWet=_steer.z/)
  assert.doesNotMatch(shader.vertexShader,/attribute float _wet/)
  steering.set(car.matrix,{steerAngle:.5})
  m.weather(.2,.4,new Vector3(0,1,0),car,.75)
  for(const distance of [0,100]){
    m.drive([car],distance,0,0)
    const rack=m.bins[distance?4:0].geometry.getAttribute('_steer')
    assert.equal(rack.getX(0),.5)
    assert(Math.abs(rack.getY(0)-.745)<1e-6)
    assert.equal(rack.getZ(0),.75)
    m.drive([{...car,matrix:new Matrix4()}],distance,0,0)
    assert.equal(rack.getX(0),0)
    assert.equal(rack.getZ(0),-1)
  }
})

test('sedan has four tyre groups within 2 cm of the contact plane',async()=>{
  const {GLTFLoader}=await import('three/examples/jsm/loaders/GLTFLoader.js')
  const {readFileSync}=await import('node:fs')
  const {rolling}=await import('../../motors.ts')
  const bytes=Uint8Array.from(readFileSync('public/assets/sedan.glb'))
  const asset=await new GLTFLoader().parseAsync(bytes.buffer,'')
  const g=asset.scene.getObjectByName('sedan').geometry
  rolling(g,0,true,1)
  const {position:p,_axle:a}=g.attributes
  const lowest=[Infinity,Infinity,Infinity,Infinity]
  for(let j=0;j<p.count;j++){
    if(a.getX(j)<=0)continue
    const i=(a.getY(j)<0?0:2)+(p.getX(j)>0?1:0)
    lowest[i]=Math.min(lowest[i],p.getY(j))
  }
  assert(lowest.every(y=>Math.abs(y)<.02))
})
