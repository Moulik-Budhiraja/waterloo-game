import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {heapPeak,measureWorkers} from './workers.mjs'

const data=usedSize=>({usedSize,embedderHeapUsedSize:2,backingStorageSize:3,totalSize:1e9})
function trace(){
 const a={key:1,id:'first',data:data(10)},b={key:2,id:'second',data:data(20)}
 const sample=(tick,workers,bytes)=>({tick,data:data(5),id:'page',started:2,workers,bytes})
 return {
   samples:[sample('ready',[b],35),sample(0,[b],35),sample('drain',[],10)],
   disposals:[{...sample('load',[a,b],50),before:0,retiring:1},
     {...sample(0,[b],35),before:2,retiring:2}]
 }
}

test('a disposal between boundaries can be the peak, including the page and every live worker',()=>{
 assert.deepEqual(heapPeak(trace()),{peak:50,tick:'load'})
 const t=trace()
 t.samples[1].data=data(21)
 t.samples[1].bytes=51
 assert.deepEqual(heapPeak(t),{peak:51,tick:0})
})
test('reject incomplete, duplicate, stale or inconsistent isolate measurements',()=>{
 for(const edit of [
   t=>delete t.disposals,
   t=>t.disposals.shift(),
   t=>t.disposals.pop(),
   t=>delete t.disposals[0].tick,
   t=>t.disposals[0].before++,
   t=>t.disposals[0].retiring=2,
   t=>t.disposals[0].workers[0].id='page',
   t=>t.disposals[0].workers[0].id='second',
   t=>delete t.disposals[0].workers[0].data.backingStorageSize,
   t=>t.samples[1].workers=[],
   t=>t.samples[1].workers=[{...t.samples[1].workers[0],id:'changed'}],
   t=>t.samples[1].id='reloaded',
   t=>t.samples[2].started++,
   t=>t.disposals[0].bytes--
 ]){
   const t=trace()
   edit(t)
   assert.throws(()=>heapPeak(t),String(edit))
 }
})

test('wait for attachment on immediate cancellation and reject CDP errors, early exit or an unknown worker',async()=>{
 const cdp=new EventEmitter(),errors=[]
 let read,fail=false
 const page={exposeBinding:(_,fn)=>{read=params=>fn({frame:page},params)},mainFrame:()=>page,addInitScript(){}}
 cdp.send=async(method,params)=>{
   if(method==='Target.setAutoAttach')return
   if(method==='Runtime.getIsolateId')return {id:'page'}
   if(method==='Runtime.getHeapUsage')return data(5)
   const {sessionId,message}=params
   const request=JSON.parse(message)
   const result=request.method==='Runtime.getIsolateId'?{id:sessionId}:data(10)
   const reply=fail?{id:request.id,error:{message:'Sample failed'}}:{id:request.id,result}
   cdp.emit('Target.receivedMessageFromTarget',{sessionId,message:JSON.stringify(reply)})
 }
 const meter=await measureWorkers(page,cdp,['worker.js','leaves.js'],e=>errors.push(String(e)))
 const attach=key=>cdp.emit('Target.attachedToTarget',{sessionId:String(key),targetInfo:{url:'worker.js',title:'budget-'+key}})
 const pending=read({tick:0,keys:[1],started:1,retiring:1})
 attach(1)
 await pending
 cdp.emit('Target.detachedFromTarget',{sessionId:'1'})
 assert.equal(meter.disposals[0].bytes,25)
 assert.equal(errors.length,0)
 attach(2)
 fail=true
 await assert.rejects(read({tick:1,keys:[2],started:2}),/Sample failed/)
 cdp.emit('Target.detachedFromTarget',{sessionId:'2'})
 assert.match(errors.at(-1),/before heap sample/)
 assert.equal(meter.samples.length,0)
 cdp.emit('Target.attachedToTarget',{sessionId:'4',targetInfo:{url:'leaves.js',title:'budget-4'}})
 assert.equal(errors.length,2)
 cdp.emit('Target.attachedToTarget',{sessionId:'5',targetInfo:{url:'other.js',title:'budget-5'}})
 assert.match(errors.at(-1),/Unexpected worker/)
 const closing=read({tick:2,keys:[3],started:3})
 meter.close()
 await assert.rejects(closing,/session closed/)
 assert.deepEqual(cdp.eventNames(),[])
})
