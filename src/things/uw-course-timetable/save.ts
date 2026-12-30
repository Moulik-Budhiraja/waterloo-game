import {validate} from '../feature-modules/storage.ts'
import {integer,min,max,key} from '../game-clock/calendar.ts'
import {terms,type Term} from './source.ts'
import type {Booking} from './schedule.ts'

export type Total={section:string,total:number,providerRevision:string}
export type Edit=
  |({kind:'total'}&Total)
  |{kind:'move',meeting:string,room:string,reason:string}
  |{kind:'replace',meeting:string,room:string,start:number,end:number,reason:string}
  |{kind:'cancel',meeting:string,reason:string}
  |{kind:'close',room:string,date:string,reason:string}

export function reference(b:Booking){
  return {meeting:b.meeting,allocation:b.allocation,room:b.roomIds[0],start:b.start,end:b.end,count:b.count}
}
export type Batch={term:Term,year:number,instant:number,serial:string,revision:string,edits:Edit[],
  previous:ReturnType<typeof reference>[]}
export type AssignmentRef={id:string,revision:number,keys:string[]}
export type ReceiptRef={owner:string,id:string,reached:number}
export type Historical={meeting:string,revision:string,room:string,start:number,end:number,counts:number[]}
export type Saved={source:string,registry:string,history:Historical[],batches:Batch[],assignments:AssignmentRef[],
  transaction:number,receipts:ReceiptRef[]}

export const text=(s:unknown):s is string=>typeof s==='string'&&s.trim().length>0
export const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
const fields=(value:object,keys:string)=>Object.keys(value).sort().join(' ')===keys
function unique<T>(rows:T[],id:(x:T)=>string){
  return Array.isArray(rows)&&new Set(rows.map(id)).size===rows.length
}
function validEdit(e:Edit){
  if(e.kind==='total')return fields(e,'kind providerRevision section total')&&text(e.section)&&natural(e.total)&&text(e.providerRevision)
  if(!text(e.reason))return false
  if(e.kind==='close')return fields(e,'date kind reason room')&&text(e.room)&&Number.isInteger(key(e.date))
  if(!text(e.meeting))return false
  if(e.kind==='cancel')return fields(e,'kind meeting reason')
  if(!text(e.room))return false
  if(e.kind==='move')return fields(e,'kind meeting reason room')
  return e.kind==='replace'&&fields(e,'end kind meeting reason room start')&&
    integer(e.end,integer(e.start)+1,max)===e.end
}
export function validEdits(edits:Edit[]){
  validate(edits)
  return Array.isArray(edits)&&edits.length>0&&edits.every(validEdit)&&unique(edits,e=>
    e.kind==='total'?'total/'+e.section:e.kind==='close'?'close/'+e.room+'/'+e.date:'meeting/'+e.meeting)
}
export function accepts(value:unknown):value is Saved{
  try{
    validate(value)
    const s=value as Saved
    if(!fields(s,'assignments batches history receipts registry source transaction')||!text(s.source)||!text(s.registry)||
      !natural(s.transaction)||!unique(s.batches,b=>b.serial)||!unique(s.assignments,a=>a.id)||
      !unique(s.receipts,r=>r.owner+'/'+r.id))return false
    if(!unique(s.history,p=>p.meeting))return false
    for(const p of s.history){
      if(!fields(p,'counts end meeting revision room start')||!text(p.meeting)||!text(p.revision)||!text(p.room)||
        !Array.isArray(p.counts)||!p.counts.length||!p.counts.every(natural))return false
      integer(p.end,integer(p.start)+1,max)
    }
    let last=min
    for(const b of s.batches){
      if(!fields(b,'edits instant previous revision serial term year')||!text(b.revision)||!text(b.serial)||
        !text(b.term)||!Object.hasOwn(terms,b.term)||!validEdits(b.edits)||!unique(b.previous,p=>p.meeting)||!b.previous.length)return false
      integer(b.year,2000,9999)
      last=integer(b.instant,last,max)
      for(const p of b.previous){
        if(!fields(p,'allocation count end meeting room start')||!text(p.meeting)||!text(p.allocation)||
          !p.allocation.startsWith(p.meeting+'/')||!text(p.room)||!natural(p.count))return false
        integer(p.end,Math.max(integer(p.start),b.instant)+1,max)
      }
    }
    for(const a of s.assignments)if(!fields(a,'id keys revision')||!text(a.id)||!natural(a.revision)||
      !unique(a.keys,x=>x)||!a.keys.length||!a.keys.every(text))return false
    for(const r of s.receipts){
      if(!fields(r,'id owner reached')||!text(r.owner)||!text(r.id)||!s.transaction)return false
      integer(r.reached)
    }
    return true
  }catch{return false}
}
