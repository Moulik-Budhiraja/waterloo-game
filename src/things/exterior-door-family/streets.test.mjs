import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from '../door-handling/district-fixture.mjs'
import {storefrontCuts} from './storefront.ts'
import {fit} from './fit.ts'
import {Mechanism} from './mechanism.ts'
import {Bodies} from './bodies.ts'
import {ExteriorDoors} from './index.ts'
import {Bounds} from '../../physics.ts'
import {arcadeProps} from '../../arcade.ts'
import {exterior} from '../audio-system/panes.ts'
import {CLINIC} from '../../plaza.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'

const storefront=()=>{
  const cut={city:'Waterloo',building:'101',unit:'shell',level:0,opening:'test',height:2.284,width:1.09,
    role:'shop',hand:1,recess:0,trim:.045,source:'fixture',confidence:'high',floor:'ground',ready:true,route:'door',
    frame:{x:0,y:0,z:0,yaw:0},legacy:{key:'shop',arc:-1.531,scale:2.284/2.74,valid:()=>true}}
  function open(start,floor=()=>0,end=[-.12,.8],hand=1,ground,r=.02){
    const walls=new Bounds()
    for(const s of [-1,1])walls.line([s*.545,0],[s*3,0],.105,-1,5)
    if(start)walls.line(start,end,r,.1,.8)
    const bank=new Mechanism(fit({...cut,hand},new Map()),1)
    const solver=new PhysicsService(liveWorld({physics:{walls},ground:{},rooms:{live:new Map()},sound:{},
      plan:{floor,blocks:{around:()=>[]}}}))
    const bodies=new Bodies(bank,solver,false,ground),leaf=bank.named('main')
    const stop=solver.beforeStep((_,tick)=>bodies.step(tick),'tick')
    try{
      assert.equal(bank.request(leaf.m.key,leaf.revision,'player',1,{
        generation:1,phase:'contact',part:'pull',side:1,target:1
      }).status,'committed')
      for(let i=0;i<60;i++)solver.advance(1/120)
      return {q:leaf.q,blocked:leaf.blocked}
    }finally{stop();bodies.dispose();bank.dispose();solver.dispose()}
  }
  return open
}

test('a storefront clears the sill and wall caps but stops at a diagonal wall or rising approach',()=>{
  const open=storefront()
  assert.equal(open().q,1)
  const wall=open([-.58,.05])
  assert.match(wall.blocked,/^walls\//)
  assert(Math.abs(wall.q-.625)<1e-6)
  // A single wall can meet the closed stile and also cross the open arc.
  const through=open([-.543,.04])
  assert.match(through.blocked,/^walls\//)
  assert(through.q>0&&through.q<.8)
  // The first contact stays at the hinge while the rest of the wall
  // runs almost parallel to the open door. Check both hinge directions.
  for(const side of [-1,1]){
    const along=open([-.543*side,.0575],undefined,[-.51*side,.8],side)
    assert.match(along.blocked,/^walls\//)
    assert(along.q>0&&along.q<1)
    // The latch swings into this wall immediately. Letting the stile
    // enter the wall even one step can prevent closing it again.
    const latch=open([.543*side,.0575],()=>-.01,[.51*side,.8],side)
    assert.match(latch.blocked,/^walls\//)
    assert.equal(latch.q,0)
  }
  const rising=open(undefined,(_,z)=>-.02+.075*Math.max(0,z))
  assert.match(rising.blocked,/^plan\//)
  assert(Math.abs(rising.q-5/36)<1e-6)
  assert.equal(open(undefined,()=>.01).q,0)
})

test('a storefront swings over ground that only the coarse physics mesh raises',()=>{
  const open=storefront(),high=()=>.03
  assert.equal(open(undefined,high).q,0)
  assert.equal(open(undefined,high,undefined,1,()=>-.05).q,1)
  assert.equal(open(undefined,high,undefined,1,()=>0).q,1)
  // Ground that really rises still stops it: a slope, a level step, and
  // a kerb that only the far corner reaches.
  const slope=(_,z)=>-.02+.075*Math.max(0,z)
  assert(Math.abs(open(undefined,slope,undefined,1,slope).q-5/36)<1e-6)
  assert.equal(open(undefined,high,undefined,1,()=>.01).q,0)
  const kerb=open(undefined,high,undefined,1,(_,z)=>z>.6?.03:-.05)
  assert.match(kerb.blocked,/^plan\//)
  assert(kerb.q>.3&&kerb.q<.5,kerb.q)
})

test('a storefront turns past a window that ends beside its hinge',()=>{
  const open=storefront()
  for(const side of [-1,1]){
    assert.equal(open([-.575*side,.055],undefined,[-3*side,.055],side,undefined,.005).q,1)
    // The same glass running on across the doorway is in the way.
    const across=open([-.575*side,.055],undefined,[3*side,.055],side,undefined,.005)
    assert.match(across.blocked,/^walls\//)
    assert.equal(across.q,0)
    // So is glass beside the hinge that turns into the swing.
    const into=open([-.575*side,.055],undefined,[-.4*side,.9],side,undefined,.005)
    assert.match(into.blocked,/^walls\//)
    assert(into.q>0&&into.q<1)
  }
})

test('shop hardware clears the clinic divider and the interior mat at Lazeez',()=>{
  const layout={b:{id:CLINIC,base:-.04,visit:true},doors:[{edge:0}],edges:[{x:0,z:0,yaw:0,length:10.127}]}
  function sweep(width,x,hand,mat,edge=-.012){
    const cut={city:'Waterloo',building:String(layout.b.id),unit:'shell',level:1,opening:'test',height:2.284,width,
      role:'shop',hand,recess:0,trim:.045,source:'fixture',confidence:'high',floor:'ground',ready:true,route:'door',
      frame:{x,y:0,z:.011,yaw:0},legacy:{key:'shop',arc:-1.531,scale:2.284/2.74,valid:()=>true}}
    const live=new Map(),physics={walls:new Bounds(),outdoor:new Bounds()}
    const item={group:{},panels:[]},sound={architecture:{live:new Map([[layout,item]])}}
    if(mat===undefined){
      arcadeProps(physics,layout)
      // The clinic's neighbouring glass ends at the latch, 38 mm
      // in front of the closed leaf and parallel to the shop front.
      const edge=x+width/2
      exterior.set(item.group,[{a:[edge,.049],b:[edge+3.988,.049],base:.095,top:2.589}])
    }
    else live.set(layout,{l:layout,level:1,y:0,bounds:[-2,-2,2,2],toRoom:p=>p,world:(x,z)=>[x,z],
      group:{children:[]},body:{index:{array:[0,1,2]},attributes:{position:{array:[
        -.647,mat,edge,.647,mat,edge,.647,mat,-1.251
      ]}}}})
    const bank=new Mechanism(fit(cut,new Map()),1)
    const solver=new PhysicsService(liveWorld({physics,ground:{},rooms:{live},sound,
      plan:{floor:()=>0,blocks:{around:()=>[layout]}}}))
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
  assert.equal(sweep(1.256,.4475,1).q,1)
  for(const side of [-1,1]){
    assert.equal(sweep(.944,0,side,.025,-.001).q,1)
    assert.equal(sweep(.944,0,side,.038).q,1)
    for(const stop of [sweep(.944,0,side,.11),sweep(.944,0,side,.038,.15)]){
      assert.match(stop.blocked,/^room\//)
      assert.equal(stop.q,0)
    }
  }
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
