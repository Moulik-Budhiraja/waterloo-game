import test from 'node:test'
import assert from 'node:assert/strict'
import {award,draw,equip,grade,level,markers,match,quality,risk} from './rules.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {createInventory,itemId,key} from '../inventory-and-ownership/index.ts'
import {createCrafting} from './index.ts'
import {accepts} from './record.ts'
import {createRentals} from './rentals.ts'
import {createGarage} from './garage.ts'
import {Driving} from '../../driving.ts'
import {Grid} from '../../geo.ts'
import {Walker,Bounds} from '../../physics.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {liveWorld} from '../physics-and-ragdoll/world.ts'
import * as catalogue from '../../../tools/things/crafting-system/catalogue.mjs'
import {account,cash,connect,accepts as solvent} from '../economy/thing.ts'

const bench={anchor:'bench',city:'waterloo',room:'LIB',level:2}
const large={...bin([2000,1500,1000],100000,10),separate:true}
const fixed=(kind,bins)=>({kind,mass:20000,size:[2200,1600,1100],fixed:true,bins})
const input=itemId('bench','input'),output=itemId('bench','output')
const at={x:0,y:0,z:0},point={x:-.8,y:1.1,z:0}
const plain={position:'c1'}
function world({saved={},level:carving=1,saw=1}={}){
  const disk={...saved},deny=new Set(),faults={clear:true,sample:{open:true,power:true,permitted:true},feet:at,ready:true}
  let runtime
  const inventory=createInventory(disk.inventory&&structuredClone(disk.inventory),()=>write('inventory',inventory.save()))
  function write(id,data){
    if(deny.has(id)||id==='crafting'&&!accepts(data))return false
    disk[id]=structuredClone(data)
    return true
  }
  inventory.register('bench',1,{units:[
    {key:'input',owner:'shop',def:fixed('store',{main:large}),place:{anchor:'bench',offsite:true}},
    {key:'output',owner:'shop',def:fixed('store',{main:large}),place:{anchor:'bench',offsite:true}}]})
  const same=(id,data)=>JSON.stringify(disk[id])===JSON.stringify(data)
  runtime=createCrafting({inventory,saved:disk.crafting,seed:7,minute:()=>5,clear:()=>faults.clear,
    checkpoint:()=>write('crafting',runtime.save()),durable:id=>id==='crafting'?same(id,runtime.save()):same(id,inventory.save())})
  const {service}=runtime
  const station={id:'bench',family:'wood-bench',place:bench,base:{...point,y:0},point,slots:1,
    tools:[{id:'gouge',capability:'carving',level:carving,powered:carving>1},{id:'saw',capability:'saw',level:saw,maxLength:600}],
    input:{unit:input,slot:'main'},output:{unit:output,slot:'main'},sample:()=>faults.sample}
  service.registerStations('fixture',1,[station])
  for(const id of ['player','p0001'])service.registerActor(id,{read:()=>({feet:faults.feet,city:'waterloo',room:'LIB',level:2,ready:faults.ready})})
  const events=[]
  service.subscribe({},e=>events.push(e))
  let n=0
  const w={disk,deny,faults,inventory,runtime,service,station,events,
    stock(material='hardwood-blank',extra={}){
      const r=service.supply('player',extra.name??material+'-'+ ++n,material,extra.owner??'player',
        extra.place??{parent:input,slot:'main',position:extra.position??'c'+ ++n},'fixture supplier',extra.size,extra.mass)
      assert.equal(r.status,'committed',r.reason)
      return r.id
    },
    go(route='blank',actor='player'){
      const p=service.preview(actor,'bench',key('wooden-spoon',route))
      return p.plan?service.start(p.plan,service.nextStart(actor)):{status:'refused',reason:p.reason}
    },
    run(seconds){for(let i=0;i<Math.round(seconds*100);i++)runtime.advance(.01)},
    types:()=>events.map(e=>e.type),
    reload:()=>world({saved:structuredClone(disk),level:carving,saw})}
  return w
}

test('practice, risk, quality and grade formulas',()=>{
  assert.deepEqual([0,9,10,99,100].map(level),[0,0,1,9,10])
  assert.deepEqual([award(98,true),award(99,true),award(99,false),award(100,true),award(0,false)],[100,100,100,100,1])
  assert.deepEqual([risk(5,0,0),risk(1,0,0),risk(1,1,0),risk(2,4,0),risk(2,5,0),risk(2,6,0),risk(5,10,2)],[50,10,6,4,0,0,0])
  assert.deepEqual([quality(5,0,0),quality(1,0,0),quality(1,1,0),quality(1,10,0),quality(1,10,1),quality(1,10,2)],[25,45,50,95,100,100])
  assert.deepEqual([45,50,75,80].map(grade),['rough','standard','standard','fine'])
})
test('the draw stream is stable, private per ordinal and even',()=>{
  // An independent copy of the published recurrence.
  let s=0n
  for(const b of Buffer.from('[12345,"player","wood",1]'))s=(s*31n+BigInt(b))%4294967296n
  do s=(s*1664525n+1013904223n)%4294967296n; while(s>=4294967200n)
  assert.equal(draw(12345,'player','wood',1),Number(s%100n))
  const count=Array(100).fill(0)
  for(let i=1;i<=50000;i++)count[draw(12345,'player','wood',i)]++
  assert(Math.min(...count)>380&&Math.max(...count)<620,String([Math.min(...count),Math.max(...count)]))
  assert.throws(()=>draw(1,'player','wood',0))
})
test('stroke schedule',()=>{
  assert.deepEqual([1,2,3,4,5].map(d=>Math.round(markers(d).at(-1).time*100)/100),[2.4,4.8,9.6,19.2,38.4])
  const m=markers(1)
  assert.equal(m.length,9)
  assert.deepEqual([m[0].time,m[1].time,m[6].time,m[7].time].map(t=>Math.round(t*100)/100),[.35,.5,2.15,2.3])
})
test('matching keeps a complete set and names one shortage',()=>{
  assert.deepEqual(match([['a-rail','b-blank'],['a-rail']]),['b-blank','a-rail'])
  assert.deepEqual(match([['a-rail'],['a-rail']]),['a-rail',undefined])
  assert.deepEqual(match([['a','b']],['b']),['b'])
  assert.deepEqual(match([['a','b']],['z']),[undefined])
  assert.deepEqual(match([[],['x']]),[undefined,'x'])
  assert.deepEqual(match([['a','b'],['a','c'],['a']]),['b','c','a'])
})
test('tool levels do not add up',()=>{
  const tools=[{id:'b',capability:'saw',level:1},{id:'a',capability:'saw',level:1}]
  assert.equal(equip([{capability:'saw',level:2}],tools,()=>true,()=>0).missing.length,1)
  assert.equal(equip([{capability:'saw',level:1}],tools,()=>true,()=>0).chosen[0].id,'a')
  assert.equal(equip([{capability:'saw',level:1,covers:'wood'}],[{...tools[0],maxLength:399}],()=>true,()=>400).missing.length,1)
})
test('a two slot recipe matches the rail second',()=>{
  const w=world(),need={material:'hardwood',foodSafe:true},slots=[{id:'any',name:'hardwood',source:'x',require:need},
    {id:'old',name:'old hardwood',source:'x',require:{...need,reclaimed:true}}]
  const base={name:'t',verb:'t',discipline:'wood',difficulty:1,families:['wood-bench'],loss:'any',slots}
  const row={id:'pair',name:'pair',use:'stir',effect:{on:'pot',field:'mixed',by:3},def:{kind:'pair',mass:60,size:[300,45,16]},
    routes:[{...base,id:'a',needs:[{capability:'carving',level:1}]},{...base,id:'b',needs:[{capability:'saw',level:1}]}]}
  w.service.registerRecipes('fixture',1,[row])
  const rail=w.stock('hardwood-rail',{name:'a',position:'c1'}),blank=w.stock('hardwood-blank',{name:'b',position:'c2'})
  const p=w.service.preview('player','bench',key('pair','a'))
  assert.deepEqual(p.units.map(u=>u.id),[blank,rail])
  const short=w.service.preview('player','bench',key('pair','a'),{any:'none'})
  assert.equal(short.shortages.length,1)
  assert.throws(()=>w.service.registerRecipes('fixture',3,[row]),/gap/)
  assert.throws(()=>w.service.registerRecipes('fixture',1,[]),/conflict/)
  assert.throws(()=>w.service.registerRecipes('other',1,[{...row,id:'gun',def:{...row.def,kind:'gun'},use:'shoot'}]),/result/)
  assert.throws(()=>w.service.registerRecipes('other',1,[{...row,id:'one',def:{...row.def,kind:'one'},routes:[base,{...base,id:'renamed'}]}]))
  assert.throws(()=>w.service.registerRecipes('other',1,[{...row,id:'q',def:{...row.def,kind:'q'},
    routes:row.routes.map(r=>({...r,slots:[{...slots[0],id:'any',require:{mass_kg:1}}]}))}]),/unit/)
})
test('both routes make one spoon with exact waste and hold it through a reload',()=>{
  for(const [route,material,waste] of [['blank','hardwood-blank',140],['rail','hardwood-rail',200]]){
    const w=world(),stock=w.stock(material)
    w.runtime.test.force(10)
    assert.equal(w.go(route).status,'started')
    w.run(2.29)
    assert(w.inventory.get(stock))
    w.run(.01)
    assert.equal(w.inventory.get(stock),undefined)
    const [spoon]=w.inventory.contents(output)
    assert.deepEqual([spoon.gross,spoon.owner,spoon.def.condition],[60,'player','rough 45/45'])
    assert.equal(w.service.product(spoon.id).history.waste,waste)
    assert.equal(w.types().includes('finish'),false)
    w.run(.1)
    assert.deepEqual(w.types(),['begin','started',...Array(3).fill(['peak','stroke']).flat(),'peak','stroke','contact','commit','result','practice','recover','finish'])
    assert.equal(w.service.practice('player','wood').points,2)
    const mixes=[]
    w.service.registerVessel({id:'pot',read:()=>({open:true,point}),mix:e=>mixes.push(e)})
    assert.equal(w.service.use('player',spoon.id).reason,'hands')
    assert.equal(w.service.collect('player','bench',spoon.id).status,'committed')
    assert.deepEqual(w.service.use('player',spoon.id),{status:'used',uses:44})
    assert.equal(mixes.length,1)
    assert.equal(w.service.give('player',spoon.id,'p0001',{actor:'p0001',slot:'right'}).status,'committed')
    const r=w.reload()
    const again=r.service.product(spoon.id)
    assert.deepEqual([again.owner,again.holder,again.uses,r.service.practice('player','wood').points],['p0001','p0001',44,2])
    assert.equal(r.inventory.history(stock).filter(e=>e.cause.length&&e.terms.changes.some(c=>c.id===stock&&c.kind==='retire')).length,1)
    assert.equal(r.service.nextStart('player'),2)
  }
})
test('a spoon serves its last use, then needs repair',()=>{
  const w=world()
  w.stock();w.runtime.test.force(99);w.go();w.run(2.4)
  const [spoon]=w.inventory.contents(output)
  w.service.collect('player','bench',spoon.id)
  assert.equal(w.service.use('player',spoon.id).reason,'vessel')
  assert.equal(w.service.product(spoon.id).uses,45)
  let mixes=0
  w.service.registerVessel({id:'pot',read:()=>({open:true,point}),mix:()=>mixes++})
  for(let i=0;i<45;i++)assert.equal(w.service.use('player',spoon.id).status,'used')
  assert.deepEqual([w.service.product(spoon.id).uses,mixes,w.service.use('player',spoon.id).reason],[0,45,'repair'])
})
test('failure loses the wood only and teaches one point',()=>{
  const w=world(),stock=w.stock()
  w.runtime.test.force(9);w.go();w.run(2.4)
  assert.equal(w.inventory.get(stock),undefined)
  assert.equal(w.inventory.contents(output).length,0)
  assert.equal(w.service.practice('player','wood').points,1)
  assert.equal(w.events.find(e=>e.type==='result').result.waste,200)
  assert.equal(JSON.stringify(w.events).includes('draw'),false)
})
test('changes before contact cost nothing and later ones change nothing',()=>{
  const cases={
    move:w=>w.runtime.interrupt('player','movement'),power:w=>{w.faults.sample={...w.faults.sample,power:false}},
    door:w=>{w.faults.clear=false},stock:w=>w.inventory.commit((q=>({...q,expected:w.inventory.preview(q).expected}))(
      {producer:'thief',serial:1,actor:'player',minute:5,expected:{},changes:[{id:w.wood,kind:'hold'}]})),
    station:w=>w.service.registerStations('fixture',2,[{...w.station,slots:2}])}
  for(const [name,act] of Object.entries(cases)){
    const w=world({level:2});w.wood=w.stock();w.go();w.run(2.29);act(w);w.run(.2)
    assert.equal(w.types().filter(t=>t==='cancel').length,1,name)
    assert(w.inventory.get(w.wood),name)
    assert.deepEqual([w.inventory.contents(output).length,w.service.practice('player','wood').points,w.runtime.test.audit().jobs],[0,0,0],name)
  }
  const w=world();w.stock();w.runtime.test.force(99);w.go();w.run(2.3);w.runtime.interrupt('player','movement');w.run(1)
  assert.deepEqual([w.inventory.contents(output).length,w.types().filter(t=>t==='finish').length,w.service.practice('player','wood').points],[1,1,2])
})
test('limits accept the edge and refuse one millimetre more',()=>{
  const w=world();w.stock()
  const p=()=>w.service.preview('player','bench',key('wooden-spoon','blank'))
  for(const [feet,ok] of [[{x:.4,y:0,z:0},true],[{x:.401,y:0,z:0},false],[{x:0,y:.45,z:0},true],[{x:0,y:.451,z:0},false],[{x:0,y:-.45,z:0},true]]){
    w.faults.feet=feet
    assert.equal(p().status==='ready',ok,JSON.stringify(feet))
  }
  for(const [dx,dy,ok] of [[1.5,0,true],[1.501,0,false],[0,.75,true],[0,.751,false],[0,-.75,true]]){
    const v=world()
    v.stock('hardwood-blank',{place:{...bench,xyz:[point.x+dx,point.y+dy,0],q:[0,0,0,1]}})
    assert.equal(v.service.preview('player','bench',key('wooden-spoon','blank')).status==='ready',ok,dx+' '+dy)
  }
})
test('other people’s wood, small pieces and busy benches are refused',()=>{
  const w=world()
  w.stock('hardwood-blank',{owner:'p0001'})
  assert.equal(w.service.preview('player','bench',key('wooden-spoon','blank')).reason,'authority')
  const v=world()
  v.stock('hardwood-blank',{size:[309,50,20]});v.stock('hardwood-blank',{mass:199})
  assert.equal(v.go().reason,'stock')
  const b=world()
  b.stock();b.stock('hardwood-blank',{owner:'p0001'})
  const plan=b.service.preview('player','bench',key('wooden-spoon','blank')).plan
  assert.equal(b.service.start(plan,2).reason,'gap')
  assert.equal(b.service.start(plan,1).status,'started')
  assert.equal(b.service.start(plan,1).status,'duplicate')
  assert.equal(b.service.start({...plan,terms:'x'},1).reason,'conflict')
  b.run(.01)
  assert.equal(b.go('blank','p0001').reason,'busy')
  b.run(3)
  assert.equal(b.service.job(key('p0001',1)),undefined)
  assert.equal(b.service.start(plan,1).status,'duplicate')
})
test('the tip may miss by 20 mm and no more',()=>{
  for(const [tip,miss] of [[.02,false],[.021,true]]){
    const w=world(),stock=w.stock();w.runtime.test.force(99);w.go();w.run(1.75)
    w.faults.sample={...w.faults.sample,tip};w.run(.55)
    assert.equal(w.types().includes('miss'),miss)
    assert.equal(!!w.inventory.get(stock),miss)
    w.run(.1)
    assert.equal(w.types().at(-1),'finish')
    assert.equal(w.service.practice('player','wood').points,miss?0:2)
  }
})
test('either lost write recovers to one consistent state',()=>{
  for(const failed of ['crafting','inventory']){
    const w=world(),stock=w.stock();w.runtime.test.force(99);w.go();w.run(2.29)
    if(failed==='inventory')w.deny.add(failed)
    else w.inventory.subscribe({},()=>w.deny.add('crafting'))
    w.run(.11)
    assert.equal(w.service.practice('player','wood').points,2)
    const r=w.reload(),kept=failed==='inventory'
    assert.equal(!!r.inventory.get(stock),kept)
    assert.equal(r.inventory.contents(output).length,kept?0:1)
    assert.equal(r.service.practice('player','wood').points,kept?0:2)
    r.runtime.settle()
    assert.equal(r.reload().service.practice('player','wood').points,kept?0:2)
  }
  const w=world(),stock=w.stock();w.deny.add('crafting')
  assert.equal(w.go().reason,'save')
  assert(w.inventory.get(stock))
})
test('progress waits for the inventory write, then settles',()=>{
  const w=world();w.stock();w.runtime.test.force(99);w.go();w.run(2.2);w.deny.add('inventory');w.run(.2)
  assert(w.runtime.pending())
  assert.deepEqual([w.disk.crafting.practice.length,w.disk.crafting.intents.length],[0,1])
  w.deny.clear();w.stock();w.runtime.settle()
  assert.equal(w.runtime.pending(),false)
  assert.equal(w.disk.crafting.practice[0].points,2)
})
test('time only moves forward and a large step keeps every marker',()=>{
  const w=world();w.stock();w.runtime.test.force(99);w.go()
  for(const dt of [0,-1,NaN,Infinity])w.runtime.advance(dt)
  assert.equal(w.service.job(key('player',1)).elapsed,0)
  w.runtime.advance(1.2)
  assert.deepEqual([w.service.job(key('player',1)).progress,w.service.job(key('player',1)).remaining],[.5,1.2])
  w.runtime.advance(5)
  assert.equal(w.types().filter(t=>t==='stroke').length,4)
  assert.equal(w.service.job(key('player',1)).progress,1)
})
test('damaged records are rejected',()=>{
  const w=world();w.stock();w.runtime.test.force(99);w.go();w.run(3)
  const good=w.runtime.save()
  assert(accepts(good))
  for(const edit of [d=>{d.practice[0].points=101},d=>{d.applied=-1},d=>{d.practice.push(d.practice[0])},d=>{d.results[0].serial=99},
    d=>{delete d.starts},d=>{d.extra=1},d=>{d.practice[0].next=2**60},d=>{d.results[0].points=5}]){
    const bad=structuredClone(good);edit(bad)
    assert.equal(accepts(bad),false,String(edit))
  }
  assert.equal(accepts(undefined),false)
})

// Milestone 2: machines, bays, disputed stock and deposits, over the real inventory and money owners.
const wide={...bin([2000,1500,1000],100000,16),separate:true}
const till=account('shop','cash','till'),rival=account('p0001','cash','purse')
const print=key('cable-clip','print'),laser=key('cable-clip','laser'),steel=key('go-kart','steel'),aluminium=key('go-kart','aluminium'),blank=key('wooden-spoon','blank')
const levels={printing:1,'laser-cutting':2,assembly:2,'electrical-testing':2,'metal-joining':2,carving:1}
const bay={position:{x:-4,y:0,z:0},yaw:0,exit:{x:-4,y:0,z:1}}
function shop({saved={},tools=levels,count=16,rental,standing,...extra}={}){
  const disk={...saved},deny=new Set(),sample={open:true,power:true,permitted:true},actor={feet:at,ready:true},floor={reason:undefined,built:[]}
  let runtime
  const inventory=createInventory(disk.inventory&&structuredClone(disk.inventory),()=>write('inventory',inventory.save()))
  function write(id,data){
    if(deny.has(id)||id==='crafting'&&!accepts(data)||id==='economy'&&!solvent(data))return false
    disk[id]=structuredClone(data)
    return true
  }
  const main={...wide,count}
  inventory.register('bench',1,{units:['input','output'].map(name=>({key:name,owner:'shop',def:fixed('store',{main:name==='input'?wide:main}),place:{anchor:'bench',offsite:true}}))})
  const off=new AbortController(),store={watch:()=>()=>{},snapshot(k){const d=disk[k==='inventory-and-ownership'?'inventory':k];return d?{status:'durable',record:{data:d}}:{status:'empty'}}}
  const money=connect({signal:off.signal,saved:disk.economy,onCleanup(){},get:k=>k==='save-state'?store:inventory,checkpoint:()=>write('economy',money.save())},
    {instant:0,seed:[[cash,4500],[till,0],[rival,4500]],
      authorize:(q,id,action)=>action==='open'?q.actor==='world':JSON.parse(id)[0]===q.actor})
  const same=(id,data)=>JSON.stringify(disk[id])===JSON.stringify(data)
  runtime=createCrafting({inventory,saved:disk.crafting,seed:7,minute:()=>5,clear:()=>true,rentals:createRentals(money.service,()=>0),
    placement:standing?.(inventory)??{check:()=>floor.reason,stage:id=>floor.reason?undefined:{commit(){floor.built.push(id)},dispose(){}}},
    checkpoint:()=>write('crafting',runtime.save()),durable:id=>id==='crafting'?same(id,runtime.save()):same(id,inventory.save())})
  const {service}=runtime,events=[]
  floor.garage=standing?.garage;floor.garage?.connect(service)
  const station={id:'bench',family:'3d-printer',place:bench,base:{...point,y:0},point,slots:1,bay,...(rental?{rental:{owner:'shop',cents:rental}}:{}),
    tools:Object.entries(tools).map(([capability,level])=>({id:capability,capability,level,powered:capability!=='carving',maxLength:600,
      ...(capability==='metal-joining'?{materials:level>2?['steel','aluminium']:['steel']}:{})})),
    input:{unit:input,slot:'main'},output:{unit:output,slot:'main'},sample:()=>({...sample}),...extra}
  service.registerStations('fixture',1,[station])
  for(const id of ['player','p0001'])service.registerActor(id,{read:()=>({feet:actor.feet,city:'waterloo',room:'LIB',level:2,ready:actor.ready})})
  service.subscribe({},e=>events.push(e))
  let n=inventory.contents(input).length
  const s={disk,deny,sample,actor,floor,inventory,runtime,service,station,events,money:money.service,
    stock(material,owner='player'){
      const r=service.supply('player',material+'-'+inventory.serial('crafting-system'),material,owner,{parent:input,slot:'main',position:'c'+ ++n},'fixture supplier')
      assert.equal(r.status,'committed',r.reason)
      return r.id
    },
    look:(route,who='player')=>service.preview(who,'bench',route),
    go(route,who='player'){const p=s.look(route,who);return p.plan?service.start(p.plan,service.nextStart(who)):{status:'refused',reason:p.reason}},
    run(seconds){for(let i=0;i<Math.round(seconds*100);i++)runtime.advance(.01)},
    types:()=>events.map(e=>e.type),
    move(id,place,who='player'){
      const q={producer:'fixture',serial:inventory.serial('fixture'),actor:who,minute:5,expected:{},changes:[{id,kind:'move',place}]}
      return inventory.commit({...q,expected:inventory.preview(q).expected})
    },
    cents:()=>[cash,rival].map(id=>money.service.balance(id)),
    reload(){off.abort();return shop({saved:structuredClone(disk),tools,count,rental,standing,...extra})}}
  return s
}
const away={anchor:'away',offsite:true},job=key('player',1)
test('a print runs alone, pauses with the power, and waits for room',()=>{
  let s=shop({count:1})
  const filament=s.stock('print-filament')
  s.runtime.test.force(20)
  const p=s.look(print)
  assert.deepEqual([p.failure,p.quality,p.waste,p.seconds,p.machine],[20,40,10,30.6,true])
  assert.equal(s.go(print).status,'started')
  s.run(.49);assert.equal(s.service.machines().length,0)
  s.run(.01);assert.deepEqual([s.service.machines()[0].status,s.inventory.get(filament).owner],['setup','player'])
  s.run(.1);assert.equal(s.service.machines()[0].status,'running')
  // The worker is free now. Nothing after this needs them.
  assert.equal(s.runtime.running('player'),undefined)
  s.run(.01);s.actor.feet={x:90,y:0,z:0};s.actor.ready=false
  s.run(9.99);s.sample.power=false;s.run(50)
  let m=s.service.machines()[0]
  assert.deepEqual([m.status,m.reason,Math.round(m.elapsed*100)],['paused','power',1060])
  // Something else takes the only place on the shelf before power returns.
  const filler=s.service.supply('player','filler','hardwood-blank','player',{parent:output,slot:'main',position:'c1'},'fixture')
  assert.equal(filler.status,'committed')
  s.runtime.settle();s=s.reload();s.runtime.test.force(20)
  m=s.service.machines()[0]
  assert.equal(Math.round(m.elapsed*100),1060)
  s.run(20.01)
  m=s.service.machines()[0]
  assert.deepEqual([m.status,m.remaining,s.service.practice('player','printing').points],['clearance',0,0])
  assert(s.inventory.get(filament))
  assert.equal(s.move(filler.id,away).status,'committed')
  s.run(.01)
  assert.equal(s.inventory.get(filament),undefined)
  const [clip]=s.inventory.contents(output)
  assert.deepEqual([clip.gross,s.service.product(clip.id).quality,s.service.product(clip.id).history.waste,s.service.practice('player','printing').points],[20,40,10,2])
  assert.deepEqual([s.service.machines().length,s.types().filter(t=>t==='result').length],[0,1])
  // Closed for new work, but the finished piece is still the maker's to collect.
  Object.assign(s.sample,{open:false,permitted:false,collect:true})
  s.stock('print-filament')
  assert.equal(s.go(print).reason,'closed')
  assert.equal(s.service.collect('player','bench',clip.id).status,'committed')
  const fastened=[]
  s.service.registerVessel({id:'pot',read:()=>({open:true,point}),mix:()=>fastened.push('pot')})
  assert.equal(s.service.use('player',clip.id).reason,'vessel')
  s.service.registerVessel({id:'cable',use:'fasten',read:()=>({open:true,point}),mix:()=>fastened.push('cable')})
  assert.equal(s.service.use('player',clip.id).status,'used')
  assert.deepEqual(fastened,['cable'])
  assert.deepEqual(s.reload().service.product(clip.id).uses,39)
})
test('the laser route needs its own tool and leaves the right waste',()=>{
  const s=shop({family:'laser-cutter'})
  s.stock('polypropylene-offcut');s.runtime.test.force(99)
  assert.equal(s.look(print).reason,'station')
  s.go(laser);s.run(31)
  const [clip]=s.inventory.contents(output)
  assert.deepEqual([clip.gross,s.service.product(clip.id).history.waste,s.service.practice('player','digital').points],[20,20,2])
  const weak=shop({family:'laser-cutter',tools:{'laser-cutting':1}})
  weak.stock('polypropylene-offcut')
  assert.equal(weak.go(laser).reason,'tools')
})
test('cancelled, robbed and destroyed machines give nothing and return the stock once',()=>{
  const start=()=>{const s=shop(),id=s.stock('print-filament');s.runtime.test.force(20);s.go(print);s.run(10.6);return {s,id}}
  for(const end of ['cancel','destroyed','taken']){
    const {s,id}=start(),before=s.inventory.get(id).gross
    if(end==='cancel')s.service.cancel(job)
    else if(end==='destroyed')s.service.destroyed('bench')
    else assert.equal(s.move(id,away).status,'committed')
    s.run(40)
    for(const now of [s,s.reload(),s.reload().reload()]){
      now.run(40)
      assert.deepEqual([now.inventory.get(id).gross,now.inventory.contents(output).length,now.service.machines().length,now.service.practice('player','printing').points],[before,0,0,0],end)
    }
    assert.deepEqual(s.types().filter(t=>['cancel','result'].includes(t)),['cancel'],end)
    assert.equal(s.go(print).status,end==='taken'?'refused':'started',end)
  }
})
test('news from a replaced machine does nothing',()=>{
  const s=shop({count:1})
  s.stock('print-filament');s.runtime.test.force(20);s.go(print);s.run(.61)
  const old=s.service.attach('bench')
  s.service.supply('player','filler','hardwood-blank','player',{parent:output,slot:'main',position:'c1'},'fixture')
  s.run(31)
  assert.equal(s.service.machines()[0].status,'clearance')
  assert.equal(old.ready(job),false)
  s.service.registerStations('fixture',2,[{...s.station,slots:2}])
  s.move(s.inventory.contents(output)[0].id,away)
  assert.equal(old.ready(job),false)
  assert.equal(s.inventory.contents(output).length,0)
  assert.equal(s.service.attach('bench').ready(job),true)
  assert.equal(s.inventory.contents(output).length,1)
  // A missing station holds the job until something returns to that place.
  const t=shop();t.stock('print-filament');t.runtime.test.force(20);t.go(print);t.run(5)
  t.service.registerStations('fixture',2,[]);t.run(60)
  assert.equal(t.service.machines()[0].reason,'station')
  t.service.registerStations('fixture',3,[t.station]);t.run(26)
  assert.equal(t.inventory.contents(output).length,1)
})
test('a lost write during loading or finishing recovers to one state',()=>{
  for(const moment of [.49,30.59])for(const failed of ['crafting','inventory']){
    const s=shop(),id=s.stock('print-filament');s.runtime.test.force(20);s.go(print);s.run(moment)
    if(failed==='inventory')s.deny.add(failed)
    else s.inventory.subscribe({},()=>s.deny.add('crafting'))
    s.run(.02)
    const r=s.reload();r.runtime.test.force(20);r.run(40)
    // Only a load the inventory never kept is forgotten.
    const made=moment>1||failed==='crafting',name=moment+' '+failed
    assert.deepEqual([r.inventory.contents(output).length,!!r.inventory.get(id),r.service.practice('player','printing').points],made?[1,false,2]:[0,true,0],name)
    assert.equal(r.reload().service.practice('player','printing').points,made?2:0,name)
  }
})
const parts=[...Array(4).fill('kart-wheel'),'kart-steering','kart-brake','kart-seat','drive-motor','drive-battery','motor-controller','fitting-pack']
function garage(route,options={}){
  const frame=route===steel?'steel-kart-frame':'aluminium-kart-frame'
  const s=shop({family:'vehicle-bay',tools:{...levels,'metal-joining':route===steel?2:3},...options})
  return Object.assign(s,{parts:[frame,...parts].map(m=>s.stock(m))})
}
test('both karts keep every part, and failure loses only the fittings',()=>{
  for(const [route,mass] of [[steel,63000],[aluminium,59000]]){
    const s=garage(route)
    s.runtime.test.force(50)
    const p=s.look(route)
    assert.deepEqual([p.failure,p.quality,p.grade,p.strokes,p.seconds,p.reason],[50,25,'rough',64,38.4,undefined])
    s.go(route);s.run(38.29)
    assert.equal(s.floor.built.length,0)
    s.run(.01)
    const [id]=s.floor.built,v=s.inventory.get(id)
    assert.deepEqual([v.gross,v.place.anchor,v.place.xyz,v.holder,v.owner],[mass,'built-vehicles',[-4,0,0],null,'player'])
    assert.deepEqual(s.inventory.contents(id).map(v=>v.id).sort(),s.parts.slice(0,-1).sort())
    assert.equal(s.inventory.get(s.parts.at(-1)),undefined)
    s.run(.1);assert.equal(s.types().at(-1),'finish')
    const r=s.reload()
    assert.deepEqual([r.inventory.get(id).gross,r.service.product(id).quality,r.service.practice('player','metal').points],[mass,25,2])
    const f=garage(route);f.runtime.test.force(49);f.go(route);f.run(38.4)
    assert.deepEqual([f.floor.built.length,f.parts.filter(id=>!f.inventory.get(id)),f.events.find(e=>e.type==='result').result.waste],[0,[f.parts.at(-1)],1000])
  }
})
test('a kart is refused before setup for a weak part, weak tool or full floor',()=>{
  for(const [id,edit] of [['drive-battery',{voltage_v:47}],['drive-motor',{power_w:999}]]){
    const s=shop({family:'vehicle-bay'}),m=s.service.material(id)
    s.service.registerMaterials('fixture',1,[{...m,id:id+'-weak',def:{...m.def,kind:id+'-weak'},properties:{...m.properties,...edit}}])
    for(const name of ['steel-kart-frame',...parts])s.stock(name===id?id+'-weak':name)
    const p=s.look(steel)
    assert.deepEqual([p.reason,p.shortages.map(x=>x.slot)],['stock',[id.slice(6)]])
  }
  assert.equal(garage(aluminium,{tools:levels}).go(aluminium).reason,'tools')
  // Level 3 alone is not enough. The tool has to handle the metal.
  const s=garage(aluminium);s.service.registerStations('fixture',2,[{...s.station,tools:s.station.tools.map(t=>({...t,materials:['steel']}))}])
  assert.equal(s.go(aluminium).reason,'tools')
  const f=garage(steel);f.floor.reason='output'
  assert.equal(f.go(steel).reason,'output')
  f.floor.reason=undefined;f.runtime.test.force(99);f.go(steel);f.run(38);f.floor.reason='output';f.run(1)
  assert.equal(f.events.at(-1).reason,'output')
  assert(f.parts.every(id=>f.inventory.get(id)))
})
test('a deposit is held once, returned once and buys only access',()=>{
  const s=shop({family:'wood-bench',rental:300}),escrow=account('shop','escrow','station-deposits')
  s.stock('hardwood-blank')
  assert.deepEqual([s.go(blank).reason,s.look(blank).deposit],['rental',300])
  assert.equal(s.service.rent('player','bench',299,1).status,'stale')
  assert.equal(s.service.rent('player','bench',300,1).status,'committed')
  assert.deepEqual([s.money.balance(cash),s.money.balance(escrow),s.look(blank).status],[4200,300,'ready'])
  assert.equal(s.service.rent('player','bench',300,1).status,'duplicate')
  assert.equal(s.service.rent('player','bench',301,1).status,'conflict')
  assert.equal(s.money.balance(cash),4200)
  const r=s.reload()
  assert.equal(r.service.rental('player','bench').cents,300)
  r.go(blank)
  assert.equal(r.service.returnDeposit('player','bench').status,'busy')
  r.service.cancel(job)
  assert.equal(r.service.returnDeposit('player','bench',1).status,'committed')
  assert.equal(r.service.returnDeposit('player','bench',1).status,'duplicate')
  assert.deepEqual([r.money.balance(cash),r.money.balance(escrow),r.go(blank).reason],[4500,0,'rental'])
  const poor=shop({family:'wood-bench',rental:4501})
  assert.deepEqual(poor.service.rent('player','bench',4501,1),{status:'insufficient',shortfall:1})
  assert.equal(poor.look(blank).reason,'rental')
})
test('stolen wood keeps its case and its owner through crafting',()=>{
  const s=shop({family:'wood-bench'}),wood=s.stock('hardwood-blank','p0001')
  s.runtime.test.force(99)
  assert.equal(s.go(blank).reason,'authority')
  assert.equal(s.service.take('player',wood,{case:'case-1',location:'LIB'}).status,'committed')
  const p=s.look(blank)
  assert.deepEqual([p.status,p.stolen],['ready',[wood]])
  s.go(blank);s.run(2.4)
  const [spoon]=s.inventory.contents(output)
  assert.deepEqual([spoon.owner,spoon.thefts],['p0001',['case-1']])
  assert.deepEqual(s.service.product(spoon.id).history.claims,['case-1'])
  assert.equal(s.service.collect('player','bench',spoon.id).status,'committed')
  assert.equal(s.service.give('player',spoon.id,'p0001',{actor:'p0001',slot:'right'}).status,'refused')
  const sale=s.service.delivery('player',spoon.id,'p0001',300,{actor:'p0001',slot:'right'})
  assert(sale.reason)
  assert.deepEqual(s.reload().service.product(spoon.id).thefts,['case-1'])
})
test('a paid sale survives a lost inventory write',()=>{
  const s=shop({family:'wood-bench'});s.stock('hardwood-blank');s.runtime.test.force(99);s.go(blank);s.run(2.4)
  const [spoon]=s.inventory.contents(output)
  s.service.collect('player','bench',spoon.id)
  const place={actor:'p0001',slot:'right'},delivery=s.service.delivery('player',spoon.id,'p0001',300,place)
  assert(delivery.changes,delivery.reason)
  const row=who=>s.money.wallet(who).find(p=>JSON.parse(p.id)[1]==='cash')
  s.deny.add('inventory')
  const paid=s.money.transfer({producer:'fixture-sale',serial:1,actor:'p0001',reason:'spoon',place:'LIB',instant:300000,delivery,
    legs:[{id:rival,cents:-300,revision:row('p0001').revision},{id:cash,cents:300,revision:row('player').revision}]})
  assert.equal(paid.status,'committed')
  for(const r of [s.reload(),s.reload().reload()]){
    const v=r.inventory.get(spoon.id)
    assert.deepEqual([v.owner,v.holder,r.inventory.contents(output).length,...r.cents()],['p0001','p0001',0,4800,4200])
  }
})
test('records from before machines existed still load',()=>{
  const s=shop({family:'wood-bench'});s.stock('hardwood-blank');s.runtime.test.force(99);s.go(blank);s.run(3)
  const old=structuredClone(s.disk);delete old.crafting.machines
  assert(accepts(old.crafting))
  assert.equal(shop({saved:old,family:'wood-bench'}).service.practice('player','wood').points,2)
  const t=shop();t.stock('print-filament');t.go(print);t.run(5)
  const good=t.runtime.save()
  assert(accepts(good))
  for(const edit of [m=>{m.elapsed=99},m=>{m.phase='clearance'},m=>{m.deposit.run=0},m=>{m.id='x'},m=>{m.made=true},m=>{m.deposit.ordinal=2}]){
    const bad=structuredClone(good);edit(bad.machines[0])
    assert.equal(accepts(bad),false,String(edit))
  }
})

// The production driving and physics owners on level ground, with one worker and no other traffic.
function road(cars){
  const plan={floor:()=>0,blocks:new Grid(),terrain:{at:()=>0},data:{drives:[]}}
  const physics={plan,outdoor:new Bounds(),vehicles:new Bounds(),blocked:()=>false,wet:()=>false,height:()=>0}
  const drive=new Driving(new Grid(52),physics),cam={yaw:0,distance:5,place(){}},p=new Walker()
  const ctx={plan,physics,ground:{},rooms:{live:new Map()},sound:{},player:p,checkpoint(){},onCleanup(){},city:{drive,cam,motors:{update(){}}}}
  const s=physics.bodies=new PhysicsService(liveWorld(ctx)),owner=s.connectCars(ctx,cars),where={city:'waterloo',room:'LIB',level:2}
  function standing(inventory){return (standing.garage=createGarage(ctx,inventory)).placement}
  const r={s,drive,p,cam,ctx,standing,save:()=>owner.save(),
    block(position,half){const b=s.registerBody({id:'block',owner:'lab',mode:'static',position,parts:[{id:'block',shape:{kind:'box',half}}]});assert(b.ok,b.reason);return b},
    run(seconds,input={}){
      for(let i=0;i<Math.round(seconds*60);i++){
        physics.vehicles.grid.cells.clear()
        if(drive.car)drive.step(1/60,p,{forward:0,right:0,jump:false,...input},cam,[])
        owner.prepare(1/60);s.advance(1/60);owner.finish(1/60)
        standing.garage.update(where)
      }
    }}
  return r
}
test('a finished kart is a real vehicle that keeps its place and drives',()=>{
  for(const [route,mass] of [[steel,63000],[aluminium,59000]]){
    let r=road(),s=garage(route,{standing:r.standing})
    s.runtime.test.force(50)
    assert.equal(s.go(route).status,'started')
    s.run(38.4)
    const [v]=s.inventory.at('built-vehicles'),id=v.id
    r.run(1)
    let at=r.standing.garage.pose(id)
    assert(Math.hypot(at.x+4,at.y,at.z)<.03,JSON.stringify(at))
    assert.equal(r.s.read(at.handle).mass,mass/1000)
    const saved=r.save()
    r=road(saved);s=shop({saved:structuredClone(s.disk),family:'vehicle-bay',standing:r.standing})
    r.run(1)
    at=r.standing.garage.pose(id)
    assert(at&&Math.hypot(at.x+4,at.y,at.z)<.03,JSON.stringify(at))
    const car=r.standing.garage.car(id)
    r.p.teleport(car.x-1,car.y,car.z,car.a)
    assert(r.drive.enter(car,r.p,r.cam))
    r.run(.5,{forward:1});r.run(.5,{forward:1,right:1})
    const fast=r.drive.speed,turned=car.a,z=car.z
    assert(fast>1&&z<-.4&&turned<-.02,[fast,z,turned].join())
    const wheels=r.s.cars.wheels(car)
    assert(wheels.length===4&&wheels.every(w=>w.load>0),JSON.stringify(wheels))
    r.run(3,{jump:true})
    assert(Math.abs(r.drive.speed)<.05,r.drive.speed)
    assert(Math.abs(car.y)<.03&&r.standing.garage.pose(id).matrix[5]>.999)
    assert(r.drive.park(r.p,r.cam));r.run(1)
    const {place}=s.inventory.get(id)
    assert(Math.hypot(place.xyz[0]-car.x,place.xyz[2]-car.z)<.05&&place.xyz[2]<z)
    assert.equal(s.inventory.get(id).gross,mass)
    // Rebuilt from the inventory alone, as after losing the physics record.
    r=road();shop({saved:structuredClone(s.disk),family:'vehicle-bay',standing:r.standing});r.run(1)
    assert(Math.hypot(r.standing.garage.pose(id).x-car.x,r.standing.garage.pose(id).z-car.z)<.06)
  }
})
test('a body on the bay floor, or a missing floor, refuses the kart and stays put',()=>{
  for(const [position,half,reason] of [[[-4,.5,0],[.2,.5,.2],'output'],[[-4,.5,1.7],[.2,.5,.05],'output'],[[-4,.5,1.95],[.2,.5,.05],undefined],[[-4,.02,0],[.2,.02,.2],'output']]){
    const r=road(),s=garage(steel,{standing:r.standing}),b=r.block(position,half)
    r.run(.1)
    assert.equal(s.look(steel).reason,reason,position.join())
    assert.deepEqual(r.s.read(b.handle).position,position)
  }
  const high=road(),h=garage(steel,{standing:high.standing,bay:{position:{x:-4,y:.5,z:0},yaw:0,exit:{x:-4,y:.5,z:1}}})
  assert.equal(h.look(steel).reason,'support')
  // The worker may not stand where it comes in.
  const r=road(),s=garage(steel,{standing:r.standing,bay:{position:{x:-.7,y:0,z:0},yaw:0,exit:{x:-.7,y:0,z:1}}})
  assert.equal(s.look(steel).reason,'output')
})

test('the catalogue keeps its quotas, tiers and sources',()=>{
  const {groups,...c}=catalogue.coverage()
  assert.deepEqual([c.results,c.routes,c.tiers,c.firstRoutes,c.purposes,c.wrong],[300,600,{common:180,mixed:60,rare:60},{common:420,scarcer:180},300,[]])
  assert.deepEqual(Object.values(groups),Array(10).fill([12,7,5,4,2]))
})
// The browser check runs all 600. One in eight keeps the unit tests quick.
test('sampled routes make something that does its job, and nothing without the tool or stock',()=>{
  const some=new Set(catalogue.ids().filter((_,i)=>i%8===1)),r=catalogue.everyRoute(p=>some.has(p.id))
  assert.deepEqual([r.failed,r.routes,r.used,r.tools,r.stock],[[],some.size*2,some.size*2,some.size*2,some.size*2])
})
test('copies, loops, guns and unknown uses never register',()=>{
  const {fair,chain,...refused}=catalogue.refusals()
  assert.deepEqual([fair,chain],['accepted','accepted'])
  assert.deepEqual(refused,{'blue spoon':'same purpose','unknown use':'result','gun name':'prohibited','gun alias':'prohibited',conversion:'prohibited',
    attachment:'prohibited',loop:'source','no source':'source','gun stock':'prohibited',experiment:'missing'})
})
test('hidden, seen and known recipes, and a lesson that works once',()=>{
  const r=catalogue.learning()
  assert.deepEqual([r.hidden,r.refused,r.offered,r.seen,r.leak,r.known.length,r.wrongToken,r.experiment,r.again,r.made,r.spent],
    [[],'unknown',false,['silhouette,status'],false,2,'unknown','started','unknown',1,['lesson']])
})
test('every consumer has a working contract',()=>{
  const r=catalogue.contracts()
  assert.equal(Object.keys(r).length,17)
  assert.deepEqual(Object.entries(r).filter(([,v])=>v!==true),[])
  assert.deepEqual(catalogue.sharedTool(),['busy','ready'])
})
test('28 benches in four unloaded places, each used once',()=>{
  const c=catalogue.cities()
  assert.deepEqual([c.slots,c.perCity,c.library,c.unplugged,c.resumed,c.results],[28,[14,14],[0,0],['paused',true],0,28])
  assert(c.visits.every(v=>v[2]==='made'))
})
test('the offer at a full bench matches the first ready route in the list',()=>{
  const w=world();w.stock('hardwood-dowel');w.stock('softwood-board');w.stock('crate-slat')
  const first=w.service.list('player','bench').find(p=>p.plan)
  const {visits}=w.runtime.test.audit(),offer=w.service.offer('player','bench')
  assert.equal(offer.route,first.route)
  assert(w.runtime.test.audit().visits-visits<20)
  const idle=w.runtime.test.audit().visits
  w.run(5)
  assert.equal(w.runtime.test.audit().visits,idle)
})
