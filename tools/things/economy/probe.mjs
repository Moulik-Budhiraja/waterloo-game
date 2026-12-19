import {createStore} from '../../../src/things/save-state/store.ts'
import {account,bank,cash,capital,connect,descriptor} from '../../../src/things/economy/thing.ts'
const key='waterloo.thing.1.economy'
const till=account('merchant','till','shop'),loot=account('thief','cash','bundle')
const reserve=account('atm','clearing','external')
const ids={cash,bank,till,loot,capital,reserve}
const events=[],writes=[],faults=new Set(window.seed.faults)
let service,store,held,bindings=0
const backend={
  getItem(k){
    if(k===key&&faults.has('read'))throw Error('denied')
    return localStorage.getItem(k)
  },
  setItem(k,v){
    if(k===key){
      if(faults.has('deny'))throw Error('quota')
      writes.push(v)
    }
    localStorage.setItem(k,v)
  }
}
function seed(values={}){
  return Object.entries({till:0,loot:0,reserve:0,...values}).map(([k,v])=>[ids[k],v])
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
window.controller={seed,ids,request,inspect,get service(){return service},command:q=>service.transfer(q),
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
  return [...entries.filter(t=>t!==provider&&t!==economy),
    {...provider,createStore:list=>createStore(list,()=>backend)},
    {...economy,...descriptor,setup(ctx){
      return connect(ctx,{seed:seed(window.seed.values),instant:Date.now(),
        authorize:(q,id,action,credential)=>action==='open'?q.actor==='world':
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
