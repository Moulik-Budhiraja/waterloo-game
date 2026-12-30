import {tableGroup} from './things/restaurant-seating/groups.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {BOARD,BRICK,GLASS,LIGHT,PAINT,PANEL,SLATS,STEEL,TILE,WOOD,type Batch} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {gridLights,shopShell,pipe,tapware,white,black} from './shoproom.ts'
import {service,dining,pastryCase} from './foodrow.ts'
import {teaCup} from './tea.ts'
import {stock} from './shops-market.ts'
import {serving} from './dining.ts'
import {menuBoards} from './shops-menu.ts'
import {ingredients} from './shops-east.ts'
import {teaMachines,printed,order} from './city-counter.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const teaRed=0x9e1c2a,pale=0xf5efe4,iron=0x232426,coffee=0x704735
const steel=0xa1a3a7,blond=0xd2b387

function tea(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.529,-4.673,0xbab3a8,TILE,pale,0xeeeae5)
  gridLights(r,0,1.248,7.843,11.614,4,6,0xfff2dc)
  service(r,-.412,-1.924,6.882,0,white,0xebe9e4)
  service(r,-.548,-4.083,6.54,0,ivory,steel)
  teaMachines(m,-1.626,-4.052,3.995)
  tapware(m,.763,.988,-3.941,7)
  m.box(-.391,2.505,-4.431,6.819,1.518,.154,teaRed,PAINT)
  printed(r,t,-.301,-4.283,0,1.879,2.521)
  m.box(-.381,.493,-1.513,6.646,.627,.044,teaRed,PAINT)
  r.label(t.sign,-.311,.491,-1.477,1.927,.447,0,teaRed,ivory,'shop')
  order(r,1.982,-1.951)
  r.counter(words('city-icon-food.counter.order-a-pearl-milk-tea'),1.995,-1.364,'tea')
  r.counter(words('city-icon-food.counter.order-a-fruit-tea'),-2.441,-1.349,'drink')
  for(let i=0;i<8;i++)teaCup(m,-2.96+.224*i,.987,-1.922,[0xe3ae8a,0xb58e62,0xc9b7d6,0x969953][i%4],true)
  r.label('PICK UP',-2.3,2.517,-1.907,1.369,.281,0,teaRed,ivory)
  for(const x of [-2.81,-1.791])m.post(x,2.659,-1.927,.856,.012,iron,6)
  m.box(-2.3,2.517,-1.951,1.382,.293,.061,teaRed)
  m.box(3.877,1.636,3.248,.152,3.138,6.645,0x8a1e2b,PAINT)
  r.label(t.sign,3.781,1.968,3.048,3.177,.923,-half,teaRed,ivory,'shop')
  const tables=[[-2.295,1.1],[-2.295,3.568],[-2.295,6.036],[2.951,2.583],[2.951,5.249]]
  for(const [i,[x,z]] of tables.entries())dining(r,x,z,0,'teashop',4,i===1?3:i===4?4:0)
  r.plant(-3.647,7.083,true,.813)
  r.plant(3.592,6.982,true,1.06)
  r.zone('Gong Cha',0,1.196,7.99,11.929)
}

// The tea shop has pale plank stools and tables, a light brick finish,
// exposed dark ductwork and a backlit checkerboard of tea tins.
function matchaTable(r:Room,x:number,z:number,busy=false){
  const finishGroup=tableGroup(r,'matchaTable',x,z,0,1.414,.697,.779)
  const {m}=r,c=0xd4bc98
  m.box(x,.733,z,1.414,.092,.697,c,BOARD)
  for(const s of [-1,1]){
    m.box(x+s*.539,.355,z,.143,.731,.587,blond,WOOD)
    for(const k of [-1,1]){
      const a=x+k*.359,b=z+s*.629
      m.box(a,.44,b,.535,.057,.431,c,BOARD)
      for(const side of [-1,1])m.box(a+side*.2,.219,b,.051,.426,.374,blond,BOARD)
      const angle=s>0?pi:0
      if(busy&&k===s){
        r.patron('dining',a,b,angle)
        teaCup(m,a,.782,z+s*.223,0x7c9d46)
      }else r.seat(a,b,angle)
    }
  }
  m.box(x,.858,z,.161,.154,.087,coffee,BOARD)
  m.box(x,.942,z,.145,.027,.091,ivory)
  r.block(x,z,1.422,1.485,0,.773,false)
  finishGroup()
}
function matcha(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.616,-6.894,0xd8d1c4,TILE,0xcbbca7,iron,SLATS)
  gridLights(r,0,1.022,5.319,14.271,3,6,0xffedc2)
  for(const s of [-1,1]){
    m.face(s*2.671,1.668,.73,14.873,3.338,0xcfc8bc,BRICK,-s*half)
    pipe(m,[s*1.107,3.303,-6.687],[s*1.107,3.303,8.331],.137,iron)
    for(let j=0;j<5;j++){
      const z=-4.862+2.62*j
      m.post(s*1.107,2.97,z,.363,.124,iron,12)
      m.post(s*1.107,2.944,z,.028,.145,0xfff3db,12,.145,LIGHT)
    }
  }
  service(r,-.122,-4.012,4.768,0,black,0x373631)
  service(r,.013,-6.347,4.916,0,0xa19077,silver)
  printed(r,t,-.059,-6.605,0,1.489,2.373)
  teaMachines(m,-.191,-6.304,3.173)
  pastryCase(r,-1.682,-3.94,1.737)
  order(r,1.207,-3.957)
  r.counter(words('city-icon-food.counter.order-a-matcha-latte'),1.181,-3.349,'tea')
  r.counter(words('city-icon-food.counter.pick-a-slice-of-cheesecake'),-1.638,-3.339,'snack')
  r.label(t.sign,.64,.497,-3.598,1.723,.561,0,black,ivory,'shop')
  m.frame(-2.568,1.97,1.939,half,()=>{
    m.box(0,0,0,4.192,1.351,.168,blond,WOOD)
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
      const a=(i-3.5)*.517,b=(j-1)*.441
      m.face(a,b,.089,.484,.406,0xffcb63,LIGHT)
      const h=.151+.039*((i+j)%3),c=[0x343d2c,0xe2ca92,0x5b4432][(i*5+j)%3]
      m.post(a,b-.2,.168,h,.083,c,10)
      m.post(a,b-.2+h,.168,.025,.09,iron,10)
      m.box(a,b-.127,.242,.066,.091,.019,ivory)
    }
  })
  const places=[[-1.508,-.729],[1.454,-.729],[-1.508,1.692],[1.454,1.692],[-1.508,4.123],[1.454,4.123],[-1.508,6.533]]
  for(const [j,[x,z]] of places.entries())matchaTable(r,x,z,j===1||j===4)
  r.label('TSUJIRI',2.653,1.823,3.705,2.34,.877,-half,iron,ivory,'shop')
  r.zone('Tsujiri',0,1.769,5.193,12.941)
}

function pizza(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.461,-5.094,0xafa99d,TILE,0xede8df,0xd2cec8)
  gridLights(r,0,1.951,5.55,13.875,2,5,0xfffae6,1)
  service(r,-.26,-1.093,5.004,0,0xb51924,0x2b2b2c)
  printed(r,t,-.134,-4.859,0,1.691,2.658)
  m.box(-.187,.428,-.675,4.923,.413,.031,0x637d31,PAINT)
  r.label(t.sign,-.478,.479,-.64,2.438,.517,0,iron,0xf64940,'shop')
  // Two stacked deck ovens, insulated doors, an extractor and take-away
  // cartons on the end shelf. Side lights distinguish the two decks.
  m.frame(-1.307,0,-4.164,0,()=>{
    m.box(0,.343,0,2.513,.65,1.218,steel,STEEL)
    for(const k of [0,1]){
      const y=.952+k*.529
      m.box(0,y,0,2.644,.492,1.29,silver,STEEL)
      m.box(-.134,y,.652,2.217,.297,.089,iron)
      m.box(-.134,y,.703,2.028,.13,.033,0xef9e45,LIGHT)
      m.box(-.099,y+.136,.733,1.927,.037,.102,silver,STEEL)
      m.post(1.143,y-.107,.677,.202,.058,black,8)
    }
    m.box(0,1.992,0,2.889,.202,1.334,steel,STEEL)
  })
  r.block(-1.307,-4.164,2.664,1.309,0,2.135)
  service(r,1.464,-4.151,2.368,0,white,silver)
  for(let i=0;i<9;i++){
    m.box(1.067,1.017+i*.073,-4.178,.491,.069,.473,0xf2e4ca)
    m.box(1.067,1.017+i*.073,-3.936,.462,.036,.013,0xae1c23)
  }
  for(let j=0;j<3;j++){
    const x=-2.015+.676*j
    m.post(x,.985,-1.104,.038,.309,steel,14,.309,STEEL)
    m.post(x,1.023,-1.104,.041,.277,0xc88745,16)
    m.post(x,1.064,-1.104,.007,.236,0xf0bd65,16)
    for(let i=0;i<11;i++)m.post(x+.176*Math.sin(i*2.399),1.071,-1.104+.17*Math.cos(i*2.399),.011,.038,j===1?0x734627:0xb53d2c,6)
  }
  m.box(-1.339,1.49,-1.128,2.097,.038,.784,iron)
  r.glass.face(-1.339,1.257,-.751,2.051,.44,0xe4efef)
  for(const side of [-1,1])m.box(-1.339+side*1.025,1.231,-.731,.037,.516,.046,black)
  order(r,1.426,-1.108)
  r.counter(words('city-icon-food.counter.order-a-pizza'),1.397,-.437,'pizza')
  r.counter(words('city-icon-food.counter.pick-up-a-slice'),-1.161,-.482,'pizza')
  stock(r,2.414,1.779,-half,2.013,2.106,'cold')
  for(const z of [1.972,4.753,7.472])dining(r,-1.767,z,0,'diner',4,z===4.753?5:0)
  dining(r,1.684,4.794,0,'diner',2)
  r.zone('Popular Pizza',0,3.796,5.743,10.963)
}

function poke(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.531,-4.995,0xc2b8a4,TILE,0xfff8ef,pale)
  gridLights(r,0,1.429,5.549,12.564,3,5,0xfff7dc)
  serving(r,-.167,-2.067,0,4.876,menuBoards(t.sign,3),0x578270,0xe3d9c5,true)
  r.counter(words('city-icon-food.counter.build-a-poke-bowl'),1.414,-1.426,'bowl')
  r.counter(words('city-icon-food.counter.pick-up-a-salmon-bowl'),-1.281,-1.456,'bowl')
  stock(r,-2.406,.706,half,2.068,2.143,'cold')
  r.counter(words('city-icon-food.counter.grab-a-cold-drink'),-1.766,.579,'drink')
  m.box(-2.746,1.911,4.984,.069,3.43,5.887,0x315e50,PANEL)
  r.label(t.sign,-2.693,2.041,4.659,3.133,.796,half,t.back,t.ink,'shop')
  for(const z of [1.206,3.864,6.559])dining(r,1.462,z,0,'pho',4,z===3.864?3:0)
  for(const z of [3.633,6.407])dining(r,-1.642,z,0,'pho',4)
  r.plant(2.379,8.051,true,.778)
  r.zone('Poketopia',0,3.075,5.619,10.41)
}

function hotpot(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.823,-7.971,0x766556,TILE,0x59402e,0x302c2b,SLATS)
  gridLights(r,0,.487,8.436,16.631,4,7,0xffd195)
  service(r,.473,-5.138,4.453,0,0x36271e,0xa67d50)
  order(r,1.417,-5.096)
  r.counter(words('city-icon-food.counter.order-shabu-shabu'),1.542,-4.503,'bowl')
  printed(r,t,.07,-7.752,0,1.811,2.395)
  ingredients(r,-3.824,-4.847,half,4.863)
  ingredients(r,3.826,-4.861,-half,4.911,true)
  service(r,-.406,-7.388,5.885,0,black,steel)
  tapware(m,-1.471,.988,-7.337,7)
  for(let j=0;j<8;j++)m.post(.947,1+j*.057,-7.366,.056,.141,ivory,11,.186)
  for(const s of [-1,1]){
    m.box(4.282*s,1.311,3.419,.073,2.621,11.407,0x302522,BOARD)
    for(let j=0;j<36;j++)m.box(4.199*s,1.456,-1.978+j*.301,.095,2.932,.061,0x966342,WOOD)
    r.label('KUROKI',s*4.129,1.898,2.856,3.562,.622,-s*half,t.back,t.ink,'shop')
    for(let i=0;i<4;i++){
      const x=s*2.379,z=-1.006+i*2.703
      dining(r,x,z,0,'seoul',4,i===(s===1?1:2)?13:i===0?2:0)
      m.post(x,.765,z,.051,.172,black,16)
      m.post(x,.816,z,.12,.131,steel,18,.163,STEEL)
      m.post(x,.927,z,.009,.154,0x9b5031,15)
      for(let j=0;j<8;j++)m.post(x+.094*Math.sin(1.33*j),.939,z+.081*Math.cos(j*1.33),.014,.027,
        [0xe3cfb0,0x788440,0xb76849][j%3],6)
      for(const k of [-1,1])m.box(x+k*.175,.902,z,.073,.026,.067,steel,STEEL)
      m.post(x,2.395,z,1.421,.081,iron,12,.081,STEEL)
      m.post(x,2.221,z,.228,.279,0xad8752,15,.09,STEEL)
      m.post(x,2.206,z,.032,.251,0xffd791,16,.251,LIGHT)
    }
  }
  r.zone(t.name,0,2.178,8.613,13.558)
}

function bakery(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.47,-4.421,0x9c8b7c,TILE,0xe8ddcd,0xeadecb)
  gridLights(r,0,1.103,7.893,10.382,4,5,0xffe6b2)
  service(r,.688,-1.353,4.959,0,0xe2cdae,0xab9880)
  // Ribbed cream counter with a warm floor-level strip, blue-white
  // screens, tall pastry case to the left and a short gallery on the right.
  for(let j=0;j<54;j++)m.box(-1.741+j*.0914,.534,-.938,.036,.687,.042,0xe3d5bd,BOARD)
  m.box(.668,.167,-.946,4.881,.051,.032,0xffca7d,LIGHT)
  pastryCase(r,-2.887,-1.289,2.134,0,0,0xf2ecff)
  service(r,-.394,-3.756,6.393,0,ivory,silver)
  teaMachines(m,-1.161,-3.764,3.68)
  tapware(m,1.197,.986,-3.817,5)
  printed(r,t,-.878,-4.227,0,1.696,2.471)
  for(let j=0;j<10;j++)m.post(2.348,.993+j*.032,-1.267,.046,.109,white,11,.121)
  order(r,.481,-1.346)
  r.counter(words('city-icon-food.counter.pick-up-a-slice-of-cake'),-2.569,-.715,'snack')
  r.counter(words('city-icon-food.counter.order-a-mochi-milk-tea'),.528,-.744,'tea')
  r.label(t.sign,3.978,2.055,2.441,3.71,.935,-half,t.back,t.ink,'shop')
  for(const s of [-1,1]){
    m.box(s*3.889,3.314,1.16,.123,.139,9.677,ivory)
    for(const z of [-2.727,-.651,1.486,3.653,5.768])m.post(s*3.879,3.102,z,.217,.066,white,9)
    for(const z of [1.762,4.342])dining(r,s*2.826,z,0,'teashop',4,z>4&&s<0?6:0)
  }
  r.plant(3.508,5.989,false)
  r.zone(t.name,0,2.003,8.133,8.639)
}

export function iconFood(r:Room,t:Tenant,n:number){
  if(n===2)return tea(r,t)
  if(n===3)return matcha(r,t)
  if(n===4)return pizza(r,t)
  if(n===5)return poke(r,t)
  if(n===7)return hotpot(r,t)
  if(n===9)return bakery(r,t)
}
