import test from 'node:test'
import assert from 'node:assert/strict'
import {candidate,estimate} from './candidates.mjs'
import {choose,era} from './classify.mjs'
import {comparables} from './comparables.mjs'

const geometry={type:'Polygon',coordinates:[[[0,0],[10,0],[10,10],[0,10],[0,0]]]}
const observation=(id,attributes)=>candidate({id,city:'Kitchener',geometry,attributes},'2026-12-29')
test('indexed donor search agrees with exact ranking across signed cells and ties',()=>{
 const target={id:'target',city:'Waterloo',anchor:[-500,0],area:100,aspect:1,type:'row',era:era(1971),aliases:['alias']}
 for(const distance of [500,500.01]){
  const rows=Array.from({length:18},(_,i)=>({...target,id:'d'+i,anchor:[-500-distance,i],year:1971,roof:i%2?'flat':'gable',storeys:i+1}))
  rows.push({...rows[0],id:'alias',anchor:target.anchor},{...rows[0],id:'guess',basis:{storeys:{confidence:'inferred'},roof:{confidence:'inferred'}}})
  for(const field of ['storeys','roof']){
   const expected=choose(target,field,rows)
   const pool=comparables(rows.toReversed())(target)[field]()
   assert.deepEqual(choose(target,field,pool),expected)
  }
 }
})
test('ambiguous register code stays constrained, estimates carry evidence and a scoped zero is respected',()=>{
 const r=observation('home',{SUBCATEGORY:'SINGLE/SEMI/DUPLEX',YEAR_BUILT:2222,UNITS:0})
 const shed=observation('shed',{SUBCATEGORY:'SHED',CATEGORY:'RESIDENTIAL'})
 const donors=comparables([shed])
 const a=estimate(r,donors)
 assert.equal(a.type,'detached')
 assert.equal(a.basis.type.source,'Statistics Canada 2021')
 assert.equal(a.basis.era.alternatives[0].year,2222)
 assert.equal(a.unitCount,1)
 assert.equal(estimate(shed,donors).unitCount,0)
 assert.equal(a.basis.roof.confidence,'inferred')
 assert.equal(a.basis.cladding.donors.length,1)
})
test('apartment controls retain municipal fields, mixed-use without allocation stays unresolved',()=>{
 const r=observation('apt',{SUBCATEGORY:'APARTMENT',YEAR_BUILT:2021,STORIES:10,UNITS:127})
 const a=estimate(r,comparables([]))
 assert.deepEqual([a.type,a.era,a.storeys,a.unitCount],['apartment','2016-2021',10,127])
 assert.equal(a.basis.unitCount.attribute,'UNITS')
 assert(estimate(observation('mixed',{SUBCATEGORY:'COMMERCIAL RESIDENTIAL'}),comparables([])).review)
 assert.equal(candidate({pending:true,geometry}),undefined)
})

test('estimated assessment dates remain alternatives and never enter the donor pool',()=>{
 const raw=observation('estimated',{SUBCATEGORY:'SINGLE/SEMI/DUPLEX',YEAR_BUILT:2009,YEAR_BUILT_DESC:'ESTIMATED SAP'})
 assert.equal(raw.year,undefined)
 const result=estimate(raw,comparables([]))
 assert.equal(result.era,'1961-1980')
 assert.equal(result.basis.era.confidence,'inferred')
 assert.equal(result.basis.era.alternatives[0].year,2009)
})
test('a civic review group cannot lend fields to itself locally or remotely',()=>{
 const r={id:'a',city:'Kitchener',type:'row',anchor:[0,0],area:80,aspect:1,reviewGroup:'pending'}
 for(const x of [0,501]){
  const pool=Array.from({length:12},(_,i)=>({...r,id:'d'+i,anchor:[x,0],area:80+i,storeys:2}))
  pool.push({...r,id:'safe',reviewGroup:'elsewhere',area:200,anchor:[x,0],storeys:3})
  assert.deepEqual(choose(r,'storeys',comparables(pool)(r).storeys()).donors,['safe'])
 }
})

test('nonresidential citywide fallback uses the lower median year, housing stays local',()=>{
 const rows=Array.from({length:20},(_,i)=>({...observation('d'+i,{SUBCATEGORY:'SHED',YEAR_BUILT:i<8?1940:2011}),
   area:100+i,anchor:[1000+i,1000]}))
 const city=comparables(rows)
 const target=observation('target',{SUBCATEGORY:'SHED'})
 const result=estimate(target,city)
 assert.equal(result.era,'2011-2015')
 assert.equal(result.basis.era.tier,'city-all')
 assert.equal(estimate(observation('home',{SUBCATEGORY:'SINGLE/SEMI/DUPLEX'}),city).era,'1961-1980')
})

test('independently documented style outranks more similar areas in the city',()=>{
 const target={...observation('target',{SUBCATEGORY:'SHED'}),style:'traditional',era:era(1950)}
 const rows=Array.from({length:12},(_,i)=>({...target,id:'d'+i,style:'other',anchor:[800,0],roof:'flat',year:1950}))
 rows.push({...target,id:'match',anchor:[900,0],area:200,roof:'gable',year:2000})
 assert.deepEqual(choose(target,'roof',comparables(rows)(target).roof()).donors,['match'])
})
