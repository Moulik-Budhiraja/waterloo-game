import {integer,key} from '../game-clock/calendar.ts'
import {ascii,type Section,type Site} from './source.ts'

export type Sitting={date:string,start:number,end?:number,emergency?:boolean}
export type Notice={
  id:string,sections:string[],source:string,issued:string,cohorts?:string[],writers?:string[],
  status?:'cancelled'|'exempt',when?:Sitting,venues?:string[]
}
export type Layout={room:string,source:string,issued:string,rows?:number[],fixed?:boolean,pac?:'GYM'|'AA'}
export type Finals={layouts:Layout[],notices?:Notice[],estimate?:boolean}
export type Paper={id:string,site:Site,parts:{s:Section,count:number}[],count:number,notice?:Notice}
export type Block={
  paper:string,section:string,origin:Site,changedSite:boolean,
  // [from, until) within the section, [first, limit) within the reservation.
  from:number,until:number,first:number,limit:number,venue:string,zone:number|null,
  verified:boolean,source:string,issued:string,estimated:boolean
}
export const starts=[540,750,960,1170] as const
export const pac=[104,107,108,108,95,95,120,120,66,72] as const
export function evidence(row:{source:string,issued:string}){
  if(!row.source?.trim())throw Error('Missing exam source')
  key(row.issued)
}

// A paper is a writer group, not one sitting per lecture, lab or recurrence.
// Explicit notices consume their sections first, including exemptions. A
// Held With row alone documents joint teaching, not necessarily a joint final.
export function papers(sections:Section[],spec:Finals){
  const available=new Map(sections.map(s=>[s.key,s]))
  const ids=new Set<string>(),result:Paper[]=[]
  function add(id:string,rows:Section[],notice?:Notice){
    if(!id||!rows.length||ids.has(id))throw Error('Duplicate or empty paper '+id)
    ids.add(id)
    rows.sort((a,b)=>ascii(a.key,b.key))
    const totals=new Map<string,number>()
    const parts=rows.map(s=>{
      const count=integer(s.total??s.cap!,0,Number.MAX_SAFE_INTEGER)
      if(s.sharedTotal){
        const seen=totals.get(s.sharedTotal)
        if(seen!==undefined&&seen!==count)throw Error('Contradictory exam total '+s.sharedTotal)
        totals.set(s.sharedTotal,count)
        if(seen!==undefined)return {s,count:0}
      }
      return {s,count}
    })
    const count=integer(parts.reduce((n,p)=>n+p.count,0),0,Number.MAX_SAFE_INTEGER)
    if(count&&!notice?.status)result.push({id,parts,count,notice,site:rows.every(s=>s.site==='Kitchener')?'Kitchener':'Waterloo'})
  }
  for(const notice of spec.notices??[]){
    evidence(notice)
    if(notice.status&&!['cancelled','exempt'].includes(notice.status))throw Error('Invalid exam status')
    for(const keys of [notice.venues,notice.cohorts,notice.writers]){
      if(keys&&(keys.some(k=>!k)||new Set(keys).size!==keys.length))throw Error('Duplicate exam reference '+notice.id)
    }
    add(notice.id,notice.sections.map(k=>{
      const s=available.get(k)
      if(!s)throw Error('Unknown or repeated exam section '+k)
      available.delete(k)
      return s
    }),notice)
  }
  const courses=new Map<string,Section[]>()
  if(spec.estimate!==false)for(const s of available.values()){
    if(s.component!=='LEC'||!s.patterns.length)continue
    const id=[s.term,s.subject,s.catalogue].join('/')
    if(!courses.has(id))courses.set(id,[])
    courses.get(id)!.push(s)
  }
  for(const [id,rows] of courses)add(id,rows)
  return result.sort((a,b)=>b.count-a.count||ascii(a.id,b.id))
}
