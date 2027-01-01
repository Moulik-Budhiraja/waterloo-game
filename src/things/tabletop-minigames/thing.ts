import type {Thing} from '../feature-modules/index.ts'
import type {Life} from '../../life.ts'
import {setup} from './live.ts'
import {fixture} from './qa.ts'

// The host draws a hand on the counter after every body has its pose.
export const tables=new WeakMap<Life,ReturnType<typeof setup>>()
export const labs=new WeakMap<Life,ReturnType<typeof fixture>>()
export default {
  id:'tabletop-minigames',
  requires:['interaction-arbitration','player-activity-state','third-person-camera','camera-collision-indoors','hud-core-readouts',
    'touch-hud-layout','furniture-interactions','character-animation','material-impact-sounds','melee-punching','localized-text-system'],
  setup(ctx){
    const live=setup(ctx),{life}=ctx.city
    tables.set(life,live)
    ctx.onCleanup(()=>{tables.delete(life)})
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      labs.set(life,fixture(ctx,live))
      ctx.onCleanup(()=>{labs.delete(life)})
    }
    return {service:live.service,update:({dt})=>live.update(dt)}
  }
} satisfies Thing
