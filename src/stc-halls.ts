import {half,ink,ivory,pi,silver} from './furniture.ts'
import {clamp,inRing,local,type Pt,type Ring} from './geo.ts'
import {CARPET,LIGHT,PAINT,PANEL,PLASTER,STEEL,WOOD} from './mesh.ts'
import {presentation} from './lecture.ts'
import {raked,type Bank} from './raked.ts'
import type {Room} from './room.ts'

type Seat=[number,number,number]
const gray=0x454548,trim=0xdbaf77,metal=0x6b7074
const a=-34*Math.PI/180
const lower:[id:string,yaw:number,u:number,front:number][]=[
  ['0010',a,-96.649,216.103],['0020',a,-80.853,216.103],['0040',a,-65.06,216.103],
  ['0050',half,-146.027,-160.896],['0060',half,-128.636,-160.896]
]
const first=-186.616,origin=130.917,rise=5.244,end=-167.197
const topAt=(x:number)=>rise*clamp((x-first-.183)/(end-first-.183),0,1)
const ceiling=(x:number)=>clamp(topAt(x)-.392,2.286,4.957)
export const upperVoid:Ring=[[-193.052,125.885],[-193.052,135.95],[-184.215,141.989],[-166.988,141.989],[-166.988,119.878],[-184.215,119.878]]
export const mainTheatre=(x:number,z:number)=>inRing(x,z,upperVoid)
const settings={table:true,chair:'swivel',floor:gray,floorKind:CARPET,trim,front:0}

function drawing(r:Room,id:string){
  const key=id==='1012'?'STC-2':'STC--1'
  const points=r.plan.data.assembly?.[key]?.[8]?.[id]
  if(!points?.length)throw Error('Missing chair coordinates for STC '+id)
  return points.map(([u,v,t]):Seat=>{
    const yaw=t*.001
    return [...local(u*.001,v*.001,yaw,0,.174),yaw]
  })
}

function screens(r:Room,p:Point,yaw:number,name:string,large=false){
  const {m}=r
  const depth=large?-192.644:yaw===half?-165.866:211.384
  const span=large?4.284:4.594,h=span*.519,y=large?4.344:3.29
  const spacing=large?2.393:2.502
  const control=p(large?3.827:3.669,depth+2.44)
  presentation(r,...p(-spacing,depth),yaw,span,y,h,control,0,p(spacing,depth))
  r.screens.slice(-2).forEach(s=>s.owner=name)
  r.wall(p(-4.859,depth-.052),p(4.859,depth-.052),.105,large?8.944:5.76)
  const [x,z]=p(0,depth)
  m.frame(x,0,z,yaw,()=>{
    for(const sign of [-1,1]){
      const u=sign*spacing
      m.box(u,y,0,span+.112,h+.159,.132,0x202025,PAINT)
      m.face(u,y,.071,span,h,0xe7e8e8,LIGHT)
      m.box(u,y+h*.5+.121,.031,span+.279,.119,.251,ivory,STEEL)
      m.box(u,1.233,-.037,span+.144,1.664,.123,0xeae7e0,PANEL)
      m.box(u,.423,.029,span+.165,.045,.221,silver,STEEL)
      m.box(u,y+h*.5+.512,.046,.657,.291,.314,ink,STEEL)
      for(let i=0;i<4;i++)m.box(u-1.617+.124*i,.466,.073,.096,.023,.021,[0x264280,0x343337,0x7c393d,0x39786c][i])
    }
  })
  m.frame(...[control[0],0,control[1],yaw] as const,()=>{
    m.box(0,.483,0,1.029,.957,.651,metal,STEEL)
    m.box(0,.998,0,1.153,.073,.731,trim,WOOD)
    m.box(.041,1.158,.021,.341,.252,.043,ink)
    m.face(.041,1.161,-.005,.302,.202,0x96cdec,LIGHT,pi)
    m.tube([-.39,1.044,0],[-.375,1.461,-.162],.012,.014,ink)
  })
  r.block(...control,1.047,.656,yaw,1.056)
  r.patron('stand',...p(-2.103,depth+1.937),yaw)
}

type Point=(u:number,v:number)=>Pt
function basement(r:Room){
  const {m}=r
  for(const [id,yaw,centre,front] of lower){
    const p:Point=(x,z)=>local(0,0,yaw,centre+x,z)
    const name='STC '+id,seats=drawing(r,id)
    const start=front+.258,rear=start+9.568
    const banks:Bank[]=[]
    for(const sign of [-1,0,1]){
      const fixed:Seat[][]=Array.from({length:8},()=>[])
      for(const q of seats){
        const [x,z]=local(0,0,-yaw,q[0],q[1])
        if((Math.abs(x-centre)<4.647?0:Math.sign(x-centre))!==sign)continue
        const n=clamp(Math.round((z+.162-front+Math.max(0,Math.abs(x-centre)-5.99)*.346)/1.326),0,7)
        fixed[n].push(q)
      }
      const contours=Array.from({length:9},(_,j)=>{
        const v=front-.949+(j?1.497+(j-1)*1.312:0)
        const left=sign<0?-7.513:sign>0?5.821:-4.354
        const right=sign<0?-5.821:sign>0?7.513:4.354
        return [p(left,v-(sign<0?.611:0)),p(right,v-(sign>0?.611:0))]
      })
      banks.push({...settings,fixed,contours})
    }
    const aisles=[-5.086,5.086].map(u=>({from:p(u,start),to:p(u,rear),width:1.43,steps:14}))
    raked(r,{lower:-1,upper:-1,name,capacity:seats.length,base:r.y+.016,rise:2.086,banks,aisles})
    r.zone(name,...p(0,front+2.518),15.471,15.789,yaw)
    // At the top a narrow level return links the two stair aisles.
    r.decks.push((x,z)=>{
      const [u,v]=local(0,0,-yaw,x,z)
      if(Math.abs(u-centre)>7.655||v<start||v>rear+1.387)return
      return .016+2.086*clamp((v-start)/9.568,0,1)
    })
    const [x,z]=p(0,front+2.931)
    m.frame(x,0,z,yaw,()=>{
      m.box(0,2.017,7.353,15.215,.17,1.527,gray,CARPET)
      m.box(0,1.079,8.046,15.197,2.105,.119,gray,CARPET)
      for(const s of [-1,1]){
        const edge=s*7.563
        for(let j=0;j<7;j++){
          const k=j*1.907-5.973
          m.box(edge,3.359,k,.109,5.873,1.864,j%3===1?0x7ba6b5:j%3===0?0x466175:0x384756,PAINT)
          m.box(edge*.988,5.851,k,.048,.29,1.463,0xe9eff2,LIGHT)
        }
      }
      for(let i=0;i<6;i++)for(let j=0;j<4;j++){
        const u=(j-1.5)*3.13,v=(i-2.5)*2.682
        m.box(u,6.057,v,.709,.061,1.309,ivory,STEEL)
        m.box(u,6.018,v,.62,.021,1.22,0xfff1de,LIGHT)
      }
    })
    screens(r,p,yaw,name)
  }
}

function largeHall(r:Room){
  const {m,level:n}=r,name='STC 1012',p:Point=(x,z)=>[z,origin-x]
  const points=drawing(r,'1012'),base=r.y-(n===2?rise:0)
  const banks:Bank[]=[]
  for(const s of [-1,1]){
    const fixed:Seat[][]=Array.from({length:16},()=>[])
    for(const q of points){
      if(Math.sign(q[1]-origin)!==s)continue
      const angled=Math.abs(q[2]+half)>.16
      const x=q[0]+.174
      const j=angled?Math.round((x+.456*Math.abs(q[1]-origin)+182.188)/1.38)+1:
        Math.round((x+.242+186.616)/1.247)
      fixed[clamp(j,0,15)].push(q)
    }
    const contours=Array.from({length:17},(_,j)=>{
      const x=first-.922+(j?1.498+(j-1)*1.247:0)
      const outer=clamp(5.194+(x+192.789)*.674,5.31,10.785)
      const z=origin+s*.605,Z=origin+s*outer
      const line:Ring=[[x,z],[x,Z]]
      if(j>0&&j<9){
        const inner=clamp(5.69+.37*j,5.64,8.383)
        const end=clamp((outer+inner*.309)/1.309,inner+.043,10.69)
        line.splice(1,1,[x,origin+s*inner],[x-.456*(end-inner),origin+s*end])
      }
      return s<0?line:line.reverse()
    })
    banks.push({...settings,fixed,contours})
  }
  const aisles=[{from:p(0,first+.183),to:p(0,end),width:1.211,steps:30}]
  const rear=(x:number)=>x> -177.263
  raked(r,{lower:1,base,rise,banks,aisles,name,capacity:points.length,
    underpass:([x])=>base+(rear(x)?ceiling(x)-.023:0)})
  r.zone(name,-182.23,origin,22.049,19.973)
  if(n===2)return
  // The same x,z coordinates can be on the ground-floor corridor under
  // the seating or on the aisle that climbs to the level-two doors.
  r.stairs.push({bottom:r.world(-177.264,origin),top:r.world(-166.66,origin),width:1.299,y:r.y,rise:0,landing:0,level:1,lower:1})
  r.decks.push((x,z)=>mainTheatre(x,z)&&!rear(x)?topAt(x):undefined)
  const clear=r.headroom
  r.headroom=(x,z,feet=0)=>mainTheatre(x,z)?rear(x)&&feet<1.879?ceiling(x):9.412:clear(x,z,feet)
  for(const [x,u] of [[-177.231,-172.481],[-172.481,-167],[-167,-166.958]]){
    m.quad([x,ceiling(x),119.901],[u,ceiling(u),119.901],[u,ceiling(u),141.957],[x,ceiling(x),141.957],0xe5ded1,PANEL)
  }
  r.wall([-177.184,120.003],[-177.184,141.84],.061,2.397)
  m.box(-177.181,1.177,origin,.141,2.349,21.922,0xd4cabe,PLASTER)
  m.box(-192.824,4.696,origin,.131,9.483,10.04,0xe1ded4,PANEL)
  for(let j=0;j<8;j++){
    const x=-191.108+3.242*j
    for(let i=-2;i<=2;i++){
      if(j<2&&Math.abs(i)>1)continue
      const z=origin+i*3.579
      m.box(x,9.316,z,1.283,.059,.74,0x999894,STEEL)
      m.box(x,9.279,z,1.198,.017,.638,0xfff1e1,LIGHT)
    }
    if(j===2||j===5)for(const s of [-1,1]){
      m.box(x,9.136,origin+3.703*s,.075,.509,.094,metal,STEEL)
      m.box(x,8.811,origin+3.703*s,.853,.313,.565,ink,STEEL)
    }
  }
  screens(r,p,half,name,true)
}

export function stcHalls(r:Room){
  if(r.level===-1)basement(r)
  if(r.level===1||r.level===2)largeHall(r)
}
