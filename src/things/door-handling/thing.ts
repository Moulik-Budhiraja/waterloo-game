import type {Thing,Context} from '../feature-modules/index.ts'
import {DoorWorld,accepts} from './world.ts'
import {loadStrap} from './desk.ts'
import {fixture} from './qa.ts'

export type DoorHandling=Pick<DoorWorld,'bind'|'read'|'aperture'|'request'|'subscribe'|'audit'|'breakage'|'access'|'authorize'|'route'>
export const doorWorlds=new WeakMap<Context['physics'],DoorWorld&{qa?:ReturnType<typeof fixture>}>()
export default {
  id:'door-handling',requires:['interaction-arbitration','player-activity-state','character-animation','physics-and-ragdoll','inventory-and-ownership','navigation','perception'],
  version:1,scope:'world',accepts,
  async setup(ctx){
    const world=new DoorWorld(ctx)
    doorWorlds.set(ctx.physics,world)
    ctx.onCleanup(()=>{world.dispose();doorWorlds.delete(ctx.physics)})
    const strap=await loadStrap()
    if(ctx.signal.aborted){strap.geometry.dispose();strap.material.dispose();return {}}
    world.strap=strap
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      Object.assign(world,{qa:fixture(world)})
    return {service:world,update:()=>world.update(),save:()=>world.save()}
  }
} satisfies Thing
