import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {natural} from './account.mjs'
import {sceneCeilings,verifyPairCosts} from './ledger.mjs'
import {grid} from '../night-light-rendering/density.mjs'

// These owners reach capacity in a dedicated room, service or rendering test.
// A count of ordinary residents in an outdoor turn cannot prove that workload.
const fixtures=new Map([
 ['campus-room-registry','dc-1350'],['room-plates','dc-1350'],
 ['uw-course-timetable','mc-2065'],['breakage-and-debris','field'],
 ['checkout-counters-and-tills','market'],['storefront-kit','H'],
 ['office-furniture','westmount'],['night-light-rendering','night-ring-road']
])
export const stressCase=owner=>fixtures.get(owner)

function scenario(c,id){
 const setup={id,inputs:[]}
 if(id==='night-ring-road')Object.assign(setup,{
   pose:[280.32,-101.35,.67,.16],when:'2026-06-21T23:00:00-04:00',
   wait:[...c.wait,'environment-state/published','night-light-rendering/applied']
 })
 if(id==='field')setup.pose=[588.2,172.3,0,.18]
 return {...c,...setup}
}

// Run inside the staged game. The render fixtures return the IDs of submitted
// instances before releasing their offscreen targets and borrowed geometry.
async function populate({owner,c}){
 const live=()=>budgetMeter.inventory().find(d=>d.owner===owner)
 const declaration=live()
 const gl=walk.renderer.getContext()
 if(!declaration||gl.getError())throw Error('Unavailable stress case '+owner)
 budgetMeter.begin()
 let result
 if(owner==='campus-room-registry'){
   const {parent,run}=window.peakRooms
   const service=run.service
   const coverage=service.status==='ready'?service.coverage():undefined
   if(!coverage?.manifest.complete){
     result={unavailable:service.reason??'No complete published room survey'}
   }else{
     const held=[],buildings=[]
     try{
       for(const code of ['DC','MC']){
         const match=await parent.resolve(code,{kind:'building'})
         if(match.status!=='found')throw Error('Unknown building '+code)
         const id=match.record.id
         buildings.push(id)
         const h=await service.open(id)
         held.push(h)
         if(h.revision!==coverage.revision)throw Error('Changed room release')
         if(code==='DC'&&h.find('1350').status!=='found')throw Error('Missing DC 1350')
       }
       // Read the registered observer before either handle is released.
       const peak=run.inspect()
       result={ids:live().active,resident:peak.active,pages:peak.pages,bytes:peak.peakBytes,buildings,
         revision:coverage.revision,complete:coverage.manifest.complete}
     }finally{for(const h of held.reverse())h.release()}
     result.released=run.inspect().pages
   }
 }else if(owner==='uw-course-timetable'){
   // The QA cursor runs an independent teaching term. Current occupancy
   // also misses deliveries such as a departing allocation's final clear.
   const {live:status}=walk.timetableQA.read()
   const observation=window.peakClasses?.()
   if(!status.ready||!observation?.delivery||!observation.schedule){
     result={unavailable:status.reason??'No observed boundary from the installed timetable'}
   }else{
     result={ids:observation.delivery.active,registry:status.registry,revision:status.revision,...observation}
   }
 }else if(owner==='room-plates'){
   result=await walk.plateQA.population()
 }else if(owner==='office-furniture'){
   const {full,reduced,...observed}=await walk.officeFurnitureQA.compare('chair',1)
   result=observed
 }else if(owner==='storefront-kit'){
   result=await storefrontQA.stress()
 }else if(owner==='checkout-counters-and-tills'){
   result=await walk.checkoutCase.population(walk.renderer)
 }else if(owner==='breakage-and-debris'){
   const lab=walk.breakageLab
   try{
     await lab.grid({grid:64,repeat:true})
     const state=lab.advance(0)
     walk.render()
     result={ids:live().active,bodies:state.pieces.map(p=>p.id),anchors:state.anchors.length,peak:state.peak}
   }finally{lab.dispose()}
 }else if(owner==='night-light-rendering'){
   const records=gridNight({levels:4})
   await capture.prepare({[owner]:{records}},c.seed)
   walk.update(0,true)
   await capture.ready(c.wait)
   await __take.drain()
   walk.render()
   const {count,costs,twilight}=capture.observe(0).observations[owner]
   const active=live().active
   result={ids:active.filter(id=>id.startsWith('air/grid/')),active,count,points:costs.points,twilight}
 }else throw Error('Missing stress case '+owner)
 const raw=budgetMeter.finish()
 if(gl.isContextLost()||gl.getError())throw Error('Stress draw failed '+owner)
 return {declaration,result,raw}
}

function attachRooms(){
 window.roomProbe=({parent,run})=>{
   window.peakRooms={parent,run}
   return ()=>{delete window.peakRooms}
 }
}
function attachTimetable(){
 window.timetableProbe=({subscribe,boundary})=>{
   let delivery
   const off=subscribe({place:'campus'},event=>{
     const {instant,revision,records,skipped}=event
     const active=budgetMeter.inventory().find(d=>d.owner==='uw-course-timetable').active
     delivery={instant,revision,skipped,active:[...active],
       records:records.map(({kind,booking})=>[kind,booking.meeting,booking.allocation])}
   })
   window.peakClasses=()=>({schedule:boundary(),delivery})
   return ()=>{off();delete window.peakClasses}
 }
}
export async function measurePeaks(open,base,descriptors,directory){
 for(const {owner} of descriptors){
   const id=stressCase(owner)
   if(!id)continue
   const c=scenario(base,id)
   console.log('Measuring population',c.device,owner,id)
   const evidence=await open(c,'draw',async({page,generation})=>{
     if(id==='night-ring-road')await page.evaluate('window.gridNight=('+grid+')')
     const data=await page.evaluate(populate,{owner,c})
     return {generation,id,device:c.device,...data}
   },owner==='campus-room-registry'?attachRooms:owner==='uw-course-timetable'?attachTimetable:undefined)
   writeFileSync(join(directory,owner+'.peak.json'),JSON.stringify(evidence))
 }
}

const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function sameIds(actual,expected){
 assert.deepEqual(actual.toSorted(),expected.toSorted())
}
// Only these isolated submissions have both an owner and item-specific
// batch ceilings. Night and debris contain draws from the whole scene.
const batchLimits={
 'room-plates':{calls:12,triangles:43600},
 'office-furniture':{calls:256,triangles:136000},
 'checkout-counters-and-tills':{calls:544,triangles:264000},
 'storefront-kit':{calls:36,triangles:352000}
}
function diagnosticDraws(owner,device,record){
 const whole=owner==='night-light-rendering'||owner==='breakage-and-debris'
 const {calls,triangles}=whole?sceneCeilings(device):batchLimits[owner]
 // The office image comparison also submits a reference and a floor.
 const observed=owner==='office-furniture'?record.result:record.raw
 return Object.entries({calls,triangles}).map(([metric,limit])=>{
   const value=natural(observed[metric])
   return {owner:whole?'scene':owner,device,case:record.id,pass:'diagnostic',metric,unit:metric,
      value,limit,difference:value-limit,over:value>limit}
 })
}

export function submissionMetrics(d,device,record){
 const {owner,peak}=d,{id,declaration,result,raw}=record
 assert.equal(record.device,device)
 assert.ok(id&&id===stressCase(owner)&&d.cases.includes(id))
 for(const key of ['owner','cases','peak','resources','batches'])assert.deepEqual(declaration[key],d[key])
 assert.ok(!result.unavailable,result.unavailable)
 assert.ok(natural(peak)>0)
 assert.ok(Array.isArray(result.ids)&&result.ids.every(id=>typeof id==='string'&&id.length))
 assert.equal(result.ids.length,peak)
 assert.equal(new Set(result.ids).size,peak)
 for(const k of ['calls','triangles']){
   assert.equal(natural(raw[k]),raw.segments.reduce((n,s)=>n+natural(s[k]),k==='calls'?natural(raw.extra):0))
 }
 const {ids}=result
 if(owner==='campus-room-registry'){
   assert.equal(result.complete,true)
   assert.ok(!result.draft)
   assert.equal(result.pages,2)
   sameIds(ids,result.resident)
   sameIds(ids,result.buildings)
   assert.match(result.revision,/^[\da-f]{64}$/)
   assert.equal(result.released,0)
   assert.ok(natural(result.bytes)>0)
   return []
 }
 if(owner==='uw-course-timetable'){
   const {schedule,delivery,registry,revision}=result
   assert.match(registry,/^[a-f0-9]{64}$/)
   assert.ok(revision&&revision===schedule.revision&&revision===delivery.revision)
   assert.equal(schedule.registry,registry)
   assert.equal(delivery.skipped,false)
   let at,count=0
   const seen=new Set()
   for(const [instant,size] of schedule.boundaries){
     assert.ok(Number.isSafeInteger(instant)&&!seen.has(instant)&&natural(size)>0)
     seen.add(instant)
     if(size>count||size===count&&instant<at){count=size;at=instant}
   }
   assert.equal(count,peak)
   assert.equal(delivery.instant,at)
   assert.deepEqual(delivery.records,schedule.records)
   sameIds(ids,delivery.active)
   sameIds(ids,delivery.records.map(([kind,meeting,allocation])=>{
     assert.ok(['dismiss','clear','approach','begin'].includes(kind))
     assert.ok(meeting&&allocation.startsWith(meeting+'/'))
     return allocation
   }))
   return []
 }
 assert.ok(raw.calls>0&&raw.triangles>0)
 if(owner==='breakage-and-debris'){
   sameIds(ids,range(64,i=>JSON.stringify(['grid/'+String(i).padStart(2,'0'),1,1,'board'])))
   sameIds(ids,result.bodies)
   assert.equal(result.peak,64)
   assert.equal(result.anchors,0)
 }else if(owner==='night-light-rendering'){
   sameIds(ids,range(16384,i=>'air/grid/'+(i>>12)+'/'+((i>>6)&63)+'/'+(i&63)))
   assert.equal(result.active.length,result.count)
   assert.equal(new Set(result.active).size,result.count)
   sameIds(ids,result.active.filter(id=>id.startsWith('air/grid/')))
   assert.ok(result.count>=2931+peak&&result.points>=peak)
   assert.equal(result.twilight,1)
 }else if(owner==='storefront-kit'){
   sameIds(ids,['source','destination'].flatMap(side=>range(80,i=>side+'/'+(i<4?'near':i<16?'middle':'far')+'/'+i)))
   assert.deepEqual(result.batches.map(b=>[b.side,b.pass]),
     [['source','colour'],['source','depth'],['destination','colour'],['destination','depth']])
   for(const key of ['calls','triangles']){
     assert.ok(result.batches.every(b=>natural(b[key])>0))
     assert.equal(raw[key],result.batches.reduce((sum,b)=>sum+b[key],0))
   }
 }else if(owner==='office-furniture'){
   sameIds(ids,range(160,i=>'chair/'+(i>>4)+'/'+(i&15)))
   assert.equal(result.kind,'chair')
   assert.equal(result.broken,false)
   assert.equal(result.multiple,1)
   assert.ok(natural(result.max)<=2)
   assert.equal(result.errors,0)
   assert.ok(result.calls>0&&result.triangles>0)
   assert.equal(result.triangles,result.levels.reduce((sum,n)=>sum+n,0))
   assert.ok(raw.calls>=result.calls+1&&raw.triangles>=result.triangles+2)
 }else if(owner==='room-plates'){
   sameIds(ids,[['plate',[8,24,96]],['panel',[2,6,16]]].flatMap(([model,counts])=>
     counts.flatMap((n,i)=>range(n,j=>model+'/'+i+'/'+j))))
   assert.equal(result.count,152)
   for(const k of ['calls','triangles']){
     assert.equal(raw[k],result[k])
     assert.equal(result.actual[k],result[k])
   }
 }else if(owner==='checkout-counters-and-tills'){
   sameIds(ids,[['long',16],['kiosk',32],['rack',144]].flatMap(([model,n])=>range(n,i=>model+'/'+i)))
   for(const k of ['calls','triangles'])assert.equal(raw[k],result[k])
 }
 return diagnosticDraws(owner,device,record)
}

export function validatePeak(d,device,record){
 for(const row of submissionMetrics(d,device,record))
   assert.ok(!row.over,'Diagnostic '+d.owner+' exceeds '+row.metric+' limit')
}

// A one-off draw or a resident count is diagnostic. Award coverage only in
// the declared case, after its scene and owner measurements have been graded.
export function measuredPeak(d,c,runs,pairs,record){
 const {owner,peak}=d,fixture=stressCase(owner)
 if(!d.cases.includes(c.id))return false
 const samples=runs.map(r=>r.draw.inventory.find(item=>item.owner===owner))
 if(!fixture){
   if(owner!=='ambient-light-and-occlusion'||peak!==2||samples.length!==3||pairs?.length!==3)return false
   const complete=ids=>Array.isArray(ids)&&ids.length===2&&ids.includes('substrates')&&ids.includes('field')
   if(!complete(d.resources)||!samples.every(item=>item?.peak===peak&&item.cases?.includes(c.id)&&
     complete(item.resources)&&complete(item.active)))return false
   for(const pair of pairs)verifyPairCosts(owner,pair,c.ticks)
   return true
 }
 if(c.id!==fixture||!record)return false
 validatePeak(d,c.device,record)
 assert.equal(runs.length,3)
 assert.equal(pairs.length,3)
 if(owner==='breakage-and-debris')assert.equal(c.ticks,7200)
 if(owner==='night-light-rendering'||owner==='campus-room-registry')assert.equal(c.ticks,120)
 const expected=owner==='night-light-rendering'?record.result.active:record.result.ids
 for(const item of samples){
   assert.ok(item)
   sameIds(item.active,expected)
 }
 for(const pair of pairs){
   const {full,control}=pair
   for(const side of [full,control]){
     assert.deepEqual([side.owner,side.device,side.caseId],[owner,c.device,fixture])
     assert.equal(side.draws.length,c.ticks+1)
     assert.equal(side.intervals.length,c.ticks)
     assert.equal(side.parity.length,c.ticks+1)
   }
   sameIds(full.active,expected)
   if(owner==='campus-room-registry'||owner==='uw-course-timetable'){
     assert.deepEqual(control.active,[])
     assert.ok(full.calls===0&&full.triangles===0)
   }
   verifyPairCosts(owner,pair,c.ticks)
 }
 return true
}
