import type {Thing} from '../feature-modules/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {install,id} from './service.ts'
import {display,forests} from './render.ts'
import {flights} from './shader.ts'
import {controls} from './qa.ts'

const local=new WeakMap<object,ReturnType<typeof controls>['qa']>()
export const surfaceWeatherQA=(city:object)=>local.get(city)

export default {
  id:'surface-weather-layer',requires:['environment-state','ground-surfaces','material-library','game-clock'],
  setup(ctx){
    const env=ctx.get<EnvironmentState>('environment-state'),index=ctx.get<Surfaces>('ground-surfaces')
    const library=ctx.get<typeof import('../material-library/index.ts')&{open():Materials}>('material-library')
    const clock=ctx.get<GameClock>('game-clock'),woods=forests.get(ctx.city)
    for(const {family} of library.catalogue)ctx.onCleanup(library.registerFinish(id+'/'+family,family,{}))
    const ref=library.open()
    ctx.onCleanup(ref.release)
    const layer=install(env,index,woods??(()=>[]),ctx.signal,()=>clock.now().instant,async()=>{
      const status=await ref.ready
      if(!ref.pack)throw Error(status.reason??'Materials unavailable')
    })
    ctx.onCleanup(layer.stop)
    const render=display(ctx,env,layer)
    const stage=ctx.gfx.surfaceStage
    flights.set(ctx.ground,stage)
    ctx.onCleanup(()=>flights.delete(ctx.ground))
    stage.prepare=render.sync
    stage.needsShelter=render.needsShelter
    ctx.onCleanup(()=>{stage.prepare=stage.needsShelter=undefined;render.bind(false);stage.detach()})
    ctx.onCleanup(layer.service.subscribe(id,({changed})=>{
      if(changed.some(k=>['surface','geometry','origins','wetness','ice','snowDepthM'].includes(k)))
        render.invalidate(changed.includes('geometry')||changed.includes('surface'))
    }))
    ctx.onCleanup(ref.subscribe(s=>{
      if(ctx.signal.aborted)return
      if(s.event==='materialsFailed')layer.report(s.reason??'Material failure')
      render.bind(!!ref.pack)
    }))
    const renderer=graphics.get(ctx.gfx)?.renderer
    if(renderer&&['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const {qa,adapter}=controls(ctx,env,layer,render,renderer,ref,index)
      local.set(ctx.city,qa)
      ctx.onCleanup(()=>{local.delete(ctx.city);adapter.dispose()})
      if('__take' in window)ctx.onCleanup(registerCapture(id,adapter))
    }
    // Every weather producer has joined by the first update.
    let fresh=true
    return {service:layer.service,update(){
      if(fresh&&layer.committed()){fresh=false;layer.recall()}
      render.commit()
    }}
  }
} satisfies Thing
