import {local,type Pt,type Ring} from './geo.ts'
import {CARPET,STEEL,PLASTER,PAINT,BOARD} from './mesh.ts'
import {ink,pi,half,silver} from './furniture.ts'
import {presentation} from './lecture.ts'
import type {Room} from './room.ts'

// Rectify the two overhead scans to the corners of the CAD rooms. The
// coordinates are metres. Each row records centre, angle, count and
// equivalent radius of the pale laminate from the segmented image.
export const groups1241=[
  [28.315,-21.766,1.659,5,.811],[31.435,-22.626,-1.864,5,.839],[34.438,-21.73,1.74,5,.818],
  [29.263,-19.156,.851,5,.801],[27.619,-17.565,2.391,6,.688],[30.345,-17.127,-.33,5,.714],
  [34.024,-18.45,.614,5,.815],[35.678,-16.508,-.891,6,.754]
]
export const groups1229=[
  [2.346,-19.603,1.396,6,.953],[2.342,-16.435,-1.796,6,.955],[10.725,-15.856,2.024,6,.952],
  [7.151,-20.207,.723,18,2.162]
]
type Monitor=[number,number,number]
const monitors1229:Monitor[]=[[.217,-17.966,half],[.217,-21.92,half],[4.48,-24.464,0],[8.477,-24.464,0],[12.548,-19.131,-half],[8.062,-14.072,pi]]
const monitors1241:Monitor[]=[[25.535,-17.859,half],[27.897,-24.42,0],[33.151,-24.42,0],[37.146,-18.167,-half]]
const enamel=0xe4e2e1
const rim=0x4c4b4e

function clustered(r:Room,name:string,x:number,z:number,a:number,n:number,radius:number){
  const {m}=r,large=n===18
  const edge=(t:number)=>radius*(1-(large?.137:.105)*Math.cos(t*3))
  const at=(t:number,d:number):Pt=>local(x,z,a+t,0,d)
  const draw=(ring:Ring)=>{
    m.slab(ring,.759,enamel,PLASTER)
    m.slab(ring,.718,rim,STEEL,[],true)
    for(let i=0;i<ring.length;i++){
      const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length]
      m.quad([a,.718,b],[c,.718,d],[c,.759,d],[a,.759,b],rim,STEEL)
    }
  }
  const steps=large?9:3
  for(let j=0;j<steps;j++){
    const mid=(j-(large?1:0))*2*pi/steps,da=pi/steps-.008
    const from=mid-da,to=mid+da
    const poly=Array.from({length:9},(_,k)=>{
      const t=from+k*da/4
      return at(t,edge(t))
    })
    const central=large?.985:.009
    draw([...poly,at(to,central),at(from,central)])
    if(large)draw([at(to,central-.012),at(mid,.057),at(from,central-.012)])
    for(let k=0;k<8;k+=2){
      const [x1,z1]=poly[k],[x2,z2]=poly[k+2]
      r.block((x1+x2)/2,(z1+z2)/2,Math.hypot(x1-x2,z1-z2)+.02,.044,Math.atan2(z1-z2,x2-x1),.738)
    }
    for(const t of [from+.19*da,to-.19*da]){
      const [u,v]=at(t,edge(t)-.153)
      m.post(u,.066,v,.656,.024,silver,7)
      m.box(u,.062,v,.071,.088,.087,ink,STEEL,a+t)
    }
  }
  r.block(x,z,radius*1.151,radius*1.151,a,.736)
  for(let i=0;i<n;i++){
    const t=(i+.5)*2*pi/n-pi/3
    r.prop('chair-blue',...at(t,edge(t)+.317),a+t+pi,0,1,name)
  }
}

function perimeter(r:Room,left:boolean){
  const m=r.m,name=left?'PAS 1229':'PAS 1241',list=left?monitors1229:monitors1241
  const x=left?6.321:31.362,z=-19.323,w=left?12.527:12.017
  r.zone(name,x,z,w,10.766)
  r.carpet(x,z,w,10.758,left?0xc6c3b7:0xb5b1a8,0,CARPET)
  const [ctrlX,ctrlZ]=left?[5.627,-16.779]:[31.344,-19.043]
  const ctrl:Pt=[ctrlX,ctrlZ]
  r.block(...ctrl,1.043,.542,0)
  m.frame(ctrlX,0,ctrlZ,0,()=>{
    m.box(0,.497,0,1.018,.918,.484,0x83868a,STEEL)
    m.box(0,.966,0,1.066,.048,.529,0xd7d7d2,PLASTER)
    m.box(0,.533,-.256,.924,.644,.014,0xb1afb0,PAINT)
    m.box(.318,1.065,-.022,.173,.148,.293,0x252729,STEEL)
    m.box(.303,1.129,.029,.128,.056,.156,0x538294,STEEL)
    for(const dx of [-.381,.381])m.box(dx,.046,0,.082,.092,.339,0x292834)
  })
  r.prop('display',...local(...ctrl,0,-.192,.037),0,.991,.852)
  for(const [u,v,a] of list){
    m.frame(u,1.747,v,a,()=>{
      m.box(0,0,0,1.741,1.006,.102,0x202329,STEEL)
      m.box(0,0,.055,1.662,.941,.023,0x2d2f33,BOARD)
      m.box(0,-.493,.066,.135,.016,.018,silver,STEEL)
      m.box(.742,-.491,.07,.023,.016,.019,0xd36145)
    })
  }
  const first=r.screens.length
  presentation(r,...list[0],1.711,1.747,.986,ctrl,0,undefined,list.slice(1))
  for(const panel of r.screens.slice(first))panel.owner=name
  for(const [u,v,d,a] of (left?
    [[.171,-19.936,1.818,half],[6.479,-24.536,1.978,0],[12.569,-21.346,2.481,-half],[10.267,-14.024,2.336,pi],[3.21,-14.082,5.722,pi]]:
    [[37.204,-21.895,4.742,-half],[30.518,-24.489,3.233,0],[35.608,-24.512,2.872,0],[25.471,-21.596,4.587,half],[29.96,-14.113,8.593,pi]])){
    m.frame(u,1.67,v,a,()=>{
      m.box(0,0,0,d,1.204,.064,silver,STEEL)
      m.box(0,0,.036,d-.059,1.147,.024,0xf2f0ef,PAINT)
      m.box(0,-.614,.071,d,.04,.099,0xa1a3a6,STEEL)
      for(let j=0;j<3;j++)m.box(d*.31-j*.196,-.579,.092,.126,.029,.027,[ink,0xb32127,0x184d7b][j])
    })
  }
  // Blue tile courses are continuous above the monitors. The broken
  // strips and full row have different patterns between the two labs.
  for(const [u,v,a,d] of [[x,-24.493,0,w-.092],[x,-14.045,pi,w-.081],[x+w/2-.176,z,-half,10.251],[x-w/2+.176,z,half,10.278]]){
    m.frame(u,2.888,v,a,()=>{
      const count=Math.round(d/.286)
      for(let j=0;j<count;j++)for(let k=0;k<3;k++){
        const dark=left?(j+k*3)%7<2:k<2
        m.box((j+.5-count/2)*d/count,k*.081,0,d/count-.006,.076,.042,dark?(left?0x1e3477:0x747b8a):0xd5d3ce,PAINT)
      }
    })
  }
}

export function pasFlex(r:Room){
  for(const left of [true,false])perimeter(r,left)
  for(const [x,z,a,n,d] of groups1241)clustered(r,'PAS 1241',x,z,a,n,d)
  for(const [x,z,a,n,d] of groups1229)clustered(r,'PAS 1229',x,z,a,n,d)
  for(let i=0;i<4;i++)r.prop('chair-blue',12.18,-20.093+.617*i,-half,0,1,'PAS 1229')
  for(let i=0;i<2;i++)r.prop('chair-blue',2.812+i*.611,-23.895,0,0,1,'PAS 1229')
}
