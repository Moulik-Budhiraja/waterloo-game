import {names,revision} from './source.ts'
import type {Point} from './index.ts'
import type {Packet} from './scene.ts'
import type {bake} from './atlas.ts'

export type Result={page:ReturnType<typeof bake>,elapsed:number,stages:Record<string,number>}

type Channel=Packet['pos']
type ArrayData=Channel['data']
type Mask=NonNullable<Packet['mask']>
type Item=Omit<Packet,'mask'>&{mask?:number}
export type Batch={objects:Item[],masks?:Mask[],buffer:ArrayBuffer,more:boolean}
type Names=ReturnType<typeof names>
type Lease={worker:Worker,job:number,source?:Names}

const launch=()=>new Worker('/assets/things/ambient-light-and-occlusion/worker.js',{type:'module'})
const failed=(e:ErrorEvent)=>Error(e.message||'Surface worker failed')
const invalid=()=>Error('Invalid surface page')

// Walking often crosses several page boundaries in quick succession.
// Give the next page a chance to reuse the compiled lighting code. Never
// keep a packet, scene or callback alive with the parked thread.
export function standby(){
  let saved:Lease|undefined,timeout:AbortSignal|undefined,failure:Error|undefined
  function take(){
    const item=saved
    if(item){
      timeout!.removeEventListener('abort',clear)
      item.worker.onerror=item.worker.onmessageerror=null
      saved=timeout=undefined
    }
    return item
  }
  function clear(){take()?.worker.terminate();failure=undefined}
  function keep(lease:Lease){
    clear()
    saved=lease
    lease.worker.onmessage=null
    lease.worker.onerror=lease.worker.onmessageerror=clear
    timeout=AbortSignal.timeout(5000)
    timeout.addEventListener('abort',clear,{once:true})
  }
  // Start only the module while the city loads. Never send geometry or
  // start a page timer until dispatch. Surface launch errors on that page.
  function warm(){
    if(saved||failure)return
    try{
      const worker=launch()
      keep({worker,job:-1})
      worker.onerror=e=>{clear();failure=failed(e)}
      worker.onmessageerror=()=>{clear();failure=invalid()}
    }catch(e){failure=e instanceof Error?e:Error(String(e))}
  }
  function start(){
    if(failure){const error=failure;failure=undefined;throw error}
    return launch()
  }
  return {take,keep,clear,warm,start}
}

// A single staging buffer cycles between the threads. The scene keeps
// every original attribute intact, including shared and interleaved views.
export function transport(objects:Packet[],source?:Names){
  const masks:Mask[]=[],ids=new Map<Mask,number>()
  const bytes=(data?:ArrayData)=>data?Math.ceil(data.byteLength/8)*8:0
  function size(p:Packet,copied?:Map<ArrayData,ArrayData>){
    const channels=[p.pos.data,p.ix,p.col?.data,p.col?.ids,p.surface?.data,p.uv?.data,p.uv?.ids]
    let total=0
    for(let i=0;i<channels.length;i++){
      const data=channels[i]
      if(data&&channels.indexOf(data)===i&&!copied?.has(data))total+=bytes(data)
    }
    return total
  }
  let capacity=0,index=0,total=0
  for(const packet of objects){
    const length=size(packet)
    capacity=Math.max(capacity,length)
    total+=length
    if(packet.mask&&!ids.has(packet.mask)){
      ids.set(packet.mask,masks.length)
      masks.push(packet.mask)
    }
  }
  return (recycled?:ArrayBuffer):Batch=>{
    const buffer=recycled??new ArrayBuffer(Math.max(capacity,Math.min(total,1<<20)))
    const arrays=new Map<ArrayData,ArrayData>()
    const batch:Item[]=[]
    let offset=0
    function copy(data:ArrayData){
      const prior=arrays.get(data)
      if(prior)return prior
      const Type=data.constructor as new(buffer:ArrayBuffer,offset:number,length:number)=>ArrayData
      const value=new Type(buffer,offset,data.length)
      value.set(data)
      arrays.set(data,value)
      offset+=bytes(data)
      return value
    }
    const channel=(v:Channel)=>v.ids?
      {...v,data:copy(v.data),ids:copy(v.ids) as typeof v.ids}:{...v,data:copy(v.data)}
    while(index<objects.length){
      const p=objects[index]
      if(offset+size(p,arrays)>buffer.byteLength)break
      batch.push({...p,...(source?{revision:revision(source,p)}:{}),pos:channel(p.pos),ix:p.ix&&copy(p.ix),col:p.col&&channel(p.col),
        uv:p.uv&&channel(p.uv),surface:p.surface&&channel(p.surface),mask:p.mask&&ids.get(p.mask)})
      index++
    }
    return {objects:batch,buffer,masks:recycled?undefined:masks,more:index<objects.length}
  }
}

// Defer staging until after this draw (and any synchronous
// shader links). Superseded requests can then die before starting a worker.
// The game's paused clock cannot stop either dispatch or the watchdog.
export function request(objects:Packet[],centre:Point,stall=false,previous?:{handoff:()=>Lease|undefined},idle?:ReturnType<typeof standby>,reuse=!!idle){
  const {port1,port2}=new MessageChannel()
  if(!previous&&!reuse)idle?.warm()
  const prior=previous?.handoff()??idle?.take(),job=prior?prior.job+1:0
  const source=prior?.source??(reuse?names():undefined)
  let completed=false,aborted=false
  let worker=prior?.worker,cancel=()=>{},disarm=()=>{}
  const ready=new Promise<Result>((resolve,reject)=>{
    cancel=()=>{aborted=true;reject(new DOMException('Surface page cancelled','AbortError'))}
    function deadline(stage:string){
      disarm()
      const timeout=AbortSignal.timeout(2000)
      const expired=()=>reject(Error('No surface progress for two seconds after '+stage))
      disarm=()=>timeout.removeEventListener('abort',expired)
      timeout.addEventListener('abort',expired,{once:true})
    }
    function watch(w:Worker){
      w.onerror=e=>reject(failed(e))
      w.onmessageerror=()=>reject(invalid())
      return w
    }
    if(worker)watch(worker)
    port1.onmessage=()=>{
      try{
        worker??=watch(idle?idle.start():launch())
        const next=transport(objects,source)
        function send(recycled?:ArrayBuffer){
          const batch=next(recycled)
          worker!.postMessage({...batch,centre,job,reuse:!!source},{transfer:[batch.buffer]})
        }
        worker.onmessage=({data})=>{
          if((data.job??0)!==job)return
          if(data.stage)deadline(data.stage)
          else if(data.buffer){
            // Returning the staging buffer confirms a complete batch of
            // geometry, even below the worker's triangle reporting interval.
            deadline('batch')
            if(data.more)try{send(data.buffer)}catch(error){reject(error)}
          }else{completed=true;resolve(data)}
        }
        deadline('start')
        if(!stall)send()
      }catch(error){reject(error)}
    }
    port2.postMessage(null)
  }).finally(()=>{
    port1.close();port2.close();disarm()
    if(worker&&completed&&!aborted&&idle&&reuse)idle.keep({worker,job,source})
    else worker?.terminate()
    worker=undefined
  })
  // Only an immediate replacement can take ownership. Explicit cancellation,
  // context loss and failure all retire the thread.
  function handoff(){
    cancel()
    if(!worker)return
    const lease={worker,job,source}
    worker.onmessage=worker.onmessageerror=worker.onerror=null
    worker=undefined
    return lease
  }
  return {ready,cancel,handoff}
}
