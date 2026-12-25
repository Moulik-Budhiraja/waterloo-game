import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'

export async function ordinarySeat(page,out){
 const results={}
 const at=ms=>page.evaluate(ms=>{
  const f=walk.furnitureQA
  f.advanceTo(ms);f.record()
  return f.snapshot()
 },ms)
 for(const variant of ['key','resident','pane','move','return']){
  await page.evaluate(async resident=>{
   const w=walk,f=w.furnitureQA
   f.reset()
   w.p.teleport(-382.503132,w.rooms.active.y,79.524793,-.836163)
   w.chase.place(-.836163,.54)
   w.update(0,true)
   await f.stage('chair')
   if(resident)f.actor()
   f.record()
  },variant==='resident')
  async function press(ms){
   await at(ms)
   if(variant==='resident')await page.evaluate(()=>walk.furnitureQA.request())
   else await page.keyboard.down('e')
   await at(ms+50)
   if(variant!=='resident')await page.keyboard.up('e')
  }
  await press(100)
  await at(500)
  if(variant==='move'||variant==='pane'){
   if(variant==='move')await page.keyboard.down('w')
   else await page.evaluate(()=>walk.furnitureQA.obstacle('pane'))
   const stop=results[variant]=await at(510)
   if(variant==='move')await page.keyboard.up('w')
   assert(!stop.seat&&stop.trace.some(t=>t.event==='cancel'&&t.time===510))
   continue
  }
  const hit=await at(650)
  assert(hit.seat&&hit.trace.some(t=>t.event==='contact'&&t.time===650))
  assert((await at(850)).trace.some(t=>t.event==='finish'&&t.time===850))
  await at(1100)
  if(variant==='return')await page.evaluate(()=>walk.furnitureQA.obstacle('return'))
  await press(1200)
  if(variant==='return'){
   assert((await at(1700)).seat)
   await page.evaluate(()=>walk.furnitureQA.obstacle('open'))
   await press(1800)
  }
  const end=variant==='return'?2150:1550
  const result=results[variant]=await at(end)
  assert(!result.seat&&result.trace.some(t=>t.event==='vacated'&&t.time===end))
 }
 await page.evaluate(()=>{
  const w=walk
  w.furnitureQA.reset()
  w.p.teleport(-390.091959,w.rooms.active.y,71.183208,1.9173197024)
  w.chase.place(1.9173197024,.14)
  w.update(0,true);w.render()
 })
 writeFileSync(join(out,'legacy.json'),JSON.stringify(results))
}
