import test from 'node:test'
import assert from 'node:assert/strict'
import {Perception,interpolate} from '../../../src/things/perception/index.ts'
import {light,resolve} from '../../../src/things/perception/senses.ts'
import {crosses} from '../../../src/things/perception/scene.ts'
const eye={x:0,y:0,z:0},o={...eye,eye,yaw:0,world:'test'},p={x:0,y:0,z:-6,role:'torso'}
const scene={hits:()=>[],altitude:10},e={owner:'source',time:0,serial:1,revision:0,world:'test',actor:'hidden',points:[p],sound:{...p,kind:'conversation',words:'hello',voice:'sample'}}
test('hearing omits unseen people, location, private cues and words beyond half range',()=>{
 const facts=resolve({...o,yaw:Math.PI},e,{...scene,ambient:.001})
 assert.deepEqual(facts,{heard:{kind:'conversation',sector:0,band:1}})
 assert.deepEqual(resolve({...o,blind:true,camera:true},e,scene),{})
 assert.equal(resolve(o,e,scene).heard.words,'hello')
 assert.deepEqual(resolve({...o,sleep:true},e,scene),{})
 assert.deepEqual(resolve({...o,max:-1},e,scene),{})
})
test('transmission and loss count physical parts, including the second pane',()=>{
 const face={...p,detail:'face',normal:{x:0,y:0,z:1}}
 const panes=['a','a','b'].map(id=>({id,kind:'clear'}))
 const f=resolve(o,{...e,points:[face]},{...scene,hits:()=>panes})
 assert.ok(f.visible);assert.equal(f.heard,undefined)
 assert.equal(resolve(o,{...e,points:[{...face,mask:true}]},scene).visible,undefined)
 assert.equal(resolve(o,{...e,points:[{...face,V:0,z:0}]},scene).visible,undefined)
})
test('exposure and emitter falloff',()=>{
 assert.deepEqual([-90,-6,2,10,90].map(altitude=>light({...scene,altitude},eye)),[0,0,.5,1,1])
 assert.deepEqual([0,5,10,11].map(x=>light({...scene,altitude:-6,lamps:[{...eye,x}]},eye)),[1,.5,0,0])
})
test('finite wall, grazing and endpoint-only contact',()=>{
 const w={a:[-1,-3],b:[1,-3],r:0,base:0,top:3}
 assert.ok(crosses(eye,p,w));assert.ok(!crosses(eye,{...p,z:-3},w))
 assert.ok(!crosses(eye,{...p,y:7},w))
 assert.ok(crosses(eye,p,{...w,a:[1,-3],r:1}))
})
test('heading ties, jumps and uninterrupted movement',()=>{
 const a={...o,yaw:0},b={...o,x:10,yaw:-Math.PI}
 assert.equal(interpolate(a,b,.5).yaw,Math.PI/2)
 assert.equal(interpolate(a,b,.5).x,5)
 assert.equal(interpolate(a,{...b,revision:2},.5).x,0)
})
for(const [end,count] of [[0,0],[1/30,1],[.15,5],[.3,9],[1,30]])test('exclusive end '+end,()=>{
 const samples=[],notices=[],s=new Perception(undefined,i=>samples.push(i))
 s.registerScene(()=>scene);s.track('a',()=>o);s.listen('a',undefined,n=>notices.push(n))
 s.begin(e).end(end);s.advanceTo(1)
 assert.equal(samples.length,count);assert.equal(s.active,0)
 assert.deepEqual(notices.map(n=>n.type),count?['begin','end']:[])
})
test('bad inputs, duplicate deliveries, listener isolation, disposal',()=>{
 const errors=[],got=[],s=new Perception(x=>errors.push(x))
 s.registerScene(()=>scene);s.track('a',()=>o)
 s.listen('a',undefined,n=>{n.heard.words='changed';throw Error()})
 s.listen('a',undefined,n=>got.push(n.heard.words))
 assert.equal(s.emit({...e,time:NaN}).status,'invalid')
 assert.equal(s.emit(e).status,'committed');assert.equal(s.emit(e).status,'duplicate')
 s.emit({...e,serial:2});assert.deepEqual(got,['hello','hello']);assert.equal(errors.length,1)
 s.stop();s.stop();assert.equal(s.emit(e).status,'disposed')
})
import thing,{qaWorlds} from '../../../src/things/perception/thing.ts'
import {checks} from './cases.mjs'
import fixture from '../../world/findings/spec-perception/station.json' with {type:'json'}
test('station service setup, isolated boundary fixtures and cleanup',()=>{
 const rows=fixture.observations[0].actors,cleanup=[],city={}
 const residents=rows.map(([id,x,y,z,heading])=>({id,x,y,z,heading}))
 const plan={floor:(x,z)=>residents.find(r=>r.x===x&&r.z===z).y}
 globalThis.location={hostname:'localhost',search:'?qa'}
 try{
  thing.setup({get:()=>({forBody:r=>r.id}),city,people:{station:{residents}},clock:{current:()=>({})},onCleanup:f=>cleanup.push(f)})
  globalThis.walk={perception:qaWorlds.get(city),p:eye,response:{residents},plan}
  for(const n of [2,3,5])assert.ok(checks(n).length)
 }finally{
  for(const f of cleanup.reverse())f()
  delete globalThis.location;delete globalThis.walk
 }
 assert.equal(qaWorlds.has(city),false)
})
test('motion interpolates between snapshots without rescheduling the sample grid',()=>{
 for(const jump of [false,true]){
  const got=[],s=new Perception()
  s.registerScene(()=>scene);s.track('a',()=>o);s.listen('a',undefined,n=>got.push([n.type,n.time]))
  const event={...e,sound:undefined,points:[{...p,z:-43}]}
  const stream=s.begin(event)
  stream.change({...event,time:.1,motionRevision:jump?1:undefined,points:[{...p,z:-37}]})
  stream.end(.2);s.advanceTo(.2)
  assert.deepEqual(got,[['begin',jump?.1:2/30],...jump?[]:[['change',.1]],['end',.2]])
 }
})
test('detached registrations, stale observers, invalid sources and reentrant notices',()=>{
 const got=[],s=new Perception()
 s.registerScene(()=>scene)
 const old=s.track('a',()=>o)
 s.track('a',()=>o);old()
 s.track('b',()=>o)
 s.listen('a',undefined,n=>{got.push('a');if(got.length===1)s.emit({...e,serial:2})})
 s.listen('b',undefined,n=>got.push('b'))
 assert.equal(s.emit({...e,points:[{...p,value:{private:true}}]}).status,'invalid')
 assert.equal(s.emit({...e,points:[{...p,x:Infinity}]}).status,'invalid')
 s.emit(e)
 assert.deepEqual(got,['a','b','a','b'])
})
