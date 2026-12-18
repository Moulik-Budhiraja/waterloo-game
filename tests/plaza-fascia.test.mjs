import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Ray,Vector3} from 'three'
import {Chase} from '../src/camera.ts'
import {Walker} from '../src/physics.ts'
import {plaza,plazaYaw} from '../src/plaza.ts'
import {phys,where} from './world.mjs'

// Independent local bounds of the projecting cases and siding in storefront.ts.
// Count foreground obstruction only, not signs seen beyond the walker.
const base=where(39606054).b.base
const box=(u,y,v,w,h,d)=>new Box3(new Vector3(u-w/2,base+y-h/2,v-d/2),new Vector3(u+w/2,base+y+h/2,v+d/2))
const cases=[
  box(-17.444,2.838,2.175,3.905,1.086,.172),
  box(-12.335,2.822,2.226,6.018,1.029,.256),
  box(-12.33,2.743,2.31,5.974,.856,.172),
  box(-6.194,2.703,2.135,4.81,.815,.172),
  box(-5.644,2.988,2.004,27.67,1.386,.188)
]
const up=new Vector3(0,1,0),origin=new Vector3(262,0,-255)
function covered(chase){
  const {camera,arm}=chase,ray=new Ray(),hit=new Vector3()
  ray.origin.copy(camera.position).sub(origin).applyAxisAngle(up,-plazaYaw)
  assert.ok(cases.every(b=>b.distanceToPoint(ray.origin)>camera.near))
  let count=0,central=0
  for(let i=0;i<80;i++)for(let j=0;j<50;j++){
    ray.direction.set((i+.5)/40-1,(j+.5)/25-1,.5).unproject(camera)
      .sub(camera.position).normalize().applyAxisAngle(up,-plazaYaw)
    if(cases.some(b=>ray.intersectBox(b,hit)&&hit.distanceTo(ray.origin)<arm)){
      count++
      if(i>=24&&i<56&&j>=15&&j<35)central++
    }
  }
  assert.equal(central,0,`fascia in central view at ${chase.yaw}, ${chase.pitch}`)
  return count/40
}
for(const distance of [4.85,6.7])for(const aspect of [1440/900,430/820])for(const [name,x,z] of [
  ['Seoul',248.78,-245.02],['iPotato',...plaza(-10.36,2.42)],['Rani',...plaza(-13,2.42)]
])test(name+' at '+distance+' aspect '+aspect,()=>{
  const p=new Walker(),cam=new Chase()
  p.teleport(x,phys.height(x,z),z,0)
  cam.camera.aspect=aspect
  cam.camera.updateProjectionMatrix()
  // The delivery replay zooms out after acknowledging the message.
  cam.zoom((distance-cam.distance)/.004)
  const look=(a,h)=>{cam.place(a,h);cam.tick(0,p,phys,true);return covered(cam)}
  const yaw=name==='Rani'?-.92:1.92
  const center=look(yaw,.44)
  let worst=center
  for(const a of [-.16,-.08,0,.08,.16])for(const h of [.32,.38,.44,.5,.56])
    worst=Math.max(worst,look(yaw+a,h))
  assert.ok(center<1,`${center}% covered at reverse pose`)
  assert.ok(worst<14,`${worst}% covered during orbit`)
})

for(const aspect of [1.6,430/820])test('walk and recover '+aspect,()=>{
  const p=new Walker(),cam=new Chase()
  p.teleport(248.78,phys.height(248.78,-245.02),-245.02,0)
  cam.camera.aspect=aspect
  cam.camera.updateProjectionMatrix()
  cam.place(plazaYaw+Math.PI/2,.44)
  cam.tick(0,p,phys,true)
  const last=cam.camera.position.clone()
  let peak=0,step=0,prev=cam.arm
  function tick(){
    cam.tick(1/60,p,phys)
    peak=Math.max(peak,last.distanceTo(cam.camera.position))
    step=Math.max(step,Math.abs(cam.arm-prev))
    prev=cam.arm
    last.copy(cam.camera.position)
  }
  for(const forward of [-1,1]){
    for(let i=0;i<208;i++){
      p.tick(1/60,{forward,right:0,run:false,jump:false},cam.yaw,phys)
      tick()
    }
    assert.ok(forward<0?p.x>254:p.x<249)
  }
  for(const way of [-1,1])for(let i=0;i<112;i++){
    cam.rotate(way,way)
    tick()
  }
  assert.ok(cam.arm<2)
  for(let i=0;i<112;i++){cam.rotate(0,-1);tick()}
  for(let i=0;i<60;i++)tick()
  assert.ok(peak<.12&&step<.1,`peak motion ${peak}, arm change ${step}`)
  assert.ok(Math.abs(cam.arm-(aspect>1?4.85:5.8))<.01)
})
