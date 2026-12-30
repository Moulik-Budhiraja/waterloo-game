import type {Context,Thing} from '../feature-modules/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import {createMaterials,type Batch} from './index.ts'
import {definitions,revision} from './rows.ts'

// A bad catalogue leaves the service unavailable. It never stops the game from starting.
export function start(ctx:Pick<Context,'signal'>,load:()=>Batch|Promise<Batch>=()=>({revision,rows:definitions()})){
  const materials=createMaterials(ctx.signal)
  void materials.attach(load)
  return materials
}
export default {
  id:'crafting-materials',requires:['crafting-system'],
  setup(ctx){
    const {service,connect}=start(ctx)
    ctx.onCleanup(connect(ctx.get<Crafting>('crafting-system')))
    return {service}
  }
} satisfies Thing
