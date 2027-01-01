import {account as ledgerId,cash as purse,bank as chequing,canonical,limit,type Authorize,type Economy,type Receipt,type Leg} from '../economy/thing.ts'
import {itemId,key,profiles,walletId,type Inventory,type Request as Delivery} from '../inventory-and-ownership/index.ts'
import {reachable} from '../inventory-and-ownership/rights.ts'
import type {Context} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {BankTerms} from '../economy/accounts.ts'
import {check,concerns,dateOf,digest,drawer,event,fees,machine,nextDay,note,text,validTerms,validOutcome,whole,
  type Accrual,type Alert,type Card,type Mandate,type Channel,type Data,type Holder,type Line,type Notice,type Outcome,type Terms} from './records.ts'
import {createResponse,type Carrier,type Clear,type Dispatch,type Start,type Supply,type Take,type Witness} from './response.ts'
import {opening,type Hours} from './coverage.ts'
import {advance,allocate,closed,debt,due,interestId,issuers,lineId,lines,postings,releaseClose,sends,statement,taps} from './lending.ts'
export * from './records.ts'

const id='banking-and-cards'
export type Network={id:string,name:string,kind:'bank'|'credit-union'|'private'}
export type Location={id:string,kind:'atm'|'teller',network:string,branch:string,city:string,address:string,level:number,
  entrance:string,services:('deposit'|'withdraw')[],hours?:Hours,float?:number,settlement?:number,
  reader?:{room:string,level:number,x:number,z:number}}
export type Person={id:string,age?:number,guardian?:string,institution:string,branch:string}
/** A shop's reader, paid into one of the shop's own accounts. Lotteries and brokers accept only money the buyer already has. */
export type Merchant={id:string,till:string,collected?:true}
export type Tender='debit'|'cash'|'credit'
/** What a resident has decided to do with money. */
export type Intent={kind:'purchase',cents:number,accepts:Tender[],tender?:Tender}|{kind:'loss',card:string}
/** The daily routine measures walks to open machines and accepts or refuses the trip. */
export type Routine={routes(person:string,terminals:string[]):{terminal:string,metres:number}[],accept(trip:{person:string,terminal:string,metres:number,cents:number}):boolean}
/** Permission a customer gives an operator to collect money again without asking. */
export type Agreement={id:string,merchant:string,agreement:string,cents:number,end:number}
/** Someone who can be sent money, under a name their bank has checked. */
export type Payee={alias:string,person:string,name?:string}
type Contact={actor:string,terminal:string,kind:Terms['kind']|'restock'|'collect'}
export type Identity={session:number,actor:string,owner:string,terminal:string,card?:string,version?:number,proof:unknown}
/** The reader or counter owner answers these from the game state. A string is the reason for a refusal. */
export type Provider={
  status(terminal:string):true|string
  contact(q:Contact):true|string
  /** True for a PIN bound to this card version, actor and session, or for a teller's check of the customer. */
  verify(q:Identity):boolean
}
export type Batch={networks?:Network[],locations?:Location[],people?:Person[],merchants?:Merchant[],contacts?:Payee[],
  /** Phone and web sessions, which need a grant instead of reach. */
  remotes?:string[],provider?:Provider,terminals?:string[],
  /** People who get accounts and cards the first time they use the bank. */
  residents?:Person[],
  /** Fund these reserves on first use instead of now. */
  lazy?:true,
  /** Dates when no counter opens. */
  holidays?:string[],
  carriers?:Carrier[],witness?:Witness,dispatch?:Dispatch}
export type Quote={status:'ready'|'refused',reason?:string,terms:Terms,fee:number,total:number,ceiling:number,
  remaining:number|null,reset:number,available?:number,revisions:[string,number][],
  /** What this payment would borrow, how much a card can still tap and who receives a transfer. */
  borrowed?:{line:Line,cents:number},tap?:number,recipient?:{name:string,institution:string,revision:number}}
type Plan={quote:Quote,borrowed?:Quote['borrowed'],legs:[string,number][],bank?:BankTerms,delivery?:Delivery,bill?:string}
export type Result={status:'committed'|'duplicate'|'refused',reason?:string,terms?:Terms,fee?:number,sequence?:number,
  receipt?:Receipt,durability:string}
export type Update={id:string,subject:string,sequence:number,account:string,kind:Terms['kind']|'receive',cents:number,fee:number,terminal:string,instant:number,from?:string}
/** A machine or counter closed or reopened. Watch its own ID to hear this. */
export type Service={id:string,subject:string,kind:'service',status:string,date:string}
export type Grant=Readonly<{owner:string}>
/** One order that a remote session agreed to pay, usable once while that session lasts. The revision is the account's when it was agreed. */
export type PaymentGrant=Readonly<{card:string,merchant:string,order:string,cents:number,revision:number}>
export type Control={type:'lock'|'unlock'|'cancel'|'replace',card:string}|{type:'overdraft',on:boolean}|{type:'receive',into:'chequing'|'savings'}
type Policy={now?:()=>number,people?:Person[],allow?:Authorize,resident?:(id:string)=>Person|undefined}
type Pass={live:boolean,owner:string,accounts:Set<string>}
type Session={id:number,actor:string,owner:string,terminal:string,channel:Channel,card?:Card,entry?:'tap'|'insert',proof:unknown,pass:Pass,
  permitted:boolean,draft?:Quote,delivery?:Delivery,ended?:string,result?:Result}
const readable=['empty','durable','upgraded','pending']

export function createBanking(ctx:Context,policy:Policy={}){
  const store=ctx.get<SaveState>('save-state'),economy=ctx.get<Economy>('economy'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const live=()=>ctx.signal.throwIfAborted()
  const saved=structuredClone(ctx.saved) as Data|undefined
  let own=store.snapshot(id).status,ledger=store.snapshot('economy').status,busy=false
  // Never replace a save this version could not read.
  const locked=!saved&&own!=='empty'||!readable.includes(ledger)
  // The host leaves this record as it is while the inventory can't be read, yet it still counts as durable.
  const held=!readable.includes(store.snapshot('inventory-and-ownership').status)
  const denied=()=>locked||own==='conflict'||!readable.includes(ledger)
  const vault=economy.bindBank(policy.allow??(()=>true))
  ctx.onCleanup(vault.release)

  const sources=new Map<string,[number,number]>(saved?.sources.map(([k,revision,hash])=>[k,[revision,hash]]))
  const holders=new Map<string,Holder>(saved?.holders.map(h=>[h.person,h]))
  const cards=new Map<string,Card>(saved?.cards.map(c=>[c.id,c]))
  const outcomes=new Map<string,Outcome>(),used=new Map<string,number>(),disputed=new Set<string>()
  const settled=new Set<number>(),acked=new Set<number>(),notices=new Map<string,Notice>()
  const networks=new Map<string,Network>(),terminals=new Map<string,Location>(),providers=new Map<string,Provider>()
  const attached=new Set<string>(),sessions=new Map<string,Session>(),passes=new WeakMap<Grant,Pass>()
  const watchers=new Map<string,Set<(event:Update|Alert|Service)=>void>>()
  const merchants=new Map<string,Merchant>(),remotes=new Set<string>(),payments=new WeakMap<PaymentGrant,{session:Session,used?:true}>()
  const contacts=new Map<string,Payee & {revision:number}>(),sent=new Map<string,number>()
  // The last close this record had seen: the ones after it in the ledger still have to be released.
  const done=new Map<string,number>(saved?.accruals?.map(a=>[a.person+'\n'+a.kind,a.serial-1]))
  const accruals=new Map<string,Accrual>(),alerts=new Map<string,Alert>(saved?.alerts?.map(a=>[a.id,a])),stuck=new Set<string>()
  const residents=new Map<string,Person>(),holidays=new Set<string>(),losses=new Set<string>(saved?.losses)
  const mandates=new Map<string,Mandate>(saved?.mandates?.map(m=>[m.id,m]))
  // Interest state that the saved ledger already agrees with.
  let kept:Accrual[]=saved?.accruals??[],midnight=-Infinity,serial=0,revision=0

  function now(){
    if(policy.now)return policy.now()
    const {year,month,day,minute,offset}=ctx.clock.current()
    return Date.UTC(year,month-1,day)+Math.round((minute-offset)*60000)
  }
  const usage=(owner:string,date:string)=>owner+'\n'+date
  function tally(o:Outcome){
    outcomes.set(event(o.terms),o)
    if(o.channel==='atm'&&o.terms.kind==='withdraw'){
      const k=usage(o.terms.owner,dateOf(o.instant))
      used.set(k,(used.get(k)??0)+o.terms.cents)
    }
    if(o.terms.kind==='send'){
      const k=usage(o.terms.owner,dateOf(o.instant))
      sent.set(k,(sent.get(k)??0)+o.terms.cents)
    }
  }
  function broadcast(o:Outcome){
    for(const subject of concerns(o))notices.set(subject+'\n'+o.sequence,{subject,sequence:o.sequence})
  }
  function evidence(r:Receipt):Outcome|undefined{
    const row=r.request.input.names?.find(n=>n[0]===id)
    if(!row)return
    try{
      const o:Outcome={...JSON.parse(row[1]),instant:r.request.input.instant,sequence:r.sequence}
      if(validOutcome(o))return o
    }catch{/* Another owner's note is not a bank record. */}
  }

  // The ledger decides which operations happened. A bank row without its receipt came
  // from a session whose ledger write failed. A receipt without its row is replayed once.
  if(!locked)for(const o of saved?.outcomes??[]){
    const r=economy.receipt(o.terms.producer,o.terms.serial)
    if(r==='missing')continue
    if(typeof r!=='string'){
      const proof=evidence(r)
      if(!proof||canonical(proof)!==canonical(o)){disputed.add(o.terms.owner);continue}
    }
    tally(o);settled.add(o.sequence)
  }
  for(const n of saved?.notices??[])if(settled.has(n.sequence))notices.set(n.subject+'\n'+n.sequence,n)
  function recover(h:Holder){
    for(const account of [h.chequing,h.savings,lineId(h,'overdraft'),lineId(h,'credit')]){
      let before:number|undefined
      for(;;){
        const rows=economy.statement(account,before)
        if(typeof rows==='string'||!rows.length)break
        for(const r of rows){
          const o=evidence(r)
          if(!o||o.terms.owner!==h.person||outcomes.has(event(o.terms)))continue
          tally(o);settled.add(o.sequence)
          broadcast(o)
        }
        before=rows.at(-1)!.sequence
      }
    }
    for(const kind of ['savings','overdraft','credit'] as const)track(h,kind)
  }
  /** Start counting nights for savings, or for a line from its first loan. */
  function track(h:Holder,kind:Accrual['kind']){
    const k=h.person+'\n'+kind
    if(accruals.has(k)||kind!=='savings'&&economy.balance(lineId(h,kind))==='missing')return
    const first=[...outcomes.values()].filter(o=>o.terms.owner===h.person&&o.borrowed?.line===kind).map(o=>o.instant)
    let row:Accrual|undefined=saved?.accruals?.find(a=>a.person===h.person&&a.kind===kind)??
      {person:h.person,kind,closed:dateOf(Math.min(now(),...first)),rest:0,serial:0}
    // A close whose bank row was lost is still in the ledger.
    while(row){accruals.set(k,row);row=closed(economy,row)}
    midnight=Math.min(midnight,nextDay(accruals.get(k)!.closed))
  }
  /** Charge and pay interest for every midnight that has passed. False means a close is still waiting. */
  function closes(...people:string[]){
    if(now()>=midnight||stuck.size){
      const was=busy
      busy=true
      try{
        const rows=[...accruals.values()].map(a=>({a,...due(economy,holders.get(a.person)!,a,now())})).filter(r=>r.row.closed!==r.a.closed)
        stuck.clear()
        // One person's failed close leaves everybody else's account usable.
        if(rows.length&&!settle(rows))for(const who of new Set(rows.map(r=>r.a.person)))
          if(!settle(rows.filter(r=>r.a.person===who)))stuck.add(who)
        midnight=nextDay(dateOf(now()))
        if(rows.length){keep();ctx.checkpoint()}
      }finally{busy=was}
      if(!was&&deliver())ctx.checkpoint()
    }
    return !people.some(p=>stuck.has(p))
  }
  /** Post a run of closes together or not at all. */
  function settle(rows:({a:Accrual}&ReturnType<typeof due>)[]){
    const run=rows.flatMap(r=>r.closes),banks=[...issuers(run)]
    if(run.length){
      if(!banks.every(a=>open(a)))return false
      const at=new Map(current([...new Set([...run.flatMap(({h})=>[h.savings,h.chequing]),...banks])]))
      const result=vault.batch(postings(run,k=>at.get(k)!))
      if(result.status!=='committed')return false
      ledger=result.durability
    }
    for(const {a,row,alerts:list} of rows){
      accruals.set(a.person+'\n'+a.kind,row)
      for(const x of list)alerts.set(x.id,x)
    }
    return true
  }
  function keep(){if(ledger==='durable')kept=structuredClone([...accruals.values()])}

  function open(account:string,cents=0){
    if(economy.balance(account)!=='missing')return true
    return economy.open({producer:id+'/open/'+account,serial:1,actor:'world',reason:'opening',place:'offsite',
      instant:now(),id:account,cents}).status==='committed'
  }
  const reserve=(t:Location)=>({
    cassette:ledgerId(t.network,'till',t.id),
    settlement:ledgerId(t.network,'chequing','settlement:'+t.id),
    income:ledgerId(t.network,'chequing','fees:'+t.id)
  })
  const balance=(account:string)=>{const n=economy.balance(account);return typeof n==='number'?n:0}
  const base=(t:Location)=>t.kind==='atm'?machine:drawer
  /** Put a new machine's or drawer's first money in, once. */
  function stock(t:Location){
    const box=reserve(t),b=base(t)
    return open(box.cassette,t.float??b.float)&&open(box.settlement,t.settlement??b.settlement)&&open(box.income)
  }
  /** What a reserve holds, including one that nobody has used yet. */
  const reserves=(t:Location)=>{
    const box=reserve(t),b=base(t),of=(id:string,first:number)=>economy.balance(id)==='missing'?first:balance(id)
    return {cassette:of(box.cassette,t.float??b.float),settlement:of(box.settlement,t.settlement??b.settlement)}
  }
  const response=createResponse({rows:locked?[]:saved?.incidents??[],economy,now,terminals,providers,box:reserve,stock,revisions:a=>current(a),
    transfer(input){
      const r=vault.transfer(input)
      if('durability' in r)ledger=r.durability
      return r
    },
    suspend(places,reason){for(const s of [...sessions.values()])if(places.some(t=>t.id===s.terminal))finish(s,reason)},
    changed(places,status){
      for(const t of places)for(const fn of [...watchers.get(t.id)??[]])
        try{fn({id:['service',t.id,status,now()].join('/'),subject:t.id,kind:'service',status,date:dateOf(now())})}catch{console.warn('banking listener failed')}
    }})

  // The first place in a person's own pockets with room for a card.
  function carry(person:string,change:(place:{parent:string,slot:string}|{actor:string,slot:string})=>boolean,pockets=true){
    const wallet=inv.get(walletId(person))
    if(wallet&&wallet.holder===person&&reachable(wallet,person,inv.get)&&change({parent:wallet.id,slot:'insert'}))return true
    return pockets&&!!wallet&&[1,2].some(n=>change({actor:person,slot:'pocket'+n}))
  }
  function inventory(actor:string,change:Parameters<Inventory['commit']>[0]['changes'][number]){
    const q={producer:id,serial:inv.serial(id),actor,minute:Math.floor(now()/60000),changes:[change],expected:{}}
    const plan=inv.preview(q)
    return plan.status==='valid'&&inv.commit({...q,expected:plan.expected}).status==='committed'
  }
  const lockOf=(c:Card)=>JSON.parse(c.account)[2] as string
  /** Put a new card in its owner's own wallet, or hold it at the branch. Never in a pocket or a thief's hands. */
  function issue(h:Holder,branch:string,kind:Card['kind'],number=1){
    const id=itemId('banking-and-cards',key(kind,h.person),number),found=inv.get(id)
    const card:Card={id,person:h.person,kind,issue:number,version:number,account:kind==='debit'?h.chequing:lineId(h,'credit'),branch,status:'active'}
    if(found)card.status='anchor' in found.root?'awaiting':'active'
    else{
      const def={...profiles.card,credentials:[{lock:lockOf(card),version:1,uses:['atm','pay']}]}
      const place=(p:Parameters<Parameters<typeof carry>[1]>[0]|{anchor:string,offsite:true})=>
        inventory(h.person,{kind:'issue',id,def,owner:h.person,place:p})
      if(!carry(h.person,place,false)){
        if(!place({anchor:branch,offsite:true}))return
        card.status='awaiting'
      }
    }
    cards.set(id,card)
    return card
  }
  // The inventory's revocation is the lasting proof of a cancellation, even if the bank's own save failed.
  function revoked(c:Card){
    return !!inv.get(c.id)?.def.credentials?.some(k=>k.lock===lockOf(c)&&k.revoked)
  }
  function enroll(p:Person){
    let h=holders.get(p.id)
    if(!h){
      const rows=economy.wallet(p.id),adopted=typeof rows==='string'?undefined:rows.find(a=>JSON.parse(a.id)[1]==='chequing')?.id
      h={person:p.id,age:p.age??null,...(p.guardian?{guardian:p.guardian}:{}),institution:p.institution,
        chequing:p.id==='player'?chequing:adopted??ledgerId(p.id,'chequing',id+':'+p.id),
        savings:ledgerId(p.id,'savings',id+':'+p.id),
        cash:p.id==='player'?purse:ledgerId(p.id,'cash',walletId(p.id))}
      holders.set(p.id,h)
    }else h.age=p.age??h.age
    if(!contacts.has(p.id))contacts.set(p.id,{alias:p.id,person:p.id,revision:++revision})
    if(denied())return
    for(const a of [h.chequing,h.savings,h.cash])open(a)
    recover(h)
    for(const [kind,age] of [['debit',13],['credit',18]] as const){
      const mine=[...cards.values()].filter(c=>c.person===p.id&&c.kind===kind)
      if(h.age===null||h.age<age)continue
      if(!mine.some(c=>c.status==='cancelled'||inv.get(c.id)))issue(h,p.branch,kind)
      for(const c of mine)if(c.status!=='cancelled'&&revoked(c))c.status='cancelled'
      const last=mine.sort((a,b)=>b.issue-a.issue)[0]
      if(last?.status==='cancelled'&&inv.get(itemId(id,key(kind,p.id),last.issue+1)))issue(h,last.branch,kind,last.issue+1)
    }
  }

  /** Someone's accounts, opened the first time they or anyone else needs them. */
  function member(id:string){
    const h=holders.get(id)
    if(h||denied())return h
    const p=residents.get(id)??policy.resident?.(id)
    if(!p||!networks.has(p.institution))return
    // A person who is not loaded still owns an ordinary wallet.
    if(!inv.get(walletId(id)))inv.adopt({people:[id],marks:[],items:[]})
    enroll(p)
    return holders.get(id)
  }
  function revoke(c:Card){
    if(!inventory(c.person,{kind:'revoke',id:c.id,lock:lockOf(c)}))return false
    c.status='cancelled';losses.delete(c.id)
    for(const other of [...sessions.values()])if(other.card?.id===c.id)finish(other,'card')
    return true
  }
  function tell(c:Card){
    const alert={id:['card',c.id,c.status,now()].join('/'),subject:c.person,kind:'card' as const,card:c.id,status:c.status,date:dateOf(now())}
    alerts.set(alert.id,alert)
  }
  /** Tell an owner that their card was refused somewhere. */
  function refusedCard(card:Card|undefined,reason:string,terminal:string){
    if(!card||!['card','pin'].includes(reason))return
    const id=['access',card.id,reason,terminal,now()].join('/')
    alerts.set(id,{id,subject:card.person,kind:'access',card:card.id,reason,terminal,date:dateOf(now())})
    ctx.checkpoint()
  }

  function finish(s:Session,reason:string){
    if(s.ended)return
    s.ended=reason;s.draft=undefined;s.pass.live=false
    if(sessions.get(place(s))===s)sessions.delete(place(s))
  }
  function ask<T>(fn:()=>T,fallback:T){try{return fn()}catch{return fallback}}
  function service(terminal:string):true|string{
    const provider=providers.get(terminal),t=terminals.get(terminal)
    if(t&&response.held(t))return 'incident'
    if(t&&!opening(t,holidays,now()).open)return 'closed'
    return provider?ask(()=>provider.status(terminal),'reader'):'contact'
  }
  function authority(s:Session){
    const {card}=s
    if(card){
      const current=cards.get(card.id)
      if(current?.status!=='active'||current.version!==card.version)return 'card'
      const access=inv.access(s.actor,card.id,lockOf(card),s.channel==='atm'?'atm':'pay',{minute:Math.floor(now()/60000)})
      if(!access.physical)return 'card'
      s.permitted=access.permission
      if(s.entry==='tap')return true
    }
    const provider=providers.get(s.terminal)
    return provider&&ask(()=>provider.verify({session:s.id,actor:s.actor,owner:s.owner,terminal:s.terminal,proof:s.proof,
      ...(card?{card:card.id,version:card.version}:{})}),false)===true?true:card?'pin':'identity'
  }
  function purseOpen(person:string){
    const wallet=inv.get(walletId(person))
    // The player's starting purse is loose cash until a wallet exists for it.
    return wallet?wallet.holder===person&&reachable(wallet,person,inv.get):person==='player'
  }

  /** Cents tapped on a card since it was issued or last paid with its PIN. */
  function tapped(card:string){
    let sum=0
    for(const o of [...outcomes.values()].filter(o=>o.terms.kind==='purchase'&&o.terms.card===card).sort((a,b)=>a.sequence-b.sequence))
      sum=o.terms.entry==='insert'?0:sum+o.terms.cents
    return sum
  }
  const owes=(h:Holder,line:Line)=>debt(economy,h,line,now())
  /** What a line can still lend. An overdue line lends nothing until it is paid. */
  function room(h:Holder,line:Line|undefined){
    if(!line||h.age===null||h.age<18)return 0
    const d=owes(h,line)
    return d.overdue?0:d.room
  }
  function spender(h:Holder,actor:string){
    return h.age===null?'age':h.age<13&&(!h.guardian||h.guardian!==actor)?'guardian':undefined
  }
  function price(s:Session,terms:Terms,delivery?:Delivery):Plan{
    return ['deposit','withdraw'].includes(terms.kind)?overCounter(s,terms):electronic(s,terms,delivery)
  }
  /** Everything paid without banknotes. */
  function electronic(s:Session,terms:Terms,delivery?:Delivery):Plan{
    const h=holders.get(s.owner)!,{kind,cents}=terms,instant=now(),date=dateOf(instant)
    const quote:Quote={status:'ready',terms,fee:0,total:cents,ceiling:0,remaining:null,reset:nextDay(date),revisions:[]}
    const refuse=(reason:string):Plan=>{
      quote.status='refused';quote.reason=reason
      return {quote,legs:[]}
    }
    const allowed={merchant:['purchase','payout'],remote:['move','send','bill','repay','order','mandate'],atm:['move'],teller:['move','send','bill','repay']}[s.channel]
    if(!validTerms(terms))return refuse(kind==='send'&&!terms.to?'recipient':'invalid')
    if(kind!=='refund'&&!allowed.includes(kind))return refuse('service')
    if(![h.chequing,h.savings].includes(terms.account))return refuse('invalid')
    if(disputed.has(s.owner))return refuse('disputed')
    if(!['refund','payout'].includes(kind)&&spender(h,s.actor))return refuse(spender(h,s.actor)!)
    const own=balance(terms.account),plan:Plan={quote,legs:[]}
    let to=terms.to,line:Line|undefined,limited=limit,tap=Infinity
    if(kind==='purchase'||kind==='order'){
      const card=cards.get(terms.card!)!
      const shop=merchants.get(terms.terminal)
      to=shop?.till
      if(shop?.collected&&card.kind==='credit')return refuse('collected')
      line=shop?.collected?undefined:card.kind==='credit'?'credit':h.overdraft?'overdraft':undefined
      plan.bank={sale:true}
      if(kind==='purchase'&&terms.entry==='tap'){
        tap=Math.max(0,Math.min(taps.each,taps.total-tapped(card.id)))
        quote.tap=tap
      }
    }else if(kind==='send'){
      const c=contacts.get(terms.alias??''),payee=c&&holders.get(c.person)
      if(!payee||to!==(payee.receive==='savings'?payee.savings:payee.chequing))return refuse('recipient')
      if(payee===h)return refuse('self')
      quote.recipient={name:c.name??c.person,institution:payee.institution,revision:c.revision}
      quote.remaining=limited=Math.max(0,sends-(sent.get(usage(s.owner,date))??0))
    }else if(kind==='bill'){
      const bill=economy.obligations(s.owner,instant).find(i=>i.id===terms.bill&&JSON.parse(i.debtor)[0]===s.owner)
      if(!bill||bill.void||!bill.remaining)return refuse('missing')
      if(bill.disputed)return refuse('disputed')
      if(['overdraft','credit'].some(k=>[lineId(h,k as Line),interestId(h,k as Line)].includes(bill.creditor)))return refuse('repay')
      to=bill.creditor;limited=bill.remaining;plan.bill=bill.id
    }else if(kind==='repay'){
      const d=owes(h,terms.line!),main=lineId(h,terms.line!),{pay,interest}=allocate(d,main,cents)
      limited=d.principal+d.interest
      plan.legs=([[terms.account,-cents],[interestId(h,terms.line!),interest],[main,cents-interest]] as [string,number][]).filter(l=>l[1])
      plan.bank={pay}
    }else if(kind==='mandate'){
      to=merchants.get(terms.terminal)?.till
    }else if(kind==='payout'){
      const {till}=merchants.get(terms.terminal)!
      plan.legs=[[till,-cents],[terms.account,cents]]
      quote.revisions=current([till,terms.account]);quote.ceiling=Math.min(balance(till),limit-own)
      return balance(till)<cents?refuse('insufficient'):cents>limit-own?refuse('capacity'):plan
    }else if(kind==='refund'){
      const sale=[...outcomes.values()].find(o=>o.sequence===terms.sale)!,till=merchants.get(terms.terminal)!.till
      const loan=sale.borrowed&&owes(h,sale.borrowed.line).bills.find(i=>i.links[0]===sale.sequence)
      const back=Math.min(cents,loan?.remaining??0)
      plan.legs=([[till,-cents],...(loan?[[loan.creditor,back]]:[]),[terms.account,cents-back]] as [string,number][]).filter(l=>l[1])
      plan.bank={refund:{original:terms.sale!,cents,reduce:back?[[loan!.id,back]]:[]}}
      quote.revisions=current(plan.legs.map(l=>l[0]));quote.ceiling=balance(till)
      return balance(till)<cents?refuse('insufficient'):cents-back>limit-own?refuse('capacity'):{...plan,...(delivery?{delivery}:{})}
    }
    const card=terms.card?cards.get(terms.card):undefined,credit=card?.kind==='credit'
    const funds=(credit?0:own)+room(h,line),free=kind==='repay'?limit:to?limit-balance(to):0
    // Someone else's card says only yes or no, never how much is behind it.
    quote.ceiling=Math.max(0,Math.min(limited,free,tap,s.permitted?funds:limit))
    if(s.permitted)quote.available=funds
    if(kind!=='repay'){
      const borrowed=Math.max(0,cents-(credit?0:own))
      if(cents-borrowed)plan.legs.push([terms.account,-(cents-borrowed)])
      if(borrowed&&line){
        const loan=advance(h,line,terms,borrowed,instant)
        plan.bank={...plan.bank,issue:loan.issue};plan.legs.push(loan.leg)
        plan.borrowed={line,cents:borrowed}
        if(s.permitted)quote.borrowed=plan.borrowed
      }
      if(to)plan.legs.push([to,cents])
    }
    // Every balance this answer read, so a change to any of them makes it stale.
    quote.revisions=current([...new Set([h.chequing,h.savings,...plan.legs.map(l=>l[0]),...(line?[lineId(h,line)]:[])])])
    if(!to&&kind!=='repay'||to&&economy.balance(to)==='missing')return refuse(kind==='send'?'recipient':'missing')
    if(to===terms.account)return refuse('self')
    if(cents>tap)return refuse('pin-required')
    if(kind==='send'&&cents>sends)return refuse('limit')
    if(kind==='send'&&cents>limited)return refuse('daily')
    if(cents>limited)return refuse('excess')
    if(line&&cents>funds&&owes(h,line).overdue)return refuse('overdue')
    if(cents>funds)return refuse('insufficient')
    if(cents>free)return refuse('capacity')
    if(delivery){
      if(delivery.sale?.cents!==cents||delivery.sale.buyer!==s.actor||inv.preview(delivery).status!=='valid')return refuse('stock')
      plan.delivery=delivery
    }
    return plan
  }
  /** Banknotes at a machine or a teller. */
  function overCounter(s:Session,terms:Terms):Plan{
    const t=terminals.get(s.terminal)!,h=holders.get(s.owner)!,instant=now(),date=dateOf(instant)
    const atm=t.kind==='atm',home=h.institution===t.network,withdraw=terms.kind==='withdraw'
    const fee=!atm||!withdraw||home?0:networks.get(t.network)!.kind==='private'?fees.private:fees.foreign
    const box=reserve(t),inside=reserves(t),hand=holders.get(s.actor)?.cash
    const remaining=atm?Math.max(0,machine.daily-(used.get(usage(s.owner,date))??0)):null
    const own=balance(terms.account),line=withdraw&&h.overdraft&&terms.account===h.chequing?'overdraft' as const:undefined
    const funds=own+room(h,line),{cassette,settlement}=inside,carried=hand?balance(hand):0
    let ceiling=withdraw?Math.min(funds-fee,cassette,limit-carried,limit-settlement):
      Math.min(carried,limit-funds,(atm?machine.notes:limit)-cassette,settlement)
    if(atm&&withdraw)ceiling=Math.min(ceiling,machine.withdrawal,remaining!)
    ceiling=Math.max(0,ceiling)
    if(atm)ceiling-=ceiling%note
    const rows=[h.chequing,h.savings,h.cash,...(hand&&hand!==h.cash?[hand]:[]),...Object.values(box),...(line?[lineId(h,line)]:[])]
    const revisions=current(rows)
    const quote:Quote={status:'ready',terms,fee,total:terms.cents+fee,ceiling,remaining,reset:nextDay(date),revisions,
      ...(s.permitted?{available:funds}:{})}
    const refuse=(reason:string):Plan=>({quote:{...quote,status:'refused',reason},legs:[]})
    if(!validTerms(terms)||![h.chequing,h.savings].includes(terms.account))return refuse('invalid')
    if(disputed.has(s.owner))return refuse('disputed')
    if(!t.services.includes(terms.kind as 'deposit'|'withdraw')||(!withdraw||!atm)&&!home)return refuse('service')
    if(!hand||!purseOpen(s.actor))return refuse('wallet')
    const minor=withdraw&&spender(h,s.actor)
    if(minor)return refuse(minor)
    if(atm&&terms.cents%note)return refuse('denomination')
    if(atm&&withdraw&&terms.cents>machine.withdrawal)return refuse('limit')
    if(atm&&withdraw&&terms.cents>remaining!)return refuse('daily')
    if(withdraw&&terms.cents>cassette)return refuse('cassette')
    if(terms.cents>ceiling){
      if(withdraw?terms.cents+fee>funds:terms.cents>carried)return refuse('insufficient')
      return refuse(!withdraw&&terms.cents>settlement?'settlement':'capacity')
    }
    const out=withdraw?1:-1,{cents}=terms,borrowed=withdraw?Math.max(0,cents+fee-own):0
    const loan=borrowed&&line?advance(h,line,terms,borrowed,instant):undefined
    const owing=loan&&{line:line!,cents:borrowed}
    if(owing&&s.permitted)quote.borrowed=owing
    return {quote,...(loan?{borrowed:owing,bank:{issue:loan.issue}}:{}),legs:([[terms.account,borrowed-out*cents-fee],...(loan?[loan.leg]:[]),
      [box.settlement,out*cents],[box.income,fee],[box.cassette,-out*cents],[hand,out*cents]] as [string,number][]).filter(l=>l[1])}
  }
  // Economy exposes revisions through an owner's wallet, so read each owner once.
  function current(accounts:string[]){
    const found=new Map<string,number>()
    for(const owner of new Set(accounts.map(a=>JSON.parse(a)[0] as string))){
      const rows=economy.wallet(owner)
      if(typeof rows!=='string')for(const p of rows)found.set(p.id,p.revision)
    }
    return accounts.map((a):[string,number]=>[a,found.get(a)??0])
  }

  const refused=(reason:string):Result=>({status:'refused',reason,durability:ledger})
  function original(o:Outcome):Result{
    const receipt=economy.receipt(o.terms.producer,o.terms.serial)
    return {status:'duplicate',terms:structuredClone(o.terms),fee:o.fee,sequence:o.sequence,
      ...(typeof receipt==='string'||o.unlawful?{}:{receipt}),durability:ledger}
  }
  function lookup(terms:Terms):Result|undefined{
    const old=outcomes.get(event(terms))
    if(old)return canonical(old.terms)===canonical(terms)?original(old):refused('conflict')
    const other=economy.receipt(terms.producer,terms.serial)
    if(other!=='missing')return refused(other==='retired'?'retired':'conflict')
  }
  function update(n:Notice):Update|undefined{
    const o=[...outcomes.values()].find(o=>o.sequence===n.sequence)
    const payee=!!o&&n.subject!==o.terms.owner
    return o&&{id:event(o.terms),subject:n.subject,sequence:n.sequence,account:payee?o.terms.to!:o.terms.account,
      ...(payee?{kind:'receive' as const,from:o.terms.owner}:{kind:o.terms.kind}),
      cents:o.terms.cents,fee:o.fee,terminal:o.terms.terminal,instant:o.instant}
  }
  function publish(set:Set<(event:Update|Alert|Service)=>void>,message:Update|Alert){
    for(const fn of [...set])if(set.has(fn))try{fn(structuredClone(message))}catch{console.warn('banking listener failed')}
  }
  function deliver(){
    if(busy)return false
    let told=false
    busy=true
    for(const n of [...notices.values()].sort((a,b)=>a.sequence-b.sequence)){
      const set=watchers.get(n.subject),message=set?.size&&update(n)
      if(!message)continue
      notices.delete(n.subject+'\n'+n.sequence);told=true
      publish(set!,message)
    }
    for(const a of [...alerts.values()]){
      const set=watchers.get(a.subject)
      if(!set?.size)continue
      alerts.delete(a.id);told=true
      publish(set,a)
    }
    busy=false
    return told
  }
  // Release the ledger's delivery once both records are on disk.
  function acknowledge(){
    if(held||own!=='durable'||ledger!=='durable')return
    for(const o of outcomes.values())if(settled.has(o.sequence)&&!acked.has(o.sequence)){
      acked.add(o.sequence);economy.ack(o.terms.producer,o.terms.serial)
    }
    for(const a of kept){
      const k=a.person+'\n'+a.kind
      for(let n=done.get(k)??a.serial-1;n<a.serial;)releaseClose(economy,a,++n)
      done.set(k,a.serial)
    }
  }
  function post(s:Session,{quote,legs,bank,delivery,bill,borrowed}:Plan):Result{
    const {terms,fee}=quote,h=holders.get(terms.owner)!,at=new Map(quote.revisions),instant=now()
    // A bank's own loan accounts open with their first use.
    if(!legs.every(([a])=>open(a)))return refused('missing')
    const taken=s.permitted||!terms.card?undefined:inv.get(terms.card)?.thefts?.at(-1)
    const detail={terms,channel:s.channel,fee,...(borrowed?{borrowed}:{}),...(s.permitted?{}:{unlawful:true as const}),...(taken?{case:taken}:{})}
    const envelope={producer:terms.producer,serial:terms.serial,actor:terms.actor,reason:terms.kind,place:terms.terminal,
      instant,names:[[id,canonical(detail)]] as [string,string][]}
    const r=bill?vault.pay({...envelope,expected:legs.map(([a])=>[a,at.get(a)!]),value:{invoice:bill,source:terms.account,cents:terms.cents}}):
      vault.transfer({...envelope,...(delivery?{delivery}:{}),...(bank?{bank}:{}),
        legs:legs.map(([a,cents]):Leg=>({id:a,cents,revision:at.get(a)!}))})
    if(r.status!=='committed'||!('receipt' in r)||!r.receipt)return refused(r.status)
    const o:Outcome={...detail,instant,sequence:r.receipt.sequence}
    tally(o);broadcast(o)
    if(borrowed)track(h,borrowed.line)
    ledger=r.durability
    if(ledger==='durable')settled.add(o.sequence)
    keep();ctx.checkpoint()
    return {status:'committed',terms:structuredClone(terms),fee,sequence:o.sequence,...(o.unlawful?{}:{receipt:r.receipt}),durability:ledger}
  }
  function announce(result:Result){
    if(result.status!=='committed')return result
    if(deliver())ctx.checkpoint()
    acknowledge()
    return result
  }
  // One device session per channel would let the first phone block every other.
  const place=(s:{terminal:string,channel:Channel,owner:string,actor:string})=>s.channel==='remote'?canonical([s.terminal,s.actor,s.owner]):s.terminal

  /** Everyone whose interest must be up to date before an operation. */
  const parties=(t:Terms)=>[t.owner,...(t.to?[JSON.parse(t.to)[0] as string]:[])]
  function handle(s:Session){
    const grant:Grant=Object.freeze({owner:s.owner})
    passes.set(grant,s.pass)
    return Object.freeze({
      id:s.id,grant,
      get ended(){return s.ended},
      /** Price an amount. This holds no money and the customer may ask again. */
      preview(input:Pick<Terms,'producer'|'serial'|'kind'|'cents'>&Partial<Pick<Terms,'account'|'order'|'alias'|'bill'|'line'>>&{delivery?:Delivery}):Quote|Result{
        live()
        if(busy)return refused('busy')
        if(s.ended)return refused(s.ended)
        const h=holders.get(s.owner)!,{producer,serial,kind,cents,account=h.chequing,delivery}=input
        const payee=kind==='send'?member(contacts.get(input.alias??'')?.person??input.alias??''):undefined
        const to=kind==='move'?account===h.savings?h.chequing:h.savings:payee?.receive==='savings'?payee.savings:payee?.chequing
        const terms:Terms={producer,serial,kind,cents,actor:s.actor,owner:s.owner,terminal:s.terminal,account,
          ...(s.card?{card:s.card.id}:{}),...(kind==='purchase'?{entry:s.entry}:{}),...(to?{to}:{}),
          ...Object.fromEntries((['order','alias','bill','line'] as const).flatMap(k=>input[k]===undefined?[]:[[k,input[k]]]))}
        const reason=denied()?'protected':service(s.terminal),allowed=reason===true?authority(s):reason
        if(allowed!==true){finish(s,allowed);refusedCard(s.card,allowed,s.terminal);return refused(allowed)}
        if(!closes(...parties(terms)))return refused('closing')
        s.delivery=delivery&&structuredClone(delivery)
        s.draft=price(s,terms,s.delivery).quote
        return structuredClone(s.draft)
      },
      /** The dispenser, deposit slot or teller handover. Settles the current price once. */
      contact():Result{
        live()
        if(busy)return refused('busy')
        if(s.result?.terms)return lookup(s.result.terms)!
        if(s.ended||!s.draft)return refused(s.ended??'idle')
        const draft=s.draft,{terms}=draft
        let result:Result
        busy=true
        try{
          const old=validTerms(terms)&&lookup(terms)
          const provider=providers.get(s.terminal)
          const reach=denied()?'protected':provider?ask(()=>provider.contact({actor:s.actor,terminal:s.terminal,kind:terms.kind}),'reader'):'contact'
          const open=reach===true?service(s.terminal):reach,allowed=open===true?authority(s):open
          const fresh=allowed===true?closes(...parties(terms))?price(s,terms,s.delivery):undefined:undefined
          if(old)result=old
          else if(!fresh)result=refused(allowed===true?'closing':allowed)
          else if(fresh.quote.status==='refused')result=refused(fresh.quote.reason!)
          else if(canonical(fresh.quote)!==canonical(draft))result=refused('stale')
          else result=post(s,fresh)
        }finally{busy=false}
        if(result.status!=='refused')s.result=result
        finish(s,result.status==='refused'?result.reason!:'complete')
        return announce(result)
      },
      /** Agree to pay one shop order with a card, without the card itself. */
      authorize(input:{card:string,merchant:string,order:string,cents:number}){
        live()
        const c=cards.get(input.card)
        if(s.ended||s.channel!=='remote'||authority(s)!==true||c?.person!==s.owner||c.status!=='active'||
          !merchants.has(input.merchant)||!text(input.order)||!whole(input.cents,1,limit))return undefined
        const grant:PaymentGrant=Object.freeze({card:input.card,merchant:input.merchant,order:input.order,cents:input.cents,revision:current([holders.get(s.owner)!.chequing])[0][1]})
        payments.set(grant,{session:s})
        return grant
      },
      /** Let one operator collect under one agreement, or end that with zero cents. */
      mandate(q:Agreement){
        live()
        if(busy||s.ended||denied())return refused(busy?'busy':s.ended??'protected')
        const h=holders.get(s.owner)!,old=mandates.get(q.id)
        if(!['remote','teller'].includes(s.channel))return refused('service')
        if(authority(s)!==true)return refused('identity')
        if(spender(h,s.actor))return refused(spender(h,s.actor)!)
        if(!text(q.id)||!text(q.agreement)||!whole(q.cents,0,limit)||!whole(q.end)||old&&(old.person!==s.owner||old.merchant!==q.merchant))return refused('invalid')
        if(!merchants.has(q.merchant))return refused('missing')
        if(q.cents)mandates.set(q.id,{id:q.id,person:s.owner,merchant:q.merchant,agreement:q.agreement,cents:q.cents,end:q.end})
        else mandates.delete(q.id)
        ctx.checkpoint()
        return {status:q.cents?'granted':'ended',durability:own}
      },
      /** Lock, unlock, cancel or replace a card, accept or drop the overdraft, or choose where transfers arrive. */
      control(q:Control){
        live()
        if(busy||s.ended||denied())return refused(busy?'busy':s.ended??'protected')
        if(s.channel!=='remote'&&s.channel!=='teller')return refused('service')
        const open=service(s.terminal),allowed=open===true?authority(s):open,h=holders.get(s.owner)!
        if(allowed!==true){finish(s,allowed);return refused(allowed)}
        if(h.age!==null&&h.age<13&&h.guardian!==s.actor)return refused('guardian')
        let status:string=q.type,card:Card|undefined
        if(q.type==='overdraft'){
          const d=owes(h,'overdraft')
          if(h.age===null||h.age<18)return refused('age')
          if(!q.on&&d.principal+d.interest)return refused('debt')
          if(q.on)h.overdraft=true;else delete h.overdraft
        }else if(q.type==='receive'){
          if(q.into==='savings')h.receive='savings';else delete h.receive
        }else{
          card=cards.get(q.card)
          if(card?.person!==s.owner)return refused('card')
          if(q.type==='replace'){
            const last=Math.max(...[...cards.values()].filter(c=>c.person===s.owner&&c.kind===card!.kind).map(c=>c.issue))
            if(card.status!=='cancelled'||card.issue!==last)return refused('current')
            card=issue(h,card.branch,card.kind,last+1)
            if(!card)return refused('capacity')
          }else{
            const from={lock:['active'],unlock:['locked'],cancel:['awaiting','active','locked']}[q.type]
            if(!from.includes(card.status))return refused(card.status)
            if(q.type==='cancel'){if(!revoke(card))return refused('custody')}
            else card.status=q.type==='lock'?'locked':'active'
          }
          status=card.status
          tell(card)
        }
        deliver();ctx.checkpoint()
        return {status,...(card?{card:card.id}:{}),durability:own}
      },
      /** Letting go of a held action before contact abandons it. Afterwards it does nothing. */
      release(){live();if(!s.ended)finish(s,'released')},
      end(reason='left'){live();check(text(reason));finish(s,reason)}
    })
  }
  function begin(q:{actor:string,terminal:string,card?:string,owner?:string,entry?:'tap'|'insert',proof?:unknown}){
    live()
    if(denied())return {status:'protected' as const}
    // Listeners may answer a due notice, so they hear it before anything here is checked.
    closes()
    const {terminal}=q,channel:Channel|undefined=terminals.get(terminal)?.kind??(merchants.has(terminal)?'merchant':remotes.has(terminal)?'remote':undefined)
    if(!channel||!text(q.actor))return {status:'missing' as const}
    const state=service(terminal)
    if(state!==true)return {status:state}
    const bearer=channel==='atm'||channel==='merchant',card=bearer?cards.get(q.card??''):undefined
    if(busy||sessions.has(place({terminal,channel,owner:q.owner??q.actor,actor:q.actor})))return {status:'busy' as const}
    if(bearer&&!card||channel==='atm'&&card!.kind!=='debit')return {status:'card' as const}
    if(channel==='merchant'&&!['tap','insert'].includes(q.entry!))return {status:'card' as const}
    const owner=card?.person??q.owner??q.actor,h=member(owner),spot=terminals.get(terminal)
    // Whoever holds the card receives the cash, so they need a purse too.
    member(q.actor)
    if(spot&&!stock(spot))return {status:'reserve' as const}
    if(!h)return {status:'account' as const}
    const s:Session={id:++serial,actor:q.actor,owner,terminal,channel,...(card?{card:{...card}}:{}),...(channel==='merchant'?{entry:q.entry}:{}),proof:q.proof,permitted:true,
      pass:{live:true,owner,accounts:new Set([h.chequing,h.savings])}}
    const allowed=authority(s)
    if(allowed!==true){refusedCard(card,allowed,terminal);return {status:allowed}}
    sessions.set(place(s),s)
    // The owner has reached the bank, so a loss they already knew about is reported before anything else happens.
    if(!bearer&&s.actor===owner)for(const c of [...losses].map(k=>cards.get(k)!))if(c.person===owner&&revoke(c)){tell(c);ctx.checkpoint()}
    return {status:'open' as const,session:handle(s)}
  }

  function read(account:string,grant:Grant){
    const p=passes.get(grant)
    check(p?.live&&p.accounts.has(account),'unauthorized')
  }
  /** A shop learns the decision, without the customer's balances. */
  function slip({receipt,...rest}:Result):Result{return rest}
  /** The shop's own staff, checked by the owner of its reader. */
  function staffed(m:Merchant|undefined,actor:string,proof:unknown){
    const open=m?service(m.id):'missing'
    if(open!==true)return open
    return ask(()=>providers.get(m!.id)!.verify({session:0,actor,owner:JSON.parse(m!.till)[0],terminal:m!.id,proof}),false)===true||'identity'
  }
  /** Settle a request that comes from a shop's system instead of a customer's session. */
  function direct(terms:Terms,revision:number|undefined,bound:string){
    const h=holders.get(terms.owner)!
    if(revision!==undefined&&current([bound])[0][1]!==revision)return refused('stale')
    if(!closes(h.person))return refused('closing')
    const s:Session={id:0,actor:terms.actor,owner:h.person,terminal:terms.terminal,channel:terms.kind==='mandate'?'remote':'merchant',proof:undefined,permitted:true,
      pass:{live:false,owner:h.person,accounts:new Set()}}
    busy=true
    let result:Result
    try{
      const plan=price(s,terms)
      result=plan.quote.status==='refused'?refused(plan.quote.reason!):post(s,plan)
    }finally{busy=false}
    return slip(announce(result))
  }
  const works=(c:Card|undefined,person:string,use:'pay'|'atm')=>c?.status==='active'&&!revoked(c)&&
    inv.access(person,c.id,lockOf(c),use,{minute:Math.floor(now()/60000)}).physical?c:undefined
  /** Choose how a resident pays, or which machine they visit first. Nothing here moves money. */
  function decide(person:string,intent:Intent,routine?:Routine){
    live()
    if(busy||denied())return {status:busy?'busy':'protected'}
    const h=member(person)
    if(!h)return {status:'missing'}
    if(intent.kind==='loss'){
      const c=cards.get(intent.card)
      if(c?.person!==person)return {status:'card'}
      if(c.status==='cancelled')return {status:'cancelled'}
      const near=[...sessions.values()].find(s=>s.owner===person&&s.actor===person&&(s.channel==='remote'||s.channel==='teller')&&authority(s)===true)
      if(near&&revoke(c))tell(c)
      else losses.add(c.id)
      ctx.checkpoint()
      return {status:near?c.status:'waiting'}
    }
    const {cents,accepts,tender}=intent
    if(!whole(cents,1,limit))return {status:'invalid'}
    const minor=spender(h,person)
    const own=balance(h.chequing),purse=purseOpen(person)?balance(h.cash):0,mine=(kind:Card['kind'])=>[...cards.values()].find(c=>c.person===person&&c.kind===kind&&c.status==='active')
    const debit=works(mine('debit'),person,'pay'),credit=works(mine('credit'),person,'pay')
    const can={debit:!minor&&!!debit&&own>=cents,cash:purse>=cents,credit:!minor&&!!credit&&room(h,'credit')>=cents}
    const pick=[...(tender?[tender]:[]),'debit','cash','credit'].find((t):t is Tender=>accepts.includes(t as Tender)&&can[t as Tender])
    if(pick)return {status:'pay',tender:pick,...(pick==='cash'?{}:{card:(pick==='debit'?debit:credit)!.id})}
    if(!accepts.includes('cash')||minor)return {status:'abandon',reason:minor||'insufficient'}
    // Only cash will do, so fetch the fewest twenties that cover the gap.
    const need=Math.ceil((cents-purse)/note)*note,card=works(mine('debit'),person,'atm')
    if(!card||!purseOpen(person))return {status:'abandon',reason:'card'}
    if(need>machine.withdrawal)return {status:'abandon',reason:'limit'}
    const open=[...terminals.values()].filter(t=>t.kind==='atm'&&t.services.includes('withdraw')&&service(t.id)===true).map(t=>t.id)
    const trip=routine&&ask(()=>routine.routes(person,open),[]).filter(r=>open.includes(r.terminal)&&Number.isFinite(r.metres)&&r.metres>=0)
      .sort((a,b)=>a.metres-b.metres||(a.terminal<b.terminal?-1:1))[0]
    if(!trip)return {status:'abandon',reason:'route'}
    const {quote}=overCounter({id:0,actor:person,owner:person,terminal:trip.terminal,channel:'atm',card,proof:undefined,permitted:true,pass:{live:false,owner:person,accounts:new Set()}},
      {producer:id,serial:1,kind:'withdraw',cents:need,actor:person,owner:person,terminal:trip.terminal,account:h.chequing})
    if(quote.status!=='ready'||quote.borrowed)return {status:'abandon',reason:quote.reason??'insufficient'}
    const visit={person,terminal:trip.terminal,metres:trip.metres,cents:need}
    if(!ask(()=>routine!.accept({...visit}),false))return {status:'abandon',reason:'declined'}
    return {status:'visit',...visit,fee:quote.fee,card:card.id}
  }
  /** The resident has walked there. Everything is checked again at the machine. */
  function arrive(visit:{person:string,terminal:string,cents:number,card:string},q:{producer:string,serial:number,proof:unknown}):Result{
    const s=begin({actor:visit.person,terminal:visit.terminal,card:visit.card,proof:q.proof})
    if(!('session' in s)||!s.session)return refused(s.status)
    const quote=s.session.preview({producer:q.producer,serial:q.serial,kind:'withdraw',cents:visit.cents})
    if(quote.status==='ready'&&'borrowed' in quote&&quote.borrowed){s.session.end('insufficient');return refused('insufficient')}
    const result=s.session.contact()
    s.session.end()
    return result
  }
  /** Run one step of a robbery or a cash delivery without letting its listeners start another. */
  function guarded<T>(step:()=>T){
    live()
    if(busy||denied())return {status:busy?'busy':'protected'}
    busy=true
    try{return step()}finally{busy=false;ctx.checkpoint()}
  }
  function replay(q:{producer:string,serial:number},want:Partial<Terms>):Result|undefined{
    const old=outcomes.get(event(q))
    if(old)return Object.entries(want).every(([k,v])=>old.terms[k as keyof Terms]===v)?original(old):refused('conflict')
    if(economy.receipt(q.producer,q.serial)!=='missing')return refused('conflict')
  }
  const api={
    begin,
    /** A shop charges the order its customer agreed to. Anything that differs from the grant pays nothing. */
    order(q:{producer:string,serial:number,merchant:string,order:string,cents:number,delivery?:Delivery,revision?:number},grant:PaymentGrant):Result{
      live()
      if(busy||denied())return refused(busy?'busy':'protected')
      closes()
      const {producer,serial,merchant,order,cents}=q
      const old=replay(q,{kind:'order',terminal:merchant,order,cents})
      if(old)return slip(old)
      const p=payments.get(grant),c=p&&cards.get(grant.card),s=p?.session
      if(!p||!c||p.used||s!.ended||merchant!==grant.merchant||order!==grant.order||cents!==grant.cents)return refused('grant')
      const open=service(merchant),link=open===true?service(s!.terminal):open,allowed=link===true?authority(s!):link
      if(allowed!==true)return refused(allowed)
      if(c.status!=='active'||revoked(c))return refused('card')
      if(stuck.has(s!.owner))return refused('closing')
      if(q.revision!==undefined&&current([holders.get(s!.owner)!.chequing])[0][1]!==q.revision)return refused('stale')
      busy=true
      let result:Result
      try{
        const h=holders.get(s!.owner)!
        const plan=price(s!,{producer,serial,kind:'order',cents,actor:s!.actor,owner:s!.owner,terminal:merchant,account:h.chequing,card:c.id,order},q.delivery)
        result=plan.quote.status==='refused'?refused(plan.quote.reason!):post(s!,plan)
      }finally{busy=false}
      if(result.status==='committed')p.used=true
      return slip(announce(result))
    },
    /** A shop returns all or part of one card sale. It clears what that sale borrowed before the rest reaches the deposit. */
    refund(q:{producer:string,serial:number,merchant:string,actor:string,proof:unknown,sale:number,cents:number,delivery?:Delivery}):Result{
      live()
      if(busy||denied())return refused(busy?'busy':'protected')
      closes()
      const {producer,serial,merchant,sale,cents}=q,m=merchants.get(merchant)
      const old=replay(q,{kind:'refund',terminal:merchant,sale,cents})
      if(old)return slip(old)
      const o=[...outcomes.values()].find(o=>o.sequence===sale),provider=providers.get(merchant),open=service(merchant)
      if(open!==true)return refused(open)
      if(!m||!o||o.terms.terminal!==merchant||!['purchase','order'].includes(o.terms.kind))return refused('missing')
      const seller=JSON.parse(m.till)[0] as string,{owner,account,card}=o.terms
      if(!ask(()=>provider!.verify({session:0,actor:q.actor,owner:seller,terminal:merchant,proof:q.proof}),false))return refused('identity')
      if(stuck.has(owner))return refused('closing')
      const s:Session={id:0,actor:seller,owner,terminal:merchant,channel:'merchant',proof:undefined,permitted:true,pass:{live:false,owner,accounts:new Set()}}
      busy=true
      let result:Result
      try{
        const plan=price(s,{producer,serial,kind:'refund',cents,actor:seller,owner,terminal:merchant,account,...(card?{card}:{}),sale},q.delivery)
        result=plan.quote.status==='refused'?refused(plan.quote.reason!):post(s,plan)
      }finally{busy=false}
      return slip(announce(result))
    },
    /** Collect a payment the customer agreed to in advance. Only the named operator and agreement can use it, before it ends. */
    collectMandate(q:{producer:string,serial:number,merchant:string,mandate:string,agreement:string,cents:number,revision?:number}):Result{
      live()
      if(busy||denied())return refused(busy?'busy':'protected')
      const {producer,serial,merchant,agreement,cents}=q
      const old=replay(q,{kind:'mandate',terminal:merchant,order:agreement,cents})
      if(old)return slip(old)
      const m=mandates.get(q.mandate),open=service(merchant)
      if(!m||m.merchant!==merchant||m.agreement!==agreement)return refused('mandate')
      if(now()>=m.end)return refused('expired')
      if(cents>m.cents)return refused('excess')
      if(open!==true)return refused(open)
      const h=holders.get(m.person)!
      return direct({producer,serial,kind:'mandate',cents,actor:m.person,owner:m.person,terminal:merchant,account:h.chequing,order:agreement},q.revision,h.chequing)
    },
    /** Pay a person from an operator's own funded account: winnings, a sale, a grant or a benefit. */
    payout(q:{producer:string,serial:number,merchant:string,actor:string,proof:unknown,person:string,cents:number,order:string,revision?:number}):Result{
      live()
      if(busy||denied())return refused(busy?'busy':'protected')
      const {producer,serial,merchant,person,cents,order}=q,m=merchants.get(merchant)
      const old=replay(q,{kind:'payout',terminal:merchant,owner:person,cents,order})
      if(old)return slip(old)
      const open=staffed(m,q.actor,q.proof)
      if(open!==true)return refused(open)
      const h=member(person)
      if(!h||!text(order))return refused('recipient')
      return direct({producer,serial,kind:'payout',cents,actor:JSON.parse(m!.till)[0],owner:person,terminal:merchant,
        account:h.receive==='savings'?h.savings:h.chequing,order},q.revision,m!.till)
    },
    decide,arrive,
    /** The owner of a crime reports it, takes the cash and later clears it. One case covers every report of one act. */
    incident(type:'start'|'take'|'clear',evidence:Start|Take|Clear):{status:string,case?:string,report?:string,taken?:number,left?:number|'missing'}{
      return guarded(()=>type==='start'?response.start(evidence as Start):type==='take'?response.take(evidence as Take):response.clear(evidence as Clear))
    },
    incidents(){live();return response.history()},
    /** A cash carrier fills or empties a machine or drawer. */
    supply(q:Supply){return guarded(()=>response.supply(q))},
    /** Move a card waiting at a branch into its owner's wallet or pocket, during a session at that counter. */
    collect(grant:Grant,card:string){
      live()
      const p=passes.get(grant),c=cards.get(card),s=[...sessions.values()].find(s=>s.pass===p)
      if(busy||denied())return refused(busy?'busy':'protected')
      if(!p?.live||!s||!c||c.person!==s.actor||c.status!=='awaiting'||terminals.get(s.terminal)?.kind!=='teller'||
        terminals.get(s.terminal)?.branch!==c.branch||revoked(c))return refused('unauthorized')
      const allowed=authority(s)
      if(allowed!==true)return refused(allowed)
      if(!carry(s.actor,place=>inventory(s.actor,{kind:'move',id:c.id,place})))return refused('capacity')
      c.status='active';ctx.checkpoint()
      return {status:'collected' as const,card,durability:own}
    },
    available(account:string,grant:Grant){live();read(account,grant);return economy.balance(account)},
    history(account:string,before:number|undefined,rows:number,grant:Grant){
      live();read(account,grant)
      return economy.statement(account,before,rows)
    },
    profile(subject:string,grant:Grant){
      live()
      const p=passes.get(grant),h=holders.get(subject)
      check(h&&p?.live&&p.owner===subject,'unauthorized')
      closes()
      const date=dateOf(now())
      const borrowing=h.age!==null&&h.age>=18?(['overdraft','credit'] as const).map(line=>{
        const {bills,principal,interest,room,overdue}=owes(h,line),on=line==='credit'||!!h.overdraft
        return {line,on,limit:lines[line].limit,rate:lines[line].rate,principal,interest,room:on?room:0,overdue,due:bills.length?Math.min(...bills.map(i=>i.due)):null,
          ...(line==='credit'?{statement:statement(bills.map(i=>({main:i.creditor===lineId(h,line),due:i.due,remaining:i.remaining})),date)}:{})}
      }):[]
      return {institution:h.institution,name:networks.get(h.institution)?.name,
        accounts:[h.chequing,h.savings].map(a=>({id:a,kind:JSON.parse(a)[1] as 'chequing'|'savings',cents:economy.balance(a)})),
        withdrawals:{remaining:Math.max(0,machine.daily-(used.get(usage(subject,date))??0)),reset:nextDay(date)},
        borrowing,transfers:{remaining:Math.max(0,sends-(sent.get(usage(subject,date))??0)),into:h.receive??'chequing'},
        cards:[...cards.values()].filter(c=>c.person===subject).map(({id,kind,version,status,branch})=>({id,kind,version,status,branch}))}
    },
    locations(city?:string){
      live()
      return [...terminals.values()].filter(t=>!city||t.city===city).map(t=>{
        const state=denied()?'protected':service(t.id),{next}=opening(t,holidays,now())
        return {terminal:t.id,branch:t.branch,kind:t.kind,network:t.network,name:networks.get(t.network)!.name,municipality:t.city,
          address:t.address,level:t.level,entrance:t.entrance,services:[...t.services],status:state===true?'open':state,next,
          reserved:sessions.has(t.id),...(t.reader?{reader:{...t.reader}}:{})}
      })
    },
    /** Return the first answer to a command, or say that it never settled. */
    outcome(terms:Terms):Result{live();check(validTerms(terms));return lookup(terms)??refused('missing')},
    /** Stop whatever session a machine is running, for a broken reader or a closing branch. */
    interrupt(terminal:string,reason:string){
      live();check(text(reason))
      const open=[...sessions.values()].filter(s=>s.terminal===terminal)
      for(const s of open)finish(s,reason)
      return !!open.length
    },
    watch(subject:string,fn:(event:Update|Alert|Service)=>void){
      live()
      let set=watchers.get(subject)
      if(!set)watchers.set(subject,set=new Set())
      check(!set.has(fn),'duplicate')
      set.add(fn)
      if(deliver())ctx.checkpoint()
      return ()=>{if(set.delete(fn)&&!set.size&&watchers.get(subject)===set)watchers.delete(subject)}
    },
    /** Attach a revisioned set of branches, people and the owner of their readers. Returns its cleanup. */
    register(source:string,revision:number,batch:Batch){
      live();check(!busy,'busy');check(text(source)&&whole(revision,1))
      check(!attached.has(source),'duplicate')
      const {provider,witness,dispatch,...rows}=batch,hash=digest(rows),last=sources.get(source)
      check(!last||revision>=last[0],'stale')
      check(!last||revision!==last[0]||hash===last[1],'conflict')
      const all=new Map(networks)
      for(const n of rows.networks??[]){
        check(text(n.id)&&text(n.name)&&['bank','credit-union','private'].includes(n.kind))
        check(!all.has(n.id)||canonical(all.get(n.id))===canonical(n),'conflict')
        all.set(n.id,n)
      }
      for(const h of rows.holidays??[])check(/^\d{4}-\d\d-\d\d$/.test(h))
      for(const p of rows.residents??[])check(text(p.id)&&text(p.branch)&&all.has(p.institution)&&(p.age===undefined||whole(p.age,0,150))&&!residents.has(p.id),'conflict')
      const places=rows.locations??[],shops=rows.merchants??[],channels=rows.remotes??[],payees=rows.contacts??[]
      const added=[...places.map(t=>t.id),...shops.map(m=>m.id),...channels],served=rows.terminals??added
      const known=(t:string)=>terminals.has(t)||merchants.has(t)||remotes.has(t)
      check(added.every(text)&&!added.some(known)&&new Set(added).size===added.length,'conflict')
      for(const m of shops)check(economy.balance(m.till)!=='missing'&&JSON.parse(m.till)[1]!=='clearing','missing')
      for(const c of payees)check(text(c.alias)&&text(c.person)&&(c.name===undefined||text(c.name))&&!contacts.has(c.alias)&&
        payees.filter(x=>x.alias===c.alias).length===1,'conflict')
      for(const t of places){
        check([t.id,t.branch,t.city,t.address,t.entrance].every(text)&&['atm','teller'].includes(t.kind)&&Number.isSafeInteger(t.level))
        check(all.has(t.network),'conflict')
        check(Array.isArray(t.services)&&t.services.every(s=>['deposit','withdraw'].includes(s)))
        check(t.hours===undefined||t.hours.length===7&&t.hours.every(h=>h===null||whole(h[0],0,1439)&&whole(h[1],h[0]+1,1440)))
        for(const n of [t.float,t.settlement])check(n===undefined||whole(n,0,limit))
        check(t.kind!=='atm'||(t.float??0)%note===0&&(t.float??0)<=machine.notes)
      }
      if(provider)for(const t of served)check(!providers.has(t)&&(known(t)||added.includes(t)),'conflict')
      const people=rows.people??[]
      for(const p of people)check(text(p.id)&&text(p.branch)&&all.has(p.institution)&&all.get(p.institution)!.kind!=='private'&&
        (p.age===undefined||whole(p.age,0,150))&&(p.guardian===undefined||text(p.guardian)))
      const unanswered=response.attach({witness,dispatch,carriers:rows.carriers})
      attached.add(source);sources.set(source,[revision,hash])
      for(const h of rows.holidays??[])holidays.add(h)
      for(const p of rows.residents??[])residents.set(p.id,p)
      for(const [k,n] of all)networks.set(k,structuredClone(n))
      for(const t of places){
        terminals.set(t.id,structuredClone(t))
        if(!denied()&&!rows.lazy)stock(t)
      }
      for(const m of shops)merchants.set(m.id,{...m})
      for(const t of channels)remotes.add(t)
      if(provider)for(const t of served)providers.set(t,provider)
      for(const p of people)enroll(p)
      for(const c of payees)contacts.set(c.alias,{...c,revision:++revision})
      // A dispatcher that has just connected hears about every case still waiting.
      if(dispatch&&!denied())guarded(response.flush)
      ctx.checkpoint()
      let on=true
      return ()=>{
        if(!on)return
        on=false
        if(ctx.signal.aborted)return
        attached.delete(source);unanswered()
        for(const h of rows.holidays??[])holidays.delete(h)
        for(const p of rows.residents??[])residents.delete(p.id)
        const gone=new Set([...provider?served:[],...added])
        for(const t of gone){
          for(const s of [...sessions.values()])if(s.terminal===t)finish(s,'unloaded')
        }
        if(provider)for(const t of served)if(providers.get(t)===provider)providers.delete(t)
        for(const t of added){terminals.delete(t);merchants.delete(t);remotes.delete(t)}
        for(const c of payees)contacts.delete(c.alias)
      }
    }
  }

  ctx.onCleanup(store.watch(id,s=>{own=s.status}))
  ctx.onCleanup(store.watch('economy',s=>{
    const waiting=ledger!=='durable'
    ledger=s.status
    // A retried ledger write also makes its bank rows safe to keep.
    if(ledger==='durable'&&waiting&&!busy){
      for(const o of outcomes.values())settled.add(o.sequence)
      keep();ctx.checkpoint();acknowledge()
    }
  }))
  ctx.onCleanup(()=>{for(const s of sessions.values())finish(s,'stopped');watchers.clear()})
  if(!denied()){for(const h of holders.values())recover(h);keep()}
  const save=():Data=>structuredClone({
    sources:[...sources].map(([k,[revision,hash]]):[string,number,number]=>[k,revision,hash]),
    holders:[...holders.values()],cards:[...cards.values()],
    outcomes:[...outcomes.values()].filter(o=>settled.has(o.sequence)),
    notices:[...notices.values()].filter(n=>settled.has(n.sequence)),
    accruals:kept,mandates:[...mandates.values()],incidents:response.save(),losses:[...losses],
    alerts:[...alerts.values()].filter(a=>a.kind==='card'||a.kind==='access'||kept.some(k=>k.person===a.subject&&k.kind===a.line&&k.closed>=a.date))
  })
  let wait=0
  /** Close the books at midnight even when nobody is banking. */
  function tick({dt}:{dt:number}){
    wait-=dt
    if(wait>0||busy||denied())return
    wait=1
    closes()
    busy=true
    const sent=response.flush()
    busy=false
    if(deliver()||sent)ctx.checkpoint()
    acknowledge()
  }
  return {service:api,update:tick,...(locked?{}:{save})}
}
export type Banking=ReturnType<typeof createBanking>['service']
export type BankSession=Extract<ReturnType<Banking['begin']>,{session:unknown}>['session']
