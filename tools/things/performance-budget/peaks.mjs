import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {natural} from './account.mjs'
import {roomProbe} from '../campus-room-registry/roomProbe.mjs'
import {grid} from '../night-light-rendering/density.mjs'
import {fixture,mc,day} from '../uw-course-timetable/fixtures.mjs'
import {parents,reconcile} from '../campus-room-registry/import.mjs'
import {frozen} from '../campus-room-registry/observations.mjs'
import {pack} from '../campus-room-registry/release.mjs'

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
async function populate({owner,c,timetable,survey}){
 const live=()=>budgetMeter.inventory().find(d=>d.owner===owner)
 const declaration=live()
 const gl=walk.renderer.getContext()
 if(!declaration||gl.getError())throw Error('Unavailable stress case '+owner)
 budgetMeter.begin()
 let result
 if(owner==='campus-room-registry'){
   const {parent,register,run}=window.peakRooms
   // The shipped pointer deliberately withholds an unfinished survey.
   // Use the registry's own verified draft in a separate generation only.
   let local,release
   try{
     if(run.service.status!=='ready'){
       if(!run.service.reason?.includes('Room survey incomplete'))throw Error(run.service.reason)
       local=register(parent,survey.parent,async name=>{
         if(!Object.hasOwn(survey.files,name))throw Error('No survey page '+name)
         return new TextEncoder().encode(survey.files[name]).buffer
       },true)
       await local.started
     }
     const current=local??run
     release=roomProbe({...peakRooms,run:current})
     const buildings=await Promise.all(['DC','MC'].map(code=>probe.id(code)))
     const {peak,after}=await probe.ownerSample()
     result={ids:peak.active,pages:peak.pages,released:after.pages,bytes:peak.peakBytes,buildings,
       revision:current.service.coverage().revision,draft:Boolean(local)}
   }finally{release?.();local?.stop()}
 }else if(owner==='uw-course-timetable'){
   const q=walk.timetableQA,{input,mc,day}=timetable
   const at=q.pin(day,590),t=q.create(input,at-1)
   try{
     const ids=[]
     t.subscribe({place:'MC'},e=>ids.push(...e.records.map(r=>r.kind)))
     q.advanceMs(1)
     const f=t.flow('MC',at)
     result={ids,counts:[f.departing,f.incoming,f.inside],room:t.roomAt(mc,at).status,next:t.next(mc,at)?.group}
   }finally{q.dispose()}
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
 window.roomProbe=env=>{
   window.peakRooms=env
   return ()=>{delete window.peakRooms}
 }
}
async function roomSurvey(){
 const {files,manifest,revision}=pack(reconcile(await parents(),frozen()))
 return {parent:manifest.parent,files:{'release.json':JSON.stringify({revision}),
   ...Object.fromEntries([...files].map(([name,body])=>[revision+'/'+name,body]))}}
}
export async function measurePeaks(open,base,descriptors,directory){
 for(const {owner} of descriptors){
   const id=stressCase(owner)
   if(!id)continue
   const c=scenario(base,id)
   console.log('Measuring population',c.device,owner,id)
   const survey=owner==='campus-room-registry'?await roomSurvey():undefined
   const evidence=await open(c,'draw',async({page,generation})=>{
     if(survey)await page.evaluate(roomProbe)
     if(id==='night-ring-road')await page.evaluate('window.gridNight=('+grid+')')
     const timetable=id==='mc-2065'?{input:fixture(),mc,day}:undefined
     const data=await page.evaluate(populate,{owner,c,timetable,survey})
     return {generation,id,device:c.device,...data}
   },survey?attachRooms:undefined)
   writeFileSync(join(directory,owner+'.peak.json'),JSON.stringify(evidence))
 }
}

const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function sameIds(actual,expected){
 assert.deepEqual(actual.toSorted(),expected.toSorted())
}
export function validatePeak(d,device,record){
 const {owner,peak}=d,{id,declaration,result,raw}=record
 assert.equal(record.device,device)
 assert.ok(id&&id===stressCase(owner)&&d.cases.includes(id))
 for(const key of ['owner','cases','peak','resources','batches'])assert.deepEqual(declaration[key],d[key])
 assert.ok(natural(peak)>0)
 assert.ok(Array.isArray(result.ids)&&result.ids.every(id=>typeof id==='string'&&id.length))
 assert.equal(result.ids.length,peak)
 assert.equal(new Set(result.ids).size,peak)
 for(const k of ['calls','triangles']){
   assert.equal(natural(raw[k]),raw.segments.reduce((n,s)=>n+natural(s[k]),k==='calls'?natural(raw.extra):0))
 }
 const {ids}=result
 if(owner==='campus-room-registry'){
   assert.equal(result.pages,2)
   sameIds(ids,result.buildings)
   assert.match(result.revision,/^[\da-f]{64}$/)
   assert.equal(result.released,0)
   assert.ok(result.bytes>0)
   return
 }
 if(owner==='uw-course-timetable'){
   assert.deepEqual(ids,['dismiss','approach'])
   assert.deepEqual(result.counts,[40,51,0])
   assert.equal(result.room,'free')
   assert.equal(result.next,'B')
   return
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
     assert.ok(result.batches.every(b=>b[key]>0))
     assert.equal(raw[key],result.batches.reduce((sum,b)=>sum+b[key],0))
   }
 }else if(owner==='office-furniture'){
   sameIds(ids,range(160,i=>'chair/'+(i>>4)+'/'+(i&15)))
   assert.equal(result.kind,'chair')
   assert.equal(result.broken,false)
   assert.equal(result.multiple,1)
   assert.ok(natural(result.max)<=2)
   assert.equal(result.errors,0)
   assert.ok(result.calls>0&&result.calls<=256&&result.triangles>0&&result.triangles<=136000)
   assert.equal(result.triangles,result.levels.reduce((sum,n)=>sum+n,0))
   assert.ok(raw.calls>=result.calls+1&&raw.triangles>=result.triangles+2)
 }else if(owner==='room-plates'){
   sameIds(ids,[['plate',[8,24,96]],['panel',[2,6,16]]].flatMap(([model,counts])=>
     counts.flatMap((n,i)=>range(n,j=>model+'/'+i+'/'+j))))
   assert.equal(result.count,152)
   assert.ok(result.calls<=12&&result.triangles<=43600)
   for(const k of ['calls','triangles']){
     assert.equal(raw[k],result[k])
     assert.equal(result.actual[k],result[k])
   }
 }else if(owner==='checkout-counters-and-tills'){
   sameIds(ids,[['long',16],['kiosk',32],['rack',144]].flatMap(([model,n])=>range(n,i=>model+'/'+i)))
   assert.ok(result.calls<=544&&result.triangles<=264000)
   for(const k of ['calls','triangles'])assert.equal(raw[k],result[k])
 }
}
