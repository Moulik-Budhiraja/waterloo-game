// The short passages 327 and 328 climb independently of the two
// raked aisles. Their rear doors meet the carpet behind the last row.
// Coordinates below use the south drawing reflected over the party wall.
import {clamp,local,type Pt,type Ring} from './geo.ts'
import type {Room} from './room.ts'
import {axis} from './coutts-plan.ts'
import {flight} from './stairs.ts'
import {CARPET,PLASTER,STEEL} from './mesh.ts'

export const fanRise=1.417
const doorY=fanRise+.018
const P:Pt=[15.248,4.972],angle=Math.atan2(6.466,9.609)
const wall=(u:number,v:number)=>local(...P,angle,u,v)
const relative=(x:number,z:number)=>local(0,0,-angle,x-P[0],z-P[1])
const first=3.216,final=11.932
export const fanStart=wall(.574,first),fanEnd=wall(.604,final)
// RCH-03 breaks the same 26 cm wall at every desk return. Replace
// those pieces with a joined face up to the jamb on the upper deck.
export function fanLining(x:number,z:number,d:number){
  if(d<.025||d>.288)return false
  const [u,v]=relative(x,axis+Math.abs(z-axis))
  return v>1.013&&v<11.599&&u>.081&&u<.182
}
export const fanWall=[wall(.14,1.112),wall(.14,11.515)] as const
export function fanSill(x:number,z:number){
  const [u,v]=relative(x,axis+Math.abs(z-axis))
  return v>=11.691&&u>=-2.544||x>=21.106&&Math.hypot(x-11.58,z-axis)>18.011?doorY:0
}

export function fanLandings(r:Room,s:number){
  const follow=([x,z]:Pt):Pt=>[x,axis+s*(z-axis)]
  const {m}=r
  const bottom:Pt=[16.803,8.926],top:Pt=[18.215,11.185]
  const a=Math.atan2(top[0]-bottom[0],top[1]-bottom[1]),run=Math.hypot(top[0]-bottom[0],top[1]-bottom[1])
  const outer=(v:number)=>-1.648-v*.058
  flight(r,{from:follow(bottom),to:follow(top),width:1.585,lower:3,level:3,y:0,rise:doorY,
    landing:0,steps:5,edge:0x797675,brushed:true})
  const outline:Ring=[wall(.073,6.749),wall(.073,12.934),[22.793,16.058],[21.969,17.363],
    [20.849,17.822],[20.202,17.264],wall(outer(6.742),6.742)]
  m.slab(outline.map(follow),doorY-.002,0x746b65,CARPET)
  const divide=(p:Pt,q:Pt,width:number,h=5.137)=>{
    const [x,z]=follow(p),[u,v]=follow(q),a=Math.atan2(z-v,u-x)
    const len=Math.hypot(x-u,z-v)
    m.box((x+u)/2,h/2,(v+z)/2,len+.012,h,width,0xd8cfbf,PLASTER,a)
    m.box((x+u)/2,.069,(v+z)/2,len+.012,.133,width+.023,0x525659,STEEL,a)
    r.wall([x,z],[u,v],width/2,h)
  }
  divide(wall(-.014,.096),wall(-.014,11.475),.123)
  divide(wall(outer(1.574),1.574),wall(outer(12.72),12.72),.133)
  divide(wall(outer(12.72),12.72),[20.936,17.627],.15)
  divide([20.936,17.627],[22.897,16.055],.15)
  const side=(v:number)=>clamp((v-first)/(final-first),0,1)
  r.decks.push((x,Z)=>{
    if((Z-axis)*s<0)return
    const z=axis+Math.abs(Z-axis)
    if(x<14.21)return
    const [u,v]=relative(x,z)
    if(u<-.03){
      if(u<outer(v)||v<3.584)return
      const [,t]=local(0,0,-a,x-bottom[0],z-bottom[1])
      return doorY*clamp(t/run,0,1)
    }
    if(v<-.201&&x<21.12)return
    if(x<16.21)return
    const center=clamp((x-21.261)/(29.692-21.261),0,1)
    const radial=clamp((Math.hypot(x-11.58,z-axis)-9.764)/8.239,0,1)
    const across=clamp((u-1.454)/3.824,0,1),along=clamp((z-axis-1.329)/3.268,0,1)
    const q=side(v)*(1-across)+(radial*along+center*(1-along))*across
    return .018+fanRise*q
  })
}
