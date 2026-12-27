import {latest} from './latest.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {build,legacy,digestOf} from './data.ts'
import {digest} from './digest.ts'
import {replay} from './lab.ts'
import {descriptor,bundled} from './index.ts'
import {prices} from '../economy/prices.ts'
import {placements,identity} from '../vehicle-framework/index.ts'

async function probe(saved){
  const controller=new AbortController()
  const store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const market=prices(()=>{},[])
  const {service,save}=await descriptor(bundled).setup({saved,signal:controller.signal,onCleanup(){},
    get:id=>id==='save-state'?store:market})
  return {service,save,controller}
}
test('only the previous cycles export migrates to the rebuilt catalogue',async()=>{
  const prior={release:3,digest:'fa1e618fff02be72b4bf5480ab90d1d8e317e02b6ff0d5043bb2f74905e90f59'}
  assert.deepEqual((await probe(prior)).save(),{release:3,digest:latest})
  assert.equal((await probe({...prior,digest:'0'.repeat(64)})).save,undefined)
})
test('stable canonical rows and pinned digest',async()=>{
  assert.equal(await digestOf(build(1,legacy().reverse())),digest)
  for(const n of [-1,0,.5,NaN,2**53])assert.throws(()=>build(n,legacy()))
  assert.equal(build(Number.MAX_SAFE_INTEGER,legacy()).release,Number.MAX_SAFE_INTEGER)
})
test('all plaza identifiers preserve the same exact row and frozen definition',async()=>{
  const {service:s,save,controller}=await probe()
  assert.deepEqual(save(),{release:3,digest:latest})
  for(const p of placements){
    const r=s.forLegacy('parked',p.alias)
    assert.equal(s.model(r.id,1),r)
    for(const key of [p.record,p.source,identity(p.source)])assert.equal(s.forLegacy('parked',key),r)
    assert.equal(s.model(r.id,2),null)
    assert.equal(s.binding(r).definition.model,p.model)
    assert.throws(()=>{s.binding(r).definition.places.pop()})
    assert.throws(()=>{r.targets.drive=0})
    assert.equal(s.priceRow(r,'Waterloo','new'),'missing')
    assert.equal(s.priceRow(r,'Cambridge','used'),'missing')
    assert.equal(s.priceRow(r,'Waterloo','used').cents,p.body?2200000:749900)
  }
  assert.equal(s.forLegacy('visitor',placements[0].alias),null)
  assert.equal(s.rows({release:2,year:2012,equipment:'front-left',fuel:'petrol'}).length,2)
  assert.equal(s.rows({release:1}).length,6)
  assert.throws(()=>s.rows({bogus:true}))
  controller.abort()
  assert.throws(()=>s.release(),{name:'AbortError'})
})
test('validation and isolated economy',async()=>assert.equal((await replay(2)).price.cents,3800000))
test('reload, protected data, late setup and degraded reads',async()=>assert.equal((await replay(3)).stale,0))
test('production entry passes static feature discovery and boots',async()=>{
  const {catalogSource}=await import('../../../tools/things/feature-modules/catalog.mjs')
  assert.match(catalogSource(),/vehicle-catalogue\/thing\.ts/)
  const {default:item}=await import('./thing.ts')
  const store={snapshot:()=>({status:'empty'}),watch:()=>()=>{}}
  const {service}=await item.setup({signal:new AbortController().signal,onCleanup(){},
    get:id=>id==='save-state'?store:prices(()=>{},[])})
  assert.equal(service.release().status,'ready')
  assert.equal(service.rows({release:2}).length,1324)
})

test('registration cells, fourth grade, handling, paint and missing van replay in either order',async()=>{
  for(const n of [4,5])assert.equal(JSON.stringify(await replay(n)),JSON.stringify(await replay(n,true)))
})
test('year bands, ordinary versus convertible and exact endpoints',async()=>{
  const {service:s}=await probe()
  for(const u of [0,Number.MIN_VALUE,.5,1]){
    const options={segment:'P',pool:'new',municipality:'Waterloo'}
    const car=s.draw('car',u,options),open=s.draw('convertible',u,options)
    assert.equal(s.model(car.id,1).body,'coupe')
    assert.equal(s.model(open.id,1).body,'convertible')
    assert.equal(open.year,2026)
    assert.equal(s.draw('passenger',u,{...options,body:'convertible'}).id,open.id)
    assert.equal(s.draw('light',u,{pool:'new',year:2018}).status,'empty')
    assert.equal(s.draw('light',u,{release:1}).status,'empty')
  }
  const filter={segment:'bare',make:'neraku',body:'sedan',grade:'Rise',fuel:'petrol'}
  const early=s.draw('car',0,{...filter,year:2017}),late=s.draw('car',0,{...filter,year:2025})
  assert.equal(early.id,late.id)
  assert.equal(early.year,2017)
  assert.equal(late.year,2025)
  assert.notEqual(early.band,late.band)
  assert.equal(s.draw('van',1,{installed:true}).status,'empty')
  assert.throws(()=>s.paint(early,NaN))
  assert.throws(()=>s.draw('car',.5,{unsupported:true}))
})
test('unbuilt vehicles carry only planning comparisons and rated stores',async()=>{
  const {service:s}=await probe()
  const all=s.rows({installed:false,release:2})
  assert.equal(new Set(all.map(r=>r.make+'/'+r.token)).size,124)
  for(const r of all){
    assert.equal(s.binding(r),null)
    assert.equal(r.retail,r.last===2026&&r.fuel!=='unknown')
    assert.equal(s.priceRow(r,'Waterloo','new')==='missing',!r.retail)
    if(r.fuel==='unknown')assert.equal(r.stores[0].dispense,false)
    if(r.fuel==='plug-in')assert.equal(r.stores[1].capacity,18000)
    if(r.fuel==='hybrid')assert.equal(r.stores[1].capacity,1500)
    if(r.fuel==='electric'){
      assert.equal(r.capacity,75000)
      assert.equal(r.stores.length,1)
      assert.equal((r.motorProfile??r.targets).curve,'motor')
    }
    if(r.donor||r.segment==='D')assert.equal(r.share.numerator,'0')
    if(r.segment==='X'&&r.last===2018)assert.equal(r.usedCents,749900)
    if(r.segment==='R')assert.equal(r.restoredUsedCents,3800000)
  }
  assert.equal(s.rows({family:'old-beaters-1995-2007'})[0].usedCents,249900)
  assert.deepEqual(s.rows({segment:'F',body:'regular-long'})[0].bounds,[2.03,1.96,5.8])
  assert.equal(s.rows({body:'microcar'})[0].seats,2)
})

// Independent book expansion. Each column lists eligible makes, fuel codes,
// body variants and generation starts before fuel and modern-X exclusions.
test('the light manifest contains exactly the scheduled production tuples',async()=>{
  const {service:s}=await probe()
  const expected=new Set()
  const schedule=`
bare 1-6,8,10 ghp sedan,hatch 2005,2016
M 1-9 ghpo sedan 2007,2019
H 1-6,8,10 g five-door 1995,2008,2019
H1 10 g microcar 2008,2019
C 11-15 gdhp sedan 2008,2019
W 1-3,7,10,13 gd wagon 1995,2008,2019
P 1,3-5,7-10,12 g coupe,convertible 2008,2019
N 7-9 g sedan 1995
R 7-10,13 g coupe 1950,1960,1970,1980
Z 9,12,16 g coupe 2008,2019
E 1-3,5,6,8,10,17,18 b sedan,crossover 2019
X 1-10 gdhp crossover 2008
X 1-5,7 gdhp crossover 2019
S 1-6,8 gh crossover 2008,2019
U 1-3,5-9,13 ghp suv 2008,2019
G 2,7-9 gd suv 2008,2019
L 11-15 gdhp suv 2008,2019
F 7-9 gdhbo regular-short,regular-long,extended-short,extended-long,crew-short,crew-long 2008,2019
J 1-3,7-9 ghb crew 2008,2019
D 7-9,20 gd crew 2008,2019
V 1,2,6-9 ghp minivan 2008,2019
A 7-9,19 gdbo high-roof,low-roof 2008,2019`
  for(const line of schedule.trim().split('\n')){
    const [token,makes,codes,bodies,starts]=line.split(' ')
    const grades=['X','bare','F'].includes(token)?['Plain','Rise','Crest']:['CLZ'.includes(token)?'Crest':'Rise']
    for(const range of makes.split(',')){
      const [a,b=a]=range.split('-').map(Number)
      for(let no=a;no<=b;no++)for(const code of codes)for(const body of bodies.split(','))
      for(const start of starts.split(',').map(Number))for(const grade of grades){
        const end=token==='R'?start+9:start===2005?2015:start===2016||start===2019?2026:start===1995&&token!=='N'?2007:2018
        const first=Math.max(start,({h:2008,b:2019,p:2019,o:2019})[code]??0)
        const fuel=({g:'petrol',d:'diesel',b:'electric',p:'plug-in',h:'hybrid',o:'unknown'})[code]
        if(first<=end)expected.add([no,token,first,end,body,grade,fuel].join('/'))
      }
    }
  }
  const rows=s.rows({installed:false,release:2}).filter(r=>!r.donor)
  assert.equal(rows.length,expected.size)
  for(const r of rows)assert.ok(expected.delete([r.no,r.token||'bare',r.first,r.last,r.body,r.grade,r.fuel].join('/')),r.id)
  assert.equal(expected.size,0)
})
test('global audit and evidence replay are order independent',async()=>{
  for(const n of [6,7])assert.deepEqual(await replay(n),await replay(n,true))
})
test('specialist pools, passive equipment and unknown sources',async()=>{
  const {service:s}=await probe()
  const {add,fraction}=await import('./exact.ts')
  for(const category of new Set(s.rows().map(r=>r.pool).filter(Boolean))){
    const rows=s.rows({class:category})
    assert.deepEqual(rows.reduce((m,r)=>add(m,r.fleetShare),fraction(0)),fraction(1))
    assert.ok(rows.every(r=>r.share.numerator==='0'))
    for(const u of [0,.5,1])assert.equal(s.draw(category,u).status,'ok')
  }
  assert.equal(s.draw('truck',1,{requiredBody:true}).status,'unavailable')
  assert.equal(s.draw('truck',0,{pool:'new'}).status,'empty')
  assert.equal(s.draw('motorcycle',1,{pool:'new'}).status,'ok')
  assert.equal(s.forLegacy('host','exchange').capacity,46900)
  assert.equal(s.forLegacy('host','wash'),s.forLegacy('parked','parked:6258'))
  assert.equal(s.forLegacy('host','motorcycle').capacity,11200)
  assert.equal(s.rows({body:'stand'})[0].seats,0)
  assert.equal(s.rows({body:'stand'})[0].installed,false)
  assert.equal(s.forLegacy('terminal','1260').no,23)
  assert.equal(s.forLegacy('terminal','1078'),s.forLegacy('host','duty-30'))
  assert.equal(s.binding(s.forLegacy('host','ion')).layout.places.length,16)
  assert.equal(s.binding(s.forLegacy('host','coach')).layout.places.length,81)
  assert.deepEqual(s.rows({family:'grt-bus-fleet',fuel:'electric'})[0].fleetShare,fraction(11,259))
  assert.equal(s.rows({body:'manual'})[0].fuel,'human')
  assert.ok(s.rows({segment:'TR'}).every(r=>!r.stores.length&&r.motion.top===null))
  assert.equal(s.visitor({...s.forLegacy('visitor','0').evidence,km:0}),null)
  assert.equal(s.project('absent',s.rows()[0]),null)
  const {roster}=await import('./global.ts')
  assert.deepEqual(roster([]),{})
  assert.throws(()=>roster([{unit:'a',id:'x'},{unit:'a',id:'y'}]))
})
test('remaining book pairs supplement the independent 124 light lines exactly',async()=>{
  const {service:s}=await probe()
  const lines=rows=>new Set(rows.map(r=>r.make+'/'+r.token))
  const {makers}=await import('./book.ts')
  const expected=lines(s.rows({release:2,installed:false}))
  for(const [token,numbers] of Object.entries({
    ...Object.fromEntries(Array.from({length:10},(_,i)=>['B'+(i||''),[25]])),
    K:[4,24],Q:[24],Y:[7,19,20,21],T:[20,21],TR:[21],CB:[22,23],SB:[22],LR:[23],EQ:[20,21,25],MR:[21]
  }))for(const no of numbers)expected.add(makers[no][0].toLowerCase()+'/'+token)
  assert.equal(expected.size,152)
  assert.deepEqual(lines(s.rows()),expected)
  assert.equal(new Set(s.rows().map(r=>r.model)).size,152)
  for(const row of s.rows({installed:true}))assert.ok(s.binding(row))
  assert.equal(s.forLegacy('cycles','0').token,'B9')
  assert.equal(s.forLegacy('cycles','1').token,'K')
  assert.equal(s.forLegacy('host','rack').token,'B')
  assert.deepEqual(s.audit().report.traffic,[3,3,2,1])
})
