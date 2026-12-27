import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Motors,rolling} from '../src/motors.ts'
import {project} from '../src/things/vehicle-framework/projection.ts'
import {context} from './instance-bindings.mjs'

test('traffic, fleet and visitor cars use the distant paint format without rounding their colours',async()=>{
  const names=['sedan','utility','hatch','sport','fleet','visitor-sedan','visitor-utility','visitor-hatch']
  const models=[]
  for(const [k,name] of names.entries()){
    const bytes=await readFile(new URL('../public/assets/'+name+'.glb',import.meta.url))
    const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    const g=gltf.scene.getObjectByName(name).geometry,source=g.attributes.color
    const type=k<4?k:k===4?0:k-5
    rolling(g,type,k<4,1)
    const near=g.attributes.color
    assert.equal(near.itemSize,3,name)
    assert.equal(near.normalized,true)
    assert.equal(near.count,source.count)
    for(let j=0;j<source.count;j++){
      assert.equal(source.getW(j),1)
      assert.equal(near.getX(j),source.getX(j))
      assert.equal(near.getY(j),source.getY(j))
      assert.equal(near.getZ(j),source.getZ(j))
    }
    const translucent=source.clone()
    translucent.array[7]=49152
    g.setAttribute('color',translucent)
    rolling(g,type,k<4,1)
    assert.equal(g.attributes.color,translucent)
    g.setAttribute('color',near)
    if(k<4)models.push(g)
  }
  const cars=new Motors([],models,true)
  for(const m of cars.bins)assert.equal(m.geometry.attributes.color.itemSize,3)
})

function car(x){
  return {x,y:0,z:0,body:0,coat:0x123456,wheel:x*.1,priority:0,blinker:1,brake:.4,
    suspension:[.01,-.02,.03,-.04],matrix:new T.Matrix4().makeTranslation(x,0,0)}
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

test('traffic uploads only occupied rows, reusing body transforms and damage for glass',()=>{
  const {m,moving,device}=fixture(),render=device()
  const near=m.bins[0],a=near.geometry.attributes
  const versions=()=>[near.instanceMatrix,near.instanceColor,a._condition,a._travel,a._steer,a._cruise].map(x=>x.version)
  const initial=versions()
  project(moving[0].matrix,{read:()=>({lamps:[true,false],free:[1]}),part:()=>({cp:1,blocking:false})},2)
  for(const d of moving){
    d.matrix.makeRotationY(.46).setPosition(d.x,1,0)
    d.suspension[3]=.12;d.wheel++;d.coat=0xcc3322
  }
  m.drive(moving,0,0,.6)
  assert.deepEqual(versions(),initial.map(n=>n+1))
  // Each batch has one parked and one moving car. The two near glass
  // panes share the body matrix and condition uploads.
  const row=16+3+4+4+3+4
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
  assert.equal(restored(),6*(34+16)*4)
  m.openDoor=undefined
  m.update(0,0);m.drive([],0,0,4)
  first();second()
  m.drive(moving,0,0,5)
  restored();first()
})
