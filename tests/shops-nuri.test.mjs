import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {project} from '../src/things/interaction-arbitration/index.ts'
import {choices} from '../src/things/interaction-arbitration/live.ts'
import {clear} from '../src/things/interaction-arbitration/geometry.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {NURI} from '../src/plaza.ts'
import {checkNuri} from '../tools/nuri-photos.mjs'
import {neighbouringSeats} from '../tools/survey/seat-spacing.mjs'
import {look,actions,rowRoutes} from './activity.mjs'
import {walk,floor,SimulatedRooms} from './routes.mjs'
import {where,plan,phys,labels,site,interior} from './world.mjs'

test('Nuri dining room fits five listing views and checks the built grills, exit, vestibule and screens',t=>{
  const {fit,checks,error,screens}=checkNuri(where,plan)
  assert.equal(Object.keys(fit.cameras).length,5)
  assert.equal(fit.marks.filter(m=>!m.held).length,69)
  assert.equal(checks.length,17)
  assert.equal(new Set(checks.map(q=>q.k)).size,5)
  assert.ok(fit.err<5&&fit.held<7.5)
  assert.ok(error<7.2)
  for(const m of checks)assert.ok(m.error<14,m.k+' '+m.key+' '+m.error)
  for(const m of screens)assert.ok(m.error<7,m.key+' '+m.error)
  t.diagnostic('RMS at 1024 px, fit '+fit.err.toFixed(2)+', held '+fit.held.toFixed(2)+', mesh '+error.toFixed(2))
})

test('both aisles at Nuri connect through the service area, with every chair and control in reach',()=>{
  const r=floor(where(NURI),1)
  assert.equal(neighbouringSeats(r,.5).count,58)
  for(const step of [.105,.148,.16,.2]){
    const routes=rowRoutes(r,actions(r),step)
    assert.equal(routes.length,50)
    assert.deepEqual(routes.filter(q=>!q.positions.length).map(q=>q.centre),[])
  }
  const stops=[[3.361,7.246],[2.483,6.457],[1.083,6.314],[1.038,3.53],
    [1.05,.905],[.631,-.96],[.623,-2.126],[-1.912,-2.131],[-1.936,.423],
    [-1.944,4.006],[-2.092,5.931],[-2.092,6.912],[-2.092,5.931],
    [1.037,5.923],[1.026,5.072],[1.056,6.437],[3.361,6.75]]
  walk([[3.361,10.392],...stops.map(q=>[...q,NURI,1]),[3.361,10.392]],1)
})

test('Nuri menu and stew inspect on desktop and portrait, leaving the opposite chairs selectable',()=>{
  for(const [width,height] of [[1060,648],[392,843]]){
    const aspect=width/height
    const r=interior(where(NURI),1),world=Object.create(phys),rooms=new SimulatedRooms(world,labels)
    rooms.live.set(r.l,r)
    rooms.enter(r)
    const p=new Walker(),cam=new Chase(),life=new Life()
    const crowd={selected:r.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
    cam.camera.aspect=aspect
    cam.camera.updateProjectionMatrix()
    const place=(u,v,angle,pitch=.105)=>{
      const [x,z]=r.world(u,v)
      p.teleport(x,world.height(x,z),z,angle)
      cam.place(angle,pitch);cam.tick(0,p,world,true)
    }
    const advance=(n=47)=>{
      for(let i=0;i<n;i++){
        p.tick(1/60,{right:0,forward:0,jump:false,run:false},cam.yaw,world)
        r.activity.tick(1/60,p)
        cam.tick(1/60,p,world)
      }
    }
    const offer=()=>life.offer(p,cam,rooms,site,crowd)
    const act=()=>life.act(p,cam,rooms,site,crowd,{})
    // Life.offer handles ranking. Exercise the live lens and shoulder casts as well.
    const visible=()=>{
      const choice=choices()(offer(),false,()=>{},false,false)
      const camera=cam.camera
      const view={feet:p,lens:camera.position,yaw:cam.yaw,fov:camera.fov,width,height,
        matrix:new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements,
        device:'keyboard',clear:(a,b,end)=>clear(world,a,b,end)}
      assert.ok(project(view,choice),choice.label)
      return choice.space.aim
    }
    const toward=r.yaw-Math.PI/2
    // The drinks counter is in view too, so look at the menu to read it.
    place(1.016,3.524,toward)
    assert.ok(look(actions(r).find(q=>q.label==='Read the Nuri menu'),toward,{p,cam,life,rooms,crowd}))
    assert.equal(offer().label,'Read the Nuri menu')
    visible()
    const item=offer().point.inspect
    act();advance()
    assert.equal(cam.detail.blend,1)
    assert.equal(offer().label,'Close menu')
    for(const u of [-1,1])for(const v of [-1,1]){
      const corner=new Vector3(item.x+u*item.width*.5*Math.cos(item.yaw),item.y+v*item.height*.5,item.z-u*item.width*.5*Math.sin(item.yaw)).project(cam.camera)
      assert.ok(Math.abs(corner.x)<.91&&Math.abs(corner.y)<.81&&corner.z<1)
    }
    act();advance(105)
    assert.equal(cam.detail.blend,0)
    place(.982,2.176,toward+Math.PI,.7)
    assert.equal(offer().label,'Sit down')
    place(.632,-.966,toward+Math.PI)
    assert.equal(offer().label,'Uncover the stew')
    const lid=r.group.getObjectByName('Nuri stone pot')
    const closed=lid.position.clone()
    lid.geometry.computeBoundingBox()
    const checkKnob=()=>{
      const {x,y,z}=visible(),[u,v]=r.toRoom([x,z])
      assert.ok(Math.hypot(u-lid.position.x,v-lid.position.z)<.001)
      const above=y-(r.y+lid.position.y+lid.geometry.boundingBox.max.y)
      assert.ok(above>=0&&above<.01)
    }
    checkKnob()
    act();advance()
    assert.equal(cam.detail.blend,1)
    assert.ok(cam.camera.getWorldDirection(new Vector3()).y<-.8)
    assert.ok(closed.distanceTo(lid.position)>.32)
    assert.equal(offer().label,'Cover the stew')
    checkKnob()
    act();advance()
    assert.ok(closed.distanceTo(lid.position)<.005)
    cam.rotate(17,0);advance()
    assert.equal(cam.detail.blend,0)
    place(1.054,.916,toward)
    assert.equal(offer().label,'Order bibimbap')
    place(1.048,5.074,toward)
    assert.equal(offer().label,'Get a drink')
  }
})
