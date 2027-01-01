import assert from 'node:assert/strict'
import {natural} from './account.mjs'

export function heapBytes(h){
 return natural(natural(h.usedSize)+natural(h.embedderHeapUsedSize)+natural(h.backingStorageSize))
}

// Only the memory pass can wait for CDP. Hold a worker alive until its last
// sample, even when its owner cancels it immediately after construction.
function install(){
 const Native=Worker,live=new Map()
 let started=0,queue=Promise.resolve(),empty,closed=false
 function sample(tick,retiring){
   queue=queue.then(async()=>{
     try{
       await window.readBudgetHeap({tick,retiring,started,keys:[...live.keys()]})
     }finally{
       if(retiring&&live.has(retiring)){
         Native.prototype.terminate.call(live.get(retiring))
         live.delete(retiring)
         if(!live.size)empty?.()
       }
     }
   })
   return queue
 }
 window.Worker=class extends Native{
   #key
   #done=false
   constructor(url,options){
     if(closed||options?.name)throw Error('Unexpected worker')
     const key=++started
     super(url,{...options,name:'budget-'+key})
     this.#key=key
     live.set(key,this)
     // Preserve immediate cancellation while waiting for the final sample.
     for(const type of ['message','messageerror','error'])this.addEventListener(type,e=>{
       if(this.#done){e.stopImmediatePropagation();e.preventDefault()}
     },true)
   }
   terminate(){
     if(this.#done||closed)return
     this.#done=true
     sample(window.budgetMeter?.storage.tick??'load',this.#key).catch(()=>{})
   }
 }
 window.budgetWorkers={
   async sample(tick){
     if(tick==='drain'){
       while(live.size)await new Promise(resolve=>{empty=resolve})
       closed=true
     }
     await sample(tick)
   },
   close(){
     closed=true
     window.Worker=Native
     for(const worker of live.values())Native.prototype.terminate.call(worker)
     live.clear()
     empty?.()
   }
 }
}

// Playwright's page CDP session receives dedicated worker targets as child
// sessions. Overlapping jobs may share a URL, so match the names assigned above.
export async function measureWorkers(page,cdp,urls,abort){
 const targets=new Map(),pending=new Map(),bySession=new Map()
 const samples=[],disposals=[]
 let serial=0,closed=false
 function target(key){
   if(!targets.has(key))targets.set(key,Promise.withResolvers())
   return targets.get(key)
 }
 function attach({sessionId,targetInfo}){
   const key=Number(targetInfo.title?.match(/^budget-(\d+)$/)?.[1])
   if(!key||!urls.includes(targetInfo.url)||target(key).sessionId)return abort('Unexpected worker target')
   const t=target(key)
   t.sessionId=sessionId
   bySession.set(sessionId,t)
   t.resolve(sessionId)
 }
 function detach({sessionId}){
   const t=bySession.get(sessionId)
   if(!t?.retired)abort('Worker exited before heap sample')
   bySession.delete(sessionId)
 }
 function message({sessionId,message}){
   const {id,result,error}=JSON.parse(message)
   if(!id)return
   const call=pending.get(id)
   if(call?.sessionId!==sessionId)return abort('Invalid worker response')
   pending.delete(id)
   if(error)call.reject(Error(error.message))
   else call.resolve(result)
 }
 function send(sessionId,method){
   const id=++serial,call=Promise.withResolvers()
   pending.set(id,{...call,sessionId})
   cdp.send('Target.sendMessageToTarget',{sessionId,message:JSON.stringify({id,method})}).catch(call.reject)
   return call.promise
 }
 async function read(key){
   const session=key&&await target(key).promise
   if(closed)throw Error('Heap session closed')
   const command=method=>key?send(session,method):cdp.send(method)
   const [{id},data]=await Promise.all([command('Runtime.getIsolateId'),command('Runtime.getHeapUsage')])
   return {key,id,data}
 }
 cdp.on('Target.attachedToTarget',attach)
 cdp.on('Target.detachedFromTarget',detach)
 cdp.on('Target.receivedMessageFromTarget',message)
 await cdp.send('Target.setAutoAttach',{autoAttach:true,waitForDebuggerOnStart:false,flatten:false,filter:[{type:'worker'}]})
 await page.exposeBinding('readBudgetHeap',async({frame},{tick,started,keys,retiring})=>{
   try{
     if(closed||frame!==page.mainFrame())throw Error('Invalid heap session')
     const [{id,data},...workers]=await Promise.all([0,...keys].map(read))
     const bytes=natural(heapBytes(data)+workers.reduce((sum,w)=>sum+heapBytes(w.data),0))
     const sample={tick,id,data,started,workers,bytes}
     if(retiring){
       assert.ok(keys.includes(retiring))
       target(retiring).retired=true
       disposals.push({...sample,retiring,before:samples.length})
     }else{
       if(tick==='drain')assert.equal(started,targets.size)
       samples.push(sample)
     }
   }catch(e){abort(e);throw e}
 })
 await page.addInitScript(install)
 return {
   samples,disposals,
   sample:tick=>page.evaluate(t=>window.budgetWorkers.sample(t),tick),
   close(){
     closed=true
     cdp.off('Target.attachedToTarget',attach)
     cdp.off('Target.detachedFromTarget',detach)
     cdp.off('Target.receivedMessageFromTarget',message)
     for(const call of [...targets.values(),...pending.values()])call.reject(Error('Heap session closed'))
   }
 }
}

// Reconstruct each concurrent set, including jobs born and retired between
// ticks. A dropped disposal, duplicate isolate or missing counter is invalid.
export function heapPeak({samples,disposals}){
 assert.ok(samples.length)
 if(disposals!==undefined)assert.ok(Array.isArray(disposals))
 const active=new Map(),identities=new Set()
 let next=0,started=0,peak=-1,tick
 function visit(s){
   let bytes=heapBytes(s.data)
   if(disposals){
     assert.ok(typeof s.id==='string'&&s.id&&s.id===samples[0].id)
     for(const {key,id,data} of s.workers){
       if(!active.has(key)){
         assert.equal(key,++started)
         assert.ok(typeof id==='string'&&id&&id!==s.id&&!identities.has(id))
         identities.add(id)
         active.set(key,id)
       }
       assert.equal(id,active.get(key))
       bytes=natural(bytes+heapBytes(data))
     }
     assert.equal(s.started,started)
     assert.deepEqual(s.workers.map(w=>w.key),[...active.keys()])
     assert.equal(bytes,s.bytes)
   }else assert.ok(!('workers' in s)&&!('started' in s))
   if(bytes>peak){peak=bytes;tick=s.tick}
 }
 for(const [i,s] of samples.entries()){
   while(disposals?.[next]?.before===i){
     const d=disposals[next++]
     assert.ok(d.tick==='load'||Number.isSafeInteger(d.tick)&&d.tick>=0)
     visit(d)
     assert.ok(active.delete(d.retiring))
   }
   visit(s)
 }
 assert.equal(next,disposals?.length??0)
 assert.equal(active.size,0)
 return {peak,tick}
}
