import {integer} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {bind,scope} from '../performance-budget/index.ts'
import {stage,index,upper,view,absent,outside,unknown,free,owner,type Booking,type Term,type Input} from './schedule.ts'
import {connectClock,receiptRefs,type TermView} from './clock.ts'
import {roster,provider,type People,type Roster} from './commitments.ts'
import {circulation,corrections,observers,type Signal} from './flows.ts'
import {Conflict,revise,replay,reconcile} from './edits.ts'
import {accepts,text,validEdits,type Edit,type Total,type Saved,type Batch} from './save.ts'
export {owner}
export {accepts} from './save.ts'
export type {Booking,Venue,Section,Term,Input,Exception} from './schedule.ts'
export type {Block,Finals,Layout,Notice,Sitting} from './papers.ts'
export type {Assignment} from './commitments.ts'
export type {Delivery,Filter,Signal} from './flows.ts'
export type {Edit,Total,Saved} from './save.ts'

type Options={residents?:People,saved?:unknown,checkpoint?:()=>void,durability?:()=>string,
  nextTerm?:(instant:number)=>Input}
type Result={status:'accepted'|'stale'|'conflict'|'duplicate'|'invalid'|'disposed',
  revision?:string,reason?:string,conflicts?:string[]}

export function createTimetable(clock:GameClock,coverage:()=>string|undefined,reason='No validated teaching release',
  options:Options={}){
  let live:TermView|undefined,stopped=false,generation=0,fault:string|undefined,notifying=false
  let unavailable=unknown(reason),people:Roster=roster()
  const listeners=observers()
  if(options.saved!==undefined&&!accepts(options.saved))throw Error('Invalid timetable save')
  const saved=structuredClone(options.saved)
  let batches:Batch[]=structuredClone(saved?.batches??[])
  let journal={transaction:saved?.transaction??0,receipts:saved?.receipts??[],recovered:0}
  let binding:ReturnType<typeof connectClock>|undefined,offResidents:(()=>void)|undefined
  let pending=false,refreshing:AbortController|undefined
  function cancelRefresh(){
    generation++;refreshing?.abort();refreshing=undefined
  }
  function current(){
    if(live&&coverage()!==live.data.registry){
      unavailable=unknown('Room revision changed')
      return
    }
    return live
  }
  function save():Saved{
    if(!live&&saved)return structuredClone(saved)
    return structuredClone({source:live?.source??'unavailable',registry:live?.data.registry??'unavailable',
      history:live?.data.history??[],batches,assignments:people.refs(),transaction:journal.transaction,receipts:journal.receipts})
  }
  function checkpoint(){
    try{
      options.checkpoint?.()
      pending=!!options.durability&&options.durability()!=='durable'
    }catch{pending=true}
  }
  function prepared(input:Input,prior?:TermView,roster=people):TermView{
    if(!input.registry||coverage()!==input.registry)throw Error('Mismatched room revision')
    return scope(owner,'resolve',()=>{
      const copy=structuredClone(input)
      const base=stage(clock,copy,roster.writers)
      const old=prior?.data
      if(old?.last===base.first)base.carry=old.reservations.filter(b=>b.dismiss&&b.end+600000>=base.first)
      if(old?.first===base.first)base.carry=old.carry
      reconcile(clock,base,old,prior?.source,prior?undefined:saved?.history)
      const data=replay(clock,index(base),batches)
      const table=circulation(data)
      bind(owner,table,'circulation')
      if(coverage()!==data.registry)throw Error('Stale room revision')
      return {data,table,source:input.revision,input:copy.finals?copy:undefined}
    })
  }
  function deliver(records:Signal[],table=live!.table,skipped=false,changed?:Map<string,Set<string>>){
    notifying=true
    try{listeners.publish(records,table,people,skipped,changed)}finally{notifying=false}
  }
  function publish(input:Input){
    if(stopped||notifying)throw Error('Timetable unavailable')
    const joined=binding?people:roster(options.residents,saved?.assignments)
    const next=prepared(input,live,joined)
    if(!binding){
      const recovered=receiptRefs(clock,journal.receipts)
      const link=connectClock(clock,{current,publish:deliver,
        following:options.nextTerm?prior=>prepared(options.nextTerm!(prior.data.last),prior):undefined,
        switchTerm(next){live=next},
        acknowledge(){
          journal=receiptRefs(clock,journal.receipts)
          journal.recovered=0
          checkpoint()
        }})
      try{
        offResidents=options.residents?.subscribe(undefined,event=>{
          if(stopped||event.producer!==provider||!current())return
          try{
            const changed=people.update(event.ids)
            if(!changed.size)return
            const keys=[...new Set([...changed.values()].flatMap(set=>[...set]))]
            const prior=live!,instant=clock.now().instant
            // Re-run flexible estimates against newly confirmed writers before
            // the first paper. A published clash stays visible for an alternative.
            const moved:Signal[]=[]
            if(prior.input&&people.examConflicts(prior.data).some(c=>c.kind==='overlap')&&
              !prior.data.reservations.some(b=>b.component==='EXAM'&&b.start<=instant)){
              try{
                const next=prepared(prior.input,prior)
                const old=new Map(prior.data.reservations.filter(b=>b.component==='EXAM').map(b=>[b.meeting,b]))
                const signal=(previous:Booking|null,b:Booking|null)=>{
                  const booking=b??previous!
                  moved.push({kind:b?'changed':'cancelled',instant,revision:next.data.revision,
                    booking,previous,next:b,reason:'Exam conflict'})
                }
                for(const b of next.data.reservations)if(b.component==='EXAM'){
                  const previous=old.get(b.meeting)
                  if(!previous||previous.start!==b.start||previous.count!==b.count)signal(previous??null,b)
                  old.delete(b.meeting)
                }
                for(const previous of old.values())signal(previous,null)
                live=next
              }catch(e){fault=String(e)}
            }
            const {data}=live!
            const affected=new Set(keys.flatMap(k=>data.bySection.get(k)??[]))
            const changes:Signal[]=[]
            for(const b of affected)if(b.end+600000>instant&&!moved.some(event=>event.next===b))changes.push({
              kind:'changed',revision:data.revision,instant,previous:b,next:b,booking:b,reason:'Enrolment assignment'})
            link.invalidate();checkpoint()
            if(moved.length)deliver(moved)
            deliver(changes,live!.table,false,changed)
          }catch(error){fault=String(error)}
        })
      }catch(error){link.stop();throw error}
      binding=link;people=joined;journal=recovered
    }else binding.invalidate()
    live=next;fault=undefined
    if(journal.recovered||next.data.history.length)checkpoint()
  }
  function reject(error:unknown):never{
    fault=String(error)
    if(!live)unavailable=unknown(fault)
    throw error
  }
  function install(data:Input){
    cancelRefresh()
    try{publish(data)}catch(e){reject(e)}
  }
  async function refresh(load:(signal:AbortSignal)=>Promise<Input>,signal:AbortSignal){
    cancelRefresh()
    const token=generation,ctrl=refreshing=new AbortController()
    const cancel=()=>ctrl.abort()
    signal.addEventListener('abort',cancel,{once:true})
    try{
      signal.throwIfAborted()
      if(stopped)return false
      const input=await load(ctrl.signal)
      signal.throwIfAborted()
      if(stopped||generation!==token)return false
      publish(input)
      return true
    }catch(e){
      if(stopped||generation!==token)return false
      return reject(e)
    }finally{
      signal.removeEventListener('abort',cancel)
      if(refreshing===ctrl)refreshing=undefined
    }
  }
  function roomAt(id:string,t=clock.now().instant){
    integer(t)
    const index=current()?.data
    if(!index)return unavailable
    if(t<index.first||t>=index.last)return outside
    const list=index.rooms.get(id)
    if(!list)return absent
    if(!list.length||t<list[0].start||t>=list[list.length-1].end)return free
    const item=list[upper(list,t)-1]
    return item&&t<item.end?view(item,t):free
  }
  function next(id:string,after=clock.now().instant){
    integer(after)
    const index=current()?.data
    if(!index)return unavailable
    if(after<index.first||after>=index.last)return outside
    const list=index.rooms.get(id)
    if(!list)return absent
    const item=list[upper(list,after)]
    return item?view(item,after):null
  }
  function range(section:boolean,id:string,from:number,until:number){
    integer(from);integer(until)
    if(until<from)throw RangeError('Reversed interval')
    const index=current()?.data
    if(!index)return unavailable
    const list=(section?index.bySection:index.rooms).get(id)
    if(!list)return section?unknown('Unknown section'):absent
    if(from===until)return Object.freeze([])
    if(from<index.first||until>index.last)return outside
    const result=[]
    // Room intervals are disjoint. A section may have multiple components or concurrent meetings.
    for(let i=section?0:Math.max(0,upper(list,from)-1);i<list.length&&list[i].start<until;i++){
      if(list[i].end>from)result.push(view(list[i],from))
    }
    return Object.freeze(result)
  }
  function apply(revision:string,serial:string,edits:Edit[],proposal=false):Result{
    if(stopped)return {status:'disposed'}
    const term=current()
    if(!term||notifying)return {status:'conflict',reason:notifying?'Delivery in progress':unavailable.reason}
    const {data}=term
    try{
      if(!text(serial)||!text(revision)||!validEdits(edits))return {status:'invalid'}
      const seen=!proposal&&batches.find(b=>b.serial===serial)
      if(seen){
        const signature=(rows:Edit[])=>JSON.stringify(rows.map(row=>Object.entries(row).sort(([a],[b])=>a<b?-1:1)))
        return {status:signature(edits)===signature(seen.edits)?'duplicate':'invalid',revision:seen.revision}
      }
      if(revision!==data.revision)return {status:'stale',revision:data.revision}
      const id=term.source+'~'+(batches.length+1)
      const result=scope(owner,'edit',()=>revise(clock,data,clock.now().instant,serial,structuredClone(edits),id))
      if(term.input&&people.examConflicts(result.data).length>people.examConflicts(data).length)
        return {status:'conflict',reason:'Conflicting writer assignments'}
      if(proposal)return {status:'accepted',revision}
      const table=circulation(result.data)
      bind(owner,table,'circulation')
      if(!current())return {status:'conflict',reason:unavailable.reason}
      binding!.invalidate()
      cancelRefresh()
      batches=[...batches,result.batch]
      live={source:term.source,input:term.input,data:result.data,table}
      checkpoint()
      deliver(corrections(result.changes))
      return {status:'accepted',revision:id,conflicts:result.changes.filter(c=>c.closure&&!c.next).map(c=>c.previous.meeting)}
    }catch(error){return {status:error instanceof Conflict?'conflict':'invalid',reason:String(error)}}
  }
  const service=Object.freeze({
    roomAt,next,
    examConflicts(){
      const data=current()?.data
      return data?people.examConflicts(data):unavailable
    },
    exam(section:string,ordinal:number){
      const data=current()?.data
      if(!data)return unavailable
      const list=data.bySection.get(section)
      if(!list)return unknown('Unknown section')
      if(!Number.isSafeInteger(ordinal)||ordinal<0)return null
      for(let i=list.length-1;i>=0;i--){
        const b=list[i]
        if(b.component!=='EXAM'||!b.dismiss||
          data.changes.some(c=>!c.next&&c.previous.allocation===b.allocation))continue
        const block=b.seats.find(s=>s.section===section&&s.from<=ordinal&&ordinal<s.until)
        if(block)return Object.freeze({...block,ordinal,index:block.first+ordinal-block.from,
          booking:view(b,clock.now().instant)})
      }
      return null
    },
    bookings:(id:string,from:number,until:number)=>range(false,id,from,until),
    meetings:(id:string,from:number,until:number)=>range(true,id,from,until),
    sections(term:Term){
      const data=current()?.data
      return !data?unavailable:data.term===term?data.sections:outside
    },
    flow(place:string,instant=clock.now().instant){
      integer(instant)
      return current()?.table.flow(place,instant,people)??unavailable
    },
    itinerary(id:string,from:number,until:number){
      integer(from);integer(until)
      if(until<from)throw RangeError('Reversed interval')
      const data=current()?.data
      if(!data)return unavailable
      if(from!==until&&(from<data.first||until>data.last))return outside
      if(options.residents&&!options.residents.get(id))return unknown('Unknown resident')
      return people.itinerary(data,id,from,until)
    },
    subscribe(...args:Parameters<typeof listeners.subscribe>){
      if(stopped)throw Error('Disposed')
      return listeners.subscribe(...args)
    },
    proposeTotals(revision:string,rows:Total[]):Result{
      if(!Array.isArray(rows))return {status:'invalid'}
      return apply(revision,'proposal',rows.map(r=>({...r,kind:'total'})),true)
    },
    apply:(revision:string,serial:string,edits:Edit[])=>apply(revision,serial,edits),
    status(){
      const data=current()?.data
      return Object.freeze({ready:!!data,revision:data?.revision,registry:data?.registry,term:data?.term,
        year:data?.year,bookings:data?.reservations.length,reason:data?undefined:unavailable.reason,fault,
        pending:pending&&options.durability?.()!=='durable',transaction:journal.transaction,recovered:journal.recovered})
    }
  })
  function stop(){
    if(stopped)return
    stopped=true;cancelRefresh()
    offResidents?.();binding?.stop()
    binding=undefined;offResidents=undefined;listeners.clear()
    live=undefined;people=roster();batches=[];unavailable=unknown('Disposed')
  }
  // The installed term owns the boundary order. Copy only primitive values
  // for the loopback observer so it cannot edit the live index.
  function boundary(){
    const term=current()
    if(!term||stopped)return
    const {table,data}=term
    const boundaries=Array.from(table.edges,([instant,list])=>[instant,list.length] as const)
    let at=Infinity,count=0
    for(const [instant,size] of boundaries){
      if(size>count||size===count&&instant<at){at=instant;count=size}
    }
    if(!count)return
    const records=table.edges.get(at)!.map(({kind,booking})=>[kind,booking.meeting,booking.allocation])
    return {revision:data.revision,registry:data.registry,boundaries,records}
  }
  return {service,install,refresh,stop,save,boundary}
}
export type Timetable=ReturnType<typeof createTimetable>['service']
