import type {Context} from '../feature-modules/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {InteractionArbitration,Offer} from '../interaction-arbitration/index.ts'
import {caption} from '../localized-text-system/controls.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import {catalogue,placement} from '../makerspace-equipment/sites.ts'
import {lineDesk,type LineEvent,type Pool,type RecordBook} from './line.ts'
import {orient} from './index.ts'

export const rpc=catalogue('rpc').filter(r=>r.kind==='printer')
export const pool=(id:string):Pool|undefined=>{
  const row=rpc.find(r=>r.id===id)
  return row?row.ordinal<=30?'self':'staff':undefined
}
export const colours=[0x303338,0xe6e3d9,0xbb3733,0xe3be39,0x47915c,0x397bbc,0xe57830,0x855c9e]
type Bill={feed:string,grams:number,product:string,inserts:boolean}
type Grant={
  revision:number,open:boolean,booked?:boolean,reserved?:boolean,operatorStock?:boolean,approvedCents?:number,
  order?:{id:string,operator:string,beneficiary:string,route:string,approved:boolean},
  reservation?:{id:string,card:boolean,from:number,to:number,arrived:number,confirmed:boolean,fits:boolean,allowed:boolean,slot?:number}
}
export type VenueOwner={
  read:(actor:string,station:string,route:string)=>Grant|undefined
  // The venue commits its Economy receipt iff the supplied transfer succeeds.
  settle?:(key:string,actor:string,cents:number,transfer:()=>boolean)=>boolean
}
type Terms={route:string,revision:number,cents:number,beneficiary:string,reference:string,colour?:number,part?:number}
export function decode(drawing?:string):Terms|undefined{
  if(!drawing?.startsWith('{'))return
  try{return JSON.parse(drawing)}catch{return}
}
export function venue(ctx:Context,c:Crafting,inv:Inventory,bills:Map<string,Bill>,saved:RecordBook|undefined,
  publish:(event:LineEvent)=>void){
  const owners=new Map<string,VenueOwner>()
  const store=ctx.get<SaveState>('save-state')
  let disabled=false,retry=false
  let durable=saved??{queue:[],commands:[],next:1}
  const deferred:LineEvent[]=[]
  if(store){
    const watch=({status,record}:ReturnType<SaveState['snapshot']>)=>{
      disabled=!['empty','durable','upgraded'].includes(status)
      retry=status==='pending'||status==='unavailable'
      if(status==='durable'){
        durable=(record?.data as {book?:RecordBook})?.book??durable
        for(const event of deferred.splice(0))publish(event)
      }
    }
    watch(store.snapshot('3d-printing'))
    ctx.onCleanup(store.watch('3d-printing',watch))
  }
  function bindVenue(site:'rpc'|'eastside',owner:VenueOwner){
    if(owners.has(site))throw Error('Duplicate print venue')
    owners.set(site,owner)
    return ()=>{if(owners.get(site)===owner)owners.delete(site)}
  }
  ctx.onCleanup(()=>owners.clear())
  function terms(actor:string,id:string,route:string):Terms|undefined{
    const row=placement(id),site=row?.site
    const result={route,revision:1,cents:0,beneficiary:actor,reference:''}
    if(site!=='rpc'&&site!=='eastside')return result
    if(disabled)return
    const owner=owners.get(site)
    let grant:Grant|undefined
    try{grant=owner?.read(actor,id,route)}catch{return}
    if(!grant?.open||!Number.isSafeInteger(grant.revision)||grant.revision<1)return
    result.revision=grant.revision
    if(site==='eastside'){
      const b=grant.reservation,now=ctx.clock.current().minute
      if(!b?.id||!b.card||!b.confirmed||!b.fits||!b.allowed||!owner?.settle||
        ![b.from,b.to,b.arrived].every(Number.isSafeInteger)||b.from<0||b.to>1440||b.to-b.from>120||
        b.arrived<b.from||b.arrived>b.from+10||now<b.arrived||now>=b.to)return
      const colour=colours[(b.slot??1)-1]
      if(colour===undefined)return
      return {...result,reference:b.id,cents:200,colour}
    }
    if(grant.reserved&&!grant.booked)return
    if(pool(id)==='staff'){
      const o=grant.order
      if(actor==='player'||!o?.approved||!o.id||o.operator!==actor||!o.beneficiary||o.route!==route||grant.operatorStock===undefined)return
      result.beneficiary=o.beneficiary;result.reference=o.id
    }
    if(grant.operatorStock&&!grant.booked){
      const bill=bills.get(route)
      if(!bill||!owner?.settle)return
      const rate=bill.feed==='print-filament'?7:bill.feed==='pla-bundle'?6:0
      result.cents=rate&&bill.grams<=1000?bill.grams*rate:grant.approvedCents??0
      if(!Number.isSafeInteger(result.cents)||result.cents<=0)return
    }
    return result
  }
  function fits(id:string,route:string){
    const bill=bills.get(route),size=bill&&c.result(bill.product)?.def.size
    return !!size&&!!orient(size,placement(id)?.bed??[256,256,256])&&
      [...size].sort((a,b)=>a-b).every((v,i)=>v<=[150,300,400][i])
  }
  const pending=new Map<string,{actor:string,station:string}>()
  // Occupancy is common to the whole wave. Read each store at most once
  // when rematching thirty people against thirty busy machines.
  let busy:Map<string,boolean>|undefined
  function vacancies(actor:string,group:Pool,route:string){
    return rpc.flatMap(({id})=>{
      if(pool(id)!==group||busy?.get(id))return []
      const station=c.station(id)
      if(!station)return []
      if(!busy?.has(id)){
        const {unit,slot}=station.output
        const occupied=!c.availability(actor,id)?.free||inv.contents(unit).some(v=>'parent' in v.place&&v.place.slot===slot)
        busy?.set(id,occupied)
        if(occupied)return []
      }
      const sample=station.sample?.(actor,0)
      return sample?.permitted&&sample.power&&sample.run!==false&&fits(id,route)&&terms(actor,id,route)?[id]:[]
    })
  }
  const starting=(actor:string)=>[...pending.values()].some(p=>p.actor===actor)
  const desk=lineDesk(saved,{pool,vacancies,starting,eligible(t){
    const required=c.requirement(t.actor,t.route)
    if(required?.revision!==t.revision||required.known!=='known')return false
    const live=rpc.filter(r=>pool(r.id)===t.pool&&c.station(r.id))
    return !live.length||live.some(({id})=>c.station(id)?.sample?.(t.actor,0)?.permitted&&terms(t.actor,id,t.route))
  },change(e){
    ctx.checkpoint()
    if(e){
      if(disabled)deferred.push(e)
      else publish(e)
    }
  }})
  const line=(site:string,group:Pool,actor:string)=>desk.line(site,group,actor,disabled?durable:undefined)
  // A pre-contact pose is deliberately absent from a save. A durable deposit
  // takes precedence over a call in an older checkpoint.
  for(const m of c.machines())desk.admit(m.actor,m.station)
  function change(type:string,job:string,actor:string,station:string){
    if(!pool(station))return
    if(type==='started')pending.set(job,{actor,station})
    if(['cancel','miss','commit','result'].includes(type)){
      pending.delete(job)
      desk.admit(actor,station)
    }
  }
  function reconcile(dt=0){
    if(retry)ctx.checkpoint()
    if(disabled)return
    busy=new Map()
    try{desk.reconcile(dt)}finally{busy=undefined}
  }
  function canJoin(actor:string,id:string,route:string){
    const group=pool(id)
    if(!group||disabled||starting(actor)||!fits(id,route)||!terms(actor,id,route)||desk.holder(actor))return false
    if(!c.station(id)||c.machines().some(m=>m.actor===actor)||c.waiting(actor,id))return false
    const preview=c.preview(actor,id,route)
    if(!['busy','output','turn'].includes(preview.reason??'')||preview.missing.length||preview.shortages.length||
      preview.units.length>4||preview.seconds<1.6||preview.seconds>86400.6||!preview.machine)return false
    return !desk.free(actor,group,route).length
  }
  function request(actor:string,id:string,route:string,serial:number){
    ctx.signal.throwIfAborted()
    if(disabled)return
    const prior=desk.receipt(actor,serial)
    if(prior)return prior.station===id&&prior.route===route?prior.number:undefined
    if(!canJoin(actor,id,route))return
    const number=desk.request(actor,id,route,serial,c.requirement(actor,route)!.revision)
    return disabled?undefined:number
  }
  function withdraw(actor:string,number:number){
    ctx.signal.throwIfAborted()
    if(disabled||!desk.holder(actor))return false
    const control=rpc.some(({id})=>{
      const sample=c.station(id)?.sample?.(actor,0)
      return sample?.open&&sample.permitted&&sample.power
    })
    return control&&desk.withdraw(actor,number)&&!disabled
  }
  function process(actor:string,id:string,route:string,pinned?:string,loaded?:boolean,part?:number){
    if(loaded&&pinned){
      const t=decode(pinned)
      return {drawing:pinned,beneficiary:t?.beneficiary??actor}
    }
    const t=terms(actor,id,route)
    if(!t)return {reason:'access'}
    const turn=desk.holder(actor)
    if(pool(id)&&(turn?(turn.called!==id||turn.route!==route):!!desk.reserved(id)))return {reason:'turn'}
    if(part)t.part=part
    return {drawing:pool(id)||t.reference||part?JSON.stringify(t):route,beneficiary:t.beneficiary}
  }
  function settle(id:string,actor:string,receipt:{item:string}|{drawing:string},transfer:()=>boolean){
    const site=placement(id)?.site
    // Library time is billable even if the part later fails. Only RPC
    // stock is settled at collection. The venue deduplicates its own key.
    if(site==='eastside'&&'drawing' in receipt){
      const t=decode(receipt.drawing)
      return !!t?.reference&&!disabled&&!!owners.get(site)?.settle?.('eastside/'+t.reference,actor,200,transfer)
    }
    if(site==='rpc'&&'item' in receipt){
      const t=decode(c.product(receipt.item)?.history?.drawing)
      if(t?.cents){
        const paid=!disabled&&!!owners.get(site)?.settle?.('rpc/'+receipt.item,actor,t.cents,transfer)
        if(!paid&&actor==='player')ctx.city.notify(ref('crafting-system.printer.refused'))
        return paid
      }
    }
    return transfer()
  }
  const actor='player'
  ctx.onCleanup(ctx.get<InteractionArbitration>('interaction-arbitration').register({id:'printer-line',
    query(view){
      const offers:Offer[]=[]
      if(view.actor!==actor||disabled)return offers
      for(const s of c.near(view.feet)){
        if(!pool(s.id)||c.waiting(actor,s.id))continue
        const held=desk.holder(actor),sample=s.sample?.(actor,0)
        if(!sample?.open||!sample.power||!sample.permitted||held?.called===s.id)continue
        if(!held&&c.offer(actor,s.id))continue
        const selected=held?.route??c.selection(actor,s.id)
        const route=selected??c.list(actor,s.id).flatMap(p=>p.status==='seen'?[]:[p.route]).find(r=>canJoin(actor,s.id,r))
        if(!route||!held&&!canJoin(actor,s.id,route))continue
        const label=held?ref('crafting-system.printer.withdraw',{number:literal(String(held.number))}):ref('crafting-system.printer.join')
        offers.push({id:s.id,generation:1,slot:'interact',verb:held?'withdraw':'join',intent:'use',kind:'use',
          revision:JSON.stringify([held?.number,route,terms(actor,s.id,route)]),metadata:{route,ticket:held?.number??0},
          priority:160,context:{owner:'3d-printing',target:s.id},...caption(label),
          space:{base:s.base,aim:s.point,reach:1.2+1e-9,allowance:.45+1e-9,radius:.12}})
      }
      return offers
    },
    begin(handle,offer){
      const {route,ticket}=handle.metadata as {route:string,ticket:number}
      return ticket?withdraw(actor,ticket):!!request(actor,offer.id,route,desk.next())
    }
  }))
  let last='',selected=''
  function notify(){
    const held=desk.holder(actor)
    if(disabled||!held||starting(actor)){last='';selected='';return}
    if(held.called&&held.called!==selected)c.select(actor,held.called,held.route)
    selected=held.called??''
    const ticket=desk.line('rpc',held.pool,actor)!.ticket!
    const tag=[ticket.number,held.pool,ticket.station,ticket.station?ticket.seconds:ticket.ahead].join('/')
    if(last===tag)return
    const number=literal(String(ticket.number))
    ctx.city.notify(ticket.station?
      ref('crafting-system.printer.called',{number,pool:held.pool,station:placement(ticket.station)!.ordinal,seconds:ticket.seconds}):
      ref('crafting-system.printer.waiting',{number,pool:held.pool,ahead:ticket.ahead}))
    last=tag
  }
  return {bindVenue,request,withdraw,line,process,terms,settle,change,reconcile,notify,save:desk.save,free:desk.free,
    ticket:(actor:string)=>starting(actor)?undefined:desk.holder(actor)?.number}
}
