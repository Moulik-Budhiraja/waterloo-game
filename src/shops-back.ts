import {label as words} from './things/localized-text-system/city.ts'
import type {Room} from './room.ts'
import {BABA,CONVENIENCE,DINE,FRESH,HERO,HOU,MOM,SLAP,WOK,YUN,type Tenant} from './shops-plan.ts'
import {menuBoards} from './shops-menu.ts'
import {shopShell,gridLights,board,black,white,brown,graphite} from './shoproom.ts'
import {dinerTable,ledge,serving,dark,blond,cream,walnut,type Style} from './dining.ts'
import {BOARD,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD,tint,type Batch} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {beverage,down,vent,LINO,GRANITE} from './takeout.ts'
import {banquette,service} from './foodrow.ts'
import {teaCup} from './tea.ts'
import {shelving} from './shopgoods.ts'

const red=0xc82721,orange=0xe05b23

function pendant(m:Batch,x:number,z:number,h:number,c=white,rad=.222){
  m.post(x,2.338,z,h-2.338,.009,black,6)
  m.post(x,2.158,z,.211,rad,c,16,rad*.445,PAINT)
  m.post(x,2.146,z,.024,rad*.963,0xfff0c9,16,rad*.983,LIGHT)
}
function sign(r:Room,t:Tenant,x:number,y:number,z:number,w:number,h:number,a=0){
  r.label(t.sign,x,y,z,w,h,a,t.back,t.ink,'shop',t.sub)
}
function slaps(r:Room,t:Tenant){
  const h=3.124,{m}=r
  const {front,left,right,w}=shopShell(r,h,.059,0xa8a196,TILE,0xf6f3ec,white,PLASTER)
  const pine=0xcba877,jade=0x135f50
  gridLights(r,0,3.905,w,7.658,3,3,0xfff7e8)
  vent(m,-1.094,5.219,h)
  for(const s of [-1,1]){
    const x=s*(right-.113)
    m.box(x,.639,4.001,.09,1.276,7.794,0xeee9df,TILE)
    m.box(x,1.282,4.001,.151,.052,7.797,pine,WOOD)
    m.box(x,.07,4.001,.157,.14,7.824,0x6f6257)
    for(let j=0;j<21;j++){
      const z=.282+.366*j
      for(let k=0;k<3;k++){
        const angle=(j+k)%2
        m.box(s*(right-.167),.31+.366*k,z,.017,angle?.342:.161,angle?.158:.343,0xf3efe7,PAINT)
      }
    }
  }
  board(r,t.sign+' wall 0',left+.142,2.041,4.136,.763,1.101,half)
  const counter=.013,cw=4.278,z=2.675
  serving(r,counter,z,0,cw,menuBoards(t.sign,3),white,white)
  m.box(counter,.459,z+.412,cw,.917,.082,0xf7f7ef,TILE)
  for(const y of [.115,.727])for(let j=0;j<50;j++)for(let k=0;k<2;k++){
    const x=counter+(j-24.5)*cw/50
    m.box(x,y+.082*k,z+.459,cw/50,.082,.023,(j+k)%2?jade:0xb1dacf)
  }
  m.box(counter,h-.204,z-1.507,cw+.411,.417,.748,white)
  m.box(counter,1.262,.191,cw,2.538,.057,0x685e53,STEEL)
  beverage(r,-1.81,.591,0,1)
  r.counter(words('shops-back.counter.order-a-smash-burger'),1.457,z+.343,'burger')
  const style:Style={...blond,top:pine,seat:pine,legs:black,back:'curve',dish:'burger'}
  for(let i=0;i<3;i++){
    const z=front-1.089-i*1.176
    dinerTable(r,1.809,z,half,style,.867,.723,1,i===1?2:0)
    pendant(m,1.817,z,h)
  }
  m.box(-2.631,.523,2.604,.477,1.045,.511,black)
  m.box(-2.631,1.071,2.604,.498,.071,.53,graphite)
  r.block(-2.631,2.604,.481,.522,0,1.099)
}
function baba(r:Room,t:Tenant){
  const {m}=r,h=3.089
  const {w,left,right}=shopShell(r,h,-2.779,0x795547,LINO,0xe2ba6f,white,PLASTER)
  gridLights(r,0,2.573,w,10.142,3,5,0xffe2b0)
  m.box(0,h-.123,3.315,2.951,.267,7.661,ivory)
  for(const s of [-1,1]){
    m.box(s*1.517,h-.112,3.315,.076,.131,7.611,0xffdba1,LIGHT)
    m.box(s*(right-.128),.637,2.591,.071,1.276,10.471,0xb38968,BOARD)
  }
  m.box(0,h-.114,1.353,w,.225,1.341,0xb28a61,BOARD)
  for(let j=0;j<17;j++)m.box(0,h-.235,.736+j*.076,w,.058,.027,brown)
  m.box(right-.141,h/2,.325,.104,h,6.156,0xb08362,BOARD)
  const x=1.142,z=1.098,cw=3.448
  serving(r,x,z,0,cw,menuBoards(t.sign,3),graphite,0xd7c5a0,true)
  // Variegated glass mosaic on the display counter and its back wall.
  const colours=[0xbdb6a3,0x675f55,0x595757,0xdadace,0x3a3936,0xb7a888,0x7d7872]
  for(let j=0;j<28;j++)for(let k=0;k<10;k++){
    const u=x+(j-13.5)*cw/28
    m.box(u,.136+.079*k,z+.418,.119,.076,.042,colours[(j*5+k*3+j*k)%colours.length])
  }
  m.box(.013,1.614,-2.603,5.869,3.029,.099,0x82796f,TILE)
  m.box(x,1.654,z-.018,cw*.818,.077,.464,red)
  r.counter(words('shops-back.counter.order-grilled-chicken'),x+1.174,z+.605,'bowl')
  const style:Style={...dark,top:0xd4bf9c,seat:0x28221c,legs:0x272324,back:'ladder'}
  for(let i=0;i<3;i++){
    const q=1.171+i*1.914
    dinerTable(r,-1.976,q,0,style,1.347,.687,2,[0,6,1][i])
  }
  ledge(r,right-.393,5.718,-half,3.81,4,{...style,back:'none',height:1.034},2)
  ledge(r,left+.362,6.943,half,1.452,2,{...style,back:'none'})
  board(r,t.sign+' wall 0',-1.811,2.134,-2.492,1.861,1.132)
  vent(m,.917,5.376,h)
  r.patron('browse',.066,2.053,pi-.244)
}
function riceNoodles(r:Room,t:Tenant){
  const {m}=r,h=3.646,back=-4.925
  const {left,right,front,w,z,span}=shopShell(r,h,back,0xb5a89a,TILE,0x342d2a,0x151718,SLATS)
  const cardinal=0xc02324
  // Two red-edged illuminated landscape panels run above the dining room.
  for(const x of [-2.878,2.479]){
    m.box(x,h-.293,2.054,4.411,.584,9.827,0x982320)
    m.box(x,h-.596,2.054,4.309,.044,9.682,0x302e31)
    m.box(x,h-.622,2.054,4.132,.019,9.511,0xdde4e9,LIGHT)
    for(let i=0;i<7;i++){
      const u=x+(i-3)*.572
      for(let j=0;j<9;j++){
        const v=2.052+(j-4)*1.052
        const tint=[0xe9eaec,0xdfe3e6,0xc9d1d3,0xbcc4c7,0xf0f3f3][Math.round((Math.sin(j*1.118+i*.6)+1)*2)]
        m.box(u,h-.639-.001*i,v,.618,.009,1.076,tint,PAINT,.09*Math.sin(j+i))
      }
    }
  }
  for(const x of [-5.551,-.253,5.373]){
    m.box(x,h-.109,z,.043,.055,span-.629,0xffdc9c,LIGHT)
    for(let i=0;i<7;i++)down(m,x,z+(i-3)*1.64,h-.134,.068)
  }
  for(const x of [left+.129,right-.129]){
    const a=x<0?half:-half
    m.box(x,1.381,z,.071,2.774,span-.336,cardinal,PLASTER)
    for(let j=0;j<69;j++)m.box(x-Math.sign(x)*.046,1.461,z+(j-34)*.179,.056,2.816,.026,0x941720)
    for(let j=0;j<24;j++){
      const u=x-Math.sign(x)*.082,v=4.459+(j%8-3.5)*.248+(j<8?.133:0),y=1.651+Math.floor(j/8)*.241
      m.tube([u,y,v],[u-Math.sign(x)*.048,y,v],.087,.084,white,12)
    }
    r.label('云尚米线',x-.084*Math.sign(x),2.133,.421,2.331,.724,a,cardinal,white)
  }
  m.box(0,1.418,back+.102,w-.196,2.857,.086,red)
  for(let j=0;j<25;j++)for(let k=0;k<7;k++){
    const u=1.481+j*.163,y=1.269+k*.207
    m.box(u,y,back+.184,.147,.182,.086,(j*3+k)%4===0?cardinal:0xa01f21)
    m.face(u,y,back+.228,.042,.072,0xe76963)
  }
  const seats:Style={top:0xd5c2b1,seat:0xf5f1e9,back:'cross',legs:0xf5f2ef,detail:'water',dish:'soup',wood:false}
  banquette(r,left+.459,3.863,7.433,half,0xb11d21,0x9d1620)
  banquette(r,right-.487,1.632,11.097,-half,0xb11d21,0x9d1620)
  for(let i=0;i<6;i++){
    const q=front-1.456-1.88*i
    if(i<4)dinerTable(r,left+1.161,q,half,seats,1.442,.856,2,[2,6,0,1][i],-1)
    dinerTable(r,right-1.175,q,-half,seats,1.437,.854,2,[0,3,0,6,1,9][i],-1)
  }
  for(let k=0;k<4;k++){
    const q=5.853-k*2.465
    dinerTable(r,.166,q,0,seats,3.562,.819,5,[16,195,10,12][k])
    m.box(.166,1.115,q,3.607,.066,.264,0x392b28,WOOD)
    for(const x of [-1.471,1.824])m.box(x,.911,q,.039,.392,.116,graphite)
  }
  serving(r,-3.573,-2.371,0,4.487,menuBoards(t.sign,2),0x532723,0xb69b83)
  r.counter(words('shops-back.counter.order-rice-noodles'),-2.032,-1.848,'bowl')
  r.counter(words('shops-back.counter.order-braised-chicken'),-4.696,-1.846,'bowl')
}
function diningHall(r:Room,t:Tenant){
  const {m}=r,h=3.253
  const {left,right,w,z,span}=shopShell(r,h,-5.093,0x726356,LINO,0xddd1b9,0x262623,SLATS)
  gridLights(r,0,z,w,span,5,6,0xffdfa6)
  const style:Style={...dark,seat:0x31271f,legs:0x19191a,top:0xcab68f,dish:'soup',detail:'water'}
  for(const s of [-1,1]){
    const a=-s*half
    m.box(s*(right-.153),.594,z,.122,1.198,span-.306,0x805c38,BOARD)
    banquette(r,s*(right-.515),2.724,9.451,a,0x483429,0x5e4030)
    for(let j=0;j<5;j++){
      const v=6.695-j*2.012
      dinerTable(r,s*(right-1.202),v,a,style,1.339,.745,2,[1,9,0,0,2][j],-1)
      m.frame(s*(right-.151),0,v,a,()=>{
        m.box(0,2.066,0,1.683,1.306,.091,0xffe9c6,LIGHT)
        for(let k=0;k<7;k++)m.box(0,1.439+.204*k,.067,1.724,.077,.104,0x56422b,BOARD)
        m.box(0,2.094,.118,.063,1.362,.044,black)
      })
    }
  }
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const x=1.037*s,v=6.624-i*2.372
    dinerTable(r,x,v,0,style,1.428,.812,2,[1,0,4,12][(s+i+4)%4])
    pendant(m,x,v,h,0xc39b66,.296)
  }
  serving(r,-2.65,-2.66,0,5.517,menuBoards(t.sign,3),0x6a4734,0xb79c80)
  r.counter(words('shops-back.counter.order-a-rice-combo'),-.791,-2.074,'bowl')
  m.box(2.817,1.417,-3.998,5.342,2.844,.359,0x735339,WOOD)
  r.wall([.146,-3.998],[right,-3.998])
  board(r,t.sign+' wall 1',2.843,1.722,-3.773,1.996,1.078)
  r.plant(left+.613,7.281)
}
function wokCounter(r:Room,t:Tenant){
  const {m}=r,h=3.133
  const {w,z,span,left,right}=shopShell(r,h,-2.363,0xab9d8c,TILE,0xedeadf,0xf3f2e8,PANEL)
  gridLights(r,0,z,w,span,3,5,0xfff8dc,1)
  const u=-.05,v=.496
  serving(r,u,v,0,5.541,menuBoards(t.sign,4),0x4f211b,red,false)
  m.box(-.429,h-.319,-.544,3.566,.652,1.484,0x646362,STEEL)
  m.box(-.429,h-.564,-.344,3.689,.168,1.294,silver,STEEL)
  for(let i=0;i<4;i++)board(r,t.sign+' wall '+i,right-.121,1.976,2.014+i*1.448,1.101,.829,-half)
  m.box(.129,.617,v+.418,5.249,.382,.044,0x773526,BOARD)
  for(let i=0;i<3;i++)m.box(-2.189+i*.308,.719,v+.456,.171,.248,.071,black)
  for(let i=0;i<3;i++){
    const q=2.28+i*1.98
    dinerTable(r,left+1.046,q,0,{...dark,detail:'box',dish:'soup'},1.276,.72,2,i===1?3:0)
  }
  r.counter(words('shops-back.counter.order-a-barbecue-rice-box'),1.794,1.062,'bowl')
  beverage(r,right-.553,2.12,-half)
}
function hou(r:Room,t:Tenant){
  const {m}=r,h=3.411
  const {left,right,w}=shopShell(r,h,-1.526,0xa59a83,TILE,0xe4e1d9,0x191c1b,PLASTER)
  m.box(.121,h-.176,3.899,w-.865,.335,7.241,0xffeab5,LIGHT)
  for(const s of [-1,1])for(let j=0;j<5;j++)down(m,s*(right-.314),1.58+j*1.304,h)
  m.box(right-.118,.59,4.127,.089,1.182,7.381,0x114f3b,BOARD)
  ledge(r,right-.379,4.444,-half,5.399,6,{...blond,back:'ladder',seat:white,legs:white,dish:'takeout',height:.879},4)
  const dishes=['隆江猪脚饭','招牌卤肉饭','烧鸭饭','卤水鸡饭','猪肘','红烧肉','猪脚双拼','招牌拼饭','烧腊饭']
  for(let i=0;i<dishes.length;i++){
    const v=1.788+i*.661
    r.label(dishes[i],right-.183,1.823+(i%3===0?.313:i%3===2?-.113:.139),v,.56,.414,-half,[0xe7b035,0xe5cca3,red,0x278997][i%4],black)
  }
  serving(r,-.967,1.117,0,3.664,menuBoards(t.sign,2),0x45281d,0x8c5e42)
  m.box(-.83,2.834,.124,4.113,.569,.206,0xaf251a)
  r.label('好记隆江猪脚饭',-.831,2.855,.261,3.846,.448,0,red,black)
  r.counter(words('shops-back.counter.order-pork-hock-rice'),.287,1.657,'bowl')
  r.patron('browse',-.545,2.12,pi+.103)
  r.patron('browse',-1.072,3.08,pi+.196)
  beverage(r,left+.537,4.196,half)
}
function rolls(r:Room,t:Tenant){
  const {m}=r,h=3.042
  const {w,z,span,left,right}=shopShell(r,h,-2.121,0x857467,TILE,0xe0d6bb,0xdddacf,PANEL)
  gridLights(r,0,z,w,span,3,5,0xffedc7,1)
  serving(r,.612,1.217,-half,4.833,menuBoards(t.sign,3),0x413a30,0x918d78,true)
  for(let j=0;j<11;j++)m.box(.174,.501,-.904+j*.426,.056,.696,.366,j%3?0x624330:0x4a382d,WOOD)
  r.counter(words('shops-back.counter.order-a-burrito'),.026,2.849,'meal')
  sign(r,t,-.514,1.922,-1.98,3.32,.838)
  ledge(r,left+.369,1.348,half,4.791,5,{top:walnut,seat:0x4a4f27,legs:black,back:'none',dish:'takeout'},2)
  for(let j=0;j<2;j++)dinerTable(r,left+1.07,4.634+2.062*j,0,{...dark,dish:'takeout'},1.382,.769,2,j?4:0)
  beverage(r,right-.569,6.759,-half,2)
}
function tea(r:Room,t:Tenant){
  const {m}=r,h=3.228
  const {w,z,left,right,span}=shopShell(r,h,-1.315,0xc8bca9,TILE,0xf0e6d3,0xfff8eb,PLASTER)
  gridLights(r,0,z,w,span,3,4,0xffead4)
  m.box(0,h-.275,.431,w,.561,2.968,orange)
  serving(r,-.36,1.234,0,4.913,menuBoards(t.sign,3),white,0xc29c76)
  sign(r,t,-.841,.493,1.638,2.515,.388)
  for(let i=0;i<6;i++)teaCup(m,-1.733+.19*i,.983,1.297,[0xd1e48d,0xb58a5c,0xdd934a][i%3],true)
  r.counter(words('shops-back.counter.order-jasmine-milk-tea'),1.369,1.869,'tea')
  const style:Style={...blond,seat:0xd96221,legs:cream,dish:'coffee'}
  banquette(r,right-.479,5.524,4.259,-half,orange,0xd5a56c)
  for(let j=0;j<3;j++){
    const v=4.07+1.374*j
    dinerTable(r,right-1.128,v,-half,style,.952,.641,1,j===2?1:0,-1)
    pendant(m,right-1.137,v,h,orange)
    board(r,t.sign+' wall '+j,left+.16,1.865,v,.924,1.163,half,white)
  }
  r.plant(left+.515,3.175)
}
function buns(r:Room,t:Tenant){
  const {m}=r,h=3.342
  const {w,z,left,right,span}=shopShell(r,h,-4.132,0xbfad95,TILE,0xf1ecdf,white,PANEL)
  gridLights(r,0,z,w,span,5,5,0xfff3cb,1)
  const x=1.984,q=-1.415
  serving(r,x,q,0,6.59,menuBoards(t.sign,3),0xd9ae7d,0xcfa477)
  for(let j=0;j<5;j++)for(let k=0;k<1+j%3;k++){
    const u=x-2.208+j*.507
    m.post(u,.982+k*.117,q,.111,.243,0xb67c41,18,.241,WOOD)
    m.post(u,1.091+k*.117,q,.011,.249,0x8b5928,18)
    if(k===j%3)for(let i=0;i<7;i++)m.post(u+.147*Math.cos(i*.898),1.103+k*.117,q+.147*Math.sin(i*.898),.055,.061,0xf6e4c1,8,.026)
  }
  sign(r,t,2.11,2.981,-2.572,4.844,.496)
  r.counter(words('shops-back.counter.order-pan-fried-buns'),4.221,-.84,'snack')
  const style:Style={...blond,top:0xc99458,back:'ladder',seat:0xa45938,dish:'takeout'}
  banquette(r,left+.496,2.644,9.38,half,red,0x923a29)
  for(let j=0;j<5;j++){
    const v=6.532-j*1.919
    dinerTable(r,left+1.195,v,half,style,1.414,.832,2,[4,0,9,0,1][j],-1)
    if(j%2===0)board(r,t.sign+' wall '+(j%3),left+.152,2.143,v,1.196,1.091,half)
  }
  for(let j=0;j<3;j++){
    const v=6.48-j*2.404
    dinerTable(r,-1.536,v,0,style,2.542,.832,4,[7,0,196][j])
    pendant(m,-1.532,v,h,red,.234)
  }
  ledge(r,right-.398,5.473,-half,4.19,4,{...style,back:'none'},1)
  beverage(r,5.537,1.163,-half)
}
function convenience(r:Room,t:Tenant){
  const {m}=r,h=3.055
  const {w,z,left,right,span}=shopShell(r,h,-4.846,0xb6afa3,TILE,0xefece6,0xe6e3dc,PANEL)
  gridLights(r,0,z,w,span,3,6,0xf0f9fb,1)
  shelving(r,0,-4.166,0,w-.441,2.177,5,'cold')
  shelving(r,left+.369,1.262,half,9.307,1.911,5,'snacks')
  shelving(r,right-.362,-.611,-half,5.869,1.88,5,'grocery')
  for(const v of [-1.014,2.161])shelving(r,-.237,v,half,2.371,1.459,4,'snacks',true)
  service(r,1.208,5.038,3.327,0,brown,0x886344)
  r.prop('register',.311,5.148,0,.988,.908)
  r.patron('counter',.406,4.205,.183)
  sign(r,t,1.105,.53,5.449,2.143,.374)
  shelving(r,right-.358,3.699,-half,1.731,2.052,5,'toiletries')
  r.counter(words('shops-back.counter.pick-up-a-snack'),.397,5.67,'snack')
  r.counter(words('shops-back.counter.get-a-cold-drink'),-.944,-3.553,'drink')
  r.patron('browse',-1.996,1.211,-half)
}

const designs:Record<number,(r:Room,t:Tenant)=>void>={
  [SLAP]:slaps,[BABA]:baba,[YUN]:riceNoodles,[DINE]:diningHall,[WOK]:wokCounter,
  [HOU]:hou,[FRESH]:rolls,[HERO]:tea,[MOM]:buns,[CONVENIENCE]:convenience
}
export const backInterior=(r:Room,t:Tenant)=>designs[t.id](r,t)
