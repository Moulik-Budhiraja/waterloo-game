import {galleryGlazing} from './eng-earth-wall.ts'
import {timeline} from './eng-earth-time.ts'
import {boxRing,clamp,local,type Pt,type Ring} from './geo.ts'
import {flight,guard} from './stairs.ts'
import {stopHeight} from './levels.ts'
import {coreFlights,type Core} from './eng-stairs.ts'
import {domtarFloor} from './eng-east-plan.ts'
import {half,pi} from './furniture.ts'
import {LIGHT,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

export const earthCores:Core[]=[
  {name:'2823',x:-34.047,z:73.144,a:0,w:1.257,d:2.444,rest:1.139,s:-1,door:[-34.732,74.763],first:2,top:5},
  {name:'2813',x:-17.948,z:110.842,a:pi,w:1.083,well:.713,d:2.047,rest:1.164,s:1,door:[-17.394,109.619],first:2,top:5}
]

// Three open stairs in the museum occupy the same vertical gallery as
// the exhibits. The northern stair starts on the raised door landing.
export const timeWalk=[
  {from:[-37.212,101.194],to:[-34.849,95.782],width:1.436,n:0,steps:9,landing:0,y:0},
  {from:[-24.401,62.417],to:[-24.975,69.371],width:1.821,n:1,steps:10,landing:1.316,y:.744},
  {from:[-28.544,95.767],to:[-30.528,102.321],width:2.128,n:1,steps:11,landing:1.227,y:0},
  {from:[-50.197,107.408],to:[-50.197,100.369],width:1.426,n:2,steps:11,landing:1.432,y:0}
] as {from:Pt,to:Pt,width:number,n:number,steps:number,landing:number,y:number}[]

const hallVoid:Ring=[
  [-49.537,86.214],[-49.537,103.263],[-42.847,104.421],[-39.872,104.421],
  [-39.872,105.598],[-35.197,105.598],[-33.916,102.173],[-36.514,101.952],[-33.793,95.638],[-35.368,94.959],
  [-33.296,89.872],[-38.315,87.512],[-44.254,86.162],[-46.253,86.036]
]
// The lobby window stands on the building line, so this opening runs out to
// the glass. It used to stop 8 mm short and left a strip across the panes.
const glassLine=57.132
export const northVoid:Ring=[
  [-26.94,glassLine],[-26.94,59.722],[-26.806,59.722],[-26.806,69.379],[-23.728,69.581],[-23.728,66.214],
  [-19.595,66.214],[-19.595,59.451],[-21.811,59.451],[-21.811,glassLine]
]
// A hole that touches the outline does not triangulate cleanly, so the
// opening is cut into the plate's edge along the window instead.
export function lobbyPlate(outer:Ring):Ring{
  const on=(p:Pt)=>Math.abs(p[1]-glassLine)<1e-6&&p[0]<-21.9&&p[0]>-27
  const i=outer.findIndex((p,k)=>on(p)&&on(outer[(k+1)%outer.length]))
  if(i<0)throw new Error('The lobby window is not on the outline')
  const cut=outer[i][0]>outer[(i+1)%outer.length][0]?northVoid.slice().reverse():northVoid
  return [...outer.slice(0,i+1),...cut,...outer.slice(i+1)]
}
export const atriumVoid:Ring=[
  [-27.623,74.461],[-27.623,80.932],[-28.684,86.679],[-28.684,92.519],
  [-31.857,102.812],[-24.161,103.688],[-23.314,102.789],[-23.99,96.94],
  [-24.194,89.642],[-23.76,89.642],[-23.76,74.461]
]
export const highVoid:Ring=[
  [-28.859,81.434],[-31.037,87.033],[-32.647,91.996],[-33.51,96.881],
  [-33.51,106.964],[-25.078,106.964],[-25.078,81.434]
]
const gneissUpper:Ring=[[-39.794,105.598],[-37.613,105.598],[-37.613,102.361],[-38.411,102.361]]
const quartzVoid:Ring=[[-30.366,102.94],[-31.242,105.565],[-25.341,105.565],[-25.341,103.591]]
const stone=0xb6b1a5,walnut=0x754629

function foyer(r:Room){
  const m=r.m,z=65.401,w=4.047
  m.horizontal(-22.055,.744,61.837,8.523,7.148,0xaaa79c,TILE)
  m.horizontal(-20.15,.744,57.025,3.722,2.476,0xaaa79c,TILE)
  for(let i=0;i<4;i++){
    const rise=.744*(1-i*.25),v=z+(i+.5)*1.229/4
    m.box(-21.773,rise*.5,v,w,rise,.316,stone,STONE)
    m.box(-21.773,rise,v+.126,w-.028,.01,.039,0x646769,STEEL)
  }
  const a:Pt=[-26.275,59.675],b:Pt=[-26.936,68.421]
  const slant=(p:Pt,dx:number)=>[p[0]+dx,domtarFloor(...p)+.012,p[1]] as [number,number,number]
  m.quad(slant(a,-.562),slant(b,-.562),slant(b,.562),slant(a,.562),stone,STONE)
  for(const dx of [-.564,.564]){
    const [x,y,z]=slant(a,dx),[u,v,t]=slant(b,dx)
    m.tube([x,y+.894,z],[u,v+.894,t],.026,.026,walnut,7,WOOD)
    for(let j=0;j<6;j++)m.post(x+(u-x)*j/5,y+(v-y)*j/5,z+(t-z)*j/5,.886,.019,0x646769,6)
    r.wall([x,z],[u,t],.046,1.303)
  }
  m.box(-21.566,1.937,66.151,.614,3.859,.611,0x898880,STONE)
  r.block(-21.566,66.151,.598,.592,0,r.h)
}

function parapet(r:Room,p:Pt,q:Pt){
  const [x,z]=p,[u,v]=q,a=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z)
  if(w<.03)return
  r.m.box((x+u)*.5,.493,(z+v)*.5,w+.062,1.147,.158,0xc7c0b2,67,a)
  r.m.box((x+u)*.5,1.088,(z+v)*.5,w+.084,.058,.189,walnut,WOOD,a)
  r.wall(p,q,.082,1.123)
  const count=Math.max(1,Math.round(w/1.755))
  for(let j=0;j<count;j++){
    const [X,Z]=local(x,z,a,(j+.5)*w/count,.09)
    r.m.box(X,.389,Z,.093,.087,.022,0xf8edcf,LIGHT,a)
  }
}

export function earthFlights(r:Room,below:Ring[],above:Ring[]){
  const {level:n,m}=r
  coreFlights(r,earthCores,below,above,true)
  if(n===0)above.push(hallVoid,quartzVoid)
  if(n===1){
    below.push(hallVoid,quartzVoid)
    above.push(northVoid,atriumVoid,gneissUpper)
    parapet(r,hallVoid[5],hallVoid[6])
    parapet(r,hallVoid[6],hallVoid[7])
    foyer(r)
    for(let i=0;i<quartzVoid.length;i++)parapet(r,quartzVoid[i],quartzVoid[(i+1)%quartzVoid.length])
  }
  if(n===2){
    above.push(boxRing(-50.197,103.882,1.573,7.089,0))
    below.push(northVoid,atriumVoid,gneissUpper);above.push(highVoid)
    parapet(r,gneissUpper[0],gneissUpper[1])
    for(let i=0;i<atriumVoid.length;i++){
      const a=atriumVoid[i],b=atriumVoid[(i+1)%atriumVoid.length]
      if(i===4)parapet(r,[-29.479,103.125],b)
      else if(i===3)parapet(r,a,[-29.63,95.531])
      else if(i>=5&&i<=7)galleryGlazing(r,a,b)
      else parapet(r,a,b)
    }
    // Starts where the brick return ends. The void reaches that wall.
    guard(r,-26.547,0,64.484,9.524,half,stone,.164)
    r.wall([-26.547,57.294],[-26.547,59.722],.052,1.16,true)
    guard(r,-23.728,0,67.898,3.365,half)
    guard(r,-21.715,0,66.217,4.235,0)
    guard(r,-23.722,0,69.452,.119,0,stone,.164)
    guard(r,-26.192,0,69.292,.668,0,stone,.164)
  }
  if(n===3){
    below.push(boxRing(-50.197,103.882,1.573,7.089,0))
    below.push(highVoid)
    for(let i=0;i<highVoid.length;i++)parapet(r,highVoid[i],highVoid[(i+1)%highVoid.length])
  }
  for(const {from,to,width,n:lower,steps,landing,y} of timeWalk){
    if(n!==lower&&n!==lower+1)continue
    const rise=stopHeight(r.l,lower+1)-stopHeight(r.l,lower)-y
    if(from===timeWalk[2].from){timeline(r,from,to,rise,landing,steps,width);continue}
    flight(r,{from,to,width,steps,landing,rise,y:n===lower?y:-rise,
      lower,draw:n===lower,edge:0xb9b7ad,brushed:true})
  }
}
