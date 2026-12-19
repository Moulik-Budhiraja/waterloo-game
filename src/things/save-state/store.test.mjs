import test from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.ts'
import {createHost} from '../feature-modules/index.ts'
import {validate} from '../feature-modules/storage.ts'

const id='constructor',key='waterloo.thing.1.'+id
const row=(data,version=1)=>({version,data})
const owner={id,version:1,accepts:Number.isInteger}
function fixture(raw,descriptor=owner){
  const disk=new Map(raw===undefined?[]:[[key,raw]])
  let writes=0,deny=false,quota=false
  const backend={
    getItem:k=>disk.get(k)??null,
    setItem(k,v){if(quota)throw Error();writes++;disk.set(k,v)}
  }
  const db=createStore([descriptor],()=>{if(deny)throw Error();return backend})
  return {db,disk,writes:()=>writes,deny:v=>deny=v,quota:v=>quota=v}
}

test('adopt in place, skip identical bytes and refuse stale overwrites even on equal saves',()=>{
  const f=fixture(JSON.stringify(row(3)))
  assert.deepEqual(f.db.read(id),row(3))
  f.db.write(id,row(3))
  assert.equal(f.writes(),0)
  f.disk.delete(key)
  f.db.write(id,row(3))
  assert.equal(f.db.status(id),'conflict')
  f.db.write(id,row(4))
  assert.deepEqual(f.db.read(id),row(4))
  assert.equal(f.disk.size,0)
})
test('denied storage getter, unseen bytes and retry after quota failure',()=>{
  for(const prior of [undefined,JSON.stringify(row(3))]){
    const f=fixture(prior)
    f.deny(true)
    assert.equal(f.db.read(id),undefined)
    f.db.write(id,row(5))
    f.deny(false)
    f.quota(true)
    f.db.write(id,row(5))
    assert.equal(f.db.status(id),prior?'conflict':'pending')
    assert.deepEqual(f.db.read(id),row(5))
    f.quota(false)
    f.db.write(id,row(5))
    assert.equal(f.disk.get(key),prior??JSON.stringify(row(5)))
  }
})
test('guard failures and malformed envelopes protect original until corrected restart',()=>{
  for(const raw of ['{','null','[]','{"version":1,"data":0,"x":1}',JSON.stringify(row('x')),JSON.stringify(row(5,2))]){
    const f=fixture(raw)
    assert.equal(f.db.read(id),undefined)
    f.db.write(id,row(4))
    assert.equal(f.disk.get(key),raw)
    f.disk.set(key,JSON.stringify(row(8)))
    assert.deepEqual(f.db.read(id),row(8))
  }
})
test('migration failure is isolated, conversion never mutates original or repeats after save',()=>{
  const raw=JSON.stringify(row(3))
  let n=0
  const f=fixture(raw,{...owner,version:3,migrations:{
    1:{accepts:Number.isInteger,up:x=>{n++;return x+2}},
    2:{accepts:Number.isInteger,up:x=>x*2}
  }})
  assert.deepEqual(f.db.read(id),row(10,3))
  assert.equal(f.disk.get(key),raw)
  f.db.write(id,row(10,3))
  assert.deepEqual(f.db.read(id),row(10,3))
  assert.equal(n,1)
  const broken=fixture(raw,{...owner,version:2,migrations:{1:{accepts(){throw Error()},up:x=>x}}})
  assert.equal(broken.db.read(id),undefined)
  assert.equal(broken.db.status(id),'migration-failed')
})
test('accessors and disguised sparse arrays are rejected before copying',()=>{
  let calls=0
  for(const v of [{get x(){calls++}},Object.assign(Array(1),{extra:1}),Object.defineProperty([],'extra',{value:1}),
    Object.defineProperty([1],'0',{get(){calls++}}),new (class extends Array {})()])assert.throws(()=>validate(v))
  assert.equal(calls,0)
})
test('provider alone receives the selected store across restarts',async()=>{
  const f=fixture(JSON.stringify(row(3)))
  let factories=0
  const entries=[{...owner,setup(ctx){
    assert.equal(ctx.saved,3)
    assert(!('ownedStore' in ctx))
    return {}
  }},{id:'save-state',createStore(list){factories++;assert.equal(list.length,2);return f.db},
    setup(ctx){assert.equal(ctx.ownedStore,f.db);return {}}}]
  const host=createHost(entries,{clock:{current:()=>720}})
  await host.start();host.stop();await host.start();host.stop()
  assert.equal(factories,1)
})

test('malformed direct writes and unregistered owners cannot publish or replace',()=>{
  const f=fixture(JSON.stringify(row(3)))
  f.db.read(id)
  for(const candidate of [row(4,2),{...row(4),extra:1},row(4.2),row(NaN),null,{version:1,get data(){throw Error()}}]){
    f.db.write(id,candidate)
    assert.deepEqual(f.db.read(id),row(3))
  }
  f.db.write('missing',row(5))
  assert.equal(f.db.read('missing'),undefined)
  assert.equal(f.writes(),0)
})
test('unseen corrected bytes load after a denied start without local edits',()=>{
  const f=fixture(JSON.stringify(row(3)))
  f.deny(true)
  assert.equal(f.db.read(id),undefined)
  f.deny(false)
  assert.deepEqual(f.db.read(id),row(3))
  f.deny(true)
  assert.deepEqual(f.db.read(id),row(3))
  assert.equal(f.db.status(id),'unavailable')
  f.db.write(id,row(4))
  f.deny(false)
  assert.deepEqual(f.db.read(id),row(4))
  f.db.write(id,row(4))
  assert.equal(f.disk.get(key),JSON.stringify(row(4)))
})
test('a distant target stops at the first absent own migration edge',()=>{
  const inherited=Object.create({1:{accepts:()=>true,up(){throw Error()}}})
  const f=fixture(JSON.stringify(row(3)),{...owner,version:Number.MAX_SAFE_INTEGER,migrations:inherited})
  assert.equal(f.db.read(id),undefined)
  assert.equal(f.db.status(id),'unsupported')
})
