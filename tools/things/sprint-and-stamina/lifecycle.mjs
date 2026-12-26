import assert from 'node:assert/strict'
import {resolve} from 'node:path'
export async function lifecycle(args){
  const {page,out,save,near,reset,sample,down,up,state,sprint}=args
  await reset('clients')
  await down('Shift')
  const clients=await page.evaluate(()=>{
    const s=walk.staminaTest
    const off=['health-and-injury-effects','exertion-feedback','camera-feel-effects','surface-swimming','diving-and-breath','carry-heavy-objects','wall-scramble','break-free','fitness-skills'].map(owner=>s.subscribe(()=>owner))
    const h=s.bind('fitness-skills','fitness')
    window.adjust=n=>h.adjust('practice',n,s.receipt())
    window.release=()=>{for(const fn of off){fn();fn()}h.release();h.release();return s.read().observers}
    return s.read().observers
  })
  near((await sample('idle',1)).current,100);await up('Shift')
  for(const n of [1,-1]){
    await page.evaluate(n=>adjust(n),n)
    await sample('adjust'+n,1/120,120)
    const v=await state();save('adjust'+n,v);near(v.practiceMetres,n===1?175:0);near(v.maximum,n===1?101:100)
  }
  assert.equal(clients-await page.evaluate(()=>release()),9)
  for(const commit of [false,true]){
    const name=commit?'lake':'denied'
    await sprint(name,0)
    if(!commit)assert.equal(await page.evaluate(()=>walk.go(1075.7175,397.1314,3.74279,.18,false,'expired-travel')),false)
    if(commit)await page.evaluate(async()=>{
      walk.controllerTest.clear();walk.controls.clear();walk.activityTest.isolate(false)
      if(await walk.go(1075.7175,397.1314,3.74279,.18)===false)throw Error('Travel failed')
      await walk.streaming.drain();await __take.drain()
      walk.staminaTest.isolate(true)
    })
    const v=await state();save(name+'-arrival',v)
    near(v.current,80);near(v.delay,2.3);near(v.practiceMetres,5.95)
    if(commit){
      for(const frames of [0,168]){
        await page.evaluate(async n=>{
          for(let i=0;i<n;i++){__take.presentation((performance.now()+1000/60)*.06);walk.update(1/60)}
          await __take.drain()
        },frames)
        for(const wide of [false,true]){
          await page.evaluate(w=>{
            const c=walk.chase.camera,old=c.clone()
            try{if(w){c.position.set(1090,5,411);c.lookAt(1079,-7,402)}walk.render()}finally{c.copy(old);c.updateMatrixWorld()}
          },wide)
          await page.screenshot({path:resolve(out,'shore'+frames+'-'+wide+'.jpg')})
        }
      }
    }else await sample('rest',2.8)
    const after=await state();save(name+'-rested',after);near(after.current,95)
  }
  await (await import('./faults.mjs')).faults(args)
}
