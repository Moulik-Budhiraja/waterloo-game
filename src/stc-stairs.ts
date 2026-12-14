import type {Room} from './room.ts'
import {inCore,coreFlights,type Core} from './eng-stairs.ts'
import {boxRing,inRing,type Ring,type Pt} from './geo.ts'
import {flight,guard} from './stairs.ts'
import {half,pi} from './furniture.ts'
import {PLASTER,STONE,TILE,PANEL,STEEL} from './mesh.ts'
import {stcLanding,stcMezz} from './stc-plan.ts'
import {stcReturns,southStairs,eastVoidMB,eastGapMB} from './stc-returns.ts'
import {upperVoid} from './stc-halls.ts'
import {stopHeight} from './levels.ts'

export const stcCores:Core[]=[
  {name:'15',x:-209.029,z:119.113,a:half,w:1.327,well:1.574,d:3.336,rest:1.253,s:1,first:-1,door:[-206.014,118.117],top:5},
  {name:'13',x:-155.102,z:118.297,a:half,w:1.329,well:.145,d:3.413,rest:1.341,s:-1,first:0,door:[-154.447,116.459],top:1,openAbove:true,openBelow:true},
  {name:'13',x:-158.453,z:118.297,a:-half,w:1.329,well:.145,d:3.353,rest:1.325,s:-1,first:2,door:[-159.292,119.962],top:5,openBelow:true},
  {name:'24',x:-155.117,z:161.094,a:half,w:1.323,well:.156,d:3.436,rest:1.489,s:1,door:[-154.367,159.47],top:5,first:2,openBelow:true}
]
const cut=(x:number,z:number,u:number,v:number)=>boxRing((x+u)*.5,(z+v)*.5,u-x,v-z,0)
// A narrow study gallery at MB overlooks the basement foyer. Both
// lecture volumes and the entry hall are open all the way to level one.
const opening=(side:Ring):Ring=>[
  [-205.61,114.132],[-193.142,114.132],[-193.142,116.422],[-186.342,116.422],
  [-186.342,114.132],[-166.986,114.132],[-166.986,116.512],[-160.237,116.512],
  ...side,[-160.201,165.803],
  [-160.201,159.146],[-170.925,159.146],[-170.925,156.219],[-174.397,156.219],
  [-211.892,130.994],[-211.892,121.474],[-207.971,121.474],[-205.61,117.928]
]
export const lowerVoid=opening(eastVoidMB)
export const lowerGap=opening(eastGapMB)
const lowerStair=cut(-193.106,111.198,-187.493,114.085)
const lowerWell=cut(-187.491,111.198,-167.771,113.849)
const lowerHall=cut(-193.094,114.092,-186.462,116.339)
const northVoid=cut(-212.275,110.91,-168.118,116.326)
const eastVoid:Ring=[[-153.378,116.61],[-147.708,116.61],[-147.708,154.921],[-150.742,154.921],[-150.742,146.464],[-153.378,146.464]]
const service=(n:number):Ring=>{
  const z=n===2?115.481:116.47,v=n===2?117.074:119.135
  return [[-165.136,110.832],[-153.471,110.832],[-153.471,z],[-162.816,z],
    [-162.816,v],[-164.724,v],[-164.724,z],[-165.136,z]]
}
const under=(n:number,x:number,z:number)=>stcCores.some(c=>n>=(c.first??1)&&n<=c.top&&inCore(c,x,z))
export function stcStairAt(n:number,x:number,z:number){
  if(under(n,x,z))return true
  if(x>=-159.901&&x< -153.606&&z>116.886&&z<119.824)return true
  if(n<=2&&x> -194.221&&x< -167.828&&z<116.55)return true
  if(n>=1&&n<=2&&x> -153.053&&x< -150.461&&z>=134.277&&z<=146.478)return true
  if(n<1&&x> -160.52&&z>154.561)return true
  if(n===1&&x< -153.448&&x> -161.89&&z>159.397)return true
  if(n===2||n===3)return x> -164.86&&x< -162.543&&z<119.283
  return false
}

function openFlights(r:Room){
  const n=r.level
  function span(from:Pt,to:Pt,lower:number,width:number,steps:number,landing=0){
    if(n!==lower&&n!==lower+1)return
    const h=stopHeight(r.l,lower),rise=stopHeight(r.l,lower+1)-h
    flight(r,{from,to,lower,width,steps,landing,y:h-stopHeight(r.l,n),rise,
      edge:0xc7c6be,brushed:true,glazed:true,draw:n===lower})
  }
  span([-178.187,115.081],[-183.323,115.081],-1,2.011,9)
  span([-187.606,112.622],[-193.018,112.622],0,2.707,10)
  span([-182.184,115.082],[-170.222,115.082],1,2.113,17,2.281)
  span([-151.843,134.587],[-151.843,146.416],1,2.101,17,2.246)
  // Short level platforms at each side of the central stairs.
  if(n===2){
    r.m.box(-169.09,-.108,115.082,2.32,.216,2.452,0xe3e0d7,TILE)
    guard(r,-169.113,0,113.95,2.226)
    guard(r,-188.671,0,116.35,42.423)
    guard(r,-150.694,0,150.731,8.759,half)
    guard(r,-149.134,0,154.911,2.995)
  }else if(n===1){
    guard(r,-177.325,0,113.936,19.82)
    guard(r,-167.811,0,112.46,2.814,half)
    guard(r,-189.747,0,116.364,6.698)
    guard(r,-193.071,0,115.183,2.331,half)
    guard(r,-186.401,0,115.183,2.331,half)
  }else if(n===0){
    guard(r,-172.546,0,114.085,10.935)
    guard(r,-199.383,0,114.085,12.587)
    guard(r,-184.751,0,116.302,3.192)
    guard(r,-166.929,0,115.349,2.404,half)
    guard(r,-163.538,0,116.493,6.655)
    // The 0802 stair turns inside the angled end of 0010. Its west
    // cheek continues through the gallery to the slab above.
    const a:Pt=[-207.971,121.474],b:Pt=[-205.338,117.518]
    r.m.box(-206.6545,1.655,119.496,4.783,3.318,.193,0xd3d3c9,PLASTER,Math.atan2(a[1]-b[1],b[0]-a[0]))
    r.wall(a,b,.124,3.324,true)
    r.wall([-211.996,121.445],a,.105,3.324,true)
    r.m.box(-209.967,1.655,121.461,4.014,3.32,.2,0xd3d3c9,PLASTER)
    guard(r,-205.512,0,117.202,1.341,half)
    guard(r,-158.056,0,120.538,4.349)
    r.m.box(-184.786,-.11,115.201,3.187,.22,2.403,0xc1bfb8,TILE)
  }
}

function biologyLanding(r:Room){
  const {level:n,m}=r,delta=stcMezz(n)
  if(!delta)return
  const from=n===2?115.481:116.47,to=n===2?117.074:119.135
  const middle=-163.77
  m.box(-159.263,delta-.091,(110.75+from)*.5,11.786,.183,from-110.75,0xd3d1c8,TILE)
  m.box(-165.126,delta*.5,(110.75+from)*.5,.113,-delta,from-110.75,0xc9c1b4,PLASTER)
  m.box(-153.391,delta*.5,(110.75+from)*.5,.111,-delta,from-110.75,0xc9c1b4,PLASTER)
  m.box(-158.065,delta*.5,from,9.462,-delta,.127,0xbdbdbc,STONE)
  // No invisible step across the join with the older building.
  r.decks.push((x,z)=>stcLanding(x,z,n)||undefined)
  flight(r,{from:[middle,from],to:[middle,to],lower:n,level:n,width:1.908,
    y:delta,rise:-delta,landing:0,steps:n===2?3:5,edge:0xc2c1b4,brushed:true})
  const rail=(x:number,z:number,u:number,v:number)=>{
    r.barriers.line(r.world(x,z),r.world(u,v),.054,r.y+delta-.2,r.y+1.17,true,r.l)
  }
  rail(-165.134,110.79,-165.134,from)
  rail(-153.371,110.795,-153.371,from)
  rail(-162.815,from,-153.371,from)
  rail(-164.728,from,-165.139,from)
}

export function stcSlabs(r:Room){
  const {level:n,m,h}=r,below:Ring[]=[],above:Ring[]=[]
  coreFlights(r,stcCores,below,above,true)
  const span=(low:number,...cuts:Ring[])=>{
    if(n===low)above.push(...cuts)
    if(n===low+1)below.push(...cuts)
  }
  span(-1,lowerVoid)
  span(0,lowerStair,lowerHall,lowerWell,cut(-158.462,161.248,-153.723,163.454),
    cut(-158.462,163.707,-153.723,165.824))
  span(1,cut(-159.902,159.607,-153.687,162.551))
  span(1,upperVoid,northVoid,eastVoid,cut(-159.852,116.884,-153.791,119.72))
  if(n===2)above.push(cut(-212.32,110.809,-165.228,116.31),cut(-153.404,116.512,-147.534,155.042))
  for(const level of [2,3])span(level-1,service(level))
  r.floorVoids.push(...below)
  r.headroom=(x,z)=>{
    if(n===-1&&z>161.13&&x> -158.566&&x< -154.01)return h+7.514
    if(under(n,x,z)||above.some(p=>inRing(x,z,p)))return h+(n===-1?3.486:4.325)
    return h
  }
  if(n===-1){
    // The theater and double-height foyer walls continue above MB.
    m.slab(r.outer,0,0xc4c2b9,TILE,below)
  }else m.slab(r.outer,0,n>=3?0xd1d4d4:0xc6c4ba,TILE,below)
  m.slab(r.outer,h,n>2?0xd4d6d6:0xe7e6dd,n>=3?STEEL:PANEL,above,true)
  openFlights(r)
  stcReturns(r)
  southStairs(r)
  landingChange(r)
  biologyLanding(r)
}


// The lobby is higher than a laboratory floor. Three runs reverse the
// landing here, putting the upper doors beside the west end of the well.
function landingChange(r:Room){
  const {m,level:n}=r
  if(n!==1&&n!==2)return
  const y=n===1?0:-5.244,t=1.748
  // Each half-landing overlaps a full floor beside a door. Record
  // both surfaces so entering does not snap to the other run.
  const side=n===1?-154.35:-159.225
  if(n===1){
    r.wall([-159.948,116.82],[-159.948,119.912],.104,4.912)
    m.box(-159.948,2.456,118.37,.217,4.912,3.096,0xccccc3,PLASTER)
  }
  r.stairs.push({bottom:r.world(side,116.887),top:r.world(side,119.88),
    width:n===1?1.522:1.576,y:r.y,rise:0,landing:0,lower:n,level:n})
  const opt={lower:1,width:1.216,steps:6,landing:0,rise:t,pair:true,draw:n===1,edge:0x93958f,brushed:true}
  const a=-155.102,b=-158.453,u=117.56,v=119.034
  flight(r,{...opt,from:[a,u],to:[b,u],y,level:1})
  flight(r,{...opt,from:[b,v],to:[a,v],y:y+t})
  flight(r,{...opt,from:[a,u],to:[b,u],y:y+t*2,level:2})
  for(const [level,x,z] of [[1,-159.19,t],[2,-154.423,t*2]]){
    const width=level===1?1.48:1.371
    r.stairs.push({bottom:r.world(x,116.902),top:r.world(x,119.712),y:r.y+y+z,width,lower:1,rise:0,landing:0,level})
    if(n===1)m.box(x,z-.108,118.305,width+.038,.216,2.816,0xbfb8b0,STONE)
  }
}
