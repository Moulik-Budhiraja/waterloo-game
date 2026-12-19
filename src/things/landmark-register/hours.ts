import type {GameClock} from '../game-clock/index.ts'
import {day,iso,key,max,min} from '../game-clock/calendar.ts'

export type Hours={week:[number,number][][],url:string,notice?:string,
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
      replace:exceptions.map(([date,list])=>({date,entries:d===0?entries(list):[]}))
    }))
    keys.push(owner+'/'+local)
  }
  for(const date of [...Object.keys(h.exceptions),...h.season?[h.season.first,h.season.last]:[]]){
    key(date)
    jumps.push(clock.boundary(date,0))
  }
  const active=(t:number)=>{
    const date=clock.at(t).date
    if(h.exceptions[date]?.length===0)return false
    return keys.some(k=>clock.active(k,t).some(e=>e.serviceDate===date||
      !exceptions.some(([closed,list])=>!list.length&&closed>e.serviceDate&&closed<=date)))
  }
  function edges(a:number,b:number){
    return [...keys.flatMap(k=>clock.between(k,a,b).map(e=>e.instant)),...jumps.filter(t=>t>a&&t<=b)]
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
