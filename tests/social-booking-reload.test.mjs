import test from 'node:test'
import assert from 'node:assert/strict'
import {messaging,accepts} from '../src/things/messaging-backend/index.ts'
import {travel} from '../src/things/messaging-backend/travel.ts'

const noop=()=>{},subscribe=()=>noop,yes=()=>true
const guest='p0003',start=Date.UTC(2026,8,17,16,30),departure=start-12000
const offer={activity:'a visit',place:'park',point:{key:'outside',level:0,x:26,y:0,z:20},start}

for(const scenario of ['without reloading','after reload','after moving before departure','after a rejected refresh while walking','after the player exits a room',
  'after a room interrupts planning','after reloading mid-walk','after a failed route'])test(`booked resident departs ${scenario}`,async()=>{
  let instant=start-1800000
  const clock={now:()=>({instant}),at:t=>({minuteOfDay:Math.floor(t/60000)%1440}),subscribe,participate:subscribe}
  const resident={id:7,x:10,y:0,z:20,a:0}
  const person={revision:1,languages:['English'],personality:{interest:.5},values:{},conditions:[],assignments:[]}
  const residents={resolve:()=>guest,get:()=>person,current:()=>({}),fact:noop,subscribe,serial:()=>0,minute:()=>Math.floor(instant/60000),commit:noop}
  const social={read:()=>({trust:2,liking:4}),apply:noop}
  const phone={self:yes,contact:yes,available:yes,busy:()=>false,subscribe,watch:subscribe,status:()=>({id:'phone',allowed:['sms']}),
    can:()=> 'ok',admit:()=>({}),complete:yes,release:noop}
  const guided=[],quotes=[],plans=[]
  const interrupted=scenario==='after a room interrupts planning',resume=scenario==='after reloading mid-walk'
  const failed=scenario==='after a failed route'
  const first=Promise.withResolvers()
  const route={seconds:12,unknownWait:false,more:false,sections:[{}]}
  const walking=scenario==='after a rejected refresh while walking'
  const nav={elapsed:0,async quote(req){
    quotes.push([req.actor,req.start.x])
    if(walking&&quotes.length===2)throw Error('temporary navigation failure')
    return route
  },
    plan(req){
      const delayed=(interrupted||failed)&&!plans.length
      const h={status:delayed?'pending':'ready',pose:req.start,route,result:delayed?first.promise:Promise.resolve(route),abort:new AbortController()}
      plans.push(h)
      return h
    },
    guide(id){guided.push([id,instant]);guidance.set(id,{})},cancel(h){h.abort.abort()}}
  let guidance
  const rooms={}
  function open(saved){
    guidance=new Map()
    const ctx={get:()=>nav,signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn),people:{selected:[resident],guidance},rooms}
    return messaging(clock,residents,social,phone,travel(ctx,residents,a=>rooms.active?undefined:
      {point:a==='player'?offer.point:{...offer.point,x:resident.x},connected:true}),saved)
  }
  const cleanup=[]
  let messages=open()
  const command=(op,serial,fields)=>messages.command(op,{actor:'player',to:guest,producer:'phone',serial,event:'phone/'+serial,
    expected:messages.revision(),instant,...fields})
  assert.equal(command('send',1,{offer}).status,'committed')
  await Promise.resolve()
  instant+=1518
  messages.refresh()
  assert.equal(command('read',2,{message:2}).status,'committed')
  const saved=messages.save()
  assert.ok(accepts(saved))
  assert.ok(saved.lines.every(l=>l.finished))
  assert.equal(saved.plans[0].seats[0].status,'booked')
  const trip=state=>state.plans[0].trips.find(t=>t.actor===guest)
  assert.equal(trip(saved).route,'navigation')
  assert.equal(trip(saved).departure,departure)
  if(scenario==='after moving before departure'||walking){
    instant+=60000
    resident.x+=3
    messages.refresh()
    if(walking){
      for(let i=1;i<=100;i++){
        await Promise.resolve()
        instant+=20
        resident.x=13+i/50
        messages.refresh()
      }
      assert.deepEqual(quotes,[[guest,10],[guest,13]])
    }
  }
  if(scenario==='after reload'){
    messages.stop();cleanup.splice(0).forEach(fn=>fn())
    messages=open(saved)
  }
  const indoors=scenario==='after the player exits a room'
  for(const time of [departure-60000,departure-1000,departure]){
    await Promise.resolve()
    if(indoors&&time===departure-1000)rooms.active={ground:true}
    instant=time
    messages.refresh()
  }
  if(interrupted||failed){
    assert.equal(plans.length,1)
    if(interrupted)rooms.active={ground:true}
    plans[0].status=failed?'failed':'ready'
    first.resolve(failed?undefined:route)
    await first.promise
    assert.deepEqual(guided,[])
    assert.equal(trip(messages.save()).departed,undefined)
    if(interrupted)assert.ok(plans[0].abort.signal.aborted)
    rooms.active=undefined
    if(failed){
      instant+=4999
      messages.refresh()
      assert.equal(quotes.length,1)
      assert.equal(plans.length,1)
      instant++
    }else instant+=1000
    messages.refresh()
  }
  await Promise.resolve()
  messages.refresh()
  await Promise.resolve()
  if(resume){
    assert.deepEqual(guided,[[resident.id,departure]])
    resident.x+=2
    instant+=1000
    messages.refresh()
    const midWalk=messages.save()
    assert.ok(accepts(midWalk))
    assert.equal(trip(midWalk).departed,departure)
    messages.stop();cleanup.splice(0).forEach(fn=>fn())
    messages=open(midWalk)
    await Promise.resolve()
    messages.refresh()
    await Promise.resolve()
    assert.deepEqual(guided,[[resident.id,departure],[resident.id,instant]])
    assert.deepEqual(quotes,[[guest,10],[guest,12]])
  }
  if(interrupted||failed||resume){
    messages.refresh()
    assert.equal(plans.length,2)
    assert.equal(trip(messages.save()).departed,instant)
    assert.ok(guidance.has(resident.id))
    resident.x=offer.point.x
    instant=start+5000
    messages.refresh()
    assert.equal(messages.save().plans[0].seats[0].status,'kept')
    return
  }
  if(indoors){
    assert.deepEqual(guided,[])
    assert.equal(trip(messages.save()).departed,undefined)
    rooms.active=undefined
    instant+=1000
    messages.refresh()
    await Promise.resolve()
    messages.refresh()
    await Promise.resolve()
    assert.equal(trip(messages.save()).departed,instant)
  }
  assert.deepEqual(guided,[[resident.id,instant]],JSON.stringify({quotes,trip:trip(messages.save())}))
  const expected=[[guest,10]]
  if(walking)expected.push([guest,13])
  if(!indoors&&scenario!=='without reloading')expected.push([guest,resident.x])
  assert.deepEqual(quotes,expected)
})
