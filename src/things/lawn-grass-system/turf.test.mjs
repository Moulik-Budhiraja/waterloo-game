import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,MeshLambertMaterial,Texture,Matrix4,PerspectiveCamera,Vector4} from 'three'
import {data,ground,phys} from '../../../tests/world.mjs'
import {random} from '../../geo.ts'
import {lawnAt,claimLawn} from '../../grass.ts'
import {Terrain} from '../../terrain.ts'
import {Surfaces} from '../ground-surfaces/index.ts'
import {Atlas} from '../ground-surfaces/atlas.ts'
import {hash} from '../material-library/catalog.ts'
import {generations} from '../weeds-and-volunteer-plants/loader.ts'
import {checked,coverage,exposed,fallback,inPlay,linear,grown,neighbour,profiles,seasonalLawns,smooth,stand,tall,volume} from './profiles.ts'
import {cell,draws,first,seed} from './roots.ts'
import {crosses,join,plant,reader,rooted} from './surface.ts'
import {capacity,pack,residents} from './window.ts'
import {service} from './index.ts'
import {TurfStage} from './stage.ts'
import {outline} from './base.ts'

const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e,a+' is not '+b)
const healthy={vigour:1,stress:0},run='area-904'
const count=t=>Array.from({length:12},(_,r)=>16*coverage(t.density,r)).reduce((a,b)=>a+b)

test('profiles give the specified stand, counts and midtones',()=>{
 const expected={fine:[8,192],sport:[35,192],lawn:[80,160],boulevard:[110,144],rough:[180,128]}
 for(const [profile,[height,density]] of Object.entries(expected)){
  const t=grown({profile},healthy)
  assert.equal(t.height,height);assert.equal(t.density,density)
  near(count(t),density)
  assert.deepEqual(t.colour,linear(profiles[profile].colour))
  near(tall(t,.85+.3*.5),height)
 }
 near(linear('597541')[1],((117/255+.055)/1.055)**2.4)
})
test('season, cut and bare ground scale the lawn as specified',()=>{
 for(const [vigour,stress,height,density] of [[1,0,80,160],[1,.5,72,140],[1,1,64,120],[0,0,48,120],[.5,0,64,140]]){
  const t=grown({profile:'lawn'},{vigour,stress})
  near(t.height,height);near(t.density,density);near(t.shares.reduce((a,b)=>a+b),1)
 }
 const thin=grown({profile:'lawn'},{vigour:1,stress:.5})
 assert.deepEqual([7,8,9].map(r=>coverage(thin.density,r)),[1,.75,0])
 near(grown({profile:'sport',cut:60},healthy).height,35);near(grown({profile:'lawn',cut:60},healthy).height,60)
 near(tall(grown({profile:'lawn',cut:60},healthy),1.15),60)
 near(tall(grown({profile:'lawn',height:300},healthy),1.15),300)
 assert.deepEqual([0,.5,1].map(bare=>count(grown({profile:'lawn',bare},healthy))),[160,80,0])
 const dormant=grown({profile:'lawn'},{vigour:0,stress:0})
 assert.deepEqual([1,.56,.32,.08].map(c=>+(dormant.height*exposed(c)).toFixed(6)),[0,0,24,48])
 assert.deepEqual([8,10,12].map(volume),[1,.5,0])
 for(const bad of [{height:301},{height:-1},{density:193},{density:NaN},{cut:-1},{bare:1.1},{colour:'red'},{profile:'moss'}])
  assert.throws(()=>checked({profile:'lawn',...bad}),RangeError)
})
test('the lawn in play stays in its July state until every lawn can change',()=>{
 const winter={vigour:0,stress:0},drought={vigour:1,stress:1}
 assert.equal(seasonalLawns,false)
 for(const season of [winter,drought,healthy]){
  const t=grown(stand(),inPlay(season))
  assert.deepEqual([t.height,t.density],[80,160]);assert.deepEqual(t.colour,linear(neighbour))
  // The switch hands the same seasons through untouched, in the stated colour.
  assert.deepEqual(inPlay(season,true),season);assert.deepEqual(grown(stand(true),season),grown({profile:'lawn'},season))
 }
})
test('without a calendar the noon ramps and an ordinary fortnight stand in',()=>{
 const noon=(m,d,h=16)=>Date.UTC(2026,m-1,d,h)
 assert.deepEqual(fallback(2026,noon(7,16)),{vigour:1,stress:0})
 assert.equal(fallback(2026,noon(3,25)).vigour,0);assert.equal(fallback(2026,noon(5,1)).vigour,1)
 near(fallback(2026,(noon(3,25)+noon(5,1))/2).vigour,.5);near(fallback(2026,(noon(10,20)+noon(11,10,17))/2).vigour,.5)
 assert.deepEqual([5,12.5,20].map(w=>fallback(2026,noon(7,16),w).stress),[1,.5,0])
})
test('every root has its own stable draw in the half-open grid',()=>{
 for(const s of [0,1,-7,2**32-1])assert.equal(first(s),random(s)())
 const stem=seed(run,'ground')
 const d=draws(stem,-3,5)
 assert.equal(d('rank',7),random(hash(run,'ground',-3,5,7,'rank'))())
 assert.equal(d('turn'),random(hash(run,'ground',-3,5,'turn'))())
 assert.deepEqual([-.001,0,.25].map(x=>Math.floor(x*4)),[-1,0,1])
 const turns=new Set(),bends=[0,0,0]
 for(let c=-40;c<40;c++)for(let r=-40;r<40;r++){
  const roots=cell(stem,c,r),turn=Math.floor(4*draws(stem,c,r)('turn'))
  turns.add(turn)
  assert.deepEqual(roots.map(q=>q.rank),[...Array(12).keys()])
  assert.equal(new Set(roots.map(q=>q.slot)).size,12)
  const [w,h]=turn&1?[3,4]:[4,3],seen=new Set()
  for(const q of roots){
   assert.ok(q.x>=c/4&&q.x<(c+1)/4&&q.z>=r/4&&q.z<(r+1)/4)
   seen.add(Math.floor((q.x*4-c)*w)+'/'+Math.floor((q.z*4-r)*h))
   assert.ok(q.width>=4&&q.width<8&&q.factor>=.85&&q.factor<1.15&&q.azimuth<2*Math.PI)
   bends[q.bend]++
  }
  // One root in each subcell, whichever way the pattern is turned.
  assert.equal(seen.size,12)
 }
 assert.equal(turns.size,4)
 for(const n of bends)near(n/76800,1/3,.01)
 // A zero draw stays on the closed side of the cell in every turn.
 for(const turn of [0,.25,.5,.75])for(const q of cell(stem,0,0,(p)=>p==='turn'?turn:0)){
  assert.ok(q.x>=0&&q.x<.25&&q.z>=0&&q.z<.25)
  assert.deepEqual([q.azimuth,q.width,q.factor],[0,4,.85])
 }
})
test('a base may come within a millimetre of a hard edge but never touch it',()=>{
 // A 1 m square of turf with concrete from x=0 westward.
 const square=(id,code,a,b)=>[[[a,0,0],[b,0,0],[b,0,1]],[[a,0,0],[b,0,1],[a,0,1]]].map((v,i)=>({v,id:i,part:{id,code,ring:[]}}))
 const edges=list=>list.flatMap(f=>f.v.map((p,i)=>{const q=f.v[(i+1)%3];return [p[0],p[2],q[0],q[2]]}))
 const patch=(turf,hard=[],soft=[])=>({turf,hard:edges(hard),soft:edges(soft),level:false})
 // Azimuth 3π/2 lays the width along x, square to the edge.
 const root=(x,width=8)=>({x,z:.4,azimuth:1.5*Math.PI,width,factor:1,bend:0,rank:0,slot:0})
 const wall=patch(square('t',1,0,1),square('walk',3,-1,0))
 assert.ok(rooted(root(.005),wall));assert.equal(rooted(root(.004),wall),undefined);assert.equal(rooted(root(.003),wall),undefined)
 assert.equal(rooted(root(-.1),wall),undefined)
 // The same holds at a hole with no surface of its own.
 const pit=patch(square('t',1,0,1))
 assert.ok(rooted(root(.005),pit));assert.equal(rooted(root(.004),pit),undefined)
 // A 0.10 m strip is far too narrow for the old clump.
 const strip=patch(square('t',1,0,.1),[...square('walk',3,-1,0),...square('road',5,.1,1)])
 const q=rooted(root(.05),strip)
 near(q.x-.004,.046);near(.1-q.x-.004,.046);assert.equal(q.join,1)
 assert.ok(!crosses(0,0,1,0,[0,1e-3,1,1e-3]));assert.ok(crosses(0,0,1,0,[.5,0,2,0]));assert.ok(crosses(0,0,1,0,[1,0,1,5]))
 // Open soil alone thins the margin.
 const soft=patch(square('t',1,0,1),[],square('bed',2,-1,0))
 for(const d of [.005,.06,.12,.3])near(rooted(root(d),soft).join,smooth(.5+.5*Math.min(d,join)/join))
 near(smooth(.5+.5*.06/join),.84375)
})
test('lawn 904 grows on its drawn faces only, outside the pitch and the walk',t=>{
 const index=ground.surfaces=new Surfaces(data,ground),terrain=new Terrain(data,ground,{})
 t.after(()=>{ground.surfaces=undefined})
 const splits=JSON.parse(readFileSync(new URL('../../../public/assets/things/ground-surfaces/manifest.json',import.meta.url))).splits
 const b=readFileSync(new URL('../../../public/assets/things/ground-surfaces/-3_-3.bin',import.meta.url))
 index.pages.set('-3_-3',new Atlas('-3_-3',b.buffer.slice(b.byteOffset,b.byteOffset+b.length),splits?.['-3_-3']))
 const g=terrain.shape(-768,-768)
 t.after(()=>g.dispose())
 const stem=seed(run,'ground'),cells=reader(index,run)
 cells.refresh()
 const occupied=(x,y,z,r)=>phys.wet(x,z)||!!phys.plan.at(x,z)||phys.outdoor.blocked(x,y+.1,z,r,.18)
 const grow=(i,j)=>plant(stem,i,j,cells.block(i,j),occupied)
 let total=0,margin=0
 for(let i=-718;i<-692;i++)for(let j=-706;j<-680;j++)for(const r of grow(i,j)){
  const hit=index.groundAt(r.x,r.z)
  assert.equal(hit.part,run);near(r.y,hit.y,.001)
  near(r.normal[0]*hit.normal.x+r.normal[1]*hit.normal.y+r.normal[2]*hit.normal.z,1,1e-6)
  for(const s of [-1,1]){
   const e=s*r.width/2000
   assert.equal(index.groundAt(r.x-Math.sin(r.azimuth)*e,r.z+Math.cos(r.azimuth)*e).part,run)
  }
  total++
  // Ground the old clump had to leave bare beside a walk.
  if(!lawnAt(phys,r.x,r.z))margin++
 }
 assert.ok(total>60000&&margin>500,total+' roots, '+margin+' in the old margin')
 // The pitch fills the hole. Nothing of this lawn reaches into it.
 for(const [x,z] of [[-705,-654],[-700,-640]]){
  assert.equal(index.groundAt(x,z).part,'area-86')
  assert.deepEqual(grow(Math.floor(x),Math.floor(z)),[])
 }
 // An unloaded neighbour leaves a square unknown, never bare.
 assert.equal(grow(-780,-600),undefined)
 // The same seeds return after a reset and from the other direction.
 const before=grow(-700,-690)
 cells.clear();grow(-699,-690)
 assert.deepEqual(grow(-700,-690),before)
})
test('a record keeps the root to well under a millimetre',()=>{
 const rows=cell(seed(run,'ground'),-2800,-2760).map(r=>({...r,y:16.385,normal:[.1,Math.sqrt(1-.05),-.2],join:.5}))
 const out=new Uint32Array(192*4*2),real=new Float32Array(out.buffer)
 pack(rows,out,192*4)
 for(const [k,r] of rows.entries()){
  const [a,,c,d]=out.subarray(768+4*k,772+4*k)
  near(((a&65535)+.5)/65536,r.x-Math.floor(r.x),1e-5);near(((a>>>16)+.5)/65536,r.z-Math.floor(r.z),1e-5)
  near(real[769+4*k],r.y,1e-5)
  near((c&4095)/4096*2*Math.PI,r.azimuth,1e-3);near(4+4*(c>>>12&255)/255,r.width,.01)
  near(.85+.3*(c>>>20&1023)/1023,r.factor,2e-4);assert.equal(c>>>30,r.bend)
  near(((d&511)-256)/320,.1,.002);near(((d>>>9&511)-256)/320,-.2,.002)
  near((d>>>18&255)/255,.5,.002);assert.equal(d>>>26&15,r.rank);assert.equal(d>>>31,1)
 }
 assert.ok(out.subarray(768+48).every(v=>v===0)&&out.subarray(0,768).every(v=>v===0))
})
test('each camera draws its own bounded window and shares the planted squares',()=>{
 const stem=seed(run,'ground')
 const source={bounds:[-900,-900,900,900],height:()=>0,plant(i,j){
  const rows=[]
  for(let c=4*i;c<4*i+4;c++)for(let r=4*j;r<4*j+4;r++)for(const q of cell(stem,c,r))rows.push({...q,y:0,normal:[0,1,0],join:1})
  return rows
 }}
 const store=residents(new Texture(),{value:0}),renderer={getCurrentViewport:v=>v.copy(new Vector4(0,0,960,540))}
 const wind=(p,out)=>{for(let i=0;i<p.length/3;i++){out[2*i]=p[3*i];out[2*i+1]=p[3*i+2]}}
 const look=(x,y,z,yaw=0,pitch=-.53)=>{
  const c=new PerspectiveCamera(56,960/540,.05,1250)
  c.position.set(x,y,z);c.rotation.set(pitch,yaw,0,'YXZ');c.updateMatrixWorld();c.updateProjectionMatrix()
  return c
 }
 const auto=store.view(renderer,look(.5,3.8,.5),source,wind,.13,false)
 const data=store.uniforms.lgWindow.value.image.data
 // Corner winds sit at the corners of the right square.
 for(let n=0;n<auto;n++){
  const [i,j]=data.subarray(12*n)
  assert.deepEqual([...data.subarray(12*n+4,12*n+12)],[i,j,i+1,j,i,j+1,i+1,j+1])
 }
 const all=store.view(renderer,look(.5,3.8,.5),source,wind,.13,true)
 assert.equal(all,625);assert.ok(auto>60&&auto<300,String(auto))
 assert.ok(all*192<=120000&&all*192*3<=360000)
 const planted=store.stats().planted
 assert.equal(store.view(renderer,look(.5,3.8,.5),source,wind,.13,false),auto)
 assert.equal(store.stats().planted,planted)
 // From the air nothing is close enough, so nothing is even planted.
 assert.equal(store.view(renderer,look(300,22,300,0,-.46),source,wind,.13,false),0)
 assert.equal(store.stats().planted,planted)
 // Two full windows fit together. A third retires the oldest squares.
 store.view(renderer,look(100.5,1,.5),source,wind,.13,true)
 assert.equal(store.stats().blocks,1250)
 assert.ok(store.block(0,0)&&store.block(100,0))
 store.view(renderer,look(200.5,1,.5),source,wind,.13,true)
 assert.equal(store.stats().blocks,capacity)
 const slots=new Set()
 for(let i=-20;i<220;i++)for(let j=-20;j<20;j++){const b=store.block(i,j);if(b)slots.add(b.slot)}
 assert.equal(slots.size,capacity)
 store.dispose();assert.equal(store.stats().blocks,0)
})
test('making room never takes the slot of a square without roots',()=>{
 const stem=seed(run,'ground')
 // West of zero is paved. Nothing grows there, but the lawn still asks.
 const source={bounds:[-900,-900,900,900],height:()=>0,plant(i,j){
  const rows=[]
  if(i>=0)for(let c=4*i;c<4*i+4;c++)for(let r=4*j;r<4*j+4;r++)for(const q of cell(stem,c,r))rows.push({...q,y:0,normal:[0,1,0],join:1})
  return rows
 }}
 const store=residents(new Texture(),{value:0}),renderer={getCurrentViewport:v=>v.copy(new Vector4(0,0,960,540))}
 const wind=(p,out)=>out.fill(0),eye=new PerspectiveCamera(56,960/540,.05,1250)
 const visit=x=>{
  eye.position.set(x,1,.5);eye.updateMatrixWorld()
  return store.view(renderer,eye,source,wind,.13,true)
 }
 assert.equal(visit(-400.5),0);assert.ok(store.block(-400,0));assert.equal(store.block(-400,0).count,0)
 for(const x of [100.5,200.5,300.5]){
  assert.equal(visit(x),625)
  const slots=store.chosen.map(c=>c.block.slot)
  assert.ok(slots.every(s=>s>=0&&s<capacity),x+' has slot '+Math.min(...slots));assert.equal(new Set(slots).size,625)
 }
 const {updateRanges}=store.uniforms.lgRoots.value
 assert.ok(updateRanges.every(r=>r.start>=0&&r.start+r.count<=store.uniforms.lgRoots.value.image.data.length))
 // A long walk over paving does not pile up either.
 for(let x=-800;x<-100;x+=25)visit(x+.5)
 assert.ok(store.stats().empty<=capacity,String(store.stats().empty))
 assert.ok(store.block(300,0)?.count)
 store.dispose();assert.equal(store.stats().empty,0)
})
test('skipping a square never changes the air over its neighbours',()=>{
 // Sloped ground, and air which quickens with height as it does over a wall.
 const stem=seed(run,'ground'),slope=(x,z)=>.2*x+.1*z
 const source={bounds:[-900,-900,900,900],height:slope,plant(i,j){
  const rows=[]
  for(let c=4*i;c<4*i+4;c++)for(let r=4*j;r<4*j+4;r++)for(const q of cell(stem,c,r))rows.push({...q,y:slope(q.x,q.z),normal:[0,1,0],join:1})
  return rows
 }}
 const wind=(p,out)=>{for(let i=0;i<p.length/3;i++){out[2*i]=p[3*i+1];out[2*i+1]=p[3*i]}}
 const renderer={getCurrentViewport:v=>v.copy(new Vector4(0,0,960,540))}
 const store=residents(new Texture(),{value:0}),data=store.uniforms.lgWindow.value.image.data
 const air=(yaw,full)=>{
  const c=new PerspectiveCamera(56,960/540,.05,1250)
  c.position.set(.5,4,.5);c.rotation.set(-.5,yaw,0,'YXZ');c.updateMatrixWorld();c.updateProjectionMatrix()
  const n=store.view(renderer,c,source,wind,.13,full)
  return new Map(Array.from({length:n},(_,k)=>[data.slice(12*k,12*k+2).join(),[...data.slice(12*k+4,12*k+12)]]))
 }
 for(const yaw of [0,.7,2.4,-1.3]){
  const some=air(yaw,false),all=air(yaw,true)
  assert.ok(some.size>50&&some.size<all.size)
  for(const [k,v] of some)assert.deepEqual(v,all.get(k),k)
 }
 store.dispose()
})
test('the service separates missing ground, exclusions and turf',async()=>{
 const tiles=new Map([['0_0',{}]])
 const surface={tiles,revision:1,groundAt:(x,z)=>x<0?null:{x,y:2,z,part:x>10?'walk':run},
  groundRegion:([a,b,c,d])=>({polygons:[{part:run,points:[[a,2,b],[c,2,b],[c,2,d],[a,2,d]]},{part:'walk',points:[[0,0,0],[9,0,0],[9,0,9]]}]})}
 const s=service({ground:surface,run,bounds:[0,0,20,20],season:()=>healthy,cover:()=>({snowDepthM:.016,wetness:.25})}),{api}=s
 assert.equal(api.at(1,1,'roof').available,false);assert.throws(()=>api.at(NaN,1),RangeError)
 assert.equal(api.at(-1,1).reason,'Ground page pending');assert.equal(api.at(11,1).excluded,'walk')
 const at=api.at(1,1)
 near(at.rest,.08);near(at.present,.04);assert.equal(at.density,160);assert.equal(at.confidence,'inferred')
 assert.throws(()=>api.region([2,0,1,1]),RangeError);assert.throws(()=>api.region([0,0,NaN,1]),RangeError)
 assert.deepEqual(api.region([1,1,1,5]).rings,[])
 const region=api.region([0,0,2,3])
 near(region.area,6);assert.equal(region.sample(2,1),null);assert.equal(region.sample(0,0).run,run)
 region.release();assert.throws(()=>region.sample(0,0))
 // Readiness waits, replays to late listeners and rejects a failure.
 const early=api.grassReady(['0_0']),events=[]
 const off=api.grassChanged(n=>events.push(n))
 assert.equal(events.length,0)
 s.published();await early;assert.equal(events.length,1)
 api.grassChanged(n=>events.push(n))();assert.equal(events.length,2)
 await assert.rejects(api.grassReady([],s.revision-1),/Stale/)
 // Owners combine. Nothing changes before a commit or after a stale one.
 const base=api.stageTurf('survey',1,{profile:'boulevard'}),mower=api.stageTurf('mower',1,{cut:60}),second=api.stageTurf('other',1,{cut:70,bare:.5})
 near(api.turf().height,80)
 base.commit();mower.commit();second.commit()
 near(api.turf().height,60);near(api.turf().density,72);assert.equal(api.turf().profile,'boulevard')
 assert.throws(()=>base.commit(),/Stale/);assert.throws(()=>api.stageTurf('mower',1,{cut:10}),/Stale/)
 assert.throws(()=>api.stageTurf('mower',2,{cut:400}),RangeError)
 api.stageTurf('mower',2,null).commit();near(api.turf().height,70)
 off();off()
 const late=api.grassReady(['9_9'])
 s.failed({key:run,stage:'blade',reason:'missing'})
 await assert.rejects(late,/blade: missing/)
 s.withdrawn()
 const last=api.grassReady()
 s.stop();await assert.rejects(last,{name:'AbortError'})
 assert.deepEqual([s.stats().waiting,s.stats().subscribers],[0,0])
 assert.throws(()=>api.at(1,1),{name:'AbortError'})
})
test('a ticket waits 45 seconds once and a shared blade 18 in two tries',async()=>{
 let now=0
 const timers=new Set(),flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve()}
 const after=(ms,fn)=>{const t={at:now+ms,fn};timers.add(t);return ()=>timers.delete(t)}
 const to=async at=>{
  for(let t;t=[...timers].filter(t=>t.at<=at).sort((a,b)=>a.at-b.at)[0];){now=t.at;timers.delete(t);t.fn();await flush()}
  now=at;await flush()
 }
 for(const [limits,gap,steps] of [[[45000],0,[[44999,1,1],[45000,1,0]]],
  [[8000,8000],2000,[[7999,1,1],[9999,1,1],[10000,2,1],[17999,2,1],[18000,2,0]]]]){
  now=0
  let calls=0,view=null,released=0
  const loader=generations('blade',v=>{view=v},{limits,gap,after})
  await loader.restart(async()=>({release(){released++}}))
  const old=view
  void loader.restart(()=>{calls++;return new Promise(()=>{})})
  for(const [at,n,pending] of steps){await to(at);assert.deepEqual([calls,loader.stats().pending],[n,pending],String(at))}
  assert.match(loader.stats().error,/timeout/);assert.equal(view,old);assert.equal(released,0);assert.equal(timers.size,0)
  loader.stop();loader.stop();assert.equal(released,1)
 }
})
test('one claim at a time and the ground finish leaves no trace',()=>{
 const gfx={},off=claimLawn(gfx,()=>true)
 assert.throws(()=>claimLawn(gfx,()=>true),/claimed/)
 off();off();claimLawn(gfx,()=>false)()
 const stage=new TurfStage(),m=new MeshLambertMaterial()
 m.customProgramCacheKey=()=>'fields'
 stage.track(m)
 const key=m.customProgramCacheKey(),version=m.version
 const release=stage.bind({version:'turf',compile(s){s.fragmentShader+='turf'}})
 assert.equal(m.customProgramCacheKey(),key+'-turf');assert.ok(m.version>version)
 const shader={fragmentShader:'',vertexShader:'',uniforms:{}}
 m.onBeforeCompile(shader,null);assert.equal(shader.fragmentShader,'turf')
 assert.throws(()=>stage.bind({version:'x',compile(){}}),/bound/)
 release();release();assert.equal(m.customProgramCacheKey(),key)
 m.dispose();assert.equal(stage.count,0)
 const {count,ring,box}=outline(data.areas[904].p)
 assert.equal(count,data.areas[904].p.length);near(ring.value.at(-1),data.areas[904].p.at(-1)[1],1e-4)
 near(box.value.x,Math.min(...data.areas[904].p.map(p=>p[0])))
})
