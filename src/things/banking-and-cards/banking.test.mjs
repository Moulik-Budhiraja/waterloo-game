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
import {accrue,nextMonth} from './lending.ts'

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
      const b=createBanking(ctx,{now:()=>q.clock,allow:()=>!q.issuer}),s=b.service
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
  // Milestone 2: one shop with stock, a phone channel and a credit union customer.
  q.till=JSON.stringify(['shop','till','front']);q.savings=JSON.stringify(['player','savings','banking-and-cards:player'])
  if(q.economy.balance(q.till)==='missing')q.economy.open({producer:'shop-open',serial:1,actor:'world',reason:'opening',place:'x',instant:noon,id:q.till,cents:0})
  q.market=(contacts=[{alias:'sam@campus',person:'p0005',name:'Sam'}])=>q.bank.register('market',1,{networks:[{id:'grand',name:'Grand Credit Union',kind:'credit-union'}],
    people:[{id:'p0005',age:30,institution:'grand',branch:'laurel-slc'}],merchants:[{id:'shop',till:q.till}],remotes:['phone'],contacts,
    provider:{status:()=>q.status,contact:()=>q.contact,verify:i=>i.proof==='ok'}})
  q.item=n=>{
    const id=itemId('shop','cup',n)
    if(q.inv.get(id))return id
    const c={producer:'shop',serial:q.inv.serial('shop'),actor:'shop',minute:Math.floor(q.clock/60000),expected:{},
      changes:[{id,kind:'issue',owner:'shop',def:{kind:'cup',mass:100,size:[50,50,50]},place:{anchor:'shelf',offsite:true}}]}
    c.expected=q.inv.preview(c).expected;assert.equal(q.inv.commit(c).status,'committed');return id
  }
  q.sell=(id,cents,buyer='player',seller='shop')=>{
    const c={producer:'shop',serial:q.inv.serial('shop'),actor:seller,minute:Math.floor(q.clock/60000),expected:{},receipt:'economy',
      sale:{seller,buyer,currency:'CAD',cents},changes:[{id,kind:'sell',place:{anchor:'counter',offsite:true}}]}
    c.expected=q.inv.preview(c).expected;return c
  }
  q.tap=(cents,extra={})=>{
    const {n,delivery,...rest}=extra
    return q.run('purchase',cents,{terminal:'shop',entry:'tap',...rest,n,delivery})
  }
  q.phone=(ask,extra={})=>{
    const o=q.bank.begin({actor:'player',terminal:'phone',proof:'ok',...extra})
    if(!o.session)return o
    const {n=serial+1,...rest}=ask,p=o.session.preview({producer:'t',serial:n,...rest}),r=o.session.contact()
    if(r.status==='committed')serial=n
    o.session.end()
    return {...r,quote:p}
  }
  q.control=(c,extra={})=>{
    const {session}=q.bank.begin({actor:'player',terminal:'phone',proof:'ok',...extra}),r=session.control(c)
    session.end();return r
  }
  q.profile=(who='player')=>{
    const {session}=q.bank.begin({actor:who,terminal:'phone',proof:'ok'}),p=q.bank.profile(who,session.grant)
    session.end();return p
  }
  q.line=(kind,who)=>q.profile(who).borrowing.find(l=>l.line===kind)
  q.day=(date,time='00:00')=>{q.clock=Date.parse(date+'T'+time+':00-05:00')}
  q.open=(extra={})=>q.bank.begin({actor:'player',terminal:atm,card,proof:'ok',...extra})
  q.run=(kind,cents,extra={})=>{
    const {n=serial+1,account,delivery,...rest}=extra,o=q.open(rest)
    if(!o.session)return o
    const p=o.session.preview({producer:'t',serial:n,kind,cents,...(account?{account}:{}),...(delivery?{delivery}:{})})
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

const credit=itemId('banking-and-cards',key('credit','player'),1)
const steal=(q,id,actor='p0001')=>{
  const c={producer:'banking-and-cards',serial:q.inv.serial('banking-and-cards'),actor,minute:0,expected:{},
    changes:[{id,kind:'take',case:'c1',location:'slc',place:{actor,slot:'pocket2'}}]}
  c.expected=q.inv.preview(c).expected;assert.equal(q.inv.commit(c).status,'committed')
}
test('taps stop at their limits until the PIN is used, on debit and credit',async()=>{
  const q=await town();q.market();q.fund(100000)
  for(const n of [25000,25000])assert.equal(q.tap(n).status,'committed')
  assert.equal(q.tap(1).reason,'pin-required')
  assert.equal(q.tap(25001,{entry:'insert',proof:'bad'}).status,'pin')
  assert.equal(q.tap(25001,{entry:'insert'}).status,'committed')
  assert.equal(q.totals().bank,24999);assert.equal(q.tap(25001).reason,'pin-required')
  assert.equal(q.tap(24999).status,'committed')
  const empty=q.tap(1);assert.equal(empty.reason,'insufficient');assert.equal(empty.quote.tap,25000)
  assert.equal(q.economy.balance(q.till),100000)
  for(const n of [25000,24999])assert.equal(q.tap(n,{card:credit}).status,'committed')
  assert.equal(q.tap(2,{card:credit}).reason,'pin-required');assert.equal(q.tap(1,{card:credit}).status,'committed')
  assert.equal(q.tap(1,{card:credit}).reason,'pin-required')
  assert.equal(q.line('credit').principal,50000)
  // The count is rebuilt from the ledger after a reload.
  q.host.stop();const r=await town({db:q.db});r.market()
  assert.equal(r.tap(1,{card:credit,n:99}).reason,'pin-required')
})
test('a sale moves one item for one charge, and missing stock costs nothing',async()=>{
  const q=await town();q.market();q.fund(5000)
  const cup=q.item(1),d=q.sell(cup,300),o=q.open({terminal:'shop',entry:'tap'}).session
  assert.equal(o.preview({producer:'t',serial:1,kind:'purchase',cents:300,delivery:d}).status,'ready')
  const gone={producer:'shop',serial:q.inv.serial('shop'),actor:'shop',minute:Math.floor(noon/60000),expected:{},changes:[{id:cup,kind:'retire',cause:'spent'}]}
  gone.expected=q.inv.preview(gone).expected;assert.equal(q.inv.commit(gone).status,'committed')
  assert.equal(o.contact().reason,'stock');assert.equal(q.totals().bank,5000);assert.equal(q.save().outcomes.length,0)
  const next=q.item(2),sale=q.tap(300,{delivery:q.sell(next,300)})
  assert.equal(sale.status,'committed');assert.equal(q.inv.get(next).owner,'player')
  q.host.stop();const r=await town({db:q.db});r.market()
  assert.equal(r.tap(300,{n:1}).status,'duplicate');assert.equal(r.totals().bank,4700)
  const back=r.bank.refund({producer:'shop-refund',serial:1,merchant:'shop',actor:'clerk',proof:'ok',sale:sale.sequence,cents:300,delivery:r.sell(next,300,'shop','player')})
  assert.equal(back.status,'committed');assert.equal(r.inv.get(next).owner,'shop');assert.equal(r.totals().bank,5000)
})
test('a stolen tap is recorded, then lock, unlock, cancel and replacement hold through a reload',async()=>{
  const q=await town();q.market();q.fund(10000);steal(q,card)
  const r=q.tap(2500,{actor:'p0001'})
  assert.equal(r.status,'committed');assert.equal('available' in r.quote||'receipt' in r,false);assert.equal(r.quote.ceiling,25000)
  assert.equal(q.totals().bank,7500);assert.equal(q.economy.balance(q.till),2500)
  const [o]=q.save().outcomes;assert.deepEqual([o.unlawful,o.case,o.terms.actor],[true,'c1','p0001'])
  assert.equal(q.control({type:'lock',card}).status,'locked');assert.equal(q.tap(1,{actor:'p0001'}).status,'card')
  assert.equal(q.control({type:'unlock',card}).status,'active')
  const {session}=q.open({actor:'p0001',terminal:'shop',entry:'tap'})
  assert.equal(session.preview({producer:'t',serial:2,kind:'purchase',cents:100}).status,'ready')
  assert.equal(q.control({type:'replace',card}).reason,'current')
  assert.equal(q.control({type:'cancel',card}).status,'cancelled');assert.equal(session.contact().reason,'card')
  const next=q.control({type:'replace',card});assert.equal(next.status,'active')
  assert.equal(q.inv.get(next.card).path[0],walletId('player'))
  assert.equal(q.control({type:'unlock',card}).reason,'cancelled');assert.equal(q.control({type:'replace',card}).reason,'current')
  q.host.stop();const s=await town({db:q.db});s.market()
  assert.equal(s.tap(1,{actor:'p0001',entry:'insert'}).status,'card')
  assert.equal(s.tap(1,{card:next.card,n:2}).status,'committed')
  // Even with the bank's own save lost, the inventory keeps the cancellation.
  const t=await town();t.market();t.fund(100);t.host.flush();t.deny.add('banking-and-cards');t.control({type:'cancel',card})
  const u=await town({db:new Map(t.db)});assert.equal(u.save().cards.find(c=>c.id===card).status,'cancelled')
})
test('a refund clears what the sale borrowed first and never exceeds it',async()=>{
  const q=await town();q.market();steal(q,credit)
  const sale=q.tap(2500,{actor:'p0001',card:credit})
  assert.deepEqual([q.line('credit').principal,q.line('credit').room],[2500,197500])
  const back=(serial,cents,proof='ok')=>q.bank.refund({producer:'back',serial,merchant:'shop',actor:'clerk',proof,sale:sale.sequence,cents})
  assert.equal(back(1,2500,'bad').reason,'identity');assert.equal(back(1,1000).status,'committed');assert.equal(q.line('credit').principal,1500)
  assert.equal(back(1,1000).status,'duplicate');assert.equal(back(2,1501).status,'refused')
  assert.equal(back(2,1500).status,'committed');assert.equal(q.line('credit').principal,0);assert.equal(back(3,1).status,'refused')
  assert.equal(q.economy.balance(q.till),0)
  // A mixed payment returns the borrowed part to the line and the rest to the deposit.
  q.fund(100);q.control({type:'overdraft',on:true})
  const mixed=q.tap(300);assert.deepEqual(mixed.quote.borrowed,{line:'overdraft',cents:200})
  assert.equal(q.economy.refund({producer:'plain',serial:1,actor:'shop',reason:'x',place:'x',instant:noon,original:mixed.sequence,cents:1,expected:[]}).status,'missing')
  assert.equal(q.bank.refund({producer:'back',serial:3,merchant:'shop',actor:'clerk',proof:'ok',sale:mixed.sequence,cents:250}).status,'committed')
  assert.deepEqual([q.line('overdraft').principal,q.totals().bank],[0,50])
})
test('transfers share one daily cap, name their recipient and refuse the wrong one',async()=>{
  const q=await town(),events=[];q.market();q.fund(300001);q.bank.watch('player',e=>events.push(e))
  const send=(cents,extra)=>q.phone({kind:'send',cents,alias:'sam@campus',...extra})
  assert.equal(send(300001).reason,'limit')
  const a=send(299999);assert.equal(a.status,'committed');assert.equal(a.quote.recipient.name,'Sam')
  assert.equal(send(2).reason,'daily');const b=send(1);assert.equal(b.status,'committed');assert.equal(send(1).reason,'daily')
  const to=JSON.parse(a.terms.to)[0];assert.equal(to,'p0005');assert.equal(q.economy.balance(a.terms.to),300000);assert.equal(q.totals().bank,1)
  assert.equal(events.length,2);const late=[];q.bank.watch('p0005',e=>late.push(e));assert.deepEqual(late.map(e=>[e.kind,e.cents,e.from]),[['receive',299999,'player'],['receive',1,'player']])
  assert.equal(q.phone({kind:'move',cents:1}).status,'committed');assert.equal(q.economy.balance(q.savings),1);assert.equal(q.totals().bank,0)
  q.host.stop();const r=await town({db:q.db});r.market();r.fund=undefined
  assert.equal(r.phone({kind:'send',cents:1,alias:'sam@campus',n:2}).status,'duplicate')
  const s=await town(),off=s.market();s.fund(500)
  assert.equal(s.phone({kind:'send',cents:1,alias:'player'}).reason,'self');assert.equal(s.phone({kind:'send',cents:1,alias:'nobody'}).reason,'recipient')
  const o=s.bank.begin({actor:'player',terminal:'phone',proof:'ok'}).session
  assert.equal(o.preview({producer:'t',serial:1,kind:'send',cents:1,alias:'sam@campus'}).status,'ready')
  assert.throws(()=>s.bank.register('again',1,{contacts:[{alias:'sam@campus',person:'p0001'}]}),/conflict/)
  off();assert.equal(o.contact().status,'refused')
})
test('a reassigned contact makes an open transfer stale and money can arrive in savings',async()=>{
  const q=await town();q.market([]);q.fund(500)
  const off=q.bank.register('names',1,{contacts:[{alias:'pat',person:'p0005'}]}),o=q.bank.begin({actor:'player',terminal:'phone',proof:'ok'}).session
  o.preview({producer:'t',serial:1,kind:'send',cents:5,alias:'pat'});off()
  q.bank.register('names2',1,{contacts:[{alias:'pat',person:'p0001'}]})
  assert.equal(o.contact().reason,'recipient');assert.equal(q.totals().bank,500)
  assert.equal(q.control({type:'receive',into:'savings'},{actor:'p0001'}).status,'receive')
  const r=q.phone({kind:'send',cents:5,alias:'pat'});assert.equal(JSON.parse(r.terms.to)[1],'savings')
})
test('a bill is paid in part from collected money and a remote order needs its exact grant',async()=>{
  const q=await town();q.market();q.fund(500)
  const landlord=JSON.stringify(['landlord','till','rent'])
  q.economy.open({producer:'l',serial:1,actor:'world',reason:'opening',place:'x',instant:noon,id:landlord,cents:0})
  const rows=[landlord,bank].map(a=>[a,q.economy.wallet(JSON.parse(a)[0]).find(p=>p.id===a).revision])
  const issued=q.economy.issue({producer:'l',serial:2,actor:'landlord',reason:'rent',place:'x',instant:noon,expected:rows,
    value:{creditor:landlord,debtor:bank,event:'dec',due:noon,city:'Waterloo',charge:{cents:500}}})
  assert.equal(issued.status,'committed');const [bill]=issued.receipt.invoiceIds
  assert.equal(q.phone({kind:'bill',cents:501,bill}).reason,'excess')
  assert.equal(q.phone({kind:'bill',cents:300,bill}).status,'committed')
  assert.deepEqual([q.totals().bank,q.economy.obligations('landlord',noon)[0].remaining],[200,200])
  const {session}=q.bank.begin({actor:'player',terminal:'phone',proof:'ok'})
  const grant=session.authorize({card,merchant:'shop',order:'o1',cents:100}),order=(extra,g=grant)=>q.bank.order({producer:'web',serial:1,merchant:'shop',order:'o1',cents:100,...extra},g)
  for(const bad of [{cents:101},{order:'o2'},{merchant:'other'}])assert.equal(order(bad).reason,'grant')
  assert.equal(order({},{card}).reason,'grant');assert.equal(q.totals().bank,200)
  const done=order({});assert.equal(done.status,'committed');assert.equal('receipt' in done,false);assert.equal(order({}).status,'duplicate');assert.equal(order({serial:2}).reason,'grant')
  assert.equal(q.totals().bank,100)
  const late=session.authorize({card,merchant:'shop',order:'o3',cents:1});session.end();assert.equal(order({serial:2,order:'o3',cents:1},late).reason,'grant')
})
test('an overdraft lends exactly the shortfall and is repaid interest first',async()=>{
  const q=await town();q.market();q.fund(100)
  const buy=n=>q.tap(n,{entry:'insert'})
  assert.equal(buy(101).reason,'insufficient');q.control({type:'overdraft',on:true})
  assert.equal(buy(50101).reason,'insufficient');const paid=buy(50100);assert.equal(paid.status,'committed')
  assert.deepEqual([q.totals().bank,q.line('overdraft').principal,q.line('overdraft').room],[0,50000,0])
  assert.equal(q.phone({kind:'move',cents:1}).reason,'insufficient');assert.equal(q.control({type:'overdraft',on:false}).reason,'debt')
  q.day('2026-12-20');assert.equal(q.line('overdraft').interest,30);assert.equal(q.line('overdraft').interest,30)
  q.fund(50030)
  assert.equal(q.phone({kind:'repay',cents:50031,line:'overdraft'}).reason,'excess')
  assert.equal(q.phone({kind:'repay',cents:31,line:'overdraft'}).status,'committed')
  assert.deepEqual([q.line('overdraft').interest,q.line('overdraft').principal],[0,49999])
  assert.equal(q.phone({kind:'repay',cents:49999,line:'overdraft'}).status,'committed')
  assert.deepEqual([q.totals().bank,q.line('overdraft').room],[0,50000]);assert.equal(q.control({type:'overdraft',on:false}).status,'overdraft')
  // At a machine the note and its fee can both be borrowed.
  const a=await town({network:'corner',kind:'private'});a.market();a.control({type:'overdraft',on:true})
  assert.equal(a.run('withdraw',2000).status,'committed');assert.equal(a.line('overdraft').principal,2350);assert.equal(a.totals().fees,350)
  a.day('2027-01-01');assert.equal(a.line('overdraft').overdue,true);assert.equal(a.run('withdraw',2000).reason,'insufficient')
})
test('savings interest carries its fraction, survives a failed close and never repeats',async()=>{
  const q=await town();q.market();q.fund(18250);assert.equal(q.phone({kind:'move',cents:18250}).status,'committed')
  const held=x=>x.economy.balance(x.savings)
  q.day('2026-12-20');q.profile();assert.equal(held(q),18251)
  q.issuer=true;q.day('2026-12-21');assert.equal(q.phone({kind:'move',cents:1,account:q.savings}).quote.reason,'closing');assert.equal(held(q),18251)
  // The other customer is not held up.
  assert.equal(q.bank.begin({actor:'p0001',terminal:'phone',proof:'ok'}).status,'open')
  q.issuer=false;q.profile();assert.equal(held(q),18252)
  assert.equal(q.save().accruals.find(a=>a.person==='player').rest,200)
  q.day('2026-12-19');q.profile();q.day('2026-12-21');q.profile();assert.equal(held(q),18252)
  q.host.flush();q.host.stop();const r=await town({db:q.db});r.clock=q.clock;r.market();r.profile();assert.equal(held(r),18252)
  const skip=await town();skip.market();skip.fund(18250);skip.phone({kind:'move',cents:18250});skip.day('2026-12-21')
  // Nobody has to visit the bank for a midnight to count.
  skip.host.update({dt:2,elapsed:2,local:{}})
  assert.equal(held(skip),18252)
  // The bank's save failing alone replays the closes that the ledger kept.
  const f=await town();f.market();f.fund(18250);f.phone({kind:'move',cents:18250});f.host.flush();f.deny.add('banking-and-cards')
  f.day('2026-12-20');f.profile();assert.equal(held(f),18251)
  const g=await town({db:new Map(f.db)});g.market();g.day('2026-12-20');g.profile();assert.equal(held(g),18251)
  g.day('2026-12-21');g.profile();assert.equal(held(g),18252)
})
test('interest arithmetic at zero, one cent, the carry and the largest balance',()=>{
  assert.deepEqual(accrue(0,200,77),[0,77]);assert.deepEqual(accrue(18249,200,0),[0,3649800]);assert.deepEqual(accrue(18250,200,0),[1,0])
  assert.deepEqual(accrue(0,200,3649999),[0,3649999]);assert.equal(accrue(1,1,3649999)[0],1);assert.equal(accrue(1e12,200,0)[0],54794520)
  assert.deepEqual(accrue(50000,2190,0),[30,0]);assert.equal(accrue(200000,1999,0)[0],109);assert.equal(accrue(200000,1999,3649999)[0],110)
  assert.equal(new Date(nextMonth('2026-12-31',22)).toISOString(),'2027-01-22T05:00:00.000Z')
})
test('savings at the limit keep the interest that does not fit',async()=>{
  const q=await town();q.market()
  const mint=JSON.stringify(['probe','clearing','mint'])
  q.economy.open({producer:'mint',serial:1,actor:'world',reason:'opening',place:'x',instant:noon,id:mint,cents:0})
  q.economy.transfer({producer:'mint',serial:2,actor:'probe',reason:'fund',place:'x',instant:noon,legs:[{id:mint,cents:-1e12,revision:0},
    {id:bank,cents:1e12,revision:q.economy.wallet('player').find(r=>r.id===bank).revision}]})
  assert.equal(q.phone({kind:'move',cents:1e12}).status,'committed')
  assert.equal(q.phone({kind:'move',cents:1}).status,'refused')
  q.day('2026-12-20');q.profile();assert.equal(q.economy.balance(q.savings),1e12)
  assert.equal(q.save().accruals.find(a=>a.person==='player').unposted,'54794520')
  assert.equal(q.phone({kind:'move',cents:2e8,account:q.savings}).status,'committed')
  q.day('2026-12-21');q.profile();assert.equal(q.economy.balance(q.savings),1e12-2e8+54794520+54783562)
  assert(accepts(q.save()))
})
test('credit is free until the 21st, then blocks and charges like separate days in one skip',async()=>{
  const buy=async()=>{const q=await town();q.market();assert.equal(q.tap(36500,{card:credit,entry:'insert'}).status,'committed');return q}
  const q=await buy(),seen=[];q.bank.watch('player',e=>{if(e.kind==='statement'||e.kind==='overdue')seen.push([e.kind,e.cents,e.date])})
  assert.equal(q.line('credit').room,163500);assert.equal(q.line('credit').statement,0)
  q.day('2027-01-01');assert.equal(q.line('credit').statement,36500)
  q.day('2027-01-21','23:59');assert.deepEqual([q.line('credit').interest,q.line('credit').overdue],[0,false])
  q.day('2027-01-22');assert.deepEqual([q.line('credit').interest,q.line('credit').overdue,q.line('credit').room],[0,true,163500])
  assert.equal(q.tap(1,{card:credit}).reason,'overdue')
  q.day('2027-01-23');assert.equal(q.line('credit').interest,19)
  const row=x=>x.save().accruals.find(a=>a.kind==='credit');assert.equal(row(q).rest,3613500)
  q.day('2027-01-24');assert.equal(q.line('credit').interest,39)
  assert.deepEqual(seen,[['statement',36500,'2027-01-01'],['overdue',36500,'2027-01-22']])
  const skip=await buy();skip.day('2027-01-24');assert.equal(skip.line('credit').interest,39);assert.deepEqual(row(skip),row(q))
  skip.host.flush();skip.host.stop();const r=await town({db:skip.db});r.clock=skip.clock;r.market();assert.equal(r.line('credit').interest,39)
  const paid=await buy();paid.fund(36500);paid.day('2027-01-21','23:59');assert.equal(paid.phone({kind:'repay',cents:36500,line:'credit'}).status,'committed')
  paid.day('2027-01-24');assert.deepEqual([paid.line('credit').interest,paid.line('credit').room],[0,200000])
  const big=await town();big.market();assert.equal(big.tap(200001,{card:credit,entry:'insert'}).reason,'insufficient')
  assert.equal(big.tap(200000,{card:credit,entry:'insert'}).status,'committed');assert.equal(big.line('credit').room,0)
})
test('an older bank save gains a credit card and interest rows',async()=>{
  const q=await town();q.run('deposit',2000);q.host.flush();q.host.stop()
  const k='waterloo.thing.1.banking-and-cards',old=JSON.parse(q.db.get(k))
  old.data.cards=old.data.cards.filter(c=>c.kind==='debit');delete old.data.accruals;delete old.data.alerts
  assert(accepts(old.data))
  q.db.set(k,JSON.stringify(old));const r=await town({db:q.db});assert.equal(r.totals().bank,2000)
  assert.deepEqual(r.save().cards.filter(c=>c.person==='player').map(c=>c.kind).sort(),['credit','debit'])
})
