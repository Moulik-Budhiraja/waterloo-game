import {local} from './geo.ts'
import type {Tenant} from './shops-plan.ts'

export const LINDEN=204016365,COURT=2100203001
// Common frame of the two entrances. +v faces University Avenue West,
// +u faces the parking lot. The principal entry is cut across the corner.
export const lindenYaw=.673
export const lindenPoint=(x:number,z:number)=>local(647,-286,lindenYaw,x,z)
export const courtEntrance=4
export const court:Tenant={
  id:COURT,name:'Linden Square',sign:'LINDEN SQUARE',style:'street',
  doors:[[.628,1.221],[.508,2.442]],back:0x41474b,ink:0xeeeae3
}
