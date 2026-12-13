import type {Room} from './room.ts'
import {BRICK,CARPET,PANEL,TILE,WOOD} from './mesh.ts'
import {boxRing,inRing,local} from './geo.ts'
import {guard,returnStair} from './stairs.ts'
import {auditorium,lectureHall} from './west-united-lecture.ts'
import {light} from './park-club-kit.ts'
import {uRise,uDown,uFirst,uSecond,uLower,uAtrium,uCeiling} from './west-united-plan.ts'
import {commonRoom,notice,panelLights,softSeat,writingBoard} from './west-furnish.ts'
import {locked,partition,residenceDoors,storey} from './west-college.ts'
import {cream,half,pi,trim,wood} from './west-shell.ts'
import {unitedHall} from './west-united-hall.ts'
import {watson} from './west-watson.ts'

const lowWell=boxRing(-6.748,3.932,4.274,5.808,0),greenWell=boxRing(2.251,22.517,3.433,5.672,0)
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
