import test from 'node:test'
import assert from 'node:assert/strict'
import {createActions,keyOf} from './index.ts'

const frame={x:8,y:0,z:-8,yaw:0}
const track={ms:10,markers:{}}
const action={id:'court/sit',stay:[1,86400000],permit:()=>true,entry:track,exit:track,loop:track}
const slot={id:'chair',frame,approaches:{front:frame},exits:[frame],clearance:.3,resources:['shared-tool']}
const placement={id:1,level:0,part:'seat',revision:1,tags:[],slots:[slot],verbs:[action.id]}
const key=keyOf('court',placement)
const geometry={ready:()=>true,clear:()=>true}
const query={actor:'a',origin:frame,level:0,radius:0,access:true,route:()=>0}
function setup(){
  const s=createActions(id=>id!=='player')
  s.place('court',[placement,{...placement,id:'1'}])
  for(const id of [1,'1'])s.bind(keyOf('court',{...placement,id}),1,geometry)
  assert.equal(s.offers(query).length,0)
  s.define('court',[action])
  return s
}
test('spatial search preserves ID types, bounds, readiness and route ordering',()=>{
  const s=setup()
  assert.equal(s.offers(query).length,2)
  assert.equal(s.offers({...query,radius:Number.MAX_VALUE}).length,2)
  assert.equal(s.offers({...query,origin:{...frame,x:7.999}}).length,0)
  for(const radius of [-1,Infinity,NaN])assert.throws(()=>s.offers({...query,radius}),RangeError)
  for(const change of [{route:()=>undefined},{actor:'player'},{access:undefined},{stay:0},{stay:86400001},{windowMs:320}])
    assert.equal(s.offers({...query,...change}).length,0)
  assert.equal(s.offers({...query,windowMs:321}).length,2)
  const detach=s.bind(key,1,geometry)
  s.bind(key,1,geometry);detach()
  assert.equal(s.inspect(key).ready,true)
  s.stop();assert.deepEqual(s.offers(query),[])
})
test('physical priority, appointment tie, replay and stale replacements',()=>{
  const s=setup(),choice=s.offers(query).find(o=>o.key===key)
  const send=(actor,serial,appointment=false)=>s.request({choice,query:{...query,actor},tick:1,producer:'test',appointment,serial})
  const a=send('a',1)
  assert.equal(send('a',1),a)
  const release=s.occupy(key,['chair'],'player','life')
  s.dispatch(1,10);assert.equal(s.status(a).phase,'refused')
  release();release()
  const ambient=send('a',2),booked=send('b',1,true)
  s.dispatch(2,20)
  assert.equal(s.status(booked).phase,'reserved')
  assert.equal(s.status(ambient).phase,'refused')
  assert.equal(s.offers(query).length,0)
  assert(s.replace(key,1,{...placement,revision:2}))
  assert.equal(s.status(booked).phase,'cancelled')
  s.bind(key,2,geometry)
  const stale=send('a',3)
  s.dispatch(3,30);assert.equal(s.status(stale).phase,'refused')
  assert.equal(s.offers(query).length,2)
})
test('previous world offers expire and listener cancellation waits one batch',()=>{
  const old=setup(),s=setup()
  const send=(choice,serial)=>s.request({choice,query,tick:1,producer:'test',serial})
  const stale=send(old.offers(query)[0],1)
  s.dispatch(1,10);assert.equal(s.status(stale).phase,'refused')
  const current=send(s.offers(query)[0],2)
  s.subscribe({phase:'reserved'},e=>s.cancel(e.attempt,'listener'))
  s.dispatch(2,20);assert.equal(s.status(current).phase,'reserved')
  s.dispatch(3,30);assert.equal(s.status(current).phase,'cancelled')
  assert.equal(s.offers(query).length,2)
})
test('replacement retires physical resources and an old disposer cannot evict a successor',()=>{
  const s=setup()
  const old=s.occupy(key,['chair'],'player','first')
  assert(old)
  assert(s.replace(key,1,{...placement,revision:2}))
  s.bind(key,2,geometry)
  const next=s.occupy(key,['chair'],'visitor','next')
  assert(next)
  old()
  assert.deepEqual(s.inspect(key).excluded,['chair'])
  next()
  assert.deepEqual(s.inspect(key).excluded,[])
})
test('a queued request cannot use a new definition of a retired verb',()=>{
  const s=createActions(()=>true)
  s.place('court',[placement])
  s.bind(key,1,geometry)
  const retire=s.define('court',[action])
  const token=s.request({choice:s.offers(query)[0],query,tick:2,producer:'routine',serial:1})
  s.dispatch(1,10)
  assert.equal(s.status(token).phase,'queued')
  retire()
  s.define('court',[action])
  s.dispatch(2,20)
  assert.equal(s.status(token).phase,'refused')
  assert.equal(s.offers(query).length,1)
})
