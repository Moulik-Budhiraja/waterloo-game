import {freeze,integer,iso,key,max,min} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Calendar} from '../events-calendar/index.ts'
import {edition} from '../events-calendar/catalogue.ts'
import type {SportsRules} from '../sports-rules/index.ts'
import type {Timetable} from '../uw-course-timetable/index.ts'
import {amenities,closedPool,home,keys,local,minute,order,outdoor,owner,resolveGames,resources,site,slot,type Slot} from './edition.ts'
import {allocate,install,recreation} from './recreation.ts'
import {draw} from './league.ts'

export const version='2026-12-19'
type Environment={storm?:boolean,snow?:boolean,ends?:Record<string,number>,peaks?:Record<string,number>,extra?:Slot[]}
type Ready={ready:boolean,usable?:number,reason?:string,measured?:number,seats?:number[],playable?:boolean}
type Edit={receipt:string,provider:string,expected:number,instant:number,id:string,booking?:Slot,ready?:Ready,cancel?:string,finish?:number,complete?:boolean}
type Saved={edition:string,revision:number,edits:Edit[],cursor:number}
type Inputs={events?:Calendar,sports?:SportsRules,classes?:Timetable,rooms?:Record<string,string>,weather?:()=>Environment,checkpoint?:()=>void,saved?:Saved}
const validGround=(g:string)=>keys.includes(g)||amenities.includes(g)||g==='cif-pair'
const count=(n:number)=>Number.isSafeInteger(n)&&n>=0
function valid(e:Edit){
 if(typeof e?.id!=='string'||!e.id||typeof e.receipt!=='string'||typeof e.provider!=='string'||!e.receipt||!e.provider||!count(e.expected)||!count(e.instant)||e.instant<min||e.instant>max||
  [e.ready,e.booking,e.cancel,e.finish].filter(x=>x!==undefined).length!==1)return false
 if(e.ready)return validGround(e.id)&&typeof e.ready.ready==='boolean'&&[e.ready.usable,e.ready.measured,...e.ready.seats??[]].every(n=>n===undefined||count(n))
 if(e.finish!==undefined)return count(e.finish)&&e.finish<=max&&e.finish>=min
 if(!e.booking)return typeof e.cancel==='string'&&!!e.cancel
 const b=e.booking
 return b.id===e.id&&validGround(b.ground)&&count(b.capacity)&&count(b.start)&&count(b.end)&&b.start>=min&&b.end<=max&&b.end>b.start&&
  !!b.sport&&!!b.source&&['closure','academic','varsity','league','practice','service','drop-in'].includes(b.kind)&&
  b.start>=local(b.date,0)&&b.start<local(b.date,1440)&&b.end<=local(b.date,2880)
}
export function accepts(value:unknown){
 try{
  const s=value as Saved
  return s.edition===version&&count(s.cursor)&&Array.isArray(s.edits)&&s.edits.length===s.revision&&
   s.edits.every((e,i)=>valid(e)&&e.expected===i)&&new Set(s.edits.map(e=>e.receipt)).size===s.revision
 }catch{return false}
}
export function crowd(peak:number,minutes:number,limits:number[]){
 let left=peak
 const areas=limits.map(n=>{const take=Math.min(n,left);left-=take;return take})
 return {peak,areas,excess:left,target:Math.floor((peak-left)*Math.max(0,Math.min(30,minutes))/30),present:0,departing:0}
}
export function createSchedule(clock:GameClock,input:Inputs={}){
 if(input.saved&&!accepts(input.saved))throw Error('Invalid athletics edition')
 const {events,sports,classes}=input
 let state:Saved=structuredClone(input.saved??{edition:version,revision:0,edits:[],cursor:clock.now().instant})
 const cleanup=[install(clock)],years=new Map<number,Slot[]>(),terms=new Map<string,ReturnType<typeof draw>>()
 const daily=new Map<string,ReturnType<typeof allocate>>()
 let stopped=false,weather=input.weather?.()??{}
 function invalidate(){years.clear();terms.clear();daily.clear();cached=undefined;edgeDate=''}
 function season(year:number){
  return freeze([...ledger(year),...ledger(year+1)].filter(r=>r.season===String(year)).sort(order))
 }
 function ledger(year:number){
  if(!years.has(year))years.set(year,freeze(home(year,events,sports)))
  return years.get(year)!
 }
 function academic(year:number){
  const rows:Slot[]=[]
  for(const original of edition(year).filter(r=>r.series==='event-convocation'&&r.site==='pac')){
   const e=events?.get(original.id)??original
   if(!e.cancelled)rows.push(slot(e.id,e.date,'pac-main','convocation','academic',e.setup,e.release,0))
  }
  return rows
 }
 function plan(date:string,env:Environment={}){
  const test=!!(env.ends||env.extra)
  if(!test&&daily.has(date))return daily.get(date)!
  const [day]=clock.calendar('uw',date,date),{year,term}=day
  const start=local(date,0),end=local(date,1440)
  const edits=state.edits.filter(e=>e.instant<end)
  const overrides=new Map(edits.filter(e=>e.booking||e.cancel).map(e=>[e.id,e]))
  const ends=Object.fromEntries(edits.filter(e=>e.finish).map(e=>[e.id,e.finish!]))
  const rows=ledger(year).map(r=>({...r})).concat(academic(year))
  for(const r of rows){
   const edit=overrides.get(r.id)??overrides.get(r.fixtureId!)
   if(edit)r.reason=edit.cancel??'replaced'
   const live=sports?.match(r.id)?.snapshot()
   if(live&&['live','dead','break','suspended'].includes(live.phase)&&clock.now().instant>=r.end)
    ends[r.id]=clock.now().instant+minute
  }
  const supplied=[...overrides.values()].flatMap(e=>e.booking?[e.booking]:[]).concat(env.extra??[])
  rows.push(...supplied.map(r=>({...r,resources:resources(r.ground)})))
  resolveGames(rows,{...ends,...env.ends})
  const k=year+'/'+term+'/'+edits.length
  if(!terms.has(k)||test){
   const league=draw(clock,year,term!,rows.filter(r=>!r.reason&&r.kind!=='drop-in'&&r.kind!=='practice'),sports)
   if(!test)terms.set(k,league)
   rows.push(...league.rows)
  }else rows.push(...terms.get(k)!.rows)
  const active=rows.filter(r=>r.start<end&&r.end>start&&r.date===date).map(r=>({...r}))
  for(const r of active){
   const edit=overrides.get(r.id)
   if(r.kind==='league'&&edit&&r.division&&r.source.includes('intramurals.aspx'))r.reason=edit.cancel??'replaced'
  }
  let bound=false
  for(const [room,g] of Object.entries(input.rooms??{})){
   const list=classes?.bookings(room,start,end)
   if(!Array.isArray(list))continue
   if(g==='pac-main')bound=true
   for(const b of list)active.push(slot(b.allocation+'/'+g,date,g,'teaching','academic',b.start,b.end,0,'uw-course-timetable'))
  }
  if(!bound&&day.phase==='exams')active.push(slot(date+'/exam',date,'pac-main','exam','academic',start,end,0))
  for(const r of recreation(clock,date)){
   const override=overrides.get(r.id)
   if(override&&r.kind!=='closure'){active.push({...r,reason:override.cancel??'replaced'});continue}
   const published=supplied.filter(b=>b.date===date&&b.resources.some(g=>r.resources.includes(g)))
   if(r.estimated&&r.kind==='drop-in'&&published.length){
    if(published.some(b=>overrides.get(b.id)?.complete))continue
    r.mixed=true
   }
   active.push(r)
  }
  // Include adjacent locks in allocation, then return only this service day's rows.
  const adjacent=rows.filter(r=>r.date!==date&&r.start<end&&r.end>start)
  const overnight=active.filter(r=>r.end>end)
  if(overnight.length){
   const through=Math.max(...overnight.map(r=>r.end))
   const following=iso(day.dayKey+1)
   adjacent.push(...recreation(clock,following).filter(r=>r.start<through&&r.kind==='closure'),
    ...rows.filter(r=>r.start>=end&&r.start<through))
  }
  const resolved=allocate([...active,...adjacent])
  const result=freeze({accepted:resolved.accepted.filter(r=>r.date===date),rejected:resolved.rejected.filter(r=>r.date===date)})
  if(!test){
   if(daily.size>=32)daily.delete(daily.keys().next().value!)
   daily.set(date,result)
  }
  return result
 }
 function nearby(t:number,env:Environment){
  const d=clock.at(t)
  return [d.dayKey-1,d.dayKey,d.dayKey+1].filter(k=>k>=key('2000-01-01')&&k<=key('9999-12-31')).flatMap(k=>plan(iso(k),env).accepted)
 }
 function describe(r:Slot,t:number,env:Environment,used=new Map<string,number[]>()){
  const g=r.ground,finish=r.end,kickoff=Math.max(r.start,r.actual??r.start),doors=kickoff-30*minute
  const binding=state.edits.slice().reverse().find(e=>e.id===g&&e.ready&&e.instant<=t)?.ready
  const capacity=Math.min(r.capacity,binding?.usable??Infinity)
  const limit=g==='warrior-field'?[1700,3000,1000]:[g==='icefield'?680:600]
  const taken=used.get(g)??limit.map(()=>0)
  const peak=env.peaks?.[r.fixtureId??r.id]??r.peak??0
  const elapsed=Math.floor((t-doors)/minute),left=30-Math.floor((t-finish)/minute)
  const fans=crowd(peak,Math.min(elapsed,left),limit.map((n,i)=>Math.max(0,Math.min(n,binding?.seats?.[i]??n)-taken[i])))
  if(t>=doors&&t<finish+30*minute){
   let need=fans.target
   used.set(g,taken.map((n,i)=>{const add=Math.min(need,fans.areas[i]);need-=add;return n+add}))
  }
  const suspended=outdoor(g)&&(env.storm||binding?.playable===false||!binding&&env.snow)
  const reason=r.reason??(r.kind==='closure'||r.kind==='academic'||r.kind==='service'?r.sport:
    suspended?env.storm?'storm':'unplayable':binding&&!binding.ready?binding.reason??'changeover':null)
  const active=t>=r.start&&t<r.end,open=active&&!r.restriction&&!reason&&r.kind!=='external'&&r.kind!=='gathering'
  const m=clock.at(t).minuteOfDay
  const target=r.kind==='drop-in'?Math.min(capacity,binding?.measured??Math.floor(capacity*(m<720?.5:m<960?.75:1))):capacity
  const setup=r.setup??r.start-15*minute
  return freeze({...r,owner,site:site(g),season:r.season??r.date.slice(0,4),revision:state.revision,sourceRevision:r.revision,
   zone:'America/Toronto',retrieved:r.fixtureId?version:r.estimated?null:'2026-12-26',
   inferred:{time:r.estimated,finish:!r.finish,capacity:true,ground:r.venue==='Waterloo'||r.estimated,peak:r.attendance===undefined},
   setup,doors,kickoff,release:Math.max(r.release??finish,finish),lastEntry:finish,eligibleOnly:!!r.restriction&&active&&!reason,open,reason,
   status:suspended?'suspended':t>=finish?'released':t<setup?'reserved':t<r.start?'setting up':reason?'closed':'ready',
   binding:binding?'attached':'unbound',capacity,target,confirmed:0,present:0,departing:0,remaining:open?capacity:0,fans})
 }
 function queryAt(t:number,env:Environment={}){
  integer(t)
  const used=new Map<string,number[]>()
  const sessions=nearby(t,env).filter(r=>t>=Math.min(r.setup??r.start-15*minute,r.start-30*minute)&&t<Math.max(r.release??r.end,r.end+(r.peak?30*minute:0)))
   .sort(order).map(r=>describe(r,t,env,used))
  return freeze({edition:version,revision:state.revision,instant:t,sessions})
 }
 type Snapshot=ReturnType<typeof queryAt>
 let cached:Snapshot|undefined
 function snapshot(t=clock.now().instant){
  if(cached?.instant!==t)cached=queryAt(t,weather)
  return cached
 }
 function session(id:string,t=clock.now().instant){
  const match=(r:Pick<Slot,'id'|'aliases'>)=>r.id===id||r.aliases?.includes(id)
  const found=snapshot(t).sessions.find(match)
  if(found)return found
  const row=nearby(t,weather).find(match)??plan(clock.at(t).date).rejected.find(match)
  return row?describe(row,t,weather):null
 }
 function slots(g:string,from:number,until:number){
  integer(from);integer(until,from)
  const rows:Slot[]=[]
  if(from===until)return freeze(rows)
  for(let k=Math.max(key('2000-01-01'),clock.at(from).dayKey-1);k<=clock.at(until-1).dayKey;k++){
   for(const r of plan(iso(k)).accepted)if((r.ground===g||r.resources.includes(g))&&r.start<until&&r.end>from)rows.push(r)
  }
  return freeze(rows.sort(order))
 }
 type Flow={id:string,site:string,players:number,fans:number}
 type Change={previous:Snapshot|null,next:Snapshot,cause:string,instant:number,receipt:string,flow:Flow[]}
 function differences(before:Snapshot|null,after:Snapshot){
  const flow=new Map<string,Flow>()
  for(const [sign,frame] of [[-1,before],[1,after]] as const){
   for(const r of frame?.sessions??[]){
    const row=flow.get(r.id)??{id:r.id,site:r.site,players:0,fans:0}
    if(r.open)row.players+=sign*r.target
    if(!r.reason)row.fans+=sign*r.fans.target
    flow.set(r.id,row)
   }
  }
  return [...flow.values()].filter(r=>r.players||r.fans)
 }
 const listeners=new Set<(change:Change)=>void>()
 let previous:Snapshot|null=null
 function publish(cause:string,instant:number,receipt:string){
  if(!listeners.size)return
  const next=snapshot(instant),change=freeze({previous,next,cause,instant,receipt,flow:differences(previous,next)})
  previous=next
  for(const fn of [...listeners])try{fn(change)}catch(error){console.error(owner,error)}
 }
 function subscribe(filter:{site?:string},fn:(c:Change)=>void){
  const notify=(c:Change)=>{if(!filter.site||[c.previous,c.next].some(s=>s?.sessions.some(r=>r.site===filter.site)))fn(c)}
  if(!previous)previous=snapshot()
  listeners.add(notify)
  return ()=>{listeners.delete(notify)}
 }
 function amend(edit:Edit){
  const result=(status:string,reason?:string)=>({status,revision:state.revision,reason})
  if(stopped)return result('unavailable')
  if(edit?.booking)edit={...edit,booking:{...edit.booking,resources:resources(edit.booking.ground)}}
  const prior=state.edits.find(e=>e.receipt===edit.receipt)
  if(prior)return JSON.stringify(prior)===JSON.stringify(edit)?result('accepted'):result('refused','receipt')
  if(edit.expected!==state.revision)return result('stale')
  try{if(!valid(edit))return result('refused','invalid')}catch{return result('refused','invalid')}
  if(edit.booking){
   const b=edit.booking
   if((b.ground==='pac-pool'&&b.kind!=='closure'&&b.end>local(closedPool,0))||
    b.ground==='cif-pair'&&b.capacity>38)return result('refused','resource')
   if(!Array.isArray(b.resources))return result('refused','resources')
  }
  const before=state
  state={...state,revision:state.revision+1,edits:[...state.edits,structuredClone(edit)]}
  invalidate()
  try{snapshot()}catch{state=before;invalidate();return result('refused','invalid edition')}
  input.checkpoint?.();publish('revision',clock.now().instant,edit.receipt)
  return result('accepted')
 }
 function update(){
  const next=input.weather?.()??{}
  if(stopped)return
  if(next.storm!==weather.storm||next.snow!==weather.snow){
   weather=next;cached=undefined;publish('weather',clock.now().instant,'weather/'+clock.now().instant)
  }
 }
 let edges:number[]=[],edgeDate=''
 function nextBoundary(after:number,through:number){
  const d=clock.at(after)
  if(edgeDate!==d.date){
   const times=new Set<number>([local(d.date,720),local(d.date,960),local(d.date,1440)])
   for(const r of nearby(after,{})){
    const kickoff=Math.max(r.actual??r.start,r.start)
    for(const t of [r.setup??r.start-15*minute,r.start,kickoff,r.end,r.release??r.end])times.add(t)
    if(r.peak)for(let i=1;i<=30;i++){times.add(kickoff-i*minute);times.add(r.end+i*minute)}
   }
   for(const e of state.edits)times.add(e.instant)
   edges=[...times].sort((a,b)=>a-b);edgeDate=d.date
  }
  const instant=edges.find(t=>t>after)
  return instant!==undefined&&instant<=through?{id:'change',instant}:null
 }
 cleanup.push(clock.participate(owner,{
  due:(a,b)=>Math.floor(a/minute)!==Math.floor(b/minute)||state.edits.some(e=>e.instant>a&&e.instant<=b),
  snapshot:()=>({cursor:state.cursor}),nextBoundary,
  advance:(_,t,s)=>{s.cursor=t},reduce:(e,s)=>{s.cursor=e.instant},
  validate:s=>Number.isSafeInteger(s.cursor),commit:s=>{state.cursor=s.cursor},restore:s=>{state.cursor=s.cursor}
 }))
 cleanup.push(clock.subscribe(owner,e=>{
  if('reached' in e&&e.crossed.some(c=>c.owner===owner))publish('clock',e.reached,'clock/'+e.revision)
 }))
 const refresh=()=>{invalidate();publish('provider',clock.now().instant,'provider/'+clock.revision)}
 if(events)cleanup.push(events.subscribe({},e=>{if('type' in e&&e.type==='revised')refresh()}))
 if(classes)cleanup.push(classes.subscribe({kinds:['changed','cancelled']},refresh))
 if(sports)cleanup.push(sports.subscribe(owner,e=>{if(['opened','final','suspended','substitution','table'].includes(e.type))refresh()}))
 function stop(){if(stopped)return;stopped=true;listeners.clear();for(const off of cleanup.reverse())off();invalidate()}
 return {snapshot,session,slots,ledger,season,queryAt,subscribe,amend,reportReady:amend,update,stop,
  save:()=>structuredClone({...state,cursor:clock.now().instant}),
  ready:freeze({edition:version,grounds:keys,amenities}),
  day:(date:string)=>plan(date),
  league:(date:string)=>{plan(date);const d=clock.at(local(date,720));return freeze(terms.get(d.year+'/'+d.term+'/'+state.edits.filter(e=>e.instant<local(date,1440)).length))},
  roster:(id:string,t?:number)=>session(id,t)?.roster??null,
  capacity:(id:string,t?:number)=>session(id,t)?.remaining??null,
  flow:(site:string,t:number)=>freeze(snapshot(t).sessions.filter(r=>r.site===site)),
  next(g:string,after:number,kind?:Slot['kind']){
   if(!validGround(g)||g==='pac-pool'&&after>=local(closedPool,0))return null
   for(let i=0;i<366;i+=7){
    const row=slots(g,after+i*86400000,Math.min(max,after+(i+7)*86400000)).find(r=>r.start>after&&!r.restriction&&(!kind||r.kind===kind)&&!['service','academic','closure'].includes(r.kind))
    if(row&&!row.restriction)return row
   }
   return null
  },
  bind(name:string,fn:(change:Change)=>void){
   const next=snapshot();if(!listeners.size)previous=next
   fn(freeze({previous:null,next,instant:next.instant,cause:'snapshot',receipt:name,flow:[]}))
   return subscribe({},fn)
  }}
}
