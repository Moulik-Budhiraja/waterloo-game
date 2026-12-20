import {layoutCode} from '../campus-building-registry/presentation.ts'
import type {Room} from '../../room.ts'
import type {Pt} from '../../geo.ts'
import type {Site} from './support.ts'
import type {Entry} from './inventory.ts'
import type {Turn,Entry as Destination} from './layout.ts'

export type Face={
  key:string,anchor:Pt,site:Site,text:string,kind:'room'|'washroom'|'stair'|'lift'|'exit'|'paper'|'department'|'plan'|'directory',
  replace?:string,numbered?:boolean,link?:string,turn?:Turn,side?:string,via?:string,entries?:Destination[]
}
export type Schedule={block:number,level:number,code:string,parent:string,bg:number,fg:number,faces:Face[]}
export type Pin={floor:string,id:string,parent:string,level:number,header:string,number:string,opening:string,
  side:string,position:number[],yaw:number,reader:Pt}
export type Book={revision:string,floors:Schedule[],pins:Pin[]}
export const pins=new WeakMap<Room['gfx'],Pin[]>()
export const sheets=new WeakMap<Room['gfx'],Map<string,Schedule>>()
export const keyFor=(r:Room)=>r.l.b.id+'/'+r.level
export const sheetFor=(r:Room)=>sheets.get(r.gfx)?.get(keyFor(r))
export const stamp=(c:Entry)=>[c.role,c.text,...[c.x,c.y,c.z,c.yaw].map(n=>n.toFixed(5))].join('|')

// A split is all or nothing. A stale model must keep its entire old batch.
// Do not depend on poster index counts, which differ in offline tools.
export function replacements(sheet:Schedule,entries:Entry[]){
  const list=[]
  const used=new Set<number>()
  for(const f of sheet.faces){
    if(!f.replace)continue
    const matches=entries.filter(e=>stamp(e)===f.replace)
    if(matches.length!==1||used.has(matches[0].start))return
    const {start,end}=matches[0]
    if(start>end)return
    used.add(start)
    if(start<end)list.push({start,end,id:f.key})
  }
  return list
}

export const policy='https://uwaterloo.ca/facilities/policies-guidelines/interior-signage'
export const guide='https://iwarrior.uwaterloo.ca/media/2024/02/w24i1.pdf#page=5'
export function standardFor(s:Pick<Schedule,'code'|'bg'|'fg'>){
  const rgb=(n:number)=>'#'+n.toString(16).padStart(6,'0')
  return Object.freeze({checked:'2026-12-20',scope:s.code,substrate:'coated backing, matte plastic insert',
    source:policy,plan:'https://uwaterloo.ca/facilities/floor-plans',
    observed:'Layout and permanent plate colours from the game. Facilities lists levels only.',
    chosen:'240 × 122 mm, 14 + 5 mm, #45484a / '+rgb(s.bg)+' / '+rgb(s.fg)+'. Model fit.',
    raised:'unknown',braille:'unknown'})
}
export const signId=(s:Schedule,f:Face)=>[s.parent,s.level,s.block,f.key,f.side??'corridor'].join('/')
export function checkLink(r:Room,f:Face){
  const paths=r.plan.paths
  const connects=(from:string,n:number,to:string,m:number)=>paths.some(path=>
    path.ends.some(e=>e.owner.b.ref===from&&e.level===n)&&path.ends.some(e=>e.owner.b.ref===to&&e.level===m))
  if(f.link==='EIT-DC')return r.l.b.ref==='EIT'&&r.level===2&&
    r.l.joints?.some(j=>j.level===2&&j.peer.b.ref==='PHY'&&j.peer.joints?.some(q=>q.peer===r.l&&q.to===2&&q.level===j.to))&&
    r.elevators.some(e=>e.name==='EIT north'&&[2,3].every(n=>e.stops.includes(n)))&&
    connects('EIT',3,'CIM',2)&&connects('CIM',2,'DC',2)
  return paths.some(p=>p.line.name===f.link&&p.ends.some(e=>e.owner===r.l&&e.level===r.level)&&
    p.ends.some(e=>e.owner!==r.l&&e.owner.b.ref&&layoutCode(e.owner.b.ref)===f.text)&&!['DC','MC'].every(code=>p.ends.some(e=>e.owner.b.ref===code)))
}
