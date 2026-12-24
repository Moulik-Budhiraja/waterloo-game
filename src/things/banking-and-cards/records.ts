import {canonical,limit} from '../economy/ledger.ts'
import {validate} from '../feature-modules/storage.ts'
import {boundary,day,iso} from '../game-clock/calendar.ts'

export const note=2000
export const machine={withdrawal:40_000,daily:100_000,notes:400*note,float:400_000,settlement:800_000}
export const drawer={float:100_000,settlement:800_000}
export const fees={foreign:200,private:350}

export type Terms={producer:string,serial:number,actor:string,owner:string,kind:'deposit'|'withdraw',
  terminal:string,account:string,cents:number,card?:string}
export type Outcome={terms:Terms,channel:'atm'|'teller',fee:number,instant:number,sequence:number,unlawful?:true}
export type Holder={person:string,age:number|null,guardian?:string,institution:string,chequing:string,savings:string,cash:string}
export type Card={id:string,person:string,kind:'debit',issue:number,version:number,account:string,branch:string,
  status:'awaiting'|'active'|'locked'|'cancelled'}
export type Notice={subject:string,sequence:number}
export type Data={sources:[string,number,number][],holders:Holder[],cards:Card[],outcomes:Outcome[],notices:Notice[]}

export function check(ok:unknown,reason='invalid'):asserts ok{if(!ok)throw Error(reason)}
export const text=(s:unknown):s is string=>typeof s==='string'&&!!s.trim()
export const whole=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>Number.isSafeInteger(n)&&(n as number)>=min&&(n as number)<=max
export const event=(t:{producer:string,serial:number})=>JSON.stringify([t.producer,t.serial])
const toronto=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'})
export const dateOf=(instant:number)=>toronto.format(instant)
export const nextDay=(date:string)=>boundary(iso(Date.parse(date)/day+1),0)

/** 53 bit digest, enough to notice that a source changed its rows without raising its revision. */
export function digest(value:unknown){
  let a=0xdeadbeef,b=0x41c6ce57
  for(const c of canonical(value)){
    const n=c.codePointAt(0)!
    a=Math.imul(a^n,2654435761);b=Math.imul(b^n,1597334677)
  }
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909)
  b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909)
  return 4294967296*(2097151&b)+(a>>>0)
}

const only=(row:object,names:string)=>Object.keys(row).every(k=>names.split(' ').includes(k))
export function validTerms(t:Terms){
  return !!t&&only(t,'producer serial actor owner kind terminal account cents card')&&
    [t.producer,t.actor,t.owner,t.terminal,t.account].every(text)&&whole(t.serial,1)&&
    ['deposit','withdraw'].includes(t.kind)&&whole(t.cents,1,limit)&&(!('card' in t)||text(t.card))
}
export function validOutcome(o:Outcome){
  return !!o&&only(o,'terms channel fee instant sequence unlawful')&&validTerms(o.terms)&&['atm','teller'].includes(o.channel)&&
    [0,fees.foreign,fees.private].includes(o.fee)&&Number.isSafeInteger(o.instant)&&Math.abs(o.instant)<=8.64e15&&
    whole(o.sequence,1)&&(!('unlawful' in o)||o.unlawful===true)
}
export function accepts(value:unknown){
  try{
    validate(value)
    const d=value as Data
    check(only(d,'sources holders cards outcomes notices'))
    check([d.sources,d.holders,d.cards,d.outcomes,d.notices].every(Array.isArray))
    const unique=(rows:unknown[])=>check(new Set(rows).size===rows.length)
    unique(d.sources.map(s=>s[0]))
    for(const s of d.sources)check(s.length===3&&text(s[0])&&whole(s[1],1)&&whole(s[2]))
    const holders=new Map(d.holders.map(h=>[h.person,h]))
    unique(d.holders.map(h=>h.person))
    unique(d.holders.flatMap(h=>[h.chequing,h.savings,h.cash]))
    for(const h of d.holders){
      check(only(h,'person age guardian institution chequing savings cash')&&text(h.person)&&text(h.institution))
      check((h.age===null||whole(h.age,0,150))&&(h.guardian===undefined||text(h.guardian)))
      for(const [id,kind] of [[h.chequing,'chequing'],[h.savings,'savings'],[h.cash,'cash']]){
        const a=JSON.parse(id)
        check(a.length===3&&a[0]===h.person&&a[1]===kind&&text(a[2]))
      }
    }
    unique(d.cards.map(c=>c.id))
    unique(d.cards.filter(c=>c.status!=='cancelled').map(c=>c.person+'\n'+c.kind))
    for(const c of d.cards)check(only(c,'id person kind issue version account branch status')&&c.kind==='debit'&&
      whole(c.issue,1)&&whole(c.version,1)&&text(c.id)&&text(c.branch)&&holders.get(c.person)?.chequing===c.account&&
      ['awaiting','active','locked','cancelled'].includes(c.status))
    unique(d.outcomes.map(o=>event(o.terms)));unique(d.outcomes.map(o=>o.sequence))
    for(const o of d.outcomes){
      const h=holders.get(o.terms.owner)
      check(validOutcome(o)&&h&&[h.chequing,h.savings].includes(o.terms.account))
    }
    unique(d.notices.map(n=>n.sequence))
    const owners=new Map(d.outcomes.map(o=>[o.sequence,o.terms.owner]))
    for(const n of d.notices)check(only(n,'subject sequence')&&owners.get(n.sequence)===n.subject)
    return true
  }catch{return false}
}
