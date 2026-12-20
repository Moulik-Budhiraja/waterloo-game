import type {Campus} from '../../data.ts'
import type {Signal} from '../../streets-data.ts'

export const owner='junction-control-and-signal-timing'
export const site='CTR15897'
export const revision=1
export type Group=0|1
// Stable slots in the existing material batch. Only these surveyed poles receive a slot.
// Name on each blade is the cross street. The through driver faces the blade.
const poles=[
 [15,448.61,-231.55,'Phillip St',0,3],
 [24,480.79,-223.34,'Phillip St',0,3],
 [42,450.08,-236.05,'University Ave W',1,2]
] as const
export function headSlot(s:Signal){
 const i=poles.findIndex(([,x,z,name,group])=>s.p[0]===x&&s.p[1]===z&&s.name===name&&s.group===group)
 return i<0?-1:i*3
}
export const stops=[
 [8,4,874.27,0],[9,4,874.3,0],[10,5,1852.293931,0],[11,5,1848.883931,0],[17,1,1305.807855,1]
] as const
export const stages=[
 [1356,1,468.41,-244.42,478.12,-224.54],
 [2922,1,447.43,-232.14,459.33,-215.16],
 [2923,0,467.18,-244.6,447.63,-234.4],
 [2929,0,463.02,-212.95,474.9,-218.85]
] as const
export const crossings=new Map<number,Group>(stages.map(([row,g])=>[row,g]))
export const stopKey=(lane:number,index:number)=>'stop:'+lane+':'+index
export const roadKeys=stops.map(([lane,i])=>stopKey(lane,i))
export const walks=stages.map(([row])=>'cross:'+row)
export const movements=new Map<string,Group>([
 ...stops.map((s,i)=>[roadKeys[i],s[3]] as const),...stages.map((s,i)=>[walks[i],s[1]] as const)
])
export const heads=poles.flatMap(([row,,,,group,n],i)=>Array.from({length:n},(_,k)=>({id:'signals:'+row+':'+k,slot:i*3+k,group})))
export const green=[38000,30000] as const
export const yellow=4000,red=2000,walk=10000,cycle=green[0]+green[1]+2*(yellow+red)
export function flash(length:number){
 const ms=1000*Math.max(1,Math.ceil(length/1.25-(yellow+red)/1000))
 if(!(length>0)||!Number.isSafeInteger(ms+walk+yellow+red))throw RangeError('Invalid crossing')
 return ms
}
export function compile(data:Campus){
 for(const [i,x,z,name,g,n] of poles){
  const h=data.streetPlan?.signals[i]
  if(!h||h.p[0]!==x||h.p[1]!==z||h.name!==name||h.group!==g||!Number.isFinite(h.a)||!(h.span>0)||n!==(h.span>6.1?3:2))
   throw Error('Unmatched head '+i)
 }
 for(const [row,i,s,g] of stops){
  const road=data.drives?.[row],stop=road?.stops[i]
  if(!stop||road?.name!==(g?'Phillip Street':'University Avenue West')||!(Math.abs(stop[0]-s)<.001)||stop[1]!==g)
   throw Error('Unmatched bar '+row)
 }
 const times=stages.map(([row,g,x,z,u,v])=>{
  const line=data.streets[row]
  if(!line?.cross||line.bridge||line.type!=='foot'||line.p.length!==2||line.p.flat().join()!==[x,z,u,v].join())
   throw Error('Unmatched stage '+row)
  const length=Math.hypot(x-u,z-v),flashing=flash(length)
  if(walk+flashing>green[g])throw Error('Insufficient clearance '+row)
  return {row,length,flashing}
 })
 if(movements.size!==stops.length+stages.length)throw Error('Duplicate movement')
 return {site,revision,offset:39000,green,yellow,red,walk,stops,stages,times,heads}
}
export type Plan=ReturnType<typeof compile>
