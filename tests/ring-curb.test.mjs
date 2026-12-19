import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,phys,plan} from './world.mjs'
import {Batch,STONE} from '../src/mesh.ts'
import {inRing} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {curb} from '../src/streets.ts'

test('Ring Road feet follow both station curbs and the crossing taper',()=>{
  for(const [id,x,z,rise] of [[317,79.829,-300,.136209],[369,64.3406,-300,.135074],[318,100,-276.102,.061529]]){
    const mesh=new Batch()
    curb({plan,add:(x,z,draw)=>draw(mesh)},data.streetPlan.curbs[id])
    assert.ok(mesh.kinds.every(k=>k===STONE))
    assert.ok(Math.abs(phys.height(x,z)-ground.at(x,z)-rise)<.0001,'curb '+id)
    // Five quads per section. Stone coordinates continue in metres at each join.
    for(let j=20;j<mesh.kinds.length;j+=20){
      assert.ok(Math.abs(mesh.uvs[j*2]-mesh.uvs[(j-19)*2])<1e-6)
    }
    for(let i=0;i<mesh.indices.length;i+=3){
      const tri=mesh.indices.slice(i,i+3)
      if(i%30<6)for(const weights of [[.5,.5,0],[0,.5,.5],[.5,0,.5],[.25,.5,.25]]){
        const at=k=>tri.reduce((s,j,l)=>s+mesh.positions[3*j+k]*weights[l],0)
        assert.ok(at(1)>ground.at(at(0),at(2)),'buried gutter '+id)
      }
      const mean=k=>tri.reduce((s,j)=>s+mesh.positions[3*j+k],0)/3
      const u=mean(0),v=mean(2),h=phys.height(u,v)
      assert.ok(Math.abs(h-Math.max(mean(1),plan.floor(u,v)))<.0001,[id,u,v,h,mean(1)].join())
    }
    for(const direction of [-1,1]){
      const walker=new Walker()
      const start=x-direction
      walker.teleport(start,phys.height(start,z),z,0)
      let peak=0
      for(let i=0;i<90;i++){
        walker.tick(1/60,{right:direction,forward:0,run:false,jump:false},0,phys)
        peak=Math.max(peak,walker.y-ground.at(walker.x,z))
        assert.ok(walker.grounded&&walker.z===z)
      }
      assert.ok((walker.x-x)*direction>1)
      assert.ok(peak>=rise-.005&&peak<.17)
    }
    for(const offset of [-1,1])assert.equal(phys.height(x+offset,z),plan.floor(x+offset,z))
  }
})

test('station returns support both directions at the reported gaps and opposite corners',()=>{
  for(const [x,z,rise] of [[15.75,-391.6,.01049],[112,-263.06,.14726],[6.49,-407.19,.13514],[106.82,-255.14,.13514]]){
    assert.ok(Math.abs(phys.height(x,z)-ground.at(x,z)-rise)<.0001)
    for(const direction of [-1,1]){
      const w=new Walker()
      w.teleport(x-direction,phys.height(x-direction,z),z,0)
      let peak=0
      for(let i=0;i<90;i++){
        w.tick(1/60,{right:direction,forward:0,run:false,jump:false},0,phys)
        peak=Math.max(peak,w.y-ground.at(w.x,w.z))
        assert.ok(w.grounded&&w.z===z)
      }
      assert.ok((w.x-x)*direction>1&&peak>rise-.005&&peak<rise+.015)
    }
  }
})

test('all four station crossings are flush both ways and painted clear of stone',async()=>{
  const {stripes,overlap}=await import('../tools/world/findings/ring-west-stop-bar-registration/geometry.mjs')
  const at=(u,v)=>[7.5+.8660254*u+.5*v,-396.2-.5*u+.8660254*v]
  const local=stripes.filter(t=>t.every(([x,z])=>Math.hypot(x-7.5,z+396.2)<15))
  assert.equal(overlap(local).stone,0)
  const routes=[[at(-5.6,-6.9),at(5.6,-6.9)],[at(-5.6,6.9),at(5.6,6.9)],
    [at(-9.9,-6.3),at(-9.9,3.6)],[at(7.1,-5.2),at(7.1,5.2)]]
  for(const route of routes)for(const [[x,z],[u,v]] of [route,route.toReversed()]){
    const w=new Walker(),yaw=Math.atan2(x-u,z-v)
    w.teleport(x,phys.height(x,z),z,yaw)
    let painted=0
    for(let i=0;Math.hypot(w.x-u,w.z-v)>.06;i++){
      assert.ok(i<500,'blocked crossing')
      const y=w.y
      w.tick(1/60,{right:0,forward:1,run:false,jump:false},yaw,phys)
      assert.ok(w.grounded&&Math.abs(w.y-y)<.02)
      if(local.some(t=>inRing(w.x,w.z,t)))painted++
    }
    // At walking speed the bars cover about half the road width.
    const coverage=painted*.031/Math.hypot(u-x,v-z)
    assert.ok(coverage>.28&&coverage<.46,'paint coverage '+coverage)
  }
})
