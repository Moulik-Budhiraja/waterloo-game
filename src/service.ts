import {local} from './geo.ts'
import type {Product} from './actions.ts'
import type {Room} from './room.ts'

// Match an order to the business, not all cash registers. Counter positions
// are derived from the till transform or the employee's serving direction.
const orders:[RegExp,string,Product][]=[
  [/burrito|quesada/i,'Order a burrito','meal'],
  [/teashop|alley|machi|meet fresh|milk tea/i,'Order bubble tea','tea'],
  [/pizza/i,'Get a slice','pizza'],
  [/aunty|tandoori|kismet|rani|chaska|masala/i,'Pick up a samosa','snack'],
  [/shawarm|lazeez|shawerm|kabob|Shawarma Hub/i,'Order a shawarma wrap','meal'],
  [/harvey|burger|smashbites|bomber|molly|diner|smokehouse/i,'Order a burger','burger'],
  [/hortons|café|coffee|williams|c&d|starbucks/i,'Order coffee','coffee'],
  [/bakery|dessert|sweet|sweets|cafe|bingsu/i,'Order a treat','snack'],
  [/convenience|farah|flock stop|tuck shop|supermarket/i,'Pick up a snack','snack'],
  [/bun|saigon|subway|chungchun|smarty pants/i,'Pick up lunch','meal'],
  [/baba|chicken|dine stination|soup|noodle|hot pot|sh(i|e)nwa|village|bb\.q|wok|braised|donkatsu|seoul|chongqing|phở|ipho|onnu|nuri|onigiri|momoya|asakusa|sowon|hakka|hotpot|mizu|poke|teriyaki|potato|home garden/i,'Order lunch','bowl']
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

