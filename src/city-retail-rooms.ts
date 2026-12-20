import {label as words} from './things/localized-text-system/city.ts'
import {albertShop} from './city-albert-plan.ts'
import {albertRooms} from './city-albert-rooms.ts'
import {marketUnits} from './city-university-plan.ts'
import {universityRooms} from './city-university-rooms.ts'
import {BOARD,GLASS,LIGHT,PAINT,PANEL,SLATS,STEEL,TILE,type Batch} from './mesh.ts'
import {cup,half,pi,ivory,silver} from './furniture.ts'
import {board,gridLights,shopShell,white,black} from './shoproom.ts'
import {service,pastryCase} from './foodrow.ts'
import {stock} from './shops-market.ts'
import {menuBoards} from './shops-menu.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'
import {PHILLIP_SHELL,PETRO_TIMS,unitAtIcon} from './city-retail-plan.ts'
import {iconFood} from './city-icon-food.ts'
import {iconService} from './city-icon-service.ts'
import {lesterUnit} from './city-lester-plan.ts'
import {lesterService} from './city-lester-service.ts'
import {lesterFood} from './city-lester-food.ts'
import {COURT} from './city-linden-plan.ts'
import {linden} from './city-linden.ts'
import {squareUnit} from './city-square-plan.ts'
import {squareInterior} from './city-square-rooms.ts'

const red=0xad1c1e,cream=0xeee5d8,coal=0x393438

// Two filter brewers with warming plates, steel bowls and cup stacks.
function brewer(m:Batch,x:number,z:number,a:number){
  m.frame(x,.975,z,a,()=>{
    m.box(0,.067,0,1.093,.121,.494,black)
    m.box(0,.382,-.164,1.069,.597,.162,silver,STEEL)
    for(const s of [-1,1]){
      const u=s*.268
      m.box(u,.551,.027,.473,.294,.383,0x424248,STEEL)
      m.box(u,.603,.231,.226,.102,.038,black)
      m.box(u,.607,.258,.167,.051,.022,0x418296)
      m.post(u,.126,.084,.038,.167,black,12)
      m.post(u,.163,.084,.181,.131,0x352a22,12,.119,GLASS)
      m.post(u,.343,.084,.044,.113,black,12)
      m.box(u+.123*s,.251,.119,.035,.119,.032,black)
      for(let j=0;j<4;j++)cup(m,u+.041,.704+j*.028,.021,j===3?red:ivory)
    }
  })
}

function shellSelect(r:Room){
  const {m}=r
  shopShell(r,3.045,-2.378,0xded7c4,TILE,0xe8e4db,white)
  gridLights(r,0,0,11.246,4.662,5,2,0xfff8e9,1)
  stock(r,-2.429,-1.789,0,5.924,2.197,'cold')
  stock(r,-5.17,.754,half,2.267,1.731,'grocery')
  stock(r,-2.946,.379,0,2.741,1.443,'snacks',true)
  stock(r,1.307,-.221,half,2.457,1.381,'snacks',true)
  stock(r,4.617,-1.927,0,1.715,2.174,'toiletries')
  service(r,3.524,.417,2.983,-half,red,ivory)
  service(r,2.17,-1.809,2.394,0,0x9f8e6d,white)
  brewer(m,2.369,-1.756,0)
  m.box(2.139,2.257,-2.204,2.372,.532,.112,red,PAINT)
  r.label('COFFEE',2.139,2.246,-2.132,1.836,.334,0,red,white)
  m.box(-2.423,2.346,-1.973,5.902,.236,.381,0xedba1d)
  m.box(4.472,2.719,.316,1.96,.664,.083,white)
  r.label('Shell',4.472,2.714,.371,1.865,.636,0,white,red,'shop')
  r.prop('register',3.514,.827,-half,.982,.889)
  r.patron('counter',4.607,.778,-half)
  r.counter(words('city-retail-rooms.counter.pick-up-a-snack'),2.851,.853,'snack')
  r.counter(words('city-retail-rooms.counter.grab-a-cold-drink'),-1.918,-1.211,'drink')
  r.counter(words('city-retail-rooms.counter.pour-a-coffee'),2.525,-1.215,'coffee')
  r.zone('Shell Select',0,0,11.251,5.031)
}

function coffeeCounter(r:Room){
  const {m}=r
  service(r,-4.596,.117,4.641,half,0x86492d,0xd6b590)
  service(r,-6.868,1.232,2.576,half,0x815339,0xa59889)
  brewer(m,-6.765,1.303,half)
  pastryCase(r,-6.685,-1.194,1.997,half)
  r.prop('register',-4.568,.69,half,.981,.924)
  r.prop('register',-4.571,-.19,half,.981,.924)
  m.frame(-7.327,0,.119,half,()=>{
    m.box(0,1.36,0,4.759,2.712,.148,0xccbba3,TILE)
    m.box(0,1.701,.077,4.759,.261,.051,0xb28e70,TILE)
    m.box(0,2.776,.393,5.107,.798,.889,0x735136,BOARD)
    m.box(0,2.348,.639,4.988,.067,.316,0xffedbd,LIGHT)
    m.box(-1.916,1.868,.263,.691,.43,.456,silver,STEEL)
    m.face(-1.916,1.862,.497,.511,.333,black,GLASS)
  })
  r.block(-7.327,.119,.161,4.748,0,2.721)
  m.box(-4.639,2.914,.211,.769,.498,5.048,0x67452c,BOARD)
  r.label('Tim Hortons',-4.235,2.903,.13,2.439,.441,half,0x67452c,red,'shop')
  for(const [i,title] of menuBoards('Tim Hortons',3).entries())
    board(r,title,-6.034,2.192,1.574-i*1.334,1.238,.652,half)
  for(const z of [-.796,1.379])r.patron('counter',-5.588,z,half)
  for(let j=0;j<3;j++)cup(m,-4.567,.988,1.804+j*.151,j%2?0x8c2626:ivory)
  // Queue posts and belt trace the north window line. Leave the last
  // 1.4 metres open for turning out of the queue toward pickup.
  for(let j=0;j<3;j++){
    const x=-2.781+j*.989
    m.post(x,0,1.052,.039,.151,silver,12,.142,STEEL)
    m.post(x,.024,1.052,.881,.026,silver,9,.025,STEEL)
    m.post(x,.892,1.052,.093,.037,black,9)
  }
  m.box(-1.792,.921,1.052,1.987,.058,.027,0x483729)
  r.wall([-2.781,1.052],[-.803,1.052],.056,.978,false)
  r.counter(words('city-retail-rooms.counter.order-a-coffee'),-3.951,1.374,'coffee')
  r.counter(words('city-retail-rooms.counter.get-a-doughnut'),-3.934,-.938,'snack')
}

function petroCanada(r:Room){
  const {m}=r
  shopShell(r,3.178,-5.68,0xded7ce,TILE,cream,white,PANEL)
  gridLights(r,.143,-1.305,18.702,8.041,7,4,0xfff2d7,1)
  coffeeCounter(r)
  stock(r,2.81,-5.051,0,10.323,2.313,'cold')
  stock(r,-2.924,-4.367,half,1.645,1.692,'grocery')
  stock(r,1.269,-1.589,half,2.825,1.634,'snacks',true)
  stock(r,3.639,-1.589,half,2.825,1.443,'snacks',true)
  stock(r,-.853,-1.784,half,2.481,1.664,'snacks',true)
  stock(r,9.341,-1.808,-half,4.771,2.24,'toiletries')
  m.box(2.792,2.534,-5.23,10.292,.329,.317,coal)
  r.label('COLD DRINKS',2.792,2.544,-5.053,2.473,.298,0,coal,ivory)
  service(r,7.527,-1.177,3.345,0,0x8c5843,ivory)
  r.prop('register',7.156,-1.163,0,.981,.889)
  r.patron('counter',7.214,-2.185,0)
  m.box(7.464,2.538,-1.914,2.557,.749,.151,white,SLATS)
  r.label('PETRO-CANADA',7.429,2.535,-1.824,.822,.723,0,white,red,'shop')
  // Slender drink cooler beside the front glazing.
  m.post(4.343,.003,2.399,1.364,.271,0x264488,13,.271,PAINT)
  for(const y of [.111,1.333])m.post(4.343,y,2.399,.048,.282,silver,14,.282,STEEL)
  r.block(4.343,2.399,.524,.523,0,1.376)
  r.counter(words('city-retail-rooms.counter.pick-up-a-snack'),7.191,-.527,'snack')
  r.counter(words('city-retail-rooms.counter.grab-a-cold-drink'),2.712,-4.414,'drink')
  r.zone('Tim Hortons',-4.826,.017,9.012,5.757)
  r.zone('Petro-Canada',4.512,-1.39,10.148,8.331)
}

export function streetInterior(r:Room,t:Tenant){
  if(t.id===COURT)return linden(r)
  if(marketUnits.has(t.id))return universityRooms(r,t)
  if(t.id===PHILLIP_SHELL)return shellSelect(r)
  if(t.id===PETRO_TIMS)return petroCanada(r)
  if(albertShop(t.id))return albertRooms(r,t)
  if(squareUnit(t.id))return squareInterior(r,t)
  const suite=lesterUnit(t.id)
  if(suite)return [101,103,109,113,114,115].includes(suite)?lesterService(r,t,suite):lesterFood(r,t,suite)
  const n=unitAtIcon(t.id)
  if(n===1||n===6||n===8)return iconService(r,t,n)
  if(n)return iconFood(r,t,n)
}
