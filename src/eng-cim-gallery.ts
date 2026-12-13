import {boxRing,inRing,local,type Ring} from './geo.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE} from './mesh.ts'
import {davisRail} from './davis-floors.ts'
import {cim} from './eng-three-plan.ts'
import {flight} from './stairs.ts'
import type {Room} from './room.ts'

const rect=(x:number,z:number,u:number,v:number)=>boxRing((x+u)/2,(z+v)/2,u-x,v-z,0)
// The opening over the south bay is marked OPEN TO BELOW on DC-02.
// DC-03 marks four more voids in the circulation spine, including the
// bridge between the foot of the upper run and the top of the main one.
const garage=rect(21.397,83.924,32.434,89.128)
const court=[
  rect(38.496,58.109,41.542,61.409),
  rect(38.496,63.82,41.542,68.852),
  rect(38.496,69.995,41.542,83.836),
  rect(38.496,86.342,41.542,89.182)
]
const lantern=rect(35.784,58.053,42.591,89.256)
const yellow=0xf3b623,blue=0x193053,red=0xac2337,teal=0x47919a
export const overGallery=(n:number,x:number,z:number)=>{
  if(n===1)return inRing(x,z,garage)
  if(n===2)return court.some(p=>inRing(x,z,p))||nearStair(x,z)
  return x>35.206&&x<43.07
}
export const nearStair=(x:number,z:number)=>x>40.028&&x<41.702&&z>63.719&&z<83.957

function rails(r:Room,i:number){
  const [[x,z],,[u,v]]=court[i],w=u-x,d=v-z
  for(const a of [x,u])davisRail(r,a,(v+z)/2,d,half)
  for(const b of [z,v]){
    if(i===0&&b===z||i===3&&b===v)continue
    const portal=i===1&&b===v||i===2
    const span=portal?40.208-x:w
    davisRail(r,x+span/2,b,span)
  }
}

// Two more flights are marked UP at the third-floor balcony. They end
// on the access landings under the barrel vault, behind the upper duct
// bank. The plant rooms beyond those landings remain closed.
function highRun(r:Room,from:number,to:number){
  const m=r.m,x=40.843,rise=cim.stops[3]-cim.stops[2]-.042
  const d=1.365,w=5.712,z=to-d*.5,u=41.543-w*.5
  flight(r,{from:[x,from],to:[x,to],width:1.105,lower:3,level:3,y:0,rise,
    steps:10,landing:0,openRail:yellow,edge:blue,brushed:true})
  m.box(u,rise-.117,z,w,.235,d+.017,0xb5b5aa,STONE)
  m.box(u,rise-.281,z,w,.117,d+.023,0x989b96,STEEL)
  m.box(u,rise-.356,z,1.272,.048,.184,0xfff7dc,LIGHT)
  const edge=(x:number,z:number,w:number,a=0)=>{
    const line=(s:number)=>r.world(...local(x,z,a,w*s,0))
    r.barriers.line(line(-.5),line(.5),.069,r.y+rise-.11,r.y+rise+1.218,true,r.l)
    m.frame(x,rise,z,a,()=>davisRail(r,0,0,w,0,false,false))
  }
  const end=to-d
  edge(u,end,w)
  edge(41.49,z,d,half)
  edge(38.002,to,4.342)
  m.box(35.827,rise+1.192,z,.126,2.384,d,blue,PAINT)
  m.box(35.916,rise+1.111,z,.084,2.222,1.002,teal,SLATS)
  m.box(35.994,rise+.977,z-.379,.094,.037,.176,silver,STEEL)
  r.barriers.line(r.world(35.86,end),r.world(35.86,to),.093,r.y+rise-.102,r.y+rise+2.37,true,r.l)
  for(const y of [0,rise]){
    r.stairs.push({bottom:r.world(35.827,z),top:r.world(41.564,z),width:d+.012,
      y:r.y+y,rise:0,landing:0,lower:3,level:3})
  }
}

function mainRun(r:Room){
  const n=r.level,up=cim.stops[2]-cim.stops[1]
  const opt={width:1.119,lower:2,y:n===2?0:-up,rise:up,steps:10,landing:0,
    openRail:yellow,edge:blue,brushed:true,draw:n===2,clearUnder:true}
  flight(r,{...opt,from:[40.843,74.861],to:[40.843,69.995]})
  // A walkway crosses the high end below the stair.
  if(n===2){
    r.stairs.push({bottom:r.world(40.843,69.974),top:r.world(40.843,71.718),
      width:1.459,y:r.y,rise:0,landing:0,lower:2,level:2})
    r.wall([40.211,71.776],[41.504,71.776],.066,1.934)
    r.m.box(40.842,.942,71.776,1.269,1.866,.076,0x61767d,SLATS)
  }
}

function catwalk(r:Room){
  const {m}=r
  for(const x of [36.244,42.191]){
    for(const z of [58.742,63.731,68.717,73.709,78.707,83.701,88.693]){
      m.box(x,1.686,z,.358,3.372,.358,0xe0dcd2,PLASTER)
      r.block(x,z,.358,.358,0,3.373)
    }
  }
  // The yellow gallery rails, red service runs and teal supports continue
  // the colour coding of the two glazed streets in the Davis Centre.
  for(const [x,y,w,c] of [[36.232,3.251,.174,red],[36.797,3.318,.107,red],[37.233,3.343,.095,teal],[42.052,3.359,.144,teal]]){
    m.tube([x,y,58.174],[x,y,89.117],w,w,c,8,PAINT)
  }
  for(let j=0;j<12;j++){
    const z=59.846+j*2.503
    m.box(39.186,6.029,z,6.096,.151,.155,0xa8b6b2,STEEL)
    for(const x of [36.656,42.168])m.box(x,4.738,z,.044,2.579,.079,silver,STEEL)
    m.box(36.722,3.086,z,1.56,.061,.067,ink,STEEL)
    if(!(j%2))m.box(37.441,3.004,z,.489,.046,1.155,0xfff5d7,LIGHT)
  }
  for(const z of [62.188,85.077]){
    m.box(39.587,2.715,z,2.324,.467,.115,blue,STEEL)
    for(const a of [0,pi])r.label('Davis Centre',39.587,2.719,z+Math.cos(a)*.064,2.132,.329,a,blue,ivory)
    for(const s of [-1,1])m.box(39.587+s*.887,3.454,z,.029,1.004,.033,ink,STEEL)
  }
}

export function cimGallery(r:Room,below:Ring[],above:Ring[]){
  const n=r.level
  if(n===1){above.push(garage);return}
  mainRun(r)
  if(n===2){
    below.push(garage)
    r.holes.push(garage)
    above.push(...court)
    for(const [x,z,w,a] of [[26.917,83.922,11.073,0],[32.435,86.518,5.217,half]]){
      davisRail(r,x,z,w,a,true,true,true)
    }
  }else{
    below.push(...court)
    r.holes.push(court[0],court[3],rect(38.496,63.82,40.142,68.852),
      rect(38.496,69.995,40.142,83.836),rect(40.142,74.876,41.542,79.038))
    above.push(lantern)
    for(let i=0;i<court.length;i++)rails(r,i)
    highRun(r,68.852,64.109)
    highRun(r,83.836,79.073)
    catwalk(r)
  }
}
