import test from 'node:test'
import assert from 'node:assert/strict'
import {createResidents} from '../src/things/resident-model/index.ts'
import {createStore} from '../src/things/save-state/store.ts'
import {Crowd} from '../src/crowd.ts'
import {Bounds} from '../src/physics.ts'
import {Traffic} from '../src/traffic.ts'
import {Navigation} from '../src/things/navigation/index.ts'
import {search} from '../src/things/navigation/search.ts'
import navigation from '../src/things/navigation/thing.ts'
import {accepts,messaging} from '../src/things/messaging-backend/index.ts'
import {travel} from '../src/things/messaging-backend/travel.ts'

const noop=()=>{},subscribe=()=>noop,yes=()=>true,flush=()=>new Promise(resolve=>setImmediate(resolve))
const guest='p0003',id=100116,start=Date.UTC(2026,8,17,16,30),departure=start-12000
const offer={activity:'a visit',place:'park',point:{key:'outside',level:0,x:26,y:0,z:20},start}

// Use the navigation driver and the crowd's actual selection pass. The route
// worker only needs to supply a clear stretch of pavement on this flat map.
function world(t,setting='stationary',campus){
  const resident=campus?.id??id
  let instant=start-1800000,tick=0
  const clock={now:()=>({instant}),at:t=>({minuteOfDay:Math.floor(t/60000)%1440}),subscribe,participate:subscribe}
  const person={revision:1,languages:['English'],personality:{interest:.5},values:{},conditions:[],assignments:[]}
  const residents={resolve:(_,n)=>n===resident?guest:undefined,get:()=>person,current:()=>({}),fact:noop,subscribe,serial:()=>0,
    minute:()=>Math.floor(instant/60000),commit:noop}
  const social={read:()=>({trust:2,liking:4}),apply:noop}
  const phone={self:yes,contact:yes,available:yes,busy:()=>false,subscribe,watch:subscribe,status:()=>({id:'phone',allowed:['sms']}),
    can:()=> 'ok',admit:()=>({}),complete:yes,release:noop}
  const physics=campus?.phys??{plan:{floor:()=>0,data:{areas:[],blocks:[],streets:[]}},height:()=>0,blocked:()=>false,wet:()=>false,
    roof:()=>100,move:(x,z,y,dx,dz)=>[x+dx,z+dz]}
  const rooms={live:new Map()},player={...offer.point,elapsed:0}
  const people=campus?.crowd??new Crowd(physics,[],false,undefined,100000)
  if(!campus)people.pool.push({id,person:{group:{},resident:noop}})
  const fixed={id,x:10,y:0,z:20,a:0,action:'talk',rank:0}
  if(setting==='indoors'){
    const l={b:{id:1}},room={l,y:0,level:0,patrons:[{p:[26,20],base:0,type:'talk',a:0,pickup:true}]}
    rooms.active=room
    rooms.live.set(l,room)
    people.pickup=()=>id
  }else if(setting==='walking'){
    const route={tag:id,path:[[10,20],[10,36]],times:[0,16],points:2,span:16,speed:1,time:0,priority:0}
    people.walks.grid.add(route,10,20,84)
  }else if(!campus)people.seats.add(fixed,10,20,84)
  const find=()=>people.find(player,rooms)
  find()
  const pages={key:()=>1,current:()=>({keys:[1]}),on:subscribe,register(x){
    x.stage({key:1,navigation:[]},{aborted:false}).publish()
    return noop
  }}
  const session=new AbortController(),cleanup=[],requests=[],arrivals=[]
  globalThis.location={hostname:'test'}
  const nav=navigation.setup({get:()=>pages,signal:session.signal,physics,people,rooms,onCleanup:noop,clock:{current:()=>({})}})
  delete globalThis.location
  let handle
  const plan=nav.service.plan.bind(nav.service)
  nav.service.plan=(...args)=>handle=plan(...args)
  nav.service.quote=async req=>({seconds:12,unknownWait:false,more:false,
    sections:[{kind:'path',id:'sole',support:'ground',a:[req.start.x,req.start.z],b:[req.goal.x,req.goal.z],width:2,y0:0,y1:0}]})
  nav.service.on('requested',()=>requests.push(instant))
  nav.service.on('arrived',()=>arrivals.push(instant))
  const body=()=>people.selected.find(row=>row.id===resident)
  const life={visible:yes}
  const ctx={get:()=>nav.service,signal:session.signal,onCleanup:fn=>cleanup.push(fn),people,rooms,physics,player,city:{life}}
  let access
  function open(saved){
    access=travel(ctx,residents,(a,s,instant,standing)=>{
      const b=a==='player'?player:people.selected.find(r=>residents.resolve('city',r.id)===a)??standing
      if(b)return {point:{...offer.point,key:rooms.active?'room/1':'outside',x:b.x,y:b.y,z:b.z},connected:true}
    })
    return messaging(clock,residents,social,phone,access,saved)
  }
  let messages=open()
  function close(){messages.stop();cleanup.splice(0).forEach(fn=>fn())}
  t.after(()=>{close();session.abort()})
  const command=(op,fields)=>{
    const serial=messages.serial('phone')+1
    assert.equal(messages.command(op,{actor:'player',to:guest,producer:'phone',serial,event:'phone/'+serial,
      expected:messages.revision(),instant,...fields}).status,'committed')
  }
  const seat=()=>messages.save().plans.at(-1).seats[0]
  async function advance(to){
    instant=to;messages.refresh();await flush();messages.refresh();await flush()
  }
  async function invite(invitation=offer){
    command('send',{offer:invitation})
    await flush()
    await advance(instant+1518)
    command('read',{message:messages.save().lines.length})
  }
  async function book(invitation=offer){
    await invite(invitation)
    assert.equal(seat().status,'booked')
    await advance(invitation.start-12000)
  }
  async function step(n=1){
    for(let i=0;i<n;i++){
      instant+=250;player.elapsed+=.25
      nav.update({elapsed:player.elapsed,tick:++tick,dt:.25})
      find();messages.refresh();await flush()
    }
  }
  function reload(cold=false,saved=JSON.parse(JSON.stringify(messages.save()))){
    assert.ok(accepts(saved))
    close()
    nav.update({elapsed:player.elapsed,tick:++tick,dt:0})
    if(cold)people.selected=[]
    else find()
    messages=open(saved)
    find()
  }
  return {people,pages,requests,arrivals,book,invite,step,seat,advance,rooms,player,body,reload,fixed,find,
    command,residents,life,get access(){return access},get messages(){return messages},
    cancel:()=>nav.service.cancel(handle),save:()=>messages.save(),nav:nav.service,physics}
}

for(const cause of ['encounter','fleeing'])test('social travel waits out '+cause+' and backs off after cancellation',async t=>{
  const w=world(t)
  await w.book()
  await w.step(9)
  if(cause==='encounter')w.people.encounters.active.set(id,{id,x:13,y:0,z:20})
  else w.people.flee.set(id,5.5)
  await w.step(12)
  assert.deepEqual(w.requests,[departure])
  w.people.encounters.active.clear()
  await w.step(8)
  assert.deepEqual(w.requests,[departure])
  await w.step(3)
  assert.equal(w.requests.length,2)
  assert.ok(w.requests[1]>=departure+2500+5000)
  assert.ok(w.people.guidance.has(id))
})

for(const cause of ['encounter','fleeing'])test('no new social quote or plan while blocked by '+cause,()=>{
  const resident={id,x:10,y:0,z:20,a:0}
  const ctx={get:()=>({elapsed:0,quote(){assert.fail('quoted a blocked walk')},plan(){assert.fail('planned a blocked walk')}}),
    signal:new AbortController().signal,onCleanup:noop,rooms:{},people:{selected:[resident],guidance:new Map(),
      encounters:{active:new Map()},flee:new Map()}}
  if(cause==='encounter')ctx.people.encounters.active.set(id,{})
  else ctx.people.flee.set(id,20)
  const adapter=travel(ctx,{resolve:()=>guest},noop)
  const terms={...offer,kind:'social',cutoff:start+60000}
  adapter.prepare(guest,terms,departure)
  adapter.depart(1,{actor:guest,route:'navigation',departure},terms)
})

const end=start+1800000
test('a resident walks to one visit once, stays for 30 minutes and walks back without jumping',async t=>{
  const w=world(t)
  await w.book()
  await w.step(7248)
  assert.equal(w.requests.length,1)
  assert.equal(w.arrivals.length,1)
  assert.equal(w.seat().status,'completed')
  let x=w.body().x
  assert.equal(x,26)
  for(let i=0;i<60;i++){
    await w.step()
    assert.equal(w.people.selected.length,1)
    const next=w.body().x
    assert.ok(Math.abs(next-x)<.35,`jump from ${x} to ${next}`)
    x=next
  }
  assert.equal(x,10)
  assert.equal(w.body().action,'talk')
  assert.equal(w.people.guidance.size,0)
})

test('a guided walk never also selects the stationary copy',async t=>{
  const w=world(t)
  await w.book()
  await w.step(2)
  assert.equal(w.people.selected.length,1)
  assert.ok(w.body().x>10)
})

test('a resident who arrives first waits for a late player without repeating the walk',async t=>{
  const w=world(t)
  await w.book()
  w.player.x=70
  await w.step(65)
  assert.equal(w.seat().status,'booked')
  assert.equal(w.body().x,26)
  w.player.x=26
  await w.advance(start+10*60000)
  assert.equal(w.seat().status,'kept')
  await w.advance(end)
  assert.equal(w.seat().status,'completed')
  assert.equal(w.requests.length,1)
})

test('leaving an ongoing visit cancels it even if the player returns, with no new outbound trip',async t=>{
  const w=world(t)
  await w.book()
  await w.step(49)
  assert.equal(w.seat().status,'kept')
  w.player.x=55
  await w.step()
  assert.ok(w.seat().interrupted)
  w.player.x=26
  await w.step(120)
  assert.equal(w.requests.length,1)
  await w.advance(end)
  assert.equal(w.seat().status,'cancelled')
})

for(const minutes of [3,20])test('reloading '+minutes+' minutes into a visit restores the resident at the venue',async t=>{
  const w=world(t)
  await w.book()
  await w.step(60)
  await w.advance(start+minutes*60000)
  w.reload()
  assert.equal(w.body().x,26)
  await w.step(10)
  assert.equal(w.requests.length,1)
  await w.advance(end)
  assert.equal(w.seat().status,'completed')
  await w.step(60)
  assert.equal(w.body().x,10)
  assert.equal(w.people.guidance.size,0)
})

test('two visits in a row each get one walk to the meeting and release their guest',async t=>{
  const w=world(t)
  for(const at of [start,start+3600000]){
    await w.book({...offer,start:at})
    await w.step(70)
    assert.equal(w.body().x,26)
    await w.advance(at+1800000)
    assert.equal(w.seat().status,'completed')
    await w.step(60)
    assert.equal(w.people.guidance.size,0)
  }
  assert.equal(w.requests.length,2)
})

test('a visit survives a reload before the crowd has selected its first bodies',async t=>{
  const w=world(t)
  await w.book()
  await w.step(60)
  w.reload(true)
  await w.step(5)
  await w.advance(end)
  assert.equal(w.seat().status,'completed')
  assert.equal(w.requests.length,1)
})

test('a moved resident walks from the refreshed position and returns there',async t=>{
  const w=world(t)
  await w.invite()
  w.fixed.x=14
  w.find()
  await w.advance(departure-60000)
  await w.advance(departure)
  await w.step(60)
  assert.equal(w.body().x,26)
  await w.advance(end)
  assert.equal(w.seat().status,'completed')
  await w.step(60)
  assert.equal(w.body().x,14)
  assert.equal(w.requests.length,1)
  assert.equal(w.people.guidance.size,0)
})

test('a resident following a live stroll keeps that route instead of accepting an incompatible walk',async t=>{
  const w=world(t,'walking')
  await w.invite()
  assert.equal(w.seat().status,'declined')
  await w.step(4)
  assert.equal(w.body().z,21)
  assert.equal(w.requests.length,0)
})

test('a resident already inside the meeting room completes the visit without outdoor navigation',async t=>{
  const w=world(t,'indoors')
  await w.book({...offer,point:{...offer.point,key:'room/1'}})
  await w.advance(start)
  assert.equal(w.seat().status,'kept')
  w.reload()
  await w.advance(end)
  assert.equal(w.seat().status,'completed')
  assert.equal(w.requests.length,0)
})

for(const interruption of ['room','vehicle','custody','map travel','time skip','reload'])
  test('a cancelled social walk resumes after '+interruption+' before the cutoff',async t=>{
    const w=world(t)
    await w.book()
    await w.step(10)
    if(interruption==='reload')w.reload()
    else{
      w.cancel()
      if(interruption==='room')w.rooms.active={ground:false}
      if(interruption==='vehicle')w.fixed.seat={}
      if(interruption==='custody')w.people.encounters.unavailable=n=>n===id
      if(interruption==='map travel')w.player.x=700
      if(interruption==='time skip')await w.advance(start+30000)
      else{
        await w.step(28)
        assert.equal(w.requests.length,1)
      }
      delete w.rooms.active
      delete w.fixed.seat
      delete w.people.encounters.unavailable
      w.player.x=26
    }
    await w.step(100)
    assert.equal(w.requests.length,2)
    assert.equal(w.arrivals.length,1)
    assert.equal(w.seat().status,'kept')
    await w.advance(end)
    assert.equal(w.seat().status,'completed')
  })

test('skipping past the cutoff never substitutes elapsed time for actual arrival',async t=>{
  const w=world(t)
  await w.book()
  await w.step(10)
  await w.advance(start+20*60000)
  await w.step(5)
  assert.equal(w.arrivals.length,0)
  assert.equal(w.seat().status,'missed')
  assert.equal(w.people.guidance.size,0)
})

test('a stale saved arrival is discarded without locking the conversation or placing the guest',async t=>{
  const w=world(t)
  await w.book()
  await w.step(60)
  const original=w.save()
  assert.ok(accepts(original))
  for(const patch of [{x:10},{y:5},{z:NaN},{home:null},{home:{x:10,y:0,z:Infinity}},
    {id:-1},{id:id+1},{a:Infinity},{direct:'yes'},null,'invalid']){
    const saved=structuredClone(original)
    const trip=saved.plans[0].trips.find(trip=>trip.actor===guest)
    trip.visit=patch&&typeof patch==='object'?{...trip.visit,...patch}:patch
    w.reload(false,saved)
    assert.deepEqual(w.save().lines,original.lines)
    assert.equal(w.save().plans[0].trips.find(t=>t.actor===guest).visit,undefined)
    assert.equal(w.body().x,10)
    assert.equal(w.people.guidance.size,0)
    assert.ok(Object.hasOwn(trip,'visit')) // Reading does not mutate the caller's save.
  }
  for(const change of ['route','departed','player']){
    const saved=structuredClone(original)
    const [host,trip]=saved.plans[0].trips
    if(change==='route')trip.route='unconfirmed'
    if(change==='departed')delete trip.departed
    if(change==='player'){
      host.route='navigation'
      host.visit=trip.visit
      delete trip.visit
    }
    w.reload(false,saved)
    assert.ok(w.save().plans[0].trips.every(trip=>!Object.hasOwn(trip,'visit')))
    assert.deepEqual(w.save().lines,original.lines)
    assert.equal(w.body().x,10)
  }
  original.plans[0].trips[1].departed=-1
  assert.equal(accepts(original),false)
})

test('a version-one save replanned by an older build keeps all messages and the interruption',async t=>{
  const w=world(t)
  await w.book()
  await w.step(60)
  const data=JSON.parse(JSON.stringify(w.save()))
  const plan=data.plans[0],trip=plan.trips.find(t=>t.actor===guest)
  assert.ok(trip.visit)
  // The previous scheduler replanned off-screen and left unknown fields intact.
  trip.route='unconfirmed'
  trip.departure=trip.arrival=start
  delete trip.departed
  plan.seats[0].interrupted=true
  const row=JSON.stringify({version:1,data})
  const id='messaging-backend',store=createStore([{id,version:1,scope:'world',accepts}],()=>({getItem:()=>row}))
  const record=store.read(id)
  assert.equal(store.status(id),'durable')
  w.reload(true,record.data)
  delete trip.visit
  assert.deepEqual(JSON.parse(JSON.stringify(w.save().plans)),data.plans)
  assert.deepEqual(JSON.parse(JSON.stringify(w.save().lines)),data.lines)
  assert.equal(w.people.guidance.size,0)
  assert.equal(w.body().x,10)
  await w.advance(end)
  assert.equal(w.seat().status,'cancelled')
})

test('a restored visit cannot claim an unavailable resident or somebody else’s guidance',async t=>{
  for(const replacement of [true,false]){
    const w=world(t)
    await w.book()
    await w.step(60)
    const other={x:10,y:0,z:20,a:0,moving:0,phase:0}
    if(replacement)w.people.guidance.set(id,other)
    else w.people.encounters.unavailable=n=>n===id
    w.reload(true)
    await w.step(5)
    assert.equal(w.people.guidance.get(id),replacement?other:undefined)
    assert.equal(w.requests.length,1)
    await w.advance(end)
    assert.equal(w.seat().status,'cancelled')
  }
})

test('a blocked return waits for a clear route without snapping back to the old spot',async t=>{
  const w=world(t)
  await w.book()
  await w.step(60)
  const quote=w.nav.quote
  w.physics.blocked=()=>true
  w.nav.quote=async()=>undefined
  await w.advance(end)
  await w.step(10)
  assert.equal(w.seat().status,'completed')
  assert.equal(w.body().x,26)
  assert.equal(w.requests.length,2)
  w.physics.blocked=()=>false
  w.nav.quote=quote
  await w.step(80)
  assert.equal(w.body().x,10)
  assert.equal(w.requests.length,3)
  assert.equal(w.people.guidance.size,0)
})

test('a path ending below the venue cannot create a false or unloadable saved arrival',async t=>{
  const w=world(t)
  w.player.y=3
  await w.book({...offer,point:{...offer.point,y:3}})
  await w.step(100)
  assert.equal(w.arrivals.length,1)
  assert.equal(w.seat().status,'booked')
  assert.ok(accepts(w.save()))
  await w.advance(start+15*60000)
  assert.equal(w.requests.length,1)
  assert.equal(w.seat().status,'missed')
  await w.step(60)
  assert.equal(w.people.guidance.size,0)
})

const gate='cross:1'
const car={x:18,z:10,half:2,s:0,lane:{at:s=>[18,10+s]}}
function crossing(t){
  const w=world(t)
  w.nav.quote=async req=>{
    const points=[req.start.x,...req.start.x<18?[13,22]:[22,13],req.goal.x]
    return {seconds:12,unknownWait:false,more:false,sections:points.slice(1).map((x,i)=>({
      id:'way'+i,kind:i===1?'crossing':'path',gate:i===1?gate:undefined,
      support:'ground',a:[points[i],20],b:[x,20],width:2,y0:0,y1:0
    }))}
  }
  return w
}
function assertCrossing(w,occupied){
  assert.equal(w.nav.available(gate),!occupied)
  assert.equal(w.nav.stats().reservations,Number(occupied))
  assert.equal(Number.isFinite(w.nav.holdingLimit(car)),occupied)
}

for(const direction of ['outbound','return'])test('an interrupted '+direction+' crossing blocks cars only until the crowd takes the guest clear',async t=>{
  const w=crossing(t)
  await w.book()
  if(direction==='return'){
    await w.step(57)
    await w.advance(end)
  }
  await w.step(19)
  assertCrossing(w,true)
  w.people.encounters.active.set(id,{id,x:w.body().x,y:0,z:20})
  await w.step(30)
  assert.equal(w.nav.stats().handles,0)
  assertCrossing(w,true)
  w.people.encounters.active.clear()
  await w.step(3)
  assertCrossing(w,false)
  await w.step(125)
  assertCrossing(w,false)
  if(direction==='outbound'){
    assert.equal(w.body().x,26)
    assert.equal(w.seat().status,'kept')
    await w.advance(end)
  }else{
    assert.equal(w.body().x,10)
    assert.equal(w.seat().status,'completed')
  }
})

test('a second guided resident waits until the first has physically left the crossing',async t=>{
  const w=crossing(t)
  await w.book()
  await w.step(19)
  const fight={id,x:w.body().x,y:0,z:20}
  w.people.encounters.active.set(id,fight)
  const other=id+1
  w.people.pool.push({id:other,person:{group:{},resident:noop}})
  const h=w.nav.plan({actor:'other',trip:'another walk',profile:{mode:'walk'},departure:w.nav.elapsed,
    start:{x:10,z:20,support:'ground'},goal:{x:26,z:20,support:'ground'}})
  await h.result
  const pose=w.nav.guide(other,h,0)
  await w.step(50)
  assert.equal(pose.x,13)
  assertCrossing(w,true)
  fight.z+=.7 // Still within the two-metre-wide crossing.
  await w.step(4)
  assert.equal(pose.x,13)
  assertCrossing(w,true)
  fight.z+=2
  await w.step(4)
  assert.ok(pose.x>13)
  assert.equal(h.occupied,gate)
  await w.step(48)
  assert.equal(h.status,'arrived')
  assert.equal(w.nav.stats().events.cleared,2)
  assertCrossing(w,false)
})

for(const reason of ['flee','off screen','room','reload','replacement','cleanup'])
  test('cancelled crossing clears after '+reason,async t=>{
    const w=crossing(t)
    await w.book()
    await w.step(19)
    assertCrossing(w,true)
    if(reason==='flee')w.people.flee.set(id,w.player.elapsed+20)
    else if(reason==='reload')w.reload()
    else if(reason==='cleanup')w.nav.stop()
    else if(reason==='replacement'){
      const pose={x:w.body().x,y:0,z:20,a:0,moving:0,phase:0}
      w.people.guidance.set(id,pose)
      await w.step(3)
      assertCrossing(w,true)
      pose.x=10
    }else{
      w.cancel()
      if(reason==='room')w.rooms.active={ground:false}
      else w.player.x=700
    }
    await w.step(3)
    assertCrossing(w,false)
    assert.equal(w.nav.stats().events.cleared,1)
  })

// Keep the real navigation quote, edge search and live collision checks.
// The worker runs locally so we can count searches without a browser.
function countSearches(t,w){
  const worker=globalThis.Worker
  let count=0
  globalThis.Worker=class{
    postMessage({edges,request,gates,windows}){
      count++
      const route=search(edges,request,gates,windows)
      this.onmessage({data:{route,peak:1,evictions:0,bends:[]}})
    }
    terminate(){}
  }
  t.after(()=>{if(worker)globalThis.Worker=worker;else delete globalThis.Worker})
  w.nav.quote=Navigation.prototype.quote.bind(w.nav)
  w.searches=()=>count
  return w
}
function street(t,points=[10,18,26]){
  const w=countSearches(t,world(t)),walls=new Bounds()
  w.physics.vehicles=walls
  w.physics.blocked=walls.blocked.bind(walls)
  const gated=points.length===4
  w.nav.registerNetwork('walk',{revision:1,edges:points.slice(1).map((x,i)=>({
    id:'edge/'+i,start:0,end:x-points[i],row:i,width:2,kind:'path',surface:'concrete',
    support:'ground',a:[points[i],20],b:[x,20],gate:gated&&i===1?gate:undefined
  }))})
  const grant={walk:true,conflict:false,exit:true}
  if(gated)w.nav.registerGate('junction',gate,()=>grant,
    {forecast:()=>({duration:30,start:0,period:30,unknownWait:false})})
  return {...w,grant,block:x=>walls.line([x,18],[x,22],.4,0,2)}
}

for(const gated of [false,true])for(const leave of [false,true])
  test('blocked midway through a '+(gated?'gated ':'')+'return '+(leave?'out of view':'then cleared'),async t=>{
    const w=street(t,gated?[10,13,22,26]:undefined)
    await w.book()
    await w.step(57)
    await w.advance(end)
    await w.step(gated?19:9)
    const wall=w.block(gated?19:22)
    await w.step(2)
    const x=w.body().x,searches=w.searches()
    assert.ok(x>wall.a[0])
    assert.equal(w.nav.stats().events.invalidated??0,gated?0:1) // A fixed obstruction replans immediately outside a gate.
    await w.step(16)
    assert.equal(w.searches(),searches)
    assert.equal(w.body().x,x)
    assertCrossing(w,gated)
    if(leave){
      w.player.x=700
      await w.step(2)
      assert.equal(w.body(),undefined)
    }else{
      wall.breached=true
      for(let i=0,prev=x;i<72;i++){
        await w.step()
        assert.ok(Math.abs(w.body().x-prev)<.35)
        prev=w.body().x
      }
      assert.equal(w.body().x,10)
    }
    assert.equal(w.seat().status,'completed')
    assert.equal(w.nav.stats().handles,0)
    assert.equal(w.people.guidance.size,0)
    assertCrossing(w,false)
  })

test('a failed outbound detour still retries the booking after the cooldown',async t=>{
  const w=street(t)
  await w.book()
  // Wait until the guest is approaching the wall. Choosing a spot closer
  // to home changes the scheduled departure by a few ticks.
  for(let i=0;i<16&&w.body().x<12.5;i++)await w.step()
  assert.ok(w.body().x>=12.5&&w.body().x<13)
  const wall=w.block(14)
  await w.step(4)
  assert.equal(w.nav.stats().events.invalidated,1)
  assert.equal(w.people.guidance.size,0)
  assert.equal(w.seat().status,'booked')
  wall.breached=true
  await w.step(10)
  assert.equal(w.requests.length,1)
  await w.step(80)
  assert.equal(w.requests.length,2)
  assert.equal(w.seat().status,'kept')
})

for(const leg of ['return','outbound','other guide'])
  test('stopped traffic pauses the '+leg+' without repeated route searches',async t=>{
    const w=street(t,[10,26])
    let handle
    if(leg==='other guide'){
      handle=w.nav.plan({actor:guest,trip:'other',start:{x:10,z:20,support:'ground'},goal:{x:26,z:20,support:'ground'},
        profile:{mode:'walk'},departure:w.nav.elapsed})
      await handle.result
      w.nav.guide(id,handle,0)
    }else await w.book()
    if(leg==='return')await w.step(57)
    const before=w.searches()
    const vehicle=w.block(leg==='return'?24:12)
    vehicle.traffic=true
    if(leg==='return')await w.advance(end)
    await w.step(9)
    const x=w.body().x
    assert.ok(leg==='return'?x>24&&x<26:x<12&&x>10)
    await w.step(124)
    assert.equal(w.body().x,x)
    assert.equal(w.people.guidance.get(id).moving,0)
    assert.ok(w.searches()-before<=1)
    assert.equal(w.nav.stats().events.invalidated??0,0)
    vehicle.breached=true
    await w.step(64)
    if(leg==='other guide')assert.equal(handle.status,'arrived')
    else if(leg==='outbound')assert.equal(w.seat().status,'kept')
    else{
      assert.equal(w.body().x,10)
      assert.equal(w.people.guidance.size,0)
    }
  })

const second='p0004'
function team(t){
  const w=world(t)
  Object.assign(w.residents,{participant:yes,known:name=>({name}),resolve:(_,n)=>n===id?guest:n===id+1?second:undefined})
  w.people.pool.push({id:id+1,person:{group:{},resident:noop}})
  w.people.seats.add({...w.fixed,id:id+1,x:42},42,20,84)
  w.find()
  return w
}
function assertSpaced(w,count){
  const spots=w.people.selected.map(({x,y,z})=>({x,y,z}))
  assert.equal(spots.length,count)
  for(const [i,b] of spots.entries()){
    assert.ok(Math.hypot(b.x-26,b.z-20)<=3)
    for(const q of [w.player,...spots.slice(0,i)])assert.ok(Math.hypot(b.x-q.x,b.z-q.z)>=.8)
  }
  return spots
}

test('a single visitor picks a clear spot in sight of the meeting point and off the player',async t=>{
  const w=world(t)
  w.life.visible=(p,phys,x,y,z)=>p.z>=20&&z>=20
  w.physics.blocked=(x,y,z)=>z>20.4
  await w.book()
  await w.step(70)
  assertSpaced(w,1)
  assert.equal(w.body().z,20)
  assert.equal(w.seat().status,'kept')
})

test('a team visit keeps separate standing positions across reload and returns each guest home',async t=>{
  const w=team(t)
  const to=JSON.stringify(['team','athletics','t'])
  const batch={owner:'athletics',kind:'team',key:'t',revision:1,label:'Team',
    members:['player',guest,second].map(id=>({id,read:true,post:true,enrolled:true}))}
  const result=w.messages.roster({producer:'athletics',serial:1,expected:0,event:'team',instant:start-1800000,batch})
  assert.equal(result.status,'committed')
  w.command('send',{to,offer})
  await flush()
  await w.advance(start-1800000+1518)
  await w.advance(departure)
  await w.step(65)
  const spots=assertSpaced(w,2)
  await w.advance(start+17*60000)
  w.reload(true)
  await w.step(5)
  assert.deepEqual(assertSpaced(w,2),spots)
  assert.equal(w.requests.length,2)
  await w.advance(end)
  assert.deepEqual(w.save().plans[0].seats.map(v=>v.status),['completed','completed'])
  await w.step(65)
  assert.deepEqual(w.people.selected.map(b=>b.x).sort((a,b)=>a-b),[10,42])
  assert.equal(w.people.guidance.size,0)
})

test('two independent plans departing together reserve different spots before either guide arrives',async t=>{
  const w=team(t)
  for(const [i,actor] of [guest,second].entries()){
    w.access.depart(i+1,{actor,route:'navigation',departure},{...offer,kind:'social',reference:'plan'+i})
  }
  await flush()
  await w.step(65)
  assert.equal(w.arrivals.length,2)
  assertSpaced(w,2)
})

test('a venue too tight for a separate spot still allows the booked visit',async t=>{
  const w=world(t)
  w.life.visible=(p,phys,x,y,z)=>p.x===x&&p.z===z
  await w.book()
  await w.step(70)
  assert.equal(w.body().x,26)
  assert.equal(w.body().z,20)
  await w.advance(end)
  assert.equal(w.seat().status,'completed')
})

const statuses=w=>w.save().plans.map(p=>p.seats[0].status)
async function followOn(t,gap=0){
  const w=world(t)
  await w.book()
  await w.step(55)
  if(gap)await w.advance(start+gap)
  await w.invite({...offer,start:end+gap})
  assert.deepEqual(statuses(w),['kept','booked'])
  return w
}

for(const reload of ['none','before','between'])
  test('contiguous visits keep the same guest and original home, reload '+reload,async t=>{
    const w=await followOn(t)
    const spot=assertSpaced(w,1)
    if(reload==='before')w.reload(true)
    await w.advance(end)
    assert.deepEqual(statuses(w),['completed','kept'])
    if(reload==='between')w.reload(true)
    await w.step(65)
    assert.deepEqual(assertSpaced(w,1),spot)
    assert.equal(w.requests.length,1)
    assert.equal(w.seat().interrupted,undefined)
    await w.advance(end+1800000)
    assert.deepEqual(statuses(w),['completed','completed'])
    await w.step(65)
    assert.equal(w.body().x,10)
    assert.equal(w.people.guidance.size,0)
  })

test('a one-minute gap leaves time for the guest to return and walk back',async t=>{
  const w=await followOn(t,60000)
  await w.advance(end)
  await w.step(65)
  assert.equal(w.body().x,10)
  assert.equal(w.people.guidance.size,0)
  await w.advance(end+48000)
  await w.step(65)
  assertSpaced(w,1)
  assert.equal(w.requests.length,2)
  await w.advance(end+60000+1800000)
  assert.deepEqual(statuses(w),['completed','completed'])
})

test('the next booking at a different venue needs a fresh walk',async t=>{
  const w=world(t)
  await w.invite()
  await w.invite({...offer,start:end,place:'cafe',point:{...offer.point,x:48}})
  assert.deepEqual(statuses(w),['booked','booked'])
  await w.advance(departure)
  await w.step(60)
  await w.advance(end)
  assert.deepEqual(statuses(w),['completed','booked'])
  w.player.x=48
  await w.step(200)
  assert.equal(w.body().x,48)
  assert.equal(w.requests.length,2)
  await w.advance(end+1800000)
  assert.deepEqual(statuses(w),['completed','completed'])
  await w.step(125)
  assert.equal(w.body().x,10)
})

test('a second visit cancelled in advance does not hold the guest at the venue',async t=>{
  const w=await followOn(t)
  w.command('send',{decision:'cancel',plan:w.save().plans[1].id,guest})
  await w.advance(start+15000)
  assert.deepEqual(statuses(w),['kept','cancelled'])
  await w.advance(end)
  await w.step(65)
  assert.deepEqual(statuses(w),['completed','cancelled'])
  assert.equal(w.body().x,10)
  assert.equal(w.people.guidance.size,0)
})

for(const path of ['direct','planned','already underway'])
  test('a conversation holds the return until the panel closes ('+path+')',async t=>{
    const w=path==='direct'?world(t):street(t)
    await w.book()
    await w.step(65)
    if(path==='already underway'){
      await w.advance(end)
      await w.step(6)
    }
    const {x,y,z}=w.body(),requests=w.requests.length
    Object.assign(w.player,{x:x+.8,y,z})
    w.people.hold=id
    if(path!=='already underway')await w.advance(end)
    await w.step(220)
    assert.equal(w.seat().status,'completed')
    assert.deepEqual([w.body().x,w.body().z],[x,z])
    assert.equal(w.people.guidance.get(id).moving,0)
    assert.equal(w.requests.length,requests)
    w.people.hold=undefined
    await w.step(3)
    assert.ok(w.body().x<x)
    await w.step(65)
    assert.equal(w.body().x,10)
    assert.equal(w.people.guidance.size,0)
  })

test('removing a visiting guest releases their spot at the end and never restores it on reload',async t=>{
  for(const reload of [false,true]){
    const w=world(t),r=createResidents(start/60000-30)
    const person={id:guest,name:'Nora',age:26,household:'h',role:'tenant',duty:'student',
      languages:['English'],shift:null,work:'offsite',appearance:{numeric:id}}
    r.register('provider',1,{people:[person],households:[{id:'h',members:[guest],vehicles:[],incomeBand:1}],fleet:[],edges:[]})
    r.alias(id,guest)
    Object.assign(w.residents,r)
    await w.book()
    r.advanceTo(start/60000)
    await w.step(60)
    assert.equal(w.seat().status,'kept')
    assert.equal(w.people.guidance.size,1)
    r.register('provider',2,{people:[],households:[],edges:[],fleet:[],remove:[guest]})
    if(reload){
      w.reload(true)
      await w.step(30)
      assert.equal(w.save().plans[0].trips[1].visit,undefined)
      assert.equal(w.people.guidance.size,0)
    }
    await w.advance(end+3600000)
    assert.equal(w.seat().status,'cancelled')
    assert.equal(w.people.guidance.size,0)
    assert.equal(w.save().plans[0].trips[1].visit,undefined)
    w.reload(true)
    await w.step(60)
    assert.equal(w.requests.length,1)
    assert.equal(w.people.guidance.size,0)
    assert.equal(w.body().x,10)
  }
})

const walk=(actor,x,goal)=>({actor,trip:'walk',start:{x,z:20,support:'ground'},
  goal:{x:goal,z:20,support:'ground'},profile:{mode:'walk'},departure:0})

for(const mode of ['same actor','new actor','arrived'])test('the same body can finish crossing under a new guide · '+mode,async t=>{
  const w=street(t,[10,13,22,26])
  const first=w.nav.plan(walk(guest,10,mode==='arrived'?22.1:26))
  await first.result
  w.nav.guide(id,first,0,true)
  await w.step(mode==='arrived'?42:23)
  assertCrossing(w,true)
  const next=w.nav.plan(walk(mode==='same actor'?guest:second,w.body().x,mode==='arrived'?10:26))
  await next.result
  w.nav.guide(id,next,0)
  await w.step(4)
  assertCrossing(w,true)
  assert.equal(w.nav.stats().events.entered,1)
  await w.step(64)
  assert.equal(first.status,mode==='arrived'?'arrived':'cancelled')
  assert.equal(next.status,'arrived')
  assert.equal(w.nav.stats().handles,0)
  assert.equal(w.nav.stats().events.cleared,1)
  assertCrossing(w,false)
})

test('a visit beside the end of a crossing leaves the gate and vehicle lane clear throughout',async t=>{
  const w=street(t,[10,13,22,26])
  w.player.x=23.1
  await w.book({...offer,point:{...offer.point,x:23.1}})
  await w.step(65)
  assert.equal(w.seat().status,'kept')
  assert.ok(w.body().x>22.3)
  assertCrossing(w,false)
  await w.advance(end)
  await w.step(90)
  assert.equal(w.seat().status,'completed')
  assert.equal(w.body().x,10)
  assertCrossing(w,false)
  assert.equal(w.nav.stats().events.cleared,2)
})

for(const moved of [false,true])test('quote a reachable standing point beside a disconnected path, player moved '+moved,async t=>{
  const w=street(t,[10,26])
  w.nav.registerNetwork('island',{revision:1,edges:[{id:'island',kind:'path',support:'ground',
    row:4,start:0,end:2,a:[25,19],b:[27,19],width:2}]})
  const quote=w.nav.quote,goals=[]
  w.nav.quote=async req=>{
    const plan=await quote(req)
    if(plan)goals.push(req.goal)
    return plan
  }
  if(moved)w.player.z=19.6
  await w.invite()
  assert.equal(w.seat().status,'booked')
  w.player.z=20
  await w.advance(departure)
  await w.step(70)
  assert.equal(w.seat().status,'kept')
  assert.equal(w.requests.length,1)
  assert.equal(goals.length,2)
  assert.deepEqual(goals[1],goals[0])
  assertSpaced(w,1)
  await w.advance(end)
  assert.equal(w.seat().status,'completed')
})

function sidewalk(t,crossing=false){
  const w=street(t,[10,15,22,26])
  const points=[[10,20],[10,16],[26,16],...crossing?[[26,18.9]]:[],[26,20]]
  w.nav.registerNetwork('sidewalk',{revision:1,edges:points.slice(1).map((b,i)=>({
    id:'sidewalk/'+i,start:0,end:Math.hypot(points[i][0]-b[0],points[i][1]-b[1]),row:30+i,
    width:2,kind:crossing&&i===2?'crossing':'path',gate:crossing&&i===2?'cross:2':undefined,
    surface:'concrete',support:'ground',a:points[i],b
  }))})
  return w
}

for(const leg of ['outbound','return','other guide'])
  test('persistent traffic uses the open sidewalk on the '+leg,async t=>{
    const w=sidewalk(t)
    let handle
    if(leg==='other guide'){
      handle=w.nav.plan(walk(second,10,26))
      await handle.result
      w.nav.guide(id,handle,0)
    }else await w.book()
    if(leg==='return'){
      await w.step(60)
      await w.advance(end)
    }
    w.block(leg==='return'?23:12).traffic=true
    await w.step(15)
    const before=w.searches()
    assert.equal(w.body().z,20)
    assert.equal(w.people.guidance.get(id).moving,0)
    let used=false
    for(let i=0;i<130;i++){
      await w.step()
      if(w.body().z===16)used=true
    }
    assert.ok(used)
    assert.equal(w.searches()-before,1)
    if(handle)assert.equal(handle.status,'arrived')
    else if(leg==='outbound')assert.equal(w.seat().status,'kept')
    else assert.equal(w.body().x,10)
  })

test('a failed traffic detour preserves the route and limits new searches to once per five seconds',async t=>{
  const w=street(t)
  await w.book()
  const vehicle=w.block(12)
  vehicle.traffic=true
  await w.step(15)
  const before=w.searches(),x=w.body().x
  await w.step(110)
  assert.equal(w.body().x,x)
  assert.ok(w.searches()>before&&w.searches()-before<=6)
  assert.equal(w.nav.stats().events.invalidated??0,0)
  vehicle.breached=true
  await w.step(70)
  assert.equal(w.seat().status,'kept')
})

test('an in-flight detour cannot redirect a guide once traffic has moved on',async t=>{
  const w=sidewalk(t)
  const h=w.nav.plan(walk(guest,10,26))
  await h.result
  const g=w.nav.guide(id,h,0)
  const original=h.route,quote=w.nav.quote,release=Promise.withResolvers()
  let pending=false
  w.nav.quote=async req=>{
    const result=await quote(req)
    pending=true
    await release.promise
    return result
  }
  const vehicle=w.block(12)
  vehicle.traffic=true
  await w.step(30)
  assert.ok(pending)
  vehicle.breached=true
  await w.step(3)
  assert.ok(g.x>11)
  release.resolve()
  await w.step(3)
  assert.equal(h.route,original)
  await w.step(55)
  assert.equal(h.status,'arrived')
})

test('a traffic detour must also leave the guest clear of its final crossing',async t=>{
  const w=sidewalk(t,true)
  await w.book()
  const vehicle=w.block(12)
  vehicle.traffic=true
  await w.step(130)
  assert.equal(w.body().z,20)
  assert.ok(w.body().x<12)
  assert.equal(w.nav.stats().reservations,0)
  vehicle.breached=true
  await w.step(70)
  assert.equal(w.seat().status,'kept')
  assert.equal(w.nav.stats().reservations,0)
})

test('a pedestrian knocked down on a crossing still blocks traffic outside crowd selection',async t=>{
  const w=street(t,[10,13,22,26])
  await w.book()
  await w.step(19)
  const encounters=w.people.encounters
  const fallen=encounters.vehicleHit(w.body(),w.player.elapsed,3.3,0)
  w.physics.plan.at=()=>undefined
  async function step(n){
    for(let i=0;i<n;i++){
      encounters.step(.25,w.player,w.physics,yes,noop)
      await w.step()
    }
  }
  await step(5)
  assertCrossing(w,true)
  w.player.x=104
  await step(3)
  assert.equal(w.body(),undefined)
  assert.equal(encounters.active.get(id)?.mode,'down')
  assertCrossing(w,true)
  w.player.x=26
  await step(2)
  assert.equal(w.body().id,id)
  assertCrossing(w,true)
  w.player.x=104
  await step(2)
  fallen.z+=2
  await w.step()
  assertCrossing(w,false)
})

test('completing a visit early saves without transferring the guest into a future visit',async t=>{
  const w=await followOn(t)
  const before=w.save(),producer='messaging-backend'
  assert.ok(before.cursor<end)
  const result=w.messages.attendance({producer,serial:w.messages.serial(producer)+1,expected:w.messages.revision(),
    event:'early-completion',kind:'complete',plan:before.plans[0].id,guest,evidence:'visit',instant:before.cursor})
  assert.equal(result.status,'committed')
  assert.deepEqual(statuses(w),['completed','booked'])
  const saved=w.save(),next=saved.plans[1].trips.find(trip=>trip.actor===guest)
  assert.ok(accepts(saved))
  assert.equal(next.departed,undefined)
  assert.equal(next.visit,undefined)
  w.reload(true)
  await w.step(65)
  assert.equal(w.body().x,10)
  await w.advance(end-12000)
  await w.step(60)
  assert.deepEqual(statuses(w),['completed','kept'])
})

async function campusVisit(t,x,z){
  const {phys,data}=await import('./world.mjs')
  const {partition}=await import('../tools/things/navigation/pack.mjs')
  const {crossings}=await import('../src/things/junction-control-and-signal-timing/plan.ts')
  const crowd=new Crowd(phys,[])
  crowd.actor=r=>{r.actor={id:r.id,person:{group:{},resident:noop}}}
  const w=countSearches(t,world(t,'stationary',{phys,crowd,id:100065}))
  const edges=partition(data.streets,data.streetPlan.signals,crossings).get('0_0')
  w.nav.registerNetwork('campus',{revision:1,edges})
  const point={...offer.point,x,z,y:phys.plan.floor(x,z)}
  Object.assign(w.player,point)
  w.find()
  assert.deepEqual([w.body().x,w.body().z],[26.35,57.98])
  return {w,point}
}

test('a campus guest can reach a standing point via a neighbouring path when the nearest attachment is obstructed',async t=>{
  const {w,point}=await campusVisit(t,12.2,43.7)
  const goal={x:12.2,z:42.7,support:'ground'}
  assert.equal(w.nav.project(goal,{mode:'walk'}).reason,'no clear attachment')
  await w.invite({...offer,point})
  assert.equal(w.seat().status,'booked')
  await w.advance(w.save().plans[0].trips.find(trip=>trip.actor===guest).departure)
  await w.step(320)
  assert.equal(w.seat().status,'kept')
  assert.equal(w.arrivals.length,1)
  assert.deepEqual([w.body().x,w.body().z],[goal.x,goal.z])
})

test('Arts Quad retries skip unattached spots and resume when the reachable spot opens',async t=>{
  const {w,point}=await campusVisit(t,31,31)
  assert.equal(w.nav.project({...point,support:'ground'},{mode:'walk'}).reason,'no clear attachment')
  await w.invite({...offer,point})
  assert.equal(w.seat().status,'booked')
  const initial=w.searches()
  Object.assign(w.player,{x:32.4,z:29.6})
  w.find()
  await w.advance(w.save().plans[0].trips.find(trip=>trip.actor===guest).departure)
  for(let i=0;i<13;i++){
    await w.step(20)
    assert.equal(w.searches(),initial)
  }
  // The initial quote, refreshed quote and two walks each need a second
  // search to exclude an obstructed segment of the campus path.
  assert.ok(initial<=2)
  assert.equal(w.seat().status,'booked')
  Object.assign(w.player,point)
  await w.step(19)
  assert.equal(w.searches(),initial)
  await w.step(300)
  assert.equal(w.seat().status,'kept')
  assert.deepEqual([w.body().x,w.body().z],[33,29])
  assert.ok(w.searches()-initial<=4)
  await w.advance(end)
  await w.step(300)
  assert.equal(w.seat().status,'completed')
  assert.deepEqual([w.body().x,w.body().z],[26.35,57.98])
  assert.ok(w.searches()<=8)
})

test('only a local standing point can be rejected before asking the worker for an attachment',async t=>{
  const w=street(t)
  w.pages.key=x=>x>=256?2:1
  await w.nav.quote({...walk(guest,10,80),standing:true})
  assert.equal(w.searches(),0)
  await w.nav.quote({...walk(guest,10,300),standing:true})
  assert.equal(w.searches(),1)
})

function stoppedSedan(w){
  const traffic=new Traffic(w.physics)
  traffic.playerCar={x:18,y:0,z:20,a:0,body:0}
  traffic.refreshVehicles(w.player)
  assert.equal(w.nav.clear([15,20],[22,20],{mode:'walk'}),false)
  assert.equal(w.nav.clear([15,20],[22,20],{mode:'walk'},false),true)
  return ()=>w.physics.vehicles.grid.cells.clear()
}

for(const leg of ['outbound','return'])for(const scenario of ['bypass','brief stop','no bypass','red signal','occupied','already crossing'])
  test('a stopped sedan on the crossing · '+leg+' · '+scenario,async t=>{
    const w=scenario==='no bypass'?street(t,[10,15,22,26]):sidewalk(t)
    const outbound=leg==='outbound',stop=outbound?15:22
    await w.book()
    if(!outbound){
      await w.step(60)
      await w.advance(end)
    }
    if(scenario==='red signal')w.grant.walk=false
    if(scenario==='occupied'){
      const other=id+1
      w.people.pool.push({id:other,person:{group:{},resident:noop}})
      const h=w.nav.plan(walk(second,stop,outbound?26:10))
      await h.result
      const g=w.nav.guide(other,h,0)
      await w.step(3)
      assert.equal(h.occupied,gate)
      w.people.encounters.active.set(other,{id:other,x:g.x,y:0,z:20})
    }
    const crossing=scenario==='already crossing'
    if(crossing){
      for(let i=0;i<24&&w.nav.available(gate);i++)await w.step()
      assertCrossing(w,true)
    }
    const clear=stoppedSedan(w)
    if(!crossing){
      for(let i=0;i<24&&w.body().x!==stop;i++)await w.step()
      assert.equal(w.body().x,stop)
    }
    const before=w.searches()
    await w.step(18)
    const x=w.body().x
    if(crossing)assert.ok(outbound?x>stop&&x<17:x<stop&&x>19)
    else assert.equal(x,stop)
    assertCrossing(w,crossing||scenario==='occupied')
    assert.equal(w.searches(),before)
    if(scenario==='bypass'){
      await w.step(28)
      assert.equal(w.searches()-before,1)
      assert.ok(w.body().z<20)
      assertCrossing(w,false)
    }else{
      if(scenario!=='brief stop'){
        await w.step(80)
        assert.equal(w.body().x,x)
        assert.equal(w.searches()-before,scenario==='no bypass'?4:0)
        assertCrossing(w,crossing||scenario==='occupied')
      }
      w.grant.walk=true
      w.people.encounters.active.clear()
      clear()
    }
    await w.step(110)
    assertCrossing(w,false)
    assert.equal(w.nav.stats().handles,0)
    if(outbound)assert.equal(w.seat().status,'kept')
    else assert.equal(w.body().x,10)
  })
