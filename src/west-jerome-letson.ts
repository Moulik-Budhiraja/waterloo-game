import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {local} from './geo.ts'
import {BOARD,CARPET,LIGHT,PLASTER,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {pi,half,iron,trim,cream} from './west-shell.ts'
import {locked,partition,storey,residenceDoors} from './west-college.ts'
import {commonRoom,softSeat,vend,notice,panelLights,cafeRow} from './west-furnish.ts'
import {fourSeats} from './west-jerome-residence.ts'
import {television} from './west-tv.ts'
import {kitchenette} from './west-grebel-lobby.ts'
import {roundTable,trays} from './west-grebel-dining.ts'
import {dryer} from './west-laundry.ts'

import {light} from './park-club-kit.ts'
import {sjCommunity,louisOutline,finnOutline} from './west-jerome-plan.ts'
import type {Room} from './room.ts'

const oak=0x926644,walnut=0x644329,white=0xe8e8df,green=0x225b49,grey=0x595956
function soup(r:Room,x:number,z:number,a:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.467,0,3.547,.927,.767,0x939793,STEEL)
    m.box(0,.948,.038,3.586,.071,.844,0xdbd9c6,STONE)
    for(let j=-1;j<=1;j++){
      const u=j*.983
      m.post(u,.975,0,.274,.248,0x373831,14,.271,STEEL)
      m.post(u,1.249,0,.031,.272,trim,14,.194,STEEL)
      m.post(u,1.28,0,.053,.044,iron,7,.066,STEEL)
      for(let i=0;i<6;i++)m.post(u+.393,.985+.042*i,.211,.057,.11,white,10,.124)
    }
    r.label('SOUP',0,1.961,-.383,1.393,.316,0,green,cream)
  })
  r.block(x,z,3.564,.843,a,1.299)
  r.counter(boardText('city.counter.get-a-bowl-of-soup'),...local(x,z,a,.084,.581),'bowl')
}

function serving(r:Room){
  const {m}=r
  // The stainless hot serving line wraps across the north end, behind
  // the room with the long skylight. Visitors can circle the salad island.
  r.zone('The Servery',38.168,-23.609,17.631,11.876)
  partition(r,[40.681,-34.034],[51.824,-34.034],0xd5d0c2,TILE)
  locked(r,42.493,-33.937,0,'KITCHEN',grey)
  partition(r,[38.514,-31.112],[38.514,-28.486],white)
  partition(r,[38.514,-28.486],[33.227,-28.486],white)
  trays(r,45.679,-31.973,0,6.817,'main')
  trays(r,48.922,-27.743,-half,4.222,'dessert')
  trays(r,39.465,-23.123,pi,5.863,'salad')
  soup(r,35.569,-27.924,0)
  kitchenette(r,30.826,-26.909,0,4.529,true)
  m.frame(29.391,0,-21.047,half,()=>{
    m.box(0,.472,0,3.511,.938,.787,grey,STEEL)
    for(const j of [-1,0,1]){
      const u=j*1.083
      m.box(u,1.436,-.077,1.005,1.104,.597,iron)
      m.box(u,1.372,.23,.926,.711,.116,grey)
      for(const i of [-1,0,1]){
        m.box(u+.245*i,1.536,.337,.164,.281,.179,[0xc94031,0xcb7a33,0x38749e][i+1])
        m.box(u+.245*i,1.329,.308,.049,.154,.048,iron)
      }
    }
  })
  r.block(29.391,-21.047,3.53,.821,half,1.997)
  r.counter(words('west-jerome-letson.counter.fill-a-cup'),29.969,-21.212,'drink')
  r.label('THE SERVERY',39.538,2.496,-20.174,3.756,.426,0,green,cream)
  m.box(39.538,2.604,-20.264,5.58,.466,.108,iron,STEEL)
  panelLights(r,39.193,-24.162,5,3,3.059,3.061)
  panelLights(r,46.07,-31.275,3,2,3.056,2.31)
}

export function letsonHall(r:Room){
  storey(r,sjCommunity,2.775,0xcbaa83,BOARD)
  const {m}=r
  r.zone('Letson Community Centre',33.47,12.893,10.476,3.762)
  r.zone('Dining hall',37.038,-4.442,16.103,23.71)
  // The folding tables leave a through aisle from the south doors
  // and a cross aisle between the window bays and the serving area.
  for(const [i,x] of [30.22,33.555,36.99].entries())for(let j=0;j<10;j++){
    if(i===1&&j===9)continue
    roundTable(r,x,-17.132+3.244*j,0x57534c)
  }
  for(const x of [40.413,43.931])for(let j=0;j<4;j++)roundTable(r,x,-16.543+j*3.377,0x57534c)
  for(let i=0;i<6;i++){
    const z=-15.527+i*5.624
    for(const x of [29.399,37.583])light(m,x,2.622,z,1.015,.313)
    if(i<3){
      m.post(38.907,0,z,2.774,.163,white,10,.163,PLASTER)
      r.block(38.907,z,.326,.326,0,r.h)
      light(m,42.294,2.731,z,4.286,1.015)
    }
    m.box(33.374,2.722,z,4.596,.064,2.488,0xfff8e9,LIGHT)
    for(const s of [-1,1])m.box(33.374+s*2.291,2.629,z,.131,.242,2.606,white,STEEL)
  }
  notice(r,28.247,10.083,3.67,half,'Residence dining')
  serving(r)
}

// Louis Hall has nine suites. The common floor contains a compact
// shared kitchen, laundry and living room. Each suite door stays shut.
export function louisHall(r:Room){
  const {m}=r
  storey(r,louisOutline,3.038,0xbcada4,TILE)
  residenceDoors(r,74.879,35.064,28.452,-half,5)
  residenceDoors(r,68.82,25.084,8.482,half,2)
  partition(r,[59.661,29.325],[68.82,29.325])
  residenceDoors(r,68.82,38.893,10.758,half,2)
  partition(r,[59.661,33.515],[68.82,33.515])
  partition(r,[64.972,44.271],[68.82,44.271])
  r.zone('Louis Hall',65.471,31.426,10.701,3.936)
  notice(r,62.363,29.488,3.284,0,'Graduate residence')
  kitchenette(r,71.783,21.317,0,5.06)
  m.box(74.168,1.044,23.109,.941,2.097,.906,trim,STEEL)
  r.block(74.168,23.109,.926,.935,0,2.114)
  fourSeats(r,71.842,25.891,.413,0x937555)
  r.zone('Shared kitchen',71.846,23.552,5.833,6.737)
  commonRoom(r,71.697,35.338,0,0x8f7869)
  television(r,71.814,38.772,pi,1.175)
  partition(r,[70.268,38.943],[73.142,38.943],oak,WOOD)
  r.zone('Common room',72.026,37.59,5.856,9.195)
  softSeat(r,70.167,31.05,-.327,0x8c6b54)
  softSeat(r,72.911,31.05,.287,0x8c6b54)
  r.divider(71.858,44.248,6.105,pi,white,-.947,true,r.h,'Laundry')
  for(let j=0;j<4;j++)dryer(r,66.189+j*.892,50.38,pi,j===2)
  cafeRow(r,72.179,48.401,0,3,0xcb985d,grey,true)
  r.zone('Laundry',69.729,46.387,9.188,6.278)
  panelLights(r,71.963,33.056,2,6,2.829,3.933)
  panelLights(r,69.611,47.316,3,1,3.057,0)
  panelLights(r,64.217,31.537,3,1,3.011,0)
}

export function finnLobby(r:Room){
  const {m}=r
  storey(r,finnOutline,3.115,0xd2cec0,TILE)
  residenceDoors(r,60.936,7.716,42.989,0,11,white)
  residenceDoors(r,47.651,10.618,16.423,pi,4)
  residenceDoors(r,74.327,10.618,16.247,pi,4)
  partition(r,[55.862,10.618],[55.862,16.19],white)
  partition(r,[66.204,10.618],[66.204,16.19],white)
  r.zone('J. R. Finn Residence',60.971,12.264,9.972,7.665)
  r.zone('Residence corridor',71.233,9.165,41.973,2.772)
  m.horizontal(60.863,.011,14.787,3.687,2.368,0x53534d,CARPET)
  for(const k of [-1,1]){
    const x=k>0?66.065:56.016,a=k>0?-half:half
    notice(r,x,12.791,2.795,a,'Residence Life')
    locked(r,x,15.296,a,k<0?'1101':'1102',walnut)
    for(let i=0;i<2;i++)softSeat(r,x-.664*k,12.511+i*1.13,a,0x725549)
    locked(r,60.936+21.302*k,9.131,a,'STAIRS')
  }
  vend(r,58.821,15.55,pi,false)
  panelLights(r,60.978,9.128,12,1,3.379,0)
  panelLights(r,61.044,13.397,3,1,3.136,0)
}
