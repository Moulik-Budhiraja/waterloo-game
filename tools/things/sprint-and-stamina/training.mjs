import assert from 'node:assert/strict'

export async function training({page,out,save,near,reset,sample,down,up,settle,config}){
  const seed=m=>page.evaluate(m=>walk.staminaTest.reset(undefined,false,m),m)
  const state=()=>page.evaluate(()=>{
    const s=walk.staminaTest,{current,maximum,F,R,D,practiceMetres,gate,delay,hud,requests}=s.read()
    return {current,maximum,F,R,D,practiceMetres,gate,delay,requests,held:walk.controls.keys.size,
      gains:s.trace().filter(e=>e.kind==='fitnessChanged').length,rows:hud.extensions.filter(e=>e.id==='training'),storage:s.storage(),...s.handles()}
  })
  async function sprint(name,m){
    await reset(name);await seed(m);await sample('seed')
    await down('Shift','w')
    await sample('first',.3)
    const first=await state()
    save(name+'-gain',first)
    if(m){
      assert.equal(first.gains,1);assert.equal(first.rows.length,1)
      assert.equal(first.rows[0].value.args.points,first.F)
      assert.equal(first.F,m===174?1:100);near(first.R,.3*(100+first.F))
    }
    await sample('second',.7);await up('Shift','w')
    const end=await sample('brake',.2)
    near(end.practice,Math.min(17500,m+5.95))
    return state()
  }
  await sprint('training',174)
  await page.evaluate(()=>{walk.things.flush();walk.staminaTest.restart()})
  const b=await state();save('reload',b)
  near(b.current,101);near(b.practiceMetres,179.95);assert.equal(b.held+b.gains+b.requests+b.rows.length,0)
  await sample('reloaded')
  for(const mode of ['normal','tread']){
    await reset(mode);await seed(87.5)
    const v=await page.evaluate(mode=>{
      walk.things.flush();walk.staminaTest.restart()
      return walk.staminaTest.synthetic(30,mode)
    },mode)
    save('synthetic-'+mode,v);near(v.practiceMetres,mode==='normal'?175:87.5)
    await sample('after')
  }
  await sprint('saturated',17499)
  await down('Shift','w');await sample('again',.5);await up('Shift','w')
  assert.equal((await state()).gains,1)
  for(const m of [17500,0]){
    await reset('distance'+m);await seed(m)
    let total=0
    for(const n of m?[150,10]:[5]){
      const v=await page.evaluate(n=>walk.staminaTest.synthetic(n,'sprint'),n)
      total+=v.metres;save('synthetic-'+n,v)
      near(v.current,n===150?12.5:0)
      await sample('after'+n)
    }
    near(total,m?1118.95:33.95)
    save('synthetic-distance'+m,total)
  }
  await reset('laps')
  for(const [i,f] of [14,28,42,57,71,85,100].entries()){
    const d=await page.evaluate(()=>{
      const v=walk.staminaTest.synthetic(2500/5.8,'run')
      walk.things.flush();walk.staminaTest.restart()
      return v.metres
    })
    near(d,2500)
    const v=await state();save('synthetic-lap'+i,v);assert.equal(v.F,f);near(v.practiceMetres,2500*(i+1))
    await sample('lap'+i)
  }
  await (await import('./lifecycle.mjs')).lifecycle({page,out,save,near,reset,sample,down,up,seed,state,sprint,settle,config})
}
