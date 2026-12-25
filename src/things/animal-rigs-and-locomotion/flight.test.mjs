import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {readFileSync} from 'node:fs'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {service} from './service.ts'
import {fixture} from './fixtures.ts'

global.fetch=async path=>new Response(readFileSync('public'+path))
const near=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,a+' expected '+b)
async function setup(kind,asset){
  const solver=new PhysicsService(),scene=new Scene(),animals=service(scene,solver)
  const lab=fixture(solver,new Group(),[0,0,0],kind),events=[]
  const h=animals.bind('g',{...lab.rig,asset},1)
  await h.ready;h.subscribe(e=>events.push(e))
  const run=t=>{
    for(let i=0;i<t;i++){
      solver.advance(1/120)
      const s=h.read()
      for(const [id,lock] of Object.entries(s.locks)){
        const p=s.sockets[id].position
        for(let j=0;j<3;j++)near(p[j],lock[j],.003)
      }
    }
    return h.read()
  }
  return {h,lab,events,run,close(){animals.dispose();lab.dispose();solver.dispose()}}
}
for(const kind of ['flight','early','late','buffer','pane','open','splash','roost'])test(kind,async()=>{
  const {h,lab,events,run,close}=await setup(kind,'bird')
  if(kind==='open'){
    assert.equal(h.fly(lab.path).status,'refused')
    lab.barrier(false)
  }
  const cmd=h.fly(lab.path)
  assert.equal(cmd.status,'accepted')
  if(kind==='roost'){
    assert.equal(Object.keys(h.read().locks).length,2)
    assert.deepEqual(run(1).locks,{})
    near(run(35).position[1],1)
    assert.equal(events.filter(e=>e.kind==='lift'&&e.time===0).length,2)
  }else if(kind==='early'){
    run(3);h.cancel(cmd.serial);assert.equal(run(1).mode,'ground')
    assert.deepEqual(events.map(e=>e.kind),['accepted','load','cancelled','end'])
  }else{
    assert.equal(run(6).mode,'flight')
    run(6)
    if(kind==='late')h.cancel(cmd.serial)
    assert.equal(run(42).mode,'glide')
    near(h.read().sockets.ltip.position[1],1.5+.7*Math.sin(Math.PI/36))
    run(37)
    if(kind==='pane')lab.barrier(true)
    run(5)
    if(kind==='buffer')assert.equal(h.move([.5,0,0]).status,'buffered')
    const at=run(24)
    if(kind==='pane'){
      assert.ok(at.position[0]<1.4)
      assert.ok(events.some(e=>e.kind==='routeRequired'))
      assert.ok(!events.some(e=>e.kind==='contact'))
      assert.equal(run(200).mode,'ground')
    }else{
      assert.equal(at.mode,'fold')
      near(events.find(e=>e.kind==='flare').time,.76)
      near(events.find(e=>e.kind==='landed').time,1)
      assert.equal(run(44).mode,kind==='splash'?'swim':'ground')
      near(events.find(e=>e.kind==='end').time,1.36)
      near(run(12).position[0],kind==='buffer'?2.05:2)
    }
  }
  close()
})
test('reject invalid paths before committing a load',async()=>{
  const {h,lab,events,close}=await setup('flight','bird')
  for(const [i,value] of [[1,0],[1,Infinity],[1,.051]]){
    const path=structuredClone(lab.path)
    path.keys[i].time=value
    assert.equal(h.fly(path).status,'refused')
  }
  lab.path.keys.at(-1).position[1]+=.006
  assert.equal(h.fly(lab.path).status,'refused')
  assert.deepEqual(events,[])
  close()
})
test('measured wing excursion, delayed wrist, trailing feet and pitch',async()=>{
  const {h,lab,run,close}=await setup('flight','bird')
  h.fly(lab.path)
  const angle=(a,b)=>Math.asin((b.position[1]-a.position[1])/Math.hypot(...b.position.map((v,i)=>v-a.position[i])))*180/Math.PI
  const high=run(6).sockets
  near(angle(high.lwing,high.lforewing),60)
  near(angle(high.rwing,high.rforewing),60)
  const low=run(12).sockets
  assert.ok(angle(low.lwing,low.lforewing)>-40) // shortened first stroke above the deck
  const second=run(24).sockets
  near(angle(second.lwing,second.lforewing),-40)
  assert.ok(low.lh.position[0]<low.pelvis.position[0]-.18)
  const lag=run(3).sockets
  near(angle(lag.lwrist,lag.ltip),-40)
  const hit=run(75).sockets
  near(angle(hit.pelvis,hit.sternum),20)
  near(hit.lh.position[1],.25)
  near(run(22).sockets.pelvis.position[1],.475,.001)
  close()
})
test('credited load launches immediately and consumes only the last buffered move',async()=>{
  const {h,lab,run,events,close}=await setup('flight','bird')
  const path=lab.path
  path.loaded=true
  for(const k of path.keys)k.time-=.05
  h.fly(path)
  assert.equal(run(1).mode,'flight')
  assert.ok(!events.some(e=>e.kind==='load'))
  near(events.find(e=>e.kind==='lift').time,0)
  run(100);h.move([1,0,0]);h.move([0,0,0])
  near(run(85).position[0],2)
  close()
})
test('swimming start uses a kick and releases buoyancy at separation',async()=>{
  const {h,lab,run,close}=await setup('swim','bird')
  lab.depth(.3)
  const s=run(1)
  assert.equal(s.mode,'swim')
  const path=lab.path
  path.keys[0].position=s.position
  path.keys.at(-1).position[1]=.55;path.target='water'
  assert.equal(h.fly(path).status,'accepted')
  assert.equal(run(3).mode,'kick')
  assert.equal(run(3).mode,'flight')
  assert.ok(run(25).position[1]>.8)
  near(run(89).sockets.sternum.position[1],.58)
  assert.equal(run(45).mode,'swim')
  close()
})
test('after release an earlier safe approach can replace the remaining path',async()=>{
  const {h,lab,run,events,close}=await setup('flight','bird')
  const a=h.fly(lab.path)
  run(12);h.cancel(a.serial)
  const s=run(1)
  assert.equal(events.find(e=>e.kind==='routeRequired').part,'early landing')
  assert.equal(h.fly({keys:[{time:0,position:s.position},{time:.4,position:[0,.25,-5]}]}).status,'accepted')
  near(run(48).position[0],0)
  assert.equal(events.filter(e=>e.kind==='load').length,1)
  assert.equal(events.filter(e=>e.kind==='accepted').length,1)
  close()
})
