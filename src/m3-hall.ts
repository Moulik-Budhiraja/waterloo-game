import {bounds,boxRing,inRing,segments,type Ring} from './geo.ts'
import {CARPET,PAINT,PLASTER,STEEL,PANEL,LIGHT,TERRAZZO} from './mesh.ts'
import {half,ivory,pi} from './furniture.ts'
import {m3Y,m3Floor} from './m3-plan.ts'
import {mathSpaces} from './m3-spaces.ts'
import {m3Lecture,theatreFloors} from './m3-auditorium.ts'
import {partitions,perimeter,lightGrid} from './measured.ts'
import {swingDoors} from './room-door.ts'
import {guard,returnStair,flight} from './stairs.ts'
import type {Room} from './room.ts'

const face=0x426662,cap=0xb2c4c6,stairX=-8.69,to=3.225
export const m3Towers=[
  {x:-20.304,z:-18.776,side:1,id:'A'}, {x:-20.304,z:18.83,side:-1,id:'B'},
  {x:18.948,z:-18.776,side:1,id:'C'}, {x:18.948,z:18.83,side:-1,id:'D'}
]
const run=2.816,landing=1.257,width=1.206
const cores=m3Towers.map(({x,z,side})=>boxRing(x,z-side*(run+landing)/2,2*width+.041,run+landing+.028,0))
const atrium=(n:number):Ring=>[
  [-15.714,n===2?4.911:.228],[-10.524,n===2?1.864:.228],[-9.745,n===2?1.864:.228],
  [-9.745,to],[-7.592,to],[-7.592,10.699],[-9.745,10.699],[-9.745,15.834],[-15.714,15.834]
]
const stairs=(x:number,z:number)=>Math.abs(z)>18.623&&(Math.abs(x+20.304)<1.278||Math.abs(x-18.948)<1.278)
const glass=(x:number,z:number)=>x>=-16.108&&x<=-6.223&&z>=-.341&&z<16.248
function floor(r:Room){
  const {m,level:n}=r
  r.outer=m3Floor(n).slice()
  r.bounds=bounds(r.outer)
  r.h=m3Y(n+1)-r.y-.184
  const roof=n===4?[]:[...cores,atrium(n+1)]
  const holes=n===1?theatreFloors:[...cores,atrium(n)]
  r.floorVoids=holes
  r.holes=n===1?[]:holes
  m.slab(r.outer,0,n===1?0xd4ccbb:0x6f7473,n===1?TERRAZZO:CARPET,holes)
  m.slab(r.outer,r.h,0xeae9df,PANEL,roof,true)
  for(const cut of roof)for(const [a,b,w,t]of segments(cut,true)){
    m.box((a[0]+b[0])/2,r.h+.091,(a[1]+b[1])/2,w+.023,.188,.087,0x919c98,PAINT,t)
  }
  // Where the upper wall steps away from the teaching floor the inset
  // exposes a soffit on one side, and a roof over the dais on the other.
  if(n===1)for(const z of [-9.03,12.481])
    m.box(-21.21,r.h+.035,z,1.912,.113,z<0?15.629:8.847,0xc0b8af,PLASTER)
  r.headroom=(x,z,y=0)=>{
    if(n<4&&inRing(x,z,roof[4]))return Math.max(m3Y(5)-r.y-.131,y+2.657)
    if(n<4&&stairs(x,z))return r.h+3.993
    return Math.max(r.h,y+2.661)
  }
  perimeter(r)
}
function towers(r:Room){
  const {m,level:n}=r
  for(const {x,z,side,id}of m3Towers){
    const a=side===1?0:pi,mirror=side*(x<0?1:-1)
    for(let i=1;i<4;i++)returnStair(r,x,z,a,width,run,landing,m3Y(i+1)-m3Y(i),i,false,mirror)
    if(n===1||n===4){
      const c=x+(x<0?1:-1)*(n===1?1:-1)*width*.5
      guard(r,c,0,z,width,0,0x939c99,.068)
    }
    m.box(x,1.551,z+side*1.262,.581,.616,.053,0x226360,PAINT)
    r.label(String(n),x,1.593,z+side*1.223,.436,.427,pi-a,0x226360,ivory)
    r.label('STAIR '+id,x,1.339,z+side*1.223,.44,.091,pi-a,0x226360,ivory)
    r.zone('Stair '+id,x,z-side*1.387,width*2,6.252)
  }
}
function centre(r:Room){
  const {m,level:n}=r
  for(let lower=1;lower<=3;lower++){
    if(n!==lower&&n!==lower+1)continue
    const first=lower===1
    flight(r,{from:[stairX,first?11.473:10.699],to:[stairX,to],width:1.999,brushed:true,glazed:true,openRisers:true,edge:0x829a9b,
      firstSteps:first?14:11,steps:first?14:12,landing:first?1.052:1.553,
      lower,y:m3Y(lower)-r.y,rise:m3Y(lower+1)-m3Y(lower),draw:lower===n})
  }
  if(n===2){
    // Level one's longer lower flight continues underneath this approach.
    r.stairs.push({bottom:r.world(stairX,11.52),top:r.world(stairX,10.696),width:2.057,
      lower:n,level:n,landing:0,y:r.y,rise:0})
  }
  if(n===1||n===4)guard(r,stairX,0,n===1?to:10.699,2.132)
  if(n>1){
    const ring=atrium(n)
    for(const [i,[a,b,w,t]]of [...segments(ring,true)].entries()){
      if([3,4,5].includes(i))continue
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
      guard(r,x,0,z,w,t)
      m.box(x,-.302,z,w+.037,.506,.108,face,PAINT,t)
      m.box(x,1.169,z,w+.04,.038,.088,cap,STEEL,t)
    }
    if(n===4)r.wall([-7.593,to],[-7.593,10.699],.061,1.199)
  }
  if(n>=3){
    for(const z of [.187,15.942])for(const [x,w] of [[-12.842,6.234],[-7.104,.946]]){
      r.glass.face(x,r.h*.5,z,w,r.h,0x91aeb3,0)
      m.box(x,r.h-.176,z,w,.347,.113,face,PAINT)
      r.wall([x-w/2,z],[x+w/2,z],.047)
      for(const s of [-1,1])m.box(x+w*.5*s,r.h*.5,z,.043,r.h,.062,cap,STEEL)
    }
    for(const x of [-15.876,-6.651]){
      r.wall([x,.163],[x,15.96],.069)
      r.glass.face(x,r.h*.5,8.053,15.779,r.h,0x9ac2bf,0,half)
      for(let i=0;i<=10;i++)m.box(x,r.h*.5,.164+i*1.578,.092,r.h,.054,cap,STEEL)
      for(const y of [.123,1.181,r.h-.218])m.box(x,y,8.053,.088,.097,15.775,cap,STEEL)
    }
  }
  if(n===4){
    for(let j=0;j<10;j++){
      const z=1.936+j*1.371
      m.box(-12.751,r.h-.174,z,5.925,.113,.093,0x535e5d,STEEL)
      m.box(-12.751,r.h-.239,z,5.628,.041,.053,0xfffbea,LIGHT)
    }
  }
  r.zone('Bruce White Atrium',-11.199,7.839,9.492,15.741)
}
// Four swing symbols in the rear wall form two exits at lobby level.
// Only the opposite end of the theatre is below grade.
function theatreDoors(r:Room){
  const {m,h}=r
  for(const z of [-1.05,1.105]){
    swingDoors(r,-1.61,z,-half,1.811,{height:2.146,style:'panel',color:0x92918b,name:'M3 1006'})
    m.box(-1.573,(h+2.207)/2,z,.221,h-2.196,1.969,0xede8db,PLASTER)
    r.sight.box(...r.world(-1.573,z),.225,1.969,r.yaw,r.y+2.201,h-2.19,true,r.l)
    m.box(-1.439,2.492,z,.064,.246,.517,0x233a32,STEEL)
    r.label('EXIT',-1.404,2.492,z,.465,.198,half,0x187758,ivory)
  }
  m.box(-1.697,h/2,.025,.163,h,.204,0xede8db,PLASTER)
}
function finish(r:Room){
  const {level:n}=r
  const lift=(x:number,z:number)=>x>-15.773&&x< -10.004&&z< -3.23&&z> -5.899
  const skip=(x:number,z:number)=>stairs(x,z)||lift(x,z)||n>1&&glass(x,z)&&x> -15.614&&x< -6.832||
    n===1&&x> -15.84&&x< -6.411&&z>21.69
  const low=(x:number,z:number)=>x>1.143&&Math.abs(z)<16.92
  partitions(r,{cladding:.299,skip,trim:0x666861,color:0xf0ebdf,wood:0x977753,
    sill:n===1?(x,z)=>low(x,z)?-1.83:0:undefined,
    door:(x,z)=>skip(x,z)||n===1&&Math.abs(x+1.61)<.133&&Math.abs(z)<2.01?'omit':'open',
    paint:(x,z,w,d)=>n===1&&low(x,z)?0x939092:Math.min(w,d)>.371?0xd6d2c7:0xefe9db
  })
  r.elevator(-14.114,-3.694,0,false,[1,2,3,4],'M3 west',1.135,-.073)
  r.elevator(-11.238,-3.694,0,false,[1,2,3,4],'M3 east',1.135,.073)
  r.zone('Elevators',-12.656,-2.164,5.878,2.995)
  towers(r)
  centre(r)
  if(n===1){theatreDoors(r);m3Lecture(r)}
  lightGrid(r,3.124,3.008,1.407,(x,z)=>stairs(x,z)||n<4&&glass(x,z)||n===1&&low(x,z)||lift(x,z))
}
export function mathThree(r:Room){
  floor(r)
  finish(r)
  mathSpaces(r)
}
