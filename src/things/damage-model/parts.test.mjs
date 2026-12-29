import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DamageModel,accepts} from './model.ts'
import {stage,loss} from './parts.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {Encounters} from '../../encounters.ts'
import {impacts} from './impacts.ts'
import {transactions,lesterParts,fleetPanel} from './transactions.ts'
import {initial,settle,actions} from '../../fleet.ts'
import {incident} from '../../repairs.ts'

const def=(key,profile,initial=100)=>({owner:'shop',key,profile,kind:'fixture',source:'test/1',initial,removable:true})
function fixture(saved){
  const m=new DamageModel(saved)
  m.bindOwner('crew')
  const events=[]
  m.subscribe(batch=>events.push(...batch))
  function work(target,phase,options={}){
    const serial=m.next('crew')
    return {producer:'crew',incident:'work',actor:'crew',target,revision:m.readPart(target).revision,authorizedBy:'shop',
      serial,receipt:'work/'+serial,cause:'repair',phase,job:'replace',...options}
  }
  const accepted=(...q)=>{
    const r=m.applyBatch(q)
    assert.equal(r.status,'accepted',r.reason)
    assert(accepts(m.save()))
    return r
  }
  return {m,work,events,accepted}
}

test('all material boundaries, heat scaling and condition bands',()=>{
  for(const [profile,divisor,heat] of [['glass',.2,25],['tempered',.2,25],['laminated',.4,12],['drywall',.5,20],
    ['upholstery',.5,40],['wood',1,20],['plastic',1,10],['metal',2,2],['masonry',4,0],['steel',4,0]]){
    assert.equal(loss(profile,10,true),heat)
    for(let d=0;d<=200;d++)assert.equal(loss(profile,d),Math.floor(d/divisor))
    for(const step of [1,26,76,100]){
      const first=Math.ceil(divisor*step)
      if(first<=200)assert(loss(profile,first)>=step&&loss(profile,first-1)<step)
    }
  }
  assert.deepEqual([0,1,24,25,74,75,99,100].map(stage),['broken','failing','failing','damaged','damaged','marked','marked','sound'])
  assert.equal(loss('glass',1,true),0)
  assert.equal(loss('wood',200,true),200)
  assert.equal(loss('upholstery',200,true),400)
})
test('one atomic cut, ordered stages, opposite hand and a retry after reload',()=>{
  const {m,events}=fixture()
  m.registerPart(def('pane','glass'))
  const hit={target:'pane',actor:'player',producer:'crew',serial:1,event:'swing',incident:'hit',
    revision:0,cause:'fist',zone:'leftArm',point:[.1,1,0],normal:[1,0,0],time:0}
  const preview=m.preview([hit])
  assert.equal(m.hp,100);assert.equal(m.readPart('pane').cp,100)
  const values=[]
  m.subscribe(()=>values.push([m.hp,m.readPart('pane').cp,m.applyBatch([hit]).status]))
  const receipt=m.applyBatch([hit])
  assert.deepEqual(receipt,preview);assert.deepEqual(values,[[95,0,'rejected']])
  assert.deepEqual(events.map(e=>e.kind),['healthChanged','injuryChanged','partChanged','resolved','resolved'])
  assert.deepEqual(events[2].crossed,['marked','damaged','failing','broken'])
  assert.equal(m.readBody().wounds[0].zone,'leftArm')
  const restored=fixture(m.save()).m
  assert.deepEqual(restored.applyBatch([hit]),receipt)
  assert.equal(restored.hp,95)
  for(const [i,cause] of ['tool','fist'].entries()){
    restored.registerPart(def('extra'+i,'glass'))
    restored.contact('extra'+i,'player',cause,{bare:false})
    assert.equal(restored.hp,95)
  }
})
test('damage cancels the estimate, occupied replacement is retryable without a second effect',()=>{
  const {m,events,accepted,work}=fixture()
  let clear=false,restores=0
  m.registerPart(def('screen','glass',50),{clear:()=>clear,project:p=>{if(!p.broken&&p.revision)restores++}})
  accepted(work('screen','booked',{job:'old'}))
  accepted(work('screen','covered',{job:'old'}))
  m.contact('screen','player','tool')
  assert.equal(m.readPart('screen').job.phase,'cancelled')
  for(const phase of ['booked','covered','working'])accepted(work('screen',phase))
  const finish=work('screen','finished',{amount:1,replacement:true,clear:true})
  for(const [q,reason] of [[{replacement:false},'replacement'],[{authorizedBy:'other'},'authorization'],
    [{clear:false},'occupied'],[{},'occupied'],[{revision:0},'revision'],[{serial:99},'serial']])
    assert.equal(m.applyBatch([{...finish,...q}]).reason,reason)
  assert.equal(m.readPart('screen').cp,0)
  clear=true
  const r=accepted(finish)
  assert.deepEqual(accepted(finish),r)
  assert.equal(restores,1)
  assert.equal(events.filter(e=>e.kind==='partChanged'&&e.restored).length,1)
  assert.equal(m.readPart('screen').cp,100)
  assert.equal(m.applyBatch([work('screen','booked')]).reason,'sound')
  assert.throws(()=>m.registerBody({key:'screen',owner:'shop',kind:'resident',maximum:100}))
  for(const bad of [s=>s.parts[0].cp=101,s=>s.parts[0].job.phase='whatever',s=>s.parts[0].char=true,
    s=>s.parts[0].last.point[0]=NaN,s=>s.parts[0].losses.tool=-1,s=>s.parts.push(s.parts[0]),
    s=>s.parts[0].repair.amount=0,s=>s.parts[0].repair.revision=99]){
    const saved=m.save();bad(saved);assert(!accepts(saved),String(bad))
  }
})
test('fire uses maximum intensity, exact completed seconds, reconfirmation, exit and no calendar damage',()=>{
  const {m}=fixture()
  m.registerPart(def('chair','wood'))
  m.registerPart(def('brick','masonry'))
  m.bindOwner('fire2')
  for(const id of ['chair','brick'])m.expose(id,'fire','crew',10)
  m.expose('chair','fire','fire2',5)
  m.advance(.999)
  const unconfirmed=fixture(m.save()).m
  unconfirmed.advance(1)
  assert.equal(unconfirmed.readPart('chair'),undefined)
  const resumed=fixture(m.save()).m
  resumed.registerPart(def('chair','wood'))
  resumed.expose('chair','fire','crew',10)
  resumed.advance(.001)
  assert.equal(resumed.readPart('chair').cp,80)
  m.advance(1.501)
  assert.equal(m.readPart('chair').cp,60)
  assert(m.readPart('chair').char)
  assert.equal(m.readPart('brick').cp,100)
  m.expose('chair','fire','fire2',0);m.expose('chair','fire','crew',0)
  m.advance(7.5)
  m.expose('chair','fire','crew',20);m.advance(.5);m.expose('chair','fire','crew',0)
  m.calendar(43200*60000)
  assert.equal(m.readPart('chair').cp,60)
  m.expose('player','breath','crew',10)
  m.advance(1)
  assert.equal(m.hp,90);assert.deepEqual(m.readBody().wounds,[])
  assert(accepts(m.save()))
})
test('partial repairs keep scorch and attribution, exact threshold and saturation',()=>{
  for(const [cp,amount,result] of [[1,1,2],[1,24,25],[1,74,75],[1,99,100],[99,100,100]]){
    const {m,accepted,work}=fixture()
    m.registerPart(def('chair','wood'))
    if(cp===1)m.contact('chair','fire','fire',{dose:49})
    m.contact('chair','tool','tool',{dose:1})
    for(const phase of ['booked','working'])accepted(work('chair',phase))
    accepted(work('chair','finished',{amount,clear:true}))
    const b=m.readPart('chair')
    assert.equal(b.cp,result);assert.equal(b.char,result!==100)
    if(cp===1)assert.deepEqual(b.losses,{fire:98,tool:1})
    assert.equal(b.last.actor,'tool')
  }
})
test('Lester interruption, reload between fitting and payment, contractor and repeated adoption',()=>{
  for(const helper of [false,true]){
    let model=new DamageModel(),tx=transactions(model)
    const job=incident(),levels=()=>lesterParts.map(d=>model.readPart(d.key).cp)
    tx.lester(job)
    assert.deepEqual(levels(),[0,0,0])
    job.phase='offer';tx.lester(job)
    assert.deepEqual(levels(),[100,100,0])
    job.kit=job.phase=helper?'helper':'contractor';job.step=helper?1:0
    tx.lester(job)
    assert.deepEqual(levels(),[100,100,0])
    if(helper){job.step=2;tx.lester(job);assert.deepEqual(levels(),[100,100,100])}
    model=new DamageModel(model.save());tx=transactions(model)
    tx.lester(job)
    assert.equal(job.paid,false);assert.equal(job.budget,30)
    job.phase='inspection';job.kit='installed';job.budget=0;job.paid=helper
    tx.lester(job)
    assert.deepEqual(levels(),[100,100,100])
    model.contact(lesterParts[2].key,'player','fist')
    tx.lester(job)
    assert.deepEqual(levels(),[100,100,80])
    assert(accepts(model.save()))
  }
})
test('fleet uses confirmed receipts by VIN, ignores estimates and rejected invoice, preserves later dents',()=>{
  let s=initial(),m=new DamageModel(),tx=transactions(m)
  const next=(action=actions[s.stage],extra={})=>{
    s=settle(s,{id:'cmd/'+s.revision,action,revision:s.revision,minute:740+s.revision,epoch:s.epoch,...extra})
    tx.vehicle(s)
  }
  next('talk');next('offer')
  while(s.stage<6)next()
  next('leaveKey');next('loss');next();next()
  const key=fleetPanel(s.vin).key
  assert.equal(s.damage,85000);assert.equal(m.readPart(key).cp,50)
  next()
  assert.throws(()=>next('repair',{invoice:66001}))
  assert.equal(m.readPart(key).cp,50)
  m=new DamageModel(m.save());tx=transactions(m);tx.vehicle(s)
  next()
  assert.equal(s.damage,25000);assert.equal(m.readPart(key).cp,100)
  m.contact(key,'actor','tool')
  m=new DamageModel(m.save());transactions(m).vehicle(s)
  assert.equal(m.readPart(key).cp,75)
})
test('real collision swaps a removable pane, one panel reaction and never the backing layer',()=>{
  const solver=new PhysicsService(),{m}=fixture()
  m.bindOwner('physics-and-ragdoll')
  const bridge=impacts({city:{},people:{encounters:new Encounters(m)}},solver,m)
  for(const kind of ['impact','contactEnd','removed'])solver.on(kind,kind==='impact'?bridge.impact:bridge.end)
  const box=(id,x,mode='static')=>solver.registerBody({owner:'fixture',id,position:[x,0,0],mode,mass:1500,
    velocity:[6,0,0],gravity:false,parts:[{id,shape:{kind:'box',half:[.04,.5,.5]}}]})
  try{
    const car=box('panel',-1,'awake'),pane=box('pane',0),wall=box('stud',.2)
    assert(car.ok&&wall.ok&&pane.ok)
    m.registerPart(def('panel','metal'),{handle:car.handle,part:'panel'})
    m.registerPart(def('pane','glass'),{handle:pane.handle,part:'pane',project:p=>{if(p.broken)pane.remove()}})
    m.registerPart(def('stud','wood'),{handle:wall.handle,part:'stud'})
    solver.advance(.2)
    assert.equal(m.readPart('pane').cp,0)
    assert.equal(m.readPart('panel').cp,85)
    assert.equal(m.readPart('stud').cp,100)
    assert.equal(solver.ray([-.03,0,0],[1,0,0])[0].part,'stud')
    assert(accepts(m.save()))
  }finally{solver.dispose()}
})
test('overlapping contact on different rig bones counts once until both separate',()=>{
  const {m}=fixture()
  m.bindOwner('physics-and-ragdoll')
  m.registerBody({kind:'resident',owner:'test',maximum:100,key:'person'})
  const a={owner:'cars',id:'car'},b={owner:'rig/ArmL',id:'1'},c={owner:'rig/Spine',id:'1'}
  const service={read:h=>({mode:'awake',mass:h===a?1500:h===b?2.25:24})}
  m.bindPhysics(b,'person');m.bindPhysics(c,'person')
  m.registerPart(def('panel','metal'),{handle:a,part:'bumper'})
  const {impact,end}=impacts({city:{},people:{encounters:new Encounters(m)}},service,m)
  m.registerPart(def('door','metal'),{handle:a,part:'door'})
  function hit(h,episode,part='bumper'){
    impact({a,b:h,episode,step:1,substep:0,point:[0,1,0],normal:[1,0,0],parts:[[part,'ArmL']],closing:6})
  }
  hit(b,'a');hit(c,'b');end({episode:'a'});hit(b,'c');hit(c,'new-panel','door')
  assert.equal(m.readPart('door').cp,97)
  end({episode:'new-panel'})
  assert.equal(m.readBody('person').hp,70)
  assert.equal(m.readPart('panel').cp,97)
  end({episode:'b'});end({episode:'c'});hit(c,'d')
  assert.equal(m.readBody('person').hp,40)
  assert.equal(m.readPart('panel').cp,94)
})
test('a failed save stays pending, retries exactly once, then protects a concurrent replacement and other owners',async()=>{
  const {createStore}=await import('../save-state/store.ts')
  const {default:damage}=await import('./thing.ts')
  const id=damage.id,key='waterloo.thing.1.'+id,disk=new Map()
  let denied=false
  const adapter=()=>createStore([damage,{id:'control',version:1,accepts:Number.isInteger}],()=>({
    getItem:k=>disk.get(k)??null,setItem(k,v){if(denied)throw Error('Quota');disk.set(k,v)}
  }))
  const store=adapter()
  const checkpoint=()=>store.write(id,{version:damage.version,data:m.save()})
  const m=new DamageModel(store.read(id)?.data,checkpoint)
  store.write('control',{version:1,data:41})
  m.registerPart(def('desk','wood'))
  m.contact('desk','player','explicit',{dose:40})
  denied=true
  m.contact('desk','player','fist')
  assert.equal(m.readPart('desk').cp,40)
  assert.equal(store.status(id),'pending')
  assert.equal(JSON.parse(disk.get(key)).data.parts[0].cp,60)
  denied=false;checkpoint()
  assert.equal(store.status(id),'durable')
  assert.equal(JSON.parse(disk.get(key)).data.parts[0].cp,40)
  const external=JSON.stringify({version:1,data:new DamageModel().save()})
  disk.set(key,external)
  m.contact('desk','player','fist')
  assert.equal(store.status(id),'conflict')
  assert.equal(disk.get(key),external)
  for(const raw of ['{',JSON.stringify({version:damage.version+1,data:m.save()}),JSON.stringify({version:1,data:{parts:[]}})]){
    const next=adapter()
    disk.set(key,raw);assert.equal(next.read(id),undefined)
    next.write(id,{version:damage.version,data:m.save()})
    assert.equal(disk.get(key),raw)
    assert.equal(next.read('control').data,41)
  }
})
test('setup exception unwinds the first subscription and one fresh listener survives restart',async()=>{
  const {default:damage}=await import('./thing.ts')
  const {createClock}=await import('../game-clock/index.ts')
  const clock=createClock(Date.UTC(2026,9,6,17)),callbacks=new Set(),hooks=new Set(),cleanup=[]
  const add=(set,fn)=>{set.add(fn);return ()=>set.delete(fn)}
  let fail=true
  const services={'save-state':{snapshot:()=>({status:'empty'}),watch:(_,fn)=>add(callbacks,fn)},
    'physics-and-ragdoll':{on:(_,fn)=>add(hooks,fn)},'game-clock':clock}
  const ctx={id:damage.id,signal:new AbortController().signal,player:{elapsed:0},people:{encounters:new Encounters()},
    controls:{},city:{life:{},state:{data:{}}},onCleanup:fn=>cleanup.push(fn),checkpoint(){},
    get(id){if(id==='game-clock'&&fail)throw Error('setup');return services[id]}}
  const stop=()=>{for(const fn of cleanup.splice(0).reverse())fn()}
  assert.throws(()=>damage.setup(ctx),/setup/)
  assert.equal(callbacks.size,1)
  stop();assert.equal(callbacks.size,0)
  fail=false
  const instance=damage.setup(ctx),old=instance.service
  assert.equal(callbacks.size,1)
  stop();stop()
  assert.equal(callbacks.size+hooks.size,0)
  assert.throws(()=>old.readPart('desk'),{name:'AbortError'})
  clock.stop()
})

test('an owner inventory rejects duplicate, missing and orphaned placements before activation',()=>{
  const {m}=fixture()
  const a=def('lamp','metal'),b=def('bulb','glass'),h={owner:'shop',id:'fixture'}
  const placed={key:a.key,binding:{handle:h,part:'case'}},away={key:b.key,offscreen:true}
  for(const [inventory,placements] of [
    [[a,b],[placed]],[[a,b],[placed,placed]],[[a,b],[placed,{key:'orphan',offscreen:true}]],
    [[a,a],[placed,away]],[[a,b],[placed,{key:b.key,binding:placed.binding}]],
    [[a,b],[placed,{key:b.key,binding:{handle:null,part:'glass'}}]]
  ]){
    assert.throws(()=>m.registerManifest(inventory,placements))
    assert.deepEqual(m.manifest(),[])
    assert.equal(m.surface(h,'case',[0,0,0]),undefined)
  }
  const off=m.registerManifest([a,b],[away,placed])
  assert.equal(m.surface(h,'case',[0,0,0]).key,a.key)
  m.contact(b.key,'crew','tool')
  off();off()
  assert.equal(m.readPart(b.key).cp,0)
  assert.equal(m.surface(h,'case',[0,0,0]),undefined)
  assert.throws(()=>m.registerPart({...b,source:'different'}))
  m.registerManifest([b,a],[placed,away])
  assert.equal(m.readPart(a.key).cp,100)
  assert.equal(m.readPart(b.key).cp,0)
})

test('a failed physical projection retries the committed revision without republishing a break',()=>{
  const {m,events}=fixture(),revisions=[]
  const warn=console.warn
  try{
    console.warn=()=>{}
    m.registerPart(def('pane','glass'),{project:p=>{
      revisions.push(p.revision)
      if(revisions.length===1)throw Error('swap unavailable')
    }})
    m.contact('pane','crew','tool')
    m.advance(1/60);m.advance(1/60)
    assert.deepEqual(revisions,[1,1])
    assert.equal(events.filter(e=>e.kind==='partChanged'&&e.broken).length,1)
    assert.equal(m.readPart('pane').cp,0)
  }finally{console.warn=warn}
})

