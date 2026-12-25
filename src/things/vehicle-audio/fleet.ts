import type {VehicleService} from '../vehicle-framework/index.ts'
import type {VehicleCatalogue} from '../vehicle-catalogue/index.ts'
import {parking,idOf} from '../vehicle-framework/parking.ts'
import {handling} from '../../road-contact.ts'
import type {Drive,Sample} from './model.ts'

// A catalogue describes installed hardware. Hybrid mode is a controller
// decision, even when only one of the two drives is currently running.
export function equipment(body:string,fuel:string,rare=false,mode?:Pick<Drive,'electric'|'profile'>){
  const heavy=['bus','coach','grt','truck'].includes(body),cycle=body==='motorcycle'
  const hybrid=['hybrid','plug-in','h','p'].includes(fuel)
  const electric=hybrid?!!mode?.electric:['electric','b'].includes(fuel)
  const petrol=['petrol','g'].includes(fuel)
  const profile:Drive['profile']=hybrid?mode?.profile:['diesel','d'].includes(fuel)?'diesel':
    !petrol?undefined:body==='truck'||body==='sport'&&rare?'v8':
    ['utility','pickup','minivan'].includes(body)?'v6':'four'
  const horn:Sample['horn']=cycle||body==='trailer'?undefined:heavy?'heavy':
    ['pickup','van','minivan'].includes(body)?'van':['compact','hatch'].includes(body)?'compact':'passenger'
  return {profile,electric,turbo:profile==='four'&&body==='sport',warning:electric&&!heavy&&!cycle,horn,inferred:true}
}

// Only fill an absent channel. Do not roll a replacement for a missing
// model or change a controller's explicit equipment or active hybrid mode.
export function installed(catalogue:VehicleCatalogue,s:Sample){
  if(!s.model)return s
  const {id,revision,release}=s.model
  const row=catalogue.model(id,revision,release)
  if(!row)return s
  const host=catalogue.binding(s.model)?.host
  const body=host??(['pickup','truck','van','motorcycle'].includes(row.class)?row.class:row.body)
  if(['ion','bicycle','assisted','mower','boat'].includes(body))return s
  const fit=equipment(body,row.fuel,row.tag==='rare',s)
  return {...fit,...s}
}

export function audit(fleet:VehicleService,catalogue:VehicleCatalogue){
  const ids=new Set<string>(),sources:Record<string,number>={},profiles:Record<string,number>={}
  const missing:string[]=[]
  function count(id:string,source:string){
    if(ids.has(id))throw Error('Duplicate '+id)
    ids.add(id);sources[source]=(sources[source]??0)+1
  }
  for(const p of parking){
    const id=idOf(p),model=catalogue.forLegacy('parked',p.record)
    count(id,'parked')
    if(!fleet.source(id)||!model||!catalogue.binding(model))missing.push(id)
    const tune=handling({...p,parking:p.alias?{key:p.alias,half:1,len:2,top:1,walls:[]}:undefined})
    const q=equipment(p.model,tune.electric?'electric':model?.fuel??'petrol',tune.rare)
    const key=q.electric?'EV':q.turbo?'turbo4':q.profile??'unknown'
    profiles[key]=(profiles[key]??0)+1
  }
  for(const [id,r] of fleet.inventory()){
    count(id,r.controller==='remote'?'remote':r.provider)
    if(!fleet.layout(r.model)||r.driver?.startsWith('driver/')&&fleet.identify(r.driver)!==id)missing.push(id)
  }
  return {sources,profiles,missing}
}
