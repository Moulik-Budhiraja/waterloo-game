import type {Residents,Change} from '../resident-model/index.ts'
import type {Action,Decision,Geometry,Offer,Query} from './index.ts'

export type Receipt='pending'|'rejected'|{id:string,meal?:boolean}
export type Sample={token:string,offer:Offer,originYaw:number,workMs?:number,ms:number,step:number,load:number,phase:string}
export type Driver={controlled?:()=>boolean,sample:(pose:Sample)=>boolean,stop:()=>void}
type Phase='approaching'|'entering'|'contact'|'active'|'exitBlocked'|'exiting'|'recovering'|'physics'|'released'
type Run={token:string,offer:Offer,query:Omit<Query,'route'>,phase:Phase,start:number,since:number,
  pending:boolean,done:boolean,step:number,load:number,recoverFrom:number,cursor:number,expected:number}
export type Save={time:number,runs:Run[],streams:[string,number,string][]}
export function accepts(data:unknown):data is Save{
  const x=data as Save,num=(v:number)=>Number.isFinite(v)&&v>=0
  const list=(xs:string[])=>Array.isArray(xs)&&xs.length>0&&xs.every(v=>typeof v==='string'&&!!v)&&new Set(xs).size===xs.length
  const frame=(f:Offer['frame'])=>f&&[f.x,f.y,f.z,f.yaw].every(Number.isFinite)
  return !!x&&num(x.time)&&Array.isArray(x.streams)&&x.streams.every(v=>Array.isArray(v)&&v.length===3&&typeof v[0]==='string'&&Number.isSafeInteger(v[1])&&v[1]>0&&typeof v[2]==='string')&&
    Array.isArray(x.runs)&&new Set(x.runs.map(row=>row?.token)).size===x.runs.length&&x.runs.every(r=>r&&typeof r.token==='string'&&typeof r.query?.actor==='string'&&
      ['approaching','entering','contact','active','exitBlocked','exiting','recovering','physics','released'].includes(r.phase)&&
      [r.start,r.since,r.step,r.load,r.recoverFrom,r.cursor,r.expected].every(num)&&r.start<=r.since&&r.since<=x.time&&
      typeof r.pending==='boolean'&&typeof r.done==='boolean'&&typeof r.offer?.key==='string'&&typeof r.offer.verb==='string'&&
      list(r.offer.slots)&&list(r.offer.resources)&&(!r.query.group||list(r.query.group))&&frame(r.offer.frame)&&frame(r.query.origin)&&
      num(r.offer.distance)&&r.offer.distance<=1.77&&num(r.offer.total)&&Number.isSafeInteger(r.offer.stay)&&r.offer.stay>0&&
      Number.isSafeInteger(r.cursor)&&r.step<=1&&r.load<=1&&r.recoverFrom<=1)
}
const owner='smart-object-actions'
type Hooks={
  action:(o:Offer)=>Action|undefined,geometry:(o:Offer)=>Geometry|undefined,alive:(id:string)=>boolean,
  publish:(r:Run,phase:string,ms:number,detail?:{reason?:string,marker?:string,cycle?:number,receipt?:string})=>void,
  release:(token:string,time:number)=>void,acquire:(r:Run)=>boolean
}
export function timeline(residents:Residents,checkpoint:()=>void|boolean,h:Hooks){
  const runs=new Map<string,Run>(),drivers=new Map<string,Driver>()
  const awaitingWrite=new Set<string>()
  let now=0
  function attach(actor:string,driver:Driver){
    drivers.get(actor)?.stop()
    drivers.set(actor,driver)
    return ()=>{if(drivers.get(actor)===driver){drivers.delete(actor);driver.stop()}}
  }
  function commitFact(r:Run,phase:string,receipt?:{id:string,meal?:boolean}){
    const id=r.query.actor
    const prior=residents.fact(id,owner,'attempt') as {token:string,phase:string}|undefined
    if(prior?.token===r.token&&prior.phase===phase)return true
    const changes:Change[]=[{kind:'fact',provider:owner,key:'attempt',version:1,id,value:{token:r.token,phase,receipt:receipt?.id??null}}]
    if(r.query.fallback&&(phase==='reserved'||residents.current(id)?.activity?.decision===r.token)){
      const start=residents.minute()
      changes.push({kind:'activity',id,value:{decision:r.token,reason:phase,place:r.offer.key,goal:r.offer.verb,obstacle:'',start,end:phase==='reserved'?null:start}})
    }
    if(receipt?.meal)changes.push({kind:'relief',id,need:'hunger',amount:360})
    for(let i=0;i<2;i++){
      const person=residents.get(id)
      if(!person||person.death!==undefined)return false
      const result=residents.commit(owner,residents.serial(owner)+1,{[id]:r.expected},changes)
      r.expected=residents.get(id)!.revision
      if(result.status!=='stale')return result.status==='committed'
    }
    return false
  }
  function phase(r:Run,p:Phase,t:number){
    r.phase=p;r.since=t
    h.publish(r,p,t)
  }
  function release(r:Run,t:number){
    if(r.phase==='released')return
    r.phase='released';r.since=t
    drivers.get(r.query.actor)?.stop()
    if(!r.pending)runs.delete(r.token)
    h.release(r.token,t);checkpoint()
  }
  function depart(r:Run,t:number){
    const g=h.geometry(r.offer)
    if(!g?.ready()){release(r,t);return}
    if(r.phase!=='exitBlocked')h.action(r.offer)?.end?.(r.token,{...r.query,route:()=>r.offer.distance})
    const clear=g.clear(r.offer.slots,r.offer.approach,'exit')
    if(clear)phase(r,'exiting',t)
    else if(r.phase!=='exitBlocked')phase(r,'exitBlocked',t)
  }
  function interrupt(r:Run,t:number,reason:string,physics=false){
    if(r.phase==='released'||r.phase==='physics')return
    if(!r.done&&!r.pending&&!['exitBlocked','exiting','recovering'].includes(r.phase)){
      const early=['entering','approaching'].includes(r.phase)
      const outcome=early&&reason==='cancel'?'cancelled':early&&reason==='miss'?'missed':'interrupted'
      commitFact(r,outcome);h.publish(r,outcome,t,{reason})
      if(!physics&&early){
        if(t===r.start)release(r,t)
        else {r.recoverFrom=r.load;phase(r,'recovering',t)}
      }else if(!physics)depart(r,t)
    }
    if(physics){
      drivers.get(r.query.actor)?.stop()
      phase(r,'physics',t)
      if(!drivers.has(r.query.actor))release(r,t)
    }
    checkpoint()
  }
  function settle(token:string,result:Receipt,t=now){
    const r=runs.get(token)
    if(!r?.pending||result==='pending')return false
    if(result!=='rejected'&&!result.id)return false
    const p=result==='rejected'?'interrupted':'completed'
    const receipt=result!=='rejected'&&h.action(r.offer)?.result?result:undefined
    if(!commitFact(r,p,receipt))return false
    r.pending=false;r.done=true
    h.publish(r,p,t,result==='rejected'?{reason:'rejected'}:{receipt:receipt?.id})
    if(r.phase==='released')runs.delete(token)
    if(checkpoint()===false)awaitingWrite.add(r.query.actor)
    return true
  }
  function finish(r:Run,a:Action,t:number){
    r.pending=true
    const durable=checkpoint()!==false
    let result:Receipt='pending'
    try{if(!a.result)result={id:r.token};else if(durable)result=a.result(r.token,'commit',r.query.actor)}
    catch(error){console.warn('Pending owner receipt',r.token,error)}
    if(!settle(r.token,result,t))h.publish(r,'pending',t)
    depart(r,t);checkpoint()
  }
  function sample(r:Run,t:number,step:number,load:number,workMs?:number){
    const driver=drivers.get(r.query.actor)
    if(driver&&!driver.sample({token:r.token,offer:structuredClone(r.offer),originYaw:r.query.origin.yaw,ms:t,phase:r.phase,step,load,workMs}))return false
    r.step=step;r.load=load
    return true
  }
  function advance(r:Run,end:number){
    const o=r.offer,a=h.action(o),g=h.geometry(o)
    if(r.phase==='released'||r.phase==='physics')return
    if(drivers.get(r.query.actor)?.controlled?.()){interrupt(r,end,'physics',true);return}
    if(!a||!g?.ready()){interrupt(r,end,'support',true);return}
    const q={...r.query,route:()=>o.distance},align=o.total-a.entry.ms-o.stay-a.exit.ms
    const entry=r.start+align,active=entry+a.entry.ms,contact=entry+(a.entry.markers.contact??a.entry.ms)
    const marks=Object.entries(a.loop.markers)
    if(q.deadlineMinute!==undefined&&residents.minute()>=q.deadlineMinute&&end<r.start+o.total)interrupt(r,end,'deadline')
    if(!h.alive(q.actor)||a.permit(q)!==true||a.available&&!a.available(q,o.key)||a.continue&&!a.continue(q))interrupt(r,end,'access')
    while(runs.has(r.token)){
      const p=r.phase
      if(p==='exitBlocked'){depart(r,end);if(r.phase==='exitBlocked')return;checkpoint();continue}
      if(p==='recovering'){
        const t=Math.min(end,r.since+100),u=(t-r.since)/100
        sample(r,t,r.step,r.recoverFrom*(1-u))
        if(u>=1)release(r,t)
        return
      }
      if(p==='exiting'){
        const elapsed=Math.min(end-r.since,a.exit.ms),unload=a.exit.markers.unload??a.exit.ms
        if(r.load>0&&elapsed>=unload){
          sample(r,r.since+unload,1,0);h.publish(r,'unload',r.since+unload)
        }
        a.exit.sample?.(elapsed)
        sample(r,r.since+elapsed,elapsed<=unload?1:(a.exit.ms-elapsed)/(a.exit.ms-unload),Math.max(0,1-elapsed/unload))
        if(elapsed>=a.exit.ms)release(r,r.since+a.exit.ms)
        return
      }
      if(p==='approaching'){
        const t=Math.min(end,entry)
        if(!g.clear(o.slots,o.approach,'approach')||!sample(r,t,(t-r.start)/align,0)){interrupt(r,t,'route');return}
        if(t<entry)return
        phase(r,'entering',entry)
      }else if(p==='entering'||p==='contact'){
        const at=p==='entering'?contact:active,t=Math.min(end,at)
        a.entry.sample?.(t-entry)
        if(!g.clear(o.slots,o.approach,'contact')||!sample(r,t,1,t>=contact?1:(t-entry)/(contact-entry))){interrupt(r,t,'miss');return}
        if(t<at)return
        phase(r,p==='entering'?'contact':'active',t)
      }else if(p==='active'){
        const cycle=Math.floor(r.cursor/marks.length),mark=marks[r.cursor%marks.length]
        const next=mark?cycle*a.loop.ms+mark[1]:Infinity
        const elapsed=Math.min(end-active,next,o.stay),t=active+elapsed
        a.loop.sample?.(elapsed%a.loop.ms)
        if(!g.clear(o.slots,o.approach,'contact')||!sample(r,t,1,1,elapsed)){interrupt(r,t,'lost fit');return}
        if(a.work&&!a.work(r.token,q,o,elapsed,elapsed===next?mark[0]:undefined,cycle)){interrupt(r,t,'work fit');return}
        if(elapsed===next){r.cursor++;h.publish(r,'work',t,{marker:mark[0],cycle})}
        else if(elapsed===o.stay)finish(r,a,t)
        else return
      }else return
      checkpoint()
    }
  }
  function reconcile(token:string){
    const r=runs.get(token)
    if(!r?.pending)return false
    try{return settle(token,h.action(r.offer)?.result?.(token,'query',r.query.actor)??'pending')}
    catch(error){console.warn('Owner not ready',token,error);return false}
  }
  return {attach,settle,reconcile,
    busy(actor:string){
      if(awaitingWrite.has(actor)&&checkpoint()!==false)awaitingWrite.delete(actor)
      return awaitingWrite.has(actor)||[...runs.values()].some(r=>r.query.actor===actor&&r.pending)
    },
    start(token:string,d:Decision,offer:Offer,t:number){
      const {route,...query}=d.query
      const r:Run={token,query,offer,phase:'approaching',since:t,start:t,pending:false,done:false,step:0,load:0,recoverFrom:0,cursor:0,expected:residents.get(query.actor)!.revision}
      runs.set(token,r);commitFact(r,'reserved');phase(r,'approaching',t);advance(r,t);checkpoint()
    },
    update(t:number){now=t;for(const r of [...runs.values()])advance(r,t)},
    cancel(token:string,t=now,reason='cancel'){
      const r=runs.get(token)
      if(!r)return false
      const a=h.action(r.offer)
      if(r.phase==='active'&&a?.earlyExit===reason&&!a.result&&h.alive(r.query.actor)&&h.geometry(r.offer)?.ready()){
        finish(r,a,t)
      }else interrupt(r,t,reason,reason==='physics'||reason==='support')
      return true
    },
    cleared(token:string){const r=runs.get(token);if(r?.phase==='physics')release(r,now)},
    snapshot:()=>structuredClone([...runs.values()]),
    restore(save:Save){
      now=save.time
      for(const r of structuredClone(save.runs)){
        runs.set(r.token,r)
        const a=h.action(r.offer)
        if(r.pending){
          const fact=residents.fact(r.query.actor,owner,'attempt') as {token:string,phase:string,receipt:string}|undefined
          if(fact?.token===r.token&&['completed','interrupted'].includes(fact.phase)){r.pending=false;r.done=true}
          else if(a&&!a.result)settle(r.token,{id:r.token})
          else reconcile(r.token)
        }
        if(r.phase==='active'&&(r.pending||r.done)){r.phase='exiting';r.since=now}
        if(r.phase==='released'){if(!r.pending)runs.delete(r.token);continue}
        if(!h.acquire(r)){
          if(!r.done&&!r.pending){commitFact(r,'interrupted');h.publish(r,'interrupted',now)}
          if(r.pending)r.phase='released'
          else runs.delete(r.token)
          continue
        }
        if(r.phase==='physics')release(r,now)
        else advance(r,now)
      }
    },
    stop(){for(const d of drivers.values())d.stop();drivers.clear();runs.clear()}
  }
}
