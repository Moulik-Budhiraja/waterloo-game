import test from 'node:test'
import assert from 'node:assert/strict'
import {createStore} from './store.ts'
import {createHost} from '../feature-modules/index.ts'
import {checkpoints,jsonGuard,readonlyGuard,reusableRow,validate} from '../feature-modules/storage.ts'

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
test('an owner can start again once the damaged bytes are kept elsewhere, up to three times',()=>{
  const aside=n=>'waterloo.damaged.'+n+'.'+key
  const f=fixture('{"version":1'),service=f.db.connect(new AbortController().signal)
  f.db.read(id)
  f.quota(true)
  assert.equal(service.setAside(id),false)
  f.db.write(id,row(4))
  assert.equal(f.disk.get(key),'{"version":1')
  f.quota(false)
  for(const n of [1,2,3]){
    const broken='{"version":'+n
    f.disk.set(key,broken);f.db.read(id)
    // Loading again before the first save reuses the copy.
    for(let i=0;i<2;i++){assert.ok(service.setAside(id));f.db.read(id)}
    assert.ok(service.setAside(id))
    assert.equal(service.snapshot(id).status,'empty')
    f.db.write(id,row(n))
    assert.equal(f.db.status(id),'durable')
    assert.equal(f.disk.get(aside(n)),broken)
  }
  f.disk.set(key,'{"version":4');f.db.read(id)
  assert.equal(service.setAside(id),false)
  f.db.write(id,row(5))
  assert.equal(f.disk.get(key),'{"version":4')
  assert.equal(f.disk.has(aside(4)),false)
})
test('only unreadable records can be set aside, and another tab’s repair is never replaced',()=>{
  for(const raw of [undefined,JSON.stringify(row(3)),JSON.stringify(row(3,2)),JSON.stringify(row(3,1))]){
    const f=fixture(raw),service=f.db.connect(new AbortController().signal)
    f.db.read(id)
    assert.equal(service.setAside(id),false)
    assert.equal(service.setAside('unknown'),false)
    assert.equal(f.writes(),0)
  }
  const f=fixture('{'),service=f.db.connect(new AbortController().signal)
  f.db.read(id)
  assert.ok(service.setAside(id))
  const repaired=JSON.stringify(row(8))
  f.disk.set(key,repaired)
  f.db.write(id,row(4))
  assert.equal(f.db.status(id),'conflict')
  assert.equal(f.disk.get(key),repaired)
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

test('status readers omit payloads and keep same-status and nested notifications in order',()=>{
  const descriptor={...owner,accepts:Array.isArray}
  const f=fixture(undefined,descriptor),ctrl=new AbortController(),api=f.db.connect(ctrl.signal)
  const put=checkpoints(f.db)(descriptor,assert.fail).write,status=[],full=[]
  const read=()=>api.snapshot(id,'status')
  assert.deepEqual(read(),{id,status:'empty'})
  const off=api.watch(id,s=>{
    status.push(s)
    if(status.length===1)put([2])
  },'status')
  api.watch(id,s=>full.push(s))
  put([1]);put([2])
  f.quota(true);put([3])
  f.quota(false);put([3])
  f.deny(true);put([4]);f.deny(false)
  assert.equal(read().status,'pending')
  f.disk.set(key,JSON.stringify(row([99])))
  put([5])
  assert.deepEqual(full.map(s=>s.record.data[0]),[1,2,3,3,4,4,5])
  assert.deepEqual(status.map(s=>s.status),['durable','durable','pending','durable','unavailable','pending','conflict'])
  assert.deepEqual(status,full.map(({record,...rest})=>rest))
  assert.deepEqual(read(),status.at(-1))
  full.at(-1).record.data[0]=0
  assert.deepEqual(api.snapshot(id).record,row([5]))
  off();put([6])
  assert.equal(full.length,8)
  assert.equal(status.length,7)
  ctrl.abort()
  assert.throws(read,{name:'AbortError'})
})

test('one lazy read, detached delivery, nested checkpoints and removal during delivery',()=>{
  let reads=0,raw=JSON.stringify(row([1]))
  const db=createStore([{...owner,accepts:Array.isArray}],()=>({
    getItem(){reads++;return raw},setItem(k,v){raw=v}
  }))
  const ctrl=new AbortController(),api=db.connect(ctrl.signal),log=[]
  assert.equal(api.write,undefined)
  api.snapshot(id).record.data.push(3)
  assert.deepEqual(api.snapshot(id).record.data,[1])
  const off=api.watch(id,s=>{
    log.push(s.record.data[0])
    s.record.data.pop()
    remove()
    if(log.length===1)db.write(id,row([3]))
  })
  const remove=api.watch(id,()=>log.push('removed'))
  api.watch(id,()=>{throw Error()})
  api.watch(id,s=>log.push('last '+s.record.data[0]))
  assert.equal(reads,1)
  db.write(id,row([2]))
  db.write(id,row([3]))
  assert.deepEqual(log,[2,'last 2',3,'last 3'])
  ctrl.abort()
  off();off()
  db.write(id,row([4]))
  assert.equal(log.length,4)
  for(const operation of [()=>api.snapshot(id),()=>api.watch(id,()=>{}),()=>api.capture(),()=>api.inspect(null)])
    assert.throws(operation,{name:'AbortError'})
})

test('snapshot publishes status-only changes and reports session progress on conflict',()=>{
  const f=fixture(JSON.stringify(row(3))),api=f.db.connect(new AbortController().signal)
  const log=[]
  api.watch(id,s=>log.push(s.status))
  f.quota(true)
  f.db.write(id,row(4))
  assert.deepEqual(api.capture().issues,[{id,status:'pending'}])
  f.quota(false)
  f.db.write(id,row(4))
  f.disk.delete(key)
  f.db.write(id,row(4))
  assert.deepEqual(log,['pending','durable','conflict'])
  assert.deepEqual(api.snapshot(id).record,row(4))
  assert.deepEqual(api.capture().issues,[{id,status:'conflict'}])
})

test('inspection upgrades copies, preserves unknown data and never touches storage',()=>{
  const f=fixture(undefined,{...owner,version:2,migrations:{1:{accepts:Number.isInteger,up:n=>n+1}}})
  const api=f.db.connect(new AbortController().signal)
  const unknown={id:'unknown',version:1,data:JSON.parse('{"__proto__":false}')}
  const image={format:1,rows:[unknown,{id,...row(3)}]}
  const result=api.inspect(image)
  assert.deepEqual(result.image.rows,[{id,...row(4,2)},unknown])
  assert.deepEqual(result.issues,[{id:'unknown',status:'unregistered'}])
  result.image.rows[1].data.__proto__=true
  assert.equal(unknown.data.__proto__,false)
  for(const bad of [null,{},[],{format:2,rows:[]},{format:1,rows:[{},null]},
    {format:1,rows:[{id,...row(Infinity)}]},{format:1,rows:[unknown,unknown]}])
    assert.equal(api.inspect(bad).image,null)
  assert.equal(f.writes(),0)
  assert.equal(f.db.status(id),undefined)
  assert.deepEqual(api.capture(),{image:{format:1,rows:[]},issues:[]})
})

test('reading after an initial denial cannot authorize a default flush over unseen data',()=>{
  for(const edited of [false,true]){
    const raw=JSON.stringify(row(7)),f=fixture(raw)
    const ctrl=new AbortController(),api=f.db.connect(ctrl.signal)
    f.deny(true)
    assert.equal(f.db.read(id),undefined)
    f.deny(false)
    assert.equal(api.snapshot(id).record,undefined)
    if(edited){
      f.db.write(id,row(0))
      assert.equal(api.snapshot(id).status,'conflict')
    }
    ctrl.abort()
    assert.deepEqual(f.db.read(id),row(edited?0:7))
    assert.equal(f.disk.get(key),raw)
  }
})

test('host copies isolate both guards and every reader while preserving shared children',()=>{
  const guards=[],descriptor={...owner,accepts:v=>{guards.push(v);return true}}
  const f=fixture(undefined,descriptor)
  const api=f.db.connect(new AbortController().signal),input=Object.assign(Object.create(null),{n:-0})
  const model={left:[input],['__proto__']:input},seen=[]
  const put=checkpoints(f.db)(descriptor,assert.fail).write
  api.watch(id,s=>{s.record.data.left[0].n=3})
  api.watch(id,s=>seen.push(s.record.data))
  put(model)
  assert.equal(guards.length,2)
  assert.notEqual(guards[0],guards[1])
  input.n=4
  guards[0].left[0].n=5
  guards[1].left[0].n=6
  const first=api.snapshot(id).record
  first.data.left[0].n=7
  assert.equal(seen.length,1)
  for(const data of [seen[0],api.snapshot(id).record.data,api.capture().image.rows[0].data]){
    assert.equal(Object.hasOwn(data,'__proto__'),true)
    assert.equal(Object.getPrototypeOf(data),Object.prototype)
    assert.equal(data.left[0],data.__proto__)
    assert.equal(data.left[0].n,-0)
  }
  const raw=f.disk.get(key)
  assert.equal(raw,'{"version":1,"data":{"left":[{"n":0}],"__proto__":{"n":0}}}')
  assert.deepEqual(f.db.read(id),JSON.parse(raw))
})

test('host writes recheck mutated guard data and isolate wrapped writers',()=>{
  let invalid=false,held
  const descriptor={...owner,accepts:v=>{if(invalid)v.n=NaN;return true}}
  const f=fixture(undefined,descriptor),api=f.db.connect(new AbortController().signal)
  const put=checkpoints(f.db)(descriptor,assert.fail).write
  put({n:1})
  invalid=true
  put({n:2})
  assert.equal(f.writes(),1)
  assert.deepEqual(api.snapshot(id).record,row({n:1}))
  invalid=false
  const original=f.db.write
  f.db.write=function(k,record){
    assert.equal(this,f.db)
    held=record
    original(k,record)
  }
  put({n:3})
  held.data.n=4
  assert.deepEqual(api.snapshot(id).record,row({n:3}))
  assert.equal(f.disk.get(key),JSON.stringify(row({n:3})))
})

test('a host write compares session records even when the durable bytes differ',()=>{
  const f=fixture(' {"data":1,"version":1} '),api=f.db.connect(new AbortController().signal)
  const put=checkpoints(f.db)(owner,assert.fail).write,log=[]
  api.watch(id,s=>log.push([s.status,s.record.data]))
  put(1);put(1)
  assert.deepEqual(log,[])
  f.quota(true)
  put(2);put(3);put(3)
  f.quota(false)
  put(3);put(3)
  f.disk.delete(key)
  put(3);put(4);put(4)
  assert.deepEqual(log,[['pending',2],['pending',3],['durable',3],['conflict',3],['conflict',4]])
  assert.equal(f.disk.size,0)
})

test('the host rechecks structural edits made by the first save guard',()=>{
  let edit,calls=0
  const descriptor={...owner,accepts:jsonGuard(data=>{calls++;edit?.(data);return true})}
  const f=fixture(undefined,descriptor),api=f.db.connect(new AbortController().signal)
  const put=checkpoints(f.db)(descriptor,assert.fail).write
  const log=[]
  api.watch(id,s=>log.push(s.status))
  put({n:1})
  assert.equal(calls,2)
  for(const mutation of [
    d=>{d.n=NaN},d=>{d.n=Infinity},d=>{d.n=undefined},d=>{d.n=3n},
    d=>{d.n=new Date(0)},d=>{d.n=new Map()},d=>{d.n=new Uint8Array(2)},
    d=>{d.n=Array(3)},d=>{d.n=Object.assign(Array(1),{extra:1})},
    d=>{d.n=Object.assign([1],{extra:1})},d=>{d.n=[{back:d}]}
  ]){
    calls=0
    edit=mutation
    put({n:2})
    assert.equal(calls,1)
    assert.deepEqual(api.snapshot(id).record,row({n:1}))
  }
  assert.equal(f.disk.get(key),JSON.stringify(row({n:1})))
  assert.equal(f.writes(),1)
  assert.deepEqual(log,['durable'])
})

test('a guard can retain, recheck and edit a shared child without lending its validation',()=>{
  const held=[],again=[]
  const accepts=jsonGuard(data=>{
    held.push(data)
    if(held.length===1){
      const child={n:-0}
      data.a=child
      data.b=[child]
      data.p={['__proto__']:child}
    }else if(held.length===2){
      data.a.n=Infinity
      again.push(accepts(data))
      held[0].a.n=9
    }
    return true
  })
  const descriptor={...owner,accepts}
  const f=fixture(undefined,descriptor),api=f.db.connect(new AbortController().signal)
  const put=checkpoints(f.db)(descriptor,assert.fail).write
  put({})
  assert.deepEqual(again,[false])
  assert.equal(held.length,2)
  assert.equal(held[1].a,held[1].b[0])
  assert.equal(held[1].a,held[1].p.__proto__)
  assert.equal(held[1].a.n,Infinity)
  assert.equal(accepts(held[1]),false)
  const saved=api.snapshot(id).record.data
  assert.equal(saved.a.n,-0)
  assert.equal(saved.a,saved.b[0])
  assert.equal(saved.a,saved.p.__proto__)
  assert.equal(f.disk.get(key),JSON.stringify(row(saved)))
})

test('wrapped guards still check descriptors and a changed owner version blocks the write',()=>{
  let reads=0
  const accepts=jsonGuard(()=>true)
  const descriptor={...owner,accepts(data){
    Object.defineProperty(data,'extra',{enumerable:true,get(){reads++}})
    return accepts(data)
  }}
  const f=fixture(undefined,descriptor),put=checkpoints(f.db)(descriptor,assert.fail).write
  assert.throws(()=>put({}),/guard/)
  assert.equal(reads,0)
  let calls=0
  descriptor.accepts=jsonGuard(()=>{calls++;descriptor.version++;return true})
  put({n:1})
  assert.equal(calls,1)
  assert.equal(f.writes(),0)
  assert.equal(f.db.status(id),'empty')
})

test('both read-only checks run and a retained result cannot alter a pending checkpoint',()=>{
  const held=[]
  const descriptor={...owner,accepts:readonlyGuard(jsonGuard(data=>{held.push(data);return true}))}
  const f=fixture(undefined,descriptor),api=f.db.connect(new AbortController().signal)
  const put=checkpoints(f.db)(descriptor,assert.fail).write
  const log=[]
  api.watch(id,s=>{log.push([s.status,s.record.data.a[0].v]);s.record.data.a[0].v=7})
  const a=[{v:-0}],data={a,['__proto__']:a}
  f.quota(true)
  put(data)
  assert.equal(held.length,2)
  assert.equal(held[0],held[1])
  assert.throws(()=>{held[0].a[0].v=1},TypeError)
  a[0].v=3
  const pending=api.snapshot(id).record.data
  assert.equal(pending.a,pending.__proto__)
  assert.equal(pending.a[0].v,-0)
  pending.a[0].v=9
  assert.equal(api.snapshot(id).record.data.a[0].v,-0)
  f.quota(false)
  put(data)
  put(data)
  assert.equal(held.length,6)
  assert.equal(f.disk.get(key),JSON.stringify(row(data)))
  assert.equal(f.writes(),1)
  assert.deepEqual(log,[['pending',-0],['durable',3]])
  const loaded=checkpoints(f.db)(descriptor,assert.fail).saved
  loaded.a[0].v=10
  assert.equal(api.snapshot(id).record.data.a[0].v,3)
})

test('a changed second guard or an ordinary store gets a private mutable copy',()=>{
  const seen=[]
  const descriptor={...owner,accepts:readonlyGuard(function(data){
    assert.equal(this,descriptor)
    seen.push(data)
    this.accepts=function(next){seen.push(next);next.rows.push(2);return true}
    return true
  })}
  const f=fixture(undefined,descriptor)
  checkpoints(f.db)(descriptor,assert.fail).write({rows:[1]})
  assert.equal(seen.length,2)
  assert.deepEqual(seen[0].rows,[1])
  assert.deepEqual(seen[1].rows,[1,2])
  assert.equal(f.disk.get(key),JSON.stringify(row({rows:[1]})))
  const read=readonlyGuard(()=>true)
  const submitted={rows:[3]}
  const plain={read(){},write(k,record){record.data.rows.push(4)}}
  checkpoints(plain)({...owner,accepts:read},assert.fail).write(submitted)
  assert.deepEqual(submitted.rows,[3])
})

test('reusable results preserve aliases and do not certify malformed input',()=>{
  const a=[-0],data=reusableRow({a,b:a})
  a[0]=3
  assert.equal(data.a,data.b)
  assert.equal(data.a[0],-0)
  assert.throws(()=>data.a.pop(),TypeError)
  let reads=0
  const cyclic={}
  cyclic.self=cyclic
  const f=fixture(undefined,{...owner,accepts:()=>true})
  const put=checkpoints(f.db)({...owner,accepts:readonlyGuard(()=>true)},assert.fail).write
  for(const bad of [cyclic,[NaN],{n:undefined},Array(2),new Date(),new Map(),{[Symbol()]:2},
    Object.defineProperty({},'hidden',{value:4}),{get n(){reads++;return 2}},new Proxy({},{})]){
    const value=reusableRow(bad)
    assert.throws(()=>put({results:[value]}))
  }
  assert.equal(reads,0)
  assert.equal(f.writes(),0)
})
