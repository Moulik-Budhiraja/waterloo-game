import type {Thing} from '../feature-modules/index.ts'
import type {Bindings} from '../character-animation/rig.ts'
import {PhysicsService} from './service.ts'
import {liveWorld} from './world.ts'
import {bodyLab} from './lab.ts'
export {PhysicsService}
export type * from './service.ts'

export default {
  id:'physics-and-ragdoll',
  requires:['character-animation'],
  setup(ctx){
    const bindings=ctx.get<Bindings>('character-animation')
    if(bindings!==ctx.avatar.bindings)throw Error('Unavailable actor bindings')
    const create=()=>new PhysicsService(liveWorld(ctx))
    const service=create()
    ctx.physics.bodies=service
    ctx.onCleanup(()=>{
      if(ctx.physics.bodies===service)ctx.physics.bodies=undefined
      service.dispose()
    })
    const lab=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
      ?bodyLab(ctx,create):undefined
    return {
      get service(){return lab?.active?lab.service:service},
      update({dt}){if(lab?.active)lab.step(dt);else service.advance(dt)}
    }
  }
} satisfies Thing
