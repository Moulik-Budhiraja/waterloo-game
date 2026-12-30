// Same two registered straps, solver, light buffer and visitors in each
// pair. Time retraction and publication independently of scene rendering.
import {strict as assert} from 'node:assert'
import {Mesh,Scene,BufferGeometry,Float32BufferAttribute} from 'three'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
import {Desk} from '../../../src/things/door-handling/desk.ts'
import {pacLamps} from '../../../src/life-desk.ts'
import {local} from '../../../src/geo.ts'

function run(){
  const solver=new PhysicsService(),mesh=new Mesh()
  const room={body:new BufferGeometry(),yaw:0,y:0,world:(x,z)=>[x,z]}
  room.body.setAttribute('color',new Float32BufferAttribute(new Float32Array(216),3))
  room.body.setAttribute('surface',new Float32BufferAttribute(new Float32Array(72),1))
  pacLamps.set(room,[[0,24],[24,48],[48,72]])
  const ctx={scene:new Scene(),physics:{bodies:solver},sound:{}}
  let actors=[]
  const desk=new Desk(ctx,room,mesh,()=>'valid',()=>{},()=>actors)
  actors=desk.pads.map(({at},i)=>{
    const [x,z]=local(at.x,at.z,at.yaw,0,.96)
    return {x,y:at.y,z,r:.3,h:1.74,id:'resident'+i}
  })
  const off=[],on=[],delta=[]
  // Use two independent solver clocks and alternate their order per pair.
  // Off keeps two stationary belt bodies and never enters the drive path.
  const baseline=new PhysicsService()
  for(const pad of desk.pads){
    const {x,y,z,yaw}=pad.at
    const b=baseline.registerBody({owner:'door-handling',id:pad.key,mode:'driven',level:1,position:[x,y+.85,z],
      orientation:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)],accepts:['solid','thrown','car'],
      parts:[{id:'belt',shape:{kind:'box',half:[1.169/2,.025,.002]}}]})
    assert(b.ok)
  }
  function measure(s){
    const t=performance.now()
    s.advance(1/60)
    return performance.now()-t
  }
  for(let i=-5;i<20;i++){
    if(i===0)desk.pads.forEach((p,j)=>p.answer(actors[j].id,solver.time,'valid'))
    const flip=i%2!==0
    const a=measure(flip?solver:baseline),b=measure(flip?baseline:solver)
    if(i>=0){off.push(flip?b:a);on.push(flip?a:b);delta.push(flip?a-b:b-a)}
  }
  assert(desk.pads.every(p=>Math.abs(p.q-40/42)<1e-8))
  desk.dispose();solver.dispose();baseline.dispose()
  const p95=a=>a.slice().sort((a,b)=>a-b)[18]
  return {off:p95(off),on:p95(on),difference:p95(on)-p95(off),pairedDelta:p95(delta),samples:{off,on}}
}
run()
for(let i=0;i<3;i++)console.log(JSON.stringify(run()))
