import {canonical,limit} from '../economy/ledger.ts'
import {validate} from '../feature-modules/storage.ts'
import {boundary,day,iso} from '../game-clock/calendar.ts'

export const note=2000
export const machine={withdrawal:40_000,daily:100_000,notes:400*note,float:400_000,settlement:800_000}
export const drawer={float:100_000,settlement:800_000}
export const fees={foreign:200,private:350}

const kinds=['deposit','withdraw','purchase','order','move','send','bill','repay','refund','mandate','payout'] as const
export type Kind=typeof kinds[number]
export type Line='overdraft'|'credit'
export type Terms={producer:string,serial:number,actor:string,owner:string,kind:Kind,
  terminal:string,account:string,cents:number,card?:string,
  /** How a card was read, the shop's order, the account paid, a contact's name, an invoice, a debt or the sale being refunded. */
  entry?:'tap'|'insert',order?:string,to?:string,alias?:string,bill?:string,line?:Line,sale?:number}
const channels=['atm','teller','merchant','remote'] as const
export type Channel=typeof channels[number]
export type Outcome={terms:Terms,channel:Channel,fee:number,instant:number,sequence:number,unlawful?:true,case?:string,
  borrowed?:{line:Line,cents:number}}
export type Holder={person:string,age:number|null,guardian?:string,institution:string,chequing:string,savings:string,cash:string,
  overdraft?:true,receive?:'savings'}
export type Card={id:string,person:string,kind:'debit'|'credit',issue:number,version:number,account:string,branch:string,
  status:'awaiting'|'active'|'locked'|'cancelled'}
export type Notice={subject:string,sequence:number}
/** Interest state after the last closed midnight. Interest that cannot fit yet waits in unposted. */
export type Accrual={person:string,kind:'savings'|Line,closed:string,rest:number,serial:number,unposted?:string}
export type Alert={id:string,subject:string,kind:'statement'|'overdue',line:Line,cents:number,date:string}|
  {id:string,subject:string,kind:'card',card:string,status:Card['status'],date:string}|
  /** Someone tried to use this person's card and was refused. */
  {id:string,subject:string,kind:'access',card:string,reason:string,terminal:string,date:string}
/** Permission for one named operator to collect up to a set amount each time, before an exclusive end. */
export type Mandate={id:string,person:string,merchant:string,agreement:string,cents:number,end:number}
/** One robbery. It closes a machine, or a whole branch, until all three steps are done. */
export type Incident={case:string,terminal:string,branch:string,whole?:true,act:string,instant:number,city:string,address:string,entrance:string,level:number,
  sources:string[],report:'pending'|'accepted'|'withdrawn',steps:('clearance'|'repair'|'reconciliation')[]}
export type Data={sources:[string,number,number][],holders:Holder[],cards:Card[],outcomes:Outcome[],notices:Notice[],
  accruals?:Accrual[],alerts?:Alert[],mandates?:Mandate[],incidents?:Incident[],
  /** Cards whose owner knows they are gone and has not yet reached the bank. */
  losses?:string[]}

export function check(ok:unknown,reason='invalid'):asserts ok{if(!ok)throw Error(reason)}
export const text=(s:unknown):s is string=>typeof s==='string'&&!!s.trim()
export const whole=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>Number.isSafeInteger(n)&&(n as number)>=min&&(n as number)<=max
export const event=(t:{producer:string,serial:number})=>JSON.stringify([t.producer,t.serial])
const toronto=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'})
export const dateOf=(instant:number)=>toronto.format(instant)
export const following=(date:string)=>iso(Date.parse(date)/day+1)
export const nextDay=(date:string)=>boundary(following(date),0)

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
  return !!t&&only(t,'producer serial actor owner kind terminal account cents card entry order to alias bill line sale')&&
    [t.producer,t.actor,t.owner,t.terminal,t.account].every(text)&&whole(t.serial,1)&&
    kinds.includes(t.kind)&&whole(t.cents,1,limit)&&[t.card,t.order,t.to,t.alias,t.bill].every(v=>v===undefined||text(v))&&
    (t.kind==='purchase'?['tap','insert'].includes(t.entry!):t.entry===undefined)&&(!['purchase','order'].includes(t.kind)||text(t.card))&&(t.kind!=='mandate'||text(t.order))&&
    (!['move','send'].includes(t.kind)||text(t.to))&&(t.kind!=='bill'||text(t.bill))&&
    (t.kind==='repay'?['overdraft','credit'].includes(t.line!):t.line===undefined)&&(t.kind==='refund'?whole(t.sale,1):t.sale===undefined)
}
export function validOutcome(o:Outcome){
  return !!o&&only(o,'terms channel fee instant sequence unlawful case borrowed')&&validTerms(o.terms)&&channels.includes(o.channel)&&
    [0,fees.foreign,fees.private].includes(o.fee)&&Number.isSafeInteger(o.instant)&&Math.abs(o.instant)<=8.64e15&&
    whole(o.sequence,1)&&(!('unlawful' in o)||o.unlawful===true)&&
    (o.case===undefined||text(o.case))&&(!o.borrowed||['overdraft','credit'].includes(o.borrowed.line)&&whole(o.borrowed.cents,1,limit))
}
/** People told about an operation: its account owner, and whoever a transfer paid. */
export const concerns=({terms:t}:Outcome)=>[t.owner,...(t.kind==='send'?[JSON.parse(t.to!)[0] as string]:[])]
export function accepts(value:unknown){
  try{
    validate(value)
    const d=value as Data
    check(only(d,'sources holders cards outcomes notices accruals alerts mandates incidents losses'))
    check([d.sources,d.holders,d.cards,d.outcomes,d.notices].every(Array.isArray))
    const unique=(rows:unknown[])=>check(new Set(rows).size===rows.length)
    unique(d.sources.map(s=>s[0]))
    for(const s of d.sources)check(s.length===3&&text(s[0])&&whole(s[1],1)&&whole(s[2]))
    const holders=new Map(d.holders.map(h=>[h.person,h]))
    unique(d.holders.map(h=>h.person))
    unique(d.holders.flatMap(h=>[h.chequing,h.savings,h.cash]))
    for(const h of d.holders){
      check(only(h,'person age guardian institution chequing savings cash overdraft receive')&&text(h.person)&&text(h.institution))
      check((h.age===null||whole(h.age,0,150))&&(h.guardian===undefined||text(h.guardian))&&
        (h.overdraft===undefined||h.overdraft===true)&&(h.receive===undefined||h.receive==='savings'))
      for(const [id,kind] of [[h.chequing,'chequing'],[h.savings,'savings'],[h.cash,'cash']]){
        const a=JSON.parse(id)
        check(a.length===3&&a[0]===h.person&&a[1]===kind&&text(a[2]))
      }
    }
    unique(d.cards.map(c=>c.id))
    unique(d.cards.filter(c=>c.status!=='cancelled').map(c=>c.person+'\n'+c.kind))
    for(const c of d.cards)check(only(c,'id person kind issue version account branch status')&&['debit','credit'].includes(c.kind)&&
      whole(c.issue,1)&&whole(c.version,1)&&text(c.id)&&text(c.branch)&&holders.has(c.person)&&
      (c.kind==='debit'?holders.get(c.person)!.chequing===c.account:JSON.parse(c.account)[1]==='clearing')&&
      ['awaiting','active','locked','cancelled'].includes(c.status))
    unique(d.outcomes.map(o=>event(o.terms)));unique(d.outcomes.map(o=>o.sequence))
    for(const o of d.outcomes){
      const h=holders.get(o.terms.owner)
      check(validOutcome(o)&&h&&[h.chequing,h.savings].includes(o.terms.account))
    }
    unique(d.notices.map(n=>n.subject+'\n'+n.sequence))
    const parties=new Map(d.outcomes.map(o=>[o.sequence,concerns(o)]))
    for(const n of d.notices)check(only(n,'subject sequence')&&parties.get(n.sequence)?.includes(n.subject))
    const {accruals=[],alerts=[]}=d
    unique(accruals.map(a=>a.person+'\n'+a.kind));unique(alerts.map(a=>a.id))
    for(const a of accruals)check(only(a,'person kind closed rest serial unposted')&&holders.has(a.person)&&
      ['savings','overdraft','credit'].includes(a.kind)&&iso(Date.parse(a.closed)/day)===a.closed&&whole(a.rest,0,3_649_999)&&whole(a.serial)&&
      (a.unposted===undefined||a.kind==='savings'&&/^[1-9]\d*$/.test(a.unposted)))
    for(const a of alerts)check(only(a,'id subject kind line cents date card status reason terminal')&&text(a.id)&&holders.has(a.subject)&&text(a.date)&&
      (a.kind==='card'?text(a.card):a.kind==='access'?[a.card,a.reason,a.terminal].every(text):['statement','overdue'].includes(a.kind)&&whole(a.cents,1)))
    const {mandates=[],incidents=[],losses=[]}=d,ids=new Set(d.cards.map(c=>c.id))
    unique(mandates.map(m=>m.id));unique(incidents.map(i=>i.case));unique(losses)
    for(const m of mandates)check(only(m,'id person merchant agreement cents end')&&[m.id,m.merchant,m.agreement].every(text)&&
      holders.has(m.person)&&whole(m.cents,1,limit)&&whole(m.end))
    for(const i of incidents)check(only(i,'case terminal branch whole act instant city address entrance level sources report steps')&&
      [i.case,i.terminal,i.branch,i.act,i.city,i.address,i.entrance,...i.sources].every(text)&&whole(i.instant)&&Number.isSafeInteger(i.level)&&
      (i.whole===undefined||i.whole===true)&&['pending','accepted','withdrawn'].includes(i.report)&&new Set(i.steps).size===i.steps.length&&
      i.steps.every(s=>['clearance','repair','reconciliation'].includes(s)))
    check(losses.every(c=>ids.has(c)))
    return true
  }catch{return false}
}
