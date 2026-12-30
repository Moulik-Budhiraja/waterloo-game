import type {Thing} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {furniture} from './index.ts'

export default {
  id:'furniture-asset-contract',requires:['inventory-and-ownership','damage-model'],
  setup(ctx){
    const inventory=ctx.get<Inventory>('inventory-and-ownership'),damage=ctx.get<DamageModel>('damage-model')
    if(!inventory||!damage)throw Error('Missing furniture owners')
    const service=furniture(ctx.signal,{inventory,damage})
    if(typeof window!=='undefined'){
      const hide=()=>service.pause(true),show=()=>service.pause(false)
      window.addEventListener('pagehide',hide)
      window.addEventListener('pageshow',show)
      ctx.onCleanup(()=>{
        window.removeEventListener('pagehide',hide)
        window.removeEventListener('pageshow',show)
      })
    }
    ctx.onCleanup(service.clear)
    return {service}
  }
} satisfies Thing
