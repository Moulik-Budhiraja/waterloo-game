import type {runtime,Intent,Evidence} from '../furniture-asset-contract/runtime.ts'
import type {Body,Side} from '../character-animation/rig.ts'
import {valid} from './fit.ts'

export type Reservation={release:()=>void,contact?:()=>boolean}
export type Owner={
  available:()=>boolean
  acquire:(token:string)=>Reservation|undefined
}
export function furniture(api:ReturnType<typeof runtime>,request:()=>Intent,evidence:()=>Evidence):Owner{
  return {
    available:()=>api.preview(request(),evidence()).reason==='ready',
    acquire(){
      const intent=request(),token=api.reserve(intent,evidence()).token
      if(!token)return
      return {release:()=>api.release(token,'withdrawal'),
        contact:()=>api.contact(token,{...evidence(),actor:intent.actor,target:intent.target,confirmed:true}).ok}
    }
  }
}
type Slots={free:(key:string,ids:string[])=>boolean,occupy:(key:string,ids:string[],actor:string,token:string)=>(()=>void)|undefined}
export function placement(api:Slots,key:string,ids:string[],actor='player'):Owner{
  return {available:()=>api.free(key,ids),acquire(token){
    const release=api.occupy(key,ids,actor,token)
    if(release)return {release}
  }}
}

// Called only after both actors publish their pose for this step. The
// transaction, ownership and consent remain with the transfer owner.
export function paired(body:Body,side:Side,time:number,revision:number){
  if(body.released||body.controlled||body.history.at(-1)?.time!==time)return false
  return {body,side,time,revision}
}
type Half=ReturnType<typeof paired>
export function pairReady(a:Half,b:Half,confirm:(body:Body,side:Side)=>{position:number,angle:number,gap:number,revision:number,clear:boolean,inside:boolean}|undefined){
  if(!a||!b||a.body===b.body||a.time!==b.time)return false
  return [a,b].every(h=>{
    if(!paired(h.body,h.side,h.time,h.revision))return false
    const fit=confirm(h.body,h.side)
    return !!fit&&fit.revision===h.revision&&fit.clear&&fit.inside&&valid(fit.position,fit.angle,fit.gap)
  })
}
