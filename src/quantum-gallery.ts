import {tableTop,book,cup,half,pi,oak,mahogany,ink,ivory,red,silver} from './furniture.ts'
import {board} from './classroom.ts'
import {teaching,pane,bay} from './academic-space.ts'
import {stripLight} from './measured.ts'
import type {Room} from './room.ts'
import {LIGHT,STONE,WOOD,BOARD,SLATS,STEEL,PLASTER,CARPET,PAINT,SOIL,UPHOLSTERY,tint} from './mesh.ts'
import {local,random} from './geo.ts'
import {guard} from './stairs.ts'
import {qHeights} from './quantum-plan.ts'

const alu=0xb6b9b6,charcoal=0x43464b
function worktop(r:Room,x:number,z:number,w:number,a=0){
  const m=r.m
  r.block(x,z,w,.619,a,1.108)
  m.frame(x,.012,z,a,()=>{
    m.box(0,.501,0,w-.02,1.014,.381,0x965b36,WOOD)
    m.box(0,1.034,0,w,.078,.621,0xf0eae1,PLASTER)
    m.box(0,.069,0,w+.004,.139,.403,charcoal)
    for(let j=.241;j<w;j+=1.639)m.box(j-w*.5,.5,.196,.007,.853,.016,0x595150)
    const count=Math.floor(w/.756)
    for(let j=0;j<count;j++){
      const u=(j+.5)*w/count-w*.5
      const at=local(x,z,a,u,.54)
      const turned=a+pi+.13*Math.sin(x+j)
      r.prop('stool',...at,turned)
      if(j%4===1){cup(m,u+.116,1.081,.098);book(m,u-.142,1.083,0,.074,0x45565a)}
      r.seat(...at,turned,.269)
    }
  })
}
function roundTable(r:Room,x:number,z:number,a=0,n=3){
  const m=r.m
  m.post(x,.031,z,.029,.326,0x696d6f,15,.326,STEEL)
  m.post(x,.057,z,.681,.064,silver,8,.064,STEEL)
  m.post(x,.743,z,.069,.521,0xf0ede5,24,.521,PLASTER)
  for(let j=0;j<n;j++){
    const yaw=a+j*2*pi/n
    r.prop('chair-wood',...local(x,z,yaw,0,.771),yaw+pi)
  }
  if(r.rnd()<.69){cup(m,x-.294,.779,z+.047);r.prop('laptop',x+.113,z,a,.78)}
  r.block(x,z,1.515,1.538,a,.919,false)
}
function lounge(r:Room){
  const {m,level:n}=r,h=r.h
  if(n===0){
    r.zone('IQC lounge',-.431,-20.83,10.358,13.359)
    roundTable(r,.891,-25.624,.49)
    roundTable(r,3.64,-25.15,.192)
    roundTable(r,3.689,-21.806,.004)
    r.bench('sofa-black',-.358,-11.923)
    r.bench('sofa-black',3.162,-11.929)
    return
  }
  if(n===5)return
  const [u,v]=n===1?[0,-14.482]:[6.56,-24.567]
  r.zone('Institute for Quantum Computing',u,v,11.305,12.34)
  // Glazed sides around the oak stair void, with the risers exposed
  // where the gallery joins it.
  for(const x of [-4.184,7.151])for(const z of [-29.91,-17.386]){
    if(x<0&&n===1&&z> -20)continue
    r.column(x,z,0xb7b4ae,.306,true)
  }
  if(n<=2){
    for(let i=0;i<3;i++){
      const y=h-.43-.07*i
      const a=(i-1)*.731-i*.039
      stripLight(r,1.224,y>4?-27.361:-26.778,7.215,a,y)
    }
  }
  if(n===1){
    worktop(r,1.626,-20.744,4.416,half)
    roundTable(r,4.466,-23.516,.331)
    roundTable(r,4.592,-20.16,.115)
    roundTable(r,-.802,-25.776,1.493,4)
    teaching(r,bay(-9.061,-28.052,-2.573,-18.509),'south',true,false)
    r.zone('IQC seminar room · 1201',-5.591,-23.192,7.031,9.636)
    // The interior sliding doors align with the observation corridor.
    pane(r,.799,-12.548,8.919,0,[-2.337], '', 'full',3.23,0xe1e3dc,alu)
    pane(r,6.651,-12.709,2.965,0,[.026],'','full',1.785,ivory,alu)
    m.box(4.872,1.953,-12.318,.338,3.906,.816,0xb4b6b3,STEEL)
    m.post(4.263,0,-12.074,.789,.204,alu,12,.211,STEEL)
    m.post(4.263,.788,-12.074,.039,.162,ink,12)
    // A run of fitted cabinets and the recessed red kitchen splashback.
    m.box(.564,1.625,-29.814,6.892,3.235,.28,0xd7d3c8,PLASTER)
    m.box(.561,1.482,-29.587,6.627,1.167,.199,0xd1411e,PAINT)
    m.box(.561,.495,-29.351,6.662,.962,.732,0xd7d0c4,WOOD)
    for(let j=0;j<8;j++)m.box(-2.23+j*.821,.491,-28.963,.811,.834,.039,0xd7d4c7,PLASTER)
    m.box(.561,.993,-29.348,6.719,.069,.843,0xefeae1,STONE)
    for(const x of [-.493,2.426]){
      m.box(x,1.273,-29.302,.444,.536,.434,silver,STEEL)
      m.box(x,1.215,-29.079,.361,.294,.03,ink)
      cup(m,x,1.037,-29.057)
    }
    r.block(.521,-29.321,6.718,.856,0,1.469)
    stripLight(r,.591,-29.27,6.297,0,2.082)
    for(const x of [-12.663,-8.658])worktop(r,x,-13.704,3.145,pi)
    pane(r,-10.724,-12.239,12.15,0,[],'','full',1.8,ivory,alu)
    r.zone('IQC study area',-10.682,-13.894,11.34,2.912)
  }
  if(n===2){
    r.zone('IQC terrace',-40,-19,17,16.94)
    // A walk-out rooftop on the west. The curtain wall on the interior
    // face of 2101 continues across to the reading terrace.
    r.carpet(-40.132,-22.319,17.21,17.459,0x515358,0,STONE)
    const garden=0x4b6539
    const seed=random(367)
    m.box(-39.712,.223,-27.066,13.48,.434,7.119,0x494b4b,STEEL)
    m.box(-39.712,.441,-27.066,13.361,.053,7.014,0x688445,SOIL)
    r.block(-39.712,-27.066,13.458,7.11,0,.549)
    for(let i=0;i<315;i++){
      const x=-46.33+seed()*13.23,z=-30.493+6.925*seed(),w=.057+seed()*.084
      for(let j=0;j<3;j++){
        const a=seed()-.5
        m.tri([x-w,.455,z-a*w],[x+w,.455,z+a*w],[x+.37*a,.541+seed()*.469,z-.121],tint(i%3===0?0x9ea640:garden,.65+seed()),PAINT)
      }
    }
    for(const x of [-44.176,-39.971,-35.96]){
      m.box(x,.217,-16.597,3.4,.431,.518,0xa4a5a2,STONE)
      for(let i=0;i<5;i++)m.box(x,.467,-16.832+i*.116,3.44,.075,.109,0xc8995e,WOOD)
      r.block(x,-16.597,3.411,.526,0,.563)
      for(const u of [-1,.103,1.01])r.seat(x+u,-16.597,pi)
    }
    for(const z of [-31.046,-13.631])guard(r,-40.064,0,z,17.522,0,0x737475,.182,false)
    guard(r,-48.663,0,-22.311,17.581,half,0x797d7e,.194,false)
    for(const z of [-22.255,-19.227])r.wall([-31.364,z],[-33.078,z],.123,2.981)
    r.wall([-31.391,-30.495],[-31.391,-22.118],.085)
    r.wall([-31.391,-19.361],[-31.391,-19.087],.085)
    r.wall([-31.391,-19.087],[-23.766,-19.087],.08)
    worktop(r,-27.016,-29.955,7.19,0)
    roundTable(r,-27.479,-23.461,.097,4)
    roundTable(r,-28.207,-26.022,.649,4)
    r.bench('sofa-grey',-22.963,-15.186,pi)
    r.bench('sofa-grey',-26.339,-15.189,pi)
    roundTable(r,1.381,-30.887,.021,4)
    for(const v of [-23.807,-19.809])r.bench('seat-wood',6.098,v,half)
  }
  if(n===3||n===4){
    // The north windows here belong to separate offices. A continuous
    // bar across 3119/3121 would cross the dividing wall.
    for(const x of [-33.74,-29.738,-26.026,-22.213]){
      m.frame(x,0,-34.212,0,()=>tableTop(m,1.671,.714,0xb1956e,.761,true))
      r.prop('display',x,-34.292,0,.765)
      r.prop('chair-grey',x,-33.503,pi)
    }
    if(n===3)worktop(r,-21.811,-18.912,3.729,0)
    else worktop(r,-27.966,-20.766,5.282,-half)
    worktop(r,-34.959,-21.828,5.348,half)
    if(n===3){
      roundTable(r,-31.379,-20.661,.181,4)
      roundTable(r,-28.377,-22.284,.879)
      r.bench('sofa-grey',-29.903,-17.317,pi)
    }
    for(const j of [-1,1])stripLight(r,.4+j*1.46,-22.528,6.025,j*.578,n===3?6.281:4.306)
  }
}
// Keep the original mesh and barrier ordinals intact for survey and failed loads.
// The lab owner swaps only these ranges when all of its inserts are ready.
export const galleryRanges=new WeakMap<Room,number[]>()
export function galleryPartition(r:Room,x:number,z:number,w:number,d:number){
  if(r.level===1&&w>8&&d<.2&&x-w/2<4.084&&x+w/2> -16.202&&z> -6.35&&z< -5.9){
    const list=galleryRanges.get(r)??[]
    list.push(r.m.indices.length)
    galleryRanges.set(r,list)
  }
}
function redLab(r:Room){
  const {m}=r
  r.zone('Quantum-Nano Centre',.065,-8.862,30.819,6.141)
  galleryRanges.get(r)?.push(m.indices.length)
  m.box(-6.107,2.389,-5.97,21.596,4.752,.27,0x4b4947,71)
  m.box(-6.059,2.056,-6.16,20.594,2.57,.367,alu,STEEL)
  m.face(-6.059,2.06,-6.354,20.25,2.218,0xec4c0d,72,pi)
  for(let i=0;i<=14;i++){
    const x=-16.202+i*1.449
    m.box(x,2.06,-6.354,.038,2.263,.062,0x48291f,STEEL)
    m.box(x,3.144,-6.379,.672,.016,.018,0xff9c4a,LIGHT)
  }
  for(let i=0;i<7;i++)m.box(-14.827+i*2.921,.434,-6.142,2.895,.861,.182,0xa5a6a3,STEEL)
  r.wall([-16.824,-6.263],[4.45,-6.263],.125)
  pane(r,-17,-10.288,5.467,-half,[-.998,.982],'','full',1.784,ivory,alu)
  r.carpet(-19.106,-10.386,3.656,5.088,0x424744)
  for(let i=0;i<3;i++){
    const x=-20.246+i*1.353
    stripLight(r,x,-10.294,3.742,half,3.7)
  }
  for(let i=0;i<3;i++){
    const x=12.562+3.151*i
    m.box(x,1.998,-5.814,3.139,3.991,.199,0xd4cac0,PLASTER)
    board(r,x,-5.953,pi,3.072)
    stripLight(r,x,-6.124,3.081,0,3.286)
  }
  m.box(16.511,.536,-6.432,5.691,1.079,.631,0xf3efe7,PLASTER)
  m.box(16.511,1.102,-6.431,5.727,.061,.639,ivory,STONE)
  r.block(16.511,-6.432,5.693,.638,0,1.103)
  r.patron('study',14.913,-7.347,.129)
}
export function galleries(r:Room){
  const {m,level:n}=r
  lounge(r)
  if(n===1)redLab(r)
  if(n===2){
    m.box(-6.132,r.h/2,-5.85,21.572,r.h,.241,0x585b5b,71)
    r.wall([-16.812,-5.968],[4.56,-5.968],.119)
    for(const x of [-15.277,-12.166,-8.391,-4.746,-1.13,2.99])stripLight(r,x,-12.315,2.951)
  }
  if(n<=2)for(let i=0;i<12;i++){
    const x=6.14+i*3.486
    for(const z of [-6.717,-11.242])if(x<11.8||x>24.597)stripLight(r,x,z,3.407)
  }
  if(n===2||n===1){
    for(const x of [8.011,37.272])m.box(x,2.469,-10.147,.226,5.001,.243,0xadacab,STONE)
    for(const z of [-9.193,-2.295,5.398,12.175,20.457,27.915]){
      r.column(45.957,z,0xbab9b5,.294,false)
      if(z>=-5){
        const x=45.226
        worktop(r,x,z-2.853,4.661,-half)
      }
    }
    for(const z of [-16.936,-10.828])r.bench('seat-black',41.74,z,-half)
  }
  if(n>=3)for(const x of [8.224,10.916,29.682,32.841]){
    const z=-9.413
    if(n===3)roundTable(r,x,z,.109,2)
    else r.bench('seat-black',x,z,pi)
  }
}
