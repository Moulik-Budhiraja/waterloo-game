import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Vector3} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import {TraversalService} from './service.ts'
import {city} from './city.ts'
import {world} from './world.ts'
import {install} from './providers.ts'
import {railTrial,locality,consumers} from './trials.ts'
import {verifyLive} from '../../../tools/things/traversal-markup/live.mjs'
import {load} from '../../../tools/world/wishlist.mjs'

test('8: inferred crown, missing floor, blocked exit, rotation and retirement',()=>{
  verifyLive(8,{anchor:[442.25,-739.09],rails:0,trial:railTrial()})
})
test('9: both outcomes for every direct consumer',async()=>{
  const rows=await consumers()
  assert.deepEqual(rows.map(r=>r[0]).sort(),load().filter(i=>i.deps.includes('traversal-markup')).map(i=>i.id).sort())
  for(const [,a,b] of rows)assert.deepEqual([a,b],['clear','stale'])
})
test('10: unrelated cells, vertical isolation and release',()=>verifyLive(10,locality()))
test('actual legacy controller, loaded furniture, wet boundaries and retirement',async()=>{
  const {site,phys,plan,ground,interior,where}=await import('../../../tests/world.mjs')
  const rooms={live:new Map()},ctx={plan,ground,physics:phys,rooms,sound:{},city:{life:{}}}
  const p=new PhysicsService(liveWorld(ctx)),s=new TraversalService(p)
  const previous=globalThis.fetch
  globalThis.fetch=async path=>new Response(await readFile('public'+path))
  try{
    install(s,phys,new AbortController().signal,ctx.city.life)
    city(s,ctx)
    s.world=world(ctx,p)
    await s.ready(0)
    const q=s.inventory()
    assert(q.some(r=>r.owner==='site'))
    assert(q.some(r=>r.id.startsWith('porter/rail/')))
    const f=site.furniture.items[0]
    const v=(x,y,z)=>new Vector3(x,y,z).applyMatrix4(f.matrix).toArray()
    const c=s.query({bounds:[[14,5,66],[18,7,70]],origin:v(0,.4572,.165),level:0,kinds:['seat']}).marks[0]
    const actor={feet:v(0,.15,1),origin:v(0,.6,1),reach:2,path:[],level:0}
    const r=s.approach(actor,c)
    assert.equal(r.status,'blocked')
    assert.equal(r.controller?.part,'outdoor')
    const wet=s.query({level:0,bounds:[[880,-20,320],[1320,10,630]],origin:[1080,0,430],kinds:['water-entry']})
    assert(wet.shores.some(a=>a.surface===-6.267))
    for(const a of wet.shores){
      assert.equal(a.active,false)
      assert(!phys.wet(a.dry[0],a.dry[2])&&phys.wet(a.wet[0],a.wet[2]))
    }
    const layout=where('MC'),room=interior(layout,1)
    rooms.live.set(layout,room)
    await s.ready(1)
    assert(s.inventory().some(q=>q.level===1))
    rooms.live.clear()
    assert(!s.inventory().some(q=>q.level===1))
    await assert.rejects(s.ready(1))
  }finally{globalThis.fetch=previous;s.stop();p.dispose()}
})

test('survey rows without physical owners remain unavailable and release once',async()=>{
  const {readPlacements}=await import('./placements.ts')
  const {fixture}=await import('./diagnostic.ts')
  const p=new PhysicsService(),s=new TraversalService(p),ctrl=new AbortController()
  let released=0,samples=0
  const source={coverage:async()=>({}),query:async()=>({revision:'current',
    rows:['live','absent'].map(id=>({id,status:'active'})),release(){released++}}),supportY(){samples++;return 0}}
  const h=await readPlacements(s,source,'test/benches',[0,0,1,1],ctrl.signal,
    row=>row.id==='live'?{...fixture(),instance:row.id}:undefined)
  assert.deepEqual(h.rows.map(r=>r.available),[true,false])
  assert.equal(samples,1)
  assert.equal(s.inventory().length,1)
  ctrl.abort();h.release()
  assert.equal(released,1)
  assert.equal(s.size,0)
  s.stop();p.dispose()
})

test('ground rectangle requires continuous grass, dry support and overhead space',async()=>{
  const {grass}=await import('./grass.ts')
  const p=new PhysicsService()
  let edge=1,wet=false
  const ctx={physics:{wet:()=>wet},ground:{surfaces:{groundRegion:()=>({revision:1,polygons:[
    {part:'grass',code:1,points:[[-1,0,-1],[edge,0,-1],[edge,0,1],[-1,0,1]]}
  ]})}}}
  const read=()=>grass(ctx,p,[0,0,0],[1,0,0],'lie')
  assert(read())
  edge=.899
  assert.equal(read(),null)
  edge=1;wet=true
  assert.equal(read(),null)
  wet=false
  const roof=p.registerBody({id:'roof',owner:'fixture',mode:'static',position:[0,.57,0],
    parts:[{id:'top',shape:{kind:'box',half:[1,.01,1]}}]})
  assert(roof.ok)
  assert.equal(read(),null)
  roof.remove()
  assert(read())
  p.dispose()
})

test('a rig excludes its own bones while other actors still block',async()=>{
  const {fixture,search}=await import('./diagnostic.ts')
  const p=new PhysicsService(),s=new TraversalService(p)
  try{
    s.bind(fixture())
    const c=s.query(search).marks[0]
    const actor={feet:[0,0,1],level:0,origin:[0,1,1],reach:1,path:[],rigId:'player'}
    const add=id=>p.registerBody({owner:'rig/Hips',id,group:'actor',mode:'static',position:[0,1,id==='other'?.6:1],
      parts:[{id:'hips',shape:{kind:'sphere',radius:.12}}]})
    assert(add('player').ok)
    assert.equal(s.approach(actor,c).status,'clear')
    assert(add('other').ok)
    assert.equal(s.approach(actor,c).status,'blocked')
  }finally{s.stop();p.dispose()}
})
