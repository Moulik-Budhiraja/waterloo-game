import type {Thing} from '../feature-modules/index.ts'
import type {Bindings} from '../character-animation/rig.ts'
import {PhysicsService} from './service.ts'
import {liveWorld} from './world.ts'
import {bodyLab} from './lab.ts'
import {Throws} from './throws.ts'
import {accepts,type Saved} from './product.ts'
export {PhysicsService}
export type * from './service.ts'

export default {
  id:'physics-and-ragdoll',
  requires:['character-animation','inventory-and-ownership','food-and-drink-items'],
  version:1,scope:'world',accepts,
  setup(ctx){
    const bindings=ctx.get<Bindings>('character-animation')
    if(bindings!==ctx.avatar.bindings)throw Error('Unavailable actor bindings')
    const create=(saved?:Saved)=>{
      const service=new PhysicsService(liveWorld(ctx))
      service.connectCars(ctx,saved?.cars)
      service.connectRigs(ctx)
      service.throws=new Throws(ctx,service,saved)
      return service
    }
    const service=create(accepts(ctx.saved)?ctx.saved:{serial:0,objects:[]})
    ctx.physics.bodies=service
    ctx.onCleanup(()=>{
      if(ctx.physics.bodies===service)ctx.physics.bodies=undefined
      service.dispose()
    })
    const lab=['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
      ?bodyLab(ctx,create):undefined
    return {
      get service(){return lab?.active?lab.service:service},
      save(){
        const solver=lab?.active?lab.service:service
        return {...solver.throws!.save(),cars:service.cars!.save()}
      },
      update({dt}){
        const solver=lab?.active?lab.service:service
        if(lab?.active){lab.cars?.prepare(dt);lab.falls?.move(dt)}
        solver.cars!.prepare(dt)
        solver.throws!.prepare(dt)
        solver.falls!.prepare(dt)
        if(lab?.active)lab.step(dt);else service.advance(dt)
        solver.cars!.finish(dt)
        if(lab?.active){lab.cars?.finish(dt);lab.falls?.finish(dt)}
        solver.throws!.finish()
      }
    }
  }
} satisfies Thing
