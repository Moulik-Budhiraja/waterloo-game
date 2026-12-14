import {half,ivory,pi} from './furniture.ts'
import {boxRing,type Ring} from './geo.ts'
import {edgeFrame,type Layout} from './layout.ts'
import {BRICK,GLASS,LIGHT,PAINT,PLASTER,ROOF,STEEL,STONE,TILE,type Batch} from './mesh.ts'
import {perimeter} from './measured.ts'
import {coreFlights,type Core} from './eng-stairs.ts'
import {universityGlass} from './eng-court.ts'
import {machineShop} from './eng-three-plan.ts'
import {two} from './eng-two-plan.ts'
import type {Room} from './room.ts'

// E2-01 calls the stair 1846. E2-02 and E3-02 show the same flights
// and the bridge above the service court at 2123. 3125 occupies the
// storey over the bridge, reached from the service wing on the north.
const rise=machineShop-two.base
const lower=machineShop-(two.base+two.stops[2])
const landing:Ring=[
  [91.423,169.454],[91.423,176.644],[99.049,176.644],
  [99.049,173.403],[94.856,173.403],[94.856,169.454]
]
const under=boxRing(95.236,175.0235,7.626,3.241,0)
export const courtStair:Core={name:'1846',x:95.093,z:175.073,a:-half,w:1.209,well:.157,
  d:2.293,rest:1.253,s:-1,door:[93.884,173.403],top:2,landingY:{2:lower}}
export const withLanding=(l:Layout)=>l.doors.some(d=>d.height===2.119)
export const nearLanding=(x:number,z:number)=>x>=91.36&&x<=99.114&&z>=173.167&&z<=176.784
export const aboveCourt=(x:number,z:number)=>x>91.33&&x<99.159&&z>169.367&&z<176.763
export function withoutLanding(plate:Ring):Ring{
  const at=plate.findIndex(([x,z])=>x===99.049&&z===173.403)
  if(at<0)return plate
  return [...plate.slice(0,at+1),[99.049,176.644],...plate.slice(at+3)]
}

function lowerHall(r:Room,holes:Ring[]){
  const m=r.m,ceiling=rise-.214
  m.slab(under,ceiling,0xe5e1d4,PLASTER,holes,true)
  r.divider(99.041,175.117,3.417,half,0xd8cfbd,NaN,false,ceiling)
  r.divider(95.226,176.601,7.632,0,0xd8cfbd,NaN,false,ceiling)
  for(const x of [93.428,94.349]){
    m.box(x,1.089,176.491,.956,2.173,.091,0x3c3c38,STEEL)
    m.box(x,1.055,176.432,.872,2.107,.041,0x576d89,PAINT)
    m.box(x,1.547,176.39,.156,.619,.063,0x374843,GLASS)
    m.box(x,1.048,176.363,.69,.078,.157,0xb9b9ae,STEEL)
  }
  r.label('1844',92.501,1.594,176.511,.359,.169,pi,0x35424d,ivory)
  m.box(93.811,ceiling-.064,175.11,1.142,.063,.272,0xfff9da,LIGHT)
}

export function serviceCourt(r:Room){
  if(r.level<1||r.level>2||!withLanding(r.l))return
  const below:Ring[]=[],above:Ring[]=[]
  coreFlights(r,[courtStair],below,above,true)
  if(r.level===1)return lowerHall(r,above)
  const {outer,y,m,h}=r
  const wings=r.annexes??=[]
  wings.push(landing)
  r.floorVoids.push(...below)
  r.outer=landing
  r.y+=lower
  r.h=3.561
  m.slab(landing,lower,0xb5aea0,TILE,below)
  m.slab(landing,lower+r.h,0xe5e3d8,PLASTER,[],true)
  m.frame(0,lower,0,0,()=>{
    perimeter(r)
    m.box(93.182,1.129,176.516,.949,2.226,.127,0x45515c,STEEL)
    m.box(93.182,1.091,176.438,.822,2.153,.044,0x667990,PAINT)
    r.label('2422',93.817,1.567,176.438,.33,.173,pi,0x334251,ivory)
    for(const z of [171.162,174.832])m.box(93.042,3.498,z,1.127,.068,.277,0xfff7dc,LIGHT)
  })
  r.zone('E3 · 2123',93.246,173.017,3.216,7.105)
  r.decks.push((x,z)=>aboveCourt(x,z)?lower:undefined)
  r.outer=outer
  r.h=h
  r.y=y
}

export function overheadLink(m:Batch,g:Batch,yaw:number,detail:boolean){
  const clay=0xa88463,frame=0xbdbdb6,roof=12.323,bridge=11.783
  const face:Ring=[landing[0],[91.423,173.403],...landing.slice(1)]
  for(const e of edgeFrame(face)){
    if(e.z===169.454)continue
    const side=e.z<173.402
    const h=(side?bridge:roof)-(machineShop-.241),w=e.length
    m.frame(e.x,machineShop-.241,e.z,e.yaw,()=>{
      const panel=(y:number,t:number)=>{
        m.face(0,(y+t)/2,.053,w+.179,t-y+.017,clay,BRICK)
        if(detail)m.face(0,(y+t)/2,-.078,w+.178,t-y+.011,0xe7e2d5,PLASTER,pi)
      }
      m.box(0,h,.023,w+.177,.178,.219,frame,STEEL)
      if(!side){panel(0,h);return}
      panel(0,1.113)
      panel(2.926,4.379)
      panel(6.017,h)
      for(const [bottom,top] of [[1.113,2.926],[4.379,6.017]]){
        const y=(bottom+top)/2
        if(detail)g.face(...m.world(0,y,.023),w,top-bottom,0x7a989a,universityGlass,e.yaw+yaw)
        else m.face(0,y,.023,w,top-bottom,0x49616a,GLASS)
        for(let j=0;j<=6;j++)m.box((j/6-.5)*w,y,.041,j%6?.041:.163,top-bottom+.041,.181,frame,STEEL)
        for(const t of [bottom,top])m.box(0,t,.012,w+.076,.102,.311,frame,STEEL)
      }
    })
  }
  m.box(93.14,8.368,171.413,3.456,.169,4.014,0xb2b0a3,STONE)
  m.box(93.14,machineShop-.133,171.413,3.476,.242,4.014,0xaba69c,STONE)
  m.box(93.14,bridge-.086,171.413,3.476,.183,4.014,0x85817c,ROOF)
  m.box(95.233,roof-.086,175.025,7.662,.178,3.259,0x86847d,ROOF)
  m.box(93.141,(roof+bridge)*.5,173.391,3.471,roof-bridge,.119,clay,BRICK)
  m.box(93.966,8.871,180.426,3.893,.164,7.633,0x787a78,ROOF)
  for(const s of [-1,1])m.box(93.966+s*1.874,8.087,180.426,.167,1.47,7.58,clay,BRICK)
  m.box(93.966,8.087,184.144,3.846,1.47,.178,clay,BRICK)
}
