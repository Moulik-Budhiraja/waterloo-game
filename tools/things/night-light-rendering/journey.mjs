import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {installPairs} from '../time-of-day-lighting/pairs.mjs'

// The clock adapter owns timers until we start the real trip. Never set
// the camera, advance actors or choose a frame in the flight callback.
function recorder(){
  const pair=window.lightingPairs,{renderer,lens,scene,skyQA}=walk
  const original=lens.draw,submit=renderer.renderBufferDirect
  let draws=[],points=[],off=false
  renderer.renderBufferDirect=function(c,s,g,m,o,...rest){
    if(o.name==='Night light lenses')points.push([g.id,g.drawRange.count,m.uniforms.nightGate.value])
    return submit.call(this,c,s,g,m,o,...rest)
  }
  lens.draw=function(r,world,...rest){
    const batches=world.children.filter(o=>o.name==='Night light lenses')
    const u=batches[0]?.material.uniforms
    const saved=batches.map(o=>o.visible),enable=u?.nightEnabled.value
    points=[]
    try{
      if(off&&u){u.nightEnabled.value=0;for(const o of batches)o.visible=false}
      original.call(this,r,world,...rest)
      draws.push({street:world===scene,points,texture:u?.nightData.value.uuid})
    }finally{
      if(u)u.nightEnabled.value=enable
      batches.forEach((o,i)=>o.visible=saved[i])
    }
  }
  const previous=new Map()
  function residual(key,a,b){
    let prior=previous.get(key)
    const next=prior??new Int16Array(a.length)
    let step=0,max=0,worst=0
    for(let i=0;i<a.length;i++){
      const d=a[i]-b[i]
      if(i%4===3&&d)throw Error('Alpha mismatch')
      if(prior)step=Math.max(step,Math.abs(d-prior[i]))
      if(Math.abs(d)>max){max=Math.abs(d);worst=i}
      next[i]=d
    }
    previous.set(key,next)
    return {max,worst,step}
  }
  function reset(full=false){
    draws=[]
    pair.mode(full)
  }
  function compare(name,redraw,probe=false,save=false){
    const seed=__take.seed
    const auto=pair.finish(),submitted=draws
    if(!submitted.length||submitted.some(d=>!d.points.length))throw Error('No submitted lenses at '+name)
    if(submitted.length===2&&(submitted[0].texture!==submitted[1].texture||
      JSON.stringify(submitted[0].points)!==JSON.stringify(submitted[1].points)))throw Error('Unmatched blend')
    try{
      reset(true);redraw()
      const full=pair.finish(),result=pair.compare(auto,full)
      if(__take.seed!==seed)throw Error('Redraw consumed RNG')
      const signed=[residual('screen',auto.data,full.data)]
      let total=0
      for(let i=0;i<auto.data.length;i+=4)total+=auto.data[i]+auto.data[i+1]+auto.data[i+2]
      const mean=total/(auto.data.length*.75)
      if(mean<=1||mean>=230)throw Error('Invalid brightness '+mean)
      for(const [i,p] of auto.passes.entries()){
        signed.push(residual(p.near?'street':'sheet',p.data,full.passes[i].data))
        if(save){
          pair.save(name+'-pass-'+i,p.data)
          pair.save(name+'-pass-'+i+'-full',full.passes[i].data)
          pair.save(name+'-mask-'+i,p.depth)
        }
      }
      if(save){
        pair.save(name+'-auto',auto.data);pair.save(name+'-full',full.data)
      }
      // Some older skyline and tree meshes select a tier outside the
      // detail service. Force those as well, retaining the separate delta.
      const legacy=probe||submitted.length===2?pair.legacy(name,auto,redraw):undefined
      let pixels=0
      if(probe){
        reset();off=true;redraw();off=false
        const dark=pair.finish()
        pair.save(name+'-off',dark.data)
        for(let i=0;i<auto.data.length;i+=4)if(auto.data[i]>dark.data[i]+1)pixels++
        if(!pixels)throw Error('No local light contribution at '+name)
      }
      return {submitted,mean,signed,result,pixels,legacy}
    }finally{
      off=false
      reset();redraw();reset()
      __take.seed=seed
    }
  }
  window.nightPairs={reset,compare,
    fixed(view,name){
      const saved=walk.render,observe=lens.draw
      let result
      reset()
      walk.render=()=>{
        saved()
        // The capture harness counts exactly one presentation. Issue
        // independent reference reads directly at its still-borrowed pose.
        const presented=lens.draw
        try{
          lens.draw=observe
          result=compare(name,saved,true,true)
        }finally{lens.draw=presented}
      }
      try{drawNight({view,tick:0,control:true});return result}
      finally{walk.render=saved}
    },
    dispose(){
      lens.draw=original;renderer.renderBufferDirect=submit
      skyQA.geometry.restore()
      pair.dispose();delete window.nightPairs
    }}
}

async function journey({id,cancel,stress}){
  const {chase,skyQA,controls,renderer}=walk
  const dest={x:46.24,z:44.16,yaw:.644,pitch:.19,label:'Arts Quad'}
  const previous=skyQA.record.flight,frames=[],timers=[window.setTimeout,window.clearTimeout]
  const gate=skyQA.gate(),eye=chase.camera.position
  const sample=()=>{
    const {count,power,costs,twilight,sources,pages}=capture.observe(0).observations[id]
    const groups={}
    for(const s of sources??[]){
      const group=groups[s.owner+'/'+s.face]??={count:0,power:0}
      group.count++
      group.power+=s.effectiveCandela
    }
    return {count,power,costs,twilight,groups,pages:Object.keys(pages??{}).sort()}
  }
  const origin=sample(),startEye=eye.toArray()
  let failure,held,atGate,top=false,prior=-1
  try{
    ;[window.setTimeout,window.clearTimeout]=window.realTimers
    nightPairs.reset()
    skyQA.record.flight=(mix,redraw)=>{
      if(failure){nightPairs.reset();return}
      try{
        const pose=[...eye.toArray(),...chase.camera.quaternion.toArray()]
        const apex=!top&&eye.y>414
        const changed=mix!==prior
        const name=(stress?'peak-':cancel?'cancel-':'flight-')+(apex?'apex':'pose-'+frames.length)
        const result=cancel?null:nightPairs.compare(name,redraw,apex,changed||apex)
        if(pose.some((v,i)=>v!==[...eye.toArray(),...chase.camera.quaternion.toArray()][i]))throw Error('Moved camera')
        frames.push({pose,mix,result,at:wallNow(),mist:+document.body.style.getPropertyValue('--mist')})
        if(apex)top=true
        prior=mix
        if(cancel)nightPairs.reset()
      }catch(e){failure=String(e)+' '+e.stack}
    }
    const trip=walk.travel(0,dest)
    await Promise.race([gate.ready,trip.then(()=>{throw Error('Missed arrival gate '+failure)})])
    held=eye.y;atGate=frames.length
    await new Promise(resolve=>setTimeout(resolve,120))
    if(frames.length!==atGate||eye.y!==held)throw Error('Premature descent')
    if(cancel){
      if(!controls.activity.cancel(controls.activity.read().action.token,'night interruption'))throw Error('Cannot cancel')
      await trip
    }
    gate.open()
    await trip
    await __take.drain()
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    if(failure)throw Error(failure)
    const first=sample()
    nightPairs.reset()
    walk.update(0,true);walk.render()
    const final=lightingPairs.finish()
    lightingPairs.save((stress?'peak-':'')+(cancel?'interrupted':'landing'),final.data)
    await lightingPairs.drain()
    const {x,y,z,blocked}=walk.info()
    return {frames,origin,startEye,first,landing:sample(),held,atGate,x,y,z,blocked,minute:walk.waterloo.value.minute,
      clean:!document.body.classList.contains('flying')&&!document.body.style.getPropertyValue('--mist')&&!walk.atmosphere.lighting.flight(),
      gl:renderer.getContext().getError()}
  }finally{
    gate.open();skyQA.record.flight=previous
    ;[window.setTimeout,window.clearTimeout]=timers
  }
}

export async function install({page,out,c}){
  await page.exposeFunction('saveLighting',(name,png)=>{
    if(!/^[a-z0-9-]+$/.test(name))throw Error('Unexpected name')
    writeFileSync(join(out,c.device+'-'+name+'.png'),Buffer.from(png,'base64'))
  })
  await page.evaluate(async()=>{
    await walk.skyQA.settled();await detailQA.ready('settled');await __take.drain()
  })
  await page.evaluate(installPairs)
  await page.evaluate(recorder)
}
export async function fixed({page,views,save},label){
  const pairs=[]
  for(const view of views){
    const row=await page.evaluate(({view,name})=>nightPairs.fixed(view,name),{view,name:label+'-'+view.id})
    await page.evaluate(()=>lightingPairs.drain())
    console.log(label,view.id,'contributing pixels',row.pixels,'full',row.signed)
    pairs.push(row)
  }
  save(label+'-detail',pairs)
  return pairs
}
export function verify(rows){
  const worst=Math.max(...rows.flatMap(r=>r.signed.map(s=>s.max)))
  const step=Math.max(...rows.flatMap(r=>r.signed.map(s=>s.step)))
  const coverage=rows.flatMap(r=>r.result.layers).reduce((n,l)=>n+l.coverage.pixels,0)
  const legacy=rows.flatMap(r=>r.legacy?[r.legacy]:[])
  console.log('Legacy L0 differences',legacy.map(r=>[r.pixels,r.max,r.kept.composite.max]))
  console.log('Full comparison',rows.length,'worst',worst,'signed change',step,'coverage errors',coverage)
  assert(legacy.every(r=>r.kept.composite.max<=1&&r.kept.layers.every(l=>!l.coverage.pixels&&l.color.max<=1)))
  assert.equal(coverage,0)
  assert(worst<=1&&step<=1)
  assert(rows.some(r=>r.result.auto.reduced.length>0||r.result.auto.bytes<r.result.full.bytes))
}
export async function flight(env,stress=false){
  const {page,id,c,save,near}=env
  if(!stress)await install(env)
  try{
    const pairs=stress?[]:await fixed(env,'ordinary')
    if(c.device==='desktop'){
      console.log('Advancing 120 idle ticks')
      await page.evaluate(async()=>{
        for(let i=1;i<=120;i++){
          __take.advance(i)
          const seed=__take.seed
          walk.render();__take.seed=seed;nightPairs.reset()
          await new Promise(r=>requestAnimationFrame(r))
        }
        await __take.drain()
      })
      await page.emulateMedia({reducedMotion:'no-preference'})
      let cancelled
      for(const cancel of env.interrupt?[true]:[true,false]){
        console.log('Starting flight',cancel?'cancel':stress?'peak':'ordinary')
        const route=await page.evaluate(journey,{id,cancel,stress})
        const {frames}=route
        save((stress?'peak-':'')+(cancel?'cancel':'flight'),route)
        console.log('Trip',cancel,frames.length,route.held,route.x,route.y,route.z,route.minute,route.gl)
        assert(route.clean&&!route.blocked&&!route.gl)
        near(route.held,414.0993,.001)
        assert.equal(route.minute,1380)
        const stop=(y,start=0)=>frames.findIndex((f,i)=>i>=start&&Math.abs(f.pose[1]-y)<.0001)
        let prior=-1
        for(const [y,wait] of [[route.startEye[1]+17,640],[route.startEye[1]+72,640],[route.held,720]]){
          const at=stop(y,prior+1)
          assert(at>prior&&frames[at+1].at-frames[at].at>=wait-5,'Missing pull or hold at '+y)
          prior=at
        }
        if(cancel){
          assert.equal(frames.length,route.atGate)
          near(route.x,280.32);near(route.z,-101.35)
          cancelled=route
          console.log('Cancel power before, first, settled',route.origin.power,route.first.power,route.landing.power)
          assert.equal(route.first.costs.bindings,1)
        }else{
          near(route.x,46.24);near(route.y,5.4864);near(route.z,44.16)
          const end=frames.at(-1).pose[1]
          const upper=stop(end+72,route.atGate),lower=stop(end+17,route.atGate)
          assert(upper>route.atGate&&lower>upper&&lower<frames.length-1)
          const overlap=frames.filter(f=>f.mix>0&&f.mix<1)
          assert(overlap.length>=2&&frames.some(f=>f.mix===1))
          assert(frames.every(f=>f.mist<=.42&&f.result.submitted.length===(f.mix>0&&f.mix<1?2:1)))
          if(stress)assert(overlap.some(f=>f.result.submitted.every(s=>s.points.some(([,n])=>n>=16384))))
          pairs.push(...frames.map(f=>f.result))
        }
      }
      if(cancelled){
        near(cancelled.first.power,cancelled.origin.power)
        near(cancelled.landing.power,cancelled.origin.power)
        assert.equal(cancelled.first.count,cancelled.origin.count)
        assert.deepEqual(cancelled.first.pages,cancelled.origin.pages)
        assert.deepEqual(cancelled.first.groups,cancelled.origin.groups)
      }
    }
    verify(pairs)
    return pairs.length
  }finally{await page.evaluate(()=>nightPairs.dispose())}
}
