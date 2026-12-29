import {half,pi} from './furniture.ts'
import {partitions,perimeter,lightGrid} from './measured.ts'
import {glassPanels} from './eng-glazing.ts'
import type {Room} from './room.ts'
import {mainTheatre,stcHalls} from './stc-halls.ts'
import {inRing} from './geo.ts'
import {rearFloor} from './stc-returns.ts'
import {lowerGap,lowerVoid,stcSlabs,stcStairAt} from './stc-stairs.ts'
import {stcLanding} from './stc-plan.ts'
import {elements} from './stc-elements.ts'
import {lowerFoyer,lowerGallery} from './stc-foyer.ts'
import {workAreas} from './study.ts'

export function stcRoom(r:Room){
  const {level:n,h}=r
  stcSlabs(r)
  if(n===0)r.holes.push(lowerGap)
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(stcStairAt(n,x,z))return true
    if(n===-1&&x>=-155.421&&x< -151.86&&z>=136.631&&z<138.024)return true
    if(n===-1&&x>=-160.27&&x< -156.35&&z>=153.976&&z<156.19)return true
    if(n===0&&inRing(x,z,lowerVoid))return true
    if(n===0&&x>=-206.519&&x< -191&&z>113.595&&z<114.41)return true
    if(n<1&&x> -159.937&&x< -151.371&&z>118.405&&z<120.416)return true
    if(x> -162.92&&x< -160.077&&z>116.466&&z<120.57)return true
    if(n<1&&x< -205.2&&x> -213.806&&z>=116.561&&z<=121.45&&w+d<3.497)return true
    if(n===0&&x< -205.401&&x>=-209.941&&z>113.837&&z<122.63)return true
    if(n===0&&x< -205.381&&x> -208.713&&z>110.82&&z<114.03)return true
    if(n<=2&&x> -161.58&&x< -159.47&&z>116.61&&z<120.249)return true
    if(n===1&&x> -156.61&&x< -153.294&&z>161.137&&z<163.77)return true
    if(n===1||n===2){
      if(x< -166.98&&x> -192.799&&z>=120.271&&z<=141.626&&mainTheatre(x,z)){
        if(n===2||x< -177.387)return true
      }
      if(x> -153.37&&x< -150.292&&z>134.075&&z<155.223)return true
    }
    return false
  }
  const at=(x:number,z:number)=>n===-1?rearFloor(x,z)??0:stcLanding(x,z,n)
  const low=(x:number,z:number)=>n<1&&x< -148&&z>120.31
  const top=(x:number,z:number)=>n===-1?low(x,z)?6.237:h:n===1&&x> -177.38&&mainTheatre(x,z)?
    Math.min(h,2.244+(x+177.4)*.258):h
  partitions(r,{cladding:.463,skip,top,sill:at,color:0xebe7de,trim:0x636562,wood:0xb48955,
    paint:(x,z)=>n===2&&mainTheatre(x,z)?0x486780:0xe6e4db,
    door:(x,z)=>skip(x,z,0,0)?'omit':'open'})
  glassPanels(r,{edge:.521,skip})
  perimeter(r,n<1)
  stcHalls(r)
  if(n===-1){elements(r);lowerFoyer(r)}
  if(n===0)lowerGallery(r)
  if(n<=1)r.elevator(-161.537,116.643,pi,false,[-1,0,1,2,3,4,5],'STC north',n===-1?.534:1.097,0,n===0?{depth:.28}:undefined)
  else r.elevator(-161.537,120.493,0,false,[-1,0,1,2,3,4,5],'STC north',.536,0,n===2?{depth:.28}:undefined)
  // The south car opens onto the lower foyer to the west and the east
  // corridor upstairs. Its north wall backs onto the basement steps.
  if(n<3&&n!==0)r.elevator(n<0?-159.946:-156.289,158.038,n<0?-half:half,false,[-1,1,2],'STC south',1.013,0,
    n<0?{x:-1.043}:{depth:.28})
  workAreas(r,(id,x,z)=>n<=0||n<3&&mainTheatre(x,z))
  lightGrid(r,4.836,3.144,1.965,(x,z)=>stcStairAt(n,x,z)||n<1&&z>116.48||n===0||
    n<=2&&mainTheatre(x,z)||n===1&&(z<116.44||x> -153.484&&z<155.141))
  return true
}
