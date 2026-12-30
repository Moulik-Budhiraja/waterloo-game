import {cimLab} from './eng-cim-lab.ts'
import {half} from './furniture.ts'
import {type Ring} from './geo.ts'
import {glassPanels} from './eng-glazing.ts'
import {lightGrid,partitions,perimeter} from './measured.ts'
import {cim} from './eng-three-plan.ts'
import {cimStairs,stairAt,cimLink} from './eng-three-stairs.ts'
import {coreFlights} from './eng-stairs.ts'
import {cimGallery,nearStair,overGallery} from './eng-cim-gallery.ts'
import {PLASTER,TILE} from './mesh.ts'
import type {Room} from './room.ts'

const near=(x:number,y:number,d=.168)=>Math.abs(x-y)<d
function commonDoor(n:number,x:number,z:number){
  if(n===1)return near(x,42.77)&&near(z,59.54)||near(x,41.048,.839)&&near(z,83.34)||
    near(x,43.37)&&near(z,86.53)||near(x,53.71)&&near(z,86.54)
  if(near(x,43.344)&&near(z,60.855)||near(x,43.345)&&near(z,86.58))return true
  if(near(x,42.742)&&near(z,61.805)||near(x,46.387)&&near(z,61.812))return true
  if(near(x,42.74)&&near(z,85.57)||near(x,46.38)&&near(z,85.57))return true
  return n===2&&(near(x,23.22)&&near(z,82.059,.662)||near(x,34.331)&&near(z,81.933,.629))
}

export function integratedManufacturing(r:Room){
  const {m,level:n}=r,below:Ring[]=[],above:Ring[]=[]
  r.h=cim.stops[n]-cim.stops[n-1]-.275
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(stairAt(cimStairs,n,x,z)||x>32.468&&x<35.971&&z>83.379&&z<85.876)return true
    if(n>1&&nearStair(x,z))return true
    if(x>43.692&&x<44.376&&(z>86.608&&z<88.921||z>58.476&&z<60.824))return true
    if(n===1&&x>54.814&&z>86.094)return true
    if(n===1&&near(x,39.168,1.03)&&z>88.922)return true
    if(n===2&&x>54.24&&near(z,84.83,.665))return true
    if(n>1&&near(x,37.305,1.209)&&z<58.407)return true
    return false
  }
  coreFlights(r,cimStairs,below,above,true)
  if(n===1)r.divider(45.869,60.929,1.055,0,0xe3e4de)
  cimGallery(r,below,above)
  cimLink(r)
  const stair=(x:number,z:number)=>stairAt(cimStairs,n,x,z)||overGallery(n,x,z)
  r.headroom=(x,z,y=0)=>n===3&&overGallery(n,x,z)?7.227:stair(x,z)?Math.max(r.h,y+3.153):r.h
  r.floorVoids.push(...below)
  m.slab(n===1?cim.outline(2):r.outer,0,n===1?0xb0ac9f:0xbcbfb8,TILE,below)
  m.slab(r.outer,r.h,0xe7e6e0,PLASTER,above,true)
  partitions(r,{cladding:.437,skip,color:0xe3e4de,trim:0x414f54,wood:0x55747b,
    door:(x,z)=>skip(x,z,0,0)?'omit':commonDoor(n,x,z)?'open':n===1&&near(x,39.98)&&near(z,65.75,.524)?'glass':'closed'})
  glassPanels(r,{edge:.436,skip,frame:0x476172})
  r.elevator(35.511,84.778,half,false,[1,2,3],'CIM',.512,0,{x:-1.043,depth:n===2?.37:.17})
  cimLab(r)
  perimeter(r)
  lightGrid(r,4.282,4.041,1.14,stair)
}
