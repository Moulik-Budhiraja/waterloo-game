import type {SaveState} from '../save-state/service.ts'
import {accepts} from './run.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Residents} from '../resident-model/index.ts'
import {connect} from './benches.ts'
import {court} from './court.ts'

export const smartCourts=new WeakMap<object,ReturnType<typeof court>&{syncRooms():void}>()
export default {
  id:'smart-object-actions',version:1,accepts,requires:['resident-model','character-animation','save-state'],
  setup(ctx){
    const store=ctx.get<SaveState>('save-state')
    const live=connect(ctx,ctx.get<Residents>('resident-model'),[],()=>{
      ctx.checkpoint()
      return store.snapshot(ctx.id).status==='durable'
    })
    ctx.onCleanup(live.dispose)
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      // A capture can load a new room while the host clock is still frozen.
      const qa=Object.assign(court(ctx),{syncRooms:()=>live.sync?.()})
      smartCourts.set(ctx.city,qa)
      ctx.onCleanup(()=>{qa.stop();smartCourts.delete(ctx.city)})
    }
    if(accepts(ctx.saved))live.service.restore(ctx.saved)
    let ms=live.service.save().time
    return {service:live.service,save:live.service.save,update(frame){
      live.sync?.()
      if(frame.dt>0)live.service.dispatch(frame.tick,ms+=frame.dt*1000)
    }}
  }
} satisfies Thing
