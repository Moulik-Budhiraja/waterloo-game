import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {CityState} from '../src/city-state.ts'
import {service,shiftPage,syncShift} from '../src/shifts.ts'
import {working} from '../src/household.ts'
import {english} from '../src/things/localized-text-system/screen.ts'
const {people}=JSON.parse(readFileSync('public/assets/population.json'))
function setup(){
 let data
 const store={getItem:()=>data,setItem:(_,value)=>{data=value}}
 const city=new CityState(store)
 const c={people,day:20804,minute:660,here:true,busy:false,customer:9000000018}
 const s=()=>city.data.employment
 function run(...labels){
  for(const label of labels){
   const page=shiftPage(city,c)
   assert.ok(page.choices.has(label),label+' · '+page.text)
   page.choices.get(label)()
   c.minute=s().minute
   city.save()
  }
 }
 run('Call shift lead','Available until 22:00','Send résumé','Ask the cook','Attend lesson','Attend lesson','Attend lesson')
 assert.equal(city.data.cash,99)
 return {city,c,s,run,store}
}
test('paid work requires a present customer, free hands and sign-in after interruption',()=>{
 const {city,c,s,run,store}=setup()
 run('Offer to cover')
 city.order({id:6,x:1,z:2,place:'Quad'})
 run('Accept shift')
 assert.equal(s().phase,'offer')
 delete city.data.work
 run('Accept shift','Sign in','Ask for order')
 c.here=false
 syncShift(city,c)
 assert.equal(s().phase,'booked')
 assert.equal(s().ticket,undefined)
 run('Sign in')
 assert.equal(s().phase,'booked')
 c.here=true
 run('Sign in','Ask for order')
 c.customer=undefined
 run('Ring up order')
 assert.equal(city.data.cash,99)
 c.customer=9000000018
 run('Ask for order','Ring up order','Work until 18:00','Take meal break')
 assert.equal(city.data.cash,171)
 assert.equal(s().minute,1110)
 c.customer=9000000021
 run('Resume shift','Ask for order','Ring up order','Work until 22:00')
 for(let i=0;i<12;i++)city.record('Other activity')
 const saved=new CityState(store)
 assert.equal(saved.data.cash,234)
 assert.equal(saved.data.people[9000000021].pickup.product,'Vegetable biryani')
 assert.equal(saved.data.employment.receipts.length,5)
 assert.ok(!shiftPage(saved,c).choices.has('Work until 22:00'))
})
function paidInterruption(stage){
 const fixture=setup(),{city,c,s,run}=fixture
 s().misses=1
 run('Offer to cover','Accept shift','Sign in','Ask for order','Ring up order','Work until 18:00')
 c.customer=9000000021
 if(stage!=='before break')run('Take meal break')
 if(stage==='ticket'||stage==='served')run('Resume shift','Ask for order')
 if(stage==='served')run('Ring up order')
 c.here=false
 syncShift(city,c)
 c.minute++
 syncShift(city,c)
 assert.equal(s().phase,stage==='meal'?'meal':'booked')
 if(stage!=='meal')assert.equal(s().replyFields[0].key,'shifts.response.attendance-interrupted-check-in-again')
 assert.equal(s().misses,1)
 assert.equal(s().ticket,undefined)
 assert.equal(s().served,stage==='served')
 assert.equal(s().paid,240)
 assert.equal(city.data.cash,171)
 return fixture
}
for(const stage of ['before break','meal','ticket','served'])test(`paid interruption at ${stage} survives reload and pays only remaining work`,()=>{
 const {c,store}=paidInterruption(stage)
 const city=new CityState(store),s=city.data.employment
 const run=label=>{
  const action=shiftPage(city,c).choices.get(label)
  assert.ok(action,label)
  action()
  c.minute=s.minute
  city.save()
 }
 const resume=stage==='meal'?'Resume shift':'Sign in'
 run(resume)
 assert.equal(s.phase,stage==='meal'?'meal':'booked','still away from the till')
 c.here=true;c.busy=true
 run(resume)
 assert.equal(s.phase,stage==='meal'?'meal':'booked','hands still busy')
 c.busy=false;c.minute+=4
 run(resume)
 if(stage==='before break'){
  run('Take meal break')
  run('Resume shift')
 }
 assert.equal(s.minute,1115)
 assert.equal(s.misses,1)
 assert.equal(s.meal,true)
 if(stage==='served'){
  assert.equal(city.data.people[c.customer].trust,1)
  assert.deepEqual([...shiftPage(city,c).choices.keys()],['Work until 22:00'])
 }else{
  assert.deepEqual([...shiftPage(city,c).choices.keys()],['Ask for order'])
  run('Ask for order');run('Ring up order')
 }
 run('Work until 22:00')
 const saved=new CityState(store).data
 assert.equal(saved.people[c.customer].trust,1)
 assert.equal(saved.employment.phase,'finished')
 assert.deepEqual(saved.employment.receipts.slice(3).map(r=>r.minutes),[240,205])
 assert.equal(saved.employment.paid,445)
 assert.equal(saved.employment.reliable,0)
 assert.equal(saved.cash,232.50)
})
for(const [stage,end] of [['before break',1291],['meal',1320],['served',1320],['ticket','tomorrow'],['meal','tomorrow']])
 test(`unfinished paid ${stage} interruption ends at ${end} without another miss or payment`,()=>{
  const {city,c,s,store}=paidInterruption(stage)
  if(end==='tomorrow'){c.day++;c.minute=660}else c.minute=end
  syncShift(city,c)
  assert.equal(s().phase,'finished')
  assert.equal(s().day,c.day)
  assert.equal(s().served,false)
  assert.equal(s().ticket,undefined)
  const saved=new CityState(store).data
  assert.equal(saved.employment.misses,1)
  assert.equal(saved.employment.paid,240)
  assert.equal(saved.employment.receipts.length,4)
  assert.equal(saved.cash,171)
  assert.ok(shiftPage(city,c).choices.has('Check tomorrow’s roster'))
 })
function unpaidRelief(){
 const f=setup(),{city,c,s,run}=f
 s().misses=1
 run('Offer to cover','Accept shift','Sign in','Ask for order','Ring up order')
 assert.equal(city.data.people[c.customer].pickup.day,c.day)
 c.minute=1079
 assert.ok(shiftPage(city,c).choices.has('Work until 18:00'))
 // A live last minute would be paid. This wait for relief is skipped to the end.
 c.minute=1080;c.skipped=true
 run('Take meal break')
 c.skipped=false
 assert.deepEqual([s().phase,s().minute,s().paid,city.data.cash],['meal',1110,0,99])
 return f
}
for(const away of [true,false])test(`unpaid relief while ${away?'away':'busy'} survives reload and permits resuming after a prior miss`,()=>{
 const {city,c,store}=unpaidRelief()
 c.here=!away;c.busy=!away;c.minute=1111
 syncShift(city,c)
 const restored=new CityState(store),s=restored.data.employment
 assert.deepEqual([s.phase,s.minute,s.misses,s.paid,s.receipts.length,restored.data.cash],['meal',1111,1,0,3,99])
 shiftPage(restored,c).choices.get('Resume shift')()
 assert.equal(s.phase,'meal')
 c.here=true;c.busy=false;c.customer=9000000021
 shiftPage(restored,c).choices.get('Resume shift')()
 assert.deepEqual([s.phase,s.meal,s.misses,s.paid],['working',true,1,0])
 assert.deepEqual([...shiftPage(restored,c).choices.keys()],['Ask for order'])
 for(const label of ['Ask for order','Ring up order','Work until 22:00'])shiftPage(restored,c).choices.get(label)()
 assert.equal(s.phase,'finished')
 assert.equal(s.paid,209)
 assert.deepEqual(s.receipts.slice(3).map(r=>r.minutes),[209])
 assert.equal(restored.data.cash,161.70)
})
function resumedWithoutWages(){
 const f=unpaidRelief(),{c,s,run}=f
 c.minute=1111
 run('Resume shift')
 assert.deepEqual([s().phase,s().meal,s().paid,s().late],['working',true,0,false])
 return f
}
test('leaving after unpaid relief allows next-minute sign-in without a second miss or late flag',()=>{
 const {city,c,s,run}=resumedWithoutWages()
 c.here=false
 syncShift(city,c)
 assert.equal(s().phase,'booked')
 assert.equal(s().replyFields[0].key,'shifts.response.attendance-interrupted-check-in-again')
 c.here=true;c.minute=1112
 syncShift(city,c)
 assert.deepEqual([s().phase,s().misses,s().reserve],['booked',1,undefined])
 run('Sign in')
 assert.deepEqual([s().phase,s().late,s().meal,s().misses,s().paid],['working',false,true,1,0])
 c.customer=9000000021
 run('Ask for order','Ring up order','Work until 22:00')
 assert.deepEqual(s().receipts.slice(3).map(r=>r.minutes),[208])
 assert.equal(s().paid,208)
 assert.equal(city.data.cash,161.40)
})
for(const end of ['closing','overnight'])for(const interrupted of [true,false])
 test(`zero-paid resumed shift ends at ${end} without another miss (interrupted=${interrupted})`,()=>{
  const {city,c,s,store}=resumedWithoutWages()
  if(interrupted){c.here=false;syncShift(city,c);assert.equal(s().phase,'booked')}
  if(end==='overnight'){c.day++;c.minute=660}else c.minute=1320
  syncShift(city,c)
  const saved=new CityState(store).data,job=saved.employment
  assert.deepEqual([job.phase,job.day,job.minute,job.misses,job.paid,job.receipts.length,saved.cash],
   ['finished',c.day,c.minute,1,0,3,99])
 })
test('unpaid meal relief ends unfinished the next day without dismissal or wages',()=>{
 const {city,c,store}=unpaidRelief()
 c.here=false;c.day++;c.minute=660
 syncShift(city,c)
 const restored=new CityState(store),s=restored.data.employment
 assert.deepEqual([s.phase,s.day,s.minute,s.misses,s.paid,s.receipts.length,restored.data.cash],['finished',c.day,660,1,0,3,99])
 assert.ok(shiftPage(restored,c).choices.has('Check tomorrow’s roster'))
})
test('an attended 18:01 break runs a full half hour and only the remaining minutes are paid',()=>{
 const {city,c,s,run}=setup()
 run('Offer to cover','Accept shift','Sign in','Ask for order','Ring up order','Work until 18:00')
 c.minute=1081
 const page=shiftPage(city,c)
 assert.deepEqual([...page.choices.keys()],['Take meal break'])
 run('Take meal break')
 assert.equal(s().minute,1111)
 assert.equal(city.data.cash,171)
 c.customer=9000000021
 run('Resume shift','Ask for order','Ring up order','Work until 22:00')
 assert.equal(s().phase,'finished')
 assert.equal(s().paid,449)
 assert.equal(s().reliable,0)
 assert.equal(city.data.cash,233.70)
 assert.deepEqual(s().receipts.slice(3).map(r=>r.minutes),[240,209])
})
for(const served of [false,true])test(`overdue relief retires the first ${served?'sale':'ticket'} before the next customer`,()=>{
 const {city,c,s,run}=setup()
 run('Offer to cover','Accept shift','Sign in','Ask for order')
 if(served)run('Ring up order')
 c.minute=1081
 run('Take meal break','Resume shift')
 assert.equal(s().ticket,undefined)
 assert.equal(s().served,false)
 assert.deepEqual([...shiftPage(city,c).choices.keys()],['Ask for order'])
 assert.equal(city.data.cash,99)
})
test('late relief and closing cannot overrun the shift or issue unworked wages',()=>{
 for(const [minute,actions] of [[1290,[]],[1291,[]],[1320,['Take meal break']],[1320,['Take meal break','Resume shift','Ask for order','Ring up order']]]){
  const {city,c,s,run}=setup()
  run('Offer to cover','Accept shift','Sign in','Ask for order','Ring up order','Work until 18:00',...actions)
  c.minute=minute
  if(minute===1290)run('Take meal break')
  const page=shiftPage(city,c)
  assert.equal(s().minute,minute===1290?1320:minute)
  assert.equal(s().phase,'finished')
  assert.ok(page.choices.has('Check tomorrow’s roster'))
  assert.equal(s().ticket,undefined)
  assert.equal(s().served,false)
  assert.equal(s().reliable,0)
  assert.equal(s().paid,240)
  assert.equal(s().receipts.length,4)
  assert.equal(city.data.cash,171)
 }
})
for(const phase of ['vacancy','offer'])test(`a saved ${phase} from the former grace period expires on same-minute reload`,()=>{
 const {city,c,s,run,store}=setup()
 if(phase==='offer')run('Offer to cover')
 // Earlier versions could save an unaccepted shift through 14:19.
 c.minute=s().minute=859
 s().misses=1
 assert.ok(city.save())
 const restored=new CityState(store),page=shiftPage(restored,c),job=restored.data.employment
 assert.equal(job.phase,'reserve')
 assert.equal(job.misses,1)
 assert.equal(job.reserve,'p0026')
 assert.equal(page.choices.has('Accept shift'),false)
 assert.equal(page.choices.has('Offer to cover'),false)
 assert.equal(page.choices.has('Sign in'),false)
 assert.ok(page.choices.has('Wait until 14:20'))
 assert.match(service(job,859),/14:20/)
 assert.equal(service(job,860),'')
 assert.equal(restored.data.cash,99)
 assert.deepEqual(job.receipts,s().receipts)
 assert.equal(new CityState(store).data.employment.phase,'reserve')
})
for(const lee of [true,false])test(`18:30 meal call-out ${lee?'hands over to Lee':'reports no replacement'} without changing wages`,()=>{
 const {city,c,s,run}=setup()
 run('Offer to cover','Accept shift','Sign in','Ask for order','Ring up order','Work until 18:00','Take meal break')
 assert.equal(s().phase,'meal')
 assert.equal(c.minute,1110)
 const receipts=structuredClone(s().receipts),cash=city.data.cash
 if(!lee)c.people=people.filter(p=>p.id!=='p0026')
 run('Call out')
 const page=shiftPage(city,c)
 assert.equal(s().phase,'reserve')
 assert.equal(s().reserve,lee?'p0026':undefined)
 assert.equal(page.text.split('\n')[0],lee?'Lee took over.':'Lee is busy. Pickup is suspended.')
 assert.doesNotMatch(page.text,/14:20/)
 assert.equal(s().paid,240)
 // Only the till wage learns that its shift was left. The lessons and every amount stay.
 assert.deepEqual(s().receipts,receipts.map(r=>r.task==='Biryani till'?{...r,missed:true}:r))
 assert.equal(city.data.cash,cash)
})
for(const route of ['decline','call out','miss'])test(`natural reserve handoff updates the displayed ${route} reply without rewriting history`,()=>{
 const {city,c,s,run}=setup()
 if(route==='decline')run('Decline')
 else{
  run('Offer to cover','Accept shift')
  if(route==='call out')run('Call out')
 }
 const suffix=route==='miss'?' One missed shift.':''
 const early='Lee accepted. Pickup resumes at 14:20.'+suffix
 for(const minute of [859,860,861,1320]){
  c.minute=minute
  syncShift(city,c)
  assert.equal(s().phase,'reserve')
  assert.equal(s().reply,early)
  const before=structuredClone(s()),page=shiftPage(city,c)
  const expected=minute<860?early:'Lee took over.'+suffix
  assert.equal(page.text.split('\n')[0],expected)
  const line=page.body[0]
  assert.equal(english(typeof line==='function'?line():line),expected)
  if(minute>=860)assert.doesNotMatch(page.text,/14:20/)
  assert.deepEqual(s(),before)
 }
 delete s().replyFields
 assert.equal(shiftPage(city,c).text.split('\n')[0],'Lee took over.'+suffix)
 assert.equal(s().reply,early)
 assert.equal(s().replyFields,undefined)
})
test('natural handoff leaves missing relief and unrelated replies unchanged',()=>{
 const {city,c,s,run}=setup()
 c.people=people.filter(p=>p.id!=='p0026')
 run('Decline')
 c.minute=860
 assert.equal(shiftPage(city,c).body[0].key,'shifts.response.lee-is-busy-pickup-is-suspended')
 s().reserve='p0026'
 s().reply='Unrelated reply'
 assert.equal(shiftPage(city,c).body[0],s().reply)
})
test('decline, scheduled relief, missing reserve and closing edges',()=>{
 const {s,run}=setup()
 run('Decline')
 assert.match(service(s(),859),/14:20/)
 assert.equal(service(s(),860),'')
 const b=setup()
 b.c.people=people.filter(p=>p.id!=='p0026')
 b.run('Decline')
 assert.match(service(b.s(),860),/No cashier/)
 for(const m of [179,660,1320])assert.equal(service(undefined,m),'')
 for(const m of [180,181,659])assert.match(service(undefined,m),/Closed/)
 const night=people.filter(p=>p.shift?.[1]===1800)
 assert.equal(night.length,307)
 for(const p of night){
  assert.ok(working({time:1470},p))
  assert.ok(!working({time:1800},p))
 }
})
test('late shift pays worked time only, three punctual shifts unlock future lead rate',()=>{
 const {s,c,run,city}=setup()
 for(let day=0;day<4;day++){
  if(day)run('Check tomorrow’s roster')
  run('Offer to cover','Accept shift',day?'Wait until 14:00':'Wait 10 minutes')
  c.customer=9000000018
  run('Sign in','Ask for order','Ring up order','Work until 18:00','Take meal break','Resume shift')
  c.customer=9000000021
  run('Ask for order','Ring up order','Work until 22:00')
  assert.equal(s().reliable,day)
  assert.equal(city.data.cash,231+day*135)
 }
 run('Accept lead position','Check tomorrow’s roster','Offer to cover','Accept shift')
 assert.equal(s().rate,35)
})
test('two unattended bookings end the appointment, reapplication preserves training wages',()=>{
 const {s,run,city}=setup()
 for(let i=0;i<2;i++){
  if(i)run('Check tomorrow’s roster','Offer to cover','Accept shift','Wait until 14:00')
  else run('Offer to cover','Accept shift')
  run('Wait 10 minutes','Wait 10 minutes')
 }
 assert.equal(s().phase,'dismissed')
 assert.equal(service(s(),860),'')
 const day=s().day
 run('Wait one week')
 assert.equal(s().day,day+7)
 assert.equal(s().phase,'ask')
 assert.equal(city.data.cash,99)
})
