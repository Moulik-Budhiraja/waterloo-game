import {racquets,second,pacTop,pacGround} from './pac-rooms.ts'
import {natatorium} from './aquatics.ts'
import {varsityHall} from './varsity.ts'
import type {Room} from './room.ts'
import {commonFloors} from './union-floors.ts'
export function pac(r:Room){
  commonFloors(r,true)
  natatorium(r)
  varsityHall(r)
  racquets(r)
  if(r.level===2)second(r)
  else if(r.level===1)pacGround(r)
  else pacTop(r)
}
