import test from 'node:test'
import assert from 'node:assert/strict'
import {messaging,accepts} from '../src/things/messaging-backend/index.ts'
import {travel} from '../src/things/messaging-backend/travel.ts'

const noop=()=>{},subscribe=()=>noop,yes=()=>true
const guest='p0003',start=Date.UTC(2026,8,17,16,30),departure=start-12000
const offer={activity:'a visit',place:'park',point:{key:'outside',level:0,x:26,y:0,z:20},start}

for(const scenario of ['without reloading','after reload','after moving before departure','after a rejected refresh while walking','after the player exits a room'])test(`booked resident departs ${scenario}`,async()=>{
  let instant=start-1800000
  const clock={now:()=>({instant}),at:t=>({minuteOfDay:Math.floor(t/60000)%1440}),subscribe,participate:subscribe}
  const resident={id:7,x:10,y:0,z:20,a:0}
  const person={revision:1,languages:['English'],personality:{interest:.5},values:{},conditions:[],assignments:[]}
  const residents={resolve:()=>guest,get:()=>person,current:()=>({}),fact:noop,subscribe,serial:()=>0,minute:()=>Math.floor(instant/60000),commit:noop}
  const social={read:()=>({trust:2,liking:4}),apply:noop}
  const phone={self:yes,contact:yes,available:yes,busy:()=>false,subscribe,watch:subscribe,status:()=>({id:'phone',allowed:['sms']}),
    can:()=> 'ok',admit:()=>({}),complete:yes,release:noop}
  const guided=[],quotes=[]
  const route={seconds:12,unknownWait:false,more:false,sections:[{}]}
  const walking=scenario==='after a rejected refresh while walking'
  const nav={elapsed:0,async quote(req){
    quotes.push([req.actor,req.start.x])
    if(walking&&quotes.length===2)throw Error('temporary navigation failure')
    return route
  },
    plan(req){return {status:'ready',pose:req.start,route,result:Promise.resolve(route),abort:new AbortController()}},
    guide(id){guided.push([id,instant])},cancel:noop}
  const rooms={}
  function open(saved){
    const ctx={get:()=>nav,signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn),people:{selected:[resident],guidance:new Map()},rooms}
    return messaging(clock,residents,social,phone,travel(ctx,residents,a=>a==='player'&&!rooms.active?{point:offer.point,connected:true}:undefined),saved)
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
  await Promise.resolve()
  messages.refresh()
  await Promise.resolve()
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
