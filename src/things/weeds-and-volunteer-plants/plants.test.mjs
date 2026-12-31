import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {survey,resolve,ringTrials,fit,page,typeAt,names} from './sites.ts'
import {random} from '../../geo.ts'
import {hash} from '../material-library/catalog.ts'
import {bend,heights} from './season.ts'
import {generations} from './loader.ts'

test('curb and fence draws keep their full site identity across short segments',()=>{
 const street='é\0🚆',source='0,0;100,0;1000,0;76000,0',line=[[0,0],[.1,0],[1,0],[76,0]]
 for(const side of [-1,0,1]){
  const rows=ringTrials(line,19,side,street,.05,source)
  assert.equal(rows.length,76)
  for(const [j,t] of rows.entries()){
   const tuple=['weeds-and-volunteer-plants',19,street,'ground',source,side,j]
   assert.deepEqual(t.tuple,tuple)
   assert.equal(t.id,JSON.stringify(tuple))
   const at=j+.3+.4*random(hash(...tuple,'along'))()
   assert.ok(Math.abs(t.x-at)<1e-12)
  }
 }
})
test('compact planting preserves occupied fence and lot roots and spacing',()=>{
 const hit={part:'lawn',code:1,level:'ground',slope:0,y:0}
 const ground={groundAt:()=>hit,supportsAt:()=>[hit]}
 const make=survey({date:'2026-01-01',trees:[],props:[],blocks:[],
  streets:[{type:'fence',p:[[8193,8201],[8207,8201],[8420,8201]]}],
  areas:[{type:'vacant',p:[[8194,8194],[8220,8194],[8220,8201],[8194,8201]]}]},23)
 const roots=compact=>resolve(make(ground,['32_32'],compact),ground.groundAt).filter(r=>r.reason==='occupied')
 const all=roots(false)
 assert.ok(all.some(r=>r.habitat==='fence')&&all.some(r=>r.habitat==='lot'))
 assert.deepEqual(roots(true),all)
})
test('chainage, page and deterministic density boundaries',()=>{
 const line=[[0,0],[.4,0],[1.999,0]]
 const run=ringTrials(line)
 assert.equal(run.length,1)
 assert.equal(run[0].z,.412)
 assert.ok(run[0].x>=.3&&run[0].x<.7)
 assert.deepEqual(run,ringTrials(line))
 assert.equal(ringTrials([[0,0],[.999,0]]).length,0)
 assert.equal(ringTrials([[0,0],[1,0]]).length,1)
 assert.deepEqual([-.001,0,256].map(x=>page(x,0)),['-1_0','0_0','1_0'])
 assert.deepEqual([0,.35,.6,.9,.94].map(x=>typeAt(false,x)),names)
 assert.equal(typeAt(true,.65),'crabgrass')
})
test('opening, invalid supports and one-hop spacing before occupancy',()=>{
 const p={id:'p',x:0,z:0,habitat:'crack',length:.4,width:.012}
 const concrete=()=>({level:'ground',code:3,part:'square',slope:0,y:0})
 for(const [width,n] of [[.009,0],[.01,1],[.012,1]])
  assert.equal(Number(resolve([{...p,width}],concrete)[0].reason==='occupied'),n)
 for(const key of ['sealed','wall','deck'])assert.equal(typeof fit({...p,[key]:true},concrete),'string')
 assert.equal(fit(p,()=>null),'pending')
 const near=[0,.4,.8,1.3].map((x,i)=>({...p,x,id:String(i)}))
 assert.deepEqual(resolve(near.reverse(),concrete).map(r=>r.reason),['occupied','spacing','spacing','occupied'])
 for(const code of [3,5])assert.equal(fit({...p,habitat:'curb'},()=>({...concrete(),code})),'substrate')
})
test('wind taper and saturation',()=>{
 for(const [h,x] of [[0,0],[.5,.0075],[1,.03]])assert.deepEqual(bend(.75,5,0,h),[x,0])
 assert.deepEqual(bend(.75,20,0),[.06,0])
})
test('checked Blender groups, metre heights and triangle budgets',async()=>{
 const root='public/assets/things/weeds-and-volunteer-plants/'
 const manifest=JSON.parse(readFileSync(root+'manifest.json'))
 const bytes=readFileSync(root+'volunteers.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 assert.equal(scene.children.length,15)
 for(const [i,k] of names.entries())for(let j=0;j<3;j++){
  const key=k+'-'+j,g=scene.getObjectByName(key).geometry
  g.computeBoundingBox()
  assert.ok(Math.abs(g.boundingBox.max.y-heights[i])<.001,key)
  assert.ok(g.attributes.color&&g.attributes.uv&&g.index.count<=576)
  const m=manifest[key]
  assert.equal(m.leaves,[6,7,9,9,6][i]+j-1)
  assert.equal(m.buds,[1,2,1,4,5][i])
  assert.equal(m.triangles.reduce((a,b)=>a+b),g.index.count/3)
 }
})
test('replacement, cancellation in retry, late decoder, cold timeout and clean restart',async t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve()}
 const advance=async ms=>{t.mock.timers.tick(ms);await flush()}
 let allocations=0,group=null,late,calls=0
 const make=()=>{allocations++;return {release(){allocations--}}}
 const cold=()=>new Promise(resolve=>{calls++;late=resolve})
 const loader=generations('volunteers.glb',v=>group=v)
 await loader.restart(async()=>make())
 const old=group
 const pending=loader.restart(cold)
 await advance(8000);await advance(2000);await advance(1000)
 assert.equal(calls,2)
 loader.cancel();await pending
 assert.equal(group,old)
 await loader.restart(async()=>make())
 late(make());await flush()
 assert.equal(allocations,1)
 loader.stop();loader.stop()
 const failed=loader.restart(cold)
 await advance(8000);await advance(2000);await advance(8000);await failed
 assert.match(loader.stats().error,/volunteers.glb/)
 assert.equal(group,null)
 await loader.restart(async()=>make())
 assert.equal(loader.stats().ready,3)
 loader.stop()
 assert.equal(allocations,0)
})

test('Toronto calendar, local drought and snow keep the same plant IDs',async t=>{
 const {createClock}=await import('../game-clock/index.ts')
 const {install}=await import('../seasonal-phenology/index.ts')
 const {annual,state}=await import('./season.ts')
 const {owner}=await import('./sites.ts')
 const clock=createClock(Date.UTC(2026,6,10,16)),calendar=install(clock)
 const q=calendar.service,remove=q.register(owner,[annual])
 t.after(()=>{remove();calendar.stop();clock.stop()})
 calendar.setDepartures(0,0);calendar.setWater(20)
 const rows=resolve(names.map((species,i)=>({species,id:String(i),x:i,z:0})),
  ()=>({code:1,level:'ground',slope:0,y:4.59}))
 const sample=(month,day,plants=rows)=>state(q,q.at(Date.UTC(2026,month-1,day,16)),
  {sample:()=>null},{batch(){},sample:()=>({wind:[5,0]})},plants)
 assert.ok(sample(1,16).every(p=>!p.visible))
 assert.deepEqual(sample(5,10).map(p=>p.cover),[1,1,0,1,1])
 assert.equal(sample(5,10)[0].head,'flower')
 assert.equal(sample(5,24)[0].head,'seed')
 const july=sample(7,10)
 assert.deepEqual(july.map(p=>p.head),['closed','flower','fan','flower','flower'])
 const dry=sample(7,10,rows.map(r=>r.x===4?{...r,liquidMm:5,snowDepthM:.6}:r))
 assert.equal(dry[4].height,.5625)
 assert.equal(dry[4].visible,false)
 assert.deepEqual(dry[3],july[3])
 assert.deepEqual(sample(7,10),july)
 assert.equal(sample(7,31)[2].head,'seed')
})

test('species growth respects local water, wind and calendar changes within one batch',async t=>{
 const {createClock}=await import('../game-clock/index.ts')
 const {install}=await import('../seasonal-phenology/index.ts')
 const {state}=await import('./season.ts')
 const clock=createClock(Date.UTC(2026,6,10,16)),calendar=install(clock)
 t.after(()=>{calendar.stop();clock.stop()})
 calendar.setWater(5)
 const q=calendar.service,when=q.current()
 const roots=resolve([{}, {}, {irrigationMm:15}, {liquidMm:12.5}, {}, {}, {}].map((water,i)=>
  ({id:String(i),x:i,z:0,species:'dandelion',...water})),
  (x,z)=>({x,y:4+x/17,z,code:1,level:'ground',slope:0}))
 const visits=[]
 const layer={coating(hit){
  visits.push(hit.x)
  if(hit.x===4)calendar.setWater(20)
  return {wetness:hit.x/10,frost:0,ice:0}
 }}
 const wind={
  batch(points,out){
   assert.deepEqual(Array.from(points),roots.flatMap(r=>[r.x,r.hit.y+.1,r.z]))
   for(let i=0;i<roots.length;i++)out[i*2]=i
  },
  sample:p=>({wind:[p.x,0]})
 }
 const poses=state(q,when,layer,wind,roots)
 assert.deepEqual(visits,[0,1,2,3,4,5,6])
 assert.deepEqual(poses.map(p=>p.S),[1,1,0,.5,1,0,0])
 assert.deepEqual(poses.map(p=>p.wet),visits.map(i=>i/10))
 assert.deepEqual(poses.map(p=>p.tip),poses.map(p=>bend(p.height,p.x,0)))
 const later=state(q,q.current(),layer,wind,roots)
 assert.deepEqual(later.map(p=>p.S),[0,0,0,.5,0,0,0])
 assert.throws(()=>state(q,q.current(),layer,wind,roots.map((r,i)=>i===1?{...r,liquidMm:NaN}:r)),RangeError)
})
