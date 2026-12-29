import assert from 'node:assert/strict'
import test from 'node:test'
import {boundary,calendarBook,day,iso,key,max,min,resolve} from '../src/things/game-clock/calendar.ts'
import {schedule} from '../src/things/game-clock/schedule.ts'
import {createClock} from '../src/things/game-clock/index.ts'

test('shared opening hours reuse one service day and return fresh frozen windows',()=>{
  const calendar=calendarBook(),t=boundary('2026-09-15',600)
  let reads=0
  const book={...calendar,record(...args){reads++;return calendar.record(...args)}}
  const q=schedule(book,'shop','hours',{weekly:[{id:'a',start:600,end:660},{id:'b',start:660,end:720}],
    holiday:[]},{cacheHours:true})
  const a=q.active(t),cold=reads
  assert.ok(cold>0)
  assert.equal(a[0].end,t+7200000)
  for(const delta of [1,33000,3600000,7199999]){
    const b=q.active(t+delta)
    assert.deepEqual(b,a)
    assert.notEqual(b,a)
    assert.notEqual(b[0],a[0])
    assert.ok(Object.isFrozen(b)&&Object.isFrozen(b[0]))
  }
  assert.deepEqual(q.active(t-1),[])
  assert.deepEqual(q.active(t+7200000),[])
  assert.deepEqual(q.between(t-1,t+7200000).map(e=>e.kind),['start','end'])
  assert.equal(reads,cold)
  for(const bad of [min-1,max+1,NaN,t+.5,String(t)])assert.throws(()=>q.active(bad),RangeError)
  q.active(t+day)
  assert.ok(reads>cold)
})

test('daily hours match a fresh query on both sides of midnight, gaps and folds',()=>{
  const clock=createClock(min)
  const rules={weekly:[{id:'night',start:1420,end:1480},{id:'open',start:75,end:190}],
    holiday:[{id:'special',start:600,end:800}],
    replace:[{date:'2026-07-02',entries:[{id:'shop',start:80,end:240}]}],
    additions:[{date:'2026-07-02',entries:[{id:'bar',start:230,end:300}]}],
    removals:[{date:'2026-07-03',ids:['night']}]}
  clock.registerSchedule('shop','door',rules)
  const q='shop/door',oracle=schedule(calendarBook(),'shop','door',rules)
  const points=[min,max]
  for(const date of ['2026-03-08','2026-11-01','2026-07-01','2026-07-02','2026-07-03']){
    for(const minute of [0,40,75,145,180,190,240,300,600,800,1420,1439]){
      const times=resolve(date,minute)
      for(const t of times.length?times:[boundary(date,minute)])points.push(t-1,t,t+1)
    }
  }
  for(const t of points){
    const a=Math.max(min,t-61001),b=Math.min(max,t+70000)
    assert.deepEqual(clock.active(q,t),oracle.active(t))
    assert.deepEqual(clock.between(q,a,b),oracle.between(a,b))
  }
  clock.stop()
})

test('live calendars, callbacks and mutable payloads still affect the next read',()=>{
  const date='2026-09-15',t=boundary(date,600),clock=createClock(t)
  const opening={id:'office',start:540,end:720},q='shop/door'
  const off=clock.registerSchedule('shop','door',{weekly:[opening],holiday:[]})
  assert.equal(clock.active(q).length,1)
  const remove=clock.registerCalendar('closure',[{date,holiday:'Closure'}])
  assert.deepEqual(clock.active(q),[])
  remove()
  assert.equal(clock.active(q).length,1)
  off()
  assert.throws(()=>clock.active(q),RangeError)
  let open=true
  clock.registerSchedule('shop','door',{weekly:[opening],predicate(){if(!open)throw Error('No calendar');return true}})
  assert.equal(clock.active(q).length,1)
  open=false
  assert.throws(()=>clock.active(q),/No calendar/)
  clock.registerSchedule('shop','owner',{weekly:[{...opening,payload:new Date(0)},
    {id:'next',start:720,end:780,payload:new Date(0)}]})
  const a=clock.active('shop/owner')[0]
  assert.equal(a.end,boundary(date,780))
  a.payload.setTime(10)
  assert.equal(clock.active('shop/owner')[0].end,boundary(date,720))
  clock.stop()
})

test('resolving opening times preserves both fold candidates even after date eviction',()=>{
  const date='2026-11-01',fold=resolve(date,90)
  assert.equal(fold.length,2)
  assert.equal(boundary(date,90),fold[0])
  resolve(date,90).splice(0)
  for(let i=1;i<=12;i++)boundary(iso(key(date)+i),90)
  assert.equal(boundary(date,90),fold[0])
  assert.equal(boundary('2026-03-08',125),boundary('2026-03-08',180))
  assert.deepEqual(resolve(date,90,-0,0,-300),[fold[1]])
  for(const invalid of [NaN,-1,1440,90.25,'90'])assert.throws(()=>boundary(date,invalid),RangeError)
})
