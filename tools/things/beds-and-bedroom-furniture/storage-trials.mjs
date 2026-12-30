import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {variants} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
export async function run(page,n,out){
 await page.evaluate(async()=>{
   const w=walk
   await w.go(-392,73,0,.3)
   const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='RSH'),1)
   await r.ready;w.rooms.enter(r);w.p.teleport(-392.5,r.y,73,.73463);w.update(0,true)
 })
 await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate'))
 const call=(method,...args)=>page.evaluate(([method,...args])=>window.bedroomFurnitureQA[method](...args),[method,...args])
 const at=async t=>{await call('advanceTo',t);return call('inspect')}
 async function snap(name,...views){
   for(const v of views){
     const {image}=await call('capture',v)
     writeFileSync(out+'/'+name+'-'+v+'.jpg',Buffer.from(image.split(',')[1],'base64'))
   }
 }
 if(n===4){
   for(const stop of [false,true]){
     await page.evaluate(async()=>{
       const w=walk,f=w.furnitureQA
       f.reset();w.p.teleport(-379.51147,w.rooms.active.y,81.553753,-.836163)
       w.chase.place(-.836163,.23);w.update(0,true);await f.stage('drawer');f.record()
     })
     const tick=t=>page.evaluate(t=>{const f=walk.furnitureQA;f.advanceTo(t)
       if([0,550,750,950,1250,1950,2150,2350].includes(t))f.record()
       return f.snapshot()},t)
     async function press(t){await tick(t);await page.keyboard.down('e');await tick(t+50);await page.keyboard.up('e')}
     await tick(0);await press(100);assert((await tick(550)).trace.some(e=>e.event==='contact'&&e.time===550))
     assert.equal((await tick(750)).state.fraction,.5)
     if(stop)await page.evaluate(()=>walk.furnitureQA.obstacle('stop'))
     const miss=await tick(760),end=await tick(950)
     assert.equal(end.state.fraction,stop?.5:1);assert.equal(!!end.accessible,!stop)
     assert(!(await tick(1250)).busy)
     if(stop){await tick(1400);await page.evaluate(()=>walk.furnitureQA.obstacle('open'))}
     await press(1500)
     await tick(1950);const final=await tick(stop?2150:2350)
     writeFileSync(out+'/control-'+stop+'.json',JSON.stringify({miss,end,final}))
     assert.equal(final.state.fraction,stop?1:0)
   }
   await page.evaluate(()=>walk.furnitureQA.reset())
   for(const key of ['dresser','mirror','wardrobe','chest','stand','captain','day','vanity','day-raised','captain-raised','shelf','low']){
     console.log('loading',key)
     const {points}=await call('fixture',key,1,true,key==='dresser')
     let t=0
     for(const {id} of points.filter(p=>p.motion).reverse()){
       const advance=async ms=>(await at(t+ms)).parts[id]
       await advance(100);assert(await call('request','P',id))
       assert.equal((await advance(750)).fraction,.5)
       await call('fault',{blocked:true});assert(!(await advance(760)).access)
       await advance(1400);await call('fault',{blocked:false})
       await advance(1500);assert(await call('request','P',id))
       assert((await advance(2150)).access)
       if(!t)await snap(key,'wide',key==='dresser'?'drawer':'normal')
       await advance(2500);assert(await call('request','P',id))
       assert.equal((await advance(3350)).fraction,0)
       await advance(3700);assert(await call('request','P',id));assert((await advance(4550)).access)
       await advance(5100);assert(await call('request','P',id))
       await advance(5500);await call('fault',{hand:true})
       assert.equal((await advance(5650)).fraction,1);await call('fault',{hand:false})
       await advance(5900);assert(await call('request','P',id));await advance(7100)
       t+=7200
     }
     writeFileSync(out+'/'+key+'.json',JSON.stringify(await call('inspect')))
   }
   await call('fixture','mirror')
   for(const ms of [0,250,500]){await at(ms);await call('student',-.06+.3*ms/500);await snap('student'+ms,'eye')}
   await at(600);assert(await call('request','P','left'))
   for(const ms of [1250,1450]){await at(ms);await snap('door'+ms,'eye','wide')}
   await at(1800);assert(await call('request','P','left'));await at(3000)
   await snap('before-break','eye')
   assert.equal((await call('breakPart','glass')).status,'accepted')
   await snap('after-break','eye')
   assert(await call('request','P','right'));await at(3900);await snap('broken','wide')
 }
 if(n===5){
   await call('fixture','dresser',1,true,true);await at(100);assert(await call('request','P','drawer2'))
   const ids=(await at(1300)).parts.drawer2.items
   assert.equal(ids.length,3);assert(!await call('transfer','P','drawer2',ids[0]))
   await at(1400);assert(await call('transfer','P','drawer2',ids[2]))
   assert.equal((await at(1850)).gross,50700);await snap('take','drawer','wide')
   await at(2100);assert(await call('transfer','P','drawer2',ids[2],true))
   assert.equal((await at(2550)).gross,51050)
   await at(3000);await call('reload')
   assert.deepEqual((await call('inspect')).parts.drawer2.items,ids);await snap('returned','drawer','wide')
 }
 if(n===6){
   await call('fixture','wide');await at(100)
   assert(await call('request','P','west'));assert(await call('request','R2','east'))
   await at(1989);assert.equal((await call('breakPart','frame')).status,'accepted')
   assert.equal((await at(2200)).actors.length,0)
   await call('fixture','chest');await at(100);assert(await call('request','P','drawer2'))
   await at(750);await call('fault',{blocked:true});await at(1300);await call('reload')
   assert.equal((await call('inspect')).parts.drawer2.fraction,.5);await snap('restore','drawer','wide')
   assert(await call('request','P','drawer2'));assert((await at(650)).parts.drawer2.access)
   await at(3000)
   const lifecycle=await page.evaluate(async()=>{
     const f=window.bedroomFurnitureQA,original=window.fetch
     let release,started
     const wait=new Promise(r=>release=r),loading=new Promise(r=>started=r)
     window.fetch=async(url,options)=>{
       if(String(url).endsWith('/stand/bed.json')){
         const result=await original(url);started();await wait;return result
       }
       return original(url,options)
     }
     try{
       const old=f.fixture('stand').then(()=>false,e=>e.name==='AbortError')
       await loading;f.dispose();await f.fixture('chest');f.advanceTo(3100)
       f.advanceTo(3200);release()
       const stopped=await old,live=f.stats()
       f.dispose();return {stopped,live,final:f.stats()}
     }finally{release();window.fetch=original}
   })
   writeFileSync(out+'/lifecycle.json',JSON.stringify(lifecycle))
   assert(lifecycle.stopped);assert.equal(lifecycle.live.tickets,1);assert.equal(lifecycle.final.tickets,0)
 }
 await call('dispose')
}
