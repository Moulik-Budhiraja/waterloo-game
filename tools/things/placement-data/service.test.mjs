import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join} from 'node:path'
import {createService} from '../../../src/things/placement-data/service.ts'
import {fixtures,dir} from './fixtures.mjs'
import {json,hash} from './records.mjs'
import {readFamily} from './cli.mjs'

const layer='probe-a/bins',local=[0,-256,256,0]
async function setup(t,i=5){
  const root=fs.mkdtempSync(resolve('../placement-service-'))
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  await fixtures(root,i)
  const stop=new AbortController(),terrain={half:912,at(){throw Error('unexpected sample')}}
  const s=createService({signal:stop.signal,plan:{terrain},ground:terrain})
  const requests=[]
  const serve=url=>new Response(fs.readFileSync(join(root,'public',url)))
  const mock=fn=>t.mock.method(globalThis,'fetch',(url,options)=>{
    requests.push(url)
    return fn(url,options)
  })
  const query=(signal=new AbortController().signal)=>s.query(layer,local,signal)
  const remove=s.register('probe-a','bins')
  return {root,s,stop,requests,serve,mock,query,remove}
}
test('same cached cells, immutable offline parity, isolated owners and last release',async t=>{
  const {root,s,requests,mock,serve,query,remove}=await setup(t)
  mock(serve)
  const b=s.register('probe-b','bins')
  assert.throws(()=>s.register('../a','bins'))
  assert.deepEqual(s.layers(),[layer,'probe-b/bins'])
  const [a,c]=await Promise.all([query(),query()])
  assert.equal(requests.length,2)
  assert.deepEqual(a.rows,readFamily('probe-a','bins',{root}).rows())
  assert.throws(()=>{a.rows[0].source.date.year='2020'})
  assert.equal(a.rows[0],c.get('physics'))
  a.release();a.release()
  assert.throws(()=>a.revision)
  assert.equal(s.inspect()[0].cells[0].refs,1)
  b();assert.equal(c.rows.length,1)
  remove();assert.throws(()=>c.rows)
  await assert.rejects(query(),/Unregistered/)
})
test('cancel before manifest, restart and ignore late response',async t=>{
  const {s,stop,mock,serve,query,remove}=await setup(t)
  const gate=Promise.withResolvers()
  let old
  mock((url,{signal})=>{
    if(old)return serve(url)
    old=signal
    return gate.promise
  })
  const a=new AbortController(),b=new AbortController()
  const one=query(a.signal),two=query(b.signal)
  a.abort();await assert.rejects(one,{name:'AbortError'});assert(!old.aborted)
  b.abort();await assert.rejects(two,{name:'AbortError'});assert(old.aborted)
  remove();s.register('probe-a','bins');remove()
  const current=await query()
  gate.resolve(new Response('bad'))
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(current.rows.length,1)
  stop.abort();assert.throws(()=>current.get('physics'));assert.deepEqual(s.layers(),[])
  assert.throws(()=>s.register('probe-a','bins'))
})
test('one stale refresh shared by readers, failed layer leaves sibling usable',async t=>{
  const {s,mock,serve,query,requests}=await setup(t)
  let stale=true
  mock(url=>{
    if(url.endsWith('manifest.json'))return serve(url)
    if(stale){stale=false;return new Response(null,{status:404})}
    return serve(url)
  })
  const pair=await Promise.all([query(),query()])
  assert.equal(requests.length,4)
  for(const h of pair)h.release()
  s.register('probe-a','racks')
  const racks=await s.query('probe-a/racks',local,new AbortController().signal)
  assert.equal(racks.rows.length,2);racks.release()
  await assert.rejects(s.query(layer,[0,NaN,1,2],new AbortController().signal),/rectangle/)
})
for(const [label,change] of [
  ['version',c=>c.version=9],['evidence',c=>c.rows[0].evidence=[]],
  ['coordinates',c=>c.x++],['support',c=>c.rows[0].support.kind='other'],
  ['missing source',c=>delete c.sources.image]
])test('reject correctly hashed invalid '+label,async t=>{
  const {root,mock,query,s,serve}=await setup(t)
  const folder=dir(root,'bins')
  const {revision,...m}=JSON.parse(fs.readFileSync(join(folder,'manifest.json')))
  const cell=m.cells[0],data=JSON.parse(fs.readFileSync(join(folder,cell.file)))
  change(data)
  cell.digest=hash(json(data));cell.file=cell.x+'_'+cell.z+'_'+cell.digest+'.json'
  let bad=true
  mock(url=>bad?new Response(url.endsWith('manifest.json')?json({...m,revision:hash(json(m))}):json(data)):serve(url))
  await assert.rejects(query(),/probe-a\/bins/)
  assert.equal(s.inspect()[0].cells.length,0)
  bad=false
  // The retained manifest now names a stale file. Refresh to the original revision.
  const h=await query();assert.equal(h.revision,revision);h.release()
})
test('never sample unavailable or distant ground',async t=>{
  const {s}=await setup(t)
  const row={anchor:[1718,1641],support:{kind:'ground',offset:0}}
  assert.equal(s.supportY(row,true),undefined)
  assert.equal(s.supportY({...row,anchor:[0,0]},false),undefined)
})
test('a missing streamed page prevents fallback to a clamped sample',()=>{
  const terrain={half:912,pages:new Map(),at:()=>5}
  const s=createService({signal:new AbortController().signal,plan:{terrain},ground:terrain})
  const row={anchor:[1,-1],support:{kind:'ground',offset:-.5}}
  assert.equal(s.supportY(row,true),undefined)
  terrain.pages.set('0_-1',{})
  assert.equal(s.supportY(row,true),4.5)
})
test('a failed crossing cell rejects the whole rectangle and releases its neighbours',async t=>{
  const {s,mock,serve}=await setup(t,7)
  s.register('probe-a','shapes')
  let broken=true
  mock(url=>broken&&url.includes('/0_0_')?new Response(null,{status:500}):serve(url))
  const read=()=>s.query('probe-a/shapes',[-256,-256,512,512],new AbortController().signal)
  await assert.rejects(read(),/500/)
  assert.deepEqual(s.inspect().flatMap(l=>l.cells),[])
  broken=false
  const h=await read()
  assert.equal(h.rows.length,2)
  h.release()
})
