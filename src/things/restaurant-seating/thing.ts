import {freeze} from '../inventory-and-ownership/graph.ts'
import {handling} from './handling.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Furniture,Filter} from '../furniture-asset-contract/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import {register,layout} from './catalogue.ts'
import {plan,attach,contactsFit,type Binding} from './placement.ts'
import {serviceBook,accepts,type Saved} from './service.ts'
import {fitSurvey,stations} from './survey.ts'
import {pairTrial} from './trial.ts'
import {inspection} from './inspection.ts'

export default {id:'restaurant-seating',scope:'world',version:1,accepts,requires:['furniture-asset-contract','furniture-interactions','inventory-and-ownership'],
  setup(ctx){
    const api=ctx.get<Furniture>('furniture-asset-contract')
    const interactions=ctx.get<ReturnType<typeof setup>>('furniture-interactions')
    let entries:ReturnType<typeof register>|undefined
    function definitions(){ctx.signal.throwIfAborted();return entries??=register(api)}
    const {save,...operations}=serviceBook(ctx.saved as Saved|undefined,ctx.checkpoint,ctx.signal)
    // Join surveyed places to the active room's own points. Never bind a
    // second chair or create inventory for an existing patron's dishes.
    function dining(){
      const r=ctx.rooms.active
      if(!r||r.level!==1||![39606059,39606026].includes(r.l.b.id))return []
      const points=[...new Set([...r.activity.points.cells.values()].flat())].filter(q=>q.seat!==undefined)
      return freeze(fitSurvey(r.l.b.id,stations(points,r)).map(group=>({...group,places:group.places.map(p=>{
        const [x,z]=r.world(p.x,p.z)
        const q=points.find(t=>Math.hypot(t.x-x,t.z-z)<.001)
        const state=q&&interactions.read(q)
        return {...p,occupied:p.occupied||!!(state&&'occupants' in state&&state.occupants.length),
          available:!!q&&interactions.offers(q),surface:operations.surface(p.key)}
      })})))
    }
    const service={...operations,dining,...handling(api,ctx.get('inventory-and-ownership')),
      catalogue(filter:Filter={}){definitions();return api.catalogue({...filter,family:ctx.id})},
      layout,fitSurvey,contactsFit,plan:plan.bind(null,api),
      attach:(bindings:Binding[],signal:AbortSignal)=>attach(api,bindings,AbortSignal.any([ctx.signal,signal])),
      read:api.read,places:api.points,on:api.subscribe,
      stats:()=>({definitions:entries?.size??0,adopted:dining().length})
    }
    if(typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=inspection(ctx,definitions,interactions)
      Object.assign(window,{seatCase:{...qa,dining,pairTrial:pairTrial.bind(null,ctx,interactions)}})
      ctx.onCleanup(()=>{qa.dispose();Reflect.deleteProperty(window,'seatCase')})
    }
    return {service,save}
  }
} satisfies Thing
