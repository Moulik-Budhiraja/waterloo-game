import assert from 'node:assert/strict'
import {lotTrials,ringTrials} from '../../../src/things/weeds-and-volunteer-plants/sites.ts'

export async function coverage(page,shoot,cameras,trio,save){
 const [close,wide,high]=cameras
 const q=async()=>page.evaluate(()=>volunteers.stats().poses.filter(p=>p.id.length===1))
 const sites=rows=>page.evaluate(rows=>volunteers.sites(rows),rows)
 const fence=[-1,1].flatMap(side=>ringTrials([[79.73,-301],[80.73,-301]],17,side,'Kitchener',.05,'fixture',undefined,true))
 const records=fence.map(r=>({...r,detached:true}))
 const draws=Object.fromEntries(records.map((r,i)=>[r.id,{occupancy:0,species:i?.85:.65,size:.5,form:.5,heads:0}]))
 await page.evaluate(v=>volunteers.draws(v),draws)
 const row=await sites(records)
 assert.deepEqual(row.map(r=>r.species),['thistle','chicory'])
 assert.deepEqual(row.map(r=>r.reason),['occupied','occupied'])
 await shoot(close,'fence')
 await shoot({id:'wide',at:[79.4,5.14,-300.37],angles:[-.94,.26]},'detail')
 assert.equal((await sites(records.map((r,i)=>({...r,concrete:!!i})))).filter(r=>r.reason==='occupied').length,1)
 const lot=lotTrials({id:'fixture',municipality:'Kitchener',p:[[80,-302],[90,-302],[90,-292],[80,-292]],vacant:true},17,true)
 await page.evaluate(v=>volunteers.draws(v),Object.fromEntries(lot.map((r,i)=>[r.id,{occupancy:(i+.5)/100}])))
 for(const [regime,n] of [['tended',8],['ordinary',40],['neglected',80]]){
  const results=await sites(lot.map(r=>({...r,regime,detached:true})))
  assert.equal(results.filter(r=>r.reason==='occupied').length,n)
  await shoot(wide,regime)
 }
 assert.equal((await sites(lot.map((r,i)=>({...r,detached:true,wall:i<2})))).filter(r=>r.reason==='occupied').length,78)
 await sites([])
 await page.evaluate(()=>volunteers.reset())
 await sites(trio)
 const before=await q(),now=Date.UTC(2026,6,10,16),day=86400000
 const apply=(work,commit=true)=>page.evaluate(([r,c])=>volunteers.care(r,c),[work,commit])
 const pull={owner:'fixture',id:'p',level:'ground',instant:now,kind:'pull',targets:['A']}
 const spray={...pull,id:'s',kind:'spray',targets:['B']}
 for(const work of [pull,spray])assert.equal(await apply(work,false),false)
 assert.deepEqual(await q(),before)
 for(const work of [pull,spray]){
  assert(await apply(work));assert(!await apply(work))
 }
 const after=await q()
 assert(!after[0].visible&&after[1].visible&&after[1].head==='closed')
 assert.deepEqual(after[2],before[2])
 await shoot(close,'worked')
 const saved=await page.evaluate(()=>{volunteers.page(false);const s=volunteers.reload();volunteers.page(true);return s})
 assert.deepEqual(await q(),after)
 await shoot(wide,'reload')
 const ages=[]
 for(const t of [1,2,14,17.5,21,28,31.5,35]){
  await page.evaluate(({saved,t,day})=>{
   for(const r of saved.receipts)r.instant-=t*day
   volunteers.reload(saved)
  },{saved,t,day})
  ages.push((await q()).map(p=>p.recovery))
 }
 assert.deepEqual(ages.map(a=>a[0]),[0,0,0,.5,1,1,1,1])
 assert.deepEqual(ages.map(a=>a[1]),[.5,0,0,0,0,0,.5,1])
 assert(ages.every(a=>a[2]===1))
 await page.evaluate(s=>volunteers.reload(s),saved)
 await apply({...spray,id:'overlap',instant:now-day,targets:['A']})
 assert.equal((await q())[0].recovery,0)
 await assert.rejects(apply({...pull,targets:['C']}),/Conflicting/)
 await apply({...pull,id:'cut',targets:['C'],kind:'cut',heightM:.05})
 assert.equal((await q())[2].height,.05)
 const seven=await page.evaluate(day=>{
  const saved=volunteers.reload()
  saved.receipts.find(r=>r.id==='cut').instant-=7*day
  saved.receipts.sort((a,b)=>a.instant-b.instant)
  volunteers.reload(saved)
  return volunteers.stats().poses.find(p=>p.id==='C').height
 },day)
 assert.equal(seven,.15)
 save('care',{before,after,saved,ages,seven})
 await page.evaluate(()=>volunteers.reset())
 await shoot(close,'seeded')
 await shoot(wide,'context')
 const real=await page.evaluate(()=>volunteers.stats().poses.filter(p=>p.visible).sort((a,b)=>
  Math.hypot(a.x-80,a.z+300)-Math.hypot(b.x-80,b.z+300)).slice(0,10))
 save('nearest',real)
 for(const [i,p] of real.slice(0,3).entries())
  await shoot({id:'wide',at:[p.x-.65,p.y+.52,p.z+.52],angles:[-.9,.43]},'root'+i)
 await sites(trio)
 for(const view of [close,wide,high]){
  await page.evaluate(()=>volunteers.mode('off'))
  const off=await shoot(view,view.id+'-off')
  await page.evaluate(()=>volunteers.mode('auto'))
  const auto=await shoot(view,view.id)
  console.log(view.id,off.calls,off.triangles,auto.calls,auto.triangles)
  assert(auto.calls-off.calls<=16&&auto.triangles-off.triangles<=760560)
 }
 const restart=await page.evaluate(async()=>{
  const initial=volunteers.stats()
  await volunteers.fault('stop')
  const bytes=volunteers.stats().bytes
  await volunteers.restart();await volunteers.ready()
  const next=volunteers.stats()
  return {bytes,initial:initial.materials,next:next.materials,allocated:next.bytes}
 })
 assert.equal(restart.bytes,0)
 assert.equal(restart.initial.arrays,restart.next.arrays)
 console.log('coverage passed',JSON.stringify(restart))
}
