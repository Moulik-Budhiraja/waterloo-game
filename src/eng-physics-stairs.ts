import {flight,guard} from './stairs.ts'
import {half,pi} from './furniture.ts'
import {boxRing,type Pt,type Ring} from './geo.ts'
import {stopHeight} from './levels.ts'
import {STEEL,STONE,LIGHT,WOOD,type Batch,type V} from './mesh.ts'
import {coreFlights,inCore,type Core} from './eng-stairs.ts'
import type {Room} from './room.ts'

export const physicsCores:Core[]=[
  {name:'129',x:-22.677,z:116.516,a:-half,w:1.403,d:3.116,well:.203,rest:1.557,s:1,door:[-26.08,116.516],top:3},
  {name:'125',x:-22.677,z:153.219,a:-half,w:1.403,d:3.116,well:.203,rest:1.557,s:1,door:[-26.66,153.219],top:3,passUnder:2.326},
  {name:'111',x:-22.677,z:219.297,a:-half,w:1.403,d:3.116,well:.203,rest:1.557,s:1,door:[-26.66,219.297],top:3,passUnder:2.326},
  {name:'1802',x:-6.158,z:190.261,a:-half,w:1.217,d:2.448,well:.179,rest:1.526,s:1,door:[-7.251,191.672],top:3},
  // The west entrance passes beneath the wide turning platform.
  {name:'176',x:-82.278,z:199.591,a:pi,w:1.184,d:1.717,well:.134,rest:1.774,s:1,door:[-81.614,198.681],top:3,passUnder:2.267,firstRun:2.038},
  {name:'201',x:-40.345,z:198.817,a:0,w:1.589,d:2.56,well:.186,rest:1.879,s:1,door:[-42.335,200.264],first:2,top:3,openBelow:true}
]

export function inPhysicsCore(n:number,x:number,z:number){
  if(n>=3&&x> -32.548&&x< -30.024&&(z>180.786&&z<184.51||z>202.802&&z<206.624))return true
  if(n<=2&&x> -43.521&&x< -38.671&&z>194.119&&z<198.864)return true
  return physicsCores.some(c=>n>=(c.first??1)&&n<=c.top&&inCore(c,x,z))
}

// The Waterloo Heritage Minute shows the open steel stringers, pale pickets
// and a deep timber handrail returning along the intermediate landing.
function foyerRun(m:Batch,x:number,y:number,z:number,a:number,d:number,h:number){
  const wood=0x975535,black=0x302d2c,white=0xece6d7
  const tread=d/12,rise=h/12,w=1.534
  m.frame(x,y,z,a,()=>{
    for(let k=0;k<12;k++){
      const top=rise*(k+1),u=tread*(k+.5)
      m.box(u,top-.143,0,tread+.009,.283,w,0xbab3a6,STONE)
      m.box(u,top-.024,0,tread+.017,.047,w+.006,0xd5cfc0,STONE)
      m.box(u-tread*.386,top+.001,0,.021,.003,w-.013,0xb2a895,STEEL)
    }
    m.quad([0,-.137,-w/2],[d,h-.137,-w/2],[d,h-.137,w/2],[0,-.137,w/2],0x646057,STEEL)
    for(const s of [-1,1]){
      const b=s*(w*.5+.024)
      const strip=(lo:number,hi:number,width:number,color:number,kind:number)=>{
        const point=(i:number,j:number,k:number):V=>[d*i,h*i+j,b+k*width*.5]
        for(const k of [-1,1]){
          const i=k===1?0:1,y0=k<0?lo:hi
          m.quad(point(i,lo,k),point(1-i,lo,k),point(1-i,hi,k),point(i,hi,k),color,kind)
          m.quad(point(i,y0,1),point(1-i,y0,1),point(1-i,y0,-1),point(i,y0,-1),color,kind)
          m.quad(point(i,lo,-k),point(i,lo,k),point(i,hi,k),point(i,hi,-k),color,kind)
        }
      }
      strip(-.221,.195,.063,black,STEEL)
      strip(.918,1.061,.089,wood,WOOD)
      for(let k=0;k<24;k++){
        const t=(k+.476)/24
        m.box(t*d,.57+t*h,b+s*.033,.032,.913,.033,white,STEEL)
      }
    }
  })
}

// The glazed west hall has a quarter turn below the second-floor stair.
// Its first run begins out in the lobby, beyond the upper-floor wall.
function foyer(r:Room,below:Ring[],above:Ring[]){
  const {level:n,m}=r
  if(n>2)return
  const opening:Ring=[[-42.223,194.193],[-42.223,195.852],[-40.32,195.852],
    [-40.32,198.839],[-38.606,198.839],[-38.606,194.193]]
  ;(n===1?above:below).push(opening)
  const rise=stopHeight(r.l,2),y=n===1?0:-rise,h=rise*.5
  const opt={lower:1,width:1.523,landing:0,rise:h,steps:6,pair:true,draw:false}
  flight(r,{...opt,from:[-43.443,195.018],to:[-40.383,195.018],level:1,y})
  flight(r,{...opt,from:[-39.462,195.854],to:[-39.462,198.835],level:2,y:y+h})
  r.stairs.push({bottom:r.world(-40.411,195.015),top:r.world(-38.591,195.015),lower:1,width:1.703,y:r.y+y+h,rise:0,landing:0,level:1})
  if(n===1){
    foyerRun(m,-43.443,0,195.018,0,3.06,h)
    foyerRun(m,-39.462,h,195.854,-half,2.981,h)
    m.box(-39.484,h-.097,195.013,1.834,.198,1.72,0xb4aba2,STONE)
    m.box(-39.521,h+.989,194.225,1.821,.143,.089,0x975535,WOOD)
    m.box(-38.673,h+.989,195.018,.089,.143,1.716,0x975535,WOOD)
    for(let j=0;j<13;j++){
      m.box(-40.325+j*.137,h+.481,194.231,.032,.959,.035,0xece6d7,STEEL)
      m.box(-38.686,h+.481,194.248+j*.13,.033,.959,.035,0xece6d7,STEEL)
    }
    m.box(-39.484,h-.218,195.013,1.332,.047,.135,0xfff3ca,LIGHT)
    guard(r,-39.454,0,198.869,1.767,0,0x9b8e7c)
  }else{
    guard(r,-41.318,0,195.884,1.922)
    guard(r,-40.357,0,197.369,2.99,half)
  }
}

// A pair of compact stairs rise into the observatory. Each has three
// short runs, the last directly over the first. A through-level gate
// at the foot is below the higher turning platform.
function astronomy(r:Room,south:boolean,below:Ring[],above:Ring[]){
  const {level:n,m}=r
  if(n<3)return
  const z=south?205.211:182.033,sign=south?-1:1,a=1.416,d=1.105
  const p=(u:number,v:number):Pt=>[-31.274+u,z+sign*v]
  const shaft=boxRing(...p(0,a*.5),2.282,a+d*2,0)
  ;(n===3?above:below).push(shaft)
  const rise=stopHeight(r.l,4)-stopHeight(r.l,3),h=rise/3,y=n===3?0:-rise
  const opt={lower:3,width:.997,landing:0,rise:h,brushed:true,edge:0x8d8680,steps:4,pair:true,draw:n===3}
  const w=.595
  flight(r,{...opt,from:p(-w,0),to:p(-w,a),y,level:3})
  flight(r,{...opt,from:p(w,a),to:p(w,0),y:y+h})
  flight(r,{...opt,from:p(-w,0),to:p(-w,a),y:y+h*2,level:4})
  const platform=(v:number,offset:number,k:number)=>{
    const [x,z]=p(0,v)
    r.stairs.push({bottom:r.world(x-1.156,z),top:r.world(x+1.156,z),width:d+.013,lower:3,level:k,y:r.y+offset,rise:0,landing:0})
    if(n===k){
      m.box(x,offset-.082,z,2.321,.166,d+.006,0xaba69f,STONE)
      if(Math.abs(offset)<.01)return
      const end=v<0?-d:a+d
      m.box(x,offset+.883,p(0,end)[1],2.313,.037,.051,0x92999c,STEEL)
      r.barriers.line(r.world(...p(-1.169,end)),r.world(...p(1.169,end)),.076,r.y+offset-.13,r.y+offset+1.195,true,r.l)
      // The astronomy landings are stacked a third of a storey apart. Only
      // the level ones have an open passage out into the corridor.
      for(const side of [-1,1]){
        const X=x+1.151*side
        m.box(X,offset+.91,z,.051,.049,d+.032,0x92999c,STEEL)
        for(const j of [-1,0,1])m.box(X,offset+.445,z+j*d*.484,.037,.898,.037,0x92999c,STEEL)
        r.barriers.line(r.world(X,z-d/2),r.world(X,z+d/2),.064,r.y+offset-.133,r.y+offset+1.157,true,r.l)
      }
    }
  }
  platform(-d*.5,y,3)
  platform(a+d*.5,y+h,3)
  platform(-d*.5,y+2*h,4)
  platform(a+d*.5,y+rise,4)
  const [x,Z]=p(0,a*.5)
  r.block(x,Z,.092,a,0,r.h)
  m.box(x,r.h*.5,Z,.092,r.h,a,0xc4c1b9,STONE)
  const [X,V]=p(w,n===3?.015:a-.015)
  guard(r,X,0,V,1.079,0,0x878681,.081)
}
export function physicsFlights(r:Room,below:Ring[],above:Ring[]){
  coreFlights(r,physicsCores,below,above,true)
  foyer(r,below,above)
  astronomy(r,false,below,above)
  astronomy(r,true,below,above)
}
