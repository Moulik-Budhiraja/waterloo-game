import {clamp,type Ring} from './geo.ts'
import type {Plan,Layout} from './layout.ts'
import {exteriorOpening} from './west-openings.ts'
import {lower,unionWorld} from './union-plan.ts'

// The west door, Flock Stop and the two low runs of glazing are a
// half-landing beneath the main hall. The Bike Centre opens to the lane
// at basement level, even though its door is on the same façade.
export const ringDatum=-1.034
export const ringDoor=15.106,ringWidth=1.883
export const ringGlazing=[13.075,17.129]
export const ringInner=-81.125
export const ringLow=-78.947,ringHigh=-77.173
export const ramp=[-77.68,-76.111,-74.542]
export const rampEnd=12.354,rampRun=5.139,rampToe=3.621
export const shopBack=-2.673,shopSide=12.64,shopFront=17.322
export const service=-79.358
export function lifeExit(l:Layout,p:Plan){
  exteriorOpening(l,p,unionWorld(service,-18.016),1.954,0,l.b.base+lower+.025,'BIKE CENTRE')
}
export function ringFloor(x:number,z:number){
  if(x>=ramp[2]||z<shopBack||z>shopFront)return
  if(z>=shopSide)return ringDatum*clamp((ringHigh-x)/(ringHigh-ringLow),0,1)
  if(x<=ramp[0])return ringDatum
  if(z<rampToe||z>rampEnd&&x>ramp[1])return
  const slope=clamp((z-rampRun)/(rampEnd-rampRun),0,1)
  return ringDatum*.5*(1+(x<ramp[1]?slope:-slope))
}
// Split the slab along the lowered floor, well away from the main hall
// atrium opening. The stair and ramp account for the remaining area.
export function ringSlabs(outer:Ring){
  const a=outer[55],b=outer[56],c=outer[61],d=outer[62]
  const at=(u:number[],v:number[],z:number):[number,number]=>[u[0]+(v[0]-u[0])*(z-u[1])/(v[1]-u[1]),z]
  const rear=at(a,b,shopBack),end=at(c,d,shopFront)
  const boundary:Ring=[rear,[ramp[0],shopBack],[ramp[0],rampToe],[ramp[2],rampToe],[ramp[2],rampEnd],
    [ramp[1],rampEnd],[ramp[1],shopSide],[ringHigh,shopSide],[ringHigh,shopFront],end]
  const hall:Ring=[...outer.slice(0,56),...boundary,...outer.slice(62)]
  const frontage:Ring=[rear,...outer.slice(56,62),end]
  const shop:Ring=[...frontage,[ringLow,shopFront],[ringLow,shopSide],[ramp[1],shopSide],[ramp[1],rampEnd],
    [ramp[0],rampEnd],[ramp[0],shopBack]]
  const underside:Ring=[...frontage,...boundary.slice(1,-1).reverse()]
  return {hall,shop,underside,frontage}
}
