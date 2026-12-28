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
 const prior={read:{},binding:{}},frames=new Set()
 let read=prior.read,binding=prior.binding
 const gl={
  READ_FRAMEBUFFER:5,READ_FRAMEBUFFER_BINDING:6,TEXTURE_2D:7,TEXTURE_BINDING_2D:8,COLOR_ATTACHMENT0:9,FRAMEBUFFER_COMPLETE:10,
  getParameter(p){assert([6,8].includes(p));return p===6?read:binding},
  createFramebuffer(){const f={};frames.add(f);return f},
  deleteFramebuffer(f){
   assert(frames.delete(f))
   assert.equal(binding,prior.binding)
   assert.equal(read,prior.read)
  },
  bindFramebuffer(kind,f){assert.equal(kind,5);assert(f===prior.read||frames.has(f));read=f},
  bindTexture(kind,t){assert.equal(kind,7);binding=t},
  framebufferTexture2D(kind,slot,type,tex,i){
   assert.deepEqual([kind,slot,type],[5,9,7])
   assert(frames.has(read))
   assert.equal(tex,properties.get(image).__webglTexture)
   read.level=i
  },
  checkFramebufferStatus(kind){assert.equal(kind,5);return gl.incomplete?0:10},
  copyTexSubImage2D(kind,j,x,y,u,v,w,h){
   const b=binding.owner,i=read.level
   assert.deepEqual([kind,x,y,u,v,w,h],[7,0,0,0,0,image.image.width>>i,image.image.height>>i])
   assert.equal(w,b.image.width>>j)
   assert.equal(b.anisotropy,4)
   assert.equal(b.minFilter,image.minFilter)
   assert.equal(b.magFilter,image.magFilter)
   assert.equal(b.generateMipmaps,false)
   copies.push([i,j])
  },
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
   properties.get(t).__webglTexture={owner:t}
   uploaded.push(t)
   function retire(){released.push(t);properties.remove(t);t.removeEventListener('dispose',retire)}
   t.addEventListener('dispose',retire)
  },
  copyTextureToTexture(){assert.fail('renderer retains framebuffers from the original context')},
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
 return {masks,render,renderer,sky,eye,tile,image,uniform,copies,queries,uploaded,drawn,released,gl,terrain,frames}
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

for(const mode of ['empty','broken','visible','near','incomplete'])test('skip unusable comparison when '+mode,()=>{
 const f=setup()
 if(mode==='visible')f.eye.rotation.y=Math.PI
 else if(mode==='near')f.sky.position.z=200
 else f.gl[mode]=true
 f.render()
 assert.equal(f.frames.size,0)
 assert.equal(f.queries.size,0)
 assert(!f.released.includes(f.image))
 f.masks.dispose()
})

test('a full terrain texture drops its old context disposal callback before reupload',()=>{
 const f=setup()
 f.renderer.initTexture(f.image)
 f.gl.lost=true
 f.renderer.domElement.dispatchEvent(new Event('webglcontextlost'))
 assert.deepEqual(f.released,[f.image])
 f.renderer.properties.dispose()
 f.gl.lost=false
 f.renderer.domElement.dispatchEvent(new Event('webglcontextrestored'))
 f.render()
 assert.deepEqual(f.released,[f.image,f.image])
 assert.equal(f.copies.length,9)
 f.masks.dispose()
})

for(const active of [false,true])test('context loss with '+(active?'active':'pending')+' levels',()=>{
 const f=setup()
 f.render()
 if(active){f.gl.result=false;f.render();assert.equal(f.drawn.at(-1),f.uploaded[1])}
 const released=new Set()
 for(const resource of [f.gl.probe,f.gl.testMaterial])resource.addEventListener('dispose',()=>released.add(resource))
 f.gl.lost=true
 assert.equal(f.frames.size,0)
 f.renderer.domElement.dispatchEvent(new Event('webglcontextlost'))
 f.queries.clear()
 f.renderer.properties.dispose()
 assert.equal(released.size,2)
 assert(f.released.includes(f.uploaded[1]))
 f.gl.lost=false
 f.renderer.domElement.dispatchEvent(new Event('webglcontextrestored'))
 f.render()
 assert.equal(f.frames.size,0)
 assert.equal(f.copies.length,18)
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

// Track the same target transitions as a complete CubeCamera update. A
// target without an active-face report takes the ordinary end-of-cube path.
function faces(){
 const f=setup(),{sky,renderer,tile,image}=f
 const set=renderer.setRenderTarget,draw=renderer.render
 const events=[]
 let active=0
 renderer.getActiveCubeFace=()=>active
 renderer.setRenderTarget=function(target,face=0){active=face;set.call(this,target)}
 const bind=renderer.setRenderTarget
 renderer.render=function(mesh,camera){
  const i=sky.children.indexOf(camera)
  if(mesh===tile.mesh){
   assert.equal(this.getRenderTarget(),sky.renderTarget)
   assert.equal(active,i)
   events.push('draw'+i)
   if(i===5)f.last?.()
   const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   if(!frustum.intersectsObject(mesh))return
  }else events.push('probe'+i)
  return draw.call(this,mesh,camera)
 }
 image.addEventListener('dispose',()=>events.push('drop'))
 return {...f,events,bind,setLast(fn){f.last=fn}}
}

test('only finished masks retire before the last face, after comparing all six',()=>{
 const f=faces()
 f.render()
 assert.deepEqual(f.events,['draw0','draw1','draw2','draw3','draw4',
  'probe0','probe1','probe2','probe3','probe4','probe5','drop','draw5'])
 assert.equal(f.uniform.value,f.image)
 assert.equal(f.queries.size,1)
 assert.equal(f.renderer.setRenderTarget,f.bind)
 assert.equal(f.renderer.getRenderTarget(),null)
 f.render()
 assert.equal(f.drawn.at(-1),f.uploaded[1])
 assert.equal(f.uploaded.length,2)
 assert.equal(f.queries.size,0)
 f.masks.dispose()
})

test('a resident mask needed by the last face stays full through that draw',()=>{
 const f=faces()
 f.sky.rotation.y=Math.PI
 f.renderer.initTexture(f.image)
 f.renderer.properties.get(f.tile.mesh.material).uniforms={maskTex:f.uniform}
 f.render()
 assert.deepEqual(f.events,['draw0','draw1','draw2','draw3','draw4','draw5',
  'probe0','probe1','probe2','probe3','probe4','probe5','drop'])
 assert.equal(f.uploaded.length,2)
 assert.equal(f.drawn.at(-1),f.image)
 f.masks.dispose()
})

test('discard an early comparison if the last view moves or the draw fails',()=>{
 for(const broken of [true,false]){
  const f=faces()
  f.setLast(()=>{
   assert.equal(f.queries.size,1)
   if(broken)throw Error('last face failed')
   f.sky.children[5].projectionMatrix.elements[0]*=.8
  })
  if(broken)assert.throws(f.render,/last face failed/)
  else f.render()
  assert.equal(f.renderer.setRenderTarget,f.bind)
  assert.equal(f.queries.size,0)
  assert.equal(f.uniform.value,f.image)
  assert(f.released.includes(f.uploaded[1]))
  f.masks.dispose()
 }
})
