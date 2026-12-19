import assert from 'node:assert/strict'
export async function transfers(page,pose,shot,state,save){
  const A=[57.8,58.1,1.438,.084],P=[-22.71,39.35,1.54,.14],W=[1219.8,505.07,1.353,-.167]
  const count=()=>page.evaluate(()=>walk.crowd.selected.filter(q=>q.route?.tag===1).map(r=>[r.x,r.z,r.route.time]))
  const initial=await count()
  assert.equal(initial.length,1)
  const [[x,z,time]]=initial
  assert(Math.hypot(x-57.591507,z-56.089285)<.001)
  for(const absent of [false,true]){
    if(absent){
      await page.reload()
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
      await pose(A)
    }
    assert(await page.evaluate(time=>walk.streaming.revise(1,1,time),time))
    await pose(W)
    assert.deepEqual(await page.evaluate(({time,absent})=>[walk.streaming.revise(1,2,time,absent),walk.streaming.revise(1,1,time)],{time,absent}),[true,false])
    await pose(A)
    assert.deepEqual(await count(),absent?[]:initial)
  }
  await pose(W)
  const source=()=>page.evaluate(()=>{
    const w=walk
    return [w.streaming.stats().keys,w.streaming.stats().subscribers,w.rooms.active?.level,
      ...[w.phys.walls.grid,w.phys.headers.grid,w.phys.outdoor.grid,w.motors.map,w.crowd.walks.grid].map(g=>[g.cells.size,[...g.cells.values()].reduce((a,v)=>a+v.length,0)]),
      w.scene.children.length,w.site.cells.size,w.arch.live.size,w.crowd.selected.map(q=>q.id),w.info().blocked]
  })
  const baseline=await source(),history=[]
  for(const phase of ['assembly','light','terrain','shells','props','rooms','people']){
    const held=['assembly','light'].includes(phase)
    await page.evaluate(async({phase,held})=>{
      const s=walk.streaming
      s.trace.length=0
      const gate=held?s.holdRoom(phase):null
      if(!held)s.fault(phase)
      const t=s.prepare({x:-22.71,z:39.35})
      window.failed=t.commit().then(()=>false,e=>String(e))
      if(held)await Promise.race([gate,window.failed.then(e=>{throw Error('Expected hold '+e)})])
    },{phase,held})
    if(held){
      assert.deepEqual(await source(),baseline)
      await shot('held-'+phase)
      await shot('held-'+phase+'-wide',[[1224.8,5.60355,511.07],[1219.8,-3.39645,505.07]])
      await page.evaluate(()=>walk.streaming.reject())
    }
    const events=await page.evaluate(async()=>{
      const s=walk.streaming,error=await window.failed
      s.fault();await s.drain()
      return {error,events:s.trace.map(e=>e.event).filter(e=>['ready','failed'].includes(e))}
    })
    assert(events.error.includes(phase),JSON.stringify(events))
    assert.deepEqual(events.events,['failed'])
    assert.deepEqual(await source(),baseline)
    history.push(events);save('faults',history)
    await pose(P)
    const p=await state()
    assert.equal(p.screens,1);assert.equal(p.level,2)
    if(phase==='people'){
      await shot('retry');await shot('retry-wide',[[-19.7,9.2,37.9],[-24.45,8.15,38.69]])
    }
    await pose(W)
    assert.deepEqual(await source(),baseline)
  }
  await page.evaluate(async()=>{
    const s=walk.streaming,gate=s.holdRoom('assembly'),t=s.prepare({x:-22.71,z:39.35})
    await gate;t.cancel()
  })
  await pose(P)
  const before=await source()
  await page.evaluate(async()=>{walk.streaming.release();await walk.streaming.drain()})
  assert.deepEqual(await source(),before)
  assert.equal((await state()).screens,1)
}
