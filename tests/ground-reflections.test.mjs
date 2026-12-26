import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {WebGLProperties} from 'three/src/renderers/webgl/WebGLProperties.js'
import {Graphics} from '../src/graphics.ts'
import {Motors} from '../src/motors.ts'
import {reflectionMasks} from '../src/things/ground-surfaces/reflections.ts'

function compile(material){
 const shader={...T.ShaderLib.lambert,uniforms:{}}
 material.onBeforeCompile(shader,{})
 return shader.uniforms.maskTex
}

function setup(){
 const sky=new T.CubeCamera(1.3,330,new T.WebGLCubeRenderTarget(128))
 const eye=new T.PerspectiveCamera(55,844/390,.052,1250)
 const image=new T.Texture({width:1540,height:1540})
 image.needsUpdate=true
 image.anisotropy=4
 const geometry=new T.PlaneGeometry(256,256).rotateX(-Math.PI/2).translate(0,0,384)
 const tile={key:'0_1',texture:image,mesh:new T.Mesh(geometry,new Graphics().material(image))}
 const terrain={tiles:new Map([[tile.key,tile]])}
 let target=null,query=null
 const queries=new Set(),released=[],copies=[],uploaded=[],drawn=[]
 const gl={
  ANY_SAMPLES_PASSED:1,QUERY_RESULT_AVAILABLE:2,QUERY_RESULT:3,CURRENT_QUERY:4,available:true,result:0,lost:false,
  createQuery(){const q={};queries.add(q);return q},
  beginQuery(_,q){assert(!query);query=q},
  endQuery(){assert(query);query=null},
  getQuery(){return query},
  getQueryParameter(q,p){
   assert(queries.has(q))
   if(p===2)return gl.available
   assert.equal(p,3)
   assert(gl.available,'never wait for the GPU')
   return gl.result
  },
  deleteQuery(q){assert(queries.delete(q))},
  isContextLost(){return gl.lost}
 }
 const properties=WebGLProperties(),uniform=compile(tile.mesh.material)
 const renderer={
  properties,getContext:()=>gl,xr:{enabled:false},domElement:new EventTarget(),
  coordinateSystem:T.WebGLCoordinateSystem,info:{autoReset:false,render:{calls:0}},
  getRenderTarget:()=>target,setRenderTarget(rt){target=rt},getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,
  initTexture(t){
   if(properties.get(t).__webglTexture)return
   properties.get(t).__webglTexture={}
   uploaded.push(t)
   function retire(){released.push(t);properties.remove(t);t.removeEventListener('dispose',retire)}
   t.addEventListener('dispose',retire)
  },
  copyTextureToTexture(a,b,src,dst,i,j){
   assert.equal(a,image)
   assert.equal(a.image.width>>i,b.image.width>>j)
   assert.equal(b.anisotropy,4)
   assert.equal(b.minFilter,a.minFilter)
   assert.equal(b.magFilter,a.magFilter)
   assert.equal(b.generateMipmaps,false)
   copies.push([i,j])
  },
  render(mesh,camera){
   if(mesh===tile.mesh){
    properties.get(mesh.material).uniforms={maskTex:uniform}
    this.initTexture(uniform.value)
    drawn.push(uniform.value)
    return
   }
   assert(query)
   assert.equal(camera.parent,sky)
   assert.equal(target.width,sky.renderTarget.width)
   assert.equal(mesh.geometry,geometry)
   assert.equal(mesh.material.uniforms.maskTex.value,image)
   assert.equal(mesh.material.uniforms.small.value.image.width,385)
   gl.probe=target
   gl.testMaterial=mesh.material
   if(!gl.empty)this.info.render.calls++
   properties.get(mesh.material).currentProgram={diagnostics:{runnable:!gl.broken}}
  }
 }
 const masks=reflectionMasks(renderer,terrain,sky)
 const render=()=>masks.capture(eye,()=>sky.update(renderer,tile.mesh))
 return {masks,render,renderer,sky,eye,tile,image,uniform,copies,queries,uploaded,drawn,released,gl,terrain}
}

test('a new shader variant sees the current mask only during a real reflection update',()=>{
 const f=setup(),air={reflectionKey:'day'}
 const motors=Object.assign(Object.create(Motors.prototype),{sky:f.sky,group:{visible:true},moved:true})
 f.renderer.shadowMap={autoUpdate:true}
 let calls=0
 const reflect=()=>motors.reflect(f.renderer,f.tile.mesh,air,draw=>f.masks.capture(f.eye,()=>{
  const current=compile(f.tile.mesh.material)
  assert.equal(current,f.uniform)
  assert.equal(current.value,calls++?f.uploaded[1]:f.image)
  draw()
 }))
 reflect()
 reflect()
 assert.equal(calls,1)
 air.reflectionKey='night'
 reflect()
 assert.equal(calls,2)
 assert.equal(compile(f.tile.mesh.material).value,f.image)
 f.masks.dispose()
})

test('only the vehicle cube reuses the nine copied levels after matching all faces',()=>{
 const f=setup()
 f.render()
 assert.deepEqual(f.copies,Array.from({length:9},(_,i)=>[i+2,i]))
 assert.deepEqual(f.released,[f.image])
 assert(f.drawn.every(t=>t===f.image))
 assert.equal(f.queries.size,1)
 for(let i=0;i<120;i++)f.render()
 assert.equal(f.queries.size,0)
 assert.equal(f.uploaded.length,2)
 assert(f.drawn.slice(6).every(t=>t===f.uploaded[1]))
 assert.throws(()=>f.masks.capture(f.eye,()=>{
  assert.equal(f.uniform.value,f.uploaded[1])
  throw Error('capture failed')
 }),/capture failed/)
 assert.equal(f.uniform.value,f.image)
 f.renderer.initTexture(f.image)
 for(let i=0;i<120;i++)f.render()
 assert.equal(f.uploaded.length,3)
 assert.deepEqual(f.released,[f.image,f.uploaded[1]])
 assert(f.drawn.slice(-720).every(t=>t===f.image))
 f.masks.dispose()
})

const changes={
 mismatch:f=>f.gl.result=1,booleanMismatch:f=>f.gl.result=true,invalid:f=>f.gl.result=null,
 pending:f=>f.gl.available=false,move:f=>f.sky.position.y+=.02,rotate:f=>f.sky.rotation.y+=.01,
 projection:f=>f.sky.children[0].projectionMatrix.elements[0]*=.8,viewport:f=>f.sky.renderTarget.viewport.x++,
 layer:f=>f.sky.layers.enable(3),transform:f=>f.tile.mesh.position.x++,
 morph:f=>f.tile.mesh.geometry.morphAttributes.position=[],
 uv:f=>f.tile.mesh.geometry.attributes.uv.needsUpdate=true,index:f=>f.tile.mesh.geometry.index.needsUpdate=true,
 replacement:f=>f.tile.mesh.geometry.setAttribute('uv',f.tile.mesh.geometry.attributes.uv.clone()),
 source:f=>f.image.needsUpdate=true,filter:f=>f.image.anisotropy=1,
 evict:f=>f.image.dispose(),geometry:f=>f.tile.mesh.geometry.dispose(),remove:f=>f.terrain.tiles.clear(),
 dispose:f=>f.sky.renderTarget.dispose()
}
for(const [name,change] of Object.entries(changes))test('full resolution survives '+name,()=>{
 const f=setup()
 f.render()
 change(f)
 f.render()
 assert.equal(f.queries.size,0)
 assert(f.drawn.every(t=>t===f.image))
 assert.equal(f.uniform.value,f.image)
 assert(f.released.includes(f.uploaded[1]))
 f.masks.dispose()
})

for(const mode of ['empty','broken','visible','near'])test('skip unusable comparison when '+mode,()=>{
 const f=setup()
 if(mode==='visible')f.eye.rotation.y=Math.PI
 else if(mode==='near')f.sky.position.z=200
 else f.gl[mode]=true
 f.render()
 assert.equal(f.queries.size,0)
 assert(!f.released.includes(f.image))
 f.masks.dispose()
})

for(const active of [false,true])test('context loss with '+(active?'active':'pending')+' levels',()=>{
 const f=setup()
 f.render()
 if(active){f.gl.result=false;f.render();assert.equal(f.drawn.at(-1),f.uploaded[1])}
 const released=new Set()
 for(const resource of [f.gl.probe,f.gl.testMaterial])resource.addEventListener('dispose',()=>released.add(resource))
 f.gl.lost=true
 f.renderer.domElement.dispatchEvent(new Event('webglcontextlost'))
 f.queries.clear()
 f.renderer.properties.dispose()
 assert.equal(released.size,2)
 assert(f.released.includes(f.uploaded[1]))
 f.gl.lost=false
 f.renderer.domElement.dispatchEvent(new Event('webglcontextrestored'))
 f.render()
 assert.equal(f.drawn.at(-1),f.image)
 assert.equal(f.queries.size,1)
 f.gl.result=1
 f.render()
 assert.equal(f.drawn.at(-1),f.image)
 assert.equal(f.queries.size,0)
 f.masks.dispose()
})

test('eviction during a capture restores the material before releasing its texture',()=>{
 const f=setup()
 f.render()
 f.masks.capture(f.eye,()=>{
  assert.equal(f.uniform.value,f.uploaded[1])
  f.tile.mesh.geometry.dispose()
  assert.equal(f.uniform.value,f.image)
 })
 assert(f.released.includes(f.uploaded[1]))
 f.masks.dispose()
})
