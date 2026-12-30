import test from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../../../src/things/ladders-and-fire-escapes/run.ts'
import {readAsset,costFor,partsFor,shapesFor} from '../../../src/things/asset-pipeline/index.ts'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const w={forward:1,run:false,jump:false},idle={...w,forward:0},down={...w,forward:-1,run:true}
function play(r,t,input=w){for(let i=0;i<Math.round(t*60);i++)r.step(1/60,input)}
function near(a,b){assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)}
function at(r,n,t){near(r.events.find(e=>e.name===n)?.time,t)}
for(const sprint of [false,true])test('ascent sprint='+sprint,()=>{
 const r=new Run(),t=sprint?3.6:6.6
 assert.equal(r.graph.rung.length,9);assert.equal(r.graph.links.length,8)
 near(r.graph.rung[0].hands[1][0]-r.graph.rung[0].hands[0][0],.25)
 play(r,t,{...w,run:sprint})
 at(r,'grip',.15);at(r,'mounted',.3);at(r,'boot',sprint?.6:.9);at(r,'exit',t)
 assert.deepEqual(r.events.filter(e=>e.name==='boot').map(e=>e.part),[0,1,2,3,4,5,6,7,8])
 near(r.h,3);assert.equal(r.occupied,false)
})
for(const hatch of [false,true])test('return hatch='+hatch,()=>{
 const r=new Run();r.hatch=hatch;r.fraction=1;r.above()
 r.step(.05,{...idle,interact:true});play(r,.25,idle);play(r,.7,down)
 assert.equal(r.operate(false),false);play(r,1.6,down)
 at(r,'exit',2.6);assert.equal(r.sliding,false);near(r.h,0)
})
test('unlocked automatic lift',()=>{
 const r=new Run();r.hatch=true;play(r,7.45)
 at(r,'lever',2.72);at(r,'latch',2.87);at(r,'open',3.27);at(r,'recovered',3.57);at(r,'exit',7.45)
})
test('locked until fresh input',()=>{
 const r=new Run();r.hatch=r.locked=true;play(r,4)
 assert.equal(r.events.filter(e=>e.name==='rattle').length,1);near(r.h,1.21);assert.ok(r.bearing)
 r.locked=false;play(r,.1,idle);play(r,1);at(r,'open',4.65);assert.ok(r.h>1.21)
})
test('jam and remaining travel',()=>{
 const r=new Run();r.hatch=true;r.obstruction=.5;r.operate(true);r.step(.6,idle)
 near(r.fraction,.5);assert.equal(r.bearing,false);r.obstruction=null;r.operate(true);r.step(.7,idle);at(r,'open',.95)
})
test('early and late release',()=>{
 for(const duration of [.1,.2]){
  const r=new Run();play(r,duration);play(r,1,idle);assert.equal(r.occupied,duration===.2)
 }
})
test('recheck at grip, neutral and retry',()=>{
 const r=new Run();play(r,.1);r.blocked=true;play(r,.9);assert.equal(r.occupied,false)
 r.blocked=false;play(r,.1,idle);play(r,.4);assert.ok(r.occupied)
})
test('broken rung, drop once, repair',()=>{
 const r=new Run();play(r,1.5);r.damage(4);play(r,2.5);near(r.h,1.2)
 assert.equal(r.graph.links.length,6);assert.equal(r.graph.rung.length,8)
 r.step(.05,{...idle,jump:true});r.detach();assert.equal(r.events.filter(e=>e.name==='detached').length,1)
 r.damage(4,false);assert.equal(r.graph.links.length,8)
})
test('large update and slide catch',()=>{
 const r=new Run();r.step(2,w);r.step(.1,down);r.step(.15,idle);near(r.h,.9)
 assert.equal(r.sliding,false)
})
test('level manifests, hashes and draw ledger',()=>{
 for(const kind of ['plain','caged','hatch','support']){
  const dir='public/assets/things/ladders-and-fire-escapes/'+kind+'/'
  const a=readAsset(JSON.parse(readFileSync(dir+'manifest.json')))
  assert.ok(partsFor(a,{}).length&&shapesFor(a,{}).length)
  for(const [l,file] of a.variants[0].outputs.entries()){
   const raw=readFileSync(dir+file),n=raw.readUInt32LE(12),g=JSON.parse(raw.subarray(20,20+n))
   assert.equal(createHash('sha256').update(raw).digest('hex'),a.files[file].sha256)
   const cost=costFor(a,'used',l,{},1)
   assert.equal(g.meshes.flatMap(m=>m.primitives).reduce((t,p)=>t+g.accessors[p.indices].count/3,0),cost.triangles)
   assert.equal(cost.textureBytes,0)
  }
 }
})

test('late model, replacement, single visible rig, fresh lease and removal',async t=>{
 const {service}=await import('../../../src/things/ladders-and-fire-escapes/service.ts')
 const {Matrix4,Scene}=await import('three')
 const old=global.fetch,clean=[],scene=new Scene(),physics={},player={x:0,y:0,z:.4,heading:0,grounded:true,elapsed:0}
 const gate=Promise.withResolvers()
 t.after(()=>{global.fetch=old;clean.reverse().forEach(fn=>fn())})
 global.fetch=async url=>new Response(readFileSync('public'+url))
 const bindings=new Set()
 const services={
  'material-library':{open:()=>({ready:gate.promise,pack:{arrays:[null,null]},attach:()=>()=>{},release(){}})},
  'interaction-arbitration':{register:()=>()=>{}},
  'traversal-markup':{bind(input){assert.ok(!bindings.has(input.instance));bindings.add(input.instance);return {release:()=>bindings.delete(input.instance)}}}
 }
 const ctx={scene,physics,player,sound:{},signal:new AbortController().signal,get:id=>services[id],onCleanup:fn=>clean.push(fn)}
 const api=service(ctx),create=()=>api.registerHost('roof','v1',new Matrix4(),{lower:0,upper:3,level:1},{hatch:false},()=>true)
 const stale=create();stale.release()
 const live=create()
 gate.resolve()
 assert.equal(await stale.ready,false);assert.equal(await live.ready,true)
 assert.equal(scene.children.length,1);assert.equal(bindings.size,1)
 api.select();live.tap();physics.access.step(.05,idle)
 assert.equal(live.lease.actor,'player');assert.equal(api.reserve('roof','another',1),undefined)
 const oldLease=live.lease
 live.run.damage(4);assert.equal(bindings.size,1)
 assert.equal(api.operate(oldLease,true),false)
 live.release();assert.equal(scene.children.length,0);assert.equal(bindings.size,0)
 const restored=create();await restored.ready
 assert.equal(restored.run.graph.links.length,6);assert.equal(restored.lease,undefined)
})
