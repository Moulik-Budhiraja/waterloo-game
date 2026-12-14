import {boxRing,type Pt,type Ring} from './geo.ts'
import {flight,guard,returnStair} from './stairs.ts'
import {STEEL,STONE,PAINT,LIGHT} from './mesh.ts'
import {half,ink,ivory,pi} from './furniture.ts'
import type {Room} from './room.ts'
import {ecThreeRise as rise} from './ec-three-plan.ts'

const landing=rise*13/24,beam=0x655654
const east:Ring=[[19.926,12.742],[20.27,12.432],[25.292,12.432],[26.765,13.835],
  [26.765,15.373],[25.322,16.788],[23.983,18.172],[19.926,18.364]]
export const ecThreeCuts=[boxRing(16.383,14.962,2.556,4.162,0),
  boxRing(-23.638,18.454,4.274,2.532,0),east]

// The south door opens *under* the turn. Give the entrance and return
// flight their own walking surfaces. The drawn upper run is ten treads
// between landing edges. The slightly longer first run leaves 2.08 m
// beneath the slab for that entrance.
function south(r:Room){
  const {m}=r,low=r.level===1,y=low?0:-rise
  const foot=r.y+y,start=-21.438,turn=-24.463,end=-25.862
  const a=19.104,b=17.802
  const segment=(from:Pt,to:Pt,width:number,dy:number,level=r.level)=>{
    r.stairs.push({bottom:r.world(...from),top:r.world(...to),width,y:foot+dy,level,
      lower:1,rise:0,landing:0})
  }
  flight(r,{from:[start,a],to:[turn,a],width:1.149,lower:1,level:1,y,rise:landing,landing:0,steps:6,firstSteps:7,
    pair:true,draw:low,edge:beam,brushed:true})
  flight(r,{from:[turn,b],to:[-21.791,b],width:1.149,lower:1,level:2,y:y+landing,rise:rise-landing,landing:0,
    steps:5,firstSteps:6,pair:true,draw:low,clearUnder:true,edge:beam,brushed:true})
  // The two halves of the turn have the same height. Hand the
  // traveller to the upper storey as they face the second flight.
  for(const [z,level]of [[a,1],[b,2]])segment([turn+.022,z],[end,z],1.345,landing,level)
  if(low){
    segment([end-.087,18.455],[turn+.045,18.455],2.661,0)
    segment([turn-.017,b],[-21.679,b],1.467,0)
    m.box((end+turn)*.5,landing-.104,18.455,turn-end+.035,.208,2.692,0xada597,STONE)
    m.box((end+turn)*.5,landing-.221,18.448,.137,.032,1.633,0xffffdf,LIGHT)
    for(const z of [17.13,19.75]){
      m.box((end+turn)/2,landing+.53,z,turn-end+.126,1.242,.108,beam,PAINT)
      m.box((end+turn)/2,landing+1.14,z,turn-end+.137,.05,.129,ivory,STEEL)
    }
    m.box(end,landing+.542,18.455,.136,1.226,2.751,beam)
    m.box(end+.088,landing+.933,18.455,.049,.052,2.629,ivory,STEEL)
    // The first-floor separation stops before the turning area.
    r.divider(-22.856,18.449,3.154,0,0xded8c9,NaN,false,landing-.207)
    r.divider(-24.486,19.129,1.269,half,0xded8c9,NaN,false,landing-.168)
    r.label('2     /     CTE     CEL',-19.109,1.648,18.678,1.296,.286,-half,ink,0xffda6b)
    r.label('SOUTH   EXIT',-24.383,1.524,18.904,.739,.204,half)
  }else{
    // An upper-level landing borders the open side of the lower run.
    guard(r,-21.47,0,a,1.161,half,beam,.096)
    r.label('1    /    South exit',-24.531,1.448,17.118,1.681,.291)
  }
  for(const [x0,z0,x1,z1]of [[end,17.124,turn,17.124],[end,19.771,turn,19.771],[end,17.124,end,19.771]])
    r.barriers.line(r.world(x0,z0),r.world(x1,z1),.064,foot+landing-.201,foot+rise+1.2,true,r.l)
  r.zone('South stairs',-22.634,18.438,6.729,2.864)
}

export function ecThreeStairs(r:Room){
  // The front stair turns alongside the double-height vestibule.
  returnStair(r,16.383,17.064,0,1.281,2.639,1.416,rise,1,false,1,0,false,11)
  south(r)
  r.elevator(23.116,7.948,0,false,[1,2],'East Campus 3',.742)
  if(r.level===2){
    for(const [x,z,u,v]of [[19.912,18.504,19.912,12.694],[19.912,12.694,20.257,12.391],
      [20.257,12.391,25.346,12.391]]){
      guard(r,(x+u)*.5,0,(z+v)*.5,Math.hypot(u-x,v-z),Math.atan2(z-v,u-x))
    }
    r.label('1   /   Lobby',15.699,1.561,18.486,1.514,.271,pi,ink,ivory)
  }
  r.headroom=(x,z,feet=0)=>{
    if(r.level===1&&x< -21.583&&z>16.997&&feet<1.279){
      if(x<turnLine)return landing-.24
      if(z<18.48)return Math.min(r.h,landing-.264+(x-turnLine)*.724)
    }
    if((x< -19.736&&z>16.948||x>14.974&&z>12.391)&&r.level===1)return r.h+rise
    return r.h
  }
}
const turnLine=-24.463
