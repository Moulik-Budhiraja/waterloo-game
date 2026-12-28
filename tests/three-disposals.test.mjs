import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {contextDisposals,linkVisible,restoreDisposals} from '../tools/three-disposals.mjs'
import {build} from 'esbuild'

const entry=import.meta.resolve('three')
const source=readFileSync(new URL(entry),'utf8')
const result=await build({entryPoints:['three'],plugins:[contextDisposals()],bundle:true,
  minify:true,target:['es2022','safari16'],format:'esm',write:false})
const hook=registerHooks({load(url,context,next){
  if(url===entry)return {format:'module',shortCircuit:true,source:result.outputFiles[0].text}
  return next(url,context)
}})
const T=await import(entry).finally(()=>hook.deregister())

// Let the installed renderer create, share and free the actual resources.
// The GL double treats every deletion against the wrong context as an error.
function device(parallel=false,events=[]){
  const canvas=Object.assign(new EventTarget(),{width:10,height:10,style:{}})
  let epoch=0,lost=false,token=0
  const deletes=[]
  const gl=new Proxy({
    canvas,getExtension:name=>name==='EXT_color_buffer_float'||parallel&&name==='KHR_parallel_shader_compile'?{}:null,isContextLost:()=>lost,getContextAttributes:()=>({alpha:true}),
    getParameter(k){
      if(k===gl.VERSION)return 'WebGL 2.0'
      if(k===gl.VIEWPORT||k===gl.SCISSOR_BOX)return [0,0,10,10]
      if(k===gl.MAX_TEXTURE_SIZE)return 4096
      return 16
    },
    getShaderPrecisionFormat:()=>({precision:23}),
    getProgramParameter(p,k){return k===gl.LINK_STATUS},
    getShaderParameter(){return true},getShaderInfoLog:()=>'',getProgramInfoLog(){events.push('q');return ''},linkProgram(){events.push('l')},
    getUniformLocation:()=>null,getAttribLocation:()=>-1,getUniformBlockIndex:()=>0,
    getActiveUniforms:()=>[],getActiveUniformBlockParameter:()=>[],
  },{get(obj,k){
    if(k in obj)return obj[k]
    if(typeof k!=='string')return
    if(/^[A-Z0-9_]+$/.test(k))return obj[k]=++token
    if(k.startsWith('create'))return obj[k]=()=>{
      const handle={type:k.slice(6),epoch,dead:false}
      return handle
    }
    if(k.startsWith('delete'))return obj[k]=handle=>{
      if(handle===null)return
      assert(handle,'missing handle for '+k)
      assert.equal(handle.type,k.slice(6))
      assert.equal(lost,false,'delete on lost context')
      assert.equal(handle.epoch,epoch,'stale '+handle.type)
      assert(!handle.dead,'duplicate '+handle.type)
      handle.dead=true;deletes.push(handle.type)
    }
    return obj[k]=()=>{}
  }})
  const previous=globalThis.self
  globalThis.self={cancelAnimationFrame(){}}
  let renderer
  try{renderer=new T.WebGLRenderer({canvas,context:gl})}finally{
    if(previous===undefined)delete globalThis.self
    else globalThis.self=previous
  }
  return {renderer,deletes,
    lose(){lost=true;assert.equal(canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true})),false)},
    restore(){epoch++;lost=false;canvas.dispatchEvent(new Event('webglcontextrestored'))}
  }
}
function sceneAssets(){
  const g=new T.BoxGeometry(),scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const image=new T.DataTexture(new Uint8Array([1,2,3,4]),1,1)
  image.needsUpdate=true
  const mat=new T.MeshBasicMaterial({map:image,alphaTest:.2})
  const mesh=new T.InstancedMesh(g,mat,3)
  camera.position.z=4;scene.add(mesh)
  const morph=g.clone()
  morph.morphAttributes.position=[morph.attributes.position.clone()]
  scene.add(new T.Mesh(morph,mat))
  const depth=new T.DepthTexture(8,8)
  const target=new T.WebGLRenderTarget(8,8,{depthTexture:depth,samples:2})
  const cube=new T.WebGLCubeRenderTarget(8)
  const items={g,mesh,mat,morph,image,depth,target,cube}
  const counts={}
  for(const [key,item] of Object.entries(items)){
    counts[key]=0
    item.addEventListener('dispose',()=>counts[key]++)
  }
  return {items,counts,scene,camera,
    upload(r){
      r.initTexture(image)
      r.setRenderTarget(target)
      r.setRenderTarget(cube)
      r.setRenderTarget(null)
      r.render(scene,camera)
    },
    snapshot(){return Object.values(items).map(o=>o._listeners.dispose.slice())},
    dispose(){
      for(const o of [mesh,g,mat,morph,image,target,cube])o.dispose()
    }
  }
}
test('resource callbacks follow two restorations and dispose only the live upload',()=>{
  const d=device(),live=sceneAssets(),unused=sceneAssets(),lost=sceneAssets()
  const r=d.renderer
  live.upload(r);unused.upload(r);lost.upload(r)
  const original=live.snapshot()
  assert(original.every(group=>group.length>=2))
  for(let i=0;i<2;i++){
    d.lose()
    if(!i){
      const count=d.deletes.length
      lost.dispose()
      assert.equal(d.deletes.length,count)
      assert.equal(lost.counts.g,1)
    }
    d.restore()
    live.upload(r)
    if(i===0)lost.upload(r)
    assert.deepEqual(live.snapshot(),original)
  }
  const count=d.deletes.length,memory={...r.info.memory}
  lost.dispose()
  assert.equal(lost.counts.g,2)
  assert.equal(lost.counts.depth,0)
  unused.dispose()
  assert.equal(d.deletes.length,count)
  assert.deepEqual(r.info.memory,memory)
  assert.equal(unused.counts.depth,0)
  assert.equal(unused.counts.g,1)
  live.dispose()
  assert.deepEqual(new Set(Object.values(live.counts)),new Set([1]))
  for(const type of ['Buffer','VertexArray','Texture','Framebuffer','Renderbuffer','Program'])assert(d.deletes.slice(count).includes(type),type)
  assert.equal(r.info.memory.geometries,0)
  assert.equal(r.info.memory.textures,0)
  for(const listeners of live.snapshot())assert.equal(listeners.length,1)
  r.dispose()
})

test('adapter rejects an unexpected dependency change',()=>{
  assert.throws(()=>restoreDisposals(source.replace('function WebGLGeometries(', 'function Renamed(')),/disposal adapter/)
})

test('a second renderer still owns its copy after the first loses context',()=>{
  const a=device(),b=device(),shared=sceneAssets()
  shared.upload(a.renderer)
  shared.upload(b.renderer)
  a.lose();a.restore()
  const old=a.deletes.length
  shared.dispose()
  assert.equal(a.deletes.length,old)
  assert.equal(a.renderer.info.memory.textures,0)
  assert.equal(a.renderer.info.memory.geometries,0)
  assert.equal(b.renderer.info.memory.textures,0)
  assert.equal(b.renderer.info.memory.geometries,0)
  assert.equal(shared.counts.g,1)
  assert.equal(shared.counts.depth,1)
  a.renderer.dispose();b.renderer.dispose()
})

test('replacing and sharing a depth attachment preserves the live targets',()=>{
  const d=device(),r=d.renderer
  const shared=new T.DepthTexture(16,16)
  const a=new T.WebGLRenderTarget(16,16,{depthTexture:shared})
  const b=new T.WebGLRenderTarget(16,16,{depthTexture:shared})
  const upload=()=>{r.setRenderTarget(a);r.setRenderTarget(b);r.setRenderTarget(null)}
  upload()
  d.lose();d.restore();upload()
  d.lose();d.restore();upload()
  const replacement=new T.DepthTexture(16,16)
  a.depthTexture=replacement
  upload()
  const props=o=>r.properties.get(o)
  assert.equal(props(a).__boundDepthTexture,replacement)
  assert.equal(props(b).__boundDepthTexture,shared)
  shared.dispose()
  assert.equal(props(a).__boundDepthTexture,replacement)
  assert.equal(props(b).__boundDepthTexture,undefined)
  upload()
  assert.equal(props(b).__boundDepthTexture,shared)
  a.dispose();b.dispose()
  assert.deepEqual(r.info.memory,{geometries:0,textures:0})
  r.dispose()
})

test('stale geometry cannot free a buffer shared with a new geometry',()=>{
  const d=device(),r=d.renderer,old=sceneAssets()
  old.upload(r)
  const fresh=sceneAssets()
  fresh.items.g.setAttribute('position',old.items.g.attributes.position)
  fresh.items.mesh.instanceMatrix=old.items.mesh.instanceMatrix
  d.lose();d.restore()
  fresh.upload(r)
  const before=d.deletes.length
  old.dispose()
  assert.equal(d.deletes.length,before)
  fresh.dispose()
  assert.deepEqual(r.info.memory,{geometries:0,textures:0})
  r.dispose()
})

test('retired managers become collectible even when resources live on',{skip:!globalThis.gc},async()=>{
  const d=device(),scene=sceneAssets(),r=d.renderer,refs=[]
  for(let i=0;i<2;i++){
    scene.upload(r)
    for(const name of ['extensions','properties','renderLists','shadowMap','state','info']){
      refs.push([name,new WeakRef(r[name])])
    }
    d.lose();d.restore()
  }
  for(let i=0;i<5;i++){
    await new Promise(resolve=>setImmediate(resolve))
    globalThis.gc()
  }
  assert.deepEqual(refs.filter(([,ref])=>ref.deref()).map(([name])=>name),[])
  scene.upload(r)
  scene.dispose()
  r.dispose()
})

test('shadow materials and uniform groups release just the restored resources',()=>{
  const d=device(),r=d.renderer,a=sceneAssets()
  const light=new T.DirectionalLight(0xffffff,1)
  light.position.set(1,2,3)
  light.castShadow=true
  a.items.mesh.castShadow=true
  a.scene.add(light)
  r.shadowMap.enabled=true
  function shaderGroup(){
    const group=new T.UniformsGroup().add(new T.Uniform(1.5))
    const material=new T.ShaderMaterial({uniformsGroups:[group]})
    const mesh=new T.Mesh(a.items.g,material)
    a.scene.add(mesh)
    return {group,material,mesh}
  }
  const live=shaderGroup(),stale=shaderGroup()
  a.upload(r)
  assert.equal(live.group._listeners.dispose.length,1)
  const original=a.snapshot()
  assert(a.items.mat._listeners.dispose.length>=3)
  a.scene.remove(stale.mesh)
  for(let i=0;i<2;i++){
    d.lose();d.restore()
    a.upload(r)
    assert.equal(live.group._listeners.dispose.length,1)
    assert.deepEqual(a.snapshot(),original)
  }
  const before=d.deletes.length
  stale.group.dispose();stale.material.dispose()
  assert.equal(d.deletes.length,before)
  live.group.dispose()
  assert.deepEqual(d.deletes.slice(before),['Buffer'])
  live.material.dispose()
  light.shadow.dispose()
  a.dispose()
  assert.deepEqual(r.info.memory,{geometries:0,textures:0})
  r.dispose()
})

test('environment map conversions have one listener per manager after recovery',()=>{
  const d=device(),r=d.renderer,a=sceneAssets()
  const sky=new T.DataTexture(new Uint8Array(64*32*4),64,32)
  sky.mapping=T.EquirectangularReflectionMapping
  sky.needsUpdate=true
  const physical=new T.MeshStandardMaterial({envMap:sky})
  a.scene.add(new T.Mesh(a.items.g,physical))
  a.scene.background=sky
  a.upload(r)
  const listeners=sky._listeners.dispose.slice()
  assert(listeners.length>=2)
  for(let i=0;i<2;i++){
    d.lose();d.restore()
    a.upload(r)
    assert.deepEqual(sky._listeners.dispose,listeners)
  }
  const before=d.deletes.length
  sky.dispose()
  assert.equal(sky._listeners.dispose.length,0)
  assert(d.deletes.slice(before).includes('Framebuffer'))
  physical.dispose()
  a.dispose()
  r.dispose()
})

test('only the visible city programs link in advance on supporting drivers, also after restore',()=>{
  for(const parallel of [true,false]){
    const events=[],d=device(parallel,events),r=d.renderer
    const camera=new T.PerspectiveCamera(),scene=new T.Scene(),g=new T.BoxGeometry()
    camera.position.z=4
    function finish(cityFinish){
      const m=new T.MeshLambertMaterial()
      m.cityFinish=cityFinish
      m.customProgramCacheKey=()=>cityFinish
      return m
    }
    const built=finish('built'),ground=finish('fields'),hidden=finish('hidden')
    hidden.onBeforeCompile=()=>assert.fail('invisible program')
    const one=new T.Mesh(g,built),two=new T.InstancedMesh(g,built,1)
    const field=new T.Mesh(g,ground),second=new T.Mesh(g,ground)
    const offscreen=new T.Mesh(g,hidden),otherLayer=new T.Mesh(g,hidden)
    offscreen.position.x=1e4
    otherLayer.layers.set(2)
    scene.add(one,two,field,second,offscreen,otherLayer)
    const draws=[]
    for(const mesh of scene.children)mesh.onBeforeRender=()=>draws.push(mesh)
    for(let epoch=0;epoch<2;epoch++){
      if(epoch){d.lose();d.restore()}
      events.length=draws.length=0
      r.render(new T.Scene(),camera)
      r.render(scene,camera)
      assert.equal(events.join(''),parallel?'lllqqq':'lqlqlq')
      assert.equal(r.info.programs.length,3)
      assert.deepEqual(draws,[one,two,field,second])
      events.length=0
      r.render(scene,camera)
      assert.deepEqual(events,[])
      assert.equal(draws.length,8)
    }
    two.dispose();g.dispose()
    for(const m of [built,ground,hidden])m.dispose()
    r.dispose()
  }
  assert.throws(()=>linkVisible(''),/visible program adapter/)
  assert.throws(()=>linkVisible(source+source),/visible program adapter/)
})
