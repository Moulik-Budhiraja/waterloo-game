import {freeze} from '../game-clock/calendar.ts'
import type {Credential} from '../door-handling/lane.ts'
import type {Residents} from '../resident-model/index.ts'
import {crew} from '../../picnic.ts'
import {minute,owner,type Slot} from './edition.ts'

export type Role='player'|'fan'
// Commands name the edition they were prepared against and the instant they take effect.
export type Command={receipt:string,expected:number,instant:number,actor:string,subject:string,provider?:string,role?:Role,team?:string,
 side?:1|-1,admitted?:boolean,verified?:boolean,ticket?:boolean}
export type Permission={credential:Credential,paid?:boolean,entitlements?:readonly string[]}
export type Plan={actor:string,session:string,site:string,ground:string,leave:number,arrive:number}
type Visit={actor:string,site:string,at:number}
// Out is when the session they came for was cancelled or moved away.
type Presence={actor:string,session:string,site:string,role:Role,at:number,ground?:string,out?:number}
type Hold={actor:string,session:string,site:string,role:Role,team?:string,at:number,sought?:boolean,arrive?:number,shared?:boolean}
type Receipt={args:string,status:'accepted'|'refused',reason?:string,at:number}
type Exception={actor:string,term:string,site:string,at:number}
export type Cue={id:string,kind:'doors'|'kickoff'|'finish'|'delay'|'cancelled',site:string,instant:number,local:string,teams:string[],reason:string|null,voiced:boolean}
type Write={kind:'commitment'|'fact',id:string,provider:string,key:string,version:1,value:Record<string,unknown>}
export type Attendance={visits:Visit[],present:Presence[],holds:Hold[],receipts:Record<string,Receipt>,exceptions:Exception[],
 rosters:Record<string,string[]>,cues:Cue[],serial:number,pending:Write[]}
export const empty=():Attendance=>({visits:[],present:[],holds:[],receipts:{},exceptions:[],rosters:{},cues:[],serial:0,pending:[]})

const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim()&&!Object.hasOwn(Object.prototype,v)
const when=(v:unknown)=>Number.isSafeInteger(v)&&(v as number)>=0
const guest=(id:string)=>id.startsWith('guest/')
const sites=['pac','cif','field-house','warrior-field','north-fields']
// The hall opens off CIF, so its members pass the CIF desk.
const gate=(site:string)=>site==='field-house'?'cif':site
const gated=(site:string)=>['pac','cif'].includes(gate(site))
const passTime=5*minute,day=1440*minute
export function accepts(value:unknown){
 const s=value as Attendance
 const people=(rows:{actor:string,at:number}[])=>Array.isArray(rows)&&rows.every(r=>text(r.actor)&&when(r.at))
 const single=(rows:{actor:string}[])=>new Set(rows.map(r=>r.actor)).size===rows.length
 return people(s.visits)&&s.visits.every(v=>sites.includes(v.site))&&single(s.visits)&&
  people(s.present)&&s.present.every(v=>text(v.session)&&sites.includes(v.site)&&['player','fan'].includes(v.role)&&
   (v.ground===undefined||text(v.ground))&&(v.out===undefined||when(v.out)))&&single(s.present)&&
  people(s.holds)&&s.holds.every(h=>text(h.session)&&sites.includes(h.site)&&['player','fan'].includes(h.role))&&
  people(s.exceptions)&&s.exceptions.every(e=>text(e.term))&&new Set(s.exceptions.map(e=>e.actor+'/'+e.term)).size===s.exceptions.length&&
  Object.values(s.receipts).every(r=>text(r.args)&&['accepted','refused'].includes(r.status)&&when(r.at))&&
  Object.values(s.rosters).every(ids=>Array.isArray(ids)&&ids.every(text))&&
  Array.isArray(s.cues)&&s.cues.every(c=>text(c.id)&&when(c.instant))&&new Set(s.cues.map(c=>c.id)).size===s.cues.length&&
  when(s.serial)&&Array.isArray(s.pending)&&s.pending.every(w=>['commitment','fact'].includes(w.kind)&&text(w.id)&&text(w.key)&&w.provider===owner)
}
// A split or trimmed booking keeps the people who joined it under its earlier name.
export const same=(r:Pick<Slot,'id'|'aliases'>,id:string)=>r.id===id||!!r.aliases?.includes(id)||id.startsWith(r.id+'/')
export type Session=Omit<Slot,'reason'>&{site:string,open:boolean,withdrawn:boolean,status:string,reason:string|null,eligibleOnly:boolean,capacity:number,doors:number,kickoff:number,
 fans:{peak:number,places:number}}
type Inputs={
 people?:Residents,
 // Until watcard supplies records, the player's Life card works at the PAC pads.
 fallback?:(actor:string,site:string)=>boolean,
 permission:()=>((actor:string,site:string,instant:number)=>Permission|undefined)|undefined,
 route:()=>((plan:Plan)=>number|null)|undefined,
 classes?:(id:string,from:number,until:number)=>unknown,
 event?:(id:string)=>{open:number}|null|undefined,
 // False means the person is somewhere else. Undefined means nobody has looked yet.
 located?:(actor:string,site:string)=>boolean|undefined,
 now:()=>number,find:(id:string,instant:number)=>Session|null,ends:(p:{session:string,ground?:string},from:number)=>number|undefined,open:(site:string,instant:number)=>boolean,
 minuteOfDay:(instant:number)=>number,term:(instant:number)=>string,revision:()=>number,
 changed:(instant:number,receipt:string)=>void,saved?:Attendance
}
type Answer={status:'accepted'|'stale'|'refused'|'unavailable',reason?:string,revision:number,remaining:number|null}
export function createAdmissions(input:Inputs){
 const {people}=input
 const state=structuredClone(input.saved??empty())
 const passes=new Map<string,{site:string,until:number}>(),expected=new Map<string,number>()
 // Saved places count again only once the person is found where they were.
 const unverified=new Set([...state.visits,...state.present].map(v=>v.actor))
 let stopped=false,settling=false
 // A write that was still waiting at the last save must be checked against the person again.
 for(const w of state.pending)expected.set(w.id,-1)
 let tallies:Map<string,Record<'present'|'fans'|'held'|'seats',number>>|undefined
 function tally(r:Pick<Slot,'id'|'aliases'>){
  if(!tallies){
   tallies=new Map()
   const add=(id:string,k:'present'|'fans'|'held'|'seats')=>{
    const row=tallies!.get(id)??{present:0,fans:0,held:0,seats:0}
    row[k]++;tallies!.set(id,row)
   }
   for(const p of state.present)if(!unverified.has(p.actor))add(p.session,p.role==='fan'?'fans':'present')
   for(const h of state.holds)add(h.session,h.role==='fan'?'seats':'held')
  }
  const sum={present:0,fans:0,held:0,seats:0}
  for(const [id,t] of tallies)if(same(r,id))for(const k of ['present','fans','held','seats'] as const)sum[k]+=t[k]
  return sum
 }
 // How many players are inside, by the session they joined.
 function inside(){
  const rows=new Map<string,number>()
  for(const p of state.present)if(p.role==='player'&&!unverified.has(p.actor))rows.set(p.session,(rows.get(p.session)??0)+1)
  return rows
 }
 // Undefined once what they came for has been cancelled or moved away. They then have half an hour from when that happened.
 const ending=(p:Presence)=>input.ends(p,p.at)??(p.out===undefined?undefined:input.ends(p,p.out))
 const due=(p:Presence,instant:number)=>(ending(p)??p.out??instant)+30*minute
 const remaining=(s:Session|null)=>{
  if(!s)return null
  const t=tally(s)
  return Math.max(0,s.capacity-t.present-t.held)
 }
 // Someone not yet found after a reload may still be there, so their place is not given away.
 function crowded(s:Session,actor:string,held=false){
  const t=tally(s),lost=state.present.filter(p=>p.role==='player'&&p.actor!==actor&&unverified.has(p.actor)&&same(s,p.session)).length
  return t.present+lost+t.held-Number(held)>=s.capacity
 }
 // Everyone watching on a ground shares its places, whichever game they came for. A person takes one place however many tickets they hold.
 function packed(s:Session,actor:string,instant:number){
  const fans=state.present.filter(p=>p.role==='fan'&&p.actor!==actor),tickets=state.holds.filter(h=>h.role==='fan'&&h.actor!==actor)
  const taken=new Set([...fans.filter(p=>same(s,p.session)&&ending(p)!==undefined),...tickets.filter(h=>same(s,h.session))].map(p=>p.actor))
  if(taken.size>=Math.min(s.fans.peak,s.fans.places))return true
  // Before the doors open, an earlier crowd has time to leave. After that, a ticket for a game still on keeps its place too.
  if(instant<s.doors)return false
  const games=new Map<string,Session|null>(),game=(id:string)=>{if(!games.has(id))games.set(id,input.find(id,instant));return games.get(id)}
  for(const p of fans)if((p.ground??game(p.session)?.ground)===s.ground)taken.add(p.actor)
  for(const h of tickets){const other=game(h.session);if(other?.ground===s.ground&&other.start<s.start)taken.add(h.actor)}
  return taken.size>=s.fans.places
 }
 const visit=(actor:string,site:string)=>!unverified.has(actor)&&state.visits.some(v=>v.actor===actor&&v.site===site)
 const where=(actor:string)=>unverified.has(actor)?undefined:state.present.find(p=>p.actor===actor)
 const known=(actor:string)=>{
  if(actor==='player'||guest(actor))return true
  const p=people?.get(actor)
  return !!p&&p.death===undefined
 }
 const rostered=(s:Session,actor:string)=>!!s.roster?.some(side=>side.includes(actor))||
  state.holds.some(h=>h.actor===actor&&h.role==='player'&&same(s,h.session))

 // Residents keep their own commitments. Guests and the player have no resident record to write.
 function write(actor:string,session:string,kind:Write['kind'],value:Write['value']){
  const p=actor==='player'||guest(actor)?undefined:people?.get(actor)
  if(!p||p.death!==undefined)return
  if(!expected.has(actor))expected.set(actor,p.revision)
  state.pending.push({kind,id:actor,provider:owner,key:session+'/'+actor,version:1,value})
 }
 const commit=(h:Hold,s:Session)=>{if(!h.shared)write(h.actor,h.session,'commitment',
  {start:Math.floor(s.start/minute),end:Math.ceil(s.end/minute),active:true,session:h.session,role:h.role,site:h.site})}
 function withdraw(actor:string,session:string){
  const key=session+'/'+actor,waiting=state.pending.findIndex(w=>w.key===key&&w.kind==='commitment'&&w.value.active)
  // A plan that never reached the resident needs no cancellation.
  if(waiting>=0){state.pending.splice(waiting,1);return}
  const prior=people?.fact(actor,owner,key,'commitment') as Write['value']|undefined
  if(prior?.active)write(actor,session,'commitment',{...prior,active:false})
 }
 function available(id:string,s:Session,travel=30){
  const p=people?.get(id),now=people?.current(id)
  if(!p||!now||p.death!==undefined||now.absent||now.obstacle)return false
  const start=s.start/minute-travel,end=s.end/minute
  const during=(a:number,b?:number|null)=>a<end&&(b??Infinity)>start
  const lo=input.minuteOfDay(s.start)-travel,hi=lo+end-start
  const daily=(a:number,b:number)=>[-1440,0,1440].some(d=>a+d<hi&&b+d>lo)
  if(p.shift&&daily(p.shift[0],p.shift[1])||crew.includes(id)&&daily(1020,1290))return false
  if(p.assignments.some(a=>during(a.start,a.end))||now.activity&&during(now.activity.start,now.activity.end))return false
  if(p.conditions.some(c=>during(c.start,c.end)&&/hospital|incapacitated|injur|fracture|cast|down/.test(c.key)))return false
  for(const [name,entry] of Object.entries(p.values)){
   const [kind,provider,key]=JSON.parse(name)
   const v=(entry as {value?:{start?:number,end?:number,at?:number,until?:number,active?:boolean,state?:string}}).value
   if(kind!=='commitment'||!v||v.active===false||provider===owner&&same(s,key.slice(0,-id.length-1)))continue
   if(provider==='events-calendar'){
    if(v.state!=='reserved'||s.aliases?.includes(key))continue
    // The events calendar keeps milliseconds, and its start is when the person signed up.
    if(during((input.event?.(key)?.open??v.at??0)/minute,(v.until??Infinity)/minute))return false
    continue
   }
   if(during(v.start??v.at??0,v.end??v.until))return false
  }
  const classes=input.classes?.(id,Math.floor(start)*minute,s.end)
  return !(Array.isArray(classes)&&classes.some(c=>!c.cancelled))
 }
 function release(h:Hold,instant:number,reason:string){
  state.holds=state.holds.filter(x=>x!==h);tallies=undefined
  withdraw(h.actor,h.session)
  released.push({actor:h.actor,session:h.session,reason,instant})
  if(released.length>200)released.shift()
 }
 const released:{actor:string,session:string,reason:string,instant:number}[]=[]
 let fault=''
 function deliver(){
  if(!people||settling)return
  settling=true
  try{
   for(let tries=0;state.pending.length&&tries<1000;tries++){
    const w=state.pending[0],p=people.get(w.id)
    if(!p||p.death!==undefined){state.pending.shift();continue}
    const {status}=people.commit(owner,state.serial+1,{[w.id]:expected.get(w.id)??p.revision},[w])
    if(status==='committed'){
     state.serial++;state.pending.shift();fault=''
     if(state.pending.some(x=>x.id===w.id))expected.set(w.id,people.get(w.id)!.revision)
     else expected.delete(w.id)
    }else if(status==='duplicate'){
     // The resident save can be ahead of this one. Accept its copy only when it says the same thing.
     const landed=JSON.stringify(people.fact(w.id,owner,w.key,w.kind))===JSON.stringify(w.value)
     state.serial=landed?state.serial+1:Math.max(state.serial,people.serial(owner))
     if(landed)state.pending.shift()
    }else if(status==='stale'){
     expected.set(w.id,p.revision)
     // Something changed since this person was chosen. Keep only a plan they can still make.
     const h=w.kind==='commitment'&&w.value.active?state.holds.find(h=>h.actor===w.id&&h.session+'/'+h.actor===w.key):undefined
     if(w.kind==='commitment'&&w.value.active){
      const s=h&&input.find(h.session,h.at)
      if(!h||!s||!available(w.id,s)){
       state.pending.shift()
       if(h){state.holds=state.holds.filter(x=>x!==h);tallies=undefined;released.push({actor:h.actor,session:h.session,reason:'unavailable',instant:h.at})}
      }
     }
    }else{fault=status;return}
   }
  }finally{settling=false}
 }

 function access(actor:string,entry:string,instant:number):{credential:Credential,reason:string|null,site:string,entitlements:readonly string[]}{
  const site=gate(sites.includes(entry)?entry:'pac'),no=(credential:Credential,reason:string)=>({credential,reason,site,entitlements:[]})
  if(stopped)return no('unrecognised','unavailable')
  const pass=passes.get(actor),record=input.permission()?.(actor,site,instant)
  if(!record&&!input.fallback?.(actor,site))return no('missing','unknown')
  const {credential='valid',paid=true,entitlements=[]}=record??{}
  const desk=!!pass&&pass.site===site&&pass.until>instant
  if(credential!=='valid'&&!(desk&&credential==='missing'))return no(credential,credential)
  if(!paid)return no('unrecognised','membership')
  if(!input.open(site,instant)&&!state.holds.some(h=>{
   if(h.actor!==actor||gate(h.site)!==site)return false
   const s=input.find(h.session,instant)
   return !!s&&!s.reason&&instant>=s.start-30*minute&&instant<s.end
  }))return no('unrecognised','closed')
  return {credential:'valid',reason:null,site,entitlements}
 }
 function seek(h:Hold,s:Session,instant:number){
  h.sought=true
  if(h.actor==='player'||guest(h.actor)||h.shared)return
  if(!available(h.actor,s))return release(h,instant,'unavailable')
  let travel:number|null|undefined
  try{travel=input.route()?.({actor:h.actor,session:h.session,site:h.site,ground:s.ground,leave:s.start-30*minute,arrive:s.start})}catch{travel=null}
  if(travel==null||!Number.isFinite(travel)||travel<0)return release(h,instant,'route')
  h.arrive=instant+Math.ceil(travel)*minute
 }
 // Runs after the clock has committed, so a preview or rolled back skip never reaches it.
 function settle(instant:number){
  if(stopped)return
  const before=state.holds.length+state.present.length+passes.size
  for(const [actor,p] of passes)if(p.until<=instant)passes.delete(actor)
  for(const h of [...state.holds]){
   const s=input.find(h.session,instant)
   if(!s){if(instant-h.at>day)release(h,instant,'withdrawn');continue}
   if(s.withdrawn||s.reason&&instant<s.end&&instant>=s.start)release(h,instant,s.reason??'withdrawn')
   else if(instant>=s.end)release(h,instant,'ended')
   else if(instant>=s.start&&s.kind==='drop-in')release(h,instant,'unclaimed')
   else if(!h.sought&&instant>=s.start-30*minute)seek(h,s,instant)
  }
  for(const p of [...state.present]){
   if(input.ends(p,p.at)===undefined)p.out??=instant
   else delete p.out
   const last=due(p,instant)
   // A storm clears an outdoor ground at once. Otherwise people get the usual half hour to leave.
   if(instant>=last||input.find(p.session,instant)?.status==='suspended')depart(p,Math.min(instant,last))
  }
  const term=input.term(instant)
  state.exceptions=state.exceptions.filter(e=>e.term===term||e.at>instant)
  for(const [id,r] of Object.entries(state.receipts))if(instant-r.at>2*day)delete state.receipts[id]
  state.cues=state.cues.filter(c=>instant-c.instant<3*day)
  deliver()
  if(before!==state.holds.length+state.present.length+passes.size)tallies=undefined
 }
 function depart(p:Presence,instant:number){
  state.present=state.present.filter(x=>x!==p);tallies=undefined
  write(p.actor,p.session,'fact',{at:Math.floor(instant/minute),state:'left',site:p.site})
  withdraw(p.actor,p.session)
 }

 const fail=(reason:string)=>reason
 const handlers={
  reserve(c:Command){
   const s=input.find(c.subject,c.instant),role=c.role??'player'
   if(!s)return fail('unknown session')
   if(s.reason||['service','academic','closure','external'].includes(s.kind))return s.reason??'closed'
   if(c.instant>=s.end||s.kind==='drop-in'&&c.instant>=s.start)return fail(c.instant>=s.end?'ended':'started')
   if(!known(c.actor))return fail('unknown person')
   if(guest(c.actor)&&s.kind==='drop-in')return fail('guest')
   if(state.holds.some(h=>h.actor===c.actor&&same(s,h.session))||where(c.actor)&&same(s,where(c.actor)!.session))return fail('duplicate')
   if(role==='fan'){
    if(rostered(s,c.actor))return fail('roster')
    if(packed(s,c.actor,c.instant))return fail('full')
   }else{
    const clash=state.holds.find(h=>h.actor===c.actor&&h.role==='player'&&(other=>!!other&&other.start<s.end&&other.end>s.start)(input.find(h.session,c.instant)))
    if(clash)return fail('elsewhere')
    const allowed=s.restriction&&access(c.actor,s.site,c.instant).entitlements
    if(s.restriction&&!s.restriction.split(' ').every(x=>allowed!.includes(x)))return fail('restricted')
    if(s.division&&c.team){
     const rival=state.holds.some(h=>h.actor===c.actor&&h.team&&h.team!==c.team&&h.session.startsWith(s.division+'/'))
     if(rival)return fail('team')
    }
    if(crowded(s,c.actor))return fail('full')
   }
   const resident=!guest(c.actor)&&c.actor!=='player'
   if(resident&&!available(c.actor,s))return fail('unavailable')
   const h:Hold={actor:c.actor,session:s.id,site:s.site,role,at:c.instant,...c.team?{team:c.team}:{}}
   // The events calendar may have signed this spectator up already.
   if(resident&&role==='fan'&&s.aliases?.some(id=>(people!.fact(c.actor,'events-calendar',id,'commitment') as {state?:string}|undefined)?.state==='reserved'))h.shared=true
   state.holds.push(h);tallies=undefined
   commit(h,s)
   if(c.instant>=s.start-30*minute){
    seek(h,s,c.instant)
    if(!state.holds.includes(h))return fail(released.at(-1)!.reason)
   }
  },
  verifyAtDesk(c:Command){
   if(!['pac','cif'].includes(c.subject))return fail('desk')
   if(!c.verified)return fail('identity')
   const record=input.permission()?.(c.actor,c.subject,c.instant)
   if(!record&&!input.fallback?.(c.actor,c.subject))return fail('unknown')
   if(record&&!['valid','missing'].includes(record.credential))return record.credential
   if(record?.paid===false)return fail('membership')
   if(!input.open(c.subject,c.instant))return fail('closed')
   const pass=passes.get(c.actor),term=input.term(c.instant)
   if(state.exceptions.some(e=>e.actor===c.actor&&e.term===term)||pass&&pass.until>c.instant)return fail('exception')
   passes.set(c.actor,{site:c.subject,until:c.instant+passTime})
  },
  cross(c:Command){
   const site=gate(c.subject)
   if(!gated(site))return fail('entry')
   if(c.side===-1){leaveSite(c.actor,site,c.instant);return}
   if(c.side!==1)return fail('side')
   if(!c.admitted)return fail('pass')
   if(!known(c.actor))return fail('unknown person')
   const pass=passes.get(c.actor),{credential,reason}=access(c.actor,site,c.instant)
   if(credential!=='valid')return reason??credential
   if(pass?.site===site){
    passes.delete(c.actor)
    state.exceptions.push({actor:c.actor,term:input.term(c.instant),site,at:c.instant})
   }
   const elsewhere=state.present.find(p=>p.actor===c.actor&&gate(p.site)!==site)
   if(elsewhere)depart(elsewhere,c.instant)
   unverified.delete(c.actor)
   state.visits=[...state.visits.filter(v=>v.actor!==c.actor),{actor:c.actor,site,at:c.instant}]
  },
  enterSession(c:Command){
   // A command dated ahead cannot run down anyone else's time.
   settle(Math.min(c.instant,input.now()))
   const s=input.find(c.subject,c.instant),role=c.role??'player'
   if(!s)return fail('unknown session')
   if(s.reason)return s.reason
   if(!known(c.actor))return fail('unknown person')
   const held=state.holds.find(h=>h.actor===c.actor&&h.role===role&&same(s,h.session)),now=where(c.actor)
   if(now&&same(s,now.session))return now.role===role?undefined:fail('roster')
   if(now)return fail('elsewhere')
   if(role==='fan'){
    if(!s.peak||c.instant<s.doors||c.instant>=s.end)return fail(c.instant<s.doors?'early':'ended')
    if(rostered(s,c.actor))return fail('roster')
    if(!c.ticket&&!held)return fail('ticket')
    if(packed(s,c.actor,c.instant))return fail('full')
   }else{
    if(c.instant<s.start)return fail('early')
    if(c.instant>=s.end)return fail('ended')
    if(!s.open&&!s.eligibleOnly)return fail('closed')
    if(gated(s.site)&&!visit(c.actor,gate(s.site)))return fail('entry')
    if(s.kind!=='drop-in'&&!held&&!rostered(s,c.actor))return fail('roster')
    if(s.restriction){
     const {entitlements}=access(c.actor,s.site,c.instant)
     if(!s.restriction.split(' ').every(x=>entitlements.includes(x)))return fail('restricted')
    }
    if(crowded(s,c.actor,!!held))return fail('full')
   }
   state.holds=state.holds.filter(h=>h!==held)
   unverified.delete(c.actor)
   state.present=[...state.present.filter(p=>p.actor!==c.actor),{actor:c.actor,session:s.id,site:s.site,ground:s.ground,role,at:c.instant}]
   tallies=undefined
   write(c.actor,s.id,'fact',{at:Math.floor(c.instant/minute),state:'present',site:s.site})
  },
  // Leaving always works, even after closing or without a record of arriving.
  leave(c:Command){
   if(sites.includes(c.subject)){leaveSite(c.actor,gate(c.subject),c.instant);return}
   const p=state.present.find(p=>p.actor===c.actor),s=input.find(c.subject,c.instant)
   if(p&&(p.session===c.subject||s&&same(s,p.session)))depart(p,c.instant)
   const h=state.holds.find(h=>h.actor===c.actor&&(h.session===c.subject||s&&same(s,h.session)))
   if(h)release(h,c.instant,'left')
  }
 }
 function leaveSite(actor:string,site:string,instant:number){
  state.visits=state.visits.filter(v=>v.actor!==actor||v.site!==site)
  const p=state.present.find(p=>p.actor===actor&&gate(p.site)===site)
  if(p)depart(p,instant)
  unverified.delete(actor);tallies=undefined
 }
 const seats=new Set(['reserve','enterSession','leave'])
 function run(kind:keyof typeof handlers,c:Command):Answer{
  const session=()=>seats.has(kind)&&text(c?.subject)&&when(c?.instant)?input.find(c.subject,c.instant):null
  const answer=(status:Answer['status'],reason?:string):Answer=>freeze({status,...reason?{reason}:{},revision:input.revision(),
   remaining:status==='unavailable'?null:remaining(session())})
  if(stopped)return answer('unavailable','stopped')
  if(!text(c?.receipt)||!text(c.actor)||!text(c.subject)||!when(c.expected)||!when(c.instant)||c.role&&!['player','fan'].includes(c.role))return answer('refused','invalid')
  const args=JSON.stringify([kind,...Object.entries(c).sort(([a],[b])=>a<b?-1:1)]),prior=state.receipts[c.receipt]
  if(prior)return prior.args===args?answer(prior.status,prior.reason):answer('refused','receipt')
  if(c.expected!==input.revision())return answer('stale')
  const count=state.pending.length
  const reason=handlers[kind](c) as string|undefined
  state.receipts[c.receipt]={args,status:reason===undefined?'accepted':'refused',...reason===undefined?{}:{reason},at:c.instant}
  tallies=undefined
  if(state.pending.length!==count)deliver()
  input.changed(c.instant,c.receipt)
  return answer(reason===undefined?'accepted':'refused',reason)
 }
 // People who reach a desk together are taken in order of arrival, then by ID.
 function batch(kind:keyof typeof handlers,list:readonly Command[]){
  const results=new Map<Command,Answer>()
  for(const c of [...list].sort((a,b)=>a.instant-b.instant||(a.actor<b.actor?-1:a.actor>b.actor?1:0)))results.set(c,run(kind,c))
  return list.map(c=>results.get(c)!)
 }
 function reconcile(instant:number){
  if(stopped)return
  for(const actor of [...unverified]){
   const v=state.visits.find(v=>v.actor===actor),p=state.present.find(p=>p.actor===actor)
   // Their time to leave came while the page was closed.
   if(!v&&!p){unverified.delete(actor);continue}
   const found=known(actor)?input.located?.(actor,v?.site??p!.site):false
   if(found===undefined)continue
   if(found)unverified.delete(actor)
   else{
    state.visits=state.visits.filter(v=>v.actor!==actor)
    if(p)depart(p,instant)
    unverified.delete(actor)
   }
   tallies=undefined
   input.changed(instant,'reconcile/'+actor)
  }
  if(state.pending.length)deliver()
 }
 return {access,run,batch,settle,reconcile,tally,inside,due,available,remaining,state,
  released:()=>freeze(released.slice()),
  visits:(site?:string)=>freeze(state.visits.filter(v=>!unverified.has(v.actor)&&(!site||v.site===site)).map(v=>({...v}))),
  pending:()=>({writes:state.pending.length,unverified:unverified.size,fault}),
  stop(){stopped=true;passes.clear();unverified.clear();expected.clear();tallies=undefined}}
}
