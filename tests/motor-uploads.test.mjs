import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {Motors} from '../src/motors.ts'
import {bindInstances,carViews,trafficView} from '../src/motor-views.ts'
import {context} from './instance-bindings.mjs'

function car(x){
  return {x,y:0,z:0,body:0,coat:0x123456,wheel:x*.1,priority:0,blinker:1,brake:.4,
    matrix:new T.Matrix4().makeTranslation(x,0,0)}
}
function fixture(){
  const models=Array.from({length:4},()=>{
    const g=new T.BoxGeometry()
    g.setAttribute('_surface',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(2),1))
    return g
  })
  const parked=[car(1),car(80)],moving=[car(8),car(90)]
  const m=new Motors(parked,models,true)
  m.update(0,0);m.drive(moving,0,0,0)
  const meshes=[m.panes[0],m.bins[0],m.bins[4],m.shade]
  function device(){
    const gpu=context(meshes)
    function render(){
      gpu.writes.length=0
      gpu.upload()
      for(const o of meshes){
        const rows=Array.from({length:o.count},(_,i)=>i)
        gpu.check(rows)(null,null,o.geometry,o.material,o)
      }
      return gpu.writes.reduce((a,b)=>a+b,0)
    }
    render()
    return render
  }
  return {m,parked,moving,device}
}

test('traffic uploads only occupied rows, reusing body transforms for glass',()=>{
  const {m,moving,device}=fixture(),render=device()
  const near=m.bins[0],a=near.geometry.attributes
  const versions=()=>[near.instanceMatrix,near.instanceColor,a._cruise].map(x=>x.version)
  const initial=versions()
  for(const d of moving){
    d.matrix.makeRotationY(.46).setPosition(d.x,1,0)
    d.wheel++;d.coat=0xcc3322
  }
  m.drive(moving,0,0,.6)
  assert.deepEqual(versions(),initial.map(n=>n+1))
  // Each batch has one parked and one moving car. The two near glass
  // panes share the body matrix upload.
  const row=16+3+4
  assert.equal(render(),4*(4*row+4*16))
  assert.equal(render(),0)
  m.drive([],0,0,.7)
  assert.equal(render(),0)
})

test('parked rows survive missed passes, a different renderer, context restoration and slot reuse',()=>{
  const {m,parked,moving,device}=fixture(),first=device(),second=device()
  parked[1].matrix.makeRotationY(.77).setPosition(80,0,1)
  parked[1].coat=0x337711
  m.update(0,0)
  second()
  m.drive(moving,0,0,1)
  first()
  const restored=device()
  m.openDoor=parked[0]
  m.update(0,0)
  m.drive([...moving,car(5),car(10),car(120)],0,0,2)
  m.drive(moving,0,0,3)
  // Three hasn't consumed the six rows written before the fleet shrank.
  // Retain the larger update once, including all six contact shadows.
  assert.equal(restored(),6*(23+16)*4)
  m.openDoor=undefined
  m.update(0,0);m.drive([],0,0,4)
  first();second()
  m.drive(moving,0,0,5)
  restored();first()
})

test('the car, glass and shadow passes select the right rows without changing the fleet',()=>{
  const {m}=fixture()
  m.openDoor=undefined
  const sun=new T.DirectionalLight(),scene=new T.Scene(),eye=new T.PerspectiveCamera(60,1,.1,200)
  const light=sun.shadow.camera,shadow=new T.MeshDepthMaterial()
  const cars=[car(5),car(9),car(13),car(17)]
  for(let i=0;i<cars.length;i++){
    const d=cars[i]
    d.coat+=i*31
    d.matrix.setPosition(0,0,i%2?-14:14)
  }
  const side=m.bins[0],pane=m.panes[0]
  // The original parked car is visible from the origin at the near plane.
  m.drive(cars,0,0,1)
  sun.position.set(0,18,14)
  sun.target.position.set(0,0,14)
  sun.castShadow=true
  scene.add(sun,sun.target,m.group)
  scene.updateMatrixWorld(true);eye.updateMatrixWorld(true)
  const gpu=context([side,pane])
  let rows=[],drawn=0
  const r={shadowMap:{enabled:true},renderBufferDirect(...args){
    gpu.check(rows)(...args)
    drawn++
  }}
  bindInstances(r,scene,eye,carViews(m),{sun,streams:carViews(m,true)})
  const render=()=>{
    scene.onBeforeRender(r,scene,eye)
    gpu.upload()
    const count=side.count
    drawn=0
    rows=[0,2,4]
    r.renderBufferDirect(eye,scene,side.geometry,side.material,side)
    r.renderBufferDirect(eye,scene,pane.geometry,pane.material,pane)
    rows=[1,3]
    r.renderBufferDirect(light,null,side.geometry,shadow,side)
    // Other cameras, including mirrors, retain the original order.
    rows=[0,1,2,3,4]
    r.renderBufferDirect(new T.PerspectiveCamera(),scene,side.geometry,side.material,side)
    assert.equal(drawn,4)
    assert.equal(count,side.count)
    assert.equal(count,pane.count)
  }
  render()
  side.geometry.dispose()
  cars[1].coat=0x875312
  m.drive(cars,0,0,2)
  render()
  // If a new wheel animation changes the axle data the original bounds
  // no longer prove that any row is out of view.
  side.geometry.attributes._axle.needsUpdate=true
  scene.onBeforeRender(r,scene,eye)
  gpu.upload()
  rows=[0,1,2,3,4]
  r.renderBufferDirect(eye,scene,side.geometry,side.material,side)
  r.renderBufferDirect(eye,scene,pane.geometry,pane.material,pane)
  r.renderBufferDirect(light,null,side.geometry,shadow,side)
  assert.equal(drawn,7)
})

test('each view uploads parked rows once and preserves them across a missed or failed draw',()=>{
  const {m,parked,moving,device}=fixture()
  const full=4*(23+16)*4,rolling=full/2
  function view(){
    const upload=device()
    let bytes,mode
    const paint=trafficView(m,()=>{
      if(mode==='fail')throw Error('interrupted')
      if(mode!=='skip')bytes=upload()
    })
    return next=>{mode=next;paint();return bytes}
  }
  const first=view(),other=view()
  function update(t){
    for(const d of moving){
      d.matrix.makeRotationY(t).setPosition(d.x,0,t)
      d.wheel+=.1
      d.coat+=13
    }
    m.drive(moving,0,0,t)
  }
  update(1)
  assert.equal(first(),full)
  update(2)
  assert.equal(first(),rolling)
  update(3)
  first('skip')
  assert.equal(other(),full)
  update(4)
  assert.throws(()=>first('fail'),/interrupted/)
  assert.equal(m.bins[4].instanceMatrix.updateRanges[0].start,0)
  assert.equal(other(),rolling)
  parked[0].coat=0x243819
  parked[1].matrix.setPosition(78,1,0)
  m.update(0,0)
  update(5)
  assert.equal(other(),full)
  // The first view missed an entire parking update consumed by the other.
  update(6)
  assert.equal(first(),full)
  update(7)
  assert.equal(first(),rolling)
  const fresh=view()
  update(8)
  assert.equal(fresh(),full)
  update(9)
  assert.equal(fresh(),rolling)
  m.openDoor=parked[0]
  m.update(0,0)
  update(10)
  assert.equal(first(),3*(23+16)*4)
  update(11)
  assert.equal(first(),rolling)
})
