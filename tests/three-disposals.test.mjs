import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {contextDisposals,instanceBindings,fixturePrograms,packedUniforms,restoreDisposals} from '../tools/three-disposals.mjs'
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
const {surfaces}=await import('../src/things/sky-and-atmosphere/surface.ts')
const {aerosol,unit}=await import('../src/things/sky-and-atmosphere/optics.ts')
const {diffuseTable}=await import('../src/things/sky-and-atmosphere/diffuse.ts')

// Let the installed renderer create, share and free the actual resources.
// The GL double treats every deletion against the wrong context as an error.
function device(parallel=false,events=[]){
  const canvas=Object.assign(new EventTarget(),{width:10,height:10,style:{}})
  let epoch=0,lost=false,token=0
  const deletes=[],blocks=[]
  const gl=new Proxy({
    bufferData(target,data){if(target===gl.UNIFORM_BUFFER)blocks.push(data)},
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
  return {renderer,deletes,blocks,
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
  assert.throws(()=>instanceBindings(source.replace('function WebGLObjects(', 'function Renamed(')),/instance bindings/)
  assert.throws(()=>fixturePrograms(source.replace('materialProperties.instancing = parameters.instancing;', '')),/fixture adapter/)
  assert.throws(()=>restoreDisposals(source.replace('function WebGLGeometries(', 'function Renamed(')),/disposal adapter/)
  assert.throws(()=>packedUniforms(source.replace('gl.bufferData( gl.UNIFORM_BUFFER, size','gl.bufferData( gl.UNIFORM_BUFFER, bytes')),/block adapter/)
})

test('transparent panes share one link while keeping side order, uniforms and ownership',()=>{
  const events=[],d=device(false,events),r=d.renderer,gl=r.getContext()
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),g=new T.PlaneGeometry()
  const m=new T.MeshPhongMaterial({transparent:true,side:T.DoubleSide,opacity:.4})
  const mesh=new T.Mesh(g,m),sides=[],sources=[],draws=[]
  scene.add(mesh);camera.position.z=4
  let flip,alpha
  gl.getProgramParameter=(p,k)=>k===gl.LINK_STATUS?true:k===gl.ACTIVE_UNIFORMS?2:0
  gl.getActiveUniform=(p,i)=>i?{name:'opacity',type:0x1406,size:1}:{name:'cityBackFace',type:0x8b56,size:1}
  gl.getUniformLocation=(p,k)=>k
  gl.uniform1i=(k,v)=>{if(k==='cityBackFace')flip=v}
  gl.uniform1f=(k,v)=>{if(k==='opacity')alpha=v}
  gl.shaderSource=(shader,src)=>sources.push(src)
  gl.drawElements=()=>{
    draws.push([m.side,flip,alpha])
    if(m.side===T.BackSide)m.opacity=.6
  }
  m.onBeforeCompile=p=>sides.push(p.flipSided)
  for(let round=0;round<2;round++){
    if(round){d.lose();d.restore()}
    events.length=sources.length=draws.length=sides.length=0
    const version=m.version
    for(let i=0;i<2;i++){m.opacity=.4;r.render(scene,camera)}
    assert.deepEqual(sides,[true,false])
    assert.deepEqual(draws,[[T.BackSide,true,.4],[T.FrontSide,false,.6],[T.BackSide,true,.4],[T.FrontSide,false,.6]])
    assert.equal(m.side,T.DoubleSide)
    assert.equal(m.version,version+4)
    assert.equal(events.filter(e=>e==='l').length,1)
    assert.equal(r.properties.get(m).programs.size,2)
    assert.equal(r.info.programs.length,1)
    assert.equal(r.info.programs[0].usedTimes,2)
    assert.match(sources[0],/if \( cityBackFace \) \{\s*transformedNormal = - transformedNormal;/)
    assert.match(sources[0],/if \( cityBackFace \) \{\s*transformedTangent = - transformedTangent;/)
  }
  m.dispose()
  assert.equal(r.info.programs.length,0)
  assert.equal(d.deletes.filter(k=>k==='Program').length,1)
  g.dispose();r.dispose()
})

test('panes with different compiler outputs or object-space normal maps stay separate',()=>{
  const d=device(),r=d.renderer,scene=new T.Scene(),camera=new T.PerspectiveCamera(),g=new T.PlaneGeometry()
  camera.position.z=4
  const texture=new T.Texture()
  for(const configure of [
    m=>m.onBeforeCompile=p=>{p.vertexShader='// '+m.side+'\n'+p.vertexShader},
    m=>m.onBeforeCompile=p=>{p.fragmentShader='// '+m.side+'\n'+p.fragmentShader},
    m=>m.onBeforeCompile=p=>{p.fragmentShader='#ifdef FLIP_SIDED\n#define OWNER_FLIP\n#endif\n'+p.fragmentShader},
    m=>m.onBeforeCompile=p=>{p.flipSided=!p.flipSided},
    m=>m.onBeforeCompile=p=>{p.uniforms.cityBackFace={value:false}},
    m=>{m.normalMap=texture;m.normalMapType=T.ObjectSpaceNormalMap}
  ]){
    const m=new T.MeshStandardMaterial({transparent:true,side:T.DoubleSide})
    configure(m)
    scene.clear().add(new T.Mesh(g,m))
    r.render(scene,camera)
    assert.equal(r.info.programs.length,2)
    m.dispose()
    assert.equal(r.info.programs.length,0)
  }
  texture.dispose();g.dispose();r.dispose()
})

test('one material can switch programs across instanced batches and after context restoration',()=>{
  const d=device(),r=d.renderer,camera=new T.PerspectiveCamera(),scene=new T.Scene()
  const g=new T.BoxGeometry(),m=new T.MeshLambertMaterial(),batch=new T.InstancedMesh(g,m,1)
  const wall=new T.Mesh(g,m)
  batch.frustumCulled=wall.frustumCulled=false
  camera.position.z=5
  const compiled=[]
  m.fixturesOnly=o=>o.userData.small
  m.customProgramCacheKey=()=>'walls-air-lit'
  m.onBeforeCompile=s=>compiled.push(s.fixturesOnly)
  const draw=o=>{
    scene.clear().add(o)
    r.render(scene,camera)
    return r.properties.get(m).currentProgram
  }
  for(let round=0;round<2;round++){
    if(round){d.lose();d.restore()}
    compiled.length=0
    scene.clear().add(batch)
    batch.userData.small=true
    r.compile(scene,camera)
    const small=draw(batch)
    assert.ok(small.cacheKey.endsWith(',fixtures,walls-air-lit'))
    batch.userData.small=false
    const full=draw(batch)
    assert.notEqual(full,small)
    batch.userData.small=true
    assert.equal(draw(batch),small)
    wall.userData.small=true
    const plain=draw(wall)
    assert.notEqual(plain,full)
    assert.notEqual(plain,small)
    assert.equal(draw(batch),small)
    assert.deepEqual(compiled,[true,false,false])
  }
  batch.dispose();m.dispose();g.dispose();r.dispose()
})

async function materialScene(t,options={}){
  const {Graphics}=await import('../src/graphics.ts')
  const lib=await import('../src/things/material-library/index.ts')
  const events=[],d=device(false,events),r=d.renderer,scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const gfx=new Graphics(),stage=gfx.surfaceStage
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync(new URL('../public'+path,import.meta.url))))
  r.initTexture=()=>{}
  r.getContext().shaderSource=(shader,src)=>{
    shader.samplesBase=src.includes('textureGrad(mlBase,')
    shader.source=src
  }
  const materials=lib.openMaterials(r,{first:4,decoded:true,...options})
  const cleanup=[]
  t.after(()=>{
    for(const release of cleanup.reverse())release()
    stage.release();materials.release();r.dispose()
  })
  materials.subscribe(s=>{if(s.event==='materialsReady')gfx.finishes.update(materials)})
  r.domElement.addEventListener('webglcontextlost',()=>gfx.finishes.update())
  assert.equal((await materials.ready).event,'materialsReady')
  stage.set({report:assert.fail,air:gfx.air})
  return {lib,materials,scene,gfx,r,cleanup,events,
    reset(){d.lose();d.restore();assert.equal(materials.pack,undefined)},
    compile(){stage.discover(scene);r.compile(scene,camera)}
  }
}

test('sipping coffee during a texture reload keeps the serving, food feature and its dependents live',async t=>{
  const {lib,materials,scene,gfx,r,cleanup,reset,compile}=await materialScene(t)
  const {createCanvas,Path2D}=await import('@napi-rs/canvas')
  globalThis.Path2D=Path2D
  globalThis.document={createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}}
  cleanup.push(()=>{delete globalThis.document;delete globalThis.Path2D})
  const {default:food}=await import('../src/things/food-and-drink-items/thing.ts')
  const {createHost}=await import('../src/things/feature-modules/index.ts')
  const {bindCity}=await import('../src/things/inventory-and-ownership/city.ts')
  const {createInventory}=await import('../src/things/inventory-and-ownership/index.ts')
  const inventory=createInventory(),data={keys:[],taken:[],cash:45}
  const state={data,save(){return this.property.save(()=>true)}}
  bindCity(state,inventory,()=>780,n=>'resident/'+n).handling.fit=()=>true
  const held=new T.Mesh(),life={returns:{},hands:{held,models:new Map([['coffee',held]])},started:0}
  scene.add(held)
  const city={state,life,drive:{},meals:new Map()},player={x:0,y:0,z:0,elapsed:.4,grounded:true}
  const trace=[],services={
    'material-library':{open:()=>lib.openMaterials(r)},'inventory-and-ownership':inventory,
    'game-clock':{now:()=>({instant:1000})},'save-state':{snapshot:()=>({status:'durable'})},
    'interaction-arbitration':{register:()=>()=>{}},'resident-model':{resolve(){}},'held-props-and-grips':{}
  }
  const loaded=Promise.withResolvers()
  let service,updates=0
  const observer={id:'watch-coffee',requires:[food.id],setup(ctx){
    service=ctx.get(food.id)
    ctx.onCleanup(service.subscribe({},e=>{
      if(e.event==='ready')loaded.resolve()
      if(e.event==='retry')loaded.reject(Error(e.reason))
    }))
    return {update(){updates++}}
  }}
  const host=createHost([...Object.entries(services).map(([id,service])=>({id,setup:()=>({service})})),food,observer],
    {clock:{current(){}},scene,gfx,player,city,avatar:{},physics:{blocked:()=>false},rooms:{rendered:new Set(),live:new Map()},controls:{}},
    {read(){},write(){}},e=>trace.push(e))
  cleanup.push(()=>host.stop())
  await host.start()
  const item={type:'coffee',left:3,stolen:false}
  assert(state.food.order(item,3,()=>{
    data.item=item;life.product=item.type;life.portions=item.left;data.cash-=3;state.save();return true
  },true))
  const tick=()=>host.update({dt:.016,elapsed:player.elapsed,local:{}})
  tick();await loaded.promise;tick();compile()
  const id=data.property.food,cup=service.current(id).value.root
  assert.equal(cup.parent,held)
  const sip=state.food.gesture()
  reset()
  life.motion='eat'
  tick()
  assert.deepEqual(trace.filter(e=>e.error),[])
  assert.equal(updates,3)
  compile()
  player.elapsed=1.5
  assert(sip.commit())
  tick()
  assert.equal(item.left,2)
  assert.equal((await materials.ready).event,'materialsReady')
  compile()
  assert.equal(service.current(id).value.root,cup)
  assert.equal(cup.parent,held)
  for(const mesh of cup.children){
    const {uniforms}=r.properties.get(mesh.material)
    assert.equal(uniforms.mlRecipe.value[3],.12)
    assert.equal(uniforms.mlBase.value,materials.pack.arrays[0])
  }
  reset()
  life.hands.held=undefined
  tick()
  assert.equal(cup.parent,null)
  assert.equal((await materials.ready).event,'materialsReady')
  tick()
  assert.equal(service.current(id),undefined)
  assert.equal(updates,6)
  assert.deepEqual(trace.filter(e=>e.error||e.phase==='cleanup'),[])
})

test('new and existing bindings merge edits across an interrupted reload and forget released edits',async t=>{
  const {lib,materials,scene,r,cleanup,reset,compile}=await materialScene(t)
  const descriptor={owner:'room',part:'leg',family:'wood',seed:1}
  function add(){
    const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
    scene.add(mesh)
    const binding=lib.bind(mesh,descriptor,materials)
    cleanup.push(()=>{binding.release();mesh.material.dispose();mesh.geometry.dispose()})
    return {mesh,binding}
  }
  const a=add(),gone=add()
  compile();reset()
  const interrupted=materials.ready
  a.binding.update({seed:2,wear:'worn'})
  gone.binding.update({opacity:.3})
  gone.binding.release()
  assert.throws(()=>gone.binding.update({}),/Released binding/)
  const b=add()
  b.binding.update({seed:8})
  compile()
  assert.equal(r.properties.get(a.mesh.material).uniforms.mlSeed.value,1)
  assert.equal(r.properties.get(b.mesh.material).uniforms.mlBase,undefined)
  reset()
  a.binding.update({seed:3})
  compile()
  const version=a.mesh.material.version
  a.binding.update({opacity:.6})
  assert.equal(a.mesh.material.opacity,1)
  assert.throws(()=>a.binding.update({seed:-1}),/Invalid surface/)
  const closed=lib.openMaterials(r)
  closed.release()
  assert.throws(()=>lib.bind(gone.mesh,descriptor,closed),/Released/)
  assert.equal((await interrupted).event,'materialsFailed')
  assert.equal((await materials.ready).event,'materialsReady')
  assert.ok(a.mesh.material.version>version)
  compile()
  for(const [{mesh},seed] of [[a,3],[b,8]]){
    const {uniforms:u}=r.properties.get(mesh.material)
    assert.equal(u.mlSeed.value,seed)
    assert.equal(u.mlBase.value,materials.pack.arrays[0])
    assert.equal(u.mlDetail.value,materials.pack.arrays[1])
  }
  assert.equal(r.properties.get(a.mesh.material).uniforms.mlRecipe.value[3],.36)
  assert.equal(a.mesh.material.opacity,.6)
  assert.equal(gone.mesh.material.opacity,1)
  assert.equal(lib.surfaceAt({object:gone.mesh}).owner,null)
})

test('wrapped assets switch programs only for texture loss and recovery, twice',async t=>{
  const {lib,materials,scene,gfx,r,cleanup,events,reset,compile}=await materialScene(t)
  const {readAsset,loadLevel}=await import('../src/things/asset-pipeline/index.ts')
  const api=await import('../src/things/furniture-asset-contract/index.ts')
  const signal=new AbortController().signal,open=()=>lib.openMaterials(r)
  const library={...lib,open}
  async function level(asset,variant){
    const loaded=await loadLevel(asset,variant,0,signal)
    cleanup.push(loaded.release)
    return loaded
  }
  async function manifest(name){
    return readAsset(await (await fetch('/assets/things/'+name+'/manifest.json')).json())
  }
  const objects=new Map()
  function add(name,mesh){
    let root=mesh
    while(root.parent)root=root.parent
    scene.add(root)
    objects.set(name,mesh.material)
  }

  const {stock}=await import('../src/things/soft-furnishings/catalogue.ts')
  const {decorate}=await import('../src/things/soft-furnishings/weave.ts')
  const def=stock(api,'rug-1168'),rug=await level(def.asset,'stock')
  const cloth=rug.parts.get('cloth'),weave=decorate(cloth,materials,'rug',0,def.data.size,20,[0,0],'used')
  cleanup.push(weave.release)
  add('rug',cloth)

  const {accepted}=await import('../src/things/toys-and-kids-items/index.ts')
  const {finish}=await import('../src/things/toys-and-kids-items/render.ts')
  const block=accepted(await manifest('toys-and-kids-items/block-0'))
  const toy=finish(await level(block.asset,'base'),block,materials,0)
  cleanup.push(toy.release)
  add('block',toy.group.children[0])

  const {prepare,graphics}=await import('../src/things/exterior-door-family/graphics.ts')
  const {select,fit}=await import('../src/things/exterior-door-family/fit.ts')
  const {Mechanism}=await import('../src/things/exterior-door-family/mechanism.ts')
  const cut={city:'Waterloo',building:'1',unit:'1',level:0,opening:'front',frame:{x:0,y:0,z:0,yaw:0},
    route:'street',floor:'floor',source:'local',confidence:'high',ready:true,width:.9204,height:2.044,
    trim:.08,recess:.12,role:'front',stock:'wood',storm:false}
  const kit=await prepare({get:()=>library},select(cut),signal,false)
  const bank=new Mechanism(fit(cut,kit.catalogue),1),door=graphics(bank,kit)
  cleanup.push(kit.release,()=>bank.dispose(),door.dispose)
  scene.add(door.parent)
  assert.equal(door.parent.children.length,4)
  for(const mesh of door.parent.children)objects.set(mesh.name,mesh.material)

  const {assemble}=await import('../src/things/tables-and-chairs-home/render.ts')
  const {layout}=await import('../src/things/tables-and-chairs-home/layout.ts')
  const table=await assemble(layout({single:'wood-1200'}),{},api,library,signal)
  cleanup.push(table.dispose)
  add('table',table.root.children[0])

  const {windows}=await import('../src/things/soft-furnishings/window-view.ts')
  const {room}=await import('../tools/things/furniture-asset-contract/fixture.mjs')
  const ceiling=room(),coverings=windows(api,open,signal)
  cleanup.push(coverings.clear)
  ceiling.required=[];ceiling.support.id='ceiling';ceiling.support.gap=()=>0
  for(const kind of ['lined','lace']){
    const view=await coverings.mount({id:kind,kind,room:ceiling,width:1200,height:1200,approved:()=>true},scene,0)
    objects.set(kind,view.field.material)
    objects.set(kind+' rail',view.rail.material)
  }
  const {defineFrame}=await import('../src/things/sofas-and-armchairs/index.ts')
  const {upholster}=await import('../src/things/sofas-and-armchairs/fabric.ts')
  const sofa=upholster(await level(defineFrame(api,'compact').asset,'home'),materials,{recipe:0,colour:0,wear:0})
  cleanup.push(sofa.release)
  add('sofa',sofa.mesh)

  const {load,batch}=await import('../src/things/weeds-and-volunteer-plants/art.ts')
  const art=await load(signal),key='dandelion-0'
  const plant=batch(key,art.parts.get(key),1,materials,library,()=>false,{value:false})
  cleanup.push(art.release,plant.dispose)
  add(key,plant.mesh)

  const {atlas,imprint}=await import('../src/things/room-plates/print.ts')
  const {table:inkTable,printFace}=await import('../src/things/room-plates/ink.ts')
  const text=await atlas(signal),ink=text.compose('DC','1925'),data=inkTable([{ink,icon:0}])
  cleanup.push(()=>{data.texture.dispose();text.texture.dispose()})
  for(const model of ['plate','strip']){
    const asset=await level(await manifest('room-plates/'+model),'printed')
    let insert
    asset.scene.traverse(o=>{if(o.material?.name==='insert')insert=o})
    cleanup.push(lib.bind(insert,{owner:model,part:'insert',family:'plastics'},materials).release)
    if(model==='plate')imprint(insert.material,text.texture,ink)
    else printFace(insert.material,model,text.texture,data,[])
    add(model,insert)
  }

  const keys=()=>Array.from(objects.values(),m=>m.customProgramCacheKey())
  function check(ready){
    compile()
    for(const [name,m] of objects){
      assert.equal(gfx.surfaceStage.role(m),'bound',name)
      const {currentProgram:p,uniforms:u}=r.properties.get(m)
      assert.equal(p.fragmentShader.samplesBase,ready,name)
      if(name==='block'){
        const source=p.fragmentShader.source
        // The weather pass reads the per-block recipe and seed after the
        // toy compiler has replaced their original uniform declarations.
        assert.ok(source.includes('#define mlSeed ((uint(kSeed.x)<<16u)|uint(kSeed.y))'))
        assert.ok(source.includes('#define mlRecipe kRecipe'))
        assert.ok(source.includes('swSeed=mlSeed;'))
      }
      assert.equal(u.mlBase?.value,materials.pack?.arrays[0],name)
      assert.equal(u.mlDetail?.value,materials.pack?.arrays[1],name)
    }
  }
  check(true)
  const original=keys()
  for(let cycle=0;cycle<2;cycle++){
    const links=events.filter(e=>e==='l').length
    for(let i=0;i<5;i++){
      weave.set(i)
      sofa.update({recipe:i,colour:i,wear:i})
      gfx.surfaceStage.uniforms.swNeeded.value=i%2
      check(true)
      assert.deepEqual(keys(),original)
    }
    assert.equal(events.filter(e=>e==='l').length,links)
    reset()
    const arriving=graphics(bank,kit)
    scene.add(arriving.parent)
    cleanup.push(arriving.dispose)
    check(false)
    const wood=arriving.parent.getObjectByName('exterior-door-family/wood').material
    assert.equal(gfx.surfaceStage.role(wood),'bound')
    const waiting=keys()
    assert.equal((await materials.ready).event,'materialsReady')
    assert.deepEqual([...objects.keys()].filter((_,i)=>waiting[i]===original[i]),[])
    check(true)
    assert.equal(r.properties.get(wood).uniforms.mlBase.value,materials.pack.arrays[0])
    assert.equal(wood.customProgramCacheKey(),objects.get('exterior-door-family/wood').customProgramCacheKey())
    arriving.dispose()
    assert.deepEqual(keys(),original)
  }
})

test('sign faces can still compile and change wear before the replacement textures arrive',async t=>{
  const {lib,materials,scene,r,cleanup,reset,compile}=await materialScene(t)
  const {loadLevel}=await import('../src/things/asset-pipeline/index.ts')
  const {manifest,readCatalogue,describeFace}=await import('../src/things/sign-face-generator/catalogue.ts')
  const {condition}=await import('../src/things/sign-face-generator/condition.ts')
  const {finish}=await import('../src/things/sign-face-generator/finish.ts')
  const signal=new AbortController().signal
  const stock=readCatalogue(await (await fetch('/assets/things/sign-face-generator/catalogue.json')).json())
  const face=describeFace(stock,'king',1)
  const asset=await loadLevel(await manifest(face,signal),face.entry.id,0,signal)
  cleanup.push(asset.release,lib.registerFinish('sign-sheet','plastics',{roughness:.33}))
  const panel=asset.parts.get('panel'),surface=wear=>condition(face,'king',{wear})
  const skin=finish(panel,face,'king','outdoor',surface('clean'),lib,materials,false,()=>({revision:0,spots:[]}),()=>({}),()=>({}))
  cleanup.push(skin.release)
  scene.add(asset.scene)
  compile();reset()
  skin.update(surface('worn'))
  compile()
  const props=r.properties.get(panel.material)
  assert.equal(props.currentProgram.fragmentShader.samplesBase,false)
  assert.ok(props.uniforms.sfMarks)
  assert.equal((await materials.ready).event,'materialsReady')
  compile()
  assert.equal(props.uniforms.mlBase.value,materials.pack.arrays[0])
  assert.equal(props.uniforms.mlRecipe.value[3],.36)
  assert.equal(props.uniforms.coreRecipe.value[3],.36)
})

test('individual and merged interior finishes retain their procedural patterns during recovery',async t=>{
  const {materials,scene,r,cleanup,reset,compile}=await materialScene(t)
  const {readAsset,loadLevel}=await import('../src/things/asset-pipeline/index.ts')
  const {planShell,fixture}=await import('../src/things/interior-shell-kit/plan.ts')
  const {fit}=await import('../src/things/interior-shell-kit/fit.ts')
  const {adopt}=await import('../src/things/interior-shell-kit/changes.ts')
  const {batch,acquire}=await import('../src/things/interior-shell-kit/finishes.ts')
  const bill=planShell(fixture()),state=adopt(bill)
  const manifest=await (await fetch('/assets/things/interior-shell-kit/'+bill.stock+'/manifest.json')).json()
  const rings=await loadLevel(readAsset(manifest),'cut',0,new AbortController().signal)
  cleanup.push(rings.release,acquire())
  const parts=fit(bill,rings.parts)
  for(const merged of [false,true])batch(bill,parts,materials,scene,cleanup,state,merged)
  const meshes=scene.children
  assert.ok(meshes.some(m=>m.name==='hardwood'))
  compile()
  assert.ok(meshes.some(m=>r.properties.get(m.material).uniforms.shellTable))
  reset()
  const existing=meshes.length
  batch(bill,parts,materials,scene,cleanup,state,true)
  compile()
  assert.ok(meshes.slice(existing).some(m=>r.properties.get(m.material).uniforms.shellTable))
  for(const mesh of meshes){
    const shader=r.properties.get(mesh.material).currentProgram.fragmentShader
    assert.equal(shader.samplesBase,false)
    if(shader.source.includes('mlNoise('))assert.ok(shader.source.includes('float mlNoise('),mesh.name)
  }
  assert.equal((await materials.ready).event,'materialsReady')
  compile()
  for(const mesh of meshes)assert.equal(r.properties.get(mesh.material).uniforms.mlBase.value,materials.pack.arrays[0])
})

test('a workbench preview opened mid-reload can change its finish and pick up the new arrays',async t=>{
  const {lib,materials,r,cleanup,reset}=await materialScene(t)
  const {createCanvas}=await import('@napi-rs/canvas')
  const {assets,load,stage}=await import('../src/things/crafting-interface/model.ts')
  const part=await load(assets().get('cutting-board'),new AbortController().signal)
  const board=part.model.getObjectByName('p0')
  globalThis.document={createElement:()=>Object.assign(createCanvas(1,1),{remove(){}})}
  cleanup.push(()=>{delete globalThis.document})
  reset()
  const display=stage(r,part)
  cleanup.push(display.dispose)
  assert.equal(lib.surfaceAt({object:board}).family,'wood')
  display.draw(0,0xadb9bd)
  assert.equal(r.properties.get(board.material).uniforms.mlBase,undefined)
  assert.equal((await materials.ready).event,'materialsReady')
  display.draw(0,0xadb9bd)
  assert.equal(lib.surfaceAt({object:board}).family,'metals')
  assert.equal(r.properties.get(board.material).uniforms.mlBase.value,materials.pack.arrays[0])
  display.draw(0,0xadb9bd)
  assert.equal(display.stats().frames,2)
})

test('a paused cutting-board preview refreshes once when textures arrive and never after dismissal',async t=>{
  let gate
  const {materials,r,cleanup,reset}=await materialScene(t,{afterColour:async()=>gate?.promise})
  const {createCanvas}=await import('@napi-rs/canvas')
  const {inspection}=await import('../src/things/crafting-interface/preview.ts')
  const {motion,setMotion}=await import('../src/motion.ts')
  const previous=motion(),{owners,listeners}=materials.stats()
  const render=t.mock.method(r,'render')
  let canvas,layouts=0,loaded
  const bounds=()=>{layouts++;return {width:320,top:0,bottom:320}}
  const mount={isConnected:true,setAttribute(){},replaceChildren(node){canvas=node},getBoundingClientRect:bounds,
    parentElement:{getBoundingClientRect:bounds,querySelector:()=>null}}
  globalThis.document={createElement:()=>Object.assign(createCanvas(1,1),{remove(){canvas=undefined}})}
  setMotion('on')
  const preview=inspection(r,en=>en,()=>loaded.reject(Error('Preview failed')),()=>loaded.resolve())
  cleanup.push(()=>{gate?.resolve();preview.reset();setMotion(previous);delete globalThis.document})
  for(const dismiss of [false,true]){
    gate=Promise.withResolvers()
    loaded=Promise.withResolvers()
    reset()
    preview.show('cutting-board')
    preview.preview('Cutting board')(mount)
    await loaded.promise
    const board=render.mock.calls.at(-1).arguments[0].getObjectByName('p0')
    assert.ok(canvas)
    assert.equal(r.properties.get(board.material).uniforms.mlBase,undefined)
    assert.equal(preview.qa.seekPreview().playing,false)
    assert.equal(preview.qa.seekPreview().frames,1)
    const draws=render.mock.callCount()
    if(dismiss)preview.reset()
    gate.resolve()
    assert.equal((await materials.ready).event,'materialsReady')
    preview.tick(1/60)
    if(!dismiss){
      assert.equal(preview.qa.seekPreview().frames,2)
      assert.equal(preview.qa.seekPreview().angle,0)
      assert.equal(r.properties.get(board.material).uniforms.mlBase.value,materials.pack.arrays[0])
    }
    const checks=layouts
    for(let i=0;i<300;i++)preview.tick(1/60)
    assert.equal(render.mock.callCount(),draws+Number(!dismiss))
    assert.equal(layouts,checks)
    preview.reset()
    assert.equal(canvas,undefined)
    assert.equal(materials.stats().owners,owners)
    assert.equal(materials.stats().listeners,listeners)
    assert.equal(r.properties.has(board.material),false)
  }
})

async function streetScene(t){
  const view=await materialScene(t),{scene,gfx,cleanup,r}=view
  const {Batch}=await import('../src/mesh.ts')
  const batch=new Batch()
  batch.box(0,0,-5,3,3,.2,0x996655,1)
  const wall=batch.mesh(gfx.material())
  scene.add(wall)
  cleanup.push(()=>{wall.geometry.dispose();wall.material.dispose()})
  const frames=[]
  wall.onAfterRender=()=>frames.push(r.properties.get(wall.material).currentProgram.fragmentShader.samplesBase)
  return {...view,frames}
}

test('the graphics settings picture replaces a fallback street once unless closed',async t=>{
  const {scene,gfx,cleanup,r,materials,reset,frames}=await streetScene(t)
  const {worldWindow}=await import('../src/things/settings-menu/display.ts')
  const camera=new T.PerspectiveCamera(),copies=[]
  const bounds=()=>({width:12,height:12,left:0,top:0})
  globalThis.devicePixelRatio=1
  globalThis.document={createElement:()=>({style:{},append(){},getBoundingClientRect:bounds,
    getContext:()=>({drawImage:()=>copies.push(frames.at(-1))})})}
  cleanup.push(()=>{delete globalThis.document;delete globalThis.devicePixelRatio})
  const canvas=Object.assign(r.domElement,{clientWidth:10,clientHeight:10})
  const picture=worldWindow({canvas,render:()=>r.render(scene,camera)},gfx.finishes)
  cleanup.push(picture.forget)
  reset()
  picture.draw()
  assert.deepEqual(copies,[false])
  assert.equal((await materials.ready).event,'materialsReady')
  await Promise.resolve()
  assert.deepEqual(copies,[false,true])
  reset()
  picture.draw()
  picture.forget()
  assert.equal((await materials.ready).event,'materialsReady')
  await Promise.resolve()
  assert.deepEqual(copies,[false,true,false])
})

test('a stationary reflection cube replaces the fallback street once with the clock paused',async t=>{
  const {scene,gfx,cleanup,r,materials,reset,frames}=await streetScene(t)
  const {Motors,motorModels}=await import('../src/motors.ts')
  const {reflectedPeople}=await import('../src/vehicle-reflections.ts')
  const motors=new Motors([],await motorModels(),true)
  cleanup.push(()=>motors.sky.renderTarget.dispose())
  const people=reflectedPeople(motors.sky,scene,[])
  const capture=t.mock.method(motors.sky,'update')
  const reflect=()=>motors.reflect(r,scene,gfx.air,undefined,people,gfx.finishes)
  reset()
  reflect()
  assert.deepEqual(frames,[false])
  assert.equal((await materials.ready).event,'materialsReady')
  for(let i=0;i<300;i++)reflect()
  assert.deepEqual(frames,[false,true])
  assert.equal(capture.mock.callCount(),2)
})

test('rebinding a cached program refreshes its uniforms without linking another program',async t=>{
  const {lib,materials,scene,r,cleanup,events,reset,compile}=await materialScene(t)
  const m=new T.MeshStandardMaterial(),mesh=new T.Mesh(new T.BoxGeometry(),m)
  scene.add(mesh)
  cleanup.push(()=>{m.dispose();mesh.geometry.dispose()})
  function bind(seed){
    const binding=lib.bind(mesh,{owner:'case',part:'top',family:'wood',seed},materials)
    cleanup.push(binding.release)
    return binding
  }
  function check(seed){
    compile()
    const {currentProgram:p,uniforms:u}=r.properties.get(m)
    assert.equal(u.mlSeed?.value,seed)
    assert.equal(u.mlBase?.value,materials.pack?.arrays[0])
    assert.equal(u.mlDetail?.value,materials.pack?.arrays[1])
    assert.equal(p.fragmentShader.samplesBase,!!materials.pack)
    return p
  }
  compile()
  let h=bind(10)
  const initial=check(10)
  h.update({seed:11});check(11)
  h.release();compile()
  mesh.scale.setScalar(2)
  h=bind(20)
  assert.equal(check(20),initial)
  assert.equal(r.properties.get(m).uniforms.mlScale.value.x,2)
  h.update({seed:21});check(21)
  reset()
  const fallback=check(21)
  h.release();h=bind(22)
  assert.equal(check(22),fallback)
  const version=m.version
  assert.equal((await materials.ready).event,'materialsReady')
  assert.ok(m.version>version)
  const restored=check(22)
  h.release();compile()
  assert.equal(r.properties.get(m).uniforms.mlSeed,undefined)
  const links=events.filter(e=>e==='l').length
  for(let seed=30;seed<50;seed++){
    h=bind(seed)
    assert.equal(check(seed),restored)
    h.release()
  }
  assert.equal(events.filter(e=>e==='l').length,links)
})

test('ambient light that stops and starts again draws the same programs with its new maps',async t=>{
  const {materialBinding,uniforms}=await import('../src/things/ambient-light-and-occlusion/shader.ts')
  const {scene,gfx,r,cleanup,events,compile}=await materialScene(t)
  const kinds=[gfx.material(),gfx.material(undefined,{uniforms:{}}),gfx.material({}),new T.MeshLambertMaterial()]
  for(const m of kinds){
    const mesh=new T.Mesh(new T.BoxGeometry(),m)
    scene.add(mesh)
    cleanup.push(()=>{m.dispose();mesh.geometry.dispose()})
  }
  const links=()=>events.filter(e=>e==='l').length
  function start(){
    const values=uniforms(),bindings=kinds.map(m=>materialBinding(m,values,false))
    let free=[]
    return {
      draw(){
        free=bindings.map(b=>b.attach())
        compile()
        for(const m of kinds){
          const {uniforms:u,currentProgram:p}=r.properties.get(m)
          for(const name of ['ambientMap','ambientSoil','ambientSky'])assert.equal(u[name],values[name],m.customProgramCacheKey()+' '+name)
          assert(u.directionalLights&&p.cacheKey.includes('-ambient-v3-'))
        }
      },
      stop(){for(const release of free)release()}
    }
  }
  compile()
  let run=start()
  run.draw();run.stop();compile()
  const linked=links(),programs=r.info.programs.length
  // An explicit material leaves and rejoins the light around every view.
  run.draw();run.stop();compile()
  for(let i=0;i<5;i++){
    run=start();run.draw();run.stop()
    if(i%2)compile()
  }
  assert.deepEqual([links(),r.info.programs.length],[linked,programs])
  for(const m of kinds)assert.equal(m.finishBinding,undefined)
})

test('an explicitly bound weather material leaves the texture-free program after context recovery',async t=>{
  const {bind,openMaterials}=await import('../src/things/material-library/index.ts')
  const {SurfaceStage}=await import('../src/things/surface-weather-layer/shader.ts')
  const d=device(),r=d.renderer,scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const stage=new SurfaceStage(),m=new T.MeshStandardMaterial(),cup=new T.Mesh(new T.CylinderGeometry(),m)
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync(new URL('../public'+path,import.meta.url))))
  r.initTexture=()=>{}
  r.getContext().shaderSource=(shader,src)=>{shader.samplesBase=src.includes('textureGrad(mlBase,')}
  const materials=openMaterials(r,{first:4,decoded:true})
  t.after(()=>{stage.release();materials.release();cup.geometry.dispose();m.dispose();r.dispose()})
  assert.equal((await materials.ready).event,'materialsReady')
  bind(cup,{owner:'coffee-1',part:'cup',family:'plastics'},materials)
  scene.add(cup)
  stage.set({report:assert.fail})
  stage.discover(scene)
  assert.equal(stage.role(m),'bound')
  function compile(){
    r.compile(scene,camera)
    const {currentProgram,uniforms}=r.properties.get(m)
    return {program:currentProgram,base:uniforms.mlBase?.value,detail:uniforms.mlDetail?.value}
  }
  const initial=compile()
  assert.equal(initial.base,materials.pack.arrays[0])
  d.lose();d.restore()
  assert.equal(materials.pack,undefined)
  const waiting=compile()
  assert.equal(waiting.program.fragmentShader.samplesBase,false)
  assert.equal(waiting.base,undefined)
  assert.equal((await materials.ready).event,'materialsReady')
  const ready=compile()
  assert.notEqual(ready.program,waiting.program)
  assert.equal(ready.program.fragmentShader.samplesBase,true)
  assert.notEqual(ready.base,initial.base)
  assert.equal(ready.base,materials.pack.arrays[0])
  assert.equal(ready.detail,materials.pack.arrays[1])
})

test('the room material rechecks its finish layout on plain and instanced draws',()=>{
  const d=device(),r=d.renderer,camera=new T.PerspectiveCamera(),scene=new T.Scene()
  const g=new T.BoxGeometry(),m=new T.MeshLambertMaterial(),batch=new T.InstancedMesh(g,m,1)
  const shell=new T.Mesh(g,m)
  batch.frustumCulled=shell.frustumCulled=false
  camera.position.z=5
  const compiled=[]
  m.roomFinishes=o=>o.userData.room
  m.customProgramCacheKey=()=>'rooms-air-lit'
  m.onBeforeCompile=s=>compiled.push([s.roomFinishes,s.instancing])
  const draw=(o,room)=>{
    o.userData.room=room
    scene.clear().add(o)
    r.render(scene,camera)
    return r.properties.get(m).currentProgram
  }
  for(let round=0;round<2;round++){
    if(round){d.lose();d.restore()}
    compiled.length=0
    shell.userData.room=true
    r.compile(scene.clear().add(shell),camera)
    const inside=draw(shell,true),outside=draw(shell,false)
    assert.ok(inside.cacheKey.endsWith(',room-finishes,rooms-air-lit'))
    assert.ok(outside.cacheKey.endsWith(',rooms-air-lit'))
    assert.equal(inside,draw(shell,true))
    const chairs=draw(batch,true),custom=draw(batch,false)
    assert.equal(chairs,draw(batch,true))
    assert.equal(outside,draw(shell,false))
    assert.equal(new Set([inside,outside,chairs,custom]).size,4)
    assert.deepEqual(compiled,[[true,false],[false,false],[true,true],[false,true]])
  }
  batch.dispose();m.dispose();g.dispose();r.dispose()
})

test('built-in tile materials share one packed upload until the graphics context changes',()=>{
  const d=device(),r=d.renderer,a=sceneAssets()
  const data=new Float32Array([8,1.25,2,7])
  const group=Object.assign(new T.UniformsGroup().setName('Paving'),{packedData:data})
  const materials=[0,1].map(()=>{
    const m=Object.assign(new T.MeshLambertMaterial(),{uniformsGroups:[group]})
    a.scene.add(new T.Mesh(a.items.g,m))
    return m
  })
  for(let i=1;i<=3;i++){
    if(i>1){d.lose();d.restore()}
    for(let j=0;j<4;j++)a.upload(r)
    assert.equal(d.blocks.length,i)
    assert.equal(d.blocks.at(-1),data)
    assert.equal(group._listeners.dispose.length,1)
  }
  for(const m of materials)m.dispose()
  const before=d.deletes.length
  group.dispose()
  assert.deepEqual(d.deletes.slice(before),['Buffer'])
  a.dispose()
  r.dispose()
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

test('city finishes link together before the first uniform query, once per graphics context',()=>{
  for(const parallel of [true,false]){
    const events=[],d=device(parallel,events),r=d.renderer
    const g=new T.BoxGeometry(),scene=new T.Scene(),camera=new T.PerspectiveCamera()
    camera.position.z=5
    const sky=new T.Mesh(),column=surfaces(r,scene,sky,{})
    const m=aerosol(30000)
    column.bind({m,sun:unit([.05,.8,.6]),cloud:0,table:diffuseTable(m)},camera.position)
    const list=[]
    for(let i=0;i<8;i++){
      const m=new T.MeshLambertMaterial(),obj=new T.Mesh(g,m)
      m.cityFinish='city'+(i===4?2:i)
      m.customProgramCacheKey=()=>m.cityFinish
      if(i===1){
        m.fixturesOnly=object=>!!object.isInstancedMesh
        const item=new T.InstancedMesh(g,m,1)
        scene.add(item)
        list.push(item)
      }
      if(i===5)obj.layers.set(1)
      if(i===6)obj.visible=false
      if(i===7)obj.position.x=200
      scene.add(obj)
      list.push(obj)
    }
    if(parallel){
      // An exception during prelink must leave the owner's hooks usable.
      const o=list[0],m=o.material,key=m.customProgramCacheKey,compile=m.onBeforeCompile
      const visible=[{object:o,material:m}]
      assert.equal(scene.linkCity({},camera,visible,()=>assert.fail()),false)
      assert.throws(()=>scene.linkCity(r,camera,visible,()=>{throw Error('link failed')}),/link failed/)
      assert.equal(m.customProgramCacheKey,key)
      assert.equal(m.onBeforeCompile,compile)
    }
    const draws=[]
    for(const mesh of list)mesh.onBeforeRender=()=>draws.push(mesh)
    for(let epoch=0;epoch<2;epoch++){
      if(epoch){d.lose();d.restore()}
      events.length=draws.length=0
      r.render(scene,camera)
      const pattern=parallel?'lllllqqqqq':'lqlqlqlqlq'
      assert.equal(events.join(''),pattern)
      assert.equal(r.info.programs.length,5)
      for(const program of r.info.programs)assert.ok(program.cacheKey.endsWith('-view-column-v3-lit-0'))
      assert.equal(draws.length,6)
      events.length=0
      r.render(scene,camera)
      assert.deepEqual(events,[])
      assert.equal(draws.length,12)
    }
    column.stop()
    assert.equal(scene.linkCity,undefined)
    for(const mesh of list){mesh.dispose?.();mesh.material.dispose()}
    g.dispose();r.dispose()
  }
})

test('shared geometry reuses each set of instance attributes and retires it with any owner',()=>{
  for(const first of ['batch','geometry','material','renderer']){
    const d=device(),r=d.renderer,gl=r.getContext(),camera=new T.PerspectiveCamera(),scene=new T.Scene()
    const g=new T.BoxGeometry(),m=new T.MeshBasicMaterial()
    const a=new T.InstancedMesh(g,m,1),b=new T.InstancedMesh(g,m,1)
    a.frustumCulled=b.frustumCulled=false
    scene.add(a,b)
    const binds=[],pointers=[]
    gl.getProgramParameter=(p,k)=>k===gl.ACTIVE_ATTRIBUTES ? 1 : k===gl.LINK_STATUS
    gl.getActiveAttrib=()=>({name:'instanceMatrix',type:gl.FLOAT_MAT4,size:1})
    gl.getAttribLocation=()=>0
    gl.bindVertexArray=vao=>{if(vao)binds.push(vao)}
    gl.vertexAttribPointer=(...args)=>pointers.push(args)
    function draw(){
      binds.length=pointers.length=0
      r.render(scene,camera)
      assert.equal(binds.length,2)
      assert.notEqual(binds[0],binds[1])
      for(const vao of binds)assert.equal(vao.dead,false)
      return binds.slice()
    }
    const [va,vb]=draw()
    assert.equal(pointers.length,8)
    a.instanceMatrix.needsUpdate=true
    const same=draw()
    assert.equal(same[0],va)
    assert.equal(same[1],vb)
    assert.ok(pointers.length<=4,'only the renderer reset can force a rebind')
    m.wireframe=true
    const [wa,wb]=draw()
    assert.equal(new Set([va,vb,wa,wb]).size,4)
    m.wireframe=false
    const again=draw()
    assert.equal(again[0],va)
    assert.equal(again[1],vb)
    if(first==='batch'){
      // The first batch can be uploaded again without disturbing its sibling.
      a.dispose()
      assert.ok(va.dead&&wa.dead)
      assert.ok(!vb.dead&&!wb.dead)
      const fresh=draw()
      assert.notEqual(fresh[0],va)
      assert.equal(fresh[1],vb)
    }
    if(first==='geometry')g.dispose()
    if(first==='material')m.dispose()
    if(first==='renderer')r.dispose()
    if(first!=='batch')assert.ok([va,vb,wa,wb].every(v=>v.dead))
    a.dispose();b.dispose()
    g.dispose();m.dispose()
    if(first!=='renderer')r.dispose()
    assert.ok([va,vb,wa,wb,...binds].every(v=>v.dead))
  }
})

test('cycle lamps share the standard program without changing other emissive surfaces',async()=>{
  const {circuit,releaseCircuit}=await import('../src/things/night-light-rendering/material.ts')
  const d=device(),renderer=d.renderer,gl=renderer.getContext()
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),g=new T.PlaneGeometry()
  const plain=new T.MeshStandardMaterial({emissive:0x224455})
  const lamp=new T.MeshStandardMaterial({emissive:0x111100,emissiveIntensity:2})
  const frame=new T.Mesh(g,plain),bike=new T.Mesh(g,lamp)
  bike.renderOrder=1
  scene.add(frame,bike)
  camera.position.z=4
  const original=lamp.emissive.toArray(),plainRGB=plain.emissive.toArray()
  const sent=[],sources=[]
  gl.getProgramParameter=(p,k)=>k===gl.LINK_STATUS?true:k===gl.ACTIVE_UNIFORMS?1:0
  gl.getActiveUniform=()=>({name:'emissive',type:0x8b51,size:1})
  gl.getUniformLocation=(p,k)=>k
  let rgb
  gl.uniform3f=(name,r,g,b)=>{if(name==='emissive')rgb=[r,g,b].map(Math.fround)}
  gl.drawElements=()=>sent.push(rgb)
  gl.shaderSource=(shader,source)=>sources.push(source)
  function draw(expected){
    sent.length=0
    renderer.render(scene,camera)
    assert.deepEqual(sent,[plainRGB.map(Math.fround),expected.map(Math.fround)])
    assert.deepEqual(lamp.emissive.toArray(),original)
    assert.equal(lamp.emissiveIntensity,2)
    assert.deepEqual(plain.emissive.toArray(),plainRGB)
    assert.equal(renderer.info.programs.length,1)
  }
  const dark=[0,0,0],off=original.map(v=>v*2)
  const row={tint:[.4769,.093,.6333],effectiveCandela:29,candela:34}
  const on=row.tint.map(v=>Math.fround(v)*Math.fround(29/34))
  draw(off)
  circuit(lamp,'cycle',()=>row)
  draw(on)
  row.effectiveCandela=0
  draw(dark)
  row.effectiveCandela=29
  d.lose();d.restore()
  draw(on)
  releaseCircuit(lamp)
  draw(off)
  circuit(lamp,'cycle',()=>undefined)
  draw(dark)
  assert.ok(sources.length>0)
  assert.equal(sources.some(s=>s.includes('uniform vec4 nightCircuit;')),false)
  // A map is applied before the circuit override in the shader.
  // It cannot share the uniform-only path.
  const map=lamp.emissiveMap=new T.DataTexture(new Uint8Array([255,0,0,255]),1,1)
  map.needsUpdate=lamp.needsUpdate=true
  renderer.render(scene,camera)
  assert.equal(renderer.info.programs.length,2)
  assert.ok(sources.some(s=>s.includes('uniform vec4 nightCircuit;')))
  lamp.emissiveMap=null
  lamp.needsUpdate=true
  renderer.render(scene,camera)
  assert.deepEqual(sent.at(-1),dark)
  lamp.dispose();plain.dispose()
  assert.equal(renderer.info.programs.length,0)
  g.dispose();map.dispose();renderer.dispose()
})
