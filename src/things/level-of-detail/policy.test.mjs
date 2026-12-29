import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,PerspectiveCamera,Vector3} from 'three'
import {pixels,project,choose} from './policy.ts'
import {Resources} from './resources.ts'
import {runPolicy} from '../../../tools/things/level-of-detail/controls.mjs'

test('qualification, retreat and device ordering',runPolicy)
test('physical target and near-plane fallback',()=>{
  assert.equal(pixels(.1,.16,1440,900),72)
  assert.equal(pixels(2,0,1440,900),1440)
  const camera=new PerspectiveCamera(90,1,.1,100)
  const v={camera,width:100,height:100}
  const box=new Box3(new Vector3(-2,-1,-3),new Vector3(2,1,-1))
  assert(project(box,v)>=200)
  box.max.z=0
  assert.equal(project(box,v),Infinity)
  const choices=[{level:0,missing:30},{level:1,qualified:true,limit:1,missing:10}]
  assert.equal(choose(choices,1,'fine',0).winner.level,0)
  assert.equal(choose(choices,0,'fine',0).winner.level,1)
})
test('shared decode, retention, active deadline and cancellation',async()=>{
  const r=new Resources()
  let releases=0
  const load=async()=>({release(){releases++}})
  const a=r.acquire('A','one',load),b=r.acquire('A','two',load)
  assert.equal(await a.ready,await b.ready)
  a.release(true);assert.equal(releases,0)
  b.release();r.advance(1.999);assert.equal(releases,0)
  r.advance(.001);assert.equal(releases,1)
  const stale=r.acquire('B','two',()=>new Promise(()=>{}))
  r.pause(true);r.advance(50);r.pause(false);r.advance(44.999)
  assert.equal(r.owners('B'),1)
  r.advance(.001)
  await assert.rejects(stale.ready,/Timeout/)
})

import {Detail,partKey} from './index.ts'
import {Matrix4} from 'three'
test('detail snapshots are independent of terrain load order',()=>{
  const view={camera:new PerspectiveCamera(90,1,.1,100),width:100,height:100,pass:'eye',profile:'fine',signature:'test'}
  const snapshot=(tiles)=>{
    const service=new Detail()
    for(const [area,instance] of tiles)service.registerPart({
      area,owner:'ground',instance,part:'tile',batch:instance,passes:['eye'],apply(){},
      bounds:new Box3(new Vector3(-1,-1,-10),new Vector3(1,1,-8)),
      levels:[{level:0,draws:1,triangles:2,bytes:0,missing:0,proof:()=>true}]})
    service.select(view)
    return [service.snapshot(),service.snapshot('2_-1')]
  }
  const tiles=[['2_-1','b'],['2_-2','c'],['2_-1','a']]
  const [all,local]=snapshot(tiles)
  assert.deepEqual(snapshot(tiles.toReversed()),[all,local])
  assert.equal(all.length,3)
  assert.deepEqual(local.map(([key,s])=>[JSON.parse(key)[2],s.level]),[['a',0],['b',0]])
})
test('one batch decision across passes, revisions, cleanup and reference',async()=>{
  const service=new Detail(),camera=new PerspectiveCamera(90,1,.1,100)
  const v={camera,width:100,height:100,pass:'eye',profile:'fine',signature:'test'}
  const selected=[],events=[]
  const stop=service.observe(n=>events.push(n.event))
  const bounds=new Box3(new Vector3(-1,-1,-10),new Vector3(1,1,-8))
  const p={area:'0_0',owner:'art',instance:'0',part:'seat',batch:'bench',revision:0,
    bounds,variant:'grey',transform:new Matrix4(),bindings:[],passes:['eye','mirror'],
    levels:[0,1].map(level=>({level,draws:1,triangles:10-level,bytes:0,missing:0,limit:72,proof:v=>v.pass==='eye'})),
    apply:level=>selected.push(level)}
  const remove=service.registerPart(p)
  assert.throws(()=>service.registerPart(p))
  const other={...p,instance:'1',levels:p.levels.slice(0,1)}
  const off=service.registerPart(other)
  service.select(v)
  assert.deepEqual(selected,[0,0])
  assert.equal(service.selection(partKey(other)).projection,project(bounds,v))
  service.select(v,[{...v,pass:'mirror'}],{draws:0})
  assert.equal(service.selection(partKey(other)).reason,'budget overrun')
  off();off()
  service.select(v)
  assert.equal(service.selection(partKey(p)).level,1)
  service.select(v,[{...v,pass:'mirror'}])
  assert.equal(selected.at(-1),0)
  service.full=true;service.select(v);assert.equal(selected.at(-1),0)
  service.full=false
  let resolve,releases=0
  service.changePart(partKey(p),{prepare:()=>new Promise(r=>resolve=r)})
  const prep=service.prepareViews([v],new AbortController().signal)
  service.changePart(partKey(p),{variant:'snow'})
  resolve({release:()=>releases++})
  await assert.rejects(prep.ready,{name:'AbortError'})
  assert.equal(releases,1)
  prep.release();remove();stop()
  assert.equal(service.snapshot().length,0)
  assert(events.includes('requested')&&events.includes('failed')&&!events.includes('ready'))
})
test('cold payload wins only with evidence and overrun never buys permission',()=>{
  const options=[{level:0,missing:1,bytes:30,draws:2,triangles:10},
    {level:1,missing:2,bytes:10,draws:1,triangles:5,qualified:true,limit:72}]
  assert.equal(choose(options,50,'fine').winner.level,0)
  const r=choose(options,73,'touch',undefined,{bytes:15})
  assert.equal(r.winner.level,0);assert(r.overrun)
})

test('detail keeps proof and draw order when live parts change batches',()=>{
  const service=new Detail()
  const view={camera:new PerspectiveCamera(90,1,.1,100),width:100,height:100,pass:'eye',profile:'fine',signature:'eye'}
  const proofs=[],drawn=[]
  function part(instance,batch){
    return {area:'A',owner:'sign',instance,part:'letters',batch,revision:0,passes:['eye','mirror'],
      bounds:new Box3(new Vector3(-1,-1,-10),new Vector3(1,1,-8)),
      levels:[0,1].map(level=>({level,draws:1,triangles:8-4*level,bytes:12,missing:0,limit:72,
        proof:pass=>{if(level)proofs.push(instance);return pass.pass==='eye'}})),
      apply:level=>drawn.push(instance+level)}
  }
  const a=part('a','one'),b=part('b','two'),c=part('c','one')
  service.registerPart(a)
  const remove=service.registerPart(b)
  service.registerPart(c)
  function check(order,applied,extra=[]){
    proofs.length=drawn.length=0
    service.select(view,extra)
    assert.equal(proofs.join(''),order)
    assert.equal(drawn.join(''),applied)
  }
  check('abc','a1c1b1')
  check('abc','a1c1b1')
  c.batch='two'
  check('abc','a1b1c1')
  service.changePart(partKey(b),{batch:'one'})
  check('aabbcc','a0b0c0',[{...view,pass:'mirror'}])
  remove()
  check('ac','a1c1')
  service.registerPart(b)
  check('acb','a1b1c1')
})

test('a later fallback, cost change or restart cannot rewrite a retained detail snapshot',()=>{
  const service=new Detail()
  const view={camera:new PerspectiveCamera(90,1,.1,100),width:100,height:100,pass:'eye',profile:'fine',signature:'eye'}
  const calls=[]
  const source={area:'A',owner:'sign',instance:'1',part:'face',batch:'one',revision:0,passes:['eye'],
    bounds:new Box3(new Vector3(-1,-1,-10),new Vector3(1,1,-8)),
    levels:[{level:0,draws:2,triangles:8,bytes:12,missing:0,limit:Infinity,proof:()=>true}],
    apply:level=>calls.push(level)}
  service.registerPart(source)
  service.select(view)
  const first=service.snapshot(),saved=structuredClone(first)
  const key=partKey(source)
  const remove=service.registerPart({...source,instance:'2',
    levels:[...source.levels,{...source.levels[0],level:1,triangles:4,limit:72}]})
  service.select(view)
  const mixed=service.selection(key)
  assert.equal(mixed.reason,'group fallback')
  assert.equal(mixed.level,0)
  remove()
  Object.assign(source.levels[0],{draws:3,triangles:6,bytes:15,missing:2})
  source.bounds.max.x+=1
  service.select(view)
  assert.equal(service.selection(key).reason,'full')
  assert.deepEqual(service.selection(key).cost,{draws:3,triangles:6,bytes:15,missing:2})
  assert.notEqual(service.selection(key).projection,mixed.projection)
  assert.deepEqual(mixed.cost,{draws:2,triangles:8,bytes:12,missing:0})
  service.select(view,[],{bytes:1})
  assert.equal(service.selection(key).reason,'budget overrun')
  service.restart()
  assert.equal(service.selection(key),undefined)
  service.select(view)
  assert.equal(service.selection(key).reason,'full')
  assert.deepEqual(first,saved)
  assert.deepEqual(calls,[0,0,0,0,0,0])
})
