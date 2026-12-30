import assert from 'node:assert/strict'
import test from 'node:test'
import {Texture} from 'three'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {Graphics} from '../src/graphics.ts'
import {Terrain} from '../src/terrain.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'
import {edge} from '../src/things/level-of-detail/ground.ts'
import {snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'
import {transport} from '../src/things/ambient-light-and-occlusion/request.ts'

const height=(x,z)=>.022*x+.014*z
function terrain(surfaces){
 const t=new Terrain({tiles:['0_0']},{raw:height,at:height,surfaces},new Graphics())
 t.image=async()=>new Texture()
 return t
}
function attributes(g){
 const {position,normal,uv,surface}=g.attributes
 return [position,normal,uv,surface,g.index]
}
function upload(g){
 const copies=[]
 const renderer=WebGLAttributes({
  createBuffer(){return {}},bindBuffer(){},deleteBuffer(){},
  bufferData(_,a){copies.push(a.slice())}
 })
 for(const a of attributes(g)){renderer.update(a);renderer.remove(a)}
 return copies
}

test('only the private grid is discarded when the survey replaces its attributes',t=>{
 const transfer=ArrayBuffer.prototype.transfer,released=[]
 if(transfer)t.mock.method(ArrayBuffer.prototype,'transfer',function(length){
  released.push(this.byteLength)
  return transfer.call(this,length)
 })
 const grid=terrain(new Surfaces())
 const tile=grid.shape(0,0)
 const points=129*129
 if(transfer){
  assert.equal(released.filter(n=>n===points*12).length,2)
  assert.ok(released.includes(points))
 }
 const raw=grid.shape(512,512)
 assert.equal(raw.attributes.position.count,points)
 for(const a of [...attributes(tile),...attributes(raw)])assert.equal(a.array.length,a.count*a.itemSize)
 tile.dispose();raw.dispose()
})

test('direct callers and custom compilers keep their input arrays',()=>{
 const raw=terrain().shape(0,0),source=attributes(raw).map(a=>a.array)
 const expected=source.map(a=>a.slice())
 new Surfaces().compile(raw,0,0).dispose()
 assert.deepEqual(source,expected)
 let captured
 class Reader extends Surfaces{
  compile(g,...args){
   captured=attributes(g).map(a=>a.array.subarray())
   return super.compile(g,...args)
  }
 }
 terrain(new Reader()).shape(0,0).dispose()
 assert.deepEqual(captured,expected)
})

test('a subdivided grid renders identically without explicit buffer transfer',()=>{
 function build(){
  const grid=terrain(new Surfaces())
  Object.assign(grid.ground,{width:513,half:256,fine:{[256*513+256]:3}})
  const g=grid.shape(0,0)
  try{return upload(g)}finally{g.dispose()}
 }
 const expected=build()
 const descriptor=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'transfer')
 if(!descriptor)return
 try{
  Object.defineProperty(ArrayBuffer.prototype,'transfer',{value:undefined})
  assert.deepEqual(build(),expected)
 }finally{Object.defineProperty(ArrayBuffer.prototype,'transfer',descriptor)}
})

test('retired terrain remains readable through a later upload and deferred lighting transfer',async()=>{
 const survey=new Surfaces(),grid=terrain(survey)
 await grid.load(0,0)
 const {mesh}=grid.tiles.get('0_0'),g=mesh.geometry,sheet=survey.tiles.get('0_0')
 const id=sheet.buckets.values().next().value[0],face=sheet.face(id)
 const seam=edge(g,0),expected=upload(g)
 const [packet]=snapshot([mesh],{x:50,y:0,z:50},512)
 assert.equal(packet.pos.data,g.attributes.position.array)
 assert.equal(packet.ix,g.index.array)
 const send=transport([packet])
 grid.clear()
 assert.equal(survey.tiles.size,0)
 await grid.load(0,0)
 assert.notEqual(survey.tiles.get('0_0'),sheet)
 const [copy]=send().objects
 assert.deepEqual(copy.pos.data,expected[0])
 assert.deepEqual(copy.surface.data,expected[3])
 assert.deepEqual(copy.ix,expected[4])
 assert.deepEqual(sheet.face(id),face)
 assert.deepEqual(edge(g,0),seam)
 assert.deepEqual(upload(g),expected)
 assert.deepEqual(upload(grid.tiles.get('0_0').mesh.geometry),expected)
 grid.clear()
})
