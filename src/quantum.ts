import {quantumClassrooms} from './quantum-classrooms.ts'
import {galleries,galleryPartition} from './quantum-gallery.ts'
import {seminar,curved} from './quantum-halls.ts'
import {qOuter,qStops} from './quantum-plan.ts'
import {quantumFloors,quantumSteps} from './quantum-stairs.ts'
import type {Room} from './room.ts'
import {half,pi,ink,silver} from './furniture.ts'
import {bounds,inRing} from './geo.ts'
import {partitions,perimeter,lightGrid} from './measured.ts'

export function quantum(r:Room){
  const n=r.level,m=r.m
  r.outer=qOuter(n)
  r.bounds=bounds(r.outer)
  quantumFloors(r)
  perimeter(r,n===0)
  partitions(r,{cladding:.445,
    trim:0x737271,
    skip:(x,z,w,d)=>n<5&&x< -16.447&&x> -17.211&&z> -28.182&&z< -22.15
      ||x>=32.215&&x<35.228&&Math.abs(z-17.42)<.224
      ||n===1&&z< -13.418&&z> -15.044&&x> -46.047&&x< -30.245
      ||n===0&&z< -13.475&&z> -15.062&&x< -36.291
      ||n===2&&x< -31.39||n===1&&x< -20.784&&z> -13.232&&z< -7.69
      ||n>2&&x>=13&&x<27.62&&z< -7.36&&z> -11.616,
    paint:(x,z,w,d)=>{
      galleryPartition(r,x,z,w,d)
      return x> -12&&x<5&&z> -6.191&&z< -5.512?0x676160:x>5&&z> -5.72&&z< -5.293?0x948f85:0xe2ded7
    },
    door:(x,z,v)=>{
      if(n===1&&x < -16.7&&z> -12.9&&z< -7.495)return 'omit'
      if(x> -17&&x< -9&&z> -23.46&&z< -15.9)return 'closed'
      if(x>27&&x<39&&z< -12.52&&z> -19.071&&n<3)return 'closed'
      if(n>2&&((z< -29.547||z< -10.944&&z> -16.112&&x<5.181)||x>9&&z> -6.201&&z<16.38||z>16.08&&x<31.265))return 'closed'
      return 'open'
    }
  })
  if(n<5)r.elevator(-16.812,-25.441,-half,true,[0,1,2,3,4],'IQC',.669)
  r.elevator(33.953,17.402,pi,false,qStops,'Nanotechnology',.941)
  quantumSteps(r)
  if(n<=1)seminar(r)
  if(n===1||n===2)curved(r,n===2)
  galleries(r)
  quantumClassrooms(r)
  lightGrid(r,4.171,3.599,2.204,(x,z)=>r.headroom(x,z)>r.h+.1||n<3&&z< -5.1&&z> -12.214)
}
