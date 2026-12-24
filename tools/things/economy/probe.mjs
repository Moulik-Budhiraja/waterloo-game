import {clients} from "./clients.mjs"
import {legacy} from './legacy.mjs'
import {createStore} from '../../../src/things/save-state/store.ts'
import {account,bank,cash,capital,connect,descriptor} from '../../../src/things/economy/thing.ts'
const key='waterloo.thing.1.economy'
const till=account('merchant','till','shop'),loot=account('thief','cash','bundle')
const reserve=account('atm','clearing','external')
import {scenario,cases} from './scenarios.mjs'
const extra={shop:account('cafe-o','till','shop'),employer:account('employer','chequing','payroll'),
  housing:account('uw','chequing','housing'),utility:account('utility','chequing','bills'),city:account('Waterloo','chequing','tickets'),
  resident:account('resident','cash','purse')}
const ids={cash,bank,till,loot,capital,reserve,...(Object.hasOwn(cases,window.seed.name)?extra:{})}
let inventory
const events=[],writes=[],faults=new Set(window.seed.faults)
let service,store,held,bindings=0
const backend={
  getItem(k){
    if(k===key&&faults.has('read'))throw Error('denied')
    return localStorage.getItem(k)
  },
  setItem(k,v){
    if(k==='waterloo.thing.1.inventory-and-ownership'&&faults.has('inventory'))throw Error('quota')
    if(k===key){
      if(faults.has('deny'))throw Error('quota')
      writes.push(v)
    }
    localStorage.setItem(k,v)
  }
}
function seed(values={}){
  return Object.entries({till:0,loot:0,reserve:0,...(ids.shop?Object.fromEntries(Object.keys(extra).map(k=>[k,0])):{}),...values}).map(([k,v])=>[ids[k],v])
}
function request(serial,n,from='cash',to='bank',extra={}){
  const leg=(name,cents)=>{
    const id=ids[name],rows=service.wallet(JSON.parse(id)[0])
    return {id,cents,revision:rows.find(p=>p.id===id).revision,...(name==='bank'&&cents<0?{credential:'card'}:{})}
  }
  return {producer:window.seed.name,serial,actor:'player',place:'offsite',reason:'transfer',instant:Date.now(),
    legs:[leg(from,-n),leg(to,n)],...extra}
}
function inspect(){
  return {bindings,events:structuredClone(events),writes:writes.length,bytes:localStorage.getItem(key),
    snapshot:store.snapshot('economy'),balances:Object.values(ids).map(k=>service.balance(k)),
    revisions:service.wallet('player'),deliveryIDs:events.flatMap(e=>e.receipt?.request.input.objects??[])}
}
window.controller={legacy,clients,get inventory(){return inventory},scenario:after=>scenario(window.controller,window.seed.name,after),seed,ids,request,inspect,get service(){return service},command:q=>service.transfer(q),
  trace:()=>structuredClone({events,writes}),fault(name){
    if(name==='hold'){
      held={start:Promise.withResolvers(),end:Promise.withResolvers()}
      return held.start.promise
    }
    faults.add(name)
  },release(name){
    if(name==='hold')held.end.resolve()
    else faults.delete(name)
  }}
export function overlay(entries){
  const provider=entries.find(t=>t.id==='save-state')
  const economy=entries.find(t=>t.id==='economy')
  // The bank opens accounts of its own, which would move this fixture's receipt numbers.
  return [...entries.filter(t=>t!==provider&&t!==economy&&t.id!=='banking-and-cards'),
    {...provider,createStore:list=>createStore(list,()=>backend)},
    {...economy,...descriptor,setup(ctx){
      inventory=ctx.get("inventory-and-ownership")
      if(window.seed.city)return economy.setup(ctx)
      return connect(ctx,{seed:seed(window.seed.values),instant:Date.now(),
        authorize:(q,id,action,credential)=>action==='open'?q.actor==='world':
          action==='issue'?true:ids.shop&&Object.values(extra).includes(id)?JSON.parse(id)[0]===q.actor:
          id===reserve?q.actor==='atm':id===bank?q.actor==='player'&&credential==='card'&&!faults.has('locked'):
          id===cash&&(q.actor==='player'||q.actor==='thief'&&q.reason==='theft')})
    }},
    {id:'economy-probe',requires:['save-state','economy'],async setup(ctx){
      const instance=ctx.get('economy')
      if(held&&!held.used){
        held.used=true
        held.start.resolve(instance)
        await held.end.promise
        ctx.signal.throwIfAborted()
      }
      service=instance
      store=ctx.get('save-state')
      bindings++
      const off=service.watch('player',e=>events.push(e))
      ctx.onCleanup(()=>{bindings--;off()})
    }}]
}
