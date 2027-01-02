import {book,prepare,prepareBankTerms,type BankTerms,type Command} from './accounts.ts'
import type {Request as Delivery} from '../inventory-and-ownership/index.ts'
import {readonlyGuard,reusable,seal,validate} from '../feature-modules/storage.ts'
import {readMirror,type Mirror} from './mirror.ts'
import {civil} from '../game-clock/calendar.ts'

export const limit=1_000_000_000_000
const kinds=['cash','chequing','savings','prepaid','till','escrow','clearing'] as const
export type Kind=typeof kinds[number]
export const account=(owner:string,kind:Kind,instrument:string)=>JSON.stringify([owner,kind,instrument])
export const capital=account('world','clearing','opening')
export const cash=account('player','cash','purse'),bank=account('player','chequing','bank')
export type Position={id:string,cents:number,revision:number}
export type Leg={id:string,cents:number,revision:number,credential?:string}
export type Envelope={producer:string,serial:number,actor:string,reason:string,place:string,instant:number,
  names?:[string,string][],invoice?:string,work?:string,objects?:string[],priceRevision?:number,
  units?:number,discount?:number,tax?:number,rounding?:number,escrow?:string}
export type Opening=Envelope & {id:string,cents:number}
export type Transfer=Envelope & {legs:Leg[],delivery?:Delivery,bank?:BankTerms}
export type Refund=Envelope & {original:number,cents:number,expected:[string,number][],credential?:string,delivery?:Delivery}
type Request={kind:'business',input:Command}|{kind:'open',input:Opening}|{kind:'transfer',input:Transfer}|{kind:'refund',input:Refund}
type Entry={id:string,before:number,after:number,revision:number,delta:number}
export type Receipt={sequence:number,date:string,request:Request,entries:Entry[],gross?:number,invoiceIds?:string[]}
export type Data={legacy?:Mirror,base:Position[],marks:[string,number][],through:number,journal:Receipt[],acks:number[]}
export type Authorize=(input:Envelope,id:string,action:'issue'|'open'|'debit'|'clearing',credential?:string)=>boolean
const max=Number.MAX_SAFE_INTEGER
const valid=(s:unknown)=>typeof s==='string'&&s.trim().length>0
function requireValid(ok:unknown,reason='invalid'):asserts ok{if(!ok)throw Error(reason)}
function integer(n:number,min=0,top=max){requireValid(Number.isSafeInteger(n)&&n>=min&&n<=top)}
function tuple(id:string){
  const a=JSON.parse(id)
  requireValid(Array.isArray(a)&&a.length===3&&a.every(valid)&&kinds.includes(a[1])&&JSON.stringify(a)===id)
  return a as [string,Kind,string]
}
function bounds(id:string,value:number){integer(value,tuple(id)[1]==='clearing'?-limit:0,limit)}
export function canonical(v:unknown):string{
  if(Array.isArray(v))return '['+v.map(canonical).join(',')+']'
  if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical((v as Record<string,unknown>)[k])).join(',')+'}'
  return JSON.stringify(v)
}
// Equal exactly when two plain JSON values have the same canonical text.
function same(a:unknown,b:unknown):boolean{
  if(a===b)return true
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
  const keys=Object.keys(a)
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k as never],b[k as never]))
}
const key=(p:string,s:number)=>JSON.stringify([p,s])
export const owner=(id:string)=>tuple(id)[0]
export const empty=():Data=>({base:[],through:0,marks:[],journal:[],acks:[]})
export class Shortfall extends Error{
  available:number
  total:number
  constructor(available:number,total:number){
    super('insufficient')
    this.available=available
    this.total=total
  }
}

// Only retained receipts are replayable. Fold an acknowledged prefix independently
// for each stream and account, never crossing a retained predecessor on either.
export class Ledger{
  legacy?:Mirror
  book=book()
  positions=new Map<string,Position>()
  marks=new Map<string,number>()
  records=new Map<string,Receipt>()
  bySequence=new Map<number,Receipt>()
  refunded=new Map<number,number>()
  sequence=0
  base:Position[]
  retired:[string,number][]
  through:number
  acks=new Set<number>()
  constructor(data:Data=empty()){
    validate(data)
    const {base,marks,through}=structuredClone({base:data.base,marks:data.marks,through:data.through})
    requireValid([base,marks].every(Array.isArray))
    integer(through)
    this.base=base
    this.retired=marks
    this.through=through
    let count=0n
    for(const row of marks){
      const [p,s]=row
      requireValid(row.length===2&&valid(p)&&!this.marks.has(p))
      integer(s,1);count+=BigInt(s);this.marks.set(p,s)
    }
    requireValid(count===BigInt(through))
    // Retain opening receipts and player history even when independent
    // background streams have compacted gaps in the global sequence.
    const checkpoints=new Map<string,Position>()
    for(const p of base){
      bounds(p.id,p.cents);integer(p.revision,1,Math.min(max,through+1))
      requireValid(!checkpoints.has(p.id)&&through>0&&p.id!==capital&&owner(p.id)!=='player')
      checkpoints.set(p.id,p)
    }
    requireValid(!through||base.length>=2)
    this.replay(data,checkpoints)
  }
  // Read a journal that starts with the receipts already posted here.
  replay({journal,acks,legacy,through}:Data,checkpoints=new Map<string,Position>()){
    requireValid([journal,acks].every(Array.isArray))
    let sum=0n
    this.sequence=[...this.bySequence.keys()].at(-1)??0
    for(const r of journal.slice(this.bySequence.size)){
      integer(r.sequence,this.sequence+1)
      this.sequence=r.sequence-1
      const result=this.post(r.request,()=>true),{date}=result.receipt
      // Some browsers wrote the day month first. That must not cost anybody
      // their wallet, but any other date is wrong.
      const [y,m,d]=date.split('-')
      requireValid(!result.duplicate&&[date,m+'/'+d+'/'+y].includes(r.date)&&same(result.receipt,{...r,date}))
      if(r.request.kind==='open'){
        const {id,cents}=r.request.input,p=checkpoints.get(id)
        if(p){
          requireValid(p.revision>(cents?1:0))
          sum+=BigInt(p.cents)-BigInt(cents)
          this.positions.set(id,p)
          checkpoints.delete(id)
        }
      }
    }
    requireValid(sum===0n&&!checkpoints.size)
    integer(through+journal.length,this.sequence)
    this.sequence=through+journal.length
    this.acks=new Set(acks)
    requireValid(this.acks.size===acks.length)
    for(const n of acks)requireValid(this.bySequence.has(n))
    this.legacy=undefined
    if(legacy){
      const row=this.bySequence.get(legacy.sequence)
      requireValid(row&&['city','city-open'].includes(row.request.input.producer))
      this.legacy=readMirror(legacy)
      requireValid(this.legacy)
    }
  }
  // Receipts never change once posted, so a draft and the host can share them.
  fork():Ledger{
    return Object.assign(Object.create(Ledger.prototype),this,{positions:new Map(this.positions),marks:new Map(this.marks),
      records:new Map(this.records),bySequence:new Map(this.bySequence),refunded:new Map(this.refunded),acks:new Set(this.acks)})
  }
  checkpoint():Data{
    return {...(this.legacy?{legacy:this.legacy}:{}),...structuredClone({base:this.base,marks:this.retired,through:this.through}),
      journal:[...this.bySequence.values()],acks:[...this.acks]}
  }
  save():Data{return structuredClone(this.checkpoint())}
  lookup(producer:string,serial:number){
    return this.records.get(key(producer,serial))??(serial>0&&serial<=(this.marks.get(producer)??0)?'retired':'missing')
  }
  post(request:Request,authorize:Authorize){
    validate(request)
    const q=structuredClone(request),c=q.input
    const {producer,serial,actor,place,reason,instant}=c
    requireValid(valid(producer))
    if((this.marks.get(producer)??0)===max&&serial>max)throw Error('exhausted')
    integer(serial,1)
    const old=this.lookup(producer,serial)
    if(old!=='missing'){
      requireValid(old!=='retired','retired')
      requireValid(canonical(old.request)===canonical(q),'conflict')
      return {receipt:old,duplicate:true}
    }
    const mark=this.marks.get(producer)??0
    requireValid(mark<max&&this.sequence<max,'exhausted')
    requireValid(serial===mark+1,'gap')
    requireValid([actor,place,reason].every(valid))
    integer(instant,-8640000000000000,8640000000000000)
    for(const n of [c.priceRevision,c.units,c.discount,c.tax])if(n!==undefined)integer(n,0,limit)
    if(c.rounding!==undefined)integer(c.rounding,-limit,limit)
    for(const s of [c.invoice,c.work,c.escrow])requireValid(s===undefined||valid(s))
    if(c.objects)requireValid(Array.isArray(c.objects)&&c.objects.every(valid))
    if(c.names)requireValid(Array.isArray(c.names)&&c.names.every(a=>Array.isArray(a)&&a.length===2&&a.every(valid)))
    let prepared:Pick<ReturnType<typeof prepare>,'book'> & {gross?:number}|undefined
    let legs:Leg[],opened:Position|undefined,refundTotal=0
    if(q.kind==='open'){
      const {id,cents}=q.input
      tuple(id);integer(cents,0,limit)
      requireValid(!this.positions.has(id),'duplicate')
      requireValid(authorize(c,id,'open'),'unauthorized')
      opened={id,cents:0,revision:0}
      legs=cents?[{id:capital,cents:-cents,revision:this.positions.get(capital)?.revision??0},{id,cents,revision:0}]:[]
    }else if(q.kind==='business'){
      const business=prepare(this,q.input,authorize)
      prepared=business
      legs=business.legs
    }else if(q.kind==='refund'){
      const {original,cents,expected,credential}=q.input
      integer(original,1);integer(cents,1,limit)
      const sale=this.bySequence.get(original)
      // A bank's own refund also returns what the buyer borrowed.
      requireValid(sale&&(sale.request.kind==='transfer'&&!sale.request.input.bank||sale.request.kind==='business'&&sale.request.input.op.type==='sale')&&sale.entries.length===2&&!this.book.credits.has(original),'missing')
      refundTotal=(this.refunded.get(original)??0)+cents
      requireValid(refundTotal<=Math.abs(sale.entries[0].delta),'excess')
      const delivery=sale.request.kind==='business'&&sale.request.input.op.type==='sale'?sale.request.input.op.value.delivery:sale.request.kind==='transfer'?sale.request.input.delivery:undefined
      if(delivery&&refundTotal===Math.abs(sale.entries[0].delta)){
        const reverse=q.input.delivery
        requireValid(reverse&&reverse.receipt==='economy'&&reverse.actor===delivery.sale!.buyer&&reverse.sale?.seller===reverse.actor&&
          reverse.sale.buyer===delivery.actor&&reverse.sale.currency==='CAD'&&reverse.sale.cents===cents&&reverse.minute===Math.floor(c.instant/60000)&&
          reverse.changes.every(x=>x.kind==='sell')&&canonical(reverse.changes.map(x=>x.id))===canonical(delivery.changes.map(x=>x.id)),'delivery')
      }else requireValid(!q.input.delivery)
      const revisions=new Map(expected)
      requireValid(expected.length===2&&revisions.size===2)
      legs=sale.entries.map(({id,delta})=>({id,cents:delta>0?-cents:cents,revision:revisions.get(id)!,credential}))
      if(refundTotal===Math.abs(sale.entries[0].delta))requireValid((c.rounding??0)===-(sale.request.input.rounding??0))
    }else{
      requireValid(q.kind==='transfer'&&Array.isArray(q.input.legs)&&q.input.legs.length>=2)
      legs=q.input.legs
      const {delivery:d,bank}=q.input,back=bank?.refund
      if(bank)prepared=prepareBankTerms(this,q.input,authorize)
      if(d){
        requireValid(d.receipt==='economy'&&d.sale?.buyer===actor&&d.actor===d.sale.seller&&d.sale.currency==='CAD'&&
          d.minute===Math.floor(instant/60000)&&d.changes.length&&d.changes.every(x=>x.kind==='sell'&&valid(x.id))&&
          (bank||legs.length===2)&&legs.some(x=>x.cents===(back?-1:1)*d.sale!.cents&&owner(x.id)===(back?actor:d.actor))&&d.sale.cents>0,'delivery')
      }
      if(back)refundTotal=(this.refunded.get(back.original)??0)+back.cents
    }
    let credit=0n,debit=0n
    const totals=new Map<string,number>()
    for(const {id,cents,revision,credential} of legs){
      integer(cents,-limit,limit);requireValid(cents!==0);integer(revision)
      requireValid(credential===undefined||valid(credential))
      const p=this.positions.get(id)??(opened?.id===id?opened:undefined)
      requireValid(p,'missing');requireValid(p.revision===revision,'stale')
      if(id===capital)requireValid(q.kind==='open')
      if(q.kind!=='open'&&(cents<0||tuple(id)[1]==='clearing'))
        requireValid(authorize(c,id,tuple(id)[1]==='clearing'?'clearing':'debit',credential),'unauthorized')
      if(cents>0)credit+=BigInt(cents)
      else debit-=BigInt(cents)
      requireValid(credit<=BigInt(limit)&&debit<=BigInt(limit))
      totals.set(id,(totals.get(id)??0)+cents)
    }
    requireValid(credit===debit,'unbalanced')
    const entries:Entry[]=[]
    for(const [id,delta] of totals){
      requireValid(delta!==0,'circular')
      const {cents:before,revision}=this.positions.get(id)??opened!
      const after=before+delta
      if(after<0&&tuple(id)[1]!=='clearing')throw new Shortfall(before,-delta)
      bounds(id,after);integer(revision+1)
      entries.push({id,before,after,revision:revision+1,delta})
    }
    const receipt:Receipt={sequence:this.sequence+1,date:civil(instant),request:q,entries}
    if(prepared){
      if(q.kind==='business'&&q.input.op.type==='work')receipt.gross=prepared.gross!
      const invoices=[...prepared.book.bills.values()].filter(i=>i.links.includes(receipt.sequence))
      if(invoices.length)receipt.invoiceIds=invoices.map(i=>i.id)
    }
    seal(receipt)
    if(prepared)this.book=prepared.book
    if(opened)this.positions.set(opened.id,opened)
    for(const {id,after,revision} of entries)this.positions.set(id,{id,cents:after,revision})
    if(q.kind==='refund')this.refunded.set(q.input.original,refundTotal)
    if(q.kind==='transfer'&&q.input.bank?.refund)this.refunded.set(q.input.bank.refund.original,refundTotal)
    this.sequence++
    this.marks.set(producer,serial)
    this.records.set(key(producer,serial),receipt)
    this.bySequence.set(receipt.sequence,receipt)
    return {receipt,duplicate:false}
  }
  // ack certifies that all parties released their claim, including refund rights.
  ack(producer:string,serial:number){
    const r=this.lookup(producer,serial)
    if(typeof r==='string'||this.acks.has(r.sequence)||r.sequence===this.legacy?.sequence)return false
    this.acks.add(r.sequence)
    const counts=new Map<string,number>()
    for(const row of this.bySequence.values())if(row.request.kind!=='open'&&this.acks.has(row.sequence))
      for(const e of row.entries)counts.set(e.id,(counts.get(e.id)??0)+1)
    const base=new Map(this.base.map(p=>[p.id,p])),marks=new Map(this.retired)
    const blocked=new Set<string>()
    for(const row of this.bySequence.values()){
      const {input,kind}=row.request
      if(kind==='open')continue
      if(!this.acks.has(row.sequence)||input.objects||input.invoice||input.work||input.escrow||
        kind==='business'||row.request.kind==='transfer'&&(row.request.input.delivery||row.request.input.bank)||this.book.credits.has(row.sequence)||kind==='refund'||this.refunded.has(row.sequence)||input.serial!==(marks.get(input.producer)??0)+1||
        row.entries.some(e=>blocked.has(e.id)||owner(e.id)==='player'||counts.get(e.id)!<=256)){
        for(const e of row.entries)blocked.add(e.id)
        continue
      }
      for(const {id,after,revision} of row.entries){
        counts.set(id,counts.get(id)!-1)
        base.set(id,{id,cents:after,revision})
      }
      marks.set(input.producer,input.serial)
      this.records.delete(key(input.producer,input.serial))
      this.bySequence.delete(row.sequence);this.acks.delete(row.sequence);this.through++
    }
    this.base=[...base.values()];this.retired=[...marks]
    return true
  }
}
// The host and the store both check every checkpoint. A certified receipt cannot
// change, so replay it once and then only the ones after it. Keep a private list
// of what was replayed. Any other journal replays in full.
let verified:{ledger:Ledger,rows:Receipt[]}|undefined
export const accepts=readonlyGuard((data:unknown)=>{
  try{
    if(!data)return false
    validate(data)
    const {journal,...rest}=data as Data,prior=verified
    const known=prior&&prior.rows.every((r,i)=>r===journal[i])&&
      same([prior.ledger.base,prior.ledger.retired,prior.ledger.through],[rest.base,rest.marks,rest.through])
    const ledger=known?prior.ledger:new Ledger(data as Data)
    if(known){
      // A journal that fails part way leaves this ledger unusable.
      verified=undefined
      ledger.replay(data as Data)
    }
    // Each receipt already matched its replay.
    const {journal:_,...saved}=ledger.checkpoint()
    if(!same(saved,rest))return false
    if(journal.every(reusable))verified={ledger,rows:journal.slice()}
    return true
  }catch{return false}
})
