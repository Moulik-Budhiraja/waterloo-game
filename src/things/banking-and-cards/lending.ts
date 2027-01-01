import {account,limit,type Economy,type Leg,type Receipt} from '../economy/thing.ts'
import type {BankTerms} from '../economy/accounts.ts'
import {boundary} from '../game-clock/calendar.ts'
import {check,dateOf,event,following,type Accrual,type Alert,type Holder,type Line,type Terms} from './records.ts'

/** Chosen game terms. Rates are in hundredths of a percent a year. */
export const lines={overdraft:{limit:50_000,rate:2190},credit:{limit:200_000,rate:1999}}
export const taps={each:25_000,total:50_000}
export const sends=300_000
const rates={savings:200,overdraft:lines.overdraft.rate,credit:lines.credit.rate}
export const divisor=3_650_000

/** One day of interest in whole cents, and the fraction to carry into the next day. */
export function accrue(cents:number,rate:number,rest:number){
  const n=cents*rate+rest
  return [Math.floor(n/divisor),n%divisor]
}
/** The start of a day in the month after a date. */
export function nextMonth(date:string,on:number){
  const [year,month]=date.split('-').map(Number)
  return boundary(new Date(Date.UTC(year,month,on)).toISOString().slice(0,10),0)
}
export const lineId=(h:Holder,line:Line)=>account(h.institution,'clearing',line+':'+h.person)
export const interestId=(h:Holder,line:Line)=>account(h.institution,'clearing','interest:'+line+':'+h.person)
const savingsId=(h:Holder)=>account(h.institution,'clearing','savings')

/** What a person still owes on one line. Economy keeps every advance and interest charge as a bill. */
export function debt(economy:Economy,h:Holder,line:Line,at:number){
  const main=lineId(h,line),fees=interestId(h,line)
  const bills=economy.balance(main)==='missing'?[]:(economy.obligations(h.person,at)
    .filter(i=>i.remaining&&!i.void&&[main,fees].includes(i.creditor)).sort((a,b)=>a.links[0]-b.links[0]))
  const owed=(creditor:string)=>bills.reduce((n,i)=>n+(i.creditor===creditor?i.remaining:0),0)
  const principal=owed(main),interest=owed(fees)
  return {bills,principal,interest,room:Math.max(0,lines[line].limit-principal-interest),overdue:bills.some(i=>at>=i.due)}
}
export type Debt=ReturnType<typeof debt>
/** The loan that completes a payment, as a bill owed to the bank. */
export function advance(h:Holder,line:Line,terms:Terms,cents:number,at:number){
  const issue:NonNullable<BankTerms['issue']>=[{creditor:lineId(h,line),debtor:h.chequing,event:'advance/'+event(terms),
    due:nextMonth(dateOf(at),line==='credit'?22:1),city:'Waterloo',charge:{cents}}]
  return {issue,leg:[lineId(h,line),-cents] as [string,number]}
}
/** Interest first, then the oldest loan. */
export function allocate(d:Debt,main:string,cents:number){
  const pay:[string,number][]=[]
  let left=cents,interest=0
  for(const i of [...d.bills.filter(i=>i.creditor!==main),...d.bills.filter(i=>i.creditor===main)]){
    const n=Math.min(left,i.remaining)
    if(!n)break
    pay.push([i.id,n]);left-=n
    if(i.creditor!==main)interest+=n
  }
  return {pay,interest}
}

type Close={h:Holder,at:number,cents:number,row:Accrual}
const producer=(a:Accrual)=>'banking-and-cards/close/'+a.person+'/'+a.kind
/** False for closes posted to a wallet that was lost. Its replacement counts from the start. */
export const posted=(economy:Economy,a:Accrual)=>!a.serial||economy.receipt(producer(a),a.serial)!=='missing'
/** The last close this receipt recorded, if it is one. */
export function closed(economy:Economy,a:Accrual):Accrual|undefined{
  const r=economy.receipt(producer(a),a.serial+1)
  if(typeof r==='string')return
  const row=JSON.parse(r.request.input.names![0][1]) as Accrual
  check(row.person===a.person&&row.kind===a.kind&&row.serial===a.serial+1)
  return row
}
export const releaseClose=(economy:Economy,a:Accrual,serial:number)=>{if(serial>0)economy.ack(producer(a),serial)}

/** Every Toronto midnight from the last close to today, for one person's account or line. Nothing is posted here. */
export function due(economy:Economy,h:Holder,a:Accrual,now:number){
  const today=dateOf(now),row={...a},closes:Close[]=[],alerts:Alert[]=[]
  const rate=rates[a.kind],saving=a.kind==='savings'
  let held=saving?Number(economy.balance(h.savings)):0
  const main=saving?'':lineId(h,a.kind as Line)
  const owed=saving?[]:debt(economy,h,a.kind as Line,now).bills.map(({creditor,due,remaining})=>({main:creditor===main,due,remaining}))
  if(saving?!held&&!a.unposted:!owed.length)return {row:{...row,closed:today},closes,alerts}
  while(row.closed<today){
    const date=row.closed=following(row.closed),at=boundary(date,0)
    // Credit is free until its due day has ended. An overdraft costs from its first night.
    const base=saving?held:owed.reduce((n,i)=>n+(i.main&&(a.kind==='overdraft'||i.due<at)?i.remaining:0),0)
    const [whole,rest]=accrue(base,rate,row.rest)
    row.rest=rest
    const total=BigInt(row.unposted??0)+BigInt(whole)
    if(total&&(!saving||total<=BigInt(limit-held))){
      const cents=Number(total)
      delete row.unposted
      row.serial++;held+=cents
      if(!saving)owed.push({main:false,due:nextMonth(date,1),remaining:cents})
      closes.push({h,at,cents,row:{...row}})
    }else if(total)row.unposted=String(total)
    const note=(kind:'statement'|'overdue',cents:number)=>{
      if(cents)alerts.push({id:[kind,a.kind,a.person,date].join('/'),subject:a.person,kind,line:a.kind as Line,cents,date})
    }
    if(a.kind==='credit'&&date.endsWith('-01'))note('statement',statement(owed,date))
    note('overdue',owed.reduce((n,i)=>n+(i.due===at?i.remaining:0),0))
  }
  return {row,closes,alerts}
}
/** Credit purchases on the latest monthly statement that are still unpaid. */
export function statement(owed:{main:boolean,due:number,remaining:number}[],date:string){
  const last=boundary(date.slice(0,8)+'22',0)
  return owed.reduce((n,i)=>n+(i.main&&i.due<=last?i.remaining:0),0)
}
/** The ledger postings for a run of closes, oldest first. */
export function postings(closes:Close[],revision:(id:string)=>number):Receipt['request'][]{
  const moved=new Map<string,number>()
  const leg=(id:string,cents:number):Leg=>{
    const n=moved.get(id)??revision(id)
    moved.set(id,n+1)
    return {id,cents,revision:n}
  }
  return [...closes].sort((a,b)=>a.at-b.at).map(({h,at,cents,row})=>{
    const envelope={producer:producer(row),serial:row.serial,actor:h.institution,reason:'interest',place:'offsite',instant:at,
      names:[['banking-and-cards',JSON.stringify(row)]] as [string,string][]}
    if(row.kind==='savings')return {kind:'transfer',input:{...envelope,legs:[leg(savingsId(h),-cents),leg(h.savings,cents)]}}
    const creditor=interestId(h,row.kind)
    return {kind:'business',input:{...envelope,expected:[creditor,h.chequing].map((id):[string,number]=>[id,moved.get(id)??revision(id)]),
      op:{type:'issue',value:{creditor,debtor:h.chequing,event:['interest',row.kind,row.person,row.closed].join('/'),
        due:nextMonth(row.closed,1),city:'Waterloo',charge:{cents}}}}}
  })
}
/** Issuer accounts that a run of closes needs open first. */
export const issuers=(closes:Close[])=>new Set(closes.map(({h,row})=>row.kind==='savings'?savingsId(h):interestId(h,row.kind)))
