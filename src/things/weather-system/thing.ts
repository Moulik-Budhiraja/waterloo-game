import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {accepts,install} from './world.ts'
import {probes} from './sandbox.ts'

const qa=new WeakMap<object,ReturnType<typeof probes>>()
export const weatherQA=(city:object)=>qa.get(city)
export default {
  id:'weather-system',version:1,accepts,requires:['game-clock','environment-state','save-state'],
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock'),env=ctx.get<EnvironmentState>('environment-state')
    const store=ctx.get<SaveState>('save-state'),link=links.get(ctx.city)
    const instance=install(clock,env,ctx.saved,ctx.onCleanup,ctx.checkpoint,{
      manual:()=>link?.weather.choice.sky,
      durability:()=>store.snapshot(ctx.id).status==='durable'?'durable':'session'
    })
    if(link?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      const api=probes(instance.service,ctx.signal)
      qa.set(ctx.city,api)
      ctx.onCleanup(()=>{api.stop();qa.delete(ctx.city)})
    }
    return instance
  }
} satisfies Thing
