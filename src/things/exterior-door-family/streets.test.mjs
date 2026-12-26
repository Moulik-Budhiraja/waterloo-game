import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from '../door-handling/district-fixture.mjs'
import {storefrontCuts} from './storefront.ts'
import {fit} from './fit.ts'
import {Mechanism} from './mechanism.ts'
import {Bodies} from './bodies.ts'
import {ExteriorDoors} from './index.ts'
import {Bounds} from '../../physics.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'

test('a storefront clears the sill and wall caps but stops at a diagonal wall or rising approach',()=>{
  const cut={city:'Waterloo',building:'101',unit:'shell',level:0,opening:'test',height:2.284,width:1.09,
    role:'shop',hand:1,recess:0,trim:.045,source:'fixture',confidence:'high',floor:'ground',ready:true,route:'door',
    frame:{x:0,y:0,z:0,yaw:0},legacy:{key:'shop',arc:-1.531,scale:2.284/2.74,valid:()=>true}}
  function open(start,floor=()=>0){
    const walls=new Bounds()
    for(const s of [-1,1])walls.line([s*.545,0],[s*3,0],.105,-1,5)
    if(start)walls.line(start,[-.12,.8],.02,.1,.8)
    const bank=new Mechanism(fit(cut,new Map()),1)
    const solver=new PhysicsService(liveWorld({physics:{walls},ground:{},rooms:{live:new Map()},sound:{},
      plan:{floor,blocks:{around:()=>[]}}}))
    const bodies=new Bodies(bank,solver,false),leaf=bank.named('main')
    const stop=solver.beforeStep((_,tick)=>bodies.step(tick),'tick')
    try{
      assert.equal(bank.request(leaf.m.key,leaf.revision,'player',1,{
        generation:1,phase:'contact',part:'pull',side:1,target:1
      }).status,'committed')
      for(let i=0;i<60;i++)solver.advance(1/120)
      return {q:leaf.q,blocked:leaf.blocked}
    }finally{stop();bodies.dispose();bank.dispose();solver.dispose()}
  }
  assert.equal(open().q,1)
  const wall=open([-.58,.05])
  assert.match(wall.blocked,/^walls\//)
  assert(Math.abs(wall.q-.625)<1e-6)
  // A single wall can meet the closed stile and also cross the open arc.
  const through=open([-.543,.04])
  assert.match(through.blocked,/^walls\//)
  assert(through.q>0&&through.q<.8)
  const rising=open(undefined,(_,z)=>-.02+.075*Math.max(0,z))
  assert.match(rising.blocked,/^plan\//)
  assert(Math.abs(rising.q-5/36)<1e-6)
  assert.equal(open(undefined,()=>.01).q,0)
})

test('overlapping storefront leases wake both positions when a doorway moves',()=>{
  const changes=[]
  const host=Object.assign(Object.create(ExteriorDoors.prototype),{masks:new Map(),solver:{
    replaceWorld(_id,bounds){
      const range=[bounds.min.x,bounds.max.x]
      changes.push(range)
      return ()=>changes.push(range)
    }
  }})
  const lease=x=>host.mask('entry/42/0/1',{width:1,frame:{x,z:0}})
  const first=lease(0),second=lease(0),last=lease(10)
  first();last()
  assert.equal(changes.length,3)
  second()
  assert.deepEqual(changes,[[-1.75,1.75],[-1.75,1.75],[-1.75,11.75],[-1.75,11.75]])
  assert.equal(host.masks.size,0)
})

test('a pair hands off together, opens independently and keeps its original opposite pull',async()=>{
  const host=fixture({width:1.896,height:2.284})
  const {world,item,panel,layout,solver}=host
  item.near=true;layout.b.shop=true
  const cuts=storefrontCuts(layout,item,panel,{source:'test',confidence:'fixture',floor:'ground',ready:true,route:'door'})
  const banks=cuts.map(c=>new Mechanism(fit(c,new Map()),1))
  const keys=cuts.map(c=>c.legacy.key)
  const bodies=[]
  let lease
  try{
    host.enter()
    lease=world.bind('pair',1,banks.map((exterior,i)=>({exterior,key:keys[i]})))
    await lease.ready
    for(const [i,bank] of banks.entries()){
      bank.changed=()=>cuts[i].legacy.setFraction(bank.named('main').q)
      bodies.push(new Bodies(bank,solver,false))
      assert.equal(world.read(keys[i]).owner,'exterior-door-family')
    }
    for(const [i,b] of banks.entries()){
      const p=b.named('main')
      assert.equal(b.sweep(keys[i],0,1),undefined)
      assert.equal(b.request(keys[i],p.revision,'player',1,{phase:'contact',generation:1,side:1,part:'pull'}).status,'committed')
      b.drive=undefined
      b.advance(.48)
      assert.equal(p.q,1)
      assert.equal(panel.parts[i].rotation.y,i?1.554:-1.554)
      assert.equal(panel.parts[1-i].rotation.y,0)
      b.pin(p,0)
    }
  }finally{
    lease?.release();for(const row of bodies)row.dispose()
    for(const b of banks)b.dispose()
    host.close()
  }
})
