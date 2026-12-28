import assert from 'node:assert/strict'
import test from 'node:test'
import {Grid} from '../src/geo.ts'
import {outlook,waterlooSun} from '../src/weather.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {ground} from '../src/things/environment-state/local.ts'
import {install} from '../src/things/surface-weather-layer/service.ts'
import {distance,retention,transmission} from '../src/things/surface-weather-layer/film.ts'

function rain(t,nearby){
  const clock=createClock(Date.UTC(2026,6,20,16)),abort=new AbortController()
  let roof=false,visits=0
  const env=createEnvironment(clock,()=>outlook(waterlooSun(clock.now().instant),null,'Rain'),undefined,{
    site(){visits++;return {exposure:roof?'covered':'open'}}
  })
  const p={x:41.9,y:2,z:41.9,level:'ground',part:'lawn',owner:'ground-surfaces',triangle:'a/3',
    run:'grass',code:1,normal:{x:.2,y:1,z:-.1}}
  const index={groundAt:()=>p,groundChanged:()=>()=>{}}
  const layer=install(env,index,nearby,abort.signal,()=>clock.now().instant,async()=>{})
  t.after(()=>{abort.abort();layer.stop();env.stop();clock.stop()})
  env.replacePins('summer',{celsius:14})
  const seen=[]
  layer.service.contribute('snow','snowDepthM',hit=>{seen.push(hit);return null},{fullField:true})
  return {p,clock,env,service:layer.service,seen,visits:()=>visits,roof:value=>{roof=value}}
}

test('stationary plants see every roof change and keep independent frozen estimates',t=>{
  const {p,service,seen,visits,roof}=rain(t,()=>[])
  const wet=service.coating(p)
  assert(wet.wetness>0)
  roof(true)
  assert.equal(service.coating(p).wetness,0)
  roof(false)
  assert.deepEqual(service.coating(p),wet)
  assert.equal(visits(),3)
  for(const k of ['world','normal','rest','drainage','provenance']){
    assert.notEqual(seen[0][k],seen[2][k])
    assert(Object.isFrozen(seen[0][k]))
  }
  const previous=seen[0]
  p.normal.y=.7
  for(const [x,z,seed] of [[41.95,41.95,17],[-.02,-.01,13],[-.02,-.01,37],[-.02,-.01,17]]){
    Object.assign(p,{x,z,seed})
    service.coating(p)
    assert.equal(seen.at(-1).T,retention(distance(x,z,seed)))
    assert.equal(seen.at(-1).key,ground(x,z))
  }
  assert.deepEqual(previous.world,[41.9,2,41.9])
  p.x=NaN
  assert.throws(()=>service.coating(p),RangeError)
})

test('a live tree grid preserves throughfall order, edits and custom providers',t=>{
  const woods={grid:new Grid(42)}
  const {p,service,seen}=rain(t,woods)
  const trees=[]
  for(const [x,z] of [[42.4,41.8],[41.6,41.6],[41.7,42.1],[42.2,42.5]]){
    const tree={row:trees.length,x,y:1,z,h:8,type:0,sx:1,sz:.7,turn:.21}
    woods.grid.add(tree,x,z)
    trees.push(tree)
  }
  function check(){
    service.coating(p)
    assert.equal(seen.at(-1).throughfall,transmission(p,woods.grid.around(p.x,p.z,32),p.tree))
  }
  check()
  trees[0].foliage=.3;trees[1].turn=.8;trees[2].crown={rx:2,rz:1.5,throughfall:.4}
  p.tree=3
  check()
  woods.grid.cells.clear()
  check()
  woods.grid=new Grid(7)
  woods.grid.add(trees[0],trees[0].x,trees[0].z)
  check()
  let calls=0
  woods.grid.around=function*(){calls++;yield trees[2]}
  service.coating(p)
  assert.equal(calls,1)
  assert.equal(seen.at(-1).throughfall,transmission(p,[trees[2]]))
})

test('a motion path introduced after the first coating replaces the live deposits',t=>{
  const {p,service}=rain(t,()=>[])
  assert(service.coating(p).wetness>0)
  const surface=ground(p.x,p.z)
  service.move({...p,surface,rest:[p.x,p.y,p.z]},{fracture:true})
  assert.equal(service.coating(p).wetness,0)
  p.x+=.01
  assert(service.coating(p).wetness>0)
  service.correct([{surface,values:{wetness:.37}}])
  assert.equal(service.coating(p).wetness,.37)
})
