import type {Room} from './room.ts'
import {BRICK,CARPET,LIGHT,PANEL,PLASTER,SLATS,STEEL,TILE,WOOD} from './mesh.ts'
import {boxRing,inRing,type Ring} from './geo.ts'
import {guard,flight,returnStair} from './stairs.ts'
import {theatre,projection} from './theatre.ts'
import {light} from './park-club-kit.ts'
import {uRise,uDown,uFirst,uSecond,uThird} from './west-united-plan.ts'
import {aqua,cafeRow,commonRoom,notice,panelLights,softSeat,writingBoard} from './west-furnish.ts'
import {locked,partition,residenceDoors,storey} from './west-college.ts'
import {cream,iron,half,pi,trim,wood} from './west-shell.ts'
import {unitedHall} from './west-united-hall.ts'
import {watson} from './west-watson.ts'

const lowWell=boxRing(-6.748,3.932,4.274,5.808,0),highWell=boxRing(-2.437,-5.13,2.684,9.256,0)
const auditorium:Ring=[[23.654,-9.087],[23.654,8.953],[41.394,8.953],[41.394,-9.087]]
const beige=0xc5b69d,mahogany=0x7d4e33,alumni=0x782b3c

// The two stairs have independent openings. The return stair goes down
// from the main corridor to the dining hall, while the straight run heads
// towards the pair of uphill exits and the closed West Wing rooms.
function stairs(r:Room){
  const m=r.m
  if(r.level!==3){
    returnStair(r,-6.748,6.841,0,2.112,3.913,1.863,uDown,1,true)
    if(r.level===1){
      partition(r,[-6.748,6.849],[-4.614,6.849],0x8f5c40,BRICK)
      locked(r,-5.725,6.958,0,'',0x765439)
    }else guard(r,-7.804,0,6.841,2.145,0,trim,.091)
  }
  if(r.level!==1){
    const up=r.level===3
    flight(r,{from:[-2.437,-.507],to:[-2.437,-9.75],lower:2,y:up?-uRise:0,
      rise:uRise,width:2.63,steps:11,edge:trim,openRail:wood,draw:!up,landing:1.842})
    if(up)guard(r,-2.437,0,-.502,2.717,0,trim,.122)
    else{
      partition(r,[-3.815,-9.736],[-1.089,-9.736],beige)
      locked(r,-2.492,-9.846,pi,'')
      m.box(-2.437,2.812,-.528,2.001,.292,.1,mahogany)
      r.label('West Wing',-2.437,2.819,-.469,1.83,.226,0,mahogany)
    }
  }
  r.elevator(-8.197,14.669,half,false,[1,2,3],'United College')
}

function lectureHall(r:Room){
  const upper=r.level===2,m=r.m
  const height=uDown+3.539
  // The 250-seat layout and raked floor are specified by Conference
  // Services. Bank widths and the row pitch are fitted to the surveyed bay.
  theatre(r,{from:[32.517,-4.185],to:[32.517,8.953],rise:uDown,rows:10,lower:1,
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
    // Rear access and a continuous landing with two entrances.
    partition(r,[22.118,11.981],[24.391,11.981],mahogany,WOOD)
    partition(r,[26.19,11.981],[34.598,11.981],mahogany,WOOD)
    for(const x of [25.287,35.481]){
      m.box(x,3.013,11.979,1.785,1.126,.179,mahogany,WOOD)
      r.label('EXIT',x,2.75,11.879,.766,.224,pi,0x225a39)
      r.label('UTD 105',x,2.737,12.081,1.239,.29,0,mahogany)
    }
    partition(r,[36.362,11.981],[41.35,11.981],mahogany,WOOD)
    r.zone('UTD 105',32.17,10.452,17.992,3.103)
  }
  partition(r,[41.414,-1.773],[41.414,-9.116],beige)
  locked(r,41.297,-3.894,-half,'')
}

function uphill(r:Room){
  storey(r,uThird,3.676,0x9a896e,CARPET,[highWell])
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
  panelLights(r,-5.142,-1.517,3,3,3.629,4.267)
  panelLights(r,-3.848,10.966,2,3,4.326,3.544)
  notice(r,-8.325,-15.965,2.337,half,'West Wing')
  notice(r,-10.568,-5.43,3.133,half,'Student life')
  notice(r,.862,1.177,2.186,-half,'United College')
  r.block(.862,1.177,2.196,.271,-half,2.186)
  for(const v of [-9.715,-8.473,-7.258])r.bench('carrel',-9.944,v,half)
  for(const v of [-4.836,-3.161,-1.487])r.bench('workstation',-6.162,v,-half)
  r.divider(-4.846,3.582,11.643,0,beige,2.194,true,r.h,'Study lounge')
  commonRoom(r,-6.744,6.471,0,alumni)
  cafeRow(r,-2.693,8.823,half,3,0xc7a97b,0x434748,true)
  r.plant(-9.858,11.735)
  partition(r,[-10.731,17.243],[1.023,17.243],beige)
  writingBoard(r,-2.861,17.114,3.649,pi)
  for(const v of [5.974,7.157,8.342])softSeat(r,.291,v,-half,aqua)
  r.zone('West Wing',-4.937,-20.726,78.818,10)
  r.zone('Study lounge',-4.691,6.798,11.783,13.523)
}

function first(r:Room){
  storey(r,uFirst,uDown-.213,0xbfa486,TILE,[],[lowWell,auditorium])
  r.headroom=(x,z)=>inRing(x,z,lowWell)||inRing(x,z,auditorium)?uDown+3.484:r.h
  partition(r,[-10.697,-.939],[1.023,-.939],beige)
  partition(r,[15.694,19.831],[24.368,19.831],0xb28059,WOOD)
  lectureHall(r)
  watson(r)
}

function second(r:Room){
  storey(r,uSecond,uRise-.195,0xc1ad99,TILE,[lowWell,auditorium],[highWell,auditorium])
  r.headroom=(x,z)=>inRing(x,z,highWell)?uRise+3.566:r.h
  partition(r,[-10.697,-11.798],[1.037,-11.798],beige)
  partition(r,[.032,25.435],[11.225,25.435],0x965e3c,WOOD)
  partition(r,[.032,25.435],[.032,31.334],beige)
  lectureHall(r)
  unitedHall(r)
}

export function unitedInterior(r:Room){
  if(r.level===3)uphill(r)
  else if(r.level===1)first(r)
  else second(r)
  stairs(r)
}
