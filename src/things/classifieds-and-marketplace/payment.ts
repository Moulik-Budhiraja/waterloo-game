import {walletId,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Place as Custody} from '../inventory-and-ownership/graph.ts'
import type {Economy} from '../economy/thing.ts'
import {live,minute,type Deal} from './market.ts'

// An agreed sale has one key for life, so a second attempt finds the first payment.
export const stream=(x:Deal)=>`classifieds/${x.id}/${x.at}`
// Town residents whose purse the ledger has never seen carry this much.
const fallback=10000
const dollars=(cents:number)=>'$'+(cents/100).toFixed(cents%100?2:0)
const refusals:Record<string,string>={occupied:'That hand is full',capacity:'There’s no room for it',size:'It doesn’t fit there',
  busy:'Try again in a moment',protected:'Payments are unavailable'}
export const explain=(reason:string)=>refusals[reason]??'The sale can’t go ahead: '+reason
/** `saved` tells how the ledger's and the inventory's last saves went. */
export function payments(inv:Inventory,money:Economy,saved:(id:string)=>string=()=>'durable'){
  function purse(a:string){
    const rows=money.wallet(a)
    return rows==='missing'?undefined:rows.find(r=>JSON.parse(r.id)[1]==='cash')
  }
  function open(a:string,instant:number){
    const row=purse(a)
    if(a==='player'||!row||money.balance(row.id)!=='missing'||!inv.get(walletId(a)))return row
    money.open({producer:'classifieds/wallet/'+a,serial:1,actor:'world',reason:'opening',place:'offsite',instant,id:row.id,cents:fallback})
    return purse(a)
  }
  function cash(a:string){
    const row=purse(a)
    if(!row)return 0
    const cents=money.balance(row.id)
    return Math.floor((cents==='missing'?fallback:cents)/100)
  }
  function paid(x:Deal){
    const r=money.receipt(stream(x),1)
    if(r==='missing')return
    if(r==='retired')return x.closed??x.intent?.at??x.start
    const {input,kind}=r.request,q=kind==='transfer'?r.request.input.delivery:undefined
    return q?.sale&&input.actor===x.buyer&&q.sale.seller===x.seller&&q.sale.buyer===x.buyer&&q.sale.cents===x.price*100&&
      q.changes[0].id===x.subject&&(!live(x)||inv.get(x.subject)?.owner===x.buyer)?input.instant:'conflict'
  }
  // The ledger posts the cash and hands this delivery to the inventory in one step.
  function delivery(x:Deal,instant:number,to:Custody,contents:string[]=[]){
    const producer=JSON.parse(x.subject)[0] as string
    return {producer,serial:inv.serial(producer),actor:x.seller,minute:Math.floor(instant/minute),receipt:'economy',expected:{},
      changes:[{id:x.subject,kind:'sell' as const,place:to},...contents.map(id=>({id,kind:'sell' as const,place:inv.get(id)?.place}))],
      sale:{seller:x.seller,buyer:x.buyer,currency:'CAD',cents:x.price*100}}
  }
  function preview(x:Deal,instant:number,to:Custody,contents?:string[]){
    const plan=inv.preview(delivery(x,instant,to,contents))
    return plan.status==='refused'?explain(plan.reason):undefined
  }
  function pay(x:Deal,instant:number,title:string,contents?:string[]){
    // A saved payment for goods whose last move was never saved could not be
    // repeated after a crash. Wait until both records have caught up.
    if(saved('economy')==='durable'&&saved('inventory-and-ownership')!=='durable')return 'Your game hasn’t finished saving. Try again in a moment'
    const cents=x.price*100,buyer=open(x.buyer,instant),seller=open(x.seller,instant)
    if(!buyer||!seller)return 'No purse to pay with'
    const q=delivery(x,instant,x.intent!.to,contents),plan=inv.preview(q)
    if(plan.status!=='valid')return explain(plan.status==='refused'?plan.reason:'busy')
    const result=money.transfer({producer:stream(x),serial:1,actor:x.buyer,reason:title,place:x.place.name,instant,
      legs:[{id:buyer.id,cents:-cents,revision:buyer.revision},{id:seller.id,cents,revision:seller.revision}],
      delivery:{...q,expected:plan.expected}})
    if(result.status==='insufficient'&&'shortfall' in result)
      return `${x.buyer==='player'?'You’re':'They’re'} ${dollars(result.shortfall!)} short`
    if(result.status!=='committed'&&result.status!=='duplicate')return explain(result.status)
  }
  return {cash,paid,preview,pay}
}
