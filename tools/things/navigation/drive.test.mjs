import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {lanes,ports} from './lanes.mjs'
import {search} from '../../../src/things/navigation/search.ts'
import {paged,Blocks} from '../../../src/things/navigation/paged.ts'
import {Calls} from '../../../src/things/navigation/transfers.ts'
import {Reader} from '../../../src/things/navigation/reader.ts'
import {Cursor} from '../../../src/things/navigation/cursor.ts'
const pages=new Map(),data=JSON.parse(readFileSync('public/assets/campus.json'))
const roads=lanes(data,pages),links=ports(pages,data.tiles)
const pose=(i,s)=>{const [x,z]=roads[i].at(s);return {x,z,support:'lane:'+i}}
const r={actor:'test',trip:'a',departure:0,profile:{mode:'drive'},start:pose(9,868.434),goal:pose(16,32)}
const read=async k=>({edges:pages.get(k),ports:links.get(k)??{}})
test('forward route agrees across live, preview and closure',async()=>{
 const edges=[...pages.get('1_-1'),...pages.get('1_-2')]
 const q=search(edges,r),p=await paged(r,read)
 assert.deepEqual(p,q)
 assert.equal(p.sections[0].wait,27)
 assert.deepEqual(p.sections.filter(e=>e.kind==='turn').map(e=>e.start),[875.45])
 const closed=edges.filter(e=>e.kind!=='turn')
 assert(!search(closed,r))
 assert(!search(edges,{...r,start:r.goal,goal:pose(16,31)}))
 const restored=search(edges,{...r,start:pose(16,30.214177)})
 assert(Math.abs(restored.metres-1.785823)<1e-6&&!restored.unknownWait)
})
test('one-way, speed, height, width, roles and private permissions',()=>{
 const edge={id:'road',row:1,a:[1,1],b:[13.4,1],start:0,end:12.4,width:3,kind:'drive',support:'lane:1',surface:'road',oneWay:true,limit:12.4}
 const start={x:1,z:1,support:edge.support},goal={...start,x:13.4}
 const quote=(opts={},extra={})=>search([{...edge,...extra}],{...r,start,goal,profile:{mode:'drive',...opts}})
 assert.deepEqual([6.2,12.4,24.8].map(pace=>quote({pace}).seconds),[2,1,1])
 for(const pace of [0,-1,NaN,Infinity])assert(!quote({pace}))
 assert(!quote({width:3}));assert(!quote({height:3},{ceiling:2}))
 assert(!quote({role:'police'},{roles:['coach']}));assert(!quote({},{private:'staff'}))
 assert.equal(quote({},{opens:10}).seconds,11)
})
test('a ninth full block evicts before admission, and teardown clears charges',()=>{
 const blocks=new Blocks()
 for(let i=0;i<12;i++)blocks.put(String(i),new Uint8Array(262144).fill(i))
 assert.equal(blocks.peak,2097152);assert.equal(blocks.evictions,4)
 assert(!blocks.get('3'));assert.equal(blocks.get('4')[150],4)
 blocks.clear();assert.equal(blocks.count,0)
})
test('sharing, release of the last reader, late success and retry',async()=>{
 const pending=[]
 const reader=new Reader({current:()=>({version:'1'}),previewPage(){
  const q=Promise.withResolvers()
  pending.push(q)
  return {staged:q.promise,cancel(){q.cancelled=true},sample:()=>({edges:[],ports:{}})}
 }})
 const a=new AbortController(),b=new AbortController(),c=new AbortController()
 const one=reader.read('0_0',a.signal),two=reader.read('0_0',b.signal)
 await Promise.resolve();assert.equal(pending.length,1)
 a.abort();await assert.rejects(one);assert(!pending[0].cancelled)
 b.abort();await assert.rejects(two);assert(pending[0].cancelled)
 const fresh=reader.read('0_0',c.signal)
 await new Promise(resolve=>setImmediate(resolve))
 pending[1].resolve();await fresh;pending[0].resolve()
 assert.equal(reader.count,0);reader.stop();reader.stop()
})
test('old owner, duplicate boarding and skipped stop acknowledgements fail',()=>{
 const trip=new Calls([r.start,r.goal],'coach','depot')
 assert(trip.confirm('depot',1,1,0,r.start,'board'))
 assert(!trip.confirm('depot',1,2,0,r.start,'board'))
 assert(!trip.confirm('depot',1,2,1,r.goal,'arrive'))
 assert(trip.confirm('depot',1,2,0,r.start,'arrive'))
 assert(trip.handoff('live',1))
 assert(!trip.confirm('depot',1,3,1,r.goal,'arrive'))
 assert(trip.confirm('live',2,3,1,r.goal,'arrive'))
 assert(trip.current().done)
 const c=new Cursor('away',r.start,3072,384)
 assert(c.advance('away',1,r.goal,1536,192));assert(c.transfer('away',1,'live'))
 assert(!c.advance('away',1,r.goal,1540,193));assert.equal(c.current().remaining,192)
})
