import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {near,verify} from './reference.mjs'
import {installPairs} from './pairs.mjs'

async function journey({id,trial}){
  const {chase,skyQA,atmosphere,renderer,controls}=walk
  const dest={x:46.24,z:44.16,yaw:.644,pitch:.19,label:'Arts Quad'}
  const previous=skyQA.record.flight,frames=[],timers=[window.setTimeout,window.clearTimeout]
  const pair=window.lightingPairs,gate=trial==='reduced'?null:skyQA.gate(trial==='reject')
  const capture=()=>window.capture.observe(0).observations[id]
  const origin=capture()
  let error,held,atGate,lastMix=-1,apex=false
  const eye=chase.camera.position
  try{
    ;[window.setTimeout,window.clearTimeout]=window.realTimers
    pair?.mode(false)
    skyQA.record.flight=(mix,redraw)=>{
      if(error)return
      try{
        const sample=atmosphere.lighting.flight(),pose=[...eye.toArray(),...chase.camera.quaternion.toArray()]
        const {sun,moonDirection,cloud,snowDepthM,instant}=walk.environmentQA.at(eye)
        const state={pose,mix,sample,local:{sun,moonDirection,cloud,snowDepthM,instant},mist:+document.body.style.getPropertyValue('--mist')}
        if(trial==='winter'){
          const auto=pair.finish()
          state.actual=auto.record.passes.map(p=>p.actual)
          if(!apex&&eye.y>414){
            pair.save('winter-apex',auto.data)
            apex=true
          }
        }else if(pair){
          const auto=pair.finish(),seed=__take.seed
          pair.mode(true)
          redraw()
          const full=pair.finish()
          if(__take.seed!==seed||pose.some((x,i)=>x!==[...eye.toArray(),...chase.camera.quaternion.toArray()][i]))
            throw Error('Flight redraw advanced the take')
          state.pair=pair.compare(auto,full)
          let total=0
          for(let i=0;i<auto.data.length;i+=4)total+=auto.data[i]+auto.data[i+1]+auto.data[i+2]
          state.mean=total/(auto.data.length*.75)
          const top=!apex&&eye.y>414
          const transition=mix!==lastMix
          if(top||transition||frames.length===0||state.pair.composite.pixels){
            const name=top?'apex':'pose-'+frames.length
            pair.save(name+'-auto',auto.data)
            pair.save(name+'-full',full.data)
            if(mix>0&&mix<1)for(const [i,p] of auto.passes.entries()){
              pair.save(name+'-pass-'+i,p.data)
              pair.save(name+'-pass-'+i+'-full',full.passes[i].data)
            }
          }
          if(mix>0&&mix<1&&transition)state.legacy=pair.legacy('pose-'+frames.length,auto,redraw)
          if(top)apex=true
          lastMix=mix
          // Leave the actual automatic frame on screen after the comparison.
          pair.mode(false)
          redraw()
          pair.mode(false)
        }
        frames.push(state)
      }catch(e){error=String(e)+' '+e.stack}
    }
    const trip=walk.travel(0,dest)
    if(gate){
      await Promise.race([gate.ready,trip.then(()=>{throw Error('Missed flight gate '+error)})])
      held=eye.y
      atGate=frames.length
      if(trial==='cancel'){
        if(!controls.activity.cancel(controls.activity.read().action.token,'lighting interruption'))throw Error('Cannot cancel')
        await trip
      }
      gate.open()
    }
    await trip
    await __take.drain()
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    if(error)throw Error(error)
    const first=capture()
    walk.update(0,true);walk.render()
    const {x,y,z,blocked}=walk.info()
    await pair?.drain()
    return {frames,origin,first,landing:capture(),held,atGate,x,y,z,blocked,minute:walk.waterloo.value.minute,
      clean:!document.body.classList.contains('flying')&&!document.body.style.getPropertyValue('--mist')&&!atmosphere.lighting.flight(),
      gl:renderer.getContext().getError()}
  }finally{
    gate?.open()
    skyQA.record.flight=previous
    ;[window.setTimeout,window.clearTimeout]=timers
  }
}

export async function flight(page,id,dir,c,draw,winter){
  const out=join(dir,'detail')
  mkdirSync(out)
  await page.exposeFunction('saveLighting',(name,png)=>{
    if(!/^[a-z0-9-]+$/.test(name))throw Error('Invalid capture name')
    writeFileSync(join(out,name+'.png'),Buffer.from(png,'base64'))
  })
  const write=(name,v)=>writeFileSync(join(out,name+'.json'),JSON.stringify(v))
  await page.evaluate(async()=>{
    await walk.skyQA.settled()
    await window.detailQA.ready('settled')
    await __take.drain()
  })
  await page.evaluate(installPairs)
  const fixed=[]
  try{
    for(const view of c.cameras){
      for(const state of ['auto','full','legacy-full','retained']){
        await page.evaluate(({name,state})=>lightingPairs.fixed(name,state),{name:view.id,state})
        await page.evaluate(draw,{view,tick:0,control:true})
        await page.evaluate(()=>lightingPairs.drain())
      }
      const row=await page.evaluate(()=>lightingPairs.result())
      write(view.id,row);fixed.push(row)
      console.log(view.id,'registered',row.auto.parts,row.auto.reduced.length,row.composite,'legacy',row.legacy.pixels)
    }
    await page.emulateMedia({reducedMotion:'no-preference'})
    const route=await page.evaluate(journey,{id,trial:'detail'})
    write('flight',route)
    const {frames}=route
    const handoffs=frames.filter(f=>f.mix>0&&f.mix<1)
    console.log('Flight',frames.length,'handoffs',handoffs.length,'apex',route.held,'landing',route.x,route.y,route.z)
    assert.ok(route.clean&&!route.blocked&&!route.gl)
    assert.equal(route.minute,1304)
    near([route.x,route.y,route.z],[46.24,5.4864,44.16],.01)
    near(route.held,414.0993,.001)
    assert.ok(handoffs.length>=2&&frames.some(f=>f.mix===1))
    assert.ok(frames.every(f=>f.mean>1&&f.mean<230&&f.mist<=.42))
    for(const f of frames){
      assert.equal(f.sample.providers.lunar,route.origin.sample.providers.lunar)
      near([f.sample.point.x,f.sample.point.y,f.sample.point.z],f.pose.slice(0,3))
      assert.equal(f.local.instant,route.origin.sample.instant)
      assert.equal(f.sample.instant,f.local.instant)
      for(const mode of [f.pair.auto,f.pair.full]){
        assert.equal(mode.passes.length,f.mix>0&&f.mix<1?2:1)
        for(const {actual} of mode.passes)verify({sample:f.sample,actual},f.local)
      }
    }
    verify(route.landing,route.landing.sample)
    const diagnostics=[...fixed,...handoffs].map(r=>r.legacy).filter(Boolean)
    const comparisons=[...fixed,...frames.map(f=>f.pair),...diagnostics.map(r=>r.kept)]
    console.log('Unregistered geometry mismatches',diagnostics.map(r=>r.pixels))
    const worst=Math.max(...comparisons.flatMap(r=>[r.composite.max,...r.layers.map(l=>l.color.max)]))
    const coverage=comparisons.flatMap(r=>r.layers).reduce((n,p)=>n+p.coverage.pixels,0)
    console.log('Max colour delta',worst,'coverage errors',coverage,'peak reductions',Math.max(...comparisons.map(c=>c.auto.reduced.length)))
    assert(comparisons.some(r=>r.auto.reduced.length>0))
    assert(comparisons.some(r=>r.auto.bytes<r.full.bytes))
    assert.equal(coverage,0)
    assert(worst<=1)
  }finally{
    await page.evaluate(()=>lightingPairs.dispose())
  }
  await page.screenshot({path:join(dir,'landed.png')})
  for(const trial of ['cancel','reject','reduced']){
    await page.evaluate(async pose=>{
      if(!await walk.go(...pose))throw Error('Origin unavailable')
      await __take.drain();walk.update(0,true);walk.render()
    },c.pose)
    if(trial==='reduced')await page.emulateMedia({reducedMotion:'reduce'})
    const row=await page.evaluate(journey,{id,trial})
    write(trial,row)
    console.log(trial,row.frames.length,row.x,row.y,row.z)
    assert.ok(row.clean&&!row.gl&&!row.blocked)
    assert.equal(row.minute,1304)
    if(trial==='reduced'){
      assert.equal(row.frames.length,0)
      near([row.x,row.y,row.z],[46.24,5.4864,44.16],.01)
    }else{
      near(row.held,414.0993,.001)
      assert.equal(row.frames.length,row.atGate)
      near([row.x,row.y,row.z],[280.32,2.9486,-101.35],.01)
      assert.deepEqual(row.first.actual,row.origin.actual)
      assert.deepEqual(row.landing.actual,row.origin.actual)
    }
  }
  // Repeat the identical route in daylight. A misplaced solar axis can
  // be hard to spot in the very weak lunar beam during civil twilight.
  if(winter){
    await page.evaluate(pose=>walk.go(...pose),c.pose)
    await winter()
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.evaluate(installPairs)
    try{
      const row=await page.evaluate(journey,{id,trial:'winter'})
      write('winter',row)
      assert(row.clean&&!row.gl&&!row.blocked&&row.frames.some(f=>f.mix===1))
      assert.equal(row.minute,740)
      near([row.x,row.y,row.z],[46.24,5.4864,44.16],.01)
      for(const f of row.frames){
        assert.equal(f.local.instant,row.origin.sample.instant)
        assert(f.sample.D>=3&&f.actual.length)
        for(const actual of f.actual)verify({sample:f.sample,actual},f.local)
      }
      console.log('Winter noon',row.frames.length,'presentations',row.landing.sample.altitudeDeg)
    }finally{
      await page.evaluate(()=>lightingPairs.dispose())
      await page.emulateMedia({reducedMotion:'reduce'})
    }
  }
}
