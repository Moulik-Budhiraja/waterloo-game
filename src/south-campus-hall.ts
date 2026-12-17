import {BRICK,GLASS,PLASTER,ROOF,STEEL,STONE,type Batch} from './mesh.ts'
import {edgeFrame,type Edge,type Layout} from './layout.ts'
import {local,type Pt,type Ring} from './geo.ts'
import type {Ground} from './height.ts'
import type {CampusProps} from './site.ts'

// The south corner of South Campus Hall, beside the study tables. A one storey
// bay with a white fascia holds a double door. A landing and a low concrete
// wall stand outside it. A second door along the same front has three rows of
// stone steps. Plan positions come from the city's 2026 10 cm and 2023 7 cm
// aerials, the elevation from a 2008 ground photograph.
// See tools/world/findings/fix-model-campus-table-1/README.md.
// u runs along the front from the corner, v out from it.
const corner:Pt=[137.08,116.71]
export const front=Math.atan2(116.71-114,142.66-137.08)
export const hallPoint=(u:number,v:number):Pt=>local(...corner,front,u,v)
export const isHall=(b:{ref?:string})=>b.ref==='SCH'
const toHall=(x:number,z:number)=>local(0,0,-front,x-corner[0],z-corner[1])
export const bay={w:2.15,d:5.46,door:.9,eaves:2.74,top:3.6} as const
export const wing={u:1.865,w:.33,end:4.85} as const
export const landing={from:0,to:1.7,d:1.5} as const
export const side={from:6.2,to:8.3,set:-.35,door:7.25} as const
// Outer edge and level of each row of slabs at the second door
export const treads=[[.3,4.84],[.72,4.7],[1.14,4.56]] as const
export const lower=4.42 // lawn east of the wall, against the front
export const white=0xd9d7cf
const brown=0x66584f
export const brick=brown

const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// The wall holds the lawn by the landing about 40 cm above the lawn to its east.
// Its shadow in three years of aerials falls only on that lower side.
const step=wing.u-.08,reach=[1.6,-.5,11.6,6.4]
const ring=[[reach[0],reach[1]],[reach[2],reach[1]],[reach[2],reach[3]],[reach[0],reach[3]]].map(([u,v])=>hallPoint(u,v))
export const hallGrade={
  box:[Math.min(...ring.map(p=>p[0])),Math.min(...ring.map(p=>p[1])),Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1]))] as [number,number,number,number],
  at(x:number,z:number,y:number){
    const [u,v]=toHall(x,z)
    // The step in the ground stays inside the wall and the building line.
    if(u<=step||u>=reach[2]||v>=reach[3]||v<-.45)return y
    const w=ease((u-step)/.03)*(1-ease((u-side.to-.3)/2.6))*(1-ease((v-wing.end+.1)/1.6))
    return y+w*(Math.min(y,lower-.04*v)-y)
  },
  fine(x:number,z:number){
    const [u,v]=toHall(x,z)
    return Math.abs(u-step)<1.6&&v<wing.end+1.5||v<1.6?20:8
  }
}
// The level of the stone steps, which stand over the graded lawn.
export function hallTread(x:number,z:number){
  if(Math.abs(x-143.8)>4||Math.abs(z-113.8)>4)return
  const [u,v]=toHall(x,z)
  if(u<side.from||u>side.to||v<side.set)return
  return treads.find(t=>v<=t[0])?.[1]
}
// The corner room has no window behind the bay door.
export function hallSpans(a:Pt,b:Pt):[number,number][]|undefined{
  const w=Math.hypot(a[0]-b[0],a[1]-b[1]),close=(p:Pt)=>Math.hypot(p[0]-corner[0],p[1]-corner[1])<.35
  return close(a)?[[0,bay.w],[bay.w,w]]:close(b)?[[0,w-bay.d],[w-bay.d,w]]:undefined
}
// Upper walls step back behind the bay. Its own walls stay one storey high.
// The two walls at this corner are a quarter of a degree off square, so the
// split has to lie on the court wall itself.
const behind=(a:Pt):Pt=>{const t=bay.d/Math.hypot(a[0]-corner[0],a[1]-corner[1]);return [corner[0]+(a[0]-corner[0])*t,corner[1]+(a[1]-corner[1])*t]}
export type HallEdge=Edge&{low?:boolean,blank?:boolean}
export function hallEdges(l:Layout):HallEdge[]{
  return l.edges.flatMap((e):HallEdge[]=>{
    const cut=(a:Pt,b:Pt,low=false):HallEdge=>({...edgeFrame([a,b])[0],low})
    const close=(p:Pt,q:Pt)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.05
    if(close(e.b,corner)){const p=behind(e.a);return [cut(e.a,p),cut(p,e.b,true)]}
    if(close(e.a,corner))return [cut(hallPoint(bay.w,0),e.b)]
    // Both sides and the back of the recess are plain brick behind its panel.
    const [u,v]=toHall(e.x,e.z)
    return [u>side.from-.1&&u<side.to+.1&&v<-.5&&v>-2.1?{...e,blank:true}:e]
  })
}
export function hallRoof(p:Ring):Ring{
  return p.flatMap((q,i)=>{
    if(Math.hypot(q[0]-corner[0],q[1]-corner[1])>.05)return [q]
    const before=p.at(i-1)!,after=p[(i+1)%p.length],court=before[0]<after[0]?before:after
    const cut:Ring=[behind(court),hallPoint(bay.w,-bay.d),hallPoint(bay.w,0)]
    return court===before?cut:cut.reverse()
  })
}
export function doors(m:Batch,w:number,h:number,transom:number){
  const frame=0xe2e1dc,t=.06
  m.box(0,h+transom/2,-.01,w,transom,.09,0xd5d4ce,PLASTER)
  m.box(0,h+transom-.03,.02,w+.03,.07,.1,frame,STEEL)
  for(const s of [-1,1]){
    m.box(s*(w/2-t/2),(h+transom)/2,.02,t,h+transom,.11,frame,STEEL)
    const x=s*(w-2*t)/4,lw=(w-2*t)/2-.012
    for(const q of [-1,1])m.box(x+q*(lw/2-.045),h/2,.012,.09,h-.02,.05,frame,STEEL)
    for(const [y,b] of [[.1,.18],[.78,.13],[h-.07,.12]])m.box(x,y,.012,lw,b,.048,frame,STEEL)
    for(const [a,b] of [[.19,.715],[.845,h-.13]])m.face(x,(a+b)/2,.004,lw-.17,b-a,0x2f3a3f,GLASS)
    m.post(s*.1,.93,.075,.36,.013,0x9aa0a0,7,.013,STEEL)
    for(const y of [.96,1.26])m.box(s*.1,y,.05,.022,.022,.06,0x9aa0a0,STEEL)
  }
  m.box(0,.012,.05,w,.03,.16,0x8d918f,STEEL)
}
// The bay, its roof and the upper walls around it. These stand inside the plan
// of the rooms upstairs, so they go in their own mesh.
export function hallBay(m:Batch,l:Layout,near:boolean){
  const {b}=l,y=b.base,top=b.h
  m.frame(...((p)=>[p[0],y,p[1]] as const)(hallPoint(0,0)),front,()=>{
    const w=bay.w,d=bay.d,e=bay.eaves,f=bay.top,ground=Math.min(0,treads[0][1]-y)-.5
    // South face of the bay
    const dw=1.42,a=bay.door-dw/2,c=bay.door+dw/2
    m.face(a/2,(e+ground)/2,0,a,e-ground,brown,BRICK)
    m.face((c+w)/2,(e+ground)/2,0,w-c,e-ground,brown,BRICK)
    for(const s of [-1,1])m.face(bay.door+s*dw/2,e/2,-.06,.12,e,brown,BRICK,-s*Math.PI/2)
    m.face(bay.door,ground/2,0,dw,-ground,0xb7b3a8,STONE)
    if(near)m.frame(bay.door,-.07,-.1,0,()=>doors(m,dw,2.14,e-2.07))
    else m.face(bay.door,e/2,-.1,dw,e,0x8f9492,PLASTER)
    // Deep concrete fascia on both outer sides
    m.box(w/2,(e+f)/2,-.07,w+.1,f-e,.24,white,PLASTER)
    m.box(-.07+.02,(e+f)/2,-d/2,.24,f-e,d,white,PLASTER)
    // Ribbed metal roof, rising away from the door
    const lo=f-.16,hi=f+.34
    m.quad([.04,lo,-.1],[w,lo,-.1],[w,hi,-d],[.04,hi,-d],0xc9cec6,ROOF)
    if(near)for(let i=1;i<6;i++){const x=w*i/6;m.tube([x,lo+.02,-.14],[x,hi+.02,-d+.02],.018,.018,0xbcc2bb,5,STEEL)}
    m.tri([.04,lo,-.1],[.04,hi,-d],[.04,lo,-d],0xc4c5bd,STEEL)
    // Set back upper walls
    m.face(w,(top+lo)/2,-d/2,d,top-lo,brown,BRICK,-Math.PI/2)
    m.face(w/2,(top+lo)/2,-d,w,top-lo,brown,BRICK)
    m.box(w-.03,top-.3,-d/2,.16,.74,d,white,PLASTER)
    m.box(w/2,top-.3,-d+.03,w,.74,.16,white,PLASTER)
  })
}
// The brick panel and door that close the narrow recess further along.
export function hallSide(m:Batch,l:Layout,near:boolean){
  const {b}=l,w=side.to-side.from,tall=b.h-1.5
  m.frame(...((p)=>[p[0],b.base,p[1]] as const)(hallPoint(side.door,side.set)),front,()=>{
    const dw=1.45,h=2.2
    for(const s of [-1,1])m.face(s*(w+dw)/4,(h-.6)/2,0,(w-dw)/2,h+.6,brown,BRICK)
    m.face(0,(tall+h)/2,0,w,tall-h,brown,BRICK)
    m.box(0,tall+.17,-.07,w,.34,.3,white,PLASTER)
    m.horizontal(0,tall+.34,-.75,w,1.5,0x817f77,ROOF)
    m.face(0,-.3,.002,dw,.6,0xb7b3a8,STONE)
    for(const s of [-1,1])m.face(s*dw/2,h/2,-.05,.1,h,brown,BRICK,-s*Math.PI/2)
    if(near)m.frame(0,-.06,-.08,0,()=>doors(m,dw,2.17,.09))
    else m.face(0,h/2,-.08,dw,h,0x8f9492,PLASTER)
    m.box(0,h+.1,.12,dw+.16,.11,.5,0xe1dfd8,PLASTER)
  })
}
export function hallGround(site:CampusProps){
  const ground:Ground=site.plan.terrain,phy=site.physics
  const at=(u:number,v:number)=>ground.at(...hallPoint(u,v))
  site.add(...hallPoint(1,1),m=>{
    // Concrete landing, following the ground
    const n=6,{from,to,d}=landing,lift=.014,du=(to-from)/n,dv=d/n,tone=0xcfc6b2
    const p=(u:number,v:number,dy=lift)=>{const [x,z]=hallPoint(u,v);return [x,at(u,v)+dy,z] as [number,number,number]}
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const u=from+i*du,v=j*dv
      m.quad(p(u,v+dv),p(u+du,v+dv),p(u+du,v),p(u,v),tone,PLASTER,[u,v+dv,u+du,v])
    }
    for(let i=0;i<n;i++){
      const u=from+i*du,v=i*dv
      m.quad(p(u,d,-.12),p(u+du,d,-.12),p(u+du,d),p(u,d),tone,PLASTER)
      m.quad(p(from,v,-.12),p(from,v+dv,-.12),p(from,v+dv),p(from,v),tone,PLASTER)
    }
    // Wall with a level cast top that falls with the lawn beside the landing
    const k=8,a=wing.u-wing.w/2,b=wing.u+wing.w/2,cap=(v:number)=>at(a-.12,v)+.2-.07*v/wing.end
    const q=(u:number,v:number,y:number)=>{const [x,z]=hallPoint(u,v);return [x,y,z] as [number,number,number]}
    const col=0xb9b1a0,foot=(v:number)=>Math.min(at(b+.3,v),at(a-.12,v))-.3
    for(let i=0;i<k;i++){
      const v=wing.end*i/k,w=wing.end*(i+1)/k
      m.quad(q(b,w,foot(w)),q(b,v,foot(v)),q(b,v,cap(v)),q(b,w,cap(w)),col,PLASTER,[0,0,w-v,cap(v)-foot(v)])
      m.quad(q(a,v,foot(v)),q(a,w,foot(w)),q(a,w,cap(w)),q(a,v,cap(v)),col,PLASTER,[0,0,w-v,cap(v)-foot(v)])
      m.quad(q(a,w,cap(w)),q(b,w,cap(w)),q(b,v,cap(v)),q(a,v,cap(v)),0xc6bead,PLASTER,[0,w,wing.w,v])
    }
    const e=wing.end
    m.quad(q(a,e,foot(e)),q(b,e,foot(e)),q(b,e,cap(e)),q(a,e,cap(e)),col,PLASTER)
  })
  site.add(...hallPoint(side.door,.5),m=>{
    // Three rows of split slabs, with open joints staggered by row
    let v0:number=side.set
    for(const [i,[v1,y]] of treads.entries()){
      const n=i===0?2:i===1?3:2,w=side.to-side.from,bias=i===2?.16:0
      for(let j=0;j<n;j++){
        const a=side.from+w*(j?j/n+bias:0),b=side.from+w*(j<n-1?(j+1)/n+bias:1)
        const [x,z]=hallPoint((a+b)/2,(v0+v1)/2)
        m.box(x,y-.27,z,b-a-.018,.54,v1-v0-.012,[0xcbbf9f,0xd2c6a8,0xc4b998][(i+j)%3],PLASTER,front)
      }
      v0=v1
    }
  })
  const low=at(wing.u+.6,.3),[x,z]=hallPoint(wing.u,wing.end/2)
  phy.outdoor.box(x,z,wing.w,wing.end,front,low-.5,at(1.5,0)+.2-low+.5,false)
  // The brick panel across the recess is solid.
  phy.outdoor.line(hallPoint(side.from,side.set),hallPoint(side.to,side.set),.02,lower-.5,lower+8)
}
