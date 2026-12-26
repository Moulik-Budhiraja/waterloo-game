import type {Block} from '../../data.ts'
import type {Uv} from '../../mesh.ts'
import {BRICK_BAY,DARK_BAY,GLAZED_BAY,OFFICE_BAY,PRECAST_BAY,RIBBON_BAY} from '../../city-windows.ts'

// Aerial replaces each elevation with one quad. Retain its style and bay
// count in the existing, otherwise unused surface and UV channels. These
// pitches follow city-facades; mixed strips use the main wall's pitch.
export function flightBay(b:Block,width:number):[number,Uv?]{
  const style=b.city?.style
  if(width<1.73||b.levels<1||style==='plant'||style==='parking')return [0]
  let kind=BRICK_BAY,pitch=width>12?3.48:3.17
  if(style==='office'){
    if(width<5)return [0]
    kind=OFFICE_BAY;pitch=1.97
  }else if(style==='onyx'||style==='cooperage'||style==='hub'){
    kind=width>8?DARK_BAY:GLAZED_BAY;pitch=width>8?2.16:2.28
  }else if(style==='midrise')kind=PRECAST_BAY
  else if(style==='rev'){kind=RIBBON_BAY;pitch=2.71}
  else if(style==='campus'||style==='co-op')pitch=3.72
  else if(b.cladding==='glass'||b.ref==='PSE'||b.ref==='E5'){kind=GLAZED_BAY;pitch=1.51}
  else if(!style||b.city?.form)return [0]
  return [kind,[0,-b.levels/Math.max(1,b.h),Math.max(1,Math.round(width/pitch)),b.levels]]
}
