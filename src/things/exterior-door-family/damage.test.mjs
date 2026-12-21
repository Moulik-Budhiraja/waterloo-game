import test from 'node:test'
import assert from 'node:assert/strict'
import {home,catalogue,close} from '../../../tools/things/exterior-door-family/audit.mjs'
import {fit,point} from './fit.ts'
import {DamageModel,accepts as acceptsDamage} from '../damage-model/model.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {Mechanism,accepts} from './mechanism.ts'
import {Damage,DoorMaterials} from './damage.ts'
import {Bodies} from './bodies.ts'
import {sounds,samples} from './sound.ts'
const assets=catalogue()
const sizes={sectional:[2.7432,2.1336],rolling:[2.7432,2.1336],lobby:[1.896,2.284],
  sensor:[2,2.284],shop:[1.261,2.284],service:[1,2.144]}
function make(stock='wood',extra={},save,solver=false){
  const [width,height]=sizes[stock]??[]
  const cut=home({stock,locked:true,frame:{x:0,y:0,z:0,yaw:0},...(width?{width,height}:{}),
    depth:2.7436,overhead:.48,trim:1.02,authorizeRepair:a=>a==='crew',...extra})
  const saved=save?.doors??[],bank=new Mechanism(fit(cut,assets),save?2:1,saved)
  const model=new DamageModel(save?.model),materials=new DoorMaterials(model)
  const damage=new Damage(bank,materials,saved),main=bank.named('main'),fixed=bank.named('surround')
  const physics=solver&&new PhysicsService(),bodies=physics&&new Bodies(bank,physics,true)
  const log=[],cues=[]
  bank.listener=e=>log.push(e);bank.cue=(p,name)=>cues.push(name)
  let serial=save?.serial??0
  const commit=(p,data)=>{
    const receipt={producer:'test',actor:'player',revision:p.revision,serial:++serial,incident:'test/'+serial,generation:bank.generation,...data}
    return ()=>bank.apply(p.m.key,receipt.revision,receipt)
  }
  const hit=(p,part,dose=200,patch={})=>{
    const box=p.m.boxes.find(b=>b.part===part)
    assert(box,p.m.name+'/'+part)
    return commit(p,{phase:'impact',part,cause:'tool',dose,point:point(bank.frame,p.m,p.q,box.center).toArray(),
      direction:[0,0,-1],...patch})
  }
  const work=(p,part,phase,patch={})=>commit(p,{part,phase,actor:'crew',job:'fix',...patch})
  function archive(){
    const snapshot=JSON.parse(JSON.stringify({doors:bank.save(),model:model.save(),serial}))
    assert(accepts(snapshot.doors));assert(acceptsDamage(snapshot.model))
    return snapshot
  }
  const cleanup=()=>{bodies?.dispose?.();bank.dispose();materials.dispose();model.stop();physics?.dispose?.()}
  return {bank,model,materials,physics,bodies,damage,main,fixed,hit,commit,work,archive,log,cues,cleanup}
}
const ok=result=>assert.equal(result.status,'committed',JSON.stringify(result))
const kick={cause:'kick',point:[.427,1,.022]}
const occupant={x:0,y:0,z:0,r:.30,h:1.70,id:'walker'}
for(const stock of ['wood','steel'])test(stock+' keeper, idempotence, travel, reload, occupancy and exactly one replacement',()=>{
  const trial=make(stock,{},undefined,true)
  const {main,fixed,damage,bank,hit,cues,log}=trial
  const n=stock==='wood'?4:7
  let final
  for(let i=1;i<=n;i++){
    bank.advance(1);close(main.q,0)
    final=hit(main,'leaf',30,kick)
    ok(final())
    assert.equal(damage.find(fixed,'strike').view.cp,Math.max(0,100-i*(stock==='wood'?30:15)))
  }
  const repeat=final()
  assert.equal(repeat.status,'committed')
  assert.equal(cues.filter(c=>c==='torn').length,1)
  assert.equal(log.filter(e=>e.event==='forced').length,1)
  assert.equal(damage.history(fixed).releases.length,1)
  assert.equal(damage.history(fixed).releases[0].mass,0)
  const off=trial.physics.beforeStep((_,tick)=>trial.bodies.step(tick))
  trial.physics.advance(.49);off();close(main.q,1);assert(main.locked&&main.breached)
  const archive=trial.archive()
  trial.cleanup()
  const next=make(stock,{},archive,true)
  const p=next.fixed
  close(next.main.q,1);assert(next.main.breached);assert.equal(next.damage.find(p,'strike').view.cp,0)
  assert.deepEqual(next.cues,[])
  assert.equal(next.work(p,'strike','booked',{actor:'visitor'})().reason,'authorization')
  for(const phase of ['booked','working'])ok(next.work(p,'strike',phase)())
  const replace=next.work(p,'strike','finished',{replacement:true})
  next.bank.occupants=()=>[occupant]
  assert.equal(replace().reason,'occupied');assert.equal(next.damage.find(p,'strike').view.cp,0)
  next.bank.occupants=()=>[]
  ok(replace());ok(replace())
  assert.equal(next.damage.find(p,'strike').view.cp,100)
  assert.equal(next.damage.snapshot(p).find(v=>v.name==='strike').stock,2)
  assert.equal(p.m.boxes.filter(b=>b.part==='strike').length,2)
  assert.equal(next.physics.states().length,2)
  assert(!next.main.breached)
  next.archive();next.cleanup()
})
test('miss, other stile, independent bolt and blocked or opposing impulses do not open the door',()=>{
  for(const condition of ['miss','panel','bolt','obstacle','outward']){
    const t=make(),{bank,main,hit,fixed,damage}=t
    if(condition==='obstacle')bank.occupants=()=>[{...occupant,z:-.54}]
    const result=hit(main,condition==='bolt'?'latch':'leaf',100,
      condition==='bolt'?{cause:'tool'}:{...kick,point:[condition==='miss'?1:condition==='panel'?.19:.43,1,.022],
        direction:[0,0,condition==='outward'?1:-1]})()
    if(condition==='miss'){assert.equal(result.reason,'miss');assert.deepEqual(t.cues,[])}
    else ok(result)
    bank.advance(1);close(main.q,0)
    if(condition==='bolt')assert(main.locked&&!main.breached)
    if(condition==='panel')assert.equal(damage.find(fixed,'strike').view.cp,100)
    t.cleanup()
  }
})
test('no stale generation, serial conflict or invented break without a contact',()=>{
  const t=make(),{commit,main,bank,hit}=t
  const blow=hit(main,'leaf',30,kick)
  ok(blow())
  assert.equal(commit(main,{phase:'impact',serial:1,dose:200})().reason,'serial conflict')
  assert.equal(commit(t.fixed,{phase:'impact',serial:1,dose:200})().reason,'serial conflict')
  assert.equal(commit(main,{phase:'impact',generation:0})().status,'refused')
  assert.equal(bank.apply(main.m.key,main.revision,{part:'leaf',condition:'removed'}).status,'refused')
  assert.equal(t.damage.find(t.fixed,'strike').view.cp,70)
  t.cleanup()
})
for(const laminated of [false,true])for(const bare of [false,true])test('lobby light, rail and actual first-solid queries '+JSON.stringify({laminated,bare}),()=>{
  const t=make('lobby',{laminated},undefined,true)
  const {bank,model,main,hit,damage,physics,bodies}=t
  const x=main.m.x
  const ray=(x,y)=>physics.ray([x,y,.4],[x,y,-.4],{owner:'exterior-door-family'})
  const sweep=(x,y)=>physics.sweep({kind:'sphere',radius:.06},{position:[x,y,.4]},{position:[x,y,-.4]},{owner:'exterior-door-family'})
  const a=ray(x,1.4)[0],key=damage.find(main,'pane').def.key
  assert.equal(model.surface(a.body,a.part,a.point).key,key)
  assert.equal(a.body,bodies.handle(main))
  const strike=hit(main,'pane',20,{cause:'fist',bare})
  ok(strike());ok(strike())
  assert.equal(model.readPart(key).cp,laminated?50:0)
  assert.equal(model.hp,!laminated&&bare?95:100)
  assert.equal(main.locked,true);assert.equal(main.breached,false)
  close(main.mass,laminated?28:16)
  for(const cast of [ray,sweep]){
    assert.equal(!!cast(x,1.4).length,laminated)
    assert(cast(-x,1.4).length);assert(cast(x,.09).length);assert(cast(x,1.05).length)
  }
  assert.equal(t.cues.filter(c=>c==='shatter').length,+!laminated)
  assert(!bank.aperture(main.m.key,{...occupant,x}))
  t.archive();t.cleanup()
})
test('jam at 24, cancellation and further damage preserve loss, repair to 25 enables fresh drive',()=>{
  const t=make('sectional',{locked:false}),{bank,main,fixed,work,damage,hit}=t
  let serial=0
  const command=()=>bank.request(main.m.key,main.revision,'player',++serial,{phase:'contact',part:'switch',generation:1,side:-1})
  ok(command());bank.advance(2);close(main.q,.25)
  ok(hit(fixed,'drive',152)());bank.advance(2);close(main.q,.25)
  assert.equal(command().reason,'jammed')
  for(const phase of ['booked','working','cancelled'])ok(work(fixed,'drive',phase)())
  assert.equal(damage.find(fixed,'drive').view.cp,24)
  const job='second'
  for(const phase of ['booked','working'])ok(work(fixed,'drive',phase,{job})())
  ok(hit(fixed,'drive',2)())
  assert.equal(work(fixed,'drive','finished',{job})().reason,'job')
  for(const phase of ['booked','working','finished'])ok(work(fixed,'drive',phase,{job:'third',amount:2})())
  assert.equal(damage.find(fixed,'drive').view.cp,25)
  bank.advance(1);close(main.q,.25)
  ok(command());bank.advance(2);close(main.q,0)
  t.cleanup()
})
test('glass then hinges detach once with remaining mass, restoring the hinge does not restore the pane',()=>{
  const t=make('lobby',{locked:false}),{bank,main,hit,work,damage}=t
  ok(hit(main,'pane')())
  for(let i=0;i<2;i++){
    ok(hit(main,'hinges')())
    assert.equal(damage.find(main,'hinges').view.cp,i?0:50)
  }
  assert(main.detached&&!main.m.boxes.length&&!main.m.sockets.length)
  assert.deepEqual(damage.history(main).releases.map(r=>r.mass),[12,16])
  for(const phase of ['booked','working','finished'])ok(work(main,'hinges',phase,{replacement:true})())
  assert(!main.detached&&main.missing.has('pane'));assert.equal(main.mass,16)
  assert.equal(damage.history(main).releases.length,2)
  t.cleanup()
})
test('a broken section drops only its own group, a severed curtain loses lower slats and stops immediately',()=>{
  for(const stock of ['sectional','rolling']){
    const t=make(stock,{locked:false}),{bank,damage,hit,main}=t
    ok(bank.request(main.m.key,main.revision,'player',1,{phase:'contact',part:'switch',generation:1,side:-1}))
    bank.advance(2)
    ok(hit(bank.named('joint-2'),stock==='sectional'?'skin':'slat')())
    bank.advance(2);close(main.q,.25)
    const dropped=bank.leaves.filter(p=>p.detached)
    assert.equal(dropped.length,stock==='sectional'?1:3)
    close(bank.operator.clearance,main.m.guide.points(.25)[stock==='sectional'?0:3][0])
    for(const p of dropped){
      const [r]=damage.history(p).releases
      close(r.mass,stock==='sectional'?18:3)
      assert(r.velocity.some(v=>v!==0));assert.deepEqual(r.impulse,[0,0,0])
      assert(!p.m.sockets.length&&!p.m.boxes.length)
    }
    assert(bank.named('joint-3').m.boxes.length)
    t.archive();t.cleanup()
  }
})
test('all original effect keys, force length, gain, noise despite mute and takeover',()=>{
  const keys=new Set()
  for(const stock of ['wood','steel','storm','patio','french',...Object.keys(sizes)]){
    const pcm=samples(stock,'torn',16000)
    keys.add(pcm[400]);assert.equal(pcm.length,9600);assert(pcm.every(x=>Math.abs(x)<=1))
  }
  assert.equal(keys.size,11)
  const t=make(),outputs=[],noises=[],external=[]
  let serial=0
  const sound=sounds({get:()=>({emit:n=>noises.push(n)}),player:{elapsed:0},sound:{service:{
    register(owner,key,o){outputs.push(o);return {start:()=>false,dispose(){}}}
  }}},t.bank,()=>++serial,()=>++serial,()=>{})
  ok(t.hit(t.main,'leaf',30,kick)());assert.equal(outputs[0].gain,.9)
  const release=sound.bind(e=>external.push(e))
  ok(t.hit(t.main,'leaf',30,kick)())
  assert.equal(external.length,1);assert.equal(outputs.length,1);assert.equal(noises.length,2)
  release();sound.dispose();t.cleanup()
})
test('every exported damage component at 200 DP and structural steel again at 400 DP',()=>{
  const variants=[['wood',{storm:true,sides:2,head:true,insert:'rectangle'}],['wood',{storm:true,screen:true,insert:'diamond'}],
    ['steel',{}],['patio',{}],['french',{grid:true}],['sectional',{glazed:true,keySwitch:true}],['rolling',{keySwitch:true}],
    ['service',{glazed:true}],['service',{exitOnly:true}],['lobby',{}],['shop',{}],['sensor',{}]]
  let total=0,structural=0
  for(const [name,patch] of variants){
    const first=make(name,patch)
    const all=first.damage.parts.map(c=>[c.p.m.name,c.name,c.def.profile])
    first.cleanup()
    for(const [member,part,profile] of all){
      const t=make(name,patch),{bank,damage,hit}=t,p=bank.named(member)
      const c=damage.find(p,part)
      bank.advance(2)
      const contact=()=>part==='handle'?t.commit(p,{phase:'impact',part,cause:'tool',dose:200,
        point:bank.operator.cord().drop.toArray(),direction:[0,0,1]}):hit(p,part)
      ok(contact()())
      if(profile==='steel'){
        assert.equal(c.view.cp,50);structural++
        bank.advance(1);ok(contact()())
      }
      assert.equal(c.view.cp,0)
      assert(p.missing.has(part))
      assert(!p.m.boxes.some(b=>b.part===part));assert(!p.m.sockets.some(s=>s.part===part))
      assert.equal(damage.history(p).releases.length,1)
      const before=t.archive()
      t.cleanup()
      const restored=make(name,patch,before)
      assert(restored.bank.named(member).missing.has(part))
      assert.equal(restored.damage.find(restored.bank.named(member),part).view.cp,0)
      assert.deepEqual(restored.cues,[])
      restored.cleanup();total++
    }
  }
  console.log({total,structural})
})
test('the real physics contact bridge retires a hit pane before the next solve, without replacing the adjacent leaf',async()=>{
  const {impacts}=await import('../damage-model/impacts.ts')
  const t=make('lobby',{},undefined,true)
  const {bank,main,model,damage,physics,bodies}=t,x=main.m.x,other=bank.named('other')
  const before=bodies.handle(other)
  const off=model.bindOwner('physics-and-ragdoll')
  const bridge=impacts({city:{},people:{encounters:{}}},physics,model)
  const stop=physics.on('impact',e=>{bridge.impact(e);bridge.impact(e)})
  const solid=physics.registerBody({owner:'test',id:'load',mode:'awake',mass:60,gravity:false,
    group:'solid',accepts:['home'],position:[x,1.40,.36],velocity:[0,0,-24],
    parts:[{id:'tip',shape:{kind:'sphere',radius:.06}}]})
  assert(solid.ok)
  physics.advance(.08)
  const key=damage.find(main,'pane').def.key
  assert.equal(model.readPart(key).cp,0)
  assert.equal(model.readPart(key).last.cause,'impact')
  assert.equal(damage.history(main).releases.length,1)
  assert.equal(bodies.handle(other),before)
  assert.equal(physics.ray([x,1.4,.4],[x,1.4,-.4],{owner:'exterior-door-family'}).length,0)
  solid.remove();stop();off();t.cleanup()
})
test('save validation protects receipts, release kinematics and stock choices',()=>{
  const t=make('lobby')
  ok(t.hit(t.main,'pane')())
  const {doors}=t.archive(),p=doors.find(d=>d.damage)
  for(const invalidate of [
    q=>q.damage.releases[0].velocity[0]=NaN,q=>q.damage.releases[0].mass=-1,q=>q.key='temporary',
    q=>q.damage.last[0].signature='invalid',q=>q.variant.paint=9,q=>q.damage.replaced.push({name:'pane',serial:0})
  ]){
    const record=structuredClone(p);invalidate(record);assert(!accepts([record]))
  }
  t.cleanup()
})
