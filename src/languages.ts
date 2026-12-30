import {label as words} from './things/localized-text-system/city.ts'
import {local,boxRing,segments,inRing,type Ring,type Pt} from './geo.ts'
import type {Room} from './room.ts'
import {mlStops,mlCentre} from './languages-plan.ts'
import {perimeter,partitions,lightGrid,stripLight} from './measured.ts'
import {half,pi,ink,ivory,oak,tableTop} from './furniture.ts'
import {PLASTER,PAINT,PANEL,STEEL,CARPET,STONE,TILE,LIGHT,WOOD,BRICK} from './mesh.ts'
import {returnStair,guard} from './stairs.ts'
import {classes} from './teaching.ts'
import {notices} from './academic-space.ts'
import {playhouse,stageWell,overAudience,ceilingBelow} from './playhouse.ts'

export const languageCores=[
  {x:-22.237,z:16.568,a:half,run:2.698,landing:1.147,mirror:-1},
  {x:-2.089,z:16.568,a:half,run:2.698,landing:1.147,mirror:1},
  {x:20.317,z:16.568,a:-half,run:2.698,landing:1.147,mirror:1}
]
const atrium=boxRing(-.961,24.502,5.719,7.276,0)
const stairVoids=languageCores.map(({x,z,a,run,landing})=>{
  const w=run+landing+.044
  return boxRing(...local(x,z,a,0,-w/2),2.836,w,a)
})
const fawn=0xede6d7,plinth=0x655146
function core(r:Room){
  const {m,level:n}=r
  r.h=mlStops[n]-mlStops[n-1]-.184
  const cuts:Ring[]=n>1?stairVoids.slice():[]
  if(n===3)cuts.push(atrium)
  if(n===2)cuts.push(stageWell)
  r.floorVoids=cuts
  r.holes=cuts.filter(h=>h!==stageWell)
  m.slab(r.outer,0,n===3?0x7a7471:0xc9bda9,n===3?CARPET:TILE,cuts)
  const up=n<3?stairVoids.slice():[]
  if(n===2)up.push(atrium)
  if(n===1)up.push(stageWell)
  m.slab(r.outer,r.h,n===1?0xe8dfcd:0xede7dd,PANEL,up,true)
  const low=n===1
  r.headroom=(x,z)=>n===2&&inRing(x,z,atrium)?7.006:stairVoids.some(p=>inRing(x,z,p))?r.h+3.519:
    low&&z< -25.385&&Math.abs(x-mlCentre)<6.29?6.42:low&&inRing(x,z,stageWell)?ceilingBelow(x,z):n===2&&z< -3.66?4.19:r.h
  perimeter(r)
  partitions(r,{cladding:.445,
    ignore:[[-6.211,14.803,-1.18,18.129],[-26.372,14.81,-21.331,18.123],[19.238,14.872,24.324,18.16],[3.309,14.959,6.514,18.276]],
    color:low?0xe0d3bd:fawn,trim:plinth,wood:0x9c633b,
    top:(x,z)=>low&&inRing(x,z,stageWell)?ceilingBelow(x,z):r.h,
    paint:(x,z)=>z> -5.51&&z<15.1?0xd0c0a4:z>20.16&&z<28.78?0xefe9dc:fawn,
    door:(x,z)=>n===1&&x< -21&&z>20.5||z< -3.57||Math.abs(x-mlCentre)<4.34&&z>27||low&&z>13&&z<16.32?'omit':'open',
    skip:(x,z,w,d)=>z< -3.62&&overAudience(x,z,n)||
      n===1&&z<16.624&&z>14.653&&(x< -6.105||x>6.231)||
      n===2&&Math.abs(x-mlCentre)<4.318&&z>30.83||
      n===1&&((x< -21&&z>22.284&&z<24.123)||(Math.abs(x-mlCentre)>21&&z<15.92)||z>32.271||Math.abs(x+30.217)<.31&&z>23.2&&z<25.86||
      Math.abs(x-mlCentre)>4.45&&Math.abs(x-mlCentre)<4.988&&z>11.513&&z<14.787)||
      n>1&&(z>33.927||z>14.605&&z<15.004||Math.abs(x-mlCentre)>30.54)
  })
  for(const {x,z,a,run,landing,mirror} of languageCores){
    for(let lower=1;lower<=2;lower++)returnStair(r,x,z,a,1.372,run,landing,mlStops[lower]-mlStops[lower-1],lower,false,mirror)
    const width=run+landing+.159
    const p=(u:number,v:number)=>local(x,z,a,u,v)
    for(const side of [-1,1]){
      const [X,Z]=p(1.428*side,-width*.5)
      m.box(X,r.h/2,Z,.097,r.h+.023,width,fawn,PLASTER,a)
      r.wall(p(1.428*side,-width),p(1.428*side,0),.056,r.h)
    }
    const [X,Z]=p(0,-width)
    m.box(X,r.h/2,Z,2.946,r.h+.031,.119,0xb18e70,BRICK,a)
    r.wall(p(-1.43,-width),p(1.43,-width),.081,r.h)
    const [u,v]=p(0,.051)
    m.box(u,2.714,v,1.306,.326,.054,0x443d39,PAINT,a)
    const [i,j]=p(0,.083)
    r.label('STAIRS',i,2.712,j,1.128,.247,a,0x443d39,ivory)
  }
  r.elevator(3.644,16.661,-half,false,[1,2,3],'Modern Languages',1.193)
  lightGrid(r,3.235,3.281,1.052,(x,z)=>z< -3.661||n===2&&inRing(x,z,atrium))
}
function lobby(r:Room){
  const n=r.level,m=r.m
  if(n===3){
    for(const [a,b,len,t] of segments(atrium,true)){
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
      guard(r,x,0,z,len,t,0,0)
      m.box(x,1.152,z,len+.035,.072,.083,0x83563c,WOOD,t)
      m.box(x,-.104,z,len+.024,.221,.139,0xcbbca6,STONE,t)
    }
    for(let k=-2;k<=2;k++){
      m.box(mlCentre+k*1.077,r.h-.044,24.517,1.032,.103,6.553,0xe6f5ff,LIGHT)
      m.box(mlCentre+k*1.077,r.h-.158,24.527,.036,.271,6.602,0x8d877d,STEEL)
    }
  }
  if(n===2){
    r.zone('Theatre lobby',mlCentre,25.094,9.129,10.691)
    for(const z of [20.584,28.585])for(const x of [-3.498,1.584]){
      m.box(x,3.54,z,.302,7.096,.302,0xb2a694,STONE,.786)
      m.box(x,.123,z,.335,.261,.335,0x5a5655,STEEL,.786)
      r.block(x,z,.302,.302,.786,4)
    }
    for(const x of [-4.274,2.346]){
      m.box(x,1.346,31.034,1.976,2.73,.068,0x779495,0)
      for(const s of [-1,1])m.box(x+s*.972,1.346,31.034,.06,2.744,.104,ivory,STEEL)
      r.block(x,31.034,1.971,.096,0,2.71)
    }
    m.box(mlCentre,2.787,31.034,8.557,.17,.152,trim,STEEL)
    m.horizontal(mlCentre,.011,31.58,5.312,2.511,0x4c4942,CARPET)
    notices(r,-5.551,24.812,half,4.385,['French Studies','Study abroad','Arabic'],0x97332a)
    notices(r,3.604,24.514,-half,4.192,['Germanic & Slavic Studies','German','Russian'],0xd29133)
    m.box(1.69,2.942,15.08,3.126,.326,.097,ink)
    r.label('THEATRE OF THE ARTS',1.69,2.945,15.143,2.908,.27,0,ink,ivory)
    for(let k=0;k<4;k++){
      const z=1.07+3.248*k
      m.box(3.635,1.685,z,.062,1.936,1.381,0x46332c,WOOD)
      r.label(['DRAMA','MUSIC','DANCE','LIVE'][k],3.589,1.69,z,1.209,1.65,-half,[0xa9392a,0x18686d,0x885268,0xbd642c][k],ivory)
      stripLight(r,2.902,z,1.258,half)
    }
    for(const p of [[2.879,28.88],[-4.672,29.498],[3.12,18.942]])r.plant(p[0],p[1],true,.862)
  }
  if(n>=2){
    for(const x of [-21.536,19.781]){
      m.box(x,2.784,19.49,2.206,.312,.092,ink)
      for(const s of [-1,1])r.label(n===3?'ML  301–358':'ML  201–259',x,2.784,19.49+s*.051,1.981,.267,s>0?0:pi,ink,ivory)
    }
    classes(r,{top:0xd8bc95,carpet:0x696a6b})
  }
}
const trim=0xe8e4d9
function cafe(r:Room){
  const {m}=r
  r.zone('Tim Hortons',-25.09,26.694,10.343,12.036)
  m.box(-26.871,.521,21.921,5.946,1.049,.781,0x9f6543,WOOD)
  m.box(-26.871,1.047,21.921,6.049,.086,.887,0xc8b49b,STONE)
  r.block(-26.871,21.921,5.94,.786,0,1.121)
  for(let i=0;i<3;i++){
    const x=-29.017+i*1.814
    m.box(x,2.294,21.324,1.821,1.041,.131,ink)
    m.face(x,2.29,21.397,1.722,.971,ivory,LIGHT)
    r.label(['Tim Hortons','COFFEE','BREAKFAST'][i],x,2.569,21.41,1.678,.253,0,0xa4211f,ivory)
    for(let j=0;j<5;j++){
      for(let k=0;k<2;k++)m.box(x-.438+k*.812,2.284-j*.076,21.414,.597,.017,.008,0x42281f)
    }
    m.box(x-.662,1.339,21.913,.393,.489,.343,0x3b3834,STEEL)
    m.box(x-.662,1.413,22.096,.32,.251,.017,0x446178,LIGHT)
    m.post(x-.283,1.089,22.074,.214,.066,0xa12b26,12,.081)
    m.post(x-.283,1.302,22.074,.018,.084,ivory,12)
  }
  r.counter(words('languages.counter.get-a-coffee'),-26.239,22.56,'coffee')
  r.patron('barista',-26.194,21.256,.051)
  m.box(-23.028,2.548,22.671,1.544,.604,.157,0x912c28)
  r.label('Tim Hortons',-23.028,2.548,22.763,1.482,.527,0,0xa62225,ivory)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const x=-28.593+i*2.872,z=26.711+j*2.01
    if(!i&&j===2)continue
    m.frame(x,0,z,0,()=>tableTop(m,1.226,.702,0xede2c8,.753,true))
    r.block(x,z,1.232,.722,0,.789)
    for(const s of [-1,1]){
      const a=s>0?-half:half,u=x+s*.865
      r.prop('chair-red',u,z,a)
    }
  }
  r.block(-26.275,32.001,4.971,.414,0,.64,true)
  r.sight.box(...r.world(-26.275,32.189),4.964,.159,r.yaw,r.y+.118,2.746,true,r.l)
  for(let i=0;i<3;i++){
    const x=-27.917+1.643*i
    m.box(x,1.847,32.21,1.561,1.935,.066,0x992620)
    r.label(['Always fresh','Tim Hortons','Always Tim’s'][i],x,1.85,32.161,1.431,.84,pi,0x982421,ivory)
    m.box(x,.502,31.991,1.614,.148,.387,0x573830,WOOD)
  }
  for(let i=0;i<2;i++)notices(r,-6.119+17.426*i,23.308,0,3.389,['Arts','Languages','Waterloo'],0xb3322d)
}
export function languages(r:Room){
  core(r)
  if(r.ground)cafe(r)
  else lobby(r)
  if(r.level<=2)playhouse(r)
}
