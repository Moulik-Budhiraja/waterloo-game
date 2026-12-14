import {annexCut,optAnnex} from './optometry-annex.ts'
import {visitorDoor} from './optometry-entry.ts'
import {optCommons} from './optometry-commons.ts'
import {optTheatre} from './optometry-theatre.ts'
import {optFlatRoom} from "./optometry-teaching.ts"
import {boxRing,inRing,type Ring} from './geo.ts'
import {edgeFrame,insideDistance} from './layout.ts'
import {perimeter,partitions,lightGrid} from './measured.ts'
import {flight,guard,radialCut,radialStair,returnStair,type RadialStair} from './stairs.ts'
import {PLASTER,STONE,TERRAZZO,PANEL} from './mesh.ts'
import {pi,half,ink,ivory} from './furniture.ts'
import {optAuditorium,optPlate,optSection} from './optometry-plan.ts'
import type {Room} from './room.ts'

const concrete=0xc5c1b6,trim=0x4d5353
const spiral:RadialStair={x:30.921,z:14.224,start:-.18,sweep:4.78,radius:1.268,width:1.04,
  rise:optSection[1],lower:1,steps:22,openOuter:true}
const atrium:Ring=[[3.522,6.464],[26.674,6.464],[26.674,14.878],[3.522,14.878]]
// Two overlooking galleries in the 2009 addition. Each stair opening is
// distinct from the double-height space beside it.
const commons:Ring[]=[[[2.822,25.963],[18.079,25.963],[18.079,32.089],[2.822,31.769]],
  boxRing(-1.674,43.288,6.239,13.487,0)]
const core=[15.668,21.472] as const
function holes(n:number):Ring[]{
  if(n<2||n>4)return []
  const list=[boxRing(core[0],23.521,3.684,4.098,0)]
  if(n===2)list.push(boxRing(-32.499,27.912,5.375,1.502,0),atrium,annexCut,radialCut(spiral),...commons)
  if(n===4)list.push(optAuditorium)
  return list
}
const inCore=(x:number,z:number)=>x>9.63&&x<17.982&&z>16.863&&z<25.951
const annex=(x:number,z:number)=>x< -19.462&&z>37.47
// The stair and lift share the landing in the south core. Register each
// run on both floors. The long lightwell stair beside Lot X is separate.
function circulation(r:Room){
  const {level:n,m}=r
  for(let lower=1;lower<4;lower++)
    returnStair(r,...core,pi,1.808,2.558,1.473,optSection[lower]-optSection[lower-1],lower,false,-1)
  for(const x of [13.781,17.553])r.divider(x,23.471,4.589,half,concrete)
  r.elevator(12.216,19.797,pi,false,[1,2,3,4],'Optometry',.951)
  r.zone('South stairs',15.668,22.787,3.751,5.884)
  r.label(String(n),15.663,1.536,25.59,.486,.653,pi,ink,ivory)
  m.box(15.667,r.h*.5,25.692,3.881,r.h+.181,.16,concrete,STONE)
  r.wall([13.737,25.661],[17.676,25.661])
  if(n>2)return
  flight(r,{from:[-29.837,27.912],to:[-35.161,27.912],y:n===1?0:-optSection[1],
    width:1.352,steps:11,landing:0,rise:optSection[1],lower:1,draw:n===1,brushed:true})
  radialStair(r,spiral)
  r.zone('Lot X staircase',-32.5,27.912,6.95,1.622)
  if(n===1){
    r.zone('School entrance',31.751,18.865,6.937,4.167)
    r.zone('Eye Opener Café',9.231,28.965,17.759,6.017)
    m.post(spiral.x,0,spiral.z,optSection[1]+1.17,.643,0xc8c1b8,24)
    r.block(spiral.x,spiral.z,1.051,1.051,0,r.h)
  }else{
    r.zone('Parking Lot X',-46.631,27.567,4.401,4.987)
    for(const hole of [atrium,...commons])for(const e of edgeFrame(hole))guard(r,e.x,0,e.z,e.length,e.yaw)
    r.block(spiral.x,spiral.z,1.051,1.051,0,1.233)
  }
}

function insideWalls(r:Room){
  const n=r.level,m=r.m,shell=optPlate(n)
  perimeter(r)
  for(const e of edgeFrame(r.outer)){
    // Keep external apertures open. The separate exterior shell carries
    // both faces of those walls and all glazing.
    if(insideDistance(e.x,e.z,shell)<.082)continue
    // Extend into the ceiling void without reaching the top of the
    // roof membrane. Coplanar partition caps flicker through from above.
    m.box(e.x,r.h/2,e.z,e.length+.074,r.h+.142,.152,0xe4dfd6,PLASTER,e.yaw)
  }
  const skip=(x:number,z:number)=>{
    if(inCore(x,z)||insideDistance(x,z,r.outer)<.228)return true
    if(n<=2){
      if(n===2&&x>1.214&&z>31.556)return true
      if(annex(x,z)||x< -21&&z>36.956||Math.hypot(x-spiral.x,z-spiral.z)<2.668)return true
      if(x> -1.7&&x<5.365&&z>17.137&&z<25.948||x>4.118&&z>25.651)return true
      if(x>23.12&&x<36&&z>15.145)return true
      if(x< -28&&z<31.51)return true
      if(n===1&&x< -1&&z>35.91&&z<51.17)return true
      if(n===2&&x> -16.254&&x<1.73&&z>36.11&&z<50.383)return true
    }
    if(n===3&&x>4.237&&x<30.565&&z> -12.839&&z<15.38)return true
    return n===4&&(x>5.333||x>2.764&&z>3.854)
  }
  const door=(x:number,z:number)=>{
    if(skip(x,z))return 'omit'
    if(n===3&&Math.abs(x-1.54)<.085&&z< -2.239)return 'open'
    if(n===4&&(Math.abs(x-3.7)<.107&&z> -6||Math.abs(x-2.02)<.07&&z>2))return 'open'
    if(n<=2&&x< -9&&z>32&&(z<35||n===2&&x< -17.68))return 'open'
    return 'closed'
  }
  partitions(r,{skip,door,cladding:.461,color:0xe6e2d9,wood:0xb97e46,trim})
  if(n===1||n===2){
    // The clinical branch is shut beyond the public concourse.
    if(n===2){
      r.divider(17.454,6.124,27.306,0,0xc5b8a2,NaN,false,2.563)
      for(const x of [3.849,31.059])r.divider(x,-3.091,18.668,half,0xb5ab97)
      r.divider(17.454,-12.373,27.329,0,0xc5b8a2)
      r.block(17.454,-3.09,27.251,18.381,0,r.h)
    }
    // First-floor corridor, gold aggregate and the narrow glazed return.
    const cols=[-43.954,-36.311,-28.537,-20.849,-13.121,-5.546]
    for(const x of cols)if(x< -28||n===1&&x< -21)
      for(const z of [26.578,29.946])r.column(x,z,concrete,.194,true)
    m.horizontal(-14.438,.007,29.079,28.501,5.584,0xbbaa85,TERRAZZO)
    if(n===2){
      visitorDoor(r)
    }
  }
}
export function optRoom(r:Room){
  const {level:n,m}=r
  r.floorVoids=holes(n)
  r.holes=r.floorVoids.filter(p=>p!==annexCut)
  if(n>1)r.holdInside=(x,z)=>inRing(x,z,r.outer)
  r.headroom=(x,z)=>{
    if(n===1&&(annex(x,z)||inRing(x,z,atrium)||commons.some(p=>inRing(x,z,p))))return optSection[2]-.227
    if(n===3&&inRing(x,z,optAuditorium))return optSection[4]-optSection[2]-.235
    if(inCore(x,z)||n===1&&(Math.hypot(x-spiral.x,z-spiral.z)<2.45||x< -29&&z>27&&z<29))return r.h+3.818
    return r.h
  }
  if(n===3)r.floorVoids.push(optAuditorium)
  if(n===2)r.holes.push(boxRing(17.454,-3.09,27.251,18.381,0))
  m.slab(r.outer,0,n<=2?0xbba883:0xc8bfae,TERRAZZO,r.floorVoids)
  const top=holes(n+1)
  if(n===2)top.push(optAuditorium)
  m.slab(r.outer,r.h,0xe7e6e1,PANEL,top,true)
  insideWalls(r)
  circulation(r)
  if(n>=3){optFlatRoom(r);optTheatre(r)}
  else optAnnex(r)
  optCommons(r)
  lightGrid(r,3.204,3.048,1.323,(x,z)=>top.some(p=>inRing(x,z,p))||inCore(x,z)||
    n<3&&annex(x,z)||n>2&&(x<3.4||n===3&&inRing(x,z,optAuditorium)))
}
