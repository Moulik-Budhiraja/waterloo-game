import test from 'node:test'
import assert from 'node:assert/strict'
import {Learning,advance,circulate,enrol,lecture} from '../src/learning.ts'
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
for(const mode of ['open','jump','closed','other'])test(`first lecture move refreshes only the open timetable: ${mode}`,()=>{
 let minute=599
 const term=enrol(minute),pages=[]
 const city={life:{seat:{point:{x:1,z:2}}},state:{data:{learning:term},save(){}},
  workDay:()=>0,clock:()=>minute,open:true,panel:{dataset:{}},
  show(title,lines,choices,page){
   this.panel.dataset.page=page
   pages.push({stamp:lines[1],room:lines[2].key,buttons:choices.map(c=>c.field.key)})
  }}
 const learning=new Learning(city,{active:{l:{b:{id:43250630}},at:()=> 'MC 2054'}})
 learning.page()
 assert.ok(city.panel.dataset.page)
 assert.equal(pages[0].room,'learning.study.mc-2054-10-00-to-11-20-sit-down-to-check-in')
 assert.ok(pages[0].buttons.includes('learning.button.wait-until-class'))
 if(mode==='closed')city.open=false
 if(mode==='other')city.panel.dataset.page='phone-home'
 minute=mode==='jump'?625:600
 if(mode==='jump')advance(term,minute)
 learning.tick()
 assert.equal(term.attended,undefined)
 if(mode==='closed'||mode==='other'){
  assert.equal(pages.length,1)
  return
 }
 assert.equal(pages.length,2)
 assert.notEqual(pages[1].stamp,pages[0].stamp)
 assert.equal(pages[1].room,'learning.study.room-change')
 assert.ok(!pages[1].buttons.includes('learning.button.wait-until-class'))
 assert.ok(pages[1].buttons.includes('learning.button.check-in'))
 minute++;learning.tick()
 assert.equal(pages.length,2)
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
