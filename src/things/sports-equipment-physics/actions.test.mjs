import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3 as V} from 'three'
import {Bindings} from '../character-animation/rig.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {SportsEquipment} from './service.ts'
import {grip,launch,plan} from './motion.ts'
import {profile} from './profiles.ts'
const bytes=await readFile('public/assets/student.glb')
async function actor(id){
 const model=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
 const body=await new Bindings().bindBody(id,1,model,37,new AbortController().signal)
 body.root=model
 return {actor:id,body,side:'R',serial:id,revision:1,allowed:()=>true,aim:()=>({heading:0}),commit:()=>true,reaction:()=>{}}
}
function setup(){
 const physics=new PhysicsService(),sport=new SportsEquipment(physics),events=[]
 sport.actions.on(e=>events.push(e))
 sport.supplySurface(()=>({air:false}))
 return {physics,sport,events}
}
for(const [kind,motion] of [['basketball','set'],['volleyball','set'],['baseball','pitch'],['football','spiral'],['disc','disc'],['tennis','pass'],['tennis','toss']]){
 test(motion+' '+kind,async()=>{
  const {physics,sport,events}=setup(),r={...await actor('0'),motion},p=profile(kind)
  const {center,orientation}=grip(r,p,0,r.aim())
  r.object=sport.register({owner:'game',kind,id:kind,mode:'held',position:center.toArray(),orientation:orientation.toArray()}).handle
  assert.ok(sport.act(r).ok)
  physics.advance(2)
  const releases=events.filter(e=>e.kind==='released')
  assert.equal(releases.length,1,JSON.stringify(events.slice(-2)))
  const shot=launch(p,motion,r.aim())
  assert.deepEqual(releases[0].velocity,shot.velocity)
  assert.deepEqual(releases[0].spin,shot.spin)
  assert.ok(Math.abs(releases[0].time-plan(p,motion).release)<=1/120)
  assert.equal(events.at(-1).kind,'finished')
 })
}
for(const order of [['2','10'],['10','2']])test('contest '+order,async()=>{
 const {physics,sport,events}=setup(),patch=new V(.192,1.364,-.356)
 const object=sport.register({owner:'game',kind:'baseball',id:'b',gravity:false,position:[.192,1.364,-2.3926],velocity:[0,0,10]}).handle
 for(const id of order)assert.ok(sport.act({...await actor(id),motion:'catch',object,patch:()=>patch}).ok)
 physics.advance(.4)
 assert.deepEqual(events.filter(e=>e.kind==='held').map(e=>e.actor),['10'])
 assert.equal(sport.read(object).mode,'held')
 assert.equal(physics.states().length,1)
})
test('only a fresh press at finish can use the next object',async()=>{
 const {physics,sport}=setup(),r={...await actor('0'),motion:'set'}
 const add=(id,x)=>sport.register({owner:'game',kind:'basketball',id,mode:'held',position:[x,1.275,-.316]}).handle
 r.object=add('one',0)
 const first=sport.act(r)
 assert.ok(first.ok);assert.equal(sport.act(r),first)
 physics.advance(59/120)
 const next={...r,object:add('two',0),serial:'next'}
 assert.equal(sport.act(next).ok,false)
 physics.advance(1/120)
 assert.ok(sport.act({...next,serial:'fresh'}).ok)
})
test('missing wrist and refused possession leave catch available',async()=>{
 const {physics,sport,events}=setup(),patch=new V(.192,1.364,-.356)
 const object=sport.register({owner:'game',kind:'baseball',id:'b',gravity:false,position:[.192,1.364,-2.3926],velocity:[0,0,10]}).handle
 for(const id of ['0','1','2']){
  const r=await actor(id)
  if(id==='0')delete r.body.bones.HandR
  assert.equal(sport.act({...r,motion:'catch',object,patch:()=>patch,commit:()=>id==='2'}).ok,id!=='0')
 }
 physics.advance(.3)
 assert.deepEqual(events.filter(e=>e.kind==='held').map(e=>e.actor),['2'])
})
