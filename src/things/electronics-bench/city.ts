import {catalogue,sites} from '../makerspace-equipment/sites.ts'
import type {Station,Product} from '../crafting-system/index.ts'

type City='waterloo'|'kitchener'
type Site='sedra'|'innovation'|'kwartzlab'|'laurier'|'syde'
export type Position=Readonly<{id:string,site:Site,city:City,level:number,seat:string,finish:string,
  rating:1|2|3,iron:boolean,group:'equipment'|'team'|'shared'|'studio'}>
const team=['N2','N3','N4','N5','S2','U1','U2']
const equipment=sites.flatMap(catalogue).filter(row=>row.kind==='solder')
const originals=equipment.filter(r=>r.site==='sedra').sort((a,b)=>a.bay-b.bay)
const order=(a:Position,b:Position)=>a.id.localeCompare(b.id)
export const basePositions=Object.freeze(equipment.map((row):Position=>Object.freeze({
  id:row.id,site:row.site as Site,city:row.city,level:row.level,seat:String(row.bay),finish:row.finish,
  rating:row.site==='laurier'?1:2,iron:true,group:'equipment'
})).sort(order))

// The first five aliases move the berth, never the store identity or finish.
// Innovation's campus entry already has a permanent equipment key.
function group(kind:'team'|'shared'|'studio',n:number):Position[]{
  return Array.from({length:n},(_,i)=>{
    const prior=kind==='team'?originals[i]:undefined
    const site=kind==='studio'?'syde':'sedra'
    const level=kind==='studio'?6:kind==='shared'||i>=5?2:1
    const seat=kind==='team'?team[i]:kind==='studio'?'6012-'+(i+1):'electronics-'+(i+1)
    return Object.freeze({id:prior?.id??['waterloo',site,level,seat,1].join('/'),site,city:'waterloo',level,seat,
      finish:prior?.finish??((kind==='team'?i-5:i)%2?'worn':'used'),group:kind,
      rating:kind==='team'?2:3,iron:kind!=='studio'||i<6} as const)
  })
}
export const positions=Object.freeze([...basePositions.filter(p=>p.site!=='sedra'),...group('team',7),
  ...group('shared',6),...group('studio',9)].sort(order))
export function crosswalk(confirmed:Iterable<string>){
  const records=new Map(basePositions.map(row=>[row.id,row]))
  for(const id of confirmed){
    const row=positions.find(r=>r.id===id)
    if(!row)throw Error('Unknown electronics seat')
    records.set(row.id,row)
  }
  return Object.freeze([...records.values()].sort(order))
}

export type Grant={trained:boolean,authorized:boolean,service:boolean,dry:boolean,open?:boolean,
  team?:string,member?:boolean,venture?:boolean,program?:'SYDE'|'BME',expires?:number}
type Clock={year:number,month:number,day:number,minute:number}
export function permitted(row:Position,t:Clock,g?:Grant){
  if(!g?.authorized||!g.trained||!g.service||!g.dry||g.open===false)return false
  const date=Date.UTC(t.year,t.month-1,t.day)
  if(g.expires!==undefined&&!(date/60000+t.minute<g.expires))return false
  if(row.site==='syde')return g.program==='SYDE'||g.program==='BME'
  if(row.site==='kwartzlab')return !!g.member
  if(row.site==='innovation')return !!g.venture
  if(row.site==='laurier'){
    const weekday=new Date(date).getUTCDay()
    return g.open??(weekday>0&&weekday<6&&t.minute>=540&&t.minute<1020)
  }
  return row.group==='shared'||g.team===row.seat
}

export function equipmentTools(id:string,level:number,meter=level,iron=level,original:Station['tools']=[]){
  return ['soldering','wiring','electrical-testing','programming'].map(capability=>{
    const tool=original.find(t=>t.capability===capability)
    return {...tool,id:tool?.id??id+'/'+capability,capability,exclusive:true,powered:true,
      level:capability==='soldering'?iron:capability==='electrical-testing'?meter:level}
  })
}
export function shelfReason(p:Product){
  const size=[...p.def.size].sort((a,b)=>b-a)
  if(p.def.mass>2000||size.some((v,i)=>v>[400,300,150][i]))
    return p.def.size.join(' × ')+' mm, '+p.def.mass+' g · Shelf 400 × 300 × 150 mm, 2000 g'
}
