import type {Thing} from '../feature-modules/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {BreakageService} from './service.ts'
import {breakageLabs,lab} from './lab.ts'
export {BreakageService}

export default {
 id:'breakage-and-debris',
 requires:['physics-and-ragdoll','damage-model','save-state','performance-budget'],
 setup(ctx){
  const service=new BreakageService(ctx.get<PhysicsService>('physics-and-ragdoll'),ctx.get<DamageModel>('damage-model'))
  ctx.onCleanup(()=>service.dispose())
  if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=lab(ctx)
   breakageLabs.set(ctx.physics,qa)
   ctx.onCleanup(()=>breakageLabs.delete(ctx.physics))
  }
  return {service,update:()=>service.present()}
 }
} satisfies Thing
