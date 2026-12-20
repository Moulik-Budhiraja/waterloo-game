// Replay the ordinary waypoint guidance in tests/routes.mjs and
// tests/terminal.test.mjs against the bound controller, without rendering.
import assert from 'node:assert/strict'
import {plan,phys,labels,where,ground} from '../../../tests/world.mjs'
import {SimulatedRooms,floor} from '../../../tests/routes.mjs'
import {local} from '../../../src/geo.ts'
import {layovers,onboardBus} from '../../../src/terminal-plan.ts'
import {Walker,Physics} from '../../../src/physics.ts'
import {PlayerController} from '../../../src/things/player-controller/controller.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../../../src/things/physics-and-ragdoll/world.ts'

function driver(physics,rooms){
  const p=new Walker()
  const s=physics.bodies=new PhysicsService(liveWorld({physics,plan,rooms,ground,sound:{}}))
  const c=new PlayerController(p,physics,s,()=>{})
  function walk(x,z,fps,run,aisle){
    for(let i=0;i<800;i++){
      const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
      if(aisle?d<.025&&p.speed<.19:d<.045)return
      const forward=aisle?d<.015?0:Math.max(.05,Math.min(1,d/((run?5.8:1.93)*.192))):1
      c.frame()
      c.collect(1/fps,{forward,right:0,run:aisle?run:d>1.05,jump:false},Math.atan2(-dx,-dz))
      s.advance(1/fps)
      if(!aisle)rooms.scan(p)
      if(i>40&&p.speed<1e-8&&d>.1)break
    }
    throw Error(JSON.stringify({x,z,at:[p.x,p.y,p.z],contact:c.readMotion().contacts[0]}))
  }
  return {p,walk,dispose:()=>{c.dispose();s.dispose();physics.bodies=undefined}}
}

let arts=0,buses=0
const errors=[]
const world=new Physics(plan),rooms=new SimulatedRooms(world,labels),room=floor(where('AL'),2)
rooms.enter(room)
for(const side of [-1,1]){
  const at=(x,z)=>room.world(.179+side*x,z)
  for(const path of [
    [at(.677,13.718),at(.677,15.965),at(2.746,15.965),at(2.746,19.471)],
    ...[13.13,17.423].map(z=>[at(2.11,14.26),at(7.749,14.26),at(7.749,z),at(17.714,z)])
  ])for(const route of [path,path.slice().reverse()]){
    const {p,walk,dispose}=driver(world,rooms)
    try{
      const [[x,z]]=route
      p.teleport(x,world.height(x,z),z,0)
      for(const [u,v] of route){
        walk(u,v,90,false,false)
        p.vx=p.vz=0
        assert.equal(rooms.active?.level,2)
      }
      arts++
    }catch(e){errors.push('AL '+e.message)}finally{dispose()}
  }
}
console.log('AL level 2',arts,errors.slice(0,2))
for(const t of layovers)for(const [i,d] of t.doors.entries())for(const run of [false,true])for(const fps of [30,60]){
  const {p,walk,dispose}=driver(phys,{live:new Map()})
  const pos=(x,z)=>local(t.x,t.z,t.angle,x,z)
  const [x,z]=pos(d,2.27)
  phys.walkY=t.y+.118
  p.teleport(x,phys.height(x,z),z,t.angle)
  const exit=t.doors[1-i]
  const route=t.go?
    [[d,.11],[4.736,.107],[4.736,-.824],[.966,-.824],[.966,0],[-5.02,0],[5.79,0],
     [.966,0],[.968,-.824],[4.766,-.824],[4.763,.109],[d,.113],[d,2.26]]:
    [[d,0],[-4.478,0],[4.937,0],[exit,0],[exit,2.26]]
  try{
    let high=0
    for(const [u,v] of route){
      walk(...pos(u,v),fps,run,true)
      high=Math.max(high,p.y-t.y)
      assert.equal(onboardBus(p.x,p.z),v>1.3?undefined:t)
    }
    assert.ok(high>(t.go?2.1:.751))
    assert.ok(Math.abs(p.y-(t.y+.119))<.05)
    buses++
  }catch(e){errors.push([t.code,i,run,fps,e.message].join(' '))}finally{dispose()}
}
console.log('Terminal',buses,errors.length,'errors',errors.slice(-4))
assert.equal(arts,12)
assert.equal(buses,28)

// Intersect opposing real seat/rail faces at seated-back height, on
// the level being walked. Widths are model measurements, not surveys.
for(const t of layovers){
  const s=phys.bodies=new PhysicsService(liveWorld({physics:phys,plan,ground,rooms:{live:new Map()},sound:{}}))
  try{
    const widths=[]
    for(const [a,b,v,near] of t.go?[[-5.02,5.79,0,2.147],[1.63,4.10,-.824,.211]]:[[-4.478,4.937,0,.259]]){
      for(let u=a;u<b;u+=.025){
        const [x,z]=local(t.x,t.z,t.angle,u,v)
        phys.walkY=t.y+near
        const y=phys.height(x,z)+.68
        const halves=[-1,1].map(k=>{
          const [xx,zz]=local(t.x,t.z,t.angle,u,v+k*2)
          return s.ray([x,y,z],[xx,y,zz],{test:(_,part)=>part==='outdoor'||part==='coach'})[0]?.fraction*2
        })
        const w=halves[0]+halves[1]
        if(Number.isFinite(w))widths.push({u,v,w})
      }
    }
    const narrowest=widths.sort((a,b)=>a.w-b.w)[0]
    console.log(t.code,widths.length,'sections',narrowest)
    assert(narrowest&&narrowest.w>=.58)
  }finally{s.dispose();phys.bodies=undefined}
}
