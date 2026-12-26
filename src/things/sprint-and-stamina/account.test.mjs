import test from 'node:test'
import assert from 'node:assert/strict'
import {Reserve} from './account.ts'

const step=(tick,drive=1/120,metres=drive*7)=>({generation:1,tick,duration:1/120,drive,metres})
test('five seconds from full, three breaths then continuous hold resumes',()=>{
  const r=new Reserve(1),events=[]
  r.subscribe(e=>{if(e.kind==='empty'||e.kind==='recovered')events.push(e.kind)})
  for(let i=1;i<=600;i++)assert(r.commit(step(i)))
  assert.equal(r.read().current,0)
  for(let i=1;i<=360;i++){
    r.commit(step(600+i))
    assert.equal(r.read().gate,i<360)
    if(i%120===42)assert(Math.abs(r.read().breath-1)<1e-8)
    if(i<=300)assert.equal(r.read().current,0)
  }
  assert.deepEqual(events,['empty','recovered'])
  assert.equal(r.read().current,15)
  for(let i=961;i<=984;i++)r.commit(step(i))
  assert(Math.abs(r.read().current-11)<1e-9)
})
test('partial contact, stall, refill boundary and interrupted refill',()=>{
  const r=new Reserve(2)
  r.commit(step(0,.004))
  for(let i=1;i<=300;i++)r.commit(step(i,1/120,0))
  assert.equal(r.read().current,100)
  r.reset(14)
  r.commit(step(1))
  assert(!r.read().gate)
  for(let i=2;i<=301;i++)r.commit(step(i,0))
  assert(Math.abs(r.read().current-(14-1/6))<1e-9)
  r.commit(step(302,0));r.commit(step(303))
  assert(Math.abs(r.read().current-(14+.25-2/6))<1e-9)
})
test('stale, malformed and duplicate callbacks are inert, observer faults isolated',()=>{
  const r=new Reserve(3)
  r.subscribe(()=>{throw Error()})
  const events=[]
  const off=r.subscribe(e=>{assert(Object.isFrozen(e.snapshot));events.push(e.kind)})
  r.commit(step(1))
  const before=r.read()
  for(const a of [step(1),step(0),step(2,NaN),step(2,-1),step(2,.1),{...step(2),generation:0}])assert(!r.commit(a))
  assert.deepEqual(before,r.read());assert.deepEqual(events,['effort','changed'])
  off();off();r.stop();assert(!r.commit(step(2)));assert.equal(r.observers,0)
})

const token=sequence=>({player:'player',session:1,generation:1,sequence})
const record=(mode,sequence=0)=>({...token(sequence),mode,start:0,end:1,drive:1,metres:1})
test('one motion, one load, one swing even with repeated receipts',()=>{
  const r=new Reserve(1,()=>1),bind=r.channels.bind.bind(r.channels)
  const water=bind('surface-swimming','water'),load=bind('carry-heavy-objects','load')
  const punch=bind('melee-punching','combat')
  assert(water.sample(record('normal')))
  assert(!water.sample(record('fast',1)))
  assert(load.sample({...record('heavy'),total:40,carriers:2}))
  assert.deepEqual(punch.spend('punch',token(1)),{amount:6})
  assert(bind('melee-punching','combat').spend('punch',token(1)).reason)
  for(let i=0;i<120;i++)assert(r.commit(step(i)))
  assert(Math.abs(r.read().current-84)<1e-9)
  assert(!r.read().sprinting)
  bind('diving-and-breath','water')
  assert(!water.sample({...record('fast',2),start:1,end:2}))
  assert.throws(()=>bind('melee-punching','load'))
})
test('powered segments prepay exactly once and protect recovery',()=>{
  const r=new Reserve(1,()=>1)
  for(const n of [14.999,15,100]){
    r.reset(n)
    const h=r.channels.bind('wall-scramble','powered')
    assert.equal(h.quote('wall-kick').eligible,n>=15)
    const v=h.spend('wall-kick',token(0))
    if(n<15){assert(v.reason);assert.equal(r.read().current,n);continue}
    assert.equal(v.amount,15)
    assert(h.sample({...record('wall-kick',1),action:0}))
    for(let i=0;i<120;i++)r.commit(step(i))
    assert.equal(r.read().current,n-15)
    assert.equal(r.read().gate,n===15)
  }
})
test('rejected owners, invalid quantities, release, generation and zero share',()=>{
  let gen=1
  const r=new Reserve(1,()=>gen)
  const h=r.channels.bind('carry-heavy-objects','load')
  for(const bad of [{carriers:0},{total:NaN},{share:-1},{generation:2},{session:3},{end:0},{drive:2},{metres:-1}])
    assert(!h.sample({...record('heavy'),...bad}))
  assert(h.sample({...record('heavy'),share:0}))
  r.commit(step(1,0));assert.equal(r.read().current,100)
  gen++
  assert(!h.sample({...record('heavy',1),start:1,end:2}))
  h.release();h.release()
  assert(!h.sample({...record('heavy',2),generation:2,start:1,end:2}))
})
test('ordinary attacks spend the remainder, tired attacks cannot postpone recovery',()=>{
  const r=new Reserve(1,()=>1)
  for(const [owner,channel,kind,price] of [['kicks','kick','kick',10],['break-free','escape','escape',4],
    ['block-and-dodge','defence','block',4],['block-and-dodge','defence','dodge',4]]){
    r.reset(2)
    const h=r.channels.bind(owner,channel)
    assert.equal(h.quote(kind).price,price)
    assert.deepEqual(h.spend(kind,token(1)),{amount:2})
    for(let i=0;i<360;i++){
      assert.deepEqual(h.spend(kind,token(i+2)),{amount:0})
      r.commit(step(i))
    }
    assert.equal(r.read().current,15)
    assert(!r.read().gate)
  }
})
test('owner replacement discards pending loads and signed portions cannot replay',()=>{
  const r=new Reserve(1,()=>1)
  r.reset(5)
  const food=r.channels.bind('food-and-drink-effects','food')
  assert(food.adjust('portion',-10,token(1)))
  assert.equal(r.read().current,0)
  assert(food.adjust('portion',100,token(1)).reason)
  food.adjust('dip',100,token(2))
  assert.equal(r.read().current,100)
  const old=r.channels.bind('carry-heavy-objects','load')
  old.sample(record('heavy'))
  const load=r.channels.bind('carry-heavy-objects','load')
  old.release()
  r.commit(step(0,0))
  assert.equal(r.read().current,100)
  assert(load.sample({...record('heavy'),start:1/120,end:1+1/120}))
  for(let i=1;i<=120;i++)r.commit(step(i,0))
  assert(Math.abs(r.read().current-96)<1e-9)
})
test('subsolve handoffs retain both sides and overlapping motion pays only the climb',()=>{
  const r=new Reserve(1,()=>1)
  const h=r.channels.bind('surface-swimming','water'),m=r.channels.bind('ladder-climbing','climb')
  assert(h.sample({...record('normal'),end:.003,drive:.003}))
  assert(h.sample({...record('fast',1),start:.003,drive:.1}))
  assert(m.sample({...record('climb'),start:.004,end:.006,drive:.002}))
  r.commit(step(1))
  assert(Math.abs(r.read().current-(100-.003*4-.002*12-(1/120-.005)*10))<1e-9)
})
