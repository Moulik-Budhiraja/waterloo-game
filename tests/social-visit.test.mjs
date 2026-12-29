import test from 'node:test'
import assert from 'node:assert/strict'
import {Crowd} from '../src/crowd.ts'
import navigation from '../src/things/navigation/thing.ts'
import {messaging} from '../src/things/messaging-backend/index.ts'
import {travel} from '../src/things/messaging-backend/travel.ts'

const noop=()=>{},subscribe=()=>noop,yes=()=>true,flush=()=>new Promise(resolve=>setImmediate(resolve))
const guest='p0003',id=100116,start=Date.UTC(2026,8,17,16,30),departure=start-12000
const offer={activity:'a visit',place:'park',point:{key:'outside',level:0,x:26,y:0,z:20},start}

// Use the navigation driver and the crowd's actual selection pass. The route
// worker only needs to supply a clear stretch of pavement on this flat map.
function world(t){
  let instant=start-1800000,tick=0
  const clock={now:()=>({instant}),at:t=>({minuteOfDay:Math.floor(t/60000)%1440}),subscribe,participate:subscribe}
  const person={revision:1,languages:['English'],personality:{interest:.5},values:{},conditions:[],assignments:[]}
  const residents={resolve:(_,n)=>n===id?guest:undefined,get:()=>person,current:()=>({}),fact:noop,subscribe,serial:()=>0,
    minute:()=>Math.floor(instant/60000),commit:noop}
  const social={read:()=>({trust:2,liking:4}),apply:noop}
  const phone={self:yes,contact:yes,available:yes,busy:()=>false,subscribe,watch:subscribe,status:()=>({id:'phone',allowed:['sms']}),
    can:()=> 'ok',admit:()=>({}),complete:yes,release:noop}
  const physics={plan:{floor:()=>0,data:{areas:[],blocks:[],streets:[]}},height:()=>0,blocked:()=>false,wet:()=>false,
    roof:()=>100,move:(x,z,y,dx,dz)=>[x+dx,z+dz]}
  const rooms={live:new Map()},player={...offer.point,elapsed:0}
  const people=new Crowd(physics,[],false,undefined,100000)
  people.pool.push({id,person:{group:{},resident:noop}})
  const fixed={id,x:10,y:0,z:20,a:0,action:'talk',rank:0}
  people.seats.add(fixed,10,20,84)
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
  nav.service.quote=async req=>({seconds:12,unknownWait:false,more:false,
    sections:[{kind:'path',id:'sole',support:'ground',a:[req.start.x,req.start.z],b:[req.goal.x,req.goal.z],width:2,y0:0,y1:0}]})
  nav.service.on('requested',()=>requests.push(instant))
  nav.service.on('arrived',()=>arrivals.push(instant))
  const body=()=>people.selected.find(row=>row.id===id)
  const ctx={get:()=>nav.service,signal:session.signal,onCleanup:fn=>cleanup.push(fn),people,rooms,physics,player}
  function open(saved){
    const access=travel(ctx,residents,a=>{
      const b=a==='player'?player:body()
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
  async function book(invitation=offer){
    command('send',{offer:invitation})
    await flush()
    await advance(instant+1518)
    command('read',{message:messages.save().lines.length})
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
  return {people,requests,arrivals,book,step,seat,advance,rooms,player,body}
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
