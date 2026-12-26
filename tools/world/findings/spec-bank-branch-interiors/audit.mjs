import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const {sites,networks}=read('public/assets/things/banking-and-cards/coverage.json')
const {entries,totals}=read('tools/things/banking-and-cards/crosswalk.json')
const campus=read('public/assets/campus.json')
// sites.mjs counts branch records by counter or posted branch hours.
const advice=s=>!s.counter&&Boolean(s.hours)
const keys=new Set(sites.map(s=>s.id))
assert.equal(keys.size,sites.length)
assert.ok(sites.every(s=>entries.some(e=>e.site===s.id)))
assert.ok(sites.every(s=>networks.some(n=>n.id===s.network)))
assert.equal(campus.shops.filter(s=>s.id===150152313).length,1)
assert.equal(campus.blocks.filter(s=>s.id===150152313).length,1)
assert.ok(!campus.blocks.find(s=>s.id===150152313).visit)
for(const s of sites.filter(s=>s.always||s.id==='laurel-slc')){
 console.log(s.id,'Tuesday',s.hours[2],'independent machine',!!s.always)
}
console.log(totals,load().filter(x=>x.deps.includes('bank-branch-interiors')).map(x=>x.id))
console.log(campus.shops.filter(s=>/bank|credit union|cibc/i.test(s.name)),campus.blocks.filter(s=>s.id===150152313).map(({id,name})=>({id,name})))
for(const city of ['Waterloo','Kitchener','both']){
 const rows=sites.filter(s=>city==='both'||s.city===city)
 const sum=a=>a.reduce((n,s)=>n+(s.machines??0),0)
 const full=rows.filter(s=>s.counter),offices=rows.filter(advice),other=rows.filter(s=>!s.counter&&!advice(s))
 if(city!=='both')assert.deepEqual({branches:full.length+offices.length,counters:full.length,machines:sum(rows)},totals.final[city])
 console.log({city,sites:rows.length,distinct:new Set(rows.map(s=>s.id)).size,counters:full.length,advice:offices.map(s=>s.id),other:other.length,
   byCount:[0,1,2,3].map(i=>full.filter(s=>(s.machines??0)===i).length),machines:[full,offices,other,rows].map(sum),
   always:rows.filter(s=>s.always).map(s=>s.id),unlinked:rows.filter(s=>!entries.some(e=>e.site===s.id)).map(s=>s.id)})
}
const designs=Array.from({length:3},()=>({networks:[],sites:0,branches:0,machines:0}))
networks.forEach((network,i)=>{
 const d=designs[i%3],matches=sites.filter(s=>s.network===network.id)
 d.networks.push(network.id)
 d.sites+=matches.length
 d.branches+=matches.filter(s=>s.counter||advice(s)).length
 d.machines+=matches.reduce((n,s)=>n+(s.machines??0),0)
})
console.log(designs)

// The only centre-machine start and the side exit of the proposed teller line.
const lateral=Math.abs(.23*Math.cos(.167)-1.358*Math.sin(.167))
const distance=Math.hypot(.23,1.358)
const clearExit=1.10-.345/2
const clearAtC=Math.abs(-16-(-17.42+.8))-.345/2-.35
assert.ok(lateral<.45&&distance<1.50&&clearExit>=.90&&clearAtC>0)
let chain=0,raw=0
for(let n=1024;n>=1;n/=2){chain+=16*Math.ceil(n/4)**2;raw+=4*n*n}
console.log({lateral,distance,clearExit,clearAtC,compressed:3*chain,rgba:3*raw})
