import test from 'node:test'
import assert from 'node:assert/strict'
import {audit} from './audit.mjs'
import {offline,file} from './offline.mjs'
import {contains,review,readDistricts} from '../../../src/things/kitchener-heritage-districts/index.ts'
import {createService} from '../../../src/things/kitchener-heritage-districts/service.ts'
test('full coverage, all edges and reciprocal links',async()=>{
 const r=await offline()
 audit(r)
 assert.throws(()=>r.districtsAt(NaN,0))
 assert.throws(()=>r.property(3).raw.STATUS='OTHER')
 assert.equal(r.property(-1),null)
 assert.deepEqual(r.property(1922).buildings,[2010498,2172021])
 assert.deepEqual(r.byAddress('KITCHENER','２７ Mansion St.').map(a=>a.id),[1922])
 const box=n=>[[n,n],[100-n,n],[100-n,100-n],[n,100-n],[n,n]]
 assert.deepEqual([-1,0,1,19,20,21].map(x=>contains([box(0),box(20)],[x,50])),[false,true,true,true,false,false])
 assert.deepEqual([0,8,8.01].map(d=>review(d,false)),[true,true,false])
 assert.ok(review(100,true))
})
test('damaged bytes, failed refresh and aborted waiter',async()=>{
 await assert.rejects(readDistricts(n=>n==='1.json'?file('0.json'):file(n)))
 let fail=false
 const s=createService(n=>fail&&n==='2.json'?Promise.reject(Error('page')):file(n))
 const p=s.refresh(),ctrl=new AbortController(),wait=s.ready(undefined,ctrl.signal)
 ctrl.abort()
 await assert.rejects(wait)
 const data=await p
 fail=true
 await assert.rejects(s.refresh())
 assert.equal(s.inspect(),data)
 s.stop();s.stop()
 assert.deepEqual(s.property(3),{available:false})
})
test('published district parents match the municipal landmark ledger',async()=>{
 const {readFile}=await import('node:fs/promises')
 const ledger=JSON.parse(await readFile(new URL('../landmark-register/city.json',import.meta.url)))
 const data=await offline()
 for(const d of data.districts){
   const rows=ledger.rows.filter(a=>a.name===d.raw.HERITAGE_DISTRICT&&a.city==='Kitchener')
   assert.deepEqual(rows.map(a=>[a.host,a.v]),[['relation/2062153',36]])
 }
})

test('districts check only their four schedules and refresh once per change batch',async t=>{
 const {readFile}=await import('node:fs/promises')
 const {isolated}=await import('../landmark-register/world.mjs')
 const {default:thing}=await import('../../../src/things/kitchener-heritage-districts/thing.ts')
 const read=async name=>JSON.parse(await readFile(new URL('../../../public/assets/things/landmark-register/'+name+'.json',import.meta.url)))
 const catalogue=await read((await read('placements/sites/manifest')).revision)
 const clock=Date.UTC(2026,11,19,17)
 const world=isolated({},{clock,catalogue,storage:{getItem:()=>null,setItem(){}},batch:{people:[],households:[],fleet:[],edges:[]}})
 const {reader,time}=world,cleanup=[]
 const stop=()=>cleanup.splice(0).reverse().forEach(fn=>fn())
 t.after(()=>{stop();world.stop();delete globalThis.location})
 globalThis.location=new URL('https://example.test/')
 t.mock.method(globalThis,'fetch',async url=>new Response(await file(url.split('/').at(-1))))
 const forItem=t.mock.fn(reader.forItem),between=t.mock.method(time,'between')
 // A tick hands over the events it crossed. Each observed place looks its
 // week up there, so record those lookups and expect no clock query.
 const checked=()=>{
  between.mock.resetCalls()
  const get=t.mock.method(Map.prototype,'get')
  try{time.step(60)}finally{get.mock.restore()}
  assert.equal(between.mock.callCount(),0)
  return get.mock.calls.map(c=>c.arguments[0]).filter(k=>typeof k==='string'&&k.startsWith('landmark-register/'))
 }
 const {service}=thing.setup({get:()=>({...reader,forItem}),signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn)})
 await service.ready()
 assert.equal(forItem.mock.callCount(),1)
 const districts=reader.forItem(thing.id).map(p=>p.id)
 // The four districts keep the same hours and share one registered week.
 assert.deepEqual(checked(),districts.map(()=>'landmark-register/'+districts[0]+'.0'))
 assert.equal(forItem.mock.callCount(),1)
 const end=clock+180000
 for(const [i,place] of ['waterloo-public-library-main',...districts].entries()){
   assert.equal(reader.change(place,1,i,{kind:'close',reason:'inspection',place,end}).status,'committed')
   assert.equal(forItem.mock.callCount(),1+i)
 }
 for(const id of districts)assert.equal(reader.availability(id,'grounds').open,false)
 assert.equal(time.skip({owner:'qa',id:'1',reason:'test',durationMs:180000}).status,'complete')
 for(const id of districts)assert.equal(reader.availability(id,'grounds').open,true)
 assert.equal(forItem.mock.callCount(),6)
 stop()
 assert.deepEqual(checked(),[])
 assert.equal(forItem.mock.callCount(),6)
})
