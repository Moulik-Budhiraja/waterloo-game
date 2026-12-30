import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,BRICK,GLASS,LIGHT,PANEL,SLATS,STEEL,TILE,WOOD} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {gridLights,white,black} from './shoproom.ts'
import {service,banquette,dining} from './foodrow.ts'
import {assembly,printed,order,teaMachines} from './city-counter.ts'
import {beverage,pans} from './takeout.ts'
import {courtRoom} from './city-university-shell.ts'
import {cafeTable} from './city-bistro.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const metal=0x65615e,oak=0xad713f,maple=0xd3a467,cream=0xfff1db,red=0xbc2822,green=0x185941,russet=0x6e321d
function ticket(m:Batch,x:number,y:number,z:number){
  m.box(x,y,z,.281,.163,.038,0xf1e8c9)
  for(let i=0;i<3;i++)m.box(x,y+.027-i*.024,z+.021,.179,.009,.011,0x5b5048)
}
export function hotPies(r:Room,cx:number,z:number){
  const {m}=r
  for(let i=0;i<3;i++){
    const x=cx+.781*(i-1)
    m.post(x,.993,z,.034,.334,metal,17,.332,STEEL)
    m.post(x,1.028,z,.041,.316,0xbc7131,17,.313)
    m.post(x,1.063,z,.023,.264,0xffc977,18)
    for(let j=0;j<17;j++){
      const a=2.394*j,d=.224*Math.sqrt((j+.5)/17)
      m.post(x+d*Math.sin(a),1.089,z+d*Math.cos(a),.014,.037,i===2?green:i===1?0x8e5224:red,8)
    }
    for(let j=0;j<4;j++)m.box(x,1.094,z,.003,.006,.633,0x5a3320,0,j*pi/4)
    ticket(m,x,.88,z+.436)
  }
  m.box(cx,1.563,z,2.55,.078,.81,metal)
  m.box(cx,1.512,z+.197,2.417,.039,.067,0xffe2ae,LIGHT)
  r.glass.face(cx,1.244,z+.387,2.47,.551,0xd9e6df)
  for(const s of [-1,1])m.box(cx+s*1.245,1.245,z+.386,.046,.579,.059,silver,STEEL)
}

export function novaRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.083,0xeed9b9,0xad9785,TILE,0x45392f)
  for(const z of [-5.581,-3.117,1.403,3.947,6.331]){
    const n=Math.ceil((8.391-Math.abs(z))/2)
    for(let i=-n+1;i<n;i++)m.post(i*1.986,3.016,z,.057,.14,0xffe6c4,8,.147,LIGHT)
  }
  service(r,-.019,-1.24,10.327,0,0x9d7358,0x40352f)
  m.box(.019,.559,-.844,10.183,.708,.031,0x995437,BRICK)
  m.box(0,2.763,-1.648,10.371,.567,1.129,0xbe3924,PANEL)
  r.label(t.sign,.107,2.801,-1.07,3.822,.419,0,green,white,'shop')
  printed(r,t,.184,-2.793,0,1.718,2.058)
  hotPies(r,-2.963,-1.205)
  order(r,.057,-1.173)
  pans(m,3.194,.994,-1.17,2.927,6)
  r.counter(words('city-court-south.counter.get-a-pepperoni-slice'),-2.863,-.655,'pizza')
  r.counter(words('city-court-south.counter.order-a-panzerotti'),.062,-.667,'meal')
  for(let j=0;j<9;j++){
    const y=1.062+j*.064
    m.box(4.604,y,-1.218,.472,.056,.473,cream)
    m.box(4.604,y,-.978,.453,.029,.009,green)
  }
  for(const x of [-1.622,1.622]){
    m.box(x,.359,-4.012,2.83,.658,1.462,silver,STEEL)
    for(const h of [.927,1.453]){
      m.box(x,h,-4.014,2.934,.492,1.531,0x797773,STEEL)
      m.box(x-.177,h,-3.239,2.418,.331,.043,black)
      m.box(x-.177,h,-3.201,2.042,.143,.042,0xf99d4e,LIGHT)
      m.box(x-.177,h+.187,-3.177,2.118,.042,.064,metal)
      for(const s of [-1,1])m.post(x+1.201,h-.118+s*.086,-3.217,.103,.046,black,8)
    }
    m.box(x,2.637,-4.012,3.211,.873,1.858,metal,STEEL)
    r.block(x,-3.991,2.959,1.449,0,2.077)
  }
  beverage(r,-6.159,-.536,pi/4,2)
  r.counter(words('city-court-south.counter.grab-a-soda'),-5.814,-.069,'drink')
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=s*(6.522-1.84*j),z=1.36+j*1.818,a=-s*pi/4
    cafeTable(r,x,z,a,'shawarma',j===0?4:2,s===1&&j===1?1:0)
    r.lamp(x,z,0xffd690,.197,2.184)
  }
  for(const x of [-1.524,1.524])cafeTable(r,x,1.441,half,'shawarma',4)
  r.plant(-8.159,.461,false)
  r.plant(8.201,.889,false)
}

function dessert(m:Batch,x:number,y:number,z:number,fruit:number){
  m.post(x,y,z,.082,.109,white,11,.181)
  m.post(x,y+.084,z,.162,.165,ivory,10,.028)
  for(let j=0;j<16;j++){
    const a=j*2.402,d=.121-.086*j/15
    m.box(x+d*Math.cos(a),y+.134+.113*j/15,z+d*Math.sin(a),.058,.044,.047,j%4?fruit:cream,0,a)
  }
}
export function bingsuRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.107,0xebe5d9,0xd6c4a3)
  gridLights(r,0,.05,4.449,18.206,2,7,0xffecd1)
  service(r,-.1,-5.646,4.59,0,maple,white)
  service(r,-.061,-9.189,4.531,0,0xd6bd9a,white)
  m.box(-.113,.513,-5.253,4.449,.709,.036,0xe9c39c,SLATS)
  order(r,1.374,-5.516)
  printed(r,t,.037,-7.217,0,1.378,2.236)
  teaMachines(m,.049,-9.138,3.391)
  r.counter(words('city-court-south.counter.get-a-mango-bingsu'),1.344,-5.15,'snack')
  r.counter(words('city-court-south.counter.order-a-honey-yuja-tea'),-1.462,-5.15,'tea')
  for(const [j,col] of [0xdb8a20,0x42612e,0x492d25,0xe9493e].entries())dessert(m,-1.927+.649*j,.983,-5.597,col)
  m.box(0,1.786,-9.71,4.911,2.527,.118,0xccad8d,BOARD)
  r.label(t.sign,0,2.192,-9.639,3.12,.908,0,cream,black,'shop')
  for(let j=0;j<5;j++){
    const z=-1.959+2.322*j
    cafeTable(r,-1.498,z,half,'tea',j===4?2:4,j===2?5:0,-1)
    dessert(m,-1.472,.767,z+.244,[0xd89914,0xcd4632,0x597d36][j%3])
    r.lamp(-1.411,z,0xffd68f,.176,2.198)
    m.box(-2.487,1.956,z,.16,1.314,1.471,0xcc996a)
    m.box(-2.393,1.961,z,.034,1.204,1.377,cream)
    r.label(['빙수','MANGO','WAFFLE','MATCHA','망고'][j],-2.366,1.954,z,1.144,.452,half,cream,black)
    if(j<4)cafeTable(r,1.519,z+.164,-half,'tea',2)
  }
  banquette(r,-2.089,2.56,10.749,half,0xc89b78,0xe3bf94)
  m.box(2.472,1.736,2.216,.126,2.453,11.583,0xb58964,SLATS)
  for(let i=0;i<3;i++){
    const z=-1.474+3.487*i
    m.box(2.366,1.929,z,.089,1.458,2.437,cream)
    r.label(t.sign+' menu '+i,2.308,1.933,z,2.274,1.327,-half,white,black,'art')
    m.box(2.251,2.691,z,.243,.063,2.315,0xf3d59e,LIGHT)
  }
  r.plant(-2.061,8.936)
}

export function donkatsuRoom(r:Room,t:Tenant){
  const {m}=r
  courtRoom(r,t,3.118,0xb97c53,0x98613c,WOOD,0x3a312d)
  gridLights(r,0,1.819,9.006,14.571,4,5,0xffdfb7)
  service(r,.312,-3.817,7.989,0,0x62371d,0x252321)
  service(r,2.346,-8.972,4.471,0,0x8e735e,silver)
  printed(r,t,.247,-4.636,0,1.572,2.15)
  order(r,2.811,-3.759)
  r.counter(words('city-court-south.counter.order-a-pork-loin-katsu'),2.688,-3.247,'meal')
  r.counter(words('city-court-south.counter.get-an-udon-bowl'),-.811,-3.239,'bowl')
  for(let j=0;j<4;j++){
    const x=.774+j*1.238,z=-8.914
    m.box(x,1.109,z,.814,.226,.592,metal,STEEL)
    for(const v of [-1,1]){
      m.box(x+.194*v,1.245,z,.313,.1,.419,silver,STEEL)
      m.box(x+.194*v,1.291,z,.278,.046,.372,0xb77824)
      m.box(x+.194*v,1.401,z+.298,.056,.074,.377,black)
    }
  }
  m.box(2.573,2.591,-8.856,4.397,.908,1.587,silver,STEEL)
  m.box(.368,.487,-3.414,7.824,.731,.042,0xba844e,SLATS)
  r.label(t.sign,.167,.487,-3.381,3.618,.651,0,russet,cream,'shop')
  for(const s of [-1,1]){
    banquette(r,4.551*s,3.039,11.133,-s*half,russet,0x873826)
    for(let j=0;j<4;j++){
      const z=-1.108+j*2.848
      cafeTable(r,s*3.966,z,-s*half,'sushi',4,s===1&&j===2?3:0,-1)
      r.lamp(s*3.941,z,0xffc778,.188,2.089)
      m.box(4.933*s,1.849,z,.162,1.083,1.348,metal)
      r.label(['브라운','KATSU','UDON','돈까스'][j],4.833*s,1.85,z,1.175,.682,-s*half,cream,russet)
    }
  }
  for(let i=0;i<3;i++){
    const z=-.552+3.046*i
    dining(r,.031,z,half,'seoul',4,i===1?3:0)
    r.lamp(.029,z,0xffcf82,.229,2.117)
  }
}
