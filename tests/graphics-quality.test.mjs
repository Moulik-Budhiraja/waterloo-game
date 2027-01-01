import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {FrameBudget,renderSettings} from '../src/frame-budget.ts'
import {graphicsDetail,isQuality,qualities,quality,setQuality} from '../src/graphics-quality.ts'
import {createTyres} from '../src/things/ground-material-behaviour/tyres.ts'
import {count,slots} from '../src/things/rain-rendering/profile.ts'
import {qualityOption} from '../src/things/settings-menu/display.ts'
import {settingsMessages} from '../src/things/settings-menu/messages.ts'
import {bind} from '../src/things/wind-field/motion.ts'
import {falling,rainSinks,transport} from '../src/things/wind-field/transport.ts'

const choose=(t,value)=>{t.after(()=>setQuality('full'));setQuality(value)}
const feed=(budget,n,delta)=>{for(let i=0;i<n;i++)budget.sample(delta)}

test('full detail is the default and gives nothing up',()=>{
  assert.equal(quality(),'full')
  assert.deepEqual(graphicsDetail(),{level:0,snow:1,drift:60,tyres:{near:30,shared:120,turns:2},
    shafts:true,bounce:true,glare:true,contacts:true,mirrored:true,grass:'full',trees:[32,86],every:1,shadowEvery:1,longest:.084})
  assert(!isQuality('low'));assert(!isQuality(undefined))
  assert.throws(()=>setQuality('low'),RangeError)
  assert.equal(quality(),'full')
})

test('the Graphics row offers three qualities, explains the reduced ones and applies the choice',()=>{
  const calls=[],text=new Set(settingsMessages.map(m=>m.id))
  let saved
  const row=qualityOption({setQuality:v=>calls.push(v)},()=>saved)
  assert.equal(row.default,'full')
  assert.deepEqual(row.choices.map(c=>c.value),qualities)
  const notes=qualities.map(value=>{row.apply(saved=value);return row.note()?.key})
  assert.deepEqual(notes,['settings-menu.quality.note','settings-menu.quality.fair','settings-menu.quality.fast'])
  assert.deepEqual(calls,qualities)
  for(const key of [row.label.key,...row.choices.map(c=>c.label.key),...notes])assert(text.has(key),key)
})

test('Performance limits the scene and leaves the HUD resolution alone',()=>{
  for(const [w,h,dpr] of [[1280,720,1],[1440,900,2],[2560,1440,2]]){
    const five=renderSettings(5,w,h,dpr,false),six=renderSettings(6,w,h,dpr,false)
    assert(w*h*(six.output*six.scale)**2<=400001)
    assert.equal(six.output,five.output)
    assert.equal(six.samples,0)
    assert.equal(six.shadow,1024)
  }
})

test('adaptive resolution stops short of Performance and never recovers past the chosen quality',()=>{
  const alone=new FrameBudget(1280,720)
  feed(alone,4000,50)
  assert.equal(alone.level,5)
  for(const floor of [2,6]){
    const budget=new FrameBudget(1280,720,1,false,floor)
    assert.equal(budget.level,floor)
    feed(budget,6000,1000/120)
    assert.equal(budget.level,floor)
    feed(budget,4000,50)
    assert.equal(budget.level,Math.max(5,floor))
    feed(budget,20000,1000/120)
    assert.equal(budget.level,floor)
  }
})

test('a reduced quality shares each sun shadow between two frames but not across a stall',()=>{
  const budget=new FrameBudget(1280,720),refresh=(frame,now)=>{budget.frame=frame;return budget.refreshShadow(now,true)}
  assert.deepEqual([0,1,2,3].map(i=>refresh(i,i*33)),[true,true,true,true])
  budget.every=2;budget.reset()
  assert.deepEqual([0,1,2,3,4].map(i=>refresh(i,200+i*33)),[true,true,false,true,false])
  assert.equal(refresh(6,900),true)
  assert.equal(budget.refreshShadow(901,false),true)
})

test('rain slots cover every visible drop and hold through a wavering rate',()=>{
  let held=0
  for(let weight=0;weight<=count;weight+=97){
    held=slots(weight,held)
    assert(held>=Math.min(count,Math.ceil(weight))&&held<=count)
  }
  const at=slots(5000,0)
  for(const weight of [4800,5100,4990,at])assert.equal(slots(weight,at),at)
  assert(slots(1000,at)<at)
  assert.equal(slots(count*2,0),count)
})

function shower(t){
  const seeds=Float32Array.from({length:160},(_,i)=>((i*631)%997)/997)
  const emitter=()=>{
    const g=new T.InstancedBufferGeometry()
    g.setAttribute('seeds',new T.InstancedBufferAttribute(seeds,4))
    return new T.Mesh(g,new T.ShaderMaterial({uniforms:{time:{value:0},strength:{value:0},snowpack:{value:0}}}))
  }
  const gfx={time:{value:0}},drops=emitter(),plume=emitter()
  plume.visible=false
  const frame={instant:0,revision:1,steady:true,m:6,headroom:0,east:.6,south:.8,gain:()=>1,at(){return this}}
  transport(gfx,drops,plume)
  const field=bind(gfx,{current:()=>frame},()=>1,new T.PerspectiveCamera())
  t.after(()=>{field.release();rainSinks.delete(gfx)})
  return {seeds,gfx,drops,field,frame}
}

test('a thinner shower moves only its own drops, less often, and restarts when its size changes',t=>{
  const {seeds,gfx,field}=shower(t),made=[],steps=[]
  let share
  rainSinks.set(gfx,{seeds,restore(){},slots:()=>share,create(_,n){
    made.push(n)
    return {step(next,offset,data){steps.push([next.time,data.length/4])},view(){}}
  }})
  field.update(0);field.update(1/30)
  assert.deepEqual(made,[undefined])
  assert.deepEqual(steps.map(s=>s[1]),[40,40,40])
  steps.length=0;choose(t,'performance');share=16
  field.update(2/30);field.update(3/30)
  assert.deepEqual(made,[undefined,16])
  assert.deepEqual(steps.map(s=>s[1]),[16,16])
  share=24;field.update(4/30)
  assert.deepEqual(made,[undefined,16,24])
  // A paused view asks again at the same moment.
  share=32;field.update(4/30)
  assert.deepEqual(made,[undefined,16,24,32])
  assert.equal(steps.at(-1)[1],32)
  const held=steps.length
  field.update(4/30)
  assert.equal(steps.length,held)
})

test('lighter snow keeps the same flakes in the same places',t=>{
  const {seeds,drops,field,frame}=shower(t)
  choose(t,'performance')
  drops.material.uniforms.snowpack.value=1
  field.update(0)
  const all=falling(seeds)
  all.advance({x:0,y:0,z:0,time:0,snow:true,frame})
  const {array}=drops.geometry.attributes.fallingWind
  assert.deepEqual(array.slice(0,80),all.data.slice(0,80))
})

test('distant traffic reads the ground less often in Performance and nearby tyres are unchanged',t=>{
  t.after(()=>setQuality('full'))
  const reads=(mode,near)=>{
    setQuality(mode)
    let n=0
    const feel={tyre:1,drag:0},car={}
    const tyres=createTyres({at:()=>{n++;return feel},close:()=>near,report(message){throw Error(message)}})
    for(let step=0;step<720;step++){
      const wheels=[0,1,2,3].map(index=>({index,load:1,part:'road',point:{x:step+index,y:0,z:0}}))
      tyres.treads(car,wheels);tyres.settle()
    }
    return n
  }
  const full=reads('full',false),fast=reads('performance',false)
  assert(full>=5&&full<=7,full);assert(fast>=2&&fast<=3,fast)
  assert.equal(reads('performance',true),reads('full',true))
})
