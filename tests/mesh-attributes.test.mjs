import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {WebGLGeometries} from 'three/src/renderers/webgl/WebGLGeometries.js'
import {Batch,GLASS,OFFICE,STEEL} from '../src/mesh.ts'
import {BRICK_BAY,HOUSE_BAY,PARKING_BAY} from '../src/city-windows.ts'
import {batchAttribute,readBatchAttribute} from '../src/mesh-attributes.ts'
import {CameraMesh} from '../src/camera-mesh.ts'
import {stationProps} from '../src/shops-station.ts'
import {snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'
import {sockets} from '../src/things/night-light-rendering/surfaces.ts'

// Use Three's upload, version and disposal paths. Copy at the GL boundary
// so a subsequent CPU write cannot change the evidence of an earlier draw.
function renderer(){
  const uploads=[],backing=[],edits=[],live=new Set()
  const gl={
    createBuffer(){const b={};live.add(b);return b},
    deleteBuffer(b){assert(live.delete(b))},bindBuffer(_,b){assert(live.has(b))},
    bufferData(_,data){uploads.push(data.slice());backing.push(data.buffer)},
    bufferSubData(_,offset,data,start=0,count=data.length){edits.push([offset,data.slice(start,start+count)])}
  }
  const buffers=WebGLAttributes(gl)
  const geometries=WebGLGeometries(gl,buffers,{memory:{geometries:0}},{releaseStatesOfGeometry(){}})
  const draw=mesh=>geometries.update(geometries.get(mesh,mesh.geometry))
  return {uploads,backing,edits,live,draw,upload:a=>buffers.update(a)}
}

function station(){
  const m=new Batch()
  for(const x of [0,24])m.frame(x,0,0,x/12,()=>stationProps({},{},{},undefined,m))
  m.face(0,1,0,3,3,0xffffff,98,0,[0,0,1,1])
  return m
}

test('the Shops forecourt keeps exact lighting, picking, collision and uploads across disposal and context loss',()=>{
  const m=station(),mesh=m.mesh(new T.MeshLambertMaterial()),g=mesh.geometry
  const {position,normal,color,uv}=g.attributes
  const expected=[m.normals,m.colors,m.uvs].map(a=>new Float32Array(a))
  const initial=[normal,color,uv].map(readBatchAttribute)
  for(const [i,{ids,data}] of initial.entries()){
    assert(ids.byteLength+data.byteLength<expected[i].byteLength/3)
  }
  const inspect=()=>{
    const ray=new T.Raycaster(new T.Vector3(0,12,11),new T.Vector3(0,-1,0))
    const hits=ray.intersectObject(mesh).map(({point,normal,uv})=>[point,normal,uv])
    const fixtures=sockets(mesh,{building:1,level:0,room:false,glazing:false},()=>true)
    const arm=new CameraMesh(position.array,g.index.array).cast(0,12,11,0,0,11)
    return {hits,fixtures,arm}
  }
  const before=inspect()
  assert(before.hits.length&&before.fixtures.records.length&&before.arm<1)
  const r=renderer()
  r.draw(mesh)
  assert.deepEqual(r.uploads.slice(1,4),expected)
  assert.equal(r.backing[1],r.backing[2])
  if(ArrayBuffer.prototype.transfer){
    assert.equal(r.backing[2].byteLength,0)
    assert.equal(r.backing[3].byteLength,0)
  }
  for(let i=0;i<60;i++)r.draw(mesh)
  assert.equal(r.uploads.length,5)
  assert.deepEqual(r.edits,[])
  assert.deepEqual(inspect(),before)
  for(const [i,a] of [normal,color,uv].entries()){
    const {data,ids}=readBatchAttribute(a)
    assert.equal(data,initial[i].data)
    assert.equal(ids,initial[i].ids)
    for(let v=0;v<a.count;v++)for(let d=0;d<4;d++){
      const scalar=expected[i][v*a.itemSize+d]
      assert.equal(a.getComponent(v,d),scalar)
      if(d<a.itemSize)assert.equal(data[ids[v]*a.itemSize+d],scalar)
    }
    assert.equal(readBatchAttribute(a).ids,ids)
  }
  g.dispose()
  assert.equal(r.live.size,0)
  const restored=renderer()
  restored.draw(mesh)
  assert.deepEqual(restored.uploads,r.uploads)
  const array=normal.array
  g.dispose()
  restored.draw(mesh)
  assert.equal(normal.array,array)
  assert.deepEqual(restored.uploads.slice(5),r.uploads)
  g.dispose()
  mesh.material.dispose()
})

test('palette widths, signed zeros, NaN payloads and dense fallback preserve the source words',()=>{
  const mixed=new Uint32Array(4096)
  for(let i=0;i<mixed.length;i+=8)mixed.set([0,0,0,0x80000000,0,0x7fc00123,0,0x7fc00456],i)
  const uv=batchAttribute(new Float32Array(mixed.buffer),2)
  renderer().upload(uv)
  assert.equal(readBatchAttribute(uv).data.length,8)
  assert.deepEqual(new Uint32Array(uv.array.buffer),mixed)
  for(const unique of [256,257,65535,65536]){
    const count=Math.max(2048,2*unique),bits=new Uint32Array(3*count)
    for(let i=0;i<count;i++){
      bits[i*3]=0x3f000000+(i%unique)
      bits[i*3+1]=i%unique%2?0:0x80000000
      bits[i*3+2]=0x7fc00123
    }
    const a=batchAttribute(new Float32Array(bits.buffer),3)
    renderer().upload(a)
    const view=readBatchAttribute(a)
    if(unique>65535)assert.equal(view,undefined)
    else assert.equal(view.ids.BYTES_PER_ELEMENT,unique<=256?1:2)
    assert.equal(a.getY(0),-0)
    assert.equal(a.getY(1),0)
    assert.deepEqual(new Uint32Array(a.array.buffer),bits)
  }
})

const values=Float32Array.from({length:8192},(_,i)=>i%14-6.5)
test('a raw read before upload pins the exact array even while another mesh reuses staging',()=>{
  const r=renderer(),first=batchAttribute(values,2)
  const alias=first.array
  alias[11]=31
  assert.equal(first.getY(5),31)
  const other=station().mesh(new T.MeshLambertMaterial())
  r.draw(other)
  r.upload(first)
  assert.equal(r.backing.at(-1),alias.buffer)
  assert.equal(r.uploads.at(-1)[11],31)
  assert.equal(first.array,alias)
  other.geometry.dispose();other.material.dispose()
})

test('large views publish independent bytes with or without native buffer transfer',()=>{
  const descriptor=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'transfer')
  try{
    if(descriptor)Object.defineProperty(ArrayBuffer.prototype,'transfer',{...descriptor,value:undefined})
    const r=renderer(),count=131073
    const source=Float32Array.from({length:3*count+4},(_,i)=>i%899)
    const input=source.subarray(4),expected=input.slice()
    const a=batchAttribute(input,3)
    source.fill(0)
    const b=batchAttribute(new Float64Array(expected).fill(-1),3)
    r.upload(a);r.upload(b)
    assert.notEqual(r.backing[0],r.backing[1])
    assert.deepEqual(r.uploads[0],expected)
    assert.equal(r.uploads[1][0],-1)
    assert.deepEqual(a.array,expected)
    assert.equal(b.getZ(count-1),-1)
  }finally{
    if(descriptor)Object.defineProperty(ArrayBuffer.prototype,'transfer',descriptor)
  }
})

test('direct references stay writable and dynamic or externally managed arrays stay dense',()=>{
  const r=renderer(),a=batchAttribute(values,2),alias=a.array
  r.upload(a)
  alias[3]=11
  assert.equal(a.getY(1),11)
  assert.equal(a.array,alias)
  for(const change of [
    a=>a.setUsage(T.DynamicDrawUsage),a=>{a.needsUpdate=true},a=>a.addUpdateRange(1,2),
    a=>{a.array=values.slice()},a=>{a.normalized=true}
  ]){
    const a=batchAttribute(values,2)
    change(a)
    r.upload(a)
    assert.equal(readBatchAttribute(a),undefined)
    assert.deepEqual(a.array,values)
  }
  const custom=batchAttribute(values,2)
  let called=0
  custom.onUpload(()=>called++)
  r.upload(custom)
  assert.equal(called,1)
  assert.deepEqual(custom.array,values)
  assert.equal(readBatchAttribute(batchAttribute([1,2],2)),undefined)
})

test('writes, partial GPU updates, clone, copy and serialization work after compaction',()=>{
  const r=renderer()
  function packed(){
    const a=batchAttribute(values,2)
    r.upload(a)
    assert(readBatchAttribute(a).ids)
    return a
  }
  const a=packed()
  a.setXY(5,9,11).addUpdateRange(10,2)
  a.needsUpdate=true
  r.upload(a)
  assert.deepEqual(r.edits,[[40,new Float32Array([9,11])]])
  const alias=a.array
  alias[11]=23
  assert.equal(a.getY(5),23)
  assert.equal(a.array,alias)
  const replaced=packed()
  replaced.array=values.slice()
  assert.equal(readBatchAttribute(replaced),undefined)
  assert.equal(replaced.getX(1),values[2])
  const source=packed(),clone=source.clone()
  clone.setX(0,77)
  assert.deepEqual(source.array,values)
  const copy=packed().copy(clone)
  assert.deepEqual(copy.array,clone.array)
  assert.notEqual(copy.array,clone.array)
  const plain=new T.Float32BufferAttribute(values,2)
  assert.deepEqual(packed().toJSON(),plain.toJSON())
  assert.deepEqual(structuredClone(packed()),structuredClone(plain))
})

function opaqueStation(){
  const b=station()
  b.kinds=b.kinds.map(k=>k===GLASS||k===OFFICE||k===PARKING_BAY?STEEL:k)
  return b
}

test('projected brickwork and window lighting keep the exact normal across uploads',()=>{
  for(const kind of [BRICK_BAY,HOUSE_BAY,PARKING_BAY,GLASS,OFFICE]){
    const b=opaqueStation()
    b.box(2358,4,-1510,9,8,.5,0xdedede,kind,1.14)
    const mesh=b.mesh(new T.MeshLambertMaterial({vertexColors:true}))
    for(let i=0;i<2;i++){
      const r=renderer()
      r.draw(mesh)
      assert.deepEqual(r.uploads[1],new Float32Array(b.normals))
      assert(r.uploads[2] instanceof Uint16Array)
      mesh.geometry.dispose()
      assert.equal(r.live.size,0)
    }
    mesh.material.dispose()
  }
})

test('vertex-coloured Shops batches retain precise lighting and picking across short uploads',()=>{
  const b=opaqueStation(),mesh=b.mesh(new T.MeshLambertMaterial({vertexColors:true})),g=mesh.geometry
  const {position,normal,color,uv}=g.attributes
  const ray=new T.Raycaster(new T.Vector3(0,12,11),new T.Vector3(0,-1,0))
  const inspect=()=>({
    hits:ray.intersectObject(mesh).map(({point,normal,uv})=>[point,normal,uv]),
    fixtures:sockets(mesh,{building:1,level:0,room:false,glazing:false},()=>true)
  })
  const original=inspect(),palette=readBatchAttribute(color)
  assert(original.hits.length&&original.fixtures.records.length)
  for(let pass=0;pass<2;pass++){
    const r=renderer()
    r.draw(mesh)
    assert.deepEqual(r.uploads[0],new Float32Array(b.positions))
    assert.deepEqual(r.uploads[3],new Float32Array(b.uvs))
    assert.equal(r.backing[1],r.backing[2])
    assert.equal(position.normalized||uv.normalized,false)
    for(const [attr,data,values,type,scale] of [[normal,r.uploads[1],b.normals,Int16Array,32767],[color,r.uploads[2],b.colors,Uint16Array,65535]]){
      assert(attr.normalized&&data instanceof type)
      assert.equal(data.byteLength,2*values.length)
      for(let i=0;i<values.length;i++){
        const value=Math.fround(values[i])
        assert.equal(attr.getComponent(Math.floor(i/3),i%3),value)
        assert(Math.abs(value-data[i]/scale)<=.5/scale)
      }
    }
    const [packet]=snapshot([mesh],ray.ray.origin,64)
    assert.equal(packet.col.scale,1)
    assert.equal(packet.col.data,palette.data)
    assert.equal(packet.col.ids,palette.ids)
    assert.deepEqual(inspect(),original)
    g.dispose()
    assert.equal(r.live.size,0)
  }
  mesh.material.dispose()
})

test('short attributes keep raw aliases, partial edits and copies in the same units',()=>{
  const b=opaqueStation(),mesh=b.mesh(new T.MeshLambertMaterial({vertexColors:true}))
  const {normal,color}=mesh.geometry.attributes,r=renderer()
  const alias=normal.array
  alias[1]=-314
  r.draw(mesh)
  assert.equal(alias,normal.array)
  assert.equal(r.uploads[1][1],-314)
  const saved=color.array
  color.setXYZ(5,.7,.3,.4).addUpdateRange(15,3)
  color.needsUpdate=true
  r.draw(mesh)
  assert.equal(color.array,saved)
  assert.deepEqual(r.edits,[[30,Uint16Array.from([.7,.3,.4],v=>Math.round(v*65535))]])
  assert.equal(color.getY(5),saved[16]/65535)
  const clone=color.clone()
  clone.setX(5,.2)
  assert.notEqual(color.getX(5),clone.getX(5))
  assert.deepEqual(clone.toJSON(),new T.Uint16BufferAttribute(clone.array,3,true).toJSON())
  mesh.geometry.dispose();mesh.material.dispose()
})

test('a nonfinite, overbright or out-of-range component keeps the entire column in floats',()=>{
  for(const [channel,value] of [['normal',-1.01],['normal',NaN],['color',1.21],['color',-.001],['color',Infinity]]){
    const data=new Float32Array(6144).fill(.5)
    data[data.length-1]=value
    const a=batchAttribute(data,3,channel),r=renderer()
    r.upload(a)
    assert.equal(a.normalized,false)
    assert.deepEqual(r.uploads[0],data)
  }
})

test('oversized conversions preserve caller storage, packed columns and dense fallback',()=>{
  const count=(1<<17)+11
  const raw=Float64Array.from({length:3*count},(_,i)=>i%3===1?-0:i%15)
  const words=Float32Array.from(raw)
  for(const input of [raw,words]){
    const attribute=batchAttribute(input,3)
    assert.equal(input.length,count*3)
    assert.ok(readBatchAttribute(attribute).ids instanceof Uint8Array)
    assert.deepEqual(attribute.array,words)
  }
  const dense=Float64Array.from({length:count*3},(_,i)=>i/7)
  const attribute=batchAttribute(dense,3)
  assert.equal(dense.length,count*3)
  assert.equal(readBatchAttribute(attribute),undefined)
  assert.deepEqual(attribute.array,Float32Array.from(dense))
})
