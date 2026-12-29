import {besideLoft,mezzanine,upperFloor,upperLid,loungeHead} from './eng-poets-deck.ts'
import {southSigns} from './eng-south-signs.ts'
import {southStudy} from './eng-south-study.ts'
import {half,pi} from './furniture.ts'
import {bounds,clamp,inRing,type Ring} from './geo.ts'
import {lightGrid,partitions,perimeter} from './measured.ts'
import {coreFlights,inCore,type Core} from './eng-stairs.ts'
import {glassPanels} from './eng-glazing.ts'
import {wrightTeach,hallBowl} from './eng-wright-teach.ts'
import {pollockLab,inLab,labWalls,labVoid} from './eng-pollock-lab.ts'
import {pollockFoyer,atriumVoid,poetsVoid,pollockHigh,lobbyWalls} from './eng-pollock-foyer.ts'
import {pollockLife} from './eng-pollock-life.ts'
import {wright,pollock,pollockStair,wrightEast} from './eng-south-plan.ts'
import {PLASTER,TILE,type V} from './mesh.ts'
import type {Room} from './room.ts'

const at=(v:number,t:number,d=.174)=>Math.abs(v-t)<d
export const wrightStairs:Core[]=[
  {name:'1554',x:-1.137,z:311.49,a:0,w:1.435,well:.167,d:2.363,rest:1.366,s:1,top:3,door:[.53,315.81]},
  {name:'1529',x:74.301,z:312.148,a:0,w:1.233,well:.205,d:2.375,rest:1.333,s:-1,top:3,door:[74.79,313.303]},
  {name:'1525',x:84.043,z:372.06,a:-half,w:1.216,well:.147,d:2.307,rest:1.326,s:-1,top:3,door:[82.591,368.2]},
  {name:'1807',x:101.354,z:320.176,a:pi,w:1.416,well:.17,d:2.38,rest:1.392,s:-1,top:3,door:[102.21,317.38]}
]
export const pollockStairs:Core[]=[
  {name:'1343',x:140.178,z:184.63,a:0,w:1.037,well:.197,d:2.473,rest:1.271,s:-1,top:3,door:[140.297,186.12]},
  {name:'1352',x:124.737,z:211.425,a:0,w:1.123,well:.201,d:2.312,rest:1.19,s:-1,top:3,door:[124.67,213.293]},
  {name:'1342',x:152.966,z:234.603,a:0,w:1.046,well:.172,d:2.914,rest:1.411,s:-1,top:4,door:[152.963,235.438]},
  {name:'1344',x:133.633,z:264.322,a:half,w:1.197,well:.193,d:2.374,rest:1.354,s:1,top:4,door:[135.335,264.524]},
  {name:'1341',x:168.24,z:274.965,a:-half,w:1.149,well:.21,d:2.414,rest:1.247,s:-1,top:2,door:[165.532,274.177]},
  {name:'3876',x:153.035,z:302.401,a:-half,w:1.403,well:.124,d:2.411,rest:1.477,s:1,top:4,door:[150.55,301.686],
    landingY:{1:wright.base-pollock.base,2:5.475-5.86}}
]

function openWright(n:number,x:number,z:number){
  if(at(z,315.696,1.085)&&[.545,2.346,62.889,83.641,92.498].some(v=>at(x,v)))return true
  if(at(x,82.56,.768)&&at(z,368.193))return true
  if(at(x,74.78,.586)&&z>313&&z<314.11)return true
  if(at(x,102.218,1.562)&&z>=317.247&&z<319.37)return true
  if(at(x,103.913,.259)&&at(z,320.579,.734))return true
  if(n<3){
    if(at(x,147.714,.583)&&at(z,304.575))return true
    if(at(x,146.412)&&at(z,318.918))return true
    if(at(x,106.55)&&at(z,319.967))return true
    if(at(x,130.812,1.161)&&at(z,316.848))return true
  }
  if(n===1){
    if(at(x,71.79)&&at(z,313.901)||at(x,146.326)&&at(z,298.961,.614))return true
    if(at(x,1.281)&&at(z,306.672,.604)||at(x,17.64,.652)&&at(z,314.38))return true
    if(at(x,3.51)&&at(z,316.924)||at(x,80.41)&&at(z,320.021,.62))return true
    if(at(x,103.644)&&at(z,331.764,.613))return true
  }
  if(n===2){
    if(at(x,80.354)&&at(z,324.965,2.622))return true
    if(at(x,102.232)&&at(z,317.32))return true
  }
  if(n===3){
    if(at(x,71.761)&&[310,313.99].some(v=>at(z,v)))return true
    if(at(x,80.37)&&at(z,328.52,9.745)||at(x,81.083)&&at(z,323.195,.74))return true
    if(at(x,84.221)&&[326.42,334.36,348.39,359.81,366.66].some(v=>at(z,v))||at(x,83.52)&&at(z,322.866,.618))return true
    if(at(x,80.37)&&at(z,341.21)||at(x,73.41)&&at(z,343.31))return true
    if(at(z,344.03)&&(at(x,76.21)||at(x,77.64)))return true
    if(at(x,116)&&at(z,318.48,.916)||at(x,146.37)&&at(z,318.78,.956))return true
  }
  return false
}

function openPollock(n:number,x:number,z:number){
  if(at(x,140.26,.671)&&at(z,186.132))return true
  if(at(x,124.679,.658)&&at(z,213.29))return true
  if(at(x,135.325)&&at(z,264.343,.737))return true
  if(n===1&&at(x,151.72)&&at(z,236.166)||at(x,152.97,.653)&&at(z,235.44))return true
  if(n===1){
    if(at(x,142.08)&&at(z,217.76)||at(x,142.28)&&at(z,220.46))return true
    if(at(x,137.27,.532)&&at(z,219.05))return true
    if(at(x,143.55,.647)&&at(z,285.06)||at(x,135.963)&&at(z,272.848,.61))return true
    if(at(x,134.951)&&(at(z,236.86,.673)||at(z,254.041,.682)))return true
    if(at(x,135.765)&&at(z,232.754,.611))return true
  }
  if(n===2){
    if(at(x,165.533)&&at(z,274.185,.665))return true
    if(at(x,138.38)&&at(z,199.15)||at(x,133.92)&&at(z,202.85))return true
    if(at(x,132.44)&&at(z,202.356,.758))return true
  }
  if(n===3){
    if(at(x,134.076)&&(at(z,240.827,.655)||at(z,249.431,.651)))return true
    if(at(x,150.61)&&at(z,301.446,.687))return true
  }
  if(n===4){
    if(at(x,150.615)&&at(z,301.446,.634)||at(x,148.665)&&at(z,301.989))return true
  }
  return false
}

// In addition to the four main stairs, the two wings each have a core
// on a physically separate slab. Keep these in the right vertical range
// rather than stretching the main slab through the open courtyard.
function section(r:Room,cp:boolean,annex:boolean,height:number,down:Ring[],up:Ring[]){
  const {m,level:n}=r
  const cores=cp?pollockStairs:wrightStairs
  const inShaft=(x:number,z:number)=>cores.some(c=>c.top>=n&&inCore(c,x,z))
  const main=(x:number,z:number,w:number,d:number)=>{
    if(inShaft(x,z))return true
    if(cp){
      if(n===2&&(labWalls(x,z)||besideLoft(x,z)))return true
      if(lobbyWalls(n,x,z))return true
      if(x>=150.21&&x<=150.776&&z>300.731&&z<302.844)return true
      if(z>299.905&&x>151.868)return true
      if(!annex&&at(x,149.958,1.588)&&at(z,234.322,1.41))return true
      if(at(x,138.125)&&at(z,186.838))return false
    }else{
      if(at(x,42.085,1.334)&&at(z,318.123,1.231))return true
      if(n===1&&x<.481&&z<305.957)return true
      if(at(x,150.562)&&at(z,301.85,1.196))return true
      if(n===1&&at(x,74.324,1.609)&&z>310.041&&z<312.122)return true
      if(x>99.291&&x<103.544&&z>319.423&&z<324.065)return true
      if(n===1&&at(x,101.493,2.041)&&at(z,326.247,1.52))return true
      if(n===3&&at(x,101.493,2.041)&&at(z,326.247,1.52))return true
    }
    return false
  }
  const color=cp?0xd4c7ad:0xded7c7
  r.h=height
  const p=r.outer,firstTunnel=!cp&&n===1
  const slab=firstTunnel?p.slice(0,-3):p
  const inside=(hole:Ring)=>inRing(hole[0][0],hole[0][1],p)
  const recessed=cp&&!annex
  if(firstTunnel&&!annex)down=[...down,hallBowl]
  m.slab(recessed&&n===2?upperFloor:slab,0,cp?0x8b7867:0xbab5a7,TILE,down.filter(inside))
  m.slab(recessed&&n===1?upperFloor:recessed&&n===2?upperLid:slab,r.h,0xe7e5db,PLASTER,up.filter(inside),true)
  const door=cp?openPollock:openWright
  partitions(r,{cladding:cp?.483:.596,skip:main,color,trim:cp?0x514840:0x655d53,wood:cp?0x554333:0x91745e,
    top:(x,z)=>cp&&n===1&&besideLoft(x,z)?2.884:r.h,
    paint:(x,z)=>cp&&n===1&&z>258?0xa98c70:color,
    door:(x,z)=>main(x,z,0,0)?'omit':door(n,x,z)?'open':'closed'})
  glassPanels(r,{edge:.485,skip:main})
  perimeter(r)
  lightGrid(r,4.279,4.384,1.129,(x,z)=>inShaft(x,z)||firstTunnel&&z<305.68&&x<2||
    cp&&n<=2&&(inLab(x,z)||besideLoft(x,z)||n===1&&pollockHigh(x,z)))
  if(annex){
    if(!cp)r.elevator(103.491,326.581,half,false,[1,3],'East',.886)
    return
  }
  if(cp)r.elevator(150.105,235.15,0,false,[1,2,3,4],'Pollock',.911)
  else{
    r.elevator(41.871,317.046,pi,false,[1,2,3],'West',.716,0,{depth:.28})
    if(n===1)r.elevator(103.491,326.581,half,false,[1,3],'East',.886)
  }
}

// Public link to RCH through the west pair of doors in lecture room
// 1501. The high line across the north wall is a roof outline here.
function couttsLink(r:Room){
  const {m,outer}=r,[right,left]=outer.slice(-2)
  const y=(z:number)=>-.236*clamp((305.29-z)/24.798,0,1)
  const h=2.496
  r.holdInside=(x,z)=>x> -3.054&&x<.686&&z>280.419&&z<305.612
  r.decks.push((x,z)=>x<.791&&z<305.612?y(z):undefined)
  const v=(x:number,z:number,k:number):V=>[x,k+y(z),z]
  for(const k of [0,h]){
    const a=v(...left,k),b=v(-2.829,305.29,k),c=v(.366,305.29,k),d=v(...right,k)
    if(k===0)m.quad(a,b,c,d,0xb0aa98,TILE)
    else m.quad(a,d,c,b,0xddd8ca,PLASTER)
  }
  for(const [x,z] of [left,right]){
    const u=x< -1?-2.829:.366
    m.box((x+u)/2,h/2-.118,(z+305.29)/2,.175,h+.488,305.29-z,0xd4c8b2,PLASTER)
  }
  for(let z=282.096;z<305;z+=3.562)m.box(-1.319,h+y(z)-.045,z,1.244,.084,.212,0xffedde)
  r.zone('Coutts passage',-1.23,293.371,3.11,24.592)
}

export function engineeringSouthInterior(r:Room){
  const {m,level:n}=r,cp=r.l.b.ref==='CPH',s=cp?pollock:wright
  const h=s.stops[n]-s.stops[n-1]-.331
  const cores=cp?pollockStairs:wrightStairs
  const down:Ring[]=[],up:Ring[]=[]
  r.h=h
  coreFlights(r,cores,down,up)
  if(cp&&n===1)up.push(labVoid,atriumVoid,poetsVoid)
  if(cp&&n===2)down.push(labVoid,atriumVoid,poetsVoid)
  r.floorVoids.push(...down)
  r.headroom=(x,z,y=0)=>(cp?loungeHead(x,z,n):undefined)??(cp&&n===1&&(inLab(x,z)||pollockHigh(x,z))?6.59:
    cores.some(c=>inCore(c,x,z))?Math.max(h,y+3.083):h)
  section(r,cp,false,h,down,up)
  if(!cp&&n===1)couttsLink(r)
  if(!cp)wrightTeach(r)
  southStudy(r)
  southSigns(r)
  if(cp)pollockLab(r)
  if(cp){
    mezzanine(r)
    pollockFoyer(r)
    pollockLife(r)
  }
  const annex=cp?n<3?pollockStair:undefined:n===3?wrightEast:undefined
  if(annex){
    const {outer,y}=r
    const base=cp?[0,-.351,-.385][n]:0
    r.outer=annex
    r.annexes=[annex]
    r.y+=base
    if(cp){
      r.holdInside=(x,z)=>z>300.079&&z<304.879&&x>149.882
      r.decks.push((x,z)=>r.holdInside?.(x,z)?base:undefined)
    }
    r.bounds=bounds(annex)
    m.frame(0,base,0,0,()=>r.glass.frame(0,base,0,0,()=>section(r,cp,true,cp?n===1?3.445:3.873:h,down,up)))
    r.outer=outer
    r.y=y
    r.h=h
    r.bounds=bounds([...outer,...annex])
  }
}
