import test from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {BufferGeometry} from 'three'
import {prime} from '../src/things/capture-harness/browser.mjs'
import {displayModels} from '../src/things/food-and-drink-items/display-models.ts'
import {anchors,shareSockets,socketGeometry} from '../src/things/night-light-rendering/anchors.ts'

test('shop display copies share reads, retain row order and release only after the last room',async()=>{
 const jobs=new Map(),calls=[],freed=[]
 const acquire=displayModels((key,signal)=>{
  const job=Promise.withResolvers()
  calls.push(key)
  jobs.set(key,{...job,signal})
  return job.promise
 })
 const a=new AbortController(),b=new AbortController()
 const first=acquire(new Set(['bottle','plate']),a.signal)
 const second=acquire(new Set(['plate','bottle']),b.signal)
 assert.deepEqual(calls,['bottle','plate'])
 for(const k of ['plate','bottle'])jobs.get(k).resolve({release:()=>freed.push(k)})
 const [x,y]=await Promise.all([first,second])
 assert.deepEqual([...x.models.keys()],['bottle','plate'])
 assert.deepEqual([...y.models.keys()],['plate','bottle'])
 assert.equal(x.models.get('bottle'),y.models.get('bottle'))
 x.release()
 x.release()
 assert.deepEqual(freed,[])
 y.release()
 assert.deepEqual(freed,['plate','bottle'])
})

test('cancelling a shared load does not abort a neighbour, and a stale completion cannot replace a retry',async()=>{
 const jobs=[],freed=[]
 const acquire=displayModels((key,signal)=>{
  const job=Promise.withResolvers()
  jobs.push({...job,signal})
  return job.promise
 })
 const bottle=x=>acquire(new Set(['bottle']),x.signal)
 const a=new AbortController(),b=new AbortController()
 const first=bottle(a),second=bottle(b)
 a.abort()
 assert.ok(!jobs[0].signal.aborted)
 jobs[0].resolve({release:()=>freed.push(1)})
 await assert.rejects(first,{name:'AbortError'})
 const got=await second
 assert.deepEqual(freed,[])
 got.release()
 const cancel=new AbortController(),late=bottle(cancel)
 cancel.abort()
 assert.ok(jobs[1].signal.aborted)
 const secondAttempt=bottle(b)
 jobs[1].resolve({release:()=>freed.push(2)})
 await assert.rejects(late,{name:'AbortError'})
 jobs[2].reject(new Error('bad model'))
 await assert.rejects(secondAttempt,/bad model/)
 const retry=bottle(b)
 jobs[3].resolve({release:()=>freed.push(3)})
 const active=await retry
 assert.deepEqual(freed,[1,2])
 active.release()
 assert.deepEqual(freed,[1,2,3])
})

test('replacing display indices preserves the original light sockets and room revision',()=>{
 const original=new BufferGeometry(),copy=new BufferGeometry(),plain=new BufferGeometry()
 anchors.set(original,[5,2,12,8])
 shareSockets(original,copy)
 assert.equal(anchors.get(copy),anchors.get(original))
 assert.equal(socketGeometry(copy),original.id)
 const bare=new BufferGeometry()
 shareSockets(plain,bare)
 assert.ok(!anchors.has(bare))
 assert.equal(socketGeometry(bare),bare.id)
})

test('observer boundaries include all newly opened room layers and later generation replacements',async()=>{
 const live=new Map(),tasks=[Promise.withResolvers(),Promise.withResolvers()]
 const win={fetch:()=>{},addEventListener(){}}
 runInNewContext('('+prime+')({seed:7,when:"2026-10-06T16:00:00-04:00"})',{
  window:win,walk:{rooms:{live},terrain:{pending:new Map()}},performance:{},Event:class {},
  localStorage:{setItem(){}},document:{addEventListener(){},fonts:{ready:Promise.resolve()}}
 })
 const base={ready:tasks[0].promise},top={ready:tasks[1].promise}
 base.layers=[base,top]
 live.set(12,base)
 let done=false
 const p=win.__take.rooms().then(()=>{done=true})
 tasks[0].resolve()
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(done,false)
 tasks[1].resolve()
 await p
 assert.ok(done)
 top.ready=Promise.reject(new Error('new room unavailable'))
 await assert.rejects(win.__take.drain(),/new room unavailable/)
})
