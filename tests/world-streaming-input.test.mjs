import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {WorldStreaming,header} from '../src/things/world-streaming/index.ts'
import {LocalGround,Session} from '../src/things/world-streaming/ground.ts'
import {LocalScene} from '../src/things/world-streaming/local.ts'
import {buildings} from '../src/things/building-classification/index.ts'
import {cellRows} from '../src/things/placement-data/decode.ts'

function files(t,read,{transfer=true}={}){
  const bodies=new Map(),responses=[]
  const put=(data,ext='json')=>{
    const body=Buffer.isBuffer(data)?data:Buffer.from(JSON.stringify(data))
    const digest=createHash('sha256').update(body).digest('hex'),url=digest+'.'+ext
    bodies.set(url,body)
    return {digest,url,bytes:body.length}
  }
  t.mock.method(globalThis,'fetch',async url=>{
    const name=url.split('/').pop()
    const response=new Response(bodies.get(name)??read(url,name))
    const load=response.arrayBuffer.bind(response)
    response.arrayBuffer=async()=>{
      const bytes=await load()
      if(!transfer)Object.defineProperty(bytes,'transfer',{value:undefined})
      responses.push({name,bytes})
      return bytes
    }
    return response
  })
  return {put,bodies,responses}
}
function released(bytes){
  if(ArrayBuffer.prototype.transfer)assert.equal(bytes.byteLength,0)
}

test('private JSON inputs retire without detaching independent payloads, map rasters or caller-owned charts',async t=>{
  const {put,responses}=files(t,(_url,name)=>JSON.stringify(name.startsWith('view-')?
    {version:'v',key:'0_0',raster,map:sheet}:{version:'v',ref:sheet}))
  const sheet=put([['blocks',0,{id:7},true]]),raster=put(Buffer.from([4,0,2,0]),'bin')
  const session=new Session('v',new ArrayBuffer(8),new LocalScene({}))
  const w=session.world,{signal}=new AbortController()
  const payload=await w.payload(sheet,signal)
  const view=await w.view('0_0',signal)
  assert.deepEqual(await w.vectors('0_0','map',signal),JSON.parse(new TextDecoder().decode(payload)))
  for(const {bytes} of responses)if(bytes!==payload&&bytes!==view.buffer)released(bytes)
  const chart=new TextEncoder().encode('{"name":"campus"}').buffer
  w.vectors=async()=>[]
  await session.chart(chart)
  session.stop()
  assert.equal(session.campus.name,'campus')
  assert.equal(new TextDecoder().decode(chart),'{"name":"campus"}')
  assert.equal(payload.byteLength,sheet.bytes)
  assert.deepEqual([...view],[4,2])
})

test('image data survives the asynchronous decode and saved height views survive a session restore',async t=>{
  const load=globalThis.fetch,previous=globalThis.Image
  const png=Buffer.from([137,80,78,71,13,10,26,10])
  globalThis.Image=class{
    async decode(){assert.deepEqual(Buffer.from(await (await load(this.src)).arrayBuffer()),png)}
  }
  t.after(()=>{if(previous)globalThis.Image=previous;else delete globalThis.Image})
  const {put,responses}=files(t,(_url,name)=>{
    const key=name.split('.')[0]
    return JSON.stringify({key,schema:1,version:'v',covered:key==='0_0',ground,records,land,bounds:[0,0,256,256]})
  })
  const bytes=Buffer.alloc(133*266+512*256)
  bytes.writeInt16LE(-19);bytes[133*266]=37
  const ground=put(bytes,'bin'),land=put(png,'png'),records=put([{id:'assembly:test',value:{name:'hall'}}])
  const queries=new ArrayBuffer(8),session=new Session('v',queries,new LocalScene({})),at={x:100,z:100}
  await session.move(at,'start')
  const original=session.ground.pages.get('0_0')
  assert.equal(session.local.assembly.test.name,'hall')
  session.stop()
  await session.adopt(at)
  const restored=session.ground.pages.get('0_0')
  assert.notEqual(original,restored)
  for(const data of [original,restored]){
    assert.equal(data.height.buffer,data.cover.buffer)
    assert.equal(data.height[0],-19)
    assert.equal(data.cover[0],37)
  }
  assert.equal(queries.byteLength,8)
  for(const {name,bytes} of responses)if(name!==ground.url)released(bytes)
  session.stop()
})

test('invalid, oversized and cancelled private responses still fail and release storage',async t=>{
  const {put,bodies,responses}=files(t,()=>JSON.stringify({schema:1,width:1825,version:'a'.repeat(64),extra:'x'.repeat(4096)}))
  const w=new WorldStreaming('v'),ctrl=new AbortController(),ref=put({ok:1})
  await assert.rejects(header(),/Area header/)
  const body=bodies.get(ref.url)
  bodies.set(ref.url,Buffer.alloc(body.length))
  await assert.rejects(w.payload(ref,ctrl.signal),/Integrity/)
  bodies.set(ref.url,body)
  const gate=Promise.withResolvers()
  const busy=[w.decode(ctrl.signal,()=>gate.promise),w.decode(ctrl.signal,()=>gate.promise)]
  const pending=w.payload(ref,ctrl.signal)
  await new Promise(resolve=>setImmediate(resolve))
  ctrl.abort()
  await assert.rejects(pending,{name:'AbortError'})
  gate.resolve()
  await Promise.all(busy)
  assert.equal(w.stats().reserved,0)
  for(const {bytes} of responses)released(bytes)
  w.stop()
})

test('a late directory response after cancellation releases its bytes without publishing a page',async t=>{
  const started=Promise.withResolvers(),resume=Promise.withResolvers(),inputs=[]
  t.mock.method(globalThis,'fetch',async()=>({ok:true,async arrayBuffer(){
    started.resolve()
    await resume.promise
    const bytes=new ArrayBuffer(64)
    inputs.push(bytes)
    return bytes
  }}))
  const w=new WorldStreaming('v'),ticket=w.prepare({x:120,z:120},'move')
  await started.promise
  ticket.cancel()
  resume.resolve()
  await assert.rejects(ticket.ready,{name:'AbortError'})
  await new Promise(resolve=>setImmediate(resolve))
  assert.ok(inputs.length)
  inputs.forEach(released)
  assert.equal(w.current(),undefined)
  assert.equal(w.stats().jobs,0)
  w.stop()
})

test('roles and identity data still load on platforms without buffer transfer',async t=>{
  const {put}=files(t,(_url,name)=>JSON.stringify({version:'v',ref:name.startsWith('roles-')?roles:people}),{transfer:false})
  const roles=put({2:['walk','home',4]}),people=put([{people:[{id:'p2'}]}])
  const w=new WorldStreaming('v'),{signal}=new AbortController()
  assert.deepEqual(await w.roles(0,signal),{2:['walk','home',4]})
  assert.deepEqual(await w.identity('p2',signal),{people:[{id:'p2'}]})
  w.stop()
})

test('a classification cell releases only its own copy after validation, including failed hashes',async t=>{
  const root='public/assets/things/building-classification/placements/footprints/'
  const {cell,version,key}=JSON.parse(readFileSync(root+'pages/0_0.json')).payload
  const {bodies,responses}=files(t,url=>readFileSync('public'+url))
  const {signal}=new AbortController(),{provider}=buildings({version},signal)
  const stage=()=>provider.stage({key,version},signal,{onCleanup(){}})
  const batch=await stage()
  const raw=Uint8Array.from(readFileSync(root+cell.file)).buffer
  const decoded=await cellRows(raw,'building-classification/footprints',cell)
  assert.ok(raw.byteLength)
  const row=batch.snapshot()[0]
  assert.deepEqual(row,decoded.find(r=>r.value.id===row.id).value)
  bodies.set(cell.file,Buffer.alloc(raw.byteLength))
  await assert.rejects(stage(),/Invalid digest/)
  assert.equal(batch.snapshot()[0],row)
  batch.dispose()
  for(const {bytes} of responses)released(bytes)
})

test('height queries use only overlapping sheets and see replacements immediately',()=>{
  const ground=new LocalGround(new ArrayBuffer(8+Math.ceil(1825*1825/32)*8))
  const tile=n=>({height:new Int16Array(133*133).fill(n*100)})
  const queried=[]
  ground.pages=new class extends Map {
    get(k){queried.push(k);return super.get(k)}
  }()
  assert.throws(()=>ground.at(77,-60),/Missing height query/)
  assert.deepEqual(queried,['0_-1'])
  for(const [k,n] of [['0_-1',3],['-1_0',2],['-1_-1',1],['0_0',4]])ground.pages.set(k,tile(n))
  // Prefer the centre, then visit eligible neighbours in signed cell order.
  for(const [k,n] of [['0_0',4],['-1_-1',1],['-1_0',2],['0_-1',3]]){
    assert.equal(ground.known(0,0),true)
    assert.equal(ground.at(0,0),n)
    ground.pages.delete(k)
  }
  assert.equal(ground.known(0,0),false)
  assert.throws(()=>ground.at(0,0),/Missing height query/)
  ground.pages.set('-1_-1',tile(7))
  for(const q of [-260,-258,-256,0,2,3.99]){
    assert.equal(ground.known(q,q),true)
    assert.equal(ground.at(q,q),7)
  }
  for(const q of [-260.01,4])assert.equal(ground.known(q,q),false)
  ground.pages=new Map([['-1_-1',tile(9)]])
  assert.equal(ground.at(0,0),9)
  ground.pages.clear()
  assert.equal(ground.known(0,0),false)
})
