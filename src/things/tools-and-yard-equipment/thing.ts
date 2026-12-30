import {accepts,equipment} from './live.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {catalogue,plan,prepare,store} from './index.ts'
import {preview} from './preview.ts'

export default {
  id:'tools-and-yard-equipment',requires:['furniture-asset-contract','inventory-and-ownership','interaction-arbitration','player-activity-state'],
  version:1,scope:'world',accepts,
  setup(ctx){
    const furniture=ctx.get<Furniture>('furniture-asset-contract'),inventory=ctx.get<Inventory>('inventory-and-ownership')
    if(!inventory||!furniture)throw Error('Missing storage owners')
    if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const host=window as Window&{equipmentQA?:ReturnType<typeof preview>}
      const qa=host.equipmentQA=preview(ctx)
      ctx.onCleanup(()=>{qa.dispose();delete host.equipmentQA})
    }
    const live=equipment(ctx,inventory)
    return {service:{catalogue,plan,prepare,store,...live.service},update:frame=>live.update(frame.dt),save:live.save}
  }
} satisfies Thing
