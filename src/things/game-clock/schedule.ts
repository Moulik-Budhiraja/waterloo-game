import {boundary,day,freeze,integer,iso,key,max,min,offset,serviceInstant,weekday,type calendarBook} from './calendar.ts'

export type Kind='end'|'cancel'|'start'|'departure'|'deadline'|'appointment'|'interrupt'
export type Entry={id:string,payload?:unknown,reason?:string}&(
  {start:number,end:number}|{minute:number}|{seconds:number}|{instant:number,kind?:Kind})
export type Rules={
  zone?:'America/Toronto',first?:string,last?:string,mask?:boolean[],calendarId?:string,
  predicate?:(date:ReturnType<ReturnType<typeof calendarBook>['record']>)=>boolean,
  weekly?:Entry[],holiday?:Entry[],replace?:{date:string,entries:Entry[]}[],
  additions?:{date:string,entries:Entry[]}[],removals?:{date:string,ids:string[]}[],once?:Entry[]
}
export type Event={owner:string,id:string,kind:Kind,instant:number,start:number,end:number,
  serviceDate:string,source:string,payload?:unknown,reason?:string}
export const phases={end:0,cancel:0,start:1,appointment:1,departure:2,deadline:2,interrupt:3}
const noEvents=freeze<Event[]>([])
export function name(s:string){
  if(typeof s!=='string'||!/^[A-Za-z0-9_.:-]+$/.test(s))throw TypeError('Invalid ID')
  return s
}
// Several schedules often ask for the same instant in one tick.
let lastInstant=-1,lastDate=0
export function localKey(t:number){
  integer(t)
  if(t!==lastInstant){
    lastDate=Math.floor((t+offset(t)*60000)/day)
    lastInstant=t
  }
  return lastDate
}
const finalDay=localKey(max)

// All schedules see the same minute boundary in a given simulation tick.
let recentTick=-1,recentMinute=0
function localMinute(t:number){
  if(t!==recentTick){
    recentMinute=(Math.floor(t/60000)+offset(t))%1440
    recentTick=t
  }
  return recentMinute
}
const cmp=(a:string,b:string)=>a<b?-1:a>b?1:0
export const order=(a:Event,b:Event)=>a.instant-b.instant||phases[a.kind]-phases[b.kind]||
  cmp(a.owner,b.owner)||cmp(a.id,b.id)||cmp(a.serviceDate,b.serviceDate)||cmp(a.kind,b.kind)
export function validateEvent(e:Event){
  integer(e.instant)
  name(e.id)
  if(!Object.hasOwn(phases,e.kind))throw TypeError('Invalid kind')
}
export function schedule(book:ReturnType<typeof calendarBook>,owner:string,id:string,input:Rules,{cacheHours=false}={}){
  const {predicate,...plain}=input
  const rules=freeze(structuredClone(plain))
  const first=key(rules.first??'2000-01-01'),last=key(rules.last??'9999-12-31')
  const {mask,weekly=[],holiday,once=[]}=rules
  if(last<first||rules.zone!==undefined&&rules.zone!=='America/Toronto'||
    mask&&(mask.length!==7||Array.from(mask).some(x=>typeof x!=='boolean')))throw RangeError('Invalid schedule')
  const minutes=new Set<number>()
  let reach=2,step=60000
  function mark(minute:number){
    minutes.add(minute)
    // The first legal minute after the spring gap receives all missing times.
    if(minute>=120&&minute<180)minutes.add(180)
  }
  function validate(entries:Entry[],absolute=false){
    const seen=new Set<string>()
    for(const e of entries){
      if(seen.has(name(e.id))||absolute!==('instant'in e)||
        ['start','minute','seconds','instant'].filter(k=>k in e).length!==1)throw TypeError('Conflicting entry')
      seen.add(e.id)
      // A frozen payload can still contain mutable dates or maps.
      // Keep their merge decisions live, along with exact event times.
      if(!('start'in e)||e.payload!=null)cacheHours=false
      if('start'in e){
        integer(e.end,integer(e.start,0,1439)+1,2880)
        mark(e.start);mark(e.end%1440)
      }else if('minute'in e)mark(integer(e.minute,0,1439))
      else if('seconds'in e){
        step=1000
        reach=Math.max(reach,Math.ceil(integer(e.seconds,0,Math.floor((max-min)/1000)+86400)/86400)+1)
      }
      else{
        integer(e.instant)
        if(e.kind!==undefined&&!Object.hasOwn(phases,e.kind))throw TypeError('Invalid kind')
      }
    }
  }
  validate(weekly);validate(holiday??[]);validate(once,true)
  function dated(items:{date:string,entries:Entry[]}[]=[]){
    const map=new Map<number,Entry[]>()
    for(const {date,entries} of items){
      const k=integer(key(date),first,last)
      if(map.has(k))throw TypeError('Duplicate date')
      validate(entries)
      map.set(k,entries)
    }
    return map
  }
  const replace=dated(rules.replace),add=dated(rules.additions)
  const remove=new Map<number,string[]>()
  for(const {date,ids} of rules.removals??[]){
    const k=integer(key(date),first,last)
    if(remove.has(k)||new Set(ids.map(name)).size!==ids.length)throw TypeError('Duplicate removal')
    remove.set(k,ids)
  }
  function baseEntries(k:number){
    // A regular week without holiday rules only needs the weekday.
    if(cacheHours&&!predicate&&!holiday&&!book.additions.size)
      return replace.get(k)??(!mask||mask[weekday(k)]?weekly:[])
    const r=book.record(k,rules.calendarId)
    const variant=holiday&&r.holidays.length?holiday:undefined
    return replace.get(k)??variant??((!mask||mask[r.dayOfWeek])&&(!predicate||predicate(r))?weekly:[])
  }
  function entries(k:number){
    const base=baseEntries(k)
    const list=[...base.filter(e=>!remove.get(k)?.includes(e.id)),...add.get(k)??[]]
    if(new Set(list.map(e=>e.id)).size!==list.length)throw TypeError('Conflicting addition')
    return list
  }
  for(const k of add.keys())entries(k)
  function event(e:Entry,date:string,start:number,end:number,kind:Kind):Event{
    return freeze({owner,id:id+'.'+e.id,serviceDate:date,start,end,instant:start,kind,source:owner+'/'+id,
      payload:e.payload??null,...(e.reason?{reason:e.reason}:{})})
  }
  const fixed=once.flatMap(e=>'instant'in e?[event(e,iso(localKey(e.instant)),e.instant,e.instant,e.kind??'deadline')]:[]).sort(order)
  // Toronto offsets are whole minutes. Even at a clock change, a recurring
  // window or appointment falls on a minute, and service times on a second.
  // Absolute events can land on any millisecond. Keep predicates live.
  const aligned=!fixed.length&&!predicate

  // For a clock-owned schedule of plain opening hours, queries within
  // one Toronto day merge exactly the same service dates. Only the
  // clipping interval changes, including across a repeated hour.
  let recent=-1,windowsAtDate:Event[]=[]
  function range(from:number,through:number){
    integer(from);integer(through,from,max)
    const result=fixed.filter(e=>e.instant>=from&&e.instant<=through)
    if(!weekly.length&&!holiday?.length&&!replace.size&&!add.size)return result
    const endDate=localKey(through),startDate=localKey(from)
    const reusable=cacheHours&&aligned&&!book.additions.size&&startDate===endDate
    if(reusable&&startDate===recent)
      return windowsAtDate.filter(w=>w.start<=through&&w.end>from).map(w=>freeze({...w}))
    const windows:Event[]=[]
    const hi=Math.min(last,endDate+1)
    for(let k=Math.max(first,startDate-reach);k<=hi;k++){
      const date=iso(k)
      let noon:number|undefined
      for(const e of entries(k)){
        if('instant'in e)continue
        if('seconds'in e){
          const t=(noon??=boundary(date,720))+(e.seconds-43200)*1000
          if(t>=from&&t<=through)result.push(event(e,date,serviceInstant(date,e.seconds),t,'departure'))
        }else if('minute'in e){
          const t=boundary(date,e.minute)
          if(t>=from&&t<=through)result.push(event(e,date,t,t,'appointment'))
        }else{
          const start=boundary(date,e.start),endKey=k+Math.floor(e.end/1440)
          if(endKey>finalDay)continue
          const end=boundary(iso(endKey),e.end%1440)
          if(end>start)windows.push(event(e,date,start,end,'start'))
        }
      }
    }
    const merged:Event[]=[],byResult=new Map<string,number>()
    for(const w of windows.sort(order)){
      const result=JSON.stringify(w.payload),i=byResult.get(result),prior=i===undefined?undefined:merged[i]
      if(prior&&prior.end>=w.start)
        merged[i!]=freeze({...prior,end:Math.max(prior.end,w.end)})
      else {byResult.set(result,merged.length);merged.push(w)}
    }
    // Bound retained events even for a densely packed timetable.
    if(reusable&&merged.length<=16){recent=startDate;windowsAtDate=merged}
    return [...result,...merged.filter(w=>w.start<=through&&w.end>from)].sort(order)
  }
  function between(from:number,through:number){
    if(aligned&&!book.additions.size&&through-from<=step){
      integer(from);integer(through,from,max)
      if(Math.floor(from/step)===Math.floor(through/step))return noEvents
      if(step===60000&&!minutes.has(localMinute(through)))return noEvents
    }
    return freeze(range(from,through).flatMap(e=>{
      const list=e.instant>from?[e]:[]
      if(e.kind==='start'&&e.end>from&&e.end<=through)list.push(freeze({...e,instant:e.end,kind:'end' as const}))
      return list
    }).sort(order))
  }
  function next(after:number){
    integer(after)
    let t=after
    const fixedNext=fixed.find(e=>e.instant>after)
    if(!weekly.length&&!holiday?.length&&!replace.size&&!add.size)return fixedNext??null
    if(!replace.size&&!add.size&&!holiday?.length&&mask&&!mask.some(Boolean))return fixedNext??null
    if(!predicate&&!replace.size&&!add.size&&!remove.size&&!holiday&&(!mask||mask.every(Boolean))&&
      weekly.length===1&&'start' in weekly[0]&&weekly[0].start===0&&weekly[0].end===1440){
      const start=boundary(iso(first),0),end=boundary(iso(Math.min(last+1,finalDay)),0)
      const t=after<start?start:end
      if(t<=after||fixedNext&&fixedNext.instant<t)return fixedNext??null
      return between(t-1,t)[0]??fixedNext??null
    }
    const limit=Math.min(max,(last+reach+2)*day,fixedNext?.instant??max)
    t=Math.max(t,first*day-1)
    while(t<limit){
      const stop=Math.min(limit,t+8*day)
      const match=between(t,stop)[0]
      if(match)return match
      t=stop
    }
    return fixedNext??null
  }
  return {between,next,active:(t:number)=>freeze(range(t,t).filter(w=>w.start<=t&&t<w.end)),once,
    resolution:aligned?step:1}
}
