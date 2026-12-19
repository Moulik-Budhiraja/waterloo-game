import assert from 'node:assert/strict'
export async function liveCase(n,page,snap,capture){
  const button=name=>page.getByRole('button',{name,exact:true})
  const tick=dt=>page.evaluate(dt=>{walk.update(dt);walk.render()},dt)
  const read=()=>page.evaluate(()=>{
    const w=walk,c=w.city,s=w.transit.shift,q=w.clockQA,r=q.live().now()
    return {instant:r.instant,day:c.workDay(),weekday:c.devices.day(),minute:c.clock(),sun:Math.round(w.waterloo.value.sunset),
      sky:w.waterloo.value.day,room:w.gfx.air.localDate.day,phase:r.phase,service:s.now,bus:s.connection(),
      phone:c.panel.querySelector('time')?.textContent,term:c.state.data.learning?.now,
      commits:q.history().filter(x=>x.reason==='course').length}
  })
  const E=Date.parse('2026-12-17T14:59:59Z')
  await page.evaluate(()=>{walk.clockQA.live()})
  assert.equal((await read()).instant,E)
  if(String(n).startsWith('6')||String(n).startsWith('7')){
    await page.keyboard.press('p')
    await button('Timetable').click()
    await button('Enrol').click()
    await capture('phone')
    const b=await button('Wait to tomorrow · 10:00').boundingBox()
    await page.mouse.move(b.x+b.width/2,b.y+b.height/2)
    await tick(1/30);await page.mouse.down()
    await tick(1/30);await snap(n+'-hold')
    assert.equal((await read()).commits,0)
    if(n==='6off')await page.mouse.move(1,1)
    if(n==='6close')await page.keyboard.press('Escape')
    if(n==='6busy')await page.evaluate(()=>{walk.city.otherDuty=()=>true})
    if(n==='7journal'||n==='7home')await page.evaluate(n=>{
      const write=Storage.prototype.setItem
      window.restore=()=>{Storage.prototype.setItem=write}
      const key=n==='7journal'?'waterloo.thing.1.game-clock':'waterloo.households.v1'
      Storage.prototype.setItem=function(k,v){if(k===key)throw Error('denied');return write.call(this,k,v)}
    },n)
    await tick(1/30);await page.mouse.up()
    const r=await read()
    console.log(n,r)
    await snap(n+'-release')
    if(String(n).startsWith('6')&&n!==6){
      assert.equal(r.day,20804);assert.equal(r.commits,0)
      return r
    }
    assert.deepEqual([r.instant-E,r.day,r.weekday,r.minute,r.sky,r.room,r.phase,r.service,r.bus.id,r.bus.time,r.phone,r.term,r.commits,r.sun],
      [86401000,20805,5,600,18,18,'exams',36000,4235945,37080,'10:00',29959800,1,1008])
    assert.match(await page.locator('#phonePanel').innerText(),/12-18/)
    assert(await page.evaluate(()=>walk.transit.trains.some(t=>t.run.call?.[0]===127&&t.run.call[2]===36000)))
    if(String(n).startsWith('7')){
      const bytes=()=>page.evaluate(()=>['waterloo.thing.1.game-clock','waterloo.city.1','waterloo.households.v1'].map(k=>JSON.parse(localStorage.getItem(k))))
      let [clock,city,home]=await bytes()
      if(n==='7journal'){
        assert(!clock?.data.receipts.length)
        assert.equal(city.learning.now,29958359)
        await page.evaluate(()=>{window.restore();walk.things.flush()})
        ;[clock,city,home]=await bytes()
      }
      assert.equal(clock.data.receipts.length,1)
      assert.equal(city.learning.now,29959800)
      if(n==='7home')assert(clock.data.journal&&home?.clockTransaction!==clock.data.transaction)
      else assert.equal(home.clockTransaction,clock.data.transaction)
      await page.reload()
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
      await page.evaluate(async()=>{await walk.go(165.0124,-371.311,1.4,.16);walk.update(0,true);walk.render()})
      assert.equal((await read()).instant,r.instant)
      await page.evaluate(async()=>{
        const fetch=window.fetch
        try{
          let release
          window.fetch=()=>new Promise(resolve=>{release=resolve})
          const pending=walk.waterloo.refresh()
          await Promise.resolve()
          release(Response.json({clock:Date.parse('2026-12-17T14:59:59Z'),report:null}))
          await pending
        }finally{window.fetch=fetch}
      })
      assert.equal((await read()).sky,18)
      const [again,d,h]=await bytes()
      assert.equal(again.data.receipts.length,1)
      assert.equal(h.clockTransaction,clock.data.transaction)
      assert.deepEqual([d.history,d.cash],[city.history,city.cash])
    }
    return r
  }
  if(n===8||n==='8pin'){
    await page.keyboard.press('m')
    await page.locator('#conditions').click()
    await page.evaluate(()=>{window.at+=61000;walk.waterloo.tick()})
    assert.equal((await read()).minute,599+59/60)
    await snap(n+'-map')
    if(n===8)await page.locator('#dusk').click()
    await page.locator('#timeOfDay').evaluate(b=>{b.value='600';b.dispatchEvent(new Event('input'))})
    await snap(n+'-selection')
    await page.evaluate(()=>{window.at-=61000})
    if(n===8)await page.locator('#autoClock').click()
    await page.locator('#resume').click()
    if(n===8){
      assert.equal((await read()).instant,E)
      await tick(1)
      assert.equal((await read()).instant,E+1000)
    }else{
      assert.equal((await read()).instant,E+1000)
      await tick(1)
      assert.equal((await read()).instant,E+1000)
      await page.evaluate(()=>{const w=walk.waterloo;for(const sky of ['Snow','Clear'])w.set({...w.choice,sky},false)})
      assert.equal((await read()).instant,E+1000)
      await page.evaluate(()=>walk.clockQA.unpin())
    }
    for(const k of ['hidden','lift','travel','snap','render']){
      await page.evaluate(k=>{
        const q=walk.clockQA
        q.gate(k,true);window.at+=1000
        if(k==='render')walk.render()
        else walk.update(1,k==='snap')
        q.gate(k,false)
      },k)
      assert.equal((await read()).instant,E+1000)
    }
    return read()
  }
  if(n==='8duty'){
    for(const seconds of [45,135,135]){
      await page.evaluate(t=>walk.clockQA.sampleDuty(t),seconds)
      assert.equal((await read()).minute,480+seconds/60)
    }
    await page.evaluate(()=>walk.clockQA.setDuty(false))
    assert.equal((await read()).instant,E+90000)
    return read()
  }
  if(n===9||n==='9split'){
    const result=await page.evaluate(split=>{
      const q=walk.clockQA,c=q.live(),target=Date.parse('2026-12-18T15:00Z')
      q.seedOwners({shift:true,home:true,stock:true,picnic:true})
      const request={owner:'test',id:'wait',reason:'wait',untilMs:target}
      const plan=c.preview(request)
      if(plan.status!=='complete')throw Error(JSON.stringify(plan))
      const times=split?[...new Set([...plan.crossed.map(e=>e.instant),target])]:[target]
      const effects=[]
      for(const untilMs of times){
        const r=c.skip({...request,id:String(untilMs),untilMs})
        if(r.status!=='complete')throw Error(JSON.stringify(r))
        effects.push(...r.crossed.map(e=>[e.id,e.instant]))
      }
      const d=walk.city.state.data,h=walk.homes.s
      return {effects,shift:d.employment,home:[h.phase,h.revision],picnic:d.picnic,stock:d.supply,history:d.history,
        next:c.preview({...request,id:'next',durationMs:7200000,untilMs:undefined}).crossed.map(e=>[e.id,e.instant])}
    },n==='9split')
    assert.equal(result.shift.misses,1)
    assert.deepEqual(result.home,['retry',2])
    assert.equal(result.picnic.checked,true)
    assert.equal(result.picnic.permit,'released')
    assert.equal(result.stock.minute,1)
    for(const id of ['shift-855','shift-860','household-1022','household-1027','picnic-1020','picnic-1230','picnic-1980'])
      assert.equal(result.effects.filter(([name])=>name===id).length,1,id)
    await page.evaluate(()=>walk.update(0,true))
    return result
  }
  throw Error('Unknown case '+n)
}
