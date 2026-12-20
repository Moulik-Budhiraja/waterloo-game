import type {Itinerary,Pose,Profile} from '../navigation/index.ts'
import {allowed,distance,mix,point,type Section} from '../navigation/search.ts'
import {key,type AreaKey} from '../world-streaming/index.ts'

export type Target={pose:Pose,call?:number}
type Piece={edge:Section,start:number,end:number,base:number}
type Stop={at:number,gate?:string,clear?:string,opens?:number,target?:Target}
export type Route={pieces:Piece[],stops:Stop[],start:Pose,ms:number,metres:number,more:boolean}
export const same=(a:Pose,b:Pose)=>a.support===b.support&&distance(point(a),point(b))<1e-6
export function validPose(p:Pose){
 if(!p||typeof p.support!=='string'||!p.support||![p.x,p.z,p.y??0].every(Number.isFinite))return false
 try{key(p.x,p.z);return true}catch{return false}
}

// Packed lanes split at the default car's centre (2.368 m from the
// bumper). A shorter car's gate lies inside that same section. Preserve
// the actual line, receiving box, travel cost and every other restriction.
// The returned itinerary is private to the enrolled driver.
export function fitDriver(plan:Itinerary,half:number):Itinerary{
 if(half>=2.368)return plan
 const sections:Section[]=[]
 for(const e of plan.sections){
  const hold=Math.min((e.line??0)-half-.59,(e.entry??Infinity)-.8)
  if(e.kind!=='drive'||!e.gate||e.line===undefined||e.reverse||
    Math.abs(e.start-(e.line-2.368-.59))>1e-6||hold<=e.start||hold>=e.end){
   sections.push(e);continue
  }
  const t=(hold-e.start)/(e.end-e.start),at=mix(e.a,e.b,t)
  const y=e.y0!==undefined&&e.y1!==undefined?e.y0+(e.y1-e.y0)*t:undefined
  sections.push({...e,b:at,end:hold,y1:y,metres:e.metres*t,seconds:e.seconds*t,
   gate:undefined,signal:undefined,line:undefined,entry:undefined,wait:0})
  sections.push({...e,a:at,start:hold,y0:y,metres:e.metres*(1-t),seconds:e.seconds*(1-t)})
 }
 return {...plan,sections}
}

// Offsets are relative doubles. Rounding each vertex, or adding each fragment
// to a UTC epoch, can publish an arrival a millisecond early or late.
export function certify(plan:Itinerary,start:Pose,profile:Profile,targets:Target[],departure:number,reach=0):Route{
 if(!Number.isFinite(plan.metres)||plan.metres<0||!Number.isFinite(plan.seconds)||plan.seconds<0)throw Error('Invalid itinerary cost')
 const pieces:Piece[]=[],stops:Stop[]=[]
 let ms=0,metres=0,at=start,next=0,carry=0
 const visited=new Set<string>()
 const half=profile.mode==='drive'?(profile.length??4.736)/2:profile.radius??.3
 const mark=()=>{
  while(next<targets.length&&same(at,targets[next].pose))stops.push({at:ms,target:targets[next++]})
 }
 mark()
 for(const edge of (profile.mode==='drive'?fitDriver(plan,half):plan).sections){
  const {a,b,seconds,metres:length,support,to,gate}=edge
  if(!allowed(edge,profile)||edge.oneWay&&edge.reverse||!same(at,{x:a[0],z:a[1],support})||
    ![...a,...b,length,seconds,edge.start,edge.end,edge.line??0,edge.y0??0,edge.y1??0,edge.opens??0,edge.wait].every(Number.isFinite)||
    length<0||seconds<0||edge.wait<0||length>0&&seconds===0||
    edge.kind!=='lift'&&Math.abs(distance(a,b)-length)>1e-6)throw Error('Invalid directed section')
  const previous=pieces.at(-1)?.edge
  const opens=edge.opens===undefined?undefined:(edge.opens-departure)*1000
  if(gate&&gate!==previous?.gate){
   // A long vehicle must stop before the default car-centre hold.
   let hold=ms
   if(edge.line!==undefined&&profile.mode==='drive'){
    const lane=Math.min(edge.start,edge.line-half-.59)
    for(let j=pieces.length-1;j>=0&&lane<pieces[j].edge.end;j--){
     const p=pieces[j]
     if(p.edge.support!==support||p.edge.kind!=='drive')break
     if(p.edge.end<=p.edge.start)break
     const fraction=Math.max(0,(lane-p.edge.start)/(p.edge.end-p.edge.start))
     hold=p.start+(p.end-p.start)*fraction
    }
   }
   stops.push({at:hold,gate,opens})
  }
  else if(opens!==undefined)stops.push({at:ms,opens})
  const delta=seconds*1000-carry,end=seconds?ms+delta:ms
  if(seconds)carry=(end-ms)-delta
  if(!Number.isFinite(end+metres+length)||seconds&&end<=ms)throw Error('Invalid traversal cost')
  if(!seconds){
   const id=JSON.stringify([support,...a])
   visited.add(id)
   if(visited.has(JSON.stringify([to??support,...b])))throw Error('Instantaneous cycle')
  }else visited.clear()
  // A stationary observer can acquire a new neighbour without moving.
  // Include page cuts even when the survey had no vertex at the boundary.
  if(length){
   const ka=key(...a),kb=key(...b)
   if(ka!==kb||reach)for(const axis of [0,1])for(const delta of reach?[-reach,0,reach]:[0]){
    const low=Math.min(a[axis],b[axis]),high=Math.max(a[axis],b[axis])
    for(let cut=(Math.floor((low-delta)/256)+1)*256+delta;cut<=high;cut+=256){
     const t=(cut-a[axis])/(b[axis]-a[axis])
     if(t>0&&t<=1)stops.push({at:ms+t*(end-ms)})
    }
   }
  }
  pieces.push({start:ms,end,base:metres,edge})
  ms=end;metres+=length
  at={x:b[0],z:b[1],support:to??support,y:edge.y1}
  mark()
 }
 if(!plan.more&&(next!==targets.length||!same(at,plan.goal)||Math.abs(plan.metres-metres)>1e-5))throw Error('Incomplete itinerary')
 if(plan.more&&!ms)throw Error('Empty routing window')
 // Clearance extends through the tail of the body, across section cuts.
 for(let i=0;i<pieces.length;i++){
  const {edge:e,base,end}=pieces[i]
  if(!e.gate||pieces[i+1]?.edge.gate===e.gate)continue
  const until=base+(e.line===undefined?e.metres:Math.max(e.metres,e.line-e.start))+half
  let clear=end
  for(let j=i+1;j<pieces.length;j++){
   const p=pieces[j]
   clear=p.end
   if(p.base+p.edge.metres>=until){
    if(p.edge.metres)clear=p.start+(p.end-p.start)*(until-p.base)/p.edge.metres
    break
   }
  }
  stops.push({at:clear,clear:e.gate})
 }
 stops.push({at:ms})
 stops.sort((a,b)=>a.at-b.at||Number(!!b.clear)-Number(!!a.clear))
 return {start,pieces,stops,ms,metres,more:!!plan.more}
}

export function sample(route:Route,offset:number){
 const {pieces,start}=route
 let lo=0,hi=pieces.length
 while(lo<hi){
  const mid=(lo+hi)>>1
  if(pieces[mid].end<=offset)lo=mid+1
  else hi=mid
 }
 if(!pieces.length)return {pose:start,metres:0,speed:0,section:0}
 const p=pieces[Math.min(lo,pieces.length-1)],e=p.edge
 const t=offset>=p.end?1:Math.max(0,(offset-p.start)/(p.end-p.start))
 const [x,z]=mix(e.a,e.b,e.kind==='lift'&&t<1?0:t)
 const y=e.y0===undefined||e.y1===undefined?start.y:e.y0+(e.y1-e.y0)*t
 const pose:Pose={x,z,support:t===1?e.to??e.support:e.support,...y===undefined?{}:{y}}
 return {pose,metres:p.base+t*e.metres,speed:t===1?0:e.metres*1000/(p.end-p.start),
  edge:e.id,row:e.row,section:lo,lane:e.kind==='turn'?(t===1?e.end:e.start):e.start+(e.end-e.start)*(e.reverse?1-t:t),
  yaw:Math.atan2(e.a[0]-e.b[0],e.a[1]-e.b[1])}
}

// Conservative signed page index. Filter by the sampled centre at read time.
export function sweep(route:Route|undefined,pose:Pose,from:number,to:number,radius:number){
 const keys=new Set<AreaKey>()
 function include([x,z]:number[],[a,b]:number[]){
  for(let i=Math.floor((Math.min(x,a)-radius)/256);i<=Math.floor((Math.max(x,a)+radius)/256);i++)
   for(let j=Math.floor((Math.min(z,b)-radius)/256);j<=Math.floor((Math.max(z,b)+radius)/256);j++)keys.add(key(i*256,j*256))
 }
 if(!route||from===to)include(point(pose),point(pose))
 else{
  const first=sample(route,from),last=sample(route,to)
  const a=point(first.pose),b=point(last.pose)
  if(first.section===last.section)include(a,b)
  else{
   for(let i=first.section;i<=last.section&&i<route.pieces.length;i++){
    const {edge}=route.pieces[i]
    include(i===first.section?a:edge.a,i===last.section?b:edge.b)
   }
  }
 }
 return keys
}

// Convert a confirmed arc length back to the certified time axis. Do not infer
// controller speed from the quote, especially while braking or stopped.
export function offsetAt(route:Route,metres:number){
 if(route.metres>0&&metres>=route.metres-1e-8)return route.ms
 let lo=0,hi=route.pieces.length
 while(lo<hi){
  const mid=(lo+hi)>>1,p=route.pieces[mid]
  if(p.base+p.edge.metres<metres)lo=mid+1
  else hi=mid
 }
 const p=route.pieces[lo]
 if(!p)return route.ms
 return p.edge.metres?p.start+(p.end-p.start)*Math.min(1,Math.max(0,(metres-p.base)/p.edge.metres)):p.start
}
