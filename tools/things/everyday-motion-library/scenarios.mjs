import assert from 'node:assert/strict'
export async function scenarios({page,n,pass,save,near}){
  const reset=(id,mode='')=>page.evaluate(([id,mode])=>motionCourt.extra.reset(id,mode),[id,mode])
  const advance=t=>page.evaluate(t=>motionCourt.extra.advance(t),t)
  const send=cmd=>page.evaluate(cmd=>motionCourt.extra.send(cmd),cmd)
  const fit=f=>assert(f.tracks.every(a=>a.results.length===2&&a.results.every(c=>c.status==='fit'&&c.position<=.005&&c.angle<=.05236)),JSON.stringify(f.tracks))
  const beats=(f,name)=>f.events.filter(e=>e.type==='marker'&&e.cause===name).map(e=>e.time)
  const same=(a,b)=>a.flat().forEach((x,i)=>near(x,b.flat()[i]))
  if(n===3){
    const paths={
      mowing:[0,.6,1.2,1.8,2.4],washing:[0,.4,.8,1.2,1.6],shovelling:[0,.6,.8,1.2,1.8,2,2.4],
      'walk-text':[0,.3,.6,.85,.9,1.2,1.4]}
    for(const [family,times] of Object.entries(paths)){
      let f
      const control=[]
      if(family==='walk-text'){
        await reset(family,'control')
        for(const t of times)control.push(await advance(t))
      }
      await reset(family)
      for(const [i,t] of times.entries()){
        f=await advance(t)
        assert(!f.closed,family+t+JSON.stringify(f.events))
        fit(f)
        if(family==='mowing')near(f.wrists[0][2],i%2?.405:.38)
        if(family==='washing')same(f.wrists[1],i%2?[.02,-.25,.39]:[.1,-.25,.31])
        if(family==='shovelling'&&i%3===2)same(f.wrists[0],[-.04,-.17,.34])
        if(control.length){
          assert.deepEqual(f.feet,control[i].feet)
          assert.deepEqual(f.legs,control[i].legs)
          assert.deepEqual(f.root,control[i].root)
        }
        await save(family+t,f,pass,'CWS')
      }
      if(family==='shovelling')assert.deepEqual(beats(f,'cast'),[.6,1.8])
      if(family==='walk-text'){
        assert.deepEqual(beats(f,'tap'),[.3,.9])
        assert.deepEqual(f.feet.filter(e=>e.type==='plant'&&e.time>0).map(e=>[e.side,e.time]),[['R',.3],['L',.85],['R',1.4]])
      }
    }
    for(const mode of ['pane','open','missing','far','enter']){
      const initial=await reset('walk-text',mode)
      if(mode==='missing'||mode==='far'){assert.equal(initial.refusal,mode==='far'?'unreachable':'invalid targets');continue}
      const f=await advance(mode==='enter'?.5:.3)
      assert.deepEqual(beats(f,'tap'),mode==='open'?[.3]:mode==='enter'?[.5]:[])
      assert.equal(f.closed,['pane','far'].includes(mode))
      await save(mode,f,pass)
    }
  }else{
    const initial=await reset('hug')
    assert.deepEqual(initial.resources,{leases:2,loads:1})
    for(const t of [0,.1,.11,.2,.6,.9,1.2,2.85,3.25,3.65]){
      const f=await advance(t)
      if(t===.1||t===.11)assert.equal((await send('press')).refusal,'busy')
      if(t===.2)assert.deepEqual((await send('release')).events,f.events)
      same(f.root,initial.root);same(f.partner,[17.203565,5.693282,67.239162])
      if(t===.6)same(f.tracks.map(a=>a.weight),[.9,.65])
      if(t===.9||t===1.2)fit(f)
      if(t===3.25)same(f.tracks.map(a=>a.weight),[.5,.5])
      if(t===3.65){
        assert.deepEqual(beats(f,'together'),[.9])
        assert.deepEqual(f.events.filter(e=>e.type==='marker').map(e=>e.cause),['approach','together','part','end'])
        for(const [name,count] of Object.entries({started:2,entry:2,fitted:1,released:2,finished:2}))
          assert.equal(f.events.filter(e=>e.type===name).length,count,name)
        assert(f.closed&&!f.resources.leases)
      }
      await save('pair'+t,f,pass,'CWS')
    }
    for(const mode of ['decline','withdraw','late','wall']){
      const f=await reset('hug',mode)
      if(mode==='decline'){assert.equal(f.refusal,'refused');continue}
      await advance(.9)
      const stopped=await advance(.91)
      assert(stopped.closed&&!stopped.resources.leases)
      assert.equal(beats(stopped,'together').length,Number(mode==='late'))
      assert.equal(stopped.events.filter(e=>e.type==='lost').length,mode==='late'?2:0)
      await save(mode,stopped,pass)
      same((await advance(1.01)).fade,[0,0])
    }
    await reset('hug')
    const saved=await advance(1.2)
    const restored=await send('restore')
    same(saved.matrices,restored.matrices)
    assert.deepEqual(beats(restored,'together'),[.9])
    await save('restored',restored,pass)
    assert((await send('remove')).refusal)
    assert.equal((await advance(1.5)).resources.leases,0)
    await send('fresh')
    const next=await advance(1.6)
    const stale=await send('stale')
    assert(!stale.closed&&stale.tracks.every(a=>a.weight>0))
    same(next.matrices,stale.matrices)
    await save('new',stale,pass)
  }
  await page.evaluate(()=>motionCourt.extra.clear())
}
