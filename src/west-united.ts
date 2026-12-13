import type {Room} from './room.ts'
import {BRICK,CARPET,LIGHT,PANEL,PLASTER,SLATS,STEEL,TILE,WOOD} from './mesh.ts'
import {boxRing,inRing,local,type Ring} from './geo.ts'
import {guard,returnStair} from './stairs.ts'
import {theatre,projection} from './theatre.ts'
import {light} from './park-club-kit.ts'
import {uRise,uDown,uFirst,uSecond,uLower,uAtrium,uCeiling} from './west-united-plan.ts'
import {commonRoom,notice,panelLights,softSeat,writingBoard} from './west-furnish.ts'
import {locked,partition,residenceDoors,storey} from './west-college.ts'
import {cream,iron,half,pi,trim,wood} from './west-shell.ts'
import {unitedHall} from './west-united-hall.ts'
import {watson} from './west-watson.ts'

const lowWell=boxRing(-6.748,3.932,4.274,5.808,0),greenWell=boxRing(2.251,22.517,3.433,5.672,0)
const auditorium:Ring=[[23.654,-9.087],[23.654,8.953],[41.394,8.953],[41.394,-9.087]]
const beige=0xc5b69d,mahogany=0x7d4e33,alumni=0x782b3c

function stairs(r:Room){
  if(r.level!==0){
    returnStair(r,-6.748,6.841,0,2.112,3.913,1.863,uRise,1,true)
    if(r.level===1){
      partition(r,[-6.748,6.849],[-4.614,6.849],0x8f5c40,BRICK)
      locked(r,-5.725,6.958,0,'',0x765439)
    }else guard(r,-7.804,0,6.841,2.145,0,trim,.091)
    r.elevator(-8.197,14.669,half,false,[1,2],'United College')
  }
  if(r.level!==2){
    returnStair(r,2.251,25.338,0,1.692,3.872,1.807,uDown,0)
    if(r.level===0){
      partition(r,[2.251,25.346],[3.947,25.346],0x8caa32)
      locked(r,3.023,25.454,0,'')
    }else guard(r,1.405,0,25.338,1.713,0,trim,.091)
    r.elevator(10.612,29.986,-half,false,[0,1],'Green Wing')
  }
}

function lectureHall(r:Room){
  const upper=r.level===2,m=r.m
  const height=uRise+3.539
  // The 250-seat layout and raked floor are specified by Conference
  // Services. Bank widths and the row pitch are fitted to the surveyed bay.
  theatre(r,{from:[32.517,-4.185],to:[32.517,8.953],rise:uRise,rows:10,lower:1,
    aisle:1.136,banks:[12,13],pitch:.565,steps:2,seatScale:.956,skirt:0x695a4c,tag:'UTD 105'})
  if(!upper){
    partition(r,[23.654,-9.151],[23.654,-7.463],0xc6b59f)
    partition(r,[23.654,-5.703],[23.654,9.063],0xc6b59f)
    partition(r,[23.654,9.001],[41.407,9.001],0xc6b59f)
    m.box(23.654,3.03,-6.58,.175,1.761,1.823,0xc6b59f,PLASTER)
    m.box(32.548,height*.5,-9.041,17.672,height,.194,0x995c3c,SLATS)
    m.slab(auditorium,height,cream,PANEL,[],true)
    m.horizontal(32.535,.009,-6.611,17.652,4.727,0x8b806e,CARPET)
    r.block(32.508,-8.875,9.641,.571,0,5.768)
    projection(r,32.499,-8.775,0,8.343,3.425,4.181,'UTD 105',[26.627,-6.391])
    for(const x of [25.258,39.853])writingBoard(r,x,-8.904,2.585,0)
    m.box(27.281,.591,-7.21,1.411,1.169,.854,mahogany,WOOD)
    m.box(27.281,1.174,-7.21,1.531,.061,.957,iron)
    r.prop('display',27.159,-7.178,0,1.214)
    r.block(27.281,-7.21,1.51,.971,0,1.593)
    for(const x of [23.784,41.233]){
      const side=x<30?1:-1
      for(let j=0;j<6;j++){
        const z=-6.884+j*2.697
        m.box(x,5.119,z,.102,2.235,2.564,j%2?beige:mahogany,SLATS)
        m.box(x+.063*side,5.578,z,.067,.244,1.369,0xffedd2,LIGHT)
      }
    }
    for(let j=0;j<5;j++){
      const z=-6.157+3.078*j
      m.box(32.474,height-.342,z,17.548,.529,.213,iron,STEEL)
      for(const x of [26.899,32.547,38.186])light(m,x,height-.699,z,4.912,.127)
    }
    r.zone('Lecture hall',32.589,-6.435,17.7,5.38)
    r.label('EXIT',23.747,2.581,-6.562,.904,.245,half,0x1f6542)
  }else{
    partition(r,[23.654,-9.116],[23.654,8.99],0xcbbca8)
    r.wall([41.391,-8.992],[41.391,8.917],.122)
    r.wall([23.706,-8.992],[41.393,-8.992],.122)
    // A full-height glass entrance hall opens to the rear balcony.
    guard(r,32.141,0,12.589,14.767)
    guard(r,24.733,0,14.463,3.744,half)
    guard(r,18.913,0,16.336,11.599)
    guard(r,13.129,0,18.095,3.536,half)
    panelLights(r,32.684,10.864,4,1,4.289,0)
    r.label('UTD 105',22.079,2.65,8.241,1.364,.354,-half,mahogany)
    r.zone('UTD 105',32.17,10.452,17.992,3.103)
  }
  partition(r,[41.414,-1.773],[41.414,-9.116],beige)
  locked(r,41.297,-3.894,-half,'')
}

function uphill(r:Room){
  r.m.horizontal(-4.524,.012,-20.054,71.712,3.621,0x958467,CARPET)
  // The through passage reaches both stair towers. The residence
  // entrances along it do not expose individual rooms.
  residenceDoors(r,-4.582,-21.966,71.749,0,22)
  residenceDoors(r,-24.546,-18.239,31.761,pi,10)
  residenceDoors(r,15.389,-18.239,31.811,pi,10)
  partition(r,[-40.562,-21.97],[-40.562,-24.397],beige)
  partition(r,[31.367,-21.97],[31.367,-24.397],beige)
  for(const x of [-42.082,32.872]){
    partition(r,[x-1.509,-22.454],[x+1.509,-22.454],beige)
    locked(r,x,-22.342,0,'Stairs',mahogany)
    light(r.m,x,r.h-.131,-20.556,1.357,.352)
  }
  partition(r,[-8.481,-14.425],[-8.481,-18.211],beige)
  partition(r,[-.657,-14.425],[-.657,-18.211],beige)
  for(const z of [-14.496,-18.495])r.m.box(-4.573,3.365,z,7.793,.537,.211,wood,WOOD)
  for(const x of [-30.932,-4.589,21.813]){
    r.m.box(x,2.944,-20.165,2.727,.414,.1,alumni)
    for(const a of [0,pi])r.label('West Wing',x,2.943,-20.165+.053*Math.cos(a),2.261,.315,a,alumni)
  }
  panelLights(r,-4.9,-20.088,18,1,3.847,0)
  panelLights(r,-4.527,-13.936,2,2,3.616,3.714)
  notice(r,-8.325,-15.965,2.337,half,'West Wing')
  r.zone('West Wing',-4.937,-20.726,78.818,10)
}

function lower(r:Room){
  storey(r,uLower,uDown-.213,0xa3a296,CARPET,[],[greenWell])
  r.headroom=(x,z)=>inRing(x,z,greenWell)?uDown+3.474:r.h
  partition(r,[.052,19.291],[11.196,19.291],beige)
  partition(r,[.069,19.318],[.069,31.355],beige)
  partition(r,[11.213,19.268],[11.213,25.559],beige)
  partition(r,[.139,25.437],[.139,32.455],beige)
  const a=-pi/6
  const q=(x:number,z:number)=>local(.047,32.436,a,x,z)
  residenceDoors(r,...q(4.269,11.393),21.122,a+half,6,beige)
  residenceDoors(r,...q(8.292,11.393),21.122,a-half,6,beige)
  partition(r,q(0,.832),q(4.269,.832),beige)
  partition(r,q(8.292,.832),q(12.22,.832),beige)
  partition(r,q(0,21.954),q(4.269,21.954),beige)
  partition(r,q(8.292,21.954),q(12.22,21.954),beige)
  for(let j=0;j<6;j++){
    const [x,z]=q(6.213,2.567+3.611*j)
    light(r.m,x,r.h-.121,z,1.438,.378)
  }
  partition(r,q(.064,26.417),q(7.506,26.417),0x778227)
  locked(r,...q(4.321,26.309),a+pi,'Stairs')
  for(const x of [1.138,2.328])softSeat(r,...q(x,25.644),a+pi,alumni)
  panelLights(r,6.261,30.556,2,2,5.763,3.276)
  panelLights(r,7.796,22.822,2,2,3.348,3.116)
  commonRoom(r,7.578,22.389,0,0x616970)
  r.plant(4.901,20.387)
  notice(r,6.871,19.459,2.349,0,'Green Wing')
  writingBoard(r,11.034,22.357,2.703,-half)
  r.zone('Green Wing',0,39.106,37.555,43.588)
}

function first(r:Room){
  storey(r,uFirst,uRise-.213,0xbfa486,TILE,[greenWell],[lowWell,auditorium],uCeiling)
  r.headroom=(x,z)=>inRing(x,z,lowWell)||inRing(x,z,auditorium)||inRing(x,z,uAtrium)?uRise+3.484:r.h
  partition(r,[-10.697,-.939],[1.023,-.939],beige)
  lectureHall(r)
  watson(r)
}

function second(r:Room){
  storey(r,uSecond,3.659,0xc1ad99,TILE,[lowWell,auditorium],[auditorium])
  r.headroom=(x,z)=>z>21.882?2.743:r.h
  r.m.slab([[-35.703,21.951],[-35.703,33.095],[-2.083,33.095],[-2.083,31.311],[.052,31.311],[.052,21.951]],
    2.743,cream,PANEL,[],true)
  uphill(r)
  partition(r,[.032,25.435],[11.225,25.435],0x965e3c,WOOD)
  partition(r,[.032,25.435],[.032,31.334],beige)
  lectureHall(r)
  unitedHall(r)
}

export function unitedInterior(r:Room){
  if(r.level===0)lower(r)
  else if(r.level===1)first(r)
  else second(r)
  stairs(r)
}
