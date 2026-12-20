import type {PerspectiveCamera} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Ephemeris} from '../sun-moon-ephemeris/index.ts'
import {views} from '../sun-moon-ephemeris/live.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {atmosphere,materialInputs} from './service.ts'
import {rendererSky} from './renderer.ts'
import {controls,manualClock} from './qa.ts'
import {wall} from './recovery.ts'

type Binding={draw:(camera:PerspectiveCamera,flight:boolean)=>void,qa?:ReturnType<typeof controls>}
const bindings=new WeakMap<object,Binding>()
export const skyQA=(gfx:object)=>bindings.get(gfx)?.qa
export function prepareSky(gfx:object,camera:PerspectiveCamera,flight=false){
  const binding=bindings.get(gfx)
  const eye=(!flight&&binding?.qa?.camera)||camera
  binding?.draw(eye,flight)
  return eye
}
export default {
  id:'sky-and-atmosphere',requires:['environment-state','sun-moon-ephemeris','material-library'],
  setup(ctx){
    const bridge=graphics.get(ctx.gfx),weather=views.get(ctx.city)?.weather
    if(!bridge||!weather)return {}
    const {renderer}=bridge
    if(bindings.has(ctx.gfx))throw Error('Duplicate atmosphere')
    const environment=ctx.get<EnvironmentState>('environment-state')
    const ephemeris=ctx.get<Ephemeris>('sun-moon-ephemeris')
    const materials=ctx.get<typeof import('../material-library/index.ts')>('material-library')
    const contribute=materialInputs(materials,ctx.gfx.sky)
    const local=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const clock=local?manualClock():undefined
    const gpu=rendererSky(renderer,ctx.gfx,ctx.scene,clock??wall)
    ctx.onCleanup(gpu.stop)
    const world=atmosphere({environment,ephemeris,status:()=>gpu.life.status,
      instant:()=>weather.projection?.()??environment.current().instant,
      observer:c=>c===ctx.camera?ctx.player:c.position})
    ctx.onCleanup(world.stop)
    ctx.onCleanup(()=>contribute())
    ctx.onCleanup(gpu.life.subscribe(s=>{if(s.mode==='original')contribute()}))
    const qa=clock?controls(ctx,renderer,weather,environment,world,gpu,clock):undefined
    bindings.set(ctx.gfx,{qa,draw(c,flight){
      const frame=world.service.frame(c,flight?c.position:undefined)
      ctx.gfx.sky.position.copy(c.position)
      contribute(gpu.bind(world,frame)?frame:undefined)
    }})
    ctx.onCleanup(()=>bindings.delete(ctx.gfx))
    if(qa){
      ctx.onCleanup(qa.dispose)
      if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,qa.adapter))
    }
    return {service:{...world.service,subscribe:gpu.life.subscribe,retry:gpu.life.retry}}
  }
} satisfies Thing
