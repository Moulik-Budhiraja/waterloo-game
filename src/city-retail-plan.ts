import {albertTenants} from './city-albert-plan.ts'
import {courtTenants} from './city-court-plan.ts'
import {local,type Pt} from './geo.ts'
import {universityTenants} from './city-university-plan.ts'
import {court} from './city-linden-plan.ts'
import {lesterTenants} from './city-lester-plan.ts'
import {squareTenants} from './city-square-plan.ts'
import type {Tenant} from './shops-plan.ts'

// Common survey frame of the two forecourts, aligned to Columbia Street.
export const fuelYaw=.47
export const fuelPoint=(u:number,v:number)=>local(192,-797,fuelYaw,u,v)
export const fuelLocal=([x,z]:Pt)=>local(0,0,-fuelYaw,x-192,z+797)
export const PHILLIP_SHELL=133938883,PHILLIP_WASH=133938885
export const PETRO_TIMS=143670689
export const ICON=553423731
export const iconUnit=(n:number)=>2100330000+n
export const unitAtIcon=(id:number)=>id>iconUnit(0)&&id<=iconUnit(9)?id-iconUnit(0):0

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
  ...albertTenants,...squareTenants,...lesterTenants,court,...universityTenants,...courtTenants,
  {id:PHILLIP_SHELL,name:'Shell Select',sign:'Select',style:'street',doors:[[.462,1.187]],back:0xffd82c,ink:0xd82f20},
  {id:PETRO_TIMS,name:'Tim Hortons',sign:'Tim Hortons',style:'street',doors:[[.759,1.168]],back:0xe9e7e2,ink:0xbe1b21},
  // Frontages run from the south lobby to the north lobby. The tenant
  // register numbers the barber studio 108. It is the eighth shop.
  {id:iconUnit(1),name:'Premier Optical',sign:'Premier Optical',style:'street',doors:[[.433,1.142]],back:0x29282e,ink:0xebe8df},
  {id:iconUnit(2),name:'Gong Cha',sign:'Gong cha',style:'street',doors:[[.532,1.153]],back:0x444651,ink:0xfffbf4},
  {id:iconUnit(3),name:'Tsujiri',sign:'TSUJIRI',style:'street',doors:[[.735,1.119]],back:0x2a2829,ink:0xf9f6eb},
  {id:iconUnit(4),name:'Popular Pizza',sign:'POPULAR PIZZA',style:'street',doors:[[.791,1.139]],back:0x343436,ink:0xf22932},
  {id:iconUnit(5),name:'Poketopia',sign:'Poketopia',style:'street',doors:[[.463,1.159]],back:0xfff6e4,ink:0xe16a44},
  {id:iconUnit(6),name:'Icon Dental Clinic',sign:'ICON DENTAL',style:'street',doors:[[.489,1.502]],back:0x28323c,ink:0xf2fafb},
  {id:iconUnit(7),name:'Kuroki Shabu Shabu',sign:'KUROKI',style:'street',doors:[[.614,1.164]],back:0x2c2420,ink:0xf2dca2},
  {id:iconUnit(8),name:'City Style Salon & Barber Shop',sign:'CITY STYLE',style:'street',doors:[[.296,1.165]],back:0x1e1c1b,ink:0xf2d5a2},
  {id:iconUnit(9),name:'O.Hime Bakery',sign:'O.Hime',style:'street',doors:[[.516,1.141]],back:0xf6e9db,ink:0x41302d}
]
