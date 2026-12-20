// Imported only in loopback QA and unit tests. The isolated registration uses
// the actual placement reader and provider. We control only the commit boundary
// and directory delivery. The game keeps its own live streaming registration.
import {register} from '../../../src/things/campus-building-registry/index.ts'
import {loadHeader} from '../../../src/things/campus-building-registry/directory.ts'
import {owner} from '../../../src/things/campus-building-registry/identity.ts'
import {key} from '../../../src/things/world-streaming/index.ts'

const check=(condition,msg)=>{if(!condition)throw Error(msg)}
const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b),JSON.stringify({actual:a,expected:b}))
const root=owner+'/places/'
const cancelled=promise=>promise.then(()=>{throw Error('expected cancellation')},e=>equal(e.name,'AbortError'))

function isolated(placements,header,transport){
 const ctrl=new AbortController(),live=new Map(),listeners=new Map()
 let provider,keys=[]
 const stream={
  version:'isolated',key,current:()=>({keys,version:'isolated'}),
  sample:(k,layer,id)=>layer===owner&&id===owner?live.get(k)?.snapshot():undefined,
  on(event,cb){listeners.set(event,cb);return ()=>listeners.delete(event)},
  register(p){provider=p;return ()=>{provider=undefined}}
 }
 const registration=register(stream,placements,header,ctrl.signal,transport)
 async function stage(x,z=0){
  const page={key:key(x,z),version:stream.version,bounds:[x,z,x+256,z+256]}
  const cleanup=[]
  const b=await provider.stage(page,ctrl.signal,{onCleanup:f=>cleanup.push(f)})
  return {...b,key:page.key,dispose(){b.dispose();cleanup.reverse().forEach(f=>f())}}
 }
 function commit(...batches){
  for(const b of batches)b.publish()
  for(const b of batches)live.set(b.key,b)
  keys=[...live.keys()]
  listeners.get('ready')()
 }
 function release(b){
  listeners.get('leaving')()
  live.delete(b.key)
  keys=[...live.keys()]
  b.dispose()
  listeners.get('removed')()
 }
 function dispose(){
  ctrl.abort()
  registration.stop()
  registration.stop()
  equal(registration.inspect(),{handles:0,subscriptions:0,pending:0,refs:{}})
  equal([listeners.size,!!provider],[0,false])
 }
 return {...registration,stage,commit,release,dispose}
}

export async function area(placements,header){
 const d=isolated(placements,header)
 const id=root+'crossing',s=d.service,refs=()=>d.inspect().refs[id]??0
 try{
  const w=await d.stage(-256),e=await d.stage(0)
  equal([s.local(id).status,w.snapshot(),refs()],['unavailable',undefined,0])
  d.commit(w,e)
  const p=s.local(id)
  equal([refs(),s.inArea([-1,1,1,3]).map(p=>p.id),p.name],[2,[id],'Crossing'])
  for(const n of [1,2]){
   const rows=s.entrances(id,n)
   equal([rows.length,rows[0].support.level,rows[0].anchor],[1,n,[0,2]])
  }
  d.release(w)
  equal(refs(),1)
  check(s.local(id)===p,'shared identity changed')
  equal(s.inArea([-1,1,1,3]).status,'unavailable')
  const replacement=await d.stage(-256,-256)
  try{
   replacement.publish()
   check(s.local(id)===p,'reader saw uncommitted replacement')
   equal(s.byFootprint('campus',43250630).status,'unavailable')
   throw Error('following provider failed')
  }catch(error){
   equal(error.message,'following provider failed')
   replacement.rollback()
   replacement.dispose()
  }
  equal([refs(),d.inspect().handles],[1,2])
  d.release(e)
  equal([refs(),s.local(id).status,d.inspect().handles],[0,'unavailable',0])
  return {crossing:[2,1,0],levels:[1,2],rollback:true,handles:0}
 }finally{d.dispose()}
}

export async function interruption(placements,header,fetchPage=fetch){
 let requests=0,aborts=0,gate,fault
 const trace=[]
 const transport=async(url,{signal})=>{
  requests++
  const job=gate
  if(job){
   gate=undefined
   signal.addEventListener('abort',()=>aborts++,{once:true})
   const original=await fetchPage(url)
   job.started.resolve()
   try{
    await job.response.promise
    return original
   }finally{job.finished.resolve()}
  }
  if(fault==='500'||fault==='410'||fault==='404')return new Response(null,{status:Number(fault)})
  if(fault==='oversize')return new Response(new Uint8Array(65537))
  if(fault==='corrupt')return new Response('invalid')
  const response=await fetchPage(url)
  if(!fault)return response
  const data=await response.json()
  if(fault==='missing')delete data.names
  if(fault==='version')data.release='0'.repeat(64)
  if(fault==='digest')data.extra='changed'
  return Response.json(data)
 }
 function hold(){
  gate={started:Promise.withResolvers(),response:Promise.withResolvers(),finished:Promise.withResolvers()}
  return gate
 }
 const start=async()=>{
  const d=isolated(placements,header,transport)
  d.commit(await d.stage(-256))
  return d
 }
 let d=await start()
 const read=signal=>d.service.resolve('PHR',{},signal)
 try{
  for(const both of [false,true]){
   const job=hold(),a=new AbortController(),b=new AbortController()
   const before=requests,n=aborts
   const one=cancelled(read(a.signal)),two=read(b.signal)
   await job.started.promise
   a.abort();await one
   equal([requests-before,aborts-n],[1,0])
   if(both){
    b.abort();await cancelled(two)
    equal(aborts-n,1)
    job.response.resolve()
   }else{
    job.response.resolve()
    equal((await two).record.code,'PHR')
   }
   await job.finished.promise
   trace.push({readers:2,requests:requests-before,transportAborts:aborts-n})
  }
  for(const stale of ['success','failure']){
   const job=hold(),prior=cancelled(read())
   await job.started.promise
   d.dispose()
   await prior
   d=await start()
   equal((await read()).record.code,'PHR')
   if(stale==='success')job.response.resolve()
   else job.response.reject(Error('late failure'))
   await job.finished.promise
   await new Promise(resolve=>queueMicrotask(resolve))
   equal(d.inspect().pending,0)
   trace.push({stale,restarted:true})
  }
  const lib=d.service.byFootprint('campus',43250626)
  equal(lib.code,'LIB')
  for(fault of ['corrupt','missing','version','500','404','digest','oversize']){
   const before=requests,name=fault
   equal((await read()).status,'unavailable')
   check(d.service.byFootprint('campus',43250626)===lib,'lost local identity')
   fault=undefined
   equal((await read()).record.code,'PHR')
   equal(requests-before,2)
   trace.push({fault:name,recovered:true})
  }
  fault='410'
  equal(await read(),{status:'unavailable',reload:true})
  equal(d.inspect().pending,0)
  return {trace,requests,aborts}
 }finally{d.dispose()}
}

export const probe={
 id:'campus-qa',requires:[owner,'placement-data','world-streaming'],
 setup(ctx){
  const service=ctx.get(owner),placements=ctx.get('placement-data'),stream=ctx.get('world-streaming')
  window.campusQA={service,placements,stream,run:async n=>{
   const header=await loadHeader(ctx.signal)
   return (n===5?area:interruption)(placements,header)
  }}
  ctx.onCleanup(()=>{delete window.campusQA})
  return {}
 }
}
