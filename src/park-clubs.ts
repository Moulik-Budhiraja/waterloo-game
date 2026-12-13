import {serveryInterior,serverySkin} from './park-servery.ts'
import {visitorId} from './park-lake-plan.ts'
import {visitorInterior} from './park-gallery.ts'
import {visitorSkin} from './park-visitor.ts'
import {stadiumSkin,stadiumInterior} from './park-gym.ts'
import {tennisHall,stadiumHall,serveryHall} from './park-club-plan.ts'
import {tennisSkin,tennisInterior} from './park-tennis.ts'
import {graniteSkin,graniteInterior} from './park-curling.ts'
import type {Skin} from './park-club-kit.ts'
import type {Room} from './room.ts'
export {clubPlace} from './park-club-plan.ts'
export const clubSkin:Skin=(m,glass,l,gfx,near)=>{
  if(l.b.id===visitorId)return visitorSkin(m,glass,l,gfx,near)
  if(l.b.id===serveryHall)return serverySkin(m,glass,l,gfx,near)
  const draw=l.b.id===tennisHall?tennisSkin:l.b.id===stadiumHall?stadiumSkin:graniteSkin
  draw(m,glass,l,gfx,near)
}
export function clubInterior(r:Room){
  if(r.l.b.id===visitorId)return visitorInterior(r)
  if(r.l.b.id===serveryHall)return serveryInterior(r)
  if(r.l.b.id===tennisHall)return tennisInterior(r)
  if(r.l.b.id===stadiumHall)return stadiumInterior(r)
  return graniteInterior(r)
}
