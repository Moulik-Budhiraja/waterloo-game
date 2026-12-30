import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
export async function exercise({page,record,stage,take,out,log,save}){
 const qa=(key,...args)=>page.evaluate(([k,...a])=>walk.pantryQA[k](...a),[key,...args])
 const home=async()=>{await qa('reset');await page.evaluate(()=>walk.furnitureQA.reset());await record('home',0)}
 const shelf=async()=>{
  await home();await stage('fridge')
  await page.evaluate(()=>{
   walk.p.teleport(-379.582342,3.099,81.206763,-.836163)
   walk.chase.place(-.836163,.52);walk.update(0,true)
  })
 }
 async function advance(ms){
  await page.evaluate(ms=>{
   const w=walk,end=window.start+ms/1000
   while(end-w.p.elapsed>1e-8){
    const before=w.p.elapsed
    w.update(Math.min(.01,end-before))
    if(w.p.elapsed<=before)throw Error('clock')
   }
  },ms)
 }
 async function shot(mode,ms){
  await advance(ms)
  const {images,...row}=await page.evaluate(()=>{
   const w=walk,c=w.chase.camera,old=c.clone(),images=[],state=w.pantryQA.grip()
   try{
    for(const view of ['chase','wide','grip']){
     if(view==='wide'){
      c.fov=55;c.position.set(-382.157532,5.499,81.264962);c.lookAt(-378.769394,4.559,80.883438)
     }
     if(view==='grip'){
      const target=c.position.clone().fromArray(state.position);target.y+=.055
      c.position.copy(target);c.position.x+=.21;c.position.y+=.26;c.position.z+=.49
      c.lookAt(target);c.fov=40;c.near=.01
     }
     c.updateProjectionMatrix();c.updateMatrixWorld();w.render()
     images.push(w.renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1])
    }
   }finally{c.copy(old);c.updateMatrixWorld()}
   return {images,state}
  })
  for(const [i,data] of images.entries())writeFileSync(join(out,mode+'-'+ms+'-'+i+'.jpg'),Buffer.from(data,'base64'))
  log.push({mode,ms,...row});save()
  console.log(mode,ms,row.state.winner,row.state.events.map(e=>[e.time,e.type,e.reason]),row.state.fit)
  return row.state
 }
 const times=s=>s.events.filter(e=>!['ready','unavailable'].includes(e.type)).map(e=>[e.time,e.type])
 const expected=[[100,'begin'],[680,'fit'],[680,'contact'],[680,'commit'],[680,'attach'],[1220,'finish']]
 for(const mode of ['own','borrow','deny','take','held','touch','move','miss','occupied','pane','level','retry']){
  await shelf()
  await take('tin-1',0)
  await qa('loose',mode)
  await page.evaluate(()=>{walk.update(0,true);window.start=walk.p.elapsed})
  const first=await shot(mode,100)
  if(mode==='touch')await qa('touch')
  else if(mode==='held'){
   await page.keyboard.down('e');await advance(200);await page.keyboard.down('e')
  }else await page.keyboard.press('e')
  if(['deny','occupied','pane','level'].includes(mode)){
   const refused=await shot(mode,1220)
   assert(!refused.holder&&!refused.thefts?.length)
   assert.deepEqual(refused.place,first.place)
   assert(!times(refused).some(([,e])=>e==='commit'))
   continue
  }
  await advance(679)
  assert(!(await qa('grip')).holder)
  if(mode==='move'||mode==='miss'){
   if(mode==='move')await page.keyboard.down('w')
   else await qa('fault')
   const stopped=await shot(mode,680)
   if(mode==='move')await page.keyboard.up('w')
   const done=await shot(mode,780)
   assert(!done.holder&&!stopped.holder)
   assert.deepEqual(times(done).map(v=>v[1]),['begin',mode==='move'?'cancel':'miss','finish'])
   assert.equal(times(done)[2][0]-times(done)[1][0],100)
   continue
  }
  const contact=await shot(mode,680)
  assert.equal(contact.holder,'player')
  assert.equal(contact.owner,first.owner)
  if(mode==='own'){
   const lift=await shot(mode,860),clear=await shot(mode,980)
   assert(Math.abs(lift.position[1]-first.position[1]-.02)<.001)
   assert(Math.hypot(clear.position[0]-first.position[0],clear.position[2]-first.position[2])>.16)
   for(const s of [contact,lift,clear])assert(s.fit.status==='fit'&&s.fit.position<=.005&&s.fit.angle<=.05236&&s.fit.gap>=-.002)
  }
  const held=await shot(mode,mode==='held'?1400:1220)
  if(mode==='held')await page.keyboard.up('e')
  assert.deepEqual(times(held),expected)
  assert.deepEqual(held.held,[first.id])
  assert.equal(held.thefts?.length??0,Number(mode==='take'))
  if(['own','borrow','take'].includes(mode)){
   await record('home',0)
   await page.evaluate(()=>{walk.p.teleport(-379.582342,3.099,81.206763,-.836163);walk.update(0,true)})
   const restored=await qa('reload')
   assert.equal(restored.owner,first.owner)
   assert.deepEqual(restored.held,[first.id])
   assert.equal(restored.thefts?.length??0,Number(mode==='take'))
   await shot(mode,1250)
  }
 }
 await home()
 const row=await qa('contained')
 assert.equal(row.load.row.mass,1329);assert.equal(row.load.row.volume,1940736)
 assert.equal(row.unit.place.slot,'right')
 log.push(row)
 for(const [minute,condition] of [[29,'fresh'],[30,'fading'],[60,'spent']]){
  await shelf()
  const sample=await take('takeout-1',100,minute)
  assert.equal(sample.aged.condition,condition)
  assert.equal(sample.aged.age,minute+60)
 }
 await shelf()
 await take('rice-1',100)
 const key='rice-1',id='test',receipt={key,id,cut:1}
 for(const t of [100,200]){
  await qa('advanceTo',t)
  const bag=await qa('dryPortions',key,id,receipt)
  assert.equal(bag.left,9);assert.equal(bag.gross,920)
  log.push({t,bag})
 }
 const full=await qa('dryPortions',key,id)
 assert.equal(full.status,'unsupported');assert.equal(full.gross,1020)
 for(const reject of [false,true]){
  const result=await qa('recovery',reject)
  assert.deepEqual(result,{events:[1],live:1,leases:0})
  log.push({reject,result})
 }
 await (await import('./stations.mjs')).stations({page,record,home,qa})
 await shelf()
}
