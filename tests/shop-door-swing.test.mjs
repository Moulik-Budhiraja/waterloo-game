import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {MeshLambertMaterial} from 'three'
import {phys,plan,ground,interior} from './world.mjs'
import {Architecture} from '../src/buildings.ts'
import {entranceLevel} from '../src/levels.ts'
import {storefrontCuts} from '../src/things/exterior-door-family/storefront.ts'
import {Mechanism} from '../src/things/exterior-door-family/mechanism.ts'
import {Bodies} from '../src/things/exterior-door-family/bodies.ts'
import {fit} from '../src/things/exterior-door-family/fit.ts'
import {doorwayBounds} from '../src/things/door-handling/hinge.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'

// Every leaf of one shop door, swung through its walls, windows, ground
// and finished room. A clear leaf gives 1, a stopped one where and by what.
function swing(name,door=0){
  const before=globalThis.document
  globalThis.document={createElement:()=>createCanvas(96,96)}
  const material=new MeshLambertMaterial()
  let solver
  const banks=[],bodies=[]
  try{
    const l=plan.layouts.find(l=>l.b.shop&&l.b.name===name),d=l.doors[door]
    const arch=new Architecture(plan,{walls:material,poster:{sign(){}}}),item=arch.make(l,true)
    const panel=item.panels.find(p=>Math.hypot(d.x-p.center[0],d.z-p.center[1])<.001)
    panel.parts=arch.closedLeaves(panel);item.near=true
    const room=interior(l,entranceLevel(l))
    room.body=room.m.mesh(material,true).geometry
    if(room.glass.indices.length)room.glazing=room.glass.mesh(material,false).geometry
    const physics=Object.create(phys,{bodies:{get:()=>solver},homeDoors:{value:undefined,writable:true}})
    solver=new PhysicsService(liveWorld({physics,ground,plan,rooms:{live:new Map([[l,room]])},
      sound:{architecture:{live:new Map([[l,item]])}}}))
    const cuts=storefrontCuts(l,item,panel,{source:'test',confidence:'high',floor:'ground',ready:true,route:'door',locked:false})
    for(const c of cuts)solver.replaceWorld(c.legacy.mask,doorwayBounds(c.frame,c.width))
    for(const c of cuts){
      const bank=new Mechanism(fit(c,new Map()),1)
      banks.push(bank);bodies.push(new Bodies(bank,solver,false,(x,z)=>plan.floor(x,z,false)))
    }
    return banks.map(bank=>{
      const leaf=bank.named('main')
      for(let k=0;k<72;k++){
        const hit=bank.cast(leaf,k/72,(k+1)/72)
        if(hit)return {at:k/72,hit}
      }
      return 1
    })
  }finally{
    for(const b of bodies)b.dispose()
    for(const b of banks)b.dispose()
    solver?.dispose();material.dispose();globalThis.document=before
  }
}

test('shop doors swing clear of the ground, the next window and their own rooms',()=>{
  for(const name of [
    // Coarse ground above the sill, and at Izna a cabinet in the doorway.
    'Now Tea','Momoya Japanese Restaurant','Indian Sweet Master','Izna Poke Plus',
    // Wall tiles behind the hinge, and walls that meet at its corner.
    'Slap Burgers',
    // The next window ends beside the hinge.
    'Waterloo Park Dental','SHORE Centre','Baba Chicken Grill','University Convenience','Fantastic Wok!',
    'City Style Salon & Barber Shop'
  ])assert.deepEqual(swing(name),[1],name)
})

test('a shop door still stops at a panel that stands in its swing',()=>{
  const [king]=swing('Burger King'),[right,left]=swing('Waterloo Central Supermarket',1)
  assert.match(king.hit,/^outdoor\//)
  assert(king.at>.85&&king.at<.95)
  assert.equal(right,1)
  assert.match(left.hit,/^outdoor\//)
  assert(left.at>.95)
})
