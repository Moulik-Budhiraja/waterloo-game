import type {Room} from '../../room.ts'
import type {ActionPoint} from '../../actions.ts'
import type {Barrier} from '../../physics.ts'
import type {Batch} from '../../mesh.ts'
import {local,type Pt} from '../../geo.ts'
export type Kind='sink'|'toilet'|'shower'|'tv'|'cooler'|'fridge'|'cupboard'|'drawer'|'switch'|'stove'
export type State={fraction:number,closing:boolean,on:boolean,power:boolean,channel:number,revision:number,refill?:number,soiled?:boolean,drain?:boolean,dirt?:number}
export const initial=():State=>({fraction:0,closing:false,on:false,power:true,channel:0,revision:1})
export type Station={room:Room,key:string,kind:Kind,x:number,y:number,z:number,a:number,width:number,side:number,height:number,
  state:State,point?:ActionPoint,channel?:(n:number)=>void,paint?:(s:State,t:number,food?:string)=>void,
  allowed?:(actor:string,verb:string)=>boolean,dishes?:boolean,bowl?:import('three').Group,blocked?:(fraction:number)=>boolean,wall?:Barrier,stop?:number,disposed?:boolean}
export const stations=new WeakMap<Room,Station[]>()
export const televisions=new WeakMap<ActionPoint,Station>()
export function station(room:Room,kind:Kind,[x,z]:Pt,a:number,height:number,width=.494,side=1){
  const key=[room.l.b.id,room.level,kind,x,z,height].join('/')
  const s:Station={room,kind,key,x,z,y:room.y,a,height,width,side,state:initial()}
  if(!stations.has(room))stations.set(room,[])
  stations.get(room)!.push(s)
  return s
}
export function point(s:Station,u:number,y:number,v:number){
  const [x,z]=local(s.x,s.z,s.a,u,v)
  return {x,y:s.y+y,z}
}
export function travel(kind:Kind,f:number,depth=.4){
  if(!(depth>0))throw Error('Empty cavity')
  return kind==='drawer'?depth*.75*f:Math.PI*.5*f
}
export function grip(s:Station,f=s.state.fraction){
  if(s.kind==='sink')return point(s,.14,s.bowl?1.105:1.124,s.bowl?.066:.281)
  if(s.kind==='shower')return point(s,.15,1.27,.074)
  if(s.kind==='toilet')return point(s,.265,1.035,.393)
  if(s.kind==='tv')return point(s,0,.799,.015)
  if(s.kind==='switch')return point(s,0,1.27,.036)
  if(s.kind==='stove')return point(s,.15,.84,.057)
  const kit=!!s.bowl
  const inset=kit?.084:s.kind==='cooler'?.088:.066
  const reach=kit?.0785:.08
  const hinge=-s.side*s.width/2,span=s.side*(s.width-inset)
  const angle=s.kind==='drawer'?0:travel(s.kind,f)
  // A fully swung legacy leaf presents its inner face to the aisle.
  // Release the pull around the free edge and push that face on return.
  const offset=kit?-reach:reach
  return point(s,hinge+span*Math.cos(angle)+s.side*offset*Math.sin(angle),s.height,
    Math.abs(span)*Math.sin(angle)+reach*Math.cos(angle)+(s.kind==='drawer'?travel(s.kind,f):0))
}
// Transform just the contiguous vertices emitted by this helper. The original
// UVs, material, room draw and glazing pass stay intact.
export function moving(r:Room,b:Batch,draw:()=>void){
  const start=b.kinds.length
  draw()
  const pos=b.positions.slice(3*start),norm=b.normals.slice(3*start),glass=b===r.glass
  return (pivot:Pt,a:number)=>{
    const geom=glass?r.glazing:r.body
    if(!geom)return
    const p=geom.getAttribute('position'),n=geom.getAttribute('normal'),c=Math.cos(a),s=Math.sin(a)
    for(let i=0;i<pos.length;i+=3){
      const j=start+i/3,x=pos[i]-pivot[0],z=pos[i+2]-pivot[1]
      p.setXYZ(j,pivot[0]+c*x+s*z,pos[i+1],pivot[1]-s*x+c*z)
      n.setXYZ(j,c*norm[i]+s*norm[i+2],norm[i+1],c*norm[i+2]-s*norm[i])
    }
    p.needsUpdate=n.needsUpdate=true
  }
}
export function front(r:Room,kind:'cupboard'|'cooler',x:number,z:number,a:number,w:number,side:number,h:number,
  ...parts:ReturnType<typeof moving>[]){
  const s=station(r,kind,r.world(x,z),r.yaw+a,h,w,side)
  const pivot=local(x,z,a,-side*w/2,0)
  s.paint=state=>{for(const move of parts)move(pivot,-side*state.fraction*Math.PI/2)}
}
