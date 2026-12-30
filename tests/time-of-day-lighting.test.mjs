import test from 'node:test'
import assert from 'node:assert/strict'
import {resolveLighting} from '../src/things/time-of-day-lighting/index.ts'
import {writeLights,bindLights} from '../src/things/time-of-day-lighting/binding.ts'
import {input,fixture} from '../src/things/time-of-day-lighting/fixture.ts'
import {expected,near} from '../tools/things/time-of-day-lighting/reference.mjs'

test('normal, sky and bounce energy across solar knots, weather and coating saturation',()=>{
  for(const h of [-90,-12,-9,-6,-3,0,3,6,12,23,45,70,90]){
    for(const cloud of [0,.45,1])for(const snowDepthM of [0,.025,.05,20]){
      const p={...input(h),cloud,snowDepthM}
      const s=resolveLighting(p)
      for(const [k,v] of Object.entries(expected(p)))near(s[k],v,1e-8,k)
      assert(Object.isFrozen(s)&&Object.isFrozen(s.point)&&Object.isFrozen(s.sunRGB))
    }
  }
  const s=resolveLighting(input(3))
  near([s.D,s.K,s.G],[.75,.815,.43])
})

test('the lunar reader replaces the temporary beam before the common gate',()=>{
  const read=()=>[1,2,3]
  near(resolveLighting(input(-90)).moonStrength,.266)
  for(const h of [-6,-3.01,-3,-2.99,0])assert.equal(resolveLighting(input(h),0,read).incomingRay,null)
  near(resolveLighting(input(-9),0,read).moonRGB,[.5,1,1.5])
  const pin=input(-3)
  pin.sun=pin.sun.map(v=>v/Math.hypot(...pin.sun))
  near(resolveLighting(pin).activeDirection,pin.moonDirection)
  const below=resolveLighting({...input(-90),moonDirection:[0,-1,0]},0,read)
  assert.equal(below.providers.lunar,'invalid')
  assert.equal(below.moonStrength,0)
  for(const bad of [()=>[NaN,0,0],()=>[-1,1,1],()=>{throw Error('Fault')}]){
    near(resolveLighting(input(-90),0,bad).moonStrength,.266)
  }
})

test('reject malformed probes before invoking an external reader',()=>{
  let reads=0
  for(const patch of [{sun:[0,1.000002,0]},{moonDirection:[1,0]},{sun:[NaN,0,0]},{cloud:1.01},{cloud:-1},
    {instant:Infinity},{point:{x:0,y:0,z:NaN}},{snowDepthM:-1},{zenithRGB:[-1,0,0]}])
    assert.throws(()=>resolveLighting({...input(0),...patch},0,()=>{reads++}),RangeError)
  assert.equal(reads,0)
})

test('vertical shadow basis, indoor gain and equal flash reset on every application',t=>{
  const f=fixture()
  t.after(f.dispose)
  const {sun,dome}=f.lights
  sun.target.position.set(281,3,-101)
  for(const h of [90,-90,-3,90]){
    const s=resolveLighting({...input(h),flash:.132})
    writeLights(f.lights,s,1)
    near(sun.target.position.distanceTo(sun.position),116)
    if(Math.abs(h)===90)near(sun.shadow.camera.up.toArray(),[0,0,1])
    near(dome.intensity,1.66)
    near(dome.color.toArray(),s.skyRGB.map(x=>x+.132))
    near(dome.groundColor.toArray(),s.groundRGB.map(x=>x+.132))
    if(h===-3)assert.equal(sun.intensity,0)
  }
})

test('one publication, failed sky fallback, recovery, teardown and restart',t=>{
  const f=fixture()
  t.after(f.dispose)
  const {source,service,lights,apply}=f
  assert.throws(()=>bindLights(lights,source))
  const events=[]
  const off=service.subscribe('first',s=>events.push(s.revision))
  assert.throws(()=>service.subscribe('first',()=>{}))
  const remove=service.bindMoon('moon',()=>[0,0,0])
  assert.throws(()=>service.bindMoon('second',()=>[0,0,0]))
  remove();remove()
  apply();apply()
  assert.deepEqual(events,[1])
  const original=service.current()
  assert.throws(()=>service.at({x:0,y:0,z:NaN}),RangeError)
  assert.equal(service.at(source.player).revision,1)
  assert.strictEqual(original,service.current())
  const frame=source.sky.frame
  source.sky.frame=(...args)=>({...frame(...args),instant:0})
  apply()
  assert.equal(service.current().providers.sky,'air')
  const held=service.current()
  lights.lighting({...f.conditions,east:NaN},0,source.player)
  assert.strictEqual(service.current(),held)
  source.sky.frame=frame
  apply()
  assert.deepEqual(service.current().skyRGB,original.skyRGB)
  assert.deepEqual(events,[1,2,3])
  off();off()
  const old=lights.lighting
  f.stop();f.stop()
  near(lights.sun.intensity,3.36)
  assert.throws(()=>service.current(),{name:'AbortError'})
  const next=bindLights(lights,source)
  try{
    apply()
    assert.equal(old(f.conditions,0,source.player),false)
    assert.equal(next.service.current().revision,1)
    near(lights.sun.intensity,original.D)
  }finally{next.stop()}
})

test('a borrowed view never publishes over the player, including through a failed lunar reader',t=>{
  const f=fixture()
  t.after(f.dispose)
  const {service,lights,conditions,apply}=f
  const order=[]
  const first=s=>order.push('A'+s.revision)
  const off=service.subscribe('A',first)
  off()
  service.subscribe('A',first)
  off()
  service.subscribe('B',()=>{throw Error('listener fault')})
  service.subscribe('C',s=>order.push('C'+s.revision))
  const remove=service.bindMoon('fault',()=>[Infinity,0,0])
  apply();apply()
  const player=service.current()
  assert.equal(player.providers.lunar,'invalid')
  assert.deepEqual(order,['A1','C1'])
  const point={x:4207.84,y:202,z:2222.2}
  const probe=service.at(point)
  lights.lighting(conditions,0,point)
  assert.strictEqual(service.current(),player)
  assert.equal(probe.point.x,point.x)
  assert.equal(lights.dome.intensity,1)
  remove()
  apply()
  assert.deepEqual(order,['A1','C1','A2','C2'])
  assert.equal(service.current().providers.lunar,'temporary')
})

test('an allocated dark shadow map stays borrowed and resumes on the first lit snap',t=>{
  const f=fixture()
  t.after(f.dispose)
  const {lights,source,conditions,apply}=f
  const shadow=lights.sun.shadow
  const original=source.sky.frame
  const dark=input(-3)
  const c={...conditions,east:dark.sun[0],up:dark.sun[1],south:0,
    lunar:{...conditions.lunar,x:dark.moonDirection[0],y:dark.moonDirection[1],z:0}}
  source.sky.frame=(...args)=>({...original(...args),sun:dark.sun,moonDirection:dark.moonDirection})
  lights.lighting(c,0,source.player)
  assert.equal(shadow.autoUpdate,true)
  const map=shadow.map={}
  lights.lighting(c,0,source.player)
  assert.equal(shadow.autoUpdate,false)
  assert.equal(lights.lighting(c,0),false)
  assert.equal(shadow.autoUpdate,true)
  lights.lighting(c,0,source.player)
  assert.equal(shadow.autoUpdate,false)
  source.sky.frame=original
  apply()
  assert.equal(shadow.autoUpdate,true)
  assert.strictEqual(shadow.map,map)
})

test('detached feature host recovers from rejection, stale delivery, lost context and thrown flight draw',async()=>{
  const {lifecycle}=await import('../tools/things/time-of-day-lighting/lifecycle.mjs')
  assert.deepEqual(await lifecycle(),{revisions:[2],bindings:1,writes:[]})
})

test('bound flight keeps centred contacts and exactly the original seeded trees',async t=>{
  const {Aerial}=await import('../src/aerial.ts')
  const {createCanvas}=await import('@napi-rs/canvas')
  globalThis.document={createElement:()=>createCanvas(1,1)}
  t.after(()=>{delete globalThis.document})
  const data={areas:[],streets:[],trees:[[12,15,9],[16,18,11],[148,126,10]],
    blocks:[{h:6,base:0,p:[[4,4],[4,8],[8,8],[8,4]],holes:[[[5,5],[5,7],[7,7],[7,5]]]}]}
  const ground={at:()=>0,sampleView:points=>points.map(()=>0)}
  async function record(lit){
    const sheet=new Aerial(data,ground,false,false,lit)
    try{
      const trees=sheet.scene.children.find(o=>o.isInstancedMesh)
      const canvas=sheet.scene.children.find(o=>o.material?.map).material.map.image
      const g=canvas.getContext('2d'),arc=g.arc,fill=g.fill,contacts=[]
      let circle
      g.arc=function(...args){circle=args.slice(0,3);return arc.apply(this,args)}
      g.fill=function(...args){
        if(this.fillStyle==='#16243650'){
          const {e,f}=this.getTransform()
          contacts.push({circle,translation:[e,f],rule:args[0]})
        }
        circle=undefined
        return fill.apply(this,args)
      }
      await sheet.paint(10,10,30,30)
      return {contacts,matrices:trees.instanceMatrix.array.slice(),colors:trees.instanceColor.array.slice()}
    }finally{sheet.dispose()}
  }
  const legacy=await record(false),lit=await record(true)
  assert.deepEqual(legacy.matrices,lit.matrices)
  assert.deepEqual(legacy.colors,lit.colors)
  assert.equal(lit.contacts.length,3)
  assert.notDeepEqual(legacy.contacts[0].translation,lit.contacts[0].translation)
  assert.equal(lit.contacts[0].rule,'evenodd')
  for(const [i,{circle,translation}] of lit.contacts.slice(1).entries()){
    near(translation,lit.contacts[0].translation)
    near(circle,[...data.trees[i].slice(0,2),legacy.contacts[i+1].circle[2]])
  }
})
