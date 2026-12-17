import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene,Vector3,Raycaster} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {YardLife,yards,choreTime,pass} from '../src/yard-life.ts'
import {waterlooSun,outlook} from '../src/weather.ts'
import {nearLine,local} from '../src/geo.ts'
import {phys,site,ground,plan,data} from './world.mjs'

const clear=minute=>outlook(waterlooSun(Date.UTC(2026,6,4,16),minute),null,'Clear')
test('chores follow local daylight, season and weather',()=>{
  for(const yard of yards){
    for(const change of [{month:12},{month:2},{celsius:5},{rain:.3},{snow:.2},{sky:'Fog'},{altitude:0}]){
      assert.equal(choreTime(yard,{...clear(1050),...change}),false)
    }
    const minutes=Array.from({length:1440},(_,minute)=>choreTime(yard,{...clear(720),minute}))
    assert.ok(minutes.filter(Boolean).length<=40)
    assert.ok(!minutes.slice(0,570).some(Boolean))
  }
})
test('residential work areas stay on clear ground outside streets and paths',()=>{
  function check([x,z],wash){
    assert.equal(ground.surface(x,z),wash?5:1)
    assert.ok(!plan.at(x,z)&&!phys.wet(x,z))
    assert.ok(!phys.blocked(x,ground.at(x,z)+.02,z,.36))
    assert.ok(!plan.roads.at(x,z)?.some(r=>nearLine(x,z,r.p,r.w/2+.4)))
  }
  for(const yard of yards){
    const home=data.blocks.find(b=>b.id===yard.home)
    assert.equal(home.city.style,'home')
    assert.ok(nearLine(yard.x,yard.z,home.p,8))
    if(yard.wash){
      const car=site.cars.find(c=>Math.hypot(c.x-yard.x,c.z-yard.z)<.01)
      assert.equal(car.body,2)
      for(const v of [0,-.59,.59])check(local(car.x,car.z,car.a,-1.34,v),true)
    }else for(let i=0;i<360;i++){
      const {x,z,u,v,heading}=pass(yard,i/20)
      check([u,v],false)
      for(const a of [-.31,.31])for(const b of [-.4,.4])check(local(x,z,heading,a,b),false)
    }
  }
})
test('actual resident rigs reach the tools and disappear with bad weather',async t=>{
  const load=async name=>new GLTFLoader().parseAsync(Uint8Array.from(readFileSync(new URL('../public/assets/'+name+'.glb',import.meta.url))).buffer,'')
  const hatch=(await load('hatch')).scene
  const car=site.cars.find(c=>Math.hypot(c.x-449.003,c.z+730.939)<.01)
  hatch.applyMatrix4(car.matrix)
  hatch.updateMatrixWorld()
  const models=await Promise.all(['pedestrian','runner'].map(load))
  t.mock.method(GLTFLoader.prototype,'loadAsync',url=>load(url.split('/').pop().slice(0,-4)))
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
  t.after(()=>{delete globalThis.document})
  const scene=new Scene(),life=new YardLife(scene,phys,[models[0].scene,,,,models[1].scene],site)
  for(const yard of [yards[0],yards.at(-1)]){
    const p={...yard,elapsed:0},c=clear(1050)
    assert.ok(choreTime(yard,c))
    await life.load(yard)
    const {actor,tool}=life.actors.get(yard)
    let error=0
    for(let i=0;i<180;i++){
      p.elapsed=i/10
      life.update(p,c)
      assert.ok(actor.group.visible&&tool.visible)
      for(const side of yard.wash?[1]:[-1,1]){
        const hand=actor.bones[side===1?'HandR':'HandL'].getWorldPosition(new Vector3())
        const target=yard.wash?tool.getObjectByName('Sponge').getWorldPosition(new Vector3()):tool.localToWorld(new Vector3(side*.133,.97,.99))
        error=Math.max(error,hand.distanceTo(target))
      }
    }
    if(!yard.wash)assert.ok(tool.children.length<25)
    else for(let i=0;i<36;i++){
      p.elapsed=i/20
      life.update(p,c)
      const pad=tool.getObjectByName('Sponge').getWorldPosition(new Vector3())
      const dir=new Vector3(Math.cos(car.a),0,-Math.sin(car.a))
      const hit=new Raycaster(pad.addScaledVector(dir,-.2),dir).intersectObject(hatch)[0]
      assert.ok(Math.abs(hit.distance-.245)<.01,hit.distance)
    }
    assert.ok(error<(yard.wash?.10:.04))
    life.update(p,{...c,rain:1})
    assert.ok(!actor.group.visible&&!tool.visible)
  }
})
