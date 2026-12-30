import {trips} from './trips.ts'
import {accepts} from './save.ts'
import type {SaveState} from '../save-state/service.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Crowd} from '../../crowd.ts'
import {WalkGroups} from './index.ts'
import {controls} from './qa.ts'

export const groupQA=new WeakMap<Crowd,ReturnType<typeof controls>>()
export default {
  id:'group-walking-and-formations',version:1,scope:'world',accepts,
  requires:['world-streaming','save-state','uw-course-timetable','navigation','resident-model','voice-pipeline','game-clock','localized-text-system','ground-material-behaviour'],
  setup(ctx){
    const service=new WalkGroups(ctx,ctx.get('navigation'),ctx.get('resident-model'),ctx.get('voice-pipeline'),ctx.get('ground-material-behaviour'))
    ctx.onCleanup(()=>service.dispose())
    service.world=service.people.socialSource().origin
    if(ctx.saved!==undefined)service.install(ctx.saved)
    const store=ctx.get<SaveState>('save-state')
    ctx.onCleanup(store.watch(ctx.id,s=>{
      if(s.status!=='durable')console.warn(ctx.id,'undurable',s.status)
    }))
    const stream=ctx.get<WorldStreaming>('world-streaming')
    ctx.onCleanup(stream.on('ready',()=>{
      const keys=stream.current()?.keys
      for(const p of service.active.values())if(!p.pinned&&p.members.some(w=>!keys?.includes(stream.key(w.g.x,w.g.z))))service.stream(p.id)
    }))
    const dispatch=trips(service,ctx.get('game-clock'),ctx.get('uw-course-timetable'))
    ctx.onCleanup(()=>dispatch.stop())
    if(['127.0.0.1','localhost','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=controls(service)
      groupQA.set(ctx.people,qa)
      ctx.onCleanup(()=>{qa.dispose();groupQA.delete(ctx.people)})
    }
    return {service,save:()=>service.save(),update(frame){dispatch.update(frame.dt);service.update(frame.dt,frame.elapsed)}}
  }
} satisfies Thing
