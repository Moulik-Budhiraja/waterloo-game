import {validate} from '../../../src/things/feature-modules/storage.ts'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {propose,leisure} from '../../../src/things/home-electronics/stock.ts'
import {electronics,accepts} from '../../../src/things/home-electronics/index.ts'
const home={city:'Kitchener',scope:'home',household:'house',owner:'house',lounge:'family',people:[]}
test('preserve omission, reject a partial desktop and match only exact suppliers',async()=>{
  const rows=await propose({...home,operator:'Minota Hagey',room:'Great Hall',
    fit:model=>({support:'desk',reason:model==='mouse'?'occupied':undefined})},[],()=>0)
  assert.equal(rows.filter(r=>r.status==='rejected').length,4)
  assert(!rows.some(r=>r.evidence==='Minota Hagey'))
  const none=await propose(home,[],()=>99)
  assert.deepEqual(await propose(home,none,()=>0),none)
  assert.throws(()=>leisure(-1))
})
test('serialize concurrent publication and reject disputed crosswalks without replacing saved facts',async()=>{
  let writes=0
  const api=electronics(null,null,undefined,()=>writes++)
  const fact={model:'standing',status:'occupied',id:'TV',finish:'white',reason:'authored'}
  const a={...home,facts:{'["house","tv"]':fact}}
  const [first,second]=await Promise.all([api.publish(a),api.publish(a)])
  assert.deepEqual(first,second)
  assert.equal(writes,1)
  assert(Object.isFrozen(first))
  assert.equal(first.find(r=>r.id==='TV').finish,'white')
  await assert.rejects(api.publish({...a,scope:'other'}))
  assert.equal(writes,1)
  const saved=api.save()
  validate(saved)
  assert(accepts(saved))
  assert(!accepts({...saved,rows:[...saved.rows,...saved.rows]}))
  assert(!accepts({...saved,rows:[{...saved.rows[0],wear:'unknown'}]}))
  assert.deepEqual(api.dispositions('Kitchener'),first)
  assert.deepEqual(api.dispositions('Waterloo'),[])
  const {counts}=api.report('Kitchener')
  assert.equal(counts.occupied,1)
  assert.equal(counts.requested+counts.omitted,first.length)
  const pending=api.publish({...home,scope:'other'})
  api.dispose()
  await assert.rejects(pending)
  assert.equal(writes,1)
})

test('display instances keep a separate pane and release on abort or replacement',async t=>{
  const {batch}=await import('../../../src/things/home-electronics/batch.ts')
  const {readFileSync}=await import('node:fs')
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync('public'+path)))
  let channels=0
  const feeds={panel(){channels++;return {paint(){},dispose(){channels--}}}}
  const rows=[1,2].flatMap(channel=>['full','bar','console','controller'].map(model=>({
    model,channel:model==='full'?channel:undefined,at:[channel,1,0],level:2})))
  const signal=new AbortController()
  const live=await batch(rows,feeds,signal.signal,true)
  assert.equal(channels,2)
  assert.equal(live.costs.find(c=>c.model==='full').level,1)
  assert.equal(live.costs.reduce((n,c)=>n+c.count,0),8)
  live.dispose();live.dispose()
  assert.equal(channels,0)
  signal.abort()
  await assert.rejects(batch(rows,feeds,signal.signal))
  assert.equal(channels,0)
})
