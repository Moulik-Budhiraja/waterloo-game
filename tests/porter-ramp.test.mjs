import test from 'node:test'
import assert from 'node:assert/strict'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Box3,Ray,Triangle,Vector3} from 'three'
import {Batch,STEEL} from '../src/mesh.ts'
import {porterSite,porterSkin} from '../src/porter-skin.ts'
import {plan,labels} from './world.mjs'
import {SimulatedRooms} from './routes.mjs'
import {porterPoint,porterLocal,porterGrade,rampGrade,rampRadius,rampZ,rampBend,rampEnd,rampStart} from '../src/porter-plan.ts'
import {wrap} from '../src/geo.ts'

// Group adjacent faces for cheap rejection before testing the actual tubes.
function railMesh(){
  const m=new Batch(),groups=[]
  porterSkin(m,new Batch(),{b:{base:porterGrade}},{poster:{sign(){}}},true)
  for(let i=0;i<m.indices.length;i+=3){
    if(m.kinds[m.indices[i]]!==STEEL)continue
    const points=m.indices.slice(i,i+3).map(j=>new Vector3().fromArray(m.positions,3*j))
    if(!points.some(p=>p.y<8&&porterLocal(p.x,p.z)[1]>25))continue
    if(!groups.length||groups.at(-1).faces.length===48)groups.push({box:new Box3(),faces:[]})
    const group=groups.at(-1)
    for(const p of points)group.box.expandByPoint(p)
    group.faces.push(new Triangle(...points))
  }
  return groups
}

function checkSteel(groups,camera,p){
  const eye=camera.position,head=new Vector3(p.x,p.y+1.43,p.z)
  const ray=new Ray(head,eye.clone().sub(head).normalize()),hit=new Vector3()
  // The box encloses the whole near plane and the space back to the lens.
  const near=new Box3().expandByPoint(eye)
  for(const x of [-1,1])for(const y of [-1,1])near.expandByPoint(new Vector3(x,y,-1).unproject(camera))
  let first=Infinity
  for(const {box,faces} of groups){
    const close=near.intersectsBox(box)
    if(!close&&!ray.intersectsBox(box))continue
    for(const face of faces){
      if(close)assert.ok(!near.intersectsTriangle(face),'Steel cuts near plane')
      if(ray.intersectTriangle(face.a,face.b,face.c,false,hit))first=Math.min(first,head.distanceTo(hit))
    }
  }
  assert.ok(first>head.distanceTo(eye),'Steel between player and lens')
  return first<4.85
}

// Steer independently of the orbit so velocity carries through the turn.
function traverse(groups,hz,offset,pitch,back){
  const w=new Physics(plan),scene=new SimulatedRooms(w,labels),p=new Walker(),cam=new Chase()
  porterSite({physics:w,seat(){}})
  const route=[[13.88+offset,36.41],[13.88+offset,27.04+offset],[1.51+offset,27.04+offset],[1.51+offset,19.02],[1.51+offset,10.75]].map(q=>porterPoint(...q))
  if(back)route.reverse()
  const [a,b]=route.shift()
  p.teleport(a,w.height(a,b),b,0)
  if(back)scene.scan(p)
  cam.camera.aspect=1280/860
  cam.camera.updateProjectionMatrix()
  cam.place(Math.atan2(a-route[0][0],b-route[0][1]),pitch)
  cam.tick(0,p,w,true)
  let max=0,arm=Infinity,contacts=0
  for(const [x,z] of route){
    for(let i=0;;i++){
      const d=Math.hypot(p.x-x,p.z-z)
      if(d<.03)break
      if(i>hz*12)throw Error([p.x,p.z,x,z])
      const yaw=Math.atan2(p.x-x,p.z-z),last=cam.camera.position.clone()
      cam.yaw+=Math.max(-2/hz,Math.min(2/hz,wrap(yaw-cam.yaw)))
      p.tick(1/hz,{right:0,forward:Math.min(1,3*d),jump:false,run:false},yaw,w)
      scene.scan(p)
      cam.tick(1/hz,p,w)
      const [u,v]=porterLocal(p.x,p.z)
      if(u>3&&checkSteel(groups,cam.camera,p)&&cam.arm<4.7)contacts++
      if(u>9&&v<32){
        const delta=last.distanceTo(cam.camera.position)
        max=Math.max(max,delta)
        arm=Math.min(arm,cam.arm)
      }
    }
  }
  return {max,arm,contacts}
}

test('Porter bend stays clear at walking pitch and stops a low camera',()=>{
  const groups=railMesh()
  for(const back of [false,true])for(const hz of [30,60,120])for(const offset of [-.12,0,.12]){
    const {max,arm}=traverse(groups,hz,offset,.2,back)
    assert.ok(max<.38*60/hz&&arm>4.5,JSON.stringify({hz,offset,back,max,arm}))
    const low=traverse(groups,hz,offset,-.32,back)
    assert.ok(low.contacts>0&&low.arm<2,JSON.stringify({hz,offset,back,low}))
  }
})

test('Both ramp legs and the adjoining stair rails still stop a walker',()=>{
  const w=new Physics(plan),groups=railMesh()
  porterSite({physics:w,seat(){}})
  for(const side of [-1,1]){
    for(const [x,z,dx,dz,limit] of [
      [rampBend,31,side,0,rampRadius],
      [9,rampZ,0,side,rampRadius],
      [side*1.9,29.4,side,0,2.624-1.9]
    ]){
      const p=new Walker(),[a,b]=porterPoint(x,z),[u,v]=porterPoint(x+dx,z+dz)
      const yaw=Math.atan2(a-u,b-v)
      p.teleport(a,w.height(a,b),b,yaw)
      for(let i=0;i<90;i++)p.tick(1/60,{forward:1,right:0,run:false,jump:false},yaw,w)
      const progress=(p.x-a)*(u-a)+(p.z-b)*(v-b)
      assert.ok(progress>.2&&progress<limit-.29,JSON.stringify({x,z,dx,dz,progress}))
    }
    const a=side*rampRadius
    for(const [x,z,dx,dz] of [[rampStart,rampZ+a,0,side],[rampBend-a,rampZ+a,-side,side],[rampBend-a,rampEnd,-side,0]]){
      const [u,v]=porterPoint(x,z),y=rampGrade(x,z)+1.023
      const [sx,sz]=porterPoint(x-dx*.55,z-dz*.55)
      const distance=Math.hypot(u-sx,v-sz),nx=(u-sx)/distance,nz=(v-sz)/distance
      const ray=new Ray(new Vector3(sx,y,sz),new Vector3(nx,0,nz))
      const hit=new Vector3()
      let first=Infinity
      for(const {faces} of groups)for(const t of faces){
        if(ray.intersectTriangle(t.a,t.b,t.c,false,hit))first=Math.min(first,ray.origin.distanceTo(hit))
      }
      const stop=w.cameraLimit(sx,y,sz,nx,0,nz,1)
      assert.ok(Math.abs(first-distance)<.08&&stop<first)
    }
  }
})
