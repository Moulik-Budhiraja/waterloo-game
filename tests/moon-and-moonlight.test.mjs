import test from 'node:test'
import assert from 'node:assert/strict'
import {face,lifetime,readMoon} from '../src/things/moon-and-moonlight/index.ts'
import {dot} from '../src/things/sky-and-atmosphere/optics.ts'
import {position} from '../src/things/sun-moon-ephemeris/orbits.ts'
import {observer} from '../src/things/sun-moon-ephemeris/index.ts'

const point={x:588.2,y:-2.1355,z:172.3}
const ephemeris={at(p,t){const {latitude,longitude}=observer(p);return position(t,latitude,longitude)}}
const up=[0,1,0],east=[1,0,0],down=[0,-1,0]
const near=(a,b,tolerance=1e-5)=>assert.ok(Math.abs(a-b)<tolerance,[a,b].join(' vs '))
test('Waterloo Park angular diameters follow distance and the projected clock',()=>{
  for(const [date,size,lit] of [['17T19:30',4.595,.5612755],['24T00:00',4.981,.99910547]]){
    const instant=Date.parse('2026-12-'+date+'Z')
    const input={...ephemeris.at(point,instant),point,moonPhase:0,cloud:.5,environmentRevision:3,skyGeneration:1}
    const s=readMoon(ephemeris,input,true)
    near(540*Math.tan(s.moonDiameterDeg*Math.PI/360)/Math.tan(28*Math.PI/180),size,.002)
    near(s.illuminated,lit)
    assert.equal(s.moonPhase,0)
    assert.equal(s.transmission,.75)
    assert.ok(Object.isFrozen(s.point)&&Object.isFrozen(s.north))
    for(const patch of [{cloud:2},{instant:0},{instant:instant+.5},{moonPhase:1},{point:{...point,z:Infinity}}])
      assert.throws(()=>readMoon(ephemeris,{...input,...patch}),RangeError)
  }
})
test('opposing quarters, pole guard, zenith, nadir and distance limits',()=>{
  for(const [sun,f] of [[up,0],[east,.5],[down,1],[[-1,0,0],.5]])near(face(up,sun,60,43).illuminated,f)
  for(const m of [up,down,[0,0,-1],east]){
    const s=face(m,east,60,0)
    near(dot(s.north,m),0);near(dot(s.right,m),0);near(dot(s.right,s.north),0)
    near(Math.hypot(...s.right),1);near(s.tint[1],.4825)
  }
  near(face(up,east,54.9179,43).moonDiameterDeg,.5684,.0001)
  near(face(up,east,65.6153,43).moonDiameterDeg,.4757,.0001)
  for(const args of [[up,east,Infinity,43],[[0,0,0],east,60,43],[up,east,60,43,-1]])
    assert.throws(()=>face(...args),RangeError)
})
test('failure unwinds, duplicates reject, loss invalidates before cleanup and late completion',()=>{
  const life=lifetime()
  let stale,removed=0
  const add=valid=>{stale=valid;return ()=>{assert.equal(valid(),false);removed++}}
  assert.throws(()=>life.start(add,()=>{throw Error('failed link')}))
  life.start(add,()=>{})
  assert.throws(()=>life.start(add,()=>{}))
  const old=stale
  life.stop();life.stop()
  life.start(add,()=>{})
  assert.equal(old(),false)
  assert.equal(stale(),true)
  life.stop()
  assert.equal(removed,3)
})
