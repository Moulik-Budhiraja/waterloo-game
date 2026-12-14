import test from 'node:test'
import assert from 'node:assert/strict'
import {where,navigation,plan} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {local} from '../src/geo.ts'
import {dcWorld} from '../src/davis-plan.ts'

function bothWays(points){
  const route=points.map(([x,z])=>[x,z,'DC',1])
  walk(route)
  walk(route.reverse())
}
test('both splayed lecture halls can be entered past the lectern to the centre aisle',()=>{
  for(const s of [-1,1]){
    bothWays([[20,-53.263],[23.483,-53.263],[23.483,-55.692],[25.496,-55.692],[25.496,-59.56],[34.768,-59.56]].map(([x,z])=>[21.908+x*s,z]))
  }
})
test('the DC-to-CIM route uses two distinct elevated decks',()=>{
  const left=plan.paths.filter(p=>p.line.name?.startsWith('DC to CIM')).sort((a,b)=>a.ends[0].level-b.ends[0].level)
  assert.equal(left.length,2)
  for(const i of [0,1]){
    const a=left[0].ends[i],b=left[1].ends[i]
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01)
    assert.ok(b.y-a.y>3.6)
    assert.deepEqual([a.level,b.level],[2,3])
  }
})
test('CIM ground level connects to the Engineering 3 workshop floor in both directions',()=>{
  const cim=floor(where('CIM'),1),e3=floor(where('E3'),2)
  const route=[[54.812,87.565,'CIM',1],[61.909,87.565,'CIM',1],[64.621,87.565,'E3',2]]
  walk(route)
  walk(route.reverse().map(([x,z,ref,n])=>[...e3.toRoom(cim.world(x,z)),ref,n]))
})
test('library gates, quiet study, lecture seating and the two carrel aisles connect to Ring Road',()=>{
  const r=floor(where('DC'),1),nav=navigation(r,.183)
  for(const p of [[25.23,-40.221],[24.083,-35.943],[29.293,-35.947],[26.608,-23.495],[16.853,-17.911],[2.508,17.131],[6.658,13.227],[54.161,-59.557],[-10.27,-59.557]]){
    assert.equal(nav.component(p),nav.main,'Disconnected at '+p)
  }
})
