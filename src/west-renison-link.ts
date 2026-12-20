import {label as words} from './things/localized-text-system/city.ts'
import {CARPET,LIGHT,STEEL,TILE,WOOD} from './mesh.ts'
import {half,pi,iron,trim,cream} from './west-shell.ts'
import {cup} from './furniture.ts'
import {locked,partition,residenceDoors,staffCounter} from './west-college.ts'
import {notice,panelLights,softSeat} from './west-furnish.ts'
import {hanging,kitchenette} from './west-grebel-lobby.ts'
import {renOffices} from './west-renison-academic.ts'
import type {Room} from './room.ts'

const wall=0xe6ded1,green=0x2f7657,yellow=0xe5b054,gray=0x514d4a,ochre=0xd99e48
const north=22.527,corridor=27.572,south=30.329
function desk(r:Room){
  const m=r.m
  r.zone('Moose Tracks Connection Desk',1.451,28.348,7.724,1.565)
  partition(r,[-2.517,north],[-2.517,corridor],yellow)
  partition(r,[5.443,north],[5.443,corridor],yellow)
  // A separate display on each side of the opening gives the connection
  // desk its recognizable yellow frame and hand-lettered green notice.
  for(const k of [-1,1]){
    const x=1.454+k*2.487
    m.box(x,1.391,corridor,2.988,2.785,.137,yellow)
    m.box(x,1.284,corridor+.085,2.063,2.418,.085,cream)
    m.box(x,1.283,corridor+.131,1.939,2.276,.061,0x666872)
    for(let j=0;j<4;j++){
      m.box(x,.596+.603*j,corridor+.191,1.942,.044,.055,trim,STEEL)
      for(let i=-1;i<=1;i++){
        const c=[0xffded0,0xbbce87,0xccbcda,0x858abd,0xb9dfce,0xf3cf7d][(j*3+i+1)%6]
        const y=.343+.597*j,u=x+i*.536
        m.face(u,y,corridor+.194,.434,.462,c)
        m.face(u,y+.116,corridor+.195,.341,.091,iron)
        for(let p=0;p<4;p++)m.face(u,y-.018-p*.041,corridor+.198,.256,.013,0x756958)
      }
    }
    r.block(x,corridor,2.981,.392,0,2.795)
  }
  m.box(1.454,2.616,corridor,7.93,.453,.192,yellow)
  m.box(1.454,2.653,corridor+.158,3.707,.34,.143,green)
  r.label('MOOSE TRACKS',1.454,2.658,corridor+.234,2.918,.29,0,green)
  m.box(1.454,.483,26.998,2.087,.964,.831,0xb19977,WOOD)
  m.box(1.454,1.044,27.038,2.14,.138,.918,0xe6dac6)
  r.label('RENISON',1.454,.571,27.423,1.48,.365,0,0xbea888,0x217253)
  r.prop('display',.875,26.987,pi,1.115)
  cup(m,2.014,1.11,27.257)
  r.block(1.454,27.003,2.184,.951,0,1.137)
  r.patron('counter',.958,26.248,0)
  r.block(.958,26.248,.524,.443,0,1.741,false)
  r.counter(words('west-renison-link.counter.buy-a-snack'),1.47,27.781,'snack')
  m.box(1.546,1.02,23.403,6.789,2.017,.479,0xa77b50,WOOD)
  for(let i=0;i<3;i++)for(let j=0;j<9;j++){
    const x=-1.247+j*.694,y=.401+i*.625
    m.box(x,y,23.738,.661,.516,.206,[0xb99263,0x795f40,0xb48456,0x8c6d47][(3*i+j)%4],WOOD)
    m.face(x-.053,y+.092,23.847,.241,.109,cream)
  }
  r.block(1.546,23.48,6.882,.831,0,2.016)
  // Counter staff have space to move behind the desk. The service
  // boundary stays closed to the public.
  partition(r,[4.051,25.817],[5.442,25.817],wall)
  locked(r,4.735,25.986,0,'Staff')
  panelLights(r,1.467,24.972,3,2,2.482,2.169)
}
function couch(r:Room,x:number,z:number,a:number,c:number){
  r.prop('sofa-grey',x,z,a)
  r.block(x,z,1.652,.839,a,.938,false)
  r.m.frame(x,0,z,a,()=>{
    r.m.box(0,.757,-.165,1.441,.393,.096,c)
    for(let j=-2;j<=2;j++)r.m.box(.285*j,.753,-.111,.032,.399,.012,0xceaf94)
    for(const y of [.597,.893])r.m.box(0,y,-.107,1.439,.037,.013,cream)
  })
}
function lowTable(r:Room,x:number,z:number,a=0){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,.426,0,1.472,.062,.73,0x836047,WOOD)
    for(const k of [-1,1])for(const i of [-1,1])m.box(k*.649,.211,i*.276,.055,.414,.051,iron,STEEL)
    m.box(0,.127,0,1.328,.045,.611,0x5f4939,WOOD)
  })
  r.block(x,z,1.464,.73,a,.467,false)
}
function inclusion(r:Room){
  const m=r.m
  partition(r,[19.448,north],[19.448,corridor],0x70a995)
  r.divider(12.446,corridor,14.019,0,wall,2.226,true,r.h,'REN 1401')
  r.label('LINK INCLUSION LOUNGE',9.123,1.778,corridor+.133,3.733,.557,0,green)
  m.horizontal(12.431,.011,25.036,13.718,4.791,0x9b8a76,CARPET)
  m.horizontal(17.14,.019,25.089,4.413,4.639,0xc8c4b6,TILE)
  m.box(5.583,1.395,25.064,.097,2.805,4.989,ochre)
  kitchenette(r,18.822,25,-half,3.581)
  r.counter(words('west-renison-link.counter.get-a-drink'),18.273,24.584,'drink')
  couch(r,6.168,24.642,half,0x50596a)
  lowTable(r,7.682,24.693,half)
  for(const k of [-1,1]){
    softSeat(r,8.782,24.75+k*.652,-half,gray)
    hanging(r,[5.697,24.651+k*.516],half,.792,.724,k===1?0xb86646:0x378175)
  }
  m.post(6.115,.026,26.648,1.697,.016,iron,8)
  m.post(6.115,.011,26.648,.053,.189,iron,10)
  m.post(6.115,1.492,26.648,.414,.271,0xe7c695,10,.228,LIGHT)
  r.block(6.115,26.648,.223,.217,0,1.736,false)
  couch(r,10.742,26.866,pi,0x4e6953)
  lowTable(r,11.878,25.277)
  for(const x of [11.132,12.271])softSeat(r,x,23.384,0,gray)
  for(const x of [15.518,16.521])softSeat(r,x,23.324,0,0xb68054)
  r.plant(13.713,23.231)
  r.plant(15.884,26.812)
  panelLights(r,12.733,25.082,4,1,3.346,0)
  r.zone('Link Inclusion Lounge',12.453,25.041,13.776,4.862)
}
function upper(r:Room){
  partition(r,[-2.516,22.536],[-2.516,corridor],wall)
  r.divider(2.392,corridor,9.837,0,wall,-1.863,true,3.345,'REN 2304')
  partition(r,[7.316,22.527],[7.316,corridor],wall)
  staffCounter(r,3.901,25.876,0,4.159,'Housing Office',0x8b5e40)
  for(const x of [-1.662,-.526])softSeat(r,x,23.382,0,0x815847)
  notice(r,2.009,north+.152,3.153,0,'Housing')
  r.zone('Housing Office',2.352,25.051,9.676,4.929)
  residenceDoors(r,17.876,corridor,21.121,0,7)
  residenceDoors(r,12.961,south,30.98,pi,10)
  panelLights(r,2.451,25.177,3,1,2.787,0,3.316)
  r.zone('Residence hallway',12.811,28.933,30.446,2.855)
}
function parkingLobby(r:Room){
  renOffices(r,[3.651,south],pi,12.324,3,'Social Work')
  renOffices(r,[22.225,south],pi,12.336,3,'Offices')
  for(const x of [9.813,16.057])partition(r,[x,south],[x,35.024],wall)
  r.zone('Link entrance',12.923,32.597,6.132,4.632)
  r.m.horizontal(12.941,.011,33.711,3.884,2.576,0x645d56,CARPET)
  r.plant(10.551,34.311)
  r.plant(15.347,34.311)
  hanging(r,[9.979,32.136],half,2.275,1.189,0x176449)
  notice(r,15.931,32.159,2.332,-half,'Student Experience')
  panelLights(r,12.934,32.667,2,2,3.179,2.597)
}
export function renLink(r:Room){
  if(r.level!==1&&r.level!==2)return
  const m=r.m
  if(r.level===1){
    desk(r)
    inclusion(r)
    parkingLobby(r)
    r.zone('The Link',13.058,28.863,31.237,2.699)
    partition(r,[24.034,north],[24.034,corridor],wall)
    renOffices(r,[26.253,corridor],0,4.409,1,'Office')
  }else upper(r)
  partition(r,[-2.514,south],[-2.514,35.024],wall)
  partition(r,[28.431,south],[28.431,35.024],wall)
  partition(r,[28.438,24.576],[28.438,corridor],wall)
  for(let j=0;j<9;j++){
    const x=-.991+j*3.453
    m.box(x,r.h-.163,28.941,1.245,.114,.624,trim,STEEL)
    m.box(x,r.h-.219,28.941,1.191,.046,.574,0xfff2d9,LIGHT)
  }
  m.horizontal(12.847,.014,28.957,30.971,2.719,0xbdb4a7,TILE)
}
