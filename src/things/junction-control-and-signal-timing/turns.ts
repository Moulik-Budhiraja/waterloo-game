import type {Group} from './plan.ts'

export type Left={
 id:string,group:Group,kind:'advance'|'protected',lag?:boolean,opposingHeld?:boolean,
 compatible?:string[],recall?:boolean
}
export type Approach={
 nose:number,length:number,previous?:number,from?:number,connected?:boolean
}
export function zone(advance=false){return advance?[6,18]:[0,12]}
// Signed upstream distances. The rear must pass the near edge strictly.
// A complete pass between samples leaves a gap extension but no waiting call.
export function sweep(a:Approach,now:number,advance=false){
 const [lo,hi]=zone(advance),{nose,length,previous=nose,from=now}=a
 if(![nose,previous,length].every(Number.isFinite)||length<=0||!Number.isSafeInteger(from)||from>now)
  throw RangeError('Invalid detector sweep')
 const present=a.connected!==false&&nose<=hi&&nose+length>=lo
 const hit=a.connected!==false&&Math.min(previous,nose)<=hi&&Math.max(previous,nose)+length>=lo
 const time=(d:number)=>previous===nose?now:from+Math.ceil((now-from)*Math.max(0,Math.min(1,(d-previous)/(nose-previous))))
 return {present,hit,first:time(previous>nose?hi:lo-length),last:present?now:time(previous>nose?lo-length:hi)}
}
export function leftKind(dedicated:boolean,opposing:number){
 if(!Number.isInteger(opposing)||opposing<0)throw RangeError('Unknown opposing lanes')
 return !dedicated||!opposing?'permissive':opposing===1?'advance':'protected'
}
export function validateLeft(rows:Left[]){
 const ids=new Set(rows.map(r=>r.id))
 if(ids.size!==rows.length)throw Error('Duplicate turn')
 for(const r of rows){
  if(!r.id||![0,1].includes(r.group)||!['advance','protected'].includes(r.kind)||r.lag&&!r.opposingHeld||
   r.compatible?.some(id=>id===r.id||!rows.some(b=>b.id===id&&b.group===r.group&&b.kind===r.kind&&!!b.lag===!!r.lag&&b.compatible?.includes(r.id))))
   throw Error('Incompatible turn plan')
 }
}
export function stopPassed(gap:number,speed:number,dwell:number,priority:number){
 return [gap,speed,dwell,priority].every(Number.isFinite)&&priority>=0&&priority<=1&&gap<.45&&gap>=-.59&&
  speed>=0&&speed<.3&&dwell>.818+.644*priority
}
export type TurnCheck={
 kind:'advance'|'protected'|'permissive'|'right'|'channel'|'split',
 route:boolean,clear:boolean,rail?:boolean,banned?:boolean,arrow?:boolean,circle?:boolean,
 opposing?:number,clearance:number,redAllowed?:boolean,stopped?:boolean,yield?:boolean
}
// The route and indication must each exist. Unknown opposing progress holds a yield.
export function turnAllowed(q:TurnCheck){
 if(!q.route||!q.clear||q.rail||q.banned||!Number.isFinite(q.clearance)||q.clearance<0)return false
 if(q.kind==='protected'||q.kind==='advance'&&q.arrow)return q.arrow===true
 if(q.kind==='split')return q.circle===true
 if(q.opposing===undefined||!Number.isFinite(q.opposing)||q.opposing<=q.clearance+1)return false
 if(q.kind==='channel')return !!(q.yield||q.stopped)
 return !!q.circle||q.kind==='right'&&q.redAllowed===true&&q.stopped===true
}
