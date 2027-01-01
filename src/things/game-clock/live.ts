import type {Context} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Waterloo,Sky} from '../../weather.ts'
import type {Transit} from '../../transit.ts'
import type {neighbours} from '../../neighbours.ts'
import {createClock,type GameClock,type Journal} from './index.ts'
import {instant,adopt,owners,type StormLookup} from './owners.ts'
import {start} from '../../household.ts'
import {needsHouseholdReload} from '../../local-progress.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {iso} from './calendar.ts'
import {roster} from '../../shifts.ts'
import {load} from '../../supply.ts'
type Link={weather:Waterloo,homes:Awaited<ReturnType<typeof neighbours>>,transit:Transit,qa:boolean,scenario:boolean,
  duty?:()=>number,refresh:()=>void,forecast?:()=>StormLookup}
export const links=new WeakMap<object,Link>()
type Saved=ReturnType<GameClock['save']>
export function install(ctx:Context,link:Link,seed:number){
  const {weather:w,homes,transit,scenario}=link,c=ctx.city,h=homes.s
  const saved=ctx.saved as Saved|undefined
  const store=ctx.get<SaveState>('save-state')
  let manual=saved?saved.selection==='manual':w.choice.minute!==undefined
  let pending:number|undefined,preview:number|undefined,pinTime:number|undefined,legacy=link.qa
  let duty:number|undefined,origin=saved?.dutyStart,exercise=Date.UTC(2026,11,17,12,59,20)
  const receipts=(saved?.receipts??[]).flatMap(([,,r])=>r.owner==='game'?[Number(r.id)]:[])
  let sequence=Math.max(saved?.revision??0,...receipts,...(saved?.retired??[]).map(([owner,n])=>owner==='game'?n:0))
  const gates=new Set<string>()
  const trace:unknown[]=[]
  let journal=saved?.journal,writing=false,recovering=!!journal
  const priorCity=c.state.canSave,priorHome=homes.guard.canSave
  c.state.canSave=homes.guard.canSave=()=>writing||!journal
  ctx.onCleanup(()=>{c.state.canSave=priorCity;homes.guard.canSave=priorHome})
  function conflict(){
    journal=undefined
    needsHouseholdReload.add(c)
    c.notify(fixed('interaction.house.reload'))
    return false
  }
  let overwritten=false
  function flush(){
    if(writing)return
    const snap=store.snapshot('game-clock')
    if(snap.status==='conflict'){
      // Later checkpoints report the same conflict, so say it once.
      journal=undefined
      needsHouseholdReload.add(c)
      if(!overwritten)c.notify(fixed('connections.notice.save-conflict'))
      overwritten=true
      return
    }
    if(!journal)return
    if(snap.status!=='durable'||(snap.record?.data as Saved)?.journal?.id!==journal.id)return
    // Validate before replaying either side. A new tab has already loaded the
    // latest household, so checking its own write permission alone isn't enough.
    if(h.clockTransaction!==journal.id&&(!homes.ownsSave(journal.priorHome)||
      journal.priorHome===undefined&&h.revision>journal.home.revision))return conflict()
    writing=true
    try{
      const d=c.state.data,id=journal.id
      if(d.clockTransaction!==id){
        const previous=d.clockTransaction
        if(recovering)Object.assign(d,journal.city)
        d.clockTransaction=id
        if(!c.state.save())d.clockTransaction=previous
      }
      if(h.clockTransaction!==id){
        const previous=h.clockTransaction,{money,...fields}=journal.home
        if(recovering)Object.assign(h,fields)
        h.clockTransaction=id
        if(!homes.save()){
          h.clockTransaction=previous
          if(!homes.ownsSave(journal.priorHome))return conflict()
        }
      }
      if(d.clockTransaction===id&&h.clockTransaction===id)journal=undefined
    }finally{writing=false}
  }
  ctx.onCleanup(store.watch('game-clock',flush))
  flush()
  recovering=false
  const service=createClock(saved?seed:adopt(seed,c.state.data,h),{saved,checkpoint(record){
    const {learning,employment,supply,picnic,health,cash,history,people,lester,notices}=c.state.data
    if(!homes.ownsSave())return conflict()
    const id=record.transaction
    journal=JSON.parse(JSON.stringify({id,priorHome:homes.savedHome,city:{clockTransaction:id,learning,employment,supply,picnic,health,cash,history,people,lester,notices},
      home:{...h,clockTransaction:id}})) as Journal
    ctx.checkpoint()
    return !journal&&!needsHouseholdReload.has(c)
  }})
  // Each receipt lists every event it crossed. Only the newest can still be asked for.
  const stale=receipts.length>1
  if(stale)service.acknowledge('game',Math.max(...receipts)-1)
  const normal=()=>service.now().instant
  w.choice={...w.choice,minute:manual?service.now().minuteOfDay:undefined}
  let lastDay=-1,midnight=0,previous=0
  const local=()=>active()===normal()?service.now():service.at(active())
  const active=()=>pinTime??(duty!==undefined?Date.UTC(2026,11,17,13)+Math.round(duty*1000):scenario?exercise:normal())
  const project=()=>preview??active()
  const save=()=>({...service.save(),...(link.duty&&origin!==undefined?{dutyStart:origin}:{}),...(journal?{journal}:{}),selection:manual?'manual' as const:'live' as const})
  function publish(jump=false){
    if(ctx.signal.aborted)return
    w.project(project(),jump)
    const r=local()
    if(r.dayKey!==lastDay){
      midnight=service.serviceInstant(r.date,0)
      previous=r.date==='2000-01-01'?midnight-172800000:service.serviceInstant(iso(r.dayKey-1),0)
      lastDay=r.dayKey
    }
    if(c.open)c.refreshClock()
    if(!scenario)transit.syncTime((r.instant-midnight)/1000,r.dayKey,jump,(r.instant-previous)/1000)
    if(jump){c.crowd.next=0;link.refresh()}
  }
  function allowed(){
    return !ctx.signal.aborted&&!c.state.data.custody&&!transit.shift?.aboard&&!transit.trains.some(t=>t.boarded)&&!c.drive.car&&!scenario&&duty===undefined
  }
  function wait(untilMs:number,reason:string){
    if(!allowed()||untilMs<normal()||!Number.isSafeInteger(untilMs)||untilMs>253402318799999)return false
    if(needsHouseholdReload.has(c)||!homes.ownsSave())return conflict()
    const wake=c.mobile?.sleep()
    const prior=manual
    manual=reason==='manual'
    service.acknowledge('game',sequence)
    const receipt=service.skip({owner:'game',id:String(++sequence),untilMs,reason})
    wake?.()
    if(receipt.status!=='complete'&&receipt.status!=='interrupted'){manual=prior;return false}
    pinTime=undefined
    w.set({...w.choice,minute:manual?service.now().minuteOfDay:undefined},false)
    publish(true)
    // Save notices queue while flush runs as a listener, so a new wallet hears
    // that its first save worked too late for the city. Finish the journal now.
    flush()
    if(!journal)ctx.checkpoint()
    return receipt.status==='complete'&&!needsHouseholdReload.has(c)
  }
  function sampleDuty(seconds:number){
    if(ctx.signal.aborted)return
    if(!Number.isFinite(seconds)||seconds<0)throw RangeError('Invalid duty')
    origin??=seconds
    duty=Math.max(seconds,duty??0)
    publish()
  }
  function setDuty(on:boolean){
    if(ctx.signal.aborted)return
    if(on)return
    const elapsed=(duty??0)-(origin??0)
    origin=duty=undefined
    if(elapsed>0)wait(normal()+Math.round(elapsed*1000),'duty')
    else publish(true)
  }
  function ready(){
    if(ctx.signal.aborted)return
    if(stale||needsHouseholdReload.has(c))ctx.checkpoint()
    if(!link.duty&&origin!==undefined&&c.state.data.busDuty){
      duty=c.state.data.busDuty.seconds
      setDuty(false)
    }
  }
  function begin(dt:number,snap:boolean){
    if(ctx.signal.aborted)return
    const from=active()
    if(link.duty)sampleDuty(link.duty())
    if(!snap&&dt>0&&!gates.size&&duty===undefined&&pinTime===undefined){
      if(scenario)exercise+=Math.round(dt*1000)
      else if(!manual)service.step(dt)
    }
    publish()
    const mode=pinTime!==undefined?'pinned':duty!==undefined||scenario?'exercise':manual?'pinned':'clock'
    return {mode,from,to:active(),dt:snap||gates.size?0:dt} as const
  }
  function cancel(){
    if(pending===undefined)return
    pending=preview=undefined
    w.choice={...w.choice,minute:manual?service.now().minuteOfDay:undefined}
    publish(true)
  }
  function resume(){
    const target=pending
    pending=preview=undefined
    if(target!==undefined&&!wait(target,'manual'))w.choice={...w.choice,minute:manual?service.now().minuteOfDay:undefined}
    publish()
  }
  ctx.clock.bind?.(()=>w.value)
  ctx.onCleanup(()=>{
    w.sampleFixture=w.fixture=w.select=w.projection=undefined
    c.stockStamp=c.waitUntil=c.elapse=undefined
    service.stop()
  })
  w.projection=project
  w.sampleFixture=()=>{
    if(legacy&&w.choice.minute===undefined)pinTime=w.wall()
  }
  w.fixture=choice=>{
    if(!legacy)return
    const t=service.at(w.wall())
    pinTime=choice.minute===undefined?undefined:service.boundary(t.date,choice.minute)
  }
  w.select=minute=>{
    const r=service.now()
    if(minute===undefined){
      pending=preview=undefined
      manual=false
      w.set({...w.choice,minute},false)
      if(w.wall()>normal())wait(w.wall(),'live')
      else publish(true)
      return
    }
    pending=preview=minute===r.minuteOfDay?r.instant:service.nextOccurrence(r.date,minute,r.instant)??r.instant
    w.choice={...w.choice,minute}
    w.project(preview,true)
    if(service.at(preview).date!==r.date)document.querySelector<HTMLOutputElement>('#weather output')!.value+=' '+service.at(preview).date
  }
  c.stockStamp=()=>{
    const b=c.state.data.supply
    return b?.epoch===undefined?c.workDay()*1440+Math.floor(c.clock()):b.start+Math.floor((active()-b.epoch)/60000)
  }
  c.waitUntil=(stamp,reason)=>{
    let target:number
    try{target=instant(stamp)}catch{return false}
    if(target>=normal())return wait(target,reason)
    const r=service.now()
    if(Math.floor(stamp/1440)!==r.dayKey)return false
    const second=service.resolve(r.date,stamp%1440).find(t=>t>=normal())
    return second!==undefined&&wait(second,reason)
  }
  c.elapse=(minutes,reason)=>wait(normal()+minutes*60000,reason)
  if(h.time===-10080)h.date=start(service.now()).date
  const remove=owners(service,c,h,()=>w.value.storm,()=>link.forecast?.())
  service.subscribe('live',e=>{
    if(!('kind' in e)&&e.reason!=='tick'&&e.owner!=='game'){manual=false;pinTime=undefined;publish(true)}
    if(link.qa&&('kind' in e||e.reason!=='tick'))trace.push(e)
  })
  if(link.duty)sampleDuty(link.duty())
  publish(true)
  ctx.onCleanup(remove)
  const api={
    live(){ctx.signal.throwIfAborted();legacy=false;return service},
    pin(t:number,sky:Sky){ctx.signal.throwIfAborted();service.at(t);pinTime=t;w.set({...w.choice,sky},false,false);publish(true)},
    unpin(){pinTime=undefined;manual=false;publish(true)},
    sampleDuty,setDuty,gate(id:string,on:boolean){if(on)gates.add(id);else gates.delete(id)},
    history:()=>structuredClone(trace),
    pending:()=>journal?.id,
    seedOwners(data:{shift?:boolean,home?:boolean,picnic?:boolean,stock?:boolean}){
      const r=service.now(),d=c.state.data
      if(data.shift)d.employment={...roster(r.dayKey,r.minuteOfDay),phase:'booked'}
      if(data.home)Object.assign(h,{date:r.dayKey,phase:'planned',time:r.minute,revision:0})
      if(data.picnic)delete d.picnic
      for(const p of c.workers)if(['p0026','p0005','p0016','p0006','p0027'].includes(p.id))p.shift=null
      if(data.stock){delete d.supply;load(c.state,r.dayKey*1440+r.minuteOfDay)}
      service.invalidate()
    }
  }
  return {service,api,begin,resume,cancel,save,ready}
}
