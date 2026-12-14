import {half} from './furniture.ts'
import {clamp,inRing,local,type Pt,type Ring} from './geo.ts'
import {CARPET,PANEL,PLASTER} from './mesh.ts'
import {raked,type Bank} from './raked.ts'
import type {Room} from './room.ts'
import {theatre1012,stcCentre,lowerClass} from './stc-teaching.ts'
import {sideRise,endRise} from './stc-returns.ts'
import {openDesk,scienceDesks} from './stc-desks.ts'

type Seat=[number,number,number]
const gray=0x454548,trim=0xdbaf77
const a=-34*Math.PI/180
const lower:[id:string,yaw:number,u:number,front:number][]=[
  ['0010',a,-96.649,216.103],['0020',a,-80.853,216.103],['0040',a,-65.06,216.103],
  ['0050',half,-146.027,-160.896],['0060',half,-128.636,-160.896]
]
const first=-186.616,origin=stcCentre,rise=5.244,end=-167.197
const topAt=(x:number)=>rise*clamp((x-first-.183)/(end-first-.183),0,1)
const ceiling=(x:number)=>clamp(topAt(x)-.392,2.286,4.957)
export const upperVoid:Ring=[[-193.052,125.885],[-193.052,135.95],[-184.215,141.989],[-166.988,141.989],[-166.988,119.878],[-184.215,119.878]]
export const mainTheatre=(x:number,z:number)=>inRing(x,z,upperVoid)
const settings={table:true,chair:'dc-swivel-stc',desktop:scienceDesks,floor:gray,floorKind:CARPET,trim,front:0}

function drawing(r:Room,id:string){
  const key=id==='1012'?'STC-2':'STC--1'
  const points=r.plan.data.assembly?.[key]?.[8]?.[id]
  if(!points?.length)throw Error('Missing chair coordinates for STC '+id)
  return points.map(([u,v,t]):Seat=>{
    const yaw=t*.001
    return [...local(u*.001,v*.001,yaw,0,.174),yaw]
  })
}

type Point=(u:number,v:number)=>Pt
function basement(r:Room){
  const {m}=r
  for(const [id,yaw,centre,front] of lower){
    const p:Point=(x,z)=>local(0,0,yaw,centre+x,z)
    const name='STC '+id,seats=drawing(r,id)
    const start=front+.258,rear=start+9.568
    const side=id==='0010'||id==='0040'?-1:1
    const bay=(u:number,v:number)=>p(u*side,front+v)
    openDesk(m,...bay(2.431,-.473),yaw,3.616)
    const entry=[bay(-4.354,-.949),bay(4.238,-.949),bay(4.238,-.218),bay(1.534,-.218),
      bay(1.534,.754),bay(4.354,.754)]
    const banks:Bank[]=[]
    for(const sign of [-1,0,1]){
      const fixed:Seat[][]=Array.from({length:8},()=>[])
      for(const q of seats){
        const [x,z]=local(0,0,-yaw,q[0],q[1])
        if((Math.abs(x-centre)<4.647?0:Math.sign(x-centre))!==sign)continue
        const n=clamp(Math.round((z+.162-front+Math.max(0,Math.abs(x-centre)-5.99)*.346)/1.326),0,7)
        fixed[n].push(q)
      }
      const contours=Array.from({length:9},(_,j)=>{
        const v=front-.949+(j?1.497+(j-1)*1.312:0)
        const left=sign<0?-7.513:sign>0?5.821:-4.354
        const right=sign<0?-5.821:sign>0?7.513:4.354
        return [p(left,v-(sign<0?.611:0)),p(right,v-(sign>0?.611:0))]
      })
      if(id==='0060'&&sign===-1){
        // The empty fourth interval on the plan is a cross aisle.
        // Do not cap it with a desk, or enclose the opening in a rail.
        if(fixed[4].length)throw Error('Unexpected chair in the STC 0060 passage')
        for(const [from,to] of [[0,4],[5,8]]){
          banks.push({...settings,fixed:fixed.slice(from,to),contours:contours.slice(from,to+1),
            heights:Array.from({length:to-from},(_,j)=>2.086*(from+j)/7)})
        }
      }else banks.push({...settings,fixed,contours,frontBarrier:sign===0?(side===1?entry:entry.reverse()):undefined})
    }
    const aisles=[-5.086,5.086].map(u=>({from:p(u,start),to:p(u,rear),width:1.43,steps:14,carpet:gray,
      open:id==='0060'&&u<0,guardStart:u*side>0?.491:0}))
    raked(r,{lower:-1,upper:-1,name,capacity:seats.length,base:r.y+.016,rise:2.086,banks,aisles})
    if(id==='0040'){
      r.zone(name,...p(0,front+5.472),15.471,9.96,yaw)
      r.zone(name,...p(-1.884,front-2.47),11.649,6.039,yaw)
      r.zone(name,...p(5.117,front-.446),3.126,2.097,yaw)
    }else r.zone(name,...p(0,front+2.518),15.471,15.789,yaw)
    if(id==='0040'){
      const a=p(7.615,front+7.715),b=p(7.615,front+10.641)
      r.wall(a,b,.089,5.536)
      m.box((a[0]+b[0])/2,2.75,(a[1]+b[1])/2,.146,5.5,2.957,0xd3d0ca,PLASTER,yaw)
    }
    if(id==='0060'){
      const edge=[[-157.043,136.18],[-156.416,134.412],[-155.074,134.412],[-155.699,136.18]] as Ring
      m.slab(edge,sideRise,gray,CARPET)
      m.box(-156.381,sideRise-.066,136.303,1.391,.131,.265,gray,CARPET)
    }
    // At the top a narrow level return links the two stair aisles.
    r.decks.push((x,z)=>{
      if(id==='0060'&&x> -158.47&&x< -153.573&&z>=134.392&&z<=136.487){
        const t=clamp((z-134.392)/1.692,0,1)*clamp((2.448-Math.abs(x+156.022))/1.39,0,1)
        return sideRise*t+(1-t)*(.016+2.086*(x-start)/9.568)
      }
      const [u,v]=local(0,0,-yaw,x,z)
      if(Math.abs(u-centre)>7.655||v<start||v>rear+1.387)return
      return .016+(endRise-.016)*clamp((v-start)/9.568,0,1)
    })
    const [x,z]=p(0,front+2.931)
    m.frame(x,0,z,yaw,()=>{
      m.box(0,2.017,7.353,15.215,.17,1.527,gray,CARPET)
      m.box(0,1.079,8.046,15.197,2.105,.119,gray,CARPET)
    })
    lowerClass(r,id,yaw,p,front)
  }
}

function largeHall(r:Room){
  const {m,level:n}=r,name='STC 1012',p:Point=(x,z)=>[z,origin-x]
  const points=drawing(r,'1012'),base=r.y-(n===2?rise:0)
  const banks:Bank[]=[]
  for(const s of [-1,1]){
    const fixed:Seat[][]=Array.from({length:16},()=>[])
    for(const q of points){
      if(Math.sign(q[1]-origin)!==s)continue
      const angled=Math.abs(q[2]+half)>.16
      const x=q[0]+.174
      const j=angled?Math.round((x+.456*Math.abs(q[1]-origin)+182.188)/1.38)+1:
        Math.round((x+.242+186.616)/1.247)
      fixed[clamp(j,0,15)].push(q)
    }
    const contours=Array.from({length:17},(_,j)=>{
      const x=first-.922+(j?1.498+(j-1)*1.247:0)
      const outer=clamp(5.194+(x+192.789)*.674,5.31,10.785)
      const z=origin+s*.605,Z=origin+s*outer
      const line:Ring=[[x,z],[x,Z]]
      if(j>0&&j<9){
        const inner=clamp(5.69+.37*j,5.64,8.383)
        const end=clamp((outer+inner*.309)/1.309,inner+.043,10.69)
        line.splice(1,1,[x,origin+s*inner],[x-.456*(end-inner),origin+s*end])
      }
      return s<0?line:line.reverse()
    })
    const bay=(u:number,v:number):Pt=>[first+v,origin+s*u]
    if(n===1)openDesk(m,...bay(5.172,-.486),half,1.816)
    const entry=[bay(.605,-.922),bay(6.079,-.922),bay(6.079,-.235),bay(4.27,-.235),
      bay(4.27,.757),bay(6.284,.757),bay(7.948,-.019),bay(8.369,-.236)]
    banks.push({...settings,fixed,contours,bent:true,frontBarrier:s<0?entry:entry.reverse()})
  }
  const aisles=[{from:p(0,first+.183),to:p(0,end),width:1.211,steps:30,carpet:gray}]
  const rear=(x:number)=>x> -177.263
  raked(r,{lower:1,base,rise,banks,aisles,name,capacity:points.length,
    underpass:([x])=>base+(rear(x)?ceiling(x)-.023:0)})
  // The front corners are clipped away to give the adjoining teaching
  // rooms a return. The rectangle across the rear must stop at that cut.
  r.zone(name,-177.746,origin,21.436,21.951)
  r.zone(name,-190.632,origin,4.448,14.382)
  theatre1012(r)
  if(n===2)return
  // The same x,z coordinates can be on the ground-floor corridor under
  // the seating or on the aisle that climbs to the level-two doors.
  r.stairs.push({bottom:r.world(-177.264,origin),top:r.world(-166.66,origin),width:1.299,y:r.y,rise:0,landing:0,level:1,lower:1})
  r.decks.push((x,z)=>mainTheatre(x,z)&&!rear(x)?topAt(x):undefined)
  const clear=r.headroom
  r.headroom=(x,z,feet=0)=>mainTheatre(x,z)?rear(x)&&feet<1.879?ceiling(x):7.841:clear(x,z,feet)
  for(const [x,u] of [[-177.231,-172.481],[-172.481,-167],[-167,-166.958]]){
    m.quad([x,ceiling(x),119.901],[u,ceiling(u),119.901],[u,ceiling(u),141.957],[x,ceiling(x),141.957],0xe5ded1,PANEL)
  }
  r.wall([-177.184,120.003],[-177.184,141.84],.061,2.397)
  m.box(-177.181,1.177,origin,.141,2.349,21.922,0xd4cabe,PLASTER)

}

export function stcHalls(r:Room){
  if(r.level===-1)basement(r)
  if(r.level===1||r.level===2)largeHall(r)
}
