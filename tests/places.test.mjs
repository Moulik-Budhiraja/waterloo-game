import test from 'node:test'
import assert from 'node:assert/strict'
import {plan} from './world.mjs'
import {Districts} from '../src/districts.ts'
import {places} from '../src/hud.ts'
import {local,nearLine} from '../src/geo.ts'

test('destination names follow their actual zones and do not extend through adjacent buildings',()=>{
  const d=new Districts(plan,places)
  for(const p of places)assert.equal(d.title(p.x,p.z),p.label)
  const l=plan.engineering
  assert.equal(d.title(...local(...l.origin,l.yaw,-1.273,74.15)),'Engineering 5')
  assert.equal(d.title(...local(...l.origin,l.yaw,22.291,-24.877)),'Engineering 6')
  assert.equal(d.title(323.28,-236),'University Shops Plaza')
  assert.equal(d.title(509.48,-311.52),'Campus Court')
})
test('no projected tree crowns grow through a covered walkway',()=>{
  for(const p of plan.paths){
    for(const [x,z,h] of plan.data.trees)assert.ok(!nearLine(x,z,p.points,p.width*.5+h*.353),'Tree in '+p.line.name)
  }
})
test('an unnamed arrival only defaults to campus inside Ring Road',()=>{
  const d=new Districts(plan,places)
  assert.equal(d.title(-145,105),'University of Waterloo')
  // Compact map dropped pin near Erb Street West, then the arrival HUD.
  for(const yaw of [undefined,0,Math.PI])assert.equal(d.title(1026.8688,732.3288,yaw),'Waterloo')
})
