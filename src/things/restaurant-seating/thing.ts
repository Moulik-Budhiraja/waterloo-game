import type {Thing} from '../feature-modules/index.ts'
import type {Furniture,Filter} from '../furniture-asset-contract/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import {register,layout} from './catalogue.ts'
import {plan,attach,contactsFit,type Binding} from './placement.ts'
import {fitSurvey} from './survey.ts'
import {inspection} from './inspection.ts'

export default {id:'restaurant-seating',scope:'world',requires:['furniture-asset-contract','furniture-interactions'],
  setup(ctx){
    const api=ctx.get<Furniture>('furniture-asset-contract')
    const interactions=ctx.get<ReturnType<typeof setup>>('furniture-interactions')
    let entries:ReturnType<typeof register>|undefined
    function definitions(){ctx.signal.throwIfAborted();return entries??=register(api)}
    const service={
      catalogue(filter:Filter={}){definitions();return api.catalogue({...filter,family:ctx.id})},
      layout,fitSurvey,contactsFit,plan:plan.bind(null,api),
      attach:(bindings:Binding[],signal:AbortSignal)=>attach(api,bindings,AbortSignal.any([ctx.signal,signal])),
      read:api.read,places:api.points,on:api.subscribe,
      stats:()=>({definitions:entries?.size??0,adopted:0})
    }
    if(typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=inspection(ctx,definitions,interactions)
      Object.assign(window,{seatCase:qa})
      ctx.onCleanup(()=>{qa.dispose();Reflect.deleteProperty(window,'seatCase')})
    }
    return {service}
  }
} satisfies Thing
