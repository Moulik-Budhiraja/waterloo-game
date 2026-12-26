import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {Storage,bytes,triangles} from './account.mjs'
import {fixtures,summary} from './report.mjs'
import {frames,heapBytes,percentile,comparePixels} from './passes.mjs'
import {cases} from './cases.mjs'

test('acceptance fixtures',fixtures)
test('the two injected draws are compared after the first exposure reading',async()=>{
 const take={seed:4},render={calls:0,triangles:0}
 let first=true,extra=0
 const walk={info:()=>({ms:16}),chase:{yaw:0},renderer:{info:{render}},render(){
   assert.equal(take.seed++,4)
   render.calls=10+Number(first)+extra
   render.triangles=80+Number(first)+8*extra
   first=false
 }}
 const meter={begin(){},inject(){extra=2},finish:()=>({...render})}
 const page={evaluate:(fn,args)=>runInNewContext('('+fn+')(args)',{
   args,window:{budgetMeter:meter},walk,__take:take,sampleBoundary:async()=>{}
 })}
 const [before,after]=await frames({page,c:cases[0]},'fixture')
 assert.equal(before.raw.calls,10)
 assert.equal(after.raw.calls-before.raw.calls,2)
 assert.equal(after.raw.triangles-before.raw.triangles,16)
 assert.equal(take.seed,4)
})
test('triangle modes, primitive restart and overflow',()=>{
 for(const mode of [4,5,6]){
   for(const n of [0,2,3])assert.equal(triangles(mode,n),Number(n===3))
   assert.equal(triangles(mode,6,4),mode===4?8:16)
   assert.equal(triangles(mode,7,4,[3]),8)
   assert.equal(triangles(mode,9,0),0)
 }
 for(const m of [0,1,2,3])assert.equal(triangles(m,15,4),0)
 assert.throws(()=>triangles(7,3))
 assert.throws(()=>triangles(4,6,Number.MAX_SAFE_INTEGER))
 assert.throws(()=>triangles(4,5,1,[7]))
})
test('compressed edges, 3D levels and actual samples',()=>{
 assert.deepEqual([1,4,5,4096].map(w=>bytes(0x9278,w,w===5?4:w)),[16,16,32,16777216])
 assert.equal(bytes(0x8058,1,1),4)
 assert.equal(bytes(0x8058,4096,4096),67108864)
 assert.equal(bytes(0x8058,2,3,4),96)
 assert.equal(bytes(0x93b1,5,4),16)
 assert.throws(()=>bytes(1,1,1))
})
test('replacement, overlap, release and stale callbacks',()=>{
 const s=new Storage('new'),a={},b={}
 s.put('new',a,0,8);s.put('new',a,0,4);s.put('new',b,0,8)
 s.put('new',b,1,2);s.remove(b);s.put('old',a,0,99)
 assert.equal(s.peak,14);assert.equal(s.live,4)
 s.remove(a);assert.equal(s.live,0)
})
test('only committed heap components count',()=>{
 assert.equal(heapBytes({usedSize:438271196,embedderHeapUsedSize:5488008,backingStorageSize:366167125,totalSize:999999999}),809926329)
 assert.throws(()=>heapBytes({}))
})
test('rank and interval validation',()=>{
 assert.equal(percentile([1,2]),2)
 assert.equal(percentile(Array.from({length:216000},(_,i)=>i+1)),205200)
 for(const list of [[],[0],[-1],[Infinity],[NaN]])assert.throws(()=>percentile(list))
})
test('detail tolerance never excuses alpha or temporal residual',()=>{
 const a=[0,1,1,255],b=[1,1,1,255],prev=comparePixels(a,b,1)
 assert.throws(()=>comparePixels(b,a,1,prev))
 assert.throws(()=>comparePixels(a,[0,1,1,254],1))
})
test('missing runs are invalid',()=>assert.throws(()=>summary(cases[0],[])))

test('raw reconciliation preserves ties, isolated stalls and separate peaks',()=>{
 const c=cases[0]
 function run(interval){
   const entries=[0],rows=[],draw=[]
   for(let tick=0;tick<=120;tick++){
     if(tick)entries.push(entries.at(-1)+(tick===120?301:interval))
     const r={tick,yaw:c.pose[2]+.036*Math.min(tick,15),calls:1500,triangles:5000000}
     rows.push(r)
     draw.push({...r,raw:{calls:r.calls,triangles:r.triangles,extra:0,segments:[{calls:r.calls,triangles:r.triangles}]}})
   }
   const samples=Array.from({length:123},(_,i)=>({tick:i===0?'ready':i===122?'drain':i-1,
     data:{usedSize:i===7?20:1,backingStorageSize:5,embedderHeapUsedSize:2}}))
   return {time:{entries,rows},draw:{rows:draw},mem:{samples,heap:27,graphics:{events:[[100,'a',0,21,21],[101,'a',21,0,0]],peak:21},bytes:48}}
 }
 const runs=[run(21),run(20),run(20)]
 const [p,worst,calls,faces,bytes]=summary(c,runs)
 assert.equal(p.value,20);assert.equal(p.run,2);assert.equal(p.over,false)
 assert.equal(worst.value,301);assert.equal(worst.tick,120);assert.equal(worst.run,1)
 assert.equal(calls.over,false);assert.equal(faces.over,false)
 assert.equal(bytes.value,48);assert.equal(bytes.tick,6);assert.equal(bytes.graphicsTick,100)
 runs[0].draw.rows[1].raw.calls++
 assert.throws(()=>summary(c,runs))
 runs[0].draw.rows[1].raw.calls--
 runs[0].time.entries.pop()
 assert.throws(()=>summary(c,runs))
})
