import {canonical,owner,Shortfall,type Envelope,type Ledger,type Leg,type Authorize,type Transfer} from './ledger.ts'
import {validRow,amount,check,text,round,prices,type Quote,type Key,type Row} from './prices.ts'
import {boundary,key,integer,iso,day} from '../game-clock/calendar.ts'
import type {Request} from '../inventory-and-ownership/index.ts'

type Parties={debtor:string,creditor:string}
type Meter={instant:number,litres:number}
type Charge={cents:number}|{usage:Meter[]}|{fine:Key,offence:number}
export type Issue=Parties & {event:string,due:number,city:string,charge:Charge,linked?:string,terms?:string}
export type Pay={invoice:string,source:string,cents:number,credential?:string}
export type Adjust={invoice:string,decision:'dispute'|'uphold'|'reduce'|'void',cents?:number}
type Mandate={contract:string,enabled:boolean,credential?:string}
export type Schedule=Parties & {contract:string,city:string,anchor:string,minute:number,months:number,end:number,
  cents?:number,price?:Row,readings?:[string,Meter[]][],mandate?:Mandate,prepaidLast?:number}
export type Work={worker:string,employer:string,contract:string,shift:string,start:number,end:number,
  rate?:number,student?:boolean,premium?:number,final?:boolean,fee?:number,expense?:{id:string,cents:number},
  deductions?:{id:string,cents:number}[]}
export type Sale={quote:Quote,contact:boolean,delivery?:Request}
export type Operation={type:'issue',value:Issue}|{type:'pay',value:Pay}|{type:'adjust',value:Adjust}|
  {type:'work',value:Work}|{type:'schedule',value:Schedule}|{type:'mandate',value:Mandate}|
  {type:'sale',value:Sale}|{type:'period',value:{contract:string,date:string,usage?:Meter[]}}
export type Command=Envelope & {op:Operation,expected:[string,number][]}
export type Invoice=Issue & {id:string,original:number,remaining:number,paid:number,reduced:number,
  disputed:boolean,void:boolean,links:number[],currency:'CAD',reason:string,items:number[]}
type Shift={numerator:string,recognized:number,closed:boolean,terms:string}
type Plan=Schedule & {cursor:number,missing:string[],agent:string}
export function book(){
  return {bills:new Map<string,Invoice>(),plans:new Map<string,Plan>(),shifts:new Map<string,Shift>(),
    intervals:new Map<string,[number,number][]>(),expenses:new Set<string>(),credits:new Set<number>()}
}
export const eventId=(creditor:string,event:string)=>JSON.stringify([owner(creditor),event])
const change=boundary('2026-10-01',0)
const first=boundary('2025-10-01',0)
const tariff=boundary('2027-01-01',0)
export const sources={
  wage:'https://uwaterloo.ca/human-resources/news/minimum-wage-changes-effective-october-1-2026',
  utility:'https://www.kitchenerutilities.ca/billing-rates/rates/water-and-sewer-rates',
  next:'https://www.kitchenerutilities.ca/news/posts/new-water-sewer-and-stormwater-rates-effective-january-1-2027/'
}
export function usageLines(m:Meter){
  integer(m.instant);check(m.instant>=boundary('2026-01-01',0)&&m.instant<boundary('2028-01-01',0),'missing')
  const litres=BigInt(amount(m.litres,0,1e9))
  return (m.instant<tariff?[30253n,40049n]:[32159n,43293n]).map(rate=>round(litres*rate,100000n))
}
export function period(s:Schedule,n:number){
  const [year,month,date]=s.anchor.split('-').map(Number)
  const monthIndex=month-1+n*s.months
  const last=new Date(Date.UTC(year,monthIndex+1,0)).getUTCDate()
  const local=iso(Date.UTC(year,monthIndex,Math.min(date,last))/day)
  return {date:local,due:boundary(local,s.minute)}
}
export function occurrences(plans:Map<string,Plan>,through:number){
  const rows:{contract:string,date:string,due:number}[]=[]
  for(const s of plans.values()){
    for(let i=s.cursor;;i++){
      const p=period(s,i)
      if(p.due>through||p.due>=s.end)break
      rows.push({...p,contract:s.contract})
    }
  }
  return rows.sort((a,b)=>a.due-b.due||(a.contract<b.contract?-1:a.contract>b.contract?1:0))
}
// Replay uses the historical quote and the positions immediately before this entry.
// Discard the private book on any failure, including a later leg authorization.
export function prepare(l:Ledger,c:Command,authorize:Authorize){
  const b=structuredClone(l.book),seq=l.sequence+1,op=c.op,legs:Leg[]=[]
  check(c.expected.every(pair=>Array.isArray(pair)&&pair.length===2))
  const revisions=new Map(c.expected)
  check(Array.isArray(c.expected)&&revisions.size===c.expected.length)
  for(const [id,n] of revisions)check(l.positions.get(id)?.revision===n&&Number.isSafeInteger(n),'stale')
  function position(id:string){
    const p=l.positions.get(id);check(p,'missing')
    check(revisions.get(id)===p.revision,'stale')
    return p
  }
  function issuer(id:string){
    position(id)
    check(authorize(c,id,'issue'),'unauthorized')
  }
  function move(from:string,to:string,n:number,credential?:string){
    check(from!==to)
    if(!amount(n))return
    legs.push({id:from,cents:-n,revision:position(from).revision,...(credential?{credential}:{})},
      {id:to,cents:n,revision:position(to).revision})
  }
  function issue(v:Issue){
    const {creditor,debtor,event,due,charge,city}=v
    check([city,event].every(text)&&creditor!==debtor)
    integer(due);position(creditor);position(debtor)
    if(v.linked)check(b.bills.has(v.linked),'missing')
    check(v.terms===undefined||text(v.terms))
    const id=eventId(creditor,event)
    check(!b.bills.has(id),'conflict')
    check(['cents','usage','fine'].filter(k=>Object.hasOwn(charge,k)).length===1)
    let items:number[]
    if('usage' in charge){
      check(city==='Kitchener'&&charge.usage.length,'missing')
      items=charge.usage.flatMap(usageLines)
    }else if('fine' in charge){
      const row=prices(()=>{}).price(charge.fine,integer(charge.offence))
      check(row!=='missing'&&row.city===city&&row.channel==='parking','missing')
      items=[row.cents]
    }else items=[amount(charge.cents,1)]
    const original=items.reduce((n,x)=>amount(n+x),0)
    const bill:Invoice={...v,id,items,original,remaining:original,paid:0,reduced:0,disputed:false,void:false,links:[seq],currency:'CAD',reason:c.reason}
    b.bills.set(id,bill)
    return bill
  }
  let gross=0
  switch(op.type){
    case 'sale':{
      const {quote:q,contact,delivery}=op.value,{tender:t,total}=q
      check(contact===true,'interrupted')
      const rows=[...new Map(q.lines.map(x=>[canonical(x.row),x.row])).values()]
      check(canonical(prices(()=>{},rows).quote(q.basket,t,c.instant))===canonical(q),'stale')
      const source=position(t.source),till=position(t.till)
      check(total>0&&c.rounding===q.rounding&&c.tax===q.tax)
      if(source.cents<q.presented&&JSON.parse(t.source)[1]!=='clearing')throw new Shortfall(source.cents,q.presented)
      if(till.cents<q.change)throw Error('change')
      if(delivery){
        check(delivery.sale?.seller===q.basket.merchant&&delivery.sale.buyer===c.actor&&delivery.sale.cents===total&&
          delivery.sale.currency==='CAD'&&delivery.actor===delivery.sale.seller&&delivery.receipt==='economy'&&
          delivery.changes.length&&delivery.changes.every(x=>x.kind==='sell'&&text(x.id))&&
          delivery.minute===Math.floor(c.instant/60000),'delivery')
      }
      move(t.source,t.till,total,t.credential)
      break
    }
    case 'issue':issuer(op.value.creditor);issue(op.value);break
    case 'pay':{
      const p=op.value,i=b.bills.get(p.invoice)
      check(i,'missing');check(!i.disputed,'disputed')
      move(p.source,i.creditor,amount(p.cents,1,i.remaining),p.credential)
      i.paid+=p.cents;i.remaining-=p.cents;i.links.push(seq)
      break
    }
    case 'adjust':{
      const a=op.value,i=b.bills.get(a.invoice)
      check(i,'missing');check(!i.void)
      issuer(a.decision==='dispute'?i.debtor:i.creditor)
      if(a.decision==='dispute'){check(!i.disputed&&i.remaining);i.disputed=true}
      else{
        if(a.decision==='uphold')check(i.disputed)
        else{
          check(a.decision==='void'||a.decision==='reduce')
          const n=a.decision==='void'?i.original-i.reduced:amount(a.cents!,1,i.original-i.reduced)
          let excess=Math.max(0,n-i.remaining)
          for(const ref of [...i.links].reverse()){
            if(!excess)break
            const old=l.bySequence.get(ref)!
            if(old.request.kind!=='business'||old.request.input.op.type!=='pay')continue
            const p=old.request.input.op.value
            const refund=Math.min(p.cents,excess)
            move(i.creditor,p.source,refund);i.paid-=refund;excess-=refund
          }
          check(!excess)
          i.remaining=Math.max(0,i.remaining-n);i.reduced+=n;i.void=a.decision==='void'
        }
        i.disputed=false
      }
      i.links.push(seq);break
    }
    case 'work':{
      const w=op.value,{worker,employer,contract,shift,start,end}=w
      issuer(employer);position(worker)
      check(text(contract)&&text(shift)&&worker!==employer&&end>=start&&end<=c.instant&&integer(start)%1000===0&&integer(end)%1000===0)
      const id=canonical([owner(worker),contract,shift])
      const terms=canonical([worker,employer,w.rate??0,w.student??false,w.premium??0])
      const s=b.shifts.get(id)??{numerator:'0',recognized:0,closed:false,terms}
      if(!w.expense)check(s.terms===terms&&!s.closed,'closed')
      const intervals=b.intervals.get(owner(worker))??[]
      let numerator=BigInt(s.numerator)
      if(w.final!==undefined)check(typeof w.final==='boolean')
      if(w.expense){
        check(!w.deductions?.length)
        check(text(w.expense.id)&&!b.expenses.has(w.expense.id)&&start===end&&w.fee===undefined)
        b.expenses.add(w.expense.id);gross=amount(w.expense.cents,1)
      }else{
        if(w.fee!==undefined){
          check(!b.shifts.has(id)&&start===end)
          numerator=BigInt(amount(w.fee,1))*3600n
        }else{
          if(w.rate!==undefined)amount(w.rate,1)
          if(w.student!==undefined)check(typeof w.student==='boolean')
          if(end>start){
            check(!intervals.some(([a,z])=>a<end&&z>start),'overlap')
            intervals.push([start,end]);b.intervals.set(owner(worker),intervals)
          }
          for(let t=start;t<end;){
            const stop=Math.min(end,t+day,t<first?first:t<change?change:end)
            const floor=t<first?0:w.student?(t<change?1660:1690):(t<change?1760:1795)
            const rate=amount(Math.max(floor,w.rate??0)+amount(w.premium??0),1)
            numerator+=BigInt(rate)*BigInt((stop-t)/1000)
            t=stop
          }
        }
        const recognized=round(numerator,3600n)
        gross=recognized-s.recognized
        b.shifts.set(id,{terms,numerator:String(numerator),recognized,closed:w.final===true||w.fee!==undefined})
      }
      let net=gross
      for(const d of w.deductions??[]){position(d.id);net-=amount(d.cents,1,net)}
      if(position(employer).cents<gross&&JSON.parse(employer)[1]!=='clearing')
        issue({creditor:worker,debtor:employer,city:c.place,due:c.instant,event:canonical([id,seq]),charge:{cents:gross}})
      else{
        move(employer,worker,net)
        for(const d of w.deductions??[])move(employer,d.id,d.cents)
      }
      break
    }
    case 'schedule':{
      const s=op.value
      issuer(s.creditor);position(s.debtor)
      check(text(s.contract)&&/^[ -~]+$/.test(s.contract)&&text(s.city)&&!b.plans.has(s.contract)&&s.creditor!==s.debtor)
      key(s.anchor);amount(s.months,1,96000);amount(s.minute,0,1439)
      const start=period(s,0).due
      check(start<integer(s.end)&&period(s,1).due>start)
      check([s.price,s.cents,s.readings].filter(v=>v!==undefined).length===1)
      if(s.cents!==undefined)amount(s.cents,1)
      if(s.price){
        validRow(s.price)
        check(s.price.channel!=='housing'||s.price.unit!=='month'||s.months===1)
        const row=prices(()=>{},[s.price]).price(s.price,start)
        check(row!=='missing'&&row.city===s.city&&amount(row.cents,1)&&row.url.startsWith('https://'))
      }
      if(s.readings){
        check(s.city==='Kitchener'&&new Map(s.readings).size===s.readings.length)
        for(const [date,lines] of s.readings){key(date);check(lines.length);lines.forEach(usageLines)}
      }
      if(s.mandate)check(s.mandate.contract===s.contract&&typeof s.mandate.enabled==='boolean'&&
        authorize(c,s.debtor,'debit',s.mandate.credential),'unauthorized')
      if(s.prepaidLast!==undefined){
        check(!s.readings)
        const r=l.bySequence.get(s.prepaidLast)
        check(r?.request.kind==='transfer'&&!b.credits.has(s.prepaidLast)&&!l.refunded.has(s.prepaidLast)&&
          r.entries.some(e=>e.id===s.debtor&&e.delta===-(s.cents??s.price?.cents!))&&
          r.entries.some(e=>e.id===s.creditor&&e.delta===(s.cents??s.price?.cents)))
        b.credits.add(s.prepaidLast)
      }
      b.plans.set(s.contract,{...s,cursor:0,missing:[],agent:c.actor})
      break
    }
    case 'mandate':{
      const m=op.value,s=b.plans.get(m.contract)
      check(s,'missing');check(typeof m.enabled==='boolean'&&authorize(c,s.debtor,'debit',m.credential),'unauthorized')
      s.mandate=m;s.agent=c.actor;break
    }
    case 'period':{
      const {date,contract,usage}=op.value,s=b.plans.get(contract)
      check(s,'missing')
      const p=period(s,s.cursor)
      let due=p.due
      if(usage){
        issuer(s.creditor)
        check(c.instant>=boundary(date,s.minute))
        check(s.missing.includes(date));s.missing.splice(s.missing.indexOf(date),1)
        due=boundary(date,s.minute)
      }else{
        check(p.date===date&&due<s.end&&due<=c.instant)
        period(s,++s.cursor)
      }
      const reading=usage??new Map(s.readings).get(date)
      if(s.readings&&!reading){s.missing.push(date);break}
      const i=issue({debtor:s.debtor,creditor:s.creditor,due,event:canonical([contract,date]),city:s.city,
        charge:reading?{usage:reading}:{cents:s.cents??s.price!.cents}})
      if(s.prepaidLast&&period(s,s.cursor).due>=s.end){
        i.paid=i.original;i.remaining=0;i.links.push(s.prepaidLast)
      }
      break
    }
    default:throw Error('invalid')
  }
  return {book:b,legs,gross}
}

/** What a bank adds to a transfer: money it lends, debts it collects and a sale it reverses. */
export type BankTerms={sale?:true,issue?:Issue[],pay?:[string,number][],refund?:{original:number,cents:number,reduce?:[string,number][]}}
// Post a loan, collection or refund with its money in one receipt. The net amount
// each lender moves must equal the change in what it is owed.
export function prepareBankTerms(l:Ledger,c:Transfer,authorize:Authorize){
  const {sale,issue=[],pay=[],refund}=c.bank!,b=structuredClone(l.book),seq=l.sequence+1,owed=new Map<string,number>()
  check(Object.keys(c.bank!).every(k=>['sale','issue','pay','refund'].includes(k))&&(sale===undefined||sale===true))
  check([issue,pay,refund?.reduce??[]].every(Array.isArray)&&(sale||issue.length||pay.length||refund))
  const lend=(id:string,n:number)=>{
    check(authorize(c,id,'issue'),'unauthorized')
    owed.set(id,(owed.get(id)??0)+n)
  }
  for(const v of issue){
    check('cents' in v.charge&&Object.keys(v.charge).length===1&&[v.city,v.event].every(text)&&v.creditor!==v.debtor)
    check(l.positions.has(v.creditor)&&l.positions.has(v.debtor),'missing')
    integer(v.due)
    const id=eventId(v.creditor,v.event),cents=amount(v.charge.cents,1)
    check(!b.bills.has(id),'conflict')
    b.bills.set(id,{...v,id,items:[cents],original:cents,remaining:cents,paid:0,reduced:0,disputed:false,void:false,links:[seq],currency:'CAD',reason:c.reason})
    lend(v.creditor,cents)
  }
  for(const [rows,field] of [[pay,'paid'],[refund?.reduce??[],'reduced']] as const)for(const [id,n] of rows){
    const i=b.bills.get(id)
    check(i,'missing');check(!i.disputed&&!i.void,'disputed')
    i[field]+=amount(n,1,i.remaining);i.remaining-=n;i.links.push(seq)
    lend(i.creditor,-n)
  }
  for(const [id,n] of owed)check(c.legs.reduce((sum,x)=>sum+(x.id===id?x.cents:0),0)===-n,'unbalanced')
  if(refund){
    const {original,cents}=refund,row=l.bySequence.get(integer(original,1))
    check(row?.request.kind==='transfer'&&row.request.input.bank?.sale&&!sale,'missing')
    const paid=row.entries.filter(e=>e.delta>0),total=(l.refunded.get(original)??0)+amount(cents,1)
    check(paid.length===1&&total<=paid[0].delta,'excess')
    check(c.legs.some(x=>x.id===paid[0].id&&x.cents===-cents))
    const sent=row.request.input.delivery,back=c.delivery
    if(sent&&total===paid[0].delta)check(back?.actor===sent.sale!.buyer&&back.sale?.buyer===sent.actor&&back.sale.cents===cents&&
      canonical(back.changes.map(x=>x.id))===canonical(sent.changes.map(x=>x.id)),'delivery')
    else check(!back)
  }
  return {book:b}
}
