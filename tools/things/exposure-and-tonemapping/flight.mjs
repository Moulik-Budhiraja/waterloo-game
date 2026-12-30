import assert from 'node:assert/strict'
import {expected,adapt} from './reference.mjs'

// Runs on the real flight callback after display, outside the GPU counters.
// Only comparisons and evidence use readback. No production draw reads pixels.
async function trip(trial){
  const {renderer,lens,skyQA,terrain,chase,controls}=walk,q=exposureQA
  const gl=renderer.getContext(),camera=chase.camera
  const dest={x:46.24,z:44.16,yaw:.644,pitch:.19,label:'Arts Quad'}
  const old={record:skyQA.record.flight,raf:window.requestAnimationFrame,render:renderer.render,
    timers:[window.setTimeout,window.clearTimeout],models:courtDetail.full,ground:terrain.ground.surfaces.full}
  let stamp=-1,clock=0,previous=-1,error,peak=0,gateState,held,afterHold,ledger
  const frames=[],images={},post=[],notices=[]
  const gate=skyQA.gate(trial==='reject')
  const mode=full=>{
    courtDetail.full=terrain.ground.surfaces.full=full
    skyQA.mode(full?'full':'automatic')
  }
  function difference(a,b,linear=false){
    let max=0,count=0
    const code=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))
    for(let i=0;i<a.length;i++){
      if(a[i]===b[i])continue
      const d=linear?Math.abs(code(a[i])-code(b[i])):Math.abs(a[i]-b[i])
      max=Math.max(max,d)
      if(d>1)count++
    }
    return {max,count}
  }
  const state=()=>q.state('player')
  const pose=()=>[...camera.position.toArray(),...camera.quaternion.toArray()]
  const encode=()=>renderer.domElement.toDataURL().split(',')[1]
  const stop=q.service.subscribe('qa-flight',f=>notices.push([f.serial,f.id]))
  try{
    ;[window.setTimeout,window.clearTimeout]=realTimers
    mode(false)
    walk.render()
    const origin=state(),wide=q.state('wide'),start=q.observe().seconds
    notices.length=0
    // Preserve real timers for the holds and staging. The animation clock
    // advances by exactly one sample per browser animation frame.
    if(trial==='flight')window.requestAnimationFrame=fn=>old.raf.call(window,t=>{
      if(t!==stamp){clock+=1000/60;stamp=t}
      fn(clock)
    })
    renderer.render=function(object,...args){
      if(object===lens.pass&&object.material.name.startsWith('Exposure/'))post.push(object.material.name)
      return old.render.call(this,object,...args)
    }
    skyQA.record.flight=(mix,redraw)=>{
      if(error)return
      try{
        const time=q.observe().seconds-start
        const row={mix,time,pose:pose(),post:post.splice(0),serial:state().serial,values:state().values}
        const image=q.display()
        let total=0
        for(let i=0;i<image.length;i+=4)total+=image[i]+image[i+1]+image[i+2]
        row.mean=total/(image.length*.75)
        row.near=mix<1?q.samples():null
        row.far=mix>0?q.samples(true):null
        const top=peak<414&&camera.position.y>=414
        peak=Math.max(peak,camera.position.y)
        const blend=mix>0&&mix<1
        if(blend&&!ledger)ledger=q.ledger()
        if(trial==='flight'&&(blend||top||!frames.length||previous>0&&mix===0)){
          const key=top?'apex':'frame-'+frames.length
          images[key]=encode()
          const layers=(blend?[false,true]:[mix===1]).map(sheet=>({sheet,rgb:q.linear(sheet),coverage:q.depth(sheet)}))
          row.reduced=courtDetail.snapshot().filter(([,part])=>part?.level).map(([id])=>id)
          const seed=__take.seed
          try{
            mode(true)
            redraw()
            row.display=difference(image,q.display())
            row.full=courtDetail.snapshot().filter(([,part])=>part?.level).length
            row.layers=layers.map(({sheet,rgb,coverage})=>({
              sheet,colour:difference(rgb,q.linear(sheet),true),coverage:difference(coverage,q.depth(sheet))}))
            row.same=JSON.stringify(pose())===JSON.stringify(row.pose)&&state().serial===row.serial&&state().values[2]===row.values[2]
            if(row.display.count||row.layers.some(l=>l.colour.count||l.coverage.max))images[key+'-full']=encode()
          }finally{mode(false);__take.seed=seed;post.length=0}
        }
        previous=mix
        frames.push(row)
        if(frames.length%30===1)console.log('Exposure',trial,frames.length,time,mix,row.mean)
      }catch(e){error=e.stack}
    }
    const travel=walk.travel(0,dest)
    await Promise.race([gate.ready,travel.then(()=>{throw Error('Missed flight gate '+(error??JSON.stringify(frames.at(-1)?.pose)))})])
    held=frames.length
    const snapshot=()=>({state:state(),frames:frames.length,notices:notices.length,mist:document.body.style.getPropertyValue('--mist')})
    gateState=snapshot()
    if(trial==='delay')await new Promise(resolve=>setTimeout(resolve,2000))
    afterHold=snapshot()
    if(trial==='cancel'){
      if(!controls.activity.cancel(controls.activity.read().action.token,'exposure interruption'))throw Error('Cancellation rejected')
      await travel
    }
    gate.open()
    await travel
    await __take.drain()
    await new Promise(resolve=>old.raf.call(window,()=>old.raf.call(window,resolve)))
    if(error)throw Error(error)
    const first=state()
    walk.update(0,true);walk.render()
    const {x,y,z,blocked}=walk.info()
    if(trial==='flight')images.landing=encode()
    return {frames,images,start,origin,held,afterHold,gateState,peak,x,y,z,blocked,ledger,notices,first,landing:state(),
      wideStable:JSON.stringify(q.state('wide'))===JSON.stringify(wide),minute:walk.waterloo.value.minute,
      clean:!document.body.classList.contains('flying')&&!document.body.style.getPropertyValue('--mist')&&
        !q.ledger().some(t=>t.name==='Exposure/flight'),gl:gl.getError()}
  }finally{
    gate.open();stop()
    renderer.render=old.render;skyQA.record.flight=old.record
    window.requestAnimationFrame=old.raf
    ;[window.setTimeout,window.clearTimeout]=old.timers
    mode(false)
    courtDetail.full=old.models;terrain.ground.surfaces.full=old.ground
  }
}

export async function flight(page,c,save,image,requireResult){
  await page.emulateMedia({reducedMotion:'no-preference'})
  for(const trial of ['flight','delay','cancel']){
    if(trial!=='flight')await page.evaluate(async pose=>{
      if(!await walk.go(...pose))throw Error('Origin rejected')
      await __take.drain();walk.update(0,true);walk.render()
    },c.pose)
    const {images,...route}=await page.evaluate(trip,trial)
    for(const [name,png] of Object.entries(images))image(trial+'-'+name,png)
    const {frames,held,origin,notices,gateState,first,landing,ledger}=route
    save(trial,route)
    const ok=(condition,name)=>requireResult(condition,trial+' '+name)
    const cancelled=trial==='cancel'
    const end=cancelled?[280.32,2.9486,-101.35]:[46.24,5.4864,44.16]
    ok(route.clean&&!route.gl&&!route.blocked&&route.wideStable&&route.minute===1380,'cleanup/lighting')
    ok(Math.abs(route.peak-414.0993)<.01&&Math.hypot(route.x-end[0],route.y-end[1],route.z-end[2])<.01,'route')
    ok(+gateState.mist>.4&&JSON.stringify(gateState)===JSON.stringify(route.afterHold),'covered staging')
    let serial=origin.serial,E=origin.values[2],time=0,maxError=0,peakBytes=0
    for(const row of frames){
      const {mix,near,far,values,post}=row
      const rgb=mix===0?near:mix===1?far:near.map((v,i)=>v*(1-mix)+far[i]*mix)
      const [L,T]=expected(rgb)
      const dt=row.time-time
      if(dt>0){
        serial++
        E=adapt(E,T,dt)
        maxError=Math.max(maxError,Math.abs(L-values[0]),Math.abs(T-values[1]))
      }
      maxError=Math.max(maxError,Math.abs(E-values[2]),Math.abs(E-Math.log2(values[3])))
      ok(row.serial===serial&&dt>=0&&row.mean>1&&row.mean<170,'serial or brightness')
      ok(post.join('/')===(dt>0?'Exposure/meter/':'')+'Exposure/horizontal/Exposure/display','post calls')
      if(row.layers)ok(row.same&&!row.full&&row.display.max<=1&&row.layers.every(l=>!l.coverage.max&&l.colour.max<=1),'detail')
      time=row.time
    }
    ok(maxError<.002&&serial-origin.serial===notices.length,'meter or staging writes')
    if(cancelled){
      ok(held===frames.length&&first.serial===origin.serial&&JSON.stringify(landing.values)===JSON.stringify(origin.values),'cancel/late result')
    }else{
      ok(held<frames.length&&first.serial===serial&&landing.serial===serial,'landing history')
      ok(Math.abs(time-(2*1.14+1.05+.00064*Math.hypot(234.08,145.51)))<1e-6,'animation time')
    }
    if(trial==='flight'){
      const blends=frames.filter(r=>r.mix>0&&r.mix<1)
      assert(blends.length>=2&&blends.every(r=>r.layers?.length===2))
      const allocations=await page.evaluate(()=>colourStorage)
      for(const t of ledger){
        const history=t.name==='Exposure/state'
        const format=history?0x8814:0x881a
        ok(t.type===(history?1015:1016)&&allocations.some(a=>a.format===format&&a.w===t.width&&a.h===t.height&&
          (!t.samples||a.n===t.samples&&a.name==='renderbufferStorageMultisample')),'attachment format')
        peakBytes+=(history?16:t.depth?4:8)*(1+t.samples)*t.width*t.height
      }
      ok(peakBytes<=20736256,'bytes')
    }
    console.log(trial,{frames:frames.length,held,peak:route.peak,landing:[route.x,route.y,route.z],
      blends:frames.filter(f=>f.mix>0&&f.mix<1).length,mean:[Math.min(...frames.map(r=>r.mean)),Math.max(...frames.map(r=>r.mean))],
      maxError,peakBytes})
  }
}
