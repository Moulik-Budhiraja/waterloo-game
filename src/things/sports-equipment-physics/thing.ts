import type {Thing} from '../feature-modules/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {SportsEquipment} from './service.ts'
import {lab} from './lab.ts'
export {SportsEquipment}
export default {
  id:'sports-equipment-physics',requires:['physics-and-ragdoll','character-animation'],
  setup(ctx){
    const physics=ctx.get<PhysicsService>('physics-and-ragdoll')
    if(!physics||ctx.get('character-animation')!==ctx.avatar.bindings)throw Error('Sports dependencies unavailable')
    const service=new SportsEquipment(physics,b=>{
      const {windX,windZ}=ctx.clock.current()
      return {wind:[windX,0,windZ],closed:!!physics.location(b)?.room}
    })
    ctx.onCleanup(()=>service.dispose())
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))lab(ctx)
    return {service}
  }
} satisfies Thing
