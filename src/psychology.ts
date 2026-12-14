import {distSq,inRing,local,segments,type Ring} from './geo.ts'
import {half} from './furniture.ts'
import {CARPET,PANEL,STONE,TILE,FORMWORK,PLASTER} from './mesh.ts'
import {lightGrid,partitions,perimeter} from './measured.ts'
import {pasCuts,pasStairs,soar,inCore,star} from './psychology-stairs.ts'
import {courtLevel,terraceFittings} from './psychology-court.ts'
import {pasCourt,pasCourtDoors,pasWell,pasY} from './psychology-plan.ts'
import {lecturePlates,lowered,starCut,sill,pasFloor} from './psychology-section.ts'
import {pasTeaching} from './psychology-teaching.ts'
import {openings} from './joints.ts'
import type {Room} from './room.ts'

const rim=(p:Ring,x:number,z:number,d:number)=>{
  for(const [a,b] of segments(p,true))if(distSq(x,z,a,b)<d*d)return true
  return false
}

function floor(r:Room){
  const {m,level:n}=r
  r.h=pasY(n+1)-pasY(n)-.188
  const holes=n===1?[]:pasCuts(n-1)
  const upper=n===4?[]:pasCuts(n)
  r.holes=n===2?[...holes.slice(0,-2),starCut,holes.at(-1)!]:holes.slice()
  if(n===4){holes.push(pasWell);r.holes.push(pasWell)}
  if(n===3)holes.push(pasCourt)
  if(n===3||n===4)upper.push(n===4?pasWell:pasCourt)
  r.floorVoids=holes
  m.slab(r.outer,0,n<3?0xb3a997:0x90877c,n<3?TILE:CARPET,holes)
  m.slab(r.outer,r.h,n<3?0xe0ddd4:0xebe4d8,PANEL,upper,true)
  for(const hole of upper)for(const [a,b,w,t] of segments(hole,true)){
    m.box((a[0]+b[0])/2,r.h+.088,(a[1]+b[1])/2,w+.065,.183,.102,0xb0a79a,STONE,t)
  }
  if(n<=2)lecturePlates(r)
  if(n===3){
    terraceFittings(r)
    // Short wall pieces surround the level changes. Sills on the
    // courtyard edge belong to the exterior glazing, not to the office.
  }
  if(n===4)for(const [a,b] of segments(pasWell,true))r.wall(a,b,.104)
  perimeter(r)
  r.headroom=(x,z,y=0)=>{
    if(n===3&&inRing(x,z,pasCourt))return 19.86
    if(n===1&&lowered(x,z,0)&&!soar(x,z,n))return r.h+sill
    if(soar(x,z,n))return r.h+3.863
    return Math.max(r.h,y+2.732)
  }
}

function lining(r:Room){
  const n=r.level
  const gates=openings(r.l,n).map(d=>({p:r.toRoom([d.x,d.z]),a:d.yaw-r.yaw,w:d.w}))
  const clipped=(x:number,z:number,w=.14,d=.14)=>{
    if(n===3&&(inRing(x,z,pasCourt)||rim(pasCourt,x,z,.167)))return true
    if(n===4&&(inRing(x,z,pasWell)||rim(pasWell,x,z,.105)))return true
    if(inCore(x,z,n,.101))return true
    if(x>=40.317&&x<=43.374&&z>=-17.197&&z<=-14.755)return true
    for(const g of gates){
      const [u,v]=local(0,0,-g.a,x-g.p[0],z-g.p[1])
      if(Math.abs(u)<g.w/2+.038&&Math.abs(v)<.35&&Math.min(w,d)<.74)return true
    }
    return n===3&&pasCourtDoors.some(([u,v])=>Math.hypot(x-u,z-v)<.663)
  }
  const cast=(x:number,z:number)=>n<=2&&(lowered(x,z,.945)||Math.hypot(x-star[0],z-star[1])<14.463)
  partitions(r,{cladding:.316,color:0xeee6d5,wood:0x925535,trim:0x5e5142,
    finish:(x,z)=>cast(x,z)?FORMWORK:PLASTER,
    paint:(x,z,w,d)=>cast(x,z)?0xbeb3a2:n===1&&z>8&&z<14&&x>38||n===2&&x< -10?0xdecbb4:
      Math.min(w,d)>.18?0xb4aa9a:0xece6dd,
    door:(x,z)=>{
      if(clipped(x,z))return 'omit'
      if(n===1&&(Math.abs(x+8.38)<.33||Math.abs(x+6.41)<.26)&&Math.abs(z-14.34)<1.31)return 'omit'
      return 'open'
    },
    sill:n===2?(x,z)=>pasFloor(x,z)??(lowered(x,z)?sill:0):undefined,
    top:n===1?(x,z)=>r.h+(lowered(x,z,.5)?sill:0):undefined,
    skip:clipped
  })
  r.elevator(40.459,-16.045,-half,false,[1,2,3,4],'PAS',.682)
  r.zone('Elevator lobby',39.081,-16.313,2.25,4.37)
  pasStairs(r)
  lightGrid(r,3.182,3.123,1.299,(x,z)=>inCore(x,z,n,.312)||n<3&&lowered(x,z,.67)||n===3&&courtLevel(x,z)!==undefined||
    n===2&&Math.hypot(x-star[0],z-star[1])<3.647)
}

export function psychology(r:Room){
  floor(r)
  lining(r)
  pasTeaching(r)
}
