import {graphics} from '../material-library/bridge.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Atmosphere} from '../../atmosphere.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Atmosphere as Sky} from '../sky-and-atmosphere/service.ts'
import type {Point} from '../sky-and-atmosphere/optics.ts'
import {views} from '../sun-moon-ephemeris/live.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {locationOf} from './index.ts'
import {bindLights} from './binding.ts'

export const lightingScenes=new WeakMap<object,Atmosphere>()

function controls({sun,dome}:Atmosphere,{service,registrations}:ReturnType<typeof bindLights>,instant:()=>number,env:EnvironmentState){
  let points:Point[]=[]
  return {
    prepare(params:unknown={}){
      if(!params||typeof params!=='object'||Array.isArray(params)||Object.keys(params).some(k=>k!=='points'))
        throw RangeError('Invalid lighting fixture')
      const {points:list=[]}=params as {points?:Point[]}
      if(!Array.isArray(list))throw RangeError('Invalid lighting points')
      points=list.map(locationOf)
      return {points}
    },
    async ready(name:string){
      const s=service.current()
      if(name!=='applied'||s.instant!==instant()||s.environmentRevision!==env.current().revision)
        throw Error('Lighting not applied')
    },
    observe(){
      const direction=sun.position.clone().sub(sun.target.position)
      return {sample:service.current(),registrations:registrations(),points:points.map(service.at),
        actual:{distance:direction.length(),axis:direction.normalize().toArray(),up:sun.shadow.camera.up.toArray(),
          beam:sun.color.clone().multiplyScalar(sun.intensity).toArray(),power:sun.intensity,
          sky:dome.color.clone().multiplyScalar(dome.intensity).toArray(),
          ground:dome.groundColor.clone().multiplyScalar(dome.intensity).toArray(),gain:dome.intensity}}
    },
    dispose(){points=[]}
  }
}

export default {
  id:'time-of-day-lighting',requires:['game-clock','environment-state','sun-moon-ephemeris','sky-and-atmosphere'],
  setup(ctx){
    const scene=lightingScenes.get(ctx.city),view=views.get(ctx.city)
    if(!scene||!view)return {}
    const environment=ctx.get<EnvironmentState>('environment-state')
    const sky=ctx.get<Sky['service']>('sky-and-atmosphere')
    const instant=()=>view.weather.projection!()
    const binding=bindLights(scene,{environment,sky,instant,player:ctx.player,inside:()=>ctx.gfx.inside.value})
    ctx.onCleanup(binding.stop)
    const canvas=graphics.get(ctx.gfx)?.renderer.domElement
    const recording=typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)
      &&new URLSearchParams(location.search).has('qa')
    const adapter=recording?controls(scene,binding,instant,environment):undefined
    let release:(()=>void)|undefined
    function detach(){
      release?.();release=undefined
      adapter?.dispose()
      binding.suspend()
    }
    function attach(){
      if(ctx.signal.aborted)return
      binding.resume()
      try{
        view!.draw()
        if(adapter&&!release)release=registerCapture(ctx.id,adapter)
      }catch(error){detach();throw error}
    }
    ctx.onCleanup(detach)
    attach()
    if(canvas){
      canvas.addEventListener('webglcontextlost',detach)
      ctx.onCleanup(()=>canvas.removeEventListener('webglcontextlost',detach))
      canvas.addEventListener('webglcontextrestored',attach)
      ctx.onCleanup(()=>canvas.removeEventListener('webglcontextrestored',attach))
    }
    return {service:binding.service}
  }
} satisfies Thing
