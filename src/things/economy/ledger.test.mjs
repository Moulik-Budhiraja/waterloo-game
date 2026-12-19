import assert from 'node:assert/strict'
import test from 'node:test'
import {account,Ledger,accepts,capital,cash,bank,limit} from './ledger.ts'

const allow=()=>true,base={producer:'payments',actor:'player',reason:'deposit',place:'bank',instant:0}
function fixture(amount=4500){
  const l=new Ledger()
  let serial=0
  function open(id,cents){
    return l.post({kind:'open',input:{...base,producer:'opening',serial:++serial,id,cents}},allow)
  }
  open(capital,0);open(cash,amount);open(bank,0)
  const leg=(id,cents)=>({id,cents,revision:l.positions.get(id).revision})
  const move=(serial,n,from=cash,to=bank)=>({kind:'transfer',input:{...base,serial,legs:[leg(from,-n),leg(to,n)]}})
  return {l,open,leg,move}
}
test('balanced aggregation, exact retry before authority, altered input and detached state',()=>{
  const {l,leg,move}=fixture()
  const q=move(1,100)
  q.input.legs=[leg(cash,-70),leg(cash,-30),leg(bank,100)]
  const {receipt}=l.post(q,allow)
  assert.equal(receipt.entries[0].revision,2)
  const restored=new Ledger(l.save())
  const retry={input:Object.fromEntries(Object.entries(q.input).reverse()),kind:'transfer'}
  assert.deepEqual(restored.post(retry,()=>false),{receipt,duplicate:true})
  q.input.legs.reverse()
  assert.throws(()=>restored.post(q,allow),/conflict/)
  const copy=l.save()
  copy.journal.at(-1).entries[0].after++
  assert.equal(accepts(copy),false)
  assert.equal(accepts(l.save()),true)
})
test('invalid legs, bounds and gaps have no effect',()=>{
  const {l,move,leg,open}=fixture(limit)
  const reserve=account('atm','clearing','external')
  open(reserve,0)
  const before=l.save()
  for(const n of [NaN,Infinity,0,-1,.1,limit+1,2**53])assert.throws(()=>l.post(move(1,n),allow))
  for(const serial of [0,-1,1.5,2,2**53])assert.throws(()=>l.post(move(serial,1),allow))
  assert.throws(()=>l.post(move(1,1),()=>false))
  assert.throws(()=>l.post(move(1,1,reserve,cash),allow))
  const loop=move(1,1)
  loop.input.legs.push(leg(bank,-1),leg(cash,1))
  assert.throws(()=>l.post(loop,allow))
  assert.deepEqual(l.save(),before)
  l.post(move(1,limit),allow)
  l.post(move(2,limit,reserve,cash),allow)
  assert.throws(()=>l.post(move(3,1,reserve,bank),allow))
  assert.throws(()=>l.post(move(3,1,cash,bank),allow))
  assert.equal(accepts(l.save()),true)
})
test('partial reversals cannot exceed actual settlement',()=>{
  const {l,move}=fixture()
  const {receipt}=l.post(move(1,290),allow)
  const refund=(serial,cents)=>l.post({kind:'refund',input:{...base,serial,cents,original:receipt.sequence,
    expected:[cash,bank].map(id=>[id,l.positions.get(id).revision])}},allow)
  refund(2,1);refund(3,289)
  assert.throws(()=>refund(4,1),/excess/)
  assert.equal(l.positions.get(cash).cents,4500)
  assert.equal(accepts(l.save()),true)
})
test('retire only acknowledged background history, preserving player statements and sequence',()=>{
  const {l,open,move}=fixture()
  const a=account('a','cash','a'),b=account('b','cash','b')
  open(a,500);open(b,0)
  for(let i=1;i<=260;i++){
    l.post(move(i,1,a,b),allow)
    l.ack('payments',i)
  }
  const restored=new Ledger(l.save())
  assert.equal(restored.lookup('payments',4),'retired')
  assert.equal(restored.positions.get(a).cents,240)
  assert.equal(restored.sequence,265)
  assert.equal(restored.lookup('payments',5).sequence,10)
  assert.equal(accepts(l.save()),true)
  assert.throws(()=>restored.post(move(4,1,a,b),allow),/retired/)
})

import {connect} from './thing.ts'
import {createInventory,itemId,profiles} from '../inventory-and-ownership/index.ts'
test('physical custody, credential revocation, detached pages and abort',()=>{
  const inv=createInventory(),ctrl=new AbortController(),cleanup=[]
  const purse=itemId('test','wallet'),card=itemId('test','card')
  const physical=account('player','cash',purse)
  const wallet={key:'wallet',owner:'player',def:profiles.wallet,place:{actor:'player',slot:'pocket1'}}
  const credential=revoked=>({key:'card',owner:'player',place:{parent:purse,slot:'insert'},
    def:{...profiles.card,credentials:[{lock:'bank',uses:['pay'],version:1,revoked}]}})
  inv.register('test',1,{units:[wallet,credential(false)]})
  const store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const {service:s}=connect({signal:ctrl.signal,get:k=>k==='save-state'?store:inv,
    checkpoint(){},onCleanup:f=>cleanup.push(f)},{seed:[[bank,100]],authorize:allow,instant:0})
  assert.equal(s.open({...base,id:physical,serial:1,cents:100}).status,'committed')
  const pay=(serial,id,credential)=>s.transfer({...base,serial,legs:[{id,cents:-10,
    revision:s.wallet('player').find(p=>p.id===id).revision,...(credential?{credential}:{})},
    {id:cash,cents:10,revision:s.wallet('player').find(p=>p.id===cash).revision}]})
  assert.equal(pay(2,physical).status,'committed')
  assert.equal(pay(3,bank,card).status,'committed')
  inv.register('test',2,{units:[credential(true)]})
  assert.equal(pay(4,bank,card).status,'unauthorized')
  const q={actor:'player',producer:'test',serial:1,minute:0,expected:{},
    changes:[{id:purse,kind:'move',place:{anchor:'desk',offsite:true}}]}
  q.expected=inv.preview(q).expected
  assert.equal(inv.commit(q).status,'committed')
  assert.equal(pay(4,physical).status,'unauthorized')
  assert.equal(s.balance(physical),90)
  const [first]=s.statement(cash,undefined,1)
  assert.equal(s.statement(cash,first.sequence,1)[0].request.input.serial,2)
  first.entries[0].after=999
  assert.equal(s.receipt('payments',3).entries[0].after,90)
  assert.equal(s.statement(cash,undefined,101),'invalid')
  ctrl.abort()
  cleanup.reverse().forEach(f=>f())
  assert.throws(()=>s.balance(cash),{name:'AbortError'})
})
test('maximum serial, finite ATM legs and explicit fee',()=>{
  const {l,open,leg,move}=fixture()
  const reserve=account('atm','cash','vault'),settlement=account('atm','chequing','bank')
  open(reserve,0);open(settlement,1000)
  const q=move(1,100)
  q.input.legs.push(leg(settlement,-100),leg(reserve,100),leg(cash,-5),leg(settlement,5))
  l.post(q,allow)
  assert.deepEqual([cash,bank,reserve,settlement].map(id=>l.positions.get(id).cents),[4395,100,100,905])
  assert.equal(accepts(l.save()),true)
  const max=Number.MAX_SAFE_INTEGER
  l.marks.set('payments',max-1)
  const last=move(max,1)
  l.post(last,allow)
  assert.ok(l.post(last,()=>false).duplicate)
  assert.throws(()=>l.post(move(max+1,1),allow),/exhausted/)
})
test('reject forged balances, serials, dates, reordered journal and invalid checkpoint',()=>{
  const {l,move}=fixture()
  l.post(move(1,1),allow)
  for(const edit of [
    d=>d.journal.at(-1).entries[1].delta++,
    d=>d.journal.at(-1).request.input.serial++,
    d=>d.journal.at(-1).date='2027-01-01',
    d=>d.journal.reverse(),
    d=>d.through++,
    d=>d.acks.push(999),
    d=>d.journal.at(-1).request.input.legs[0].revision++
  ]){
    const data=l.save()
    edit(data)
    assert.equal(accepts(data),false)
  }
})
