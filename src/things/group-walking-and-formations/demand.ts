import {random} from '../../geo.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import type {Civil} from '../game-clock/calendar.ts'
import type {Timetable} from '../uw-course-timetable/index.ts'
import {windows} from './patterns.ts'

export const consumers=['event-convocation','event-open-house','visitors-and-tour-groups','teen-hangouts',
  'social-life-and-meetups','worship-and-congregations','volunteers-and-community-groups','companion-residents'] as const

export function dismissal(now:number,end:number,cancelled=false){
  return !cancelled&&now>=end&&now<end+600000
}
export function inferred(day:Civil){
  if(day.closed||day.phase!=='classes'||!day.teachingWeekday)return
  for(const [year,term,weekday,end,first,last] of windows){
    if(year!==day.year||term!==day.term||day.teachingWeekday!==weekday||first&&day.date<first||last&&day.date>last)continue
    const instant=day.instant-Math.round((day.minute-end)*60000)
    if(dismissal(day.instant,instant))return instant
  }
}
export function teaching(day:Civil,table:Timetable){
  if(!table.status().ready)return inferred(day)
  if(day.closed||day.phase!=='classes'||!day.teachingWeekday)return
  const flow=table.flow('Waterloo',day.instant)
  if(flow.status==='known')return flow.demand.find(d=>d.phase==='departing'&&d.booking.dismiss&&
    dismissal(day.instant,d.booking.end))?.booking.end
}
export function ordinary(draw:number){
  if(!(draw>=0&&draw<1))throw RangeError('Invalid draw')
  return 1+[.6,.84,.94,.97,.99].filter(cut=>draw>=cut).length
}

export type Departure={id:string,site:string,leg:string,metres:number,willing:boolean,free:boolean,
  scheduled?:string,commitment?:number,activity?:string,guardian?:string,booking?:string}
const order=(a:Departure,b:Departure)=>Number(!a.scheduled)-Number(!b.scheduled)||
  (a.commitment??Infinity)-(b.commitment??Infinity)||(a.id<b.id?-1:a.id>b.id?1:0)
const sequence=[2,3,2,2,3,2,2,3,2,2,3,2,2]
export function allocate(input:Departure[],change:boolean,occurrence:string,world:number,people?:Residents,forced?:number){
  const seen=new Set<string>(),rejected:{id:string,reason:string}[]=[],groups:string[][]=[]
  const pool=input.slice().sort(order).filter(d=>{
    const reason=seen.has(d.id)?'duplicate':!d.free?'busy':!d.site||!d.leg||!(d.metres>0)?'no route':
      people&&(!people.get(d.id)||people.get(d.id)?.death!==undefined)?'unavailable':
      people&&(people.get(d.id)?.age??18)<18&&!d.guardian?'missing caregiver':''
    seen.add(d.id)
    if(reason)rejected.push({id:d.id,reason})
    return !reason
  })
  // A booking is indivisible even if the unavailable person was filtered
  // before it reached the head of the queue.
  const bookingSizes=new Map<string,number>()
  for(const d of input)if(d.scheduled)bookingSizes.set(d.scheduled,1+(bookingSizes.get(d.scheduled)??0))
  const ids=pool.map(d=>d.id),size=random(seed(JSON.stringify([world,occurrence,ids,'size'])))
  let ordinal=0,count=0,small=0,quota:number[]=[]
  const rank=(a:Departure,b:Departure)=>{
    const label=people?.edge(a.id,b.id)?.label
    return b.guardian===a.id||a.guardian===b.id||label==='parentOf'||label==='childOf'?0:
      label==='partner'||label==='partners'?1:label==='friend'?2:a.activity&&a.activity===b.activity?3:4
  }
  while(pool.length){
    if(!quota.length)quota=[...sequence,4+Math.floor(count/40)%3,...Array(6-Math.floor(count/40)%3).fill(1)]
    const a=pool.shift()!
    const candidates=pool.filter(b=>a.willing&&b.willing&&b.site===a.site&&a.leg===b.leg&&
      Math.min(a.metres,b.metres)>=6&&(a.scheduled?b.scheduled===a.scheduled:!b.scheduled&&(change||rank(a,b)<4)))
      .sort((b,c)=>rank(a,b)-rank(a,c)||order(b,c))
    const requested=a.scheduled?bookingSizes.get(a.scheduled)!:
      change?quota[0]:(ordinal++,ordinary(forced??size()))
    const party=[a,...candidates.slice(0,Math.min(requested,a.booking?7:6)-1)]
    if(a.scheduled&&party.length!==requested||party.some(d=>d.guardian&&!party.some(m=>m.id===d.guardian))||
      pool.some(d=>d.guardian&&!party.includes(d)&&party.some(m=>m.id===d.guardian))){
      rejected.push({id:a.id,reason:'incomplete booking or dependent unit'})
      continue
    }
    for(const m of party.slice(1))pool.splice(pool.indexOf(m),1)
    const n=party.length
    if(change){
      const at=quota.indexOf(n)
      if(at>=0)quota.splice(at,1)
      else quota.shift()
      if(count+n>=40*(1+Math.floor(count/40)))quota=[]
    }
    groups.push(party.map(m=>m.id));count+=n
    if(n===2||n===3)small+=n
  }
  return {groups,count,small,ordinal,rejected,shortfall:change&&small*2<=count?'insufficient compatible willing departures':undefined}
}

// Providers pass confirmed trips, including solo commitments. A shared leg
// token identifies an already agreed corridor, never a proximity search.
export type OfferedTrip=Departure&{
  member:import('./index.ts').Member
  start:import('../navigation/index.ts').Pose
  goal:import('../navigation/index.ts').Pose
  via?:import('../navigation/index.ts').Pose[]
  topic:import('./index.ts').Manifest['topic']
  evidence:string
  leader?:boolean
}
export function planTrips(service:import('./index.ts').WalkGroups,owner:string,serial:number,instant:number,
  trips:OfferedTrip[],dismissed?:number){
  if(!owner||!Number.isSafeInteger(serial)||serial<1||!Number.isSafeInteger(instant))throw Error('Invalid departure')
  const {people,owners}=service
  const input=trips.map(t=>{
    const current=people.current(t.id)
    return {...t,leg:JSON.stringify([t.leg,t.start,t.via,t.goal]),scheduled:t.booking??t.scheduled,
      guardian:t.member.dependentOn,willing:t.willing&&t.member.walk,
      free:t.free&&!!t.leg&&t.member.available&&t.member.id===t.id&&!!owners.get(t.id)?.free()&&
        !!current&&!current.absent&&!service.forMember(t.id)&&!!t.evidence}
  })
  const occurrence=JSON.stringify([owner,serial,instant])
  const campus=dismissed!==undefined&&dismissal(instant,dismissed)
  const result=allocate(input,campus,occurrence,service.world,people)
  if(result.ordinal&&!service.sizeOrdinals.has(occurrence)){
    service.sizeOrdinals.set(occurrence,result.ordinal)
    service.checkpoint()
  }
  const receipts=[]
  for(const ids of result.groups){
    if(ids.length<2)continue
    const rows=ids.map(id=>input.find(t=>t.id===id)!)
    if(rows[0].scheduled)rows.sort((a,b)=>Number(!!b.leader)-Number(!!a.leader)||input.indexOf(a)-input.indexOf(b))
    const first=rows[0],{start,goal,via,booking,evidence}=first
    const family=rows.some(t=>t.guardian)||rows.some(t=>people.edge(first.id,t.id)?.label==='parentOf')
    const partners=rows.length===2&&['partner','partners'].includes(people.edge(first.id,rows[1].id)?.label??'')
    const topic=booking?'tour':family?'family':partners?'couple':first.topic
    const leader=rows.find(t=>t.leader)?.id
    try{
      receipts.push(service.request(JSON.stringify([owner,ids]),serial,{start,goal,via,topic,booking,evidence,
        leader,departure:instant,members:rows.map(t=>t.member)}))
    }catch(e){
      for(const id of ids)result.rejected.push({id,reason:String(e)})
    }
  }
  for(const {id,reason} of result.rejected)service.note(occurrence+'/'+id,owner,reason)
  if(result.shortfall)service.note(occurrence,owner,result.shortfall)
  return {...result,receipts}
}
