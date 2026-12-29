import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {WebGLGeometries} from 'three/src/renderers/webgl/WebGLGeometries.js'
import {Person,uniform} from '../src/people.ts'
import {stains} from '../src/things/furniture-interactions/water.ts'

const skin=m=>m.getObjectByProperty('isSkinnedMesh',true)
async function load(name){
  const bytes=Uint8Array.from(readFileSync('public/assets/'+name+'.glb'))
  return (await new GLTFLoader().parseAsync(bytes.buffer,'')).scene
}
function actor(model,index){
  const saved=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  try{return new Person(model,index)}finally{globalThis.document=saved}
}

test('real crowd skins preserve all palette bytes, private poses and temporary costume changes',async()=>{
  for(const name of ['pedestrian','reader','scholar','varsity','runner','server','barista','student']){
    const model=await load(name),source=skin(model).geometry
    const original=source.attributes.color.array.slice()
    const a=actor(model,0),b=actor(model,20)
    const left=skin(a.model),right=skin(b.model)
    const g=left.geometry,h=right.geometry
    assert.notEqual(g,h)
    assert.notEqual(left.skeleton,right.skeleton)
    assert.notEqual(g.boundingBox,h.boundingBox)
    assert.equal(g.index,h.index)
    assert.equal(g.index.array,source.index.array)
    for(const [key,attribute] of Object.entries(g.attributes)){
      if(key==='color')continue
      assert.equal(attribute,h.attributes[key])
      assert.equal(attribute.array,source.attributes[key].array)
    }
    const color=g.attributes.color,other=h.attributes.color,initial=other.array.slice()
    assert.notEqual(color,other)
    assert.equal(color.array,other.array)
    // An edited template uses the private path with the same original bytes.
    source.attributes.color.needsUpdate=true
    const ref=actor(model,0),control=skin(ref.model).geometry
    assert.notEqual(control.index.array,source.index.array)
    for(const id of [...Array(20).keys(),uniform,20,1,0]){
      a.outfit(id);ref.outfit(id)
      assert.deepEqual(color.array,control.attributes.color.array)
      assert.deepEqual(other.array,initial)
    }
    const stain=stains(a)
    stain(15)
    assert.notEqual(left.geometry,g)
    assert.notDeepEqual(left.geometry.attributes.color.array,initial)
    assert.deepEqual(other.array,initial)
    stain(0)
    assert.equal(left.geometry,g)
    a.identify('town','abc');b.identify('town','def')
    const rest=b.bones.HandL.quaternion.clone()
    a.pose({x:0,y:0,z:0,phase:.9,elapsed:.7,moving:1,grounded:true,running:0,vy:0,land:0,heading:.1},()=>0)
    assert.ok(b.bones.HandL.quaternion.equals(rest))
    assert.notEqual(a.bones.HandL,b.bones.HandL)
    assert.deepEqual(original,source.attributes.color.array)
    a.releaseRig();b.releaseRig()
  }
})

// Exercise the installed Three buffer managers. Only the GPU calls are fake.
function renderer(){
  const live=new Set(),writes=[]
  const gl={
    createBuffer(){const b={};live.add(b);return b},
    deleteBuffer(b){assert(live.delete(b))},bindBuffer(_type,b){assert(live.has(b))},
    bufferData(){},bufferSubData(_type,_offset,data){writes.push(data)}
  }
  const buffers=WebGLAttributes(gl)
  const geometries=WebGLGeometries(gl,buffers,{memory:{geometries:0}},{releaseStatesOfGeometry(){}})
  function draw(mesh){
    const g=geometries.get(mesh,mesh.geometry)
    geometries.update(g)
    buffers.update(g.index,gl.ELEMENT_ARRAY_BUFFER)
    return buffers.get(g.index).buffer
  }
  return {live,writes,draw}
}

test('disposing one outfit preserves sibling buffers until the final draw owner releases them',async()=>{
  const model=await load('pedestrian'),a=actor(model,2),b=actor(model,2),hidden=actor(model,3)
  const first=skin(a.model),second=skin(b.model),g=first.geometry,h=second.geometry
  const count=Object.keys(g.attributes).length+1
  const initial=renderer(),handle=initial.draw(first)
  assert.equal(initial.draw(second),handle)
  assert.equal(initial.live.size,count+1)
  assert.notEqual(initial.draw(skin(model)),handle)
  skin(model).geometry.dispose()
  a.outfit(uniform)
  initial.draw(first)
  assert.deepEqual(initial.writes,[g.attributes.color.array])
  g.dispose();g.dispose()
  assert.equal(initial.live.size,count)
  assert.equal(initial.draw(second),handle)
  assert.equal(initial.draw(first),handle)
  assert.equal(initial.live.size,count+1)
  // A restored renderer uploads both actors again without double-counting.
  const restored=renderer(),next=restored.draw(first)
  assert.notEqual(next,handle)
  assert.equal(restored.draw(second),next)
  h.dispose()
  assert.equal(restored.live.size,count)
  assert.equal(restored.draw(first),next)
  g.dispose()
  assert.equal(restored.live.size,0)
  assert.equal(initial.live.size,0)
  // The clone that never drew did not pin its siblings' WebGL resources.
  assert.notEqual(restored.draw(skin(hidden.model)),next)
  skin(hidden.model).geometry.dispose()
  assert.equal(restored.live.size,0)
})
