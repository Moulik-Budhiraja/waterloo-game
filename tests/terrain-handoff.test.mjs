import assert from 'node:assert/strict'
import test from 'node:test'
import {BufferGeometry,BufferAttribute,Texture} from 'three'
import {Session,surveyGrid} from '../src/things/world-streaming/ground.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'
import {Faces} from '../src/things/ground-surfaces/faces.ts'

async function fixture(){
 const session=new Session('v',new ArrayBuffer(8)),page={key:'0_0'}
 const terrain={},surfaces=new Surfaces()
 const drops={image:0,geometry:0}
 session.world.current=()=>({keys:[page.key]})
 session.world.page=()=>page
 session.world.payload=async()=>new ArrayBuffer(133*266+512*256)
 session.image=async()=>{
  const image=new Texture({data:new Uint8Array(1024*1024)})
  image.addEventListener('dispose',()=>drops.image++)
  return image
 }
 session.bind(terrain)
 surfaces.terrain={shape(x,z,next){
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(3*65536),3))
  g.setIndex([0,1,2])
  next.tiles.set(page.key,new Faces(g))
  g.addEventListener('dispose',()=>drops.geometry++)
  return g
 }}
 const stage=async()=>({
  image:await session.world.providers.get('ground').stage(page,new AbortController().signal,{visible:true}),
  geometry:surfaces.stageTile(page.key,{},session.ground)
 })
 const publish=batch=>{batch.image.publish();batch.geometry.publish()}
 const drop=batch=>{batch.image.dispose();batch.geometry.drop()}
 const take=async()=>[await terrain.image(page.key),surfaces.take(page.key)]
 return {stage,publish,drop,take,drops,surfaces,session}
}

test('unclaimed rollback and duplicate disposal retire each resource exactly once',async()=>{
 const f=await fixture()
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
 const f=await fixture(),a=await f.stage(),b=await f.stage()
 f.publish(a)
 const owned=await f.take()
 f.publish(b);a.image.rollback();f.drop(a)
 assert(f.session.ground.pages.get('0_0')===b.image.snapshot())
 assert.deepEqual(f.drops,{image:0,geometry:0})
 owned.forEach(x=>x.dispose())
 assert.equal(f.surfaces.tiles.size,1)
 f.drop(b)
 assert.deepEqual(f.drops,{image:2,geometry:2})
})

test('live provider callbacks release retired geometry, faces and texture backing stores',{skip:!global.gc},async()=>{
 const f=await fixture(),batch=await f.stage()
 f.publish(batch)
 async function retire(){
  const [image,geometry]=await f.take()
  const refs=[image,geometry,f.surfaces.tiles.get('0_0'),image.image.data.buffer,geometry.attributes.position.array.buffer].map(o=>new WeakRef(o))
  image.dispose();geometry.dispose()
  return refs
 }
 const refs=await retire()
 for(let i=0;i<6;i++){await new Promise(resolve=>setImmediate(resolve));global.gc()}
 const live=refs.map(ref=>!!ref.deref())
 console.log('live after renderer disposal, provider still live',live)
 f.drop(batch)
 assert.deepEqual(live,[false,false,false,false,false])
 assert.deepEqual(f.drops,{image:1,geometry:1})
})

import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {streamPlans} from '../src/things/ground-surfaces/atlas.ts'

test('one verified grid per staging generation, independent pages and retries',async t=>{
 const dir='public/assets/things/ground-surfaces/',manifest=JSON.parse(readFileSync(dir+'manifest.json'))
 const session=new Session('v',new ArrayBuffer(8)),world=session.world
 const bytes=new Uint8Array(133*266+512*256)
 const digest=createHash('sha256').update(bytes).digest('hex')
 const page={key:'0_0',ground:{digest,url:digest+'.bin',bytes:bytes.length}}
 const local={visible:true},newSignal=()=>new AbortController().signal
 const ground=world.providers.get('ground'),seen=[]
 const surfaces={pages:new Map(),terrain:{},base:session.ground,stageTile(k,plan,base){
  seen.push(base.pages.get(k))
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
 console.log('verified bodies',reads,'bytes',reads*bytes.length,'shared',seen[0]===batch.snapshot())
 assert.equal(reads,1)
 assert(seen[0]===batch.snapshot())
 assert.equal(session.ground.pages.size,0)
 batch.dispose();plan.dispose()
 const other=await ground.stage({...page},signal,local)
 assert.notStrictEqual(other.snapshot().height.buffer,seen[0].height.buffer)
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
 const retry=newSignal(),next=await ground.stage(page,retry,local)
 await atlas.stage(page,retry,local)
 assert(seen.at(-1)===next.snapshot())
 assert(seen.at(-1)!==stale.snapshot())
 assert.equal(reads,6)
 next.dispose()
 const staged=await ground.stage(page,signal,local)
 const otherSession=new Session('v',new ArrayBuffer(8))
 const isolated=await surveyGrid(otherSession.world,page,signal)
 const separate=await surveyGrid(world,page,newSignal())
 assert.notStrictEqual(isolated.height.buffer,staged.snapshot().height.buffer)
 assert.notStrictEqual(separate.height.buffer,staged.snapshot().height.buffer)
 assert.strictEqual(await surveyGrid(world,page,signal),staged.snapshot())
 assert.equal(reads,9)
 // The handover is single-use. A late provider revalidates on its own.
 assert.notStrictEqual((await surveyGrid(world,page,signal)).height.buffer,staged.snapshot().height.buffer)
 staged.dispose()
 const retired=await ground.stage(page,signal,local)
 retired.dispose()
 assert.notStrictEqual((await surveyGrid(world,page,signal)).height.buffer,retired.snapshot().height.buffer)
 assert.equal(reads,12)
 otherSession.world.stop()
 assert.equal(world.stats().reserved,0)
})
