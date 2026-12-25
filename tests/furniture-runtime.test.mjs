import {test} from 'node:test'
import assert from 'node:assert/strict'
import {trial} from '../tools/things/furniture-asset-contract/trials.mjs'

for(const [i,name] of ['competing uses','storage','custody and impact','repair and restart','city isolation'].entries()){
  test('Furniture owners: '+name,async()=>{
    const trace=await trial(i+3)
    assert.equal(trace[0].at,2)
    assert.ok(trace.every((e,i)=>!i||e.at>trace[i-1].at))
  })
}

import {setup} from '../tools/things/furniture-asset-contract/trials.mjs'
const e={profile:'adult',minute:780,clear:true,stance:true,level:true,reach:true,confirmed:true}
test('stale actor, occupied grip, suspension and replay cannot steal or reseat',()=>{
  const s=setup(),{api,id,request}=s
  const wrong=api.reserve(request(),e).token
  assert.equal(api.contact(wrong,{...e,actor:'P',target:'sit'}).reason,'stale')
  assert.deepEqual(s.read().available,['sit'])
  const q=request(),t=api.reserve(q,e).token
  const proof={...e,actor:'R',target:'sit'}
  assert.ok(api.contact(t,proof).ok)
  assert.equal(api.reserve(request('P','lift'),e).reason,'occupied')
  assert.throws(()=>s.handle.release(),/occupied/)
  api.pause(true);api.pause(false)
  assert.deepEqual(s.read().occupants,['sit'])
  assert.ok(api.release(t,'exit').ok)
  assert.equal(api.contact(t,{...proof,actor:'P'}).reason,'conflict')
  assert.ok(api.contact(t,proof).ok)
  assert.deepEqual(s.read().occupants,[])
  assert.equal(api.reserve({...q,actor:'P'},e).reason,'conflict')
  assert.equal(api.read(id,'stranger').view.owner,undefined)
  s.handle.release();s.handle.release()
  assert.equal(api.contact(t,proof).reason,'stale')
  assert.equal(api.read(id,'H').reason,'missing')
})
test('old socket reader and approaches expire on a break before contact',()=>{
  const s=setup(),{api,id,keys,damage,hit}=s
  const t=api.reserve(s.request(),e).token
  const lookup=api.sockets(id)
  assert.equal(lookup('seat').center[1],.45)
  const stop=api.subscribe({id},()=>{throw Error('bad listener')})
  assert.equal(damage.applyBatch([hit(keys.frame,100)]).status,'accepted')
  stop();stop()
  assert.equal(lookup('seat'),undefined)
  assert.equal(api.contact(t,{...e,actor:'R',target:'sit'}).reason,'stale')
  assert.equal(api.reserve(s.request(),e).reason,'broken')
  assert.deepEqual(s.state.exit,[])
  s.controller.abort()
  assert.throws(()=>api.read(id,'R'),{name:'AbortError'})
})
