import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate} from 'node:timers/promises'
import {Group,Mesh,PlaneGeometry,PerspectiveCamera,Scene,ShaderMaterial} from 'three'
import {Air} from '../src/horizon.ts'
import {Shelter} from '../src/shelter.ts'
import {worlds} from '../src/things/environment-state/geometry.ts'
import {graphics} from '../src/things/material-library/bridge.ts'
import {lightingScenes} from '../src/things/time-of-day-lighting/thing.ts'
import {rainSinks} from '../src/things/wind-field/transport.ts'
import {count} from '../src/things/rain-rendering/profile.ts'
import rain from '../src/things/rain-rendering/thing.ts'

async function fixture(t){
  const scene=new Scene(),camera=new PerspectiveCamera(),group=new Group()
  const panel=new Mesh(new PlaneGeometry(4,4))
  panel.rotation.x=-Math.PI/2
  panel.position.y=4
  group.add(panel)
  scene.add(group)
  const gfx={},city={},roof=new Shelter(new Air(),scene,[group],true),canvas=new EventTarget()
  let target=null,draws=0,surface,weather,wet=true
  const renderer={domElement:canvas,shadowMap:{enabled:true},getRenderTarget:()=>target,setRenderTarget(v){target=v},
    getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},
    render(o,c){
      o.updateMatrixWorld()
      c.updateMatrixWorld()
      if(target===roof.target)draws++
    }}
  const drops=new Mesh(new PlaneGeometry(),new ShaderMaterial({uniforms:{snowpack:{value:0}}}))
  graphics.set(gfx,{renderer})
  lightingScenes.set(city,{roof,drops})
  worlds.set(city,{groups:new Set([group]),terrain:{tiles:new Map()},grass:new Group()})
  const noop=()=>{},deps={
    'ground-surfaces':{revision:1,groundChanged:()=>noop},
    'surface-weather-layer':{subscribe(id,fn){surface=fn;return noop},ready:async()=>{}},
    'weather-system':{subscribe(id,fn){weather=fn;return noop},current:()=>({source:'manual',effective:{
      precipitation:wet?'rain':'none',rain:Number(wet),rateMmH:Number(wet),instant:0,revision:1}})}}
  const prior=globalThis.location,ctrl=new AbortController(),cleanup=[],rooms={live:new Map()}
  globalThis.location={hostname:'example.org'}
  t.after(()=>{
    ctrl.abort()
    for(const fn of cleanup.reverse())fn()
    if(prior===undefined)delete globalThis.location
    else globalThis.location=prior
  })
  const {service,update}=rain.setup({gfx,city,scene,camera,rooms,player:{elapsed:0},get:id=>deps[id],
    signal:ctrl.signal,onCleanup:fn=>cleanup.push(fn)})
  await setImmediate()
  assert.ok(service.current().ready)
  return {group,rooms,canvas,service,
    project(){surface({changed:['surface']});roof.update(renderer,camera);return draws},
    step(x){
      rainSinks.get(gfx).create(false).step({x,y:0,z:0,time:0,frame:{instant:0}},
        new Float32Array(2*count),new Float32Array(4*count))
    },
    dry(){wet=drops.visible=false;weather();update()}
  }
}

test('the first frame after graphics recovery restores rain shelter under a stationary roof',async t=>{
  const {project,canvas,service}=await fixture(t)
  for(let i=1;i<=2;i++){
    assert.equal(project(),i)
    assert.equal(project(),i)
    canvas.dispatchEvent(new Event('webglcontextlost'))
    assert.equal(service.current().ready,false)
    canvas.dispatchEvent(new Event('webglcontextrestored'))
    await setImmediate()
    assert.ok(service.current().ready)
    assert.equal(project(),i+1)
  }
})

test('rain releases retired tiles before revisiting an observer and releases rooms when dry',{skip:!globalThis.gc},async t=>{
  const {group,rooms,step,dry}=await fixture(t)
  function retire(){
    const near=new Mesh(new PlaneGeometry()),far=new Mesh(new PlaneGeometry())
    far.position.x=300
    group.add(near,far)
    const room={outer:[[0,0],[0,1],[1,1]],world:(x,z)=>[x,z],y:100,h:3}
    rooms.live.set(1,room)
    step(0)
    rooms.live.clear()
    group.remove(near,far)
    near.geometry.dispose()
    far.geometry.dispose()
    return [near.geometry,far.geometry,far.geometry.attributes.position.array.buffer,room].map(o=>new WeakRef(o))
  }
  const refs=retire()
  step(14)
  const retained=async()=>{
    await setImmediate()
    globalThis.gc()
    return refs.map(ref=>!!ref.deref())
  }
  assert.deepEqual((await retained()).slice(0,3),[false,false,false])
  dry()
  assert.deepEqual(await retained(),[false,false,false,false])
})
