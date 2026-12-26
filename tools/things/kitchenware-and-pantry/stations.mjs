import assert from 'node:assert/strict'
export async function stations({page,record,home,qa}){
 const press=()=>page.keyboard.press('e')
 const stage=async(kind,empty=false)=>{
  await home()
  await page.evaluate(async({kind,empty})=>{
   const w=walk
   w.p.teleport(-379.51147,w.rooms.active.y,81.553753,-.836163)
   w.chase.place(-.836163,.23);w.update(0,true)
   await w.furnitureQA.stage(kind,empty)
  },{kind,empty})
 }
 const times=(s,event)=>s.trace.filter(e=>e.event===event).map(e=>e.time)
 await stage('fridge')
 const first=await record('cold',100)
 await press()
 for(const t of [550,950,1250])await record('cold',t)
 const open=await record('cold',1400,true)
 assert(open.accessible&&!open.held)
 assert.equal(open.id,first.id)
 await press()
 for(const t of [1850,2000,2100])assert.equal((await record('cold',t,true)).held,first.id)
 await page.evaluate(()=>walk.furnitureQA.nextRange())
 await record('range',2200,true)
 await page.mouse.click(480,270)
 for(const t of [2734,3250])assert.equal((await record('range',t)).id,first.id)
 await press()
 assert((await record('range',3700)).state.on)
 await record('range',8020)
 const meal=await record('range',8400)
 assert(meal.steam&&!meal.held&&meal.food==='meal'&&meal.id!==first.id)
 assert.deepEqual(times(meal,'contact'),[550,1850,2734,3700])
 assert.deepEqual(times(meal,'commit'),[950,1850,2734,3700])
 assert.deepEqual(times(meal,'finish').slice(0,2),[1250,2000])
 assert.deepEqual(times(meal,'mealReady'),[8020])
 for(const mode of ['pull','covered','pane']){
  await stage('drawer',mode!=='pull')
  if(mode!=='pull')await qa('stage','drawer')
  const check=async ms=>{
   if(mode!=='pull'){
    const f=await page.evaluate(ms=>{const q=walk.furnitureQA;q.advanceTo(ms);return q.snapshot().state.fraction},ms)
    const tray=await qa('slide',f,mode==='pane')
    assert.equal(tray.exposed.length,mode==='covered'&&f===1?4:0)
   }
   return record(mode,ms)
  }
  await check(100);await press()
  assert.equal((await check(750)).state.fraction,.5)
  await page.evaluate(()=>walk.furnitureQA.obstacle('stop'))
  const stopped=await check(1250)
  assert(!stopped.accessible&&stopped.state.fraction===.5)
  assert.deepEqual(times(stopped,'miss'),[760])
  await page.evaluate(()=>walk.furnitureQA.obstacle('open'))
  await check(1500);await press()
  assert((await check(2150)).accessible)
  const done=await check(2650)
  assert.deepEqual(times(done,'finish').slice(-1),[2450])
 }
 await home()
}
