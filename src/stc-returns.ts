// At the back of 0050 and halfway up 0060, the doors lead to a split
// concourse. The B1 and MB drawings show the same space, with the stairs
// cut at different heights. Keep one copy of each landing and the same
// walking surface on both levels of a connecting flight.
import {type Pt,type Ring,local} from './geo.ts'
import {half,ivory,ink,pi} from './furniture.ts'
import {flight} from './stairs.ts'
import {PLASTER,STEEL,TILE,LIGHT,STONE} from './mesh.ts'
import type {Room} from './room.ts'

const deck=2.102,mb=2.953,split=2.536
const finish=0xb8b7af,edge=0xa6a6a2
export const endRise=deck
export const sideRise=1.083
export const eastVoidMB:Ring=[
  [-160.237,120.554],[-155.089,120.554],[-155.089,118.318],
  [-151.816,118.318],[-151.816,116.621],[-154.452,116.621],
  [-154.452,114.767],[-148.248,114.767],[-148.248,165.803]
]
export const eastGapMB:Ring=[
  [-160.237,120.554],[-155.089,120.554],[-155.089,118.318],
  [-151.816,118.318],[-151.816,120.554],[-150.047,120.554],
  [-150.047,125.042],[-148.248,125.042],[-148.248,165.803]
]
function band(r:Room,l:number,t:number,u:number,b:number,y:number){
  r.m.box((l+u)/2,y-.104,(t+b)/2,u-l+.013,.206,b-t+.013,finish,TILE)
}
function wall(r:Room,x:number,z:number,u:number,v:number,y=0,h=6.217,w=.167){
  r.m.box((x+u)/2,(h+y)/2,(z+v)/2,Math.abs(x-u)+w,h-y,Math.abs(z-v)+w,0xd8d8ce,PLASTER)
  r.wall([x,z],[u,v],w/2,h,true)
}
function ramp(r:Room,a:Pt,b:Pt,width:number,y:number,rise:number,cross:boolean){
  const {m,level}=r,low=cross?-1:level,draw=level===low
  r.stairs.push({bottom:r.world(...a),top:r.world(...b),width,y:r.y+y,rise,landing:0,lower:low,
    level:cross?undefined:low})
  const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
  for(const sign of [-1,1]){
    const v=sign*width*.5,start=local(...a,yaw,0,v),end=local(...b,yaw,0,v)
    r.barriers.line(r.world(...start),r.world(...end),.025,r.y+y-.222,r.y+y+rise+1.16,true,r.l)
  }
  if(!draw)return
  const L=Math.hypot(a[0]-b[0],a[1]-b[1]),w=width/2
  m.frame(a[0],y,a[1],yaw,()=>{
    m.quad([0,0,-w],[0,0,w],[L,rise,w],[L,rise,-w],finish,TILE)
    m.quad([0,-.142,-w],[L,rise-.142,-w],[L,rise-.142,w],[0,-.142,w],finish,STONE)
    for(const side of [-1,1]){
      const v=side*w
      m.quad([0,0,v],[L,rise,v],[L,rise-.142,v],[0,-.142,v],edge,STONE)
      m.tube([-.114,.91,v],[L+.114,.91+rise,v],.028,.028,0x999d9e,9,STEEL)
      for(let i=0;i<=4;i++)m.post(i*L/4,rise*i/4,v,.915,.019,0xa3a5a6,8,.019,STEEL)
    }
  })
}

function overheadReturn(r:Room){
  r.m.box(-155.522,-.072,119.423,.914,.144,2.165,0xd6d5ce,PLASTER)
  r.m.box(-155.145,-.111,119.41,.351,.222,2.133,0xcac8bd,PLASTER)
}

function northern(r:Room){
  const {level:n}=r,top=n===0,base=top?-mb:0
  // 0813, then a short eastward ramp and a second ramp along the east
  // wall. The heights divide the difference between the seating and MB.
  flight(r,{from:[-155.948,119.392],to:[-151.814,119.392],lower:-1,width:1.93,
    y:base,rise:split,steps:8,landing:0,edge,brushed:true,draw:!top})
  ramp(r,[-149.061,128.162],[-149.061,125.041],1.611,deck+base,split-deck,true)
  if(top){
    const delta=split-mb
    ramp(r,[-150.814,115.71],[-154.454,115.71],1.616,delta,mb-split,false)
    band(r,-150.814,114.759,-148.206,116.623,delta)
    band(r,-151.814,116.62,-148.206,120.558,delta)
    band(r,-150.051,120.552,-148.206,125.043,delta)
    r.decks.push((x,z)=>{
      if(x> -150.912&&z>114.711&&z<116.62||x> -151.814&&z>=116.62&&z<120.558||x> -150.057&&z>=120.558&&z<125.045)return delta
    })
    wall(r,-154.45,114.727,-148.28,114.727,delta,3.413)
    wall(r,-154.47,116.638,-149.995,116.638,delta,3.413)
    wall(r,-155.24,118.349,-151.894,118.349,delta,3.413)
    wall(r,-155.073,118.368,-155.073,120.478,-.042,3.411)
    overheadReturn(r)
    wall(r,-151.855,116.614,-151.855,118.317,delta,3.413)
    wall(r,-155.25,120.507,-150.024,120.507,delta,3.413)
    wall(r,-150.024,120.501,-150.024,125.05,delta,3.413)
    return
  }
  wall(r,-155.887,118.349,-151.879,118.349)
  wall(r,-155.931,120.506,-150.024,120.506)
}

// The row missing from 0060 is a passage, with its own landing in
// 0814. Its door sits about a metre above the lower lecture floor.
function east(r:Room){
  const {m}=r
  band(r,-150.045,128.157,-148.242,156.446,deck)
  // At the south end both return stairs lead off the same upper
  // datum. The long side passage rises alongside the short steps.
  ramp(r,[-149.05,156.443],[-149.05,163.617],1.659,deck,mb-deck,false)
  band(r,-150.045,163.614,-148.242,165.796,mb)
  band(r,-152.063,136.499,-150.041,138.267,deck)
  band(r,-157.024,136.396,-154.716,138.205,sideRise)
  flight(r,{from:[-154.72,137.34],to:[-152.06,137.34],width:1.363,lower:-1,level:-1,
    y:sideRise,rise:deck-sideRise,steps:5,firstSteps:6,landing:0,edge,brushed:true})
  for(const [z,t]of [[120.455,136.53],[138.143,153.842],[156.21,163.577]])
    wall(r,-150.003,z,-150.003,t)
  // The lower drawings omit runs behind glazing and concrete columns.
  // These returns close the ends of the lecture seating without
  // putting a barrier across either door.
  wall(r,-157.057,136.444,-157.057,138.121)
  wall(r,-157.056,138.24,-150.006,138.24)
  wall(r,-155.688,136.439,-150.04,136.439)
  wall(r,-159.858,136.435,-157.029,136.435)
  for(let i=0;i<12;i++){
    const z=120.444+3.832*i
    m.box(-149.014,5.469,z,.327,.047,1.597,0xfffaee,LIGHT)
  }
}

function south(r:Room){
  // 0819 rises alongside elevator 0821 into 0822. A short turn then
  // climbs to the higher of the two parallel stairs.
  flight(r,{from:[-160.043,155.073],to:[-156.724,155.073],width:2.012,lower:-1,level:-1,
    y:0,rise:deck,steps:6,landing:0,edge,brushed:true})
  band(r,-156.726,153.857,-150.031,156.365,deck)
  band(r,-156.714,156.349,-152.541,159.011,deck)
  band(r,-152.545,156.349,-150.058,158.883,deck)
  wall(r,-159.957,156.243,-156.73,156.243)
  wall(r,-156.725,156.243,-156.725,159.044)
  wall(r,-160.298,159.03,-154.904,159.03)
  wall(r,-160.102,153.893,-151.443,153.893)
  wall(r,-150.199,153.893,-150.027,153.893)
  wall(r,-152.571,156.276,-152.571,159.015)
  wall(r,-152.569,159.025,-153.986,159.025)
  wall(r,-152.57,159.01,-152.57,161.098)
  wall(r,-152.572,161.11,-157.369,161.11)
  wall(r,-154.941,159.057,-154.941,161.077)
  wall(r,-157.211,163.484,-150.07,163.484)
  flight(r,{from:[-151.145,158.881],to:[-151.145,160.146],width:1.979,lower:-1,level:-1,
    y:deck,rise:mb-deck,steps:2,firstSteps:3,landing:0,edge,brushed:true})
  band(r,-152.531,160.145,-150.058,161.153,mb)
  band(r,-154.245,161.152,-150.058,163.481,mb)
  band(r,-154.245,163.489,-150.018,165.812,mb)
  // The west turn behind 0822 is the entrance to service room 0911.
  band(r,-154.968,159.007,-152.563,161.091,deck)
  const door=0xb88357
  r.m.box(-154.427,deck+1.097,159.024,1.023,2.196,.058,door)
  r.m.box(-154.427,deck+3.131,159.024,1.038,1.871,.163,0xd4d4cd,PLASTER)
  r.m.box(-154.767,deck+1.024,158.949,.137,.038,.094,0x939797,STEEL)
  r.wall([-154.944,159.024],[-153.934,159.024],.061,6.228,true)
}

export function rearFloor(x:number,z:number){
  if(z>=128.158&&x>=-150.021)return z>163.611?mb:deck
  if(z>136.128&&z<138.297&&x> -157.095)return x< -154.72?sideRise:deck
  if(z>=153.661&&x> -156.741&&z<159.169)return deck
  if(x>=-154.971&&x< -152.512&&z>159.017&&z<161.086)return deck
  if(x>=-154.257&&z>159.018&&z<163.485)return mb
  if(x>=-154.257&&z>=163.485)return mb
}

export function stcReturns(r:Room){
  if(r.level===0||r.level===-1)northern(r)
  if(r.level!==-1)return
  const {m}=r
  for(const [x,z,w]of [[-151.067,155.142,2.133],[-154.953,155.142,2.116],[-151.154,157.573,1.514],
    [-151.097,160.741,1.931],[-151.211,164.773,2.174],[-156.537,137.354,1.379]]){
    m.box(x,5.462,z,w,.061,.264,0x696965,STEEL)
    m.box(x,5.419,z,w-.068,.024,.207,0xfff8ee,LIGHT)
  }
  east(r)
  south(r)
  // Room numbers face the upper passage, leaving the projection walls
  // clear inside. Red exit plaques face the two separate west flights.
  for(const [name,x,z,y] of [['0050',-150.846,154.071,deck],['0060',-156.361,136.648,sideRise]] as const){
    m.box(x,y+2.458,z,.754,.247,.033,ink,STEEL)
    r.label('STC '+name,x,y+2.459,z+.019,.731,.219,0,ink,ivory)
  }
  for(const z of [162.331,164.787]){
    const h=mb+2.311
    m.box(-154.125,h,z,.09,.263,.714,0x9c201d,STEEL)
    for(const s of [-1,1])m.post(-154.124,h+.113,z+.218*s,1.072,.018,0x979799,6,.018,STEEL)
    r.label('EXIT',-154.076,h,z,.69,.237,half,0xb12b28,ivory)
  }
  // Paired exit at the head of the steps from 0050.
  m.box(-151.251,4.611,156.345,.661,.28,.1,0x9c201d,STEEL)
  m.box(-151.251,5.322,156.345,.059,1.182,.05,0x858889,STEEL)
  r.label('EXIT',-151.251,4.611,156.292,.644,.249,pi,0xb12b28,ivory)
  r.decks.push(rearFloor)
}

// 1823 and 1826 have separate exits. They run straight to 0823 and
// 0826, not to the centre of the teaching building on the MB level.
// The adjacent 1824 door belongs to the three-run upper stair.
export function southStairs(r:Room){
  const n=r.level
  if(n===-1||n===1){
    const ground=n===1
    for(const z of [162.331,164.787]){
      flight(r,{from:[-154.241,z],to:[-158.462,z],lower:-1,upper:1,width:1.934,
        y:mb-(ground?6.439:0),rise:6.439-mb,steps:8,firstSteps:9,landing:0,
        draw:!ground,brushed:true,edge})
      if(ground){
        r.stairs.push({bottom:r.world(-160.209,z),top:r.world(-158.46,z),width:2.119,
          level:1,lower:1,rise:0,landing:0,y:r.y})
      }
    }
    if(ground){
      wall(r,-160.254,163.632,-153.554,163.632,0,4.946,.273)
      wall(r,-160.202,161.328,-158.464,161.328,0,3.312,.17)
      wall(r,-153.567,159.668,-153.567,166.496,0,4.906,.221)
      wall(r,-160.226,159.561,-153.599,159.561,0,4.934,.177)
      wall(r,-154.211,161.313,-153.564,161.312,0,1.624,.168)
      wall(r,-155.097,162.579,-153.573,162.579,1.591,4.946,.169)
      r.stairs.push({bottom:r.world(-160.211,160.43),top:r.world(-158.444,160.43),width:1.571,
        level:1,lower:1,rise:0,landing:0,y:r.y})
    }
  }
  if(n!==1&&n!==2)return
  // The ground-floor slot is only one run wide. The return passes over
  // the descending steps next door, with another run back to level 2.
  const y=n===1?0:-5.244,h=1.748,d=-158.453,u=-155.117,a=160.351,b=161.825
  const opt={lower:1,width:1.21,steps:6,landing:0,rise:h,pair:true,draw:n===1,edge,brushed:true}
  flight(r,{...opt,from:[d,a],to:[u,a],y,level:1})
  flight(r,{...opt,from:[u,b],to:[d,b],y:y+h,clearUnder:true})
  flight(r,{...opt,from:[d,a],to:[u,a],y:y+2*h,level:2})
  for(const [level,x,height] of [[1,-154.427,h],[2,-159.168,h*2]]){
    r.stairs.push({bottom:r.world(x,159.681),top:r.world(x,162.592),width:1.487,y:r.y+y+height,
      lower:1,rise:0,landing:0,level})
    if(n===1)r.m.box(x,height-.108,161.136,1.487,.216,2.929,0xb5b6b2,STONE)
  }
  if(n===2)r.stairs.push({bottom:r.world(-154.424,159.472),top:r.world(-154.424,162.652),width:1.562,
    lower:2,level:2,y:r.y,rise:0,landing:0})
}
