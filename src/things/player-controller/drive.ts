import type {Input,Walker} from '../../physics.ts'
import {clamp,wrap} from '../../geo.ts'

export type Vector={x:number,z:number}
export type Request={turnBlocked?:boolean,heading?:number,aim?:number|null,speed:number,full:number,limit:number,owner:string|null,sprint:boolean}
export type Gaits={target?:(input:Readonly<Input>,yaw:number,heading:number)=>Request,stride?:(speed:number,move:Vector,heading:number)=>number,walk:number,run:number,walkSpan?:number,runSpan?:number,acceleration?:number,cap?:number}
export const legacy:Gaits={walk:1.93,run:5.8}
export const length=(v:Vector)=>Math.hypot(v.x,v.z)
export const dot=(a:Vector,b:Vector)=>a.x*b.x+a.z*b.z
export const scale=(v:Vector,k:number)=>({x:v.x*k,z:v.z*k})
const zero={x:0,z:0}

// The closest feasible point in a two-dimensional cone is either the
// request itself, its projection on a boundary ray, or the origin.
export function project(v:Vector,planes:Vector[]){
  const valid=(q:Vector)=>planes.every(n=>dot(q,n)>=-1e-10)
  if(valid(v))return v
  let best=zero,error=length(v)
  for(const n of planes){
    const d=dot(n,v),q={x:v.x-n.x*d,z:v.z-n.z*d}
    if(Math.abs(d)<error&&valid(q)){best=q;error=Math.abs(d)}
  }
  return length(best)<1e-10?zero:best
}

export function target(p:Walker,input:Input,yaw:number,h:number,gaits=legacy){
  const {right,forward}=input,magnitude=Math.hypot(right,forward)
  const c=Math.cos(yaw),s=Math.sin(yaw),request=gaits.target?.(Object.freeze({...input}),yaw,p.heading),full=request?.full??(input.run?gaits.run:gaits.walk)
  const v={x:right*c-forward*s,z:-forward*c-right*s}
  if(request?.heading!==undefined&&Number.isFinite(request.heading))p.heading=request.heading
  else if(magnitude>.075){
    const error=wrap((input.facing??Math.atan2(-v.x,-v.z))-p.heading)
    const turn=(error===-Math.PI?Math.PI:error)*(1-Math.exp(-16*h))
    p.heading+=p.elapsed<p.easeTurnUntil?clamp(turn,-11*h,11*h):turn
  }
  const cap=Math.max(0,Math.min(p.pace,gaits.cap??Infinity,request?.limit??Infinity)),speed=Math.hypot(p.vx,p.vz)
  if(speed>cap){p.vx*=cap/speed;p.vz*=cap/speed}
  const goal=Math.min(request?.speed??full*Math.min(1,magnitude),cap)
  return {full,want:scale(v,goal/(magnitude||1)),request:request&&{...request,cap,goal,input:{...input}}}
}

// One constant-acceleration interval. At a reversal the next interval
// starts at rest, including when the zero crossing is inside this tick.
export function segment(v:Vector,want:Vector,full:number,outgoing:number,time:number,acceleration=1){
  const reverse=dot(v,want)<-1e-12
  const brake=reverse||length(want)<length(v)-1e-10
  const to=reverse?zero:want
  const delta={x:to.x-v.x,z:to.z-v.z},distance=length(delta)
  const reach=distance*(brake?.2/outgoing:.3/full)/acceleration
  const duration=reach<1e-12?time:Math.min(reach,time)
  const end=reach<=time+1e-12?to:{x:v.x+delta.x*time/reach,z:v.z+delta.z*time/reach}
  const move=scale({x:v.x+end.x,z:v.z+end.z},duration/2)
  const rate=brake&&(reach>time+1e-12||reverse||!length(want))?outgoing:full
  return {duration,end,move,rate}
}

// Recover the substep time at a hit, accounting for changing speed
// along the contact normal. Use the stable root near constant velocity.
export function hitTime(start:Vector,end:Vector,n:Vector,fraction:number){
  const a=dot(start,n),b=dot(end,n)
  const root=Math.sqrt(Math.max(0,a*a+(b*b-a*a)*fraction))
  const net=a+b,atHit=net>0?root:-root
  // If moving away first, use the return crossing even at zero gap.
  // The direct root avoids cancellation here; otherwise rationalize it.
  const returning=a*net<0
  const denom=returning?b-a:a+atHit
  return Math.abs(denom)<1e-12?fraction:clamp((returning?atHit-a:net*fraction)/denom,0,1)
}
