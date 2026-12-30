// Test catalogue only: the real services with a supplied reader, clock and disk faults.
import {createStore} from '../../../src/things/save-state/store.ts'
import {bank,cash,account} from '../../../src/things/economy/thing.ts'
import {itemId,key,walletId} from '../../../src/things/inventory-and-ownership/index.ts'
import {createBanking} from '../../../src/things/banking-and-cards/index.ts'
import {campus,player} from '../../../src/things/banking-and-cards/campus.ts'
import {assign,coverage} from '../../../src/things/banking-and-cards/coverage.ts'

const {options}=window
const prefix='waterloo.thing.1.',thing='banking-and-cards'
const centre='laurel-slc-atm-2',left='laurel-slc-atm-1',teller='offsite-teller-1'
const operator=()=>options.operator??'laurel-ledger'
const savings=account('player','savings','banking-and-cards:player')
const card=(who,kind='debit',issue=1)=>itemId(thing,key(kind,who),issue)
const chequing=who=>who==='player'?bank:account(who,'chequing',thing+':'+who)
const till=account('market','till','counter')
const state={clock:Date.parse('2026-12-19T17:00:00Z'),faults:new Set(),events:[],writes:[],bindings:0,trace:[]}
let service,economy,inventory,store,held,detach,world,save,serial=0
const backend={
  getItem:k=>localStorage.getItem(k),
  setItem(k,v){
    const id=k.slice(prefix.length)
    if(state.faults.has('deny:'+id))throw Error('quota')
    if(id===thing||id==='economy')state.writes.push(id)
    localStorage.setItem(k,v)
  }
}
// Contact comes from the actual player pose and the fixture that student-rooms.ts built.
function reach({actor,terminal}){
  if(state.faults.has('glass'))return 'glass'
  if(state.faults.has('level'))return 'level'
  if(actor!=='player'||terminal===teller||terminal==='phone')return true
  // The shop's reader stands where the middle machine is.
  const row=campus.locations.find(l=>l.id===(terminal==='market'?centre:terminal)).reader,room=world.rooms.active
  if(room?.l.b.ref!==row.room||room.level!==row.level)return 'level'
  const [x,z]=room.world(row.x,row.z)
  // The second machine is a registered fixture beside the player's one.
  return Math.hypot(world.player.x-x,world.player.z-z)<=(terminal===left?2.6:1.5)||'reach'
}
const provider={
  status:()=>state.faults.has('reader')?'reader':state.faults.has('closed')?'closed':true,
  contact:reach,
  verify:q=>!state.faults.has('revoked')&&q.proof==='pin:'+(q.card??q.owner)
}
function attach(){
  const machine=({hours,...l})=>({...l,...(l.id===centre?{network:operator(),
    ...(options.float===undefined?{}:{float:options.float}),...(options.deposits===false?{services:['withdraw']}:{})}:{})})
  detach=service.register('campus',1,{
    networks:[...campus.networks,{id:'foreign',name:'Foreign fixture',kind:'bank'},{id:'private',name:'Private fixture',kind:'private'}],
    locations:[...campus.locations.map(machine),{id:teller,kind:'teller',network:'laurel-ledger',branch:'offsite',city:'Waterloo',address:'offsite',
      level:0,entrance:'offsite',services:['deposit','withdraw']}],
    provider})
}
// One shop, a phone session and a credit union customer, used from milestone 2.
const names=[{alias:'p5@campus',person:'p0005',name:'Resident five'}]
let contacts
function market(){
  if(economy.balance(till)==='missing')economy.open({producer:'market-open',serial:1,actor:'world',reason:'opening',place:'offsite',instant:state.clock,id:till,cents:0})
  service.register('market',1,{networks:[{id:'grand',name:'Grand fixture credit union',kind:'credit-union'}],
    people:[{id:'p0005',age:30,institution:'grand',branch:'laurel-slc'}],merchants:[{id:'market',till}],remotes:['phone'],provider})
  contacts=service.register('contacts',1,{contacts:names})
}
function custody(producer,actor,change){
  const q={producer,serial:inventory.serial(producer),actor,minute:Math.floor(state.clock/60000),changes:[change],expected:{}}
  return inventory.commit({...q,expected:inventory.preview(q).expected}).status
}
const item=n=>itemId('market','basket',n)
/** An order for one unit on the shelf, or the same unit handed back when the buyer sells it. */
function basket(n,cents,buyer='player',seller='market'){
  if(!inventory.get(item(n)))custody('market','market',{id:item(n),kind:'issue',owner:'market',
    def:{kind:'basket',mass:500,size:[200,200,200]},place:{anchor:'market shelf',offsite:true}})
  const q={producer:'market',serial:inventory.serial('market'),actor:seller,minute:Math.floor(state.clock/60000),expected:{},receipt:'economy',
    sale:{seller,buyer,currency:'CAD',cents},changes:[{id:item(n),kind:'sell',place:{anchor:'market counter',offsite:true}}]}
  return {...q,expected:inventory.preview(q).expected}
}
/** down, preview, hold, contact, repeat, release at the shop's reader. */
function pay(cents,q={}){
  const {actor='player',entry='tap',kind='debit',who='player',issue=1,proof,unit=q.serial??serial+1,before}=q,id=card(who,kind,issue)
  const s=service.begin({actor,terminal:'market',card:id,entry,proof:proof??'pin:'+id})
  if(!s.session)return {status:'refused',reason:s.status}
  const n=q.serial??serial+1,delivery=basket(unit,cents,actor)
  const quote=s.session.preview({producer:'probe',serial:n,kind:'purchase',cents,order:'order '+n,delivery})
  before?.(s.session,n)
  const result=s.session.contact(),repeat=s.session.contact()
  s.session.release()
  if(result.status==='committed')serial=n
  return {...result,quote,repeat:repeat.status}
}
function phone(owner='player',actor=owner){return service.begin({actor,owner,terminal:'phone',proof:'pin:'+owner}).session}
function remote(ask,q={}){
  const s=phone(q.owner),n=q.serial??serial+1
  const quote=s.preview({producer:'probe',serial:n,...ask}),result=s.contact()
  s.end()
  if(result.status==='committed')serial=n
  return {...result,quote}
}
function control(change,owner){const s=phone(owner),r=s.control(change);s.end();return r}
function profile(who='player'){const s=phone(who),p=service.profile(who,s.grant);s.end();return p}
const line=(kind,who)=>profile(who).borrowing.find(l=>l.line===kind)
function bill(cents){
  const landlord=account('landlord','till','rent')
  const say={actor:'landlord',place:'offsite',reason:'rent',instant:state.clock}
  economy.open({...say,actor:'world',producer:'rent-open',serial:1,id:landlord,cents:0})
  const revision=id=>[id,economy.wallet(JSON.parse(id)[0]).find(p=>p.id===id).revision]
  const r=economy.issue({...say,producer:'rent',serial:1,expected:[revision(landlord),revision(bank)],
    value:{creditor:landlord,debtor:bank,event:'rent',due:state.clock,city:'Waterloo',charge:{cents}}})
  return {id:r.receipt?.invoiceIds[0],status:r.status}
}
const m2={till,card,chequing,item,basket,pay,phone,remote,control,profile,line,bill,
  steal:id=>custody(thing,'player',{id,kind:'take',case:'theft-1',location:'laurel-slc',place:{actor:'player',slot:'right'}}),
  /** The whole wallet is taken and then sealed as evidence in the player's pocket. */
  seal(who){
    const id=walletId(who),place={actor:'player',slot:'pocket2'}
    return [custody('resident-model','player',{id,kind:'take',case:'theft-2',location:'laurel-slc',place}),
      custody('resident-model','player',{id,kind:'seize',case:'theft-2',place})]
  },
  access:(actor,id)=>inventory.access(actor,id,JSON.parse(service&&save().cards.find(c=>c.id===id).account)[2],'pay',{minute:Math.floor(state.clock/60000)}),
  spoil:n=>custody('market','market',{id:item(n),kind:'retire',cause:'spoiled'}),
  owner:id=>inventory.get(id)?.owner,
  fund(who,cents,n){fund(chequing(who),cents,n)},
  /** A whole ledger's worth of money, issued by a counterparty outside the city. */
  mint(cents){
    const from=account('probe','clearing','mint'),say={place:'offsite',reason:'fixture opening',instant:state.clock}
    economy.open({...say,producer:'mint',serial:1,actor:'world',id:from,cents:0})
    return economy.transfer({...say,producer:'mint',serial:2,actor:'probe',legs:[{id:from,cents:-cents,revision:0},
      {id:bank,cents,revision:economy.wallet('player').find(p=>p.id===bank).revision}]}).status
  },
  names(rows){contacts();if(rows)contacts=service.register('contacts '+rows[0].person,1,{contacts:rows})},
  day(date,time='00:00'){state.clock=Date.parse(date+'T'+time+':00-05:00')}}
function open(q={}){
  const {actor='player',terminal=centre,proof}=q
  return service.begin({actor,terminal,...(terminal===teller?{owner:actor}:{card:card('player')}),
    proof:proof??'pin:'+(terminal===teller?actor:card('player'))})
}
/** down, preview, hold, contact, repeat, release: the order a reader reports them. */
function input(kind,cents,q={}){
  const steps=[],s=open(q)
  if(!s.session)return {status:'refused',reason:s.status,steps:['down:'+s.status]}
  const {session}=s,n=q.serial??serial+1
  steps.push('down:open')
  const ask={producer:q.producer??'probe',serial:n,kind,cents,...(q.account==='savings'?{account:savings}:{})}
  const quote=session.preview(ask)
  steps.push('preview:'+quote.status,'hold')
  if(q.before)q.before(session)
  const result=session.contact()
  steps.push('contact:'+result.status)
  const repeat=session.contact()
  session.release()
  steps.push('repeat:'+repeat.status,'release:'+session.ended)
  if(result.status==='committed'&&!q.producer)serial=n
  state.trace.push(steps)
  return {...result,quote,repeat,steps}
}
function fund(to,cents,n=''){
  if(!cents)return
  const from=account('probe','chequing','fund/'+to+n)
  const ok=r=>{if(r.status!=='committed')throw Error('fund '+r.status)}
  const say={place:'offsite',reason:'fixture opening',instant:state.clock}
  ok(economy.open({...say,producer:'probe-open/'+to+n,serial:1,actor:'world',id:from,cents}))
  ok(economy.transfer({...say,producer:'probe-fund/'+to+n,serial:1,actor:'probe',legs:[
    {id:from,cents:-cents,revision:1,credential:'probe'},
    {id:to,cents,revision:economy.wallet(JSON.parse(to)[0]).find(p=>p.id===to).revision}]}))
}
function inspect(){
  const box=(t,network)=>['till:'+t,'chequing:settlement:'+t,'chequing:fees:'+t].map(k=>{
    const [kind,...rest]=k.split(':')
    return economy.balance(account(network,kind,rest.join(':')))
  })
  const [cassette,settlement,fees]=box(centre,operator()),counter=box(teller,'laurel-ledger')
  const wallet=inventory.get(walletId('player')),debit=inventory.get(card('player'))
  return {cash:economy.balance(cash),chequing:economy.balance(bank),savings:economy.balance(savings),cassette,settlement,fees,
    drawer:counter[0],hud:world.city.state.data.cash,
    custody:[wallet?.holder,wallet?.revision,debit?.holder,debit?.revision,debit?.path.length],
    receipts:economy.statement(bank).filter(r=>r.request.input.names?.some(n=>n[0]===thing)).length,
    status:{bank:store.snapshot(thing).status,economy:store.snapshot('economy').status},
    events:structuredClone(state.events),writes:state.writes.length,bindings:state.bindings,data:save?.()}
}
// Milestone 3: both cities, the routine's walks, a robbery and three police units.
const town={trips:[],reports:[],updates:0,barrier:true}
const units=[{id:'one',seconds:40},{id:'two',seconds:25},{id:'three',seconds:60}]
const loot=account('loot','till','bag'),van=account('carrier','till','van')
let places,police,kids=0
function city(){
  service.register('crime',1,{witness:{confirm:q=>q.type!=='start'||town.barrier},carriers:[{id:'carrier',account:van}]})
  if(options.dispatch!==false)connect()
}
/** The nearest two idle units by route time take the case and report their own arrival later. */
function connect(){
  police=service.register('dispatch',1,{dispatch:{accept(r){
    const sent=[...units].sort((a,b)=>a.seconds-b.seconds).slice(0,r.units)
    town.reports.push({...r,at:state.clock,units:sent.map(u=>u.id),arrivals:sent.map(u=>state.clock+u.seconds*1000)})
    return true
  },update(){town.updates++}}})
}
const world3={town,assign,coverage,loot,van,connect,disconnect:()=>police(),
  cities(on=true){
    if(on)places=[service.register('coverage',1,coverage),service.register('readers',1,{terminals:coverage.locations.map(l=>l.id),provider})]
    else for(const off of places.reverse())off()
  },
  arrived:()=>town.reports.flatMap(r=>r.units.filter((_,i)=>r.arrivals[i]<=state.clock)),
  routine:(rows,accept=true)=>({routes:(who,open)=>rows.filter(r=>open.includes(r.terminal)),accept(t){town.trips.push(t);return accept}}),
  /** Open an account from outside the city's banks and put a stated amount in it. */
  give(to,cents){
    if(economy.balance(to)==='missing')economy.open({producer:'give-open/'+to,serial:1,actor:'world',reason:'fixture opening',place:'offsite',instant:state.clock,id:to,cents:0})
    fund(to,cents,'/give')
  },
  cashOf:who=>account(who,'cash',walletId(who)),
  meet(who){const s=phone(who);s.end()},
  revision:id=>economy.wallet(JSON.parse(id)[0]).find(p=>p.id===id).revision,
  person(id,age,revision=1,wallet=false){
    if(wallet)inventory.adopt({people:[id],marks:[],items:[]})
    service.register('age '+age,revision,{people:[{id,age,institution:'laurel-ledger',branch:'laurel-slc'}]})()
  },
  held:who=>save().cards.filter(c=>c.person===who&&c.status!=='cancelled').map(c=>[c.kind,c.status]),
  /** Fill all twelve card slots, then take one card out again. */
  stuff(who){
    inventory.adopt({people:[who],marks:[],items:[]})
    const def={kind:'card',mass:5,size:[86,54,1]}
    return Array.from({length:12},(_,i)=>custody('stuff',who,{id:itemId('stuff','card',i+1),kind:'issue',owner:who,def,place:{parent:walletId(who),slot:'insert'}}))
  },
  // Each pocket holds two things and the wallet is one of them.
  pockets:who=>[1,2,2].map((n,i)=>custody('stuff',who,{id:itemId('stuff','tin',i+1),kind:'issue',owner:who,def:{kind:'tin',mass:20,size:[60,25,5]},place:{actor:who,slot:'pocket'+n}})),
  empty:who=>[1,2].map(i=>custody('stuff',who,{id:itemId('stuff','card',i),kind:'drop',place:{anchor:'drawer at home',offsite:true}})),
  operator(id,till,more={}){service.register('operator '+id,1,{merchants:[{id,till,...more}],provider})},
  /** One customer uses one place: fund, withdraw and read the balance back. */
  serve(l,n){
    const teller=l.kind==='teller',kind=coverage.networks.find(x=>x.id===l.network).kind
    const who='customer-'+n,home=teller||n%2&&kind!=='private'?l.network:l.network==='laurel-ledger'?'millwright':'laurel-ledger'
    inventory.adopt({people:[who],marks:[],items:[]})
    service.register(who,1,{people:[{id:who,age:30,institution:home,branch:l.branch}]})
    fund(chequing(who),10000,'/serve')
    const cents=teller?1:2000,ask={actor:who,terminal:l.id,...(teller?{owner:who}:{card:card(who)}),proof:'pin:'+(teller?who:card(who))}
    state.faults.add('closed');const shut=service.begin(ask).status;state.faults.delete('closed')
    const o=service.begin(ask)
    if(!o.session)return {id:l.id,shut,reason:o.status}
    o.session.preview({producer:'serve-'+n,serial:1,kind:'withdraw',cents})
    const r=o.session.contact()
    return {id:l.id,shut,status:r.status,reason:r.reason,left:economy.balance(chequing(who)),purse:economy.balance(account(who,'cash',walletId(who))),
      want:teller?9999:home===l.network?8000:kind==='private'?7650:7800}
  }}
window.controller={...m2,...world3,state,centre,left,teller,bank,savings,open,input,inspect,
  get service(){return service},get economy(){return economy},
  fault(name){
    if(name==='hold'){
      held={started:Promise.withResolvers(),end:Promise.withResolvers()}
      return held.started.promise
    }
    if(name==='wallet'){
      const id=walletId('player'),q={producer:'probe',serial:inventory.serial('probe'),actor:'player',minute:0,expected:{},
        changes:[{id,kind:'drop',place:{anchor:'lost property',offsite:true}}]}
      return inventory.commit({...q,expected:inventory.preview(q).expected}).status
    }
    if(name==='unload')return detach()
    state.faults.add(name)
  },
  release(name){
    if(name==='hold')return held.end.resolve()
    if(name==='unload')return attach()
    if(name==='wallet'){
      const id=walletId('player'),q={producer:'probe',serial:inventory.serial('probe'),actor:'player',minute:0,expected:{},
        changes:[{id,kind:'move',place:{actor:'player',slot:'pocket1'}}]}
      return inventory.commit({...q,expected:inventory.preview(q).expected}).status
    }
    state.faults.delete(name)
  }}
export function overlay(entries){
  const host=entries.find(t=>t.id==='save-state'),real=entries.find(t=>t.id===thing)
  return [...entries.filter(t=>t!==host&&t!==real),
    {...host,createStore:list=>createStore(list,()=>backend)},
    {...real,async setup(ctx){
      world=ctx;store=ctx.get('save-state');inventory=ctx.get('inventory-and-ownership');economy=ctx.get('economy')
      const fresh=store.snapshot('economy').status==='empty'
      inventory.adopt({people:['player','p0001','p0005'],marks:[],items:[]})
      const instance=createBanking(ctx,{now:()=>state.clock,allow:()=>!state.faults.has('issuer')})
      if(held&&!held.used){
        held.used=true;held.started.resolve(instance.service)
        await held.end.promise
        ctx.signal.throwIfAborted()
      }
      service=instance.service;save=instance.save
      attach();market();city()
      if(options.city)world3.cities()
      service.register('people',1,{people:[player,{id:'p0001',age:30,institution:'laurel-ledger',branch:'laurel-slc'}]})
      if(fresh)fund(bank,options.chequing),fund(savings,options.savings)
      state.bindings++
      const off=service.watch('player',e=>state.events.push(e))
      ctx.onCleanup(()=>{state.bindings--;off()})
      return instance
    }}]
}
