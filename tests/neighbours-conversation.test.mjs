import test from 'node:test'
import assert from 'node:assert/strict'
import {action,carry,clock,path,start} from '../src/household.ts'
import {noraGreeting} from '../src/neighbours.ts'

test('Nora’s next-day thanks keeps both conversation guards current exactly once',()=>{
  const thursday={year:2026,month:12,day:17,dayOfWeek:4,minute:1022}
  const s=start(thursday)
  clock(s,thursday)
  assert.ok(action(s,'accept',s.revision))
  assert.ok(action(s,'pickup',s.revision))
  for(const point of path.slice(1))carry(s,point,true)
  assert.ok(action(s,'drop',s.revision))
  clock(s,{...thursday,day:18,dayOfWeek:5,minute:600})

  let nearby=true,closed=0,notified=0
  const city={close(){closed++},notify(){notified++}}
  const greet=revision=>noraGreeting(s,revision,()=>nearby,city)
  const before=s.revision
  const stale=greet(before-1)
  assert.equal(stale.thanks,false)
  assert.equal(stale.eligible(),false)
  assert.equal(s.receipt.seen,false)

  const first=greet(before)
  assert.equal(first.thanks,true)
  assert.equal(s.phase,'thanked')
  assert.equal(s.receipt.seen,true)
  assert.equal(s.revision,before+1)
  assert.equal(first.valid(),true,'Trade numbers')
  assert.equal(first.eligible(),true,'Ask about going out')
  assert.deepEqual([closed,notified],[0,0])

  nearby=false
  assert.equal(first.eligible(),false)
  assert.equal(first.valid(),false)
  assert.deepEqual([closed,notified],[1,1])
  nearby=true
  const again=greet(s.revision)
  assert.equal(again.thanks,false)
  assert.equal(s.revision,before+1)
  assert.equal(again.valid(),true)
  assert.equal(again.eligible(),true)
  s.revision++
  assert.equal(again.eligible(),false)
  assert.equal(again.valid(),false)
  assert.deepEqual([closed,notified],[2,2])
})
