import {project} from './shape.ts'
import {calendarBook,freeze,iso,key,serviceInstant} from '../game-clock/calendar.ts'
import {terminalStops} from '../../terminal-plan.ts'
import {busway} from '../../rail-line.ts'
import {insideWorld} from '../../geo.ts'

type Provenance={revision:string,source:string,first:string,last:string}
type Stop={stop_id:string,stop_code:string,platform_code:string,stop_name:string,parent_station:string,location_type:string,wheelchair_boarding:string,point:[string,string,number,number]}
type Pattern=[string,string,string,string,string[]]
type Timing=[number,number,number,number,number,string,string]
type Trip=[string,string,string,number,number,number,number,number]
type Vertex=[number,string,string,number,number,string]
export type Pack={meta:Provenance,dates:Record<string,string[]>,routes:Record<string,Record<string,string>>,stops:Record<string,Stop>,shapes:Record<string,Vertex[]>,patterns:Pattern[],templates:Timing[][],records:Trip[]}
type Requirements={booked?:boolean,confirmed?:boolean,wheelchair?:boolean,bike?:boolean}
export function allows(n:number,r:Requirements={}){
  return n===0||n===2&&!!r.booked||n===3&&!!r.confirmed
}
type Bounds={minX:number,maxX:number,minZ:number,maxZ:number}
const stations=new Map(terminalStops.filter(s=>s.code!==102800).map(s=>[String(s.code),busway.world(s.u,s.v)]))
function index(pack:Pack){
  const services=new Map<string,Trip[]>(),ids=new Set<string>()
  let maxSeconds=0
  for(const t of pack.records){
    const [id,service,,p,m,start]=t,pattern=pack.patterns[p],times=pack.templates[m]
    if(ids.has(id)||!pattern||times.length!==pattern[4].length||!times.length)throw Error('Invalid trip '+id)
    ids.add(id)
    if(!services.has(service))services.set(service,[])
    services.get(service)!.push(t)
    maxSeconds=Math.max(maxSeconds,start+times.at(-1)![2])
  }
  for(const times of pack.templates)for(const [i,[seq,a,b]] of times.entries()){
    if(i&&seq<=times[i-1][0])throw Error('stop_times.txt row '+(i+1)+' duplicate sequence')
    if(!Number.isSafeInteger(seq)||!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||a>b||i&&a<times[i-1][2])throw Error('Invalid call')
  }
  return {pack,services,maxSeconds}
}

export function network(packs:Pack[],instant=serviceInstant){
  if(!packs.length)throw Error('No timetable')
  const sources=packs.map(index),book=calendarBook()
  const coverage=new Map<number,typeof sources[number]>()
  for(const source of sources){
    const {first,last}=source.pack.meta
    for(let d=key(first);d<=key(last);d++)if(!coverage.has(d))coverage.set(d,source)
  }
  const civil=book.record
  const horizon=Math.ceil(Math.max(...sources.map(s=>s.maxSeconds))/86400)
  function select(date:string){
    const d=key(date)
    if(coverage.has(d))return d
    const holiday=civil(d,'city').holidays[0]
    const choices=[...coverage.keys()].sort((a,b)=>Math.abs(a-d)-Math.abs(b-d)||a-b)
    return (holiday?choices.find(k=>civil(k,'city').holidays.includes(holiday)):undefined)
      ??choices.find(k=>(k-d)%7===0&&!civil(k,'city').holidays.length)
  }
  function day(date:string){
    const selected=select(date),sourceDate=selected===undefined?null:iso(selected)
    const {pack,services}=coverage.get(selected!)??sources[0]
    const provenance={...pack.meta,date,sourceDate,estimated:date!==sourceDate,available:!!sourceDate}
    const trips:Trip[]=[]
    if(sourceDate)for(const id of pack.dates[sourceDate]??[]){
      for(const t of services.get(id)??[])if(date===sourceDate||pack.patterns[t[3]][0]!=='3011')trips.push(t)
    }
    return {provenance,trips,pack}
  }
  function calendar(date:string){
    const {provenance,trips,pack}=day(date)
    const routes:Record<string,number>=Object.create(null)
    for(const t of trips){
      const r=pack.patterns[t[3]][0]
      routes[r]=(routes[r]??0)+1
    }
    return freeze({...provenance,total:trips.length,routes})
  }
  type Day=ReturnType<typeof day>
  function call({pack,provenance}:Day,t:Trip,i:number,r:Requirements={}){
    const [trip,service,block,p,m,start,wheelchair,bikes]=t
    const [route,direction,headsign,shape,stops]=pack.patterns[p]
    const [sequence,a,b,pickup,dropOff,override,distance]=pack.templates[m][i]
    const stop=stops[i],date=provenance.date,run=JSON.stringify([provenance.revision,date,trip])
    const accessible=(!r.wheelchair||wheelchair===1&&pack.stops[stop]?.wheelchair_boarding==='1')&&(!r.bike||bikes===1)
    return freeze({...provenance,trip,run,call:JSON.stringify([run,sequence]),sequence,service,block,route,
      publicRoute:route==='3011'?'301R':route,direction,headsign:override||headsign,shape,distance,stop,wheelchair,bikes,pickup,dropOff,
      boardable:accessible&&allows(pickup,r),alightable:accessible&&allows(dropOff,r),
      arrival:instant(date,start+a),departure:instant(date,start+b),status:provenance.estimated?'estimated':'scheduled'})
  }
  function trip(id:string,date:string,r?:Requirements){
    const d=day(date),t=d.trips.find(t=>t[0]===id)
    return freeze(t?d.pack.templates[t[4]].map((_,i)=>call(d,t,i,r)):[])
  }
  function windowCalls(stop:string,from:number,through:number,mode:'departure'|'arrival',r?:Requirements){
    if(through<from)throw RangeError('Reversed search')
    const result:ReturnType<typeof call>[]=[]
    const end=Math.min(book.at(through).dayKey+1,key('9999-12-31'))
    for(let k=Math.max(key('2000-01-01'),book.at(from).dayKey-horizon);k<=end;k++){
      const date=iso(k),zero=instant(date,0)
      if(zero>through||zero+horizon*86400000<from)continue
      const d=day(date)
      for(const t of d.trips){
        const ids=d.pack.patterns[t[3]][4]
        for(let i=ids.indexOf(stop);i!==-1;i=ids.indexOf(stop,i+1)){
          const time=zero+(t[5]+d.pack.templates[t[4]][i][mode==='arrival'?1:2])*1000
          if(time<from||time>through)continue
          const c=call(d,t,i,r)
          if((mode==='arrival'?c.alightable:c.boardable)&&c[mode]>=from&&c[mode]<=through)result.push(c)
        }
      }
    }
    return freeze(result.sort((a,b)=>a[mode]-b[mode]||a.call.localeCompare(b.call)))
  }
  const departures=(stop:string,from:number,through:number,r?:Requirements)=>windowCalls(stop,from,through,'departure',r)
  const arrivals=(stop:string,from:number,through:number,r?:Requirements)=>windowCalls(stop,from,through,'arrival',r)
  const projections=new WeakMap<Pattern,ReturnType<typeof project>>()
  function geometry(pack:Pack,i:number){
    const pattern=pack.patterns[i]
    if(!projections.has(pattern)){
      const line=pack.shapes[pattern[3]]
      projections.set(pattern,project(line.map(v=>[v[3],v[4]]),pattern[4].map(id=>{
        const [,,x,z]=pack.stops[id].point
        return [x,z]
      })))
    }
    return projections.get(pattern)!
  }
  function patterns(route:string,date:string){
    const {trips,pack,provenance}=day(date)
    return freeze([...new Set(trips.map(t=>t[3]))].filter(i=>pack.patterns[i][0]===route).map(i=>{
      const [,direction,headsign,shape,stops]=pack.patterns[i]
      return {...provenance,route,direction,headsign,shape,stops,geometry:pack.shapes[shape],approaches:geometry(pack,i),line:pack.routes[route],
        trips:trips.filter(t=>t[3]===i).map(t=>t[0])}
    }))
  }
  function stops(bounds:Bounds|null,date:string){
    const {trips,pack,provenance}=day(date)
    const ids=new Set([...new Set(trips.map(t=>t[3]))].flatMap(i=>pack.patterns[i][4]))
    return freeze([...ids].map(id=>{
      const s=pack.stops[id],[,,x,z]=s.point,flag=stations.get(id)
      return {...provenance,...s,x,z,playable:insideWorld(x,z),anchor:flag??null,verified:!!flag,station:flag?'UW':s.parent_station||id}
    }).filter(({x,z})=>!bounds||x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ))
  }
  function station(id:string,at:number){
    const date=book.at(at).date,d=day(date)
    const bays=stops(null,date).filter(s=>s.station===id||s.stop_id===id)
    const ids=new Set(bays.map(s=>s.stop_id)),blocks=new Map<string,Trip[]>()
    for(const t of d.trips)if(t[2]){
      if(!blocks.has(t[2]))blocks.set(t[2],[])
      blocks.get(t[2])!.push(t)
    }
    const gaps=[]
    for(const [block,list] of blocks){
      list.sort((a,b)=>a[5]+d.pack.templates[a[4]][0][2]-b[5]-d.pack.templates[b[4]][0][2]||a[0].localeCompare(b[0]))
      for(let i=1;i<list.length;i++){
        const a=list[i-1],b=list[i]
        if(!ids.has(d.pack.patterns[a[3]][4].at(-1)!)||!ids.has(d.pack.patterns[b[3]][4][0]))continue
        const end=call(d,a,d.pack.templates[a[4]].length-1),start=call(d,b,0)
        if(start.departure>end.arrival)gaps.push({block,end,start})
      }
    }
    return freeze({...d.provenance,id,closed:id==='charles-street-terminal',bays,gaps,occupancy:null})
  }
  return {calendar,trip,arrivals,departures,patterns,stops,station}
}
export type GRT=ReturnType<typeof network>
