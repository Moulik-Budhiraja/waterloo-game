import {accepts,account,cash,Ledger,limit,type Receipt,type Leg} from './ledger.ts'
import type {State as Fleet} from '../../fleet.ts'
import type {CityState} from '../../city-state.ts'
import type {Rider} from '../../duty.ts'
import type {Operation} from './accounts.ts'

// The city loads before inventory. Recover a missed mirror write before inventory
// reconciles its own receipts, without repeating the money command.
export function recover(store:Pick<Storage,'getItem'>,raw:string|null){
  try{
    const value=store.getItem('waterloo.thing.1.economy')
    if(!value)return raw
    const record=JSON.parse(value),last=record?.data?.legacy
    if(record.version!==1||!last||last.sequence<=(raw?JSON.parse(raw).paymentSequence??0:0))return raw
    if(accepts(record.data))return last.city as string
  }catch{/* The save service owns protection of unreadable records. */}
  return raw
}

// Look beyond this tab's ledger when retiring a promise. A legacy transfer
// can lack a work ID and outlive the city's ten most recent history entries.
export function paymentCheck(party:string){
  // A stale tab can retry the same care save every second. Re-read storage
  // each time, but replay a given ledger only once per local sequence.
  let last:{value:string|null,sequence:number,paid:boolean}|undefined
  return (store:Pick<Storage,'getItem'>,sequence:number)=>{
    const value=store.getItem('waterloo.thing.1.economy')
    if(last&&last.sequence===sequence&&last.value===value)return last.paid
    last=undefined
    const paid=paidSince(value,party,sequence)
    last={value,sequence,paid}
    return paid
  }
}
function paidSince(value:string|null,party:string,sequence:number){
  if(!value)return false
  const record=JSON.parse(value)
  if(record.version!==1||!(record.data?.legacy?.sequence>sequence))return false
  const ledger=new Ledger(record.data),purse=account(party,'cash','purse')
  for(const row of ledger.bySequence.values()){
    const {request,entries}=row
    if(row.sequence<=sequence||request.kind!=='transfer'||request.input.producer!=='city')continue
    if(entries.some(e=>e.id===purse&&e.delta>(ledger.refunded.get(row.sequence)??0)))return true
  }
  return false
}

const court=account('city','till','restitution')
const external=(who:string)=>account(who,'clearing','external')
const number=(l:Ledger,id:string)=>l.positions.get(id)!.cents
const debts=(l:Ledger)=>[...l.book.bills.values()].filter(b=>b.creditor===court&&b.debtor===cash&&b.remaining)
export function opening(city:CityState){
  const money=Math.round(city.data.cash*100),owed=Math.round((city.data.owed??0)*100)+Math.max(0,-money)
  const valid=!city.invalidWallet&&Number.isFinite(city.data.owed??0)&&(city.data.owed??0)>=0&&Number.isSafeInteger(money)&&Math.abs(money)<=limit&&Number.isSafeInteger(owed)&&owed>=0&&owed<=limit
  return {valid,money:Math.max(0,money),owed}
}

// Legacy owners supply their accepted deltas. Build all legs and any required
// openings privately, including the customer's advance on a short transit fare.
export function batch(l:Ledger,instant:number){
  const rows:Receipt[]=[]
  const envelope=(reason:string,producer='city')=>({producer,serial:(l.marks.get(producer)??0)+1,
    reason,actor:'player',instant,place:'Waterloo'})
  function post(q:Receipt['request']){
    rows.push(l.post(q,()=>true).receipt)
  }
  function ensure(id:string,cents=0){
    if(!l.positions.has(id))post({kind:'open',input:{...envelope('Imported account','city-open'),id,cents}})
    return id
  }
  function business(reason:string,op:Operation,recipient=court){
    const expected:[string,number][]=[cash,ensure(recipient)].map(id=>[id,l.positions.get(id)!.revision])
    post({kind:'business',input:{...envelope(reason),expected,op}})
  }
  function transfer(reason:string,deltas:[string,number][],event?:string,objects?:string[]){
    const legs:Leg[]=deltas.filter(([,n])=>n).map(([id,cents])=>({id:ensure(id),cents,revision:l.positions.get(id)!.revision}))
    if(legs.length)post({kind:'transfer',input:{...envelope(reason),legs,...(event?{work:event}:{}),...(objects?.length?{objects}:{})}})
  }
  function issue(event:string,cents:number){
    if(cents)business('Restitution',{type:'issue',value:{event,debtor:cash,creditor:court,due:instant,city:'Waterloo',charge:{cents}}})
  }
  return {rows,issue,transfer,ensure,cancel(event:string){
    // Reducing a bill by more than is left on it would pay the rest back.
    for(const bill of debts(l))if(bill.event===event)
      business('Restitution',{type:'adjust',value:{invoice:bill.id,decision:'reduce',cents:bill.remaining}})
  },rental(due:number){
    const creditor=account('rental','till','cycles'),paid=Math.min(due,number(l,cash))
    transfer('Cycle rental',[[cash,-paid],[creditor,paid]])
    if(paid<due)business('Unpaid cycle rental',{type:'issue',value:{event:'rental/'+l.sequence,
      debtor:cash,creditor,due:instant,city:'Waterloo',charge:{cents:due-paid}}},creditor)
  },settleRental(due:number){
    // A debt from before the wallet has no bill. Otherwise the bill decides what's left,
    // including nothing when it was already paid elsewhere.
    const creditor=account('rental','till','cycles'),bills=[...l.book.bills.values()].filter(b=>b.creditor===creditor&&b.debtor===cash)
    for(const bill of bills)if(bill.remaining)
      business('Unpaid cycle rental',{type:'pay',value:{source:cash,invoice:bill.id,cents:bill.remaining}},creditor)
    if(!bills.length)transfer('Unpaid cycle rental',[[cash,-due],[creditor,due]])
  },refund(row:Receipt){
    post({kind:'refund',input:{...envelope('Reversed '+row.request.input.reason),original:row.sequence,cents:Math.abs(row.entries[0].delta),
      expected:row.entries.map(({id})=>[id,l.positions.get(id)!.revision])}})
  },repay(){
    for(const bill of debts(l)){
      const cents=Math.min(number(l,cash),bill.remaining)
      if(!cents)break
      business('Restitution',{type:'pay',value:{source:cash,invoice:bill.id,cents}})
    }
  }}
}
type Draft=ReturnType<typeof batch>
export function adapter(city:CityState,read:()=>Ledger,commit:(fn:(draft:Draft)=>void,separateSave?:boolean)=>boolean,flush:()=>boolean,qa:boolean,conflict?:()=>boolean){
  const d=city.data
  const available=()=>read().positions.get(cash)?.cents??0
  const owed=()=>debts(read()).reduce((n,b)=>n+b.remaining,0)
  function charged(event:string){
    for(const r of read().bySequence.values())if(r.request.input.work===event)return true
    return false
  }
  const api={
    flush,charged,conflict,
    // Follow replacements in journal order. A fully refunded transfer still
    // owns its work ID, so retrying the same purchase needs a fresh one.
    paymentAttempt(event:string){
      const ledger=read()
      let work=event
      for(const {request,sequence,entries} of ledger.bySequence.values()){
        if(request.kind==='transfer'&&request.input.work===work&&request.input.producer==='city'&&
           ledger.refunded.get(sequence)===Math.abs(entries[0].delta))work=event+'/retry/'+sequence
      }
      return work
    },
    post(reason:string,cents:number,party='city-services',event?:string,opening?:number,separateSave=false){
      if(!cents)return true
      if(event&&charged(event))return false
      const terms=d.property?.receipts.at(-1)
      const objects=terms?.sale?.cents===-cents&&terms.sale.buyer==='player'&&(party==='food-counter'||party==='car-share'||party==='plaza'||party.startsWith('seller/'))?terms.changes.map(c=>c.id):undefined
      const other=opening!==undefined?account(party,'cash','purse'):external(party)
      return commit(b=>{
        b.ensure(other,opening)
        b.transfer(reason,[[cash,cents],[other,-cents]],event,objects)
      },separateSave)
    },
    // Undo a posting whose work never happened. paymentAttempt then issues a fresh ID.
    reverse(event:string){
      const work=api.paymentAttempt(event)
      for(const row of read().bySequence.values())
        if(row.request.kind==='transfer'&&row.request.input.work===work)return commit(b=>b.refund(row))
      return false
    },
    rental:(due:number)=>commit(b=>b.rental(due)),
    settleRental:(due:number)=>commit(b=>b.settleRental(due)),
    rival(buyer:number,seller:number,cents:number,event:string){
      if(charged(event))return false
      return commit(b=>b.transfer('Device sale',[[external('buyer/'+buyer),-cents],[external('seller/'+seller),cents]],event))
    },
    issue:(event:string,n:number)=>commit(b=>b.issue(event,n)),
    cancel:(event:string)=>debts(read()).some(b=>b.event===event)&&commit(b=>b.cancel(event)),
    repay:()=>commit(b=>b.repay()),
    fare(r:Rider,event:string,cost:number){
      if(charged(event))return false
      const id=account(r.name,r.media==='cash'?'cash':'prepaid',r.media)
      const credit=Math.max(0,cost-r.cents)
      return commit(b=>{
        b.ensure(id,r.cents)
        b.transfer('GRT fare',[[id,credit-cost],[external('GRT advance/'+r.name),-credit],[account('GRT','till','fares'),cost]],event)
      })
    },
    fleet(before:Fleet,after:Fleet){
      const command=after.receipts.at(-1)!.command,event='fleet/'+command.id
      if(charged(event)||after.revision!==before.revision+1)return false
      return commit(b=>{
        const legs:[string,number][]=[]
        let total=0
        for(const who of ['seller','buyer','resident'] as const){
          const delta=after.cash[who]-before.cash[who]
          const id=who==='resident'?cash:account('fleet/'+who,'cash','purse')
          b.ensure(id,before.cash[who])
          legs.push([id,delta]);total+=delta
        }
        legs.push([external('fleet/'+command.action),-total])
        b.transfer('Civic '+command.action,legs,event,[after.vin])
      })
    },
    ...(qa?{adjust(n:number){
      if(!Number.isSafeInteger(n)||n<0||n>limit)return false
      return api.post('QA opening adjustment',n-available(),'QA')
    }}:{})
  }
  Object.defineProperties(d,{
    cash:{enumerable:true,configurable:true,get:()=>available()/100},
    owed:{enumerable:true,configurable:true,get:()=>owed()/100}
  })
  city.money=api
  return api
}
export type CityMoney=ReturnType<typeof adapter>
