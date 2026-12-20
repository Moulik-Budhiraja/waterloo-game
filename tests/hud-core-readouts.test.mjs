import test from 'node:test'
import assert from 'node:assert/strict'
import {createBody,normalize} from '../src/things/hud-core-readouts/index.ts'
import {details} from '../src/things/hud-core-readouts/strip.ts'
import {resolver,ref} from '../src/things/localized-text-system/index.ts'
import thing from '../src/things/hud-core-readouts/thing.ts'

function trial(){
  let t=0,stale,active,locale='en-CA'
  const clock={now:()=>t,after(ms,fn){
    assert(!active)
    active={at:t+ms,fn}
    return ()=>{stale=fn;active=undefined}
  }}
  const text=resolver(),body=createBody(clock,s=>details({ref,resolve:r=>text.resolve(r,locale,0)},s),()=>{})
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
