// Node 24. Pair each live physics sample with the same solver and bodies
// at rest, skipping only the operator callback. This excludes scene draws,
// room loading, people and rig updates. Each sample covers two 120 Hz steps.
import assert from 'node:assert/strict'
import {Group} from 'three'
import {AudioService} from '../../../src/things/audio-system/index.ts'
import {Acoustics} from '../../../src/things/door-handling/acoustics.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
import {Leaf,bindPhysics} from '../../../src/things/door-handling/hinge.ts'
import {Linkage} from '../../../src/things/door-handling/pair.ts'
import {Telescope} from '../../../src/things/door-handling/telescope.ts'

function pair(slide){
  const s=new PhysicsService(),at={x:0,y:0,z:0,yaw:0}
  const player={id:'player',x:slide?0:-1.31,y:0,z:slide?2:.54,r:.30,h:1.74}
  const bodies=[player],events=[]
  const signal=e=>events.push(e)
  const sound={service:new AudioService()},surfaces=new Acoustics()
  let step,done,update
  if(slide){
    const panel={width:4.333,height:2.672,open:0,center:[0,0],y:.005,yaw:0,
      parts:Array.from({length:4},()=>new Group())}
    const bank=new Telescope({physics:{height:()=>0},sound},s,panel,'test',signal)
    const layout={b:{id:1},edges:{4:{door:{t:4,w:4.333}}}}
    update=()=>surfaces.update(sound.service,[],bank,layout)
    bank.resetApproach([{...player,z:2.1}])
    step=tick=>bank.step(tick,bodies)
    done=()=>{assert(panel.open>.48&&panel.open<.54);bank.dispose()}
  }else{
    const leaves=[1,-1].map(i=>new Leaf(at,i))
    leaves.forEach(l=>bindPhysics(s,l))
    const motor=new Linkage(leaves,sound,signal)
    update=()=>surfaces.update(sound.service,leaves)
    assert(motor.activate())
    step=tick=>motor.step(s,tick,bodies)
    done=()=>{assert(leaves.every(l=>l.q>0));motor.disengage();leaves.forEach(l=>l.dispose())}
  }
  const off=[],on=[],delta=[]
  function time(enabled){
    const remove=enabled?s.beforeStep((_,tick)=>step(tick)):undefined
    const start=performance.now()
    s.advance(1/60)
    if(enabled)update()
    const ms=performance.now()-start
    remove?.()
    return ms
  }
  for(let i=-5;i<20;i++){
    const inverse=i%2!==0
    const a=time(inverse),b=time(!inverse)
    if(i>=0){
      off.push(inverse?b:a);on.push(inverse?a:b);delta.push(inverse?a-b:b-a)
    }
  }
  done();surfaces.clear();sound.service.dispose();s.dispose()
  assert(!events.includes('blocked')&&!events.includes('failed'))
  const p95=times=>times.slice().sort((a,b)=>a-b)[18]
  return {off:p95(off),on:p95(on),difference:p95(on)-p95(off),pairedDelta:p95(delta),samples:{off,on}}
}
for(const slide of [false,true]){
  pair(slide)
  for(let run=1;run<=3;run++)console.log(JSON.stringify({site:slide?'AL':'EIT',run,...pair(slide)}))
}
