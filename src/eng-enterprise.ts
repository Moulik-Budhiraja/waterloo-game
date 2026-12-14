import type {Room} from './room.ts'
import {clamp,local,type Ring} from './geo.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {CARPET,GLASS,PAINT,PLASTER,STEEL,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import {lightGrid,partitions,perimeter} from './measured.ts'
import {coreFlights,type Core} from './eng-stairs.ts'
import {projection} from './theatre.ts'
import {longLight} from './eng-atrium.ts'

// Three return flights. The third follows the tangent at the centre
// of the arc. Coordinates remain aligned on all four registered plans.
export const enterpriseCores:Core[]=[
  {x:-25.81,z:9.578,w:1.123,d:2.586,rest:1.126,a:0,s:1,top:4,name:'824',door:[-24.38,10.72]},
  {x:4.667,z:-22.341,w:1.164,d:2.434,rest:1.279,a:half,s:1,top:4,name:'821',door:[6.18,-21.61]},
  {x:15.633,z:13.601,w:1.067,d:2.47,rest:1.201,a:-2.306,s:1,top:4,name:'803',door:[14.88,12.79]}
]

const ink=0x414041,bone=0xe0dedb,oak=0xbb8958
function partition(r:Room){
  const n=r.level
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(x> -27.34&&x< -24.244&&z>5.917&&z<9.59)return true
    if(x>4.07&&x<6.91&&z> -23.665&&z< -20.97)return true
    if(x>9.079&&x<12.051&&z>4.025&&z<10.13)return true
    if(n===1&&x>.106&&x<8.836&&z>6.471&&z<18.859)return true
    if(n===1&&Math.hypot(x+4.93,z+4.21)<3.819)return true
    if(n===1&&x> -3.258&&x<11.521&&z> -5.531&&z< -2.973)return true
    if(n===1&&x>11.874&&x<14.463&&z> -3.22&&z<17.149)return true
    return enterpriseCores.some(c=>{
      const [a,b]=local(0,0,-c.a,x-c.x,z-c.z)
      if(Math.abs(a)<c.w+.025&&b>=-c.d-c.rest-.061&&b<.229)return true
      return n>1&&Math.hypot(x-c.door[0],z-c.door[1])<.416&&Math.max(w,d)<1.489
    })
  }
  partitions(r,{skip,cladding:.512,color:bone,wood:oak,trim:ink,door:(x,z)=>{
    if(x> -27.62&&x< -24.227&&z>5.8&&z<9.71)return 'omit'
    if(enterpriseCores.some(c=>Math.hypot(x-c.door[0],z-c.door[1])<1.11))return 'open'
    if(n===1){
      if(z>19.197&&z<19.64&&(x<2||x>7))return 'open'
      if(z>17.9&&z<18.221&&x>9&&x<11.9)return 'open'
      if(x>12&&x<14&&z<0&&z> -2)return 'open'
      if(x> -25&&x< -20&&z>9.995&&z<11.4)return 'open'
      if(x> -1&&x<.16&&z>22.31)return 'open'
      if(x>7.255&&x<7.975&&z>5.755&&z<6.39)return 'open'
    }
    if(n>1&&(z< -17.58&&x>4&&x<11||x> -25&&x< -20&&z>8.03&&z<12.377))return 'open'
    return 'closed'
  }})
}

export const enterpriseRows=[10,11,12,13,12,13,12,13]
const rise=.084,step=1.008,front=9.553,cx=4.536,cz=-6.031
// The plan records every seat and the two side aisles. The vertical
// section is an estimate, including the short return to the rear doors.
function auditorium(r:Room){
  const {m}=r
  const title='EC5 1111 · Enterprise Theatre'
  r.zone(title,cx,12.872,8.879,12.784)
  const carpet=0x48434a
  const offset=(x:number,t:number)=>cz+Math.sqrt((t-cz)**2-(x-cx)**2)
  const y=(z:number)=>.011+rise*clamp(Math.min((z-front)/step,(18.691-z)/.232),0,7)
  const left=.121,right=8.862
  r.decks.push((x,z)=>{
    if(x<left||x>right||z<6.521||z>18.791)return
    return Math.min(y(Math.hypot(x-cx,z-cz)+cz),y(Math.max(z,16.67)))
  })
  m.horizontal(cx,.01,12.813,8.769,12.821,carpet,CARPET)
  projection(r,cx,6.569,0,4.078,1.884,2.01,'ENTERPRISE THEATRE',[2.13,8.447])
  // Projection window and rear control booth 1111B. Its two flanking
  // double doors lead back out to the curved pre-function space.
  m.box(4.709,.581,18.921,1.855,1.162,.116,bone,PLASTER)
  m.box(4.709,(r.h+2.205)*.5,18.921,1.855,r.h-2.205,.116,bone,PLASTER)
  m.box(4.709,1.673,18.921,1.855,1.041,.077,0x32444b,GLASS)
  for(const level of [1.162,2.185])m.box(4.709,level,18.921,1.911,.063,.166,ink,STEEL)
  r.wall([3.79,18.921],[5.64,18.921],.116,r.h)
  m.box(4.426,r.h*.5,21.855,4.349,r.h,.089,bone,PLASTER)
  r.wall([2.25,21.855],[6.6,21.855],.086,r.h)
  m.box(1.602,.512,8.175,.771,1.004,.563,oak,WOOD)
  m.box(1.602,1.036,8.175,.851,.079,.606,ink,STEEL)
  r.block(1.602,8.175,.859,.61,0,1.104,false)
  r.prop('laptop',1.602,8.201,pi,1.082,.821)
  for(const [j,count] of enterpriseRows.entries()){
    const z=front+j*step,t=.012+j*rise,radius=z-cz
    const points:Ring=[]
    for(let i=0;i<=25;i++){
      const x=left+(right-left)*i/25,v=offset(x,z-.504)
      if(j&&i){
        const [u,w]=points[i-1]
        m.box((x+u)/2,t-rise/2,(v+w)/2,Math.hypot(x-u,v-w)+.005,rise,.024,ink,PAINT,Math.atan2(w-v,x-u))
      }
      points.push([x,v])
    }
    const back=18.693-j*.232
    m.slab([...points,[right,back],[left,back]],t,carpet,CARPET)
    if(j)m.box(cx,t-rise/2,back,8.792,rise,.016,silver,STEEL)
    r.row(()=>{
      for(let k=0;k<count;k++){
        const a=(k-(count-1)/2)*.559/radius
        const x=cx+Math.sin(a)*radius,v=cz+Math.cos(a)*radius,theta=a+pi
        m.frame(x,t,v,theta,()=>{
          m.box(0,.215,0,.085,.436,.116,ink,STEEL)
          m.box(0,.061,0,.364,.071,.422,ink,STEEL)
          m.box(0,.438,.008,.474,.103,.463,0x712632,UPHOLSTERY)
          m.box(0,.718,-.21,.476,.573,.114,0x742330,UPHOLSTERY)
          m.box(0,.761,-.269,.457,.441,.023,oak,WOOD)
          m.box(.256,.529,-.047,.037,.24,.269,ink,STEEL)
          m.box(.256,.659,-.043,.052,.044,.354,0x343437,PAINT)
        })
        r.seat(x,v,theta,t)
        r.block(x,v,.526,.455,theta,.97+t,false)
      }
    })
  }
  for(const s of [-1,1]){
    const x=cx+s*4.34
    for(let j=0;j<15;j++)m.box(x,1.636,7.019+j*.75,.065,2.292,.673,j%2?0x806450:0x927563,WOOD)
    for(let i=0;i<4;i++)longLight(r,cx+s*2.572,8.363+i*2.919,1.586,r.h-.21)
  }
}

export function enterprise(r:Room){
  r.h=4.523
  const n=r.level,{m,h}=r,below:Ring[]=[],above:Ring[]=[]
  const inCore=(x:number,z:number)=>enterpriseCores.some(c=>{
    const [u,v]=local(0,0,-c.a,x-c.x,z-c.z)
    return Math.abs(u)<c.w+.24&&v<.34&&v> -c.d-c.rest-.23
  })
  r.headroom=(x,z)=>n<4&&inCore(x,z)?h+2.53:h
  coreFlights(r,enterpriseCores,below,above,true)
  r.floorVoids.push(...below)
  m.slab(r.outer,0,n===1?0xd1c6b9:0x77797b,n===1?TILE:CARPET,below)
  m.slab(r.outer,h,0xe0ded9,PLASTER,above,true)
  perimeter(r,true)
  partition(r)
  r.elevator(n===2||n===3?11.37:11.791,7.242,half,true,undefined,'East Campus 5',.692)
  r.zone('EC5 · Elevator lobby',12.95,7.261,2.603,5.76)
  lightGrid(r,5.057,5.181,2.33,(x,z)=>inCore(x,z)||n===1&&x>0&&x<9&&z>6&&z<19)
  if(n===1){
    auditorium(r)
    r.zone('EC5 1101 · Theatre foyer',5.212,23.571,10.26,6.414)
    r.label('1111   ENTERPRISE THEATRE',4.614,2.712,21.918,3.26,.294,0,ink,ivory)
    for(const x of [2.621,4.467,6.313])r.bench('sofa-grey',x,26.277,pi)
    m.box(4.713,1.792,-2.86,3.813,1.557,.082,ink,PAINT)
    m.box(4.713,2.516,-2.91,3.806,.081,.027,0xedbf38,PAINT)
    r.label('East Campus 5',4.713,2.184,-2.913,3.43,.449,pi,ink,ivory)
    r.label('1111   Enterprise Theatre',4.713,1.646,-2.913,3.42,.321,pi,ink,ivory)
    r.label('Elevators',4.713,1.296,-2.913,1.501,.274,pi,ink,ivory)
    r.label('1111   ENTERPRISE THEATRE',10.398,2.641,17.93,2.151,.277,pi,ink,ivory)
    for(const z of [11.872,14.024,16.171]){
      m.box(9.158,1.732,z,.067,1.42,1.347,ink,STEEL)
      m.box(9.209,1.732,z,.031,1.33,1.263,0xe8e6dd,PAINT)
      for(let j=0;j<4;j++)m.box(9.235,1.784-j*.123,z,.021,.036,.869+.155*Math.sin(z+j),0x657279,PAINT)
      m.box(9.235,2.146,z,.021,.147,1.037,0x793953,PAINT)
    }
  }
}
