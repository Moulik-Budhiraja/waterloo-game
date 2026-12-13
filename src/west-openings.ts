import {along,clamp,distSq,local,type Pt} from './geo.ts'
import type {Layout,Plan} from './layout.ts'
import type {Portal} from './links.ts'

// Door centres are points on the surveyed elevation. Project onto the
// nearest wall so later refinements to a corner keep the opening aligned.
function projected(l:Layout,p:Pt,width:number){
  let best=.91**2,index=-1
  for(const [i,e] of l.edges.entries()){
    const d=distSq(...p,e.a,e.b)
    if(d>best||e.length<width+.305||e.door||e.link)continue
    best=d;index=i
  }
  if(index<0)return
  const e=l.edges[index]
  const t=clamp(along(...p,e.a,e.b)*e.length,width/2+.15,e.length-width/2-.15)
  const [x,z]=local(...e.a,e.yaw,t,0)
  return {x,z,t,w:width,edge:index,yaw:e.yaw,official:!!l.b.entries?.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.6)}
}

export function entry(l:Layout,plan:Plan,p:Pt,width:number){
  const door=projected(l,p,width)
  if(!door)return
  l.doors.push(door)
  l.edges[door.edge].door=door
  plan.entries.add(door,door.x,door.z,7)
  return door
}

// A hillside building can meet grade on several floors. Keep these
// secondary doors out of the main-floor entrance list, while sharing the
// standard raised opening cut, doors, collision and visibility checks.
export function exteriorOpening(l:Layout,plan:Plan,p:Pt,width:number,level:number,y:number,label='EXIT'){
  const point=projected(l,p,width)
  if(!point)return
  const port:Portal={...point,owner:l,level,y,rise:y-l.b.base,label}
  l.edges[port.edge].link=port
  const list=l.outlets??=[]
  list.push(port)
  plan.entries.add(port,port.x,port.z,7)
  return port
}

export function threshold(l:Layout|undefined,x:number,z:number){
  if(!l?.outlets)return
  for(const port of l.outlets){
    const [u,v]=local(0,0,-port.yaw,x-port.x,z-port.z)
    if(Math.abs(u)<port.w*.5+.094&&v> -1.216&&v<1.216)return port
  }
}
