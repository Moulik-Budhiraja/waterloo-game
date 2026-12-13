import {local,type Pt} from './geo.ts'
import type {Tenant} from './shops-plan.ts'

// Common survey frame of the two forecourts, aligned to Columbia Street.
export const fuelYaw=.47
export const fuelPoint=(u:number,v:number)=>local(192,-797,fuelYaw,u,v)
export const fuelLocal=([x,z]:Pt)=>local(0,0,-fuelYaw,x-192,z+797)
export const PHILLIP_SHELL=133938883,PHILLIP_WASH=133938885
export const PETRO_TIMS=143670689

// The vehicle lanes run at right angles on opposite sides of the street.
// Each column is on the median between two surveyed access lanes. The
// roof elevations reference the upper envelope of the one-metre DSM.
export const gasBars=[
  {id:133938882,shop:PHILLIP_SHELL,u:10.223,v:-18.533,yaw:fuelYaw,
    w:23.454,d:7.164,rows:[-9.198,0,9.264],base:8.156,h:5.762,lifted:4.994,pump:2.166},
  {id:143670688,shop:PETRO_TIMS,u:3.018,v:27.538,yaw:fuelYaw-Math.PI/2,
    w:15.689,d:10.874,rows:[-3.096,3.018],base:7.936,h:4.842,lifted:4.308,pump:3.305}
]
export const wash={u:1.124,v:-39.239,w:23.213,half:2.612,back:4.279,front:4.529,h:3.63,clear:3.158,base:8.067}

export const streetTenants:Tenant[]=[
  {id:PHILLIP_SHELL,name:'Shell Select',sign:'Select',style:'street',doors:[[.462,1.187]],back:0xffd82c,ink:0xd82f20},
  {id:PETRO_TIMS,name:'Tim Hortons',sign:'Tim Hortons',style:'street',doors:[[.759,1.168]],back:0xe9e7e2,ink:0xbe1b21}
]
