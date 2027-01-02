import test from 'node:test'
import assert from 'node:assert/strict'
import {createClock} from '../game-clock/index.ts'
import {createResidents} from '../resident-model/index.ts'
import {accepts,createSchedule} from './index.ts'
import {local,slot,minute} from './edition.ts'
import {draw} from './league.ts'
import {complete,published,term} from './published.ts'
import {attach} from './entrance.ts'
import {createCalendar} from '../events-calendar/index.ts'
import {edition} from '../events-calendar/catalogue.ts'
const tuesday='2026-10-06',one=local(tuesday,780)
const ids=Array.from({length:22},(_,i)=>'a'+String(i+1).padStart(4,'0'))
function town(t,saved,age=30){
 const people=ids.map(id=>({id,name:id,household:'home-'+id,role:'adult',languages:['en'],duty:'between jobs',age,work:null,shift:null,appearance:{numeric:1}}))
 return createResidents(Math.floor(t/minute),{people,households:people.map((p,i)=>({id:p.household,members:[p.id],incomeBand:1,home:i+1,vehicles:[]})),edges:[],fleet:[]},saved)
}
function world(t=one,options={}){
 const clock=createClock(t),people=options.people??town(t),cards=new Map()
 const s=createSchedule(clock,{people,...options})
 s.bind('watcard',{credential:id=>cards.get(id)??{credential:'valid',paid:true}})
 let n=0
 const ask=(actor,subject,instant=clock.now().instant,more={})=>({receipt:(options.saved?'again':'r')+ ++n,expected:s.snapshot().revision,actor,subject,instant,...more})
 const inside=(actor,t,site='pac')=>s.cross(ask(actor,site,t,{side:1,admitted:true})).status
 return {clock,people,s,cards,ask,inside}
}
const court=tuesday+'/pac-main/basketball/720'
const at=(s,id,t)=>s.snapshot(t).sessions.find(r=>r.id===id)

test('twenty places fill in arrival order and one release admits one person',()=>{
 const {s,ask,inside,people}=world(),last=ids[19]
 const before=people.get(ids[0]).revision
 for(const id of [...ids.slice(0,20),'player'])assert.equal(inside(id,one),'accepted')
 assert.equal(s.visits('pac').length,21)
 assert.equal(at(s,court,one).present,0)
 for(const id of ids.slice(0,19))assert.equal(s.enterSession(ask(id,court,one)).status,'accepted')
 assert.equal(at(s,court,one).remaining,1)
 assert.equal(s.enterSession(ask(last,court,one+250)).remaining,0)
 assert.deepEqual([s.enterSession(ask('player',court,one+500))].map(r=>[r.status,r.reason]),[['refused','full']])
 assert.equal(at(s,court,one+1000).present,20)
 const leave=ask(ids[0],court,one+2000)
 assert.equal(s.leave(leave).status,'accepted');assert.equal(s.leave(leave).status,'accepted')
 assert.equal(at(s,court,one+2000).present,19)
 assert.equal(s.leave({...leave,actor:ids[1]}).reason,'receipt')
 assert.equal(s.enterSession(ask('player',court,one+2000)).status,'accepted')
 assert.equal(at(s,court,one+2000).present,20)
 assert.ok(people.get(ids[0]).revision>before)
 assert.deepEqual(people.fact(ids[0],'warriors-athletics-schedule',court+'/'+ids[0]).state,'left')
 s.stop()
})
test('a tie at the door goes to the lower ID',()=>{
 const {s,ask,inside}=world()
 for(const id of [...ids.slice(0,20),'player'])inside(id,one)
 for(const id of ids.slice(0,19))s.enterSession(ask(id,court,one))
 const result=s.enterSession([ask('player',court,one+250),ask(ids[19],court,one+250)])
 assert.deepEqual(result.map(r=>r.status),['refused','accepted'])
 s.stop()
})
test('the twenty place boundary never goes negative when the floor is damaged',()=>{
 const {s,ask,inside}=world(),left=()=>at(s,court,one).remaining
 assert.equal(left(),20)
 ids.slice(0,20).forEach((id,i)=>{inside(id,one);s.enterSession(ask(id,court,one));if(i===18)assert.equal(left(),1)})
 assert.equal(left(),0)
 assert.equal(s.reportReady({receipt:'damage',provider:'pac',expected:0,instant:one,id:'pac-main',ready:{ready:true,usable:10}}).status,'accepted')
 assert.equal(left(),0);assert.equal(at(s,court,one).present,20)
 assert.equal(s.leave({...ask(ids[0],court,one)}).status,'accepted')
 s.stop()
})
test('a card, a crossing and a session are three separate things',()=>{
 const {s,ask,cards}=world()
 assert.equal(s.enterSession(ask('player',court)).reason,'entry')
 assert.equal(s.cross(ask('player','pac',one,{side:1,admitted:false})).reason,'pass')
 cards.set('player',{credential:'revoked'})
 assert.equal(s.access('player','pac').credential,'revoked')
 assert.equal(s.cross(ask('player','pac',one,{side:1,admitted:true})).reason,'revoked')
 cards.set('player',{credential:'valid',paid:false})
 assert.deepEqual([s.access('player','pac').credential,s.access('player','pac').reason],['unrecognised','membership'])
 cards.set('player',{credential:'valid',paid:true})
 assert.equal(s.cross(ask('player','pac',one,{side:1,admitted:true})).status,'accepted')
 assert.equal(s.enterSession(ask('player',tuesday+'/pac-climbing/climbing/420')).reason,'restricted')
 cards.set('player',{credential:'valid',paid:true,entitlements:['climbing']})
 assert.equal(s.enterSession(ask('player',tuesday+'/pac-climbing/climbing/420')).status,'accepted')
 assert.equal(s.enterSession(ask('player',court)).reason,'elsewhere')
 const closed=local('2026-12-26',780)
 assert.equal(s.access('player','pac',closed).reason,'closed')
 assert.equal(s.opening('pac',closed),local('2027-01-04',360))
 assert.equal(s.cross(ask('player','pac',closed,{side:-1})).status,'accepted')
 assert.equal(s.visits().length,0)
 s.stop()
})
test('closing the last open session in a building shuts its gate at once',()=>{
 const {s}=world()
 assert.equal(s.access('player','pac').credential,'valid')
 const open=s.snapshot().sessions.filter(r=>r.site==='pac'&&r.kind==='drop-in'&&r.start<=one&&r.end>one)
 assert(open.length>1)
 open.forEach((r,i)=>assert.equal(s.amend({receipt:'shut/'+i,provider:'pac',expected:i,instant:one,id:r.id,cancel:'flood'}).status,'accepted'))
 assert.deepEqual([s.access('player','pac').credential,s.access('player','pac').reason],['unrecognised','closed'])
 s.stop()
})
test('unknown residents fail closed and the player falls back to a Life card at PAC only',()=>{
 const clock=createClock(one),s=createSchedule(clock,{people:town(one),fallback:(a,site)=>a==='player'&&site==='pac'})
 assert.deepEqual([s.access('player','pac').credential,s.access('player','cif').credential,s.access(ids[0],'pac').credential],['valid','missing','missing'])
 s.stop();assert.equal(s.access('player','pac').credential,'unrecognised')
})
test('one forgotten card each term across both buildings, spent on the way in',()=>{
 const {s,ask,cards,clock,people}=world(),id=ids[0]
 cards.set(id,{credential:'missing',paid:true})
 const desk=(site,t,verified=true)=>s.verifyAtDesk(ask(id,site,t,{provider:'staff',verified}))
 assert.equal(s.access(id,'pac').credential,'missing')
 assert.equal(desk('pac',one,false).reason,'identity')
 const [pac,cif]=s.verifyAtDesk([ask(id,'pac',one,{verified:true}),ask(id,'cif',one,{verified:true})])
 assert.deepEqual([pac.status,cif.status,cif.reason],['accepted','refused','exception'])
 assert.equal(s.exceptions().length,0)
 assert.equal(s.cross(ask(id,'pac',one+1000,{side:1,admitted:true})).status,'accepted')
 assert.equal(s.exceptions().length,1)
 assert.equal(desk('cif',one+2000).reason,'exception')
 const saved=s.save();assert.ok(accepts(saved));s.stop()
 const next=createSchedule(clock,{people,saved})
 next.bind('watcard',{credential:()=>({credential:'missing',paid:true})})
 const again=(receipt,t)=>next.verifyAtDesk({receipt,expected:0,actor:id,subject:'cif',instant:t,verified:true})
 assert.equal(again('later',one+3000).reason,'exception')
 assert.equal(again('winter',local('2027-01-12',780)).status,'accepted')
 next.stop()
})
test('an unused desk pass expires without spending the exception',()=>{
 const {s,ask,cards}=world(),id=ids[0]
 cards.set(id,{credential:'missing',paid:true})
 assert.equal(s.verifyAtDesk(ask(id,'pac',one,{verified:true})).status,'accepted')
 assert.equal(s.cross(ask(id,'pac',one+6*minute,{side:1,admitted:true})).reason,'missing')
 assert.equal(s.verifyAtDesk(ask(id,'cif',one+6*minute,{verified:true})).status,'accepted')
 s.stop()
})
test('a class before departure gives the place back without a second commitment',()=>{
 const t=local(tuesday,660),{s,ask,clock,people}=world(t),[first,second]=ids,routes=[]
 s.bind('routes',{route:p=>{routes.push(p);return p.actor===second?30:null}})
 for(const id of [first,second,ids[2]])assert.equal(s.reserve(ask(id,court)).status,'accepted')
 const plan=id=>people.fact(id,'warriors-athletics-schedule',court+'/'+id,'commitment')
 assert.deepEqual([plan(first).active,plan(first).start,plan(first).end],[true,one/minute-60,one/minute+60])
 assert.equal(s.reserve(ask(first,court)).reason,'duplicate')
 assert.equal(s.session(court).confirmed,3)
 const {revision}=people.get(first)
 assert.equal(people.commit('uw-course-timetable',people.serial('uw-course-timetable')+1,{[first]:revision},[{kind:'assignment',id:first,
  value:{provider:'uw-course-timetable',key:'MATH 135',start:t/minute+45,end:t/minute+120,primary:true,duty:'class',place:'MC'}}]).status,'committed')
 clock.skip({owner:'qa',id:'departure',reason:'wait',untilMs:local(tuesday,691)})
 assert.deepEqual(routes.map(r=>[r.actor,r.leave,r.arrive]),[[second,local(tuesday,690),local(tuesday,720)],[ids[2],local(tuesday,690),local(tuesday,720)]])
 assert.deepEqual(s.released().map(r=>[r.actor,r.reason]),[[first,'unavailable'],[ids[2],'route']])
 assert.equal(plan(first).active,false);assert.equal(plan(second).active,true)
 assert.equal(s.session(court).confirmed,1)
 // Nobody crossed the entrance, so the place opens up at the start.
 clock.skip({owner:'qa',id:'start',reason:'wait',untilMs:local(tuesday,721)})
 assert.equal(s.session(court).confirmed,0);assert.equal(s.session(court).present,0)
 assert.equal(plan(second).active,false)
 s.stop()
})
test('guests fill roster places and never reach the resident model',()=>{
 const {s,ask,people}=world(),serial=people.serial('warriors-athletics-schedule')
 const game=s.league(tuesday).rows.find(r=>r.division.endsWith('/Basketball')&&r.round===4)
 const guest='guest/team-a/1'
 assert.equal(s.reserve(ask(guest,game.id,one,{team:'a'})).status,'accepted')
 assert.equal(s.reserve(ask(guest,game.id,one,{role:'fan'})).status,'refused')
 assert.equal(s.reserve(ask('guest/x/1',court,local(tuesday,600))).reason,'guest')
 assert.equal(people.serial('warriors-athletics-schedule'),serial)
 assert.equal(people.get(guest),undefined)
 s.stop()
})
test('fans need a ticket, never double as players and share the limit',()=>{
 const t=local('2026-10-03',770),{s,ask}=world(t),id='warriors-9409',player=s.session(id).roster[1][0]
 assert.equal(s.enterSession(ask(ids[0],id,t,{role:'fan'})).reason,'ticket')
 assert.equal(s.enterSession(ask(ids[0],id,t,{role:'fan',ticket:true})).status,'accepted')
 assert.equal(s.enterSession(ask(player,id,t,{role:'fan',ticket:true})).reason,'roster')
 assert.deepEqual([s.session(id).fans.present,s.session(id).present],[1,0])
 assert.equal(s.enterSession(ask(ids[0],'2026-10-03/pac-main/basketball/720',t)).reason,'elsewhere')
 s.stop()
})
test('an existing calendar sign up is shared, not repeated',()=>{
 const t=local('2026-10-03',700),{s,ask,people}=world(t),{id}=edition(2026).find(e=>e.fixtureId==='warriors-9409')
 assert(s.session('warriors-9409').aliases.includes(id))
 const [fan]=ids
 people.commit('events-calendar',1,{[fan]:people.get(fan).revision},[{kind:'commitment',id:fan,provider:'events-calendar',key:id,version:1,value:{at:t,state:'reserved',until:local('2026-10-03',1000),site:'warrior-field'}}])
 assert.equal(s.reserve(ask(fan,'warriors-9409',t,{role:'fan'})).status,'accepted')
 assert.equal(people.serial('warriors-athletics-schedule'),0)
 s.stop()
})
test('an event someone signed up for keeps them out of a clashing session',()=>{
 const t=local('2026-10-03',600),{s,ask,people}=world(t,{events:createCalendar(createClock(t))}),{id,close}=edition(2026).find(e=>e.fixtureId==='warriors-9409')
 const gym='2026-10-03/pac-main/basketball/720',[fan,free]=ids
 assert.equal(people.commit('events-calendar',1,{[fan]:people.get(fan).revision},[{kind:'commitment',id:fan,provider:'events-calendar',key:id,version:1,value:{at:t,state:'reserved',until:close+30*minute,site:'warrior-field'}}]).status,'committed')
 assert.equal(s.reserve(ask(free,gym)).status,'accepted')
 assert.equal(s.reserve(ask(fan,gym)).reason,'unavailable')
 s.stop()
})
test('a changed or unwritable resident keeps only valid plans and retains the rest',()=>{
 const t=local(tuesday,660),people=town(t),real=people.commit
 let mode='invalid'
 const wrapped=Object.create(people,{commit:{value:(...a)=>mode==='invalid'?{status:'invalid'}:real(...a)}})
 const {s,ask,clock}=world(t,{people:wrapped})
 assert.equal(s.reserve(ask(ids[0],court)).status,'accepted')
 assert.deepEqual([s.status().writes,s.status().fault],[1,'invalid'])
 const saved=s.save();assert.ok(accepts(saved));s.stop()
 mode='ok'
 const next=createSchedule(clock,{people:wrapped,saved});next.update()
 assert.equal(next.status().writes,0)
 assert.equal(people.fact(ids[0],'warriors-athletics-schedule',court+'/'+ids[0],'commitment').active,true)
 next.stop()
})
test('visits return after a reload only where the person still is',()=>{
 const {s,ask,inside,clock,people}=world()
 for(const id of ['player',ids[0]]){inside(id,one);s.enterSession(ask(id,court))}
 const saved=s.save();s.stop()
 let here
 const next=createSchedule(clock,{people,saved,located:a=>a==='player'?here:false})
 assert.equal(next.visits().length,0);assert.equal(next.session(court).present,0)
 next.update();assert.equal(next.visits().length,0)
 here=true;next.update()
 assert.deepEqual(next.visits().map(v=>v.actor),['player']);assert.equal(next.session(court).present,1)
 next.stop()
})
test('saves from the first edition still load and damaged attendance does not',()=>{
 const {s}=world(),saved=s.save(),{attendance,...first}=saved
 assert.ok(accepts(first));assert.ok(accepts(saved))
 assert.ok(!accepts({...saved,attendance:{...attendance,visits:[{actor:'player',site:'moon',at:1}]}}))
 assert.ok(!accepts({...saved,attendance:{...attendance,visits:[1,2].map(()=>({actor:'player',site:'pac',at:1}))}}))
 assert.ok(!JSON.stringify(saved).includes('grant'))
 s.stop()
})
test('a joint booking takes both gyms or neither',()=>{
 const {s}=world(),t=one
 const book=(expected,id,ground,capacity,start=t)=>s.amend({receipt:id,provider:'cif',expected,instant:t,id,booking:slot(id,tuesday,ground,'tournament','league',start,start+60*minute,capacity,'cif')})
 book(0,'taken','cif-gym-2',18,t-30*minute)
 book(1,'pair','cif-pair',38)
 const locks=()=>['cif-gym-1','cif-gym-2'].filter(g=>s.slots(g,t,t+minute).some(r=>r.id==='pair')).length
 assert.equal(locks(),0);assert.equal(s.day(tuesday).rejected.find(r=>r.id==='pair').winner,'taken')
 assert.equal(s.amend({receipt:'free',provider:'cif',expected:2,instant:t,id:'taken',cancel:'moved'}).status,'accepted')
 assert.equal(locks(),2)
 s.stop()
})
test('kickoff is called once as it happens and never after a skip or a restart',()=>{
 const noon=local('2026-10-03',720),clock=createClock(noon),s=createSchedule(clock),calls=[]
 s.bind('public-address-announcements',{announce:c=>calls.push(c)})
 const skip=(id,m)=>clock.skip({owner:'qa',id,reason:'wait',untilMs:local('2026-10-03',m)})
 skip('doors',750);skip('kickoff',780);skip('kickoff',780)
 const football=()=>calls.filter(c=>c.id.startsWith('warriors-9409/')).map(c=>c.kind)
 assert.deepEqual(football(),['doors','kickoff'])
 assert.deepEqual([calls[1].local,calls[1].teams.length],['2026-10-03 13:00',2])
 s.stop()
 const quiet=createClock(noon),q=createSchedule(quiet),heard=[]
 q.bind('public-address-announcements',{announce:c=>heard.push(c)})
 const request={owner:'qa',id:'long',reason:'wait',untilMs:local('2026-10-03',1020)}
 quiet.skip(request);quiet.skip(request)
 const receipts=r=>r.cues().filter(c=>c.id==='warriors-9409/2026-10-03/kickoff')
 assert.equal(receipts(q).length,1);assert.equal(heard.filter(c=>c.id.startsWith('warriors-9409/')).length,0)
 assert.equal(q.session('warriors-9409').fans.target,0)
 const saved=q.save();q.stop()
 const again=createSchedule(quiet,{saved});again.bind('public-address-announcements',{announce:c=>heard.push(c)});again.update()
 assert.equal(receipts(again).length,1);assert.equal(heard.filter(c=>c.id.startsWith('warriors-9409/')).length,0)
 again.stop()
})
test('a cancellation and a delay are each announced once',()=>{
 const t=local('2026-10-30',1080),clock=createClock(t),s=createSchedule(clock),calls=[]
 s.bind('public-address-announcements',{announce:c=>calls.push([c.kind,c.reason])})
 s.amend({receipt:'f',provider:'results',expected:0,instant:t,id:'warriors-9481',finish:local('2026-10-30',1176)})
 s.amend({receipt:'c',provider:'pac',expected:1,instant:t,id:'warriors-9501',cancel:'court damage'})
 s.update();clock.skip({owner:'qa',id:'next',reason:'wait',untilMs:t+minute})
 assert.deepEqual(calls.filter(c=>c[0]==='delay').length,1)
 assert.deepEqual(calls.filter(c=>c[0]==='cancelled'),[['cancelled','court damage']])
 s.stop()
})
test('each venue hears its own site and missing owners are named',()=>{
 const t=local('2027-02-03',1020),clock=createClock(t),s=createSchedule(clock),seen=[],bookings=[]
 assert.equal(s.unbound().length,9)
 s.bind('columbia-icefield',{change:c=>seen.push(...c.next.sessions.map(r=>r.site))})
 const off=s.bind('feridun-hamdullahpur-field-house',{applyBooking:(revision,r)=>bookings.push([revision,r.ground,r.equipment.fittings,r.staffing])})
 assert.ok(seen.length&&seen.every(x=>x==='cif'))
 assert.ok(bookings.length&&bookings.every(b=>b[1]==='field-house'&&b[2]==='goals'))
 assert.ok(!s.unbound().includes('columbia-icefield'))
 off();assert.ok(s.unbound().includes('feridun-hamdullahpur-field-house'))
 s.stop()
 assert.equal(s.bind('late',()=>assert.fail())(),undefined)
 assert.equal(s.cross({receipt:'x',expected:0,instant:t,actor:'player',subject:'pac',side:1,admitted:true}).status,'unavailable')
})
test('a league team keeps its members and leaves a gap for someone who cannot play',()=>{
 const t=local('2026-10-07',600),{s,people}=world(t)
 s.bind('sport-intramurals',{members:()=>ids})
 const rows=s.league('2026-10-07').rows.filter(r=>r.division.endsWith('/Basketball'))
 const first=s.roster(rows[3].id,t),later=s.roster(rows[4].id,t)
 assert.deepEqual(first,later);assert.equal(new Set(first.flat()).size,first.flat().length)
 assert.ok(accepts(s.save()))
 s.stop()
})
test('a rolled back skip and a stale command change nothing',()=>{
 let fail=false
 const clock=createClock(one,{fault(p){if(fail&&p==='commit')throw Error('rollback')}}),s=createSchedule(clock,{people:town(one)}),changes=[]
 s.bind('venue',c=>changes.push(c))
 const before=JSON.stringify([s.snapshot(),s.save()]),count=changes.length
 fail=true;assert.equal(clock.skip({owner:'qa',id:'x',reason:'wait',untilMs:one+60*minute}).status,'failed')
 assert.equal(s.cross({receipt:'old',expected:4,instant:one,actor:'player',subject:'pac',side:1,admitted:true}).status,'stale')
 assert.equal(JSON.stringify([s.snapshot(),s.save()]),before);assert.equal(changes.length,count)
 s.stop()
})
test('a stopped schedule keeps its last snapshot and takes nothing more',()=>{
 const {s,ask,clock,people}=world(),last=s.snapshot(),serial=people.serial('warriors-athletics-schedule')
 s.stop()
 assert.deepEqual(s.snapshot(),last)
 assert.equal(s.session('2026-10-07/pac-main/basketball/720'),null)
 assert.equal(s.cross(ask('player','pac',one,{side:1,admitted:true})).status,'unavailable')
 assert.equal(s.reserve(ask(ids[0],court)).status,'unavailable')
 clock.skip({owner:'qa',id:'after',reason:'wait',untilMs:one+60*minute})
 assert.deepEqual([s.snapshot(),s.visits().length,people.serial('warriors-athletics-schedule')],[last,0,serial])
})
test('posted sessions replace estimates and gaps keep a labelled estimate',()=>{
 const s=createSchedule(createClock(one),{listed:true}),rows=s.day(tuesday).accepted
 const main=rows.filter(r=>r.ground==='pac-main'&&r.kind==='drop-in')
 assert.deepEqual(main.map(r=>[r.start,r.end,r.estimated]),[[local(tuesday,570),local(tuesday,930),false]])
 assert.ok(main[0].source.startsWith('https://warrior.uwaterloo.ca/'))
 assert.equal(s.session(main[0].id,one).retrieved,'2026-12-31')
 assert.equal(s.session('2027-01-04/pac-fitness/fitness/360',local('2027-01-04',800)).retrieved,'2026-12-26')
 assert.equal(s.session('2026-11-25/field-house/turf replacement/0',local('2026-11-25',800)).retrieved,'2026-12-31')
 const skate=rows.find(r=>r.sport==='skate')
 assert.equal(rows.find(r=>r.sport==='resurface').start,skate.end)
 assert.ok(rows.find(r=>r.ground==='pac-squash-1'&&r.kind==='drop-in').mixed)
 assert.ok(complete('pac-main','2027-01-20')&&!complete('pac-main','2027-03-16'))
 assert.ok(s.day('2027-03-16').accepted.filter(r=>r.ground==='pac-main'&&r.sport==='basketball').every(r=>r.estimated&&r.mixed))
 assert.equal(published('2030-10-06').length,0)
 for(const d of ['2026-11-22','2026-11-23','2027-01-09','2027-01-10']){
  const open=s.day(d).accepted.some(r=>r.ground==='field-house'&&r.kind==='drop-in')
  assert.equal(open,d==='2026-11-22'||d==='2027-01-10',d)
 }
 s.stop()
})
test('no exclusive space is booked twice once posted sessions are in',()=>{
 const clock=createClock(one),s=createSchedule(clock,{listed:true}),through=new Map()
 for(const d of clock.calendar('uw','2026-09-08','2027-04-30'))for(const r of s.day(d.date).accepted){
  assert.ok(r.start<r.end,r.id)
  for(const g of r.resources){
   assert.ok((through.get(g)??0)<=r.start,r.id)
   through.set(g,r.end)
  }
 }
 const {rows}=s.league(tuesday)
 assert.ok(rows.some(r=>r.listed)&&rows.every(r=>r.estimated))
 assert.ok(!rows.some(r=>r.ground==='pac-pool'&&r.date>='2026-11-16'||r.ground==='field-house'&&r.date>='2026-11-23'))
 s.stop()
})
test('unconstrained Thursday basketball keeps six eligible weeks',()=>{
 const {rows}=draw(createClock(one),2026,'fall',[])
 assert.deepEqual(rows.filter(r=>r.division.endsWith('/Basketball')&&r.round<7).map(r=>r.date),
  ['2026-09-17','2026-09-24','2026-10-01','2026-10-08','2026-10-22','2026-10-29'])
})
test('PAC stays shut whenever the calendar or Facility Hours closes the building',()=>{
 const s=createSchedule(createClock(one),{listed:true,fallback:()=>true}),open=(d,m)=>s.access('player','pac',local(d,m)).credential==='valid'
 const shut=term('2026-09-08','2027-04-30').filter(r=>r.sport==='building'&&r.ground.startsWith('pac-'))
 const game=t=>s.snapshot(t).sessions.some(r=>r.site==='pac'&&r.kind==='varsity'&&t>=r.doors&&t<r.end)
 assert.ok(shut.length>1000)
 const checked=new Set()
 for(const r of shut)for(let t=r.start;t<r.end;t+=30*minute)checked.add(t)
 for(const t of checked)assert.equal(s.access('player','pac',t).credential==='valid',game(t),new Date(t).toISOString())
 for(const d of ['2026-10-11','2027-02-14','2027-03-28','2027-05-01','2027-05-02'])for(let m=0;m<1440;m+=30)assert.equal(open(d,m),false,d+' '+m)
 // Facility Hours also shortens a few days.
 for(const [d,a,b] of [['2027-03-27',540,1050],['2027-04-07',360,990],['2027-05-04',480,990],['2027-05-08',540,1050]])
  assert.deepEqual([a-1,a,b-1,b].map(m=>open(d,m)),[false,true,true,false],d)
 // Friday's posted hours run to 00:30, but the building is posted shut from midnight on these two Saturdays.
 for(const [friday,saturday] of [['2026-12-11','2026-12-12'],['2026-12-18','2026-12-19']])
  assert.deepEqual([open(friday,1439),open(saturday,15)],[true,false],saturday)
 s.stop()
})
test('a posted closure ends open recreation and leaves practices and games alone',()=>{
 const s=createSchedule(createClock(one),{listed:true,fallback:()=>true}),on=(d,kind,g)=>s.day(d).accepted.filter(r=>r.kind===kind&&r.ground===g)
 assert.deepEqual(on('2026-12-28','practice','pac-main').map(r=>[r.sport,r.start,r.end]),[['basketball',local('2026-12-28',540),local('2026-12-28',720)]])
 assert.equal(on('2026-12-28','drop-in','pac-main').length,0)
 assert.equal(s.day('2026-10-11').rejected.find(r=>r.ground==='pac-squash-1'&&r.kind==='drop-in').reason,'building')
 // The swim meet starts at eight, an hour before the building's posted opening.
 const [meet]=on('2026-10-31','varsity','pac-pool'),[a,b]=[local('2026-10-31',450),local('2026-10-31',480)]
 assert.equal(meet.start,b)
 assert.deepEqual([a-minute,a,b].map(t=>s.access('player','pac',t).credential),['unrecognised','valid','valid'])
 assert.equal(s.opening('pac',local('2026-10-31',60)),a)
 s.stop()
})
test('a repeating entry keeps its last date even when it runs past midnight',()=>{
 const open=(d,g)=>published(d).some(r=>r.ground===g&&r.kind==='drop-in'&&!r.restriction)
 for(const d of ['2026-12-05','2026-12-06','2026-12-07','2026-12-17','2026-12-18','2026-12-22','2026-12-23'])assert.ok(open(d,'pac-fitness'),d)
 for(const d of ['2026-11-27','2026-12-04','2026-12-06','2026-12-22'])assert.ok(open(d,'cif-fitness'),d)
 const s=createSchedule(createClock(one),{listed:true,fallback:()=>true})
 for(const d of ['2026-12-06','2026-12-22'])assert.deepEqual([1360,1439,1465].map(m=>s.access('player','pac',local(d,m)).credential),['valid','valid','valid'],d)
 s.stop()
})
test('a subscriber hears about a change only after places have settled',()=>{
 const {s,ask,clock}=world(local(tuesday,660)),seen=[]
 s.bind('routes',{route:()=>30})
 s.subscribe({site:'pac'},c=>seen.push([c.cause,c.instant,at(s,court,c.instant)?.confirmed,c.next.sessions.find(r=>r.id===court)?.confirmed]))
 assert.equal(s.reserve(ask(ids[0],court)).status,'accepted')
 for(let m=661;m<=725;m++)clock.step(60)
 const start=seen.find(([cause,t])=>cause==='clock'&&t===local(tuesday,720))
 assert.deepEqual(start.slice(2),[0,0])
 assert.equal(s.session(court).confirmed,0)
 s.stop()
})
test('a cancelled booking gives its places back before subscribers hear',()=>{
 const {s,ask}=world(local(tuesday,660)),held=[]
 s.bind('routes',{route:()=>30})
 assert.equal(s.reserve(ask(ids[0],court)).status,'accepted')
 s.subscribe({},c=>{if(c.cause==='revision')held.push(s.status().holds)})
 assert.equal(s.amend({receipt:'flood',provider:'pac',expected:0,instant:local(tuesday,660),id:court,cancel:'flood'}).status,'accepted')
 assert.deepEqual([held,s.released().map(r=>r.reason)],[[0],['flood']])
 s.stop()
})
test('a game its host cancels lets go of its places and is called off before subscribers hear',()=>{
 const t=local('2026-10-03',600),clock=createClock(t),people=town(t),events=createCalendar(clock),s=createSchedule(clock,{people,events}),heard=[],calls=[]
 const row=edition(2026).find(e=>e.fixtureId==='warriors-9409'),key=()=>s.status().holds
 s.bind('routes',{route:()=>30});s.bind('public-address-announcements',{announce:c=>calls.push([c.kind,c.reason])})
 assert.equal(s.reserve({receipt:'seat',expected:0,actor:ids[0],subject:'warriors-9409',instant:t,role:'fan'}).status,'accepted')
 s.subscribe({},c=>{if(c.cause==='provider')heard.push([key(),calls.length])})
 assert.ok(events.register('host',1,[{id:row.id,expected:row.revision,action:'cancel',date:row.date,start:row.start,end:row.end,source:row.source,reason:'flood'}]))
 assert.deepEqual(heard,[[0,1]])
 assert.deepEqual([calls,s.released().map(r=>[r.actor,r.reason])],[[['cancelled','flood']],[[ids[0],'flood']]])
 assert.equal(people.fact(ids[0],'warriors-athletics-schedule',s.session('warriors-9409').id+'/'+ids[0],'commitment')?.active??false,false)
 s.stop();events.stop()
})
test('a class that takes the court clears its places before subscribers hear',()=>{
 const t=local(tuesday,660),booked=[],heard=[]
 let moved
 const classes={bookings:()=>booked,itinerary:()=>[],subscribe:(filter,fn)=>{moved=fn;return ()=>{}}}
 const {s,ask}=world(t,{classes,rooms:{'PAC 2':'pac-main'}})
 s.bind('routes',{route:()=>30})
 assert.equal(s.reserve(ask(ids[0],court)).status,'accepted')
 s.subscribe({},c=>{if(c.cause==='provider')heard.push(s.status().holds)})
 booked.push({allocation:'KIN 101',start:local(tuesday,700),end:local(tuesday,840)});moved()
 assert.deepEqual(heard,[0]);assert.equal(s.released()[0].reason,'teaching')
 s.stop()
})
test('with nobody listening a change still clears places and otherwise costs nothing',()=>{
 const booked=[]
 let moved,asked=0
 const classes={bookings:()=>{asked++;return booked},itinerary:()=>[],subscribe:(filter,fn)=>{moved=fn;return ()=>{}}}
 const alone=m=>{
  const t=local(tuesday,m),s=createSchedule(createClock(t),{people:town(t),classes,rooms:{'PAC 2':'pac-main'},fallback:()=>true})
  return {s,ask:(actor,more={})=>({receipt:actor+JSON.stringify(more),expected:0,actor,subject:court,instant:t,...more})}
 }
 const take=(from,to)=>{booked.push({allocation:'KIN 101',start:local(tuesday,from),end:local(tuesday,to)});moved()}
 const held=alone(660)
 assert.equal(held.s.reserve(held.ask(ids[0])).status,'accepted')
 take(700,840);assert.equal(held.s.status().holds,0);held.s.stop();booked.length=0
 // The court turns out to have closed at 12:50, so the half hour to leave is already over at 13:50.
 const inside=alone(830)
 assert.equal(inside.s.cross(inside.ask('player',{subject:'pac',side:1,admitted:true})).status,'accepted')
 assert.equal(inside.s.enterSession(inside.ask('player')).status,'accepted')
 take(770,840);assert.equal(inside.s.save().attendance.present.length,0);inside.s.stop();booked.length=0
 const quiet=alone(660).s,before=asked
 for(let i=0;i<100;i++)moved()
 assert.equal(asked,before)
 assert.equal(quiet.session(court).reason,null);assert.ok(asked>before)
 // Either kind of listener hears about it, with no place held.
 const heard=[],off=quiet.subscribe({},c=>heard.push('subscriber '+c.cause))
 moved();off()
 quiet.bind('venue',{change:c=>heard.push('venue '+c.cause)});moved()
 assert.deepEqual(heard,['subscriber provider','venue snapshot','venue provider'])
 quiet.stop()
})
test('a session cancelled before midnight still clears on time after it',()=>{
 const t=local('2026-11-01',1425),left=[]
 for(const skip of [false,true]){
  const {s,ask,inside,clock,people}=world(t,{listed:true}),id=s.snapshot().sessions.find(r=>r.ground==='field-house'&&r.open&&r.end>local('2026-11-01',1440)).id
  inside(ids[0],t,'cif')
  assert.equal(s.enterSession(ask(ids[0],id)).status,'accepted')
  assert.equal(s.amend({receipt:'flood',provider:'cif',expected:0,instant:t,id,cancel:'flood'}).status,'accepted')
  const until=t+45*minute
  if(skip)clock.skip({owner:'qa',id:'late',reason:'wait',untilMs:until})
  else while(clock.now().instant<until)clock.step(60)
  assert.equal(s.save().attendance.present.length,0)
  left.push(people.fact(ids[0],'warriors-athletics-schedule',id+'/'+ids[0]).at-until/minute)
  s.stop()
 }
 assert.deepEqual(left,[-15,-15])
})
test('a storm empties the field before the weather change is announced',()=>{
 const t=local('2026-10-06',1030),clock=createClock(t),seen=[]
 let storm=false
 const s=createSchedule(clock,{people:town(t),weather:()=>({storm,snow:false})}),id=s.snapshot().sessions.find(r=>r.ground==='warrior-field'&&r.open).id
 assert.equal(s.enterSession({receipt:'in',expected:0,actor:ids[0],subject:id,instant:t}).status,'accepted')
 s.subscribe({},c=>{if(c.cause==='weather')seen.push(c.next.sessions.find(r=>r.id===id).present)})
 storm=true;s.update()
 assert.deepEqual(seen,[0]);assert.equal(s.session(id).present,0)
 s.stop()
})
test('people leave half an hour after the end whether time steps or skips',()=>{
 const end=local(tuesday,840),left=[]
 for(const skip of [false,true]){
  const {s,ask,inside,clock,people}=world(),here=()=>s.save().attendance.present.length
  for(const id of ['player',ids[0]]){inside(id,one);assert.equal(s.enterSession(ask(id,court)).status,'accepted')}
  if(skip)clock.skip({owner:'qa',id:'late',reason:'wait',untilMs:end+45*minute})
  else {
   while(clock.now().instant<end+29*minute)clock.step(60)
   assert.equal(here(),2)
   clock.step(60)
  }
  assert.equal(here(),0)
  left.push(people.fact(ids[0],'warriors-athletics-schedule',court+'/'+ids[0]))
  s.stop()
 }
 assert.deepEqual(left.map(f=>[f.state,f.at]),[1,2].map(()=>['left',end/minute+30]))
})
test('a refused command dated ahead leaves other plans alone',()=>{
 const {s,ask}=world(local(tuesday,660))
 s.bind('routes',{route:()=>30})
 assert.equal(s.reserve(ask(ids[0],court)).status,'accepted')
 assert.equal(s.enterSession(ask('player',court,local(tuesday,1000))).status,'refused')
 assert.equal(s.status().holds,1);assert.equal(s.released().length,0)
 s.stop()
})
test('the reader says when the next opening is an estimate',()=>{
 const said=date=>{
  const clock=createClock(local(date,180)),s=createSchedule(clock,{listed:true,fallback:()=>true}),notes=[],heard=new Map()
  const gate=attach({plan:{layouts:[]},player:{x:0,y:0,z:0},rooms:{},city:{notify:m=>notes.push(m)}},
   {authorize:()=>()=>{},read:()=>undefined,subscribe:(key,fn)=>{heard.set(key,fn);return ()=>{}}},clock,s)
  ;[...heard.values()][0]({event:'refusal',actor:'player',reason:'Access denied'})
  gate.stop();s.stop()
  return JSON.stringify(notes)
 }
 assert.match(said('2027-01-20'),/entry\.opens/)
 assert.match(said('2027-06-15'),/entry\.estimated/)
})
// Two games in a row on the PAC court, with two seats unless told otherwise.
function stands(from,watching=0,options={}){
 const w=world(local(tuesday,from),options),{s,ask,clock}=w,now=()=>clock.now().instant,out=r=>r.reason??r.status
 const amend=more=>assert.equal(s.amend({receipt:'edit'+s.snapshot().revision,provider:'pac',expected:s.snapshot().revision,instant:now(),...more}).status,'accepted')
 const game=(id,a,b,ground='pac-main',date=tuesday,peak=100)=>amend({id,booking:{...slot(id,date,ground,'basketball','varsity',local(date,a),local(date,b),24,'pac'),peak}})
 const t={...w,amend,game,enter:(n,id)=>out(s.enterSession(ask('guest/'+n,id,undefined,{role:'fan',ticket:true}))),hold:(n,id)=>out(s.reserve(ask('guest/'+n,id,undefined,{role:'fan'}))),
  leave:(n,id)=>out(s.leave(ask('guest/'+n,id))),go:(m,date=tuesday)=>clock.skip({owner:'qa',id:date+m,reason:'wait',untilMs:local(date,m)}),
  who:()=>s.save().attendance.present.map(p=>p.actor.slice(6)),
  here:()=>s.snapshot().sessions.filter(r=>r.ground==='pac-main').reduce((n,r)=>n+r.fans.present+r.fans.departing,0)}
 if(options.saved)return t
 game('first',780,900);game('second',900,1020);amend({id:'pac-main',ready:{ready:true,seats:[2]}})
 for(let i=0;i<watching;i++)assert.equal(t.enter('early'+i,'first'),'accepted')
 return t
}
test('games back to back share the seats people are really in',()=>{
 const full=stands(860,2)
 // Ten minutes before the doors, this crowd still has time to go.
 assert.equal(full.hold('planner','second'),'accepted');full.leave('planner','second')
 full.go(915)
 assert.deepEqual([full.enter('third','second'),full.hold('third','second'),full.here()],['full','full',2])
 assert.ok(full.s.snapshot().sessions.every(r=>!r.present&&!r.departing))
 full.leave('early0','first')
 assert.deepEqual([full.enter('third','second'),full.enter('fourth','second'),full.here()],['accepted','full',2])
 full.go(930);assert.deepEqual([full.enter('fourth','second'),full.enter('fifth','second'),full.here()],['accepted','full',2]);full.s.stop()
 // Nobody came to the first game, so both seats are free. People at other grounds take none of them.
 const empty=stands(880);empty.game('elsewhere',780,1020,'icefield');empty.game('small',780,1020,'pac-small',tuesday,1)
 assert.deepEqual([empty.enter('x','elsewhere'),empty.enter('y','small'),empty.enter('z','small')],['accepted','accepted','full'])
 assert.equal(empty.hold('w','elsewhere'),'accepted')
 empty.go(915);assert.deepEqual(['a','b','c'].map(n=>empty.enter(n,'second')),['accepted','accepted','full']);empty.s.stop()
 // A ticket for the game still on keeps its seat from early arrivals for the next.
 const held=stands(880,1)
 assert.deepEqual([held.hold('ticket','first'),held.enter('keen','second'),held.enter('ticket','first')],['accepted','full','accepted']);held.s.stop()
})
test('one person takes one seat, even with a ticket to both games',()=>{
 const both=stands(860,1)
 assert.deepEqual([both.hold('a','first'),both.hold('a','second')],['accepted','accepted'])
 both.go(880);assert.equal(both.enter('a','second'),'accepted');assert.equal(both.enter('b','second'),'full');both.s.stop()
 // The same two tickets take one seat from anyone else, here or not.
 const away=stands(860);away.hold('a','first');away.hold('a','second');away.go(880)
 assert.deepEqual([away.enter('b','second'),away.enter('c','second')],['accepted','full']);away.s.stop()
 const inside=stands(860,1);inside.hold('early0','second');inside.go(880)
 assert.deepEqual([inside.enter('b','second'),inside.enter('c','second')],['accepted','full']);inside.s.stop()
})
test('a cancelled or postponed game gives its seats back half an hour later',()=>{
 const gone={cancelled:w=>w.amend({id:'first',cancel:'flood'}),tomorrow:w=>w.game('first',780,900,'pac-main','2026-10-07'),'this evening':w=>w.game('first',1140,1260),'another ground':w=>w.game('first',780,900,'icefield')}
 for(const [name,change] of Object.entries(gone)){
  const w=stands(845,2);change(w)
  // The people inside have not gone to the new date, and still fill this ground.
  if(name==='tomorrow')assert.deepEqual([w.hold('x','first'),w.hold('y','first'),w.hold('z','first')],['accepted','accepted','full'])
  w.go(874);assert.deepEqual([w.who().length,w.enter('c','second')],[2,'full'],name)
  w.go(875);assert.deepEqual([w.who(),w.enter('c','second'),w.enter('d','second')],[[],'accepted','accepted'],name);w.s.stop()
 }
 // A short wait is no reason to leave, whether the host moves the game or the one before it runs over.
 const later=stands(785,2);later.go(800);later.game('first',850,900);later.go(929);assert.equal(later.who().length,2);later.go(930);assert.equal(later.who().length,0);later.s.stop()
 const over=stands(875);over.enter('a','second');over.amend({id:'first',finish:local(tuesday,1000)});over.go(990);assert.deepEqual(over.who(),['a']);over.s.stop()
 // Put back on and called off again, it starts a new half hour.
 const twice=stands(800,2);twice.amend({id:'first',cancel:'flood'});twice.go(810);twice.game('first',780,900)
 twice.go(850);assert.equal(twice.who().length,2);twice.amend({id:'first',cancel:'flood'});twice.go(879);assert.equal(twice.who().length,2);twice.go(880);assert.equal(twice.who().length,0);twice.s.stop()
})
test('a host who moves a real game to next week does not block the ground until then',()=>{
 const t=local('2026-10-31',845),clock=createClock(t),events=createCalendar(clock),s=createSchedule(clock,{events}),row=edition(2026).find(e=>e.fixtureId==='warriors-9482');let n=0
 const enter=(actor,subject)=>{const r=s.enterSession({receipt:'r'+ ++n,expected:s.snapshot().revision,actor,subject,instant:clock.now().instant,role:'fan',ticket:true});return r.reason??r.status}
 s.reportReady({receipt:'seats',provider:'pac',expected:0,instant:t,id:'pac-main',ready:{ready:true,seats:[2]}})
 assert.deepEqual(['guest/a','guest/b'].map(a=>enter(a,'warriors-9482')),['accepted','accepted'])
 assert.ok(events.register('host',1,[{id:row.id,expected:row.revision,action:'move',date:'2026-11-07',start:row.start,end:row.end,source:row.source,reason:'ice storm'}]))
 for(const [game,at] of [['warriors-9502',local('2026-10-31',910)],['warriors-9439',local('2026-11-06',1080)]]){
  clock.skip({owner:'qa',id:game,reason:'wait',untilMs:at})
  assert.deepEqual(['c','d','e'].map(a=>enter('guest/'+game+a,game)),['accepted','accepted','full'],game)
 }
 s.stop();events.stop()
})
test('a ticket for the last place keeps it for its holder',()=>{
 const {s,ask,clock}=world(local(tuesday,800)),out=r=>r.reason??r.status
 s.amend({receipt:'one',provider:'pac',expected:0,instant:clock.now().instant,id:'match',booking:slot('match',tuesday,'playing-field-1','soccer','league',local(tuesday,840),local(tuesday,900),1,'pac')})
 assert.deepEqual(['player',ids[0]].map(id=>out(s.reserve(ask(id,'match')))),['accepted','full'])
 clock.skip({owner:'qa',id:'start',reason:'wait',untilMs:local(tuesday,840)})
 assert.equal(out(s.enterSession(ask('player','match'))),'accepted');s.stop()
})
test('a reload does not give away the places of people not found yet',()=>{
 const first=stands(845,2),sand='2026-10-06/campus-sand-3/pickup/540'
 for(const id of ['campus-sand-3','campus-sand-4'])first.amend({id,ready:{ready:true,usable:1}})
 assert.equal(first.s.enterSession(first.ask(ids[0],sand)).status,'accepted');first.go(880)
 const saved=JSON.parse(JSON.stringify(first.s.save()));first.s.stop()
 for(const more of [{out:-1},{out:'x'},{ground:''},{ground:1}])assert.ok(!accepts({...saved,attendance:{...saved.attendance,present:[{...saved.attendance.present[0],...more}]}}))
 // Saves from before seats were shared do not say which ground.
 for(const p of saved.attendance.present)delete p.ground
 assert.ok(accepts(saved))
 for(const found of [false,true]){
  let looked
  const next=stands(880,0,{saved,people:first.people,located:()=>looked}),play=(id,at=sand)=>{const r=next.s.enterSession(next.ask(id,at));return r.reason??r.status}
  assert.deepEqual([next.enter('c','second'),play(ids[1]),play(ids[2],sand.replace('3','4'))],['full','full','accepted'])
  // Their own place is still theirs.
  if(found)assert.deepEqual([next.enter('early0','second'),play(ids[0])],['accepted','accepted'])
  looked=found;next.s.update()
  assert.deepEqual([next.enter('c','second'),play(ids[1])],found?['full','full']:['accepted','accepted']);next.s.stop()
 }
})
test('a finished session stays listed until the people in it have left',()=>{
 const {s,ask,inside,clock,people}=world(),venue=[],seen=[],minuteOf=c=>clock.at(c.instant).minuteOfDay,row=f=>f.sessions.find(r=>r.id===court)
 inside(ids[0],one);assert.equal(s.enterSession(ask(ids[0],court)).status,'accepted')
 s.bind('physical-activities-complex',{change:c=>venue.push([minuteOf(c),row(c.next)?.departing])})
 s.subscribe({},c=>seen.push([minuteOf(c),row(c.next)?.departing]))
 const go=m=>clock.skip({owner:'qa',id:'to'+m,reason:'wait',untilMs:local(tuesday,m)})
 for(const m of [600,870])assert.equal(row(s.snapshot(local(tuesday,m))),undefined)
 go(840);go(850)
 assert.deepEqual([row(s.snapshot()).departing,row(s.snapshot()).present,row(s.snapshot()).open,row(s.snapshot()).status],[1,0,false,'released'])
 assert.deepEqual(s.session(court),row(s.snapshot()))
 // After a reload nobody counts until they are found.
 const again=createSchedule(createClock(clock.now().instant),{people,saved:s.save()});assert.equal(row(again.snapshot()),undefined);again.stop()
 go(869);assert.equal(row(s.snapshot()).departing,1)
 go(870);assert.equal(row(s.snapshot()),undefined)
 for(const heard of [venue,seen])assert.deepEqual([heard.find(([m])=>m===840),heard.find(([m])=>m===870)],[[840,1],[870,undefined]])
 assert.ok(!world(local(tuesday,850)).s.snapshot().sessions.some(r=>r.id===court))
 s.stop()
})
test('someone whose session is cut by a class is counted once and leaves at one time',()=>{
 // Steps and skips agree, and a wait of over an hour sends them home.
 for(const [a,b,end] of [[790,815,870],[815,830,870],[790,850,910],[790,851,820]]){
  const inside=[]
  for(const skip of [false,true]){
   const {s,ask,inside:cross,clock}=world(),long='2026-10-06/pac-main/basketball/720';cross(ids[0],one);assert.equal(s.enterSession(ask(ids[0],long)).status,'accepted')
   if(b>840)assert.equal(s.amend({receipt:'long',provider:'pac',expected:0,instant:one,id:long,booking:{...slot(long,tuesday,'pac-main','basketball','drop-in',local(tuesday,720),local(tuesday,880),20,'pac')}}).status,'accepted')
   s.amend({receipt:'class',provider:'pac',expected:s.snapshot().revision,instant:one,id:'class',booking:slot('class',tuesday,'pac-main','class','academic',local(tuesday,a),local(tuesday,b),0,'pac')})
   const seen=[]
   for(const m of skip?[end-1,end]:Array.from({length:end-780},(_,i)=>781+i)){
    clock.skip({owner:'qa',id:'to'+m,reason:'wait',untilMs:local(tuesday,m)})
    const here=s.save().attendance.present.length,now=local(tuesday,m),parts=s.day(tuesday).accepted.filter(r=>r.id.startsWith(long))
    const part=parts.find(r=>now>=r.start&&now<r.end)??parts.filter(r=>now>=r.end&&now<r.end+30*minute).at(-1)??parts.find(r=>r.start>now)
    assert.deepEqual(s.snapshot().sessions.filter(r=>r.present+r.departing).map(r=>[r.id,r.present+r.departing]),here?[[part.id,1]]:[],[a,b,m].join())
    if(m>=end-1)seen.push(here)
   }
   inside.push(seen);s.stop()
  }
  assert.deepEqual(inside,[[1,0],[1,0]],[a,b].join())
 }
})
test('a skip over several days records the games it passed and calls none of them',()=>{
 const noon=local('2026-10-03',720),travel=(to,skip,change)=>{
  const clock=createClock(noon),s=createSchedule(clock,{weather:()=>({storm:true})}),heard=[],published=[]
  s.bind('public-address-announcements',{announce:c=>heard.push(c.id)});change?.(s);heard.length=0
  s.subscribe({},c=>published.push(c.instant))
  if(skip)clock.skip({owner:'qa',id:'away',reason:'wait',untilMs:to});else while(clock.now().instant<to)clock.step(900)
  const cues=s.cues().filter(c=>to-c.instant<3*1440*minute);s.stop();return {cues,heard,published}
 }
 const line=cues=>cues.map(c=>[c.id,c.local].join(' ')).sort(),monday=local('2026-10-05',1020),{cues,heard,published}=travel(monday,true)
 assert.deepEqual(cues.filter(c=>c.id.startsWith('warriors-9409/')).map(c=>[c.kind,c.local,c.voiced,c.reason]),
  [['doors','2026-10-03 12:30',false,'storm'],['kickoff','2026-10-03 13:00',false,'storm'],['finish','2026-10-03 16:00',false,'storm']])
 assert.deepEqual([heard,published],[[],[monday]])
 assert.deepEqual(line(cues),line(travel(monday,false).cues))
 // The storm was on Saturday. Nobody knows Sunday's weather.
 assert.ok(cues.some(c=>c.local.startsWith('2026-10-04'))&&cues.filter(c=>c.local.startsWith('2026-10-04')).every(c=>c.reason===null))
 // Late finishes, a cancellation and a delay also get the times stepping gives them.
 const change=s=>[['warriors-9553',{finish:local('2026-10-30',1470)}],['warriors-9501',{cancel:'flood'}],['warriors-9482',{finish:local('2026-10-31',1010)}],['warriors-9537',{finish:local('2026-10-31',1440)}]].forEach(([id,more],i)=>
  assert.equal(s.amend({receipt:id,provider:'qa',expected:i,instant:noon,id,...more}).status,'accepted'))
 const called=['cancelled 2026-10-30 00:00','delay 2026-10-30 00:00'],late='finish 2026-10-31 00:30'
 for(const [to,expected] of [[local('2026-10-30',600),called],[local('2026-10-31',600),[...called,late]],[local('2026-11-01',600),[...called,late,'finish 2026-11-01 00:00']]]){
  const away=travel(to,true,change),there=travel(to,false,change)
  assert.deepEqual(line(away.cues),line(there.cues));assert.deepEqual(away.heard,[])
  for(const k of expected)assert.ok(away.cues.some(c=>c.kind+' '+c.local===k),k)
 }
 // Another part of the game can report a change as the same skip lands, before the schedule hears the clock.
 const early=createClock(local('2026-10-30',1290)),calls=[];let report
 early.subscribe('another-part',e=>{if('reached' in e)report()})
 const classes={bookings:()=>[],itinerary:()=>[],subscribe:(filter,fn)=>{report=fn;return ()=>{}}},night=createSchedule(early,{classes})
 night.bind('public-address-announcements',{announce:c=>calls.push(c.id)})
 const swim=night.day('2026-10-31').accepted.find(r=>r.kind==='varsity');night.amend({receipt:'off',provider:'qa',expected:0,instant:early.now().instant,id:swim.id,cancel:'flood'});calls.length=0
 early.skip({owner:'qa',id:'night',reason:'wait',untilMs:local('2026-10-31',480)})
 assert.deepEqual([calls,night.cues().filter(c=>c.kind==='cancelled').map(c=>c.local)],[[],['2026-10-31 00:00']])
 // Once they have arrived, news is news.
 const next=night.day('2026-10-31').accepted.find(r=>r.kind==='varsity');night.amend({receipt:'off too',provider:'qa',expected:night.snapshot().revision,instant:early.now().instant,id:next.id,cancel:'flood'})
 assert.deepEqual([calls.length,night.cues().filter(c=>c.kind==='cancelled').map(c=>c.local)],[1,['2026-10-31 00:00','2026-10-31 08:00']]);night.stop()
 // Receipts are kept for three days, so a month away leaves only the last three.
 const clock=createClock(noon),s=createSchedule(clock),back=local('2026-11-02',1200)
 clock.skip({owner:'qa',id:'month',reason:'wait',untilMs:back})
 assert.ok(s.cues().length&&s.cues().every(c=>back-c.instant<3*1440*minute&&!c.voiced));s.stop()
})
test('a game called off right after a quiet skip says so at that time, out loud',()=>{
 const day='2026-10-31',{clock,s}=world(local(day,95)),heard=[]
 s.bind('public-address-announcements',{announce:c=>heard.push(c.kind)})
 const skip=clock.skip({owner:'qa',id:'quiet',reason:'wait',untilMs:local(day,300)})
 assert.deepEqual([skip.status,skip.crossed.length],['complete',0])
 const game=s.day(day).accepted.find(r=>r.kind==='varsity')
 assert.equal(s.amend({receipt:'off',provider:'host',expected:s.snapshot().revision,instant:clock.now().instant,id:game.id,cancel:'flood'}).status,'accepted')
 const cue=s.cues().find(c=>c.kind==='cancelled'&&c.id.startsWith(game.fixtureId))
 assert.deepEqual([cue.local.slice(-5),cue.voiced,heard],['05:00',true,['cancelled']])
 s.stop()
})
test('the schedule goes on when a fan’s time to leave came while the page was closed',()=>{
 const ground='pac-main',first=world(local(tuesday,800)),{s,ask}=first
 const booking={...slot('g',tuesday,ground,'basketball','varsity',local(tuesday,780),local(tuesday,900),24,'qa'),peak:9}
 assert.equal(s.amend({receipt:'b',provider:'qa',expected:0,instant:local(tuesday,800),id:'g',booking}).status,'accepted')
 assert.equal(s.enterSession(ask('guest/A','g',local(tuesday,800),{role:'fan',ticket:true})).status,'accepted')
 const saved=JSON.parse(JSON.stringify(s.save()));s.stop()
 for(const back of [880,931]){
  let looked
  const next=world(local(tuesday,back),{saved,located:()=>looked})
  looked=false
  for(let i=0;i<3;i++){next.s.update();next.clock.step(1)}
  assert.equal(next.s.status().unverified,0)
  next.s.stop()
 }
})
