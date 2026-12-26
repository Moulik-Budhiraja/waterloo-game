import type {Morning} from './history.ts'

export type XY=[number,number]
export type Pose={at:number,x:number,y:number,z:number,yaw:number,E:number,light?:number}
export type Pane={key:string,partRevision:number,born:number,poses:Pose[],removed?:number}
export type Request={owner:string,serial:number,key:string,partRevision:number,instant:number,polygon:XY[]}
export type Journal={panes:Pane[],cuts:Request[]}
export const journal=():Journal=>({panes:[],cuts:[]})
const same=(a:XY,b:XY)=>a[0]===b[0]&&a[1]===b[1]
const cross=(a:XY,b:XY,c:XY)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function intersects(a:XY,b:XY,c:XY,d:XY){
  return a.every((_,i)=>Math.max(a[i],b[i])>=Math.min(c[i],d[i])&&Math.max(c[i],d[i])>=Math.min(a[i],b[i]))&&
    cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0
}
export function inside([x,y]:XY,points:XY[]){
  let found=false
  for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],[a,b]=points[i]
    if(intersects([x,y],[x,y],[u,v],[a,b]))return true
    if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)found=!found
  }
  return found
}
export function area(p:XY[]){
  return Math.abs(p.slice(1).reduce((sum,b,i)=>sum+cross([0,0],p[i],b),0))/2
}
// Clip in the cabin rest chart, never against the current world-space box.
export function clip(points:XY[]){
  if(!Array.isArray(points)||points.length<4||points.length>129||
    !points.every(p=>Array.isArray(p)&&p.length===2&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<1000))||
    !same(points[0],points.at(-1)!))throw RangeError('Invalid pane polygon')
  let p=points.slice(1)
  const n=p.length
  for(let i=0;i<n;i++){
    const a=p[i],b=p[(i+1)%n]
    if(same(a,b))throw RangeError('Degenerate edge')
    for(let j=i+2;j<n;j++)if((i||j!==n-1)&&intersects(a,b,p[j],p[(j+1)%n]))throw RangeError('Crossed polygon')
  }
  for(const axis of [0,1])for(const sign of [-1,1]){
    const edge=sign*(axis ? .25 : .7),next:XY[]=[]
    for(let i=0;i<p.length;i++){
      const a=p[i],b=p[(i+1)%p.length]
      const from=sign*(a[axis]-edge)<=0,to=sign*(b[axis]-edge)<=0
      if(from)next.push(a)
      if(from!==to){
        const t=(edge-a[axis])/(b[axis]-a[axis])
        const v:XY=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
        v[axis]=edge
        next.push(v)
      }
    }
    p=next
  }
  if(!p.length||!area([...p,p[0]]))throw RangeError('Empty clearance')
  return [...p,p[0]]
}
export const current=(j:Journal,key:string)=>[...j.panes].reverse().find(p=>p.key===key&&p.removed===undefined)
function validPose(p:Pose){
  return p&&Number.isSafeInteger(p.at)&&[p.x,p.y,p.z,p.yaw,p.E,p.light??0].every(Number.isFinite)&&
    p.E>=0&&p.E<=1&&(p.light===undefined||p.light>=0&&p.light<=1)
}
export function bind(j:Journal,key:string,partRevision:number,pose:Pose){
  if(typeof key!=='string'||!key||!Number.isSafeInteger(partRevision)||partRevision<0||!validPose(pose)||
    j.panes.some(p=>p.key===key&&(p.removed===undefined||p.removed>pose.at||p.partRevision>=partRevision)))
    throw RangeError('Stale pane')
  j.panes.push({key,partRevision,born:pose.at,poses:[{...pose}]})
}
export function move(p:Pane,pose:Pose){
  const last=p.poses.at(-1)!
  if(!validPose(pose)||pose.at<last.at||p.removed!==undefined)throw RangeError('Invalid motion')
  if(JSON.stringify({...last,at:pose.at})===JSON.stringify(pose))return false
  if(last.at===pose.at)p.poses.pop()
  p.poses.push({...pose})
  return true
}
export function clear(j:Journal,q:Request,now:number){
  const pane=current(j,q.key)
  if(!pane||pane.partRevision!==q.partRevision||!Number.isSafeInteger(q.instant))throw RangeError('Stale pane')
  const old=[...j.cuts].reverse().find(c=>c.owner===q.owner)
  if(old&&old.serial===q.serial&&old.key===q.key&&old.partRevision===q.partRevision&&old.instant===q.instant&&
    JSON.stringify(old.polygon)===JSON.stringify(q.polygon))return {receipt:old,changed:false}
  if(q.instant!==now||now<pane.born||
    !['winter-vehicle-routines','car-washes','frost-and-dew'].includes(q.owner)||
    !Number.isSafeInteger(q.serial)||q.serial<=(old?.serial??0))throw RangeError('Stale clearance')
  clip(q.polygon)
  const receipt=structuredClone(q)
  j.cuts.push(receipt)
  return {receipt,changed:true}
}
export function validJournal(m:Morning){
  if(m.parts===undefined)return true
  try{
    if(!Array.isArray(m.parts.panes)||!Array.isArray(m.parts.cuts)||!m.rows.length)return false
    const j=journal(),start=m.rise-3600000
    for(const p of m.parts.panes){
      if(p.born!==p.poses[0].at||p.born<start||p.born>m.instant)return false
      bind(j,p.key,p.partRevision,p.poses[0])
      const row=current(j,p.key)!
      for(const pose of p.poses.slice(1)){
        if(pose.at<=row.poses.at(-1)!.at||!move(row,pose))return false
      }
      if(row.poses.at(-1)!.at>m.instant)return false
      if(p.removed!==undefined){
        if(!Number.isSafeInteger(p.removed)||p.removed<row.poses.at(-1)!.at||p.removed>m.instant)return false
        row.removed=p.removed
      }
    }
    for(const c of m.parts.cuts){
      const p=j.panes.find(p=>p.key===c.key&&p.partRevision===c.partRevision)
      if(!p||c.instant>m.instant||c.instant>(p.removed??Infinity))return false
      if(!clear({panes:[{...p,removed:undefined}],cuts:j.cuts},c,c.instant).changed)return false
    }
    return true
  }catch{return false}
}
export function seek(j:Journal,instant:number){
  j.cuts=j.cuts.filter(c=>c.instant<=instant)
  j.panes=j.panes.filter(p=>p.born<=instant)
  for(const p of j.panes){
    if((p.removed??0)>instant)delete p.removed
    p.poses=p.poses.filter(t=>t.at<=instant)
  }
}
