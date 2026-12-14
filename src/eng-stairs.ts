import {guard,flight} from './stairs.ts'
import {boxRing,local,type Pt,type Ring} from './geo.ts'
import {half,ivory,silver} from './furniture.ts'
import {LIGHT,PAINT,STEEL,STONE} from './mesh.ts'
import {stopHeight} from './levels.ts'
import type {Room} from './room.ts'

// Every run starts at the edge of the landing. The width between
// parallel tread marks fixes the spacing of the return flight.
export type Core={name:string,x:number,z:number,a:number,w:number,d:number,rest:number,s:number,door:Pt,top:number,first?:number,well?:number,passUnder?:number,openBelow?:boolean,openAbove?:boolean,landingY?:Record<number,number>,firstRun?:number,skip?:number}
const cores7:Core[]=[
  {name:'H',x:-37.72,z:20.254,a:half,w:1.633,d:3.11,rest:1.71,s:1,door:[-35.52,19.36],top:7},
  {name:'J',x:-37.72,z:-5.225,a:half,w:1.633,d:3.11,rest:1.71,s:-1,door:[-35.52,-4.37],top:6},
  {name:'G',x:30.13,z:20.254,a:-half,w:1.633,d:3.11,rest:1.69,s:-1,passUnder:2.44,door:[27.94,19.36],top:7},
  {name:'F',x:5.959,z:1.378,a:-half,w:1.145,d:2.827,rest:1.173,s:1,door:[4.32,1.94],top:7}
]
const cores5:Core[]=[
  {name:'B',x:-37.41,z:36.646,a:half,w:1.603,d:3.111,rest:1.666,s:1,door:[-35.46,35.48],top:6},
  {name:'C',x:-8.077,z:36.646,a:half,w:1.603,d:3.111,rest:1.666,s:1,door:[-6.11,35.48],top:6},
  {name:'D',x:22.706,z:36.646,a:half,w:1.603,d:3.111,rest:1.666,s:1,door:[24.67,35.48],top:6},
  {name:'A',x:5.7,z:55.42,a:-half,w:1.126,d:2.827,rest:1.094,s:1,door:[4.78,56.75],top:6}
]
export const coresFor=(seven:boolean,n:number)=>(seven?cores7:cores5).filter(c=>c.top>=n)
export function accessToStair(seven:boolean,n:number,x:number,z:number){
  if(n===1){
    if(seven&&Math.hypot(x-4.02,z-.84)<.201)return true
    if(!seven&&(Math.hypot(x-4.17,z-54.68)<.33||z>38.1&&z<38.6&&(x>=-36.4&&x<=-34.5||Math.abs(x+6.7)<.18)||Math.hypot(x-25.59,z-36.8)<.26))return true
  }
  return coresFor(seven,n).some(c=>Math.hypot(c.door[0]-x,c.door[1]-z)<.186)
}
export function inCore(c:Core,x:number,z:number){
  const [u,v]=local(0,0,-c.a,x-c.x,z-c.z)
  return Math.abs(u)<c.w+(c.well??0)*.5+.03&&v<.112&&v>-(c.d+c.rest+.016)
}

export function engineeringStairs(r:Room,seven:boolean,below:Ring[],above:Ring[]){
  coreFlights(r,coresFor(seven,r.level),below,above)
}

export function coreFlights(r:Room,cores:Core[],below:Ring[],above:Ring[],stacked=false){
  const {m,level}=r
  for(const c of cores){
    const {x,z,a,w,d,rest,s,first=1,well=0}=c,k=(w+well)*s*.5,edge=w+well*.5
    if(level<first||level>c.top||level===c.skip)continue
    const p=(u:number,v:number)=>local(x,z,a,u,v)
    const shaft=boxRing(...p(0,-(d+rest)*.5),edge*2,d+rest+.018,a)
    if(level>first)below.push(shaft)
    if(level<c.top)above.push(shaft)
    // A raised wing can have its own number even if it does not extend
    // to this stair. Follow the stops present on the physical core.
    for(const n of [level-1===c.skip?level-2:level-1,level]){
      if(n<first||n>=c.top)continue
      const upper=n+1===c.skip?n+2:n+1
      const floor=(i:number)=>stopHeight(r.l,i)+(c.landingY?.[i]??0)
      const rise=floor(upper)-floor(n),h=n===first&&c.passUnder||rise*.5
      const base=floor(n)-stopHeight(r.l,level),y=base+h
      const draw=!stacked||n===level
      const opt={width:w-.118,rise:h,lower:n,upper,landing:0,steps:6,edge:0x727c82,brushed:true,pair:true,draw}
      // When a doorway passes underneath, the first run can begin
      // farther out than the return above it to gain headroom sooner.
      const toe=n===first?(c.firstRun??d)-d:0
      flight(r,{...opt,from:p(-k,toe),to:p(-k,-d),level:n,y:base,clearUnder:!!c.passUnder&&n===first,steps:c.passUnder&&n===first?7:6})
      if(toe>.001&&level===upper){
        // An upper traveller is still on level floor directly above the
        // extended bottom tread. Resolve the two surfaces by elevation.
        r.stairs.push({bottom:r.world(...p(-k,toe+.029)),top:r.world(...p(-k,0)),width:w,lower:level,level,y:r.y,rise:0,landing:0})
      }
      flight(r,{...opt,rise:rise-h,from:p(k,-d),to:p(k,0),level:upper,y,steps:c.passUnder&&n===first?5:6})
      r.stairs.push({bottom:r.world(...p(-s*edge,-d-rest/2)),top:r.world(...p(s*edge,-d-rest/2)),width:rest+.012,lower:n,upper,y:r.y+y,rise:0,landing:0})
      const barrier=(a:Pt,b:Pt)=>{
        r.barriers.line(r.world(...a),r.world(...b),.05,r.y+y-.25,r.y+y+1.31,true,r.l)
      }
      for(const u of [-edge,edge])barrier(p(u,-d),p(u,-d-rest))
      barrier(p(-edge,-d-rest),p(edge,-d-rest))
      if(draw)m.frame(x,y,z,a,()=>{
        m.box(0,-.12,-d-rest/2,edge*2+.016,.241,rest+.02,0xa09f9a,STONE)
        m.box(0,.927,-d-rest+.128,edge*2-.24,.042,.041,silver,STEEL)
        for(const q of [-1,1])m.box((edge-.127)*q,.927,-d-rest/2,.042,.042,rest-.216,silver,STEEL)
        m.box(0,-.273,-d-rest/2,1.24,.063,.138,0xfff2dc,LIGHT)
        m.box(0,1.655,-d-rest+.043,1.099,.355,.068,0x354044,PAINT)
        r.label('STAIR '+c.name,0,1.655,-d-rest+.085,.971,.269,0,0x354044,ivory)
      })
    }
    if(well>.16){
      const [u,v]=p(0,-d*.5)
      m.box(u,r.h*.5,v,well-.06,r.h,d,0xbdb8ad,STONE,a)
      r.block(u,v,well-.035,d,a,r.h)
    }
    if(level===first&&c.passUnder){
      // A door beneath the high half-landing gives two walkable surfaces
      // at the same plan location. Retain the one nearest the player's feet.
      const run=c.firstRun??d,clearance=d-run*(1-2.01/c.passUnder)
      if(clearance<d)r.stairs.push({bottom:r.world(...p(-k,-clearance)),top:r.world(...p(-k,-d)),width:w+.093,lower:level,level,y:r.y,rise:0,landing:0})
      r.stairs.push({bottom:r.world(...p(k,.011)),top:r.world(...p(k,-d-rest-.016)),width:w+.09,lower:level,level,y:r.y,rise:0,landing:0})
      r.stairs.push({bottom:r.world(...p(-s*edge,-d-rest/2)),top:r.world(...p(s*edge,-d-rest/2)),width:rest+.041,lower:level,level,y:r.y,rise:0,landing:0})
    }else if(level===first&&!c.openBelow||level===c.top&&!c.openAbove){
      const [u,v]=p(level===first?k:-k,.008)
      const y=c.landingY?.[level]??0
      guard(r,u,y,v,w,a,0x7e8686,.134)
      if(Math.abs(y)>=.07)r.wall(p((level===first?k:-k)-w/2,.008),p((level===first?k:-k)+w/2,.008),.052,y+1.16,true)
    }
    r.zone('Stair '+c.name,...p(0,-d*.47),edge*2,d+rest*2,a)
  }
}
