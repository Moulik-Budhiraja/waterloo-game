import test from 'node:test'
import assert from 'node:assert/strict'
import {createHost} from '../feature-modules/index.ts'
import {createStore} from '../save-state/store.ts'
import {connect,descriptor,cash,bank} from '../economy/thing.ts'
import {createInventory,accepts as inventory,walletId,itemId,key,profiles} from '../inventory-and-ownership/index.ts'
import banking from './thing.ts'
import {accepts,digest,dateOf} from './records.ts'
import {campus,player} from './campus.ts'
import {createBanking} from './index.ts'

const noon=Date.parse('2026-12-19T17:00:00Z'),atm='laurel-slc-atm-2',teller='laurel-slc-teller-1'
const card=itemId('banking-and-cards',key('debit','player'),1)
// Real host, store, ledger and inventory. Only the reader and the disk are supplied here.
async function town({db=new Map(),network='laurel-ledger',kind='bank',wallet=true,location={}}={}){
  const q={db,deny:new Set(),clock:noon,status:true,contact:true,pin:true,events:[]}
  const disk={getItem:k=>db.get(k)??null,setItem(k,v){if(q.deny.has(k.slice(17)))throw Error('quota');db.set(k,v)}}
  const things=[
    {id:'save-state',createStore:list=>createStore(list,()=>disk),setup:ctx=>({service:ctx.ownedStore.connect(ctx.signal)})},
    {id:'inventory-and-ownership',version:1,scope:'world',accepts:inventory,requires:['save-state'],setup(ctx){
      const inv=q.inv=createInventory(ctx.saved,ctx.checkpoint,ctx.signal)
      inv.adopt({people:['p0001','p0005',...(wallet?['player']:[])],marks:[],items:[]})
      return {service:inv,save:inv.save}
    }},
    {id:'economy',...descriptor,requires:['save-state','inventory-and-ownership'],setup(ctx){
      const e=connect(ctx,{seed:[],instant:noon,authorize:(t,id,action,credential)=>
        action==='open'?t.actor==='world':JSON.parse(id)[0]===t.actor&&(JSON.parse(id)[1]!=='chequing'||!!credential)})
      q.economy=e.service
      return e
    }},
    {...banking,async setup(ctx){
      const b=createBanking(ctx,{now:()=>q.clock}),s=b.service
      const {hold}=q
      if(hold){
        q.hold=undefined;hold.started(s)
        await hold.end
        ctx.signal.throwIfAborted()
      }
      q.bank=s;q.setups=(q.setups??0)+1
      q.save=b.save
      const provider={status:()=>q.status,contact:()=>q.contact,verify:i=>q.pin&&i.proof==='ok'}
      s.register('campus',1,{...campus,networks:[...campus.networks,...(network==='laurel-ledger'?[]:[{id:network,name:network,kind}])],
        locations:campus.locations.map(l=>({...l,...(l.kind==='atm'?{network,...location}:{})})),provider})
      s.register('people',1,{people:[player,{id:'p0001',age:30,institution:'laurel-ledger',branch:'laurel-slc'}]})
      return b
    }}
  ]
  const host=createHost(things,{clock:{current:()=>{throw Error('clock')}}})
  await host.start()
  q.host=host
  let serial=0,funds=0
  q.fund=cents=>{
    const from=JSON.stringify(['probe','chequing','fund'+ ++funds])
    assert.equal(q.economy.open({producer:'fund-open'+funds,serial:1,actor:'world',reason:'opening',place:'x',instant:noon,id:from,cents}).status,'committed')
    assert.equal(q.economy.transfer({producer:'fund'+funds,serial:1,actor:'probe',reason:'fund',place:'x',instant:noon,legs:[
      {id:from,cents:-cents,revision:1,credential:'x'},{id:bank,cents,revision:q.economy.wallet('player').find(r=>r.id===bank).revision}]}).status,'committed')
  }
  q.open=(extra={})=>q.bank.begin({actor:'player',terminal:atm,card,proof:'ok',...extra})
  q.run=(kind,cents,extra={})=>{
    const {n=serial+1,account,...rest}=extra,o=q.open(rest)
    if(!o.session)return o
    const p=o.session.preview({producer:'t',serial:n,kind,cents,...(account?{account}:{})})
    const r=o.session.contact()
    if(r.status==='committed')serial=n
    return {...r,quote:p,session:o.session}
  }
  q.totals=()=>({cash:q.economy.balance(cash),bank:q.economy.balance(bank),
    ...Object.fromEntries([['till','till',''],['settlement','chequing','settlement:'],['fees','chequing','fees:']]
      .map(([k,kind,p])=>[k,q.economy.balance(JSON.stringify([network,kind,p+atm]))]))})
  return q
}
const errors=console.error;console.error=()=>{}
test.after(()=>{console.error=errors})

test('a deposit and withdrawal balance, survive a reload and never repeat',async()=>{
  const q=await town(),a=q.run('deposit',4000),b=q.run('withdraw',2000)
  assert.equal(a.status,'committed');assert.equal(b.durability,'durable')
  const end={cash:2500,bank:2000,till:402000,settlement:798000,fees:0}
  assert.deepEqual(q.totals(),end)
  q.host.stop()
  const r=await town({db:q.db})
  assert.deepEqual(r.bank.outcome(a.terms).receipt,a.receipt)
  const again=r.run('withdraw',2000,{n:2})
  assert.equal(again.status,'duplicate');assert.deepEqual(again.receipt,b.receipt)
  assert.equal(r.run('deposit',2000,{n:1}).reason,'conflict')
  assert.deepEqual(r.totals(),end)
  assert.throws(()=>q.bank.outcome(a.terms),{name:'AbortError'})
})
test('fees follow the operator and the daily room counts every machine, account and date',async()=>{
  const q=await town({network:'elsewhere'});q.fund(200000)
  assert.equal(q.run('withdraw',1999).reason,'denomination');assert.equal(q.run('withdraw',42000).reason,'limit')
  for(const n of [40000,40000,20000])assert.equal(q.run('withdraw',n).fee,200)
  assert.deepEqual(q.totals(),{cash:104500,bank:99400,till:300000,settlement:900000,fees:600})
  assert.equal(q.run('withdraw',2000,{terminal:'laurel-slc-atm-1'}).reason,'daily')
  q.clock=Date.parse('2026-12-20T04:59:00Z');assert.equal(q.run('withdraw',2000).reason,'daily')
  q.clock+=60000;assert.equal(q.run('withdraw',2000).status,'committed')
  q.clock=noon;assert.equal(q.run('withdraw',2000).reason,'daily')
  const s=q.open().session
  assert.equal(s.preview({producer:'t',serial:9,kind:'deposit',cents:2000}).reason,'service')
  assert.equal(q.bank.profile('player',s.grant).withdrawals.remaining,0)
})
test('private fee boundary, ceiling, single note and full cassette',async()=>{
  for(const [cents,status] of [[2349,'refused'],[2350,'committed']]){
    const q=await town({network:'corner',kind:'private'});q.fund(cents)
    assert.equal(q.run('withdraw',2000).status,status)
    assert.equal(q.totals().fees,status==='committed'?350:0)
  }
  const one=await town({location:{float:2000}});one.fund(10000)
  const no=one.run('withdraw',4000);assert.equal(no.reason,'cassette');assert.equal(no.quote.ceiling,2000)
  assert.equal(one.run('withdraw',2000).status,'committed');assert.equal(one.run('withdraw',2000).reason,'cassette')
  const full=await town({location:{float:800000}});assert.equal(full.run('deposit',2000).reason,'capacity')
  const poor=await town({location:{settlement:1999}});assert.equal(poor.run('deposit',2000).reason,'settlement')
  for(const [room,ceiling] of [[0,0],[1999,0],[2000,2000],[39999,38000],[40000,40000],[90000,40000]]){
    const q=await town();if(room)q.fund(room)
    assert.equal(q.open().session.preview({producer:'t',serial:1,kind:'withdraw',cents:2000}).ceiling,ceiling)
  }
})
test('every interruption before contact leaves the money and the reader free',async()=>{
  const q=await town(),before=q.totals(),ask={producer:'t',serial:1,kind:'deposit',cents:2000}
  const faults=[s=>s.release(),()=>q.contact='glass',()=>q.contact='level',()=>q.status='reader',()=>q.status='closed',()=>q.pin=false,
    ()=>q.inv.commit((c=>({...c,expected:q.inv.preview(c).expected}))({producer:'loss',serial:q.inv.serial('loss'),actor:'player',minute:0,expected:{},
      changes:[{id:walletId('player'),kind:'drop',place:{anchor:'lost',offsite:true}}]}))]
  for(const fault of faults){
    const {session}=q.open();assert.equal(session.preview(ask).status,'ready')
    assert.equal(q.open().status,'busy')
    fault(session)
    assert.equal(session.contact().status,'refused');assert(session.ended)
    assert.equal(session.contact().status,'refused')
    q.contact=q.status=q.pin=true
    assert.deepEqual(q.totals(),before)
  }
  assert.equal(q.open().status,'card')
  assert.equal(q.open({proof:'bad'}).status,'card')
  assert.equal((await town()).open({proof:'bad'}).status,'pin')
})
test('one contact pays once and a retry with stale terms is refused',async()=>{
  const q=await town();q.fund(10000)
  const {session}=q.open();session.preview({producer:'t',serial:1,kind:'withdraw',cents:2000})
  const other=q.run('deposit',1,{terminal:teller,n:1});assert.equal(other.status,'committed')
  assert.equal(session.contact().status,'refused')
  const r=q.run('withdraw',2000,{n:2});assert.equal(r.status,'committed')
  assert.equal(r.session.contact().status,'duplicate');r.session.release();r.session.end()
  assert.equal(q.totals().bank,8001)
  const t=q.open({terminal:teller}).session,p=q.open().session
  p.preview({producer:'t',serial:3,kind:'withdraw',cents:2000})
  t.preview({producer:'x',serial:1,kind:'withdraw',cents:1});assert.equal(t.contact().status,'committed')
  assert.equal(p.contact().reason,'stale')
})
test('teller cents skip machine limits; another bank, age and guardian refuse',async()=>{
  const q=await town()
  assert.equal(q.run('deposit',1,{terminal:teller}).status,'committed')
  assert.equal(q.run('withdraw',1,{terminal:teller}).status,'committed')
  assert.equal(q.totals().till,400000)
  const s=q.open().session;assert.equal(q.bank.profile('player',s.grant).withdrawals.remaining,100000);s.end()
  q.bank.register('kids',1,{people:[{id:'p0005',institution:'laurel-ledger',branch:'laurel-slc'},
    {id:'kid',age:12,guardian:'player',institution:'laurel-ledger',branch:'laurel-slc'}]})
  const ask={producer:'k',serial:1,kind:'withdraw',cents:1}
  assert.equal(q.bank.begin({actor:'p0005',terminal:teller,proof:'ok'}).session.preview(ask).reason,'age')
  q.bank.interrupt(teller,'next')
  const kid=q.bank.begin({actor:'player',owner:'kid',terminal:teller,proof:'ok'}).session
  assert.equal(kid.preview(ask).reason,'insufficient')
  assert.equal(q.save().cards.filter(c=>c.person==='kid'||c.person==='p0005').length,0)
  assert.throws(()=>q.bank.available(bank,kid.grant),/unauthorized/)
})
test('a stolen card with its PIN pays the holder and charges the owner without showing a balance',async()=>{
  const q=await town();q.fund(10000)
  const move=(changes,actor)=>{const c={producer:'banking-and-cards',serial:q.inv.serial('banking-and-cards'),actor,minute:0,expected:{},changes}
    c.expected=q.inv.preview(c).expected;return q.inv.commit(c)}
  assert.equal(move([{id:card,kind:'take',case:'c1',location:'slc',place:{actor:'p0001',slot:'pocket2'}}],'p0001').status,'committed')
  assert.equal(q.open().status,'card')
  const r=q.run('withdraw',2000,{actor:'p0001'})
  assert.equal(r.status,'committed');assert.equal('available' in r.quote,false)
  assert.deepEqual(q.totals(),{cash:4500,bank:8000,till:398000,settlement:802000,fees:0})
  assert.equal(q.economy.balance(JSON.stringify(['p0001','cash',walletId('p0001')])),2000)
  assert.equal(q.save().outcomes[0].unlawful,true)
})
test('either failed write recovers to one deposit and one delivery',async()=>{
  const q=await town();q.host.flush();q.deny.add('banking-and-cards')
  const a=q.run('deposit',2000);assert.equal(a.status,'committed')
  // A lost page runs no teardown, so reopen the bytes on disk.
  const seen=[],r=await town({db:new Map(q.db)});r.bank.watch('player',e=>seen.push(e.id))
  assert.deepEqual([r.totals().cash,r.totals().bank,seen.length],[2500,2000,1])
  assert.equal(r.run('deposit',2000,{n:1}).status,'duplicate')
  r.host.stop()
  const s=await town({db:r.db}),late=[];s.bank.watch('player',e=>late.push(e.id));assert.equal(late.length,0)
  const p=await town();p.host.flush();p.deny.add('economy')
  assert.equal(p.run('deposit',2000).durability,'pending');p.host.flush()
  assert.equal(p.totals().cash,2500)
  const old=await town({db:new Map(p.db)});assert.equal(old.totals().cash,4500);assert.equal(old.save().outcomes.length,0)
  p.deny.clear();p.host.flush();p.host.flush()
  const kept=await town({db:new Map(p.db)});assert.equal(kept.totals().cash,2500);assert.equal(kept.save().outcomes.length,1)
})
test('a restart during held setup leaves one binding and retires the held service',async()=>{
  const q=await town(),first=[],seen=[],late=[]
  q.bank.watch('player',e=>first.push(e.id));q.run('deposit',2000)
  const want=q.totals()
  q.host.stop()
  const started=Promise.withResolvers(),end=Promise.withResolvers()
  q.hold={started:started.resolve,end:end.promise}
  const interrupted=q.host.start().catch(e=>e.name),stale=await started.promise
  stale.watch('player',e=>seen.push(e.id))
  q.host.stop();assert.equal(await interrupted,'AbortError')
  await q.host.start()
  const live=q.bank;live.watch('player',e=>late.push(e.id))
  const before=JSON.stringify(q.save())
  end.resolve();await new Promise(setImmediate)
  assert.equal(q.bank,live);assert.equal(q.setups,2);assert.equal(JSON.stringify(q.save()),before)
  assert.throws(()=>stale.locations(),{name:'AbortError'})
  assert.throws(()=>stale.begin({actor:'player',terminal:atm,card,proof:'ok'}),{name:'AbortError'})
  assert.deepEqual(q.totals(),want)
  assert.throws(()=>q.economy.bindBank(()=>true),/duplicate/)
  assert.equal(q.run('deposit',2000,{n:2}).status,'committed')
  assert.deepEqual([first,seen,late],[['["t",1]'],[],['["t",2]']])
})
test('unreadable or newer bank saves keep their bytes and deny payment',async()=>{
  for(const raw of ['{"version":1,"data":{}}','{"version":2,"data":{}}','{']){
    const k='waterloo.thing.1.banking-and-cards',q=await town({db:new Map([[k,raw]])})
    assert.equal(q.open().status,'protected');q.host.flush();q.host.stop();assert.equal(q.db.get(k),raw)
  }
})
test('listeners cannot nest a payment and one failure does not stop another',async()=>{
  const q=await town(),seen=[]
  q.bank.watch('player',()=>{throw Error('x')})
  const off=q.bank.watch('player',e=>seen.push(e.id,q.run('deposit',2000,{n:2}).status))
  const warn=console.warn;console.warn=()=>{};q.run('deposit',2000);console.warn=warn
  assert.deepEqual(seen,['["t",1]','busy']);off();off()
})
test('a card without a wallet waits at the branch until its owner collects it',async()=>{
  const q=await town({wallet:false})
  assert.equal(q.save().cards.find(c=>c.person==='player').status,'awaiting');assert.equal(q.open().status,'card')
  const s=q.open({terminal:teller}).session
  assert.equal(q.bank.collect(s.grant,card).reason,'capacity')
  q.inv.adopt({people:['player'],marks:[],items:[]})
  assert.equal(q.bank.collect(s.grant,card).status,'collected');s.end()
  assert.equal(q.inv.get(card).path[0],walletId('player'));assert.equal(q.open().status,'open')
})
test('the bank binding lends its authority to nothing else in the ledger',async()=>{
  const q=await town(),{receipt}=q.run('deposit',2000),before=q.totals()
  const legs=receipt.request.input.legs.map(l=>({...l,cents:-l.cents,revision:l.revision+1}))
  assert.equal(q.economy.transfer({...receipt.request.input,producer:'other',serial:1,legs}).status,'unauthorized')
  assert.deepEqual(q.totals(),before)
})
test('registration and saved rows reject conflicts',async()=>{
  const q=await town()
  assert.throws(()=>q.bank.register('campus',1,{}),/duplicate/)
  assert.throws(()=>q.bank.register('x',1,{locations:[campus.locations[0]]}),/conflict/)
  const off=q.bank.register('x',1,{networks:[{id:'n',name:'N',kind:'bank'}]});off()
  assert.throws(()=>q.bank.register('x',1,{networks:[{id:'m',name:'M',kind:'bank'}]}),/conflict/)
  q.run('deposit',2000)
  const good=q.save();assert(accepts(good))
  for(const edit of [d=>d.extra=1,d=>d.outcomes.push(d.outcomes[0]),d=>d.outcomes[0].terms.cents=0,d=>d.outcomes[0].terms.account='x',
    d=>d.holders.pop()&&d.holders.pop(),d=>d.cards[0].status='x',d=>d.notices.push({subject:'other',sequence:d.outcomes[0].sequence})]){
    const bad=structuredClone(good);edit(bad);assert.equal(accepts(bad),false,String(edit))
  }
  assert.equal(q.economy.bindBank.length,1);assert.throws(()=>q.economy.bindBank(()=>true),/duplicate/)
  assert.equal(dateOf(noon),'2026-12-19')
  // Changing the campus rows needs a new revision in thing.ts, then this number.
  assert.equal(digest(campus),8793134330917009)
})
