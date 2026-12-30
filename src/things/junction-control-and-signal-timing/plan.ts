import {joins,additionalPoles,bauer,caroline,surveyed,arms} from './layout.ts'
import type {Campus} from '../../data.ts'
import type {Signal} from '../../streets-data.ts'

export const owner='junction-control-and-signal-timing'
export const site='CTR15897',west='CTR7488'
export const revision=3
export const installed=[site,west,...joins.map(j=>j[0])]
export type Group=0|1
export type Mode='fixed'|'semi'|'full'
export type Stop=readonly [number,number,number,Group]
export type Stage=readonly [number,Group,number,number,number,number]
// Name on each blade is the cross street. Slots are global to the shared material.
const poles=[
 [15,448.61,-231.55,'Phillip St',0,3,0],
 [24,480.79,-223.34,'Phillip St',0,3,3],
 [42,450.08,-236.05,'University Ave W',1,2,6],
 [13,27.35,650.36,'Westmount Rd N',0,3,8],
 [22,62.78,629.68,'Westmount Rd N',0,3,11],
 [31,34.19,626.39,'University Ave W',1,3,14],
 [36,55.44,659.36,'University Ave W',1,3,17],
 ...additionalPoles
] as const
export function headSlot(s:Signal){
 return poles.find(([,x,z,name,group])=>s.p[0]===x&&s.p[1]===z&&s.name===name&&s.group===group)?.[6]??-1
}
export const stops:Stop[]=[
 [8,4,874.27,0],[9,4,874.3,0],[10,5,1852.293931,0],[11,5,1848.883931,0],[17,1,1305.807855,1]
]
const westStops:Stop[]=[
 [8,7,1857.43,0],[9,7,1859.67,0],[10,2,865.743931,0],[11,2,864.203931,0],
 [12,2,883.360434,1],[13,2,885.384825,1],[14,2,1801.928003,1],[15,2,1798.47005,1]
]
export const stages:Stage[]=[
 [1356,1,468.41,-244.42,478.12,-224.54],
 [2922,1,447.43,-232.14,459.33,-215.16],
 [2923,0,467.18,-244.6,447.63,-234.4],
 [2929,0,463.02,-212.95,474.9,-218.85]
]
const westStages:Stage[]=[
 [792,1,36.85,620.03,59.9,631.55],[1320,1,27.28,648.93,49.26,658.33],
 [801,0,52.99,657.7,61.09,638.46],[2746,0,36.85,620.03,26.31,646.44]
]
// Separate island crossings. No turn edge or signal authority on these paths.
export const channels=[[601,2744,20.63,651.34],[602,1319,53.65,666.89],[603,2745,69.07,634.25]] as const
export const crossings=new Map<number,[Group,number]|undefined>()
for(const [row,g] of stages)crossings.set(row,[g,39])
for(const [row,g] of westStages)crossings.set(row,[g,29])
for(const [,row] of channels)crossings.set(row,undefined)
export const stopKey=(lane:number,index:number)=>'stop:'+lane+':'+index
export const roadKeys=(bars:Stop[])=>bars.map(([lane,i])=>stopKey(lane,i))
export const walks=stages.map(([row])=>'cross:'+row)
export const movements=new Map<string,Group>([
 ...[...stops,...westStops].map(([lane,i,,g])=>[stopKey(lane,i),g] as const),
 ...[...stages,...westStages].map(([row,g])=>['cross:'+row,g] as const)
])
const faces=poles.flatMap(([row,,,,group,n,start])=>Array.from({length:n},(_,k)=>({id:'signals:'+row+':'+k,slot:start+k,group})))
export const heads=faces.slice(0,8)
for(const [siteId,,,offset,,,a,b] of joins){
 for(const [lane,i,,group] of surveyed[siteId]){
  const id=stopKey(lane,i)
  if(movements.has(id))throw Error('Duplicate bar '+id)
  movements.set(id,group)
 }
 for(const row of [...a,...b]){
  const g=a.includes(row)?0:1
  if(crossings.has(row))throw Error('Duplicate crossing '+row)
  crossings.set(row,[g,offset]);movements.set('cross:'+row,g)
 }
}
// The unmarked Phillip driveway, channel refuges and slip are independent.
for(const row of [2926,2074,2077,2270])crossings.set(row,undefined)
export const green=[38000,30000] as const
export const yellow=4000,red=2000,walk=10000,cycle=green[0]+green[1]+2*(yellow+red)
export function flash(length:number,change=yellow+red){
 const ms=1000*Math.max(1,Math.ceil(length/1.25-change/1000))
 if(!(length>0)||!Number.isSafeInteger(ms+walk+change))throw RangeError('Invalid crossing')
 return ms
}
export function compile(data:Campus,id=site){
 const join=joins.find(r=>r[0]===id),w=id===west
 if(id!==site&&!w&&!join)throw Error('Unknown controller')
 const offset=join?.[3]??(w?29:39)
 const group=join?poles.filter(([i])=>join[4].includes(i)):w?poles.slice(3,7):poles.slice(0,3)
 const survey=join?surveyed[id]:w?westStops:stops
 if(join&&(survey.some(([lane])=>!join[5].includes(lane))||join[5].some(lane=>!survey.some(s=>s[0]===lane))))
  throw Error('Unmatched approach '+id)
 const lines:Stage[]=join?[...join[6],...join[7]].map(row=>{
  const p=data.streets[row].p
  return [row,join[6].includes(row)?0:1,...p[0],...p[p.length-1]]
 }):w?westStages:stages
 for(const [i,x,z,name,g,n] of group){
  const h=data.streetPlan?.signals[i]
  if(!h||h.p[0]!==x||h.p[1]!==z||h.name!==name||h.group!==g||h.offset!==offset||!Number.isFinite(h.a)||!(h.span>0)||n!==(h.span>6.1?3:2))
   throw Error('Unmatched head '+i)
 }
 // Rounded survey stations are matching tolerances only. Use the lane's
 // unrounded value at the inclusive detector and rear-clear boundaries.
 const bars=survey.map(([row,i,s,g]):Stop=>{
  const road=data.drives?.[row],stop=road?.stops[i]
  if(!stop||!Number.isFinite(s)||s<=0||join&&(road?.name!==arms[row]||!group.some(h=>h[4]===g))||!join&&road?.name!==(g?w?'Westmount Road North':'Phillip Street':'University Avenue West')||
   !(Math.abs(stop[0]-s)<.001)||stop[1]!==g||stop[2]!==offset)throw Error('Unmatched bar '+row)
  return [row,i,stop[0],g]
 })
 const times=lines.map(([row,g,x,z,u,v])=>{
  const line=data.streets[row],p=line?.p
  if(!line?.cross||line.bridge||!['foot','bike'].includes(line.type)||line.sky||[...p[0],...p[p.length-1]].join()!==[x,z,u,v].join())
   throw Error('Unmatched stage '+row)
  const length=p.slice(1).reduce((d,[a,b],i)=>d+Math.hypot(a-p[i][0],b-p[i][1]),0)
  return {row,group:g,length,flashing:flash(length),points:p,bike:line.type==='bike'}
 })
 if(w)for(const [row,cross,x,z] of channels){
  if(!data.streets[row]?.p.some(([a,b])=>x===a&&z===b)||!data.streets[cross]?.cross)throw Error('Unmatched channel '+row)
 }
 const roads=roadKeys(bars),walks=lines.map(([row])=>'cross:'+row)
 if(new Set([...roads,...walks]).size!==bars.length+lines.length)throw Error('Duplicate movement')
 const pages=new Set<string>()
 function page(x:number,z:number){pages.add(Math.floor(x/256)+'_'+Math.floor(z/256))}
 for(const [,x,z] of group)page(x,z)
 for(const t of times)for(const [x,z] of t.points)page(x,z)
 return {site:id,revision,offset:offset*1000,green,yellow,red,walk,mode:(join?.[2]??(w?'fixed':'semi')) as Mode,
  pages:[...pages].sort(),directions:id===bauer?[1]:id===caroline?[1,-1]:[],rail:id===caroline?11:id===bauer?12:null,
  alias:join?'Waterloo/'+join[1]:'Waterloo/University Ave W/'+(w?'Westmount Rd N':'Phillip St'),stops:bars,stages:lines,times,roads,walks,
  heads:faces.filter(f=>group.some(h=>f.slot>=h[6]&&f.slot<h[6]+h[5])),channels:w?channels:[]}
}
export type Plan=ReturnType<typeof compile>
