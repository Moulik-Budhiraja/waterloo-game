import {structure} from './structure.mjs'

// Nominal 1/16 inch per foot. Column centres match independently on
// both levels. The public collection is in the north stair wing, 2037.
export const ecThreeSheets=[
  [1,'EC3-01',14.76378,743.7549,392.256,0],
  [2,'EC3-02',14.76378,743.91195,392.24996,0]
]

export function ecThreeSurvey(page,b,n){
  const clip=(x,z)=>n===1?
    (x>14.72&&x<27.61&&z>6.78&&z<20.26)||(x< -16.8&&x> -26.52&&z>16.44&&z<20.39):
    (x>=-26.43&&x<=27.34&&z>=-4.65&&z<20.24)||
    (x>=-3.5&&x<=25.85&&z>=-18.29&&z< -4.63)
  const out=structure(page,b,{clip,sectors:true,gaps:true})
  const measured=(x0,z0,tol=.13)=>out.doors.some(([x,z])=>Math.hypot(x-x0,z-z0)<tol)
  if(!out.treads.some(([x,z])=>x>15&&x<17&&z>14&&z<15)||
    (n===1?!measured(21.27,20)||!measured(-25.93,18.48):
      !measured(2.51,-14.19)||!measured(-19.78,17.66)))
    throw Error('EC3 door or stair registration failed on floor '+n)
  return out
}
