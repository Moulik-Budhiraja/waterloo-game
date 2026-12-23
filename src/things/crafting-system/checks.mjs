import test from 'node:test'
import assert from 'node:assert/strict'
import {award,draw,equip,grade,level,markers,match,quality,risk} from './rules.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {createInventory,itemId,key} from '../inventory-and-ownership/index.ts'
import {createCrafting} from './index.ts'
import {accepts} from './record.ts'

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
  const row={id:'pair',name:'pair',use:'stir',def:{kind:'pair',mass:60,size:[300,45,16]},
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
