import assert from 'node:assert/strict'
import {close} from './audit.mjs'

export async function breaches({visit,call,run,observed,save,trace,output,include,smoke,page,load}){
  const ok=r=>assert.equal(r?.status,'committed',JSON.stringify(r))
  const part=async(name,key)=>(await call('receipts'))[name].parts[key]
  for(const stock of ['wood','steel']){
    if(!include(stock))continue
    const cut={stock,locked:true}
    const start=await visit(0,cut)
    trace[stock]=start
    await save(stock+'-zero',0,true)
    const n=stock==='wood'?4:7
    for(let i=1;i<=n;i++){
      await call('advance',i)
      const answer=await call('blow','kick','main',.432,1,30)
      ok(answer)
      const strike=await part('surround','strike')
      console.log(stock,i,strike.cp,answer)
      assert.equal(strike.cp,Math.max(0,100-i*(stock==='wood'?30:15)))
      if(i===n){
        assert.deepEqual(await call('replay'),answer)
        const immediate=await call('inspect')
        assert.equal(immediate.audio.incidents,n)
        assert.equal(immediate.events.filter(e=>e.event==='forced').length,1)
        assert.equal((await call('receipts')).surround.releases.length,1)
      }else{
        const label=i===n-1?'failing':'strike-'+i
        close((await observed(stock+'-'+label,i,0,true)).leaves.main.q,0)
      }
    }
    const result=await observed(stock+'-forced',n+.48,0,true)
    close(result.leaves.main.q,1)
    assert(result.leaves.main.breached)
    assert((await call('probe')).clear)
    const reload=await call('archive')
    await visit(3)
    const returned=await visit(0,{...cut,reload})
    close(returned.start.leaves.main.q,1)
    assert.equal((await part('surround','strike')).cp,0)
    await save(stock+'-return',0)
    const again=await call('archive')
    await call('restore')
    await load(true)
    trace[stock+'-reload']=await visit(0,{...cut,reload:again})
    const restored=trace[stock+'-reload'].start
    close(restored.leaves.main.q,1);assert(restored.leaves.main.breached)
    assert.equal(restored.audio.incidents,0)
    assert.equal((await part('surround','strike')).cp,0)
    await save(stock+'-reload',0)
    const repair=(phase,job)=>call('repair','surround','strike',phase,job)
    for(const phase of ['booked','working','cancelled'])ok(await repair(phase,'interrupted'))
    assert.equal((await repair('finished','interrupted')).reason,'job')
    for(const phase of ['booked','working'])ok(await repair(phase,'replacement'))
    await call('advance',1);await call('threshold',true)
    assert.equal((await repair('finished','replacement')).reason,'occupied')
    assert.equal((await part('surround','strike')).cp,0)
    await observed(stock+'-occupied',1)
    await call('threshold',false);await call('advance',2)
    const answer=await call('replay');ok(answer);assert.deepEqual(await call('replay'),answer)
    const replaced=await observed(stock+'-replaced',2,0,true)
    assert.equal((await part('surround','strike')).cp,100)
    assert.equal((await call('receipts')).surround.shapes.filter(s=>s.startsWith('strike/')).length,2)
    assert.equal(replaced.bodies,start.start.bodies)
    assert(!replaced.leaves.main.breached)
    output('trace',trace)
  }
  for(const mode of ['ordinary','laminated','miss']){
    if(!include(mode))continue
    const input={stock:'lobby',locked:true,laminated:mode==='laminated'}
    await visit(2,input);await save(mode+'-zero',2,true)
    await call('advance',1)
    const answer=await call('blow','fist','main',mode==='miss'?2:0,1.40,20)
    if(mode==='miss')assert.equal(answer.status,'miss')
    else ok(answer)
    const state=await observed(mode,1,2,true),broken=mode==='ordinary'
    const light=await part('main','pane')
    console.log(mode,light.cp,state.hp,state.audio)
    assert.equal(light.cp,broken?0:mode==='laminated'?50:100)
    assert.equal(state.hp,broken?95:100);assert(state.leaves.main.locked)
    for(const [name,h,solid] of [['main',1.4,!broken],['other',1.4,true],['main',.09,true],['main',1.05,true]]){
      const casts=await call('along',name,0,h)
      assert.equal(!!casts.rays.length,solid);assert.equal(!!casts.sweeps.length,solid)
      trace[mode+'-'+name+'-'+h]=casts
    }
    if(broken){
      close(state.leaves.main.mass,16)
      if(include('cost')&&!smoke){
        const cost=await run(()=>{
          const batches=exteriorDoorsQA.shell(),visible=batches.map(mesh=>mesh.visible)
          const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),pairs=[]
          function sample(enabled){
            batches.forEach((mesh,i)=>mesh.visible=enabled&&visible[i])
            const start=performance.now()
            walk.render();gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
            const ms=performance.now()-start,{calls,triangles}=walk.info()
            if(gl.isContextLost())throw Error('Lost renderer')
            return {calls,triangles,ms}
          }
          try{
            for(let i=-5;i<20;i++){
              const pair=i%2?[sample(true),sample(false)].reverse():[sample(false),sample(true)]
              if(i>=0)pairs.push(pair)
            }
            return {pairs,colour:batches.filter((_,i)=>visible[i]).map(m=>({
              name:m.name,triangles:m.geometry.drawRange.count/3,shadow:m.castShadow
            }))}
          }finally{batches.forEach((mesh,i)=>mesh.visible=visible[i])}
        })
        output('cost',cost)
        assert(cost.colour.length<=6&&cost.colour.reduce((n,b)=>n+b.triangles,0)<=4000)
      }
      assert(!state.parts.includes('pane'))
      assert.equal(state.audio.incidents,1)
      const takeover=await call('takeover','main')
      assert.deepEqual(takeover.events,['impact'])
      assert.equal(takeover.after.registered,takeover.before.registered)
      trace.takeover=takeover
    }
  }
  if(include('inventory')){
    const cases=[
      ['wood',0,{},'main','hinges'],
      ['steel',0,{insert:'rectangle',sides:2,head:true},'surround','left-pane'],
      ['storm',0,{stock:'wood',storm:true},'storm','pane'],
      ['patio',1,{},'main','pane'],
      ['french',1,{grid:true},'main','pane'],
      ['sectional',1,{glazed:true},'joint-2','skin'],
      ['rolling',1,{},'joint-8','slat'],
      ['service',3,{glazed:true},'main','pane'],
      ['shop',3,{legacy:true},'main','pane'],
      ['lobby',2,{},'main','bar'],
      ['sensor',2,{},'other','pane']
    ]
    let last=-1
    const visits=['house','garage','lobby','shop']
    for(const [stock,index,patch,member,partName] of cases){
      const params={stock,locked:true,...patch}
      if(index===last)await call('reset',{...params,visit:visits[index]})
      else await visit(index,params)
      last=index
      const label='remove-'+stock
      await save(label+'-zero',index)
      const effect=await call('effect',member==='surround'?'main':member)
      if(!smoke)assert.equal(effect.registered,1,stock)
      await call('advance',2)
      ok(await call('part',member,partName))
      const atTwo=await part(member,partName)
      if(atTwo.material==='steel'){
        assert.equal(atTwo.cp,50)
        await save(label+'-marked',index,true)
        await call('advance',3);ok(await call('part',member,partName))
      }
      const after=(await call('receipts'))[member]
      assert.equal(after.parts[partName].cp,0)
      assert.equal(after.releases.length,1)
      assert(!after.shapes.some(s=>s===partName||s.startsWith(partName+'/')))
      const result=await call('inspect')
      if(stock==='shop'){
        assert(!result.parts.includes('pane'));assert.equal(result.legacy.children,2)
        assert.equal(result.kitPose.revision,result.leaves.main.revision)
      }
      trace[label]={after,result,effect}
      console.log(label,result.draws,result.triangles,effect)
      output('trace',trace)
      await save(label,index,true)
    }
  }
  if(include('jam')){
    await visit(1,{stock:'sectional'})
    ok(await call('command','switch'))
    await call('advance',2)
    ok(await call('part','surround','drive',152))
    const hold=await observed('jam',4,1,true)
    close(hold.leaves.main.q,.25)
    assert.equal((await call('command','switch')).reason,'jammed')
    const work=(phase,job)=>call('repair','surround','drive',phase,job,false,1)
    for(const phase of ['booked','working','cancelled'])ok(await work(phase,'aborted'))
    assert.equal((await part('surround','drive')).cp,24)
    for(const phase of ['booked','working','finished'])ok(await work(phase,'repair'))
    assert.equal((await part('surround','drive')).cp,25)
    close((await call('advance',5)).leaves.main.q,.25)
    ok(await call('command','switch'))
    close((await observed('unjammed',7,1)).leaves.main.q,0)
  }
  if(include('primary')){
    await visit(2,{stock:'lobby',locked:true,actor:true,host:true,liveDamage:true})
    await call('position',-.47,.46)
    await run(()=>{walk.update(1/60);walk.render()})
    await save('primary-before',2)
    await page.mouse.click(480,270)
    const status=await run(()=>{
      const samples=[]
      for(let i=0;i<35;i++){
        walk.update(1/60)
        if(i%3===0){
          const s=exteriorDoorsQA.inspect(),e=walk.crowd.encounters
          samples.push([i,e.swing?.connected,s.u,s.v,s.hp,exteriorDoorsQA.receipts().main.parts.pane.cp])
        }
      }
      return samples
    })
    console.log('primary',status)
    trace.primary=status;output('trace',trace)
    await save('primary-after',2,true)
    assert.equal(status.at(-1)[5],0);assert.equal(status.at(-1)[4],95)
  }
  await call('restore');await call('restore')
  trace.disposed=await call('registrations')
  assert.equal(trace.disposed.banks,0);assert.equal(trace.disposed.bodies,0)
  output('trace',trace);console.log('passed',trace.disposed)
}
