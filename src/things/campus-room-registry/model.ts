import {freeze} from '../placement-data/decode.ts'
import {ring,type Pair} from '../placement-data/spatial.ts'
import {scope} from '../performance-budget/index.ts'

export const owner='campus-room-registry'
export const types=['lecture hall','classroom','lab','office','study room','washroom','mechanical','meeting',
 'residential','storage','service','recreation','retail','food','worship','other'] as const
export const configurations=['normal','exam','event','workstations'] as const
export const channels=['study','event','teaching'] as const
export const admissions=['yes','no','conditional','unknown'] as const
type Use=typeof types[number]
type Configuration=typeof configurations[number]
type Channel=typeof channels[number]
type Admission=typeof admissions[number]
type Counts=Readonly<Record<Configuration,number|null>>
type Form={label:string,from:string|null,until:string|null,source:string}
type Polygon={level:number,rings:Pair[][]}
type Door={id:string,level:number,east:number,south:number,height:number|null,facing:number|null,
 side:string|null,corridor:string|null,accessible:boolean|null,verified:boolean}
export type Room=Readonly<{
 id:string,parent:string,wing:string,number:string|null,label:string,names:string[],operator:string[],
 aliases:Form[],history:Form[],retired:boolean,successors:string[],floor:number|null,levels:number[],sheets:string[],
 members?:string[],suite:string|null,type:Use|null,uses:string[],capacity:Counts,physical:Counts,
 admission:Admission,rule:string|null,booking:Partial<Record<Channel,string>>,
 evidence:string[],gaps:string[],geometry:'unknown'|'survey'|'verified',polygons:Polygon[],doors:Door[]
}>
export type Detail={parent:string,rows:Room[]}
export type Result=Readonly<{status:'found'|'retired',record:Room}|{status:'ambiguous',candidates:readonly string[]}|{status:'missing'}>
export type Filter={
 sheet?:ReadonlySet<string>,category?:ReadonlySet<'numbered'|'venue'|'resource'>,
 level?:ReadonlySet<number>,type?:ReadonlySet<Use>,admission?:ReadonlySet<Admission>,channel?:ReadonlySet<Channel>,
 configuration?:Configuration,people?:number,assign?:boolean
}
export interface BuildingRooms {
 readonly revision:string
 get(id:string):Result
 find(number:string,floor?:number,wing?:string):Result
 sheet(key:string):readonly Room[]
 floor(level:number):readonly Room[]
 at(level:number,east:number,south:number):Result
 byDoor(id:string):readonly Room[]
 select(filter?:Filter):readonly Room[]
 release():void
}
export const normalize=(s:string)=>s.normalize('NFC').trim().replace(/\s+/gu,' ').replace(/[a-z]/g,c=>c.toUpperCase())
export const missing=Object.freeze({status:'missing'} as const)
export function assignable(room:Room,config:Configuration='normal'){
 const limit=room.capacity[config],count=room.physical[config]
 return limit===null||count===null?null:Math.min(limit,count)
}
const count=(v:number|null)=>v===null||Number.isSafeInteger(v)&&v>=0
const text=(v:string)=>typeof v==='string'&&!!v.trim()
const strings=(a:string[])=>Array.isArray(a)&&a.every(text)
const active=(form:Form,day:string)=>(form.from===null||form.from<=day)&&(form.until===null||day<form.until)
const validDate=(v:string|null)=>v===null||typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
function validate(row:Room,parent:string,day:string){
 const {id,label,number,levels,floor,capacity,physical,admission,type,history,aliases}=row
 if(!text(id)||typeof row.retired!=='boolean'||row.parent!==parent||!text(label)||!text(row.wing)||number!==null&&number!==label||
    ![row.names,row.operator,row.uses,row.gaps,row.evidence,row.successors,row.sheets].every(strings)||!row.evidence.length||
    !Array.isArray(levels)||!levels.every(Number.isSafeInteger)||new Set(levels).size!==levels.length||
    (floor===null?levels.length>0:!levels.includes(floor))||
    !admissions.includes(admission)||admission!=='unknown'&&!text(row.rule!)||type!==null&&!types.includes(type)||
    !Object.entries(row.booking).every(([k,v])=>channels.includes(k as Channel)&&text(v))||
    !configurations.every(k=>count(capacity[k])&&count(physical[k]))||
    !['survey','verified','unknown'].includes(row.geometry)||row.geometry==='unknown'&&row.polygons.length||
    !row.polygons.every(p=>levels.includes(p.level)&&p.rings.length&&p.rings.every(r=>r.length>=4&&
     r[0][0]===r.at(-1)![0]&&r[0][1]===r.at(-1)![1]&&r.every(q=>q.length===2&&q.every(Number.isFinite))))||
    !row.doors.every(d=>text(d.id)&&levels.includes(d.level)&&[d.east,d.south].every(Number.isFinite)&&
      [d.facing,d.height].every(v=>v===null||Number.isFinite(v))&&typeof d.verified==='boolean'&&
      (d.accessible===null||typeof d.accessible==='boolean'))||
    ![...history,...aliases].every(f=>text(f.label)&&text(f.source)&&validDate(f.from)&&validDate(f.until)&&
     (!f.from||!f.until||f.from<f.until))||
    (!row.retired&&(history.filter(f=>active(f,day)).length!==1||!history.some(f=>active(f,day)&&f.label===label))))
  throw Error('Invalid room '+id)
}
function result(rows:readonly Room[],boundary=false):Result{
 if(!rows.length)return missing
 if(rows.length>1||boundary)return freeze({status:'ambiguous',candidates:rows.map(r=>r.id)} as const)
 return Object.freeze({status:rows[0].retired?'retired':'found',record:rows[0]})
}
function matches(row:Room,filter:Filter){
 const {level,type,admission,channel,configuration='normal',people,assign}=filter
 if(filter.category&&!filter.category.has(row.number!==null?'numbered':row.members?'venue':'resource')||
    filter.sheet&&!row.sheets.some(k=>filter.sheet!.has(k)))return false
 if(level&&!row.levels.some(l=>level.has(l))||type&&(!row.type||!type.has(row.type))||
    admission&&!admission.has(row.admission)||channel&&!channels.some(c=>channel.has(c)&&row.booking[c]))return false
 if(people===undefined)return true
 const limit=assign?assignable(row,configuration):row.capacity[configuration]
 return limit!==null&&limit>=people
}
export function indexDetail(page:Detail,parent:string,total:number,day:string){
 if(page.parent!==parent||!Array.isArray(page.rows)||page.rows.length!==total)throw Error('Invalid detail '+parent)
 const ids=new Map<string,Room>(),exact=new Map<string,Room[]>(),folded=new Map<string,Room[]>(),aliases=new Map<string,Room[]>()
 const labels=new Set<string>()
 function add(map:Map<string,Room[]>,key:string,row:Room){
  const list=map.get(key)??[]
  if(!list.includes(row))list.push(row)
  map.set(key,list)
 }
 let previous=''
 for(const row of page.rows){
  validate(row,parent,day)
  if(row.id<=previous)throw Error('Duplicate or unsorted room '+row.id)
  previous=row.id
  ids.set(row.id,row)
  if(row.retired)continue
  for(const level of row.levels.length?row.levels:[null]){
   const key=JSON.stringify([level,row.wing,row.label])
   if(labels.has(key))throw Error('Duplicate room label '+key)
   labels.add(key)
  }
  add(exact,row.label,row)
  add(folded,normalize(row.label),row)
  for(const f of row.aliases)if(active(f,day))add(aliases,normalize(f.label),row)
 }
 for(const r of ids.values()){
  if(r.members&&(!strings(r.members)||r.number!==null||!r.members.length||new Set(r.members).size!==r.members.length||
     r.members.some(id=>!ids.get(id)?.number||ids.get(id)?.retired)))throw Error('Invalid venue '+r.id)
  const seen=new Set([r.id])
  for(let id=r.suite;id;id=ids.get(id)!.suite){
   if(seen.has(id)||!ids.has(id))throw Error('Invalid suite '+id)
   seen.add(id)
  }
 }
 freeze(page)
 const rows=page.rows.filter(r=>!r.retired)
 // Retain only the last unqualified exact hit on this page. It is immutable
 // and expires with the handle, so repeated frame reads need no new result.
 let lastLabel:string|undefined,lastResult:Result=missing
 function select(f:Filter={}){
  if(f.people!==undefined&&(!Number.isSafeInteger(f.people)||f.people<=0))throw RangeError('Invalid group size')
  return Object.freeze(rows.filter(r=>matches(r,f)))
 }
 function find(label:string,floor?:number,wing?:string){
  if(floor===undefined&&wing===undefined&&lastLabel===label)return lastResult
  const direct=exact.get(label)
  if(direct&&floor===undefined&&wing===undefined){
   lastLabel=label
   lastResult=result(direct)
   return lastResult
  }
  const key=normalize(label)
  for(const list of [direct,folded.get(key),aliases.get(key)]){
   if(!list)continue
   const hits=list.filter(r=>(floor===undefined||r.levels.includes(floor))&&(!wing||r.wing===wing))
   if(hits.length)return result(hits)
  }
  return missing
 }
 function at(level:number,x:number,z:number){
  let boundary=false
  if(!Number.isFinite(x)||!Number.isFinite(z))throw RangeError('Invalid coordinates')
  const hits=rows.filter(r=>r.polygons.some(p=>{
   if(p.level!==level)return false
   const [shell,...holes]=p.rings.map(path=>ring(path,[x,z]))
   if(shell<0||holes.includes(1))return false
   if(!shell||holes.includes(0))boundary=true
   return true
  }))
  if(boundary)return result(hits,true)
  const parents=new Set(hits.map(r=>r.suite))
  return result(hits.filter(r=>!parents.has(r.id)))
 }
 return {
  get:(id:string)=>{const row=ids.get(id);return row?result([row]):missing},
  find,select,at,sheet:(key:string)=>select({sheet:new Set([key])}),floor:(n:number)=>select({level:new Set([n])}),
  byDoor:(id:string)=>Object.freeze(rows.filter(r=>r.doors.some(d=>d.verified&&d.id===id)))
 }
}
export type Index=ReturnType<typeof indexDetail>
// Drop the index reference even if a caller keeps a released handle.
export function handle(revision:string,index:Index,release:()=>void,alive:()=>boolean):BuildingRooms{
 let view:Index|undefined=index,drop:(()=>void)|undefined=release
 function read<T>(fn:(v:Index)=>T){
  if(!view||!alive())throw Error('Released room handle')
  return scope(owner,'query',()=>fn(view!))
 }
 return Object.freeze<BuildingRooms>({
  revision,find:(...a)=>read(v=>v.find(...a)),get:id=>read(v=>v.get(id)),
  sheet:key=>read(v=>v.sheet(key)),floor:n=>read(v=>v.floor(n)),at:(...a)=>read(v=>v.at(...a)),byDoor:id=>read(v=>v.byDoor(id)),
  select:f=>read(v=>v.select(f)),release(){if(view){view=undefined;drop!();drop=undefined}}
 })
}
