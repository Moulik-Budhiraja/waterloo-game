// The brokerage published two overlapping views from the southwest
// parking lot. Use roof locations and heights from the laser survey and
// check the entrance in both cameras. The side bumpout and paving were
// left out of the overhead solve.
import {fitPose} from './survey/pose.mjs'
import {officePoint,roofLip,roofRear,officeWindow as w,glassLine,officeSill,houseCap,
  officeHouse,screenCut,screenZ,screenTop,awningX,awningEnd,awningY,awningZ,
  canopyEnd,canopyY,canopyZ} from '../src/west-office-plan.ts'

function mark(u,y,v,x,z){
  const [a,b]=officePoint(u,v)
  return [a,y,b,x,z]
}
const house=(j,x,y)=>mark(officeHouse[j][0],houseCap,officeHouse[j][1],x,y)
const screen=(j,x,y,h=screenTop)=>mark(screenCut(j),h,screenZ,x,y)
const awning=(i,x,y)=>mark(i?awningEnd:awningX,awningY,awningZ,x,y)
const corner=(x,y)=>mark(30.882,officeSill,glassLine,x,y)
export function officeAerial(){
  const points=[
    mark(-w,roofLip,0,532,709),mark(w,roofLip,0,1251,933),
    mark(-w,roofLip,roofRear,1073,607),mark(w,roofLip,roofRear,1768,730),
    house(0,1340,608),house(1,1481,629),
    screen(0,548,1012),screen(14,776,1130),awning(0,606,1163)
  ]
  const heldOut=[
    corner(1253,1358),house(2,1578,607),house(officeHouse.length-1,1437,588),
    screen(14,793,1299,-.275),awning(1,683,1203),
    mark(canopyEnd,canopyY,canopyZ,940,1234),mark(w,9.021,0,1251,1181)
  ]
  const camera=fitPose({width:2560,height:1917,points,heldOut})
  return {points,heldOut,camera}
}

export function officeFront(){
  // Downsample the 2560 x 1710 frame by two.
  const points=[
    mark(-w,roofLip,0,130,326),mark(w,roofLip,0,1097,148),
    screen(0,153,438),screen(14,543,396),screen(0,135,637,-.275),
    corner(1152,652),awning(0,256,507)
  ]
  const heldOut=[
    screen(14,537,660,-.275),awning(1,404,499),
    mark(w,18.883,0,1103,190),mark(w,13.988,0,1116,301),
    mark(w,9.021,0,1129,419),mark(21.75,9.021,0,894,433)
  ]
  const camera=fitPose({width:1280,height:855,points,heldOut})
  return {points,heldOut,camera}
}
