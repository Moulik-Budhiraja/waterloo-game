import type {Carrier,Request} from './carrier.ts'
import {coverage,type Location} from './coverage.ts'
import type {network} from './network.ts'

export type Answer=Readonly<{session:number|null,connected:boolean}>
type Lines=ReturnType<typeof network>
type Endpoint={location?:Location,powered?:boolean,open?:boolean,airplane?:boolean,suspended?:boolean}
type Event={type:'disconnected'|'restored',event:string,reason:string,target:string}
export function routing(phone:Carrier,lines:Lines,position:()=>Location){
  const areas=coverage(),endpoints=new Map<string,Endpoint>()
  const calls=new Map<object,Request>(),pending=new Map<object,Request>()
  const occupied=new Set<string>(),ended=new Set<string>(),answered=new Set<object>()
  const expired=new Set<string>()
  const callbacks=new Map<string,{from:string,to:string}>()
  const listeners=new Set<(e:Event)=>void>()
  // Reservations already hold the line. Publish only the answered session,
  // using local identifiers which expose neither party nor their event keys.
  const subscribers=new Set<(state:Answer)=>void>()
  const changes:Answer[]=[]
  let serial=0,dispatching=false,session:{handle:object,id:number}|undefined
  const snapshot=():Answer=>Object.freeze({session:session?.id??null,connected:!!session})
  function changed(){
    changes.push(snapshot())
    if(dispatching)return
    dispatching=true
    try{
      while(changes.length){
        const event=changes.shift()!
        for(const fn of [...subscribers])try{fn(event)}catch{}
      }
    }finally{dispatching=false}
  }
  function listenAnswered(fn:(state:Answer)=>void){
    if(!stopped)subscribers.add(fn)
    try{fn(snapshot())}catch{}
    return ()=>subscribers.delete(fn)
  }
  let stopped=false,placed:Location|undefined
  function notify(e:Event){
    for(const fn of [...listeners])try{fn(Object.freeze(e))}catch{/* independent clients */}
  }
  function reachable(id:string){
    const e=endpoints.get(id)
    return !e||e.powered!==false&&!e.airplane&&!e.suspended&&(!e.location||areas.signal(e.location)>0)
  }
  function permitted(r:Request){
    const id=r.target
    if(!id)return !r.incoming&&r.channel!=='call'
    if(id===r.actor)return false
    if(r.incoming){
      if(!['call','sms','mms'].includes(r.channel))return false
      return !!lines.contact(id,r.actor)||[...callbacks.values()].some(c=>c.from===r.actor&&c.to===id&&lines.available(id,r.actor))
    }
    if(r.channel==='emergency')return id==='911'||id==='emergency'
    if(id==='Kitchener')return true
    return !!lines.contact(r.actor,id)||[...callbacks.values()].some(c=>c.from===id&&c.to===r.actor&&lines.available(c.to,c.from))
  }
  function release(h:object,reason=''){
    const r=calls.get(h)
    if(!r){pending.delete(h);return phone.release(h)}
    calls.delete(h);answered.delete(h);ended.add(r.event)
    occupied.delete(r.actor);occupied.delete(r.target!)
    phone.release(h);phone.activity('call',false)
    if(session?.handle===h){session=undefined;changed()}
    if(reason)notify({type:'disconnected',event:r.event,target:r.target!,reason})
    return true
  }
  function review(reason='unreachable'){
    for(const [h,r] of calls)if(!permitted(r)||phone.can(r)!=='ok'||!reachable(r.target!))release(h,reason)
    for(const [h,r] of pending)if(!permitted(r)||phone.can(r)!=='ok'||r.target&&!reachable(r.target))release(h)
  }
  const off=phone.subscribe(e=>{
    if(e.type==='disconnected'||e.reason==='paired'){
      if(e.reason==='shutdown'||e.reason==='paired'){
        for(const h of [...calls.keys(),...pending.keys()])release(h,e.reason)
      }else review(e.reason)
    }
  })
  const unwatch=lines.subscribe('player',()=>review('permission'))
  function sample(cabin=false){
    if(stopped)return
    const l=placed??position()
    if(cabin&&!placed&&typeof l==='object'&&l.place!=='LIB-desk')phone.reception(0,'lift')
    phone.reception(areas.signal(l))
    if(calls.size||pending.size)review()
  }
  function can(r:Request){
    if(stopped||!permitted(r))return 'unavailable'
    sample()
    const result=phone.can(r)
    if(result!=='ok')return result
    if(r.target&&!reachable(r.target))return 'unreachable'
    if(r.channel==='emergency'&&occupied.has('911'))return 'busy'
    if(r.channel==='call'&&(occupied.has(r.actor)||occupied.has(r.target!)))return 'busy'
    return 'ok'
  }
  function admit(r:Request){
    if(stopped||ended.has(r.event))return 'duplicate'
    sample()
    for(const [h,old] of [...calls,...pending])if(old.event===r.event)
      return old.actor===r.actor&&old.incoming===r.incoming&&old.target===r.target&&old.channel===r.channel&&old.device===r.device&&old.bytes===r.bytes?h:'conflict'
    const reason=can(r)
    if(reason!=='ok')return reason
    if(r.channel==='emergency')for(const [h,call] of calls)if(call.channel!=='emergency')release(h,'emergency')
    const h=phone.admit(r)
    if(typeof h==='string')return h
    if(r.channel==='call'||r.channel==='emergency'){
      calls.set(h,{...r,target:r.target??'911'})
      occupied.add(r.actor);occupied.add(r.target??'911');phone.activity('call',true)
    }else pending.set(h,{...r})
    return h
  }
  function complete(h:object){
    sample()
    const r=calls.get(h)
    if(r){
      if(answered.has(h))return false
      if(!lines.open(r.target!)||endpoints.get(r.target!)?.open===false){release(h,'closed');return false}
      answered.add(h)
      if(r.actor==='player'){session={handle:h,id:++serial};changed()}
      return true
    }
    const req=pending.get(h)
    if(!req||!pending.delete(h)||!phone.complete(h))return false
    ended.add(req.event)
    return true
  }
  function endpoint(id:string,value:Endpoint){
    if(stopped)return
    const before=reachable(id)
    endpoints.set(id,{...endpoints.get(id),...structuredClone(value)})
    review()
    if(!before&&reachable(id)&&lines.contact('player',id))notify({type:'restored',target:id,event:'',reason:'endpoint'})
  }
  function callback(key:string,from:string,to:string,active:boolean){
    if(stopped||!key||expired.has(key))return false
    const old=callbacks.get(key)
    if(old&&(old.from!==from||old.to!==to))return false
    if(active){
      if(!lines.available(to,from))return false
      callbacks.set(key,{from,to})
    }else{expired.add(key);callbacks.delete(key);review('expired')}
    return true
  }
  return {admit,can,complete,release,endpoint,callback,sample,listenAnswered,
    location(l?:Location){placed=structuredClone(l);sample()},
    registerCoverage(...args:Parameters<typeof areas.registerCoverage>){
      if(stopped||!areas.registerCoverage(...args))return false
      sample();return true
    },
    watch(fn:(e:Event)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    busy:(id:string)=>occupied.has(id),
    stop(){stopped=true;off();unwatch();listeners.clear();for(const h of [...calls.keys(),...pending.keys()])release(h);subscribers.clear()}}
}
