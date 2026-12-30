import type {Thing} from '../feature-modules/index.ts'
import type {Walker} from '../../physics.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {PlayerController} from './controller.ts'
import {fixture} from './qa.ts'

export {PlayerController}
export const controllers=new WeakMap<Walker,PlayerController>()
export const controllerTests=new WeakMap<Walker,ReturnType<typeof fixture>>()

export default {
  id:'player-controller',
  requires:['player-activity-state','physics-and-ragdoll','ground-surfaces','character-animation'],
  setup(ctx){
    const {player,controls,avatar,ground}=ctx
    const physics=ctx.get<PhysicsService>('physics-and-ragdoll')
    if(ctx.get('character-animation')!==avatar.bindings||!avatar.body||
      ctx.get('player-activity-state')!==controls.activity||ctx.get('ground-surfaces')!==ground.surfaces)
      throw Error('Unavailable player movement services')
    const service=new PlayerController(player,ctx.physics,physics,()=>controls.binding?.sample(),avatar,
      ()=>!ctx.signal.aborted&&!!controls.activity?.can('move',{owner:'walker'}).allowed)
    ctx.onCleanup(()=>{
      service.dispose()
      if(controllers.get(player)===service){controllers.delete(player);controllerTests.delete(player)}
    })
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      controllerTests.set(player,fixture(ctx,service,draw=>{
        if(controllers.get(player)!==service)throw Error('Stale capture')
        controllers.delete(player)
        try{draw()}finally{if(!ctx.signal.aborted)controllers.set(player,service)}
      }))
    controllers.set(player,service)
    return {service}
  }
} satisfies Thing
