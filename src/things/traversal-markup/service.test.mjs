import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {readFile} from 'node:fs/promises'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {TraversalService} from './service.ts'
import {fixture,search,clearance,recovery,live} from './diagnostic.ts'
import {verifyLive} from '../../../tools/things/traversal-markup/live.mjs'
import {install} from './providers.ts'
test('6: real solver rays and contact interruption',()=>verifyLive(6,{rows:Array(8),clearance:clearance()}))
test('7: shared transport, restart, rollback and unload',async()=>verifyLive(7,await recovery()))
test('closed cells, immutable snapshots, reentrant removal, failed replacement',()=>{
  const p=new PhysicsService(),s=new TraversalService(p),events=[]
  const h=s.bind(fixture()),c=s.query(search).marks[0]
  assert.throws(()=>c.point[0]=100)
  assert.throws(()=>h.update({pose:new Matrix4().makeScale(0,1,1)}))
  assert.equal(s.query({...search,radius:0}).marks.length,1)
  assert.throws(()=>s.query({...search,radius:-1}))
  assert.throws(()=>s.query({...search,level:NaN}))
  assert.equal(s.query({...search,level:1}).marks.length,0)
  assert.equal(s.supportAt([0,1.2,-.4],0).point[1],1)
  assert.equal(s.supportAt([0,1.2,.01],0),null)
  s.changed(e=>{
    events.push(e.kind)
    if(e.kind==='moved'){
      h.release()
      assert.equal(s.query(search).marks.length,1)
    }
  })
  h.update({pose:new Matrix4().makeTranslation(.1,0,0)})
  assert.deepEqual(events,['moved','removed'])
  assert.equal(s.size,0)
  assert.throws(()=>h.update({active:true}))
  s.stop();p.dispose()
})
test('sweep stops a moving capsule even when the ray is clear',()=>{
  const p=new PhysicsService(),s=new TraversalService(p)
  s.bind(fixture())
  const c=s.query(search).marks[0],actor={feet:[0,0,1],level:0,origin:[0,1,1],reach:1}
  assert.equal(s.approach(actor,c).status,'geometry-only')
  const wall=p.registerBody({owner:'test',id:'post',position:[.7,1,1],mode:'static',
    parts:[{id:'post',shape:{kind:'box',half:[.01,1,.01]}}]})
  assert(wall.ok)
  assert.equal(s.approach({...actor,path:[[1.6,0,1]]},c).status,'blocked')
  assert.equal(s.approach({...actor,path:[],facing:[1,0,0]},c).status,'wrong-side')
  assert.equal(s.approach({...actor,path:[],required:[[2,0,2]]},c).status,'unsupported')
  s.stop();p.dispose()
})
test('5 and 6: live provider, legacy owner and all eight treads',async()=>{
  const {site,phys}=await import('../../../tests/world.mjs')
  const p=new PhysicsService(),s=new TraversalService(p),fetch=globalThis.fetch
  globalThis.fetch=async path=>new Response(await readFile('public'+path))
  let reserved
  const life={occupancy:{free:p=>p!==reserved}}
  const qa=live({physics:phys,player:{x:17.65,y:5.6905,z:66.70}},s)
  try{
    install(s,phys,new AbortController().signal,life)
    await s.ready(0)
    const initial=await qa.run(5,'intact')
    const slot=s.query({bounds:[[14,5,66],[18,7,70]],origin:[16,6,68],level:0,kinds:['seat']}).marks
      .find(q=>q.instance===initial.id&&q.key==='seat-0')
    const actor={feet:slot.point,origin:slot.point,reach:0,level:0}
    reserved=site.furniture.items[0].seats[0]
    assert.equal(s.approach(actor,slot).status,'occupied')
    reserved=undefined
    life.furnitureFree=q=>q!==site.furniture.items[0].seats[0]
    assert.equal(s.approach(actor,slot).status,'occupied')
    delete life.furnitureFree
    assert.equal(s.approach(actor,slot).status,'geometry-only')
    for(const op of ['strip','absent','restore'])verifyLive(5,await qa.run(5,op),initial)
    verifyLive(6,await qa.run(6,'profiles'))
    assert.equal(s.query({bounds:[[-100,0,-100],[200,20,200]],origin:[0,0,0],level:0,kinds:['seat']}).marks
      .filter(c=>c.instance.startsWith('tatham/')).length,12)
  }finally{qa.dispose();globalThis.fetch=fetch;s.stop();p.dispose()}
})
test('a solid above an indexed patch stops the support ray across levels',()=>{
  const p=new PhysicsService(),s=new TraversalService(p)
  s.bind(fixture())
  const b=p.registerBody({owner:'test',id:'ceiling',level:2,mode:'static',position:[0,1.3,-.3],
    parts:[{id:'glass',shape:{kind:'box',half:[1,.01,1]}}]})
  assert(b.ok)
  assert.equal(s.supportAt([0,1.5,-.3],0).obstruction.part,'glass')
  b.remove()
  assert.equal(s.supportAt([0,1.5,-.3],0).point[1],1)
  s.stop();p.dispose()
})
test('a body carries local anchors, contact velocity and a final removal notification',()=>{
  const p=new PhysicsService(),s=new TraversalService(p)
  const b=p.registerBody({owner:'test',id:'platform',mode:'awake',mass:10,gravity:false,velocity:[1,0,0],
    position:[0,0,0],parts:[{id:'top',shape:{kind:'box',half:[.6,.5,.3]},offset:[0,.5,-.3]}]})
  assert(b.ok)
  s.bind({...fixture(),body:b.handle})
  const c=s.query(search).marks[0],events=[]
  s.changed(e=>events.push(e))
  p.advance(1/60)
  assert.equal(s.approach({feet:[0,0,1],origin:[0,1,1],reach:1,level:0},c).status,'stale')
  assert(s.query(search).marks[0].edge[0][0]>-.6)
  b.remove()
  assert.equal(events.at(-1).kind,'removed')
  assert(events.at(-1).velocity[0]>.99)
  assert.equal(s.size,0)
  s.stop();p.dispose()
})
test('unload rejects ready and readers even if the transport ignores abort',async()=>{
  const p=new PhysicsService(),s=new TraversalService(p)
  const read=s.loads.read(1,'missing',new AbortController().signal,()=>new Promise(()=>{}),()=>()=>{})
  const ready=s.ready(1)
  await Promise.resolve()
  s.loads.unload(1)
  await Promise.all([assert.rejects(read,/missing/),assert.rejects(ready,/missing/)])
  s.stop();p.dispose()
})
