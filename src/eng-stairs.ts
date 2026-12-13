import {guard,flight} from './stairs.ts'
import {boxRing,local,type Pt,type Ring} from './geo.ts'
import {half,ivory,silver} from './furniture.ts'
import {LIGHT,PAINT,STEEL,STONE} from './mesh.ts'
import {stopHeight} from './levels.ts'
import type {Room} from './room.ts'

// Every run starts at the edge of the landing. The width between
// parallel tread marks fixes the spacing of the return flight.
export type Core={name:string,x:number,z:number,a:number,w:number,d:number,rest:number,s:number,door:Pt,top:number,first?:number,well?:number}
const cores7:Core[]=[
  {name:'H',x:-37.72,z:20.254,a:half,w:1.633,d:3.11,rest:1.71,s:1,door:[-35.52,19.36],top:7},
  {name:'J',x:-37.72,z:-5.225,a:half,w:1.633,d:3.11,rest:1.71,s:-1,door:[-35.52,-4.37],top:6},
  {name:'G',x:30.13,z:20.254,a:-half,w:1.633,d:3.11,rest:1.69,s:-1,door:[27.94,19.36],top:7},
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
    if(level<first||level>c.top)continue
    const p=(u:number,v:number)=>local(x,z,a,u,v)
    const shaft=boxRing(...p(0,-(d+rest)*.5),edge*2,d+rest+.018,a)
    if(level>first)below.push(shaft)
    if(level<c.top)above.push(shaft)
    for(const n of [level-1,level]){
      if(n<first||n>=c.top)continue
      const rise=stopHeight(r.l,n+1)-stopHeight(r.l,n),h=rise*.5,base=n===level?0:-rise,y=base+h
      const draw=!stacked||n===level
      const opt={width:w-.118,rise:h,lower:n,landing:0,steps:6,edge:0x727c82,brushed:true,pair:true,draw}
      flight(r,{...opt,from:p(-k,0),to:p(-k,-d),level:n,y:base})
      flight(r,{...opt,from:p(k,-d),to:p(k,0),level:n+1,y})
      r.stairs.push({bottom:r.world(...p(-s*edge,-d-rest/2)),top:r.world(...p(s*edge,-d-rest/2)),width:rest+.012,lower:n,y:r.y+y,rise:0,landing:0})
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
    if(level===first||level===c.top){
      const [u,v]=p(level===first?k:-k,.008)
      guard(r,u,0,v,w,a,0x7e8686,.134)
    }
    r.zone('Stair '+c.name,...p(0,-d*.47),edge*2,d+rest*2,a)
  }
}
