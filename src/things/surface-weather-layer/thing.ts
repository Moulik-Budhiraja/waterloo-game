import type {Thing} from '../feature-modules/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {install,id} from './service.ts'
import {display,forests} from './render.ts'
import {controls} from './qa.ts'

const local=new WeakMap<object,ReturnType<typeof controls>['qa']>()
export const surfaceWeatherQA=(city:object)=>local.get(city)

export default {
  id:'surface-weather-layer',requires:['environment-state','ground-surfaces','material-library','game-clock'],
  setup(ctx){
    const env=ctx.get<EnvironmentState>('environment-state'),index=ctx.get<Surfaces>('ground-surfaces')
    const library=ctx.get<typeof import('../material-library/index.ts')&{open():Materials}>('material-library')
    const clock=ctx.get<GameClock>('game-clock'),woods=forests.get(ctx.city)
    const ref=library.open()
    ctx.onCleanup(ref.release)
    const layer=install(env,index,p=>woods?.grid.around(p.x,p.z,32)??[],ctx.signal,()=>clock.now().instant,async()=>{
      const status=await ref.ready
      if(!ref.pack)throw Error(status.reason??'Materials unavailable')
    })
    ctx.onCleanup(layer.stop)
    const render=display(ctx,env,layer.film,layer.report)
    const stage=ctx.gfx.surfaceStage
    stage.prepare=render.sync
    ctx.onCleanup(()=>{stage.prepare=undefined;render.bind(false)})
    ctx.onCleanup(layer.service.subscribe(id,({changed})=>{
      if(changed.some(k=>['surface','geometry','origins'].includes(k))||env.current().origins.wetness==='pin')render.invalidate()
    }))
    ctx.onCleanup(ref.subscribe(s=>{
      if(ctx.signal.aborted)return
      if(s.event==='materialsFailed')layer.report(s.reason??'Material failure')
      render.bind(!!ref.pack)
    }))
    const renderer=graphics.get(ctx.gfx)?.renderer
    if(renderer&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const {qa,adapter}=controls(ctx.signal,env,layer,render,renderer,ctx.gfx.air)
      local.set(ctx.city,qa)
      ctx.onCleanup(()=>{local.delete(ctx.city);adapter.dispose()})
      if('__take' in window)ctx.onCleanup(registerCapture(id,adapter))
    }
    return {service:layer.service}
  }
} satisfies Thing
