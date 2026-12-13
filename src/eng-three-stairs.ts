import {boxRing,clamp,local,type Pt,type Ring} from './geo.ts'
import {half} from './furniture.ts'
import {coreFlights,inCore,type Core} from './eng-stairs.ts'
import {guard,flight} from './stairs.ts'
import {LIGHT,PLASTER,STEEL,STONE,TILE,WOOD,type V} from './mesh.ts'
import {cimEntry,cimUpper,machineShop,northEntry,offices,overpass,three,topOffice} from './eng-three-plan.ts'
import type {Room} from './room.ts'

export const northStairs:Core[]=[
  {name:'1151',x:67.839,z:62.297,a:0,w:1.185,well:.348,d:2.638,rest:1.307,s:-1,door:[67.017,63.614],first:1,skip:2,top:4},
  {name:'3187',x:99.421,z:74.923,a:-half,w:1.137,well:.116,d:2.824,rest:1.388,s:1,door:[98.091,76.26],first:3,top:4},
  {name:'2131',x:102.64,z:106.026,a:half,w:1.247,well:.185,d:3.411,rest:1.448,s:1,door:[98.14,109.31],first:2,top:4,landingY:{4:overpass-topOffice}}
]
export const cimStairs:Core[]=[
  {name:'1811',x:44.098,z:59.578,a:-half,w:1.098,well:.139,d:2.261,rest:1.176,s:1,door:[42.77,59.54],first:1,top:3},
  {name:'1812',x:44.098,z:87.807,a:-half,w:1.098,well:.139,d:2.261,rest:1.176,s:-1,door:[43.37,86.53],first:1,top:3}
]
export const stairAt=(cores:Core[],n:number,x:number,z:number)=>cores.some(c=>n>=(c.first??1)&&n!==c.skip&&n<=c.top&&inCore(c,x,z))
const trim=0x777f82
export const liftRise=overpass-topOffice
export const entryRise=machineShop-northEntry
export const rampRise=entryRise*.5

// Use the same endpoints for the finished walking plane, handrail,
// stringers and collision. The pane side has continuous oak handrails
// in the engineering virtual tour at 2:26.
function slope(r:Room,from:Pt,to:Pt,y:number,h:number,w:number,rails=true){
  const {m}=r,a=Math.atan2(from[1]-to[1],to[0]-from[0])
  const p=(pt:Pt,s:number,t:number):V=>{
    const [x,z]=local(...pt,a,0,w*.5*s)
    return [x,t,z]
  }
  const quad=(y0:number,y1:number,bottom=false)=>{
    const q:[V,V,V,V]=[p(from,-1,y0),p(from,1,y0),p(to,1,y1),p(to,-1,y1)]
    if(bottom)q.reverse()
    m.quad(...q,bottom?0xe1ded2:0xbeb8ab,bottom?PLASTER:TILE)
  }
  quad(y,h)
  quad(y-.183,h-.183,true)
  if(!rails)return
  const pieces=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/1.321)
  for(const s of [-1,1]){
    const [x,,z]=p(from,s,0),[u,,v]=p(to,s,0)
    m.tube([x,y+.932,z],[u,h+.932,v],.044,.044,0x935c39,8,WOOD)
    m.tube([x,y+.671,z],[u,h+.671,v],.024,.024,trim,8,STEEL)
    m.tube([x,y+.049,z],[u,h+.049,v],.058,.058,0x615750,6)
    for(let i=0;i<=pieces;i++){
      const t=i/pieces
      m.box(x+(u-x)*t,y+(h-y)*t+.463,z+(v-z)*t,.044,.914,.044,trim,STEEL)
    }
  }
}
const along=(u:number,a:number,b:number)=>clamp((u-a)/(b-a),0,1)

// North entry. Level 1 is the west half of the building in section,
// not an underground duplicate of the full manufacturing floor.
export function entranceRamps(r:Room){
  const n=r.level
  if(n!==1&&n!==2)return
  const y=n===1?0:-entryRise
  const low=63.85,high=65.335
  // Five risers beside each ramp. There is a transverse landing in
  // the middle, so a pedestrian may change sides at the halfway mark.
  if(n===1){
    flight(r,{from:[high,71.568],to:[high,72.816],width:1.427,y:0,rise:rampRise,lower:1,level:1,
      steps:3,landing:0,edge:trim,brushed:true})
    slope(r,[low,63.925],[low,72.813],.012,rampRise,1.247)
    slope(r,[64.636,72.811],[64.636,74.258],rampRise,rampRise,3.028,false)
    slope(r,[high,74.258],[high,82.035],rampRise,rampRise,1.671,false)
    slope(r,[low,74.258],[low,83.271],rampRise,entryRise,1.247)
    for(const x of [low-.623,low+.623])r.wall([x,63.925],[x,72.812],.048,1.924)
  }
  for(const x of [low-.623,low+.623])r.wall([x,74.258],[x,83.271],.048,2.694)
  flight(r,{from:[high,82.032],to:[high,83.268],width:1.427,y:y+rampRise,rise:rampRise,
    lower:1,steps:3,landing:0,draw:n===1,edge:trim,brushed:true})
  r.stairs.push({bottom:r.world(low,74.258),top:r.world(low,83.271),width:1.305,y:r.y+y+rampRise,rise:rampRise,landing:0,lower:1})
  r.decks.push((x,z)=>{
    if(x<62.487||x>66.265||z<63.924||z>83.51)return
    const lowLane=x<64.49
    return y+rampRise*(along(z,lowLane?63.925:71.568,72.814)+along(z,lowLane?74.258:82.032,83.269))
  })
  if(n===2)return
  r.zone('E3 · North ramp',64.485,73.51,3.625,19.841)
  // The east end of 1161 has two short flights and a separate lower
  // aisle beside the wall. Both reach the higher pavement by the door.
  for(const [x,u,h] of [[95.2,96.964,0],[98.984,100.741,rampRise]]){
    flight(r,{from:[x,74.264],to:[u,74.264],width:1.05,y:h,rise:rampRise,lower:1,level:1,
      steps:4,landing:0,edge:trim,brushed:true})
  }
  // A second door on the west end of the landing opens into 2128.
  // Connect its sloping lane to the gap between the two stair runs.
  const west=85.72,high0=88.527,low0=91.034,low1=98.984,high1=101.799
  slope(r,[west,75.626],[high0,75.626],entryRise,entryRise,1.336,false)
  slope(r,[high0,75.626],[low0,75.626],entryRise,rampRise,1.336)
  slope(r,[low0,75.626],[low1,75.626],rampRise,rampRise,1.336,false)
  slope(r,[low1,75.626],[high1,75.626],rampRise,entryRise,1.336)
  slope(r,[96.956,74.351],[98.992,74.351],rampRise,rampRise,1.225,false)
  slope(r,[100.73,74.351],[101.79,74.351],entryRise,entryRise,1.225,false)
  slope(r,[101.785,74.916],[104.073,74.916],entryRise,entryRise,2.756,false)
  for(const [x,u] of [[93.399,97.027],[98.999,101.721]])r.wall([x,74.871],[u,74.871],.044,2.626)
  r.decks.push((x,z)=>{
    if(x<85.698||z>76.32)return
    if(z>74.961)return rampRise*(2-along(x,high0,low0)+along(x,low1,high1))
    if(x>93.464&&z>73.697)return rampRise*(along(x,95.2,96.964)+along(x,98.984,100.741))
  })
}

// West stair 2163. The intermediate landing is also a functional
// junction. Its west door opens straight onto the second floor of DC.
const splitCut:Ring=[
  [55.047,81.677],[55.047,85.622],[60.794,85.622],
  [60.794,83.548],[59.428,83.548],[59.428,81.677]
]
export function splitLanding(r:Room,below:Ring[],above:Ring[]){
  const {level:n,m}=r
  if(n!==2&&n!==3)return
  const mid=cimUpper-(n===2?machineShop:offices)
  const common={lower:2,landing:0,edge:trim,brushed:true,draw:n===2}
  flight(r,{...common,from:[60.696,84.588],to:[56.684,84.588],y:mid+machineShop-cimUpper,
    width:1.598,rise:cimUpper-machineShop,steps:8})
  flight(r,{...common,from:[56.684,82.606],to:[59.321,82.606],width:1.679,y:mid,level:3,pair:true,rise:offices-cimUpper,steps:4})
  if(n===2){
    above.push(splitCut)
    m.box(55.846,mid-.116,83.638,1.684,.229,4.126,0xb9b8b2,STONE)
    r.wall([60.697,83.783],[62.669,83.783],.045)
  }else{
    below.push(splitCut)
    r.decks.push((x,z)=>x<=56.711&&z>=81.204&&z<=85.975?mid:undefined)
    guard(r,60.769,0,84.612,1.918,half,0x797676,.081)
    guard(r,59.984,0,83.531,1.601,0,0x797676,.081)
    r.zone('E3 · Davis stair',58.984,83.605,7.816,4.865)
  }
}

// The distance from 1151 to 3151 is six metres. The second sheet
// repeats the first stair because the neighbouring workshop starts on
// a different grade. Two stacked returns fit the tread spacing and let
// a person enter from under the west flight without crossing a guard.
function entranceStair(r:Room,below:Ring[],above:Ring[]){
  const {m,level:n}=r
  if(n!==1&&n!==3)return
  const c=northStairs[0],{x,z,w,d,rest}=c,k=(w+c.well!)*.5,b=w+c.well!*.5
  const p=(s:number,t:number):Pt=>[x+s*k,z+t]
  const H=offices-northEntry,base=n===1?0:-H
  const h=[0,1.636,3.272,4.639,H]
  ;(n===1?above:below).push(boxRing(x,z-(d+rest)*.5,b*2,d+rest+.018,0))
  for(const step of [0,1,2,3]){
    const out=!(step%2)
    const level=step===0?1:step===1?undefined:3
    const from=out?p(1,0):p(-1,-d),to=out?p(1,-d):p(-1,0)
    flight(r,{from,to,width:w-.118,steps:5,landing:0,y:base+h[step],rise:h[step+1]-h[step],
      lower:1,upper:step===1?1:3,level,pair:true,draw:n===1,clearUnder:true,brushed:true,edge:trim})
    if(step===3)continue
    const y=base+h[step+1],mid=z+(out?-d-rest/2:rest/2),far=mid+(out?-1:1)*rest/2
    const at=(u:number,v:number)=>r.world(x+u,v)
    const edge=(a:Pt,e:Pt)=>r.barriers.line(a,e,.052,r.y+y-.24,r.y+y+1.14,true,r.l)
    r.stairs.push({bottom:at(-b,mid),top:at(b,mid),lower:1,level:step===2?3:1,
      y:r.y+y,rise:0,width:rest+.017,landing:0})
    edge(at(-b,far),at(b,far))
    for(const s of [-1,1])edge(at(s*b,far),at(s*b,2*mid-far))
    if(n!==1)continue
    m.box(x,y-.106,mid,b*2,.216,rest+.017,0xa4a19a,STONE)
    m.box(x,y+.918,far+(out?.112:-.112),2*b-.211,.049,.05,trim,STEEL)
    m.box(x,y-.232,mid,1.188,.052,.16,0xfff6df,LIGHT)
    for(const s of [-1,1])m.box(x+s*(b-.106),y+.918,mid,.056,.05,rest-.18,trim,STEEL)
  }
  // Directly beneath and above the middle platform are the corridor
  // landings. Include them in the elevation choice at the same x and z.
  r.stairs.push({bottom:r.world(x-b,z+rest/2),top:r.world(x+b,z+rest/2),
    width:rest+.021,lower:n,level:n,y:r.y,rise:0,landing:0})
  if(n!==1)return
  m.box(x,r.h/2,z-d/2,c.well!-.06,r.h,d,0xbdb8ad,STONE)
  r.block(x,z-d/2,c.well!-.034,d,0,r.h)
  r.stairs.push({bottom:r.world(...p(-1,-1.798)),top:r.world(...p(-1,.018)),width:w+.194,
    lower:1,level:1,y:r.y,rise:0,landing:0})
  r.wall([x-b,z-1.783],[x,z-1.783],.056,1.785)
  m.box(x-b/2,.883,z-1.783,b,1.777,.101,0xdedacc,PLASTER)
  r.zone('Stair 1151',x,z-d/2,b*2,d+2*rest)
}

export function threeFlights(r:Room,below:Ring[],above:Ring[]){
  const [north,...others]=northStairs
  coreFlights(r,[{...north,first:3,openBelow:true},...others],below,above,true)
  entranceStair(r,below,above)
  entranceRamps(r)
  splitLanding(r,below,above)
  if(r.level===4)r.decks.push((x,z)=>z>101.416&&x>92.07?liftRise:undefined)
}

// Cut the sloping ramp through the bottom layer only. On level two its
// well is within the navigation boundary but already drawn from below.
export function threePlate(n:number):Ring{
  const ring=three.outline(n)
  return n===2?[[62.684,83.436],...ring.slice(1,-1),[66.27,83.436]]:ring
}

export function cimLink(r:Room){
  if(r.level!==1)return
  const rise=machineShop-cimEntry
  slope(r,[54.982,87.532],[62.406,87.532],.008,rise,2.02)
  slope(r,[62.404,87.532],[62.695,87.532],rise,rise,2.02,false)
  r.decks.push((x,z)=>x>=54.982&&z>86&&z<88.766?rise*along(x,54.982,62.404):undefined)
  r.zone('DC 1831 · E3 link',58.831,87.546,7.661,2.227)
}
