import {clawRoom} from './city-arcade.ts'
import {centralMarket} from './city-supermarket.ts'
import {onnuri,momoyaRoom,machiRoom,chickenRoom} from './city-university-food.ts'
import {diner,arcade,market,pub,momoya,machi,chicken} from './city-university-plan.ts'
import {dinerRoom} from './city-diner.ts'
import {courtRoom} from './city-university-shell.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'
export function universityRooms(r:Room,t:Tenant){
  if(t.id===chicken)return chickenRoom(r,t)
  if(t.id===pub)return onnuri(r,t)
  if(t.id===momoya)return momoyaRoom(r,t)
  if(t.id===machi)return machiRoom(r,t)
  if(t.id===market)return centralMarket(r,t)
  if(t.id===arcade)return clawRoom(r,t)
  if(t.id===diner)return dinerRoom(r,t)
  courtRoom(r,t,3.061,0xe5e1d9,0xcac1b3)
}
