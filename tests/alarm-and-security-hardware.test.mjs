import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from '../src/things/alarm-and-security-hardware/fixture.ts'
import {create} from '../src/things/alarm-and-security-hardware/index.ts'
const station='porter/porter/double',sensor='porter/porter/detector'
test('two exits, clearance and isolation',()=>{
  const {fire,graph}=fixture(),events=[]
  fire.observe(e=>events.push(e))
  fire.advance(1.32)
  assert.ok(fire.pull(station,'player',1))
  assert.equal(fire.pull(station,'B',1),false)
  assert.deepEqual(events.map(e=>e.event),['pulled','fireChanged','evacuate','evacuate'])
  assert.equal(fire.snapshot('control').mode,'idle')
  assert.equal(graph.people[0].seated,false)
  fire.advance(.5)
  assert.equal(graph.people[0].x,-3.2)
  fire.advance(2.99)
  assert.equal(graph.people[1].outside,false)
  fire.advance(.01)
  assert.ok(graph.people.every(r=>r.outside))
  fire.advance(2.5)
  assert.ok(graph.people.every(r=>r.x===4))
  fire.advance(57.49)
  assert.equal(fire.snapshot('porter').mode,'alarm')
  fire.advance(.01)
  assert.equal(fire.snapshot('porter').mode,'idle')
  assert.equal(fire.device(station).latched,false)
})
test('stranded resident remains and retries',()=>{
  const {fire,block,graph}=fixture(),events=[]
  fire.observe(e=>events.push(e))
  block(true);fire.advance(1.32);fire.pull(station,'player',1);fire.advance(2.68)
  assert.equal(graph.people[1].x,-4.8)
  assert.equal(events.filter(e=>e.event==='stranded').length,1)
  block(false);fire.advance(1)
  assert.ok(graph.people[1].x> -4.8)
})
test('sensor hysteresis, persisted timer, independent reset',()=>{
  const {fire}=fixture()
  for(const v of [0,.299,.3,0,.3]){
    fire.sampleHazard(sensor,fire.time,v,20);fire.advance(v===.3?1:2)
    assert.equal(fire.snapshot('porter').mode,'idle')
  }
  const restored=create(fire.save())
  restored.advance(1)
  assert.equal(restored.device(sensor).detected,true)
  restored.sampleHazard(sensor,restored.time,.1,20);restored.advance(10)
  assert.equal(restored.device(sensor).detected,true)
  restored.sampleHazard(sensor,restored.time,.09,20);restored.advance(10)
  assert.equal(restored.device(sensor).detected,false)
  assert.equal(restored.snapshot('porter').mode,'alarm')
})
test('test expires without evacuation, real alarm supersedes it',()=>{
  const {fire,graph}=fixture()
  fire.test('porter');fire.advance(60)
  assert.equal(fire.snapshot('porter').mode,'idle')
  assert.ok(graph.people[0].seated)
  fire.test('porter');fire.advance(1);fire.pull(station,'player',1);fire.advance(59)
  assert.equal(fire.snapshot('porter').mode,'alarm')
})
test('mechanical latch survives outage and impaired handle refuses',()=>{
  const {fire}=fixture()
  fire.damagePart(station);assert.equal(fire.pull(station,'player',2),false)
  fire.repairPart(station);fire.setUtility('porter','absent')
  assert.ok(fire.pull(station,'player',3))
  assert.equal(fire.snapshot('porter').mode,'idle')
  fire.setUtility('porter','backup')
  assert.equal(fire.snapshot('porter').mode,'alarm')
})
test('read-only kitchen bridge survives rebuild',()=>{
  const {fire}=fixture()
  fire.legacy('alarm');fire.advance(2)
  const next=create(fire.save())
  next.legacy('fire');next.advance(8)
  assert.deepEqual(next.snapshot('lester').causes,['kitchen'])
  assert.deepEqual(next.snapshot('lester').journeys,[])
  next.legacy('secured')
  assert.equal(next.snapshot('lester').mode,'idle')
})

import {station as operate} from '../src/things/alarm-and-security-hardware/action.ts'
import {createResolver} from '../src/things/interaction-arbitration/index.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {wave} from '../src/things/alarm-and-security-hardware/audio.ts'
import {PerspectiveCamera,Matrix4} from 'three'
function reach(){
  const {fire,mounts}=fixture(),activity=createActivity(),events=[]
  activity.register('walker',{interact:0})
  const resolver=createResolver(activity)
  const action=operate('alarm',fire,mounts,()=>true,{})
  resolver.register(action.provider)
  resolver.subscribe(e=>events.push(e.event))
  const camera=new PerspectiveCamera(68,640/360,.1,100)
  camera.position.set(-19.438146,9.258219,39.030594)
  camera.lookAt(-23.46,7.938,38.45);camera.updateMatrixWorld()
  const view={width:640,height:360,actor:'player',item:'fists',feet:{x:-22.71,y:6.788,z:39.35},
    lens:camera.position,matrix:new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(),
    fov:68,clear:()=>true}
  assert.ok(resolver.present(view).interact)
  const edge=(down,repeat=false)=>resolver.input({slot:'interact',device:'keyboard',control:'KeyE',down,repeat})
  return {fire,events,view,resolver,edge,step:action.advance,pose:()=>action.pose(mounts[0])}
}
test('tap, hold, repeat and touch use the same contact timeline',()=>{
  for(const mode of ['tap','hold','touch']){
    const {fire,events,resolver,edge,step,pose}=reach()
    step(1)
    if(mode==='touch')resolver.tap(0,0,'finger','act')(0,0)
    else edge(true)
    step(.05)
    if(mode==='tap')edge(false)
    step(.07)
    assert.equal(events.at(-1),'contact')
    step(.04);assert.ok(Math.abs(pose().guard-.01)<1e-8)
    step(.16)
    assert.equal(fire.snapshot('porter').since,1.32)
    step(.28)
    if(mode==='hold'){edge(true,true);step(.4);edge(false)}
    assert.equal(events.filter(v=>v==='commit').length,1)
    assert.equal(events.filter(v=>v==='finish').length,1)
  }
})
test('obstruction before and after latch, range, facing and interruption',()=>{
  for(const t of [.31,.33]){
    const {fire,events,view,resolver,edge,step,pose}=reach()
    edge(true);edge(false);step(t)
    resolver.present({...view,clear:()=>false});step(.1)
    assert.equal(fire.device(station).latched,t>.32)
    if(t<.32){assert.equal(events.filter(x=>x==='miss').length,1);assert.ok(pose().guard<=1e-8)}
  }
  const {fire,view,resolver,edge,step}=reach()
  for(const feet of [{x:-23.5},{y:7.2},{z:41}])assert.ok(!resolver.resolve({...view,feet:{...view.feet,...feet}}).interact)
  resolver.present(view);edge(true);step(.31);resolver.cancel('unload');step(.5)
  assert.equal(fire.device(station).latched,false)
})
test('normalised original tones have three half-second bursts',()=>{
  for(const kind of ['horn','bell','domestic']){
    const rate=8000,pcm=wave(kind,rate)
    assert.equal(Math.max(...pcm.map(Math.abs)),1)
    for(let i=0;i<8;i++)assert.equal(pcm.slice(i*4000,(i+1)*4000).some(Boolean),[0,2,4].includes(i))
  }
})
test('test phase yields to real trip, maintenance needs matching revision and safe sensor',()=>{
  const {fire}=fixture()
  const lease=fire.bindOwner('fire',()=>{})
  assert.throws(()=>fire.bindOwner('fire',()=>{}))
  assert.equal(lease.command('porter',0,'test'),true)
  fire.advance(10);fire.pull(station,'player',1)
  const rev=fire.snapshot('porter').revision
  assert.equal(lease.command('porter',rev-1,'silence'),false)
  assert.equal(lease.command('porter',rev,'silence'),true)
  assert.equal(lease.command('porter',rev,'clear'),false)
  assert.equal(lease.command('porter',rev,'resetStation',station),true)
  fire.sampleHazard(sensor,fire.time,1,20);fire.advance(2)
  assert.equal(fire.snapshot('porter').mode,'alarm')
  assert.equal(fire.snapshot('porter').since,10)
  assert.equal(lease.command('porter',rev,'silence'),true)
  assert.equal(lease.command('porter',rev,'clear'),false)
  fire.sampleHazard(sensor,fire.time,0,20);fire.advance(10)
  assert.equal(lease.command('porter',rev,'clear'),true)
  lease.release()
  assert.equal(lease.command('porter',rev,'test'),false)
})
test('invalid samples and isolated observers cannot corrupt the panel',()=>{
  const {fire}=fixture()
  const saved=fire.save()
  for(const args of [[sensor,-1,1,20],[sensor,0,NaN,20],[sensor,0,.5,Infinity],['unknown',0,.5,20]]){
    assert.equal(fire.sampleHazard(...args),false)
  }
  assert.deepEqual(fire.save(),saved)
  fire.observe(e=>{e.causes.push('corrupt');throw Error('observer')})
  fire.pull(station,'player',1)
  assert.deepEqual(fire.snapshot('porter').causes,[station])
})
