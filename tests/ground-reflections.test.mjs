import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {WebGLProperties} from 'three/src/renderers/webgl/WebGLProperties.js'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {WebGLGeometries} from 'three/src/renderers/webgl/WebGLGeometries.js'
import {WebGLObjects} from 'three/src/renderers/webgl/WebGLObjects.js'
import {WebGLBindingStates} from 'three/src/renderers/webgl/WebGLBindingStates.js'
import {clipSurfaces,rigidSurface,sourceVersion} from '../src/things/level-of-detail/clip.ts'
import {Faces} from '../src/things/ground-surfaces/faces.ts'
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

test('a finished side tile can retire before the vertical faces, and a later projection change invalidates it',()=>{
 for(const change of [false,true]){
  const f=faces(),render=f.renderer.render
  f.sky.rotation.y=Math.PI/2
  f.renderer.render=function(mesh,camera){
   if(mesh===f.tile.mesh&&camera===f.sky.children[3]&&change)f.sky.children[4].projectionMatrix.elements[0]*=.9
   render.call(this,mesh,camera)
  }
  f.render()
  assert.deepEqual(f.events,['draw0','draw1','probe0','probe1','probe2','probe3','probe4','probe5','drop','draw2','draw3','draw4','draw5'])
  assert.equal(f.queries.size,change?0:1)
  assert.equal(f.uniform.value,f.image)
  assert.equal(f.renderer.setRenderTarget,f.bind)
  f.masks.dispose()
 }
})

// Use Three's own upload, binding and disposal managers. Only the GL
// calls are recorded so the test can inspect VAO bindings and GPU bytes.
function storage(){
 const info={memory:{geometries:0},render:{frame:0}},buffers=new Set(),vaos=new Set()
 let bound,vao,creates=0
 const gl={
  ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,FLOAT:3,UNSIGNED_SHORT:4,UNSIGNED_BYTE:5,INT:6,UNSIGNED_INT:7,
  getParameter:()=>16,
  createBuffer(){const b={};buffers.add(b);creates++;return b},
  deleteBuffer(b){assert(buffers.delete(b))},
  bindBuffer(t,b){assert(buffers.has(b));bound=b;if(t===2)vao.index=b},
  bufferData(t,a){bound.data=a.slice()},
  bufferSubData(t,offset,a,start=0,count=a.length-start){bound.data.set(a.subarray(start,start+count),offset/a.BYTES_PER_ELEMENT)},
  createVertexArray(){const a={slots:[]};vaos.add(a);return a},
  bindVertexArray(a){vao=a},
  deleteVertexArray(a){assert(vaos.delete(a))},
  enableVertexAttribArray(){},vertexAttribPointer(i){vao.slots[i]=bound}
 }
 const attributes=WebGLAttributes(gl),bindings=WebGLBindingStates(gl,attributes)
 const objects=WebGLObjects(gl,WebGLGeometries(gl,attributes,info,bindings),attributes,info)
 const renderer={renderBufferDirect(camera,scene,g,m,mesh){
  const names=Object.keys(g.attributes)
  const program={id:m.id,getAttributes:()=>Object.fromEntries(names.map((name,location)=>[name,{location,locationSize:1}]))}
  bindings.setup(mesh,m,program,g,g.index)
  assert(vaos.has(vao)&&buffers.has(vao.index))
  for(const [i,name] of names.entries()){
   assert(buffers.has(vao.slots[i]))
   assert.deepEqual(vao.slots[i].data,g.attributes[name].array)
  }
  const {start,count}=g.drawRange
  return vao.index.data.slice(start,start+count)
 }}
 clipSurfaces(renderer)
 return {sizes:()=>[info.memory.geometries,buffers.size,vaos.size],created:()=>creates,
  draw(mesh,camera,m=mesh.material){
   mesh.updateMatrixWorld()
   camera.updateMatrixWorld()
   const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   let visible=false
   mesh.traverse(o=>{
    if(o instanceof T.Mesh&&(!o.frustumCulled||view.intersectsObject(o))){
     objects.update(o)
     if(o===mesh)visible=true
    }
   })
   info.render.frame++
   if(visible&&m)return renderer.renderBufferDirect(camera,null,mesh.geometry,m,mesh,null)
  }}
}

function terrainStorage(){
 const f=faces(),{mesh}=f.tile,g=mesh.geometry
 g.copy(new T.PlaneGeometry(256,256,64,64).rotateX(-Math.PI/2).translate(0,-1,384))
 g.setAttribute('surface',new T.Uint8BufferAttribute(new Uint8Array(g.attributes.position.count),1))
 g.userData.extra=1
 rigidSurface(mesh.material)
 new T.Group().add(mesh)
 const render=f.renderer.render
 let gpu=storage()
 f.renderer.render=function(object,camera){
  gpu.draw(object,camera)
  return render.call(this,object,camera)
 }
 return {...f,gpu,g,mesh,replace(){return gpu=storage()}}
}

test('the probe releases only its own terrain upload and all its VAOs, preserving contacts and packed draws',()=>{
 const f=terrainStorage(),{mesh,g,gpu}=f,other=storage()
 const contacts=new Faces(g),live=new Map([['key',contacts]]),staged=new Map(live)
 contacts.retireWithGeometry(live,'key')
 contacts.retireWithGeometry(staged,'key')
 let retired=0
 g.addEventListener('dispose',()=>retired++)
 const raw=g.index.array,original=raw.slice(),revision=sourceVersion(g.index)
 const view=x=>{
  const c=new T.OrthographicCamera(-8,8,80,-80,.1,200)
  c.up.set(0,0,-1)
  c.position.set(x,70,384)
  c.lookAt(x,-1,384)
  return c
 }
 const left=view(-75),right=view(75),depth=new T.MeshDepthMaterial()
 const a=other.draw(mesh,left),b=gpu.draw(mesh,right,depth)
 assert(a.length&&b.length&&b.length<raw.length)
 assert.notDeepEqual(a,b)
 assert.deepEqual(gpu.draw(mesh,left),a)
 assert(g.index.version>0)
 f.render()
 assert.deepEqual(gpu.sizes(),[0,0,0])
 assert.deepEqual(other.sizes(),[1,5,1])
 assert.equal(retired,0)
 for(const map of [live,staged])assert.equal(map.get('key'),contacts)
 // The cropped actor pass may visit a terrain mesh in projectObject
 // and then remove it from the opaque list before binding the index.
 g.attributes.surface.setX(0,3)
 g.attributes.surface.needsUpdate=true
 gpu.draw(mesh,left,null)
 assert.deepEqual(gpu.sizes(),[1,4,0])
 assert.deepEqual(gpu.draw(mesh,right,depth),b)
 assert.deepEqual(gpu.draw(mesh,left),a)
 assert.deepEqual(other.draw(mesh,left),a)
 f.render()
 assert.equal(f.drawn.at(-1),f.uploaded[1])
 const allocated=gpu.created()
 for(let i=0;i<12;i++){
  f.render()
  assert.deepEqual(gpu.draw(mesh,right,depth),b)
  assert.deepEqual(gpu.draw(mesh,left),a)
  assert.deepEqual(gpu.sizes(),[1,5,2])
  assert.equal(gpu.created(),allocated)
 }
 assert.equal(g.index.array,raw)
 assert.deepEqual(raw,original)
 assert.equal(sourceVersion(g.index),revision)
 assert.equal(retired,0)
 g.dispose()
 assert.equal(retired,1)
 assert.deepEqual(gpu.sizes(),[0,0,0])
 assert.deepEqual(other.sizes(),[0,0,0])
 assert.equal(staged.size+live.size,0)
 f.masks.dispose()
})

test('an attribute or index shared with another terrain mesh keeps its bindings',()=>{
 for(const name of ['index','position','uv','surface','normal']){
  const f=terrainStorage(),h=new T.BufferGeometry()
  if(name==='index')h.setIndex(f.g.index)
  else h.setAttribute(name,f.g.attributes[name])
  const alias=new T.Mesh(h,f.mesh.material)
  f.mesh.parent.add(name==='uv'?new T.Group().add(alias):alias)
  f.render()
  assert.deepEqual(f.gpu.sizes(),[1,5,2])
  f.g.dispose()
  assert.deepEqual(f.gpu.sizes(),[0,0,0])
  f.masks.dispose()
 }
})

test('a restored context can retire the new upload without invoking a stale renderer or user callback',()=>{
 const f=terrainStorage(),{g}=f
 let disposed=0
 g.addEventListener('dispose',()=>disposed++)
 const old=[]
 let gpu=f.gpu
 for(let i=0;i<4;i++){
  f.render()
  assert.deepEqual(gpu.sizes(),[0,0,0])
  f.render()
  assert.deepEqual(gpu.sizes(),[1,5,1])
  f.gl.lost=true
  f.renderer.domElement.dispatchEvent(new Event('webglcontextlost'))
  f.queries.clear()
  f.renderer.properties.dispose()
  old.push(gpu)
  gpu=f.replace()
  f.gl.lost=false
  f.renderer.domElement.dispatchEvent(new Event('webglcontextrestored'))
 }
 f.render()
 assert.deepEqual(gpu.sizes(),[0,0,0])
 assert.equal(disposed,0)
 for(const state of old)assert.deepEqual(state.sizes(),[1,5,1])
 g.dispose()
 for(const state of old)assert.deepEqual(state.sizes(),[0,0,0])
 assert.equal(disposed,1)
 f.masks.dispose()
})

test('departure keeps the vehicle backdrop without compacting the tiles under the flight',()=>{
 const f=setup()
 const departure=()=>f.masks.capture(f.eye,()=>f.sky.update(f.renderer,f.tile.mesh),false)
 departure()
 assert.equal(f.copies.length,0)
 assert.equal(f.drawn.length,6)
 assert(f.drawn.every(t=>t===f.image))
 assert.equal(f.queries.size,0)
 assert.deepEqual(f.released,[])
 f.render()
 assert.equal(f.copies.length,9)
 assert.equal(f.queries.size,1)
 departure()
 assert.equal(f.queries.size,0)
 assert(f.drawn.slice(12).every(t=>t===f.uploaded[1]))
 assert.equal(f.uniform.value,f.image)
 assert.equal(f.copies.length,9)
 f.masks.dispose()
})
