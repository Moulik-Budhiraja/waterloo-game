import type {Thing} from '../feature-modules/index.ts'
import type {Crowd} from '../../crowd.ts'
import {WalkGroups} from './index.ts'
import {controls} from './qa.ts'

export const groupQA=new WeakMap<Crowd,ReturnType<typeof controls>>()
export default {
  id:'group-walking-and-formations',requires:['navigation','resident-model','voice-pipeline','game-clock','localized-text-system','ground-material-behaviour'],
  setup(ctx){
    const service=new WalkGroups(ctx,ctx.get('navigation'),ctx.get('resident-model'),ctx.get('voice-pipeline'),ctx.get('ground-material-behaviour'))
    ctx.onCleanup(()=>service.dispose())
    if(['127.0.0.1','localhost','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=controls(service)
      groupQA.set(ctx.people,qa)
      ctx.onCleanup(()=>{qa.dispose();groupQA.delete(ctx.people)})
    }
    return {service,update(frame){service.update(frame.dt,frame.elapsed)}}
  }
} satisfies Thing
