import {along,distSq,local,type Pt} from './geo.ts'
import type {Layout} from './layout.ts'
import {gates,type Portal} from './links.ts'
import {entranceLevel,stopHeight} from './levels.ts'

// Adjacent wings can meet at different numbered floors, at more than one
// landing per floor, and even below the outdoor path between them.
export type Joint=Portal&{peer:Layout,to:number}

// The point and walk height are shared in world space. The normal at yaw
// faces from a toward b. The reciprocal normal always points out of b.
export function joinFloors(a:Layout,n:number,b:Layout,m:number,p:Pt,yaw:number,w:number,y=a.b.base+stopHeight(a,n)+.025){
  const side=(l:Layout,level:number,peer:Layout,to:number,angle:number)=>{
    const [x,z]=p,edge=l.edges.findIndex(e=>Math.cos(e.yaw-angle)>.991&&distSq(x,z,e.a,e.b)<.009)
    const e=l.edges[edge],t=e?along(x,z,e.a,e.b)*e.length:0
    const joint:Joint={x,z,y,w,edge,t,yaw:angle,owner:l,level,peer,to,official:true,
      label:peer.b.ref||peer.b.name||'',rise:y-l.b.base-stopHeight(l,level)-.025}
    const list=l.joints??=[]
    list.push(joint)
    return joint
  }
  return [side(a,n,b,m,yaw),side(b,m,a,n,yaw+Math.PI)] as const
}

export function openings(l:Layout,level:number):Portal[]{
  const list=gates(l,level)
  if(level===entranceLevel(l))for(const e of l.doors){
    list.push({...e,owner:l,level,y:l.b.base+(e.rise||0)+.025,label:'EXIT'})
  }
  for(const j of l.joints||[])if(j.level===level)list.push(j)
  return list
}

export function enteringJoint(l:Layout,level:number,x:number,y:number,z:number){
  for(const j of l.joints||[]){
    if(j.level!==level||Math.abs(j.y-y)>.68)continue
    const [u,v]=local(0,0,-j.yaw,x-j.x,z-j.z)
    if(Math.abs(u)<j.w*.5+.035&&v>.0001&&v<.343)return j
  }
}
