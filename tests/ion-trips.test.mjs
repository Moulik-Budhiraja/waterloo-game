// Real trains, timetable, crossings and rider state. Only drawing is skipped.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import ts from 'typescript'
import {MeshBasicMaterial} from 'three'
import {phys,plan,site} from './world.mjs'
import {Transit} from '../src/transit.ts'
import {Shift} from '../src/ion.ts'
import {rail} from '../src/ion-day.ts'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {local} from '../src/geo.ts'
import {cars,deck} from '../src/light-rail.ts'
import {crossings} from '../src/rail-line.ts'
import {reader13,boardingFloor} from '../src/terminal-plan.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {iso,serviceInstant} from '../src/things/game-clock/calendar.ts'
import {createActivity} from '../src/things/player-activity-state/index.ts'
import {registerOwners,reconcile} from '../src/things/player-activity-state/live.ts'
import {literal,ref,resolve} from '../src/things/localized-text-system/index.ts'
import {english} from '../src/things/localized-text-system/screen.ts'
import {label} from '../src/things/localized-text-system/city.ts'

// Run one function of the page's own start-up code with its surroundings replaced.
const page=ts.createSourceFile('main.ts',readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true)
function fromMain(name,env){
  let found
  const visit=node=>{
    if(ts.isFunctionDeclaration(node)&&node.name?.text===name)found=node
    else ts.forEachChild(node,visit)
  }
  visit(page)
  assert.ok(found,name+' is no longer in main.ts')
  const code=ts.transpileModule(found.getText(page),{compilerOptions:{target:ts.ScriptTarget.ESNext}}).outputText
  return new Function('env','with(env){'+code+';return '+name+'}')(env)
}

const afternoon=serviceInstant('2026-12-28',13*3600+14*60)
// A page load. Only the city record and the clock outlive a reload.
function load(instant=afternoon,saved={cash:20}){
  const world=new Physics(plan);world.outdoor=phys.outdoor
  const shift=new Shift(),clock=createClock(instant),p=new Walker(),chase=new Chase()
  shift.connect({data:saved,record(){}})
  const transit=new Transit(world,site.tracks,{walls:new MeshBasicMaterial()},undefined,shift)
  for(const t of transit.trains)t.updateView=()=>{}
  p.teleport(70,phys.height(70,60),60,0)
  function publish(jump=false){
    const now=clock.now(),day=clock.serviceInstant(now.date,0),before=clock.serviceInstant(iso(now.dayKey-1),0)
    transit.syncTime((now.instant-day)/1000,now.dayKey,jump,(now.instant-before)/1000)
  }
  publish(true)
  function tick(dt=.1){
    clock.step(dt);publish()
    shift.people=[p]
    transit.tick(dt,p,chase)
    shift.platform(p)
  }
  const until=(done,dt)=>{
    for(let i=0;i<40000;i++){if(done())return;tick(dt)}
    assert.fail('the train never got there')
  }
  const placeName=fromMain('placeName',{pets:{statusText(){}},response:{statusText(){}},scenario:null,shift,transit,p,chase,english,
    rooms:{title:()=>''},stops:{petro:[0,0,0,0,1e6,0,1e6]},homes:{onLester:()=>false},
    districts:{title:()=>'Ring Road'}})
  return {shift,transit,clock,p,tick,until,
    south:transit.trains.find(t=>t.path.south),north:transit.trains.find(t=>!t.path.south),
    title:()=>placeName(()=>{}),french:()=>resolve(transit.titleText(),'fr-CA').text,
    reload:()=>load(clock.now().instant,structuredClone(saved)),
    skip(hours){
      assert.equal(clock.skip({owner:'game',id:String(clock.now().instant),reason:'manual',durationMs:hours*3600000}).status,'complete')
      publish(true)
    },
    run(seconds,each,dt=.1){for(let t=0;t<seconds;t+=dt){tick(dt);each?.(dt)}},
    // Stand in the second car, v metres from its centre line towards the open doors.
    board(t,v=0){
      const q=t.poses[1],[x,z]=local(q.x,q.z,q.a,v?cars[1].door:0,-t.dir*v)
      p.teleport(x,q.y+deck,z,q.a)
    },
    leave(t){
      const q=t.poses[1],[x,z]=local(q.x,q.z,q.a,cars[1].door,-t.dir*2.6)
      p.teleport(x,world.height(x,z),z,q.a)
    }}
}
const open=(t,at)=>()=>t.state.at===at&&t.state.open===1
const index=name=>crossings.findIndex(c=>c.name===name)
const shut=(g,t,i)=>{let seconds=0;return {count(dt){if(t.approaching(i))seconds+=dt},get seconds(){return seconds}}}

test('stepping off at Laurier gives the place names back at once, and days later',t=>{
  let g=load()
  t.after(()=>g.clock.stop())
  assert.equal(g.title(),'Ring Road')
  g.until(open(g.south,0))
  g.board(g.south);g.tick()
  assert.match(g.title(),/^13:\d\d · Exit at Laurier$/)
  g.until(()=>g.south.state.speed>8)
  assert.match(g.title(),/^13:\d\d · Exit at Laurier$/)

  // Reloading between stations starts the player on foot, with no ride to describe.
  const again=g.reload()
  again.tick()
  assert.equal(again.title(),'Ring Road')
  again.clock.stop()

  g.until(open(g.south,1))
  g.leave(g.south);g.tick()
  assert.equal(g.title(),'Ring Road')
  g.p.teleport(70,phys.height(70,60),60,0)
  g.run(300)
  assert.equal(g.title(),'Ring Road')
  g.skip(72);g.tick()
  assert.equal(g.title(),'Ring Road')

  const reloaded=g.reload()
  g.clock.stop();g=reloaded
  g.tick()
  assert.equal(g.title(),'Ring Road')
})

// Ride south, then back north, and step off at UW.
function roundTrip(g){
  g.until(open(g.south,0))
  g.board(g.south);g.tick()
  g.until(open(g.south,1))
  g.leave(g.south);g.tick()
  g.until(open(g.north,1))
  g.board(g.north);g.tick()
  assert.match(g.title(),/ · Exit at UW$/)
  g.until(open(g.north,0))
  g.leave(g.north);g.tick()
  assert.equal(g.shift.resident.stage,4)
}

test('the return to UW names the connecting bus until that bus has gone',t=>{
  const g=load()
  t.after(()=>g.clock.stop())
  roundTrip(g)
  const bus=g.shift.connection()
  assert.ok(bus.time>=g.shift.resident.ready)
  const advice=new RegExp('^\\d\\d:\\d\\d · 13 · Bay 3 · '+new Date(bus.time*1000).toISOString().slice(11,16)+'$')
  assert.match(g.title(),advice)

  const again=g.reload()
  again.tick()
  assert.equal(again.title(),'Ring Road')
  again.clock.stop()

  g.p.teleport(70,phys.height(70,60),60,0)
  g.run(bus.time-g.shift.now-2)
  assert.match(g.title(),advice)
  g.run(4)
  assert.equal(g.title(),'Ring Road')
  g.skip(72);g.tick()
  assert.equal(g.title(),'Ring Road')
})

test('after the last Route 13 the banner says so for five minutes, on a 24-hour clock',()=>{
  const shift=new Shift(),north=rail[1].find(c=>c[3]>86400)
  Object.assign(shift.resident,{stage:3,trip:north[0]})
  shift.now=north[3]
  shift.ride({side:1,call:north,state:{at:0,open:1},arrived:north[3]},false)
  const time=new Date(north[3]*1000).toISOString().slice(11,16)
  assert.match(time,/^00:/)
  assert.equal(shift.title(),time+' · No more 13 trips')
  assert.ok(shift.tripText())
  shift.now=north[3]+301
  assert.equal(shift.tripText(),undefined)
})

for(const [side,last,crossing,name] of [['north',0,'Transit Plaza','University of Waterloo'],['south',1,'Laurel Trail','Laurier – Waterloo Park']])
test(`a rider who stays at the last stop ${side}bound reads why, and ${crossing} stays open`,t=>{
  const g=load(),train=g[side],i=index(crossing)
  t.after(()=>g.clock.stop())
  g.until(open(train,last))
  g.board(train);g.tick()
  const sign='ION   •   Last stop · Exit at '+name
  assert.equal(g.title(),sign)
  assert.equal(g.french(),'ION   •   Terminus · Descendre à '+name)

  const waiting=shut(g,train,i)
  let moved=false
  g.run(720,dt=>{waiting.count(dt);moved||=train.state.at!==last||train.state.open<1})
  assert.equal(moved,false,'the train waits with its doors open')
  assert.equal(g.title(),sign)
  assert.ok(waiting.seconds<1,`${crossing} was closed for ${waiting.seconds.toFixed(0)} of 720 s`)
  assert.equal(g.transit.closed(i),false)

  // A reload puts the player on foot. That train must not still be waiting for them.
  const again=g.reload(),twin=again[side],loaded=shut(again,twin,i)
  again.run(720,loaded.count)
  assert.ok(loaded.seconds<120,`${crossing} was closed for ${loaded.seconds.toFixed(0)} of 720 s after a reload`)
  assert.equal(again.title(),'Ring Road')
  again.clock.stop()

  // Once the rider steps off, the gates get their whole warning before the train moves.
  g.leave(train);g.tick()
  assert.equal(g.title(),'Ring Road')
  let warned=0
  g.until(()=>{if(train.approaching(i))warned+=.1;return train.state.speed>0})
  assert.ok(warned>8.5&&warned<12,`${warned.toFixed(1)} s of warning`)
  assert.equal(g.transit.lights[i].progress,1,'the gates are down before the train moves')
})

test('walking through the doors during the warning does not lift the gates',t=>{
  const g=load(),train=g.north,i=index('Transit Plaza')
  t.after(()=>g.clock.stop())
  g.until(open(train,0))
  g.until(()=>g.transit.lights[i].progress===1)
  g.board(train,1.2)
  g.run(1,()=>assert.ok(train.approaching(i)))
  g.leave(train)
  g.until(()=>{assert.ok(train.state.at<0||train.approaching(i));return train.state.at<0})
})

function mapTravel(moving,support){
  const activity=createActivity(),notices=[],page={paused:true}
  registerOwners(activity)
  activity.sync('map',{focus:{owner:'map',page:'map'}})
  const travel=fromMain('travel',{detained:()=>false,travelling:false,fleet:{moving:support?.id==='fleet'},places:[],homes:{},
    controls:{activity,reconcile:()=>reconcile(activity,support,undefined,undefined,{moving:moving()},'free')},
    get paused(){return page.paused},toggle(){page.paused=!page.paused;activity.sync('map',{focus:page.paused?{owner:'map',page:'map'}:null})},
    city:{notify:text=>notices.push(text),state:{data:{}}},words:label,
    document:{body:{classList:{contains:()=>true}}},leadBlocksTravel:()=>false,pets:{s:{}},life:{},
    // The first thing a journey does once it may begin.
    closeWeather(){throw new Error('departed')}})
  return {notices,page,click:()=>travel(0,{x:1,z:2,yaw:0,pitch:0})}
}

test('choosing a place on the map between stations says why nothing happens and what to do',async t=>{
  const g=load(),train=g.south,ride=()=>mapTravel(()=>!!(train.boarded&&train.state.speed),{role:'passenger',id:'train-0'})
  t.after(()=>g.clock.stop())
  g.until(open(train,0))
  g.board(train);g.tick()
  await assert.rejects(ride().click(),/departed/,'a train standing at a platform still lets the map work')
  g.until(()=>train.state.speed>8)
  const map=ride()
  await map.click()
  assert.equal(map.notices.length,1)
  assert.equal(resolve(map.notices[0],'en-CA').text,'You can’t fast travel while moving. Wait for the next stop or pull over, then open the map again.')
  assert.equal(resolve(map.notices[0],'fr-CA').text,'Déplacement rapide impossible en mouvement. Attendez le prochain arrêt ou arrêtez-vous, puis rouvrez la carte.')
  assert.equal(map.page.paused,false,'the map closes, or the train would never reach the stop')

  // Reloading mid-ride starts on foot, where the same click departs.
  const again=g.reload()
  again.tick()
  await assert.rejects(mapTravel(()=>again.transit.trains.some(t=>t.boarded&&t.state.speed)).click(),/departed/)
  again.clock.stop()
  g.until(open(train,1))
  await assert.rejects(ride().click(),/departed/)
})

for(const support of [{role:'rider',id:'cycle-0'},{role:'driver',id:'traffic',seat:'driver'},{role:'passenger',id:'fleet'}])
test(`the map explains itself on a moving ${support.id}`,async()=>{
  const map=mapTravel(()=>true,support)
  await map.click()
  assert.deepEqual(map.notices.map(n=>n.key),['main.notice.travel-while-moving'])
})

test('a Route 13 that leaves inside the five-minute wait can be tapped once aboard',t=>{
  const g=load()
  t.after(()=>g.clock.stop())
  const {shift}=g,[x,z]=reader13(),p={x,z,y:boardingFloor(x,z)},arrived=8*3600+14*60+40
  const rows=[{id:1,time:arrived+140},{id:2,time:arrived+2060}]
  const network={id:1,rows,distance:0,open:true,admit:false}
  Object.assign(shift.resident,{stage:3,trip:rail[1][0][0]})
  shift.now=arrived;shift.network=network
  shift.ride({side:1,call:rail[1][0],state:{at:0,open:1},arrived},false)
  assert.equal(shift.title(),'08:14 · 13 · Bay 3 · 08:49','on foot, the advice allows five minutes to walk over')
  shift.platform(p)
  assert.equal(shift.aboard,0)
  assert.equal(shift.title(),'08:14 · Wait outside · 08:49','a bus that is not boarding still says to wait')

  shift.platform({x:0,y:0,z:0})
  network.admit=true;shift.now=arrived+120
  assert.ok(shift.now<shift.resident.ready)
  shift.platform(p)
  assert.equal(shift.aboard,1)
  assert.ok(shift.offer(p),'the reader takes the pass')
  assert.equal(shift.title(),'08:16 · 13 · Bay 3 · 08:17')

  // Nobody keeps a seat across a reload, and a new rider has no transfer to tap.
  const again=g.reload()
  assert.equal(again.shift.tripText(),undefined)
  again.shift.network={...network}
  again.shift.now=shift.now
  again.shift.platform(p)
  assert.equal(again.shift.title(),'08:16 · 13 · The Boardwalk','boarding without an ION ride names the bus, not a train')
  assert.equal(again.shift.offer(p),undefined)
  again.clock.stop()

  assert.equal(shift.act(p),true)
  assert.equal(shift.resident.ticket,1)
  assert.equal(shift.title(),'08:16 · 13 · The Boardwalk')
  shift.now=arrived+160
  shift.network={...network,departed:true,distance:20,admit:false}
  assert.equal(shift.titleText().key,'map.trip.pullout')
})
