import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {bucket,select,programmes} from '../../../src/things/office-furniture/programme.ts'
for(const city of ['Waterloo','Kitchener'])test(city+' suite shares, duplicate slots and lease expiry',async()=>{
 const draws=Array.from({length:100},(_,i)=>i)
 assert.equal(draws.filter(i=>select(i,0,0).older).length,30)
 const count=f=>Object.values(Object.groupBy(draws,f)).map(a=>a.length)
 assert.deepEqual(count(i=>select(0,i,0).finish),[34,33,33])
 for(const [era,expected] of [[0,[70,25,5]],[99,[15,45,40]]])assert.deepEqual(count(i=>select(era,0,i).desk),expected)
 const rows=['private','meeting','reception','open','advisor','records','teller','consultation','mobility'].map((programme,i)=>({
  city,suite:city,host:'suite',slot:String(i),room:String(i),programme,occupied:true,vacant:true,connected:true,lease:true}))
 const issue=programmes(421),a=await issue(rows)
 assert.deepEqual(a,await issue([...rows,...rows].reverse()))
 assert.deepEqual(a.map(x=>x.goods.pieces.length).slice(0,3),[3,8,3])
 const b=await issue(rows.map(r=>({...r,lease:false,minute:0,rain:true})))
 assert(b.every(x=>!x.access))
 assert.deepEqual(b.map(x=>x.goods),a.map(x=>x.goods))
 assert.equal(await bucket(421,city,'kind','3'),createHash('sha256').update(JSON.stringify([421,city,'kind','3'])).digest().readUInt32BE()%100)
 assert.equal((await issue([rows[0],{...rows[0],suite:'other'}]))[0].reason,'conflict')
})
