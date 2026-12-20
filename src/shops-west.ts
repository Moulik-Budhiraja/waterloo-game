import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import {pi,half,ivory,silver} from './furniture.ts'
import {local} from './geo.ts'
import {gridLights,shopShell,black,white,brown,graphite,MARBLE} from './shoproom.ts'
import {service} from './foodrow.ts'
import {dinerTable,blond,dark} from './dining.ts'
import {stock,market} from './shops-market.ts'
import {tabletopDice} from './shops-dice.ts'
import {westFood} from './shops-west-food.ts'
import {MARKET,SHELL,PARK_DENTAL,SHORE,VIVIAN,ZACKS,GROWERS,PPX,PEDI,WEST_PHARM} from './shops-west-plan.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const oak=0xbb8955,mint=0x729a8e,blue=0x254f70,red=0xba2440
function waitingChair(r:Room,x:number,z:number,a:number){
  r.prop('chair-blue',x,z,a)
  r.block(x,z,.522,.531,a,.841)
}
function sign(r:Room,t:Tenant,x:number,z:number,w:number,height=.593,y=2.111){
  r.label(t.sign,x,y,z,w,height,0,t.back,t.ink,'shop',t.sub)
}
function reception(r:Room,t:Tenant){
  const big=t.id===SHORE
  const {m}=r,{right}=shopShell(r,2.986,big?4.421:1.161,0xc3b5a0,STONE,0xf0ebdf,white)
  const start=big?3.817:-1.856,w=right-start,x=start+w/2,back=big?4.421:1.161
  gridLights(r,x,back+4.433,w-.159,7.822,big?3:2,4,0xf0f6ff,1)
  if(big){
    m.box(start,1.5,9.118,.109,3,9.42,white,PLASTER)
    r.wall([start,back],[start,13.818])
  }
  service(r,x,back+2.31,w-.432,0,mint,ivory)
  m.box(x,1.567,back+.133,w-.263,3.132,.093,big?0x80a8aa:0xd8d1c5,PLASTER)
  sign(r,t,x,back+.193,Math.min(3.552,w*.695),.47)
  m.box(x-.414,1.219,back+2.29,.565,.367,.065,graphite)
  m.box(x-.414,1.102,back+2.22,.076,.244,.082,silver,STEEL)
  r.patron('counter',x-.48,back+1.399,0)
  for(const [k,u] of [start+.659,right-.682].entries()){
    const count=big?4:k===0?2:4
    for(let j=0;j<count;j++)waitingChair(r,u,back+4.742+.818*j,k===0?half:-half)
  }
  if(big){
    r.carpet(x,back+5.779,3.718,2.683,0x4d7175)
    m.box(x, .275,back+5.757,1.553,.549,.783,oak,BOARD)
    m.box(x-.48,.564,back+5.738,.33,.037,.24,blue)
    r.block(x,back+5.757,1.551,.762)
  }
  r.plant(right-.555,back+3.586,true,.834)
  r.zone('Reception',x,back+4.502,w,8.974)
}
function pharmacy(r:Room,t:Tenant){
  const {m}=r,{left,right,front}=shopShell(r,3.071,-7.447,0xe9e3d8,TILE,0xe6dfd2,white)
  gridLights(r,0,3.186,11.628,20.174,5,8,0xedf8ff,1)
  service(r,0,-4.529,11.644,0,0xdbc9b5,ivory)
  m.box(2.767,2.261,-5.526,.101,1.771,2.771,0xcfe8ee,GLASS)
  r.label('Westmount PHARMASAVE',-1.778,2.362,-7.283,4.924,.797,0,red,ivory,'shop')
  r.label('Canada Post',4.388,2.284,-7.275,1.218,1.158,0,red,white,'shop')
  for(const u of [4.475,-4.267,-.651]){
    r.prop('register',u,-4.527,0,.981,.869)
    r.patron('counter',u,-5.519,.048)
  }
  stock(r,-1.899,-6.918,0,7.763,1.711,'toiletries')
  stock(r,left+.515,4.796,half,14.992,2.014,'toiletries')
  stock(r,right-.535,2.719,-half,10.777,2.088,'toiletries')
  for(const [j,x] of [-3.235,-1.106,1.123,3.393].entries())for(const v of [1.229,7.522]){
    stock(r,x,v,half,4.961,1.494,j===3?'snacks':'toiletries',true)
    m.box(x,2.631,v,.751,.328,.101,ivory)
    r.label(['Home care','Wellness','Personal care','Essentials'][j],x,2.632,v+.062,.736,.223,0,red,ivory)
  }
  for(let j=0;j<3;j++)waitingChair(r,5.448,9.406+j*.871,-half)
  service(r,.658,11.861,3.957,0,0xc9b39b,white)
  r.prop('register',.492,11.817,0,.982,.877)
  r.zone('Canada Post',4.403,-3.554,3.271,4.248)
}
function rack(r:Room,x:number,z:number,w:number,a:number,seed:number){
  const {m}=r
  r.block(x,z,w,.668,a,1.716)
  m.frame(x,0,z,a,()=>{
    for(const s of [-1,1]){
      m.box(s*(w/2-.063),.889,0,.044,1.741,.044,silver,STEEL)
      m.box(s*(w/2-.063),.065,0,.079,.077,.632,black)
    }
    m.box(0,1.744,0,w,.042,.042,silver,STEEL)
    const colors=[0x929894,0x386175,0x986043,0x4d3247,0xe7ded1,0xd89473,0xb7b768,0x332e31]
    const n=Math.floor(w/.153)
    for(let j=0;j<n;j++){
      const c=colors[(Math.floor(j/3)+seed)%colors.length],u=(j+.5-n/2)*(w-.183)/n
      m.box(u,1.674,0,.014,.136,.023,silver,STEEL)
      m.box(u,1.529,0,.082,.134,.456,c,UPHOLSTERY,.142)
      m.box(u,1.079,0,.109,.792+.287*Math.cos((seed+j)*.14),.526,c,UPHOLSTERY,.093)
    }
  })
}
function clothes(r:Room,t:Tenant){
  const large=t.id===ZACKS
  const {m}=r
  const {front,back,left,right}=Object.assign(shopShell(r,3.17,-5.571,0xb89a7b,BOARD,0xebdfca,white),{back:-5.571})
  const extent=large?1.351:right
  if(large){
    m.box(extent,1.592,2.101,.187,3.178,15.341,ivory,PLASTER)
    r.wall([extent,front],[extent,back])
  }
  const w=extent-left,c=(extent+left)/2
  gridLights(r,c,2.202,w-.256,14.879,large?5:2,6,0xffefcc)
  sign(r,t,c,back+.11,w*.451,.817)
  service(r,c,-3.253,w*.637,0,brown,0xd6b792)
  r.prop('register',c+.424,-3.277,0,.983,.757)
  r.patron('counter',c+.278,-4.188,.069)
  for(const [j,x] of [left+.573,extent-.593].entries())for(let k=0;k<4;k++)rack(r,x,-.956+k*2.843,2.513,half,j+k*4)
  if(large)for(const x of [c-2.486,c+.259,c+3.278])for(const v of [.389,4.724])rack(r,x,v,3.379,half,Math.round(v*v+x*3+100))
  if(!large){
    m.box(.483,.471,1.011,.874,.921,2.497,oak,BOARD)
    for(let j=0;j<4;j++)for(let i=0;i<6;i++)m.box(.483,.966+i*.069,.268+j*.518,.597,.061,.37,i%3?mint:blue,UPHOLSTERY)
    r.block(.483,1.011,.898,2.513)
  }
  r.plant(extent-.642,front-.771)
}
function salon(r:Room,t:Tenant){
  const {m}=r
  const {left,right,front}=shopShell(r,3.104,-7.262,0xe2d6cb,MARBLE,0xf4ede7,white)
  gridLights(r,0,1.179,9.238,15.447,4,7,0xfff6e8,1)
  sign(r,t,1.379,-7.122,4.882,.689)
  service(r,2.53,7.223,4.191,0,0xf1e9dc,ivory)
  r.patron('counter',2.843,6.232,.045)
  r.prop('register',2.889,7.207,0,.978,.723)
  for(let j=0;j<5;j++){
    const z=-5.044+j*2.422
    dinerTable(r,.987,z,0,{...blond,top:ivory,seat:0xb28889,legs:graphite,wood:false,back:'padded'},1.427,.531,1)
    m.post(.738,.759,z,.369,.019,silver,7,.019,STEEL)
    m.box(.882,1.136,z,.354,.043,.119,white,LIGHT)
    for(let i=0;i<4;i++)m.post(1.261+i*.072,.762,z,.119,.028,[red,blue,brown,mint][i],6,.027)
    r.bench('seat-grey',left+.896,z,half)
    m.box(left+1.707,.215,z,.684,.433,.742,ivory,MARBLE)
    m.post(left+1.709,.429,z,.039,.282,0xbad0db,13,.298)
    r.block(left+1.706,z,.698,.733)
  }
  stock(r,right-.489,-.24,-half,11.233,1.953,'toiletries')
  for(let j=0;j<2;j++)waitingChair(r,left+.807,7.427+j*.917,half)
  r.plant(right-.597,front-.747)
}
function games(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.353,-3.748,0x3a373e,CARPET,0x78634c,0x22232b,PLASTER)
  gridLights(r,0,2.288,12.123,9.342,5,4,0xffda9d,2)
  service(r,0,-1.484,5.962,0,brown,oak)
  sign(r,t,0,-3.578,2.366,1.273)
  r.patron('counter',1.326,-2.498,0)
  r.prop('register',1.428,-1.481,0,.971,.841)
  for(const side of [-1,1]){
    stock(r,side*5.728,1.249,-half*side,4.412,1.931,'books')
    dinerTable(r,side*3.461,1.015,0,dark,2.362,1.084,3)
    m.box(side*3.462,.765,1.031,1.489,.016,.774,0x294f3e)
    for(let j=0;j<8;j++){
      const x=side*3.461+(j-3.5)*.164
      m.post(x,.772,.919,.119,.049,j%2?ivory:red,7,.029)
      m.box(x,.778,1.171,.123,.011,.174,j%2?blue:ivory)
    }
  }
  dinerTable(r,-3.774,5.48,0,dark,2.371,1.063,3)
  dinerTable(r,1.317,4.491,0,dark,2.512,1.136,3)
  m.box(1.317,.764,4.491,1.776,.022,.896,0x176247)
  tabletopDice(r,1.317,.775,4.491)
  r.zone('Games room',-.157,3.225,10.201,7.162)
}
function growers(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.387,3.121,0xbda485,BOARD,0xf1e4d6,graphite,PLASTER)
  gridLights(r,0,8.836,7.567,9.418,4,4,0xffdd95,2)
  sign(r,t,0,3.238,3.682,.93)
  service(r,0,5.816,6.911,0,0x204839,oak)
  r.patron('counter',.599,4.876,0)
  r.prop('register',1.433,5.845,0,.982,.818)
  for(const x of [-2.374,.325]){
    m.box(x,.441,8.888,1.459,.887,3.428,oak,BOARD)
    m.box(x,.917,8.888,1.464,.068,3.439,0x294035)
    for(let j=0;j<5;j++){
      const z=7.562+j*.644
      m.post(x,.948,z,.145,.161,ivory,10)
      m.box(x,.959,z+.206,.238,.033,.136,white)
    }
    r.block(x,8.888,1.473,3.469)
  }
  r.plant(-3.391,13.011)
}
function station(r:Room,t:Tenant){
  const {m}=r
  const {left,right}=shopShell(r,3.205,-3.285,0xe5d9c5,TILE,ivory,white)
  gridLights(r,0,2.632,15.915,10.449,7,5,0xeef5fa,1)
  stock(r,0,-2.735,0,14.951,2.243,'cold')
  stock(r,left+.483,2.874,half,8.637,2.056,'grocery')
  for(const x of [-5.426,-3.195,-.671,1.721])stock(r,x,2.115,half,4.934,1.684,'snacks',true)
  service(r,4.962,5.612,5.791,0,0xad3533,0xf1e3be)
  r.prop('register',3.343,5.646,0,.983,.891)
  r.patron('counter',3.31,4.612,0)
  r.counter(words('shops-west.counter.pick-up-a-snack'),3.291,6.371,'snack')
  r.counter(words('shops-west.counter.grab-a-cold-drink'),-.424,-1.992,'drink')
  stock(r,6.978,1.071,-half,3.657,1.995,'toiletries')
  m.box(4.542,1.011,1.366,1.831,2.016,1.124,0xbcbcb1,STEEL)
  m.box(4.542,2.127,1.366,1.875,.311,1.167,red)
  m.box(4.542,1.383,1.912,1.516,.707,.141,black)
  r.label('COFFEE',4.539,2.109,1.964,1.568,.221,0,red,white)
  for(let i=0;i<4;i++)m.post(4.119+i*.27,1.364,1.974,.19,.029,silver,8)
  r.block(4.544,1.366,1.842,1.189,0,2.226)
  r.counter(words('shops-west.counter.pour-a-coffee'),4.527,2.232,'coffee')
}
const west:Record<number,(r:Room,t:Tenant)=>void>={
  [MARKET]:market,[SHELL]:station,[PARK_DENTAL]:reception,[SHORE]:reception,[VIVIAN]:clothes,[ZACKS]:clothes,
  [GROWERS]:growers,[WEST_PHARM]:pharmacy,[PEDI]:salon,[PPX]:games
}
export function westInterior(r:Room,t:Tenant){
  if(!westFood(r,t))west[t.id](r,t)
}
