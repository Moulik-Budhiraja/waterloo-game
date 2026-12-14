import {inRing,local,segments,clamp,type Pt,type Ring} from './geo.ts'
import {CARPET,TILE,STEEL,PAINT,LIGHT,WOOD,PLASTER,WHITEBOARD,PANEL,type V} from './mesh.ts'
import {m3Stage,hallCut,centre,m3Banks,nose,riser,type Bank} from './m3-banks.ts'
import {half,pi,ink,silver} from './furniture.ts'
import {presentation} from './lecture.ts'
import {clock} from './eng-physics-study.ts'
import type {Room} from './room.ts'

const topic='M3 1006'
const trim=0x625857,cream=0xeadfc8,metal=0x242329
const rows=Array.from({length:10},(_,i)=>nose(i))
const egress=[-1,1].map(side=>[
  [22.005,centre+side*11.284],[22.995,centre+side*11.284],
  [22.995,centre+side*15.615],[22.005,centre+side*15.615]
] as Ring)
export const theatreFloors=[hallCut,...egress]
function lineAt(v:number,ring:Ring){
  for(let i=1;i<ring.length;i++){
    const [a,b]=ring[i-1],[c,d]=ring[i]
    if(v<=d&&d>b)return a+(c-a)*clamp((v-b)/(d-b),0,1)
  }
  return ring.at(-1)![0]
}
export function auditoriumHeight(x:number,z:number){
  const v=Math.abs(z-centre)
  if(x>21.955&&x<23.094&&v>11.21&&v<15.68)
    return m3Stage*(1-clamp((v-12.853)/2.65,0,1))
  if(!inRing(x,z,hallCut))return
  let y=0
  for(const edge of rows)y-=riser*clamp((x-lineAt(z,edge))/.28+.5,0,1)
  return y
}
function risers(r:Room){
  const {m}=r
  r.decks.push(auditoriumHeight)
  for(let i=0;i<=rows.length;i++){
    const y=-i*riser,last=i===rows.length
    const west:Ring=i===0?[hallCut[0],hallCut[1]]:rows[i-1]
    const east:Ring=last?[...hallCut.slice(4,8)]:rows[i].slice().reverse()
    const corners=i===6
    const p=[...west,...(corners?hallCut.slice(2,4):[]),...east,...(corners?hallCut.slice(8,10):[])]
    m.slab(p,y,0xa99b84,CARPET)
    if(last)break
    for(const [a,b,w,angle] of segments(east)){
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
      m.box(x,y-.5*riser,z,w+.018,riser+.006,.036,0x776a5d,TILE,angle)
      m.box(x,y-.004,z,w+.021,.018,.067,0xd4c9b0,STEEL,angle)
    }
    for(const [j,a] of west.entries()){
      if(j&&j!==west.length-1)continue
      const south=j>0
      const b=south?east[0]:east.at(-1)!
      // Extend the dado below the zero of the main corridor. At the
      // cross-aisle its outer edge follows two corners in the side wall.
      const band=[a,...(corners?(south?hallCut.slice(2,4):hallCut.slice(8,10).reverse()):[]),b]
      for(const [A,B,w,angle] of segments(band)){
        const u=(A[0]+B[0])/2,v=(A[1]+B[1])/2
        m.box(u,y+.06,v,w+.036,.119,.091,trim,PAINT,angle)
        if(y<0)m.box(u,y/2,v,w+.036,-y+.028,.077,i<6?0x625f67:cream,PLASTER,angle)
      }
    }
  }
  for(const sign of [-1,1]){
    const point=(u:number,v:number,y:number):V=>[u,y,centre+sign*v]
    m.horizontal(22.51,m3Stage,centre+sign*12.027,1.013,1.677,0xb3a592,TILE)
    for(let j=0;j<11;j++){
      const y=m3Stage*(1-(j+1)/11)
      const z=centre+sign*(12.853+(j+.5)*2.65/11)
      m.box(22.51,y-.111,z,1.019,.222,2.65/11+.004,0xad9e86,TILE)
      m.box(22.51,y+.005,z-sign*.088,1.015,.013,.038,trim,STEEL)
    }
    m.horizontal(22.51,0,centre+sign*15.59,1.019,.192,0xb8aa92,TILE)
    m.tube(point(22.12,12.572,m3Stage+.91),point(22.12,15.471,.91),.036,.036,silver,9,STEEL)
  }
}

function bank(r:Room,b:Bank){
  const {i,n,side,x,z,y,a,w}=b,pitch=w/n,m=r.m
  const chair=(u:number)=>local(x,z,a,u,-.474)
  r.barriers.box(...r.world(...local(x,z,a,0,-.216)),w,.831,a+r.yaw,r.y+y-.139,1.128,false,r.l)
  const [u,v]=r.world(...local(x,z,a,-w/2,-.216)),[U,V]=r.world(...local(x,z,a,w/2,-.216))
  r.marks.push([u,v,U,V,y+.788])
  m.frame(x,y,z,a,()=>{
    m.box(0,.747,0,w,.042,.528,0xd9d7d0,PAINT)
    m.box(0,.724,0,w+.008,.025,.538,metal,STEEL)
    m.box(0,.545,.165,w-.06,.342,.041,0xa5a19f,STEEL)
    for(let j=0;j<=n;j+=2){
      const t=(w-.18)*(j/n-.5)
      m.box(t,.359,.073,.058,.718,.106,metal,STEEL)
      m.box(t,.027,-.034,.147,.054,.376,metal,STEEL)
      if(j<n-1){
        const q=(j+1-n/2)*pitch
        m.box(q,.774,-.059,.258,.015,.147,0x2d2c2c,STEEL)
        for(const k of [-1,1])m.box(q+k*.068,.785,-.059,.073,.009,.087,0x606065,STEEL)
      }
    }
  })
  const aisle=side?chair(side*w/2):undefined
  r.row(()=>{
    for(let k=0;k<n;k++){
      const p=chair((k+.5-n/2)*pitch)
      r.prop('m3-chair',...p,a,y,1,topic)
      if(r.rnd()<(i===0?.142:.09))r.patron('study',...p,a,y)
      else r.seat(...p,a,y)
    }
  },aisle)
}
function podium(r:Room){
  const {m}=r,screen=22.652
  const walls=cream,base=m3Stage,h=r.h-base
  m.frame(screen,base,centre,-half,()=>{
    m.box(0,h*.5,-.169,21.779,h+.015,.183,walls,PLASTER)
    m.box(0,.084,-.06,21.773,.168,.144,trim,PAINT)
    m.box(0,h-.497,.381,21.458,1.031,1.348,0xe6ddcf,PANEL)
    m.box(0,h-1.252,.788,18.402,.061,.189,0xfef7d7,LIGHT)
    m.box(0,1.651,-.041,18.155,1.71,.192,0xaaa392,STEEL)
    m.box(0,1.649,.068,18.035,1.584,.065,0xf4f1e7,WHITEBOARD)
    m.box(0,.857,.148,18.11,.063,.16,0xc4baa2,STEEL)
    for(const u of [-9.47,9.47]){
      m.box(u,3.631,.091,.324,.555,.313,ink)
      m.post(u,3.31,.061,.357,.026,ink)
    }
    m.box(1.172,.45,3.464,2.709,.9,.876,0x777373,STEEL)
    m.box(1.172,.956,3.464,2.772,.092,.934,0x44393a,WOOD)
    m.box(-.698,.523,3.471,1.006,1.046,.906,0xc0bcb0,PAINT)
    m.box(-.698,1.146,3.58,1.127,.2,.886,0xb19172,WOOD)
    m.box(1.642,1.292,3.627,.702,.451,.08,metal)
    m.box(1.642,1.106,3.627,.049,.225,.054,metal)
    for(const u of [.158,.521]){
      m.tube([u,1.015,3.452],[u,1.427,3.49],.037,.025,0x204f47,7)
      m.tube([u,1.427,3.49],[u,1.512,3.716],.024,.021,0x204f47,7)
    }
    m.box(1.271,.736,4.727,2.315,.064,.768,0xb7ada0,PAINT)
    for(const k of [1,-1])for(const j of [1,-1])m.box(1.271+k*1.077,.356,4.727+j*.327,.056,.712,.057,metal)
  })
  r.barriers.box(...r.world(19.19,1.011),.915,3.976,r.yaw,r.y+base-.154,1.28,false,r.l)
  r.barriers.box(...r.world(17.924,1.29),.776,2.352,r.yaw,r.y+base-.149,1.068,false,r.l)
  clock(r,22.409,base+4.013,-4.675,-half)
  presentation(r,screen-.076,centre-4.467,-half,4.594,base+3.852,2.424,[20.008,1.354],base,[screen-.076,centre+4.467])
  for(const screen of r.screens.slice(-2))screen.owner=topic
  m.box(-1.496,r.h/2,-8.704,.098,r.h,12.69,0x66616b,PLASTER)
  m.box(-1.496,r.h/2,8.758,.098,r.h,12.69,0x66616b,PLASTER)
  for(const z of [-1.037,1.078]){
    m.box(-1.42,2.356,z,.185,.248,.495,0x2a332e)
    r.label('EXIT',-1.321,2.356,z,.403,.179,half,0xa33328,0xffece1)
  }
}
export function m3Lecture(r:Room){
  const m=r.m
  r.zone(topic,10.4,centre,23.921,32.953)
  risers(r)
  for(const b of m3Banks)bank(r,b)
  podium(r)
  for(let i=0;i<6;i++)for(let j=-3;j<=3;j++){
    const x=1.25+i*3.642,z=centre+j*4.035
    if(i>=4&&Math.abs(j)===3)continue
    m.box(x,r.h-.059,z,2.444,.08,.206,0x888585,STEEL)
    m.box(x,r.h-.104,z,2.349,.024,.139,0xfffaf0,LIGHT)
  }
  for(const x of [4.885,12.171])for(const z of [-5.995,6.048]){
    m.post(x,r.h-.339,z,.384,.031,metal,7)
    m.box(x,r.h-.411,z,.498,.183,.461,0x817e79,STEEL)
    m.box(x+.043,r.h-.401,z+.245,.243,.06,.035,metal)
  }
}
