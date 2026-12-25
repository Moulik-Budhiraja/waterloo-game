import type {Thing} from '../feature-modules/index.ts'
import {Pickup} from './index.ts'
import {fixture} from './qa.ts'
import {registerCapture} from '../capture-harness/thing.ts'

export const pickups=new WeakMap<object,Pickup>()
export const pickupQA=new WeakMap<object,ReturnType<typeof fixture>>()
export default {
  id:'pick-up-and-hold',requires:['interaction-arbitration','player-activity-state','inventory-and-ownership','character-animation','held-props-and-grips','perception','resident-model'],
  setup(ctx){
    const service=new Pickup(ctx)
    pickups.set(ctx.city,service)
    ctx.city.dropProp=()=>service.release()
    ctx.onCleanup(()=>{ctx.city.dropProp=undefined})
    ctx.onCleanup(()=>pickups.delete(ctx.city))
    if(typeof window!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=fixture(ctx,service)
      service.assisted=new URLSearchParams(location.search).has("assisted")
      pickupQA.set(ctx.city,qa)
      ctx.onCleanup(()=>{qa.dispose();pickupQA.delete(ctx.city)})
      if('__take' in window)ctx.onCleanup(registerCapture('pick-up-and-hold',{
        prepare:kind=>qa.stage(String(kind)),observe:()=>qa.trace(),dispose:qa.dispose
      }))
    }
    return {service}
  }
} satisfies Thing
