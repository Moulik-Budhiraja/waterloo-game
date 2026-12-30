import {local,inRing,boxRing,bounds,type Pt,type Ring} from './geo.ts'
import {BRICK,CARPET,PANEL,PLASTER,STEEL,STONE,TILE,WOOD,LIGHT} from './mesh.ts'
import {edgeFrame,strips} from './layout.ts'
import {guard,flight} from './stairs.ts'
import type {Room} from './room.ts'
import {upper,third,studentHeights,athleticHeights,east,expansionAngle as ea,inEast} from './union-plan.ts'
import {pacStairCut,pacLobbyStair} from './life-stair.ts'
import {athletics} from './life-desk.ts'
import {lifeFoyer} from './life-foyer.ts'
import {lifePlate,onLanding} from './life-plates.ts'
import {lifeDeck,pacLanding,midLanding} from './life-rises.ts'
import {ringDatum,ringFloor,ringSlabs} from './life-gates.ts'
import {hallCut as hall,hallCover,galleryFirst,westStrip,officeBlend,lifeHead,lifeAtrium,lifeGallery,lifeLow,lifeRail,lifeRing,lifeThird,lifeLoft,lifeTower,loftClear} from './life-centre-plan.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
const wall=0xd9d7ce,medium=0x93948c
const rectangle=(u:number,v:number,w:number,d:number)=>boxRing(...east(u,v),w,d,ea)
import {foodWell as atrium} from './life-dining.ts'
const rock:Ring=[east(-3.72,-57.7),east(-8.32,-57.7),east(-16.53,-49.872),east(-16.53,-38.65),east(-3.72,-38.65)]
const tall=lifeRing([[-.641,-24.817],[-12.461,-24.817],[-19.364,-17.615],[-19.112,-15.196],[-10.533,-6.162],[-.641,-6.162]])
import {gym,court,pool,squash,gallery,athleteAnnex,pacBoundary} from './pac-section.ts'
const entryPortrait=0x858783
// The big stair beside the marketplace goes down. The foyer beside
// PAC and the stair behind Flock Stop give access to the upper walkways.
type Step={from:Pt,to:Pt,w:number,floor:number,edge:number,n:number,market?:boolean}
const routes:Step[]=[
  {from:[-25.347,1.491],to:[-25.347,-5.97],w:1.713,floor:0,edge:medium,n:12,market:true},
  {from:[-25.347,1.491],to:[-25.347,-5.97],w:1.713,floor:1,edge:medium,n:13,market:true},
  {from:[-80.932,-4.711],to:[-80.932,-14.614],w:2.277,floor:0,edge:medium,n:12},
  {from:[-67.135,17.446],to:[-67.135,23.774],w:1.748,floor:1,edge:0x807c74,n:9},
  {from:east(-17.413,-22.571),to:east(-17.413,-33.498),w:2.451,floor:1,edge:0x45474a,n:15},
  {from:[-45.431,-13.065],to:[-45.431,-20.185],w:1.719,floor:1,edge:0x8e8880,n:10}
]
const arenaRoutes:Step[]=[
  {from:[-8.451,31.996],to:[-8.451,21.066],w:2.423,floor:1,edge:0xebc045,n:15},
  {from:[-45.876,-32.013],to:[-45.876,-20.953],w:2.523,floor:1,edge:0x514f49,n:15},
  {from:[-41.468,-21.121],to:[-41.468,-29.268],w:2.198,floor:2,edge:0x514f49,n:11},
  {from:[-5.548,20.015],to:[-5.548,27.663],w:2.326,floor:2,edge:0xebc045,n:11}
]
const dist=(t:Step)=>Math.hypot(t.from[0]-t.to[0],t.from[1]-t.to[1])
const angle=(t:Step)=>Math.atan2(t.from[1]-t.to[1],t.to[0]-t.from[0])
function stairHole(t:Step){
  return boxRing(...local(...t.from,angle(t),dist(t)/2,0),dist(t),t.w+.146,angle(t))
}
function wells(pac:boolean,level:number){
  if(pac)return level===2?[gym,pool,squash]:level===3?[court]:[]
  return level===1?[atrium]:level===2?[rock,tall]:level===3?[rock]:[]
}
function roofHoles(pac:boolean,level:number) {
  return [...wells(pac,level),...(!pac&&(level===2||level===3)?[pacStairCut]:[]),...(pac?arenaRoutes:routes).filter(r=>r.floor+1===level&&!(r.market&&level===2)).map(stairHole)]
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
    if(id===tall&&inEast(x,z)[0]>-.72){
      r.wall(local(x,z,yaw,-length/2,0),local(x,z,yaw,length/2,0),.045,1.145,false)
      continue
    }
    const front=id===tall&&Math.abs(inEast(x,z)[1]+6.162)<.03
    const bottom=id===hall?1.331:id===tall?(front?1.676:1.454):.29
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
    if(formed||id===gym||id===court||id===pool||id===squash){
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
  const levels=pac?athleticHeights:studentHeights
  const delta=levels[level]
  r.h=levels[level+1]-delta-.258
  const outer=r.outer
  const cut=!pac&&level<2?ringSlabs(outer):undefined
  if(pac&&level===1)r.outer=athleteAnnex(outer)
  if(pac&&level===3){r.outer=gallery.slice();r.h=3.021}
  if(!pac){
    // Split the basement wall at each end of the lowered landing.
    if(level===0&&cut)r.outer=[...outer.slice(36,56),...cut.frontage,...outer.slice(62),...outer.slice(0,18),
      [-30.984,27.371],[-27.687,15.754],[-23.457,10.414],[-13.174,6.772],[-3.389,7.242],[3.735,1.007],[4.291,-11.174],outer[35]]
    if(level===2)r.outer=lifeGallery(outer)
    if(level===3)r.outer=lifeThird(outer)
  }
  r.bounds=bounds(r.outer)
  r.holes=wells(pac,level)
  r.floorVoids=roofHoles(pac,level)
  const wellsAbove=wells(pac,level+1)
  const roof=roofHoles(pac,level+1)
  if(pac&&level===2)roof.splice(0,1,gym,pool)
  const mat=(level===2&&!pac)||level===3?CARPET:TILE
  const ground=cut&&level===1?cut.hall:r.outer
  let cuts=r.floorVoids
  if(pac&&level===1){
    // Inlay the tile at foot height. Cut only the mesh so the whole
    // deck stays walkable without a second surface inside the capsule.
    const x=39.867,z=-4.511,w=33.662,d=27.174
    cuts=[...cuts,boxRing(x,z,w,d,0)]
    m.horizontal(x,0,z,w,d,0xe2e1db,TILE)
  }
  lifePlate(m,ground,0,level===0?0x777873:level===3?0x75726d:level===2?(pac?0x999a99:0x8c8982):pac?0xd1d0c9:0x837974,mat,cuts,pac?0:level)
  if(!pac&&level>=1)r.decks.push((x,z)=>lifeDeck(x,z,level)||undefined)
  const openHall=!pac&&level===2
  const canopy=!pac&&level===1
  const lid=canopy?lifeGallery(outer):cut?[...cut.hall.slice(36),...r.outer.slice(outer.length-36)]:r.outer
  if(cut&&level===1){
    m.slab(cut.shop,ringDatum,0x989586,TILE)
    r.decks.push(ringFloor)
  }
  if(cut&&level===0)m.slab(cut.underside,r.h+ringDatum,0xd1cfc4,PANEL,[],true)
  const loft=!pac&&level===3?lifeLoft(outer):undefined
  if(loft){
    m.slab(loft,loftClear,0xe2e2de,PANEL,[],true)
    m.slab(lifeTower(outer),r.h,0xe2e2de,PANEL,roof,true)
    const [x,z]=loft[0],[u,v]=loft.at(-1)!
    const h=r.h-loftClear+1.028
    m.box((x+u)/2,loftClear+h/2,(z+v)/2,Math.hypot(x-u,z-v),h,.145,0xb8b7b4,PANEL,Math.atan2(z-v,u-x))
  }else if(level!==3)lifePlate(m,lid,r.h,level===0?0xb8b6af:0xe2e2de,PANEL,roof,pac?0:level+1,true)
  if(pac&&level===3){
    m.slab(r.outer,r.h,0xe5e4df,PANEL,[court],true)
    // Face the short overhang at the top of the Small Gym.
    m.box(-39.096,-.181,-2.714,1.955,.312,31.449,0xd6d3c9,PLASTER)
  }
  if(canopy){
    m.slab(hallCover(outer),2.667,0xd2ccc2,PANEL,[hall],true)
    m.slab(lifeLow,lifeHead,0xe2e2de,PANEL,[],true)
    m.slab(lifeAtrium,third-.258,0xe2e2de,PANEL,[],true)
  }
  if(openHall){
    const rail=lifeRing(lifeRail)
    for(let i=0;i<rail.length-1;i++){
      const [u,v]=rail[i],[x,z]=rail[i+1]
      const w=Math.hypot(x-u,z-v),a=Math.atan2(v-z,x-u)
      // The free-standing market stair meets this opening in the rail.
      if(Math.abs((x+u)/2+25.347)<.033)continue
      guard(r,(x+u)/2,0,(z+v)/2,w,a)
      m.box((x+u)/2,-.312,(z+v)/2,w+.084,.644,.224,0xe9e8e2,PLASTER,a)
    }
    const office=[outer[44],...westStrip,outer[galleryFirst]]
    for(let j=1;j<office.length;j++)r.wall(office[j-1],office[j],.098,4.141)
    // Stop at the last infill jamb. The following bay contains the
    // MC portal, divided around its entrance by the outer wall pass.
    for(const e of edgeFrame(r.outer).slice(18+rail.length-galleryFirst,21+rail.length-galleryFirst))r.wall(e.a,e.b)
  }
  for(const ring of r.holes){
    const offset=ring===rock||ring===tall?pacLanding:0
    onLanding(r,offset,()=>balcony(r,ring))
  }
  if(!pac)pacLobbyStair(r)
  if(!pac&&level>0)lifeFoyer(r)
  const active=steps.filter(o=>o.floor===level||o.floor+1===level)
  for(const step of active){
    const {from,to,w,floor,edge,n,market}=step
    const up=level===floor
    const lo=pac?0:lifeDeck(...from,floor),hi=pac?0:lifeDeck(...to,floor+1)
    const rise=levels[floor+1]+hi-levels[floor]-lo
    const offset=up?lo:hi
    onLanding(r,offset,()=>{
      flight(r,{from,to,width:w,lower:floor,y:up?0:-rise,rise,edge,steps:n,brushed:true,draw:up,landing:market?0:undefined,openRail:market?0x333538:undefined})
      const a=angle(step)+half
      const [gx,gz]=up?to:from
      if(!market||level===0)guard(r,gx,0,gz,w+.135,a,0,.124,true)
      if(!up&&!market){
        for(const side of [-1,1]){
          const [x,z]=local(...from,angle(step),dist(step)/2,side*(w/2+.087))
          guard(r,x,0,z,dist(step),angle(step))
          m.box(x,-.127,z,dist(step),.285,.154,0xb6b5ae,PLASTER,angle(step))
        }
      }
    })
  }
  const holes=steps.filter(t=>t.floor===level).map(stairHole)
  r.headroom=(x,z)=>{
    if(cut&&level===0&&inRing(x,z,cut.underside))return r.h+ringDatum
    if(loft)return inRing(x,z,loft)?loftClear:r.h
    const raised=pac?0:lifeDeck(x,z,level+1)
    if(canopy&&inRing(x,z,hall))return 7.692
    if(canopy&&x< -43.1&&!inRing(x,z,lid))return 2.663
    if(openHall&&x< -34.469)return r.h-2.298*officeBlend(x)
    if(canopy&&inRing(x,z,lifeLow))return lifeHead
    if(canopy&&!inRing(x,z,lid)&&!inRing(x,z,lifeLow))return third-.26
    if(wellsAbove.some(p=>inRing(x,z,p))||holes.some(p=>inRing(x,z,p)))return pac?13.5:r.h+4.391+raised
    return r.h+raised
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
      const h=cut?.frontage.includes(a)&&cut.frontage.includes(e.b)?r.h+ringDatum:r.h
      for(const [u,v] of strips({...e,door})){
        const [x,z]=local(...a,yaw,(u+v)/2,0),w=v-u
        m.box(x,h*.5,z,w+.05,h,.132,wall,PLASTER,yaw)
        m.box(x,.088,z,w+.054,.172,.178,0x404243,STEEL,yaw)
        // Only the rear cut adds a span. The far end is below segments()'s 2 cm cutoff.
        const name=a===cut?.frontage[0]?'ring-landing':undefined
        r.wall(local(...a,yaw,u,0),local(...a,yaw,v,0),.08,h,true,name)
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
  if(pac&&level!==2)return pacBoundary(r)
  if(level===0)return
  for(const [idx,e] of edgeFrame(outer).entries()){
    if(!pac&&level===2&&(idx<galleryFirst||idx>=19&&idx<=20||idx>=44))continue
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
    if(level>=1)onLanding(r,level===1?midLanding:pacLanding,()=>r.elevator(...athletics(-5.011,-6.396),ea+.807+half,false,[1,2,3],'Expansion'))
  }else r.elevator(4.372,27.135,0,false,[1,2,3],'PAC')
  const pitch=level===0?3.28:3.877
  for(let z=r.bounds[1]+1.865;z<r.bounds[3];z+=pitch)for(let x=r.bounds[0]+1.89;x<r.bounds[2];x+=4.081){
    if(!r.inside(x,z,1.047)||r.headroom(x,z)>r.h+.1)continue
    if(!pac&&level>0&&(level===2&&x< -34.469||x>-27||x< -32&&x> -69&&z>-8.23&&z<11.873))continue
    if(pac&&x>-39.229&&x<3.208&&z>-28.997&&z<18.059)continue
    m.box(x,Math.min(4.051,r.h-.076,r.headroom(x,z)-.111),z,1.237,.094,.479,0xfff9e8,LIGHT)
  }
}
