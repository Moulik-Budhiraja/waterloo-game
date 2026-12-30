import test from 'node:test'
import assert from 'node:assert/strict'
import {travel} from '../src/things/messaging-backend/travel.ts'

for(const busy of ['seat','route','room','guidance',null])test(`late social trip ${busy?'yields to '+busy:'guides an idle resident'}`,async()=>{
  const resident={id:7,x:10,y:0,z:20,a:.5},actor='resident/7'
  const {promise,resolve}=Promise.withResolvers()
  const calls=[],handle={result:promise,status:'planning',abort:new AbortController()}
  const nav={elapsed:0,
    plan(req){
      calls.push('plan')
      handle.pose=req.start
      return handle
    },
    guide(id){calls.push(['guide',id])},
    cancel(h){calls.push(h===handle?'cancel':'wrong handle')}
  }
  const ctx={get:()=>nav,people:{selected:[resident],guidance:new Map()},rooms:{},signal:new AbortController().signal,onCleanup(){}}
  const trips=travel(ctx,{resolve:()=>actor},()=>resident)
  const terms={kind:'social',reference:'lunch',point:{key:'outside',x:30,y:0,z:20},start:1000}
  trips.depart(1,{actor,route:'navigation'},terms)
  assert.deepEqual(calls,['plan'])
  const existing={}
  if(busy==='guidance')ctx.people.guidance.set(resident.id,existing)
  else if(busy==='room')ctx.rooms.active={}
  else if(busy)resident[busy]={}
  handle.status='ready'
  handle.route={sections:[{}]}
  resolve(handle.route)
  await promise
  assert.deepEqual(calls,['plan',busy?'cancel':['guide',resident.id]])
  if(busy==='guidance')assert.equal(ctx.people.guidance.get(resident.id),existing)
})

test('a released route failing late cannot discard guidance for a replacement',async()=>{
  const actor='resident/7',resident={id:7,x:10,y:0,z:20,a:0},guided=[]
  const old=Promise.withResolvers(),next=Promise.withResolvers(),pending=[old,next]
  const nav={elapsed:0,plan(req){
    return {status:'ready',pose:req.start,result:pending.shift().promise,abort:new AbortController()}
  },guide(id){guided.push(id)},cancel(h){h.abort.abort()}}
  const ctx={get:()=>nav,people:{selected:[resident],guidance:new Map()},rooms:{},signal:new AbortController().signal,onCleanup(){}}
  const trips=travel(ctx,{resolve:()=>actor},()=>undefined)
  const terms={kind:'social',reference:'lunch',point:{key:'outside',x:30,y:0,z:20},start:1000}
  const trip={actor,route:'navigation',departure:0}
  trips.depart(1,trip,terms)
  trips.release(actor,terms)
  trips.depart(2,trip,terms)
  assert.equal(trips.guidance(actor,terms),'planning')
  next.resolve({sections:[{}]})
  await next.promise
  old.reject(Error('old route failed'))
  await old.promise.catch(()=>{})
  assert.equal(trips.guidance(actor,terms),'guided')
  assert.deepEqual(guided,[resident.id])
})
