import {freeze,integer,iso,key,max,min} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Calendar} from '../events-calendar/index.ts'
import {edition} from '../events-calendar/catalogue.ts'
import type {SportsRules} from '../sports-rules/index.ts'
import type {Timetable} from '../uw-course-timetable/index.ts'
import {amenities,closedPool,home,keys,local,minute,order,outdoor,owner,resolveGames,resources,site,slot,turf,type Slot} from './edition.ts'
import {allocate,install,recreation} from './recreation.ts'
import {complete,published,term as posted} from './published.ts'
import {retrieved,source as portal} from './listing.ts'
import {draw} from './league.ts'
import {rulesets} from '../sports-rules/rulesets.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {accepts as attendance,createAdmissions,same,type Attendance,type Command,type Session} from './admission.ts'
import {createConsumers,type Adapter,type Sheet} from './consumers.ts'

export const version='2026-12-19'
type Environment={storm?:boolean,snow?:boolean,ends?:Record<string,number>,peaks?:Record<string,number>,extra?:Slot[],inferred?:boolean}
type Ready={ready:boolean,usable?:number,reason?:string,measured?:number,seats?:number[],playable?:boolean}
type Edit={receipt:string,provider:string,expected:number,instant:number,id:string,booking?:Slot,ready?:Ready,cancel?:string,finish?:number,complete?:boolean}
type Saved={edition:string,revision:number,edits:Edit[],cursor:number,attendance?:Attendance}
type Inputs={events?:Calendar,sports?:SportsRules,classes?:Timetable,rooms?:Record<string,string>,weather?:()=>Environment,checkpoint?:()=>void,saved?:Saved,listed?:boolean,
 people?:Residents,fallback?:(actor:string,site:string)=>boolean,located?:(actor:string,site:string)=>boolean|undefined,durable?:()=>boolean}
// Older worlds kept the simulator at CIF. The facility calendar lists it in PAC.
const validGround=(g:string)=>keys.includes(g)||amenities.includes(g)||g==='cif-pair'||g==='cif-golf'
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
   s.edits.every((e,i)=>valid(e)&&e.expected===i)&&new Set(s.edits.map(e=>e.receipt)).size===s.revision&&
   (s.attendance===undefined||attendance(s.attendance))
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
 const {attendance:kept,...base}=input.saved??{edition:version,revision:0,edits:[],cursor:clock.now().instant}
 let state:Omit<Saved,'attendance'>=structuredClone(base)
 const cleanup=[install(clock)],years=new Map<number,Slot[]>(),terms=new Map<string,ReturnType<typeof draw>>()
 const daily=new Map<string,ReturnType<typeof allocate>>()
 let stopped=false,weather=input.weather?.()??{}
 function invalidate(){building.clear();endings.clear();years.clear();terms.clear();daily.clear();cached=undefined;edgeDate=''}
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
  const test=!!(env.ends||env.extra||env.inferred),listed=!!input.listed&&!env.inferred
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
   const league=draw(clock,year,term!,rows.filter(r=>!r.reason&&r.kind!=='drop-in'&&r.kind!=='practice'),sports,
    listed?posted(...(term==='winter'?[year+'-01-01',year+'-04-30']:term==='spring'?[year+'-05-01',year+'-08-31']:[year+'-09-01',year+'-12-31']) as [string,string]):[])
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
  // Dated exam bookings replace the whole-day assumption.
  if(!bound&&day.phase==='exams'&&!(listed&&(complete('pac-main',date)||published(date).some(r=>r.ground==='pac-main'&&r.kind==='academic'))))active.push(slot(date+'/exam',date,'pac-main','exam','academic',start,end,0))
  for(const r of recreation(clock,date,listed)){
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
   adjacent.push(...recreation(clock,following,listed).filter(r=>r.start<through&&r.kind==='closure'),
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
 function describe(r:Slot,t:number,env:Environment,used=new Map<string,number[]>(),inside?:number){
  const g=r.ground,finish=r.end,kickoff=Math.max(r.start,r.actual??r.start),doors=kickoff-30*minute
  const binding=state.edits.slice().reverse().find(e=>e.id===g&&e.ready&&e.instant<=t)?.ready
  const capacity=Math.min(r.capacity,binding?.usable??Infinity)
  const limit=g==='warrior-field'?[1700,3000,1000]:[g==='icefield'?680:600]
  const taken=used.get(g)??limit.map(()=>0)
  const peak=env.peaks?.[r.fixtureId??r.id]??r.peak??0
  const elapsed=Math.floor((t-doors)/minute),left=30-Math.floor((t-finish)/minute)
  const seats=limit.map((n,i)=>Math.min(n,binding?.seats?.[i]??n))
  const fans=crowd(peak,Math.min(elapsed,left),seats.map((n,i)=>Math.max(0,n-taken[i])))
  if(t>=doors&&t<finish+30*minute){
   let need=fans.target
   used.set(g,taken.map((n,i)=>{const add=Math.min(need,fans.areas[i]);need-=add;return n+add}))
  }
  const suspended=outdoor(g)&&(env.storm||binding?.playable===false||!binding&&env.snow)
  const reason=r.reason??(r.kind==='closure'||r.kind==='academic'||r.kind==='service'?r.sport:
    suspended?env.storm?'storm':'unplayable':binding&&!binding.ready?binding.reason??'changeover':null)
  const tally=admissions.tally(r),here=inside??tally.present
  const active=t>=r.start&&t<r.end,open=active&&!r.restriction&&!reason&&r.kind!=='external'&&r.kind!=='gathering'
  const m=clock.at(t).minuteOfDay
  const target=r.kind==='drop-in'?Math.min(capacity,binding?.measured??Math.floor(capacity*(m<720?.5:m<960?.75:1))):capacity
  const setup=r.setup??r.start-15*minute
  return freeze({...r,owner,site:site(g),season:r.season??r.date.slice(0,4),revision:state.revision,sourceRevision:r.revision,
   zone:'America/Toronto',retrieved:r.fixtureId?version:r.estimated?null:[portal,turf].includes(r.source)?retrieved:'2026-12-26',
   inferred:{time:r.estimated,finish:!r.finish,capacity:true,ground:r.venue==='Waterloo'||r.estimated,peak:r.attendance===undefined},
   setup,doors,kickoff,release:Math.max(r.release??finish,finish),lastEntry:finish,eligibleOnly:!!r.restriction&&active&&!reason,open,reason,
   status:suspended?'suspended':t>=finish?'released':t<setup?'reserved':t<r.start?'setting up':reason?'closed':'ready',
   binding:binding?'attached':'unbound',capacity,target,withdrawn:!!r.reason,
   confirmed:tally.held+tally.seats,present:active?here:0,departing:active?0:here,
   remaining:open?Math.max(0,capacity-tally.present-tally.held):0,
   fans:{...fans,places:seats.reduce((a,b)=>a+b),present:t<finish?tally.fans:0,departing:t<finish?0:tally.fans}})
 }
 function queryAt(t:number,env:Environment={}){
  integer(t)
  const used=new Map<string,number[]>()
  const near=nearby(t,env),rows=near.filter(r=>t>=Math.min(r.setup??r.start-15*minute,r.start-30*minute)&&t<Math.max(r.release??r.end,r.end+(r.peak?30*minute:0)))
  // A class can cut a session in two, so count people in the part under way, else the one they are leaving, else the next.
  // A finished session stays listed while they leave it.
  const inside=new Map<Slot,number>()
  for(const [id,n] of admissions.inside()){
   const parts=near.filter(r=>same(r,id)&&(rows.includes(r)||t>=r.end&&t<r.end+30*minute))
   const r=parts.find(r=>t>=r.start&&t<r.end)??parts.filter(r=>t>=r.end).at(-1)??parts[0]
   if(!r)continue
   if(!rows.includes(r))rows.push(r)
   inside.set(r,(inside.get(r)??0)+n)
  }
  const sessions=rows.sort(order).map(r=>describe(r,t,env,used,inside.get(r)??0))
  return freeze({edition:version,revision:state.revision,instant:t,sessions})
 }
 type Snapshot=ReturnType<typeof queryAt>
 let cached:Snapshot|undefined,last:Snapshot|undefined
 function snapshot(t=clock.now().instant):Snapshot{
  if(stopped&&last)return last
  if(cached?.instant!==t)cached=queryAt(t,weather)
  return cached
 }
 function session(id:string,t=clock.now().instant){
  const match=(r:Pick<Slot,'id'|'aliases'>)=>r.id===id||r.aliases?.includes(id)
  const found=snapshot(t).sessions.find(match)
  if(found||stopped)return found??null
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
 // A later date comes from the ID itself, or from the fixture or league round it names.
 function distant(id:string,t:number){
  const match=(r:Slot)=>r.id===id||r.aliases?.includes(id)
  const dated=/^\d{4}-\d\d-\d\d(?=\/)/.exec(id)?.[0],{year}=clock.at(t)
  const date=dated??[year,year+1].flatMap(y=>ledger(y)).find(match)?.date??[...terms.values()].flatMap(l=>l.rows).find(match)?.date
  if(!date)return null
  const {accepted,rejected}=plan(date),row=accepted.find(match)??rejected.find(match)
  return row?describe(row,t,weather):null
 }
 const find=(id:string,t:number)=>session(id,t)??distant(id,t)
 // When what someone joined at this moment ends. It depends only on the timetable, so steps and skips agree.
 // They go on to a later part if its doors open before they would have left. A late start because the last game ran over is no reason to go.
 const endings=new Map<string,number|undefined>()
 function ends({session:id,ground}:{session:string,ground?:string},from:number){
  const k=[id,ground,from].join()
  if(!endings.has(k)){
   let end:number|undefined
   for(const r of nearby(from,{}).filter(r=>same(r,id)&&(!ground||r.ground===ground)).sort(order)){
    const start=r.start-(r.delay??0)
    if(start<=from||start<=(end??from)+60*minute)end=r.end
   }
   if(endings.size>5000)endings.clear()
   endings.set(k,end)
  }
  return endings.get(k)
 }
 const building=new Map<string,boolean>()
 // A home game lets people in half an hour before it starts.
 const entry=(r:Slot)=>r.kind==='drop-in'?r.start:r.kind==='varsity'?Math.max(r.start,r.actual??r.start)-30*minute:Infinity
 // When members can next get into a building, looking two weeks ahead.
 function opens(name:string,after:number){
  for(let i=0;i<15;i++){
   const d=clock.at(after).dayKey+i
   if(d>key('9999-12-31'))break
   const rows=plan(iso(d)).accepted.filter(r=>!r.restriction&&site(r.ground)===name&&entry(r)>after&&entry(r)<Infinity)
   const at=Math.min(...rows.map(entry))
   if(rows.length)return {at,estimated:rows.every(r=>r.estimated||entry(r)>at)}
  }
  return null
 }
 const admissions=createAdmissions({people:input.people,fallback:input.fallback,located:input.located,saved:kept,
  classes:classes&&((id,from,until)=>classes.itinerary(id,from,until)),event:id=>events?.get(id),
  permission:()=>consumers.hook('credential'),route:()=>consumers.hook('route'),
  revision:()=>state.revision,minuteOfDay:t=>clock.at(t).minuteOfDay,
  term:t=>{const d=clock.at(t);return d.year+'-'+clock.calendar('uw',d.date,d.date)[0].term},
  find(id,t){
   const s=find(id,t)
   return s&&{...s,roster:s.roster??sheets(s)} as Session
  },
  now:()=>clock.now().instant,ends,
  // Members' hours are the hours when something in the building is open to them.
  open(s,t){
   const k=s+'/'+Math.floor(t/minute)
   if(!building.has(k)){
    if(building.size>64)building.clear()
    building.set(k,nearby(t,{}).some(r=>site(r.ground)===s&&entry(r)<=t&&r.end>t))
   }
   return building.get(k)!
  },
  changed(t,receipt){cached=undefined;edgeDate='';input.checkpoint?.();publish('admission',t,receipt)}
 })
 const consumers=createConsumers<Change>(()=>admissions.state.cues,c=>{admissions.state.cues.push(c);input.checkpoint?.()},
  t=>{const d=clock.at(t);return d.date+' '+[d.minuteOfDay/60,d.minuteOfDay%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')})
 // A league team keeps its first drawn members. Someone who cannot play leaves a gap for the roster owner.
 function sheets(r:Session|ReturnType<typeof describe>):string[][]|undefined{
  if(r.kind!=='league'||!r.division)return
  const live=sports?.match(r.aliases?.[0]??r.id)?.snapshot()
  if(live)return [live.line.a,live.line.b].map(l=>[...l.active,...l.bench])
  const size=rulesets.find(x=>x.id===r.rules)?.players[1]??12,given=consumers.hook('roster')
  const rows=(['a','b'] as const).map(squad=>{
   const sheet:Sheet={season:r.season!,sport:r.sport,squad,match:r.id},sent=given?.(sheet)
   return sent?[...sent]:admissions.state.rosters[r.division+'/'+squad]
  })
  if(rows.every(Boolean))return rows as string[][]
  const ids=[...new Set(consumers.hook('members')?.(r.sport,r.division)??[])].filter(id=>{
   const p=input.people?.get(id)
   return p&&p.death===undefined&&(p.age??0)>=18&&!rows.some(ids=>ids?.includes(id))
  })
  if(!ids.length)return
  const rank=new Map(ids.map(id=>[id,seed(JSON.stringify([r.season,r.sport,id]))]))
  ids.sort((a,b)=>rank.get(a)!-rank.get(b)!||(a<b?-1:1))
  return rows.map((row,i)=>row??(admissions.state.rosters[r.division+'/'+'ab'[i]]=ids.splice(0,size)))
 }
 const listeners=new Set<(change:Change)=>void>()
 let previous:Snapshot|null=null
 function publish(cause:string,instant:number,receipt:string){
  if(!listeners.size&&!consumers.size())return
  const next=snapshot(instant),change=freeze({previous,next,cause,instant,receipt,flow:differences(previous,next)})
  previous=next
  for(const fn of [...listeners])try{fn(change)}catch(error){console.error(owner,error)}
  consumers.send(change)
 }
 function subscribe(filter:{site?:string},fn:(c:Change)=>void){
  const notify=(c:Change)=>{if(!filter.site||[c.previous,c.next].some(s=>s?.sessions.some(r=>r.site===filter.site)))fn(c)}
  if(stopped)return ()=>{}
  if(!previous)previous=snapshot()
  listeners.add(notify)
  return ()=>{listeners.delete(notify)}
 }
 function amend(edit:Edit){
  const result=(status:string,reason?:string)=>({status,revision:state.revision,reason,
   remaining:stopped||!edit?.id||edit.ready?null:session(edit.id)?.remaining??null})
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
  follow(clock.now().instant);input.checkpoint?.();publish('revision',clock.now().instant,edit.receipt)
  return result('accepted')
 }
 // Holds, departures and announcements follow each committed change, never a preview.
 // They settle before anyone is told, so a subscriber never reads places that are about to go.
 function follow(t:number,arriving=false){
  if(left!==undefined)passed(left,t)
  left=undefined
  admissions.settle(t)
  consumers.announce(games(t,weather),t,arriving)
  cached=undefined
 }
 const games=(t:number,env:Environment)=>[...nearby(t,env),...plan(clock.at(t).date).rejected].filter(r=>r.kind==='varsity').map(r=>describe(r,t,env))
 // Where the clock last moved from, until this schedule has caught up. Another part of the game can change the day before then.
 let left:number|undefined
 // Games passed on the way get receipts at their own times, as far back as receipts are kept. Nobody was there, so none are voiced.
 // The weather is only known for the day the skip began.
 function passed(from:number,t:number){
  if(t-from<=minute)return
  const today=clock.at(t).dayKey
  for(let k=clock.at(Math.max(from,t-4320*minute)).dayKey;k<=today;k++){
   const noticed=Math.max(from,local(iso(k),0))
   consumers.announce(games(noticed,noticed===from?weather:{}),Math.min(local(iso(k),1440),t-minute-1),true,noticed)
  }
 }
 function update(){
  const next=input.weather?.()??{}
  if(stopped)return
  admissions.reconcile(clock.now().instant)
  if(next.storm!==weather.storm||next.snow!==weather.snow){
   weather=next;cached=undefined;follow(clock.now().instant);publish('weather',clock.now().instant,'weather/'+clock.now().instant)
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
   for(const h of admissions.state.holds){const s=find(h.session,after);if(s)times.add(s.start-30*minute)}
   for(const p of admissions.state.present)times.add(admissions.due(p,after))
   edges=[...times].sort((a,b)=>a-b);edgeDate=d.date
  }
  const instant=edges.find(t=>t>after)
  return instant!==undefined&&instant<=through?{id:'change',instant}:null
 }
 cleanup.push(clock.participate(owner,{
  due:(a,b)=>Math.floor(a/minute)!==Math.floor(b/minute)||state.edits.some(e=>e.instant>a&&e.instant<=b),
  snapshot:()=>({cursor:state.cursor}),nextBoundary,
  advance:(_,t,s)=>{s.cursor=t},reduce:(e,s)=>{s.cursor=e.instant},
  validate:s=>Number.isSafeInteger(s.cursor),commit:s=>{left=clock.now().instant;state.cursor=s.cursor},restore:s=>{state.cursor=s.cursor}
 }))
 cleanup.push(clock.subscribe(owner,e=>{
  if('reached' in e&&e.crossed.some(c=>c.owner===owner)){follow(e.reached);publish('clock',e.reached,'clock/'+e.revision)}
  // A skip that passed nothing here leaves nothing to catch up on.
  if('reached' in e)left=undefined
 }))
 // Upstream changes can arrive hundreds at a time, so only work out the day again when someone holds a place or is listening.
 function refresh(){
  const {holds,present}=admissions.state,t=clock.now().instant
  invalidate()
  if(!holds.length&&!present.length&&!listeners.size&&!consumers.size())return
  follow(t);publish('provider',t,'provider/'+clock.revision)
 }
 if(events)cleanup.push(events.subscribe({},e=>{if('type' in e&&e.type==='revised')refresh()}))
 if(classes)cleanup.push(classes.subscribe({kinds:['changed','cancelled']},refresh))
 if(sports)cleanup.push(sports.subscribe(owner,e=>{if(['opened','final','suspended','substitution','table'].includes(e.type))refresh()}))
 function stop(){
  if(stopped)return
  // Whoever still holds this schedule goes on reading its last valid snapshot.
  try{last=snapshot()}catch{last=cached}
  stopped=true;listeners.clear();consumers.clear();admissions.stop();for(const off of cleanup.reverse())off();invalidate()
 }
 follow(clock.now().instant,true)
 const command=(kind:Parameters<typeof admissions.run>[0])=>{
  function send(c:Command):ReturnType<typeof admissions.run>
  function send(c:readonly Command[]):ReturnType<typeof admissions.batch>
  function send(c:Command|readonly Command[]){return Array.isArray(c)?admissions.batch(kind,c):admissions.run(kind,c as Command)}
  return send
 }
 return {snapshot,session,slots,ledger,season,queryAt,subscribe,amend,reportReady:amend,update,stop,
  save:()=>structuredClone({...state,cursor:clock.now().instant,attendance:admissions.state}),
  reserve:command('reserve'),verifyAtDesk:command('verifyAtDesk'),cross:command('cross'),enterSession:command('enterSession'),leave:command('leave'),
  access:(actor:string,entry:string,t=clock.now().instant)=>freeze(admissions.access(actor,entry,t)),
  visits:admissions.visits,released:admissions.released,cues:()=>freeze(admissions.state.cues.slice()),unbound:consumers.unbound,
  exceptions:()=>freeze(admissions.state.exceptions.map(e=>({...e}))),
  status:()=>freeze({...admissions.pending(),serial:admissions.state.serial,holds:admissions.state.holds.length,stopped,
   saved:input.durable?input.durable()?'durable':'session only':'unknown'}),
  ready:freeze({edition:version,grounds:keys,amenities}),
  day:(date:string)=>plan(date),
  league:(date:string)=>{plan(date);const d=clock.at(local(date,720));return freeze(terms.get(d.year+'/'+d.term+'/'+state.edits.filter(e=>e.instant<local(date,1440)).length))},
  roster(id:string,t=clock.now().instant){
   const s=find(id,t),rows=s&&(s.roster??sheets(s))
   return rows?freeze(rows.map(side=>side.slice())):null
  },
  opens,opening:(name:string,after:number)=>opens(name,after)?.at??null,
  // The time left over on a ground once every booking is taken out.
  free(g:string,from:number,until:number){
   const rows:{start:number,end:number}[]=[]
   let at=from
   for(const r of slots(g,from,until).filter(r=>r.kind!=='drop-in')){
    if(r.start>at)rows.push({start:at,end:r.start})
    at=Math.max(at,r.end)
   }
   if(at<until)rows.push({start:at,end:until})
   return freeze(rows)
  },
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
  bind(name:string,adapter:Adapter<Change>|((change:Change)=>void)){
   if(stopped)return ()=>{}
   const next=snapshot();if(!listeners.size&&!consumers.size())previous=next
   const first=freeze({previous:null,next,instant:next.instant,cause:'snapshot',receipt:name,flow:[]})
   if(typeof adapter!=='function')return consumers.attach(name,adapter,first)
   adapter(first)
   return subscribe({},adapter)
  }}
}
