import test from 'node:test'
import assert from 'node:assert/strict'
import {createBody,normalize} from '../src/things/hud-core-readouts/index.ts'
import {details,figures} from '../src/things/hud-core-readouts/readings.ts'
import {resolver,ref} from '../src/things/localized-text-system/index.ts'
import thing from '../src/things/hud-core-readouts/thing.ts'

function trial(){
  let t=0,stale,active,locale='en-CA'
  const clock={now:()=>t,after(ms,fn){
    assert(!active)
    active={at:t+ms,fn}
    return ()=>{stale=fn;active=undefined}
  }}
  const text=resolver(),body=createBody(clock,s=>details({ref,resolve:r=>text.resolve(r,locale,0),
    format:(profile,n)=>text.forLocale(locale).format(profile,n)},s),()=>{})
  const {service:s}=body
  const hp=(current,injured=false,maximum=100)=>body.damage({current,maximum,low:current>0&&current<=maximum/4,down:!current},injured)
  const attach=()=>s.attach('sprint-and-stamina','runner','stamina')
  hp(100)
  const runner=attach()
  const stamina=(current,maximum=80)=>runner.publish(t,{current,maximum})
  stamina(80)
  function at(ms){
    t=ms
    if(active?.at<=t){
      const {fn}=active
      active=undefined
      fn()
    }
    return s.read()
  }
  return {s,hp,at,stamina,runner,attach,stale:()=>stale(),timer:()=>active?.at,body,french:()=>locale='fr-CA'}
}

test('catalogue dependencies and exact fractions including capacity changes',()=>{
  assert.equal(thing.id,'hud-core-readouts')
  assert.deepEqual(new Set(thing.requires),new Set(['ui-framework','localized-text-system','inventory-and-ownership','economy','damage-model','player-activity-state']))
  for(const [current,maximum] of [[0,100],[1,100],[25,100],[26,100],[100,100],[50,200],[21,80]]){
    const m=normalize({current,maximum})
    assert.equal(m.fraction,current/maximum)
    assert.equal(m.low,current/maximum<=.25)
  }
  for(const [current,maximum] of [[0,0],[-1,100],[101,100],[Infinity,Infinity],[1,NaN],[NaN,100]])
    assert.equal(normalize({current,maximum}),undefined)
  const {s,hp,at,stamina}=trial()
  at(1);hp(50);stamina(100,200)
  at(2);hp(100,false,200);stamina(50,100)
  assert.deepEqual(s.read().deadlines,{health:3201,stamina:3201})
  assert.equal(s.read().health.maximum,200)
  assert.equal(s.read().stamina.current,50)
})
test('independent holds, exact expiry, late wake, full refill and low recovery',()=>{
  const {at,s,hp,stamina,timer}=trial()
  at(40);hp(75)
  at(80);stamina(20)
  const snapshot=s.read()
  at(100);hp(75);stamina(20)
  assert.equal(s.read(),snapshot)
  assert.equal(at(3239).deadlines.health,3240)
  assert.deepEqual(at(3240).deadlines,{})
  assert(s.read().stamina.low)
  at(3300);stamina(21)
  assert.equal(timer(),6500)
  at(3340);stamina(80)
  assert.equal(timer(),undefined)
  hp(100);at(3380);stamina(40)
  assert.equal(timer(),6540)
  assert.deepEqual(at(8000).deadlines,{})
  assert.equal(timer(),undefined)
})
test('condition order, injury independence, withdrawal and invalid-to-good baseline',()=>{
  const {s,hp,at,stamina,french}=trial()
  const wet=s.attach('wetness-dirt-and-washing','coat','wet')
  const cold=s.attach('weather-body-responses','air','cold')
  const drunk=s.attach('food-and-drink-effects','effect','drunk')
  for(const h of [wet,cold,drunk])h.publish(0,false)
  hp(25,true);at(40)
  for(const h of [drunk,wet,cold])h.publish(1,true)
  at(80);hp(25,true)
  assert.equal(s.read().deadlines.conditions,3240)
  assert.deepEqual(s.read().conditions,['injured','cold','wet','drunk'])
  at(120);wet.publish(2,false)
  assert.equal(at(3319).deadlines.conditions,3320)
  assert.deepEqual(at(3320).deadlines,{})
  hp(0,true);french()
  assert.equal(s.review()[0],'Santé 0 %, à zéro')
  at(3400);hp(26,true)
  assert.equal(s.review()[0],'Santé 26 %')
  assert.equal(s.read().deadlines.conditions,6600)
  hp(100,true)
  assert.equal(s.read().conditions[0],'injured')
  hp(0,true,0);stamina(0,0)
  assert(!s.read().health&&!s.read().stamina)
  at(3500);hp(65,true);stamina(40)
  assert(!s.read().deadlines.health&&!s.read().deadlines.stamina)
  at(3600);stamina(41)
  assert.equal(s.read().deadlines.conditions,6800)
  wet.remove();cold.clear(3);drunk.remove();hp(100,false)
  assert.deepEqual(s.read().conditions,[])
  assert.equal(s.read().deadlines.conditions,undefined)
})
test('stale publishers, malformed publications and retired timer callbacks are inert',()=>{
  const {at,s,runner,attach,timer,stale,body}=trial()
  assert.throws(attach)
  assert.throws(()=>s.attach('fake','id','wet'))
  assert.throws(()=>s.attach('weather-body-responses',' ','cold'))
  const valid={current:40,maximum:80}
  for(const r of [-1,0,NaN,1.2,Number.MAX_SAFE_INTEGER+1])assert(!runner.publish(r,valid))
  assert(!runner.publish(1,{}))
  assert(runner.publish(1,valid))
  assert.equal(timer(),3200)
  runner.remove();runner.remove()
  assert(!runner.publish(2,valid))
  const next=attach()
  assert(next.publish(0,valid))
  assert(!timer())
  assert(next.clear(1))
  assert(!next.publish(1,valid))
  next.publish(2,valid)
  at(10);next.publish(Number.MAX_SAFE_INTEGER,{...valid,current:42})
  stale()
  assert.equal(timer(),3210)
  body.stop();body.stop();stale()
  assert(!timer()&&!s.read().health&&!next.clear(3))
})
test('stacked suppression discards transients and consumes current provider values',()=>{
  const {s,hp,body,stamina,at,timer}=trial()
  hp(50,true)
  const first=s.suppress('photo','camera'),second=s.suppress('photo','camera')
  assert(!timer())
  body.block(true);first();first()
  at(1);stamina(0);hp(1)
  second()
  assert(s.read().suppressed)
  body.block(false)
  assert(!s.read().suppressed&&s.read().stamina.low&&s.read().health.low)
  assert.deepEqual(s.read().deadlines,{})
  hp(30)
  assert.equal(timer(),3201)
})
test('immutable snapshots, nested observers and failure isolation',()=>{
  const {s,hp}=trial(),calls=[]
  s.subscribe(()=>{throw Error('rejected observer')})
  const off=s.subscribe(({current})=>{calls.push(current.health.current);if(current.health.current===25)hp(26)})
  s.subscribe(({current})=>calls.push(current.health.current))
  hp(25)
  assert.deepEqual(calls,[25,25,26,26])
  assert.throws(()=>{s.read().health.current=100})
  assert.throws(()=>{s.read().conditions.push('wet')})
  off();off();hp(26)
  assert.equal(calls.length,4)
})

import {account,bank,capital,cash,Ledger,limit} from '../src/things/economy/ledger.ts'
import {held,observeWallet} from '../src/things/hud-core-readouts/sources.ts'

function walletTrial(amount=4500){
  const t=trial(),book=new Ledger(),base={actor:'player',place:'plaza',instant:0,reason:'deposit',producer:'probe-readouts'}
  const history=[]
  let serial=0,listener
  function post(request){
    const {receipt}=book.post(request,()=>true)
    history.unshift(receipt)
    return receipt
  }
  for(const [id,cents] of [[capital,0],[cash,amount],[bank,0],[account('player','till','other'),0]])
    post({kind:'open',input:{...base,producer:'opening',serial:++serial,id,cents}})
  const ledger={
    watch(who,fn){
      assert.equal(who,'player')
      listener=fn
      return ()=>{listener=undefined}
    },
    wallet:()=>[...book.positions.values()],
    balance:id=>book.positions.get(id)?.cents??'missing',
    statement:id=>history.filter(r=>r.entries.some(e=>e.id===id)).slice(0,1)
  }
  const binding=observeWallet(ledger,t.body)
  function move(serial,n,from=cash,to=bank){
    const legs=[from,to].map(id=>({id,cents:id===from?-n:n,revision:book.positions.get(id).revision}))
    return post({kind:'transfer',input:{...base,serial,legs}})
  }
  return {...t,binding,book,move,emit:receipt=>listener?.({receipt}),old:listener}
}

test('opening, duplicate, batch ahead of callbacks, exact cents and independent deadlines',async()=>{
  const {move,emit,s,at,timer}=walletTrial()
  assert.deepEqual(s.read().balances,{cash:{cents:4500},bank:{cents:0}})
  assert.equal(timer(),undefined)
  const deposit=move(1,125),sale=move(2,300,cash,account('player','till','other'))
  emit(deposit)
  assert.equal(s.read().balances.cash.cents,4375)
  assert.deepEqual(s.read().deadlines,{cash:1200,bank:1200,balances:3200})
  at(400);emit(sale)
  const paid=s.read()
  emit(deposit);emit(sale);emit()
  await Promise.resolve()
  assert.equal(s.read(),paid)
  assert.equal(paid.balances.cash.delta,-300)
  assert.equal(paid.balances.bank.delta,125)
  assert.equal(paid.balances.cash.cents,4075)
  assert.deepEqual(at(1200).deadlines,{balances:3600,cash:1600})
  assert.deepEqual(at(1600).deadlines,{balances:3600})
  assert.deepEqual(at(3600).deadlines,{})
  assert.equal(timer(),undefined)
})
test('one cent and full limit, reverse transfer, suppression and stale events after removal',async()=>{
  for(const n of [1,limit]){
    const {move,emit,s,binding,old,at}=walletTrial(n)
    const first=move(1,n)
    emit(first)
    assert.equal(s.read().balances.cash.cents,0)
    assert.equal(s.read().balances.bank.delta,n)
    assert(Object.isFrozen(s.read().balances.bank))
    const release=s.suppress('photo','test')
    emit(move(2,n,bank,cash))
    await Promise.resolve()
    release()
    assert.equal(s.read().balances.cash.cents,n)
    assert.deepEqual(at(200).deadlines,{})
    binding.stop()
    const before=s.read()
    old({receipt:move(3,n)})
    assert.equal(s.read(),before)
  }
})
test('contradiction and missing legs resample affected accounts without inventing a tick',async()=>{
  const {move,emit,s,book,binding}=walletTrial()
  const bad=structuredClone(move(1,125))
  bad.entries[0].before++
  bad.entries.length=1
  emit(bad)
  await Promise.resolve()
  assert.deepEqual(s.read().balances,{cash:{cents:4375},bank:{cents:125}})
  assert.deepEqual(s.read().deadlines,{})
  emit(move(2,1))
  assert.equal(s.read().balances.bank.delta,1)
  book.positions.delete(bank)
  binding.reconcile()
  assert(!s.read().balances.bank)
  assert(!s.read().deadlines.bank)
  assert.equal(s.read().deadlines.cash,1200)
})
test('load overrides a valid selection, unknown identity stays private, replacing a twin wakes the hand',()=>{
  const {body,s,at}=trial()
  let id='a',grip=1
  const inv={selection:()=>id,get:()=>({id,holder:'player',grip}),view:(_,k)=>k===id?{id,kind:'coffee'}:undefined}
  const show=(hands,initial)=>body.hand(held({ref},inv,hands),initial)
  show(undefined,true)
  assert.equal(s.read().hand.mark,'cup')
  assert(!s.read().deadlines.hand)
  id='b';show()
  assert.equal(s.read().deadlines.hand,3200)
  at(40);show({hands:0,owner:'bag',kind:'satchel',id:'a'})
  assert.equal(s.read().deadlines.hand,3200)
  show({hands:1,owner:'bag',kind:'satchel',id:'a'})
  assert.equal(s.read().hand.mark,'satchel')
  show({hands:2,owner:'actor',kind:'person',id:'Private name'})
  assert.equal(s.read().hand.name.key,'hud-core-readouts.hand.person')
  assert(!JSON.stringify(s.read().hand.name).includes('Private'))
  grip=0;show()
  assert.equal(s.read().hand.mark,'fists')
  show({hands:1,owner:'unknown',kind:'prop',id:'<script>'})
  assert.equal(s.read().hand.mark,'parcel')
})
test('compact ticks and overflow retain the signed, exact French amounts in review',()=>{
  const {s,move,emit,at,french}=walletTrial(limit)
  emit(move(1,limit))
  const snapshot=s.read()
  french()
  const service=resolver()
  const text={ref,read:()=>({text:2}),resolve:r=>service.resolve(r,'fr-CA'),format:service.forLocale('fr-CA').format}
  const measured=(_,run)=>run.length*16
  const model=figures(text,s.read(),true,measured)
  assert.deepEqual(model.rows.map(r=>[r.total,r.tick]),[['','-›'],['','+›']])
  assert.deepEqual(s.review(),['Santé 100 %','Endurance 100 %','Espèces 0,00 $','Compte-chèques 10 000 000 000,00 $',
    'Dernière variation · Espèces -10 000 000 000,00 $','Dernière variation · Compte-chèques +10 000 000 000,00 $'])
  assert.equal(snapshot,s.read())
  assert.equal(figures(text,at(1200),true,measured).rows[0].total,'0,00 $')
  assert.equal(s.review().length,6)
})
