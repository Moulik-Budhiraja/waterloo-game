import type {Thing} from '../feature-modules/index.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import {parkFloor} from '../../park-plan.ts'
import {createResolver,type Contact,type Feel,type Reader} from './resolve.ts'
import {groundFeel} from './qa.ts'

export type {Contact,Feel,Reader,Source} from './resolve.ts'
export type {Kind} from './kinds.ts'
export type GroundMaterials=Readonly<{
  at(contact:Contact):Feel
  // The highest priority reader that names a kind replaces the map's answer.
  refine(owner:string,priority:number,reader:Reader):()=>void
}>

const local=new WeakMap<object,ReturnType<typeof groundFeel>>()
export const groundFeelQA=(city:object)=>local.get(city)

export default {
  id:'ground-material-behaviour',requires:['ground-surfaces'],
  setup(ctx){
    const {ground,plan,player:p}=ctx
    const surfaces=ctx.get<Surfaces>('ground-surfaces')
    const resolver=createResolver({
      index:surfaces,surface:(x,z)=>ground.surface(x,z),data:()=>plan.data,
      floor:(x,z,y)=>parkFloor(x,z,plan.floor(x,z),y),
      report:(message,error)=>console.error(message,error)
    })
    ctx.onCleanup(resolver.stop)
    if(['127.0.0.1','localhost'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const standing=()=>{
        if(!p.grounded&&!p.swimming)return null
        return resolver.at({x:p.x,y:p.y,z:p.z,room:ctx.rooms.active,body:p,time:p.elapsed,moving:p.speed>.04})
      }
      const qa=groundFeel(ctx,resolver,standing)
      local.set(ctx.city,qa)
      ctx.onCleanup(()=>{local.delete(ctx.city);qa.clear()})
    }
    const service:GroundMaterials=Object.freeze({at:resolver.at,refine:resolver.refine})
    return {service}
  }
} satisfies Thing
