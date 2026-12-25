import type {Thing} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {connect} from './benches.ts'
import {court} from './court.ts'

export const smartCourts=new WeakMap<object,ReturnType<typeof court>>()
export default {
  id:'smart-object-actions',requires:['resident-model','character-animation'],
  setup(ctx){
    const live=connect(ctx,ctx.get<Residents>('resident-model'))
    ctx.onCleanup(live.dispose)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=court(ctx)
      smartCourts.set(ctx.city,qa)
      ctx.onCleanup(()=>{qa.stop();smartCourts.delete(ctx.city)})
    }
    let ms=0
    return {service:live.service,update(frame){
      if(frame.dt>0)live.service.dispatch(frame.tick,ms+=frame.dt*1000)
    }}
  }
} satisfies Thing
