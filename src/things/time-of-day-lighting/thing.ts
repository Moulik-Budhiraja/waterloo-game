import type {Thing} from '../feature-modules/index.ts'
import type {Atmosphere} from '../../atmosphere.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Atmosphere as Sky} from '../sky-and-atmosphere/service.ts'
import type {Point} from '../sky-and-atmosphere/optics.ts'
import {views} from '../sun-moon-ephemeris/live.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {locationOf,type TimeOfDayLighting} from './index.ts'
import {bindLights} from './binding.ts'

export const lightingScenes=new WeakMap<object,Atmosphere>()

function controls({sun,dome}:Atmosphere,service:TimeOfDayLighting,instant:()=>number,env:EnvironmentState){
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
      return {sample:service.current(),points:points.map(service.at),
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
    const {service,stop}=bindLights(scene,{environment,sky,instant,player:ctx.player,inside:()=>ctx.gfx.inside.value})
    ctx.onCleanup(stop)
    view.draw()
    if(typeof window!=='undefined'&&'__take' in window&&['localhost','127.0.0.1'].includes(location.hostname)
      &&new URLSearchParams(location.search).has('qa')){
      const adapter=controls(scene,service,instant,environment)
      ctx.onCleanup(adapter.dispose)
      ctx.onCleanup(registerCapture(ctx.id,adapter))
    }
    return {service}
  }
} satisfies Thing
