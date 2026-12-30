import {layoutCode} from './things/campus-building-registry/presentation.ts'
import {mathBridge,mathWorld,mcLevel} from './math-plan.ts'
import {linkGrade} from './pac-link.ts'
import {scienceSection} from './science-plan.ts'
import {qWorld,qBridge} from './quantum-plan.ts'
import {engineeringMapped,engWorld,e6Gate,engineeringBridge} from './eng-plan.ts'
import {sixMapped,sixPortal,sixWorld} from './eng-six-plan.ts'
import {e3Gate,overpass} from './eng-three-plan.ts'
import {along,clamp,lerp,local,distSq,segments,type Pt,type Ring} from './geo.ts'
import {stopHeight,storeys} from './levels.ts'
import type {Line} from './data.ts'
import type {Plan,Layout,Edge,Entrance} from './layout.ts'

// A passage has two independent doorways on the upper levels. Under it the
// path, roadway or railway is still part of the outdoor map.
export type Portal=Entrance&{owner:Layout,level:number,y:number,label:string,caption?:string}
export type Passage={line:Line,ends:[Portal,Portal],points:Ring,width:number,metres:number[],length:number}
export function linkBuildings(plan:Plan,name:string,start:string,f1:number,finish:string,f2:number,width=3.74) {
  const line=plan.data.streets.find(s=>s.sky&&s.name===name)
  if(!line)return
  const trace=name==='E6 Bridge'?engineeringBridge:line.p
  function gate(ref:string,level:number,p:Pt,next:string):Portal|undefined{
    const l=plan.layouts.find(t=>t.b.ref===ref)
    if(!l?.b.visit||!storeys(l).includes(level))return
    if(ref==='MC'&&l.b.base<1&&(next==='SLC'||next==='QNC')){
      const [u,v]=mathBridge[next]
      const [x,z]=mathWorld(u,v)
      const edge=l.edges.findIndex(e=>distSq(...mathWorld(u,next==='QNC'?25.298:v),e.a,e.b)<.001),e=l.edges[edge]
      return {owner:l,w:next==='SLC'?1.882:2.303,t:along(x,z,e.a,e.b)*e.length,x,z,y:mcLevel(3),level,yaw:e.yaw,edge,official:true,label:next}
    }
    if(ref==='E3'&&next==='E5'&&level===4){
      // The stair enclosure stands on the lower roof, several metres
      // inside the building line. Keep its doorway on the stair landing.
      const [x,z]=local(...l.origin,l.yaw,...e3Gate)
      const edge=l.edges.findIndex(e=>distSq(...local(...l.origin,l.yaw,111,103.924),e.a,e.b)<.004)
      const e=l.edges[edge]
      return {owner:l,w:1.818,t:e.length/2,x,z,y:overpass+.025,level,yaw:l.yaw+Math.PI,edge,official:true,label:next}
    }
    if(ref==='B2'&&next==='QNC'&&scienceSection(l.b)){
      const [x,z]=local(...l.origin,l.yaw,-156.536,87.934)
      const edge=l.edges.findIndex(e=>distSq(x,z,e.a,e.b)<.001)
      const e=l.edges[edge]
      return {owner:l,w:1.683,t:along(x,z,e.a,e.b)*e.length,x,z,y:l.b.base+.025+stopHeight(l,level),level,yaw:e.yaw,edge,official:true,label:next}
    }
    if(ref==='C2'&&next==='DC'&&scienceSection(l.b)){
      // The high walkway lands above a recessed loading bay. The adjacent
      // ground-level corner would put half its width outside the hallway.
      const [x,z]=local(...l.origin,l.yaw,-39.614,-14.249)
      const edge=l.edges.findIndex(e=>distSq(x,z,e.a,e.b)<.181)
      const e=l.edges[edge]
      return {owner:l,w:2.138,t:along(x,z,e.a,e.b)*e.length,x,z,y:l.b.base+.025+stopHeight(l,level),level,yaw:l.yaw+Math.PI/2,edge,official:true,label:next}
    }
    if(next==='PSE'&&sixMapped(l)){
      const edge=3,e=l.edges[edge],[x,z]=sixWorld(...sixPortal)
      return {owner:l,w:2.082,t:along(x,z,e.a,e.b)*e.length,x,z,y:l.b.base+.025+stopHeight(l,level),level,yaw:e.yaw,edge,official:true,label:'E7'}
    }
    if(ref==='PSE'&&next==='E6'&&engineeringMapped(l)){
      const [x,z]=engWorld(...e6Gate)
      const [u,v]=engWorld(e6Gate[0],-2.961)
      const edge=l.edges.findIndex(t=>distSq(u,v,t.a,t.b)<.001)
      if(edge<0)throw Error('E6 bridge has no matching vestibule at E7')
      const e=l.edges[edge]
      return {owner:l,w:1.942,t:along(x,z,e.a,e.b)*e.length,x,z,y:l.b.base+.025+stopHeight(l,level),level,yaw:e.yaw,edge,official:true,label:next}
    }
    // Portal estimates frequently fall on the end of the adjoining wall.
    // A transverse section must face the deck, or its side rails converge.
    const other=ref===start?trace[1]:trace[trace.length-2]
    const dir=Math.atan2(other[0]-p[0],other[1]-p[1])
    const candidates=l.edges.filter(e=>e.length>2.204&&!e.common&&Math.cos(e.yaw-dir)>.567)
    const score=(e:Edge)=>distSq(...p,e.a,e.b)
    const e=candidates.sort((a,b)=>score(a)-score(b))[0]
    if(!e||score(e)>11)return
    const w=Math.min(width-.46,ref==='PAS'?1.838:2.497,e.length-.383)
    const pad=Math.min(e.length*.5,Math.max(w/2+.101,width/2))
    const t=clamp(along(...p,e.a,e.b)*e.length,pad,e.length-pad)
    const [x,z]=ref==='QNC'&&next==='MC'?qWorld(...qBridge):local(...e.a,e.yaw,t,0)
    return {owner:l,w,t,x,z,y:l.b.base+.025+stopHeight(l,level),level,yaw:e.yaw,edge:l.edges.indexOf(e),official:true,label:next==='PSE'?'E7':next}
  }
  const a=gate(start,f1,trace[0],finish),b=gate(finish,f2,trace[trace.length-1],start)
  if(!a||!b)return
  const points:Ring=[[a.x,a.z],...trace.slice(1,-1),[b.x,b.z]]
  const metres=[0]
  let length=0
  for(const [,,d] of segments(points))metres.push(length+=d)
  const path:Passage={line,ends:[a,b],points,width,metres,length}
  for(const port of path.ends){
    // Keep original connection keys for callers that identify a passage.
    port.caption=layoutCode(port.label)
    const e=port.owner.edges[port.edge]
    if(!e.link)e.link=port
    else if(e.link.level<port.level)e.upperLink=port
    else throw new Error('Conflicting skyway portals for '+port.owner.b.ref)
  }
  plan.paths.push(path)
}
export function deckY(link:Passage,d:number){
  if(link.line.name==='PAC to SLC')return linkGrade(link,d)
  return lerp(link.ends[0].y,link.ends[1].y,clamp(d/link.length,0,1))
}
export function deckProgress(link:Passage,x:number,z:number){
  let best=Infinity,at=0
  for(let i=1;i<link.points.length;i++){
    const a=link.points[i-1],b=link.points[i]
    const d=distSq(x,z,a,b)
    if(d>=best)continue
    best=d
    at=lerp(link.metres[i-1],link.metres[i],along(x,z,a,b))
  }
  return {d:Math.sqrt(best),at,y:deckY(link,at)}
}
export function gates(l:Layout,level:number){
  return l.edges.flatMap(e=>e.link?.level===level?[e.link]:e.upperLink?.level===level?[e.upperLink]:[])
}
export function portalDepth(port:Portal,x:number,z:number){
  return local(0,0,-port.yaw,x-port.x,z-port.z)
}
