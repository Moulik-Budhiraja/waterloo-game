import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../src/things/game-clock/index.ts'
import {accepts,createCalendar} from '../src/things/events-calendar/index.ts'
import {controlled} from '../src/things/events-calendar/fixture.ts'
import {cruising} from '../src/things/events-calendar/catalogue.ts'

// Everyone in town answers each event, so the list of refusals is most of a
// saved calendar. Keeping it for every past event filled browser storage.
test('a finished event keeps its attendance without everyone who stayed home',()=>{
  const epoch=1782498540000,clock=createClock(epoch),{controls}=controlled(epoch,'attendance')
  const calendar=createCalendar(clock,undefined,undefined,12345,controls),row=calendar.next(cruising,epoch)
  const skip=t=>assert.equal(clock.skip({owner:'test',reason:'test',id:String(t),untilMs:t}).status,'complete')
  skip(row.open)
  const during=calendar.save()
  assert.deepEqual(Object.values(during.ledger.jobs[0].declines).flat(),[['p0002',.6,.6]])
  skip(row.release+3600000)
  const after=calendar.save(),[job]=after.ledger.jobs
  assert.notEqual(job.released,null)
  assert.deepEqual(job.declines,{})
  const attendance=calendar.attendance(row.id)
  assert.equal(attendance.declined,1);assert.equal(attendance.complete,1)
  assert(accepts(after))

  // A save from before this change still has the whole list.
  const old=structuredClone(after)
  delete old.ledger.jobs[0].declined
  old.ledger.jobs[0].declines=during.ledger.jobs[0].declines
  assert(accepts(old))
  const back=createCalendar(createClock(clock.now().instant),old,undefined,12345,controls)
  assert.deepEqual(back.save().ledger.jobs[0].declines,{})
  assert.deepEqual(back.attendance(row.id),attendance)
  assert.deepEqual(back.history(row.id),calendar.history(row.id))

  for(const declined of [-1,.5]){
    const damaged=structuredClone(after)
    damaged.ledger.jobs[0].declined=declined
    assert(!accepts(damaged))
  }
  calendar.stop();back.stop()
})
