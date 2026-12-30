import {furniture,placement,pairReady,paired} from './handoff.ts'
import {fixture} from './qa.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Walker} from '../../physics.ts'
import {createReach} from './service.ts'
export const reaches=new WeakMap<Walker,ReturnType<typeof createReach>>()
export const labs=new WeakMap<Walker,ReturnType<typeof fixture>>()
export default {
  id:'reach-and-press',requires:['interaction-arbitration','character-animation','player-activity-state','player-controller','inventory-and-ownership'],
  setup(ctx){
    const service=createReach(ctx)
    reaches.set(ctx.player,service)
    const primary=()=>{
      const action=service.read()
      if(action)service.cancel(action.token,'primary')
    }
    ctx.controls.beforePrimary=primary
    ctx.onCleanup(()=>{if(ctx.controls.beforePrimary===primary)ctx.controls.beforePrimary=undefined})
    ctx.onCleanup(()=>{labs.delete(ctx.player);service.stop();reaches.delete(ctx.player)})
    if(ctx.controls.capture)labs.set(ctx.player,fixture(ctx,service))
    const {registerPart,preview,begin,cancel,read,subscribe}=service
    return {service:{furniture,placement,paired,pairReady,registerPart,preview,begin,cancel,read,subscribe}}
  }
} satisfies Thing
