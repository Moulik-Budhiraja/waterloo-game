// Test catalogue only: the real services with a supplied reader, clock and disk faults.
import {createStore} from '../../../src/things/save-state/store.ts'
import {bank,cash,account} from '../../../src/things/economy/thing.ts'
import {itemId,key,walletId} from '../../../src/things/inventory-and-ownership/index.ts'
import {createBanking} from '../../../src/things/banking-and-cards/index.ts'
import {campus,player} from '../../../src/things/banking-and-cards/campus.ts'

const {options}=window
const prefix='waterloo.thing.1.',thing='banking-and-cards'
const centre='laurel-slc-atm-2',left='laurel-slc-atm-1',teller='offsite-teller-1'
const operator=()=>options.operator??'laurel-ledger'
const savings=account('player','savings','banking-and-cards:player')
const card=who=>itemId(thing,key('debit',who),1)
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
  if(actor!=='player'||terminal===teller)return true
  const row=campus.locations.find(l=>l.id===terminal).reader,room=world.rooms.active
  if(room?.l.b.ref!==row.room||room.level!==row.level)return 'level'
  const [x,z]=room.world(row.x,row.z)
  // The second machine is a registered fixture beside the player's one.
  return Math.hypot(world.player.x-x,world.player.z-z)<=(terminal===centre?1.5:2.6)||'reach'
}
const provider={
  status:()=>state.faults.has('reader')?'reader':state.faults.has('closed')?'closed':true,
  contact:reach,
  verify:q=>!state.faults.has('revoked')&&q.proof==='pin:'+(q.card??q.owner)
}
function attach(){
  const machine=l=>({...l,...(l.id===centre?{network:operator(),
    ...(options.float===undefined?{}:{float:options.float}),...(options.deposits===false?{services:['withdraw']}:{})}:{})})
  detach=service.register('campus',1,{
    networks:[...campus.networks,{id:'foreign',name:'Foreign fixture',kind:'bank'},{id:'private',name:'Private fixture',kind:'private'}],
    locations:[...campus.locations.map(machine),{id:teller,kind:'teller',network:'laurel-ledger',branch:'offsite',city:'Waterloo',address:'offsite',
      level:0,entrance:'offsite',services:['deposit','withdraw']}],
    provider})
}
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
function fund(to,cents){
  if(!cents)return
  const from=account('probe','chequing','fund/'+to)
  const ok=r=>{if(r.status!=='committed')throw Error('fund '+r.status)}
  const say={place:'offsite',reason:'fixture opening',instant:state.clock}
  ok(economy.open({...say,producer:'probe-open/'+to,serial:1,actor:'world',id:from,cents}))
  ok(economy.transfer({...say,producer:'probe-fund/'+to,serial:1,actor:'probe',legs:[
    {id:from,cents:-cents,revision:1,credential:'probe'},
    {id:to,cents,revision:economy.wallet('player').find(p=>p.id===to).revision}]}))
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
window.controller={state,centre,left,teller,bank,savings,open,input,inspect,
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
      const instance=createBanking(ctx,{now:()=>state.clock})
      if(held&&!held.used){
        held.used=true;held.started.resolve(instance.service)
        await held.end.promise
        ctx.signal.throwIfAborted()
      }
      service=instance.service;save=instance.save
      attach()
      service.register('people',1,{people:[player,{id:'p0001',age:30,institution:'laurel-ledger',branch:'laurel-slc'}]})
      if(fresh)fund(bank,options.chequing),fund(savings,options.savings)
      state.bindings++
      const off=service.watch('player',e=>state.events.push(e))
      ctx.onCleanup(()=>{state.bindings--;off()})
      return instance
    }}]
}
