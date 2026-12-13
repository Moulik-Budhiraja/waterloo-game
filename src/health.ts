import {auditorium,sunLife} from './health-theatres.ts'
import {atrium,expansionLift,galleryDesks} from './health-atrium.ts'
import {healthCafe} from './health-cafe.ts'
import {expansionRooms} from './health-expansion.ts'
import {hallmanNorth,hallmanSouth} from './health-hallman.ts'
import {matthews} from './health-matthews.ts'
import {bounds} from './geo.ts'
import {half} from './furniture.ts'
import {lightGrid} from './measured.ts'
import {healthHeight,healthOrigin,healthOutline,healthYaw,hallmanYaw,office,officeYaw} from './health-plan.ts'
import {floors,foyerStair,gradeChanges,healthWalls,stairs} from './health-structure.ts'
import type {Room} from './room.ts'

export function health(r:Room){
  const {level:n,l}=r,ref=l.b.ref
  // All three room grids meet at the same survey origin. Keep the layout's
  // centre for streaming, and rebase its approach corridors for furnishing.
  const datum=r.toRoom(healthOrigin)
  for(const p of [...r.entrances,...r.corridors]){p[0]-=datum[0];p[1]-=datum[1]}
  r.origin=healthOrigin;r.yaw=healthYaw
  r.outer=healthOutline(ref,n)
  r.bounds=bounds(r.outer)
  r.holes=[]
  r.h=healthHeight(ref,n+1)-healthHeight(ref,n)-.265
  floors(r)
  healthWalls(r)
  stairs(r)
  gradeChanges(r)
  galleryDesks(r)
  if(ref==='HLTH'){
    expansionLift(r)
    healthCafe(r)
    atrium(r)
    foyerStair(r)
    auditorium(r)
    expansionRooms(r)
  }else if(ref==='BMH'){
    r.elevator(...office(104.116,-47.372),officeYaw-half,false,[1,2,3],'Matthews',.713)
    if(n<3)r.elevator(66.4,51.964,hallmanYaw,false,[1,2],'Hallman',.845)
    if(n===1)sunLife(r)
    matthews(r)
    hallmanNorth(r)
  }else hallmanSouth(r)
  lightGrid(r,4.376,3.525,2.062,(x,z)=>r.headroom(x,z)!==r.h)
}
