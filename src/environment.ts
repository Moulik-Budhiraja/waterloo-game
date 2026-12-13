import {inRing} from './geo.ts'
import {insideDistance} from './layout.ts'
import type {Room} from './room.ts'
import {courtyard,esCafe,evergreen} from './environment-commons.ts'
import {workAreas} from './study.ts'
import {atrium as minto,studio,roofGallery} from './environment-studio.ts'
import {envSection,environment,envPlate,terraceDoor} from './environment-plan.ts'
import {envCuts,envCourt,envAtrium,withinCore,environmentStairs} from './environment-stairs.ts'
import {environmentHall,theatreCut} from './environment-hall.ts'
import {partitions,perimeter,lightGrid} from './measured.ts'
import {classes} from './teaching.ts'
import {TILE,PANEL,CARPET,STONE,BRICK} from './mesh.ts'

export function environmentRoom(r:Room){
  const {m,level:n,l}=r
  if(!environment(l.b))return false
  const key=l.b.ref,modern=key==='EV3',one=key==='EV1',stops=envSection[key]
  const cuts=envCuts(key,n),up=envCuts(key,n+1)
  r.floorVoids=modern&&n===1?cuts.concat([theatreCut]):cuts
  r.holes=cuts
  if(modern&&n>2)r.holdInside=(x,z)=>inRing(x,z,r.outer)
  const atrium=(x:number,z:number)=>modern&&inRing(x,z,envAtrium)||one&&n>1&&inRing(x,z,envCourt)
  r.headroom=(x,z)=>modern&&n===3&&x< -15.07&&z>3&&z<16.1?65:atrium(x,z)?stops.at(-1)!-stops[n-1]-.203:withinCore(key,x,z)?r.h+3.55:r.h
  m.slab(r.outer,0,modern?n>2?0xb2af9e:0xaaa9a3:one?n===3?0x938678:0xd6ccba:0xd8d5c7,one&&n===3?CARPET:modern?TILE:STONE,r.floorVoids)
  m.slab(envPlate(key,n),r.h,0xe7e5dd,PANEL,up,true)
  perimeter(r)
  const close=(x:number,z:number)=>insideDistance(x,z,r.outer)<.284
  const omit=(x:number,z:number)=>close(x,z)||withinCore(key,x,z)||
    modern&&n===3&&x< -14.605&&z>3.18&&z<16.24||
    modern&&(x>13.518&&x<14.932&&z> -31.191&&z< -28.548||x> -14.886&&x< -12&&z> -29.543&&z< -27.735)||
    one&&x> -5.706&&x< -2.723&&z>.118&&z<2.695||
    modern&&(x> -3.45&&x<2.018&&z> -32.908&&z< -30.233||x> -9.164&&x<10.531&&z> -28.106&&z< -21.785)||
    one&&n>1&&x>4.3&&x<17.39&&z> -7.89&&z<3.348
  partitions(r,{cladding:.445,color:modern?0xe6e4db:0xe7e1d5,trim:modern?0x434849:one?0x624337:0x924838,
    wood:one?0x9f7652:0x8a522e,skip:omit,door:(x,z)=>omit(x,z)?'omit':'open',
    paint:(x,z)=>modern&&z> -30.538&&z< -28.029&&n>1?0xd4c623:one&&n===2&&z> -9.294&&z<4.84&&x> -3.2&&x<17.247?0xb08265:0xe5e2d8})
  environmentStairs(r,key)
  classes(r,{green:false,top:0xddc89f,carpet:0x676762,accent:modern?0x4f5f44:0x514541})
  if(one&&n>1)courtyard(r)
  if(one&&n===1)esCafe(r)
  if(modern){
    minto(r)
    if(n===1)evergreen(r)
    if(n===1)environmentHall(r)
    if(n===2)studio(r)
    if(n===3){
      const {x,z,w}=terraceDoor
      r.wall([x,3.401],[x,z-w/2],.072)
      r.wall([x,z+w/2],[x,16.041],.072)
      roofGallery(r)
    }
  }
  workAreas(r,(id,x,z)=>one&&['262','250','271','147','144','146','270','248','136','244','252','260','366','372','367','138','138A','107B'].includes(id)||
    modern&&(n<3||id==='3229'||id==='4937'||n===3&&x> -9.67&&x<15.4&&z> -8&&z<8.466)||
    key==='EV2'&&(id==='103'||id==='1019'||id==='1034'||id==='1036'))
  lightGrid(r,modern?2.94:3.029,3.174,1.275,(x,z)=>withinCore(key,x,z)||modern&&n===3&&x< -15.06&&z>2||n<stops.length-1&&atrium(x,z)||modern&&n===1&&x>4&&z< -30.693)
  return true
}
