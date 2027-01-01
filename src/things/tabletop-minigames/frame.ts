import type {Point} from '../interaction-arbitration/geometry.ts'
import {at,corners,type Patch} from './patch.ts'

// Clip-space edges that nothing on screen covers, from -1 to 1.
export type Safe=Readonly<{left:number,right:number,bottom:number,top:number}>
export type View=Readonly<{eye:Point,yaw:number,pitch:number,distance:number,field:number}>
export type Sight=Readonly<{
  aspect:number,near:number,safe:Safe
  // The furthest clear distance along an axis that leaves `from` toward `to`.
  reach:(from:Point,to:Point)=>number
  clear:(eye:Point,point:Point)=>boolean
}>
export const field=52,pitches=[1.1,1.35] as const
const nearest=.4,furthest=6,step=.05,start=.3

// One rectangle around patches that share an edge, seen from the first player's side.
export function around(patches:readonly Patch[]):Patch{
  const [first]=patches,width=Math.hypot(first.across.x,first.across.y,first.across.z)
  const right={x:first.across.x/width,y:first.across.y/width,z:first.across.z/width}
  const along=(p:Point)=>(p.x-first.corner.x)*right.x+(p.y-first.corner.y)*right.y+(p.z-first.corner.z)*right.z
  const ends=patches.flatMap(p=>[along(p.corner),along(at(p,1,0))])
  const a=Math.min(...ends),b=Math.max(...ends)
  const {corner:c,away}=first
  return {corner:{x:c.x+right.x*a,y:c.y+right.y*a,z:c.z+right.z*a},
    across:{x:right.x*(b-a),y:right.y*(b-a),z:right.z*(b-a)},away}
}
export function project(v:View,aspect:number,p:Point){
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch),tan=Math.tan(v.field*Math.PI/360)
  const x=p.x-v.eye.x,y=p.y-v.eye.y,z=p.z-v.eye.z
  const depth=-(x*s*cp+y*sp+z*c*cp)
  return {x:(x*c-z*s)/(depth*tan*aspect),y:(-x*s*sp+y*cp-z*c*sp)/(depth*tan),depth}
}
// The nearest view straight over the middle of the surface that keeps every corner
// in the clear middle of the screen with nothing in the way.
function over(p:Patch,pitch:number,s:Sight):View|undefined{
  const centre=at(p,.5,.5),length=Math.hypot(p.away.x,p.away.z)
  const yaw=Math.atan2(-p.away.x/length,-p.away.z/length)
  const back={x:Math.sin(yaw)*Math.cos(pitch),y:Math.sin(pitch),z:Math.cos(yaw)*Math.cos(pitch)}
  const along=(d:number)=>({x:centre.x+back.x*d,y:centre.y+back.y*d,z:centre.z+back.z*d})
  const {left,right,bottom,top}=s.safe,w=(right-left)*.08,h=(top-bottom)*.08,points=corners(p)
  const fits=(v:View)=>points.every(q=>{
    const {x,y,depth}=project(v,s.aspect,q)
    return depth>s.near&&x>=left+w&&x<=right-w&&y>=bottom+h&&y<=top-h
  })
  let limit:number|undefined
  for(let i=0;i<=Math.round((furthest-nearest)/step);i++){
    const distance=nearest+i*step,view={eye:along(distance),yaw,pitch,distance,field}
    if(!fits(view))continue
    limit??=start+s.reach(along(start),along(furthest))
    if(distance>limit)return
    if([centre,...points].every(q=>s.clear(view.eye,q)))return view
  }
}
// The whole game if it fits, else the player's own part. Looking more steeply clears a head.
export function frame(whole:Patch,own:Patch,s:Sight){
  for(const p of [whole,own])for(const pitch of pitches){
    const view=over(p,pitch,s)
    if(view)return view
  }
}
// Heads move a little while people sit. A view needs more room to be chosen than to be kept.
export const room={choose:.17,keep:.13} as const
export function misses(heads:readonly Point[],radius:number,eye:Point,point:Point){
  const x=point.x-eye.x,y=point.y-eye.y,z=point.z-eye.z,length=x*x+y*y+z*z
  return heads.every(h=>{
    const t=Math.max(0,Math.min(1,((h.x-eye.x)*x+(h.y-eye.y)*y+(h.z-eye.z)*z)/length))
    return Math.hypot(eye.x+x*t-h.x,eye.y+y*t-h.y,eye.z+z*t-h.z)>radius
  })
}
type Box=Readonly<{x:number,y:number,width:number,height:number}>
// Give up the cheapest edge for each panel, and keep one rectangle clear of them all.
export function clearOf(panels:readonly Box[],width:number,height:number):Safe{
  let left=0,top=0,right=width,bottom=height
  for(const p of [...panels].sort((a,b)=>b.width*b.height-a.width*a.height)){
    if(!(p.width>0&&p.height>0)||p.x>=right||p.y>=bottom||p.x+p.width<=left||p.y+p.height<=top)continue
    const w=right-left,h=bottom-top
    const costs=[(p.x+p.width-left)*h,(right-p.x)*h,(p.y+p.height-top)*w,(bottom-p.y)*w]
    const edge=costs.indexOf(Math.min(...costs))
    if(edge===0)left=p.x+p.width
    else if(edge===1)right=p.x
    else if(edge===2)top=p.y+p.height
    else bottom=p.y
  }
  return {left:2*left/width-1,right:2*right/width-1,top:1-2*top/height,bottom:1-2*bottom/height}
}
