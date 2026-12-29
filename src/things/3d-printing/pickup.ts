import type {Context} from '../feature-modules/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {Handle,InteractionArbitration,Offer} from '../interaction-arbitration/index.ts'
import {ref} from '../localized-text-system/index.ts'
import {caption,original} from '../localized-text-system/controls.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {supported} from './index.ts'

const actor='player',owner='3d-printing'
const verbs=new Map([['camera-mount','Steady'],['gear-set','Drive'],['hinge-pair','Fit'],['earbud-case','Store']])
type Stroke={handle:Handle,token:string,id:string,item:string,revision:number,time:number,contact:boolean}
export function pickup(ctx:Context,c:Crafting,inv:Inventory){
  const resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
  const activity=ctx.get<PlayerActivity>('player-activity-state')
  let stroke:Stroke|undefined,checking='',transferring=''
  const context=(target:string)=>({owner,target,hands:2 as const,subtype:'breakaway',movement:'cancel-on-move' as const})
  function tray(id:string){
    const station=c.station(id)
    if(!station)return
    const {unit,slot}=station.output
    const item=inv.contents(unit).find(v=>'parent' in v.place&&v.place.slot===slot&&supported.has(v.def.kind))
    if(!item||c.product(item.id)?.history?.station!==id)return
    // A handled piece put back into this compartment is already clean.
    if(inv.history(item.id).some(e=>e.terms.changes.some(change=>change.id===item.id&&change.kind!=='issue')))return
    return item
  }
  // Let Crafting perform its full reach, title, storage and grip checks.
  // The exemption lasts only for the synchronous read or exact transfer.
  function waiting(id:string){
    if(!tray(id)||inv.held(actor).some(v=>v.grip))return
    checking=id
    try{return c.waiting(actor,id)}finally{checking=''}
  }
  function moving(){
    const input=ctx.controls.input
    return !!input&&(input.jump||Math.hypot(input.forward,input.right)>.075)
  }
  function cancel(reason:string){
    const s=stroke
    if(!s)return
    stroke=undefined
    s.handle.report('cancel',reason)
    activity.cancel(s.token,reason)
  }
  ctx.onCleanup(activity.register(owner,{work:2,use:0}))
  ctx.onCleanup(activity.subscribe(({current})=>{
    if(stroke&&(current.action?.token!==stroke.token||current.body!=='idle'))cancel('movement')
  }))
  ctx.onCleanup(resolver.register({id:owner,
    query(view){
      if(view.actor!==actor||stroke)return []
      const offers:Offer[]=[]
      const selected=inv.selection(actor),held=inv.get(selected),verb=held&&verbs.get(held.def.kind)
      if(verb&&held?.holder===actor&&held.grip&&(view.item==='fists'||view.item===selected)){
        offers.push({id:selected,generation:1,verb:verb.toLowerCase(),revision:held.revision,slot:'primary',intent:'use',
          kind:'use',item:view.item,self:selected,priority:160,context:{owner,target:selected},...caption(original(verb))})
      }
      for(const s of c.near(view.feet)){
        if(s.family!=='3d-printer')continue
        const item=waiting(s.id)
        if(!item)continue
        offers.push({id:s.id,generation:1,verb:'detach',revision:item.id+'/'+item.revision,slot:'interact',intent:'work',
          context:context(s.id),kind:'work',priority:160,metadata:{item:item.id,revision:item.revision},
          space:{base:s.base,aim:s.point,reach:1.2+1e-9,allowance:.45+1e-9,radius:.12},
          ...caption(original(typeof document!=='undefined'&&document.documentElement.lang==='fr-CA'?'Détacher le support':'Snap off support'))})
      }
      return offers
    },
    begin(handle,offer){
      if(offer.slot==='primary'){
        if(inv.selection(actor)!==offer.id)return false
        inv.dispatch(actor,()=>{})
        return true
      }
      const id=offer.id,item=waiting(id)
      if(stroke||moving()||!item||item.id!==handle.metadata?.item||item.revision!==handle.metadata.revision)return false
      const token=activity.begin('work',context(id))
      if(!token)return false
      stroke={id,token,handle,item:item.id,revision:item.revision,time:0,contact:false}
      return 'pending'
    },
    cancel(handle,reason){if(stroke?.handle===handle)cancel(reason)}
  }))
  ctx.onCleanup(()=>cancel('unload'))
  function advance(dt:number){
    const s=stroke
    if(!s||!(dt>0))return
    // A fresh direction wins even if locomotion has not updated the
    // activity snapshot yet on this contact tick.
    if(moving())return cancel('movement')
    s.time+=dt
    if(!s.contact){
      const item=waiting(s.id),station=c.station(s.id)
      if(!station||item?.id!==s.item||item.revision!==s.revision||s.handle.signal.aborted)return cancel('tray')
      if(s.time<.5-1e-9)return
      s.contact=true
      const gap=station.sample?.(actor,0)?.tip??0
      if(Math.abs(gap)>.020+1e-9)s.handle.report('miss')
      else if(s.handle.report('contact')){
        const success=activity.commit(s.token,{effect(){
          transferring=s.item
          try{return c.collect(actor,s.id,s.item).status==='committed'}finally{transferring=''}
        }})
        if(success)s.handle.report('commit')
        else {s.handle.report('miss');ctx.city.notify(ref('crafting-system.notice.collect-part'))}
      }
      if(stroke===s)activity.recover(s.token)
    }
    if(stroke===s&&s.time>=.6-1e-9){
      stroke=undefined
      activity.finish(s.token)
      s.handle.report('finish')
    }
  }
  return {advance,attached:(id:string)=>!!tray(id),collect(id:string,who:string){
    const item=tray(id)
    return !item||who===actor&&(checking===id||transferring===item.id)
  },time:(id:string)=>stroke?.id===id?stroke.time:undefined,
  flex:(id:string)=>stroke?.id===id&&!stroke.contact?12*Math.min(1,(stroke.time+1e-9)/.35):0,
  detaching:(item:string)=>transferring===item}
}
