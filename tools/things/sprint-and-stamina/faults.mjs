import assert from 'node:assert/strict'
export async function faults(args){
  const {page,save,near,reset,sample,down,up,seed,state}=args
  await reset('fault');await seed(174)
  await page.evaluate(()=>{
    walk.things.flush()
    const set=Storage.prototype.setItem
    window.restore=()=>Storage.prototype.setItem=set
    Storage.prototype.setItem=function(k,v){
      if(k==='waterloo.thing.1.sprint-and-stamina')throw Error('Injected refusal')
      return set.call(this,k,v)
    }
  })
  await down('Shift','w');await sample('point',.3);await sample('stop',.7);await up('Shift','w');await sample('pending',.2)
  const v=await state();save('pending',v);assert.equal(v.storage.status,'pending');assert.equal(v.gains,1)
  const old=await page.evaluate(()=>{
    const before=JSON.parse(localStorage.getItem('waterloo.thing.1.sprint-and-stamina'))
    restore();walk.things.flush()
    const s=walk.staminaTest,h=s.bind('melee-punching','combat'),t=s.receipt()
    s.restart()
    walk.staminaTest.clock(.1)
    return {before,stale:s.faults(),receipt:h.spend('punch',t)}
  })
  save('stale',old);near(old.before.data.practiceMetres,174);assert(old.receipt.reason)
  assert.deepEqual(old.stale,[false,false,false])
  const fresh=await state();save('fresh',fresh);near(fresh.current,101);near(fresh.storage.record.data.practiceMetres,179.95)
  assert.equal(fresh.hud,2);assert(!fresh.requests&&!fresh.gate)
  await sample('fresh')
  await reset('cycles')
  for(const pose of ['still','empty']){
    if(pose==='empty'){
      await page.evaluate(()=>walk.staminaTest.reset(0))
      await sample('peak',.35)
    }
    for(const wide of [false,true]){
      const dom=await page.evaluate(w=>{
        const c=walk.controllerTest,read=()=>document.querySelector('[data-gauge="stamina"]')?.outerHTML
        c.record(w)
        const before=read()
        c.compare(w)
        return before===read()
      },wide)
      assert(dom)
    }
    const comparison=await page.evaluate(()=>{
      const s=walk.staminaTest,c=walk.controllerTest
      function draw(w){
        c.record(w)
        const {render,memory}=walk.renderer.info
        return [render.calls,render.triangles,memory.textures]
      }
      const eyes=[false,true]
      const start=s.read().sequence
      const views=eyes.map(w=>{draw(w);return {compare:c.compare(w),active:draw(w)}})
      const events=s.read().sequence-start
      s.detach()
      for(const [i,w] of eyes.entries())views[i].off=draw(w)
      s.restart()
      return {events,views}
    })
    save(pose,comparison)
    assert.equal(comparison.events,0)
    for(const {active,off,compare} of comparison.views){
      assert.deepEqual(active,off);assert.equal(compare.max+compare.events,0);assert(compare.lit)
    }
  }
  const cycles=await page.evaluate(()=>{
    const s=walk.staminaTest
    let failed=false
    try{s.restart(true)}catch(e){failed=e.message==='Injected after cap'}
    const clean=!walk.staminaTest&&s.read().observers===0
    s.restart()
    for(let i=0;i<100;i++){
      const old=walk.staminaTest
      old.restart()
      if(old.read().observers)throw Error('Stale listeners')
    }
    return {failed,clean,...walk.staminaTest.handles()}
  })
  save('cycles',cycles);assert(cycles.failed&&cycles.clean&&cycles.hud===2&&cycles.voices<=1)
  await reset('after-failure');await down('Shift','w');near((await sample('sprint',1)).current,80);await up('Shift','w')
  await (await import('./reload.mjs')).reload(args)
}
