// Feelings that come from the date, the weather and the job. They are worked
// out when read and never saved. design/specs/moods-and-emotions.md
import {rows} from '../weather-system/climate.ts'
import {seed} from '../resident-model/index.ts'

const clamp=(n:number,a=0,b=1)=>Math.min(b,Math.max(a,n))
export function smooth(a:number,b:number,x:number){
  const u=clamp((x-a)/(b-a))
  return u*u*(3-2*u)
}
export const hour=3600000
export const fade=(peak:number,hours:number,elapsed:number)=>
  elapsed<0||elapsed>=hours*hour?0:peak*(1-elapsed/(hours*hour))**2
const share=(id:string)=>seed(id)/2**32

/** Stress on a day that is `days` before the first exam day. */
export const revision=(days:number)=>days>14?0:.45*(1-smooth(0,14,days))
/** Which of the `n` exam days holds a person's last exam when no timetable says. */
export const lastExam=(id:string,n:number)=>n<=3?n-1:3+Math.floor(share('last-exam/'+id)*(n-3))

/** How pleasant an apparent temperature is, before the sky is counted. */
export const warmth=(celsius:number)=>smooth(8,16,celsius)*(1-smooth(26,32,celsius))
export function pleasant(celsius:number,sky:string,precipitation:string){
  if(precipitation!=='none'||sky==='Rain'||sky==='Snow')return 0
  return warmth(celsius)*(sky==='Clear'?1:.6)
}
/** The normal daily mean, straight between monthly normals placed on the 15th. */
export function normal(date:string){
  const [y,m,d]=date.split('-').map(Number),at=(month:number)=>Date.UTC(y,month,15)
  const first=d<15?m-2:m-1,from=at(first),to=at(first+1)
  const a=rows[(first+12)%12].celsius,b=rows[(first+13)%12].celsius
  return a+(b-a)*(Date.UTC(y,m-1,d)-from)/(to-from)
}
/** The dates this year, from 1 March, on which the game saw a pleasant day. */
export const since=(date:string,days:readonly string[])=>days.filter(d=>d>=date.slice(0,4)+'-03-01'&&d.startsWith(date.slice(0,4)))
export function novelty(date:string,days:readonly string[]){
  const md=date.slice(5)
  if(md<'03-01'||md>'06-30')return 0
  const seen=since(date,days).filter(d=>d<date).length
  return (1-smooth(6,14,normal(date)))*.7**Math.min(5,seen)
}
export const lovely=(pleasure:number,fresh:number)=>pleasure*(.25+.4*fresh)

/** Minutes since a shift began, or undefined outside it. Night shifts end after 1440. */
export function shiftMinute(shift:readonly number[]|null,minute:number){
  if(!shift)return
  if(minute>=shift[0]&&minute<shift[1])return minute-shift[0]
  if(minute+1440<shift[1])return minute+1440-shift[0]
}
export const bored=(id:string,minutes:number)=>.6*share('bored/'+id)**2*smooth(120,360,minutes)

// Crowd residents carry the placeholder job. Their ID names the first point of
// their route or their seat, so nobody has to be loaded to be placed.
const quad={x:46.57,z:42.16}
export function origin(id:string):{x:number,z:number}|undefined{
  if(!id.startsWith('["walk",')&&!id.startsWith('["seat",'))return
  try{
    const [ns,slot]=JSON.parse(id) as [string,string],[point]=JSON.parse(slot) as [string]
    const n=JSON.parse(point) as number[]
    const [x,z]=ns==='walk'?[n[1]/100,n[2]/100]:n
    return Number.isFinite(x)&&Number.isFinite(z)?{x,z}:undefined
  }catch{return}
}
export type Life={id:string,age?:number,duty:string,work:string|null,shift:readonly number[]|null,assignments:readonly {duty:string}[]}
export function student(p:Life,duty=p.duty){
  if(p.duty==='student'||duty==='student')return true
  if(p.duty!=='office'||duty!=='office'||p.work!=='offsite'||p.assignments.length||(p.age??0)<18||(p.age??0)>29)return false
  const at=origin(p.id)
  return !!at&&Math.hypot(at.x-quad.x,at.z-quad.z)<=600
}

type Sitting={start:number,end:number}
export type Calendar={
  at(instant:number):{date:string,dayKey:number,phase:string,minuteOfDay:number}
  calendar(id:string,first:string,last:string):readonly {date:string,dayKey:number,phase:string}[]
  resolve(date:string,minute:number):number[]
}
const iso=(key:number)=>new Date(key*86400000).toISOString().slice(0,10)
/** The exam period around or after a day, and how far away it is. */
export function period(c:Calendar,instant:number){
  const today=c.at(instant)
  if(today.phase==='unknown')return
  // An evening of celebration can pass midnight into the day after the period.
  const days=c.calendar('uw',iso(today.dayKey-32),iso(today.dayKey+46))
  const groups:string[][]=[]
  days.forEach((d,i)=>{
    if(d.phase!=='exams')return
    if(days[i-1]?.phase!=='exams')groups.push([])
    groups.at(-1)!.push(d.date)
  })
  const key=(date:string)=>Date.parse(date+'T00:00:00Z')/86400000
  const now=groups.filter(g=>g[0]<=today.date).at(-1),next=groups.find(g=>g[0]>today.date)
  return {date:today.date,days:now,until:next?key(next[0])-today.dayKey:undefined,next}
}
export type Exams={state:'none'|'revision'|'exams'|'eve'|'after',stress:number,ended?:number}
export function exams(c:Calendar,id:string,instant:number,sittings?:(id:string,from:number,until:number)=>readonly Sitting[]|undefined,
  p=period(c,instant)):Exams{
  if(!p)return {state:'none',stress:0}
  const at=(date:string,minute:number)=>c.resolve(date,minute)[0]
  const own=(days:readonly string[])=>[...sittings?.(id,at(days[0],0),at(days.at(-1)!,1439))??[]].sort((a,b)=>a.end-b.end)
  // The night before an exam can fall before the first exam day.
  const known=[...p.days?own(p.days):[],...p.next&&p.until===1?own(p.next):[]]
  const eve=known.some(s=>instant<s.end&&instant>=at(iso(c.at(s.start).dayKey-1),1080))
  let ended:number|undefined
  if(p.days){
    const mine=own(p.days)
    ended=mine.length?mine.at(-1)!.end:at(p.days[lastExam(id,p.days.length)],1080)
    if(instant<ended)return eve?{state:'eve',stress:.8}:{state:'exams',stress:.7}
  }
  if(eve)return {state:'eve',stress:.8,ended}
  const stress=p.until===undefined?0:revision(p.until)
  return {state:stress?'revision':ended===undefined?'none':'after',stress,ended}
}
