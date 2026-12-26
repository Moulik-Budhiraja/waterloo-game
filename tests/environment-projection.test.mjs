import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferAttribute,Group,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
import {roofs} from '../src/things/environment-state/geometry.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {outlook,waterlooSun} from '../src/weather.ts'

const open={exposure:'open',clearSky:true}
const opaque={exposure:'covered',clearSky:false}
const glass={exposure:'covered',clearSky:true}
const panel=()=>new Mesh(new PlaneGeometry(3,3).rotateX(-Math.PI/2),new MeshBasicMaterial())

test('roof moves within a cell, crosses a seam and leaves an overlapping set of roots',()=>{
  const root=new Group(),branch=new Group(),a=panel(),b=panel()
  root.add(branch,b)
  branch.add(a)
  a.position.set(6,3,-6)
  b.position.set(12,3,-12)
  const groups=new Set([root,branch]),index=roofs(groups)
  const read=(x,z)=>index.sample({x,z,y:0})
  let revision=index.sync()
  assert.equal(revision,2)
  assert.deepEqual(read(6,-6),opaque)
  for(const [x,z] of [[9,-6],[32,-6],[34,-6],[34,-32],[-32,-32],[-32,32]]){
    const old=a.position.clone()
    a.position.set(x,3,z)
    assert.equal(index.sync(),++revision)
    assert.equal(index.sync(),revision)
    assert.deepEqual(read(old.x,old.z),open)
    assert.deepEqual(read(x,z),opaque)
    assert.deepEqual(read(12,-12),opaque)
  }
  a.material.transparent=true
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(-32,32),glass)
  root.remove(b)
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(12,-12),open)
  root.remove(branch)
  assert.equal(index.sync(),revision)
  groups.delete(branch)
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(-32,32),open)
  groups.add(branch)
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(-32,32),glass)
  branch.rotation.z=Math.PI/2
  assert.equal(index.sync(),++revision)
  assert.deepEqual(read(-32,32),open)
  index.stop()
})

test('world-space roof sampling follows buffer edits, custom getters, ranges and eviction',()=>{
  const m=panel(),g=m.geometry
  g.translate(5,4,5)
  const index=roofs(new Set([m]))
  const check=(expected,x=5)=>{
    index.sync()
    const p={x,y:1,z:5}
    assert.deepEqual(index.sample(p),expected)
    index.evict()
    assert.deepEqual(index.sample(p),expected)
  }
  check(opaque)
  const position=g.attributes.position
  for(let i=0;i<position.count;i++)position.setX(i,position.getX(i)+4)
  position.needsUpdate=true
  check(open)
  check(opaque,9)
  class Shifted extends BufferAttribute{
    getX(i){return super.getX(i)-4}
  }
  g.setAttribute('position',new Shifted(position.array.slice(),3))
  check(opaque)
  g.setDrawRange(0,0)
  check(open)
  g.setDrawRange(0,Infinity)
  check(opaque)
  m.geometry=g.toNonIndexed()
  m.geometry.setAttribute('position',new BufferAttribute(m.geometry.attributes.position.array,3))
  check(opaque,9)
  m.geometry.index=null
  m.visible=false
  check(opaque,9)
  index.stop()
})

test('same-instant light publications still read mutable providers and apply local pins in order',()=>{
  const instant=1791306000000,raw=outlook(waterlooSun(instant),null,'Clear')
  const env=createEnvironment(createClock(instant),()=>raw)
  const p={x:1,y:1,z:1,surface:'deck'}
  const calls=[],events=[],weather={wetness:.9,snowDepthM:.1,ice:.2},wind={wind:[1,2]}
  let lamp=.6
  env.register('air','wind-field',s=>{calls.push(['wind',s.revision]);return wind})
  env.register('layer','surface-weather-layer',s=>{calls.push(['layer',...s.wind]);return weather})
  env.register('lamps','light',s=>{calls.push(['light',s.wetness,s.ice]);return {light:lamp}})
  env.replacePins('case',{global:{sun:[0,-1,0]},local:[{surface:'deck',values:{ice:.4,wind:[3,4]}}]})
  env.subscribe('observer',notice=>events.push([notice,env.at(p)]))
  const previous=env.current()
  env.invalidate('lamps')
  weather.wetness=.3;weather.ice=.1;wind.wind[0]=5;lamp=.8
  env.invalidate('lamps')
  for(const [i,[notice,s]] of events.entries()){
    const revision=previous.revision+i+1
    assert.deepEqual(notice,{oldRevision:revision-1,revision,instant,changed:['surface']})
    assert.ok(Object.isFrozen(notice)&&Object.isFrozen(s)&&Object.isFrozen(s.origins))
    assert.equal(s.revision,revision)
    assert.equal(s.wetness,i?.3:.9)
    assert.equal(s.ice,.4)
    assert.equal(s.origins.ice,'pin')
    assert.equal(s.origins.wetness,'provider')
    assert.equal(s.light,i?.8:.6)
    assert.deepEqual(calls.slice(i*3,i*3+3),[['wind',revision],['layer',3,4],['light',i?.3:.9,.4]])
  }
  assert.equal(events.length,2)
  assert.equal(calls.length,6)
  env.clearPins('case')
  assert.deepEqual(env.at(p).wind,[5,2])
  assert.equal(env.at(p).ice,.1)
  lamp=2
  env.invalidate('lamps')
  assert.deepEqual(env.trace().failures,['lamps'])
  lamp=.5
  env.invalidate('lamps')
  assert.deepEqual(env.trace().failures,[])
  env.stop()
})

test('each local provider sees its own frozen reading and the preceding provider values',()=>{
  const instant=1791306000000,raw=outlook(waterlooSun(instant),null,'Clear')
  const env=createEnvironment(createClock(instant),()=>raw)
  const reads=[],wind=[3,4]
  env.register('wind','wind-field',s=>{reads.push(s);return {wind}})
  env.register('surface','surface-weather-layer',s=>{reads.push(s);return {wetness:.8}})
  env.register('lamp','light',s=>{reads.push(s);return {light:.2}})
  const p={x:0,y:2,z:3}
  const first=env.at(p)
  wind[0]=-1
  const second=env.at(p)
  assert.equal(reads.length,6)
  assert.deepEqual(reads[1].wind,[3,4])
  assert.deepEqual(reads[4].wind,[-1,4])
  assert.equal(reads[1].origins.wind,'provider')
  assert.equal(reads[2].origins.wetness,'provider')
  assert.equal(reads[2].wetness,.8)
  assert.equal(first.origins.light,'provider')
  assert.notEqual(first.origins,reads[2].origins)
  for(const sample of [env.current(),...reads,first,second]){
    for(const field of [sample,sample.origins,sample.estimates,sample.wind,sample.sun,sample.moonDirection])
      assert.ok(Object.isFrozen(field))
    assert.throws(()=>sample.estimates.push('ice'),TypeError)
    assert.throws(()=>{sample.origins.wind='pin'},TypeError)
  }
  env.stop()
})
