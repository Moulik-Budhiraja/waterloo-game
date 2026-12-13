import {yeRoom,kabobRoom,noodleRoom,mizuRoom,asakusaRoom,phoRoom} from './city-court-north.ts'
import {kingRoom} from './city-king.ts'
import {ye,kabob,gols,mizu,asakusa,ipho,burger,pizzaNova,bingsu,brown,lettings,campusShop,printShop} from './city-court-plan.ts'
import {novaRoom,donkatsuRoom,bingsuRoom} from './city-court-south.ts'
import {lettingRoom,convenienceRoom,printRoom} from './city-court-services.ts'
import {clawRoom} from './city-arcade.ts'
import {centralMarket} from './city-supermarket.ts'
import {onnuri,momoyaRoom,machiRoom,chickenRoom} from './city-university-food.ts'
import {diner,arcade,market,pub,momoya,machi,chicken} from './city-university-plan.ts'
import {dinerRoom} from './city-diner.ts'
import {courtRoom} from './city-university-shell.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'
export function universityRooms(r:Room,t:Tenant){
  if(t.id===burger)return kingRoom(r,t)
  if(t.id===ye)return yeRoom(r,t)
  if(t.id===kabob)return kabobRoom(r,t)
  if(t.id===gols)return noodleRoom(r,t)
  if(t.id===mizu)return mizuRoom(r,t)
  if(t.id===asakusa)return asakusaRoom(r,t)
  if(t.id===ipho)return phoRoom(r,t)
  if(t.id===pizzaNova)return novaRoom(r,t)
  if(t.id===brown)return donkatsuRoom(r,t)
  if(t.id===bingsu)return bingsuRoom(r,t)
  if(t.id===lettings)return lettingRoom(r,t)
  if(t.id===campusShop)return convenienceRoom(r,t)
  if(t.id===printShop)return printRoom(r,t)
  if(t.id===chicken)return chickenRoom(r,t)
  if(t.id===pub)return onnuri(r,t)
  if(t.id===momoya)return momoyaRoom(r,t)
  if(t.id===machi)return machiRoom(r,t)
  if(t.id===market)return centralMarket(r,t)
  if(t.id===arcade)return clawRoom(r,t)
  if(t.id===diner)return dinerRoom(r,t)
  courtRoom(r,t,3.061,0xe5e1d9,0xcac1b3)
}
