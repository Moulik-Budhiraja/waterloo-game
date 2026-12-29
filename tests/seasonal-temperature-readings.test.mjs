import assert from 'node:assert/strict'
import test from 'node:test'
import {annual} from '../src/things/seasonal-phenology/calendar.ts'
import {anchors,install} from '../src/things/temperature-and-comfort/index.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {outlook,waterlooSun} from '../src/weather.ts'

test('repeated station days retain their draw, independent frozen records and validation',()=>{
  for(const date of ['2000-02-29','2026-03-01','2026-09-14','9999-12-31']){
    for(const draw of [null,0,-0,.5,.8,null]){
      const a=anchors(date,draw),b=anchors(date,draw)
      assert.deepEqual(b,a)
      assert.notEqual(a,b)
      assert.ok(Object.isFrozen(b))
      for(const k of ['low','high']){
        assert.ok(Object.isFrozen(b[k]))
        assert.notEqual(b[k],a[k])
        assert.equal(b[k].date,date)
        if(draw!==null)assert.ok(Object.is(b[k].draw,draw))
      }
      assert.throws(()=>anchors(date,1),RangeError)
      assert.throws(()=>anchors(date,NaN),RangeError)
    }
  }
  assert.throws(()=>anchors('2026-02-29'),RangeError)
})

test('seasonal updates still visit every station day and observe new temperatures at a held instant',()=>{
  const instant=Date.parse('2026-09-14T16:00:00Z')
  const env=createEnvironment(createClock(instant),()=>outlook(waterlooSun(instant),null,'Clear'))
  const comfort=install(env),events=[]
  env.subscribe('seasons',()=>{
    const dates=[]
    const value=annual(2026,date=>{dates.push(date);return comfort.service.anchors(date)})
    events.push({value,dates})
  })
  const expected=[3,9].flatMap(month=>Array.from({length:14},(_,i)=>
    new Date(Date.UTC(2026,month-1,i+1)).toISOString().slice(0,10)))
  for(const [draw,departure] of [[0,-2],[.5,0],[.75,2],[.5,0]]){
    comfort.setDraw(draw)
    const {value,dates}=events.at(-1)
    assert.deepEqual(dates,expected)
    assert.equal(value.march.mean,departure)
    assert.equal(value.september.mean,departure)
  }
  assert.equal(events.length,4)
  const fault=annual(2026,date=>date==='2026-03-02'?null:anchors(date,.75))
  assert.equal(fault.march.source,'inferred')
  assert.equal(fault.september.mean,2)
  comfort.stop()
  env.stop()
})
