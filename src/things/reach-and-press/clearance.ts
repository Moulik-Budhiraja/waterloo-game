import {Box3,Ray,Triangle,Vector3 as V} from 'three'
import type {Room} from '../../room.ts'
import {local,type Pt} from '../../geo.ts'
import {intersects} from '../interaction-arbitration/geometry.ts'

type Face={face:Triangle,box:Box3}
// A place for the hand, in room metres. Zero tilt is upright, a quarter turn
// is a worktop.
export type Patch={x:number,y:number,z:number,a:number,w:number,h:number,tilt:number}
// What the builder drew around these points between knee and head height.
// Read it before the room hands its columns to the renderer.
export function drawn(room:Room,points:Pt[]){
  const faces:Face[]=[]
  for(const batch of [room.m,room.glass]){
    const {positions:p}=batch.coordinates('scan'),f=batch.indices
    for(let i=0;i<f.length;i+=3){
      const a=3*f[i],b=3*f[i+1],c=3*f[i+2]
      if(Math.max(p[a+1],p[b+1],p[c+1])<.6||Math.min(p[a+1],p[b+1],p[c+1])>2)continue
      const left=Math.min(p[a],p[b],p[c]),right=Math.max(p[a],p[b],p[c])
      const top=Math.min(p[a+2],p[b+2],p[c+2]),bottom=Math.max(p[a+2],p[b+2],p[c+2])
      if(!points.some(([x,z])=>left<x+1.5&&right>x-1.5&&top<z+1.5&&bottom>z-1.5))continue
      const face=new Triangle(...[a,b,c].map(j=>new V(p[j],p[j+1],p[j+2])) as [V,V,V])
      faces.push({face,box:new Box3().setFromPoints([face.a,face.b,face.c])})
    }
  }
  return faces
}
export const near=(faces:Face[],[x,z]:Pt)=>faces.filter(({box:b})=>
  b.min.x<x+1.5&&b.max.x>x-1.5&&b.min.z<z+1.5&&b.max.z>z-1.5)
const box=(x:number,y:number,z:number,u:number,v:number,w:number)=>new Box3(new V(x,y,z),new V(u,v,w))
const up=new V(0,1,0),right=new V(1,0,0)
// Seen by a player facing the patch: right, up and towards them.
function seen({face}:Face,at:V,a:number,out=new Triangle()){
  for(const k of ['a','b','c'] as const)out[k].copy(face[k]).sub(at).applyAxisAngle(up,-a)
  return out
}
// The hand comes down steeply on a worktop, so a low edge may stand in front
// of it. It comes straight at a panel.
const over=[box(-.065,.0005,-.055,.065,.3,.07),box(-.065,.03,.07,.065,.3,.14),box(-.065,.07,.14,.065,.3,.4)]
const ahead=[box(-.065,-.065,.0005,.065,.1,.4)]
export function open(room:Room,faces:Face[],{x,y,z,a,tilt}:Patch){
  // The right hand needs its owner 37 to 57 cm back, where neither their body
  // nor the hand hanging at their side is in a rail or a case.
  const rails=[...new Set(room.barriers.grid.around(...room.world(x,z),1))].filter(w=>w.top>room.y+.1&&w.base<room.y+1.7)
  const free=(side:number,d:number,r:number)=>{
    const [u,v]=room.world(...local(x,z,a,side,d)),p={x:u,y:room.y,z:v}
    return !rails.some(w=>intersects(p,p,{...w,r:w.r+r,base:-Infinity,top:Infinity}))
  }
  let stances=[.37,.42,.47,.52,.57].filter(d=>free(-.19,d,.3)&&free(.06,d-.05,.06)).map(d=>box(-.44,.6-y,d-.25,.06,1.7-y,d+.25))
  if(!stances.length)return false
  const flat=tilt>1.5,at=new V(x,y,z),around=new Box3(new V(x-1,.6,z-1),new V(x+1,1.7,z+1)),t=new Triangle(),size=new Box3()
  const hits=(space:Box3)=>space.intersectsBox(size)&&space.intersectsTriangle(t)
  // Whatever blocks this patch most likely blocks the next one too. Put it
  // first in the list.
  const blocked=(i:number)=>{faces.unshift(...faces.splice(i,1));return false}
  for(const [i,face] of faces.entries()){
    if(!face.box.intersectsBox(around))continue
    seen(face,at,a,t)
    size.setFromPoints([t.a,t.b,t.c])
    stances=stances.filter(body=>!hits(body))
    if(!stances.length)return blocked(i)
    if(!flat&&tilt){
      for(const k of ['a','b','c'] as const)t[k].applyAxisAngle(right,tilt)
      size.setFromPoints([t.a,t.b,t.c])
    }
    if((flat?over:ahead).some(hits))return blocked(i)
  }
  return true
}
// The first things a level hand meets on its way to something it cannot get
// at, such as the door of a cooler or the glass over a counter. Chest height
// and straight ahead come first.
const heights=Array.from({length:17},(_,i)=>1.2+(i%2?-1:1)*Math.ceil(i/2)*.02)
export function* front(faces:Face[],{x,z,a}:Patch,floor:number,slides:number[]):Generator<Patch>{
  const c=Math.cos(a),n=Math.sin(a),at=new V(x,0,z),ray=new Ray(new V(),new V(0,0,-1)),hit=new V()
  const ways=faces.map(f=>seen(f,at,a)).map(face=>({face,box:new Box3().setFromPoints([face.a,face.b,face.c])}))
    .filter(({box:b})=>b.min.x<.4&&b.max.x>-.4&&b.min.z<.5&&b.max.z>-.2)
  const first=(u:number,y:number)=>{
    ray.origin.set(u,y,.5)
    let depth=-.2,found:Triangle|undefined
    for(const {face,box:{min,max}} of ways)
      if(min.x<=u&&max.x>=u&&min.y<=y&&max.y>=y&&max.z>depth&&ray.intersectTriangle(face.a,face.b,face.c,false,hit)&&hit.z>depth){
        depth=hit.z;found=face
      }
    return found&&{depth,found}
  }
  for(const height of heights)for(const side of slides){
    const y=floor+height,middle=first(side,y)
    if(!middle)continue
    const d=middle.depth,normal=middle.found.getNormal(new V())
    if(normal.z<0)normal.negate()
    // The fingertip needs a plain area, not the edge of a frame.
    if(normal.z<.8||[-.02,.02].some(u=>[-.02,.02].some(v=>!(Math.abs((first(side+u,y+v)?.depth??-9)-d)<=.03))))continue
    yield {x:x+side*c+d*n,y,z:z-side*n+d*c,a:a+Math.atan2(normal.x,normal.z),w:.05,h:.05,tilt:Math.asin(normal.y)}
  }
}
