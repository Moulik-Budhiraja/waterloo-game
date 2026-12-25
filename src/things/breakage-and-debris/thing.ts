import type {Thing} from '../feature-modules/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {BreakageService} from './service.ts'
import {breakageLabs,lab} from './lab.ts'
import {accepts,type Saved} from './aftermath.ts'
import type {SaveState} from '../save-state/service.ts'
export {BreakageService}

export default {
 id:'breakage-and-debris',
 requires:['physics-and-ragdoll','damage-model','save-state','performance-budget'],
 version:1,scope:'world',accepts,
 setup(ctx){
  const store=ctx.get<SaveState>('save-state')
  const service=new BreakageService(ctx.get<PhysicsService>('physics-and-ragdoll'),ctx.get<DamageModel>('damage-model'),ctx.saved as Saved|undefined,ctx.checkpoint)
  service.storage=store.snapshot(ctx.id).status
  service.damageStorage=store.snapshot('damage-model').status
  ctx.onCleanup(store.watch(ctx.id,e=>{service.storage=e.status}))
  ctx.onCleanup(store.watch('damage-model',e=>{service.damageStorage=e.status}))
  ctx.onCleanup(()=>service.dispose())
  if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
   const qa=lab(ctx)
   breakageLabs.set(ctx.physics,qa)
   ctx.onCleanup(()=>breakageLabs.delete(ctx.physics))
  }
  return {service,save:()=>service.save(),update:()=>service.present()}
 }
} satisfies Thing
