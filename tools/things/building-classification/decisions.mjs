import assert from 'node:assert/strict'
import {classify,era,bands,choose,floors,bays,suites,dominant,measure,allocation} from './classify.mjs'
export function decisions(){
 for(const [i,[start,end]] of [[1,1960],[1961,1980],[1981,1990],[1991,2000],[2001,2005],[2006,2010],[2011,2015],[2016,2021],[2022,2026]].entries()){
  for(const year of [start,end])assert.equal(era(year),bands[i])
 }
 for(const y of [0,-1,2222,2027,2000.5])assert.equal(era(y),undefined)
 for(const [home,boundary,high] of [[true,4.5,20],[false,6,15]]){
  assert.deepEqual([0,.01,boundary-.01,boundary,60,Infinity].map(h=>floors(h,home)),[undefined,1,1,2,high,undefined])
 }
 assert.deepEqual([0,1,1154,1155,7700].map(bays),[undefined,1,1,2,10])
 assert.deepEqual([0,.01,134.99,135,9000].map(suites),[0,1,1,2,100])
 assert.equal(dominant([['wood',3],['brick',2],['brick',1]]),'brick')
 const shape=measure([[[0,0],[10,10],[5,15],[-5,5]],[[0,1],[1,2],[0,3],[-1,2]]])
 assert.equal(shape.area,98)
 assert.equal(shape.aspect,2)
 const target={source:'survey',city:'Waterloo',id:'target',anchor:[0,0],area:100,aspect:1,neighbourhood:'local',type:'yes',land:'residential',roof:'gable',cladding:'brick'}
 const pair=['row','detached'].map((type,i)=>({...target,type,id:'a'+i,anchor:[1,0]}))
 const counts=[1,1,2,2,3,3,4].map((storeys,i)=>({...pair[1],id:'house'+i,storeys}))
 const run=(extra={},weather='Clear')=>classify({...target,...extra,weather},{type:pair,storeys:counts})
 const result=run()
 assert.deepEqual([result.type,result.era,result.storeys],['detached','1961-1980',2])
 assert.equal(result.basis.storeys.donors.length,7)
 pair.reverse();counts.reverse()
 assert.deepEqual(run({},'Rain'),result)
 assert.equal(run({year:2222}).basis.era.alternatives[0].year,2222)
 const latest=run({year:2019,priorEra:result.basis.era})
 assert.equal(latest.era,'2016-2021')
 assert.deepEqual(latest.basis.era.alternatives,[result.basis.era])
 for(const unitCount of [-1,1.5])assert.throws(()=>run({unitCount}))
 assert.equal(run({interval:[2021,2025]}).era,'2022-onward')
 assert.equal(run({interval:[2014,2019]}).era,'2016-2021')
 const select=(d)=>choose(pair[0],'storeys',d)
 assert.equal(select(counts.slice(0,2)).value,3)
 for(const x of [500,500.01])assert.equal(select([{...counts[0],anchor:[1+x,0]}]).tier,x===500?'local-form':'city-form')
 assert.equal(select([{...counts[0],basis:{storeys:{confidence:'inferred'}}}]),undefined)
 const levels=['business','residential','residential'].map((use,level)=>({level,area:450,use}))
 const mixed=classify({...target,type:'mixed',levels,storeys:3,property:'same'}, {})
 const garage=classify({...target,type:'garage',property:'same'}, {})
 assert.deepEqual([mixed.unitCount,mixed.businessUnits,garage.unitCount],[10,1,0])
 assert.throws(()=>allocation([...levels,levels[0]]))
 assert.throws(()=>run({type:'mixed'}))
 assert.equal(run({type:'row',frontage:1155}).unitCount,2)
 assert.equal(run({type:'apartment',unitCount:127}).unitCount,127)
 assert.equal(run({type:'apartment',minimum:{unitCount:10}}).unitCount,10)
 assert.equal(run({occupied:true,unitCount:0}).unitCount,1)
 return {thresholds:true,median:result.storeys,era:result.era,homes:mixed.unitCount}
}
