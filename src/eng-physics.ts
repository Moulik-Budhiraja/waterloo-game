import {physicsFoyers} from './eng-physics-study.ts'
import {observatory} from './eng-observatory.ts'
import {optics,roofApron} from './eng-physics-plan.ts'
import {finishPhysics} from './eng-physics-doors.ts'
import {half,pi} from './furniture.ts'
import {bounds,type Ring} from './geo.ts'
import {physicsClasses,physicsCeiling} from './eng-physics-teach.ts'
import {TILE} from './mesh.ts'
import {partitions,perimeter} from './measured.ts'
import {glassPanels} from './eng-glazing.ts'
import {inPhysicsCore,physicsFlights} from './eng-physics-stairs.ts'
import {physicsLanding,physicalBridge} from './eng-physics-link.ts'
import type {Room} from './room.ts'

const close=(a:number,b:number,d=.13)=>Math.abs(a-b)<d
function doors(n:number,x:number,z:number){
  if(n===4)return false
  if(close(z,114.58)&&close(x,-28.6,1.35))return true
  if(close(x,-26.123,.211)&&close(z,116.53,.747))return true
  if(close(x,-26.655)&&close(z,153.217,.75))return true
  if(close(x,n===3?-25.29:n===1?-27.18:-26.66)&&close(z,219.315,.763))return true
  if(n>1&&close(x,-7.251)&&close(z,191.656))return true
  if(close(x,-38.313,.433)&&close(z,200.937,.935))return true
  if(n>1&&close(x,-81.61,.203)&&close(z,198.682))return true
  if(n>1&&close(x,-42.343,.22)&&close(z,200.291,.468))return true
  if(n===1){
    if(close(z,118.25)&&close(x,-28.932,1.021))return true
    if(close(x,-52.535)&&close(z,195.745,1.255))return true
    if(close(x,-51.36)&&close(z,198.28))return true
    if(close(x,-67.7)&&close(z,197.51))return true
    if(close(x,-69.697)&&close(z,195.62,.611))return true
    if(close(x,-80.99)&&close(z,202.24))return true
    if(close(z,185.774)&&(close(x,-63.47,.628)||close(x,-54.146,.625)))return true
  }
  if(n===2){
    if(close(x,-30.378,.163)&&(close(z,178)||close(z,186.54)))return true
    if(close(x,-16.941,.174)&&close(z,222.96,.863))return true
  }
  if(n===3){
    if(close(x,-27.29)&&(close(z,203.695)||close(z,211.65)))return true
    if(close(x,-16.941,.184)&&close(z,222.318,.877))return true
    if(close(x,-6.619)&&close(z,215.018,.726))return true
    if(close(x,-7.592,.635)&&(close(z,213.19)||close(z,216.86)))return true
    if(close(x,-30.9)&&close(z,181.45)||close(x,-29.99)&&close(z,205.76))return true
  }
  return false
}
function corridors(r:Room){
  const {level:n}=r
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(inPhysicsCore(n,x,z))return true
    if(n===3&&close(x,-82.07,.15)&&close(z,198.85,.19)&&w+d<1)return true
    if(n===3&&close(x,-21.34)&&close(z,154.85)&&d>6)return true
    if(x> -26.908&&x< -24.57&&z>177.691&&z<180.483&&w+d<3.2)return true
    if(n<4&&z<114.858&&close(x,-28.595,1.26))return true
    if(n===1&&close(x,-16.776,.242)&&(close(z,153.222,.773)||close(z,222.968,.824)))return true
    if(n===1&&close(z,203.21,.327)&&close(x,-49.632,1.73))return true
    if(n===1&&close(z,188.61,.211)&&close(x,-7.25,.651))return true
    if(n===1&&close(x,-58.01,.082)&&close(z,190.584,.082))return true
    if(n===1&&x< -80.878&&z>198.571&&z<203.132)return true
    return false
  }
  partitions(r,{
    cladding:.46,color:0xe1d9c8,trim:0x726f68,wood:0x9e6842,skip,
    top:(x,z,w,d)=>{
      if(n===2&&x< -38.191&&z>176.177&&z<193.711&&d>1.14)return .847
      if(n===3&&x> -17.228&&x< -16.782&&z>201.843&&z<213.831&&d>1.14)return .847
      if(n===1&&x< -51.378&&x> -63&&z>203.01&&w>1.344)return .813
      return r.h
    },
    door:(x,z)=>skip(x,z,0,0)?'omit':doors(n,x,z)?'open':'closed'
  })
  glassPanels(r,{skip,frame:0x838583,edge:.256})
  perimeter(r)
  r.elevator(-26.889,179.381,-half,false,[1,2,3,4],'Physics',.991,0,n===4?{depth:.55}:n>1?{x:1}:undefined)
  physicsLanding(r)
  finishPhysics(r)
}

export function physicsBuilding(r:Room){
  const {m,level:n,h}=r
  const below:Ring[]=[],above:Ring[]=[]
  physicsFlights(r,below,above)
  r.headroom=(x,z,y=0)=>{
    if(n===4&&z>198.674&&(y>1.711||z>206.696))return 9.2
    if(n===1&&x< -51.198&&x> -66.452&&z>171.784&&z<186.231)return 4.384
    if(n===1&&x< -69.796&&x> -80.87&&z>194.255&&z<203.06)return 3.037
    if(n===2&&x> -38.4&&x< -30.42&&z>176.19&&z<193.604)return 2.991
    if(n===3&&x> -27.176&&x< -16.987&&z>201.97&&z<213.76)return h-.753
    return inPhysicsCore(n,x,z)?h+3.72:h
  }
  r.floorVoids.push(...below)
  const slab=n===3?optics.outline(2):r.outer
  if(n===3)physicalBridge(r)
  m.slab(slab,0,0xc4bbb0,TILE,below)
  physicsCeiling(r,slab,above)
  if(n===4){
    r.outer=[...r.outer.slice(0,2),...roofApron,...r.outer.slice(2)]
    r.bounds=bounds(r.outer)
    observatory(r)
  }
  corridors(r)
  physicsClasses(r)
  physicsFoyers(r)
}
