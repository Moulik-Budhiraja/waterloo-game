import {accepts} from './session.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {SportsEquipment} from './service.ts'
import {lab} from './lab.ts'
export {SportsEquipment}
export default {
  id:'sports-equipment-physics',requires:['physics-and-ragdoll','character-animation'],
  version:1,scope:'world',accepts,
  setup(ctx){
    const physics=ctx.get<PhysicsService>('physics-and-ragdoll')
    if(!physics||ctx.get('character-animation')!==ctx.avatar.bindings)throw Error('Sports dependencies unavailable')
    const service=new SportsEquipment(physics,b=>{
      const {windX,windZ}=ctx.clock.current()
      // Physics tracks room transitions for the throws owner only. Use
      // the same live storey bounds here, including detached predictions.
      const [x,y,z]=b.position
      for(const stack of ctx.rooms.live.values())for(const room of stack.layers??[stack]){
        if(y>=room.y-.005&&y<room.y+room.h&&room.inside(...room.toRoom([x,z])))
          return {closed:true}
      }
      return {wind:[windX,0,windZ]}
    },accepts(ctx.saved)?ctx.saved:undefined,ctx.checkpoint)
    ctx.onCleanup(()=>service.dispose())
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))lab(ctx)
    return {service,save:()=>service.save()}
  }
} satisfies Thing
