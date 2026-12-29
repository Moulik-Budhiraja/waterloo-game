import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Personalities} from '../personality-traits/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {replay} from './capture.ts'
import {accepts,createCalendar,owner,type Saved} from './index.ts'

export default {
  id:'events-calendar',version:1,requires:['game-clock','resident-model','save-state','personality-traits'],accepts,
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock'),people=ctx.get<Residents>('resident-model')
    const store=ctx.get<SaveState>('save-state')
    ctx.signal.throwIfAborted()
    if(ctx.city.workers.some(p=>!people.get(p.id)))throw Error('Unknown town resident')
    // Dependent modules can correct fixtures during setup. The host only
    // accepts checkpoints once the entire world has started.
    let started=false,pending=false
    function checkpoint(){
      if(ctx.signal.aborted)return
      if(!started){pending=true;return}
      pending=false
      ctx.checkpoint()
      const {status}=store.snapshot(owner)
      if(status!=='durable')console.warn(owner,status)
    }
    const service=createCalendar(clock,ctx.saved as Saved|undefined,checkpoint,12345,{
      people,interest:ctx.get<Personalities>('personality-traits').eventInterest,
      rain:()=>ctx.clock.current().rain>0,storm:()=>ctx.clock.current().storm})
    ctx.onCleanup(service.stop)
    if(typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)&&
      new URLSearchParams(location.search).has('qa')){
      const adapter=replay(clock,service)
      ctx.onCleanup(adapter.dispose)
      ctx.onCleanup(registerCapture(owner,adapter))
    }
    return {service,save:service.save,teardown:service.stop,update(){
      started=true
      service.weather();service.reconcile();service.drain()
      if(pending)checkpoint()
    }}
  }
} satisfies Thing
