import type {GameClock} from '../game-clock/index.ts'
import {day,iso,key,max,min,weekday} from '../game-clock/calendar.ts'

// Holiday hours replace the week on a statutory holiday. Yearly dates, as MM-DD, are always closed.
export type Hours={week:[number,number][][],url:string,notice?:string,holiday?:[number,number][],yearly?:string[],
  season?:{weekday:number,first:string,last:string},exceptions:Record<string,[number,number][]>}
export const owner='landmark-register'
export function schedule(clock:GameClock,id:string,h:Hours,cleanup:(fn:()=>void)=>void){
  if(h.week.length!==7||!h.url)throw Error('Incomplete week '+id)
  const entries=(pairs:[number,number][])=>pairs.map(([start,end],i)=>({id:String(i),start,end}))
  const groups=new Map<string,number[]>()
  h.week.forEach((pairs,i)=>{
    const signature=JSON.stringify([pairs,i===h.season?.weekday])
    if(!groups.has(signature))groups.set(signature,[])
    groups.get(signature)!.push(i)
  })
  const exceptions=Object.entries(h.exceptions)
  const keys:string[]=[],jumps:number[]=[]
  for(const days of groups.values()){
    const d=days[0],s=h.season
    const local=id+'.'+d
    cleanup(clock.registerSchedule(owner,local,{
      weekly:entries(h.week[d]),mask:h.week.map((_,i)=>days.includes(i)),
      predicate:s&&d===s.weekday?r=>r.date>=s.first&&r.date<=s.last:undefined,
      holiday:h.holiday&&(d===0?entries(h.holiday):[]),
      replace:exceptions.map(([date,list])=>({date,entries:d===0?entries(list):[]}))
    }))
    keys.push(owner+'/'+local)
  }
  for(const date of [...Object.keys(h.exceptions),...h.season?[h.season.first,h.season.last]:[]]){
    key(date)
    jumps.push(clock.boundary(date,0))
  }
  // Services and tenants can share the same weekly plan. Reuse the last
  // answer within a clock revision, including a negative result.
  let lastTime:number,lastRevision:number,open:boolean
  const active=(t:number)=>{
    if(lastTime===t&&lastRevision===clock.revision)return open
    const date=clock.at(t).date
    // Holiday hours do not open a place on a weekday when it never opens.
    const posted=(served:string)=>!!h.exceptions[served]||h.week[weekday(key(served))].length>0
    open=h.exceptions[date]?.length!==0&&(!!h.exceptions[date]||!h.yearly?.includes(date.slice(5)))&&
      keys.some(k=>clock.active(k,t).some(e=>posted(e.serviceDate)&&(e.serviceDate===date||
        !exceptions.some(([closed,list])=>!list.length&&closed>e.serviceDate&&closed<=date))))
    lastTime=t;lastRevision=clock.revision
    return open
  }
  function edges(a:number,b:number,crossed?:ReadonlyMap<string,number[]>){
    // A committed tick already contains the exact events for this interval.
    // Other queries (including previews of future opening hours) still ask the clock.
    const times=keys.flatMap(k=>crossed?crossed.get(k)??[]:clock.between(k,a,b).map(e=>e.instant))
    return [...times,...jumps.filter(t=>t>a&&t<=b)]
  }
  return {id,active,edges,jumps}
}
export type Schedule=ReturnType<typeof schedule>
export function civilEdges(clock:GameClock,a:number,b:number){
  const times:number[]=[]
  for(let k=clock.at(a).dayKey;k<=clock.at(b).dayKey;k++){
    for(const minute of [0,1320]){
      const t=clock.boundary(iso(k),minute)
      if(t>a&&t<=b)times.push(t)
    }
  }
  return times
}
// A regular week repeats. Revisit the week at dated transitions and long closure ends.
export function periods(t:number,jumps:number[]){
  const spans:[number,number][]=[]
  for(const start of [t,...jumps.filter(x=>x>t).sort((a,b)=>a-b)]){
    const a=Math.max(t,min,start-1),b=Math.min(max,start+10*day)
    const last=spans.at(-1)
    if(last&&last[1]>=a)last[1]=Math.max(last[1],b)
    else spans.push([a,b])
  }
  return spans
}
