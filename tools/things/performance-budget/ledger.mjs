import assert from 'node:assert/strict'
import {natural} from './account.mjs'
import {percentile} from './passes.mjs'

// Geekbench 7 single-core scores. This is a scheduling proxy, not GPU calibration.
// Draws, triangles and storage are measured directly at each target layout.
export const provisional={
 runner:'Apple M4',score:3283,
 laptop:{score:2165,source:'https://browser.geekbench.com/mac-benchmarks'},
 phone:{score:1232,source:'https://browser.geekbench.com/android-benchmarks'}
}
const hard={laptop:[20,50,1500,5000000,2147483648],phone:[35,70,1200,4000000,1610612736]}
const initial={laptop:[1,32,100000,33554432],phone:[2,16,50000,16777216]}
const keys=['percentileMs','maximumMs','calls','triangles','bytes']
const shares=keys.filter(k=>k!=='maximumMs')
export function sceneCeilings(layout){
 const values=hard[layout==='desktop'?'laptop':layout]
 assert.ok(values,'Unknown layout '+layout)
 return Object.fromEntries(keys.map((k,i)=>[k,values[i]]))
}
function valid(k,v){
 if(k.endsWith('Ms')){
   if(!Number.isFinite(v)||v<0)throw Error('Invalid duration')
   return v
 }
 return natural(v)
}
function margin(k,v){
 valid(k,v)
 if(k!=='percentileMs')return Number((BigInt(v)*6n+4n)/5n)
 // 1.2 times the exact decimal input, rounded up to tenths.
 const [digits,e]=String(v).split('e'),[whole,fraction='']=digits.split('.')
 const scale=fraction.length-Number(e??0)
 const n=BigInt(whole+fraction)*12n*10n**BigInt(Math.max(0,-scale))
 const d=10n**BigInt(Math.max(0,scale))
 return Number((n+d-1n)/d)/10
}
export function sceneLimits(device,baseline){
 return Object.freeze(Object.fromEntries(keys.map((k,i)=>{
   const v=valid(k,baseline[k])
   return [k,Math.min(hard[device][i],i<2?v+[2,10][i]:margin(k,v))]
 })))
}
export function ownerLimits(device,scene,baseline){
 return Object.freeze(Object.fromEntries(shares.map((k,i)=>{
   const v=baseline?valid(k,baseline[k]):0
   return [k,Math.min(valid(k,scene[k]),v?margin(k,v):initial[device][i])]
 })))
}
export function grade(owner,device,id,values,limits){
 return (owner==='scene'?keys:shares).map(metric=>{
   const value=valid(metric,values[metric]),limit=valid(metric,limits[metric])
   return {owner,device,case:id,metric,value,limit,unit:metric.endsWith('Ms')?'ms':metric,difference:value-limit,over:value>limit}
 })
}
export function contribution(pairs){
 assert.equal(pairs.length,3)
 const delta=[],floor=[]
 let bytes=0,graphics=0,calls=0,triangles=0
 for(const [i,{full,control,exclusive,order}] of pairs.entries()){
   assert.equal(order,i===1?'control':'full')
   assert.deepEqual(full.parity,control.parity)
   assert.ok(full.parity && full.intervals.length && full.intervals.length===control.intervals.length)
   assert.equal(exclusive.length,full.intervals.length)
   delta.push(Math.max(0,percentile(full.intervals)-percentile(control.intervals)))
   const sorted=exclusive.map(v=>valid('percentileMs',v)).sort((a,b)=>a-b)
   floor.push(sorted[Math.ceil(sorted.length*.95)-1])
   bytes=Math.max(bytes,natural(full.heap)-natural(control.heap))
   graphics=Math.max(graphics,natural(full.graphics))
   calls=Math.max(calls,natural(full.calls))
   triangles=Math.max(triangles,natural(full.triangles))
 }
 const median=a=>a.sort((a,b)=>a-b)[1]
 return {percentileMs:Math.max(median(delta),median(floor)),bytes:natural(bytes+graphics),calls,triangles}
}
export function batch(producer,indices,instances,ranges){
 const rows=new Map([[producer,{calls:1,triangles:0}]])
 let next=0
 for(const {owner,start,count} of ranges){
   assert.equal(start,next)
   next+=natural(count)
   const row=rows.get(owner)??{calls:0,triangles:0}
   row.triangles=natural(row.triangles+Math.floor(natural(indices)/3)*count)
   rows.set(owner,row)
 }
 assert.equal(next,natural(instances))
 return rows
}
