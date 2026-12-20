import type {AudioService} from '../audio-system/index.ts'
import type {Captions} from '../subtitles-and-captions/index.ts'
import type {Person} from '../../people.ts'
import type {Voices,Notice,Request,Clock,Phrase,Token,Route,Endpoints} from './index.ts'

const probes=new WeakMap<object,ReturnType<typeof probe>>()
function probe(service:Voices,nora:Person,warm:()=>Promise<string[]>,audio:AudioService,captions:Captions){
  const trace:unknown[]=[]
  const read=({token,...event}:Notice)=>{
    const mouth=service.mouth(token)
    trace.push({...event,bound:mouth?.body===nora,weights:mouth?.weights})
    if(trace.length>2048)trace.shift()
  }
  let off=service.subscribe(read)
  return {service,warm,trace:()=>structuredClone(trace),sample:()=>captions.read(),mix:()=>audio.activeCues(),
    reset:()=>{trace.length=0},inject:(request:Request)=>service.speak(request),
    programme:(r:Request,clock:Clock,segments?:readonly Phrase[])=>service.programme(r,clock,segments),
    route:(token:Token,route:Route,endpoints?:Endpoints)=>token.reroute(route,endpoints),
    observe(on:boolean){off();if(on)off=service.subscribe(read)},
    inventory:service.coverage,off:()=>off()}
}
export function observe(city:object,...args:Parameters<typeof probe>){
  const api=probe(...args)
  probes.set(city,api)
  return ()=>{api.off();probes.delete(city)}
}
export function voiceQA(city:object,pose:(x:number)=>Promise<void>,resident?:{renderPair:(wide:boolean)=>void,pin:()=>void,restart:()=>Promise<void>}){
  const api=probes.get(city)
  if(!api||!resident)return
  return {...api,pose,pin:resident.pin,renderPair:resident.renderPair,restore:resident.restart,
    input(code:string){
      for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
    }}
}
