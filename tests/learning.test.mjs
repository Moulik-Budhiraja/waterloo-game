import test from 'node:test'
import assert from 'node:assert/strict'
import {Learning,advance,circulate,enrol,lecture} from '../src/learning.ts'
import {CityState} from '../src/city-state.ts'
import {fixture} from '../src/things/phone-network-and-numbers/fixture.ts'
import {mobile} from '../src/things/phone-network-and-numbers/live.ts'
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
function timetable(term){
 let now=term.now
 const pages=[],waits=[]
 const city={life:{seat:{point:{x:1,z:2}}},state:{data:{learning:term},save(){}},
  workDay:()=>Math.floor(now/day),clock:()=>now%day,open:true,
  panel:{dataset:{},querySelector(){return this.body},contains(n){return n===this.body}},
  drive:{},crowd:{encounters:{}},otherDuty:()=>false,waitUntil:to=>waits.push(to),
  show(title,lines,choices,page){
   this.panel.dataset.page=page;this.panel.body={}
   pages.push({stamp:lines[1],room:lines[2].key,status:lines[3],choices,buttons:choices.map(c=>c.field.key)})
  }}
 const learning=new Learning(city,{active:{l:{b:{id:43250630}},at:()=> 'MC 2054'}})
 learning.page()
 assert.ok(city.panel.dataset.page)
 return {city,pages,waits,tick(time){now=time;learning.tick();return pages.at(-1)}}
}

for(const mode of ['open','jump','closed','other'])test(`first lecture move refreshes only the open timetable: ${mode}`,()=>{
 const term=enrol(599),{city,pages,tick}=timetable(term)
 assert.equal(pages[0].room,'learning.study.mc-2054-10-00-to-11-20-sit-down-to-check-in')
 assert.ok(pages[0].buttons.includes('learning.button.wait-until-class'))
 if(mode==='closed')city.open=false
 if(mode==='other')city.panel.dataset.page='phone-home'
 const minute=mode==='jump'?625:600
 if(mode==='jump')advance(term,minute)
 tick(minute)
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
 tick(minute+1)
 assert.equal(pages.length,2)
})

test('open timetable restores the class wait at 11:20 and follows Isabel’s loan, return and hold expiry',()=>{
 const s=enrol(679),{tick,pages}=timetable(s)
 const wait='learning.button.wait-until-class',noon='learning.button.wait-until-noon',back='learning.button.wait-for-return'
 assert.ok(!pages[0].buttons.includes(wait))
 const ended=tick(680)
 assert.ok(ended.buttons.includes(wait)&&ended.buttons.includes(noon))
 assert.equal(tick(719),ended)
 const borrowed=tick(720)
 assert.equal(borrowed.status.key,'learning.study.isabel-due-time-value')
 assert.ok(!borrowed.buttons.includes(noon))
 circulate(s) // Place a hold at Davis, then reopen the timetable.
 const held=timetable(s)
 assert.ok(held.pages[0].buttons.includes(back))
 const returned=held.tick(s.due)
 assert.equal(returned.status.key,'learning.study.collect-by-time')
 assert.ok(!returned.buttons.includes(back))
 const expiry=s.pickup
 assert.equal(held.tick(expiry-1).status.key,'learning.study.collect-by-time')
 assert.equal(held.tick(expiry).status.key,'learning.study.available-davis-library-stacks')
 assert.equal(held.pages.length,4)
})

test('passive award unlocks referral; overdue and document hold change only at their boundaries',()=>{
 const s={...enrol(600),attended:600,studied:true,passed:true,applied:day+600}
 circulate(s)
 advance(s,s.applied-1)
 const {tick,pages}=timetable(s),open='learning.button.open-referral',lost='learning.button.wait-until-time-documents-held'
 assert.ok(!pages[0].buttons.includes(open))
 const award=tick(s.applied)
 assert.equal(award.room,'learning.study.referral')
 assert.ok(award.buttons.includes(open)&&!award.buttons.includes(lost))
 const overdue=tick(s.due+1)
 assert.ok(overdue.buttons.includes(lost))
 assert.equal(tick(s.due+2),overdue)
 const cutoff=s.due+30*day
 advance(s,cutoff-1)
 assert.ok(tick(cutoff-1).buttons.includes(open))
 const held=tick(cutoff)
 assert.equal(held.room,'learning.study.graduated-return-lost-copy-for-documents')
 assert.ok(!held.buttons.includes(open)&&!held.buttons.includes(lost))
 assert.equal(pages.length,5)
})

test('midnight retargets tomorrow’s wait even when the course status is unchanged',()=>{
 const s={...enrol(600),attended:600}
 advance(s,day-1)
 const {tick,waits,pages}=timetable(s)
 const page=tick(day)
 assert.equal(tick(day+1),page)
 assert.equal(pages.length,2)
 page.choices.find(c=>c.field.key==='learning.button.wait-to-tomorrow-10-00')[1]()
 assert.deepEqual(waits,[2*day+600])
})

for(const mode of ['shutdown','powered','other page','same page replacement'])test(`timetable wait respects handset and original page: ${mode}`,t=>{
 const start=Date.UTC(2026,8,17,14),f=fixture(start),s=f.city.data.learning=enrol(600)
 const pages=[],panel={dataset:{},classList:{contains:()=>false},querySelector:()=>panel.body,contains:n=>n===panel.body}
 const minute=()=>600+Math.floor((f.clock.now().instant-start)/60000)
 const city={state:f.city,life:{},devices:{client:'Phone'},drive:{},crowd:{encounters:{}},otherDuty:()=>false,
  workDay:()=>Math.floor(minute()/day),clock:()=>minute()%day,panel,notify(){},
  show(_,lines,choices,page){this.open=true;panel.dataset.page=page;panel.body={};pages.push({page,choices})},
  close(){this.open=false;ui.screen(false);delete panel.dataset.page;pages.push({page:'closed'})},
  waitUntil(to,reason){
   assert.equal(reason,'course');assert.equal(to,day+600)
   const end=start+(to-600)*60000
   assert.equal(f.advanceTo(end),end)
   if(mode==='other page')this.show('',[],[],'phone-home')
   if(mode==='same page replacement')this.show('',[],[],panel.dataset.page)
   return true
  }}
 const ui=mobile(city,f.phone,f.clock,()=>{})
 t.after(()=>{ui.off();f.phone.stop();f.clock.stop()})
 if(mode!=='shutdown')f.powerSource()
 ui.screen(true)
 const learning=new Learning(city,{})
 learning.page()
 const first=pages[0]
 first.choices.find(c=>c.field.key==='learning.button.wait-to-tomorrow-10-00')[1]()
 assert.equal(s.now,day+600)
 assert.equal(s.asked,true)
 assert.equal(s.owner,undefined) // Isabel has returned the copy by tomorrow at 10:00.
 learning.tick()
 assert.equal(f.phone.status().charge===0,mode==='shutdown')
 assert.equal(city.open,mode!=='shutdown')
 assert.deepEqual(pages.map(p=>p.page),[first.page,mode==='shutdown'?'closed':mode==='other page'?'phone-home':first.page])
 if(mode==='powered'){
  const noon='learning.button.wait-until-noon'
  assert.ok(first.choices.some(c=>c.field.key===noon))
  assert.ok(!pages[1].choices.some(c=>c.field.key===noon))
 }
 if(mode==='same page replacement')assert.deepEqual(pages[1].choices,[])
})

function studyCall(){
 const s=enrol(600),pages=[],notices=[]
 lecture(s,'MC 2065');circulate(s)
 let now=1019
 const seat={point:{x:1,z:2}},panel={dataset:{},querySelector:()=>panel.body,contains:n=>n===panel.body}
 const city={life:{seat},state:{data:{learning:s},save(){}},p:{elapsed:1},workers:[{id:'p0161',shift:null}],
  workDay:()=>Math.floor(now/day),clock:()=>now%day,drive:{},crowd:{encounters:{}},otherDuty:()=>false,panel,
  show(title,lines,choices,page){
   this.open=true;panel.dataset.page=page;panel.body={}
   pages.push({page,choices,note:lines[0]?.key})
  },close(){this.open=false},notify:n=>notices.push(n)}
 const learning=new Learning(city,{active:{l:{b:{id:43250595}},level:0,toRoom:()=>[36.191,18.614]}})
 const choose=key=>pages.at(-1).choices.find(c=>c.field.key===key)[1]()
 function call(){learning.page();choose('learning.button.call-jin')}
 call()
 return {city,s,pages,notices,seat,call,offer:()=>choose('learning.choice.offer-to-study'),
  tick(time=now){now=time;learning.tick()}}
}

for(const mode of ['live','external','next day','before redraw'])test(`Jin call expires once at the original 17:00 cutoff: ${mode}`,()=>{
 const {city,s,pages,notices,tick,offer}=studyCall()
 tick(1019)
 assert.equal(pages.length,2)
 assert.ok(pages[1].choices.some(c=>c.field.key==='learning.choice.offer-to-study'))
 const end=mode==='next day'?day+610:1020
 if(mode!=='live')advance(s,end)
 if(mode==='before redraw')offer()
 tick(end);tick(end+1)
 assert.equal(pages.length,3)
 assert.equal(pages[2].page,pages[0].page)
 assert.equal(pages[2].note,'learning.result.jin-is-away')
 assert.equal(city.open,true)
 assert.equal(s.peer.accepted,false)
 assert.equal(s.peer.interruptions,0)
 assert.equal(city.life.reading,undefined)
 assert.deepEqual(notices,[])
})

for(const mode of ['closed','other','replacement'])test(`Jin cutoff leaves a ${mode} panel alone`,()=>{
 const {city,pages,tick}=studyCall()
 if(mode==='closed')city.close()
 if(mode==='other')city.panel.dataset.page='phone-home'
 if(mode==='replacement')city.panel.body={}
 tick(1020);tick(1021)
 assert.equal(pages.length,2)
 assert.equal(city.open,mode!=='closed')
})

test('leaving the group seat interrupts once and a fresh six-second study can finish without reopening the timetable',()=>{
 const {city,s,pages,seat,tick,call,offer}=studyCall()
 offer();city.life.seat=undefined;tick();tick()
 assert.equal(s.peer.interruptions,1)
 city.life.seat=seat;call();offer()
 city.p.elapsed+=5;tick();assert.ok(!s.studied)
 city.p.elapsed++;tick();assert.equal(s.studied,true)
 tick(1020)
 assert.equal(s.peer.interruptions,1)
 assert.equal(city.open,false)
 assert.equal(pages.length,4)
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
