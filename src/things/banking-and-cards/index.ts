import {account as ledgerId,cash as purse,bank as chequing,canonical,limit,type Economy,type Receipt,type Leg} from '../economy/thing.ts'
import {itemId,key,profiles,walletId,type Inventory} from '../inventory-and-ownership/index.ts'
import {reachable} from '../inventory-and-ownership/rights.ts'
import type {Context} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import {check,dateOf,digest,drawer,event,fees,machine,nextDay,note,text,validTerms,validOutcome,whole,
  type Card,type Data,type Holder,type Notice,type Outcome,type Terms} from './records.ts'
export * from './records.ts'

const id='banking-and-cards'
export type Network={id:string,name:string,kind:'bank'|'credit-union'|'private'}
export type Location={id:string,kind:'atm'|'teller',network:string,branch:string,city:string,address:string,level:number,
  entrance:string,services:('deposit'|'withdraw')[],float?:number,settlement?:number,
  reader?:{room:string,level:number,x:number,z:number}}
export type Person={id:string,age?:number,guardian?:string,institution:string,branch:string}
type Contact={actor:string,terminal:string,kind:Terms['kind']}
export type Identity={session:number,actor:string,owner:string,terminal:string,card?:string,version?:number,proof:unknown}
/** The reader or counter owner answers these from the game state. A string is the reason for a refusal. */
export type Provider={
  status(terminal:string):true|string
  contact(q:Contact):true|string
  /** True for a PIN bound to this card version, actor and session, or for a teller's check of the customer. */
  verify(q:Identity):boolean
}
export type Batch={networks?:Network[],locations?:Location[],people?:Person[],provider?:Provider,terminals?:string[]}
export type Quote={status:'ready'|'refused',reason?:string,terms:Terms,fee:number,total:number,ceiling:number,
  remaining:number|null,reset:number,available?:number,revisions:[string,number][]}
export type Result={status:'committed'|'duplicate'|'refused',reason?:string,terms?:Terms,fee?:number,sequence?:number,
  receipt?:Receipt,durability:string}
export type Update={id:string,subject:string,sequence:number,account:string,kind:Terms['kind'],cents:number,fee:number,terminal:string,instant:number}
export type Grant=Readonly<{owner:string}>
type Policy={now?:()=>number,people?:Person[]}
type Pass={live:boolean,owner:string,accounts:Set<string>}
type Session={id:number,actor:string,owner:string,terminal:string,card?:Card,proof:unknown,pass:Pass,
  permitted:boolean,draft?:Quote,ended?:string,result?:Result}
const readable=['empty','durable','upgraded','pending']

export function createBanking(ctx:Context,policy:Policy={}){
  const store=ctx.get<SaveState>('save-state'),economy=ctx.get<Economy>('economy'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const live=()=>ctx.signal.throwIfAborted()
  const saved=structuredClone(ctx.saved) as Data|undefined
  let own=store.snapshot(id).status,ledger=store.snapshot('economy').status,busy=false
  // Never replace a save this version could not read.
  const locked=!saved&&own!=='empty'||!readable.includes(ledger)
  const denied=()=>locked||own==='conflict'||!readable.includes(ledger)
  const vault=economy.bindBank(()=>true)
  ctx.onCleanup(vault.release)

  const sources=new Map<string,[number,number]>(saved?.sources.map(([k,revision,hash])=>[k,[revision,hash]]))
  const holders=new Map<string,Holder>(saved?.holders.map(h=>[h.person,h]))
  const cards=new Map<string,Card>(saved?.cards.map(c=>[c.id,c]))
  const outcomes=new Map<string,Outcome>(),used=new Map<string,number>(),disputed=new Set<string>()
  const settled=new Set<number>(),acked=new Set<number>(),notices=new Map<number,Notice>()
  const networks=new Map<string,Network>(),terminals=new Map<string,Location>(),providers=new Map<string,Provider>()
  const attached=new Set<string>(),sessions=new Map<string,Session>(),passes=new WeakMap<Grant,Pass>()
  const watchers=new Map<string,Set<(event:Update)=>void>>()
  let serial=0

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
  for(const n of saved?.notices??[])if(settled.has(n.sequence))notices.set(n.sequence,n)
  function recover(h:Holder){
    for(const account of [h.chequing,h.savings]){
      let before:number|undefined
      for(;;){
        const rows=economy.statement(account,before)
        if(typeof rows==='string'||!rows.length)break
        for(const r of rows){
          const o=evidence(r)
          if(!o||o.terms.owner!==h.person||outcomes.has(event(o.terms)))continue
          tally(o);settled.add(o.sequence)
          notices.set(o.sequence,{subject:h.person,sequence:o.sequence})
        }
        before=rows.at(-1)!.sequence
      }
    }
  }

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

  // The first place in a person's own pockets with room for a card.
  function carry(person:string,change:(place:{parent:string,slot:string}|{actor:string,slot:string})=>boolean){
    const wallet=inv.get(walletId(person))
    if(wallet&&wallet.holder===person&&reachable(wallet,person,inv.get)&&change({parent:wallet.id,slot:'insert'}))return true
    return !!wallet&&[1,2].some(n=>change({actor:person,slot:'pocket'+n}))
  }
  function inventory(actor:string,change:Parameters<Inventory['commit']>[0]['changes'][number]){
    const q={producer:id,serial:inv.serial(id),actor,minute:Math.floor(now()/60000),changes:[change],expected:{}}
    const plan=inv.preview(q)
    return plan.status==='valid'&&inv.commit({...q,expected:plan.expected}).status==='committed'
  }
  function issue(h:Holder,branch:string){
    const source=key('debit',h.person),card=itemId(id,source,1)
    const found=inv.get(card)
    let status:Card['status']='active'
    if(found)status='anchor' in found.root?'awaiting':'active'
    else{
      const def={...profiles.card,credentials:[{lock:JSON.parse(h.chequing)[2],version:1,uses:['atm','pay']}]}
      const place=(p:Parameters<Parameters<typeof carry>[1]>[0]|{anchor:string,offsite:true})=>
        inventory(h.person,{kind:'issue',id:card,def,owner:h.person,place:p})
      if(!inv.get(walletId(h.person))||!carry(h.person,place)){
        if(!place({anchor:branch,offsite:true}))return
        status='awaiting'
      }
    }
    cards.set(card,{id:card,person:h.person,kind:'debit',issue:1,version:1,account:h.chequing,branch,status})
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
    if(denied())return
    for(const a of [h.chequing,h.savings,h.cash])open(a)
    recover(h)
    if(h.age!==null&&h.age>=13&&![...cards.values()].some(c=>c.person===p.id&&(c.status==='cancelled'||inv.get(c.id))))issue(h,p.branch)
  }

  function finish(s:Session,reason:string){
    if(s.ended)return
    s.ended=reason;s.draft=undefined;s.pass.live=false
    if(sessions.get(s.terminal)===s)sessions.delete(s.terminal)
  }
  function ask<T>(fn:()=>T,fallback:T){try{return fn()}catch{return fallback}}
  function service(terminal:string):true|string{
    const provider=providers.get(terminal)
    return provider?ask(()=>provider.status(terminal),'reader'):'contact'
  }
  function authority(s:Session){
    const {card}=s
    if(card){
      const current=cards.get(card.id)
      if(current?.status!=='active'||current.version!==card.version)return 'card'
      const access=inv.access(s.actor,card.id,JSON.parse(card.account)[2],'atm',{minute:Math.floor(now()/60000)})
      if(!access.physical)return 'card'
      s.permitted=access.permission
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

  function price(s:Session,terms:Terms):Quote{
    const t=terminals.get(s.terminal)!,h=holders.get(s.owner)!,instant=now(),date=dateOf(instant)
    const atm=t.kind==='atm',home=h.institution===t.network,withdraw=terms.kind==='withdraw'
    const fee=!atm||!withdraw||home?0:networks.get(t.network)!.kind==='private'?fees.private:fees.foreign
    const box=reserve(t),hand=holders.get(s.actor)?.cash
    const remaining=atm?Math.max(0,machine.daily-(used.get(usage(s.owner,date))??0)):null
    const funds=balance(terms.account),cassette=balance(box.cassette),carried=hand?balance(hand):0
    let ceiling=withdraw?Math.min(funds-fee,cassette,limit-carried,limit-balance(box.settlement)):
      Math.min(carried,limit-funds,(atm?machine.notes:limit)-cassette,balance(box.settlement))
    if(atm&&withdraw)ceiling=Math.min(ceiling,machine.withdrawal,remaining!)
    ceiling=Math.max(0,ceiling)
    if(atm)ceiling-=ceiling%note
    const rows=[h.chequing,h.savings,h.cash,...(hand&&hand!==h.cash?[hand]:[]),...Object.values(box)]
    const revisions=current(rows)
    const quote:Quote={status:'ready',terms,fee,total:terms.cents+fee,ceiling,remaining,reset:nextDay(date),revisions,
      ...(s.permitted?{available:funds}:{})}
    const refuse=(reason:string):Quote=>({...quote,status:'refused',reason})
    if(!validTerms(terms)||![h.chequing,h.savings].includes(terms.account))return refuse('invalid')
    if(disputed.has(s.owner))return refuse('disputed')
    if(!t.services.includes(terms.kind)||(!withdraw||!atm)&&!home)return refuse('service')
    if(!hand||!purseOpen(s.actor))return refuse('wallet')
    if(withdraw&&h.age===null)return refuse('age')
    if(withdraw&&h.age!==null&&h.age<13&&(!h.guardian||h.guardian!==s.actor))return refuse('guardian')
    if(atm&&terms.cents%note)return refuse('denomination')
    if(atm&&withdraw&&terms.cents>machine.withdrawal)return refuse('limit')
    if(atm&&withdraw&&terms.cents>remaining!)return refuse('daily')
    if(withdraw&&terms.cents>cassette)return refuse('cassette')
    if(terms.cents>ceiling){
      if(withdraw?terms.cents+fee>funds:terms.cents>carried)return refuse('insufficient')
      return refuse(!withdraw&&terms.cents>balance(box.settlement)?'settlement':'capacity')
    }
    return quote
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
      ...(typeof receipt==='string'?{}:{receipt}),durability:ledger}
  }
  function lookup(terms:Terms):Result|undefined{
    const old=outcomes.get(event(terms))
    if(old)return canonical(old.terms)===canonical(terms)?original(old):refused('conflict')
    const other=economy.receipt(terms.producer,terms.serial)
    if(other!=='missing')return refused(other==='retired'?'retired':'conflict')
  }
  function update(n:Notice):Update|undefined{
    const o=[...outcomes.values()].find(o=>o.sequence===n.sequence)
    return o&&{id:event(o.terms),subject:n.subject,sequence:n.sequence,account:o.terms.account,kind:o.terms.kind,
      cents:o.terms.cents,fee:o.fee,terminal:o.terms.terminal,instant:o.instant}
  }
  function deliver(){
    if(busy)return false
    let sent=false
    busy=true
    for(const n of [...notices.values()].sort((a,b)=>a.sequence-b.sequence)){
      const set=watchers.get(n.subject),message=set?.size&&update(n)
      if(!message)continue
      notices.delete(n.sequence);sent=true
      for(const fn of [...set!])if(set!.has(fn))try{fn(structuredClone(message))}catch{console.warn('banking listener failed')}
    }
    busy=false
    return sent
  }
  // Release the ledger's delivery once both records are on disk.
  function acknowledge(){
    if(own!=='durable'||ledger!=='durable')return
    for(const o of outcomes.values())if(settled.has(o.sequence)&&!acked.has(o.sequence)){
      acked.add(o.sequence);economy.ack(o.terms.producer,o.terms.serial)
    }
  }
  function post(s:Session,quote:Quote):Result{
    const {terms,fee}=quote,t=terminals.get(s.terminal)!,box=reserve(t),hand=holders.get(s.actor)!.cash
    const {cents}=terms,out=terms.kind==='withdraw'?1:-1,at=new Map(quote.revisions)
    const legs:Leg[]=[[terms.account,-out*cents-fee],[box.settlement,out*cents],[box.income,fee],[box.cassette,-out*cents],[hand,out*cents]]
      .filter(([,n])=>n).map(([a,n])=>({id:a as string,cents:n as number,revision:at.get(a as string)!}))
    const instant=now(),detail={terms,channel:t.kind,fee,...(s.permitted?{}:{unlawful:true as const})}
    const r=vault.transfer({producer:terms.producer,serial:terms.serial,actor:terms.actor,reason:terms.kind,place:t.id,
      instant,names:[[id,canonical(detail)]],legs})
    if(r.status!=='committed'||!('receipt' in r)||!r.receipt)return refused(r.status)
    const o:Outcome={...detail,instant,sequence:r.receipt.sequence}
    tally(o);notices.set(o.sequence,{subject:terms.owner,sequence:o.sequence})
    ledger=r.durability
    if(ledger==='durable')settled.add(o.sequence)
    ctx.checkpoint()
    return {status:'committed',terms:structuredClone(terms),fee,sequence:o.sequence,receipt:r.receipt,durability:ledger}
  }

  function handle(s:Session){
    const grant:Grant=Object.freeze({owner:s.owner})
    passes.set(grant,s.pass)
    return Object.freeze({
      id:s.id,grant,
      get ended(){return s.ended},
      /** Price an amount. This holds no money and the customer may ask again. */
      preview(input:Pick<Terms,'producer'|'serial'|'kind'|'cents'>&{account?:string}):Quote|Result{
        live()
        if(busy)return refused('busy')
        if(s.ended)return refused(s.ended)
        const terms:Terms={producer:input.producer,serial:input.serial,kind:input.kind,cents:input.cents,actor:s.actor,owner:s.owner,
          terminal:s.terminal,account:input.account??holders.get(s.owner)!.chequing,...(s.card?{card:s.card.id}:{})}
        const reason=denied()?'protected':service(s.terminal),allowed=reason===true?authority(s):reason
        if(allowed!==true){finish(s,allowed);return refused(allowed)}
        s.draft=price(s,terms)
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
          const fresh=allowed===true?price(s,terms):undefined
          if(old)result=old
          else if(!fresh)result=refused(String(allowed))
          else if(fresh.status==='refused')result=refused(fresh.reason!)
          else if(canonical(fresh)!==canonical(draft))result=refused('stale')
          else result=post(s,fresh)
        }finally{busy=false}
        if(result.status!=='refused')s.result=result
        finish(s,result.status==='refused'?result.reason!:'complete')
        if(result.status==='committed'){
          if(deliver())ctx.checkpoint()
          acknowledge()
        }
        return result
      },
      /** Letting go of a held action before contact abandons it. Afterwards it does nothing. */
      release(){live();if(!s.ended)finish(s,'released')},
      end(reason='left'){live();check(text(reason));finish(s,reason)}
    })
  }
  function begin(q:{actor:string,terminal:string,card?:string,owner?:string,proof:unknown}){
    live()
    if(denied())return {status:'protected' as const}
    const t=terminals.get(q.terminal)
    if(!t||!text(q.actor))return {status:'missing' as const}
    const state=service(t.id)
    if(state!==true)return {status:state}
    if(busy||sessions.has(t.id))return {status:'busy' as const}
    const card=t.kind==='atm'?cards.get(q.card??''):undefined
    if(t.kind==='atm'&&!card)return {status:'card' as const}
    const owner=card?.person??q.owner??q.actor,h=holders.get(owner)
    if(!h)return {status:'account' as const}
    const s:Session={id:++serial,actor:q.actor,owner,terminal:t.id,...(card?{card:{...card}}:{}),proof:q.proof,permitted:true,
      pass:{live:true,owner,accounts:new Set([h.chequing,h.savings])}}
    const allowed=authority(s)
    if(allowed!==true)return {status:allowed}
    sessions.set(t.id,s)
    return {status:'open' as const,session:handle(s)}
  }

  function read(account:string,grant:Grant){
    const p=passes.get(grant)
    check(p?.live&&p.accounts.has(account),'unauthorized')
  }
  const api={
    begin,
    /** Move a card waiting at a branch into its owner's wallet or pocket, during a session at that counter. */
    collect(grant:Grant,card:string){
      live()
      const p=passes.get(grant),c=cards.get(card),s=[...sessions.values()].find(s=>s.pass===p)
      if(busy||denied())return refused(busy?'busy':'protected')
      if(!p?.live||!s||!c||c.person!==s.actor||c.status!=='awaiting'||terminals.get(s.terminal)?.kind!=='teller'||
        terminals.get(s.terminal)?.branch!==c.branch)return refused('unauthorized')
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
      const date=dateOf(now())
      return {institution:h.institution,name:networks.get(h.institution)?.name,
        accounts:[h.chequing,h.savings].map(a=>({id:a,kind:JSON.parse(a)[1] as 'chequing'|'savings',cents:economy.balance(a)})),
        withdrawals:{remaining:Math.max(0,machine.daily-(used.get(usage(subject,date))??0)),reset:nextDay(date)},
        cards:[...cards.values()].filter(c=>c.person===subject).map(({id,kind,version,status,branch})=>({id,kind,version,status,branch}))}
    },
    locations(city?:string){
      live()
      return [...terminals.values()].filter(t=>!city||t.city===city).map(t=>{
        const state=denied()?'protected':service(t.id)
        return {terminal:t.id,branch:t.branch,kind:t.kind,network:t.network,name:networks.get(t.network)!.name,municipality:t.city,
          address:t.address,level:t.level,entrance:t.entrance,services:[...t.services],status:state===true?'open':state,
          reserved:sessions.has(t.id),...(t.reader?{reader:{...t.reader}}:{})}
      })
    },
    /** Return the first answer to a command, or say that it never settled. */
    outcome(terms:Terms):Result{live();check(validTerms(terms));return lookup(terms)??refused('missing')},
    /** Stop whatever session a machine is running, for a broken reader or a closing branch. */
    interrupt(terminal:string,reason:string){
      live();check(text(reason))
      const s=sessions.get(terminal)
      if(s)finish(s,reason)
      return !!s
    },
    watch(subject:string,fn:(event:Update)=>void){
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
      const {provider,...rows}=batch,hash=digest(rows),last=sources.get(source)
      check(!last||revision>=last[0],'stale')
      check(!last||revision!==last[0]||hash===last[1],'conflict')
      const all=new Map(networks)
      for(const n of rows.networks??[]){
        check(text(n.id)&&text(n.name)&&['bank','credit-union','private'].includes(n.kind))
        check(!all.has(n.id)||canonical(all.get(n.id))===canonical(n),'conflict')
        all.set(n.id,n)
      }
      const places=rows.locations??[],served=rows.terminals??places.map(t=>t.id)
      for(const t of places){
        check([t.id,t.branch,t.city,t.address,t.entrance].every(text)&&['atm','teller'].includes(t.kind)&&Number.isSafeInteger(t.level))
        check(all.has(t.network)&&!terminals.has(t.id)&&places.filter(x=>x.id===t.id).length===1,'conflict')
        check(Array.isArray(t.services)&&t.services.every(s=>['deposit','withdraw'].includes(s)))
        for(const n of [t.float,t.settlement])check(n===undefined||whole(n,0,limit))
        check(t.kind!=='atm'||(t.float??0)%note===0&&(t.float??0)<=machine.notes)
      }
      if(provider)for(const t of served)check(!providers.has(t)&&(terminals.has(t)||places.some(x=>x.id===t)),'conflict')
      const people=rows.people??[]
      for(const p of people)check(text(p.id)&&text(p.branch)&&all.has(p.institution)&&all.get(p.institution)!.kind!=='private'&&
        (p.age===undefined||whole(p.age,0,150))&&(p.guardian===undefined||text(p.guardian)))
      attached.add(source);sources.set(source,[revision,hash])
      for(const [k,n] of all)networks.set(k,structuredClone(n))
      for(const t of places){
        terminals.set(t.id,structuredClone(t))
        if(denied())continue
        const box=reserve(t),base=t.kind==='atm'?machine:drawer
        open(box.cassette,t.float??base.float);open(box.settlement,t.settlement??base.settlement);open(box.income)
      }
      if(provider)for(const t of served)providers.set(t,provider)
      for(const p of people)enroll(p)
      ctx.checkpoint()
      let on=true
      return ()=>{
        if(!on)return
        on=false
        if(ctx.signal.aborted)return
        attached.delete(source)
        const gone=new Set([...provider?served:[],...places.map(t=>t.id)])
        for(const t of gone){
          const s=sessions.get(t)
          if(s)finish(s,'unloaded')
        }
        if(provider)for(const t of served)if(providers.get(t)===provider)providers.delete(t)
        for(const t of places)terminals.delete(t.id)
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
      ctx.checkpoint();acknowledge()
    }
  }))
  ctx.onCleanup(()=>{for(const s of sessions.values())finish(s,'stopped');watchers.clear()})
  if(!locked)for(const h of holders.values())recover(h)
  const save=():Data=>structuredClone({
    sources:[...sources].map(([k,[revision,hash]]):[string,number,number]=>[k,revision,hash]),
    holders:[...holders.values()],cards:[...cards.values()],
    outcomes:[...outcomes.values()].filter(o=>settled.has(o.sequence)),
    notices:[...notices.values()].filter(n=>settled.has(n.sequence))
  })
  return {service:api,...(locked?{}:{save})}
}
export type Banking=ReturnType<typeof createBanking>['service']
export type BankSession=Extract<ReturnType<Banking['begin']>,{session:unknown}>['session']
