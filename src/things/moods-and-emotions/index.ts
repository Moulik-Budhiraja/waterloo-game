// Feelings that rise with events, fade by the clock and are remembered through
// resident-model. design/specs/moods-and-emotions.md
import {seed,type Change,type Residents} from '../resident-model/index.ts'
import {bored,exams,fade,hour,lovely,novelty,period,pleasant,shiftMinute,since,student,type Calendar,type Exams} from './background.ts'
import {motion,posture,type Lead,type Part} from './posture.ts'
import {tells,voice,type Reason} from './lines.ts'

export const provider='moods-and-emotions'
/** The order is shared with the facial item and settles ties. */
export const feelings=['happy','sad','angry','scared','stressed','bored','embarrassed','excited'] as const
export type Feeling=typeof feelings[number]
export type Strengths=Record<Feeling,number>
type Peaks=Partial<Strengths>
export type Definition={id:string,feelings:Partial<Record<Feeling,readonly [peak:number,hours:number]>>}
/** Each feeling as its peak and the hours it takes to fade. */
const table:Record<string,Definition['feelings']>={
  struck:{angry:[.8,24],scared:[.6,1]},
  fled:{scared:[.85,1]},
  'hit-by-vehicle':{scared:[.9,1],angry:[.6,6]},
  'fell-in-public':{embarrassed:[.5,.5]},
  'saw-violence':{scared:[.45,.25]},
  'near-miss':{scared:[.5,.25],angry:[.3,.375]},
  crash:{scared:[.6,1],angry:[.6,6],stressed:[.5,2.5]},
  mugged:{scared:[.9,4],stressed:[.6,2.5],angry:[.5,24]},
  helped:{happy:[.45,1.5]},
  'exam-passed':{happy:[.7,6]},
  'exam-failed':{sad:[.6,48],embarrassed:[.4,.5]},
  breakup:{sad:[.9,120],angry:[.4,24]},
  bereaved:{sad:[.9,120]},
  'called-out':{embarrassed:[.6,.5],angry:[.3,.375]},
  'big-night':{excited:[.7,6]},
  'kept-waiting':{bored:[.45,.25]}
}
export const events:readonly string[]=Object.freeze(Object.keys(table))
const tempered=new Set<Feeling>(['sad','angry','scared','stressed','embarrassed'])
const limit=8,people=500,margin=.03
const clamp=(n:number,a=0,b=1)=>Math.min(b,Math.max(a,n))
export const temper=(resolve:number,composure=0)=>1.2-.4*resolve-composure/100
/** Independent sources of one feeling. The order never matters. */
export const both=(a:number,b:number)=>1-(1-a)*(1-b)

export type Entry={at:number,cause:string|null,peaks:Peaks,hours:Peaks}
const own=<T extends object>(o:T)=>Object.keys(o) as (keyof T)[]
export const strengthOf=(e:Entry,name:Feeling,instant:number)=>
  e.peaks[name]===undefined?0:fade(e.peaks[name]!,e.hours[name]!,instant-e.at)
const strongest=(e:Entry,instant:number)=>Math.max(...own(e.peaks).map(n=>strengthOf(e,n,instant)))
const live=(e:Entry,instant:number)=>instant>=e.at&&own(e.hours).some(n=>instant-e.at<e.hours[n]!*hour)
/** A stored entry, or undefined when any part of it is damaged. */
export function readEntry(value:unknown):Entry|undefined{
  const v=value as Entry|null
  if(!v||typeof v!=='object'||!Number.isSafeInteger(v.at)||!(v.cause===null||typeof v.cause==='string')||
    !v.peaks||!v.hours||typeof v.peaks!=='object'||typeof v.hours!=='object')return
  const names=own(v.peaks)
  if(!names.length||names.length!==own(v.hours).length)return
  for(const n of names){
    const peak=v.peaks[n],hours=v.hours[n]
    if(!feelings.includes(n)||typeof peak!=='number'||!(peak>=0&&peak<=1)||
      typeof hours!=='number'||!(hours>0)||!Number.isFinite(hours))return
  }
  return {at:v.at,cause:v.cause,peaks:{...v.peaks},hours:{...v.hours}}
}
/** A missing or damaged record is an empty list. */
export function readWarmDays(saved:unknown){
  const s=saved as {version?:unknown,warmDays?:unknown}|null|undefined
  const days=s?.version===1&&Array.isArray(s.warmDays)?s.warmDays:[]
  return days.length<=5&&days.every(d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d))?[...new Set(days as string[])].sort():[]
}
export function leader(s:Strengths,current?:Feeling){
  let best:Feeling|undefined
  for(const n of feelings)if(s[n]>(best?s[best]:0))best=n
  // A new leader must be clearly ahead, so two close feelings never flicker.
  return current&&best&&s[current]>0&&s[best]-s[current]<=margin?current:best
}

export type Weather={apparent:number,sky:string,precipitation:string}
export type Sources={
  now():number
  calendar:Calendar
  weather():Weather|undefined
  /** This person's own sittings, only when a validated timetable knows them. */
  sittings?(id:string,from:number,until:number):readonly {start:number,end:number}[]|undefined
  composure?(id:string):number
  /** True outdoors, false indoors, undefined when the place is not known. */
  outdoors?(id:string):boolean|undefined
  talking?(id:string):boolean
  /** How well this person knows a listener. */
  stage?(id:string,listener:string):string|undefined
  yielded?(id:string):boolean
  /** False when the last commit did not reach the disk. */
  durable?():boolean
}
export type SourceName='calendar'|'weather'|'timetable'|'perception'
export type Mood=Readonly<Strengths&{instant:number,revision:number,step:boolean,changedAt:number|null}>
type Listener=(mood:Mood)=>void
type Day={key:string,alive:boolean,factor:number,exam:Exams,happy:number,fresh:boolean,bored:number}
type State={entries:Map<string,Entry>,revision:number,step:boolean,changedAt:number|null,leading?:Feeling,
  day?:Day,exam?:Exams['state'],unsaved?:boolean,lead?:Lead&{second:number,revision:number,generation:number}}
type Note={kind:'event'|'leader'|'write'|'diagnostic',instant:number,[field:string]:unknown}
const nobody:Lead=Object.freeze({strength:0})
const neutral=Object.fromEntries(feelings.map(n=>[n,0])) as Strengths
const none=()=>({...neutral})

export function moods(r:Pick<Residents,'get'|'facts'|'commit'|'serial'|'subscribe'|'current'>,src:Sources,saved?:unknown,checkpoint=()=>{}){
  let warmDays=readWarmDays(saved),stopped=false,active=true,generation=0,second=NaN,scheduled=false,failing=false
  const definitions=new Map(Object.entries(table))
  const states=new Map<string,State>(),forced=new Map<string,Strengths>()
  const listeners=new Map<string,Set<Listener>>()
  const modifiers=new Map<string,Map<string,Partial<Record<Feeling,number>>>>()
  const dirty=new Map<string,Set<string>>(),made=new Map<string,Set<string>>()
  const off=new Set<SourceName>(),notes:Note[]=[]
  const on=(name:SourceName)=>!off.has(name)
  function note(n:Note){
    notes.push(n)
    if(notes.length>1000)notes.shift()
  }
  function diagnose(reason:string){
    note({kind:'diagnostic',instant:src.now(),reason})
    console.warn(provider,reason)
  }
  const add=(map:Map<string,Set<string>>,id:string,event:string)=>{
    if(!map.has(id))map.set(id,new Set())
    map.get(id)!.add(event)
  }
  const person=(id:string)=>typeof id==='string'?r.get(id):undefined
  function state(id:string){
    let s=states.get(id)
    if(s||!person(id))return s
    s={entries:new Map(),revision:0,step:false,changedAt:null}
    for(const [field,fact] of r.facts(id,provider)){
      const event=(JSON.parse(field) as string[])[2],{version,value}=fact as {version:number,value:unknown}
      const e=version===1&&definitions.has(event)?readEntry(value):undefined
      if(!e)continue
      s.entries.set(event,e)
      if(e.at>(s.changedAt??-Infinity))s.changedAt=e.at
    }
    states.set(id,s)
    if(states.size>people)for(const [old,row] of states)
      if(old!==id&&!listeners.has(old)&&!dirty.has(old)&&!forced.has(old)&&!modifiers.has(old)&&!row.unsaved){states.delete(old);break}
    return s
  }

  /** The leading feeling now. A fade is slow, so it is read once a second. */
  function lead(id:string):Lead{
    const s=stopped?undefined:state(id)
    if(!s)return nobody
    const now=src.now(),at=Math.floor(now/1000),old=s.lead
    if(old?.second===at&&old.revision===s.revision&&old.generation===generation)return old
    settle(id,s,false)
    const strength=s.leading?strengths(id,s,now)[s.leading]:0
    // An unchanged feeling keeps its object, so nobody works on it again.
    if(old&&old.leading===s.leading&&old.strength===strength){
      old.second=at;old.revision=s.revision;old.generation=generation
      return old
    }
    s.lead={leading:s.leading,strength,second:at,revision:s.revision,generation}
    return s.lead
  }
  const body=motion(lead,seed)

  // The exam period and the time of day are the same for everybody.
  let shared:{key:number,minute:number,date:string,period:ReturnType<typeof period>,
    resolve:(date:string,minute:number)=>number}|undefined
  function clock(instant:number){
    const key=Math.floor(instant/60000)
    if(shared?.key!==key){
      const at=src.calendar.at(instant)
      // Every student uses the same Toronto time for a given exam boundary.
      const times=new Map<string,number>()
      const resolve=(date:string,minute:number)=>{
        const slot=date+'/'+minute
        if(!times.has(slot))times.set(slot,src.calendar.resolve(date,minute)[0])
        return times.get(slot)!
      }
      shared={key,minute:at.minuteOfDay,date:at.date,period:period(src.calendar,instant),resolve}
    }
    return shared!
  }
  function day(id:string,s:State,instant:number):Day{
    // Worked out once a minute. Exams end on whole minutes.
    const now=src.now(),minute=Math.floor(instant/60000),here=minute===Math.floor(now/60000)
    const key=minute+'/'+here+'/'+generation
    if(s.day?.key===key)return s.day
    const p=person(id),c=clock(instant)
    const blank:Day={key,alive:false,factor:0,exam:{state:'none',stress:0},happy:0,fresh:false,bored:0}
    if(!p||p.death!==undefined)return s.day=blank
    // Without an assignment the current duty is already on the resident.
    const duty=p.assignments.length?r.current(id)?.duty??p.duty:p.duty
    const exam=on('calendar')&&student(p,duty)?
      exams(src.calendar,id,minute*60000,on('timetable')?src.sittings:undefined,c.period,c.resolve):blank.exam
    // Only the present sky is known.
    const w=here&&on('weather')?src.weather():undefined
    const pleasure=w?pleasant(w.apparent,w.sky,w.precipitation):0,news=pleasure?novelty(c.date,warmDays):0
    const on_=shiftMinute(p.shift,c.minute)
    return s.day={key,alive:true,factor:temper(p.personality.resolve,src.composure?.(id)??0),exam,
      happy:pleasure&&lovely(pleasure,news)*(src.outdoors?.(id)===true?1:.5),
      // The third warm day is exactly 0.7 × 0.7, which binary fractions miss.
      fresh:news>=.49-1e-9,
      bored:on_===undefined?0:bored(id,on_)}
  }
  function strengths(id:string,s:State,instant:number):Strengths{
    const total=none(),held=forced.get(id)
    if(!active)return total
    if(held)return {...held}
    const d=day(id,s,instant)
    if(!d.alive)return total
    for(const e of s.entries.values())for(const n of own(e.peaks))total[n]=both(total[n],strengthOf(e,n,instant))
    total.happy=both(total.happy,d.happy)
    total.stressed=both(total.stressed,Math.min(1,d.exam.stress*d.factor))
    if(d.exam.ended!==undefined)total.excited=both(total.excited,fade(.7,6,instant-d.exam.ended))
    if(d.bored&&!src.talking?.(id))total.bored=both(total.bored,d.bored)
    for(const m of modifiers.get(id)?.values()??[])for(const n of own(m))total[n]=Math.min(1,total[n]*m[n]!)
    return total
  }
  const view=(s:State|undefined,values:Strengths,instant:number):Mood=>Object.freeze({...values,instant,
    revision:s?.revision??0,step:s?.step??false,changedAt:s?.changedAt??null})
  function readMood(id:string,instant=src.now()):Mood{
    const s=stopped||!Number.isFinite(instant)?undefined:state(id)
    return view(s,s?strengths(id,s,instant):none(),instant)
  }
  function hear(id:string,mood:Mood){
    for(const fn of [...listeners.get(id)??[]])if(listeners.get(id)?.has(fn))
      try{fn(mood)}catch(error){console.error(provider,error)}
  }
  /** Settles who leads now and tells listeners. `step` marks a jump, not a fade. */
  function settle(id:string,s:State,step:boolean,raised?:readonly Feeling[]){
    const instant=src.now(),values=strengths(id,s,instant),before=s.leading
    const top=raised?leader(values):undefined
    s.leading=top&&raised?.includes(top)?top:leader(values,before)
    const changed=s.leading!==before
    if(!step&&!changed)return
    if(changed)note({kind:'leader',instant,id,from:before??null,to:s.leading??null,step})
    if(step)s.revision++
    s.step=step;s.changedAt=instant
    hear(id,view(s,values,instant))
  }
  function schedule(){
    if(scheduled)return
    scheduled=true
    queueMicrotask(()=>{scheduled=false;flush()})
  }
  function keep(id:string,event:string){add(dirty,id,event);schedule()}

  function changes(id:string,touched:Set<string>):Change[]{
    const s=states.get(id)!,instant=src.now(),peaks:Peaks={},rows:Change[]=[]
    // resident-model cannot delete, so finished entries become null here.
    for(const [event,e] of [...s.entries])if(e.at<=instant&&!live(e,instant)){s.entries.delete(event);touched.add(event)}
    for(const event of touched){
      const e=s.entries.get(event)
      rows.push({kind:'fact',id,provider,key:event,version:1,value:e?structuredClone(e):null})
      if(e)for(const n of own(e.peaks))peaks[n]=Math.max(peaks[n]??0,e.peaks[n]!)
    }
    for(const n of own(peaks))rows.push({kind:'mood',id,key:provider+'/'+n,value:peaks[n]!})
    return rows
  }
  function write(ids:string[],rows:Map<string,Change[]>):boolean{
    const all=ids.flatMap(id=>rows.get(id)!)
    const attempt=()=>r.commit(provider,r.serial(provider)+1,Object.fromEntries(ids.map(id=>[id,person(id)!.revision])),all)
    let result=attempt()
    if(result.status==='stale')result=attempt()
    note({kind:'write',instant:src.now(),ids,status:result.status,events:all.flatMap(c=>c.kind==='fact'?[c.key]:[])})
    return result.status==='committed'
  }
  /** One commit holds everything that happened to everybody in this frame. */
  function flush(){
    if(stopped||!dirty.size)return
    const rows=new Map([...dirty].map(([id,touched])=>[id,changes(id,touched)])),ids=[...rows.keys()]
    dirty.clear()
    // One refused person must not cost the others their memory.
    const bad=write(ids,rows)?[]:ids.length===1?ids:ids.filter(id=>!write([id],rows))
    for(const id of bad){const s=states.get(id);if(s)s.unsaved=true}
    const lost=bad.length>0||src.durable?.()===false
    if(lost&&!failing)diagnose(bad.length?'Refused write for '+bad.join(' '):'Unsaved feelings')
    failing=lost
  }

  type Options={instant?:number,cause?:string,scale?:number}
  function feel(id:string,event:string,{instant=src.now(),cause,scale=1}:Options={}):'recorded'|'merged'|'unknown'|'refused'{
    if(stopped||!active)return 'refused'
    const p=person(id),row=definitions.get(event)
    if(!p||!row)return 'unknown'
    if(p.death!==undefined||!Number.isSafeInteger(instant)||!(scale>=0&&scale<=1)||
      cause!==undefined&&cause!=='player'&&!person(cause))return 'refused'
    const s=state(id)!,old=s.entries.get(event),merged=!!old&&live(old,instant)
    const factor=temper(p.personality.resolve,src.composure?.(id)??0)
    const e:Entry={at:instant,cause:cause??(merged?old!.cause:null),peaks:{},hours:{}},names=own(row)
    for(const n of names){
      const [peak,hours]=row[n]!,P=clamp(peak*scale*(tempered.has(n)?factor:1))
      e.peaks[n]=merged?both(strengthOf(old!,n,instant),P):P
      e.hours[n]=hours
    }
    for(const [k,v] of [...s.entries])if(v.at<=instant&&!live(v,instant)){s.entries.delete(k);keep(id,k)}
    s.entries.delete(event)
    if(s.entries.size>=limit){
      const [faint]=[...s.entries].reduce((a,b)=>strongest(b[1],instant)<strongest(a[1],instant)?b:a)
      s.entries.delete(faint);keep(id,faint)
    }
    s.entries.set(event,e);add(made,id,event);keep(id,event)
    const result=merged?'merged' as const:'recorded' as const
    note({kind:'event',instant,id,event,cause:e.cause,result})
    settle(id,s,true,names)
    return result
  }
  function soothe(id:string,cause:string,factor=.5){
    const s=stopped||!active?undefined:state(id)
    if(!s||!(factor>=0&&factor<=1))return false
    let eased=false
    for(const [event,e] of s.entries)if(e.cause===cause)for(const n of ['angry','scared'] as const)if(e.peaks[n]){
      s.entries.set(event,{...s.entries.get(event)!,peaks:{...s.entries.get(event)!.peaks,[n]:e.peaks[n]!*factor}})
      keep(id,event);eased=true
    }
    if(eased){
      note({kind:'event',instant:src.now(),id,event:'soothed',cause})
      settle(id,s,true)
    }
    return eased
  }
  function modify(id:string,owner:string,multipliers:Partial<Record<Feeling,number>>){
    const s=stopped?undefined:state(id),names=own(multipliers)
    if(!s||!owner||names.some(n=>!feelings.includes(n)||!(multipliers[n]!>=0&&multipliers[n]!<=2)))throw RangeError('Invalid mood modifier')
    const token={...multipliers}
    if(!modifiers.has(id))modifiers.set(id,new Map())
    modifiers.get(id)!.set(owner,token)
    settle(id,s,true,names)
    return ()=>{
      const rows=modifiers.get(id)
      if(stopped||rows?.get(owner)!==token)return
      rows.delete(owner)
      if(!rows.size)modifiers.delete(id)
      const now=state(id)
      if(now)settle(id,now,true)
    }
  }
  function define(event:Definition){
    const rows=Object.entries(event.feelings)
    if(stopped||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(event.id)||definitions.has(event.id)||!rows.length||
      rows.some(([n,[peak,hours]])=>!feelings.includes(n as Feeling)||!(peak>=0&&peak<=1)||!(hours>0&&Number.isFinite(hours))))return false
    definitions.set(event.id,structuredClone(event.feelings))
    // A saved entry of this event could not be read before now.
    for(const [id,s] of states){
      const f=r.facts(id,provider).find(([k])=>JSON.parse(k)[2]===event.id)?.[1] as {version:number,value:unknown}|undefined
      const e=f?.version===1?readEntry(f.value):undefined
      if(e)s.entries.set(event.id,e)
    }
    return true
  }
  /** What gives the leading feeling its largest part, if this listener may know. */
  function reason(id:string,listener:string):Reason|undefined{
    const {leading}=lead(id),s=states.get(id)
    // A forced feeling came from nowhere.
    if(stopped||!s||!leading||forced.has(id))return
    const now=src.now(),{exam,factor,happy,fresh}=day(id,s,now)
    const parts=[...s.entries].map(([event,e]):[string,number]=>[event,strengthOf(e,leading,now)])
    if(leading==='happy')parts.push([fresh?'first-warm-days':'lovely-day',happy])
    if(leading==='stressed')parts.push([exam.state==='revision'?'revision':'exam-period',Math.min(1,exam.stress*factor)])
    if(leading==='excited'&&exam.ended!==undefined)parts.push(['last-exam',fade(.7,6,now-exam.ended)])
    const [cause,part]=parts.reduce((a,b)=>b[1]>a[1]?b:a,['',0])
    if(part&&tells(cause,src.stage?.(id,listener)))return cause
  }
  const service=Object.freeze({
    readMood,feel,soothe,modify,define,
    watchMood(id:string,fn:Listener){
      if(stopped)return ()=>{}
      const s=state(id),token:Listener=m=>fn(m)
      if(!listeners.has(id))listeners.set(id,new Set())
      listeners.get(id)!.add(token)
      if(s){
        // Start from the present, so watching is not itself a change.
        s.leading=leader(strengths(id,s,src.now()),s.leading)
        s.exam=day(id,s,src.now()).exam.state
      }
      return ()=>{
        const set=listeners.get(id)
        if(set?.delete(token)&&!set.size)listeners.delete(id)
      }
    },
    /** What the body expresses: eased for people on screen, held for others. */
    expression(id:string){
      const {leading,strength}=lead(id),yielded=!stopped&&!!src.yielded?.(id),drawn=stopped?undefined:body.read(id)
      const held=posture(leading,strength)
      if(yielded)return Object.freeze({...posture(undefined,0),leading,e:held.e,yielded})
      return Object.freeze({...held,...drawn&&{angles:drawn.angles,speed:drawn.speed},yielded})
    },
    /** How the voice should sound now. A request: the voice keeps its own limits. */
    speech(id:string){
      const {leading,strength}=lead(id)
      return Object.freeze({leading,strength,...voice(leading,strength)})
    },
    reason,
    /** A later owner draws one part itself. Undefined when someone else has it. */
    claim(id:string,part:Part,owner:string){return stopped||!person(id)?undefined:body.claim(id,part,owner)}
  })
  const offRecords=r.subscribe(undefined,e=>{
    if(e.producer!==provider)for(const id of e.ids){const s=states.get(id);if(s)s.day=s.lead=undefined}
  })
  let sky=''
  return {service,flush,feel,soothe,on,body,
    /** Late facts such as a changed trait take effect at the next read. */
    refresh(id?:string){
      if(id===undefined)generation++
      else{const s=states.get(id);if(s)s.day=s.lead=undefined}
    },
    update(){
      if(stopped)return
      const now=src.now(),w=on('weather')?src.weather():undefined
      const next=Math.floor(now/60000)+JSON.stringify(w??null)
      if(next!==sky){
        sky=next;generation++
        const {date}=clock(now),kept=date.slice(5)>='03-01'?since(date,warmDays):warmDays
        const seen=w&&date.slice(5)>='03-01'&&date.slice(5)<='06-30'&&kept.length<5&&!kept.includes(date)&&
          pleasant(w.apparent,w.sky,w.precipitation)>=.5
        if(active&&(seen||kept.length!==warmDays.length)){
          warmDays=seen?[...kept,date].sort():kept
          generation++;checkpoint()
        }
      }
      // A fade is slow. Look at watched people once per game second.
      if(Math.floor(now/1000)!==second){
        second=Math.floor(now/1000)
        if(active)for(const id of [...listeners.keys()]){
          const s=state(id)
          if(!s)continue
          const exam=day(id,s,now).exam.state,moved=s.exam!==undefined&&s.exam!==exam
          s.exam=exam
          settle(id,s,moved)
        }
      }
      flush()
    },
    save:()=>({version:1,warmDays:[...warmDays]}),
    stop(){
      flush()
      stopped=true;offRecords();body.clear()
      states.clear();listeners.clear();modifiers.clear();forced.clear();dirty.clear();made.clear()
    },
    // Test controls.
    enabled:()=>active&&!stopped,
    enable(value:boolean){active=value;generation++},
    force(id:string,values:Partial<Strengths>|null){
      const s=state(id)
      if(!s)throw Error('Unknown resident '+id)
      if(values&&own(values).some(n=>!feelings.includes(n)||!(values[n]!>=0&&values[n]!<=1)))throw RangeError('Invalid strengths')
      if(values)forced.set(id,{...none(),...values})
      else forced.delete(id)
      settle(id,s,true,feelings)
    },
    source(name:SourceName,value:boolean){
      if(value)off.delete(name);else off.add(name)
      generation++
    },
    reset(){
      const held=[...forced.keys()]
      forced.clear();warmDays=[];generation++;body.reset()
      for(const [id,list] of made){
        const s=state(id)
        if(!s)continue
        for(const event of list){s.entries.delete(event);add(dirty,id,event)}
        if(!held.includes(id))held.push(id)
      }
      made.clear();notes.length=0
      flush();checkpoint()
      for(const id of held){const s=state(id);if(s)settle(id,s,true,feelings)}
    },
    entries:(id:string)=>Object.fromEntries(structuredClone([...state(id)?.entries??[]])),
    trace:()=>structuredClone(notes)
  }
}
export type Moods=ReturnType<typeof moods>['service']
