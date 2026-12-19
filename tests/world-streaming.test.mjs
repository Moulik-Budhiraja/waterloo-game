import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {pack} from '../tools/things/world-streaming/pack.mjs'
import {LocalGround,grid} from '../src/things/world-streaming/ground.ts'
import {select,key,WorldStreaming} from '../src/things/world-streaming/index.ts'
import {Terrain} from '../src/terrain.ts'
import {Ground} from '../src/height.ts'
import {Plan} from '../src/layout.ts'

test('signed cells, prefetch limits and strict visibility',()=>{
  assert.deepEqual([-256.001,-256,-.001,0,255.999,256].map(x=>key(x,0)),['-2_0','-1_0','-1_0','0_0','0_0','1_0'])
  assert.deepEqual([0,31.999,32,223.999,224,255.999].map(x=>select(x,70).length/5),[6,6,5,5,6,6])
  assert.deepEqual(select(1,70),select(-1,70))
  for(const v of [NaN,Infinity,-Infinity,Number.MAX_VALUE])assert.throws(()=>new WorldStreaming('x').prepare({x:v,z:0},'move'))
  const visible=x=>Terrain.prototype.near(x,0).some(([i,j])=>!i&&!j)
  assert(visible(-409.999));assert(!visible(-410))
})
test('transaction rollback and observer order',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const key=url.split('/').pop().split('.')[0]
    return Response.json({schema:1,key,version:'v',covered:true,ground:{bytes:4},bounds:[0,0,256,256]})
  })
  const w=new WorldStreaming('v'),live=new Set(),events=[]
  let fail=false
  for(const e of ['entering','ready','failed','removed'])w.on(e,n=>events.push(n.event))
  w.register({id:'test',layer:'terrain',stage:page=>({
    publish(){live.add(page.key);if(fail)throw Error('injected')},
    rollback(){live.delete(page.key)},dispose(){live.delete(page.key)},snapshot(){return page.key}
  })})
  const first=await w.prepare({x:60,z:60},'start').commit()
  assert.equal(live.size,25)
  fail=true;events.length=0
  await assert.rejects(w.prepare({x:1,z:70},'move').commit(),/injected/)
  assert.deepEqual(events,['failed']);assert.equal(w.current(),first);assert.equal(live.size,25)
  w.stop();w.stop();assert.equal(live.size,0)
})
test('all packed cells, cover nibbles, grade cuts and normals match the original survey',t=>{
  const root=mkdtempSync('../areas-')
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const result=pack(root)
  const file=n=>readFileSync(join(root,'assets/things/world-streaming',n))
  const bytes=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
  const raw=n=>readFileSync('public/assets/'+n)
  const c=JSON.parse(raw('campus.json'))
  c.assembly=JSON.parse(raw('assembly.json'))
  const old=new Ground(bytes(raw('ground.bin')),bytes(raw('cover.bin')))
  const local=new LocalGround(bytes(file(JSON.parse(file('start.json')).queries.url)))
  new Plan(structuredClone(c),old);new Plan(structuredClone(c),local)
  assert.equal(result.count,141)
  const single=c.streets.findIndex(r=>r.p.length===1)
  if(single>=0){
    const [x,z]=c.streets[single].p[0],ref=JSON.parse(file(key(x,z)+'.json')).records
    const record=JSON.parse(file(ref.url)).find(r=>r.id==='streets:'+single)
    assert.deepEqual(record.value,c.streets[single])
  }
  const a=new Terrain(c,old,{}),b=new Terrain(c,local,{})
  for(const k of c.tiles){
    const page=JSON.parse(file(k+'.json')),data=grid(bytes(file(page.ground.url)))
    local.pages.clear();local.pages.set(k,data)
    const [x,z]=page.bounds
    for(let j=0;j<512;j++)for(let i=0;i<256;i++){
      const u=x*2+i*2+3584,v=z*2+j+3584
      if(local.code(u,v)!==old.code(u,v))assert.fail('surface '+k+' '+i+' '+j)
    }
    for(let j=0;j<=128;j++)for(let i=0;i<=128;i++){
      const u=x+i*2,v=z+j*2
      if(local.at(u,v)!==old.at(u,v))assert.fail('height '+k+' '+i+' '+j)
    }
    const left=a.shape(x,z),right=b.shape(x,z)
    for(const attr of ['position','normal'])assert(Buffer.from(left.attributes[attr].array.buffer).equals(Buffer.from(right.attributes[attr].array.buffer)),attr+' '+k)
    left.dispose();right.dispose()
  }
})
test('late providers stage before transfer and abort on disposal',async t=>{
  t.mock.method(globalThis,'fetch',async url=>{
    const key=url.split('/').pop().split('.')[0]
    return Response.json({schema:1,key,version:'v',covered:true,ground:{bytes:1},bounds:[0,0,256,256]})
  })
  const w=new WorldStreaming('v'),attached=new Set()
  await w.prepare({x:58,z:58},'start').commit()
  const remove=w.register({id:'extra',layer:'props',stage:async({key})=>{
    await Promise.resolve()
    return {publish(){attached.add(key)},rollback(){attached.delete(key)},dispose(){attached.delete(key)},snapshot(){return key}}
  }})
  const transfer=w.prepare({x:1,z:70},'move')
  await transfer.commit()
  assert.equal(attached.size,30)
  remove();remove()
  assert.equal(attached.size,0)
  let release
  const hold=new Promise(r=>{release=r})
  let aborted=0
  w.register({id:'slow',layer:'props',stage:async(_,signal)=>{
    signal.addEventListener('abort',()=>aborted++)
    await hold
    throw Error('discard')
  }})
  w.stop();release()
  assert.equal(aborted,30)
})
