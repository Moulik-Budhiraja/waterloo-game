import type {Thing} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {furniture} from './index.ts'

export default {
  id:'furniture-asset-contract',requires:['inventory-and-ownership','damage-model'],
  setup(ctx){
    if(!ctx.get<Inventory>('inventory-and-ownership')||!ctx.get<DamageModel>('damage-model'))throw Error('Missing furniture owners')
    const service=furniture(ctx.signal)
    ctx.onCleanup(service.clear)
    return {service}
  }
} satisfies Thing
