import {geometry,worlds} from './geometry.ts'
import {accepts,point,validId,type Point,type Sample} from './local.ts'
import {sandbox} from './sandbox.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {links} from '../game-clock/live.ts'
import type {SaveState} from '../save-state/service.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {createEnvironment} from './service.ts'
import {requireValid,type EnvironmentState} from './index.ts'

export const readers=new WeakMap<object,Sample>()
const services=new WeakMap<object,EnvironmentState&{sandbox:typeof sandbox,evict:()=>void,detach:()=>void}>()
export const environmentQA=(city:object)=>services.get(city)
export default {
  id:'environment-state',version:1,accepts,requires:['feature-modules','game-clock','save-state'],
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock'),link=links.get(ctx.city)
    const saved=ctx.get<SaveState>('save-state')
    const world=worlds.get(ctx.city),geo=world&&geometry(ctx,world)
    if(geo)ctx.onCleanup(geo.stop)
    const service=createEnvironment(clock,ctx.clock.current,link?.weather,{...geo,saved:ctx.saved,checkpoint:ctx.checkpoint})
    ctx.onCleanup(service.stop)
    readers.set(ctx.city,service.probe)
    ctx.onCleanup(()=>readers.delete(ctx.city))
    ctx.onCleanup(clock.subscribe('environment-state',e=>{if(!('kind' in e)&&(!link||e.reason!=='tick'))service.refresh()}))
    if(link?.qa&&['localhost','127.0.0.1'].includes(location.hostname)){
      services.set(ctx.city,{...service,sandbox,evict:()=>geo?.evict(),detach(){
        readers.delete(ctx.city)
        link.weather.environment=undefined
      }})
      ctx.onCleanup(()=>services.delete(ctx.city))
      if('__take' in window){
        let origin=0,named:(Point&{id:string})[]=[]
        const samples=()=>named.map(({id,...p})=>{
          const s=service.at(p)
          requireValid(s.exposure!=='unknown')
          return {id,...s,revision:s.revision-origin+1}
        })
        ctx.onCleanup(registerCapture('environment-state',{
          prepare(params={}){
            requireValid(params&&typeof params==='object'&&!Array.isArray(params)&&Object.keys(params).every(k=>['global','local','points'].includes(k)))
            const {global={},local=[],points=[]}=params as Record<string,unknown>
            requireValid(Array.isArray(points))
            const ids=new Set<string>()
            const next=points.map(p=>{
              requireValid(p&&validId(p.id)&&!ids.has(p.id)&&Object.keys(p).every(k=>['id','x','y','z','surface','enclosure'].includes(k)))
              ids.add(p.id)
              return {id:p.id as string,...point(p)}
            })
            const pins=service.capture(global,local)
            named=next
            origin=0
            return {global:pins,local,points}
          },
          async ready(name){
            requireValid(name==='published')
            origin=service.current().revision
            try{samples()}catch(e){service.release();throw e}
          },
          observe(){
            const {current,pins,local,consumers}=service.trace()
            origin||=current.revision
            return {current:{...current,revision:current.revision-origin+1},pins,local,points:samples(),consumers:consumers.map(c=>({...c,revision:c.revision-origin+1}))}
          },
          dispose:service.release
        }))
      }
    }
    return {save:service.save,service:{...service,durability:()=>saved.snapshot('environment-state')},update(){if(!link)service.refresh()}}
  }
} satisfies Thing
