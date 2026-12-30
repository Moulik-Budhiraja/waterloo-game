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
for(const [kind,asset] of [['east','dog'],['west','dog'],['east','cat'],['steep','dog']])test(kind+' '+asset,async()=>{
  const {h,events,run,close}=await setup(kind,asset)
  h.move([kind==='west'?-.5:.5,0,0])
  const s=run(720)
  if(asset==='cat'||kind==='steep'){
    assert.ok(events.some(e=>e.kind==='blocked'))
    assert.ok(s.position[0]<(asset==='cat'?1.5:0))
  }else{
    near(s.position[0],kind==='west'?-1:2);near(s.position[1],kind==='west'?.25:.65)
  }
  close()
})
for(const cancel of [true,false])test('hop cancel '+cancel,async()=>{
  const {h,run,events,close}=await setup('hop','small')
  h.move([1,0,0]);h.play('hop');run(12)
  if(cancel)h.move([0,0,0])
  near(run(6).position[1],.29905);run(12)
  near(events.find(e=>e.kind==='contact').time,.25)
  near(run(6).position[0],cancel?-.75:-.7);close()
})
for(const drop of [false,true])test('climb drop '+drop,async()=>{
  const {h,run,lab,close}=await setup('climb','small')
  h.move([0,.4,0]);run(42)
  if(drop){
    lab.remove()
    const s=run(1)
    assert.equal(s.mode,'fall');assert.deepEqual(s.locks,{})
    assert.equal(run(45).mode,'ground')
  }else {const end=run(42);near(end.sockets.pelvis.position[1],.78);near(end.phase,0)}
  close()
})
for(const kind of ['swim','ice','turn'])test(kind,async()=>{
  const {h,run,lab,close}=await setup(kind,'bird')
  lab.depth(.225);h.move([kind==='turn'?0:.5,0,0],kind==='turn'?Math.PI:Math.PI/2)
  if(kind==='turn'){
    near(run(33).yaw,Math.PI/2,.001);near(run(54).yaw,Math.PI)
  }else{
    const s=run(120);near(s.position[0],-.5)
    if(kind==='ice')assert.equal(s.mode,'ground')
    else{
      near(s.sockets.sternum.position[1],.505);near(s.phase,0)
      h.move([0,0,0]);lab.depth(.20);assert.equal(run(30).mode,'swim')
      lab.depth(.1625);assert.equal(run(1).mode,'ground')
    }
  }
  close()
})
test('pre-launch cancel settles, no airborne interval',async()=>{
  const {h,run,events,close}=await setup('hop','small')
  h.move([1,0,0]);const action=h.play('hop')
  run(3);h.cancel(action.serial)
  const s=run(36)
  near(s.position[0],-.975);assert.equal(s.mode,'ground')
  assert.equal(events.filter(e=>e.kind==='cancelled').length,1)
  close()
})
test('climb release drops once and callbacks see the committed pose',async()=>{
  const {h,run,events,close}=await setup('climb','small')
  const command=h.move([0,.4,0])
  run(15)
  const observed=[]
  h.subscribe(e=>{if(e.kind==='miss')observed.push(h.read().mode)})
  h.cancel(command.serial);run(60)
  assert.deepEqual(observed,['fall'])
  assert.equal(events.filter(e=>e.kind==='landed').length,1)
  close()
})
test('current is applied once to a stationary swimmer',async()=>{
  const p=new PhysicsService(),animals=service(new Scene(),p)
  const h=animals.bind('drift',{asset:'dog',position:[0,0,0],yaw:0,swim:true,
    water:()=>({depth:.6,height:.6,current:[.12,0,-.3]})},20)
  await h.ready;p.advance(1)
  near(h.read().position[0],.12);near(h.read().position[2],-.3)
  assert.ok(h.socket('mouth').position[1]>.6)
  animals.dispose();p.dispose()
})
