// Recovery on the shipped clock, save store and damage model. Only the scene, the panel and the household are stand-ins.
import test from 'node:test'
import assert from 'node:assert/strict'
import {CityState} from '../src/city-state.ts'
import {Encounters} from '../src/encounters.ts'
import {start} from '../src/household.ts'
import {Walker} from '../src/physics.ts'
import {Recovery} from '../src/recovery.ts'
import damage from '../src/things/damage-model/thing.ts'
import {accepts} from '../src/things/game-clock/index.ts'
import {install} from '../src/things/game-clock/live.ts'
import {instant} from '../src/things/game-clock/owners.ts'
import {key} from '../src/things/game-clock/calendar.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {createStore} from '../src/things/save-state/store.ts'

const tuesday=key('2027-01-05')
const reception={x:-334.3295,y:.407,z:-54.38136}
const attend='Attend appointment · 10 min',ride='Ask for a ride to MKV · 15 min'
function play(t,{rows=new Map(),day=tuesday,minute=600,second=0,lift=async()=>true}={}){
  const storage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)}
  const clockEntry={id:'game-clock',version:1,accepts}
  const store=createStore([clockEntry,damage],()=>storage)
  const end=new AbortController(),cleanup=[],handlers=new Map(),notices=[]
  t.after(()=>{for(const fn of cleanup.reverse())fn();end.abort()})
  const saves=store.connect(end.signal),p=new Walker(),encounters=new Encounters()
  const people={selected:[],encounters,phys:{current:{b:{id:43250611}}}}
  const panel={dataset:{},querySelector:()=>null,querySelectorAll:()=>[]}
  let lines=[],buttons=new Map()
  const city={p,state:new CityState(storage),life:{visible:()=>true},crowd:people,drive:{},devices:{},workers:[],panel,
    atTill:()=>false,otherDuty:()=>false,drop(){},refreshClock(){},notify:field=>notices.push(field),
    close(){this.open=false;delete panel.dataset.page},
    show(_,body,list,page){lines=body;buttons=new Map(list);this.open=true;panel.dataset.page=page}}
  const ctx=(id,get)=>({id,city,player:p,people,controls:{},clock:{},saved:store.read(id)?.data,signal:end.signal,
    onCleanup:fn=>cleanup.push(fn),get})
  const local={year:2027,month:1,day:5,minute,dayOfWeek:2}
  const homes={s:start(local),ownsSave:()=>true,save:()=>true,guard:{canSave:()=>true}}
  const live=install({...ctx('game-clock',()=>saves),checkpoint:()=>store.write('game-clock',{version:1,data:live.save()})},
    {homes,weather:{choice:{},value:{storm:false},project(){},set(){}},transit:{trains:[],syncTime(){}},refresh(){}},
    instant(day*1440+minute)+second*1000)
  live.service.participate('test',{snapshot:()=>({}),nextBoundary:()=>null,advance(){},reduce(){},validate:()=>city.clockFault!==true,
    commit(){},restore(){}})
  city.clock=()=>live.service.now().minute
  city.workDay=()=>live.service.now().dayKey
  const recovery=new Recovery(city,()=>true,lift)
  const solver={on(name,fn){handlers.set(name,fn);return ()=>handlers.delete(name)},read:h=>({mass:h.owner==='cars'?1300:5})}
  const services={'game-clock':live.service,'save-state':saves,'physics-and-ragdoll':solver}
  const instance=damage.setup({...ctx(damage.id,id=>services[id]),
    checkpoint:()=>store.write(damage.id,{version:damage.version,data:instance.save()})})
  const game={city,recovery,notices,rows,store,people,handlers,model:instance.service,
    get minute(){return Math.floor(city.clock())},
    get lines(){return lines.map(l=>resolve(l,'en-CA').text)},
    get buttons(){return [...buttons.keys()]},
    body:()=>instance.service.readBody(),
    frame(dt=.1){
      p.elapsed+=dt
      live.begin(dt,false);city.advanceDamage(dt);recovery.restore();instance.update({dt})
    },
    run(seconds){for(let i=0;i<Math.round(seconds*10);i++)game.frame()},
    until:stamp=>assert.ok(city.waitUntil(stamp,'clinic')),
    open(){city.recovery();assert.ok(city.open);return game},
    press(label){assert.ok(buttons.has(label),label+' not in '+game.buttons);return buttons.get(label)()},
    offers:prefix=>game.buttons.some(b=>b.startsWith(prefix)),
    ticket(){
      const q={...reception,radius:1.61,clinic:{}}
      assert.ok(city.life.checkIn(q));assert.equal(q.clinic.contact(18),18)
    },
    said:locale=>resolve(notices.at(-1),locale)}
  p.teleport(reception.x,reception.y,reception.z,0);p.grounded=true
  return game
}
// Booked for 10:20, called at 10:25.
function called(t,options){
  const g=play(t,options)
  g.recovery.start('Slip')
  g.open().press('Book 10:20');g.ticket()
  g.until(tuesday*1440+625)
  return g
}
function visited(t,options){
  const g=called(t,options)
  g.open().press(attend)
  assert.equal(g.recovery.current.seen,true)
  assert.ok(g.body().wounds.every(w=>w.care===4))
  g.run(7)
  return g
}
const at=({x,y,z})=>({id:7,x:x+.6,y,z})
const injuries={
  car:g=>g.handlers.get('impact')({episode:'car/1',step:1,substep:0,a:{owner:'rig/Head',id:'player'},b:{owner:'cars',id:'4'},closing:5,
    point:[0,1,0],normal:[-1,0,0],parts:[['Head','body']]}),
  punch:g=>assert.ok(g.people.encounters.damage(g.city.p.elapsed,at(g.city.p),g.city.p)),
  bite:g=>assert.ok(g.people.encounters.damage(g.city.p.elapsed,at(g.city.p),g.city.p,true)),
  fall:g=>g.city.p.hardLanding(10,8),
  slip:g=>g.recovery.start('Slip'),
  // Reported to the damage model alone, without Recovery's own slip.
  ice:g=>assert.ok(g.model.contact('player','ice','slip',{zone:'rightLeg'}))
}
function hurt(g,how){
  const before=g.model.hp
  injuries[how](g)
  assert.ok(g.model.hp<before,how)
  assert.ok(g.body().wounds.some(w=>w.care===1),how)
  g.run(8)
}
for(const how of Object.keys(injuries)){
  test(`a ${how} injury after a finished clinic visit can be booked and treated`,t=>{
    const g=visited(t)
    hurt(g,how)
    g.open()
    assert.equal(g.lines.includes('Clinic visit complete'),false)
    assert.ok(g.offers(ride))
    const book=g.buttons.find(b=>b.startsWith('Book '))
    assert.ok(book,g.buttons.join())
    g.press(book)
    assert.equal(g.recovery.current.slot,tuesday*1440+660)
    g.until(tuesday*1440+650);g.ticket();g.until(tuesday*1440+665)
    const hp=g.model.hp
    g.open().press(attend)
    assert.equal(g.recovery.current.seen,true)
    assert.ok(g.body().wounds.every(w=>w.care===4))
    assert.equal(g.model.hp,Math.min(100,hp+40))
    assert.ok(g.open().lines.includes('Clinic visit complete'))
    assert.equal(g.offers('Book '),false)
  })
  for(const ticket of [false,true])test(`a ${how} injury leaves a visit still to come alone, ${ticket?'with':'without'} a ticket`,t=>{
    const g=play(t)
    g.recovery.start('Slip')
    g.open().press('Book 10:20')
    if(ticket)g.ticket()
    const h=g.recovery.current,before=structuredClone(h)
    hurt(g,how)
    g.open()
    assert.equal(g.recovery.current,h)
    assert.deepEqual({...h,latest:0},{...before,latest:0})
    assert.ok(g.offers('Cancel appointment'))
    assert.equal(g.offers('Book '),false)
  })
  test(`a save with a ${how} injury behind a finished visit offers a booking once loaded`,t=>{
    const g=visited(t)
    g.open().press('Rest 10 min')
    // What the game stored before this was fixed: the old visit is kept next to the new wound.
    const visit=structuredClone(g.recovery.current)
    hurt(g,how)
    g.city.state.data.health=visit
    g.city.state.save();g.model.advance(0);g.store.write(damage.id,{version:damage.version,data:g.model.save()})
    const next=play(t,{rows:g.rows})
    assert.deepEqual([next.recovery.current.seen,next.recovery.current.rest],[true,10])
    next.open()
    assert.ok(next.offers('Book '),next.buttons.join())
    assert.equal(next.recovery.current.seen,undefined)
  })
}
test('a finished visit stays finished while its own wounds heal',t=>{
  const g=visited(t)
  g.open().press('Rest 10 min')
  const h=g.recovery.current
  for(const minute of [700,900,1300]){
    g.until(tuesday*1440+minute);g.open()
    assert.equal(g.recovery.current,h)
    assert.equal(h.rest,10)
    assert.ok(g.lines.includes('Clinic visit complete'))
    assert.equal(g.offers('Book '),false)
  }
})
for(const how of ['punch','bite','car'])test(`a ${how} injury after a finished visit can still be booked when its wound has healed but health is low`,t=>{
  const g=visited(t),other=play(t,{minute:635})
  for(const x of [g,other]){
    hurt(x,how)
    assert.ok(x.city.elapse(48*60,'clinic'));x.frame()
    assert.equal(x.body().wounds.length,0)
    assert.ok(x.model.hp<100)
    x.open()
  }
  assert.ok(g.offers('Book '),g.buttons.join())
  // The same page as for someone who never went to the clinic.
  assert.deepEqual([g.lines,g.buttons],[other.lines,other.buttons])
})
test('one visit treats every wound, and the same injury gets no second booking while they heal',t=>{
  const g=play(t),zones=['head','torso','leftArm','rightArm','leftLeg']
  for(const zone of zones){g.model.contact('player','x','explicit',{zone,dose:15});g.run(8)}
  assert.equal(g.body().wounds.length,5)
  g.open().press('Book 10:20');g.ticket();g.until(tuesday*1440+625)
  g.open().press(attend)
  assert.ok(g.body().wounds.every(w=>w.care===4))
  const visit=g.recovery.current,hp=g.model.hp
  assert.ok(hp<100)
  let checks=0
  for(;;){
    assert.ok(g.city.elapse(30,'clinic'));g.frame()
    if(!g.body().wounds.length)break
    g.open();checks++
    assert.equal(g.recovery.current,visit)
    assert.ok(g.lines.includes('Clinic visit complete'));assert.equal(g.offers('Book '),false)
  }
  assert.equal(checks,23)
  assert.equal(g.model.hp,hp)
})
for(const [known,key] of [[false,'connections.notice.save-conflict'],[true,'interaction.house.reload']])test(`a visit stopped by another tab leaves the clock to say why, ${known?'after an earlier warning':'the first time'}`,t=>{
  const g=called(t),other=play(t,{rows:g.rows})
  assert.ok(other.city.elapse(1,'clinic'))
  if(known)assert.equal(g.city.elapse(1,'clinic'),false)
  g.open();g.notices.length=0
  const hp=g.model.hp
  g.press(attend)
  assert.equal(g.city.open,false)
  assert.deepEqual(g.notices.map(n=>n.key),[key])
  assert.equal(g.recovery.current.seen,undefined);assert.equal(g.model.hp,hp)
})
test('Attend gives the care once, however long the page has been open',t=>{
  let healed=0
  for(const second of [0,13,26,40,53])for(const wait of [1,16,31,46])for(const dwell of [0,3,8,14,25]){
    const label=[second,wait,dwell].join('/')
    const g=called(t,{second})
    g.run(wait);g.open()
    const revision=g.body().revision
    g.run(dwell)
    if(g.body().revision!==revision)healed++
    const from=g.minute,hp=g.model.hp,press=()=>g.press(attend)
    press()
    assert.equal(g.recovery.current.seen,true,label)
    assert.equal(g.minute,from+10,label)
    assert.equal(g.model.hp,Math.min(100,hp+40),label)
    assert.ok(g.body().wounds.every(w=>w.care===4),label)
    const after=g.body()
    press();press()
    assert.equal(g.minute,from+10,label)
    assert.deepEqual(g.body(),after,label)
    assert.equal(g.open().offers('Attend'),false)
  }
  assert.ok(healed>5,'the wound healed between drawing and pressing in '+healed+' cases')
})
test('Attend still works when the minute turns before the page is redrawn',t=>{
  const g=called(t)
  g.open();g.until(tuesday*1440+626)
  g.press(attend)
  assert.equal(g.recovery.current.seen,true)
  assert.equal(g.minute,636)
})
test('Attend after the ticket lapses says the appointment was missed',t=>{
  const g=called(t)
  g.open()
  // No frame has run since the wait, so the old button is still on screen.
  g.until(tuesday*1440+631)
  g.press(attend)
  assert.equal(g.minute,631)
  assert.equal(g.city.open,false)
  assert.equal(g.said('en-CA').text,'Appointment missed · Rebook from Recovery')
  assert.ok(g.open().offers('Book 11:00'))
  assert.equal(g.body().wounds[0].care,1)
})
test('Attend away from reception says to go back',t=>{
  const g=called(t),{p}=g.city
  g.open();p.x+=20;g.press(attend)
  assert.equal(g.minute,625)
  assert.ok(g.city.open);assert.ok(g.lines.includes('Return to reception'))
  p.x-=20;g.open().press(attend)
  assert.equal(g.recovery.current.seen,true)
})
for(const reason of ['clock','activity'])test(`Attend refused by the ${reason} gives the reason and can be tried again`,t=>{
  const g=called(t),hp=g.model.hp
  g.open()
  if(reason==='clock')g.city.clockFault=true
  else Object.assign(g.city,{activity:{read:()=>({})},allows:()=>false})
  g.press(attend)
  assert.equal(g.city.open,false)
  assert.equal(g.minute,625);assert.equal(g.model.hp,hp)
  assert.equal(g.recovery.current.seen,undefined);assert.equal(g.recovery.current.ticket,18)
  for(const [locale,text] of [['en-CA','Appointment not completed · Finish what you’re doing, then try again'],
    ['fr-CA','Rendez-vous non terminé · Terminez ce que vous faites, puis réessayez']]){
    assert.equal(g.said(locale).fallback,undefined)
    assert.equal(g.said(locale).text,text)
  }
  g.city.clockFault=false;g.city.allows=()=>true
  g.open().press(attend)
  assert.equal(g.recovery.current.seen,true)
  assert.equal(g.model.hp,Math.min(100,hp+40))
})
test('rest and the ride carry on across midnight',async t=>{
  for(const minute of [1429,1430,1439]){
    const g=play(t,{minute})
    g.recovery.start('Slip')
    const hp=g.model.hp
    g.open().press('Rest 10 min')
    assert.deepEqual([g.city.workDay(),g.minute],[tuesday+Math.floor((minute+10)/1440),(minute+10)%1440])
    assert.equal(g.recovery.current.rest,10)
    assert.equal(g.model.hp,Math.min(100,hp+10))
  }
  for(const minute of [1424,1425,1439]){
    const g=play(t,{minute})
    g.recovery.start('Slip');g.open().press(ride)
    await new Promise(setImmediate)
    assert.deepEqual([g.city.workDay(),g.minute],[tuesday+Math.floor((minute+15)/1440),(minute+15)%1440])
    assert.equal(g.recovery.current.home,true)
  }
  const g=play(t,{minute:1380})
  g.recovery.start('Slip')
  for(let i=0;i<3;i++)g.open().press('Rest 10 min')
  assert.equal(g.minute,1410)
  g.open().press('Rest 30 min')
  assert.deepEqual([g.city.workDay(),g.minute],[tuesday+1,0])
  // The second half hour lands on the new day and completes the plan.
  g.open().press('Rest 30 min')
  g.recovery.current.walk=10
  assert.ok(g.open().offers('Resume activity'))
})
test('Recovery says care is complete only when nothing is left to treat',t=>{
  const finish=g=>{
    for(let i=0;i<3;i++)g.open().press('Rest 10 min')
    g.recovery.current.walk=10
    for(let i=0;i<2;i++)g.open().press('Rest 30 min')
    g.open().press('Resume activity')
    assert.equal(g.recovery.current,undefined)
  }
  const hurtStill=play(t)
  hurtStill.recovery.start('Slip');finish(hurtStill)
  assert.equal(hurtStill.model.needsCare,true)
  for(const [locale,text] of [['en-CA','Rest complete · Not fully healed'],['fr-CA','Repos terminé · Guérison incomplète']]){
    assert.equal(hurtStill.said(locale).fallback,undefined)
    assert.equal(hurtStill.said(locale).text,text)
  }
  assert.equal(hurtStill.city.state.data.history.some(s=>s.includes('Care complete')),false)
  const well=play(t)
  well.recovery.start('Slip')
  well.until((tuesday+3)*1440+600)
  // Two days heal the bruise and the first rest restores the last points.
  finish(well)
  assert.equal(well.model.needsCare,false)
  assert.equal(well.said('en-CA').text,'Care complete')
  assert.ok(well.city.state.data.history[0].includes('Care complete'))
})
