import {packRecords} from '../tools/things/world-streaming/compact.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {createHash} from 'node:crypto'
import {convertQueries} from '../src/things/world-streaming/query-codec.ts'
import {WorldStreaming} from '../src/things/world-streaming/index.ts'

function survey(){
  const words=Math.ceil(1825**2/32),first=8+words*8
  const heights=new Map([[0,-32768],[1,32767],[31,-41],[32,144],[1825,2],[1826,-5],[1825**2-1,331]])
  const b=new ArrayBuffer(first+heights.size*2+10),v=new DataView(b)
  let p=first
  for(let i=0;i<words;i++){
    v.setUint32(12+i*8,p,true)
    let mask=0
    for(const [index,h] of heights)if(index>>>5===i){
      mask|=1<<(index%32);v.setInt16(p,h,true);p+=2
    }
    v.setUint32(8+i*8,mask,true)
  }
  v.setUint32(0,p,true);v.setUint32(4,2,true)
  v.setUint32(p,0,true);v.setUint8(p+4,255)
  v.setUint32(p+5,3584*7168-1,true);v.setUint8(p+9,172)
  return b
}
function ref(b,ext='bin'){
  const digest=createHash('sha256').update(new Uint8Array(b)).digest('hex')
  return {url:digest+'.'+ext,digest,bytes:b.byteLength}
}
test('query transport restores ranks, signed samples, sparse boundaries and sorted cover keys',()=>{
  const b=survey(),wire=convertQueries(b,false)
  assert.deepEqual(convertQueries(wire,true),b)
  assert.throws(()=>convertQueries(wire.slice(1),true))
  new DataView(wire).setUint32(8,0,true)
  assert.throws(()=>convertQueries(wire,true),/count/)
  new DataView(b).setUint32(12,1,true)
  assert.throws(()=>convertQueries(b,false),/rank/)
})
test('verify both the wire and the restored survey, with one fallback unless cancelled',async t=>{
  const world=new WorldStreaming('v'),b=survey(),wire=convertQueries(b,false)
  const queries=ref(b),predicted=ref(wire),ctrl=new AbortController(),calls=[]
  t.mock.method(globalThis,'fetch',async url=>{
    calls.push(url.split('/').at(-1))
    return new Response(url.endsWith(queries.url)?b:wire)
  })
  const run=async(header,expected)=>{
    calls.length=0
    assert.deepEqual(await world.queries(header,ctrl.signal),b)
    assert.deepEqual(calls,expected)
  }
  await run({queries},[queries.url])
  await run({queries,predicted},[predicted.url])
  new Uint8Array(wire)[wire.byteLength-1]^=1
  await run({queries,predicted},[predicted.url,queries.url])
  await run({queries,predicted:ref(wire)},[ref(wire).url,queries.url])
  new DataView(wire).setUint32(8,0,true)
  for(let i=0;i<3;i++)await run({queries,predicted:ref(wire)},[ref(wire).url,queries.url])
  calls.length=0
  ctrl.abort()
  await assert.rejects(world.queries({queries,predicted},ctrl.signal),{name:'AbortError'})
  assert.deepEqual(calls,[])
})


test('staging shares identical large records only within the ticket and verifies reconstructed pages',async t=>{
  const world=new WorldStreaming('v'),calls=[],pages=new Map(),files=new Map(),snapshots=new Map()
  const shared={id:'walk:7',row:7,value:{label:'路'.repeat(4200)}}
  for(const key of ['0_0','1_0'])pages.set(key,[{id:'patch:1',row:1,value:key},shared])
  const put=(ext,b)=>{
    const f=ref(b,ext)
    files.set(f.url,b)
    return f
  }
  const compact=packRecords(pages,put),common=compact.get('0_0').groups[0]
  const original=new Map([...pages].map(([k,v])=>[k,put('json',Buffer.from(JSON.stringify(v)))]))
  t.mock.method(globalThis,'fetch',async url=>{
    const name=url.split('/').at(-1)
    if(files.has(name)){calls.push(name);return new Response(files.get(name))}
    const key=name.slice(0,-5)
    return Response.json({schema:1,key,version:'v',covered:pages.has(key),records:original.get(key),
      compact:compact.get(key),ground:{bytes:1}})
  })
  world.register({id:'records',layer:'shells',async stage(page,signal){
    const rows=JSON.parse(new TextDecoder().decode(await world.records(page,signal)))
    assert.deepEqual(rows,pages.get(page.key))
    snapshots.set(page.key,rows)
    return {publish(){},rollback(){},dispose(){},snapshot(){return rows}}
  }})
  async function run(){
    calls.length=0
    const ticket=world.prepare({x:40,z:40},'move')
    await ticket.staged
    ticket.cancel()
    assert.equal(calls.filter(x=>x===common.url).length,1)
    assert.notEqual(snapshots.get('0_0')[1],snapshots.get('1_0')[1])
  }
  await run()
  assert.equal(calls.length,3)
  await run()
  files.get(common.url)[1]^=1
  await run()
  for(const r of original.values())assert(calls.includes(r.url))
  files.get(common.url)[1]^=1
  compact.get('0_0').local=compact.get('1_0').local
  await run()
  assert(calls.includes(original.get('0_0').url))
  assert(!calls.includes(original.get('1_0').url))
  world.stop()
})
