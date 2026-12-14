import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BoxGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Group} from 'three'
import {archive,records} from '../tools/survey/registration-3d.mjs'
import {observer,witnesses,verifyVisibility,summarize,onTarget} from '../tools/survey/occlusion.mjs'
import {GLASS} from '../src/mesh.ts'
import {plan} from './world.mjs'

test('occlusion follows transformed opaque geometry, skips windows, and stops at the target',()=>{
  const marks=[0,8,16,24,32].map(x=>({eye:[x,2,0],point:[x,2,22]}))
  const trace=observer(marks)
  const add=(x,z,material,name)=>{
    const root=new Group(),g=new BoxGeometry(1,4,.12)
    if(material)g.setAttribute('surface',new Float32BufferAttribute(new Array(g.attributes.position.count).fill(material),1))
    root.position.set(x,2,z)
    root.add(new Mesh(g,new MeshBasicMaterial()))
    trace.mesh(root,name)
    g.dispose()
  }
  add(0,13,0,'far')
  add(0,8,0,'near')
  add(8,12,GLASS,'pane')
  add(16,26,0,'behind')
  add(24,21.9,0,'return')
  add(32,11,0,'second')
  assert.deepEqual(trace.result().map(r=>r.hit?.who),['near',undefined,undefined,undefined,'second'])
})

test('held-out campus views retain a clear line to visible landmarks',()=>{
  const sites=records.filter(r=>['sevenSouth','sevenLens','eitCart','eitLoad','eitMine','eyeDesk','shopNuri','westFace'].includes(r.tag))
  assert.equal(sites.length,8)
  const samples=witnesses(sites,JSON.parse(readFileSync(archive)))
  assert.ok(samples.length>300)
  const model=verifyVisibility(plan,samples)
  const report=summarize(model)
  for(const r of sites){
    assert.ok(report[r.tag].reserved>0,r.tag)
    assert.equal(report[r.tag].solid,0,r.tag+' through opaque geometry')
    assert.equal(report[r.tag].missed,0,r.tag+' held-out obstruction')
  }
})

test('The PAS annex is hidden in the aerial view and the two Lazeez vent caps are visible from the street',()=>{
  const sites=records.filter(r=>['shopNorth','pasFlight'].includes(r.tag))
  const marks=witnesses(sites,JSON.parse(readFileSync(archive)))
  const report=summarize(verifyVisibility(plan,marks))
  assert.equal(report.pasFlight.hidden,1)
  assert.equal(report.pasFlight.unexpectedView,0)
  assert.equal(report.shopNorth.fixture,8)
  assert.equal(report.shopNorth.obstructed,0)
  const hood=marks.find(q=>q.key==='hood')
  const point=hood.point.slice()
  point[1]-=.2
  const hit={material:hood.target.surface,xyz:point}
  assert.ok(onTarget({...hood,hit}))
  assert.ok(!onTarget({...hood,hit:{...hit,material:GLASS}}))
  point[2]+=1.1
  assert.ok(!onTarget({...hood,hit}))
  const hidden=marks.find(q=>q.hidden)
  assert.equal(summarize([hidden]).pasFlight.unexpectedView,1)
})
