import {local,type Pt} from './geo.ts'

// A common coordinate system for DC, the lecture halls and the CIM wing.
// The main glazed gallery runs along the z axis, positive toward Engineering.
export const dcOrigin:Pt=[-18.9657971,-259.80620666]
export const dcYaw=.463022251
export const dcWorld=(u:number,v:number)=>local(...dcOrigin,dcYaw,u,v)
export const dcLocal=(x:number,z:number)=>local(0,0,-dcYaw,x-dcOrigin[0],z-dcOrigin[1])
export const dcPlace=(ref?:string)=>ref==='DC'||ref==='CIM'
export const dcElevations=[-3.925,0,3.871,7.539,11.121]
export const atriumHeight=15.522
export const vaultHeight=16.257
export const gallerySides=[.708,43.016]
