import assert from 'node:assert/strict'
import test from 'node:test'
import {Music,radioClip} from '../../../src/things/original-music-pipeline/index.ts'
import {unpack,digest,Pages} from '../../../src/things/original-music-pipeline/pages.ts'
import {packMusic} from './pages.mjs'

const route={consumer:'radio-station-hits',use:'song',cut:'clean'}
const clip={assetId:'qa-song',revision:1,frames:6192000,lufs:-22,peak:-2,scope:'programme:test',rights:'grant'}
const summary={id:'qa-song',work:'qa-work',revision:1,start:10,end:null,routes:[route],assets:['qa-song'],
  languages:['en','fr'],instruments:['bass'],moods:['calm'],energy:2,tempo:120000,theme:'qa',role:'song',
  genre:'pop',stations:['hits-915']}
const track={id:summary.id,revision:1,variants:[{...route,clips:[clip]}],grid:[0],sections:[{id:'second',start:96000,end:192000}]}
const bank={revision:'bank',subscribe:()=>()=>{},stats:()=>({})}
async function service(changes={},options={}){
  let now=10
  const host=new AbortController()
  const pack=packMusic('bank',[{summary:{...summary,...changes},track:{...track,...options}}])
  const index=await unpack(pack)
  const music=new Music(bank,host.signal,index,async hash=>pack.details[hash],()=>now)
  return {host,music,pack,index,time:t=>now=t}
}
test('empty release and stale sound revisions never touch the device',async()=>{
  const {host,index}=await service()
  for(const src of [undefined,{...index,sound:'old'}]){
    const m=new Music(bank,host.signal,src)
    assert.deepEqual(m.find(),{rows:[],next:null})
    await assert.rejects(m.track(summary.id,1),/unavailable/)
  }
  host.abort()
})
test('conjunctive ranges, immutability, explicit access and release checks',async()=>{
  const {host,music}=await service()
  assert.equal(music.find({...route,language:'fr',instrument:'bass',tempo:[30000,120000],energy:[2,5],mood:'calm'}).rows.length,1)
  assert.equal(music.find({language:'de'}).rows.length,0)
  for(const f of [{energy:[2,1]},{tempo:[0,1]},{cut:'full'},{bad:true},{language:''}])assert.throws(()=>music.find(f))
  assert.throws(()=>music.summary(summary.id).languages.push('de'))
  assert.throws(()=>music.find({},null))
  await assert.rejects(music.resolve(summary.id,1,{...route,cut:'full'}),/route/)
  await assert.rejects(music.resolve(summary.id,1,{...route,stems:['bass']}),/variant/)
  const r=await music.resolve(summary.id,1,{...route,section:'second',offset:95999})
  assert.equal(r.offset,191999)
  await assert.rejects(music.resolve(summary.id,1,{...route,section:'second',offset:96000}),/offset/)
  assert.throws(()=>radioClip(r,'hits-995'))
  await assert.rejects(music.acquire({...r},{},host.signal),/release/)
  host.abort()
  assert.equal(music.summary(summary.id).reason,'unavailable')
})
test('expiry survives clock rollback, release listener errors are isolated',async()=>{
  const {host,music,time}=await service({end:4010})
  const events=[]
  music.subscribe(()=>{throw Error()})
  music.subscribe(e=>events.push(e.event))
  time(9);assert(music.summary(summary.id).reason==='unavailable')
  time(10);assert(music.summary(summary.id))
  time(4009);assert(music.summary(summary.id))
  time(4010);assert(music.summary(summary.id).reason==='unavailable')
  time(10);assert(music.summary(summary.id).reason==='unavailable')
  assert.deepEqual(events,['release','withdrawn'])
  host.abort()
})
test('continuations, corruption, unsplittable field and bounded LRU',async()=>{
  const grid=Array.from({length:70000},(_,i)=>i)
  const {music,pack,index,host}=await service({},{grid})
  assert.deepEqual((await music.track(summary.id,1)).grid,grid)
  assert.equal(music.stats().pages,4)
  assert(music.stats().bytes<=262144)
  index.rows[0].pages.reverse()
  const bad=new Music(bank,host.signal,index,async hash=>pack.details[hash])
  await assert.rejects(bad.track(summary.id,1),/continuation/)
  pack.summaries[0].raw+=' '
  await assert.rejects(unpack(pack),/digest/)
  assert.throws(()=>packMusic('bank',[{summary,track:{...track,huge:'é'.repeat(65536)}}]),/unsplittable/)
  host.abort()
})
test('shared detail cancellation leaves survivor, stale returns cannot fill cache',async()=>{
  const gate=Promise.withResolvers(),hash=await digest('ok')
  let loads=0
  const pages=new Pages(()=>{loads++;return gate.promise})
  const a=new AbortController(),b=new AbortController()
  const p=pages.read(hash,a.signal),q=pages.read(hash,b.signal)
  a.abort()
  await assert.rejects(p)
  gate.resolve('ok')
  assert.equal(await q,'ok')
  assert.equal(loads,1)
  pages.clear()
  const last=pages.read(hash,b.signal)
  b.abort()
  await assert.rejects(last)
  assert.deepEqual(pages.stats(),{pages:0,bytes:0,jobs:0})
})

test('public projection excludes private notes, unavailable stems and undeclared routes',async()=>{
  const {publication}=await import('./publication.mjs')
  const key=summary.id,asset={assetId:key,region:null,stem:'mix',whole:[{decoder:'chrome',format:'mp3',meter:{lufs:-22,dbtp:-2}}]}
  const proof=new Map([['group',JSON.stringify([{name:'clean',assets:[asset]}])]])
  const record={track:key,work:summary.work,revision:1,brief:{requester:route.consumer,use:route.use,tempo:120000},
    production:{groups:'group',public:{...summary,title:'Control',artist:'Synthetic',tags:['pop'],private:'do not publish',
      variants:[{...route,clips:[{...clip,language:'en',spoken:[]}]}]},
      timeline:{beats:[0],entries:[0],exits:[clip.frames],sections:track.sections}}}
  const staged={staged:[{track:key,from:0,until:Infinity}]}
  const release={manifest:{revision:'bank',deliveries:[{assetId:key,revision:1,status:'reviewed',
    areas:[clip.scope],chunk:[0,clip.frames],sources:['credit']}]}}
  const run=()=>publication([record],staged,release,proof)
  const pack=run()
  assert(!JSON.stringify(pack).includes('do not publish'))
  const host=new AbortController()
  const music=new Music(bank,host.signal,await unpack(pack),async hash=>pack.details[hash])
  const result=await music.resolve(key,1,route)
  assert.equal(radioClip(result,'hits-915').frames,clip.frames)
  host.abort()
  asset.unavailable='private'
  proof.set('group',JSON.stringify([{name:'clean',assets:[asset]}]))
  assert.throws(run,/approved asset/)
  record.production.public.variants[0].consumer='other'
  assert.throws(run,/brief route/)
})

test('late preparation after a generation change drains before returning',async()=>{
  const {host,index,pack}=await service()
  const prepared=Promise.withResolvers(),begun=Promise.withResolvers()
  let current=true,disposed=0,released=0
  const music=new Music({...bank,verifyRights:()=>({approved:true}),
    lookup:()=>({available:true,deliveries:[{assetId:clip.assetId,areas:[clip.scope],chunk:[0,clip.frames]}]}),
    prepare:()=>{begun.resolve();return prepared.promise},release:()=>released++},
    host.signal,index,async hash=>pack.details[hash],()=>10)
  const r=await music.resolve(summary.id,1,route)
  const pending=music.acquire(r,{id:'old',generation:1,current:()=>current,stop:()=>assert.fail()},host.signal)
  await begun.promise
  current=false
  prepared.resolve({assetId:clip.assetId,dispose:()=>disposed++,check:()=>{}})
  await assert.rejects(pending,/generation/)
  assert.deepEqual([disposed,released,music.stats().groups],[1,1,0])
  host.abort()
})
