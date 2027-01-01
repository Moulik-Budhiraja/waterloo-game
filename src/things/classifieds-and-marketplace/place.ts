import {bounds,distSq,inRing,local,nearLine,type Pt} from '../../geo.ts'
import type {Area} from '../../data.ts'
import type {Physics} from '../../physics.ts'
import type {ParkingBank} from '../../streets-data.ts'
import type {Place} from './market.ts'

// Two people stand 1 m apart, each with a clear 0.30 m disc.
const radius=.3,reach=25,walking=new Set(['foot','bike'])
export type Spot={lot:number,name:string,spots:[Pt,Pt],via:Pt,lead:number}
const range=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1])

function inBay(x:number,z:number,b:ParkingBank){
  const [u,v]=local(0,0,-b.a,x-b.p[0],z-b.p[1]),deep=(b.paired?b.d:b.d/2)/Math.cos(b.skew??0)
  return u>-radius&&u<b.n*b.w+radius&&Math.abs(v)<deep+radius
}
// Map checks hold everywhere. Barriers and water are only known near the player,
// so a resident checks the spot again on arrival, this time with live traffic.
export function standable(phys:Physics,[x,z]:Pt,lot?:Area,banks:ParkingBank[]=[],now=false){
  const {plan}=phys
  if(lot&&(!inRing(x,z,lot.p)||nearLine(x,z,[...lot.p,lot.p[0]],radius)||
    lot.holes?.some(p=>inRing(x,z,p)||nearLine(x,z,[...p,p[0]],radius))||banks.some(b=>inBay(x,z,b))))return false
  if(plan.at(x,z)||phys.wet(x,z)||phys.blocked(x,plan.floor(x,z)+.08,z,radius,1.74,false,!now))return false
  return !plan.roads.at(x,z)?.some(r=>!walking.has(r.type)&&nearLine(x,z,r.p,r.w/2+radius))
}
export function clear(phys:Physics,a:Pt,b:Pt){
  const n=Math.max(1,Math.ceil(range(a,b)/.25))
  let y=phys.plan.floor(...a)
  for(let i=0;i<=n;i++){
    const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n,h=phys.plan.floor(x,z)
    if(Math.abs(h-y)>.32||phys.plan.at(x,z)||phys.wet(x,z)||phys.blocked(x,h+.08,z,radius,1.74,false,true))return false
    y=h
  }
  return true
}
// Footpath corners are where the walking network can be joined.
export function corners(phys:Physics,at:Pt,limit=reach){
  const list:Pt[]=[]
  for(const s of phys.plan.data.streets)if(walking.has(s.type)&&!s.sky)for(const p of s.p)if(range(p,at)<=limit)list.push(p)
  return list.sort((a,b)=>range(a,at)-range(b,at)||a[0]-b[0]||a[1]-b[1])
}
/** Lots without a public name go by the nearest road. */
export function street(phys:Physics,x:number,z:number){
  let best='',near=Infinity
  for(const s of phys.plan.data.streets)if(s.name&&s.type==='road')for(let i=1;i<s.p.length;i++){
    const d=distSq(x,z,s.p[i-1],s.p[i])
    if(d<near){near=d;best=s.name}
  }
  return best?'Parking lot by '+best:'Parking lot'
}
// The standing pairs of one lot, nearest to a footpath first.
export function* pairs(phys:Physics,lot:Area):Generator<Spot>{
  const {data}=phys.plan,banks=data.parking!.filter(b=>b.lot===lot.lot),[west,north,east,south]=bounds(lot.p)
  const middle:Pt=[(west+east)/2,(north+south)/2],joins=corners(phys,middle,Math.hypot(east-west,south-north)/2+reach)
  const points:Pt[]=[]
  for(const s of data.streets)if(walking.has(s.type)&&!s.sky)for(let i=1;i<s.p.length;i++){
    const [a,b]=[s.p[i-1],s.p[i]],n=Math.floor(range(a,b))
    if(Math.max(a[0],b[0])<west||Math.min(a[0],b[0])>east||Math.max(a[1],b[1])<north||Math.min(a[1],b[1])>south)continue
    for(let k=0;k<=n;k++){
      const q:Pt=[a[0]+(b[0]-a[0])*k/(n||1),a[1]+(b[1]-a[1])*k/(n||1)]
      if(inRing(...q,lot.p))points.push(q)
    }
  }
  const inside:Pt[]=[]
  for(let x=Math.ceil(west);x<=east;x++)for(let z=Math.ceil(north);z<=south;z++)inside.push([x,z])
  for(const group of [points,inside]){
    const found:Spot[]=[]
    for(const [x,z] of group)for(const [u,v] of [[.5,0],[0,.5]]){
      const spots:[Pt,Pt]=[[x-u,z-v],[x+u,z+v]]
      if(!spots.every(q=>standable(phys,q,lot,banks))||!clear(phys,...spots))continue
      const via=joins.filter(j=>range(j,spots[1])<=reach).sort((a,b)=>range(a,spots[1])-range(b,spots[1])).find(j=>clear(phys,j,spots[1]))
      if(via)found.push({lot:lot.lot!,name:lot.name||street(phys,x,z),spots,via,lead:range(via,spots[1])})
    }
    yield* found.sort((a,b)=>a.lead-b.lead||a.spots[0][0]-b.spots[0][0]||a.spots[0][1]-b.spots[0][1])
  }
}
// Shortest walk from the pickup, then the lot's number. No walk is shorter than
// the straight line, so nothing beyond the best one found needs a route.
export async function choose(phys:Physics,from:Pt,walk:(a:Pt,b:Pt)=>Promise<number|undefined>){
  const {areas,parking=[]}=phys.plan.data,banked=new Set(parking.map(b=>b.lot))
  const edge=(a:Area)=>inRing(...from,a.p)?0:Math.sqrt(Math.min(...a.p.map((p,i)=>distSq(...from,p,a.p[(i||a.p.length)-1]))))
  const lots=areas.filter(a=>a.type==='parking'&&a.lot!==undefined&&banked.has(a.lot)).map(a=>({a,d:edge(a)}))
    .sort((x,y)=>x.d-y.d||x.a.lot!-y.a.lot!)
  let best:Spot|undefined,length=Infinity
  for(const {a,d} of lots){
    if(d>length)break
    const spot=pairs(phys,a).next().value
    if(!spot)continue
    const metres=await walk(from,spot.via)
    const total=metres===undefined?Infinity:metres+spot.lead
    if(total<length||total===length&&best&&spot.lot<best.lot){best=spot;length=total}
  }
  return best
}
export function place(phys:Physics,{lot,name,spots}:Pick<Spot,'lot'|'name'|'spots'>):Place{
  const x=(spots[0][0]+spots[1][0])/2,z=(spots[0][1]+spots[1][1])/2
  return {lot,name,x,y:phys.plan.floor(x,z),z,spots}
}
