import type {Point} from './index.ts'
import type {Packet} from './scene.ts'
import type {bake} from './atlas.ts'

export type Result={page:ReturnType<typeof bake>,elapsed:number,stages:Record<string,number>}

type Channel=Packet['pos']
type ArrayData=Channel['data']
type Mask=NonNullable<Packet['mask']>
type Item=Omit<Packet,'mask'>&{mask?:number}
export type Batch={objects:Item[],masks?:Mask[],buffer:ArrayBuffer,more:boolean}
type Lease={worker:Worker,job:number}

// A single staging buffer cycles between the threads. The scene keeps
// every original attribute intact, including shared and interleaved views.
export function transport(objects:Packet[]){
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
      batch.push({...p,pos:channel(p.pos),ix:p.ix&&copy(p.ix),col:p.col&&channel(p.col),
        uv:p.uv&&channel(p.uv),surface:p.surface&&channel(p.surface),mask:p.mask&&ids.get(p.mask)})
      index++
    }
    return {objects:batch,buffer,masks:recycled?undefined:masks,more:index<objects.length}
  }
}

// Defer staging until after this draw (and any synchronous
// shader links). Superseded requests can then die before starting a worker.
// The game's paused clock cannot stop either dispatch or the watchdog.
export function request(objects:Packet[],centre:Point,stall=false,previous?:{handoff:()=>Lease|undefined}){
  const {port1,port2}=new MessageChannel()
  const prior=previous?.handoff(),job=prior?prior.job+1:0
  let worker=prior?.worker,cancel=()=>{},disarm=()=>{}
  const ready=new Promise<Result>((resolve,reject)=>{
    cancel=()=>reject(new DOMException('Surface page cancelled','AbortError'))
    function deadline(stage:string){
      disarm()
      const timeout=AbortSignal.timeout(2000)
      const expired=()=>reject(Error('No surface progress for two seconds after '+stage))
      disarm=()=>timeout.removeEventListener('abort',expired)
      timeout.addEventListener('abort',expired,{once:true})
    }
    port1.onmessage=()=>{
      try{
        worker??=new Worker('/assets/things/ambient-light-and-occlusion/worker.js',{type:'module'})
        const next=transport(objects)
        function send(recycled?:ArrayBuffer){
          const batch=next(recycled)
          worker!.postMessage({...batch,centre,job},{transfer:[batch.buffer]})
        }
        worker.onmessage=({data})=>{
          if((data.job??0)!==job)return
          if(data.stage)deadline(data.stage)
          else if(data.buffer){
            if(data.more)try{send(data.buffer)}catch(error){reject(error)}
          }else resolve(data)
        }
        worker.onerror=e=>reject(Error(e.message||'Surface worker failed'))
        worker.onmessageerror=()=>reject(Error('Invalid surface page'))
        deadline('start')
        if(!stall)send()
      }catch(error){reject(error)}
    }
    port2.postMessage(null)
  }).finally(()=>{
    port1.close();port2.close();disarm();worker?.terminate();worker=undefined
  })
  // Only an immediate replacement can take ownership. Explicit cancellation,
  // context loss, failure and ordinary completion all retire the thread.
  function handoff(){
    cancel()
    if(!worker)return
    const lease={worker,job}
    worker.onmessage=worker.onmessageerror=worker.onerror=null
    worker=undefined
    return lease
  }
  return {ready,cancel,handoff}
}
