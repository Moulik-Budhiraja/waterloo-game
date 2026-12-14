import {clamp,type Pt,type Ring} from './geo.ts'
import {BRICK,CARPET,LIGHT,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {flight,guard} from './stairs.ts'
import {frame} from './health-structure.ts'
import {softSeat} from './west-furnish.ts'
import {cream,half,iron,pi,trim} from './west-shell.ts'
import {atrium,atriumY,renBase,northGate} from './west-renison-plan.ts'
import type {Room} from './room.ts'

// Stair and accessible switchback between the lower glass doors and
// the original academic corridor. The landing under the balcony is
// low enough that a player can look straight across to the upper door.
const drop=renBase+.025-atriumY,turn=drop*.5
const left=-22.991,mid=-20.714,right=-18.437,wall=-4.016
const start=-40.803,foot=-38.712,end=-30.213,back=-28.141
const stair=-8.526,a=-32.582,b=-29.936,w=3.681
const well:Ring=[[right,start],[wall,start],[wall,a],[stair+w/2,a],[stair+w/2,b],
  [stair-w/2,b],[stair-w/2,a],[right,a]]
// Open the split-level well straight through the sill. Even a thin strip
// of the high floor would cross the sliding doors at shoulder height.
export function lobbyDeck(outer:Ring):Ring{
  const index=outer.indexOf(atrium[1])+1
  const {x,z,w}=northGate
  return [...outer.slice(0,index),[x+w/2,z],[x+w/2,start],[wall,start],...well.slice(2),
    [right,back],[left,back],[left,start],[x-w/2,start],[x-w/2,z],...outer.slice(index)]
}
const landing:Ring=[[left,back],[right,back],[right,end],[left,end]]
const slope=(z:number)=>clamp((z-foot)/(end-foot),0,1)
export function lowerLobby(r:Room){
  const {m}=r
  r.decks.push((x,z)=>{
    if(z<start-.441||z>back||x<left)return
    if(x<mid)return z<foot?0:-turn*slope(z)
    if(x<right)return -drop+turn*slope(z)
    if(x<wall+.08&&z<a)return -drop
  })
  m.slab([[mid,start],[wall,start],[wall,a],[right,a],[right,foot],[mid,foot]],-drop,0xbeb7ab,TILE)
  m.horizontal(northGate.x,-drop,northGate.z,northGate.w,.186,0xa39a8b,STEEL)
  m.slab([[left,start],[mid,start],[mid,foot],[left,foot]],0,0xd0c7b9,TILE)
  m.slab(landing,-turn,0xbfb4a7,TILE)
  const rail=(x:number,z0:number,z1:number,y0:number,y1:number)=>{
    const n=Math.ceil((z1-z0)/1.313)
    for(let j=0;j<=n;j++){
      const y=y0+(y1-y0)*j/n,z=z0+(z1-z0)*j/n
      m.post(x,y,z,1.136,.027,trim,8,.026,STEEL)
    }
    for(const y of [.07,.773,1.116])m.tube([x,y+y0,z0],[x,y+y1,z1],.028,.028,trim,8,STEEL)
    r.wall([x,z0],[x,z1],.071,1.148)
  }
  for(const [x,y,h] of [[left,0,-turn],[mid,-drop,-turn]]){
    m.quad([x,h,end],[x+mid-left,h,end],[x+mid-left,y,foot],[x,y,foot],0xb7ae9f,STONE)
    rail(x,foot,end,y,h)
    rail(x+mid-left,foot,end,y,h)
  }
  const facing=(x:number,z0:number,z1:number,y0:number,y1:number,h0:number,h1:number)=>{
    for(const s of [-1,1]){
      const u=x+s*.036
      if(s>0)m.quad([u,y0,z0],[u,y1,z1],[u,h1,z1],[u,h0,z0],0xbfaf9d,STONE)
      else m.quad([u,h0,z0],[u,h1,z1],[u,y1,z1],[u,y0,z0],0xbfaf9d,STONE)
    }
  }
  const low=-drop+slope(a)*turn
  facing(left,foot,end,0,-turn,0,0)
  facing(mid,foot,end,-drop,-turn,0,-turn)
  facing(right,foot,a,-drop,-drop,-drop,low)
  facing(right,a,end,low,-turn,0,0)
  const side=(p:Pt,q:Pt,h:number)=>{
    const d=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2
    const angle=p[0]===q[0]?half:0
    m.box(x,-h/2,z,d+.042,h,.135,0xb7a991,STONE,angle)
    guard(r,x,0,z,d,angle)
  }
  side([mid,start],[-10.272,start],drop)
  side([mid,start],[mid,foot],drop)
  side([left,back],[right,back],turn)
  for(const x of [left,right])side([x,end],[x,back],turn)
  for(const x of [stair-w/2,stair+w/2]){
    const u=x<stair?right:wall
    side([x,a],[u,a],drop)
    m.box(x,-drop/2,(a+b)/2,.089,drop,b-a,0xa49b8b,STONE)
  }
  flight(r,{from:[stair,a],to:[stair,b],width:w,y:-drop,rise:drop,steps:4,landing:0,
    lower:1,level:1,edge:0x899494,glazed:true})
  finishAtrium(r)
}

// Pale trusses over the full-height curtain wall, with long suspended
// luminaires and the alternating ochre acoustic panels of the ELI lobby.
function finishAtrium(r:Room){
  const {m}=r
  r.zone('Renison Atrium',-11.164,-36.357,14.513,8.957)
  frame(r,-drop,0,()=>{
    const stone=0xc0b5a2,stucco=0xe8e4da,gold=0xddab46,taupe=0x96847c
    m.horizontal(northGate.x,.005,-38.391,3.336,4.674,0x817d76,CARPET)
    for(const z of [-40.124,-39.732])m.horizontal(northGate.x,.009,z,3.327,.043,0xada79b,CARPET)
    m.box(-14.473,4.123,-32.627,7.754,8.375,.286,stone,BRICK)
    r.block(-14.473,-32.627,7.754,.286,0,8.375)
    m.frame(-14.473,0,-32.778,pi,()=>{
      for(let j=0;j<5;j++){
        const u=(j-2)*1.543
        m.box(u,5.414,.032,1.546,3.493,.086,gold)
        m.box(u+.089,5.414,.091,1.328,3.438,.051,taupe)
        m.box(u,.437,.033,1.543,.85,.108,stucco)
      }
      for(const u of [-3.827,3.827])m.box(u,3.667,0,.176,7.354,.39,stucco)
      m.box(-.127,2.28,.069,5.239,2.68,.186,stucco)
      m.box(-.132,3.626,.163,5.157,.048,.079,iron)
      r.label('RENISON',.031,2.873,.175,3.262,.679,0,stucco,0x1f3a32)
      r.label('UNIVERSITY COLLEGE',.091,2.361,.176,3.171,.25,0,stucco,0x1f3a32)
    })
    for(const [x,c] of [[-17.064,0x7c827b],[-15.928,0x799292],[-13.83,0xdaa343],[-12.732,0xd29d3a],[-11.627,0x9a8b82]])
      softSeat(r,x,-33.486,pi,c,1.017)
    for(const [x,z,c] of [[-17.04,-35.788,0x83b1ab],[-14.624,-35.758,0xab3951],[-12.034,-35.715,0x79a89d]]){
      m.post(x,.033,z,.431,.357,c,12,.365)
      m.post(x,.464,z,.038,.384,c,12,.375)
      r.block(x,z,.691,.68,0,.515,false)
      r.seat(x,z,pi)
    }
    m.box(-5.103,3.633,-32.774,1.699,7.304,.298,stucco)
    m.face(-5.103,5.886,-32.937,1.143,.816,0x7e7673,0,pi)
    r.block(-5.103,-32.774,1.699,.298,0,7.296)
    m.box(-5.253,.741,-33.519,1.696,.067,1.036,0xd8ba91,WOOD)
    for(const x of [-5.927,-4.573])for(const z of [-33.929,-33.072])
      m.box(x,.37,z,.087,.74,.079,0xa87449,WOOD)
    r.block(-5.253,-33.519,1.724,1.062,0,.796,false)
    m.box(-5.253,.794,-33.522,1.462,.035,.928,cream)
    m.box(-5.709,.833,-33.469,.357,.043,.258,0x155138)
    m.box(-5.743,.867,-33.425,.288,.026,.216,0x518579)
    for(let k=0;k<5;k++){
      const x=-17.77+k*3.221
      for(const y of [7.466,7.918])m.box(x,y,-35.609,.071,.061,9.667,trim,STEEL)
      for(let i=0;i<17;i++){
        const y=i%2?.413:0,z=-40.395+.562*i
        m.tube([x,7.487+y,z],[x,7.901-y,z+.562],.023,.023,trim,6,STEEL)
      }
    }
    for(const z of [-39.776,-37.351,-34.924,-32.497]){
      m.box(-11.244,7.869,z,13.941,.197,.138,stucco,STEEL)
      for(let j=0;j<3;j++){
        const x=-16.11+j*4.836
        m.box(x,6.963,z,4.021,.073,.151,stucco,STEEL)
        m.box(x,6.906,z,3.998,.045,.132,0xfff1d4,LIGHT)
        for(const k of [-1,1])m.post(x+1.641*k,6.967,z,.911,.009,iron,5)
      }
    }
    for(const s of [-1,1])m.tube([-4.191,.516,-37.203+3.129*s],[-4.191,7.934,-37.203+.436*s],.063,.064,stucco,8,STEEL)
  })
}
