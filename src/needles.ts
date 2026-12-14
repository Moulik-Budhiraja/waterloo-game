import {studentCentre,accessLobby} from './needles-centre.ts'
import {inChamber,senateRooms} from './needles-senate.ts'
import {half,pi,ivory} from './furniture.ts'
import {inRing,local,type Pt,type Ring} from './geo.ts'
import type {Room} from './room.ts'
import {coreFlights,inCore,type Core} from './eng-stairs.ts'
import {glassPanels} from './eng-glazing.ts'
import {lightGrid,partitions,perimeter} from './measured.ts'
import {CARPET,GLASS,PANEL,STEEL,STONE,TILE,type V} from './mesh.ts'
import {bridgeRise,needlesTurn,nhBridge,nhChamber,nhMain,nhPatio,senate,senateLocal} from './needles-plan.ts'

const north=(name:string,u:number,v:number,side:number,w:number,d:number,rest:number,first:number):Core=>{
  const [x,z]=senate(u,v)
  return {name,x,z,a:needlesTurn+side*half,w,d,rest,first,top:3,s:side,well:.197,door:senate(u+side*.61,v)}
}
export const needlesCores:Core[]=[
  north('37',8.621,32.639,1,1.414,2.879,1.604,0),
  north('46',25.894,1.969,-1,1.468,2.898,1.422,1),
  {name:'02',x:-237.249,z:219.098,a:pi,w:1.099,d:2.613,rest:1.122,s:-1,well:.194,
    first:0,top:3,door:[-236.41,217.687]},
  {name:'14',x:-230.951,z:188.434,a:0,w:1.202,d:2.487,rest:1.319,s:1,well:.14,
    first:1,top:3,door:[-231.683,190.228]},
  {name:'08',x:-200.196,z:225.181,a:-half,w:1.128,d:2.656,rest:1.228,s:1,well:.184,
    first:1,top:3,door:[-201.101,226.481]}
]

function bridge(r:Room){
  const {m}=r
  const [a,b,c,d,e,f]=nhBridge
  const v=(q:number,u:number):[number,number]=>[a[0]*(1-q)*(1-u)+b[0]*q*(1-u)+f[0]*(1-q)*u+e[0]*q*u,
    a[1]*(1-q)*(1-u)+b[1]*q*(1-u)+f[1]*(1-q)*u+e[1]*q*u]
  function p(q:number,u:number,dy=0):[number,number,number]{
    const [x,z]=v(q,u)
    return [x,bridgeRise(x,z)+dy,z]
  }
  // Height is queried immediately before the room change at the sill.
  r.decks.push((x,z)=>inRing(x,z,nhBridge)||z>135.27&&z<136.265&&x> -201.87&&x< -198.95?
    bridgeRise(x,z):undefined)
  r.zone('Science Teaching Complex walkway',...v(.49,.5),2.886,16.592,needlesTurn)
  const slab=(i:number,j:number)=>{
    m.quad(p(i,0),p(j,0),p(j,1),p(i,1),0x8d8e8c,TILE)
    for(const u of [0,.976]){
      m.quad(p(i,u,.011),p(j,u,.011),p(j,u+.024,.011),p(i,u+.024,.011),0x565956,STEEL)
      const t=u?1-.048:.048
      m.tube(p(i,t,.94),p(j,t,.94),.036,.036,ivory,8,STEEL)
    }
  }
  for(let i=0;i<21;i++){
    slab(i/21,(i+1)/21)
    if(i%2===0)m.tube(p(i/21,.013,.047),p(i/21,.987,.047),.007,.007,0x77797b,5,STEEL)
  }
  m.slab([b,c,d,e],bridgeRise(...c),0x8d8e8c,TILE)
}

const skylight:Ring=[[-226.791,217.744],[-226.791,224.001],[-220.576,224.001]]
function terrace(r:Room){
  const {m}=r
  r.zone('Needles Hall terrace',-222.679,220.448,15.344,13.617)
  m.slab(nhPatio,.017,0xbcb6ac,STONE,[skylight])
  const peak:V=[-224.736,1.044,221.937]
  for(let i=0;i<3;i++){
    const a=skylight[i],b=skylight[(i+1)%3]
    const A:V=[a[0],.412,a[1]],B:V=[b[0],.412,b[1]]
    r.wall(a,b,.148,1.1,false)
    m.quad([a[0],0,a[1]],[b[0],0,b[1]],B,A,0x827a72,STONE)
    m.quad([b[0],0,b[1]],[a[0],0,a[1]],A,B,0xbbb6b0,STONE)
    m.tube(A,B,.105,.105,0xa3a198,6,STEEL)
    r.glass.tri(A,B,peak,0xa5b7b7,GLASS)
    for(let j=0;j<6;j++){
      const t=j/6
      m.tube([A[0]*(1-t)+t*B[0],.436,A[2]*(1-t)+t*B[2]],peak,.031,.031,0x7a7c7a,6,STEEL)
    }
  }
}

export function needlesRoom(r:Room){
  const {m,level:n,h}=r,below:Ring[]=[],above:Ring[]=[]
  coreFlights(r,needlesCores,below,above,true)
  const cores=needlesCores.filter(c=>(c.first??1)<=n&&n<=c.top)
  const stair=(x:number,z:number)=>cores.some(c=>inCore(c,x,z))
  const walk=(x:number,z:number)=>n===3&&inRing(x,z,nhBridge)
  r.headroom=(x,z)=>n===3&&inChamber(x,z)?5.249:n===3&&inRing(x,z,nhPatio)?15:
    stair(x,z)?h+3.29:walk(x,z)?h+bridgeRise(x,z):h
  if(n===2)above.push(skylight)
  if(n===3)below.push(skylight)
  r.floorVoids.push(...below)
  const outline=n===3?nhMain:r.outer
  m.slab(outline,.001,n===0?0xa5a197:n===2?0x98958f:0xbab3a7,n===2?CARPET:TILE,below)
  if(n===3){above.push(nhPatio,nhChamber);bridge(r);terrace(r)}
  m.slab(outline,h,n===0?0xc3bcae:0xeeeae0,n===0?STONE:PANEL,above,true)
  const skip=(x:number,z:number)=>{
    if(stair(x,z)||walk(x,z))return true
    const [u,v]=senateLocal(x,z)
    if(u>12.52&&u<15.59&&v>29.75&&v<34.61)return true
    if(n>=1&&x> -235.01&&x< -232.193&&z>217.654&&z<220.386)return true
    if(n===3&&(u>20.2&&u<25.2&&v<1.527))return true
    if(n===0&&x> -232.52&&x< -226.376&&z>182.29&&z<192.66)return true
    if(n===1&&x> -238.766&&x< -234.684&&z>213.42&&z<216.327)return true
    if(x> -238.886&&x< -235.289&&z>217.34&&z<219.145)return true
    if(n===1&&x> -200.185&&x< -195.541&&z>229.062&&z<233.495)return true
    if(n===1&&x> -233.361&&x< -227.191&&z>177.367&&z<184.754)return true
    return false
  }
  partitions(r,{skip,cladding:.372,color:0xe3ded5,wood:0x9e754b,trim:0x666265,
    door:(x,z)=>skip(x,z)?'omit':'open'})
  perimeter(r)
  glassPanels(r,{edge:.469,skip})
  const [x,z]=senate(14.034,32.222)
  r.elevator(x,z,needlesTurn+pi,false,[0,1,2,3],'Needles Hall North',.636)
  if(n)r.elevator(-232.692,219.058,half,false,[1,2,3],'Needles Hall',.62)
  lightGrid(r,4.281,2.617,1.123,(x,z)=>stair(x,z)||walk(x,z)||n===3&&(inRing(x,z,nhPatio)||inChamber(x,z)))
  function hanging(name:string,[x,z]:Pt,w:number,a:number){
    m.frame(x,2.59,z,a,()=>{
      m.box(0,0,0,w+.114,.394,.077,0x1b1c1c,STEEL)
      for(const d of [-1,1]){
        m.box(w*d*.377,(h-2.59)*.5,0,.024,h-2.59,.024,0x555552,STEEL)
        r.label(name,0,0,d*.041,w,.272,d<0?pi:0)
      }
    })
  }
  if(n===3){
    senateRooms(r)
    hanging('Science Teaching Complex',senate(22.734,.566),2.017,needlesTurn)
    for(const [label,u,v,angle] of [['3407',21.624,4.157,half],['3318',24.295,7.928,-half],['3308',24.027,19.417,-half]] as const){
      const [x,z]=senate(u,v)
      m.box(x,1.56,z,.564,.262,.144,0x1c1c1c,STEEL,angle+needlesTurn)
      const [X,Z]=local(x,z,angle+needlesTurn,0,.076)
      r.label(label,X,1.56,Z,.507,.218,angle+needlesTurn)
    }
  }
  if(n===1){
    accessLobby(r)
    studentCentre(r)
    hanging('The Centre',[-231.68,214.76],1.276,-half)
    hanging('AccessAbility Services',[-232.518,181.627],1.827,-half)
  }
}
