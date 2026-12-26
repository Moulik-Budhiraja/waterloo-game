import test from 'node:test'
import assert from 'node:assert/strict'
import {calendarBook,boundary} from '../src/things/game-clock/calendar.ts'
import {schedule} from '../src/things/game-clock/schedule.ts'

test('ordinary frame intervals avoid resolving days until a possible schedule boundary',()=>{
  const calendar=calendarBook()
  let reads=0
  const book={...calendar,record(...args){reads++;return calendar.record(...args)}}
  const shop=schedule(book,'shop','hours',{weekly:[{id:'door',start:540,end:1020}]})
  const open=boundary('2026-03-09',540)
  for(let i=2000;i>0;i--){
    const t=open-i*17
    assert.deepEqual(shop.between(t-17,t),[])
  }
  assert.equal(reads,0)
  assert.equal(shop.between(open-1,open)[0].kind,'start')
  assert.ok(reads>0)
  assert.deepEqual(shop.between(open,open+15),[])
  for(const [a,b] of [[open,open-1],[open+.25,open+20],[open,open+1.25],[0,5]]){
    assert.throws(()=>shop.between(a,b),RangeError)
  }
})

test('short intervals match a full calendar query across both clock changes, holidays and midnight',()=>{
  const book=calendarBook()
  const entries=[
    {id:'early',start:75,end:151,payload:'early'},
    {id:'late',start:1425,end:1460,payload:'late'},
    {id:'gap',minute:134},{id:'appointment',minute:61}
  ]
  const rules={weekly:entries,holiday:[{id:'closed',minute:954}],
    replace:[{date:'2026-07-02',entries:[{id:'override',minute:247}]}],
    additions:[{date:'2026-07-02',entries:[{id:'extra',minute:999}]}]}
  const t=boundary('2026-03-08',180)
  for(const r of [rules,{...rules,weekly:[...entries,{id:'service',seconds:86490}]}]){
    const q=schedule(book,'site','hours',r)
    // A live predicate forces the full set of civil date reads.
    const oracle=schedule(book,'site','hours',{...r,predicate:()=>true})
    const points=[t-1,t,t+1,Date.parse('2026-11-01T06:01:00Z'),Date.parse('2026-11-01T07:00:00Z')]
    for(const date of ['2026-03-08','2026-07-01','2026-07-02','2026-11-01'])
      for(const m of [0,20,61,75,134,151,180,247,954,999,1425])points.push(boundary(date,m))
    for(const end of points)for(const [a,b] of [[-1,0],[0,1],[-33,50],[-59500,500],[-1,1001]]){
      const actual=q.between(end+a,end+b)
      assert.deepEqual(actual,oracle.between(end+a,end+b))
      assert.ok(Object.isFrozen(actual))
    }
  }
})

test('a scheduled second, an interrupt within the second, and a live predicate keep their full precision',()=>{
  const book=calendarBook(),t=boundary('2026-12-22',0)
  const bus=schedule(book,'bus','departures',{additions:[{date:'2026-12-21',entries:[{id:'last',seconds:86401}]}]})
  assert.deepEqual(bus.between(t+999,t+1001).map(e=>e.instant),[t+1000])
  const stop=schedule(book,'bus','interrupt',{once:[{id:'trip',instant:t+7,kind:'interrupt'}]})
  assert.deepEqual(stop.between(t,t+8).map(e=>e.instant),[t+7])
  const visit=schedule(book,'bus','live',{weekly:[{id:'run',minute:1}],predicate(){throw Error('missing calendar')}})
  assert.throws(()=>visit.between(t,t+1),/missing calendar/)
})
