import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,symlinkSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {catalogPlugin,catalogSource,isCatalog} from '../tools/things/feature-modules/catalog.mjs'
import {createHost} from '../src/things/feature-modules/index.ts'

const world={clock:{current:()=>720}}
const step={dt:.001,elapsed:.001,local:720}
const item=(id,requires=[],setup=()=>({}))=>({id,requires,setup})
test('production and replay substitute the feature catalogue on native and URL paths',()=>{
  let filter
  catalogPlugin().setup({onLoad(options){filter=options.filter}})
  for(const file of ['/src/things/feature-modules/catalog.ts',String.raw`C:\work\src\things\feature-modules\catalog.ts`,'things/feature-modules/catalog.ts']){
    assert(isCatalog(file)&&filter.test(file))
    assert(!isCatalog(file+'.bak')&&!filter.test(file+'.bak'))
  }
  assert(!filter.test('/src/notthings/feature-modules/catalog.ts'))
})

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

import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import fittings from '../src/things/feature-modules/thing.ts'
import {installNotices} from '../src/campus-notices.ts'
import {installDoorControl} from '../src/things/feature-modules/domtar/index.ts'
import {porterOrigin,porterYaw} from '../src/porter-plan.ts'
import {unionOrigin,unionGrade,gridAngle} from '../src/union-plan.ts'

function roomsFixture(){
  const scene=new T.Scene(),group=new T.Group()
  scene.add(group)
  const host=createHost([fittings],{...world,scene,rooms:{group},plan:{layouts:[{b:{ref:'LIB',base:6.763}}]}})
  function add(){
    const lib=new T.Group(),slc=new T.Group(),eit=new T.Group()
    lib.position.set(porterOrigin[0],6.788,porterOrigin[1])
    lib.rotation.y=porterYaw
    slc.position.set(unionOrigin[0],unionGrade+.025,unionOrigin[1])
    slc.rotation.y=gridAngle
    const mount=new T.Group(),face=new T.Group()
    mount.name='EIT door control'
    face.name='EIT door control face'
    mount.add(face)
    eit.add(mount)
    group.add(lib,slc,eit)
    return {lib,slc,eit,read:()=>[lib.children.length,slc.children.length,mount.children.length-1,face.children.length]}
  }
  return {scene,group,host,add,listeners:()=>group._listeners?.childadded?.length??0}
}
function assetFixture(url,missing){
  const scene=new T.Group(),geometry=new T.BoxGeometry(),map=new T.Texture(),material=new T.MeshBasicMaterial({map})
  const disposed=[0,0,0]
  ;[geometry,material,map].forEach((v,i)=>v.addEventListener('dispose',()=>disposed[i]++))
  const names=url.includes('notices')?['Notices0','Notices1','Notices2','Notices3']:
    url.includes('door')?['ControlBase','ControlFace','Station']:['Screen']
  for(const name of names)if(name!==missing)scene.add(Object.assign(new T.Mesh(geometry,material),{name}))
  return {scene,disposed}
}

test('door fittings batch new rooms, wait for sibling mounts and retry only on return',async t=>{
  const rooms=new T.Group(),cleanup=[]
  const old=new T.Group(),first=new T.Group(),second=new T.Group(),removed=new T.Group()
  rooms.add(old)
  rooms.addEventListener('childadded',({child})=>{if(child===first)rooms.remove(old)})
  t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>assetFixture('door'))
  await installDoorControl(rooms,{signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn)})
  const queued=t.mock.method(globalThis,'queueMicrotask')
  const other=Array.from({length:8},()=>new T.Group())
  const probes=other.map(room=>t.mock.method(room,'getObjectByName'))
  const attempts=()=>probes.reduce((n,p)=>n+p.mock.callCount(),0)
  rooms.add(...other)
  await Promise.resolve()
  assert.equal(attempts(),8)
  assert.equal(queued.mock.callCount(),1)

  // A listener registered after the installer supplies the mount during the same dispatch.
  rooms.addEventListener('childadded',({child})=>{
    if(child.children.length)return
    const mount=Object.assign(new T.Group(),{name:'EIT door control'})
    mount.add(Object.assign(new T.Group(),{name:'EIT door control face'}))
    child.add(mount)
  })
  const count=room=>room.getObjectsByProperty('name','ControlFace').length
  rooms.add(first,second,removed)
  rooms.remove(removed)
  await Promise.resolve()
  assert.deepEqual([first,second,removed].map(count),[1,1,0])
  assert.equal(attempts(),8)
  rooms.remove(first)
  assert.equal(count(first),0)
  rooms.add(first,removed)
  await Promise.resolve()
  assert.deepEqual([first,second,removed].map(count),[1,1,1])
  assert.equal(attempts(),8)
  rooms.add(new T.Group())
  cleanup[0]()
  await Promise.resolve()
  assert.equal(count(rooms),0)
})

test('room replacement, interrupted loads and late failures leave the current generation alone',async t=>{
  const {host,group,add,listeners}=roomsFixture()
  const held=[],models=[]
  let hold=true
  t.mock.method(GLTFLoader.prototype,'loadAsync',url=>{
    const model=assetFixture(url)
    if(hold)return new Promise((resolve,reject)=>held.push({resolve:()=>resolve(model),reject,model}))
    models.push(model)
    return Promise.resolve(model)
  })
  const first=host.start()
  host.stop()
  await assert.rejects(first,{name:'AbortError'})
  hold=false
  await host.start()
  const old=add()
  group.clear()
  const current=add()
  await Promise.resolve()
  assert.deepEqual(old.read(),[0,0,0,0])
  assert.deepEqual(current.read(),[1,2,2,1])
  assert.equal(held.length,3)
  for(const h of held)h.resolve()
  await new Promise(resolve=>setImmediate(resolve))
  for(const h of held)assert.deepEqual(h.model.disposed,[1,1,1])
  assert.deepEqual(current.read(),[1,2,2,1])
  assert.equal(listeners(),3)
  for(const model of models)assert.deepEqual(model.disposed,[0,0,0])
  host.stop();host.stop()
  for(const model of models)assert.deepEqual(model.disposed,[1,1,1])
  assert.equal(listeners(),0)
  assert.deepEqual(current.read(),[0,0,0,0])
  held.length=0
  hold=true
  const next=host.start()
  host.stop()
  await assert.rejects(next,{name:'AbortError'})
  hold=false
  await host.start()
  for(const h of held)h.reject(Error('stale'))
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(listeners(),3)
  assert.deepEqual(current.read(),[1,2,2,1])
  host.stop()
  assert.equal(listeners(),0)
  assert.deepEqual(current.read(),[0,0,0,0])
})

test('each failed fitting rolls back sibling observers and permits retry on the same parent',async t=>{
  const {host,add,listeners}=roomsFixture(),rooms=add()
  const log=t.mock.method(console,'error',()=>{})
  let fault,missing
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    if(url.includes(fault)&&!missing)throw Error('unavailable')
    return assetFixture(url,missing)
  })
  for([fault,missing] of [['self-check'],['campus-notices'],['door-control'],['campus-notices','Notices0'],['door-control','ControlFace']]){
    await assert.rejects(host.start(),missing?/Missing/:/unavailable/)
    assert.equal(listeners(),0)
    assert.deepEqual(rooms.read(),[0,0,0,0])
    fault='none'
    missing=undefined
    await host.start()
    assert.equal(listeners(),3)
    assert.deepEqual(rooms.read(),[1,2,2,1])
    host.stop()
  }
  assert.equal(log.mock.callCount(),5)
})

test('scene-only notices release nested observers on reparent and preserve borrowed objects',async t=>{
  const {scene,group,add}=roomsFixture()
  const model=assetFixture('notices'),cleanup=[]
  t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>model)
  await installNotices(scene,undefined,{signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn)})
  const {slc}=add()
  assert.equal(slc.children.length,2)
  group.removeFromParent()
  assert.equal(group._listeners.childadded.length,0)
  assert.equal(slc.children.length,0)
  scene.add(group)
  assert.equal(slc.children.length,2)
  const other=new T.Group()
  scene.add(other)
  other.add(slc)
  assert.equal(slc.children.length,2)
  const borrowed=Object.assign(new T.Group(),{name:'SLC notices'})
  slc.add(borrowed)
  cleanup[0]()
  assert.deepEqual(slc.children,[borrowed])
  assert.equal(other._listeners.childadded.length,0)
  assert.deepEqual(model.disposed,[1,1,1])
})

test('streamed fittings wait for the matching building, retry and attach to the current rooms',async t=>{
  const scene=new T.Scene(),group=new T.Group(),rendered=new Set(),live=new Map(),requests=[]
  const rooms={group,rendered,live}
  const host=createHost([fittings],{...world,scene,rooms,plan:{layouts:[{b:{ref:'LIB',base:6.763}}]}})
  t.after(()=>host.stop())
  const held=Promise.withResolvers()
  let fail=true
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    requests.push(url)
    if(url.includes('notices')){
      if(fail){fail=false;throw Error('transient')}
      await held.promise
    }
    return assetFixture(url)
  })
  function open(ref){
    const room={group:new T.Group(),l:{b:{ref}},ready:Promise.resolve()}
    if(ref==='SLC'){
      room.group.position.set(unionOrigin[0],unionGrade+.025,unionOrigin[1])
      room.group.rotation.y=gridAngle
    }else if(ref==='EIT'){
      const mount=Object.assign(new T.Group(),{name:'EIT door control'})
      mount.add(Object.assign(new T.Group(),{name:'EIT door control face'}))
      room.group.add(mount)
    }
    group.add(room.group)
    for(const attach of rendered)attach(room)
    live.set(room.l,room)
    return room
  }
  await host.start()
  open('AL')
  assert.deepEqual(requests,['/assets/self-check.glb'])
  const old=open('SLC')
  group.remove(old.group);live.delete(old.l)
  const current=open('SLC')
  assert.equal(current.group.children.length,0)
  held.resolve()
  await current.ready
  assert.equal(old.group.children.length,0)
  assert.equal(current.group.children.length,2)
  assert.equal(requests.filter(s=>s.includes('notices')).length,2)
  assert.equal(requests.some(s=>s.includes('door-control')),false)
  const eit=open('EIT')
  await eit.ready
  assert.ok(eit.group.getObjectByName('ControlFace'))
  assert.equal(requests.filter(s=>s.includes('door-control')).length,1)
  host.stop()
  assert.equal(current.group.children.length,0)
  assert.equal(rendered.size,0)
  await host.start()
  await Promise.all([current.ready,eit.ready])
  assert.equal(current.group.children.length,2)
  assert.ok(eit.group.getObjectByName('ControlFace'))
})

test('hiding the page saves once it has been played, and a spare untouched tab stays quiet',async t=>{
  const old=['window','document','navigator'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])
  t.after(()=>{for(const [k,d] of old)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]})
  const page=new EventTarget(),userActivation={hasBeenActive:false}
  for(const [k,value] of Object.entries({window:new EventTarget(),document:page,navigator:{userActivation}}))
    Object.defineProperty(globalThis,k,{configurable:true,value})
  const show=hidden=>{page.hidden=hidden;page.dispatchEvent(new Event('visibilitychange'))}
  let saves=0
  const host=createHost([item('a',[],()=>({save(){saves++}}))],world)
  const start=host.start()
  show(true)
  await start
  show(false);show(true)
  assert.equal(saves,0)
  userActivation.hasBeenActive=true
  show(false)
  assert.equal(saves,0)
  show(true)
  assert.equal(saves,1)
  const hide=persisted=>window.dispatchEvent(Object.assign(new Event('pagehide'),{persisted}))
  hide(true);show(true)
  assert.equal(saves,2)
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}))
  hide(false)
  assert.equal(saves,3)
  show(true)
  assert.equal(saves,3)
})
