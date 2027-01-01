import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {roster,syncShift} from '../src/shifts.ts'
import {Walker} from '../src/physics.ts'
import {closing,nextSlot,Recovery} from '../src/recovery.ts'
import {collisionAid} from '../src/recovery.ts'
import {Encounters} from '../src/encounters.ts'
import {phys} from './world.mjs'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners} from '../src/things/player-activity-state/live.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {iso,key} from '../src/things/game-clock/calendar.ts'
const thu=Date.UTC(2026,11,17)/86400000
function fixture(today=thu){
 let text=null,m=840,buttons,lines,focused,nodes,draws=0
 const panel={dataset:{},querySelector:()=>focused,querySelectorAll:()=>nodes}
 const store={getItem:()=>text,setItem:(_,s)=>text=s}
 const c={p:new Walker(),state:new CityState(store),life:{visible:()=>true},crowd:{selected:[],phys:{current:{b:{id:43250611}}}},drive:{},devices:{},workDay:()=>today,
  clock:()=>m,setMinute:n=>m=n,setDay:n=>today=n,otherDuty:()=>false,notify:()=>{},panel,close(){this.open=false},show(a,b,list,page){
   draws++;lines=b;buttons=new Map(list);this.open=true;panel.dataset.page=page;focused=undefined
   nodes=list.map(c=>({dataset:{control:c[0]},key:c.field.key,focus(){focused=this}}))
  }}
 const h=new Recovery(c,()=>false,async()=>false)
 function act(label){h.page();assert.ok(buttons.has(label),label);return buttons.get(label)()}
 return {c,h,act,store,view:()=>({draws,lines,buttons,nodes,focused})}
}
for(const [role,id] of [['driver','lot/4'],['passenger','lot/4'],['passenger','train-0'],['passenger','bus-13'],['rider','cycle-1']]){
 test(`Phone Recovery explains blocked ${role} entry on ${id} and reopens after exit`,()=>{
  const {c,h,view}=fixture(),activity=c.activity=createActivity(),notices=[]
  registerOwners(activity)
  c.state.data.health={cause:'Fall',rest:10,walk:0,latest:h.now}
  const before=structuredClone(h.current)
  c.p.grounded=true
  c.otherDuty=()=>!!activity.read().support
  if(role==='driver')c.drive.car={parking:{key:id}}
  else activity.sync('transport',{support:{role,id}})
  c.notify=field=>{assert.equal(c.open,false);notices.push(field)}
  c.open=true;c.recovery()
  assert.equal(c.open,false)
  assert.equal(view().draws,0)
  assert.deepEqual(h.current,before)
  assert.equal(notices.length,1)
  for(const [locale,text] of [['en-CA','Get out of the vehicle or off your bike before opening Recovery.'],
   ['fr-CA','Sortez du véhicule ou descendez de votre vélo avant d’ouvrir Rétablissement.']]){
   const result=resolve(notices[0],locale)
   assert.equal(result.fallback,undefined)
   assert.equal(result.text,text)
  }
  c.drive.car=undefined
  activity.sync('transport',{support:null,seat:null})
  c.open=true;c.recovery()
  assert.equal(c.open,true)
  assert.equal(view().draws,1)
  assert.ok(view().buttons.has('Rest 10 min'))
  assert.equal(notices.length,1)
 })
}
test('Phone Recovery does not give vehicle guidance for an unrelated duty',()=>{
 const {c,h,view}=fixture()
 c.state.data.health={cause:'Slip',rest:0,walk:0,latest:h.now}
 c.otherDuty=()=>true
 c.notify=()=>assert.fail('unexpected vehicle guidance')
 c.open=true;c.recovery()
 assert.equal(c.open,false)
 assert.equal(view().draws,0)
})
test('ordinary jump and a hard drop have different consequences at three frame rates',()=>{
 for(const hz of [30,72,120])for(const height of [0,1,2]){
  const {c,h}=fixture(),p=c.p,x=-315.72619,z=-50.42456
  p.teleport(x,phys.height(x,z)+height,z,0)
  p.grounded=!height
  for(let i=0;i<hz*2;i++)p.tick(1/hz,{forward:0,right:0,jump:!height&&!i,run:false},0,phys)
  assert.equal(h.current?.cause,height===2?'Fall':undefined)
  if(height===2){
   for(let i=0;i<hz;i++)p.tick(1/hz,{forward:1,right:0,jump:true,jumpHeld:true,run:true},0,phys)
   assert.equal(p.pace,Infinity)
   assert.ok(z-p.z>3)
  }
 }
})
test('full walking and sprint speed and jumping straight after an injury',()=>{
 for(const cause of ['Fall','Slip'])for(const run of [false,true]){
  const {c,h}=fixture(),p=c.p,x=-315.72619,z=-50.42456
  const tick=(forward,jump=false)=>{
   const {x,z}=p
   p.tick(1/72,{forward,right:0,jump,run},Math.PI/2,phys)
   h.step(1/72,x,z)
  }
  p.teleport(x,phys.height(x,z)+(cause==='Fall'?2:0),z,Math.PI/2)
  if(cause==='Fall'){
   p.grounded=false
   for(let i=0;i<72&&!p.grounded;i++)tick(0)
  }else h.start(cause)
  for(let i=0;i<36;i++)tick(1)
  const before=p.x
  for(let i=0;i<18;i++)tick(1)
  assert.equal(h.current.cause,cause)
  assert.ok(Math.abs((before-p.x)*4-(run?5.8:1.93))<.01,cause+' '+p.speed)
  tick(1,true)
  assert.ok(!p.grounded&&p.vy>0)
 }
})
test('running and walking both count toward the 10 m of light activity',()=>{
 for(const speed of [1.93,5.8]){
  const {c,h,act}=fixture(),p=c.p
  h.start('Fall')
  for(let i=0;i<3;i++)act('Rest 10 min')
  let metres=0
  while(metres<9.9){const x=p.x;p.x+=speed/72;metres+=speed/72;h.step(1/72,x,p.z)}
  assert.ok(Math.abs(h.current.walk-metres)<1e-9,speed+' '+h.current.walk)
  for(let i=0;i<8;i++){const x=p.x;p.x+=speed/72;h.step(1/72,x,p.z)}
  assert.ok(h.current.walk>=10)
 }
})
test('sustained sprinting never starts recovery or warns the player',()=>{
 const {c,h}=fixture(),p=c.p
 c.notify=()=>assert.fail('Unexpected fatigue warning')
 for(let i=0;i<120*180;i++){
  p.elapsed+=1/120
  h.step(1/120,p.x-7/120,p.z)
 }
 assert.equal(h.current,undefined)
 assert.equal(p.pace,Infinity)
})
test('old exhaustion episodes are retired on load',()=>{
 const {c}=fixture()
 c.state.data.health={cause:'Exhaustion',latest:thu*1440,walk:0,rest:0}
 const h=new Recovery(c,()=>false,async()=>false)
 assert.equal(h.current,undefined)
 assert.equal(c.p.pace,Infinity)
})
test('appointment calendar respects phone pause, weekends, closures and shortened dates',()=>{
 assert.equal(nextSlot(thu,840),thu*1440+860)
 for(const n of [509,720,779,990,1260])assert.equal(nextSlot(thu,n),undefined)
 assert.equal(closing(thu+2),0)
 assert.equal(closing(thu+4),705)
 assert.equal(closing(thu+5),990)
 assert.equal(closing(thu+6),990)
 assert.equal(closing(thu+12),0)
 assert.equal(closing(thu+19),990)
 assert.equal(closing(thu+26),1170)
 assert.equal(closing(thu+60),0)
 assert.equal(closing(thu+61),990)
})
// Every day from the 2026 winter break to the 2028 one on which UW says its offices are closed.
// https://uwaterloo.ca/important-dates, read 31 December 2026
const published=['2027-02-15','2027-03-26','2027-05-24','2027-07-01','2027-07-02','2027-08-02','2027-09-06','2027-10-11',
 '2027-12-24','2027-12-27','2027-12-28','2027-12-29','2027-12-30','2027-12-31','2028-01-03']
test('the clinic takes no bookings on a weekday when UW is closed, and every other weekday it does',()=>{
 const shut=[]
 for(let day=key('2027-01-04');day<=key('2028-01-07');day++){
  const weekday=new Date(day*86400000).getUTCDay()
  if(!weekday||weekday===6){assert.equal(closing(day),0);continue}
  assert.equal(nextSlot(day,600)===undefined,closing(day)===0,iso(day))
  if(!closing(day))shut.push(iso(day))
 }
 assert.deepEqual(shut,published)
 // Later years have no published winter closure, but keep the statutory holidays.
 for(const date of ['2028-04-14','2028-07-01','2029-12-25','2031-01-01'])assert.equal(closing(key(date)),0,date)
})
for(const ticket of [undefined,18])test(`a saved holiday booking ${ticket?'with a ticket':'without a ticket'} lapses and can be made again the next day`,()=>{
 for(const date of ['2027-03-26','2027-05-24','2027-07-01','2027-09-06','2027-10-11']){
  const day=key(date),{c,h,act,store,view}=fixture(day),notices=[]
  c.notify=field=>notices.push(field.key)
  c.setMinute(610)
  c.state.data.health={cause:'Fall',rest:0,walk:0,latest:day*1440+610,slot:day*1440+620,...ticket&&{ticket}}
  h.restore();h.restore()
  const saved=new CityState(store).data.health
  assert.equal(saved.cause,'Fall')
  assert.deepEqual([saved.slot,saved.ticket],[undefined,undefined],date)
  assert.deepEqual(notices,['recovery.notice.appointment-missed-rebook-from-recovery'])
  h.page()
  assert.ok(view().lines.some(l=>l.key==='recovery.line.health-services-booking-closed'))
  assert.equal([...view().buttons.keys()].some(k=>String(k).startsWith('Book ')),false)
  // Good Friday and Canada Day are followed by other days off.
  let next=day+1
  while(!closing(next))next++
  c.setDay(next);act('Book 10:20')
  assert.equal(h.current.slot,next*1440+620)
  h.restore()
  assert.equal(h.current.slot,next*1440+620)
 }
})
test('interrupted contact, restored ticket, no second print and missed call',()=>{
 const {c,h,act,store}=fixture()
 h.start('Fall');act('Book 14:20')
 const point={x:0,y:0,z:0,radius:1.61,clinic:{}}
 assert.ok(c.life.checkIn(point));c.p.z=2
 assert.equal(point.clinic.contact(18),false)
 c.p.z=0;assert.ok(c.life.checkIn(point));assert.equal(point.clinic.contact(18),18)
 assert.equal(new CityState(store).data.health.ticket,18)
 assert.equal(c.life.checkIn(point),false)
 c.close();c.setMinute(871);h.restore()
 assert.equal(h.current.ticket,undefined)
 assert.equal(h.current.slot,undefined)
})
for(const [paid,meal,attended] of [[0,false],[240,false],[0,true],[0,false,3]])test(`Recovery shift reminder and shortcut: paid=${paid}, meal=${meal}, attended=${attended}`,()=>{
 const {c,h,view}=fixture(),returning=paid>0||meal||attended!==undefined,minute=meal?1111:paid?1080:840
 c.setMinute(minute)
 c.state.data.health={cause:'Fall',rest:0,walk:0,latest:h.now}
 const s=c.state.data.employment={...roster(thu,minute),phase:returning?'working':'booked',paid,meal,...attended===undefined?{}:{attended}}
 syncShift(c.state,{day:thu,minute,here:false,busy:false,people:[]})
 assert.equal(s.phase,'booked')
 const before=structuredClone(s)
 let opened=0
 c.shifts=()=>opened++
 c.recovery()
 const {lines,buttons}=view(),deadline='recovery.line.biryani-shift-sign-in-before-14-15',resume='recovery.line.resume-biryani-shift'
 assert.deepEqual(lines.filter(l=>l.key===deadline||l.key===resume).map(l=>l.key),[returning?resume:deadline])
 if(returning){
  const reminder=lines.find(l=>l.key===resume)
  for(const [locale,text] of [['en-CA','Sign back in at the biryani till to resume your shift.'],
   ['fr-CA','Pointez de nouveau à la caisse du biryani pour reprendre votre quart de travail.']]){
   const result=resolve(reminder,locale)
   assert.equal(result.fallback,undefined)
   assert.equal(result.text,text)
  }
 }
 buttons.get('Shifts')()
 assert.equal(opened,1)
 assert.deepEqual(s,before)
 assert.equal(c.clock(),minute)
})
function booked(ticket=false){
 const f=fixture(),{h,c,act}=f
 h.start('Fall');act('Book 14:20');c.setMinute(850)
 if(ticket){
  const q={x:-334.3295,y:.407,z:-54.38136,radius:1.61,clinic:{}}
  c.p.teleport(q.x,q.y,q.z,0)
  assert.ok(c.life.checkIn(q));assert.equal(q.clinic.contact(18),18)
 }
 h.restore();h.page()
 return f
}
for(const drawn of [false,true])test(`cancel the same appointment across a minute ${drawn?'after refresh':'before the next draw'}`,()=>{
 const {c,h,view,store}=booked(drawn)
 c.setMinute(851)
 if(drawn)h.restore()
 view().buttons.get('Cancel appointment')()
 assert.equal(c.open,false)
 const saved=new CityState(store).data.health
 assert.equal(saved.slot,undefined);assert.equal(saved.ticket,undefined)
})
test('Recovery refreshes the ticket at call time and expiry without refreshing unchanged frames',()=>{
 const {c,h,view}=booked(true)
 const before=view().draws
 view().nodes.find(n=>n.key==='recovery.button.cancel-appointment').focus()
 c.setMinute(864);h.restore();h.restore()
 assert.equal(view().draws,before+1)
 assert.ok(view().buttons.has('Wait until 14:25'))
 const ticket=()=>view().lines.find(l=>l.key==='recovery.line.ticket-ticket-value-time')
 assert.equal(ticket().args.value.literal,'One ahead')
 c.setMinute(865);h.restore()
 assert.equal(ticket().args.value.literal,'Your turn')
 assert.ok(view().buttons.has('Attend appointment · 10 min'))
 assert.equal(view().focused.key,'recovery.button.cancel-appointment')
 c.setMinute(870);h.restore()
 assert.equal(h.current.ticket,18)
 c.setMinute(871);h.restore();h.restore()
 assert.equal(view().draws,before+4)
 assert.equal(h.current.slot,undefined)
 assert.equal(ticket(),undefined)
 assert.equal(view().buttons.has('Cancel appointment'),false)
 assert.ok(view().buttons.has('Book 15:00'))
})
test('pre-draw stale booking and wait clicks refresh without applying the old time',()=>{
 const f=fixture()
 f.h.start('Fall');f.c.setMinute(850);f.h.page();f.c.setMinute(851)
 f.view().buttons.get('Book 14:20')()
 assert.ok(f.c.open);assert.equal(f.h.current.slot,undefined)
 assert.ok(f.view().buttons.has('Book 14:40'))
 const {c,h,view}=booked(true)
 c.setMinute(865);view().buttons.get('Wait until 14:25')()
 assert.ok(c.open);assert.equal(c.clock(),865);assert.equal(h.current.seen,undefined)
 assert.ok(view().buttons.has('Attend appointment · 10 min'))
})
test('a stale cancellation cannot clear a replacement booking or bypass expiry',()=>{
 const {c,h,view}=booked()
 c.setMinute(851);h.current.slot=thu*1440+880
 view().buttons.get('Cancel appointment')()
 assert.ok(c.open);assert.equal(h.current.slot,thu*1440+880)
 c.setMinute(891);view().buttons.get('Cancel appointment')()
 assert.ok(c.open);assert.equal(h.current.slot,undefined)
 assert.equal(view().buttons.has('Cancel appointment'),false)
})
for(const closed of [true,false])test(`Recovery leaves a ${closed?'closed':'replaced'} panel alone`,()=>{
 const {c,h,view}=booked(),before=view()
 if(closed)c.close();else c.panel.dataset.page='Wallet'
 c.setMinute(851);h.restore();before.buttons.get('Cancel appointment')()
 assert.equal(view().draws,before.draws);assert.equal(c.open,!closed)
 assert.equal(h.current.slot,thu*1440+860)
 if(!closed)assert.equal(c.panel.dataset.page,'Wallet')
})
test('a completed ride home stays used after reload when the clock refuses the wait',async()=>{
 const {c,h,act,store}=fixture()
 h.start('Fall')
 h.ride=async()=>true
 c.waitUntil=()=>false
 act('Ask for a ride to MKV · 15 min')
 await new Promise(setImmediate)
 assert.equal(c.clock(),840)
 assert.equal(h.current.home,true)
 assert.equal(new CityState(store).data.health.home,true)
})
test('failed lift home keeps the origin, clock, ownership, cash and inventory. Setback resets walking',async()=>{
 const {c,h,act}=fixture(),d=c.state.data
 d.keys.push('bike');d.item={type:'coffee',left:3,stolen:false}
 h.start('Fall');act('Ask for a ride to MKV · 15 min')
 await new Promise(setImmediate)
 assert.equal(c.clock(),840);assert.equal(c.p.x,0);assert.equal(h.current.home,undefined)
 assert.equal(d.cash,45);assert.equal(d.item.left,3);assert.deepEqual(d.keys,['bike'])
 for(let i=0;i<3;i++)act('Rest 10 min')
 assert.equal(c.p.pace,Infinity)
 h.start('Fall');assert.equal(h.current.rest,0);assert.equal(c.p.pace,Infinity)
})
test('only a witnessed nonfatal down prompts help and the driver remains mobile',()=>{
 for(const force of [0,2,6,30])for(const visible of [true,false]){
  const {c}=fixture(),e=new Encounters()
  const resident=id=>({id,x:id,y:0,z:0,a:0,action:'walk',actor:{person:{group:{visible:true}}}})
  const victim=resident(2),helper=resident(3)
  c.life.visible=()=>visible;c.witnesses=()=>visible?[3]:[]
  c.crowd={selected:[victim,helper],phys,encounters:e}
  const hit=()=>{
   const f=e.vehicleHit(victim,1,force,0)
   if(f)collisionAid(c,victim,f)
   return !!f
  }
  assert.equal(hit(),force>0);assert.equal(hit(),false)
  assert.equal(c.state.data.history.some(s=>s.includes('called for help')),visible&&force===6)
  assert.equal(c.state.data.health,undefined);assert.equal(c.p.pace,Infinity)
 }
})
test('a dry turn or straight sprint on snow is safe, changed direction on snow causes a slip',()=>{
 for(const snow of [true,false]){
  const {c,h}=fixture(),p=c.p
  h.snowy=()=>snow
  p.teleport(-315.72619,0,-50.42456,0)
  h.step(.1,p.x-.4,p.z);h.step(.1,p.x-.4,p.z)
  assert.equal(h.current,undefined)
  h.step(.1,p.x,p.z+.4)
  assert.equal(h.current?.cause,snow?'Slip':undefined)
 }
})
test('no number after closing or after leaving the building before contact',()=>{
 const {c,h,act}=fixture()
 c.setMinute(1260)
 assert.equal(c.life.checkIn({clinic:{}}),false)
 c.setMinute(840);h.start('Fall');act('Book 14:20')
 const q={x:0,y:0,z:0,clinic:{},radius:1.61}
 assert.ok(c.life.checkIn(q))
 c.crowd.phys.current=undefined
 assert.equal(q.clinic.contact(13),false)
 assert.equal(h.current.ticket,undefined)
})
