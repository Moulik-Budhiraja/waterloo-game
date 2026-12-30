import test from 'node:test'
import assert from 'node:assert/strict'
import {createMaterials,sourceTitle,useTitle} from '../src/things/crafting-materials/index.ts'
import {start} from '../src/things/crafting-materials/thing.ts'
import thing from '../src/things/crafting-materials/thing.ts'
import {definitions} from '../src/things/crafting-materials/rows.ts'
import {match,total} from '../src/things/crafting-materials/allocate.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {suspect} from '../src/things/crafting-system/catalogue.ts'
import {createInventory,itemId} from '../src/things/inventory-and-ownership/index.ts'
import {four,one,three,two,unit} from '../tools/things/crafting-materials/cases.mjs'

const live=()=>start({signal:new AbortController().signal})
const {service}=live()
const quiet=fn=>{const {warn,error}=console;console.warn=console.error=()=>{};try{return fn()}finally{Object.assign(console,{warn,error})}}
test('check 1: every definition, link and total',()=>{one(service)})
test('check 2: substitution, pins and shortages',()=>{two(service)})
test('check 3: scarce pieces, ties and rejected input',()=>{three(service)})
test('check 4: filament, cells, food and concealed routes',()=>{four(service)})

test('bounds are closed and thickness never becomes length',()=>{
  const rows=definitions(),ply=rows.find(d=>d.id==='plywood/white-oak/2')
  const at=(size,require,extra={})=>{
    const d={...ply,def:{...ply.def,size}}
    return match([d],1,()=>d,[{id:'s',require,...extra}],[unit('u',d.id)]).status
  }
  assert.deepEqual([499,500,501].map(n=>at([n,200,3],{length_mm:{min:500}})),['incomplete','complete','complete'])
  assert.deepEqual([2,3,4].map(n=>at([500,200,n],{thickness_mm:{max:3}})),['complete','complete','incomplete'])
  assert.equal(at([200,500,3],{length_mm:{min:500}}),'incomplete')
  assert.equal(at([200,500,3],{length_mm:{min:500}},{turn:true}),'complete')
  assert.equal(at([200,200,500],{length_mm:{min:500}},{turn:true}),'incomplete')
  // A board is not a sheet, so its grain never turns.
  assert.equal(service.match([{id:'s',turn:true,require:{form:'lumber',width_mm:{min:500}}}],[unit('u','lumber/white-oak/4')]).status,'incomplete')
})
test('ranges, sets and missing properties',()=>{
  const fits=(kind,require)=>service.match([{id:'s',require}],[unit('u',kind)]).status==='complete'
  assert(fits('filament/petg/1',{flexibility:{min:'medium'}})&&!fits('filament/pla/1',{flexibility:{min:'medium'}}))
  assert(fits('board/timer/1',{analog_inputs:0})&&!fits('surplus/load-cell/1',{analog_inputs:0})&&!fits('glass/thin/1',{magnetic:false}))
  assert(!fits('plywood/white-oak/4',{species:'white-oak'})&&fits('plywood/white-oak/4',{face_species:'white-oak'}))
  assert(!fits('wire/copper/1',{length_mm:{min:1000}})&&fits('wire/copper/1',{usable_length_mm:{min:1000,unit:'mm'}}))
  const cover=[{sheet:true,clarity:'clear',polymer:['acrylic','polycarbonate']},{form:'glass'}]
  assert(fits('plastic/acrylic/1',cover)&&fits('glass/thick/2',cover)&&!fits('plastic/hdpe/1',cover))
  assert.equal(service.match([{id:'s',require:cover}],[unit('u','plastic/hdpe/1')]).rejected[0].failures.length,2)
})
test('every condition needs a stated fact',()=>{
  const slot=[{id:'s',require:{form:'lumber'}}],why=(condition,slots=slot,kind='lumber/white-oak/1')=>service.match(slots,[unit('u',kind,condition)]).rejected[0]?.reason
  assert.deepEqual([{},{state:'broken'},{state:'spent'},{state:'retired'},{available:false},{reserved:true},{permitted:false},{permitted:undefined},{contaminated:true}].map(c=>why(c)),
    [undefined,'broken','spent','retired','unavailable','reserved','permission','facts','contaminated'])
  assert.equal(why({contaminated:true},[{...slot[0],contaminated:true}]),undefined)
  const food=[{id:'s',contaminated:true,require:{form:'food'}}]
  assert.deepEqual([{contaminated:true},{spoiled:undefined}].map(c=>why(c,food,'food/rice/1')),['contaminated','facts'])
  assert.equal(why({charge:undefined},[{id:'s',require:{form:'battery'}}],'battery/aa-alkaline/1'),'facts')
  assert.equal(why({},slot,'hardwood-blank'),'unresolved')
  const kept=service.match([{id:'s',require:{form:'battery'}}],[unit('u','battery/aa-alkaline/1',{charge:40,grade:'fine'})]).chosen[0].condition
  assert.deepEqual([kept.charge,kept.grade],[40,'fine'])
})
test('totals stop at the largest exact integer',()=>{
  const max=Number.MAX_SAFE_INTEGER
  assert.equal(total([max-1,1]),max)
  assert.throws(()=>total([max,1]),/total/);assert.throws(()=>total([1.5]))
  // Through the matcher too, with stock that has absurd prices.
  const d=definitions()[0],rich=[{...d,id:'x',cents:max-1},{...d,id:'y',cents:1},{...d,id:'z',cents:2}],find=id=>rich.find(r=>r.id===id)
  const run=(...kinds)=>match(rich,1,find,[{id:'s',count:2,require:{form:'lumber'}}],kinds.map(k=>unit(k,k)))
  assert.equal(run('x','y').cents,max);assert.equal(run('x','z').status,'invalid')
})
test('the allocator agrees with trying every assignment',()=>{
  let seed=7
  const next=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n)}
  const kinds=['lumber/eastern-white-pine/1','lumber/eastern-white-pine/2','lumber/sugar-maple/2','lumber/white-oak/3','plywood/white-spruce/2','plywood/white-oak/1','metal/mild-steel/2']
  const needs=[{wood:true},{solid:true},{sheet:true},{length_mm:{min:500}},{mass_g:{max:200}}]
  const worth=(ids,units)=>{
    const ds=ids.filter(Boolean).map(id=>service.get(units.find(u=>u.id===id).kind).definition),n=t=>ds.filter(d=>d.rarity===t).length,sum=f=>ds.reduce((a,d)=>a+f(d),0)
    return [-ds.length,n('rare'),n('uncommon'),sum(d=>d.cents),sum(d=>d.def.mass),...ids.map(id=>id??'~')]
  }
  const less=(a,b)=>{const i=a.findIndex((x,i)=>x!==b[i]);return i>=0&&a[i]<b[i]}
  for(let round=0;round<400;round++){
    const units=Array.from({length:next(6)+1},(_,i)=>unit('u'+i,kinds[next(kinds.length)]))
    const slots=Array.from({length:next(3)+1},(_,i)=>({id:'s'+i,count:next(2)+1,require:needs[next(needs.length)]}))
    const spots=slots.flatMap(s=>Array(s.count).fill(s)),fits=(s,u)=>service.match([{...s,count:1}],[u]).status==='complete'
    const table=spots.map(s=>units.filter(u=>fits(s,u)).map(u=>u.id))
    let best
    const search=(i,ids)=>{
      if(i===spots.length){const w=worth(ids,units);if(!best||less(w,best))best=w;return}
      for(const id of [...table[i].filter(id=>!ids.includes(id)),undefined])search(i+1,[...ids,id])
    }
    search(0,[])
    const r=service.match(slots,units.toReversed()),got=slots.flatMap(s=>{const ids=r.chosen.filter(c=>c.slot===s.id).map(c=>c.id);return [...ids,...Array(s.count-ids.length).fill(undefined)]})
    assert.deepEqual(worth(got,units),best,JSON.stringify({units,slots}))
  }
})
test('a crowded bench still answers quickly',()=>{
  const kinds=service.list().map(d=>d.id),units=Array.from({length:204},(_,i)=>unit('u'+String(i).padStart(4,'0'),kinds[i]))
  const slots=Array.from({length:32},(_,i)=>({id:'s'+i,count:i%3+1,require:[{wood:true},{sheet:true},{mass_g:{min:100}},{form:'food'}][i%4]}))
  const from=performance.now(),r=service.match(slots,units),ms=performance.now()-from
  assert.equal(r.status,'complete');console.log('204 kinds in 32 slots',Math.round(ms),'ms');assert(ms<2000)
})

test('check 5: a bad catalogue publishes nothing and a repair works',()=>quiet(()=>{
  const rows=definitions(),[a,...rest]=rows
  for(const [name,bad] of Object.entries({duplicate:[...rows,a],measure:[{...a,def:{...a.def,mass:0}},...rest],source:[{...a,sources:[]},...rest],
    'use ':[{...a,uses:['guns']},...rest],property:[{...a,properties:{...a.properties,colour:'red'}},...rest],tier:[{...a,rarity:'epic'},...rest],revision:[{...a,revision:2},...rest]})){
    const m=start({signal:new AbortController().signal},()=>({revision:1,rows:bad})),s=m.service.status()
    assert.deepEqual([s.status,s.count,m.service.list().length,m.service.from('lumber-yard').length],['unavailable',0,0,0]);assert.match(s.diagnostic,new RegExp('^'+name))
    assert.equal(m.service.get(a.id).reason,'unavailable');assert.equal(m.service.match([{id:'s',require:{wood:true}}],[]).status,'unavailable')
    assert(m.publish({revision:1,rows}));one(m.service)
  }
}))
test('check 5: editions, failed refreshes and conflicts',()=>quiet(()=>{
  const m=live(),rows=definitions(),dear=rows.map(d=>({...d,revision:2,cents:d.cents+1}))
  assert(m.publish({revision:1,rows:rows.toReversed()}));assert.equal(m.service.list().length,204)
  assert(!m.publish({revision:1,rows:rows.slice(1)}));assert.match(m.service.status().diagnostic,/conflict/)
  assert(!m.publish({revision:2,rows}));one(m.service)
  assert(m.publish({revision:2,rows:dear}))
  const id='lumber/white-oak/1'
  assert.deepEqual([1,2,3].map(r=>m.service.get(id,r).definition?.cents),[200,201,undefined])
  const r=m.service.match([{id:'s',count:2,require:{form:'lumber'}}],[unit('old',id),{...unit('new',id),catalogue:2},{...unit('later',id),catalogue:3}])
  assert.deepEqual([r.catalogue,r.cents,r.rejected.find(x=>x.id==='later').reason],[2,401,'unresolved'])
  assert(!m.publish({revision:0,rows}))
}))
test('check 5: a load that outlives its visit changes nothing',async()=>{
  const waiting=[],services=[],faults=[],crafting={id:'crafting-system',setup:()=>({service:{}})}
  let load=()=>new Promise(done=>waiting.push(()=>done({revision:1,rows:definitions()})))
  const host=createHost([crafting,{...thing,setup(ctx){const m=start(ctx,load);services.push(m.service);return {service:m.service}}}],{},{getItem:()=>null,setItem(){},removeItem(){}},e=>{if(e.error)faults.push(e)})
  await host.start();assert.equal(services[0].status().status,'unavailable')
  host.stop();assert.throws(()=>services[0].list(),{name:'AbortError'})
  load=()=>({revision:1,rows:definitions().slice(0,3)})
  await host.start();assert.equal(services[1].list().length,3)
  waiting[0]();await new Promise(r=>setTimeout(r))
  assert.equal(services[1].list().length,3);assert.throws(()=>services[0].list(),{name:'AbortError'});assert.deepEqual(faults,[])
  host.stop()
  const failed=quiet(()=>start({signal:new AbortController().signal},()=>Promise.reject(Error('offline'))))
  await quiet(()=>new Promise(r=>setTimeout(r)))
  assert.deepEqual([failed.service.status().status,failed.service.status().diagnostic],['unavailable','offline'])
})

test('both languages name every kind, source and use',()=>{
  const names={'en-CA':new Set(),'fr-CA':new Set()}
  for(const d of service.list())for(const locale of ['en-CA','fr-CA']){
    const r=resolve(d.title,locale)
    assert(!r.fallback,d.id);names[locale].add(r.text)
    const digits=r.text.replace(/[^\d×]/g,''),{size,mass}=d.def,p=d.properties
    const wanted=[p.usable_length_mm,p.usable_mass_g,['lumber','plywood','metal','plastic','fabric','glass'].includes(d.family)?size[0]:undefined].filter(Boolean)
    assert((wanted.length?wanted:[mass]).every(n=>digits.includes(String(n))),d.id+' '+r.text)
    if(p.voltage_mv)assert(r.text.replace(',','.').includes(p.voltage_mv/1000+' V')||r.text.includes(String(p.voltage_mv/1000).replace('.',',')+' V'),r.text)
  }
  assert.deepEqual([names['en-CA'].size,names['fr-CA'].size],[204,204])
  assert.equal(service.get('lumber/eastern-white-pine/2').definition.name,'eastern white pine board, 500 × 100 × 20 mm')
  for(const d of service.list())for(const [list,title] of [[d.sources,sourceTitle],[d.uses,useTitle]])for(const id of list)for(const locale of ['en-CA','fr-CA'])assert(!resolve(title(id),locale).fallback,id)
})
test('the inventory and crafting owners can hold what is listed',()=>{
  const none=[],loose=[]
  for(const d of service.list()){
    assert(!suspect({id:d.id,name:d.name,properties:d.properties,def:d.def}),d.id)
    const inventory=createInventory()
    const issue=place=>{const q={producer:'t',serial:1,actor:'player',minute:0,expected:{},changes:[{id:itemId('t',d.id,1),kind:'issue',owner:'player',place,def:d.def}]};return inventory.preview(q).status}
    if(issue({anchor:'shop',offsite:true})!=='valid')none.push(d.id)
    if(issue({actor:'player',slot:'right'})!=='valid')loose.push(d.id)
  }
  assert.deepEqual(none,[])
  // Flat cloth of three or more lengths is longer than a hand may carry. It waits for folding or a bench.
  assert.deepEqual(loose,service.list().filter(d=>d.family==='fabric'&&d.scale>2).map(d=>d.id))
  assert(service.list().every((d,i,l)=>!i||l[i-1].id<d.id))
})
