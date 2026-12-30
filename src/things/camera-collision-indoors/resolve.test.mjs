import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {CameraMesh} from '../../camera-mesh.ts'
import {Resolver} from './resolve.ts'
import {radius,triangles} from './sweep.ts'

const near=(a,b)=>assert(Math.abs(a-b)<.001,a+' != '+b)
const world={cameraLimit:(...args)=>args[6]}
const anchor=new Vector3(0,1.6,0)
const q={anchor,head:anchor.clone(),pivot:new Vector3(0,1.96,0),eye:new Vector3(.42,1.96,3.35),
  direction:new Vector3(0,0,-1),side:.42,distance:3.35,aspect:16/9,field:56,near:.052,dt:1/60,snap:true}
test('near hull protects an interior sliver, vertex, reverse travel and stationary overlap',()=>{
  const a=new Vector3(),b=new Vector3(0,0,2)
  const mesh=new CameraMesh([.012,.005,1,.013,.005,1,.012,.006,1],[0,1,2])
  for(const aspect of [16/9,9/16]){
    const r=radius(new PerspectiveCamera(56,aspect,.052,1250))
    const z=Math.sqrt(r*r-.013**2)
    for(const [start,end] of [[a,b],[b,a]]){
      const hit=triangles(mesh,start,end,r,'trim')
      near(hit.fraction,(1-z)/2)
      assert.equal(hit.part,'trim:0')
    }
    const p=new Vector3(0,0,1)
    assert.equal(triangles(mesh,p,p,r,'trim').fraction,0)
  }
})
test('five-frame gap, interrupted return and exact edge splits agree at 30/60/120 Hz',()=>{
  for(const hz of [30,60,120])for(const again of [false,true]){
    const solver=new Resolver()
    let tick=0
    const solve=(dt,max)=>solver.solve({...q,dt,snap:tick===0},max,world).result.distance
    near(solve(0,1.85),1.85)
    for(const end of [6,11,18,24,33,39,51,72]){
      let arm
      while(tick<end){
        const dt=Math.min(end-tick,60/hz),cap=tick<6||tick>=11&&tick<18||again&&tick>=33&&tick<39
        tick+=dt
        arm=solve(dt/60,cap?1.85:3.35)
        if(tick<=24||again&&tick>33&&tick<=45)near(arm,1.85)
      }
      if(end===33)near(arm,2.23889)
      if(end===(again?72:51))near(arm,3.35)
    }
  }
})
test('snap cancels old constraints, tight framing keeps protected head points and aim',()=>{
  const solver=new Resolver()
  for(const d of [.25,.31,.88,3.35]){
    const {result,state}=solver.solve(q,d,world)
    near(result.distance,d)
    assert(result.visible&&state.head[0].seen&&state.head.filter(p=>p.seen).length>=4)
    assert(Object.isFrozen(state.head)&&Object.isFrozen(state.eye))
    assert(result.eye.clone().sub(q.head).cross(q.direction).length()>.13)
  }
})
test('a closed door behind a turning player cannot latch a hidden view',()=>{
  const solver=new Resolver(),neck=new Vector3(0,1.537,-.022),head=new Vector3(0,1.67,-.036)
  const door={
    cameraLimit:(x,y,z,dx,dy,dz,max)=>dz<0?Math.min(max,(-.25-z)/dz):max,
    viewCast:(x,y,z,u,v,w)=>w<-.325&&z>-.325?(-.325-z)/(w-z):1
  }
  for(let tick=0;tick<=260;tick++){
    const a=Math.min(tick,Math.max(0,120-tick))*Math.PI/60,b=.146
    const f=new Vector3(-Math.sin(a)*Math.cos(b),-Math.sin(b),-Math.cos(a)*Math.cos(b))
    const right=new Vector3(Math.cos(a),0,-Math.sin(a)),up=right.clone().cross(f)
    const pivot=anchor.clone().addScaledVector(up,.454)
    const eye=pivot.clone().addScaledVector(f,-4.85).addScaledVector(right,.42)
    const {result,state}=solver.solve({...q,pivot,head,eye,direction:f,distance:4.85,snap:tick===0},
      door.cameraLimit(0,1.6,0,-f.x,-f.y,-f.z,4.85),door,undefined,neck)
    assert(result.visible&&state.head.filter(p=>p.seen).length>=4,'lost head at '+tick)
    assert(result.eye.z>-.325)
    if(tick===260)near(result.distance,4.85)
  }
})

test('Grebel three keeps the full arm under the ceiling fixture past the lounge',async()=>{
  const {where,plan,labels}=await import('../../../tests/world.mjs')
  const {SimulatedRooms,floor}=await import('../../../tests/routes.mjs')
  const {Physics}=await import('../../physics.ts')
  const physics=new Physics(plan),rooms=new SimulatedRooms(physics,labels)
  const room=floor(where('CGR'),3)
  rooms.enter(room)
  const solver=new Resolver(plan),yaw=.934624,pitch=.21
  const along=new Vector3(-Math.sin(yaw),0,-Math.cos(yaw))
  const f=along.clone().multiplyScalar(Math.cos(pitch)).setY(-Math.sin(pitch))
  const right=new Vector3(Math.cos(yaw),0,-Math.sin(yaw)),up=right.clone().cross(f)
  // Recorded interpolated pivot at 50. Continue at walking speed under
  // the light, whose bottom face is at 10.1215 m.
  physics.walkY=7.374
  let lowest=Infinity
  for(let i=0;i<=12;i++){
    const pivot=new Vector3(-282.404389,9.371793,372.302936).addScaledVector(along,i*.032167)
    const eye=pivot.clone().addScaledVector(f,-3.35).addScaledVector(right,.42)
    const anchor=pivot.clone().addScaledVector(up,-.18*3.35*Math.tan(34*Math.PI/180))
    const head=anchor.clone().setY(anchor.y+.07)
    const {result}=solver.solve({...q,field:68,anchor,head,pivot,eye,direction:f,snap:i===0},3.35,physics,room)
    assert(result.visible)
    near(result.distance,3.35)
    lowest=Math.min(lowest,result.eye.y)
  }
  assert(lowest<9.95)
})
