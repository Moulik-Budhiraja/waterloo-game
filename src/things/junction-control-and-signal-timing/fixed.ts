import {flash,green,movements,walks,red,yellow,walk,type Group,type Mode,type Plan} from './plan.ts'
import {checkLock,emptyRail,nextTrain,selectTrain,type Rail} from './rail.ts'
import {validateLeft,type Left} from './turns.ts'

export type Settings={
 mode?:Mode,peak?:boolean,speed?:number|null,lead?:number,lefts?:Left[],anchor?:number,
 coordination?:{source:number,percent?:number,matched?:number}
}
type Presence={movement:string,since:number}
export type Phase={
 rail?:Rail,exclusive?:boolean,instant:number,group:Group,start:number,held:boolean,recall:boolean,mode:Mode,
 peak:boolean,pending:boolean,bands:number,change:number,lead:number,greenStart:number,
 walkStart:number,floor:number,gap:number,end:number|null,anchor:number|null,extension:number,
 serving:string[],calls:Record<string,string>,ages:Record<string,number>,
 presence:Record<string,Presence>,failed:Record<string,boolean>,versions:Record<string,number>,
 failure:'flash'|'dark'|'recovering'|null,restart:number|null,
 arrows:string[],done:string[],lefts:Left[],lag:boolean,walkTimes:Record<string,number>
}
export const other=(g:Group):Group=>g===0?1:0
export const span=(g:Group)=>green[g]+yellow+red
export function changeTime(speed:number|null){
 if(speed===null)return 4600
 if(!(speed>0&&speed<=80))throw RangeError('Requires an explicit change interval')
 return speed<=60?4000:speed<=70?4200:4600
}
export function offsetMs(period:number,id:number,percent?:number,matched?:number){
 if(!Number.isSafeInteger(period)||period<1000||!Number.isSafeInteger(id)||id<0||
  percent!==undefined&&!(percent>=0&&percent<=100)||matched!==undefined&&(!Number.isSafeInteger(matched)||matched<0))
  throw RangeError('Invalid coordination')
 return percent===undefined?(matched??id%Math.floor(period/1000)*1000)%period:Math.round(period*percent/100)%period
}
export const recovery=(error:number,period:number)=>Math.min(3000,((error%period)+period)%period)
export const budget=(p:Phase,g:Group)=>green[g]+(p.peak?(g?8000:12000):0)
export const period=(p:Phase)=>budget(p,0)+budget(p,1)+2*(p.change+red)
const left=(p:Phase)=>p.lefts.find(r=>r.id===p.arrows[0])
export const amberMs=(p:Phase)=>p.exclusive&&p.group===1?0:!p.arrows.length?p.change:left(p)?.kind==='advance'?3000:4000
const redMs=(p:Phase)=>left(p)?.kind==='advance'?1000:red
export function age(p:Phase,id:string){
 let first=p.failed['detector:'+id]?p.ages['detector:'+id]:Infinity
 for(const a of Object.values(p.presence))if(a.movement===id)first=Math.min(first,a.since)
 for(const [k,m] of Object.entries(p.calls))if(m===id)first=Math.min(first,p.ages[k])
 return first
}
function oldest(p:Phase,g:Group){
 let first=Infinity
 for(const a of Object.values(p.presence))if(movements.get(a.movement)===g)first=Math.min(first,a.since)
 for(const [k,id] of Object.entries(p.calls))if(movements.get(id)===g)first=Math.min(first,p.ages[k])
 for(const k of Object.keys(p.failed))if(p.failed[k]&&k.startsWith('detector:')&&movements.get(k.slice(9))===g)first=Math.min(first,p.ages[k])
 for(const r of p.lefts)if(r.group===g)first=Math.min(first,r.recall?p.instant:age(p,r.id))
 return first
}
function arrows(p:Phase,g:Group,lag:boolean){
 const candidates=p.lefts.filter(r=>r.group===g&&!!r.lag===lag&&!p.done.includes(r.id)&&(r.recall||age(p,r.id)<Infinity))
 candidates.sort((a,b)=>age(p,a.id)-age(p,b.id)||(a.id<b.id?-1:1))
 const ids:string[]=[]
 for(const a of candidates)if(ids.every(id=>a.compatible?.includes(id)))ids.push(a.id)
 return ids
}
export function select(p:Phase){
 p.walkStart=p.instant
 p.serving=Object.keys(p.walkTimes).filter(id=>movements.get(id)===p.group&&
   (p.recall&&!p.group||Object.values(p.calls).includes(id)))
 p.floor=Math.max(p.greenStart+8000,...p.serving.map(id=>p.walkStart+walk+p.walkTimes[id]))
 for(const [k,id] of Object.entries(p.calls))if(p.serving.includes(id)){delete p.calls[k];delete p.ages[k]}
}
function band(p:Phase){
 if(p.peak!==p.pending){p.peak=p.pending;p.bands++}
}
function start(p:Phase,g:Group,lag=false){
 p.held=false;p.group=g;p.end=null;p.start=p.instant;p.lag=lag
 if(!g&&!lag&&!p.done.length)band(p)
 p.arrows=arrows(p,g,lag)
 p.done.push(...p.arrows)
 p.gap=p.start+3000;p.extension=0
 p.serving=[]
 p.greenStart=p.start
 if(!p.arrows.length){
  if(p.lead&&(p.recall&&!g||Object.values(p.calls).some(id=>movements.get(id)===g)))p.greenStart+=p.lead
  select(p)
  if(!g&&p.anchor!==null&&oldest(p,1)===Infinity)p.extension=recovery(p.anchor-p.greenStart,period(p))
 }else p.floor=p.start+5000
}
export function initial(instant:number,elapsed:number,recall=true,settings:Settings={},plan?:Plan):Phase{
 const {mode='fixed',peak=false,speed=50,lead=0,lefts=[],anchor=null}=settings
 if(!Number.isSafeInteger(instant)||!Number.isSafeInteger(elapsed)||elapsed<0||!Number.isSafeInteger(lead)||lead<0||
   !['fixed','semi','full'].includes(mode)||anchor!==null&&!Number.isSafeInteger(anchor))throw RangeError('Invalid plan')
 validateLeft(lefts)
 const change=changeTime(speed)
 const base=(peak?88000:68000)+2*(change+red)
 const coordination=settings.coordination
 if(coordination&&anchor!==null)throw Error('Overlapping coordination anchors')
 let reference=anchor
 if(coordination){
  const {source,percent,matched}=coordination
  const progress=offsetMs(base,source,percent,matched)
  elapsed+=progress
  reference=instant-elapsed
 }
 if(!Number.isSafeInteger(instant-elapsed)||!Number.isSafeInteger(instant+lead+base))throw RangeError('Clock overflow')
 const walkTimes:Record<string,number>={}
 const exclusive=!!plan&&!plan.stops.some(s=>s[3]===1)&&!!plan.times.some(t=>t.group===1)
 if(plan)for(const {row,length,group} of plan.times)walkTimes['cross:'+row]=flash(length,exclusive&&group?red:change+red)
 else for(const id of walks)walkTimes[id]=12000
 const p:Phase={exclusive,...plan?.rail!=null?{rail:emptyRail()}:{},instant:instant-elapsed,group:0,start:0,held:false,recall,mode,peak,pending:peak,bands:0,change,lead,
  greenStart:0,walkStart:0,floor:0,gap:0,end:null,anchor:reference,extension:0,serving:[],calls:{},ages:{},presence:{},
  failed:{},versions:{},failure:null,restart:null,arrows:[],done:[],lefts:structuredClone(lefts),lag:false,walkTimes}
 start(p,0);advance(p,instant,[])
 return p
}
function active(p:Phase,id:string){
 return p.arrows.length?p.arrows.includes(id):movements.get(id)===p.group
}
export function departure(p:Phase,id:string,last=p.instant){
 if(active(p,id)&&p.end===null)p.gap=Math.max(p.gap,last+3000)
}
// Return the next irreversible change. Before yellow, withdrawing the
// competing request can still cancel the whole change.
export function deadline(p:Phase){
 const priority=p.rail&&nextTrain(p.rail,p.instant)
 if(priority&&!p.rail?.fair)return p.floor
 if(p.exclusive&&p.group)return p.floor
 if(p.arrows.length){
  const cap=p.start+(p.peak?12000:8000)
  return p.arrows.some(id=>age(p,id)<Infinity||p.lefts.find(r=>r.id===id)?.recall)?cap:Math.min(cap,Math.max(p.floor,p.gap))
 }
 const g=p.group,rival=oldest(p,other(g))<Infinity
 const mandatory=p.lefts.some(r=>r.group===g&&(r.kind==='protected'||r.lag)&&age(p,r.id)<Infinity)
 const waiting=Object.values(p.calls).some(id=>movements.get(id)===g)
 if(!priority&&p.mode!=='fixed'&&(!g||p.mode==='full')&&!rival&&!mandatory&&!(waiting&&p.lead))return Infinity
 const cap=p.greenStart+budget(p,g)+(rival?0:p.extension)
 const present=Object.values(p.presence).some(a=>active(p,a.movement))||
  Object.keys(p.failed).some(k=>k.startsWith('detector:')&&p.failed[k]&&active(p,k.slice(9)))
 return Math.max(p.floor,p.mode==='fixed'||p.mode==='semi'&&!g||present?cap:Math.min(cap,p.gap))
}
function following(p:Phase){
 if(p.arrows.length&&!p.lag)return {group:p.group,lag:false,reset:false}
 if(arrows(p,p.group,true).length)return {group:p.group,lag:true,reset:false}
 if(p.exclusive&&p.group)return {group:0 as const,lag:false,reset:true}
 const next=other(p.group)
 const group=p.mode==='fixed'||p.mode==='semi'&&!next||oldest(p,next)<Infinity?next:p.group
 return {group,lag:false,reset:true}
}
function blocked(locks:string[],g:Group,arrow:boolean){
 return locks.some(id=>arrow||movements.get(id)!==g)
}
export function advance(p:Phase,to:number,occupied:Iterable<string>,peak=p.pending){
 if(!Number.isSafeInteger(to)||to<p.instant)throw RangeError('Invalid interval')
 const locks=[...occupied]
 // A schedule edge belongs to the last millisecond of this clock interval.
 // Reduce preceding cycles in the old band, including on a multi-hour skip.
 if(peak!==p.pending&&to-p.instant>1)advance(p,to-1,locks)
 p.pending=peak
 const r=p.rail
 for(;;){
  if(r){
   const now=p.instant
   // A protected train outranks faults and demand. A stale report can
   // revoke proceed but cannot release either the occupied or reserved path.
   if(r.lock){
    checkLock(r,to,!!p.failure||locks.length>0)
    p.held=true;p.restart=null
    break
   }
   if(r.separation!==null){
    p.held=true
    if(to<r.separation)break
    p.instant=Math.max(now,r.separation);r.separation=null;r.reason='resume'
   }
   // An unannounced entry can interrupt a resting green without a
   // scheduled change. Restart only after the rear and all road users
   // have cleared. A normal reservation resumes through following().
   if(r.reason==='resume'&&p.end===null){
    if(locks.length)break
    r.reason='';p.done=[]
    if(!p.failure){
     const a=oldest(p,0),b=oldest(p,1)
     r.fair=Math.min(a,b)<Infinity
     start(p,b<a?1:0)
    }
   }
   if(r.queue.length){
    r.queue=r.queue.filter(q=>q.train.at+2000>p.instant)
    // Re-evaluate at lease expiry before reducing past the next boundary.
    const expiry=Math.min(...r.queue.map(q=>Math.min(q.train.at+2000,
     q.train.eta!==null&&q.train.eta>=p.instant?q.train.eta+1:Infinity)))
    if(expiry<to){advance(p,expiry,locks);continue}
   }
  }
  if(p.failure){
   if(p.failure!=='recovering'||locks.length){p.restart=null;break}
   p.restart??=p.instant+red
   if(to<p.restart)break
   p.instant=p.restart;p.restart=null;p.failure=null;p.done=[]
   start(p,oldest(p,1)<oldest(p,0)?1:0)
  }
  if(p.end===null){
   // Aggregate only pristine whole rounds, never a held clearance or
   // an extended pedestrian phase. The clock splits at schedule changes.
   const round=period(p)
   if(!r?.queue.length&&!p.exclusive&&to-p.instant>=round&&p.mode==='fixed'&&!p.group&&p.start===p.instant&&!p.lead&&!p.lefts.length&&
    !locks.length&&!Object.keys(p.calls).length&&!p.extension&&p.peak===p.pending&&
    !p.serving.some(id=>p.group||!p.recall)&&Object.values(p.walkTimes).every(f=>walk+f<=budget(p,1))){
    p.instant+=Math.floor((to-p.instant)/round)*round;start(p,0)
   }
   const due=deadline(p)
   if(due===Infinity){
    if(!p.group)band(p)
    if(!locks.length&&Object.values(p.calls).some(id=>movements.get(id)===p.group)){
     const at=Math.max(p.instant,...p.serving.map(id=>p.walkStart+walk+p.walkTimes[id]))
     if(to>=at){p.instant=at;select(p)}
    }
    break
   }
   if(to<due)break
   if(r&&nextTrain(r,p.instant)&&!r.fair)r.reason='priority change'
   p.end=p.instant=Math.max(p.instant,due)
  }
  const at=p.end+amberMs(p)+redMs(p)
  if(to<at)break
  p.instant=Math.max(p.instant,at)
  let {group,lag,reset}=following(p)
  if(r){
   if(r.reason!=='resume'&&selectTrain(r,p.instant,!!locks.length)){
    p.held=true
    if(r.lock)checkLock(r,to)
    if(r.lock||locks.length)break
    const eta=nextTrain(r,p.instant)!.train.eta!
    const next=Math.min(eta-12000,r.waiting!+8000)
    if(to<next)break
    p.instant=next;continue
   }
   const interrupted=r.reason!==''||r.queue.length>0
   const a=oldest(p,0),b=oldest(p,1)
   r.fair=interrupted&&Math.min(a,b)<Infinity
   if(r.fair){group=b<a?1:0;lag=false;reset=true}
   r.reason='';r.waiting=null
  }
  const done=p.done
  if(reset)p.done=[]
  if(blocked(locks,group,arrows(p,group,lag).length>0)){p.done=done;p.held=true;break}
  start(p,group,lag)
 }
 p.instant=to
}
export function colour(p:Phase,g:Group){
 if(p.failure==='dark')return 'dark'
 if(p.failure==='flash')return 'flash'
 if(p.failure||p.held||p.rail?.lock||p.rail?.separation!=null||p.exclusive&&g===1||p.arrows.length||g!==p.group||p.instant<p.greenStart)return 'red'
 return p.end===null?'green':p.instant<p.end+amberMs(p)?'amber':'red'
}
export function amber(gap:number,speed:number,remaining:number){
 return Number.isFinite(speed)&&speed>0&&Number.isFinite(gap)&&Number.isFinite(remaining)&&
  Math.max(0,gap)<speed**2/7.62+1.1&&Math.max(0,gap)+.59<Math.max(0,remaining-.084)*speed
}
