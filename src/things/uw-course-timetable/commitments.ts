import type {Residents} from '../resident-model/index.ts'
import {freeze,integer,min,max} from '../game-clock/calendar.ts'
import {order,view,type Index,type Booking} from './schedule.ts'
import {text,natural,type AssignmentRef} from './save.ts'

export const provider='university-enrolment-and-grades'
export type Assignment={section:string,role:string,from:number,until:number|null,ordinal?:number,blocked?:boolean}
export type People=Pick<Residents,'get'|'facts'|'subscribe'|'walletOwners'>
type Link=Assignment&{id:string,revision:number,key:string}

// Version 1 enrolment facts use UTC ms. The resident model's older duty
// assignment intervals are UTC minutes, and only explicit provider keys join.
function read(persons:People,id:string){
  const p=persons.get(id)
  if(!p)return []
  const rows:Link[]=[]
  for(const [encoded,record] of persons.facts(id,provider)){
    const key=JSON.parse(encoded)[2] as string
    if(!key.startsWith('section/'))continue
    const {version,value:a}=record as {version:number,value:Assignment|null}
    if(version!==1)throw Error('Unsupported section assignment')
    if(a===null)continue
    if(!text(a.section)||!text(a.role)||a.ordinal!==undefined&&!natural(a.ordinal)||
      a.blocked!==undefined&&typeof a.blocked!=='boolean')throw Error('Invalid assignment '+key)
    integer(a.from)
    if(a.until!==null)integer(a.until,a.from+1,max)
    rows.push({section:a.section,role:a.role,ordinal:a.ordinal,blocked:a.blocked,from:a.from,until:a.until,id,key,revision:p.revision})
  }
  for(const a of p.assignments)if(a.provider===provider&&!rows.some(r=>r.section===a.key)){
    const from=Math.max(min,a.start*60000),until=a.end===null?null:Math.min(max,a.end*60000)
    if(until!==null&&until<=from)continue
    rows.push({id,key:a.key,revision:p.revision,section:a.key,role:a.duty,from:integer(from),until})
  }
  return freeze(rows)
}
export function roster(persons?:People,expected:AssignmentRef[]=[]){
  const byId=new Map<string,Link[]>(),bySection=new Map<string,Set<Link>>()
  function update(ids:string[]){
    const changed=new Map<string,Set<string>>()
    if(!persons)return changed
    const replacements=ids.map(id=>({id,rows:read(persons,id)}))
    for(const {id,rows} of replacements){
      const old=byId.get(id)??[]
      if(!old.length&&!rows.length)continue
      const fields=(links:Link[])=>links.map(({revision,...rest})=>rest)
      if(JSON.stringify(fields(rows))===JSON.stringify(fields(old)))continue
      const sections=new Set([...old,...rows].map(r=>r.section))
      changed.set(id,sections)
      for(const r of old)bySection.get(r.section)?.delete(r)
      if(rows.length)byId.set(id,rows)
      else byId.delete(id)
      for(const r of rows){
        if(!bySection.has(r.section))bySection.set(r.section,new Set())
        bySection.get(r.section)!.add(r)
      }
    }
    return changed
  }
  if(persons)update(persons.walletOwners())
  for(const a of expected){
    const p=persons?.get(a.id)
    if(!p||p.revision<a.revision||p.revision===a.revision&&
      JSON.stringify(byId.get(a.id)?.map(r=>r.key).sort())!==JSON.stringify(a.keys))throw Error('Unresolved resident '+a.id)
  }
  const eligible=(r:Link,b:Booking)=>r.from<=b.appointmentStart&&(r.until===null||b.appointmentStart<r.until)
  function attends(r:Link,b:Booking){
    return eligible(r,b)&&(b.component!=='EXAM'||r.ordinal!==undefined&&b.seats.some(s=>
      s.section===r.section&&s.from<=r.ordinal!&&r.ordinal!<s.until))
  }
  function writers(section:string,instant:number){
    const result=new Set<string>()
    for(const r of bySection.get(section)??[])if(r.ordinal!==undefined&&r.from<=instant&&
      (r.until===null||instant<r.until))result.add(r.id)
    return [...result]
  }
  // Look up actual writer ordinals rather than treating every member of a
  // split section as present in every room. Report conflicting registrations
  // to enrolment, including two people claiming the same ordinal.
  function examConflicts(data:Index){
    const conflicts:{kind:'ordinal'|'overlap',resident:string,sections:string[],meetings:string[]}[]=[]
    const occupied=new Map<Booking,Map<string,string>>()
    for(const [resident,rows] of byId){
      const plans:{b:Booking,section:string}[]=[]
      for(const r of rows)for(const b of data.bySection.get(r.section)??[]){
        if(b.component!=='EXAM'||!attends(r,b))continue
        const key=r.section+'/'+r.ordinal
        const slots=occupied.get(b)??new Map<string,string>()
        if(slots.has(key)&&slots.get(key)!==resident)
          conflicts.push({kind:'ordinal',resident,sections:[r.section],meetings:[b.meeting]})
        slots.set(key,resident);occupied.set(b,slots)
        for(const old of plans)if(old.section!==r.section&&old.b.start<b.end&&b.start<old.b.end)
          conflicts.push({kind:'overlap',resident,sections:[old.section,r.section],meetings:[old.b.meeting,b.meeting]})
        plans.push({b,section:r.section})
      }
    }
    return freeze(conflicts)
  }
  function assigned(b:Booking){
    const ids=new Set<string>()
    for(const s of b.sections)for(const r of bySection.get(s)??[])if(attends(r,b))ids.add(r.id)
    return ids
  }
  function itinerary(data:Index,id:string,from:number,until:number){
    const matches=new Map<string,{segments:Booking[],link:Link}>()
    for(const link of byId.get(id)??[]){
      for(const b of data.bySection.get(link.section)??[]){
        if(!attends(link,b))continue
        const match=matches.get(b.meeting)
        if(!match)matches.set(b.meeting,{segments:[b],link})
        else if(!match.segments.includes(b))match.segments.push(b)
      }
      for(const {previous:b,next} of data.changes){
        if(!next&&!matches.has(b.meeting)&&b.sections.includes(link.section)&&attends(link,b))
          matches.set(b.meeting,{segments:[],link})
      }
    }
    const latest=new Map(data.changes.map(c=>[c.previous.meeting,c]))
    const plans=[...matches].map(([meeting,{segments,link}])=>{
      const change=latest.get(meeting),cancelled=change?.next===null
      const b=segments.at(-1)??change!.previous
      return {...view(b,from),start:b.appointmentStart,segments,resident:id,role:link.role,ordinal:link.ordinal,
        assignment:link.key,assignmentRevision:link.revision,cancelled,previous:change?.previous,
        reason:change?.reason,effective:change?.instant,revision:change?.revision??b.revision,
        obstacle:link.blocked?'blocked':b.route?null:'unknown route'}
    }).sort(order)
    const active=plans.filter(p=>!p.cancelled)
    return freeze(plans.filter(b=>from<until&&(b.end>from&&b.start<until||
      b.previous&&b.previous.end>from&&b.previous.start<until)).map(b=>{
      const prior=active[active.indexOf(b)-1]
      const stay=prior&&prior.end<=b.start&&prior.end+600000>=b.start&&prior.roomIds[0]===b.roomIds[0]
      return {...b,status:b.cancelled?'cancelled' as const:b.status,travel:b.cancelled?'cancelled':stay?'stay':'route',
        conflicts:b.cancelled?[]:active.filter(x=>x!==b&&x.end>b.start&&b.end>x.start).map(x=>x.meeting)}
    }))
  }
  return {update,assigned,writers,examConflicts,itinerary,refs:()=>[...byId].sort(([a],[b])=>a<b?-1:1).map(([id,rows])=>({
    id,revision:rows[0].revision,keys:rows.map(r=>r.key).sort()}))}
}
export type Roster=ReturnType<typeof roster>
