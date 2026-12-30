import {key} from '../inventory-and-ownership/graph.ts'
import type {Economy} from '../economy/thing.ts'
import {account} from '../economy/ledger.ts'
import type {Station} from './catalogue.ts'

export type Money=Pick<Economy,'open'|'transfer'|'refund'|'receipt'|'wallet'|'balance'|'watch'>
export type Held={serial:number,station:string,cents:number,sequence:number}
type Outcome={status:string,shortfall?:number}
const deposits=(actor:string)=>key('crafting-deposit',actor),returned=(actor:string,serial:number)=>key('crafting-deposit-return',actor,serial)
const vault=(owner:string)=>account(owner,'escrow','station-deposits')

// The money owner's receipts are the only record of a deposit. Nothing here keeps
// a balance, so a reload or a repeated request can only read the same answer.
export function createRentals(money:Money,instant:()=>number){
  const cache=new Map<string,Held[]>(),watching=new Map<string,()=>void>()
  function rows(actor:string){
    const old=cache.get(actor)
    if(old)return old
    const list:Held[]=[]
    for(let serial=1;;serial++){
      const paid=money.receipt(deposits(actor),serial)
      if(typeof paid==='string')break
      if(money.receipt(returned(actor,serial),1)==='missing')
        list.push({serial,station:paid.request.input.place,cents:Math.abs(paid.entries[0].delta),sequence:paid.sequence})
    }
    if(!watching.has(actor))watching.set(actor,money.watch(actor,()=>cache.delete(actor)))
    cache.set(actor,list)
    return list
  }
  const held=(actor:string,station:string)=>rows(actor).find(r=>r.station===station)
  function next(actor:string){
    let serial=1
    while(money.receipt(deposits(actor),serial)!=='missing')serial++
    return serial
  }
  const purse=(who:string,kind:string)=>{
    const list=money.wallet(who)
    return typeof list==='string'?undefined:list.find(p=>JSON.parse(p.id)[1]===kind)
  }
  // Repeating a serial with the same terms reports the first payment. Other terms are refused.
  function pay(actor:string,{id,rental}:Station,cents:number,serial:number):Outcome{
    const old=money.receipt(deposits(actor),serial)
    if(typeof old!=='string')
      return {status:old.request.input.place===id&&Math.abs(old.entries[0].delta)===cents?'duplicate':'conflict'}
    if(!rental||cents!==rental.cents)return {status:'stale'}
    if(held(actor,id))return {status:'held'}
    const to=vault(rental.owner)
    if(money.balance(to)==='missing'){
      const opened=money.open({producer:key('crafting-escrow',rental.owner),serial:1,actor:'world',reason:'station deposits',place:id,instant:instant(),id:to,cents:0})
      if(opened.status!=='committed')return {status:opened.status}
    }
    const from=purse(actor,'cash'),accounts=money.wallet(rental.owner)
    const into=typeof accounts==='string'?undefined:accounts.find(p=>p.id===to)
    if(!from||!into)return {status:'missing'}
    const r=money.transfer({producer:deposits(actor),serial,actor,reason:'station deposit',place:id,instant:instant(),escrow:to,
      legs:[{id:from.id,cents:-cents,revision:from.revision},{id:to,cents,revision:into.revision}]})
    cache.delete(actor)
    return {status:r.status,...('shortfall' in r&&r.shortfall!==undefined?{shortfall:r.shortfall}:{})}
  }
  function giveBack(actor:string,{id,rental}:Station,serial=held(actor,id)?.serial):Outcome{
    if(serial===undefined||!rental)return {status:'missing'}
    if(money.receipt(returned(actor,serial),1)!=='missing')return {status:'duplicate'}
    const row=rows(actor).find(r=>r.serial===serial&&r.station===id)
    if(!row)return {status:'missing'}
    const paid=money.receipt(deposits(actor),serial)
    if(typeof paid==='string')return {status:'missing'}
    const now=new Map([actor,rental.owner].flatMap(who=>{const w=money.wallet(who);return typeof w==='string'?[]:w}).map(p=>[p.id,p.revision]))
    const r=money.refund({producer:returned(actor,serial),serial:1,actor:rental.owner,reason:'station deposit returned',place:id,instant:instant(),
      original:row.sequence,cents:row.cents,expected:paid.entries.map(e=>[e.id,now.get(e.id)??0])})
    cache.delete(actor)
    return {status:r.status}
  }
  return {held,next,pay,giveBack,dispose(){for(const off of watching.values())off();watching.clear();cache.clear()}}
}
export type Rentals=ReturnType<typeof createRentals>
