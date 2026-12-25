import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'

export function verify(station,trace){
  const index=station==='B'?1:0,at=t=>trace.find(s=>s.elapsed===t)
  const root=t=>new Vector3().fromArray(at(t).feet).setY(0)
  const near=(a,b,eps=.00001)=>assert(Math.abs(a-b)<eps,a+' vs '+b)
  const pivot=t=>new Vector3(-.004,-.094,-.2).applyMatrix4(new Matrix4().fromArray(at(t).pose.FootL.elements))
  const s=at(700),end=at(1000)
  assert.equal(at(0).offer.label,'Start the microwave')
  near(Math.hypot(...at(0).projection),43.46,1)
  assert.equal(Object.keys(s.pose).length,18)
  near(root(250).distanceTo(root(0)),.15)
  near(at(250).heading,2.81540430646)
  assert(pivot(150).distanceTo(pivot(250))<.005)
  near(root(400).distanceTo(root(0)),.30)
  near(at(400).heading,2.96540430646)
  const target=new Vector3().fromArray(s.state.target)
  const clearance=new Vector3(0,-.1,.12).applyAxisAngle(new Vector3(0,1,0),s.heading).add(target)
  assert(clearance.distanceTo(new Vector3().fromArray(at(500).pad))<.005)
  assert.deepEqual(at(699).lamps,[false,false])
  assert.equal(at(699).notes.length,0)
  assert.deepEqual(s.lamps,[index===0,index===1])
  assert(s.last.position<=.005&&s.last.angle<=.05236&&s.last.gap>=-.001&&s.last.gap<=.002)
  assert(s.last.inside&&s.last.clear)
  assert.deepEqual(end.events.map(e=>[e.type,e.ms]),[['begin',100],['plant',400],['contact',700],['commit',700],['finish',1000]])
  assert.deepEqual(end.resolver.filter(e=>e.serial===s.state.serial).map(e=>e.event),['begin','contact','commit','finish'])
  assert(!end.state&&!end.action)
  for(const sample of trace){
    assert.equal(sample.bowls[1-index],0)
    near(sample.chase[0],2.96540430646,.001)
    near(sample.chase[1],.35,.001)
  }
  assert(at(1200).bowls[index]>0)
  assert.deepEqual(end.notes.map(([f,t])=>[f,Math.round((t-end.origin)*1000)]),[[1272,707],[1196,4847],[1196,5073],[1196,5299]])
  assert.deepEqual(at(4817).lamps,[false,false])
  assert.deepEqual(at(4847).bowls,at(5300).bowls)
  console.log(station,'passed',s.last,'pivot drift',pivot(150).distanceTo(pivot(250)))
}
