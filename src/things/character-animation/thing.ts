import type {Thing} from '../feature-modules/index.ts'
import {humans,type Person} from '../../people.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Object3D} from 'three'
import {court} from './court.ts'
import {sampleBody} from './rig.ts'
import {resetLayers} from './layers.ts'
export {requestPhysics,acceptPhysics,supplyPhysics,returnBody,recover,shutdownPhysics} from './transfer.ts'

export const courts=new WeakMap<Person,ReturnType<typeof court>>()
const generations=new WeakMap<Person,number>()
export default {
  id:'character-animation',requires:['resident-model'],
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
    const residents=ctx.get<Residents>('resident-model')
    const held=new Set<Person>()
    populations.set(actor,{held,scene:ctx.scene,residents})
    ctx.onCleanup(()=>{
      populations.delete(actor)
      for(const person of held)person.releaseRig()
      held.clear()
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

export const populations=new WeakMap<Person,{held:Set<Person>,scene:Object3D,residents:Residents}>()
export function finishResidents(avatar:Person,time:number){
  const world=populations.get(avatar)
  if(!world)return
  const {held,scene,residents}=world
  for(const ref of humans){
    const actor=ref.deref()
    if(!actor){humans.delete(ref);continue}
    if(actor===avatar||!actor.role)continue
    let node:Object3D|null=actor.group
    while(node&&node!==scene&&node.visible)node=node.parent
    if(node!==scene){
      if(held.delete(actor))actor.releaseRig()
      continue
    }
    const id=residents.forBody(actor)
    if(id){
      if(actor.body?.id!==JSON.stringify(['resident',id])){
        const seed=residents.get(id)?.appearance.seed
        actor.canonical(id,typeof seed==='number'?seed:undefined)
      }
    }
    if(!actor.body)actor.ensureRig()
    held.add(actor)
    finishPose(actor,time)
  }
}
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
  const world=populations.get(actor)
  if(world){
    for(const person of world.held)person.releaseRig()
    world.held.clear()
  }
  const h=actor.body
  if(!h||h.released)return
  h.dropPhysics?.()
  resetLayers(h)
  h.history.length=0
  actor.feet.reset()
  actor.group.rotation.set(0,0,0)
  actor.footShade.visible=actor.model.visible
}
