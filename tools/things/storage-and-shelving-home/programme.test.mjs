import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {HomeStorage} from '../../../src/things/storage-and-shelving-home/index.ts'
import {fixture} from '../../../src/things/storage-and-shelving-home/fixture.ts'
import {programme,choices,style} from '../../../src/things/storage-and-shelving-home/programme.ts'
import {dining,rooms} from './coverage.mjs'
const recipes=JSON.parse(readFileSync('public/assets/things/storage-and-shelving-home/catalogue.json'))
const fresh=()=>HomeStorage(furniture(new AbortController().signal),recipes)
function run(rows){
 const s=fresh()
 return programme(s,rows,(_,model)=>fixture(s.get(model)))
}
const one=patch=>run([{...dining,...patch}])[0]
test('lease aliases, unload, reverse, independent shelves and fixed 1956 cabinet',()=>{
 const a=run(rooms)
 assert.deepEqual(a,run(rooms.slice().reverse()))
 assert.deepEqual(a.map(r=>r.model),['china','study','study'])
 assert.equal(new Set(a.flatMap(r=>r.goods.map(g=>g.id))).size,16)
 assert.equal(a[0].goods.filter(g=>g.kind==='saucer').length,4)
 assert.equal(one({year:1961}).reason,'no demand')
 assert.equal(one({year:1961,formal:true}).model,'china')
 assert.equal(one({year:1960}).model,'china')
 assert.throws(()=>run([...rooms,{...dining,year:1961}]),/Conflicting/)
})
test('age, first issue, loss, denied rights, vacancy and fit fallback',()=>{
 assert.equal(one({role:'play',age:12}).model,'low')
 assert.equal(one({role:'play',age:13}).reason,'no demand')
 assert.equal(one({role:'entry',month:10}).model,'shoe')
 assert.equal(one({role:'entry',month:11}).model,'boot')
 assert.equal(one({role:'entry',month:11,existing:'shoe'}).existing,'shoe')
 assert.equal(one({occupied:false}).reason,'no demand')
 assert.equal(one({authorized:false}).failed,true)
 assert.equal(one({lost:['saucer-0']}).goods.length,3)
 const s=fresh()
 assert.equal(programme(s,[dining],(_,m)=>fixture(s.get(m),{exit:m!=='china'}))[0].model,'narrow')
})
test('100 draws and all 384 looks survive a cold catalogue',()=>{
 for(const [role,expected] of [['book',{tall:50,short:25,cube:25}],['media',{console:75,wall:25}]]){
  const counts={}
  for(let i=0;i<100;i++){
   const k=choices({role},i/100)[0]
   counts[k]=(counts[k]??0)+1
  }
  assert.deepEqual(counts,expected)
 }
 const enumerate=s=>Object.keys(recipes).flatMap(k=>[0,.5].flatMap(e=>[0,.25,.5,.75].flatMap(f=>[0,20,85].map(w=>{
  const look=style(e,f,w),d=s.get(k,look.variant)
  return [d.asset.model,look,d.data.size]
 }))))
 const a=enumerate(fresh())
 assert.equal(new Set(a.map(v=>JSON.stringify(v))).size,384)
 assert.deepEqual(a,enumerate(fresh()))
})
