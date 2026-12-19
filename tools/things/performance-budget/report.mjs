import assert from 'node:assert/strict'
import {percentile,heapBytes,comparePixels} from './passes.mjs'
import {Storage,bytes,natural} from './account.mjs'

export function fixtures(){
 const s=new Storage(1),handle={}
 for(const expected of [32,32,0]){
   if(expected)s.put(1,handle,'level0',bytes(0x9278,5,4))
   else s.remove(handle)
   assert.equal(s.live,expected)
 }
 const intervals=Array(120).fill(16).fill(21,113)
 assert.equal(percentile(intervals),21)
 intervals[113]=16
 assert.equal(percentile(intervals),16)
 intervals[119]=301
 assert.equal(Math.max(...intervals),301)
 const pixel=new Uint8Array([0,0,0,255])
 assert.throws(()=>comparePixels(pixel,[2,0,0,255],1),/Pixel mismatch/)
}
export function summary(c,runs){
 assert.equal(runs.length,3)
 const limits=c.device==='desktop'?[20,50,1500,5000000,2147483648]:[35,70,1200,4000000,1610612736]
 const metrics=['percentileMs','maximumMs','calls','triangles','bytes']
 const records=metrics.map(()=>[])
 for(const [i,{time,draw,mem}] of runs.entries()){
   const record=(metric,tick,value)=>records[metric].push({run:i+1,tick,value})
   assert.equal(time.entries.length,121)
   assert.equal(time.rows.length,121)
   assert.equal(draw.rows.length,121)
   const intervals=time.entries.slice(1).map((end,j)=>end-time.entries[j])
   const p=percentile(intervals)
   record(0,intervals.indexOf(p)+1,p)
   intervals.forEach((v,j)=>record(1,j+1,v))
   for(const [tick,r] of draw.rows.entries()){
     const {raw,...ordinary}=r
     assert.deepEqual(ordinary,time.rows[tick])
     assert.equal(r.tick,tick)
     assert.equal(+r.yaw.toFixed(6),+(c.pose[2]+.036*Math.min(tick,15)).toFixed(6))
     assert.equal(raw.calls,raw.segments.reduce((n,s)=>n+s.calls,raw.extra))
     assert.equal(raw.triangles,raw.segments.reduce((n,s)=>n+s.triangles,0))
     assert.ok(raw.calls>0&&raw.triangles>0)
     record(2,tick,natural(raw.calls));record(3,tick,natural(raw.triangles))
   }
   assert.equal(mem.samples.length,123)
   const heap=mem.samples.map((s,j)=>{
     assert.equal(s.tick,j===0?'ready':j===122?'drain':j-1)
     return heapBytes(s.data)
   })
   const peak=Math.max(...heap)
   assert.equal(peak,mem.heap)
   let live=0,max=0,graphicsTick
   for(const [tick,,old,size,value] of mem.graphics.events){
     live=natural(live-natural(old)+natural(size))
     assert.equal(live,value)
     if(live>max){max=live;graphicsTick=tick}
   }
   assert.ok(max>0&&peak>0)
   assert.equal(max,mem.graphics.peak)
   assert.equal(mem.bytes,natural(max+peak))
   records[4].push({run:i+1,tick:mem.samples[heap.indexOf(peak)].tick,graphicsTick,heap:peak,graphics:max,value:mem.bytes})
 }
 return metrics.map((metric,i)=>{
   const list=records[i],limit=limits[i]
   const value=i===0?list.map(r=>r.value).sort((a,b)=>a-b)[1]:list.reduce((v,r)=>Math.max(v,r.value),0)
   return {owner:'engine',case:c.id,device:c.device,metric,unit:['ms','ms','calls','triangles','bytes'][i],limit,
     ...list.find(r=>r.value===value),difference:value-limit,over:value>limit,first:value>limit?list.find(r=>r.value>limit):undefined}
 })
}
