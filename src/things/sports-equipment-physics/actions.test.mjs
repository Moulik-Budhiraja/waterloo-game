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

import {strokes,reference} from './tools.ts'
async function stroke(motion,options={}){
 const {physics,sport,events}=setup(),[kind]=strokes[motion]
 const r={...await actor('0'),motion,...options}
 const serve=motion==='serve'
 if(options.scale)r.body.root.scale.multiplyScalar(options.scale)
 const position=serve?grip({...r,motion:'toss',side:'L'},profile(kind),0,r.aim()).center.toArray():reference(motion)
 r.object=sport.register({owner:'game',kind,id:kind,gravity:serve,mode:serve?'held':'awake',position}).handle
 return {physics,sport,events,r}
}
for(const motion of Object.keys(strokes))test(motion+' uses one solved impact, no synthetic release',async()=>{
 const {physics,sport,events,r}=await stroke(motion)
 const impacts=[]
 physics.on('impact',e=>impacts.push(e))
 const receipt=sport.act(r)
 assert.ok(receipt.ok,receipt.reason)
 assert.equal(sport.act(r),receipt)
 physics.advance(2)
 const hits=events.filter(e=>e.kind==='hit')
 assert.equal(hits.length,1,JSON.stringify(events.at(-1)))
 const [hit]=hits
 assert.equal(hit.episode,impacts[0].episode)
 assert.deepEqual(hit.friction,impacts[0].friction)
 assert.ok(Math.abs(hit.time-strokes[motion][2])<=1/120)
 assert.equal(events.filter(e=>e.kind==='released').length,+(motion==='serve'))
 assert.equal(events.at(-1).kind,'finished')
 assert.equal(physics.states().length,1)
})
test('serve inherits the moving platform velocity exactly once',async()=>{
 const {physics,sport,events,r}=await stroke('serve',{aim:()=>({heading:0,velocity:[1,0,0],support:[1,0,0]})})
 const slab=physics.registerBody({owner:'test',id:'platform',mode:'driven',position:[0,-.025,0],
  parts:[{id:'top',shape:{kind:'box',half:[5,.025,5]}}]})
 assert.ok(physics.drive(slab.handle,physics.read(slab.handle),{position:[1,-.025,0]},1).ok)
 assert.ok(sport.act(r).ok)
 for(let i=1;i<=120;i++){
  r.body.root.position.x=i/120
  physics.advance(1/120)
 }
 const toss=events.find(e=>e.kind==='released')
 assert.ok(Math.abs(toss.position[0]-.4)<.005)
 assert.deepEqual(toss.velocity.slice(0,2),[1,4.6])
 assert.equal(events.filter(e=>e.kind==='hit').length,1)
})
test('permission loss after toss preserves the free ball and retires the tool',async()=>{
 let allowed=true
 const {physics,sport,events,r}=await stroke('serve',{allowed:()=>allowed})
 assert.ok(sport.act(r).ok)
 physics.advance(.3)
 allowed=false
 physics.advance(.7)
 assert.equal(events.filter(e=>e.kind==='cancelled').length,1)
 assert.equal(events.filter(e=>e.kind==='hit').length,0)
 assert.equal(sport.read(r.object).mode,'awake')
 assert.equal(physics.states().length,1)
})
test('central blade sweep transfers normal momentum to puck and opposite reaction',()=>{
 const {physics,sport}=setup()
 const puck=sport.register({owner:'game',kind:'puck',id:'puck',position:[0,1,-.12],gravity:false}).handle
 const blade=physics.registerBody({owner:'game',id:'blade',mode:'driven',material:'face',position:[0,1,0],
   parts:[{id:'face',shape:{kind:'box',half:[.0001,.0001,.012]}}]}).handle
 let event
 physics.on('impact',e=>{event=e})
 assert.ok(physics.drive(blade,physics.read(blade),{position:[0,1,-.1]},1/120).ok)
 physics.advance(1/120)
 assert.ok(Math.abs(physics.read(puck).velocity[2]+18.6)<.01)
 assert.ok(Math.abs(event.impulse-3.069)<.005)
 assert.ok(event.reaction.some(v=>Math.abs(v[2]-3.069)<.005))
})

test('physical takeover drops the moving implement once and retires it on disposal',async()=>{
 const {physics,sport,events,r}=await stroke('bat')
 assert.ok(sport.act(r).ok)
 physics.advance(5/120)
 const old=physics.states().find(b=>b.owner==='stroke')
 physics.advance(1/120)
 const before=physics.states().find(b=>b.owner==='stroke')
 assert.equal(sport.cancel(r.serial,'takeover'),true)
 assert.equal(sport.cancel(r.serial,'takeover'),false)
 const [drop]=events.filter(e=>e.kind==='toolReleased')
 const after=physics.read(drop.tool)
 assert.equal(after.mode,'awake')
 assert.ok(after.velocity.every((v,i)=>Math.abs(v-120*(before.position[i]-old.position[i]))<1e-8))
 assert.ok(Math.hypot(...after.spin)>0)
 physics.advance(.03)
 assert.equal(events.filter(e=>e.kind==='hit').length,0)
 sport.dispose()
 assert.equal(physics.states().length,0)
})

test('a newly closed door cancels a stroke and reopening permits a fresh attempt',async()=>{
 const {physics,sport,events,r}=await stroke('racket')
 assert.ok(sport.act(r).ok)
 physics.advance(.025)
 const panel=physics.registerBody({owner:'court',id:'door',mode:'static',position:[.78,1.05,-.3815],
   parts:[{id:'door',shape:{kind:'box',half:[.1,.12,.005]}}]})
 assert.ok(panel.ok,panel.reason)
 physics.advance(.4)
 assert.equal(events.filter(e=>e.kind==='hit').length,0)
 assert.equal(events.filter(e=>e.kind==='cancelled').length,1)
 assert.match(events.find(e=>e.kind==='cancelled').cause,/blocked door/)
 physics.remove(panel.handle)
 assert.ok(sport.act({...r,serial:'open'}).ok)
 physics.advance(.4)
 assert.equal(events.filter(e=>e.kind==='hit').length,1)
})
test('reject a bad height without starting a serve or releasing the ball',async()=>{
 const {physics,sport,events,r}=await stroke('serve',{heightRatio:2.01})
 assert.equal(sport.act(r).ok,false)
 assert.equal(events.length,0)
 assert.equal(physics.states().length,1)
 assert.equal(sport.read(r.object).mode,'held')
})

for(const motion of ['kick','palm'])test('borrow the live '+motion+' collider without registering another limb',async()=>{
 const {physics,sport,events,r}=await stroke(motion)
 const avatar={body:r.body,group:r.body.root},player={x:0,y:0,z:0,elapsed:0}
 const falls=physics.connectRigs({avatar,player,people:{selected:[]},city:{drive:{},life:{},state:{data:{}}}})
 const receipt=sport.act(r)
 assert.ok(receipt.ok,receipt.reason)
 assert.equal(physics.states().filter(b=>b.owner==='stroke').length,0)
 for(let i=0;i<40;i++){
  player.elapsed+=1/60
  falls.prepare(1/60)
  physics.advance(1/60)
 }
 const hits=events.filter(e=>e.kind==='hit')
 assert.equal(hits.length,1,JSON.stringify(events.at(-1)))
 assert.equal(hits[0].tool.owner,motion==='kick'?'rig/FootR':'rig/HandR')
 assert.ok(Math.abs(hits[0].time-strokes[motion][2])<1/120)
})
for(const scale of [.9,1.1])test('scaled serve '+scale,async()=>{
 const {physics,sport,r,events}=await stroke('serve',{heightRatio:scale,scale})
 const result=sport.act(r)
 assert.ok(result.ok,result.reason)
 physics.advance(1)
 const release=events.find(e=>e.kind==='released')
 assert.ok(release,JSON.stringify(events.at(-1)))
 assert(Math.abs(release.velocity[1]-2*(1.07375*scale+1.22625))<1e-6)
 assert.equal(events.filter(e=>e.kind==='hit'||e.kind==='miss').length,1,JSON.stringify(events.at(-1)))
})

test('consumed set cannot release a new grip after a reload',async()=>{
 const {physics,sport}=setup(),r={...await actor('0'),motion:'set'}
 const {center,orientation}=grip(r,profile('basketball'),0,r.aim())
 const d={owner:'sport-pickup-basketball',id:'one',kind:'basketball',mode:'held',
   position:center.toArray(),orientation:orientation.toArray(),writePose(){},
   authority:{holder:'0',revision:1,profileRevision:1,transfer:0,acquire:()=>true,returnBody(){}}}
 const first=sport.register(d)
 r.object=first.handle
 const receipt=sport.act(r)
 assert.ok(receipt.ok)
 physics.advance(.25)
 assert.equal(sport.act(r),receipt)
 const saved=sport.save()
 assert.equal(saved.objects[0].transfer,1)
 assert.equal(saved.objects[0].outcome,'released')
 sport.dispose()
 const live=new SportsEquipment(physics,undefined,saved)
 const next=live.register({...d,authority:{...d.authority,transfer:2}})
 assert.ok(next.ok)
 const again={...r,object:next.handle}
 assert.equal(live.act(again).reason,'stale action')
 assert.equal(live.read(next.handle).mode,'held')
 assert.equal(live.read(first.handle),null)
 assert.ok(live.act({...again,serial:'another'}).ok)
 physics.advance(.5)
 assert.equal(live.save().objects[0].transfer,3)
 assert.equal(physics.states().length,1)
})
