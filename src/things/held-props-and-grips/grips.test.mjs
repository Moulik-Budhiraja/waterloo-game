import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Matrix4,Vector3} from 'three'
import {Gestures,wrist} from '../../gestures.ts'
import {createInventory,itemId,profiles} from '../inventory-and-ownership/index.ts'
import {Bindings,sampleBody} from '../character-animation/rig.ts'
import {applyLayers,fitLayers,owns} from '../character-animation/layers.ts'
import {accepts,Grips,hand} from './index.ts'
import {defaults,transport,blend,rigid} from './profiles.ts'

const bytes=await readFile('public/assets/student.glb')
const id=itemId('issuer','phone'),actor='player'
const phone={key:'phone',owner:actor,def:profiles.phone,place:{actor,slot:'right'}}
async function setup(t,units=[phone]){
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
  const bindings=new Bindings(),body=bindings.attach('student',1,scene,37)
  sampleBody(body,0)
  const inventory=createInventory()
  inventory.register('issuer',1,{units})
  const service=new Grips(inventory),events=[]
  service.subscribe({},e=>events.push(e))
  t.after(()=>{service.dispose();bindings.releaseBody(body)})
  const r={actor,body,generation:1,token:'carry',time:0,owner:'issuer',stance:'walk',level:'0',revision:0,
    unit:id,partRevision:1,profileRevision:1,mode:'held',sweep:()=>undefined}
  const step=time=>{applyLayers(body,time);fitLayers(body,time);service.finish(time)}
  return {body,bindings,inventory,service,events,r,step}
}

test('both sides of all three real contacts fit without borrowing the free arm',async t=>{
  for(const [i,def] of [profiles.phone,{kind:'coffee',mass:350,size:[90,90,140]},profiles.satchel].entries()){
    for(const slot of ['left','right']){
      const {service,r,step,body,events,inventory}=await setup(t,[{...phone,def,place:{actor,slot}}])
      const side=slot==='left'?'L':'R',free=side==='L'?'R':'L'
      const before=body.bones['Arm'+free].quaternion.clone()
      assert.equal(service.plan(r).side,side)
      assert.equal(service.inspect(actor)[side],null)
      assert(service.begin(r).ok)
      assert.equal(service.begin({...r,token:'duplicate'}).reason,'busy')
      assert.equal(owns(body,'Hand'+side),true)
      assert.equal(owns(body,'Hand'+free),false)
      assert.equal(service.confirm(r.token,'early').ok,false)
      step(0)
      assert(service.confirm(r.token,'contact').ok)
      assert.equal(service.confirm(r.token,'duplicate').ok,false)
      step(0);step(1)
      const read=service.read(id)
      assert.equal(read.patch.shape,defaults[i].patches[side].shape)
      assert(read.gap>=-.002&&read.gap<.002,JSON.stringify(read))
      assert(Object.isFrozen(read.pose))
      assert.deepEqual(before.toArray(),body.bones['Arm'+free].quaternion.toArray())
      assert.equal(service.bounds(actor).length,1)
      assert(accepts(service.save()))
      assert.deepEqual(events.map(e=>e.type),['reserved','fit','attach'])
      service.dispose();service.dispose()
      assert.equal(body.listeners.size,0)
      assert.equal(inventory.get(id).grip,1)
      assert.equal(owns(body,'Hand'+side),false)
    }
  }
})
test('a visible packed child is neither a hand nor an independent load',async t=>{
  const pack=itemId('issuer','pack')
  const {service,r,inventory}=await setup(t,[{key:'pack',owner:actor,def:profiles.pack,place:{actor,slot:'back'}},
    {...phone,place:{parent:pack,slot:'main'}}])
  assert.equal(inventory.held(actor).length,2)
  assert.equal(hand(inventory.get(id),actor),undefined)
  assert.equal(service.begin(r).reason,'denied')
  assert.equal(inventory.selection(actor),'fists')
})
test('reaching reserves without taking, cancels on a changed source, and never reuses an expired token',async t=>{
  const {service,r,inventory,body,events,step}=await setup(t,[{...phone,place:{anchor:'shelf',offsite:true}}])
  const transaction=()=>({actor,producer:'issuer',serial:inventory.serial('issuer'),expected:{},minute:780,changes:[{kind:'hold',id}]})
  Object.assign(r,{mode:'reach',pose:transport(body,defaults[0],'R'),marker:.58,lens:()=>new Vector3(),transaction})
  assert(service.begin(r).ok)
  step(0)
  assert.equal(inventory.get(id).grip,0)
  assert.equal(service.confirm('carry','early').ok,false)
  const q={...transaction(),changes:[{kind:'move',id,place:{anchor:'elsewhere',offsite:true}}]}
  assert.equal(inventory.commit({...q,expected:inventory.preview(q).expected}).status,'committed')
  assert.equal(service.confirm('carry','contact').ok,false)
  assert.equal(events.filter(e=>e.type==='interrupted').length,1)
  assert.equal(body.listeners.size,0)
  assert.equal(inventory.get(id).place.anchor,'elsewhere')
})
test('reject missing sweep, moved part, reflective frame and stale pool reuse',async t=>{
  const {service,r,body,bindings}=await setup(t)
  assert.equal(service.plan({...r,sweep:undefined}).reason,'missing')
  assert(!rigid(new Matrix4().makeScale(-1,1,1)))
  assert.equal(service.plan({...r,generation:0}).reason,'stale')
  assert(service.begin(r).ok)
  assert.equal(service.targets(r.token,{time:1,partRevision:2}).reason,'stale')
  assert.equal(body.listeners.size,0)
  assert(service.begin({...r,token:'next'}).ok)
  bindings.releaseBody(body)
  assert.equal(service.inspect(actor).R,null)
})
test('load deadlines freeze, reject stale decodes and preserve the incumbent on failure',async t=>{
  const {service,events}=await setup(t)
  let released=0,aborted=0
  const pending=[]
  const load=signal=>new Promise(done=>{
    pending.push(()=>done({release:()=>released++}))
    signal.addEventListener('abort',()=>aborted++)
  })
  const p={...defaults[0],variant:'new'}
  const remove=service.register('test',1,[p])
  const old=await service.ready(id,1,'new')
  assert.throws(()=>service.register('test',1,[{...p,centre:[0,0,0]}]),/conflict/)
  assert.throws(()=>service.register('test',2,[{...p,patches:{R:p.patches.R}}]),/patch/)
  service.register('test',2,[p],load)
  const fail=assert.rejects(service.ready(id,2,'new'),/unavailable/)
  await Promise.resolve()
  service.advance(0);service.advance(8);service.advance(2)
  await Promise.resolve()
  assert.equal(pending.length,2)
  service.advance(8);await fail
  assert.equal(await service.ready(id,1,'new'),old)
  for(const done of pending)done()
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual([aborted,released,service.audit().timers],[2,2,0])
  assert.equal(events.filter(e=>e.type==='failed').length,1)
  remove();remove()
})
test('transport blend uses a rigid shortest arc and clamped smooth weight',()=>{
  for(const [t,expected] of [[-.1,0],[0,0],[.5,.06],[1,.12],[2,.12]]){
    const m=blend(new Matrix4(),new Matrix4().makeRotationY(Math.PI*1.5).setPosition(.12,0,0),t)
    assert(rigid(m))
    assert.equal(m.elements[12],expected)
    if(t===.5)assert(m.elements[8]<0)
  }
})

test('a failed stow keeps the same grip, pickup serial and authoritative holder',async t=>{
  const {service,r,step,inventory}=await setup(t,[{...phone,def:profiles.satchel}])
  assert(service.begin(r).ok)
  step(0)
  assert(service.confirm(r.token,'take').ok)
  const before=service.read(id)
  assert.equal(service.release(r.token,{actor,slot:'pocket1'},'put away',780).reason,'capacity')
  assert.deepEqual(service.read(id),before)
  assert.equal(inventory.get(id).revision,0)
  assert.equal(inventory.serial('held-props-and-grips'),1)
  assert(service.release(r.token,{actor,slot:'shoulder'},'wear',780).ok)
  assert.equal(inventory.get(id).grip,0)
  assert.equal(service.inspect(actor).R,null)
  assert.equal(service.save().active.length,0)
})

test('refused owner effect transfers nothing after a valid fit',async t=>{
  const {r,body,inventory,service,step,events}=await setup(t,[{...phone,place:{anchor:'fixture',offsite:true}}])
  const pose=transport(body,defaults[0],'R')
  const transaction=()=>({actor,producer:'issuer',serial:1,minute:780,expected:{},changes:[{kind:'hold',id}]})
  assert(service.begin({...r,mode:'reach',pose,marker:.58,transaction,lens:()=>new Vector3(),effect:()=>false}).ok)
  assert(service.targets(r.token,{time:.58,pose,partRevision:1}).ok)
  step(.58)
  assert.equal(service.confirm(r.token,'contact').reason,'denied')
  assert.deepEqual(events.map(e=>e.type),['reserved','fit','interrupted','finished'])
  assert.equal(inventory.get(id).holder,null)
  assert.equal(inventory.serial('issuer'),1)
})

test('a failed arm sweep may use an alternate carry centre, never a displaced support',async t=>{
  const {r,body,service}=await setup(t)
  const floor=body.bones.ArmR.getWorldPosition(new Vector3()).y-.10
  const sweep=(_a,b,_radius,part)=>part==='arm'&&b.y<floor+.01?{part:'sleeve',fraction:.5}:undefined
  const alternate=service.plan({...r,sweep})
  assert.equal(alternate.offset,1)
  const pose=transport(body,defaults[0],'R')
  assert.equal(service.plan({...r,sweep,pose}).reason,'blocked')
  assert.equal(service.inspect(actor).R,null)
})

test('restore metadata only for the same committed placement and do not replay contact',async t=>{
  const {service,r,inventory,step}=await setup(t)
  service.begin(r);step(0);service.confirm(r.token,'carry')
  const saved=service.save()
  service.dispose()
  assert.equal(accepts({active:[{...saved.active[0],pose:[]}]}),false)
  const again=new Grips(inventory,()=>{},saved),events=[]
  again.subscribe({},e=>events.push(e.type))
  assert(again.begin({...r,token:'restore'}).ok)
  applyLayers(r.body,1);fitLayers(r.body,1);again.finish(1)
  assert(again.confirm('restore','carry').ok)
  assert(!events.includes('attach'))
  assert(again.release('restore',{actor,slot:'pocket1'},'stow',781).ok)
  again.dispose()
  const stale=new Grips(inventory,()=>{},saved)
  assert.deepEqual(stale.save().active,[])
  stale.dispose()
})

test('idle gestures and wrist helpers leave a reserved satchel hand fitted and reset only the free hand',async t=>{
  const {body,service,r}=await setup(t,[{...phone,def:profiles.satchel,place:{actor,slot:'left'}}])
  const person={body,bones:body.bones,group:body.model},hands=new Gestures()
  assert(service.begin(r).ok)
  applyLayers(body,0);fitLayers(body,0)
  const {HandL,HandR}=body.bones,solved=HandL.quaternion.toArray()
  HandR.rotation.set(.42,.19,0)
  hands.pose(person,undefined,0)
  assert.deepEqual(HandL.quaternion.toArray(),solved)
  assert.equal(HandR.rotation.x,0)
  assert.equal(HandR.rotation.y,0)
  wrist(person,false,1.49,.12)
  assert.deepEqual(HandL.quaternion.toArray(),solved)
  service.finish(0)
  assert(service.confirm(r.token,'carry').ok)
  service.cancel(r.token)
  hands.pose(person,undefined,0)
  assert.equal(HandL.rotation.x,0)
  assert.equal(HandL.rotation.y,0)
})

test('a tray takes both masks atomically, and supported dishes participate in the sweep',async t=>{
  const {tray,stroller}=await import('./families.ts')
  assert.throws(()=>tray(.05,.28),/alternate/)
  assert.throws(()=>stroller(.35),/padded/)
  const {service,r,step,body,inventory}=await setup(t,[{...phone,def:{kind:'tray',mass:1000,size:[410,280,20],hands:2}}])
  const {playLayer,stopLayer,masks}=await import('../character-animation/layers.ts')
  const busy=playLayer(body,{kind:'gesture',mask:masks.L,start:0,rate:1,token:'wave',clip:{duration:.2}})
  assert.equal(service.begin(r).reason,'busy')
  assert(!owns(body,'HandR'))
  stopLayer(busy.layer,'release')
  assert.equal(service.begin({...r,sweep:(a,b,d,part)=>part==='dish'?{part:'shelf',fraction:.1}:undefined}).provider,'shelf')
  assert.deepEqual(service.begin(r).sides,['R','L'])
  step(0);assert(service.confirm('carry','lift').ok)
  const v=service.read(id)
  assert.equal(v.residuals.length,2)
  assert.equal(inventory.get(id).grip,2)
  assert(Math.abs(v.patches[0].point[0]-v.patches[1].point[0]-.36)<1e-6)
  assert.equal(playLayer(body,{kind:'gesture',mask:masks.L,start:.5,rate:1,token:'wave',clip:{duration:.2}}).accepted,false)
})

test('a supported bar follows its owner and relinquishes both hands without moving the chassis',async t=>{
  const {service,r,step,inventory,body}=await setup(t,[{...phone,def:{kind:'stroller',mass:25000,size:[1600,1000,600]},
    place:{anchor:'rail',offsite:true}}])
  let lost=0
  const pose=new Matrix4().makeTranslation(0,1.05,-.32)
  const input={...r,mode:'control',support:'rail',pose,allowed:()=>true,detach:()=>lost++}
  assert.equal(service.plan({...input,allowed:undefined}).reason,'denied')
  assert(service.begin(input).ok);step(0)
  assert(service.confirm(r.token,'control').ok)
  const parent=new Matrix4().makeTranslation(.04,0,0)
  service.targets(r.token,{time:.2,partRevision:1,pose,parent});step(.2)
  assert.deepEqual(service.read(id).pose,parent.clone().multiply(pose).toArray())
  service.targets(r.token,{time:.3,partRevision:1,pose:new Matrix4().makeTranslation(0,1,-2)});step(.3)
  assert.equal(lost,1)
  assert(!owns(body,'HandL')&&!owns(body,'HandR'))
  assert.equal(inventory.get(id).place.anchor,'rail')
  assert.equal(inventory.history(id).length,0)
})

test('camera, ear and mouth are use targets on the original hand, never new purchases',async t=>{
  for(const slot of ['left','right']){
    for(const kind of ['camera','ear','mouth']){
      const def=kind==='mouth'?{kind:'coffee',mass:350,size:[90,90,140]}:profiles.phone
      const {service,r,step,events,inventory}=await setup(t,[{...phone,def,place:{actor,slot}}])
      service.begin(r);step(0);assert(service.confirm('carry','carry').ok)
      const use={kind,ray:new Vector3(.1,.1,-1).normalize()}
      assert(service.targets(r.token,{time:.1,partRevision:1,use}).ok,kind)
      step(.1)
      const sample=service.read(id)
      assert(sample?.available,kind)
      if(kind==='mouth'){
        assert(service.confirm(r.token,'mouth').ok)
        assert(!service.confirm(r.token,'mouth').ok)
        assert.equal(events.filter(e=>e.type==='mouth').length,1)
      }
      if(kind==='camera')assert(new Vector3(0,0,-1).transformDirection(new Matrix4().fromArray(sample.pose)).dot(use.ray)>.999)
      assert(service.targets(r.token,{time:.2,partRevision:1}).ok)
      step(.2)
      assert(service.read(id).available)
      assert.equal(inventory.history(id).length,0)
    }
  }
})

test('a long hockey bag must actually register a second rated handle',async t=>{
  const {service,r,step}=await setup(t,[{...phone,def:{kind:'hockey',mass:1000,size:[850,300,175]}}])
  assert.equal(service.plan(r).provider,'second grip required')
  assert.deepEqual(service.begin({...r,variant:'spread'}).sides,['R','L'])
  step(0)
  assert(service.confirm(r.token,'lift').ok)
  assert.equal(service.read(id).residuals.length,2)
})

test('wearing uses zero arms, steadying respects the occupied side and the chosen yoke',async t=>{
  const uid=itemId('issuer','pack')
  const {service,r,step,inventory}=await setup(t,[phone,{key:'pack',def:profiles.pack,owner:actor,place:{actor,slot:'back'}}])
  const pack={...r,token:'pack',unit:uid,mode:'worn',variant:'single',side:'L'}
  assert.equal(service.plan({...pack,steady:['R']}).provider,'strap')
  assert(service.begin(pack).ok)
  assert(service.begin(r).ok)
  step(0)
  assert(service.confirm('pack','wear').ok&&service.confirm(r.token,'phone').ok)
  assert.equal(service.inspect(actor).L,null)
  assert.equal(service.regrip('pack',.1,{variant:'default',steady:['R','L']}).reason,'busy')
  assert(service.regrip('pack',.1,{steady:['L']}).ok)
  step(.1)
  assert.equal(service.inspect(actor).L.unit,uid)
  assert(service.regrip('pack',.2,{steady:[]}).ok)
  step(.2)
  assert.equal(service.inspect(actor).L,null)
  assert.equal(service.inspect(actor).R.unit,id)
  assert.equal(inventory.get(uid).grip,0)
  assert.equal(service.save().active.length,2)
})

test('a blocked work target keeps the last clear load and uses no second effect',async t=>{
  const {service,r,step,inventory}=await setup(t,[{...phone,def:{kind:'shovel',mass:1000,size:[1100,224,30],hands:2}}])
  let door=false
  assert(service.begin({...r,sweep:(_a,_b,_d,part)=>door&&part==='blade'?{part:'glass',fraction:.5}:undefined}).ok)
  step(0);assert(service.confirm(r.token,'carry').ok)
  const prior=service.read(id)
  const pose=new Matrix4().fromArray(prior.pose)
  pose.elements[13]-=.035
  door=true
  const sample={time:.1,partRevision:1,use:{kind:'work',pose}}
  assert.equal(service.targets(r.token,sample).provider,'glass')
  assert.deepEqual(service.read(id),prior)
  door=false
  assert(service.targets(r.token,sample).ok)
  step(.1)
  assert.equal(service.read(id).residuals.length,2)
  assert.equal(inventory.history(id).length,0)
})

test('a second phone touch borrows the other arm only until the next regrip',async t=>{
  const {patchFrame}=await import('./profiles.ts')
  const {service,r,step,inventory,body}=await setup(t)
  assert(service.begin(r).ok)
  step(0);assert(service.confirm(r.token,'carry').ok)
  const assist=patchFrame(body,'L',defaults[0].patches.L)
  assert(service.regrip(r.token,.1,{assist}).ok)
  step(.1)
  assert.deepEqual(service.read(id).residuals.map(v=>v.side),['R','L'])
  assert(owns(body,'HandL'))
  assert(service.regrip(r.token,.2).ok)
  step(.2)
  assert(!owns(body,'HandL')&&owns(body,'HandR'))
  assert.equal(inventory.get(id).grip,1)
  assert.equal(inventory.history(id).length,0)
})

test('a moving ring reports tension to the lead owner without pulling the body or taking the line',async t=>{
  const {service,r,step,inventory,body}=await setup(t,[{...phone,def:{kind:'lead',mass:1000,size:[1000,30,30]},
    place:{anchor:'animal',offsite:true}}])
  const ring=new Vector3(-.35,.68,-.56),root=body.model.position.clone(),samples=[]
  const request={...r,mode:'control',side:'L',support:'animal',allowed:()=>true,
    ring:()=>ring,line:(cord,taut)=>samples.push({cord,taut})}
  assert(service.begin(request).ok)
  step(0);assert(service.confirm(r.token,'control').ok)
  assert.equal(samples.at(-1).taut,false)
  ring.z=-2.4
  assert(service.targets(r.token,{time:.1,partRevision:1}).ok)
  step(.1)
  const {cord,taut}=samples.at(-1)
  assert.equal(cord.length,13)
  assert(taut&&cord[12].distanceTo(ring)<1e-8)
  assert.deepEqual(body.model.position,root)
  assert(service.release(r.token,{anchor:'ground',offsite:true},'let-go',780).ok)
  assert(!owns(body,'HandL'))
  assert.equal(inventory.get(id).place.anchor,'animal')
  assert.equal(inventory.history(id).length,0)
})

const impact={time:.5,minute:780,city:'Waterloo',room:'exterior',level:0}
const floor={height:()=>0,blocked:()=>false}
test('one hit drops both exposed roots together, never the contents, and resumes at the same sample',async t=>{
  const bag=itemId('issuer','bag'),pocket=itemId('issuer','packed')
  const {inventory,service,r,step,events}=await setup(t,[phone,
    {key:'bag',owner:actor,def:profiles.satchel,place:{actor,slot:'left'}},
    {key:'packed',owner:'other',def:profiles.phone,place:{parent:bag,slot:'main'}}])
  assert(service.begin(r).ok)
  assert(service.begin({...r,unit:bag,token:'left'}).ok)
  step(0)
  for(const token of ['carry','left'])assert(service.confirm(token,'carry').ok)
  const sample=service.read(bag)
  assert(service.hit(actor,'counter/1',impact).ok)
  assert.equal(service.hit(actor,'counter/1',impact).provider,'duplicate')
  assert.equal(service.audit().reservations,0)
  assert.deepEqual(service.flight(bag).pose,sample.pose)
  assert.deepEqual(service.flight(bag).velocity,sample.velocity)
  assert.equal(inventory.history(id).at(-1).sequence,inventory.history(bag).at(-1).sequence)
  assert.equal(inventory.get(pocket).place.parent,bag)
  assert.equal(inventory.get(pocket).owner,'other')
  assert.equal(events.filter(e=>e.type==='dropped').length,2)
  service.fall(.17,.67,780,floor)
  const save=service.save(),copy=createInventory(inventory.save())
  assert(accepts(save))
  assert.equal(accepts({...save,flights:[{...save.flights[0],elapsed:-.1}]}),false)
  assert.equal(accepts({...save,flights:save.flights.concat(save.flights)}),false)
  const resumed=new Grips(copy,()=>{},save)
  t.after(()=>resumed.dispose())
  assert.deepEqual(resumed.flight(bag),service.flight(bag))
  assert.equal(resumed.begin({...r,revision:copy.get(id).revision}).reason,'unavailable')
  const heard=[]
  resumed.subscribe({},e=>heard.push(e))
  for(const s of [service,resumed])s.fall(.17,.84,780,floor)
  assert.deepEqual(copy.save(),inventory.save())
  assert.deepEqual(heard.map(e=>e.type),['settled','settled'])
  assert.equal(copy.get(pocket).root.anchor,copy.get(bag).place.anchor)
  assert.equal(copy.get(bag).revision,2)
  assert.equal(copy.get(id).revision,2)
  const stale=new Grips(copy,()=>{},save)
  t.after(()=>stale.dispose())
  assert.equal(stale.flight(id),undefined)
  assert.equal(stale.flight(bag),undefined)
})

test('unavailable support, obstruction and pause keep a released phone unavailable until verified',async t=>{
  const {service,r,step,inventory,events}=await setup(t)
  assert(service.begin(r).ok);step(0);assert(service.confirm(r.token,'carry').ok)
  service.hit(actor,'hit',impact)
  const first=service.flight(id)
  service.fall(.34,.84,780,{...floor,height:()=>undefined})
  assert.deepEqual(service.flight(id),first)
  service.fall(.34,1.18,780,{...floor,blocked:lo=>lo.y<.25})
  const intermediate=service.flight(id)
  assert(intermediate.pose[13]<first.pose[13]&&intermediate.pose[13]>=.25)
  assert.equal(inventory.get(id).holder,null)
  service.fall(0,1.18,780,floor)
  assert.equal(service.flight(id).elapsed,0)
  service.fall(.34,1.52,780,floor)
  assert.equal(service.flight(id),undefined)
  assert.equal(events.filter(e=>e.type==='settled').length,1)
  const placement=inventory.get(id).place
  assert(Math.abs(placement.xyz[1]-.00625)<1e-6)
  const request={actor,producer:'issuer',minute:780,serial:1,expected:{},changes:[{kind:'hold',id}]}
  const plan=inventory.preview(request)
  assert.equal(inventory.commit({...request,expected:plan.expected}).status,'committed')
  assert(service.begin({...r,revision:3,time:1.6,token:'new'}).ok)
  step(1.6);assert(service.confirm('new','carry').ok)
  assert.equal(service.hit(actor,'hit',{...impact,time:2}).provider,'duplicate')
  assert.equal(inventory.get(id).holder,actor)
})

test('rejected drop is quarantined at impact and retried after Inventory resumes',async t=>{
  const {service,r,step,inventory}=await setup(t)
  assert(service.begin(r).ok);step(0);assert(service.confirm(r.token,'carry').ok)
  inventory.pause(true)
  service.hit(actor,'hit',impact)
  assert.equal(service.flight(id).pending,true)
  assert.equal(service.read(id),undefined)
  assert.equal(inventory.get(id).holder,actor)
  assert.equal(service.begin(r).reason,'unavailable')
  inventory.pause(false)
  service.fall(.34,.84,780,floor)
  assert.equal(inventory.get(id).holder,null)
  assert.equal(inventory.get(id).revision,2)
  assert.equal(service.flight(id),undefined)
})

test('accepted hit and physics takeover share a single drop, pure takeover changes no title',async t=>{
  const {requestPhysics,acceptPhysics}=await import('../character-animation/transfer.ts')
  for(const order of ['hit','takeover','recoil']){
    const {body,inventory,service,r,step,events}=await setup(t)
    assert(service.begin(r).ok);step(0);assert(service.confirm(r.token,'carry').ok)
    step(.5)
    const token={id:'episode'}
    if(order==='hit')assert(service.hit(actor,token.id,impact).ok)
    const handoff=requestPhysics(body,token,.5)
    assert(handoff)
    assert(acceptPhysics(token,handoff))
    if(order!=='recoil')service.hit(actor,token.id,impact)
    assert.equal(events.filter(e=>e.type==='release').length,1)
    assert.equal(inventory.history(id).length,order==='recoil'?0:1,order)
    assert.equal(inventory.get(id).owner,actor)
  }
})

test('satchel strict equality, first buffered aim and the end of reversal or lift',async()=>{
  const {Satchels}=await import('../../satchels.ts')
  const bags=Object.create(Satchels.prototype)
  const p={elapsed:0,x:0,z:0,heading:0}
  bags.begin(p,1,false)
  const m=bags.move
  bags.movement(p,{right:0,forward:.075,jump:false})
  assert.equal(m.reverseAt,undefined)
  assert.equal(bags.contact(.99,.054,()=>true),false)
  assert.equal(bags.contact(1,.055,()=>true),false)
  bags.buffer(.10,.3);bags.buffer(.11,2)
  bags.move=undefined
  assert.equal(bags.buffered(m,.20),undefined)
  assert.equal(bags.buffered(m,.20001).yaw,.3)
  assert.equal(bags.buffered(m,.3),undefined)
  bags.begin(p,1,false)
  const lift=bags.move
  assert(bags.contact(.99001,.05499,()=>true))
  bags.buffer(.8,.6)
  bags.move=undefined
  assert.equal(bags.buffered(lift,1.12),undefined)
  assert.equal(bags.buffered(lift,1.12001).yaw,.6)
})

test('satchel issuer follows real strike, projectile, collision and accepted bite branches',async t=>{
  const {satchels}=await import('../inventory-and-ownership/live.ts')
  const {Encounters,character}=await import('../../encounters.ts')
  // The handset imported by Connections also loads its stylesheet in Chrome.
  const {registerHooks}=await import('node:module')
  const css=registerHooks({load(url,ctx,next){
    return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,ctx)
  }})
  const {Connections}=await import('../../connections.ts').finally(()=>css.deregister())
  const {bindImpact}=await import('./impact.ts')
  const n=100064,person='resident',unit=itemId('satchels',person,1)
  for(const mode of ['fight','run','down','collision','projectile','quarantine']){
    const e=new Encounters(),s=createInventory(),grips=new Grips(s),events=[],cleanup=[]
    const resolve=()=>person,minute=()=>780
    const issuer=satchels(s,e,minute,resolve,()=>({city:'Waterloo',room:'exterior',level:0}),()=>true)
    issuer.issue(n)
    const player={x:0,y:0,z:0,elapsed:1,vx:0,vy:0,vz:0},r={id:n,x:.5,y:0,z:0,a:0,action:'talk'}
    const ground={height:()=>0,blocked:()=>false,wet:()=>false,plan:{floor:()=>0,at:()=>undefined}}
    const crowd={selected:[r],dogs:{visible:new Map()},encounters:e,phys:ground}
    const last={pos:new Vector3(.4,.409,.2),yaw:.2,spin:new Vector3(0,4,0),velocity:new Vector3(2,0,0)}
    const bags={last:new Map([[n,last]]),air:new Map(),draw(){}}
    const city=Object.assign(Object.create(Connections.prototype),{p:player,crowd,satchels:bags,drive:{},panel:{hidden:true},
      witnesses:()=>[],life:{visible:()=>true},notify(){},state:{incident(){},save(){}}})
    bindImpact({city,people:crowd,avatar:{},physics:ground,rooms:{},player,get:()=>({resolve,minute}),
      onCleanup:fn=>cleanup.push(fn)},s,grips,()=>{},{draw(){},interrupt(){}})
    t.after(()=>{for(const fn of cleanup.reverse())fn();issuer.stop();grips.dispose()})
    grips.subscribe({},event=>events.push(event))
    if(mode==='run'||mode==='down')e.strike(r,0,false).hits=character(n).stamina-(mode==='run'?2:1)
    if(mode==='quarantine')s.pause(true)
    if(mode==='collision'){
      assert.equal(city.collision(r,.74,0),false)
      assert.equal(s.get(unit).holder,person)
      assert(city.collision(r,2,0))
    }else assert(city.hit(r,mode==='projectile'?r:undefined))
    if(mode==='quarantine'){
      assert(grips.flight(unit).pending)
      assert(bags.falling(n))
      assert.equal(s.get(unit).holder,person)
      bags.onDraw(1)
      assert.equal(events.filter(v=>v.type==='dropped').length,0)
      s.pause(false)
      bags.onDraw(1)
      assert(!grips.flight(unit).pending)
    }
    const f=e.active.get(n)
    assert.equal(f.mode,mode==='collision'?'run':['projectile','quarantine'].includes(mode)?'fight':mode)
    assert.deepEqual(grips.flight(unit).velocity,[2,0,0])
    assert.deepEqual(grips.flight(unit).spin,[0,4,0])
    assert.equal(s.get(unit).holder,null)
    assert.equal(s.get(unit).owner,person)
    const anchor=e.bags.get(n)
    bags.onDraw(1)
    bags.onDraw(1.17)
    assert(Math.abs(anchor.y-.30)<1e-8)
    bags.onDraw(1.341)
    assert.equal(bags.falling(n),false)
    assert.equal(e.bags.get(n),anchor)
    assert(Math.abs(anchor.y)<1e-8)
    assert.equal(events.filter(v=>v.type==='dropped').length,1)
    assert(e.pickup(player,anchor))
    assert.equal(s.get(unit).holder,actor);assert.equal(s.get(unit).owner,person)
    assert.equal(s.get(unit).thefts.length,1)
    bags.last.set(n,last)
    const dog=Array.from({length:20},(_,i)=>i).find(i=>character(i).protective)
    e.active.clear()
    e.strike({...r,id:dog},1.35,true)
    crowd.dogs.visible.set(dog,r)
    player.elapsed=1.4;e.hurt=1.2
    const controlled={body:{controlled:true}}
    city.fight(0,controlled)
    assert.equal(s.get(unit).holder,actor)
    e.nextBite=0;player.elapsed=2
    city.fight(0,controlled)
    assert.equal(s.get(unit).holder,null);assert.equal(e.carrying,undefined)
    assert.equal(s.get(unit).owner,person)
    assert.equal(events.filter(v=>v.type==='dropped').length,2)
  }
})

test('staggered resident layers publish once on the shared impact and pose clock',async t=>{
  const {r,body,service,events}=await setup(t)
  const layerOffset=(100064%71)*1.9643
  let worldTime=0
  assert(service.begin({...r,layerOffset,poseTime:()=>worldTime}).ok)
  for(const time of [.01,.02]){
    worldTime=time
    applyLayers(body,time+layerOffset);fitLayers(body,time+layerOffset)
    service.finish(time)
    if(time===.01)assert(service.confirm('carry','carry').ok)
    service.finish(time)
    assert.equal(service.read(id).time,time)
    assert.equal(body.history.at(-1).time,time)
    assert.equal(body.history.length,2)
  }
  assert.equal(events.filter(e=>e.type==='attach').length,1)
  assert.equal(service.read(id).available,true)
})
