import {Euler,Quaternion as Q,Vector3 as V} from 'three'
import {wrap,clamp} from '../../geo.ts'
import {playLayer,masks,smoothWeight} from '../character-animation/layers.ts'
import type {Visitor} from './card.ts'
import type {Reaction} from './encounters.ts'

export function gesture(p:Visitor,other:Visitor,kind:Reaction,token:string){
  const startled=kind==='flinch',nod=kind==='nod'||kind==='returning nod'
  const turn=clamp(wrap(Math.atan2(p.x-other.x,p.z-other.z)-p.heading),-.97,.97)
  const r=playLayer(p.body,{token,kind:'gesture',start:p.time,rate:1,
    mask:masks.head,
    clip:{duration:.84,sample:t=>{
      const beat=Math.sin(Math.PI*Math.min(1,t/.60))
      // When already face to face, glance briefly aside before returning
      // the gaze. A wall may have ruled out any physical retreat.
      const guarded=kind==='guarded'&&Math.abs(turn)<.20
      const head=new Q().setFromEuler(new Euler(nod?-.32*beat:0,guarded?turn+.28*beat:turn,0))
      return {Head:head}
    }},envelope:t=>smoothWeight(t/.10)*smoothWeight((.84-t)/.18)})
  if(startled&&r.accepted){
    // Keep a gaze after releasing the arm. At the end of the defensive
    // motion the walk layer is free to take it back immediately.
    playLayer(p.body,{token:token+'/guard',kind:'gesture',start:p.time,rate:1,mask:masks.L,
      clip:{duration:.6,sample:()=>({
        ArmL:new Q().setFromEuler(new Euler(.72,0,-.42)),
        ForeL:new Q().setFromAxisAngle(new V(1,0,0),1.71)})},
      envelope:t=>smoothWeight(t/.12)*smoothWeight((.60-t)/.18)})
  }
  return r.accepted
}
