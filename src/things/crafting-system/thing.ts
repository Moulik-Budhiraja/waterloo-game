import type {Context,Thing} from '../feature-modules/index.ts'
import type {Inventory,Data as Journal} from '../inventory-and-ownership/index.ts'
import type {Handle,InteractionArbitration,Offer} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {original} from '../localized-text-system/controls.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {links} from '../game-clock/live.ts'
import {createCrafting,producer,type Crafting,type Evidence,type Plan,type Preview,type Runtime} from './index.ts'
import {accepts} from './record.ts'
export type {Crafting}

const id='crafting-system',belongings='inventory-and-ownership',owner='crafting',actor='player'
// Loopback checks only.
export const runtimes=new WeakMap<object,Runtime>()

export function terms(p:Preview){
  return `${p.verb} a ${p.name} (${p.seconds.toFixed(1)} s, ${p.grade}, ${p.failure}% risk)`
}
export function outcome(crafting:Crafting,e:Evidence){
  const {points,level,toNext}=crafting.practice(e.actor,e.discipline)
  const product=crafting.result(e.product),name=product?.name??e.product
  const route=product?.routes.find(r=>r.id===JSON.parse(e.route)[1])
  const loss=route?.slots.find(s=>s.id===route.loss)?.name??'stock'
  const reached={discipline:e.discipline,points,level},rising={...reached,next:toNext}
  // Catalogue names are registered data, so they keep their own language.
  if(e.outcome==='made'){
    const made={grade:e.grade as 'rough'|'standard'|'fine',name:literal(name,'en-CA'),quality:e.quality}
    return toNext?ref('crafting-system.result.made',{...made,...rising}):ref('crafting-system.result.made-top',{...made,...reached})
  }
  const failed={operation:literal(e.operation??'','en-CA'),loss:literal(loss,'en-CA'),waste:e.waste}
  return toNext?ref('crafting-system.result.failed',{...failed,...rising}):ref('crafting-system.result.failed-top',{...failed,...reached})
}

function bind(ctx:Context){
  ctx.signal.throwIfAborted()
  const inventory=ctx.get<Inventory>(belongings),store=ctx.get<SaveState>('save-state')
  const activity=ctx.get<PlayerActivity>('player-activity-state'),resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const residents=ctx.get<Residents>('resident-model')
  const {player:p,city}=ctx
  function durable(which:'crafting'|'inventory'){
    if(which==='crafting')return store.snapshot(id).status==='durable'
    const s=store.snapshot(belongings)
    return s.status==='durable'&&(s.record?.data as Journal).entries.length===inventory.save().entries.length
  }
  const runtime=createCrafting({inventory,minute:residents.minute,signal:ctx.signal,checkpoint:ctx.checkpoint,durable,
    clear:(a,b)=>clear(ctx.physics,a,b),saved:accepts(ctx.saved)?ctx.saved:undefined,seed:Math.floor(Math.random()*2**32)})
  const {service}=runtime
  const broken=new WeakSet<object>()
  let press:Handle|undefined,token:string|undefined
  const context=(station:string)=>({owner,target:station,hands:2 as const,subtype:'crafting',movement:'cancel-on-move' as const})
  ctx.onCleanup(runtime.dispose)
  ctx.onCleanup(activity.register(owner,{work:2,use:0}))
  ctx.onCleanup(service.registerActor(actor,{
    read(){
      const s=activity.read()
      return {feet:{x:p.x,y:p.y,z:p.z},...space(ctx),ready:s.body==='idle'&&s.restraint==='free'&&!s.status.down}
    },
    hold(plan:Plan){
      const handle=press,at=context(plan.station)
      const mine=activity.begin('work',at)
      if(!mine)return
      token=mine
      return {
        contact:()=>handle?handle.report('contact'):activity.can('work',{...at,token:mine}).allowed,
        commit(effect){
          if(!activity.commit(mine,{effect}))return false
          handle?.report('commit')
          return true
        },
        miss(){handle?.report('miss');activity.recover(mine)},
        recover(){activity.recover(mine)},
        finish(){token=undefined;activity.finish(mine);handle?.report('finish')},
        cancel(reason){token=undefined;handle?.report('cancel',reason);activity.cancel(mine,reason)}
      }
    }
  }))
  ctx.onCleanup(activity.subscribe(({current:s})=>{
    if(!token)return
    if(s.action?.token!==token)runtime.interrupt(actor,'activity')
    else if(s.body!=='idle')runtime.interrupt(actor,'movement')
  }))
  ctx.onCleanup(resolver.register({id,
    query(view){
      if(view.actor!==actor||runtime.running(actor)||ctx.controls.arbitration?.qa?.isolated)return []
      const offers:Offer[]=[]
      // The resolver drops a provider that throws, so one bad station must not reach it.
      for(const s of service.near(view.feet))try{
        const base={id:s.id,generation:1,slot:'interact' as const,intent:'work' as const,context:context(s.id),priority:160,
          space:{base:s.base,aim:s.point,reach:1.2+1e-9,allowance:.45+1e-9,radius:.12}}
        // A finished piece on the bench comes before starting another.
        const done=service.waiting(actor,s.id)
        if(done){
          const label='Pick up the '+(service.result(done.def.kind)?.name??done.def.kind)
          offers.push({...base,verb:'collect',kind:'pickup',intent:'use',context:{owner,target:s.id},label,text:original(label),
            revision:done.id+'/'+done.revision,metadata:{station:s.id,item:done.id}})
          continue
        }
        const offer=service.offer(actor,s.id)
        if(!offer?.plan)continue
        const label=terms(offer)
        offers.push({...base,verb:'work',kind:'work',label,text:original(label),revision:JSON.stringify(offer.plan),metadata:{plan:offer.plan}})
      }catch(error){
        if(!broken.has(s))console.warn('crafting station',s.id,(error as Error).message)
        broken.add(s)
      }
      return offers
    },
    begin(handle){
      const {plan,station,item}=handle.metadata as {plan?:Plan,station:string,item:string}
      if(!plan)return service.collect(actor,station,item).status==='committed'
      press=handle
      try{
        const r=service.start(plan,service.nextStart(actor))
        if(r.reason==='save')city.notify(ref('crafting-system.notice.unsaved'))
        return r.status==='started'?'pending':false
      }finally{press=undefined}
    },
    cancel(_,reason){runtime.interrupt(actor,reason)}
  }))
  ctx.onCleanup(inventory.bindUse(producer,unit=>{
    const s=activity.read()
    if(s.focus||s.action||s.restraint!=='free')return
    const r=service.use(actor,unit)
    if(r.status==='refused'&&r.reason==='repair')city.notify(ref('crafting-system.notice.worn'))
    else if(r.status==='refused'&&r.reason==='vessel')city.notify(ref('crafting-system.notice.vessel'))
  }))
  ctx.onCleanup(service.subscribe({actor,type:'practice'},e=>city.notify(outcome(service,e.result!))))
  // Only listen for the inventory's disk write while progress is waiting on it.
  let watching:(()=>void)|undefined
  function follow(){
    if(runtime.pending()){
      watching??=store.watch(belongings,s=>{if(s.status==='durable'&&runtime.pending()&&durable('inventory'))runtime.settle()})
    }else{watching?.();watching=undefined}
  }
  ctx.onCleanup(()=>watching?.())
  if(links.get(city)?.qa){
    runtimes.set(city,runtime)
    ctx.onCleanup(()=>{if(runtimes.get(city)===runtime)runtimes.delete(city)})
  }
  return {service,save:runtime.save,update({dt}:{dt:number}){runtime.advance(dt);follow()}}
}
export default {
  id:'crafting-system',version:1,scope:'world',accepts,
  requires:['inventory-and-ownership','interaction-arbitration','save-state','economy','physics-and-ragdoll','player-activity-state','resident-model'],
  setup:bind
} satisfies Thing
