import {label as words} from './things/localized-text-system/city.ts'
import {weef} from './eng-weef.ts'
import {southStudy} from './eng-south-study.ts'
import {aboveCourt,nearLanding,serviceCourt,withLanding,withoutLanding} from './eng-three-service.ts'
import {aperture} from './aperture.ts'
import {partitions,perimeter} from './measured.ts'
import {glassPanels} from './eng-glazing.ts'
import {inTwoStair,twoFlights} from './eng-two-stairs.ts'
import {lobbyBrick,twoFoyers} from './eng-two-foyer.ts'
import {toCoutts} from './eng-two-tunnel.ts'
import {northStair,twoPlate,wrightBridge} from './eng-two-link.ts'
import {half,pi} from './furniture.ts'
import {PLASTER,TILE} from './mesh.ts'
import {twoClasses} from './eng-two-classes.ts'
import type {Ring} from './geo.ts'
import type {Room} from './room.ts'

const at=(u:number,v:number,d=.186)=>Math.abs(u-v)<d
function open(n:number,x:number,z:number){
  // Paired fire doors across the length of the east-west gallery.
  if(at(z,214.829,.613))return true
  if(n===1){
    if(at(z,216.62)&&(at(x,109.2)||at(x,120.44)))return true
    if(at(z,213.42)&&at(x,94.75,.588)||at(x,93.48)&&at(z,201.56))return true
    if(at(z,198.98)&&(at(x,97.75,.564)||at(x,119.69,.537)))return true
    if(at(z,213.108)&&[8.57,16.01,20.53,29.12].some(u=>at(x,u)))return true
    if(at(x,72.418)&&at(z,184.15)||at(x,68.581,.322)&&at(z,213.03,.554))return true
    if(at(z,216.38)&&at(x,72.01,1.021)||at(z,232.53)&&at(x,70.318,1.069))return true
    if(at(z,233.91,.298)&&(at(x,66.84)||at(x,73.88)))return true
    if(at(z,236.15)&&at(x,73.26))return true
    if(at(x,71.76)&&at(z,262.41)||at(x,71.16)&&at(z,264.16))return true
    if(at(x,70.78)&&at(z,294.21))return true
  }
  if(n===2){
    if(at(z,216.36)&&(at(x,68.55,.559)||at(x,71.441)))return true
    if(at(z,224.2)&&at(x,71.441))return true
    if(at(z,267.42)&&at(x,71.35))return true
    if(at(z,264.133)&&at(x,69.81)||at(z,291.275)&&at(x,69.6))return true
  }
  if(n===3){
    if(at(z,216.333)&&at(x,68.538,.941))return true
    if(at(z,296.84)&&at(x,71.101,.91))return true
  }
  return false
}

function corridors(r:Room){
  const n=r.level
  const court=withLanding(r.l)
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(court&&n===1&&nearLanding(x,z))return true
    if(x>60.309&&x<62.939&&z>210.91&&z<213.421)return true
    if(inTwoStair(x,z)){
      if(x<12&&z>216.387)return true
      if(z<178)return n===2||z<171.6&&x>61.29
      if(z>218.789&&z<227.64&&x>66.899&&x<70.228)return true
      if(z>260)return true
    }
    if(n===1&&x<11.752&&x>7.693&&z>223.893)return true
    if(n===1&&x>66.89&&x<73.835&&at(z,213.38,.078))return true
    if(n===1&&x>66.9&&x<73.821&&at(z,216.334,.072))return true
    if(n===1&&x>66.01&&x<74.722&&at(z,232.499,.077))return true
    if(n===1&&at(x,76.896,.316)&&at(z,182.436,1.241))return true
    if(n===1&&at(x,73.178,.926)&&at(z,294.072,.164))return true
    if(n===1&&at(x,69.78,.08)&&at(z,263.605,.093))return true
    if(n===2&&at(x,69.311,.112)&&at(z,263.967,.198))return true
    if(n===3&&at(x,70.441,.312)&&at(z,263.473,.693))return true
    if(n>=2&&at(x,70.125)&&at(z,291.734,.159))return true
    if(n===3&&at(z,296.875,.332)&&at(x,71.154,.824))return true
    return false
  }
  const underpass=r.m.indices.length
  const corridor=(x:number,z:number)=>at(z,214.851,1.948)||x>63.451&&x<75.051&&z>224.423||x>63.51&&x<66.81&&z<213.113
  partitions(r,{cladding:.499,color:0xe2ddd2,trim:0x4d4742,wood:0xb58d61,skip,
    paint:(x,z)=>corridor(x,z)?n===1?0xdacfbb:0xc4b990:0xe2ddd2,
    paintDoor:(x,z)=>n>1&&corridor(x,z)?[0x7ca9ba,0xccbc98,0xcca154][Math.round(x+z)%3]:undefined,
    courses:(x,z)=>corridor(x,z)&&!(n===1&&lobbyBrick(x,z))?[.198,0xebe5d4]:undefined,
    top:(x,z)=>n===1&&x>58&&x<66.4&&z<177.451?2.403:r.h,
    door:(x,z)=>skip(x,z,0,0)?'omit':open(n,x,z)?'open':'closed'})
  glassPanels(r,{skip,edge:.409,frame:0x8e8f85})
  const start=r.m.indices.length
  perimeter(r)
  if(n===1)aperture(r.m,underpass,{x:9.719,z:224.837,y:-1.528,w:4.05,yaw:0},.658,2.617)
  if(n===2)aperture(r.m,start,{x:4.009,z:222.819,y:-.14,w:2.682,yaw:-half},.537,.513)
}

function fittings(r:Room){
  const n=r.level
  twoFoyers(r)
  if(n===2){
    // University access guide locates the machines beside 2352A.
    for(const [i,x] of [62.386,61.147].entries()){
      r.prop(i?'drinks':'vend',x,179.989,pi)
      for(const side of r.block(x,179.989,1.132,.839,pi,1.945))side.casing=true
      r.counter(i?words('eng-two.counter.get-a-drink'):words('eng-two.counter.get-a-snack'),x,179.318,i?'drink':'snack')
    }
  }
}

export function engineeringTwoInterior(r:Room){
  const {m,h,level:n}=r
  if(!n)return toCoutts(r)
  const below:Ring[]=[],above:Ring[]=[]
  r.elevator(61.65,213.278,0,false,[1,2,3],'Engineering 2',.786)
  toCoutts(r)
  twoFlights(r,below,above)
  northStair(r)
  wrightBridge(r)
  const court=withLanding(r.l)
  r.headroom=(x,z)=>court&&aboveCourt(x,z)?n===1&&x>94.357?h+2.842:2.431:n===1&&x>4.1&&x<30.818&&z<213.092?3.045:inTwoStair(x,z)&&n<3?h+3.811:h
  r.floorVoids.push(...below)
  m.slab(twoPlate(r,false),0,0xbdb8ae,TILE,below)
  const lid=twoPlate(r,true)
  m.slab(n===1&&court?withoutLanding(lid):lid,h,0xe9e7df,PLASTER,above,true)
  serviceCourt(r)
  corridors(r)
  twoClasses(r)
  weef(r)
  southStudy(r)
  fittings(r)
}
