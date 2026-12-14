// Shared datum of the adjoining office and Westmount Place shop.
// The bronze octagon is the curb of the original mall lantern.
import {officePoint} from './west-office-plan.ts'
import type {Pt} from './geo.ts'

export const craftsId=225058919
export const craftDoor=47.253,craftFront=-21.237,craftGround=-.618,craftRoof=4.511,craftCoping=6.783
export const signLeft=39.262,signRight=55.39,signDepth=-19.235,signCap=8.516
export const craftOpening=2.297
export const craftPoint=(u:number,z:number)=>officePoint(u,z)
export const lanternPoint=(j:number,r:number):Pt=>{
  const a=(j+.5)*Math.PI/4,d=r/Math.cos(Math.PI/8)
  return [47.833+d*Math.cos(a),-56.994+d*Math.sin(a)]
}
