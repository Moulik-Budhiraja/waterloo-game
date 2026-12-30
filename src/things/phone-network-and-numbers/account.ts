import {label as words} from '../localized-text-system/city.ts'
import type {CityState} from '../../city-state.ts'
import {boundary,day,iso,offset,max,min} from '../game-clock/calendar.ts'

export const price=3500, allowance=3_000_000_000
export type Bill={period:number,due:number,grace:number,remaining:number,disputed?:boolean}
export type Payment={event:string,period:number,cents:number,key:string}
export type Ledger={activation:number,bills:Bill[],payments:Payment[]}
export const occurrence=(period:number)=>'player:phone:'+period
export function anniversary(activation:number,period:number){
  const local=new Date(activation+offset(activation)*60000)
  const month=local.getUTCMonth()+period,year=local.getUTCFullYear()
  const date=Math.min(local.getUTCDate(),new Date(Date.UTC(year,month+1,0)).getUTCDate())
  const k=Date.UTC(year,month,date)/day,minute=local.getUTCHours()*60+local.getUTCMinutes()
  const at=(d:number)=>d>2932896?max+1:boundary(iso(d),minute)
  return {period,due:at(k),grace:at(k+7),remaining:price}
}
export function cityAccount(city:CityState,activation:number){
  const ledger=city.data.phoneAccount??={activation,bills:[],payments:[]}
  if(!Number.isSafeInteger(ledger.activation)||ledger.activation<min||ledger.activation>max||!Array.isArray(ledger.payments)||!Array.isArray(ledger.bills)||
    ledger.bills.some((b,i)=>b.period!==i+1||b.due!==anniversary(ledger.activation,i+1).due||
      b.grace!==anniversary(ledger.activation,i+1).grace||!Number.isSafeInteger(b.remaining)||b.remaining<0||b.remaining>price)||
    new Set(ledger.payments.map(p=>p.event)).size!==ledger.payments.length||
    ledger.payments.some(p=>typeof p.event!=='string'||!p.event.trim()||!ledger.bills[p.period-1]||
      !['terminal','carrier'].some(route=>p.key===JSON.stringify([p.period,p.cents,route]))||!Number.isSafeInteger(p.cents)||p.cents<=0)||
    ledger.bills.some(b=>b.remaining+ledger.payments.reduce((sum,p)=>p.period===b.period?sum+p.cents:sum,0)!==price))throw Error('Invalid phone account')
  return {
    activation:ledger.activation,
    bills:()=>ledger.bills,
    issue(b:Bill){
      if(ledger.bills.length===b.period-1){ledger.bills.push({...b});city.save()}
    },
    receipt:(event:string)=>ledger.payments.find(p=>p.event===event),
    pay(p:Payment){
      const b=ledger.bills[p.period-1]
      if(!b||b.disputed||b.remaining<p.cents||Math.round(city.data.cash*100)<p.cents)return false
      b.remaining-=p.cents
      ledger.payments.push({...p})
      if(city.record(words('phone-network-and-numbers.history.mobile-service'),-p.cents/100))return true
      ledger.payments.pop()
      b.remaining+=p.cents
      return false
    }
  }
}
export type Account=ReturnType<typeof cityAccount>
export type Economy={
  issue:(id:string,bill:Bill,history:Payment[])=>boolean
  schedule:(contract:{anchor:number,first:number,months:number,cents:number,debtor:string,creditor:string})=>void
  obligations:(owner:string)=>Bill[]
  receipt:(event:string)=>Payment|undefined
  pay:(payment:Payment)=>boolean
  watch:(owner:string,fn:()=>void)=>()=>void
}
// The economy provider advances its own schedule on the clock. No second debit on import.
export function attachEconomy(previous:Ledger,provider:Economy,changed:()=>void){
  for(const b of previous.bills){
    if(!provider.issue(occurrence(b.period),{...b},structuredClone(previous.payments.filter(p=>p.period===b.period))))throw Error('Import pending')
  }
  provider.schedule({anchor:previous.activation,first:previous.bills.length+1,months:1,cents:price,debtor:'player',creditor:'phone'})
  const account:Account={activation:previous.activation,bills:()=>provider.obligations('player'),issue(){},
    receipt:e=>provider.receipt(e),pay:p=>provider.pay(p)}
  return {account,detach:provider.watch('player',changed)}
}
