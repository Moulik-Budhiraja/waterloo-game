import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

// A hand-driven clock and line. Nothing here waits for real time, and every
// timer the helper leaves behind is visible at the end of each test.
const real={setTimeout,clearTimeout,setInterval,clearInterval,fetch:globalThis.fetch}
const timers=new Map()
let now=0,serial=0
const add=every=>(fn,ms=0,...args)=>{timers.set(++serial,{at:now+ms,fn:()=>fn(...args),every:every&&ms});return serial}
const drop=id=>{timers.delete(id)}
const settle=async()=>{for(let i=0;i<4;i++)await new Promise(setImmediate)}
async function advance(ms){
  await settle()
  const end=now+ms
  for(;;){
    const due=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at||a[0]-b[0])[0]
    if(!due)break
    const [id,t]=due
    now=Math.max(now,t.at)
    if(t.every)t.at+=t.every
    else timers.delete(id)
    t.fn()
    await settle()
  }
  now=end
  await settle()
}
const listeners=[]
globalThis.addEventListener=(type,fn)=>{listeners.push([type,fn])}
globalThis.location=new URL('http://game.test/')
const {request,failFast,steadyLoading,picture,dropped}=await import('../src/connection.ts')
const online=()=>{for(const [type,fn] of listeners)if(type==='online')fn()}

// Each line records requests and decides what the network does with them.
function line(t){
  const net={calls:[],up:true,inflight:new Set(),files:{},reply:undefined}
  Object.assign(globalThis,{setTimeout:add(false),setInterval:add(true),clearTimeout:drop,clearInterval:drop})
  timers.clear()
  globalThis.fetch=(input,init={})=>{
    const url=input instanceof Request?new URL(input.url).pathname:String(input)
    const call={url,init,at:now}
    net.calls.push(call)
    return new Promise((resolve,reject)=>{
      const cut=call.cut=error=>{net.inflight.delete(call);call.feed?.error(error);reject(error)}
      init.signal?.addEventListener('abort',()=>cut(init.signal.reason),{once:true})
      if(init.signal?.aborted)return cut(init.signal.reason)
      net.inflight.add(call)
      if(!net.up)return cut(TypeError('Failed to fetch'))
      call.open=(status=200,headers={})=>{
        resolve(new Response(new ReadableStream({start(c){call.feed=c}}),{status,headers}))
      }
      call.send=text=>call.feed.enqueue(new TextEncoder().encode(text))
      call.end=()=>{net.inflight.delete(call);call.feed.close()}
      const answer=net.reply?.(call)
      if(answer==='wait')return
      if(answer==='lose')return cut(TypeError('Failed to fetch'))
      if(answer===undefined||typeof answer==='string'){call.open();call.send(answer??'body '+url);call.end()}
      else{net.inflight.delete(call);resolve(answer)}
    })
  }
  net.lose=()=>{net.up=false;for(const call of [...net.inflight])call.cut(TypeError('Failed to fetch'))}
  t.after(async()=>{
    await settle()
    const left=timers.size
    Object.assign(globalThis,real)
    assert.equal(left,0,'timers left running')
  })
  return net
}
const text=(...args)=>request(...args).then(r=>r.text())
const count=(net,url)=>net.calls.filter(c=>c.url===url).length
const watch=p=>{const w={done:false};p.then(v=>Object.assign(w,{done:true,value:v}),e=>Object.assign(w,{done:true,error:e}));return w}

test('a good connection sees each request once, in order and with its own options',async t=>{
  const net=line(t)
  const jobs=['/a.bin','/b.bin','/c.bin'].map(u=>text(u,{cache:'no-cache',integrity:'sha256-x'},true))
  // Nothing may be deferred: the browser orders its queue by call time.
  assert.deepEqual(net.calls.map(c=>c.url),['/a.bin','/b.bin','/c.bin'])
  assert.deepEqual(await Promise.all(jobs),['body /a.bin','body /b.bin','body /c.bin'])
  assert.ok(net.calls.every(c=>c.init.cache==='no-cache'&&c.init.integrity==='sha256-x'))
})

for(const seconds of [2,6,10,60])test('a steady request survives a '+seconds+' s drop and resumes within one probe',async t=>{
  const net=line(t)
  net.reply=()=>'wait'
  const job=watch(text('/ground.bin',{},true))
  await settle()
  net.calls[0].open();net.calls[0].send('half of ')
  await advance(500)
  net.lose()
  await advance(seconds*1000)
  assert.equal(job.done,false)
  // Doubling to a two second ceiling keeps a minute offline to a few dozen tries.
  assert.ok(net.calls.length<=5+seconds/2,net.calls.length+' attempts')
  net.up=true;net.reply=()=>'whole file'
  await advance(2000)
  // The first half was discarded rather than joined to the repeat.
  assert.equal(job.value,'whole file')
})

test('the online event retries without waiting for the next probe',async t=>{
  const net=line(t)
  net.up=false
  const job=watch(text('/a.bin',{},true))
  await advance(30000)
  const tries=net.calls.length
  net.up=true
  await advance(1)
  assert.equal(net.calls.length,tries)
  online();online()
  await advance(1)
  assert.equal(job.value,'body /a.bin')
  assert.equal(net.calls.length,tries+1)
})

test('340 requests lost together are tested by one at a time and each fetched once more',async t=>{
  const net=line(t)
  net.reply=()=>'wait'
  const urls=Array.from({length:340},(_,i)=>'/'+i+'.bin')
  const jobs=urls.map(u=>watch(text(u,{},true)))
  await settle()
  net.lose()
  const before=net.calls.length
  await advance(20000)
  assert.ok(net.calls.length-before<=13,net.calls.length-before+' attempts while offline')
  // A single address never holds the others up.
  assert.equal(new Set(net.calls.slice(before).map(c=>c.url)).size,net.calls.length-before)
  const lost=net.calls.length
  net.up=true;net.reply=undefined
  await advance(2000)
  assert.ok(jobs.every(j=>j.done&&!j.error))
  assert.equal(net.calls.length-lost,340)
})

test('a slow response is never cut off while bytes arrive',async t=>{
  const net=line(t)
  net.reply=()=>'wait'
  const job=watch(text('/large.bin',{}))
  await settle()
  net.calls[0].open()
  for(let i=0;i<30;i++){net.calls[0].send('x');await advance(10000)}
  net.calls[0].end()
  await settle()
  assert.equal(job.value,'x'.repeat(30))
  assert.equal(net.calls.length,1)
})

test('a request queued behind a slow one has not stalled',async t=>{
  const net=line(t)
  net.reply=()=>'wait'
  const slow=watch(text('/slow.bin',{},true)),queued=watch(text('/queued.bin',{},true))
  await settle()
  net.calls[0].open()
  for(let i=0;i<20;i++){net.calls[0].send('x');await advance(5000)}
  net.calls[0].end()
  await advance(5000)
  net.calls[1].open();net.calls[1].send('y');net.calls[1].end()
  await settle()
  assert.equal(net.calls.length,2)
  assert.equal(slow.done&&queued.value,'y')
})

test('one silent request is repeated, and only that one',async t=>{
  const net=line(t)
  net.reply=c=>c.url==='/stuck.bin'&&count(net,c.url)===1?'wait':undefined
  const jobs=['/a.bin','/stuck.bin','/b.bin'].map(u=>watch(text(u,{},true)))
  await advance(14000)
  assert.deepEqual(jobs.map(j=>j.done),[true,false,true])
  await advance(2000)
  assert.equal(jobs[1].value,'body /stuck.bin')
  assert.deepEqual(['/a.bin','/stuck.bin','/b.bin'].map(u=>count(net,u)),[1,2,1])
})

test('a flapping connection makes progress between drops',async t=>{
  const net=line(t),jobs=[]
  // Each spell lets ten files through, then the connection goes again.
  let allowed=0
  net.reply=()=>allowed-->0?undefined:'lose'
  for(let i=0;i<60;i++)jobs.push(watch(text('/'+i+'.bin',{},true)))
  for(let i=0;i<8;i++){await advance(2000);allowed=10}
  allowed=1e9
  await advance(4000)
  assert.ok(jobs.every(j=>j.done&&!j.error),jobs.filter(j=>!j.done).length+' unfinished')
  assert.ok(net.calls.length<60*8,net.calls.length+' attempts')
})

test('one address that always breaks backs off while the others flow',async t=>{
  const net=line(t)
  net.reply=c=>c.url==='/bad.bin'?'lose':undefined
  const ctrl=new AbortController(),bad=watch(text('/bad.bin',{signal:ctrl.signal},true))
  let good=0
  for(let i=0;i<200;i++){void text('/good'+i+'.bin',{},true).then(()=>good++);await advance(100)}
  await advance(2000)
  assert.equal(good,200)
  assert.ok(count(net,'/bad.bin')<=20,count(net,'/bad.bin')+' attempts in 20 s')
  ctrl.abort()
  await settle()
  assert.equal(bad.error.name,'AbortError')
})

test('an abandoned request is never repeated, open or waiting',async t=>{
  const net=line(t)
  net.reply=()=>'wait'
  const early=new AbortController(),late=new AbortController()
  const a=watch(text('/a.bin',{signal:early.signal},true)),b=watch(text('/b.bin',{signal:late.signal},true))
  await settle()
  early.abort()
  await settle()
  assert.equal(a.error.name,'AbortError')
  net.lose()
  await advance(5000)
  const tries=net.calls.length
  late.abort(Error('Turned back'))
  await settle()
  assert.equal(b.error.message,'Turned back')
  net.up=true;online()
  await advance(60000)
  assert.equal(net.calls.length,tries)
  await assert.rejects(text('/c.bin',{signal:late.signal},true),/Turned back/)
  assert.equal(net.calls.length,tries)
})

test('real errors are returned at once',async t=>{
  const net=line(t)
  for(const status of [404,403,500]){
    net.reply=()=>new Response('no',{status})
    const r=await request('/gone.bin',{},true)
    assert.equal(r.status,status)
  }
  assert.equal(net.calls.length,3)
})

test('a restarting server counts as a lost connection',async t=>{
  const net=line(t)
  net.reply=()=>new Response('restarting',{status:502})
  const job=watch(text('/a.bin',{},true))
  await advance(6000)
  assert.equal(job.done,false)
  net.reply=undefined
  await advance(2000)
  assert.equal(job.value,'body /a.bin')
})

test('a repeat is checked against its digest, and a mismatch is final',async t=>{
  const net=line(t),body='surveyed ground'
  const integrity='sha256-'+createHash('sha256').update(body).digest('base64')
  // The browser reports a bad digest and a lost connection the same way.
  net.reply=()=>count(net,'/plan.bin')===1?'lose':body
  assert.equal(await Promise.race([text('/plan.bin',{integrity},true),advance(1000)]),body)
  assert.equal(net.calls[1].init.integrity,undefined)
  net.calls.length=0
  net.reply=()=>net.calls.length===1?'lose':'tampered'
  const job=watch(text('/plan.bin',{integrity},true))
  await advance(1000)
  assert.match(job.error.message,/^Integrity/)
  assert.equal(dropped(job.error),false)
  await advance(60000)
  assert.equal(net.calls.length,2)
})

test('a body shorter than its length is fetched again',async t=>{
  const net=line(t)
  net.reply=()=>new Response(net.calls.length===1?'par':'partial',{headers:{'content-length':'7'}})
  const job=watch(text('/a.bin',{},true))
  await advance(1000)
  assert.equal(job.value,'partial')
})

test('other requests fail on the first loss, and a stalled one does not hang',async t=>{
  const net=line(t)
  net.up=false
  const error=await request('/map.json').catch(e=>e)
  assert.ok(dropped(error))
  assert.ok(dropped(Error('stage props 0_0',{cause:error})))
  assert.equal(dropped(Error('stage props 0_0')),false)
  net.up=true;net.reply=()=>'wait'
  const job=watch(text('/map.json'))
  await advance(16000)
  assert.ok(dropped(job.error))
  assert.equal(net.calls.length,2)
})

test('travel turns waiting requests away at once and later ones on their first loss',async t=>{
  const net=line(t)
  net.up=false
  const before=watch(text('/before.bin',{},true))
  await advance(3000)
  const release=failFast()
  await settle()
  assert.ok(dropped(before.error))
  const during=watch(text('/during.bin',{},true))
  await settle()
  assert.ok(dropped(during.error))
  release();release()
  const after=watch(text('/after.bin',{},true))
  await advance(5000)
  assert.equal(after.done,false)
  net.up=true
  await advance(2000)
  assert.equal(after.value,'body /after.bin')
})

test('loading covers plain fetch calls, says when it is waiting, and stops at ready',async t=>{
  const net=line(t),base=globalThis.fetch,said=[]
  const finish=steadyLoading(v=>said.push(v))
  const model=watch(fetch(new Request('http://game.test/assets/bench.glb')).then(r=>r.text()))
  net.up=false
  const art=watch(fetch('/assets/signs.json?v=1').then(r=>r.text()))
  // Live weather has its own fallback and must not wait for the connection.
  await assert.rejects(fetch('/conditions'),TypeError)
  await assert.rejects(fetch('/assets/save.json',{method:'POST'}),TypeError)
  await advance(10000)
  assert.equal(model.value,'body /assets/bench.glb')
  assert.equal(art.done,false)
  assert.deepEqual(said,[true])
  // A trip started by loading itself is part of loading.
  const release=failFast()
  await settle()
  assert.equal(art.done,false)
  release()
  net.up=true
  await advance(2000)
  assert.equal(art.value,'body /assets/signs.json?v=1')
  assert.deepEqual(said,[true,false])
  const swapped=globalThis.fetch
  finish();finish()
  assert.equal(globalThis.fetch,base)
  net.up=false
  await assert.rejects(swapped('/assets/late.glb'),TypeError)
})

test('loading gives up after ninety seconds without progress, not ninety seconds',async t=>{
  const net=line(t),finish=steadyLoading(()=>{})
  net.reply=()=>'wait'
  const slow=watch(fetch('/slow.glb').then(r=>r.text()))
  await settle()
  net.calls[0].open()
  for(let i=0;i<20;i++){net.calls[0].send('x');await advance(10000)}
  assert.equal(slow.done,false)
  net.lose()
  await advance(75000)
  assert.equal(slow.done,false)
  await advance(10000)
  assert.ok(dropped(slow.error),'still waiting')
  const tries=net.calls.length
  await advance(60000)
  assert.equal(net.calls.length,tries)
  finish()
})

test('a picture keeps its loader and reports a missing file',async t=>{
  const net=line(t),seen=[]
  const loader={async loadAsync(url){seen.push(url);return 'texture'}}
  assert.equal(await picture(loader,'/assets/oak.webp'),'texture')
  assert.match(seen[0],/^blob:/)
  net.reply=()=>new Response('',{status:404})
  await assert.rejects(picture(loader,'/assets/oak.webp',true),/oak\.webp HTTP 404/)
  assert.equal(seen.length,1)
})
