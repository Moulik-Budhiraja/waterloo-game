import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {snapshot,fixture,inventory,survey,readBuildings,polygon,square,directory,add} from './survey.mjs'
import {register,reconcile,testSource,overlap} from './reconcile.mjs'
import {key} from '../../../src/things/world-streaming/index.ts'

function campus(root){
  const data=snapshot(),files=inventory(data)
  const {revision}=survey('build',root,files)
  const db=readBuildings(root)
  assert.equal(db.rows().length,2392)
  const seen=new Set()
  for(const b of data.blocks){
    const row=db.byAlias('campus',b.id,'')
    assert.equal(row.attributes.legacy,b.id)
    assert.deepEqual(row.geometry.coordinates,polygon(b.p,...b.holes??[]).coordinates.map(r=>r.map(p=>p.map(x=>Math.round(x*100)/100))))
    seen.add(row.id)
  }
  assert.equal(seen.size,2391)
  assert.equal(db.rows().filter(r=>r.attributes.parts?.length).length,58)
  const lib=db.byAlias('campus',43250626)
  assert.equal(lib.aliases.length,3)
  assert.equal(lib.attributes.type,'library')
  assert.equal(db.byAlias('osm','way/43250626'),lib)
  assert.equal(db.byAlias('waterloo',34807),lib)
  assert.equal(lib.attributes.storeys,10)
  assert.equal(lib.attributes.basis.storeys.alternatives[0].value,'2')
  assert.notDeepEqual(lib.geometry.coordinates,lib.evidence.find(e=>e.source==='waterloo').fields.geometry.coordinates.map(r=>r.map(p=>p.map(x=>x/100))))
  assert.deepEqual(files.family.sources.waterloo.rawBounds,[-54.72,-5.37,11.90,61.26])
  assert.deepEqual(files.family.sources.kitchener.rawBounds,[4671.84,-846.66,4723.93,-823.07])
  const apt=db.byAlias('kitchener',2166381)
  assert.equal(apt.attributes.type,'apartment')
  assert.equal(key(...apt.anchor),'18_-4')
  assert.deepEqual(db.query([4608,-1024,4864,-768]),[apt])
  data.blocks.reverse()
  data.pages.osm.elements.reverse()
  const reverse=join(root,'reverse')
  assert.equal(survey('build',reverse,inventory(data)).revision,revision)
  const other=readBuildings(reverse)
  assert.equal(other.byAlias('osm','way/43250626').id,lib.id)
  assert.equal(other.byAlias('waterloo',34807).id,lib.id)
  assert.equal(survey('check',root,files).revision,revision)
  return {blocks:seen.size,links:lib.aliases,storeys:lib.attributes.storeys,apartment:apt.id}
}

function shapes(root){
  const pair=x=>[0,x].map((offset,i)=>({key:i?'second':'first',owner:'common',generation:1,geometry:square(offset,0)}))
  const auto=reconcile(pair(2))
  assert.equal(auto.length,1)
  assert.deepEqual(auto[0].scores,[.8,.8])
  const review=reconcile(pair(2.01))
  assert(review.every(r=>r.review))
  assert.deepEqual(review[0].scores,[.799,.799])
  const correction={first:{with:'second',date:'2026-12-18',reason:'Survey control confirms 2.01 m east displacement'}}
  const manual=reconcile(pair(2.01),correction)
  assert.equal(manual.length,1)
  assert.deepEqual(manual,reconcile(pair(2.01).reverse(),correction))
  assert.deepEqual(auto,reconcile(pair(2).reverse()))
  const hole=polygon([[-10,-10],[10,-10],[10,10],[-10,10]],[[1,1],[1,4],[4,4],[4,1]])
  assert.deepEqual(overlap(hole,square(2,2,1)),[0,0])
  const rows=[{id:'court',geometry:hole},{id:'row',geometry:square(30,30,20,10),
    reason:'Two separately surveyed structures share only the party wall',date:'2026-12-18',
    parts:['east','west'].map((part,i)=>({id:'house-'+part,part,geometry:square(40-i*10,30),attributes:{group:'row'}}))}]
  function build(path,list){
    const f=fixture()
    register(f,'survey',list,testSource)
    for(const [i,r] of pair(2.01).entries()){
      add(f,r.key,testSource,[{id:r.key,geometry:r.geometry,anchor:r.geometry.coordinates[0][0]}],
        {objects:{[r.key]:{id:manual[0].id,attributes:{decision:manual[0].decision}}}})
    }
    f.family.decisions.first={merged:correction.first.reason,fields:{geometry:{source:'first',reason:correction.first.reason}}}
    return survey('build',path,f).revision
  }
  assert.equal(build(root,rows),build(join(root,'reverse'),rows.reverse()))
  const db=readBuildings(root)
  assert.equal(db.byAlias('first','first'),db.byAlias('second','second'))
  assert.equal(db.query([30,30,50,40]).length,2)
  assert(!db.get('row'))
  assert.throws(()=>db.byAlias('survey','row'),/ambiguous/)
  for(const p of ['east','west'])assert.equal(db.byAlias('survey','row',p),db.get('house-'+p))
  const court=db.get('court')
  const cells=new Set(court.geometry.coordinates[0].map(p=>key(...p)))
  assert.equal(cells.size,4)
  // Keep the matching surveys outside the courtyard query in an independent revision.
  const only=fixture(),path=join(root,'court')
  register(only,'survey',rows.filter(r=>r.id==='court'),testSource)
  survey('build',path,only)
  const area=readBuildings(path)
  for(const x of [-5,5])for(const z of [-5,5])assert.equal(area.query([x,z,x+1,z+1]).length,1)
  assert.deepEqual(area.query([-10,-10,10,10]),[area.get('court')])
  assert.deepEqual(area.query([2,2,3,3]),[])
  return {automatic:auto[0].scores,review:review[0].scores,parts:2,cells:cells.size}
}

function lifecycle(root){
  const rows=[{id:'proposal',status:'APPROVED SITE PLAN',geometry:square(80,80)},
    {id:'permit',status:'PERMIT ISSUED',geometry:square(100,100)}]
  function inputs(){
    const f=inventory(snapshot(),true)
    register(f,'works',rows,testSource)
    return f
  }
  assert.equal(survey('build',root,inputs()).counts.total,2)
  assert.equal(readBuildings(root,true).audit.pending.length,2)
  rows[1].completion={date:'2026-12-14',reason:'Completion inspection'}
  assert.equal(survey('build',root,inputs()).counts.total,3)
  rows[1].retired={date:'2026-12-16',reason:'Demolition survey'}
  rows.push({id:'replacement',geometry:square(100,100),replaces:'permit',completion:{date:'2026-12-19',reason:'Replacement inspection'}})
  const published=survey('build',root,inputs())
  assert.deepEqual(published.counts.status,{active:3,retired:1})
  const before=readBuildings(root,true)
  assert.equal(before.get('replacement').replaces,before.get('permit').id)
  assert.equal(before.get('permit').status,'retired')
  const lock=join(directory(root),'.writer')
  for(const [fault,pattern] of [
    [f=>f.waterloo[0].features.pop(),/count/],
    [f=>add(f,'relation',testSource,{elements:[{type:'relation',id:1,tags:{type:'multipolygon'},members:[{role:'outer',type:'way',ref:7}]}]},
      {count:1,adapter:'osm',select:['relation/1']}),/missing way/],
    [f=>f.family.inputs.find(i=>i.source==='works').objects.replacement.id='permit',/duplicate id/],
    [f=>delete f.family.sources.waterloo.date,/date/],
    [f=>f.family.sources.works.locator='interrupted revision',/interrupt/]
  ]){
    const f=inputs()
    fault(f)
    assert.throws(()=>survey('build',root,f,()=>{throw Error('interrupt')}),pattern)
    const restored=readBuildings(root,true)
    assert.equal(restored.revision,published.revision)
    assert.deepEqual(restored.rows(),before.rows())
    assert(!fs.existsSync(lock))
  }
  assert.equal(survey('build',root,inputs()).revision,published.revision)
  assert.equal(survey('check',root,inputs()).revision,published.revision)
  return {active:3,retired:1,failures:5}
}
export const cases=[campus,shapes,lifecycle]
