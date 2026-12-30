import {freeze} from '../game-clock/calendar.ts'
import {knot,type DatePair} from './calendar.ts'

export type Triple=readonly [start:DatePair,peak:DatePair,end:DatePair]
export const forms=['deciduous','evergreen','turf','bulb','bed','annual','crop','meadow','wetland','moss','fungus'] as const
export type Form=typeof forms[number]
export type Profile=Readonly<{
  key:string,name:string,aliases:readonly string[],form:Form,h:number,
  B:DatePair,F:DatePair,C:DatePair,P:DatePair,E:DatePair,
  flowers:readonly Triple[],release:readonly Triple[],showy:boolean,
  harvest?:DatePair,nonfruiting?:boolean,
  provenance:Readonly<Record<'growth'|'colour'|'shedding'|'flowers'|'release',string>>
}>
export type Declaration=Pick<Profile,'key'>&Partial<Profile>&{base?:string}
export function valid(ok:unknown,what:string):asserts ok{
  if(!ok)throw RangeError('Invalid phenology '+what)
}
const named=(value:unknown)=>typeof value==='string'&&value.trim().length>0
export const identifier=(value:string)=>valid(named(value)&&!value.includes('/')&&value.trim()===value,'identifier')

function checkDate(pair:DatePair){
  valid(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isInteger),'date')
  const [m,d]=pair
  valid(m>=1&&m<=12&&d>=1&&d<=[31,28,31,30,31,30,31,31,30,31,30,31][m-1],'annual date')
}

function validate(p:Profile){
  valid(named(p.name)&&forms.includes(p.form)&&Array.isArray(p.aliases)&&p.aliases.every(named),'profile')
  valid(typeof p.showy==='boolean'&&(p.nonfruiting===undefined||typeof p.nonfruiting==='boolean')&&
    Number.isFinite(p.h)&&p.h>=0&&p.h<=1&&(!p.h||p.form==='deciduous'),'retention or flags')
  for(const field of ['growth','colour','shedding','flowers','release'] as const)
    valid(named(p.provenance?.[field]),'provenance')
  const dates=[p.B,p.F,p.C,p.P,p.E]
  for(const date of dates)checkDate(date)
  valid(Array.isArray(p.flowers)&&Array.isArray(p.release),'windows')
  const windows=[...p.flowers,...p.release]
  for(const window of windows){
    valid(Array.isArray(window)&&window.length===3,'window')
    for(const date of window)checkDate(date)
  }
  if(p.harvest!==undefined)checkDate(p.harvest)
  // Within a sequence all offsets cancel except at F -> C. Checking the
  // latest full growth against earliest colour covers all 81 offset pairs.
  for(const year of [2027,2028]){
    const min=knot(year,[1,1],0),max=knot(year,[12,31],0)
    function sequence(pairs:readonly DatePair[]){
      const points=pairs.map(pair=>knot(year,pair,0))
      valid(points[0]-4>=min&&points[points.length-1]+4<=max&&
        points.every((v,i)=>!i||v>points[i-1]),'shifted sequence')
      return points
    }
    const [,F,C]=sequence(dates)
    valid(F+4<C-4,'shifted growth')
    for(const window of windows)sequence(window)
    if(p.harvest)valid(knot(year,p.harvest,-4)-7>=min&&knot(year,p.harvest,4)<=max,'harvest')
  }
  return freeze(p)
}

export function resolveRecords(owner:string,records:readonly Declaration[],active:ReadonlyMap<string,Profile>){
  valid(Array.isArray(records)&&records.length,'records')
  const pending=new Map<string,Declaration>(),resolved=new Map<string,Profile>(),resolving=new Set<string>()
  const qualify=(key:string)=>owner?owner+'/'+key:key
  for(const record of records){
    identifier(record?.key)
    const id=qualify(record.key)
    valid(!pending.has(id)&&!active.has(id),'duplicate key '+id)
    pending.set(id,record)
  }
  function resolve(id:string):Profile{
    const known=resolved.get(id)??active.get(id)
    if(known)return known
    const row=pending.get(id)
    valid(row&&!resolving.has(id),'missing or cyclic base '+id)
    resolving.add(id)
    const {base,...fields}=row
    let parent:Profile|undefined
    if(base!==undefined){
      valid(named(base),'base')
      parent=resolve(pending.has(qualify(base))?qualify(base):base)
    }
    // Inherit complete intervals only. An alias belongs to a single taxon.
    const profile=validate(structuredClone({...parent,aliases:[],...fields,key:id}) as Profile)
    resolving.delete(id)
    resolved.set(id,profile)
    return profile
  }
  for(const id of pending.keys())resolve(id)
  return resolved
}
