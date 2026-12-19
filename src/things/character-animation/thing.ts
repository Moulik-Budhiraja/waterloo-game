import type {Thing} from '../feature-modules/index.ts'
import type {Person} from '../../people.ts'
import {court} from './court.ts'
import {sampleBody} from './rig.ts'
import {resetLayers} from './layers.ts'
export {requestPhysics,acceptPhysics,supplyPhysics,returnBody,recover,shutdownPhysics} from './transfer.ts'

export const courts=new WeakMap<Person,ReturnType<typeof court>>()
const generations=new WeakMap<Person,number>()
export default {
  id:'character-animation',
  async setup(ctx){
    const actor=ctx.avatar
    const generation=(generations.get(actor)??0)+1
    generations.set(actor,generation)
    try{
      actor.body=await actor.bindings.bindBody('student',generation,actor.model,37,ctx.signal)
    }catch(error){
      if(!ctx.signal.aborted)console.warn('Legacy student pose',error)
      return {}
    }
    ctx.onCleanup(()=>{
      courts.get(actor)?.dispose()
      courts.delete(actor)
      actor.feet.reset()
      if(actor.body)actor.bindings.releaseBody(actor.body)
      actor.body=undefined
    })
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      courts.set(actor,court(actor,ctx.physics,ctx.city))
    return {service:actor.bindings}
  }
} satisfies Thing

// Gameplay owners finish their writes before contacts are published.
export function finishPose(actor:Person,time:number){
  const body=actor.body
  if(!body||body.released)return
  if(body.controlled){body.restore?.();return}
  sampleBody(body,time)
  for(const event of actor.feet.events)for(const listener of body.listeners)listener(event)
  actor.feet.events.length=0
}

export function resetTravel(actor:Person){
  const h=actor.body
  if(!h||h.released)return
  h.dropPhysics?.()
  resetLayers(h)
  h.history.length=0
  actor.feet.reset()
  actor.group.rotation.set(0,0,0)
  actor.footShade.visible=actor.model.visible
}
