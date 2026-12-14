import {type Pt,type Ring} from './geo.ts'
import {Batch,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {east,expansionAngle,inEast} from './union-plan.ts'
import {officeBlend,officeStart,officeEnd} from './life-centre-plan.ts'
import {deskAxis,deskFoot,deskEnd,deskRail,deskRight,deskRamp,deskLeft,lifeRise,foyerDrops,galleryDrop,lobbyEdge} from './life-rises.ts'

// Split each slab at the landings and the sides of the two circulation
// lanes. Retain the original triangulation around shafts and atrium voids.
export function splitPlate(p:Ring,axis:number,value:number):Ring[]{
  const at=(q:Pt)=>axis<2?q[axis]:axis===4?east(...q)[0]:deskAxis(...q)[axis-2]
  if(!p.some(q=>at(q)<value-1e-6)||!p.some(q=>at(q)>value+1e-6))return [p]
  const low:Ring=[],high:Ring=[]
  let a=p.at(-1)!
  for(const b of p){
    const x=at(a)-value,y=at(b)-value
    if(x*y< -1e-12){
      const t=x/(x-y),q:Pt=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
      low.push(q);high.push(q)
    }
    if(y<=0)low.push(b)
    if(y>=0)high.push(b)
    a=b
  }
  return [low,high]
}
export function lifePlate(m:Batch,p:Ring,y:number,c:number,k:number,holes:Ring[],level:number,down=false){
  if(level<1||level>3){
    m.slab(p,y,c,k,holes,down)
    return
  }
  const plate=new Batch()
  plate.slab(p,0,c,k,holes,down)
  const drops=level===1?foyerDrops:[galleryDrop]
  const across=[-29.662,-27.34,-24.98,-22.62,-20.419,-11,lobbyEdge,...drops.map(q=>q.rail)]
  const along=[-9.764,-8,-7.793,4.078,13.625,...(level===1?[.891,5.346]:[20.421,27.116]),...drops.flatMap(q=>[q.head,q.start,q.end,q.toe])]
  const points:Ring=[]
  for(let i=0;i<plate.positions.length;i+=3)points.push(inEast(plate.positions[i],plate.positions[i+2]))
  const [x,z]=east(0,0)
  m.frame(x,y,z,expansionAngle,()=>{
    const normal:V=down?[0,-1,0]:[0,1,0]
    for(let j=0;j<plate.indices.length;j+=3){
      const face=plate.indices.slice(j,j+3).map(i=>points[i])
      let parts=[face]
      if(!face.every(t=>t[1]>27.116)&&!face.every(t=>t[0]< -30&&t[1]> -8)){
        for(const x of across)parts=parts.flatMap(p=>splitPlate(p,0,x))
        for(const z of along)parts=parts.flatMap(p=>splitPlate(p,1,z))
        if(level===1){
          parts=parts.flatMap(p=>{
            if(p.every(q=>q[1]>=-8-1e-6)||p.every(q=>q[0]>=-11-1e-6))return [p]
            let sections=[p]
            for(const l of [deskLeft,deskRail,deskRight,4.491])sections=sections.flatMap(a=>splitPlate(a,2,l))
            for(const t of [0,deskFoot,deskEnd,2.191,4.022,5.132,deskRamp])sections=sections.flatMap(a=>splitPlate(a,3,t))
            return sections
          })
        }
      }
      const lid=level===3&&down
      if((level===2||lid)&&face.some(q=>east(...q)[0]<officeStart)){
        for(const x of [officeStart,officeEnd])parts=parts.flatMap(p=>splitPlate(p,4,x))
      }
      for(const p of parts){
        const section=p.reduce((s,q)=>s+q[0],0)/p.length
        const lane=level===1?deskAxis(section,p.reduce((s,q)=>s+q[1],0)/p.length)[0]:undefined
        const start=m.kinds.length
        for(const [u,v] of p){
          const h=lifeRise(u,v,level,section,lane)
          m.add([u,h-(lid?officeBlend(east(u,v)[0])*2.298:0),v],normal,c,k,u,v)
        }
        for(let j=2;j<p.length;j++)m.indices.push(start,start+j-1,start+j)
      }
    }
  })
}

// Shift the model and the world heights used by seating, occupants and
// collision together. Instanced furniture stores its own room-local poses.
export function onLanding(r:Room,dy:number,draw:()=>void){
  if(!dy){draw();return}
  const y=r.y,items=new Map([...r.items.entries].map(([n,a])=>[n,a.length]))
  r.y+=dy
  r.m.frame(0,dy,0,0,()=>r.glass.frame(0,dy,0,0,draw))
  r.y=y
  for(const [n,a] of r.items.entries){
    for(let i=items.get(n)??0;i<a.length;i++)a[i].elements[13]+=dy
  }
}
