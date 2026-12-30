import type {Context,Thing} from '../feature-modules/index.ts'
import type {Inventory,Data as Journal} from '../inventory-and-ownership/index.ts'
import type {Handle,InteractionArbitration,Offer} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {caption} from '../localized-text-system/controls.ts'
import type {Economy} from '../economy/thing.ts'
import type {GameClock} from '../game-clock/index.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {space} from '../held-props-and-grips/impact.ts'
import {links} from '../game-clock/live.ts'
import {createCrafting,producer,type Crafting,type Evidence,type Plan,type Preview,type Runtime} from './index.ts'
import {accepts} from './record.ts'
import {createGarage} from './garage.ts'
import {createRentals} from './rentals.ts'
export type {Crafting}
export type Inspection={
  station:string,valid:()=>boolean,
  confirm:(plan:Plan,serial:number)=>ReturnType<Crafting['start']>
}
export type WorkbenchBinding={inspect:()=>string,open:(point:Inspection)=>void,change:()=>void}
export type Workstations=Crafting&{bindWorkbench:(binding:WorkbenchBinding)=>()=>void}

const id='crafting-system',belongings='inventory-and-ownership',owner='crafting',actor='player'
// Loopback checks only.
export const runtimes=new WeakMap<object,Runtime&{garage:ReturnType<typeof createGarage>}>()

export function terms(p:Preview){
  const words={verb:literal(p.verb,'en-CA'),article:/^[aeiou]/.test(p.name)?'an' as const:'a' as const,name:literal(p.name,'en-CA'),seconds:p.seconds,grade:p.grade as 'rough'|'standard'|'fine',risk:p.failure}
  return p.stolen.length?ref('crafting-system.offer.stolen',words):ref('crafting-system.offer.work',words)
}
export function outcome(crafting:Crafting,e:Evidence,learned=false){
  const {points,level,toNext}=crafting.practice(e.actor,e.discipline)
  const product=crafting.result(e.product),name=product?.name??e.product
  const route=product?.routes.find(r=>r.id===JSON.parse(e.route)[1])
  const loss=route?.slots.find(s=>s.id===route.loss)?.name??'stock'
  const reached={discipline:e.discipline,points,level},rising={...reached,next:toNext}
  // Catalogue names are registered data, so they keep their own language.
  if(e.outcome==='made'){
    const made={grade:e.grade as 'rough'|'standard'|'fine',name:literal(name,'en-CA'),quality:e.quality}
    return toNext?ref(learned?'crafting-system.result.learned':'crafting-system.result.made',{...made,...rising}):
      ref(learned?'crafting-system.result.learned-top':'crafting-system.result.made-top',{...made,...reached})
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
  const garage=createGarage(ctx,inventory),clock=ctx.get<GameClock>('game-clock')
  const rentals=createRentals(ctx.get<Economy>('economy'),()=>clock.now().instant)
  const runtime=createCrafting({placement:garage.placement,rentals,inventory,minute:residents.minute,signal:ctx.signal,checkpoint:ctx.checkpoint,durable,
    clear:(a,b)=>clear(ctx.physics,a,b),saved:accepts(ctx.saved)?ctx.saved:undefined,seed:Math.floor(Math.random()*2**32)})
  const {service}=runtime
  garage.connect(service)
  let menu:WorkbenchBinding|undefined,generation=0
  const revisions=new WeakMap<object,number>()
  const stations:Workstations=Object.freeze({...service,
    bindWorkbench(binding:WorkbenchBinding){
      if(menu)throw Error('Workbench already bound')
      menu=binding
      return ()=>{if(menu===binding)menu=undefined}
    }
  })
  ctx.onCleanup(()=>{menu=undefined})
  let queued=false
  ctx.onCleanup(inventory.subscribe({},()=>{
    if(queued||!menu)return
    queued=true
    queueMicrotask(()=>{queued=false;if(!ctx.signal.aborted)menu?.change()})
  }))
  // The equipment sample owns side, approach, damage and venue policy.
  function inspectable(s:NonNullable<ReturnType<Crafting['station']>>){
    const here=space(ctx),body=activity.read()
    if(body.action||body.status.down||body.restraint!=='free'||body.body!=='idle'||
      here.city!==s.place.city||here.level!==s.place.level||here.room!==s.place.room)return false
    const sample=s.sample?.(actor,0)
    return !s.sample||!!(sample?.open&&sample.permitted)
  }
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
          const text=ref('crafting-system.offer.collect',{name:literal(service.result(done.def.kind)?.name??done.def.kind,'en-CA')})
          offers.push({...base,verb:'collect',kind:'pickup',intent:'use',context:{owner,target:s.id},...caption(text),
            revision:done.id+'/'+done.revision,metadata:{station:s.id,item:done.id}})
          continue
        }
        const selected=service.selection(actor,s.id)
        const offer=!menu||selected||s.rental?service.offer(actor,s.id):undefined
        if(offer?.plan&&(!menu||selected===offer.route)){
          offers.push({...base,verb:'work',kind:'work',...caption(terms(offer)),revision:JSON.stringify(offer.plan),metadata:{plan:offer.plan}})
          continue
        }
        // Preserve both sides of the deposit transaction before offering inspection.
        const cents=s.rental?.cents,held=cents&&service.rental(actor,s.id)
        if(!offer?.plan&&cents&&(held?!service.machines(s.id).some(m=>m.actor===actor):service.list(actor,s.id).some(p=>p.reason==='rental'))){
          offers.push({...base,verb:held?'return':'deposit',kind:'use',intent:'use',context:{owner,target:s.id},
            ...caption(held?ref('crafting-system.offer.return',{amount:held.cents}):ref('crafting-system.offer.deposit',{amount:cents})),
            revision:held?held.serial:cents,metadata:{station:s.id,money:held?'back':'pay',cents}})
          continue
        }
        if(menu&&inspectable(s)){
          if(!revisions.has(s))revisions.set(s,++generation)
          const revision=revisions.get(s)!
          offers.push({...base,verb:'inspect',kind:'work',label:menu.inspect(),revision,metadata:{station:s.id,revision}})
        }
      }catch(error){
        if(!broken.has(s))console.warn('crafting station',s.id,(error as Error).message)
        broken.add(s)
      }
      return offers
    },
    begin(handle){
      const {plan,station,item,money,cents}=handle.metadata as {plan?:Plan,station:string,item:string,money?:'pay'|'back',cents:number}
      if(money==='back')return service.returnDeposit(actor,station).status==='committed'
      if(money){
        const paid=service.rent(actor,station,cents,service.nextRental(actor))
        if(paid.status==='committed')return true
        city.notify('shortfall' in paid&&paid.shortfall?ref('crafting-system.notice.short',{amount:paid.shortfall}):ref('crafting-system.notice.refused'))
        return false
      }
      if(handle.winner.verb==='inspect'){
        const bound=menu,s=service.station(station)
        if(!bound||!s||revisions.get(s)!==handle.winner.revision)return false
        const valid=()=>{
          if(ctx.signal.aborted||menu!==bound||service.station(station)!==s||!inspectable(s))return false
          const live=resolver.resolve({...handle.view,feet:{x:p.x,y:p.y,z:p.z}})
          return live.interact?.key===handle.winner.key&&live.interact.revision===handle.winner.revision
        }
        // Finish the instantaneous resolver handle before Ui clears world input.
        queueMicrotask(()=>{
          if(valid())bound.open({station,valid,confirm(plan,serial){
            if(plan.actor!==actor||plan.station!==station||serial!==service.nextStart(actor)||!valid())
              return {status:'refused',reason:'stale'}
            return service.start(plan,serial)
          }})
        })
        return true
      }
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
  // A protected inventory save takes no commands for the whole visit, so there is nothing to bind.
  const use=(unit:string)=>{
    const s=activity.read()
    if(s.focus||s.action||s.restraint!=='free')return
    const r=service.use(actor,unit)
    if(r.status==='refused'&&r.reason==='repair')city.notify(ref('crafting-system.notice.worn'))
    else if(r.status==='refused'&&r.reason==='worn')city.notify(ref('crafting-system.notice.dressed'))
    else if(r.status==='refused'&&['vessel','contents'].includes(r.reason)){
      const product=service.result(inventory.get(unit)!.def.kind),name=literal(product?.name??'','en-CA')
      city.notify(r.reason==='contents'?ref('crafting-system.notice.contents',{name}):product?.use==='fasten'?ref('crafting-system.notice.fasten'):
        product?.use==='stir'?ref('crafting-system.notice.vessel'):ref('crafting-system.notice.target',{name}))
    }
  }
  let unbind:(()=>void)|undefined
  try{unbind=inventory.bindUse(producer,use)}
  catch(error){if((error as Error).message!=='busy')throw error}
  ctx.onCleanup(()=>unbind?.())
  // Result is delivered before the discovery observer, practice just after it.
  const first=new WeakSet<Evidence>()
  ctx.onCleanup(service.subscribe({actor,type:'result'},e=>{
    if(e.result?.outcome==='made'&&service.requirement(actor,e.result.route)?.known!=='known')first.add(e.result)
  }))
  ctx.onCleanup(service.subscribe({actor,type:'practice'},e=>{
    const result=e.result!
    const learned=first.has(result)&&service.requirement(actor,result.route)?.known==='known'
    city.notify(outcome(service,result,learned))
  }))
  ctx.onCleanup(service.subscribe({actor,type:'use'},e=>{
    if(e.work?.use!=='eat')return
    // The last portion takes the item with it, so its name comes from the history.
    const kind=inventory.history(e.ids[0]).flatMap(h=>h.terms.changes).find(c=>c.kind==='issue')?.def?.kind??'',name=literal(service.result(kind)?.name??kind,'en-CA')
    const left=service.product(e.ids[0])?.uses
    city.notify(left?ref('crafting-system.notice.eaten',{name,left}):ref('crafting-system.notice.finished',{name}))
  }))
  // The worker can be far away when a machine has news.
  ctx.onCleanup(service.subscribe({actor},e=>{
    if(!e.route||!e.job)return
    const [product,method]=JSON.parse(e.route) as string[],found=service.result(product)
    // Handwork is reported where it happens.
    if(!found?.routes.find(r=>r.id===method)?.machine)return
    const name=service.requirement(actor,e.route)?.known==='known'?literal(found?.name??product,'en-CA'):undefined
    if(e.type==='running'){
      const seconds=Math.ceil(service.job(e.job)?.remaining??0)
      city.notify(name?ref('crafting-system.notice.running',{name,seconds}):ref('crafting-system.notice.trial-running',{seconds}))
    }else if(e.type==='paused')city.notify(name?ref('crafting-system.notice.held',{name}):ref('crafting-system.notice.trial-held'))
    else if(e.type==='clearance')city.notify(name?ref('crafting-system.notice.full',{name}):ref('crafting-system.notice.trial-full'))
    else if(e.type==='cancel'&&['stock','destroyed'].includes(e.reason??''))
      city.notify(name?ref('crafting-system.notice.stopped',{name}):ref('crafting-system.notice.trial-stopped'))
  }))
  // Only listen for the inventory's disk write while progress is waiting on it.
  let watching:(()=>void)|undefined
  function follow(){
    if(runtime.pending()){
      watching??=store.watch(belongings,s=>{if(s.status==='durable'&&runtime.pending()&&durable('inventory'))runtime.settle()})
    }else{watching?.();watching=undefined}
  }
  ctx.onCleanup(()=>watching?.())
  if(links.get(city)?.qa){
    const mine={...runtime,garage}
    runtimes.set(city,mine)
    ctx.onCleanup(()=>{if(runtimes.get(city)===mine)runtimes.delete(city)})
  }
  return {service:stations,save:runtime.save,update({dt}:{dt:number}){runtime.advance(dt);garage.update(space(ctx));follow()}}
}
export default {
  id:'crafting-system',version:1,scope:'world',accepts,
  requires:['inventory-and-ownership','interaction-arbitration','save-state','economy','game-clock','physics-and-ragdoll','player-activity-state','resident-model'],
  setup:bind
} satisfies Thing
