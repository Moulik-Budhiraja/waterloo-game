import {linkBay,renWorld,renYaw,renBase} from './west-renison-plan.ts'
import {planting} from './west-gardens.ts'
import {fixture} from './park-kit.ts'
import {LIGHT,STEEL,STONE,type V} from './mesh.ts'
import {cream,iron,trim} from './west-shell.ts'
import type {CampusProps} from './site.ts'

const concrete=0xbcb3a1,stone=0xb8ae9f,edge=0x8b8374
const {left,start,end,split,right,z:door,turns:t,rise:h,stairs,tail}=linkBay
const at=(x:number,z:number)=>renWorld(x,z)

function rails(site:CampusProps){
  // Shared rails separate the three runs. Each ends early on one side
  // to leave a full turning circle on the level landing.
  const rail=(x:number,z:number,y:number,u:number,v:number,b:number)=>{
    const d=Math.hypot(x-u,z-v),n=Math.ceil(d/1.384)
    site.physics.outdoor.line(at(x,z),at(u,v),.044,6.015,Math.max(y,b)+1.048)
    fixture(site,at(x,z),renYaw,m=>{
      for(let i=0;i<=n;i++)m.post((u-x)*i/n,-.086+(b-y)*i/n,(v-z)*i/n,1.141,.024,iron,7,.025,STEEL)
      for(const height of [.14,.548,.819,1.048])
        m.tube([0,height,0],[u-x,b-y+height,v-z],.021,.021,iron,7,STEEL)
    },y)
  }
  rail(start,t[0],h[0],end,t[0],h[1])
  rail(end,t[0],h[1],split,t[0],h[1])
  rail(left,t[1],h[2],start,t[1],h[2])
  rail(start,t[1],h[2],end,t[1],h[1])
  rail(start,t[2],h[2],end,t[2],h[3])
  rail(end,t[2],h[3],split,t[2],h[3])
  rail(left,t[3],h[3],end,t[3],h[3])
  rail(split,t[0],h[1],split,t[2],h[1])
  for(const x of [split+.102,right-.132]){
    rail(x,stairs-.344,h[0],x,stairs,h[0])
    rail(x,stairs,h[0],x,t[3],h[3])
    rail(x,t[3],h[3],x,t[3]+.347,h[3])
  }
}

export function southLink(site:CampusProps){
  const base=5.851
  const deck=(x:number,z:number,u:number,v:number,a:number,b=a,along=false)=>{
    const w=u-x,d=v-z
    fixture(site,at(x,z),renYaw,m=>{
      const pt=(s:number,t:number):V=>[w*s,a-base+(b-a)*(along?t:s),d*t]
      const p=[pt(0,0),pt(0,1),pt(1,1),pt(1,0)]
      m.quad(p[0],p[1],p[2],p[3],concrete,STONE)
      for(let i=0;i<4;i++){
        const f=p[i],g=p[(i+1)%4]
        m.quad(f,[f[0],0,f[2]],[g[0],0,g[2]],g,stone,STONE)
      }
    },base)
  }
  deck(left,door,right,t[0],renBase,h[0],true)
  for(let j=0;j<3;j++){
    const a=h[j===1?2:j],b=h[j===1?1:j+1]
    deck(left,t[j],start,t[j+1],a)
    deck(start,t[j],end,t[j+1],a,b)
    deck(end,t[j],split,t[j+1],b)
  }
  deck(split,t[0],right,stairs,h[0])
  deck(left,t[3],right,tail,h[3])
  fixture(site,at(split,stairs),renYaw,m=>{
    const n=13,pitch=(t[3]-stairs)/n,w=right-split
    for(let i=0;i<n;i++){
      const y=h[0]+(h[3]-h[0])*(i+.5)/n-base
      m.box(w*.5,y*.5,pitch*(i+.5),w,y,pitch+.001,concrete,STONE)
      m.box(w*.5,y+.004,i*pitch+.038,w-.083,.012,.055,edge)
    }
  },base)
  // The high ground on both sides stops at concrete retaining walls.
  // Planters close the gap where the coarse terrain meets those walls.
  for(const k of [-1,1]){
    const x=k<0?left:right,length=t[3]-door
    fixture(site,at(x,door),renYaw,m=>{
      m.box(k*1.18,1.344,length*.5,2.358,2.687,length,stone,STONE)
      m.box(k*.118,2.819,length*.5,.238,.323,length,concrete,STONE)
      m.box(k*1.154,2.684,length*.5,1.713,.05,length-.16,0x887053)
    },base)
    planting(site,[at(x+k*.341,door+.278),at(x+k*2.029,door+.278),
      at(x+k*2.029,t[3]-.168),at(x+k*.341,t[3]-.168)],4.516,base+2.708)
    site.physics.outdoor.box(...at(x+1.138*k,(door+t[3])*.5),2.284,length,renYaw,base,3.352)
  }
  fixture(site,at(left,t[3]),renYaw,m=>{
    m.box((end-left)/2,1.343,.046,end-left,2.686,.138,stone,STONE)
    m.box((end-left)/2,2.681,.057,end-left,.117,.169,concrete,STONE)
  },base)
  const edgeZ=t[3]+.874
  fixture(site,at((left+end)*.5,edgeZ),renYaw,m=>{
    m.box(0,.03,0,end-left-.094,.069,1.281,0x71604a)
    m.box(0,.048,.636,end-left-.079,.102,.059,concrete,STONE)
  },h[3])
  planting(site,[at(left+.31,edgeZ-.399),at(end-.456,edgeZ-.453),
    at(end-.561,edgeZ+.469),at(left+.889,edgeZ+.474)],6.49,h[3]+.062)
  rails(site)
  fixture(site,at(linkBay.x,door),renYaw,m=>{
    // The Link has a bowed metal eave above a shallow entry landing.
    // Keep the opaque soffit and both fascia strips on the same curve.
    const depth=(x:number)=>1.937-.0385*x*x
    const left=-4.187,w=-left/6
    for(let i=0;i<12;i++){
      const a=left+i*w,b=a+w,u=depth(a),v=depth(b)
      m.quad([a,2.949,u],[b,2.949,v],[b,2.949,0],[a,2.949,0],0x858482,STEEL)
      m.quad([a,2.656,0],[b,2.656,0],[b,2.656,v],[a,2.656,u],0xa5aaad,STEEL)
      m.box((a+b)/2,2.804,(u+v)/2,Math.hypot(w,v-u)+.009,.312,.114,
        i>=4&&i<8?iron:trim,STEEL,Math.atan2(u-v,w))
      m.tube([a,2.951,u],[b,2.951,v],.037,.037,cream,6,STEEL)
    }
    for(const side of [-1,1]){
      m.box(4.163*side,2.801,.633,.089,.318,1.278,trim,STEEL)
      m.box(2.52*side,2.637,.887,1.415,.059,.279,cream,LIGHT)
      m.tube([3.506*side,3.784,.181],[3.506*side,2.956,1.448],.024,.024,trim,7,STEEL)
    }
    m.box(0,2.807,1.952,1.813,.318,.091,iron,STEEL)
  },renBase)
}
