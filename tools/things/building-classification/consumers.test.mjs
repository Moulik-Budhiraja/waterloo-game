import test from 'node:test'
import assert from 'node:assert/strict'
import {surveyReads} from './live.mjs'
import {readBuildings} from './survey.mjs'
import {frequency,joins,locality} from './consumers.mjs'

// One file and one read, so that only one process at a time holds both cities.
const db=readBuildings('.')
test('published placements and staged survey',async()=>{await surveyReads(undefined,db)})
test('every source outline is accounted for and eight consumers read one revision',async()=>{
 const result=await joins(undefined,db)
 assert.equal(Object.keys(result.clients).length,9)
 assert.deepEqual(result.coverage,['surveyed','surveyed'])
 // Each register's own count, as its server reported it.
 const total=Object.fromEntries(Object.entries(result.tally).map(([k,t])=>[k,Object.values(t).reduce((a,b)=>a+b,0)]))
 assert.deepEqual(total,{kitchener:112742,'waterloo-outlines':37970,osm:122261})
 assert(result.crossings>0&&result.holes>0&&result.only>0&&result.parts>0)
})
test('a distant copy of both cities changes nothing that loads at Arts Quad',async()=>{
 const result=await locality()
 assert(result.payloads<=25&&result.ids>0&&result.bytes>0)
})
test('census groups keep their own populations',()=>{
 const row=(type,era,unitCount,confidence='observed',storeys=2)=>({id:'r',attributes:{type,era,storeys,unitCount,style:'s',roof:'flat',cladding:'brick',condition:'standing',collective:false,confidence,
  basis:Object.fromEntries(Object.entries({type,era,storeys,unitCount,style:'s',roof:'flat',cladding:'brick'}).map(([k,v])=>[k,{decision:v,confidence,source:'x'}]))}})
 const result=frequency([row('detached','1961-1980',1),row('apartment','2001-2005',40,'inferred',5),row('mixed','2022-onward',9),row('shed','1961-1980',0)],'Waterloo')
 assert.deepEqual(result.dwellings,{through2021:41,later:9,census:47040,difference:-46999})
 assert.deepEqual(result.structure.find(r=>r.group==='detached'),{group:'detached',census:23145,published:1,difference:-23144,confirmed:1})
 assert.deepEqual(result.structure.find(r=>r.group==='apartment of 5 or more'),{group:'apartment of 5 or more',census:10330,published:40,difference:-10290,confirmed:0})
 assert.equal(result.unknownOccupancy,50)
 assert.throws(()=>frequency([{...row('detached','1961-1980',1),attributes:{...row('detached','1961-1980',1).attributes,unitCount:2}}],'Waterloo'),/unitCount/)
})
