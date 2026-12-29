import {craftsId} from './west-crafts-plan.ts'
import {craftsStore} from './west-crafts-store.ts'
import {serveShop} from './service.ts'
import {nuri,homeGarden,shinwa,subway,chungchun,dental,chongqing} from './east.ts'
import {indian,dessert} from './sweets.ts'
import {pharmacy,clinic,farah} from './shopgoods.ts'
import {shopFloor} from './venues.ts'
import {potato,rani,seoul,williams} from './foodrow.ts'
import {pho,saigon} from './vietnam.ts'
import {sweet,alley} from './tea.ts'
import {hakka,harveys,sowon,izna,zhang,kabob} from './west.ts'
import {NURI,HAKKA,HARVEYS,SOWON,IZNA,ZHANG,KABOB,CLINIC,PHARM,FARAH,INDIAN} from './plaza.ts'
import {slices} from './pizza.ts'
import {SUBWAY,CHUNG,SHINWA,PIZZA,SWEET,PHO,BANH,ALLEY} from './plaza.ts'
import {lazeez} from './takeout.ts'
import type {Room} from './room.ts'
import {eastInterior} from './shops-east.ts'
import {westInterior} from './shops-west.ts'
import {backInterior} from './shops-back.ts'
import {currentTenant} from './shops-plan.ts'
import {streetInterior} from './city-retail-rooms.ts'

const shops:Record<number,(r:Room)=>void|Generator<void>>={
  [craftsId]:craftsStore,
  [SUBWAY]:subway,[CHUNG]:chungchun,[39606020]:dental,[39606023]:chongqing,
  [SHINWA]:shinwa,[39606021]:homeGarden,[39606018]:dessert,[INDIAN]:indian,[FARAH]:farah,[PHARM]:pharmacy,[CLINIC]:clinic,
  [NURI]:nuri,[HAKKA]:hakka,[HARVEYS]:harveys,[SOWON]:sowon,[IZNA]:izna,
  [ZHANG]:zhang,[KABOB]:kabob,[ALLEY]:alley,[PIZZA]:slices,[SWEET]:sweet,
  [PHO]:pho,[BANH]:saigon,[39606059]:williams,[39606054]:seoul,[39606057]:rani,
  [39606056]:potato,[39606058]:lazeez
}
export function* shopInterior(r:Room){
  const custom=shops[r.l.b.id],tenant=currentTenant(r.l.b)
  if(custom){
    const steps=custom(r)
    if(steps)yield* steps
  }else if(tenant?.style==='street')streetInterior(r,tenant)
  else if(tenant?.style==='market'||tenant?.style==='station')westInterior(r,tenant)
  else if(tenant?.style==='plaza')backInterior(r,tenant)
  else if(!tenant||!eastInterior(r,tenant)){r.shell();shopFloor(r)}
  serveShop(r)
}
