import {shopCeiling,suspended,threeHalls} from './eng-three-halls.ts'
import {half} from './furniture.ts'
import {bounds,type Ring} from './geo.ts'
import {glassPanels} from './eng-glazing.ts'
import {lightGrid,partitionSteps,perimeter} from './measured.ts'
import {crossingStair,machineShop,northEntry,offices,topOffice} from './eng-three-plan.ts'
import {entryRise,liftRise,northStairs,stairAt,threeFlights,threePlate} from './eng-three-stairs.ts'
import {buildNow,LIGHT,PLASTER,TILE} from './mesh.ts'
import type {Room} from './room.ts'

const near=(x:number,y:number,d=.169)=>Math.abs(x-y)<d
const stairHall=(n:number,x:number,z:number)=>stairAt(northStairs,n,x,z)||
  (n===2||n===3)&&x<62.78&&z>81.108&&z<86.026

function publicDoor(n:number,x:number,z:number){
  if(n===1)return near(x,64.613,1.037)&&near(z,60.38)||
    near(x,66.46)&&near(z,61.30)||near(x,73.16)&&near(z,64.604,.557)||
    near(x,75.36,.648)&&near(z,65.86)||near(x,93.44)&&near(z,74.24)||near(x,79.21)&&near(z,68.514,.63)||
    near(x,91.91)&&near(z,71.34)||near(x,92.62)&&near(z,69.63)
  if(n===2)return near(x,87.157,.568)&&near(z,77.75)||near(x,64.64,.722)&&z>=84.33||near(x,63.1)&&near(z,84.58)||
    near(x,98.141)&&near(z,109.31)||near(x,104.52)&&near(z,106.83)||
    near(x,104.96,.761)&&near(z,104.95)||near(x,94.597)&&near(z,111.08,1.112)||
    near(x,93.08,.721)&&near(z,114.106)||near(x,66.36)&&near(z,158.262,.551)||
    near(z,130.122,.948)&&[94.59,112.86,116.33].some(u=>near(x,u))
  if(n===3)return near(x,67.03)&&near(z,63.57)||
    near(x,72.78)&&near(z,64.671,.61)||near(x,98.09)&&near(z,76.26)||
    near(x,105.19)&&near(z,108.23)||near(x,96.962,1.689)&&near(z,103.68)
  return near(x,67)&&near(z,63.60)||near(x,98.28)&&near(z,75.62)||near(x,105.17)&&near(z,107.85)
}

function* grille(r:Room){
  const n=r.level
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(stairAt(northStairs,n,x,z))return true
    // The curtain in the stair lobby has a wide sill line on both
    // upper drawings. The tall glass above that sill faces north.
    if(n>=3&&x<66.469&&z<58.034&&w>4.411)return true
    if(n!==2&&x>69.339&&x<71.94&&z<61.236)return true
    if(n===1){
      if(x<65.98&&z<58.16||near(x,67.91,.24)&&near(z,62.545,.362))return true
      if(x>62.55&&x<66.109&&z>63.343)return true
      if(x>85.715&&x<93.615&&z>75.38&&z<76.154)return true
      if(x>93.585&&z>73.631&&z<76.263)return true
    }
    if(n===2){
      if(x<66.114&&x>62.618&&z<83.34)return true
      if(z<86.167&&x<62.723)return true
      if(near(x,62.982)&&near(z,87.6,.719))return true
      if(x>107.634&&near(z,107.801,.591))return true
      if(near(z,161.977)&&near(x,64.647,1.071)||near(x,58.373)&&near(z,163.813,.941))return true
    }
    if(n===3&&x<62.591&&z<85.954)return true
    if(n===3&&x<62.92&&z>81.593&&z<85.507&&d>1.204)return true
    if(n===3&&x-w*.5<97.228&&z>104.067&&z<104.612&&w>5.12)return true
    if(n>1&&x>=102.481&&x<103.197&&z>104.63&&z<107.455)return true
    if(n>1&&x>107.031&&z>104.231&&z<107.087)return true
    if(n===4&&x>103.111&&x<105.341&&z>=103.69&&z<104.225)return true
    if(n===4&&x>95.005&&x<99.054&&z>104.732&&z<107.47&&w<2.471)return true
    return false
  }
  const street=(x:number,z:number)=>n===2&&(near(z,111.52,1.842)||near(x,64.618,1.922)||near(x,93.102,1.942))
  const sill=(x:number,z:number)=>n===1&&x>100.69&&z>73.405?entryRise:0
  yield* partitionSteps(r,{cladding:.472,skip,sill,color:0xe3ddd1,trim:0x514638,wood:0x9a8063,
    paint:(x,z)=>street(x,z)?0xdccead:0xe5dfd2,
    courses:(x,z)=>street(x,z)?[.203,0xf3e8ce]:undefined,
    paintDoor:(x,z)=>n===2&&street(x,z)?0x546d8e:undefined,
    door:(x,z)=>skip(x,z,0,0)?'omit':publicDoor(n,x,z)?'open':'closed'})
  yield
  glassPanels(r,{edge:.422,skip})
  if(n===2){
    // North wall of 2131. The shaft fill on the vector sheet extends
    // all the way through the stair, including the exterior wall panel.
    r.divider(99.674,104.093,5.623,0,0xe5dfd2)
    r.divider(63.017,157.953,1.391,half,0xdccead,NaN,true)
  }
  perimeter(r)
}

function bridgeLift(r:Room){
  r.elevator(107.303,105.784,-half,false,[2,3,4],'E5 bridge',.872,0,r.level===2?{x:.924,depth:.19}:undefined)
}

// The fourth plan contains an enclosed stair and lift tower southeast of
// the office wing. It opens onto the bridge above the lower laboratory roof.
function landing(r:Room,holes:Ring[]){
  const {m,outer,h,y}=r
  r.outer=crossingStair
  r.annexes=[crossingStair]
  r.h=3.794
  m.slab(r.outer,liftRise,0xbab9b6,TILE,holes)
  m.slab(r.outer,liftRise+r.h,0xe4e3df,PLASTER,[],true)
  r.y+=liftRise
  m.frame(0,liftRise,0,0,()=>r.glass.frame(0,liftRise,0,0,()=>{
    // Finish inside the temporary coordinate frame of the landing.
    buildNow(grille(r))
    bridgeLift(r)
    m.box(104.163,3.721,106.587,1.136,.081,.432,0xfffde6,LIGHT)
    m.box(96.28,3.721,106.587,1.136,.081,.432,0xfffde6,LIGHT)
  }))
  r.zone('E3 · E5 bridge',102.087,106.691,15.291,5.146)
  r.outer=outer
  r.y=y
  r.h=h
  r.bounds=bounds([...outer,...crossingStair])
}

export function* engineeringThreeInterior(r:Room){
  const {m,level:n}=r
  const below:Ring[]=[],above:Ring[]=[]
  r.h=[0,offices-northEntry-.328,offices-machineShop-.328,topOffice-offices-.328,4.07][n]
  threeFlights(r,below,above)
  r.headroom=(x,z,y=0)=>n===2&&shopCeiling(x,z)?suspended:n===4&&z>101.4?liftRise+3.794:stairHall(n,x,z)?Math.max(r.h,y+3.153):r.h
  const slab=threePlate(n)
  r.floorVoids.push(...below)
  m.slab(slab,0,n===2?0xb0aca0:0xc7c2b4,TILE,n===4?below.filter(p=>p[0][1]<90):below)
  m.slab(slab,r.h,0xe7e4d9,PLASTER,above,true)
  yield* grille(r)
  yield
  if(n!==2)r.elevator(70.578,61.129,0,false,[1,3,4],'North',1.017)
  if(n===2||n===3)bridgeLift(r)
  threeHalls(r)
  yield
  lightGrid(r,4.077,4.52,1.122,(x,z)=>stairHall(n,x,z)||n===2&&(z<84.23&&x<66.252||shopCeiling(x,z)))
  if(n===4)landing(r,below.filter(p=>p[0][1]>90))
  yield
}
