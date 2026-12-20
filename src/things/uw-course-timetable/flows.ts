import {freeze,integer,min,max} from '../game-clock/calendar.ts'
import {ascii} from './source.ts'
import {outside,unknown,type Index,type Booking,type Change} from './schedule.ts'
import type {Roster} from './commitments.ts'

type Boundary='approach'|'begin'|'dismiss'|'clear'
type Kind=Boundary|'changed'|'cancelled'
type Edge={kind:Boundary,booking:Booking}
export type Signal={instant:number,kind:Kind,revision:string,previous:Booking|null,next:Booking|null,
  booking:Booking,reason?:string,reroute?:boolean,withdrawn?:boolean}
export type Filter={place?:string,section?:string,resident?:string,kinds?:Kind[]}
export const releasing=(kind:Kind)=>kind==='dismiss'||kind==='clear'||kind==='cancelled'
const places=(b:Booking)=>[...b.roomIds,b.building,b.site,'campus']
const empty=()=>({incoming:0,inside:0,departing:0})
const phase=(b:Booking,t:number)=>t<b.start?'incoming':t<b.end?'inside':'departing'
type Window={start:number,end:number,booking:Booking}

export function circulation(data:Index){
  const {venues,reservations,changes}=data
  const edges=new Map<number,Edge[]>()
  const windows=new Map<string,Window[]>()
  const tree=new Map<string,number[]>()
  for(const id of ['Waterloo','Kitchener','campus'])windows.set(id,[])
  for(const v of venues.values())for(const id of [v.id,v.parent,v.site,'campus'])if(id)windows.set(id,[])
  function edge(booking:Booking,instant:number,kind:Boundary){
    if(instant>max||instant<min)return
    if(!edges.has(instant))edges.set(instant,[])
    edges.get(instant)!.push({kind,booking})
  }
  function add(booking:Booking,start:number,end:number){
    if(start>=end)return
    const window={booking,start,end}
    for(const id of new Set(places(booking)))if(id)windows.get(id)!.push(window)
  }
  for(const b of reservations){
    if(b.admit){
      edge(b,Math.max(min,b.approach),'approach')
      edge(b,b.start,'begin')
    }
    if(b.dismiss){
      edge(b,b.end,'dismiss')
      edge(b,b.end+600000,'clear')
    }
    add(b,b.approach,b.end+(b.dismiss?600000:0))
  }
  for(const b of data.carry){
    add(b,data.first,b.end+600000)
    edge(b,b.end+600000,'clear')
  }
  // A withdrawn approach remains readable historically. It can no longer
  // register a begin or dismissal on the clock.
  for(const {instant,previous,next} of changes){
    if(instant<=previous.start)add(previous,previous.approach,instant)
    if(instant===previous.start&&!next){
      // The clock admitted the group at this instant before the edit.
      const released={...previous,end:instant,endMinute:previous.startMinute}
      add(released,instant,instant+600000)
      edge(released,instant+600000,'clear')
    }
  }
  for(const [id,list] of windows){
    list.sort((a,b)=>a.start-b.start||ascii(a.booking.meeting,b.booking.meeting))
    let last=0
    tree.set(id,list.map(w=>last=Math.max(last,w.end)))
  }
  for(const list of edges.values())list.sort((a,b)=>Number(releasing(b.kind))-Number(releasing(a.kind))||
    ascii(a.booking.meeting,b.booking.meeting)||ascii(a.kind,b.kind))
  const times=[...edges.keys()].sort((a,b)=>a-b)
  function next(after:number,through:number){
    let lo=0,hi=times.length
    while(lo<hi){
      const mid=(lo+hi)>>>1
      if(times[mid]<=after)lo=mid+1
      else hi=mid
    }
    return times[lo]<=through?times[lo]:undefined
  }
  function flow(place:string,instant:number,people:Roster){
    integer(instant)
    const list=windows.get(place),ends=tree.get(place)
    if(!list||!ends)return unknown('Unknown place')
    if(instant<data.first||instant>=data.last&&instant>=(ends.at(-1)??0))return outside
    const counts=empty(),assigned=empty(),remaining=empty()
    const demand=[]
    let mismatch=false,lo=0,hi=ends.length
    while(lo<hi){
      const mid=(lo+hi)>>>1
      if(ends[mid]<=instant)lo=mid+1
      else hi=mid
    }
    for(let i=lo;i<list.length&&list[i].start<=instant;i++){
      const {booking:b,end}=list[i]
      if(instant>=end)continue
      const current=phase(b,instant),n=people.assigned(b).size,left=Math.max(0,b.count-n)
      counts[current]+=b.count;assigned[current]+=n;remaining[current]+=left
      mismatch||=n>b.count
      demand.push({phase:current,booking:b,assigned:n,remaining:left,mismatch:n>b.count})
    }
    return freeze({status:'known' as const,revision:data.revision,instant,place,...counts,assigned,remaining,mismatch,demand})
  }
  return {next,edges,flow}
}
export type Circulation=ReturnType<typeof circulation>
export function boundary(instant:number,edges:Edge[],revision:string):Signal[]{
  return edges.map(({kind,booking})=>({instant,kind,revision,booking,
    previous:releasing(kind)?booking:null,next:releasing(kind)?null:booking}))
}
export function corrections(changes:Change[]):Signal[]{
  const signals:Signal[]=[]
  for(const {previous:p,next,instant,reason,revision} of changes){
    const approaching=p.approach<=instant&&instant<p.start
    signals.push({kind:next?'changed':'cancelled',previous:p,next,booking:next??p,instant,reason,revision,
      withdrawn:approaching,reroute:!!next&&instant>=p.approach&&p.roomIds[0]!==next.roomIds[0]})
    if(next&&instant<p.start&&next.approach===instant){
      if(next.start===instant)signals.push({kind:'begin',instant,revision,previous:null,next,booking:next})
      else if(!approaching)signals.push({kind:'approach',instant,revision,previous:null,next,booking:next})
    }
    if(!next&&instant>=p.start)signals.push({kind:'dismiss',instant,revision,previous:p,next:null,booking:p,reason})
  }
  return signals.sort((a,b)=>Number(releasing(b.kind))-Number(releasing(a.kind))||
    ascii(a.booking.meeting,b.booking.meeting)||ascii(a.kind,b.kind))
}

export type Delivery={instant:number,revision:string,records:Signal[],flow:ReturnType<Circulation['flow']>,skipped:boolean}
export function observers(){
  const listeners=new Set<{filter:Filter,fn:(snapshot:Delivery)=>void}>()
  function subscribe(filter:Filter|undefined,fn:(snapshot:Delivery)=>void){
    if(filter?.kinds&&!Array.isArray(filter.kinds)||typeof fn!=='function')throw Error('Invalid observer')
    const item={filter:structuredClone(filter??{}),fn}
    listeners.add(item)
    return ()=>{listeners.delete(item)}
  }
  function publish(records:Signal[],table:Circulation,people:Roster,skipped:boolean,changed?:Map<string,Set<string>>){
    if(!records.length||!listeners.size)return
    freeze(records)
    const {instant,revision}=records[0]
    const cache=new Map<string,Delivery['flow']>()
    for(const item of [...listeners]){
      if(!listeners.has(item))continue
      const {place='campus',section,resident,kinds}=item.filter
      const events=records.filter(e=>(!kinds||kinds.includes(e.kind))&&
        (!section||e.booking.sections.includes(section))&&(!resident||(changed?e.booking.sections.some(s=>changed.get(resident)?.has(s)):people.assigned(e.booking).has(resident)))&&
        (places(e.booking).includes(place)||e.previous&&places(e.previous).includes(place)))
      if(!events.length)continue
      if(!cache.has(place))cache.set(place,table.flow(place,instant,people))
      try{item.fn(freeze({instant,revision,records:events,flow:cache.get(place)!,skipped}))}
      catch{/* One broken observer cannot prevent another owner's delivery. */}
    }
  }
  return {subscribe,publish,clear:()=>listeners.clear()}
}
