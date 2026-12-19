import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {accepts,createCalendar,programme} from '../../../src/things/events-calendar/index.ts'
import {cruising,canada,market,hours} from '../../../src/things/events-calendar/catalogue.ts'

const epoch=1782498540000
function setup(options={}){
  const c=createClock(epoch,options)
  let writes=0
  const s=createCalendar(c,undefined,()=>writes++)
  const r=s.next(cruising,epoch)
  return {c,s,r,writes:()=>writes,skip:t=>c.skip({id:String(t),owner:'test',reason:'walk',untilMs:t})}
}
test('skips, steps, interruption, rollback, once-only delivery and teardown',()=>{
  const {c,s,r,writes,skip}=setup()
  const observed=[]
  const off=s.subscribe({site:'king'},e=>e.type==='phase'&&observed.push(e.after))
  assert.equal(c.preview({id:'p',owner:'test',reason:'preview',untilMs:r.release}).status,'complete')
  assert.deepEqual(s.history(r.id),[])
  assert.equal(writes(),0)
  assert.equal(skip(r.release).status,'complete')
  skip(r.release)
  assert.deepEqual(observed,['setting up','open','clearing','released'])
  assert.equal(writes(),1)
  off();off()
  const split=setup()
  for(const t of [r.setup,r.open,r.close,r.release])split.c.step((t-split.c.now().instant)/1000)
  assert.deepEqual(split.s.save(),s.save())
  const interrupted=setup()
  interrupted.c.registerSchedule('safety','stop',{once:[{instant:r.open-1,id:'a',reason:'stop'}]})
  assert.equal(interrupted.skip(r.release).status,'interrupted')
  assert.equal(interrupted.s.history(r.id).filter(e=>e.type==='phase'||e.type==='revised').length,1)
  const broken=setup({fault(phase,who){if(phase==='commit'&&who==='z')throw Error('rollback')}})
  broken.c.participate('z',{snapshot:()=>({}),advance(){},nextBoundary:()=>null,reduce(){},validate(){},commit(){},restore(){}})
  assert.equal(broken.skip(r.release).status,'failed')
  assert.equal(broken.writes(),0)
  assert.deepEqual(broken.s.history(r.id),[])
  s.stop();s.stop()
  assert.throws(()=>c.active(programme))
})
test('atomic move, cancellation and explicit reinstatement persist with stable identity',()=>{
  const {s,c,r,skip}=setup()
  const move={id:r.id,expected:1,action:'move',date:'2026-06-27',start:1380,end:1500,source:r.source,reason:'postponed'}
  assert.throws(()=>s.register('host',1,[move,{...move,id:'bad'}]))
  assert.equal(s.get(r.id),r)
  assert(s.register('host',1,[move]))
  assert(!s.register('host',1,[move]))
  assert.throws(()=>s.register('host',1,[{...move,start:1379}]))
  const moved=s.get(r.id)
  assert.equal(moved.close-moved.open,7200000)
  assert.equal(c.active(programme,r.open).length,0)
  assert.equal(c.active(programme,moved.open).length,1)
  const report={revision:2,change:{...move,expected:2,action:'cancel'}}
  assert(s.report('host','cancel',report))
  assert(!s.report('host','cancel',report))
  assert.equal(s.atSite('king',moved.open).length,0)
  assert.throws(()=>s.register('host',3,[{...move,expected:3}]))
  s.register('host',3,[{...move,expected:3,action:'reinstate'}])
  assert.equal(skip(moved.release).status,'complete')
  const bytes=JSON.parse(JSON.stringify(s.save()))
  assert(accepts(bytes))
  const restored=createCalendar(createClock(0,{saved:c.save()}),bytes)
  assert.deepEqual(restored.get(r.id),s.get(r.id))
  assert.deepEqual(restored.history(r.id),s.history(r.id))
  assert.equal(restored.history(r.id).filter(e=>e.type==='phase'||e.type==='revised').length,7)
  for(const corrupt of [x=>x.cursor=NaN,x=>x.history[0].after='?',x=>x.batches[1].receipt=x.batches[0].receipt,
    x=>x.history[1].sequence=1,x=>x.batches[1].rows[0].expected=0,x=>x.seed=-1]){
    const copy=structuredClone(bytes);corrupt(copy);assert(!accepts(copy))
  }
})
test('Toronto recurrence, holiday exception, cues, queries and projected deadlines',()=>{
  const {c,s,r,skip}=setup()
  const july=c.boundary('2026-07-01',1320)
  assert.deepEqual(s.list(july,july+1,{series:canada}).map(r=>r.site),['city-hall'])
  assert.equal(s.list(july,july).length,0)
  assert.throws(()=>s.list(july,july-1),RangeError)
  assert.equal(s.equipment(r.id).filter(e=>e.permit).length,100)
  assert.equal(s.next(cruising,r.open).date,'2027-06-25')
  assert.equal(s.get('unknown'),null)
  assert(Object.isFrozen(s.get(r.id).inventory))
  const year=s.list(c.boundary('2026-01-01',0),c.boundary('2027-01-01',0),{series:market})
  assert.equal(year.length,52)
  assert.equal(year.reduce((n,r)=>n+r.close-r.open,0),365*3600000)
  assert.equal(year.at(-1).date,'2026-12-23')
  assert.equal(s.next(market,year.at(-1).open).date,'2027-01-02')
  const projected=s.next(cruising,r.open)
  assert.equal(skip(projected.release).status,'complete')
  assert.equal(s.history(projected.id).filter(e=>e.type==='phase').length,4)
  assert.equal(s.save().history.filter(e=>e.cue==='drones').length,1)
  assert.equal(hours('2026-11-01',90,150,60,30).open,c.resolve('2026-11-01',90)[0])
  assert.throws(()=>hours('2026-03-08',125,145,60,30))
})
