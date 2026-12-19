import type {GameClock,Rules} from '../game-clock/index.ts'
import {freeze,integer,max,min} from '../game-clock/calendar.ts'
import {amend,edition,type Change,type Session} from './catalogue.ts'
export type {Change,Session}

export const owner='events-calendar',programme=owner+'/programme'
const phases=['scheduled','setting up','open','clearing','released','cancelled'] as const
type Phase=typeof phases[number]
export type Filter=Partial<Pick<Session,'city'|'category'|'series'|'public'|'cost'|'status'>> & {site?:string,phase?:Phase}
export type Notice={sequence:number,instant:number,id:string,revision:number,cause:string,keys:string[],
  type:'phase'|'revised',before:Phase,after:Phase,cue:string|null,
  change?:{priorOpen:number,priorClose:number,open:number,close:number,source:string}}
type Batch={owner:string,revision:number,receipt:string,instant:number,rows:Change[]}
export type Saved={catalogue:number,seed:number,cursor:number,batches:Batch[],history:Notice[],delivered:number}
const compare=(a:string,b:string)=>a<b?-1:a>b?1:0
const sort=(a:Session,b:Session)=>a.open-b.open||compare(a.id,b.id)
function phase(r:Session,t:number):Phase{
  return r.cancelled?'cancelled':t<r.setup?'scheduled':t<r.open?'setting up':t<r.close?'open':t<r.release?'clearing':'released'
}
function matches(r:Session,f:Filter,t:number){
  return Object.entries(f).every(([k,v])=>v===(k==='phase'?phase(r,t):r[k as keyof Session]))
}
function index(){
  const rows=new Map<string,Session>(),years=new Set<number>()
  function load(year:number){
    if(years.has(year))return
    for(const row of edition(year))rows.set(row.id,row)
    years.add(year)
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
    return changes
  }
  return {get,load,rows,apply}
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
      if(!row||e.sequence!==i+1||!['phase','revised'].includes(e.type)||!phases.includes(e.before)||
        !phases.includes(e.after)||typeof e.cause!=='string'||!e.cause||!Array.isArray(e.keys)||e.keys[0]!==row.site||
        e.cue!==null&&e.cue!==row.finale)return false
      const old=prior.get(e.id)!
      if(e.type==='revised'){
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
    return changeIndex===changes.length
  }catch{return false}
}

export function createCalendar(clock:GameClock,saved?:Saved,checkpoint=()=>{},seed=12345){
  if(saved!==undefined&&!accepts(saved))throw Error('Invalid events calendar save')
  let state:Saved=saved?structuredClone(saved):{catalogue:1,seed,cursor:clock.now().instant,batches:[],history:[],delivered:0}
  let data=rebuild(state),stopped=false,notifying=false
  const listeners=new Map<(e:Notice)=>void,Filter>()
  function range(from:number,until:number){
    integer(from);integer(until,from,max)
    for(let y=clock.at(from).year;y<=clock.at(until).year;y++)data.load(y)
    return [...data.rows.values()].filter(r=>!r.cancelled)
  }
  function list(from:number,until:number,filter:Filter={}){
    return freeze(range(from,until).filter(r=>from<until&&r.open<until&&r.close>from&&
      matches(r,filter,Math.max(from,r.open))).sort(sort))
  }
  function next(series:string,after:number){
    integer(after)
    const y=clock.at(after).year
    const limit=y>=9998?max:clock.boundary((y+2)+'-01-01',0)
    return range(after,limit).filter(r=>r.series===series&&r.open>after).sort(sort)[0]??null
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
    const p=payload as {id:string,revision:number},row=data.get(p.id)
    if(row&&!row.cancelled&&row.revision===p.revision)record(s,row,instant,phase(row,instant-1),'programme')
  }
  function drain(){
    if(stopped||notifying||state.delivered===state.history.length)return
    notifying=true
    try{
      while(state.delivered<state.history.length){
        const e=freeze(state.history[state.delivered++])
        for(const [fn,filter] of [...listeners])if(listeners.has(fn)&&matches(data.get(e.id)!,filter,e.instant)){
          try{fn(e)}catch(error){console.error(owner,error)}
        }
      }
    }finally{notifying=false}
    checkpoint()
  }
  let remove=install()
  const cleanup=[()=>remove()]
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
    deadline=boundaries(t,end,true)[0]?.instant??(end===max?Infinity:end)
  }
  try{
    const now=clock.now().instant
    // Reconcile a missed save without replaying historical effects to live consumers.
    if(state.cursor<now){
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
        const queue=boundaries(Math.max(after,draft.cursor),through)
        return queue.filter(e=>e.instant===queue[0].instant)
      },
      advance(_,t,draft){draft.cursor=Math.max(draft.cursor,t)},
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
    const draft={...state,cursor:instant,batches:[...state.batches,batch],catalogue:state.catalogue+1,history:[...state.history]}
    const candidate=rebuild(draft)
    for(const c of [...rows].sort((a,b)=>compare(a.id,b.id)))
      record(draft,candidate.get(c.id)!,instant,phase(prior.get(c.id)!,instant),c.reason,'revised',prior.get(c.id)!)
    if(!accepts(draft))throw Error('Invalid change')
    remove();data=candidate
    try{remove=install()}catch(error){data=prior;remove=install();throw error}
    state=draft;refresh();drain()
    return true
  }
  return {
    get:(id:string)=>data.get(id),list,next,
    atSite:(site:string,t:number)=>list(t,Math.min(max,t+1),{site}),
    operations(id:string,t=clock.now().instant){
      integer(t)
      const r=data.get(id)
      return r?freeze({phase:phase(r,t),setup:r.setup,release:r.release,links:r.links,revision:r.revision}):null
    },
    attendance(id:string){
      const r=data.get(id)
      return r?freeze({observed:0,projected:r.peak,pending:0}):null
    },
    shifts(id:string){
      const r=data.get(id)
      return freeze(r?[{from:r.setup,until:r.release,workers:r.workers}]:[])
    },
    equipment(id:string){
      const r=data.get(id)
      return freeze(r?Object.entries(r.inventory).flatMap(([kind,count])=>Array.from({length:count},(_,i)=>({
        id:id+'.'+kind+'-'+(i+1),kind,site:r.site,permit:kind==='display'?id+'.permit-'+(i+1):null}))):[])
    },
    history:(id:string)=>freeze(state.history.filter(e=>e.id===id)),
    subscribe(filter:Filter,fn:(e:Notice)=>void){
      if(stopped)throw Error('Stopped calendar')
      listeners.set(fn,{...filter})
      return ()=>{listeners.delete(fn)}
    },
    register,report(provider:string,receipt:string,result:{revision:number,change:Change}){
      return register(provider,result.revision,[result.change],receipt)
    },
    save:()=>structuredClone({...state,cursor:Math.max(state.cursor,clock.now().instant)}),
    drain,stop
  }
}
export type Calendar=ReturnType<typeof createCalendar>
