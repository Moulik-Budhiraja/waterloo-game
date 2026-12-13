import {local,boxRing,inRing,type Pt} from './geo.ts'
import {BOARD,PANEL,BRICK,CARPET,LIGHT,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import {amber,cup,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
import {kiosk} from './venues.ts'
import {hanging,desk,studyCluster,core} from './library.ts'
import {studyBooth,board} from './classroom.ts'
import {dinerTable,ledge} from './dining.ts'
import {bulletin,greatHall,multiplex} from './great-hall.ts'
import {commonFloors} from './union-floors.ts'
import {east,inEast,expansionAngle as ea,upper,third} from './union-plan.ts'
import {recreation} from './pac-east.ts'
import {gallery,lounge,basement} from './student-rooms.ts'
import type {Room} from './room.ts'

const dark=0x24272a,wall=0xd4d2cb,Maple=0xcc9c66
function bomber(r:Room) {
  const m=r.m
  r.zone('Study Lounge 1123',-50.006,25.605,29.041,17.283)
  r.carpet(-50.084,24.201,28.152,14.891,0x915e42,0,BOARD)
  r.carpet(-58.663,32.755,14.401,4.318,0x88573d,0,BOARD)
  r.carpet(-41.121,33.716,10.683,4.201,0x875039,0,BOARD)
  r.divider(-51.329,16.824,27.456,pi,0x6c665e,6.145,false,r.h,'STUDY LOUNGE')
  r.divider(-37.601,19.393,5.142,half,0x746b61)
  r.divider(-65.083,25.771,17.928,half,0xb8b5ad,-3.031)
  r.divider(-34.748,28.623,13.477,half,0x736f68)
  for(const x of [-64.584,-35.414])m.box(x,1.637,26.487,.328,3.275,9.815,0x826a58,BRICK)
  m.box(-50.214,3.278,24.251,29.433,.147,14.617,0xbbb8ac,PANEL)
  for(let j=0;j<6;j++)for(let k=0;k<3;k++){
    const x=-62.246+j*4.937,z=19.735+4.797*k
    m.post(x,3.147,z,.066,.191,0xfff3cb,12,.197,LIGHT)
    m.box(x+.552,3.169,z,.496,.076,.548,0x575757,SLATS)
  }
  // The old campus pub has long runs of counter-height black ladderback chairs.
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const x=-58.326+6.79*j,z=21.943+i*4.631
    dinerTable(r,x,z,0,{top:0x37332f,seat:0x252020,legs:0x252120,edge:0x9e6537,height:1.049,detail:'placard',dish:'burger',back:'ladder'},5.141,1.134,7,i===0&&j===1?39:j===0?2:0)
  }
  for(const v of [23.691,28.28,32.63])r.pod(-38.329,v)
  for(let i=0;i<3;i++)r.bench('sofa-black',-51.539+i*1.874,30.08,pi)
  m.box(-50.512,1.549,31.427,3.796,3.103,.282,0x635244,BRICK)
  m.box(-50.512,2.147,31.22,2.586,1.559,.126,0x0c0d0d)
  r.label('THE BOMBER',-50.512,2.151,31.149,2.448,1.292,pi,0x111615,0xf2d395,'uw')
  r.block(-50.512,31.427,3.824,.304,0,3.064)
  kiosk(r,'SmashBites',-57.581,33.248,pi,6.913,3.768,0x262324,false,true)
  kiosk(r,'The Bomber',-44.05,33.616,pi,4.747,3.244,0x282e32)
  m.box(-57.52,3.694,16.631,3.73,.376,.552,0x6e482c,WOOD)
  for(const s of [-1,1])m.box(-57.52+s*1.063,1.775,16.688,.473,3.502,.527,0x8d5841,BRICK)
  hanging(r,'The Bomber',-57.525,16.239,pi,2.615,3.022,0x232224,ivory)
}
function westWing(r:Room) {
  const {m}=r
  r.zone('SLC Ring Road entrance',-78.743,14.597,10.51,4.205)
  r.carpet(-80.358,14.711,6.441,3.729,0x414349)
  r.carpet(-56.391,14.651,41.941,4.184,0x9d9890,0,TILE)
  r.divider(-52.768,12.377,17.509,0,0xcbc2af)
  r.divider(-79.334,12.391,8.412,0,wall,-.174,true,r.h,'FLOCK STOP')
  r.divider(-74.966,5.691,13.412,half,wall)
  r.divider(-79.177,-1.226,8.481,0,wall)
  r.zone('Flock Stop',-79.943,5.562,8.749,13.347)
  for(const x of [-82.887,-75.627])for(let j=0;j<5;j++)r.prop('market',x,1.249+1.199*j,x< -80?half:-half)
  for(const x of [-82.887,-75.627])r.block(x,3.742,.603,6.1,0,1.862)
  for(const x of [-80.421,-78.283])r.shelf(x,3.379,5,half,'market')
  desk(r,-76.674,9.034,3.996,-half,'FLOCK STOP',0x558487)
  for(let j=0;j<3;j++)r.bench(j===1?'vend':'drinks',-82.977,8.344+1.128*j,half)
  r.label('FLOCK STOP',-79.621,3.321,12.489,4.759,.779,0,0x183853,0xbad6d4,'shop')
  r.divider(-80.284,17.313,10.844,pi,wall,.612,true,r.h,'Tim Hortons')
  r.zone('Tim Hortons',-78.197,26.745,16.422,19.079)
  r.divider(-69.259,26.722,18.796,half,wall,6.39,true,r.h,'Tim Hortons')
  r.divider(-72.121,17.322,5.785,pi,wall,NaN,false)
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
  r.bench('drinks',-71.088,11.575,0)
  r.bench('vend',-72.307,11.575,0)
  hanging(r,'Great Hall   ›',-73.034,14.914,-half,3.312,3.471)
  r.prop('bin',-82.036,12.955)
  r.patron('browse',-77.585,29.369,3.232)
}
function frontDesk(r:Room){
  const m=r.m
  r.zone('Turnkey Desk',-66.61,-10.335,9.469,4.279)
  desk(r,-66.782,-12.641,7.312,0,'Turnkey Desk',0x6b4a36,2)
  m.box(-66.779,1.822,-14.644,7.013,3.637,.177,0x544b3d,WOOD)
  r.block(-66.779,-14.644,7.012,.181,0,3.75)
  for(let j=0;j<14;j++){
    const x=-69.948+j*.479
    for(let k=0;k<4;k++)m.box(x,1.37+k*.403,-14.458,.438,.368,.172,k%2?0x2d2f31:0x43474a)
  }
  r.label('WUSA',-66.813,2.876,-14.264,2.917,.563,0,0x243e55,ivory,'shop')
  core(r,-54.716,-19.694,6.494,9.299,0,'MEETING ROOMS')
  core(r,-72.393,-20.443,8.394,6.968,0,'WUSA SERVICES')
  r.bench('vend',-58.312,-23.526,-half)
  r.bench('drinks',-58.312,-22.213,-half)
  r.divider(-65.618,-19.978,6.318,half,wall,-1.616,true,r.h,'WUSA')
  r.divider(-74.815,-11.653,9.759,half,wall,1.396,true,r.h,'CAMPUS SERVICES')
  r.divider(-71.705,-6.76,6.186,0,wall,0)
  r.divider(-72.769,-1.925,4.091,0,wall,-.278)
  r.divider(-58.445,-14.098,4.156,0,wall)
  r.divider(-39.844,-17.113,6.293,0,wall,0,true,r.h,'WUSA')
  r.divider(-42.977,-22.876,11.651,half,wall)
  r.divider(-37.418,-23.22,11.714,half,wall,-3.529,true,r.h)
  for(let j=0;j<2;j++)r.pod(-40.109,-21.787-4.581*j)
  for(let j=0;j<4;j++)r.bench('workstation',-33.886,-21.137-2.281*j,-half)
  for(let i=0;i<3;i++)r.bench('seat-grey',-48.006,-21.144-i*1.163,half)
  core(r,-49.711,-17.883,3.012,8.402,0,'WASHROOMS')
  bulletin(r,-53.738,-14.877,4.524)
  r.patron('browse',-65.226,-11.477,2.927)
  r.patron('talk',-61.996,-8.667,-2.11)
  hanging(r,'Turnkey Desk   /   Ring Road',-34.79,-10.371,half,3.985,3.237)
  hanging(r,'PAC   /   Food court',-48.51,-10.681,-half,3.31,3.188)
  hanging(r,'Bike Centre',-80.842,-14.201,pi,2.337,3.414)
}
function brubakers(r:Room) {
  const {m}=r
  r.zone('Brubakers Food Court',-3.727,-7.111,28.755,10.072,-.254)
  const names=['Pizza Pizza','Masala','Shawarma Hub','Quesada','Subway','Teriyaki Experience','Smokehouse']
  const colors=[0xec7136,0x9e2c32,0x734029,0x973238,0x176b43,0x9c1d28,0x6d3b35]
  const stalls=[
    [-13.496,-13.742,-.257,4.036],[-9.746,-12.627,-.319,3.811],[-6.325,-11.211,-.308,3.457],
    [-2.811,-10.082,-.219,3.625],[.947,-9.334,-.158,3.934],[4.414,-8.959,.047,3.336],[7.522,-9.861,.522,3.348]
  ]
  for(const [i,[x,z,a,w]] of stalls.entries()){
    kiosk(r,names[i],x,z,a,w,3.118,colors[i],false,i%3===0)
    m.frame(x,0,z,a,()=>{
      m.box(0,3.938,-.371,w+.068,1.93,2.591,0xe8c899,WOOD)
      m.box(0,3.682,1.039,w+.133,.132,1.109,0xfff3db,PLASTER)
      m.box(0,3.623,1.424,w-.182,.041,.074,0xffdfb4,LIGHT)
    })
  }
  core(r,-16.239,-17.117,10.279,3.092,0,'FOOD SERVICES',wall)
  hanging(r,'BRUBAKERS',-3.238,-6.21,-.302,4.793,3.772,dark,amber)
  for(let i=0;i<3;i++){
    const x=-29.135+2.764*i
    r.column(x,10.324+i*.681,0xb9b4ab,.327,true)
  }
  // Outside the old Bomber, the three WUSA counters face the new food hall.
  for(let i=0;i<3;i++){
    const z=18.055+5.686*i
    const title=['Chaska','Wok Stop','Smarty Pants'][i]
    kiosk(r,title,-29.934,z,half,5.632,3.764,[0xb51d27,0xe59930,0x4773ae][i],false,i!==1)
    m.box(-30.021,4.163,z,3.976,1.592,5.68,0xcb9f71,WOOD)
    r.zone(title,-27.941,z,6.76,5.651)
  }
  for(const [x,z] of [[-28.014,-9.784],[-28.62,-1.057],[-28.137,6.075],[-19.614,-6.025],[-9.34,2.814]]){
    r.column(x,z,0xb5b3a9,.323,true)
  }
  r.patron('browse',-13.778,-10.689,3.091)
  r.patron('browse',1.814,-5.746,2.772)
  r.patron('browse',-26.386,18.11,-1.875)
  hanging(r,'Marketplace   ↓',-30.134,-4.213,0,3.284,3.158)
  hanging(r,'MPR   /   Great Hall',-30.045,12.961,0,3.249,3.293)
}
function diningRing(r:Room){
  const m=r.m
  const X=-11.391,Z=49.632
  const center=east(X,Z)
  r.zone('SLC Marketplace',...center,23.29,30.253,ea)
  for(let j=0;j<26;j++){
    const a=pi*j/13
    const [x,z]=local(...center,ea+a,0,-9.363)
    m.box(x,4.625,z,2.332,.554,.33,0xdcdad3,PLASTER,ea+a)
    m.box(x,4.311,z,2.327,.092,.203,0xfff9dd,LIGHT,ea+a)
    if(j%5===0)r.column(x,z,0xc2c2ba,.323,true)
  }
  for(let j=0;j<7;j++)for(let i=0;i<4;i++){
    const u=-4.414-i*4.791,v=35.647+j*4.636
    const [x,z]=east(u,v)
    if(!r.inside(x,z,2.61)||x< -23.994||z<4.08||i===2&&j===3)continue
    const k=i+j
    r.pod(x,z,ea)
    if(k%4===0)r.patron('dining',...local(x,z,ea,.491,.711),ea+pi)
    if(k%3===0)cup(m,x+.569,.761,z-.287)
  }
  for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    const x=-19.477+i*5.354,z=5.871+j*4.739
    const [u,v]=inEast(x,z)
    if(u>-21.011&&v>33.391||v<32.157||!r.fits(x,z,2.781,2.296,0,.689,false))continue
    r.pod(x,z)
  }
  for(let j=0;j<5;j++){
    const [x,z]=east(-1.649,37.453+6.078*j)
    ledge(r,x,z,ea-half,4.377,6,{top:0xdbb584,seat:0x393e41,back:'none'},j%2?2:-1)
  }
  const [x,z]=east(-3.116,50.016)
  m.frame(x,0,z,ea,()=>{
    for(let i=0;i<30;i++)m.box(i*.151-2.324,4.756,0,.072,.286,29.929,Maple,WOOD)
    for(let j=0;j<7;j++)m.box(0,4.609,4.48*(j-3),3.192,.067,.058,0xfff7d6,LIGHT)
  })
  for(const t of [-1,1]){
    for(let i=0;i<3;i++){
      const p=east(-7.592,30.607+3.444*t*2.75)
      const [x,z]=local(...p,ea,-3.409*i,(i-1)*.482)
      if(t===1||!r.fits(x,z,3,2.34,ea,.71,false)||x>4.473)continue
      r.pod(x,z,ea)
    }
  }
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const [x,z]=east(-6.981-i*4.124,23.28+3.548*j)
    if(j===2&&i===0||i===2&&j===0||!r.fits(x,z,3,2.08,ea,.11,false))continue
    r.pod(x,z,ea)
  }
}
function eastLobby(r:Room){
  const {m}=r
  const pos=east(-6.198,5.989)
  r.zone('SLC Atrium',...pos,19.761,26.419,ea)
  for(const v of [-4.311,1.758,7.812,13.854,19.886]){
    const [x,z]=east(-9.805,v)
    m.post(x,0,z,third-.198,.383,0xc9c6bd,16,.382,STONE)
    r.block(x,z,.786,.786,ea,third)
  }
  for(const v of [-4.21,10.511,16.021]){
    const [x,z]=east(-.871,v)
    ledge(r,x,z,ea-half,4.195,6,{top:0xc59260,seat:0x282627,back:'none'},v>11?2:-1)
  }
  const [x,z]=east(-6.104,9.312)
  m.frame(x,0,z,ea,()=>{
    for(let k=-2;k<=2;k++){
      m.box(1.593*k,9.222,0,.064,.075,29.57,0xfffef2,LIGHT)
      m.box(1.594*k+.108,9.242,0,.043,.062,29.579,0x919697)
    }
  })
  for(let i=0;i<4;i++){
    const [x,z]=east(-17.633,-2.099+i*4.96)
    if(i===0||i===2)continue
    r.column(x,z,0xe0ded7,.298,true)
  }
  for(const v of [-8.086,16.995,26.155]){
    const [x,z]=east(-5.484,v)
    hanging(r,v<0?'PAC    ↑':'Brubakers    ↑',x,z,v<0?ea:ea+pi,3.711,3.634)
  }
  r.patron('talk',...east(-5.974,5.283),ea+.14)
  r.patron('talk',...east(-6.391,6.37),ea+pi-.05)
  r.patron('browse',...east(-11.74,-2.023),ea+.32)
}
export function slc(r:Room) {
  commonFloors(r)
  if(r.level===0)basement(r)
  if(r.level===1||r.level===2)greatHall(r)
  if(r.level===1){
    westWing(r);bomber(r);multiplex(r);frontDesk(r)
    brubakers(r);diningRing(r);eastLobby(r)
  }
  if(r.level===2)gallery(r)
  if(r.level===3)lounge(r)
  if(r.level===1||r.level===2)recreation(r)
}
