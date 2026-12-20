import {label as words} from './things/localized-text-system/city.ts'
import {local} from './geo.ts'
import {LIGHT,PANEL,STEEL,WOOD} from './mesh.ts'
import {bookcase} from './field-guides.ts'
import {half,pi,trim,iron,cream} from './west-shell.ts'
import {locked,partition,staffCounter} from './west-college.ts'
import {panelLights,writingBoard,softSeat} from './west-furnish.ts'
import {hanging,oval} from './west-grebel-lobby.ts'
import {book,cup} from './furniture.ts'
import type {Room} from './room.ts'

const parchment=0xe6dfd0,oak=0xba946f,plum=0x796d73,green=0x506450
function round(r:Room,x:number,z:number){
  const m=r.m
  m.post(x,.723,z,.047,.779,0xdfcca9,18,.769,WOOD)
  m.post(x,.049,z,.674,.056,iron,8,.052,STEEL)
  m.post(x,.006,z,.046,.412,0x838680,12,.38,STEEL)
  r.block(x,z,1.314,1.314,0,.768,false)
  for(let i=0;i<4;i++){
    const a=i*half+.023
    const p=local(x,z,a,0,-1.057)
    r.prop('chair-grey',...p,a)
    r.block(...p,.465,.459,a,.938,false)
    if(r.rnd()<.156){
      r.patron('study',...p,a)
      r.prop('laptop',...local(x,z,a,0,-.476),a+pi,.766)
    }else r.seat(...p,a)
  }
  if(r.rnd()<.453)book(m,x+.031,.777,z+.038,.363,green)
}

// The tall reading bay terminates in the two windows that face the
// approach loop. The study carrels follow the outer wall, with round
// tables behind them and double-sided stacks on the opposite side.
function reading(r:Room){
  const {m}=r
  for(let j=0;j<4;j++){
    const z=-16.689+j*3.061
    r.bench('carrel',17.322,z,-half)
    r.bench('carrel',17.322,z+1.129,-half)
  }
  for(const x of [10.331,13.858])for(const z of [-15.94,-12.241,-8.116])round(r,x,z)
  for(const x of [13.911,15.193,16.469])r.bench('carrel',x,-2.588,pi)
  r.plant(17.479,-18.381,true,1.306)
  r.plant(13.591,-5.616)
  const height=5.64
  m.box(13.036,height+.074,-10.527,10.011,.142,17.392,0xf6f2eb,PANEL)
  for(const z of [-18.521,-15.224,-11.928,-8.632,-5.328,-2.435]){
    m.box(13.073,height-.226,z,9.051,.127,.151,trim,STEEL)
    m.box(13.073,height-.298,z,9.036,.039,.144,0xfff1d3,LIGHT)
    for(const k of [-1,1])m.post(13.073+k*3.986,height-.243,z,.246,.017,trim,5)
  }
  // Group rooms either side of the library entrance.
  partition(r,[-5.362,-15.881],[.312,-15.881],parchment)
  for(const [v0,v1,name] of [[-15.881,-12.334,'Study 1'],[-10.361,-4.959,'Study 2']] as const){
    const v=(v0+v1)/2
    r.divider(.312,v,v1-v0,half,parchment,0,true,r.h,name)
    const side=v0< -14?v1:v0
    partition(r,[-5.36,side],[.312,side],parchment)
    oval(r,-2.626,v,v0< -14?1.888:2.714,v0< -14?.861:1.103,v0< -14?4:6)
    writingBoard(r,-5.191,v,2.209,half)
    panelLights(r,-2.522,v,2,1,2.738,0)
    r.zone(name,-2.556,v,5.647,v1-v0)
  }
  r.zone('Reading room',13.113,-11.591,9.361,14.697)
}

export function renLibrary(r:Room){
  const {m}=r
  const x=-5.362
  r.divider(x,-10.42,10.922,-half,parchment,-.932,true,r.h,'Library')
  m.box(x-.108,2.624,-11.372,.073,.386,3.037,green)
  r.label('LUSI WONG LIBRARY',x-.154,2.619,-11.372,2.769,.319,-half,green)
  partition(r,[x,-4.959],[5.137,-4.959],parchment)
  r.divider(9.041,-4.959,7.811,0,parchment,NaN,true,r.h)
  partition(r,[12.943,-4.959],[12.943,-1.734])
  partition(r,[.306,-15.881],[.306,-18.879],parchment)
  partition(r,[.306,-18.879],[-1.941,-18.879],parchment)
  r.carpet(9.167,-12.068,17.492,14.193,plum)
  r.carpet(-2.494,-10.409,5.511,10.846,plum)
  r.carpet(15.562,-3.367,4.865,3.126,plum)
  // Reception looks back down the central aisle toward both study rooms.
  staffCounter(r,2.268,-11.704,-half,3.312,'Library',oak)
  for(let j=0;j<5;j++)r.bench('workstation',.846+j*1.467,-20.373,0)
  for(let j=0;j<5;j++)r.bench('workstation',9.06+j*1.591,-18.523,0)
  for(let j=0;j<6;j++){
    const z=-17.514+2.212*j,x=j===2||j===3?6.284:4.842,n=j===2||j===3?3:5
    r.shelf(x,z,n)
    bookcase(r,x,z,0,n*1.2,.603)
  }
  reading(r)
  panelLights(r,4.226,-11.876,2,5,3.427,3.114)
  panelLights(r,3.861,-20.268,2,1,3.31,0)
  r.zone('Lusi Wong Library',6.238,-12.416,23.686,15.227)
}

export function ministry(r:Room){
  const wall=-12.897,v=-7.476
  r.divider(wall,v,13.386,half,parchment,-.829,true,r.h,'1108')
  partition(r,[-18.563,-.782],[wall,-.782],parchment)
  partition(r,[-18.563,-14.169],[wall,-14.169],parchment)
  partition(r,[-18.563,-10.752],[wall,-10.752],parchment)
  for(const x of [-16.871,-14.304])locked(r,x,-10.636,0,x< -16?'1108 A':'1108 B')
  r.carpet(-15.726,-5.722,5.478,9.755,0x8c7c70)
  hanging(r,[-18.422,-5.869],half,2.531,1.131,0x386467)
  for(const k of [-1,0,1]){
    softSeat(r,-17.693,-5.967+k*1.14,half,0x63584b,1.029)
    softSeat(r,-15.893+k*1.083,-1.553,pi,0x58756c,.99)
  }
  const {m}=r
  m.box(-15.776,.421,-4.441,1.467,.094,1.148,oak,WOOD)
  for(const k of [-1,1])for(const s of [-1,1])m.box(-15.776+.554*k,.194,-4.441+.453*s,.074,.39,.074,iron)
  r.block(-15.776,-4.441,1.472,1.173,0,.472,false)
  book(m,-15.687,.475,-4.467,.089,0x846650)
  m.box(-17.984,.444,-9.118,.781,.898,2.557,oak,WOOD)
  m.box(-17.984,.926,-9.118,.849,.086,2.613,iron)
  for(const k of [-1,1]){
    m.post(-18.086,.964,-9.491+.214*k,.483,.154,trim,9,.167,STEEL)
    m.box(-17.919,1.182,-9.491+.214*k,.087,.137,.054,iron)
    cup(m,-17.832,.969,-8.375+.144*k)
  }
  r.block(-17.984,-9.118,.864,2.615,0,1.484)
  r.label('COFFEE & TEA',-18.424,1.848,-9.118,1.817,.242,half,green,cream)
  r.counter(words('west-renison-library.counter.pour-tea'),-17.224,-8.331,'tea')
  r.counter(words('west-renison-library.counter.pour-coffee'),-17.224,-9.444,'coffee')
  panelLights(r,-15.778,-5.864,2,3,2.831,3.159)
  r.zone('Luscott Ministry Centre',-15.747,-5.689,5.494,9.821)
}
