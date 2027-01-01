import {adapter,batch,opening} from './city.ts'
import {links} from '../game-clock/live.ts'
import {walletId} from '../inventory-and-ownership/index.ts'
import {canonical} from './ledger.ts'
import {prices,check} from './prices.ts'
import {calendar} from './periods.ts'
import {period,type Command,type Operation} from './accounts.ts'
import type {GameClock} from '../game-clock/index.ts'
import type {Data as InventoryData} from '../inventory-and-ownership/index.ts'
export * from './prices.ts'
export * from './accounts.ts'
import type {Context,Thing} from '../feature-modules/index.ts'
import type {SaveState,Snapshot} from '../save-state/service.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {reachable} from '../inventory-and-ownership/rights.ts'
import {Ledger,Shortfall,accepts,account,capital,cash,bank,owner,type Authorize,type Data,type Receipt,type Transfer,type Opening,type Refund} from './ledger.ts'
export * from './ledger.ts'

type Policy={city?:boolean,authorize:Authorize,seed:[string,number][],instant:number}
type Change={owner:string,durability:Snapshot['status'],receipt?:Receipt,cash:number,card:number}
type Listener=(event:Change)=>void
const id='economy'
export const descriptor={version:1,scope:'world',accepts} as const

export function connect(ctx:Context,policy:Policy){
  const store=ctx.get<SaveState>('save-state'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const city=ctx.city?.state
  // A wallet this build cannot read, such as a newer one, may still answer for
  // the cash, so a damaged city file waits for it.
  const found=store.snapshot(id,'status').status
  // Both repairs take the player's goods from the inventory. They wait for a
  // later load if a newer game saved it, or it could not be read just now.
  const ready=!!policy.city&&!['newer','unavailable'].includes(store.snapshot('inventory-and-ownership','status').status)
  if(ready&&(ctx.saved||found==='empty'||found==='corrupt'))city.replaceDamaged(!!ctx.saved)
  // An unreadable wallet can be opened again from the balance and fines that
  // the city last saved. Its own bytes are kept aside first.
  const reopened=ready&&found==='corrupt'&&opening(city).valid&&store.setAside(id)
  // Goods that the inventory holds against a wallet receipt.
  const held=()=>((store.snapshot('inventory-and-ownership').record?.data as InventoryData)?.entries??[])
    .flatMap(e=>'request' in e&&e.request.receipt===id?[e.request]:[])
  // A reopened wallet has no receipts for goods it paid for earlier. Date it
  // after all of them, even if the clock now reads earlier than a sale.
  const instant=reopened?held().reduce((t,q)=>Math.max(t,q.minute*60000),policy.instant):policy.instant
  const initial=store.snapshot(id)
  let durability=initial.status,busy=false,durableWrites=0
  const live=()=>ctx.signal.throwIfAborted()
  let ledger=new Ledger(ctx.saved as Data|undefined)
  const legacy=policy.city&&durability==='empty'?opening(city):undefined
  let protectedRead=!ctx.saved&&durability!=='empty'||legacy?.valid===false
  if(!protectedRead&&durability==='empty'){
    const openings=new Map<string,number>([[capital,0],[cash,legacy?.money??4500],[bank,0],...policy.seed])
    let serial=0
    for(const [id,cents] of openings)ledger.post({kind:'open',input:{producer:'opening',serial:++serial,
      actor:'world',reason:reopened?'reopening':'opening',place:'offsite',instant,id,cents}},()=>true)
  }
  if(legacy?.valid&&legacy.owed)batch(ledger,policy.instant).issue('import',legacy.owed)
  const first=ledger.lookup('opening',1)
  const since=typeof first!=='string'&&first.request.input.reason==='reopening'?first.request.input.instant/60000:-Infinity
  // The player hears about the wallet too, unless everything was lost with it.
  // A city that starts over can have lost that notice before it was seen.
  const told=policy.city?city.data.repaired?.city:undefined
  if(reopened&&told!=='lost'||since>-Infinity&&told==='restarted')city.data.repaired={...city.data.repaired,wallet:true}
  // The tab can close before the city saves against a reopened wallet. If
  // another tab repaired it first, this page leaves both files to that one.
  if(policy.city&&!protectedRead&&(reopened||(city.data.paymentSequence??0)>ledger.sequence)&&!city.walletReopened())protectedRead=true
  const listeners=new Map<string,Set<Listener>>()
  function emit(receipt?:Receipt){
    const targets=new Set(receipt?.entries.map(e=>owner(e.id))??listeners.keys())
    for(const k of receipt?.invoiceIds??[]){
      const bill=ledger.book.bills.get(k)!
      targets.add(owner(bill.creditor));targets.add(owner(bill.debtor))
    }
    for(const [who,set] of [...listeners])if(targets.has(who)){
      const change:Change={owner:who,durability,cash:0,card:0}
      if(receipt){
        change.receipt=receipt
        for(const e of receipt.entries)if(owner(e.id)===who){
          const kind=JSON.parse(e.id)[1]
          if(kind==='cash'||kind==='till')change.cash+=e.delta
          if(['chequing','savings','prepaid'].includes(kind))change.card+=e.delta
        }
      }
      for(const fn of [...set])if(set.has(fn))try{fn(structuredClone(change))}catch{console.warn('economy listener failed')}
    }
  }
  ctx.onCleanup(()=>listeners.clear())
  ctx.onCleanup(store.watch(id,s=>{
    const prior=durability
    durability=s.status
    if(durability==='durable')durableWrites++
    if(!busy&&prior!==durability){
      busy=true
      try{emit()}finally{busy=false}
    }
  }))
  // The instrument is the canonical inventory ID for a physical purse.
  // Only link immutable identity. Always evaluate custody and credentials live.
  const instruments=new Map<string,string>()
  ctx.onCleanup(inv.subscribe({},()=>instruments.clear()))
  const authorize:Authorize=(input,id,action,credential)=>{
    if(!policy.authorize(structuredClone(input),id,action,credential))return false
    const [,kind,instrument]=JSON.parse(id)
    if((kind==='cash'||kind==='till')&&instrument.startsWith('[')){
      let physical=instruments.get(instrument)
      if(!physical){
        physical=inv.get(instrument)?.id
        if(!physical)return false
        instruments.set(instrument,physical)
      }
      const unit=inv.get(physical)
      if(!unit)return false
      if(action==='open')return ![...ledger.positions.keys()].some(a=>JSON.parse(a)[2]===instrument)
      if(!reachable(unit,input.actor,inv.get))return false
      if(!inv.held(input.actor).some(u=>u.id===(unit.path.at(-1)??unit.id)))return false
      if(unit.path.length&&!inv.contents(unit.path[0]).some(u=>u.id===unit.id))return false
    }
    if(credential?.startsWith('[')){
      const access=inv.access(input.actor,credential,instrument,'pay',{minute:Math.floor(input.instant/60000)})
      return access.physical&&access.permission
    }
    return true
  }
  const market=prices(live)
  function deliveryOf(r:Receipt){
    const q=r.request
    const d=q.kind==='refund'||q.kind==='transfer'?q.input.delivery:q.kind==='business'&&q.input.op.type==='sale'?q.input.op.value.delivery:undefined
    return d
  }
  const deliveries=()=>[...ledger.bySequence.values()].flatMap(r=>deliveryOf(r)??[])
  let awaiting=durability==='pending'||durability==='unavailable'
  let reserving=false
  function reconcile(){
    const terms=deliveries()
    const prior=terms.length&&since===-Infinity?[]:held()
    if(terms.length||prior.length)inv.reconcile(id,[...prior.filter(q=>q.minute<=since),...terms])
    awaiting=false
  }
  if(durability==='durable')reconcile()
  ctx.onCleanup(store.watch(id,s=>{
    if(awaiting&&!reserving&&s.status==='durable')reconcile()
  }))
  function guard(){
    check(!busy,'busy')
    check(!protectedRead&&durability!=='conflict','protected')
  }
  const periods=calendar(()=>ledger,authorize,(next,rows)=>{
    live();guard();busy=true
    try{ledger=next;ctx.checkpoint();for(const row of rows)emit(row)}finally{busy=false}
  },live,guard)
  function now(){
    const instant=periods.now()
    if(instant!==undefined)return instant
    if(!ctx.clock)return policy.instant
    const {year,month,day,minute,offset}=ctx.clock.current()
    return Date.UTC(year,month-1,day)+Math.round((minute-offset)*60000)
  }
  function run(request:Receipt['request'],allow=authorize){
    live()
    if(busy)return {status:'busy',durability}
    if(protectedRead||durability==='conflict')return {status:'protected',durability}
    busy=true
    try{
      const input=request.input
      check(input.producer!=='economy:periods'&&(!policy.city||!['city','city-open','opening'].includes(input.producer)),'reserved')
      const prior=ledger.lookup(input.producer,input.serial)
      if(prior!=='missing'){
        const {receipt}=ledger.post(request,allow)
        return {status:'duplicate',receipt:structuredClone(receipt),durability}
      }
      if(request.kind==='business'&&request.input.op.type==='schedule'){
        const v=request.input.op.value
        if(v.price){
          const instant=period(v,0).due
          if(canonical(market.price(v.price,instant))!==canonical(v.price))return {status:'stale',durability}
        }
      }
      const sale=request.kind==='business'&&request.input.op.type==='sale'?request.input.op.value:undefined
      if(sale){
        const q=sale.quote,fresh=market.quote(q.basket,q.tender,input.instant)
        if(canonical(fresh)!==canonical(q))return {status:'stale',fresh,durability}
        if(!sale.contact)return {status:'interrupted',durability}
        if(!sale.delivery&&input.objects?.length)return {status:'delivery',durability}
      }
      const delivery=request.kind==='refund'||request.kind==='transfer'?request.input.delivery:sale?.delivery
      if(delivery){
        const plan=inv.preview(delivery)
        if(plan.status!=='valid')return {status:plan.status==='refused'?plan.reason:'conflict',durability}
        if(sale&&!sale.quote.total){
          check(delivery.changes.every(c=>c.kind==='give'&&c.recipient===input.actor)&&delivery.actor===sale.quote.basket.merchant)
          return {status:inv.commit(delivery).status,durability}
        }
        check(delivery.serial===inv.serial(delivery.producer),'stream')
      }
      if(sale&&!sale.quote.total)return {status:'free',durability}
      const draft=delivery?new Ledger(ledger.save()):ledger
      const {receipt}=draft.post(request,allow)
      if(delivery){
        let confirmed=false
        const original=ledger
        reserving=true
        const result=inv.settleSale(delivery,{source:id,confirm(terms){
          if(confirmed||canonical(terms)!==canonical(delivery))return 'refused'
          confirmed=true;ledger=draft;ctx.checkpoint()
          const saved=store.snapshot(id)
          if(saved.status==='durable'&&canonical((saved.record?.data as Data)?.journal.at(-1))===canonical(receipt))return 'durable'
          awaiting=true
          return 'pending'
        }})
        reserving=false
        if(result.status!=='committed'){
          ledger=original
          throw Error(result.status==='refused'?result.reason:'conflict')
        }
        if(awaiting&&store.snapshot(id).status==='durable')reconcile()
      }else ctx.checkpoint()
      emit(receipt)
      return {status:'committed',receipt:structuredClone(receipt),durability}
    }catch(error){
      if(error instanceof Shortfall)return {status:error.message,available:error.available,total:error.total,shortfall:error.total-error.available,durability}
      return {status:error instanceof Error?error.message:'invalid',durability}
    }finally{reserving=false;busy=false}
  }
  type Base=Omit<Command,'op'>
  const action=<K extends Operation['type']>(type:K)=>(input:Base & {value:Extract<Operation,{type:K}>['value']})=>{
    live()
    const {value,...envelope}=input
    return run({kind:'business',input:{...envelope,op:{type,value} as Operation}})
  }
  if(policy.city){
    // Old city transfers predate work IDs. Match the actual debit and the
    // recipient's opening balance so a delivered payment cannot be reused.
    // As with tagged transfers, only a full refund cancels the purchase.
    city.legacyCashPayment=(party,reason,cost,opening)=>{
      const purse=account(party,'cash','purse')
      for(const {request,sequence,entries} of ledger.bySequence.values()){
        const {input}=request
        if(request.kind==='transfer'&&input.producer==='city'&&input.actor==='player'&&!input.work&&
          input.reason===reason&&(ledger.refunded.get(sequence)??0)<cost&&entries.length===2&&
          entries.some(e=>e.id===cash&&e.delta===-cost)&&
          entries.some(e=>e.id===purse&&e.before===opening&&e.delta===cost))return true
      }
      return false
    }
    ctx.onCleanup(()=>{delete city.legacyCashPayment})
    let pendingMirror=false
    const binding=adapter(city,()=>ledger,(fn,separateSave)=>{
      live()
      if(protectedRead||busy||durability==='conflict')return false
      busy=true
      try{
        const draft=new Ledger(ledger.save()),b=batch(draft,now())
        fn(b)
        if(!b.rows.length)return true
        const mirror={...city.data,paymentSequence:draft.sequence,cash:draft.positions.get(cash)!.cents/100}
        draft.legacy={sequence:draft.sequence,city:JSON.stringify(mirror)}
        const previous=ledger
        ledger=draft
        if(separateSave){
          // A reward saved separately can disappear before pagehide. Retry a
          // transient failure now, then discard both the draft and pending save
          // if the charge could not be committed with its recovery receipt.
          const before=durableWrites
          let committed=false
          try{
            ctx.checkpoint()
            if(durability!=='durable')ctx.checkpoint()
            committed=durability==='durable'&&durableWrites!==before
            if(!committed)return false
          }finally{
            if(!committed){ledger=previous;ctx.checkpoint()}
          }
        }
        pendingMirror=true
        city.data.paymentSequence=draft.sequence
        if(!separateSave)ctx.checkpoint()
        for(const r of b.rows)emit(r)
        return true
      }catch{return false}finally{busy=false}
    },()=>{
      if(ctx.signal.aborted||protectedRead||durability==='conflict')return false
      if(ledger.legacy&&ledger.legacy.sequence===city.data.paymentSequence){
        // The enclosing action may finish its flags after its last posting.
        // Freeze its final projection once, leaving subsequent notes independent.
        if(pendingMirror){
          ledger.legacy.city=JSON.stringify(city.data)
          pendingMirror=false
          ctx.checkpoint()
        }
      }
      if(durability!=='durable')ctx.checkpoint()
      return durability==='durable'
    },!!links.get(ctx.city)?.qa,()=>durability==='conflict')
    ctx.onCleanup(()=>{
      if(city.money!==binding)return
      const {cash,owed}=city.data
      Object.defineProperties(city.data,{
        cash:{value:cash,enumerable:true,writable:true,configurable:true},
        owed:{value:owed,enumerable:true,writable:true,configurable:true}
      })
      // Retained actions must keep using the aborted binding until restart.
      delete binding.adjust
    })
  }
  let bankBound=false
  const service={
    ...market,
    // A bank moves its own float and settlement for a customer in one posting.
    // Its single binding decides authority for its own postings and nothing else.
    bindBank(allow:Authorize){
      live();check(!bankBound,'duplicate')
      bankBound=true
      const bound=()=>check(bankBound,'unbound')
      return {transfer:(input:Transfer)=>{bound();return run({kind:'transfer',input},allow)},
        pay:(input:Base & {value:Extract<Operation,{type:'pay'}>['value']})=>{
          bound()
          const {value,...envelope}=input
          return run({kind:'business',input:{...envelope,op:{type:'pay',value}}},allow)
        },
        /** Post a run of interest closes together, or none of them. */
        batch(requests:Receipt['request'][]){
          bound();live()
          if(busy)return {status:'busy',durability}
          if(protectedRead||durability==='conflict')return {status:'protected',durability}
          busy=true
          try{
            const draft=new Ledger(ledger.save()),rows=requests.map(q=>draft.post(q,allow))
            check(rows.every(r=>!r.duplicate),'conflict')
            ledger=draft;ctx.checkpoint()
            for(const {receipt} of rows)emit(receipt)
            return {status:'committed',durability}
          }catch(error){return {status:error instanceof Error?error.message:'invalid',durability}}finally{busy=false}
        },
        release(){bankBound=false}}
    },
    settle(input:Base & {value:Extract<Operation,{type:'sale'}>['value']}){
      live()
      if(!input?.value?.quote||input.value.delivery&&!Array.isArray(input.value.delivery.changes))return {status:'invalid',durability}
      const {quote,delivery}=input.value
      return action('sale')({...input,rounding:quote.rounding,tax:quote.tax,
        ...(delivery?{objects:delivery.changes.map(x=>x.id)}:{})})
    },
    work:action('work'),issue:action('issue'),pay:action('pay'),
    adjust:action('adjust'),schedule:action('schedule'),mandate:action('mandate'),
    reading(input:Base & {value:Required<Extract<Operation,{type:'period'}>['value']>}){
      live()
      if(!input.value.usage)return {status:'missing',durability}
      return action('period')(input)
    },
    advance:periods.advance,clockParticipant:periods.clockParticipant,
    attachClock(game:GameClock){const off=periods.attachClock(game);ctx.onCleanup(off);return off},
    schedules(){live();return structuredClone([...ledger.book.plans.values()])},
    obligations(who:string,at=now()){
      live()
      return structuredClone([...ledger.book.bills.values()].filter(i=>[i.creditor,i.debtor].some(k=>owner(k)===who))
        .map(i=>({...i,timing:at<i.due?'future':at===i.due?'due':'overdue',
          state:i.void?'void':i.disputed?'disputed':!i.remaining?i.paid?'paid':'credited':i.paid?'partial':'open'})))
    },
    open:(input:Opening)=>run({kind:'open',input}),
    transfer:(input:Transfer)=>run({kind:'transfer',input}),
    refund(input:Refund){
      live()
      const original=ledger.bySequence.get(input.original)
      const prior=ledger.lookup(input.producer,input.serial)
      if(typeof prior!=='string'&&prior.request.kind==='refund'&&input.rounding===undefined&&prior.request.input.rounding!==undefined)
        input={...input,rounding:prior.request.input.rounding}
      const complete=original&&(ledger.refunded.get(input.original)??0)+input.cents===Math.abs(original.entries[0]?.delta)
      if(complete&&input.rounding===undefined)input={...input,rounding:-(original.request.input.rounding??0)}
      return run({kind:'refund',input})
    },
    balance(id:string){live();return ledger.positions.get(id)?.cents??'missing'},
    wallet(who:string){
      live()
      const rows=[...ledger.positions.values()].filter(p=>owner(p.id)===who)
      if(!rows.length&&policy.city&&inv.get(walletId(who)))
        return [{id:JSON.stringify([who,'cash',walletId(who)]),cents:0,revision:0}]
      return rows.length?structuredClone(rows):'missing'
    },
    statement(id:string,before?:number,limit=100){
      live()
      if(!ledger.positions.has(id))return 'missing'
      if(!Number.isInteger(limit)||limit<1||limit>100||before!==undefined&&(!Number.isSafeInteger(before)||before<1))return 'invalid'
      return structuredClone([...ledger.bySequence.values()].reverse().filter(r=>
        (before===undefined||r.sequence<before)&&r.entries.some(e=>e.id===id)).slice(0,limit))
    },
    receipt(p:string,s:number){live();return structuredClone(ledger.lookup(p,s))},
    ack(p:string,s:number){
      live()
      if(busy||protectedRead||durability==='conflict')return false
      const row=ledger.lookup(p,s)
      if(typeof row!=='string'){
        const d=deliveryOf(row)
        if(d){
          const snap=store.snapshot('inventory-and-ownership')
          if(snap.status!=='durable'||!(snap.record?.data as InventoryData).entries.some(e=>'request' in e&&canonical(e.request)===canonical(d)))return false
        }
      }
      busy=true
      try{
        if(!ledger.ack(p,s))return false
        ctx.checkpoint()
        return true
      }finally{busy=false}
    },
    watch(who:string,fn:Listener){
      live()
      let set=listeners.get(who)
      if(!set)listeners.set(who,set=new Set())
      if(set.has(fn))throw Error('duplicate')
      set.add(fn)
      return ()=>{if(set.delete(fn)&&!set.size)listeners.delete(who)}
    }
  }
  return {service,update(){
    if(protectedRead)return
    // Until this is stored the next load would find the damaged wallet again.
    if(reopened&&durability==='empty')ctx.checkpoint()
    if(!periods.active()&&ledger.book.plans.size)periods.advance(now())
  },...(!protectedRead?{save:()=>ledger.save()}:{})}
}
export type Economy=ReturnType<typeof connect>['service']

export default {
  id:'economy',version:1,scope:'world',accepts,requires:['save-state','inventory-and-ownership','game-clock'],
  setup(ctx){
    const clock=ctx.get<GameClock>('game-clock')
    const instance=connect(ctx,{city:true,seed:[],instant:clock.now().instant,
      authorize:(q,id,action,credential)=>{
        const [who,kind]=JSON.parse(id)
        if(action==='open')return q.actor==='world'
        if(action==='clearing')return who===q.actor&&id!==capital
        if(action==='issue')return who===q.actor
        return who===q.actor&&(kind!=='chequing'||!!credential)
      }})
    instance.service.attachClock(clock)
    return instance
  }
} satisfies Thing
