import type {Definition,Furniture,Placement,Pose,Providers,Room} from '../furniture-asset-contract/index.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {layout,type Model} from './catalogue.ts'

export function plan(api:Furniture,definition:Definition,pose:Pose,room:Room){
  const fit=api.fit(definition,pose,room)
  const {asset,data}=definition
  const points=fit.sockets
  const places=data.slots.length?layout(asset.model as Model).map((place,i)=>{
    const slot=data.slots[i]
    const support=points.find(p=>p.id===slot.bounds)
    return {...place,support,grams:slot.grams}
  }):[]
  return freeze({key:definition.key,revision:data.revision,fit,places,
    limit:places.length?places.reduce((g,p)=>g+p.grams,2000):0})
}

// A room adapter supplies actual placement, floor, route and damage providers.
// Drop the complete generation on a partial failure, in reverse bind order.
export type Binding={definition:Definition,placement:Placement,pose:Pose,room:Room,providers:Providers}
export function attach(api:Furniture,bindings:readonly Binding[],signal:AbortSignal){
  const handles:ReturnType<Furniture['bind']>[]=[]
  let released=false
  function dispose(){
    if(released)return
    while(handles.length){handles.at(-1)!.release();handles.pop()}
    signal.removeEventListener('abort',dispose)
    released=true
  }
  try{
    signal.throwIfAborted()
    for(const b of bindings){
      const proposal=plan(api,b.definition,b.pose,b.room)
      if(!proposal.fit.ok)throw Error(proposal.fit.reasons.join(','))
    }
    for(const b of bindings){
      handles.push(api.bind(b.definition,b.placement,b.providers))
      signal.throwIfAborted()
    }
    signal.addEventListener('abort',dispose,{once:true})
    return {ids:handles.map(h=>h.id),dispose}
  }catch(error){dispose();throw error}
}

// Heights are measured at loaded contacts. A survey point by itself never
// supplies clearance to walk through a backrest or to load a missing pad.
export type Contact={target:number,actual:number,angle:number}
export function contactsFit(patches:readonly Contact[]){
  return patches.length===6&&patches.every(({target,actual,angle})=>
    Math.abs(target-actual)<=.005000001&&actual-target<=.002000001&&Math.abs(angle)<=.05236)
}

// A loader retains ownership of an unfinished delivery. Superseded deliveries
// may return their own resources but must never release the replacement.
export function placementLoader(api:Furniture,lifetime:AbortSignal){
  let current:AbortController|undefined
  const stop=()=>{current?.abort();current=undefined}
  async function start(load:(signal:AbortSignal)=>Promise<{bindings:Binding[],release:()=>void}>){
    stop()
    const controller=current=new AbortController()
    const signal=AbortSignal.any([lifetime,controller.signal])
    signal.throwIfAborted()
    const delivery=await load(signal)
    try{
      signal.throwIfAborted()
      const binding=attach(api,delivery.bindings,signal)
      signal.addEventListener('abort',delivery.release,{once:true})
      return {ids:binding.ids,dispose:()=>controller.abort()}
    }catch(error){delivery.release();throw error}
  }
  return {start,stop}
}
