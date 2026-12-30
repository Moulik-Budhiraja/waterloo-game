import test from 'node:test'
import assert from 'node:assert/strict'
import {phys,plan,ground} from '../../../tests/world.mjs'
import {Walker} from '../../physics.ts'
import {local} from '../../geo.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PlayerController} from '../player-controller/controller.ts'
import {JumpFlight} from '../jump-and-landing/flight.ts'
import {TraversalService} from '../traversal-markup/service.ts'
import {city} from '../traversal-markup/city.ts'
import {rectangles} from './bounds.ts'
import {select} from './select.ts'
import {journal} from './events.ts'

test('both real coping roofs retain standing support on every approach',()=>{
  const ctx={physics:phys,plan,ground,rooms:{live:new Map()},sound:{},city:{life:{}}}
  const service=phys.bodies=new PhysicsService(liveWorld(ctx))
  const p=new Walker(),c=new PlayerController(p,phys,service,()=>{}),j=new JumpFlight(c,p,phys)
  const s=new TraversalService(service),b=rectangles(phys,s),log=journal(p,c,s)
  city(s,ctx)
  const events=[]
  log.api.onMantle(e=>events.push(e.kind+' '+e.reason))
  let reason
  const off=j.registerGrip(q=>{
    b.sync(p.x,p.z,0)
    return select(s,q,r=>reason=r,undefined,undefined,b)
  },true)
  const roofs=new Set([...phys.walls.grid.cells.values()].flat().map(b=>b.ledge).filter(Boolean))
  assert.equal(roofs.size,2)
  try{
    for(const r of roofs)for(let i=0;i<4;i++){
      const yaw=r.a+i*Math.PI/2
      const [x,z]=local(r.x,r.z,yaw,0,(i%2?r.w:r.d)/2+.42)
      p.teleport(x,r.top-1.1,z,yaw)
      phys.walkY=p.y;p.grounded=false;p.launchY=p.y;p.lastGround=-1
      events.length=0
      for(let n=0;n<72;n++){
        c.frame();c.collect(1/120,{forward:0,right:0,jump:n===0,run:false},yaw);service.advance(1/120)
      }
      assert(p.grounded&&p.support===r&&Math.abs(p.y-r.top)<.001,JSON.stringify({i,x,z,y:p.y,reason,events}))
      assert.equal(events.length,5)
    }
  }finally{off();log.stop();b.clear();s.stop();j.stop();c.dispose();service.dispose();phys.bodies=undefined}
})

test('reject collision-only boxes, support all registered classes, retire with their walls',async()=>{
  const {Bounds}=await import('../../physics.ts')
  const {cap,classes}=await import('./caps.ts')
  const {probe}=await import('./select.ts')
  const solver=new PhysicsService(),s=new TraversalService(solver)
  const physics={current:true,furniture:new Bounds()}
  const b=rectangles(physics,s)
  try{
    for(const [i,kind] of classes.entries()){
      const x=i*20
      const walls=physics.furniture.box(x,-1.4,3,2,0,0,1.6)
      const q={feet:[x,.5,0],grounded:false,heading:0,airOrigin:.5,level:3}
      b.sync(x,0,3)
      assert.equal(probe(s,q).reason,'unmarked')
      cap(walls,walls[0].ledge,kind)
      b.sync(x,0,3)
      assert.equal(probe(s,q).clear,true)
      assert.equal(probe(s,{...q,level:2}).clear,false)
      const result=select(s,q,undefined,undefined,undefined,b,3)
      assert.equal(result.stroke.ledge,walls[0].ledge)
      walls[0].breached=true
      assert.equal(result.stroke.validate({x,y:.5,z:0},.05),'stale')
      b.sync(x,0,3)
      assert.equal(probe(s,q).reason,'unmarked')
    }
  }finally{b.clear();s.stop();solver.dispose()}
})
