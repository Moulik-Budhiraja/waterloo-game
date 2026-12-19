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
