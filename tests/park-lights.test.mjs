import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {distSq,local,segments} from '../src/geo.ts'
import {Air} from '../src/horizon.ts'
import {walkCycle,walkFoot} from '../src/park-plan.ts'
import {Physics} from '../src/physics.ts'
import {CampusProps} from '../src/site.ts'
import {mappedLights} from '../tools/park-assets.mjs'
import {data,plan,phys,labels} from './world.mjs'

test('the surveyed bases stand off the paths and rails, clear of tree trunks',()=>{
  assert.equal(mappedLights.length,135)
  assert.equal(new Set(mappedLights.map(v=>v[0])).size,135)
  for(const [id,x,z,,kind] of mappedLights){
    for(const route of plan.roads.at(x,z)||[]){
      if(!['bike','foot','road','rail','service'].includes(route.type)||route.sky)continue
      for(const [a,b] of segments(route.p))
        assert.ok(distSq(x,z,a,b)>(route.w*.5+.293)**2,'light on '+route.type+' '+id)
    }
    assert.ok(!data.trees.some(([u,v])=>Math.hypot(u-x,v-z)<.961),'lamp in tree '+id)
    if(kind!=='bridge')assert.ok(phys.outdoor.blocked(x,phys.height(x,z)+.127,z,.056,1.65))
  }
})

test('the three long trail approaches and every mapped light cast pools at night',()=>{
  const air=new Air()
  new CampusProps(new Physics(plan),{...labels,air},new Group())
  for(const [id,x,z] of mappedLights)assert.ok(air.illumination(x,z)>.54,'unlit lamp '+id)
  const south=data.streets.find(s=>s.type==='bike'&&s.name==='Laurel Trail'&&s.p[0][0]>1300)
  let samples=0
  for(const path of [walkCycle,walkFoot,south.p]){
    const values=[]
    for(const [a,,len,yaw] of segments(path))for(let i=0;i<len;i+=.439){
      const [x,z]=local(...a,yaw,i,0)
      assert.equal(air.person(x,z),0)
      const strength=air.illumination(x,z)
      assert.ok(strength>.014,'dark patch at '+[x,z])
      values.push(strength)
    }
    values.sort((a,b)=>a-b)
    assert.ok(values[Math.floor(values.length*.05)]>.049)
    assert.ok(values[values.length>>1]>.329)
    samples+=values.length
  }
  assert.ok(samples>2500)
  air.twilight.value=1
  for(const [,x,z] of mappedLights)assert.ok(air.person(x,z)>1)
})
