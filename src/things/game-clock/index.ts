import {boundary,calendarBook,freeze,integer,iso,key,max,min,offset,resolve,serviceInstant,version,type Addition,type Civil} from './calendar.ts'
import {localKey,name,order,schedule,validateEvent,type Event,type Rules,type Kind} from './schedule.ts'
export type {Rules,Event,Addition,Civil}

export type Request={owner:string,id:string,reason:string,untilMs?:number,durationMs?:number,revision?:number}
export type Receipt={status:'complete'|'interrupted'|'stale'|'refused'|'failed',old:number,requested:number,reached:number,
  revision:number,crossed:Event[],reasons:string[],durable:boolean,error?:string,owner?:string,id?:string,reason?:string}
type Pending={id:string,instant:number,kind?:Kind,reason?:string,payload?:unknown}
type View={now:Civil,live:boolean,read:(owner:string)=>unknown,schedule:(event:Pending)=>void,interrupt:(reason:string)=>void}
export interface Participant<T>{
  due?(from:number,to:number):boolean
  snapshot():T
  nextBoundary(after:number,through:number,draft:T,view:View):Pending|Pending[]|null
  advance(from:number,through:number,draft:T,view:View):void
  reduce(event:Event,draft:T,view:View):void
  validate(draft:T,view:View):boolean|void
  commit(draft:T):void
  restore(snapshot:T):void
}
export type Journal={id:number,priorHome?:string|null,city:Partial<import('../../city-state.ts').Save>,home:import('../../household.ts').Save}
type Saved={dutyStart?:number,journal?:Journal,cursor:number,residual:number,revision:number,selection:'live'|'manual',version:string,
  pending:Event[],receipts:[string,string,Receipt][],retired:[string,number][],transaction:number,once:[string,Rules['once']][]}
export function accepts(value:unknown){
  try{
    const s=value as Saved
    integer(s.cursor);integer(s.revision,0,Number.MAX_SAFE_INTEGER);integer(s.transaction,0,Number.MAX_SAFE_INTEGER)
    if(!Number.isFinite(s.residual)||Math.abs(s.residual)>.5||s.version!==version||!['live','manual'].includes(s.selection))return false
    if(s.dutyStart!==undefined&&(!Number.isFinite(s.dutyStart)||s.dutyStart<0))return false
    if(s.journal){
      const j=s.journal
      integer(j.id,1,s.transaction)
      if(j.priorHome!=null&&typeof j.priorHome!=='string')return false
      if(j.city.clockTransaction!==j.id||j.home.clockTransaction!==j.id||
        !Number.isSafeInteger(j.home.date)||!Number.isFinite(j.home.time)||!Array.isArray(j.city.history)||
        !Number.isFinite(j.city.cash)||!j.city.people)return false
    }
    if(!Array.isArray(s.pending))return false
    for(const rows of [s.receipts,s.retired,s.once]){
      if(!Array.isArray(rows)||new Set(rows.map(row=>row[0])).size!==rows.length)return false
    }
    for(const e of s.pending){validateEvent(e);name(e.owner);key(e.serviceDate);if(e.instant<=s.cursor)return false}
    for(const [id,args,r] of s.receipts){
      if(id!==name(r.owner!)+'/'+name(r.id!)||typeof args!=='string'||!['complete','interrupted'].includes(r.status))return false
      integer(r.old);integer(r.requested,r.old,max);integer(r.reached,r.old,s.cursor)
      integer(r.revision,0,s.revision)
      if(typeof r.durable!=='boolean'||typeof r.reason!=='string'||!r.reason)return false
      if(r.reached>r.requested||!Array.isArray(r.reasons)||!Array.isArray(r.crossed))return false
      if(!r.reasons.every(x=>typeof x==='string')||r.status==='interrupted'!==!!r.reasons.length)return false
      for(const event of r.crossed){
        validateEvent(event);name(event.owner);key(event.serviceDate);integer(event.instant,r.old+1,r.reached)
      }
    }
    for(const [id,n] of s.retired){name(id);integer(n,0,Number.MAX_SAFE_INTEGER)}
    for(const [qualified,once] of s.once){
      const [owner,id]=qualified.split('/')
      if(!Array.isArray(once)||qualified!==owner+'/'+id)return false
      schedule(calendarBook(),name(owner),name(id),{once})
    }
    return true
  }catch{return false}
}
export function createClock(initial:number,options:{saved?:Saved,checkpoint?:(record:Saved)=>boolean,
  fault?:(phase:string,owner:string)=>void,calendarId?:string}={}){
  const saved=structuredClone(options.saved)
  if(saved&&!accepts(saved))throw TypeError('Invalid clock save')
  const book=calendarBook()
  let recent:Civil|undefined
  function copyList<T>(items:T[]){
    const copy=items.length?items.slice():[]
    Object.freeze(copy)
    return copy
  }
  function at(t:number,id=options.calendarId??'uw'):Civil{
    // Environment readers often project the same instant dozens of times.
    // Reuse the Toronto offset and calendar calculation, but keep each
    // caller's frozen record and lists independent.
    if(recent&&recent.instant===t&&recent.calendarId===id){
      const {holidays,observances,extra}=recent
      return Object.freeze({...recent,holidays:copyList(holidays),observances:copyList(observances),extra:copyList(extra)})
    }
    return recent=book.at(t,id)
  }
  let current=at(saved?.cursor??initial),revision=saved?.revision??0,residual=saved?.residual??0
  let transaction=saved?.transaction??0,busy=false,closed=false,exhausted=current.instant===max
  let pending:Event[]=structuredClone(saved?.pending??[]).map(freeze)
  const registrations=new Map<string,ReturnType<typeof schedule>>()
  const precise=new Set<ReturnType<typeof schedule>>(),seconds=new Set<ReturnType<typeof schedule>>()
  const savedOnce=new Map(saved?.once)
  const participants=new Map<string,Participant<any>>()
  const listeners=new Map<string,(message:Event|Receipt)=>void>()
  const receipts=new Map<string,[string,Receipt]>(saved?.receipts.map(([id,args,r])=>[id,[args,freeze(r)]]))
  const retired=new Map(saved?.retired),previews=new Map<string,[string,Receipt,number]>()
  function save():Saved{
    return structuredClone({cursor:current.instant,residual,revision,selection:saved?.selection??'live',version,
      pending,transaction,retired:[...retired],receipts:[...receipts].map(([id,[args,r]])=>[id,args,r]),
      once:[...savedOnce]})
  }
  function guard(){
    if(closed||busy)throw Error(closed?'Stopped clock':'Reentrant clock operation')
  }
  let inputs=0
  function change(){revision++;inputs++;recent=undefined;current=at(current.instant)}
  function install<T>(map:Map<string,T>,id:string,value:T,onChange=change){
    guard()
    if(map.has(id))throw TypeError('Duplicate registration '+id)
    map.set(id,value);onChange()
    return ()=>{
      if(closed||map.get(id)!==value)return
      if(map!==listeners)guard()
      map.delete(id);onChange()
    }
  }
  function registerCalendar(owner:string,records:Addition[]){
    for(const r of records){
      key(r.date)
      if(r.teachingWeekday!==undefined)integer(r.teachingWeekday,0,6)
    }
    return install(book.additions,name(owner),freeze(structuredClone(records)))
  }
  function registerSchedule(owner:string,id:string,rules:Rules){
    const q=name(owner)+'/'+name(id)
    const entry=schedule(book,owner,id,{...rules,once:rules.once??savedOnce.get(q)},{cacheHours:true})
    return install(registrations,q,entry,()=>{
      if(registrations.has(q)){
        if(entry.resolution<60000)seconds.add(entry)
        if(entry.resolution===1)precise.add(entry)
      }else{
        seconds.delete(entry);precise.delete(entry)
      }
      if(registrations.has(q)&&entry.once.length)savedOnce.set(q,entry.once)
      else savedOnce.delete(q)
      change()
    })
  }
  function lookup(q:string){
    const entry=registrations.get(q)
    if(!entry)throw RangeError('Unknown schedule '+q)
    return entry
  }
  function notify(message:Event|Receipt){
    for(const [owner,fn] of [...listeners])if(listeners.get(owner)===fn){
      try{fn(message)}catch(error){console.error(owner,error)}
    }
  }
  function run(request:Request,preview=false,tickResidual?:number):Receipt{
    guard()
    const tick=tickResidual!==undefined,old=current.instant
    const {owner,id,reason,untilMs,durationMs}=request
    const q=name(owner)+'/'+name(id),args=JSON.stringify([reason,untilMs,durationMs])
    if(typeof reason!=='string'||!reason||(untilMs===undefined)===(durationMs===undefined))throw TypeError('Invalid request')
    if(durationMs!==undefined)integer(durationMs,1,max-min)
    if(untilMs!==undefined)integer(untilMs)
    const prior=!tick&&receipts.get(q)
    if(prior){
      if(prior[0]!==args)throw TypeError('Reused request')
      return prior[1]
    }
    if(!tick&&retired.has(owner)&&Number(id)<=retired.get(owner)!)throw RangeError('Retired request')
    if(request.revision!==undefined)integer(request.revision,0,Number.MAX_SAFE_INTEGER)
    const requested=integer(untilMs??old+durationMs!,old,max)
    const base={old,requested,reached:old,revision,owner,id,reason,durable:false,crossed:[] as Event[],reasons:[] as string[]}
    if(old===requested&&request.revision===undefined){
      const r=freeze({...base,status:'complete' as const})
      if(!preview&&!tick)receipts.set(q,[args,r])
      return r
    }
    busy=true
    let culprit=owner
    const originals=new Map<string,unknown>(),drafts=new Map<string,any>()
    try{
      const group=[...participants].filter(([,p])=>!p.due||p.due(old,requested)).sort(([a],[b])=>a<b?-1:1)
      for(const [who,p] of group){
        culprit=who
        const original=structuredClone(p.snapshot())
        originals.set(who,original);drafts.set(who,structuredClone(original))
      }
      // Most frames stay inside one second. Appointments and opening
      // hours cannot fire there, but predicates and absolute deadlines
      // can. Use the same alignment rules as a single schedule query.
      const schedules=book.additions.size||Math.floor(old/60000)!==Math.floor(requested/60000)?
        registrations.values():Math.floor(old/1000)!==Math.floor(requested/1000)?seconds:precise
      const queue:Event[]=[]
      for(const s of schedules)for(const e of s.between(old,requested))queue.push(e)
      queue.sort(order)
      let future=pending.slice(),index=0,cursor=old,now=current
      const crossed:Event[]=[],reasons:string[]=[]
      const seen=new Set<string>()
      function make(who:string,e:Pending):Event{
        integer(e.instant,cursor+1,max)
        const event={...structuredClone(e),owner:who,kind:e.kind??'deadline',start:e.instant,end:e.instant,
          source:who,serviceDate:iso(localKey(e.instant))}
        validateEvent(event)
        return freeze(event)
      }
      function view(who:string):View{
        return {now,live:tick,read:id=>freeze(structuredClone(drafts.get(id))),
          schedule:e=>{future.push(make(who,e))},interrupt:r=>{if(!r)throw Error('Missing reason');reasons.push(r)}}
      }
      // Split continuous participant work at Toronto midnight and offset transitions.
      // Empty clocks need no calendar callbacks, even for multi-year waits.
      function calendarStop(){
        if(!group.length||requested-cursor<60000-now.millisecond-now.second*1000)return requested
        const midnight=now.dayKey===localKey(max)?max:boundary(iso(now.dayKey+1),0)
        const end=Math.min(midnight,requested)
        if(offset(end)===now.offset)return end
        let lo=cursor,hi=end
        while(hi-lo>1){
          const mid=Math.floor((lo+hi)/2)
          if(offset(mid)===now.offset)lo=mid
          else hi=mid
        }
        return hi
      }
      let stop=calendarStop()
      while(cursor<requested&&!reasons.length){
        const dynamic:Event[]=[]
        for(const [who,p] of group){
          culprit=who
          const next=p.nextBoundary(cursor,requested,drafts.get(who),view(who))
          if(next)for(const e of Array.isArray(next)?next:[next])dynamic.push(make(who,e))
        }
        let t=Math.min(stop,queue[index]?.instant??Infinity)
        for(const e of [...future,...dynamic])t=Math.min(t,e.instant)
        const due=[...future,...dynamic].filter(e=>e.instant===t)
        future=future.filter(e=>e.instant!==t)
        while(queue[index]?.instant===t)due.push(queue[index++])
        const from=cursor
        cursor=t;now=at(t)
        if(t===stop&&t<requested)stop=calendarStop()
        for(const [who,p] of group){
          culprit=who;options.fault?.('advance',who)
          p.advance(from,t,drafts.get(who),view(who))
        }
        for(const event of due.sort(order)){
          const {owner:who,id,serviceDate,kind}=event
          const identity=JSON.stringify([who,id,serviceDate,kind,t])
          if(seen.has(identity))continue
          seen.add(identity);crossed.push(event)
          culprit=who
          const adapter=participants.get(who)
          if(adapter){
            options.fault?.('reduce',who)
            adapter.reduce(event,drafts.get(who),view(who))
          }
          if(kind==='interrupt'||event.reason)reasons.push(event.reason??id)
        }
      }
      for(const [who,p] of group){
        culprit=who;options.fault?.('validate',who)
        if(p.validate(drafts.get(who),view(who))===false)throw Error('Invalid draft')
      }
      const result:Receipt=freeze({...base,reached:cursor,status:reasons.length?'interrupted':'complete',crossed,reasons})
      if(preview){previews.set(q,[args,result,inputs]);return result}
      if(request.revision!==undefined){
        const prior=previews.get(q)
        if(!prior||prior[0]!==args||prior[1].revision!==request.revision||prior[2]!==inputs||
          JSON.stringify([prior[1].crossed,prior[1].reasons])!==JSON.stringify([crossed,reasons])){
          previews.set(q,[args,result,inputs])
          return freeze({...result,status:'stale'})
        }
      }
      if(old===requested)return result
      try{
        for(const [who,p] of group){
          culprit=who;options.fault?.('commit',who);p.commit(drafts.get(who))
        }
      }catch(error){
        for(const [who,p] of group.slice().reverse())try{p.restore(originals.get(who))}catch(e){console.error(who,e)}
        throw error
      }
      current=now;pending=future;revision++;transaction++
      if(tick)residual=tickResidual
      let committed=freeze({...result,revision})
      if(!tick){
        previews.delete(q)
        receipts.set(q,[args,committed])
        try{
          if(options.checkpoint?.(save())){
            committed=freeze({...committed,durable:true})
            receipts.set(q,[args,committed])
          }
        }catch{/* A later host flush retries the committed state. */}
      }
      for(const event of crossed)notify(event)
      notify(committed)
      return committed
    }catch(error){
      return freeze({...base,status:'failed',error:culprit+': '+String(error)})
    }finally{busy=false}
  }
  // Keep a compensated fractional carry instead of adding sub-ms ticks to a large epoch.
  let compensation=0
  function step(seconds:number,snap=false){
    guard()
    if(!Number.isFinite(seconds)||seconds<0||seconds*1000>Number.MAX_SAFE_INTEGER)throw RangeError('Invalid elapsed time')
    if(!seconds||snap||exhausted||current.instant===max)return
    const increment=seconds*1000-compensation
    const elapsed=residual+increment,ms=Math.round(elapsed)
    const correction=(elapsed-residual)-increment
    if(!ms){residual=elapsed;compensation=correction;return}
    const untilMs=Math.min(max,current.instant+ms)
    const result=run({owner:'clock',id:'tick',reason:untilMs===max?'exhaustion':'tick',untilMs},false,elapsed-ms)
    if(result.status!=='failed')compensation=correction
    if(current.instant===max)exhausted=true
    return result
  }
  function nextOccurrence(date:string,minute:number,after:number){
    integer(after)
    for(let k=Math.max(key(date),localKey(after));k<=localKey(max);k++){
      const matches=resolve(iso(k),minute)
      const t=(matches.length?matches:[boundary(iso(k),minute)]).find(t=>t>after)
      if(t!==undefined)return t
    }
    return null
  }
  return {now:()=>current,at,resolve,serviceInstant,boundary,nextOccurrence,calendar:book.calendar,
    registerCalendar,registerSchedule,step,save,get revision(){return revision},get transaction(){return transaction},
    participate:<T>(owner:string,p:Participant<T>)=>install(participants,name(owner),p),
    subscribe:(owner:string,fn:(message:Event|Receipt)=>void)=>install(listeners,name(owner),fn,()=>{}),
    active:(q:string,t=current.instant)=>lookup(q).active(t),next:(q:string,t=current.instant)=>lookup(q).next(t),
    between:(q:string,from:number,through:number)=>lookup(q).between(from,through),
    preview:(r:Request)=>run(r,true),skip:(r:Request)=>run(r),invalidate(){guard();change()},
    acknowledge(owner:string,sequence:number){
      guard();integer(sequence,0,Number.MAX_SAFE_INTEGER)
      retired.set(name(owner),Math.max(retired.get(owner)??0,sequence))
      for(const [q,[,r]] of receipts)if(r.owner===owner&&Number(r.id)<=sequence)receipts.delete(q)
    },
    stop(){
      if(closed)return
      guard();closed=true;listeners.clear();participants.clear();registrations.clear();seconds.clear();precise.clear();previews.clear();book.clear()
      recent=undefined
    }}
}
export type GameClock=ReturnType<typeof createClock>
