// Oblique overview on Luther Village's campus guide, 2500 x 1407.
// Roof ridges observed from above constrain the relative height of the
// three wings. Keep the clock pediment, chapel cornice, pavement and
// both far ends out of the camera fit.
import {fitPose} from './survey/pose.mjs'
import {gazebo} from '../src/west-luther-court.ts'
import {vPoint,northPoint as N,
  atriumOutline as A,atriumEave,atriumFloor,atriumTop,
  sunOutline as B,sunEave,hallOutline,rotunda,commonsRoof} from '../src/west-luther-plan.ts'

const mark=(p,y,u,v)=>{
  const [x,z]=vPoint(...p)
  return [x,y,z,u,v]
}
export function villageSurvey(){
  const points=[
    mark(A[1],atriumEave,748,600),mark(A[2],atriumEave,785,635),
    mark(A[7],atriumEave,1122,607),mark(A[21],atriumEave,1076,785),
    mark(A[22],atriumEave,1234,834),mark(rotunda,12.513,1661,633),
    mark(B[0],sunEave,1549,578),
    mark(N(-17.93,-50.663),atriumTop,1156,557),
    mark(A[2],atriumFloor,791,750)
  ]
  const heldOut=[
    mark(A[22],atriumFloor,1234,986),mark([-28.683,-11.533],16.929,1193,620),
    mark(A[23],atriumEave,1640,703),mark(rotunda,9.449,1662,664),
    mark(B[12],sunEave,2116,699),mark(B[24],sunEave,1642,558),
    mark(hallOutline[3],commonsRoof,1746,822),
    mark(gazebo,1.882,834.5,771.5),mark([-74.42,3.39],-2,904.5,886.5)
  ]
  const camera=fitPose({width:2500,height:1407,points,heldOut})
  return {points,heldOut,camera}
}
