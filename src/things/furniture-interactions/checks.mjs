import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createInventory} from '../inventory-and-ownership/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {approach,sample} from './motion.ts'
import {bindSupport,reserve} from './support.ts'
import {readdirSync,readFileSync} from 'node:fs'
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
  const step=(ms,forward=0)=>{work.tick(ms/1000);work.player.step(ms/1000,{jump:false,right:0,forward})}
  for(const kind of ['fridge','drawer','cupboard','cooler','switch','stove','tv']){
    room.barriers=new Bounds()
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
    if(kind==='drawer'){
      assert(work.player.begin(s,'close'))
      step(650);step(1,1)
      assert.equal(s.state.fraction,.5)
      assert(!work.player.busy())
      const fresh={...room,barriers:new Bounds()},drawer={...fixture(s.key,kind),room:fresh}
      stations.set(fresh,[drawer])
      const saved=structuredClone(work.save()),rooms={active:fresh,rendered:new Set()}
      const restored=operations({...ctx,saved,rooms,city:{life:{permits:()=>true}}},
        furniture(signal,{inventory,damage:new DamageModel()}),activity,{register:()=>()=>{}})
      restored.restore(fresh)
      assert.equal(drawer.state.fraction,.5)
      const offer=()=>restored.query({feet:player}).find(o=>o.id===drawer.key)
      const close=offer()
      assert.equal(close?.verb,'close')
      assert.equal(close.run(),'pending')
      restored.tick(1);restored.player.step(1,{jump:false,right:0,forward:0})
      assert.equal(drawer.state.fraction,0)
      assert.equal(offer()?.verb,'open')
    }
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


  for(const kind of ['sink','shower','toilet']){
    const s={...fixture('bath-'+kind,kind),room}
    Object.assign(player,stance(s))
    trace.length=0
    work.dirty('player',15)
    assert(work.player.begin(s,'use'))
    const toilet=kind==='toilet'
    step(toilet?2750:450)
    assert.equal(trace.filter(e=>e.event==='commit').length,1,JSON.stringify(trace))
    if(toilet){
      assert.equal(s.state.refill,3000)
      step(150)
      assert(!work.player.begin(s,'use'))
      work.supply(s,false);step(2000)
      assert.equal(s.state.refill,2850)
      work.supply(s,true);step(2850)
      assert.equal(s.state.refill,0)
      s.state.drain=false
      assert(!work.player.begin(s,'use'))
    }else{
      assert(s.state.on)
      step(999);assert.equal(work.dirt('player'),15)
      step(1);assert.equal(work.dirt('player'),14)
      step(kind==='sink'?1300:3300)
      assert.equal(work.dirt('player'),kind==='sink'?12:0)
      assert(!s.state.on)
      assert(work.player.begin(s,'use'))
      step(2449);work.supply(s,false);step(1)
      assert(!work.player.busy())
      work.supply(s,true);step(5000)
      assert.equal(trace.filter(e=>e.event==='cleaned').length,kind==='sink'?3:5)
      assert(work.player.begin(s,'use'))
      step(600);assert(!s.state.on)
    }
    assert(!work.player.busy())
    const saved=structuredClone(work.save())
    assert(accepts(saved))
    assert(!accepts([...saved,saved[0]]))
    const restored=operations({...ctx,saved},api,activity,{register:()=>()=>{}})
    assert.deepEqual(restored.save(),saved)
    assert.equal(restored.dirt('player'),work.dirt('player'))
  }
  const {families}=await import('./families.ts')
  const {station}=await import('./fronts.ts')
  const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json'))
    .flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f))).filter(x=>x.deps?.includes('furniture-interactions'))
  const link=families(work)
  room.cleanup=[]
  assert(consumers.length>=19)
  for(const [index,{id}] of consumers.entries()){
    const kind=/bath|salon|plumbing/.test(id)?'sink':/kitchen/.test(id)?'stove':/office|desk|bedroom/.test(id)?'drawer':'switch'
    const verb=kind==='sink'?'use':kind==='drawer'?'open':'toggle'
    const s=station({...room,y:3,barriers:new Bounds()},kind,[index*2,4],0,1.19)
    ctx.rooms.active=s.room;const receipts=[]
    let allowed=false
    const f={station:s,allowed:()=>allowed,receipt:e=>receipts.push(e)}
    const off=link.register(f)
    assert.throws(()=>link.register(f))
    Object.assign(player,stance(s))
    assert(!link.request(s.key,1,verb))
    allowed=true
    assert(!link.request(s.key,0,verb))
    assert.equal(receipts.length,0)
    assert(link.request(s.key,1,verb))
    assert(link.read(s.key).busy)
    step(3000)
    assert(!link.read(s.key).busy)
    assert.equal(receipts.filter(e=>e.event==='commit').length,1,id)
    off();off()
    assert.equal(link.read(s.key),undefined)
  }
  link.dispose()
  const {interior,where}=await import('../../../tests/world.mjs')
  const r=interior(where('RSH'),1)
  const sink=stations.get(r).find(s=>s.kind==='sink'&&s.dishes)
  ctx.rooms.active=r
  ctx.physics.furniture=r.barriers;ctx.physics.sight=r.sight
  Object.assign(player,{x:-393.228741,y:r.y,z:73.720187,heading:.734633})
  assert(work.kitchenUse(true))
  assert(!work.player.begin(sink,'use'))
  const adjacent=stations.get(r).find(s=>s.kind==='cupboard'&&Math.abs(s.x+392.821272)<.001&&s.height<1)
  assert(adjacent&&!work.player.begin(adjacent,'open'))
  assert(sink.state.on)
  work.kitchenUse(false);Object.assign(player,{x:-392.560872,z:73.116903})
  assert(!sink.state.on)
  trace.length=0
  work.dirty('player',15)
  assert(work.player.begin(sink,'use'))
  step(450)
  assert(sink.state.on,JSON.stringify(trace))
  assert(!work.kitchenUse(true))
  step(1000)
  assert.equal(work.dirt('player'),14)
  step(1300)
  assert.equal(work.dirt('player'),12,JSON.stringify(trace))
  assert(!sink.state.on)
  // A head-height obstruction should stop the wash even with clear feet.
  const q=stance(sink)
  ctx.physics.headers=new Bounds()
  ctx.physics.headers.circle(q.x,q.z,.22,r.y+1.34,.4)
  trace.length=0
  assert(work.player.begin(sink,'use'))
  step(450)
  assert(!sink.state.on&&trace.some(e=>e.event==='blocked'))
  ctx.physics.headers=new Bounds()
  assert(work.player.begin(sink,'use'))
  step(500);assert(sink.state.on)
  assert(work.player.close());step(300)
  assert(!sink.state.on&&!work.player.busy())

  // Walking away on the second pass must cancel before that pass cleans.
  trace.length=0
  work.dirty('player',15)
  assert(work.player.begin(sink,'use'))
  step(2449)
  assert.equal(work.dirt('player'),14)
  step(1,1)
  assert.equal(work.dirt('player'),14)
  assert(!work.player.busy()&&!work.busy.has(sink))
  step(5000)
  assert.equal(work.dirt('player'),14)
  assert.equal(trace.filter(e=>e.event==='cleaned').length,1)
  assert(sink.state.on)
  assert(work.player.begin(sink,'use'))
  step(600)
  assert(!sink.state.on)
  assert(work.player.begin(sink,'use'))
  step(2750)
  assert.equal(work.dirt('player'),12)
  assert(!sink.state.on&&!work.player.busy())

})

import {waiting} from './water.ts'
test('resident waiters sort simultaneous arrivals, withdraw and expire without blocking a player forever',()=>{
  const q=waiting(),s=fixture('WC','toilet'),results=[]
  for(const actor of ['b','a','withdrawn','player']){
    assert.equal(q.enter(s,{actor,time:100,valid:()=>true,grant:()=>results.push(actor)}),actor!=='player')
  }
  q.leave(s,'withdrawn')
  s.state.refill=1
  q.tick(101,()=>false);s.state.refill=0
  q.tick(102,()=>true);assert.deepEqual(results,[])
  q.tick(103,()=>false);assert.deepEqual(results,['a'])
  assert(q.blocked(s,'player'))
  q.tick(10102,()=>false);assert.deepEqual(results,['a'])
  q.tick(10103,()=>false);assert.deepEqual(results,['a','b'])
  q.leave(s,'b')
  assert(!q.blocked(s,'player'))
})

import {Group} from 'three'
import {appliance} from './appliances.ts'
import {stations} from './fronts.ts'
test('room equipment loads, aborts and renders a single batch per station',async t=>{
  const room={l:{b:{id:17}},level:1,y:3.099,yaw:0,group:new Group(),toRoom:p=>p,cleanup:[],barriers:new Bounds()}
  const loader=new GLTFLoader()
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    const bytes=readFileSync('public'+url)
    return loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  })
  const signal=new AbortController()
  const lights={register:()=>({replace(){},dispose(){}})}
  for(let i=0;i<2;i++)for(const kind of ['toilet','sink','shower','stove','fridge','drawer','cupboard','switch']){
    const {s,dispose,mesh}=await appliance(room,kind,0,0,0,signal.signal,lights)
    assert.equal(room.group.children.length,1)
    assert(mesh.geometry.index.count/3<=4096)
    const pos=mesh.geometry.getAttribute('position')
    const first=pos.array.slice()
    s.paint({...initial(),on:true,fraction:.5,refill:3000},500,'meal')
    assert.notDeepEqual(first,pos.array)
    assert(pos.array.every(Number.isFinite))
    dispose();dispose()
    assert.equal(stations.get(room).length,0)
    assert.equal(room.group.children.length,0)
  }
  const pending=appliance(room,'sink',0,0,0,signal.signal,lights)
  signal.abort()
  const current=await appliance(room,'sink',0,0,0,new AbortController().signal,lights)
  await assert.rejects(pending)
  assert.deepEqual(stations.get(room),[current.s])
  current.dispose()
})

import {checkpoints} from '../feature-modules/storage.ts'
test('a denied checkpoint preserves the latest water state without overwriting a future record',()=>{
  let bytes,deny=true,failures=0
  const open=checkpoints({read:()=>bytes,write:(_,record)=>{if(deny)throw Error('denied');bytes=record}})
  const item={id:'furniture-interactions',version:1,accepts}
  const data=[['tap',{...initial(),on:true}],['WC',{...initial(),refill:1540}],['@dirt/player',{...initial(),dirt:12}]]
  const first=open(item,()=>failures++)
  try{first.write(data)}catch{failures++}
  assert.equal(bytes,undefined)
  const next=open(item,()=>failures++)
  assert.deepEqual(next.saved,data)
  deny=false;next.write(data)
  assert.deepEqual(bytes.data,data)
  bytes.version=2
  const future=open(item,()=>failures++)
  future.write([])
  assert.equal(bytes.version,2)
  assert(!accepts([['WC',{...initial(),refill:Infinity}]]))
  assert(!accepts([['@dirt/player',{...initial(),dirt:16}]]))
  assert(failures>0)
})

test('both live rigs clear the RSH mixer and finish a complete scrub',async t=>{
  const {Crowd}=await import('../../crowd.ts')
  const {Walker}=await import('../../physics.ts')
  const {where,interior,phys}=await import('../../../tests/world.mjs')
  const r=interior(where('RSH'),1)
  const sink=stations.get(r).find(s=>s.kind==='sink'&&s.dishes)
  const old=globalThis.document
  t.after(()=>{globalThis.document=old})
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
  for(const name of ['student','pedestrian']){
    const bytes=readFileSync('public/assets/'+name+'.glb')
    const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    const id=name==='student'?'player':'resident'
    const avatar=Crowd.prototype.createBody.call({},scene,id==='player'?-1:0).identify('furniture-fixture',name)
    const player=new Walker()
    player.teleport(-392.560872,r.y,73.116903,.734633)
    const inventory=createInventory(),activity=createActivity(),signal=new AbortController().signal
    activity.register('life',{use:0})
    const api=furniture(signal,{inventory,damage:new DamageModel()})
    const {viewCast}=await import('../../camera-mesh.ts')
    r.group.visible=true
    const physics=Object.assign(Object.create(phys),{sight:r.sight,furniture:r.barriers,viewCast:(...args)=>viewCast(r,...args)})
    const ctx={player,avatar,signal,rooms:{active:r,rendered:new Set()},people:{selected:[]},city:{life:{}},sound:{},
      physics,clock:{current:()=>({minute:720})},checkpoint(){},onCleanup(){},
      get:name=>name==='inventory-and-ownership'?inventory:{attach:()=>{}}}
    const work=operations(ctx,api,activity,{register:()=>()=>{}})
    const actor=id==='player'?work.player:work.actor(id,player,{},avatar)
    const trace=[]
    work.subscribe(e=>trace.push(e))
    work.dirty(id,15)
    assert(actor.begin(sink,'use'))
    for(let i=0;i<275;i++){
      work.tick(.01);actor.step(.01,{jump:false,right:0,forward:0})
    }
    assert.equal(work.dirt(id),12,name+JSON.stringify(trace))
    assert(!sink.state.on&&!actor.busy(),name+JSON.stringify(trace))
    work.dirty(id,0)
    for(const kind of ['shower','toilet']){
      const d=kind==='shower'?.45:.76,a=-.836163
      const s={...fixture('bath/'+kind,kind),room:r,x:-379.511470-d*Math.sin(a),z:81.553753-d*Math.cos(a),a,y:r.y}
      player.teleport(-379.511470,r.y,81.553753,a)
      trace.length=0
      assert(actor.begin(s,'use'))
      for(let i=0;i<480;i++){
        work.tick(.01);actor.step(.01,{jump:false,right:0,forward:0})
      }
      assert(trace.some(e=>e.event==='finish'),name+kind+JSON.stringify(trace))
    }
    avatar.releaseRig()
  }
})

test('streamed controls restore state before display, refill offscreen and never replay effects',()=>{
  const r={l:{b:{id:7}},cleanup:[],barriers:new Bounds(),level:1,y:3}
  const saved=[],controls=[],events=[]
  for(const [kind,state] of Object.entries({
    drawer:{fraction:.5,closing:true},sink:{on:true},stove:{on:true},tv:{channel:1},
    toilet:{refill:2250,soiled:false},shower:{power:false,on:true},switch:{on:true,power:false}
  })){
    const s={...fixture('stream/'+kind,kind),room:r,paint:()=>{},channel:n=>{s.screen=n}}
    controls.push(s);saved.push([s.key,{...initial(),...state}])
  }
  stations.set(r,controls)
  const inventory=createInventory(),signal=new AbortController().signal
  const api=furniture(signal,{inventory,damage:new DamageModel()})
  const ctx={avatar:{},player:{},rooms:{rendered:new Set()},city:{life:{}},saved:structuredClone(saved),
    onCleanup(){},checkpoint(){},get:name=>name==='inventory-and-ownership'?inventory:{attach:()=>{}}}
  const work=operations(ctx,api,createActivity(),{register:()=>()=>{}})
  work.subscribe(e=>events.push(e))
  work.tick(.5);work.restore(r)
  for(const s of controls){
    const expected=saved.find(([id])=>id===s.key)[1]
    assert.deepEqual(s.state,s.kind==='toilet'?{...expected,refill:1750}:expected)
    if(s.kind==='tv')assert.equal(s.screen,1)
    assert(!work.busy.has(s))
  }
  work.tick(1.75)
  assert.equal(controls.find(s=>s.kind==='toilet').state.refill,0)
  assert.deepEqual(events,[])
})

test('a late dish load or rejection cannot replace the current room, and a failed load retries',async t=>{
  const {HomeLife}=await import('../../home-life.ts')
  const {where,interior}=await import('../../../tests/world.mjs')
  const {Scene}=await import('three')
  const r=interior(where('RSH'),1),rooms={active:r},scene=new Scene()
  const life=new HomeLife(scene,{},[],rooms)
  const pending=[]
  t.mock.method(GLTFLoader.prototype,'loadAsync',()=>new Promise((resolve,reject)=>pending.push({resolve,reject})))
  t.mock.method(console,'warn',()=>{})
  const update=()=>life.update({x:-392.56,z:73.117,elapsed:0},{minute:720})
  const bytes=readFileSync('public/assets/sink.glb')
  const set=()=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  update();pending.shift().reject(Error('initial failure'));await Promise.resolve()
  update()
  const stale=pending.shift()
  rooms.active=undefined;update();update()
  rooms.active=r;update()
  const late=pending.shift()
  rooms.active=undefined;update()
  rooms.active=r;update()
  const now=await set(),plate=now.scene.getObjectByName('WashPlate')
  pending.shift().resolve(now);await Promise.resolve()
  stale.resolve(await set());late.reject(Error('late failure'));await Promise.resolve()
  update()
  assert.equal(pending.length,0)
  assert.equal(scene.getObjectByName('WashPlate'),plate)
  assert.equal(life.dishes.children.length,6)
})
