import type {Thing} from '../feature-modules/index.ts'
import {ExteriorDoors} from './index.ts'
import {accepts} from './mechanism.ts'
import {fixture} from './qa.ts'

export default {
  id:'exterior-door-family',version:1,scope:'world',accepts,
  requires:['damage-model','door-handling','interaction-arbitration','player-activity-state','physics-and-ragdoll',
    'level-of-detail','navigation','material-library','inventory-and-ownership','perception','player-controller','asset-pipeline'],
  setup(ctx){
    const service=new ExteriorDoors(ctx)
    ctx.onCleanup(()=>service.dispose())
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa'))
      ctx.onCleanup(fixture(ctx,service))
    return {service,save:()=>service.save(),update:frame=>service.update(frame.dt)}
  }
} satisfies Thing
