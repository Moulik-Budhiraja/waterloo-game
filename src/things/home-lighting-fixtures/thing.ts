import type {Thing} from '../feature-modules/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import type {NightLights} from '../night-light-rendering/index.ts'
import {accepts,homeLights,type Ticket,type Unit} from './service.ts'
import {operator,type Actor} from './operator.ts'
import {activities,type Plan} from './activity.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {laboratory} from './qa.ts'

export const labs=new WeakMap<object,ReturnType<typeof laboratory>>()
export default {id:'home-lighting-fixtures',scope:'world',version:1,accepts,
  requires:['furniture-interactions','furniture-asset-contract','night-light-rendering','inventory-and-ownership'],
  setup(ctx){
    const api=ctx.get<Furniture>('furniture-asset-contract')
    const interactions=ctx.get<ReturnType<typeof setup>>('furniture-interactions')
    const lights=ctx.get<NightLights>('night-light-rendering')
    let time=0
    const live=homeLights(api,lights,ctx.signal,ctx.checkpoint,ctx.saved,()=>time,ctx.get<Inventory>('inventory-and-ownership'))
    const player={id:'player',p:ctx.player,body:ctx.avatar}
    const work=operator(ctx,api,interactions.arbitration,ctx.physics,player,()=>time,()=>{})
    const plans=activities(work)
    const units=new Map<string,Unit>()
    const service={...live,async attach(t:Ticket,signal?:AbortSignal){
      const u=await live.attach(t,signal)
      units.set(t.id,u);work.add(u)
      return u.read()
    },local(id:string,value:boolean){
      const u=units.get(id)
      if(!u?.local(value))return false
      if(value)work.add(u)
      else work.remove(u)
      return true
    },release(id:string){
      const u=units.get(id)
      if(u)work.remove(u)
      units.delete(id);live.release(id)
    },plan(actor:Actor,id:string,plan:Plan|null,serial:number){
      const u=units.get(id)
      if(!u)return 'missing'
      return plan?plans.start(actor,u,plan,serial):plans.leave(actor,u,serial)
    },request(actor:Actor,id:string,desired:boolean,revision:number,serial:number){
      const u=units.get(id)
      return u?work.request(actor,u,desired,revision,serial):'missing'
    }}
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=laboratory(ctx)
      labs.set(ctx.city.life,qa)
      ctx.onCleanup(()=>{qa.reset();labs.delete(ctx.city.life)})
    }
    const suspend=()=>{
      work.cancel()
      for(const id of [...units.keys()])service.release(id)
      live.stop()
      labs.get(ctx.city.life)?.reset()
    }
    window.addEventListener('pagehide',suspend,{signal:ctx.signal})
    document.getElementById('scene')?.addEventListener('webglcontextlost',suspend,{signal:ctx.signal})
    ctx.onCleanup(()=>{work.dispose();live.stop()})
    return {service,save:live.save,update({dt}){work.step(dt*1000,ctx.controls.input);time+=dt*1000}}
  }} satisfies Thing
