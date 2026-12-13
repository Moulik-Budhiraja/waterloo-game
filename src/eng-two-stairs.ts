import {coreFlights,inCore,type Core} from './eng-stairs.ts'
import {boxRing,type Pt,type Ring} from './geo.ts'
import {half,pi,ivory} from './furniture.ts'
import {flight,guard} from './stairs.ts'
import {STEEL,STONE,LIGHT,TILE,WOOD,PAINT,type V} from './mesh.ts'
import {stopHeight} from './levels.ts'
import {vestibule,westLanding} from './eng-two-plan.ts'
import type {Room} from './room.ts'

// The stair serving the foyer has entrances at three different heights.
// The one at the southwest corner of 1806 rises only five steps. It
// shares the same landing as the steps coming from the south corridor.
export const twoCores:Core[]=[
  {name:'2411',x:6.095,z:216.559,a:pi,w:1.54,d:3.314,well:.23,rest:1.534,s:1,door:[8.858,214.86],first:2,top:3,openBelow:true},
  {name:'2415',x:68.552,z:218.837,a:pi,w:1.494,d:2.246,well:.213,rest:1.723,s:1,door:[68.564,216.365],first:2,top:3,openBelow:true},
  {name:'2407',x:69.213,z:262.996,a:half,w:1.065,d:1.631,well:.174,rest:1.005,s:1,door:[69.828,264.129],top:3},
  {name:'2401',x:69.043,z:292.534,a:half,w:1.029,d:1.818,well:.209,rest:1.11,s:1,door:[69.586,291.275],top:3}
]

export function inTwoStair(x:number,z:number){
  return twoCores.some(c=>inCore(c,x,z))||x>4.18&&x<7.789&&z>216.552&&z<224.281||
    x>7.78&&x<11.62&&z>218.96&&z<224.033||x>66.913&&x<70.219&&z>218.783&&z<227.551||
    x>58.517&&x<66.273&&z>162.002&&z<177.55
}

// The high and low flights in the courtyard foyer all share the same
// stained rail, light-painted pickets and a dark steel stringer.
function railing(r:Room,x:number,z:number,u:number,v:number,y:number,Y:number){
  const {m}=r,a=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z),dy=Y-y
  m.frame(x,y,z,a,()=>{
    const strip=(lo:number,hi:number,width:number,col:number,material:number)=>{
      const p=(s:number,b:number,t:number):V=>[s*w,s*dy+b,t*width*.5]
      for(const s of [-1,1]){
        const l=(1-s)*.5,t=1-l
        m.quad(p(l,lo,s),p(t,lo,s),p(t,hi,s),p(l,hi,s),col,material)
        m.quad(p(t,lo,s),p(t,lo,-s),p(t,hi,-s),p(t,hi,s),col,material)
      }
      m.quad(p(0,hi,1),p(1,hi,1),p(1,hi,-1),p(0,hi,-1),col,material)
      m.quad(p(0,lo,-1),p(1,lo,-1),p(1,lo,1),p(0,lo,1),col,material)
    }
    strip(-.176,.059,.076,0x3e3934,STEEL)
    strip(1.021,1.114,.084,0xb37530,WOOD)
    const count=Math.ceil(w/.146)
    for(let k=0;k<=count;k++)m.box(w*k/count,.534+dy*k/count,0,.032,.979,.032,ivory,PAINT)
  })
}

function foyerStair(r:Room,from:Pt,to:Pt,w:number,a:number,b:number,count:number){
  const {m}=r,x=from[0],d=(to[1]-from[1])/count,rise=(b-a)/count
  for(let k=0;k<count;k++){
    const z=from[1]+d*(k+.5),y=a+rise*(k+1)
    m.box(x,y-.139,z,w,.278,Math.abs(d)+.006,0xaca8a0,STONE)
    m.box(x,y-.014,z-.449*d,w,.033,.047,0x696761,STEEL)
  }
  for(const s of [-1,1]){
    const X=x+s*(w+.047)/2
    railing(r,X,from[1],X,to[1],a,b)
  }
}

function turns(r:Room){
  const {m,level:n}=r
  const y=stopHeight(r.l,1)-stopHeight(r.l,n)
  const rise=stopHeight(r.l,2)-stopHeight(r.l,1)
  const draw=n===1
  const step=(from:Pt,to:Pt,w:number,a:number,b:number,level:number,steps:number)=>{
    const lobby=from[0]>66
    flight(r,{from,to,y:y+a,rise:b-a,width:w,lower:1,level,landing:0,pair:true,draw:draw&&!lobby,steps,edge:0x77807e,brushed:true})
    if(lobby&&draw)foyerStair(r,from,to,w,a,b,2*steps)
  }
  const landing=(x:number,z:number,w:number,d:number,elevation:number)=>{
    const Y=y+elevation
    r.stairs.push({bottom:r.world(x+w*.5,z),top:r.world(x-w*.5,z),width:d+.014,lower:1,level:z>221&&x<8?1:undefined,y:r.y+Y,rise:0,landing:0})
    if(draw){
      m.box(x,Y-.109,z,w+.032,.214,d+.014,0xada89c,STONE)
      m.horizontal(x,Y,z,w+.016,d+.017,0xbebbb0,TILE)
    }
  }
  const first=westLanding
  step([6.98,217.47],[6.98,219.522],1.385,0,first,1,5)
  landing(6.026,220.515,3.403,1.993,first)
  landing(6.325,222.811,2.818,2.606,first)
  step([5.221,219.522],[5.221,216.555],1.4,first,rise,2,7)
  // Approaching from outside the player may touch the inner plane of
  // the door before entering either rectangle of the landing.
  if(n===1){
    r.decks.push((u,v)=>vestibule(u,v)||undefined)
    r.zone('West entrance',6.295,222.597,2.732,3.086)
    m.box(6.052,1.625,218.559,.146,3.267,2.14,0xd4ccba,STONE)
    r.block(6.052,218.559,.146,2.14,0,r.h)
    m.box(7.755,1.18,220.236,.126,2.401,7.899,0xada79d,STONE)
    m.box(7.758,3.162,220.236,.126,1.537,7.899,0xd4cbbb,STONE)
    r.block(7.755,220.236,.126,7.899,0,r.h)
  }
  const h=.792
  step([69.386,227.534],[69.386,226.501],1.352,0,h,1,3)
  step([69.386,222.021],[69.386,223.031],1.352,0,h,1,3)
  landing(68.527,224.766,3.224,3.481,h)
  step([67.69,223.031],[67.69,218.836],1.422,h,rise,2,9)
  const barrier=(p:Pt,q:Pt)=>{
    const Y=r.y+y+h
    r.barriers.line(r.world(...p),r.world(...q),.068,Y-.238,Y+1.141,true,r.l)
  }
  barrier([70.147,223.024],[70.147,226.521])
  barrier([66.913,223.024],[66.913,226.521])
  barrier([66.913,226.515],[68.644,226.515])
  if(draw){
    for(const x of [66.955,70.086])railing(r,x,223.031,x,226.501,h,h)
    railing(r,66.955,226.501,68.686,226.501,h,h)
    railing(r,68.427,223.031,68.686,223.031,h,h)
    m.box(69.479,3.257,224.146,1.456,.075,.294,0xfff2dd,LIGHT)
  }
}

export function twoFlights(r:Room,below:Ring[],above:Ring[]){
  const n=r.level
  if(n<1)return
  coreFlights(r,twoCores,below,above,true)
  if(n<=2){
    turns(r)
    const shaft=n===1?above:below
    shaft.push(boxRing(67.695,221.491,1.581,5.331,0))
  }
  if(n>1){
    // Both upper drawings show an open well above the west vestibule.
    // The second-floor well is already part of the larger cut above.
    const cut=boxRing(6.059,222.914,3.382,2.732,0)
    if(n===2)above.push(cut)
    if(n===3){
      below.push(cut)
      guard(r,6.058,0,221.493,3.38,0,0x8b9393,.092)
    }
    r.block(6.061,222.889,3.42,2.807,0,r.h)
  }
}
