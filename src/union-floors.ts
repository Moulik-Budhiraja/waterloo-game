import {local,inRing,boxRing,bounds,type Pt,type Ring} from './geo.ts'
import {BRICK,CARPET,PANEL,PLASTER,STEEL,STONE,TILE,WOOD,LIGHT} from './mesh.ts'
import {edgeFrame,strips} from './layout.ts'
import {guard,flight} from './stairs.ts'
import type {Room} from './room.ts'
import {upper,third,studentHeights,east,expansionAngle as ea,inEast} from './union-plan.ts'
import {ringDatum,ringFloor,ringSlabs} from './life-gates.ts'
import {lifeHead,lifeAtrium,lifeGallery,lifeLow,lifeRail,lifeRing,lifeThird} from './life-centre-plan.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
const wall=0xd9d7ce,medium=0x93948c
const rectangle=(u:number,v:number,w:number,d:number)=>boxRing(...east(u,v),w,d,ea)
const atrium:Ring=[[-23.963,-8.161],[-21.271,-6.252],[-19.714,-5.495],[-16.86,-4.615],[-11.946,-3.775],[-9.083,-2.864],[-8.096,-1.896],[-10.514,2.223],[-12.571,2.277],[-15.261,2.541],[-19.247,3.296],[-21.678,4.431],[-23.963,6.269]]
const hall=boxRing(-55.531,1.627,19.939,18.569,0)
const rock:Ring=[east(-3.72,-57.7),east(-8.32,-57.7),east(-16.53,-49.872),east(-16.53,-38.65),east(-3.72,-38.65)]
const tall=lifeRing([[-.641,-24.817],[-8.714,-24.817],[-10.533,-6.162],[-.641,-6.162]])
const weights=rectangle(-17.413,-18.717,5.117,4.211)
// The small gym can be opened into the main gym along its short end.
// The public PAC exam plan shows both courts as one continuous floor.
const gym:Ring=[[-38.118,-27.655],[2.792,-27.655],[2.792,17.391],[-38.118,17.391],[-38.118,12.99],[-55.441,12.99],[-55.441,-18.423],[-38.118,-18.423]]
const pool=boxRing(39.316,-4.601,31.493,23.686,0)
const squash=boxRing(-23.941,35.232,25.866,10.297,0)
const entryPortrait=0x858783
// The big stair beside the marketplace goes down. The foyer beside
// PAC and the stair behind Flock Stop give access to the upper walkways.
type Step={from:Pt,to:Pt,w:number,floor:number,edge:number,n:number}
const routes:Step[]=[
  {from:[-25.391,6.295],to:[-25.391,-3.014],w:2.398,floor:0,edge:medium,n:12},
  {from:[-80.932,-4.711],to:[-80.932,-14.614],w:2.277,floor:0,edge:medium,n:12},
  {from:[-70.953,9.288],to:[-70.953,-1.411],w:2.459,floor:1,edge:0x807c74,n:15},
  {from:east(-12.237,.837),to:east(-12.237,11.789),w:2.499,floor:1,edge:0xd5d4cf,n:15},
  {from:east(-15.049,11.789),to:east(-15.049,.837),w:2.535,floor:2,edge:0xebe8e1,n:13},
  {from:east(-17.413,-22.571),to:east(-17.413,-33.498),w:2.451,floor:1,edge:0x45474a,n:15},
  {from:[-45.011,-15.78],to:[-45.011,-25.964],w:2.14,floor:1,edge:0x8e8880,n:15}
]
const arenaRoutes:Step[]=[
  {from:[-8.451,31.996],to:[-8.451,21.066],w:2.423,floor:1,edge:0xebc045,n:15},
  {from:[-45.876,-32.013],to:[-45.876,-20.953],w:2.523,floor:1,edge:0x514f49,n:15},
  {from:[-42.889,-20.953],to:[-42.889,-32.013],w:2.506,floor:2,edge:0x514f49,n:13},
  {from:[-5.548,21.066],to:[-5.548,31.996],w:2.422,floor:2,edge:0xebc045,n:13}
]
const dist=(t:Step)=>Math.hypot(t.from[0]-t.to[0],t.from[1]-t.to[1])
const angle=(t:Step)=>Math.atan2(t.from[1]-t.to[1],t.to[0]-t.from[0])
function stairHole(t:Step){
  return boxRing(...local(...t.from,angle(t),dist(t)/2,0),dist(t),t.w+.146,angle(t))
}
function wells(pac:boolean,level:number){
  if(pac)return level===2?[gym,pool,squash]:level===3?[gym]:[]
  return level===1?[atrium]:level===2?[hall,rock,tall,weights]:level===3?[rock]:[]
}
function roofHoles(pac:boolean,level:number) {
  return [...wells(pac,level),...(pac?arenaRoutes:routes).filter(r=>r.floor+1===level).map(stairHole)]
}
const over=roofHoles(false,1)
export const lowerOpening=(x:number,z:number)=>over.some(r=>inRing(x,z,r))
function balcony(r:Room,id:Ring){
  const m=r.m,formed=id===atrium||id===hall
  if(id===rock){
    for(const {a,b,length,yaw,x,z} of edgeFrame(id)){
      r.wall(a,b,.107)
      m.box(x,-.147,z,length+.044,.305,.128,0xe4e2da,STEEL,yaw)
      m.box(x,.492,z,length+.055,.983,.143,0xc5c7c5,PLASTER,yaw)
      m.box(x,1.022,z,length+.065,.097,.161,ink,STEEL,yaw)
      r.glass.face(x,(r.h+1)/2,z,length,r.h-1,0x8298a5,0,yaw)
      for(let j=-length/2;j<length/2;j+=1.864){
        const [u,v]=local(x,z,yaw,j,0)
        m.box(u,(r.h+1)/2,v,.054,r.h-1,.071,0x5a5957,STEEL,yaw)
      }
    }
    return
  }
  for(const {length,x,z,yaw} of edgeFrame(id)){
    const bottom=id===hall?1.331:id===tall?.78:.29
    m.box(x,-bottom*.5,z,length+.043,bottom,.149,id===hall?0x606260:id===atrium?entryPortrait:0xe2e1de,id===atrium?STONE:PLASTER,yaw)
    if(id===hall)continue
    if(id===squash&&z>30.22){
      r.wall(local(x,z,yaw,-length/2,0),local(x,z,yaw,length/2,0),.12,r.h)
      m.box(x,r.h/2,z,length+.067,r.h+.274,.186,wall,PLASTER,yaw)
      continue
    }
    if(id===pool&&(z<7.21||r.level===3)) {
      r.wall(local(x,z,yaw,-length/2,0),local(x,z,yaw,length/2,0),.116,r.h,true)
      m.box(x,r.h/2,z,length+.051,r.h+.263,.157,0xd5d5d1,PLASTER,yaw)
      continue
    }
    if(formed||id===gym||id===pool||id===squash){
      m.frame(x,0,z,yaw,()=>{
        const n=Math.ceil(length/1.688)
        for(let i=0;i<n;i++)m.box(i*length/n-length/2,.548,0,.049,1.142,.052,ink,STEEL)
        for(const y of [.244,.479,.707,.927,1.084])m.box(0,y,0,length+.014,.026,.03,ink,STEEL)
        m.box(0,1.103,0,length+.06,.09,.144,id===atrium?0xc29f72:0x434446,WOOD)
      })
      r.wall(local(x,z,yaw,-length/2,0),local(x,z,yaw,length/2,0),.055,1.146,true)
    }else guard(r,x,0,z,length,yaw)
  }
}
// All openings use the same rings for the walkable slab, underside and guards.
function floors(r:Room,pac:boolean) {
  const {level,m}=r,steps=pac?arenaRoutes:routes
  const delta=studentHeights[level]
  r.h=studentHeights[level+1]-delta-.258
  const outer=r.outer
  if(pac&&level===3)r.outer=[...outer.slice(0,9),[20.763,10.913],[20.763,-20.062],...outer.slice(11)]
  if(!pac){
    if(level===0)r.outer=[...outer.slice(36),...outer.slice(0,18),[-30.984,27.371],[-27.687,15.754],[-23.457,10.414],[-13.174,6.772],[-3.389,7.242],[3.735,1.007],[4.291,-11.174],outer[35]]
    if(level===2)r.outer=lifeGallery(outer)
    if(level===3)r.outer=lifeThird(outer)
  }
  r.bounds=bounds(r.outer)
  r.holes=wells(pac,level)
  r.floorVoids=roofHoles(pac,level)
  const wellsAbove=wells(pac,level+1)
  const roof=roofHoles(pac,level+1)
  if(pac&&level===2)roof.push(pool)
  const mat=(level===2&&!pac)||level===3?CARPET:TILE
  const cut=!pac&&level<2?ringSlabs(outer):undefined
  const ground=cut&&level===1?cut.hall:r.outer
  m.slab(ground,0,level===0?0x777873:level===3?0x75726d:level===2?(pac?0x999a99:0x8c8982):pac?0xd1d0c9:0x8f8b82,mat,r.floorVoids)
  const openHall=!pac&&level===2
  const canopy=!pac&&level===1
  const lid=canopy?lifeGallery(outer):cut?[...cut.hall.slice(36),...r.outer.slice(outer.length-36)]:r.outer
  if(cut&&level===1){
    m.slab(cut.shop,ringDatum,0x989586,TILE)
    r.decks.push(ringFloor)
  }
  if(cut&&level===0)m.slab(cut.underside,r.h+ringDatum,0xd1cfc4,PANEL,[],true)
  m.slab(lid,r.h,level===0?0xb8b6af:0xe2e2de,PANEL,openHall?[...roof,hall]:roof,true)
  if(canopy){
    m.slab(lifeLow,lifeHead,0xe2e2de,PANEL,[],true)
    m.slab(lifeAtrium,third-.258,0xe2e2de,PANEL,[],true)
  }
  if(openHall){
    const rail=lifeRing(lifeRail)
    for(let i=0;i<rail.length-1;i++){
      const [u,v]=rail[i],[x,z]=rail[i+1]
      const w=Math.hypot(x-u,z-v),a=Math.atan2(v-z,x-u)
      guard(r,(x+u)/2,0,(z+v)/2,w,a)
      m.box((x+u)/2,-.312,(z+v)/2,w+.084,.644,.224,0xe9e8e2,PLASTER,a)
    }
    // Stop at the last infill jamb. The following bay contains the
    // MC portal, divided around its entrance by the outer wall pass.
    for(const e of edgeFrame(r.outer).slice(18+rail.length,21+rail.length))r.wall(e.a,e.b)
  }
  for(const ring of r.holes)balcony(r,ring)
  const active=steps.filter(o=>o.floor===level||o.floor+1===level)
  for(const step of active){
    const {from,to,w,floor,edge,n}=step
    const up=level===floor
    const rise=studentHeights[floor+1]-studentHeights[floor]
    flight(r,{from,to,width:w,lower:floor,y:up?0:-rise,rise,edge,steps:n,brushed:true,draw:up})
    const a=angle(step)+half
    const [gx,gz]=up?to:from
    guard(r,gx,0,gz,w+.135,a,0,.124,true)
    if(!up){
      for(const side of [-1,1]){
        const [x,z]=local(...from,angle(step),dist(step)/2,side*(w/2+.087))
        guard(r,x,0,z,dist(step),angle(step))
        m.box(x,-.127,z,dist(step),.285,.154,0xb6b5ae,PLASTER,angle(step))
      }
    }
  }
  const holes=steps.filter(t=>t.floor===level).map(stairHole)
  r.headroom=(x,z)=>{
    if(cut&&level===0&&inRing(x,z,cut.underside))return r.h+ringDatum
    if(canopy&&inRing(x,z,hall))return 13.144
    if(canopy&&inRing(x,z,lifeLow))return lifeHead
    if(canopy&&!inRing(x,z,lid)&&!inRing(x,z,lifeLow))return third-.26
    if(wellsAbove.some(p=>inRing(x,z,p))||holes.some(p=>inRing(x,z,p)))return pac?13.5:r.h+4.391
    return r.h
  }
  // The Bike Centre door is the sole outlet from the lower atrium.
  // The expansion stops at the upper roof of the older hall.
  if(!pac&&(level===0||level===3)){
    if(level===3){
      for(const {a,b} of edgeFrame(r.outer))r.wall(a,b)
      return
    }
    const exposed=edgeFrame(r.outer)
    for(const e of exposed){
      const {a,yaw}=e,door=r.entranceEdge(e)?.door
      for(const [u,v] of strips({...e,door})){
        const [x,z]=local(...a,yaw,(u+v)/2,0),w=v-u
        m.box(x,r.h*.5,z,w+.05,r.h,.132,wall,PLASTER,yaw)
        m.box(x,.088,z,w+.054,.172,.178,0x404243,STEEL,yaw)
        r.wall(local(...a,yaw,u,0),local(...a,yaw,v,0))
      }
      if(!door)continue
      const [x,z]=local(...a,yaw,door.t,0)
      m.frame(x,0,z,yaw,()=>{
        m.box(0,(r.h+2.786)/2,0,door.w,r.h-2.786,.146,wall,PLASTER)
        r.label('EXIT',0,2.972,-.096,1.219,.309,pi,0x287257,ivory)
        m.horizontal(0,.027,-.991,2.292,1.967,0x434541,CARPET)
      })
    }
  }
  if(pac&&level===3)m.box(20.751,r.h*.5,-4.581,.175,r.h+.316,31.073,0xd6d1c6,BRICK)
  if(level===0)return
  for(const [idx,e] of edgeFrame(outer).entries()){
    if(!pac&&level===2&&idx>=19&&idx<=20)continue
    if(pac&&level===3&&idx>=8&&idx<=10){
      r.wall(r.outer[idx],r.outer[idx+1])
      continue
    }
    const orig=r.l.edges[idx],use=r.entranceEdge(e)?.door
    const common=level!==3?orig.common:undefined
    if(!r.ground)for(const [u,v] of strips({...e,door:use,common}))r.wall(local(...e.a,e.yaw,u,0),local(...e.a,e.yaw,v,0),.084)
    if(!use)continue
    const [x,z]=local(...e.a,e.yaw,use.t,0)
    m.frame(x,use.rise||0,z,e.yaw,()=>{
      if(!pac&&idx===61&&r.level===1)return
      m.box(0,2.927,-.187,1.113,.332,.167,0x265045)
      r.label(orig.link?.level===level?orig.link.label+'   ↑':'EXIT',0,2.923,-.275,1.017,.302,pi,0x21684e,ivory)
      m.horizontal(0,.027,-.89,use.w+.137,1.772,0x333b40,CARPET)
    })
  }
}
export function commonFloors(r:Room,pac=false){
  floors(r,pac)
  const {m,level}=r
  if(!pac){
    if(level<=2)r.elevator(-33.213,-14.419,0,false,[0,1,2],'Marketplace')
    if(level<=1)r.elevator(-36.081,19.435,pi,false,[0,1],'Service')
    if(level>=1)r.elevator(...east(-17.622,-3.635),ea,false,[1,2,3],'Expansion')
  }else r.elevator(7.841,20.842,-half,false,[1,2,3],'PAC')
  const pitch=level===0?3.28:3.877
  for(let z=r.bounds[1]+1.865;z<r.bounds[3];z+=pitch)for(let x=r.bounds[0]+1.89;x<r.bounds[2];x+=4.081){
    if(!r.inside(x,z,1.047)||r.headroom(x,z)>r.h+.1)continue
    if(!pac&&level>0&&(x>-27||x< -32&&x> -69&&z>-8.23&&z<11.873))continue
    if(pac&&x>-39.229&&x<3.208&&z>-28.997&&z<18.059)continue
    m.box(x,Math.min(4.051,r.h-.076,r.headroom(x,z)-.111),z,1.237,.094,.479,0xfff9e8,LIGHT)
  }
}
