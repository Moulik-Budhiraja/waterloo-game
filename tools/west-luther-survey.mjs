// Oblique overview on Luther Village's campus guide, 2500 x 1407.
// Roof ridges observed from above constrain the relative height of the
// three wings. Keep the clock pediment, chapel cornice, pavement and
// both far ends out of the camera fit.
import {fitPose} from './survey/pose.mjs'
import {villaRows} from '../src/west-villa-plan.ts'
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

// Arbor Lane, looking north from the stalls by the allotments. Use the
// garage ridge and feet of the near bay plus the sequence of receding
// gables on both sides. Check the oblique bay window, the other garage
// sills and the vent caps separately.
export function arborSurvey(){
  const row=id=>villaRows.get(id)[0]
  const right=row(156064994),left=row(156065032)
  const slot=(t,i)=>{
    const b=t.bays[i]
    const p=(offset,z,y,u,v)=>{
      const [x,w]=t.point(b.x+offset,z)
      return [x,y,w,u,v]
    }
    return {
      peak:(u,v)=>p(0,-b.depth-.351,b.peak,u,v),
      sill:(side,u,v)=>p(side*b.w,-b.depth,t.base,u,v),
      hood:(u,v)=>p(0,-b.depth-.162,b.peak+.849,u,v),
      glass:(u,v)=>p(-6.659,-8.111,t.base+1.55,u,v)
    }
  }
  const front=slot(right,0),second=slot(right,1),near=slot(left,2),mid=slot(left,1),far=slot(left,0)
  const points=[front.peak(1708,566),front.sill(-1,1885,1148),front.sill(1,1686,1096),
    second.peak(1472,789),near.peak(985,874),mid.peak(1144,906),far.peak(1246,926)]
  const heldOut=[second.sill(-1,1517,1073),near.sill(-1,1008,1045),mid.sill(-1,1158,1040),
    far.sill(-1,1257,1032),second.hood(1477,730),near.hood(980,839),mid.hood(1140,879),
    far.hood(1243,902),front.glass(2380,912)]
  const camera=fitPose({width:2500,height:1667,points,heldOut})
  return {points,heldOut,camera}
}
