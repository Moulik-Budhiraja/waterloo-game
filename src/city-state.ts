import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {alias,cents,label,original,remember,type History,verbatim} from './things/localized-text-system/city.ts'
import {recover,paymentCheck} from './things/economy/city.ts'
import {keepAside} from './things/save-state/aside.ts'
import {catchUp} from './things/inventory-and-ownership/catch-up.ts'
import {groceryDebits} from './care.ts'
import {box,issue,lunchOn,steward,type Stock} from './supply.ts'
import {account,message,type Account} from './device-market.ts'
import {Custody,validReceipt,type Receipt} from './custody.ts'
import type {Product} from './actions.ts'
import {portions} from './life.ts'

export const exchangeContact=(age:number,error:number)=>age>=1.55&&error<.055
export const prices:Record<Product,number>={coffee:3,drink:2,tea:5,meal:11,snack:3,pizza:4,burger:8,bowl:12,cone:4,rocks:14,sticks:14,half:13}
export const foods=Object.fromEntries((Object.keys(prices) as Product[]).map(product=>
  [product,alias(ref('inventory.food.name',{product}))])) as Record<Product,string>
export type Contact={id:number,x:number,z:number,place:string}
type PhoneReceipt=import('./things/phone-network-and-numbers/network.ts').Receipt
type Order={phone?:PhoneReceipt,serial?:number,stamp?:boolean,customer:Contact,fee:number,kind:'lunch'|'message',from?:Contact,collected:boolean}
export type Item={type:Product,left:number,stolen:boolean,refill?:true,prepared?:true,exchange?:true}
export function unopenedOrder(item?:Item):item is Item{
  return !!item&&!item.prepared&&!item.refill&&!item.stolen&&item.left===portions[item.type]
}
export type Memory={riceOrder?:number,pickup?:{day:number,product:string},trust:number,met:boolean,hits:number,relayed?:boolean,lunchReceived?:Product,lunchDay?:number}
export type IncidentReceipt={participants?:Record<number,string>,id:string,description:string,fine:number,witnesses:number[],victim?:number}
export type Save=History & {repaired?:{city?:'restored'|'restarted'|'lost',wallet?:true},groceryReceipt?:string,paymentSequence?:number,property?:import("./things/inventory-and-ownership/city.ts").Book,phoneAccount?:import('./things/phone-network-and-numbers/account.ts').Ledger,phoneReceipts?:PhoneReceipt[],incidents?:IncidentReceipt[],residentSerial?:number,clockTransaction?:number,supply?:Stock,learning?:import('./learning.ts').Term,notices?:import('./things/email-and-notices/journal.ts').Journal,picnic?:import('./picnic.ts').Picnic,lester?:import('./repairs.ts').Incident,health?:import('./recovery.ts').Episode,employment?:import("./shifts.ts").Roster,devices?:Account,custody?:Receipt,pendingReturn?:Receipt,serial?:number,busDuty?:import("./duty.ts").State,fleet?:import("./fleet.ts").State,transitPass?:{owner:string,valid:boolean},cash:number,jobs:number,owed:number,reports:number,people:Record<number,Memory>,work?:Order,item?:Item,keys:string[],taken:string[]}
// Crowd numbers that stand for a named resident.
export const named=new Map<number,string>()
export function firstName(id:number){
  const name=named.get(id)
  if(name)return name
  if(id===steward)return 'Lin'
  const staff:Record<number,string>={9000000054:'Jas',9000000026:'Lee',9000000001:'Shift lead',9000000018:'Ira',9000000021:'Nell'}
  if(staff[id])return staff[id]
  const names=['Alex','Min','Ari','Morgan','Jules','Ira','Nina','Jamie','Dani','Taylor','Amir','Riley','Sam','Rohan','Avery','Maya','Ren','Theo','Elliot','Mai','Amina','Jas','Jordan','Ash','Luca','Quinn','Zoe','Ray','Finn','Izzy','Ben','Kiran']
  return names[id%names.length]+' '+String.fromCharCode(65+Math.floor(id/names.length)%26)+'.'
}
export const trafficKey=(id:string)=>id.startsWith('driver/')
export const key='waterloo.city.1'
function read(text:string|null):Save|undefined{
  if(!text)return
  try{
    const d=JSON.parse(text)
    if(d.picnic)d.picnic.train=-1
    if(d.custody&&(!validReceipt(d.custody)||d.custody.remaining<=0))delete d.custody
    if(d.pendingReturn&&!validReceipt(d.pendingReturn))delete d.pendingReturn
    // Traffic is regenerated on load. A reassigned driver ID grants no access.
    for(const field of ['keys','taken'])if(Array.isArray(d[field]))d[field]=d[field].filter((id:string)=>!trafficKey(id))
    if(Number.isFinite(d.cash)&&d.people&&Array.isArray(d.history)&&Array.isArray(d.keys)&&Array.isArray(d.taken))return d
  }catch{/* Unreadable */}
}
export class CityState {
  food?:import('./things/food-and-drink-items/journal.ts').CityFood
  returns?:import('./renison-exchange.ts').Account
  money?:import("./things/economy/city.ts").CityMoney
  legacyCashPayment?:(party:string,reason:string,cost:number,opening:number)=>boolean
  invalidWallet=false
  today=()=>0
  property?:import("./things/inventory-and-ownership/city.ts").Binding
  custody=new Custody(this)
  data:Save={cash:45,jobs:0,history:[],people:{},keys:[],taken:[],reports:0,owed:0}
  private store?:Pick<Storage,'getItem'|'setItem'>
  private grocerPaidSince=paymentCheck('grocer')
  private lastCity?:{text:string|null,sequence?:number}
  constructor(store?:Pick<Storage,'getItem'|'setItem'>){
    try{
      this.store=store??globalThis.localStorage
      const raw=this.store?.getItem(key)??null
      this.lastCity={text:raw}
      if(raw!==null&&!read(raw)){
        this.invalidWallet=true
        if(store)return
        let missed=false
        const reads={getItem:(k:string)=>{try{return this.store!.getItem(k)}catch(e){missed=true;throw e}}}
        // The wallet keeps the city as it was at the last payment.
        const copy=read(recover(reads,null))
        if(copy)this.data=copy
        this.damaged={raw,copied:!!copy}
        catchUp(reads,this.data)
        // Something the repair needs could not be read. Leave the file as it is,
        // so the next load tries again.
        if(missed)this.damaged=undefined
      }else{
        const text=!store&&this.store?recover(this.store,raw):raw,d=read(text)
        if(d)this.data=d
        else this.invalidWallet=text!==null
      }
    }catch{this.invalidWallet=true /* A private session can still play without browser storage. */}
  }
  // The file could not be read. Once the wallet can answer for the cash, keep
  // those bytes aside and save this city in their place. With no copy to go
  // back to, that is a new city.
  private damaged?:{raw:string,copied:boolean}
  replaceDamaged(cashKept:boolean){
    if(!this.damaged)return
    const {raw,copied}=this.damaged
    // Saved with the city until the player has been told. The copy can hold an
    // earlier notice about the wallet that they never saw.
    const repaired:Save['repaired']={...this.data.repaired,city:copied?'restored':cashKept?'restarted':'lost'}
    const text=JSON.stringify({...this.data,repaired})
    try{
      if(this.store!.getItem(key)!==raw||!keepAside(this.store!,key,raw))return
      this.store!.setItem(key,text)
    }catch{return /* No room. The file stays as it is and the player is warned. */}
    this.damaged=undefined
    this.lastCity={text}
    this.invalidWallet=false
    this.data.repaired=repaired
  }
  // A reopened wallet numbers its payments from the start. Forget the old
  // count on disk too, or every later save would look older than the city.
  // False when another tab got there first, so this page's city is out of date.
  walletReopened(){
    try{
      if(!this.lastCity||(this.store?.getItem(key)??null)!==this.lastCity.text)return false
    }catch{return false}
    delete this.data.paymentSequence
    this.lastCity.sequence=0
    this.save()
    return true
  }
  residents?:{
    flush:()=>void
    line:(id:number,line:string,opening?:boolean)=>void
    ensure:(id:number)=>void
  }
  reply(id:number){
    const m=this.remember(id)
    return m.trust<0?'wary':m.trust>0?'friendly':m.met?'returning':'intro'
  }
  apologize(id:number){
    const m=this.remember(id)
    if(this.data.owed||m.hits>1||m.trust>=0)return false
    m.trust=0
    this.residents?.line(id,'apology')
    this.save()
    return true
  }
  outcome?:()=>boolean
  fleetTransfer?:(next:import('./fleet.ts').State,apply:()=>boolean)=>boolean
  cycleTransfer?:(apply:()=>boolean)=>boolean
  canSave=()=>true
  // Why the last save was refused, until one goes through.
  unsaved?:'conflict'|'failed'
  save():boolean{
    const ok=this.property?this.property.save(()=>this.persist()):this.persist()
    this.unsaved=ok?undefined:this.changedElsewhere()?'conflict':'failed'
    return ok
  }
  private changedElsewhere(){
    try{
      return !!this.money?.conflict?.()||!!this.lastCity&&(this.store?.getItem(key)??null)!==this.lastCity.text
    }catch{return false}
  }
  // Care can still be byte-for-byte current after a different tab paid.
  // Include the wallet mirror in case its city write was lost too.
  groceryPaymentCurrent(){
    if(!this.store)return true
    const raw=this.store.getItem(key)??null
    // Cash-only purchases can predate receipts. Compare with the last
    // read or successful write, since this tab can have unsaved expenses.
    if(!this.money)return raw===this.lastCity?.text
    const text=recover(this.store,raw)
    if(!text)return true
    const saved:Save=JSON.parse(text)
    if((saved.paymentSequence??0)>(this.data.paymentSequence??0))return false
    return !saved.groceryReceipt||saved.groceryReceipt===this.data.groceryReceipt||
      !!this.money?.charged(saved.groceryReceipt)
  }
  // A stale tab may keep playing after unrelated spending. Only a new
  // grocery purchase needs the saved promise and its cash receipt kept intact.
  otherTabPaidGroceries(){
    if(!this.store)return false
    if(this.money)return this.grocerPaidSince(this.store,this.data.paymentSequence??0)
    const raw=this.store.getItem(key)
    if(!raw||raw===this.lastCity?.text)return false
    const saved:Save=JSON.parse(raw)
    if(saved.groceryReceipt)return saved.groceryReceipt!==this.data.groceryReceipt
    return groceryDebits(saved)>groceryDebits(this.data)
  }
  private persist(){
    this.residents?.flush()
    if(this.invalidWallet||!this.canSave()||!this.store||this.money&&!this.money.flush())return false
    try{
      // A cached durable wallet may not have observed another tab's payment yet.
      if(this.money){
        const raw=this.store.getItem(key)
        const sequence=this.lastCity?.sequence!==undefined&&raw===this.lastCity.text?this.lastCity.sequence:
          raw===null?0:JSON.parse(raw)?.paymentSequence??0
        if(sequence>(this.data.paymentSequence??0))return false
      }else if(this.otherTabPaidGroceries())return false
      const text=JSON.stringify(this.data)
      this.store.setItem(key,text)
      this.lastCity={text,sequence:this.data.paymentSequence??0}
      return true
    }catch{return false}
  }
  record(field:string|Reference,amount=0,party?:string,event?:string,opening?:number,afterPost?:()=>void,separateSave=false){
    const d=this.data,message=alias(field)
    const line=message+(amount?'  '+(amount>0?'+':'−')+'$'+Math.abs(amount):'')
    const add=()=>remember(d,line,typeof field==='string'?original(field):field,cents(amount))
    // When the reward saves separately the first wallet checkpoint must
    // already include its history. Without a ledger the city owns the debit.
    const prior=separateSave?{history:d.history,historyText:d.historyText}:undefined
    if(prior){d.history=d.history.slice();add()}
    const balance=d.cash
    if(this.money){
      if(amount&&!this.money.post(message,Math.round(amount*100),party,event,opening,separateSave)){
        if(prior)Object.assign(d,prior)
        return false
      }
    }else d.cash=Number.isInteger(amount)?balance+amount:(Math.round(balance*100)+Math.round(amount*100))/100
    if(!prior)add()
    afterPost?.()
    if(!this.save()&&prior&&!this.money){Object.assign(d,prior);d.cash=balance;return false}
    return true
  }
  remember(id:number){
    this.residents?.ensure(id)
    return this.data.people[id]??={trust:0,met:false,hits:0}
  }
  lunch(id:number){return lunchOn(this.data.people[id],this.today())}
  order(customer:Contact,from?:Contact,phone?:PhoneReceipt){
    if(this.data.custody)return false
    const d=this.data
    if(d.work||from?.id===customer.id||this.remember(customer.id).trust<0||(!from&&(d.reports||this.lunch(customer.id))))return false
    const fee=from?4+Math.round(Math.hypot(from.x-customer.x,from.z-customer.z)/85):8+Math.min(6,d.jobs)
    d.work={serial:d.serial=(d.serial??0)+1,customer,from,fee,kind:from?'message':'lunch',collected:!from}
    if(phone){
      d.work.phone=phone
      ;(d.phoneReceipts??=[]).push(phone)
    }
    message(account(this),ref('city-state.inbox.courier-name-amount',{name:verbatim(firstName(customer.id)),amount:Math.round((fee)*100)}))
    this.record(ref('wallet.history.job',{name:literal(firstName(customer.id))}))
    return true
  }
  refill(collect=false){
    const d=this.data
    if(d.custody||d.item)return false
    const item:Item={type:'drink',left:portions.drink,stolen:false,refill:true}
    const apply=()=>{d.item=item;this.save();return true}
    if(this.food)return this.food.order(item,0,apply,collect)
    return this.property?this.property.order(item,0,apply,false,collect):apply()
  }
  purchase(type:Product,stolen=false,collect=false,point?:import('./actions.ts').ActionPoint){
    if(this.data.custody)return false
    const d=this.data
    if(d.item||(!stolen&&d.cash<prices[type]))return false
    const item={type,stolen,left:portions[type]}
    const apply=()=>{
      const prior=d.supply&&box(type)?{...d.supply}:undefined
      if(d.supply&&box(type)&&!issue(d.supply,type))return false
      d.item=item
      if(this.record(ref(stolen?'inventory.food.took':'inventory.food.bought',{product:type}),stolen?0:-prices[type],'food-counter'))return true
      if(prior&&d.supply)Object.assign(d.supply,prior)
      delete d.item;return false
    }
    if(this.food)return this.food.order(item,prices[type],apply,collect,point)
    return this.property?this.property.order(item,prices[type],apply,false,collect):apply()
  }
  canShare(id:number,item:Item,work:Save['work']){
    if(this.data.custody)return false
    const d=this.data,person=d.people[id]
    return d.item===item&&(this.food&&!item.exchange?this.food.offer(id,item):unopenedOrder(item))&&
      d.work===work&&work?.customer.id!==id&&!this.lunch(id)&&(person?.trust??0)>=0
  }
  share(id:number,item:Item,work:Save['work']){
    if(!this.canShare(id,item,work))return false
    const apply=()=>{
      const person=this.remember(id)
      if(!unopenedOrder(item)){
        delete this.data.item
        this.record(ref('wallet.history.shared',{name:literal(firstName(id))}))
        return true
      }
      person.lunchReceived=item.type
      person.lunchDay=this.today()
      person.trust++
      this.residents?.line(id,"share")
      delete this.data.item
      this.record(ref('wallet.history.shared',{name:literal(firstName(id))}))
      return true
    }
    return this.giveOrder(id,item,apply)
  }
  private giveOrder(id:number,item:Item|undefined,apply:()=>boolean){
    if(this.food&&!item?.exchange)return this.food.give(id,apply)
    const given=this.property?this.property.give(id,apply):apply()
    if(given)this.emptyExchange(item)
    return given
  }
  // Only a transferred or irreversibly thrown serving leaves the vessel empty.
  // Notify after settlement, when the inventory provider can write again.
  emptyExchange(item:Item|undefined){
    if(item?.exchange&&item.type==='meal'&&this.returns?.item==='meal'){
      this.returns.item='renison-empty'
      this.returns.changed?.()
    }
  }
  handoff(id:number,onPayoutRefused?:()=>void){
    if(this.data.custody)return false
    const d=this.data,w=d.work
    if(!w)return false
    const hadCustomer=id in d.people,customer=this.remember(id)
    if(customer.trust<0)return false
    if(!w.collected&&w.from?.id===id){
      w.collected=true
      w.stamp=true
      this.record(ref('wallet.history.collected',{name:literal(firstName(w.customer.id))}))
      return true
    }
    if(!w.collected||w.customer.id!==id)return false
    let payoutRefused=false
    const apply=()=>{
      // The economy snapshots the completed delivery during post, before the city save.
      const {item,jobs,devices}=d,hadDevices='devices' in d
      const prior={...customer},hadSender=w.from&&w.from.id in d.people
      const sender=w.from&&this.remember(w.from.id),previous=sender&&{...sender}
      let pay=w.fee
      if(w.kind==='lunch'){
        if(this.lunch(id)||!unopenedOrder(item))return false
        customer.lunchReceived=item.type
        customer.lunchDay=this.today()
        pay+=prices[item.type]
        delete d.item
      }
      if(sender)sender.relayed=true
      delete d.work
      d.jobs++
      customer.trust++
      const phone=account(this)
      message(phone,ref('city-state.inbox.name-paid-amount',{name:verbatim(firstName(id)),amount:Math.round((pay)*100)}))
      if(this.record(ref('wallet.history.paid',{name:literal(firstName(id))}),pay,'customer/'+id,w.serial?'order/'+w.serial:undefined,
        undefined,()=>this.residents?.line(id,"handoff")))return true

      phone.inbox.shift()
      if(hadDevices)d.devices=devices
      else delete d.devices
      d.work=w;d.jobs=jobs
      if(w.kind==='lunch')d.item=item
      customer.trust=prior.trust
      if('lunchReceived' in prior)customer.lunchReceived=prior.lunchReceived
      else delete customer.lunchReceived
      if('lunchDay' in prior)customer.lunchDay=prior.lunchDay
      else delete customer.lunchDay
      if(!hadCustomer)delete d.people[id]
      if(w.from&&sender&&previous){
        if('relayed' in previous)sender.relayed=previous.relayed
        else delete sender.relayed
        if(!hadSender)delete d.people[w.from.id]
      }
      payoutRefused=true
      return false
    }
    const delivered=w.kind==='lunch'?this.giveOrder(id,d.item,apply):apply()
    if(payoutRefused)onPayoutRefused?.()
    return delivered
  }
  incident(description:string,fine:number,witnesses:number[],victim?:number){
    const d=this.data
    witnesses=[...new Set(witnesses)].filter(id=>id!==victim)
    const receipts=d.incidents??=[]
    receipts.push({
        id:'city/'+Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),description,fine:witnesses.length?fine:0,witnesses,
        ...(victim===undefined?{}:{victim})})
    if(victim!==undefined){
      const target=this.remember(victim)
      target.trust=Math.min(-2,target.trust-2);target.hits++
    }
    for(const id of witnesses)this.remember(id).trust=Math.min(-1,this.remember(id).trust-1)
    if(witnesses.length){
      d.reports++
      if(this.money)this.money.issue(receipts.at(-1)!.id,Math.round(fine*100))
      else d.owed+=fine
      this.record(ref('city-state.event.description-reported-by-name',{description:verbatim(description),name:verbatim(firstName(witnesses[0]))}))
    }else this.record(ref('city-state.event.description-no-witnesses',{description:verbatim(description)}))
  }
  repay(){
    const d=this.data,paid=Math.min(d.cash,d.owed)
    if(!paid)return
    if(this.money){
      // The wallet checkpoints the city before repay returns.
      const reports=d.reports
      if(paid===d.owed)d.reports=0
      if(!this.money.repay()){d.reports=reports;return}
    }else{
      d.owed-=paid
      if(!d.owed)d.reports=0
    }
    if(this.money){remember(d,'Restitution  −$'+paid,label('wallet.history.return'),-cents(paid));this.save()}
    else this.record(label('wallet.history.return'),-paid)
  }
  access(id:string,buy:boolean,witnesses:number[]){
    if(this.data.custody)return false
    const d=this.data
    if(buy&&trafficKey(id))return false
    if(d.keys.includes(id)||d.taken.includes(id))return this.property?.canDrive(id)??true
    const apply=()=>{
      if(buy){
        if(d.cash<12||d.reports)return false
        d.keys.push(id);if(!this.record(label('wallet.history.share'),-12,'car-share')){d.keys.pop();return false}
      }else{
        d.taken.push(id);this.incident('Car theft',48,witnesses)
      }
      return true
    }
    return this.property?this.property.drive(id,buy,apply):apply()
  }
}
