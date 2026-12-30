import {mount} from './things/checkout-counters-and-tills/view.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {BOARD,GLASS,LIGHT,PANEL,STEEL,TILE,type Batch} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {service} from './foodrow.ts'
import {gridLights,white,black} from './shoproom.ts'
import {stock,island,crates} from './shops-market.ts'
import {pans} from './takeout.ts'
import {local} from './geo.ts'
import {courtRoom} from './city-university-shell.ts'
import {printed} from './city-counter.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'

const red=0xb42b26,green=0xabc32c,yellow=0xffd473,blue=0x03709f,clay=0xb1854a

function lantern(m:Batch,x:number,z:number){
  m.post(x,2.816,z,.367,.011,0x823c2c,6)
  m.post(x,2.613,z,.213,.134,red,12,.271)
  m.post(x,2.822,z,.167,.271,0xd3432a,12,.119,LIGHT)
  m.post(x,2.593,z,.049,.084,yellow,9)
  m.post(x,2.43,z,.163,.035,0xa63223,7)
}
function checkstand(r:Room,x:number,z:number,i:number){
  const {m}=r
  const adopted=mount(r,i,x,z,half,'short')
  if(!adopted){
    service(r,x,z,2.418,half,0x95ac36,cream)
    m.box(x,.994,z+.39,.661,.029,1.254,0x292a29)
    m.box(x+.163,1.054,z+.726,.397,.084,.366,0xf3cb95)
  }else r.block(x,z,2.418,.787,half,.973,false)
  const [u,v]=local(x,z,half,.744,0)
  r.prop('register',u,v,half,.983,.83)
  if(adopted)r.items.replaceDraw(r.items.entries.get('register')!.at(-1)!)
  m.post(x+.217,.963,z-.932,1.561,.026,silver,7)
  m.box(x+.217,2.476,z-.932,.316,.351,.309,green)
  r.label(String(i),x+.217,2.474,z-.767,.277,.301,0,green,white)
  if(i!==2)r.patron('counter',x-.731,z-.765,half+.109)
  r.counter(i===1?words('city-supermarket.counter.pick-up-a-snack'):i===2?words('city-supermarket.counter.get-a-canned-tea'):words('city-supermarket.counter.pick-up-a-rice-bun'),x+.533,z-.761,i===2?'drink':'snack')
}
const cream=0xf2e9d8
function rice(r:Room,x:number,z:number){
  const {m}=r
  r.block(x,z,1.99,1.614,0,.933)
  m.box(x,.094,z,1.972,.173,1.611,clay,BOARD)
  for(const s of [-1,1])for(const j of [-1,0,1]){
    for(let i=0;i<5;i++){
      const col=[0xd58836,0x529d64,0xb74d52,white,0x5193b5,0xce6245][j+(s<0?1:4)]
      const h=.273+.148*i,u=x+j*.641,v=z+s*.381
      m.box(u,h,v,.633,.156,.747,cream)
      m.box(u,h+.002,v,.638,.156,.387,col)
      if(i===4)m.box(u,h+.081,v,.421,.012,.169,ivory)
    }
  }
}
function aisle(r:Room,x:number,z:number,w:number,label:string,kind:'grocery'|'snacks'|'toiletries'){
  stock(r,x,z,half,w,2.257,kind,true)
  const {m}=r
  for(const side of [-1,1]){
    const v=z+w*.5*side
    m.box(x,2.391,v,1.194,.256,.109,blue)
    r.label(label,x,2.391,v+.067*side,1.122,.207,side===1?0:pi,blue,white)
  }
}
function kitchen(r:Room){
  const {m}=r
  service(r,4.63,-17.154,8.866,0,0xb94122,ivory)
  service(r,4.633,-19.882,8.838,0,0x9b9b9b,silver)
  m.box(4.667,2.58,-20.946,9.256,1.083,.368,red)
  r.label('香辣小馆',4.523,2.596,-20.737,4.019,.831,0,red,white)
  pans(m,3.283,1.042,-17.197,4.694,8)
  r.glass.face(3.283,1.317,-16.878,4.772,.481,0xc3cdc8)
  m.box(3.283,1.566,-17.124,4.821,.047,.613,silver,STEEL)
  for(const u of [.912,3.279,5.633])m.box(u,1.274,-16.873,.035,.619,.031,black)
  for(let i=0;i<4;i++){
    const u=1.596+.811*i
    m.post(u,.985,-19.898,.425,.239,silver,12,.272,STEEL)
    m.post(u,1.403,-19.898,.039,.256,0xab4f24,11)
  }
  printed(r,{sign:'香辣小馆'},4.622,-18.632,0,1.772,2.189)
  r.prop('register',7.645,-17.097,0,.982,.893)
  r.patron('counter',7.747,-18.018,.193)
  r.patron('counter',3.326,-18.007,.299)
  r.counter(words('city-supermarket.counter.get-beef-noodles'),7.648,-16.641,'bowl')
  r.counter(words('city-supermarket.counter.get-spicy-pork-and-rice'),2.677,-16.644,'meal')
  r.zone('Xiang La Xiao Guan',4.884,-17.978,10.102,6.564)
}

// Shop photos show chartreuse checkouts, red lanterns, stacked bags of
// rice, long grocery aisles and separate glass meat and freezer cases.
// A second portal at the far end connects back to the dining row.
export function centralMarket(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.239,0xe3dbc7,0xe2dbc6,TILE,0xfff9ea)
  gridLights(r,-4.088,-.011,26.431,41.881,9,11,0xfff5df,1)
  gridLights(r,13.169,10.793,6.852,14.033,2,5,0xfff9f0,1)
  for(const z of [-11.731,-4.711,3.191,10.611,17.373]){
    m.box(-1.096,3.081,z,21.668,.294,.288,white,PANEL)
  }
  for(const x of [-9.74,-6.076,-2.479,1.024,4.638,8.422]){
    lantern(m,x,17.45)
    lantern(m,x,10.691)
  }
  m.box(-1.434,1.443,21.252,15.312,2.736,.334,green,PANEL)
  m.box(-1.431,2.219,21.049,5.211,.704,.129,blue)
  r.label('Waterloo Central Supermarket',-1.431,2.219,20.977,5.103,.626,pi,blue,white,'shop')
  stock(r,-1.538,20.581,pi,14.378,1.441,'snacks')
  for(const i of [0,1,2])checkstand(r,-7.417+3.271*i,14.391,i+1)
  rice(r,-5.313,9.842)
  rice(r,-1.942,9.842)
  for(const [j,c] of [0xdd923c,0xc84535,0x81a439,0xe6bc42].entries()){
    crates(r,6.218,5.827+3.83*j,c,171+j)
  }
  r.zone('Produce',5.814,11.358,6.413,14.012)
  r.zone('Checkout',-4.552,14.598,11.984,5.946)
  stock(r,16.548,10.499,-half,13.356,2.193,'cold')
  island(r,10.863,10.649,half,9.876,0xe5b97e)
  island(r,13.669,10.652,half,9.862,0xf0d6bd)
  m.box(13.819,2.529,3.534,5.932,.753,.254,blue)
  r.label('Frozen foods',13.819,2.467,3.671,3.322,.417,0,blue,white)
  r.zone('Frozen foods',13.302,10.758,7.683,14.469)
  for(const [j,name] of ['Rice','Noodles','Tea','Sauces','Snacks','Cereal','Housewares'].entries()){
    const x=-9.396+j*2.685
    aisle(r,x,-4.81,14.156,name,j===4||j===5?'snacks':j===6?'toiletries':'grocery')
  }
  aisle(r,-7.647,6.141,3.177,'Crackers','snacks')
  aisle(r,-2.379,6.141,3.177,'Coffee','grocery')
  aisle(r,.224,6.141,3.177,'Drinks','grocery')
  aisle(r,2.899,6.141,3.177,'Pickles','grocery')
  stock(r,-16.491,-11.507,half,18.301,2.216,'cold')
  stock(r,-8.472,-20.732,0,14.99,2.117,'cold')
  for(const z of [-8.509,-14.471])island(r,-13.471,z,half,4.519,0xc5765d)
  island(r,-8.084,-17.454,0,5.844,0xcc6957)
  island(r,-2.911,-17.454,0,3.114,0xd4997c)
  r.counter(words('city-supermarket.counter.pick-up-a-cold-drink'),-15.927,-4.672,'drink')
  kitchen(r)
}
