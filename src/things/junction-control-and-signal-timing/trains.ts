import type {Lrv,Transit} from '../../transit.ts'
import {crossings} from '../../rail-line.ts'
import type {Controller} from './index.ts'
import {visitKey,type Train} from './rail.ts'

// This reads actual motion, never timetable calls. Both types of LRV ask
// for a distance limit. Road alarms remain independent additional vetoes.
export function trainBridge(transit:Transit,sites:Controller[],day:()=>number,frozen:()=>boolean){
 const signals=sites.filter(c=>c.plan.rail!==null)
 const visits=new WeakMap<Lrv,Map<number,Train>>()
 function observe(lrv:Lrv,after=false){
  if(frozen()||lrv.run&&!lrv.run.active)return Infinity
  let limit=Infinity
  const records=visits.get(lrv)??new Map<number,Train>()
  visits.set(lrv,records)
  const {state:s,dir,run}=lrv
  const speed=run?s.speed:s.speed*lrv.rate
  for(const c of signals){
   const i=c.plan.rail!,cut=crossings[i],r=c.phase.rail!
   if(cut.oneSide&&dir<0)continue
   const d=run?run.signals[i]:lrv.signals[i]
   const half=(run?18.1:16.8)+cut.width/2
   const gap=(d-s.d)*dir,nose=gap-half,rear=gap+half
   const previous=records.get(i)
   if(!previous&&(rear<0||nose>300))continue
   // Never request through an intervening station or the end of a run.
   const end=run?lrv.path.stations[dir>0?1:0]+dir*360:lrv.schedule.runs.at(-1)!.to
   if((end-d)*dir<half||s.next>=0&&(d-lrv.path.stations[s.next])*dir>half)continue
   const at=c.phase.instant,alarm=lrv.approaching(i)
   const braking=speed*speed/2+speed*.1
   const clear=!run?.shift.blocked.has(i)
   const released=s.at<0&&(speed>0||!!previous||alarm)
   const eta=speed>.2?at+Math.max(250,Math.ceil(1000*nose/speed)):null
   if(!previous&&nose>0&&(!released||eta===null&&!alarm||eta!==null&&eta-at>20000)){
    if(nose<=braking+5)limit=Math.min(limit,Math.max(0,nose-.05))
    continue
   }
   const t:Train={kind:'ION',owner:'transit',run:previous?.run??(run?String(run.call[0]):'roam-'+transit.trains.indexOf(lrv)),
    day:previous?.day??run?.shift.serviceDay??day(),visit:previous?.visit??Math.floor(lrv.time/lrv.schedule.duration),
    direction:dir>0?1:-1,support:'track:'+dir,crossing:i,released,clear,at,eta,alarm,nose,rear,braking,
    generation:c.generation,revision:c.plan.revision,sequence:(previous?.sequence??0)+1}
   // On reload, resume the saved physical owner at its last acknowledged progress.
   const key=visitKey(t),q=r.queue.find(v=>v.key===key)
   if(q&&q.train.owner===t.owner)t.sequence=q.train.sequence+1
   else if(r.last[key]!==undefined&&r.last[key]<Number.MAX_SAFE_INTEGER)t.sequence=r.last[key]+1
   if(r.lock?.key===key&&!r.lock.entered&&r.lock.reason&&speed<.01&&nose>braking)t.action='stopped'
   if(!after||nose<=0||rear<0){
    const ok=c.requestRail(t)
    if(ok)records.set(i,t)
    if(rear<0||t.action==='stopped')records.delete(i)
   }
   if(nose<=0)continue
   const owns=r.lock?.key===key
   if(!owns||r.lock?.reason&&nose>braking)limit=Math.min(limit,Math.max(0,nose-.05))
  }
  return limit
 }
 return {observe,closed:(i:number)=>signals.some(c=>c.plan.rail===i&&c.railClosed())}
}
