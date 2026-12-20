import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {type Reference as BoardField} from './things/localized-text-system/index.ts'
import {local} from './geo.ts'
import type {Product} from './actions.ts'
import type {Room} from './room.ts'

// Match an order to the business, not all cash registers. Counter positions
// are derived from the till transform or the employee's serving direction.
const orders:[RegExp,BoardField,Product][]=[
  [/burrito|quesada/i,boardText('city.counter.order-a-burrito'),'meal'],
  [/teashop|alley|machi|meet fresh|milk tea/i,boardText('city.counter.order-bubble-tea'),'tea'],
  [/pizza/i,boardText('city.counter.get-a-slice'),'pizza'],
  [/aunty|tandoori|kismet|rani|chaska|masala/i,boardText('city.counter.pick-up-a-samosa'),'snack'],
  [/shawarm|lazeez|shawerm|kabob|Shawarma Hub/i,boardText('city.counter.order-a-shawarma-wrap'),'meal'],
  [/harvey|burger|smashbites|bomber|molly|diner|smokehouse/i,boardText('city.counter.order-a-burger'),'burger'],
  [/hortons|café|coffee|williams|c&d|starbucks/i,boardText('city.counter.order-coffee'),'coffee'],
  [/bakery|dessert|sweet|sweets|cafe|bingsu/i,boardText('city.counter.order-a-treat'),'snack'],
  [/convenience|farah|flock stop|tuck shop|supermarket/i,boardText('city.counter.pick-up-a-snack'),'snack'],
  [/bun|saigon|subway|chungchun|smarty pants/i,boardText('city.counter.pick-up-lunch'),'meal'],
  [/baba|chicken|dine stination|soup|noodle|hot pot|sh(i|e)nwa|village|bb\.q|wok|braised|donkatsu|seoul|chongqing|phở|ipho|onnu|nuri|onigiri|momoya|asakusa|sowon|hakka|hotpot|mizu|poke|teriyaki|potato|home garden/i,boardText('city.counter.order-lunch'),'bowl']
]
export function serveHere(r:Room,name:string,x:number,z:number,angle:number,forward:number){
  const order=orders.find(([pattern])=>pattern.test(name))
  if(order)r.counter(order[1],...local(x,z,angle,0,forward),order[2])
}
export function serveShop(r:Room){
  const name=r.l.b.shop
  if(!name||[...r.activity.points.cells.values()].some(row=>row.some(p=>p.product)))return
  const tills=r.items.entries.get('register')||[]
  for(const till of tills){
    const m=till.elements
    serveHere(r,name,m[12],m[14],Math.atan2(m[8],m[10]),.717)
  }
  if(!tills.length)for(const s of r.patrons){
    if(s.type==='counter')serveHere(r,name,...r.toRoom(s.p),s.a-r.yaw,1.27)
  }
}

