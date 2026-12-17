import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,circulate,enrol,lecture} from '../src/learning.ts'
import {CityState} from '../src/city-state.ts'
const day=1440

test('relocation, first and last minute, missed sitting and duplicate check-in',()=>{
 const s=enrol(599)
 assert.match(lecture(s,'MC 2065'),/Next/)
 advance(s,600)
 assert.match(lecture(s,'MC 2054'),/Room change/)
 assert.match(lecture(s,'MC 2065'),/Present/)
 assert.match(lecture(s,'MC 2065'),/already/)
 assert.match(lecture(enrol(679),'MC 2065'),/Present/)
 const missed=enrol(680)
 assert.match(lecture(missed,'MC 2065'),/Next/)
 advance(missed,day+600)
 assert.match(lecture(missed,'MC 2065'),/Present/)
})
test('single borrower survives reload, a hold cannot shorten an existing loan',()=>{
 let value
 const store={getItem:()=>value,setItem:(_,v)=>value=v}
 const c=new CityState(store),s=c.data.learning=enrol(660)
 circulate(s)
 advance(s,720)
 c.save()
 const t=new CityState(store).data.learning
 assert.equal(t.owner,'player')
 assert.equal(t.due,day+660)
 assert.equal(t.request,'p0269')
 advance(t,500)
 assert.equal(t.now,720)
 circulate(t)
 assert.equal(t.owner,'p0269')
 assert.equal(t.request,undefined)
 assert.equal(t.due,day+720)
})
test('Isabel first, duplicate request, pickup boundary and expiry across a jump',()=>{
 const s=enrol(600)
 advance(s,720)
 assert.equal(s.owner,'p0269')
 assert.match(circulate(s),/Hold placed/)
 assert.match(circulate(s),/still has/)
 const skipped=structuredClone(s)
 advance(s,day+599)
 assert.equal(s.owner,'p0269')
 advance(s,day+600)
 assert.equal(s.pickup,8*day+600)
 advance(s,s.pickup-1)
 assert.match(circulate(s),/Borrowed/)
 assert.equal(s.pickup,undefined)
 advance(skipped,8*day+600)
 assert.equal(skipped.pickup,undefined)
 assert.equal(skipped.owner,undefined)
 assert.equal(skipped.request,undefined)
})
test('an overdue copy cannot prevent conferral or duplicate the award',()=>{
 const s=enrol(600)
 circulate(s)
 s.applied=day+600
 advance(s,s.applied-1)
 assert.equal(s.award,undefined)
 advance(s,40*day)
 assert.equal(s.award,s.applied)
 assert.equal(s.owner,'player')
 circulate(s)
 advance(s,50*day)
 assert.equal(s.award,s.applied)
 assert.equal(s.owner,undefined)
})
