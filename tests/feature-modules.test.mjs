import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,symlinkSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {catalogSource} from '../tools/things/feature-modules/catalog.mjs'
import {createHost} from '../src/things/feature-modules/index.ts'

const world={clock:{current:()=>720}}
const step={dt:.001,elapsed:.001,local:720}
const item=(id,requires=[],setup=()=>({}))=>({id,requires,setup})
test('discover only independent entries, validate path and identity',t=>{
  const root=mkdtempSync(join(tmpdir(),'modules-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const dir=join(root,'src/things')
  const empty=catalogSource(root)
  assert.match(empty,/return \[\]/)
  mkdirSync(join(dir,'helpers'),{recursive:true})
  assert.equal(catalogSource(root),empty)
  for(const id of ['a'.repeat(60),'a'.repeat(61),'bad--id','wrong','duplicate','link']){
    const folder=join(dir,id)
    if(id==='link')symlinkSync(join(dir,'helpers'),folder)
    else{
      mkdirSync(folder)
      writeFileSync(join(folder,'thing.ts'),`export default {id:'${id==='wrong'?'other':id}',${id==='duplicate'?"id:'duplicate',":''}setup(){return {}}}`)
    }
    if(id.length===60)assert.equal(catalogSource(root).match(/import /g).length,1)
    else assert.throws(()=>catalogSource(root),new RegExp(id))
    rmSync(folder,{recursive:true})
  }
})

test('invalid graphs and competing store factories fail before setup',async()=>{
  let starts=0
  for(const entries of [[item('a'),item('a')],[item('b',['a'])],[item('a'),item('b',['a','a'])],
    [item('a',['a'])],[item('a',['b']),item('b',['a'])],['a','b'].map(id=>({...item(id),createStore(){}}))]){
    await assert.rejects(createHost([...entries,item('c',[],()=>starts++)],world).start(),/a|b/)
  }
  assert.equal(starts,0)
})

test('overlap ready set, cancel partial setup, ignore late results, isolate update faults',async t=>{
  const errors=[]
  t.mock.method(console,'error',(...args)=>errors.push(args.slice(0,2)))
  const stale=Promise.withResolvers(),fail=Promise.withResolvers()
  let first=true,listeners=0,late=0,attached=0,lateCleanup=0
  const history=[]
  const a=item('a',[],ctx=>{
    listeners++
    ctx.onCleanup(()=>listeners--)
    ctx.onCleanup(()=>{throw Error('cleanup')})
    if(first)return fail.promise
    return {service:42,update(frame){history.push('a'+frame.tick);throw Error('tick')},teardown(){history.push('-a')}}
  })
  const b=item('b',['a'],ctx=>{
    assert.equal(ctx.get('a'),42)
    return {update(){history.push('b')},teardown(){history.push('-b');throw Error('dispose')}}
  })
  const c=item('c',[],async ctx=>{
    history.push('c')
    if(first){
      await stale.promise
      ctx.onCleanup(()=>lateCleanup++)
      if(!ctx.signal.aborted)attached++
      return {teardown(){late++},update(){attached++},save(){attached++}}
    }
    return {update(f){history.push('c'+f.tick)}}
  })
  const host=createHost([c,b,a],world)
  const start=host.start()
  assert.equal(host.start(),start)
  assert.equal(listeners,1)
  assert.deepEqual(history,['c'])
  fail.reject(Error('broken'))
  await assert.rejects(start,/a setup/)
  assert.equal(listeners,0)
  first=false
  await host.start()
  stale.resolve()
  await new Promise(setImmediate)
  host.update(step)
  host.stop()
  host.stop()
  assert.deepEqual(history,['c','c','a1','-b','-a','c1'])
  assert.deepEqual([listeners,late,lateCleanup,attached],[0,1,1,0])
  assert.deepEqual(errors,[['a','setup'],['a','cleanup'],['a','update'],['b','teardown'],['a','cleanup']])
})

test('interruption rejects immediately, failed sibling skips saves and service access expires',async t=>{
  t.mock.method(console,'error',()=>{})
  const pending=createHost([item('wait',[],()=>new Promise(()=>{}))],world)
  const start=pending.start()
  pending.stop()
  await assert.rejects(start,{name:'AbortError'})
  let ctx,saves=0
  const clock=item('game-clock',[],c=>{c.clock.bind(()=>7);return {service:3}})
  const user=item('user',['game-clock'],c=>{ctx=c;return {save(){saves++}}})
  const host=createHost([user,clock],world)
  await host.start()
  assert.equal(ctx.clock.current(),7)
  assert.equal(ctx.clock.bind,undefined)
  assert.equal(ctx.get('game-clock'),3)
  host.rollback()
  assert.equal(saves,0)
  assert.throws(()=>ctx.get('game-clock'))
  assert.throws(()=>ctx.clock.current())
  for(const deps of [[],['a']])await assert.rejects(createHost([item('a'),item('b',deps,c=>c.get('a'))],world).start(),/b setup.*a/)
})

const record=count=>JSON.stringify({version:1,data:{count}})
for(const fault of ['invalid','version','guard','denied','write','values']){
  test('isolated storage: '+fault,async t=>{
    const errors=[]
    t.mock.method(console,'error',(...args)=>errors.push(args))
    const bytes={a:({invalid:'{',version:'{"version":2,"data":{"count":3}}',guard:record('3')})[fault]??record(3),b:record(13),other:'unchanged'}
    const before=bytes.a
    let deny=fault==='write'
    const store={
      read(id){if(id==='a'&&fault==='denied')throw Error('read');return JSON.parse(bytes[id])},
      write(id,value){if(id==='a'&&deny)throw Error('write');bytes[id]=JSON.stringify(value)}
    }
    const data={},contexts={}
    const entries=['a','b'].map(id=>({id,version:1,accepts:v=>Number.isInteger(v.count),
      setup(ctx){contexts[id]=ctx;data[id]=ctx.saved??{count:0};return {save:()=>data[id]}}
    }))
    entries[0].createStore=()=>store
    const host=createHost(entries,world)
    await host.start()
    assert.equal(data.b.count,13)
    if(fault==='write'){
      data.a.count++
      contexts.a.checkpoint()
      assert.equal(bytes.a,record(3))
      host.stop()
      await host.start()
      assert.equal(data.a.count,4)
      deny=false
      host.flush()
      assert.equal(bytes.a,record(4))
    }else{
      if(fault==='values'){
        const cycle={};cycle.self=cycle
        for(const value of [Infinity,cycle,Array(1),undefined,NaN,1n,new Date()]){
          data.a={count:4,value}
          host.flush()
          assert.equal(bytes.a,before)
        }
      }else assert.equal(data.a.count,0)
      host.flush()
      assert.equal(bytes.a,before)
    }
    host.stop()
    assert.ok(errors.length)
    assert.equal(bytes.other,'unchanged')
    assert.equal(bytes.b,record(13))
  })
}

test('settlement order cannot change ticks, saves, suspension or reverse cleanup',async t=>{
  const errors=[]
  t.mock.method(console,'error',(...args)=>errors.push(args.slice(0,2)))
  const log=[],slow=Promise.withResolvers()
  const entries=['d','c','b','a'].map(id=>({
    id,requires:({b:['a'],d:['b']})[id],version:1,accepts:Number.isInteger,
    async setup(ctx){
      log.push('+'+id)
      if(id==='a')await slow.promise
      ctx.onCleanup(()=>log.push(id+'1'))
      ctx.onCleanup(()=>log.push(id+'2'))
      return {
        update({tick}){
          log.push(id+tick)
          if(id==='a'&&tick===2)throw Error('suspend')
        },
        save(){if(id==='c')throw Error('save failed');return 1},
        teardown(){log.push('-'+id)}
      }
    }
  }))
  const host=createHost(entries,world,{read(){},write(id){log.push('save '+id)}})
  const ready=host.start()
  await new Promise(setImmediate)
  host.update(step)
  host.flush()
  assert.deepEqual(log,['+a','+c'])
  slow.resolve()
  await ready
  host.update({...step,dt:0})
  host.update(step)
  host.flush()
  assert.deepEqual(log.splice(0),['+a','+c','+b','+d','a1','c1','b1','d1','save a','save b','save d'])
  host.update(step)
  host.update(step)
  host.stop()
  assert.deepEqual(log,['a2','-d','d2','d1','-b','b2','b1','-a','a2','a1','c2','c3','-c','c2','c1'])
  assert.deepEqual(errors,[['c','save'],['a','update'],['c','save']])
})
