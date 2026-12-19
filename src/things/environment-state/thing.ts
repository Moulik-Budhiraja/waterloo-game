import {sandbox} from './sandbox.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import type {SaveState} from '../save-state/service.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {createEnvironment} from './service.ts'
import {requireValid,type EnvironmentState} from './index.ts'

const services=new WeakMap<object,EnvironmentState&{sandbox:typeof sandbox}>()
export const environmentQA=(city:object)=>services.get(city)
export default {
  id:'environment-state',requires:['feature-modules','game-clock','save-state'],
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock'),link=links.get(ctx.city)
    const saved=ctx.get<SaveState>('save-state')
    const service=createEnvironment(clock,ctx.clock.current,link?.weather)
    ctx.onCleanup(service.stop)
    ctx.onCleanup(clock.subscribe('environment-state',e=>{if(!('kind' in e)&&(!link||e.reason!=='tick'))service.refresh()}))
    if(link?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      services.set(ctx.city,{...service,sandbox})
      ctx.onCleanup(()=>services.delete(ctx.city))
      if('__take' in window){
        let origin=0
        ctx.onCleanup(registerCapture('environment-state',{
          prepare(params={}){
            requireValid(params&&typeof params==='object'&&!Array.isArray(params)&&Object.keys(params).every(k=>['global','local','points'].includes(k)))
            const {global={},local=[],points=[]}=params as Record<string,unknown>
            requireValid(Array.isArray(local)&&!local.length&&Array.isArray(points)&&!points.length)
            const pins=service.capture(global)
            origin=0
            return {global:pins,local,points}
          },
          async ready(name){
            requireValid(name==='published')
            origin=service.current().revision
          },
          observe(){
            const {current,pins}=service.trace()
            origin||=current.revision
            return {current:{...current,revision:current.revision-origin+1},pins,points:[],consumers:[]}
          },
          dispose:service.release
        }))
      }
    }
    return {service:{...service,durability:()=>saved.snapshot('environment-state')},update(){if(!link)service.refresh()}}
  }
} satisfies Thing
