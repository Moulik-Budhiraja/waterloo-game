import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,BufferAttribute,MeshLambertMaterial,Texture} from 'three'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
import {build} from 'esbuild'
import {streamPlans} from '../src/things/ground-surfaces/atlas.ts'
import {Terrain} from '../src/terrain.ts'
import * as streaming from '../src/things/world-streaming/ground.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'
import {Faces} from '../src/things/ground-surfaces/faces.ts'

const {Session,surveyGrid}=streaming
const dir='public/assets/things/ground-surfaces/',manifest=JSON.parse(readFileSync(dir+'manifest.json'))
const length=133*266+512*256
function fixture(keys=['0_0']){
 const session=new Session('v',new ArrayBuffer(8)),page={key:'0_0',ground:{digest:'d',bytes:length,url:'d.bin'}}
 const pages=new Map(keys.map(key=>[key,key===page.key?page:{...page,key}]))
 const surfaces=session.ground.surfaces=new Surfaces()
 const terrain=new Terrain({tiles:keys},session.ground,{material:()=>new MeshLambertMaterial()})
 const drops={image:0,geometry:0}
 session.world.current=()=>({keys})
 session.world.page=k=>pages.get(k)
 session.world.payload=async()=>new ArrayBuffer(length)
 session.image=async()=>{
  const image=new Texture({data:new Uint8Array(1024*1024)})
  image.addEventListener('dispose',()=>drops.image++)
  return image
 }
 session.bind(terrain)
 terrain.shape=(x,z,next=surfaces)=>{
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(3*65536),3))
  g.setIndex([0,1,2])
  const faces=new Faces(g),key=x/256+'_'+z/256
  next.tiles.set(key,faces);faces.retireWithGeometry(next.tiles,key)
  g.addEventListener('dispose',()=>drops.geometry++)
  return g
 }
 const signal=new AbortController().signal
 const stage=async(key=page.key)=>({
  image:await session.world.providers.get('ground').stage(pages.get(key),signal,{visible:true}),
  geometry:surfaces.stageTile(key,{},session.ground)
 })
 const publish=batch=>{batch.image.publish();batch.geometry.publish()}
 const drop=batch=>{batch.image.dispose();batch.geometry.drop()}
 const take=async()=>[await terrain.image(page.key),surfaces.take(page.key)]
 return {stage,publish,drop,take,drops,surfaces,session,page,signal,terrain}
}

test('unclaimed rollback and duplicate disposal retire each resource exactly once',async()=>{
 const f=fixture()
 for(const published of [false,true]){
  const batch=await f.stage()
  if(published)f.publish(batch)
  batch.image.rollback();f.drop(batch);f.drop(batch)
  const n=published?2:1
  assert.deepEqual(f.drops,{image:n,geometry:n})
  assert.equal(f.surfaces.tiles.size,0)
  assert.equal(f.session.warm.size,0)
 }
})

test('an old page cannot reclaim a newer publication or a transferred resource',async()=>{
 const f=fixture(),a=await f.stage(),b=await f.stage()
 f.publish(a)
 const owned=await f.take()
 f.publish(b)
 const current=f.session.ground.pages.get('0_0')
 a.image.rollback();f.drop(a)
 assert(current&&current===f.session.ground.pages.get('0_0'))
 assert.deepEqual(f.drops,{image:0,geometry:0})
 owned.forEach(x=>x.dispose())
 assert.equal(f.surfaces.tiles.size,1)
 f.drop(b)
 assert.deepEqual(f.drops,{image:2,geometry:2})
})

test('replacing an unclaimed page releases its texture and leaves the next owner intact',async()=>{
 const f=fixture(),old=await f.stage(),next=await f.stage()
 f.publish(old);f.publish(next);f.drop(old)
 assert.deepEqual(f.drops,{image:1,geometry:1})
 const owned=await f.take()
 f.drop(next)
 assert.deepEqual(f.drops,{image:1,geometry:1})
 owned.forEach(x=>x.dispose())
 assert.deepEqual(f.drops,{image:2,geometry:2})
})

test('retired terrain batches cannot be published again',async()=>{
 const f=fixture(),batch=await f.stage()
 f.drop(batch)
 assert.throws(()=>batch.image.publish(),/Stale/)
 assert.throws(()=>batch.geometry.publish(),/Stale/)
 assert.equal(f.session.ground.pages.size,0)
})

test('a failed mesh setup releases both claims and a retry survives provider retirement',async()=>{
 const f=fixture(),batch=await f.stage(),{terrain}=f
 f.publish(batch)
 const material=terrain.gfx.material
 terrain.gfx.material=()=>{throw Error('material failure')}
 await assert.rejects(terrain.load(0,0),/material failure/)
 assert.deepEqual(f.drops,{image:1,geometry:1})
 assert.equal(terrain.pending.size+terrain.tiles.size+f.surfaces.tiles.size,0)
 terrain.gfx.material=material
 await terrain.load(0,0)
 f.drop(batch)
 assert.deepEqual(f.drops,{image:1,geometry:1})
 assert.equal(terrain.tiles.get('0_0').mesh.parent,terrain.group)
 terrain.clear()
 assert.deepEqual(f.drops,{image:2,geometry:2})
})

test('a sampled grid cannot change the survey, live grade or a later snapshot',async()=>{
 const f=fixture(),batch=await f.stage()
 const sample=batch.image.snapshot()
 sample.height.fill(200);sample.cover.fill(3)
 assert.equal(batch.image.snapshot().height[0],0)
 const survey=await surveyGrid(f.session.world,f.page,f.signal)
 assert.equal(survey.height[0],0)
 assert.equal(survey.cover[0],0)
 survey.height.fill(100);survey.cover.fill(7)
 f.publish(batch)
 const base=f.session.ground
 assert.equal(base.at(0,0),0)
 assert.equal(base.code(3584,3584),0)
 assert.equal(batch.image.snapshot().height[0],0)
 assert.equal(batch.image.snapshot().cover[0],0)
 f.drop(batch)
})

test('changing a payload reference in place invalidates the staging operation',async()=>{
 const f=fixture(),batch=await f.stage()
 f.page.ground.digest='changed'
 assert.throws(()=>batch.image.publish(),/Stale/)
 await assert.rejects(surveyGrid(f.session.world,f.page,f.signal),/Stale/)
 f.drop(batch)
 assert.deepEqual(f.drops,{image:1,geometry:1})
})

test('live providers release the seven evicted tiles and their backing stores',{skip:!global.gc},async t=>{
 const keys=['0_0','-1_0','0_-1','-1_-1','1_0','0_1','1_1']
 const f=fixture(keys),batches=await Promise.all(keys.map(f.stage))
 batches.forEach(f.publish)
 async function retire(){
  await f.terrain.loadStart(128,128,410)
  assert.equal(f.terrain.tiles.size,keys.length)
  const refs=[...f.terrain.tiles.values()].map(({texture,mesh,key})=>
   [texture,mesh.geometry,f.surfaces.tiles.get(key),texture.image.data.buffer,mesh.geometry.attributes.position.array.buffer]
    .map(o=>new WeakRef(o)))
  f.terrain.clear()
  return refs
 }
 const refs=await retire()
 for(let i=0;i<6;i++){await new Promise(resolve=>setImmediate(resolve));global.gc()}
 const live=refs[0].map((_,i)=>refs.filter(row=>row[i].deref()).length)
 t.diagnostic('Retained textures, geometries, face indexes, image buffers, position buffers = '+live.join(', '))
 assert.equal(f.session.ground.pages.size,keys.length)
 batches.forEach(f.drop)
 assert.deepEqual(live,[0,0,0,0,0])
 assert.deepEqual(f.drops,{image:keys.length,geometry:keys.length})
})

test('one verified grid per staging generation, independent pages and retries',async t=>{
 const session=new Session('v',new ArrayBuffer(8)),world=session.world
 const bytes=new Uint8Array(length)
 function payload(n){
  new Int16Array(bytes.buffer,0,133*133).fill(n)
  const digest=createHash('sha256').update(bytes).digest('hex')
  return {digest,url:digest+'.bin',bytes:bytes.length}
 }
 const page={key:'0_0',ground:payload(100)}
 const local={visible:true},newSignal=()=>new AbortController().signal
 const ground=world.providers.get('ground'),seen=[]
 const surfaces={pages:new Map(),terrain:{},base:session.ground,stageTile(k,plan,base){
  seen.push(base.at(0,0))
  return {publish(){},drop(){}}
 }}
 let reads=0,mode='valid'
 session.image=async()=>new Texture()
 t.mock.method(globalThis,'fetch',async url=>{
  if(url.endsWith('manifest.json'))return Response.json(manifest)
  if(url.endsWith('0_0.bin'))return new Response(readFileSync(dir+'0_0.bin'))
  reads++
  if(mode==='offline')return new Response(null,{status:503})
  const data=bytes.slice()
  if(mode==='corrupt')data[0]=1
  return new Response(data)
 })
 await streamPlans(world,surfaces,manifest.date)
 const atlas=world.providers.get('ground-surfaces')
 const signal=newSignal()
 const batch=await ground.stage(page,signal,local)
 const plan=await atlas.stage(page,signal,local)
 t.diagnostic('Verified ground bodies = '+reads+', bytes = '+reads*bytes.length)
 assert.equal(reads,1)
 assert.deepEqual(seen,[1])
 assert.equal(session.ground.pages.size,0)
 batch.dispose();plan.dispose()
 const other=await ground.stage({...page,ground:payload(200)},signal,local)
 assert.equal(other.snapshot().height[0],200)
 assert.equal(batch.snapshot().height[0],100)
 page.ground=payload(100)
 other.dispose()
 for(const failure of ['corrupt','offline']){
  mode=failure
  await assert.rejects(ground.stage(page,newSignal(),local),failure==='corrupt'?/Integrity/:/503/)
 }
 mode='valid'
 const cancelled=new AbortController()
 const stale=await ground.stage(page,cancelled.signal,local)
 cancelled.abort()
 await assert.rejects(atlas.stage(page,cancelled.signal,local),{name:'AbortError'})
 stale.dispose()
 page.ground=payload(300)
 const retry=newSignal(),next=await ground.stage(page,retry,local)
 const retried=await atlas.stage(page,retry,local)
 assert.deepEqual(seen,[1,3])
 assert.equal(stale.snapshot().height[0],100)
 retried.dispose()
 // The damaged grid is read a second time, past the cache.
 assert.equal(reads,7)
 next.dispose()
 const staged=await ground.stage(page,signal,local)
 const otherSession=new Session('v',new ArrayBuffer(8))
 const isolated=await surveyGrid(otherSession.world,page,signal)
 assert.equal(reads,9)
 const separate=await surveyGrid(world,page,newSignal())
 assert.equal(reads,10)
 assert.notStrictEqual(isolated.height.buffer,staged.snapshot().height.buffer)
 assert.notStrictEqual(separate.height.buffer,staged.snapshot().height.buffer)
 assert.equal((await surveyGrid(world,page,signal)).height[0],300)
 assert.equal(reads,10)
 // The handover is single-use. A late provider revalidates on its own.
 page.ground=payload(400)
 assert.equal((await surveyGrid(world,page,signal)).height[0],400)
 staged.dispose()
 const retired=await ground.stage(page,signal,local)
 retired.dispose()
 page.ground=payload(500)
 assert.equal((await surveyGrid(world,page,signal)).height[0],500)
 assert.equal(reads,13)
 otherSession.world.stop()
 assert.equal(world.stats().reserved,0)
 session.stop()
})

test('failed survey compilation retires the partially built geometry and its image',async()=>{
 const f=fixture(),batch=await f.stage()
 f.publish(batch)
 batch.geometry.drop()
 const {terrain,surfaces}=f
 terrain.shape=Terrain.prototype.shape
 surfaces.compile=g=>{
  g.addEventListener('dispose',()=>f.drops.geometry++)
  throw Error('survey failure')
 }
 await assert.rejects(terrain.load(0,0),/survey failure/)
 f.drop(batch)
 assert.deepEqual(f.drops,{image:1,geometry:2})
})

test('a late fallback read cannot return a superseded or cancelled survey',async t=>{
 const session=new Session('v',new ArrayBuffer(8)),world=session.world
 t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
 const surfaces={pages:new Map(),terrain:{},base:session.ground,stageTile:()=>({drop(){},publish(){}})}
 await streamPlans(world,surfaces,manifest.date)
 const atlas=world.providers.get('ground-surfaces')
 for(const cancel of [false,true]){
  const page={key:'0_0',ground:{bytes:length}},ctrl=new AbortController()
  world.payload=async()=>{
   if(cancel)ctrl.abort()
   else page.ground.bytes++
   return new ArrayBuffer(length)
  }
  await assert.rejects(atlas.stage(page,ctrl.signal,{visible:true}),cancel?{name:'AbortError'}:/Stale/)
 }
 session.stop()
})

test('unloading the page between an image claim and mesh creation cancels the old load',async()=>{
 const f=fixture(),first=await f.stage(),{terrain}=f
 f.publish(first)
 const ready=keys=>{
  f.session.world.current=()=>({keys})
  for(const notify of f.session.world.listeners.get('ready'))notify()
 }
 const old=terrain.load(0,0)
 ready([])
 f.drop(first)
 ready(['0_0'])
 await old
 assert.equal(terrain.tiles.size+terrain.group.children.length,0)
 assert.deepEqual(f.drops,{image:1,geometry:1})
 const next=await f.stage()
 f.publish(next)
 await terrain.load(0,0)
 assert.equal(terrain.tiles.size,1)
 f.drop(next);terrain.clear()
 assert.deepEqual(f.drops,{image:2,geometry:2})
})

test('survey memory accounting reads the verified allocation without copying its arrays',async t=>{
 const {controls}=await import('../src/things/world-streaming/qa.ts')
 const f=fixture(),batch=await f.stage()
 f.publish(batch)
 const slice=ArrayBuffer.prototype.slice
 let copies=0
 t.mock.method(ArrayBuffer.prototype,'slice',function(...args){
  if(this.byteLength===length)copies++
  return slice.apply(this,args)
 })
 const stats=controls(f.session).stats
 assert.equal(stats().bytes,length)
 assert.equal(copies,0)
 const visible=f.session.ground.pages.get('0_0')
 visible.height.buffer.transfer(0)
 assert.equal(f.session.ground.at(0,0),0)
 assert.equal(stats().bytes,length)
 f.drop(batch)
})

test('the browser build reads verified height and cover directly, including across a sheet edge',async t=>{
 // Some class syntax makes esbuild lower even native private fields to WeakMaps.
 const path='src/things/world-streaming/ground.ts'
 const {outputFiles}=await build({entryPoints:[path],target:['es2022','safari16'],format:'esm',write:false,minify:true})
 const entry=new URL('../'+path+'?browser',import.meta.url).href
 const hook=registerHooks({load(url,context,next){
  if(url===entry)return {format:'module',shortCircuit:true,source:outputFiles[0].text}
  return next(url,context)
 }})
 const {LocalGround,surveyGrid}=await import(entry).finally(()=>hook.deregister())
 const ground=new LocalGround(new ArrayBuffer(8))
 const world={payload:async()=>new ArrayBuffer(length)}
 const page=await surveyGrid(world,{key:'0_0',ground:{bytes:length}},new AbortController().signal)
 ground.pages.set('0_0',page)
 page.height.fill(200);page.cover.fill(3)
 const get=WeakMap.prototype.get
 let lookups=0
 t.mock.method(WeakMap.prototype,'get',function(key){
  if(key===page)lookups++
  return get.call(this,key)
 })
 assert.equal(ground.at(0,0),0)
 assert.equal(ground.at(-1,0),0)
 assert.equal(ground.code(3584,3584),0)
 assert.equal(lookups,0)
})
