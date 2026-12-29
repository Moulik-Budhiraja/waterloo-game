import {test} from 'node:test'
import assert from 'node:assert/strict'
import {contribution} from './ledger.mjs'
import {stressCase,validatePeak,measuredPeak,submissionMetrics} from './peaks.mjs'

function sample(owner,ids,work={},calls=0,triangles=0){
 const id=stressCase(owner)
 const descriptor={owner,peak:ids.length,cases:[id],batches:[],resources:[]}
 const record={id,device:'phone',declaration:structuredClone(descriptor),result:{ids,...work},
   raw:{calls,triangles,segments:[{calls,triangles}],extra:0}}
 const verify=(mutate=()=>{},inspect=validatePeak)=>{
   const copy=structuredClone(record)
   mutate(copy)
   return inspect(descriptor,'phone',copy)
 }
 return verify
}

test('population evidence must match the owner, device, case and registered capacity',()=>{
 const registry='a'.repeat(64),revision='v',active=['A/0','B/0']
 const records=[['dismiss','A','A/0'],['approach','B','B/0']]
 const verify=sample('uw-course-timetable',active,{
   registry,revision,schedule:{registry,revision,records,boundaries:[[20,2],[10,2],[0,1]]},
   delivery:{instant:10,revision,records:structuredClone(records),active:[...active],skipped:false}})
 verify()
 for(const change of [
   r=>r.device='desktop',r=>r.id='budget-quad',r=>r.declaration.owner='room-plates',
   r=>r.declaration.batches.push('unexpected'),r=>r.declaration.peak++,r=>r.result.ids.pop(),
   r=>r.result.ids[1]='A/0',r=>r.result.delivery.instant=20,r=>r.result.delivery.revision='wrong',
   r=>r.result.schedule.boundaries.push([30,3]),r=>r.result.delivery.active.pop(),
   r=>r.result.schedule.boundaries.push([0,1]),r=>r.result.schedule.registry='b'.repeat(64),
   r=>r.result.delivery.skipped=true,r=>r.result.delivery.records.reverse(),
   r=>r.result.delivery.records[0][2]='C/0',r=>delete r.result.schedule,
   r=>r.result.unavailable='No installed data',
   r=>r.result={ids:['dismiss','approach'],counts:[40,51,0],room:'free',next:'B'}
 ])assert.throws(()=>verify(change))
})

test('a full catalogue does not prove simultaneous room residency and release',()=>{
 const ids=['dc','mc']
 const verify=sample('campus-room-registry',ids,{buildings:ids,resident:ids,complete:true,pages:2,released:0,bytes:20,revision:'a'.repeat(64)})
 verify()
 for(const change of [r=>r.result.pages--,r=>r.result.released++,r=>r.result.bytes=0,r=>r.result.revision='',
   r=>r.result.draft=true,r=>r.result.complete=false,r=>r.result.resident=[]])
   assert.throws(()=>verify(change))
})

test('render stress requires the actual population and the corresponding WebGL draws',()=>{
 const ids=[['long',16],['kiosk',32],['rack',144]].flatMap(([model,n])=>Array.from({length:n},(_,j)=>model+'/'+j))
 const verify=sample('checkout-counters-and-tills',ids,{calls:25,triangles:124000},25,124000)
 verify()
 for(const change of [
   r=>r.result.ids[0]='unknown/0',r=>r.result.calls++,r=>r.raw.triangles--,r=>r.raw.segments[0].calls++,
   r=>{r.result.calls=r.raw.calls=r.raw.segments[0].calls=0},
   r=>{r.result.triangles=r.raw.triangles=r.raw.segments[0].triangles=264001}
 ])assert.throws(()=>verify(change))
})

test('matching storefront totals still fail over the two-scene submission limit',()=>{
 const ids=['source','destination'].flatMap(side=>Array.from({length:80},(_,i)=>
   side+'/'+(i<4?'near':i<16?'middle':'far')+'/'+i))
 const batches=['source','destination'].flatMap(side=>[
   {side,pass:'colour',calls:6,triangles:256800},{side,pass:'depth',calls:3,triangles:253440}])
 const verify=sample('storefront-kit',ids,{batches},18,1020480)
 assert.throws(()=>verify(),/triangles limit/)
 const rows=verify(undefined,submissionMetrics)
 assert.deepEqual(rows.map(m=>[m.metric,m.value,m.limit,m.over]),
   [['calls',18,36,false],['triangles',1020480,352000,true]])
 verify(r=>{
   for(const b of r.result.batches)b.triangles=88000
   r.raw.triangles=r.raw.segments[0].triangles=352000
 })
})

test('night stress requires all four floors alongside the live city',()=>{
 const ids=Array.from({length:16384},(_,i)=>'air/grid/'+(i>>12)+'/'+((i>>6)&63)+'/'+(i&63))
 const active=ids.concat(Array.from({length:2931},(_,i)=>'street/'+i))
 const verify=sample('night-light-rendering',ids,{active,count:active.length,points:ids.length,twilight:1},400,2000000)
 verify()
 function draw(calls,triangles){
   return ({raw})=>{
     raw.calls=raw.segments[0].calls=calls
     raw.triangles=raw.segments[0].triangles=triangles
   }
 }
 verify(draw(1200,4000000))
 assert.throws(()=>verify(draw(1201,4000000)),/calls limit/)
 assert.throws(()=>verify(draw(1200,4000001)),/triangles limit/)
 const metrics=verify(draw(5000,8000000),submissionMetrics)
 assert.deepEqual(metrics.map(r=>[r.owner,r.limit,r.over]),[['scene',1200,true],['scene',4000000,true]])
 verify(draw(1500,5000000),(d,_,r)=>validatePeak(d,'desktop',{...r,device:'desktop'}))
 assert.throws(()=>verify(draw(1500,5000001),(d,_,r)=>validatePeak(d,'desktop',{...r,device:'desktop'})),/triangles limit/)
 for(const change of [
   r=>r.result.active.pop(),r=>r.result.points--,r=>r.result.twilight=0,
   r=>{r.result.active=r.result.ids;r.result.count=ids.length}
 ])assert.throws(()=>verify(change))
})

// Each lighting handle costs 28 bytes. Whole-scene peaks differ by 400.
function lightPairs(owner,ticks){
 const ambient=owner==='ambient-light-and-occlusion'
 function arm(control,i){
   const startup={owner,control,count:ticks+1}
   const data={usedSize:1,embedderHeapUsedSize:0,backingStorageSize:0}
   const worker=ambient&&!control
   const sample=tick=>({tick,id:'page',data,workers:[],started:+worker,bytes:1})
   const samples=['ready',...Array.from({length:ticks+1},(_,j)=>j),'drain'].map(sample)
   const disposals=worker?[{...sample('load'),before:0,retiring:1,bytes:2,workers:[{key:1,id:'worker',data}]}]:[]
   const base=control?100:472,storage=control?100:500,heap=worker?2:1
   const events=[[-1,'other',0,base,base,1]],claims=[]
   if(!control){
     events.push([-1,'3553:0',0,16,488,2],[-1,'3553:0',0,12,500,3])
     claims.push([2,owner,ambient?'field':'pools',1],[3,owner,ambient?'substrates':'pools',2])
   }
   const graphics={peak:storage,live:storage,events,claims}
   return {heap,storage,startup,draws:Array(ticks+1).fill([10,20]),spans:Array(ticks+1).fill(0),
     intervals:Array(ticks).fill(16),parity:Array(ticks+1).fill('same'),
     memory:{generation:i+'/'+control,startup:{...startup},samples,disposals,heap,bytes:heap+storage,graphics}}
 }
 return ['full','control','full'].map((order,i)=>({order,exclusive:Array(ticks).fill(0),
   full:{...arm(false,i),calls:0,triangles:0,graphics:28},control:arm(true,i)}))
}

test('a diagnostic population cannot cover another case or replace measured controls',()=>{
 const owner='campus-room-registry',id=stressCase(owner),ids=['dc','mc']
 const d={owner,cases:[id],peak:2,resources:['detail'],batches:[],active:ids}
 const c={id,device:'desktop',ticks:120}
 const record={id,device:c.device,declaration:d,raw:{calls:0,triangles:0,extra:0,segments:[]},
   result:{ids,resident:ids,buildings:ids,complete:true,revision:'a'.repeat(64),pages:2,released:0,bytes:1}}
 const runs=Array.from({length:3},()=>({draw:{inventory:[structuredClone(d)]}}))
 const side=()=>({caseId:id,device:c.device,owner,draws:Array.from({length:121},()=>[10,20]),
   intervals:Array(120).fill(16),parity:Array(121).fill('same'),storage:10})
 const pairs=Array.from({length:3},()=>({full:{...side(),active:ids,spans:Array(121).fill(.25),
   calls:0,triangles:0,graphics:0},control:{...side(),active:[]},exclusive:Array(120).fill(.25)}))
 assert.equal(measuredPeak(d,{...c,id:'budget-quad'},runs,pairs,record),false)
 assert.equal(measuredPeak(d,c,runs,pairs),false)
 assert.ok(measuredPeak(d,c,runs,pairs,record))
 const wrong=lightPairs('night-light-rendering',c.ticks)
 assert.equal(contribution('night-light-rendering',wrong).bytes,28)
 for(const {full,control} of wrong)for(const side of [full,control])
   Object.assign(side,{owner,caseId:id,device:c.device,active:side===full?ids:[]})
 assert.throws(()=>contribution(owner,wrong),/Unexpected lighting evidence/)
 assert.throws(()=>measuredPeak(d,c,runs,wrong,record),/Unexpected lighting evidence/)
 const stripped=structuredClone(wrong)
 for(const {full,control} of stripped)for(const side of [full,control]){
   delete side.startup
   delete side.memory
 }
 assert.throws(()=>contribution(owner,stripped),/graphics charge/)
 for(const p of stripped)p.full.graphics=400
 assert.equal(contribution(owner,stripped).bytes,400)
 assert.ok(measuredPeak(d,c,runs,stripped,record))
 for(const mutate of [
   (r,p)=>p.pop(),(r,p)=>p[1].full.active=['dc'],r=>r[1].draw.inventory[0].active=[],
   (r,p)=>p[2].control.active=ids,(r,p)=>p[2].control.owner='other',(r,p)=>p[0].full.caseId='budget-quad',
   (r,p)=>p[1].full.calls=1,(r,p)=>p[1].full.graphics=1,(r,p)=>p[1].full.intervals.pop(),
   (r,p)=>p[1].control.draws.pop(),(r,p)=>p[1].exclusive[0]=0
 ]){
   const [copy,paired]=structuredClone([runs,pairs])
   mutate(copy,paired)
   assert.throws(()=>measuredPeak(d,c,copy,paired,record))
 }
})

test('ambient coverage needs both declared resources on each of the three runs',()=>{
 const d={owner:'ambient-light-and-occlusion',cases:['budget-quad','budget-shops'],
   peak:2,resources:['substrates','field'],active:['substrates','field']}
 const runs=Array.from({length:3},()=>({draw:{inventory:[structuredClone(d)]}}))
 const pairs=lightPairs(d.owner,1)
 const covered=(r,p=pairs,descriptor=d)=>measuredPeak(descriptor,{id:'budget-quad',ticks:1},r,p)
 runs[1].draw.inventory[0].active.reverse()
 assert.ok(covered(runs))
 const crossed=lightPairs('night-light-rendering',1)
 assert.throws(()=>covered(runs,crossed),/lighting owner/)
 assert.throws(()=>contribution(d.owner,crossed),/lighting owner/)
 for(const change of [
   a=>{a.memory.startup.owner='night-light-rendering'},a=>{a.startup.control=true},
   a=>{delete a.startup;delete a.memory}
 ]){
   const bad=structuredClone(pairs)
   change(bad[1].full)
   assert.throws(()=>contribution(d.owner,bad),/lighting/)
 }
 assert.equal(covered(runs.slice(1)),false)
 assert.equal(covered(runs,pairs.slice(1)),false)
 assert.equal(covered(runs,pairs,{...d,resources:['a','b']}),false)
 const altered=structuredClone(runs)
 altered[1].draw.inventory[0].resources=['a','b']
 assert.equal(covered(altered),false)
 for(const ids of [[],['field'],['field','field'],['a','b'],['field','substrates','third']]){
   const copy=structuredClone(runs)
   copy[1].draw.inventory[0].active=ids
   assert.equal(covered(copy),false)
 }
})
