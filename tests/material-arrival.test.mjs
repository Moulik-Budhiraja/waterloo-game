import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {openMaterials} from '../src/things/material-library/resources.ts'
import {startMaterials} from '../src/things/material-library/startup.ts'
import {WorldFinishes} from '../src/things/material-library/world.ts'
import {display} from '../src/things/surface-weather-layer/render.ts'
import {SurfaceStage} from '../src/things/surface-weather-layer/shader.ts'
import {Film} from '../src/things/surface-weather-layer/film.ts'
import {Winter} from '../src/things/surface-weather-layer/winter.ts'
import {bindMaterial,uniforms} from '../src/things/ambient-light-and-occlusion/shader.ts'

const file=name=>readFileSync(new URL('../public/assets/things/material-library/'+name,import.meta.url))
// The server holds every answer until the test lets it go.
function boot(t,answer=name=>new Response(file(name)),patience=60000){
  const asked=[],server=Promise.withResolvers()
  t.mock.method(globalThis,'fetch',async(path,{signal})=>{
    const name=path.split('/').pop()
    asked.push(name)
    await Promise.race([server.promise,new Promise((_,stop)=>signal.addEventListener('abort',()=>stop(signal.reason)))])
    return answer(name)
  })
  const renderer={domElement:new EventTarget(),extensions:{has:()=>true},initTexture(){}}
  const first=startMaterials(renderer,patience)
  // The weather layer and the finishes open the same textures while the city starts.
  const city=openMaterials(renderer)
  t.after(()=>city.release())
  return {asked,city,first,answer:server.resolve}
}

test('the first view waits for textures that were asked for at the start of the boot',async t=>{
  const state=boot(t)
  assert.deepEqual(state.asked,['manifest.json'])
  setTimeout(state.answer,20)
  await state.first()
  assert(state.city.pack)
  assert.deepEqual(state.asked,['manifest.json','base.ktx2.bin','detail.ktx2.bin'])
  assert.equal(state.city.stats().owners,1)
})
test('a refused or damaged pack does not hold the first view',async t=>{
  for(const answer of [()=>new Response(null,{status:404}),name=>{
    const data=Uint8Array.from(file(name))
    if(name!=='manifest.json')data[9000]^=1
    return new Response(data)
  }])await t.test(async t=>{
    const state=boot(t,answer)
    state.answer()
    assert.equal((await state.city.ready).event,'materialsFailed')
    const from=performance.now()
    await state.first()
    assert(performance.now()-from<30000)
  })
})
test('a silent pack holds the first view for a moment and still arrives during play',async t=>{
  const state=boot(t,undefined,20)
  await state.first()
  assert(!state.city.pack)
  state.answer()
  assert.equal((await state.city.ready).event,'materialsReady')
  assert(state.city.pack)
})

// The finishes and the whole weather layer wait for the same textures.
// Ambient light hooks every material on the first draw, and its edits only
// match if the weather has already written its part.
test('textures that arrive after the first view give the same shaders as early ones',()=>{
  function world(early){
    const finishes=new WorldFinishes(),surfaceStage=new SurfaceStage(),scene=new T.Scene(),light=uniforms()
    const pack={pack:{arrays:[null,null]}}
    const parts={
      pane:new T.MeshPhongMaterial({transparent:true,opacity:.4}),
      plastic:new T.MeshStandardMaterial(),
      cloth:new T.MeshLambertMaterial(),
      bound:new T.MeshPhongMaterial()
    }
    for(const m of Object.values(parts))scene.add(new T.Mesh(new T.PlaneGeometry(),m))
    finishes.track(parts.pane,'pane')
    const film=new Film(0,0),solid=new Winter(0,{depth:0,measured:false,freeze:false,thaw:true})
    const weather=display({city:{},scene,player:{x:0,y:0,z:0},ground:{},gfx:{surfaceStage,textures:{}}},
      {current:()=>({sun:[0,1,0]}),trace:()=>({pins:{},local:[]}),save:()=>({changes:[]})},
      {report:assert.fail,film:()=>film,solid:()=>solid,committed:()=>true,contacts:new Map(),contactRevision:()=>0})
    const arrive=()=>{finishes.update(pack);weather.bind(true)}
    if(early)arrive()
    weather.sync()
    const release=Object.values(parts).map(m=>bindMaterial(m,light,false))
    const before=read()
    if(!early)arrive()
    weather.sync()
    const after=read()
    for(const free of release)free()
    surfaceStage.release()
    return {before,after}
    function read(){
      return Object.fromEntries(Object.entries(parts).map(([name,m])=>{
        const s={...T.ShaderLib[m.type==='MeshPhongMaterial'?'phong':m.type==='MeshStandardMaterial'?'standard':'lambert'],uniforms:{}}
        m.onBeforeCompile(s,{})
        return [name,{vertex:s.vertexShader,fragment:s.fragmentShader,key:m.customProgramCacheKey()}]
      }))
    }
  }
  const early=world(true),late=world(false)
  assert.deepEqual(late.after,early.after)
  for(const [name,{fragment}] of Object.entries(late.after)){
    assert.match(fragment,/vec3 swLight=ambientMode>0\?/,name)
    assert.doesNotMatch(late.before[name].fragment,/swWater/,name+' has no weather without its textures')
  }
})
