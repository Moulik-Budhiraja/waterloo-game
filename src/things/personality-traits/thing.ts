import type {PerspectiveCamera} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import {links} from '../game-clock/live.ts'
import {createResidents,type Residents} from '../resident-model/index.ts'
import type {Town} from '../../household.ts'
import {audit,personalities} from './index.ts'

const id='personality-traits'
type Point=[number,number,number]
const failures=new WeakSet<object>()
function probe(city:object,feature:ReturnType<typeof personalities>,r:Residents){
  const {service,force,reset,enable}=feature
  return {...service,service,force,reset,enable,
    /** Checks the shipped population file, including people who are not loaded. */
    async audit(){
      const reply=await fetch('/assets/population.json')
      if(!reply.ok)throw Error('Population '+reply.status)
      const town=await reply.json() as Town,isolated=createResidents(0,town)
      return audit(town.people.map(p=>{
        const {id,age=0,personality}=isolated.get(p.id)!
        return {id,age,personality}
      }))
    },
    trust(person:string,value:number){
      const p=r.get(person),delta=value-(r.edge(person,'player')?.trust??0),owner=id+'/qa'
      if(!p||!Number.isSafeInteger(value))throw Error('Invalid trust')
      if(!delta)return
      const {status}=r.commit(owner,r.serial(owner)+1,{[person]:p.revision},[{kind:'relationship',id:person,to:'player',delta:{trust:delta}}])
      if(status!=='committed')throw Error('Trust '+status)
    },
    failNext(){failures.add(city)}}
}
const probes=new WeakMap<object,ReturnType<typeof probe>>()
export function traitsQA(city:object,camera:PerspectiveCamera,render:()=>void){
  const api=probes.get(city)
  return api&&{...api,
    view(from:Point,to:Point,fov:number){
      const previous=camera.clone()
      try{
        camera.position.set(...from);camera.lookAt(...to)
        camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
        render()
      }finally{camera.copy(previous);camera.updateMatrixWorld()}
    }}
}
export default {
  id:'personality-traits',requires:['resident-model','save-state'],version:1,
  // A malformed told list must not cost anyone their traits, so setup replaces it.
  accepts:()=>true,
  setup(ctx){
    const r=ctx.get<Residents>('resident-model')
    const feature=personalities(r,ctx.saved,ctx.checkpoint)
    try{
      if(failures.delete(ctx.city))throw Error('Injected start failure')
      if(links.get(ctx.city)?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
        probes.set(ctx.city,probe(ctx.city,feature,r))
        ctx.onCleanup(()=>probes.delete(ctx.city))
      }
    }catch(error){
      // Without traits the game keeps its base numbers. The stopped service
      // answers with empty sets, and the saved told list is left alone.
      console.error(id,'setup',error)
      feature.stop()
      return {service:feature.service}
    }
    return {service:feature.service,save:feature.save,update:feature.update,teardown:feature.stop}
  }
} satisfies Thing
