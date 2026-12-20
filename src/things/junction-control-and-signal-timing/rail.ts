// Distances follow the directed track. Nose is metres short of the entry
// limit and rear is metres short of the far boundary (negative when clear).
// The clock owns this plain data along with the rest of the controller draft.
export type Train={
 kind:'ION',owner:string,day:number,run:string,direction:1|-1,visit:number,crossing:number,
 generation:number,revision:number,sequence:number,support:string,at:number,
 nose:number,rear:number,braking:number,released:boolean,clear:boolean,
 eta:number|null,alarm:boolean,action?:'cancel'|'stopped'|'removed'
}
type Request={key:string,first:number,train:Train,occupied?:boolean}
type Lock={key:string,id:number,at:number,entered:boolean,reason:string}
export type Rail={
 queue:Request[],serial:number,lock:Lock|null,separation:number|null,
 waiting:number|null,fair:boolean,reason:string,last:Record<string,number>
}
export const emptyRail=():Rail=>({queue:[],serial:0,lock:null,separation:null,waiting:null,fair:false,reason:'',last:{}})
export const visitKey=(t:Train)=>JSON.stringify([t.day,t.run,t.direction,t.crossing,t.visit])
export const overlapMs=(needed:number)=>Math.min(8000,Math.max(0,needed))
export function validTrain(t:Train,crossing:number){
 return t.kind==='ION'&&typeof t.run==='string'&&!!t.run&&typeof t.owner==='string'&&!!t.owner&&
  t.crossing===crossing&&(t.direction===1||t.direction===-1&&crossing!==12)&&t.support==='track:'+t.direction&&
  [t.day,t.visit,t.generation,t.revision,t.sequence,t.at].every(Number.isSafeInteger)&&t.sequence>=0&&t.visit>=0&&
  [t.nose,t.rear,t.braking].every(Number.isFinite)&&t.rear>t.nose&&t.braking>=0&&
  (t.eta===null||Number.isSafeInteger(t.eta))&&[t.clear,t.released,t.alarm].every(b=>typeof b==='boolean')&&
  (t.action===undefined||['cancel','stopped','removed'].includes(t.action))
}
export function eligible(t:Train,now:number){
 return t.clear&&t.released&&!t.action&&now-t.at<2000&&
  (t.eta===null?t.alarm:t.eta>=now&&t.eta<=now+20000)
}
export function nextTrain(r:Rail,now:number){
 return r.queue.filter(q=>eligible(q.train,now)).sort((a,b)=>
  (a.train.eta??now)-(b.train.eta??now)||a.first-b.first||
  (a.train.run<b.train.run?-1:a.train.run>b.train.run?1:a.key.localeCompare(b.key)))[0]
}
export function validRail(r:Rail,crossing:number){
 const ids=new Set(r.queue.map(q=>q.key))
 return ids.size===r.queue.length&&r.queue.every(q=>validTrain(q.train,crossing)&&visitKey(q.train)===q.key&&Number.isSafeInteger(q.first))&&
  (!r.lock||ids.has(r.lock.key)&&Number.isSafeInteger(r.lock.at)&&Number.isSafeInteger(r.lock.id)&&
   typeof r.lock.entered==='boolean'&&typeof r.lock.reason==='string')&&
  [r.separation,r.waiting].every(v=>v===null||Number.isSafeInteger(v))&&Number.isSafeInteger(r.serial)&&
  typeof r.reason==='string'&&typeof r.fair==='boolean'&&Object.values(r.last).every(Number.isSafeInteger)
}
function release(r:Rail,now:number){
 r.lock=null;r.separation=now+2000;r.waiting=null;r.reason='rear separation'
}
export function transfer(r:Rail,key:string,owner:string,to:string,sequence:number){
 const q=r.queue.find(v=>v.key===key)
 if(!q||q.train.owner!==owner||!to||to===owner||q.train.sequence!==sequence)return false
 q.train={...q.train,owner:to,sequence:sequence+1}
 return true
}
// A grant may expire, but a lock may not. Even a cancelled run can cross
// inside braking distance. Only the current physical owner releases it.
export function report(r:Rail,t:Train){
 const key=visitKey(t),q=r.queue.find(v=>v.key===key),lock=r.lock?.key===key?r.lock:null
 if(q&&(q.train.owner!==t.owner||t.sequence<=q.train.sequence))
  return t.sequence===q.train.sequence&&JSON.stringify(t)===JSON.stringify(q.train)
 // A confirmed stop allows a fresh approach, never an old sequence.
 if(!q&&Object.hasOwn(r.last,key)&&t.sequence<=r.last[key])return false
 const inside=t.nose<=0&&t.rear>=0
 if(!q&&!inside&&(!t.released||t.action||!(t.eta===null?t.alarm:t.eta>=t.at&&t.eta-t.at<=20000)))return false
 if(t.action==='stopped'&&(t.nose<=t.braking||q?.occupied))return false
 if(q?.occupied&&t.rear>=0&&!inside&&t.action!=='removed')return false
 // Owner refresh at the exact 2 s boundary takes precedence over expiry.
 if(lock?.reason==='stale'&&q&&t.at===q.train.at+2000&&t.at<lock.at+12000&&eligible(t,t.at))lock.reason=''
 if(q)q.train={...t}
 else r.queue.push({key,train:{...t},first:t.at})
 if(inside&&t.action!=='removed'){
  const body=q??r.queue[r.queue.length-1]
  body.occupied=true
  if(!r.lock)r.lock={key,at:t.at,id:++r.serial,entered:true,reason:'unauthorised entry'}
  if(lock)lock.entered=true
  else if(r.lock.key!==key&&!r.lock.entered)r.lock.reason='occupied'
  return true
 }
 if(t.action==='removed'||t.action==='stopped'||q?.occupied&&t.rear<0||!lock&&!q?.occupied&&t.action==='cancel'){
  if(lock)release(r,t.at)
  r.queue=r.queue.filter(v=>v.key!==key)
  // If a second train intruded, retain the veto until its own rear
  // clears too. A timeout or another run's exit is never its clearance.
  const intruder=r.queue.find(v=>v.occupied)
  if(!r.lock&&intruder){
   r.lock={key:intruder.key,at:t.at,id:++r.serial,entered:true,reason:'unauthorised entry'}
   r.separation=null
  }
  r.last[key]=t.action==='stopped'?t.sequence:Number.MAX_SAFE_INTEGER
  // Bounded duplicate suppression for completed visits. Earlier timestamps
  // are rejected at ingress independently of this replay window.
  const keys=Object.keys(r.last)
  if(keys.length>64)delete r.last[keys[0]]
  return true
 }
 return true
}
export function railDeadline(r:Rail){
 const l=r.lock
 if(!l)return r.separation??Infinity
 if(l.reason||l.entered)return Infinity
 const t=r.queue.find(q=>q.key===l.key)!.train
 return Math.min(l.at+12000,t.at+2000,t.eta===null?Infinity:t.eta+1)
}
export function checkLock(r:Rail,now:number,fault=false){
 const lock=r.lock
 if(!lock||lock.entered)return
 const t=r.queue.find(q=>q.key===lock.key)!.train
 if(!lock.reason){
  if(fault||!t.clear||t.action||!t.released)lock.reason='withdrawn'
  else if(now>=lock.at+12000)lock.reason='entry timeout'
  else if(now>=t.at+2000)lock.reason='stale'
  else if(t.eta!==null&&now>t.eta)lock.reason='late'
 }
}
export function railView(r:Rail){
 const l=r.lock
 return Object.freeze({reservation:l?.id??null,key:l?.key??null,entered:!!l?.entered,
  proceed:!!l&&!l.reason&&!l.entered,reason:l?.reason||r.reason,pending:r.queue.length})
}
// Decide at completed all-red only. Waiting for a forecast is bounded.
// A physically occupied crossing, by contrast, has no timeout.
export function selectTrain(r:Rail,now:number,occupied:boolean){
 const q=nextTrain(r,now)
 if(!q){
  r.waiting=null
  return false
 }
 if(occupied){r.reason='occupied';return true}
 const eta=q.train.eta??now
 if(eta-now>12000){
  r.waiting??=now
  if(now<r.waiting+8000){r.reason='early';return true}
  r.waiting=null;r.reason='prediction slipped'
  return false
 }
 r.lock={key:q.key,at:now,id:++r.serial,entered:false,reason:''}
 r.waiting=null;r.reason='reserved'
 return true
}
