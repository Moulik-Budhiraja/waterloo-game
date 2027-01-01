import test from 'node:test'
import assert from 'node:assert/strict'
import {below} from '../src/things/ui-framework/index.ts'
import {steady,steadyImage,watchLink,unreachable,Unreachable} from '../src/steady.ts'
import {Session} from '../src/things/world-streaming/ground.ts'
import {WorldStreaming} from '../src/things/world-streaming/index.ts'

const origin='http://walk.test',file='/assets/a.bin'
const offline=()=>Promise.reject(new TypeError('Failed to fetch'))
const turn=async()=>{for(let i=0;i<30;i++)await null;await new Promise(resolve=>setImmediate(resolve))}
// Advance mocked timers and let each attempt settle before the next tick.
async function pass(t,ms,step=250){for(let at=0;at<ms;at+=step){t.mock.timers.tick(step);await turn()}}
const clock=t=>{t.mock.timers.enable({apis:['setTimeout','setInterval']});let now=0
  const tick=t.mock.timers.tick.bind(t.mock.timers);t.mock.timers.tick=ms=>{now+=ms;tick(ms)}
  t.mock.method(performance,'now',()=>now)}

test('a dropped connection is asked again until it returns',async t=>{
  clock(t)
  let up=false,calls=0
  const get=steady(()=>{calls++;return up?Promise.resolve(new Response('page')):offline()},origin)
  const wait=get(file)
  await pass(t,60000)
  // One request a second would already be too eager for a dead server.
  assert(calls>10&&calls<45,String(calls))
  up=true
  await pass(t,15000)
  assert.equal(await (await wait).text(),'page')
})
test('a body that breaks off is fetched again and never delivered in part',async t=>{
  clock(t)
  let calls=0
  const get=steady(async()=>{
    if(calls++)return new Response('whole file',{headers:{'content-type':'text/x'}})
    let sent=false
    return new Response(new ReadableStream({pull(c){if(sent)c.error(new TypeError('network error'));else{sent=true;c.enqueue(new TextEncoder().encode('who'))}}}))
  },origin)
  const wait=get(file)
  await pass(t,1000)
  const r=await wait
  assert.equal(r.headers.get('content-type'),'text/x')
  assert.equal(await r.text(),'whole file');assert.equal(calls,2)
})
test('a missing file is final, a failing server is retried a few times',async t=>{
  clock(t)
  let calls=0,status=404
  const get=steady(async()=>{calls++;return new Response('',{status})},origin)
  assert.equal((await get(file)).status,404);assert.equal(calls,1)
  status=503;calls=0
  let error;void get(file).catch(e=>{error=e})
  await pass(t,40000)
  assert(unreachable(Error('stage',{cause:error})));assert.equal(calls,8)
  status=200;assert.equal((await get(file)).status,200)
  assert(!unreachable(Error('404')))
})
test('a blocked file gives up on its own backoff while the link serves others',async t=>{
  clock(t)
  let calls=0,error,at=0
  const get=steady(async url=>{
    if(url!==file)return new Response('ok')
    calls++;throw new TypeError('blocked')
  },origin)
  void get(file).catch(e=>{error=e})
  for(;!error&&at<60000;at+=250){await get('/assets/b.bin');await pass(t,250)}
  assert(error instanceof Unreachable);assert(calls===8||calls===9,String(calls))
  // Other files arriving must not turn the backoff into a busy loop.
  assert(at>7000,String(at))
})
test('a damaged file is final after one uncached try, an outage is not',async t=>{
  clock(t)
  const good=Buffer.from('plan'),integrity='sha256-'+Buffer.from(await crypto.subtle.digest('SHA-256',good)).toString('base64')
  let mode='down',caches=[]
  const get=steady(async(_,init)=>{
    assert(!init.integrity)
    if(mode==='down')throw new TypeError('offline')
    caches.push(init.cache)
    return new Response(mode==='stale'&&init.cache==='reload'?good:mode==='good'?good:'evil')
  },origin)
  const wait=get(file,{integrity})
  await pass(t,30000);mode='good';await pass(t,5000)
  assert.equal(await (await wait).text(),'plan');assert.equal(caches.length,1)
  mode='stale';caches=[]
  assert.equal(await (await get(file,{integrity})).text(),'plan');assert.deepEqual(caches,[undefined,'reload'])
  mode='bad';caches=[]
  await assert.rejects(get(file,{integrity}),e=>/Integrity/.test(e.message)&&!unreachable(e));assert.equal(caches.length,2)
})
test('abort ends a request at once, in flight and between attempts',async t=>{
  clock(t)
  let calls=0
  const get=steady((_,init)=>{calls++;return offline(init)},origin)
  const stop=new AbortController(),wait=get(file,{signal:stop.signal})
  await turn();assert.equal(calls,1)
  const reason=Error('left');stop.abort(reason)
  await assert.rejects(wait,e=>e===reason)
  await pass(t,20000);assert.equal(calls,1)
  const hang=steady((_,init)=>new Promise((_,no)=>init.signal.addEventListener('abort',()=>no(init.signal.reason))),origin)
  const two=new AbortController(),other=hang(file,{signal:two.signal})
  await turn();two.abort();await assert.rejects(other,{name:'AbortError'})
  await assert.rejects(get(file,{signal:AbortSignal.abort()}),{name:'AbortError'});assert.equal(calls,1)
})
test('a stall needs silence on the whole link, however long the queue',async t=>{
  clock(t)
  let calls=0,busy
  const get=steady((url,init)=>{
    if(url!==file)return Promise.resolve(new Response('x'))
    if(++calls>1)return Promise.resolve(new Response('late'))
    return new Promise((_,no)=>init.signal.addEventListener('abort',()=>no(init.signal.reason)))
  },origin)
  const wait=get(file)
  for(let s=0;s<80;s+=5){busy=await get('/assets/b.bin');await pass(t,5000,5000)}
  assert.equal(calls,1);assert(busy.ok)
  await pass(t,30000)
  assert.equal(await (await wait).text(),'late');assert.equal(calls,2)
})
test('only static files of this site are touched',async()=>{
  const seen=[],get=steady(async(...args)=>{seen.push(args);throw new TypeError('offline')},origin)
  for(const [url,init] of [['/conditions',{cache:'no-store'}],['https://other.test/a.bin'],['/assets/a.bin',{method:'POST'}],['blob:'+origin+'/1b']]){
    await assert.rejects(get(url,init),{message:'offline'})
    assert.deepEqual(seen.pop(),[url,init]);assert.equal(seen.length,0)
  }
  const ok=steady(async r=>{assert(r instanceof Request);return new Response('model')},origin)
  assert.equal(await (await ok(new Request(origin+'/cycles.glb'))).text(),'model')
})
test('an outage is reported late, cleared at once, and one answer wakes the rest',async t=>{
  clock(t)
  let up=false
  const log=[],stop=watchLink(1500,down=>log.push(down)),never=watchLink(90000,()=>log.push('never'))
  t.after(()=>{stop();never()})
  const get=steady(()=>up?Promise.resolve(new Response('ok')):offline(),origin)
  const waits=Array.from({length:20},()=>get(file))
  await pass(t,1250);assert.deepEqual(log,[])
  await pass(t,20000);assert.deepEqual(log,[true])
  up=true
  await get('/assets/b.bin')
  assert.deepEqual(log,[true,false])
  // No timer has moved since the first answer.
  await Promise.all(waits)
})
test('a picture waits for the link, but not for a file that is missing',async t=>{
  clock(t)
  let up=false,status=200,tries=0
  t.mock.method(globalThis,'fetch',steady(async()=>{if(!up)throw new TypeError('offline');return new Response('',{status})},origin))
  const load=async url=>{tries++;if(!up||status!==200)throw Error('img');return url}
  const wait=steadyImage('/assets/sky.webp',load)
  await pass(t,30000);assert.equal(tries,1)
  up=true
  await pass(t,5000);assert.equal(await wait,'/assets/sky.webp');assert.equal(tries,2)
  status=404;tries=0
  await assert.rejects(steadyImage('/assets/gone.webp',load),/404/);assert.equal(tries,1)
})

function session(move){
  const s=Object.create(Session.prototype)
  Object.assign(s,{committed:new Set(),pending:'',last:'',failed:'',stopped:false,broken:0,failures:0,retryAt:0,lost:false,errors:[]})
  s.onError=e=>s.errors.push(e)
  s.world={prepare:()=>({commit:move,ready:Promise.resolve()})}
  return s
}
test('the edge of the loaded area outlasts an outage without failing the game',async t=>{
  clock(t);t.mock.method(console,'warn',()=>{})
  let up=false,calls=0
  const s=session(async()=>{calls++;if(!up)throw Error('stage ground 0_0',{cause:new Unreachable('a')})})
  const at={x:1,z:1}
  for(let i=0;i<600;i++){assert.equal(s.supported(at,6),false);await turn();t.mock.timers.tick(200)}
  assert.deepEqual(s.errors,[]);assert(calls>5&&calls<20,String(calls))
  // A look-ahead load may also ask again, but not before its turn.
  await s.move(at,'move',false).catch(()=>{});const before=calls
  await s.move(at,'move',false);assert.equal(calls,before)
  up=true;t.mock.timers.tick(15000)
  s.supported(at,6);await turn()
  assert.equal(s.supported(at,6),true)
})
test('a missing area still reports itself after three tries',async t=>{
  clock(t);t.mock.method(console,'warn',()=>{})
  let calls=0
  const s=session(async()=>{calls++;throw Error('0_0.json HTTP 404')})
  for(let i=0;i<300;i++){s.supported({x:1,z:1},6);await turn();t.mock.timers.tick(200)}
  assert.equal(calls,3);assert.equal(s.errors.length,1)
  await s.move({x:1,z:1},'move',false);assert.equal(calls,3)
})
test('a cached copy that fails its digest is fetched once more past the cache',async t=>{
  const good=new TextEncoder().encode('good'),caches=[]
  const digest=Buffer.from(await crypto.subtle.digest('SHA-256',good)).toString('hex')
  let heals=true
  t.mock.method(globalThis,'fetch',async(_,init)=>{caches.push(init.cache);return new Response(heals&&init.cache==='reload'?good:'evil')})
  const world=new WorldStreaming('v'),ref={url:digest+'.bin',bytes:4,digest},{signal}=new AbortController()
  assert.deepEqual(new Uint8Array(await world.payload(ref,signal)),good)
  assert.equal(caches.length,2)
  heals=false
  await assert.rejects(world.payload(ref,signal),/Integrity/)
  assert.equal(caches.length,4);assert.equal(world.stats().reserved,0)
})

test('the connection notice moves below the notices that it would cover',()=>{
  const box={x:100,y:115,width:200,height:40},edge={x:130,y:60,width:150,height:40},save={x:20,y:108,width:280,height:70}
  const none={x:0,y:0,width:0,height:0}
  assert.equal(below(box,[none,none]),115)
  assert.equal(below(box,[edge,none]),115)
  assert.equal(below(box,[edge,save]),186)
  // Clearing the first one can land on the next.
  assert.equal(below(box,[{...edge,y:180},save]),228)
  assert.equal(below(box,[{...save,x:320,width:90}]),115)
})
