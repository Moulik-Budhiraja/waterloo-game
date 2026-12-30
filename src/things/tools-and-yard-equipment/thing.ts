import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {catalogue,plan,prepare,store} from './index.ts'
import {preview} from './preview.ts'
import {accepts,runtime} from './runtime.ts'

export default {
  id:'tools-and-yard-equipment',requires:['furniture-asset-contract','inventory-and-ownership','interaction-arbitration','held-props-and-grips'],
  scope:'world',version:1,accepts,
  setup(ctx){
    const furniture=ctx.get<Furniture>('furniture-asset-contract'),inventory=ctx.get<Inventory>('inventory-and-ownership')
    if(!inventory||!furniture)throw Error('Missing storage owners')
    if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const host=window as Window&{equipmentQA?:ReturnType<typeof preview>}
      const qa=host.equipmentQA=preview(ctx)
      ctx.onCleanup(()=>{qa.dispose();delete host.equipmentQA})
    }
    const host=runtime(ctx,inventory)
    return {service:{catalogue,plan,prepare,store,...host.service},update:({dt})=>host.update(dt),save:host.save}
  }
} satisfies Thing
