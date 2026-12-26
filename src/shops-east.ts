import {capture as captureBar} from './things/bar-counters-and-taps/room.ts'
import {tableGroup} from './things/restaurant-seating/groups.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,BRICK,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD,UPHOLSTERY} from './mesh.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'
import {XIANG,KISMET,QING,SOUPER,AUNTY,SHAW,ROOSTER,ZAIKA,VISION,POPEYE,MOLLY} from './shops-east-plan.ts'
import {board,gridLights,pipe,shopShell,tapware,brown,black,graphite,white,grey} from './shoproom.ts'
import {dinerTable,serving,ledge,blond,dark,walnut,cream,type Style} from './dining.ts'
import {half,pi,ivory,mahogany,oak,silver} from './furniture.ts'
import {beverage,down,pans,vent,LINO,GRANITE} from './takeout.ts'
import {service,banquette} from './foodrow.ts'
import {menuBoards} from './shops-menu.ts'
import {local} from './geo.ts'

const cider=0xb36c31,maple=0xc19662,red=0xb42321,slate=0x353738

function wallBrand(r:Room,t:Tenant,x:number,y:number,z:number,w:number,h:number,a=0){
  r.label(t.sign,x,y,z,w,h,a,t.back,t.ink,'shop',t.sub)
}
function lantern(m:Batch,x:number,z:number,h:number,y:number){
  m.post(x,y+.103,z,h-y-.111,.009,black,7)
  m.post(x,y-.154,z,.288,.119,0xffeb9a,9,.116,LIGHT)
  for(const v of [y-.173,y+.115])m.post(x,v,z,.033,.138,mahogany,9)
  for(let j=0;j<7;j++)m.post(x+.114*Math.cos(j*2*pi/7),y-.171,z+.114*Math.sin(j*2*pi/7),.299,.01,cider,5)
}

function hotPot(r:Room,x:number,z:number,mode:number){
  const m=r.m
  m.post(x,.761,z,.012,.231,black,20)
  m.post(x,.768,z,.114,.167,silver,20,.187,STEEL)
  m.post(x,.884,z,.007,.174,mode?0xa03415:0xc59453,20,.174)
  for(let j=0;j<12;j++){
    const a=j*3.218,u=x+Math.cos(a)*.12,v=z+Math.sin(a)*.115
    m.box(u,.89,v,.031,.015,.016,[0xbf4122,0x7b8424,0xcc9c50,ivory][j%4],PAINT,j*1.12)
  }
  for(const side of [-1,1])m.box(x+side*.206,.879,z,.064,.014,.083,silver,STEEL)
  m.box(x,.886,z,.009,.018,.346,silver,STEEL)
}
function panelling(r:Room,x:number,z:number,a:number,w:number){
  const {m,h}=r,n=Math.max(1,Math.round(w/1.4)),d=(w-.174)/n
  m.frame(x,0,z,a,()=>{
    m.box(0,h*.5,0,w,h,.083,0x71421e,BOARD)
    for(let i=0;i<n;i++){
      const u=d*(i+.5-n/2)
      for(let j=0;j<3;j++){
        const y=.671+j*1.115
        const vertical=(i*5+j*3)%3===1||j===1&&i%2===0
        m.box(u,y,.069,d-.067,1.043,.058,0x8d5625,BOARD)
        for(let k=0;k<10;k++){
          const v=(k-4.5)*.098
          m.box(u+(vertical?v*d:0),y+(vertical?0:v),.119,vertical?.033:d-.068,vertical?1.061:.044,.053,[cider,maple,0x684423][(i+k+j)%3],WOOD)
        }
        if((i+j)%3===0)m.box(u,y+.489,.13,d-.08,.031,.068,0xffc566,LIGHT)
      }
    }
  })
}
// A cold case with six stepped shelves of individual ingredient bins.
export function ingredients(r:Room,x:number,z:number,a:number,w:number,green=false){
  const {m}=r
  const n=Math.floor(w/.37),d=(w-.121)/n
  m.frame(x,0,z,a,()=>{
    m.box(0,1.062,-.154,w,2.148,.414,slate)
    m.box(0,.19,.08,w,.379,.672,graphite,STEEL)
    for(const s of [-1,1])m.box(s*(w/2-.037),1.078,0,.069,2.161,.819,graphite)
    for(let j=0;j<6;j++){
      const v=.353+j*.266,b=.207-j*.015
      m.box(0,v,b,w-.089,.054,.43,black)
      m.box(0,v-.019,b+.155,w-.088,.02,.047,0xe3f6ff,LIGHT)
      for(let k=0;k<n;k++){
        const u=d*(k+.5-n/2)
        const tray=(j+k)%3===0?0x292827:0xede7d7
        m.box(u,v+.085,b,d-.011,.137,.383,tray,PAINT)
        const c=[0xc5cf9a,0xd87a43,0xf2cbaa,0x639b32,0x579048,0xad4e44,0xe9d7a3][(j*n+k*3)%7]
        m.box(u,v+.155,b,d-.032,.014,.348,c)
        for(let q=0;q<4;q++)m.box(u+(q%2-.5)*d*.47,v+.171,b+Math.floor(q/2)*.106,d*.274,.043,.097,c,PAINT,q*.962)
        m.box(u,v+.011,b+.227,.179,.052,.012,(k+j)%3?0xe76949:white)
      }
    }
    m.box(0,2.021,.028,w,.241,.772,green?0x295245:white)
    m.box(0,1.896,.239,w-.117,.031,.263,0xe2f5ff,LIGHT)
  })
  r.block(x,z,w,.874,a,2.145)
}

function xiang(r:Room,t:Tenant){
  const {m}=r,h=3.643
  const {front,right,left}=shopShell(r,h,-4.943,0xa88f72,TILE,0x86603d,0x36251e,BOARD)
  panelling(r,right-.184,1.053,-half,11.398)
  panelling(r,2.811,-4.771,0,20.755)
  m.box(-7.713,h*.5,1.031,.146,h,11.892,brown,BOARD)
  r.wall([-7.713,-4.881],[-7.713,front],.103)
  gridLights(r,2.77,1.015,20.877,11.313,8,4,0xffd99c)
  for(let j=0;j<10;j++)m.box(-6.717+2.125*j,h-.133,1.056,.142,.277,11.789,brown,WOOD)
  // The staff station is beside the entrance. The cold toppings line is
  // continuous underneath an illuminated green subway-tile splashback.
  service(r,3.969,4.127,2.554,0,0x915725,graphite)
  r.prop('register',4.701,4.222,0,.981,.758)
  r.patron('counter',4.209,3.255,.235)
  r.counter(words('shops-east.counter.order-a-hot-pot'),4.708,4.791,'bowl')
  wallBrand(r,t,3.688,.476,4.542,2.296,.61)
  m.frame(-7.037,0,1.518,half,()=>{
    m.box(0,1.164,-.428,7.581,2.211,.134,0x18362d,33)
    m.box(0,.461,0,7.581,.907,.854,0x5c3727,BOARD)
    for(let j=0;j<18;j++){
      const u=(j-8.5)*.412
      for(const y of [.295,.656])m.box(u,y,.435,.387,.331,.024,walnut,BOARD)
      m.box(u,.685,.458,.142,.019,.031,silver,STEEL)
    }
    m.box(0,1.691,-.22,7.595,.082,.536,mahogany)
    m.box(0,1.641,.01,7.448,.022,.046,0xffcf75,LIGHT)
    pans(m,0,.909,-.033,7.512,18)
  })
  r.block(-7.037,1.518,7.569,.94,half,1.092,false)
  r.counter(words('shops-east.counter.choose-toppings'),-6.497,1.018,'bowl')
  const style:Style={...blond,top:0x483b32,back:'padded',legs:mahogany,seat:0x965118,detail:'sauce'}
  for(let j=0;j<6;j++)for(let k=0;k<3;k++){
    if(k===2&&j>=2&&j<=4)continue
    const x=-4.382+j*3.238,z=-3.413+k*3.561
    const busy=(j+2*k)%4===0?3:(j+k)%5===1?4:0
    dinerTable(r,x,z,0,style,1.866,.946,2,busy)
    hotPot(r,x,z,(j+k)%2)
    for(const s of [-1,1])lantern(m,x+s*.478,z,h,2.653)
    if(k!==2){
      m.box(x,.578,z+1.131,1.991,1.145,.129,walnut,BOARD)
      m.box(x,1.143,z+1.131,2.036,.087,.194,maple,BOARD)
      r.block(x,z+1.131,2.03,.178,0,1.168,false)
    }
  }
  board(r,t.sign+' wall 1',right-.408,1.902,3.719,1.024,1.595,-half)
  board(r,t.sign+' wall 0',left+9.493,1.983,front-.139,1.103,1.74,pi)
}

function kismet(r:Room,t:Tenant){
  const {m}=r,h=3.088
  const {left,right,w}=shopShell(r,h,-3.889,0xab947b,LINO,0xece0b9,ivory,PLASTER)
  gridLights(r,0,1.291,w,10.281,4,5)
  for(const s of [-1,1]){
    m.box((right-.162)*s,.583,1.488,.093,1.163,10.617,0x7c3426,SLATS)
    m.box((right-.194)*s,1.176,1.489,.124,.061,10.618,brown)
    for(const z of [.945,3.681,5.917]){
      m.post((right-.249)*s,1.852,z,.144,.114,0xfff6c6,10,.057,LIGHT)
      m.post((right-.249)*s,1.815,z,.047,.083,black)
    }
  }
  m.box(0,1.447,-3.739,w-.273,2.839,.084,0x697687,PLASTER)
  serving(r,.758,-.947,0,5.221,menuBoards(t.sign,4),0x252322,black)
  r.counter(words('shops-east.counter.pick-up-a-samosa'),2.444,-.321,'snack')
  r.counter(words('shops-east.counter.order-a-curry'),.625,-.351,'meal')
  beverage(r,-2.985,-2.682,0,2,'Kismet')
  const style:Style={...dark,back:'ladder',seat:0xdbc3a1,legs:0xd1aa76,top:0xb39b74,detail:'placard'}
  for(let k=0;k<3;k++){
    const z=.926+2.361*k
    dinerTable(r,left+1.323,z,0,style,1.692,.812,2,k===1?6:0)
    if(k<2)dinerTable(r,right-1.341,z,0,style,1.683,.812,2,k===0?2:0)
  }
  board(r,t.sign+' wall 0',right-.269,1.936,2.213,1.69,.978,-half)
  board(r,t.sign+' wall 1',left+.271,1.999,3.619,1.778,1.013,half)
}

function hotPotRoom(r:Room,t:Tenant){
  const q=t.id===QING,{m}=r
  const {left,right,w}=shopShell(r,3.021,-3.918,q?0xada69a:0x6c625b,TILE,q?0xd4ccc2:0x665141,q?0xf4f3ed:0x352b23,q?PANEL:PLASTER)
  gridLights(r,0,1.421,w,10.449,3,4,q?0xfdfcf8:0xffe2a2,q?1:0)
  vent(m,.565,1.309,r.h)
  const sign=q?1:-1
  ingredients(r,(right-.672)*sign,1.521,-sign*half,6.466,!q)
  r.counter(words('shops-east.counter.choose-ingredients'),(right-1.266)*sign,.821,'bowl')
  const x=q?-1.599:1.866,z=-1.138,width=q?3.649:4.161
  serving(r,x,z,0,width,menuBoards(t.sign,q?2:3),q?0xf0efe9:0x413931,q?white:0xb99d61)
  r.counter(q?words('shops-east.counter.order-malatang'):words('shops-east.counter.order-a-hot-pot'),x+width*.333,z+.631,'bowl')
  if(q){
    m.box(-1.783,1.532,-3.652,3.74,2.931,.092,0x44464a,SLATS)
    m.box(-2.671,1.269,-2.682,1.208,2.548,.086,0x19234c)
    for(let k=0;k<7;k++)m.box(-3.236+.181*k,2.09,-2.614,.012,.713,.032,white)
  }else{
    beverage(r,-1.769,-2.746,0,2,'SOUPER')
    r.counter(words('shops-east.counter.order-fruit-tea'),-1.331,-1.179,'tea')
  }
  const style:Style={...blond,top:q?cream:walnut,seat:q?0x555454:brown,back:q?'curve':'padded',legs:black}
  for(let j=0;j<3;j++){
    const u=-sign*(right-1.382),v=.791+j*2.456
    dinerTable(r,u,v,0,style,1.773,.849,2,j===1?6:0)
    if(!q){hotPot(r,u,v,j%2);lantern(m,u,v,r.h,2.274)}
  }
  if(!q)ledge(r,left+1.074,5.871,0,1.328,2,{...dark,top:cream,height:.979})
  board(r,t.sign+' wall 0',q?left+.237:right-.237,1.967,3.118,1.108,1.48,q?half:-half)
}

function aunty(r:Room,t:Tenant){
  const {m}=r
  const {left,right,w}=shopShell(r,3.195,.746,0x86735e,TILE,0xeee2d1,0xefe8d7,PANEL)
  gridLights(r,0,5.295,w,8.919,5,4,0xfff3d8)
  m.box(-.344,1.334,.972,10.719,2.733,.081,0x9a3031,33)
  // Separate order points under the two menu banks, one shared public room.
  for(const [k,sign] of [t.sign,'Cluck Clucks'].entries()){
    const x=k?2.735:-2.907,z=3.476,w=k?4.337:5.236
    serving(r,x,z,0,w,menuBoards(sign,k?3:4),k?0x302729:0x8e241e,k?graphite:ivory,true)
    if(!k)r.patrons[r.patrons.length-2].biryaniTill=true
    const bg=k?0xd14321:0xa51e23
    m.box(x,.465,z+.403,w,.863,.079,k?0x3c2d24:0xbe2925,BOARD)
    r.label(sign,x,.539,z+.451,w*.678,.414,0,bg,white,'shop')
    const point=r.counter(k?words('shops-east.counter.order-chicken-and-waffles'):words('shops-east.counter.order-a-biryani'),x+w*.336,z+.668,k?'meal':'bowl')
    if(!k)point.till='biryani'
    const u=k?right-.57:left+.568
    for(let j=0;j<2;j++)board(r,sign+' wall '+j,k?right-.19:left+.19,1.832,5.473+j*2.876,1.083,1.521,k?-half:half)
    m.box(u,.442,4.183,.551,.881,.686,slate)
    r.block(u,4.183,.554,.684,0,.903,false)
  }
  m.box(-.022,1.403,2.502,.341,2.802,2.168,red)
  m.box(.196,1.252,2.542,.068,2.52,2.139,0x422a25,BOARD)
  r.block(0,2.482,.379,2.216,0,2.89)
  const style:Style={...blond,seat:brown,legs:black,detail:'sauce',dish:'grill'}
  for(let k=0;k<2;k++)for(const x of [-5.143,5.171])dinerTable(r,x,6.246+k*2.436,0,style,1.277,.817,2,k===0&&x<0?2:0)
  for(let k=0;k<2;k++)dinerTable(r,.149,6.562+2.124*k,0,{...style,seat:0x963627},1.941,.827,3,k===1?18:0)
  r.patron('talk',-2.95,4.91,Math.PI)
  r.patrons.at(-1)!.pickup=true
  m.box(0,r.h-.124,1.748,11.418,.244,1.952,0x4c3123,SLATS)
}

function shawerma(r:Room,t:Tenant){
  const {m}=r,h=3.188
  const {left,right,front}=shopShell(r,h,-1.013,0x766351,LINO,0xe8ded3,white,PANEL)
  gridLights(r,0,1.079,8.784,4.133,4,2,0xf5f8fb,1)
  const counter=1.916
  serving(r,-.489,counter,0,7.373,menuBoards(t.sign,5),walnut,graphite)
  for(let i=0;i<7;i++)m.box(-.491,.125+i*.123,counter+.414,7.409,.112,.049,[0x845633,0x613821,0x53301e][i%3],BOARD)
  m.box(-1.817,h*.5,.022,.453,h,.437,0xb61d23)
  m.box(.947,1.387,-.661,3.875,2.702,.093,0x7a442b,SLATS)
  m.box(1.013,.802,counter+.496,1.536,1.522,.23,black)
  for(let i=0;i<4;i++){
    const y=.248+i*.31
    m.box(1.022,y,counter+.538,1.589,.034,.329,0x4b4745,STEEL)
    for(let j=0;j<11;j++){
      const x=.352+j*.127
      m.post(x,y+.023,counter+.587,.19,.051,[0x2b1d21,0xb11d1e,0x2f6752][(j+i)%3],8)
      m.post(x,y+.214,counter+.587,.032,.031,red,7)
    }
  }
  r.counter(words('shops-east.counter.order-shawerma'),1.955,counter+.851,'meal')
  r.counter(words('shops-east.counter.pick-up-a-drink'),.737,counter+.927,'drink')
  beverage(r,3.951,.147,0,1)
  const tones=[0x795133,0xb68959,0x553929]
  for(const s of [-1,1]){
    for(let j=0;j<9;j++)for(let k=0;k<4;k++)m.box(s*(right-.135),.172+.207*j,3.818+k*1.778,.06,.187,1.767,tones[(k*2+j)%3],BOARD)
    for(const z of [4.844,7.564]){
      const x=s*(right-.192)
      m.frame(x,0,z,-s*half,()=>{
        m.box(0,1.941,0,1.083,1.751,.048,walnut,WOOD)
        m.box(0,1.934,.028,.957,1.632,.022,0xc6b8a2,GLASS)
        for(const dx of [-.264,0,.264])m.box(dx,1.941,.041,.025,1.581,.022,walnut)
        m.box(0,1.989,.042,.933,.033,.024,walnut)
      })
    }
  }
  pipe(m,[left+.62,h-.265,3.915],[right-.616,h-.265,3.915],.14,0xb62424)
  pipe(m,[right-.616,h-.265,3.915],[right-.616,h-.265,9.738],.14,0xb62424)
  for(let k=0;k<4;k++){
    const z=4.023+k*1.684
    m.box(0,h-.269,z,8.993,.024,.019,brown)
    for(let i=0;i<8;i++){
      const x=(i-3.5)*1.058
      m.post(x,h-.542,z,.202,.018,black,5)
      m.post(x,h-.636,z,.103,.053,0xffe499,9,.042,LIGHT)
    }
  }
  const style:Style={...dark,top:0x997044,seat:black,legs:black,dish:'grill',detail:'box'}
  for(let k=0;k<3;k++)dinerTable(r,left+1.381,4.308+k*2.201,0,style,1.875,.798,2,k===1?6:0)
  for(let k=0;k<2;k++)dinerTable(r,right-1.115,4.446+k*2.344,0,style,1.332,.786,2,k===0?2:0)
  dinerTable(r,-.399,6.884,half,{...style,top:maple,back:'none'},3.762,.902,5,24)
  m.box(-.421,h-.104,6.706,.127,.197,front-3.586,0x99221e)
  board(r,t.sign+' wall 1',right-.268,2.054,6.226,.891,1.343,-half)
  r.label('Shawerma mural',left+.205,1.821,6.023,6.599,2.283,half,white,red,'art')
}

function roosters(r:Room,t:Tenant){
  const {m}=r
  const {w,left,right}=shopShell(r,3.272,-3.192,0xb9ac9a,TILE,0xe9dcc5,0x322825,PLASTER)
  const style:Style={...dark,seat:0x962f24,top:0xb8864f,back:'padded',legs:black,dish:'burger'}
  gridLights(r,0,3.336,w,12.995,6,6,0xffe2b8)
  for(let i=0;i<6;i++)pipe(m,[i*2.333-5.923,3.088,-2.56],[i*2.333-5.923,3.088,9.736],.051)
  m.box(-1.577,1.401,-2.95,9.795,2.802,.07,0xb82c1c,33)
  serving(r,-1.723,.122,0,8.088,menuBoards(t.sign,5),0x292421,black,true)
  beverage(r,-5.853,-1.949,0,2)
  r.counter(words('shops-east.counter.order-fried-chicken'),.977,.794,'meal')
  r.counter(words('shops-east.counter.order-a-pizza'),-2.221,.764,'pizza')
  service(r,2.438,-1.168,2.609,half,graphite)
  m.box(2.478,2.043,-1.249,.831,2.012,3.351,0x9d291d,BRICK)
  for(let i=0;i<2;i++)m.box(2.478,2.644-i*.381,-1.249,.912,.278,2.178,black,GLASS)
  for(const s of [-1,1]){
    const x=(right-1.282)*s
    for(let j=0;j<4;j++){
      const z=1.893+j*2.219
      dinerTable(r,x,z,0,style,1.841,.903,2,(j+2*s)%3===0?6:0)
      if(j%2)board(r,t.sign+' wall '+((j-1)/2),s*(right-.205),1.947,z,1.128,1.538,-s*half)
    }
  }
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)dinerTable(r,.476+2.697*i,2.997+2.345*j,0,{...style,seat:black,back:'ladder'},1.753,.84,2,i===1&&j===2?6:0)
  ledge(r,left+3.347,9.684,pi,2.341,3,{...style,top:cream,back:'none',height:.963})
}

function zaika(r:Room,t:Tenant){
  const {m}=r
  const {left,right,w}=shopShell(r,3.105,-3.867,0x978171,LINO,0xcdbfbd,0x231c24,PANEL)
  gridLights(r,0,1.409,w,10.273,3,5,0xfff8f6,1)
  serving(r,-.299,-.931,0,5.442,menuBoards(t.sign,3),graphite,black,true)
  r.counter(words('shops-east.counter.order-a-tandoori-platter'),1.493,-.297,'meal')
  m.box(left+.195,.433,3.168,.164,.849,6.893,0x736365)
  m.box(left+.185,2.732,1.821,.217,.772,4.139,0x998b92)
  m.box(left+.284,2.328,1.821,.102,.038,4.121,0xff64c8,LIGHT)
  board(r,'Good Vibes Only',left+.312,1.558,1.855,3.956,1.297,half,0x513544)
  board(r,'Zaika skyline',left+.193,1.631,5.181,2.282,1.857,half,0x4c3835)
  for(const z of [.923,2.754])board(r,t.sign+' menu '+(z<1?0:2),left+.336,2.734,z,1.581,.684,half)
  r.plant(left+.484,6.347,true,.923)
  const style:Style={...blond,back:'padded',top:0x322b2a,legs:black,seat:0x9f9995,detail:'water'}
  for(let j=0;j<3;j++)dinerTable(r,left+1.428,1.014+j*2.214,0,{...style,seat:j===1?0x4d414a:0xaba7a1},1.413,.764,2,j===0?6:0)
  for(let k=0;k<2;k++){
    const z=1.052+k*2.401
    dinerTable(r,right-.881,z,0,style,1.214,.822,2,k===0?2:0,2)
    for(const f of [-1,1])banquette(r,right-.881,z+f*.715,1.312,f===-1?0:pi,0x544b51,0x695b5c)
  }
}

function vision(r:Room,t:Tenant){
  const {m}=r
  const {left,right,w}=shopShell(r,3.109,-3.984,0x988777,LINO,0xe9e5de,0xede9df,PANEL)
  gridLights(r,0,1.379,w,10.249,4,6,0xf8fcff,1)
  const rim=0x777775,cabinet=0x999996
  const glasses=(x:number,y:number,z:number,s:number)=>{
    const color=[0x4d3830,0x6d6b62,0x353542,0x181919][s%4]
    for(const f of [-1,1]){
      m.box(x+.041*f,y,z,.072,.043,.012,color)
      m.box(x+.041*f,y,z+.002,.064,.034,.014,s%3?0xdfd4bf:0x453d3a,s%3?GLASS:PAINT)
      m.box(x+.074*f,y+.009,z-.036,.006,.009,.084,color)
    }
    m.box(x,y+.009,z,.025,.008,.008,color)
  }
  // Backlit eyewear boards on the long wall. The free-standing dark
  // Oakley case divides two white consultation tables.
  for(let j=0;j<4;j++){
    const x=left+.353,z=-2.421+2.064*j
    m.frame(x,0,z,half,()=>{
      m.box(0,.414,0,2.041,.827,.457,cabinet)
      m.box(0,.821,0,2.076,.071,.487,white)
      m.box(0,1.554,-.107,2.024,1.364,.192,0xf7dfb5)
      m.box(0,2.241,-.024,2.049,.127,.36,rim)
      m.box(0,2.171,.05,2.033,.018,.18,0xffecc4,LIGHT)
      for(const s of [-1,1])m.box(.995*s,1.526,-.103,.045,1.482,.259,rim)
      for(let k=0;k<6;k++){
        const y=.912+k*.196
        m.box(0,y,0,1.962,.019,.157,rim)
        for(let p=0;p<6;p++)glasses((p-2.5)*.31,y+.057,.058,j*4+p+k)
      }
    })
    r.block(x,z,2.046,.507,half,2.302)
  }
  for(const z of [.129,3.728]){
    const x=.431
    m.box(x,.764,z,.741,.058,2.418,white)
    for(const u of [-1,1])m.box(x,.38,z+u*1.169,.742,.726,.062,white)
    r.block(x,z,.773,2.412,0,.793,false)
    r.prop('swivel',x+.584,z,-half)
    r.seat(x+.584,z,-half)
    r.block(x+.584,z,.511,.503,0,.789,false)
    r.prop('pot',x,.845+z,0,.803,.654)
    for(let j=0;j<3;j++)glasses(x+.159,.832,z-.48+j*.193,j)
  }
  for(const z of [1.902,-1.823]){
    const x=.484
    m.frame(x,0,z,half,()=>{
      m.box(0,.425,0,.916,.847,.752,z>0?cabinet:graphite)
      m.box(0,1.482,-.272,.927,1.316,.133,slate)
      for(const s of [-1,1])m.box(.439*s,1.532,.012,.054,1.331,.68,slate)
      for(let j=0;j<5;j++){
        const y=.93+j*.225
        m.box(0,y,.02,.815,.031,.57,rim)
        for(let i=-1;i<=1;i++)glasses(i*.252,y+.082,.199,i+j+2)
      }
      m.box(0,2.201,0,.919,.267,.751,z>0?rim:black)
      r.label(z>0?'OAKLEY':'SUNGLASSES',0,2.205,.382,.784,.184,0,z>0?rim:black,white)
    })
    r.block(x,z,.951,.794,half,2.319)
  }
  wallBrand(r,t,.055,2.211,-3.775,4.282,.711)
  board(r,'Eye chart',right-.214,1.892,2.63,.754,1.114,-half)
  for(let j=0;j<3;j++)r.bench('seat-blue',right-.643,3.849+j*.818,-half)
  r.patron('counter',.899,-3.23,.381)
}
function proteinShelf(r:Room,x:number,z:number,a:number,w:number,h:number,rows:number,both=false){
  const {m}=r
  const n=Math.floor(w/.251),d=w/n
  const colours=[0x9e181c,0x1b2a39,0xf1f0e2,0xe2b455,0x337694,0x212023,0x9b9396]
  m.frame(x,0,z,a,()=>{
    m.box(0,h*.5,0,w,h,.081,slate)
    for(let j=0;j<rows;j++){
      const y=.123+j*(h-.18)/rows
      m.box(0,y,both?0:.169,w,.048,both?.742:.393,silver,STEEL)
      for(const s of both?[-1,1]:[1]){
        for(let i=0;i<n;i++){
          const u=(i+.5-n/2)*d,c=colours[(j*2+Math.floor(i/3))%7]
          m.post(u,y+.026,.214*s,.239,.102,c,9,.111,PAINT)
          m.post(u,y+.271,.214*s,.029,.099,black,9)
          m.box(u,y+.127,.318*s,.144,.051,.013,c===0xf1f0e2?graphite:white)
        }
      }
    }
  })
  r.block(...local(x,z,a,0,both?0:.16),w+.023,both?.746:.434,a,h)
}
function supplements(r:Room,t:Tenant){
  const {w,left,right}=shopShell(r,3.172,-4.127,0xb2adaa,TILE,0xe5e3dd,white,PANEL)
  gridLights(r,0,1.279,w,10.684,3,4,0xfafcff,1)
  for(const s of [-1,1])for(let k=0;k<2;k++)proteinShelf(r,s*(right-.196),-.409+3.328*k,-half*s,3.183,2.053,5)
  for(const x of [-1.189,1.177])proteinShelf(r,x,1.881,half,3.625,1.328,3,true)
  service(r,-.331,-2.248,4.458,0,0x193c7d,black)
  r.prop('register',.913,-2.138,0,.993)
  r.counter(words('shops-east.counter.pick-up-a-shake'),.919,-1.516,'drink')
  r.patron('counter',.827,-3.124,.187)
  wallBrand(r,t,0,2.021,-3.916,4.369,.953)
  beverage(r,left+.952,5.541,half,1)
  r.m.box(-1.434,.394,5.034,1.129,.781,.979,0x162c4d)
  r.block(-1.434,5.034,1.154,.992,0,.873)
  for(let j=-1;j<=1;j++)r.m.post(-1.434+j*.263,.789,5.023,.331,.124,j?red:black,11,.112)
}

function molly(r:Room,t:Tenant){
  const {m}=r,h=3.317
  const {left,right,w}=shopShell(r,h,-5.842,0x7d5135,LINO,0x683a2c,0x33231e,BOARD)
  const green=0x1e4932,bar=0x503225,copper=0xb0753b,brass=0xb59446
  for(let k=0;k<6;k++)m.box(-5.664+k*2.271,h-.078,.576,.164,.191,12.915,bar,WOOD)
  gridLights(r,0,.54,w,12.89,4,6,0xffd589)
  for(let j=0;j<8;j++){
    const z=-4.812+j*1.532
    m.box(left+.148,.759,z,.079,1.516,1.514,bar,BOARD)
    m.box(left+.205,1.531,z,.162,.136,1.534,copper,WOOD)
    if(j>0&&j<7)board(r,t.sign+' wall '+j%3,left+.229,2.231,z,.814,1.081,half)
  }
  const x=3.861,legacy=captureBar(r)
  service(r,x,.103,9.269,-half,bar,walnut)
  for(let k=0;k<17;k++)m.box(x-.445,.467,-4.264+k*.548,.118,.831,.099,copper,WOOD)
  for(let k=0;k<6;k++){
    const z=-3.759+k*1.519
    m.box(right-.332,1.645,z,.418,2.704,1.457,0x332327,BOARD)
    for(let j=0;j<4;j++){
      const y=.813+j*.411
      m.box(right-.492,y,z,.442,.051,1.483,walnut,WOOD)
      for(let i=0;i<8;i++){
        const v=z+(i-3.5)*.168,c=[0x552519,green,0x805227,0x29351c][(k+j+i)%4]
        m.post(right-.565,y+.029,v,.217,.057,c,7,.052,GLASS)
        m.post(right-.565,y+.248,v,.088,.023,c,7,.023,GLASS)
        m.box(right-.621,y+.143,v,.022,.073,.079,0xffdda7)
      }
    }
    m.box(right-.668,2.296,z,.043,.092,1.369,0xffcb75,LIGHT)
    if(k%2)legacy.keep(()=>board(r,t.sign+' wall 0',right-.677,2.747,z,1.093,.661,-half))
  }
  for(const z of [-2.69,1.734])m.frame(x,1.008,z,-half,()=>tapware(m,-.491,0,0,5,brass))
  legacy.end()
  r.prop('register',x-.048,3.921,-half,.983,.84)
  r.patron('counter',4.794,3.391,-half)
  r.patron('counter',4.868,-1.162,-half+.234)
  r.counter(words('shops-east.counter.order-fish-and-chips'),x-.629,3.867,'meal')
  r.counter(words('shops-east.counter.order-a-ginger-ale'),x-.609,-1.328,'drink')
  legacy.resume()
  const finishPubRail=tableGroup(r,'pubRail',x,-.493,-half)
  for(let k=0;k<9;k++){
    if(k===3)continue
    const z=-3.837+k*.836
    m.post(2.991,.037,z,.631,.048,black,7)
    m.post(2.991,.021,z,.046,.234,graphite,10)
    m.post(2.991,.613,z,.093,.226,0x6a2021,14,.224,UPHOLSTERY)
    r.block(2.991,z,.452,.452,0,.701,false)
    if(k===5||k===1)r.patron('dining',2.991,z,half,.215)
    else r.seat(2.991,z,half,.215)
  }
  legacy.end()
  legacy.finish()
  finishPubRail()
  const style:Style={...dark,back:'cross',dish:'pub',top:0x75412a,seat:walnut,detail:'placard'}
  for(const x of [-4.736,-1.445])for(let j=0;j<3;j++){
    if(x<-3&&j===2)continue
    const z=-.446+j*2.365
    dinerTable(r,x,z,0,style,1.89,.921,2,j===1?6:0)
    r.lamp(x,z,0xffdd88,.259,2.305)
  }
  for(let i=0;i<2;i++)dinerTable(r,1.446+i*3.175,5.964,0,style,1.912,.89,2,i?10:0)
  // The music corner has its own low platform, upright microphone and
  // fretboard details. A selection on the adjacent jukebox plays a riff.
  m.box(-3.411,.157,-4.11,5.177,.313,2.899,bar,BOARD)
  r.block(-3.411,-4.11,5.186,2.911,0,.479,false)
  m.box(-3.407,1.725,-5.637,5.165,2.776,.106,green,SLATS)
  r.label('Molly’s shield',-3.421,2.08,-5.569,1.68,1.66,0,green,white,'shop')
  for(const x of [-5.413,-1.482]){
    m.box(x,.892,-4.128,.665,1.207,.668,black)
    for(const y of [.639,1.183])m.tube([x,y,-3.804],[x,y,-3.777],.254,.237,0x3b3835,18)
  }
  m.post(-3.259,.319,-3.233,1.489,.017,black,6)
  m.tube([-3.259,1.782,-3.233],[-3.591,1.969,-3.145],.017,.019,slate,7)
  m.tube([-3.535,1.948,-3.166],[-3.696,1.979,-3.114],.035,.043,silver,8)
  m.post(-4.322,.303,-4.664,.153,.277,mahogany,12)
  for(const [y,rad] of [[.607,.276],[.937,.196]])m.tube([-4.317,y,-4.581],[-4.317,y,-4.414],rad,rad,copper,13)
  m.box(-4.317,1.337,-4.466,.107,.929,.113,brown,WOOD)
  for(let i=0;i<10;i++)m.box(-4.317,1.109+i*.046,-4.401,.088,.007,.016,brass)
  const u=.042,v=-3.618
  m.box(u,.758,v,1.094,1.509,.671,0x5a251d,WOOD)
  for(const s of [-1,1])m.box(u+s*.461,.775,v+.341,.044,1.342,.052,0xffac45,LIGHT)
  m.box(u,.604,v+.35,.748,.578,.056,black,SLATS)
  for(let k=0;k<6;k++)m.box(u+(k-2.5)*.115,1.142,v+.341,.103,.253,.04,k%2?green:0xdda75d)
  r.label('MUSIC',u,1.411,v+.351,.773,.147,0,0x162817,0xffe199)
  r.block(u,v,1.125,.765,0,1.529)
  const [a,b]=r.world(u,v+.495)
  r.activity.interact(a,r.y,b,words('shops-east.action.play-the-jukebox'),note=>{
    for(const [k,f] of [220,329.63,392,440,493.88,440,392,329.63,293.66,220].entries()){
      note(f,.086,k===9?.91:.245,k*.146)
      if(k%3===0)note(f/2,.071,.428,k*.146)
    }
  },1.862)
}
const easternInteriors:Record<number,(r:Room,t:Tenant)=>void>={
  [XIANG]:xiang,[KISMET]:kismet,[SOUPER]:hotPotRoom,[QING]:hotPotRoom,[AUNTY]:aunty,
  [SHAW]:shawerma,[ROOSTER]:roosters,[MOLLY]:molly,[ZAIKA]:zaika,[VISION]:vision,[POPEYE]:supplements
}
export function eastInterior(r:Room,t:Tenant){
  const build=easternInteriors[t.id]
  if(!build)return false
  build(r,t)
  return true
}
