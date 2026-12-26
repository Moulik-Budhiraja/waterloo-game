export async function travel(page,A,save,check,compare,trials){
  await page.exposeFunction('solarImage',(key,png)=>{save(key,{png})})
  await page.exposeFunction('solarHeld',async()=>{
    const png=await page.screenshot({type:'png'})
    save('held',{png:png.toString('base64')})
  })
  for(const trial of trials){
    await page.emulateMedia({reducedMotion:trial==='reduced'?'reduce':'no-preference'})
    const data=await page.evaluate(async({trial,A,compare})=>{
      const {skyQA:q,chase,renderer}=walk,cam=chase.camera,gl=renderer.getContext()
      q.dispose()
      walk.clockQA.pin(Date.parse(A.when),'Clear')
      if(!await walk.go(...A.pose))throw Error('Departure unavailable')
      await walk.streaming.drain()
      walk.update(0,true)
      walk.render()
      const gate=trial==='reduced'?null:glareQA.gate()
      const frames=[],pairs=[],writes=[]
      const original=window.requestAnimationFrame
      const saveImage=name=>writes.push(solarImage(name,renderer.domElement.toDataURL().split(',')[1]))
      const peak=417.179477,base=cam.position.y
      const targets=[[base,base+8.5,base+17,base+44.5,base+72,(base+72+peak)/2,peak],
        [.5,1],[(peak+79.5)/2,79.5,52,24.5,16,7.8]]
      let phase=0,index=0,lastMix=0,clock=0,stamp=-1,held
      if(compare&&trial==='arrival')window.requestAnimationFrame=fn=>original.call(window,t=>{
        if(t!==stamp){clock+=1000/12;stamp=t}
        fn(clock)
      })
      q.record.flight=(mix,redraw,sheet)=>{
        const p=cam.position,info=glareQA.readAfterDraw()
        const row={mix,eye:p.toArray(),view:cam.matrixWorldInverse.toArray(),projection:cam.projectionMatrix.toArray(),
          layers:info.layers.map(l=>[l.layer,l.weight,l.gain,l.caster]),bytes:info.bytes,serial:info.serial,
          mist:document.body.style.getPropertyValue('--mist'),error:gl.getError()}
        frames.push(row)
        if(trial==='arrival'&&mix>0&&mix<1&&!frames.slice(0,-1).some(f=>f.mix>0&&f.mix<1))saveImage('overlap')
        if(!compare||trial!=='arrival'||phase>2)return
        const v=phase===1?(p.x-A.pose[0])/(165.0124-A.pose[0]):p.y
        const hit=phase===2?v<=targets[phase][index]+.5:v>=targets[phase][index]-.001
        const change=(mix>0)!==(lastMix>0)||(mix===1)!==(lastMix===1)
        lastMix=mix
        if(!hit&&!change)return
        const key='flight-'+pairs.length
        const eye=cam.clone(),results=[]
        try{
          for(const tier of ['full','automatic','constrained']){
            const selection=mix===1?{}:q.geometry.select(tier)
            q.mode(tier)
            cam.copy(eye)
            const data=solar.readAfterDraw('detail',redraw,tier==='full')
            results.push({tier,selection,image:data.imageDiff,term:data.termDiff,error:data.error})
            saveImage(key+'-'+tier)
          }
          pairs.push({key,phase,index,mix,eye:eye.position.toArray(),results,
            sheet:sheet.children.filter(o=>o.isMesh).map(o=>[o.geometry.id,o.count??1])})
        }finally{q.geometry.restore();q.mode('automatic');cam.copy(eye);redraw()}
        if(hit&&++index===targets[phase].length){phase++;index=0}
      }
      try{
        const trip=walk.travel(0,{x:165.0124,z:-371.311,yaw:-1.2,pitch:-.18,label:'Engineering'})
        if(window.solarLate){solarLate();delete window.solarLate}
        if(gate){
          await Promise.race([gate.ready,trip.then(()=>{throw Error('Gate missed')})])
          const before=glareQA.readAfterDraw().serial
          held={eye:cam.position.toArray(),before}
          if(trial==='arrival'){
            await Promise.all([solarHeld(),new Promise(resolve=>setTimeout(resolve,1000))])
            held.after=glareQA.readAfterDraw().serial
            gate.open()
          }else{
            window.solarLate=gate.open
            const a=walk.controls.activity
            if(!a.cancel(a.read().action.token,'Interrupted'))throw Error('Cancellation failed')
          }
        }
        await trip
        await walk.streaming.drain()
        walk.update(0,true)
        walk.render()
        saveImage(trial)
        await Promise.all(writes)
        return {frames,pairs,held,position:[walk.p.x,walk.p.y,walk.p.z],blocked:walk.info().blocked,
          flying:document.body.classList.contains('flying'),instant:walk.environmentQA.current().instant,
          providers:glareQA.readAfterDraw().providers,error:gl.getError()}
      }finally{window.requestAnimationFrame=original;q.record.flight=undefined}
    },{trial,A,compare})
    save('trip-'+trial,data)
    console.log(trial,data.position,data.held,data.frames.length,data.pairs.length)
    for(const pair of data.pairs)for(const result of pair.results){
      check(!result.error&&!result.image.over&&!result.term.over,pair.key+' '+result.tier+' detail')
    }
    const goal=trial==='cancel'?[A.pose[0],A.height,A.pose[1]]:[165.0124,6.002,-371.311]
    check(data.position.every((v,i)=>Math.abs(v-goal[i])<.02)&&!data.flying&&!data.blocked&&
      data.providers===1&&data.instant===Date.parse(A.when)&&!data.error,trial+' endpoint')
    if(trial==='reduced')check(!data.frames.length,'direct cut')
    else check(Math.abs(data.held.eye[1]-417.179477)<.001&&data.frames.every(f=>!f.error&&
      f.layers.length===(f.mix>0&&f.mix<1?2:1)),trial+' layers')
    if(trial==='arrival')check(data.held.before===data.held.after,'held presentation')
  }
}
