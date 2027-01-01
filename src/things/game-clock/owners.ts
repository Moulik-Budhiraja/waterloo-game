import {boundary,iso,type Civil} from './calendar.ts'
import type {GameClock,Participant} from './index.ts'
import type {Connections} from '../../connections.ts'
import type {CityState,Save} from '../../city-state.ts'
import {advance as learn} from '../../learning.ts'
import {recoverRoster,syncShift} from '../../shifts.ts'
import {clock as household,type Save as Home} from '../../household.ts'
import {advance as picnic} from '../../picnic.ts'
import {load,nextStop} from '../../supply.ts'

export const instant=(stamp:number)=>boundary(iso(Math.floor(stamp/1440)),stamp%1440)
export function adopt(seed:number,d:Save,h:Home){
  const s=d.employment,b=d.supply
  for(const n of [d.learning?.now,s&&s.day*1440+s.minute,b&&b.start+b.minute,d.health?.latest,
    h.time>=0?h.date*1440+Math.floor(h.time):undefined]){
    if(n!==undefined&&Number.isSafeInteger(n))try{seed=Math.max(seed,instant(n))}catch{/* invalid legacy date */}
  }
  return seed
}
type Draft={data:Save,home:Home}
export type StormLookup={at:(instant:number)=>boolean,next:(after:number,through:number)=>number|null}
export function owners(clock:GameClock,c:Connections,h:Home,storm:(instant:number)=>boolean,forecast?:()=>StormLookup|undefined){
  // Clock operations are synchronous and non-reentrant. Take one selection
  // per transaction, outside the cloneable and journalled city draft.
  let weather:StormLookup|undefined
  function apply({data,home}:Draft){
    const d=c.state.data
    for(const k of ['learning','employment','health','picnic','supply'] as const){
      if(data[k]&&d[k]){
        const target=d[k]!,next=data[k]!
        for(const key of Object.keys(target))if(!Object.hasOwn(next,key))Reflect.deleteProperty(target,key)
        Object.assign(target,next)
      }
      else if(data[k])Object.assign(d,{[k]:data[k]})
      else delete d[k]
    }
    d.history=data.history
    for(const [id,p] of Object.entries(data.people))if(p.riceOrder!==undefined)c.state.remember(+id).riceOrder=p.riceOrder
    const {money,...fields}=home
    Object.assign(h,fields)
  }
  function settle(draft:Draft,t:Civil,skipped:boolean){
    const {data:d,home}=draft
    const state=Object.create(Object.getPrototypeOf(c.state)) as CityState
    state.data=d;state.save=()=>true
    const stamp=t.dayKey*1440+t.minuteOfDay
    if(d.learning)learn(d.learning,stamp)
    if(d.health){
      const a=d.health
      a.latest=Math.max(a.latest,stamp)
      if(a.slot!==undefined&&a.latest>a.slot+10&&!a.seen){delete a.slot;delete a.ticket}
    }
    syncShift(state,{day:t.dayKey,minute:t.minute,here:c.atTill(),busy:!!(c.drive.car||d.custody||c.out),skipped,people:c.workers})
    household(home,t)
    picnic(state,c.workers,t.dayKey,t.minute,weather?.at(t.instant)??storm(t.instant))
    if(d.supply){
      const s=d.supply
      s.epoch??=instant(s.start)
      const age=Math.floor((t.instant-s.epoch)/60000)
      const batch=load(state,s.start+age,id=>c.crowd.encounters.active.has(id)||(c.crowd.flee.get(id)??0)>c.p.elapsed)
      if(s!==batch)batch.epoch=s.epoch+(batch.start-s.start)*60000
    }
  }
  const adapter:Participant<Draft>={
    due:(from,to)=>Math.floor(from/60000)!==Math.floor(to/60000),
    snapshot(){
      weather=forecast?.()
      return {data:c.state.data,home:h}
    },
    nextBoundary(after,through,{data:d,home:h},view){
      if(through-after<60000-view.now.second*1000-view.now.millisecond)return null
      const list:{id:string,instant:number}[]=[]
      const add=(id:string,at:number)=>{if(at>after&&at<=through)list.push({id,instant:at})}
      const dates=(id:string,day:number,times:number[])=>{
        for(const m of times)if(day*1440+m>view.now.dayKey*1440+view.now.minuteOfDay)
          add(id+'-'+m,instant(day*1440+m))
      }
      if(d.employment)dates('shift',d.employment.day,[855,860])
      if(h.phase==='planned'||h.phase==='offered'||h.phase==='agreed')dates('household',h.date,[1022,1027])
      if(!d.picnic?.checked){
        const day=d.picnic?.day??view.now.dayKey+Number(view.now.minute>=1020)
        dates('picnic',day,[1020,1050,1065,1080,1145,1200,1230,1980])
        const edge=weather?.next(after,through)
        if(edge!=null)add('picnic-storm',edge)
      }
      const b=d.supply
      if(b)add('stock',(b.epoch??instant(b.start))+60000*nextStop(b))
      if(d.learning)for(const n of [d.learning.first+120,d.learning.due,d.learning.pickup,d.learning.applied])
        if(n)add('course-'+n,instant(n))
      if(d.health?.slot)add('clinic',instant(d.health.slot+11))
      return list
    },
    advance(from,to,draft,v){
      if(Math.floor(from/60000)!==Math.floor(to/60000))settle(draft,v.now,to-from>=60000)
    },
    reduce(){},validate:({data})=>Number.isFinite(data.cash),commit:apply,restore:apply
  }
  const now=clock.now()
  recoverRoster(c.state.data.employment,now.dayKey,now.minuteOfDay)
  return clock.participate('city',adapter)
}
