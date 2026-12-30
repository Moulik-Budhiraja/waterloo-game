import test from 'node:test'
import assert from 'node:assert/strict'
import {travel} from '../src/things/messaging-backend/travel.ts'
import {terms} from '../src/things/messaging-backend/plans.ts'

for(const lateFailure of [false,true])test(lateFailure?'a released quote rejecting late cannot erase its replacement':'a failed current quote can be retried',async()=>{
  const old=Promise.withResolvers(),next=Promise.withResolvers(),pending=[old,next]
  const nav={elapsed:0,quote:()=>pending.shift().promise}
  const actor='resident/7',resident={id:7,x:10,y:0,z:20}
  const ctx={get:()=>nav,people:{selected:[resident],guidance:new Map()},rooms:{},signal:new AbortController().signal,onCleanup(){}}
  const trips=travel(ctx,{resolve:()=>actor,fact:()=>undefined},()=>undefined)
  const offer=terms({activity:'lunch',place:'park',point:{key:'outside',level:0,x:30,y:0,z:20},start:60000},1,0)
  trips.prepare(actor,offer,0)
  if(lateFailure)trips.release(actor,offer)
  else{
    old.reject(Error('navigation worker failed'))
    await old.promise.catch(()=>{})
    assert.equal(trips.quote(actor,offer,1),undefined)
  }
  trips.prepare(actor,structuredClone(offer),1)
  next.resolve({seconds:12,unknownWait:false,more:false})
  await next.promise
  const expected={route:'navigation',duration:12000}
  assert.deepEqual(trips.quote(actor,offer,2),expected)
  if(lateFailure){
    old.reject(Error('navigation worker failed'))
    await old.promise.catch(()=>{})
    assert.deepEqual(trips.quote(actor,offer,3),expected)
  }
})
