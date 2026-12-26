import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stressCase,validatePeak} from './peaks.mjs'

function sample(owner,ids,work={},calls=0,triangles=0){
 const id=stressCase(owner)
 const descriptor={owner,peak:ids.length,cases:[id],batches:[],resources:[]}
 const record={id,device:'phone',declaration:structuredClone(descriptor),result:{ids,...work},
   raw:{calls,triangles,segments:[{calls,triangles}],extra:0}}
 const verify=(mutate=()=>{})=>{
   const copy=structuredClone(record)
   mutate(copy)
   validatePeak(descriptor,'phone',copy)
 }
 return verify
}

test('population evidence must match the owner, device, case and registered capacity',()=>{
 const verify=sample('uw-course-timetable',['dismiss','approach'],{counts:[40,51,0],room:'free',next:'B'})
 verify()
 for(const change of [
   r=>r.device='desktop',r=>r.id='budget-quad',r=>r.declaration.owner='room-plates',
   r=>r.declaration.batches.push('unexpected'),r=>r.declaration.peak++,r=>r.result.ids.pop(),
   r=>r.result.ids[1]='dismiss',r=>r.result.counts[0]=0
 ])assert.throws(()=>verify(change))
})

test('a full catalogue does not prove simultaneous room residency and release',()=>{
 const ids=['dc','mc']
 const verify=sample('campus-room-registry',ids,{buildings:ids,pages:2,released:0,bytes:20,revision:'a'.repeat(64)})
 verify()
 for(const change of [r=>r.result.pages--,r=>r.result.released++,r=>r.result.bytes=0,r=>r.result.revision=''])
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

test('night stress requires all four floors alongside the live city',()=>{
 const ids=Array.from({length:16384},(_,i)=>'air/grid/'+(i>>12)+'/'+((i>>6)&63)+'/'+(i&63))
 const active=ids.concat(Array.from({length:2931},(_,i)=>'street/'+i))
 const verify=sample('night-light-rendering',ids,{active,count:active.length,points:ids.length,twilight:1},400,2000000)
 verify()
 for(const change of [
   r=>r.result.active.pop(),r=>r.result.points--,r=>r.result.twilight=0,
   r=>{r.result.active=r.result.ids;r.result.count=ids.length}
 ])assert.throws(()=>verify(change))
})
