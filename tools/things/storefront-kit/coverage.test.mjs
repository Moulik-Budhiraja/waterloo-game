import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial,BufferGeometry,Uint16BufferAttribute,PerspectiveCamera} from 'three'
import {Architecture} from '../../../src/buildings.ts'
import {plan} from '../../../tests/world.mjs'
import {load} from '../../world/wishlist.mjs'
import {inventory,surfaces} from '../../../src/things/storefront-kit/coverage.ts'
import {channel} from '../../../src/things/storefront-kit/consumer.ts'
import {exterior} from '../../../src/things/audio-system/panes.ts'
import {packing} from '../../../src/things/storefront-kit/detail.ts'
import {Detail,aperture} from '../../../src/things/level-of-detail/index.ts'
import {choose} from '../../../src/things/level-of-detail/policy.ts'

test('9 · downstream update, paper, separate floors, removal and unsubscribe in both contract cities',()=>{
  const bus=channel(),l=plan.layouts.find(l=>l.b.id===2100280106)
  const arch=new Architecture(plan,{walls:new MeshBasicMaterial(),air:{},poster:{sign(){}}})
  const model=arch.make(l,true)
  const consumers=load().filter(i=>i.deps.includes('storefront-kit'))
  assert(consumers.length>=16)
  for(const city of ['Waterloo','Kitchener']){
    const span=inventory([l],city).find(s=>s.opening),faces=surfaces(span,exterior.get(model.group))
    const zones=[{role:'display',level:1,room:span.room,bounds:[-3,3]},{role:'upper-stair',level:2,bounds:[-3,3]},
      {role:'sweep',level:1,bounds:[1,3]},{role:'pier',level:1,bounds:[-1,0]}]
    const input={span,faces,zones,posts:['joint'],returns:['side'],sockets:['band'],paper:[faces[0].id]}
    for(const {id} of consumers){
      const events=[],stop=bus.consumer(id,(k,v)=>events.push([k,v]))
      bus.publish(span.key,input);bus.publish(span.key);stop();stop();bus.publish(span.key,input)
      assert.equal(events.length,2)
      const row=events[0][1]
      assert.deepEqual(row.display,[[-3,-1],[0,1]])
      assert.equal(row.visible.length,faces.length-1)
      assert.equal(row.weather.length,faces.length)
      assert.equal(events[1][1],undefined)
    }
  }
  bus.dispose()
  const fronts=inventory(plan.layouts)
  const shared=Object.values(Object.groupBy(fronts.filter(r=>r.opening),r=>r.room)).filter(a=>a.length===2)
  assert.equal(shared.length,7)
  for(const [a,b] of shared)assert.notEqual(a.key,b.key)
})
test('10 · exact index packing, restart sentinel, projection transitions and visible room',()=>{
  const g=new BufferGeometry()
  g.setIndex(new Uint16BufferAttribute([0,1,254],1))
  const pack=packing(g)
  for(const level of [1,0,1,0]){
    pack.apply(level);assert.deepEqual([...g.index.array],[0,1,254])
    assert.equal(g.index.array.byteLength,level?3:6)
  }
  g.index.setX(2,255);assert.equal(packing(g),undefined)
  const opts=[0,1].map(level=>({level,limit:100,bytes:level?3:6,missing:0,triangles:1,draws:1,qualified:true}))
  for(const [extent,prior,want] of [[90,0,1],[91,0,0],[100,1,1],[101,1,0]])
    assert.equal(choose(opts,extent,'fine',prior).winner.level,want)
  assert.deepEqual([74.001,74,60.001,60,0].map(d=>aperture(d,false)),['idle','prepare','prepare','required','required'])
  assert.equal(aperture(400,true),'required')
})
test('10 · cancelled and completed destination handles release once',async()=>{
  const detail=new Detail(),camera=new PerspectiveCamera(),view={camera,pass:'eye',width:960,height:540,profile:'fine',signature:'flight'}
  let release=0
  const off=detail.registerPart({owner:'shop',area:'cell',instance:'room',part:'view',levels:[{level:0}],
    prepare:async()=>({release(){release++}})})
  const ctrl=new AbortController(),first=detail.prepareViews([view],ctrl.signal)
  ctrl.abort();await assert.rejects(first.ready);first.release()
  assert.equal(release,1)
  const second=detail.prepareViews([view],new AbortController().signal)
  await second.ready;second.release();second.release();assert.equal(release,2);off()
})

test('9–11 · warm shop removal, repair, overlap, budget control and teardown',async()=>{
  const {stream}=await import('../../../src/things/storefront-kit/detail.ts')
  const budget=await import('../../../src/things/performance-budget/index.ts')
  const {DamageModel}=await import('../../../src/things/damage-model/model.ts')
  const {pane}=await import('../../../src/things/damage-model/catalogue.ts')
  const l=plan.layouts.find(l=>l.b.id===39606058)
  const arch=new Architecture(plan,{walls:new MeshBasicMaterial(),air:{},poster:{sign(){}}})
  const m=arch.make(l,true),detail=new Detail(),damage=new DamageModel()
  arch.live.set(l,m)
  const rows=inventory([l]),row=rows.find(r=>r.opening),all=exterior.get(m.group)
  const p=surfaces(row,all)[0],cleanup=[],room={level:1,setVisible(v){this.visible=v}}
  const rooms={live:new Map(),phys:{},detailRooms:new Set(),load(l){rooms.live.set(l,room);return room}}
  const owner='storefront-kit'
  const session=budget.recordCosts(()=>({}))
  const def=pane('shell:'+l.b.id+'/0',p.of,'shell')
  const stop=damage.registerPart(def)
  const binding=stream({get:()=>damage,sound:{architecture:arch},rooms,onCleanup:f=>cleanup.push(f)},detail,rows)
  try{
    binding.sync()
    const mesh=m.group.children.find(o=>o.material===arch.displayGlass)
    const original=mesh.geometry
    assert.equal(session.owner(original,'display-index'),owner)
    const mode=budget.recordOutputs(0)[owner]
    assert.equal(mode,'auto')
    const automatic=budget.control(owner,[mode])
    automatic.advance(0);assert.equal(original.index.array.BYTES_PER_ELEMENT,2)
    assert.equal(budget.recordOutputs(0)[owner],mode)
    automatic.finish();assert.equal(original.index.array.BYTES_PER_ELEMENT,1)
    binding.force(0);assert.equal(budget.recordOutputs(1)[owner],0)
    binding.force(1);assert.equal(budget.recordOutputs(2)[owner],1)
    binding.force()
    const take=budget.control(owner,[0,1])
    take.advance(0);assert.equal(original.index.array.BYTES_PER_ELEMENT,2)
    take.advance(1);assert.equal(original.index.array.BYTES_PER_ELEMENT,1);take.finish()
    const camera=new PerspectiveCamera()
    camera.position.set(row.x,l.b.base+1.5,row.z);camera.updateMatrixWorld(true)
    detail.visibleRooms({camera});assert(room.visible)
    const control=damage.readPart(def.key)
    assert(control&&!control.broken)
    damage.bindOwner('crew')
    const target=def.key
    const hit={target,actor:'player',producer:'crew',serial:1,event:'swing',incident:'hit',
      revision:0,cause:'fist',zone:'leftArm',point:[.1,1,0],normal:[1,0,0],time:0}
    assert.equal(damage.applyBatch([hit]).status,'accepted')
    assert(damage.readPart(target).broken)
    assert.equal(mesh.geometry.index.count,original.index.count-6)
    assert.equal(exterior.get(m.group).length,all.length-1)
    binding.sync()
    for(const phase of ['booked','covered','working','finished']){
      const serial=damage.next('crew')
      const work={producer:'crew',incident:'work',actor:'crew',target,revision:damage.readPart(target).revision,
        authorizedBy:'shell',serial,receipt:'work/'+serial,cause:'repair',phase,job:'replace',
        ...phase==='finished'?{amount:1,replacement:true,clear:true}:{}}
      const response=damage.applyBatch([work])
      assert.equal(response.status,'accepted',response.reason)
    }
    binding.sync()
    assert.equal(mesh.geometry,original)
    assert.equal(exterior.get(m.group).length,all.length)
    assert.equal(detail.snapshot().length,1)
    assert.equal(binding.stats().length,1)
    arch.live.delete(l);binding.sync()
    assert(!rooms.detailRooms.size);assert.equal(detail.snapshot().length,0)
    assert.equal(original.index.array.BYTES_PER_ELEMENT,2)
    assert('storefront-kit' in session.closeFrame())
  }finally{
    for(const fn of cleanup.reverse())fn()
    stop();session.disconnect()
  }
  assert(!budget.inventory().some(o=>o.owner===owner))
})
