import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {accepts,electronics} from './index.ts'
import {controller} from './control.ts'
import {fixture} from './qa.ts'

export default {id:'home-electronics',scope:'world',version:1,accepts,
  requires:['inventory-and-ownership','furniture-asset-contract','furniture-interactions','player-activity-state','interaction-arbitration','damage-model'],
  setup(ctx){
    const api=ctx.get<Furniture>('furniture-asset-contract'),inventory=ctx.get<Inventory>('inventory-and-ownership')
    const seats=ctx.get<ReturnType<typeof setup>>('furniture-interactions')
    const service=electronics(api,inventory,ctx.saved,ctx.checkpoint)
    const controls=controller(ctx,api,ctx.get('player-activity-state'),ctx.get('interaction-arbitration'))
    ctx.onCleanup(service.dispose)
    ctx.onCleanup(controls.dispose)
    if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=fixture(ctx,seats,service,inventory,controls)
      Object.assign(window,{electronicsQA:qa})
      ctx.onCleanup(()=>{qa.dispose();Reflect.deleteProperty(window,'electronicsQA')})
    }
    let elapsed=0
    return {service:{...service,attach:controls.attach},save:service.save,update:({dt})=>{elapsed+=dt*1000;controls.step(dt);service.tick(elapsed)}}
  }
} satisfies Thing
