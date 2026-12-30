import assert from 'node:assert/strict'
import test from 'node:test'
import {createClock} from '../src/things/game-clock/index.ts'
import {calendarBook,min,max} from '../src/things/game-clock/calendar.ts'

const instant=Date.parse('2026-11-01T05:30:00Z')

test('repeated civil readings retain exact Toronto fields and independent frozen lists',()=>{
  const clock=createClock(instant),calendar=calendarBook()
  for(const time of [min,instant,instant+3600000,Date.parse('2026-03-08T06:59:59.999Z'),
    Date.parse('2026-03-08T07:00:00Z'),Date.parse('2028-02-29T08:01:00Z'),max]){
    for(const id of ['uw','other','uw']){
      const expected=calendar.at(time,id),a=clock.at(time,id),b=clock.at(time,id)
      assert.deepEqual(a,expected)
      assert.deepEqual(b,expected)
      assert.notEqual(a,b)
      assert.ok(Object.isFrozen(a)&&Object.isFrozen(b))
      for(const field of ['holidays','observances','extra']){
        assert.notEqual(a[field],b[field])
        assert.ok(Object.isFrozen(b[field]))
      }
    }
  }
  for(const t of [min-1,max+1,NaN,Infinity,instant+.5,String(instant),undefined]){
    assert.throws(()=>clock.at(t),RangeError)
    assert.deepEqual(clock.at(max),calendar.at(max))
  }
  clock.stop()
})

test('registration, disposal and shutdown replace calendar data at the same instant',()=>{
  const settings={calendarId:'uw'},clock=createClock(instant,settings)
  const before=clock.at(instant)
  const row={date:before.date,calendarId:'uw',holiday:'Local holiday',observance:'Open day',closed:true}
  const off=clock.registerCalendar('local',[row])
  const held=clock.at(instant)
  assert.deepEqual(held.extra,[row])
  assert.deepEqual(held,clock.now())
  assert.ok(held.holidays.includes(row.holiday)&&held.observances.includes(row.observance))
  assert.ok(Object.isFrozen(held.extra[0]))
  assert.equal(held.extra[0],clock.at(instant).extra[0])
  settings.calendarId='other'
  assert.deepEqual(clock.at(instant).extra,[])
  settings.calendarId='uw'
  assert.deepEqual(clock.at(instant),held)
  off();off()
  assert.deepEqual(clock.at(instant),before)
  assert.deepEqual(clock.now(),before)
  assert.deepEqual(held.extra,[row])
  clock.registerCalendar('local',[row])
  assert.deepEqual(clock.at(instant),held)
  clock.stop()
  assert.deepEqual(clock.at(instant),before)
})
