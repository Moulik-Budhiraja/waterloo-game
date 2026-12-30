import type {GameClock} from '../game-clock/index.ts'
import {integer,key} from '../game-clock/calendar.ts'
import {terms,type Term,type Pattern,type Section} from './source.ts'

export type Exception={date:string,section:string,pattern:string,source:string,issued:string,
  authority:'estimate'|'general'|'school'|'correction',reopen?:boolean,
  replace:null|{start:number,end:number,room?:string}}
type Day=ReturnType<GameClock['calendar']>[number]
export function endpoints(start:number,end:number){
  integer(start,0,1439)
  integer(end,start+1,1439)
}
function teaching(d:Day){return d.phase==='classes'&&!d.closed&&d.teachingWeekday!==null}
export function calendar(clock:GameClock,term:Term,year:number,changes:Exception[]=[]){
  const source=terms[term]
  const [a,b]={winter:['01-01','04-30'],spring:['05-01','08-31'],fall:['09-01','12-31']}[source.season]
  function days(y:number){
    const rows=clock.calendar('uw',y+'-'+a,y+'-'+b)
    if(rows.some(d=>d.phase==='unknown'||d.term!==source.season))throw Error('Unknown academic calendar')
    return rows
  }
  const target=days(year),byDate=new Map(target.map(d=>[d.date,d]))
  const original=year===source.year?target:days(source.year)
  const weekdays=(list:Day[])=>Array.from({length:7},(_,i)=>list.filter(d=>teaching(d)&&d.teachingWeekday===i))
  const to=weekdays(target),from=weekdays(original)
  const overrides=new Map<string,Map<string,Exception>>()
  const priority={estimate:0,general:1,school:2,correction:3}
  for(const x of changes){
    const id=x.section+'#'+x.pattern
    if(!x.source||!byDate.has(x.date)||!Object.hasOwn(priority,x.authority))throw Error('Invalid exception '+id)
    key(x.issued)
    if(x.replace)endpoints(x.replace.start,x.replace.end)
    const set=overrides.get(id)??new Map<string,Exception>()
    const old=set.get(x.date)
    const rank=old?priority[x.authority]-priority[old.authority]||key(x.issued)-key(old.issued):1
    if(!rank&&(JSON.stringify(old?.replace)!==JSON.stringify(x.replace)||old?.reopen!==x.reopen))
      throw Error('Contradictory exception '+id+' '+x.date)
    if(rank>0)set.set(x.date,x)
    overrides.set(id,set)
  }
  const exclusions:{meeting:string,date:string,reason:string}[]=[]
  const used=new Set<string>()
  function expand(s:Section,p:Pattern){
    const meeting=s.key+'#'+p.id
    if(!p.id||!p.days.length||!!p.first!==!!p.last||p.first&&key(p.first)>key(p.last!))throw Error('Invalid pattern '+meeting)
    endpoints(p.start,p.end)
    const dates=new Map<string,Day>()
    for(const dow of new Set(p.days)){
      integer(dow,0,6)
      if(!p.first){
        for(const d of to[dow])dates.set(d.date,d)
      }else{
        for(const [i,d] of from[dow].entries()){
          if(d.date<p.first||d.date>p.last!)continue
          const mapped=to[dow][i]
          if(mapped)dates.set(mapped.date,mapped)
          else exclusions.push({meeting,date:d.date,reason:'missing target ordinal'})
        }
      }
    }
    if(!dates.size)exclusions.push({meeting,date:p.first??'',reason:'no matching teaching day'})
    const edited=overrides.get(meeting)
    used.add(meeting)
    for(const [date,x] of edited??[]){
      const d=byDate.get(date)!
      if(!x.replace||d.closed&&(!x.reopen||x.authority==='estimate')){
        dates.delete(date)
        exclusions.push({meeting,date,reason:!x.replace?'removed':'closed'})
      }else dates.set(date,d)
    }
    return [...dates.keys()].sort().map(date=>{
      const d=dates.get(date)!,edit=edited?.get(date),values=edit?.replace??p
      return {date,weekday:d.teachingWeekday,start:values.start,end:values.end,room:values.room??p.room,
        timeSource:edit?.source??s.source,timeDate:edit?.issued??s.sourceDate,
        placementSource:edit?.replace?.room?edit.source:p.placementSource,
        estimated:!!p.clarification&&!edit||year!==source.year||d.source==='estimated'||edit?.authority==='estimate',
        provisional:source.provisional||d.source==='provisional',calendarSource:d.sourceDate}
    })
  }
  const cache=new Map<string,number>()
  function instant(date:string,minute:number){
    const k=date+'/'+minute
    if(!cache.has(k))cache.set(k,integer(clock.boundary(date,minute)))
    return cache.get(k)!
  }
  return {expand,instant,exclusions,examDays:target.filter(d=>d.phase==='exams'),first:instant(target[0].date,0),
    last:instant(target.at(-1)!.date,1439)+60000,
    validate(){for(const id of overrides.keys())if(!used.has(id))throw Error('Orphan exception '+id)}}
}
