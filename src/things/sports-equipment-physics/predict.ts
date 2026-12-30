import {PhysicsService,type Definition,type State,type Handle,type Hit,type Part} from '../physics-and-ragdoll/service.ts'
import {freeze,dt} from '../physics-and-ragdoll/body.ts'
import {rotation,vec} from '../physics-and-ragdoll/shapes.ts'
import {flight,couple,type Conditions} from './forces.ts'
import type {Profile} from './profiles.ts'

function local(b:State,part:Part){
  const q=rotation(b.orientation)
  return {position:vec(part.offset).sub(vec(b.center)).applyQuaternion(q).add(vec(b.position)).toArray(),
    orientation:q.multiply(rotation(part.orientation)).toArray()}
}
// Run the same integrator, with no writes, callbacks or reservations on the
// live solver. Query current faces only. Stop at the first swept patch.
export function predict(live:PhysicsService,h:Handle,b:State,d:Definition,p:Profile,seconds:number,air:(s:State)=>Conditions){
  const samples=[b]
  const steps=Math.min(360,Math.floor(seconds/dt+1e-9))
  if(!(steps>0)||b.mode!=='awake')return freeze(samples)
  const copy=new PhysicsService()
  try{
    const r=copy.registerBody({...d,...b,parts:d.parts.map(part=>({...part,material:'hard'})),material:'hard',writePose:undefined})
    if(!r.ok)return null
    for(let i=0;i<steps;i++){
      const from=samples[i],a=flight(p,from,air(from))
      if(a.force.lengthSq())copy.forceAt(r.handle,a.point.toArray(),a.force.toArray())
      couple(copy,r.handle,from,a.change,p.radius)
      copy.advance(dt)
      const next=copy.read(r.handle)!
      let first:Hit|undefined
      for(const part of d.parts){
        const hit=live.sweep(part.shape,local(from,part),local(next,part),{ignore:[h]})[0]
        if(hit&&(!first||hit.fraction<first.fraction))first=hit
      }
      const pose={...next,...h}
      if(first){
        const t=first.fraction
        samples.push({...pose,position:vec(from.position).lerp(vec(next.position),t).toArray(),
          orientation:rotation(from.orientation).slerp(rotation(next.orientation),t).toArray()})
        break
      }
      samples.push(pose)
    }
    return freeze(samples)
  }finally{copy.dispose()}
}
