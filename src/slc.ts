import {lifeMarket} from './life-market.ts'
import {diningRoom} from './life-dining.ts'
import {BOARD,PANEL,BRICK,LIGHT,SLATS,TILE,WOOD} from './mesh.ts'
import {half,ink,ivory,pi} from './furniture.ts'
import {kiosk} from './venues.ts'
import {hanging,desk,core} from './library.ts'
import {dinerTable} from './dining.ts'
import {bulletin,greatHall,multiplex} from './great-hall.ts'
import {commonFloors} from './union-floors.ts'
import {recreation} from './pac-east.ts'
import {ringEntrance} from './life-entrance.ts'
import {gallery,lounge,basement} from './student-rooms.ts'
import type {Room} from './room.ts'

const wall=0xd4d2cb
function bomber(r:Room) {
  const m=r.m
  const oldHeight=r.h
  r.h=2.661
  r.zone('Study Lounge 1123',-50.006,25.605,29.041,17.283)
  r.carpet(-50.084,24.201,28.152,14.891,0x915e42,0,BOARD)
  r.carpet(-58.663,32.755,14.401,4.318,0x88573d,0,BOARD)
  r.carpet(-41.121,33.716,10.683,4.201,0x875039,0,BOARD)
  r.divider(-51.329,16.824,27.456,pi,0x6c665e,6.145,false,r.h,'STUDY LOUNGE')
  r.divider(-37.601,19.393,5.142,half,0x746b61)
  r.divider(-65.083,25.771,17.928,half,0xb8b5ad,-3.031)
  r.divider(-34.748,28.623,13.477,half,0x736f68)
  for(const x of [-64.584,-35.414])m.box(x,1.303,26.487,.328,2.606,9.815,0x826a58,BRICK)
  m.box(-50.214,2.669,24.251,29.433,.147,14.617,0xbbb8ac,PANEL)
  for(let j=0;j<6;j++)for(let k=0;k<3;k++){
    const x=-62.246+j*4.937,z=19.735+4.797*k
    m.post(x,2.516,z,.066,.191,0xfff3cb,12,.197,LIGHT)
    m.box(x+.552,2.537,z,.496,.076,.548,0x575757,SLATS)
  }
  // The old campus pub has long runs of counter-height black ladderback chairs.
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const x=-58.326+6.79*j,z=21.943+i*4.631
    dinerTable(r,x,z,0,{top:0x37332f,seat:0x252020,legs:0x252120,edge:0x9e6537,height:1.049,detail:'placard',dish:'burger',back:'ladder'},5.141,1.134,7,i===0&&j===1?39:j===0?2:0)
  }
  for(const v of [23.691,28.28,32.63])r.pod(-38.329,v)
  for(let i=0;i<3;i++)r.bench('sofa-black',-51.539+i*1.874,30.08,pi)
  m.box(-50.512,1.286,31.427,3.796,2.577,.282,0x635244,BRICK)
  m.box(-50.512,1.611,31.22,2.586,1.559,.126,0x0c0d0d)
  r.label('THE BOMBER',-50.512,1.615,31.149,2.448,1.292,pi,0x111615,0xf2d395,'uw')
  r.block(-50.512,31.427,3.824,.304,0,3.064)
  kiosk(r,'SmashBites',-57.581,33.248,pi,6.913,3.768,0x262324,false,true)
  kiosk(r,'The Bomber',-44.05,33.616,pi,4.747,3.244,0x282e32)
  m.box(-57.52,2.419,16.631,3.73,.376,.552,0x6e482c,WOOD)
  for(const s of [-1,1])m.box(-57.52+s*1.063,1.198,16.688,.473,2.391,.527,0x8d5841,BRICK)
  hanging(r,'The Bomber',-57.525,16.239,pi,2.615,2.322,0x232224,ivory)
  r.h=oldHeight
}
function westWing(r:Room) {
  const {m}=r
  ringEntrance(r)
  const oldHeight=r.h
  r.h=2.661
  r.carpet(-56.391,14.651,41.417,4.184,0x9d9890,0,TILE)
  r.divider(-77.419,17.39,16.944,pi,0xa47850,-6.231,false,r.h,'Tim Hortons')
  r.zone('Tim Hortons',-78.197,26.745,16.422,19.079)
  r.divider(-69.259,26.722,18.796,half,0xb99165,6.39,false,r.h,'Tim Hortons')
  r.carpet(-77.528,26.497,16.877,18.328,0xc9bca8,0,TILE)
  kiosk(r,'Tim Hortons',-77.382,33.959,pi,12.482,4.185,0xa9212b,false,true)
  for(let j=0;j<3;j++){
    r.pod(-83.449,20.629+3.685*j)
    r.pod(-71.789,20.697+3.803*j)
  }
  const queue=0x3a302a
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const x=-77.52+side*1.379,z=22.704+j*1.904
    m.post(x,0,z,.951,.046,queue,9);m.post(x,.009,z,.072,.192,ink,11)
    if(j<3)m.box(x,.91,z+.943,.051,.06,1.902,0x8d2029)
  }
  for(const j of [-1,1])r.wall([-77.52+j*1.379,22.706],[-77.52+j*1.379,28.39],.058,.96,false)
  // The corner of the hall opens directly onto the stair between the
  // notice boards and the café. The landing has a low timber soffit.
  for(const s of [-1,1]){
    const x=-67.135+s*1.101
    m.box(x,1.364,20.587,.191,2.713,6.738,0x8b5e49,BRICK)
    r.block(x,20.587,.191,6.738,0,2.713)
  }
  m.box(-67.135,2.589,17.182,2.312,.184,.283,0x956b4d,WOOD)
  m.box(-70.575,2.557,12.701,6.522,.176,1.334,0x916741,WOOD)
  for(let k=0;k<3;k++)m.post(-68.512-2.117*k,2.437,12.778,.056,.109,0xffcd92,12,.109,LIGHT)
  m.box(-70.554,1.278,11.437,5.347,2.579,.184,0xb98355,WOOD)
  r.block(-70.554,11.437,5.347,.184,0,2.579)
  m.box(-70.554,.092,11.543,5.347,.183,.046,0x483f36,WOOD)
  m.box(-72.021,1.642,11.58,1.812,.945,.097,ink)
  r.label('Campus posters 2',-72.021,1.642,11.637,1.761,.899,0,ink,ivory,'art')
  hanging(r,'Great Hall   ›',-73.034,14.914,-half,3.312,2.231)
  r.patron('browse',-77.585,29.369,3.232)
  r.h=oldHeight
}
function frontDesk(r:Room){
  const m=r.m,oldHeight=r.h
  // Turnkey and Campus Services share the low western ceiling.
  r.h=2.663
  r.zone('Turnkey Desk',-66.61,-10.335,9.469,4.279)
  desk(r,-66.782,-12.641,7.312,0,'Turnkey Desk',0x6b4a36,2)
  m.box(-66.779,1.325,-14.644,7.013,2.631,.177,0x544b3d,WOOD)
  r.block(-66.779,-14.644,7.012,.181,0,r.h)
  for(let j=0;j<14;j++){
    const x=-69.948+j*.479
    for(let k=0;k<4;k++)m.box(x,1.37+k*.403,-14.458,.438,.368,.172,k%2?0x2d2f31:0x43474a)
  }
  r.label('WUSA',-66.813,2.335,-14.264,2.917,.563,0,0x243e55,ivory,'shop')
  core(r,-54.716,-19.694,6.494,9.299,0,'MEETING ROOMS',0xbdb4a6,false)
  core(r,-72.393,-20.443,8.394,6.968,0,'WUSA SERVICES')
  r.bench('vend',-58.312,-23.526,-half)
  r.bench('drinks',-58.312,-22.213,-half)
  r.divider(-65.618,-19.978,6.318,half,wall,-1.616,true,r.h,'WUSA')
  r.divider(-74.815,-11.653,9.759,half,wall,1.396,true,r.h,'CAMPUS SERVICES')
  r.divider(-71.705,-6.76,6.186,0,wall,0)
  r.divider(-72.769,-1.925,4.091,0,wall,-.278)
  r.divider(-58.445,-14.098,4.156,0,wall)
  core(r,-49.711,-17.883,3.012,8.402,0,'WASHROOMS')
  r.h=oldHeight
  r.divider(-39.844,-17.113,6.293,0,wall,0,true,r.h,'WUSA')
  r.divider(-42.977,-22.876,11.651,half,wall)
  r.divider(-37.418,-23.22,11.714,half,wall,-3.529,true,r.h)
  for(let j=0;j<2;j++)r.pod(-40.109,-21.787-4.581*j)
  for(let j=0;j<4;j++)r.bench('workstation',-33.886,-21.137-2.281*j,-half)
  for(let i=0;i<3;i++)r.bench('seat-grey',-48.006,-21.144-i*1.163,half)
  bulletin(r,-53.738,-14.877,4.524)
  r.patron('browse',-65.226,-11.477,2.927)
  r.patron('talk',-61.996,-8.667,-2.11)
  hanging(r,'Turnkey Desk   /   Ring Road',-34.79,-10.371,half,3.985,3.237)
  hanging(r,'PAC   /   Food court',-48.51,-10.681,-half,3.31,2.357)
  hanging(r,'Bike Centre',-80.842,-14.201,pi,2.337,3.414)
}
function studentCounters(r:Room){
  const {m}=r
  // Outside the old Bomber, the three WUSA counters face the new food hall.
  for(let i=0;i<3;i++){
    const z=18.055+5.686*i
    const title=['Chaska','Wok Stop','Smarty Pants'][i]
    kiosk(r,title,-29.934,z,half,5.632,3.764,[0xb51d27,0xe59930,0x4773ae][i],false,i!==1)
    m.box(-30.021,4.163,z,3.976,1.592,5.68,0xcb9f71,WOOD)
    r.zone(title,-27.941,z,6.76,5.651)
  }
  r.patron('browse',-26.386,18.11,-1.875)
  hanging(r,'Marketplace   ↓',-30.134,-4.213,0,3.284,3.158)
  hanging(r,'MPR   /   Great Hall',-30.045,12.961,0,3.249,3.293)
}
export function slc(r:Room) {
  commonFloors(r)
  if(r.level===0)basement(r)
  if(r.level===1||r.level===2)greatHall(r)
  if(r.level===1){
    westWing(r);bomber(r);multiplex(r);frontDesk(r)
    studentCounters(r);lifeMarket(r);diningRoom(r)
  }
  if(r.level===2)gallery(r)
  if(r.level===3)lounge(r)
  if(r.level===1||r.level===2)recreation(r)
}
