import type {Point} from './index.ts'
import type {Packet} from './scene.ts'
import type {bake} from './atlas.ts'

export type Result={page:ReturnType<typeof bake>,elapsed:number,stages:Record<string,number>}

// Defer the structured clone until after this draw (and any synchronous
// shader links). Superseded requests can then die before starting a worker.
// The game's paused clock cannot stop either dispatch or the watchdog.
export function request(objects:Packet[],centre:Point,stall=false){
  const {port1,port2}=new MessageChannel()
  let worker:Worker|undefined,cancel=()=>{},disarm=()=>{}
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
        worker=new Worker('/assets/things/ambient-light-and-occlusion/worker.js',{type:'module'})
        worker.onmessage=e=>e.data.stage?deadline(e.data.stage):resolve(e.data)
        worker.onerror=e=>reject(Error(e.message||'Surface worker failed'))
        worker.onmessageerror=()=>reject(Error('Invalid surface page'))
        deadline('start')
        if(!stall)worker.postMessage({objects,centre})
      }catch(error){reject(error)}
    }
    port2.postMessage(null)
  }).finally(()=>{
    port1.close();port2.close();disarm();worker?.terminate()
  })
  return {ready,cancel}
}
