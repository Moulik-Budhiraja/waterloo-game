import type {Furniture,Evidence} from '../furniture-asset-contract/index.ts'
import {approach,smooth} from '../furniture-interactions/motion.ts'
import type {Frame} from './index.ts'
import type {Handle} from '../interaction-arbitration/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'

type Ticket=NonNullable<ReturnType<Furniture['reserve']>['token']>
export type Joint={stroke:number,goal:number}
export function ready(frame:Frame,j:Joint,target:string){
 if(frame==='futon')return target==='operate'||j.stroke===j.goal&&(target==='lie'?j.stroke===800:j.stroke===0)
 if(frame==='recliner')return target==='operate'?j.stroke>0:j.stroke===0
 return true
}
export function tracks(frame:Frame,{stroke:t}:Joint){
 const chair=frame==='recliner',k=smooth(t,480),b=smooth(t-480,660)
 return {extension:chair?838*k:0,slide:chair?300*b:430*smooth(t,400),angle:chair?12+38*b:90*smooth(t-400,400)}
}
type Phase='enter'|'rest'|'shift'|'reverse'|'exit'|'return'|'miss'|'withdraw'
type Load={actor:string,ticket:Ticket,phase:Phase,t:number,A:number,loaded:boolean,travel:number,next?:Ticket,
 end?:number,sleep?:()=>void,handle?:Handle,token?:string,original:string,committed?:boolean}
export type RestTerms={location:string,exposure:string,window:[number,number],wakeRoute:string}
export type Hooks={
 evidence:(actor:string,target:string)=>Evidence
 clear:(actor:string,target:string,path:'entry'|'exit'|'alternative'|'shift'|'reverse'|'operate')=>boolean
 fitted:(actor:string,target:string)=>boolean
 takeover:(actor:string)=>boolean
 activity?:PlayerActivity
 sound?:(event:string,target:string)=>void
 terms?:(actor:string)=>RestTerms|undefined
 sleep?:(support:RestTerms&{id:string,actor:string,target:string,serial:number,spaces:readonly string[]},wake:()=>void)=>(()=>void)|undefined
}
export function controller(api:Furniture,id:string,frame:Frame,j:Joint,h:Hooks,checkpoint=()=>{}){
 const loads=new Map<string,Load>(),lost=new Set<string>()
 const events:{time:number,event:string,actor:string,target:string}[]=[]
 let time=0
 const off=api.subscribe({id},e=>{for(const t of e.invalidated)lost.add(t.operation)})
 function emit(l:Load,event:string){
  events.push({time,event,actor:l.actor,target:l.ticket.target})
  if(events.length>256)events.shift()
  if((frame==='recliner'||frame==='futon')&&['finish','cancel','handoff'].includes(event))checkpoint()
  if(['contact','commit','finish','cancel','miss'].includes(event))l.handle?.report(event as Parameters<Handle['report']>[0])
  if(event==='commit')l.committed=true
  if(event==='commit'&&l.token)h.activity?.commit(l.token,{seat:l.phase==='exit'?null:l.ticket.target==='operate'?undefined:id+'/'+l.ticket.target})
  if(event==='cancel'||event==='finish'){
   if(l.token)h.activity?.finish(l.token)
   l.token=undefined;l.handle=undefined
  }
 }
 function reserve(actor:string,target:string){
  const e=h.evidence(actor,target)
  const p=api.points(id,actor,target==='operate'?'use':target==='lie'?'lie':'sit',e).find(p=>p.id===target)
  if(p?.reason!=='ready')return
  return api.reserve({actor,id,target,producer:'sofas-and-armchairs',operation:String(++serial),expected:p.expected},e).token
 }
 function begin(actor:string,target:string,distance=0,end?:number,handle?:Handle){
  if(end!==undefined&&(!Number.isSafeInteger(end)||end<=time)||loads.has(actor)||!Number.isFinite(distance)||distance<0||distance>(handle?.view.touch?2.344:1.77)||!h.clear(actor,target,'entry'))return false
  const ticket=reserve(actor,target)
  if(!ticket)return false
  const a=actor==='player'?h.activity:undefined
  const token=a?.begin(target==='operate'?'use':'sit',{owner:'life',target,hands:target==='lie'?2:target==='operate'?1:0,movement:'cancel-on-move'})
  if(a&&!token){api.release(ticket,'busy');return false}
  const l:Load={actor,original:target,ticket,phase:'enter',t:0,A:approach(distance),loaded:false,travel:0,end,token,handle}
  loads.set(actor,l);emit(l,'begin');return true
 }
 function drop(l:Load,reason:string){
  if(l.next)api.release(l.next,reason)
  api.release(l.ticket,reason)
  loads.delete(l.actor)
 }
 function wake(l:Load,disturbed=false){
  const stop=l.sleep
  if(!stop)return
  l.sleep=undefined
  if(disturbed)stop()
  emit(l,'wake')
 }
 function nap(actor:string){
  const l=loads.get(actor)
  if(!l||lost.has(l.ticket.operation)||!h.evidence(actor,'lie').clear||l.phase!=='rest'||l.ticket.target!=='lie'||!l.committed||l.sleep||!h.clear(actor,'lie','exit'))return false
  const terms=h.terms?.(actor)
  if(!terms||!terms.location||!terms.exposure||!terms.wakeRoute||!terms.window.every(Number.isFinite)||terms.window[1]<=terms.window[0])return false
  l.sleep=h.sleep?.({...structuredClone(terms),id,actor,target:'lie',serial:l.ticket.serial,spaces:l.ticket.spaces},()=>wake(l))
  if(l.sleep)emit(l,'sleep')
  return !!l.sleep
 }
 const canLeave=(l:Load)=>h.clear(l.actor,l.ticket.target,'exit')||h.clear(l.actor,l.ticket.target,'alternative')
 function interrupt(actor:string,handle?:Handle){
  const l=loads.get(actor)
  if(!l)return false
  wake(l,true)
  if(l.phase==='withdraw'||l.phase==='miss'||l.phase==='exit'||l.phase==='return')return false
  if(!l.loaded){drop(l,'cancel');emit(l,'cancel');return true}
  if(l.next){l.phase='reverse';return true}
  if(l.phase==='enter'){l.phase='rest';emit(l,'cancel')}
  const a=actor==='player'?h.activity:undefined
  if(a&&!a.read().seat)a.sync('life',{seat:id+'/'+l.ticket.target})
  if(!canLeave(l))return false
  const token=a?.begin('stand',{owner:'life',target:'stand'})
  if(a&&!token)return false
  Object.assign(l,{phase:'exit',t:0,token,handle})
  emit(l,'begin');return true
 }
 function shift(actor:string,dir:number){
  const l=loads.get(actor)
  if(l?.phase!=='rest'||!/^bay\d+$/.test(l.ticket.target)||Math.abs(dir)!==1)return false
  const dest='bay'+(Number(l.ticket.target.slice(3))+dir)
  if(!h.clear(actor,dest,'shift'))return false
  const next=reserve(actor,dest)
  if(!next)return false
  l.phase='shift';l.next=next;l.t=0;return true
 }
 const confirm=(t:Ticket)=>api.contact(t,{...h.evidence(t.actor,t.target),actor:t.actor,target:t.target,confirmed:h.fitted(t.actor,t.target)}).ok
 function miss(l:Load){
  api.release(l.ticket,'miss');emit(l,'miss');l.phase='miss';l.t=0
 }
 function drive(l:Load,value:number){
  if(value!==j.stroke&&[0,480,1140].includes(value)&&frame==='recliner')h.sound?.('click',l.ticket.target)
  j.stroke=value
 }
 function step(l:Load,dt:number){
  const {actor,ticket}=l,target=ticket.target
  if(l.phase==='miss'||l.phase==='withdraw'){
   if((l.t+=dt)>=(l.phase==='miss'?100:150)){loads.delete(actor);emit(l,'finish')}
   return
  }
  if(lost.has(ticket.operation)){
   if(!l.loaded){interrupt(actor);return}
   wake(l,true)
   if(h.takeover(actor)){
    emit(l,'handoff');drop(l,'physics');emit(l,'cancel')
    if(actor==='player')h.activity?.sync('life',{seat:null})
   }
   return
  }
  if(l.end!==undefined&&time>=l.end){l.end=undefined;interrupt(actor);return}
  if(l.phase==='rest'){
   if(l.sleep&&(!h.evidence(actor,target).clear||!h.terms?.(actor)))wake(l,true)
   return
  }
  if(l.next){
   if(lost.has(l.next.operation)||!h.clear(actor,l.next.target,'shift'))l.phase='reverse'
   if(l.phase==='reverse'){
    if(!h.clear(actor,target,'reverse'))return
    if((l.t-=dt)<=0){api.release(l.next,'cancel');l.next=undefined;l.phase='rest'}
   }else if((l.t+=dt)>=328){
    if(!confirm(l.next)){l.phase='reverse';return}
    api.release(ticket,'exit');l.ticket=l.next;l.next=undefined;l.phase='rest'
    if(actor==='player')h.activity?.sync('life',{seat:id+'/'+l.ticket.target})
    emit(l,'shift')
   }
   return
  }
  if(l.phase==='exit'||l.phase==='return'){
   if(l.phase==='exit'&&!canLeave(l)){emit(l,'miss');l.phase='return'}
   if(l.phase==='return'&&!h.clear(actor,target,'reverse'))return
   l.t=Math.max(0,l.t+(l.phase==='exit'?dt:-dt))
   if(frame==='recliner')drive(l,Math.max(0,l.travel-l.t))
   if(l.phase==='return'&&!l.t){emit(l,'finish');l.phase='rest'}
   else if(l.t>=l.travel+350){
    drop(l,'exit');h.sound?.('release',target);emit(l,'vacated');emit(l,'commit');emit(l,'finish')
   }
   return
  }
  if(!h.clear(actor,target,target==='operate'?'operate':'entry')){interrupt(actor);return}
  const t=(l.t+=dt)-l.A
  if(target==='operate'){
   if(t<150)return
   if(t===150){
    if(!h.fitted(actor,target)){miss(l);return}
    if(frame==='futon'&&j.stroke===j.goal)j.goal=800-j.stroke
    emit(l,'contact');h.sound?.('click',target)
   }else drive(l,j.stroke+Math.sign(j.goal-j.stroke)*Math.min(dt,Math.abs(j.goal-j.stroke)))
   if(j.stroke===j.goal){
    if(!confirm(ticket)){miss(l);return}
    if(frame==='futon')h.sound?.('click',target)
    emit(l,'commit')
    if(frame==='recliner'){l.phase='withdraw';l.t=0}
    else{emit(l,'finish');loads.delete(actor)}
   }
   return
  }
  if(t===250){
   if(!confirm(ticket)){miss(l);return}
   l.loaded=true;emit(l,'contact');h.sound?.('load',target)
   if(target!=='lie'){emit(l,'occupied');emit(l,'commit')}
  }
  if(target==='lie'){
   l.travel=Math.max(0,t-450)
   if(frame==='recliner')drive(l,l.travel)
   if(t===930)emit(l,'knees')
   if(t<1590)return
   emit(l,'occupied');emit(l,'commit')
  }else if(t<450)return
  l.phase='rest';emit(l,'finish')
 }
 function advance(ms:number){
  if(!Number.isSafeInteger(ms)||ms<0)throw RangeError('simulation step')
  // Exact integer marker boundaries even on a long display frame.
  while(ms>0){
   let dt=Math.min(10,ms)
   for(const l of loads.values()){
    const until=(n:number)=>{if(n>0)dt=Math.min(dt,n)}
    if(l.end!==undefined)until(l.end-time)
    if(l.phase==='enter'){
     const t=l.t-l.A
     if(l.ticket.target==='operate'){
      until(150-t)
      if(t>=150)until(Math.abs(j.goal-j.stroke))
     }else for(const marker of [250,450,930,1590])until(marker-t)
    }else if(l.phase==='shift')until(328-l.t)
    else if(l.phase==='return'||l.phase==='reverse')until(l.t)
    else if(l.phase==='exit')for(const marker of [l.travel-480,l.travel,l.travel+350])until(marker-l.t)
    else if(l.phase==='miss'||l.phase==='withdraw')until((l.phase==='miss'?100:150)-l.t)
   }
   ms-=dt;time+=dt
   for(const l of loads.values())step(l,dt)
  }
 }
 function snapshot(){
  return {time,events:[...events],joint:{...j,...tracks(frame,j)},actors:[...loads.values()].map(l=>{
   const exiting=l.phase==='exit'||l.phase==='return',rise=exiting?Math.max(0,l.t-l.travel):0
   const t=l.phase==='enter'?l.t-l.A:450+Math.max(0,l.travel-(exiting?l.t:0))
   const shift=l.next?smooth(l.t,328):0
   return {original:l.original,actor:l.actor,target:l.ticket.target,phase:l.phase,loaded:l.loaded,asleep:!!l.sleep,t,rise,
    weight:l.phase==='miss'?0:smooth(t,250)*(1-smooth(rise,350)),compression:12*smooth(t-250,200)*(1-smooth(rise,150)),
    next:l.next?.target,shift,lift:l.next?149*Math.sin(Math.PI*shift):0}
  })}
 }
 return {begin,advance,interrupt,shift,nap,snapshot,dispose(){off();for(const l of loads.values()){wake(l,true);drop(l,'exit');if(l.token)h.activity?.finish(l.token)}}}
}
let serial=0
