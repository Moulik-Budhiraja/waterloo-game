import test from 'node:test'
import assert from 'node:assert/strict'
import {DamageModel,accepts} from './model.ts'
import {landingDose,impactDose} from './body.ts'
import {Encounters} from '../../encounters.ts'
import {Recovery} from '../../recovery.ts'
import {Life} from '../../life.ts'
import {Walker} from '../../physics.ts'
import {createClock} from '../game-clock/index.ts'
import damage from './thing.ts'

function trial(saved){
  let writes=0
  const m=new DamageModel(saved,()=>writes++)
  m.bindOwner('test')
  const hit=(overrides={})=>{
    const serial=m.next('test'),event='case/'+serial
    return {producer:'test',serial,actor:'resident:2',incident:event,target:'player',event,
      point:[0,1,0],normal:[1,0,0],time:m.now,zone:'torso',cause:'counter',revision:m.readBody().revision,...overrides}
  }
  const history=[]
  m.subscribe(events=>history.push(...events))
  return {m,hit,history,writes:()=>writes}
}
test('batch validates before mutation, deduplicates contact and persists exact retry',()=>{
  const {m,hit,writes,history}=trial()
  const first=hit(),second=hit({serial:2,event:'actor2',actor:'resident:3'})
  for(const bad of [{serial:3},{revision:4},{dose:201},{dose:1.1},{dose:-1},{producer:'no'},{point:[0,1,NaN]},
    {cause:'landing',landing:{speed:7,drop:9},dose:30},{cause:'no'},{incident:''},{target:'nobody'}]){
    assert.equal(m.applyBatch([first,{...second,...bad}]).status,'rejected')
    assert.equal(writes(),0);assert.equal(m.next('test'),1)
  }
  const batch=[second,first]
  const preview=m.preview(batch)
  assert.equal(m.hp,100);assert.equal(history.length,0)
  const receipt=m.applyBatch(batch)
  assert.deepEqual(receipt,preview);assert.equal(m.hp,60);assert.equal(writes(),1)
  assert.equal(m.readBody().revision,1)
  assert.deepEqual(history.map(e=>e.kind),['healthChanged','injuryChanged','resolved','resolved'])
  assert.deepEqual(receipt.results.map(r=>r.before),[100,80])
  assert.equal(m.applyBatch(batch),receipt);assert.equal(writes(),1)
  const restored=trial(m.save()).m
  assert.deepEqual(restored.applyBatch(batch),receipt)
  assert.equal(restored.hp,60)
  const q=hit()
  assert.equal(m.applyBatch([q,{...q,serial:4}]).results.length,1)
  assert.equal(m.hp,40)
  assert.throws(()=>m.readBody().wounds[0].work=0,TypeError)
  assert.throws(()=>receipt.results[0].contact.point[1]=1,TypeError)
})
test('subscriber reads the complete commit, skips removed listener and rejects nested writes',()=>{
  const {m,hit}=trial(),seen=[]
  m.registerBody({key:'person:2',kind:'resident',maximum:80,owner:'person'})
  m.subscribe(()=>{seen.push(m.hp,m.readBody('person:2').hp);remove();remove()
    assert.equal(m.applyBatch([hit()]).status,'rejected')})
  const remove=m.subscribe(()=>seen.push('late'))
  m.applyBatch([hit(),hit({target:'person:2',serial:2,event:'second'})])
  assert.deepEqual(seen,[80,60])
  assert.equal(m.listChanged('person').length,1)
  m.stop();m.stop()
  assert.throws(()=>m.readBody(),{name:'AbortError'})
  assert.throws(()=>m.applyBatch([]),{name:'AbortError'})
})
test('four counters, exact recovery ticks, food, rest, care and the independent wound clock',()=>{
  const {m,history}=trial()
  for(let i=0;i<4;i++){if(i)m.advance(1);m.contact('player','counter','counter')}
  assert.equal(history.filter(e=>e.kind==='healthChanged').length,4)
  assert.equal(m.hp,20);assert(m.readBody().low)
  m.advance(4.999);assert.equal(m.hp,20)
  m.advance(.001);assert.equal(m.hp,20)
  m.advance(.5);assert.equal(m.hp,21)
  m.advance(14.5);assert.equal(m.hp,50)
  m.advance(1);m.complete('snack','snack:1');assert.equal(m.hp,55)
  m.advance(1);m.calendar(600000);m.complete('rest','rest:1',10);assert.equal(m.hp,65)
  m.advance(1);m.complete('professional','visit:1');assert.equal(m.hp,100)
  assert.equal(m.readBody().wounds[0].work,2860)
  assert.equal(m.readBody().healthy,false)
  m.calendar(714*60000);assert.equal(m.readBody().wounds[0].work,4)
  m.calendar(60000);assert(m.readBody().healthy)
  assert.equal(trial(m.save()).m.complete('snack','snack:1').status,'rejected')
})
test('new loss resets the quiet interval, no blanket suppression and no calendar regen',()=>{
  const {m}=trial(),e=new Encounters(m)
  for(let i=0;i<4;i++)assert(e.damage(0))
  m.calendar(3600000)
  assert.equal(m.hp,20)
  for(let i=0;i<330;i++)m.advance(1/60)
  assert.equal(m.now,5500);assert.equal(m.hp,21)
  m.contact('player','dog','bite',{zone:'rightLeg'})
  assert.equal(m.hp,1);assert.equal(m.readBody().wounds.at(-1).kind,'cut')
  m.advance(5.499);assert.equal(m.hp,1)
  const saved=m.save()
  const restored=trial(saved).m
  restored.advance(.001);assert.equal(restored.hp,2)
  restored.advance(2000);assert.equal(restored.hp,50)
})
test('one down, no extra hold, one wake and exclusive grace boundary',()=>{
  const {m,history}=trial()
  for(let n=0;n<5;n++){if(n)m.advance(1);m.contact('player','counter','counter')}
  assert.equal(m.hp,0)
  assert.equal(m.complete('rest','sleep',30).status,'rejected')
  assert.equal(m.complete('snack','food').status,'rejected')
  m.advance(3.999);assert.equal(m.hp,0)
  assert.equal(trial(m.save()).m.hp,25)
  m.advance(.001);assert.equal(m.hp,25)
  m.advance(.5);assert.equal(m.contact('player','dog','bite'),undefined)
  m.advance(.5);assert.equal(m.contact('player','dog','bite').loss,20)
  assert.equal(m.hp,5)
  assert.deepEqual(history.filter(e=>e.kind==='bodyStateChanged').map(e=>e.after.state),['unconscious','standing'])
})
test('release on physical return, interrupted handoff, accepted wake and care at zero',()=>{
  for(const delay of [1.1,6]){
    const {m}=trial()
    m.contact('player','other','explicit',{dose:100})
    m.holdPhysical();m.advance(delay);assert.equal(m.hp,0)
    m.returned();m.returned();assert.equal(m.hp,25)
    assert.equal(m.readBody().grace,delay*1000+1000)
  }
  for(const delay of [1,5]){
    const {m}=trial()
    m.contact('player','other','explicit',{dose:100})
    assert(m.acceptWake('episode'))
    const restored=trial(m.save()).m
    restored.advance(delay);assert.equal(restored.hp,0)
    assert.equal(restored.finishWake('other',true),false)
    assert(restored.finishWake('episode',false))
    if(delay===1){assert.equal(restored.hp,0);restored.advance(3)}
    assert.equal(restored.hp,25)
  }
  for(const [care,hp] of [['firstAid',25],['professional',40]]){
    const {m}=trial()
    m.contact('player','other','explicit',{dose:100})
    m.complete(care,'care')
    assert.equal(m.hp,hp)
  }
})
test('unloading the wake owner returns the remaining time and commits once',()=>{
  for(const delay of [1,6]){
    const {m,writes}=trial()
    const off=m.bindOwner('knockout-and-wake-up')
    m.contact('player','other','explicit',{dose:100})
    m.acceptWake('hospital')
    m.advance(delay)
    const saved=m.save(),before=writes()
    off();off()
    assert.equal(writes(),before+1)
    assert.equal(m.hp,delay===1?0:25)
    assert.equal(m.wakeEpisode,null)
    if(delay===1)m.advance(3)
    assert.equal(m.hp,25)
    const reboot=fixture(saved)
    reboot.instance.update({dt:0})
    assert.equal(reboot.m.wakeEpisode,null)
    assert.equal(reboot.m.hp,delay===1?0:25)
    reboot.stop()
  }
})
test('a bound reaction hit count cannot decide a knockout',()=>{
  const {m}=trial(),e=new Encounters(m)
  const r={id:100064,x:1,y:0,z:0,a:0}
  e.strike(r,0,false).hits=4
  assert.equal(e.strike(r,.5,false).mode,'run')
  const b=m.readBody('resident:100064')
  assert.equal(b.state,'standing')
  assert.equal(b.hp,60)
})
test('different vehicle masses and forced extraction keep distinct outcomes',()=>{
  const r={id:100064,x:1,y:0,z:0,a:0}
  for(const [mass,hp] of [[1500,70],[600,82]]){
    const {m}=trial(),e=new Encounters(m)
    assert(e.vehicleHit(r,0,6,0,mass))
    const b=m.readBody('resident:100064')
    assert.equal(b.hp,hp)
    assert.equal(b.last.cause,'impact')
    assert.equal(b.revision,1)
  }
  const {m}=trial(),e=new Encounters(m)
  assert(e.strike(r,1,false,undefined,true))
  assert.equal(m.readBody('resident:100064').hp,100)
  assert.equal(m.next('legacy'),1)
})
test('drop, closing speed and limb thresholds, fresh load clears the transient down',()=>{
  for(const [drop,expected] of [[0,0],[8.999,0],[9,30],[11.999,30],[12,60],[17.999,60],[18,100],[100,100]]){
    const {m}=trial()
    assert.equal(landingDose(drop,6.999),0)
    assert.equal(landingDose(drop,7),expected)
    m.contact('player','ground','landing',{landing:{drop,speed:7},zone:'leftLeg'})
    const a=m.readBody()
    assert.equal(a.hp,100-expected)
    assert.equal(a.state,expected<60?'standing':expected<100?'down':'unconscious')
    if(expected)assert.equal(a.wounds[0].work,20160)
    assert.equal(trial(m.save()).m.incapacitated,false)
  }
  for(const [v,dp] of [[.749,0],[.75,3],[2,10],[6,30],[9,45],[20,100],[25,125],[40,200]])assert.equal(impactDose(1500,v),dp)
  const {m}=trial()
  m.contact('player','other','kick',{zone:'rightArm'});m.advance(2)
  m.contact('player','other','kick',{zone:'rightArm'})
  assert.equal(m.deadline,2400)
  m.advance(.4);assert(!m.incapacitated)
  m.contact('player','other','charged',{zone:'rightArm',dose:200})
  assert.equal(m.readBody().wounds[0].grade,'severe')
  assert.equal(m.readBody().last.dose,200)
})
test('clamp final portion, zero drink, refusing stale treatment and re-injury removes care',()=>{
  const {m}=trial()
  m.contact('player','other','explicit',{dose:4})
  m.complete('drink','cup');assert.equal(m.hp,96)
  m.complete('cone','cone');assert.equal(m.hp,100)
  m.complete('solid','plate');assert.equal(m.hp,100)
  const a={producer:'test',actor:'helper',target:'player',cause:'professional',incident:'aid',revision:0,serial:1,receipt:'r'}
  assert.equal(m.recover(a).status,'rejected')
  m.complete('professional','care')
  m.complete('firstAid','bandage')
  assert.equal(m.readBody().wounds[0].care,4)
  m.contact('player','other','fist')
  assert.equal(m.readBody().wounds[0].care,1)
})
test('validated legacy adoption survives repeated reload and healing without replay',()=>{
  for(const [cause,seen,hp] of [['Slip',false,90],['Fall',false,90],['Fall',true,100],['Exhaustion',false,100],['Injury',false,100]]){
    let {m}=trial()
    for(let i=0;i<3;i++){
      m.adopt({cause,seen});assert.equal(m.hp,hp)
      m=trial(m.save()).m
    }
    m.complete('professional','care')
    m.calendar(3000*60000)
    m=trial(m.save()).m;m.adopt({cause,seen})
    assert.equal(m.hp,100)
  }
})
test('reject invalid clocks, identities, doses, deadlines and coordinates',()=>{
  const {m}=trial()
  m.contact('player','other','fist')
  assert(accepts(m.save()))
  for(const corrupt of [s=>s.ms=-1,s=>s.fraction=1,s=>s.bodies.push(s.bodies[0]),s=>s.bodies[0].hp=101,
    s=>s.bodies[0].last.normal=[1,2,NaN],s=>s.bodies[0].due=1,s=>s.bodies[0].wounds[0].care=3,
    s=>s.receipts[0].receipt.results[0].contact.dose=201,s=>s.receipts[0].serial=1.5,s=>s.receipts[0].serial=4,
    s=>s.receipts[0].terms='null',s=>s.receipts[0].receipt.id='other',s=>s.receipts[0].receipt.results[0].actor='changed']){
    const s=m.save();corrupt(s);assert(!accepts(s),String(corrupt))
  }
})
function fixture(saved){
  const handlers=new Map(),cleanup=[],clock=createClock(Date.UTC(2026,9,6,17))
  const p=new Walker(),encounters=new Encounters(),people={selected:[],encounters,phys:{}}
  const life={},state={data:{people:{}},save(){},record(){}}
  const city={life,state,p,crowd:people,drive:{},devices:{},workDay:()=>20732,clock:()=>780,otherDuty:()=>false,
    notify(){},close(){},show(a,b,list){city.buttons=new Map(list)}}
  const recovery=new Recovery(city,()=>true,async()=>false)
  const services={'game-clock':clock,'save-state':{snapshot:()=>({status:'empty'}),watch:()=>()=>{}},
    'physics-and-ragdoll':{on(name,fn){handlers.set(name,fn);return ()=>handlers.delete(name)}}}
  let writes=0
  const instance=damage.setup({id:damage.id,city,player:p,people,controls:{},saved,signal:new AbortController().signal,
    checkpoint(){writes++;assert(accepts(instance.save()))},onCleanup(fn){cleanup.push(fn)},get:id=>services[id]})
  return {city,clock,p,recovery,solver:services['physics-and-ragdoll'],m:instance.service,writes:()=>writes,handlers,instance,stop(){for(const fn of cleanup.reverse())fn()}}
}
test('real clock skip, rollback, host dt once, snap, cleanup and stale handles',()=>{
  const {city,m,clock,handlers,instance,stop}=fixture()
  m.contact('player','other','counter')
  city.advanceDamage(.1);instance.update({dt:.1})
  assert.equal(m.now,100)
  const skip={owner:'test',id:'a',durationMs:600000,reason:'rest'}
  clock.preview(skip)
  assert.equal(m.minutes,0)
  const remove=clock.participate('zz-test',{snapshot:()=>({}),nextBoundary:()=>null,advance(){},reduce(){},
    validate:()=>true,commit(){throw Error('test rollback')},restore(){}})
  assert.equal(clock.skip(skip).status,'failed');assert.equal(m.minutes,0)
  remove()
  assert.equal(clock.skip(skip).status,'complete')
  assert.equal(m.minutes,10)
  assert.equal(m.readBody().wounds[0].work,2870)
  clock.skip(skip);assert.equal(m.minutes,10);assert.equal(m.now,100)
  const advance=city.advanceDamage
  stop();assert.equal(handlers.size,0);assert.equal(city.damage,undefined)
  assert.throws(()=>advance(1),{name:'AbortError'})
  assert.throws(()=>m.readBody(),{name:'AbortError'})
})
test('controller commits the floor and retains downward speed until the landing callback',()=>{
  for(const [drop,loss] of [[8.999,0],[9,30],[11.999,30],[12,60],[17.999,60],[18,100]]){
    const {p,m,city}=fixture()
    city.drop=()=>{}
    Object.assign(p,{launchY:2+drop,y:2,vy:-7})
    p.hardLanding()
    assert.equal(m.hp,100-loss)
    assert.equal(m.incapacitated,loss>=60)
  }
})
test('real fall callback, one offered rest and a rejected time cost preserve appointment and speed',()=>{
  const {p,city,recovery,m}=fixture()
  p.hardLanding(9,7)
  assert.equal(m.hp,70);assert.equal(p.pace,Infinity)
  const h=recovery.current
  h.slot=h.latest+20;h.ticket=9
  recovery.start('Slip')
  assert.equal(m.hp,60);assert.equal(recovery.current,h);assert.equal(h.ticket,9)
  city.waitUntil=()=>false
  recovery.page();city.buttons.get('Rest 10 min')()
  assert.equal(m.hp,60);assert.equal(h.rest,0)
  city.waitUntil=()=>true
  recovery.page()
  const done=city.buttons.get('Rest 10 min')
  done();assert.equal(m.hp,70)
  assert.equal(p.pace,Infinity)
})
test('actual portion edge includes the last bite and cancellation gives nothing',()=>{
  const {city,m,p}=fixture()
  m.contact('player','other','counter')
  const life=Object.assign(Object.create(Life.prototype),city.life,{product:'snack',portions:2,
    returns:{},started:0,motion:'eat',shift:()=>true})
  const step=()=>life.step(0,p,{},null,null)
  p.elapsed=1.48;step();assert.equal(m.hp,80)
  life.finishPortion=()=>false
  p.elapsed=1.49;step()
  assert.equal(life.portions,2);assert.equal(m.hp,80)
  for(const i of [1,2]){
    life.motion='eat';life.portionReceipt='snack:'+i;life.finishPortion=()=>true
    step();step();assert.equal(m.hp,80+5*i)
  }
  assert.equal(life.product,undefined)
})
async function connections(){
  const {registerHooks}=await import('node:module')
  const css=registerHooks({load(url,ctx,next){
    return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,ctx)
  }})
  return import('../../connections.ts').finally(()=>css.deregister())
}
test('a consumed throw and its physics event select one impact, never a punch',async()=>{
  const {Connections}=await connections(),{city,solver,m,handlers}=fixture()
  let incidents=0
  const r={id:100064,x:1,y:0,z:0,a:0},point={x:.9,y:1,z:0}
  city.crowd.dogs={visible:new Map()}
  city.hit=Connections.prototype.hit
  city.witnesses=()=>[]
  city.state.incident=()=>{incidents++}
  city.impact=()=>true
  solver.read=()=>({mass:15})
  const event={a:{owner:'rig'},b:{owner:'throws'},point:[.9,1,0],normal:[-1,0,0],closing:4,
    contacts:[{parts:['Head','meal'],impulse:2,closing:6,point:[.9,1,0],normal:[-1,0,0]}]}
  city.hit(r,point)
  assert.equal(incidents,0)
  handlers.get('impact')(event);handlers.get('impact')(event)
  const b=m.readBody('resident:100064')
  assert.equal(b.hp,97)
  assert.equal(b.last.cause,'impact')
  assert.equal(b.last.zone,'head')
  assert.equal(b.last.normal[0],1)
  assert.equal(incidents,1)
  solver.read=()=>({mass:.15})
  city.hit(r,point)
  handlers.get('impact')(event)
  assert.equal(m.readBody('resident:100064').hp,97)
  assert.equal(incidents,1)
})
test('two protective dogs have independent bite timers and need a clear path',async()=>{
  const {Connections}=await connections()
  const {character}=await import('../../encounters.ts')
  const ids=Array.from({length:30},(_,i)=>i).filter(n=>character(n).protective).slice(0,2)
  const m=new DamageModel(),e=new Encounters(m),dogs={visible:new Map()}
  const p={x:0,y:0,z:0,elapsed:0,grounded:true}
  for(const id of ids){
    e.strike({id,x:0,y:0,z:-2,a:0},0,true)
    dogs.visible.set(id,{x:.7,y:0,z:0})
  }
  let blocked=true
  const city=Object.assign(Object.create(Connections.prototype),{
    p,life:{visible:()=>true},crowd:{encounters:e,dogs,phys:{bodies:{ray:()=>blocked?[{}]:[]}}},
    satchels:{draw(){}},panel:{hidden:true},drive:{},notify(){},damage:m})
  const tick=t=>{p.elapsed=t;city.fight(0,{body:{controlled:true}})}
  tick(0);assert.equal(m.hp,100)
  blocked=false;tick(0)
  assert.equal(m.hp,60)
  tick(1.349);assert.equal(m.hp,60)
  dogs.visible.get(ids[1]).x=.88
  tick(1.35);assert.equal(m.hp,40)
  assert.equal(m.readBody().last.actor,'dog:'+ids[0])
  assert.equal(m.readBody().last.cause,'bite')
})
test('incapacitation requests one drop and restarting cannot replay it',()=>{
  const {city,instance,m,p,handlers}=fixture()
  let drops=0,requests=0
  city.impact=()=>false
  city.drop=()=>{drops++}
  city.crowd.encounters.carrying=1
  for(let i=0;i<5;i++){
    city.advanceDamage(1);p.elapsed+=1
    m.contact('player','other','counter')
    instance.update({dt:1})
  }
  assert.equal(m.hp,0)
  assert.equal(drops,1)
  const saved=m.save()
  m.contact('player','other','bite')
  assert.equal(drops,1)
  const reboot=fixture(saved)
  reboot.city.impact=()=>{requests++;return true}
  assert.equal(reboot.m.hp,25)
  reboot.instance.update({dt:.2})
  assert.equal(requests,0)
  assert.deepEqual([...handlers.keys()].sort(),['contactEnd','down','fault','impact','low','recovered','removed'])
})
test('phone care opens on demand, requires presence and completion, preserves the ticket across a wait',()=>{
  const {city,p,m,recovery}=fixture()
  for(let n=0;n<3;n++)m.contact('player','other','counter')
  assert.equal(recovery.current,undefined)
  city.workDay=()=>Date.UTC(2026,9,6)/86400000
  city.crowd.phys.current={b:{id:43250611}}
  p.teleport(-334.3295,.407,-54.38136,0)
  recovery.page()
  const h=recovery.current
  assert.equal(h.cause,'Injury')
  h.slot=recovery.now-5;h.ticket=8
  const action=()=>{recovery.page();return city.buttons.get('Attend appointment · 10 min')}
  let charge=0
  city.waitUntil=()=>false
  action()()
  assert.equal(h.seen,undefined);assert.equal(m.hp,40)
  city.waitUntil=()=>{charge++;return true}
  const left=action()
  p.x=100
  left();assert.equal(charge,0)
  p.x=-334.3295
  const stale=action()
  m.contact('player','other','counter')
  stale();assert.equal(charge,0);assert.equal(m.hp,20)
  const finish=action()
  finish();finish()
  assert.equal(charge,1);assert(h.seen);assert.equal(h.ticket,8);assert.equal(m.hp,60)
  assert.equal(m.readBody().wounds[0].care,4)
})
test('a passerby can be ignored, declined or accepted, and leaving releases their hold',()=>{
  const {city,p,recovery}=fixture()
  const helper={id:12,action:'walk',x:1,z:0,actor:{person:{group:{visible:true}}}}
  city.crowd.selected=[helper]
  city.near=(r,d)=>Math.hypot(r.x-p.x,r.z-p.z)<d
  city.state.remember=()=>({})
  city.close=()=>{city.open=false;city.crowd.hold=undefined}
  recovery.start('Fall')
  assert.equal(city.buttons,undefined);assert.equal(city.crowd.hold,undefined)
  assert(city.offerCare(helper));city.buttons.get('No thanks')()
  assert.equal(city.crowd.hold,undefined)
  recovery.start('Slip')
  assert(city.offerCare(helper));city.buttons.get('Yes, please')()
  assert.equal(recovery.current.helper,12)
  p.x=12;recovery.step(.1,11,0)
  assert.equal(city.crowd.hold,undefined);assert.equal(recovery.current.helper,undefined)
})
