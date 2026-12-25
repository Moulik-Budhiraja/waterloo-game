import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {approach,sample} from './motion.ts'
import {bindSupport,reserve} from './support.ts'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {cost} from './cost.ts'
const e={profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true}
function stage(kind){
  const api=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
  const {id,release}=bindSupport(api,kind,'RSH/1/-381.81/78.90',{x:-381.81,y:3.099,z:78.9,seat:-.836163},'RSH',1,()=>{})
  let serial=0
  return {api,release,take:(target,actor='player',proof=e)=>reserve(api,id,target,actor,String(++serial),proof),
    load:t=>api.contact(t,{...e,actor:t.actor,target:t.target,confirmed:true}),read:()=>api.read(id,'player')}
}
test('assisted approach and separate seat, quilt and mattress beats',()=>{
  assert.deepEqual([0,.384,.385,1.77,2.344,2.357].map(approach),[300,300,301,1383,1832,1842])
  assert.deepEqual(sample(250,true),{weight:1,settle:0,knees:0,back:0})
  assert.deepEqual(sample(930,true),{weight:1,settle:1,knees:1,back:0})
  assert.equal(sample(1590,true).back,1)
  assert.equal(sample(1590,false).back,0)
})
test('both cushions exclude spanning use through the entire handoff',()=>{
  const {api,load,take,read}=stage('sofa')
  const a=take('left'),b=take('right','resident')
  assert(!take('lie'))
  assert(load(a).ok&&load(b).ok)
  assert.deepEqual(read().occupants,['left','right'])
  api.release(a,'exit');assert(!take('lie'))
  api.release(b,'exit')
  const lie=take('lie')
  assert(load(lie).ok)
  assert(!take('left','resident')&&!take('right','resident'))
})
for(const kind of ['bed','chair'])test(kind+' rejects lost route, stale contact and unauthorised actor',()=>{
  const {api,take,load,read,release}=stage(kind),target=kind==='bed'?'lie':'left'
  assert(!take(target,'player',{...e,clear:false}))
  assert(!take(target,'outsider'))
  const t=take(target)
  api.release(t,'cancel')
  assert(!load(t).ok)
  const now=take(target,'resident')
  assert(load(now).ok&&load(now).ok)
  assert.deepEqual(read().occupants,[target])
  api.release(now,'exit');release()
})
test('kit bytes match Blender exports and geometry budget',()=>{
  for(const [k,c] of Object.entries(cost)){
    const b=readFileSync('public/assets/things/furniture-interactions/'+k+'.glb')
    assert.equal(createHash('sha256').update(b).digest('hex'),c.sha256)
    assert(c.triangles>0&&c.triangles<=4096)
  }
})
test('fitted contact accounts for parent scale and rejects unsupported height',async()=>{
  const {Bone,Group}=await import('three')
  const {fitSeat}=await import('./motion.ts')
  const parent=new Group(),hips=new Bone()
  parent.add(hips);parent.scale.setScalar(.94);parent.position.y=3.099
  hips.position.y=.461/.94+.098+.018
  const actor={body:{},bones:{Hips:hips}}
  assert(fitSeat(actor,3.56))
  assert(Math.abs(hips.position.y-.461/.94-.098)<1e-6)
  assert(!fitSeat(actor,4.56))
  actor.body.controlled=true
  assert(!fitSeat(actor,3.56))
})

import {travel,initial,grip} from './fronts.ts'
import {kitchen} from './food.ts'
import {smooth} from './motion.ts'
import {obstructed} from './reach.ts'
const fixture=(key,kind)=>({key,kind,room:{l:{b:{id:123}},level:1},x:1,y:3,z:5,a:0,width:.494,side:1,height:1.19,state:initial()})
test('leaf stops, interrupted slide, clearance at the exact edge',()=>{
  assert.throws(()=>travel('drawer',.5,0))
  for(const f of [0,.5,1]){
    assert.equal(travel('fridge',smooth(400*f,400)),Math.PI*f/2)
    assert(Math.abs(travel('drawer',f)-.3*f)<1e-8)
  }
  const s=fixture('drawer','drawer')
  s.stop=.5
  assert(!obstructed(s,.5,[]))
  assert(obstructed(s,.501,[]))
  delete s.stop
  assert(obstructed(s,1,[grip(s,1)]))
  assert.equal(.5+.5*smooth(200,200),1)
})
test('one authorised bowl from shelf to hands to pan to meal across reload',()=>{
  const inv=createInventory(),k=kitchen(inv),s=fixture('cold','fridge'),p=fixture('pan','stove')
  k.stock(s)
  const id=k.food(s).id
  assert(!k.change('stranger',s,'pickup',id))
  assert(k.change('player',s,'pickup',id))
  assert(!k.change('player',s,'pickup',id))
  assert(k.change('player',p,'place',id))
  assert(k.change('player',p,'cook',id))
  assert(!k.change('player',p,'cook',id))
  const meal=k.food(p)
  assert.equal(meal.owner,'player')
  assert.equal(meal.def.portions,4)
  const restored=createInventory(inv.save()),after=kitchen(restored)
  after.stock(s)
  assert.equal(after.food(s),undefined)
  assert.equal(after.food(p).id,meal.id)
  assert.equal(restored.at(p.key).length,1)
  assert(after.change('player',p,'pickup',meal.id))
  assert(!after.change('player',p,'pickup',meal.id))
})

import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Bindings} from '../character-animation/rig.ts'
import {createActivity} from '../player-activity-state/index.ts'
import {operations,stance,accepts} from './operate.ts'
import {Bounds} from '../../physics.ts'

test('production control transactions fit the student rig and separate input from results',async()=>{
  const bytes=readFileSync('public/assets/student.glb')
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  const body=new Bindings().attach('student',1,scene,37)
  const start=Object.entries(body.bones).map(([k,b])=>[k,b.position.clone(),b.quaternion.clone()])
  const avatar={body,bones:body.bones,group:scene,pose(p){
    for(const [k,x,q] of start){body.bones[k].position.copy(x);body.bones[k].quaternion.copy(q)}
    scene.position.set(p.x,p.y,p.z);scene.rotation.y=p.heading
  }}
  const inventory=createInventory(),activity=createActivity(),signal=new AbortController().signal
  activity.register('life',{use:0})
  const api=furniture(signal,{inventory,damage:new DamageModel()})
  const room={l:{b:{id:1}},level:1,barriers:new Bounds()},player={grounded:true,heading:0,phase:0,elapsed:0}
  const ctx={player,avatar,signal,rooms:{active:room,rendered:new Set()},people:{selected:[]},city:{life:{}},sound:{},
    physics:{walls:new Bounds(),blocked:()=>false},clock:{current:()=>({minute:720})},checkpoint(){},onCleanup(){},
    get:name=>name==='inventory-and-ownership'?inventory:{attach:()=>{}}}
  const work=operations(ctx,api,activity,{register:()=>()=>{}})
  const trace=[]
  work.subscribe(e=>trace.push(e))
  const step=ms=>{work.tick(ms/1000);work.player.step(ms/1000,{jump:false,right:0,forward:0})}
  for(const kind of ['fridge','drawer','cupboard','cooler','switch','stove','tv']){
    const s={...fixture('control-'+kind,kind),room}
    if(kind==='tv')s.point={radius:2.357,run:()=>s.state.channel++}
    if(kind==='stove')work.stock.stock(s)
    if(kind==='cooler'){s.width=.763;s.side=-1;s.height=1.059}
    Object.assign(player,stance(s))
    trace.length=0
    assert(work.player.begin(s,['tv','switch','stove'].includes(kind)?'toggle':'open'))
    step(449);assert(!trace.some(e=>e.event==='contact'))
    step(1)
    assert(trace.some(e=>e.event==='contact'),JSON.stringify(trace))
    step(200)
    if(!['tv','stove','switch'].includes(kind))assert.equal(s.state.fraction,.5)
    step(4300)
    assert.equal(trace.filter(e=>e.event==='commit').length,1,JSON.stringify(trace))
    assert.equal(trace.filter(e=>e.event==='finish').length,1)
    if(kind==='stove')assert.equal(work.stock.food(s).def.kind,'meal')
    if(kind==='tv')assert.equal(s.state.channel,1)
    if(kind==='switch')assert(s.state.on)
    assert(accepts(work.save()))
  }
  // Same actor, same object across distinct stations. No test-only transfer.
  const fridge={...fixture('source','fridge'),room},pan={...fixture('destination','stove'),room}
  work.stock.stock(fridge)
  const raw=work.stock.food(fridge).id
  const use=(s,verb,ms)=>{
    Object.assign(player,stance(s))
    assert(work.player.begin(s,verb),verb)
    step(ms)
  }
  Object.assign(player,stance(fridge))
  assert(!work.player.begin(fridge,'pickup'))
  use(fridge,'open',1150)
  use(fridge,'pickup',600)
  assert.equal(work.stock.held('player')?.id,raw,JSON.stringify(trace.slice(-4)))
  use(pan,'place',600)
  assert.equal(work.stock.food(pan)?.id,raw,JSON.stringify(trace.slice(-4)))
  use(pan,'toggle',4769)
  assert.equal(work.stock.food(pan).id,raw)
  work.supply(pan,false);step(1)
  assert(!pan.state.on&&!work.player.busy())
  work.supply(pan,true)
  use(pan,'toggle',4920)
  assert.equal(work.stock.food(pan).def.kind,'meal')

})
