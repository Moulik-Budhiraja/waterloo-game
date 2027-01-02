import {signals} from './signals.ts'
import {serves} from './consumers.ts'
import {advance,attendance,close,deadlines,empty,receive,settle,units,validateLedger,type Controls,type Effect,type Ledger,type Report} from './operations.ts'
import {deliver} from './attendance.ts'
import {route,streets,type Trip} from './network.ts'
export type {Report,Controls,Trip}
import type {GameClock,Rules} from '../game-clock/index.ts'
import {freeze,integer,max,min} from '../game-clock/calendar.ts'
import {amend,edition,type Change,type Session} from './catalogue.ts'
export type {Change,Session}

export const owner='events-calendar',programme=owner+'/programme'
const phases=['scheduled','setting up','open','clearing','released','cancelled'] as const
type Phase=typeof phases[number]
export type Filter=Partial<Pick<Session,'city'|'category'|'series'|'public'|'cost'|'status'>> & {site?:string,phase?:Phase,consumer?:string}
export type Notice={sequence:number,instant:number,id:string,revision:number,cause:string,keys:string[],
  type:'phase'|'revised'|'cue',before:Phase,after:Phase,cue:string|null,
  change?:{priorOpen:number,priorClose:number,open:number,close:number,source:string}}
type Batch={owner:string,revision:number,receipt:string,instant:number,rows:Change[]}
export type Saved={ledger?:Ledger,catalogue:number,seed:number,cursor:number,batches:Batch[],history:Notice[],delivered:number}
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
const sort=(a:Session,b:Session)=>a.open-b.open||compare(a.id,b.id)
function phase(r:Session,t:number):Phase{
  return r.cancelled?'cancelled':t<r.setup?'scheduled':t<r.open?'setting up':t<r.close?'open':t<r.release?'clearing':'released'
}
function matches(r:Session,f:Filter,t:number){
  return Object.entries(f).every(([k,v])=>k==='consumer'?serves(String(v),r):v===(k==='phase'?phase(r,t):r[k as keyof Session]))
}
function index(){
  const rows=new Map<string,Session>(),years=new Set<number>()
  // A wait reads several ranges for each boundary it crosses. Keep the rows by
  // start, each with the latest release so far, so that a range visits its own
  // days and not every season.
  let sorted:{row:Session,start:number,latest:number}[]|undefined
  function range(from:number,until:number){
    if(!sorted){
      let latest=-Infinity
      sorted=[...rows.values()].map(row=>({row,start:Math.min(row.setup,row.open-3600000),latest})).sort((a,b)=>a.start-b.start)
      for(const e of sorted)e.latest=latest=Math.max(latest,e.row.release)
    }
    let first=0,end=sorted.length
    while(first<end){
      const mid=Math.floor((first+end)/2)
      if(sorted[mid].latest<from)first=mid+1
      else end=mid
    }
    const found:Session[]=[]
    for(let i=first;i<sorted.length&&sorted[i].start<=until;i++){
      const {row}=sorted[i]
      if(!row.cancelled&&row.release>=from)found.push(row)
    }
    return found
  }
  function load(year:number){
    if(years.has(year))return
    for(const row of edition(year))rows.set(row.id,row)
    years.add(year);sorted=undefined
  }
  function get(id:string){
    if(typeof id!=='string')return null
    if(!rows.has(id)&&/^[\w-]+\.[2-9]\d{3}-/.test(id))load(Number(id.split('.')[1].slice(0,4)))
    return rows.get(id)??null
  }
  function apply(b:Batch){
    if(typeof b.owner!=='string'||!/^[a-z][a-z0-9-]*$/.test(b.owner)||!b.receipt||typeof b.receipt!=='string'||!Array.isArray(b.rows)||
      !b.rows.length||new Set(b.rows.map(c=>c.id)).size!==b.rows.length)throw Error('Invalid registration')
    const changes=b.rows.map(c=>amend(get(c.id)!,c,b.instant))
    for(const r of changes)rows.set(r.id,r)
    sorted=undefined
    return changes
  }
  return {get,load,rows,apply,range}
}
function rebuild(s:Saved){
  const data=index(),serial=new Map<string,number>(),seen=new Set<string>()
  let last=min
  for(const b of s.batches){
    last=integer(b.instant,last,s.cursor)
    const key=b.owner+'/'+b.receipt
    if(seen.has(key)||b.revision!==(serial.get(b.owner)??0)+1)throw Error('Invalid receipt')
    seen.add(key);serial.set(b.owner,b.revision)
    data.apply(b)
  }
  return data
}
export function accepts(value:unknown){
  try{
    const s=value as Saved
    integer(s.cursor);integer(s.seed,0,0xffffffff)
    if(!Array.isArray(s.batches)||!Array.isArray(s.history)||s.catalogue!==s.batches.length+1)return false
    integer(s.delivered,0,s.history.length)
    const data=rebuild(s),prior=index(),seen=new Set<string>()
    const changes=s.batches.flatMap(b=>[...b.rows].sort((a,b)=>compare(a.id,b.id)).map(c=>({c,b})))
    let changeIndex=0
    let last=min
    for(const [i,e] of s.history.entries()){
      last=integer(e.instant,last,s.cursor)
      const row=data.get(e.id)
      if(!row||e.sequence!==i+1||!['phase','revised','cue'].includes(e.type)||!phases.includes(e.before)||
        !phases.includes(e.after)||typeof e.cause!=='string'||!e.cause||!Array.isArray(e.keys)||e.keys[0]!==row.site||
        e.type!=='cue'&&e.cue!==null&&e.cue!==row.finale)return false
      const old=prior.get(e.id)!
      if(e.type==='cue'){
        const token=e.id+'/'+e.revision+'/'+e.instant+'/'+e.cue
        if(seen.has(token)||e.before!=='open'||e.after!=='open'||e.cause!=='programme'||
          !old.cues?.some(c=>c.key===e.cue&&old.open+(c.minute-old.start)*60000===e.instant))return false
        seen.add(token)
      }else if(e.type==='revised'){
        const {c,b}=changes[changeIndex++]
        if(c.id!==e.id||b.instant!==e.instant||e.cause!==c.reason||e.cue!==null)return false
        const [updated]=prior.apply({...b,rows:[c]})
        if(!e.change||e.change.priorOpen!==old.open||e.change.priorClose!==old.close||
          e.change.open!==updated.open||e.change.close!==updated.close||e.change.source!==c.source)return false
      }else{
        const token=e.id+'/'+e.revision+'/'+e.instant
        if(seen.has(token)||e.change||e.cause!=='programme'||e.before===e.after||
          e.cue!==(old.close===e.instant?old.finale:null))return false
        seen.add(token)
      }
      const current=prior.get(e.id)!
      if(e.revision!==current.revision||e.before!==phase(old,e.instant-Number(e.type==='phase'))||
        e.after!==phase(current,e.instant))return false
    }
    return changeIndex===changes.length&&(!Object.hasOwn(s,"ledger")||validateLedger(s.ledger!,s.cursor,data.get))
  }catch{return false}
}

export function createCalendar(clock:GameClock,saved?:Saved,checkpoint=()=>{},seed=12345,controls:Controls={}){
  if(saved!==undefined&&!accepts(saved))throw Error('Invalid events calendar save')
  let state:Saved=saved?structuredClone(saved):{catalogue:1,seed,cursor:clock.now().instant,batches:[],history:[],delivered:0}
  const fresh=!state.ledger
  state.ledger??=empty()
  state.ledger.jobs.forEach(settle)
  const graph=controls.graph??streets
  function job(id:string,l=state.ledger!){
    for(let i=l.jobs.length-1;i>=0;i--)if(l.jobs[i].row.id===id)return l.jobs[i]
  }
  function cancelled(r:Session){
    const j=job(r.id)
    return j?.row.revision===r.revision&&!!j.cancelled
  }
  let data=rebuild(state),stopped=false,notifying=false
  const listeners=new Map<(e:Notice|Effect)=>void,Filter>()
  function range(from:number,until:number){
    integer(from);integer(until,from,max)
    for(let y=clock.at(from).year;y<=clock.at(until).year;y++)data.load(y)
    return data.range(from,until)
  }
  function list(from:number,until:number,filter:Filter={}){
    return freeze(range(from,until).filter(r=>!cancelled(r)&&from<until&&r.open<until&&r.close>from&&
      matches(r,filter,Math.max(from,r.open))).sort(sort))
  }
  function next(series:string,after:number){
    integer(after)
    const y=clock.at(after).year
    const limit=y>=9998?max:clock.boundary((y+2)+'-01-01',0)
    return range(after,limit).filter(r=>!cancelled(r)&&r.series===series&&r.open>after).sort(sort)[0]??null
  }
  // Only the dated edition lives in the clock. Project other years lazily.
  const fixed=(r:Session)=>r.original.startsWith('2026')||r.original==='2027-01-02'
  function install(){
    data.load(2026);data.load(2027)
    const dates=new Map<string,NonNullable<Rules['additions']>[number]['entries']>()
    for(const r of data.rows.values())if(fixed(r)&&!r.cancelled){
      const entries=dates.get(r.date)??[]
      entries.push({id:r.id,start:r.start,end:r.end,payload:{id:r.id,date:r.date,phase:'open',revision:r.revision}})
      dates.set(r.date,entries)
    }
    return clock.registerSchedule(owner,'programme',{additions:[...dates].map(([date,entries])=>({date,entries}))})
  }
  function boundaries(from:number,until:number,all=false){
    const events=[]
    for(const r of range(from,until)){
      for(const cue of r.cues??[]){
        const instant=r.open+(cue.minute-r.start)*60000
        if(instant>from&&instant<=until&&instant<r.close)
          events.push({instant,id:r.id+'.'+cue.key,kind:'start' as const,payload:{id:r.id,revision:r.revision,cue:cue.key}})
      }
      for(const key of ['setup','open','close','release'] as const){
        const instant=r[key]
        if(instant<=from||instant>until||!all&&fixed(r)&&(key==='open'||key==='close'))continue
        events.push({instant,id:r.id+'.'+key,kind:key==='release'||key==='close'?'end' as const:'start' as const,
          payload:{id:r.id,revision:r.revision,phase:key,date:r.date}})
      }
    }
    return events.sort((a,b)=>a.instant-b.instant||Number(a.kind==='start')-Number(b.kind==='start')||compare(a.id,b.id))
  }
  function record(s:Saved,row:Session,instant:number,before:Phase,cause:string,type:Notice['type']='phase',old?:Session){
    const after=phase(row,instant)
    if(type==='phase'&&before===after)return
    s.history.push({type,sequence:s.history.length+1,instant,id:row.id,revision:row.revision,before,after,
      cause,keys:[row.site,...row.links],
      ...(old?{change:{priorOpen:old.open,priorClose:old.close,open:row.open,close:row.close,source:row.source}}:{}),
      cue:type==='phase'&&instant===row.close?row.finale:null})
  }
  function reduce(s:Saved,instant:number,payload:unknown){
    const p=payload as {id:string,revision:number,cue?:string},row=data.get(p.id)
    const j=job(p.id,s.ledger)
    if(j&&j.row.revision===p.revision&&(j.cancelled||instant===row?.release&&j.released===null))return
    if(p.cue&&row&&!row.cancelled&&row.revision===p.revision&&j?.opened&&j.startClear===null){
      s.history.push({type:'cue',sequence:s.history.length+1,instant,id:p.id,revision:p.revision,before:'open',after:'open',
        cause:'programme',keys:[row.site,...row.links],cue:p.cue})
      return
    }
    if(row&&!row.cancelled&&row.revision===p.revision)record(s,row,instant,phase(row,instant-1),'programme')
  }
  function drain(){
    const l=state.ledger!
    if(stopped||notifying)return
    const changed=state.delivered<state.history.length||l.sent<l.events.length
    if(!changed&&!l.queue.retry.length&&!l.queue.pending.length)return
    notifying=true
    try{
      if(controls.people)deliver(l.queue,controls.people)
      while(state.delivered<state.history.length||l.sent<l.events.length){
        const h=state.history[state.delivered],op=l.events[l.sent]
        const e=freeze(!op||h&&h.instant<op.instant?state.history[state.delivered++]:l.events[l.sent++])
        for(const [fn,filter] of [...listeners])if(listeners.has(fn)&&matches(data.get(e.id)!,filter,e.instant)){
          try{fn(e)}catch(error){console.error(owner,error)}
        }
      }
    }finally{notifying=false}
    if(changed||!l.queue.error)checkpoint()
  }
  function catchUp(s:Saved,from:number,to:number){
    const rows=range(from,to)
    for(let t=deadlines(s.ledger!,rows,from,to);t<=to;t=deadlines(s.ledger!,rows,t,to))
      advance(s.ledger!,rows,t,controls,s.seed)
  }
  let remove=install()
  const cleanup=[()=>remove()]
  const changedPeople=new Set<string>()
  if(controls.people)cleanup.push(controls.people.subscribe(undefined,e=>{
    if(e.producer!==owner)for(const id of e.ids)changedPeople.add(id)
  }))
  function stop(){
    if(stopped)return
    stopped=true;listeners.clear()
    for(const fn of cleanup.reverse())fn()
  }
  let deadline=Infinity
  function refresh(){
    const t=Math.max(clock.now().instant,state.cursor)
    // Weekly trade normally supplies the next deadline. Search farther if an edition is cancelled.
    const end=Math.min(max,t+32*86400000)
    deadline=Math.min(deadlines(state.ledger!,range(t,end),t,end),boundaries(t,end,true)[0]?.instant??(end===max?Infinity:end))
  }
  try{
    const now=clock.now().instant
    if(fresh){
      const from=Math.max(min,state.cursor-2*86400000)
      const active=range(from,state.cursor).filter(r=>Math.min(r.setup,r.open-3600000)<=state.cursor&&r.release>state.cursor)
      if(active.length)catchUp(state,Math.min(...active.map(r=>Math.min(r.setup,r.open-3600000)))-1,state.cursor)
    }
    // Reconcile a missed save without replaying historical effects to live consumers.
    if(state.cursor<now){
      catchUp(state,state.cursor,now)
      const missed=[...clock.between(programme,state.cursor,now),...boundaries(state.cursor,now)]
      for(const e of missed.sort((a,b)=>a.instant-b.instant||Number(a.kind==='start')-Number(b.kind==='start')||compare(a.id,b.id)))
        reduce(state,e.instant,e.payload)
      state.cursor=now
    }
    for(const e of clock.active(programme,now))if(phase(data.get((e.payload as {id:string}).id)!,now)!=='open')
      throw Error('Clock and catalogue disagree')
    refresh()
    cleanup.push(clock.participate<Saved>(owner,{
      due:(_,to)=>to>=deadline,
      snapshot:()=>state,
      nextBoundary(after,through,draft){
        if(draft.cursor>=through)return null
        // Only the first deadline is needed. Avoid sorting an entire season for every quarter shift.
        const horizon=Math.min(through,Math.max(after,draft.cursor)+7*86400000)
        const queue=boundaries(Math.max(after,draft.cursor),horizon)
        const t=deadlines(draft.ledger!,range(after,horizon),Math.max(after,draft.cursor),horizon)
        if(t<(queue[0]?.instant??Infinity)&&!range(after,horizon).some(r=>fixed(r)&&(r.open===t||r.close===t)))
          return {id:'operations',instant:t,payload:{id:''}}
        if(!queue.length&&horizon<through&&t===Infinity)return {id:'operations',instant:horizon,payload:{id:''}}
        return queue.filter(e=>e.instant===queue[0].instant)
      },
      advance(_,t,draft){
        if(t>draft.cursor){
          catchUp(draft,draft.cursor,t)
          draft.cursor=t
        }
      },
      reduce(e,draft){if(e.instant>state.cursor)reduce(draft,e.instant,e.payload)},
      validate:s=>accepts(s),
      commit(s){state=s},restore(s){state=s}
    }))
    cleanup.push(clock.subscribe(owner,e=>{
      if('reached' in e&&e.reached>=deadline){refresh();drain()}
    }))
  }catch(error){stop();throw error}
  function register(provider:string,revision:number,rows:Change[],receipt='edition-'+revision){
    if(stopped||notifying||clock.now().instant<state.cursor)throw Error('Calendar unavailable')
    const existing=state.batches.find(b=>b.owner===provider&&(b.revision===revision||b.receipt===receipt))
    if(existing){
      if(existing.revision!==revision||existing.receipt!==receipt||JSON.stringify(rows)!==JSON.stringify(existing.rows))
        throw Error('Conflicting revision')
      return false
    }
    const instant=clock.now().instant,prior=data
    const batch={owner:provider,revision,rows:structuredClone(rows),receipt,instant}
    const draft={...state,ledger:structuredClone(state.ledger!),cursor:instant,batches:[...state.batches,batch],catalogue:state.catalogue+1,history:[...state.history]}
    const candidate=rebuild(draft)
    for(const c of [...rows].sort((a,b)=>compare(a.id,b.id)))
      record(draft,candidate.get(c.id)!,instant,phase(prior.get(c.id)!,instant),c.reason,'revised',prior.get(c.id)!)
    for(const c of rows){
      const j=job(c.id,draft.ledger)
      if(j&&j.startClear===null)close(draft.ledger,j,instant,c.reason)
    }
    if(!accepts(draft))throw Error('Invalid change')
    remove();data=candidate
    try{remove=install()}catch(error){data=prior;remove=install();throw error}
    state=draft;refresh();drain()
    return true
  }
  function restrictions(link:string,t=clock.now().instant){
    integer(t)
    const holders=new Set<string>()
    for(const j of state.ledger!.jobs){
      if(!j.plan.links.includes(link)||j.row.setup>t||j.released!==null&&j.released<=t)continue
      const minute=(t-j.row.open)/60000+j.row.start
      if(link==='frederick-duke-edna'&&(minute<420||minute>=660))continue
      if(link==='weber-scott-noecker'&&minute<560)continue
      holders.add(j.row.id+'/'+j.row.revision)
    }
    for(const e of state.ledger!.reports)if(e.at<=t&&e.result.work==='restriction'&&e.result.link===link)
      e.result.ok?holders.add(e.owner):holders.delete(e.owner)
    const {date,minuteOfDay}=clock.at(t)
    const district=link==='university-district'
    const parkingBan=district&&minuteOfDay>=1&&['2026-03-14','2026-03-17'].includes(date)
    const patrol=district&&date>='2026-03-13'&&date<='2026-03-18'
    return freeze({holders:[...holders].sort(),through:!holders.size,parking:!holders.size&&!parkingBan,
      ...(district?{patrol,source:'https://www.waterloo.ca/post-secondary-safety'}:{}),drain:true,emergency:true})
  }
  const detour=(trip:Trip,t=clock.now().instant)=>route(graph,trip,integer(t),id=>!restrictions(id,t).through)
  const active=(site:string,t:number)=>state.ledger!.jobs.filter(j=>j.row.site===site&&j.row.setup<=integer(t)&&(j.released===null||j.released>t))
  function report(provider:string,receipt:string,result:Report|{revision:number,change:Change}){
    if(stopped||notifying||clock.now().instant<state.cursor)return false
    if('change' in result)return register(provider,result.revision,[result.change],receipt)
    const ledger=structuredClone(state.ledger!),cursor=clock.now().instant
    if(!receive(ledger,provider,receipt,result,cursor,controls))return false
    if(!validateLedger(ledger,cursor,data.get))throw Error('Invalid report')
    state={...state,ledger,cursor};refresh()
    if(ledger.sent===ledger.events.length)checkpoint()
    drain()
    return true
  }
  function subscribe(filter:Filter,fn:(e:Notice|Effect)=>void){
    if(stopped)throw Error('Stopped calendar')
    listeners.set(fn,{...filter})
    return ()=>{listeners.delete(fn)}
  }
  function operations(id:string,t=clock.now().instant){
    integer(t)
    const r=data.get(id),current=job(id)
    if(!r)return null
    const j=current?.row.revision===r.revision?current:undefined
    return freeze({phase:j&&t>=j.row.setup&&t<=Math.max(state.cursor,clock.now().instant)?
      j.released!==null&&t>=j.released?'released':j.startClear!==null&&t>=j.startClear?'clearing':
      j.opened&&t>=r.open?'open':'setting up':phase(r,t),setup:r.setup,release:j?.released??r.release,
      links:j?.plan.links??r.links,revision:r.revision,cancellation:j?.cancelled??r.cancelled?.reason??null,
      installed:j?.installed??0,removed:j?.removed??0,orders:j?.receipts.slice()??[],admitting:!!j?.opened&&j.startClear===null})
  }
  return {
    signals,get:(id:string)=>data.get(id),list,next,operations,restrictions,detour,
    atSite:(site:string,t:number)=>list(t,Math.min(max,t+1),{site}),
    stopStatus(stop:string,t=clock.now().instant){
      const links=graph.filter(e=>e.stops?.includes(stop))
      return freeze({reachable:links.some(e=>restrictions(e.id,t).through),stop})
    },
    serviceDemand(site:string,t=clock.now().instant){
      return freeze(active(site,t).map(j=>({id:j.row.id,inbound:j.cancelled?0:j.plan.inbound,outbound:j.cancelled?0:j.plan.outbound,
        arrival:j.plan.arrival,departure:j.plan.departure,simulated:j.buses.filter(k=>j.simulated.includes(k)).length,
        deployed:j.buses.filter(k=>!j.simulated.includes(k)).length,unmet:j.cancelled?0:2*j.plan.inbound-j.buses.length})))
    },
    posts(site:string,t=clock.now().instant){
      return freeze(active(site,t).flatMap(j=>j.plan.posts.map((entry,i)=>({entry,
        status:!j.police[i]?'unmet':j.simulated.includes(j.police[i])?'simulated':'deployed'}))))
    },
    attendance(id:string){
      const r=data.get(id),j=job(id)
      return r?freeze({projected:r.peak,...(j?attendance(j):{observed:0,pending:0})}):null
    },
    shifts(id:string){
      const r=data.get(id),j=job(id)
      return freeze(r?[{from:r.setup,until:j?.released??r.release,workers:r.workers,assigned:j?.crew.length??0,
        simulated:j?.crew.filter(k=>j.simulated.includes(k)).length??0}]:[])
    },
    equipment(id:string){
      const r=data.get(id)
      return freeze(r?units(r,job(id)):[])
    },
    history:(id:string)=>freeze([...state.history,...state.ledger!.events].filter(e=>e.id===id).sort((a,b)=>a.instant-b.instant)),
    subscribe,register,report,
    bind(provider:string,site:string,listener:(orders:ReturnType<typeof operations>[],send:(key:string,r:Report)=>boolean)=>void){
      let attached=true
      const send=(key:string,r:Report)=>attached&&data.get(r.id)?.site===site&&report(provider,key,r)
      let queued=false
      const notify=()=>listener(active(site,clock.now().instant).map(j=>operations(j.row.id)),send)
      notify()
      const off=subscribe({site},()=>{
        if(queued)return
        queued=true
        queueMicrotask(()=>{
          queued=false
          if(attached&&!stopped)try{notify()}catch(error){console.error(provider,error)}
        })
      })
      return ()=>{attached=false;off()}
    },
    reconcile(){
      if(!controls.people||!changedPeople.size||stopped||notifying||clock.now().instant<state.cursor)return
      for(const j of state.ledger!.jobs)for(const g of j.guests){
        if(!changedPeople.has(g.id)||controls.people.get(g.id)?.death===undefined)continue
        if(g.state==='reserved'||g.state==='departed'||g.state==='left')
          report('resident-model',j.row.id+'/'+j.row.revision+'/'+g.id,{id:j.row.id,revision:j.row.revision,work:'death',person:g.id,ok:true})
      }
      changedPeople.clear()
    },
    weather(){
      if(controls.rain?.())for(const j of state.ledger!.jobs)if(j.startClear===null&&j.row.cancellation.includes('rain'))
        report('weather',j.row.id+'/'+j.row.revision,{id:j.row.id,revision:j.row.revision,work:'rain',ok:true})
      if(controls.storm?.())for(const j of state.ledger!.jobs)if(j.startClear===null&&j.row.cancellation.includes('storm'))
        report('weather',j.row.id+'/'+j.row.revision,{id:j.row.id,revision:j.row.revision,work:'storm',ok:true})
    },
    save:()=>structuredClone({...state,cursor:Math.max(state.cursor,clock.now().instant)}),
    drain,stop
  }
}
export type Calendar=ReturnType<typeof createCalendar>
