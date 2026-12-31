import type {PerspectiveCamera} from 'three'
import type {Thing} from '../feature-modules/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Ephemeris} from '../sun-moon-ephemeris/index.ts'
import {views} from '../sun-moon-ephemeris/live.ts'
import {graphics} from '../material-library/bridge.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {Point} from './optics.ts'
import {atmosphere,materialInputs,type Frame} from './service.ts'
import {rendererSky} from './renderer.ts'
import {controls,manualClock} from './qa.ts'
import {flightPass} from './flight.ts'
import {surfaces} from './surface.ts'
import {wall} from './recovery.ts'

type ViewHook=(frame:Frame|undefined,anchor:Point,clouds:boolean)=>void
export function bindSkyView(gfx:object,hook:ViewHook){
  const binding=bindings.get(gfx)
  if(!binding||binding.hook)throw Error('Unavailable sky view')
  binding.hook=hook
  return ()=>{if(binding.hook===hook)delete binding.hook}
}
type Binding={linkFlight:ReturnType<typeof surfaces>['linkFlight'],hook?:ViewHook,flight?:ReturnType<typeof flightPass>,draw:(camera:PerspectiveCamera,flight:boolean)=>void,qa?:ReturnType<typeof controls>}
const bindings=new WeakMap<object,Binding>()
export const aerialSky=(gfx:object)=>bindings.get(gfx)?.flight
export const linkFlight=(gfx:object)=>bindings.get(gfx)?.linkFlight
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
    const bridge=graphics.get(ctx.gfx),view=views.get(ctx.city)
    if(!bridge||!view)return {}
    const {weather}=view
    const {renderer}=bridge
    if(bindings.has(ctx.gfx))throw Error('Duplicate atmosphere')
    const environment=ctx.get<EnvironmentState>('environment-state')
    const ephemeris=ctx.get<Ephemeris>('sun-moon-ephemeris')
    const materials=ctx.get<typeof import('../material-library/index.ts')>('material-library')
    const contribute=materialInputs(materials,ctx.gfx.sky)
    const local=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
    const clock=local?manualClock():undefined
    const column=surfaces(renderer,ctx.scene,ctx.gfx.sky,ctx.rooms)
    column.uniforms.columnPlane=ctx.gfx.air.reflectionPlane
    ctx.onCleanup(column.stop)
    const gpu=rendererSky(renderer,ctx.gfx,ctx.scene,clock??wall)
    ctx.onCleanup(gpu.stop)
    const world=atmosphere({environment,ephemeris,status:()=>gpu.life.status,
      instant:()=>weather.projection?.()??environment.current().instant,
      observer:c=>c===ctx.camera?ctx.player:c.position})
    ctx.onCleanup(world.stop)
    ctx.onCleanup(()=>contribute())
    ctx.onCleanup(gpu.life.subscribe(s=>{
      view.setSkyGeneration(s.generation)
      if(s.mode==='original'){column.bind();contribute()}
    }))
    const qa=clock?controls(ctx,renderer,weather,environment,world,gpu,clock,column):undefined
    const aerial=flightPass(ctx.gfx,column.worlds)
    const {air}=ctx.gfx,prior=air.reflectionPass
    let current:ReturnType<typeof world.service.frame>|undefined
    let anchor:Point=ctx.player
    function bindMoonFrame(frame:Frame|undefined,p:Point){
      bindings.get(ctx.gfx)?.hook?.(frame,p,world.providers.has('clouds'))
    }
    const cube:NonNullable<typeof prior>=(position,draw)=>{
      const frame=current
      if(!frame){draw();return}
      const model=world.profile(frame)
      // All six cameras share one origin and revision. Reuse the table
      // between faces, then restore the exact observer for the main pass.
      const origin={x:position.x,y:position.y,z:position.z}
      try{
        const borrowed=bindings.get(ctx.gfx)?.hook?world.service.frame({position:origin},origin):{...frame,origin}
        bindMoonFrame(gpu.bind(world,borrowed)?borrowed:undefined,origin)
        column.bind(world.profile(borrowed),origin,world.providers.bank)
        draw()
      }finally{
        bindMoonFrame(gpu.bind(world,frame)?frame:undefined,anchor)
        column.bind(model,frame.origin,world.providers.bank)
      }
    }
    air.reflectionPass=cube
    ctx.onCleanup(()=>{if(air.reflectionPass===cube)air.reflectionPass=prior})
    bindings.set(ctx.gfx,{qa,linkFlight:column.linkFlight,draw(c,flight){
      anchor=flight||c!==ctx.camera?c.position:ctx.player
      const frame=world.service.frame(c,anchor)
      view.sync(frame.instant,frame.revision)
      ctx.gfx.sky.position.copy(c.position)
      const active=gpu.bind(world,frame)
      current=active?frame:undefined
      bindMoonFrame(current,anchor)
      this.flight=active?aerial:undefined
      column.bind(active?world.profile(frame):undefined,frame.origin,world.providers.bank)
      contribute(active?frame:undefined)
    }})
    ctx.onCleanup(()=>bindings.delete(ctx.gfx))
    if(qa){
      ctx.onCleanup(qa.dispose)
      if('__take' in window)ctx.onCleanup(registerCapture(ctx.id,qa.adapter))
    }
    return {service:{...world.service,subscribe:gpu.life.subscribe,retry:gpu.life.retry}}
  }
} satisfies Thing
