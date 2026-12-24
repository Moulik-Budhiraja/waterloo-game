import type {Context} from '../feature-modules/index.ts'
import type {Image,Result} from '../save-state/service.ts'
import type {Registry} from '../../map-settings.ts'

// Reached through walk.settingsQA on loopback only. A pending fault lives here
// so it survives a stop and restart of the features.
const points=['subview','build','setup','render'] as const
type Point=typeof points[number]
const faults=new Set<Point>()
export function check(point:Point){if(faults.delete(point))throw Error('Injected settings fault: '+point)}

export type Live={
  registry:Registry
  read():unknown,storage():Record<string,string>,capture():Result,reset():void
  renders():unknown,tones():unknown
}
const live=new WeakMap<Context['city'],Live>(),traces=new WeakMap<Context['city'],unknown[]>()
const enabled=()=>['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
export function recorder(city:Context['city']){
  if(!enabled())return ()=>{}
  const log=traces.get(city)??[]
  traces.set(city,log)
  return (type:string,data:object={})=>{log.push({type,...data})}
}
export function attach(city:Context['city'],state:Live){
  if(!enabled())return ()=>{}
  live.set(city,state)
  return ()=>{if(live.get(city)===state)live.delete(city)}
}
export function settingsQA(city:Context['city']){
  const state=live.get(city)
  return {
    available:!!state,
    read:()=>state?.read(),
    trace:()=>structuredClone(traces.get(city)??[]),
    register:(...args:Parameters<Registry['register']>)=>state?.registry.register(...args),
    storage:()=>state?.storage(),
    renders:()=>state?.renders(),
    tones:()=>state?.tones(),
    image:():Image|null|undefined=>state?.capture().image,
    reset(){faults.clear();traces.get(city)?.splice(0);state?.reset()},
    fault(point:Point){
      if(!points.includes(point))throw Error('Unknown settings fault '+point)
      faults.add(point)
    }
  }
}
