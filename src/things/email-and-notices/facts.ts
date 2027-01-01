import {max,min} from '../game-clock/calendar.ts'

// What a sender published. Instants are game-clock milliseconds, money is cents.
// A letter's wording is made from these on screen and never saved.
const fields={
  course:{course:['paths'],room:'text',previous:'text?',start:'instant',end:'instant'},
  interview:{employer:'text',role:['kitchen'],application:'text',site:'text?'},
  hire:{employer:'text',role:['kitchen'],site:'text?',cents:'cents',lessons:'count'},
  cover:{employer:'text',role:['till'],site:'text?',cents:'cents',lead:'flag',start:'instant',end:'instant',until:'instant'}
} as const
type Kind='text'|'text?'|'instant'|'cents'|'count'|'flag'|readonly string[]
type Value<K>=K extends readonly (infer V)[]?V:K extends 'text'|'text?'?string:K extends 'flag'?boolean:number
type Details<F>={[K in keyof F as F[K] extends 'text?'?never:K]:Value<F[K]>}&{[K in keyof F as F[K] extends 'text?'?K:never]?:string}
export type Category=keyof typeof fields
type Address={authority:string,occurrence:string,purpose:string,recipient:'player',revision:number,effective:number}
export type Fact={[C in Category]:Address&{category:C}&Details<typeof fields[C]>}[Category]

export const categories=Object.keys(fields) as Category[]
export const instant=(t:unknown):t is number=>Number.isSafeInteger(t)&&(t as number)>=min&&(t as number)<=max
export const count=(n:unknown):n is number=>Number.isSafeInteger(n)&&(n as number)>=0
const text=(v:unknown)=>typeof v==='string'&&!!v.trim()&&v.length<=160
function suits(kind:Kind,v:unknown){
  if(typeof kind!=='string')return kind.includes(v as string)
  if(kind==='text?')return v===undefined||text(v)
  return kind==='text'?text(v):kind==='flag'?typeof v==='boolean':kind==='instant'?instant(v):count(v)
}
export function valid(raw:unknown):raw is Fact{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return false
  const {authority,occurrence,purpose,recipient,revision,effective,category,...details}=raw as Record<string,unknown>
  if(![authority,occurrence,purpose].every(text)||recipient!=='player'||!count(revision)||!revision||!instant(effective)||
    typeof category!=='string'||!Object.hasOwn(fields,category))return false
  const shape=fields[category as Category] as Record<string,Kind>
  return Object.entries(shape).every(([k,kind])=>suits(kind,details[k]))&&Object.keys(details).every(k=>Object.hasOwn(shape,k))&&
    !(instant(details.start)&&instant(details.end)&&details.end<=details.start)
}

/** One notice, whichever revision of it a letter carries. */
export const notice=(f:Fact)=>JSON.stringify([f.authority,f.occurrence,f.purpose,f.recipient])
export const canonical=(f:Fact)=>JSON.stringify(Object.entries(f).filter(([,v])=>v!==undefined).sort(([a],[b])=>a<b?-1:1))
const order=(a:string,b:string)=>a<b?-1:a>b?1:0
export const issued=(a:Fact,b:Fact)=>a.effective-b.effective||order(a.authority,b.authority)||order(a.occurrence,b.occurrence)||
  order(a.purpose,b.purpose)||a.revision-b.revision
