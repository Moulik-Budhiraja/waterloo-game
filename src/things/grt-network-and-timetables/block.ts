import type {GRT} from './index.ts'
type Call=ReturnType<GRT['trip']>[number]
export type Rider={id:string,ready:number,exit?:boolean,assisted?:boolean,ramp?:boolean,support?:string,valid?:boolean,to?:string}
type Event={at:number,state:string,call:string,run:string,vehicle:string,generation:number,id?:string,reason?:string}
export type Block={
  calls:Call[],vehicle:string,at:number,generation:number,index:number,capacity:number,
  queue:Rider[],aboard:string[],receipts:string[],events:Event[],
  phase:'arrived'|'opening'|'opened'|'closing'|'sealed'|'waitingForGap'|'departed',
  remaining:number,active:Rider|null,blocked:boolean,merge:boolean,admitting:boolean,
  distance:number,speed:number,departed:number|null,delay:number,clearance:number,
  opening:number,closing:number,quote:number|null,progress:number
}
function emit(b:Block,state:string,id?:string,reason?:string,c=b.calls[b.index]){
  const event:Event={at:b.at,state,call:c.call,run:c.run,vehicle:b.vehicle,generation:b.generation}
  if(id!==undefined)event.id=id
  if(reason!==undefined)event.reason=reason
  b.events.push(event)
}
export function stage(calls:Call[],vehicle:string,at:number,previous?:Call,work=0,capacity=40,aboard:string[]=[]){
  const first=calls[0]
  if(!vehicle||!first||!Number.isSafeInteger(at)||work<0||!Number.isFinite(work)||
    new Set(aboard).size!==aboard.length||aboard.length>capacity||
    calls.some((c,i)=>c.run!==first.run||i&&c.sequence<=calls[i-1].sequence))throw Error('Invalid assignment')
  if(previous&&(!previous.block||previous.block!==first.block||previous.date!==first.date||
    previous.revision!==first.revision||previous.arrival>first.departure||previous.arrival+work>at))
    throw Error('Invalid block '+previous.trip+' to '+first.trip)
  const b:Block={calls,vehicle,at,generation:1,index:0,capacity,queue:[],aboard:[...aboard],receipts:[],events:[],
    phase:'arrived',remaining:0,active:null,blocked:false,merge:true,admitting:true,distance:0,speed:0,
    departed:null,delay:0,clearance:1e6,opening:1000,closing:1000,quote:null,progress:0}
  if(previous){
    b.at=previous.arrival
    emit(b,'finished',undefined,undefined,previous)
    emit(b,'repositioning',undefined,undefined,previous)
    b.at+=work
    if(b.at<first.departure)emit(b,'layover')
    b.at=at
  }
  for(const state of ['assigned','approaching','arrived'])emit(b,state)
  return b
}
function miss(b:Block,r:Rider,reason:string){
  for(const state of ['denied','missed','replan'])emit(b,state,r.id,reason)
}
export function queue(b:Block,r:Rider){
  if(!r.id||!Number.isSafeInteger(r.ready)||r.ready<b.at||b.aboard.includes(r.id)!==!!r.exit||
    b.active?.id===r.id||b.queue.some(q=>q.id===r.id)||b.events.some(e=>e.id===r.id&&e.state==='missed'))return false
  if(!b.admitting){miss(b,r,'closed');return false}
  // Queue entries become part of the save, including the rider mid-crossing.
  const rider:Rider={id:r.id,ready:r.ready}
  for(const k of ['exit','assisted','ramp','valid'] as const)if(r[k]!==undefined)rider[k]=r[k]
  for(const k of ['support','to'] as const)if(r[k]!==undefined)rider[k]=r[k]
  b.queue.push(rider)
  b.queue.sort((a,c)=>Number(!!c.exit)-Number(!!a.exit)||a.ready-c.ready||a.id.localeCompare(c.id))
  emit(b,'queued',r.id)
  return true
}
export function withdraw(b:Block,id:string){
  const i=b.queue.findIndex(r=>r.id===id)
  if(i<0)return false
  b.queue.splice(i,1);emit(b,'withdrawn',id)
  return true
}
export function confirm(b:Block,id:string,generation:number){
  if(b.generation!==generation||b.active?.id!==id||b.remaining||b.blocked)return false
  if(b.active.exit)b.aboard.splice(b.aboard.indexOf(id),1)
  else{
    b.aboard.push(id)
    b.receipts.push(JSON.stringify([b.calls[b.index].run,id,b.receipts.length+1]))
  }
  emit(b,b.active.exit?'alighted':'boarded',id)
  b.active=null
  return true
}
export const speedLimit=(d:number,terminal=true)=>Math.min(terminal?4:13.89,Math.sqrt(4*Math.max(0,d)))
export function remainingLeg(seconds:number,metres:number,fraction:number){
  return Math.ceil(1000*Math.max(seconds,metres/13.89)*Math.max(0,1-fraction))
}
function drive(b:Block,to:number){
  while(b.at<to&&b.distance<b.clearance&&b.merge){
    const ms=Math.min(1000/60,to-b.at),dt=ms/1000
    const next=Math.min(b.speed+dt,speedLimit(b.clearance-b.distance))
    b.distance=Math.min(b.clearance,b.distance+(b.speed+next)*dt/2)
    b.speed=next;b.at+=ms
  }
  if(!b.merge||b.distance>=b.clearance)b.speed=0
  b.at=to
}
// Work in absolute clock milliseconds. At a tie finish the current crossing,
// then consider people already waiting before making the closing decision.
export function advance(b:Block,to:number){
  if(!Number.isSafeInteger(to)||to<b.at)throw Error('Invalid block cursor')
  const call=b.calls[b.index],due=call.departure,close=due-b.closing
  while(true){
    if(b.phase==='departed'){drive(b,to);return}
    if(b.blocked&&b.phase==='closing'){
      b.phase='opening';b.remaining=b.opening;emit(b,'opening',undefined,'obstruction')
    }
    if(b.blocked&&b.phase!=='opening'){b.at=to;return}
    if(b.remaining){
      const used=Math.min(to-b.at,b.remaining)
      b.remaining-=used;b.at+=used
      if(b.remaining)return
      if(b.active)confirm(b,b.active.id,b.generation)
      else if(b.phase==='opening'){b.phase='opened';emit(b,b.phase)}
      else if(b.phase==='closing'){b.phase='sealed';emit(b,b.phase)}
      continue
    }
    if(b.phase==='arrived'){
      if(to<due-45000){b.at=to;return}
      b.at=Math.max(b.at,due-45000);b.phase='opening';b.remaining=b.opening;emit(b,b.phase)
      continue
    }
    if(b.phase==='opened'){
      const i=b.queue.findIndex(r=>r.ready<=b.at&&(r.ready<b.at||b.at<close||r.ready<close))
      if(i>=0&&b.admitting){
        const r=b.queue.splice(i,1)[0]
        const reason=r.support&&r.support!==call.stop?'support':r.assisted&&!r.ramp?'ramp':
          r.exit?!call.alightable?'drop-off':'':!call.boardable||r.valid===false?'permission':
          r.to&&!b.calls.slice(b.index+1).some(c=>c.stop===r.to&&c.alightable)?'destination':
          b.aboard.length>=b.capacity?'full':''
        if(reason){miss(b,r,reason);continue}
        b.active=r;b.remaining=r.assisted?14000:r.exit?1000:2000
        emit(b,'granted',r.id);emit(b,'crossing',r.id)
        continue
      }
      if(b.at<close){
        if(to===b.at)return
        b.at=Math.min(to,close,...b.queue.map(r=>r.ready))
        continue
      }
      b.admitting=false
      for(const r of b.queue.splice(0))miss(b,r,'closed')
      b.phase='closing';b.remaining=b.closing;emit(b,b.phase)
      continue
    }
    if(to<due){b.at=to;return}
    b.at=Math.max(b.at,due)
    if(!b.merge||b.clearance<=0){
      if(b.phase!=='waitingForGap'){b.phase='waitingForGap';emit(b,b.phase)}
      b.at=to;return
    }
    b.departed=b.at;b.delay=b.at-due;b.phase='departed';emit(b,b.phase)
  }
}
export function forecast(b:Block,remainingMs?:number){
  if(b.blocked||!b.merge||b.clearance<=b.distance&&b.quote===null)return null
  const copy=structuredClone(b)
  if(copy.departed===null){
    copy.clearance=1
    advance(copy,Math.max(copy.at,copy.calls[copy.index].departure)+
      (copy.queue.length+1)*14000+copy.opening+copy.closing)
    if(copy.departed===null)return null
  }
  const c=b.calls[b.index],next=b.calls[b.index+1]
  if(remainingMs===undefined&&b.quote!==null)remainingMs=Math.max(0,b.quote-b.at)
  return {departure:copy.departed,arrival:next?Math.ceil(remainingMs===undefined?
    Math.max(b.at,copy.departed+next.arrival-c.departure):Math.max(b.at,copy.departed)+remainingMs):null}
}
export function handoff(b:Block,generation:number,ready:boolean){
  if(!ready||b.generation!==generation||b.active)return false
  b.generation++;emit(b,'handoff')
  return true
}

// A receiving owner reports the outstanding leg, never elapsed time from a
// second clock. A zero quote is an arrival only at the next ordered call.
export function progress(b:Block,generation:number,call:string,instant:number,fraction:number,remaining:number){
  const next=b.calls[b.index+1]
  if(generation!==b.generation||b.departed===null||next?.call!==call||!Number.isSafeInteger(instant)||
    instant<b.at||!Number.isFinite(fraction)||fraction<b.progress||fraction>1||
    !Number.isFinite(remaining)||remaining<0||(fraction===1)!==(remaining===0))return false
  const quote=Math.ceil(instant+remaining)
  if(b.at===instant&&fraction===b.progress&&b.quote===quote)return false
  b.at=instant;b.progress=fraction
  if(quote!==b.quote){b.quote=quote;emit(b,'prediction',undefined,String(quote),next)}
  if(fraction===1){
    b.index++;b.speed=0;b.distance=0;b.progress=0;b.quote=null;b.departed=null
    b.phase='arrived';b.admitting=next.boardable;emit(b,'arrived')
  }
  return true
}
