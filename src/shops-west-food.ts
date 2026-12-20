import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,BRICK,GLASS,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,type V} from './mesh.ts'
import {pi,half,silver,ivory,mahogany,oak} from './furniture.ts'
import {local} from './geo.ts'
import {service,banquette} from './foodrow.ts'
import {serving,dinerTable,ledge,blond,type Style} from './dining.ts'
import {board,gridLights,shopShell,black,white,brown,graphite,MARBLE,SUBWAY_TILE,tapware} from './shoproom.ts'
import {beverage,pans,vent,GRANITE} from './takeout.ts'
import {menuBoards} from './shops-menu.ts'
import {stock} from './shops-market.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'
import {DQ,SWAN,SUBS,LOUISIANA,YI,AGHA} from './shops-west-plan.ts'

const cherry=0xa22b2a,cream=0xefe1c7,navy=0x182e4c,brick=0x934529
function kiosk(r:Room,t:Tenant,x:number,z:number,w:number,n:number,finish:number,top:number,glass=false){
  serving(r,x,z,0,w,menuBoards(t.sign,n),finish,top,glass)
  const m=r.m
  m.box(x,1.052,z-2.283,w,2.108,.105,0xd6d3bf,SUBWAY_TILE)
  m.box(x,r.h-.339,z-1.733,w,.683,1.292,finish,BOARD)
  m.box(x,r.h-.702,z-1.766,w,.037,.931,0xfff0d0,LIGHT)
}
function dairyQueen(r:Room,t:Tenant){
  const {m}=r
  const {front}=shopShell(r,3.024,-6.417,0xb98466,TILE,0xe2d7c1,white)
  gridLights(r,0,1.21,12.032,14.723,5,7,0xfffae9,1)
  const height=1.014
  for(const s of [-1,1]){
    m.box(s*6.289,.558,1.638,.123,1.113,15.967,brick,BRICK)
    m.box(s*6.245,1.131,1.638,.096,.064,15.963,brown)
    m.box(s*6.304,2.879,1.638,.162,.267,15.991,cherry)
  }
  m.box(.07,1.52,-6.307,12.384,2.997,.173,navy,TILE)
  kiosk(r,t,.544,-3.871,8.241,6,navy,0xeae5d4)
  beverage(r,5.883,-1.708,-half,2,'Coca-Cola')
  stock(r,-5.567,-2.789,half,5.155,2.04,'cold')
  r.label('Cakes',-5.115,2.251,-2.785,2.376,.398,half,navy,ivory)
  m.box(2.753,.549,1.111,.777,1.098,1.022,0x7c4929,BOARD)
  m.box(2.753,1.129,1.111,.813,.064,1.057,cream)
  tapware(m,2.614,1.159,1.118,2)
  r.block(2.753,1.111,.809,1.049,0,1.072)
  const style:Style={top:cream,seat:cherry,legs:brown,back:'padded',dish:'burger',edge:brick,wood:false}
  for(let j=0;j<4;j++){
    // Leave room behind the final booth for the window banquette.
    const z=.974+j*1.914
    dinerTable(r,-5.226,z,0,style,1.363,.713,2,[2,0,1,0][j],2)
    for(const s of [-1,1])banquette(r,-5.226,z+s*.652,1.586,s>0?pi:0,0x803527,cherry)
  }
  for(const x of [-2.692,-.571])for(let i=0;i<3;i++)dinerTable(r,x,1.681+i*2.458,0,style,1.113,.696,2,i===1&&x< -1?3:0)
  banquette(r,-1.953,front-.682,6.443,pi,0x74a6bb,0x405462)
  for(let j=0;j<4;j++)dinerTable(r,-4.382+j*1.612,front-1.317,0,style,1.227,.733,2,j===2?8:0,1)
  for(let j=0;j<3;j++){
    const z=2.338+j*2.677
    board(r,t.sign+' wall '+j,6.133,1.785,z,1.062,.883,-half)
    dinerTable(r,5.334,z,0,style,1.282,.724,2,j===1?5:0)
  }
  r.counter(words('shops-west-food.counter.order-a-blizzard'),-1.022,-3.127,'snack')
  r.counter(words('shops-west-food.counter.order-a-stackburger'),3.181,-3.124,'burger')
  r.counter(words('shops-west-food.counter.fill-a-drink'),5.35,-1.692,'drink')
}
function redSwan(r:Room,t:Tenant){
  const {m}=r,{left,right}=shopShell(r,3.265,-1.467,0xd8d0c7,TILE,0xeee3d0,white)
  gridLights(r,0,4.381,4.537,9.412,3,4,0xfff7ed,1)
  kiosk(r,t,0,1.16,5.152,3,0xba2920,0xede8e1,true)
  r.label('Swan Pizza',-.745,.549,1.568,2.683,.553,0,cherry,ivory,'shop')
  r.counter(words('shops-west-food.counter.get-a-slice'),1.411,1.899,'pizza')
  const c:Style={top:0xddd6ba,seat:black,back:'ladder',dish:'takeout'}
  for(let i=0;i<3;i++)board(r,t.sign+' wall '+i,right-.156,1.831,3.196+1.471*i,.856,1.137,-half)
  for(const z of [5.822,8.133])dinerTable(r,-1.804,z,0,c,1.047,.726,2,z<6?1:0)
  m.box(left+.192,1.953,5.879,.147,.114,7.218,cherry)
  stock(r,left+.575,3.016,half,1.784,2.051,'cold')
  r.counter(words('shops-west-food.counter.grab-a-drink'),left+1.247,3.017,'drink')
}
function sandwiches(r:Room,t:Tenant){
  const {m}=r
  const {left,front}=shopShell(r,3.132,-5.197,0xc6a479,TILE,cream,ivory)
  const x=left+3.246,v=left+6.491
  m.box(v,r.h/2,2.336,.111,r.h,14.878,ivory,SUBWAY_TILE)
  r.wall([v,-5.197],[v,front])
  gridLights(r,x,2.148,5.142,13.521,3,5,0xffebca,1)
  kiosk(r,t,x,-2.569,5.769,3,0x1a693c,cream,true)
  m.box(x,.579,-2.161,4.824,.522,.04,0x206134)
  r.label(t.sign,x,.583,-2.135,2.706,.514,0,0x206134,white,'shop')
  r.counter(words('shops-west-food.counter.pick-up-a-sub'),x+1.86,-1.819,'meal')
  m.box(v-.154,1.89,3.884,.157,1.961,10.036,0xe2ded4,SUBWAY_TILE)
  for(let j=0;j<3;j++)board(r,t.sign+' wall '+j,v-.252,1.776,1.875+j*2.876,1.618,1.121,-half)
  const style:Style={...blond,seat:0x83b83f,legs:graphite,back:'curve',dish:'takeout'}
  banquette(r,v-.637,4.392,8.659,-half,0x96934b,0x4e5531)
  for(let j=0;j<4;j++)dinerTable(r,v-1.271,1.292+j*2.115,half,style,1.197,.711,2,j===1?1:0,1)
  beverage(r,left+.492,1.178,half,2)
  ledge(r,x+1.004,front-.594,pi,3.129,4,style,1)
  r.counter(words('shops-west-food.counter.fill-a-drink'),left+1.134,1.219,'drink')
}
function louisiana(r:Room,t:Tenant){
  const {m}=r
  const {front,left,right}=shopShell(r,3.413,-3.217,0xc8b19a,STONE,0xf3e7cf,0x393938,PLASTER)
  const orange=0xde5826,green=0x51634d
  gridLights(r,0,5.688,13.119,15.422,5,6,0xffe7b5)
  gridLights(r,-5.147,6.479,1.028,12.77,1,5,0xffdc8c,3)
  m.box(1.914,1.718,-3.048,10.312,3.425,.171,white,SUBWAY_TILE)
  kiosk(r,t,1.923,-.512,9.922,6,orange,cream)
  r.label(t.sign,1.996,.533,-.102,3.677,.559,0,orange,ivory,'shop')
  r.counter(words('shops-west-food.counter.pick-up-a-chicken-sandwich'),4.995,.27,'burger')
  r.counter(words('shops-west-food.counter.order-chicken-tenders'),.576,.27,'meal')
  const b:Style={top:0xcf9152,seat:orange,legs:black,back:'ladder',dish:'takeout',detail:'placard'}
  m.box(left+.159,1.665,5.414,.121,3.33,16.751,brick,BRICK)
  for(const s of [-1,1])for(let j=0;j<3;j++)board(r,t.sign+' wall '+j,s*(right-.284),1.997,3.474+j*3.911,1.422,1.459,-half*s)
  banquette(r,left+.778,6.322,11.091,half,0xaa4627,0x8b432e)
  for(let j=0;j<5;j++)dinerTable(r,left+1.421,1.757+j*2.204,half,b,1.328,.783,2,j===2?3:0,-1)
  for(const x of [-2.641,.503,5.891])for(const z of [4.163,7.357,10.354])dinerTable(r,x,z,0,b,1.45,.774,2,r.rnd()<.25?3:0)
  ledge(r,-2.636,front-.597,pi,6.067,7,{...b,seat:green},3)
  beverage(r,left+.754,-1.542,half,2)
  stock(r,-3.872,-1.876,0,1.511,2.056,'cold')
  r.counter(words('shops-west-food.counter.fill-a-drink'),left+1.343,-1.528,'drink')
}
function yiFang(r:Room,t:Tenant){
  const {m}=r
  const {front,left,right}=shopShell(r,3.168,.854,0xddd3ba,STONE,0xede3cb,ivory)
  gridLights(r,0,7.534,9.922,11.442,4,5)
  m.box(-.882,1.534,1.015,8.198,3.061,.171,0xbca174,SUBWAY_TILE)
  kiosk(r,t,-.928,3.518,7.744,4,0x9c6d39,0xe6dbc3)
  tapware(m,-2.44,.984,3.531,5)
  r.counter(words('shops-west-food.counter.order-fruit-tea'),1.423,4.226,'tea')
  for(let i=0;i<7;i++){
    const u=-4.178+i*1.112
    m.box(u,.463,3.926,1.004,.713,.061,0xc9ab78,SLATS)
    m.post(u,2.547,4.212,.621,.022,brown,8)
    m.post(u,2.386,4.212,.194,.138,0xffedb9,11,.095,LIGHT)
  }
  r.label(t.sign,-.743,.491,3.969,.847,.514,0,ivory,black,'shop')
  const b:Style={...blond,top:0xc49759,seat:0x88542d,back:'curve',dish:'coffee'}
  for(const z of [6.621,9.409,12.258])dinerTable(r,left+1.436,z,0,b,1.417,.753,2,z>10?4:0)
  for(let i=0;i<3;i++)board(r,t.sign+' wall '+i,left+.145,1.836,6.691+2.712*i,1.325,1.427,half)
  ledge(r,right-.584,7.977,-half,5.765,6,b,4)
  ledge(r,-.57,front-.627,pi,4.431,5,b)
  r.plant(right-.485,front-.588,true,1.069)
}
// The canopy above the green, double-sided bench consists of parallel
// strips which sweep up towards the windows and sag over the buffet.
function ribs(m:Batch){
  const upper=(x:number,z:number)=>3.239+.298*Math.sin(.663*x+.342*z)-.118*Math.cos(.891*z)
  const point=(x:number,z:number):V=>[x,upper(x,z),z]
  for(let i=0;i<32;i++){
    const z=.074+i*.426
    for(let j=0;j<21;j++){
      const a=j-10.5,b=a+1,sw=point(a,z),se=point(b,z),nw=point(a,z-.162),ne=point(b,z-.162)
      m.quad(nw,ne,se,sw,0x9e5228,BOARD)
      m.quad(sw,se,[b,se[1]+.178,z],[a,sw[1]+.178,z],0xad6634,BOARD)
      m.quad(ne,nw,[a,nw[1]+.178,z-.162],[b,ne[1]+.178,z-.162],0x8d4b2a,BOARD)
    }
  }
}
function agha(r:Room,t:Tenant){
  const {m}=r
  const {left,right,front}=shopShell(r,3.987,-.301,0x70635a,GRANITE,0x473930,0x181919,PLASTER)
  ribs(m)
  for(const x of [-9.517,-5.991,-2.338,1.226,4.719,8.158])for(const z of [2.047,5.369,10.255,12.379]){
    m.post(x,3.072,z,.892,.023,brown,8)
    m.post(x,2.843,z,.245,.183,black,10,.101)
    m.post(x,2.826,z,.043,.174,0xffd276,10,.156,LIGHT)
  }
  const bench=-3.531,z=8.058,span=9.226
  const style:Style={top:0x9b5e39,seat:0x28616a,legs:0xa87247,back:'padded',dish:'grill',detail:'water'}
  for(const side of [-1,1]){
    const a=side<0?pi:0
    banquette(r,bench,z+side*.594,span,a,0x59603f,0x535b34,0x393126)
    for(let i=0;i<6;i++){
      const x=bench+(i-2.5)*1.538,v=z+1.243*side
      dinerTable(r,x,v,a,style,1.32,.811,2,i===(side>0?1:3)?3:0,-1)
      for(const k of [-1,1])for(const end of [-1,1]){
        m.box(x+.337*k,.762,v+.214*end,.505,.009,.333,0xd7c48d)
        m.post(x+.337*k,.768,v+.214*end,.017,.146,ivory,13,.159)
      }
    }
  }
  m.box(bench,.671,z,span,1.349,.567,0x302723,BOARD)
  m.box(bench,1.355,z,span+.048,.033,.601,0xffd17c,LIGHT)
  for(let i=0;i<37;i++){
    const x=bench+(i-18)*.239
    m.post(x,1.368,z,.221,.089,0xb87539,8,.122)
    for(let j=0;j<4;j++)m.post(x+.064*Math.cos(1.775*j),1.563,z+.071*Math.sin(1.775*j),.163+r.rnd()*.224,.071,j%2?0x628044:0x44522a,6,.014)
  }
  const counter=-3.118,w=10.768
  service(r,counter,1.699,w,0,0x674027,0xa98354)
  for(let i=0;i<10;i++){
    const u=counter+(i-4.5)*1.012,z=1.689
    m.post(u,.982,z,.133,.233,0x987040,11,.285,STEEL)
    m.post(u,1.111,z,.123,.316,0xdca449,15,.313,STEEL)
    m.post(u,1.234,z,.129,.301,0xc59750,15,.143,STEEL)
    m.post(u,1.363,z,.04,.051,0xe5b653,9)
    m.box(u,1.932,z-.032,.041,1.455,.047,0xbd8138)
    m.post(u,1.848,z,.151,.198,0xffecae,11,.041,LIGHT)
  }
  m.box(counter,2.489,1.689,w,.123,.793,0x9a5728,BOARD)
  m.box(counter,2.411,1.689,w-.184,.033,.731,0xffdb84,LIGHT)
  r.patron('counter',-4.289,.834,0)
  r.patron('counter',-.429,.867,0)
  r.counter(words('shops-west-food.counter.choose-from-the-buffet'),-2.474,2.482,'bowl')
  r.counter(words('shops-west-food.counter.order-kebabs'),.163,2.459,'meal')
  for(let i=0;i<3;i++)board(r,t.sign+' menu '+i,-6.212+i*3.093,2.066,-.115,2.297,1.184)
  const away={...style,seat:0xd6b587,legs:brown}
  for(const v of [3.831,6.479,9.411,12.215]){
    for(const x of [5.069,8.914])dinerTable(r,x,v,0,away,1.699,.866,2,v<4&&x>7?5:0)
  }
  for(const x of [-8.664,-5.429,-2.126,.462])dinerTable(r,x,12.259,0,style,1.674,.811,2,x< -7?2:0)
  for(let j=0;j<61;j++){
    const v=.141+j*.223
    for(const x of [left+.164,right-.164])m.box(x,1.823,v,.148,3.662,.083,0x7f422a,BOARD)
  }
  m.box(6.784,1.712,-.097,6.149,3.437,.121,0x433126,BRICK)
  r.label(t.sign,6.743,1.99,-.023,4.994,.571,0,0x302d2e,ivory,'shop')
  r.plant(-9.829,front-.667,true,1.334)
  r.plant(9.98,1.304,true,1.157)
  r.zone('Buffet',-2.866,2.236,12.011,3.924)
}
const food:Record<number,(r:Room,t:Tenant)=>void>={
  [DQ]:dairyQueen,[SWAN]:redSwan,[SUBS]:sandwiches,[LOUISIANA]:louisiana,[YI]:yiFang,[AGHA]:agha
}
export function westFood(r:Room,t:Tenant){
  const cook=food[t.id]
  if(!cook)return false
  cook(r,t)
  return true
}
