import {clamp,distSq,inRing,local,segments,type Pt,type Ring} from './geo.ts'
import {BRICK,GLASS,STEEL,STONE,TILE,WOOD,type Batch,type V} from './mesh.ts'
import {pasY,pasCourt,pasCourtDoors} from './psychology-plan.ts'
import {half,pi} from './furniture.ts'
import type {Room} from './room.ts'

// The locations of the two eight-sided patios come from the slab plan.
// The apparent raised areas are the tables. The paving is the lower
// mode of the returns inside each octagon.
const grade=pasY(3),deck=11.109,sunken=10.433,roof=9.637
const platforms:Pt[]=[[22.622,8.901],[33.586,-2.147]]
const radius=4.66
function octagon(u:number,v:number,r:number):Ring{
  return Array.from({length:8},(_,i)=>{
    const t=Math.PI*(.125+.25*i)
    return [u+Math.cos(t)*r/.92388,v+Math.sin(t)*r/.92388]
  })
}
function radial(u:number,v:number){return Math.max(Math.abs(u),Math.abs(v),(Math.abs(u)+Math.abs(v))*.70710678)}
const high:Ring=[[15.08,.33],[17.41,.33],[26.639,-8.905],[28.736,-8.905],[28.736,-9.59],
  [35.94,-9.59],[35.94,-6.95],[38.546,-4.345],[38.546,.024],[35.675,2.896],
  [31.274,2.896],[27.65,6.52],[27.65,11.016],[24.68,13.986],[20.23,13.986],
  [17.431,11.187],[15.08,11.187]]
const landingA:Ring=[[12.46,13.189],[15.078,13.189],[15.078,11.159],[17.438,11.159],[20.24,13.975],[20.24,15.826],[12.46,15.826]]
const landingB:Ring=[[35.86,-9.61],[37.865,-9.61],[37.865,-12.487],[40.286,-12.487],[40.286,-4.326],[38.532,-4.326],[35.86,-6.973]]
const runs:[number,number,number,number,number][]=[[16.23,11.176,0,2.228,2.224],[35.92,-8.238,half,2.556,2.206]]
const tops=platforms.map(p=>octagon(...p,radius+.164))
export function courtLevel(x:number,z:number){
  if(x<12||x>43||z< -13||z>18||!inRing(x,z,pasCourt))return
  for(const [u,v,a,w,d] of runs){
    const [p,q]=local(0,0,-a,x-u,z-v)
    if(Math.abs(p)<=w/2+.086&&q<.019&&q> -d)return (deck-grade)*clamp(-q/d,0,1)
  }
  if(inRing(x,z,landingA)||inRing(x,z,landingB))return 0
  for(const [u,v] of platforms){
    const d=radial(x-u,z-v)
    if(d<=radius+.146)return sunken-grade+(deck-sunken)*clamp((d-radius+1.067)/1.135,0,1)
  }
  return (inRing(x,z,high)?deck:roof)-grade
}
const black=0x393935,stone=0xb6aa92,cap=0xcebea5
function curb(m:Batch,p:Ring,y:number,h:number,w:number){
  for(const [a,b,d,t] of segments(p,true)){
    m.box((a[0]+b[0])/2,y+h/2,(a[1]+b[1])/2,d+.045,h,w,stone,STONE,t)
    m.box((a[0]+b[0])/2,y+h,(a[1]+b[1])/2,d+.076,.045,w+.073,cap,STONE,t)
  }
}
// Register a seat against its own level. Using the room datum would
// leave the seated player below the tabletop on the upper terrace.
const roundTables:Pt[]=[[23.38,-.648],[25.873,-.76],[21.17,1.566],[24.464,1.582],[19.199,3.763],[22.072,3.711],[26.858,2.762],[25.205,4.572]]
const picnic:[number,number,number][]=[[-.71,-1.871,-1.648],[-.699,1.941,-1.648],[.963,-.021,-1.648]]
function places(add:(x:number,z:number,a:number,y:number,table:boolean)=>void){
  for(const p of roundTables)add(...p,0,deck,false)
  for(const [i,[x,z]] of platforms.entries())for(const [u,v,a] of picnic){
    const turn=i===0?0:-.608
    add(...local(x,z,turn,u,v),a+turn,sunken,true)
  }
}

export function pasGarden(m:Batch,near:boolean){
  m.slab(pasCourt,roof,0x726c65,STONE)
  m.slab(high,deck,0xbd9076,BRICK,tops)
  for(const p of [landingA,landingB])m.slab(p,grade,0xb6a797,TILE)
  for(const [u,v] of platforms){
    m.slab(octagon(u,v,radius),sunken,0xb7a78e,TILE)
    for(let i=0;i<4;i++){
      const w=radius-.799+i*.28,y=sunken+(deck-sunken)*(i+1)/4
      curb(m,octagon(u,v,w),sunken-.026,y-sunken+.012,.277)
    }
  }
  for(const [u,v,t,w,d] of runs)m.frame(u,grade,v,t,()=>{
    for(let i=0;i<8;i++)m.box(0,(deck-grade)*(i-3)/8-.029,-d*(i+.5)/8,w,deck-grade+.058,d/8+.014,stone,STONE)
    for(const s of [-1,1])m.tube([s*w*.49,.89,0],[s*w*.49,1.946,-d],.034,.034,black,7,STEEL)
  })
  for(let i=6;i<15;i++){
    const [x,z]=high[i],[U,V]=high[i+1],t=Math.atan2(z-V,U-x),w=Math.hypot(U-x,V-z)+.034
    m.box((x+U)*.5,10.762,(z+V)*.5,w,2.375,.163,stone,STONE,t)
    m.box((x+U)*.5,11.952,(z+V)*.5,w+.058,.086,.339,cap,STONE,t)
  }
  for(const p of [landingA,landingB]){
    for(const [a,b,d,t] of segments(p,true)){
      const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
      if((x>19.9&&x<21||z>15.75||z> -4.41&&z< -4.26&&x>38)&&z<16)
        m.box(x,10.346,z,d+.038,1.536,.179,stone,STONE,t)
    }
  }
  // A four-part skylight over the star-shaped central stair.
  m.frame(31.949,roof+.027,7.285,0,()=>{
    for(let j=0;j<4;j++)m.frame(0,0,0,j*half,()=>{
      const p:V[]=[[.24,1.614,.693],[3.18,.32,1.279],[1.304,.32,3.114],[.738,1.614,.24]]
      m.quad(p[0],p[1],p[2],p[3],0x899e9f,GLASS)
      for(let i=0;i<4;i++)m.tube(p[i],p[(i+1)%4],.075,.075,cap,5,STEEL)
    })
  })
  places((x,z,t,y,long)=>m.frame(x,y,z,t,()=>{
    const w=long?1.625:1.51,d=long?.638:.827
    for(const s of [-1,1]){
      m.box(0,.445,s*.626,w,.077,.259,0xc49262,WOOD)
      if(near)for(const side of [-1,1]){
        m.tube([s*w*.352,.036,side*.622],[s*w*.352,.708,side*.184],.058,.058,black,5,STEEL)
        m.tube([s*w*.352,.378,side*.671],[s*w*.352,.378,0],.038,.038,black,6,STEEL)
      }
    }
    m.box(0,.77,0,w,.092,d,0xd4a476,WOOD)
    if(!long){
      m.post(0,.793,0,1.583,.028,black,7)
      m.post(0,1.0,0,1.404,.114,0x4e5350,8,.043)
      m.post(0,2.404,0,.13,.031,black,6)
    }
  }))
  if(near)for(let j=0;j<6;j++){
    const [x,z]=local(18.626,.93,-pi/4,j*1.593,0)
    m.box(x,deck+.449,z,1.587,.908,.882,stone,STONE,-pi/4)
    for(const k of [-.417,0,.417]){
      const [u,v]=local(x,z,-pi/4,k,0)
      m.post(u,deck+.899,v,.478+(j%2)*.369,.369,0x526142,8,.229)
    }
  }
}

export function terraceFittings(r:Room){
  r.decks.push(courtLevel)
  r.zone('PAS courtyard',25.24,2.376,24.226,21.056)
  for(let i=6;i<15;i++)r.wall(high[i],high[i+1],.094,1.919)
  for(const [x,z,a,w,d] of runs){
    for(const dir of [-1,1])r.wall(local(x,z,a,w*.5*dir,0),local(x,z,a,w*.5*dir,-d),.051,1.903)
  }
  // These rails separate the public deck from the lower skylight roof.
  r.wall([12.46,15.826],[20.24,15.826],.127,1.06)
  r.wall([20.24,15.826],[20.24,13.883],.127,1.06)
  r.wall([38.532,-4.326],[40.286,-4.326],.13,1.06)
  r.wall([40.286,-4.326],[40.286,-8.31],.13,1.06)
  places((x,z,t,y,long)=>{
    r.block(x,z,long?1.619:1.463,1.357,t,y-grade+.827,false)
    for(const dir of [-1,1])for(const s of [-1,1]){
      const p=local(x,z,t,s*.374,dir*.623)
      r.seat(...p,dir>0?t+pi:t,y-grade)
    }
  })
  for(const [a,b,d,t] of segments(pasCourt,true)){
    let placed=false
    for(const p of pasCourtDoors){
      if(distSq(...p,a,b)>.001)continue
      const u=Math.hypot(p[0]-a[0],p[1]-a[1]),w=.637
      if(u>w+.01)r.wall(a,local(...a,t,u-w,0),.078,r.h)
      if(u+w<d-.01)r.wall(local(...a,t,u+w,0),b,.078,r.h)
      placed=true
    }
    if(!placed)r.wall(a,b,.078,r.h)
  }
}
