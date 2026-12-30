import type {Geometry,Pair} from '../placement-data/index.ts'
import {freeze} from '../placement-data/decode.ts'

export const owner='campus-building-registry'
export type Level=Readonly<{key:string,label:string,part:string,use:string,playable:number|null,url:string|null}>
export type PlaceSummary=Readonly<{
 id:string,code:string|null,name:string,short?:string,city:string,site?:string,
 kind:'outdoor'|'building'|'group'|'part',building?:string,parent?:string|null,members?:readonly string[],
 status:string,anchor:Pair,owner:string|null,affiliations:readonly string[]|null,
 responsibility?:Readonly<{id:string,name:string,role:string}>,
 floorCount:number|null,levelIds:readonly string[],successor?:string,
 municipal?:Readonly<{OBJECTID:number,BUILDINGID?:number,STORIES?:number|null}>
}>
export type PlaceGroup=PlaceSummary & {kind:'group',members:readonly string[]}
export type Place=PlaceSummary & {
 kind:'building'|'outdoor',geometry:Geometry,levels:readonly Level[],block?:number,entryLevel?:number,
 footprints?:readonly {source:string,feature:string,part:string}[],entranceSurvey?:string,
 entranceIds?:readonly {id:string,level:string}[]
}
export type Scope={site?:string,group?:string,kind?:PlaceSummary['kind'],savedId?:string}
export type Unavailable=Readonly<{status:'unavailable',reload?:true}>
export type LookupResult=
 | Readonly<{status:'found'|'retired',record:PlaceSummary}>
 | Readonly<{status:'ambiguous',candidates:readonly PlaceSummary[]}>
 | Readonly<{status:'missing'}> | Unavailable
export type Hit={r:PlaceSummary,rank:number}
type Names=PlaceSummary & {formerCodes?:string[],formerNames?:string[],aliases?:string[]}

export const unavailable:Unavailable=Object.freeze({status:'unavailable'})
export const normalize=(s:string)=>s.normalize('NFC').trim().replace(/\s+/gu,' ').replace(/[‘’]/gu,"'").toLowerCase()
export const order=(a:{id:string},b:{id:string})=>a.id<b.id?-1:a.id>b.id?1:0

// The offline reader and the browser rank the very same postings, after scope.
export function postings(records:Names[]){
 const index=new Map<string,Hit[]>()
 for(const r of records){
  if(r.status==='excluded')continue
  const ranks=[[r.code],[r.name,r.short],r.formerCodes,r.formerNames,r.aliases]
  ranks.forEach((keys,rank)=>{
   for(const value of keys??[])if(value){
    const key=normalize(value),list=index.get(key)??[]
    if(!list.some(h=>h.r.id===r.id))list.push({r,rank})
    index.set(key,list)
   }
  })
 }
 return index
}
export function result(record?:PlaceSummary):LookupResult{
 return record&&record.status!=='excluded'?Object.freeze({status:record.status==='retired'?'retired':'found',record})
  :Object.freeze({status:'missing'})
}
export function choose(hits:Hit[],{site,kind,group}:Scope={}):LookupResult{
 const eligible=hits.filter(({r})=>(!site||r.city===site||r.site===site)&&(!kind||r.kind===kind)&&(!group||r.parent===group))
 if(!eligible.length)return result()
 const rank=Math.min(...eligible.map(h=>h.rank))
 const candidates=eligible.filter(h=>h.rank===rank).map(h=>h.r).sort(order)
 const parent=rank===0&&candidates.find(r=>r.kind==='group')
 return parent?result(parent):candidates.length===1?result(candidates[0]):freeze({status:'ambiguous',candidates} as const)
}

type Label=Readonly<{id:string,name:string,short:string,code:string|null,text?:string}>
type Identity=Pick<PlaceSummary,'id'|'code'|'name'|'short'>
const labels=new WeakMap<Identity,Label>()
export function display(r:Identity,room?:string):Label{
 let label=labels.get(r)
 if(!label){
  const {id,name,short=name,code}=r
  label=Object.freeze({id,name,short,code})
  labels.set(r,label)
 }
 return room===undefined?label:Object.freeze({...label,text:(label.code??label.short)+' '+room})
}
