import type {GameClock} from '../game-clock/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Relationships} from '../relationships/index.ts'
import {natural,text,distinct} from './channels.ts'
import type {Line,State} from './state.ts'
import type {AnswerFacts,Topic} from './topics.ts'

const minute=60000,day=1440*minute,player='player'
export type Point={key:string,level:number,x:number,y:number,z:number}|{key:string,offsite:true}
export type Position={point:Point,connected:boolean,receipt?:string}
export type Offer={activity:string,place:string,point:Point,start:number,end?:number,capacity?:number,deadline?:number,
  alternatives?:number[],owner?:string,revision?:number,reference?:string}
export type Terms=Required<Pick<Offer,'activity'|'place'|'point'|'start'|'end'|'capacity'|'deadline'>>&
  {cutoff:number,alternatives:number[],owner:string,revision:number,reference:string,kind:'social'|'shift'|'chore'}
export type Decision='accept'|'decline'|'counter'|'withdraw'|'delay'|'ask'|'cancel'|'agreeCancel'|'change'
export type Action={id:number,guest:string,decision:Decision}
type Status='pending'|'booked'|'kept'|'missed'|'withdrawn'|'cancelled'|'replaced'|'completed'|'changed'|'filled'|'expired'|'declined'
type Seat={guest:string,key:string,at:number,reply:number,status:Status,receipt?:string,asked?:number,cancelBy?:string,
  absent?:string,met?:number,waiting?:string,interrupted?:boolean,verify?:'kept'|'booked',by?:string}
type Place={x:number,y:number,z:number}
export type Visit=Place&{id:number,a:number,home:Place,direct:boolean}
type Trip={actor:string,route:string,departure:number,arrival:number,departed?:number,present?:boolean,visit?:Visit}
export type Plan={id:number,host:string,terms:Terms,seats:Seat[],trips:Trip[],hold:boolean,prior?:Action}
export type Journey={route:string,duration:number,freeAt?:number}
export type Request={key:string,host:string,guest:string,terms:Terms,instant:number,prior?:string}
type Verdict={key:string,status:'booked'|'changed'|'filled'|'expired',receipt:string}
export type Owner={
  permit?:(host:string,guest:string,terms:Terms)=>boolean
  result?:(key:string,terms:Terms,instant:number)=>'completed'|'missed'|'cancelled'|undefined
  reserve?:(req:Request)=>Verdict|undefined
  recover?:(key:string)=>Verdict|undefined
  quote?:(actor:string,terms:Terms,instant:number)=>Journey|undefined
  position?:(actor:string,terms:Terms,instant:number)=>Position|undefined
  depart?:(id:number,trip:Trip,terms:Terms)=>void
  changed?:(plan:Plan,instant:number)=>void
  // A resident's own feelings about an offer nobody raised as a topic.
  consider?:(guest:string,host:string,terms:Terms)=>AnswerFacts
  // Bookings this owner keeps outside the thread, such as spoken ones.
  taken?:(actor:string,s:Span)=>boolean
}
export type Span=Pick<Terms,'start'|'end'>
export type Travel={
  quote?:(actor:string,terms:Terms,instant:number)=>Journey|undefined
  position?:(actor:string,terms:Terms,instant:number)=>Position|undefined
  boundaries?:(terms:Terms)=>number[]
  prepare?:(actor:string,terms:Terms,t:number,refresh?:boolean)=>void
  depart?:Owner['depart']
  guidance?:(actor:string,terms:Terms,t:number)=>'planning'|'guided'|Visit|undefined
  resume?:(actor:string,terms:Terms,visit:Visit)=>void
  transfer?:(actor:string,from:Terms,to:Terms)=>boolean
  release?:(actor:string,terms:Terms)=>void
  owners?:Map<string,Owner>
}
export type Attendance={plan:number,guest:string,kind:'complete'|'cancel'|'separate'|'refresh',evidence:string}
export type Effect={key:string,at:number,actor:string,subject:string,promise:string,kind:'promise'|'visit'|'miss'|'withdraw'|'cancel'|'help'}
export function validPoint(p:Point){
  return !!p&&text(p.key)&&('offsite' in p?p.offsite===true:Number.isSafeInteger(p.level)&&[p.x,p.y,p.z].every(Number.isFinite))
}
export function arrived(point:Point,pos?:Position){
  if(!pos?.connected||!validPoint(pos.point)||point.key!==pos.point.key)return false
  const p=pos.point
  if('offsite' in point||'offsite' in p)return 'offsite' in point&&'offsite' in p&&text(pos.receipt)
  return point.level===p.level&&Math.hypot(p.x-point.x,p.z-point.z)<=3&&Math.abs(p.y-point.y)<=1
}
export function terms(o:Offer,n:number,t:number,kind:Terms['kind']='social'):Terms|undefined{
  if(!o||!text(o.activity)||!text(o.place)||!validPoint(o.point)||!natural(o.start)||o.start<=t)return
  const {start,end=start+30*minute,deadline=start,capacity=n+1,revision=1,owner='messaging-backend',
    reference=o.point.key,alternatives=[]}=o
  if(![end,deadline,capacity,revision].every(natural)||!revision||end<=start||deadline>start||deadline<=t||
    capacity<(kind==='shift'?1:2)||![owner,reference].every(text)||!Array.isArray(alternatives)||!alternatives.every(natural))return
  return structuredClone({activity:o.activity,place:o.place,point:o.point,start,end,deadline,capacity,
    cutoff:Math.min(end,start+15*minute),revision,owner,reference,alternatives,kind})
}
export function fromTopic(f:Topic,n:number,t:number){
  if(f.kind==='shift')return terms({activity:f.job,place:f.site,point:{key:f.site,offsite:true},start:f.start,
    end:f.end,deadline:f.until,capacity:1,owner:f.source,reference:f.key,revision:f.revision},n,t,'shift')
  if(f.kind==='social'&&f.offer)return terms(f.offer,n,t)
  if(f.kind==='dishes'&&f.offer)return terms({...f.offer,owner:f.source,reference:f.key,revision:f.revision},n,t,'chore')
}
export function display(s:Terms,c:GameClock){
  const time=(t:number)=>{const m=c.at(t).minuteOfDay;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
  return s.activity+' at '+s.place+' · '+c.at(s.start).date+' '+time(s.start)+'–'+time(s.end)
}
const open=(v:Seat)=>v.status==='booked'||v.status==='kept'
const held=(v:Seat)=>open(v)||v.status==='pending'
const own='messaging-backend'
// Dating owns the outcome of a date, but both people still walk there.
const guided=(s:Terms)=>s.kind==='social'&&[own,'dating-and-romance'].includes(s.owner)
function atOutdoorVenue(point:Point,{x,y,z}:Visit){
  return arrived(point,{point:{key:'outside',level:0,x,y,z},connected:true})
}
export function validPlans(d:State){
  const ids=new Set<number>(),promises=new Map<string,{host:string,seat:Seat}>()
  if(d.plans!==undefined&&!Array.isArray(d.plans)||d.effects!==undefined&&!Array.isArray(d.effects))return false
  for(const p of d.plans??[]){
    const l=d.lines[p.id-1],s=p.terms
    if(!natural(p.id)||!l||!l.offer||ids.has(p.id)||JSON.stringify(p.prior)!==JSON.stringify(l.action)||l.sent===undefined||p.host!==l.from||typeof p.hold!=='boolean'||
      JSON.stringify(s)!==JSON.stringify(l.offer)||!distinct(p.trips.map(t=>t.actor))||!distinct(p.seats.map(v=>v.guest)))return false
    ids.add(p.id)
    const guests=new Set(p.seats.map(v=>v.guest))
    for(const trip of p.trips){
      if(!text(trip.route)||!natural(trip.departure)||!natural(trip.arrival)||trip.arrival<trip.departure||
        trip.actor!==p.host&&!guests.has(trip.actor)||trip.departed!==undefined&&
        (!natural(trip.departed)||trip.departed<trip.departure||trip.departed>d.cursor))return false
    }
    for(const v of p.seats){
      const reply=d.lines[v.reply-1]
      const leg=reply?.legs?reply.legs.find(x=>x.to===p.host):reply
      const parties=[p.host,v.guest]
      if(![v.reply,v.at].every(natural)||!leg||leg.to!==p.host||leg.delivered!==v.at||reply.from!==v.guest||
        v.key!==JSON.stringify([own,p.id,s.reference,s.revision,v.guest])||!natural(v.at)||v.at>d.cursor||!reply||reply.action?.guest!==v.guest||reply.action.id!==p.id||
        !['pending','booked','kept','missed','withdrawn','cancelled','replaced','completed','changed','filled','expired','declined'].includes(v.status)||
        reply.parent!==p.id||!['accept','decline','counter'].includes(reply.action.decision)||
        (held(v)||v.receipt!==undefined)&&reply.action.decision!=='accept'||
        [v.waiting,v.absent,v.cancelBy,v.by].some(actor=>actor!==undefined&&!parties.includes(actor))||
        v.interrupted!==undefined&&typeof v.interrupted!=='boolean'||
        v.verify!==undefined&&(v.status!=='pending'||s.owner===own||!['booked','kept'].includes(v.verify))||
        (open(v)||v.verify!==undefined)&&!text(v.receipt)||v.met!==undefined&&(!natural(v.met)||v.met<s.start||v.met>=s.cutoff||v.met>d.cursor))return false
      if(s.owner===own&&v.receipt!==undefined){
        if(v.receipt!==v.key||v.at>=s.deadline)return false
        promises.set(v.key,{host:p.host,seat:v})
      }
    }
  }
  if(d.lines.some(l=>l.offer&&l.sent!==undefined&&!ids.has(l.id)))return false
  // A damaged outbox must never score an unrelated pair on recovery.
  if(!distinct((d.effects??[]).map(e=>e.key)))return false
  return (d.effects??[]).every(e=>{
    const pair=promises.get(e.promise)
    if(!pair||e.key!==e.promise+'/'+e.kind||!natural(e.at)||e.at<pair.seat.at||e.at>d.cursor)return false
    const {seat:v,host}=pair
    if(e.actor===v.guest?e.subject!==host:e.actor!==host||e.subject!==v.guest)return false
    switch(e.kind){
      case 'promise':return e.actor===v.guest&&e.at===v.at
      case 'visit':case 'help':return e.actor===v.guest&&v.status==='completed'
      case 'miss':return v.status==='missed'&&e.actor===v.absent
      case 'withdraw':return v.status==='withdrawn'
      case 'cancel':return v.status==='cancelled'||v.status==='replaced'
      default:return false
    }
  })
}
export function validOffer(s:Terms,t:number){
  const copy=terms(s,1,t,s.kind)
  return !!copy&&['social','shift','chore'].includes(s.kind)&&s.cutoff===copy.cutoff&&
    ['end','deadline','revision','owner','reference','capacity','alternatives'].every(k=>Object.hasOwn(s,k))
}

export function register(d:State,r:Residents,social:Relationships,clock:GameClock,access:Travel,
  changed:(p:Plan,who:string[],type:string)=>void,ask:(p:Plan,guest:string)=>void){
  const missing=(actor:string)=>actor!==player&&(!r.get(actor)||r.current(actor)?.absent)
  // A saved pose is optional. Older builds can replan the trip and leave
  // its old pose attached. Discard only that hint on the private state copy.
  for(const {terms:s,trips} of d.plans)for(const trip of trips){
    const v=trip.visit
    if(v!==undefined&&(!v||!guided(s)||s.point.key!=='outside'||'offsite' in s.point||
      trip.actor===player||trip.route!=='navigation'||trip.departed===undefined||!natural(v.id)||typeof v.direct!=='boolean'||
      ![v.x,v.y,v.z,v.a,v.home?.x,v.home?.y,v.home?.z].every(Number.isFinite)||
      !atOutdoorVenue(s.point,v)||r.resolve('city',v.id)!==trip.actor))delete trip.visit
  }
  const plans=new Map(d.plans.map(p=>[p.id,p]))
  const active=new Set(d.plans.filter(p=>p.hold||p.seats.some(held)))
  // A local checkpoint cannot stand in for the external scheduler. Hold
  // the projection until the original key is verified after installation.
  for(const p of active)if(p.terms.owner!==own)for(const v of p.seats){
    if(v.status==='booked'||v.status==='kept'){v.verify=v.status;v.status='pending'}
  }
  // Finished invitations are not redelivered. Both estimates and guidance
  // need to be rebuilt from the resident's current position after a reload.
  for(const p of active){
    const s=p.terms
    if(!guided(s))continue
    for(const trip of p.trips){
      if(trip.actor===player||!['navigation','unconfirmed'].includes(trip.route))continue
      if(missing(trip.actor)){delete trip.visit;continue}
      if(!p.seats.some(v=>(open(v)||v.verify)&&!v.interrupted&&(trip.actor===p.host||trip.actor===v.guest)))continue
      if(trip.visit)access.resume?.(trip.actor,s,trip.visit)
      else if(Math.max(d.cursor,clock.now().instant)<s.cutoff)access.prepare?.(trip.actor,s,d.cursor)
    }
  }
  const owners=access.owners??new Map<string,Owner>()
  const owner=(s:Terms)=>owners.get(s.owner)
  const seat=(p:Plan,guest:string)=>p.seats.find(v=>v.guest===guest)
  function staleChange(action?:Action){
    if(action?.decision!=='change')return false
    const original=plans.get(action.id),v=original&&seat(original,action.guest)
    return v?.status!=='booked'&&v?.verify!=='booked'
  }
  function authorized(s:Terms,host:string,guest:string){
    return s.owner===own||!!owner(s)?.permit?.(host,guest,structuredClone(s))||
      !owner(s)?.permit&&(s.kind==='shift'||s.kind==='chore')
  }
  function overlaps(actor:string,s:Span,ignore?:number){
    for(const p of active){
      if(p.id===ignore||p.terms.end<=s.start||s.end<=p.terms.start)continue
      if(p.seats.some(v=>held(v)&&(actor===v.guest||actor===p.host&&p.terms.kind!=='shift')))return true
    }
    return false
  }
  function available(actor:string,s:Span,ignore?:number){
    if(actor!==player){
      const v=r.get(actor)
      if(!v||v.death!==undefined||r.current(actor)?.absent)return false
      const m=clock.at(s.start).minuteOfDay
      if(v.shift&&[m,m+1440].some(x=>x<v.shift![1]&&x+(s.end-s.start)/minute>v.shift![0]))return false
      if(v.assignments.some(a=>a.primary&&a.start*minute<s.end&&(a.end===null||a.end*minute>s.start)))return false
      for(const [k,entry] of Object.entries(v.values)){
        const [kind,source]=JSON.parse(k)
        if(kind!=='commitment'||source===own)continue
        const o=(entry as {value:{start?:number,end?:number,active?:boolean}}).value
        if(o?.active!==false&&o?.start!==undefined&&o.end!==undefined&&o.start<s.end&&o.end>s.start)return false
      }
    }
    return !overlaps(actor,s,ignore)&&![...owners.values()].some(o=>o.taken?.(actor,s))
  }
  const position=(a:string,s:Terms,t:number)=>(owner(s)?.position??access.position)?.(a,structuredClone(s),t)
  function quote(a:string,s:Terms){
    const t=d.cursor,q=(owner(s)?.quote??access.quote)?.(a,structuredClone(s),t)
    if(q&&text(q.route)&&natural(q.duration)&&natural(q.freeAt??t))return q
    if(arrived(s.point,position(a,s,t)))return {duration:0,route:'at venue'}
  }
  function fits(a:string,s:Terms,freeAt:number,ignore?:number){
    if(!available(a,s,ignore))return false
    if(s.kind!=='social')return freeAt<=s.start
    const q=quote(a,s)
    return !!q&&Math.max(d.cursor,freeAt,q.freeAt??0)+q.duration<=s.start
  }
  function later(p:Plan,a:string,freeAt:number){
    const s=p.terms
    if(s.kind!=='social'||p.prior?.decision==='counter')return
    for(const start of [...s.alternatives].sort((a,b)=>a-b)){
      if(start<=s.start||start>s.start+day)continue
      const next=terms({...s,start,end:start+(s.end-s.start),revision:s.revision+1,deadline:start,alternatives:[]},1,d.cursor)
      if(next&&fits(a,next,freeAt,p.id)&&fits(p.host,next,d.cursor,p.id))return next
    }
  }
  function decide(p:Plan,a:string,f:AnswerFacts,shared:boolean){
    const s=p.terms,e=social.read(a,p.host)
    if(staleChange(p.prior)||!authorized(s,p.host,a)||s.deadline<=d.cursor||f.understands===false)return
    if(f.willing===false||f.danger||f.urgent||f.eligible===false||
      s.kind==='social'&&(!e||e.trust<0||e.stage==='rival'||e.liking<2&&!shared))return 'decline'
    if(!f.conflict&&fits(a,s,f.freeAt??d.cursor,p.prior?.id))return 'accept'
    return later(p,a,f.freeAt??d.cursor)??'decline'
  }
  function admit(l:Line){
    if(!l.offer)return
    const p:Plan={id:l.id,host:l.from,terms:l.offer,hold:true,seats:[],trips:[],...(l.action?{prior:l.action}:{})}
    plans.set(l.id,p);d.plans.push(p);active.add(p)
  }
  function retireChange(p:Plan){
    // A successful replacement already owns a seat when it closes the old one.
    if(!p.hold||p.seats.length||!p.prior||!staleChange(p.prior))return
    p.hold=false
    active.delete(p)
    const peer=p.host===p.prior.guest?d.lines[p.prior.id-1].from:p.prior.guest
    changed(p,[p.host,peer],'planChanged')
  }
  function tell(p:Plan,v:Seat,type='planChanged'){
    if(!held(v)||v.status==='kept')for(const proposal of active){
      if(proposal.prior?.id===p.id&&proposal.prior.guest===v.guest)retireChange(proposal)
    }
    changed(p,[p.host,v.guest],type)
    if(!p.hold&&!p.seats.some(held))active.delete(p)
  }
  function flush(){
    d.effects=d.effects.filter(e=>{
      const ids=[e.actor,e.subject].filter(id=>id!==player)
      if(!r.serial(e.key)&&r.minute()===Math.floor(e.at/minute)&&ids.every(a=>r.get(a)?.death===undefined&&r.get(a))){
        social.apply(e.key,1,Object.fromEntries(ids.map(id=>[id,r.get(id)!.revision])),[{
          kind:e.kind,actor:e.actor,subject:e.subject,promise:e.promise,minute:r.minute(),receipt:e.key,fact:e.key}])
      }
      return !r.serial(e.key)
    })
  }
  function consequence(p:Plan,v:Seat,kind:Effect['kind'],actor=v.guest){
    if(p.terms.owner!==own)return
    const key=v.key+'/'+kind,subject=actor===v.guest?p.host:v.guest
    d.effects.push({key,actor,subject,kind,at:d.cursor,promise:v.key})
    flush()
  }
  function remember(p:Plan,v:Seat){
    const ids=[v.guest,...(p.terms.kind==='shift'?[]:[p.host])].filter(a=>a!==player&&r.get(a)&&r.get(a)?.death===undefined)
    if(!ids.length)return
    const producer=own
    r.commit(producer,r.serial(producer)+1,Object.fromEntries(ids.map(id=>[id,r.get(id)!.revision])),ids.flatMap(id=>[
      {kind:'commitment' as const,id,provider:producer,key:v.key,version:1,value:{plan:p.id,status:v.status,
        active:open(v),place:p.terms.place,start:p.terms.start,end:p.terms.end}},
      {kind:'observation' as const,id,actor:id,subject:id===p.host?v.guest:p.host,place:p.terms.place,source:own,
        channel:'direct' as const,event:v.key,objects:[],outcome:v.status,consequential:true}
    ]))
  }
  function finishTrip(p:Plan,actor:string,status:Status){
    const trip=p.trips.find(t=>t.actor===actor),s=p.terms,a=s.point
    // Closing one seat must not send a visitor home through the next
    // attendance check when both bookings share a place and a boundary.
    if(status==='completed'&&d.cursor>=s.end&&trip?.visit&&access.transfer&&!('offsite' in a))for(const next of active){
      const t=next.terms,b=t.point
      if(t.start!==s.end||!guided(t)||'offsite' in b||
        b.key!==a.key||b.level!==a.level||b.x!==a.x||b.y!==a.y||b.z!==a.z||
        !next.seats.some(v=>open(v)&&!v.interrupted&&(v.guest===actor||next.host===actor)))continue
      const onward=next.trips.find(o=>o.actor===actor)
      if(!onward||onward.visit||!access.transfer(actor,s,t))continue
      onward.route='navigation'
      onward.departure=onward.departed=onward.arrival=t.start
      onward.visit=trip.visit
      delete trip.visit
      changed(next,[actor],'planChanged')
      return
    }
    if(trip?.visit&&missing(actor))delete trip.visit
    access.release?.(actor,s)
  }
  function close(p:Plan,v:Seat,status:Status,actor?:string){
    if(!open(v))return
    v.status=status
    if(status==='withdrawn'&&actor)v.by=actor
    finishTrip(p,v.guest,status)
    if(!p.seats.some(held))finishTrip(p,p.host,status)
    if(status==='missed'&&actor){v.absent=actor;consequence(p,v,'miss',actor)}
    if(status==='withdrawn')consequence(p,v,'withdraw',actor)
    if(status==='cancelled'||status==='replaced')consequence(p,v,'cancel')
    if(status==='completed')consequence(p,v,p.terms.kind==='social'?'visit':'help')
    remember(p,v);tell(p,v,'attendanceChanged')
  }
  function replan(p:Plan,trip:Trip){
    const s=p.terms,t=d.cursor
    if(trip.actor===player||s.kind!=='social'||t>=s.cutoff||trip.departed!==undefined)return
    const q=quote(trip.actor,s)
    if(!q&&guided(s)&&(trip.route==='navigation'||trip.route==='unconfirmed')&&
      p.seats.some(v=>open(v)&&(trip.actor===p.host||trip.actor===v.guest)))access.prepare?.(trip.actor,s,t,true)
    const departure=q?Math.max(t,s.start-q.duration,q.freeAt??0):s.start
    if(trip.route===(q?.route??'unconfirmed')&&departure===trip.departure)return
    trip.route=q?.route??'unconfirmed'
    trip.departure=departure;trip.arrival=departure+(q?.duration??0)
    changed(p,[trip.actor],'planChanged')
  }
  function schedule(p:Plan,actor:string){
    if(p.trips.some(t=>t.actor===actor))return
    const s=p.terms,q=quote(actor,s)
    const departure=Math.max(d.cursor,s.start-(q?.duration??0),q?.freeAt??0)
    p.trips.push({actor,route:q?.route??'unconfirmed',departure,arrival:departure+(q?.duration??0)})
  }
  function confirm(p:Plan,v:Seat,verdict?:Verdict){
    if(!verdict||verdict.key!==v.key||!text(verdict.receipt)||v.status!=='pending'||
      !['booked','changed','filled','expired'].includes(verdict.status))return
    if(v.verify){
      if(v.receipt!==verdict.receipt||verdict.status!=='booked')return
      v.status=v.verify;delete v.verify;tell(p,v);return
    }
    v.status=verdict.status;v.receipt=verdict.receipt
    if(v.status==='booked'){
      if(p.prior){
        const prev=plans.get(p.prior.id)!,old=seat(prev,p.prior.guest)
        if(old)close(prev,old,'replaced')
      }
      if(p.terms.kind!=='shift')schedule(p,p.host)
      schedule(p,v.guest)
      remember(p,v);consequence(p,v,'promise')
    }
    tell(p,v)
  }
  function book(p:Plan,l:Line,guest:string,accept:boolean){
    if(seat(p,guest))return
    const s=p.terms,key=JSON.stringify([own,p.id,s.reference,s.revision,guest]),prior=p.prior&&plans.get(p.prior.id)
    const seats=p.seats.filter(held).length
    const replacing=p.prior?.decision==='change'&&prior&&seat(prior,p.prior.guest)
    const status:Status=d.cursor>=s.deadline?'expired':!accept?'declined':
      p.prior?.decision==='change'&&(!replacing||replacing.status!=='booked')?'changed':
      seats+(s.kind==='shift'?0:1)>=s.capacity?'filled':
      !authorized(s,p.host,guest)||!available(guest,s,prior?.id??p.id)||s.kind!=='shift'&&!available(p.host,s,prior?.id??p.id)?'changed':'pending'
    const v:Seat={guest,key,reply:l.id,at:d.cursor,status}
    p.seats.push(v)
    if(p.seats.length===(d.lines[p.id-1].legs?.length??1))p.hold=false
    if(status!=='pending'){access.release?.(guest,s);tell(p,v);return}
    if(s.owner===own)confirm(p,v,{key,status:'booked',receipt:key})
    else{
      const o=owner(s)
      const req:Request={key,host:p.host,guest,terms:s,instant:d.cursor,prior:prior&&seat(prior,p.prior!.guest)?.receipt}
      const verdict=o?.recover?.(key)??o?.reserve?.(structuredClone(req))
      if(verdict)confirm(p,v,verdict)
      else tell(p,v)
    }
  }
  function delivered(l:Line,to:string){
    const a=l.action
    if(!a)return
    const p=plans.get(a.id)
    if(!p||to!==(l.from===p.host?a.guest:p.host))return
    const v=seat(p,a.guest)
    if(['accept','decline','counter'].includes(a.decision)){
      book(p,l,a.guest,a.decision==='accept')
      return
    }
    if(!v||v.status!=='booked'||d.cursor>=p.terms.cutoff)return
    switch(a.decision){
      case 'ask':v.asked=l.id;break
      case 'withdraw':close(p,v,'withdrawn',l.from);break
      case 'cancel':v.cancelBy=l.from;tell(p,v);break
      case 'agreeCancel':if(v.cancelBy===to)close(p,v,'cancelled');break
    }
  }

  function check(p:Plan,v:Seat){
    const s=p.terms,t=d.cursor
    if(v.status==='pending'){
      const receipt=owner(s)?.recover?.(v.key)
      if(receipt)confirm(p,v,receipt)
      if(v.status==='pending')return
    }
    if(!open(v))return
    if(missing(p.host)||missing(v.guest)){
      // A provider can remove a resident without removing their old bookings.
      // Ordinary crowd unloading leaves the resident model intact.
      if(guided(s)&&t>=s.end)close(p,v,'cancelled')
      return
    }
    if([p.host,v.guest].some(a=>a!==player&&r.get(a)?.death!==undefined)||
      owner(s)?.permit&&!authorized(s,p.host,v.guest)){close(p,v,'cancelled');return}
    if(s.kind!=='social'){
      const result=owner(s)?.result?.(v.key,s,t)
      if(result)close(p,v,result)
      return
    }
    if(t<s.start)return
    const atVenue=(a:string)=>arrived(s.point,position(a,s,t))
    const host=atVenue(p.host),guest=atVenue(v.guest)
    if(v.status==='booked'){
      if(t>=s.cutoff){
        const waiting=v.waiting
        close(p,v,'missed',waiting===p.host&&host?v.guest:waiting===v.guest&&guest?p.host:undefined)
        return
      }
      v.waiting=host?p.host:guest?v.guest:undefined
      if(host&&guest){
        v.status='kept';v.met=t
        remember(p,v);tell(p,v,'attendanceChanged')
      }else if(host&&!guest&&t>=s.start+5*minute&&v.asked===undefined){
        v.asked=0;tell(p,v);if(p.host!==player)ask(p,v.guest)
      }
    }
    if(v.status==='kept'&&guided(s)){
      if((!host||!guest)&&!v.interrupted){
        v.interrupted=true
        access.release?.(v.guest,s)
        if(!p.seats.some(other=>open(other)&&!other.interrupted))access.release?.(p.host,s)
        if(t<s.end||s.owner!==own)tell(p,v,'attendanceChanged')
      }
      if(s.owner===own){
        if(t>=s.end)close(p,v,v.interrupted?'cancelled':'completed')
      }else{
        const result=owner(s)?.result?.(v.key,s,t)
        if(result)close(p,v,result)
      }
    }
  }
  function tick(){
    if(d.effects.length)flush()
    for(const p of active){
      if(p.hold&&p.prior?.decision==='change')retireChange(p)
      if(p.hold&&p.terms.deadline<=d.cursor){
        p.hold=false
        changed(p,[p.host],'planChanged')
      }
      for(const v of p.seats)check(p,v)
      for(const trip of p.trips){
        if(!p.seats.some(v=>open(v)&&!v.interrupted&&(trip.actor===p.host||v.guest===trip.actor)))continue
        const navigation=trip.actor!==player&&guided(p.terms)&&access.guidance
        if(navigation&&trip.route==='navigation'){
          if(trip.visit)continue
          const state=navigation(trip.actor,p.terms,d.cursor)
          if(state&&state!=='planning')trip.departed??=d.cursor
          // A path can end at the right coordinates on a different level.
          // Only persist a pose that could actually put the guest at this venue.
          if(typeof state==='object'&&atOutdoorVenue(p.terms.point,state)){
            trip.visit=state
            changed(p,[trip.actor],'planChanged')
          }
          if(state||d.cursor>=p.terms.cutoff)continue
          // An interrupted walk can lose its handle in-session or on reload.
          if(trip.departed!==undefined){
            if(arrived(p.terms.point,position(trip.actor,p.terms,d.cursor)))continue
            delete trip.departed
          }
        }
        if(navigation&&missing(trip.actor))continue
        replan(p,trip)
        if(trip.departed!==undefined||trip.route==='unconfirmed'||trip.departure>d.cursor)continue
        if(!navigation||trip.route!=='navigation')trip.departed=d.cursor
        if(trip.actor!==player)(owner(p.terms)?.depart??access.depart)?.(p.id,structuredClone(trip),structuredClone(p.terms))
      }
      if(!p.hold&&!p.seats.some(held))active.delete(p)
    }
  }
  function horizon(s:Terms){
    const result=[s.deadline,s.start,s.cutoff,s.end,...(access.boundaries?.(s)??[])]
    if(s.kind==='social'&&s.start+5*minute<s.cutoff){
      const t=s.start+5*minute
      result.push(t,t+250,t+1068,t+2052,t+3086,t+3820)
    }
    return result.filter(t=>natural(t)&&t>d.cursor)
  }
  function boundaries(){
    const result:number[]=[]
    for(const p of active){
      // Include tentative holds. A guest can accept and miss the meeting
      // inside a single skip, before the next clock snapshot.
      result.push(...horizon(p.terms))
      for(const trip of p.trips)for(const t of [trip.departure,trip.arrival])if(t>d.cursor)result.push(t)
    }
    return result
  }
  function canAsk(p:Plan,guest:string){
    const v=seat(p,guest),t=d.cursor,s=p.terms
    return v?.status==='booked'&&v.asked===0&&t<s.cutoff&&arrived(s.point,position(p.host,s,t))&&!arrived(s.point,position(guest,s,t))
  }
  function view(p:Plan,a:string){
    const seats=p.seats.filter(v=>a===p.host||a===v.guest)
    return structuredClone({id:p.id,host:p.host,terms:p.terms,hold:a===p.host&&p.hold,
      trips:p.trips.filter(t=>t.actor===a&&seats.some(open)),seats:seats.map(v=>({guest:v.guest,status:v.status,met:v.met,
        ask:p.host===a&&canAsk(p,v.guest),cancelBy:v.cancelBy})),conflict:!available(a,p.terms,p.id)})
  }
  function attend(e:Attendance,producer:string){
    const p=plans.get(e.plan),v=p&&seat(p,e.guest)
    if(!p||!v||producer!==p.terms.owner||!text(e.evidence)||!open(v)||!['complete','cancel','separate','refresh'].includes(e.kind))return false
    return e.kind!=='complete'||d.cursor>=p.terms.start&&(p.terms.kind!=='social'||v.status==='kept')
  }
  function settle(e:Attendance){
    const p=plans.get(e.plan)!,v=seat(p,e.guest)!
    if(e.kind==='cancel'||e.kind==='separate')close(p,v,'cancelled')
    else if(e.kind==='complete')close(p,v,'completed')
    else tick()
  }
  return {plans,active,owners,authorized,available,overlaps,position,admit,delivered,seat,view,tick,boundaries,horizon,decide,later,canAsk,attend,settle,staleChange}
}
